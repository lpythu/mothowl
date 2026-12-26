import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";

import {
  fetchAcahtiRunnerStatus,
  fetchMothowlApprovals,
  fileAcahtiOpsItem,
  requestAcahtiL3Approval,
} from "./acahti-bridge.ts";
import {
  fetchOmni,
  fetchOverview,
  muteAnomaly,
  triggerInspect,
  triggerOmniSync,
  triggerOptimize,
} from "./api.ts";
import { useT } from "./i18n/index.tsx";
import type {
  AcahtiApproval,
  AcahtiRunnerStatus,
  LogCluster,
  MothowlTask,
  OmniSnapshot,
  OverviewPayload,
} from "./types.ts";

type MothowlContextValue = {
  overview: OverviewPayload | null;
  omni: OmniSnapshot | null;
  runner: AcahtiRunnerStatus | null;
  approvals: AcahtiApproval[];
  loading: boolean;
  error: string;
  refresh: () => Promise<void>;
  startInspect: () => Promise<void>;
  startOptimize: () => Promise<void>;
  startOmniSync: () => Promise<void>;
  fileItemForTask: (task: MothowlTask, delegateRunner: boolean) => Promise<void>;
  fileItemForFingerprint: (cluster: LogCluster, bucket: string) => Promise<void>;
  fileItemForRepo: (repo: string, branch: string, issues: string[]) => Promise<void>;
  submitL3Approval: (params: {
    task?: MothowlTask;
    dedupKey: string;
    action: string;
    target: string;
    title: string;
    evidence: string;
  }) => Promise<void>;
  muteTaskItem: (task: MothowlTask) => Promise<void>;
  openItemDrawer: (itemId: number) => void;
};

const MothowlCtx = createContext<MothowlContextValue | null>(null);

export function MothowlDataProvider({ children }: { children: ReactNode }) {
  const t = useT();
  const navigate = useNavigate();
  const location = useLocation();
  const [overview, setOverview] = useState<OverviewPayload | null>(null);
  const [omni, setOmni] = useState<OmniSnapshot | null>(null);
  const [runner, setRunner] = useState<AcahtiRunnerStatus | null>(null);
  const [approvals, setApprovals] = useState<AcahtiApproval[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      const [ov, om, rn, ap] = await Promise.all([
        fetchOverview(),
        fetchOmni().catch(() => null),
        fetchAcahtiRunnerStatus(),
        fetchMothowlApprovals(),
      ]);
      setOverview(ov);
      if (om) setOmni(om);
      setRunner(rn);
      setApprovals(ap);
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

  useEffect(() => {
    if (!overview?.busy_op) return;
    const timer = window.setInterval(() => {
      void refresh();
    }, 3000);
    return () => window.clearInterval(timer);
  }, [overview?.busy_op, refresh]);

  const openItemDrawer = useCallback(
    (itemId: number) => {
      const params = new URLSearchParams(location.search);
      const alreadyOpen = Boolean(params.get("item"));
      params.set("item", String(itemId));
      void navigate(
        { pathname: location.pathname, search: `?${params.toString()}` },
        { replace: alreadyOpen, state: { ...(location.state as object | null), itemPreview: true } },
      );
    },
    [location.pathname, location.search, location.state, navigate],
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

  const fileItemForTask = useCallback(
    async (task: MothowlTask, delegateRunner: boolean) => {
      try {
        const type = task.category.includes("log") || task.category.includes("probe") ? "bug" : "ops";
        const itemId = await fileAcahtiOpsItem({
          taskId: task.id,
          dedupKey: task.dedup_key,
          project: task.resolved_project || "platform",
          type,
          title: `[${task.target}] ${task.title}`,
          description: `${task.detail}\n\n- Tier: ${task.autonomy_level}\n- Category: ${task.category}\n- Dedup: \`${task.dedup_key}\`\n- Hits: ${task.hit_count}`,
          target: task.target,
          category: task.category,
          autonomyLevel: task.autonomy_level,
          assigneeLogin: delegateRunner && runner?.enabled ? runner.delegate_login : undefined,
        });
        toast.success(t("toastItemFiled", { id: itemId }));
        await refresh();
        openItemDrawer(itemId);
      } catch (err) {
        toast.error(t("toastError", { msg: (err as Error).message }));
      }
    },
    [openItemDrawer, refresh, runner, t],
  );

  const fileItemForFingerprint = useCallback(
    async (cluster: LogCluster, bucket: string) => {
      try {
        const shortFp = cluster.fingerprint.slice(0, 12);
        const dedupKey = `log-fp:${cluster.app}:${cluster.fingerprint}`;
        const title = `[${cluster.app}] Unexpected log fingerprint ${shortFp}`;
        const detail = cluster.template || cluster.sample || "";
        const itemId = await fileAcahtiOpsItem({
          dedupKey,
          project: "platform",
          type: "bug",
          title,
          description: `- Bucket: ${bucket}\n- App: \`${cluster.app}\`\n- Fingerprint: \`${cluster.fingerprint}\`\n- Count: ${cluster.count}\n\n${detail}`,
          target: cluster.app,
          category: "log-fingerprint",
          autonomyLevel: "L2_GITOPS_PR",
          assigneeLogin: runner?.enabled ? runner.delegate_login : undefined,
        });
        toast.success(t("toastItemFiled", { id: itemId }));
        await refresh();
        openItemDrawer(itemId);
      } catch (err) {
        toast.error(t("toastError", { msg: (err as Error).message }));
      }
    },
    [openItemDrawer, refresh, runner, t],
  );

  const fileItemForRepo = useCallback(
    async (repo: string, branch: string, issues: string[]) => {
      try {
        const dedupKey = `repo-drift:${repo}`;
        const title = `[${repo}] Policy & drift remediation (${branch})`;
        const itemId = await fileAcahtiOpsItem({
          dedupKey,
          project: "platform",
          type: "ops",
          title,
          description: issues.length > 0 ? issues.map((i) => `- ${i}`).join("\n") : title,
          target: repo,
          category: "policy-bundle",
          autonomyLevel: "L2_GITOPS_PR",
          assigneeLogin: runner?.enabled ? runner.delegate_login : undefined,
        });
        toast.success(t("toastItemFiled", { id: itemId }));
        await refresh();
        openItemDrawer(itemId);
      } catch (err) {
        toast.error(t("toastError", { msg: (err as Error).message }));
      }
    },
    [openItemDrawer, refresh, runner, t],
  );

  const submitL3Approval = useCallback(
    async (params: {
      task?: MothowlTask;
      dedupKey: string;
      action: string;
      target: string;
      title: string;
      evidence: string;
    }) => {
      try {
        const { itemId, version } = await requestAcahtiL3Approval({
          taskId: params.task?.id,
          dedupKey: params.dedupKey,
          project: params.task?.resolved_project || "platform",
          title: params.title,
          summary: params.evidence.slice(0, 300),
          action: params.action,
          target: params.target,
          category: params.task?.category || "ops",
          autonomyLevel: "L3_HUMAN_APPROVAL",
          evidence: params.evidence,
          blastRadius: t("blastRadiusDefault"),
          labels: {
            tier: t("fieldTier"),
            action: t("fieldAction"),
            target: t("fieldTarget"),
            blastRadius: t("fieldBlastRadius"),
            evidence: t("fieldEvidence"),
          },
        });
        toast.success(t("toastApprovalFiled", { id: itemId, version }));
        await refresh();
        openItemDrawer(itemId);
      } catch (err) {
        toast.error(t("toastError", { msg: (err as Error).message }));
      }
    },
    [openItemDrawer, refresh, t],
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
        approvals,
        loading,
        error,
        refresh,
        startInspect,
        startOptimize,
        startOmniSync,
        fileItemForTask,
        fileItemForFingerprint,
        fileItemForRepo,
        submitL3Approval,
        muteTaskItem,
        openItemDrawer,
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
