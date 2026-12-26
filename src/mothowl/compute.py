"""Read-only compute, disk, Tailscale, and remote SSH runner checks."""

import json
import os
import shutil
import subprocess
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Any

from mothowl.fingerprint import redact_secrets


@dataclass(frozen=True)
class ComputeCheck:
    name: str
    kind: str
    ok: bool
    summary: str
    metrics: dict[str, Any]
    skipped: bool = False

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)


def check_local_disk(path: str = "/", min_free_pct: float = 15.0) -> ComputeCheck:
    """Measure local filesystem free percentage against the eviction safety floor."""
    target = Path(path).expanduser()
    usage = shutil.disk_usage(target)
    free_pct = round((usage.free / usage.total) * 100.0, 2) if usage.total else 0.0
    free_gb = round(usage.free / (1024**3), 2)
    total_gb = round(usage.total / (1024**3), 2)
    ok = free_pct >= min_free_pct
    return ComputeCheck(
        name=f"disk:{path}",
        kind="disk",
        ok=ok,
        summary=f"{free_pct}% free ({free_gb}/{total_gb} GiB; floor {min_free_pct}%)",
        metrics={"free_pct": free_pct, "free_gb": free_gb, "total_gb": total_gb},
    )


def check_tailscale_peers(required_hosts: list[str] | None = None) -> ComputeCheck:
    """Inspect Tailscale mesh peer online status without mutating networking."""
    if not shutil.which("tailscale"):
        return ComputeCheck(
            name="tailscale:peers",
            kind="tailscale",
            ok=True,
            skipped=True,
            summary="tailscale CLI not installed",
            metrics={},
        )
    try:
        proc = subprocess.run(
            ["tailscale", "status", "--json"],
            capture_output=True,
            text=True,
            timeout=10,
        )
    except Exception as exc:
        return ComputeCheck(
            name="tailscale:peers",
            kind="tailscale",
            ok=False,
            summary=f"tailscale status failed: {exc}",
            metrics={},
        )
    if proc.returncode != 0:
        return ComputeCheck(
            name="tailscale:peers",
            kind="tailscale",
            ok=False,
            summary=redact_secrets(proc.stderr.strip() or f"exit {proc.returncode}"),
            metrics={},
        )
    try:
        data = json.loads(proc.stdout)
    except json.JSONDecodeError:
        return ComputeCheck(
            name="tailscale:peers",
            kind="tailscale",
            ok=False,
            summary="invalid JSON from tailscale status --json",
            metrics={},
        )
    peers_map = data.get("Peer") or {}
    statuses: dict[str, bool] = {}
    online_count = 0
    for peer in peers_map.values():
        if not isinstance(peer, dict):
            continue
        hostname = str(peer.get("HostName") or "").strip().lower()
        dns_short = str(peer.get("DNSName") or "").split(".")[0].strip().lower()
        online = bool(peer.get("Online", False))
        if online:
            online_count += 1
        if hostname:
            statuses[hostname] = online
        if dns_short:
            statuses[dns_short] = online
    missing: list[str] = []
    for req in required_hosts or []:
        if not statuses.get(req.strip().lower(), False):
            missing.append(req)
    return ComputeCheck(
        name="tailscale:peers",
        kind="tailscale",
        ok=len(missing) == 0,
        summary=(
            f"{online_count} peers online"
            + (f"; offline required: {', '.join(missing)}" if missing else "")
        ),
        metrics={"online_count": online_count, "offline_required": missing},
    )


def check_ssh_host(cfg: dict[str, Any]) -> ComputeCheck:
    """Run a strictly read-only SSH probe for disk headroom and CI runner listeners."""
    alias = str(cfg.get("ssh_alias") or "").strip()
    name = str(cfg.get("name") or f"ssh:{alias}").strip()
    if not alias:
        return ComputeCheck(
            name=name, kind="ssh", ok=False, summary="missing ssh_alias", metrics={}
        )
    min_free_pct = float(cfg.get("min_disk_free_pct", 15.0))
    optional_offline = bool(cfg.get("skip_if_offline", True))
    expected_runners = [str(r) for r in (cfg.get("expected_runners") or [])]

    remote_script = (
        'export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"; '
        "df -Pk / | tail -1; "
        "echo '---RUNNERS---'; "
        "(pgrep -fl 'Runner\\.Listener' || true)"
    )
    cmd = [
        "ssh",
        "-T",
        "-o",
        "BatchMode=yes",
        "-o",
        "ConnectTimeout=8",
        alias,
        remote_script,
    ]
    try:
        proc = subprocess.run(cmd, capture_output=True, text=True, timeout=15)
    except Exception as exc:
        if optional_offline:
            return ComputeCheck(
                name=name,
                kind="ssh",
                ok=True,
                skipped=True,
                summary=f"host unreachable (skipped): {exc}",
                metrics={},
            )
        return ComputeCheck(
            name=name, kind="ssh", ok=False, summary=str(exc), metrics={}
        )

    if proc.returncode != 0:
        err_text = redact_secrets((proc.stderr or proc.stdout).strip())
        if optional_offline and proc.returncode == 255:
            return ComputeCheck(
                name=name,
                kind="ssh",
                ok=True,
                skipped=True,
                summary=f"host offline (skipped): {err_text[:120]}",
                metrics={},
            )
        return ComputeCheck(
            name=name, kind="ssh", ok=False, summary=err_text[:160], metrics={}
        )

    parts = proc.stdout.split("---RUNNERS---", 1)
    df_line = parts[0].strip().splitlines()[-1] if parts[0].strip() else ""
    runners_out = parts[1] if len(parts) > 1 else ""
    free_pct = 0.0
    if df_line:
        cols = df_line.split()
        if len(cols) >= 5 and cols[4].endswith("%"):
            try:
                used_pct = float(cols[4].rstrip("%"))
                free_pct = round(100.0 - used_pct, 1)
            except ValueError:
                free_pct = 0.0
    missing_runners = [r for r in expected_runners if r not in runners_out]
    issues: list[str] = []
    if df_line and free_pct < min_free_pct:
        issues.append(f"disk free {free_pct}% < {min_free_pct}%")
    if missing_runners:
        issues.append(f"runners missing listener: {', '.join(missing_runners)}")
    return ComputeCheck(
        name=name,
        kind="ssh",
        ok=len(issues) == 0,
        summary=(
            f"disk {free_pct}% free"
            + (f", runners checked={len(expected_runners)}" if expected_runners else "")
            + (f" ({'; '.join(issues)})" if issues else "")
        ),
        metrics={
            "free_pct": free_pct,
            "missing_runners": missing_runners,
            "runner_lines": len([ln for ln in runners_out.splitlines() if ln.strip()]),
        },
    )


def run_compute_checks(manifest: dict[str, Any]) -> list[ComputeCheck]:
    """Execute compute checks declared in the manifest."""
    cfg = manifest.get("compute")
    if not isinstance(cfg, dict):
        return []
    checks: list[ComputeCheck] = []
    for disk in cfg.get("disks") or []:
        if isinstance(disk, dict):
            checks.append(
                check_local_disk(
                    path=str(disk.get("path") or os.getcwd()),
                    min_free_pct=float(disk.get("min_free_pct", 15.0)),
                )
            )
    ts_cfg = cfg.get("tailscale")
    if isinstance(ts_cfg, dict) and ts_cfg.get("enabled", True):
        checks.append(
            check_tailscale_peers(
                required_hosts=[str(h) for h in (ts_cfg.get("required_hosts") or [])]
            )
        )
    for host_cfg in cfg.get("ssh_hosts") or []:
        if isinstance(host_cfg, dict):
            checks.append(check_ssh_host(host_cfg))
    return checks
