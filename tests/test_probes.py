"""Tests for active HTTP probes using an ephemeral local HTTP server."""

import http.server
import threading
import unittest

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
