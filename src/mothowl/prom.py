"""Zero-dependency Prometheus HTTP API client for Kubernetes cluster health checks."""

import base64
import json
import os
import time
import urllib.error
import urllib.parse
import urllib.request
from dataclasses import asdict, dataclass
from typing import Any


@dataclass(frozen=True)
class PromCheckResult:
    check_id: str
    title: str
    group: str
    ok: bool
    summary: str
    error: str
    elapsed_s: float
    metrics: dict[str, Any]
    skipped: bool = False

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)


class PrometheusClient:
    """Minimal REST client for Prometheus-compatible /api/v1/query endpoints."""

    def __init__(
        self,
        base_url: str,
        *,
        auth_mode: str = "basic",
        username: str = "",
        password: str = "",
        bearer_token: str = "",
        timeout_s: float = 12.0,
    ) -> None:
        self.base_url = base_url.strip().rstrip("/")
        self.auth_mode = auth_mode.strip().lower() or "basic"
        self.username = username
        self.password = password
        self.bearer_token = bearer_token
        self.timeout_s = timeout_s

    @classmethod
    def from_env(cls, cfg: dict[str, Any]) -> "PrometheusClient | None":
        """Build a client from manifest config, returning None if URL or credentials are absent."""
        if not cfg.get("enabled", True):
            return None
        url = str(cfg.get("url") or "").strip()
        if not url:
            return None
        mode = str(cfg.get("auth_mode") or "basic").strip().lower()
        if mode == "bearer":
            tok_env = str(cfg.get("token_env") or "PROMETHEUS_TOKEN").strip()
            tok = os.environ.get(tok_env, "").strip()
            if not tok:
                return None
            return cls(url, auth_mode="bearer", bearer_token=tok)
        if mode == "none":
            return cls(url, auth_mode="none")
        user_env = str(cfg.get("username_env") or "ALIBABA_CLOUD_ACCESS_KEY_ID").strip()
        pass_env = str(cfg.get("password_env") or "ALIBABA_CLOUD_ACCESS_KEY_SECRET").strip()
        user = os.environ.get(user_env, "").strip()
        pwd = os.environ.get(pass_env, "").strip()
        if not (user and pwd):
            return None
        return cls(url, auth_mode="basic", username=user, password=pwd)

    def query(self, promql: str) -> list[dict[str, Any]]:
        """Execute an instant PromQL query and return the data.result list."""
        qs = urllib.parse.urlencode({"query": promql})
        req_url = f"{self.base_url}/api/v1/query?{qs}"
        headers = {"User-Agent": "mothowl-prom/0.7", "Accept": "application/json"}
        if self.auth_mode == "basic":
            raw_creds = f"{self.username}:{self.password}".encode("utf-8")
            headers["Authorization"] = "Basic " + base64.b64encode(raw_creds).decode("ascii")
        elif self.auth_mode == "bearer" and self.bearer_token:
            headers["Authorization"] = f"Bearer {self.bearer_token}"
        req = urllib.request.Request(req_url, headers=headers)
        with urllib.request.urlopen(req, timeout=self.timeout_s) as resp:
            payload = json.loads(resp.read(4 << 20).decode("utf-8", errors="replace"))
        if not isinstance(payload, dict) or payload.get("status") != "success":
            err = payload.get("error") if isinstance(payload, dict) else "invalid response"
            raise RuntimeError(f"Prometheus query failed: {err}")
        data = payload.get("data") or {}
        result = data.get("result") or []
        return [item for item in result if isinstance(item, dict)]


def _metric_float(sample: dict[str, Any]) -> float:
    val = sample.get("value")
    if isinstance(val, list) and len(val) >= 2:
        try:
            return float(val[1])
        except (TypeError, ValueError):
            return 0.0
    return 0.0


def _ns_selector(namespaces: list[str]) -> str:
    cleaned = [ns.strip() for ns in namespaces if ns.strip()]
    if not cleaned:
        return ""
    joined = "|".join(cleaned)
    return f'namespace=~"{joined}"'


def run_prometheus_checks(
    cfg: dict[str, Any],
    *,
    client: PrometheusClient | None = None,
) -> list[PromCheckResult]:
    """Run 4 core Kubernetes health checks against a Prometheus MetricStore."""
    if not cfg.get("enabled", True):
        return []
    instance = str(cfg.get("instance") or "").strip()
    prom = client or PrometheusClient.from_env(cfg)
    if prom is None:
        return [
            PromCheckResult(
                check_id="mothowl:k8s-prometheus",
                title="Kubernetes Prometheus health checks",
                group="k8s",
                ok=True,
                summary="Prometheus URL or credentials env vars not set",
                error="",
                elapsed_s=0.0,
                metrics={"instance": instance},
                skipped=True,
            )
        ]

    raw_ns = cfg.get("namespaces") or []
    namespaces = [str(x).strip() for x in raw_ns if str(x).strip()] if isinstance(raw_ns, list) else []
    ns_sel = _ns_selector(namespaces)
    ns_brace = f"{{{ns_sel}}}" if ns_sel else ""
    restart_window = str(cfg.get("restart_window") or "15m").strip()
    restart_threshold = float(cfg.get("restarts_threshold", 3))

    results: list[PromCheckResult] = []

    # 1. Node Readiness
    st = time.monotonic()
    try:
        series = prom.query('kube_node_status_condition{condition="Ready",status="true"}')
        total = len(series)
        not_ready = [
            str((s.get("metric") or {}).get("node") or "unknown")
            for s in series
            if _metric_float(s) < 1.0
        ]
        ready = total - len(not_ready)
        ok = total > 0 and len(not_ready) == 0
        err = (
            "no kube_node_status_condition series returned"
            if total == 0
            else (f"not ready nodes: {', '.join(not_ready[:8])}" if not_ready else "")
        )
        results.append(
            PromCheckResult(
                check_id="mothowl:k8s-nodes-ready",
                title="K8s Nodes Ready",
                group="k8s",
                ok=ok,
                summary=f"{ready}/{total} nodes Ready",
                error=err,
                elapsed_s=round(time.monotonic() - st, 3),
                metrics={"instance": instance, "nodes_ready": ready, "nodes_total": total},
            )
        )
    except Exception as exc:
        results.append(
            PromCheckResult(
                check_id="mothowl:k8s-nodes-ready",
                title="K8s Nodes Ready",
                group="k8s",
                ok=False,
                summary="",
                error=f"prom_error: {type(exc).__name__}: {exc}",
                elapsed_s=round(time.monotonic() - st, 3),
                metrics={"instance": instance},
            )
        )

    # 2. Deployment Availability
    st = time.monotonic()
    try:
        spec_series = prom.query(f"kube_deployment_spec_replicas{ns_brace}")
        unavail_series = prom.query(
            f"kube_deployment_status_replicas_unavailable{ns_brace} > 0"
        )
        total_deps = len(spec_series)
        degraded = [
            f"{(s.get('metric') or {}).get('namespace', '')}/{(s.get('metric') or {}).get('deployment', 'dep')}({int(_metric_float(s))})"
            for s in unavail_series
        ]
        avail_deps = max(0, total_deps - len(degraded)) if total_deps else 0
        ok = total_deps > 0 and len(degraded) == 0
        err = (
            "no kube_deployment_spec_replicas series returned"
            if total_deps == 0
            else (f"unavailable deployments: {', '.join(degraded[:8])}" if degraded else "")
        )
        results.append(
            PromCheckResult(
                check_id="mothowl:k8s-deployments-available",
                title="K8s Deployments Available",
                group="k8s",
                ok=ok,
                summary=f"{avail_deps}/{total_deps} deployments available",
                error=err,
                elapsed_s=round(time.monotonic() - st, 3),
                metrics={
                    "instance": instance,
                    "deployments_available": avail_deps,
                    "deployments_total": total_deps,
                    "deployments_unavailable": len(degraded),
                },
            )
        )
    except Exception as exc:
        results.append(
            PromCheckResult(
                check_id="mothowl:k8s-deployments-available",
                title="K8s Deployments Available",
                group="k8s",
                ok=False,
                summary="",
                error=f"prom_error: {type(exc).__name__}: {exc}",
                elapsed_s=round(time.monotonic() - st, 3),
                metrics={"instance": instance},
            )
        )

    # 3. CrashLooping / ImagePullBackOff / OOMKilled Containers
    st = time.monotonic()
    try:
        wait_sel = 'reason=~"CrashLoopBackOff|ImagePullBackOff|ErrImagePull|OOMKilled"'
        if ns_sel:
            wait_sel = f"{wait_sel},{ns_sel}"
        series = prom.query(f"kube_pod_container_status_waiting_reason{{{wait_sel}}} == 1")
        bad_pods = [
            f"{(s.get('metric') or {}).get('namespace', '')}/{(s.get('metric') or {}).get('pod', 'pod')}({(s.get('metric') or {}).get('reason', '')})"
            for s in series
        ]
        ok = len(bad_pods) == 0
        results.append(
            PromCheckResult(
                check_id="mothowl:k8s-pod-crashloops",
                title="K8s Pod CrashLoops",
                group="k8s",
                ok=ok,
                summary="0 crashlooping pods" if ok else f"{len(bad_pods)} waiting/crashlooping pods",
                error=f"crashlooping: {', '.join(bad_pods[:8])}" if bad_pods else "",
                elapsed_s=round(time.monotonic() - st, 3),
                metrics={"instance": instance, "crashloop_pods": len(bad_pods)},
            )
        )
    except Exception as exc:
        results.append(
            PromCheckResult(
                check_id="mothowl:k8s-pod-crashloops",
                title="K8s Pod CrashLoops",
                group="k8s",
                ok=False,
                summary="",
                error=f"prom_error: {type(exc).__name__}: {exc}",
                elapsed_s=round(time.monotonic() - st, 3),
                metrics={"instance": instance},
            )
        )

    # 4. Elevated Container Restarts
    st = time.monotonic()
    try:
        q = (
            f"sum by (namespace, pod) (increase(kube_pod_container_status_restarts_total{ns_brace}"
            f"[{restart_window}])) >= {restart_threshold:g}"
        )
        series = prom.query(q)
        restarting = [
            f"{(s.get('metric') or {}).get('namespace', '')}/{(s.get('metric') or {}).get('pod', 'pod')}({round(_metric_float(s), 1)})"
            for s in series
        ]
        ok = len(restarting) == 0
        results.append(
            PromCheckResult(
                check_id="mothowl:k8s-pod-restarts",
                title=f"K8s Pod Restarts ({restart_window})",
                group="k8s",
                ok=ok,
                summary=(
                    f"0 pods >= {restart_threshold:g} restarts in {restart_window}"
                    if ok
                    else f"{len(restarting)} pods restarting in {restart_window}"
                ),
                error=f"restarts: {', '.join(restarting[:8])}" if restarting else "",
                elapsed_s=round(time.monotonic() - st, 3),
                metrics={
                    "instance": instance,
                    "restarting_pods": len(restarting),
                    "window": restart_window,
                },
            )
        )
    except Exception as exc:
        results.append(
            PromCheckResult(
                check_id="mothowl:k8s-pod-restarts",
                title=f"K8s Pod Restarts ({restart_window})",
                group="k8s",
                ok=False,
                summary="",
                error=f"prom_error: {type(exc).__name__}: {exc}",
                elapsed_s=round(time.monotonic() - st, 3),
                metrics={"instance": instance},
            )
        )

    return results
