"""SQLite lifecycle store for Mothowl (/motou/) inspections, ops tasks, and optimizations."""

import datetime
import json
import re
import sqlite3
import threading
from pathlib import Path
from typing import Any

from mothowl.fingerprint import is_benign_log_noise, structured_level_if_present
from mothowl.taxonomy import TYPE_CATALOG, category_to_type_key

_SEEN_PREFIX_RE = re.compile(r"^Seen\s+\d+x:\s*", re.IGNORECASE)


def _utc_now() -> str:
    return datetime.datetime.now(tz=datetime.timezone.utc).replace(microsecond=0).isoformat()


_SCHEMA = """
CREATE TABLE IF NOT EXISTS dispatches (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    dispatch_key TEXT NOT NULL,
    source_kind TEXT NOT NULL CHECK (source_kind IN ('item', 'patrol', 'playbook')),
    ref TEXT NOT NULL,
    title TEXT NOT NULL,
    target TEXT NOT NULL,
    item_id INTEGER,
    task_id INTEGER,
    brief_json TEXT NOT NULL,
    state TEXT NOT NULL DEFAULT 'queued',
    workspace_id TEXT NOT NULL DEFAULT '',
    session_id TEXT NOT NULL DEFAULT '',
    session_url TEXT NOT NULL DEFAULT '',
    waiting_kind TEXT NOT NULL DEFAULT '',
    waiting_prompt TEXT NOT NULL DEFAULT '',
    agent TEXT NOT NULL DEFAULT '',
    model TEXT NOT NULL DEFAULT '',
    fallback_used INTEGER NOT NULL DEFAULT 0,
    last_error TEXT NOT NULL DEFAULT '',
    idle_since REAL,
    started_at TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS dispatch_latest ON dispatches (dispatch_key, id DESC);
CREATE UNIQUE INDEX IF NOT EXISTS dispatch_active_key ON dispatches (dispatch_key)
    WHERE state NOT IN ('failed', 'archived');
CREATE INDEX IF NOT EXISTS dispatch_state ON dispatches (state, id);

CREATE TABLE IF NOT EXISTS inspection_runs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    stamp TEXT NOT NULL,
    env TEXT NOT NULL,
    status TEXT NOT NULL,
    pass_count INTEGER NOT NULL DEFAULT 0,
    fail_count INTEGER NOT NULL DEFAULT 0,
    skip_count INTEGER NOT NULL DEFAULT 0,
    min_tls_days INTEGER,
    sls_apps INTEGER NOT NULL DEFAULT 0,
    sls_total_lines INTEGER NOT NULL DEFAULT 0,
    unexpected_clusters INTEGER NOT NULL DEFAULT 0,
    suppressed_clusters INTEGER NOT NULL DEFAULT 0,
    expired_clusters INTEGER NOT NULL DEFAULT 0,
    argos_sid TEXT NOT NULL DEFAULT '',
    argos_url TEXT NOT NULL DEFAULT '',
    payload_json TEXT NOT NULL,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS optimization_runs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    repo_count INTEGER NOT NULL DEFAULT 0,
    repos_with_ci INTEGER NOT NULL DEFAULT 0,
    repos_dirty INTEGER NOT NULL DEFAULT 0,
    recommendations_json TEXT NOT NULL,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS ops_tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    dedup_key TEXT NOT NULL,
    stage TEXT NOT NULL,
    category TEXT NOT NULL,
    priority TEXT NOT NULL,
    autonomy_level TEXT NOT NULL,
    target TEXT NOT NULL,
    title TEXT NOT NULL,
    detail TEXT NOT NULL,
    evidence_json TEXT NOT NULL DEFAULT '{}',
    hit_count INTEGER NOT NULL DEFAULT 1,
    runner_backend TEXT NOT NULL DEFAULT '',
    runner_status TEXT NOT NULL DEFAULT 'open',
    workspace_id TEXT NOT NULL DEFAULT '',
    session_id TEXT NOT NULL DEFAULT '',
    session_title TEXT NOT NULL DEFAULT '',
    acahti_item_id INTEGER,
    argos_sid TEXT NOT NULL DEFAULT '',
    last_error TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    last_seen_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_ops_tasks_dedup ON ops_tasks(dedup_key);
CREATE INDEX IF NOT EXISTS idx_ops_tasks_status ON ops_tasks(runner_status);

CREATE TABLE IF NOT EXISTS activity_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    kind TEXT NOT NULL,
    stage TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'info',
    summary TEXT NOT NULL,
    meta_json TEXT NOT NULL DEFAULT '{}',
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS kv_meta (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS omni_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    dedup_key TEXT NOT NULL DEFAULT '',
    domain TEXT NOT NULL,
    source TEXT NOT NULL,
    kind TEXT NOT NULL,
    severity TEXT NOT NULL DEFAULT 'info',
    repo TEXT NOT NULL DEFAULT '',
    item_id INTEGER,
    ref_sha TEXT NOT NULL DEFAULT '',
    actor TEXT NOT NULL DEFAULT '',
    title TEXT NOT NULL,
    summary TEXT NOT NULL DEFAULT '',
    causal_group TEXT NOT NULL DEFAULT '',
    payload_json TEXT NOT NULL DEFAULT '{}',
    created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_omni_events_domain ON omni_events(domain, id DESC);
CREATE INDEX IF NOT EXISTS idx_omni_events_repo ON omni_events(repo, id DESC);
CREATE INDEX IF NOT EXISTS idx_omni_events_dedup ON omni_events(dedup_key, id DESC);

CREATE TABLE IF NOT EXISTS repo_snapshots (
    repo TEXT PRIMARY KEY,
    path TEXT NOT NULL,
    remote_host TEXT NOT NULL,
    branch TEXT NOT NULL,
    head_sha TEXT NOT NULL,
    head_subject TEXT NOT NULL DEFAULT '',
    head_ts INTEGER NOT NULL DEFAULT 0,
    latest_tag TEXT NOT NULL DEFAULT '',
    commits_7d INTEGER NOT NULL DEFAULT 0,
    dirty_count INTEGER NOT NULL DEFAULT 0,
    worktrees INTEGER NOT NULL DEFAULT 1,
    ci_platforms_json TEXT NOT NULL DEFAULT '[]',
    health_score INTEGER NOT NULL DEFAULT 100,
    findings_json TEXT NOT NULL DEFAULT '[]',
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS release_canaries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    dedup_key TEXT NOT NULL UNIQUE,
    repo TEXT NOT NULL,
    tag_or_sha TEXT NOT NULL,
    released_at TEXT NOT NULL,
    check_after TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'watching',
    baseline_json TEXT NOT NULL DEFAULT '{}',
    verdict_json TEXT NOT NULL DEFAULT '{}',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS dismissed_locks (
    dedup_key TEXT PRIMARY KEY,
    reason TEXT NOT NULL DEFAULT '',
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL
);
"""

OMNI_DOMAINS = (
    "code",
    "pipeline",
    "work",
    "argos",
    "approval_docs",
    "metrics_cost",
    "chat",
)

_OPEN_STATUSES = ("open", "queued", "running", "healing", "idle", "blocked", "failed")


def _parse_iso_ts(raw: str) -> float:
    text = str(raw or "").strip()
    if not text:
        return 0.0
    try:
        dt = datetime.datetime.fromisoformat(text.replace("Z", "+00:00"))
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=datetime.timezone.utc)
        return dt.timestamp()
    except ValueError:
        return 0.0


def _compute_loop_stage(
    runner_status: str,
    *,
    has_session: bool,
    resolution: dict[str, Any],
) -> str:
    st = (runner_status or "open").lower()
    if st == "done":
        return "verified"
    if st == "archived":
        return "verified" if resolution.get("verified_by") else "muted"
    if st in ("healing", "running", "queued"):
        return "fixing"
    if st in ("idle", "blocked") and (has_session or resolution.get("healing_at")):
        return "verifying"
    if st == "idle" and resolution.get("awaiting_verify"):
        return "verifying"
    return "detected"


class LifecycleStore:
    """Thread-safe WAL SQLite store backing the full inspect -> ops -> optimize loop."""

    def __init__(self, db_path: str | Path) -> None:
        self.db_path = Path(db_path).expanduser()
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._lock = threading.Lock()
        self._pending_resolved_items: list[dict[str, Any]] = []
        self._conn = sqlite3.connect(str(self.db_path), check_same_thread=False)
        self._conn.row_factory = sqlite3.Row
        with self._lock:
            self._conn.execute("PRAGMA journal_mode=WAL")
            self._conn.execute("PRAGMA foreign_keys=ON")
            self._conn.executescript(_SCHEMA)
            existing_cols = {
                str(r["name"])
                for r in self._conn.execute("PRAGMA table_info(ops_tasks)").fetchall()
            }
            for col, col_def in (
                ("dispatched_at", "TEXT NOT NULL DEFAULT ''"),
                ("resolved_at", "TEXT NOT NULL DEFAULT ''"),
                ("resolution_json", "TEXT NOT NULL DEFAULT '{}'"),
            ):
                if col not in existing_cols:
                    self._conn.execute(f"ALTER TABLE ops_tasks ADD COLUMN {col} {col_def}")
            # Reset pre-v0.11 zombie rows and pre-session failed starts so the governor can retry them.
            self._conn.execute(
                """UPDATE ops_tasks
                   SET runner_status='open', runner_backend='', session_id='', workspace_id='',
                       session_title='', acahti_item_id=NULL, dispatched_at='', last_error=''
                   WHERE (
                       runner_status IN ('queued','running','idle','blocked','failed')
                       AND runner_backend <> 'benchyard_mcp'
                       AND NOT EXISTS (SELECT 1 FROM dispatches WHERE task_id = ops_tasks.id)
                   ) OR (
                       runner_status = 'failed' AND session_id = ''
                   )"""
            )
            self._conn.commit()

    def enqueue_dispatch(
        self, key: str, source_kind: str, brief: dict[str, Any], *,
        item_id: int | None = None, task_id: int | None = None,
    ) -> dict[str, Any]:
        now = _utc_now()
        with self._lock, self._conn:
            self._conn.execute(
                """INSERT INTO dispatches (
                       dispatch_key, source_kind, ref, title, target, item_id, task_id,
                       brief_json, created_at, updated_at
                   ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                   ON CONFLICT DO NOTHING""",
                (key, source_kind, brief["ref"], brief["title"], brief["target"], item_id,
                 task_id, json.dumps(brief, ensure_ascii=False), now, now),
            )
            row = self._conn.execute(
                "SELECT * FROM dispatches WHERE dispatch_key=? ORDER BY id DESC LIMIT 1", (key,),
            ).fetchone()
        return dict(row)

    def latest_dispatch(self, key: str) -> dict[str, Any] | None:
        with self._lock:
            row = self._conn.execute(
                "SELECT * FROM dispatches WHERE dispatch_key=? ORDER BY id DESC LIMIT 1", (key,),
            ).fetchone()
        return dict(row) if row is not None else None

    def update_dispatch(self, dispatch_id: int, **updates: Any) -> dict[str, Any]:
        allowed = {
            "title", "target", "brief_json", "state", "workspace_id", "session_id", "session_url",
            "waiting_kind", "waiting_prompt", "agent", "model", "fallback_used", "last_error",
            "idle_since", "started_at",
        }
        if updates.keys() - allowed:
            raise ValueError("Unknown dispatch field")
        with self._lock, self._conn:
            row = self._conn.execute("SELECT * FROM dispatches WHERE id=?", (dispatch_id,)).fetchone()
            changed = {key: val for key, val in updates.items() if row[key] != val}
            if changed:
                changed["updated_at"] = _utc_now()
                assignments = ", ".join(f"{key}=?" for key in changed)
                self._conn.execute(
                    f"UPDATE dispatches SET {assignments} WHERE id=?", (*changed.values(), dispatch_id),
                )
        return {**dict(row), **changed}

    def list_dispatches(self, *, recent: int = 0) -> list[dict[str, Any]]:
        with self._lock:
            active = self._conn.execute(
                "SELECT * FROM dispatches WHERE state NOT IN ('failed','archived') ORDER BY id",
            ).fetchall()
            finished = self._conn.execute(
                "SELECT * FROM dispatches WHERE state IN ('failed','archived') "
                "ORDER BY updated_at DESC, id DESC LIMIT ?", (recent,),
            ).fetchall()
        return [dict(row) for row in (*active, *finished)]

    def latest_item_dispatches(self) -> list[dict[str, Any]]:
        with self._lock:
            rows = self._conn.execute(
                "SELECT * FROM dispatches WHERE id IN "
                "(SELECT MAX(id) FROM dispatches WHERE source_kind='item' GROUP BY item_id)",
            ).fetchall()
        return [dict(row) for row in rows]

    def untracked_patrol_sessions(self) -> list[dict[str, Any]]:
        with self._lock:
            rows = self._conn.execute(
                """SELECT * FROM ops_tasks AS task
                   WHERE runner_backend='benchyard_mcp' AND session_id<>''
                     AND runner_status NOT IN ('archived', 'failed')
                     AND NOT EXISTS (SELECT 1 FROM dispatches WHERE task_id=task.id)""",
            ).fetchall()
        return [self._row_to_task(row) for row in rows]

    def close(self) -> None:
        with self._lock:
            self._conn.close()

    def _record_event_locked(
        self,
        kind: str,
        stage: str,
        summary: str,
        *,
        status: str = "info",
        meta: dict[str, Any] | None = None,
        now: str | None = None,
    ) -> int:
        ts = now or _utc_now()
        cur = self._conn.execute(
            "INSERT INTO activity_events (kind, stage, status, summary, meta_json, created_at) "
            "VALUES (?, ?, ?, ?, ?, ?)",
            (kind, stage, status, summary[:280], json.dumps(meta or {}, ensure_ascii=False), ts),
        )
        self._conn.execute(
            "DELETE FROM activity_events WHERE id NOT IN "
            "(SELECT id FROM activity_events ORDER BY id DESC LIMIT 200)"
        )
        return int(cur.lastrowid or 0)

    def record_event(
        self,
        kind: str,
        stage: str,
        summary: str,
        *,
        status: str = "info",
        meta: dict[str, Any] | None = None,
    ) -> int:
        """Append a live heartbeat/lifecycle event to the 200-item ring buffer."""
        with self._lock:
            eid = self._record_event_locked(kind, stage, summary, status=status, meta=meta)
            self._conn.commit()
            return eid

    def list_events(self, limit: int = 25) -> list[dict[str, Any]]:
        """Return newest lifecycle/heartbeat events first."""
        with self._lock:
            rows = self._conn.execute(
                "SELECT id, kind, stage, status, summary, meta_json, created_at "
                "FROM activity_events ORDER BY id DESC LIMIT ?",
                (limit,),
            ).fetchall()
        return [
            {
                "id": int(r["id"]),
                "kind": str(r["kind"]),
                "stage": str(r["stage"]),
                "status": str(r["status"]),
                "summary": str(r["summary"]),
                "meta": json.loads(r["meta_json"] or "{}"),
                "created_at": str(r["created_at"]),
            }
            for r in rows
        ]

    def latest_inspection_meta(self) -> dict[str, Any] | None:
        """Lightweight metadata query for the latest inspection run (used by heartbeat polling)."""
        with self._lock:
            row = self._conn.execute(
                "SELECT id, stamp, env, status, pass_count, fail_count, skip_count, "
                "min_tls_days, sls_apps, sls_total_lines, unexpected_clusters, "
                "argos_sid, argos_url, created_at FROM inspection_runs ORDER BY id DESC LIMIT 1"
            ).fetchone()
        return dict(row) if row is not None else None

    def _is_muted_locked(self, dedup_key: str, now: str) -> bool:
        if not dedup_key:
            return False
        self._conn.execute("DELETE FROM dismissed_locks WHERE expires_at <= ?", (now,))
        row = self._conn.execute(
            "SELECT 1 FROM dismissed_locks WHERE dedup_key = ? AND expires_at > ?",
            (dedup_key, now),
        ).fetchone()
        return row is not None

    def is_muted(self, dedup_key: str) -> bool:
        """Return True if dedup_key currently has an active dismissal cooldown lock."""
        now = _utc_now()
        with self._lock:
            muted = self._is_muted_locked(dedup_key, now)
            self._conn.commit()
            return muted

    def mute_dedup_key(
        self,
        dedup_key: str,
        *,
        days: int = 14,
        reason: str = "operator_muted",
    ) -> str:
        """Lock a dedup_key against re-opening for N days."""
        now_dt = datetime.datetime.now(tz=datetime.timezone.utc).replace(microsecond=0)
        exp_dt = now_dt + datetime.timedelta(days=max(1, int(days)))
        exp_iso = exp_dt.isoformat()
        with self._lock:
            self._conn.execute(
                "INSERT INTO dismissed_locks (dedup_key, reason, expires_at, created_at) "
                "VALUES (?, ?, ?, ?) ON CONFLICT(dedup_key) DO UPDATE SET "
                "reason=excluded.reason, expires_at=excluded.expires_at, created_at=excluded.created_at",
                (dedup_key, reason[:120], exp_iso, now_dt.isoformat()),
            )
            self._conn.commit()
        return exp_iso

    def mute_task(
        self,
        task_id: int,
        *,
        days: int = 14,
        reason: str = "operator_muted",
    ) -> dict[str, Any] | None:
        """Archive a task and silence its dedup_key for the cooldown window."""
        task = self.get_task(task_id)
        if task is None:
            return None
        exp_iso = self.mute_dedup_key(task["dedup_key"], days=days, reason=reason)
        updated = self.update_task(task_id, runner_status="archived")
        self.record_event(
            "task.muted",
            "ops",
            f"{task['ref']} muted for {days}d",
            status="info",
            meta={"task_id": task_id, "expires_at": exp_iso},
        )
        return updated

    def get_meta(self, key: str, default: str = "") -> str:
        with self._lock:
            row = self._conn.execute("SELECT value FROM kv_meta WHERE key = ?", (key,)).fetchone()
        return str(row["value"]) if row is not None else default

    def set_meta(self, key: str, value: str) -> None:
        now = _utc_now()
        with self._lock:
            self._conn.execute(
                "INSERT INTO kv_meta (key, value, updated_at) VALUES (?, ?, ?) "
                "ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at",
                (key, value, now),
            )
            self._conn.commit()

    def record_omni_event(
        self,
        *,
        domain: str,
        source: str,
        kind: str,
        title: str,
        summary: str = "",
        severity: str = "info",
        repo: str = "",
        item_id: int | None = None,
        ref_sha: str = "",
        actor: str = "",
        causal_group: str = "",
        dedup_key: str = "",
        dedup_window_s: int = 600,
        payload: dict[str, Any] | None = None,
    ) -> int:
        """Persist a 7-domain Omni-Watch event (deduping identical keys within dedup_window_s)."""
        now_dt = datetime.datetime.now(tz=datetime.timezone.utc).replace(microsecond=0)
        now = now_dt.isoformat()
        norm_domain = domain if domain in OMNI_DOMAINS else "work"
        with self._lock:
            if dedup_key:
                cutoff = (now_dt - datetime.timedelta(seconds=max(10, int(dedup_window_s)))).isoformat()
                dup = self._conn.execute(
                    "SELECT id FROM omni_events WHERE dedup_key = ? AND created_at >= ? ORDER BY id DESC LIMIT 1",
                    (dedup_key, cutoff),
                ).fetchone()
                if dup is not None:
                    return int(dup["id"])
            cur = self._conn.execute(
                "INSERT INTO omni_events ("
                "dedup_key, domain, source, kind, severity, repo, item_id, ref_sha, actor, "
                "title, summary, causal_group, payload_json, created_at"
                ") VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                (
                    dedup_key[:180],
                    norm_domain,
                    source[:40],
                    kind[:80],
                    severity[:20],
                    repo[:120],
                    item_id,
                    ref_sha[:48],
                    actor[:64],
                    title[:200],
                    summary[:400],
                    causal_group[:120],
                    json.dumps(payload or {}, ensure_ascii=False),
                    now,
                ),
            )
            self._conn.execute(
                "DELETE FROM omni_events WHERE id NOT IN "
                "(SELECT id FROM omni_events ORDER BY id DESC LIMIT 1000)"
            )
            self._conn.commit()
            return int(cur.lastrowid or 0)

    def list_omni_events(
        self,
        *,
        domain: str = "",
        repo: str = "",
        limit: int = 80,
    ) -> list[dict[str, Any]]:
        clauses: list[str] = []
        params: list[Any] = []
        if domain:
            clauses.append("domain = ?")
            params.append(domain)
        if repo:
            clauses.append("repo = ?")
            params.append(repo)
        where = f"WHERE {' AND '.join(clauses)}" if clauses else ""
        params.append(limit)
        with self._lock:
            rows = self._conn.execute(
                f"SELECT id, dedup_key, domain, source, kind, severity, repo, item_id, ref_sha, "
                f"actor, title, summary, causal_group, payload_json, created_at "
                f"FROM omni_events {where} ORDER BY id DESC LIMIT ?",
                params,
            ).fetchall()
        return [
            {
                "id": int(r["id"]),
                "dedup_key": str(r["dedup_key"]),
                "domain": str(r["domain"]),
                "source": str(r["source"]),
                "kind": str(r["kind"]),
                "severity": str(r["severity"]),
                "repo": str(r["repo"]),
                "item_id": int(r["item_id"]) if r["item_id"] is not None else None,
                "ref_sha": str(r["ref_sha"]),
                "actor": str(r["actor"]),
                "title": str(r["title"]),
                "summary": str(r["summary"]),
                "causal_group": str(r["causal_group"]),
                "payload": json.loads(r["payload_json"] or "{}"),
                "created_at": str(r["created_at"]),
            }
            for r in rows
        ]

    def omni_domain_counts(self) -> dict[str, int]:
        counts = {d: 0 for d in OMNI_DOMAINS}
        with self._lock:
            rows = self._conn.execute(
                "SELECT domain, COUNT(*) AS cnt FROM omni_events GROUP BY domain"
            ).fetchall()
        for r in rows:
            key = str(r["domain"])
            if key in counts:
                counts[key] = int(r["cnt"])
        return counts

    def upsert_repo_snapshot(self, snap: dict[str, Any]) -> dict[str, str]:
        """Store latest repo telemetry and return previous head_sha and latest_tag."""
        repo = str(snap["repo"])
        now = _utc_now()
        with self._lock:
            prev = self._conn.execute(
                "SELECT head_sha, latest_tag FROM repo_snapshots WHERE repo = ?", (repo,)
            ).fetchone()
            prev_sha = str(prev["head_sha"]) if prev is not None else ""
            prev_tag = str(prev["latest_tag"]) if prev is not None else ""
            self._conn.execute(
                "INSERT INTO repo_snapshots ("
                "repo, path, remote_host, branch, head_sha, head_subject, head_ts, latest_tag, "
                "commits_7d, dirty_count, worktrees, ci_platforms_json, health_score, findings_json, updated_at"
                ") VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) "
                "ON CONFLICT(repo) DO UPDATE SET "
                "path=excluded.path, remote_host=excluded.remote_host, branch=excluded.branch, "
                "head_sha=excluded.head_sha, head_subject=excluded.head_subject, head_ts=excluded.head_ts, "
                "latest_tag=excluded.latest_tag, commits_7d=excluded.commits_7d, dirty_count=excluded.dirty_count, "
                "worktrees=excluded.worktrees, ci_platforms_json=excluded.ci_platforms_json, "
                "health_score=excluded.health_score, findings_json=excluded.findings_json, updated_at=excluded.updated_at",
                (
                    repo,
                    str(snap.get("path") or ""),
                    str(snap.get("remote_host") or "none"),
                    str(snap.get("branch") or ""),
                    str(snap.get("head_sha") or ""),
                    str(snap.get("head_subject") or "")[:200],
                    int(snap.get("head_ts") or 0),
                    str(snap.get("latest_tag") or ""),
                    int(snap.get("commits_7d") or 0),
                    int(snap.get("dirty_count") or 0),
                    int(snap.get("worktrees") or 1),
                    json.dumps(snap.get("ci_platforms") or [], ensure_ascii=False),
                    int(snap.get("health_score") or 100),
                    json.dumps(snap.get("findings") or {}, ensure_ascii=False),
                    now,
                ),
            )
            self._conn.commit()
        return {"prev_sha": prev_sha, "prev_tag": prev_tag}

    def list_repo_snapshots(self) -> list[dict[str, Any]]:
        with self._lock:
            rows = self._conn.execute(
                "SELECT * FROM repo_snapshots ORDER BY health_score ASC, commits_7d DESC, repo ASC"
            ).fetchall()
        out: list[dict[str, Any]] = []
        for r in rows:
            out.append(
                {
                    "repo": str(r["repo"]),
                    "path": str(r["path"]),
                    "remote_host": str(r["remote_host"]),
                    "branch": str(r["branch"]),
                    "head_sha": str(r["head_sha"]),
                    "head_subject": str(r["head_subject"]),
                    "head_ts": int(r["head_ts"]),
                    "latest_tag": str(r["latest_tag"]),
                    "commits_7d": int(r["commits_7d"]),
                    "dirty_count": int(r["dirty_count"]),
                    "worktrees": int(r["worktrees"]),
                    "ci_platforms": json.loads(r["ci_platforms_json"] or "[]"),
                    "health_score": int(r["health_score"]),
                    "policy": json.loads(r["findings_json"] or "{}"),
                    "updated_at": str(r["updated_at"]),
                }
            )
        return out

    def upsert_release_canary(
        self,
        *,
        dedup_key: str,
        repo: str,
        tag_or_sha: str,
        check_after: str,
        baseline: dict[str, Any],
    ) -> int:
        now = _utc_now()
        with self._lock:
            existing = self._conn.execute(
                "SELECT id FROM release_canaries WHERE dedup_key = ?", (dedup_key,)
            ).fetchone()
            if existing is not None:
                return int(existing["id"])
            cur = self._conn.execute(
                "INSERT INTO release_canaries ("
                "dedup_key, repo, tag_or_sha, released_at, check_after, status, baseline_json, created_at, updated_at"
                ") VALUES (?, ?, ?, ?, ?, 'watching', ?, ?, ?)",
                (
                    dedup_key,
                    repo,
                    tag_or_sha,
                    now,
                    check_after,
                    json.dumps(baseline, ensure_ascii=False),
                    now,
                    now,
                ),
            )
            self._conn.commit()
            return int(cur.lastrowid or 0)

    def list_release_canaries(self, limit: int = 16) -> list[dict[str, Any]]:
        with self._lock:
            rows = self._conn.execute(
                "SELECT * FROM release_canaries ORDER BY id DESC LIMIT ?", (limit,)
            ).fetchall()
        return [
            {
                "id": int(r["id"]),
                "dedup_key": str(r["dedup_key"]),
                "repo": str(r["repo"]),
                "tag_or_sha": str(r["tag_or_sha"]),
                "released_at": str(r["released_at"]),
                "check_after": str(r["check_after"]),
                "status": str(r["status"]),
                "baseline": json.loads(r["baseline_json"] or "{}"),
                "verdict": json.loads(r["verdict_json"] or "{}"),
                "created_at": str(r["created_at"]),
                "updated_at": str(r["updated_at"]),
            }
            for r in rows
        ]

    def resolve_release_canary(
        self, canary_id: int, status: str, verdict: dict[str, Any]
    ) -> None:
        now = _utc_now()
        with self._lock:
            self._conn.execute(
                "UPDATE release_canaries SET status=?, verdict_json=?, updated_at=? WHERE id=?",
                (status, json.dumps(verdict, ensure_ascii=False), now, canary_id),
            )
            self._conn.commit()

    def repo_has_active_pr_task(self, target: str, *, cap: int = 1) -> bool:
        """Return True if target already holds at least cap active dispatched patrol sessions."""
        norm = target.strip().lower()
        if not norm:
            return False
        if int(cap) <= 0:
            return False
        limit = int(cap)
        with self._lock:
            disp_cnt = int(
                self._conn.execute(
                    """SELECT COUNT(*) FROM dispatches
                       LEFT JOIN ops_tasks AS t ON t.id = dispatches.task_id
                       WHERE dispatches.source_kind = 'patrol'
                         AND (
                             LOWER(dispatches.target) = ?
                             OR LOWER(COALESCE(json_extract(dispatches.brief_json, '$.resolved_repo'), '')) = ?
                         )
                         AND (
                             dispatches.state NOT IN ('failed', 'archived')
                             OR (
                                 dispatches.state = 'archived'
                                 AND dispatches.session_id <> ''
                                 AND t.runner_status IN ('queued', 'running', 'idle', 'blocked')
                             )
                         )""",
                    (norm, norm),
                ).fetchone()[0]
            )
            legacy_cnt = int(
                self._conn.execute(
                    """SELECT COUNT(*) FROM ops_tasks
                       WHERE LOWER(target) = ?
                         AND runner_status IN ('queued', 'running', 'idle', 'blocked')
                         AND runner_backend = 'benchyard_mcp'
                         AND NOT EXISTS (SELECT 1 FROM dispatches WHERE task_id = ops_tasks.id)""",
                    (norm,),
                ).fetchone()[0]
            )
        return (disp_cnt + legacy_cnt) >= limit

    def task_has_active_dispatch(self, task_id: int) -> bool:
        """True when the task still has a queued or running Benchyard dispatch."""
        with self._lock:
            row = self._conn.execute(
                """SELECT COUNT(*) FROM dispatches
                   WHERE task_id = ? AND state IN ('queued', 'running', 'awaiting_approval')""",
                (task_id,),
            ).fetchone()
        return int(row[0]) > 0 if row is not None else False

    def requeue_stale_idle_verifications(
        self,
        *,
        cooldown_minutes: int = 15,
        max_attempts: int = 32,
    ) -> list[int]:
        """Re-open idle anomalies so the governor can dispatch again after verify cooldown."""
        now = _utc_now()
        now_ts = _parse_iso_ts(now)
        cooldown_s = max(60, int(cooldown_minutes) * 60)
        requeued: list[int] = []
        with self._lock:
            rows = self._conn.execute(
                "SELECT * FROM ops_tasks WHERE runner_status = 'idle' ORDER BY updated_at ASC"
            ).fetchall()
            for row in rows:
                tid = int(row["id"])
                active_cnt = int(
                    self._conn.execute(
                        """SELECT COUNT(*) FROM dispatches
                           WHERE task_id = ? AND state IN ('queued', 'running', 'awaiting_approval')""",
                        (tid,),
                    ).fetchone()[0]
                )
                if active_cnt:
                    continue
                res = json.loads(row["resolution_json"] or "{}")
                if not isinstance(res, dict):
                    res = {}
                attempts = int(res.get("verify_redispatch_count") or 0)
                if attempts >= max_attempts:
                    continue
                since_iso = str(res.get("verify_redispatch_at") or row["updated_at"] or "")
                if since_iso and now_ts - _parse_iso_ts(since_iso) < cooldown_s:
                    continue
                last_seen = str(row["last_seen_at"] or "")
                updated = str(row["updated_at"] or "")
                awaiting = bool(res.get("awaiting_verify"))
                still_firing = bool(last_seen and updated and _parse_iso_ts(last_seen) > _parse_iso_ts(updated))
                idle_age_s = now_ts - _parse_iso_ts(updated or now)
                if not (still_firing or awaiting or idle_age_s >= cooldown_s):
                    continue
                res = {
                    k: v
                    for k, v in res.items()
                    if k not in ("awaiting_verify",)
                }
                res["verify_redispatch_at"] = now
                res["verify_redispatch_count"] = attempts + 1
                self._conn.execute(
                    "UPDATE ops_tasks SET runner_status='open', session_id='', workspace_id='', "
                    "runner_backend='', last_error='', resolution_json=?, updated_at=? WHERE id=?",
                    (json.dumps(res, ensure_ascii=False), now, tid),
                )
                requeued.append(tid)
            if requeued:
                self._conn.commit()
        return requeued

    def count_dispatched_since(self, since_iso: str) -> int:
        """Count patrol dispatches actually started or actively queued since the daily reset."""
        with self._lock:
            row = self._conn.execute(
                """SELECT COUNT(*) FROM dispatches
                   WHERE source_kind = 'patrol'
                     AND (session_id <> '' OR state IN ('queued', 'running', 'awaiting_approval'))
                     AND COALESCE(NULLIF(started_at, ''), created_at) >= ?""",
                (since_iso,),
            ).fetchone()
        return int(row[0]) if row is not None else 0

    def upsert_governed_task(
        self,
        *,
        dedup_key: str,
        stage: str,
        category: str,
        priority: str,
        autonomy_level: str,
        target: str,
        title: str,
        detail: str,
        evidence: dict[str, Any] | None = None,
        argos_sid: str = "",
    ) -> int:
        """Public wrapper for deduplicated, mute-respecting task upserts from OmniEngine."""
        now = _utc_now()
        with self._lock:
            if (stage != "inspect" or priority != "P1") and self._is_muted_locked(dedup_key, now):
                return 0
            tid = self._upsert_task_locked(
                dedup_key=dedup_key,
                stage=stage,
                category=category,
                priority=priority,
                autonomy_level=autonomy_level,
                target=target,
                title=title,
                detail=detail,
                evidence=evidence or {},
                argos_sid=argos_sid,
                now=now,
            )
            self._conn.commit()
            return tid

    def _upsert_task_locked(
        self,
        *,
        dedup_key: str,
        stage: str,
        category: str,
        priority: str,
        autonomy_level: str,
        target: str,
        title: str,
        detail: str,
        evidence: dict[str, Any],
        argos_sid: str = "",
        now: str,
    ) -> int:
        placeholders = ",".join("?" for _ in _OPEN_STATUSES)
        existing = self._conn.execute(
            f"SELECT id, hit_count, runner_status FROM ops_tasks "
            f"WHERE dedup_key = ? AND runner_status IN ({placeholders}) ORDER BY id DESC LIMIT 1",
            (dedup_key, *_OPEN_STATUSES),
        ).fetchone()
        ev_json = json.dumps(evidence, ensure_ascii=False)
        if existing is not None:
            task_id = int(existing["id"])
            self._conn.execute(
                "UPDATE ops_tasks SET priority=?, autonomy_level=?, title=?, detail=?, "
                "evidence_json=?, hit_count=?, argos_sid=CASE WHEN ?!='' THEN ? ELSE argos_sid END, "
                "updated_at=?, last_seen_at=? WHERE id=?",
                (
                    priority,
                    autonomy_level,
                    title,
                    detail,
                    ev_json,
                    int(existing["hit_count"]) + 1,
                    argos_sid,
                    argos_sid,
                    now,
                    now,
                    task_id,
                ),
            )
            return task_id
        cur = self._conn.execute(
            "INSERT INTO ops_tasks ("
            "dedup_key, stage, category, priority, autonomy_level, target, title, detail, "
            "evidence_json, hit_count, runner_status, argos_sid, created_at, updated_at, last_seen_at"
            ") VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 'open', ?, ?, ?, ?)",
            (
                dedup_key,
                stage,
                category,
                priority,
                autonomy_level,
                target,
                title,
                detail,
                ev_json,
                argos_sid,
                now,
                now,
                now,
            ),
        )
        return int(cur.lastrowid or 0)

    def _mark_task_done_locked(
        self,
        row: sqlite3.Row,
        *,
        verified_by: str,
        summary: str,
        evidence: dict[str, Any] | None = None,
        now: str,
    ) -> dict[str, Any]:
        tid = int(row["id"])
        created_ts = _parse_iso_ts(str(row["created_at"]))
        now_ts = _parse_iso_ts(now)
        mttr_s = max(0, int(now_ts - created_ts)) if (created_ts and now_ts) else 0
        prev_res = json.loads(row["resolution_json"] or "{}") if "resolution_json" in row.keys() else {}
        if not isinstance(prev_res, dict):
            prev_res = {}
        resolution = {
            **prev_res,
            "auto_closed": True,
            "verified_by": verified_by,
            "summary": summary[:300],
            "resolved_at": now,
            "mttr_s": mttr_s,
            "evidence": evidence or {},
        }
        self._conn.execute(
            "UPDATE ops_tasks SET runner_status='done', resolved_at=?, resolution_json=?, updated_at=? WHERE id=?",
            (now, json.dumps(resolution, ensure_ascii=False), now, tid),
        )
        self._record_event_locked(
            "task.auto_verified",
            "ops",
            f"MO-{tid} auto-verified ({verified_by}, MTTR {mttr_s}s)",
            status="ok",
            meta={"task_id": tid, "verified_by": verified_by, "mttr_s": mttr_s},
            now=now,
        )
        updated = self._conn.execute("SELECT * FROM ops_tasks WHERE id = ?", (tid,)).fetchone()
        assert updated is not None
        task_dict = self._row_to_task(updated)
        if task_dict.get("acahti_item_id") is not None:
            self._pending_resolved_items.append(task_dict)
        return task_dict

    def drain_resolved_linked_items(self) -> list[dict[str, Any]]:
        """Pop auto-resolved tasks linked to Acahti items for bilateral item closure."""
        with self._lock:
            out = list(self._pending_resolved_items)
            self._pending_resolved_items.clear()
        return out

    def _auto_resolve_tasks_locked(
        self,
        dedup_keys: list[str] | set[str],
        *,
        verified_by: str,
        summary: str,
        evidence: dict[str, Any] | None = None,
        now: str,
    ) -> list[dict[str, Any]]:
        clean = [str(k).strip() for k in dedup_keys if str(k).strip()]
        if not clean:
            return []
        st_ph = ",".join("?" for _ in _OPEN_STATUSES)
        dk_ph = ",".join("?" for _ in clean)
        rows = self._conn.execute(
            f"SELECT * FROM ops_tasks WHERE dedup_key IN ({dk_ph}) AND runner_status IN ({st_ph})",
            (*clean, *_OPEN_STATUSES),
        ).fetchall()
        resolved: list[dict[str, Any]] = []
        for row in rows:
            resolved.append(
                self._mark_task_done_locked(
                    row, verified_by=verified_by, summary=summary, evidence=evidence, now=now
                )
            )
        return resolved

    def auto_resolve_tasks(
        self,
        dedup_keys: list[str] | set[str],
        *,
        verified_by: str,
        summary: str,
        evidence: dict[str, Any] | None = None,
    ) -> list[dict[str, Any]]:
        """Auto-close open tasks matching dedup_keys with verification proof metadata."""
        now = _utc_now()
        with self._lock:
            resolved = self._auto_resolve_tasks_locked(
                dedup_keys, verified_by=verified_by, summary=summary, evidence=evidence, now=now
            )
            if resolved:
                self._conn.commit()
        return resolved

    def auto_resolve_by_prefix(
        self,
        prefix: str,
        active_keys: set[str],
        *,
        verified_by: str,
        summary: str,
        only_targets: set[str] | None = None,
    ) -> list[dict[str, Any]]:
        """Auto-close open tasks under prefix that are no longer present in active_keys."""
        now = _utc_now()
        with self._lock:
            st_ph = ",".join("?" for _ in _OPEN_STATUSES)
            rows = self._conn.execute(
                f"SELECT * FROM ops_tasks WHERE dedup_key LIKE ? AND runner_status IN ({st_ph})",
                (f"{prefix}%", *_OPEN_STATUSES),
            ).fetchall()
            resolved: list[dict[str, Any]] = []
            for row in rows:
                dk = str(row["dedup_key"])
                tgt = str(row["target"])
                if only_targets is not None and tgt not in only_targets:
                    continue
                if dk in active_keys:
                    continue
                resolved.append(
                    self._mark_task_done_locked(
                        row, verified_by=verified_by, summary=summary, now=now
                    )
                )
            if resolved:
                self._conn.commit()
        return resolved

    def auto_resolve_pipeline_tasks(
        self,
        full_repo: str,
        *,
        max_number: int,
        verified_by: str = "pipeline_green",
        summary: str = "",
    ) -> list[dict[str, Any]]:
        """Auto-close open pipeline-failure tasks for full_repo superseded by a green run."""
        now = _utc_now()
        short = full_repo.split("/")[-1]
        with self._lock:
            st_ph = ",".join("?" for _ in _OPEN_STATUSES)
            rows = self._conn.execute(
                f"SELECT * FROM ops_tasks WHERE category = 'pipeline-failure' AND runner_status IN ({st_ph})",
                (*_OPEN_STATUSES,),
            ).fetchall()
            resolved: list[dict[str, Any]] = []
            for row in rows:
                ev = json.loads(row["evidence_json"] or "{}")
                pipe = ev.get("pipeline") if isinstance(ev, dict) else {}
                p_repo = str((pipe or {}).get("repo") or "")
                p_num = int((pipe or {}).get("number") or 0)
                dk = str(row["dedup_key"])
                match_repo = (p_repo == full_repo) or (
                    not p_repo and (str(row["target"]) == short or dk.startswith(f"pipe-fail:{full_repo}:"))
                )
                if match_repo and (p_num <= max_number or max_number == 0):
                    resolved.append(
                        self._mark_task_done_locked(
                            row,
                            verified_by=verified_by,
                            summary=summary or f"{full_repo} #{max_number} succeeded",
                            evidence={"pipeline_repo": full_repo, "green_number": max_number},
                            now=now,
                        )
                    )
            if resolved:
                self._conn.commit()
        return resolved

    def mark_task_healing(
        self,
        dedup_key: str,
        *,
        action: str,
        summary: str,
        target: str = "",
        title: str = "",
        priority: str = "P2",
        evidence: dict[str, Any] | None = None,
        meta: dict[str, Any] | None = None,
    ) -> int:
        """Transition an existing (or new) task into L1 healing status with progress metadata."""
        now = _utc_now()
        with self._lock:
            st_ph = ",".join("?" for _ in _OPEN_STATUSES)
            existing = self._conn.execute(
                f"SELECT * FROM ops_tasks WHERE dedup_key = ? AND runner_status IN ({st_ph}) ORDER BY id DESC LIMIT 1",
                (dedup_key, *_OPEN_STATUSES),
            ).fetchone()
            if existing is None:
                tid = self._upsert_task_locked(
                    dedup_key=dedup_key,
                    stage="ops",
                    category="pipeline-failure",
                    priority=priority,
                    autonomy_level="L1_SAFE_HEAL",
                    target=target or "fleet",
                    title=title or dedup_key,
                    detail=summary,
                    evidence=evidence or {},
                    now=now,
                )
                existing = self._conn.execute("SELECT * FROM ops_tasks WHERE id = ?", (tid,)).fetchone()
            assert existing is not None
            tid = int(existing["id"])
            prev_res = json.loads(existing["resolution_json"] or "{}")
            if not isinstance(prev_res, dict):
                prev_res = {}
            res_obj = {
                **prev_res,
                "action": action,
                "summary": summary[:300],
                "healing_at": now,
                "awaiting_verify": True,
                **(meta or {}),
            }
            disp_at = str(existing["dispatched_at"] or "") or now
            self._conn.execute(
                "UPDATE ops_tasks SET stage='ops', autonomy_level='L1_SAFE_HEAL', "
                "runner_status='healing', dispatched_at=?, resolution_json=?, updated_at=?, last_seen_at=? WHERE id=?",
                (disp_at, json.dumps(res_obj, ensure_ascii=False), now, now, tid),
            )
            self._record_event_locked(
                "task.healing",
                "ops",
                f"MO-{tid} healing via {action}: {summary[:120]}",
                status="warning",
                meta={"task_id": tid, "action": action},
                now=now,
            )
            self._conn.commit()
            return tid

    def _auto_resolve_stale_fingerprints_locked(
        self,
        active_fps: set[str],
        *,
        abs_minutes: int = 20,
        now: str,
    ) -> list[dict[str, Any]]:
        now_dt = datetime.datetime.fromisoformat(now.replace("Z", "+00:00"))
        cutoff = (now_dt - datetime.timedelta(minutes=max(1, abs_minutes))).isoformat()
        st_ph = ",".join("?" for _ in _OPEN_STATUSES)
        rows = self._conn.execute(
            f"SELECT * FROM ops_tasks WHERE dedup_key LIKE 'fp:%' AND runner_status IN ({st_ph})",
            (*_OPEN_STATUSES,),
        ).fetchall()
        resolved: list[dict[str, Any]] = []
        for row in rows:
            fp = str(row["dedup_key"]).removeprefix("fp:")
            if fp in active_fps:
                continue
            if str(row["last_seen_at"]) <= cutoff:
                resolved.append(
                    self._mark_task_done_locked(
                        row,
                        verified_by="log_fingerprint_cleared",
                        summary=f"Fingerprint {fp} absent for >{abs_minutes}m",
                        evidence={"fingerprint": fp, "abs_minutes": abs_minutes},
                        now=now,
                    )
                )
        return resolved

    def _auto_resolve_recovered_canaries_locked(
        self,
        *,
        fail_count: int,
        active_fps: set[str],
        now: str,
    ) -> list[dict[str, Any]]:
        if fail_count > 0:
            return []
        st_ph = ",".join("?" for _ in _OPEN_STATUSES)
        rows = self._conn.execute(
            f"SELECT * FROM ops_tasks WHERE dedup_key LIKE 'canary:%' AND runner_status IN ({st_ph})",
            (*_OPEN_STATUSES,),
        ).fetchall()
        resolved: list[dict[str, Any]] = []
        for row in rows:
            ev = json.loads(row["evidence_json"] or "{}")
            verdict = ev.get("verdict") if isinstance(ev, dict) else {}
            new_fps = set(str(x) for x in ((verdict or {}).get("new_fingerprints") or []) if x)
            if new_fps and (new_fps & active_fps):
                continue
            resolved.append(
                self._mark_task_done_locked(
                    row,
                    verified_by="canary_recovered",
                    summary="Subsequent inspection passed with 0 probe failures and no regression fingerprints",
                    evidence={"fail_count": fail_count},
                    now=now,
                )
            )
        return resolved

    def _auto_resolve_noise_fingerprints_locked(self, *, now: str) -> list[dict[str, Any]]:
        st_ph = ",".join("?" for _ in _OPEN_STATUSES)
        rows = self._conn.execute(
            f"SELECT * FROM ops_tasks WHERE dedup_key LIKE 'fp:%' AND runner_status IN ({st_ph})",
            (*_OPEN_STATUSES,),
        ).fetchall()
        resolved: list[dict[str, Any]] = []
        for row in rows:
            ev = json.loads(row["evidence_json"] or "{}")
            cl = ev.get("cluster") if isinstance(ev, dict) else {}
            sample = str((cl or {}).get("sample_redacted") or "").strip()
            sig = str((cl or {}).get("signature") or "").strip()
            detail = _SEEN_PREFIX_RE.sub("", str(row["detail"] or "")).strip()
            candidate = sample or sig or detail
            if is_benign_log_noise(sample) or is_benign_log_noise(sig) or is_benign_log_noise(detail):
                resolved.append(
                    self._mark_task_done_locked(
                        row,
                        verified_by="noise_reclassified",
                        summary="Log line reclassified as benign access/traceback/SSH probe noise",
                        evidence={"reason": "benign_noise"},
                        now=now,
                    )
                )
                continue
            lvl = structured_level_if_present(candidate)
            if lvl is not None and lvl not in ("fatal", "panic", "critical", "error"):
                resolved.append(
                    self._mark_task_done_locked(
                        row,
                        verified_by="noise_reclassified",
                        summary=f"Structured log level reclassified to {lvl}",
                        evidence={"reclassified_level": lvl},
                        now=now,
                    )
                )
        return resolved

    def _auto_resolve_tls_and_volume_locked(
        self,
        *,
        cases: list[dict[str, Any]],
        volumes: list[dict[str, Any]],
        tls_warn_days: int,
        optimize_volume_threshold: int,
        now: str,
    ) -> list[dict[str, Any]]:
        resolved: list[dict[str, Any]] = []
        healthy_tls_keys: list[str] = []
        for c in cases:
            if c.get("status") != "pass":
                continue
            m = c.get("metrics") if isinstance(c.get("metrics"), dict) else {}
            days = m.get("tls_days_remaining")
            if days is not None and int(days) >= int(tls_warn_days):
                cid = str(c.get("id") or "")
                if cid.startswith("mothowl:probe-"):
                    healthy_tls_keys.append(f"opt:tls:{cid.removeprefix('mothowl:probe-')}")
                title = str(c.get("title") or "")
                if title.startswith("Probe "):
                    healthy_tls_keys.append(f"opt:tls:{title.removeprefix('Probe ').strip()}")
        if healthy_tls_keys:
            resolved.extend(
                self._auto_resolve_tasks_locked(
                    set(healthy_tls_keys),
                    verified_by="tls_renewed",
                    summary=f"TLS certificate renewed (>= {tls_warn_days}d remaining)",
                    evidence={"tls_warn_days": tls_warn_days},
                    now=now,
                )
            )
        if volumes:
            vol_map = {
                str(v.get("app") or ""): int(v.get("count") or 0)
                for v in volumes
                if isinstance(v, dict) and v.get("app")
            }
            st_ph = ",".join("?" for _ in _OPEN_STATUSES)
            rows = self._conn.execute(
                f"SELECT * FROM ops_tasks WHERE dedup_key LIKE 'opt:log-volume:%' AND runner_status IN ({st_ph})",
                (*_OPEN_STATUSES,),
            ).fetchall()
            for row in rows:
                app = str(row["target"] or "")
                if app in vol_map and vol_map[app] < int(optimize_volume_threshold):
                    resolved.append(
                        self._mark_task_done_locked(
                            row,
                            verified_by="log_volume_normalized",
                            summary=f"{app} dropped to {vol_map[app]} lines/15m (< {optimize_volume_threshold})",
                            evidence={"count": vol_map[app], "threshold": optimize_volume_threshold},
                            now=now,
                        )
                    )
        return resolved

    def record_inspection(
        self,
        report: dict[str, Any],
        findings: dict[str, Any],
        *,
        stamp: str,
        argos_sid: str = "",
        argos_url: str = "",
        tls_warn_days: int = 30,
        optimize_volume_threshold: int = 50000,
    ) -> int:
        """Persist an inspection report and auto-upsert actionable findings into ops_tasks."""
        now = _utc_now()
        summary = report.get("summary") or {}
        cases = report.get("cases") or []
        tls_vals = [
            int(c["metrics"]["tls_days_remaining"])
            for c in cases
            if isinstance(c.get("metrics"), dict)
            and c["metrics"].get("tls_days_remaining") is not None
        ]
        min_tls = min(tls_vals) if tls_vals else None
        volumes = findings.get("volumes") or []
        sls_total = sum(int(v.get("count", 0)) for v in volumes if isinstance(v, dict))
        noise_ev = findings.get("noise_evaluation") or {}
        unexpected = noise_ev.get("unexpected") or []
        suppressed = noise_ev.get("suppressed") or []
        expired = noise_ev.get("expired") or []
        payload = {"report": report, "findings": findings}

        with self._lock:
            cur = self._conn.execute(
                "INSERT INTO inspection_runs ("
                "stamp, env, status, pass_count, fail_count, skip_count, min_tls_days, "
                "sls_apps, sls_total_lines, unexpected_clusters, suppressed_clusters, expired_clusters, "
                "argos_sid, argos_url, payload_json, created_at"
                ") VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                (
                    stamp,
                    str(report.get("env") or "default"),
                    str(report.get("status") or "pass"),
                    int(summary.get("pass", 0)),
                    int(summary.get("fail", 0)),
                    int(summary.get("skip", 0)),
                    min_tls,
                    len(volumes),
                    sls_total,
                    len(unexpected),
                    len(suppressed),
                    len(expired),
                    argos_sid,
                    argos_url,
                    json.dumps(payload, ensure_ascii=False),
                    now,
                ),
            )
            run_id = int(cur.lastrowid or 0)

            for c in cases:
                if c.get("status") != "fail":
                    continue
                cid = str(c.get("id") or "check")
                group = str(c.get("group") or "")
                cat = "compute" if group == "compute" else ("log-fingerprint" if group == "logs" else "probe")
                self._upsert_task_locked(
                    dedup_key=f"inspect:{cid}",
                    stage="inspect",
                    category=cat,
                    priority="P1",
                    autonomy_level="L2_GITOPS_PR",
                    target=cid.removeprefix("mothowl:"),
                    title=f"{c.get('title') or cid} failed",
                    detail=str(c.get("error") or c.get("summary") or "Inspection check failed"),
                    evidence={"case": c, "inspection_run_id": run_id},
                    argos_sid=argos_sid,
                    now=now,
                )

            for cl in unexpected:
                if not isinstance(cl, dict):
                    continue
                lvl = str(cl.get("level") or "info").lower()
                if lvl not in ("fatal", "panic", "critical", "error"):
                    continue
                fp = str(cl.get("fingerprint") or "")
                app = str(cl.get("app") or "unknown")
                prio = "P1" if lvl in ("fatal", "panic", "critical") else "P2"
                self._upsert_task_locked(
                    dedup_key=f"fp:{fp}",
                    stage="inspect",
                    category="log-fingerprint",
                    priority=prio,
                    autonomy_level="L2_GITOPS_PR",
                    target=app,
                    title=f"[{lvl}] {app} fingerprint {fp}",
                    detail=f"Seen {cl.get('count', 1)}x: {str(cl.get('signature') or '')[:220]}",
                    evidence={"cluster": cl, "inspection_run_id": run_id},
                    argos_sid=argos_sid,
                    now=now,
                )

            for cl in expired:
                if not isinstance(cl, dict):
                    continue
                fp = str(cl.get("fingerprint") or "")
                app = str(cl.get("app") or "unknown")
                self._upsert_task_locked(
                    dedup_key=f"expired-noise:{fp}",
                    stage="inspect",
                    category="expired-noise",
                    priority="P2",
                    autonomy_level="L2_GITOPS_PR",
                    target=app,
                    title=f"Expired noise baseline on {app} ({fp})",
                    detail=str(cl.get("signature") or "Noise suppression ticket expired"),
                    evidence={"cluster": cl, "inspection_run_id": run_id},
                    argos_sid=argos_sid,
                    now=now,
                )

            pass_cnt = int(summary.get("pass", 0))
            fail_cnt = int(summary.get("fail", 0))
            run_status = str(report.get("status") or "pass")

            # Auto-verify & close recovered inspect/availability/canary/stale log tasks.
            passing_inspect_keys = [
                f"inspect:{c['id']}"
                for c in cases
                if c.get("status") == "pass" and c.get("id")
            ]
            passing_avail_keys: list[str] = []
            for c in cases:
                if c.get("status") != "pass":
                    continue
                cid = str(c.get("id") or "")
                if cid.startswith("mothowl:probe-"):
                    passing_avail_keys.append(f"opt:availability:{cid.removeprefix('mothowl:probe-')}")
                title = str(c.get("title") or "")
                if title.startswith("Probe "):
                    passing_avail_keys.append(f"opt:availability:{title.removeprefix('Probe ').strip()}")
            if passing_inspect_keys or passing_avail_keys:
                self._auto_resolve_tasks_locked(
                    set(passing_inspect_keys + passing_avail_keys),
                    verified_by="probe_verified_pass",
                    summary=f"Inspection run #{run_id} verified check passing",
                    evidence={"inspection_run_id": run_id},
                    now=now,
                )
            active_fps = {
                str(cl.get("fingerprint") or "")
                for cl in unexpected
                if isinstance(cl, dict) and cl.get("fingerprint")
            }
            if active_fps or findings.get("noise_evaluation"):
                self._auto_resolve_stale_fingerprints_locked(active_fps, abs_minutes=20, now=now)
            self._auto_resolve_noise_fingerprints_locked(now=now)
            self._auto_resolve_tls_and_volume_locked(
                cases=cases,
                volumes=volumes,
                tls_warn_days=tls_warn_days,
                optimize_volume_threshold=optimize_volume_threshold,
                now=now,
            )
            self._auto_resolve_recovered_canaries_locked(
                fail_count=fail_cnt, active_fps=active_fps, now=now
            )

            ev_msg = f"{pass_cnt}/{pass_cnt + fail_cnt} checks pass · {len(volumes)} SLS apps"
            if argos_sid:
                ev_msg += f" · Argos #{argos_sid}"
            self._record_event_locked(
                "inspect.completed",
                "inspect",
                ev_msg,
                status=run_status,
                meta={
                    "run_id": run_id,
                    "argos_sid": argos_sid,
                    "min_tls_days": min_tls,
                    "fail_count": fail_cnt,
                },
                now=now,
            )

            self._conn.commit()
            return run_id

    def record_optimization(
        self,
        repo_summary: dict[str, Any],
        recommendations: list[dict[str, Any]],
    ) -> int:
        """Persist an optimization run and upsert ranked proposals into ops_tasks."""
        now = _utc_now()
        with self._lock:
            cur = self._conn.execute(
                "INSERT INTO optimization_runs (repo_count, repos_with_ci, repos_dirty, recommendations_json, created_at) "
                "VALUES (?, ?, ?, ?, ?)",
                (
                    int(repo_summary.get("repo_count", 0)),
                    int(repo_summary.get("repos_with_ci", 0)),
                    int(repo_summary.get("repos_dirty", 0)),
                    json.dumps(recommendations, ensure_ascii=False),
                    now,
                ),
            )
            run_id = int(cur.lastrowid or 0)
            for rec in recommendations:
                cat = str(rec.get("category") or "optimize")
                target = str(rec.get("target") or "fleet")
                detail = str(rec.get("detail") or "")
                prio = str(rec.get("priority") or "P3")
                level = str(rec.get("level") or "L2_GITOPS_PR")
                dk = f"opt:{cat}:{target}"
                if self._is_muted_locked(dk, now):
                    continue
                self._upsert_task_locked(
                    dedup_key=dk,
                    stage="optimize",
                    category=cat,
                    priority=prio,
                    autonomy_level=level,
                    target=target,
                    title=f"{cat}: {target}",
                    detail=detail,
                    evidence={"recommendation": rec, "optimization_run_id": run_id},
                    now=now,
                )
            self._record_event_locked(
                "optimize.completed",
                "optimize",
                f"{int(repo_summary.get('repo_count', 0))} repos audited · {len(recommendations)} proposals",
                status="info",
                meta={"run_id": run_id, "proposals": len(recommendations)},
                now=now,
            )
            self._conn.commit()
            return run_id

    def _row_to_task(self, row: sqlite3.Row) -> dict[str, Any]:
        keys = set(row.keys())
        resolution = json.loads(row["resolution_json"] or "{}") if "resolution_json" in keys else {}
        if not isinstance(resolution, dict):
            resolution = {}
        runner_status = str(row["runner_status"])
        has_session = bool(str(row["session_id"] or "") or row["acahti_item_id"] is not None)
        return {
            "id": int(row["id"]),
            "ref": f"MO-{row['id']}",
            "dedup_key": str(row["dedup_key"]),
            "stage": str(row["stage"]),
            "category": str(row["category"]),
            "type_key": category_to_type_key(str(row["category"])),
            "priority": str(row["priority"]),
            "autonomy_level": str(row["autonomy_level"]),
            "target": str(row["target"]),
            "title": str(row["title"]),
            "detail": str(row["detail"]),
            "evidence": json.loads(row["evidence_json"] or "{}"),
            "hit_count": int(row["hit_count"]),
            "runner_backend": str(row["runner_backend"]),
            "runner_status": runner_status,
            "loop_stage": _compute_loop_stage(
                runner_status, has_session=has_session, resolution=resolution
            ),
            "workspace_id": str(row["workspace_id"]),
            "session_id": str(row["session_id"]),
            "session_title": str(row["session_title"]),
            "acahti_item_id": int(row["acahti_item_id"]) if row["acahti_item_id"] is not None else None,
            "argos_sid": str(row["argos_sid"]),
            "last_error": str(row["last_error"]),
            "dispatched_at": str(row["dispatched_at"]) if "dispatched_at" in keys else "",
            "resolved_at": str(row["resolved_at"]) if "resolved_at" in keys else "",
            "resolution": resolution,
            "created_at": str(row["created_at"]),
            "updated_at": str(row["updated_at"]),
            "last_seen_at": str(row["last_seen_at"]),
        }

    def list_tasks(self, *, status: str = "", stage: str = "", limit: int = 120) -> list[dict[str, Any]]:
        clauses: list[str] = []
        params: list[Any] = []
        if status:
            clauses.append("runner_status = ?")
            params.append(status)
        if stage:
            clauses.append("stage = ?")
            params.append(stage)
        where = f"WHERE {' AND '.join(clauses)}" if clauses else ""
        sql = (
            f"SELECT * FROM ops_tasks {where} "
            "ORDER BY CASE runner_status "
            "WHEN 'running' THEN 0 WHEN 'healing' THEN 1 WHEN 'queued' THEN 2 WHEN 'blocked' THEN 3 "
            "WHEN 'failed' THEN 4 WHEN 'open' THEN 5 WHEN 'idle' THEN 6 ELSE 7 END, "
            "CASE priority WHEN 'P1' THEN 0 WHEN 'P2' THEN 1 ELSE 2 END, "
            "updated_at DESC LIMIT ?"
        )
        params.append(limit)
        with self._lock:
            rows = self._conn.execute(sql, params).fetchall()
        return [self._row_to_task(r) for r in rows]

    def get_task(self, task_id: int) -> dict[str, Any] | None:
        with self._lock:
            row = self._conn.execute("SELECT * FROM ops_tasks WHERE id = ?", (task_id,)).fetchone()
        return self._row_to_task(row) if row is not None else None

    def get_task_by_dedup_key(self, dedup_key: str) -> dict[str, Any] | None:
        dk = (dedup_key or "").strip()
        if not dk:
            return None
        with self._lock:
            row = self._conn.execute(
                "SELECT * FROM ops_tasks WHERE dedup_key = ? ORDER BY id DESC LIMIT 1",
                (dk,),
            ).fetchone()
        return self._row_to_task(row) if row is not None else None

    def mute_by_dedup_key_or_task(
        self,
        *,
        task_id: int | None = None,
        dedup_key: str = "",
        days: int = 14,
        reason: str = "operator_muted",
    ) -> dict[str, Any]:
        """Mute an anomaly by task_id or dedup_key with a cooldown expiry lock."""
        if task_id is not None:
            task = self.mute_task(task_id, days=days, reason=reason)
            if task is None:
                raise KeyError(f"Task {task_id} not found")
            return {"ok": True, "task": task, "dedup_key": task["dedup_key"], "muted_days": days}
        if not dedup_key:
            raise ValueError("task_id or dedup_key is required")
        exp_iso = self.mute_dedup_key(dedup_key, days=days, reason=reason)
        with self._lock:
            row = self._conn.execute(
                "SELECT id FROM ops_tasks WHERE dedup_key = ? ORDER BY id DESC LIMIT 1",
                (dedup_key,),
            ).fetchone()
        task = self.update_task(int(row["id"]), runner_status="archived") if row is not None else None
        self.record_event(
            "task.muted",
            "ops",
            f"{dedup_key[:64]} muted for {days}d",
            status="info",
            meta={"dedup_key": dedup_key, "expires_at": exp_iso},
        )
        return {"ok": True, "task": task, "dedup_key": dedup_key, "expires_at": exp_iso, "muted_days": days}

    def update_task(self, task_id: int, **fields: Any) -> dict[str, Any] | None:
        allowed = {
            "stage",
            "runner_backend",
            "runner_status",
            "workspace_id",
            "session_id",
            "session_title",
            "acahti_item_id",
            "last_error",
            "dispatched_at",
            "resolved_at",
            "resolution_json",
        }
        now = _utc_now()
        updates: dict[str, Any] = {}
        for k, v in fields.items():
            if k == "resolution":
                updates["resolution_json"] = json.dumps(v, ensure_ascii=False)
            elif k in allowed:
                updates[k] = v
        if not updates:
            return self.get_task(task_id)
        updates["updated_at"] = now
        if updates.get("runner_status") == "done" and "resolved_at" not in updates:
            updates["resolved_at"] = now
        set_clause = ", ".join(f"{k} = ?" for k in updates)
        with self._lock:
            if updates.get("runner_status") in ("running", "queued", "healing") and "dispatched_at" not in updates:
                existing = self._conn.execute(
                    "SELECT dispatched_at FROM ops_tasks WHERE id = ?", (task_id,)
                ).fetchone()
                if existing is not None and not str(existing["dispatched_at"] or ""):
                    updates["dispatched_at"] = now
                    set_clause = ", ".join(f"{k} = ?" for k in updates)
            self._conn.execute(
                f"UPDATE ops_tasks SET {set_clause} WHERE id = ?",
                (*updates.values(), task_id),
            )
            self._conn.commit()
            row = self._conn.execute("SELECT * FROM ops_tasks WHERE id = ?", (task_id,)).fetchone()
        return self._row_to_task(row) if row is not None else None

    def latest_inspection(self) -> dict[str, Any] | None:
        with self._lock:
            row = self._conn.execute(
                "SELECT * FROM inspection_runs ORDER BY id DESC LIMIT 1"
            ).fetchone()
        if row is None:
            return None
        payload = json.loads(row["payload_json"] or "{}")
        return {
            "id": int(row["id"]),
            "stamp": str(row["stamp"]),
            "env": str(row["env"]),
            "status": str(row["status"]),
            "pass_count": int(row["pass_count"]),
            "fail_count": int(row["fail_count"]),
            "skip_count": int(row["skip_count"]),
            "min_tls_days": int(row["min_tls_days"]) if row["min_tls_days"] is not None else None,
            "sls_apps": int(row["sls_apps"]),
            "sls_total_lines": int(row["sls_total_lines"]),
            "unexpected_clusters": int(row["unexpected_clusters"]),
            "suppressed_clusters": int(row["suppressed_clusters"]),
            "expired_clusters": int(row["expired_clusters"]),
            "argos_sid": str(row["argos_sid"]),
            "argos_url": str(row["argos_url"]),
            "created_at": str(row["created_at"]),
            "report": payload.get("report") or {},
            "findings": payload.get("findings") or {},
        }

    def list_inspection_history(self, limit: int = 24) -> list[dict[str, Any]]:
        with self._lock:
            rows = self._conn.execute(
                "SELECT id, stamp, env, status, pass_count, fail_count, skip_count, "
                "min_tls_days, sls_apps, sls_total_lines, unexpected_clusters, "
                "suppressed_clusters, expired_clusters, argos_sid, argos_url, created_at "
                "FROM inspection_runs ORDER BY id DESC LIMIT ?",
                (limit,),
            ).fetchall()
        return [dict(r) for r in rows]

    def latest_optimization(self) -> dict[str, Any] | None:
        with self._lock:
            row = self._conn.execute(
                "SELECT * FROM optimization_runs ORDER BY id DESC LIMIT 1"
            ).fetchone()
        if row is None:
            return None
        return {
            "id": int(row["id"]),
            "repo_count": int(row["repo_count"]),
            "repos_with_ci": int(row["repos_with_ci"]),
            "repos_dirty": int(row["repos_dirty"]),
            "recommendations": json.loads(row["recommendations_json"] or "[]"),
            "created_at": str(row["created_at"]),
        }

    def pipeline_metrics(self) -> dict[str, Any]:
        with self._lock:
            rows = self._conn.execute(
                "SELECT runner_status, COUNT(*) AS cnt FROM ops_tasks GROUP BY runner_status"
            ).fetchall()
            ins_cnt = int(
                self._conn.execute("SELECT COUNT(*) FROM inspection_runs").fetchone()[0]
            )
            opt_cnt = int(
                self._conn.execute("SELECT COUNT(*) FROM optimization_runs").fetchone()[0]
            )
            stage_rows = self._conn.execute(
                "SELECT stage, COUNT(*) AS cnt FROM ops_tasks WHERE runner_status NOT IN ('done','archived') GROUP BY stage"
            ).fetchall()
            all_tasks = self._conn.execute(
                "SELECT id, title, target, category, priority, autonomy_level, runner_status, "
                "session_id, acahti_item_id, dispatched_at, resolved_at, updated_at, resolution_json "
                "FROM ops_tasks ORDER BY CASE WHEN resolved_at != '' THEN resolved_at ELSE updated_at END DESC LIMIT 200"
            ).fetchall()
        by_status = {str(r["runner_status"]): int(r["cnt"]) for r in rows}
        by_stage = {str(r["stage"]): int(r["cnt"]) for r in stage_rows}
        active = sum(by_status.get(s, 0) for s in ("queued", "running", "healing", "blocked", "idle"))

        detected_count = 0
        fixing_count = 0
        verifying_count = 0
        verified_count = 0
        auto_verified_count = 0
        l1_healed_count = 0
        mttr_samples: list[int] = []
        active_remediations: list[dict[str, Any]] = []
        recent_proofs: list[dict[str, Any]] = []

        for r in all_tasks:
            st = str(r["runner_status"])
            res = json.loads(r["resolution_json"] or "{}")
            if not isinstance(res, dict):
                res = {}
            has_sess = bool(str(r["session_id"] or "") or r["acahti_item_id"] is not None)
            ls = _compute_loop_stage(st, has_session=has_sess, resolution=res)
            if ls == "detected":
                detected_count += 1
            elif ls == "fixing":
                fixing_count += 1
            elif ls == "verifying":
                verifying_count += 1
            elif st == "done":
                verified_count += 1
                if res.get("auto_closed"):
                    auto_verified_count += 1
                if isinstance(res.get("mttr_s"), (int, float)):
                    mttr_samples.append(int(res["mttr_s"]))
                if len(recent_proofs) < 8:
                    recent_proofs.append(
                        {
                            "id": int(r["id"]),
                            "ref": f"MO-{r['id']}",
                            "title": str(r["title"]),
                            "target": str(r["target"]),
                            "category": str(r["category"]),
                            "autonomy_level": str(r["autonomy_level"]),
                            "resolved_at": str(r["resolved_at"] or r["updated_at"]),
                            "resolution": res,
                        }
                    )
            if str(r["autonomy_level"]) == "L1_SAFE_HEAL" and st in ("healing", "done"):
                l1_healed_count += 1
            if ls in ("fixing", "verifying") and len(active_remediations) < 6:
                active_remediations.append(
                    {
                        "id": int(r["id"]),
                        "ref": f"MO-{r['id']}",
                        "title": str(r["title"]),
                        "target": str(r["target"]),
                        "runner_status": st,
                        "loop_stage": ls,
                        "autonomy_level": str(r["autonomy_level"]),
                        "action": str(res.get("action") or ("session" if has_sess else st)),
                        "summary": str(res.get("summary") or ""),
                    }
                )

        avg_mttr = int(round(sum(mttr_samples) / len(mttr_samples))) if mttr_samples else None
        type_buckets: dict[str, dict[str, int]] = {
            str(entry["type_key"]): {"total": 0, "detected": 0, "fixing": 0, "verifying": 0, "verified": 0}
            for entry in TYPE_CATALOG
        }
        for r in all_tasks:
            st = str(r["runner_status"])
            res = json.loads(r["resolution_json"] or "{}")
            if not isinstance(res, dict):
                res = {}
            has_sess = bool(str(r["session_id"] or "") or r["acahti_item_id"] is not None)
            ls = _compute_loop_stage(st, has_session=has_sess, resolution=res)
            tk = category_to_type_key(str(r["category"]))
            b = type_buckets[tk]
            if st == "archived" and not res.get("verified_by"):
                continue
            b["total"] += 1
            if ls in ("detected", "fixing", "verifying", "verified"):
                b[ls] += 1
        type_matrix = [
            {
                "type_key": entry["type_key"],
                "order": entry["order"],
                "zh_name": entry["zh_name"],
                "en_name": entry["en_name"],
                "default_level": entry["default_level"],
                "zh_followup": entry["zh_followup"],
                "en_followup": entry["en_followup"],
                "zh_verify": entry["zh_verify"],
                "en_verify": entry["en_verify"],
                **type_buckets[str(entry["type_key"])],
            }
            for entry in TYPE_CATALOG
        ]
        return {
            "inspection_runs": ins_cnt,
            "optimization_runs": opt_cnt,
            "open_tasks": by_status.get("open", 0),
            "active_sessions": active,
            "running_sessions": by_status.get("running", 0) + by_status.get("healing", 0),
            "failed_tasks": by_status.get("failed", 0),
            "done_tasks": by_status.get("done", 0) + by_status.get("archived", 0),
            "stage_inspect": by_stage.get("inspect", 0),
            "stage_ops": by_stage.get("ops", 0),
            "stage_optimize": by_stage.get("optimize", 0),
            "detected_count": detected_count,
            "fixing_count": fixing_count,
            "verifying_count": verifying_count,
            "verified_count": verified_count,
            "auto_verified_count": auto_verified_count,
            "l1_healed_count": l1_healed_count,
            "avg_mttr_s": avg_mttr,
            "active_remediations": active_remediations,
            "recent_proofs": recent_proofs,
            "type_matrix": type_matrix,
        }
