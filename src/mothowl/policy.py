"""7-rule Policy-as-Code scanner and fleet repository metadata auditor."""

import concurrent.futures
import re
from pathlib import Path
from typing import Any

from mothowl.repos import _detect_ci, _detect_versions, _git, _remote_host, discover_git_repos, _check_upstream_pair

_SKIP_SCAN_DIRS = {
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
    ".next",
    ".astro",
    "testdata",
}
_FROM_RE = re.compile(r"^\s*FROM\s+(?:--platform=\S+\s+)?([^\s]+)(?:\s+AS\s+([^\s]+))?", re.IGNORECASE)
_ALEMBIC_BAD_RE = re.compile(r"(?:\.metadata\.create_all\s*\(|ALTER\s+TABLE\s+)", re.IGNORECASE)
_FASTAPI_APP_RE = re.compile(r"\bFastAPI\s*\(")
_JSX_CJK_RE = re.compile(r">[^<{}\n]*[\u4e00-\u9fff]{2,}[^<{}\n]*<")
_VER_NUM_RE = re.compile(r"(\d+)\.(\d+)\.(\d+)")


def _parse_semver_tuple(ver: str) -> tuple[int, int, int]:
    m = _VER_NUM_RE.search(ver or "")
    if not m:
        return (0, 0, 0)
    return (int(m.group(1)), int(m.group(2)), int(m.group(3)))


def _iter_repo_files(repo: Path, *, max_files: int = 200) -> list[Path]:
    """Bounded repo file walk skipping generated, dependency, and vendor directories."""
    files: list[Path] = []
    stack: list[Path] = [repo]
    while stack and len(files) < max_files:
        cur = stack.pop()
        try:
            entries = sorted(cur.iterdir())
        except OSError:
            continue
        for entry in entries:
            name = entry.name
            if name in _SKIP_SCAN_DIRS:
                continue
            if entry.is_dir():
                if not name.startswith("."):
                    stack.append(entry)
                continue
            if entry.is_file():
                files.append(entry)
                if len(files) >= max_files:
                    break
    return files


def _read_small(path: Path, limit: int = 131072) -> str:
    try:
        if path.stat().st_size > limit:
            return ""
        return path.read_text(encoding="utf-8", errors="ignore")
    except OSError:
        return ""


def _check_dockerfiles(
    repo: Path,
    files: list[Path],
    allowed_registries: list[str],
) -> tuple[str, list[dict[str, str]]]:
    dockerfiles = [f for f in files if f.name == "Dockerfile" or f.name.startswith("Dockerfile.")]
    if not dockerfiles:
        return ("na", [])
    issues: list[dict[str, str]] = []
    for df in dockerfiles:
        rel = str(df.relative_to(repo))
        aliases: set[str] = set()
        for line in _read_small(df).splitlines():
            m = _FROM_RE.match(line)
            if not m:
                continue
            image = m.group(1).strip()
            alias = m.group(2)
            if image.lower() == "scratch" or image.lower() in aliases or image.startswith("$"):
                if alias:
                    aliases.add(alias.lower())
                continue
            if image.endswith(":latest"):
                issues.append(
                    {
                        "rule": "dockerfile-base",
                        "priority": "P2",
                        "detail": f"{rel}: floating ':latest' base image ({image})",
                    }
                )
            elif allowed_registries and not any(reg in image for reg in allowed_registries):
                issues.append(
                    {
                        "rule": "dockerfile-base",
                        "priority": "P2",
                        "detail": f"{rel}: base image '{image}' outside allowed registries",
                    }
                )
            if alias:
                aliases.add(alias.lower())
    return ("warn" if issues else "pass", issues[:4])


def _check_fastapi_alembic(repo: Path, files: list[Path]) -> tuple[str, list[dict[str, str]]]:
    py_files = [
        f
        for f in files
        if f.suffix == ".py"
        and "tests" not in f.parts
        and "alembic" not in f.parts
        and "migrations" not in f.parts
    ]
    if not py_files:
        return ("na", [])
    has_alembic_layout = (repo / "alembic.ini").is_file() or (repo / "alembic").is_dir()
    uses_fastapi_app = has_alembic_layout
    hits: list[dict[str, str]] = []
    for pf in py_files:
        text = _read_small(pf)
        if not text:
            continue
        if _FASTAPI_APP_RE.search(text):
            uses_fastapi_app = True
        if _ALEMBIC_BAD_RE.search(text):
            rel = str(pf.relative_to(repo))
            hits.append(
                {
                    "rule": "fastapi-alembic",
                    "priority": "P2",
                    "detail": f"{rel}: direct create_all() or ALTER TABLE detected (use Alembic revision)",
                }
            )
    if not uses_fastapi_app:
        return ("na", [])
    return ("fail" if hits else "pass", hits[:3])


def _check_frontend_i18n(repo: Path, files: list[Path]) -> tuple[str, list[dict[str, str]]]:
    has_i18n = any(
        (repo / rel).is_dir()
        for rel in ("messages", "src/messages", "web/messages", "locales", "src/i18n", "web/src/i18n")
    )
    if not has_i18n:
        pkg = repo / "package.json"
        if pkg.is_file():
            txt = _read_small(pkg)
            has_i18n = any(k in txt for k in ("next-intl", "react-i18next", "vue-i18n", "i18next"))
    if not has_i18n:
        return ("na", [])
    jsx_files = [
        f
        for f in files
        if f.suffix in (".tsx", ".jsx")
        and ".test." not in f.name
        and ".spec." not in f.name
        and "__tests__" not in f.parts
    ]
    if not jsx_files:
        return ("na", [])
    issues: list[dict[str, str]] = []
    for jf in jsx_files:
        text = _read_small(jf)
        if not text:
            continue
        if _JSX_CJK_RE.search(text):
            rel = str(jf.relative_to(repo))
            issues.append(
                {
                    "rule": "frontend-i18n",
                    "priority": "P3",
                    "detail": f"{rel}: hardcoded CJK JSX text (route through i18n messages)",
                }
            )
            if len(issues) >= 3:
                break
    return ("warn" if issues else "pass", issues)


def _count_merged_stale_branches(repo: Path, default_branch: str) -> int:
    merged = _git(repo, "branch", "--merged", "HEAD")
    count = 0
    for line in merged.splitlines():
        name = line.strip().lstrip("* ").strip()
        if not name or name in (default_branch, "main", "master", "dev", "test", "DETACHED"):
            continue
        count += 1
    return count


def _audit_single_repo(repo: Path, allowed_registries: list[str]) -> dict[str, Any]:
    url = _git(repo, "remote", "get-url", "origin")
    remote_host = _remote_host(url)
    branch = _git(repo, "branch", "--show-current") or "DETACHED"
    head_sha = _git(repo, "rev-parse", "--short", "HEAD")
    head_subject = _git(repo, "log", "-1", "--format=%s")
    head_ts_raw = _git(repo, "log", "-1", "--format=%ct")
    head_ts = int(head_ts_raw) if head_ts_raw.isdigit() else 0
    latest_tag = _git(repo, "describe", "--tags", "--abbrev=0")
    c7_raw = _git(repo, "rev-list", "--count", "--since=7.days", "HEAD")
    commits_7d = int(c7_raw) if c7_raw.isdigit() else 0
    porcelain = _git(repo, "status", "--porcelain")
    dirty_count = len([ln for ln in porcelain.splitlines() if ln.strip()])
    wt_out = _git(repo, "worktree", "list", "--porcelain")
    worktrees = sum(1 for ln in wt_out.splitlines() if ln.startswith("worktree ")) or 1
    stale_branches = _count_merged_stale_branches(repo, branch)
    ci_platforms = _detect_ci(repo)
    rungent_ver, ejp_ver = _detect_versions(repo)

    files = _iter_repo_files(repo, max_files=200)
    findings: list[dict[str, str]] = []

    # Rule 1: CI coverage aligned with actual remote host.
    ci_status = "pass"
    if remote_host != "none":
        if "github.com" in remote_host and "github-actions" not in ci_platforms:
            ci_status = "fail"
            findings.append(
                {
                    "rule": "ci-coverage",
                    "priority": "P2",
                    "detail": "GitHub remote lacks .github/workflows/*.yml CI pipeline",
                }
            )
        elif "acahti" in remote_host and "acahti-pipelines" not in ci_platforms:
            ci_status = "fail"
            findings.append(
                {
                    "rule": "ci-coverage",
                    "priority": "P2",
                    "detail": "Acahti remote lacks .acahti/pipelines/*.yml CI pipeline",
                }
            )
        elif not ci_platforms:
            ci_status = "fail"
            findings.append(
                {
                    "rule": "ci-coverage",
                    "priority": "P2",
                    "detail": "No CI/CD workflow directory detected",
                }
            )

    # Rule 2: Dockerfile base image hygiene.
    docker_status, docker_issues = _check_dockerfiles(repo, files, allowed_registries)
    findings.extend(docker_issues)

    # Rule 3: FastAPI + Alembic migration policy.
    alembic_status, alembic_issues = _check_fastapi_alembic(repo, files)
    findings.extend(alembic_issues)

    # Rule 4: Frontend i18n hardcoded CJK check.
    i18n_status, i18n_issues = _check_frontend_i18n(repo, files)
    findings.extend(i18n_issues)

    # Rule 7: Branch / dirty checkout / stale worktree hygiene.
    branch_status = "pass"
    branch_notes: list[str] = []
    if dirty_count > 0:
        branch_notes.append(f"{dirty_count} uncommitted files")
    if worktrees > 1:
        branch_notes.append(f"{worktrees} worktrees")
    if stale_branches > 0:
        branch_notes.append(f"{stale_branches} merged stale branches")
    if branch_notes:
        branch_status = "warn"
        findings.append(
            {
                "rule": "branch-hygiene",
                "priority": "P3",
                "detail": "Checkout hygiene: " + ", ".join(branch_notes),
            }
        )

    return {
        "repo": repo.name,
        "path": str(repo),
        "remote_host": remote_host,
        "branch": branch,
        "head_sha": head_sha,
        "head_subject": head_subject[:180],
        "head_ts": head_ts,
        "latest_tag": latest_tag,
        "commits_7d": commits_7d,
        "dirty_count": dirty_count,
        "worktrees": worktrees,
        "stale_branches": stale_branches,
        "ci_platforms": ci_platforms,
        "rungent_version": rungent_ver,
        "ejp_version": ejp_ver,
        "rules": {
            "ci": ci_status,
            "docker": docker_status,
            "alembic": alembic_status,
            "i18n": i18n_status,
            "skew": "pass",
            "drift": "pass",
            "branch": branch_status,
        },
        "findings": findings,
    }


def _compute_health_score(rules: dict[str, str]) -> int:
    score = 100
    deduct = {
        "ci": 18,
        "docker": 10,
        "alembic": 18,
        "i18n": 6,
        "skew": 8,
        "drift": 12,
        "branch": 6,
    }
    for key, pen in deduct.items():
        st = rules.get(key)
        if st == "fail":
            score -= pen
        elif st == "warn":
            score -= max(4, pen // 2 if key not in ("branch", "i18n", "skew") else pen)
    return max(20, min(100, score))


def scan_fleet_policies(
    root: str | Path,
    manifest: dict[str, Any] | None = None,
    max_workers: int = 8,
) -> dict[str, Any]:
    """Scan all discovered repos with 7 Policy-as-Code rules and emit <=1 PR bundle per repo."""
    cfg = manifest or {}
    policy_cfg = cfg.get("policy") if isinstance(cfg.get("policy"), dict) else {}
    allowed_registries = [
        str(x).strip()
        for x in (policy_cfg.get("allowed_base_registries") or [])
        if str(x).strip()
    ]
    root_path = Path(root).expanduser().resolve()
    repo_paths = discover_git_repos(root_path, max_depth=2)
    if not repo_paths:
        return {
            "root": str(root_path),
            "repo_count": 0,
            "repos_with_ci": 0,
            "repos_dirty": 0,
            "repos": [],
            "bundles": [],
            "rule_summary": {},
        }

    workers = max(1, min(max_workers, len(repo_paths)))
    with concurrent.futures.ThreadPoolExecutor(max_workers=workers) as pool:
        audited = list(pool.map(lambda rp: _audit_single_repo(rp, allowed_registries), repo_paths))

    # Rule 5: Fleet-wide dependency version skew against newest version per tool.
    for tool, field in (("rungent", "rungent_version"), ("ejp", "ejp_version")):
        vers = [str(r[field]) for r in audited if r[field]]
        if len(set(vers)) > 1:
            newest = max(vers, key=_parse_semver_tuple)
            for r in audited:
                if r[field] and r[field] != newest:
                    r["rules"]["skew"] = "warn"
                    r["findings"].append(
                        {
                            "rule": "dependency-skew",
                            "priority": "P3",
                            "detail": f"{tool} {r[field]} lags fleet newest {newest}",
                        }
                    )

    # Rule 6: Upstream fork drift.
    for pair in cfg.get("upstream_pairs") or []:
        if not (isinstance(pair, dict) and pair.get("upstream") and pair.get("downstream")):
            continue
        drift = _check_upstream_pair(root_path, str(pair["upstream"]), str(pair["downstream"]))
        if drift.behind_by and drift.behind_by > 0:
            for r in audited:
                if r["repo"] == drift.downstream:
                    r["rules"]["drift"] = "warn"
                    r["findings"].append(
                        {
                            "rule": "upstream-drift",
                            "priority": "P2",
                            "detail": f"Behind {drift.upstream} by {drift.behind_by} commits",
                        }
                    )

    # Aggregate health scores, per-rule counts, and <=1 optimization bundle per repo.
    bundles: list[dict[str, Any]] = []
    rule_counts: dict[str, dict[str, int]] = {
        k: {"pass": 0, "warn": 0, "fail": 0, "na": 0}
        for k in ("ci", "docker", "alembic", "i18n", "skew", "drift", "branch")
    }
    for r in audited:
        r["health_score"] = _compute_health_score(r["rules"])
        for rule_k, status in r["rules"].items():
            rule_counts.setdefault(rule_k, {"pass": 0, "warn": 0, "fail": 0, "na": 0})
            rule_counts[rule_k][status] = rule_counts[rule_k].get(status, 0) + 1
        # Store compact snapshot metadata
        r["policy_summary"] = {
            "rules": r["rules"],
            "issues": r["findings"],
            "stale_branches": r["stale_branches"],
            "rungent_version": r["rungent_version"],
            "ejp_version": r["ejp_version"],
        }
        remote_findings = [f for f in r["findings"] if f.get("rule") != "branch-hygiene"]
        if remote_findings:
            top_prio = (
                "P1"
                if any(f["priority"] == "P1" for f in remote_findings)
                else ("P2" if any(f["priority"] == "P2" for f in remote_findings) else "P3")
            )
            detail_lines = [f"[{f['rule']}] {f['detail']}" for f in remote_findings[:6]]
            bundles.append(
                {
                    "dedup_key": f"opt:policy-bundle:{r['repo']}",
                    "category": "policy-bundle",
                    "priority": top_prio,
                    "level": "L2_GITOPS_PR",
                    "target": r["repo"],
                    "title": f"policy-bundle: {r['repo']} ({len(remote_findings)} checks)",
                    "detail": "; ".join(detail_lines),
                    "health_score": r["health_score"],
                    "issues": remote_findings,
                }
            )

    bundles.sort(key=lambda b: ({"P1": 0, "P2": 1, "P3": 2}.get(b["priority"], 3), b["health_score"]))
    return {
        "root": str(root_path),
        "repo_count": len(audited),
        "repos_with_ci": sum(1 for r in audited if r["ci_platforms"]),
        "repos_dirty": sum(1 for r in audited if r["dirty_count"] > 0),
        "repos": audited,
        "bundles": bundles,
        "rule_summary": rule_counts,
    }
