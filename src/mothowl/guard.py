"""L0-L3 autonomy safety guard, HMAC webhook verifier, and cooldown deduplicator."""

import enum
import hashlib
import hmac
import json
import time
from dataclasses import asdict, dataclass
from pathlib import Path


class AutonomyLevel(enum.StrEnum):
    L0_OBSERVE = "L0_OBSERVE"
    L1_SAFE_HEAL = "L1_SAFE_HEAL"
    L2_GITOPS_PR = "L2_GITOPS_PR"
    L3_HUMAN_APPROVAL = "L3_HUMAN_APPROVAL"
    BLOCKED = "BLOCKED"


@dataclass(frozen=True)
class ActionDecision:
    action: str
    level: AutonomyLevel
    allowed_unattended: bool
    requires_approval: bool
    reason: str

    def to_dict(self) -> dict[str, str | bool]:
        data = asdict(self)
        data["level"] = self.level.value
        return data


_BLOCKED_TOKENS = (
    "raw_sql_write",
    "direct_db_mutate",
    "ssh_manual_deploy",
    "force_push_main",
    "delete_secret",
    "disable_tls",
)
_L3_TOKENS = (
    "prod_tag",
    "prod_deploy",
    "channel_weight_change",
    "quota_change",
    "disk_prune",
    "gateway_restart",
    "instance_upgrade",
    "delete_resource",
)
_L2_TOKENS = (
    "open_pr",
    "gitops_pr",
    "bump_dependency",
    "upstream_sync_pr",
    "update_noise_baseline",
    "helm_tag_pr",
)
_L1_TOKENS = (
    "rerun_flaky_ci",
    "preload_image_cache",
    "prune_merged_worktree",
    "post_triage_comment",
    "stream_argos_report",
)


def classify_action(action: str) -> ActionDecision:
    """Classify an operations action into L0-L3 autonomy or hard BLOCKED."""
    norm = action.strip().lower().replace("-", "_")
    if any(tok in norm for tok in _BLOCKED_TOKENS):
        return ActionDecision(
            action=action,
            level=AutonomyLevel.BLOCKED,
            allowed_unattended=False,
            requires_approval=False,
            reason="Forbidden by GitOps and production-data safety invariants.",
        )
    if any(tok in norm for tok in _L3_TOKENS):
        return ActionDecision(
            action=action,
            level=AutonomyLevel.L3_HUMAN_APPROVAL,
            allowed_unattended=False,
            requires_approval=True,
            reason="Production state change requires explicit human approval card.",
        )
    if any(tok in norm for tok in _L2_TOKENS):
        return ActionDecision(
            action=action,
            level=AutonomyLevel.L2_GITOPS_PR,
            allowed_unattended=True,
            requires_approval=True,
            reason="Agent may prepare branch/PR in isolated worktree; human merges after CI.",
        )
    if any(tok in norm for tok in _L1_TOKENS):
        return ActionDecision(
            action=action,
            level=AutonomyLevel.L1_SAFE_HEAL,
            allowed_unattended=True,
            requires_approval=False,
            reason="Idempotent allowlisted recovery permitted with post-action notification.",
        )
    if norm.startswith(("read_", "query_", "probe_", "inspect_", "list_", "get_", "drilldown_")):
        return ActionDecision(
            action=action,
            level=AutonomyLevel.L0_OBSERVE,
            allowed_unattended=True,
            requires_approval=False,
            reason="Read-only observation permitted unattended.",
        )
    return ActionDecision(
        action=action,
        level=AutonomyLevel.L3_HUMAN_APPROVAL,
        allowed_unattended=False,
        requires_approval=True,
        reason="Unclassified action defaults to human approval (fail-closed).",
    )


def sign_webhook_payload(body: bytes, secret: str) -> str:
    """Compute sha256=<hex> HMAC compatible with signed alert webhooks."""
    digest = hmac.new(secret.encode("utf-8"), body, hashlib.sha256).hexdigest()
    return f"sha256={digest}"


def verify_hmac_webhook(body: bytes, signature_header: str, secret: str) -> bool:
    """Constant-time verification of X-Acahti-Signature / sha256=<hex> headers."""
    if not secret or not signature_header:
        return False
    expected = sign_webhook_payload(body, secret)
    return hmac.compare_digest(expected, signature_header.strip())


class TriggerDeduplicator:
    """Cooldown tracker preventing alert storms from spawning duplicate sessions."""

    def __init__(self, state_path: str | Path, cooldown_s: int = 1800) -> None:
        self.state_path = Path(state_path).expanduser()
        self.cooldown_s = max(0, int(cooldown_s))

    def _load(self) -> dict[str, float]:
        if not self.state_path.exists():
            return {}
        try:
            raw = json.loads(self.state_path.read_text(encoding="utf-8"))
        except Exception:
            return {}
        if not isinstance(raw, dict):
            return {}
        out: dict[str, float] = {}
        for k, v in raw.items():
            try:
                out[str(k)] = float(v)
            except (TypeError, ValueError):
                continue
        return out

    def _save(self, data: dict[str, float]) -> None:
        self.state_path.parent.mkdir(parents=True, exist_ok=True)
        self.state_path.write_text(json.dumps(data, sort_keys=True), encoding="utf-8")

    def should_fire(self, dedup_key: str, now_ts: float | None = None) -> bool:
        """Return True and record timestamp if key is outside cooldown window."""
        now = float(now_ts if now_ts is not None else time.time())
        state = self._load()
        # Prune entries older than 7 days to keep state compact.
        cutoff = now - 604800.0
        state = {k: v for k, v in state.items() if v >= cutoff}
        last = state.get(dedup_key)
        if last is not None and (now - last) < self.cooldown_s:
            return False
        state[dedup_key] = now
        self._save(state)
        return True
