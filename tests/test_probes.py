"""Tests for active HTTP probes using an ephemeral local HTTP server."""

import http.server
import threading
import unittest
from unittest import mock

from mothowl.probes import HttpTarget, probe_http, run_probes


class _Handler(http.server.BaseHTTPRequestHandler):
    def do_GET(self) -> None:
        if self.path == "/health":
            body = b'{"status": "ok"}'
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(body)
        else:
            self.send_response(503)
            self.end_headers()
            self.wfile.write(b"down")

    def log_message(self, format: str, *args: object) -> None:
        return


class ProbeTests(unittest.TestCase):
    def test_probe_http_success_and_failure(self) -> None:
        server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), _Handler)
        port = server.server_address[1]
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            targets = [
                HttpTarget(
                    name="ok-svc",
                    url=f"http://127.0.0.1:{port}/health",
                    json_key="status",
                    contains="ok",
                    check_tls=False,
                ),
                HttpTarget(
                    name="bad-svc",
                    url=f"http://127.0.0.1:{port}/broken",
                    expected_statuses=(200,),
                    check_tls=False,
                ),
            ]
            results = run_probes(targets)
            self.assertTrue(results[0].ok)
            self.assertEqual(results[0].status_code, 200)
            self.assertFalse(results[1].ok)
            self.assertEqual(results[1].status_code, 503)
        finally:
            server.shutdown()
            server.server_close()

    def test_run_probes_deduplicates_tls_handshakes_per_host(self) -> None:
        targets = [
            HttpTarget(name="a", url="https://example.com/a", check_tls=True),
            HttpTarget(name="b", url="https://example.com/b", check_tls=True),
            HttpTarget(name="c", url="https://other.example.com/c", check_tls=True),
        ]
        with mock.patch(
            "mothowl.probes.check_tls_expiry", return_value=(60, "2027-02-24", "")
        ) as m_tls, mock.patch("mothowl.probes.urllib.request.urlopen") as m_open:
            resp = mock.MagicMock()
            resp.status = 200
            resp.read.return_value = b"ok"
            resp.__enter__.return_value = resp
            m_open.return_value = resp
            results = run_probes(targets)
        self.assertEqual(m_tls.call_count, 2)
        self.assertTrue(all(r.tls_days_remaining == 60 for r in results))

    def test_redirect_boundary_not_contains_and_socks5_tunnel(self) -> None:
        import os
        import socket
        import struct

        class _BoundaryHandler(http.server.BaseHTTPRequestHandler):
            def do_GET(self) -> None:
                if self.path == "/sso":
                    self.send_response(302)
                    self.send_header("Location", "https://idp.example.com/oauth/authorize")
                    self.end_headers()
                    return
                if self.path == "/public":
                    assert self.headers.get("Authorization") == "Bearer secret-tok"
                    self.send_response(200)
                    self.send_header("Content-Type", "application/json")
                    self.end_headers()
                    self.wfile.write(b'{"ok":true,"mode":"clean"}')
                    return
                self.send_response(404)
                self.end_headers()

            def log_message(self, format: str, *args: object) -> None:
                return

        http_srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), _BoundaryHandler)
        http_port = http_srv.server_address[1]
        threading.Thread(target=http_srv.serve_forever, daemon=True).start()

        # Minimal RFC 1928 no-auth SOCKS5 forwarder strictly for unit test
        socks_sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        socks_sock.bind(("127.0.0.1", 0))
        socks_port = socks_sock.getsockname()[1]
        socks_sock.listen(5)
        stop_flag = threading.Event()

        def _relay(src: socket.socket, dst: socket.socket) -> None:
            try:
                while True:
                    data = src.recv(4096)
                    if not data:
                        break
                    dst.sendall(data)
            except OSError:
                pass
            finally:
                try:
                    dst.shutdown(socket.SHUT_WR)
                except OSError:
                    pass

        def _serve_socks() -> None:
            socks_sock.settimeout(0.2)
            while not stop_flag.is_set():
                try:
                    cli, _ = socks_sock.accept()
                except socket.timeout:
                    continue
                except OSError:
                    break
                cli.recv(2)
                nmethods = cli.recv(1)
                if not nmethods:
                    cli.close()
                    continue
                # Accept greeting already read if 3 bytes arrived; simplify cleanly:
                cli.close()

        # Use clean byte-exact SOCKS5 handler
        socks_sock.close()
        socks_srv = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        socks_srv.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        socks_srv.bind(("127.0.0.1", 0))
        socks_port = socks_srv.getsockname()[1]
        socks_srv.listen(8)

        def _read_n(s: socket.socket, n: int) -> bytes:
            b = bytearray()
            while len(b) < n:
                c = s.recv(n - len(b))
                if not c:
                    raise OSError("eof")
                b.extend(c)
            return bytes(b)

        def _handle_socks(cli: socket.socket) -> None:
            try:
                _ver, nm = _read_n(cli, 2)
                _read_n(cli, nm)
                cli.sendall(b"\x05\x00")
                hdr = _read_n(cli, 4)
                atyp = hdr[3]
                if atyp == 1:
                    host = socket.inet_ntop(socket.AF_INET, _read_n(cli, 4))
                else:
                    ln = _read_n(cli, 1)[0]
                    host = _read_n(cli, ln).decode("ascii")
                dport = struct.unpack("!H", _read_n(cli, 2))[0]
                up = socket.create_connection((host, dport), timeout=4)
                cli.sendall(b"\x05\x00\x00\x01\x00\x00\x00\x00\x00\x00")
                t1 = threading.Thread(target=_relay, args=(cli, up), daemon=True)
                t2 = threading.Thread(target=_relay, args=(up, cli), daemon=True)
                t1.start()
                t2.start()
                t1.join(timeout=3)
                t2.join(timeout=3)
                up.close()
            finally:
                cli.close()

        def _accept_loop() -> None:
            socks_srv.settimeout(0.2)
            while not stop_flag.is_set():
                try:
                    c, _ = socks_srv.accept()
                except socket.timeout:
                    continue
                except OSError:
                    break
                threading.Thread(target=_handle_socks, args=(c,), daemon=True).start()

        threading.Thread(target=_accept_loop, daemon=True).start()
        try:
            with mock.patch.dict(os.environ, {"TEST_PROBE_TOK": "secret-tok"}, clear=False):
                res_sso = probe_http(
                    HttpTarget(
                        name="sso-jump",
                        url=f"http://127.0.0.1:{http_port}/sso",
                        instance="on-prem",
                        expected_statuses=(302,),
                        header_contains=(("location", "/oauth/authorize"),),
                        follow_redirects=False,
                        check_tls=False,
                        proxy=f"socks5h://127.0.0.1:{socks_port}",
                    )
                )
                self.assertTrue(res_sso.ok, res_sso.error)
                self.assertEqual(res_sso.status_code, 302)
                self.assertEqual(res_sso.instance, "on-prem")

                res_pub_ok = probe_http(
                    HttpTarget(
                        name="pub-clean",
                        url=f"http://127.0.0.1:{http_port}/public",
                        not_contains=("forbidden-tenant",),
                        auth_token_env="TEST_PROBE_TOK",
                        check_tls=False,
                    )
                )
                self.assertTrue(res_pub_ok.ok, res_pub_ok.error)

                res_pub_bad = probe_http(
                    HttpTarget(
                        name="pub-leak",
                        url=f"http://127.0.0.1:{http_port}/public",
                        not_contains=("clean",),
                        auth_token_env="TEST_PROBE_TOK",
                        check_tls=False,
                    )
                )
                self.assertFalse(res_pub_bad.ok)
        finally:
            stop_flag.set()
            socks_srv.close()
            http_srv.shutdown()
            http_srv.server_close()
