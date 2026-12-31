"""Owl dispatcher tests with an in-process Benchyard MCP transport double."""

import os
import tempfile
import threading
import time
import unittest
from pathlib import Path
from unittest.mock import patch

from mothowl.benchyard import (
    AcahtiTelemetryClient,
    BenchyardMCPClient,
    MothowlOrchestrator,
    RunnerSettings,
    _TRANSIENT_ERR_RE,
    load_runner_settings,
    sanitize_runner_text,
    select_model,
    validate_https_or_local_url,
)
from mothowl.config import load_config
from mothowl.store import LifecycleStore


class FakeBenchyard(BenchyardMCPClient):
    def __init__(self) -> None:
        super().__init__("https://benchyard.example.com", "test")
        self.calls: list[tuple[str, dict]] = []
        self.sessions: dict[str, dict] = {}
        self.failures: list[str] = []
        self.signins: list[dict] | None = None
        self.session_messages: dict[str, list[dict]] = {}
        self.first_starts: threading.Barrier | None = None
        self._lock = threading.Lock()

    def call_tool(self, tool: str, arguments: dict | None = None) -> dict:
        args = arguments or {}
        with self._lock:
            self.calls.append((tool, dict(args)))
            if tool == "sessions_start":
                if self.failures:
                    raise RuntimeError(self.failures.pop(0))
                sid = f"s-{len(self.sessions) + 1}"
                self.sessions[sid] = {"id": sid, "state": "running", "agent": args["agent"]}
            elif tool == "sessions_list":
                return {"sessions": [dict(row) for row in self.sessions.values()]}
            elif tool == "sessions_read":
                sid = str(args.get("session") or "")
                msgs = self.session_messages.get(
                    sid,
                    [{"role": "user", "text": "task"}, {"role": "assistant", "text": "done"}],
                )
                return {"session": sid, "messages": [dict(m) for m in msgs]}
            elif tool == "sessions_message":
                self.sessions[args["session"]]["state"] = "running"
                return {}
            elif tool == "sessions_archive":
                for sid in args["sessions"]:
                    self.sessions[sid]["archived"] = True
                return {}
            elif tool == "agents_signins":
                agents = (
                    [dict(row) for row in self.signins]
                    if self.signins is not None
                    else [
                        {"agent": "antigravity", "signed_in": True},
                        {"agent": "cursor", "signed_in": True, "plan_usage": 10},
                    ]
                )
                return {"running": True, "agents": agents}
            else:
                raise AssertionError(f"Unexpected MCP tool {tool}")
        if self.first_starts:
            self.first_starts.wait(timeout=3)
        return {"session_id": sid, "workspace_id": "ops-ws"}

    def starts(self) -> list[dict]:
        return [args for tool, args in self.calls if tool == "sessions_start"]


class DispatcherTests(unittest.TestCase):
    def setUp(self) -> None:
        tmp = self.enterContext(tempfile.TemporaryDirectory())
        self.path = Path(tmp)
        self.store = LifecycleStore(self.path / "state.db")
        self.addCleanup(self.store.close)
        self.fake = FakeBenchyard()
        self.settings = RunnerSettings(
            benchyard_url=self.fake.base_url, benchyard_token="test", workspace="ops-ws", folder="",
            auto_archive_after_s=20,
        )
        self.orch = MothowlOrchestrator(self.store, {})
        self.enterContext(patch.object(self.orch, "settings", return_value=self.settings))
        self.enterContext(patch.object(self.orch, "_direct_client", return_value=self.fake))

    def patrol(self, category: str = "branch-hygiene", level: str = "L2_GITOPS_PR") -> dict:
        task_id = self.store.upsert_governed_task(
            dedup_key=f"probe:{category}", stage="inspect", category=category, priority="P2",
            autonomy_level=level, target="sample", title="Fix repository hygiene", detail="old branches",
        )
        task = self.store.get_task(task_id)
        assert task is not None
        return task

    def test_dual_lanes_start_concurrently_without_static_caps(self) -> None:
        self.settings.enabled = False
        for item_id in (5, 6):
            run = self.orch.dispatch_item({"item_id": item_id, "title": "Implement feature"})["run"]
            self.assertEqual(run["state"], "queued")
        patrol_a = self.orch.queue_patrol(self.patrol(), "sample")
        patrol_b = self.orch.queue_patrol(self.patrol("policy-bundle"), "sample")
        self.settings.enabled = True
        self.fake.first_starts = threading.Barrier(4)
        self.orch.dispatch_cycle()
        self.fake.first_starts = None
        fleet = self.orch.list_agents()
        self.assertEqual((fleet["items_running"], fleet["ops_running"]), (2, 2))
        self.assertEqual(fleet["concurrency_mode"], "adaptive")
        states = {row["ref"]: row["state"] for row in fleet["dispatches"]}
        self.assertEqual(states, {
            "I-5": "running", "I-6": "running", patrol_a["ref"]: "running", patrol_b["ref"]: "running",
        })
        starts = self.fake.starts()
        self.assertEqual(len(starts), 4)
        item_start = next(args for args in starts if "I-5" in args["prompt"])
        patrol_start = next(args for args in starts if "sample" in args["prompt"])
        self.assertEqual((item_start["agent"], item_start["model"]), ("antigravity", "gemini-pro-orchestrator"))
        self.assertEqual((patrol_start["agent"], patrol_start["model"]), ("cursor", "composer-2.5[fast=true]"))
        self.assertIn("owl skill", item_start["prompt"])
        self.assertIn("$HOME/wt/I-5", item_start["prompt"])
        self.assertIn("sample", patrol_start["prompt"])
        with self.assertRaises(PermissionError):
            self.orch.queue_patrol(self.patrol("unsafe", "BLOCKED"), "sample")

    def test_item_reuses_existing_session_then_starts_new_after_archive(self) -> None:
        first = self.orch.dispatch_item({
            "item_id": 9, "project": "example", "repos": ["acme/example"], "title": "Update docs",
            "description": "Review edit paths", "acceptance": "Build passes", "assignee": "owl",
        })["run"]
        second = self.orch.dispatch_item({"item_id": "I-9", "prompt": "Focus on the CLI"})["run"]
        self.assertEqual(first["session_id"], second["session_id"])
        sent = [args for tool, args in self.fake.calls if tool == "sessions_message"]
        self.assertIn("Focus on the CLI", sent[0]["text"])
        self.assertIn("Build passes", sent[0]["text"])
        self.assertIn("acme/example", sent[0]["text"])
        self.fake.sessions[first["session_id"]]["archived"] = True
        third = self.orch.dispatch_item({"item_id": 9})["run"]
        self.assertNotEqual(third["session_id"], first["session_id"])
        self.assertEqual(len(self.fake.starts()), 2)
        self.assertEqual(self.orch.item_runs(), {"runs": {"9": third}})

    def test_status_waiting_fields_url_fallback_and_auto_archive(self) -> None:
        first = self.orch.dispatch_item({"item_id": 1, "title": "Decide migration"})["run"]
        sid = first["session_id"]
        self.fake.sessions[sid].update(
            state="awaiting_approval", waiting_kind="plan", waiting_prompt="Review the migration plan",
            url="/w/ops-ws/s/hand-off",
        )
        self.orch.dispatch_cycle()
        summary = self.orch.attention()
        self.assertEqual(summary["needs_human_count"], 1)
        self.assertEqual(summary["running_count"], 0)
        self.assertEqual(summary["attention_items"][0]["waiting_kind"], "plan")
        self.assertEqual(summary["attention_items"][0]["waiting_prompt"], "Review the migration plan")
        self.assertEqual(summary["attention_items"][0]["session_url"], f"{self.fake.base_url}/w/ops-ws/s/hand-off")

        self.fake.sessions[sid] = {"id": sid, "state": "awaiting_approval", "url": "javascript:alert(1)"}
        self.orch.dispatch_cycle()
        summary = self.orch.attention()
        self.assertEqual(summary["attention_items"][0]["waiting_kind"], "approval")
        self.assertIn("Open Benchyard", summary["attention_items"][0]["waiting_prompt"])
        self.assertEqual(summary["attention_items"][0]["session_url"], f"{self.fake.base_url}/w/ops-ws/s/{sid}")
        self.assertGreaterEqual(len(self.fake.calls), 3)

        self.orch.dispatch_item({"item_id": 2})
        self.fake.sessions[sid]["state"] = "idle"
        now = time.time()
        for elapsed in (0, 10, 20):
            with patch("mothowl.benchyard.time.time", return_value=now + elapsed):
                self.orch.dispatch_cycle()
            if elapsed < 20:
                self.assertNotIn("archived", self.fake.sessions[sid])
        self.assertTrue(self.fake.sessions[sid]["archived"])
        self.assertEqual(self.orch.item_runs()["runs"]["1"]["state"], "archived")
        self.assertEqual(self.orch.item_runs()["runs"]["2"]["state"], "running")
        self.assertEqual(self.orch.attention()["needs_human_count"], 0)

    def test_quota_fallback_for_startup_and_runtime_is_bounded(self) -> None:
        self.fake.failures = ["HTTP 429: rate limit", "quota exceeded", "quota exhausted"]
        failed = self.orch.dispatch_item({"item_id": 77})
        self.assertFalse(failed["ok"])
        self.assertEqual(failed["run"]["state"], "failed")
        self.assertEqual([start["agent"] for start in self.fake.starts()], ["antigravity", "cursor", "codex"])
        self.orch.dispatch_cycle()
        self.assertEqual(len(self.fake.starts()), 3)

        patrol = self.orch.queue_patrol(self.patrol(), "sample")
        self.orch.dispatch_cycle()
        row = self.store.latest_dispatch(patrol["ref"])
        sid = row["session_id"]
        self.fake.sessions[sid].update(state="error", last_error="Upgrade your plan to continue")
        self.orch.dispatch_cycle()
        self.assertTrue(self.fake.sessions[sid]["archived"])
        self.assertEqual([start["agent"] for start in self.fake.starts()][3:], ["cursor", "codex"])
        row = self.store.latest_dispatch(patrol["ref"])
        self.fake.sessions[row["session_id"]].update(state="error", limited=True)
        self.settings.auto_archive_after_s = 0
        self.orch.dispatch_cycle()
        self.assertEqual(self.store.latest_dispatch(patrol["ref"])["state"], "failed")
        self.assertEqual(len(self.fake.starts()), 5)

    def test_transient_workspace_timeout_requeues_on_start_and_poll_recovery(self) -> None:
        msg = (
            "The workspace didn't answer in time. Try again; if it keeps happening, "
            "restart the workspace."
        )
        self.assertIsNotNone(_TRANSIENT_ERR_RE.search(msg))
        self.fake.failures = [msg]
        first = self.orch.dispatch_item({"item_id": 4002, "title": "Recover me"})["run"]
        self.assertEqual(first["state"], "queued")
        self.fake.failures = []
        self.orch._backoff_until = 0.0
        self.orch.dispatch_cycle()
        self.assertEqual(self.store.latest_dispatch("I-4002")["state"], "running")

        self.orch.dispatch_item({"item_id": 4003, "title": "Stale failure"})
        failed_row = self.store.latest_dispatch("I-4003")
        self.store.update_dispatch(
            failed_row["id"], state="failed", last_error=msg, session_id="", workspace_id="",
        )
        self.settings.acahti_url = "https://acahti.example.com"
        self.settings.acahti_token = "test"
        self.settings.delegate_login = "owl"
        polled = {"id": 4003, "title": "Stale failure", "assignee_login": "owl"}
        with (
            patch.object(AcahtiTelemetryClient, "list_assigned_items", return_value=[polled]),
            patch.object(self.orch, "_start_queued"),
        ):
            self.orch.dispatch_cycle()
        recovered = self.store.latest_dispatch("I-4003")
        self.assertEqual(recovered["state"], "queued")
        self.assertGreater(recovered["id"], failed_row["id"])

    def test_start_failure_resets_task_open_and_store_budget_counts_real_patrols(self) -> None:
        task = self.patrol("probe", "L2_GITOPS_PR")
        self.fake.failures = ["The read operation timed out"]
        disp = self.orch.queue_patrol(task, "cluster")
        self.orch.dispatch_cycle()
        self.assertEqual(self.store.latest_dispatch(disp["ref"])["state"], "failed")
        self.assertEqual(self.store.get_task(task["id"])["runner_status"], "open")
        today = time.strftime("%Y-%m-%dT00:00:00+00:00", time.gmtime())
        # Failed pre-session dispatch must not consume daily patrol budget.
        self.assertEqual(self.store.count_dispatched_since(today), 0)
        self.assertFalse(self.store.repo_has_active_pr_task("cluster", cap=1))

        # Re-queue and succeed; resolved_repo blocks duplicate probes targeting the same repo.
        self.orch.queue_patrol(self.store.get_task(task["id"]), "cluster")
        self.orch.dispatch_cycle()
        self.assertEqual(self.store.count_dispatched_since(today), 1)
        self.assertTrue(self.store.repo_has_active_pr_task("cluster", cap=1))
        self.assertEqual(self.orch.attention()["active_count"], 1)

    def test_playbook_interval_persists_and_deduplicates_active_runs(self) -> None:
        config = self.path / "fleet.yaml"
        config.write_text(
            "playbooks:\n"
            "  - id: idle-compute\n"
            "    title: Inspect idle compute\n"
            "    target: compute\n"
            "    interval_s: 60\n"
            "    playbook_url: https://ops.example.com/skill.md\n"
            "    playbook_token_env: OPS_PLAYBOOK_TOKEN\n"
            "    prompt: Run a smoke test\n"
            "  - id: disabled\n"
            "    enabled: false\n",
            encoding="utf-8",
        )
        self.orch.manifest = load_config(config)
        self.orch.dispatch_cycle()
        first = self.store.latest_dispatch("playbook:idle-compute")
        self.assertEqual(first["source_kind"], "playbook")
        started = self.fake.starts()[0]
        self.assertEqual((started["agent"], started["model"]), ("cursor", "composer-2.5[fast=true]"))
        self.assertIn("https://ops.example.com/skill.md", started["prompt"])
        self.assertIn("OPS_PLAYBOOK_TOKEN", started["prompt"])
        self.assertIn("Run a smoke test", started["prompt"])
        now = time.time()
        with patch("mothowl.benchyard.time.time", return_value=now + 100):
            self.orch.dispatch_cycle()
        self.assertEqual(len(self.fake.starts()), 1)
        self.fake.sessions[first["session_id"]]["state"] = "stopped"
        self.settings.auto_archive_after_s = 0
        self.orch.dispatch_cycle()
        self.assertEqual(len(self.fake.starts()), 1)
        with patch("mothowl.benchyard.time.time", return_value=now + 100):
            self.orch.dispatch_cycle()
        self.assertEqual(len(self.fake.starts()), 2)
        self.assertEqual(len(self.orch.list_agents()["dispatches"]), 2)

    def test_acahti_poll_fetches_open_assignments_pages_and_deduplicates(self) -> None:
        self.settings.acahti_url = "https://acahti.example.com"
        self.settings.acahti_token = "test"
        self.settings.delegate_login = "owl"
        item = {"id": 20, "title": "Build it", "project": "sample", "assignee_login": "owl"}
        other = {"id": 21, "title": "Review it", "assignee_login": "owl"}

        def response(_bridge, method, path):
            self.assertEqual(method, "GET")
            self.assertIn("view=global_open", path)
            self.assertIn("closed=false", path)
            self.assertNotIn("assignee=", path)
            if "&page=1&" in path:
                return {"items": [item, {**item, "id": 99, "status": "done"},
                                  {**item, "id": 98, "assignee_login": "someone"}], "has_more": True}
            return {"items": [other], "has_more": False}

        with patch.object(AcahtiTelemetryClient, "_request", autospec=True, side_effect=response) as request:
            self.orch.dispatch_cycle()
            self.orch.dispatch_cycle()
            self.assertEqual(len(self.fake.starts()), 2)
            self.assertEqual(set(self.orch.item_runs()["runs"]), {"20", "21"})
            self.assertIn("/items/20", self.fake.starts()[0]["prompt"] + self.fake.starts()[1]["prompt"])
            self.settings.auto_archive_after_s = 0
            for session in self.fake.sessions.values():
                session["state"] = "idle"
            self.orch.dispatch_cycle()
            self.assertEqual(len(self.fake.starts()), 2)
            self.assertEqual(request.call_count, 6)
            item["description"] = "Revised requirements"
            self.orch.dispatch_cycle()
            self.assertEqual(len(self.fake.starts()), 3)
            self.assertIn("Revised requirements", self.fake.starts()[-1]["prompt"])

    def test_closed_or_reassigned_item_is_removed_from_queue_before_dispatch(self) -> None:
        first = self.orch.dispatch_item({"item_id": 1})["run"]
        self.settings.acahti_url = "https://acahti.example.com"
        self.settings.acahti_token = "test"
        self.settings.delegate_login = "owl"
        self.settings.auto_archive_after_s = 0
        item = {"id": 2, "title": "Follow up", "assignee_login": "owl"}
        with patch.object(AcahtiTelemetryClient, "list_assigned_items", side_effect=[[item], [], [item]]):
            self.orch.dispatch_cycle()
            self.assertEqual(self.orch.item_runs()["runs"]["2"]["state"], "running")
            second_sid = self.orch.item_runs()["runs"]["2"]["session_id"]
            self.fake.sessions[first["session_id"]]["state"] = "idle"
            self.fake.sessions[second_sid]["state"] = "idle"
            self.orch.dispatch_cycle()
            self.assertEqual(self.orch.item_runs()["runs"]["2"]["state"], "archived")
            self.assertEqual(len(self.fake.starts()), 2)
            self.orch.dispatch_cycle()
            self.assertEqual(self.orch.item_runs()["runs"]["2"]["state"], "running")
            self.assertEqual(len(self.fake.starts()), 3)

    def test_legacy_patrol_adoption_preserves_verification_state(self) -> None:
        patrol = self.patrol()
        self.store.update_task(
            patrol["id"], runner_backend="benchyard_mcp", runner_status="done",
            session_id="legacy", workspace_id="ops-ws",
        )
        self.fake.sessions["legacy"] = {"id": "legacy", "state": "idle"}
        self.settings.auto_archive_after_s = 0
        self.orch.dispatch_cycle()
        self.assertTrue(self.fake.sessions["legacy"]["archived"])
        self.assertEqual(self.store.get_task(patrol["id"])["runner_status"], "done")
        self.assertEqual(self.store.latest_dispatch(patrol["ref"])["state"], "archived")

    def test_probe_capacity_parses_plan_usage_dict_and_routes_to_codex(self) -> None:
        self.fake.signins = [
            {
                "agent": "cursor",
                "signed_in": True,
                "plan_usage": {
                    "reported": True,
                    "plan": "Premium",
                    "reached": True,
                    "windows": [{"window": "week", "minutes": 10080, "used_percent": 100.0}],
                },
            },
            {"agent": "codex", "signed_in": True},
            {"agent": "antigravity", "signed_in": True},
        ]
        probe = self.fake.probe_capacity("ops-ws")
        self.assertEqual(probe["preferred_agent"], "codex")
        self.assertIn("cursor", probe["exhausted"])
        self.assertNotIn("codex", probe["exhausted"])

        patrol = self.orch.queue_patrol(self.patrol("probe-reached"), "sample")
        self.orch.dispatch_cycle()
        row = self.store.latest_dispatch(patrol["ref"])
        self.assertEqual((row["agent"], row["model"]), ("codex", ""))
        self.assertEqual(self.orch._fallback_agent("antigravity"), ("codex", ""))

        self.fake.signins = [
            {
                "agent": "cursor",
                "signed_in": True,
                "plan_usage": {
                    "reported": True,
                    "reached": False,
                    "windows": [{"window": "week", "minutes": 10080, "used_percent": 96.0}],
                },
            },
            {"agent": "codex", "signed_in": True},
        ]
        self.assertEqual(self.fake.probe_capacity("ops-ws")["preferred_agent"], "codex")

        self.fake.signins = [
            {
                "agent": "cursor",
                "signed_in": True,
                "plan_usage": {
                    "reported": True,
                    "reached": False,
                    "windows": [{"window": "week", "minutes": 10080, "used_percent": 40.0}],
                },
            },
            {"agent": "codex", "signed_in": True},
        ]
        self.assertEqual(self.fake.probe_capacity("ops-ws")["preferred_agent"], "")

    def test_silent_cursor_billing_abort_retries_on_codex_and_marks_exhausted(self) -> None:
        self.fake.signins = [
            {"agent": "cursor", "signed_in": True},
            {"agent": "codex", "signed_in": True},
        ]
        patrol_a = self.orch.queue_patrol(self.patrol("silent-abort-a"), "sample")
        self.orch.dispatch_cycle()
        row_a = self.store.latest_dispatch(patrol_a["ref"])
        sid_a = row_a["session_id"]
        self.assertEqual(row_a["agent"], "cursor")
        self.fake.sessions[sid_a]["state"] = "idle"
        self.fake.session_messages[sid_a] = [{"role": "user", "text": "Owl dispatch"}]
        now = time.time()
        with patch("mothowl.benchyard.time.time", return_value=now):
            self.orch.dispatch_cycle()
        self.assertNotIn("archived", self.fake.sessions[sid_a])
        with patch("mothowl.benchyard.time.time", return_value=now + 6):
            self.orch.dispatch_cycle()
        self.assertTrue(self.fake.sessions[sid_a]["archived"])
        retried = self.store.latest_dispatch(patrol_a["ref"])
        self.assertEqual((retried["agent"], retried["model"]), ("codex", ""))
        self.assertEqual(retried["fallback_used"], 1)
        self.assertIn("cursor", self.orch._exhausted_agents)

        patrol_b = self.orch.queue_patrol(self.patrol("silent-abort-b"), "sample")
        self.orch.dispatch_cycle()
        row_b = self.store.latest_dispatch(patrol_b["ref"])
        self.assertEqual((row_b["agent"], row_b["model"]), ("codex", ""))

    def test_assistant_quota_message_on_idle_session_retries_on_codex(self) -> None:
        self.fake.signins = [
            {"agent": "cursor", "signed_in": True},
            {"agent": "codex", "signed_in": True},
        ]
        patrol = self.orch.queue_patrol(self.patrol("assistant-quota"), "sample")
        self.orch.dispatch_cycle()
        row = self.store.latest_dispatch(patrol["ref"])
        sid = row["session_id"]
        self.assertEqual(row["agent"], "cursor")
        self.fake.sessions[sid]["state"] = "idle"
        self.fake.session_messages[sid] = [
            {"role": "user", "text": "Owl dispatch"},
            {"role": "assistant", "text": "Add a payment method to continue"},
        ]
        now = time.time()
        with patch("mothowl.benchyard.time.time", return_value=now):
            self.orch.dispatch_cycle()
        with patch("mothowl.benchyard.time.time", return_value=now + 6):
            self.orch.dispatch_cycle()
        self.assertTrue(self.fake.sessions[sid]["archived"])
        retried = self.store.latest_dispatch(patrol["ref"])
        self.assertEqual((retried["agent"], retried["model"]), ("codex", ""))
        self.assertEqual(retried["fallback_used"], 1)

    def test_runtime_exhaustion_survives_capacity_refresh_until_ttl_or_healthy_quota(self) -> None:
        self.fake.signins = [
            {"agent": "cursor", "signed_in": True},
            {"agent": "codex", "signed_in": True},
        ]
        mono = 1000.0
        wall = time.time()
        with (
            patch("mothowl.benchyard.time.monotonic", side_effect=lambda: mono),
            patch("mothowl.benchyard.time.time", side_effect=lambda: wall),
        ):
            patrol_a = self.orch.queue_patrol(self.patrol("cooldown-a"), "sample")
            self.orch.dispatch_cycle()
            sid_a = self.store.latest_dispatch(patrol_a["ref"])["session_id"]
            self.fake.sessions[sid_a]["state"] = "idle"
            self.fake.session_messages[sid_a] = [{"role": "user", "text": "Owl dispatch"}]
            self.orch.dispatch_cycle()
            wall += 6.0
            self.orch.dispatch_cycle()
            self.assertIn("cursor", self.orch._exhausted_agents)
            self.assertEqual(self.orch._preferred_agent, "codex")
            starts_after_retry = len(self.fake.starts())
            signin_calls_before = sum(1 for tool, _ in self.fake.calls if tool == "agents_signins")

            # Advance past the 30s probe cache with explicit cfg.agent="cursor".
            mono += 45.0
            self.settings.agent = "cursor"
            patrol_b = self.orch.queue_patrol(self.patrol("cooldown-b"), "sample")
            self.orch.dispatch_cycle()
            signin_calls_after = sum(1 for tool, _ in self.fake.calls if tool == "agents_signins")
            self.assertGreater(signin_calls_after, signin_calls_before)
            self.assertIn("cursor", self.orch._exhausted_agents)
            self.assertEqual(self.orch._preferred_agent, "codex")
            row_b = self.store.latest_dispatch(patrol_b["ref"])
            self.assertEqual((row_b["agent"], row_b["model"]), ("codex", ""))
            self.assertEqual(len(self.fake.starts()), starts_after_retry + 1)

            # Explicit healthy plan_usage clears the cooldown immediately.
            self.fake.signins = [
                {
                    "agent": "cursor",
                    "signed_in": True,
                    "plan_usage": {
                        "reported": True,
                        "reached": False,
                        "windows": [{"window": "week", "used_percent": 20.0}],
                    },
                },
                {"agent": "codex", "signed_in": True},
            ]
            mono += 45.0
            self.orch._refresh_capacity("ops-ws", self.fake)
            self.assertNotIn("cursor", self.orch._exhausted_agents)
            self.assertEqual(self.orch._preferred_agent, "")

            # TTL expiry also clears runtime exhaustion when plan_usage is omitted.
            self.fake.signins = [
                {"agent": "cursor", "signed_in": True},
                {"agent": "codex", "signed_in": True},
            ]
            self.orch._mark_runtime_exhausted("cursor")
            self.assertIn("cursor", self.orch._exhausted_agents)
            mono += 7205.0
            self.orch._refresh_capacity("ops-ws", self.fake)
            self.assertNotIn("cursor", self.orch._exhausted_agents)
            self.assertEqual(self.orch._preferred_agent, "")


class ClientTests(unittest.TestCase):
    def test_url_validation_redaction_and_defaults(self) -> None:
        self.assertEqual(validate_https_or_local_url(" http://localhost:7420/ "), "http://localhost:7420")
        for url in ("http://ops.example.com", "https://x@y.example.com", "javascript:alert(1)"):
            with self.assertRaises(ValueError):
                validate_https_or_local_url(url)
        self.assertNotIn("bya_example1234", sanitize_runner_text("token=bya_example1234"))
        cfg = load_runner_settings({})
        self.assertEqual((cfg.items_max_concurrent, cfg.ops_max_concurrent, cfg.auto_archive_after_s), (0, 0, 60))
        with patch.dict(os.environ, {"OWL_TEST_TOKEN": "token"}):
            cfg = load_runner_settings({"benchyard": {"max_concurrent": 3}, "acahti": {
                "url": "https://acahti.example.com", "token_env": "OWL_TEST_TOKEN", "delegate_login": "owl",
            }})
        self.assertEqual((cfg.items_max_concurrent, cfg.ops_max_concurrent, cfg.delegate_login), (0, 0, "owl"))
        pub = cfg.to_public_dict()
        self.assertEqual(pub["concurrency_mode"], "adaptive")
        self.assertEqual(
            select_model({"source_kind": "item"}, cfg),
            ("antigravity", "gemini-pro-orchestrator"),
        )
        self.assertEqual(cfg.acahti_url, "https://acahti.example.com")
        self.assertTrue(cfg.to_public_dict()["has_acahti_token"])
        self.assertNotIn("acahti_token", cfg.to_public_dict())

    def test_sessions_list_pages_only_until_tracked_sessions_are_found(self) -> None:
        client = BenchyardMCPClient("https://benchyard.example.com", "test")
        with patch.object(client, "call_tool", side_effect=[
            {"sessions": [{"id": "person-session"}], "next": "two"},
            {"sessions": [{"id": "tracked"}], "next": "three"},
        ]) as call:
            self.assertEqual(client.list_sessions("workspace", {"tracked"}), {"tracked": {"id": "tracked"}})
        self.assertEqual([entry.args[0] for entry in call.call_args_list], ["sessions_list", "sessions_list"])
        self.assertEqual(call.call_args.args[1]["cursor"], "two")
