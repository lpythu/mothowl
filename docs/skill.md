---
title: Agent skill
description: Installable skill.md for coding agents operating Mothowl (/motou/) fleets.
---

# Mothowl (`/motou/`) Agent Skill

Mothowl (pronounced `/motou/`, Chinese: **捕蛾枭**) is an autonomous inspection, white-box log intelligence, L0–L3 ops guard, and fleet optimization CLI.

## Install

```bash
uv tool install git+https://github.com/lpythu/mothowl.git
mothowl --version
```

## Daily operations

```bash
# Dual-track probes + log fingerprinting + compute checks
mothowl inspect --manifest ~/.config/mothowl/fleet.yaml --dash

# Targeted ±2m redacted stacktrace drill-down on failure
mothowl logs --manifest ~/.config/mothowl/fleet.yaml --drilldown-app <app> --around-ts <unix_ts>

# Multi-repo CI/CD coverage, worktree hygiene & upstream drift
mothowl repos --root ~/workspace --manifest ~/.config/mothowl/fleet.yaml --json

# Ranked optimization proposals (TLS horizon, log storms, version skew)
mothowl optimize --manifest ~/.config/mothowl/fleet.yaml --root ~/workspace

# 7-domain Omni-Watch sync, 54-repo policy matrix, release canaries & PR governor
mothowl omni --manifest ~/.config/mothowl/fleet.yaml --root ~/workspace --json
```

## Dispatched agents

Install the [Owl skill](https://mothowl.com/skills/owl/SKILL.md) in the Benchyard workspace that receives dispatches. It covers isolated worktrees at `$HOME/wt/<ref>`, handling the assigned Acahti item, asking the person in Benchyard, and executing playbooks with smoke tests.

## Safety rules

1. Always check `mothowl guard --action <action>` before mutating infrastructure.
2. Keep `L0_OBSERVE` and allowlisted `L1_SAFE_HEAL` unattended; prepare `L2_GITOPS_PR` in isolated `git worktree`s; request human approval for every `L3_HUMAN_APPROVAL` action.
3. Never run raw SQL writes against production databases or manual SSH deploys (`BLOCKED`).
4. Never commit plaintext secrets, internal hostnames, or customer identifiers into public repositories.
