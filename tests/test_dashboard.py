"""Tests for Mothowl Dashboard HTTP API, OpenAPI 3.1 spec, and write-only secrets."""

import json
import os
import tempfile
import threading
import unittest
import urllib.error
import urllib.request
from pathlib import Path
from unittest import mock

from mothowl.dashboard import DashboardApp, _build_instances_matrix, _build_patrol_timeline, create_server


class DashboardServerTests(unittest.TestCase):
    def test_overview_openapi_and_write_only_runner_token(self) -> None:
        clean_env = {
            k: v
            for k, v in os.environ.items()
            if k not in ("ACAHTI_ROOT_URL", "ACAHTI_TOKEN", "MOTHOWL_RUNNER_TOKEN")
        }
        with mock.patch.dict(os.environ, clean_env, clear=True), tempfile.TemporaryDirectory() as tmp:
            tdir = Path(tmp)
            manifest = tdir / "fleet.json"
            manifest.write_text(json.dumps({"env": "test", "probes": []}), encoding="utf-8")
            app = DashboardApp(
                manifest,
                state_db=tdir / "state.db",
                runner_config=tdir / "runner.json",
                out_dir=tdir / "out",
            )
            task = app.store.create_manual_task(
                stage="optimize",
                category="tls",
                priority="P2",
                autonomy_level="L2_GITOPS_PR",
                target="api.acme.example",
                title="TLS renewal check",
                detail="20d left",
            )
            srv = create_server(app, host="127.0.0.1", port=0)
            port = srv.server_address[1]
            threading.Thread(target=srv.serve_forever, daemon=True).start()
            base = f"http://127.0.0.1:{port}"
            try:
                with urllib.request.urlopen(f"{base}/") as r:
                    html = r.read().decode("utf-8")
                    self.assertEqual(r.status, 200)
                    self.assertIn("Mothowl", html)
                    self.assertNotIn("JSON.stringify(changes", html)
                    self.assertNotIn("JSON.stringify(t.evidence", html)
                    self.assertNotIn("<pre>", html)
                with urllib.request.urlopen(f"{base}/openapi.json") as r:
                    spec = json.loads(r.read().decode("utf-8"))
                    self.assertEqual(spec["openapi"], "3.1.0")
                    self.assertIn("/api/overview", spec["paths"])
                    self.assertIn("/api/heartbeat", spec["paths"])
                with urllib.request.urlopen(f"{base}/api/heartbeat") as r:
                    hb = json.loads(r.read().decode("utf-8"))
                    self.assertTrue(hb["alive"])
                    self.assertEqual(hb["live_phase"], "idle")
                    self.assertTrue(len(hb["events"]) >= 1)
                with urllib.request.urlopen(f"{base}/api/overview") as r:
                    ov = json.loads(r.read().decode("utf-8"))
                    self.assertEqual(len(ov["tasks"]), 1)
                    self.assertEqual(ov["tasks"][0]["id"], task["id"])
                    self.assertIn("heartbeat", ov)
                    self.assertIn("patrol_timeline", ov)

                # PUT runner settings with a secret token and confirm GET never echoes it.
                put_req = urllib.request.Request(
                    f"{base}/api/runner",
                    data=json.dumps(
                        {
                            "mode": "benchyard_mcp",
                            "benchyard_url": "https://benchyard.example.com",
                            "token": "bya_super_secret_should_never_leak",
                            "workspace": "ops-ws",
                        }
                    ).encode("utf-8"),
                    method="PUT",
                    headers={"Content-Type": "application/json"},
                )
                with urllib.request.urlopen(put_req) as r:
                    raw = r.read().decode("utf-8")
                    self.assertNotIn("bya_super_secret_should_never_leak", raw)
                    saved = json.loads(raw)
                    self.assertTrue(saved["has_benchyard_token"])

                # Reject missing JSON Content-Type on mutations (CSRF protection).
                bad_req = urllib.request.Request(
                    f"{base}/api/tasks/{task['id']}/status",
                    data=b"status=done",
                    method="POST",
                    headers={"Content-Type": "application/x-www-form-urlencoded"},
                )
                with self.assertRaises(urllib.error.HTTPError) as ctx:
                    urllib.request.urlopen(bad_req)
                self.assertEqual(ctx.exception.code, 400)
            finally:
                srv.shutdown()
                srv.server_close()
                app.store.close()

    def test_patrol_timeline_merges_and_deduplicates_argos_runs(self) -> None:
        history = [
            {
                "stamp": "20261226-050500",
                "created_at": "2026-12-26T05:05:08+00:00",
                "env": "staging",
                "status": "pass",
                "pass_count": 29,
                "fail_count": 0,
                "min_tls_days": 43,
                "argos_sid": "sid-local",
                "argos_url": "https://argos.example/r/sid-local",
            }
        ]
        argos_runs = [
            {
                "sid": "sid-local",
                "stamp": "20261226-050500",
                "created_at": "2026-12-26T05:05:10Z",
                "env": "staging",
                "status": "pass",
            },
            {
                "sid": "sid-cron",
                "stamp": "20261226-060047",
                "created_at": "2026-12-26T06:00:48Z",
                "env": "staging",
                "status": "fail",
                "summary": {"pass": 28, "fail": 1},
            },
        ]
        tl = _build_patrol_timeline(history, argos_runs)
        self.assertEqual(len(tl), 2)
        self.assertEqual(tl[0]["sid"], "sid-local")
        self.assertEqual(tl[0]["source"], "local+argos")
        self.assertEqual(tl[1]["sid"], "sid-cron")
        self.assertEqual(tl[1]["source"], "argos")
        self.assertEqual(tl[1]["fail_count"], 1)

    def test_build_instances_matrix_aggregates_instance_checks(self) -> None:
        manifest = {
            "instances": [
                {"id": "inst-a", "name": "Acahti Cloud", "product": "acahti", "tier": "cloud", "transport": "Direct HTTPS"},
                {"id": "inst-b", "name": "Benchyard On-Prem", "product": "benchyard", "tier": "on-prem", "transport": "SOCKS5"},
            ]
        }
        ins = {
            "report": {
                "cases": [
                    {"id": "mothowl:probe-a1", "title": "Probe inst-a-health", "status": "pass", "elapsed_s": 0.2, "metrics": {"instance": "inst-a", "tls_days_remaining": 90}},
                    {"id": "mothowl:probe-b1", "title": "Probe inst-b-health", "status": "fail", "elapsed_s": 1.1, "error": "timeout", "metrics": {"instance": "inst-b", "tls_days_remaining": 60}},
                ]
            }
        }
        mat = _build_instances_matrix(manifest, ins)
        self.assertEqual(len(mat), 2)
        self.assertEqual(mat[0]["status"], "pass")
        self.assertEqual(mat[0]["min_tls_days"], 90)
        self.assertEqual(mat[1]["status"], "fail")
        self.assertEqual(mat[1]["max_latency_s"], 1.1)
