import { BookOpenIcon, RefreshCwIcon } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { fetchPlaybooks } from "../api.ts";
import { useT } from "../i18n/index.tsx";
import type { PlaybookEntry } from "../types.ts";
import { IconButton } from "./badges.tsx";

const PLAYBOOK_IDS = ["overview", "probes", "logs", "pipelines", "items"] as const;

type PlaybookTabId = (typeof PLAYBOOK_IDS)[number];

const PLAYBOOK_TAB_LABELS: Record<PlaybookTabId, "playbookTab_overview" | "playbookTab_probes" | "playbookTab_logs" | "playbookTab_pipelines" | "playbookTab_items"> = {
  overview: "playbookTab_overview",
  probes: "playbookTab_probes",
  logs: "playbookTab_logs",
  pipelines: "playbookTab_pipelines",
  items: "playbookTab_items",
};

function PlaybookMarkdown({ content }: { content: string }) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto rounded-md border border-border bg-muted/20 p-4">
      <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-foreground">{content}</pre>
    </div>
  );
}

export function PlaybooksView() {
  const t = useT();
  const [entries, setEntries] = useState<PlaybookEntry[]>([]);
  const [selectedId, setSelectedId] = useState<string>("overview");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetchPlaybooks();
      setEntries(res.playbooks);
      if (res.playbooks.length) {
        setSelectedId((cur) =>
          res.playbooks.some((e) => e.id === cur) ? cur : (res.playbooks[0]?.id ?? "overview"),
        );
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const active = entries.find((e) => e.id === selectedId) ?? entries[0];

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden p-4 lg:p-6">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div className="flex min-w-0 items-start gap-2">
          <BookOpenIcon className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden />
          <div className="min-w-0">
            <h1 className="text-base font-semibold tracking-tight">{t("titlePlaybooks")}</h1>
            <p className="text-xs text-muted-foreground">{t("subtitlePlaybooks")}</p>
          </div>
        </div>
        <IconButton label={t("actionRefresh")} onClick={() => void load()}>
          <RefreshCwIcon className="size-4" />
        </IconButton>
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-3">
        <div className="flex flex-wrap gap-1.5">
          {PLAYBOOK_IDS.map((id) => {
            const hasEntry = entries.some((e) => e.id === id);
            return (
              <button
                key={id}
                type="button"
                disabled={loading && !hasEntry}
                onClick={() => setSelectedId(id)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  selectedId === id
                    ? "bg-primary text-primary-foreground"
                    : "border border-border bg-background text-foreground hover:bg-accent"
                }`}
              >
                {t(PLAYBOOK_TAB_LABELS[id])}
              </button>
            );
          })}
        </div>

        {error ? (
          <p className="text-sm text-destructive">{error}</p>
        ) : loading && !active ? (
          <p className="text-sm text-muted-foreground">{t("playbooksLoading")}</p>
        ) : active ? (
          <PlaybookMarkdown content={active.content || t("playbooksEmpty")} />
        ) : (
          <p className="text-sm text-muted-foreground">{t("playbooksEmpty")}</p>
        )}
      </div>
    </div>
  );
}