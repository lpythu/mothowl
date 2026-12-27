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

## 全流程控制台与 Benchyard 执行面

运行 `mothowl dashboard --manifest ~/.config/mothowl/fleet.yaml --root ~/workspace --port 7420 --sync-on-start` 启动 Web 控制台与 `GET /openapi.json`。绑定非回环地址时自动启用 `~/.config/mothowl/dashboard.token`（权限 `0600`）鉴权。

配置 Benchyard 工作区和令牌即可启用自治派发。Mothowl 使用可访问全局未关闭事项视图的 Acahti 令牌轮询已指派事项。事项通道与巡检通道分别限制并发数。Playbook 按各自间隔运行，同一 ID 同时只保留一次活动派发。巡检修复遵循白名单和派发预算。待处理问题和审批会在舰队页面显示，并链接至对应的 Benchyard 会话。

## 流式上报至 Acahti Argos

设置 `ACAHTI_ROOT_URL` 与 `ACAHTI_TOKEN` 后在 `mothowl inspect` 加上 `--dash`。Mothowl 将调用 `POST /api/argos/runs`、推送事件与 `finish`、上传 `report.md` 与 `fingerprints.json`，并打印 `argos <sid>` 与查看链接。
