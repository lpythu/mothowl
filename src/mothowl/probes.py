"""Concurrent active HTTP, SOCKS5, TLS expiry, and SSO-boundary probes."""

import concurrent.futures
import datetime
import http.client
import json
import os
import socket
import ssl
import struct
import subprocess
import time
import urllib.error
import urllib.parse
import urllib.request
from dataclasses import asdict, dataclass
from typing import Any


@dataclass(frozen=True)
class HttpTarget:
    name: str
    url: str
    plane: str = "default"
    instance: str = ""
    expected_statuses: tuple[int, ...] = (200,)
    max_latency_s: float = 5.0
    min_tls_days: int = 14
    contains: str = ""
    not_contains: tuple[str, ...] = ()
    header_contains: tuple[tuple[str, str], ...] = ()
    json_key: str = ""
    timeout_s: float = 10.0
    check_tls: bool = True
    proxy: str = ""
    tls_verify: bool = True
    follow_redirects: bool = True
    auth_token_env: str = ""


@dataclass(frozen=True)
class ProbeResult:
    name: str
    url: str
    plane: str
    ok: bool
    status_code: int
    latency_s: float
    tls_days_remaining: int | None
    tls_not_after: str
    error: str
    instance: str = ""

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)


def _recv_exact(sock: socket.socket, n: int) -> bytes:
    buf = bytearray()
    while len(buf) < n:
        chunk = sock.recv(n - len(buf))
        if not chunk:
            raise OSError("SOCKS5 proxy closed connection unexpectedly")
        buf.extend(chunk)
    return bytes(buf)


def _open_socks5_socket(
    proxy_url: str,
    dest_host: str,
    dest_port: int,
    timeout_s: float,
) -> socket.socket:
    """Open a TCP tunnel through an RFC 1928 SOCKS5 proxy (no-auth)."""
    p = urllib.parse.urlparse(proxy_url)
    proxy_host = p.hostname or "127.0.0.1"
    proxy_port = p.port or 1080
    sock = socket.create_connection((proxy_host, proxy_port), timeout=timeout_s)
    try:
        sock.settimeout(timeout_s)
        # Greeting: VER=5, NMETHODS=1, METHOD=0 (no auth)
        sock.sendall(b"\x05\x01\x00")
        ver, method = _recv_exact(sock, 2)
        if ver != 5 or method != 0:
            raise OSError(f"SOCKS5 auth negotiation failed: ver={ver} method={method}")

        if p.scheme == "socks5":
            try:
                ip_bytes = socket.inet_pton(socket.AF_INET, dest_host)
                addr_part = b"\x01" + ip_bytes
            except OSError:
                host_b = dest_host.encode("idna")
                addr_part = b"\x03" + bytes([len(host_b)]) + host_b
        else:
            host_b = dest_host.encode("idna")
            addr_part = b"\x03" + bytes([len(host_b)]) + host_b

        sock.sendall(b"\x05\x01\x00" + addr_part + struct.pack("!H", dest_port))
        hdr = _recv_exact(sock, 4)
        if hdr[0] != 5 or hdr[1] != 0:
            raise OSError(f"SOCKS5 connect rejected: rep={hdr[1]}")
        atyp = hdr[3]
        if atyp == 1:
            _recv_exact(sock, 4 + 2)
        elif atyp == 3:
            ln = _recv_exact(sock, 1)[0]
            _recv_exact(sock, ln + 2)
        elif atyp == 4:
            _recv_exact(sock, 16 + 2)
        return sock
    except Exception:
        sock.close()
        raise


def _make_ssl_context(tls_verify: bool) -> ssl.SSLContext:
    if tls_verify:
        return ssl.create_default_context()
    ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_CLIENT)
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE
    return ctx


def _read_der_tlv(buf: bytes, pos: int) -> tuple[int, bytes, int]:
    if pos + 2 > len(buf):
        raise ValueError("truncated DER element")
    tag = buf[pos]
    length = buf[pos + 1]
    pos += 2
    if length & 0x80:
        nbytes = length & 0x7F
        if nbytes == 0 or pos + nbytes > len(buf):
            raise ValueError("invalid DER length")
        length = int.from_bytes(buf[pos : pos + nbytes], "big")
        pos += nbytes
    end = pos + length
    if end > len(buf):
        raise ValueError("DER element exceeds buffer")
    return (tag, buf[pos:end], end)


def _parse_x509_not_after_der(der_bytes: bytes) -> str:
    """Pure-Python DER parser extracting X.509 validity.notAfter for environments without openssl."""
    try:
        tag, cert_body, _ = _read_der_tlv(der_bytes, 0)
        if tag != 0x30:
            return ""
        tag, tbs, _ = _read_der_tlv(cert_body, 0)
        if tag != 0x30:
            return ""
        pos = 0
        tag, _, nxt = _read_der_tlv(tbs, pos)
        if tag == 0xA0:
            # Explicit [0] version tag is optional in X.509 v1 certs.
            pos = nxt
        for _ in range(3):
            # Skip serialNumber, signature AlgorithmIdentifier, issuer Name.
            _, _, pos = _read_der_tlv(tbs, pos)
        tag, validity, _ = _read_der_tlv(tbs, pos)
        if tag != 0x30:
            return ""
        _, _, vpos = _read_der_tlv(validity, 0)
        na_tag, na_val, _ = _read_der_tlv(validity, vpos)
        text = na_val.decode("ascii").rstrip("Z")
        if na_tag == 0x17 and len(text) >= 12:
            yy = int(text[0:2])
            year = 1900 + yy if yy >= 50 else 2000 + yy
            dt = datetime.datetime(
                year,
                int(text[2:4]),
                int(text[4:6]),
                int(text[6:8]),
                int(text[8:10]),
                int(text[10:12]),
                tzinfo=datetime.timezone.utc,
            )
            return dt.strftime("%b %d %H:%M:%S %Y GMT")
        if na_tag == 0x18 and len(text) >= 14:
            dt = datetime.datetime(
                int(text[0:4]),
                int(text[4:6]),
                int(text[6:8]),
                int(text[8:10]),
                int(text[10:12]),
                int(text[12:14]),
                tzinfo=datetime.timezone.utc,
            )
            return dt.strftime("%b %d %H:%M:%S %Y GMT")
    except Exception:
        return ""
    return ""


def _decode_not_after_from_der(der_bytes: bytes) -> str:
    """Decode certificate notAfter date from DER bytes when CERT_NONE omits getpeercert() dict."""
    try:
        pem = ssl.DER_cert_to_PEM_cert(der_bytes)
        proc = subprocess.run(
            ["openssl", "x509", "-noout", "-enddate"],
            input=pem,
            text=True,
            capture_output=True,
            timeout=3,
        )
        if proc.returncode == 0:
            for line in proc.stdout.splitlines():
                if line.startswith("notAfter="):
                    val = line.split("=", 1)[1].strip()
                    if val:
                        return val
    except OSError:
        pass
    return _parse_x509_not_after_der(der_bytes)


def check_tls_expiry(
    url: str,
    timeout_s: float = 6.0,
    *,
    proxy: str = "",
    tls_verify: bool = True,
) -> tuple[int | None, str, str]:
    """Inspect peer TLS certificate expiration days remaining (direct or via SOCKS5)."""
    parsed = urllib.parse.urlparse(url)
    if parsed.scheme != "https" or not parsed.hostname:
        return (None, "", "")
    host = parsed.hostname
    port = parsed.port or 443
    ctx = _make_ssl_context(tls_verify)
    not_after_raw = ""
    try:
        raw_sock = (
            _open_socks5_socket(proxy, host, port, timeout_s)
            if proxy.startswith("socks5")
            else socket.create_connection((host, port), timeout=timeout_s)
        )
        with raw_sock:
            with ctx.wrap_socket(raw_sock, server_hostname=host) as tls_sock:
                cert = tls_sock.getpeercert() or {}
                not_after_raw = str(cert.get("notAfter") or "")
                if not not_after_raw:
                    der = tls_sock.getpeercert(binary_form=True)
                    if der:
                        not_after_raw = _decode_not_after_from_der(der)
    except Exception as exc:
        return (None, "", f"tls_handshake_failed: {type(exc).__name__}: {exc}")
    if not not_after_raw:
        return (None, "", "tls_missing_not_after")
    try:
        expiry_ts = ssl.cert_time_to_seconds(not_after_raw)
        expiry_dt = datetime.datetime.fromtimestamp(expiry_ts, tz=datetime.timezone.utc)
        now_dt = datetime.datetime.now(tz=datetime.timezone.utc)
        days = int((expiry_dt - now_dt).total_seconds() // 86400)
        return (days, expiry_dt.date().isoformat(), "")
    except Exception as exc:
        return (None, not_after_raw, f"tls_parse_failed: {exc}")


class _NoRedirectHandler(urllib.request.HTTPRedirectHandler):
    def redirect_request(
        self, req: Any, fp: Any, code: int, msg: str, headers: Any, newurl: str
    ) -> Any:
        return None


def _http_request_direct(
    target: HttpTarget,
    headers: dict[str, str],
) -> tuple[int, dict[str, str], str]:
    parsed = urllib.parse.urlparse(target.url)
    host = parsed.hostname or ""
    port = parsed.port or (443 if parsed.scheme == "https" else 80)
    path = parsed.path or "/"
    if parsed.query:
        path = f"{path}?{parsed.query}"

    conn: http.client.HTTPConnection
    if parsed.scheme == "https":
        ctx = _make_ssl_context(target.tls_verify)
        conn = http.client.HTTPSConnection(host, port, timeout=target.timeout_s, context=ctx)
    else:
        conn = http.client.HTTPConnection(host, port, timeout=target.timeout_s)

    if target.proxy.startswith("socks5"):
        raw = _open_socks5_socket(target.proxy, host, port, target.timeout_s)
        if parsed.scheme == "https":
            ctx = _make_ssl_context(target.tls_verify)
            conn.sock = ctx.wrap_socket(raw, server_hostname=host)
        else:
            conn.sock = raw

    try:
        conn.request("GET", path, headers=headers)
        resp = conn.getresponse()
        status_code = int(resp.status)
        resp_headers = {k.lower(): v for k, v in resp.getheaders()}
        body_bytes = resp.read(65536)
        return (status_code, resp_headers, body_bytes.decode("utf-8", errors="replace"))
    finally:
        conn.close()


def _probe_tcp(target: HttpTarget) -> ProbeResult:
    """Execute a TCP connect probe (direct or SOCKS5) with optional banner substring match."""
    started = time.monotonic()
    parsed = urllib.parse.urlparse(target.url)
    host = parsed.hostname or ""
    port = parsed.port or 0
    errors: list[str] = []
    banner = ""
    if not host or not port:
        errors.append(f"invalid tcp target URL: {target.url}")
    else:
        try:
            sock = (
                _open_socks5_socket(target.proxy, host, port, target.timeout_s)
                if target.proxy.startswith("socks5")
                else socket.create_connection((host, port), timeout=target.timeout_s)
            )
            with sock:
                if target.contains:
                    sock.settimeout(min(target.timeout_s, 4.0))
                    try:
                        banner = sock.recv(1024).decode("utf-8", errors="replace")
                    except TimeoutError:
                        banner = ""
        except Exception as exc:
            errors.append(f"tcp_connect_failed: {type(exc).__name__}: {exc}")
    latency = round(time.monotonic() - started, 3)
    if not errors and latency > target.max_latency_s:
        errors.append(f"latency {latency}s > budget {target.max_latency_s}s")
    if not errors and target.contains and target.contains not in banner:
        errors.append(f"banner missing expected substring '{target.contains}'")
    return ProbeResult(
        name=target.name,
        url=target.url,
        plane=target.plane,
        ok=len(errors) == 0,
        status_code=0,
        latency_s=latency,
        tls_days_remaining=None,
        tls_not_after="",
        error="; ".join(errors),
        instance=target.instance,
    )


def probe_http(
    target: HttpTarget,
    tls_cache: dict[tuple[str, int, str, bool], tuple[int | None, str, str]] | None = None,
) -> ProbeResult:
    """Execute one HTTP or TCP probe plus optional TLS expiration and boundary checks."""
    if target.url.startswith("tcp://"):
        return _probe_tcp(target)
    started = time.monotonic()
    status_code = 0
    resp_headers: dict[str, str] = {}
    body_text = ""
    err = ""
    headers = {"User-Agent": "mothowl-probe/0.5", "Accept": "*/*"}
    if target.auth_token_env:
        tok = os.environ.get(target.auth_token_env, "").strip()
        if tok:
            headers["Authorization"] = f"Bearer {tok}"

    use_custom = target.proxy.startswith("socks5") or not target.tls_verify or not target.follow_redirects
    try:
        if use_custom:
            status_code, resp_headers, body_text = _http_request_direct(target, headers)
        else:
            req = urllib.request.Request(target.url, headers=headers)
            with urllib.request.urlopen(req, timeout=target.timeout_s) as resp:
                status_code = int(resp.status)
                resp_headers = {k.lower(): v for k, v in resp.headers.items()}
                body_text = resp.read(65536).decode("utf-8", errors="replace")
    except urllib.error.HTTPError as exc:
        status_code = int(exc.code)
        resp_headers = {k.lower(): v for k, v in (exc.headers.items() if exc.headers else [])}
        try:
            body_text = exc.read(16384).decode("utf-8", errors="replace")
        except Exception:
            body_text = ""
        if status_code not in target.expected_statuses:
            err = f"unexpected status {status_code}: {exc.reason}"
    except Exception as exc:
        err = f"request_failed: {type(exc).__name__}: {exc}"
    latency = round(time.monotonic() - started, 3)

    errors: list[str] = []
    if err:
        errors.append(err)
    elif status_code not in target.expected_statuses:
        errors.append(f"status {status_code} not in {list(target.expected_statuses)}")

    if not err and latency > target.max_latency_s:
        errors.append(f"latency {latency}s > budget {target.max_latency_s}s")

    if not err and target.contains and target.contains not in body_text:
        errors.append(f"body missing expected substring '{target.contains}'")

    if not err:
        for forbidden in target.not_contains:
            if forbidden and forbidden in body_text:
                errors.append(f"body contains forbidden substring '{forbidden}'")

    if not err:
        for hname, hval in target.header_contains:
            actual = resp_headers.get(hname.lower(), "")
            if hval not in actual:
                errors.append(f"header '{hname}' missing '{hval}'")

    if not err and target.json_key:
        try:
            payload = json.loads(body_text)
        except json.JSONDecodeError:
            errors.append(f"response is not valid JSON for key '{target.json_key}'")
        else:
            if not isinstance(payload, dict) or target.json_key not in payload:
                errors.append(f"JSON response missing key '{target.json_key}'")

    tls_days: int | None = None
    tls_not_after = ""
    if target.check_tls and target.url.startswith("https://"):
        parsed = urllib.parse.urlparse(target.url)
        cache_key = (
            (parsed.hostname, parsed.port or 443, target.proxy, target.tls_verify)
            if parsed.hostname
            else None
        )
        if tls_cache is not None and cache_key is not None and cache_key in tls_cache:
            tls_days, tls_not_after, tls_err = tls_cache[cache_key]
        else:
            tls_days, tls_not_after, tls_err = check_tls_expiry(
                target.url,
                timeout_s=min(target.timeout_s, 6.0),
                proxy=target.proxy,
                tls_verify=target.tls_verify,
            )
        if tls_err and not err:
            errors.append(tls_err)
        elif tls_days is not None and tls_days < target.min_tls_days:
            errors.append(
                f"TLS expires in {tls_days}d (< min {target.min_tls_days}d, {tls_not_after})"
            )

    return ProbeResult(
        name=target.name,
        url=target.url,
        plane=target.plane,
        ok=len(errors) == 0,
        status_code=status_code,
        latency_s=latency,
        tls_days_remaining=tls_days,
        tls_not_after=tls_not_after,
        error="; ".join(errors),
        instance=target.instance,
    )


def targets_from_manifest(manifest: dict[str, Any]) -> list[HttpTarget]:
    """Build HttpTarget instances from a parsed manifest dictionary."""
    raw = manifest.get("probes", [])
    if not isinstance(raw, list):
        raise ValueError("manifest 'probes' must be a list")
    targets: list[HttpTarget] = []
    for item in raw:
        if not isinstance(item, dict):
            continue
        url = str(item.get("url") or "").strip()
        if not url:
            continue
        name = str(item.get("name") or url).strip()
        statuses_raw = item.get("expected_statuses")
        if isinstance(statuses_raw, list) and statuses_raw:
            expected = tuple(int(s) for s in statuses_raw)
        elif "expected_status" in item and item["expected_status"] is not None:
            expected = (int(item["expected_status"]),)
        else:
            expected = (200,)
        nc_raw = item.get("not_contains") or []
        not_contains = tuple(str(x) for x in nc_raw if x) if isinstance(nc_raw, list) else ()
        hc_raw = item.get("header_contains") or {}
        header_contains = (
            tuple((str(k), str(v)) for k, v in hc_raw.items())
            if isinstance(hc_raw, dict)
            else ()
        )
        targets.append(
            HttpTarget(
                name=name,
                url=url,
                plane=str(item.get("plane") or "default"),
                instance=str(item.get("instance") or "").strip(),
                expected_statuses=expected,
                max_latency_s=float(item.get("max_latency_s", 5.0)),
                min_tls_days=int(item.get("min_tls_days", 14)),
                contains=str(item.get("contains") or ""),
                not_contains=not_contains,
                header_contains=header_contains,
                json_key=str(item.get("json_key") or ""),
                timeout_s=float(item.get("timeout_s", 10.0)),
                check_tls=bool(item.get("check_tls", True)),
                proxy=str(item.get("proxy") or "").strip(),
                tls_verify=bool(item.get("tls_verify", True)),
                follow_redirects=bool(item.get("follow_redirects", True)),
                auth_token_env=str(item.get("auth_token_env") or "").strip(),
            )
        )
    return targets


def run_probes(targets: list[HttpTarget], max_workers: int = 12) -> list[ProbeResult]:
    """Execute HTTP and deduplicated TLS probes concurrently, preserving manifest order."""
    if not targets:
        return []
    workers = max(1, min(max_workers, len(targets)))
    unique_tls: dict[tuple[str, int, str, bool], tuple[str, float]] = {}
    for target in targets:
        if not (target.check_tls and target.url.startswith("https://")):
            continue
        parsed = urllib.parse.urlparse(target.url)
        if not parsed.hostname:
            continue
        key = (parsed.hostname, parsed.port or 443, target.proxy, target.tls_verify)
        if key not in unique_tls:
            unique_tls[key] = (target.url, min(target.timeout_s, 6.0))

    tls_cache: dict[tuple[str, int, str, bool], tuple[int | None, str, str]] = {}
    with concurrent.futures.ThreadPoolExecutor(max_workers=workers) as pool:
        if unique_tls:
            keys = list(unique_tls.keys())
            tls_results = list(
                pool.map(
                    lambda k: check_tls_expiry(
                        unique_tls[k][0],
                        timeout_s=unique_tls[k][1],
                        proxy=k[2],
                        tls_verify=k[3],
                    ),
                    keys,
                )
            )
            tls_cache = dict(zip(keys, tls_results))
        return list(pool.map(lambda t: probe_http(t, tls_cache=tls_cache), targets))
