"""Mothowl Omni-Watch: 7-domain event bus, Acahti SSE client, release canaries & PR governor."""

import datetime
import json
import os
import re
import subprocess
import threading
import time
import urllib.error
import urllib.request
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

from mothowl.benchyard import AcahtiRunnerBridge, MothowlOrchestrator, sanitize_runner_text
from mothowl.fingerprint import redact_secrets
from mothowl.guard import verify_hmac_webhook
from mothowl.policy import scan_fleet_policies
from mothowl.store import OMNI_DOMAINS, LifecycleStore
from mothowl.taxonomy import resolve_target_route

_TRANSIENT_CI_RE = re.compile(
    r"(?:i/o timeout|TLS handshake timeout|502 Bad Gateway|503 Service Unavailable|"
    r"connection reset by peer|net/http:\s*request canceled|Temporary failure in name resolution|"
    r"Request failed after \d+ retries|No solution found when resolving|"
    r"Connection timed out|operation timed out|unexpected EOF|Failed to download|"
    r"network is unreachable)",
    re.IGNORECASE,
)
_PRIVATE_IP_RE = re.compile(
    r"\b(?:10\.\d{1,3}\.\d{1,3}\.\d{1,3}|172\.(?:1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3})\b"
)


def _utc_now() -> datetime.datetime:
    return datetime.datetime.now(tz=datetime.timezone.utc).replace(microsecond=0)


def _map_acahti_event_domain(ev_type: str) -> str:
    low = (ev_type or "").lower()
    if low in ("forgejo", "delivery") or "repo" in low or "commit" in low or "pr_" in low or "review" in low:
        return "code"
    if "pipeline" in low:
        return "pipeline"
    if "argos" in low:
        return "argos"
    if "approval" in low or "document" in low:
        return "approval_docs"
    if "metric" in low or "report" in low or "license" in low or "time_missing" in low:
        return "metrics_cost"
    if "chat" in low or "mention" in low:
        return "chat"
    return "work"


@dataclass
class OmniSettings:
    enabled: bool = True
    sse_enabled: bool = True
    canary_window_s: int = 300
    per_repo_open_pr_cap: int = 1
    daily_dispatch_budget: int = 3
    dismiss_cooldown_days: int = 14
    auto_heal_l1: bool = True
    auto_dispatch_l2: bool = False
    sync_remote_repos: bool = False
    allowlist_repos: list[str] = field(default_factory=list)
    webhook_secret_env: str = "MOTHOWL_WEBHOOK_SECRET"

    def to_dict(self) -> dict[str, Any]:
        return {
            "enabled": self.enabled,
            "sse_enabled": self.sse_enabled,
            "canary_window_s": self.canary_window_s,
            "per_repo_open_pr_cap": self.per_repo_open_pr_cap,
            "daily_dispatch_budget": self.daily_dispatch_budget,
            "dismiss_cooldown_days": self.dismiss_cooldown_days,
            "auto_heal_l1": self.auto_heal_l1,
            "auto_dispatch_l2": self.auto_dispatch_l2,
            "sync_remote_repos": self.sync_remote_repos,
            "allowlist_repos": list(self.allowlist_repos),
            "webhook_secret_env": self.webhook_secret_env,
            "has_webhook_secret": bool(os.environ.get(self.webhook_secret_env, "").strip()),
        }


def load_omni_settings(
    manifest: dict[str, Any],
    runner_config_path: str | Path | None = None,
) -> OmniSettings:
    raw_m = manifest.get("omni") if isinstance(manifest.get("omni"), dict) else {}
    raw_s: dict[str, Any] = {}
    if runner_config_path:
        cfg_file = Path(runner_config_path).expanduser()
        if cfg_file.is_file():
            try:
                loaded = json.loads(cfg_file.read_text(encoding="utf-8"))
                if isinstance(loaded, dict) and isinstance(loaded.get("omni"), dict):
                    raw_s = loaded["omni"]
            except (OSError, json.JSONDecodeError):
                raw_s = {}

    def pick(key: str, default: Any) -> Any:
        if key in raw_s and raw_s[key] is not None:
            return raw_s[key]
        if key in raw_m and raw_m[key] is not None:
            return raw_m[key]
        return default

    allow_raw = pick("allowlist_repos", [])
    if isinstance(allow_raw, str):
        allow = [x.strip() for x in allow_raw.split(",") if x.strip()]
    elif isinstance(allow_raw, list):
        allow = [str(x).strip() for x in allow_raw if str(x).strip()]
    else:
        allow = []

    return OmniSettings(
        enabled=bool(pick("enabled", True)),
        sse_enabled=bool(pick("sse_enabled", True)),
        canary_window_s=max(30, int(pick("canary_window_s", 300))),
        per_repo_open_pr_cap=max(1, min(5, int(pick("per_repo_open_pr_cap", 1)))),
        daily_dispatch_budget=max(0, min(50, int(pick("daily_dispatch_budget", 3)))),
        dismiss_cooldown_days=max(1, min(90, int(pick("dismiss_cooldown_days", 14)))),
        auto_heal_l1=bool(pick("auto_heal_l1", True)),
        auto_dispatch_l2=bool(pick("auto_dispatch_l2", False)),
        sync_remote_repos=bool(pick("sync_remote_repos", False)),
        allowlist_repos=allow,
        webhook_secret_env=str(pick("webhook_secret_env", "MOTHOWL_WEBHOOK_SECRET")).strip() or "MOTHOWL_WEBHOOK_SECRET",
    )


def save_omni_settings(path: str | Path, updates: dict[str, Any]) -> None:
    """Persist Omni-Watch governance settings into runner.json (mode 0600)."""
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
    omni_obj = dict(current.get("omni")) if isinstance(current.get("omni"), dict) else {}
    for bkey in ("enabled", "sse_enabled", "auto_heal_l1", "auto_dispatch_l2", "sync_remote_repos"):
        if bkey in updates:
            omni_obj[bkey] = bool(updates[bkey])
    for ikey, lo, hi in (
        ("canary_window_s", 30, 3600),
        ("per_repo_open_pr_cap", 1, 5),
        ("daily_dispatch_budget", 0, 50),
        ("dismiss_cooldown_days", 1, 90),
    ):
        if ikey in updates and updates[ikey] not in (None, ""):
            omni_obj[ikey] = max(lo, min(hi, int(updates[ikey])))
    if "allowlist_repos" in updates:
        raw_a = updates["allowlist_repos"]
        if isinstance(raw_a, str):
            omni_obj["allowlist_repos"] = [x.strip() for x in raw_a.split(",") if x.strip()]
        elif isinstance(raw_a, list):
            omni_obj["allowlist_repos"] = [str(x).strip() for x in raw_a if str(x).strip()]
    current["omni"] = omni_obj
    cfg_file.write_text(json.dumps(current, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    os.chmod(cfg_file, 0o600)


class AcahtiSSEWorker:
    """Persistent SSE subscriber against Acahti GET /api/events with Last-Event-ID resume."""

    def __init__(
        self,
        store: LifecycleStore,
        base_url: str,
        token: str,
        on_event: Any = None,
    ) -> None:
        self.store = store
        self.base_url = base_url.rstrip("/")
        self.token = token.strip()
        self.on_event = on_event
        self._stop = threading.Event()
        self._thread: threading.Thread | None = None
        self.connected = False
        self.cursor = store.get_meta("acahti_sse_cursor", "")
        self.events_received = 0
        self.last_event_at = ""
        self.last_error = ""

    def start(self) -> None:
        if self._thread is not None and self._thread.is_alive():
            return
        self._stop.clear()
        self._thread = threading.Thread(target=self._run, name="mothowl-acahti-sse", daemon=True)
        self._thread.start()

    def stop(self) -> None:
        self._stop.set()
        self.connected = False

    def status(self) -> dict[str, Any]:
        return {
            "enabled": bool(self.base_url and self.token),
            "connected": self.connected,
            "cursor": self.cursor,
            "events_received": self.events_received,
            "last_event_at": self.last_event_at,
            "last_error": self.last_error,
        }

    def _handle_frame(self, ev_id: str, data_lines: list[str]) -> None:
        if ev_id:
            self.cursor = ev_id
            self.store.set_meta("acahti_sse_cursor", ev_id)
        if not data_lines:
            return
        raw = "\n".join(data_lines).strip()
        if not raw:
            return
        try:
            obj = json.loads(raw)
        except json.JSONDecodeError:
            return
        if not isinstance(obj, dict):
            return
        ev_type = str(obj.get("type") or "event")
        data = obj.get("data") if isinstance(obj.get("data"), dict) else {}
        if ev_type == "hub.reset":
            self.store.record_omni_event(
                domain="work",
                source="acahti_sse",
                kind="hub.reset",
                title="Acahti SSE ring reset — full resync scheduled",
                severity="info",
                dedup_key="sse:hub.reset",
                dedup_window_s=60,
            )
            return
        domain = _map_acahti_event_domain(ev_type)
        repo = str(data.get("repo") or data.get("full_name") or "").split("/")[-1]
        item_id = int(data["item_id"]) if str(data.get("item_id") or "").isdigit() else None
        status = str(data.get("status") or "")
        sev = "bad" if status in ("failed", "failure", "error") else ("warning" if "reject" in ev_type else "info")
        title = f"[SSE] {ev_type}"
        if repo:
            title += f" · {repo}"
        summary = sanitize_runner_text(
            str(data.get("title") or data.get("message") or data.get("note") or status or ""), 220
        )
        self.events_received += 1
        self.last_event_at = _utc_now().isoformat()
        self.store.record_omni_event(
            domain=domain,
            source="acahti_sse",
            kind=ev_type,
            title=title,
            summary=summary,
            severity=sev,
            repo=repo,
            item_id=item_id,
            ref_sha=str(data.get("commit") or data.get("sha") or "")[:12],
            actor=str(data.get("actor") or data.get("author") or ""),
            causal_group=f"repo:{repo}" if repo else (f"item:{item_id}" if item_id else ""),
            dedup_key=f"sse:{ev_id}" if ev_id else "",
            dedup_window_s=300,
            payload=data,
        )
        if callable(self.on_event):
            try:
                self.on_event(ev_type, data)
            except Exception:
                pass

    def _run(self) -> None:
        backoff = 2.0
        while not self._stop.is_set():
            headers = {
                "Authorization": f"Bearer {self.token}",
                "Accept": "text/event-stream",
                "User-Agent": "mothowl-omni/0.5",
            }
            if self.cursor:
                headers["Last-Event-ID"] = self.cursor
            req = urllib.request.Request(f"{self.base_url}/api/events", headers=headers)
            try:
                with urllib.request.urlopen(req, timeout=90) as resp:
                    self.connected = True
                    self.last_error = ""
                    backoff = 2.0
                    ev_id = ""
                    data_lines: list[str] = []
                    while not self._stop.is_set():
                        raw_line = resp.readline()
                        if not raw_line:
                            break
                        line = raw_line.decode("utf-8", errors="replace").rstrip("\r\n")
                        if line == "":
                            self._handle_frame(ev_id, data_lines)
                            ev_id = ""
                            data_lines = []
                            continue
                        if line.startswith(":"):
                            continue
                        if line.startswith("id:"):
                            ev_id = line[3:].strip()
                        elif line.startswith("data:"):
                            data_lines.append(line[5:].lstrip())
            except Exception as exc:
                self.last_error = sanitize_runner_text(str(exc), 180)
            finally:
                self.connected = False
            if self._stop.wait(backoff):
                break
            backoff = min(30.0, backoff * 1.8)


class OmniEngine:
    """Coordinates 7-domain event tracking, policy scanning, release canaries, and PR quotas."""

    def __init__(
        self,
        store: LifecycleStore,
        orchestrator: MothowlOrchestrator,
        manifest: dict[str, Any],
        *,
        workspace_root: str = "",
        runner_config_path: str | Path | None = None,
    ) -> None:
        self.store = store
        self.orchestrator = orchestrator
        self.manifest = manifest
        self.workspace_root = workspace_root or str(manifest.get("workspace_root") or "")
        self.runner_config_path = runner_config_path
        self._sse: AcahtiSSEWorker | None = None
        self._sync_lock = threading.Lock()
        self._last_sse_resync = 0.0
        self.last_sync_at = store.get_meta("last_omni_sync_at", "")

    def settings(self) -> OmniSettings:
        return load_omni_settings(self.manifest, self.runner_config_path)

    def _bridge(self) -> AcahtiRunnerBridge | None:
        cfg = self.orchestrator.settings()
        if cfg.acahti_url and cfg.acahti_token:
            return AcahtiRunnerBridge(cfg.acahti_url, cfg.acahti_token)
        return None

    def _on_sse_event(self, ev_type: str, _data: dict[str, Any]) -> None:
        if ev_type not in ("pipeline.updated", "work.updated", "argos.updated", "forgejo"):
            return
        now_m = time.monotonic()
        if now_m - self._last_sse_resync < 10.0:
            return
        self._last_sse_resync = now_m
        threading.Thread(target=self.sync_acahti_domains, daemon=True).start()

    def start_sse(self) -> None:
        st = self.settings()
        if not (st.enabled and st.sse_enabled):
            return
        cfg = self.orchestrator.settings()
        if not (cfg.acahti_url and cfg.acahti_token):
            return
        if self._sse is None:
            self._sse = AcahtiSSEWorker(
                self.store, cfg.acahti_url, cfg.acahti_token, on_event=self._on_sse_event
            )
        self._sse.start()

    def stop_sse(self) -> None:
        if self._sse is not None:
            self._sse.stop()

    def _current_baseline(self) -> dict[str, Any]:
        latest = self.store.latest_inspection()
        if not latest:
            return {"initialized": False, "fail_count": 0, "unexpected_fps": []}
        ev = (latest.get("findings") or {}).get("noise_evaluation") or {}
        fps = [
            str(c.get("fingerprint") or "")
            for c in (ev.get("unexpected") or [])
            if isinstance(c, dict) and c.get("fingerprint")
        ]
        return {
            "initialized": True,
            "fail_count": int(latest.get("fail_count") or 0),
            "unexpected_fps": sorted(set(fps)),
        }

    def register_release_canary(self, repo: str, tag_or_sha: str) -> int:
        st = self.settings()
        check_after = (_utc_now() + datetime.timedelta(seconds=st.canary_window_s)).isoformat()
        dk = f"canary:{repo}:{tag_or_sha}"
        return self.store.upsert_release_canary(
            dedup_key=dk,
            repo=repo,
            tag_or_sha=tag_or_sha,
            check_after=check_after,
            baseline=self._current_baseline(),
        )

    def evaluate_canaries(self) -> list[dict[str, Any]]:
        now_iso = _utc_now().isoformat()
        cur = self._current_baseline()
        latest = self.store.latest_inspection()
        known_repos = {str(r["repo"]) for r in self.store.list_repo_snapshots()}
        unexpected_clusters = ((latest or {}).get("findings") or {}).get("noise_evaluation", {}).get("unexpected") or []
        results: list[dict[str, Any]] = []
        for c in self.store.list_release_canaries(limit=30):
            if c["status"] != "watching" or c["check_after"] > now_iso:
                continue
            base = c.get("baseline") or {}
            if not cur.get("initialized", False):
                continue
            if base.get("initialized") is False:
                verdict = {
                    "fail_delta": 0,
                    "new_fingerprints": [],
                    "checked_at": now_iso,
                    "note": "baseline_initialized",
                }
                self.store.resolve_release_canary(c["id"], "verified_pass", verdict)
                self.store.record_omni_event(
                    domain="code",
                    source="canary",
                    kind="code.canary_verified",
                    title=f"Release canary baseline established: {c['repo']} {c['tag_or_sha']}",
                    summary="Skipped false regression on uninitialized startup baseline",
                    severity="ok",
                    repo=c["repo"],
                    ref_sha=c["tag_or_sha"],
                    causal_group=f"release:{c['repo']}:{c['tag_or_sha']}",
                    dedup_key=f"canary-ok:{c['dedup_key']}",
                )
                results.append({"id": c["id"], "status": "verified_pass", **verdict})
                continue
            base_fail = int(base.get("fail_count") or 0)
            base_fps = set(base.get("unexpected_fps") or [])
            if known_repos and unexpected_clusters:
                scoped_fps = {
                    str(cl.get("fingerprint") or "")
                    for cl in unexpected_clusters
                    if isinstance(cl, dict)
                    and cl.get("fingerprint")
                    and (
                        resolve_target_route(str(cl.get("app") or ""), "log-fingerprint", self.manifest, known_repos)["repo"].lower()
                        == str(c["repo"]).lower()
                    )
                }
                cur_fps = scoped_fps
            else:
                cur_fps = set(cur["unexpected_fps"])
            new_fps = sorted(cur_fps - base_fps)
            fail_delta = int(cur["fail_count"]) - base_fail
            if fail_delta > 0 or new_fps:
                verdict = {
                    "fail_delta": fail_delta,
                    "new_fingerprints": new_fps[:10],
                    "checked_at": now_iso,
                }
                self.store.resolve_release_canary(c["id"], "regression_detected", verdict)
                self.store.record_omni_event(
                    domain="code",
                    source="canary",
                    kind="code.canary_regression",
                    title=f"Release regression detected: {c['repo']} {c['tag_or_sha']}",
                    summary=f"fail_delta={fail_delta:+d}, new_fps={len(new_fps)}",
                    severity="bad",
                    repo=c["repo"],
                    ref_sha=c["tag_or_sha"],
                    causal_group=f"release:{c['repo']}:{c['tag_or_sha']}",
                    dedup_key=f"canary-reg:{c['dedup_key']}",
                    payload=verdict,
                )
                self.store.upsert_governed_task(
                    dedup_key=f"canary:{c['repo']}:{c['tag_or_sha']}",
                    stage="inspect",
                    category="canary-regression",
                    priority="P1",
                    autonomy_level="L2_GITOPS_PR",
                    target=c["repo"],
                    title=f"Post-release regression on {c['repo']} {c['tag_or_sha']}",
                    detail=f"Canary check found fail_delta={fail_delta:+d}, new fingerprints={new_fps[:5]}",
                    evidence={"canary": c, "verdict": verdict},
                )
                results.append({"id": c["id"], "status": "regression_detected", **verdict})
            else:
                verdict = {"fail_delta": fail_delta, "new_fingerprints": [], "checked_at": now_iso}
                self.store.resolve_release_canary(c["id"], "verified_pass", verdict)
                self.store.record_omni_event(
                    domain="code",
                    source="canary",
                    kind="code.canary_verified",
                    title=f"Release canary verified: {c['repo']} {c['tag_or_sha']}",
                    summary="Zero new probe failures or unexpected SLS fingerprints",
                    severity="ok",
                    repo=c["repo"],
                    ref_sha=c["tag_or_sha"],
                    causal_group=f"release:{c['repo']}:{c['tag_or_sha']}",
                    dedup_key=f"canary-ok:{c['dedup_key']}",
                )
                results.append({"id": c["id"], "status": "verified_pass", **verdict})
        return results

    def sync_code_domain(self) -> dict[str, Any]:
        if not self.workspace_root:
            return {"repo_count": 0, "bundles": 0}
        report = scan_fleet_policies(self.workspace_root, self.manifest)
        new_commits = 0
        new_tags = 0
        for r in report["repos"]:
            prev = self.store.upsert_repo_snapshot(
                {
                    "repo": r["repo"],
                    "path": r["path"],
                    "remote_host": r["remote_host"],
                    "branch": r["branch"],
                    "head_sha": r["head_sha"],
                    "head_subject": r["head_subject"],
                    "head_ts": r["head_ts"],
                    "latest_tag": r["latest_tag"],
                    "commits_7d": r["commits_7d"],
                    "dirty_count": r["dirty_count"],
                    "worktrees": r["worktrees"],
                    "ci_platforms": r["ci_platforms"],
                    "health_score": r["health_score"],
                    "findings": r["policy_summary"],
                }
            )
            if prev["prev_sha"] and r["head_sha"] and prev["prev_sha"] != r["head_sha"]:
                new_commits += 1
                self.store.record_omni_event(
                    domain="code",
                    source="git",
                    kind="code.commit",
                    title=f"Commit on {r['repo']} ({r['branch']})",
                    summary=r["head_subject"],
                    severity="info",
                    repo=r["repo"],
                    ref_sha=r["head_sha"],
                    causal_group=f"repo:{r['repo']}",
                    dedup_key=f"git-commit:{r['repo']}:{r['head_sha']}",
                )
            if prev["prev_tag"] and r["latest_tag"] and prev["prev_tag"] != r["latest_tag"]:
                new_tags += 1
                self.register_release_canary(r["repo"], r["latest_tag"])
                self.store.record_omni_event(
                    domain="code",
                    source="git",
                    kind="code.release_tag",
                    title=f"Release tag {r['latest_tag']} on {r['repo']}",
                    summary=f"5m post-release canary watching ({r['head_subject']})",
                    severity="ok",
                    repo=r["repo"],
                    ref_sha=r["latest_tag"],
                    causal_group=f"release:{r['repo']}:{r['latest_tag']}",
                    dedup_key=f"git-tag:{r['repo']}:{r['latest_tag']}",
                )

        # Upsert <=1 aggregated policy-bundle optimization task per repo (respecting 14d mutes).
        bundles_upserted = 0
        active_bundle_keys: set[str] = set()
        for b in report["bundles"]:
            active_bundle_keys.add(str(b["dedup_key"]))
            tid = self.store.upsert_governed_task(
                dedup_key=b["dedup_key"],
                stage="optimize",
                category=b["category"],
                priority=b["priority"],
                autonomy_level=b["level"],
                target=b["target"],
                title=b["title"],
                detail=b["detail"],
                evidence={"recommendation": b, "issues": b["issues"]},
            )
            if tid:
                bundles_upserted += 1
        if report["repo_count"] > 0:
            self.store.auto_resolve_by_prefix(
                "opt:policy-bundle:",
                active_bundle_keys,
                verified_by="policy_clean",
                summary="All 7 policy checks passing",
            )

        return {
            "repo_count": report["repo_count"],
            "repos_with_ci": report["repos_with_ci"],
            "repos_dirty": report["repos_dirty"],
            "new_commits": new_commits,
            "new_tags": new_tags,
            "bundles": bundles_upserted,
            "rule_summary": report["rule_summary"],
        }

    def sync_acahti_domains(self) -> dict[str, Any]:
        bridge = self._bridge()
        if bridge is None:
            return {"enabled": False}
        st = self.settings()
        stats = {"pipelines": 0, "auto_reruns": 0, "work_items": 0, "woke_items": 0, "argos_fails": 0, "approvals": 0, "breaches": 0}

        # Domain 2: Pipelines (latest per (repo, ref) -> green auto-closes prior failures, L1 transient auto-rerun once + healing state)
        try:
            pipes = bridge.list_pipelines(limit=30)
            stats["pipelines"] = len(pipes)
            latest_pipes: dict[tuple[str, str], dict[str, Any]] = {}
            for p in pipes:
                if not isinstance(p, dict):
                    continue
                full_repo = str(p.get("repo") or "")
                ref_key = str(p.get("ref") or p.get("branch") or "")
                num = int(p.get("number") or 0)
                if not full_repo:
                    continue
                prev = latest_pipes.get((full_repo, ref_key))
                if prev is None or num > int(prev.get("number") or 0):
                    latest_pipes[(full_repo, ref_key)] = p

            for p in latest_pipes.values():
                full_repo = str(p.get("repo") or "")
                owner, _, repo_name = full_repo.partition("/")
                short = repo_name or owner
                num = int(p.get("number") or 0)
                pstatus = str(p.get("status") or "").lower()
                event = str(p.get("event") or "")
                ref = str(p.get("ref") or p.get("branch") or "")
                if pstatus == "success":
                    if num:
                        self.store.auto_resolve_pipeline_tasks(
                            full_repo,
                            max_number=num,
                            verified_by="pipeline_green",
                            summary=f"{full_repo} #{num} ({ref or 'default'}) passed",
                        )
                    if event == "tag" or ref.startswith("refs/tags/"):
                        tag = ref.removeprefix("refs/tags/")
                        if tag:
                            self.register_release_canary(short, tag)
                elif pstatus in ("failed", "failure", "error") and owner and repo_name and num:
                    log_tail = ""
                    try:
                        log_tail = sanitize_runner_text(bridge.get_pipeline_log(owner, repo_name, num, tail_lines=80), 1200)
                    except Exception:
                        log_tail = ""
                    rerun_key = f"rerun:{full_repo}:{num}"
                    prio = "P1" if str(p.get("branch") or "") in ("main", "master", "prod") else "P2"
                    pipe_ev = {"pipeline": {"repo": full_repo, "number": num, "branch": p.get("branch"), "commit": p.get("commit"), "log_tail": log_tail}}
                    if st.auto_heal_l1 and _TRANSIENT_CI_RE.search(log_tail) and not self.store.get_meta(rerun_key):
                        try:
                            bridge.rerun_pipeline(owner, repo_name, num)
                            self.store.set_meta(rerun_key, "1")
                            stats["auto_reruns"] += 1
                            self.store.mark_task_healing(
                                f"pipe-fail:{full_repo}:{num}",
                                action="l1_auto_rerun",
                                summary=f"Transient CI failure detected; triggered L1 auto-rerun #{num}",
                                target=short,
                                title=f"Pipeline #{num} failed on {short}",
                                priority=prio,
                                evidence=pipe_ev,
                                meta={"pipeline_repo": full_repo, "pipeline_number": num},
                            )
                            self.store.record_omni_event(
                                domain="pipeline",
                                source="acahti_api",
                                kind="pipeline.auto_rerun",
                                title=f"L1 auto-rerun {full_repo} #{num}",
                                summary="Transient network/registry failure detected",
                                severity="warning",
                                repo=short,
                                ref_sha=str(p.get("commit") or "")[:12],
                                causal_group=f"repo:{short}",
                                dedup_key=f"pipe-rerun:{full_repo}:{num}",
                            )
                        except Exception:
                            pass
                    else:
                        self.store.record_omni_event(
                            domain="pipeline",
                            source="acahti_api",
                            kind="pipeline.failed",
                            title=f"Pipeline failed: {full_repo} #{num}",
                            summary=sanitize_runner_text(str(p.get("message") or log_tail)[:220], 220),
                            severity="bad",
                            repo=short,
                            ref_sha=str(p.get("commit") or "")[:12],
                            causal_group=f"repo:{short}",
                            dedup_key=f"pipe-fail:{full_repo}:{num}",
                            dedup_window_s=3600,
                        )
                        self.store.upsert_governed_task(
                            dedup_key=f"pipe-fail:{full_repo}:{num}",
                            stage="inspect",
                            category="pipeline-failure",
                            priority=prio,
                            autonomy_level="L2_GITOPS_PR",
                            target=short,
                            title=f"Pipeline #{num} failed on {short}",
                            detail=log_tail[:300] or str(p.get("message") or "CI pipeline failed"),
                            evidence=pipe_ev,
                        )
        except Exception:
            pass

        # Domain 3: Work items (new bugs/ops, blocked, verify_failed auto-wake)
        try:
            items = bridge.list_work_items(limit=25)
            stats["work_items"] = len(items)
            active_tasks_by_item = {
                int(t["acahti_item_id"]): t
                for t in self.store.list_tasks(limit=200)
                if t.get("acahti_item_id") is not None
            }
            for it in items:
                if not isinstance(it, dict) or not it.get("id"):
                    continue
                iid = int(it["id"])
                itype = str(it.get("type") or "")
                istatus = str(it.get("status") or "")
                blocked = bool(it.get("blocked_reason") or istatus == "blocked")
                if itype in ("bug", "ops") or blocked:
                    self.store.record_omni_event(
                        domain="work",
                        source="acahti_api",
                        kind="item.blocked" if blocked else f"item.{itype}",
                        title=f"I-{iid} [{itype}/{istatus}] {str(it.get('title') or '')[:90]}",
                        summary=sanitize_runner_text(str(it.get("blocked_reason") or it.get("description") or ""), 200),
                        severity="warning" if blocked else "info",
                        item_id=iid,
                        causal_group=f"item:{iid}",
                        dedup_key=f"item:{iid}:{istatus}:{'blk' if blocked else 'ok'}",
                        dedup_window_s=3600,
                    )
                linked = active_tasks_by_item.get(iid)
                if linked and istatus == "in_progress" and linked.get("runner_status") == "idle":
                    wake_key = f"wake-verify:{iid}:{it.get('updated_at') or ''}"
                    if it.get("verify_failed") or (str(it.get("last_verify_status") or "") == "failed"):
                        if not self.store.get_meta(wake_key):
                            try:
                                self.orchestrator.wake_task(
                                    linked["id"],
                                    f"Verification failed on Acahti I-{iid}; inspect reporter feedback and fix.",
                                )
                                self.store.set_meta(wake_key, "1")
                                stats["woke_items"] += 1
                                self.store.record_omni_event(
                                    domain="work",
                                    source="acahti_api",
                                    kind="work.verify_failed_woke",
                                    title=f"Auto-woke session for rejected I-{iid}",
                                    severity="warning",
                                    item_id=iid,
                                    causal_group=f"item:{iid}",
                                    dedup_key=wake_key,
                                )
                            except Exception:
                                pass
        except Exception:
            pass

        # Domain 4: Argos runs across all suites (latest per (slug, env) -> governed task / auto-close)
        try:
            runs = bridge.list_all_argos_runs(limit=30)
            latest_argos: dict[tuple[str, str], dict[str, Any]] = {}
            for r in runs:
                if not isinstance(r, dict):
                    continue
                slug = str(r.get("slug") or "suite").strip()
                env = str(r.get("env") or "default").strip()
                if slug in ("mothowl", "mothowl-inspect"):
                    continue
                key = (slug, env)
                if key not in latest_argos:
                    latest_argos[key] = r
            for (slug, env), r in latest_argos.items():
                rstatus = str(r.get("status") or "").lower()
                sid = str(r.get("sid") or "")
                dk = f"argos-suite:{slug}:{env}"
                if rstatus == "pass":
                    self.store.auto_resolve_tasks(
                        [dk],
                        verified_by="argos_green",
                        summary=f"Argos {slug} ({env}) #{sid} passed",
                        evidence={"sid": sid, "slug": slug, "env": env},
                    )
                    continue
                if rstatus != "fail":
                    continue
                stats["argos_fails"] += 1
                self.store.record_omni_event(
                    domain="argos",
                    source="acahti_api",
                    kind="argos.failed",
                    title=f"Argos run #{sid} failed ({slug})",
                    summary=f"env={env} packs={','.join(r.get('packs') or [])}",
                    severity="bad",
                    ref_sha=sid,
                    causal_group=f"argos:{sid}",
                    dedup_key=f"argos-fail:{sid}",
                    dedup_window_s=3600,
                )
                self.store.upsert_governed_task(
                    dedup_key=dk,
                    stage="inspect",
                    category="argos-regression",
                    priority="P1",
                    autonomy_level="L2_GITOPS_PR",
                    target="argos-pack",
                    title=f"Argos suite failed: {slug} ({env})",
                    detail=f"Run #{sid} failed on env={env}",
                    evidence={"argos": r, "slug": slug, "env": env},
                    argos_sid=sid,
                )
        except Exception:
            pass

        # Domain 5: Approvals L0 secret/IP pre-flight scan (sign-off stays L3_HUMAN_APPROVAL)
        try:
            approvals = bridge.list_work_items(view="to_approve", limit=20)
            stats["approvals"] = len(approvals)
            for ap in approvals:
                if not isinstance(ap, dict) or not ap.get("id"):
                    continue
                aid = int(ap["id"])
                blob = f"{ap.get('title') or ''}\n{ap.get('description') or ''}"
                has_secret = redact_secrets(blob) != blob
                has_ip = bool(_PRIVATE_IP_RE.search(blob))
                sev = "warning" if (has_secret or has_ip) else "info"
                flags: list[str] = []
                if has_secret:
                    flags.append("possible_secret")
                if has_ip:
                    flags.append("private_ip")
                self.store.record_omni_event(
                    domain="approval_docs",
                    source="acahti_api",
                    kind="approval.precheck",
                    title=f"Approval pre-check I-{aid}: {'WARN ' + ','.join(flags) if flags else 'clean'}",
                    summary=str(ap.get("title") or "")[:180],
                    severity=sev,
                    item_id=aid,
                    causal_group=f"item:{aid}",
                    dedup_key=f"approval-pre:{aid}:{','.join(flags) or 'ok'}",
                    dedup_window_s=3600,
                )
        except Exception:
            pass

        # Domain 6: Team Metric breaches (auto-file Acahti ops governance card & auto-close on recovery)
        try:
            metrics = bridge.list_team_metrics(window="7d")
            fallback_thresh = {
                "pipeline_failure_rate": ("gt", 0.25),
                "rejection_rate": ("gt", 0.20),
                "argos_pass_rate": ("lt", 0.85),
            }
            breached_keys: set[str] = set()
            proj_default = self.orchestrator.settings().acahti_project
            for m in metrics:
                if not isinstance(m, dict) or not m.get("enabled", True):
                    continue
                key = str(m.get("key") or "")
                cur = m.get("current") if isinstance(m.get("current"), dict) else {}
                val = cur.get("value")
                sample = int(cur.get("sample") or 0)
                if val is None or sample < 3:
                    continue
                thresh = m.get("threshold")
                direction = str(m.get("direction") or "")
                breached = False
                if thresh is not None:
                    if direction == "up" and float(val) < float(thresh):
                        breached = True
                    elif direction == "down" and float(val) > float(thresh):
                        breached = True
                elif key in fallback_thresh:
                    op, lim = fallback_thresh[key]
                    breached = (float(val) > lim) if op == "gt" else (float(val) < lim)
                if breached:
                    dk = f"opt:metric:{key}"
                    breached_keys.add(dk)
                    stats["breaches"] += 1
                    self.store.record_omni_event(
                        domain="metrics_cost",
                        source="acahti_api",
                        kind="metric.breach",
                        title=f"Metric breach: {key}={val} (sample={sample})",
                        summary=str(m.get("description") or ""),
                        severity="warning",
                        causal_group=f"metric:{key}",
                        dedup_key=f"metric:{key}:{_utc_now().date().isoformat()}",
                        dedup_window_s=3600 * 6,
                    )
                    tid = self.store.upsert_governed_task(
                        dedup_key=dk,
                        stage="optimize",
                        category="metric-breach",
                        priority="P2",
                        autonomy_level="L1_SAFE_HEAL",
                        target=key,
                        title=f"Team metric breach: {key}={round(float(val), 2)}",
                        detail=f"7d metric {key} breached threshold (sample={sample})",
                        evidence={"recommendation": {"category": "metric-breach", "metric": m}},
                    )
                    if tid and st.auto_heal_l1 and hasattr(bridge, "create_governance_item"):
                        task_obj = self.store.get_task(tid)
                        if task_obj and task_obj.get("acahti_item_id") is None:
                            try:
                                body = (
                                    f"Mothowl 7d team metric governance follow-up.\n\n"
                                    f"- Metric: `{key}`\n- Current value: `{val}` (sample={sample})\n"
                                    f"- Threshold: `{thresh}` ({direction})\n"
                                    f"- Auto-closure: Mothowl closes this card once the 7d metric returns within threshold."
                                )
                                item_id = bridge.create_governance_item(task_obj, proj_default, body)
                                self.store.update_task(
                                    tid,
                                    runner_backend="acahti_delegate",
                                    runner_status="idle",
                                    acahti_item_id=item_id,
                                )
                            except Exception:
                                pass
            if metrics:
                self.store.auto_resolve_by_prefix(
                    "opt:metric:",
                    breached_keys,
                    verified_by="metric_recovered",
                    summary="7d team metric returned within threshold",
                )
        except Exception:
            pass

        return {"enabled": True, **stats}

    def evaluate_dispatch_governor(self) -> list[dict[str, Any]]:
        """4-valve L2 auto-dispatch governor: priority, concurrency, daily budget, per-repo PR cap."""
        st = self.settings()
        if not (st.enabled and st.auto_dispatch_l2):
            return []
        cfg = self.orchestrator.settings()
        if self.orchestrator.active_backend(cfg) == "unconfigured":
            return []
        today_iso = _utc_now().replace(hour=0, minute=0, second=0).isoformat()
        dispatched_today = self.store.count_dispatched_since(today_iso)
        metrics = self.store.pipeline_metrics()
        active_slots = int(metrics.get("active_sessions") or 0)
        dispatched: list[dict[str, Any]] = []

        allow_all = "*" in st.allowlist_repos
        allow_lower = {r.lower() for r in st.allowlist_repos}
        known_repos = {str(r["repo"]) for r in self.store.list_repo_snapshots()}

        for task in self.store.list_tasks(status="open", limit=120):
            if active_slots >= cfg.max_concurrent:
                break
            if dispatched_today >= st.daily_dispatch_budget:
                break
            if task.get("autonomy_level") != "L2_GITOPS_PR":
                continue
            target = str(task.get("target") or "").strip()
            cat = str(task.get("category") or "").strip().lower()
            if cat in ("probe", "log-fingerprint") and int(task.get("hit_count") or 1) < 2:
                continue
            route = resolve_target_route(target, cat, self.manifest, known_repos)
            resolved_repo = route["repo"]
            if not resolved_repo:
                continue
            if not allow_all and resolved_repo.lower() not in allow_lower and target.lower() not in allow_lower:
                continue
            if self.store.is_muted(task["dedup_key"]):
                continue
            if self.store.repo_has_active_pr_task(resolved_repo) or self.store.repo_has_active_pr_task(target):
                continue
            try:
                updated = self.orchestrator.dispatch_task(int(task["id"]))
                active_slots += 1
                dispatched_today += 1
                self.store.record_omni_event(
                    domain="metrics_cost",
                    source="governor",
                    kind="governor.auto_dispatched",
                    title=f"Auto-dispatched {updated['ref']} -> {resolved_repo}",
                    summary=f"slot {active_slots}/{cfg.max_concurrent} · daily {dispatched_today}/{st.daily_dispatch_budget}",
                    severity="info",
                    repo=resolved_repo,
                    dedup_key=f"gov:{updated['id']}:{today_iso}",
                )
                dispatched.append({"task_id": updated["id"], "ref": updated["ref"], "target": resolved_repo})
            except Exception as exc:
                self.store.record_omni_event(
                    domain="metrics_cost",
                    source="governor",
                    kind="governor.dispatch_error",
                    title=f"Auto-dispatch failed for {task['ref']}",
                    summary=sanitize_runner_text(str(exc), 180),
                    severity="warning",
                    repo=target,
                )
                break
        return dispatched

    def ingest_repo_scan(self, payload: dict[str, Any]) -> dict[str, Any]:
        """Ingest repo snapshots and policy bundles pushed from an external workspace scan."""
        repos = payload.get("repos") or []
        bundles = payload.get("bundles") or []
        if not isinstance(repos, list) or not isinstance(bundles, list):
            raise ValueError("repos and bundles must be lists")
        ingested = 0
        new_commits = 0
        new_tags = 0
        for r in repos:
            if not isinstance(r, dict) or not str(r.get("repo") or "").strip():
                continue
            repo_name = str(r["repo"]).strip()
            findings = r.get("policy_summary") or r.get("findings") or {}
            if not isinstance(findings, dict):
                findings = {"rules": r.get("rules") or {}, "issues": r.get("findings") or []}
            prev = self.store.upsert_repo_snapshot(
                {
                    "repo": repo_name,
                    "path": str(r.get("path") or ""),
                    "remote_host": str(r.get("remote_host") or ""),
                    "branch": str(r.get("branch") or ""),
                    "head_sha": str(r.get("head_sha") or ""),
                    "head_subject": str(r.get("head_subject") or ""),
                    "head_ts": r.get("head_ts") or "",
                    "latest_tag": str(r.get("latest_tag") or ""),
                    "commits_7d": int(r.get("commits_7d") or 0),
                    "dirty_count": int(r.get("dirty_count") or 0),
                    "worktrees": int(r.get("worktrees") or 0),
                    "ci_platforms": list(r.get("ci_platforms") or []),
                    "health_score": int(r.get("health_score") or 0),
                    "findings": findings,
                }
            )
            ingested += 1
            head_sha = str(r.get("head_sha") or "")
            if prev["prev_sha"] and head_sha and prev["prev_sha"] != head_sha:
                new_commits += 1
                self.store.record_omni_event(
                    domain="code",
                    source="push_ingest",
                    kind="code.commit",
                    title=f"Commit on {repo_name} ({r.get('branch') or ''})",
                    summary=str(r.get("head_subject") or ""),
                    severity="info",
                    repo=repo_name,
                    ref_sha=head_sha,
                    causal_group=f"repo:{repo_name}",
                    dedup_key=f"git-commit:{repo_name}:{head_sha}",
                )
            latest_tag = str(r.get("latest_tag") or "")
            if prev["prev_tag"] and latest_tag and prev["prev_tag"] != latest_tag:
                new_tags += 1
                self.register_release_canary(repo_name, latest_tag)
                self.store.record_omni_event(
                    domain="code",
                    source="push_ingest",
                    kind="code.release_tag",
                    title=f"Release tag {latest_tag} on {repo_name}",
                    summary=f"5m post-release canary watching ({r.get('head_subject') or ''})",
                    severity="ok",
                    repo=repo_name,
                    ref_sha=latest_tag,
                    causal_group=f"release:{repo_name}:{latest_tag}",
                    dedup_key=f"git-tag:{repo_name}:{latest_tag}",
                )

        bundles_upserted = 0
        ingested_repos = {str(r["repo"]).strip() for r in repos if isinstance(r, dict) and str(r.get("repo") or "").strip()}
        active_bundle_keys: set[str] = set()
        for b in bundles:
            if not isinstance(b, dict) or not str(b.get("dedup_key") or "").strip():
                continue
            dk = str(b["dedup_key"])
            active_bundle_keys.add(dk)
            tid = self.store.upsert_governed_task(
                dedup_key=dk,
                stage="optimize",
                category=str(b.get("category") or "policy-bundle"),
                priority=str(b.get("priority") or "P3"),
                autonomy_level=str(b.get("level") or "L2_GITOPS_PR"),
                target=str(b.get("target") or ""),
                title=str(b.get("title") or ""),
                detail=str(b.get("detail") or ""),
                evidence={"recommendation": b, "issues": b.get("issues") or []},
            )
            if tid:
                bundles_upserted += 1
        if ingested_repos:
            self.store.auto_resolve_by_prefix(
                "opt:policy-bundle:",
                active_bundle_keys,
                verified_by="policy_clean",
                summary="All 7 policy checks passing",
                only_targets=ingested_repos,
            )

        now_iso = _utc_now().isoformat()
        self.last_sync_at = now_iso
        self.store.set_meta("last_omni_sync_at", now_iso)
        return {
            "ok": True,
            "ingested_repos": ingested,
            "bundles": bundles_upserted,
            "new_commits": new_commits,
            "new_tags": new_tags,
        }

    def sync_remote_acahti_repos(self) -> dict[str, Any]:
        """Shallowly mirror remote Acahti repos into workspace_root without storing credentials."""
        bridge = self._bridge()
        if bridge is None or not self.workspace_root:
            return {"synced": 0, "skipped": 0, "errors": 0}
        cfg = self.orchestrator.settings()
        root = Path(self.workspace_root).expanduser()
        root.mkdir(parents=True, exist_ok=True)
        try:
            repos = bridge.list_repos(limit=200)
        except Exception as exc:
            return {"synced": 0, "skipped": 0, "errors": 1, "error": sanitize_runner_text(str(exc), 180)}

        sub_env = {
            **os.environ,
            "GIT_TERMINAL_PROMPT": "0",
            "GIT_CONFIG_COUNT": "1",
            "GIT_CONFIG_KEY_0": "http.extraHeader",
            "GIT_CONFIG_VALUE_0": f"Authorization: Bearer {cfg.acahti_token}",
        }
        synced = 0
        skipped = 0
        errors = 0
        for item in repos:
            name = str(item.get("name") or "").strip()
            clone_url = str(item.get("clone_url") or "").strip()
            if not name or "/" in name or ".." in name or not clone_url.startswith("https://"):
                continue
            ts_val = str(item.get("updated") or "").strip()
            dest = root / name
            meta_key = f"remote_repo_ts:{name}"
            if (dest / ".git").exists() and ts_val and self.store.get_meta(meta_key) == ts_val:
                skipped += 1
                continue
            branch = str(item.get("default_branch") or "").strip()
            try:
                if (dest / ".git").exists():
                    cmd = [
                        "git",
                        "-C",
                        str(dest),
                        "fetch",
                        "--depth=1",
                        "--filter=blob:limit=131072",
                        "origin",
                    ]
                    if branch:
                        cmd.append(branch)
                    proc = subprocess.run(cmd, env=sub_env, capture_output=True, text=True, timeout=20)
                    if proc.returncode == 0:
                        subprocess.run(
                            ["git", "-C", str(dest), "reset", "--hard", "FETCH_HEAD"],
                            env=sub_env,
                            capture_output=True,
                            text=True,
                            timeout=10,
                        )
                else:
                    cmd = [
                        "git",
                        "clone",
                        "--depth=1",
                        "--single-branch",
                        "--filter=blob:limit=131072",
                    ]
                    if branch:
                        cmd.extend(["--branch", branch])
                    cmd.extend([clone_url, str(dest)])
                    proc = subprocess.run(cmd, env=sub_env, capture_output=True, text=True, timeout=20)
                if proc.returncode == 0:
                    if ts_val:
                        self.store.set_meta(meta_key, ts_val)
                    synced += 1
                else:
                    errors += 1
            except Exception:
                errors += 1
        return {"synced": synced, "skipped": skipped, "errors": errors}

    def run_cycle(self) -> dict[str, Any]:
        """Run one complete 7-domain Omni-Watch cycle (non-overlapping)."""
        if not self._sync_lock.acquire(blocking=False):
            return {"skipped": True, "reason": "sync already running"}
        try:
            remote_repos: dict[str, Any] = {}
            if self.settings().sync_remote_repos:
                remote_repos = self.sync_remote_acahti_repos()
            code = self.sync_code_domain()
            canaries = self.evaluate_canaries()
            acahti = self.sync_acahti_domains()
            synced_tasks = self.orchestrator.sync_active_tasks()
            closed_items = self.orchestrator.close_linked_acahti_items(
                self.store.drain_resolved_linked_items()
            )
            dispatched = self.evaluate_dispatch_governor()
            now_iso = _utc_now().isoformat()
            self.last_sync_at = now_iso
            self.store.set_meta("last_omni_sync_at", now_iso)
            self.store.record_event(
                "omni.synced",
                "system",
                f"Omni sync: {code.get('repo_count', 0)} repos · {len(canaries)} canaries · {len(synced_tasks)} synced · {closed_items} closed · {len(dispatched)} dispatched",
                status="ok",
            )
            out: dict[str, Any] = {
                "code": code,
                "canaries": canaries,
                "acahti": acahti,
                "synced_tasks": len(synced_tasks),
                "closed_items": closed_items,
                "dispatched": dispatched,
            }
            if remote_repos:
                out["remote_repos"] = remote_repos
            return out
        finally:
            self._sync_lock.release()

    def _webhook_secret(self) -> str:
        st = self.settings()
        return os.environ.get(st.webhook_secret_env, "").strip()

    def ingest_acahti_webhook(
        self,
        raw_body: bytes,
        signature: str,
        event_header: str = "",
    ) -> tuple[bool, dict[str, Any]]:
        secret = self._webhook_secret()
        if secret and not verify_hmac_webhook(raw_body, signature, secret):
            return (False, {"error": "invalid webhook signature"})
        payload = json.loads(raw_body.decode("utf-8") or "{}") if raw_body else {}
        if not isinstance(payload, dict):
            payload = {}
        ev = event_header or str(payload.get("event") or payload.get("type") or "report.alert")
        domain = _map_acahti_event_domain(ev)
        text = sanitize_runner_text(
            str(payload.get("title") or payload.get("summary") or payload.get("note") or payload.get("message") or ev),
            240,
        )
        repo = str(payload.get("repo") or "").split("/")[-1]
        eid = self.store.record_omni_event(
            domain=domain,
            source="acahti_webhook",
            kind=ev,
            title=f"[Webhook] {ev}",
            summary=text,
            severity="warning" if "alert" in ev or "fail" in ev else "info",
            repo=repo,
            causal_group=f"repo:{repo}" if repo else "webhook:acahti",
            payload=payload,
        )
        return (True, {"ok": True, "event_id": eid, "domain": domain})

    def ingest_github_webhook(
        self,
        raw_body: bytes,
        signature: str,
        event_header: str = "",
    ) -> tuple[bool, dict[str, Any]]:
        secret = self._webhook_secret()
        if secret and not verify_hmac_webhook(raw_body, signature, secret):
            return (False, {"error": "invalid github webhook signature"})
        payload = json.loads(raw_body.decode("utf-8") or "{}") if raw_body else {}
        if not isinstance(payload, dict):
            payload = {}
        ev = (event_header or "push").lower()
        repo_obj = payload.get("repository") if isinstance(payload.get("repository"), dict) else {}
        repo = str(repo_obj.get("name") or "")
        domain = "pipeline" if ev == "workflow_run" else "code"
        sha = str(payload.get("after") or "")[:12]
        if ev == "release" and isinstance(payload.get("release"), dict):
            tag = str(payload["release"].get("tag_name") or "")
            if repo and tag:
                self.register_release_canary(repo, tag)
                sha = tag
        eid = self.store.record_omni_event(
            domain=domain,
            source="github_webhook",
            kind=f"github.{ev}",
            title=f"[GitHub] {ev} · {repo or 'repo'}",
            summary=sanitize_runner_text(str(payload.get("action") or sha or ev), 180),
            severity="info",
            repo=repo,
            ref_sha=sha,
            causal_group=f"repo:{repo}" if repo else "webhook:github",
            payload={"event": ev, "repo": repo, "ref": payload.get("ref")},
        )
        return (True, {"ok": True, "event_id": eid, "domain": domain})

    def quota_usage(self) -> dict[str, Any]:
        st = self.settings()
        cfg = self.orchestrator.settings()
        today_iso = _utc_now().replace(hour=0, minute=0, second=0).isoformat()
        metrics = self.store.pipeline_metrics()
        return {
            "active_sessions": int(metrics.get("active_sessions") or 0),
            "max_concurrent": cfg.max_concurrent,
            "dispatched_today": self.store.count_dispatched_since(today_iso),
            "daily_dispatch_budget": st.daily_dispatch_budget,
            "per_repo_open_pr_cap": st.per_repo_open_pr_cap,
            "dismiss_cooldown_days": st.dismiss_cooldown_days,
        }

    def summary(self) -> dict[str, Any]:
        sse = self._sse.status() if self._sse else {"enabled": False, "connected": False, "cursor": "", "events_received": 0, "last_event_at": "", "last_error": ""}
        snaps = self.store.list_repo_snapshots()
        return {
            "last_sync_at": self.last_sync_at,
            "sse": sse,
            "repo_count": len(snaps),
            "domain_counts": self.store.omni_domain_counts(),
            "quota": self.quota_usage(),
            "watching_canaries": sum(1 for c in self.store.list_release_canaries(limit=30) if c["status"] == "watching"),
        }

    def snapshot(self, *, domain: str = "", repo: str = "") -> dict[str, Any]:
        sse = self._sse.status() if self._sse else {"enabled": False, "connected": False, "cursor": "", "events_received": 0, "last_event_at": "", "last_error": ""}
        return {
            "settings": self.settings().to_dict(),
            "sse_status": sse,
            "last_sync_at": self.last_sync_at,
            "domain_counts": self.store.omni_domain_counts(),
            "domains": list(OMNI_DOMAINS),
            "quota_usage": self.quota_usage(),
            "events": self.store.list_omni_events(domain=domain, repo=repo, limit=80),
            "repo_matrix": self.store.list_repo_snapshots(),
            "canaries": self.store.list_release_canaries(limit=20),
        }
