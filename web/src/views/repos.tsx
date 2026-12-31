import { useSession } from "@acahti/host/session";
import { RefreshCwIcon, SearchCodeIcon } from "lucide-react";
import { useCallback, useMemo } from "react";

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
import type { PolicyIssue, ReleaseCanary, RepoSnapshot } from "../types.ts";
import { IconButton, StatusBadge } from "./badges.tsx";

type RepoFilterKey = "branch" | "status" | "policy";
const REPO_FILTER_KEYS: readonly RepoFilterKey[] = ["branch", "status", "policy"];

type CanaryFilterKey = "repo" | "status";
const CANARY_FILTER_KEYS: readonly CanaryFilterKey[] = ["repo", "status"];
const CLOSED_CANARY_STATUSES = new Set(["pass", "ok", "approved", "done", "verified"]);

type RepoRow = {
  repo: RepoSnapshot;
  branchKey: string;
  issues: string[];
  policyKeys: string[];
  statusKey: "drifted" | "compliant";
};

type CanaryRow = {
  id: string;
  canary: ReleaseCanary;
  statusNorm: string;
  isOpen: boolean;
};

function formatPolicyIssue(issue: PolicyIssue): string {
  if (typeof issue === "string") return issue.trim();
  if (issue && typeof issue === "object") {
    const rule = typeof issue.rule === "string" ? issue.rule.trim() : "";
    const detail =
      typeof issue.detail === "string"
        ? issue.detail.trim()
        : typeof issue.title === "string"
          ? issue.title.trim()
          : "";
    if (rule && detail) return `${rule}: ${detail}`;
    return detail || rule;
  }
  return "";
}

function policyIssueToken(issue: PolicyIssue): string {
  if (typeof issue === "string") return issue.trim();
  if (issue && typeof issue === "object") {
    const rule = typeof issue.rule === "string" ? issue.rule.trim() : "";
    if (rule) return rule;
    const detail = typeof issue.detail === "string" ? issue.detail.trim() : "";
    if (detail) return detail;
    const title = typeof issue.title === "string" ? issue.title.trim() : "";
    if (title) return title;
  }
  return "";
}

function matchesRepoFilter(row: RepoRow, key: RepoFilterKey, value: string): boolean {
  switch (key) {
    case "branch":
      return row.branchKey === value;
    case "status":
      return value === OPEN_STATUS_VALUE ? row.statusKey === "drifted" : row.statusKey === value;
    case "policy":
      return row.policyKeys.includes(value);
  }
}

function canaryStatusLabel(status: string, t: ReturnType<typeof useT>): string {
  switch (status.toLowerCase()) {
    case "watching":
      return t("statusWatching");
    case "pending":
      return t("statusPending");
    case "fail":
    case "error":
    case "rejected":
      return t("statusFail");
    case "pass":
    case "ok":
    case "approved":
      return t("statusPass");
    default:
      return status;
  }
}

function matchesCanaryFilter(row: CanaryRow, key: CanaryFilterKey, value: string): boolean {
  switch (key) {
    case "repo":
      return row.canary.repo === value;
    case "status":
      return value === OPEN_STATUS_VALUE ? row.isOpen : row.statusNorm === value;
  }
}

export function ReposView() {
  const t = useT();
  const { me } = useSession();
  const { omni, refresh, startOptimize } = useMothowlData();

  const repoFilters = useTableUrlFilters<RepoFilterKey>({
    keys: REPO_FILTER_KEYS,
    statusKey: "status",
    defaultStatus: OPEN_STATUS_VALUE,
  });

  const canaryFilters = useTableUrlFilters<CanaryFilterKey>({
    keys: CANARY_FILTER_KEYS,
    statusKey: "status",
    prefix: "c_",
    defaultStatus: OPEN_STATUS_VALUE,
  });

  const allRepoRows = useMemo<RepoRow[]>(
    () =>
      (omni?.repo_matrix ?? []).map((repo) => {
        const pol = repo.policy ?? repo.policy_summary;
        const rawIssues = Array.isArray(pol?.issues) ? pol.issues : [];
        const issues = rawIssues.map(formatPolicyIssue).filter(Boolean);
        const issueTokens = rawIssues.map(policyIssueToken).filter(Boolean);
        const rulesEntries = Object.entries(pol?.rules ?? {});
        const failedRuleKeys = rulesEntries
          .filter(([, val]) => val === "fail" || val === "warn")
          .map(([k]) => k);
        const drifted =
          issues.length > 0 || failedRuleKeys.length > 0 || repo.health_score < 95;
        const policyKeys = Array.from(new Set([...issueTokens, ...failedRuleKeys]));
        return {
          repo,
          branchKey: repo.branch || "—",
          issues,
          policyKeys,
          statusKey: drifted ? "drifted" : "compliant",
        };
      }),
    [omni?.repo_matrix],
  );

  const totalDriftedCount = useMemo(
    () => allRepoRows.filter((row) => row.statusKey === "drifted").length,
    [allRepoRows],
  );

  const searchedRepos = useMemo(() => {
    const needle = repoFilters.q.trim().toLowerCase();
    if (!needle) return allRepoRows;
    return allRepoRows.filter((row) =>
      `${row.repo.repo} ${row.repo.branch} ${row.repo.latest_tag} ${row.issues.join(" ")}`
        .toLowerCase()
        .includes(needle),
    );
  }, [allRepoRows, repoFilters.q]);

  const keptReposBy = useCallback(
    (skip?: RepoFilterKey) =>
      searchedRepos.filter((row) =>
        REPO_FILTER_KEYS.every(
          (key) =>
            key === skip ||
            !repoFilters.filters[key] ||
            matchesRepoFilter(row, key, repoFilters.filters[key]),
        ),
      ),
    [searchedRepos, repoFilters.filters],
  );

  const visibleRepoRows = useMemo(() => keptReposBy(), [keptReposBy]);

  const branchCounts = useMemo(
    () => tally(keptReposBy("branch").map((row) => row.branchKey)),
    [keptReposBy],
  );
  const repoStatusRows = useMemo(() => keptReposBy("status"), [keptReposBy]);
  const repoStatusCounts = useMemo(
    () => tally(repoStatusRows.map((row) => row.statusKey)),
    [repoStatusRows],
  );
  const openRepoFacetCount = useMemo(
    () => repoStatusRows.filter((row) => row.statusKey === "drifted").length,
    [repoStatusRows],
  );
  const policyCounts = useMemo(
    () => tally(keptReposBy("policy").flatMap((row) => row.policyKeys)),
    [keptReposBy],
  );

  const branchOptions = useMemo(() => optionsFromCounts(branchCounts), [branchCounts]);
  const repoStatusOptions = useMemo<TableFilterOption[]>(() => {
    const opts: TableFilterOption[] = [
      { value: OPEN_STATUS_VALUE, label: t("statusFilterOpen"), count: openRepoFacetCount },
    ];
    const drifted = repoStatusCounts.get("drifted");
    if (drifted) {
      opts.push({ value: "drifted", label: t("statusDrifted"), count: drifted });
    }
    const compliant = repoStatusCounts.get("compliant");
    if (compliant) {
      opts.push({ value: "compliant", label: t("statusCompliant"), count: compliant });
    }
    return opts;
  }, [openRepoFacetCount, repoStatusCounts, t]);
  const policyOptions = useMemo(() => optionsFromCounts(policyCounts), [policyCounts]);

  const repoColumns = useMemo<DataTableColumnDef<RepoRow>[]>(
    () => [
      {
        id: "repo",
        enableSorting: false,
        header: t("colRepo"),
        cell: ({ row: { original } }) => (
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
            <span className="font-medium text-foreground">{original.repo.repo}</span>
            {original.repo.latest_tag ? (
              <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
                {original.repo.latest_tag}
              </span>
            ) : null}
          </div>
        ),
      },
      {
        id: "branch",
        enableSorting: false,
        header: () => (
          <TableOptionsFilter
            label={t("colBranch")}
            allLabel={t("filterAllBranches")}
            value={repoFilters.filters.branch}
            options={branchOptions}
            onChange={(value) => repoFilters.setFilter("branch", value)}
          />
        ),
        cell: ({ row: { original } }) => (
          <span className="font-mono text-[11px] text-muted-foreground">
            {original.branchKey}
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
            value={repoFilters.filters.status}
            options={repoStatusOptions}
            onChange={(value) => repoFilters.setFilter("status", value)}
          />
        ),
        cell: ({ row: { original } }) => (
          <StatusBadge
            status={original.statusKey === "drifted" ? "fail" : "pass"}
            label={original.statusKey === "drifted" ? t("statusDrifted") : t("statusCompliant")}
          />
        ),
      },
      {
        id: "health",
        accessorFn: (row) => row.repo.health_score,
        header: t("colHealth"),
        enableSorting: true,
        cell: ({ row: { original } }) => original.repo.health_score,
        meta: { align: "end", cellClassName: "font-mono text-xs tabular-nums" },
      },
      {
        id: "policy",
        enableSorting: false,
        header: () => (
          <TableOptionsFilter
            label={t("colPolicy")}
            allLabel={t("filterAllPolicies")}
            value={repoFilters.filters.policy}
            options={policyOptions}
            onChange={(value) => repoFilters.setFilter("policy", value)}
          />
        ),
        cell: ({ row: { original } }) => (
          <span className="block max-w-md truncate text-xs text-muted-foreground">
            {original.issues.length > 0 ? original.issues.join(" · ") : t("metricDash")}
          </span>
        ),
        meta: { cellClassName: "max-w-md" },
      },
    ],
    [t, repoFilters, branchOptions, repoStatusOptions, policyOptions],
  );

  const allCanaryRows = useMemo<CanaryRow[]>(
    () =>
      (omni?.canaries ?? []).map((canary, idx) => {
        const statusNorm = (canary.status || "pending").toLowerCase();
        return {
          id: `${canary.repo}:${canary.tag_or_sha}:${idx}`,
          canary,
          statusNorm,
          isOpen: !CLOSED_CANARY_STATUSES.has(statusNorm),
        };
      }),
    [omni?.canaries],
  );

  const totalOpenCanaryCount = useMemo(
    () => allCanaryRows.filter((row) => row.isOpen).length,
    [allCanaryRows],
  );

  const keptCanariesBy = useCallback(
    (skip?: CanaryFilterKey) =>
      allCanaryRows.filter((row) =>
        CANARY_FILTER_KEYS.every(
          (key) =>
            key === skip ||
            !canaryFilters.filters[key] ||
            matchesCanaryFilter(row, key, canaryFilters.filters[key]),
        ),
      ),
    [allCanaryRows, canaryFilters.filters],
  );

  const visibleCanaryRows = useMemo(() => keptCanariesBy(), [keptCanariesBy]);

  const canaryRepoCounts = useMemo(
    () => tally(keptCanariesBy("repo").map((row) => row.canary.repo)),
    [keptCanariesBy],
  );
  const canaryStatusRows = useMemo(() => keptCanariesBy("status"), [keptCanariesBy]);
  const canaryStatusCounts = useMemo(
    () => tally(canaryStatusRows.map((row) => row.statusNorm)),
    [canaryStatusRows],
  );
  const openCanaryFacetCount = useMemo(
    () => canaryStatusRows.filter((row) => row.isOpen).length,
    [canaryStatusRows],
  );

  const canaryRepoOptions = useMemo(() => optionsFromCounts(canaryRepoCounts), [canaryRepoCounts]);
  const canaryStatusOptions = useMemo<TableFilterOption[]>(
    () => [
      { value: OPEN_STATUS_VALUE, label: t("statusFilterOpen"), count: openCanaryFacetCount },
      ...optionsFromCounts(canaryStatusCounts, (val) => canaryStatusLabel(val, t)),
    ],
    [openCanaryFacetCount, canaryStatusCounts, t],
  );

  const canaryColumns = useMemo<DataTableColumnDef<CanaryRow>[]>(
    () => [
      {
        id: "repo",
        enableSorting: false,
        header: () => (
          <TableOptionsFilter
            label={t("colRepo")}
            allLabel={t("filterAllRepos")}
            value={canaryFilters.filters.repo}
            options={canaryRepoOptions}
            onChange={(value) => canaryFilters.setFilter("repo", value)}
          />
        ),
        cell: ({ row: { original } }) => (
          <span className="font-mono text-[11px] font-medium">{original.canary.repo}</span>
        ),
      },
      {
        id: "tag",
        enableSorting: false,
        header: t("colRevision"),
        cell: ({ row: { original } }) => (
          <span className="font-mono text-[11px] text-muted-foreground">
            {original.canary.tag_or_sha}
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
            value={canaryFilters.filters.status}
            options={canaryStatusOptions}
            onChange={(value) => canaryFilters.setFilter("status", value)}
          />
        ),
        cell: ({ row: { original } }) => <StatusBadge status={original.canary.status} />,
      },
      {
        id: "released_at",
        accessorFn: (row) => row.canary.released_at || "",
        header: t("colReleasedAt"),
        enableSorting: true,
        cell: ({ row: { original } }) => (
          <span className="font-mono text-[11px] text-muted-foreground">
            {original.canary.released_at || t("metricDash")}
          </span>
        ),
      },
    ],
    [t, canaryFilters, canaryRepoOptions, canaryStatusOptions],
  );

  const repoSelectionResetKey = `${repoFilters.q}|${REPO_FILTER_KEYS.map((k) => repoFilters.filters[k]).join("|")}`;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 lg:p-6">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div>
          <h1 className="text-base font-semibold tracking-tight">{t("titleRepos")}</h1>
          <p className="text-xs text-muted-foreground">{t("subtitleRepos")}</p>
        </div>
        <div className="flex items-center gap-1.5">
          {me?.admin ? (
            <IconButton label={t("actionOptimize")} onClick={() => void startOptimize()}>
              <SearchCodeIcon className="size-4" />
            </IconButton>
          ) : null}
          <IconButton label={t("actionRefresh")} onClick={() => void refresh()}>
            <RefreshCwIcon className="size-4" />
          </IconButton>
        </div>
      </header>

      <section className="flex min-w-0 flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {visibleRepoRows.length}/{allRepoRows.length}
          </span>
          <SearchField value={repoFilters.q} onChange={repoFilters.setQ} label={t("searchRepos")} />
        </div>
        <DataTable
          caption={t("titleRepos")}
          data={visibleRepoRows}
          columns={repoColumns}
          getRowId={(row) => row.repo.repo}
          selectable
          selectionResetKey={repoSelectionResetKey}
          empty={
            <TableEmptyState
              totalCount={allRepoRows.length}
              openOnlyActive={repoFilters.openOnlyActive}
              emptyLabel={t("reposEmpty")}
              onShowAll={repoFilters.showAll}
              onReset={() => repoFilters.resetFilters(totalDriftedCount, allRepoRows.length)}
            />
          }
        />
      </section>

      <section className="flex min-w-0 flex-col gap-2">
        <h2 className="text-sm font-medium">{t("canariesTitle")}</h2>
        <DataTable
          caption={t("canariesTitle")}
          density="compact"
          selectable={false}
          data={visibleCanaryRows}
          columns={canaryColumns}
          getRowId={(row) => row.id}
          empty={
            <TableEmptyState
              totalCount={allCanaryRows.length}
              openOnlyActive={canaryFilters.openOnlyActive}
              emptyLabel={t("canariesEmpty")}
              onShowAll={canaryFilters.showAll}
              onReset={() => canaryFilters.resetFilters(totalOpenCanaryCount, allCanaryRows.length)}
            />
          }
        />
      </section>
    </div>
  );
}
