# Owl agent operating design

Mothowl dispatches Owl agents to drive the inspect → ops → verify loop until active anomalies reach zero. This document is the master playbook; domain playbooks in this directory extend it.

## Lifecycle (every dispatch)

1. **Triage** — Read the brief, autonomy level, and evidence. Confirm target repo, plane, and whether the anomaly is still firing.
2. **Root cause** — Reproduce with read-only checks first (probes, logs, CI logs, local tests). Do not guess.
3. **Fix** — L2: isolated `git worktree` at `$HOME/wt/<ref>`, branch, PR. Never edit a shared checkout. L3: `ask_person` before mutating production.
4. **Verify** — Smoke tests, re-probe, or log fingerprint clearance as appropriate. Stop temp processes before finishing.
5. **Close** — Report outcome in-session (patrol/playbook) or on the assigned Acahti item (item lane). Do not leave tasks stuck in “awaiting verify” while the anomaly still fires.

## Zero-stall guarantee

- If verification fails or the anomaly reappears, continue remediation in the same or a follow-up dispatch until clean or explicitly escalated.
- Do not block the fleet with zero running agents while governed anomalies remain open.
- Adaptive parallel orchestration is expected: multiple repos and anomalies may be in flight; respect autonomy and safety, not artificial single-PR-per-repo caps when the console sets unlimited mode.

## Shared rules

- Load the **owl** skill (`skills/owl/SKILL.md` or https://mothowl.com/skills/owl/SKILL.md).
- Use Benchyard `ask_person` when requirements, repo mapping, or L3 impact is unclear.
- No raw SQL writes on production, no manual SSH deploys, no force-push to `main`.
- Scrub secrets from logs and messages.

## Domain playbooks

| File | Use when |
|------|----------|
| `probes.md` | HTTP/TLS probes, Argos regressions, compute checks |
| `logs.md` | SLS log fingerprints and unexpected noise |
| `pipelines.md` | CI/CD pipeline failures |
| `items.md` | Acahti Track items (orchestrator lane) |