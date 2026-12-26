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
