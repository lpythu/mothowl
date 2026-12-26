"""Tests for Aliyun SLS signing and SQL aggregation against a mock endpoint."""

import http.server
import json
import threading
import unittest
import urllib.parse

from mothowl.sls import AliyunSLSClient, sign_sls_request


class _MockSLSHandler(http.server.BaseHTTPRequestHandler):
    seen_auth: str = ""
    seen_query: str = ""

    def do_GET(self) -> None:
        _MockSLSHandler.seen_auth = self.headers.get("Authorization", "")
        parsed = urllib.parse.urlparse(self.path)
        qs = urllib.parse.parse_qs(parsed.query)
        _MockSLSHandler.seen_query = qs.get("query", [""])[0]
        if "group by app" in _MockSLSHandler.seen_query:
            payload = [{"app": "gateway", "cnt": "1200"}, {"app": "worker", "cnt": "50"}]
        else:
            payload = [
                {
                    "app": "gateway",
                    "pod": "gw-1",
                    "ts": "1766718000",
                    "content": "ERROR failed token=secret123 from 203.0.113.5",
                },
                {
                    "app": "gateway",
                    "pod": "gw-2",
                    "ts": "1766718060",
                    "content": "ERROR failed token=secret999 from 203.0.113.9",
                },
            ]
        data = json.dumps(payload).encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, format: str, *args: object) -> None:
        return


class SLSTests(unittest.TestCase):
    def test_sign_deterministic(self) -> None:
        sig = sign_sls_request("sk-demo", "GET", "Sat, 26 Dec 2026 03:00:00 GMT", "/logstores/stdout?from=1&to=2&type=log")
        self.assertTrue(len(sig) > 10)
        self.assertEqual(
            sig,
            sign_sls_request("sk-demo", "GET", "Sat, 26 Dec 2026 03:00:00 GMT", "/logstores/stdout?from=1&to=2&type=log"),
        )

    def test_volume_and_error_clustering(self) -> None:
        srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), _MockSLSHandler)
        port = srv.server_address[1]
        t = threading.Thread(target=srv.serve_forever, daemon=True)
        t.start()
        try:
            cli = AliyunSLSClient(
                project="demo-proj",
                logstore="stdout",
                endpoint="example.com",
                access_key_id="ak-demo",
                access_key_secret="sk-demo",
                base_url=f"http://127.0.0.1:{port}",
            )
            vols = cli.query_app_volumes(window_s=900, now_ts=1766718100)
            self.assertTrue(_MockSLSHandler.seen_auth.startswith("LOG ak-demo:"))
            self.assertEqual(vols[0].app, "gateway")
            self.assertEqual(vols[0].count, 1200)
            clusters = cli.query_error_clusters(window_s=900, now_ts=1766718100)
            self.assertEqual(len(clusters), 1)
            self.assertEqual(clusters[0].count, 2)
            self.assertNotIn("secret123", clusters[0].sample_redacted)
        finally:
            srv.shutdown()
            srv.server_close()
