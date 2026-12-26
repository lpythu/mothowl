// Interactive client-side showcase of the Mothowl (/motou/) full-lifecycle Dashboard.
// Uses 100% synthetic tenant-free example data (api.acme.example, billing-worker, MO-101..MO-105).

export function dashboardDemoPage(lang) {
  const isZh = lang === "zh";
  const t = isZh
    ? {
        eyebrow: "互动沙箱 · mothowl dashboard",
        title: "巡检 · 运维 · 优化全流程控制台预览",
        lead: "所有运行数据均为虚构演示样例。真实部署时运行下方命令，即可直连你的 benchyard-cn（/api/mcp）或复用 Acahti Benchyard Runner。",
        cmdLabel: "本地启动真实控制台：",
        openNote: "点击任意 MO-N 任务行即可打开右侧 Benchyard 执行抽屉，体验「派发会话」与「Steer 追问」。",
      }
    : {
        eyebrow: "Interactive Sandbox · mothowl dashboard",
        title: "Full-Lifecycle Console Preview",
        lead: "Simulated data only. Run the command below against your fleet manifest to connect your own benchyard-cn (/api/mcp) or Acahti Benchyard Runner.",
        cmdLabel: "Run locally against your fleet:",
        openNote: "Click any MO-N task row to open the right-side Benchyard Execution Drawer and simulate Dispatch or Steer.",
      };

  const html = `<section class="landing-hero" style="padding-bottom:1.5rem">
  <div class="landing-inner">
    <div class="landing-hero-copy">
      <p class="eyebrow">${t.eyebrow}</p>
      <h1>${t.title}</h1>
      <p class="lead">${t.lead}</p>
      <div class="demo-cmd-box">
        <span>${t.cmdLabel}</span>
        <code>mothowl dashboard --manifest ~/.config/mothowl/fleet.yaml --root ~/workspace --port 7420 --sync-on-start</code>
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
    tasks: [
      {
        id: 101, ref: "MO-101", stage: "ops", category: "log-fingerprint", priority: "P1",
        guard: "L2_GITOPS_PR", target: "billing-worker", status: "running", hits: 42, backend: "benchyard_mcp",
        session: "MO-101 [ops/billing-worker] TimeoutError retrying charge",
        detail: zh ? "15m 日志指纹 fp_9c41e0b2 命中 42 次，凭据已脱敏 token=[REDACTED]。" : "Fingerprint fp_9c41e0b2 hit 42x in 15m with token=[REDACTED].",
        messages: [
          { role: "mothowl", at: "04:12", text: zh ? "已派发至 benchyard-cn 隔离 worktree ($HOME/wt/MO-101)。" : "Dispatched to benchyard-cn isolated worktree ($HOME/wt/MO-101)." },
          { role: "assistant", at: "04:14", text: zh ? "定位到 payment_client.py 连接池超时未设退避上限，正在补齐单测并准备 PR。" : "Found unbounded retry backoff in payment_client.py. Adding unit test & preparing PR." }
        ],
        changes: [{ path: "services/billing/payment_client.py", added: 18, removed: 4 }, { path: "tests/test_payment_retry.py", added: 31, removed: 0 }]
      },
      {
        id: 102, ref: "MO-102", stage: "optimize", category: "tls", priority: "P2",
        guard: "L2_GITOPS_PR", target: "api.acme.example", status: "open", hits: 3, backend: "",
        session: "",
        detail: zh ? "TLS 证书剩余 19 天（预警阈值 30 天），建议提 GitOps PR 核查自动续期。" : "TLS certificate expires in 19 days (threshold 30d). Recommend GitOps PR to check renewal job.",
        messages: [], changes: []
      },
      {
        id: 103, ref: "MO-103", stage: "optimize", category: "log-volume", priority: "P2",
        guard: "L2_GITOPS_PR", target: "search-indexer", status: "idle", hits: 5, backend: "acahti_delegate",
        session: "I-442 [platform] Sample debug logs in search-indexer",
        detail: zh ? "15 分钟产生 418,200 行日志（主要为 DEBUG 级别健康探测），可节省 72% 存储费。" : "418,200 lines in 15m (mostly DEBUG health checks). Sampling saves ~72% log cost.",
        messages: [
          { role: "assistant", at: "03:45", text: zh ? "已提交降采样 PR #88，CI 全绿，等待人工合入。" : "Opened sampling PR #88; CI green, waiting for human review." }
        ],
        changes: [{ path: "charts/search-indexer/values.yaml", added: 2, removed: 1 }]
      },
      {
        id: 104, ref: "MO-104", stage: "optimize", category: "upstream-drift", priority: "P2",
        guard: "L2_GITOPS_PR", target: "gateway-fork", status: "open", hits: 2, backend: "",
        session: "",
        detail: zh ? "落后上游仓库 14 个提交，含 1 个连接复用修复。" : "14 commits behind upstream, including 1 keep-alive connection fix.",
        messages: [], changes: []
      },
      {
        id: 105, ref: "MO-105", stage: "inspect", category: "probe", priority: "P3",
        guard: "L0_OBSERVE", target: "edge-docs", status: "done", hits: 1, backend: "benchyard_mcp",
        session: "MO-105 [inspect/edge-docs] Latency spike verified",
        detail: zh ? "边缘节点短暂抖动，已通过复测核销归档。" : "Transient edge latency spike cleared and verified green.",
        messages: [], changes: []
      }
    ]
  };
  const esc = (s) => String(s ?? "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  const tone = (st) => (st==="running"||st==="done"||st==="pass") ? "is-good" : (st==="P1"||st==="fail") ? "is-bad" : (st==="P2"||st==="queued") ? "is-amber" : "is-info";
  const renderDrawer = () => {
    const t = state.tasks.find((x) => x.id === state.selectedId);
    if (!t) return "";
    return '<div class="dm-drawer"><div class="dm-drawer-head"><div><code>' + esc(t.ref) + '</code> <span class="dm-pill ' + tone(t.priority) + '">' + esc(t.priority) + '</span> <span class="dm-pill is-info">' + esc(t.guard) + '</span><h3 style="margin:6px 0 2px">' + esc(t.target) + '</h3><small style="color:var(--muted-foreground)">' + esc(t.detail) + '</small></div><button class="btn" data-dm-close>' + (zh ? "关闭" : "Close") + '</button></div>'
      + '<div class="dm-strip"><div><strong>Benchyard Runner</strong> ' + (t.backend ? '<span class="dm-pill is-info">' + esc(t.backend) + '</span>' : '') + (t.session ? ' <code>' + esc(t.session) + '</code>' : '') + '</div>'
      + '<div style="display:flex;gap:6px">' + (!t.backend ? '<button class="btn btn-primary" data-dm-dispatch="' + t.id + '">' + (zh ? "派发至 Benchyard" : "Dispatch to Benchyard") + '</button>' : '') + (t.status !== "done" ? '<button class="btn" data-dm-done="' + t.id + '">' + (zh ? "归档" : "Archive") + '</button>' : '') + '</div></div>'
      + (t.messages.length ? '<div class="dm-msgs">' + t.messages.map((m) => '<div class="dm-msg"><div><code>' + esc(m.role) + '</code> <span>' + esc(m.at) + '</span></div><p>' + esc(m.text) + '</p></div>').join("") + '</div>' : '')
      + (t.changes.length ? '<div class="dm-files"><strong>sessions_changes</strong>' + t.changes.map((c) => '<div><code>' + esc(c.path) + '</code> <span style="color:#34d399">+' + c.added + '</span> <span style="color:#f87171">-' + c.removed + '</span></div>').join("") + '</div>' : '')
      + '<div class="dm-steer"><input id="dm-steer-in" placeholder="' + (zh ? "模拟发送 steer 追问指令…" : "Simulate steering follow-up prompt…") + '" /><button class="btn btn-primary" data-dm-steer="' + t.id + '">' + (zh ? "发送" : "Send") + '</button></div></div>';
  };
  const render = () => {
    const active = state.tasks.filter((t) => t.status === "running" || t.status === "queued").length;
    const nav = [
      ["overview", zh ? "全景闭环" : "Overview"],
      ["probes", zh ? "主动探针" : "Probes"],
      ["logs", zh ? "日志指纹" : "Log intelligence"],
      ["ops", zh ? "运维队列" : "Benchyard Ops"],
      ["optimize", zh ? "持续优化" : "Optimization"]
    ];
    let body = "";
    if (state.view === "overview" || state.view === "ops" || state.view === "optimize") {
      const list = state.view === "optimize" ? state.tasks.filter((t) => t.stage === "optimize") : state.tasks;
      body = '<div class="dm-rail">'
        + '<div class="dm-stage"><small>' + (zh ? "① 巡检感知" : "① Sense") + '</small><strong>28/28</strong><span>HTTP + TLS + SLS</span></div>'
        + '<div class="dm-stage"><small>' + (zh ? "② 脱敏分诊" : "② Triage") + '</small><strong>1</strong><span>SHA-256 cluster</span></div>'
        + '<div class="dm-stage"><small>' + (zh ? "③ Benchyard 运维" : "③ Benchyard Ops") + '</small><strong>' + active + '</strong><span>sessions active</span></div>'
        + '<div class="dm-stage"><small>' + (zh ? "④ 核验与优化" : "④ Optimize") + '</small><strong>3</strong><span>GitOps proposals</span></div>'
        + '</div>'
        + '<div class="table-scroll"><table class="dm-table"><thead><tr><th>ID</th><th>Stage</th><th>Target</th><th>Guard</th><th>Status</th><th>Hits</th></tr></thead><tbody>'
        + list.map((t) => '<tr class="dm-row' + (state.selectedId===t.id?' is-sel':'') + '" data-dm-open="' + t.id + '"><td><code>' + esc(t.ref) + '</code></td><td>' + esc(t.stage) + '</td><td><code>' + esc(t.target) + '</code></td><td><span class="dm-pill is-info">' + esc(t.guard) + '</span></td><td><span class="dm-pill ' + tone(t.status) + '">' + esc(t.status) + '</span></td><td><code>×' + t.hits + '</code></td></tr>').join("")
        + '</tbody></table></div>'
        + renderDrawer();
    } else if (state.view === "probes") {
      body = '<div class="table-scroll"><table class="dm-table"><thead><tr><th>Probe</th><th>Code</th><th>Latency</th><th>TLS Horizon</th></tr></thead><tbody>'
        + '<tr><td><code>api.acme.example/health</code></td><td><span class="dm-pill is-good">200</span></td><td>48 ms</td><td>19d</td></tr>'
        + '<tr><td><code>auth.acme.example/ready</code></td><td><span class="dm-pill is-good">200</span></td><td>63 ms</td><td>84d</td></tr>'
        + '<tr><td><code>docs.acme.example/</code></td><td><span class="dm-pill is-good">200</span></td><td>31 ms</td><td>112d</td></tr>'
        + '</tbody></table></div>';
    } else {
      body = '<div class="dm-vols">'
        + '<div class="dm-vol"><code>search-indexer</code><div><i style="width:94%;background:linear-gradient(90deg,#f59e0b,#ef4444)"></i></div><code>418,200</code></div>'
        + '<div class="dm-vol"><code>billing-worker</code><div><i style="width:42%"></i></div><code>184,920</code></div>'
        + '<div class="dm-vol"><code>ingress-proxy</code><div><i style="width:18%"></i></div><code>79,400</code></div>'
        + '</div>'
        + '<pre><code>[NEW] fp_9c41e0b2 · billing-worker (42x): TimeoutError retrying charge token=[REDACTED] req=&lt;UUID&gt;\\n[MUTED] fp_3a7d18f0 · OPS-142 (exp 2027-01-15): client aborted keep-alive peer=&lt;IP&gt;</code></pre>';
    }
    root.innerHTML = '<div class="dm-layout"><aside class="dm-nav">'
      + nav.map(([k, lbl]) => '<button class="dm-nav-btn' + (state.view===k?' is-on':'') + '" data-dm-view="' + k + '">' + lbl + '</button>').join("")
      + '</aside><div class="dm-body">' + body + '</div></div>';
    root.querySelectorAll("[data-dm-view]").forEach((el) => el.addEventListener("click", () => { state.view = el.dataset.dmView; render(); }));
    root.querySelectorAll("[data-dm-open]").forEach((el) => el.addEventListener("click", () => { state.selectedId = Number(el.dataset.dmOpen); render(); }));
    root.querySelector("[data-dm-close]")?.addEventListener("click", () => { state.selectedId = null; render(); });
    root.querySelector("[data-dm-dispatch]")?.addEventListener("click", (e) => {
      const t = state.tasks.find((x) => x.id === Number(e.target.dataset.dmDispatch));
      if (!t) return;
      t.backend = "benchyard_mcp"; t.status = "running"; t.session = t.ref + " [" + t.stage + "/" + t.target + "]";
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
})();
</script>`;
  return html;
}
