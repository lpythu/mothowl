"""Canonical 8-type taxonomy and generic target-to-repo/project routing for Mothowl (/motou/)."""

from typing import Any

TYPE_CATALOG: tuple[dict[str, Any], ...] = (
    {
        "type_key": "probe",
        "order": 1,
        "zh_name": "① 端点与集群探针",
        "en_name": "① Endpoint & K8s Probes",
        "categories": ("probe", "compute", "availability"),
        "default_level": "L2_GITOPS_PR",
        "zh_followup": "连续 2 次异常自动映射仓库并拉起 Benchyard Agent 排查提 PR",
        "en_followup": "After 2 hits, map target to repo and spin up Benchyard Agent",
        "zh_verify": "探针/K8s 指标转绿自动核销",
        "en_verify": "Auto-closes when probe/K8s check passes",
    },
    {
        "type_key": "log-fingerprint",
        "order": 2,
        "zh_name": "② 白盒错误日志指纹",
        "en_name": "② Log Error Fingerprints",
        "categories": ("log-fingerprint", "expired-noise"),
        "default_level": "L2_GITOPS_PR",
        "zh_followup": "过滤 2xx/WARN 噪音，持续 ERROR/FATAL 可拉起 Agent 排查修复",
        "en_followup": "Filters 2xx/WARN noise; sustained ERROR spins up Agent PR",
        "zh_verify": "指纹 20m 清零或 Agent 闭环",
        "en_verify": "Auto-closes after 20m absence or agent resolution",
    },
    {
        "type_key": "pipeline-failure",
        "order": 3,
        "zh_name": "③ 流水线故障自愈",
        "en_name": "③ CI Pipeline Healing",
        "categories": ("pipeline-failure",),
        "default_level": "L1_SAFE_HEAL",
        "zh_followup": "瞬断 L1 自动重跑 1 次；仍败拉起 Benchyard Agent 定位修复",
        "en_followup": "L1 auto-rerun once on flake; persistent fail spins up Agent",
        "zh_verify": "同分支最新流水线转绿",
        "en_verify": "Auto-closes on green pipeline run",
    },
    {
        "type_key": "canary-regression",
        "order": 4,
        "zh_name": "④ 发版金丝雀回测",
        "en_name": "④ Release Canaries",
        "categories": ("canary-regression",),
        "default_level": "L2_GITOPS_PR",
        "zh_followup": "Tag 后 5m 对比探针与本应用指纹；回归拉起 Agent 排查",
        "en_followup": "5m post-tag diff scoped to app; regression spins up Agent",
        "zh_verify": "复测 0 失败且无回归指纹",
        "en_verify": "Auto-closes when probes & app fps recover",
    },
    {
        "type_key": "tls-capacity",
        "order": 5,
        "zh_name": "⑤ 证书寿命与容量预警",
        "en_name": "⑤ TLS & Capacity Horizon",
        "categories": ("tls", "capacity"),
        "default_level": "L2_GITOPS_PR",
        "zh_followup": "<30d 证书映射托管仓，拉起 Agent 续期提 PR",
        "en_followup": "<30d cert maps to infra repo and spins up renewal Agent",
        "zh_verify": "证书续期至 >=30d 自动核销",
        "en_verify": "Auto-closes once TLS days >= threshold",
    },
    {
        "type_key": "log-volume",
        "order": 6,
        "zh_name": "⑥ 日志洪峰与成本治理",
        "en_name": "⑥ Log Volume & Cost",
        "categories": ("log-volume", "observability"),
        "default_level": "L2_GITOPS_PR",
        "zh_followup": "15m 超阈值应用映射代码仓，拉起 Agent 降采样提 PR",
        "en_followup": "Maps noisy app to repo and spins up sampling Agent PR",
        "zh_verify": "15m 日志量回落阈值内自动核销",
        "en_verify": "Auto-closes when 15m volume drops under cap",
    },
    {
        "type_key": "policy-bundle",
        "order": 7,
        "zh_name": "⑦ 仓群 7 规则工程治理",
        "en_name": "⑦ Fleet Policy Bundles",
        "categories": (
            "policy-bundle",
            "upstream-drift",
            "dependency-skew",
            "dockerfile-base",
            "fastapi-alembic",
            "frontend-i18n",
            "ci-coverage",
        ),
        "default_level": "L2_GITOPS_PR",
        "zh_followup": "排除纯本地项，按每日配额拉起 Agent 提交聚合 GitOps PR",
        "en_followup": "Excludes local-only checks; spins up bundled PR Agents",
        "zh_verify": "7 规则扫描全绿或 Agent 闭环",
        "en_verify": "Auto-closes when repo policy rules pass",
    },
    {
        "type_key": "governance-argos",
        "order": 8,
        "zh_name": "⑧ 效能度量与 Argos 回归",
        "en_name": "⑧ Metrics & Argos Suites",
        "categories": ("metric-breach", "argos-regression"),
        "default_level": "L1_SAFE_HEAL",
        "zh_followup": "度量越界记为巡检告警；Argos 失败可拉起 Agent 复现修复",
        "en_followup": "Tracks metric breaches and spins up Argos regression Agents",
        "zh_verify": "7d 度量恢复或最新 Argos 转绿",
        "en_verify": "Auto-closes on metric recovery or Argos pass",
    },
)

_CAT_TO_TYPE: dict[str, str] = {
    cat: str(entry["type_key"])
    for entry in TYPE_CATALOG
    for cat in entry["categories"]
}

_STRIP_SUFFIXES = (
    "-worker",
    "-api",
    "-ssh",
    "-dp",
    "-cloud",
    "-demo",
    "-health",
    "-status",
    "-public",
    "-sso",
    "-root",
    "-web",
    "-prod",
    "-test",
    "-console",
)


def category_to_type_key(category: str) -> str:
    """Map a task category string to its canonical 8-type taxonomy key."""
    return _CAT_TO_TYPE.get((category or "").strip().lower(), "probe")


def bug_environment(manifest: dict[str, Any]) -> str:
    """Derive Acahti bug environment (dev, test, or prod) from manifest.env."""
    env = str(manifest.get("env") or "test").strip().lower()
    if "prod" in env:
        return "prod"
    if "dev" in env:
        return "dev"
    return "test"


def resolve_target_route(
    target: str,
    category: str,
    manifest: dict[str, Any],
    known_repos: set[str] | None = None,
) -> dict[str, str]:
    """Resolve a runtime target (pod, probe, app, or metric) to owning Git repo and project."""
    raw_target = (target or "").strip()
    low_target = raw_target.lower()
    cat = (category or "").strip().lower()

    routing = manifest.get("routing") if isinstance(manifest.get("routing"), dict) else {}
    target_map = {
        str(k).strip().lower(): str(v).strip()
        for k, v in (routing.get("target_repo_map") or {}).items()
        if str(k).strip() and str(v).strip()
    }
    prefix_map = {
        str(k).strip().lower(): str(v).strip()
        for k, v in (routing.get("prefix_repo_map") or {}).items()
        if str(k).strip() and str(v).strip()
    }
    repo_proj_map = {
        str(k).strip().lower(): str(v).strip()
        for k, v in (routing.get("repo_project_map") or {}).items()
        if str(k).strip() and str(v).strip()
    }
    default_infra_repo = str(routing.get("default_infra_repo") or "").strip()
    by_cfg = manifest.get("benchyard") if isinstance(manifest.get("benchyard"), dict) else {}
    ac_cfg = manifest.get("acahti") if isinstance(manifest.get("acahti"), dict) else {}
    default_project = (
        str(by_cfg.get("acahti_project") or ac_cfg.get("project") or "platform").strip()
        or "platform"
    )

    known_list = known_repos or set()
    lower_to_actual = {r.lower(): r for r in known_list if r}

    repo = ""
    if low_target in target_map:
        repo = target_map[low_target]
    if not repo and prefix_map:
        matches = [p for p in prefix_map if low_target.startswith(p)]
        if matches:
            repo = prefix_map[max(matches, key=len)]
    if not repo and low_target in lower_to_actual:
        repo = lower_to_actual[low_target]
    if not repo and low_target:
        stem = low_target
        changed = True
        while changed and stem:
            changed = False
            for suf in _STRIP_SUFFIXES:
                if stem.endswith(suf) and len(stem) > len(suf):
                    stem = stem[: -len(suf)]
                    changed = True
                    if stem in target_map:
                        repo = target_map[stem]
                        changed = False
                        break
                    if stem in lower_to_actual:
                        repo = lower_to_actual[stem]
                        changed = False
                        break
                    break
    if not repo and cat in ("tls", "probe", "compute", "availability") and default_infra_repo:
        if not lower_to_actual or default_infra_repo.lower() in lower_to_actual:
            repo = lower_to_actual.get(default_infra_repo.lower(), default_infra_repo)
    if not repo and cat == "argos-regression" and "argos-pack" in lower_to_actual:
        repo = lower_to_actual["argos-pack"]

    project = repo_proj_map.get(repo.lower(), "") if repo else ""
    if not project:
        project = default_project

    return {
        "repo": repo,
        "project": project,
        "environment": bug_environment(manifest),
        "type_key": category_to_type_key(cat),
    }


def classify_followup_state(
    task: dict[str, Any],
    route: dict[str, str],
    *,
    auto_dispatch_l2: bool,
    allowlist_repos: list[str],
) -> str:
    """Return an explicit human-facing follow-up state for any task row."""
    st = str(task.get("runner_status") or "open").lower()
    if st == "done":
        return "verified"
    if st == "archived":
        return "verified" if (task.get("resolution") or {}).get("verified_by") else "muted"
    if st == "healing":
        return "l1_healing"
    if st in ("running", "queued"):
        return "active_session"
    if st == "blocked":
        return "blocked"
    if st == "idle" and (task.get("session_id") or task.get("acahti_item_id") is not None):
        return "awaiting_verify"

    cat = str(task.get("category") or "").lower()
    level = str(task.get("autonomy_level") or "").upper()
    if level == "L1_SAFE_HEAL":
        return "queued_for_governor"
    if level != "L2_GITOPS_PR" or not auto_dispatch_l2:
        return "manual_only"
    if cat in ("probe", "log-fingerprint") and int(task.get("hit_count") or 1) < 2:
        return "confirming_hit_1"
    repo = str(route.get("repo") or "").strip()
    if not repo:
        return "manual_only"
    allow_all = "*" in allowlist_repos
    allow_low = {r.lower() for r in allowlist_repos}
    if not allow_all and repo.lower() not in allow_low and str(task.get("target") or "").lower() not in allow_low:
        return "manual_only"
    return "queued_for_governor"
