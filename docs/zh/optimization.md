---
title: 持续优化
description: 将巡检遥测与多仓元数据转化为按优先级排序的证书、日志成本、依赖漂移与上游同步改进项。
---

# 持续优化

传统监控只在故障发生后告警；`mothowl optimize` 在事故前把运行指标与仓库状态转化为按优先级排序的持续改进清单。

## 优化信号维度

- **可用性（P1）**：HTTP/JSON 断言失败或端点异常。
- **TLS 续期窗口（P2）**：剩余有效期低于 `tls_warn_days`（默认 30 天）的证书。
- **日志风暴与成本（P2）**：15 分钟窗口内超过 `optimize_volume_threshold` 行的服务，识别无效 debug 日志与云日志账单膨胀。
- **上游同步漂移（P2）**：Fork 仓库落后 `upstream/main` 的提交数。
- **依赖版本分裂（P3）**：跨多仓并存多个框架或协议版本号。
- **确定性规范打包（Policy-as-Code）**：CI 覆盖、Dockerfile 基础镜像合规、FastAPI Alembic 迁移检查、前端 i18n 硬编码与脏/陈旧分支清理，同仓问题聚合为单张 PR 提案。

## 周度自动复盘

建议每周在隔离会话定时运行 `mothowl optimize --manifest ~/.config/mothowl/fleet.yaml --root ~/workspace`，自动输出 `L2_GITOPS_PR` 优化建议清单并准备同步 PR。
