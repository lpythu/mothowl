---
title: CLI & manifest
description: Mothowl command reference, YAML/JSON manifest schema, and Acahti Argos --dash ingest.
---

# CLI & manifest

Install with `uv tool install git+https://github.com/lpythu/mothowl.git` (Python 3.12+, zero runtime dependencies).

## Commands

```bash
mothowl --version
mothowl inspect --manifest ~/.config/mothowl/fleet.yaml [--window 15m] [--out out] [--dash] [--json]
mothowl logs --manifest ~/.config/mothowl/fleet.yaml [--window 15m] [--drilldown-app app --around-ts 1766718000]
mothowl repos --root ~/workspace [--manifest ~/.config/mothowl/fleet.yaml] [--json]
mothowl optimize --manifest ~/.config/mothowl/fleet.yaml [--root ~/workspace]
mothowl omni --manifest ~/.config/mothowl/fleet.yaml [--root ~/workspace] [--state-db ~/.local/state/mothowl/state.db] [--json]
mothowl dashboard --manifest ~/.config/mothowl/fleet.yaml [--root ~/workspace] [--port 7420] [--interval 600] [--sync-on-start]
mothowl guard --action prod_deploy
mothowl guard --verify-webhook --signature "sha256=..." --secret "$SECRET" --body '{"ok":true}'
```

## Manifest schema

```yaml
env: prod
workspace_root: ~/workspace
noise_baseline: known-log-noise.yaml
tls_warn_days: 30
probes:
  - name: gateway-health
    url: https://api.example.com/health
    plane: cloud
    expected_statuses: [200]
    max_latency_s: 5.0
    min_tls_days: 14
    json_key: status
sls:
  enabled: true
  project: example-log-project
  logstore: stdout
  endpoint: cn-beijing.log.aliyuncs.com
  access_key_id_env: ALIBABA_CLOUD_ACCESS_KEY_ID
  access_key_secret_env: ALIBABA_CLOUD_ACCESS_KEY_SECRET
  volume_threshold_per_window: 500000
  optimize_volume_threshold: 50000
compute:
  disks:
    - path: /
      min_free_pct: 15
  tailscale:
    enabled: true
    required_hosts: []
  ssh_hosts:
    - name: mac-runner
      ssh_alias: macbook
      min_disk_free_pct: 15
      skip_if_offline: true
      expected_runners: []
upstream_pairs:
  - upstream: upstream-repo
    downstream: forked-repo
benchyard:
  benchyard_url: https://benchyard.example.com
  token_env: MOTHOWL_RUNNER_TOKEN
  workspace: ops-runner
  folder: mothowl
  items_max_concurrent: 6
  ops_max_concurrent: 4
  auto_archive_after_s: 300
acahti:
  acahti_url: https://acahti.example.com
  token_env: ACAHTI_TOKEN
  delegate_login: owl
playbooks:
  - id: compute-audit
    title: Review idle compute
    enabled: true
    interval_s: 3600
    target: compute
    autonomy_level: L0_OBSERVE
    playbook_url: https://ops.example.com/playbooks/compute.md
    playbook_token_env: COMPUTE_PLAYBOOK_TOKEN
    prompt: Report idle capacity and verify the inventory.
policy:
  allowed_base_registries: []
omni:
  enabled: true
  sse_enabled: true
  canary_window_s: 300
  per_repo_open_pr_cap: 1
  daily_dispatch_budget: 3
  dismiss_cooldown_days: 14
  auto_heal_l1: true
  auto_dispatch_l2: false
  allowlist_repos: []
  webhook_secret_env: MOTHOWL_WEBHOOK_SECRET
```

## Full-lifecycle Dashboard & Benchyard runner

Run `mothowl dashboard --manifest ~/.config/mothowl/fleet.yaml --root ~/workspace --port 7420 --sync-on-start` to launch the Web Console and `GET /openapi.json`. Non-loopback binds automatically enforce a mode-`0600` bearer token at `~/.config/mothowl/dashboard.token`.

Configure the Benchyard workspace and token to enable autonomous dispatch. Mothowl polls assigned open items using an Acahti token with access to the global open-item view. The item and ops lanes have independent capacities. Playbooks run on their configured intervals, with one active run per ID. Patrol fixes remain governed by the allowlist and dispatch budget. Fleet shows pending questions and approvals with a link to the Benchyard session.

## Streaming to Acahti Argos

Set `ACAHTI_ROOT_URL` and `ACAHTI_TOKEN`, then pass `--dash` to `mothowl inspect`. Mothowl opens a run at `POST /api/argos/runs`, uploads events and `finish`, attaches `report.md` and `fingerprints.json`, and prints `argos <sid>` alongside the run URL.
