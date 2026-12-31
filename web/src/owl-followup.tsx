import { useT } from "./i18n/index.tsx";
import type { DispatchRow, MothowlTask } from "./types.ts";
import { AgentLink, AgentStateBadge } from "./views/badges.tsx";

export type FollowupFilterKey =
  | "item"
  | "session"
  | "l1_heal"
  | "debounce"
  | "awaiting_verify"
  | "queued"
  | "manual"
  | "observe";

export function isTaskOpen(task: MothowlTask | undefined): boolean {
  if (!task) return false;
  return task.runner_status !== "done" && task.runner_status !== "archived";
}

export function buildTaskIndex(
  tasks: MothowlTask[] | undefined,
  dispatches: DispatchRow[] | undefined,
): Map<string, { task: MothowlTask; dispatch?: DispatchRow }> {
  const byDedup = new Map<string, { task: MothowlTask; dispatch?: DispatchRow }>();
  for (const task of tasks ?? []) {
    if (task.dedup_key) {
      byDedup.set(task.dedup_key, { task });
    }
  }
  for (const row of dispatches ?? []) {
    if (row.task_id != null) {
      const task = (tasks ?? []).find((entry) => entry.id === row.task_id);
      if (task?.dedup_key) {
        const existing = byDedup.get(task.dedup_key);
        if (existing) existing.dispatch = row;
      }
    }
  }
  return byDedup;
}

export function resolveTaskFollowupKey({
  task,
  agentUrl,
  agentState,
  linkedItemId,
}: {
  task: MothowlTask;
  agentUrl?: string;
  agentState?: string;
  linkedItemId?: number | null;
}): FollowupFilterKey {
  if (linkedItemId != null) return "item";
  if (agentUrl || agentState) return "session";
  const state = task.auto_followup_state || "";
  if (state === "confirming_hit_1") return "debounce";
  if (state === "awaiting_verify") return "awaiting_verify";
  if (state === "queued_for_governor") {
    return (task.autonomy_level || "").toUpperCase() === "L1_SAFE_HEAL" ? "l1_heal" : "queued";
  }
  if (state === "manual_only") return "manual";
  return "observe";
}

export function resolveIndexedFollowupKey(
  dedupKey: string,
  index: Map<string, { task: MothowlTask; dispatch?: DispatchRow }>,
  runnerBase: string,
  runnerWs: string,
): FollowupFilterKey {
  const linked = index.get(dedupKey);
  if (!linked) return "observe";
  const { task, dispatch } = linked;
  const fallbackUrl =
    task.session_id && runnerBase && (task.workspace_id || runnerWs)
      ? `${runnerBase}/w/${encodeURIComponent(task.workspace_id || runnerWs)}/s/${encodeURIComponent(task.session_id)}`
      : undefined;
  const agentUrl = dispatch?.session_url || fallbackUrl;
  const agentState = dispatch?.state || (task.session_id ? task.runner_status : "");
  return resolveTaskFollowupKey({ task, agentUrl, agentState });
}

export function followupFilterLabel(
  key: string,
  t: ReturnType<typeof useT>,
  perRepoOpenPrCap = 0,
): string {
  switch (key) {
    case "item":
      return t("agentKindItem");
    case "session":
      return t("agentKindSession");
    case "l1_heal":
      return t("followupL1Heal");
    case "debounce":
      return t("followupDebounce");
    case "awaiting_verify":
      return t("followupAwaitingVerify");
    case "queued":
      return t(perRepoOpenPrCap === 0 ? "followupQueuedDispatch" : "followupRepoBusy");
    case "manual":
      return t("followupManual");
    default:
      return t("followupObserveOnly");
  }
}

export function TaskFollowupPill({
  task,
  perRepoOpenPrCap = 0,
}: {
  task: MothowlTask;
  perRepoOpenPrCap?: number;
}) {
  const t = useT();
  const state = task.auto_followup_state || "";
  if (state === "confirming_hit_1") {
    return (
      <span className="inline-flex items-center rounded-full bg-amber-500/12 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-300">
        {t("followupDebounce")}
      </span>
    );
  }
  if (state === "awaiting_verify") {
    return (
      <span className="inline-flex items-center rounded-full bg-emerald-500/12 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
        {t("followupAwaitingVerify")}
      </span>
    );
  }
  if (state === "queued_for_governor") {
    const isL1 = (task.autonomy_level || "").toUpperCase() === "L1_SAFE_HEAL";
    const labelKey =
      isL1 ? "followupL1Heal" : perRepoOpenPrCap === 0 ? "followupQueuedDispatch" : "followupRepoBusy";
    return (
      <span className="inline-flex items-center rounded-full bg-sky-500/12 px-2 py-0.5 text-[11px] font-medium text-sky-700 dark:text-sky-300">
        {t(labelKey)}
      </span>
    );
  }
  if (state === "manual_only") {
    return (
      <span className="inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
        {t("followupManual")}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
      {t("followupObserveOnly")}
    </span>
  );
}

export function OwlFollowupCell({
  dedupKey,
  index,
  runnerBase,
  runnerWs,
  perRepoOpenPrCap = 0,
}: {
  dedupKey: string;
  index: Map<string, { task: MothowlTask; dispatch?: DispatchRow }>;
  runnerBase: string;
  runnerWs: string;
  perRepoOpenPrCap?: number;
}) {
  const t = useT();
  const linked = index.get(dedupKey);
  if (!linked) {
    return (
      <span className="inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
        {t("followupObserveOnly")}
      </span>
    );
  }
  const { task, dispatch } = linked;
  const fallbackUrl =
    task.session_id && runnerBase && (task.workspace_id || runnerWs)
      ? `${runnerBase}/w/${encodeURIComponent(task.workspace_id || runnerWs)}/s/${encodeURIComponent(task.session_id)}`
      : undefined;
  const agentUrl = dispatch?.session_url || fallbackUrl;
  const agentState = dispatch?.state || (task.session_id ? task.runner_status : "");
  if (!agentState && !agentUrl) {
    return <TaskFollowupPill task={task} perRepoOpenPrCap={perRepoOpenPrCap} />;
  }
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {agentUrl ? (
        <AgentLink url={agentUrl} refLabel={task.ref} />
      ) : (
        <span className="font-mono text-[11px]">{task.ref}</span>
      )}
      {agentState ? <AgentStateBadge state={agentState} /> : null}
    </div>
  );
}
