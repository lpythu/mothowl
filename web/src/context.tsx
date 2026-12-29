import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { HUB_RESET, useEvents } from "@acahti/host/events";
import { toast } from "sonner";

import {
  fetchAgents,
  fetchOmni,
  fetchOverview,
  fetchRunner,
  muteAnomaly,
  triggerInspect,
  triggerOmniSync,
  triggerOptimize,
} from "./api.ts";
import { useT } from "./i18n/index.tsx";
import type {
  AgentsListPayload,
  MothowlTask,
  OmniSnapshot,
  OverviewPayload,
  RunnerConfig,
} from "./types.ts";

type MothowlContextValue = {
  overview: OverviewPayload | null;
  omni: OmniSnapshot | null;
  runner: RunnerConfig | null;
  agents: AgentsListPayload | null;
  loading: boolean;
  error: string;
  agentsError: string;
  refresh: () => Promise<void>;
  refreshAgents: () => Promise<void>;
  startInspect: () => Promise<void>;
  startOptimize: () => Promise<void>;
  startOmniSync: () => Promise<void>;
  muteTaskItem: (task: MothowlTask) => Promise<void>;
};

const MothowlCtx = createContext<MothowlContextValue | null>(null);

export function MothowlDataProvider({ children }: { children: ReactNode }) {
  const t = useT();
  const [overview, setOverview] = useState<OverviewPayload | null>(null);
  const [omni, setOmni] = useState<OmniSnapshot | null>(null);
  const [runner, setRunner] = useState<RunnerConfig | null>(null);
  const [agents, setAgents] = useState<AgentsListPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [agentsError, setAgentsError] = useState("");
  const refreshAgents = useCallback(async () => {
    try {
      setAgents(await fetchAgents());
      setAgentsError("");
    } catch (err) {
      setAgentsError((err as Error).message);
    }
  }, []);

  const refresh = useCallback(async () => {
    try {
      const [ov, om, rn] = await Promise.all([
        fetchOverview(),
        fetchOmni().catch(() => null),
        fetchRunner().catch(() => null),
      ]);
      setOverview(ov);
      if (om) setOmni(om);
      if (rn) setRunner(rn);
      else if (ov.runner) setRunner(ov.runner);
      setError("");
    } catch (err) {
      setError((err as Error).message || "unknown error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEvents((ev) => {
    if (ev.type === "work.updated") {
      void refreshAgents();
    } else if (ev.type === HUB_RESET) {
      void refreshAgents();
      void refresh();
    }
  });

  useEffect(() => {
    if (!overview?.busy_op) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void refresh();
    }, 3000);
    return () => window.clearInterval(timer);
  }, [overview?.busy_op, refresh]);

  useEffect(() => {
    void refreshAgents();
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void refreshAgents();
    }, 5000);
    return () => window.clearInterval(timer);
  }, [refreshAgents]);

  const startInspect = useCallback(async () => {
    try {
      await triggerInspect();
      toast.success(t("toastInspectStarted"));
      await refresh();
    } catch (err) {
      toast.error(t("toastError", { msg: (err as Error).message }));
    }
  }, [refresh, t]);

  const startOptimize = useCallback(async () => {
    try {
      await triggerOptimize();
      toast.success(t("toastOptimizeStarted"));
      await refresh();
    } catch (err) {
      toast.error(t("toastError", { msg: (err as Error).message }));
    }
  }, [refresh, t]);

  const startOmniSync = useCallback(async () => {
    try {
      await triggerOmniSync();
      toast.success(t("toastOmniStarted"));
      await refresh();
    } catch (err) {
      toast.error(t("toastError", { msg: (err as Error).message }));
    }
  }, [refresh, t]);

  const muteTaskItem = useCallback(
    async (task: MothowlTask) => {
      try {
        const days = omni?.settings.dismiss_cooldown_days ?? 14;
        await muteAnomaly({ task_id: task.id, dedup_key: task.dedup_key, days });
        toast.success(t("toastMuted", { days }));
        await refresh();
      } catch (err) {
        toast.error(t("toastError", { msg: (err as Error).message }));
      }
    },
    [omni?.settings.dismiss_cooldown_days, refresh, t],
  );

  return (
    <MothowlCtx.Provider
      value={{
        overview,
        omni,
        runner,
        agents,
        loading,
        error,
        agentsError,
        refresh,
        refreshAgents,
        startInspect,
        startOptimize,
        startOmniSync,
        muteTaskItem,
      }}
    >
      {children}
    </MothowlCtx.Provider>
  );
}

export function useMothowlData(): MothowlContextValue {
  const ctx = useContext(MothowlCtx);
  if (!ctx) {
    throw new Error("useMothowlData must be used inside MothowlDataProvider");
  }
  return ctx;
}
