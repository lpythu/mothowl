"""Argos-compatible evidence writer (HTML, JSON, Markdown) and --dash ingest client."""

import datetime
import html
import json
import os
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any


def build_argos_report(
    run_slug: str,
    env_name: str,
    cases: list[dict[str, Any]],
    mode: str = "once",
) -> dict[str, Any]:
    """Assemble an Argos report.json payload from structured Mothowl case outcomes."""
    passed = sum(1 for c in cases if c["status"] == "pass")
    failed = sum(1 for c in cases if c["status"] == "fail")
    skipped = sum(1 for c in cases if c["status"] == "skip")
    status = "fail" if failed > 0 else "pass"
    return {
        "schema": "argos.report/v1",
        "slug": run_slug,
        "env": env_name,
        "mode": mode,
        "status": status,
        "summary": {
            "total": len(cases),
            "pass": passed,
            "fail": failed,
            "skip": skipped,
        },
        "cases": cases,
    }


def render_markdown(report: dict[str, Any], findings: dict[str, Any]) -> str:
    """Render a compact, agent-readable Markdown inspection report."""
    s = report["summary"]
    lines = [
        f"# Mothowl (/motou/) Report — {report['slug']}",
        "",
        f"- **Env**: `{report['env']}`",
        f"- **Status**: `{report['status']}`",
        f"- **Summary**: {s['pass']} pass / {s['fail']} fail / {s['skip']} skip ({s['total']} total)",
        "",
        "## Checks",
        "",
        "| Case | Group | Status | Time (s) | Detail |",
        "|---|---|---|---|---|",
    ]
    for c in report["cases"]:
        detail = str(c.get("error") or c.get("summary") or "ok").replace("|", "\\|")
        lines.append(
            f"| `{c['id']}` | `{c['group']}` | **{c['status']}** | {c.get('elapsed_s', 0)} | {detail[:180]} |"
        )
    clusters = findings.get("noise_evaluation", {}).get("unexpected", [])
    if clusters:
        lines.extend(["", "## Unexpected Log Fingerprints", ""])
        for cl in clusters[:20]:
            lines.append(
                f"- `{cl['fingerprint']}` [{cl['level']}] `{cl['app']}` (x{cl['count']}): `{cl['signature'][:160]}`"
            )
    return "\n".join(lines) + "\n"


def render_html(report: dict[str, Any], findings: dict[str, Any]) -> str:
    """Render a self-contained HTML evidence page."""
    s = report["summary"]
    rows = []
    for c in report["cases"]:
        badge = "#16a34a" if c["status"] == "pass" else ("#dc2626" if c["status"] == "fail" else "#64748b")
        detail = html.escape(str(c.get("error") or c.get("summary") or "ok"))
        rows.append(
            f"<tr><td><code>{html.escape(c['id'])}</code></td>"
            f"<td>{html.escape(c['title'])}</td>"
            f"<td><span style='color:{badge};font-weight:600'>{html.escape(c['status'].upper())}</span></td>"
            f"<td>{c.get('elapsed_s', 0)}s</td><td>{detail}</td></tr>"
        )
    clusters_html = ""
    unexpected = findings.get("noise_evaluation", {}).get("unexpected", [])
    if unexpected:
        items = "".join(
            f"<li><code>{html.escape(cl['fingerprint'])}</code> "
            f"[{html.escape(cl['level'])}] <b>{html.escape(cl['app'])}</b> (x{cl['count']}): "
            f"<code>{html.escape(cl['signature'][:160])}</code></li>"
            for cl in unexpected[:20]
        )
        clusters_html = f"<h2>Unexpected Log Fingerprints</h2><ul>{items}</ul>"
    return (
        "<!doctype html><html lang='en'><head><meta charset='utf-8'>"
        f"<title>Mothowl Report — {html.escape(report['slug'])}</title>"
        "<style>body{font-family:system-ui,sans-serif;max-width:1040px;margin:2rem auto;padding:0 1rem;background:#0b1120;color:#e2e8f0}"
        "table{width:100%;border-collapse:collapse;margin-top:1rem}th,td{border-bottom:1px solid #1e293b;padding:.55rem;text-align:left;font-size:14px}"
        "code{font-family:ui-monospace,monospace;font-size:12.5px;color:#7dd3fc}</style></head><body>"
        f"<h1>Mothowl <code>/motou/</code> · {html.escape(report['slug'])}</h1>"
        f"<p>Env: <code>{html.escape(report['env'])}</code> · Status: <b>{html.escape(report['status'].upper())}</b> · "
        f"{s['pass']} pass / {s['fail']} fail / {s['skip']} skip</p>"
        "<table><thead><tr><th>ID</th><th>Title</th><th>Status</th><th>Time</th><th>Detail</th></tr></thead>"
        f"<tbody>{''.join(rows)}</tbody></table>{clusters_html}</body></html>\n"
    )


def write_evidence_bundle(
    out_root: str | Path,
    slug: str,
    report: dict[str, Any],
    findings: dict[str, Any],
) -> Path:
    """Write report.json, report.md, report.html, events.jsonl, and fingerprints.json."""
    stamp = datetime.datetime.now(tz=datetime.timezone.utc).strftime("%Y%m%d-%H%M%S")
    run_dir = Path(out_root) / f"{stamp}__{slug}"
    run_dir.mkdir(parents=True, exist_ok=True)
    (run_dir / "report.json").write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    (run_dir / "report.md").write_text(render_markdown(report, findings), encoding="utf-8")
    (run_dir / "report.html").write_text(render_html(report, findings), encoding="utf-8")
    (run_dir / "fingerprints.json").write_text(
        json.dumps(findings, indent=2, ensure_ascii=False), encoding="utf-8"
    )
    events: list[str] = []
    for case in report["cases"]:
        cid = case["id"]
        events.append(json.dumps({"type": "start", "id": cid, "title": case["title"]}, ensure_ascii=False))
        events.append(
            json.dumps(
                {
                    "type": "end",
                    "id": cid,
                    "status": case["status"],
                    "elapsed_s": case.get("elapsed_s", 0),
                    "error": case.get("error", ""),
                },
                ensure_ascii=False,
            )
        )
    (run_dir / "events.jsonl").write_text("\n".join(events) + "\n", encoding="utf-8")
    return run_dir


def _http_json(
    url: str,
    token: str,
    payload: dict[str, Any],
    method: str = "POST",
    timeout_s: float = 15.0,
) -> dict[str, Any]:
    body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=body,
        method=method,
        headers={
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
            "User-Agent": "mothowl/0.1",
        },
    )
    with urllib.request.urlopen(req, timeout=timeout_s) as resp:
        text = resp.read().decode("utf-8", errors="replace")
    return json.loads(text) if text.strip() else {}


def stream_to_acahti(
    report: dict[str, Any],
    run_dir: Path,
    root_url: str | None = None,
    token: str | None = None,
    note: str = "mothowl scheduled inspection",
) -> tuple[str, str]:
    """Stream a Mothowl evidence bundle to Acahti's built-in Argos ingest endpoints."""
    base = (root_url or os.environ.get("ACAHTI_ROOT_URL") or "").strip().rstrip("/")
    tok = (token or os.environ.get("ACAHTI_TOKEN") or "").strip()
    if not base or not tok:
        raise RuntimeError("ACAHTI_ROOT_URL and ACAHTI_TOKEN are required for --dash ingest")

    actor = os.environ.get("ARGOS_ACTOR") or os.environ.get("USER") or "mothowl"
    planned_cases = [
        {
            "id": c["id"],
            "slug": c["slug"],
            "title": c["title"],
            "group": c["group"],
            "pack": "mothowl",
        }
        for c in report["cases"]
    ]
    opened = _http_json(
        f"{base}/api/argos/runs",
        tok,
        {
            "stamp": run_dir.name.split("__", 1)[0],
            "slug": report["slug"],
            "mode": report["mode"],
            "env": report["env"],
            "duration": "",
            "queries": ["pack:mothowl"],
            "packs": ["mothowl"],
            "source": {"kind": "cli", "actor": actor, "note": note},
            "cases": planned_cases,
            "status": "running",
        },
    )
    sid = str(opened.get("sid") or "")
    run_url = str(opened.get("url") or f"{base}/argos/runs/{sid}")
    if not sid:
        raise RuntimeError(f"Acahti /api/argos/runs returned no sid: {opened}")

    events_path = run_dir / "events.jsonl"
    if events_path.is_file():
        events = [
            json.loads(line)
            for line in events_path.read_text(encoding="utf-8").splitlines()
            if line.strip()
        ]
        _http_json(f"{base}/api/argos/runs/{sid}/events", tok, {"events": events})

    _http_json(
        f"{base}/api/argos/runs/{sid}/finish",
        tok,
        {"report": report, "status": report["status"]},
    )

    for rel in ("report.md", "fingerprints.json"):
        file_path = run_dir / rel
        if not file_path.is_file():
            continue
        data = file_path.read_bytes()
        if len(data) > 1024 * 1024:
            continue
        quoted = urllib.parse.quote(rel, safe="")
        req = urllib.request.Request(
            f"{base}/api/argos/runs/{sid}/files/{quoted}",
            data=data,
            method="PUT",
            headers={
                "Authorization": f"Bearer {tok}",
                "Content-Type": "text/plain; charset=utf-8",
                "User-Agent": "mothowl/0.1",
            },
        )
        with urllib.request.urlopen(req, timeout=15.0):
            pass

    return (sid, run_url)
