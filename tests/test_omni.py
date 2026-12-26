"""End-to-end tests for Mothowl Omni-Watch (SSE, 7 domains, canary, webhooks, 4-valve governor)."""

import datetime
import http.server
import json
import os
import tempfile
import threading
import time
import unittest
import urllib.error
import urllib.request
from pathlib import Path
from unittest import mock

from mothowl.benchyard import MothowlOrchestrator
from mothowl.dashboard import DashboardApp, create_server
from mothowl.guard import sign_webhook_payload
from mothowl.omni import AcahtiSSEWorker, OmniEngine
from mothowl.store import LifecycleStore


class _MockAcahtiHandler(http.server.BaseHTTPRequestHandler):
    reruns: list[str] = []
    dispatches: list[dict[str, object]] = []
    wakes: list[dict[str, object]] = []

    def log_message(self, format: str, *args: object) -> None:
        return

    def _send(self, code: int, obj: object) -> None:
        raw = json.dumps(obj).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def do_GET(self) -> None:
        if self.path.startswith("/api/events"):
            self.send_response(200)
            self.send_header("Content-Type", "text/event-stream")
            self.end_headers()
            frames = [
                'id: ep1.1\ndata: {"type":"forgejo","data":{"repo":"acme/billing","commit":"abc123"}}\n\n',
                'id: ep1.2\ndata: {"type":"pipeline.updated","data":{"repo":"acme/billing","status":"failed"}}\n\n',
                'id: ep1.3\ndata: {"type":"argos.updated","data":{"repo":"acme/billing","status":"fail"}}\n\n',
            ]
            for fr in frames:
                self.wfile.write(fr.encode("utf-8"))
                self.wfile.flush()
            return
        if self.path.startswith("/api/pipelines"):
            self._send(
                200,
                {
                    "items": [
                        {
                            "repo": "acme/billing",
                            "number": 7,
                            "status": "failed",
                            "branch": "main",
                            "commit": "deadbeef1234",
                            "message": "timeout pulling base image",
                        },
                        {
                            "repo": "acme/api",
                            "number": 8,
                            "status": "failed",
                            "branch": "main",
                            "commit": "cafe5678",
                            "message": "SyntaxError in handler.py",
                        },
                    ]
                },
            )
            return
        if self.path.startswith("/api/repos/acme/billing/pipelines/7/log"):
            self._send(200, {"log": "dial tcp: i/o timeout while pulling registry"})
            return
        if self.path.startswith("/api/repos/acme/api/pipelines/8/log"):
            self._send(200, {"log": "SyntaxError: invalid syntax at line 42"})
            return
        if self.path.startswith("/api/work/items") and "view=to_approve" in self.path:
            self._send(
                200,
                {
                    "items": [
                        {
                            "id": 901,
                            "title": "Outbound proposal with 10.0.0.5",
                            "description": "internal ip leak test",
                        }
                    ]
                },
            )
            return
        if self.path.startswith("/api/work/items"):
            self._send(
                200,
                {
                    "items": [
                        {
                            "id": 500,
                            "type": "bug",
                            "status": "in_progress",
                            "title": "Billing retry storm",
                            "verify_failed": True,
                            "updated_at": "2026-12-26T08:00:00Z",
                        }
                    ]
                },
            )
            return
        if self.path.startswith("/api/argos/runs"):
            self._send(
                200,
                {"items": [{"sid": "arg-fail-1", "status": "fail", "slug": "smoke", "env": "prod", "packs": ["core"]}]},
            )
            return
        if self.path.startswith("/api/work/metrics"):
            self._send(
                200,
                {
                    "metrics": [
                        {
                            "key": "pipeline_failure_rate",
                            "enabled": True,
                            "direction": "down",
                            "threshold": 0.2,
                            "current": {"value": 0.5, "sample": 6},
                            "description": "Mainline pipeline failures",
                        }
                    ]
                },
            )
            return
        if self.path.startswith("/api/work/runner/status"):
            self._send(200, {"enabled": True, "delegate_login": "benchyard"})
            return
        self._send(404, {"error": "not found"})

    def do_POST(self) -> None:
        length = int(self.headers.get("Content-Length") or 0)
        body = json.loads(self.rfile.read(length).decode("utf-8") or "{}") if length else {}
        if self.path == "/api/repos/acme/billing/pipelines/7/rerun":
            self.reruns.append("acme/billing#7")
            self._send(200, {"ok": True})
            return
        if self.path == "/api/work/items":
            self.dispatches.append(body)
            self._send(201, {"id": 700 + len(self.dispatches)})
            return
        if self.path.endswith("/run/wake"):
            self.wakes.append({"path": self.path, "body": body})
            self._send(200, {"run": {"status": "queued", "session_id": "sess-1"}})
            return
        self._send(404, {"error": "not found"})


class OmniEngineE2ETests(unittest.TestCase):
    def test_sse_domains_canary_webhooks_and_governor_e2e(self) -> None:
        _MockAcahtiHandler.reruns = []
        _MockAcahtiHandler.dispatches = []
        _MockAcahtiHandler.wakes = []
        mock_srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), _MockAcahtiHandler)
        mock_port = mock_srv.server_address[1]
        threading.Thread(target=mock_srv.serve_forever, daemon=True).start()
        mock_url = f"http://127.0.0.1:{mock_port}"

        with tempfile.TemporaryDirectory() as tmp:
            tdir = Path(tmp)
            db_path = tdir / "state.db"
            manifest_path = tdir / "fleet.json"
            manifest_path.write_text(
                json.dumps(
                    {
                        "env": "e2e",
                        "probes": [],
                        "acahti": {"url_env": "ACAHTI_ROOT_URL", "token_env": "ACAHTI_TOKEN"},
                        "omni": {
                            "enabled": True,
                            "sse_enabled": True,
                            "canary_window_s": 30,
                            "per_repo_open_pr_cap": 1,
                            "daily_dispatch_budget": 1,
                            "dismiss_cooldown_days": 14,
                            "auto_heal_l1": True,
                            "auto_dispatch_l2": True,
                            "allowlist_repos": ["*"],
                        },
                    }
                ),
                encoding="utf-8",
            )
            env = {
                "ACAHTI_ROOT_URL": mock_url,
                "ACAHTI_TOKEN": "tok-test",
                "MOTHOWL_WEBHOOK_SECRET": "whsec-test",
            }
            with mock.patch.dict(os.environ, env, clear=False):
                store = LifecycleStore(db_path)
                # 1) Test live AcahtiSSEWorker reading frames & saving cursor
                sse = AcahtiSSEWorker(store, mock_url, "tok-test")
                sse.start()
                for _ in range(30):
                    if sse.events_received >= 3:
                        break
                    time.sleep(0.05)
                sse.stop()
                self.assertGreaterEqual(sse.events_received, 3)
                self.assertEqual(store.get_meta("acahti_sse_cursor"), "ep1.3")

                # 2) Run full OmniEngine cycle against mock Acahti
                orch = MothowlOrchestrator(store, json.loads(manifest_path.read_text()), tdir / "runner.json")
                engine = OmniEngine(store, orch, json.loads(manifest_path.read_text()), workspace_root=str(tdir), runner_config_path=tdir / "runner.json")

                # Seed baseline inspection + an already-due canary that regresses
                store.record_inspection(
                    {"env": "e2e", "status": "pass", "summary": {"pass": 2, "fail": 0, "skip": 0}, "cases": []},
                    {"volumes": [], "noise_evaluation": {"unexpected": [], "suppressed": [], "expired": []}},
                    stamp="20261226-080000",
                )
                past = (datetime.datetime.now(tz=datetime.timezone.utc) - datetime.timedelta(minutes=6)).isoformat()
                store.upsert_release_canary(
                    dedup_key="canary:api:v1.2.3",
                    repo="api",
                    tag_or_sha="v1.2.3",
                    check_after=past,
                    baseline={"fail_count": 0, "unexpected_fps": []},
                )
                # New inspection with a failure triggers canary regression!
                store.record_inspection(
                    {"env": "e2e", "status": "fail", "summary": {"pass": 1, "fail": 1, "skip": 0}, "cases": []},
                    {"volumes": [], "noise_evaluation": {"unexpected": [{"fingerprint": "fp999"}], "suppressed": [], "expired": []}},
                    stamp="20261226-080600",
                )

                # Seed a task linked to I-500 (verify_failed -> auto-wake)
                t_wake = store.create_manual_task(
                    stage="ops",
                    category="probe",
                    priority="P1",
                    autonomy_level="L2_GITOPS_PR",
                    target="billing",
                    title="Retry storm",
                    detail="linked",
                )
                store.update_task(t_wake["id"], acahti_item_id=500, runner_backend="acahti_delegate", runner_status="idle")

                res = engine.run_cycle()
                # Transient billing#7 rerun exactly once!
                self.assertEqual(_MockAcahtiHandler.reruns, ["acme/billing#7"])
                # Canary detected regression!
                self.assertEqual(res["canaries"][0]["status"], "regression_detected")
                # verify_failed item woke linked session!
                self.assertTrue(any("/500/run/wake" in w["path"] for w in _MockAcahtiHandler.wakes))
                # Daily dispatch budget == 1 caps auto-dispatch at 1!
                self.assertEqual(len(res["dispatched"]), 0)  # t_wake already occupies 1 dispatched slot today!

                # Domain counts populated across multiple domains
                counts = store.omni_domain_counts()
                self.assertGreaterEqual(counts["code"], 1)
                self.assertGreaterEqual(counts["pipeline"], 1)
                self.assertGreaterEqual(counts["argos"], 1)
                self.assertGreaterEqual(counts["approval_docs"], 1)
                self.assertGreaterEqual(counts["metrics_cost"], 1)
                store.close()

                # 3) Test signed webhook endpoints & mute lock via HTTP server
                app = DashboardApp(manifest_path, state_db=db_path, runner_config=tdir / "runner.json", out_dir=tdir / "out")
                srv = create_server(app, host="127.0.0.1", port=0)
                port = srv.server_address[1]
                threading.Thread(target=srv.serve_forever, daemon=True).start()
                base = f"http://127.0.0.1:{port}"
                try:
                    raw_body = json.dumps({"event": "report.alert", "repo": "acme/web", "title": "SLO burn"}).encode("utf-8")
                    bad_req = urllib.request.Request(
                        f"{base}/api/webhooks/acahti",
                        data=raw_body,
                        method="POST",
                        headers={"Content-Type": "application/json", "X-Acahti-Signature": "sha256=bad"},
                    )
                    with self.assertRaises(urllib.error.HTTPError) as ctx:
                        urllib.request.urlopen(bad_req)
                    self.assertEqual(ctx.exception.code, 401)

                    sig = sign_webhook_payload(raw_body, "whsec-test")
                    good_req = urllib.request.Request(
                        f"{base}/api/webhooks/acahti",
                        data=raw_body,
                        method="POST",
                        headers={"Content-Type": "application/json", "X-Acahti-Signature": sig, "X-Acahti-Event": "report.alert"},
                    )
                    with urllib.request.urlopen(good_req) as r:
                        self.assertEqual(r.status, 200)

                    # GitHub webhook release registers canary
                    gh_body = json.dumps({"action": "published", "repository": {"name": "demo-app"}, "release": {"tag_name": "v2.0.0"}}).encode("utf-8")
                    gh_sig = sign_webhook_payload(gh_body, "whsec-test")
                    gh_req = urllib.request.Request(
                        f"{base}/api/webhooks/github",
                        data=gh_body,
                        method="POST",
                        headers={"Content-Type": "application/json", "X-Hub-Signature-256": gh_sig, "X-GitHub-Event": "release"},
                    )
                    with urllib.request.urlopen(gh_req) as r:
                        self.assertEqual(r.status, 200)

                    # Mute lock prevents re-opening muted optimization task
                    muted = app.store.upsert_governed_task(
                        dedup_key="opt:policy-bundle:noisy-repo",
                        stage="optimize",
                        category="policy-bundle",
                        priority="P3",
                        autonomy_level="L2_GITOPS_PR",
                        target="noisy-repo",
                        title="Noisy",
                        detail="detail",
                    )
                    mute_req = urllib.request.Request(
                        f"{base}/api/tasks/{muted}/mute",
                        data=json.dumps({"days": 14}).encode("utf-8"),
                        method="POST",
                        headers={"Content-Type": "application/json"},
                    )
                    with urllib.request.urlopen(mute_req) as r:
                        self.assertEqual(r.status, 200)
                    reopened = app.store.upsert_governed_task(
                        dedup_key="opt:policy-bundle:noisy-repo",
                        stage="optimize",
                        category="policy-bundle",
                        priority="P3",
                        autonomy_level="L2_GITOPS_PR",
                        target="noisy-repo",
                        title="Noisy",
                        detail="detail",
                    )
                    self.assertEqual(reopened, 0)

                    with urllib.request.urlopen(f"{base}/api/omni") as r:
                        omni_snap = json.loads(r.read().decode("utf-8"))
                        self.assertTrue(any(c["repo"] == "demo-app" and c["tag_or_sha"] == "v2.0.0" for c in omni_snap["canaries"]))
                finally:
                    srv.shutdown()
                    srv.server_close()
                    app.store.close()
        mock_srv.shutdown()
        mock_srv.server_close()
