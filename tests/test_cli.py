"""CLI smoke tests for inspect, repos, and guard subcommands."""

import http.server
import json
import tempfile
import threading
import unittest
from io import StringIO
from pathlib import Path
from unittest.mock import patch

from mothowl.cli import main


class _OkHandler(http.server.BaseHTTPRequestHandler):
    def do_GET(self) -> None:
        self.send_response(200)
        self.end_headers()
        self.wfile.write(b"ok")

    def log_message(self, format: str, *args: object) -> None:
        return


class CLITests(unittest.TestCase):
    def test_inspect_and_guard_cli(self) -> None:
        srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), _OkHandler)
        port = srv.server_address[1]
        t = threading.Thread(target=srv.serve_forever, daemon=True)
        t.start()
        try:
            with tempfile.TemporaryDirectory() as tmp:
                manifest = Path(tmp) / "fleet.yaml"
                manifest.write_text(
                    f"""
env: local-test
probes:
  - name: local-ok
    url: http://127.0.0.1:{port}/health
    check_tls: false
compute:
  disks:
    - path: /
      min_free_pct: 1.0
""",
                    encoding="utf-8",
                )
                out_buf = StringIO()
                with patch("sys.stdout", out_buf):
                    rc = main(["inspect", "--manifest", str(manifest), "--out", str(Path(tmp) / "out"), "--json"])
                self.assertEqual(rc, 0)
                data = json.loads(out_buf.getvalue())
                self.assertEqual(data["report"]["status"], "pass")

                g_buf = StringIO()
                with patch("sys.stdout", g_buf):
                    rc2 = main(["guard", "--action", "raw_sql_write"])
                self.assertEqual(rc2, 1)
                self.assertEqual(json.loads(g_buf.getvalue())["level"], "BLOCKED")

                # Explicit --state-db persists CLI inspect runs into LifecycleStore.
                db_path = Path(tmp) / "state.db"
                out_buf2 = StringIO()
                with patch("sys.stdout", out_buf2):
                    rc3 = main(
                        [
                            "inspect",
                            "--manifest",
                            str(manifest),
                            "--out",
                            str(Path(tmp) / "out2"),
                            "--state-db",
                            str(db_path),
                            "--json",
                        ]
                    )
                self.assertEqual(rc3, 0)
                from mothowl.store import LifecycleStore

                st = LifecycleStore(db_path)
                try:
                    meta = st.latest_inspection_meta()
                    assert meta is not None
                    self.assertEqual(meta["env"], "local-test")
                    self.assertGreaterEqual(meta["pass_count"], 1)
                finally:
                    st.close()
        finally:
            srv.shutdown()
            srv.server_close()
