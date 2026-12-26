"""Threaded REST, OpenAPI 3.1, and Web Console server for Mothowl (/motou/)."""

import datetime
import hmac
import http.cookies
import http.server
import json
import os
import secrets
import threading
import time
import urllib.parse
from collections.abc import Callable
from pathlib import Path
from typing import Any

from mothowl import __version__
from mothowl.auth import (
    build_authorize_redirect,
    exchange_code_and_verify_user,
    load_oauth_settings,
    sign_token,
    verify_token,
)
from mothowl.benchyard import (
    MothowlOrchestrator,
    RunnerSettings,
    sanitize_runner_text,
    save_runner_overrides,
)
from mothowl.compute import run_compute_checks
from mothowl.config import load_config
from mothowl.dashboard_ui import LOGO_SVG, render_dashboard_html
from mothowl.noise import evaluate_clusters, load_noise_rules
from mothowl.omni import OmniEngine, save_omni_settings
from mothowl.probes import run_probes, targets_from_manifest
from mothowl.prom import run_prometheus_checks
from mothowl.report import build_argos_report, stream_to_acahti, write_evidence_bundle
from mothowl.repos import scan_workspace_repos
from mothowl.sls import AliyunSLSClient
from mothowl.store import LifecycleStore
from mothowl.taxonomy import classify_followup_state, resolve_target_route


def _slug(text: str) -> str:
    cleaned = "".join(ch if ch.isalnum() else "-" for ch in text.lower())
    return "-".join(part for part in cleaned.split("-") if part)[:64] or "check"


def _is_loopback(host: str) -> bool:
    return host.strip() in ("127.0.0.1", "localhost", "::1")


def _load_or_create_token(path: Path) -> str:
    if path.is_file():
        tok = path.read_text(encoding="utf-8").strip()
        if tok:
            return tok
    path.parent.mkdir(parents=True, exist_ok=True)
    tok = secrets.token_urlsafe(32)
    path.write_text(tok + "\n", encoding="utf-8")
    os.chmod(path, 0o600)
    return tok


def _parse_stamp_ts(raw: str) -> float:
    text = str(raw or "").strip()
    if not text:
        return 0.0
    try:
        dt = datetime.datetime.fromisoformat(text.replace("Z", "+00:00"))
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=datetime.timezone.utc)
        return dt.timestamp()
    except ValueError:
        pass
    for fmt in ("%Y%m%d-%H%M%S", "%Y%m%dT%H%M%SZ"):
        try:
            return datetime.datetime.strptime(text[:15], fmt).replace(
                tzinfo=datetime.timezone.utc
            ).timestamp()
        except ValueError:
            continue
    return 0.0


def _build_patrol_timeline(
    history: list[dict[str, Any]],
    argos_runs: list[dict[str, Any]],
    limit: int = 24,
) -> list[dict[str, Any]]:
    """Merge local SQLite inspection runs and Acahti Argos runs into chronological slots."""
    entries: list[dict[str, Any]] = []
    seen_sids: set[str] = set()
    local_ts: list[float] = []

    for h in history:
        sid = str(h.get("argos_sid") or "").strip()
        if sid:
            seen_sids.add(sid)
        ts = _parse_stamp_ts(str(h.get("created_at") or h.get("stamp") or ""))
        if ts:
            local_ts.append(ts)
        entries.append(
            {
                "sid": sid,
                "stamp": str(h.get("stamp") or ""),
                "created_at": str(h.get("created_at") or ""),
                "env": str(h.get("env") or "default"),
                "status": str(h.get("status") or "pass"),
                "pass_count": int(h.get("pass_count") or 0),
                "fail_count": int(h.get("fail_count") or 0),
                "min_tls_days": h.get("min_tls_days"),
                "source": "local+argos" if sid else "local",
                "url": str(h.get("argos_url") or ""),
                "_ts": ts,
            }
        )

    for r in argos_runs:
        sid = str(r.get("sid") or "").strip()
        if sid and sid in seen_sids:
            continue
        raw_time = str(r.get("created_at") or r.get("started_at") or r.get("stamp") or "")
        ts = _parse_stamp_ts(raw_time)
        # Deduplicate when local run and Argos run occurred within 120s without linked sid
        if ts and any(abs(ts - lt) <= 120 for lt in local_ts):
            continue
        if sid:
            seen_sids.add(sid)
        s_counts = r.get("summary") if isinstance(r.get("summary"), dict) else {}
        entries.append(
            {
                "sid": sid,
                "stamp": str(r.get("stamp") or ""),
                "created_at": raw_time,
                "env": str(r.get("env") or "default"),
                "status": str(r.get("status") or "pass"),
                "pass_count": int(r.get("pass_count") or s_counts.get("pass") or 0),
                "fail_count": int(r.get("fail_count") or s_counts.get("fail") or 0),
                "min_tls_days": None,
                "source": "argos",
                "url": str(r.get("url") or r.get("view_url") or ""),
                "_ts": ts,
            }
        )

    entries.sort(key=lambda item: (item["_ts"], item["stamp"], item["sid"]))
    trimmed = entries[-limit:]
    for item in trimmed:
        item.pop("_ts", None)
    return trimmed


def _build_instances_matrix(
    manifest: dict[str, Any],
    latest_inspection: dict[str, Any] | None,
) -> list[dict[str, Any]]:
    """Aggregate probe health, latency, and TLS horizon per declared core instance."""
    raw_inst = manifest.get("instances") or []
    if not isinstance(raw_inst, list) or not raw_inst:
        return []
    cases = ((latest_inspection or {}).get("report") or {}).get("cases") or []
    out: list[dict[str, Any]] = []
    for item in raw_inst:
        if not isinstance(item, dict) or not item.get("id"):
            continue
        iid = str(item["id"]).strip()
        matched = [
            c
            for c in cases
            if isinstance(c, dict)
            and (
                str((c.get("metrics") or {}).get("instance") or "") == iid
                or str(c.get("id") or "").startswith(f"mothowl:probe-{_slug(iid)}")
            )
        ]
        pass_cnt = sum(1 for c in matched if c.get("status") == "pass")
        fail_cnt = sum(1 for c in matched if c.get("status") == "fail")
        tls_vals = [
            int(c["metrics"]["tls_days_remaining"])
            for c in matched
            if isinstance(c.get("metrics"), dict)
            and c["metrics"].get("tls_days_remaining") is not None
        ]
        lat_vals = [float(c.get("elapsed_s") or 0.0) for c in matched]
        status = (
            "pending"
            if not matched
            else ("fail" if fail_cnt > 0 else "pass")
        )
        out.append(
            {
                "id": iid,
                "name": str(item.get("name") or iid),
                "product": str(item.get("product") or ""),
                "tier": str(item.get("tier") or ""),
                "transport": str(item.get("transport") or "Direct HTTPS"),
                "notes": str(item.get("notes") or ""),
                "status": status,
                "pass_count": pass_cnt,
                "fail_count": fail_cnt,
                "total_count": len(matched),
                "max_latency_s": round(max(lat_vals), 3) if lat_vals else 0.0,
                "min_tls_days": min(tls_vals) if tls_vals else None,
                "checks": [
                    {
                        "name": str(c.get("title") or c.get("id") or "").removeprefix("Probe "),
                        "status": str(c.get("status") or "skip"),
                        "summary": str(c.get("error") or c.get("summary") or ""),
                    }
                    for c in matched
                ],
            }
        )
    return out


def build_openapi_spec() -> dict[str, Any]:
    """Return an OpenAPI 3.1 document compatible with Rungent and external MCP adapters."""
    def op(summary: str, method: str, tag: str) -> dict[str, Any]:
        return {
            "summary": summary,
            "tags": [tag],
            "x-mothowl-mutating": method.upper() in ("POST", "PUT", "DELETE"),
            "responses": {"200": {"description": "OK"}},
        }

    return {
        "openapi": "3.1.0",
        "info": {
            "title": "Mothowl (/motou/) Lifecycle Dashboard API",
            "version": __version__,
            "description": (
                "Full-lifecycle inspection, white-box log intelligence, Benchyard runner "
                "orchestration, and continuous optimization API."
            ),
        },
        "paths": {
            "/api/heartbeat": {"get": op("Get live daemon heartbeat, countdown, active scan phase, and recent events", "GET", "overview")},
            "/healthz": {"get": op("Unauthenticated liveness and readiness probe", "GET", "system")},
            "/api/auth/status": {"get": op("Inspect authentication and OAuth SSO status", "GET", "auth")},
            "/api/auth/sso/acahti/start": {"get": op("Start OAuth 2.0 PKCE S256 SSO login flow", "GET", "auth")},
            "/api/auth/logout": {"post": op("Clear the current session cookie", "POST", "auth")},
            "/api/overview": {"get": op("Get lifecycle pipeline overview, probes, logs, tasks, schedules, and Argos runs", "GET", "overview")},
            "/api/omni": {"get": op("Get 7-domain Omni-Watch events, 54-repo policy matrix, release canaries, and quota usage", "GET", "omni")},
            "/api/omni/ingest-repos": {"post": op("Ingest repo snapshots and policy bundles from a workspace scan", "POST", "omni")},
            "/api/omni/settings": {"put": op("Update Omni-Watch governance & PR quota settings (mode 0600)", "PUT", "omni")},
            "/api/omni/sync": {"post": op("Run an immediate 7-domain Omni-Watch sync + policy scan + canary evaluation", "POST", "omni")},
            "/api/webhooks/acahti": {"post": op("Receive HMAC-signed Acahti report/alert/chat webhooks", "POST", "webhooks")},
            "/api/webhooks/github": {"post": op("Receive HMAC-signed GitHub push/release/workflow webhooks", "POST", "webhooks")},
            "/api/inspect/run": {"post": op("Run dual-track HTTP/TLS + SLS SQL inspection cycle", "POST", "inspect")},
            "/api/optimize/run": {"post": op("Run fleet TLS, log-volume, and multi-repo drift optimization scan", "POST", "optimize")},
            "/api/logs/drilldown": {"post": op("Fetch redacted +-2m SLS log context for an app and timestamp", "POST", "logs")},
            "/api/tasks/{id}": {"get": op("Sync and read a task with sanitized Benchyard transcript and changed files", "GET", "ops")},
            "/api/tasks/{id}/dispatch": {"post": op("Dispatch an ops/optimize task to benchyard-cn MCP or Acahti runner", "POST", "ops")},
            "/api/tasks/{id}/wake": {"post": op("Send a steering/follow-up prompt to a task's Benchyard session", "POST", "ops")},
            "/api/tasks/{id}/status": {"post": op("Update task status (open, done, archived) and archive remote session when closed", "POST", "ops")},
            "/api/tasks/{id}/mute": {"post": op("Archive a task and apply a dismissal cooldown lock (default 14 days)", "POST", "ops")},
            "/api/runner": {
                "get": op("Read Benchyard runner settings (tokens are write-only and masked)", "GET", "runner"),
                "put": op("Update Benchyard runner settings (persisted mode 0600)", "PUT", "runner"),
            },
            "/api/runner/test": {"post": op("Verify Benchyard MCP or Acahti runner connectivity", "POST", "runner")},
            "/api/schedules/{id}/run": {"post": op("Trigger a benchyard-cn schedule on demand", "POST", "schedules")},
        },
    }


def run_inspection_into_store(
    manifest_path: Path,
    manifest: dict[str, Any],
    store: LifecycleStore,
    *,
    env_override: str = "",
    window_s: int = 900,
    out_dir: str | Path = "out",
    push_dash: bool = False,
    progress_cb: Callable[[str, str, int], None] | None = None,
) -> dict[str, Any]:
    """Execute dual-track probes + SLS SQL fingerprinting + compute checks and store results."""
    def _emit(phase: str, step: str, pct: int) -> None:
        if progress_cb is not None:
            progress_cb(phase, step, pct)

    env_name = str(env_override or manifest.get("env") or "default")
    noise_path = manifest.get("noise_baseline")
    if noise_path and not Path(str(noise_path)).is_absolute():
        noise_path = manifest_path.resolve().parent / str(noise_path)
    rules = load_noise_rules(noise_path)

    cases: list[dict[str, Any]] = []
    findings: dict[str, Any] = {"volumes": [], "clusters": [], "noise_evaluation": {}}

    targets = targets_from_manifest(manifest)
    _emit("probing", f"Probing {len(targets)} HTTP/TCP & TLS endpoints", 20)
    for res in run_probes(targets):
        cid = f"mothowl:probe-{_slug(res.name)}"
        is_tcp = res.url.startswith("tcp://")
        if is_tcp:
            summary = f"TCP OK ({res.latency_s}s)" if res.ok else f"TCP FAIL ({res.latency_s}s)"
        else:
            summary = f"HTTP {res.status_code} ({res.latency_s}s)"
            if res.tls_days_remaining is not None:
                summary += f", TLS {res.tls_days_remaining}d"
        cases.append(
            {
                "id": cid,
                "slug": _slug(cid),
                "title": f"Probe {res.name}",
                "group": f"probe-{res.plane}",
                "pack": "mothowl",
                "iteration": 0,
                "status": "pass" if res.ok else "fail",
                "elapsed_s": res.latency_s,
                "summary": summary,
                "error": res.error,
                "metrics": {
                    "instance": res.instance,
                    "protocol": "tcp" if is_tcp else "http",
                    "status_code": res.status_code,
                    "latency_s": res.latency_s,
                    "tls_days_remaining": res.tls_days_remaining,
                },
            }
        )

    prom_cfg = manifest.get("prometheus")
    if isinstance(prom_cfg, dict) and prom_cfg.get("enabled", True):
        _emit("k8s_metrics", "Querying Prometheus K8s nodes, deployments & pod health", 42)
        for pchk in run_prometheus_checks(prom_cfg):
            cases.append(
                {
                    "id": pchk.check_id,
                    "slug": _slug(pchk.check_id),
                    "title": pchk.title,
                    "group": pchk.group,
                    "pack": "mothowl",
                    "iteration": 0,
                    "status": "skip" if pchk.skipped else ("pass" if pchk.ok else "fail"),
                    "elapsed_s": pchk.elapsed_s,
                    "summary": pchk.summary,
                    "error": pchk.error,
                    "metrics": pchk.metrics,
                }
            )

    sls_cfg = manifest.get("sls")
    if isinstance(sls_cfg, dict) and sls_cfg.get("enabled", True):
        _emit("sls_query", "Querying white-box SLS SQL & SHA-256 fingerprints", 55)
        client = AliyunSLSClient.from_env(sls_cfg)
        if client is None:
            cases.append(
                {
                    "id": "mothowl:sls-logs",
                    "slug": "mothowl-sls-logs",
                    "title": "White-box SLS log aggregation",
                    "group": "logs",
                    "pack": "mothowl",
                    "iteration": 0,
                    "status": "skip",
                    "elapsed_s": 0.0,
                    "summary": "SLS credentials env vars not set",
                    "error": "",
                    "metrics": {},
                }
            )
        else:
            st = time.monotonic()
            storm_threshold = int(sls_cfg.get("volume_threshold_per_window", 500000))
            try:
                volumes = client.query_app_volumes(window_s=window_s)
                all_clusters = client.query_error_clusters(window_s=window_s)
                extra_issues: list[str] = []
                for extra_cli in AliyunSLSClient.extra_clients_from_env(sls_cfg):
                    try:
                        volumes.extend(extra_cli.query_app_volumes(window_s=window_s))
                        all_clusters.extend(extra_cli.query_error_clusters(window_s=window_s))
                    except Exception as extra_exc:
                        extra_issues.append(
                            f"extra logstore {extra_cli.label}: {type(extra_exc).__name__}: {sanitize_runner_text(str(extra_exc), 120)}"
                        )
                volumes.sort(key=lambda v: v.count, reverse=True)
                ev = evaluate_clusters(all_clusters, rules)
                findings["volumes"] = [v.to_dict() for v in volumes]
                findings["clusters"] = [c.to_dict() for c in all_clusters]
                findings["noise_evaluation"] = ev.to_dict()
                storm_apps = [v for v in volumes if v.count > storm_threshold]
                fatal_unexpected = [
                    c for c in ev.unexpected if c.level in ("fatal", "panic", "critical")
                ]
                issues: list[str] = list(extra_issues)
                if storm_apps:
                    issues.append("log storm: " + ", ".join(f"{v.app}={v.count}" for v in storm_apps))
                if ev.expired:
                    issues.append(f"{len(ev.expired)} expired noise rules")
                if fatal_unexpected:
                    issues.append(f"{len(fatal_unexpected)} unexpected fatal/panic fingerprints")
                cases.append(
                    {
                        "id": "mothowl:sls-logs",
                        "slug": "mothowl-sls-logs",
                        "title": "White-box SLS log aggregation & fingerprinting",
                        "group": "logs",
                        "pack": "mothowl",
                        "iteration": 0,
                        "status": "fail" if issues else "pass",
                        "elapsed_s": round(time.monotonic() - st, 3),
                        "summary": (
                            f"{len(volumes)} apps scanned, {len(all_clusters)} clusters "
                            f"({len(ev.unexpected)} unexpected, {len(ev.suppressed)} suppressed)"
                        ),
                        "error": "; ".join(issues),
                        "metrics": {
                            "apps_scanned": len(volumes),
                            "clusters_total": len(all_clusters),
                            "clusters_unexpected": len(ev.unexpected),
                            "clusters_expired": len(ev.expired),
                            "clusters_suppressed": len(ev.suppressed),
                            "top_app_volume": volumes[0].count if volumes else 0,
                        },
                    }
                )
            except Exception as exc:
                cases.append(
                    {
                        "id": "mothowl:sls-logs",
                        "slug": "mothowl-sls-logs",
                        "title": "White-box SLS log aggregation & fingerprinting",
                        "group": "logs",
                        "pack": "mothowl",
                        "iteration": 0,
                        "status": "fail",
                        "elapsed_s": round(time.monotonic() - st, 3),
                        "summary": "",
                        "error": f"SLS query failed: {type(exc).__name__}: {sanitize_runner_text(str(exc), 200)}",
                        "metrics": {},
                    }
                )

    _emit("compute", "Checking compute disk & runner hygiene", 80)
    for chk in run_compute_checks(manifest):
        cid = f"mothowl:{_slug(chk.name)}"
        cases.append(
            {
                "id": cid,
                "slug": _slug(cid),
                "title": f"Compute {chk.name}",
                "group": "compute",
                "pack": "mothowl",
                "iteration": 0,
                "status": "skip" if chk.skipped else ("pass" if chk.ok else "fail"),
                "elapsed_s": 0.0,
                "summary": chk.summary,
                "error": "" if (chk.ok or chk.skipped) else chk.summary,
                "metrics": chk.metrics,
            }
        )

    _emit("streaming", "Persisting evidence & streaming to Acahti Argos", 92)
    report = build_argos_report("mothowl-inspect", env_name, cases, mode="once")
    stamp = datetime.datetime.now(tz=datetime.timezone.utc).strftime("%Y%m%d-%H%M%S")
    argos_sid = ""
    argos_url = ""
    if push_dash and os.environ.get("ACAHTI_ROOT_URL") and os.environ.get("ACAHTI_TOKEN"):
        try:
            run_dir = write_evidence_bundle(out_dir, "mothowl-inspect", report, findings)
            stamp = run_dir.name.split("__", 1)[0]
            argos_sid, argos_url = stream_to_acahti(report, run_dir, note="mothowl dashboard inspect")
        except Exception:
            argos_sid, argos_url = "", ""

    run_id = store.record_inspection(
        report,
        findings,
        stamp=stamp,
        argos_sid=argos_sid,
        argos_url=argos_url,
        tls_warn_days=int(manifest.get("tls_warn_days", 30)),
        optimize_volume_threshold=int((manifest.get("sls") or {}).get("optimize_volume_threshold", 50000))
        if isinstance(manifest.get("sls"), dict)
        else 50000,
    )
    _emit("idle", "Night-watch active", 100)
    return {
        "run_id": run_id,
        "stamp": stamp,
        "status": report["status"],
        "summary": report["summary"],
        "argos_sid": argos_sid,
        "argos_url": argos_url,
    }


def run_optimization_into_store(
    manifest: dict[str, Any],
    store: LifecycleStore,
    *,
    root_dir: str = "",
    progress_cb: Callable[[str, str, int], None] | None = None,
) -> dict[str, Any]:
    """Run TLS horizon, multi-repo drift, CI/CD coverage, and SLS volume optimization checks."""
    def _emit(phase: str, step: str, pct: int) -> None:
        if progress_cb is not None:
            progress_cb(phase, step, pct)

    recommendations: list[dict[str, Any]] = []
    tls_warn_days = int(manifest.get("tls_warn_days", 30))

    targets = targets_from_manifest(manifest)
    _emit("probing", f"Checking TLS renewal horizon ({len(targets)} targets)", 25)
    for res in run_probes(targets):
        if res.ok and res.tls_days_remaining is not None and res.tls_days_remaining < tls_warn_days:
            recommendations.append(
                {
                    "priority": "P2",
                    "category": "tls",
                    "target": res.name,
                    "detail": f"TLS expires in {res.tls_days_remaining}d ({res.tls_not_after})",
                    "level": "L2_GITOPS_PR",
                }
            )

    pairs = [
        (str(p["upstream"]), str(p["downstream"]))
        for p in (manifest.get("upstream_pairs") or [])
        if isinstance(p, dict) and p.get("upstream") and p.get("downstream")
    ]
    repo_root = root_dir or str(manifest.get("workspace_root") or ".")
    _emit("repos", "Auditing git repositories, CI coverage & upstream drift", 60)
    repo_rep = scan_workspace_repos(repo_root, pairs)
    for drift in repo_rep.drifts:
        if drift.behind_by and drift.behind_by > 0:
            recommendations.append(
                {
                    "priority": "P2",
                    "category": "upstream-drift",
                    "target": drift.downstream,
                    "detail": f"Behind {drift.upstream} by {drift.behind_by} commits",
                    "level": "L2_GITOPS_PR",
                }
            )
    for tool, skew in repo_rep.version_skew.items():
        if len(skew) > 1:
            recommendations.append(
                {
                    "priority": "P3",
                    "category": "dependency-skew",
                    "target": tool,
                    "detail": f"Multiple versions across fleet: {skew}",
                    "level": "L2_GITOPS_PR",
                }
            )

    sls_cfg = manifest.get("sls")
    if isinstance(sls_cfg, dict) and sls_cfg.get("enabled", True):
        _emit("sls_query", "Checking SLS log-volume optimization headroom", 82)
        client = AliyunSLSClient.from_env(sls_cfg)
        if client is not None:
            try:
                volumes = client.query_app_volumes(window_s=900)
                opt_threshold = int(sls_cfg.get("optimize_volume_threshold", 50000))
                for v in volumes:
                    if v.count >= opt_threshold:
                        recommendations.append(
                            {
                                "priority": "P2",
                                "category": "log-volume",
                                "target": v.app,
                                "detail": f"{v.count} log lines in last 15m (review debug/info verbosity & SLS cost)",
                                "level": "L2_GITOPS_PR",
                            }
                        )
            except Exception as exc:
                recommendations.append(
                    {
                        "priority": "P3",
                        "category": "observability",
                        "target": "sls",
                        "detail": f"Could not query SLS volumes: {sanitize_runner_text(str(exc), 180)}",
                        "level": "L0_OBSERVE",
                    }
                )

    summary = {
        "repo_count": repo_rep.repo_count,
        "repos_with_ci": repo_rep.repos_with_ci,
        "repos_dirty": repo_rep.repos_dirty,
    }
    run_id = store.record_optimization(summary, recommendations)
    _emit("idle", "Night-watch active", 100)
    return {"run_id": run_id, "repo_summary": summary, "recommendations": recommendations}


class DashboardApp:
    """Application state shared across HTTP handler threads."""

    def __init__(
        self,
        manifest_path: str | Path,
        *,
        workspace_root: str = "",
        state_db: str | Path = "~/.local/state/mothowl/state.db",
        runner_config: str | Path = "~/.config/mothowl/runner.json",
        out_dir: str | Path = "~/.local/state/mothowl/runs",
        require_auth: bool = False,
        auth_token: str = "",
        patrol_interval_s: int = 600,
        enable_background_workers: bool = False,
        orchestrator: MothowlOrchestrator | None = None,
    ) -> None:
        self.manifest_path = Path(manifest_path).expanduser()
        self.manifest = load_config(self.manifest_path)
        self.workspace_root = workspace_root or str(self.manifest.get("workspace_root") or "")
        self.out_dir = Path(out_dir).expanduser()
        self.runner_config_path = Path(runner_config).expanduser()
        self.store = LifecycleStore(state_db)
        self.orchestrator = orchestrator or MothowlOrchestrator(
            self.store, self.manifest, self.runner_config_path
        )
        self.omni = OmniEngine(
            self.store,
            self.orchestrator,
            self.manifest,
            workspace_root=self.workspace_root,
            runner_config_path=self.runner_config_path,
        )
        self.enable_background_workers = enable_background_workers
        self.oauth = load_oauth_settings(self.manifest)
        self.require_auth = require_auth
        self.auth_token = auth_token
        self._busy_lock = threading.Lock()
        self.busy_op = ""
        self.started_at_iso = (
            datetime.datetime.now(tz=datetime.timezone.utc).replace(microsecond=0).isoformat()
        )
        self.started_mono = time.monotonic()
        self.patrol_interval_s = max(0, int(patrol_interval_s))
        self.live_phase = "idle"
        self.live_step = "Night-watch standing by"
        self.live_progress = 100
        latest_meta = self.store.latest_inspection_meta()
        self.last_patrol_at = str(latest_meta["created_at"]) if latest_meta else ""
        self.next_patrol_at = ""
        self.patrol_cycles = 0
        self.store.record_event(
            "daemon.started",
            "system",
            f"Mothowl v{__version__} console online (interval={self.patrol_interval_s}s)",
            status="ok",
        )

    def _set_progress(self, phase: str, step: str, pct: int) -> None:
        self.live_phase = phase
        self.live_step = step
        self.live_progress = pct

    def heartbeat(self) -> dict[str, Any]:
        latest_meta = self.store.latest_inspection_meta()
        if latest_meta and latest_meta.get("created_at"):
            self.last_patrol_at = str(latest_meta["created_at"])
        omni_sum = self.omni.summary()
        return {
            "alive": True,
            "version": __version__,
            "started_at": self.started_at_iso,
            "uptime_s": int(time.monotonic() - self.started_mono),
            "busy_op": self.busy_op,
            "live_phase": self.live_phase,
            "live_step": self.live_step,
            "live_progress": self.live_progress,
            "patrol_interval_s": self.patrol_interval_s,
            "last_patrol_at": self.last_patrol_at,
            "next_patrol_at": self.next_patrol_at,
            "patrol_cycles": self.patrol_cycles,
            "sse_connected": bool(omni_sum["sse"]["connected"]),
            "sse_events": int(omni_sum["sse"]["events_received"]),
            "sse_cursor": str(omni_sum["sse"]["cursor"]),
            "latest_run": latest_meta,
            "events": self.store.list_events(limit=16),
        }

    def reload_manifest(self) -> None:
        self.manifest = load_config(self.manifest_path)
        self.orchestrator.manifest = self.manifest
        self.omni.manifest = self.manifest

    def overview(self) -> dict[str, Any]:
        runner = self.orchestrator.runner_status()
        sched_runs = self.orchestrator.list_schedules_and_runs()
        history = self.store.list_inspection_history(limit=24)
        latest_ins = self.store.latest_inspection()
        argos_runs = sched_runs["argos_runs"]
        omni_st = self.omni.settings()
        known_repos = {str(r["repo"]) for r in self.store.list_repo_snapshots()}
        raw_tasks = self.store.list_tasks(limit=120)
        enriched_tasks: list[dict[str, Any]] = []
        for t in raw_tasks:
            route = resolve_target_route(
                str(t.get("target") or ""),
                str(t.get("category") or ""),
                self.manifest,
                known_repos,
            )
            enriched_tasks.append(
                {
                    **t,
                    "resolved_repo": route["repo"],
                    "resolved_project": route["project"],
                    "auto_followup_state": classify_followup_state(
                        t,
                        route,
                        auto_dispatch_l2=omni_st.auto_dispatch_l2,
                        allowlist_repos=omni_st.allowlist_repos,
                    ),
                }
            )
        return {
            "version": __version__,
            "busy_op": self.busy_op,
            "heartbeat": self.heartbeat(),
            "omni_summary": self.omni.summary(),
            "instances": _build_instances_matrix(self.manifest, latest_ins),
            "patrol_timeline": _build_patrol_timeline(history, argos_runs, limit=24),
            "pipeline": self.store.pipeline_metrics(),
            "latest_inspection": latest_ins,
            "inspection_history": history,
            "latest_optimization": self.store.latest_optimization(),
            "tasks": enriched_tasks,
            "runner": runner,
            "schedules": sched_runs["schedules"],
            "schedule_error": sched_runs["schedule_error"],
            "argos_runs": argos_runs,
            "argos_error": sched_runs["argos_error"],
        }

    def run_inspect_now(self, push_dash: bool = True) -> dict[str, Any]:
        if not self._busy_lock.acquire(blocking=False):
            raise RuntimeError(f"Another scan is running ({self.busy_op})")
        self.busy_op = "inspect"
        self._set_progress("probing", "Starting dual-track inspection", 5)
        try:
            self.reload_manifest()
            res = run_inspection_into_store(
                self.manifest_path,
                self.manifest,
                self.store,
                out_dir=self.out_dir,
                push_dash=push_dash,
                progress_cb=self._set_progress,
            )
            self.orchestrator.close_linked_acahti_items(self.store.drain_resolved_linked_items())
            self.last_patrol_at = (
                datetime.datetime.now(tz=datetime.timezone.utc).replace(microsecond=0).isoformat()
            )
            return res
        finally:
            self._set_progress("idle", "Night-watch standing by", 100)
            self.busy_op = ""
            self._busy_lock.release()

    def run_optimize_now(self) -> dict[str, Any]:
        if not self._busy_lock.acquire(blocking=False):
            raise RuntimeError(f"Another scan is running ({self.busy_op})")
        self.busy_op = "optimize"
        self._set_progress("probing", "Starting fleet optimization scan", 10)
        try:
            self.reload_manifest()
            return run_optimization_into_store(
                self.manifest,
                self.store,
                root_dir=self.workspace_root,
                progress_cb=self._set_progress,
            )
        finally:
            self._set_progress("idle", "Night-watch standing by", 100)
            self.busy_op = ""
            self._busy_lock.release()


def _make_handler(app: DashboardApp) -> type[http.server.BaseHTTPRequestHandler]:
    class Handler(http.server.BaseHTTPRequestHandler):
        def log_message(self, fmt: str, *args: Any) -> None:
            return

        def _send_bytes(
            self,
            status: int,
            body: bytes,
            content_type: str,
            extra_headers: dict[str, str] | list[tuple[str, str]] | None = None,
            *,
            head_only: bool = False,
        ) -> None:
            self.send_response(status)
            self.send_header("Content-Type", content_type)
            self.send_header("Content-Length", str(len(body)))
            self.send_header("X-Content-Type-Options", "nosniff")
            self.send_header("Cache-Control", "no-store")
            if extra_headers:
                items = extra_headers.items() if isinstance(extra_headers, dict) else extra_headers
                for k, v in items:
                    self.send_header(k, v)
            self.end_headers()
            if not head_only:
                self.wfile.write(body)

        def _send_json(
            self,
            status: int,
            payload: Any,
            extra_headers: dict[str, str] | list[tuple[str, str]] | None = None,
        ) -> None:
            raw = json.dumps(payload, ensure_ascii=False).encode("utf-8")
            self._send_bytes(status, raw, "application/json; charset=utf-8", extra_headers)

        def _cookie_value(self, name: str) -> str:
            raw_cookie = self.headers.get("Cookie", "")
            if not raw_cookie:
                return ""
            jar = http.cookies.SimpleCookie()
            try:
                jar.load(raw_cookie)
            except Exception:
                return ""
            morsel = jar.get(name)
            return morsel.value if morsel else ""

        def _cookie_attrs(self) -> str:
            xfp = self.headers.get("X-Forwarded-Proto", "").lower()
            is_https = xfp == "https" or app.oauth.public_origin.startswith("https://")
            return "HttpOnly; SameSite=Lax; Path=/" + ("; Secure" if is_https else "")

        def _current_user(self) -> dict[str, Any] | None:
            if not app.require_auth:
                return {"login": "local", "name": "Local", "auth": "none"}
            auth = self.headers.get("Authorization", "")
            if auth.startswith("Bearer ") and app.auth_token and hmac.compare_digest(
                auth[7:].strip(), app.auth_token
            ):
                return {"login": "api-token", "name": "API Token", "auth": "bearer"}
            sess = self._cookie_value("mothowl_session")
            if not sess or not app.auth_token:
                return None
            if hmac.compare_digest(sess, app.auth_token):
                return {"login": "token", "name": "Token", "auth": "cookie_token"}
            payload = verify_token(app.auth_token, sess)
            if payload and payload.get("sub"):
                return {
                    "login": str(payload["sub"]),
                    "name": str(payload.get("name") or payload["sub"]),
                    "is_admin": bool(payload.get("is_admin", False)),
                    "auth": "sso",
                }
            return None

        def _authorized(self) -> bool:
            return self._current_user() is not None

        def _send_redirect(
            self,
            location: str,
            extra_headers: list[tuple[str, str]] | None = None,
        ) -> None:
            hdrs: list[tuple[str, str]] = [("Location", location)]
            if extra_headers:
                hdrs.extend(extra_headers)
            self._send_bytes(302, b"", "text/plain; charset=utf-8", hdrs)

        def _read_json(self) -> dict[str, Any]:
            ctype = self.headers.get("Content-Type", "")
            if "application/json" not in ctype.lower():
                raise ValueError("Content-Type must be application/json")
            length = int(self.headers.get("Content-Length") or 0)
            if length <= 0:
                return {}
            if length > 2 * 1024 * 1024:
                raise ValueError("request body too large")
            raw = self.rfile.read(length).decode("utf-8")
            parsed = json.loads(raw) if raw.strip() else {}
            if not isinstance(parsed, dict):
                raise ValueError("JSON body must be an object")
            return parsed

        def do_HEAD(self) -> None:
            path = urllib.parse.urlparse(self.path).path
            if path in ("/", "/index.html"):
                html_doc = render_dashboard_html(__version__, require_auth=app.require_auth)
                self._send_bytes(200, html_doc.encode("utf-8"), "text/html; charset=utf-8", head_only=True)
                return
            if path in ("/logo.svg", "/favicon.svg"):
                self._send_bytes(200, LOGO_SVG.encode("utf-8"), "image/svg+xml", head_only=True)
                return
            if path in ("/healthz", "/api/healthz"):
                raw = json.dumps({"ok": True, "version": __version__}).encode("utf-8")
                self._send_bytes(200, raw, "application/json; charset=utf-8", head_only=True)
                return
            if path == "/api/auth/sso/acahti/start":
                if not app.oauth.enabled:
                    self._send_bytes(404, b"", "application/json; charset=utf-8", head_only=True)
                    return
                try:
                    auth_url, state_cookie = build_authorize_redirect(app.oauth, app.auth_token or "dev")
                    attrs = self._cookie_attrs()
                    self._send_redirect(auth_url, [("Set-Cookie", f"mothowl_oauth_state={state_cookie}; {attrs}; Max-Age=600")])
                except Exception:
                    self._send_bytes(500, b"", "text/plain; charset=utf-8", head_only=True)
                return
            self._send_bytes(404, b"", "application/json; charset=utf-8", head_only=True)

        def do_GET(self) -> None:
            parsed_url = urllib.parse.urlparse(self.path)
            path = parsed_url.path
            if path in ("/", "/index.html"):
                html_doc = render_dashboard_html(__version__, require_auth=app.require_auth)
                self._send_bytes(200, html_doc.encode("utf-8"), "text/html; charset=utf-8")
                return
            if path in ("/logo.svg", "/favicon.svg"):
                self._send_bytes(200, LOGO_SVG.encode("utf-8"), "image/svg+xml")
                return
            if path in ("/healthz", "/api/healthz"):
                self._send_json(200, {"ok": True, "version": __version__})
                return
            if path == "/api/auth/status":
                user = self._current_user()
                self._send_json(
                    200,
                    {
                        "require_auth": app.require_auth,
                        "authenticated": user is not None,
                        "user": user if app.require_auth else None,
                        "sso_enabled": app.oauth.enabled,
                        "sso_provider": app.oauth.provider_name,
                    },
                )
                return
            if path in ("/api/auth/sso/acahti/start", "/api/auth/sso/start"):
                if not app.oauth.enabled:
                    self._send_json(404, {"error": "SSO is not configured"})
                    return
                if not app.auth_token:
                    self._send_json(500, {"error": "auth_token missing"})
                    return
                qs = urllib.parse.parse_qs(parsed_url.query)
                next_path = (qs.get("next") or ["/"])[0]
                auth_url, state_cookie = build_authorize_redirect(
                    app.oauth, app.auth_token, next_path=next_path
                )
                attrs = self._cookie_attrs()
                self._send_redirect(
                    auth_url,
                    [("Set-Cookie", f"mothowl_oauth_state={state_cookie}; {attrs}; Max-Age=600")],
                )
                return
            if path == app.oauth.callback_path or path == "/api/auth/sso/acahti/callback":
                if not app.oauth.enabled or not app.auth_token:
                    self._send_json(404, {"error": "SSO is not configured"})
                    return
                qs = urllib.parse.parse_qs(parsed_url.query)
                err_code = (qs.get("error") or [""])[0]
                if err_code:
                    self._send_bytes(
                        403,
                        (
                            "<!doctype html><html><body style='font-family:sans-serif;padding:40px'>"
                            "<h2>SSO Sign-in Denied</h2>"
                            f"<p>{err_code}</p><a href='/'>Back to Mothowl</a></body></html>"
                        ).encode("utf-8"),
                        "text/html; charset=utf-8",
                    )
                    return
                code = (qs.get("code") or [""])[0]
                state = (qs.get("state") or [""])[0]
                state_cookie = self._cookie_value("mothowl_oauth_state")
                state_payload = verify_token(app.auth_token, state_cookie)
                if (
                    not code
                    or not state
                    or not state_payload
                    or not hmac.compare_digest(str(state_payload.get("state") or ""), state)
                ):
                    self._send_json(400, {"error": "invalid or expired SSO state"})
                    return
                attrs = self._cookie_attrs()
                clear_state = ("Set-Cookie", f"mothowl_oauth_state=; {attrs}; Max-Age=0")
                try:
                    user = exchange_code_and_verify_user(
                        app.oauth, code, str(state_payload.get("verifier") or "")
                    )
                except PermissionError as exc:
                    self._send_bytes(
                        403,
                        (
                            "<!doctype html><html><body style='font-family:sans-serif;padding:40px'>"
                            "<h2>Access Denied</h2>"
                            f"<p>{sanitize_runner_text(str(exc), 200)}</p>"
                            "<a href='/'>Back to Mothowl</a></body></html>"
                        ).encode("utf-8"),
                        "text/html; charset=utf-8",
                        [clear_state],
                    )
                    return
                except Exception as exc:
                    self._send_json(502, {"error": sanitize_runner_text(str(exc), 220)}, [clear_state])
                    return
                sess_tok = sign_token(
                    app.auth_token,
                    {
                        "sub": user["login"],
                        "name": user["name"],
                        "is_admin": user["is_admin"],
                        "exp": int(time.time()) + app.oauth.session_ttl_s,
                    },
                )
                target = str(state_payload.get("next") or "/")
                if not target.startswith("/") or target.startswith("//"):
                    target = "/"
                self._send_redirect(
                    target,
                    [
                        clear_state,
                        ("Set-Cookie", f"mothowl_session={sess_tok}; {attrs}; Max-Age={app.oauth.session_ttl_s}"),
                    ],
                )
                return
            if path == "/openapi.json":
                if app.require_auth and not self._authorized():
                    self._send_json(401, {"error": "unauthorized"})
                    return
                self._send_json(200, build_openapi_spec())
                return
            if path.startswith("/api/") and not self._authorized():
                self._send_json(401, {"error": "unauthorized"})
                return
            try:
                if path == "/api/heartbeat":
                    self._send_json(200, app.heartbeat())
                    return
                if path == "/api/overview":
                    self._send_json(200, app.overview())
                    return
                if path == "/api/omni":
                    qs = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
                    dom = (qs.get("domain") or [""])[0]
                    rep = (qs.get("repo") or [""])[0]
                    self._send_json(200, app.omni.snapshot(domain=dom, repo=rep))
                    return
                if path == "/api/runner":
                    self._send_json(200, app.orchestrator.runner_status())
                    return
                if path.startswith("/api/tasks/"):
                    raw_id = path.removeprefix("/api/tasks/").strip("/")
                    task_id = int(raw_id)
                    synced = app.orchestrator.sync_task(task_id)
                    self._send_json(200, {"task": synced})
                    return
                self._send_json(404, {"error": "not found"})
            except KeyError as exc:
                self._send_json(404, {"error": str(exc)})
            except ValueError:
                self._send_json(400, {"error": "invalid request path"})
            except Exception as exc:
                self._send_json(500, {"error": sanitize_runner_text(str(exc), 260)})

        def do_POST(self) -> None:
            path = urllib.parse.urlparse(self.path).path
            if path == "/api/auth/login":
                try:
                    body = self._read_json()
                except ValueError as exc:
                    self._send_json(400, {"error": str(exc)})
                    return
                if not app.require_auth or hmac.compare_digest(
                    str(body.get("token") or ""), app.auth_token
                ):
                    attrs = self._cookie_attrs()
                    cookie = f"mothowl_session={app.auth_token}; {attrs}"
                    self._send_json(200, {"ok": True}, {"Set-Cookie": cookie})
                    return
                self._send_json(401, {"error": "invalid token"})
                return

            if path == "/api/auth/logout":
                attrs = self._cookie_attrs()
                self._send_json(
                    200,
                    {"ok": True},
                    {"Set-Cookie": f"mothowl_session=; {attrs}; Max-Age=0"},
                )
                return

            if path in ("/api/webhooks/acahti", "/api/webhooks/github"):
                try:
                    length = int(self.headers.get("Content-Length") or 0)
                    if length > 2 * 1024 * 1024:
                        self._send_json(400, {"error": "webhook body too large"})
                        return
                    raw_body = self.rfile.read(length) if length > 0 else b""
                    if path == "/api/webhooks/acahti":
                        sig = self.headers.get("X-Acahti-Signature", "")
                        ev = self.headers.get("X-Acahti-Event", "")
                        ok, res = app.omni.ingest_acahti_webhook(raw_body, sig, ev)
                    else:
                        sig = self.headers.get("X-Hub-Signature-256", "")
                        ev = self.headers.get("X-GitHub-Event", "")
                        ok, res = app.omni.ingest_github_webhook(raw_body, sig, ev)
                    self._send_json(200 if ok else 401, res)
                except Exception as exc:
                    self._send_json(400, {"error": sanitize_runner_text(str(exc), 200)})
                return

            if not self._authorized():
                self._send_json(401, {"error": "unauthorized"})
                return

            try:
                body = self._read_json()
                if path == "/api/omni/sync":
                    self._send_json(200, app.omni.run_cycle())
                    return
                if path == "/api/omni/ingest-repos":
                    self._send_json(200, app.omni.ingest_repo_scan(body))
                    return
                if path == "/api/inspect/run":
                    res = app.run_inspect_now(push_dash=bool(body.get("dash", True)))
                    self._send_json(200, res)
                    return
                if path == "/api/optimize/run":
                    res = app.run_optimize_now()
                    self._send_json(200, res)
                    return
                if path == "/api/logs/drilldown":
                    sls_cfg = app.manifest.get("sls")
                    if not isinstance(sls_cfg, dict):
                        self._send_json(400, {"error": "No SLS section configured in manifest"})
                        return
                    client = AliyunSLSClient.from_env(sls_cfg)
                    if client is None:
                        self._send_json(400, {"error": "SLS credentials missing in environment"})
                        return
                    app_name = str(body.get("app") or "").strip()
                    if not app_name:
                        self._send_json(400, {"error": "app is required"})
                        return
                    around = int(body.get("around_ts") or time.time())
                    matched_extra = next(
                        (c for c in AliyunSLSClient.extra_clients_from_env(sls_cfg) if c.label == app_name),
                        None,
                    )
                    if matched_extra is not None and not matched_extra.has_app_tag:
                        rows = matched_extra.query("*", around - 120, around + 120, line=120)
                        lines = [
                            {
                                "timestamp": str(r.get("__time__") or ""),
                                "pod": matched_extra.logstore,
                                "line": sanitize_runner_text(
                                    str(r.get("content") or r.get("message") or r.get("msg") or json.dumps({k: v for k, v in r.items() if not k.startswith("__")}, ensure_ascii=False)),
                                    400,
                                ),
                            }
                            for r in rows
                        ]
                    else:
                        lines = client.drilldown_context(app=app_name, around_ts=around, span_s=120)
                    self._send_json(200, {"app": app_name, "around_ts": around, "lines": lines})
                    return
                if path == "/api/runner/test":
                    self._send_json(200, app.orchestrator.test_connection())
                    return
                if path.startswith("/api/schedules/") and path.endswith("/run"):
                    sid = path.removeprefix("/api/schedules/").removesuffix("/run").strip("/")
                    res = app.orchestrator.trigger_schedule(sid)
                    app.store.record_event(
                        "schedule.triggered", "runner", f"Triggered schedule {sid}", status="info"
                    )
                    self._send_json(200, {"ok": True, "result": res})
                    return
                if path.startswith("/api/tasks/"):
                    parts = path.removeprefix("/api/tasks/").strip("/").split("/")
                    if len(parts) == 2:
                        task_id = int(parts[0])
                        action = parts[1]
                        if action == "dispatch":
                            task = app.orchestrator.dispatch_task(task_id)
                            app.store.record_event(
                                "runner.dispatched",
                                "ops",
                                f"Dispatched {task['ref']} -> {task['runner_backend']}",
                                status="info",
                                meta={"task_id": task_id},
                            )
                            self._send_json(200, {"task": task})
                            return
                        if action == "wake":
                            task = app.orchestrator.wake_task(task_id, str(body.get("prompt") or ""))
                            app.store.record_event(
                                "runner.steered",
                                "ops",
                                f"Steered {task['ref']} session",
                                status="info",
                                meta={"task_id": task_id},
                            )
                            self._send_json(200, {"task": task})
                            return
                        if action == "status":
                            new_st = str(body.get("status") or "")
                            task = app.orchestrator.set_task_status(task_id, new_st)
                            app.store.record_event(
                                "task.status",
                                "ops",
                                f"{task['ref']} marked {new_st}",
                                status="ok" if new_st in ("done", "archived") else "info",
                                meta={"task_id": task_id},
                            )
                            self._send_json(200, {"task": task})
                            return
                        if action == "mute":
                            days = int(body.get("days") or app.omni.settings().dismiss_cooldown_days)
                            task = app.store.mute_task(task_id, days=days)
                            if task is None:
                                raise KeyError(f"Task {task_id} not found")
                            self._send_json(200, {"task": task, "muted_days": days})
                            return
                self._send_json(404, {"error": "not found"})
            except PermissionError as exc:
                self._send_json(403, {"error": str(exc)})
            except KeyError as exc:
                self._send_json(404, {"error": str(exc)})
            except ValueError as exc:
                self._send_json(400, {"error": str(exc)})
            except Exception as exc:
                self._send_json(500, {"error": sanitize_runner_text(str(exc), 260)})

        def do_PUT(self) -> None:
            path = urllib.parse.urlparse(self.path).path
            if not self._authorized():
                self._send_json(401, {"error": "unauthorized"})
                return
            try:
                body = self._read_json()
                if path == "/api/runner":
                    save_runner_overrides(app.runner_config_path, body)
                    self._send_json(200, app.orchestrator.runner_status())
                    return
                if path == "/api/omni/settings":
                    save_omni_settings(app.runner_config_path, body)
                    if app.enable_background_workers:
                        if app.omni.settings().sse_enabled:
                            app.omni.start_sse()
                        else:
                            app.omni.stop_sse()
                    self._send_json(200, app.omni.settings().to_dict())
                    return
                self._send_json(404, {"error": "not found"})
            except ValueError as exc:
                self._send_json(400, {"error": str(exc)})
            except Exception as exc:
                self._send_json(500, {"error": sanitize_runner_text(str(exc), 260)})

    return Handler


def create_server(
    app: DashboardApp,
    host: str = "127.0.0.1",
    port: int = 7420,
) -> http.server.ThreadingHTTPServer:
    """Create a ThreadingHTTPServer bound to host:port serving the Mothowl Dashboard."""
    server = http.server.ThreadingHTTPServer((host, port), _make_handler(app))
    server.daemon_threads = True
    return server


def serve_dashboard(
    manifest_path: str | Path,
    *,
    workspace_root: str = "",
    state_db: str | Path = "~/.local/state/mothowl/state.db",
    runner_config: str | Path = "~/.config/mothowl/runner.json",
    host: str = "127.0.0.1",
    port: int = 7420,
    sync_on_start: bool = False,
    patrol_interval_s: int = 600,
) -> int:
    env_req_auth = os.environ.get("MOTHOWL_REQUIRE_AUTH", "").strip().lower() in (
        "1",
        "true",
        "yes",
        "on",
    )
    require_auth = env_req_auth or (not _is_loopback(host))
    token = ""
    if require_auth:
        env_tok = os.environ.get("MOTHOWL_AUTH_TOKEN", "").strip()
        if env_tok:
            token = env_tok
            print("Bearer/cookie auth enabled (token loaded from MOTHOWL_AUTH_TOKEN)")
        else:
            token_file = Path("~/.config/mothowl/dashboard.token").expanduser()
            token = _load_or_create_token(token_file)
            print(f"Non-loopback bind: bearer/cookie auth enabled (token stored in {token_file})")

    app = DashboardApp(
        manifest_path,
        workspace_root=workspace_root,
        state_db=state_db,
        runner_config=runner_config,
        require_auth=require_auth,
        auth_token=token,
        patrol_interval_s=patrol_interval_s,
        enable_background_workers=True,
    )
    server = create_server(app, host=host, port=port)
    stop_event = threading.Event()
    app.omni.start_sse()

    if sync_on_start:
        def _warmup() -> None:
            try:
                app.run_inspect_now(push_dash=False)
            except Exception:
                pass
            try:
                app.run_optimize_now()
            except Exception:
                pass
            try:
                app.omni.run_cycle()
            except Exception:
                pass

        threading.Thread(target=_warmup, daemon=True).start()

    if app.patrol_interval_s > 0:
        def _auto_patrol() -> None:
            interval = app.patrol_interval_s
            while not stop_event.is_set():
                nxt = datetime.datetime.now(tz=datetime.timezone.utc) + datetime.timedelta(
                    seconds=interval
                )
                app.next_patrol_at = nxt.replace(microsecond=0).isoformat()
                if stop_event.wait(interval):
                    break
                try:
                    app.run_inspect_now(push_dash=True)
                    app.patrol_cycles += 1
                except RuntimeError:
                    # Manual scan already in flight; skip this tick gracefully.
                    pass
                except Exception as exc:
                    app.store.record_event(
                        "patrol.error",
                        "inspect",
                        f"Auto-patrol failed: {sanitize_runner_text(str(exc), 180)}",
                        status="fail",
                    )
                try:
                    app.omni.run_cycle()
                except Exception as exc:
                    app.store.record_event(
                        "omni.error",
                        "system",
                        f"Omni sync failed: {sanitize_runner_text(str(exc), 180)}",
                        status="fail",
                    )

        threading.Thread(target=_auto_patrol, daemon=True).start()

    print(
        f"Mothowl (/motou/) dashboard v{__version__} listening on http://{host}:{port}/ "
        f"(interval={app.patrol_interval_s}s, sse={'on' if app.omni.settings().sse_enabled else 'off'})",
        flush=True,
    )
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        stop_event.set()
        app.omni.stop_sse()
        server.server_close()
        app.store.close()
    return 0
