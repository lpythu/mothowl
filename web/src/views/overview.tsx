import { useSession } from "@acahti/host/session";
import {
  ActivityIcon,
  BotIcon,
  FlaskConicalIcon,
  PlayIcon,
  RefreshCwIcon,
  VolumeXIcon,
  ZapIcon,
} from "lucide-react";
import { Link } from "react-router-dom";

import { useMothowlData } from "../context.tsx";
import { useT } from "../i18n/index.tsx";
import { AgentLink, AgentStateBadge, IconButton, TierBadge } from "./badges.tsx";

export function OverviewView() {
  const t = useT();
  const { me } = useSession();
  const {
    overview,
    omni,
    agents,
    loading,
    error,
    spinningUpKey,
    refresh,
    startInspect,
    startOmniSync,
    spinupForTask,
    muteTaskItem,
  } = useMothowlData();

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
  const liveAgents = (agents?.agents ?? []).filter((a) => a.state === "running" || a.state === "waiting");
  const minTls = overview?.latest_inspection?.min_tls_days;
  const scanning = Boolean(hb?.busy_op);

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
          value={String(agents?.active_count ?? pipe?.active_sessions ?? 0)}
        />
        <MetricCard label={t("metricVerified")} value={String(pipe?.auto_verified_count ?? 0)} />
        <MetricCard
          label={t("metricMinTls")}
          value={minTls != null ? t("metricDays", { days: minTls }) : t("metricDash")}
        />
      </section>

      <section className="min-w-0 rounded-lg border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border px-3 py-2.5">
          <h2 className="flex items-center gap-1.5 text-sm font-medium">
            <BotIcon className="size-4" />
            {t("liveAgentsStripTitle")}
          </h2>
          <Link to="/mothowl/agents" className="text-xs font-medium text-primary hover:underline">
            {t("actionOpenAgentsFleet")}
          </Link>
        </div>
        {liveAgents.length === 0 ? (
          <p className="px-3 py-4 text-xs text-muted-foreground">{t("liveAgentsStripEmpty")}</p>
        ) : (
          <div className="divide-y divide-border">
            {liveAgents.slice(0, 5).map((ag) => (
              <Link
                key={ag.session_id}
                to={`/mothowl/agents?session=${encodeURIComponent(ag.session_id)}`}
                className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs hover:bg-muted/40"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-medium">
                      {ag.task?.ref || ag.session_id.slice(0, 8)}
                    </span>
                    <span className="truncate font-medium text-foreground">{ag.title}</span>
                  </div>
                  <div className="truncate font-mono text-[11px] text-muted-foreground">
                    {ag.active_command ? `▶ ${ag.active_command}` : ag.current_activity || "—"}
                  </div>
                </div>
                <AgentStateBadge state={ag.state} />
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-lg border border-border bg-card p-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-medium text-foreground">{t("governorTitle")}</span>
          <div className="flex flex-wrap items-center gap-3 text-muted-foreground">
            <span>
              {t("governorDaily", {
                used: quota.daily_dispatched ?? 0,
                budget: quota.daily_budget ?? omni?.settings.daily_dispatch_budget ?? 3,
              })}
            </span>
            <span>
              {t("governorPerRepo", {
                cap: quota.per_repo_open_pr_cap ?? omni?.settings.per_repo_open_pr_cap ?? 1,
              })}
            </span>
            <span>
              {t("governorCooldown", {
                days: quota.dismiss_cooldown_days ?? omni?.settings.dismiss_cooldown_days ?? 14,
              })}
            </span>
          </div>
        </div>
      </section>

      <section className="min-w-0 rounded-lg border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border px-3 py-2.5">
          <h2 className="text-sm font-medium">{t("anomaliesTitle")}</h2>
          <span className="font-mono text-xs text-muted-foreground">{activeTasks.length}</span>
        </div>
        {activeTasks.length === 0 ? (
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
                {activeTasks.map((task) => {
                  const busy = spinningUpKey === `task:${task.id}`;
                  return (
                    <tr key={task.id} className="hover:bg-muted/30">
                      <td className="px-3 py-2 font-mono text-[11px]">{task.target}</td>
                      <td className="max-w-md px-3 py-2">
                        <div className="truncate font-medium text-foreground">{task.title}</div>
                        <div className="truncate text-[11px] text-muted-foreground">{task.detail}</div>
                      </td>
                      <td className="px-3 py-2">
                        <TierBadge level={task.autonomy_level} />
                      </td>
                      <td className="px-3 py-2 font-mono">{task.hit_count}</td>
                      <td className="px-3 py-2">
                        <AgentLink
                          sessionId={task.session_id}
                          refLabel={task.ref}
                          state={task.session_id ? task.runner_status : null}
                        />
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex items-center justify-end gap-1">
                          {task.session_id &&
                          (task.runner_status === "running" || task.runner_status === "blocked") ? (
                            <Link
                              to={`/mothowl/agents?session=${encodeURIComponent(task.session_id)}`}
                              title={t("actionWatchAgent")}
                              aria-label={t("actionWatchAgent")}
                              className="inline-flex size-8 items-center justify-center rounded-md border border-primary/40 bg-primary/10 text-primary hover:bg-primary/20"
                            >
                              <BotIcon className="size-3.5" />
                            </Link>
                          ) : (
                            <IconButton
                              label={t("actionSpinupAgent")}
                              disabled={busy}
                              onClick={() => void spinupForTask(task)}
                            >
                              <PlayIcon className="size-3.5" />
                            </IconButton>
                          )}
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

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-lg border border-border bg-card px-3.5 py-3">
      <div className="truncate text-[11px] text-muted-foreground">{label}</div>
      <div className="mt-1 truncate font-mono text-xl font-semibold text-foreground">{value}</div>
    </div>
  );
}
