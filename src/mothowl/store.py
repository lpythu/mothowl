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
"""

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
                self._upsert_task_locked(
                    dedup_key=f"opt:{cat}:{target}",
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
