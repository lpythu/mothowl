"""Version-controlled log noise baseline with mandatory ticket and expiry locks."""

import datetime
import re
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Any

from mothowl.config import load_config
from mothowl.fingerprint import LogCluster


@dataclass(frozen=True)
class NoiseRule:
    app: str
    ticket: str
    expires: datetime.date
    max_count: int
    reason: str
    fingerprint: str | None = None
    pattern: str | None = None

    def matches(self, cluster: LogCluster) -> bool:
        if self.app != "*" and self.app != cluster.app:
            return False
        if self.fingerprint and self.fingerprint == cluster.fingerprint:
            return True
        if self.pattern:
            return re.search(self.pattern, cluster.signature, re.IGNORECASE) is not None
        return False


@dataclass(frozen=True)
class NoiseEvaluation:
    unexpected: list[LogCluster]
    expired: list[dict[str, Any]]
    suppressed: list[dict[str, Any]]

    def to_dict(self) -> dict[str, Any]:
        return {
            "unexpected": [c.to_dict() for c in self.unexpected],
            "expired": self.expired,
            "suppressed": self.suppressed,
        }


def parse_noise_rules(data: dict[str, Any]) -> list[NoiseRule]:
    """Validate and parse noise baseline rules; every rule requires ticket and expires."""
    raw_entries = data.get("entries", [])
    if raw_entries is None:
        return []
    if not isinstance(raw_entries, list):
        raise ValueError("noise baseline 'entries' must be a list")
    rules: list[NoiseRule] = []
    for idx, item in enumerate(raw_entries):
        if not isinstance(item, dict):
            raise ValueError(f"noise rule #{idx} must be a mapping")
        ticket = str(item.get("ticket") or "").strip()
        expires_raw = str(item.get("expires") or "").strip()
        if not ticket:
            raise ValueError(f"noise rule #{idx} is missing required 'ticket'")
        if not expires_raw:
            raise ValueError(f"noise rule #{idx} is missing required 'expires' (YYYY-MM-DD)")
        try:
            expires = datetime.date.fromisoformat(expires_raw)
        except ValueError as exc:
            raise ValueError(
                f"noise rule #{idx} has invalid 'expires' date '{expires_raw}'"
            ) from exc
        fp = str(item.get("fingerprint") or "").strip() or None
        pattern = str(item.get("pattern") or "").strip() or None
        if not fp and not pattern:
            raise ValueError(f"noise rule #{idx} must specify 'fingerprint' or 'pattern'")
        if pattern:
            re.compile(pattern)
        app = str(item.get("app") or "*").strip() or "*"
        max_count = int(item.get("max_count", 100))
        if max_count < 0:
            raise ValueError(f"noise rule #{idx} 'max_count' must be >= 0")
        reason = str(item.get("reason") or "").strip()
        rules.append(
            NoiseRule(
                app=app,
                ticket=ticket,
                expires=expires,
                max_count=max_count,
                reason=reason,
                fingerprint=fp,
                pattern=pattern,
            )
        )
    return rules


def load_noise_rules(path: str | Path | None) -> list[NoiseRule]:
    """Load noise rules from path, returning an empty list when path is None."""
    if path is None:
        return []
    file_path = Path(path).expanduser()
    if not file_path.exists():
        raise FileNotFoundError(f"noise baseline not found: {file_path}")
    return parse_noise_rules(load_config(file_path))


def evaluate_clusters(
    clusters: list[LogCluster],
    rules: list[NoiseRule],
    today: datetime.date | None = None,
) -> NoiseEvaluation:
    """Classify log clusters into unexpected, expired-suppression, and suppressed."""
    ref_day = today or datetime.date.today()
    unexpected: list[LogCluster] = []
    expired: list[dict[str, Any]] = []
    suppressed: list[dict[str, Any]] = []
    for cluster in clusters:
        matched: NoiseRule | None = None
        for rule in rules:
            if rule.matches(cluster):
                matched = rule
                break
        if matched is None:
            unexpected.append(cluster)
            continue
        if ref_day > matched.expires:
            expired.append(
                {
                    "cluster": cluster.to_dict(),
                    "ticket": matched.ticket,
                    "expires": matched.expires.isoformat(),
                    "reason": matched.reason,
                }
            )
            continue
        if cluster.count > matched.max_count:
            unexpected.append(cluster)
            continue
        suppressed.append(
            {
                "cluster": cluster.to_dict(),
                "ticket": matched.ticket,
                "expires": matched.expires.isoformat(),
                "max_count": matched.max_count,
                "reason": matched.reason,
            }
        )
    return NoiseEvaluation(unexpected=unexpected, expired=expired, suppressed=suppressed)


def rules_to_dicts(rules: list[NoiseRule]) -> list[dict[str, Any]]:
    """Serialize rules for reporting."""
    out: list[dict[str, Any]] = []
    for rule in rules:
        row = asdict(rule)
        row["expires"] = rule.expires.isoformat()
        out.append(row)
    return out
