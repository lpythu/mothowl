import { useSession } from "@acahti/host/session";
import { BotIcon, RefreshCwIcon, SearchCodeIcon } from "lucide-react";
import { useState } from "react";

import { useMothowlData } from "../context.tsx";
import { useT } from "../i18n/index.tsx";
import { IconButton, StatusBadge } from "./badges.tsx";

export function ReposView() {
  const t = useT();
  const { me } = useSession();
  const { omni, spinningUpKey, refresh, startOptimize, spinupForRepo } = useMothowlData();
  const [onlyDrifted, setOnlyDrifted] = useState(false);

  const repos = (omni?.repo_matrix ?? []).filter((r) => {
    if (!onlyDrifted) return true;
    const pol = r.policy ?? r.policy_summary;
    const issues = pol?.issues ?? [];
    const rules = Object.values(pol?.rules ?? {});
    return issues.length > 0 || rules.some((v) => v === "fail" || v === "warn") || r.health_score < 95;
  });
  const canaries = omni?.canaries ?? [];

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 lg:p-6">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div>
          <h1 className="text-base font-semibold tracking-tight">{t("titleRepos")}</h1>
          <p className="text-xs text-muted-foreground">{t("subtitleRepos")}</p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setOnlyDrifted((prev) => !prev)}
            className={`rounded-md border px-2.5 py-1.5 text-xs font-medium ${
              onlyDrifted
                ? "border-primary bg-primary text-primary-foreground"
                : "border-input bg-background text-foreground hover:bg-accent"
            }`}
          >
            {t("filterDrifted")}
          </button>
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

      <section className="min-w-0 rounded-lg border border-border bg-card">
        <div className="overflow-x-auto">
          {repos.length === 0 ? (
            <p className="px-3 py-8 text-center text-xs text-muted-foreground">{t("reposEmpty")}</p>
          ) : (
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead className="border-b border-border bg-muted/40 text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 font-medium">{t("colRepo")}</th>
                  <th className="px-3 py-2 font-medium">{t("colBranch")}</th>
                  <th className="px-3 py-2 font-medium">{t("colHealth")}</th>
                  <th className="px-3 py-2 font-medium">{t("colPolicy")}</th>
                  <th className="px-3 py-2 text-right font-medium">{t("colActions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {repos.map((repo) => {
                  const issues = (repo.policy ?? repo.policy_summary)?.issues ?? [];
                  const busy = spinningUpKey === `repo-drift:${repo.repo}`;
                  return (
                    <tr key={repo.repo} className="hover:bg-muted/30">
                      <td className="px-3 py-2 font-mono text-[11px] font-medium">{repo.repo}</td>
                      <td className="px-3 py-2 font-mono text-[11px] text-muted-foreground">{repo.branch}</td>
                      <td className="px-3 py-2 font-mono">{repo.health_score}</td>
                      <td className="max-w-md truncate px-3 py-2 text-muted-foreground">
                        {issues.length > 0 ? issues.join(" · ") : "—"}
                      </td>
                      <td className="px-3 py-2 text-right">
                        <IconButton
                          label={t("actionSpinupAgent")}
                          disabled={busy}
                          onClick={() => void spinupForRepo(repo.repo, repo.branch, issues)}
                        >
                          <BotIcon className="size-3.5" />
                        </IconButton>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </section>

      <section className="min-w-0 rounded-lg border border-border bg-card">
        <div className="border-b border-border px-3 py-2.5 text-sm font-medium">{t("canariesTitle")}</div>
        {canaries.length === 0 ? (
          <p className="px-3 py-6 text-center text-xs text-muted-foreground">{t("canariesEmpty")}</p>
        ) : (
          <div className="divide-y divide-border text-xs">
            {canaries.map((c, idx) => (
              <div key={`${c.repo}-${c.tag_or_sha}-${idx}`} className="flex items-center justify-between gap-2 px-3 py-2">
                <div className="min-w-0 truncate">
                  <span className="font-mono font-medium">{c.repo}</span>{" "}
                  <span className="font-mono text-muted-foreground">{c.tag_or_sha}</span>
                </div>
                <StatusBadge status={c.status} />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
