import { itemRef, useItemPreview } from "@acahti/host/items";
import { useSession } from "@acahti/host/session";
import {
  ActivityIcon,
  FlaskConicalIcon,
  RefreshCwIcon,
  VolumeXIcon,
  ZapIcon,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

import { acahtiItemIdFromRef } from "../acahti-item.ts";
import { useMothowlData } from "../context.tsx";
import { useT } from "../i18n/index.tsx";
import { TaskFollowupPill } from "../owl-followup.tsx";
import type { DispatchRow } from "../types.ts";
import {
  countByOverviewDomain,
  taskOverviewDomain,
  type OverviewDomain,
} from "../task-domains.ts";
import { AgentLink, AgentStateBadge, IconButton, TierBadge } from "./badges.tsx";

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
  const [domainFilter, setDomainFilter] = useState<OverviewDomain>("all");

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
  const quota = omni?.quota_usage ?? overview?.omni_summary?.quota ?? {};
  const activeTasks = (overview?.tasks ?? []).filter(
    (task) => task.runner_status !== "done" && task.runner_status !== "archived",
  );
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
  const minTls = overview?.latest_inspection?.min_tls_days;
  const scanning = Boolean(hb?.busy_op);
  const runnerBase = (overview?.runner?.benchyard_url ?? "").replace(/\/+$/, "");
  const runnerWs = overview?.runner?.workspace ?? "";
  const dailyUsed = quota.dispatched_today ?? quota.daily_dispatched ?? 0;
  const perRepoCap = quota.per_repo_open_pr_cap ?? omni?.settings.per_repo_open_pr_cap ?? 0;
  const cooldownDays = quota.dismiss_cooldown_days ?? omni?.settings.dismiss_cooldown_days ?? 14;
  const adaptive = agents?.adaptive;
  const domainCounts = countByOverviewDomain(activeTasks);
  const domainKeys: OverviewDomain[] = ["all", "probe_argos", "logs", "repos", "pipeline"];
  const filteredTasks =
    domainFilter === "all"
      ? activeTasks
      : activeTasks.filter((task) => taskOverviewDomain(task) === domainFilter);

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

      <section className="min-w-0 rounded-lg border border-border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-2.5">
          <h2 className="text-sm font-medium">{t("anomaliesTitle")}</h2>
          <div className="flex flex-wrap items-center gap-1">
            {domainKeys.map((key) => {
              const label =
                key === "all"
                  ? t("domainAll")
                  : key === "probe_argos"
                    ? t("domainProbeArgos")
                    : key === "logs"
                      ? t("domainLogs")
                      : key === "repos"
                        ? t("domainRepos")
                        : t("domainPipeline");
              const active = domainFilter === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setDomainFilter(key)}
                  className={`rounded-md px-2 py-1 text-[11px] font-medium ${
                    active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                  }`}
                >
                  {label} ({domainCounts[key]})
                </button>
              );
            })}
          </div>
        </div>
        {filteredTasks.length === 0 ? (
          <p className="px-3 py-8 text-center text-xs text-muted-foreground">{t("anomaliesEmpty")}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead className="border-b border-border bg-muted/40 text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 font-medium">{t("colTarget")}</th>
                  <th className="px-3 py-2 font-medium">{t("colIssue")}</th>
                  <th className="px-3 py-2 font-medium">{t("colLevel")}</th>
                  <th className="px-3 py-2 font-medium">{t("colHits")}</th>
                  <th className="px-3 py-2 font-medium">{t("colAgent")}</th>
                  <th className="px-3 py-2 text-right font-medium">{t("colActions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredTasks.map((task) => {
                  const dispatch =
                    dispatchByTaskId.get(task.id) ??
                    (task.session_id ? dispatchBySession.get(task.session_id) : undefined);
                  const fallbackUrl =
                    task.session_id && runnerBase && (task.workspace_id || runnerWs)
                      ? `${runnerBase}/w/${encodeURIComponent(task.workspace_id || runnerWs)}/s/${encodeURIComponent(task.session_id)}`
                      : undefined;
                  const agentUrl = dispatch?.session_url || fallbackUrl;
                  const agentState = dispatch?.state || (task.session_id ? task.runner_status : "");
                  const linkedItemId = acahtiItemIdFromRef(task.ref);
                  const domainKey = taskOverviewDomain(task);
                  const domainLabel =
                    domainKey === "probe_argos"
                      ? t("domainProbeArgos")
                      : domainKey === "logs"
                        ? t("domainLogs")
                        : domainKey === "repos"
                          ? t("domainRepos")
                          : t("domainPipeline");
                  return (
                    <tr key={task.id} className="hover:bg-muted/30">
                      <td className="px-3 py-2 font-mono text-[11px]">
                        <div className="flex flex-col gap-0.5">
                          <span>{task.target}</span>
                          <span className="w-fit rounded bg-muted px-1.5 py-0.5 text-[10px] font-sans text-muted-foreground">
                            {domainLabel}
                          </span>
                        </div>
                      </td>
                      <td className="max-w-md px-3 py-2">
                        <div className="truncate font-medium text-foreground">{task.title}</div>
                        <div className="truncate text-[11px] text-muted-foreground">{task.detail}</div>
                      </td>
                      <td className="px-3 py-2">
                        <TierBadge level={task.autonomy_level} />
                      </td>
                      <td className="px-3 py-2 font-mono">{task.hit_count}</td>
                      <td className="px-3 py-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {linkedItemId != null ? (
                            <button
                              type="button"
                              onClick={() => openItem(linkedItemId)}
                              aria-label={t("openAcahtiItemBtn", { ref: itemRef(linkedItemId) })}
                              className="inline-flex items-center rounded-md border border-primary/35 bg-primary/10 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-primary hover:bg-primary/20"
                            >
                              {itemRef(linkedItemId)}
                            </button>
                          ) : null}
                          {agentUrl ? (
                            <AgentLink url={agentUrl} refLabel={task.ref} />
                          ) : agentState ? (
                            linkedItemId == null ? (
                              <span className="font-mono text-[11px]">{task.ref}</span>
                            ) : null
                          ) : (
                            <TaskFollowupPill task={task} perRepoOpenPrCap={perRepoCap} />
                          )}
                          {agentState ? <AgentStateBadge state={agentState} /> : null}
                        </div>
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex items-center justify-end gap-1">
                          <IconButton label={t("actionMute14d")} onClick={() => void muteTaskItem(task)}>
                            <VolumeXIcon className="size-3.5" />
                          </IconButton>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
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
