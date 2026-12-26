---
title: CLI 与配置清单
description: Mothowl 命令行参数参考、YAML/JSON 配置清单结构与 Acahti Argos --dash 入库说明。
---

# CLI 与配置清单

通过 `uv tool install git+https://github.com/lpythu/mothowl.git` 安装（Python 3.12+，零运行时依赖）。

## 常用命令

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

## 配置清单格式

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
  mode: auto
  benchyard_url: https://benchyard.example.com
  token_env: MOTHOWL_RUNNER_TOKEN
  workspace: ops-runner
  folder: mothowl
  max_concurrent: 3
  acahti_project: platform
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

## 全流程控制台与 Benchyard 执行面

运行 `mothowl dashboard --manifest ~/.config/mothowl/fleet.yaml --root ~/workspace --port 7420 --sync-on-start` 启动 Web 控制台与 `GET /openapi.json`。绑定非回环地址时自动启用 `~/.config/mothowl/dashboard.token`（权限 `0600`）鉴权。配置 `MOTHOWL_RUNNER_TOKEN`（或在控制台保存只写 Token 至 `~/.config/mothowl/runner.json`）后任务直连 `benchyard-cn` `/api/mcp`，否则自动桥接复用已启用 Benchyard Runner 的 Acahti 实例。

## 流式上报至 Acahti Argos

设置 `ACAHTI_ROOT_URL` 与 `ACAHTI_TOKEN` 后在 `mothowl inspect` 加上 `--dash`。Mothowl 将调用 `POST /api/argos/runs`、推送事件与 `finish`、上传 `report.md` 与 `fingerprints.json`，并打印 `argos <sid>` 与查看链接。
