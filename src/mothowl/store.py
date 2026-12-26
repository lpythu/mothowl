"""SQLite lifecycle store for Mothowl (/motou/) inspections, ops tasks, and optimizations."""

import datetime
import json
import sqlite3
import threading
from pathlib import Path
from typing import Any


def _utc_now() -> str:
    return datetime.datetime.now(tz=datetime.timezone.utc).replace(microsecond=0).isoformat()


_SCHEMA = """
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
    transcript_json TEXT NOT NULL DEFAULT '[]',
    changes_json TEXT NOT NULL DEFAULT '[]',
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

_OPEN_STATUSES = ("open", "queued", "running", "idle", "blocked", "failed")


class LifecycleStore:
    """Thread-safe WAL SQLite store backing the full inspect -> ops -> optimize loop."""

    def __init__(self, db_path: str | Path) -> None:
        self.db_path = Path(db_path).expanduser()
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._lock = threading.Lock()
        self._conn = sqlite3.connect(str(self.db_path), check_same_thread=False)
        self._conn.row_factory = sqlite3.Row
        with self._lock:
            self._conn.execute("PRAGMA journal_mode=WAL")
            self._conn.execute("PRAGMA foreign_keys=ON")
            self._conn.executescript(_SCHEMA)
            self._conn.commit()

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

    def repo_has_active_pr_task(self, target: str) -> bool:
        """Return True if target already holds an active dispatched Benchyard PR session."""
        norm = target.strip().lower()
        if not norm:
            return False
        with self._lock:
            rows = self._conn.execute(
                "SELECT target FROM ops_tasks WHERE runner_status IN ('queued','running','idle','blocked') "
                "AND (session_id != '' OR acahti_item_id IS NOT NULL)"
            ).fetchall()
        return any(str(r["target"]).strip().lower() == norm for r in rows)

    def count_dispatched_since(self, since_iso: str) -> int:
        """Count distinct dispatched sessions updated since since_iso (daily PR budget valve)."""
        with self._lock:
            row = self._conn.execute(
                "SELECT COUNT(*) FROM ops_tasks "
                "WHERE (session_id != '' OR acahti_item_id IS NOT NULL) AND updated_at >= ?",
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

    def record_inspection(
        self,
        report: dict[str, Any],
        findings: dict[str, Any],
        *,
        stamp: str,
        argos_sid: str = "",
        argos_url: str = "",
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
        return {
            "id": int(row["id"]),
            "ref": f"MO-{row['id']}",
            "dedup_key": str(row["dedup_key"]),
            "stage": str(row["stage"]),
            "category": str(row["category"]),
            "priority": str(row["priority"]),
            "autonomy_level": str(row["autonomy_level"]),
            "target": str(row["target"]),
            "title": str(row["title"]),
            "detail": str(row["detail"]),
            "evidence": json.loads(row["evidence_json"] or "{}"),
            "hit_count": int(row["hit_count"]),
            "runner_backend": str(row["runner_backend"]),
            "runner_status": str(row["runner_status"]),
            "workspace_id": str(row["workspace_id"]),
            "session_id": str(row["session_id"]),
            "session_title": str(row["session_title"]),
            "acahti_item_id": int(row["acahti_item_id"]) if row["acahti_item_id"] is not None else None,
            "argos_sid": str(row["argos_sid"]),
            "last_error": str(row["last_error"]),
            "messages": json.loads(row["transcript_json"] or "[]"),
            "changes": json.loads(row["changes_json"] or "[]"),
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
            "WHEN 'running' THEN 0 WHEN 'queued' THEN 1 WHEN 'blocked' THEN 2 WHEN 'failed' THEN 3 "
            "WHEN 'open' THEN 4 WHEN 'idle' THEN 5 ELSE 6 END, "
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

    def create_manual_task(
        self,
        *,
        stage: str,
        category: str,
        priority: str,
        autonomy_level: str,
        target: str,
        title: str,
        detail: str,
        evidence: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        now = _utc_now()
        dedup = f"manual:{category}:{target}:{title[:60]}"
        with self._lock:
            tid = self._upsert_task_locked(
                dedup_key=dedup,
                stage=stage,
                category=category,
                priority=priority,
                autonomy_level=autonomy_level,
                target=target,
                title=title,
                detail=detail,
                evidence=evidence or {},
                now=now,
            )
            self._conn.commit()
            row = self._conn.execute("SELECT * FROM ops_tasks WHERE id = ?", (tid,)).fetchone()
        assert row is not None
        return self._row_to_task(row)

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
            "transcript_json",
            "changes_json",
        }
        updates: dict[str, Any] = {}
        for k, v in fields.items():
            if k == "messages":
                updates["transcript_json"] = json.dumps(v, ensure_ascii=False)
            elif k == "changes":
                updates["changes_json"] = json.dumps(v, ensure_ascii=False)
            elif k in allowed:
                updates[k] = v
        if not updates:
            return self.get_task(task_id)
        updates["updated_at"] = _utc_now()
        set_clause = ", ".join(f"{k} = ?" for k in updates)
        with self._lock:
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

    def pipeline_metrics(self) -> dict[str, int]:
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
        by_status = {str(r["runner_status"]): int(r["cnt"]) for r in rows}
        by_stage = {str(r["stage"]): int(r["cnt"]) for r in stage_rows}
        active = sum(by_status.get(s, 0) for s in ("queued", "running", "blocked", "idle"))
        return {
            "inspection_runs": ins_cnt,
            "optimization_runs": opt_cnt,
            "open_tasks": by_status.get("open", 0),
            "active_sessions": active,
            "running_sessions": by_status.get("running", 0),
            "failed_tasks": by_status.get("failed", 0),
            "done_tasks": by_status.get("done", 0) + by_status.get("archived", 0),
            "stage_inspect": by_stage.get("inspect", 0),
            "stage_ops": by_stage.get("ops", 0),
            "stage_optimize": by_stage.get("optimize", 0),
        }
