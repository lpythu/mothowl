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
from mothowl.acahti_plugin import (
    ASSERTION_HEADER,
    AcahtiActor,
    AcahtiPluginSurface,
)
from mothowl.benchyard import (
    MothowlOrchestrator,
    sanitize_runner_text,
    save_runner_overrides,
)
from mothowl.compute import run_compute_checks
from mothowl.config import load_config
from mothowl.guard import classify_action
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
            "/health": {"get": op("Unauthenticated plugin health probe", "GET", "system")},
            "/healthz": {"get": op("Unauthenticated liveness and readiness probe", "GET", "system")},
            "/.well-known/acahti-plugin": {"get": op("Acahti Contract v3 plugin descriptor", "GET", "plugin")},
            "/api/heartbeat": {"get": op("Get live daemon heartbeat, countdown, active scan phase, and recent events", "GET", "overview")},
            "/api/overview": {"get": op("Get lifecycle pipeline overview, probes, logs, tasks, schedules, and Argos runs", "GET", "overview")},
            "/api/omni": {"get": op("Get 7-domain Omni-Watch events, repo policy matrix, release canaries, and quota usage", "GET", "omni")},
            "/api/omni/ingest-repos": {"post": op("Ingest repo snapshots and policy bundles from a workspace scan", "POST", "omni")},
            "/api/omni/settings": {"put": op("Update Omni-Watch governance & PR quota settings (mode 0600)", "PUT", "omni")},
            "/api/omni/sync": {"post": op("Run an immediate 7-domain Omni-Watch sync + policy scan + canary evaluation", "POST", "omni")},
            "/api/webhooks/acahti": {"post": op("Receive HMAC-signed Acahti report/alert/chat webhooks", "POST", "webhooks")},
            "/api/webhooks/github": {"post": op("Receive HMAC-signed GitHub push/release/workflow webhooks", "POST", "webhooks")},
            "/api/inspect/run": {"post": op("Run dual-track HTTP/TLS + SLS SQL inspection cycle", "POST", "inspect")},
            "/api/optimize/run": {"post": op("Run fleet TLS, log-volume, and multi-repo drift optimization scan", "POST", "optimize")},
            "/api/logs/drilldown": {"post": op("Fetch redacted +-2m SLS log context for an app and timestamp", "POST", "logs")},
            "/api/plugins/mothowl/search": {"get": op("Plugin search across anomalies, fingerprints, probes, and repos", "GET", "plugin")},
            "/api/plugins/mothowl/overview": {"get": op("Plugin overview payload signed via Acahti-Plugin-Assertion", "GET", "plugin")},
            "/api/plugins/mothowl/omni": {"get": op("Plugin Omni-Watch snapshot", "GET", "plugin")},
            "/api/plugins/mothowl/omni/sync": {"post": op("Schedule async Omni-Watch sync", "POST", "plugin")},
            "/api/plugins/mothowl/omni/settings": {"put": op("Update Omni-Watch 4-valve governor settings (admin)", "PUT", "plugin")},
            "/api/plugins/mothowl/inspect/run": {"post": op("Schedule async dual-track inspection cycle (admin)", "POST", "plugin")},
            "/api/plugins/mothowl/optimize/run": {"post": op("Schedule async fleet optimization scan (admin)", "POST", "plugin")},
            "/api/plugins/mothowl/logs/drilldown": {"post": op("Fetch redacted +-2m log drilldown context", "POST", "plugin")},
            "/api/plugins/mothowl/runner": {
                "get": op("Read Benchyard MCP runner config (token write-only)", "GET", "plugin"),
                "put": op("Update Benchyard MCP runner config (admin)", "PUT", "plugin"),
            },
            "/api/plugins/mothowl/runner/test": {"post": op("Probe Benchyard MCP workspace connectivity (admin)", "POST", "plugin")},
            "/api/plugins/mothowl/schedules/{id}/run": {"post": op("Trigger a Benchyard cron patrol schedule (admin)", "POST", "plugin")},
            "/api/plugins/mothowl/agents": {"get": op("List Mothowl Benchyard agent sessions with live activity", "GET", "plugin")},
            "/api/plugins/mothowl/agents/spinup": {"post": op("Spin up an isolated Benchyard agent for a task, signal, or ad-hoc prompt", "POST", "plugin")},
            "/api/plugins/mothowl/agents/{session_id}": {"get": op("Inspect live shells, transcript, usage, and file changes for an agent", "GET", "plugin")},
            "/api/plugins/mothowl/agents/{session_id}/diff": {"get": op("Fetch unified diff for a changed file in an agent worktree", "GET", "plugin")},
            "/api/plugins/mothowl/agents/{session_id}/steer": {"post": op("Send a steering message or L3 confirmation to an agent", "POST", "plugin")},
            "/api/plugins/mothowl/agents/{session_id}/stop": {"post": op("Interrupt or stop a running agent session", "POST", "plugin")},
            "/api/plugins/mothowl/agents/{session_id}/archive": {"post": op("Archive an agent session", "POST", "plugin")},
            "/api/plugins/mothowl/anomalies/mute": {"post": op("Mute anomaly dedup_key or task with cooldown", "POST", "plugin")},
            "/api/plugins/mothowl/rpc/{op}": {"post": op("Execute a declared Mothowl Contract v3 RPC operation", "POST", "plugin")},
            "/api/tasks/{id}": {"get": op("Sync and read a task with sanitized Benchyard transcript and changed files", "GET", "ops")},
            "/api/tasks/{id}/dispatch": {"post": op("Spin up an isolated Benchyard MCP agent for an ops/optimize task", "POST", "ops")},
            "/api/tasks/{id}/wake": {"post": op("Send a steering/follow-up prompt to a task's Benchyard session", "POST", "ops")},
            "/api/tasks/{id}/status": {"post": op("Update task status (open, done, stopped, archived) and archive remote session when closed", "POST", "ops")},
            "/api/tasks/{id}/mute": {"post": op("Archive a task and apply a dismissal cooldown lock (default 14 days)", "POST", "ops")},
            "/api/runner": {
                "get": op("Read Benchyard runner settings (tokens are write-only and masked)", "GET", "runner"),
                "put": op("Update Benchyard runner settings (persisted mode 0600)", "PUT", "runner"),
            },
            "/api/runner/test": {"post": op("Verify Benchyard MCP workspace connectivity", "POST", "runner")},
            "/api/schedules/{id}/run": {"post": op("Trigger a Benchyard patrol schedule on demand", "POST", "schedules")},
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
        plugin_surface: AcahtiPluginSurface | None = None,
    ) -> None:
        self.manifest_path = Path(manifest_path).expanduser()
        self.manifest = load_config(self.manifest_path)
        self.workspace_root = workspace_root or str(self.manifest.get("workspace_root") or "")
        self.out_dir = Path(out_dir).expanduser()
        self.runner_config_path = Path(runner_config).expanduser()
        self.store = LifecycleStore(state_db)
        self.plugin = plugin_surface or AcahtiPluginSurface(store=self.store)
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
        self._bg_threads: list[threading.Thread] = []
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
            self.store.drain_resolved_linked_items()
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

    def _spawn_bg(self, target: Callable[[], None]) -> None:
        self._bg_threads = [t for t in self._bg_threads if t.is_alive()]
        th = threading.Thread(target=target, daemon=True)
        self._bg_threads.append(th)
        th.start()

    def wait_background(self, timeout_s: float = 5.0) -> None:
        deadline = time.monotonic() + timeout_s
        for th in list(self._bg_threads):
            remaining = max(0.0, deadline - time.monotonic())
            th.join(timeout=remaining)

    def trigger_inspect_async(self, *, push_dash: bool = True) -> dict[str, Any]:
        if self.busy_op:
            return {"ok": True, "started": False, "scanning": True, "busy_op": self.busy_op}

        def _worker() -> None:
            try:
                self.run_inspect_now(push_dash=push_dash)
            except RuntimeError:
                pass
            except Exception as exc:
                self.store.record_event(
                    "patrol.error",
                    "inspect",
                    f"Async patrol failed: {sanitize_runner_text(str(exc), 180)}",
                    status="fail",
                )

        self._spawn_bg(_worker)
        return {"ok": True, "started": True, "scanning": True, "busy_op": "inspect"}

    def trigger_optimize_async(self) -> dict[str, Any]:
        if self.busy_op:
            return {"ok": True, "started": False, "scanning": True, "busy_op": self.busy_op}

        def _worker() -> None:
            try:
                self.run_optimize_now()
            except RuntimeError:
                pass
            except Exception as exc:
                self.store.record_event(
                    "optimize.error",
                    "optimize",
                    f"Async optimization failed: {sanitize_runner_text(str(exc), 180)}",
                    status="fail",
                )

        self._spawn_bg(_worker)
        return {"ok": True, "started": True, "scanning": True, "busy_op": "optimize"}

    def trigger_omni_sync_async(self) -> dict[str, Any]:
        def _worker() -> None:
            try:
                self.omni.run_cycle()
            except Exception as exc:
                self.store.record_event(
                    "omni.error",
                    "system",
                    f"Async omni sync failed: {sanitize_runner_text(str(exc), 180)}",
                    status="fail",
                )

        self._spawn_bg(_worker)
        return {"ok": True, "started": True, "syncing": True}

    def drilldown_logs(self, *, app_name: str, around_ts: int | None = None, window_s: int = 120) -> dict[str, Any]:
        clean_app = app_name.strip()
        if not clean_app:
            raise ValueError("app is required")
        span = max(30, min(900, int(window_s or 120)))
        around = int(around_ts or time.time())
        sls_cfg = self.manifest.get("sls")
        if not isinstance(sls_cfg, dict):
            raise ValueError("No SLS section configured in manifest")
        client = AliyunSLSClient.from_env(sls_cfg)
        if client is None:
            raise ValueError("SLS credentials missing in environment")
        matched_extra = next(
            (c for c in AliyunSLSClient.extra_clients_from_env(sls_cfg) if c.label == clean_app),
            None,
        )
        if matched_extra is not None and not matched_extra.has_app_tag:
            rows = matched_extra.query("*", around - span, around + span, line=120)
            lines = [
                {
                    "timestamp": str(r.get("__time__") or ""),
                    "pod": matched_extra.logstore,
                    "line": sanitize_runner_text(
                        str(
                            r.get("content")
                            or r.get("message")
                            or r.get("msg")
                            or json.dumps({k: v for k, v in r.items() if not k.startswith("__")}, ensure_ascii=False)
                        ),
                        400,
                    ),
                }
                for r in rows
            ]
        else:
            lines = client.drilldown_context(app=clean_app, around_ts=around, span_s=span)
        return {"app": clean_app, "around_ts": around, "window_s": span, "lines": lines}

    def repos_drift(self, *, only_drifted: bool = False) -> dict[str, Any]:
        snap = self.omni.snapshot()
        repos = snap.get("repo_matrix") or []
        if only_drifted:
            filtered = []
            for r in repos:
                ps = r.get("policy_summary") or {}
                issues = ps.get("issues") or []
                rules = ps.get("rules") or {}
                has_issue = bool(issues) or any(str(v).lower() in ("fail", "warn") for v in rules.values())
                if has_issue or int(r.get("health_score") or 100) < 95:
                    filtered.append(r)
            repos = filtered
        return {
            "repos": repos,
            "canaries": snap.get("canaries") or [],
            "quota_usage": snap.get("quota_usage") or {},
        }

    def search(self, query: str, *, page: int = 1, page_size: int = 20) -> dict[str, Any]:
        q = query.strip().lower()
        limit = max(1, min(100, int(page_size or 20)))
        offset = max(0, (max(1, int(page or 1)) - 1) * limit)
        hits: list[dict[str, Any]] = []

        def matches(*fields: Any) -> bool:
            return not q or any(q in str(f or "").lower() for f in fields)

        for task in self.store.list_tasks(limit=120):
            if matches(task.get("ref"), task.get("title"), task.get("target"), task.get("category"), task.get("detail")):
                task_ref = str(task.get("ref") or f"MO-{task.get('id')}")
                sid = str(task.get("session_id") or "").strip()
                target_url = f"/mothowl/agents?session={urllib.parse.quote(sid)}" if sid else "/mothowl"
                hits.append(
                    {
                        "type": "mothowl",
                        "id": str(task.get("dedup_key") or task.get("id")),
                        "title": f"[{task_ref}] {task.get('title')}",
                        "url": target_url,
                        "excerpt": f"{task.get('autonomy_level')} · {task.get('target')} · {str(task.get('detail') or '')[:140]}",
                    }
                )

        latest = self.store.latest_inspection()
        if latest:
            for c in (latest.get("report") or {}).get("cases") or []:
                if matches(c.get("id"), c.get("title"), c.get("summary"), c.get("error"), c.get("group")):
                    hits.append(
                        {
                            "type": "mothowl",
                            "id": str(c.get("id") or ""),
                            "title": f"[Probe] {c.get('title')}",
                            "url": "/mothowl/probes",
                            "excerpt": f"{c.get('status')} · {c.get('summary') or c.get('error')}",
                        }
                    )
            noise_ev = (latest.get("findings") or {}).get("noise_evaluation") or {}
            for bucket in ("unexpected", "expired", "suppressed"):
                for cl in noise_ev.get(bucket) or []:
                    if matches(cl.get("app"), cl.get("fingerprint"), cl.get("template"), cl.get("ticket")):
                        hits.append(
                            {
                                "type": "mothowl",
                                "id": str(cl.get("fingerprint") or ""),
                                "title": f"[Log:{bucket}] {cl.get('app')} ({cl.get('count', 0)}x)",
                                "url": "/mothowl/logs",
                                "excerpt": str(cl.get("template") or cl.get("sample") or "")[:140],
                            }
                        )

        for repo in self.store.list_repo_snapshots():
            if matches(repo.get("repo"), repo.get("branch"), repo.get("remote_host"), repo.get("head_subject")):
                hits.append(
                    {
                        "type": "mothowl",
                        "id": f"repo:{repo.get('repo')}",
                        "title": f"[Repo] {repo.get('repo')} ({repo.get('branch')})",
                        "url": "/mothowl/repos",
                        "excerpt": f"health={repo.get('health_score')} · {repo.get('head_subject')}",
                    }
                )

        paged = hits[offset : offset + limit]
        return {"items": paged, "hits": paged, "total": len(hits)}

    def dispatch_rpc(self, actor: AcahtiActor, op: str, args: dict[str, Any]) -> dict[str, Any]:
        if op == "mothowl_search":
            q = str(args.get("q") or "")
            if not q.strip():
                raise ValueError("q is required")
            return self.search(
                q,
                page=int(args.get("page") or 1),
                page_size=int(args.get("page_size") or 20),
            )
        if op == "mothowl_overview":
            return self.overview()
        if op == "mothowl_logs_drilldown":
            return self.drilldown_logs(
                app_name=str(args.get("app") or ""),
                around_ts=int(args["around_ts"]) if args.get("around_ts") is not None else None,
                window_s=int(args.get("window_s") or 120),
            )
        if op == "mothowl_repos_drift":
            return self.repos_drift(only_drifted=bool(args.get("only_drifted", False)))
        if op == "mothowl_inspect_trigger":
            if not actor.admin:
                raise PermissionError("admin required to trigger inspection")
            return self.trigger_inspect_async(push_dash=True)
        if op == "mothowl_guard_check":
            action = str(args.get("action") or "").strip()
            if not action:
                raise ValueError("action is required")
            return classify_action(action).to_dict()
        if op == "mothowl_agents_list":
            return self.orchestrator.list_agents(
                include_archived=bool(args.get("include_archived", False)),
                limit=int(args.get("limit") or 40),
            )
        if op == "mothowl_agent_spinup":
            if args.get("task_id"):
                task = self.orchestrator.dispatch_task(
                    int(args["task_id"]),
                    agent=str(args.get("agent") or ""),
                    model=str(args.get("model") or ""),
                    effort=str(args.get("effort") or ""),
                    custom_prompt=str(args.get("prompt") or ""),
                )
                return {"ok": True, "task": task}
            if args.get("dedup_key"):
                task = self.orchestrator.spinup_from_signal(
                    dedup_key=str(args["dedup_key"]),
                    stage=str(args.get("stage") or "inspect"),
                    category=str(args.get("category") or "ops"),
                    priority=str(args.get("priority") or "P2"),
                    autonomy_level=str(args.get("autonomy_level") or "L2_GITOPS_PR"),
                    target=str(args.get("target") or "fleet"),
                    title=str(args.get("title") or args["dedup_key"]),
                    detail=str(args.get("detail") or ""),
                    agent=str(args.get("agent") or ""),
                    model=str(args.get("model") or ""),
                    effort=str(args.get("effort") or ""),
                    custom_prompt=str(args.get("prompt") or ""),
                )
                return {"ok": True, "task": task}
            task = self.orchestrator.spinup_adhoc(
                title=str(args.get("title") or ""),
                target=str(args.get("target") or "fleet"),
                category=str(args.get("category") or "patrol"),
                priority=str(args.get("priority") or "P2"),
                autonomy_level=str(args.get("autonomy_level") or "L0_OBSERVE"),
                prompt=str(args.get("prompt") or ""),
                agent=str(args.get("agent") or ""),
                model=str(args.get("model") or ""),
                effort=str(args.get("effort") or ""),
            )
            return {"ok": True, "task": task}
        raise KeyError(f"Unknown operation: {op}")


def _make_handler(app: DashboardApp) -> type[http.server.BaseHTTPRequestHandler]:
    class Handler(http.server.BaseHTTPRequestHandler):
        def log_message(self, fmt: str, *args: Any) -> None:
            return

        def _plugin_headers(self, path: str) -> dict[str, str]:
            return app.plugin.response_headers(path)

        def _send_bytes(
            self,
            status: int,
            body: bytes,
            content_type: str,
            extra_headers: dict[str, str] | list[tuple[str, str]] | None = None,
            *,
            head_only: bool = False,
            default_cache: str = "no-store",
        ) -> None:
            self.send_response(status)
            self.send_header("Content-Type", content_type)
            self.send_header("Content-Length", str(len(body)))
            self.send_header("X-Content-Type-Options", "nosniff")
            has_cache = False
            items = extra_headers.items() if isinstance(extra_headers, dict) else (extra_headers or [])
            for k, v in items:
                if k.lower() == "cache-control":
                    has_cache = True
                self.send_header(k, v)
            if not has_cache:
                self.send_header("Cache-Control", default_cache)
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

        def _current_user(self) -> dict[str, Any] | None:
            if not app.require_auth:
                return {"login": "local", "name": "Local", "auth": "none"}
            auth = self.headers.get("Authorization", "")
            if auth.startswith("Bearer ") and app.auth_token and hmac.compare_digest(
                auth[7:].strip(), app.auth_token
            ):
                return {"login": "api-token", "name": "API Token", "auth": "bearer"}
            sess = self._cookie_value("mothowl_session")
            if sess and app.auth_token and hmac.compare_digest(sess, app.auth_token):
                return {"login": "token", "name": "Token", "auth": "cookie_token"}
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

        def _read_raw_body(self, max_bytes: int = 2 * 1024 * 1024) -> bytes:
            length = int(self.headers.get("Content-Length") or 0)
            if length < 0 or length > max_bytes:
                raise ValueError("request body too large")
            return self.rfile.read(length) if length > 0 else b""

        def _parse_json_bytes(self, raw: bytes) -> dict[str, Any]:
            if not raw or not raw.strip():
                return {}
            ctype = self.headers.get("Content-Type", "")
            if "application/json" not in ctype.lower():
                raise ValueError("Content-Type must be application/json")
            parsed = json.loads(raw.decode("utf-8"))
            if not isinstance(parsed, dict):
                raise ValueError("JSON body must be an object")
            return parsed

        def _read_json(self) -> dict[str, Any]:
            return self._parse_json_bytes(self._read_raw_body())

        def _verify_plugin_actor(self, path: str, raw_body: bytes) -> AcahtiActor | None:
            ph = self._plugin_headers(path)
            if not app.plugin.configured:
                self._send_bytes(503, b"plugin identity unavailable", "text/plain; charset=utf-8", ph)
                return None
            header_val = self.headers.get(ASSERTION_HEADER, "")
            try:
                return app.plugin.verify_request(
                    header_val,
                    method=self.command,
                    uri=self.path,
                    body=raw_body,
                )
            except Exception:
                self._send_bytes(401, b"unauthorized", "text/plain; charset=utf-8", ph)
                return None

        def _health_payload(self) -> dict[str, Any]:
            return {
                "ok": True,
                "status": "ok",
                "service": "mothowl",
                "id": "mothowl",
                "version": app.plugin.version,
                "origin": app.plugin.origin,
                "draining": app.plugin.is_draining(),
                "active": app.plugin.active_count(),
            }

        def do_HEAD(self) -> None:
            path = urllib.parse.urlparse(self.path).path
            if path in ("/", "/index.html"):
                redirect_url = app.plugin.plugin_redirect_url()
                if redirect_url:
                    self._send_redirect(redirect_url)
                    return
                raw = json.dumps({"service": "mothowl", "version": __version__, "plugin": "/.well-known/acahti-plugin", "health": "/healthz"}).encode("utf-8")
                self._send_bytes(200, raw, "application/json; charset=utf-8", head_only=True)
                return
            if path in ("/health", "/healthz", "/api/healthz"):
                raw = json.dumps(self._health_payload()).encode("utf-8")
                self._send_bytes(200, raw, "application/json; charset=utf-8", self._plugin_headers(path), head_only=True)
                return
            self._send_bytes(404, b"", "application/json; charset=utf-8", head_only=True)

        def do_GET(self) -> None:
            parsed_url = urllib.parse.urlparse(self.path)
            path = parsed_url.path
            ph = self._plugin_headers(path)
            if path in ("/", "/index.html"):
                redirect_url = app.plugin.plugin_redirect_url()
                if redirect_url:
                    self._send_redirect(redirect_url)
                    return
                self._send_json(
                    200,
                    {
                        "service": "mothowl",
                        "version": __version__,
                        "plugin": "/.well-known/acahti-plugin",
                        "health": "/healthz",
                    },
                )
                return
            if path in ("/health", "/healthz", "/api/healthz"):
                self._send_json(200, self._health_payload(), ph)
                return
            if path == "/.well-known/acahti-plugin":
                self._send_json(200, app.plugin.build_descriptor(), ph)
                return
            if path == "/plugin/release/oci.json":
                self._send_bytes(200, app.plugin.oci_bytes, "application/json", ph)
                return
            if path == "/plugin/release/deployment.json":
                self._send_bytes(200, app.plugin.deployment_bytes, "application/json", ph)
                return
            if path.startswith("/assets/"):
                asset_name = path.removeprefix("/assets/")
                try:
                    raw = app.plugin.read_asset(asset_name)
                except FileNotFoundError:
                    self._send_bytes(404, b"not found", "text/plain; charset=utf-8", ph)
                    return
                ctype = "text/css; charset=utf-8" if asset_name.endswith(".css") else "application/javascript; charset=utf-8"
                hdrs = {**ph, "Cache-Control": "public, max-age=31536000, immutable"}
                self._send_bytes(200, raw, ctype, hdrs)
                return
            if path.startswith("/docs/"):
                doc_name = path.removeprefix("/docs/")
                try:
                    raw = app.plugin.read_doc(doc_name)
                except FileNotFoundError:
                    self._send_bytes(404, b"not found", "text/plain; charset=utf-8", ph)
                    return
                self._send_bytes(200, raw, "text/markdown; charset=utf-8", ph)
                return
            if path == "/lifecycle/status":
                actor = self._verify_plugin_actor(path, b"")
                if actor is None:
                    return
                if not actor.admin:
                    self._send_bytes(403, b"forbidden", "text/plain; charset=utf-8", ph)
                    return
                self._send_json(200, app.plugin.lifecycle_status(), ph)
                return
            if path.startswith("/lifecycle/"):
                actor = self._verify_plugin_actor(path, b"")
                if actor is None:
                    return
                if not actor.admin:
                    self._send_bytes(403, b"forbidden", "text/plain; charset=utf-8", ph)
                    return
                if path in ("/lifecycle/drain", "/lifecycle/resume"):
                    self._send_bytes(405, b"method not allowed", "text/plain; charset=utf-8", ph)
                    return
                self._send_bytes(404, b"not found", "text/plain; charset=utf-8", ph)
                return
            if path.startswith("/api/plugins/mothowl/"):
                actor = self._verify_plugin_actor(path, b"")
                if actor is None:
                    return
                if not app.plugin.enter_request():
                    self._send_bytes(503, b"plugin is draining", "text/plain; charset=utf-8", ph)
                    return
                try:
                    qs = urllib.parse.parse_qs(parsed_url.query)
                    if path == "/api/plugins/mothowl/search":
                        q = (qs.get("q") or [""])[0]
                        page = int((qs.get("page") or ["1"])[0] or 1)
                        page_size = int((qs.get("page_size") or qs.get("limit") or ["20"])[0] or 20)
                        self._send_json(200, app.search(q, page=page, page_size=page_size), ph)
                        return
                    if path == "/api/plugins/mothowl/overview":
                        self._send_json(200, app.overview(), ph)
                        return
                    if path == "/api/plugins/mothowl/omni":
                        dom = (qs.get("domain") or [""])[0]
                        rep = (qs.get("repo") or [""])[0]
                        self._send_json(200, app.omni.snapshot(domain=dom, repo=rep), ph)
                        return
                    if path == "/api/plugins/mothowl/runner":
                        self._send_json(200, app.orchestrator.runner_status(), ph)
                        return
                    if path == "/api/plugins/mothowl/agents":
                        inc_arch = (qs.get("include_archived") or ["0"])[0].lower() in ("1", "true", "yes")
                        lim = int((qs.get("limit") or ["40"])[0] or 40)
                        self._send_json(200, app.orchestrator.list_agents(include_archived=inc_arch, limit=lim), ph)
                        return
                    if path.startswith("/api/plugins/mothowl/agents/"):
                        rest = path.removeprefix("/api/plugins/mothowl/agents/").strip("/")
                        parts = rest.split("/")
                        sid = urllib.parse.unquote(parts[0])
                        if len(parts) == 1 and sid:
                            self._send_json(200, app.orchestrator.inspect_agent(sid), ph)
                            return
                        if len(parts) == 2 and parts[1] == "diff":
                            fpath = (qs.get("path") or [""])[0]
                            self._send_json(200, app.orchestrator.agent_file_diff(sid, fpath), ph)
                            return
                    self._send_json(404, {"error": "not found"}, ph)
                except ValueError as exc:
                    self._send_json(400, {"error": str(exc)}, ph)
                except Exception as exc:
                    self._send_json(500, {"error": sanitize_runner_text(str(exc), 260)}, ph)
                finally:
                    app.plugin.exit_request()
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
                    qs = urllib.parse.parse_qs(parsed_url.query)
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
            ph = self._plugin_headers(path)

            if path.startswith("/lifecycle/"):
                try:
                    raw_body = self._read_raw_body()
                except ValueError as exc:
                    self._send_json(400, {"error": str(exc)}, ph)
                    return
                actor = self._verify_plugin_actor(path, raw_body)
                if actor is None:
                    return
                if not actor.admin:
                    self._send_bytes(403, b"forbidden", "text/plain; charset=utf-8", ph)
                    return
                if path == "/lifecycle/drain":
                    self._send_json(200, app.plugin.drain(), ph)
                    return
                if path == "/lifecycle/resume":
                    res = app.plugin.resume()
                    self._send_json(200, res, self._plugin_headers(path))
                    return
                if path == "/lifecycle/status":
                    self._send_bytes(405, b"method not allowed", "text/plain; charset=utf-8", ph)
                    return
                self._send_bytes(404, b"not found", "text/plain; charset=utf-8", ph)
                return

            if path.startswith("/rpc/") or path.startswith("/api/plugins/mothowl/"):
                try:
                    raw_body = self._read_raw_body()
                except ValueError as exc:
                    self._send_json(400, {"error": str(exc)}, ph)
                    return
                actor = self._verify_plugin_actor(path, raw_body)
                if actor is None:
                    return
                if not app.plugin.enter_request():
                    self._send_bytes(503, b"plugin is draining", "text/plain; charset=utf-8", ph)
                    return
                try:
                    body = self._parse_json_bytes(raw_body)
                    if path.startswith("/rpc/") or path.startswith("/api/plugins/mothowl/rpc/"):
                        op = path.removeprefix("/api/plugins/mothowl/rpc/").removeprefix("/rpc/").strip("/")
                        res = app.dispatch_rpc(actor, op, body)
                        self._send_json(200, res, ph)
                        return
                    if path == "/api/plugins/mothowl/inspect/run":
                        if not actor.admin:
                            self._send_json(403, {"error": "admin required"}, ph)
                            return
                        self._send_json(200, app.trigger_inspect_async(push_dash=bool(body.get("dash", True))), ph)
                        return
                    if path == "/api/plugins/mothowl/optimize/run":
                        if not actor.admin:
                            self._send_json(403, {"error": "admin required"}, ph)
                            return
                        self._send_json(200, app.trigger_optimize_async(), ph)
                        return
                    if path == "/api/plugins/mothowl/omni/sync":
                        if not actor.admin:
                            self._send_json(403, {"error": "admin required"}, ph)
                            return
                        self._send_json(200, app.trigger_omni_sync_async(), ph)
                        return
                    if path == "/api/plugins/mothowl/logs/drilldown":
                        res = app.drilldown_logs(
                            app_name=str(body.get("app") or ""),
                            around_ts=int(body["around_ts"]) if body.get("around_ts") is not None else None,
                            window_s=int(body.get("window_s") or 120),
                        )
                        self._send_json(200, res, ph)
                        return
                    if path == "/api/plugins/mothowl/agents/spinup":
                        if body.get("task_id"):
                            task = app.orchestrator.dispatch_task(
                                int(body["task_id"]),
                                agent=str(body.get("agent") or ""),
                                model=str(body.get("model") or ""),
                                effort=str(body.get("effort") or ""),
                                custom_prompt=str(body.get("prompt") or ""),
                            )
                        elif body.get("adhoc"):
                            task = app.orchestrator.spinup_adhoc(
                                title=str(body.get("title") or ""),
                                target=str(body.get("target") or "fleet"),
                                category=str(body.get("category") or "patrol"),
                                priority=str(body.get("priority") or "P2"),
                                autonomy_level=str(body.get("autonomy_level") or "L0_OBSERVE"),
                                prompt=str(body.get("prompt") or ""),
                                agent=str(body.get("agent") or ""),
                                model=str(body.get("model") or ""),
                                effort=str(body.get("effort") or ""),
                            )
                        else:
                            ev = body.get("evidence") if isinstance(body.get("evidence"), dict) else {}
                            task = app.orchestrator.spinup_from_signal(
                                dedup_key=str(body.get("dedup_key") or ""),
                                stage=str(body.get("stage") or "inspect"),
                                category=str(body.get("category") or "ops"),
                                priority=str(body.get("priority") or "P2"),
                                autonomy_level=str(body.get("autonomy_level") or "L2_GITOPS_PR"),
                                target=str(body.get("target") or "fleet"),
                                title=str(body.get("title") or ""),
                                detail=str(body.get("detail") or ""),
                                evidence=ev,
                                agent=str(body.get("agent") or ""),
                                model=str(body.get("model") or ""),
                                effort=str(body.get("effort") or ""),
                                custom_prompt=str(body.get("prompt") or ""),
                            )
                        app.store.record_event(
                            "runner.dispatched",
                            "ops",
                            f"Spun up {task['ref']} -> {task['session_id'][:8]} ({actor.login})",
                            status="info",
                            meta={"task_id": task["id"], "session_id": task["session_id"], "actor": actor.login},
                        )
                        self._send_json(200, {"ok": True, "task": task, "session_id": task["session_id"]}, ph)
                        return
                    if path.startswith("/api/plugins/mothowl/agents/"):
                        rest = path.removeprefix("/api/plugins/mothowl/agents/").strip("/")
                        parts = rest.split("/")
                        if len(parts) == 2:
                            sid = urllib.parse.unquote(parts[0])
                            act = parts[1]
                            if act == "steer":
                                self._send_json(200, app.orchestrator.steer_agent(sid, str(body.get("prompt") or "")), ph)
                                return
                            if act == "stop":
                                self._send_json(200, app.orchestrator.stop_agent(sid, interrupt=bool(body.get("interrupt", False))), ph)
                                return
                            if act == "archive":
                                self._send_json(200, app.orchestrator.archive_agent(sid), ph)
                                return
                    if path == "/api/plugins/mothowl/runner/test":
                        if not actor.admin:
                            self._send_json(403, {"error": "admin required"}, ph)
                            return
                        self._send_json(200, app.orchestrator.test_connection(), ph)
                        return
                    if path.startswith("/api/plugins/mothowl/schedules/") and path.endswith("/run"):
                        if not actor.admin:
                            self._send_json(403, {"error": "admin required"}, ph)
                            return
                        sid = path.removeprefix("/api/plugins/mothowl/schedules/").removesuffix("/run").strip("/")
                        res = app.orchestrator.trigger_schedule(sid)
                        app.store.record_event(
                            "schedule.triggered", "runner", f"Triggered schedule {sid} ({actor.login})", status="info"
                        )
                        self._send_json(200, {"ok": True, "result": res}, ph)
                        return
                    if path == "/api/plugins/mothowl/anomalies/mute":
                        days = int(body.get("days") or app.omni.settings().dismiss_cooldown_days)
                        raw_tid = body.get("task_id")
                        tid = int(raw_tid) if raw_tid not in (None, "") else None
                        res = app.store.mute_by_dedup_key_or_task(
                            task_id=tid,
                            dedup_key=str(body.get("dedup_key") or ""),
                            days=days,
                            reason=f"muted_by:{actor.login}",
                        )
                        self._send_json(200, res, ph)
                        return
                    self._send_json(404, {"error": "not found"}, ph)
                except PermissionError as exc:
                    self._send_json(403, {"error": str(exc)}, ph)
                except KeyError as exc:
                    self._send_json(404, {"error": str(exc)}, ph)
                except ValueError as exc:
                    self._send_json(400, {"error": str(exc)}, ph)
                except Exception as exc:
                    self._send_json(500, {"error": sanitize_runner_text(str(exc), 260)}, ph)
                finally:
                    app.plugin.exit_request()
                return

            if path in ("/api/webhooks/acahti", "/api/webhooks/github"):
                try:
                    raw_body = self._read_raw_body()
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
                    res = app.drilldown_logs(
                        app_name=str(body.get("app") or ""),
                        around_ts=int(body["around_ts"]) if body.get("around_ts") is not None else None,
                        window_s=int(body.get("window_s") or 120),
                    )
                    self._send_json(200, res)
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
            ph = self._plugin_headers(path)
            if path == "/api/plugins/mothowl/runner":
                try:
                    raw_body = self._read_raw_body()
                except ValueError as exc:
                    self._send_json(400, {"error": str(exc)}, ph)
                    return
                actor = self._verify_plugin_actor(path, raw_body)
                if actor is None:
                    return
                if not actor.admin:
                    self._send_json(403, {"error": "admin required"}, ph)
                    return
                if not app.plugin.enter_request():
                    self._send_bytes(503, b"plugin is draining", "text/plain; charset=utf-8", ph)
                    return
                try:
                    body = self._parse_json_bytes(raw_body)
                    save_runner_overrides(app.runner_config_path, body)
                    self._send_json(200, app.orchestrator.runner_status(), ph)
                except ValueError as exc:
                    self._send_json(400, {"error": str(exc)}, ph)
                except Exception as exc:
                    self._send_json(500, {"error": sanitize_runner_text(str(exc), 260)}, ph)
                finally:
                    app.plugin.exit_request()
                return
            if path == "/api/plugins/mothowl/omni/settings":
                try:
                    raw_body = self._read_raw_body()
                except ValueError as exc:
                    self._send_json(400, {"error": str(exc)}, ph)
                    return
                actor = self._verify_plugin_actor(path, raw_body)
                if actor is None:
                    return
                if not actor.admin:
                    self._send_json(403, {"error": "admin required"}, ph)
                    return
                if not app.plugin.enter_request():
                    self._send_bytes(503, b"plugin is draining", "text/plain; charset=utf-8", ph)
                    return
                try:
                    body = self._parse_json_bytes(raw_body)
                    save_omni_settings(app.runner_config_path, body)
                    if app.enable_background_workers:
                        if app.omni.settings().sse_enabled:
                            app.omni.start_sse()
                        else:
                            app.omni.stop_sse()
                    self._send_json(200, app.omni.settings().to_dict(), ph)
                except ValueError as exc:
                    self._send_json(400, {"error": str(exc)}, ph)
                except Exception as exc:
                    self._send_json(500, {"error": sanitize_runner_text(str(exc), 260)}, ph)
                finally:
                    app.plugin.exit_request()
                return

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
        app.wait_background(timeout_s=5.0)
        app.store.close()
    return 0
