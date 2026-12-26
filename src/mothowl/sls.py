"""Zero-dependency Aliyun SLS REST client for white-box log SQL aggregation."""

import base64
import datetime
import hashlib
import hmac
import json
import os
import time
import urllib.parse
import urllib.request
from dataclasses import asdict, dataclass
from typing import Any

from mothowl.fingerprint import LogCluster, cluster_logs, redact_secrets


@dataclass(frozen=True)
class AppVolume:
    app: str
    count: int

    def to_dict(self) -> dict[str, str | int]:
        return asdict(self)


def sign_sls_request(
    secret_key: str,
    method: str,
    date_header: str,
    canonical_resource: str,
    api_version: str = "0.6.0",
    signature_method: str = "hmac-sha1",
) -> str:
    """Compute Aliyun SLS LOG v0.6.0 HMAC-SHA1 signature."""
    headers_block = (
        f"x-log-apiversion:{api_version}\nx-log-signaturemethod:{signature_method}"
    )
    string_to_sign = f"{method}\n\n\n{date_header}\n{headers_block}\n{canonical_resource}"
    digest = hmac.new(
        secret_key.encode("utf-8"), string_to_sign.encode("utf-8"), hashlib.sha1
    ).digest()
    return base64.b64encode(digest).decode("ascii")


class AliyunSLSClient:
    """Minimal REST client for Aliyun SLS logstore SQL queries."""

    def __init__(
        self,
        project: str,
        logstore: str,
        endpoint: str,
        access_key_id: str,
        access_key_secret: str,
        base_url: str | None = None,
        timeout_s: float = 12.0,
        has_app_tag: bool = True,
        label: str = "",
    ) -> None:
        self.project = project
        self.logstore = logstore
        self.endpoint = endpoint
        self.access_key_id = access_key_id
        self.access_key_secret = access_key_secret
        self.base_url = (base_url or f"https://{project}.{endpoint}").rstrip("/")
        self.timeout_s = timeout_s
        self.has_app_tag = has_app_tag
        self.label = label.strip() or f"{project}/{logstore}"

    @classmethod
    def from_env(
        cls,
        cfg: dict[str, Any],
    ) -> "AliyunSLSClient | None":
        """Build a client from manifest config, returning None if env keys are absent."""
        ak_env = str(cfg.get("access_key_id_env") or "ALIBABA_CLOUD_ACCESS_KEY_ID")
        sk_env = str(cfg.get("access_key_secret_env") or "ALIBABA_CLOUD_ACCESS_KEY_SECRET")
        ak = os.environ.get(ak_env, "").strip()
        sk = os.environ.get(sk_env, "").strip()
        project = str(cfg.get("project") or "").strip()
        logstore = str(cfg.get("logstore") or "stdout").strip()
        endpoint = str(cfg.get("endpoint") or "").strip()
        if not (ak and sk and project and endpoint):
            return None
        return cls(
            project=project,
            logstore=logstore,
            endpoint=endpoint,
            access_key_id=ak,
            access_key_secret=sk,
            base_url=str(cfg.get("base_url") or "").strip() or None,
            has_app_tag=bool(cfg.get("has_app_tag", True)),
            label=str(cfg.get("label") or "").strip(),
        )

    @classmethod
    def extra_clients_from_env(cls, cfg: dict[str, Any]) -> list["AliyunSLSClient"]:
        """Build clients for optional secondary SLS logstores (e.g. non-ACK app logs)."""
        extras = cfg.get("extra_logstores") or []
        if not isinstance(extras, list):
            return []
        default_endpoint = str(cfg.get("endpoint") or "").strip()
        default_ak_env = str(cfg.get("access_key_id_env") or "ALIBABA_CLOUD_ACCESS_KEY_ID")
        default_sk_env = str(cfg.get("access_key_secret_env") or "ALIBABA_CLOUD_ACCESS_KEY_SECRET")
        clients: list[AliyunSLSClient] = []
        for item in extras:
            if not isinstance(item, dict):
                continue
            merged = {
                "project": item.get("project"),
                "logstore": item.get("logstore") or "stdout",
                "endpoint": item.get("endpoint") or default_endpoint,
                "access_key_id_env": item.get("access_key_id_env") or default_ak_env,
                "access_key_secret_env": item.get("access_key_secret_env") or default_sk_env,
                "base_url": item.get("base_url") or "",
                "has_app_tag": bool(item.get("has_app_tag", False)),
                "label": item.get("label") or f"{item.get('project')}/{item.get('logstore')}",
            }
            cli = cls.from_env(merged)
            if cli is not None:
                clients.append(cli)
        return clients

    def query(
        self,
        sql: str,
        from_ts: int,
        to_ts: int,
        line: int = 100,
        offset: int = 0,
    ) -> list[dict[str, Any]]:
        """Execute a GET /logstores/{name} query and return decoded JSON rows."""
        params = {
            "type": "log",
            "from": str(int(from_ts)),
            "to": str(int(to_ts)),
            "query": sql,
            "line": str(int(line)),
            "offset": str(int(offset)),
        }
        sorted_items = sorted(params.items())
        encoded_qs = "&".join(
            f"{k}={urllib.parse.quote(v, safe='')}" for k, v in sorted_items
        )
        canonical_res = f"/logstores/{self.logstore}?" + "&".join(
            f"{k}={v}" for k, v in sorted_items
        )
        date_str = datetime.datetime.now(datetime.timezone.utc).strftime(
            "%a, %d %b %Y %H:%M:%S GMT"
        )
        sig = sign_sls_request(
            secret_key=self.access_key_secret,
            method="GET",
            date_header=date_str,
            canonical_resource=canonical_res,
        )
        url = f"{self.base_url}/logstores/{self.logstore}?{encoded_qs}"
        req = urllib.request.Request(
            url,
            headers={
                "Date": date_str,
                "x-log-apiversion": "0.6.0",
                "x-log-signaturemethod": "hmac-sha1",
                "Authorization": f"LOG {self.access_key_id}:{sig}",
                "User-Agent": "mothowl-sls/0.1",
            },
        )
        with urllib.request.urlopen(req, timeout=self.timeout_s) as resp:
            payload = json.loads(resp.read().decode("utf-8", errors="replace"))
        if isinstance(payload, list):
            return [row for row in payload if isinstance(row, dict)]
        return []

    def query_app_volumes(
        self, window_s: int = 900, limit: int = 50, now_ts: int | None = None
    ) -> list[AppVolume]:
        """Aggregate log volume per application tag inside the given window."""
        end = int(now_ts if now_ts is not None else time.time())
        start = end - max(60, int(window_s))
        if not self.has_app_tag:
            rows = self.query("* | select count(*) as cnt", start, end, line=1)
            cnt = 0
            if rows:
                try:
                    cnt = int(float(rows[0].get("cnt", 0)))
                except (TypeError, ValueError):
                    cnt = 0
            return [AppVolume(app=self.label, count=cnt)]
        sql = (
            f'* | select "__tag__:app" as app, count(*) as cnt '
            f"group by app order by cnt desc limit {int(limit)}"
        )
        rows = self.query(sql, start, end, line=limit)
        volumes: list[AppVolume] = []
        for row in rows:
            app = str(row.get("app") or "").strip() or "untagged"
            try:
                cnt = int(float(row.get("cnt", 0)))
            except (TypeError, ValueError):
                cnt = 0
            volumes.append(AppVolume(app=app, count=cnt))
        return volumes

    def query_error_clusters(
        self,
        window_s: int = 900,
        limit: int = 500,
        now_ts: int | None = None,
        extra_query: str = "",
    ) -> list[LogCluster]:
        """Fetch redacted error/panic/5xx lines and fold into deduplicated clusters."""
        end = int(now_ts if now_ts is not None else time.time())
        start = end - max(60, int(window_s))
        base_filter = (
            extra_query.strip()
            or '(error or panic or traceback or fatal or "502 Bad Gateway" or "503 Service" or "504 Gateway" or "Internal Server Error")'
        )
        if self.has_app_tag:
            sql = (
                f'{base_filter} | select "__tag__:app" as app, '
                f'"__tag__:_pod_name_" as pod, __time__ as ts, content limit {int(limit)}'
            )
        else:
            sql = base_filter
        rows = self.query(sql, start, end, line=limit)
        records: list[dict[str, str]] = []
        for row in rows:
            content = str(row.get("content") or row.get("message") or row.get("msg") or "").strip()
            if not content:
                content = json.dumps(
                    {
                        k: v
                        for k, v in row.items()
                        if not k.startswith("__") and k not in ("app", "pod", "ts")
                    },
                    ensure_ascii=False,
                )
            ts_raw = row.get("ts") or row.get("__time__") or ""
            ts_iso = ""
            if str(ts_raw).isdigit():
                ts_iso = datetime.datetime.fromtimestamp(
                    int(ts_raw), tz=datetime.timezone.utc
                ).isoformat()
            elif ts_raw:
                ts_iso = str(ts_raw)
            app_name = str(row.get("app") or "").strip() if self.has_app_tag else self.label
            records.append(
                {
                    "app": app_name or (self.label if not self.has_app_tag else "untagged"),
                    "line": content,
                    "timestamp": ts_iso,
                }
            )
        return cluster_logs(records)

    def drilldown_context(
        self,
        app: str,
        around_ts: int,
        span_s: int = 120,
        limit: int = 120,
    ) -> list[dict[str, str]]:
        """Fetch redacted log lines for one app within ±span_s around a timestamp."""
        safe_app = "".join(ch for ch in app if ch.isalnum() or ch in ("-", "_", "."))
        start = int(around_ts) - max(10, int(span_s))
        end = int(around_ts) + max(10, int(span_s))
        sql = f'__tag__:app: "{safe_app}"'
        rows = self.query(sql, start, end, line=limit)
        lines: list[dict[str, str]] = []
        for row in rows:
            raw_content = str(row.get("content") or "").strip()
            if not raw_content:
                raw_content = json.dumps(
                    {k: v for k, v in row.items() if not k.startswith("__")},
                    ensure_ascii=False,
                )
            lines.append(
                {
                    "timestamp": str(row.get("__time__") or ""),
                    "pod": str(row.get("__tag__:_pod_name_") or ""),
                    "line": redact_secrets(raw_content)[:400],
                }
            )
        return lines
