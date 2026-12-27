import { BarChart3Icon, BotIcon, FlaskConicalIcon, RefreshCwIcon } from "lucide-react";
import { Link } from "react-router-dom";

import { useMothowlData } from "../context.tsx";
import { useT } from "../i18n/index.tsx";
import { IconButton, StatusBadge } from "./badges.tsx";

export function ProbesView() {
  const t = useT();
  const { overview, spinningUpKey, refresh, spinupForProbe } = useMothowlData();
  const instances = overview?.instances ?? [];
  const cases = overview?.latest_inspection?.report?.cases ?? [];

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
                  {inst.min_tls_days != null ? `TLS ${t("metricDays", { days: inst.min_tls_days })}` : t("metricDash")}
                </span>
              </div>
            </div>
          ))}
        </section>
      ) : null}

      <section className="min-w-0 rounded-lg border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border px-3 py-2.5">
          <h2 className="text-sm font-medium">{t("probesTitle")}</h2>
          <span className="font-mono text-xs text-muted-foreground">{cases.length}</span>
        </div>
        {cases.length === 0 ? (
          <p className="px-3 py-8 text-center text-xs text-muted-foreground">{t("probesEmpty")}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead className="border-b border-border bg-muted/40 text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 font-medium">{t("colTarget")}</th>
                  <th className="px-3 py-2 font-medium">{t("colStatus")}</th>
                  <th className="px-3 py-2 font-medium">{t("colLatency")}</th>
                  <th className="px-3 py-2 font-medium">{t("colTls")}</th>
                  <th className="px-3 py-2 font-medium">{t("colIssue")}</th>
                  <th className="px-3 py-2 text-right font-medium">{t("colActions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {cases.map((c) => {
                  const tls = c.metrics?.tls_days_remaining;
                  const needsAgent = c.status === "fail" || (tls != null && tls < 21);
                  const busy = spinningUpKey === `probe:${c.id}`;
                  return (
                    <tr key={c.id} className="hover:bg-muted/30">
                      <td className="px-3 py-2 font-medium">{c.title}</td>
                      <td className="px-3 py-2">
                        <StatusBadge status={c.status} />
                      </td>
                      <td className="px-3 py-2 font-mono">{t("metricSeconds", { sec: (c.elapsed_s ?? 0).toFixed(2) })}</td>
                      <td className="px-3 py-2 font-mono">
                        {tls != null ? t("metricDays", { days: tls }) : t("metricDash")}
                      </td>
                      <td className="max-w-md truncate px-3 py-2 text-muted-foreground">{c.error || c.summary}</td>
                      <td className="px-3 py-2 text-right">
                        {needsAgent ? (
                          <div className="flex justify-end">
                            <IconButton
                              label={t("actionSpinupAgent")}
                              disabled={busy}
                              onClick={() => void spinupForProbe(c)}
                            >
                              <BotIcon className="size-3.5" />
                            </IconButton>
                          </div>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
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
