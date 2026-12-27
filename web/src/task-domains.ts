import type { MothowlTask } from "./types.ts";

export type OverviewDomain = "all" | "probe_argos" | "logs" | "repos" | "pipeline";

const PROBE_ARGOS = new Set([
  "probe",
  "compute",
  "availability",
  "metric-breach",
  "argos-regression",
]);
const LOGS = new Set(["log-fingerprint", "expired-noise", "log-volume", "observability"]);
const REPOS = new Set([
  "policy-bundle",
  "upstream-drift",
  "dependency-skew",
  "dockerfile-base",
  "fastapi-alembic",
  "frontend-i18n",
  "ci-coverage",
]);
const PIPELINE = new Set(["pipeline-failure", "canary-regression", "tls", "capacity"]);

export function taskOverviewDomain(task: MothowlTask): OverviewDomain {
  const cat = (task.category || "").toLowerCase();
  if (PROBE_ARGOS.has(cat)) return "probe_argos";
  if (LOGS.has(cat)) return "logs";
  if (REPOS.has(cat)) return "repos";
  if (PIPELINE.has(cat)) return "pipeline";
  return "probe_argos";
}

export function countByOverviewDomain(tasks: MothowlTask[]): Record<OverviewDomain, number> {
  const counts: Record<OverviewDomain, number> = {
    all: tasks.length,
    probe_argos: 0,
    logs: 0,
    repos: 0,
    pipeline: 0,
  };
  for (const task of tasks) {
    counts[taskOverviewDomain(task)] += 1;
  }
  return counts;
}