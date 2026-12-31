import { itemRef, useItemPreview } from "@acahti/host/items";
import { useSession } from "@acahti/host/session";
import {
  ActivityIcon,
  FlaskConicalIcon,
  RefreshCwIcon,
  VolumeXIcon,
  ZapIcon,
} from "lucide-react";
import { useCallback, useMemo } from "react";
import { Link } from "react-router-dom";

import { acahtiItemIdFromRef } from "../acahti-item.ts";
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
import { Button } from "@/components/ui/button";
import { useMothowlData } from "../context.tsx";
import { useT } from "../i18n/index.tsx";
import {
  followupFilterLabel,
  resolveTaskFollowupKey,
  TaskFollowupPill,
  type FollowupFilterKey,
} from "../owl-followup.tsx";
import { taskOverviewDomain, type OverviewDomain } from "../task-domains.ts";
import type { DispatchRow, MothowlTask } from "../types.ts";
import { AgentLink, AgentStateBadge, IconButton, TierBadge } from "./badges.tsx";

type OverviewFilterKey = "domain" | "target" | "level" | "status" | "agent";
const FILTER_KEYS: readonly OverviewFilterKey[] = ["domain", "target", "level", "status", "agent"];
const DOMAIN_ORDER: readonly Exclude<OverviewDomain, "all">[] = [
  "probe_argos",
  "logs",
  "repos",
  "pipeline",
];
const LEVEL_ORDER = ["BLOCKED", "L3", "L2", "L1", "L0"] as const;
const STATUS_ORDER = [
  "pending",
  "running",
  "waiting",
  "queued",
  "failed",
  "idle",
  "done",
  "archived",
] as const;
type NormalizedTaskStatus = (typeof STATUS_ORDER)[number];
const OPEN_TASK_STATUSES = new Set<string>(["pending", "queued", "running", "waiting", "failed"]);

type TaskRow = {
  task: MothowlTask;
  dispatch?: DispatchRow;
  agentUrl?: string;
  agentState: string;
  badgeState: string;
  linkedItemId: number | null;
  domain: Exclude<OverviewDomain, "all">;
  levelKey: (typeof LEVEL_ORDER)[number];
  statusKey: NormalizedTaskStatus;
  agentKey: FollowupFilterKey;
};

function resolveTaskStatus(task: MothowlTask, dispatch?: DispatchRow): NormalizedTaskStatus {
  const rs = (task.runner_status || "").toLowerCase();
  const ds = (dispatch?.state || "").toLowerCase();
  if (rs === "done" || ds === "done" || ds === "completed") return "done";
  if (rs === "archived" || ds === "archived") return "archived";
  if (rs === "idle" || ds === "idle") return "idle";
  if (
    rs === "blocked" ||
    ds === "awaiting_approval" ||
    ds === "waiting" ||
    ds === "blocked" ||
    ds === "needs_input"
  ) {
    return "waiting";
  }
  if (rs === "running" || rs === "healing" || ds === "running" || ds === "working") {
    return "running";
  }
  if (rs === "queued" || ds === "queued") return "queued";
  if (rs === "failed" || ds === "failed" || ds === "stopped" || ds === "interrupted") {
    return "failed";
  }
  return "pending";
}

function resolveLevelKey(level: string): (typeof LEVEL_ORDER)[number] {
  const norm = (level || "").toUpperCase();
  if (norm === "BLOCKED") return "BLOCKED";
  if (norm === "L3_HUMAN_APPROVAL") return "L3";
  if (norm === "L2_GITOPS_PR") return "L2";
  if (norm === "L1_SAFE_HEAL") return "L1";
  return "L0";
}

function taskStatusLabel(status: string, t: ReturnType<typeof useT>): string {
  switch (status) {
    case OPEN_STATUS_VALUE:
      return t("statusFilterOpen");
    case "pending":
      return t("statusPendingOpen");
    case "running":
      return t("agentStateRunning");
    case "waiting":
      return t("agentStateWaiting");
    case "queued":
      return t("agentStateQueued");
    case "failed":
      return t("agentStateFailed");
    case "idle":
      return t("agentStateIdle");
    case "done":
      return t("agentStateDone");
    case "archived":
      return t("agentStateArchived");
    default:
      return status;
  }
}

function domainLabelOf(domain: string, t: ReturnType<typeof useT>): string {
  switch (domain) {
    case "probe_argos":
      return t("domainProbeArgos");
    case "logs":
      return t("domainLogs");
    case "repos":
      return t("domainRepos");
    case "pipeline":
      return t("domainPipeline");
    default:
      return t("domainAll");
  }
}

function matchesTaskFilter(row: TaskRow, key: OverviewFilterKey, value: string): boolean {
  switch (key) {
    case "domain":
      return row.domain === value;
    case "target":
      return row.task.target === value;
    case "level":
      return row.levelKey === value;
    case "status":
      return value === OPEN_STATUS_VALUE
        ? OPEN_TASK_STATUSES.has(row.statusKey)
        : row.statusKey === value;
    case "agent":
      return row.agentKey === value;
  }
}

export function OverviewView() {
  const t = useT();
  const openItem = useItemPreview();
  const { me } = useSession();
  const {
    overview,
    omni,
    agents,
    loading,
    error,
    refresh,
    startInspect,
    startOmniSync,
    muteTaskItem,
  } = useMothowlData();

  const { q, setQ, filters, setFilter, openOnlyActive, showAll, resetFilters } =
    useTableUrlFilters<OverviewFilterKey>({
      keys: FILTER_KEYS,
      statusKey: "status",
      defaultStatus: OPEN_STATUS_VALUE,
    });

  const quota = omni?.quota_usage ?? overview?.omni_summary?.quota ?? {};
  const runnerBase = (overview?.runner?.benchyard_url ?? "").replace(/\/+$/, "");
  const runnerWs = overview?.runner?.workspace ?? "";
  const perRepoCap = quota.per_repo_open_pr_cap ?? omni?.settings.per_repo_open_pr_cap ?? 0;

  const allRows = useMemo<TaskRow[]>(() => {
    const dispatchByTaskId = new Map<number, DispatchRow>();
    const dispatchBySession = new Map<string, DispatchRow>();
    for (const row of agents?.dispatches ?? []) {
      if (row.task_id != null && !dispatchByTaskId.has(row.task_id)) {
        dispatchByTaskId.set(row.task_id, row);
      }
      if (row.session_id && !dispatchBySession.has(row.session_id)) {
        dispatchBySession.set(row.session_id, row);
      }
    }
    return (overview?.tasks ?? []).map((task) => {
      const dispatch =
        dispatchByTaskId.get(task.id) ??
        (task.session_id ? dispatchBySession.get(task.session_id) : undefined);
      const fallbackUrl =
        task.session_id && runnerBase && (task.workspace_id || runnerWs)
          ? `${runnerBase}/w/${encodeURIComponent(task.workspace_id || runnerWs)}/s/${encodeURIComponent(task.session_id)}`
          : undefined;
      const agentUrl = dispatch?.session_url || fallbackUrl;
      const rs = (task.runner_status || "").toLowerCase();
      const agentState =
        dispatch?.state ||
        (task.session_id || rs === "done" || rs === "archived" || rs === "idle"
          ? task.runner_status
          : "");
      const badgeState =
        dispatch?.state ||
        (rs === "healing" ? "running" : agentState);
      const linkedItemId = acahtiItemIdFromRef(task.ref);
      const domain = taskOverviewDomain(task) as Exclude<OverviewDomain, "all">;
      return {
        task,
        dispatch,
        agentUrl,
        agentState,
        badgeState,
        linkedItemId,
        domain,
        levelKey: resolveLevelKey(task.autonomy_level),
        statusKey: resolveTaskStatus(task, dispatch),
        agentKey: resolveTaskFollowupKey({ task, agentUrl, agentState, linkedItemId }),
      };
    });
  }, [overview?.tasks, agents?.dispatches, runnerBase, runnerWs]);

  const totalOpenCount = useMemo(
    () => allRows.filter((row) => OPEN_TASK_STATUSES.has(row.statusKey)).length,
    [allRows],
  );

  const searched = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return allRows;
    return allRows.filter((row) =>
      `${row.task.target} ${row.task.title} ${row.task.detail} ${row.task.ref} ${row.task.resolved_repo ?? ""} ${row.task.category}`
        .toLowerCase()
        .includes(needle),
    );
  }, [allRows, q]);

  const keptBy = useCallback(
    (skip?: OverviewFilterKey) =>
      searched.filter((row) =>
        FILTER_KEYS.every((key) => key === skip || !filters[key] || matchesTaskFilter(row, key, filters[key])),
      ),
    [searched, filters],
  );

  const visibleRows = useMemo(() => keptBy(), [keptBy]);

  const domainRows = useMemo(() => keptBy("domain"), [keptBy]);
  const domainCounts = useMemo(() => tally(domainRows.map((row) => row.domain)), [domainRows]);
  const targetCounts = useMemo(() => tally(keptBy("target").map((row) => row.task.target)), [keptBy]);
  const levelCounts = useMemo(() => tally(keptBy("level").map((row) => row.levelKey)), [keptBy]);
  const statusRows = useMemo(() => keptBy("status"), [keptBy]);
  const statusCounts = useMemo(() => tally(statusRows.map((row) => row.statusKey)), [statusRows]);
  const openFacetCount = useMemo(
    () => statusRows.filter((row) => OPEN_TASK_STATUSES.has(row.statusKey)).length,
    [statusRows],
  );
  const agentCounts = useMemo(() => tally(keptBy("agent").map((row) => row.agentKey)), [keptBy]);

  const statusOptions = useMemo<TableFilterOption[]>(() => {
    const opts: TableFilterOption[] = [
      { value: OPEN_STATUS_VALUE, label: t("statusFilterOpen"), count: openFacetCount },
    ];
    for (const st of STATUS_ORDER) {
      const count = statusCounts.get(st);
      if (count) {
        opts.push({ value: st, label: taskStatusLabel(st, t), count });
      }
    }
    return opts;
  }, [openFacetCount, statusCounts, t]);

  const levelOptions = useMemo<TableFilterOption[]>(
    () =>
      LEVEL_ORDER.flatMap((lvl) => {
        const count = levelCounts.get(lvl);
        return count ? [{ value: lvl, label: lvl, count }] : [];
      }),
    [levelCounts],
  );

  const domainOptions = useMemo<TableFilterOption[]>(
    () =>
      DOMAIN_ORDER.flatMap((dom) => {
        const count = domainCounts.get(dom);
        return count ? [{ value: dom, label: domainLabelOf(dom, t), count }] : [];
      }),
    [domainCounts, t],
  );

  const targetOptions = useMemo(() => optionsFromCounts(targetCounts), [targetCounts]);
  const agentOptions = useMemo(
    () => optionsFromCounts(agentCounts, (val) => followupFilterLabel(val, t, perRepoCap)),
    [agentCounts, t, perRepoCap],
  );

  const groupTabItems = useMemo<TableGroupTabItem[]>(
    () => [
      { id: "__all__", label: t("domainAll"), count: domainRows.length, pinned: true },
      ...DOMAIN_ORDER.map((dom) => ({
        id: dom,
        label: domainLabelOf(dom, t),
        count: domainCounts.get(dom) ?? 0,
      })),
    ],
    [domainCounts, domainRows.length, t],
  );

  const columns = useMemo<DataTableColumnDef<TaskRow>[]>(
    () => [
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
          <div className="flex flex-col gap-0.5 font-mono text-[11px]">
            <span>{original.task.target}</span>
            {original.task.resolved_repo ? (
              <span className="truncate text-[10px] font-sans text-muted-foreground">
                {original.task.resolved_repo}
              </span>
            ) : null}
          </div>
        ),
        meta: { cellClassName: "min-w-36 max-w-56 whitespace-normal" },
      },
      {
        id: "domain",
        enableSorting: false,
        header: () => (
          <TableOptionsFilter
            label={t("colDomain")}
            allLabel={t("domainAll")}
            value={filters.domain}
            options={domainOptions}
            onChange={(value) => setFilter("domain", value)}
          />
        ),
        cell: ({ row: { original } }) => (
          <span className="w-fit rounded bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">
            {domainLabelOf(original.domain, t)}
          </span>
        ),
      },
      {
        id: "issue",
        enableSorting: false,
        header: t("colIssue"),
        cell: ({ row: { original } }) => (
          <div className="min-w-0 max-w-md">
            <div className="truncate text-xs font-medium text-foreground">{original.task.title}</div>
            <div className="truncate text-[11px] text-muted-foreground">{original.task.detail}</div>
          </div>
        ),
        meta: { cellClassName: "max-w-md whitespace-normal" },
      },
      {
        id: "level",
        enableSorting: false,
        header: () => (
          <TableOptionsFilter
            label={t("colLevel")}
            allLabel={t("filterAllLevels")}
            value={filters.level}
            options={levelOptions}
            onChange={(value) => setFilter("level", value)}
          />
        ),
        cell: ({ row: { original } }) => <TierBadge level={original.task.autonomy_level} />,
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
        cell: ({ row: { original } }) =>
          original.badgeState ? (
            <AgentStateBadge state={original.badgeState} />
          ) : (
            <TaskFollowupPill task={original.task} perRepoOpenPrCap={perRepoCap} />
          ),
      },
      {
        id: "hits",
        accessorFn: (row) => row.task.hit_count,
        header: t("colHits"),
        enableSorting: true,
        cell: ({ row: { original } }) => original.task.hit_count,
        meta: { align: "end", cellClassName: "font-mono text-xs tabular-nums" },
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
          <div className="flex flex-wrap items-center gap-1.5">
            {original.linkedItemId != null ? (
              <button
                type="button"
                onClick={() => openItem(original.linkedItemId!)}
                aria-label={t("openAcahtiItemBtn", { ref: itemRef(original.linkedItemId) })}
                className="inline-flex items-center rounded-md border border-primary/35 bg-primary/10 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-primary hover:bg-primary/20"
              >
                {itemRef(original.linkedItemId)}
              </button>
            ) : null}
            {original.agentUrl ? (
              <AgentLink url={original.agentUrl} refLabel={original.task.ref} />
            ) : original.agentState ? (
              original.linkedItemId == null ? (
                <span className="font-mono text-[11px]">{original.task.ref}</span>
              ) : null
            ) : (
              <span className="text-xs text-muted-foreground">{t("metricDash")}</span>
            )}
          </div>
        ),
      },
      {
        id: "actions",
        enableSorting: false,
        header: t("colActions"),
        cell: ({ row: { original } }) => (
          <div className="flex items-center justify-end gap-1">
            <IconButton label={t("actionMute14d")} onClick={() => void muteTaskItem(original.task)}>
              <VolumeXIcon className="size-3.5" />
            </IconButton>
          </div>
        ),
        meta: { align: "end" },
      },
    ],
    [
      t,
      filters,
      setFilter,
      targetOptions,
      domainOptions,
      levelOptions,
      statusOptions,
      agentOptions,
      perRepoCap,
      openItem,
      muteTaskItem,
    ],
  );

  if (loading && !overview) {
    return <div className="p-6 text-sm text-muted-foreground">{t("loading")}</div>;
  }
  if (error && !overview) {
    return (
      <div className="flex flex-col items-start gap-3 p-6">
        <p className="text-sm text-destructive">{t("errorLoad", { msg: error })}</p>
        <button
          type="button"
          onClick={() => void refresh()}
          className="rounded-md border border-input bg-background px-3 py-1.5 text-xs font-medium hover:bg-accent"
        >
          {t("retry")}
        </button>
      </div>
    );
  }

  const pipe = overview?.pipeline;
  const hb = overview?.heartbeat;
  const minTls = overview?.latest_inspection?.min_tls_days;
  const scanning = Boolean(hb?.busy_op);
  const dailyUsed = quota.dispatched_today ?? quota.daily_dispatched ?? 0;
  const cooldownDays = quota.dismiss_cooldown_days ?? omni?.settings.dismiss_cooldown_days ?? 14;
  const adaptive = agents?.adaptive;
  const selectionResetKey = `${q}|${FILTER_KEYS.map((k) => filters[k]).join("|")}`;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 lg:p-6">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-base font-semibold tracking-tight">{t("titleOverview")}</h1>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              {scanning ? t("statusScanning", { op: hb?.busy_op ?? "" }) : t("statusAlive")}
            </span>
          </div>
          <p className="text-xs text-muted-foreground">{t("subtitleOverview")}</p>
        </div>
        <div className="flex items-center gap-1.5">
          {me?.admin ? (
            <>
              <IconButton label={t("actionInspect")} disabled={scanning} onClick={() => void startInspect()}>
                <ZapIcon className="size-4" />
              </IconButton>
              <IconButton label={t("actionSyncOmni")} onClick={() => void startOmniSync()}>
                <ActivityIcon className="size-4" />
              </IconButton>
            </>
          ) : null}
          <IconButton label={t("actionRefresh")} onClick={() => void refresh()}>
            <RefreshCwIcon className="size-4" />
          </IconButton>
          <Link
            to="/argos"
            title={t("actionOpenArgos")}
            aria-label={t("actionOpenArgos")}
            className="inline-flex size-8 items-center justify-center rounded-md border border-input bg-background text-foreground hover:bg-accent"
          >
            <FlaskConicalIcon className="size-4" />
          </Link>
        </div>
      </header>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard label={t("metricOpenAnomalies")} value={String(pipe?.open_tasks ?? 0)} />
        <MetricCard
          label={t("metricActiveAgents")}
          value={String(agents?.running_count ?? 0)}
          to="/mothowl/agents"
        />
        <MetricCard label={t("metricVerified")} value={String(pipe?.auto_verified_count ?? 0)} />
        <MetricCard
          label={t("metricMinTls")}
          value={minTls != null ? t("metricDays", { days: minTls }) : t("metricDash")}
        />
      </section>

      {agents && agents.needs_human_count > 0 ? (
        <section className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/45 bg-amber-500/10 px-3 py-2 text-xs text-amber-900 dark:text-amber-200">
          <span className="font-medium">
            {t("fleetNeedsActionBanner", { count: agents.needs_human_count })}
          </span>
          <Link to="/mothowl/agents" className="font-semibold underline">
            {t("fleetOpenQueue")}
          </Link>
        </section>
      ) : agents?.configured ? (
        <section className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-900 dark:text-emerald-200">
          <span>{t("fleetNoAction")}</span>
          <Link to="/mothowl/agents" className="font-medium underline">
            {t("fleetOpenQueue")}
          </Link>
        </section>
      ) : null}

      <section className="rounded-lg border border-border bg-card p-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-medium text-foreground">{t("governorAdaptiveTitle")}</span>
          <div className="flex flex-wrap items-center gap-2 text-muted-foreground">
            {adaptive?.backpressure ? (
              <span className="rounded-full bg-amber-500/15 px-2 py-0.5 font-medium text-amber-800 dark:text-amber-200">
                {t("governorBackpressure", { reason: adaptive.reason || "pressure" })}
              </span>
            ) : (
              <span className="rounded-full bg-emerald-500/12 px-2 py-0.5 font-medium text-emerald-800 dark:text-emerald-200">
                {t("governorAdaptiveMode")}
              </span>
            )}
            <span>{t("governorDailyUsed", { used: dailyUsed })}</span>
            <span>
              {perRepoCap === 0 ? t("governorPerRepoUnlimited") : t("governorPerRepo", { cap: perRepoCap })}
            </span>
            <span>{t("governorCooldown", { days: cooldownDays })}</span>
          </div>
        </div>
      </section>

      <section className="flex min-w-0 flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-medium">{t("anomaliesTitle")}</h2>
          <SearchField value={q} onChange={setQ} label={t("searchAnomalies")} />
        </div>
        <DataTable
          caption={t("anomaliesTitle")}
          data={visibleRows}
          columns={columns}
          getRowId={(row) => String(row.task.id)}
          selectable
          selectionResetKey={selectionResetKey}
          groupTabs={{
            items: groupTabItems,
            value: filters.domain || "__all__",
            "aria-label": t("colDomain"),
            onValueChange: (next) => setFilter("domain", next === "__all__" ? "" : next),
          }}
          selectionActions={({ selectedRows, clear }) => (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                void Promise.allSettled(selectedRows.map((row) => muteTaskItem(row.task))).then(() => {
                  clear();
                });
              }}
            >
              <VolumeXIcon aria-hidden />
              {t("actionBatchMute14d")}
            </Button>
          )}
          empty={
            <TableEmptyState
              totalCount={allRows.length}
              openOnlyActive={openOnlyActive}
              emptyLabel={t("anomaliesEmpty")}
              onShowAll={showAll}
              onReset={() => resetFilters(totalOpenCount, allRows.length)}
            />
          }
        />
      </section>
    </div>
  );
}

function MetricCard({ label, value, to }: { label: string; value: string; to?: string }) {
  const content = (
    <>
      <div className="truncate text-[11px] text-muted-foreground">{label}</div>
      <div className="mt-1 truncate font-mono text-xl font-semibold text-foreground">{value}</div>
    </>
  );
  const classes = "min-w-0 rounded-lg border border-border bg-card px-3.5 py-3";
  return to ? (
    <Link to={to} className={`${classes} hover:bg-accent`}>{content}</Link>
  ) : (
    <div className={classes}>{content}</div>
  );
}
