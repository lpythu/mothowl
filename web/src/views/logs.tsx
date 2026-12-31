import { itemRef, useItemPreview } from "@acahti/host/items";
import { cn } from "cn";
import { RefreshCwIcon } from "lucide-react";
import { useCallback, useMemo, useState } from "react";

import { acahtiItemIdFromRef } from "../acahti-item.ts";
import { drilldownLogs } from "../api.ts";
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
import type { DrilldownLine, LogCluster, LogVolume } from "../types.ts";
import { IconButton, StatusBadge } from "./badges.tsx";

type BucketKey = "unexpected" | "expired" | "suppressed";
type FingerprintFilterKey = "app" | "status" | "ticket" | "agent";
const FP_FILTER_KEYS: readonly FingerprintFilterKey[] = ["app", "status", "ticket", "agent"];
const BUCKET_ORDER: readonly BucketKey[] = ["unexpected", "expired", "suppressed"];
const NO_RULE = "__none__";

type VolumeFilterKey = "app" | "status";
const VOL_FILTER_KEYS: readonly VolumeFilterKey[] = ["app", "status"];
const VOLUME_BREACH_THRESHOLD = 50000;

type FingerprintRow = {
  id: string;
  bucket: BucketKey;
  cluster: LogCluster;
  dedupKey: string;
  ticketKey: string;
  ticketItemId: number | null;
  agentKey: FollowupFilterKey;
};

type VolumeRow = {
  volume: LogVolume;
  statusKey: "breach" | "normal";
};

function bucketLabel(bucket: string, t: ReturnType<typeof useT>): string {
  switch (bucket) {
    case OPEN_STATUS_VALUE:
      return t("statusFilterOpen");
    case "unexpected":
      return t("filterUnexpected");
    case "expired":
      return t("filterExpired");
    case "suppressed":
      return t("filterSuppressed");
    default:
      return bucket;
  }
}

function matchesFpFilter(
  row: FingerprintRow,
  key: FingerprintFilterKey,
  value: string,
): boolean {
  switch (key) {
    case "app":
      return row.cluster.app === value;
    case "status":
      return value === OPEN_STATUS_VALUE
        ? row.bucket === "unexpected" || row.bucket === "expired"
        : row.bucket === value;
    case "ticket":
      return row.ticketKey === value;
    case "agent":
      return row.agentKey === value;
  }
}

function matchesVolFilter(row: VolumeRow, key: VolumeFilterKey, value: string): boolean {
  switch (key) {
    case "app":
      return row.volume.app === value;
    case "status":
      return value === OPEN_STATUS_VALUE ? row.statusKey === "breach" : row.statusKey === value;
  }
}

export function LogsView() {
  const t = useT();
  const openItem = useItemPreview();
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

  const fpFilters = useTableUrlFilters<FingerprintFilterKey>({
    keys: FP_FILTER_KEYS,
    statusKey: "status",
    defaultStatus: OPEN_STATUS_VALUE,
  });

  const volFilters = useTableUrlFilters<VolumeFilterKey>({
    keys: VOL_FILTER_KEYS,
    statusKey: "status",
    prefix: "v_",
    defaultStatus: OPEN_STATUS_VALUE,
  });

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedCluster, setSelectedCluster] = useState<LogCluster | null>(null);
  const [drillLoading, setDrillLoading] = useState(false);
  const [drillError, setDrillError] = useState("");
  const [drillLines, setDrillLines] = useState<DrilldownLine[]>([]);

  const findings = overview?.latest_inspection?.findings;
  const rawVolumes = findings?.volumes;
  const noise = findings?.noise_evaluation;

  const allFpRows = useMemo<FingerprintRow[]>(() => {
    const entries: Array<{ bucket: BucketKey; cluster: LogCluster }> = [
      ...(noise?.unexpected ?? []).map((cluster) => ({ bucket: "unexpected" as const, cluster })),
      ...(noise?.expired ?? []).map((cluster) => ({ bucket: "expired" as const, cluster })),
      ...(noise?.suppressed ?? []).map((cluster) => ({ bucket: "suppressed" as const, cluster })),
    ];
    return entries.map(({ bucket, cluster }) => {
      const dedupKey =
        bucket === "expired"
          ? `expired-noise:${cluster.fingerprint}`
          : `fp:${cluster.fingerprint}`;
      const ticket = (cluster.ticket || "").trim();
      return {
        id: `${bucket}:${cluster.app}:${cluster.fingerprint}`,
        bucket,
        cluster,
        dedupKey,
        ticketKey: ticket || NO_RULE,
        ticketItemId: acahtiItemIdFromRef(ticket),
        agentKey: resolveIndexedFollowupKey(dedupKey, taskIndex, runnerBase, runnerWs),
      };
    });
  }, [noise, taskIndex, runnerBase, runnerWs]);

  const totalOpenFpCount = useMemo(
    () => allFpRows.filter((r) => r.bucket === "unexpected" || r.bucket === "expired").length,
    [allFpRows],
  );

  const searchedFp = useMemo(() => {
    const needle = fpFilters.q.trim().toLowerCase();
    if (!needle) return allFpRows;
    return allFpRows.filter(({ cluster }) =>
      `${cluster.app} ${cluster.fingerprint} ${cluster.template ?? ""} ${cluster.sample ?? ""} ${cluster.ticket ?? ""}`
        .toLowerCase()
        .includes(needle),
    );
  }, [allFpRows, fpFilters.q]);

  const keptFpBy = useCallback(
    (skip?: FingerprintFilterKey) =>
      searchedFp.filter((row) =>
        FP_FILTER_KEYS.every(
          (key) => key === skip || !fpFilters.filters[key] || matchesFpFilter(row, key, fpFilters.filters[key]),
        ),
      ),
    [searchedFp, fpFilters.filters],
  );

  const visibleFpRows = useMemo(() => keptFpBy(), [keptFpBy]);

  const appCounts = useMemo(
    () => tally(keptFpBy("app").map((row) => row.cluster.app)),
    [keptFpBy],
  );
  const fpStatusRows = useMemo(() => keptFpBy("status"), [keptFpBy]);
  const fpStatusCounts = useMemo(() => tally(fpStatusRows.map((row) => row.bucket)), [fpStatusRows]);
  const openFpFacetCount = useMemo(
    () => fpStatusRows.filter((r) => r.bucket === "unexpected" || r.bucket === "expired").length,
    [fpStatusRows],
  );
  const ticketCounts = useMemo(
    () => tally(keptFpBy("ticket").map((row) => row.ticketKey)),
    [keptFpBy],
  );
  const agentCounts = useMemo(
    () => tally(keptFpBy("agent").map((row) => row.agentKey)),
    [keptFpBy],
  );

  const appOptions = useMemo(() => optionsFromCounts(appCounts), [appCounts]);
  const fpStatusOptions = useMemo<TableFilterOption[]>(() => {
    const opts: TableFilterOption[] = [
      { value: OPEN_STATUS_VALUE, label: t("statusFilterOpen"), count: openFpFacetCount },
    ];
    for (const bucket of BUCKET_ORDER) {
      const count = fpStatusCounts.get(bucket);
      if (count) {
        opts.push({ value: bucket, label: bucketLabel(bucket, t), count });
      }
    }
    return opts;
  }, [openFpFacetCount, fpStatusCounts, t]);
  const ticketOptions = useMemo(
    () =>
      optionsFromCounts(ticketCounts, (val) => (val === NO_RULE ? t("filterNoRule") : val)),
    [ticketCounts, t],
  );
  const agentOptions = useMemo(
    () => optionsFromCounts(agentCounts, (val) => followupFilterLabel(val, t, perRepoCap)),
    [agentCounts, t, perRepoCap],
  );

  const openDrilldown = useCallback(async (row: FingerprintRow) => {
    setSelectedId(row.id);
    setSelectedCluster(row.cluster);
    setDrillLoading(true);
    setDrillError("");
    setDrillLines([]);
    try {
      const res = await drilldownLogs({
        app: row.cluster.app,
        around_ts: row.cluster.last_ts ? Math.floor(row.cluster.last_ts) : undefined,
        window_s: 120,
      });
      setDrillLines(res.lines ?? []);
    } catch (err) {
      setDrillError((err as Error).message || "failed");
    } finally {
      setDrillLoading(false);
    }
  }, []);

  const fpColumns = useMemo<DataTableColumnDef<FingerprintRow>[]>(
    () => [
      {
        id: "app",
        enableSorting: false,
        header: () => (
          <TableOptionsFilter
            label={t("colApp")}
            allLabel={t("filterAllApps")}
            value={fpFilters.filters.app}
            options={appOptions}
            onChange={(value) => fpFilters.setFilter("app", value)}
          />
        ),
        cell: ({ row: { original } }) => (
          <span className="font-mono text-[11px]">{original.cluster.app}</span>
        ),
      },
      {
        id: "status",
        enableSorting: false,
        header: () => (
          <TableOptionsFilter
            label={t("colStatus")}
            allLabel={t("filterAllStatuses")}
            value={fpFilters.filters.status}
            options={fpStatusOptions}
            onChange={(value) => fpFilters.setFilter("status", value)}
          />
        ),
        cell: ({ row: { original } }) => (
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-[11px] font-medium",
              original.bucket === "unexpected"
                ? "bg-destructive/12 text-destructive"
                : original.bucket === "expired"
                  ? "bg-amber-500/20 text-amber-800 dark:text-amber-200"
                  : "bg-muted text-muted-foreground",
            )}
          >
            {bucketLabel(original.bucket, t)}
          </span>
        ),
      },
      {
        id: "count",
        accessorFn: (row) => row.cluster.count,
        header: t("colCount"),
        enableSorting: true,
        cell: ({ row: { original } }) => original.cluster.count,
        meta: { align: "end", cellClassName: "font-mono text-xs tabular-nums" },
      },
      {
        id: "fingerprint",
        enableSorting: false,
        header: t("colFingerprint"),
        cell: ({ row: { original } }) => (
          <span className="font-mono text-[11px] text-muted-foreground">
            {original.cluster.fingerprint.slice(0, 12)}
          </span>
        ),
      },
      {
        id: "template",
        enableSorting: false,
        header: t("colTemplate"),
        cell: ({ row: { original } }) => (
          <span className="block max-w-md truncate font-mono text-[11px]">
            {original.cluster.template || original.cluster.sample || t("metricDash")}
          </span>
        ),
        meta: { cellClassName: "max-w-md" },
      },
      {
        id: "ticket",
        enableSorting: false,
        header: () => (
          <TableOptionsFilter
            label={t("colTicket")}
            allLabel={t("filterAllRules")}
            value={fpFilters.filters.ticket}
            options={ticketOptions}
            onChange={(value) => fpFilters.setFilter("ticket", value)}
          />
        ),
        cell: ({ row: { original } }) =>
          original.ticketItemId != null ? (
            <button
              type="button"
              onClick={() => openItem(original.ticketItemId!)}
              aria-label={t("openAcahtiItemBtn", { ref: itemRef(original.ticketItemId) })}
              className="inline-flex items-center rounded-md border border-primary/35 bg-primary/10 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-primary hover:bg-primary/20"
            >
              {itemRef(original.ticketItemId)}
            </button>
          ) : original.cluster.ticket ? (
            <span className="font-mono text-[11px] text-muted-foreground">
              {original.cluster.ticket}
            </span>
          ) : (
            <span className="text-xs text-muted-foreground">{t("metricDash")}</span>
          ),
      },
      {
        id: "agent",
        enableSorting: false,
        header: () => (
          <TableOptionsFilter
            label={t("colAgent")}
            allLabel={t("filterAllAgents")}
            value={fpFilters.filters.agent}
            options={agentOptions}
            onChange={(value) => fpFilters.setFilter("agent", value)}
          />
        ),
        cell: ({ row: { original } }) => (
          <OwlFollowupCell
            dedupKey={original.dedupKey}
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
      fpFilters,
      appOptions,
      fpStatusOptions,
      ticketOptions,
      agentOptions,
      openItem,
      taskIndex,
      runnerBase,
      runnerWs,
      perRepoCap,
    ],
  );

  const allVolRows = useMemo<VolumeRow[]>(
    () =>
      (rawVolumes ?? []).map((volume) => {
        const linked = taskIndex.get(`opt:log-volume:${volume.app}`);
        const isBreach = volume.count >= VOLUME_BREACH_THRESHOLD || isTaskOpen(linked?.task);
        return { volume, statusKey: isBreach ? "breach" : "normal" };
      }),
    [rawVolumes, taskIndex],
  );

  const totalOpenVolCount = useMemo(
    () => allVolRows.filter((row) => row.statusKey === "breach").length,
    [allVolRows],
  );

  const keptVolBy = useCallback(
    (skip?: VolumeFilterKey) =>
      allVolRows.filter((row) =>
        VOL_FILTER_KEYS.every(
          (key) => key === skip || !volFilters.filters[key] || matchesVolFilter(row, key, volFilters.filters[key]),
        ),
      ),
    [allVolRows, volFilters.filters],
  );

  const visibleVolRows = useMemo(() => keptVolBy(), [keptVolBy]);

  const volAppCounts = useMemo(
    () => tally(keptVolBy("app").map((row) => row.volume.app)),
    [keptVolBy],
  );
  const volStatusRows = useMemo(() => keptVolBy("status"), [keptVolBy]);
  const volStatusCounts = useMemo(
    () => tally(volStatusRows.map((row) => row.statusKey)),
    [volStatusRows],
  );
  const openVolFacetCount = useMemo(
    () => volStatusRows.filter((row) => row.statusKey === "breach").length,
    [volStatusRows],
  );

  const volAppOptions = useMemo(() => optionsFromCounts(volAppCounts), [volAppCounts]);
  const volStatusOptions = useMemo<TableFilterOption[]>(() => {
    const opts: TableFilterOption[] = [
      { value: OPEN_STATUS_VALUE, label: t("statusFilterOpen"), count: openVolFacetCount },
    ];
    const breachCount = volStatusCounts.get("breach");
    if (breachCount) {
      opts.push({ value: "breach", label: t("statusVolumeBreach"), count: breachCount });
    }
    const normalCount = volStatusCounts.get("normal");
    if (normalCount) {
      opts.push({ value: "normal", label: t("statusVolumeNormal"), count: normalCount });
    }
    return opts;
  }, [openVolFacetCount, volStatusCounts, t]);

  const volColumns = useMemo<DataTableColumnDef<VolumeRow>[]>(
    () => [
      {
        id: "app",
        enableSorting: false,
        header: () => (
          <TableOptionsFilter
            label={t("colApp")}
            allLabel={t("filterAllApps")}
            value={volFilters.filters.app}
            options={volAppOptions}
            onChange={(value) => volFilters.setFilter("app", value)}
          />
        ),
        cell: ({ row: { original } }) => (
          <span className="font-mono text-[11px]">{original.volume.app}</span>
        ),
      },
      {
        id: "status",
        enableSorting: false,
        header: () => (
          <TableOptionsFilter
            label={t("colStatus")}
            allLabel={t("filterAllStatuses")}
            value={volFilters.filters.status}
            options={volStatusOptions}
            onChange={(value) => volFilters.setFilter("status", value)}
          />
        ),
        cell: ({ row: { original } }) => (
          <StatusBadge
            status={original.statusKey === "breach" ? "fail" : "pass"}
            label={
              original.statusKey === "breach" ? t("statusVolumeBreach") : t("statusVolumeNormal")
            }
          />
        ),
      },
      {
        id: "count",
        accessorFn: (row) => row.volume.count,
        header: t("colCount"),
        enableSorting: true,
        cell: ({ row: { original } }) => original.volume.count.toLocaleString(),
        meta: { align: "end", cellClassName: "font-mono text-xs tabular-nums" },
      },
    ],
    [t, volFilters, volAppOptions, volStatusOptions],
  );

  const fpSelectionResetKey = `${fpFilters.q}|${FP_FILTER_KEYS.map((k) => fpFilters.filters[k]).join("|")}`;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 lg:p-6">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div>
          <h1 className="text-base font-semibold tracking-tight">{t("titleLogs")}</h1>
          <p className="text-xs text-muted-foreground">{t("subtitleLogs")}</p>
        </div>
        <IconButton label={t("actionRefresh")} onClick={() => void refresh()}>
          <RefreshCwIcon className="size-4" />
        </IconButton>
      </header>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="flex min-w-0 flex-col gap-2">
          <h2 className="text-sm font-medium">{t("volumesTitle")}</h2>
          <DataTable
            caption={t("volumesTitle")}
            density="compact"
            selectable={false}
            data={visibleVolRows}
            columns={volColumns}
            getRowId={(row) => row.volume.app}
            empty={
              <TableEmptyState
                totalCount={allVolRows.length}
                openOnlyActive={volFilters.openOnlyActive}
                emptyLabel={t("volumesEmpty")}
                onShowAll={volFilters.showAll}
                onReset={() => volFilters.resetFilters(totalOpenVolCount, allVolRows.length)}
              />
            }
          />
        </section>

        <section className="min-w-0 rounded-lg border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-3 py-2.5">
            <span className="text-sm font-medium">{t("drilldownTitle")}</span>
            {selectedCluster ? (
              <span className="font-mono text-[11px] text-muted-foreground">
                {selectedCluster.app}
              </span>
            ) : null}
          </div>
          <div className="p-3 text-xs">
            {!selectedCluster ? (
              <p className="text-muted-foreground">{t("drilldownHint")}</p>
            ) : drillLoading ? (
              <p className="text-muted-foreground">{t("drilldownLoading")}</p>
            ) : drillError ? (
              <p className="text-destructive">{drillError}</p>
            ) : drillLines.length === 0 ? (
              <p className="text-muted-foreground">{t("drilldownEmpty")}</p>
            ) : (
              <div className="max-h-60 space-y-1 overflow-y-auto rounded-md bg-muted/40 p-2 font-mono text-[11px]">
                {drillLines.map((ln, idx) => (
                  <div key={`${ln.timestamp}-${idx}`} className="break-all">
                    <span className="text-muted-foreground">{ln.timestamp}</span>{" "}
                    <span>{ln.line}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      <section className="flex min-w-0 flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-medium">{t("fingerprintsTitle")}</h2>
          <SearchField
            value={fpFilters.q}
            onChange={fpFilters.setQ}
            label={t("searchFingerprints")}
          />
        </div>
        <DataTable
          caption={t("fingerprintsTitle")}
          data={visibleFpRows}
          columns={fpColumns}
          getRowId={(row) => row.id}
          selectable
          selectionResetKey={fpSelectionResetKey}
          highlightedRowId={selectedId}
          onRowClick={(row) => void openDrilldown(row)}
          rowClassName={(row) =>
            cn("cursor-pointer", row.bucket === "expired" && "bg-amber-500/8")
          }
          empty={
            <TableEmptyState
              totalCount={allFpRows.length}
              openOnlyActive={fpFilters.openOnlyActive}
              emptyLabel={t("fingerprintsEmpty")}
              onShowAll={fpFilters.showAll}
              onReset={() => fpFilters.resetFilters(totalOpenFpCount, allFpRows.length)}
            />
          }
        />
      </section>
    </div>
  );
}
