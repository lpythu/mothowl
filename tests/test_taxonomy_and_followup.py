"""Tests for Mothowl v0.8.0 8-type taxonomy, noise filtering, routing, and automated follow-up."""

import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from mothowl.benchyard import AcahtiRunnerBridge, MothowlOrchestrator
from mothowl.fingerprint import cluster_logs, infer_level, is_benign_log_noise
from mothowl.omni import OmniEngine
from mothowl.policy import scan_fleet_policies
from mothowl.store import LifecycleStore
from mothowl.taxonomy import (
    TYPE_CATALOG,
    bug_environment,
    category_to_type_key,
    classify_followup_state,
    resolve_target_route,
)


class TaxonomyAndFollowUpTests(unittest.TestCase):
    def test_eight_type_catalog_and_mapping(self) -> None:
        self.assertEqual(len(TYPE_CATALOG), 8)
        self.assertEqual(category_to_type_key("probe"), "probe")
        self.assertEqual(category_to_type_key("compute"), "probe")
        self.assertEqual(category_to_type_key("log-fingerprint"), "log-fingerprint")
        self.assertEqual(category_to_type_key("pipeline-failure"), "pipeline-failure")
        self.assertEqual(category_to_type_key("canary-regression"), "canary-regression")
        self.assertEqual(category_to_type_key("tls"), "tls-capacity")
        self.assertEqual(category_to_type_key("log-volume"), "log-volume")
        self.assertEqual(category_to_type_key("policy-bundle"), "policy-bundle")
        self.assertEqual(category_to_type_key("metric-breach"), "governance-argos")
        self.assertEqual(category_to_type_key("argos-regression"), "governance-argos")

    def test_log_noise_filtering_and_structured_level_priority(self) -> None:
        http_200 = '10.0.0.2:41080 - "GET /api/service/machines?status=pending&status=error&page=1 HTTP/1.1" 200'
        http_norm = '<ip> - "GET /api/service/machines?status=pending&status=error&page=<num> HTTP/<num>.<num>" <num>'
        warn_pipe = "2026-12-26 19:15:04 | [PID:15] | svc | WARNING | /app/creds.py:241 | error=AppException"
        info_kv = 'level=info time=2026-12-26T11:23:02Z caller=io_worker.go:84 msg="sendToServer failed" error="404"'
        bare_tb = "Traceback (most recent call last):"
        ssh_eof = "26.12.2026 11:17:43 ERROR ssh_server: Session failed error=early eof"
        real_err = "2026-12-26 19:23:54 | [PID:13] | gw | ERROR | /app/main.py:115 | Boom"

        self.assertTrue(is_benign_log_noise(http_200))
        self.assertTrue(is_benign_log_noise(http_norm))
        self.assertTrue(is_benign_log_noise(bare_tb))
        self.assertTrue(is_benign_log_noise(ssh_eof))
        self.assertFalse(is_benign_log_noise(real_err))

        self.assertEqual(infer_level(warn_pipe), "warning")
        self.assertEqual(infer_level(info_kv), "info")
        self.assertEqual(infer_level(http_200), "info")
        self.assertEqual(infer_level(real_err), "error")

        clusters = cluster_logs(
            [
                {"app": "api", "line": http_200},
                {"app": "worker", "line": warn_pipe},
                {"app": "app", "line": bare_tb},
                {"app": "ssh", "line": ssh_eof},
                {"app": "gw", "line": real_err},
            ]
        )
        self.assertEqual(len(clusters), 2)
        by_app = {c.app: c.level for c in clusters}
        self.assertEqual(by_app["worker"], "warning")
        self.assertEqual(by_app["gw"], "error")

    def test_store_auto_resolves_noise_tls_and_volume_and_builds_type_matrix(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            store = LifecycleStore(Path(tmp) / "state.db")
            try:
                store.upsert_governed_task(
                    dedup_key="fp:warn1",
                    stage="inspect",
                    category="log-fingerprint",
                    priority="P2",
                    autonomy_level="L2_GITOPS_PR",
                    target="worker",
                    title="[error] worker fingerprint warn1",
                    detail="Seen 5x: 2026-12-26 | [PID:1] | svc | WARNING | error=Oops",
                    evidence={"cluster": {"sample_redacted": "2026-12-26 | [PID:1] | svc | WARNING | error=Oops"}},
                )
                store.upsert_governed_task(
                    dedup_key="fp:http1",
                    stage="inspect",
                    category="log-fingerprint",
                    priority="P2",
                    autonomy_level="L2_GITOPS_PR",
                    target="api",
                    title="[error] api fingerprint http1",
                    detail='Seen 2x: 10.0.0.1 - "GET /machines?status=error HTTP/1.1" 200',
                    evidence={"cluster": {"sample_redacted": '10.0.0.1 - "GET /machines?status=error HTTP/1.1" 200'}},
                )
                store.upsert_governed_task(
                    dedup_key="opt:tls:edge-web",
                    stage="optimize",
                    category="tls",
                    priority="P2",
                    autonomy_level="L2_GITOPS_PR",
                    target="edge-web",
                    title="tls: edge-web",
                    detail="TLS expires in 18d",
                )
                store.upsert_governed_task(
                    dedup_key="opt:log-volume:worker",
                    stage="optimize",
                    category="log-volume",
                    priority="P2",
                    autonomy_level="L2_GITOPS_PR",
                    target="worker",
                    title="log-volume: worker",
                    detail="120000 lines",
                )
                store.record_inspection(
                    {
                        "env": "test",
                        "status": "pass",
                        "summary": {"pass": 1, "fail": 0, "skip": 0},
                        "cases": [
                            {
                                "id": "mothowl:probe-edge-web",
                                "title": "Probe edge-web",
                                "group": "probe-test",
                                "status": "pass",
                                "elapsed_s": 0.1,
                                "summary": "HTTP 200, TLS 90d",
                                "error": "",
                                "metrics": {"tls_days_remaining": 90},
                            }
                        ],
                    },
                    {
                        "volumes": [{"app": "worker", "count": 12000}],
                        "clusters": [],
                        "noise_evaluation": {"unexpected": [], "suppressed": [], "expired": []},
                    },
                    stamp="20261226-120000",
                    tls_warn_days=30,
                    optimize_volume_threshold=50000,
                )
                tasks = {t["dedup_key"]: t for t in store.list_tasks(limit=20)}
                self.assertEqual(tasks["fp:warn1"]["resolution"]["verified_by"], "noise_reclassified")
                self.assertEqual(tasks["fp:http1"]["resolution"]["verified_by"], "noise_reclassified")
                self.assertEqual(tasks["opt:tls:edge-web"]["resolution"]["verified_by"], "tls_renewed")
                self.assertEqual(tasks["opt:log-volume:worker"]["resolution"]["verified_by"], "log_volume_normalized")

                metrics = store.pipeline_metrics()
                self.assertEqual(len(metrics["type_matrix"]), 8)
                tmap = {m["type_key"]: m for m in metrics["type_matrix"]}
                self.assertEqual(tmap["log-fingerprint"]["verified"], 2)
                self.assertEqual(tmap["tls-capacity"]["verified"], 1)
                self.assertEqual(tmap["log-volume"]["verified"], 1)
            finally:
                store.close()

    def test_routing_bug_env_and_followup_state(self) -> None:
        manifest = {
            "env": "staging-test",
            "routing": {
                "default_infra_repo": "infra-cfg",
                "target_repo_map": {"billing-worker": "billing-svc"},
                "repo_project_map": {"billing-svc": "billing"},
            },
        }
        known = {"billing-svc", "infra-cfg", "web-app", "argos-pack"}
        self.assertEqual(bug_environment(manifest), "test")
        r1 = resolve_target_route("billing-worker", "log-fingerprint", manifest, known)
        self.assertEqual(r1["repo"], "billing-svc")
        self.assertEqual(r1["project"], "billing")
        r2 = resolve_target_route("edge-cert", "tls", manifest, known)
        self.assertEqual(r2["repo"], "infra-cfg")
        r3 = resolve_target_route("web-app-worker", "log-fingerprint", manifest, known)
        self.assertEqual(r3["repo"], "web-app")

        self.assertEqual(
            classify_followup_state(
                {"runner_status": "open", "category": "log-fingerprint", "autonomy_level": "L2_GITOPS_PR", "hit_count": 1, "target": "billing-worker"},
                r1,
                auto_dispatch_l2=True,
                allowlist_repos=["*"],
            ),
            "confirming_hit_1",
        )
        self.assertEqual(
            classify_followup_state(
                {"runner_status": "open", "category": "log-fingerprint", "autonomy_level": "L2_GITOPS_PR", "hit_count": 2, "target": "billing-worker"},
                r1,
                auto_dispatch_l2=True,
                allowlist_repos=["*"],
            ),
            "queued_for_governor",
        )

    def test_policy_excludes_branch_hygiene_from_remote_bundles(self) -> None:
        with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
            repo = Path(tmp) / "sample-repo"
            repo.mkdir()
            import subprocess
            subprocess.run(["git", "init", "-b", "main", str(repo)], check=True, capture_output=True)
            (repo / "README.md").write_text("hi\n", encoding="utf-8")
            subprocess.run(["git", "-C", str(repo), "add", "."], check=True, capture_output=True)
            subprocess.run(
                ["git", "-C", str(repo), "-c", "user.name=t", "-c", "user.email=t@e", "commit", "-m", "init"],
                check=True,
                capture_output=True,
            )
            (repo / "dirty.txt").write_text("dirty\n", encoding="utf-8")
            rep = scan_fleet_policies(tmp, {})
            self.assertEqual(rep["repos"][0]["rules"]["branch"], "warn")
            self.assertEqual(rep["bundles"], [])

    def test_acahti_bridge_bug_env_request_key_and_bilateral_close(self) -> None:
        bridge = AcahtiRunnerBridge("https://acahti.example.com", "tok")
        calls: list[tuple[str, str, dict | None]] = []

        def _fake_req(method: str, path: str, payload: dict | None = None) -> dict:
            calls.append((method, path, payload))
            if method == "POST" and path == "/api/work/items":
                return {"id": 99}
            if method == "POST" and path == "/api/work/items/99/run/wake":
                return {"run": {"status": "queued"}}
            if method == "GET" and path == "/api/work/items/99":
                return {"id": 99, "revision": 3, "type": "bug", "status": "in_progress", "environment": "test"}
            return {"ok": True}

        with patch.object(bridge, "_request", side_effect=_fake_req):
            bridge.dispatch_task_item(
                {
                    "ref": "MO-10",
                    "dedup_key": "fp:abc",
                    "stage": "inspect",
                    "priority": "P2",
                    "title": "error spike",
                    "target": "billing-svc",
                    "argos_sid": "sid123",
                },
                "billing",
                "benchyard",
                environment="test",
            )
            bridge.close_verified_item(99, "Auto-verified")

        create_body = calls[0][2]
        assert create_body is not None
        self.assertEqual(create_body["type"], "bug")
        self.assertEqual(create_body["environment"], "test")
        self.assertEqual(create_body["request_key"], "mothowl:fp:abc")
        self.assertEqual(create_body["links"], [{"to_type": "argos", "to_key": "sid123"}])

        patch_call = next(c for c in calls if c[0] == "PATCH")
        self.assertEqual(patch_call[1], "/api/work/items/99")
        self.assertEqual(patch_call[2], {"revision": 3, "status": "done", "environment": "test"})

    def test_metric_breach_creates_governance_item_and_auto_resolves(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            store = LifecycleStore(Path(tmp) / "state.db")
            manifest = {
                "acahti": {"url": "https://acahti.example.com", "token_env": "AC_TOK", "project": "platform"},
                "omni": {"auto_heal_l1": True, "auto_dispatch_l2": False},
            }
            orch = MothowlOrchestrator(store, manifest)
            omni = OmniEngine(store, orch, manifest)
            try:
                class _Bridge:
                    def __init__(self, metrics: list[dict]) -> None:
                        self.metrics = metrics
                        self.created = 0

                    def list_pipelines(self, limit: int = 30) -> list[dict]:
                        return []

                    def list_work_items(self, view: str = "", limit: int = 25) -> list[dict]:
                        return []

                    def list_all_argos_runs(self, limit: int = 30) -> list[dict]:
                        return []

                    def list_team_metrics(self, window: str = "7d") -> list[dict]:
                        return self.metrics

                    def create_governance_item(self, task: dict, project: str, body: str) -> int:
                        self.created += 1
                        return 501

                b1 = _Bridge([{"key": "wip_age", "enabled": True, "direction": "down", "threshold": 10, "current": {"value": 20.5, "sample": 10}}])
                with patch.object(omni, "_bridge", return_value=b1):
                    omni.sync_acahti_domains()
                t = store.list_tasks(limit=10)[0]
                self.assertEqual(t["acahti_item_id"], 501)
                self.assertEqual(t["loop_stage"], "verifying")
                self.assertEqual(b1.created, 1)

                b2 = _Bridge([{"key": "wip_age", "enabled": True, "direction": "down", "threshold": 10, "current": {"value": 4.0, "sample": 10}}])
                with patch.object(omni, "_bridge", return_value=b2):
                    omni.sync_acahti_domains()
                t2 = store.get_task(t["id"])
                assert t2 is not None
                self.assertEqual(t2["runner_status"], "done")
                self.assertEqual(t2["resolution"]["verified_by"], "metric_recovered")
            finally:
                store.close()


if __name__ == "__main__":
    unittest.main()
