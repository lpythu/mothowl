"""Direct Benchyard MCP execution plane & live per-agent observability for Mothowl (/motou/).

Mothowl runs independently from Acahti's automated item handling: it never creates or mutates
Acahti Work Items (I-N). Instead, it spins up isolated coding/ops Agent sessions directly on
the configured Benchyard instance (POST /api/mcp), tracks what each Agent is doing in real
time (running shells + output, live transcript + usage, worktree diffs), and lets operators
steer, confirm L3 actions, stop, or archive each Agent right inside Mothowl.

Read-only Acahti telemetry (pipelines, Argos runs, repos, metrics) and L1 transient CI reruns
remain available separately via AcahtiTelemetryClient (aliased as AcahtiRunnerBridge).
"""

import concurrent.futures
import json
import os
import re
import urllib.error
import urllib.parse
import urllib.request
import uuid
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from mothowl.fingerprint import redact_secrets
from mothowl.guard import AutonomyLevel, classify_action
from mothowl.store import LifecycleStore
from mothowl.taxonomy import resolve_target_route

_TOKEN_SCRUB_RE = re.compile(
    r"\b(bya_[A-Za-z0-9_-]+|nap_[A-Za-z0-9_-]+|gh[pousr]_[A-Za-z0-9_]+|"
    r"github_pat_[A-Za-z0-9_]+|glpat-[A-Za-z0-9_-]+|sk-[A-Za-z0-9_-]{16,}|"
    r"xox[baprs]-[A-Za-z0-9-]+|eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{10,})\b"
)

_QUOTA_ERR_RE = re.compile(
    r"(?:Upgrade your plan to continue|Add a payment method to continue|usage limit|rate limit exceeded|quota exceeded)",
    re.IGNORECASE,
)

_WORKTREE_FALLBACK_RE = re.compile(
    r"(?:not a git repository|does not exist|no such file|unknown folder|invalid folder|worktree)",
    re.IGNORECASE,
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
    *,
    custom_prompt: str = "",
) -> str:
    """Build a self-contained L0-L3 guarded brief for an isolated Benchyard agent session."""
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
    root_hint = project_root or "/workspace/project"
    mission_block = f"### Operator Mission\n{custom_prompt.strip()}\n\n" if custom_prompt.strip() else ""
    review_line = (
        "6. Request an independent cross-vendor Codex review before opening/readying the PR."
        if tier["review_gate"] == "cross_vendor_codex_review"
        else "6. Bundle all findings for this repo into a single aggregated PR (max 1 open optimization PR per repo)."
    )
    return (
        f"Handle Mothowl (/motou/) ops task {ref} in this isolated Benchyard session.\n\n"
        f"- Task: {ref} ({stage} / {category})\n"
        f"- Priority: {task.get('priority', 'P2')}\n"
        f"- Autonomy level: {level}\n"
        f"- Recommended model tier: {tier['tier']} ({tier['recommended_agent']})\n"
        f"- Target: {target}\n"
        f"- Title: {task.get('title', '')}\n"
        f"- Detail: {detail}\n\n"
        f"{mission_block}"
        f"### Evidence Snapshot\n```json\n{evidence}\n```\n\n"
        f"### Execution Guardrails\n"
        f"1. Start with read-only diagnostics (L0_OBSERVE) and confirm root cause before editing.\n"
        f"2. Do NOT create or modify Acahti Work Items (I-N). Mothowl tracks this remediation directly in this session.\n"
        f"3. For code, config, TLS, or drift fixes (L2_GITOPS_PR), work strictly in an isolated "
        f"`git worktree` under `$HOME/wt/{ref}` inside `{root_hint}` and open a PR referencing `{ref}` after tests pass.\n"
        f"4. Before any production mutation, release tag, quota/weight change, or destructive cleanup "
        f"(L3_HUMAN_APPROVAL), PAUSE immediately, present the exact plan and blast radius, and wait for operator confirmation in this session (or via `ask_person`).\n"
        f"5. Never run raw SQL writes against production DBs, perform manual SSH deploys, or commit secrets. Stop temporary servers before finishing.\n"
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


def _activity_headline(text: str, limit: int = 120) -> str:
    for line in text.splitlines():
        clean = line.strip().lstrip("#*-`> ").strip()
        if clean:
            return clean[: limit - 1] + "…" if len(clean) > limit else clean
    return ""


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
    effort: str = ""
    project_root: str = "/workspace/project"
    max_concurrent: int = 3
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
            "effort": self.effort,
            "project_root": self.project_root,
            "max_concurrent": self.max_concurrent,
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
        pick("acahti_url", ac_cfg, os.environ.get(str(ac_cfg.get("url_env") or "ACAHTI_ROOT_URL"), ""))
    ).strip().rstrip("/")
    ac_tok = str(saved.get("acahti_token") or os.environ.get(ac_tok_env, "")).strip()

    raw_max = pick("max_concurrent", by_cfg, 3)
    try:
        max_conc = max(1, min(20, int(raw_max)))
    except (TypeError, ValueError):
        max_conc = 3

    return RunnerSettings(
        enabled=_parse_bool(enabled_raw, default=True),
        benchyard_url=by_url,
        benchyard_token_env=by_tok_env,
        benchyard_token=by_tok,
        workspace=str(pick("workspace", by_cfg, "")).strip(),
        folder=str(pick("folder", by_cfg, "mothowl")).strip() or "mothowl",
        agent=str(pick("agent", by_cfg, "")).strip(),
        model=str(pick("model", by_cfg, "")).strip(),
        effort=str(pick("effort", by_cfg, "")).strip(),
        project_root=str(pick("project_root", by_cfg, "/workspace/project")).strip() or "/workspace/project",
        max_concurrent=max_conc,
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
        "effort",
        "project_root",
    ):
        if key in updates and updates[key] is not None:
            current[key] = str(updates[key]).strip()

    if "max_concurrent" in updates and updates["max_concurrent"] not in (None, ""):
        current["max_concurrent"] = max(1, min(20, int(updates["max_concurrent"])))

    if "token" in updates and str(updates["token"] or "").strip():
        current["token"] = str(updates["token"]).strip()
    if updates.get("clear_token"):
        current.pop("token", None)

    raw = json.dumps(current, indent=2, ensure_ascii=False) + "\n"
    cfg_file.write_text(raw, encoding="utf-8")
    os.chmod(cfg_file, 0o600)


class BenchyardMCPClient:
    """Streamable HTTP client for Benchyard's /api/mcp endpoint."""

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
                "User-Agent": "mothowl-runner/0.10",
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

    def list_sessions(
        self,
        workspace: str,
        *,
        folder: str = "",
        word: str = "",
        archived: bool | None = False,
        limit: int = 40,
    ) -> list[dict[str, Any]]:
        args: dict[str, Any] = {"workspace": workspace, "limit": max(1, min(50, int(limit)))}
        if folder:
            args["folder"] = folder
        if word:
            args["word"] = word
        if archived is not None:
            args["archived"] = archived
        data = self.call_tool("sessions_list", args)
        raw = data.get("sessions") if isinstance(data, dict) else data
        if not isinstance(raw, list):
            return []
        return [s for s in raw if isinstance(s, dict)]

    def read_session(
        self,
        workspace: str,
        session_id: str,
        *,
        messages: int = 30,
        usage: bool = True,
    ) -> dict[str, Any]:
        args: dict[str, Any] = {
            "workspace": workspace,
            "session": session_id,
            "messages": max(1, min(50, int(messages))),
        }
        if usage:
            args["usage"] = True
        data = self.call_tool("sessions_read", args)
        raw_msgs = data.get("messages") if isinstance(data, dict) else []
        cleaned: list[dict[str, Any]] = []
        for m in (raw_msgs or [])[-messages:]:
            if not isinstance(m, dict):
                continue
            txt = sanitize_runner_text(str(m.get("text") or ""), 2400)
            if not txt:
                continue
            cleaned.append(
                {
                    "seq": int(m.get("seq", 0)),
                    "role": str(m.get("role") or "assistant"),
                    "text": txt,
                    "at": str(m.get("at") or ""),
                }
            )
        out: dict[str, Any] = {"messages": cleaned}
        if isinstance(data, dict):
            if data.get("state"):
                out["state"] = str(data["state"])
            if data.get("usage") is not None:
                out["usage"] = data["usage"]
        return out

    def list_shells(self, workspace: str, session_id: str, *, include_output: bool = True) -> list[dict[str, Any]]:
        data = self.call_tool("sessions_shells", {"workspace": workspace, "session": session_id})
        raw = data if isinstance(data, list) else (data.get("shells") or data.get("items") or [])
        if not isinstance(raw, list):
            return []
        shells: list[dict[str, Any]] = []
        fetched = 0
        for sh in raw[:10]:
            if not isinstance(sh, dict):
                continue
            pid = sh.get("pid")
            cmd = sanitize_runner_text(str(sh.get("command") or sh.get("cmd") or ""), 300)
            has_out = bool(sh.get("output") or sh.get("has_output"))
            entry: dict[str, Any] = {
                "pid": pid,
                "command": cmd,
                "elapsed": str(sh.get("elapsed") or sh.get("duration") or ""),
                "waiting": bool(sh.get("waiting")),
                "has_output": has_out,
                "output_tail": "",
            }
            if include_output and has_out and pid is not None and fetched < 2:
                fetched += 1
                try:
                    out_res = self.call_tool(
                        "sessions_shell_output",
                        {"workspace": workspace, "session": session_id, "pid": pid},
                    )
                    if isinstance(out_res, dict):
                        txt = str(out_res.get("output") or out_res.get("text") or "")
                    else:
                        txt = str(out_res or "")
                    entry["output_tail"] = sanitize_runner_text(txt, 4000)
                except Exception:
                    pass
            shells.append(entry)
        return shells

    def list_changes(self, workspace: str, session_id: str, *, path: str = "") -> dict[str, Any]:
        args: dict[str, Any] = {"workspace": workspace, "session": session_id}
        if path:
            args["path"] = path
        data = self.call_tool("sessions_changes", args)
        if path:
            diff_raw = ""
            if isinstance(data, dict):
                diff_raw = str(data.get("diff") or data.get("text") or "")
            else:
                diff_raw = str(data or "")
            return {"path": path, "diff": sanitize_runner_text(diff_raw, 24000)}
        files = data.get("files") if isinstance(data, dict) else (data if isinstance(data, list) else [])
        clean_files: list[dict[str, Any]] = []
        if isinstance(files, list):
            for f in files[:60]:
                if not isinstance(f, dict) or not f.get("path"):
                    continue
                clean_files.append(
                    {
                        "path": str(f["path"]),
                        "status": str(f.get("status") or "M"),
                        "added": int(f.get("added") or 0),
                        "removed": int(f.get("removed") or 0),
                    }
                )
        return {"files": clean_files}

    def start_session(
        self,
        task: dict[str, Any],
        settings: RunnerSettings,
        *,
        resolved_repo: str = "",
        agent_override: str = "",
        model_override: str = "",
        effort_override: str = "",
        prompt_override: str = "",
    ) -> dict[str, str]:
        title = format_session_title(task)
        prompt = build_task_prompt(
            task,
            settings.project_root,
            settings=settings,
            custom_prompt=prompt_override,
        )
        tier = select_model_tier(task, settings)
        args: dict[str, Any] = {
            "workspace": settings.workspace,
            "title": title,
            "prompt": prompt,
            "permission_mode": "auto",
            "start": True,
        }
        chosen_agent = agent_override.strip() or settings.agent
        chosen_model = model_override.strip() or settings.model
        chosen_effort = effort_override.strip() or settings.effort
        if chosen_agent:
            args["agent"] = chosen_agent
        elif tier["recommended_agent"] in ("cursor", "codex"):
            args["agent"] = tier["recommended_agent"]
        if chosen_model:
            args["model"] = chosen_model
        elif tier["recommended_model"]:
            args["model"] = tier["recommended_model"]
        if chosen_effort:
            args["effort"] = chosen_effort

        clean_repo = resolved_repo.strip().strip("/")
        if clean_repo and settings.project_root:
            repo_args = {
                **args,
                "folder": f"{settings.project_root.rstrip('/')}/{clean_repo}",
                "worktree": True,
            }
            try:
                started = self.call_tool("sessions_start", repo_args)
            except Exception as exc:
                if _WORKTREE_FALLBACK_RE.search(str(exc)):
                    started = self.call_tool("sessions_start", args)
                else:
                    raise
        else:
            started = self.call_tool("sessions_start", args)

        if not isinstance(started, dict) or not started.get("session_id"):
            raise RuntimeError(f"Unexpected sessions_start payload: {started}")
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
            "session_title": str(started.get("title") or title),
            "agent": str(started.get("agent") or args.get("agent") or ""),
            "model": str(started.get("model") or args.get("model") or ""),
        }

    def sync_session(self, workspace_id: str, session_id: str, search_word: str = "") -> dict[str, Any]:
        status = ""
        try:
            sessions = self.list_sessions(workspace_id, word=search_word, archived=None, limit=50)
            for s in sessions:
                if str(s.get("id")) == session_id:
                    status = str(s.get("state") or "")
                    break
        except Exception:
            pass
        messages: list[dict[str, Any]] = []
        try:
            messages = self.read_session(workspace_id, session_id, messages=20, usage=False)["messages"]
        except Exception:
            pass
        changes: list[dict[str, Any]] = []
        try:
            changes = self.list_changes(workspace_id, session_id)["files"]
        except Exception:
            pass
        return {"state": status, "messages": messages, "changes": changes}

    def steer_session(self, workspace_id: str, session_id: str, prompt: str) -> Any:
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

    def wake_session(self, workspace_id: str, session_id: str, prompt: str) -> Any:
        return self.steer_session(workspace_id, session_id, prompt)

    def stop_session(self, workspace_id: str, session_id: str, *, interrupt: bool = False) -> Any:
        tool = "sessions_interrupt" if interrupt else "sessions_stop"
        return self.call_tool(tool, {"workspace": workspace_id, "session": session_id})

    def archive_session(self, workspace_id: str, session_id: str, *, archived: bool = True) -> None:
        self.call_tool(
            "sessions_archive",
            {"workspace": workspace_id, "sessions": [session_id], "archived": archived},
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
                "User-Agent": "mothowl-telemetry/0.10",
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


def _normalize_session_state(raw_state: str, fallback: str = "idle") -> str:
    st = (raw_state or "").strip().lower()
    if st in ("running", "working", "queued"):
        return "running"
    if st in ("waiting", "needs_input", "blocked"):
        return "waiting"
    if st in ("stopped", "interrupted"):
        return "stopped"
    if st == "archived":
        return "archived"
    if st in ("done", "completed"):
        return "done"
    if st == "idle":
        return "idle"
    return fallback


class MothowlOrchestrator:
    """Pure Benchyard MCP execution-plane facade for spinning up & observing Mothowl Agents."""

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

    def dispatch_task(
        self,
        task_id: int,
        *,
        agent: str = "",
        model: str = "",
        effort: str = "",
        custom_prompt: str = "",
    ) -> dict[str, Any]:
        task = self.store.get_task(task_id)
        if task is None:
            raise KeyError(f"Task {task_id} not found")
        decision = classify_action(_action_for_task(task))
        if decision.level == AutonomyLevel.BLOCKED:
            raise PermissionError(f"Blocked by Mothowl safety guard: {decision.reason}")

        cfg = self.settings()
        client = self._direct_client(cfg)
        if not client or not cfg.workspace:
            raise RuntimeError(
                f"Benchyard runner not configured (enable it and set benchyard_url, workspace, and {cfg.benchyard_token_env})"
            )

        known_repos = {str(r["repo"]) for r in self.store.list_repo_snapshots()}
        route = resolve_target_route(
            str(task.get("target") or ""),
            str(task.get("category") or ""),
            self.manifest,
            known_repos,
        )
        started = client.start_session(
            task,
            cfg,
            resolved_repo=route["repo"],
            agent_override=agent,
            model_override=model,
            effort_override=effort,
            prompt_override=custom_prompt,
        )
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
        self.store.set_meta(
            f"session_meta:{started['session_id']}",
            json.dumps(
                {
                    "agent": started.get("agent") or agent or cfg.agent,
                    "model": started.get("model") or model or cfg.model,
                    "repo": route["repo"],
                    "task_id": task_id,
                },
                ensure_ascii=False,
            ),
        )
        return updated

    def spinup_adhoc(
        self,
        *,
        title: str,
        target: str,
        category: str = "patrol",
        priority: str = "P2",
        autonomy_level: str = "L0_OBSERVE",
        prompt: str,
        agent: str = "",
        model: str = "",
        effort: str = "",
    ) -> dict[str, Any]:
        clean_title = title.strip()
        clean_prompt = prompt.strip()
        if not clean_title:
            raise ValueError("title is required")
        if not clean_prompt:
            raise ValueError("prompt is required")
        level = autonomy_level.strip().upper() or "L0_OBSERVE"
        if level not in ("L0_OBSERVE", "L1_SAFE_HEAL", "L2_GITOPS_PR", "L3_HUMAN_APPROVAL"):
            raise ValueError(f"invalid autonomy_level: {autonomy_level}")
        dedup_key = f"adhoc:{uuid.uuid4().hex[:12]}"
        tid = self.store.upsert_governed_task(
            dedup_key=dedup_key,
            stage="ops",
            category=category.strip() or "patrol",
            priority=priority.strip().upper() or "P2",
            autonomy_level=level,
            target=target.strip() or "fleet",
            title=clean_title[:180],
            detail=clean_prompt[:500],
            evidence={"adhoc": True, "mission": clean_prompt[:1200]},
        )
        return self.dispatch_task(
            tid,
            agent=agent,
            model=model,
            effort=effort,
            custom_prompt=clean_prompt,
        )

    def spinup_from_signal(
        self,
        *,
        dedup_key: str,
        stage: str = "inspect",
        category: str,
        priority: str = "P1",
        autonomy_level: str = "L2_GITOPS_PR",
        target: str,
        title: str,
        detail: str,
        evidence: dict[str, Any] | None = None,
        agent: str = "",
        model: str = "",
        effort: str = "",
        custom_prompt: str = "",
    ) -> dict[str, Any]:
        clean_key = dedup_key.strip()
        if not clean_key:
            raise ValueError("dedup_key or task_id is required")
        existing = self.store.get_task_by_dedup_key(clean_key)
        if existing and existing.get("session_id") and existing.get("runner_status") in ("running", "queued", "waiting"):
            return existing
        tid = self.store.upsert_governed_task(
            dedup_key=clean_key,
            stage=stage or "inspect",
            category=category or "ops",
            priority=priority or "P2",
            autonomy_level=autonomy_level or "L2_GITOPS_PR",
            target=target or "fleet",
            title=(title or clean_key)[:180],
            detail=(detail or title or clean_key)[:600],
            evidence=evidence or {},
        )
        if not tid:
            # Force-create even if previously muted when explicitly spun up by an operator.
            manual = self.store.create_manual_task(
                stage=stage or "inspect",
                category=category or "ops",
                priority=priority or "P2",
                autonomy_level=autonomy_level or "L2_GITOPS_PR",
                target=target or "fleet",
                title=(title or clean_key)[:180],
                detail=(detail or title or clean_key)[:600],
                evidence=evidence or {},
            )
            tid = int(manual["id"])
        return self.dispatch_task(
            tid,
            agent=agent,
            model=model,
            effort=effort,
            custom_prompt=custom_prompt,
        )

    def _session_meta(self, session_id: str) -> dict[str, Any]:
        raw = self.store.get_meta(f"session_meta:{session_id}", "")
        if not raw:
            return {}
        try:
            data = json.loads(raw)
            return data if isinstance(data, dict) else {}
        except json.JSONDecodeError:
            return {}

    def _enrich_live_agent(
        self,
        client: BenchyardMCPClient,
        entry: dict[str, Any],
    ) -> dict[str, Any]:
        ws_id = entry["workspace_id"]
        sid = entry["session_id"]
        with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
            f_read = pool.submit(client.read_session, ws_id, sid, messages=6, usage=False)
            f_shells = pool.submit(client.list_shells, ws_id, sid, include_output=False)
            f_changes = pool.submit(client.list_changes, ws_id, sid)
            try:
                read_data = f_read.result()
                msgs = read_data.get("messages") or []
                if msgs:
                    last = msgs[-1]
                    entry["current_activity"] = _activity_headline(str(last.get("text") or ""))
                    entry["last_role"] = str(last.get("role") or "assistant")
            except Exception:
                pass
            try:
                shells = f_shells.result()
                if shells:
                    entry["active_command"] = str(shells[0].get("command") or "")
                    entry["active_shells_count"] = len(shells)
                    if entry["active_command"]:
                        entry["current_activity"] = f"$ {entry['active_command']}"
            except Exception:
                pass
            try:
                files = f_changes.result().get("files") or []
                entry["changed_files_count"] = len(files)
            except Exception:
                pass
        return entry

    def list_agents(self, *, include_archived: bool = False, limit: int = 40) -> dict[str, Any]:
        cfg = self.settings()
        client = self._direct_client(cfg)
        tasks_by_sid: dict[str, dict[str, Any]] = {}
        for t in self.store.list_tasks(limit=150):
            sid = str(t.get("session_id") or "").strip()
            if sid:
                tasks_by_sid[sid] = t

        merged: dict[str, dict[str, Any]] = {}
        benchyard_error = ""
        if client and cfg.workspace:
            try:
                sessions = client.list_sessions(
                    cfg.workspace,
                    folder=cfg.folder,
                    archived=None if include_archived else False,
                    limit=limit,
                )
                for s in sessions:
                    sid = str(s.get("id") or "").strip()
                    if not sid:
                        continue
                    linked = tasks_by_sid.get(sid)
                    meta = self._session_meta(sid)
                    raw_state = str(s.get("state") or "")
                    state = _normalize_session_state(raw_state, fallback="idle")
                    msgs = (linked or {}).get("messages") or []
                    last_txt = str(msgs[-1].get("text") or "") if msgs else ""
                    merged[sid] = {
                        "session_id": sid,
                        "workspace_id": str(s.get("workspace_id") or (linked or {}).get("workspace_id") or cfg.workspace),
                        "title": str(s.get("title") or (linked or {}).get("session_title") or sid),
                        "state": state,
                        "agent": str(s.get("agent") or meta.get("agent") or cfg.agent or ""),
                        "model": str(s.get("model") or meta.get("model") or cfg.model or ""),
                        "cwd": str(s.get("cwd") or ""),
                        "active_at": str(s.get("active_at") or (linked or {}).get("updated_at") or ""),
                        "changed_files_count": len((linked or {}).get("changes") or []),
                        "active_command": "",
                        "active_shells_count": 0,
                        "current_activity": _activity_headline(last_txt)
                        or (str(linked.get("title") or "") if linked else ""),
                        "task": (
                            {
                                "id": linked["id"],
                                "ref": linked["ref"],
                                "target": linked["target"],
                                "category": linked["category"],
                                "priority": linked["priority"],
                                "autonomy_level": linked["autonomy_level"],
                                "loop_stage": linked.get("loop_stage") or "",
                                "runner_status": linked["runner_status"],
                            }
                            if linked
                            else None
                        ),
                    }
            except Exception as exc:
                benchyard_error = sanitize_runner_text(str(exc), 220)

        for sid, linked in tasks_by_sid.items():
            if sid in merged:
                continue
            rst = str(linked.get("runner_status") or "open")
            if not include_archived and rst in ("archived",):
                continue
            meta = self._session_meta(sid)
            msgs = linked.get("messages") or []
            last_txt = str(msgs[-1].get("text") or "") if msgs else ""
            merged[sid] = {
                "session_id": sid,
                "workspace_id": str(linked.get("workspace_id") or cfg.workspace or ""),
                "title": str(linked.get("session_title") or linked.get("title") or sid),
                "state": _normalize_session_state(rst, fallback="idle"),
                "agent": str(meta.get("agent") or cfg.agent or ""),
                "model": str(meta.get("model") or cfg.model or ""),
                "cwd": "",
                "active_at": str(linked.get("updated_at") or ""),
                "changed_files_count": len(linked.get("changes") or []),
                "active_command": "",
                "active_shells_count": 0,
                "current_activity": _activity_headline(last_txt) or str(linked.get("detail") or ""),
                "task": {
                    "id": linked["id"],
                    "ref": linked["ref"],
                    "target": linked["target"],
                    "category": linked["category"],
                    "priority": linked["priority"],
                    "autonomy_level": linked["autonomy_level"],
                    "loop_stage": linked.get("loop_stage") or "",
                    "runner_status": rst,
                },
            }

        items = list(merged.values())
        items.sort(
            key=lambda x: (
                0 if x["state"] == "running" else 1 if x["state"] == "waiting" else 2,
                "" if not x["active_at"] else x["active_at"],
            ),
            reverse=False,
        )
        # Keep running/waiting first, newest active_at first within each bucket.
        running_first = sorted(
            items,
            key=lambda x: (
                0 if x["state"] == "running" else 1 if x["state"] == "waiting" else 2 if x["state"] == "idle" else 3,
                -(int("".join(ch for ch in str(x["active_at"])[:19] if ch.isdigit()) or "0")),
            ),
        )[:limit]

        if client and cfg.workspace:
            active_targets = [it for it in running_first if it["state"] in ("running", "waiting")][:4]
            if active_targets:
                with concurrent.futures.ThreadPoolExecutor(max_workers=len(active_targets)) as pool:
                    list(pool.map(lambda it: self._enrich_live_agent(client, it), active_targets))

        return {
            "agents": running_first,
            "active_count": sum(1 for a in running_first if a["state"] in ("running", "waiting")),
            "running_count": sum(1 for a in running_first if a["state"] == "running"),
            "waiting_count": sum(1 for a in running_first if a["state"] == "waiting"),
            "configured": cfg.configured(),
            "benchyard_url": cfg.benchyard_url,
            "workspace": cfg.workspace,
            "folder": cfg.folder,
            "error": benchyard_error,
        }

    def inspect_agent(self, session_id: str) -> dict[str, Any]:
        sid = session_id.strip()
        if not sid:
            raise ValueError("session_id is required")
        cfg = self.settings()
        client = self._direct_client(cfg)
        linked = self.store.get_task_by_session(sid)
        meta = self._session_meta(sid)
        ws_id = str((linked or {}).get("workspace_id") or cfg.workspace or "")

        state = _normalize_session_state(str((linked or {}).get("runner_status") or "idle"))
        messages: list[dict[str, Any]] = list((linked or {}).get("messages") or [])
        changes: list[dict[str, Any]] = list((linked or {}).get("changes") or [])
        shells: list[dict[str, Any]] = []
        usage: Any = None
        live_error = ""
        cwd = ""
        title = str((linked or {}).get("session_title") or (linked or {}).get("title") or sid)
        agent_name = str(meta.get("agent") or cfg.agent or "")
        model_name = str(meta.get("model") or cfg.model or "")
        active_at = str((linked or {}).get("updated_at") or "")

        if client and ws_id:
            with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
                f_list = pool.submit(client.list_sessions, ws_id, archived=None, limit=50)
                f_read = pool.submit(client.read_session, ws_id, sid, messages=30, usage=True)
                f_shells = pool.submit(client.list_shells, ws_id, sid, include_output=True)
                f_changes = pool.submit(client.list_changes, ws_id, sid)
                try:
                    for s in f_list.result():
                        if str(s.get("id")) == sid:
                            state = _normalize_session_state(str(s.get("state") or state), fallback=state)
                            title = str(s.get("title") or title)
                            agent_name = str(s.get("agent") or agent_name)
                            model_name = str(s.get("model") or model_name)
                            cwd = str(s.get("cwd") or cwd)
                            active_at = str(s.get("active_at") or active_at)
                            break
                except Exception as exc:
                    live_error = sanitize_runner_text(str(exc), 200)
                try:
                    rd = f_read.result()
                    messages = rd.get("messages") or messages
                    usage = rd.get("usage")
                    if rd.get("state"):
                        state = _normalize_session_state(str(rd["state"]), fallback=state)
                except Exception as exc:
                    if not live_error:
                        live_error = sanitize_runner_text(str(exc), 200)
                try:
                    shells = f_shells.result()
                except Exception:
                    pass
                try:
                    changes = f_changes.result().get("files") or changes
                except Exception:
                    pass

        if linked is not None:
            combined = "\n".join(str(m.get("text") or "") for m in messages[-3:])
            quota_note = ""
            if _QUOTA_ERR_RE.search(combined) or _QUOTA_ERR_RE.search(str(linked.get("last_error") or "")):
                quota_note = "Quota limit detected — fallback: switch to Cursor composer-2.5 free pool or direct codex session."
            next_rst = state if state in ("running", "waiting", "idle", "stopped", "archived", "done") else linked["runner_status"]
            if next_rst == "waiting":
                next_rst = "blocked"
            self.store.update_task(
                linked["id"],
                runner_status=next_rst,
                last_error=quota_note or linked.get("last_error", ""),
                messages=messages,
                changes=changes,
            )

        headline = ""
        if shells and shells[0].get("command"):
            headline = f"$ {shells[0]['command']}"
        elif messages:
            headline = _activity_headline(str(messages[-1].get("text") or ""))

        return {
            "session_id": sid,
            "workspace_id": ws_id,
            "title": title,
            "state": state,
            "agent": agent_name,
            "model": model_name,
            "cwd": cwd,
            "active_at": active_at,
            "current_activity": headline,
            "shells": shells,
            "messages": messages,
            "changes": changes,
            "usage": usage,
            "benchyard_url": cfg.benchyard_url,
            "live_error": live_error,
            "task": (
                {
                    "id": linked["id"],
                    "ref": linked["ref"],
                    "target": linked["target"],
                    "category": linked["category"],
                    "priority": linked["priority"],
                    "autonomy_level": linked["autonomy_level"],
                    "loop_stage": linked.get("loop_stage") or "",
                    "runner_status": linked["runner_status"],
                    "last_error": linked.get("last_error") or "",
                }
                if linked
                else None
            ),
        }

    def agent_file_diff(self, session_id: str, path: str) -> dict[str, Any]:
        sid = session_id.strip()
        clean_path = path.strip()
        if not sid or not clean_path:
            raise ValueError("session_id and path are required")
        cfg = self.settings()
        client = self._direct_client(cfg)
        if not client:
            raise RuntimeError("Benchyard runner is not configured")
        linked = self.store.get_task_by_session(sid)
        ws_id = str((linked or {}).get("workspace_id") or cfg.workspace or "")
        if not ws_id:
            raise RuntimeError("workspace is required")
        res = client.list_changes(ws_id, sid, path=clean_path)
        return {"session_id": sid, "path": clean_path, "diff": res.get("diff") or ""}

    def steer_agent(self, session_id: str, prompt: str) -> dict[str, Any]:
        sid = session_id.strip()
        clean_prompt = prompt.strip()
        if not sid:
            raise ValueError("session_id is required")
        if not clean_prompt:
            raise ValueError("Follow-up prompt cannot be empty")
        cfg = self.settings()
        client = self._direct_client(cfg)
        if not client:
            raise RuntimeError("Benchyard runner is not configured")
        linked = self.store.get_task_by_session(sid)
        ws_id = str((linked or {}).get("workspace_id") or cfg.workspace or "")
        client.steer_session(ws_id, sid, clean_prompt)
        if linked is not None:
            self.store.update_task(linked["id"], runner_status="running", last_error="")
            self.store.record_event(
                "runner.steered",
                "ops",
                f"Steered {linked['ref']} agent ({sid[:8]})",
                status="info",
                meta={"task_id": linked["id"], "session_id": sid},
            )
        return {"ok": True, "session_id": sid, "state": "running"}

    def stop_agent(self, session_id: str, *, interrupt: bool = False) -> dict[str, Any]:
        sid = session_id.strip()
        if not sid:
            raise ValueError("session_id is required")
        cfg = self.settings()
        client = self._direct_client(cfg)
        if not client:
            raise RuntimeError("Benchyard runner is not configured")
        linked = self.store.get_task_by_session(sid)
        ws_id = str((linked or {}).get("workspace_id") or cfg.workspace or "")
        client.stop_session(ws_id, sid, interrupt=interrupt)
        next_state = "idle" if interrupt else "stopped"
        if linked is not None:
            self.store.update_task(linked["id"], runner_status=next_state)
        return {"ok": True, "session_id": sid, "state": next_state}

    def archive_agent(self, session_id: str) -> dict[str, Any]:
        sid = session_id.strip()
        if not sid:
            raise ValueError("session_id is required")
        cfg = self.settings()
        client = self._direct_client(cfg)
        linked = self.store.get_task_by_session(sid)
        ws_id = str((linked or {}).get("workspace_id") or cfg.workspace or "")
        if client and ws_id:
            try:
                client.archive_session(ws_id, sid, archived=True)
            except Exception:
                pass
        if linked is not None:
            self.store.update_task(linked["id"], runner_status="archived")
        return {"ok": True, "session_id": sid, "state": "archived"}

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
                if state in ("running", "working", "queued"):
                    next_status = "running"
                elif state in ("waiting", "needs_input"):
                    next_status = "blocked"
                elif state == "idle":
                    next_status = "idle"
                elif state == "archived":
                    next_status = "archived"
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
        return task

    def sync_active_tasks(self, limit: int = 20) -> list[dict[str, Any]]:
        """Sync all active Mothowl Benchyard agent sessions."""
        synced: list[dict[str, Any]] = []
        active_statuses = {"queued", "running", "healing", "idle", "blocked"}
        for task in self.store.list_tasks(limit=120):
            if len(synced) >= limit:
                break
            if task.get("runner_status") not in active_statuses:
                continue
            if task.get("runner_backend") != "benchyard_mcp" or not task.get("session_id"):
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
        if task["runner_backend"] == "benchyard_mcp" and task["session_id"]:
            self.steer_agent(task["session_id"], prompt)
            updated = self.store.get_task(task_id)
            assert updated is not None
            return updated
        return self.dispatch_task(task_id, custom_prompt=prompt)

    def set_task_status(self, task_id: int, status: str) -> dict[str, Any]:
        task = self.store.get_task(task_id)
        if task is None:
            raise KeyError(f"Task {task_id} not found")
        if status not in ("open", "done", "archived", "stopped"):
            raise ValueError("status must be open, done, stopped, or archived")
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
