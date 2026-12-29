# Pipeline failure playbook

## Scope

CI/CD failures (`pipeline-failure` and related categories): GitHub Actions, Acahti pipelines, Forgejo workflows tied to fleet repos.

## Triage

1. Identify `pipeline_repo`, run number, branch, commit, and log tail from dispatch evidence.
2. Classify: flake (retry), dependency/registry, test regression, infra, or config drift.
3. Check whether a newer green run already exists (Mothowl may auto-resolve when superseded).

## Root cause

- Pull full log segments around the first hard failure, not only the tail snippet.
- Correlate with merge SHA, image tag, or lockfile changes on the branch.

## Fix

- **Test/code** — Worktree PR with failing test reproduced locally when possible.
- **CI config** — Fix workflow YAML in PR; no manual workflow edits on default branch outside PR.
- **Transient** — Document rerun outcome; prefer idempotent L1 rerun only when allowlisted.

## Verify

- Green pipeline on the PR branch or `main` after merge, per team policy.
- Ensure `pipeline-failure` task can auto-close on green; re-open if failures return.