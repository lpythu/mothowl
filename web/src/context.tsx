import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

import {
  fetchAgents,
  fetchOmni,
  fetchOverview,
  fetchRunner,
  muteAnomaly,
  spinupAgent,
  triggerInspect,
  triggerOmniSync,
  triggerOptimize,
} from "./api.ts";
import { useT } from "./i18n/index.tsx";
import type {
  AgentsListPayload,
  DrilldownLine,
  LogCluster,
  MothowlTask,
  OmniSnapshot,
  OverviewPayload,
  ProbeCase,
  RunnerConfig,
} from "./types.ts";

type AdhocSpinupParams = {
  title: string;
  target: string;
  autonomyLevel: "L0_OBSERVE" | "L1_SAFE_HEAL" | "L2_GITOPS_PR" | "L3_HUMAN_APPROVAL";
  prompt: string;
  agent?: string;
  model?: string;
  category?: string;
};

type MothowlContextValue = {
  overview: OverviewPayload | null;
  omni: OmniSnapshot | null;
  runner: RunnerConfig | null;
  agents: AgentsListPayload | null;
  loading: boolean;
  error: string;
  spinningUpKey: string;
  refresh: () => Promise<void>;
  refreshAgents: (includeArchived?: boolean) => Promise<void>;
  startInspect: () => Promise<void>;
  startOptimize: () => Promise<void>;
  startOmniSync: () => Promise<void>;
  spinupForTask: (task: MothowlTask) => Promise<string | null>;
  spinupForFingerprint: (cluster: LogCluster, bucket: string, drillLines?: DrilldownLine[]) => Promise<string | null>;
  spinupForProbe: (probe: ProbeCase) => Promise<string | null>;
  spinupForRepo: (repo: string, branch: string, issues: string[]) => Promise<string | null>;
  spinupAdhocAgent: (params: AdhocSpinupParams) => Promise<string | null>;
  muteTaskItem: (task: MothowlTask) => Promise<void>;
  openAgentInspector: (sessionId: string) => void;
};

const MothowlCtx = createContext<MothowlContextValue | null>(null);

export function MothowlDataProvider({ children }: { children: ReactNode }) {
  const t = useT();
  const navigate = useNavigate();
  const [overview, setOverview] = useState<OverviewPayload | null>(null);
  const [omni, setOmni] = useState<OmniSnapshot | null>(null);
  const [runner, setRunner] = useState<RunnerConfig | null>(null);
  const [agents, setAgents] = useState<AgentsListPayload | null>(null);
  const [includeArchivedAgents, setIncludeArchivedAgents] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [spinningUpKey, setSpinningUpKey] = useState("");

  const refreshAgents = useCallback(
    async (includeArchived?: boolean) => {
      const inc = includeArchived ?? includeArchivedAgents;
      if (includeArchived !== undefined) setIncludeArchivedAgents(includeArchived);
      try {
        const res = await fetchAgents({ includeArchived: inc, limit: 40 });
        setAgents(res);
      } catch {
        // Keep previous snapshot when Benchyard is temporarily unreachable
      }
    },
    [includeArchivedAgents],
  );

  const refresh = useCallback(async () => {
    try {
      const [ov, om, rn, ag] = await Promise.all([
        fetchOverview(),
        fetchOmni().catch(() => null),
        fetchRunner().catch(() => null),
        fetchAgents({ includeArchived: includeArchivedAgents, limit: 40 }).catch(() => null),
      ]);
      setOverview(ov);
      if (om) setOmni(om);
      if (rn) setRunner(rn);
      else if (ov.runner) setRunner(ov.runner);
      if (ag) setAgents(ag);
      setError("");
    } catch (err) {
      setError((err as Error).message || "unknown error");
    } finally {
      setLoading(false);
    }
  }, [includeArchivedAgents]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    if (!overview?.busy_op) return;
    const timer = window.setInterval(() => {
      void refresh();
    }, 3000);
    return () => window.clearInterval(timer);
  }, [overview?.busy_op, refresh]);

  useEffect(() => {
    const activeCount = agents?.active_count ?? 0;
    if (activeCount <= 0) return;
    const timer = window.setInterval(() => {
      void refreshAgents();
    }, 5000);
    return () => window.clearInterval(timer);
  }, [agents?.active_count, refreshAgents]);

  const openAgentInspector = useCallback(
    (sessionId: string) => {
      void navigate(`/mothowl/agents?session=${encodeURIComponent(sessionId)}`);
    },
    [navigate],
  );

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

  const spinupForTask = useCallback(
    async (task: MothowlTask): Promise<string | null> => {
      const key = `task:${task.id}`;
      setSpinningUpKey(key);
      try {
        const res = await spinupAgent({ task_id: task.id });
        toast.success(t("toastAgentSpunUp", { ref: res.task.ref, sid: res.session_id.slice(0, 8) }));
        await Promise.all([refresh(), refreshAgents()]);
        openAgentInspector(res.session_id);
        return res.session_id;
      } catch (err) {
        toast.error(t("toastError", { msg: (err as Error).message }));
        return null;
      } finally {
        setSpinningUpKey("");
      }
    },
    [openAgentInspector, refresh, refreshAgents, t],
  );

  const spinupForFingerprint = useCallback(
    async (cluster: LogCluster, bucket: string, drillLines?: DrilldownLine[]): Promise<string | null> => {
      const dedupKey = `log-fp:${cluster.app}:${cluster.fingerprint}`;
      setSpinningUpKey(dedupKey);
      try {
        const shortFp = cluster.fingerprint.slice(0, 12);
        const contextSample =
          drillLines && drillLines.length > 0
            ? drillLines
                .slice(-20)
                .map((ln) => `${ln.timestamp} ${ln.line}`)
                .join("\n")
            : "";
        const res = await spinupAgent({
          dedup_key: dedupKey,
          stage: "inspect",
          category: "log-fingerprint",
          priority: bucket === "unexpected" ? "P1" : "P2",
          autonomy_level: "L2_GITOPS_PR",
          target: cluster.app,
          title: `Unexpected log fingerprint ${shortFp}`,
          detail: (cluster.template || cluster.sample || "").slice(0, 500),
          evidence: {
            bucket,
            app: cluster.app,
            fingerprint: cluster.fingerprint,
            count: cluster.count,
            last_ts: cluster.last_ts,
            drilldown_tail: contextSample.slice(0, 1800),
          },
        });
        toast.success(t("toastAgentSpunUp", { ref: res.task.ref, sid: res.session_id.slice(0, 8) }));
        await Promise.all([refresh(), refreshAgents()]);
        openAgentInspector(res.session_id);
        return res.session_id;
      } catch (err) {
        toast.error(t("toastError", { msg: (err as Error).message }));
        return null;
      } finally {
        setSpinningUpKey("");
      }
    },
    [openAgentInspector, refresh, refreshAgents, t],
  );

  const spinupForProbe = useCallback(
    async (probe: ProbeCase): Promise<string | null> => {
      const dedupKey = `probe:${probe.id}`;
      setSpinningUpKey(dedupKey);
      try {
        const target = probe.metrics?.instance || probe.group || probe.id;
        const isTls = probe.metrics?.tls_days_remaining != null && probe.metrics.tls_days_remaining < 21;
        const res = await spinupAgent({
          dedup_key: dedupKey,
          stage: "inspect",
          category: isTls ? "tls" : "probe",
          priority: probe.status === "fail" ? "P1" : "P2",
          autonomy_level: isTls ? "L2_GITOPS_PR" : "L0_OBSERVE",
          target,
          title: `Probe ${probe.status}: ${probe.title}`,
          detail: (probe.error || probe.summary || probe.title).slice(0, 500),
          evidence: {
            probe_id: probe.id,
            status: probe.status,
            elapsed_s: probe.elapsed_s,
            metrics: probe.metrics ?? {},
          },
        });
        toast.success(t("toastAgentSpunUp", { ref: res.task.ref, sid: res.session_id.slice(0, 8) }));
        await Promise.all([refresh(), refreshAgents()]);
        openAgentInspector(res.session_id);
        return res.session_id;
      } catch (err) {
        toast.error(t("toastError", { msg: (err as Error).message }));
        return null;
      } finally {
        setSpinningUpKey("");
      }
    },
    [openAgentInspector, refresh, refreshAgents, t],
  );

  const spinupForRepo = useCallback(
    async (repo: string, branch: string, issues: string[]): Promise<string | null> => {
      const dedupKey = `repo-drift:${repo}`;
      setSpinningUpKey(dedupKey);
      try {
        const res = await spinupAgent({
          dedup_key: dedupKey,
          stage: "optimize",
          category: "policy-bundle",
          priority: "P2",
          autonomy_level: "L2_GITOPS_PR",
          target: repo,
          title: `Policy & drift remediation (${branch})`,
          detail: (issues.length > 0 ? issues.join(" · ") : `Drift check on ${repo}`).slice(0, 500),
          evidence: { repo, branch, issues },
        });
        toast.success(t("toastAgentSpunUp", { ref: res.task.ref, sid: res.session_id.slice(0, 8) }));
        await Promise.all([refresh(), refreshAgents()]);
        openAgentInspector(res.session_id);
        return res.session_id;
      } catch (err) {
        toast.error(t("toastError", { msg: (err as Error).message }));
        return null;
      } finally {
        setSpinningUpKey("");
      }
    },
    [openAgentInspector, refresh, refreshAgents, t],
  );

  const spinupAdhocAgent = useCallback(
    async (params: AdhocSpinupParams): Promise<string | null> => {
      setSpinningUpKey("adhoc");
      try {
        const res = await spinupAgent({
          adhoc: true,
          title: params.title,
          target: params.target || "fleet",
          category: params.category || "patrol",
          priority: "P2",
          autonomy_level: params.autonomyLevel,
          prompt: params.prompt,
          agent: params.agent || undefined,
          model: params.model || undefined,
        });
        toast.success(t("toastAgentSpunUp", { ref: res.task.ref, sid: res.session_id.slice(0, 8) }));
        await Promise.all([refresh(), refreshAgents()]);
        openAgentInspector(res.session_id);
        return res.session_id;
      } catch (err) {
        toast.error(t("toastError", { msg: (err as Error).message }));
        return null;
      } finally {
        setSpinningUpKey("");
      }
    },
    [openAgentInspector, refresh, refreshAgents, t],
  );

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
        spinningUpKey,
        refresh,
        refreshAgents,
        startInspect,
        startOptimize,
        startOmniSync,
        spinupForTask,
        spinupForFingerprint,
        spinupForProbe,
        spinupForRepo,
        spinupAdhocAgent,
        muteTaskItem,
        openAgentInspector,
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
