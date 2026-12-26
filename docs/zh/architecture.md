---
title: 架构
description: 零 Token 双轨感知、Acahti 证据入库生命周期，以及 Benchyard L0–L3 自治诊断与调优闭环。
---

# 架构

Mothowl（读音 `/motou/`，中文：**捕蛾枭**）将零 Token 确定性感知与按需唤醒的 Agent 诊断结合为完整闭环。

## 三层闭环

1. **确定性感知（0 Token）**：Mothowl 并行执行主动 HTTP/TLS 探针（轨 A）与服务端 SQL 日志聚合及 SHA-256 错误指纹折叠（轨 B）。
2. **留证与分诊**：证据包（`report.json`、`report.md`、`report.html`、`events.jsonl`、`fingerprints.json`）通过 `--dash` 流式写入 Acahti 内置 Argos，由项目监听规则自动提单、重开与复测关单。
3. **自治修复与优化**：仅在新错误指纹、阈值越界或周期复盘时唤醒 Agent。所有动作先过 L0–L3 自治门禁，再走隔离 GitOps PR 或手机审批卡。

## 通用底座与私有配置边界

`mothowl` 引擎与官网保持 100% 租户无关。私有运行面域名、日志库 ID 与噪音基线均放在仓库外的 `~/.config/mothowl/fleet.yaml` 与 `~/.config/mothowl/known-log-noise.yaml`，且仅通过环境变量名引用凭据。
