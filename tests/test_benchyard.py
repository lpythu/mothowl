"""Tests for BenchyardMCPClient, AcahtiRunnerBridge, and MothowlOrchestrator."""

import http.server
import json
import tempfile
import threading
import unittest
from pathlib import Path
from typing import Any

from mothowl.benchyard import (
    BenchyardMCPClient,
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
        self.acahti_items: list[dict[str, Any]] = []


def _start_mock_server() -> tuple[_MockMCPServer, str, threading.Thread]:
    class Handler(http.server.BaseHTTPRequestHandler):
        def log_message(self, fmt: str, *args: Any) -> None:
            return

        def do_GET(self) -> None:
            if self.path == "/api/work/runner/status":
                body = json.dumps({"enabled": True, "delegate_login": "benchyard"}).encode()
            elif self.path.startswith("/api/argos/runs"):
                body = json.dumps({"items": [{"sid": "run1", "env": "staging", "status": "pass", "slug": "mothowl-inspect"}]}).encode()
            elif self.path == "/api/work/items/42/run":
                body = json.dumps(
                    {
                        "run": {"status": "idle", "session_id": "s-42", "session_title": "I-42 test", "workspace_id": "ws1"},
                        "messages": [{"seq": 1, "role": "assistant", "text": "done token=bya_secret1234567890", "at": "t1"}],
                    }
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

            if self.path == "/api/mcp":
                tool = payload["params"]["name"]
                args = payload["params"].get("arguments") or {}
                srv.calls.append((tool, args))
                if tool == "workspaces_list":
                    res_obj: Any = [{"id": "ws-1", "name": "runner-1", "connected": True, "phase": "running"}]
                    sse = True
                elif tool == "schedules_list":
                    res_obj = [{"id": "sch-1", "name": "nightly", "cron": "0 2 * * *", "agent": "codex", "enabled": True}]
                    sse = False
                elif tool == "sessions_start":
                    res_obj = {"session_id": "sess-99", "workspace_id": "ws-1", "title": args["title"]}
                    sse = False
                elif tool == "sessions_list":
                    res_obj = {"sessions": [{"id": "sess-99", "state": "idle"}]}
                    sse = False
                elif tool == "sessions_read":
                    res_obj = {"messages": [{"seq": 1, "role": "assistant", "text": "fixed with key sk-1234567890abcdef1234", "at": "now"}]}
                    sse = False
                elif tool == "sessions_changes":
                    res_obj = {"files": [{"path": "app.py", "added": 5, "removed": 1}]}
                    sse = False
                else:
                    res_obj = {"ok": True}
                    sse = False
                rpc_json = json.dumps({"jsonrpc": "2.0", "id": 1, "result": {"content": [{"type": "text", "text": json.dumps(res_obj)}]}})
                if sse:
                    body = f"event: message\ndata: {rpc_json}\n\n".encode()
                    ctype = "text/event-stream"
                else:
                    body = rpc_json.encode()
                    ctype = "application/json"
            elif self.path == "/api/work/items":
                srv.acahti_items.append(payload)
                body = json.dumps({"id": 42}).encode()
                ctype = "application/json"
            elif self.path == "/api/work/items/42/run/wake":
                body = json.dumps({"run": {"status": "queued", "session_id": "", "session_title": "I-42"}}).encode()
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

    def test_direct_mcp_full_lifecycle(self) -> None:
        srv, url, _ = _start_mock_server()
        try:
            with tempfile.TemporaryDirectory() as tmp:
                st = LifecycleStore(Path(tmp) / "state.db")
                cfg_file = Path(tmp) / "runner.json"
                save_runner_overrides(
                    cfg_file,
                    {
                        "mode": "benchyard_mcp",
                        "benchyard_url": url,
                        "token": "bya_unit_test_tok",
                        "workspace": "runner-1",
                        "folder": "mothowl",
                    },
                )
                task = st.create_manual_task(
                    stage="inspect",
                    category="probe",
                    priority="P1",
                    autonomy_level="L2_GITOPS_PR",
                    target="api.acme.example",
                    title="Timeout spike",
                    detail="HTTP 504 on /health",
                )
                orch = MothowlOrchestrator(st, {}, cfg_file)
                self.assertEqual(orch.test_connection()["workspace_id"], "ws-1")
                self.assertEqual(orch.list_schedules_and_runs()["schedules"][0]["id"], "sch-1")

                dispatched = orch.dispatch_task(task["id"])
                self.assertEqual(dispatched["runner_backend"], "benchyard_mcp")
                self.assertEqual(dispatched["session_id"], "sess-99")

                synced = orch.sync_task(task["id"])
                self.assertEqual(synced["runner_status"], "idle")
                self.assertNotIn("sk-1234567890abcdef1234", synced["messages"][0]["text"])
                self.assertEqual(synced["changes"][0]["path"], "app.py")

                woken = orch.wake_task(task["id"], "add retry test")
                self.assertEqual(woken["runner_status"], "running")

                done = orch.set_task_status(task["id"], "done")
                self.assertEqual(done["runner_status"], "done")
                names = [c[0] for c in srv.calls]
                for expected in ("workspaces_list", "schedules_list", "sessions_start", "folders_create", "sessions_move_to_folder", "sessions_read", "sessions_changes", "sessions_message", "sessions_archive"):
                    self.assertIn(expected, names)
                st.close()
        finally:
            srv.shutdown()
            srv.server_close()

    def test_blocked_task_refused_and_acahti_bridge(self) -> None:
        srv, url, _ = _start_mock_server()
        try:
            with tempfile.TemporaryDirectory() as tmp:
                st = LifecycleStore(Path(tmp) / "state.db")
                blocked = st.create_manual_task(
                    stage="ops",
                    category="db",
                    priority="P1",
                    autonomy_level="BLOCKED",
                    target="prod-db",
                    title="Drop table",
                    detail="raw sql mutation",
                )
                orch = MothowlOrchestrator(
                    st,
                    {"acahti": {"url": url}, "benchyard": {"mode": "acahti_delegate"}},
                )
                with self.assertRaises(PermissionError):
                    orch.dispatch_task(blocked["id"])

                # Set token directly via manifest override file for clean test isolation.
                cfg_file = Path(tmp) / "runner.json"
                cfg_file.write_text(json.dumps({"mode": "acahti_delegate", "acahti_url": url, "acahti_token": "tok-ac"}), encoding="utf-8")
                orch2 = MothowlOrchestrator(st, {}, cfg_file)
                ok_task = st.create_manual_task(
                    stage="optimize",
                    category="tls",
                    priority="P2",
                    autonomy_level="L2_GITOPS_PR",
                    target="api.acme.example",
                    title="Renew TLS",
                    detail="19d remaining",
                )
                disp = orch2.dispatch_task(ok_task["id"])
                self.assertEqual(disp["runner_backend"], "acahti_delegate")
                self.assertEqual(disp["acahti_item_id"], 42)
                synced = orch2.sync_task(ok_task["id"])
                self.assertEqual(synced["runner_status"], "idle")
                self.assertNotIn("bya_secret1234567890", synced["messages"][0]["text"])
                st.close()
        finally:
            srv.shutdown()
            srv.server_close()
