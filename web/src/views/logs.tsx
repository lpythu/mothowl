import { BotIcon, PlusCircleIcon, RefreshCwIcon } from "lucide-react";
import { useState } from "react";

import { drilldownLogs } from "../api.ts";
import { useMothowlData } from "../context.tsx";
import { useT } from "../i18n/index.tsx";
import type { DrilldownLine, LogCluster } from "../types.ts";
import { IconButton, ItemLink } from "./badges.tsx";

type BucketFilter = "all" | "unexpected" | "expired" | "suppressed";

function parseTicketItemId(ticket?: string): number | null {
  if (!ticket) return null;
  const m = ticket.match(/^(?:I-)?(\d+)$/i);
  return m ? Number(m[1]) : null;
}

export function LogsView() {
  const t = useT();
  const { overview, runner, refresh, fileItemForFingerprint } = useMothowlData();
  const [filter, setFilter] = useState<BucketFilter>("all");
  const [selected, setSelected] = useState<LogCluster | null>(null);
  const [drillLoading, setDrillLoading] = useState(false);
  const [drillError, setDrillError] = useState("");
  const [drillLines, setDrillLines] = useState<DrilldownLine[]>([]);

  const findings = overview?.latest_inspection?.findings;
  const volumes = findings?.volumes ?? [];
  const noise = findings?.noise_evaluation ?? {};

  const rows: Array<{ bucket: Exclude<BucketFilter, "all">; cluster: LogCluster }> = [
    ...(noise.unexpected ?? []).map((c) => ({ bucket: "unexpected" as const, cluster: c })),
    ...(noise.expired ?? []).map((c) => ({ bucket: "expired" as const, cluster: c })),
    ...(noise.suppressed ?? []).map((c) => ({ bucket: "suppressed" as const, cluster: c })),
  ].filter((item) => filter === "all" || item.bucket === filter);

  async function openDrilldown(cluster: LogCluster) {
    setSelected(cluster);
    setDrillLoading(true);
    setDrillError("");
    setDrillLines([]);
    try {
      const res = await drilldownLogs({
        app: cluster.app,
        around_ts: cluster.last_ts ? Math.floor(cluster.last_ts) : undefined,
        window_s: 120,
      });
      setDrillLines(res.lines ?? []);
    } catch (err) {
      setDrillError((err as Error).message || "failed");
    } finally {
      setDrillLoading(false);
    }
  }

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
        <section className="min-w-0 rounded-lg border border-border bg-card">
          <div className="border-b border-border px-3 py-2.5 text-sm font-medium">{t("volumesTitle")}</div>
          {volumes.length === 0 ? (
            <p className="px-3 py-6 text-center text-xs text-muted-foreground">{t("volumesEmpty")}</p>
          ) : (
            <div className="divide-y divide-border text-xs">
              {volumes.slice(0, 12).map((v) => (
                <div key={v.app} className="flex items-center justify-between gap-2 px-3 py-2">
                  <span className="truncate font-mono">{v.app}</span>
                  <span className="font-mono text-muted-foreground">{v.count.toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="min-w-0 rounded-lg border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-3 py-2.5">
            <span className="text-sm font-medium">{t("drilldownTitle")}</span>
            {selected ? <span className="font-mono text-[11px] text-muted-foreground">{selected.app}</span> : null}
          </div>
          <div className="p-3 text-xs">
            {!selected ? (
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

      <section className="min-w-0 rounded-lg border border-border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-2.5">
          <h2 className="text-sm font-medium">{t("fingerprintsTitle")}</h2>
          <div className="flex flex-wrap items-center gap-1">
            {(["all", "unexpected", "expired", "suppressed"] as const).map((key) => {
              const labelKey =
                key === "all"
                  ? "filterAll"
                  : key === "unexpected"
                    ? "filterUnexpected"
                    : key === "expired"
                      ? "filterExpired"
                      : "filterSuppressed";
              const active = filter === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                    active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {t(labelKey)}
                </button>
              );
            })}
          </div>
        </div>
        {rows.length === 0 ? (
          <p className="px-3 py-8 text-center text-xs text-muted-foreground">{t("fingerprintsEmpty")}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead className="border-b border-border bg-muted/40 text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 font-medium">{t("colApp")}</th>
                  <th className="px-3 py-2 font-medium">{t("colStatus")}</th>
                  <th className="px-3 py-2 font-medium">{t("colCount")}</th>
                  <th className="px-3 py-2 font-medium">{t("colFingerprint")}</th>
                  <th className="px-3 py-2 font-medium">{t("colTemplate")}</th>
                  <th className="px-3 py-2 font-medium">{t("colTicket")}</th>
                  <th className="px-3 py-2 text-right font-medium">{t("colActions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map(({ bucket, cluster }) => {
                  const ticketId = parseTicketItemId(cluster.ticket);
                  const isExpired = bucket === "expired";
                  return (
                    <tr
                      key={`${bucket}-${cluster.fingerprint}-${cluster.app}`}
                      onClick={() => void openDrilldown(cluster)}
                      className={`cursor-pointer hover:bg-muted/40 ${isExpired ? "bg-amber-500/8" : ""}`}
                    >
                      <td className="px-3 py-2 font-mono text-[11px]">{cluster.app}</td>
                      <td className="px-3 py-2">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                            bucket === "unexpected"
                              ? "bg-destructive/12 text-destructive"
                              : isExpired
                                ? "bg-amber-500/20 text-amber-800 dark:text-amber-200"
                                : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {bucket === "unexpected"
                            ? t("filterUnexpected")
                            : isExpired
                              ? t("filterExpired")
                              : t("filterSuppressed")}
                        </span>
                      </td>
                      <td className="px-3 py-2 font-mono">{cluster.count}</td>
                      <td className="px-3 py-2 font-mono text-[11px] text-muted-foreground">
                        {cluster.fingerprint.slice(0, 12)}
                      </td>
                      <td className="max-w-md truncate px-3 py-2 font-mono text-[11px]">
                        {cluster.template || cluster.sample || "—"}
                      </td>
                      <td className="px-3 py-2" onClick={(e) => e.stopPropagation()}>
                        {ticketId ? (
                          <ItemLink itemId={ticketId} />
                        ) : cluster.ticket ? (
                          <span className="font-mono text-[11px] text-muted-foreground">{cluster.ticket}</span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-3 py-2 text-right" onClick={(e) => e.stopPropagation()}>
                        {bucket === "unexpected" || isExpired ? (
                          <div className="flex justify-end">
                            <IconButton
                              label={runner?.enabled ? t("actionDelegateRunner") : t("actionFileItem")}
                              onClick={() => void fileItemForFingerprint(cluster, bucket)}
                            >
                              {runner?.enabled ? (
                                <BotIcon className="size-3.5" />
                              ) : (
                                <PlusCircleIcon className="size-3.5" />
                              )}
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
