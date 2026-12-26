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
```

## Streaming to Acahti Argos

Set `ACAHTI_ROOT_URL` and `ACAHTI_TOKEN`, then pass `--dash` to `mothowl inspect`. Mothowl opens a run at `POST /api/argos/runs`, uploads events and `finish`, attaches `report.md` and `fingerprints.json`, and prints `argos <sid>` alongside the run URL.
