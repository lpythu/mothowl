import { workApprovals } from "@acahti/host/approvals";
import { itemRef, useItemPreview } from "@acahti/host/items";
import { TrackSummary } from "@acahti/host/track";
import { ArrowUpRightIcon, MessageCircleIcon, ShieldCheckIcon } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

import { acahtiItemIdFromDispatch } from "../acahti-item.ts";
import { DataTable } from "@/components/common/data-table";
import { SearchField } from "@/components/common/search-field";
import {
  OPEN_STATUS_VALUE,
  TableEmptyState,
  optionsFromCounts,
  tally,
  useTableUrlFilters,
} from "@/components/common/table-filters";
import type { TableGroupTabItem } from "@/components/common/table-group-tabs";
import { TableOptionsFilter, type TableFilterOption } from "@/components/common/table-header";
import type { DataTableColumnDef } from "@/components/dashboardblocks/data-table";
import { useMothowlData } from "../context.tsx";
import { useT } from "../i18n/index.tsx";
import type { DispatchRow, DispatchSummary } from "../types.ts";
import { AgentStateBadge, safeSessionUrl } from "./badges.tsx";
import { OwlIcon } from "./owl-icon.tsx";

const sourceLabels = {
  item: "dispatchItem",
  patrol: "dispatchPatrol",
  playbook: "dispatchPlaybook",
} as const;

const SOURCE_ORDER = ["item", "patrol", "playbook"] as const;

const waitingLabels = {
  question: "waitingQuestion",
  permission: "waitingPermission",
  plan: "waitingPlan",
  approval: "waitingApproval",
  "": "waitingApproval",
} as const;

type AgentsFilterKey = "source" | "target" | "agent" | "status";
const FILTER_KEYS: readonly AgentsFilterKey[] = ["source", "target", "agent", "status"];
const STATUS_ORDER = [
  "running",
  "waiting",
  "queued",
  "idle",
  "done",
  "failed",
  "archived",
] as const;
type NormalizedDispatchStatus = (typeof STATUS_ORDER)[number];
const OPEN_DISPATCH_STATUSES = new Set<string>(["running", "waiting", "queued"]);

function resolveDispatchStatus(state: string): NormalizedDispatchStatus {
  const norm = (state || "idle").toLowerCase();
  if (norm === "running" || norm === "working") return "running";
  if (
    norm === "awaiting_approval" ||
    norm === "waiting" ||
    norm === "blocked" ||
    norm === "needs_input"
  ) {
    return "waiting";
  }
  if (norm === "queued") return "queued";
  if (norm === "done" || norm === "completed") return "done";
  if (norm === "archived") return "archived";
  if (norm === "failed" || norm === "stopped" || norm === "interrupted") return "failed";
  return "idle";
}

function dispatchStatusLabel(status: string, t: ReturnType<typeof useT>): string {
  switch (status) {
    case OPEN_STATUS_VALUE:
      return t("statusFilterOpen");
    case "running":
      return t("agentStateRunning");
    case "waiting":
      return t("agentStateWaiting");
    case "queued":
      return t("agentStateQueued");
    case "idle":
      return t("agentStateIdle");
    case "done":
      return t("agentStateDone");
    case "failed":
      return t("agentStateFailed");
    case "archived":
      return t("agentStateArchived");
    default:
      return status;
  }
}

type EnrichedDispatchRow = {
  dispatch: DispatchRow;
  itemId: number | null;
  agentKey: string;
  statusKey: NormalizedDispatchStatus;
};

function matchesDispatchFilter(
  row: EnrichedDispatchRow,
  key: AgentsFilterKey,
  value: string,
): boolean {
  switch (key) {
    case "source":
      return row.dispatch.source_kind === value;
    case "target":
      return row.dispatch.target === value;
    case "agent":
      return row.agentKey === value;
    case "status":
      return value === OPEN_STATUS_VALUE
        ? OPEN_DISPATCH_STATUSES.has(row.statusKey)
        : row.statusKey === value;
  }
}

export function AgentsView() {
  const t = useT();
  const openItem = useItemPreview();
  const { agents, agentsError, refreshAgents } = useMothowlData();
  const [approvalBusyRef, setApprovalBusyRef] = useState<string | null>(null);

  const { q, setQ, filters, setFilter, openOnlyActive, showAll, resetFilters } =
    useTableUrlFilters<AgentsFilterKey>({
      keys: FILTER_KEYS,
      statusKey: "status",
      defaultStatus: OPEN_STATUS_VALUE,
    });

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

  const allRows = useMemo<EnrichedDispatchRow[]>(
    () =>
      (agents?.dispatches ?? []).map((dispatch) => ({
        dispatch,
        itemId: acahtiItemIdFromDispatch(dispatch),
        agentKey: dispatch.agent || "default",
        statusKey: resolveDispatchStatus(dispatch.state),
      })),
    [agents?.dispatches],
  );

  const totalOpenCount = useMemo(
    () => allRows.filter((row) => OPEN_DISPATCH_STATUSES.has(row.statusKey)).length,
    [allRows],
  );

  const searched = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return allRows;
    return allRows.filter(({ dispatch }) =>
      `${dispatch.ref} ${dispatch.title} ${dispatch.target} ${dispatch.agent} ${dispatch.model} ${dispatch.last_error}`
        .toLowerCase()
        .includes(needle),
    );
  }, [allRows, q]);

  const keptBy = useCallback(
    (skip?: AgentsFilterKey) =>
      searched.filter((row) =>
        FILTER_KEYS.every(
          (key) => key === skip || !filters[key] || matchesDispatchFilter(row, key, filters[key]),
        ),
      ),
    [searched, filters],
  );

  const visibleRows = useMemo(() => keptBy(), [keptBy]);

  const sourceRows = useMemo(() => keptBy("source"), [keptBy]);
  const sourceCounts = useMemo(
    () => tally(sourceRows.map((row) => row.dispatch.source_kind)),
    [sourceRows],
  );
  const targetCounts = useMemo(
    () => tally(keptBy("target").map((row) => row.dispatch.target)),
    [keptBy],
  );
  const agentCounts = useMemo(
    () => tally(keptBy("agent").map((row) => row.agentKey)),
    [keptBy],
  );
  const statusRows = useMemo(() => keptBy("status"), [keptBy]);
  const statusCounts = useMemo(() => tally(statusRows.map((row) => row.statusKey)), [statusRows]);
  const openFacetCount = useMemo(
    () => statusRows.filter((row) => OPEN_DISPATCH_STATUSES.has(row.statusKey)).length,
    [statusRows],
  );

  const sourceOptions = useMemo<TableFilterOption[]>(
    () =>
      SOURCE_ORDER.flatMap((src) => {
        const count = sourceCounts.get(src);
        return count ? [{ value: src, label: t(sourceLabels[src]), count }] : [];
      }),
    [sourceCounts, t],
  );

  const targetOptions = useMemo(() => optionsFromCounts(targetCounts), [targetCounts]);
  const agentOptions = useMemo(
    () =>
      optionsFromCounts(agentCounts, (val) => (val === "default" ? t("fleetAgentDefault") : val)),
    [agentCounts, t],
  );

  const statusOptions = useMemo<TableFilterOption[]>(() => {
    const opts: TableFilterOption[] = [
      { value: OPEN_STATUS_VALUE, label: t("statusFilterOpen"), count: openFacetCount },
    ];
    for (const st of STATUS_ORDER) {
      const count = statusCounts.get(st);
      if (count) {
        opts.push({ value: st, label: dispatchStatusLabel(st, t), count });
      }
    }
    return opts;
  }, [openFacetCount, statusCounts, t]);

  const groupTabItems = useMemo<TableGroupTabItem[]>(
    () => [
      { id: "__all__", label: t("filterAll"), count: sourceRows.length, pinned: true },
      ...SOURCE_ORDER.map((src) => ({
        id: src,
        label: t(sourceLabels[src]),
        count: sourceCounts.get(src) ?? 0,
      })),
    ],
    [sourceCounts, sourceRows.length, t],
  );

  const columns = useMemo<DataTableColumnDef<EnrichedDispatchRow>[]>(
    () => [
      {
        id: "ref",
        enableSorting: false,
        header: t("colRef"),
        cell: ({ row: { original } }) =>
          original.itemId != null ? (
            <AcahtiItemPill
              itemId={original.itemId}
              openItem={openItem}
              label={t("openAcahtiItemBtn", { ref: itemRef(original.itemId) })}
            />
          ) : (
            <span className="font-mono text-xs">{original.dispatch.ref}</span>
          ),
      },
      {
        id: "title",
        enableSorting: false,
        header: t("colTask"),
        cell: ({ row: { original } }) => (
          <div className="min-w-48 max-w-md">
            <div className="break-words text-xs font-medium text-foreground">
              {original.dispatch.title}
            </div>
            {original.itemId != null ? (
              <TrackSummary id={String(original.itemId)} className="mt-1" />
            ) : null}
            {original.dispatch.last_error ? (
              <p className="mt-1 break-words text-[11px] text-destructive">
                {original.dispatch.last_error}
              </p>
            ) : null}
          </div>
        ),
        meta: { cellClassName: "max-w-md whitespace-normal" },
      },
      {
        id: "source",
        enableSorting: false,
        header: () => (
          <TableOptionsFilter
            label={t("colSource")}
            allLabel={t("filterAllSources")}
            value={filters.source}
            options={sourceOptions}
            onChange={(value) => setFilter("source", value)}
          />
        ),
        cell: ({ row: { original } }) => (
          <span className="rounded bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">
            {t(sourceLabels[original.dispatch.source_kind])}
          </span>
        ),
      },
      {
        id: "target",
        enableSorting: false,
        header: () => (
          <TableOptionsFilter
            label={t("colTarget")}
            allLabel={t("filterAllTargets")}
            value={filters.target}
            options={targetOptions}
            onChange={(value) => setFilter("target", value)}
          />
        ),
        cell: ({ row: { original } }) => (
          <span className="font-mono text-[11px]">{original.dispatch.target}</span>
        ),
      },
      {
        id: "agent",
        enableSorting: false,
        header: () => (
          <TableOptionsFilter
            label={t("colAgent")}
            allLabel={t("filterAllAgents")}
            value={filters.agent}
            options={agentOptions}
            onChange={(value) => setFilter("agent", value)}
          />
        ),
        cell: ({ row: { original } }) => (
          <span className="font-mono text-[11px] text-muted-foreground">
            {t("fleetAgentModel", {
              agent: original.dispatch.agent || t("fleetAgentDefault"),
              model: original.dispatch.model || t("metricDash"),
            })}
          </span>
        ),
      },
      {
        id: "status",
        enableSorting: false,
        header: () => (
          <TableOptionsFilter
            label={t("colStatus")}
            allLabel={t("filterAllStatuses")}
            value={filters.status}
            options={statusOptions}
            onChange={(value) => setFilter("status", value)}
          />
        ),
        cell: ({ row: { original } }) => <AgentStateBadge state={original.dispatch.state} />,
      },
      {
        id: "actions",
        enableSorting: false,
        header: t("colActions"),
        cell: ({ row: { original } }) => {
          const { dispatch } = original;
          const href = safeSessionUrl(dispatch.session_url);
          const needsAcahtiApproval =
            dispatch.waiting_kind === "approval" || dispatch.waiting_kind === "permission";
          return (
            <div className="flex items-center justify-end gap-1.5">
              {needsAcahtiApproval ? (
                <button
                  type="button"
                  disabled={approvalBusyRef === dispatch.ref}
                  onClick={() => void requestAcahtiApproval(dispatch)}
                  title={t("actionRequestAcahtiApproval")}
                  aria-label={t("actionRequestAcahtiApproval")}
                  className="inline-flex size-8 items-center justify-center rounded-md border border-amber-600/40 bg-background text-amber-900 hover:bg-amber-100 disabled:opacity-50 dark:text-amber-100 dark:hover:bg-amber-900/40"
                >
                  <ShieldCheckIcon className="size-4" aria-hidden="true" />
                </button>
              ) : null}
              {href ? (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={t("fleetOpenAttention")}
                  aria-label={t("fleetOpenAttention")}
                  className="inline-flex size-8 items-center justify-center rounded-md border border-input hover:bg-accent"
                >
                  <ArrowUpRightIcon className="size-4 text-muted-foreground" aria-hidden="true" />
                </a>
              ) : null}
            </div>
          );
        },
        meta: { align: "end" },
      },
    ],
    [
      t,
      openItem,
      filters,
      setFilter,
      sourceOptions,
      targetOptions,
      agentOptions,
      statusOptions,
      approvalBusyRef,
      requestAcahtiApproval,
    ],
  );

  const selectionResetKey = `${q}|${FILTER_KEYS.map((k) => filters[k]).join("|")}`;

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
        <section
          aria-labelledby="fleet-attention"
          className="rounded-lg border border-amber-500/50 bg-amber-500/10"
        >
          <h2
            id="fleet-attention"
            className="flex items-center gap-2 border-b border-amber-500/25 px-4 py-3 text-sm font-semibold text-amber-900 dark:text-amber-200"
          >
            <MessageCircleIcon className="size-4" />
            {t("fleetAttention")}
            <span className="rounded-full bg-amber-400/35 px-2 py-0.5 text-xs">
              {agents.needs_human_count}
            </span>
          </h2>
          <ul className="m-0 list-none divide-y divide-amber-500/25 p-0">
            {agents.attention_items.map((dispatch) => {
              const href = safeSessionUrl(dispatch.session_url);
              const itemId = acahtiItemIdFromDispatch(dispatch);
              const needsAcahtiApproval =
                dispatch.waiting_kind === "approval" || dispatch.waiting_kind === "permission";
              return (
                <li
                  key={dispatch.ref}
                  className="flex flex-col items-start gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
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
                    <p className="mt-1 whitespace-pre-wrap break-words text-sm text-muted-foreground">
                      {dispatch.waiting_prompt}
                    </p>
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
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-destructive/30 p-3 text-xs text-destructive"
        >
          <span>{t("errorLoad", { msg: agentsError })}</span>
          <button type="button" onClick={() => void refreshAgents()} className="font-medium underline">
            {t("retry")}
          </button>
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
              {t("fleetUnconfigured")}{" "}
              <Link to="/mothowl/governance" className="font-medium text-primary underline">
                {t("navGovernance")}
              </Link>
            </p>
          )}
          <section className="flex min-w-0 flex-col gap-2" aria-labelledby="fleet-dispatches">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="fleet-dispatches" className="text-sm font-medium">
                {t("fleetDispatches")}
              </h2>
              <SearchField value={q} onChange={setQ} label={t("searchDispatches")} />
            </div>
            <DataTable
              caption={t("fleetDispatches")}
              data={visibleRows}
              columns={columns}
              getRowId={(row) => String(row.dispatch.id)}
              selectable
              selectionResetKey={selectionResetKey}
              groupTabs={{
                items: groupTabItems,
                value: filters.source || "__all__",
                "aria-label": t("colSource"),
                onValueChange: (next) => setFilter("source", next === "__all__" ? "" : next),
              }}
              empty={
                <TableEmptyState
                  totalCount={allRows.length}
                  openOnlyActive={openOnlyActive}
                  emptyLabel={t("fleetEmpty")}
                  onShowAll={showAll}
                  onReset={() => resetFilters(totalOpenCount, allRows.length)}
                />
              }
            />
          </section>
        </>
      )}
    </div>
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
