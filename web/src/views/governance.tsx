import { useSession } from "@acahti/host/session";
import { BotIcon, CheckSquareIcon, ShieldCheckIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

import { checkGuardAction, saveOmniSettings } from "../api.ts";
import { useMothowlData } from "../context.tsx";
import { useT } from "../i18n/index.tsx";
import type { GuardDecision } from "../types.ts";
import { ItemLink, StatusBadge, TierBadge } from "./badges.tsx";

export function GovernanceView() {
  const t = useT();
  const { me } = useSession();
  const { omni, runner, approvals, refresh } = useMothowlData();
  const [actionInput, setActionInput] = useState("prod_deploy");
  const [decision, setDecision] = useState<GuardDecision | null>(null);
  const [dailyBudget, setDailyBudget] = useState(omni?.settings.daily_dispatch_budget ?? 3);
  const [perRepoCap, setPerRepoCap] = useState(omni?.settings.per_repo_open_pr_cap ?? 1);
  const [cooldownDays, setCooldownDays] = useState(omni?.settings.dismiss_cooldown_days ?? 14);
  const [autoHealL1, setAutoHealL1] = useState(omni?.settings.auto_heal_l1 ?? true);
  const [autoDispatchL2, setAutoDispatchL2] = useState(omni?.settings.auto_dispatch_l2 ?? false);

  useEffect(() => {
    if (!omni?.settings) return;
    setDailyBudget(omni.settings.daily_dispatch_budget);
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

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    try {
      await saveOmniSettings({
        daily_dispatch_budget: Number(dailyBudget),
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

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 lg:p-6">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div>
          <h1 className="text-base font-semibold tracking-tight">{t("titleGovernance")}</h1>
          <p className="text-xs text-muted-foreground">{t("subtitleGovernance")}</p>
        </div>
        <Link
          to="/approvals"
          title={t("actionOpenApprovals")}
          aria-label={t("actionOpenApprovals")}
          className="inline-flex size-8 items-center justify-center rounded-md border border-input bg-background text-foreground hover:bg-accent"
        >
          <CheckSquareIcon className="size-4" />
        </Link>
      </header>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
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

        <section className="rounded-lg border border-border bg-card p-4">
          <h2 className="flex items-center gap-1.5 text-sm font-medium">
            <BotIcon className="size-4" />
            {t("runnerTitle")}
          </h2>
          <p className="mt-2 text-xs text-muted-foreground">
            {runner?.enabled
              ? t("runnerEnabled", { login: runner.delegate_login })
              : t("runnerDisabled")}
          </p>
          {runner?.enabled && (runner.agent || runner.model) ? (
            <div className="mt-2 font-mono text-[11px] text-muted-foreground">
              {[runner.agent, runner.model].filter(Boolean).join(" · ")}
            </div>
          ) : null}
        </section>
      </div>

      <section className="min-w-0 rounded-lg border border-border bg-card">
        <div className="border-b border-border px-3 py-2.5 text-sm font-medium">{t("approvalsTitle")}</div>
        {approvals.length === 0 ? (
          <p className="px-3 py-6 text-center text-xs text-muted-foreground">{t("approvalsEmpty")}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-xs">
              <thead className="border-b border-border bg-muted/40 text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 font-medium">{t("colItem")}</th>
                  <th className="px-3 py-2 font-medium">{t("colVersion")}</th>
                  <th className="px-3 py-2 font-medium">{t("colIssue")}</th>
                  <th className="px-3 py-2 font-medium">{t("colStatus")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {approvals.map((ap) => (
                  <tr key={`${ap.item_id}-${ap.version}`} className="hover:bg-muted/30">
                    <td className="px-3 py-2">
                      <ItemLink itemId={ap.item_id} />
                    </td>
                    <td className="px-3 py-2 font-mono">{ap.version}</td>
                    <td className="px-3 py-2 font-medium">{ap.title}</td>
                    <td className="px-3 py-2">
                      <StatusBadge status={ap.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="rounded-lg border border-border bg-card p-4">
        <h2 className="text-sm font-medium">{t("settingsTitle")}</h2>
        {!me?.admin ? (
          <p className="mt-2 text-xs text-muted-foreground">{t("settingsReadOnly")}</p>
        ) : (
          <form onSubmit={(e) => void handleSaveSettings(e)} className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="flex flex-col gap-1 text-xs">
              <span className="text-muted-foreground">{t("labelDailyBudget")}</span>
              <input
                type="number"
                min={0}
                max={50}
                value={dailyBudget}
                onChange={(e) => setDailyBudget(Number(e.target.value))}
                className="rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs">
              <span className="text-muted-foreground">{t("labelPerRepoCap")}</span>
              <input
                type="number"
                min={1}
                max={10}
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
