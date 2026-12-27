---
title: Agent Skill
description: 供编码 Agent 安装使用的 Mothowl（/motou/）自动化巡检与自治运维技能说明。
---

# Mothowl (`/motou/`) Agent Skill

Mothowl（读音 `/motou/`，中文：**捕蛾枭**）是面向全域系统的自动化巡检、白盒日志指纹分析、L0–L3 自治门禁与持续优化 CLI。

## 安装

```bash
uv tool install git+https://github.com/lpythu/mothowl.git
mothowl --version
```

## 日常巡检与诊断

```bash
# 双轨主动探针 + 白盒日志指纹 + 算力水位检查
mothowl inspect --manifest ~/.config/mothowl/fleet.yaml --dash

# 故障发生时定向拉取 ±2 分钟脱敏上下文
mothowl logs --manifest ~/.config/mothowl/fleet.yaml --drilldown-app <app> --around-ts <unix_ts>

# 全仓 CI/CD 覆盖率、worktree 整洁度与上游漂移审计
mothowl repos --root ~/workspace --manifest ~/.config/mothowl/fleet.yaml --json

# 输出按优先级排序的优化建议（证书续期、日志风暴、依赖分裂）
mothowl optimize --manifest ~/.config/mothowl/fleet.yaml --root ~/workspace

# 7 域全事件同步、仓群 7 规则扫描、发版金丝雀回测与防风暴 PR 治理
mothowl omni --manifest ~/.config/mothowl/fleet.yaml --root ~/workspace --json
```

## 派发任务

在接收任务的 Benchyard 工作区安装 [Owl 技能](https://mothowl.com/skills/owl/SKILL.md)。技能涵盖在 `$HOME/wt/<ref>` 创建隔离工作树、处理已指派的 Acahti 事项、在 Benchyard 向用户提问，以及按 Playbook 执行任务和冒烟验证。

## 安全红线

1. 任何变更动作前先通过 `mothowl guard --action <action>` 判定等级。
2. 仅允许 `L0_OBSERVE` 与白名单 `L1_SAFE_HEAL` 自动执行；`L2_GITOPS_PR` 一律在独立 `git worktree` 提 PR；`L3_HUMAN_APPROVAL` 必须由人工审批卡片放行。
3. 严禁直连生产数据库写 SQL 或手工 SSH 部署（`BLOCKED`）。
4. 严禁向公共仓库提交明文凭据、内网地址或客户标识。
