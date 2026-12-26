// Native HTML/CSS/SVG previews for the Mothowl (/motou/) standalone Hero landing page.
// Uses 100% synthetic tenant-free example names (api.acme.example, billing-worker, OPS-142).

const probeRows = {
  en: [
    ["api-gateway", "https://api.acme.example/health", "200", "48 ms", "61d", "ok"],
    ["auth-service", "https://auth.acme.example/ready", "200", "63 ms", "84d", "ok"],
    ["edge-docs", "https://docs.acme.example/", "200", "31 ms", "112d", "ok"],
  ],
  zh: [
    ["api-gateway", "https://api.acme.example/health", "200", "48 ms", "61 天", "ok"],
    ["auth-service", "https://auth.acme.example/ready", "200", "63 ms", "84 天", "ok"],
    ["edge-docs", "https://docs.acme.example/", "200", "31 ms", "112 天", "ok"],
  ],
};

export function dualTrackConsolePreview(lang) {
  const isZh = lang === "zh";
  const t = isZh
    ? {
        cmd: "mothowl inspect --manifest fleet.yaml --dash",
        badge: "0 LLM tokens · 1.38s",
        kpis: [
          ["主动探针", "28 / 28", "全部 200 OK"],
          ["最短 TLS 剩余", "61 天", "阈值 >= 14 天"],
          ["15 分钟日志下推", "184,920 行", "SQL 服务端聚合"],
          ["捕获新飞蛾", "1", "已唤醒 L2 PR 草案", true],
        ],
        trackA: "A 轨 · 主动 HTTP/TLS 探针",
        colTarget: "目标",
        colStatus: "状态",
        colLat: "延迟",
        colTls: "TLS",
        trackB: "B 轨 · 脱敏 SHA-256 日志指纹",
        fpNew: "新捕获 · 升级 L2_GITOPS_PR",
        fpSuppressed: "已抑制 · OPS-142（2027-01-15 过期）",
        newLog: "billing-worker · TimeoutError retrying charge token=[REDACTED] req=&lt;UUID&gt;",
        oldLog: "ingress-proxy · client aborted keep-alive peer=&lt;IP&gt;",
        caption: "确定性观测（A 轨探针 + B 轨下推 SQL 指纹）全程 0 Token 运行；仅在新错误指纹出现时触发 Agent 排查。",
      }
    : {
        cmd: "mothowl inspect --manifest fleet.yaml --dash",
        badge: "0 LLM tokens · 1.38s",
        kpis: [
          ["Active probes", "28 / 28", "All 200 OK"],
          ["Min TLS horizon", "61d", "Budget >= 14d"],
          ["15m SQL log scan", "184,920", "Server-side aggregate"],
          ["New moths caught", "1", "Escalated to L2 PR", true],
        ],
        trackA: "Track A · Active HTTP/TLS probes",
        colTarget: "Target",
        colStatus: "Code",
        colLat: "Latency",
        colTls: "TLS",
        trackB: "Track B · Redacted SHA-256 log fingerprints",
        fpNew: "NEW · Escalate L2_GITOPS_PR",
        fpSuppressed: "MUTED · OPS-142 (exp 2027-01-15)",
        newLog: "billing-worker · TimeoutError retrying charge token=[REDACTED] req=&lt;UUID&gt;",
        oldLog: "ingress-proxy · client aborted keep-alive peer=&lt;IP&gt;",
        caption: "Deterministic sensing runs at zero LLM tokens; agents awaken only when a novel error fingerprint appears.",
      };

  const kpis = t.kpis
    .map(
      ([label, val, hint, warn]) =>
        `<div class="mo-kpi${warn ? " is-amber" : ""}"><span>${label}</span><strong>${val}</strong><small>${hint}</small></div>`,
    )
    .join("");

  const rows = probeRows[lang]
    .map(
      ([name, url, code, lat, tls]) =>
        `<tr><td><b>${name}</b><small>${url}</small></td><td><i class="mo-ok">${code}</i></td><td class="mo-num">${lat}</td><td class="mo-num">${tls}</td></tr>`,
    )
    .join("");

  return `<figure class="mo-console">
  <div class="mo-chrome">
    <span class="mo-dots" aria-hidden="true"><i></i><i></i><i></i></span>
    <code>$ ${t.cmd}</code>
    <span class="mo-badge">${t.badge}</span>
  </div>
  <div class="mo-kpis">${kpis}</div>
  <div class="mo-split">
    <div class="mo-pane">
      <div class="mo-pane-head">${t.trackA}</div>
      <div class="table-scroll mo-table-wrap">
        <table class="mo-table">
          <thead><tr><th>${t.colTarget}</th><th>${t.colStatus}</th><th>${t.colLat}</th><th>${t.colTls}</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </div>
    <div class="mo-pane">
      <div class="mo-pane-head">${t.trackB}</div>
      <div class="mo-fp-list">
        <div class="mo-fp is-new">
          <div class="mo-fp-top"><code>fp_9c41e0b2</code><span class="mo-tag-amber">${t.fpNew}</span></div>
          <p><code>${t.newLog}</code></p>
        </div>
        <div class="mo-fp is-muted">
          <div class="mo-fp-top"><code>fp_3a7d18f0</code><span class="mo-tag-muted">${t.fpSuppressed}</span></div>
          <p><code>${t.oldLog}</code></p>
        </div>
      </div>
    </div>
  </div>
  <figcaption>${t.caption}</figcaption>
</figure>`;
}

export function fingerprintPipelinePreview(lang) {
  const isZh = lang === "zh";
  const stages = isZh
    ? [
        ["01", "原始日志行", "2026-12-26T04:12Z ERROR billing-worker retry\ntoken=sk_live_98x2 req=a4f1-... peer=203.0.113.9"],
        ["02", "敏感凭据脱敏", "token=[REDACTED] authorization=[REDACTED]\n密钥与令牌绝不落盘、绝不上传模型"],
        ["03", "动态字段归一化", "req=&lt;UUID&gt; peer=&lt;IP&gt; latency=&lt;NUM&gt;ms\n消除时间戳与随机 ID 带来的伪分裂"],
        ["04", "SHA-256 指纹与过期锁", "fp_9c41e0b2 · 15m 命中 42 次\n噪音白名单强制绑定 OPS-142 + 到期日"],
      ]
    : [
        ["01", "Raw log line", "2026-12-26T04:12Z ERROR billing-worker retry\ntoken=sk_live_98x2 req=a4f1-... peer=203.0.113.9"],
        ["02", "Secret redaction", "token=[REDACTED] authorization=[REDACTED]\nCredentials never hit artifacts or LLMs"],
        ["03", "Volatile normalization", "req=&lt;UUID&gt; peer=&lt;IP&gt; latency=&lt;NUM&gt;ms\nCollapses timestamps &amp; IDs to one cluster"],
        ["04", "SHA-256 & ticket lock", "fp_9c41e0b2 · 42 hits / 15m\nNoise rules require ticket + expiry date"],
      ];

  return `<div class="mo-pipeline">${stages
    .map(
      ([idx, title, sample], i) =>
        `<div class="mo-stage${i === 3 ? " is-final" : ""}">
  <div class="mo-stage-head"><span>${idx}</span><strong>${title}</strong></div>
  <pre><code>${sample}</code></pre>
</div>`,
    )
    .join("")}</div>`;
}

export function autonomyMatrixPreview(lang) {
  const isZh = lang === "zh";
  const tiers = isZh
    ? [
        ["L0_OBSERVE", "无人值守", "ok", "探针巡检、TLS 监控、±2m 日志下钻、漂移盘点"],
        ["L1_SAFE_HEAL", "白名单自愈", "ok", "幂等缓存刷新、临时目录清理、事后通知"],
        ["L2_GITOPS_PR", "隔离 PR", "info", "依赖对齐、上游同步、修复补丁（worktree 提 PR）"],
        ["L3_HUMAN_APPROVAL", "人工拍板", "amber", "生产发版、配置变更、路由切换（强制手机审批）"],
        ["BLOCKED", "永久阻断", "danger", "直写生产库 SQL、绕过流水线手动 SSH 部署"],
      ]
    : [
        ["L0_OBSERVE", "Unattended", "ok", "Probes, TLS checks, ±2m log drill-down, drift audit"],
        ["L1_SAFE_HEAL", "Allowlisted", "ok", "Idempotent cache flush & safe retries with notice"],
        ["L2_GITOPS_PR", "Isolated PR", "info", "Dependency skew, upstream sync & fixes via worktree"],
        ["L3_HUMAN_APPROVAL", "Sign-off", "amber", "Production releases & routing cuts require approval"],
        ["BLOCKED", "Hard denied", "danger", "Raw prod SQL writes & manual SSH deployments"],
      ];

  return `<div class="mo-matrix">${tiers
    .map(
      ([tier, mode, tone, desc]) =>
        `<div class="mo-tier is-${tone}">
  <div class="mo-tier-left"><code>${tier}</code><span class="mo-tier-pill">${mode}</span></div>
  <p>${desc}</p>
</div>`,
    )
    .join("")}</div>`;
}

export function optimizationPreview(lang) {
  const isZh = lang === "zh";
  const items = isZh
    ? [
        ["TLS 续期窗口", "api.acme.example", "剩余 19 天", "高优先", "amber"],
        ["日志风暴降本", "search-indexer", "418k 行 / 15m", "建议采样", "amber"],
        ["上游仓库漂移", "gateway-fork", "落后上游 14 commits", "可开 L2 PR", "info"],
        ["CI/CD 覆盖率", "18 / 18 仓库", "100% 声明式流水线", "健康", "ok"],
      ]
    : [
        ["TLS horizon", "api.acme.example", "19 days left", "Priority", "amber"],
        ["Log-storm cost", "search-indexer", "418k lines / 15m", "Sample info logs", "amber"],
        ["Upstream drift", "gateway-fork", "14 commits behind", "Open L2 PR", "info"],
        ["CI/CD coverage", "18 / 18 repos", "Declarative pipelines", "Healthy", "ok"],
      ];

  return `<div class="mo-opt-card">
  <div class="mo-pane-head">${isZh ? "mothowl optimize · 跨仓与成本治理建议" : "mothowl optimize · Ranked fleet proposals"}</div>
  <div class="mo-opt-list">${items
    .map(
      ([cat, target, metric, action, tone]) =>
        `<div class="mo-opt-row">
  <div><strong>${cat}</strong><small><code>${target}</code></small></div>
  <span class="mo-opt-metric">${metric}</span>
  <span class="mo-opt-badge is-${tone}">${action}</span>
</div>`,
    )
    .join("")}</div>
</div>`;
}
