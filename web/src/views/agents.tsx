import { workApprovals } from "@acahti/host/approvals";
import { itemRef, useItemPreview } from "@acahti/host/items";
import { TrackSummary } from "@acahti/host/track";
import { ArrowUpRightIcon, MessageCircleIcon, ShieldCheckIcon } from "lucide-react";
import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

import { acahtiItemIdFromDispatch } from "../acahti-item.ts";
import { useMothowlData } from "../context.tsx";
import { useT } from "../i18n/index.tsx";
import type { DispatchRow, DispatchSummary } from "../types.ts";
import { AgentStateBadge, safeSessionUrl } from "./badges.tsx";
import { OwlIcon } from "./owl-icon.tsx";

const sourceLabels = { item: "dispatchItem", patrol: "dispatchPatrol", playbook: "dispatchPlaybook" } as const;
const waitingLabels = {
  question: "waitingQuestion",
  permission: "waitingPermission",
  plan: "waitingPlan",
  approval: "waitingApproval",
  "": "waitingApproval",
} as const;

export function AgentsView() {
  const t = useT();
  const openItem = useItemPreview();
  const { agents, agentsError, refreshAgents } = useMothowlData();
  const [approvalBusyRef, setApprovalBusyRef] = useState<string | null>(null);

  const requestAcahtiApproval = useCallback(
    async (dispatch: DispatchSummary) => {
      const itemId = acahtiItemIdFromDispatch(dispatch);
      setApprovalBusyRef(dispatch.ref);
      try {
        const res = await workApprovals.request({
          flow_key: "owl_l3_mutation",
          item_id: itemId ?? undefined,
          title: `[Owl] ${dispatch.ref} · ${dispatch.title}`,
          summary: dispatch.waiting_prompt || dispatch.title,
          subject_type: "owl_dispatch",
          subject_key: dispatch.ref,
          subject_url: "/mothowl/agents",
        });
        openItem(res.item.id);
        toast.success(t("toastApprovalRequested"));
      } catch (err) {
        toast.error(t("toastError", { msg: (err as Error).message }));
      } finally {
        setApprovalBusyRef(null);
      }
    },
    [openItem, t],
  );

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
              const itemId = acahtiItemIdFromDispatch(dispatch);
              const needsAcahtiApproval =
                dispatch.waiting_kind === "approval" || dispatch.waiting_kind === "permission";
              return (
                <li key={dispatch.ref} className="flex flex-col items-start gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 w-full">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-amber-900 dark:text-amber-200">
                      {itemId != null ? (
                        <AcahtiItemPill
                          itemId={itemId}
                          openItem={openItem}
                          label={t("openAcahtiItemBtn", { ref: itemRef(itemId) })}
                        />
                      ) : (
                        <span>{dispatch.ref}</span>
                      )}
                      <span>· {t(waitingLabels[dispatch.waiting_kind])}</span>
                    </div>
                    <p className="mt-1 break-words text-sm font-medium">{dispatch.title}</p>
                    <p className="mt-1 whitespace-pre-wrap break-words text-sm text-muted-foreground">{dispatch.waiting_prompt}</p>
                    {itemId != null ? <TrackSummary id={String(itemId)} className="mt-1.5" /> : null}
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {needsAcahtiApproval ? (
                      <button
                        type="button"
                        disabled={approvalBusyRef === dispatch.ref}
                        onClick={() => void requestAcahtiApproval(dispatch)}
                        className="inline-flex items-center gap-1.5 rounded-md border border-amber-600/40 bg-background px-3 py-2 text-xs font-semibold text-amber-950 hover:bg-amber-100 disabled:opacity-50 dark:text-amber-100 dark:hover:bg-amber-900/40"
                      >
                        <ShieldCheckIcon className="size-3.5" aria-hidden="true" />
                        {t("actionRequestAcahtiApproval")}
                      </button>
                    ) : null}
                    {href ? (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-amber-300 px-3 py-2 text-xs font-semibold text-amber-950 hover:bg-amber-200"
                      >
                        {t("fleetOpenAttention")} <ArrowUpRightIcon className="size-3.5" aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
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
                {agents.dispatches.map((dispatch) => (
                  <DispatchRowView key={dispatch.id} dispatch={dispatch} openItem={openItem} t={t} />
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}

function DispatchRowView({
  dispatch,
  openItem,
  t,
}: {
  dispatch: DispatchRow;
  openItem: (itemId: number) => void;
  t: ReturnType<typeof useT>;
}) {
  const href = safeSessionUrl(dispatch.session_url);
  const itemId = acahtiItemIdFromDispatch(dispatch);
  const classes = "flex items-start justify-between gap-2 px-4 py-3 sm:items-center";

  return (
    <li>
      <div className={`${classes} hover:bg-accent/50`}>
        <div className="min-w-0">
          <div className="break-words text-sm font-medium">{dispatch.title}</div>
          <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 break-words text-xs text-muted-foreground">
            {itemId != null ? (
              <AcahtiItemPill
                itemId={itemId}
                openItem={openItem}
                label={t("openAcahtiItemBtn", { ref: itemRef(itemId) })}
              />
            ) : (
              <span>{dispatch.ref}</span>
            )}
            <span>· {t(sourceLabels[dispatch.source_kind])} · {dispatch.target}</span>
            {(dispatch.agent || dispatch.model) ? (
              <span> · {t("fleetAgentModel", { agent: dispatch.agent || "—", model: dispatch.model || "—" })}</span>
            ) : null}
          </div>
          {itemId != null ? <TrackSummary id={String(itemId)} className="mt-1.5" /> : null}
          {dispatch.last_error ? <p className="mt-1 break-words text-xs text-destructive">{dispatch.last_error}</p> : null}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <AgentStateBadge state={dispatch.state} />
          {href ? (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t("fleetOpenAttention")}
              className="inline-flex size-8 items-center justify-center rounded-md border border-input hover:bg-accent"
            >
              <ArrowUpRightIcon className="size-4 text-muted-foreground" aria-hidden="true" />
            </a>
          ) : null}
        </div>
      </div>
    </li>
  );
}

function AcahtiItemPill({
  itemId,
  openItem,
  label,
}: {
  itemId: number;
  openItem: (itemId: number) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        openItem(itemId);
      }}
      className="inline-flex items-center rounded-md border border-primary/35 bg-primary/10 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-primary hover:bg-primary/20"
    >
      {itemRef(itemId)}
    </button>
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