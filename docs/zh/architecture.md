---
title: 架构
description: 零 Token 双轨感知、全流程控制台、直接复用 benchyard-cn 执行面与 Acahti Argos 入库闭环。
---

# 架构

Mothowl（读音 `/motou/`，中文：**捕蛾枭**）将零 Token 确定性感知、全流程可视化控制台与 `benchyard-cn` 执行面直接复用结合为完整闭环。

## 三层闭环

1. **确定性感知（0 Token）**：Mothowl 并行执行主动 HTTP/TLS 探针（轨 A）与服务端 SQL 日志聚合及 SHA-256 错误指纹折叠（轨 B）。
2. **留证与分诊**：证据包（`report.json`、`report.md`、`report.html`、`events.jsonl`、`fingerprints.json`）通过 `--dash` 流式写入 Acahti 内置 Argos，同时本地 SQLite 状态库（`~/.local/state/mothowl/state.db`）将异常与优化建议去重收敛为 `MO-<id>` 任务。
3. **自治修复与优化**：任务直接派发至 `benchyard-cn`（`POST /api/mcp` 的 `sessions_start`、`sessions_read`、`sessions_changes`、`sessions_message(steer=true)`、`sessions_archive`），或桥接至已启用 Benchyard Runner 的 Acahti 实例（`I-N` 事项）。所有动作先过 L0–L3 自治门禁。

## 复用 benchyard-cn 与 rungent 的边界

Mothowl 直接复用 `benchyard-cn` 作为持久化执行、定时调度与修复底座，因为真实运维必须依赖隔离 Linux 工作区、`git worktree` PR 闭环、私有网络可达性与手机端 `ask_person` 审批。目标产品的 `rungent` MCP/CLI 接口由被派发的会话按只读方式调用；`mothowl dashboard` 本身提供 `GET /openapi.json` 以保持协议开放，但不内嵌额外的 `rungent-server` 进程。Omni-Watch 同时订阅 Acahti 原生 `GET /api/events` SSE 流（`Last-Event-ID` 断点续传）与签名 Webhook，覆盖 7 大事件域（代码发版、流水线、事项跟踪、Argos、知识审批、度量成本、对话指令），配合发版后 5m 金丝雀回测与四道防风暴配额门禁（每仓 `≤1` 在途 PR、日预算、14 天静默锁及分层模型池调度）。

## 通用底座与私有配置边界

`mothowl` 引擎与官网保持 100% 租户无关。私有运行面域名、日志库 ID、`benchyard-cn` 地址与噪音基线均放在仓库外的 `~/.config/mothowl/fleet.yaml`、`~/.config/mothowl/runner.json`（权限 `0600`）与 `~/.config/mothowl/known-log-noise.yaml`，且仅通过环境变量名引用凭据。
