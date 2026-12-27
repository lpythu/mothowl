import type { DispatchRow, MothowlTask } from "./types.ts";
import { AgentLink, AgentStateBadge } from "./views/badges.tsx";
import { useT } from "./i18n/index.tsx";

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

export function OwlFollowupCell({
  dedupKey,
  index,
  runnerBase,
  runnerWs,
}: {
  dedupKey: string;
  index: Map<string, { task: MothowlTask; dispatch?: DispatchRow }>;
  runnerBase: string;
  runnerWs: string;
}) {
  const t = useT();
  const linked = index.get(dedupKey);
  if (!linked) {
    return <span className="text-muted-foreground">{t("followupObserveOnly")}</span>;
  }
  const { task, dispatch } = linked;
  const fallbackUrl =
    task.session_id && runnerBase && (task.workspace_id || runnerWs)
      ? `${runnerBase}/w/${encodeURIComponent(task.workspace_id || runnerWs)}/s/${encodeURIComponent(task.session_id)}`
      : undefined;
  const agentUrl = dispatch?.session_url || fallbackUrl;
  const agentState = dispatch?.state || (task.session_id ? task.runner_status : "");
  if (task.auto_followup_state === "confirming_hit_1") {
    return <span className="text-amber-700 dark:text-amber-300">{t("followupDebounce")}</span>;
  }
  if (!agentState && !agentUrl) {
    return <span className="text-muted-foreground">{t("followupObserveOnly")}</span>;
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