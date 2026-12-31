import { BarChart3Icon, FlaskConicalIcon, RefreshCwIcon } from "lucide-react";
import { useCallback, useMemo } from "react";
import { Link } from "react-router-dom";

import { DataTable } from "@/components/common/data-table";
import { SearchField } from "@/components/common/search-field";
import {
  OPEN_STATUS_VALUE,
  TableEmptyState,
  optionsFromCounts,
  tally,
  useTableUrlFilters,
} from "@/components/common/table-filters";
import { TableOptionsFilter, type TableFilterOption } from "@/components/common/table-header";
import type { DataTableColumnDef } from "@/components/dashboardblocks/data-table";
import { useMothowlData } from "../context.tsx";
import { useT } from "../i18n/index.tsx";
import {
  buildTaskIndex,
  followupFilterLabel,
  isTaskOpen,
  OwlFollowupCell,
  resolveIndexedFollowupKey,
  type FollowupFilterKey,
} from "../owl-followup.tsx";
import type { ProbeCase } from "../types.ts";
import { IconButton, StatusBadge } from "./badges.tsx";

type ProbeFilterKey = "group" | "status" | "agent";
const FILTER_KEYS: readonly ProbeFilterKey[] = ["group", "status", "agent"];
const STATUS_ORDER = ["fail", "pending", "pass", "skip"] as const;
type NormalizedProbeStatus = (typeof STATUS_ORDER)[number];

type ProbeRow = {
  probe: ProbeCase;
  groupKey: string;
  statusKey: NormalizedProbeStatus;
  hasOpenTask: boolean;
  agentKey: FollowupFilterKey;
};

function resolveProbeStatus(status: string): NormalizedProbeStatus {
  const norm = (status || "").toLowerCase();
  if (norm === "fail" || norm === "error" || norm === "rejected") return "fail";
  if (norm === "pending") return "pending";
  if (norm === "pass" || norm === "ok" || norm === "approved") return "pass";
  return "skip";
}

function probeStatusLabel(status: string, t: ReturnType<typeof useT>): string {
  switch (status) {
    case OPEN_STATUS_VALUE:
      return t("statusFilterOpen");
    case "fail":
      return t("statusFail");
    case "pending":
      return t("statusPending");
    case "pass":
      return t("statusPass");
    case "skip":
      return t("statusSkip");
    default:
      return status;
  }
}

function matchesProbeFilter(row: ProbeRow, key: ProbeFilterKey, value: string): boolean {
  switch (key) {
    case "group":
      return row.groupKey === value;
    case "status":
      return value === OPEN_STATUS_VALUE
        ? row.statusKey === "fail" || row.statusKey === "pending" || row.hasOpenTask
        : row.statusKey === value;
    case "agent":
      return row.agentKey === value;
  }
}

export function ProbesView() {
  const t = useT();
  const { overview, omni, agents, refresh } = useMothowlData();
  const runnerBase = (overview?.runner?.benchyard_url ?? "").replace(/\/+$/, "");
  const runnerWs = overview?.runner?.workspace ?? "";
  const perRepoCap =
    omni?.quota_usage?.per_repo_open_pr_cap ??
    overview?.omni_summary?.quota?.per_repo_open_pr_cap ??
    omni?.settings.per_repo_open_pr_cap ??
    0;

  const taskIndex = useMemo(
    () => buildTaskIndex(overview?.tasks, agents?.dispatches),
    [overview?.tasks, agents?.dispatches],
  );

  const { q, setQ, filters, setFilter, openOnlyActive, showAll, resetFilters } =
    useTableUrlFilters<ProbeFilterKey>({
      keys: FILTER_KEYS,
      statusKey: "status",
      defaultStatus: OPEN_STATUS_VALUE,
    });

  const instances = overview?.instances ?? [];
  const rawCases = overview?.latest_inspection?.report?.cases;

  const allRows = useMemo<ProbeRow[]>(
    () =>
      (rawCases ?? []).map((probe) => {
        const dedupKey = `inspect:${probe.id}`;
        const linked = taskIndex.get(dedupKey);
        return {
          probe,
          groupKey: probe.metrics?.instance || probe.group || "default",
          statusKey: resolveProbeStatus(probe.status),
          hasOpenTask: isTaskOpen(linked?.task),
          agentKey: resolveIndexedFollowupKey(dedupKey, taskIndex, runnerBase, runnerWs),
        };
      }),
    [rawCases, taskIndex, runnerBase, runnerWs],
  );

  const totalOpenCount = useMemo(
    () =>
      allRows.filter(
        (row) => row.statusKey === "fail" || row.statusKey === "pending" || row.hasOpenTask,
      ).length,
    [allRows],
  );

  const searched = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return allRows;
    return allRows.filter(({ probe, groupKey }) =>
      `${probe.id} ${probe.title} ${groupKey} ${probe.error} ${probe.summary}`
        .toLowerCase()
        .includes(needle),
    );
  }, [allRows, q]);

  const keptBy = useCallback(
    (skip?: ProbeFilterKey) =>
      searched.filter((row) =>
        FILTER_KEYS.every(
          (key) => key === skip || !filters[key] || matchesProbeFilter(row, key, filters[key]),
        ),
      ),
    [searched, filters],
  );

  const visibleRows = useMemo(() => keptBy(), [keptBy]);

  const groupCounts = useMemo(
    () => tally(keptBy("group").map((row) => row.groupKey)),
    [keptBy],
  );
  const statusRows = useMemo(() => keptBy("status"), [keptBy]);
  const statusCounts = useMemo(() => tally(statusRows.map((row) => row.statusKey)), [statusRows]);
  const openFacetCount = useMemo(
    () =>
      statusRows.filter(
        (row) => row.statusKey === "fail" || row.statusKey === "pending" || row.hasOpenTask,
      ).length,
    [statusRows],
  );
  const agentCounts = useMemo(
    () => tally(keptBy("agent").map((row) => row.agentKey)),
    [keptBy],
  );

  const groupOptions = useMemo(() => optionsFromCounts(groupCounts), [groupCounts]);
  const statusOptions = useMemo<TableFilterOption[]>(() => {
    const opts: TableFilterOption[] = [
      { value: OPEN_STATUS_VALUE, label: t("statusFilterOpen"), count: openFacetCount },
    ];
    for (const st of STATUS_ORDER) {
      const count = statusCounts.get(st);
      if (count) {
        opts.push({ value: st, label: probeStatusLabel(st, t), count });
      }
    }
    return opts;
  }, [openFacetCount, statusCounts, t]);
  const agentOptions = useMemo(
    () => optionsFromCounts(agentCounts, (val) => followupFilterLabel(val, t, perRepoCap)),
    [agentCounts, t, perRepoCap],
  );

  const columns = useMemo<DataTableColumnDef<ProbeRow>[]>(
    () => [
      {
        id: "target",
        enableSorting: false,
        header: t("colTarget"),
        cell: ({ row: { original } }) => (
          <span className="text-xs font-medium text-foreground">{original.probe.title}</span>
        ),
      },
      {
        id: "group",
        enableSorting: false,
        header: () => (
          <TableOptionsFilter
            label={t("colGroup")}
            allLabel={t("filterAllGroups")}
            value={filters.group}
            options={groupOptions}
            onChange={(value) => setFilter("group", value)}
          />
        ),
        cell: ({ row: { original } }) => (
          <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
            {original.groupKey}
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
        cell: ({ row: { original } }) => <StatusBadge status={original.probe.status} />,
      },
      {
        id: "latency",
        accessorFn: (row) => row.probe.elapsed_s ?? 0,
        header: t("colLatency"),
        enableSorting: true,
        cell: ({ row: { original } }) =>
          t("metricSeconds", { sec: (original.probe.elapsed_s ?? 0).toFixed(2) }),
        meta: { align: "end", cellClassName: "font-mono text-xs tabular-nums" },
      },
      {
        id: "tls",
        accessorFn: (row) => row.probe.metrics?.tls_days_remaining ?? Number.POSITIVE_INFINITY,
        header: t("colTls"),
        enableSorting: true,
        cell: ({ row: { original } }) => {
          const tls = original.probe.metrics?.tls_days_remaining;
          return tls != null ? t("metricDays", { days: tls }) : t("metricDash");
        },
        meta: { align: "end", cellClassName: "font-mono text-xs tabular-nums" },
      },
      {
        id: "issue",
        enableSorting: false,
        header: t("colIssue"),
        cell: ({ row: { original } }) => (
          <span className="block max-w-md truncate text-xs text-muted-foreground">
            {original.probe.error || original.probe.summary}
          </span>
        ),
        meta: { cellClassName: "max-w-md" },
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
          <OwlFollowupCell
            dedupKey={`inspect:${original.probe.id}`}
            index={taskIndex}
            runnerBase={runnerBase}
            runnerWs={runnerWs}
            perRepoOpenPrCap={perRepoCap}
          />
        ),
      },
    ],
    [
      t,
      filters,
      setFilter,
      groupOptions,
      statusOptions,
      agentOptions,
      taskIndex,
      runnerBase,
      runnerWs,
      perRepoCap,
    ],
  );

  const selectionResetKey = `${q}|${FILTER_KEYS.map((k) => filters[k]).join("|")}`;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 lg:p-6">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div>
          <h1 className="text-base font-semibold tracking-tight">{t("titleProbes")}</h1>
          <p className="text-xs text-muted-foreground">{t("subtitleProbes")}</p>
        </div>
        <div className="flex items-center gap-1.5">
          <Link
            to="/argos"
            title={t("actionOpenArgos")}
            aria-label={t("actionOpenArgos")}
            className="inline-flex size-8 items-center justify-center rounded-md border border-input bg-background text-foreground hover:bg-accent"
          >
            <FlaskConicalIcon className="size-4" />
          </Link>
          <Link
            to="/metrics"
            title={t("actionOpenMetrics")}
            aria-label={t("actionOpenMetrics")}
            className="inline-flex size-8 items-center justify-center rounded-md border border-input bg-background text-foreground hover:bg-accent"
          >
            <BarChart3Icon className="size-4" />
          </Link>
          <IconButton label={t("actionRefresh")} onClick={() => void refresh()}>
            <RefreshCwIcon className="size-4" />
          </IconButton>
        </div>
      </header>

      {instances.length > 0 ? (
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {instances.map((inst) => (
            <div key={inst.id} className="min-w-0 rounded-lg border border-border bg-card p-3">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium">{inst.name}</div>
                  <div className="truncate text-[11px] text-muted-foreground">{inst.transport}</div>
                </div>
                <StatusBadge status={inst.status} />
              </div>
              <div className="mt-2 flex items-center gap-3 font-mono text-[11px] text-muted-foreground">
                <span>
                  {inst.pass_count}/{inst.total_count}
                </span>
                <span>{t("metricSeconds", { sec: inst.max_latency_s.toFixed(2) })}</span>
                <span>
                  {inst.min_tls_days != null
                    ? `TLS ${t("metricDays", { days: inst.min_tls_days })}`
                    : t("metricDash")}
                </span>
              </div>
            </div>
          ))}
        </section>
      ) : null}

      <section className="flex min-w-0 flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-medium">{t("probesTitle")}</h2>
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
              {visibleRows.length}/{allRows.length}
            </span>
          </div>
          <SearchField value={q} onChange={setQ} label={t("searchProbes")} />
        </div>
        <DataTable
          caption={t("probesTitle")}
          data={visibleRows}
          columns={columns}
          getRowId={(row) => row.probe.id}
          selectable
          selectionResetKey={selectionResetKey}
          empty={
            <TableEmptyState
              totalCount={allRows.length}
              openOnlyActive={openOnlyActive}
              emptyLabel={t("probesEmpty")}
              onShowAll={showAll}
              onReset={() => resetFilters(totalOpenCount, allRows.length)}
            />
          }
        />
      </section>
    </div>
  );
}
