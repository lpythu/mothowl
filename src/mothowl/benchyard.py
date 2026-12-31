"""Benchyard MCP dispatch, lightweight session status, and Acahti telemetry."""

import concurrent.futures
import datetime
import json
import os
import re
import urllib.error
import urllib.parse
import urllib.request
import threading
import time
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from mothowl import __version__
from mothowl.fingerprint import redact_secrets
from mothowl.guard import AutonomyLevel, classify_action
from mothowl.playbooks import domain_playbook_for_task
from mothowl.store import LifecycleStore

_TOKEN_SCRUB_RE = re.compile(
    r"\b(bya_[A-Za-z0-9_-]+|nap_[A-Za-z0-9_-]+|gh[pousr]_[A-Za-z0-9_]+|"
    r"github_pat_[A-Za-z0-9_]+|glpat-[A-Za-z0-9_-]+|sk-[A-Za-z0-9_-]{16,}|"
    r"xox[baprs]-[A-Za-z0-9-]+|eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{10,})\b"
)

_QUOTA_ERR_RE = re.compile(
    r"upgrade your plan|add a payment method|payment required|usage limit|rate[- ]limit|quota|"
    r"spending limit|insufficient[ _-]?(?:quota|balance|funds|credits)|unpaid|arrears|"
    r"too many requests|resource_exhausted|rate_limit|\bHTTP 4(?:02|29)\b|欠费|余额不足",
    re.IGNORECASE,
)

_EXHAUSTED_WINDOW_STATUSES = frozenset({"rejected", "exhausted", "blocked", "limit_reached"})
_RUNTIME_EXHAUSTED_TTL_S = 7200.0


def _has_explicit_plan_usage(entry: dict[str, Any]) -> bool:
    """Return True when an agents_signins entry carries explicit quota usage telemetry."""
    usage = entry.get("plan_usage")
    if isinstance(usage, (int, float)) and not isinstance(usage, bool):
        return True
    if isinstance(usage, dict) and usage.get("reported") is not False:
        return "reached" in usage or "windows" in usage
    return False


def _extract_plan_usage(entry: dict[str, Any]) -> tuple[float, bool]:
    """Return (max_used_percent, is_exhausted) from a Benchyard agents_signins entry."""
    if not entry.get("signed_in"):
        return 100.0, True
    last_failure = str(entry.get("last_failure") or entry.get("error") or "")
    failed_quota = bool(
        last_failure and (_QUOTA_ERR_RE.search(last_failure) or _AGENT_UNAVAILABLE_RE.search(last_failure))
    )
    usage = entry.get("plan_usage")
    if isinstance(usage, (int, float)) and not isinstance(usage, bool):
        pct = float(usage)
        return pct, failed_quota or pct >= 95.0
    if isinstance(usage, dict):
        reached = bool(usage.get("reached"))
        pct = 100.0 if reached else 0.0
        windows = usage.get("windows")
        if isinstance(windows, list):
            for win in windows:
                if not isinstance(win, dict):
                    continue
                val = win.get("used_percent")
                if val is None:
                    val = win.get("used")
                if isinstance(val, (int, float)) and not isinstance(val, bool):
                    pct = max(pct, float(val))
                else:
                    try:
                        if val is not None:
                            pct = max(pct, float(val))
                    except (TypeError, ValueError):
                        pass
                status = str(win.get("status") or "").strip().lower()
                if status in _EXHAUSTED_WINDOW_STATUSES:
                    reached = True
        return pct, failed_quota or reached or pct >= 95.0
    return (100.0 if failed_quota else 0.0), failed_quota


def validate_https_or_local_url(raw: str) -> str:
    """Validate an HTTPS URL (allowing plain HTTP strictly on loopback hosts)."""
    trimmed = raw.strip().rstrip("/")
    if not trimmed:
        raise ValueError("URL is required")
    parsed = urllib.parse.urlparse(trimmed)
    if (
        not parsed.hostname or parsed.username is not None or parsed.password is not None
        or any(ord(char) <= 32 or char == chr(92) for char in trimmed)
    ):
        raise ValueError("URL must be a valid https URL without embedded credentials")
    is_local = parsed.hostname in ("localhost", "127.0.0.1", "::1")
    if parsed.scheme != "https" and not (parsed.scheme == "http" and is_local):
        raise ValueError("URL must use https (or http on localhost)")
    return trimmed


def sanitize_runner_text(text: str, limit: int = 2400) -> str:
    """Scrub tokens, bearer headers, and secret key-value fields before storing or displaying."""
    scrubbed = _TOKEN_SCRUB_RE.sub("[redacted]", text)
    scrubbed = redact_secrets(scrubbed).strip()
    if len(scrubbed) > limit:
        return scrubbed[: limit - 1] + "…"
    return scrubbed


def format_session_title(task: dict[str, Any]) -> str:
    ref = str(task.get("ref") or f"MO-{task.get('id', 0)}")
    stage = str(task.get("stage") or "ops")
    target = str(task.get("target") or "fleet")
    title = str(task.get("title") or "").strip()
    raw = f"{ref} [{stage}/{target}] {title}"
    return raw[:72] + "…" if len(raw) > 73 else raw


_DEFAULT_CURSOR_MODEL = "composer-2.5[fast=true]"
_DEFAULT_ITEM_AGENT = "antigravity"
_DEFAULT_ITEM_MODEL = "gemini-pro-orchestrator"

_TRANSIENT_PRESSURE_RE = re.compile(
    r"\bHTTP 5\d\d\b|timed out|timeout|too many requests|rate[- ]limit|"
    r"service unavailable|bad gateway|gateway timeout|connection reset|"
    r"temporarily unavailable",
    re.IGNORECASE,
)
_TRANSIENT_ERR_RE = re.compile(
    r"didn't answer in time|try again|restart the workspace|workspace is not online|"
    r"temporarily unavailable",
    re.IGNORECASE,
)
_AGENT_UNAVAILABLE_RE = re.compile(
    r"not signed in|unknown agent|agent.*unavailable|is not available",
    re.IGNORECASE,
)
_LANE_ORDER = {"item": 0, "patrol": 1, "playbook": 2}


def select_model(task: dict[str, Any], settings: "RunnerSettings") -> tuple[str, str]:
    """Pick agent/model for patrol, playbook, or item (orchestrator) lanes."""
    kind = str(task.get("source_kind") or "patrol")
    if kind == "item":
        if settings.item_agent or settings.item_model:
            return settings.item_agent or _DEFAULT_ITEM_AGENT, settings.item_model
        if settings.agent or settings.model:
            return settings.agent, settings.model
        return _DEFAULT_ITEM_AGENT, _DEFAULT_ITEM_MODEL
    if settings.agent or settings.model:
        return settings.agent, settings.model
    return "cursor", _DEFAULT_CURSOR_MODEL


def build_task_prompt(task: dict[str, Any], project_root: str = "") -> str:
    """Build a self-contained Owl brief for Benchyard."""
    ref = task["ref"]
    kind = task.get("source_kind", "patrol")
    level = task.get("autonomy_level", "L2_GITOPS_PR")
    prompt = [
        f"Owl dispatch {ref} ({kind} lane): {task['title']}",
        "Load the owl skill (skills/owl/SKILL.md or https://mothowl.com/skills/owl/SKILL.md).",
        "Playbook index: skills/owl/PLAYBOOK.md (packaged playbooks/ in Mothowl).",
        f"Target: {task['target']} | Autonomy: {level}",
        f"Use an isolated git worktree at $HOME/wt/{ref}. Never edit a shared checkout.",
        "If requirements or the target repo are unclear, or before an L3 action, call "
        "Benchyard ask_person and pause for the answer.",
        "",
        "--- Domain playbook ---",
        domain_playbook_for_task(task),
        "--- End domain playbook ---",
        "",
    ]
    if project_root:
        prompt.append(f"Repository lookup root: {project_root}")
    if kind == "item":
        prompt.append(f"Assigned item: {ref}")
        if task.get("acahti_url") and task.get("item_id") is not None:
            prompt.append(f"Acahti: {task['acahti_url']}/items/{task['item_id']}")
        for key in ("project", "type", "reporter", "assignee", "repos", "description", "acceptance"):
            if task.get(key):
                value = task[key]
                prompt.append(f"{key.replace('_', ' ').capitalize()}: {', '.join(value) if isinstance(value, list) else value}")
    else:
        prompt.append("Keep the result in this session. Do not create or update Acahti items.")
        if task.get("detail"):
            prompt.append(f"Finding: {task['detail']}")
        if task.get("evidence"):
            evidence = json.dumps(task["evidence"], ensure_ascii=False)
            prompt.append(f"Evidence: {evidence[:2500]}")
        if task.get("resolved_repo"):
            prompt.append(f"Repository: {task['resolved_repo']}")
        if task.get("probe_target") and task.get("probe_target") != task.get("target"):
            prompt.append(f"Original target: {task['probe_target']}")
    if kind == "playbook":
        if task.get("playbook_url"):
            prompt.append(f"External playbook URL: {task['playbook_url']}")
        if task.get("playbook_token_env"):
            prompt.append(f"Playbook credential environment variable: {task['playbook_token_env']}. Do not print it.")
    if task.get("prompt"):
        prompt.append(f"Brief: {task['prompt']}")
    prompt.append("Verify the result and stop temporary processes before finishing.")
    return "\n".join(line for line in prompt if line)


def _action_for_task(task: dict[str, Any]) -> str:
    level = str(task.get("autonomy_level") or "").upper()
    if level == AutonomyLevel.BLOCKED.value:
        return "raw_sql_write"
    if level == AutonomyLevel.L0_OBSERVE.value:
        return "inspect_task"
    if level == AutonomyLevel.L1_SAFE_HEAL.value:
        return "post_triage_comment"
    if level == AutonomyLevel.L3_HUMAN_APPROVAL.value:
        return "prod_deploy"
    return "open_pr"


def _parse_bool(val: Any, default: bool = True) -> bool:
    if val is None or val == "":
        return default
    if isinstance(val, bool):
        return val
    return str(val).strip().lower() not in ("0", "false", "no", "off")


@dataclass
class RunnerSettings:
    enabled: bool = True
    benchyard_url: str = ""
    benchyard_token_env: str = "MOTHOWL_RUNNER_TOKEN"
    benchyard_token: str = ""
    workspace: str = ""
    folder: str = "mothowl"
    agent: str = ""
    model: str = ""
    item_agent: str = ""
    item_model: str = ""
    effort: str = ""
    project_root: str = "/workspace/project"
    items_max_concurrent: int = 0
    ops_max_concurrent: int = 0
    auto_archive_after_s: int = 60
    delegate_login: str = ""
    acahti_url: str = ""
    acahti_token_env: str = "ACAHTI_TOKEN"
    acahti_token: str = ""

    def configured(self) -> bool:
        return bool(self.enabled and self.benchyard_url and self.benchyard_token and self.workspace)

    def to_public_dict(self) -> dict[str, Any]:
        return {
            "enabled": self.enabled,
            "benchyard_url": self.benchyard_url,
            "benchyard_token_env": self.benchyard_token_env,
            "has_token": bool(self.benchyard_token),
            "has_benchyard_token": bool(self.benchyard_token),
            "workspace": self.workspace,
            "folder": self.folder,
            "agent": self.agent,
            "model": self.model,
            "item_agent": self.item_agent,
            "item_model": self.item_model,
            "effort": self.effort,
            "project_root": self.project_root,
            "concurrency_mode": "adaptive",
            "items_max_concurrent": 0,
            "ops_max_concurrent": 0,
            "auto_archive_after_s": self.auto_archive_after_s,
            "delegate_login": self.delegate_login,
            "acahti_url": self.acahti_url,
            "acahti_token_env": self.acahti_token_env,
            "has_acahti_token": bool(self.acahti_token),
        }


def load_runner_settings(
    manifest: dict[str, Any],
    runner_config_path: str | Path | None = None,
) -> RunnerSettings:
    """Merge manifest defaults, optional 0600 runner.json overrides, and environment tokens."""
    by_cfg = manifest.get("benchyard") if isinstance(manifest.get("benchyard"), dict) else {}
    ac_cfg = manifest.get("acahti") if isinstance(manifest.get("acahti"), dict) else {}
    saved: dict[str, Any] = {}
    if runner_config_path:
        cfg_file = Path(runner_config_path).expanduser()
        if cfg_file.is_file():
            try:
                loaded = json.loads(cfg_file.read_text(encoding="utf-8"))
                if isinstance(loaded, dict):
                    saved = loaded
            except (OSError, json.JSONDecodeError):
                saved = {}

    def pick(key: str, src: dict[str, Any], default: Any = "") -> Any:
        val = saved.get(key)
        if val not in (None, ""):
            return val
        val = src.get(key)
        if val not in (None, ""):
            return val
        return default

    enabled_raw = saved["enabled"] if "enabled" in saved else by_cfg.get("enabled", True)
    by_url = str(pick("benchyard_url", by_cfg, by_cfg.get("url") or "")).strip().rstrip("/")
    by_tok_env = str(pick("benchyard_token_env", by_cfg, by_cfg.get("token_env") or "MOTHOWL_RUNNER_TOKEN"))
    by_tok = str(saved.get("token") or os.environ.get(by_tok_env, "")).strip()

    ac_tok_env = str(pick("acahti_token_env", ac_cfg, ac_cfg.get("token_env") or "ACAHTI_TOKEN"))
    ac_url = str(
        pick(
            "acahti_url", ac_cfg, ac_cfg.get("url")
            or os.environ.get(str(ac_cfg.get("url_env") or "ACAHTI_ROOT_URL"), ""),
        )
    ).strip().rstrip("/")
    ac_tok = str(saved.get("acahti_token") or os.environ.get(ac_tok_env, "")).strip()

    def bounded_int(key: str, default: int, minimum: int, maximum: int) -> int:
        try:
            return max(minimum, min(maximum, int(pick(key, by_cfg, default))))
        except (TypeError, ValueError):
            return default

    return RunnerSettings(
        enabled=_parse_bool(enabled_raw, default=True),
        benchyard_url=by_url,
        benchyard_token_env=by_tok_env,
        benchyard_token=by_tok,
        workspace=str(pick("workspace", by_cfg, "")).strip(),
        folder=str(pick("folder", by_cfg, "mothowl")).strip() or "mothowl",
        agent=str(pick("agent", by_cfg, "")).strip(),
        model=str(pick("model", by_cfg, "")).strip(),
        item_agent=str(pick("item_agent", by_cfg, "")).strip(),
        item_model=str(pick("item_model", by_cfg, "")).strip(),
        effort=str(pick("effort", by_cfg, "")).strip(),
        project_root=str(pick("project_root", by_cfg, "/workspace/project")).strip() or "/workspace/project",
        items_max_concurrent=0,
        ops_max_concurrent=0,
        auto_archive_after_s=bounded_int("auto_archive_after_s", 60, 15, 600),
        delegate_login=str(pick("delegate_login", ac_cfg, by_cfg.get("delegate_login") or "")).strip(),
        acahti_url=ac_url,
        acahti_token_env=ac_tok_env,
        acahti_token=ac_tok,
    )


def save_runner_overrides(path: str | Path, updates: dict[str, Any]) -> None:
    """Persist Benchyard runner settings to a mode-0600 JSON file without dropping existing tokens."""
    cfg_file = Path(path).expanduser()
    cfg_file.parent.mkdir(parents=True, exist_ok=True)
    current: dict[str, Any] = {}
    if cfg_file.is_file():
        try:
            loaded = json.loads(cfg_file.read_text(encoding="utf-8"))
            if isinstance(loaded, dict):
                current = loaded
        except (OSError, json.JSONDecodeError):
            current = {}

    if "enabled" in updates and updates["enabled"] is not None:
        current["enabled"] = _parse_bool(updates["enabled"], default=True)

    if "benchyard_url" in updates:
        raw_url = str(updates["benchyard_url"] or "").strip()
        current["benchyard_url"] = validate_https_or_local_url(raw_url) if raw_url else ""

    for key in (
        "benchyard_token_env",
        "workspace",
        "folder",
        "agent",
        "model",
        "item_agent",
        "item_model",
        "effort",
        "project_root",
        "delegate_login",
    ):
        if key in updates and updates[key] is not None:
            current[key] = str(updates[key]).strip()

    if "auto_archive_after_s" in updates and updates["auto_archive_after_s"] not in (None, ""):
        current["auto_archive_after_s"] = max(15, min(600, int(updates["auto_archive_after_s"])))
    current["items_max_concurrent"] = 0
    current["ops_max_concurrent"] = 0

    if "token" in updates and str(updates["token"] or "").strip():
        current["token"] = str(updates["token"]).strip()
    if updates.get("clear_token"):
        current.pop("token", None)

    raw = json.dumps(current, indent=2, ensure_ascii=False) + "\n"
    cfg_file.write_text(raw, encoding="utf-8")
    os.chmod(cfg_file, 0o600)


class BenchyardMCPClient:
    """Streamable HTTP client for Benchyard's /api/mcp endpoint."""

    def __init__(self, base_url: str, token: str, timeout_s: float = 90.0) -> None:
        self.base_url = validate_https_or_local_url(base_url)
        self.token = token.strip()
        self.timeout_s = timeout_s

    def call_tool(self, tool: str, arguments: dict[str, Any] | None = None) -> Any:
        payload = json.dumps(
            {
                "jsonrpc": "2.0",
                "id": 1,
                "method": "tools/call",
                "params": {"name": tool, "arguments": arguments or {}},
            },
            ensure_ascii=False,
        ).encode("utf-8")
        req = urllib.request.Request(
            f"{self.base_url}/api/mcp",
            data=payload,
            method="POST",
            headers={
                "Authorization": f"Bearer {self.token}",
                "Content-Type": "application/json",
                "Accept": "application/json, text/event-stream",
                "User-Agent": f"mothowl-runner/{__version__}",
            },
        )
        try:
            with urllib.request.urlopen(req, timeout=self.timeout_s) as resp:
                ctype = resp.headers.get("Content-Type", "")
                raw = resp.read(2 << 20).decode("utf-8", errors="replace")
        except urllib.error.HTTPError as exc:
            with exc:
                err_body = exc.read(1024).decode("utf-8", errors="replace")
            raise RuntimeError(f"Benchyard MCP HTTP {exc.code}: {sanitize_runner_text(err_body, 220)}") from exc

        body_text = raw
        if "text/event-stream" in ctype:
            for line in raw.splitlines():
                stripped = line.strip()
                if stripped.startswith("data:"):
                    body_text = stripped[5:].strip()
        parsed = json.loads(body_text)
        if parsed.get("error"):
            msg = parsed["error"].get("message") or str(parsed["error"])
            raise RuntimeError(f"Benchyard MCP error: {sanitize_runner_text(msg, 240)}")
        result = parsed.get("result") or {}
        content = result.get("content") or []
        if not content:
            return {}
        text = str(content[0].get("text") or "{}")
        if result.get("isError"):
            raise RuntimeError(sanitize_runner_text(text, 280))
        try:
            return json.loads(text)
        except json.JSONDecodeError:
            return {"text": text}

    def probe_workspace(self, workspace: str) -> dict[str, Any]:
        data = self.call_tool("workspaces_list", {})
        items = data if isinstance(data, list) else (data.get("workspaces") or [])
        target = workspace.strip()
        for ws in items:
            if not isinstance(ws, dict):
                continue
            if ws.get("id") == target or str(ws.get("name") or "").lower() == target.lower():
                return {
                    "workspace_id": str(ws.get("id") or ""),
                    "workspace_name": str(ws.get("name") or ""),
                    "online": bool(ws.get("connected") or ws.get("online")),
                    "phase": str(ws.get("phase") or ""),
                }
        if not target and items:
            ws = items[0]
            return {
                "workspace_id": str(ws.get("id") or ""),
                "workspace_name": str(ws.get("name") or ""),
                "online": bool(ws.get("connected") or ws.get("online")),
                "phase": str(ws.get("phase") or ""),
            }
        raise RuntimeError(f"Workspace {target!r} not found on Benchyard")

    def probe_capacity(self, workspace: str) -> dict[str, Any]:
        """Best-effort agents_signins probe; fail open when MCP is unavailable."""
        try:
            data = self.call_tool("agents_signins", {"workspace": workspace})
        except (AssertionError, RuntimeError, OSError, urllib.error.URLError, TimeoutError):
            return {
                "online": True, "signed_in": set(), "exhausted": set(),
                "healthy_quota": set(), "preferred_agent": "",
            }
        signed_in: set[str] = set()
        exhausted: set[str] = set()
        healthy_quota: set[str] = set()
        preferred_agent = ""
        agents = data.get("agents") if isinstance(data, dict) else data
        if isinstance(agents, list):
            cursor_high = False
            codex_ok = False
            for entry in agents:
                if not isinstance(entry, dict):
                    continue
                name = str(entry.get("agent") or entry.get("name") or "").strip().lower()
                if not name:
                    continue
                if entry.get("signed_in"):
                    signed_in.add(name)
                _pct, is_exhausted = _extract_plan_usage(entry)
                if is_exhausted:
                    exhausted.add(name)
                elif bool(entry.get("signed_in")) and _has_explicit_plan_usage(entry):
                    healthy_quota.add(name)
                if name == "cursor" and is_exhausted:
                    cursor_high = True
                if name == "codex" and bool(entry.get("signed_in")) and not is_exhausted:
                    codex_ok = True
            if cursor_high and codex_ok:
                preferred_agent = "codex"
        online = True
        if isinstance(data, dict) and data.get("running") is False:
            online = False
        return {
            "online": online,
            "signed_in": signed_in,
            "exhausted": exhausted,
            "healthy_quota": healthy_quota,
            "preferred_agent": preferred_agent,
        }

    def read_session(
        self, workspace: str, session_id: str, *, messages: int = 6,
    ) -> dict[str, Any] | None:
        """Best-effort sessions_read probe for inspecting quiet sessions."""
        try:
            data = self.call_tool(
                "sessions_read",
                {"workspace": workspace, "session": session_id, "messages": messages},
            )
        except (AssertionError, RuntimeError, OSError, urllib.error.URLError, TimeoutError):
            return None
        return data if isinstance(data, dict) else None

    def list_schedules(self) -> list[dict[str, Any]]:
        data = self.call_tool("schedules_list", {})
        return data if isinstance(data, list) else (data.get("schedules") or [])

    def trigger_schedule(self, schedule_id: str) -> Any:
        return self.call_tool("schedules_run", {"id": schedule_id})

    def list_sessions(self, workspace: str, session_ids: set[str]) -> dict[str, dict[str, Any]]:
        """Page through session summaries until all tracked IDs are found."""
        found: dict[str, dict[str, Any]] = {}
        args: dict[str, Any] = {"workspace": workspace, "limit": 50}
        while session_ids - found.keys():
            data = self.call_tool("sessions_list", args)
            sessions = data.get("sessions") if isinstance(data, dict) else data
            if not isinstance(sessions, list):
                raise RuntimeError("Unexpected sessions_list response")
            for session in sessions:
                if isinstance(session, dict):
                    sid = str(session.get("id") or session.get("session_id") or "")
                    if sid in session_ids:
                        found[sid] = session
            cursor = data.get("next") if isinstance(data, dict) else None
            if not cursor or cursor == args.get("cursor") or session_ids <= found.keys():
                break
            args = {**args, "cursor": cursor}
        return found

    def start_session(
        self, dispatch: dict[str, Any], settings: RunnerSettings, *, agent: str, model: str,
    ) -> dict[str, str]:
        title = format_session_title(dispatch)
        args = {
            "workspace": settings.workspace,
            "title": title,
            "prompt": build_task_prompt(dispatch, settings.project_root),
            "permission_mode": "auto",
            "start": True,
        }
        if agent:
            args["agent"] = agent
        if model:
            args["model"] = model
        if settings.effort and agent == (settings.agent or select_model(dispatch, settings)[0]):
            args["effort"] = settings.effort
        started = self.call_tool("sessions_start", args)
        if not isinstance(started, dict) or not started.get("session_id"):
            message = (started.get("error") or started.get("text")) if isinstance(started, dict) else ""
            raise RuntimeError(sanitize_runner_text(str(message or "Missing session ID from sessions_start")))
        ws_id = str(started.get("workspace_id") or settings.workspace)
        sid = str(started["session_id"])
        if settings.folder:
            try:
                self.call_tool("folders_create", {"workspace": ws_id, "name": settings.folder[:60]})
                self.call_tool(
                    "sessions_move_to_folder",
                    {"workspace": ws_id, "sessions": [sid], "folder": settings.folder[:60]},
                )
            except Exception:
                pass
        return {
            "workspace_id": ws_id,
            "session_id": sid,
            "session_url": session_url(self.base_url, ws_id, sid, started.get("url")),
            "agent": str(started.get("agent") or agent),
            "model": str(started.get("model") or model),
        }

    def continue_session(self, workspace_id: str, session_id: str, prompt: str) -> None:
        self.call_tool("sessions_message", {
            "workspace": workspace_id, "session": session_id, "text": prompt, "start": True,
        })

    def archive_session(self, workspace_id: str, session_id: str) -> None:
        self.call_tool(
            "sessions_archive",
            {"workspace": workspace_id, "sessions": [session_id], "archived": True},
        )


class AcahtiTelemetryClient:
    """Read-only Acahti telemetry client (+ allowlisted L1 transient CI auto-rerun).

    Never creates, updates, delegates, or closes Acahti Work Items (I-N).
    """

    def __init__(self, base_url: str, token: str, timeout_s: float = 15.0) -> None:
        self.base_url = validate_https_or_local_url(base_url)
        self.token = token.strip()
        self.timeout_s = timeout_s

    def _request_raw(
        self,
        method: str,
        path: str,
        payload: dict[str, Any] | None = None,
    ) -> tuple[str, str]:
        data = json.dumps(payload, ensure_ascii=False).encode("utf-8") if payload is not None else None
        req = urllib.request.Request(
            f"{self.base_url}{path}",
            data=data,
            method=method,
            headers={
                "Authorization": f"Bearer {self.token}",
                "Content-Type": "application/json",
                "User-Agent": f"mothowl-telemetry/{__version__}",
            },
        )
        try:
            with urllib.request.urlopen(req, timeout=self.timeout_s) as resp:
                ctype = str(resp.headers.get("Content-Type") or "")
                raw = resp.read(2 << 20).decode("utf-8", errors="replace")
                return (ctype, raw)
        except urllib.error.HTTPError as exc:
            with exc:
                err_body = exc.read(1024).decode("utf-8", errors="replace")
            raise RuntimeError(f"Acahti HTTP {exc.code}: {sanitize_runner_text(err_body, 220)}") from exc

    def _request(
        self,
        method: str,
        path: str,
        payload: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        _ctype, raw = self._request_raw(method, path, payload)
        parsed = json.loads(raw) if raw.strip() else {}
        return parsed if isinstance(parsed, dict) else {"items": parsed}

    def list_argos_runs(self, pack: str = "mothowl", limit: int = 12) -> list[dict[str, Any]]:
        params: dict[str, Any] = {"page_size": limit}
        if pack:
            params["pack"] = pack
        q = urllib.parse.urlencode(params)
        res = self._request("GET", f"/api/argos/runs?{q}")
        items = res.get("items") or []
        return items if isinstance(items, list) else []

    def list_all_argos_runs(self, limit: int = 20) -> list[dict[str, Any]]:
        return self.list_argos_runs(pack="", limit=limit)

    def list_pipelines(self, limit: int = 20) -> list[dict[str, Any]]:
        q = urllib.parse.urlencode({"page_size": limit})
        res = self._request("GET", f"/api/pipelines?{q}")
        items = res.get("items") or []
        return items if isinstance(items, list) else []

    def get_pipeline_log(self, owner: str, name: str, number: int, tail_lines: int = 80) -> str:
        q = urllib.parse.urlencode({"tail_lines": tail_lines})
        _ctype, raw = self._request_raw("GET", f"/api/repos/{owner}/{name}/pipelines/{number}/log?{q}")
        try:
            parsed = json.loads(raw)
        except json.JSONDecodeError:
            return raw
        if isinstance(parsed, dict):
            return str(parsed.get("log") or parsed.get("text") or json.dumps(parsed, ensure_ascii=False))
        return raw

    def rerun_pipeline(self, owner: str, name: str, number: int) -> dict[str, Any]:
        return self._request("POST", f"/api/repos/{owner}/{name}/pipelines/{number}/rerun", {})

    def list_team_metrics(self, window: str = "7d") -> list[dict[str, Any]]:
        q = urllib.parse.urlencode({"scope": "team", "window": window})
        res = self._request("GET", f"/api/work/metrics?{q}")
        items = res.get("metrics") or []
        return items if isinstance(items, list) else []

    def _fetch_item_page(self, view: str, page: int) -> dict[str, Any]:
        query = urllib.parse.urlencode({
            "view": view, "closed": "false", "page": page, "page_size": 100,
        })
        return self._request("GET", f"/api/work/items?{query}")

    def list_assigned_items(self, login: str) -> list[dict[str, Any]]:
        login_fold = login.casefold()
        blocked = ("verifying", "done", "cancelled", "canceled", "closed", "archived")

        def matches(item: dict[str, Any]) -> bool:
            delegate = str(item.get("delegate_login") or "").casefold()
            assignee = str(item.get("assignee_login") or item.get("assignee") or "").casefold()
            if login_fold not in (delegate, assignee):
                return False
            status = str(item.get("status") or item.get("state") or "").lower()
            return status not in blocked and not item.get("closed_at")

        def collect_views(views: tuple[str, ...]) -> list[dict[str, Any]]:
            out: list[dict[str, Any]] = []
            seen: set[Any] = set()
            for view in views:
                page = 1
                while True:
                    result = self._fetch_item_page(view, page)
                    for item in result.get("items") or []:
                        if not isinstance(item, dict) or not matches(item):
                            continue
                        item_id = item.get("id") or item.get("item_id")
                        if item_id in seen:
                            continue
                        seen.add(item_id)
                        out.append(item)
                    if not result.get("has_more"):
                        break
                    page += 1
            return out

        try:
            return collect_views(("global_open",))
        except RuntimeError as exc:
            cause = exc.__cause__
            if not isinstance(cause, urllib.error.HTTPError) or cause.code != 403:
                raise
        return collect_views(("delegated", "assigned"))

    def list_repos(self, limit: int = 200) -> list[dict[str, Any]]:
        out: list[dict[str, Any]] = []
        page = 1
        page_size = min(50, max(1, limit))
        while len(out) < limit:
            q = urllib.parse.urlencode({"page": page, "page_size": page_size})
            res = self._request("GET", f"/api/repos?{q}")
            items = res.get("items") or []
            if not isinstance(items, list) or not items:
                break
            out.extend(x for x in items if isinstance(x, dict))
            if not res.get("has_more"):
                break
            page += 1
        return out[:limit]


# Backward-compatible class alias for read-only telemetry callers.
AcahtiRunnerBridge = AcahtiTelemetryClient


def session_url(base: str, workspace_id: str, session_id: str, url: Any = None) -> str:
    if url:
        try:
            return validate_https_or_local_url(urllib.parse.urljoin(base + "/", str(url)))
        except ValueError:
            pass
    workspace = urllib.parse.quote(workspace_id, safe="")
    sid = urllib.parse.quote(session_id, safe="")
    return f"{base}/w/{workspace}/s/{sid}" if base and workspace and sid else ""


_TERMINAL_STATES = {"archived", "failed"}
_QUIET_STATES = {"idle", "stopped"}
_SESSION_STATES = {
    "working": "running", "queued": "running", "running": "running",
    "awaiting_approval": "awaiting_approval", "waiting": "awaiting_approval",
    "needs_input": "awaiting_approval", "blocked": "awaiting_approval",
    "idle": "idle", "stopped": "stopped", "interrupted": "stopped",
    "done": "idle", "completed": "idle", "error": "stopped", "failed": "stopped",
    "archived": "archived",
}
_ITEM_LIMITS = {
    "project": 160, "type": 64, "title": 300, "description": 16000, "acceptance": 8000,
    "reporter": 160, "assignee": 160, "delegate": 160, "prompt": 8000,
}
_ATTENTION_FIELDS = (
    "ref", "item_id", "source_kind", "title", "target", "state", "waiting_kind",
    "waiting_prompt", "session_url", "updated_at",
)
_ITEM_RUN_FIELDS = (
    "ref", "item_id", "state", "session_id", "workspace_id", "session_url",
    "waiting_kind", "waiting_prompt", "updated_at",
)
_DISPATCH_FIELDS = (*_ATTENTION_FIELDS, "id", "task_id", "session_id", "workspace_id", "agent", "model", "last_error")


class MothowlOrchestrator:
    """Coordinate the two persistent Owl dispatch lanes and manage their Benchyard sessions."""

    def __init__(
        self,
        store: LifecycleStore,
        manifest: dict[str, Any],
        runner_config_path: str | Path | None = None,
    ) -> None:
        self.store = store
        self.manifest = manifest
        self.runner_config_path = runner_config_path
        self._dispatch_lock = threading.RLock()
        self._wave_size = 16
        self._backoff_s = 0.0
        self._backoff_until = 0.0
        self._pressure_reason = ""
        self._preferred_agent = ""
        self._signed_in_agents: set[str] = set()
        self._exhausted_agents: set[str] = set()
        self._runtime_exhausted_until: dict[str, float] = {}
        self._workspace_online = True
        self._last_probe_mono: float | None = None
        self._checked_quiet_sessions: set[str] = set()

    def settings(self) -> RunnerSettings:
        return load_runner_settings(self.manifest, self.runner_config_path)

    def _direct_client(self, s: RunnerSettings) -> BenchyardMCPClient | None:
        if s.enabled and s.benchyard_url and s.benchyard_token:
            return BenchyardMCPClient(s.benchyard_url, s.benchyard_token)
        return None

    def _acahti_bridge(self, s: RunnerSettings) -> AcahtiTelemetryClient | None:
        if s.acahti_url and s.acahti_token:
            return AcahtiTelemetryClient(s.acahti_url, s.acahti_token)
        return None

    def active_backend(self, s: RunnerSettings | None = None) -> str:
        cfg = s or self.settings()
        return "benchyard_mcp" if cfg.configured() else "unconfigured"

    def runner_status(self) -> dict[str, Any]:
        cfg = self.settings()
        return {
            **cfg.to_public_dict(),
            "active_backend": self.active_backend(cfg),
        }

    def test_connection(self) -> dict[str, Any]:
        cfg = self.settings()
        if not cfg.enabled:
            return {"status": "failed", "backend": "unconfigured", "error": "Benchyard runner is disabled"}
        if not cfg.benchyard_url or not cfg.benchyard_token:
            return {
                "status": "failed",
                "backend": "unconfigured",
                "error": f"Set {cfg.benchyard_token_env} (or save token in Governance settings) and benchyard_url",
            }
        client = self._direct_client(cfg)
        assert client is not None
        ws = client.probe_workspace(cfg.workspace)
        return {"status": "ok", "backend": "benchyard_mcp", **ws}

    def list_schedules_and_runs(self) -> dict[str, Any]:
        cfg = self.settings()
        schedules: list[dict[str, Any]] = []
        schedule_error = ""
        client = self._direct_client(cfg)
        if client:
            try:
                schedules = client.list_schedules()
            except Exception as exc:
                schedule_error = sanitize_runner_text(str(exc), 200)
        argos_runs: list[dict[str, Any]] = []
        argos_error = ""
        bridge = self._acahti_bridge(cfg)
        if bridge:
            try:
                argos_runs = bridge.list_argos_runs(pack="mothowl", limit=12)
            except Exception as exc:
                argos_error = sanitize_runner_text(str(exc), 200)
        return {
            "schedules": schedules,
            "schedule_error": schedule_error,
            "argos_runs": argos_runs,
            "argos_error": argos_error,
        }

    def trigger_schedule(self, schedule_id: str) -> Any:
        cfg = self.settings()
        client = self._direct_client(cfg)
        if not client:
            raise RuntimeError("Direct Benchyard MCP token is required to trigger schedules")
        return client.trigger_schedule(schedule_id)

    def queue_patrol(self, task: dict[str, Any], repo: str) -> dict[str, Any]:
        if classify_action(_action_for_task(task)).level == AutonomyLevel.BLOCKED:
            raise PermissionError("Mothowl safety guard blocked this patrol dispatch")
        brief = {
            **task,
            "target": repo or task["target"],
            "probe_target": task["target"],
            "source_kind": "patrol",
            "resolved_repo": repo,
        }
        with self._dispatch_lock:
            current = self.store.latest_dispatch(task["ref"])
            if current and current["state"] not in _TERMINAL_STATES:
                return current
            row = self.store.enqueue_dispatch(task["ref"], "patrol", brief, task_id=task["id"])
            self.store.update_task(task["id"], runner_status="queued", runner_backend="benchyard_mcp")
            return row

    def _item_brief(self, payload: dict[str, Any], cfg: RunnerSettings) -> dict[str, Any]:
        raw_id = payload.get("item_id")
        if not isinstance(raw_id, (int, str)) or isinstance(raw_id, bool):
            raise ValueError("item_id must be a positive integer or an I-N reference")
        match = re.fullmatch(r"(?:I-)?([1-9][0-9]{0,18})", str(raw_id), re.IGNORECASE)
        if not match or int(match[1]) > 2**63 - 1:
            raise ValueError("item_id must be a positive integer or an I-N reference")
        fields: dict[str, Any] = {}
        for key, limit in _ITEM_LIMITS.items():
            if key in payload:
                if not isinstance(payload[key], str) or len(payload[key]) > limit:
                    raise ValueError(f"{key} must be a string of at most {limit} characters")
                fields[key] = sanitize_runner_text(payload[key], limit)
        if "repos" in payload:
            repos = payload["repos"]
            if not isinstance(repos, list) or len(repos) > 25 or any(
                not isinstance(repo, str) or not repo.strip() or len(repo) > 500 for repo in repos
            ):
                raise ValueError("repos must be an array of up to 25 repository strings")
            fields["repos"] = [sanitize_runner_text(repo, 500) for repo in repos]
        item_id = int(match[1])
        return {**fields, "ref": f"I-{item_id}", "item_id": item_id, "source_kind": "item",
                "stage": "item", "acahti_url": cfg.acahti_url}

    def _queue_item(
        self, payload: dict[str, Any], cfg: RunnerSettings, *, from_poll: bool = False,
    ) -> dict[str, Any]:
        brief = self._item_brief(payload, cfg)
        ref = brief["ref"]
        previous = self.store.latest_dispatch(ref)
        prior_brief = json.loads(previous["brief_json"]) if previous else {}
        poll_fields = ("project", "type", "title", "description", "acceptance", "assignee")
        if from_poll and previous:
            if previous["state"] not in _TERMINAL_STATES:
                if prior_brief.get("assignment_ended"):
                    prior_brief["assignment_ended"] = False
                    return self.store.update_dispatch(
                        previous["id"], brief_json=json.dumps(prior_brief, ensure_ascii=False),
                    )
                return previous
            transient_failed = (
                previous["state"] == "failed"
                and _TRANSIENT_ERR_RE.search(str(previous.get("last_error") or ""))
            )
            if (
                not transient_failed
                and not prior_brief.get("assignment_ended")
                and all(prior_brief.get(key, "") == brief.get(key, "") for key in poll_fields)
            ):
                return previous

        brief = {**prior_brief, **brief, "auto_assigned": from_poll, "assignment_ended": False}
        brief["title"] = brief.get("title") or ref
        brief["target"] = ", ".join(brief.get("repos") or []) or brief.get("project") or ref
        brief["category"] = brief.get("type") or "item"
        if previous and previous["state"] not in _TERMINAL_STATES:
            return self.store.update_dispatch(
                previous["id"], brief_json=json.dumps(brief, ensure_ascii=False),
                title=brief["title"], target=brief["target"],
            )
        return self.store.enqueue_dispatch(ref, "item", brief, item_id=brief["item_id"])

    def dispatch_item(self, payload: dict[str, Any]) -> dict[str, Any]:
        if payload.keys() - (_ITEM_LIMITS.keys() | {"item_id", "repos"}):
            raise ValueError("Unknown item dispatch field")
        cfg = self.settings()
        with self._dispatch_lock:
            brief = self._item_brief(payload, cfg)
            previous = self.store.latest_dispatch(brief["ref"])
            client = self._direct_client(cfg) if cfg.configured() else None
            waiting = False
            if client and previous and previous["session_id"] and previous["state"] not in _TERMINAL_STATES:
                sid, workspace = previous["session_id"], previous["workspace_id"]
                listed = client.list_sessions(workspace, {sid}).get(sid)
                if listed:
                    if listed.get("archived") or listed.get("state") == "archived":
                        self.store.update_dispatch(previous["id"], state="archived", waiting_kind="", waiting_prompt="")
                    elif _SESSION_STATES.get(listed.get("state")) == "awaiting_approval":
                        waiting = True
                        self._sync_session(cfg, client, previous, listed, time.time())
            row = self._queue_item(payload, cfg)
            if client and row["session_id"] and row["state"] not in _TERMINAL_STATES:
                try:
                    client.continue_session(
                        row["workspace_id"], row["session_id"],
                        build_task_prompt(json.loads(row["brief_json"]), cfg.project_root),
                    )
                except Exception as exc:
                    if row["fallback_used"] or not _QUOTA_ERR_RE.search(str(exc)):
                        raise
                    self._mark_runtime_exhausted(row["agent"])
                    self._queue_quota_retry(client, row, row["agent"])
                    self._start_queued(cfg, client)
                    row = self.store.latest_dispatch(row["dispatch_key"]) or row
                else:
                    if not waiting and row["state"] != "awaiting_approval":
                        row = self.store.update_dispatch(
                            row["id"], state="running", idle_since=None, last_error="",
                        )
            elif client:
                self._start_queued(cfg, client)
                row = self.store.latest_dispatch(row["dispatch_key"]) or row
            return {"ok": row["state"] != "failed", "run": self._public(row, _ITEM_RUN_FIELDS)}

    def _poll_items(self, cfg: RunnerSettings) -> None:
        bridge = self._acahti_bridge(cfg)
        if not bridge or not cfg.delegate_login:
            return
        assigned_ids = set()
        for item in bridge.list_assigned_items(cfg.delegate_login):
            payload = {key: item[key] for key in _ITEM_LIMITS if isinstance(item.get(key), str)}
            payload.update({
                "item_id": item.get("id") or item.get("item_id"),
                "reporter": str(item.get("created_by") or item.get("reporter") or ""),
                "assignee": str(item.get("assignee_login") or item.get("assignee") or ""),
                "delegate": str(item.get("delegate_login") or ""),
            })
            if isinstance(item.get("repos"), list):
                payload["repos"] = item["repos"]
            raw_id = payload["item_id"]
            if type(raw_id) is int:
                assigned_ids.add(raw_id)
            try:
                row = self._queue_item(payload, cfg, from_poll=True)
                assigned_ids.add(row["item_id"])
            except ValueError as exc:
                self._report_dispatch_error("item.poll", exc)

        for row in self.store.latest_item_dispatches():
            if row["item_id"] in assigned_ids:
                continue
            brief = json.loads(row["brief_json"])
            if brief.get("auto_assigned") and not brief.get("assignment_ended"):
                brief["assignment_ended"] = True
                state = "archived" if row["state"] == "queued" else row["state"]
                self.store.update_dispatch(
                    row["id"], state=state, brief_json=json.dumps(brief, ensure_ascii=False),
                )

    def _queue_due_playbooks(self, now: float) -> None:
        for book in self.manifest.get("playbooks") or []:
            if not isinstance(book, dict) or not _parse_bool(book.get("enabled")):
                continue
            try:
                self._queue_playbook(book, now)
            except (TypeError, ValueError) as exc:
                self._report_dispatch_error("playbook.config", exc)

    def _queue_playbook(self, book: dict[str, Any], now: float) -> None:
        name = str(book.get("id") or "")
        if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_-]{0,63}", name):
            raise ValueError("Playbook id must use letters, digits, underscores, or hyphens")
        key = f"playbook:{name}"
        previous = self.store.latest_dispatch(key)
        interval = max(1, int(book.get("interval_s", 3600)))
        if previous:
            started = datetime.datetime.fromisoformat(previous["started_at"] or previous["created_at"])
            if previous["state"] not in _TERMINAL_STATES or now - started.timestamp() < interval:
                return
        url = str(book.get("playbook_url") or "")
        token_env = str(book.get("playbook_token_env") or "")
        if token_env and not re.fullmatch(r"[A-Za-z_][A-Za-z0-9_]*", token_env):
            raise ValueError("playbook_token_env must be an environment variable name")
        level = AutonomyLevel(book.get("autonomy_level") or AutonomyLevel.L0_OBSERVE.value)
        if level == AutonomyLevel.BLOCKED:
            raise ValueError("Playbook blocked by Mothowl safety guard")
        brief = {
            "ref": f"PB-{name}", "source_kind": "playbook", "stage": "playbook",
            "title": sanitize_runner_text(str(book.get("title") or name), 300),
            "target": sanitize_runner_text(str(book.get("target") or "fleet"), 300),
            "autonomy_level": level.value, "playbook_url": validate_https_or_local_url(url) if url else "",
            "playbook_token_env": token_env, "prompt": sanitize_runner_text(str(book.get("prompt") or ""), 8000),
        }
        self.store.enqueue_dispatch(key, "playbook", brief)

    def _report_dispatch_error(self, source: str, exc: Exception) -> None:
        self.store.record_event(
            source, "runner", sanitize_runner_text(str(exc), 240), status="warning",
        )

    def _register_existing_patrol_sessions(self, cfg: RunnerSettings) -> None:
        for task in self.store.untracked_patrol_sessions():
            brief = {**task, "source_kind": "patrol"}
            row = self.store.enqueue_dispatch(task["ref"], "patrol", brief, task_id=task["id"])
            workspace = task["workspace_id"] or cfg.workspace
            sid = task["session_id"]
            meta = json.loads(self.store.get_meta(f"session_meta:{sid}", "{}"))
            self.store.update_dispatch(
                row["id"], state="running", workspace_id=workspace, session_id=sid,
                session_url=session_url(cfg.benchyard_url, workspace, sid),
                agent=meta.get("agent", ""), model=meta.get("model", ""),
                started_at=task["dispatched_at"] or task["created_at"],
            )

    def _mark_runtime_exhausted(self, agent: str) -> None:
        norm = str(agent or "").strip().lower()
        if not norm:
            return
        self._runtime_exhausted_until[norm] = time.monotonic() + _RUNTIME_EXHAUSTED_TTL_S
        self._exhausted_agents.add(norm)
        if "cursor" in self._exhausted_agents and "codex" in (self._signed_in_agents - self._exhausted_agents):
            self._preferred_agent = "codex"

    def _refresh_capacity(
        self, workspace: str, client: BenchyardMCPClient, *, force: bool = False,
    ) -> None:
        now_mono = time.monotonic()
        if not force and self._last_probe_mono is not None and now_mono - self._last_probe_mono < 30.0:
            return
        probe_fn = getattr(client, "probe_capacity", None)
        if not callable(probe_fn):
            return
        probe = probe_fn(workspace)
        self._last_probe_mono = now_mono
        self._workspace_online = bool(probe.get("online", True))
        self._signed_in_agents = set(probe.get("signed_in") or [])
        healthy_quota = set(probe.get("healthy_quota") or ())
        for agent in list(self._runtime_exhausted_until):
            if agent in healthy_quota or self._runtime_exhausted_until[agent] <= now_mono:
                self._runtime_exhausted_until.pop(agent, None)
        self._exhausted_agents = set(probe.get("exhausted") or ()) | set(self._runtime_exhausted_until)
        preferred = str(probe.get("preferred_agent") or "")
        if (
            not preferred
            and "cursor" in self._exhausted_agents
            and "codex" in (self._signed_in_agents - self._exhausted_agents)
        ):
            preferred = "codex"
        self._preferred_agent = preferred

    def _sync_sessions(self, cfg: RunnerSettings, client: BenchyardMCPClient, now: float) -> None:
        by_workspace: dict[str, dict[str, dict[str, Any]]] = {}
        for row in self.store.list_dispatches():
            if row["session_id"]:
                by_workspace.setdefault(row["workspace_id"], {})[row["session_id"]] = row
        if by_workspace:
            self._refresh_capacity(cfg.workspace, client)
        for workspace, tracked in by_workspace.items():
            try:
                sessions = client.list_sessions(workspace, set(tracked))
            except Exception as exc:
                self._report_dispatch_error("sessions.list", exc)
                continue
            for sid, listing in sessions.items():
                try:
                    self._sync_session(cfg, client, tracked[sid], listing, now)
                except Exception as exc:
                    self._report_dispatch_error("session.sync", exc)

    def _queue_quota_retry(
        self, client: BenchyardMCPClient, row: dict[str, Any], agent: str, *, archived: bool = False,
    ) -> None:
        if not archived:
            client.archive_session(row["workspace_id"], row["session_id"])
        replacement, model = self._fallback_agent(agent)
        self.store.update_dispatch(
            row["id"], state="queued", session_id="", session_url="", workspace_id="",
            waiting_kind="", waiting_prompt="", idle_since=None, agent=replacement,
            model=model, fallback_used=1,
        )

    def _sync_session(
        self, cfg: RunnerSettings, client: BenchyardMCPClient, row: dict[str, Any],
        listing: dict[str, Any], now: float,
    ) -> None:
        raw_state = str(listing.get("state") or "").lower()
        state = "archived" if listing.get("archived") else _SESSION_STATES.get(raw_state, row["state"])
        workspace, sid = row["workspace_id"], row["session_id"]
        url = session_url(cfg.benchyard_url, workspace, sid, listing.get("url")) if listing.get("url") else (
            row["session_url"] or session_url(cfg.benchyard_url, workspace, sid)
        )
        error = str(
            listing.get("error") or listing.get("last_error") or listing.get("error_message")
            or listing.get("error_code") or ""
        )
        idle_since = (now if row["idle_since"] is None else row["idle_since"]) if state in _QUIET_STATES else None
        if state in {"running", "awaiting_approval"}:
            self._checked_quiet_sessions.discard(sid)
        quota_error = (
            (bool(listing.get("limited")) or bool(_QUOTA_ERR_RE.search(error)))
            and state in _QUIET_STATES | {"archived"}
        )
        if not quota_error and state in _QUIET_STATES and sid not in self._checked_quiet_sessions:
            ready = (
                raw_state in {"error", "failed", "stopped"}
                or cfg.auto_archive_after_s <= 5
                or (idle_since is not None and now - idle_since >= 5.0)
            )
            if ready:
                self._checked_quiet_sessions.add(sid)
                read_fn = getattr(client, "read_session", None)
                transcript = read_fn(workspace, sid, messages=6) if callable(read_fn) else None
                if isinstance(transcript, dict) and isinstance(transcript.get("messages"), list):
                    msgs = [m for m in transcript["messages"] if isinstance(m, dict)]
                    for msg in msgs:
                        if str(msg.get("role") or "") == "assistant":
                            text = str(msg.get("text") or "")
                            if _QUOTA_ERR_RE.search(text):
                                quota_error = True
                                error = text
                                break
                    if (
                        not quota_error
                        and any(str(m.get("role") or "") == "user" for m in msgs)
                        and str(msgs[-1].get("role") or "") == "user"
                    ):
                        self._refresh_capacity(cfg.workspace or workspace, client, force=True)
                        quota_error = True
                        if not error:
                            cur_label = str(listing.get("agent") or row["agent"] or "agent")
                            error = f"{cur_label} turn ended without an assistant response"
        if quota_error:
            cur_agent = str(listing.get("agent") or row["agent"] or "").lower()
            if cur_agent:
                self._mark_runtime_exhausted(cur_agent)
            if not row["fallback_used"]:
                self._checked_quiet_sessions.discard(sid)
                self._queue_quota_retry(
                    client, row, cur_agent or row["agent"], archived=state == "archived",
                )
                return
            if state == "archived":
                state = "failed"

        waiting_kind = ""
        waiting_prompt = ""
        if state == "awaiting_approval":
            waiting_kind = str(listing.get("waiting_kind") or ("question" if raw_state == "needs_input" else "approval"))
            if waiting_kind not in {"question", "permission", "plan", "approval"}:
                waiting_kind = "approval"
            waiting_prompt = sanitize_runner_text(str(listing.get("waiting_prompt") or ""))
            if not waiting_prompt:
                waiting_prompt = "Open Benchyard to respond to this session."
        updated = self.store.update_dispatch(
            row["id"], state=state, session_url=url, waiting_kind=waiting_kind,
            waiting_prompt=waiting_prompt, idle_since=idle_since,
            last_error=sanitize_runner_text(error, 240),
        )
        if idle_since is not None and now - idle_since >= cfg.auto_archive_after_s:
            client.archive_session(workspace, sid)
            state = "failed" if quota_error or raw_state in {"failed", "error"} else "archived"
            updated = self.store.update_dispatch(row["id"], state=state)
        if updated["task_id"]:
            task = self.store.get_task(updated["task_id"])
            if task and task["runner_status"] not in {"done", "archived"}:
                patrol_state = {
                    "awaiting_approval": "blocked", "stopped": "idle", "archived": "idle",
                }.get(state, state)
                if task["runner_status"] != patrol_state:
                    self.store.update_task(task["id"], runner_status=patrol_state)

    def _fallback_agent(self, agent: str) -> tuple[str, str]:
        cursor_exhausted = (
            "cursor" in self._exhausted_agents
            or self._preferred_agent == "codex"
            or (
                bool(self._signed_in_agents)
                and "cursor" not in self._signed_in_agents
                and "codex" in self._signed_in_agents
            )
        )
        if agent == "antigravity":
            return ("codex", "") if cursor_exhausted else ("cursor", _DEFAULT_CURSOR_MODEL)
        if agent == "cursor":
            return "codex", ""
        if agent == "codex":
            return "cursor", _DEFAULT_CURSOR_MODEL
        return ("codex", "") if cursor_exhausted else ("cursor", _DEFAULT_CURSOR_MODEL)

    def _start_one(
        self, cfg: RunnerSettings, client: BenchyardMCPClient, row: dict[str, Any],
    ) -> bool:
        """Start one queued dispatch; return True when re-queued due to transient pressure."""
        if row["task_id"]:
            task = self.store.get_task(row["task_id"])
            if not task or task["runner_status"] in {"done", "archived"}:
                self.store.update_dispatch(row["id"], state="archived")
                return False
        brief = json.loads(row["brief_json"])
        if row["source_kind"] == "item" and cfg.acahti_url:
            brief["acahti_url"] = cfg.acahti_url
        agent, model = select_model(brief, cfg)
        if row["fallback_used"]:
            agent, model = row["agent"], row["model"]
        elif agent == "antigravity" and (
            (self._signed_in_agents and "antigravity" not in self._signed_in_agents)
            or "antigravity" in self._exhausted_agents
        ):
            agent, model = self._fallback_agent("antigravity")
        elif (
            agent == "cursor"
            and (
                self._preferred_agent == "codex"
                or (
                    "cursor" in self._exhausted_agents
                    and "codex" in (self._signed_in_agents - self._exhausted_agents)
                )
            )
        ):
            agent, model = "codex", ""

        self.store.update_dispatch(
            row["id"], started_at=datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"),
            agent=agent, model=model,
        )

        def try_start(use_agent: str, use_model: str) -> dict[str, str]:
            return client.start_session(brief, cfg, agent=use_agent, model=use_model)

        started: dict[str, str] | None = None
        attempts = [(agent, model)]
        if not row["fallback_used"]:
            chain_agent = agent
            for _ in range(3):
                nxt_agent, nxt_model = self._fallback_agent(chain_agent)
                attempts.append((nxt_agent, nxt_model))
                chain_agent = nxt_agent
        seen_attempts: set[tuple[str, str]] = set()
        last_exc: Exception | None = None
        fallback_marked = bool(row["fallback_used"])
        for use_agent, use_model in attempts:
            key = (use_agent, use_model)
            if key in seen_attempts:
                continue
            seen_attempts.add(key)
            try:
                started = try_start(use_agent, use_model)
                agent, model = use_agent, use_model
                break
            except Exception as exc:
                last_exc = exc
                msg = str(exc)
                if _QUOTA_ERR_RE.search(msg) or _AGENT_UNAVAILABLE_RE.search(msg):
                    self._mark_runtime_exhausted(use_agent)
                    fb_agent, fb_model = self._fallback_agent(use_agent)
                    self.store.update_dispatch(
                        row["id"], agent=fb_agent, model=fb_model, fallback_used=1,
                    )
                    fallback_marked = True
                    agent, model = fb_agent, fb_model
                    continue
                if _TRANSIENT_ERR_RE.search(msg) or (
                    fallback_marked
                    and (_TRANSIENT_PRESSURE_RE.search(msg) or _QUOTA_ERR_RE.search(msg))
                ):
                    self.store.update_dispatch(
                        row["id"], state="queued", session_id="", session_url="", workspace_id="",
                        waiting_kind="", waiting_prompt="", idle_since=None,
                        last_error=sanitize_runner_text(msg, 240),
                    )
                    if row["task_id"]:
                        self.store.update_task(row["task_id"], runner_status="queued", session_id="", last_error="")
                    return True
                break

        if not started:
            error = sanitize_runner_text(str(last_exc or "start failed"), 240)
            self.store.update_dispatch(row["id"], state="failed", last_error=error)
            if row["task_id"]:
                self.store.update_task(row["task_id"], runner_status="open", session_id="", last_error=error)
            return False

        self.store.update_dispatch(
            row["id"], **started, state="running", last_error="", idle_since=None,
        )
        if row["task_id"]:
            task = self.store.get_task(row["task_id"])
            if task and task["runner_status"] not in {"done", "archived"}:
                self.store.update_task(
                    row["task_id"], stage="ops", runner_backend="benchyard_mcp", runner_status="running",
                    workspace_id=started["workspace_id"], session_id=started["session_id"],
                    session_title=format_session_title(brief), last_error="",
                )
        return False

    def _start_queued(self, cfg: RunnerSettings, client: BenchyardMCPClient) -> None:
        while True:
            if time.monotonic() < self._backoff_until:
                return
            self._refresh_capacity(cfg.workspace, client)
            if not self._workspace_online:
                self._pressure_reason = "workspace_offline"
                return
            self._pressure_reason = ""
            queued = [
                row for row in self.store.list_dispatches()
                if row["state"] == "queued"
            ]
            if not queued:
                return
            queued.sort(key=lambda row: _LANE_ORDER.get(str(row["source_kind"]), 9))
            batch = queued[: self._wave_size]
            pressure = False
            with concurrent.futures.ThreadPoolExecutor(max_workers=min(24, len(batch))) as pool:
                futures = [pool.submit(self._start_one, cfg, client, row) for row in batch]
                for future in futures:
                    if future.result():
                        pressure = True
            remaining = [row for row in self.store.list_dispatches() if row["state"] == "queued"]
            if pressure:
                self._backoff_s = min(60.0, self._backoff_s * 2 if self._backoff_s else 10.0)
                self._backoff_until = time.monotonic() + self._backoff_s
                self._wave_size = max(2, min(len(batch), self._wave_size) // 2)
                self._pressure_reason = "rate_limited"
                return
            if self._backoff_s:
                self._backoff_s = 0.0
                self._backoff_until = 0.0
            self._wave_size = min(64, max(16, self._wave_size * 2))
            if not remaining:
                return

    def dispatch_cycle(self) -> None:
        cfg = self.settings()
        if not cfg.configured():
            return
        with self._dispatch_lock:
            client = self._direct_client(cfg)
            if client is None:
                return
            now = time.time()
            self._register_existing_patrol_sessions(cfg)
            self._sync_sessions(cfg, client, now)
            self._queue_due_playbooks(now)
            try:
                self._poll_items(cfg)
            except Exception as exc:
                self._report_dispatch_error("items.poll", exc)
            self._start_queued(cfg, client)

    def start_queued(self) -> None:
        cfg = self.settings()
        if cfg.configured():
            with self._dispatch_lock:
                client = self._direct_client(cfg)
                if client:
                    self._start_queued(cfg, client)

    @staticmethod
    def _public(row: dict[str, Any], fields: tuple[str, ...]) -> dict[str, Any]:
        return {key: row[key] for key in fields}

    def _attention(self, rows: list[dict[str, Any]]) -> dict[str, Any]:
        waiting = [self._public(row, _ATTENTION_FIELDS) for row in rows if row["state"] == "awaiting_approval"]
        running = [row for row in rows if row["state"] == "running"]
        queued = sum(row["state"] == "queued" for row in rows)
        items_running = sum(row["source_kind"] == "item" for row in running)
        backpressure = time.monotonic() < self._backoff_until or not self._workspace_online
        return {
            "needs_human_count": len(waiting), "attention_items": waiting,
            "running_count": len(running), "queued_count": queued,
            "active_count": len(running),
            "concurrency_mode": "adaptive",
            "items_max_concurrent": 0,
            "ops_max_concurrent": 0,
            "adaptive": {
                "mode": "adaptive",
                "wave_size": self._wave_size,
                "backpressure": backpressure,
                "reason": self._pressure_reason,
                "preferred_agent": self._preferred_agent,
                "workspace_online": self._workspace_online,
            },
            "items_running": items_running,
            "ops_running": len(running) - items_running,
        }

    def attention(self) -> dict[str, Any]:
        return self._attention(self.store.list_dispatches())

    def list_agents(self, *, limit: int = 40) -> dict[str, Any]:
        cfg = self.settings()
        rows = self.store.list_dispatches(recent=max(1, min(50, limit)))
        return {
            **self._attention(rows),
            "configured": cfg.configured(),
            "dispatches": [self._public(row, _DISPATCH_FIELDS) for row in rows],
        }

    def item_runs(self) -> dict[str, Any]:
        return {
            "runs": {
                str(row["item_id"]): self._public(row, _ITEM_RUN_FIELDS)
                for row in self.store.latest_item_dispatches()
            },
        }
