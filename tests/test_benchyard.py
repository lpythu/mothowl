"""Tests for BenchyardMCPClient, AcahtiTelemetryClient, and MothowlOrchestrator."""

import http.server
import json
import tempfile
import threading
import unittest
from pathlib import Path
from typing import Any

from mothowl.benchyard import (
    AcahtiTelemetryClient,
    MothowlOrchestrator,
    sanitize_runner_text,
    save_runner_overrides,
    validate_https_or_local_url,
)
from mothowl.store import LifecycleStore


class _MockMCPServer(http.server.ThreadingHTTPServer):
    def __init__(self, addr: tuple[str, int], handler: type[http.server.BaseHTTPRequestHandler]) -> None:
        super().__init__(addr, handler)
        self.calls: list[tuple[str, dict[str, Any]]] = []
        self.work_item_hits: list[str] = []
        self.fail_first_worktree: bool = False


def _start_mock_server(*, fail_first_worktree: bool = False) -> tuple[_MockMCPServer, str, threading.Thread]:
    class Handler(http.server.BaseHTTPRequestHandler):
        def log_message(self, fmt: str, *args: Any) -> None:
            return

        def do_GET(self) -> None:
            srv: _MockMCPServer = self.server  # type: ignore[assignment]
            if self.path.startswith("/api/work/items"):
                srv.work_item_hits.append(f"GET {self.path}")
                self.send_response(410)
                self.end_headers()
                return
            if self.path.startswith("/api/argos/runs"):
                body = json.dumps(
                    {"items": [{"sid": "run1", "env": "staging", "status": "pass", "slug": "mothowl-inspect"}]}
                ).encode()
            else:
                self.send_response(404)
                self.end_headers()
                return
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def do_POST(self) -> None:
            length = int(self.headers.get("Content-Length") or 0)
            raw = self.rfile.read(length).decode("utf-8")
            payload = json.loads(raw)
            srv: _MockMCPServer = self.server  # type: ignore[assignment]

            if self.path.startswith("/api/work/items"):
                srv.work_item_hits.append(f"POST {self.path}")
                self.send_response(410)
                self.end_headers()
                return

            if self.path == "/api/mcp":
                tool = payload["params"]["name"]
                args = payload["params"].get("arguments") or {}
                srv.calls.append((tool, args))
                is_error = False
                if tool == "workspaces_list":
                    res_obj: Any = [{"id": "ws-1", "name": "runner-1", "connected": True, "phase": "running"}]
                    sse = True
                elif tool == "schedules_list":
                    res_obj = [{"id": "sch-1", "name": "nightly", "cron": "0 2 * * *", "agent": "codex", "enabled": True}]
                    sse = False
                elif tool == "schedules_run":
                    res_obj = {"ok": True, "id": args.get("id")}
                    sse = False
                elif tool == "sessions_start":
                    if srv.fail_first_worktree and args.get("worktree"):
                        srv.fail_first_worktree = False
                        is_error = True
                        res_obj = {"error": "not a git repository at /workspace/project/api"}
                    else:
                        res_obj = {
                            "session_id": "sess-99",
                            "workspace_id": "ws-1",
                            "title": args["title"],
                            "agent": args.get("agent") or "codex",
                            "model": args.get("model") or "gpt-5",
                        }
                    sse = False
                elif tool == "sessions_list":
                    res_obj = {
                        "sessions": [
                            {
                                "id": "sess-99",
                                "workspace_id": "ws-1",
                                "title": "MO-1 [inspect/api] Timeout spike",
                                "state": "running",
                                "agent": "codex",
                                "model": "gpt-5",
                                "cwd": "/workspace/project/api",
                                "active_at": "2026-12-27T01:00:00Z",
                            }
                        ]
                    }
                    sse = False
                elif tool == "sessions_read":
                    res_obj = {
                        "state": "running",
                        "messages": [
                            {"seq": 1, "role": "assistant", "text": "fixed with key sk-1234567890abcdef1234", "at": "now"}
                        ],
                        "usage": {"input_tokens": 1200, "output_tokens": 350, "total_tokens": 1550},
                    }
                    sse = False
                elif tool == "sessions_shells":
                    res_obj = {
                        "shells": [
                            {"pid": 4242, "command": "pytest -q tests/", "elapsed": "12s", "waiting": False, "has_output": True}
                        ]
                    }
                    sse = False
                elif tool == "sessions_shell_output":
                    res_obj = {"output": "3 passed token=bya_hidden123456"}
                    sse = False
                elif tool == "sessions_changes":
                    if args.get("path"):
                        res_obj = {"diff": "@@ -1 +1 @@\n-old\n+new bya_diffsecret999\n"}
                    else:
                        res_obj = {"files": [{"path": "app.py", "status": "M", "added": 5, "removed": 1}]}
                    sse = False
                elif tool in ("sessions_interrupt", "sessions_stop", "sessions_message", "sessions_archive"):
                    res_obj = {"ok": True}
                    sse = False
                else:
                    res_obj = {"ok": True}
                    sse = False
                rpc_json = json.dumps(
                    {
                        "jsonrpc": "2.0",
                        "id": 1,
                        "result": {
                            "isError": is_error,
                            "content": [
                                {
                                    "type": "text",
                                    "text": res_obj["error"] if is_error else json.dumps(res_obj),
                                }
                            ],
                        },
                    }
                )
                if sse:
                    body = f"event: message\ndata: {rpc_json}\n\n".encode()
                    ctype = "text/event-stream"
                else:
                    body = rpc_json.encode()
                    ctype = "application/json"
            else:
                self.send_response(404)
                self.end_headers()
                return

            self.send_response(200)
            self.send_header("Content-Type", ctype)
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

    srv = _MockMCPServer(("127.0.0.1", 0), Handler)
    srv.fail_first_worktree = fail_first_worktree
    port = srv.server_address[1]
    th = threading.Thread(target=srv.serve_forever, daemon=True)
    th.start()
    return srv, f"http://127.0.0.1:{port}", th


class BenchyardIntegrationTests(unittest.TestCase):
    def test_url_validation_and_redaction(self) -> None:
        self.assertEqual(validate_https_or_local_url("https://benchyard.example.com/"), "https://benchyard.example.com")
        self.assertEqual(validate_https_or_local_url("http://127.0.0.1:7420"), "http://127.0.0.1:7420")
        with self.assertRaises(ValueError):
            validate_https_or_local_url("http://remote.example.com")
        with self.assertRaises(ValueError):
            validate_https_or_local_url("https://user:pass@benchyard.example.com")
        cleaned = sanitize_runner_text("Authorization: Bearer bya_abc123456 token=secretvalue")
        self.assertNotIn("bya_abc123456", cleaned)
        self.assertNotIn("secretvalue", cleaned)

    def test_direct_mcp_spinup_observability_and_controls(self) -> None:
        srv, url, _ = _start_mock_server()
        try:
            with tempfile.TemporaryDirectory() as tmp:
                st = LifecycleStore(Path(tmp) / "state.db")
                cfg_file = Path(tmp) / "runner.json"
                save_runner_overrides(
                    cfg_file,
                    {
                        "enabled": True,
                        "benchyard_url": url,
                        "token": "bya_unit_test_tok",
                        "workspace": "runner-1",
                        "folder": "mothowl",
                        "project_root": "/workspace/project",
                        "max_concurrent": 3,
                    },
                )
                orch = MothowlOrchestrator(st, {"acahti": {"url": url}}, cfg_file)
                self.assertEqual(orch.active_backend(), "benchyard_mcp")
                self.assertEqual(orch.test_connection()["workspace_id"], "ws-1")
                self.assertEqual(orch.list_schedules_and_runs()["schedules"][0]["id"], "sch-1")
                self.assertTrue(orch.trigger_schedule("sch-1")["ok"])

                # Ad-hoc spinup creates local MO-N task and starts Benchyard session with zero Work Item calls.
                adhoc = orch.spinup_adhoc(
                    title="Audit latency",
                    target="api",
                    autonomy_level="L0_OBSERVE",
                    prompt="Check ingress p99",
                )
                self.assertEqual(adhoc["runner_backend"], "benchyard_mcp")
                self.assertEqual(adhoc["session_id"], "sess-99")

                # Signal spinup deduplicates active running session.
                sig = orch.spinup_from_signal(
                    dedup_key="log-fp:api:deadbeef",
                    category="log-fingerprint",
                    target="api",
                    title="Unexpected error spike",
                    detail="500 errors",
                )
                sig_dup = orch.spinup_from_signal(
                    dedup_key="log-fp:api:deadbeef",
                    category="log-fingerprint",
                    target="api",
                    title="Unexpected error spike",
                    detail="500 errors",
                )
                self.assertEqual(sig["id"], sig_dup["id"])

                # Live list_agents enriches active command & changed files count.
                fleet = orch.list_agents(include_archived=False, limit=10)
                self.assertEqual(fleet["running_count"], 1)
                self.assertEqual(fleet["agents"][0]["active_command"], "pytest -q tests/")
                self.assertEqual(fleet["agents"][0]["changed_files_count"], 1)

                # inspect_agent fetches shells + shell_output + read(usage=true) + changes, redacting secrets.
                inspected = orch.inspect_agent("sess-99")
                self.assertEqual(inspected["state"], "running")
                self.assertEqual(inspected["usage"]["total_tokens"], 1550)
                self.assertNotIn("sk-1234567890abcdef1234", inspected["messages"][0]["text"])
                self.assertNotIn("bya_hidden123456", inspected["shells"][0]["output_tail"])
                self.assertEqual(inspected["changes"][0]["path"], "app.py")

                diff_res = orch.agent_file_diff("sess-99", "app.py")
                self.assertIn("@@ -1 +1 @@", diff_res["diff"])
                self.assertNotIn("bya_diffsecret999", diff_res["diff"])

                self.assertEqual(orch.steer_agent("sess-99", "add retry test")["state"], "running")
                self.assertEqual(orch.stop_agent("sess-99", interrupt=True)["state"], "idle")
                self.assertEqual(orch.stop_agent("sess-99", interrupt=False)["state"], "stopped")
                self.assertEqual(orch.archive_agent("sess-99")["state"], "archived")

                names = [c[0] for c in srv.calls]
                for expected in (
                    "workspaces_list",
                    "schedules_list",
                    "schedules_run",
                    "sessions_start",
                    "folders_create",
                    "sessions_move_to_folder",
                    "sessions_list",
                    "sessions_read",
                    "sessions_shells",
                    "sessions_shell_output",
                    "sessions_changes",
                    "sessions_message",
                    "sessions_interrupt",
                    "sessions_stop",
                    "sessions_archive",
                ):
                    self.assertIn(expected, names)
                self.assertEqual(srv.work_item_hits, [])
                st.close()
        finally:
            srv.shutdown()
            srv.server_close()

    def test_worktree_fallback_and_blocked_guard(self) -> None:
        srv, url, _ = _start_mock_server(fail_first_worktree=True)
        try:
            with tempfile.TemporaryDirectory() as tmp:
                st = LifecycleStore(Path(tmp) / "state.db")
                st.upsert_repo_snapshot(
                    {
                        "repo": "api",
                        "path": "/workspace/project/api",
                        "remote_host": "github.com",
                        "branch": "main",
                        "head_sha": "abc",
                    }
                )
                cfg_file = Path(tmp) / "runner.json"
                save_runner_overrides(
                    cfg_file,
                    {
                        "enabled": True,
                        "benchyard_url": url,
                        "token": "bya_unit_test_tok",
                        "workspace": "runner-1",
                        "folder": "mothowl",
                        "project_root": "/workspace/project",
                    },
                )
                orch = MothowlOrchestrator(st, {}, cfg_file)

                blocked = st.create_manual_task(
                    stage="ops",
                    category="db",
                    priority="P1",
                    autonomy_level="BLOCKED",
                    target="prod-db",
                    title="Drop table",
                    detail="raw sql mutation",
                )
                with self.assertRaises(PermissionError):
                    orch.dispatch_task(blocked["id"])

                task = st.create_manual_task(
                    stage="inspect",
                    category="probe",
                    priority="P1",
                    autonomy_level="L2_GITOPS_PR",
                    target="api",
                    title="Fix timeout",
                    detail="504 on /health",
                )
                disp = orch.dispatch_task(task["id"])
                self.assertEqual(disp["session_id"], "sess-99")
                start_calls = [args for name, args in srv.calls if name == "sessions_start"]
                self.assertEqual(len(start_calls), 2)
                self.assertTrue(start_calls[0].get("worktree"))
                self.assertNotIn("worktree", start_calls[1])
                self.assertEqual(srv.work_item_hits, [])
                st.close()
        finally:
            srv.shutdown()
            srv.server_close()

    def test_unconfigured_and_telemetry_client_readonly(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            st = LifecycleStore(Path(tmp) / "state.db")
            orch = MothowlOrchestrator(st, {"benchyard": {"enabled": False}})
            self.assertEqual(orch.active_backend(), "unconfigured")
            self.assertEqual(orch.test_connection()["status"], "failed")
            tel = AcahtiTelemetryClient("https://acahti.example.com", "tok")
            self.assertFalse(hasattr(tel, "dispatch_task_item"))
            self.assertFalse(hasattr(tel, "create_governance_item"))
            self.assertFalse(hasattr(tel, "close_verified_item"))
            st.close()
