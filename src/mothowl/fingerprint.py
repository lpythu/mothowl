"""Log secret redaction, normalization, and deterministic error fingerprinting."""

import hashlib
import re
from dataclasses import asdict, dataclass

_BEARER_RE = re.compile(r"(?i)(bearer\s+)[A-Za-z0-9._~+/=-]+")
_URL_AUTH_RE = re.compile(r"(https?://)([^/@\s]+)@")
_KV_SECRET_RE = re.compile(
    r"(?i)([\"']?[a-z0-9_.-]*(?:password|passwd|pwd|token|secret|api_?key|access_?key|authorization)[\"']?\s*[:=]\s*)"
    r"(\"[^\"]*\"|'[^']*'|[^,\s;}\]]+)"
)
_TS_ISO_RE = re.compile(
    r"\b\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}(?:[.,]\d+)?(?:Z|[+-]\d{2}:?\d{2})?\b"
)
_TS_SYSLOG_RE = re.compile(
    r"\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{1,2}\s+\d{2}:\d{2}:\d{2}\b"
)
_UUID_RE = re.compile(
    r"\b[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}\b"
)
_IPV4_PORT_RE = re.compile(r"\b\d{1,3}(?:\.\d{1,3}){3}(?::\d{1,5})?\b")
_IPV6_RE = re.compile(r"\b(?:[0-9a-fA-F]{0,4}:){2,7}[0-9a-fA-F]{0,4}\b")
_HEX_RE = re.compile(r"\b(?:0x)?[0-9a-fA-F]{8,64}\b")
_POD_SUFFIX_RE = re.compile(r"\b([a-z0-9-]+)-[0-9a-f]{8,10}-[a-z0-9]{5}\b")
_NUM_RE = re.compile(r"\b\d+\b")
_WS_RE = re.compile(r"\s+")

_HTTP_OK_ACCESS_RE = re.compile(
    r'"(?:GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)\s+[^"]+"\s+[123]\d\d\b'
)
_HTTP_NORM_ERR_QUERY_RE = re.compile(
    r'"(?:GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)\s+[^"]*status=error[^"]*HTTP/<num>\.<num>"\s+<num>',
    re.IGNORECASE,
)
_STRUCT_ERR_RE = re.compile(
    r"(?:\|\s*(?:FATAL|PANIC|CRITICAL|ERROR|ERR)\s*\||\[(?:FATAL|PANIC|CRITICAL|ERROR|ERR)\])",
    re.IGNORECASE,
)
_PIPE_LEVEL_RE = re.compile(
    r"\|\s*(FATAL|PANIC|CRITICAL|ERROR|ERR|WARNING|WARN|INFO|DEBUG)\s*\|",
    re.IGNORECASE,
)
_KV_LEVEL_RE = re.compile(
    r"\blevel=[\"']?(fatal|panic|critical|error|err|warning|warn|info|debug)\b",
    re.IGNORECASE,
)
_BRACKET_LEVEL_RE = re.compile(
    r"\[(FATAL|PANIC|CRITICAL|ERROR|ERR|WARNING|WARN|INFO|DEBUG)\]",
    re.IGNORECASE,
)
_TS_LEVEL_RE = re.compile(
    r"^(?:<ts>|[\d./:T -]{8,32})\s+(FATAL|PANIC|CRITICAL|ERROR|ERR|WARNING|WARN|INFO|DEBUG)\b"
)
_SSH_BENIGN_EOF_RE = re.compile(
    r"Session failed error=(?:early eof|Disconnected|Connection reset by peer)",
    re.IGNORECASE,
)
_QUERY_STR_RE = re.compile(r"\?[^\s\"']+")

_SEVERITY_RANK: dict[str, int] = {
    "fatal": 4,
    "panic": 4,
    "critical": 4,
    "error": 3,
    "err": 3,
    "warn": 2,
    "warning": 2,
    "info": 1,
    "debug": 0,
}


@dataclass(frozen=True)
class LogCluster:
    fingerprint: str
    app: str
    signature: str
    count: int
    level: str
    first_seen: str
    last_seen: str
    sample_redacted: str

    def to_dict(self) -> dict[str, str | int]:
        return asdict(self)


def redact_secrets(text: str) -> str:
    """Redact credentials, tokens, URL userinfo, and secret key-value fields."""
    redacted = _URL_AUTH_RE.sub(r"\1[redacted]@", text)
    redacted = _BEARER_RE.sub(r"\1[redacted]", redacted)
    redacted = _KV_SECRET_RE.sub(r"\1[redacted]", redacted)
    return redacted


def normalize_log_line(line: str) -> str:
    """Collapse timestamps, UUIDs, IPs, pod suffixes, hex digests, and numbers."""
    text = redact_secrets(line)
    text = _TS_ISO_RE.sub("<ts>", text)
    text = _TS_SYSLOG_RE.sub("<ts>", text)
    text = _UUID_RE.sub("<uuid>", text)
    text = _POD_SUFFIX_RE.sub(r"\1-<pod>", text)
    text = _IPV4_PORT_RE.sub("<ip>", text)
    text = _IPV6_RE.sub("<ip>", text)
    text = _HEX_RE.sub("<hex>", text)
    text = _NUM_RE.sub("<num>", text)
    text = _WS_RE.sub(" ", text).strip()
    if len(text) > 280:
        return text[:280]
    return text


def is_benign_log_noise(line: str) -> bool:
    """Return True for non-error access logs, bare traceback headers, and SSH probe disconnects."""
    stripped = (line or "").strip()
    if not stripped:
        return False
    if stripped == "Traceback (most recent call last):":
        return True
    if _SSH_BENIGN_EOF_RE.search(stripped):
        return True
    if _HTTP_OK_ACCESS_RE.search(stripped) and not _STRUCT_ERR_RE.search(stripped):
        return True
    if _HTTP_NORM_ERR_QUERY_RE.search(stripped) and not _STRUCT_ERR_RE.search(stripped):
        return True
    return False


def _norm_level_token(raw: str) -> str:
    low = raw.strip().lower()
    if low == "warn":
        return "warning"
    if low == "err":
        return "error"
    return low


def structured_level_if_present(line: str) -> str | None:
    """Return normalized level only when a structured severity header is explicitly present."""
    for pat, target in (
        (_PIPE_LEVEL_RE, line),
        (_KV_LEVEL_RE, line),
        (_BRACKET_LEVEL_RE, line[:80]),
        (_TS_LEVEL_RE, line),
    ):
        m = pat.search(target)
        if m:
            return _norm_level_token(m.group(1))
    return None


def infer_level(line: str, explicit: str = "") -> str:
    """Normalize log severity from explicit metadata or structured headers before substring scan."""
    candidate = explicit.strip().lower()
    if candidate in _SEVERITY_RANK:
        return _norm_level_token(candidate)
    struct = structured_level_if_present(line)
    if struct is not None:
        return struct
    scrubbed = _QUERY_STR_RE.sub("", line).lower()
    for token in ("panic", "fatal", "critical", "error", "traceback", "exception", "warning", "warn"):
        if token in scrubbed:
            if token in ("traceback", "exception"):
                return "error"
            if token == "warn":
                return "warning"
            return token
    return "info"


def fingerprint_id(app: str, normalized: str) -> str:
    """Compute a deterministic 12-hex-character SHA-256 signature id."""
    digest = hashlib.sha256(f"{app}|{normalized}".encode("utf-8")).hexdigest()
    return digest[:12]


def cluster_logs(records: list[dict[str, str]]) -> list[LogCluster]:
    """Group raw log records into deduplicated, redacted clusters."""
    buckets: dict[str, dict[str, str | int]] = {}
    for rec in records:
        app = str(rec.get("app") or "unknown").strip() or "unknown"
        raw_line = str(rec.get("line") or rec.get("content") or "").strip()
        if not raw_line or is_benign_log_noise(raw_line):
            continue
        ts = str(rec.get("timestamp") or "").strip()
        level = infer_level(raw_line, str(rec.get("level") or ""))
        norm = normalize_log_line(raw_line)
        fp = fingerprint_id(app, norm)
        sample = redact_secrets(raw_line)[:360]
        existing = buckets.get(fp)
        if existing is None:
            buckets[fp] = {
                "fingerprint": fp,
                "app": app,
                "signature": norm,
                "count": 1,
                "level": level,
                "first_seen": ts,
                "last_seen": ts,
                "sample_redacted": sample,
            }
        else:
            existing["count"] = int(existing["count"]) + 1
            cur_lvl = str(existing["level"])
            if _SEVERITY_RANK.get(level, 1) > _SEVERITY_RANK.get(cur_lvl, 1):
                existing["level"] = level
            if ts:
                first_ts = str(existing["first_seen"])
                last_ts = str(existing["last_seen"])
                if not first_ts or ts < first_ts:
                    existing["first_seen"] = ts
                if not last_ts or ts > last_ts:
                    existing["last_seen"] = ts

    clusters = [
        LogCluster(
            fingerprint=str(b["fingerprint"]),
            app=str(b["app"]),
            signature=str(b["signature"]),
            count=int(b["count"]),
            level=str(b["level"]),
            first_seen=str(b["first_seen"]),
            last_seen=str(b["last_seen"]),
            sample_redacted=str(b["sample_redacted"]),
        )
        for b in buckets.values()
    ]
    clusters.sort(
        key=lambda c: (-_SEVERITY_RANK.get(c.level, 1), -c.count, c.app, c.fingerprint)
    )
    return clusters
