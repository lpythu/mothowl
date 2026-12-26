---
title: 自治门禁
description: L0–L3 四级自治权限分级、HMAC Webhook 验签，以及告警风暴冷却去重。
---

# 自治门禁

Mothowl 通过默认封闭（fail-closed）的策略引擎（`mothowl.guard`）严格隔离观测与写操作。

## 四级自治权限

| 等级 | 允许动作 | 门禁机制 |
|---|---|---|
| `L0_OBSERVE` | 只读探针、SQL 日志统计、±2 分钟定向回查、仓库审计 | 无人值守全自动 |
| `L1_SAFE_HEAL` | 幂等重跑抖动 CI、预载镜像缓存、清理已合并 worktree、上报证据 | 无人值守 + 事后通知 |
| `L2_GITOPS_PR` | 修复 PR、依赖升级 PR、上游同步 PR、Helm tag 更新 PR | 独立 worktree 提 PR + 人工合并 |
| `L3_HUMAN_APPROVAL` | 生产发布/打 tag、渠道权重与配额变更、磁盘清理、网关重启 | 手机审批卡明确批准 |
| `BLOCKED` | 生产库直写 SQL、手工 SSH 部署、强推 `main`、删除 Secret | 永久拒绝 |

任何未分类的动作均默认降级为 `L3_HUMAN_APPROVAL`。

## 签名 Webhook 与冷却去重

`verify_hmac_webhook` 对 `sha256=<hex>` 请求头（兼容 `X-Acahti-Signature` 与 `X-Hub-Signature-256`）执行恒定时间 HMAC-SHA256 验签。`TriggerDeduplicator` 维护 `dedup_key` 时间窗，防止告警风暴在冷却期内重复拉起 Agent 会话。在 `mothowl dashboard` 中，Omni-Watch 四道防风暴门禁进一步强制每仓 `≤ 1` 张在途自动 PR、单日派发预算、14 天静默锁（`POST /api/tasks/{id}/mute`）与 `P1` 优先级抢占。
