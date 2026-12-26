"""Tests for evidence bundle writing and Acahti Argos --dash ingest streaming."""

import http.server
import json
import tempfile
import threading
import unittest
from pathlib import Path

from mothowl.report import build_argos_report, stream_to_acahti, write_evidence_bundle


class _IngestHandler(http.server.BaseHTTPRequestHandler):
    calls: list[tuple[str, str]] = []

    def _record(self) -> None:
        _IngestHandler.calls.append((self.command, self.path))
        length = int(self.headers.get("Content-Length", "0"))
        if length:
            self.rfile.read(length)

    def do_POST(self) -> None:
        self._record()
        if self.path == "/api/argos/runs":
            body = json.dumps({"sid": "abc123def456", "url": "https://example.com/argos/runs/abc123def456"}).encode()
            self.send_response(201)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(body)
        else:
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(b"{}")

    def do_PUT(self) -> None:
        self._record()
        self.send_response(200)
        self.end_headers()

    def log_message(self, format: str, *args: object) -> None:
        return


class ReportDashTests(unittest.TestCase):
    def test_bundle_and_stream_to_acahti(self) -> None:
        _IngestHandler.calls = []
        srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), _IngestHandler)
        port = srv.server_address[1]
        t = threading.Thread(target=srv.serve_forever, daemon=True)
        t.start()
        try:
            with tempfile.TemporaryDirectory() as tmp:
                report = build_argos_report(
                    "mothowl-demo",
                    "test",
                    [
                        {
                            "id": "mothowl:probe-demo",
                            "slug": "mothowl-probe-demo",
                            "title": "Probe demo",
                            "group": "probe",
                            "pack": "mothowl",
                            "iteration": 0,
                            "status": "pass",
                            "elapsed_s": 0.05,
                            "summary": "HTTP 200",
                            "error": "",
                            "metrics": {},
                        }
                    ],
                )
                run_dir = write_evidence_bundle(tmp, "mothowl-demo", report, {"noise_evaluation": {}})
                for name in ("report.json", "report.md", "report.html", "events.jsonl", "fingerprints.json"):
                    self.assertTrue((run_dir / name).is_file())
                sid, url = stream_to_acahti(
                    report, run_dir, root_url=f"http://127.0.0.1:{port}", token="tok-demo"
                )
                self.assertEqual(sid, "abc123def456")
                self.assertTrue(url.endswith("/abc123def456"))
                paths = [p for _, p in _IngestHandler.calls]
                self.assertIn("/api/argos/runs", paths)
                self.assertIn("/api/argos/runs/abc123def456/events", paths)
                self.assertIn("/api/argos/runs/abc123def456/finish", paths)
        finally:
            srv.shutdown()
            srv.server_close()
