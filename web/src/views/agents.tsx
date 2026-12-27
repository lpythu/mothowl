import {
  ArchiveIcon,
  BotIcon,
  CircleStopIcon,
  ExternalLinkIcon,
  FileDiffIcon,
  PauseIcon,
  PlusIcon,
  RefreshCwIcon,
  SendIcon,
  TerminalIcon,
  XIcon,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "sonner";

import {
  archiveAgent,
  fetchAgentDetail,
  fetchAgentDiff,
  steerAgent,
  stopAgent,
} from "../api.ts";
import { useMothowlData } from "../context.tsx";
import { useT } from "../i18n/index.tsx";
import type { AgentDetail, AgentSummary } from "../types.ts";
import { AgentStateBadge, IconButton, TierBadge } from "./badges.tsx";

function safeExternalUrl(raw?: string): string {
  const s = (raw || "").trim();
  if (!s) return "";
  try {
    const u = new URL(s);
    if (u.protocol === "https:") return u.toString();
    if (u.protocol === "http:" && (u.hostname === "localhost" || u.hostname === "127.0.0.1")) {
      return u.toString();
    }
    return "";
  } catch {
    return "";
  }
}

function formatUsage(usage: AgentDetail["usage"]): string {
  if (usage == null) return "";
  if (typeof usage === "number" || typeof usage === "string") return String(usage);
  const parts: string[] = [];
  const total = usage.total_tokens ?? usage.total;
  const inp = usage.input_tokens ?? usage.input;
  const out = usage.output_tokens ?? usage.output;
  const cost = usage.cost_usd ?? usage.cost;
  if (total != null) parts.push(`${String(total)} tok`);
  else if (inp != null || out != null) {
    parts.push(`${String(inp ?? 0)}↓ / ${String(out ?? 0)}↑ tok`);
  }
  if (cost != null) parts.push(`$${Number(cost).toFixed(4)}`);
  if (parts.length > 0) return parts.join(" · ");
  try {
    return JSON.stringify(usage).slice(0, 120);
  } catch {
    return "";
  }
}

export function AgentsView() {
  const t = useT();
  const { agents, runner, refreshAgents, spinupAdhocAgent, spinningUpKey } = useMothowlData();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedSid = searchParams.get("session") || "";
  const [includeArchived, setIncludeArchived] = useState(false);
  const [showSpinup, setShowSpinup] = useState(false);

  const [detail, setDetail] = useState<AgentDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");
  const [selectedDiffPath, setSelectedDiffPath] = useState("");
  const [diffText, setDiffText] = useState("");
  const [diffLoading, setDiffLoading] = useState(false);
  const [steerPrompt, setSteerPrompt] = useState("");
  const [acting, setActing] = useState(false);

  // Ad-hoc spin-up form state
  const [adhocTitle, setAdhocTitle] = useState("");
  const [adhocTarget, setAdhocTarget] = useState("fleet");
  const [adhocLevel, setAdhocLevel] = useState<
    "L0_OBSERVE" | "L1_SAFE_HEAL" | "L2_GITOPS_PR" | "L3_HUMAN_APPROVAL"
  >("L0_OBSERVE");
  const [adhocAgent, setAdhocAgent] = useState("");
  const [adhocModel, setAdhocModel] = useState("");
  const [adhocPrompt, setAdhocPrompt] = useState("");

  const list = agents?.agents ?? [];

  const loadDetail = useCallback(async (sid: string, silent = false) => {
    if (!sid) {
      setDetail(null);
      return;
    }
    if (!silent) {
      setDetailLoading(true);
      setDetailError("");
    }
    try {
      const res = await fetchAgentDetail(sid);
      setDetail(res);
      setDetailError("");
    } catch (err) {
      if (!silent) setDetailError((err as Error).message || "failed");
    } finally {
      if (!silent) setDetailLoading(false);
    }
  }, []);

  useEffect(() => {
    setSelectedDiffPath("");
    setDiffText("");
    void loadDetail(selectedSid, false);
  }, [selectedSid, loadDetail]);

  // Live 4s polling while selected agent is running or waiting
  useEffect(() => {
    if (!selectedSid) return;
    if (detail && detail.state !== "running" && detail.state !== "waiting") return;
    const timer = window.setInterval(() => {
      void loadDetail(selectedSid, true);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [detail, selectedSid, loadDetail]);

  // Auto-select first agent when visiting /mothowl/agents without ?session=
  useEffect(() => {
    if (!selectedSid && list.length > 0) {
      const next = new URLSearchParams(searchParams);
      next.set("session", list[0].session_id);
      setSearchParams(next, { replace: true });
    }
  }, [list, searchParams, selectedSid, setSearchParams]);

  function selectSession(sid: string) {
    const next = new URLSearchParams(searchParams);
    next.set("session", sid);
    setSearchParams(next);
  }

  async function toggleArchived() {
    const nextVal = !includeArchived;
    setIncludeArchived(nextVal);
    await refreshAgents(nextVal);
  }

  async function openDiff(path: string) {
    if (!selectedSid) return;
    setSelectedDiffPath(path);
    setDiffLoading(true);
    setDiffText("");
    try {
      const res = await fetchAgentDiff(selectedSid, path);
      setDiffText(res.diff || "");
    } catch (err) {
      toast.error(t("toastError", { msg: (err as Error).message }));
    } finally {
      setDiffLoading(false);
    }
  }

  async function handleSteer(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedSid || !steerPrompt.trim()) return;
    setActing(true);
    try {
      await steerAgent(selectedSid, steerPrompt.trim());
      setSteerPrompt("");
      toast.success(t("toastAgentSteered"));
      await Promise.all([loadDetail(selectedSid, true), refreshAgents(includeArchived)]);
    } catch (err) {
      toast.error(t("toastError", { msg: (err as Error).message }));
    } finally {
      setActing(false);
    }
  }

  async function handleStop(interrupt: boolean) {
    if (!selectedSid) return;
    setActing(true);
    try {
      await stopAgent(selectedSid, interrupt);
      toast.success(interrupt ? t("toastAgentInterrupted") : t("toastAgentStopped"));
      await Promise.all([loadDetail(selectedSid, true), refreshAgents(includeArchived)]);
    } catch (err) {
      toast.error(t("toastError", { msg: (err as Error).message }));
    } finally {
      setActing(false);
    }
  }

  async function handleArchive() {
    if (!selectedSid) return;
    setActing(true);
    try {
      await archiveAgent(selectedSid);
      toast.success(t("toastAgentArchived"));
      await Promise.all([loadDetail(selectedSid, true), refreshAgents(includeArchived)]);
    } catch (err) {
      toast.error(t("toastError", { msg: (err as Error).message }));
    } finally {
      setActing(false);
    }
  }

  async function handleAdhocSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!adhocTitle.trim() || !adhocPrompt.trim()) return;
    const sid = await spinupAdhocAgent({
      title: adhocTitle.trim(),
      target: adhocTarget.trim() || "fleet",
      autonomyLevel: adhocLevel,
      prompt: adhocPrompt.trim(),
      agent: adhocAgent.trim() || undefined,
      model: adhocModel.trim() || undefined,
    });
    if (sid) {
      setShowSpinup(false);
      setAdhocTitle("");
      setAdhocPrompt("");
    }
  }

  const configured = Boolean(runner?.active_backend === "benchyard_mcp" || agents?.configured);
  const benchyardHref = safeExternalUrl(detail?.benchyard_url || runner?.benchyard_url);
  const usageLabel = formatUsage(detail?.usage ?? null);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 lg:p-6">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-base font-semibold tracking-tight">{t("titleAgents")}</h1>
            <span className="rounded-full bg-muted px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
              {t("agentsSummaryCounts", {
                running: agents?.running_count ?? 0,
                waiting: agents?.waiting_count ?? 0,
              })}
            </span>
          </div>
          <p className="text-xs text-muted-foreground">{t("subtitleAgents")}</p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => void toggleArchived()}
            className={`rounded-md border px-2.5 py-1.5 text-xs font-medium ${
              includeArchived
                ? "border-primary bg-primary text-primary-foreground"
                : "border-input bg-background text-foreground hover:bg-accent"
            }`}
          >
            {t("filterShowArchived")}
          </button>
          <button
            type="button"
            onClick={() => setShowSpinup((v) => !v)}
            className="inline-flex items-center gap-1 rounded-md bg-primary px-2.5 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90"
          >
            <PlusIcon className="size-3.5" />
            {t("actionSpinupAdhoc")}
          </button>
          <IconButton
            label={t("actionRefresh")}
            onClick={() => {
              void refreshAgents(includeArchived);
              if (selectedSid) void loadDetail(selectedSid, false);
            }}
          >
            <RefreshCwIcon className="size-4" />
          </IconButton>
        </div>
      </header>

      {!configured ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/35 bg-amber-500/10 px-3.5 py-2.5 text-xs">
          <span className="text-amber-800 dark:text-amber-200">{t("agentsUnconfiguredBanner")}</span>
          <Link
            to="/mothowl/governance"
            className="rounded-md border border-amber-500/40 bg-background px-2.5 py-1 font-medium text-foreground hover:bg-accent"
          >
            {t("actionConfigureRunner")}
          </Link>
        </div>
      ) : null}

      {agents?.error ? (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2 text-xs text-destructive">
          {agents.error}
        </div>
      ) : null}

      {showSpinup ? (
        <section className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center justify-between gap-2 pb-3">
            <h2 className="text-sm font-medium">{t("spinupModalTitle")}</h2>
            <IconButton label={t("actionClose")} onClick={() => setShowSpinup(false)}>
              <XIcon className="size-3.5" />
            </IconButton>
          </div>
          <form onSubmit={(e) => void handleAdhocSubmit(e)} className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="flex flex-col gap-1 text-xs sm:col-span-2">
              <span className="text-muted-foreground">{t("labelSpinupTitle")}</span>
              <input
                type="text"
                required
                value={adhocTitle}
                onChange={(e) => setAdhocTitle(e.target.value)}
                placeholder={t("placeholderSpinupTitle")}
                className="rounded-md border border-input bg-background px-2.5 py-1.5 text-xs"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs">
              <span className="text-muted-foreground">{t("labelSpinupTarget")}</span>
              <input
                type="text"
                value={adhocTarget}
                onChange={(e) => setAdhocTarget(e.target.value)}
                placeholder="fleet"
                className="rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs">
              <span className="text-muted-foreground">{t("colLevel")}</span>
              <select
                value={adhocLevel}
                onChange={(e) =>
                  setAdhocLevel(
                    e.target.value as "L0_OBSERVE" | "L1_SAFE_HEAL" | "L2_GITOPS_PR" | "L3_HUMAN_APPROVAL",
                  )
                }
                className="rounded-md border border-input bg-background px-2.5 py-1.5 text-xs"
              >
                <option value="L0_OBSERVE">L0_OBSERVE</option>
                <option value="L1_SAFE_HEAL">L1_SAFE_HEAL</option>
                <option value="L2_GITOPS_PR">L2_GITOPS_PR</option>
                <option value="L3_HUMAN_APPROVAL">L3_HUMAN_APPROVAL</option>
              </select>
            </label>
            <label className="flex flex-col gap-1 text-xs">
              <span className="text-muted-foreground">{t("labelRunnerAgent")}</span>
              <input
                type="text"
                value={adhocAgent}
                onChange={(e) => setAdhocAgent(e.target.value)}
                placeholder={runner?.agent || "auto"}
                className="rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs">
              <span className="text-muted-foreground">{t("labelRunnerModel")}</span>
              <input
                type="text"
                value={adhocModel}
                onChange={(e) => setAdhocModel(e.target.value)}
                placeholder={runner?.model || "default"}
                className="rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs sm:col-span-2 lg:col-span-4">
              <span className="text-muted-foreground">{t("labelSpinupPrompt")}</span>
              <textarea
                required
                rows={3}
                value={adhocPrompt}
                onChange={(e) => setAdhocPrompt(e.target.value)}
                placeholder={t("placeholderSpinupPrompt")}
                className="rounded-md border border-input bg-background px-2.5 py-1.5 text-xs"
              />
            </label>
            <div className="flex items-center justify-end gap-2 sm:col-span-2 lg:col-span-4">
              <button
                type="button"
                onClick={() => setShowSpinup(false)}
                className="rounded-md border border-input bg-background px-3 py-1.5 text-xs font-medium hover:bg-accent"
              >
                {t("actionCancel")}
              </button>
              <button
                type="submit"
                disabled={spinningUpKey === "adhoc"}
                className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50"
              >
                {spinningUpKey === "adhoc" ? t("actionSpinningUp") : t("actionLaunchAgent")}
              </button>
            </div>
          </form>
        </section>
      ) : null}

      <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-[minmax(280px,360px)_minmax(0,1fr)]">
        <section className="flex min-h-0 flex-col overflow-hidden rounded-lg border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-3 py-2.5">
            <span className="text-sm font-medium">{t("agentsListTitle")}</span>
            <span className="font-mono text-xs text-muted-foreground">{list.length}</span>
          </div>
          {list.length === 0 ? (
            <p className="px-3 py-8 text-center text-xs text-muted-foreground">{t("agentsEmpty")}</p>
          ) : (
            <div className="divide-y divide-border overflow-y-auto">
              {list.map((ag: AgentSummary) => {
                const active = ag.session_id === selectedSid;
                return (
                  <button
                    key={ag.session_id}
                    type="button"
                    onClick={() => selectSession(ag.session_id)}
                    className={`flex w-full min-w-0 flex-col gap-1.5 px-3 py-2.5 text-left transition-colors hover:bg-muted/40 ${
                      active ? "bg-accent/60" : ""
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-1.5">
                        <BotIcon className="size-3.5 shrink-0 text-muted-foreground" />
                        <span className="truncate font-mono text-[11px] font-medium">
                          {ag.task?.ref || ag.session_id.slice(0, 8)}
                        </span>
                        {ag.task?.target ? (
                          <span className="truncate font-mono text-[11px] text-muted-foreground">
                            · {ag.task.target}
                          </span>
                        ) : null}
                      </div>
                      <AgentStateBadge state={ag.state} />
                    </div>
                    <div className="truncate text-xs font-medium text-foreground">{ag.title}</div>
                    {ag.active_command ? (
                      <div className="truncate rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground">
                        ▶ {ag.active_command}
                      </div>
                    ) : ag.current_activity ? (
                      <div className="truncate text-[11px] text-muted-foreground">{ag.current_activity}</div>
                    ) : null}
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] text-muted-foreground">
                      <span>{[ag.agent, ag.model].filter(Boolean).join(" · ") || "auto"}</span>
                      {ag.changed_files_count > 0 ? (
                        <span>{t("agentsFilesChanged", { count: ag.changed_files_count })}</span>
                      ) : null}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        <section className="flex min-h-0 min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-card">
          {!selectedSid ? (
            <p className="p-8 text-center text-xs text-muted-foreground">{t("agentSelectHint")}</p>
          ) : detailLoading && !detail ? (
            <p className="p-8 text-center text-xs text-muted-foreground">{t("loading")}</p>
          ) : detailError && !detail ? (
            <p className="p-8 text-center text-xs text-destructive">{detailError}</p>
          ) : detail ? (
            <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border pb-3">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="truncate text-sm font-semibold">{detail.title}</h2>
                    <AgentStateBadge state={detail.state} />
                    {detail.task ? <TierBadge level={detail.task.autonomy_level} /> : null}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-muted-foreground">
                    <span>{detail.session_id.slice(0, 12)}</span>
                    {detail.agent || detail.model ? (
                      <span>{[detail.agent, detail.model].filter(Boolean).join(" · ")}</span>
                    ) : null}
                    {detail.cwd ? <span className="truncate">{detail.cwd}</span> : null}
                    {usageLabel ? <span>{usageLabel}</span> : null}
                  </div>
                  {detail.task?.last_error ? (
                    <div className="text-[11px] text-amber-700 dark:text-amber-300">{detail.task.last_error}</div>
                  ) : null}
                  {detail.live_error ? (
                    <div className="text-[11px] text-destructive">{detail.live_error}</div>
                  ) : null}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {benchyardHref ? (
                    <a
                      href={benchyardHref}
                      target="_blank"
                      rel="noreferrer"
                      title={t("actionOpenBenchyard")}
                      aria-label={t("actionOpenBenchyard")}
                      className="inline-flex size-8 items-center justify-center rounded-md border border-input bg-background text-foreground hover:bg-accent"
                    >
                      <ExternalLinkIcon className="size-3.5" />
                    </a>
                  ) : null}
                  <IconButton
                    label={t("actionInterruptAgent")}
                    disabled={acting || detail.state !== "running"}
                    onClick={() => void handleStop(true)}
                  >
                    <PauseIcon className="size-3.5" />
                  </IconButton>
                  <IconButton
                    label={t("actionStopAgent")}
                    disabled={acting || detail.state === "stopped" || detail.state === "archived"}
                    onClick={() => void handleStop(false)}
                  >
                    <CircleStopIcon className="size-3.5" />
                  </IconButton>
                  <IconButton
                    label={t("actionArchiveAgent")}
                    disabled={acting || detail.state === "archived"}
                    onClick={() => void handleArchive()}
                  >
                    <ArchiveIcon className="size-3.5" />
                  </IconButton>
                </div>
              </div>

              <div className="space-y-1.5">
                <h3 className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                  <TerminalIcon className="size-3.5" />
                  {t("inspectorShellsTitle")}
                </h3>
                {detail.shells.length === 0 ? (
                  <p className="rounded-md bg-muted/40 px-3 py-2 text-[11px] text-muted-foreground">
                    {t("inspectorShellsEmpty")}
                  </p>
                ) : (
                  <div className="space-y-2">
                    {detail.shells.map((sh, idx) => (
                      <div key={`${sh.pid ?? idx}`} className="overflow-hidden rounded-md border border-border bg-muted/30">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 px-2.5 py-1.5 font-mono text-[11px]">
                          <span className="truncate font-medium">$ {sh.command || "shell"}</span>
                          <span className="text-muted-foreground">
                            {sh.elapsed || (sh.waiting ? t("agentStateWaiting") : "")}
                          </span>
                        </div>
                        {sh.output_tail ? (
                          <pre className="max-h-44 overflow-auto p-2.5 font-mono text-[11px] leading-relaxed text-foreground whitespace-pre-wrap break-all">
                            {sh.output_tail}
                          </pre>
                        ) : null}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <h3 className="text-xs font-medium text-foreground">{t("inspectorStreamTitle")}</h3>
                {detail.messages.length === 0 ? (
                  <p className="rounded-md bg-muted/40 px-3 py-2 text-[11px] text-muted-foreground">
                    {t("inspectorStreamEmpty")}
                  </p>
                ) : (
                  <div className="max-h-72 space-y-2 overflow-y-auto rounded-md border border-border bg-muted/20 p-2.5">
                    {detail.messages.map((m, idx) => (
                      <div
                        key={`${m.seq}-${idx}`}
                        className={`rounded-md px-2.5 py-2 text-xs ${
                          m.role === "user"
                            ? "border border-primary/25 bg-primary/8"
                            : "border border-border/70 bg-background"
                        }`}
                      >
                        <div className="mb-1 flex items-center justify-between gap-2 font-mono text-[10px] text-muted-foreground">
                          <span className="uppercase">{m.role}</span>
                          {m.at ? <span>{m.at}</span> : null}
                        </div>
                        <div className="whitespace-pre-wrap break-words leading-relaxed">{m.text}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <h3 className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                  <FileDiffIcon className="size-3.5" />
                  {t("inspectorChangesTitle")}
                  <span className="font-mono text-[11px] text-muted-foreground">{detail.changes.length}</span>
                </h3>
                {detail.changes.length === 0 ? (
                  <p className="rounded-md bg-muted/40 px-3 py-2 text-[11px] text-muted-foreground">
                    {t("inspectorChangesEmpty")}
                  </p>
                ) : (
                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-1.5">
                      {detail.changes.map((f) => {
                        const activeFile = f.path === selectedDiffPath;
                        return (
                          <button
                            key={f.path}
                            type="button"
                            onClick={() => void openDiff(f.path)}
                            className={`inline-flex max-w-full items-center gap-1.5 rounded-md border px-2 py-1 font-mono text-[11px] ${
                              activeFile
                                ? "border-primary bg-primary/10 text-primary"
                                : "border-border bg-background text-foreground hover:bg-accent"
                            }`}
                          >
                            <span className="truncate">{f.path}</span>
                            <span className="text-emerald-600 dark:text-emerald-400">+{f.added}</span>
                            <span className="text-destructive">-{f.removed}</span>
                          </button>
                        );
                      })}
                    </div>
                    {selectedDiffPath ? (
                      <div className="overflow-hidden rounded-md border border-border bg-muted/30">
                        <div className="flex items-center justify-between border-b border-border px-2.5 py-1 font-mono text-[11px]">
                          <span className="truncate">{selectedDiffPath}</span>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedDiffPath("");
                              setDiffText("");
                            }}
                            className="text-muted-foreground hover:text-foreground"
                          >
                            {t("actionClose")}
                          </button>
                        </div>
                        {diffLoading ? (
                          <p className="p-3 text-[11px] text-muted-foreground">{t("loading")}</p>
                        ) : (
                          <pre className="max-h-64 overflow-auto p-2.5 font-mono text-[11px] leading-relaxed">
                            {(diffText || t("inspectorDiffEmpty")).split("\n").map((line, idx) => {
                              const cls =
                                line.startsWith("+") && !line.startsWith("+++")
                                  ? "text-emerald-700 dark:text-emerald-300"
                                  : line.startsWith("-") && !line.startsWith("---")
                                    ? "text-destructive"
                                    : line.startsWith("@@")
                                      ? "text-primary"
                                      : "text-foreground";
                              return (
                                <div key={idx} className={cls}>
                                  {line || " "}
                                </div>
                              );
                            })}
                          </pre>
                        )}
                      </div>
                    ) : null}
                  </div>
                )}
              </div>

              <form onSubmit={(e) => void handleSteer(e)} className="mt-auto flex flex-col gap-2 border-t border-border pt-3 sm:flex-row">
                <input
                  type="text"
                  value={steerPrompt}
                  onChange={(e) => setSteerPrompt(e.target.value)}
                  placeholder={t("steerPlaceholder")}
                  className="min-w-0 flex-1 rounded-md border border-input bg-background px-2.5 py-1.5 text-xs"
                />
                <button
                  type="submit"
                  disabled={acting || !steerPrompt.trim()}
                  className="inline-flex items-center justify-center gap-1 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50"
                >
                  <SendIcon className="size-3.5" />
                  {t("actionSteerSend")}
                </button>
              </form>
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
