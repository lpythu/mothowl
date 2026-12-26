"""Multi-repository governance, CI/CD coverage, worktree hygiene, and drift scanner."""

import json
import re
import subprocess
import urllib.parse
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Any

_PY_DEP_RE = re.compile(r'["\']?(rungent|ejp)(?:\[[^\]]+\])?\s*(?:==|>=|~=)\s*([0-9][0-9A-Za-z._-]*)')
_GO_EJP_RE = re.compile(r"ejp\s+v?([0-9]+\.[0-9]+\.[0-9A-Za-z._-]*)")


@dataclass(frozen=True)
class RepoStatus:
    name: str
    path: str
    remote_host: str
    branch: str
    dirty_count: int
    worktrees: int
    ci_platforms: list[str]
    rungent_version: str
    ejp_version: str
    head_sha: str

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)


@dataclass(frozen=True)
class UpstreamDrift:
    upstream: str
    downstream: str
    upstream_sha: str
    downstream_sha: str
    ahead_by: int | None
    behind_by: int | None
    note: str

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)


@dataclass(frozen=True)
class FleetRepoReport:
    root: str
    repo_count: int
    repos_with_ci: int
    repos_dirty: int
    repos: list[RepoStatus]
    drifts: list[UpstreamDrift]
    version_skew: dict[str, dict[str, list[str]]]

    def to_dict(self) -> dict[str, Any]:
        return {
            "root": self.root,
            "repo_count": self.repo_count,
            "repos_with_ci": self.repos_with_ci,
            "repos_dirty": self.repos_dirty,
            "repos": [r.to_dict() for r in self.repos],
            "drifts": [d.to_dict() for d in self.drifts],
            "version_skew": self.version_skew,
        }


def _git(repo: Path, *args: str) -> str:
    try:
        proc = subprocess.run(
            ["git", "-C", str(repo), *args],
            capture_output=True,
            text=True,
            timeout=6,
        )
    except Exception:
        return ""
    return proc.stdout.strip() if proc.returncode == 0 else ""


def _remote_host(url: str) -> str:
    if not url:
        return "none"
    if url.startswith("git@") and ":" in url:
        return url.split("@", 1)[1].split(":", 1)[0].lower()
    parsed = urllib.parse.urlparse(url)
    return (parsed.hostname or "unknown").lower()


def _detect_ci(repo: Path) -> list[str]:
    found: list[str] = []
    gh_wf = repo / ".github" / "workflows"
    if gh_wf.is_dir() and any(gh_wf.glob("*.y*ml")):
        found.append("github-actions")
    ac_pl = repo / ".acahti" / "pipelines"
    if ac_pl.is_dir() and any(ac_pl.glob("*.y*ml")):
        found.append("acahti-pipelines")
    return found


def _detect_versions(repo: Path) -> tuple[str, str]:
    rungent_ver = ""
    ejp_ver = ""

    for pkg_rel in ("package.json", "web/package.json", "agent/package.json", "apps/console/package.json"):
        pkg_path = repo / pkg_rel
        if not pkg_path.is_file():
            continue
        try:
            data = json.loads(pkg_path.read_text(encoding="utf-8", errors="ignore"))
        except Exception:
            continue
        for sec in ("dependencies", "devDependencies"):
            deps = data.get(sec)
            if not isinstance(deps, dict):
                continue
            for key in ("rungent", "@rungent/react"):
                val = deps.get(key)
                if isinstance(val, str) and not rungent_ver:
                    rungent_ver = val.lstrip("^~")

    versions_env = repo / "versions.env"
    if not rungent_ver and versions_env.is_file():
        for line in versions_env.read_text(encoding="utf-8", errors="ignore").splitlines():
            if line.startswith("RUNGENT_VERSION="):
                rungent_ver = line.split("=", 1)[1].strip().strip('"')

    pyproject = repo / "pyproject.toml"
    if pyproject.is_file():
        text = pyproject.read_text(encoding="utf-8", errors="ignore")
        for match in _PY_DEP_RE.finditer(text):
            pkg_name, ver = match.group(1), match.group(2)
            if pkg_name == "rungent" and not rungent_ver:
                rungent_ver = ver
            elif pkg_name == "ejp" and not ejp_ver:
                ejp_ver = ver

    gomod = repo / "go.mod"
    if not ejp_ver and gomod.is_file():
        for line in gomod.read_text(encoding="utf-8", errors="ignore").splitlines():
            if "/ejp " in line:
                m = _GO_EJP_RE.search(line)
                if m:
                    ejp_ver = m.group(1)
                    break

    return (rungent_ver, ejp_ver)


def _check_upstream_pair(root: Path, upstream_name: str, downstream_name: str) -> UpstreamDrift:
    up = root / upstream_name
    down = root / downstream_name
    if not (up.exists() and down.exists()):
        return UpstreamDrift(
            upstream=upstream_name,
            downstream=downstream_name,
            upstream_sha="",
            downstream_sha="",
            ahead_by=None,
            behind_by=None,
            note="one or both checkouts missing locally",
        )
    up_sha = _git(up, "rev-parse", "--short", "HEAD")
    down_sha = _git(down, "rev-parse", "--short", "HEAD")
    base = _git(down, "merge-base", "HEAD", "upstream/main")
    ahead_by: int | None = None
    behind_by: int | None = None
    note = "ok"
    if base:
        counts = _git(down, "rev-list", "--left-right", "--count", "upstream/main...HEAD")
        parts = counts.split()
        if len(parts) == 2 and parts[0].isdigit() and parts[1].isdigit():
            behind_by = int(parts[0])
            ahead_by = int(parts[1])
            note = "up-to-date" if behind_by == 0 else f"behind upstream by {behind_by} commits"
    else:
        note = "no local upstream/main ref (run fetch to compare commit graph)"
    return UpstreamDrift(
        upstream=upstream_name,
        downstream=downstream_name,
        upstream_sha=up_sha,
        downstream_sha=down_sha,
        ahead_by=ahead_by,
        behind_by=behind_by,
        note=note,
    )


_SKIP_DIRS = {
    ".git",
    "node_modules",
    ".venv",
    "venv",
    "vendor",
    "dist",
    "build",
    "target",
    "__pycache__",
    "out",
}


def discover_git_repos(root_path: Path, max_depth: int = 2) -> list[Path]:
    """Discover git repositories up to max_depth (direct children and 1-level nested groups)."""
    if not root_path.is_dir():
        return []
    found: list[Path] = []
    seen: set[Path] = set()

    def _walk(directory: Path, depth: int) -> None:
        if depth > max_depth:
            return
        try:
            children = sorted(directory.iterdir())
        except OSError:
            return
        for child in children:
            if not child.is_dir() or child.name.startswith(".") or child.name in _SKIP_DIRS:
                continue
            if (child / ".git").is_dir() or (child / ".git").is_file():
                resolved = child.resolve()
                if resolved not in seen:
                    seen.add(resolved)
                    found.append(child)
                continue
            if depth < max_depth:
                _walk(child, depth + 1)

    _walk(root_path, 1)
    return found


def scan_workspace_repos(
    root: str | Path,
    upstream_pairs: list[tuple[str, str]] | None = None,
) -> FleetRepoReport:
    """Scan git repositories under root (top-level + 1-level nested) for governance and drift."""
    root_path = Path(root).expanduser().resolve()
    repos: list[RepoStatus] = []
    for child in discover_git_repos(root_path, max_depth=2):
        url = _git(child, "remote", "get-url", "origin")
        branch = _git(child, "branch", "--show-current") or "DETACHED"
        head_sha = _git(child, "rev-parse", "--short", "HEAD")
        porcelain = _git(child, "status", "--porcelain")
        dirty_count = len([ln for ln in porcelain.splitlines() if ln.strip()])
        wt_out = _git(child, "worktree", "list", "--porcelain")
        wt_count = sum(1 for ln in wt_out.splitlines() if ln.startswith("worktree "))
        ci_platforms = _detect_ci(child)
        rungent_ver, ejp_ver = _detect_versions(child)
        repos.append(
            RepoStatus(
                name=child.name,
                path=str(child),
                remote_host=_remote_host(url),
                branch=branch,
                dirty_count=dirty_count,
                worktrees=wt_count or 1,
                ci_platforms=ci_platforms,
                rungent_version=rungent_ver,
                ejp_version=ejp_ver,
                head_sha=head_sha,
            )
        )

    drifts = [
        _check_upstream_pair(root_path, up_name, down_name)
        for up_name, down_name in (upstream_pairs or [])
    ]

    rungent_map: dict[str, list[str]] = {}
    ejp_map: dict[str, list[str]] = {}
    for repo in repos:
        if repo.rungent_version:
            rungent_map.setdefault(repo.rungent_version, []).append(repo.name)
        if repo.ejp_version:
            ejp_map.setdefault(repo.ejp_version, []).append(repo.name)

    version_skew: dict[str, dict[str, list[str]]] = {}
    if rungent_map:
        version_skew["rungent"] = dict(sorted(rungent_map.items()))
    if ejp_map:
        version_skew["ejp"] = dict(sorted(ejp_map.items()))

    return FleetRepoReport(
        root=str(root_path),
        repo_count=len(repos),
        repos_with_ci=sum(1 for r in repos if r.ci_platforms),
        repos_dirty=sum(1 for r in repos if r.dirty_count > 0),
        repos=repos,
        drifts=drifts,
        version_skew=version_skew,
    )
