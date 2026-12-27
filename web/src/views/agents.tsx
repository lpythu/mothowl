import { ArrowUpRightIcon, MessageCircleIcon } from "lucide-react";
import { Link } from "react-router-dom";

import { useMothowlData } from "../context.tsx";
import { useT } from "../i18n/index.tsx";
import { AgentStateBadge, safeSessionUrl } from "./badges.tsx";
import { OwlIcon } from "./owl-icon.tsx";

const sourceLabels = { item: "dispatchItem", patrol: "dispatchPatrol", playbook: "dispatchPlaybook" } as const;
const waitingLabels = {
  question: "waitingQuestion", permission: "waitingPermission", plan: "waitingPlan",
  approval: "waitingApproval", "": "waitingApproval",
} as const;

export function AgentsView() {
  const t = useT();
  const { agents, agentsError, refreshAgents } = useMothowlData();

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 lg:p-6">
      <header className="flex items-center gap-3 border-b border-border pb-3">
        <OwlIcon className="size-7 shrink-0 text-primary" />
        <div>
          <h1 className="text-base font-semibold tracking-tight">{t("titleAgents")}</h1>
          <p className="text-xs text-muted-foreground">{t("subtitleAgents")}</p>
        </div>
      </header>

      {agents && agents.needs_human_count > 0 && (
        <section aria-labelledby="fleet-attention" className="rounded-lg border border-amber-500/50 bg-amber-500/10">
          <h2 id="fleet-attention" className="flex items-center gap-2 border-b border-amber-500/25 px-4 py-3 text-sm font-semibold text-amber-900 dark:text-amber-200">
            <MessageCircleIcon className="size-4" />
            {t("fleetAttention")}
            <span className="rounded-full bg-amber-400/35 px-2 py-0.5 text-xs">{agents.needs_human_count}</span>
          </h2>
          <ul className="m-0 list-none divide-y divide-amber-500/25 p-0">
            {agents.attention_items.map((dispatch) => {
              const href = safeSessionUrl(dispatch.session_url);
              return (
                <li key={dispatch.ref} className="flex flex-col items-start gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-amber-900 dark:text-amber-200">
                      {dispatch.ref} · {t(waitingLabels[dispatch.waiting_kind])}
                    </div>
                    <p className="mt-1 break-words text-sm font-medium">{dispatch.title}</p>
                    <p className="mt-1 whitespace-pre-wrap break-words text-sm text-muted-foreground">{dispatch.waiting_prompt}</p>
                  </div>
                  {href && (
                    <a href={href} target="_blank" rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-amber-300 px-3 py-2 text-xs font-semibold text-amber-950 hover:bg-amber-200">
                      {t("fleetOpenAttention")} <ArrowUpRightIcon className="size-3.5" aria-hidden="true" />
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {agentsError && (
        <div role="status" className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-destructive/30 p-3 text-xs text-destructive">
          <span>{t("errorLoad", { msg: agentsError })}</span>
          <button type="button" onClick={() => void refreshAgents()} className="font-medium underline">{t("retry")}</button>
        </div>
      )}
      {!agents && !agentsError && <p className="text-sm text-muted-foreground">{t("loading")}</p>}
      {agents && (
        <>
          <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
            <FleetMetric label={t("fleetRunning")} value={String(agents.running_count)} />
            <FleetMetric label={t("fleetAttention")} value={String(agents.needs_human_count)} />
            <FleetMetric
              label={t("fleetItemLane")}
              value={`${agents.items_running}${agents.queued_count ? ` · ${t("fleetQueued", { count: agents.queued_count })}` : ""}`}
              hint={t("fleetAdaptiveLabel")}
            />
            <FleetMetric
              label={t("fleetOpsLane")}
              value={`${agents.ops_running}`}
              hint={t("fleetAdaptiveLabel")}
            />
          </div>
          {agents.configured && agents.needs_human_count === 0 && (
            <p className="rounded-md border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-900 dark:text-emerald-200">
              {t("fleetNoAction")}
            </p>
          )}
          {!agents.configured && (
            <p className="rounded-md border border-border px-3 py-2 text-sm text-muted-foreground">
              {t("fleetUnconfigured")} <Link to="/mothowl/governance" className="font-medium text-primary underline">{t("navGovernance")}</Link>
            </p>
          )}
          <section className="rounded-lg border border-border bg-card" aria-labelledby="fleet-dispatches">
            <h2 id="fleet-dispatches" className="border-b border-border px-4 py-3 text-sm font-medium">{t("fleetDispatches")}</h2>
            {agents.dispatches.length === 0 ? (
              <p className="px-4 py-6 text-sm text-muted-foreground">{t("fleetEmpty")}</p>
            ) : (
              <ul className="m-0 list-none divide-y divide-border p-0">
                {agents.dispatches.map((dispatch) => {
                  const href = safeSessionUrl(dispatch.session_url);
                  const classes = "flex items-start justify-between gap-2 px-4 py-3 sm:items-center";
                  const content = (
                    <>
                      <div className="min-w-0">
                        <div className="break-words text-sm font-medium">{dispatch.title}</div>
                        <div className="mt-1 break-words text-xs text-muted-foreground">
                          {dispatch.ref} · {t(sourceLabels[dispatch.source_kind])} · {dispatch.target}
                          {(dispatch.agent || dispatch.model) ? (
                            <span> · {t("fleetAgentModel", { agent: dispatch.agent || "—", model: dispatch.model || "—" })}</span>
                          ) : null}
                        </div>
                        {dispatch.last_error && <p className="mt-1 break-words text-xs text-destructive">{dispatch.last_error}</p>}
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <AgentStateBadge state={dispatch.state} />
                        {href && <ArrowUpRightIcon className="size-4 text-muted-foreground" aria-hidden="true" />}
                      </div>
                    </>
                  );
                  return (
                    <li key={dispatch.id}>
                      {href ? (
                        <a href={href} target="_blank" rel="noopener noreferrer" className={`${classes} text-inherit hover:bg-accent focus-visible:bg-accent`}>
                          {content}
                        </a>
                      ) : <div className={classes}>{content}</div>}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}

function FleetMetric({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="min-w-0 rounded-lg border border-border bg-card px-3 py-2.5">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 font-mono text-xl font-semibold">{value}</div>
      {hint ? <div className="mt-0.5 text-[10px] text-muted-foreground">{hint}</div> : null}
    </div>
  );
}
