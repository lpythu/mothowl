import type {
  AgentDetail,
  AgentsListPayload,
  DrilldownLine,
  GuardDecision,
  MothowlTask,
  OmniSettings,
  OmniSnapshot,
  OverviewPayload,
  RunnerConfig,
  RunnerSaveInput,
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

export function fetchRunner(): Promise<RunnerConfig> {
  return requestJson<RunnerConfig>(`${PLUGIN_API}/runner`);
}

export function saveRunner(updates: RunnerSaveInput): Promise<RunnerConfig> {
  return requestJson<RunnerConfig>(`${PLUGIN_API}/runner`, {
    method: "PUT",
    body: JSON.stringify(updates),
  });
}

export function testRunner(): Promise<{
  status: string;
  backend: string;
  workspace_id?: string;
  workspace_name?: string;
  online?: boolean;
  phase?: string;
  error?: string;
}> {
  return requestJson(`${PLUGIN_API}/runner/test`, { method: "POST", body: JSON.stringify({}) });
}

export function triggerSchedule(scheduleId: string): Promise<{ ok: boolean; result: unknown }> {
  return requestJson(`${PLUGIN_API}/schedules/${encodeURIComponent(scheduleId)}/run`, {
    method: "POST",
    body: JSON.stringify({}),
  });
}

export function fetchAgents(params?: {
  includeArchived?: boolean;
  limit?: number;
}): Promise<AgentsListPayload> {
  const qs = new URLSearchParams();
  if (params?.includeArchived) qs.set("include_archived", "1");
  if (params?.limit) qs.set("limit", String(params.limit));
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  return requestJson<AgentsListPayload>(`${PLUGIN_API}/agents${suffix}`);
}

export function spinupAgent(params: {
  task_id?: number;
  adhoc?: boolean;
  dedup_key?: string;
  stage?: string;
  category?: string;
  priority?: string;
  autonomy_level?: string;
  target?: string;
  title?: string;
  detail?: string;
  evidence?: Record<string, unknown>;
  prompt?: string;
  agent?: string;
  model?: string;
  effort?: string;
}): Promise<{ ok: boolean; task: MothowlTask; session_id: string }> {
  return requestJson(`${PLUGIN_API}/agents/spinup`, {
    method: "POST",
    body: JSON.stringify(params),
  });
}

export function fetchAgentDetail(sessionId: string): Promise<AgentDetail> {
  return requestJson<AgentDetail>(`${PLUGIN_API}/agents/${encodeURIComponent(sessionId)}`);
}

export function fetchAgentDiff(
  sessionId: string,
  path: string,
): Promise<{ session_id: string; path: string; diff: string }> {
  const qs = new URLSearchParams({ path });
  return requestJson(`${PLUGIN_API}/agents/${encodeURIComponent(sessionId)}/diff?${qs.toString()}`);
}

export function steerAgent(
  sessionId: string,
  prompt: string,
): Promise<{ ok: boolean; session_id: string; state: string }> {
  return requestJson(`${PLUGIN_API}/agents/${encodeURIComponent(sessionId)}/steer`, {
    method: "POST",
    body: JSON.stringify({ prompt }),
  });
}

export function stopAgent(
  sessionId: string,
  interrupt = false,
): Promise<{ ok: boolean; session_id: string; state: string }> {
  return requestJson(`${PLUGIN_API}/agents/${encodeURIComponent(sessionId)}/stop`, {
    method: "POST",
    body: JSON.stringify({ interrupt }),
  });
}

export function archiveAgent(
  sessionId: string,
): Promise<{ ok: boolean; session_id: string; state: string }> {
  return requestJson(`${PLUGIN_API}/agents/${encodeURIComponent(sessionId)}/archive`, {
    method: "POST",
    body: JSON.stringify({}),
  });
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
