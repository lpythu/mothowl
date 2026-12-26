"""Mothowl (/motou/) CLI entrypoint."""

import argparse
import json
import os
import sys
import time
from pathlib import Path
from typing import Any

from mothowl import __version__
from mothowl.compute import run_compute_checks
from mothowl.config import load_config
from mothowl.guard import classify_action, verify_hmac_webhook
from mothowl.noise import evaluate_clusters, load_noise_rules
from mothowl.probes import run_probes, targets_from_manifest
from mothowl.report import build_argos_report, stream_to_acahti, write_evidence_bundle
from mothowl.repos import scan_workspace_repos
from mothowl.sls import AliyunSLSClient
from mothowl.store import LifecycleStore


def _resolve_state_db(cli_arg: str, manifest: dict[str, Any], *, dash: bool = False) -> str:
    """Resolve SQLite lifecycle DB path, keeping isolated CLI runs hermetic."""
    if cli_arg:
        return cli_arg
    env_db = os.environ.get("MOTHOWL_STATE_DB", "").strip()
    if env_db:
        return env_db
    manifest_db = str(manifest.get("state_db") or "").strip()
    if manifest_db:
        return manifest_db
    return "~/.local/state/mothowl/state.db" if dash else ""


def _parse_window(raw: str) -> int:
    text = raw.strip().lower()
    if text.endswith("m"):
        return int(text[:-1]) * 60
    if text.endswith("h"):
        return int(text[:-1]) * 3600
    if text.endswith("s"):
        return int(text[:-1])
    return int(text)


def _slug(text: str) -> str:
    cleaned = "".join(ch if ch.isalnum() else "-" for ch in text.lower())
    return "-".join(part for part in cleaned.split("-") if part)[:64] or "check"


def _cmd_inspect(args: argparse.Namespace) -> int:
    manifest = load_config(args.manifest)
    env_name = str(args.env or manifest.get("env") or "default")
    noise_path = manifest.get("noise_baseline")
    if noise_path and not Path(str(noise_path)).is_absolute():
        noise_path = Path(args.manifest).expanduser().resolve().parent / str(noise_path)
    rules = load_noise_rules(noise_path)

    cases: list[dict[str, Any]] = []
    findings: dict[str, Any] = {"volumes": [], "clusters": [], "noise_evaluation": {}}

    # Track A: Active HTTP + TLS probes
    targets = targets_from_manifest(manifest)
    t0 = time.monotonic()
    probe_results = run_probes(targets)
    for res in probe_results:
        cid = f"mothowl:probe-{_slug(res.name)}"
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
                    "status_code": res.status_code,
                    "latency_s": res.latency_s,
                    "tls_days_remaining": res.tls_days_remaining,
                },
            }
        )

    # Track B: White-box SLS log SQL aggregation & error fingerprinting
    sls_cfg = manifest.get("sls")
    window_s = _parse_window(args.window)
    all_clusters = []
    if isinstance(sls_cfg, dict) and sls_cfg.get("enabled", True):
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
                ev = evaluate_clusters(all_clusters, rules)
                findings["volumes"] = [v.to_dict() for v in volumes]
                findings["clusters"] = [c.to_dict() for c in all_clusters]
                findings["noise_evaluation"] = ev.to_dict()
                storm_apps = [v for v in volumes if v.count > storm_threshold]
                fatal_unexpected = [
                    c for c in ev.unexpected if c.level in ("fatal", "panic", "critical")
                ]
                issues: list[str] = []
                if storm_apps:
                    issues.append(
                        "log storm: " + ", ".join(f"{v.app}={v.count}" for v in storm_apps)
                    )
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
                        "error": f"SLS query failed: {type(exc).__name__}: {exc}",
                        "metrics": {},
                    }
                )

    # Track C: Compute, disk & Tailscale/runner hygiene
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

    report = build_argos_report("mothowl-inspect", env_name, cases, mode="once")
    run_dir = write_evidence_bundle(args.out, "mothowl-inspect", report, findings)
    stamp = run_dir.name.split("__", 1)[0]
    sid = ""
    run_url = ""
    dash_info = ""
    if args.dash:
        sid, run_url = stream_to_acahti(report, run_dir, note=args.note)
        dash_info = f"argos {sid}\nview {run_url}"

    db_path = _resolve_state_db(args.state_db, manifest, dash=bool(args.dash))
    if db_path:
        store = LifecycleStore(db_path)
        try:
            store.record_inspection(
                report, findings, stamp=stamp, argos_sid=sid, argos_url=run_url
            )
        finally:
            store.close()

    if args.json:
        out_obj: dict[str, Any] = {
            "report": report,
            "run_dir": str(run_dir),
            "elapsed_s": round(time.monotonic() - t0, 3),
            "findings": findings,
        }
        if dash_info:
            out_obj["dash"] = dash_info
        print(json.dumps(out_obj, indent=2, ensure_ascii=False))
    else:
        s = report["summary"]
        print(f"mothowl (/motou/) inspect: {s['pass']} pass  {s['fail']} fail  {s['skip']} skip")
        print(f"evidence: {run_dir}")
        for c in cases:
            if c["status"] == "fail":
                print(f"  FAIL  {c['id']}  {c['error']}")
        if dash_info:
            print(dash_info)

    return 1 if report["summary"]["fail"] > 0 else 0


def _cmd_logs(args: argparse.Namespace) -> int:
    manifest = load_config(args.manifest)
    sls_cfg = manifest.get("sls")
    if not isinstance(sls_cfg, dict):
        print("manifest has no 'sls' section", file=sys.stderr)
        return 2
    client = AliyunSLSClient.from_env(sls_cfg)
    if client is None:
        print("SLS credentials missing in environment", file=sys.stderr)
        return 3
    if args.drilldown_app:
        around = int(args.around_ts or time.time())
        lines = client.drilldown_context(
            app=args.drilldown_app, around_ts=around, span_s=_parse_window(args.span)
        )
        print(json.dumps({"app": args.drilldown_app, "lines": lines}, indent=2, ensure_ascii=False))
        return 0
    window_s = _parse_window(args.window)
    volumes = client.query_app_volumes(window_s=window_s)
    clusters = client.query_error_clusters(window_s=window_s)
    print(
        json.dumps(
            {
                "window_s": window_s,
                "volumes": [v.to_dict() for v in volumes],
                "clusters": [c.to_dict() for c in clusters],
            },
            indent=2,
            ensure_ascii=False,
        )
    )
    return 0


def _cmd_repos(args: argparse.Namespace) -> int:
    pairs: list[tuple[str, str]] = []
    if args.manifest:
        manifest = load_config(args.manifest)
        for pair in manifest.get("upstream_pairs") or []:
            if isinstance(pair, dict) and pair.get("upstream") and pair.get("downstream"):
                pairs.append((str(pair["upstream"]), str(pair["downstream"])))
    rep = scan_workspace_repos(args.root, upstream_pairs=pairs)
    if args.json:
        print(json.dumps(rep.to_dict(), indent=2, ensure_ascii=False))
    else:
        print(
            f"mothowl repos: {rep.repo_count} total, {rep.repos_with_ci} with CI/CD, {rep.repos_dirty} dirty"
        )
        for drift in rep.drifts:
            print(f"  drift {drift.upstream} -> {drift.downstream}: {drift.note}")
        for tool, skew in rep.version_skew.items():
            print(f"  {tool} versions: { {k: len(v) for k, v in skew.items()} }")
    return 0


def _cmd_optimize(args: argparse.Namespace) -> int:
    manifest = load_config(args.manifest)
    recommendations: list[dict[str, Any]] = []

    # TLS renewal horizon optimization
    tls_warn_days = int(manifest.get("tls_warn_days", 30))
    for res in run_probes(targets_from_manifest(manifest)):
        if not res.ok:
            recommendations.append(
                {
                    "priority": "P1",
                    "category": "availability",
                    "target": res.name,
                    "detail": res.error,
                    "level": "L0_OBSERVE",
                }
            )
        elif res.tls_days_remaining is not None and res.tls_days_remaining < tls_warn_days:
            recommendations.append(
                {
                    "priority": "P2",
                    "category": "tls",
                    "target": res.name,
                    "detail": f"TLS expires in {res.tls_days_remaining}d ({res.tls_not_after})",
                    "level": "L2_GITOPS_PR",
                }
            )

    # Repo CI coverage & version skew
    pairs = [
        (str(p["upstream"]), str(p["downstream"]))
        for p in (manifest.get("upstream_pairs") or [])
        if isinstance(p, dict) and p.get("upstream") and p.get("downstream")
    ]
    repo_rep = scan_workspace_repos(args.root or manifest.get("workspace_root") or ".", pairs)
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

    # SLS runaway log volume detection
    sls_cfg = manifest.get("sls")
    if isinstance(sls_cfg, dict) and sls_cfg.get("enabled", True):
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
                        "detail": f"Could not query SLS volumes: {exc}",
                        "level": "L0_OBSERVE",
                    }
                )

    repo_summary = {
        "repo_count": repo_rep.repo_count,
        "repos_with_ci": repo_rep.repos_with_ci,
        "repos_dirty": repo_rep.repos_dirty,
    }
    db_path = _resolve_state_db(args.state_db, manifest)
    if db_path:
        store = LifecycleStore(db_path)
        try:
            store.record_optimization(repo_summary, recommendations)
        finally:
            store.close()

    print(
        json.dumps(
            {
                "repo_summary": repo_summary,
                "recommendations": recommendations,
            },
            indent=2,
            ensure_ascii=False,
        )
    )
    return 0


def _cmd_guard(args: argparse.Namespace) -> int:
    if args.verify_webhook:
        secret = args.secret or ""
        raw = Path(args.body_file).read_bytes() if args.body_file else args.body.encode("utf-8")
        valid = verify_hmac_webhook(raw, args.signature or "", secret)
        print(json.dumps({"valid": valid}, indent=2))
        return 0 if valid else 1
    decision = classify_action(args.action)
    print(json.dumps(decision.to_dict(), indent=2))
    return 0 if decision.level.value != "BLOCKED" else 1


def _cmd_omni(args: argparse.Namespace) -> int:
    import urllib.request

    from mothowl.benchyard import MothowlOrchestrator
    from mothowl.omni import OmniEngine
    from mothowl.policy import scan_fleet_policies

    manifest = load_config(args.manifest)
    db_path = _resolve_state_db(args.state_db, manifest) or "~/.local/state/mothowl/state.db"
    root = args.root or str(manifest.get("workspace_root") or ".")

    if args.push_url:
        token = ""
        if args.push_token_file:
            token = Path(args.push_token_file).expanduser().read_text(encoding="utf-8").strip()
        if not token and args.push_token_env:
            import os

            token = os.environ.get(args.push_token_env, "").strip()
        if not token:
            raise SystemExit("push requires --push-token-file or env var from --push-token-env")
        report = scan_fleet_policies(root, manifest)
        body = json.dumps(
            {"repos": report["repos"], "bundles": report["bundles"]},
            ensure_ascii=False,
        ).encode("utf-8")
        endpoint = args.push_url.rstrip("/") + "/api/omni/ingest-repos"
        req = urllib.request.Request(
            endpoint,
            data=body,
            method="POST",
            headers={
                "Authorization": f"Bearer {token}",
                "Content-Type": "application/json",
                "User-Agent": f"mothowl/{__version__}",
            },
        )
        with urllib.request.urlopen(req, timeout=30) as resp:
            pushed = json.loads(resp.read().decode("utf-8"))
        if args.json:
            print(json.dumps(pushed, indent=2, ensure_ascii=False))
        else:
            print(
                f"mothowl (/motou/) pushed {pushed.get('ingested_repos', 0)} repos "
                f"and {pushed.get('bundles', 0)} bundles to {args.push_url}"
            )
        return 0

    store = LifecycleStore(db_path)
    try:
        orch = MothowlOrchestrator(store, manifest, args.runner_config)
        engine = OmniEngine(
            store, orch, manifest, workspace_root=root, runner_config_path=args.runner_config
        )
        res = engine.run_cycle()
    finally:
        store.close()
    if args.json:
        print(json.dumps(res, indent=2, ensure_ascii=False))
    else:
        code = res.get("code") or {}
        print(
            f"mothowl (/motou/) omni: {code.get('repo_count', 0)} repos, "
            f"{code.get('bundles', 0)} bundles, {len(res.get('canaries') or [])} canaries, "
            f"{len(res.get('dispatched') or [])} dispatched"
        )
    return 0


def _cmd_dashboard(args: argparse.Namespace) -> int:
    from mothowl.dashboard import serve_dashboard

    return serve_dashboard(
        args.manifest,
        workspace_root=args.root,
        state_db=args.state_db,
        runner_config=args.runner_config,
        host=args.host,
        port=args.port,
        sync_on_start=args.sync_on_start,
        patrol_interval_s=args.interval,
    )


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="mothowl",
        description="Mothowl (/motou/) — autonomous inspection, white-box log intelligence & fleet optimization",
    )
    parser.add_argument("--version", action="version", version=__version__)
    sub = parser.add_subparsers(dest="command", required=True)

    p_inspect = sub.add_parser("inspect", help="Run dual-track probes, log scans, and compute checks")
    p_inspect.add_argument("--manifest", required=True, help="Path to fleet.yaml/json")
    p_inspect.add_argument("--env", default="", help="Override environment label")
    p_inspect.add_argument("--window", default="15m", help="SLS aggregation window (e.g. 15m, 1h)")
    p_inspect.add_argument("--out", default="out", help="Output evidence directory")
    p_inspect.add_argument("--dash", action="store_true", help="Stream evidence to Acahti Argos")
    p_inspect.add_argument("--note", default="mothowl inspect", help="Note attached to --dash run")
    p_inspect.add_argument("--state-db", default="", help="Optional SQLite state DB path to persist run")
    p_inspect.add_argument("--json", action="store_true", help="Emit JSON output")
    p_inspect.set_defaults(func=_cmd_inspect)

    p_logs = sub.add_parser("logs", help="Query SLS log volumes, error fingerprints, or ±2m drilldown")
    p_logs.add_argument("--manifest", required=True)
    p_logs.add_argument("--window", default="15m")
    p_logs.add_argument("--drilldown-app", default="")
    p_logs.add_argument("--around-ts", type=int, default=0)
    p_logs.add_argument("--span", default="2m")
    p_logs.set_defaults(func=_cmd_logs)

    p_repos = sub.add_parser("repos", help="Audit all git repos under workspace root")
    p_repos.add_argument("--root", default=".")
    p_repos.add_argument("--manifest", default="")
    p_repos.add_argument("--json", action="store_true")
    p_repos.set_defaults(func=_cmd_repos)

    p_opt = sub.add_parser("optimize", help="Generate ranked optimization recommendations")
    p_opt.add_argument("--manifest", required=True)
    p_opt.add_argument("--root", default="")
    p_opt.add_argument("--state-db", default="", help="Optional SQLite state DB path to persist run")
    p_opt.set_defaults(func=_cmd_optimize)

    p_guard = sub.add_parser("guard", help="Classify L0-L3 action safety or verify HMAC webhook")
    p_guard.add_argument("--action", default="")
    p_guard.add_argument("--verify-webhook", action="store_true")
    p_guard.add_argument("--signature", default="")
    p_guard.add_argument("--secret", default="")
    p_guard.add_argument("--body", default="")
    p_guard.add_argument("--body-file", default="")
    p_guard.set_defaults(func=_cmd_guard)

    p_omni = sub.add_parser("omni", help="Run 7-domain Omni-Watch event sync, 54-repo policy scan, canaries, and governor")
    p_omni.add_argument("--manifest", required=True, help="Path to fleet.yaml/json")
    p_omni.add_argument("--root", default="", help="Workspace root for repo audits")
    p_omni.add_argument("--state-db", default="", help="SQLite state DB path")
    p_omni.add_argument("--runner-config", default="~/.config/mothowl/runner.json", help="Mode-0600 runner overrides JSON")
    p_omni.add_argument("--push-url", default="", help="Push scanned repo matrix to remote Mothowl console URL")
    p_omni.add_argument("--push-token-file", default="", help="File containing bearer token for --push-url")
    p_omni.add_argument("--push-token-env", default="MOTHOWL_AUTH_TOKEN", help="Env var holding bearer token for --push-url")
    p_omni.add_argument("--json", action="store_true", help="Emit JSON output")
    p_omni.set_defaults(func=_cmd_omni)

    p_dash = sub.add_parser("dashboard", help="Serve the Mothowl full-lifecycle Web Console & REST API")
    p_dash.add_argument("--manifest", required=True, help="Path to fleet.yaml/json")
    p_dash.add_argument("--root", default="", help="Workspace root for repo audits")
    p_dash.add_argument("--state-db", default="~/.local/state/mothowl/state.db", help="SQLite state DB path")
    p_dash.add_argument("--runner-config", default="~/.config/mothowl/runner.json", help="Mode-0600 runner overrides JSON")
    p_dash.add_argument("--host", default="127.0.0.1", help="Bind address (non-loopback enforces bearer auth)")
    p_dash.add_argument("--port", type=int, default=7420, help="HTTP port")
    p_dash.add_argument("--sync-on-start", action="store_true", help="Run initial inspect+optimize warmup in background")
    p_dash.add_argument("--interval", type=int, default=600, help="Background auto-patrol interval in seconds (0 to disable)")
    p_dash.set_defaults(func=_cmd_dashboard)

    return parser


def main(argv: list[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    if args.command == "guard" and not args.verify_webhook and not args.action:
        parser.error("guard requires --action or --verify-webhook")
    return int(args.func(args))


if __name__ == "__main__":
    raise SystemExit(main())
