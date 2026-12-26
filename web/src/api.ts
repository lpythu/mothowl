import type {
  DrilldownLine,
  GuardDecision,
  MothowlTask,
  OmniSettings,
  OmniSnapshot,
  OverviewPayload,
} from "./types.ts";

const PLUGIN_API = "/api/plugins/mothowl";

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  if (!headers.has("Accept")) headers.set("Accept", "application/json");
  if (init?.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const res = await fetch(url, { ...init, credentials: "same-origin", headers });
  const text = await res.text();
  if (!res.ok) {
    let msg = text.slice(0, 200) || `HTTP ${res.status}`;
    try {
      const parsed = JSON.parse(text) as { error?: string | { message?: string } };
      if (typeof parsed.error === "string") msg = parsed.error;
      else if (parsed.error?.message) msg = parsed.error.message;
    } catch {
      // plain text error response
    }
    throw new Error(msg);
  }
  return (text ? JSON.parse(text) : {}) as T;
}

export function fetchOverview(): Promise<OverviewPayload> {
  return requestJson<OverviewPayload>(`${PLUGIN_API}/overview`);
}

export function fetchOmni(): Promise<OmniSnapshot> {
  return requestJson<OmniSnapshot>(`${PLUGIN_API}/omni`);
}

export function triggerInspect(): Promise<{ ok: boolean; started: boolean; scanning: boolean; busy_op: string }> {
  return requestJson(`${PLUGIN_API}/inspect/run`, { method: "POST", body: JSON.stringify({}) });
}

export function triggerOptimize(): Promise<{ ok: boolean; started: boolean; scanning: boolean; busy_op: string }> {
  return requestJson(`${PLUGIN_API}/optimize/run`, { method: "POST", body: JSON.stringify({}) });
}

export function triggerOmniSync(): Promise<{ ok: boolean; started: boolean; syncing: boolean }> {
  return requestJson(`${PLUGIN_API}/omni/sync`, { method: "POST", body: JSON.stringify({}) });
}

export function drilldownLogs(params: {
  app: string;
  around_ts?: number;
  window_s?: number;
}): Promise<{ app: string; around_ts: number; window_s: number; lines: DrilldownLine[] }> {
  return requestJson(`${PLUGIN_API}/logs/drilldown`, {
    method: "POST",
    body: JSON.stringify(params),
  });
}

export function linkAnomalyItem(params: {
  acahti_item_id: number;
  task_id?: number;
  dedup_key?: string;
  title?: string;
  target?: string;
  category?: string;
  autonomy_level?: string;
  approval_version?: string;
}): Promise<{ ok: boolean; task: MothowlTask }> {
  return requestJson(`${PLUGIN_API}/anomalies/link-item`, {
    method: "POST",
    body: JSON.stringify(params),
  });
}

export function muteAnomaly(params: {
  task_id?: number;
  dedup_key?: string;
  days?: number;
}): Promise<{ ok: boolean; muted_days: number }> {
  return requestJson(`${PLUGIN_API}/anomalies/mute`, {
    method: "POST",
    body: JSON.stringify(params),
  });
}

export function checkGuardAction(action: string): Promise<GuardDecision> {
  return requestJson<GuardDecision>(`${PLUGIN_API}/rpc/mothowl_guard_check`, {
    method: "POST",
    body: JSON.stringify({ action }),
  });
}

export function saveOmniSettings(updates: Partial<OmniSettings>): Promise<OmniSettings> {
  return requestJson<OmniSettings>(`${PLUGIN_API}/omni/settings`, {
    method: "PUT",
    body: JSON.stringify(updates),
  });
}
