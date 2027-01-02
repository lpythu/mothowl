"""Tests for closed-loop auto-verification, L1 healing, Prometheus K8s checks, TCP probes, and extra SLS logstores."""

import datetime
import json
import socket
import tempfile
import threading
import unittest
from pathlib import Path
from unittest.mock import patch

from mothowl.benchyard import MothowlOrchestrator
from mothowl.omni import _TRANSIENT_CI_RE, OmniEngine
from mothowl.probes import HttpTarget, probe_http
from mothowl.prom import PrometheusClient, run_prometheus_checks
from mothowl.sls import AliyunSLSClient
from mothowl.store import LifecycleStore


class _FakePromClient(PrometheusClient):
    def __init__(self, responses: dict[str, list[dict]]) -> None:
        super().__init__("https://prom.example.com", auth_mode="none")
        self.responses = responses

    def query(self, promql: str) -> list[dict]:
        for needle, payload in self.responses.items():
            if needle in promql:
                return payload
        return []


class ClosedLoopAndPromTests(unittest.TestCase):
    def test_transient_ci_regex_matches_uv_and_network_timeouts(self) -> None:
        samples = [
            "error: Request failed after 3 retries in 46.0s",
            "No solution found when resolving dependencies",
            "Failed to download `hatchling==1.27.0`",
            "dial tcp 1.2.3.4:443: i/o timeout",
            "unexpected EOF",
            "Connection timed out",
            "network is unreachable",
        ]
        for msg in samples:
            self.assertIsNotNone(_TRANSIENT_CI_RE.search(msg), msg)
        self.assertIsNone(_TRANSIENT_CI_RE.search("AssertionError: expected 200 got 500"))

    def test_probe_pass_auto_closes_inspect_avail_canary_and_stale_fp(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            store = LifecycleStore(Path(tmp) / "state.db")
            try:
                # 1. Failing inspection opens inspect task + optimization availability task + canary + fp
                fail_report = {
                    "env": "test",
                    "status": "fail",
                    "summary": {"pass": 0, "fail": 1, "skip": 0},
                    "cases": [
                        {
                            "id": "mothowl:probe-api-health",
                            "title": "Probe api-health",
                            "group": "probe-core",
                            "status": "fail",
                            "elapsed_s": 0.4,
                            "summary": "HTTP 503",
                            "error": "status 503 not in [200]",
                            "metrics": {},
                        }
                    ],
                }
                fail_findings = {
                    "volumes": [{"app": "api", "count": 10}],
                    "clusters": [],
                    "noise_evaluation": {
                        "unexpected": [
                            {"fingerprint": "deadbeef", "app": "api", "level": "error", "count": 2, "signature": "boom"}
                        ],
                        "suppressed": [],
                        "expired": [],
                    },
                }
                store.record_inspection(fail_report, fail_findings, stamp="20261226-100000")
                store.record_optimization(
                    {"repo_count": 1, "repos_with_ci": 1, "repos_dirty": 0},
                    [{"category": "availability", "target": "api-health", "priority": "P1", "level": "L0_OBSERVE", "detail": "down"}],
                )
                store.upsert_governed_task(
                    dedup_key="canary:demo:v1.0.0",
                    stage="inspect",
                    category="canary-regression",
                    priority="P1",
                    autonomy_level="L2_GITOPS_PR",
                    target="demo",
                    title="Post-release regression on demo v1.0.0",
                    detail="fail_delta=+1",
                    evidence={"verdict": {"fail_delta": 1, "new_fingerprints": []}},
                )
                # Backdate fp last_seen_at beyond 20m
                old_ts = (
                    datetime.datetime.now(tz=datetime.timezone.utc) - datetime.timedelta(minutes=30)
                ).replace(microsecond=0).isoformat()
                with store._lock:
                    store._conn.execute("UPDATE ops_tasks SET last_seen_at=? WHERE dedup_key='fp:deadbeef'", (old_ts,))
                    store._conn.commit()

                # 2. Passing inspection auto-closes all four!
                pass_report = {
                    "env": "test",
                    "status": "pass",
                    "summary": {"pass": 1, "fail": 0, "skip": 0},
                    "cases": [
                        {
                            "id": "mothowl:probe-api-health",
                            "title": "Probe api-health",
                            "group": "probe-core",
                            "status": "pass",
                            "elapsed_s": 0.1,
                            "summary": "HTTP 200 (0.1s)",
                            "error": "",
                            "metrics": {},
                        }
                    ],
                }
                pass_findings = {
                    "volumes": [{"app": "api", "count": 10}],
                    "clusters": [],
                    "noise_evaluation": {"unexpected": [], "suppressed": [], "expired": []},
                }
                store.record_inspection(pass_report, pass_findings, stamp="20261226-102500")

                tasks = {t["dedup_key"]: t for t in store.list_tasks(limit=20)}
                for dk, exp_vb in (
                    ("inspect:mothowl:probe-api-health", "probe_verified_pass"),
                    ("opt:availability:api-health", "probe_verified_pass"),
                    ("canary:demo:v1.0.0", "canary_recovered"),
                    ("fp:deadbeef", "log_fingerprint_cleared"),
                ):
                    self.assertEqual(tasks[dk]["runner_status"], "done", dk)
                    self.assertEqual(tasks[dk]["loop_stage"], "verified", dk)
                    self.assertTrue(tasks[dk]["resolution"]["auto_closed"], dk)
                    self.assertEqual(tasks[dk]["resolution"]["verified_by"], exp_vb, dk)

                metrics = store.pipeline_metrics()
                self.assertEqual(metrics["verified_count"], 4)
                self.assertEqual(metrics["auto_verified_count"], 4)
                self.assertIsNotNone(metrics["avg_mttr_s"])
                self.assertEqual(len(metrics["recent_proofs"]), 4)
            finally:
                store.close()

    def test_l1_rerun_marks_healing_and_green_pipeline_auto_closes(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            store = LifecycleStore(Path(tmp) / "state.db")
            manifest = {
                "acahti": {"url": "https://acahti.example.com", "token_env": "TEST_AC_TOK"},
                "omni": {"auto_heal_l1": True, "auto_dispatch_l2": False},
            }
            orch = MothowlOrchestrator(store, manifest)
            omni = OmniEngine(store, orch, manifest)
            try:
                class _FakeBridge:
                    def __init__(self, pipes: list[dict], log_txt: str = "", item_status: str = "done") -> None:
                        self.pipes = pipes
                        self.log_txt = log_txt
                        self.reruns = 0
                        self.item_status = item_status

                    def list_pipelines(self, limit: int = 30) -> list[dict]:
                        return self.pipes

                    def get_pipeline_log(self, owner: str, name: str, num: int, tail_lines: int = 80) -> str:
                        return self.log_txt

                    def rerun_pipeline(self, owner: str, name: str, num: int) -> dict:
                        self.reruns += 1
                        return {"ok": True}

                    def list_work_items(self, view: str = "", limit: int = 25) -> list[dict]:
                        return []

                    def list_all_argos_runs(self, limit: int = 20) -> list[dict]:
                        return []

                    def list_team_metrics(self, window: str = "7d") -> list[dict]:
                        return []

                b1 = _FakeBridge(
                    [{"repo": "org/app", "number": 42, "status": "failed", "branch": "main", "ref": "main"}],
                    log_txt="Request failed after 3 retries in 46.0s resolving hatchling",
                )
                with patch.object(omni, "_bridge", return_value=b1):
                    res1 = omni.sync_acahti_domains()
                self.assertEqual(res1["auto_reruns"], 1)
                self.assertEqual(b1.reruns, 1)
                tasks = store.list_tasks(limit=10)
                self.assertEqual(tasks[0]["runner_status"], "healing")
                self.assertEqual(tasks[0]["loop_stage"], "fixing")
                self.assertEqual(tasks[0]["resolution"]["action"], "l1_auto_rerun")

                # Subsequent pipeline #43 green auto-closes #42
                b2 = _FakeBridge(
                    [
                        {"repo": "org/app", "number": 42, "status": "failed", "branch": "main", "ref": "main"},
                        {"repo": "org/app", "number": 43, "status": "success", "branch": "main", "ref": "main"},
                    ]
                )
                with patch.object(omni, "_bridge", return_value=b2):
                    omni.sync_acahti_domains()
                updated = store.get_task(tasks[0]["id"])
                assert updated is not None
                self.assertEqual(updated["runner_status"], "done")
                self.assertEqual(updated["resolution"]["verified_by"], "pipeline_green")
            finally:
                store.close()

    def test_canary_fail_delta_is_repo_scoped_not_fleet_wide(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            store = LifecycleStore(Path(tmp) / "state.db")
            manifest = {
                "omni": {"canary_window_s": 30},
                "routing": {
                    "target_repo_map": {"kunzhiyuan-web": "cluster", "mc-csl": "mc-csl"},
                    "default_infra_repo": "cluster",
                    "repo_project_map": {"mc-csl": "modelcamp", "cluster": "platform"},
                },
            }
            orch = MothowlOrchestrator(store, manifest)
            omni = OmniEngine(store, orch, manifest)
            try:
                store.upsert_repo_snapshot(
                    {
                        "repo": "mc-csl",
                        "path": "/repos/mc-csl",
                        "remote_host": "",
                        "branch": "test",
                        "head_sha": "abc",
                        "head_subject": "",
                        "dirty": False,
                        "latest_tag": "v1.0.0",
                        "ci_present": True,
                    }
                )
                store.upsert_repo_snapshot(
                    {
                        "repo": "cluster",
                        "path": "/repos/cluster",
                        "remote_host": "",
                        "branch": "main",
                        "head_sha": "def",
                        "head_subject": "",
                        "dirty": False,
                        "latest_tag": "",
                        "ci_present": True,
                    }
                )
                store.record_inspection(
                    {
                        "env": "bj-test",
                        "status": "fail",
                        "summary": {"pass": 9, "fail": 1, "skip": 0},
                        "cases": [
                            {
                                "id": "mothowl:probe-kunzhiyuan-web",
                                "title": "Probe kunzhiyuan-web",
                                "status": "fail",
                                "group": "probe-bj-test",
                                "error": "TLS horizon",
                                "metrics": {},
                            }
                        ],
                    },
                    {"volumes": [], "clusters": [], "noise_evaluation": {"unexpected": [], "suppressed": [], "expired": []}},
                    stamp="20270102-043000",
                )
                omni.register_release_canary("mc-csl", "v1.20.20")
                with store._lock:
                    store._conn.execute(
                        "UPDATE release_canaries SET check_after='2020-01-01T00:00:00+00:00'"
                    )
                    store._conn.commit()
                store.record_inspection(
                    {
                        "env": "bj-test",
                        "status": "fail",
                        "summary": {"pass": 5, "fail": 5, "skip": 0},
                        "cases": [
                            {
                                "id": "mothowl:probe-kunzhiyuan-web",
                                "title": "Probe kunzhiyuan-web",
                                "status": "fail",
                                "group": "probe-bj-test",
                                "error": "TLS horizon",
                                "metrics": {},
                            },
                            {
                                "id": "mothowl:probe-edge-vpn-health",
                                "title": "Probe edge-vpn-health",
                                "status": "fail",
                                "group": "probe-edge",
                                "error": "connection refused",
                                "metrics": {},
                            },
                        ],
                    },
                    {"volumes": [], "clusters": [], "noise_evaluation": {"unexpected": [], "suppressed": [], "expired": []}},
                    stamp="20270102-043900",
                )
                out = omni.evaluate_canaries()
                self.assertEqual(out[0]["status"], "verified_pass")
                self.assertEqual(out[0]["fail_delta"], 0)
                tasks = [t for t in store.list_tasks(limit=20) if t["category"] == "canary-regression"]
                self.assertEqual(tasks, [])
            finally:
                store.close()

    def test_uninitialized_canary_baseline_skips_false_regression(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            store = LifecycleStore(Path(tmp) / "state.db")
            manifest = {"omni": {"canary_window_s": 30}}
            orch = MothowlOrchestrator(store, manifest)
            omni = OmniEngine(store, orch, manifest)
            try:
                # Register before any inspection exists -> initialized=False
                cid = omni.register_release_canary("demo", "v1.0.0")
                with store._lock:
                    store._conn.execute("UPDATE release_canaries SET check_after='2020-01-01T00:00:00+00:00' WHERE id=?", (cid,))
                    store._conn.commit()
                # Now record first inspection with 1 pre-existing failure
                store.record_inspection(
                    {
                        "env": "test",
                        "status": "fail",
                        "summary": {"pass": 1, "fail": 1, "skip": 0},
                        "cases": [{"id": "mothowl:probe-x", "title": "Probe x", "status": "fail", "group": "probe-core", "error": "down", "metrics": {}}],
                    },
                    {"volumes": [], "clusters": [], "noise_evaluation": {"unexpected": [], "suppressed": [], "expired": []}},
                    stamp="20261226-100000",
                )
                out = omni.evaluate_canaries()
                self.assertEqual(out[0]["status"], "verified_pass")
                self.assertEqual(out[0]["note"], "baseline_initialized")
                canary_tasks = [t for t in store.list_tasks(limit=20) if t["category"] == "canary-regression"]
                self.assertEqual(canary_tasks, [])
            finally:
                store.close()

    def test_prometheus_four_k8s_checks_pass_and_fail(self) -> None:
        ok_prom = _FakePromClient(
            {
                "kube_node_status_condition": [
                    {"metric": {"node": "n1"}, "value": [1, "1"]},
                    {"metric": {"node": "n2"}, "value": [1, "1"]},
                ],
                "kube_deployment_spec_replicas": [
                    {"metric": {"namespace": "app", "deployment": "api"}, "value": [1, "2"]},
                ],
                "kube_deployment_status_replicas_unavailable": [],
                "kube_pod_container_status_waiting_reason": [],
                "kube_pod_container_status_restarts_total": [],
            }
        )
        ok_res = run_prometheus_checks({"enabled": True, "instance": "k8s-test", "namespaces": ["app"]}, client=ok_prom)
        self.assertEqual(len(ok_res), 4)
        self.assertTrue(all(r.ok for r in ok_res))
        self.assertEqual(ok_res[0].summary, "2/2 nodes Ready")
        self.assertEqual(ok_res[1].summary, "1/1 deployments available")

        bad_prom = _FakePromClient(
            {
                "kube_node_status_condition": [{"metric": {"node": "n1"}, "value": [1, "0"]}],
                "kube_deployment_spec_replicas": [{"metric": {"namespace": "app", "deployment": "api"}, "value": [1, "2"]}],
                "kube_deployment_status_replicas_unavailable": [{"metric": {"namespace": "app", "deployment": "api"}, "value": [1, "1"]}],
                "kube_pod_container_status_waiting_reason": [{"metric": {"namespace": "app", "pod": "api-0", "reason": "CrashLoopBackOff"}, "value": [1, "1"]}],
                "kube_pod_container_status_restarts_total": [{"metric": {"namespace": "app", "pod": "api-0"}, "value": [1, "4.0"]}],
            }
        )
        bad_res = run_prometheus_checks({"enabled": True, "instance": "k8s-test"}, client=bad_prom)
        self.assertTrue(all(not r.ok for r in bad_res))

    def test_tcp_banner_probe_pass_and_fail(self) -> None:
        srv = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        srv.bind(("127.0.0.1", 0))
        port = srv.getsockname()[1]
        srv.listen(2)

        def _serve() -> None:
            for _ in range(2):
                conn, _addr = srv.accept()
                with conn:
                    conn.sendall(b"SSH-2.0-mock_1.0\r\n")

        th = threading.Thread(target=_serve, daemon=True)
        th.start()
        try:
            ok = probe_http(HttpTarget(name="mock-ssh", url=f"tcp://127.0.0.1:{port}", contains="SSH-2.0-"))
            self.assertTrue(ok.ok, ok.error)
            bad = probe_http(HttpTarget(name="mock-ssh-bad", url=f"tcp://127.0.0.1:{port}", contains="WRONG-BANNER"))
            self.assertFalse(bad.ok)
            self.assertIn("banner missing", bad.error)
        finally:
            srv.close()
            th.join(timeout=2)

    def test_extra_sls_logstore_without_app_tag(self) -> None:
        cli = AliyunSLSClient(
            project="proj",
            logstore="dev-log",
            endpoint="cn-beijing.log.aliyuncs.com",
            access_key_id="ak",
            access_key_secret="sk",
            has_app_tag=False,
            label="proj-dev-log",
        )
        with patch.object(cli, "query", return_value=[{"cnt": "12345"}]):
            vols = cli.query_app_volumes(window_s=900)
        self.assertEqual(len(vols), 1)
        self.assertEqual(vols[0].app, "proj-dev-log")
        self.assertEqual(vols[0].count, 12345)

        with patch.object(cli, "query", return_value=[{"__time__": "1700000000", "message": "error: connection refused"}]):
            cls = cli.query_error_clusters(window_s=900)
        self.assertEqual(len(cls), 1)
        self.assertEqual(cls[0].app, "proj-dev-log")

    def test_governor_skips_non_repo_and_sync_ignores_legacy_delegate(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            store = LifecycleStore(Path(tmp) / "state.db")
            manifest = {
                "acahti": {"url": "https://acahti.example.com", "token_env": "AC_TOK"},
                "omni": {"auto_dispatch_l2": True, "allowlist_repos": ["*"], "daily_dispatch_budget": 5},
            }
            orch = MothowlOrchestrator(store, manifest)
            try:
                t = store.upsert_governed_task(
                    dedup_key="probe:endpoint-down",
                    stage="ops",
                    category="probe",
                    priority="P1",
                    autonomy_level="L2_GITOPS_PR",
                    target="my-endpoint-probe",
                    title="endpoint down",
                    detail="502",
                )
                store.update_task(t, runner_backend="benchyard_mcp", runner_status="idle")
                orch.dispatch_cycle()
                synced = store.get_task(t)
                self.assertEqual(synced["runner_status"], "idle")

                # Non-repo target skipped by governor when repo_snapshots exist
                store.upsert_repo_snapshot({"repo": "real-repo", "path": "/tmp/r", "remote_host": "github.com", "branch": "main", "head_sha": "abc"})
                store.upsert_governed_task(
                    dedup_key="probe:non-repo",
                    stage="inspect",
                    category="probe",
                    priority="P1",
                    autonomy_level="L2_GITOPS_PR",
                    target="not-a-repo",
                    title="probe fail",
                    detail="down",
                )
                omni = OmniEngine(store, orch, manifest)
                with patch.object(orch, "active_backend", return_value="benchyard_mcp"):
                    dispatched = omni.evaluate_dispatch_governor()
                self.assertEqual(dispatched, [])
            finally:
                store.close()


if __name__ == "__main__":
    unittest.main()
