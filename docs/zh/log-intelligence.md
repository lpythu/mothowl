---
title: 日志智能
description: 敏感信息脱敏、动态字段归一化、SHA-256 错误指纹聚类，以及强制过期锁的噪音基线。
---

# 日志智能

直接把数百万行原始容器日志喂给大模型不仅高耗 Token，还易泄露凭据并淹没真实故障。Mothowl 将统计与过滤下推到日志库，仅传输数 KB 级的脱敏指纹摘要。

## 指纹聚类流水线

1. **敏感信息脱敏**：自动掩码 `Bearer` 令牌、URL 内嵌账密（`https://user:pass@`）以及包含 `password`、`token`、`secret`、`api_key`、`access_key`、`authorization` 的键值。
2. **动态字段归一化**：将 ISO/syslog 时间戳、UUID、Pod 哈希后缀、IPv4/IPv6 地址、十六进制摘要和数字统一折叠为占位符（`<ts>`、`<uuid>`、`<pod>`、`<ip>`、`<hex>`、`<num>`）。
3. **确定性聚类**：对 `app|normalized` 计算 12 位十六进制 SHA-256 指纹 ID，汇总级别、次数、首末次出现时间与单条脱敏样本。

## 带过期锁的噪音基线

`known-log-noise.yaml` 强制要求每条抑制规则同时绑定工单号 `ticket`（如 `I-42`）与过期日期 `expires`（`YYYY-MM-DD`）。已过期的静默规则会主动报错，杜绝问题被永久掩埋。

## 定向堆栈回查

当新指纹出现或计数越界时，使用 `mothowl logs --drilldown-app <app> --around-ts <unix>` 仅拉取故障点前后 2 分钟的脱敏上下文，联动本地代码仓快速定位根因。
