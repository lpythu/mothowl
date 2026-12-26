export type Heartbeat = {
  alive: boolean;
  version: string;
  started_at: string;
  uptime_s: number;
  busy_op: string;
  live_phase: string;
  live_step: string;
  live_progress: number;
  patrol_interval_s: number;
  last_patrol_at: string;
  next_patrol_at: string;
  patrol_cycles: number;
  sse_connected: boolean;
  sse_events: number;
};

export type ProbeCase = {
  id: string;
  title: string;
  group: string;
  status: string;
  elapsed_s: number;
  summary: string;
  error: string;
  metrics?: {
    instance?: string;
    protocol?: string;
    status_code?: number;
    latency_s?: number;
    tls_days_remaining?: number | null;
  };
};

export type LogVolume = {
  app: string;
  count: number;
};

export type LogCluster = {
  app: string;
  fingerprint: string;
  count: number;
  level?: string;
  template?: string;
  sample?: string;
  ticket?: string;
  expires?: string;
  last_ts?: number;
  reason?: string;
};

export type NoiseEvaluation = {
  unexpected?: LogCluster[];
  expired?: LogCluster[];
  suppressed?: LogCluster[];
};

export type MothowlTask = {
  id: number;
  ref: string;
  dedup_key: string;
  stage: string;
  category: string;
  type_key?: string;
  priority: string;
  autonomy_level: string;
  target: string;
  title: string;
  detail: string;
  hit_count: number;
  runner_backend: string;
  runner_status: string;
  loop_stage: string;
  acahti_item_id: number | null;
  resolved_repo?: string;
  resolved_project?: string;
  auto_followup_state?: string;
  evidence?: Record<string, unknown>;
  updated_at: string;
  last_seen_at: string;
};

export type InstanceMatrixRow = {
  id: string;
  name: string;
  product: string;
  tier: string;
  transport: string;
  status: string;
  pass_count: number;
  fail_count: number;
  total_count: number;
  max_latency_s: number;
  min_tls_days: number | null;
};

export type QuotaUsage = {
  daily_dispatched?: number;
  daily_budget?: number;
  active_pr_repos?: number;
  per_repo_open_pr_cap?: number;
  dismiss_cooldown_days?: number;
};

export type OmniSettings = {
  enabled: boolean;
  sse_enabled: boolean;
  canary_window_s: number;
  per_repo_open_pr_cap: number;
  daily_dispatch_budget: number;
  dismiss_cooldown_days: number;
  auto_heal_l1: boolean;
  auto_dispatch_l2: boolean;
  sync_remote_repos: boolean;
  allowlist_repos: string[];
};

export type RepoSnapshot = {
  repo: string;
  remote_host: string;
  branch: string;
  head_sha: string;
  head_subject: string;
  latest_tag: string;
  ci_platforms: string[];
  health_score: number;
  policy_summary?: {
    rules?: Record<string, string>;
    issues?: string[];
  };
};

export type ReleaseCanary = {
  repo: string;
  tag_or_sha: string;
  status: string;
  released_at: string;
  check_after?: string;
};

export type OmniSnapshot = {
  settings: OmniSettings;
  quota_usage: QuotaUsage;
  repo_matrix: RepoSnapshot[];
  canaries: ReleaseCanary[];
  last_sync_at: string;
  domain_counts: Record<string, number>;
};

export type OverviewPayload = {
  version: string;
  busy_op: string;
  heartbeat: Heartbeat;
  omni_summary?: {
    quota?: QuotaUsage;
    sse?: { connected?: boolean; events_received?: number };
    repo_count?: number;
  };
  instances: InstanceMatrixRow[];
  pipeline: {
    open_tasks: number;
    active_sessions: number;
    detected_count: number;
    fixing_count: number;
    verifying_count: number;
    verified_count: number;
    auto_verified_count: number;
    avg_mttr_s: number | null;
  };
  latest_inspection: {
    stamp: string;
    env: string;
    status: string;
    pass_count: number;
    fail_count: number;
    skip_count: number;
    min_tls_days: number | null;
    unexpected_clusters: number;
    expired_clusters: number;
    suppressed_clusters: number;
    argos_sid: string;
    argos_url: string;
    created_at: string;
    report?: { cases?: ProbeCase[] };
    findings?: {
      volumes?: LogVolume[];
      noise_evaluation?: NoiseEvaluation;
    };
  } | null;
  tasks: MothowlTask[];
};

export type DrilldownLine = {
  timestamp: string;
  pod: string;
  line: string;
};

export type GuardDecision = {
  action: string;
  level: "L0_OBSERVE" | "L1_SAFE_HEAL" | "L2_GITOPS_PR" | "L3_HUMAN_APPROVAL" | "BLOCKED";
  allowed_unattended: boolean;
  requires_approval: boolean;
  reason: string;
};

export type AcahtiRunnerStatus = {
  enabled: boolean;
  delegate_login: string;
  agent?: string;
  model?: string;
};

export type AcahtiApproval = {
  id: number;
  item_id: number;
  version: string;
  flow_key?: string;
  title: string;
  status: "pending" | "approved" | "rejected" | "cancelled";
  requester_login: string;
  created_at: string;
  updated_at: string;
};
