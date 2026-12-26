"""Concurrent active HTTP and TLS certificate expiration probes."""

import concurrent.futures
import datetime
import json
import socket
import ssl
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
    expected_statuses: tuple[int, ...] = (200,)
    max_latency_s: float = 5.0
    min_tls_days: int = 14
    contains: str = ""
    json_key: str = ""
    timeout_s: float = 10.0
    check_tls: bool = True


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

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)


def check_tls_expiry(url: str, timeout_s: float = 6.0) -> tuple[int | None, str, str]:
    """Inspect peer TLS certificate expiration days remaining via direct handshake."""
    parsed = urllib.parse.urlparse(url)
    if parsed.scheme != "https" or not parsed.hostname:
        return (None, "", "")
    host = parsed.hostname
    port = parsed.port or 443
    ctx = ssl.create_default_context()
    try:
        with socket.create_connection((host, port), timeout=timeout_s) as sock:
            with ctx.wrap_socket(sock, server_hostname=host) as tls_sock:
                cert = tls_sock.getpeercert()
    except Exception as exc:
        return (None, "", f"tls_handshake_failed: {type(exc).__name__}: {exc}")
    not_after_raw = str((cert or {}).get("notAfter") or "")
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


def probe_http(
    target: HttpTarget,
    tls_cache: dict[tuple[str, int], tuple[int | None, str, str]] | None = None,
) -> ProbeResult:
    """Execute one HTTP probe plus optional TLS expiration check."""
    started = time.monotonic()
    status_code = 0
    body_text = ""
    err = ""
    req = urllib.request.Request(
        target.url,
        headers={"User-Agent": "mothowl-probe/0.1", "Accept": "*/*"},
    )
    try:
        with urllib.request.urlopen(req, timeout=target.timeout_s) as resp:
            status_code = int(resp.status)
            body_bytes = resp.read(65536)
            body_text = body_bytes.decode("utf-8", errors="replace")
    except urllib.error.HTTPError as exc:
        status_code = int(exc.code)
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
        errors.append(
            f"status {status_code} not in {list(target.expected_statuses)}"
        )

    if not err and latency > target.max_latency_s:
        errors.append(f"latency {latency}s > budget {target.max_latency_s}s")

    if not err and target.contains and target.contains not in body_text:
        errors.append(f"body missing expected substring '{target.contains}'")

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
        cache_key = (parsed.hostname, parsed.port or 443) if parsed.hostname else None
        if tls_cache is not None and cache_key is not None and cache_key in tls_cache:
            tls_days, tls_not_after, tls_err = tls_cache[cache_key]
        else:
            tls_days, tls_not_after, tls_err = check_tls_expiry(
                target.url, timeout_s=min(target.timeout_s, 6.0)
            )
        if tls_err and not err:
            # Corporate HTTP proxies may prevent direct raw socket TLS checks;
            # keep explicit warning text only when handshake truly fails.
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
        targets.append(
            HttpTarget(
                name=name,
                url=url,
                plane=str(item.get("plane") or "default"),
                expected_statuses=expected,
                max_latency_s=float(item.get("max_latency_s", 5.0)),
                min_tls_days=int(item.get("min_tls_days", 14)),
                contains=str(item.get("contains") or ""),
                json_key=str(item.get("json_key") or ""),
                timeout_s=float(item.get("timeout_s", 10.0)),
                check_tls=bool(item.get("check_tls", True)),
            )
        )
    return targets


def run_probes(targets: list[HttpTarget], max_workers: int = 12) -> list[ProbeResult]:
    """Execute HTTP and host-deduplicated TLS probes concurrently, preserving manifest order."""
    if not targets:
        return []
    workers = max(1, min(max_workers, len(targets)))
    unique_tls: dict[tuple[str, int], tuple[str, float]] = {}
    for target in targets:
        if not (target.check_tls and target.url.startswith("https://")):
            continue
        parsed = urllib.parse.urlparse(target.url)
        if not parsed.hostname:
            continue
        key = (parsed.hostname, parsed.port or 443)
        if key not in unique_tls:
            unique_tls[key] = (target.url, min(target.timeout_s, 6.0))

    tls_cache: dict[tuple[str, int], tuple[int | None, str, str]] = {}
    with concurrent.futures.ThreadPoolExecutor(max_workers=workers) as pool:
        if unique_tls:
            keys = list(unique_tls.keys())
            tls_results = list(
                pool.map(lambda k: check_tls_expiry(unique_tls[k][0], timeout_s=unique_tls[k][1]), keys)
            )
            tls_cache = dict(zip(keys, tls_results))
        return list(pool.map(lambda t: probe_http(t, tls_cache=tls_cache), targets))
