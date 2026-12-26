---
title: 文档概览
description: Mothowl（/motou/ · 捕蛾枭）架构、日志智能、L0–L3 自治门禁、持续优化与 CLI 参考入口。
---

# Mothowl 文档概览

Mothowl（读音 `/motou/`，中文名：**捕蛾枭**）是一个零运行时依赖的 Python 命令行引擎，用于全域系统自动化巡检、白盒日志智能聚类、L0–L3 运维门禁与持续优化。

## Quick start

```bash
uv tool install git+https://github.com/lpythu/mothowl.git
mothowl --version
mothowl inspect --manifest ~/.config/mothowl/fleet.yaml --dash
mothowl repos --root ~/workspace --json
mothowl optimize --manifest ~/.config/mothowl/fleet.yaml --root ~/workspace
```

## Dual-track sensing

1. **A 轨（主动探针）**：并发校验 HTTP 状态码、延迟预算、JSON/正文断言与 TLS 证书剩余有效期，在用户反馈前捕获故障与过期风险。
2. **B 轨（白盒日志智能）**：下推 SQL 聚合统计，自动脱敏凭据并折叠动态字段为 SHA-256 错误指纹，对噪音白名单强制执行工单与过期日期锁定。
3. **分级自治（L0–L3）**：确定性观测全程 0 Token 运行；仅在新指纹或阈值越界时唤醒编码 Agent，所有动作须先通过 `mothowl guard --action <action>` 门禁判定。

## Guide map

| 专题 | 说明 |
|---|---|
| [架构](/zh/docs/architecture/) | 三层闭环、Argos/Acahti `--dash` 入库流与公私配置边界。 |
| [日志智能](/zh/docs/log-intelligence/) | 凭据脱敏、SHA-256 错误指纹聚类与工单锁噪音过期机制。 |
| [自治门禁](/zh/docs/autonomy/) | `L0_OBSERVE` 至 `L3_HUMAN_APPROVAL`、永久阻断操作与 HMAC 验签。 |
| [持续优化](/zh/docs/optimization/) | 证书续期窗口、日志成本风暴、上游仓库漂移与依赖分裂治理。 |
| [CLI 与配置清单](/zh/docs/cli/) | 命令参数、`fleet.yaml` 清单结构与证据包输出契约。 |
| [Agent Skill](/zh/docs/skill/) | 供编码 Agent 安装使用的 [`/zh/skill.md`](/zh/skill.md) 规范。 |
