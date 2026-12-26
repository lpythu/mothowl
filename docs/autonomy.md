---
title: Autonomy guard
description: L0-L3 four-tier autonomy classification, HMAC webhook verification, and cooldown deduplication.
---

# Autonomy guard

Mothowl separates observation from mutation using a fail-closed policy engine (`mothowl.guard`).

## Four autonomy tiers

| Level | Permitted actions | Gate |
|---|---|---|
| `L0_OBSERVE` | Read-only probes, SQL log queries, ±2m context drill-down, repo audits | Unattended |
| `L1_SAFE_HEAL` | Idempotent CI rerun, image cache preload, merged worktree cleanup, report streaming | Unattended + notify |
| `L2_GITOPS_PR` | Bug fix PR, dependency bump PR, upstream sync PR, Helm tag PR | Isolated worktree PR + human merge |
| `L3_HUMAN_APPROVAL` | Production deploy/tag, channel weight/quota mutation, host disk pruning, gateway restart | Explicit approval card |
| `BLOCKED` | Raw SQL writes, direct DB mutations, manual SSH deploys, force-pushing `main`, secret deletion | Always denied |

Unknown action names fail closed to `L3_HUMAN_APPROVAL`.

## Signed webhooks and cooldowns

`verify_hmac_webhook` performs constant-time HMAC-SHA256 verification for `sha256=<hex>` headers (compatible with `X-Acahti-Signature` and `X-Hub-Signature-256`). `TriggerDeduplicator` tracks `dedup_key` timestamps so alert storms never launch duplicate agent sessions inside the cooldown window. In `mothowl dashboard`, the 4-valve Omni-Watch governor additionally enforces `<= 1` open auto-PR per repository, a daily dispatch budget, a 14-day dismissal lock (`POST /api/tasks/{id}/mute`), and priority preemption (`P1` over `P2`/`P3`).
