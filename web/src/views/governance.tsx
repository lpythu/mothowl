import { useSession } from "@acahti/host/session";
import { CalendarClockIcon, PlayIcon, ShieldCheckIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { checkGuardAction, saveOmniSettings, saveRunner, testRunner, triggerSchedule } from "../api.ts";
import { useMothowlData } from "../context.tsx";
import { useT } from "../i18n/index.tsx";
import type { GuardDecision } from "../types.ts";
import { StatusBadge, TierBadge } from "./badges.tsx";
import { OwlIcon } from "./owl-icon.tsx";

export function GovernanceView() {
  const t = useT();
  const { me } = useSession();
  const { overview, omni, runner, refresh } = useMothowlData();

  const [actionInput, setActionInput] = useState("prod_deploy");
  const [decision, setDecision] = useState<GuardDecision | null>(null);

  // Runner settings state
  const [runnerEnabled, setRunnerEnabled] = useState(runner?.enabled ?? true);
  const [benchyardUrl, setBenchyardUrl] = useState(runner?.benchyard_url ?? "");
  const [workspace, setWorkspace] = useState(runner?.workspace ?? "");
  const [folder, setFolder] = useState(runner?.folder ?? "mothowl");
  const [runnerAgent, setRunnerAgent] = useState(runner?.agent ?? "");
  const [runnerModel, setRunnerModel] = useState(runner?.model ?? "");
  const [runnerEffort, setRunnerEffort] = useState(runner?.effort ?? "");
  const [projectRoot, setProjectRoot] = useState(runner?.project_root ?? "/workspace/project");
  const [itemAgent, setItemAgent] = useState(runner?.item_agent ?? "");
  const [itemModel, setItemModel] = useState(runner?.item_model ?? "");
  const [runnerToken, setRunnerToken] = useState("");
  const [clearToken, setClearToken] = useState(false);
  const [testingRunner, setTestingRunner] = useState(false);
  const [runnerTestResult, setRunnerTestResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [runningScheduleId, setRunningScheduleId] = useState("");

  // 4-valve governor state
  const [perRepoCap, setPerRepoCap] = useState(omni?.settings.per_repo_open_pr_cap ?? 0);
  const [cooldownDays, setCooldownDays] = useState(omni?.settings.dismiss_cooldown_days ?? 14);
  const [autoHealL1, setAutoHealL1] = useState(omni?.settings.auto_heal_l1 ?? true);
  const [autoDispatchL2, setAutoDispatchL2] = useState(omni?.settings.auto_dispatch_l2 ?? false);

  useEffect(() => {
    if (!runner) return;
    setRunnerEnabled(runner.enabled);
    setBenchyardUrl(runner.benchyard_url);
    setWorkspace(runner.workspace);
    setFolder(runner.folder || "mothowl");
    setRunnerAgent(runner.agent || "");
    setRunnerModel(runner.model || "");
    setRunnerEffort(runner.effort || "");
    setProjectRoot(runner.project_root || "/workspace/project");
    setItemAgent(runner.item_agent || "");
    setItemModel(runner.item_model || "");
  }, [runner]);

  useEffect(() => {
    if (!omni?.settings) return;
    setPerRepoCap(omni.settings.per_repo_open_pr_cap);
    setCooldownDays(omni.settings.dismiss_cooldown_days);
    setAutoHealL1(omni.settings.auto_heal_l1);
    setAutoDispatchL2(omni.settings.auto_dispatch_l2);
  }, [omni?.settings]);

  async function runGuardCheck(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await checkGuardAction(actionInput.trim());
      setDecision(res);
    } catch (err) {
      toast.error(t("toastError", { msg: (err as Error).message }));
    }
  }

  async function handleSaveRunner(e: React.FormEvent) {
    e.preventDefault();
    try {
      await saveRunner({
        enabled: runnerEnabled,
        benchyard_url: benchyardUrl.trim(),
        workspace: workspace.trim(),
        folder: folder.trim() || "mothowl",
        agent: runnerAgent.trim(),
        model: runnerModel.trim(),
        effort: runnerEffort.trim(),
        project_root: projectRoot.trim() || "/workspace/project",
        item_agent: itemAgent.trim(),
        item_model: itemModel.trim(),
        ...(runnerToken.trim() ? { token: runnerToken.trim() } : {}),
        ...(clearToken ? { clear_token: true } : {}),
      });
      setRunnerToken("");
      setClearToken(false);
      setRunnerTestResult(null);
      toast.success(t("toastRunnerSaved"));
      await refresh();
    } catch (err) {
      toast.error(t("toastError", { msg: (err as Error).message }));
    }
  }

  async function handleTestRunner() {
    setTestingRunner(true);
    setRunnerTestResult(null);
    try {
      const res = await testRunner();
      if (res.status === "ok") {
        setRunnerTestResult({
          ok: true,
          text: t("runnerTestOk", {
            ws: res.workspace_name || res.workspace_id || workspace || "ok",
            state: res.online ? t("runnerOnline") : res.phase || "ok",
          }),
        });
      } else {
        setRunnerTestResult({ ok: false, text: res.error || res.status });
      }
    } catch (err) {
      setRunnerTestResult({ ok: false, text: (err as Error).message });
    } finally {
      setTestingRunner(false);
    }
  }

  async function handleRunSchedule(id: string) {
    setRunningScheduleId(id);
    try {
      await triggerSchedule(id);
      toast.success(t("toastScheduleTriggered", { id }));
      await refresh();
    } catch (err) {
      toast.error(t("toastError", { msg: (err as Error).message }));
    } finally {
      setRunningScheduleId("");
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    try {
      await saveOmniSettings({
        per_repo_open_pr_cap: Number(perRepoCap),
        dismiss_cooldown_days: Number(cooldownDays),
        auto_heal_l1: autoHealL1,
        auto_dispatch_l2: autoDispatchL2,
      });
      toast.success(t("toastSettingsSaved"));
      await refresh();
    } catch (err) {
      toast.error(t("toastError", { msg: (err as Error).message }));
    }
  }

  const schedules = overview?.schedules ?? [];

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 lg:p-6">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div>
          <h1 className="text-base font-semibold tracking-tight">{t("titleGovernance")}</h1>
          <p className="text-xs text-muted-foreground">{t("subtitleGovernance")}</p>
        </div>
      </header>

      <section className="rounded-lg border border-border bg-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-1.5 text-sm font-medium">
            <OwlIcon className="size-4" />
            {t("runnerTitle")}
          </h2>
          <StatusBadge status={runner?.active_backend === "benchyard_mcp" ? "ok" : "pending"} />
        </div>
        <p className="mt-1 text-xs text-muted-foreground">{t("runnerHint")}</p>

        {!me?.admin ? (
          <div className="mt-3 grid grid-cols-1 gap-2 rounded-md border border-border bg-muted/30 p-3 text-xs sm:grid-cols-3">
            <div>
              <span className="text-muted-foreground">{t("labelBenchyardUrl")}: </span>
              <span className="font-mono">{runner?.benchyard_url || "—"}</span>
            </div>
            <div>
              <span className="text-muted-foreground">{t("labelRunnerWorkspace")}: </span>
              <span className="font-mono">{runner?.workspace || "—"}</span>
            </div>
            <div>
              <span className="text-muted-foreground">{t("labelRunnerFolder")}: </span>
              <span className="font-mono">{runner?.folder || "mothowl"}</span>
            </div>
            <div>
              <span className="text-muted-foreground">{t("labelRunnerToken")}: </span>
              <span className="font-mono">{runner?.has_token ? t("runnerTokenSet") : t("runnerTokenMissing")}</span>
            </div>
            <div>
              <span className="text-muted-foreground">{t("labelRunnerProjectRoot")}: </span>
              <span className="font-mono">{runner?.project_root || "/workspace/project"}</span>
            </div>
            <div className="sm:col-span-2">
              <span className="text-muted-foreground">{t("labelConcurrencyMode")}: </span>
              <span>{t("concurrencyAdaptive")}</span>
            </div>
            <div>
              <span className="text-muted-foreground">{t("labelItemAgent")}: </span>
              <span className="font-mono">{runner?.item_agent || "antigravity"}</span>
            </div>
            <div>
              <span className="text-muted-foreground">{t("labelItemModel")}: </span>
              <span className="font-mono">{runner?.item_model || "gemini-pro-orchestrator"}</span>
            </div>
          </div>
        ) : (
          <form onSubmit={(e) => void handleSaveRunner(e)} className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <label className="flex items-center gap-2 text-xs sm:col-span-2 lg:col-span-3">
              <input
                type="checkbox"
                checked={runnerEnabled}
                onChange={(e) => setRunnerEnabled(e.target.checked)}
              />
              <span>{t("labelRunnerEnabled")}</span>
            </label>
            <label className="flex flex-col gap-1 text-xs sm:col-span-2">
              <span className="text-muted-foreground">{t("labelBenchyardUrl")}</span>
              <input
                type="url"
                value={benchyardUrl}
                onChange={(e) => setBenchyardUrl(e.target.value)}
                placeholder="https://benchyard.example.com"
                className="rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs">
              <span className="text-muted-foreground">{t("labelRunnerWorkspace")}</span>
              <input
                type="text"
                value={workspace}
                onChange={(e) => setWorkspace(e.target.value)}
                placeholder="ops-runner"
                className="rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs">
              <span className="text-muted-foreground">
                {t("labelRunnerToken")} ({runner?.has_token ? t("runnerTokenSet") : t("runnerTokenMissing")})
              </span>
              <input
                type="password"
                autoComplete="new-password"
                value={runnerToken}
                onChange={(e) => setRunnerToken(e.target.value)}
                placeholder={runner?.has_token ? t("placeholderTokenKeep") : t("placeholderTokenNew")}
                className="rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs">
              <span className="text-muted-foreground">{t("labelRunnerFolder")}</span>
              <input
                type="text"
                value={folder}
                onChange={(e) => setFolder(e.target.value)}
                placeholder="mothowl"
                className="rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs">
              <span className="text-muted-foreground">{t("labelRunnerProjectRoot")}</span>
              <input
                type="text"
                value={projectRoot}
                onChange={(e) => setProjectRoot(e.target.value)}
                placeholder="/workspace/project"
                className="rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs">
              <span className="text-muted-foreground">{t("labelRunnerAgent")}</span>
              <input
                type="text"
                value={runnerAgent}
                onChange={(e) => setRunnerAgent(e.target.value)}
                placeholder="codex"
                className="rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs">
              <span className="text-muted-foreground">{t("labelRunnerModel")}</span>
              <input
                type="text"
                value={runnerModel}
                onChange={(e) => setRunnerModel(e.target.value)}
                placeholder="default"
                className="rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs">
              <span className="text-muted-foreground">{t("labelRunnerEffort")}</span>
              <input
                type="text"
                value={runnerEffort}
                onChange={(e) => setRunnerEffort(e.target.value)}
                placeholder="high"
                className="rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs sm:col-span-2 lg:col-span-3">
              <span className="text-muted-foreground">{t("labelConcurrencyMode")}</span>
              <span className="rounded-md border border-border bg-muted/30 px-2.5 py-1.5 text-xs">
                {t("concurrencyAdaptive")}
              </span>
            </label>
            <label className="flex flex-col gap-1 text-xs">
              <span className="text-muted-foreground">{t("labelItemAgent")}</span>
              <input
                type="text"
                value={itemAgent}
                onChange={(e) => setItemAgent(e.target.value)}
                placeholder="antigravity"
                className="rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs">
              <span className="text-muted-foreground">{t("labelItemModel")}</span>
              <input
                type="text"
                value={itemModel}
                onChange={(e) => setItemModel(e.target.value)}
                placeholder="gemini-pro-orchestrator"
                className="rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
              />
            </label>
            {runner?.has_token ? (
              <label className="flex items-center gap-2 self-end pb-1.5 text-xs">
                <input
                  type="checkbox"
                  checked={clearToken}
                  onChange={(e) => setClearToken(e.target.checked)}
                />
                <span>{t("labelClearToken")}</span>
              </label>
            ) : (
              <div />
            )}
            <div className="flex flex-wrap items-center justify-end gap-2 sm:col-span-2 lg:col-span-3">
              <button
                type="button"
                disabled={testingRunner}
                onClick={() => void handleTestRunner()}
                className="rounded-md border border-input bg-background px-3 py-1.5 text-xs font-medium hover:bg-accent disabled:opacity-50"
              >
                {testingRunner ? t("actionTestingRunner") : t("actionTestRunner")}
              </button>
              <button
                type="submit"
                className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90"
              >
                {t("actionSaveRunner")}
              </button>
            </div>
            {runnerTestResult ? (
              <div
                className={`rounded-md px-3 py-2 text-xs sm:col-span-2 lg:col-span-3 ${
                  runnerTestResult.ok
                    ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                    : "border border-destructive/30 bg-destructive/10 text-destructive"
                }`}
              >
                {runnerTestResult.text}
              </div>
            ) : null}
          </form>
        )}
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-lg border border-border bg-card p-4">
          <h2 className="flex items-center gap-1.5 text-sm font-medium">
            <CalendarClockIcon className="size-4" />
            {t("schedulesTitle")}
          </h2>
          {overview?.schedule_error ? (
            <p className="mt-2 text-xs text-destructive">{overview.schedule_error}</p>
          ) : null}
          {schedules.length === 0 ? (
            <p className="mt-3 text-xs text-muted-foreground">{t("schedulesEmpty")}</p>
          ) : (
            <div className="mt-3 divide-y divide-border rounded-md border border-border text-xs">
              {schedules.map((sch) => (
                <div key={sch.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
                  <div className="min-w-0">
                    <div className="truncate font-medium">{sch.name || sch.title || sch.id}</div>
                    <div className="font-mono text-[11px] text-muted-foreground">
                      {sch.cron || sch.schedule || sch.id}
                    </div>
                  </div>
                  {me?.admin ? (
                    <button
                      type="button"
                      disabled={runningScheduleId === sch.id}
                      onClick={() => void handleRunSchedule(sch.id)}
                      className="inline-flex items-center gap-1 rounded-md border border-input bg-background px-2.5 py-1 text-[11px] font-medium hover:bg-accent disabled:opacity-50"
                    >
                      <PlayIcon className="size-3" />
                      {t("actionRunSchedule")}
                    </button>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-lg border border-border bg-card p-4">
          <h2 className="flex items-center gap-1.5 text-sm font-medium">
            <ShieldCheckIcon className="size-4" />
            {t("guardTitle")}
          </h2>
          <form onSubmit={(e) => void runGuardCheck(e)} className="mt-3 flex gap-2">
            <input
              type="text"
              value={actionInput}
              onChange={(e) => setActionInput(e.target.value)}
              placeholder={t("guardPlaceholder")}
              className="min-w-0 flex-1 rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
            />
            <button
              type="submit"
              className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90"
            >
              {t("actionCheckGuard")}
            </button>
          </form>
          {decision ? (
            <div className="mt-3 space-y-1.5 rounded-md border border-border bg-muted/40 p-3 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <TierBadge level={decision.level} />
                <span className="font-mono">{decision.action}</span>
                <span className="text-muted-foreground">
                  {decision.level === "BLOCKED"
                    ? t("guardDenied")
                    : decision.requires_approval
                      ? t("guardApprovalReq")
                      : t("guardUnattended")}
                </span>
              </div>
              <p className="text-muted-foreground">{decision.reason}</p>
            </div>
          ) : null}
        </section>
      </div>

      <section className="rounded-lg border border-border bg-card p-4">
        <h2 className="text-sm font-medium">{t("settingsTitle")}</h2>
        {!me?.admin ? (
          <p className="mt-2 text-xs text-muted-foreground">{t("settingsReadOnly")}</p>
        ) : (
          <form onSubmit={(e) => void handleSaveSettings(e)} className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="flex flex-col gap-1 text-xs sm:col-span-3">
              <span className="text-muted-foreground">{t("labelConcurrencyMode")}</span>
              <span className="rounded-md border border-border bg-muted/30 px-2.5 py-1.5">{t("concurrencyAdaptive")}</span>
            </div>
            <label className="flex flex-col gap-1 text-xs">
              <span className="text-muted-foreground">{t("labelPerRepoCap")}</span>
              <input
                type="number"
                min={0}
                max={50}
                value={perRepoCap}
                onChange={(e) => setPerRepoCap(Number(e.target.value))}
                className="rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs">
              <span className="text-muted-foreground">{t("labelCooldownDays")}</span>
              <input
                type="number"
                min={1}
                max={90}
                value={cooldownDays}
                onChange={(e) => setCooldownDays(Number(e.target.value))}
                className="rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
              />
            </label>
            <label className="flex items-center gap-2 text-xs">
              <input type="checkbox" checked={autoHealL1} onChange={(e) => setAutoHealL1(e.target.checked)} />
              <span>{t("labelAutoHealL1")}</span>
            </label>
            <label className="flex items-center gap-2 text-xs">
              <input type="checkbox" checked={autoDispatchL2} onChange={(e) => setAutoDispatchL2(e.target.checked)} />
              <span>{t("labelAutoDispatchL2")}</span>
            </label>
            <div className="flex items-center justify-end">
              <button
                type="submit"
                className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90"
              >
                {t("actionSaveSettings")}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
