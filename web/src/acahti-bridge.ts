import { linkAnomalyItem } from "./api.ts";
import type { AcahtiApproval, AcahtiRunnerStatus } from "./types.ts";

export async function fetchAcahtiRunnerStatus(): Promise<AcahtiRunnerStatus | null> {
  try {
    const res = await fetch("/api/work/runner/status", {
      method: "GET",
      credentials: "same-origin",
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as Partial<AcahtiRunnerStatus>;
    return {
      enabled: Boolean(data.enabled),
      delegate_login: String(data.delegate_login ?? ""),
      agent: data.agent ? String(data.agent) : undefined,
      model: data.model ? String(data.model) : undefined,
    };
  } catch {
    return null;
  }
}

export async function fetchMothowlApprovals(): Promise<AcahtiApproval[]> {
  try {
    const res = await fetch("/api/work/item-approvals?source=mothowl_ops&page_size=50", {
      method: "GET",
      credentials: "same-origin",
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { items?: AcahtiApproval[] };
    return Array.isArray(data.items) ? data.items : [];
  } catch {
    return [];
  }
}

export async function fileAcahtiOpsItem(params: {
  taskId?: number;
  dedupKey: string;
  project?: string;
  type: "ops" | "bug";
  title: string;
  description: string;
  target: string;
  category: string;
  autonomyLevel: string;
  assigneeLogin?: string;
}): Promise<number> {
  const body: Record<string, unknown> = {
    project: params.project || "platform",
    type: params.type,
    title: params.title.slice(0, 180),
    description: params.description,
  };
  if (params.assigneeLogin) {
    body.assignee_login = params.assigneeLogin;
  }
  const res = await fetch("/api/work/items", {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const created = (await res.json()) as { id?: number; item?: { id?: number } };
  const itemId = created.id ?? created.item?.id ?? 0;
  if (!itemId) {
    throw new Error("missing item id");
  }
  await linkAnomalyItem({
    acahti_item_id: itemId,
    task_id: params.taskId,
    dedup_key: params.dedupKey,
    title: params.title,
    target: params.target,
    category: params.category,
    autonomy_level: params.autonomyLevel,
  });
  return itemId;
}

export async function requestAcahtiL3Approval(params: {
  taskId?: number;
  dedupKey: string;
  project?: string;
  title: string;
  summary: string;
  action: string;
  target: string;
  category: string;
  autonomyLevel: string;
  evidence: string;
  blastRadius: string;
  labels: {
    tier: string;
    action: string;
    target: string;
    blastRadius: string;
    evidence: string;
  };
}): Promise<{ itemId: number; version: string }> {
  const res = await fetch("/api/work/item-approvals", {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      flow_key: "mothowl_l3_ops",
      project: params.project || "platform",
      source: "mothowl_ops",
      subject_type: "mothowl_guard",
      subject_key: params.dedupKey,
      subject_url: "/mothowl/governance",
      title: params.title.slice(0, 180),
      summary: params.summary,
      fields: [
        { label: params.labels.tier, value: params.autonomyLevel },
        { label: params.labels.action, value: params.action },
        { label: params.labels.target, value: params.target },
        { label: params.labels.blastRadius, value: params.blastRadius },
        { label: params.labels.evidence, value: params.evidence.slice(0, 400) },
      ],
      payload: {
        dedup_key: params.dedupKey,
        action: params.action,
        target: params.target,
        autonomy_level: params.autonomyLevel,
      },
    }),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const raw = (await res.json()) as {
    item?: { id?: number };
    approval?: { item_id?: number; version?: string };
    item_id?: number;
    version?: string;
  };
  const approval = raw.approval ?? raw;
  const itemId = approval.item_id ?? raw.item?.id ?? 0;
  const version = String(approval.version ?? "v1");
  if (!itemId) {
    throw new Error("missing approval item id");
  }
  await linkAnomalyItem({
    acahti_item_id: itemId,
    task_id: params.taskId,
    dedup_key: params.dedupKey,
    title: params.title,
    target: params.target,
    category: params.category,
    autonomy_level: params.autonomyLevel,
    approval_version: version,
  });
  return { itemId, version };
}
