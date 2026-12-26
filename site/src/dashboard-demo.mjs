// Interactive client-side showcase of the Mothowl (/motou/) v0.6.0 visual Dashboard.
// Uses 100% synthetic tenant-free example data (api.acme.example, billing-worker, MO-101..MO-105).

export function dashboardDemoPage(lang) {
  const isZh = lang === "zh";
  const t = isZh
    ? {
        eyebrow: "互动沙箱 · mothowl dashboard v0.6",
        title: "实时心跳 · 动态闭环 · 零文字墙控制台",
        lead: "所有数据均为虚构样例。本地启动时自动启用 10m 内置巡航与双整点 Cron 同步入库，实时显示雷达心跳、24 格时间轴、TLS 标尺与图形执行抽屉。",
        cmdLabel: "本地启动真实控制台：",
        openNote: "点击任意 MO-N 任务行展开图形执行抽屉，体验 4 步门禁进度条、Diff 比例条与 Steer 追问。",
      }
    : {
        eyebrow: "Interactive Sandbox · mothowl dashboard v0.6",
        title: "Live Heartbeat · Animated Loop · Zero Text Blocks",
        lead: "Simulated data only. Locally, Mothowl runs a 10m built-in patrol loop synced with Benchyard Cron schedules, displaying live pulse countdowns, a 24-slot heartbeat strip, TLS horizon bars, and a graphical execution drawer.",
        cmdLabel: "Run locally against your fleet:",
        openNote: "Click any MO-N task row to open the graphical Execution Drawer with a 4-step guard stepper and visual diff bars.",
      };

  return `<section class="landing-hero" style="padding-bottom:1.5rem">
  <div class="landing-inner">
    <div class="landing-hero-copy">
      <p class="eyebrow">${t.eyebrow}</p>
      <h1>${t.title}</h1>
      <p class="lead">${t.lead}</p>
      <div class="demo-cmd-box">
        <span>${t.cmdLabel}</span>
        <code>mothowl dashboard --manifest ~/.config/mothowl/fleet.yaml --root ~/workspace --port 7420 --interval 600 --sync-on-start</code>
      </div>
    </div>
  </div>
</section>
<section class="landing-section" style="padding-top:1.5rem">
  <div class="landing-inner">
    <p class="demo-hint">${t.openNote}</p>
    <div class="demo-shell" id="mo-demo-root" data-lang="${lang}"></div>
  </div>
</section>
<script>
(function(){
  const root = document.getElementById("mo-demo-root");
  if (!root) return;
  const lang = root.dataset.lang || "en";
  const zh = lang === "zh";
  const state = {
    view: "overview",
    selectedId: null,
    selectedSlot: 15,
    tick: 412,
    timeline: [
      { at: "00:00", status: "pass", detail: "28/28 pass · TLS 43d" },
      { at: "00:30", status: "pass", detail: "28/28 pass · TLS 43d" },
      { at: "01:00", status: "pass", detail: "28/28 pass · TLS 43d" },
      { at: "01:30", status: "pass", detail: "28/28 pass · TLS 43d" },
      { at: "02:00", status: "fail", detail: "27/28 · edge-gw 6.1s" },
      { at: "02:30", status: "pass", detail: "28/28 pass · recovered" },
      { at: "03:00", status: "pass", detail: "28/28 pass · TLS 43d" },
      { at: "03:30", status: "pass", detail: "28/28 pass · TLS 43d" },
      { at: "04:00", status: "pass", detail: "28/28 pass · TLS 43d" },
      { at: "04:30", status: "pass", detail: "28/28 pass · TLS 43d" },
      { at: "05:00", status: "pass", detail: "28/28 pass · TLS 43d" },
      { at: "05:30", status: "pass", detail: "28/28 pass · TLS 43d" },
      { at: "06:00", status: "fail", detail: "27/28 · billing retry spike" },
      { at: "06:30", status: "pass", detail: "28/28 pass · TLS 43d" },
      { at: "07:00", status: "pass", detail: "28/28 pass · TLS 43d" },
      { at: "07:30", status: "pass", detail: "28/28 pass · Argos #demo77a1" }
    ],
    tasks: [
      {
        id: 101, ref: "MO-101", stage: "ops", category: "log-fingerprint", priority: "P1",
        guard: "L2_GITOPS_PR", target: "billing-worker", status: "running", hits: 42, backend: "benchyard_mcp",
        fp: "fp_9c41e0b2",
        detail: zh ? "TimeoutError retrying charge token=[REDACTED] req=<UUID>" : "TimeoutError retrying charge token=[REDACTED] req=<UUID>",
        messages: [
          { role: "mothowl", at: "07:12", text: zh ? "已派发至隔离 worktree ($HOME/wt/MO-101)。" : "Dispatched to isolated worktree ($HOME/wt/MO-101)." },
          { role: "assistant", at: "07:14", text: zh ? "定位到 payment_client.py 连接池超时未设退避上限，正在补单测。" : "Found unbounded retry backoff in payment_client.py. Adding unit test." }
        ],
        changes: [{ path: "services/billing/payment_client.py", added: 18, removed: 4 }, { path: "tests/test_payment_retry.py", added: 31, removed: 0 }]
      },
      {
        id: 102, ref: "MO-102", stage: "optimize", category: "tls", priority: "P2",
        guard: "L2_GITOPS_PR", target: "api.acme.example", status: "open", hits: 3, backend: "",
        fp: "tls_19d_api",
        detail: zh ? "TLS 证书剩余 19 天（预警阈值 30 天）" : "TLS certificate expires in 19 days (threshold 30d)",
        messages: [], changes: []
      },
      {
        id: 103, ref: "MO-103", stage: "optimize", category: "log-volume", priority: "P2",
        guard: "L2_GITOPS_PR", target: "search-indexer", status: "idle", hits: 5, backend: "acahti_delegate",
        fp: "vol_418k",
        detail: zh ? "15m 产生 418,200 行 DEBUG 探测日志" : "418,200 DEBUG health-check lines in 15m",
        messages: [
          { role: "assistant", at: "06:45", text: zh ? "已提交降采样 PR #88，等待人工合入。" : "Opened sampling PR #88 for review." }
        ],
        changes: [{ path: "charts/search-indexer/values.yaml", added: 2, removed: 1 }]
      },
      {
        id: 105, ref: "MO-105", stage: "inspect", category: "probe", priority: "P3",
        guard: "L0_OBSERVE", target: "edge-docs", status: "done", hits: 1, backend: "benchyard_mcp",
        fp: "lat_edge_ok",
        detail: zh ? "边缘节点短暂抖动已自动复测通过并归档。" : "Transient edge latency spike cleared and verified green.",
        messages: [], changes: []
      }
    ]
  };
  const esc = (s) => String(s ?? "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  const tone = (st) => (st==="running"||st==="done"||st==="pass") ? "is-good" : (st==="P1"||st==="fail") ? "is-bad" : (st==="P2"||st==="queued") ? "is-amber" : "is-info";
  const ring = (ratio, color, txt) => {
    const r = 18, c = 2 * Math.PI * r;
    return '<svg class="dm-ring" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="' + r + '" fill="none" stroke="var(--muted)" stroke-width="4.5"/><circle cx="22" cy="22" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="' + (c * ratio).toFixed(1) + ' ' + c.toFixed(1) + '"/><text x="22" y="22" transform="rotate(90 22 22)" text-anchor="middle" dominant-baseline="central" fill="var(--foreground)" font-family="var(--mono)" font-size="9.5" font-weight="700">' + esc(txt) + '</text></svg>';
  };
  const renderDrawer = () => {
    const t = state.tasks.find((x) => x.id === state.selectedId);
    if (!t) return "";
    const isDone = t.status === "done";
    return '<div class="dm-drawer"><div class="dm-drawer-head"><div><code>' + esc(t.ref) + '</code> <span class="dm-pill ' + tone(t.priority) + '">' + esc(t.priority) + '</span> <span class="dm-pill is-info">' + esc(t.guard) + '</span><h3 style="margin:6px 0 2px">' + esc(t.target) + '</h3><small style="color:var(--muted-foreground)">' + esc(t.detail) + '</small></div><button class="btn" data-dm-close>' + (zh ? "关闭" : "Close") + '</button></div>'
      + '<div class="dm-stepper"><div class="dm-step is-done">① ' + (zh ? "感知捕获" : "Detected") + '</div><div class="dm-step is-done">② ' + esc(t.guard) + '</div><div class="dm-step ' + (isDone ? "is-done" : (t.backend ? "is-active" : "")) + '">③ ' + (zh ? "Benchyard 会话" : "Session") + '</div><div class="dm-step ' + (isDone ? "is-done" : "") + '">④ ' + (zh ? "核销归档" : "Verified") + '</div></div>'
      + '<div class="dm-strip"><div><strong>Benchyard Runner</strong> ' + (t.backend ? '<span class="dm-pill is-info">' + esc(t.backend) + '</span>' : '') + '</div>'
      + '<div style="display:flex;gap:6px">' + (!t.backend ? '<button class="btn btn-primary" data-dm-dispatch="' + t.id + '">' + (zh ? "派发至 Benchyard" : "Dispatch to Benchyard") + '</button>' : '') + (!isDone ? '<button class="btn" data-dm-done="' + t.id + '">' + (zh ? "归档" : "Archive") + '</button>' : '') + '</div></div>'
      + (t.changes.length ? '<div class="dm-files">' + t.changes.map((c) => {
          const sum = Math.max(1, c.added + c.removed);
          return '<div class="dm-diff"><code>' + esc(c.path) + '</code><span><b style="color:#34d399">+' + c.added + '</b> <b style="color:#f87171">-' + c.removed + '</b></span><i class="dm-diff-bar"><em style="width:' + Math.round((c.added/sum)*100) + '%;background:#34d399"></em><em style="width:' + Math.round((c.removed/sum)*100) + '%;background:#f87171"></em></i></div>';
        }).join("") + '</div>' : '')
      + (t.messages.length ? '<div class="dm-msgs">' + t.messages.map((m) => '<div class="dm-msg"><div><code>' + esc(m.role) + '</code> <span>' + esc(m.at) + '</span></div><p>' + esc(m.text) + '</p></div>').join("") + '</div>' : '')
      + '<div class="dm-steer"><input id="dm-steer-in" placeholder="' + (zh ? "模拟发送 steer 追问指令…" : "Simulate steering follow-up prompt…") + '" /><button class="btn btn-primary" data-dm-steer="' + t.id + '">' + (zh ? "发送" : "Send") + '</button></div></div>';
  };
  const render = () => {
    const active = state.tasks.filter((t) => t.status === "running" || t.status === "queued").length;
    const nav = [
      ["overview", zh ? "全景闭环" : "Overview"],
      ["events", zh ? "全域事件" : "Omni Events"],
      ["matrix", zh ? "仓群矩阵" : "Repo Matrix"],
      ["probes", zh ? "探针标尺" : "Probes"],
      ["logs", zh ? "日志时间线" : "Log timeline"]
    ];
    const m = Math.floor(state.tick / 60), s = state.tick % 60;
    const hb = '<div class="dm-hb"><div class="dm-hb-left"><i class="dm-dot"></i><strong>' + (zh ? "LIVE · 实时值守中" : "LIVE · Night-Watch Active") + '</strong></div><div class="dm-hb-right"><span>' + (zh ? "下次巡航" : "Next patrol") + ' <code id="dm-cd">' + m + 'm ' + s + 's</code></span><span class="dm-pill is-good">TLS 43d</span></div></div>';
    let body = "";
    if (state.view === "overview" || state.view === "ops") {
      const slot = state.timeline[state.selectedSlot] || state.timeline[state.timeline.length - 1];
      body = hb
        + '<div class="dm-topo">'
        + '<div class="dm-node"><small>' + (zh ? "① 感知探针" : "① Sense") + '</small><div class="dm-node-row">' + ring(1, "#34d399", "100%") + '<div><strong>28/28</strong><span>HTTP + TLS</span></div></div></div>'
        + '<div class="dm-node"><small>' + (zh ? "② 日志指纹" : "② Logs") + '</small><strong>33 apps</strong><span>418k / 15m</span><div class="dm-stack"><i style="width:18%;background:#f87171"></i><i style="width:12%;background:#fbbf24"></i><i style="width:70%;background:#38bdf8"></i></div></div>'
        + '<div class="dm-node"><small>' + (zh ? "③ Benchyard" : "③ Runner") + '</small><strong>' + active + ' / 3</strong><span>MCP + Acahti</span></div>'
        + '<div class="dm-node"><small>' + (zh ? "④ 仓群优化" : "④ Optimize") + '</small><div class="dm-node-row">' + ring(0.88, "#818cf8", "88%") + '<div><strong>49</strong><span>repos</span></div></div></div>'
        + '</div>'
        + '<div class="dm-insts">'
        + '<div class="dm-inst is-pass"><strong>Acahti · Cloud</strong><span><i class="dm-pill is-good">3/3</i> <i class="dm-pill is-info">Direct</i></span><small>TLS 99d · SSO OK</small></div>'
        + '<div class="dm-inst is-pass"><strong>Acahti · On-Prem</strong><span><i class="dm-pill is-good">2/2</i> <i class="dm-pill is-info">SOCKS5</i></span><small>Private CA · 180d</small></div>'
        + '<div class="dm-inst is-pass"><strong>Benchyard · Cloud</strong><span><i class="dm-pill is-good">2/2</i> <i class="dm-pill is-info">Direct</i></span><small>prompt_host=true</small></div>'
        + '<div class="dm-inst is-pass"><strong>Benchyard · On-Prem</strong><span><i class="dm-pill is-good">3/3</i> <i class="dm-pill is-info">SOCKS5</i></span><small>sso_only · :9443 OK</small></div>'
        + '</div>'
        + '<div class="dm-strip-wrap"><div class="dm-bars">' + state.timeline.map((b, i) => '<button type="button" class="dm-bar is-' + b.status + (i === state.selectedSlot ? ' is-sel' : '') + '" data-dm-slot="' + i + '" title="' + esc(b.at + ' · ' + b.detail) + '"></button>').join("") + '</div><div class="dm-slot-meta"><span class="dm-pill ' + tone(slot.status) + '">' + esc(slot.status) + '</span><code>' + esc(slot.at) + '</code><span>' + esc(slot.detail) + '</span></div></div>'
        + '<div class="dm-queue">' + state.tasks.map((t) => '<div class="dm-qrow' + (state.selectedId===t.id?' is-sel':'') + '" data-dm-open="' + t.id + '"><i class="dm-rail is-' + esc(t.priority) + '"></i><div><strong>' + esc(t.target) + '</strong><small><code>' + esc(t.ref) + '</code> · ' + esc(t.detail) + '</small></div><span class="dm-pill ' + tone(t.status) + '">' + esc(t.status) + '</span></div>').join("") + '</div>'
        + renderDrawer();
    } else if (state.view === "events") {
      const doms = [
        [zh ? "代码发版" : "Code", 12],
        [zh ? "流水线" : "Pipeline", 4],
        [zh ? "事项" : "Work", 9],
        ["Argos", 3],
        [zh ? "审批" : "Approval", 2],
        [zh ? "度量" : "Metrics", 1],
        [zh ? "对话" : "Chat", 2]
      ];
      body = hb
        + '<div class="dm-doms">' + doms.map(([l, c]) => '<div class="dm-dom"><small>' + l + '</small><strong>' + c + '</strong></div>').join("") + '</div>'
        + '<div class="dm-log-tl">'
        + '<div class="dm-log is-info"><span class="dm-pill is-good">CODE</span><span>api.acme.example v2.4.0 tagged → 5m canary verified_pass</span></div>'
        + '<div class="dm-log is-amber"><span class="dm-pill is-amber">PIPE</span><span>billing-worker #118 transient 502 → L1 auto-rerun triggered once</span></div>'
        + '<div class="dm-log is-error"><span class="dm-pill is-bad">ARGOS</span><span>smoke pack fail correlated with search-indexer commit a4f1c09</span></div>'
        + '<div class="dm-log is-info"><span class="dm-pill is-info">APPROVAL</span><span>I-412 outbound pre-check clean (sign-off stays L3 human)</span></div>'
        + '</div>';
    } else if (state.view === "matrix") {
      const repos = [
        ["api-acme", 100, "GitHub", "v2.4.0", ["pass","pass","pass","na","pass","pass","pass"]],
        ["billing-worker", 82, "Acahti", "v1.9.2", ["pass","warn","pass","na","pass","pass","warn"]],
        ["web-console", 94, "GitHub", "v3.1.0", ["pass","pass","na","warn","pass","pass","pass"]],
        ["gateway-fork", 88, "GitHub", "", ["pass","pass","na","na","pass","warn","pass"]]
      ];
      const codes = ["CI","DK","AL","I1","SK","DR","BR"];
      body = hb + '<div class="dm-matrix">' + repos.map(([n, sc, h, tg, rs]) => '<div class="dm-rcard"><div class="dm-rtop"><code>' + n + '</code><span class="dm-pill ' + (sc>=90?"is-good":"is-amber") + '">' + sc + '</span></div><div style="display:flex;gap:4px;flex-wrap:wrap"><span class="dm-pill is-info">' + h + '</span>' + (tg ? '<span class="dm-pill is-good">' + tg + '</span>' : '') + '</div><div class="dm-rdots">' + rs.map((st, idx) => '<i class="dm-rdot is-' + st + '">' + codes[idx] + '</i>').join("") + '</div></div>').join("") + '</div>';
    } else if (state.view === "probes") {
      const items = [
        ["api.acme.example", 48, 19, "is-amber"],
        ["auth.acme.example", 63, 84, "is-good"],
        ["docs.acme.example", 31, 112, "is-good"],
        ["edge.acme.example", 210, 45, "is-good"]
      ];
      body = hb + '<div class="dm-vols">' + items.map(([n, ms, d, c]) => '<div class="dm-vol"><code>' + n + '</code><div><i style="width:' + Math.round((d/120)*100) + '%;background:' + (c==="is-amber"?"#fbbf24":"#34d399") + '"></i></div><code>' + d + 'd · ' + ms + 'ms</code></div>').join("") + '</div>';
    } else {
      body = hb + '<div class="dm-log-tl">'
        + '<div class="dm-log is-error"><span class="dm-pill is-bad">ERROR</span><span>billing-worker TimeoutError token=<b class="dm-mask">[REDACTED]</b> req=<b class="dm-mask">&lt;UUID&gt;</b></span></div>'
        + '<div class="dm-log is-amber"><span class="dm-pill is-amber">WARN</span><span>search-indexer debug verbosity above 400k/15m budget</span></div>'
        + '<div class="dm-log is-info"><span class="dm-pill is-info">INFO</span><span>ingress-proxy keep-alive healthy peer=<b class="dm-mask">&lt;IP&gt;</b></span></div>'
        + '</div>';
    }
    root.innerHTML = '<div class="dm-layout"><aside class="dm-nav">'
      + nav.map(([k, lbl]) => '<button class="dm-nav-btn' + (state.view===k?' is-on':'') + '" data-dm-view="' + k + '">' + lbl + '</button>').join("")
      + '</aside><div class="dm-body">' + body + '</div></div>';
    root.querySelectorAll("[data-dm-view]").forEach((el) => el.addEventListener("click", () => { state.view = el.dataset.dmView; render(); }));
    root.querySelectorAll("[data-dm-slot]").forEach((el) => el.addEventListener("click", () => { state.selectedSlot = Number(el.dataset.dmSlot); render(); }));
    root.querySelectorAll("[data-dm-open]").forEach((el) => el.addEventListener("click", () => { state.selectedId = Number(el.dataset.dmOpen); render(); }));
    root.querySelector("[data-dm-close]")?.addEventListener("click", () => { state.selectedId = null; render(); });
    root.querySelector("[data-dm-dispatch]")?.addEventListener("click", (e) => {
      const t = state.tasks.find((x) => x.id === Number(e.target.dataset.dmDispatch));
      if (!t) return;
      t.backend = "benchyard_mcp"; t.status = "running";
      t.messages.push({ role: "mothowl", at: "now", text: zh ? "模拟：已调用 POST /api/mcp sessions_start。" : "Simulated: called POST /api/mcp sessions_start." });
      render();
    });
    root.querySelector("[data-dm-done]")?.addEventListener("click", (e) => {
      const t = state.tasks.find((x) => x.id === Number(e.target.dataset.dmDone));
      if (t) { t.status = "done"; render(); }
    });
    root.querySelector("[data-dm-steer]")?.addEventListener("click", (e) => {
      const inp = document.getElementById("dm-steer-in");
      const text = (inp && inp.value.trim()) || "";
      const t = state.tasks.find((x) => x.id === Number(e.target.dataset.dmSteer));
      if (t && text) {
        t.messages.push({ role: "operator", at: "now", text });
        t.status = "running";
        render();
      }
    });
  };
  render();
  setInterval(() => {
    state.tick = state.tick > 1 ? state.tick - 1 : 600;
    const el = document.getElementById("dm-cd");
    if (el) el.textContent = Math.floor(state.tick / 60) + "m " + (state.tick % 60) + "s";
  }, 1000);
})();
</script>`;
}
