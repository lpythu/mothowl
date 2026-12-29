"""Tests for Mothowl SQLite lifecycle store."""

import datetime
import tempfile
import unittest
from pathlib import Path

from mothowl.store import LifecycleStore


class LifecycleStoreTests(unittest.TestCase):
    def test_record_inspection_deduplicates_tasks_and_metrics(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            st = LifecycleStore(Path(tmp) / "state.db")
            try:
                report = {
                    "env": "staging",
                    "status": "fail",
                    "summary": {"total": 2, "pass": 1, "fail": 1, "skip": 0},
                    "cases": [
                        {
                            "id": "mothowl:probe-api",
                            "title": "Probe api",
                            "group": "probe-cloud",
                            "status": "fail",
                            "elapsed_s": 0.4,
                            "error": "HTTP 502",
                            "metrics": {"tls_days_remaining": 22},
                        },
                        {
                            "id": "mothowl:probe-docs",
                            "title": "Probe docs",
                            "group": "probe-edge",
                            "status": "pass",
                            "elapsed_s": 0.1,
                            "summary": "HTTP 200",
                            "metrics": {"tls_days_remaining": 90},
                        },
                    ],
                }
                findings = {
                    "volumes": [{"app": "billing-worker", "count": 1200}],
                    "noise_evaluation": {
                        "unexpected": [
                            {
                                "fingerprint": "abc123def456",
                                "app": "billing-worker",
                                "level": "fatal",
                                "count": 3,
                                "signature": "panic: nil pointer",
                            }
                        ],
                        "suppressed": [],
                        "expired": [],
                    },
                }
                st.record_inspection(report, findings, stamp="20261226-010000", argos_sid="sid1")
                st.record_inspection(report, findings, stamp="20261226-020000", argos_sid="sid2")

                tasks = st.list_tasks()
                self.assertEqual(len(tasks), 2)
                for task in tasks:
                    self.assertEqual(task["hit_count"], 2)
                    self.assertEqual(task["argos_sid"], "sid2")
                metrics = st.pipeline_metrics()
                self.assertEqual(metrics["inspection_runs"], 2)
                self.assertEqual(metrics["open_tasks"], 2)

                latest = st.latest_inspection()
                assert latest is not None
                self.assertEqual(latest["min_tls_days"], 22)
                self.assertEqual(latest["sls_total_lines"], 1200)
            finally:
                st.close()

    def test_record_optimization_upserts_proposals(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            st = LifecycleStore(Path(tmp) / "state.db")
            try:
                st.record_optimization(
                    {"repo_count": 10, "repos_with_ci": 9, "repos_dirty": 1},
                    [
                        {
                            "priority": "P2",
                            "category": "tls",
                            "target": "api.acme.example",
                            "detail": "TLS expires in 18d",
                            "level": "L2_GITOPS_PR",
                        }
                    ],
                )
                tasks = st.list_tasks(stage="optimize")
                self.assertEqual(len(tasks), 1)
                self.assertEqual(tasks[0]["ref"], "MO-1")
                self.assertEqual(tasks[0]["category"], "tls")
                events = st.list_events(limit=10)
                self.assertTrue(any(ev["kind"] == "optimize.completed" for ev in events))
            finally:
                st.close()

    def test_activity_events_ring_buffer_and_inspection_event(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            st = LifecycleStore(Path(tmp) / "state.db")
            try:
                for i in range(210):
                    st.record_event("probe.tick", "inspect", f"tick {i}", status="ok")
                events = st.list_events(limit=250)
                self.assertEqual(len(events), 200)
                self.assertEqual(events[0]["summary"], "tick 209")

                st.record_inspection(
                    {
                        "env": "staging",
                        "status": "pass",
                        "summary": {"pass": 3, "fail": 0, "skip": 0},
                        "cases": [],
                    },
                    {"volumes": [], "noise_evaluation": {}},
                    stamp="20261226-080000",
                    argos_sid="arg99",
                )
                latest_ev = st.list_events(limit=1)[0]
                self.assertEqual(latest_ev["kind"], "inspect.completed")
                self.assertIn("Argos #arg99", latest_ev["summary"])
                meta = st.latest_inspection_meta()
                assert meta is not None
                self.assertEqual(meta["argos_sid"], "arg99")
            finally:
                st.close()

    def test_per_repo_cap_zero_never_blocks_active_repo(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            st = LifecycleStore(Path(tmp) / "state.db")
            try:
                task_id = st.upsert_governed_task(
                    dedup_key="probe:shared",
                    stage="inspect",
                    category="probe",
                    priority="P2",
                    autonomy_level="L2_GITOPS_PR",
                    target="cluster",
                    title="Shared repo",
                    detail="detail",
                )
                st.update_task(
                    task_id,
                    runner_status="running",
                    runner_backend="benchyard_mcp",
                    session_id="sess-1",
                )
                st.enqueue_dispatch(
                    "MO-1",
                    "patrol",
                    {
                        "ref": "MO-1",
                        "title": "Shared repo",
                        "resolved_repo": "cluster",
                        "target": "cluster",
                    },
                    task_id=task_id,
                )
                self.assertFalse(st.repo_has_active_pr_task("cluster", cap=0))
                self.assertTrue(st.repo_has_active_pr_task("cluster", cap=1))
            finally:
                st.close()

    def test_requeue_stale_idle_verification_after_cooldown(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            st = LifecycleStore(Path(tmp) / "state.db")
            try:
                task_id = st.upsert_governed_task(
                    dedup_key="fp:stale-verify",
                    stage="inspect",
                    category="log-fingerprint",
                    priority="P2",
                    autonomy_level="L2_GITOPS_PR",
                    target="billing",
                    title="Stale verify",
                    detail="still firing",
                )
                old = (
                    datetime.datetime.now(tz=datetime.timezone.utc) - datetime.timedelta(minutes=20)
                ).isoformat(timespec="seconds")
                st.update_task(
                    task_id,
                    runner_status="idle",
                    session_id="sess-done",
                    resolution={"awaiting_verify": True, "summary": "healed"},
                )
                with st._lock:
                    st._conn.execute(
                        "UPDATE ops_tasks SET updated_at=?, last_seen_at=? WHERE id=?",
                        (old, old, task_id),
                    )
                    st._conn.commit()
                self.assertEqual(st.requeue_stale_idle_verifications(cooldown_minutes=15), [task_id])
                task = st.get_task(task_id)
                assert task is not None
                self.assertEqual(task["runner_status"], "open")
                self.assertEqual(task["session_id"], "")
                res = task["resolution"]
                self.assertNotIn("awaiting_verify", res)
                self.assertEqual(res.get("verify_redispatch_count"), 1)
                self.assertEqual(st.requeue_stale_idle_verifications(cooldown_minutes=15), [])
            finally:
                st.close()
