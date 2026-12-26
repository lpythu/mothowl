"""Direct benchyard-cn MCP runner client and Acahti Work Runner bridge.

Follows the exact execution-plane reuse pattern established in Acahti's item runner:
Mothowl reuses benchyard-cn's persistent workspaces, coding agents, schedules,
sessions_start/read/changes/message(steer=true)/archive over POST /api/mcp,
or delegates via an Acahti instance that already holds a Benchyard runner token.
"""

import json
import os
import re
import urllib.error
import urllib.parse
import urllib.request
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from mothowl.fingerprint import redact_secrets
from mothowl.guard import AutonomyLevel, classify_action
from mothowl.store import LifecycleStore
from mothowl.taxonomy import bug_environment, resolve_target_route

_TOKEN_SCRUB_RE = re.compile(
    r"\b(bya_[A-Za-z0-9_-]+|nap_[A-Za-z0-9_-]+|gh[pousr]_[A-Za-z0-9_]+|"
    r"github_pat_[A-Za-z0-9_]+|glpat-[A-Za-z0-9_-]+|sk-[A-Za-z0-9_-]{16,}|"
    r"xox[baprs]-[A-Za-z0-9-]+|eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{10,})\b"
)


def validate_https_or_local_url(raw: str) -> str:
    """Validate an HTTPS URL (allowing plain HTTP strictly on loopback hosts)."""
    trimmed = raw.strip().rstrip("/")
    if not trimmed:
        raise ValueError("URL is required")
    parsed = urllib.parse.urlparse(trimmed)
    if not parsed.hostname or parsed.username is not None or parsed.password is not None:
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


_QUOTA_ERR_RE = re.compile(
    r"(?:Upgrade your plan to continue|Add a payment method to continue|usage limit|rate limit exceeded|quota exceeded)",
    re.IGNORECASE,
)


def select_model_tier(task: dict[str, Any], settings: "RunnerSettings | None" = None) -> dict[str, str]:
    """Select cost-optimal model pool and review gate based on task category and priority."""
    if settings and (settings.agent or settings.model):
        return {
            "tier": "pinned",
            "recommended_agent": settings.agent or "auto",
            "recommended_model": settings.model,
            "review_gate": "ci_green",
        }
    cat = str(task.get("category") or "").lower()
    prio = str(task.get("priority") or "P2").upper()
    hygiene_cats = {
        "policy-bundle",
        "dockerfile-base",
        "frontend-i18n",
        "log-volume",
        "tls",
        "dependency-skew",
        "branch-hygiene",
    }
    if cat in hygiene_cats and prio != "P1":
        return {
            "tier": "cursor_free_pool",
            "recommended_agent": "cursor",
            "recommended_model": "composer-2.5",
            "review_gate": "ci_green",
        }
    return {
        "tier": "reasoning_with_codex_review",
        "recommended_agent": "codex",
        "recommended_model": "",
        "review_gate": "cross_vendor_codex_review",
    }


def build_task_prompt(
    task: dict[str, Any],
    project_root: str = "",
    settings: "RunnerSettings | None" = None,
) -> str:
    """Build a self-contained L0-L3 guarded brief for a benchyard-cn coding session."""
    ref = str(task.get("ref") or f"MO-{task.get('id', 0)}")
    level = str(task.get("autonomy_level") or "L2_GITOPS_PR")
    stage = str(task.get("stage") or "ops")
    category = str(task.get("category") or "")
    target = str(task.get("target") or "")
    detail = str(task.get("detail") or "")
    tier = select_model_tier(task, settings)
    evidence = json.dumps(task.get("evidence") or {}, indent=2, ensure_ascii=False)
    if len(evidence) > 2500:
        evidence = evidence[:2500] + "\n... (truncated)"
    root_hint = project_root or "~/workspace"
    review_line = (
        "6. Request an independent cross-vendor Codex review before opening/readying the PR."
        if tier["review_gate"] == "cross_vendor_codex_review"
        else "6. Bundle all findings for this repo into a single aggregated PR (max 1 open optimization PR per repo)."
    )
    return (
        f"Handle Mothowl (/motou/) task {ref} in this Benchyard workspace.\n\n"
        f"- Task: {ref} ({stage} / {category})\n"
        f"- Priority: {task.get('priority', 'P2')}\n"
        f"- Autonomy level: {level}\n"
        f"- Recommended model tier: {tier['tier']} ({tier['recommended_agent']})\n"
        f"- Target: {target}\n"
        f"- Title: {task.get('title', '')}\n"
        f"- Detail: {detail}\n\n"
        f"### Evidence Snapshot\n```json\n{evidence}\n```\n\n"
        f"### Execution Guardrails\n"
        f"1. Start with read-only diagnostics (L0_OBSERVE) and confirm root cause before editing.\n"
        f"2. For code, config, TLS, or drift fixes (L2_GITOPS_PR), work strictly in an isolated "
        f"`git worktree` under `$HOME/wt/{ref}` inside `{root_hint}` and open a PR after tests pass.\n"
        f"3. Before any production mutation, release tag, quota/weight change, or destructive cleanup "
        f"(L3_HUMAN_APPROVAL), call `ask_person` for explicit mobile approval.\n"
        f"4. Never run raw SQL writes against production DBs, manual SSH deploys, or commit secrets.\n"
        f"5. Stop any temporary servers or background processes before finishing, and return a concise summary.\n"
        f"{review_line}"
    )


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


@dataclass
class RunnerSettings:
    mode: str = "auto"  # auto | benchyard_mcp | acahti_delegate
    benchyard_url: str = ""
    benchyard_token_env: str = "MOTHOWL_RUNNER_TOKEN"
    benchyard_token: str = ""
    workspace: str = ""
    folder: str = "mothowl"
    agent: str = ""
    model: str = ""
    effort: str = ""
    project_root: str = ""
    max_concurrent: int = 3
    acahti_url: str = ""
    acahti_token_env: str = "ACAHTI_TOKEN"
    acahti_token: str = ""
    acahti_project: str = "platform"

    def to_public_dict(self) -> dict[str, Any]:
        return {
            "mode": self.mode,
            "benchyard_url": self.benchyard_url,
            "benchyard_token_env": self.benchyard_token_env,
            "has_benchyard_token": bool(self.benchyard_token),
            "workspace": self.workspace,
            "folder": self.folder,
            "agent": self.agent,
            "model": self.model,
            "effort": self.effort,
            "project_root": self.project_root,
            "max_concurrent": self.max_concurrent,
            "acahti_url": self.acahti_url,
            "acahti_token_env": self.acahti_token_env,
            "has_acahti_token": bool(self.acahti_token),
            "acahti_project": self.acahti_project,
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

    by_tok_env = str(pick("benchyard_token_env", by_cfg, by_cfg.get("token_env") or "MOTHOWL_RUNNER_TOKEN"))
    by_tok = str(saved.get("token") or os.environ.get(by_tok_env, "")).strip()

    ac_tok_env = str(pick("acahti_token_env", ac_cfg, ac_cfg.get("token_env") or "ACAHTI_TOKEN"))
    ac_url = str(
        pick("acahti_url", ac_cfg, os.environ.get(str(ac_cfg.get("url_env") or "ACAHTI_ROOT_URL"), ""))
    ).strip().rstrip("/")
    ac_tok = str(saved.get("acahti_token") or os.environ.get(ac_tok_env, "")).strip()

    raw_max = pick("max_concurrent", by_cfg, 3)
    try:
        max_conc = max(1, min(20, int(raw_max)))
    except (TypeError, ValueError):
        max_conc = 3

    return RunnerSettings(
        mode=str(pick("mode", by_cfg, "auto")).strip().lower() or "auto",
        benchyard_url=str(pick("benchyard_url", by_cfg, "")).strip().rstrip("/"),
        benchyard_token_env=by_tok_env,
        benchyard_token=by_tok,
        workspace=str(pick("workspace", by_cfg, "")).strip(),
        folder=str(pick("folder", by_cfg, "mothowl")).strip() or "mothowl",
        agent=str(pick("agent", by_cfg, "")).strip(),
        model=str(pick("model", by_cfg, "")).strip(),
        effort=str(pick("effort", by_cfg, "")).strip(),
        project_root=str(pick("project_root", by_cfg, manifest.get("workspace_root") or "")).strip(),
        max_concurrent=max_conc,
        acahti_url=ac_url,
        acahti_token_env=ac_tok_env,
        acahti_token=ac_tok,
        acahti_project=str(pick("acahti_project", by_cfg, ac_cfg.get("project") or "platform")).strip() or "platform",
    )


def save_runner_overrides(path: str | Path, updates: dict[str, Any]) -> None:
    """Persist runner settings to a mode-0600 JSON file without dropping existing tokens."""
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

    if "benchyard_url" in updates and str(updates["benchyard_url"]).strip():
        current["benchyard_url"] = validate_https_or_local_url(str(updates["benchyard_url"]))
    elif "benchyard_url" in updates and str(updates["benchyard_url"]).strip() == "":
        current["benchyard_url"] = ""

    for key in (
        "mode",
        "benchyard_token_env",
        "workspace",
        "folder",
        "agent",
        "model",
        "effort",
        "project_root",
        "acahti_project",
    ):
        if key in updates and updates[key] is not None:
            current[key] = str(updates[key]).strip()

    if "max_concurrent" in updates and updates["max_concurrent"] not in (None, ""):
        current["max_concurrent"] = max(1, min(20, int(updates["max_concurrent"])))

    if "token" in updates and str(updates["token"]).strip():
        current["token"] = str(updates["token"]).strip()
    if updates.get("clear_token"):
        current.pop("token", None)

    raw = json.dumps(current, indent=2, ensure_ascii=False) + "\n"
    cfg_file.write_text(raw, encoding="utf-8")
    os.chmod(cfg_file, 0o600)


class BenchyardMCPClient:
    """Streamable HTTP client for benchyard-cn's /api/mcp endpoint."""

    def __init__(self, base_url: str, token: str, timeout_s: float = 20.0) -> None:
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
                "User-Agent": "mothowl-runner/0.3",
            },
        )
        try:
            with urllib.request.urlopen(req, timeout=self.timeout_s) as resp:
                ctype = resp.headers.get("Content-Type", "")
                raw = resp.read(2 << 20).decode("utf-8", errors="replace")
        except urllib.error.HTTPError as exc:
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

    def list_schedules(self) -> list[dict[str, Any]]:
        data = self.call_tool("schedules_list", {})
        return data if isinstance(data, list) else (data.get("schedules") or [])

    def trigger_schedule(self, schedule_id: str) -> Any:
        return self.call_tool("schedules_run", {"id": schedule_id})

    def start_session(self, task: dict[str, Any], settings: RunnerSettings) -> dict[str, str]:
        title = format_session_title(task)
        prompt = build_task_prompt(task, settings.project_root, settings=settings)
        tier = select_model_tier(task, settings)
        args: dict[str, Any] = {
            "workspace": settings.workspace,
            "title": title,
            "prompt": prompt,
            "permission_mode": "auto",
            "start": True,
        }
        if settings.agent:
            args["agent"] = settings.agent
        elif tier["recommended_agent"] in ("cursor", "codex"):
            args["agent"] = tier["recommended_agent"]
        if settings.model:
            args["model"] = settings.model
        elif tier["recommended_model"]:
            args["model"] = tier["recommended_model"]
        if settings.effort:
            args["effort"] = settings.effort
        started = self.call_tool("sessions_start", args)
        if not isinstance(started, dict) or not started.get("session_id"):
            raise RuntimeError(f"Unexpected sessions_start payload: {started}")
        ws_id = str(started.get("workspace_id") or settings.workspace)
        sid = str(started["session_id"])
        # Best-effort folder grouping matching Acahti's organizeSessionInProjectFolder.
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
            "session_title": str(started.get("title") or title),
        }

    def sync_session(self, workspace_id: str, session_id: str, search_word: str = "") -> dict[str, Any]:
        status = ""
        list_args: dict[str, Any] = {"workspace": workspace_id, "limit": 50}
        if search_word:
            list_args["word"] = search_word
        try:
            listed = self.call_tool("sessions_list", list_args)
            sessions = listed.get("sessions") if isinstance(listed, dict) else listed
            for s in sessions or []:
                if isinstance(s, dict) and str(s.get("id")) == session_id:
                    status = str(s.get("state") or "")
                    break
        except Exception:
            pass

        messages: list[dict[str, Any]] = []
        try:
            read_res = self.call_tool("sessions_read", {"workspace": workspace_id, "session": session_id})
            raw_msgs = read_res.get("messages") if isinstance(read_res, dict) else []
            for m in (raw_msgs or [])[-20:]:
                if not isinstance(m, dict):
                    continue
                txt = sanitize_runner_text(str(m.get("text") or ""), 2000)
                if not txt:
                    continue
                messages.append(
                    {
                        "seq": int(m.get("seq", 0)),
                        "role": str(m.get("role") or "assistant"),
                        "text": txt,
                        "at": str(m.get("at") or ""),
                    }
                )
        except Exception:
            pass

        changes: list[dict[str, Any]] = []
        try:
            ch_res = self.call_tool("sessions_changes", {"workspace": workspace_id, "session": session_id})
            raw_files = ch_res.get("files") if isinstance(ch_res, dict) else []
            if isinstance(raw_files, list):
                changes = raw_files[:50]
        except Exception:
            pass

        return {"state": status, "messages": messages, "changes": changes}

    def wake_session(self, workspace_id: str, session_id: str, prompt: str) -> Any:
        try:
            self.call_tool(
                "sessions_archive",
                {"workspace": workspace_id, "sessions": [session_id], "archived": False},
            )
        except Exception:
            pass
        return self.call_tool(
            "sessions_message",
            {
                "workspace": workspace_id,
                "session": session_id,
                "text": prompt,
                "steer": True,
                "start": True,
            },
        )

    def archive_session(self, workspace_id: str, session_id: str) -> None:
        self.call_tool(
            "sessions_archive",
            {"workspace": workspace_id, "sessions": [session_id], "archived": True},
        )


class AcahtiRunnerBridge:
    """Reuses an Acahti instance's existing Benchyard runner and Argos APIs."""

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
                "User-Agent": "mothowl-runner/0.5",
            },
        )
        try:
            with urllib.request.urlopen(req, timeout=self.timeout_s) as resp:
                ctype = str(resp.headers.get("Content-Type") or "")
                raw = resp.read(2 << 20).decode("utf-8", errors="replace")
                return (ctype, raw)
        except urllib.error.HTTPError as exc:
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

    def get_runner_status(self) -> dict[str, Any]:
        return self._request("GET", "/api/work/runner/status")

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

    def list_work_items(self, view: str = "", limit: int = 25) -> list[dict[str, Any]]:
        params: dict[str, Any] = {"page_size": limit}
        if view:
            params["view"] = view
        q = urllib.parse.urlencode(params)
        res = self._request("GET", f"/api/work/items?{q}")
        items = res.get("items") or []
        return items if isinstance(items, list) else []

    def get_work_item(self, item_id: int) -> dict[str, Any]:
        res = self._request("GET", f"/api/work/items/{int(item_id)}")
        item = res.get("item")
        return item if isinstance(item, dict) else res

    def comment_item(self, item_id: int, body: str) -> dict[str, Any]:
        return self._request("POST", f"/api/work/items/{item_id}/events", {"body": body})

    def list_team_metrics(self, window: str = "7d") -> list[dict[str, Any]]:
        q = urllib.parse.urlencode({"scope": "team", "window": window})
        res = self._request("GET", f"/api/work/metrics?{q}")
        items = res.get("metrics") or []
        return items if isinstance(items, list) else []

    def list_repos(self, limit: int = 200) -> list[dict[str, Any]]:
        """Page through Acahti /api/repos up to limit items."""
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

    def dispatch_task_item(
        self,
        task: dict[str, Any],
        project: str,
        delegate_login: str,
        *,
        environment: str = "test",
    ) -> dict[str, Any]:
        item_type = "bug" if task.get("stage") == "inspect" else "ops"
        title = f"[Mothowl {task['ref']}] {task['title']}"[:180]
        desc = build_task_prompt(task)
        payload: dict[str, Any] = {
            "project": project,
            "type": item_type,
            "title": title,
            "description": desc,
            "priority": str(task.get("priority") or "P2").lower(),
            "delegate_login": delegate_login,
            "request_key": f"mothowl:{task.get('dedup_key') or task.get('ref')}"[:190],
        }
        if item_type == "bug":
            payload["environment"] = environment if environment in ("dev", "test", "prod") else "test"
        links: list[dict[str, str]] = []
        if task.get("argos_sid"):
            links.append({"to_type": "argos", "to_key": str(task["argos_sid"])})
        ev_pipe = (task.get("evidence") or {}).get("pipeline") if isinstance(task.get("evidence"), dict) else None
        if isinstance(ev_pipe, dict) and ev_pipe.get("repo") and ev_pipe.get("number"):
            links.append({"to_type": "pipeline", "to_key": f"{ev_pipe['repo']}#{ev_pipe['number']}"})
        if links:
            payload["links"] = links
        created = self._request("POST", "/api/work/items", payload)
        item_id = int(created.get("id") or (created.get("item") or {}).get("id") or 0)
        if not item_id:
            raise RuntimeError(f"Acahti /api/work/items returned no id: {created}")
        run_info = self._request("POST", f"/api/work/items/{item_id}/run/wake", {})
        return {"item_id": item_id, "run": run_info.get("run") or {}}

    def create_governance_item(self, task: dict[str, Any], project: str, body: str) -> int:
        """Create an Acahti ops governance item (no coding wake) for metric breaches."""
        created = self._request(
            "POST",
            "/api/work/items",
            {
                "project": project,
                "type": "ops",
                "title": f"[Mothowl {task['ref']}] {task['title']}"[:180],
                "description": body,
                "priority": str(task.get("priority") or "P2").lower(),
                "request_key": f"mothowl:{task.get('dedup_key') or task.get('ref')}"[:190],
            },
        )
        item_id = int(created.get("id") or (created.get("item") or {}).get("id") or 0)
        if not item_id:
            raise RuntimeError(f"Acahti /api/work/items returned no id: {created}")
        return item_id

    def close_verified_item(self, item_id: int, comment: str) -> bool:
        """Comment and close a linked Acahti item once Mothowl auto-verifies recovery."""
        item = self.get_work_item(item_id)
        ist = str(item.get("status") or "").lower()
        if ist in ("done", "cancelled", "closed"):
            return True
        try:
            self.comment_item(item_id, comment)
        except Exception:
            pass
        patch: dict[str, Any] = {
            "revision": int(item.get("revision") or 1),
            "status": "done",
        }
        if str(item.get("type") or "").lower() == "bug":
            patch["environment"] = str(item.get("environment") or "test")
        self._request("PATCH", f"/api/work/items/{int(item_id)}", patch)
        return True

    def sync_item_run(self, item_id: int) -> dict[str, Any]:
        res = self._request("GET", f"/api/work/items/{item_id}/run")
        run = res.get("run") or {}
        msgs: list[dict[str, Any]] = []
        for m in (res.get("messages") or [])[-20:]:
            if not isinstance(m, dict):
                continue
            txt = sanitize_runner_text(str(m.get("text") or ""), 2000)
            if not txt:
                continue
            msgs.append(
                {
                    "seq": int(m.get("seq", 0)),
                    "role": str(m.get("role") or "assistant"),
                    "text": txt,
                    "at": str(m.get("at") or ""),
                }
            )
        return {"run": run, "messages": msgs}

    def wake_item_run(self, item_id: int, prompt: str) -> dict[str, Any]:
        return self._request("POST", f"/api/work/items/{item_id}/run/wake", {"prompt": prompt})


class MothowlOrchestrator:
    """Unified execution-plane facade routing across direct Benchyard MCP and Acahti Runner."""

    def __init__(
        self,
        store: LifecycleStore,
        manifest: dict[str, Any],
        runner_config_path: str | Path | None = None,
    ) -> None:
        self.store = store
        self.manifest = manifest
        self.runner_config_path = runner_config_path

    def settings(self) -> RunnerSettings:
        return load_runner_settings(self.manifest, self.runner_config_path)

    def _direct_client(self, s: RunnerSettings) -> BenchyardMCPClient | None:
        if s.benchyard_url and s.benchyard_token:
            return BenchyardMCPClient(s.benchyard_url, s.benchyard_token)
        return None

    def _acahti_bridge(self, s: RunnerSettings) -> AcahtiRunnerBridge | None:
        if s.acahti_url and s.acahti_token:
            return AcahtiRunnerBridge(s.acahti_url, s.acahti_token)
        return None

    def active_backend(self, s: RunnerSettings | None = None) -> str:
        cfg = s or self.settings()
        if cfg.mode == "benchyard_mcp":
            return "benchyard_mcp" if self._direct_client(cfg) else "unconfigured"
        if cfg.mode == "acahti_delegate":
            return "acahti_delegate" if self._acahti_bridge(cfg) else "unconfigured"
        if self._direct_client(cfg):
            return "benchyard_mcp"
        if self._acahti_bridge(cfg):
            return "acahti_delegate"
        return "unconfigured"

    def runner_status(self) -> dict[str, Any]:
        cfg = self.settings()
        backend = self.active_backend(cfg)
        info: dict[str, Any] = {
            **cfg.to_public_dict(),
            "active_backend": backend,
            "acahti_runner": {"enabled": False},
        }
        bridge = self._acahti_bridge(cfg)
        if bridge:
            try:
                info["acahti_runner"] = bridge.get_runner_status()
            except Exception as exc:
                info["acahti_runner"] = {"enabled": False, "error": sanitize_runner_text(str(exc), 180)}
        return info

    def test_connection(self) -> dict[str, Any]:
        cfg = self.settings()
        backend = self.active_backend(cfg)
        if backend == "benchyard_mcp":
            client = self._direct_client(cfg)
            assert client is not None
            ws = client.probe_workspace(cfg.workspace)
            return {"status": "ok", "backend": "benchyard_mcp", **ws}
        if backend == "acahti_delegate":
            bridge = self._acahti_bridge(cfg)
            assert bridge is not None
            st = bridge.get_runner_status()
            if not st.get("enabled"):
                return {"status": "failed", "backend": "acahti_delegate", "error": "Acahti Benchyard runner is disabled"}
            return {"status": "ok", "backend": "acahti_delegate", **st}
        return {
            "status": "failed",
            "backend": "unconfigured",
            "error": "Set MOTHOWL_RUNNER_TOKEN (or save token in Settings) or configure ACAHTI_ROOT_URL + ACAHTI_TOKEN",
        }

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

    def dispatch_task(self, task_id: int) -> dict[str, Any]:
        task = self.store.get_task(task_id)
        if task is None:
            raise KeyError(f"Task {task_id} not found")
        decision = classify_action(_action_for_task(task))
        if decision.level == AutonomyLevel.BLOCKED:
            raise PermissionError(f"Blocked by Mothowl safety guard: {decision.reason}")

        cfg = self.settings()
        backend = self.active_backend(cfg)
        if backend == "benchyard_mcp":
            client = self._direct_client(cfg)
            assert client is not None
            if not cfg.workspace:
                raise RuntimeError("Benchyard target workspace is required")
            started = client.start_session(task, cfg)
            updated = self.store.update_task(
                task_id,
                stage="ops",
                runner_backend="benchyard_mcp",
                runner_status="running",
                workspace_id=started["workspace_id"],
                session_id=started["session_id"],
                session_title=started["session_title"],
                last_error="",
            )
            assert updated is not None
            return updated

        if backend == "acahti_delegate":
            bridge = self._acahti_bridge(cfg)
            assert bridge is not None
            st = bridge.get_runner_status()
            if not st.get("enabled"):
                raise RuntimeError("Acahti Benchyard runner is not enabled on the configured instance")
            delegate_login = str(st.get("delegate_login") or "benchyard")
            known_repos = {str(r["repo"]) for r in self.store.list_repo_snapshots()}
            route = resolve_target_route(
                str(task.get("target") or ""),
                str(task.get("category") or ""),
                self.manifest,
                known_repos,
            )
            project = route["project"] or cfg.acahti_project
            enriched_task = dict(task)
            if route["repo"] and route["repo"] != task.get("target"):
                enriched_task["target"] = f"{task.get('target')} (repo: {route['repo']})"
            res = bridge.dispatch_task_item(
                enriched_task,
                project,
                delegate_login,
                environment=bug_environment(self.manifest),
            )
            run = res.get("run") or {}
            updated = self.store.update_task(
                task_id,
                stage="ops",
                runner_backend="acahti_delegate",
                runner_status=str(run.get("status") or "queued"),
                workspace_id=str(run.get("workspace_id") or ""),
                session_id=str(run.get("session_id") or ""),
                session_title=str(run.get("session_title") or format_session_title(task)),
                acahti_item_id=int(res["item_id"]),
                last_error="",
            )
            assert updated is not None
            return updated

        raise RuntimeError("No Benchyard runner configured (set MOTHOWL_RUNNER_TOKEN or Acahti runner credentials)")

    def sync_task(self, task_id: int) -> dict[str, Any]:
        task = self.store.get_task(task_id)
        if task is None:
            raise KeyError(f"Task {task_id} not found")
        cfg = self.settings()
        if task["runner_backend"] == "benchyard_mcp" and task["session_id"]:
            client = self._direct_client(cfg)
            if client:
                synced = client.sync_session(
                    task["workspace_id"] or cfg.workspace,
                    task["session_id"],
                    search_word=task["ref"],
                )
                state = synced["state"]
                next_status = task["runner_status"]
                if state == "running":
                    next_status = "running"
                elif state in ("idle", "waiting"):
                    next_status = "idle"
                elif state == "archived":
                    next_status = "archived"
                last_err = str(synced.get("state") or "")
                msgs = synced["messages"]
                combined = "\n".join(str(m.get("text") or "") for m in msgs[-3:])
                quota_note = ""
                if _QUOTA_ERR_RE.search(combined) or _QUOTA_ERR_RE.search(task["last_error"]):
                    quota_note = "Quota limit detected — fallback: switch to Cursor composer-2.5 free pool or direct codex session."
                    self.store.record_event(
                        "runner.quota_limit",
                        "ops",
                        f"{task['ref']} hit usage limit — fallback recommended",
                        status="warning",
                        meta={"task_id": task_id},
                    )
                updated = self.store.update_task(
                    task_id,
                    runner_status=next_status,
                    last_error=quota_note or task["last_error"],
                    messages=msgs,
                    changes=synced["changes"],
                )
                return updated or task
        if task["runner_backend"] == "acahti_delegate" and task["acahti_item_id"]:
            bridge = self._acahti_bridge(cfg)
            if bridge:
                synced = bridge.sync_item_run(int(task["acahti_item_id"]))
                run = synced.get("run") or {}
                raw_err = str(run.get("last_error") or "")
                msgs = synced["messages"]
                combined = raw_err + "\n" + "\n".join(str(m.get("text") or "") for m in msgs[-3:])
                if _QUOTA_ERR_RE.search(combined):
                    raw_err = (raw_err + " | " if raw_err else "") + (
                        "Quota limit detected — fallback: Cursor composer-2.5 free pool or direct codex session."
                    )
                    self.store.record_event(
                        "runner.quota_limit",
                        "ops",
                        f"{task['ref']} hit usage limit — fallback recommended",
                        status="warning",
                        meta={"task_id": task_id},
                    )
                updated = self.store.update_task(
                    task_id,
                    runner_status=str(run.get("status") or task["runner_status"]),
                    session_id=str(run.get("session_id") or task["session_id"]),
                    session_title=str(run.get("session_title") or task["session_title"]),
                    workspace_id=str(run.get("workspace_id") or task["workspace_id"]),
                    last_error=raw_err,
                    messages=msgs,
                )
                try:
                    item_info = bridge.get_work_item(int(task["acahti_item_id"]))
                    ist = str(item_info.get("status") or "").lower()
                    blk = str(item_info.get("blocked_reason") or "").strip()
                    if ist in ("done", "closed", "cancelled", "verified"):
                        resolved = self.store.auto_resolve_tasks(
                            [task["dedup_key"]],
                            verified_by="acahti_item_done",
                            summary=f"Acahti I-{task['acahti_item_id']} marked {ist}",
                            evidence={"item_id": task["acahti_item_id"], "status": ist},
                        )
                        if resolved:
                            return resolved[0]
                    elif blk:
                        updated = self.store.update_task(
                            task_id,
                            runner_status="blocked",
                            last_error=sanitize_runner_text(blk, 260),
                        )
                    elif ist == "verifying":
                        updated = self.store.update_task(task_id, runner_status="idle")
                except Exception:
                    pass
                return updated or task
        return task

    def close_linked_acahti_items(self, resolved_tasks: list[dict[str, Any]]) -> int:
        """Close linked Acahti items after Mothowl verifies recovery (bilateral closure)."""
        if not resolved_tasks:
            return 0
        bridge = self._acahti_bridge(self.settings())
        if bridge is None:
            return 0
        closed = 0
        for task in resolved_tasks:
            iid = task.get("acahti_item_id")
            if iid is None:
                continue
            res = task.get("resolution") or {}
            if res.get("verified_by") == "acahti_item_done":
                continue
            comment = (
                f"Mothowl auto-verified {task.get('ref')} "
                f"({res.get('verified_by') or 'verified'}): {res.get('summary') or 'recovered'}"
            )
            try:
                if bridge.close_verified_item(int(iid), comment):
                    closed += 1
            except Exception:
                continue
        return closed

    def sync_active_tasks(self, limit: int = 20) -> list[dict[str, Any]]:
        """Sync all active dispatched sessions/items so statuses & closures stay fresh."""
        synced: list[dict[str, Any]] = []
        active_statuses = {"queued", "running", "healing", "idle", "blocked"}
        for task in self.store.list_tasks(limit=120):
            if len(synced) >= limit:
                break
            if task.get("runner_status") not in active_statuses:
                continue
            if not (task.get("session_id") or task.get("acahti_item_id") is not None):
                continue
            try:
                synced.append(self.sync_task(int(task["id"])))
            except Exception:
                continue
        return synced

    def wake_task(self, task_id: int, prompt: str) -> dict[str, Any]:
        task = self.store.get_task(task_id)
        if task is None:
            raise KeyError(f"Task {task_id} not found")
        clean_prompt = prompt.strip()
        if not clean_prompt:
            raise ValueError("Follow-up prompt cannot be empty")
        cfg = self.settings()
        if task["runner_backend"] == "benchyard_mcp" and task["session_id"]:
            client = self._direct_client(cfg)
            if not client:
                raise RuntimeError("Direct Benchyard MCP token missing")
            client.wake_session(task["workspace_id"] or cfg.workspace, task["session_id"], clean_prompt)
            updated = self.store.update_task(task_id, runner_status="running", last_error="")
            assert updated is not None
            return updated
        if task["runner_backend"] == "acahti_delegate" and task["acahti_item_id"]:
            bridge = self._acahti_bridge(cfg)
            if not bridge:
                raise RuntimeError("Acahti bridge credentials missing")
            res = bridge.wake_item_run(int(task["acahti_item_id"]), clean_prompt)
            run = res.get("run") or {}
            updated = self.store.update_task(
                task_id,
                runner_status=str(run.get("status") or "queued"),
                last_error="",
            )
            assert updated is not None
            return updated
        return self.dispatch_task(task_id)

    def set_task_status(self, task_id: int, status: str) -> dict[str, Any]:
        task = self.store.get_task(task_id)
        if task is None:
            raise KeyError(f"Task {task_id} not found")
        if status not in ("open", "done", "archived"):
            raise ValueError("status must be open, done, or archived")
        if status in ("done", "archived") and task["runner_backend"] == "benchyard_mcp" and task["session_id"]:
            cfg = self.settings()
            client = self._direct_client(cfg)
            if client:
                try:
                    client.archive_session(task["workspace_id"] or cfg.workspace, task["session_id"])
                except Exception:
                    pass
        updated = self.store.update_task(task_id, runner_status=status)
        assert updated is not None
        return updated
