"""Self-contained bilingual Web Console UI for Mothowl (/motou/).

Follows compact single-row header, left scope sidebar, 4-stage lifecycle rail,
and clickable rows opening a wide right-side Benchyard execution drawer (?task=<id>).
"""

LOGO_SVG = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" role="img" aria-label="Mothowl logo: geometric owl catching a golden moth">
  <defs>
    <linearGradient id="md-bg" x1="6" y1="2" x2="58" y2="62" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0F172A"/>
      <stop offset="100%" stop-color="#070B14"/>
    </linearGradient>
    <linearGradient id="md-owl" x1="12" y1="9" x2="52" y2="56" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#7DD3FC"/>
      <stop offset="48%" stop-color="#38BDF8"/>
      <stop offset="100%" stop-color="#6366F1"/>
    </linearGradient>
    <linearGradient id="md-moth" x1="23" y1="39" x2="41" y2="49" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FDE047"/>
      <stop offset="100%" stop-color="#F59E0B"/>
    </linearGradient>
  </defs>
  <rect x="2" y="2" width="60" height="60" rx="15" fill="url(#md-bg)" stroke="#1E2D46" stroke-width="1.3"/>
  <path d="M17.2 9.4 L32.0 18.8 L46.8 9.4 L45.2 15.8 L32.0 24.4 L18.8 15.8 Z" fill="url(#md-owl)"/>
  <path fill-rule="evenodd" clip-rule="evenodd" d="M19.6 18.6 L32.0 26.6 L44.4 18.6 L46.0 25.4 C51.6 29.8 54.4 34.4 53.0 40.4 C51.4 47.0 45.2 52.4 36.2 56.2 C41.8 50.0 44.6 43.2 43.8 37.8 C43.0 32.8 37.8 31.8 32.0 36.4 C26.2 31.8 21.0 32.8 20.2 37.8 C19.4 43.2 22.2 50.0 27.8 56.2 C18.8 52.4 12.6 47.0 11.0 40.4 C9.6 34.4 12.4 29.8 18.0 25.4 Z M21.8 22.0 L29.0 26.4 L23.6 26.4 Z M 42.2 22 L 35 26.4 L 40.4 26.4 Z M32.0 27.0 L34.0 29.8 L32.0 33.0 L30.0 29.8 Z" fill="url(#md-owl)"/>
  <path d="M30.4 43.2 L23.0 39.2 L24.8 44.6 L30.4 44.4 Z" fill="url(#md-moth)"/>
  <path d="M 33.6 43.2 L 41 39.2 L 39.2 44.6 L 33.6 44.4 Z" fill="url(#md-moth)"/>
  <path d="M30.6 45.4 L25.6 45.6 L27.8 49.0 L30.6 46.8 Z" fill="url(#md-moth)"/>
  <path d="M 33.4 45.4 L 38.4 45.6 L 36.2 49 L 33.4 46.8 Z" fill="url(#md-moth)"/>
  <path d="M32.0 41.4 L33.4 44.6 L32.0 48.4 L30.6 44.6 Z" fill="#FEF08A"/>
</svg>"""


def render_dashboard_html(version: str, *, require_auth: bool = False) -> str:
    """Return the complete zero-build SPA HTML for the Mothowl Lifecycle Dashboard."""
    auth_flag = "true" if require_auth else "false"
    return f"""<!doctype html>
<html lang="zh-CN" data-theme="dark">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Mothowl (/motou/) · 全流程巡检运维控制台</title>
<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
<style>
:root {{
  --bg: #070b14;
  --surface: #0b1120;
  --card: #0f172a;
  --muted: #152036;
  --border: #1e293b;
  --fg: #f1f5f9;
  --fg-dim: #94a3b8;
  --primary: #38bdf8;
  --primary-soft: rgba(56,189,248,.13);
  --primary-fg: #06121f;
  --amber: #fbbf24;
  --amber-soft: rgba(245,158,11,.15);
  --good: #34d399;
  --good-soft: rgba(52,211,153,.14);
  --bad: #f87171;
  --bad-soft: rgba(248,113,113,.15);
  --mono: ui-monospace, SFMono-Regular, Menlo, Monaco, monospace;
  --sans: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
}}
html[data-theme="light"] {{
  --bg: #f1f5f9;
  --surface: #ffffff;
  --card: #f8fafc;
  --muted: #e2e8f0;
  --border: #cbd5e1;
  --fg: #0b1120;
  --fg-dim: #475569;
  --primary: #0284c7;
  --primary-soft: rgba(2,132,199,.10);
  --primary-fg: #ffffff;
  --amber: #b45309;
  --amber-soft: rgba(245,158,11,.14);
  --good: #059669;
  --good-soft: rgba(5,150,105,.12);
  --bad: #dc2626;
  --bad-soft: rgba(220,38,38,.12);
}}
* {{ box-sizing: border-box; }}
body {{ margin:0; background:var(--bg); color:var(--fg); font:400 14px/1.55 var(--sans); overflow-x:hidden; }}
button, input, select, textarea {{ font:inherit; color:inherit; }}
a {{ color:var(--primary); text-decoration:none; }}
a:hover {{ text-decoration:underline; }}
code {{ font-family:var(--mono); font-size:12px; }}

.top {{
  position:sticky; top:0; z-index:20; height:56px;
  display:flex; align-items:center; justify-content:space-between; gap:10px;
  padding:0 16px; background:var(--bg); border-bottom:1px solid var(--border);
}}
.top-left, .top-right {{ display:flex; align-items:center; gap:8px; min-width:0; }}
.brand {{ display:inline-flex; align-items:center; gap:8px; color:var(--fg); font-weight:750; font-size:15px; white-space:nowrap; }}
.brand img {{ width:26px; height:26px; }}
.pill {{
  display:inline-flex; align-items:center; gap:5px; padding:2px 8px; border-radius:999px;
  font:600 11px/1.5 var(--mono); border:1px solid var(--border); white-space:nowrap;
}}
.pill-amber {{ background:var(--amber-soft); color:var(--amber); border-color:rgba(245,158,11,.35); }}
.pill-good {{ background:var(--good-soft); color:var(--good); border-color:rgba(52,211,153,.35); }}
.pill-bad {{ background:var(--bad-soft); color:var(--bad); border-color:rgba(248,113,113,.35); }}
.pill-info {{ background:var(--primary-soft); color:var(--primary); border-color:rgba(56,189,248,.35); }}
.pill-muted {{ background:var(--muted); color:var(--fg-dim); }}

.btn {{
  display:inline-flex; align-items:center; justify-content:center; gap:6px;
  height:32px; padding:0 12px; border-radius:8px; border:1px solid var(--border);
  background:var(--surface); color:var(--fg); cursor:pointer; font-size:13px; font-weight:500; white-space:nowrap;
}}
.btn:hover {{ background:var(--muted); }}
.btn:disabled {{ opacity:.55; cursor:not-allowed; }}
.btn-primary {{ background:var(--primary); border-color:var(--primary); color:var(--primary-fg); font-weight:600; }}
.btn-primary:hover {{ filter:brightness(1.08); background:var(--primary); }}
.btn-sm {{ height:28px; padding:0 10px; font-size:12px; }}
.btn-danger {{ color:var(--bad); border-color:rgba(248,113,113,.4); }}

.shell {{ display:grid; grid-template-columns:220px minmax(0,1fr); min-height:calc(100dvh - 56px); }}
.side {{
  background:var(--bg); border-right:1px solid var(--border); padding:12px 10px;
  display:flex; flex-direction:column; gap:4px; position:sticky; top:56px; height:calc(100dvh - 56px); overflow-y:auto;
}}
.side-lbl {{ padding:10px 10px 4px; font:700 10.5px var(--mono); text-transform:uppercase; letter-spacing:.06em; color:var(--fg-dim); }}
.nav-btn {{
  display:flex; align-items:center; justify-content:space-between; width:100%;
  padding:8px 10px; border:0; border-radius:8px; background:transparent;
  color:var(--fg-dim); cursor:pointer; text-align:left; font-size:13.5px; font-weight:500;
}}
.nav-btn:hover {{ background:var(--muted); color:var(--fg); }}
.nav-btn.active {{ background:var(--primary-soft); color:var(--primary); font-weight:600; }}
.nav-cnt {{ font:600 11px var(--mono); padding:1px 6px; border-radius:999px; background:var(--muted); color:var(--fg-dim); }}
.nav-btn.active .nav-cnt {{ background:var(--surface); color:var(--primary); }}

.main {{ padding:20px; min-width:0; max-width:1360px; }}
.rail {{ display:grid; grid-template-columns:repeat(4, minmax(0,1fr)); gap:10px; margin-bottom:16px; }}
.stage {{
  padding:12px 14px; border-radius:12px; border:1px solid var(--border); background:var(--surface);
  display:flex; flex-direction:column; gap:4px; cursor:pointer;
}}
.stage:hover {{ border-color:var(--primary); }}
.stage-top {{ display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:4px; font:600 11px var(--mono); color:var(--fg-dim); }}
.stage-top span {{ white-space:nowrap; }}
.stage strong {{ font-size:20px; font-family:var(--mono); }}
.stage small {{ color:var(--fg-dim); font-size:12px; }}

.kpis {{ display:grid; grid-template-columns:repeat(4, minmax(0,1fr)); gap:10px; margin-bottom:16px; }}
.kpi {{ padding:14px; border-radius:12px; border:1px solid var(--border); background:var(--surface); min-width:0; }}
.kpi span {{ display:block; font-size:12px; color:var(--fg-dim); }}
.kpi strong {{ display:block; margin-top:4px; font:700 22px/1.2 var(--mono); }}
.kpi small {{ display:block; margin-top:2px; font-size:11.5px; color:var(--fg-dim); }}
.kpi.is-amber {{ border-color:rgba(245,158,11,.45); background:var(--amber-soft); }}
.kpi.is-amber strong {{ color:var(--amber); }}
.kpi.is-bad {{ border-color:rgba(248,113,113,.45); background:var(--bad-soft); }}
.kpi.is-bad strong {{ color:var(--bad); }}

.card {{ border:1px solid var(--border); border-radius:12px; background:var(--surface); overflow:hidden; margin-bottom:16px; min-width:0; }}
.card-head {{
  display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px;
  padding:12px 16px; border-bottom:1px solid var(--border); background:var(--card);
}}
.card-head h2 {{ margin:0; font-size:14.5px; font-weight:650; }}
.card-body {{ padding:14px 16px; }}
.grid-2 {{ display:grid; grid-template-columns:minmax(0,1.4fr) minmax(0,1fr); gap:16px; }}

.table-wrap {{ overflow-x:auto; }}
table {{ width:100%; min-width:540px; border-collapse:collapse; font-size:13px; }}
th code, td code {{ white-space:nowrap; overflow-wrap:normal; }}
th, td {{ padding:10px 12px; border-bottom:1px solid var(--border); text-align:left; vertical-align:middle; }}
thead th {{ font:600 11.5px var(--mono); color:var(--fg-dim); background:var(--card); white-space:nowrap; }}
tbody tr:last-child td {{ border-bottom:0; }}
tbody tr.clickable {{ cursor:pointer; }}
tbody tr.clickable:hover {{ background:var(--primary-soft); }}

.bar-row {{ display:grid; grid-template-columns:160px minmax(0,1fr) 84px; gap:10px; align-items:center; margin-bottom:8px; font-size:12.5px; }}
.bar-track {{ height:10px; border-radius:999px; background:var(--muted); overflow:hidden; }}
.bar-fill {{ height:100%; background:linear-gradient(90deg, #38bdf8, #6366f1); border-radius:999px; }}
.bar-fill.hot {{ background:linear-gradient(90deg, #f59e0b, #ef4444); }}

.form-grid {{ display:grid; grid-template-columns:repeat(2, minmax(0,1fr)); gap:12px; }}
.field {{ display:flex; flex-direction:column; gap:5px; }}
.field label {{ font-size:12px; font-weight:600; color:var(--fg-dim); }}
.field input, .field select, textarea {{
  padding:8px 10px; border-radius:8px; border:1px solid var(--border); background:var(--card);
}}
.field-full {{ grid-column:1 / -1; }}
.notice {{ padding:10px 14px; border-radius:10px; border:1px solid var(--border); background:var(--card); font-size:12.5px; color:var(--fg-dim); margin-bottom:14px; }}
.toast {{
  position:fixed; bottom:20px; right:20px; z-index:60; padding:10px 14px;
  border-radius:10px; background:var(--card); border:1px solid var(--primary);
  color:var(--fg); box-shadow:0 12px 28px rgba(0,0,0,.35); font-size:13px; max-width:380px;
}}

/* Wide right-side Execution Drawer (?task=<id>) */
.drawer-mask {{ position:fixed; inset:0; z-index:40; background:rgba(3,7,18,.6); display:flex; justify-content:flex-end; }}
.drawer {{
  width:min(680px, 100vw); height:100dvh; background:var(--surface); border-left:1px solid var(--border);
  display:flex; flex-direction:column; overflow:hidden; box-shadow:-12px 0 40px rgba(0,0,0,.45);
}}
.drawer-head {{ padding:14px 18px; border-bottom:1px solid var(--border); background:var(--card); display:flex; justify-content:space-between; align-items:flex-start; gap:10px; }}
.drawer-body {{ padding:16px 18px; overflow-y:auto; flex:1; display:grid; gap:14px; align-content:start; }}
.runner-strip {{
  border:1px solid var(--border); border-radius:10px; background:var(--card); padding:10px 12px;
  display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px;
}}
.msg-list {{ display:grid; gap:8px; max-height:280px; overflow-y:auto; }}
.msg {{ padding:9px 11px; border-radius:8px; border:1px solid var(--border); background:var(--card); font-size:12.5px; }}
.msg-meta {{ display:flex; justify-content:space-between; font:600 11px var(--mono); color:var(--fg-dim); margin-bottom:4px; }}
pre {{ margin:0; padding:10px 12px; border-radius:8px; background:var(--bg); border:1px solid var(--border); overflow-x:auto; font:400 11.5px/1.55 var(--mono); white-space:pre-wrap; overflow-wrap:anywhere; }}
.login-box {{ max-width:380px; margin:12vh auto; padding:24px; border:1px solid var(--border); border-radius:14px; background:var(--surface); }}

@media (max-width: 960px) {{
  .shell {{ grid-template-columns:minmax(0,1fr); }}
  .side {{ position:static; height:auto; max-width:100%; flex-direction:row; overflow-x:auto; border-right:0; border-bottom:1px solid var(--border); padding:8px; }}
  .side-lbl {{ display:none; }}
  .nav-btn {{ width:auto; white-space:nowrap; gap:6px; }}
  .main {{ padding:12px; max-width:100%; overflow-x:hidden; }}
  .rail, .kpis {{ grid-template-columns:repeat(2, minmax(0,1fr)); }}
  .grid-2, .form-grid {{ grid-template-columns:1fr; }}
  .bar-row {{ grid-template-columns:110px minmax(0,1fr) 70px; }}
}}
@media (max-width: 640px) {{
  .top {{ padding:0 10px; gap:6px; }}
  .hide-sm {{ display:none !important; }}
  .top-right {{ gap:4px; }}
  .top-right .btn-sm {{ padding:0 7px; font-size:11.5px; }}
}}
</style>
</head>
<body>
<div id="app"></div>
<script>
const REQUIRE_AUTH = {auth_flag};
const VERSION = "{version}";
const I18N = {{
  zh: {{
    title: "全流程控制台",
    runInspect: "立即巡检",
    runOptimize: "扫描优化",
    running: "执行中…",
    nav_overview: "全景闭环",
    nav_probes: "主动探针",
    nav_logs: "日志指纹",
    nav_ops: "运维队列",
    nav_optimize: "持续优化",
    nav_runner: "调度与集成",
    stage1: "① 巡检感知",
    stage2: "② 脱敏分诊",
    stage3: "③ Benchyard 运维",
    stage4: "④ 核验与优化",
    k_probes: "主动探针健康",
    k_tls: "最短 TLS 剩余",
    k_logs: "15m 日志聚合",
    k_active: "Benchyard 活跃会话",
    tasksTitle: "运维与优化任务流（点击行打开执行抽屉）",
    argosTitle: "近期 Acahti Argos 证据流",
    runnerTitle: "Benchyard-CN 执行面集成（复用 /api/mcp）",
    schedTitle: "Benchyard-CN 定时调度",
    dispatch: "派发至 Benchyard",
    wake: "发送指令 / 唤醒",
    done: "标记完成并归档",
    close: "关闭",
    save: "保存配置",
    test: "测试连通",
    drilldown: "±2m 脱敏下钻",
    emptyTasks: "暂无异常或待优化任务，点击右上角「立即巡检」或「扫描优化」开始。",
  }},
  en: {{
    title: "Lifecycle Console",
    runInspect: "Run inspect",
    runOptimize: "Scan optimize",
    running: "Running…",
    nav_overview: "Overview",
    nav_probes: "Probes",
    nav_logs: "Log intelligence",
    nav_ops: "Benchyard Ops",
    nav_optimize: "Optimization",
    nav_runner: "Schedules & Runner",
    stage1: "① Sense",
    stage2: "② Triage & Guard",
    stage3: "③ Benchyard Ops",
    stage4: "④ Verify & Optimize",
    k_probes: "Active probes",
    k_tls: "Min TLS horizon",
    k_logs: "15m log scan",
    k_active: "Benchyard sessions",
    tasksTitle: "Ops & Optimization Queue (click any row for Execution Drawer)",
    argosTitle: "Recent Acahti Argos Evidence Runs",
    runnerTitle: "Benchyard-CN Execution Integration (/api/mcp)",
    schedTitle: "Benchyard-CN Cron Schedules",
    dispatch: "Dispatch to Benchyard",
    wake: "Send steer / wake",
    done: "Mark done & archive",
    close: "Close",
    save: "Save settings",
    test: "Test connection",
    drilldown: "±2m redacted drilldown",
    emptyTasks: "No open tasks yet. Click Run inspect or Scan optimize to populate.",
  }},
}};

const state = {{
  lang: localStorage.getItem("mo_lang") || "zh",
  theme: localStorage.getItem("mo_theme") || "dark",
  view: "overview",
  data: null,
  selectedTask: null,
  drilldown: null,
  busy: false,
  toast: "",
  needLogin: false,
  filterStatus: "",
}};
document.documentElement.dataset.theme = state.theme;

const tr = (k) => (I18N[state.lang] && I18N[state.lang][k]) || k;
const esc = (s) => String(s ?? "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");

function showToast(msg) {{
  state.toast = msg;
  render();
  setTimeout(() => {{ if (state.toast === msg) {{ state.toast = ""; render(); }} }}, 4200);
}}

function statusTone(st) {{
  if (["pass","ok","done","running"].includes(st)) return "pill-good";
  if (["fail","failed","blocked","danger","P1"].includes(st)) return "pill-bad";
  if (["queued","warning","P2","L3_HUMAN_APPROVAL"].includes(st)) return "pill-amber";
  if (["idle","L2_GITOPS_PR","info"].includes(st)) return "pill-info";
  return "pill-muted";
}}

async function api(path, opts = {{}}) {{
  const headers = {{ "Content-Type": "application/json", ...(opts.headers || {{}}) }};
  const res = await fetch(path, {{ ...opts, headers }});
  if (res.status === 401) {{ state.needLogin = true; render(); throw new Error("Unauthorized"); }}
  const data = await res.json().catch(() => ({{}}));
  if (!res.ok) throw new Error(data.error || ("HTTP " + res.status));
  return data;
}}

async function loadOverview() {{
  try {{
    state.data = await api("/api/overview");
    state.needLogin = false;
    const qp = new URLSearchParams(location.search).get("task");
    if (qp && !state.selectedTask) {{
      await openTask(Number(qp), false);
    }}
    render();
  }} catch (err) {{
    if (!state.needLogin) showToast(err.message);
  }}
}}

async function openTask(id, pushUrl = true) {{
  if (pushUrl) {{
    const u = new URL(location.href);
    u.searchParams.set("task", String(id));
    history.replaceState({{}}, "", u);
  }}
  const existing = (state.data?.tasks || []).find((x) => x.id === id) || null;
  state.selectedTask = existing;
  render();
  try {{
    const res = await api(`/api/tasks/${{id}}`);
    state.selectedTask = res.task;
    render();
  }} catch (err) {{
    showToast(err.message);
  }}
}}

function closeTask() {{
  state.selectedTask = null;
  const u = new URL(location.href);
  u.searchParams.delete("task");
  history.replaceState({{}}, "", u);
  render();
}}

async function triggerScan(kind) {{
  state.busy = true; render();
  try {{
    await api(kind === "inspect" ? "/api/inspect/run" : "/api/optimize/run", {{
      method: "POST",
      body: JSON.stringify({{ dash: true }}),
    }});
    showToast(kind === "inspect" ? "巡检完成并已入库" : "优化扫描完成");
    await loadOverview();
  }} catch (err) {{
    showToast(err.message);
  }} finally {{
    state.busy = false; render();
  }}
}}

async function dispatchTask(id) {{
  try {{
    const res = await api(`/api/tasks/${{id}}/dispatch`, {{ method: "POST", body: "{{}}" }});
    state.selectedTask = res.task;
    showToast(`已派发 ${{res.task.ref}} -> ${{res.task.runner_backend}}`);
    await loadOverview();
  }} catch (err) {{
    showToast(err.message);
  }}
}}

async function wakeTask(id) {{
  const el = document.getElementById("wake-prompt");
  const prompt = (el && el.value.trim()) || "";
  if (!prompt) {{ showToast("请输入追问或纠偏指令"); return; }}
  try {{
    const res = await api(`/api/tasks/${{id}}/wake`, {{ method: "POST", body: JSON.stringify({{ prompt }}) }});
    state.selectedTask = res.task;
    if (el) el.value = "";
    showToast("指令已发送至 Benchyard 会话");
    await loadOverview();
  }} catch (err) {{
    showToast(err.message);
  }}
}}

async function markStatus(id, status) {{
  try {{
    const res = await api(`/api/tasks/${{id}}/status`, {{ method: "POST", body: JSON.stringify({{ status }}) }});
    state.selectedTask = res.task;
    showToast(`任务状态已更新为 ${{status}}`);
    await loadOverview();
  }} catch (err) {{
    showToast(err.message);
  }}
}}

async function runDrilldown(appName) {{
  try {{
    const res = await api("/api/logs/drilldown", {{ method: "POST", body: JSON.stringify({{ app: appName }}) }});
    state.drilldown = res;
    render();
  }} catch (err) {{
    showToast(err.message);
  }}
}}

async function saveRunner(e) {{
  e.preventDefault();
  const f = e.target;
  const payload = {{
    mode: f.mode.value,
    benchyard_url: f.benchyard_url.value,
    workspace: f.workspace.value,
    folder: f.folder.value,
    agent: f.agent.value,
    model: f.model.value,
    max_concurrent: Number(f.max_concurrent.value || 3),
    acahti_project: f.acahti_project.value,
  }};
  if (f.token.value.trim()) payload.token = f.token.value.trim();
  try {{
    await api("/api/runner", {{ method: "PUT", body: JSON.stringify(payload) }});
    f.token.value = "";
    showToast("Benchyard Runner 配置已保存（0600 权限）");
    await loadOverview();
  }} catch (err) {{
    showToast(err.message);
  }}
}}

async function testRunner() {{
  try {{
    const res = await api("/api/runner/test", {{ method: "POST", body: "{{}}" }});
    showToast(res.status === "ok" ? `连通正常：${{res.backend}} (${{res.workspace_name || res.delegate_login || "ok"}})` : `失败：${{res.error}}`);
  }} catch (err) {{
    showToast(err.message);
  }}
}}

async function triggerSchedule(id) {{
  try {{
    await api(`/api/schedules/${{encodeURIComponent(id)}}/run`, {{ method: "POST", body: "{{}}" }});
    showToast("已触发 Benchyard 调度");
  }} catch (err) {{
    showToast(err.message);
  }}
}}

async function loginSubmit(e) {{
  e.preventDefault();
  const token = e.target.token.value.trim();
  try {{
    await api("/api/auth/login", {{ method: "POST", body: JSON.stringify({{ token }}) }});
    state.needLogin = false;
    await loadOverview();
  }} catch (err) {{
    showToast(err.message);
  }}
}}

function renderTaskTable(tasks) {{
  if (!tasks.length) return `<p class="notice">${{esc(tr("emptyTasks"))}}</p>`;
  return `<div class="table-wrap"><table>
    <thead><tr><th>ID</th><th>Stage</th><th>Target</th><th>Title</th><th>Guard</th><th>Status</th><th>Hits</th></tr></thead>
    <tbody>${{tasks.map((t) => `<tr class="clickable" data-task="${{t.id}}">
      <td><code>${{esc(t.ref)}}</code>${{t.acahti_item_id ? ` <span class="pill pill-info">I-${{t.acahti_item_id}}</span>` : ""}}</td>
      <td><span class="pill pill-muted">${{esc(t.stage)}}</span></td>
      <td><code>${{esc(t.target)}}</code></td>
      <td>${{esc(t.title)}}</td>
      <td><span class="pill ${{statusTone(t.autonomy_level)}}">${{esc(t.autonomy_level)}}</span></td>
      <td><span class="pill ${{statusTone(t.runner_status)}}">${{esc(t.runner_status)}}</span></td>
      <td><code>×${{t.hit_count}}</code></td>
    </tr>`).join("")}}</tbody>
  </table></div>`;
}}

function renderOverview(d) {{
  const ins = d.latest_inspection;
  const opt = d.latest_optimization;
  const p = d.pipeline;
  const runner = d.runner;
  const probesTxt = ins ? `${{ins.pass_count}}/${{ins.pass_count + ins.fail_count}}` : "—";
  const tlsTxt = ins && ins.min_tls_days != null ? `${{ins.min_tls_days}}d` : "—";
  const logTxt = ins ? ins.sls_total_lines.toLocaleString() : "—";
  const activeTxt = `${{p.active_sessions}}`;
  const backendLabel = runner.active_backend === "benchyard_mcp"
    ? "Benchyard MCP"
    : runner.active_backend === "acahti_delegate"
      ? "Acahti → Benchyard"
      : "Unconfigured";
  const argosRuns = d.argos_runs || [];
  return `
  <div class="rail">
    <div class="stage" data-go="probes"><div class="stage-top"><span>${{tr("stage1")}}</span><span>Track A+B</span></div><strong>${{probesTxt}}</strong><small>${{ins ? esc(ins.env) : "pending"}}</small></div>
    <div class="stage" data-go="logs"><div class="stage-top"><span>${{tr("stage2")}}</span><span>SHA-256</span></div><strong>${{ins ? ins.unexpected_clusters : 0}}</strong><small>unexpected clusters</small></div>
    <div class="stage" data-go="ops"><div class="stage-top"><span>${{tr("stage3")}}</span><span>${{esc(backendLabel)}}</span></div><strong>${{activeTxt}}</strong><small>${{p.open_tasks}} open queued</small></div>
    <div class="stage" data-go="optimize"><div class="stage-top"><span>${{tr("stage4")}}</span><span>GitOps PR</span></div><strong>${{opt ? opt.recommendations.length : 0}}</strong><small>${{opt ? opt.repo_count + " repos" : "pending"}}</small></div>
  </div>
  <div class="kpis">
    <div class="kpi${{ins && ins.fail_count > 0 ? " is-bad" : ""}}"><span>${{tr("k_probes")}}</span><strong>${{probesTxt}}</strong><small>${{ins ? ins.skip_count + " skipped" : "—"}}</small></div>
    <div class="kpi${{ins && ins.min_tls_days != null && ins.min_tls_days < 30 ? " is-amber" : ""}}"><span>${{tr("k_tls")}}</span><strong>${{tlsTxt}}</strong><small>warn &lt; 30d</small></div>
    <div class="kpi"><span>${{tr("k_logs")}}</span><strong>${{logTxt}}</strong><small>${{ins ? ins.sls_apps + " apps scanned" : "—"}}</small></div>
    <div class="kpi${{p.running_sessions > 0 ? " is-amber" : ""}}"><span>${{tr("k_active")}}</span><strong>${{activeTxt}}</strong><small>${{p.done_tasks}} resolved</small></div>
  </div>
  <div class="grid-2">
    <section class="card"><div class="card-head"><h2>${{tr("tasksTitle")}}</h2><span class="pill pill-info">${{d.tasks.length}} total</span></div>
      ${{renderTaskTable(d.tasks.slice(0, 12))}}
    </section>
    <section class="card"><div class="card-head"><h2>${{tr("argosTitle")}}</h2></div>
      ${{argosRuns.length ? `<div class="table-wrap"><table><thead><tr><th>SID</th><th>Env</th><th>Status</th><th>Slug</th></tr></thead><tbody>${{argosRuns.slice(0, 8).map((r) => `<tr><td><code>${{esc(r.sid)}}</code></td><td>${{esc(r.env)}}</td><td><span class="pill ${{statusTone(r.status)}}">${{esc(r.status)}}</span></td><td>${{esc(r.slug)}}</td></tr>`).join("")}}</tbody></table></div>` : `<div class="card-body"><p class="notice">${{esc(d.argos_error || "No Argos runs synced.")}}</p></div>`}}
    </section>
  </div>`;
}}

function renderProbes(d) {{
  const cases = (d.latest_inspection?.report?.cases || []).filter((c) => c.group !== "logs");
  return `<section class="card"><div class="card-head"><h2>${{tr("nav_probes")}}</h2><span class="pill pill-muted">${{cases.length}} checks</span></div>
    <div class="table-wrap"><table><thead><tr><th>Case</th><th>Group</th><th>Status</th><th>Time</th><th>TLS / Summary</th></tr></thead>
    <tbody>${{cases.map((c) => `<tr><td><code>${{esc(c.id)}}</code></td><td>${{esc(c.group)}}</td><td><span class="pill ${{statusTone(c.status)}}">${{esc(c.status)}}</span></td><td><code>${{c.elapsed_s}}s</code></td><td>${{esc(c.error || c.summary)}}</td></tr>`).join("")}}</tbody></table></div>
  </section>`;
}}

function renderLogs(d) {{
  const findings = d.latest_inspection?.findings || {{}};
  const vols = findings.volumes || [];
  const maxV = Math.max(1, ...vols.map((v) => v.count || 0));
  const noise = findings.noise_evaluation || {{}};
  const unexpected = noise.unexpected || [];
  const suppressed = noise.suppressed || [];
  const expired = noise.expired || [];
  return `
  <div class="grid-2">
    <section class="card"><div class="card-head"><h2>15m App Log Volumes (SQL push-down)</h2></div><div class="card-body">
      ${{vols.length ? vols.slice(0, 14).map((v) => `<div class="bar-row"><code>${{esc(v.app)}}</code><div class="bar-track"><div class="bar-fill${{v.count >= 50000 ? " hot" : ""}}" style="width:${{Math.max(2, Math.round((v.count / maxV) * 100))}}%"></div></div><button class="btn btn-sm" data-drill="${{esc(v.app)}}">${{v.count.toLocaleString()}}</button></div>`).join("") : `<p class="notice">No SLS volume rows yet.</p>`}}
    </div></section>
    <section class="card"><div class="card-head"><h2>${{tr("drilldown")}}</h2></div><div class="card-body">
      ${{state.drilldown ? `<p class="notice"><code>${{esc(state.drilldown.app)}}</code> · ${{(state.drilldown.lines || []).length}} lines</p><pre>${{esc((state.drilldown.lines || []).join("\\n"))}}</pre>` : `<p class="notice">点击左侧任意应用日志条数按钮触发 ±2m 脱敏堆栈下钻。</p>`}}
    </div></section>
  </div>
  <section class="card"><div class="card-head"><h2>SHA-256 Fingerprints</h2><div style="display:flex;gap:6px"><span class="pill pill-bad">${{unexpected.length}} unexpected</span><span class="pill pill-amber">${{expired.length}} expired</span><span class="pill pill-muted">${{suppressed.length}} suppressed</span></div></div>
    <div class="table-wrap"><table><thead><tr><th>Fingerprint</th><th>Bucket</th><th>Level</th><th>App</th><th>Count</th><th>Redacted Signature</th></tr></thead>
    <tbody>${{[...unexpected.map((c) => ({{...c, b:"unexpected"}})), ...expired.map((c) => ({{...c, b:"expired"}})), ...suppressed.map((c) => ({{...c, b:"suppressed"}}))].slice(0, 40).map((c) => `<tr><td><code>${{esc(c.fingerprint)}}</code></td><td><span class="pill ${{c.b === "unexpected" ? "pill-bad" : c.b === "expired" ? "pill-amber" : "pill-muted"}}">${{c.b}}</span></td><td>${{esc(c.level)}}</td><td><code>${{esc(c.app)}}</code></td><td><code>×${{c.count}}</code></td><td><code>${{esc((c.signature || "").slice(0, 120))}}</code></td></tr>`).join("")}}</tbody></table></div>
  </section>`;
}}

function renderOps(d) {{
  const filtered = d.tasks.filter((t) => !state.filterStatus || t.runner_status === state.filterStatus);
  return `<section class="card"><div class="card-head"><h2>${{tr("nav_ops")}}</h2>
    <div style="display:flex;gap:6px;flex-wrap:wrap">${{["","open","running","queued","blocked","idle","done"].map((st) => `<button class="btn btn-sm${{state.filterStatus===st?" btn-primary":""}}" data-filter="${{st}}">${{st || "all"}}</button>`).join("")}}</div>
  </div>${{renderTaskTable(filtered)}}</section>`;
}}

function renderOptimize(d) {{
  const opt = d.latest_optimization;
  const tasks = d.tasks.filter((t) => t.stage === "optimize");
  return `<div class="kpis">
    <div class="kpi"><span>Repositories</span><strong>${{opt ? opt.repo_count : "—"}}</strong></div>
    <div class="kpi"><span>With CI/CD</span><strong>${{opt ? opt.repos_with_ci : "—"}}</strong></div>
    <div class="kpi${{opt && opt.repos_dirty > 0 ? " is-amber" : ""}}"><span>Dirty checkouts</span><strong>${{opt ? opt.repos_dirty : "—"}}</strong></div>
    <div class="kpi"><span>Proposals</span><strong>${{opt ? opt.recommendations.length : 0}}</strong></div>
  </div>
  <section class="card"><div class="card-head"><h2>${{tr("nav_optimize")}}</h2></div>${{renderTaskTable(tasks)}}</section>`;
}}

function renderRunner(d) {{
  const r = d.runner;
  const scheds = d.schedules || [];
  return `
  <section class="card"><div class="card-head"><h2>${{tr("runnerTitle")}}</h2>
    <div style="display:flex;gap:8px;align-items:center"><span class="pill ${{r.active_backend !== "unconfigured" ? "pill-good" : "pill-amber"}}">${{esc(r.active_backend)}}</span><button class="btn btn-sm" id="btn-test-runner">${{tr("test")}}</button></div>
  </div><div class="card-body">
    <p class="notice">Acahti Runner 状态：<code>${{esc(r.acahti_runner?.enabled ? ("enabled · delegate=@" + r.acahti_runner.delegate_login) : (r.acahti_runner?.error || "disabled"))}}</code> · 直连 Token：<code>${{r.has_benchyard_token ? "configured (write-only)" : "not set (use " + r.benchyard_token_env + " or paste below)"}}</code></p>
    <form id="runner-form" class="form-grid">
      <div class="field"><label>Mode</label><select name="mode">
        <option value="auto" ${{r.mode==="auto"?"selected":""}}>auto (MCP → Acahti bridge)</option>
        <option value="benchyard_mcp" ${{r.mode==="benchyard_mcp"?"selected":""}}>benchyard_mcp (direct)</option>
        <option value="acahti_delegate" ${{r.mode==="acahti_delegate"?"selected":""}}>acahti_delegate (via Acahti)</option>
      </select></div>
      <div class="field"><label>Benchyard URL</label><input name="benchyard_url" value="${{esc(r.benchyard_url)}}" placeholder="https://benchyard.example.com" /></div>
      <div class="field"><label>Benchyard Access Token (write-only)</label><input name="token" type="password" placeholder="bya_... (leave blank to keep)" /></div>
      <div class="field"><label>Target Workspace</label><input name="workspace" value="${{esc(r.workspace)}}" placeholder="workspace name or id" /></div>
      <div class="field"><label>Session Folder</label><input name="folder" value="${{esc(r.folder)}}" /></div>
      <div class="field"><label>Acahti Project (for bridge)</label><input name="acahti_project" value="${{esc(r.acahti_project)}}" /></div>
      <div class="field"><label>Agent</label><input name="agent" value="${{esc(r.agent)}}" placeholder="antigravity / codex / cursor" /></div>
      <div class="field"><label>Model</label><input name="model" value="${{esc(r.model)}}" placeholder="optional model id" /></div>
      <div class="field"><label>Max Concurrent</label><input name="max_concurrent" type="number" min="1" max="20" value="${{r.max_concurrent}}" /></div>
      <div class="field" style="justify-content:flex-end"><button type="submit" class="btn btn-primary">${{tr("save")}}</button></div>
    </form>
  </div></section>
  <section class="card"><div class="card-head"><h2>${{tr("schedTitle")}}</h2></div>
    ${{scheds.length ? `<div class="table-wrap"><table><thead><tr><th>Name</th><th>Cron</th><th>Agent</th><th>Enabled</th><th>Action</th></tr></thead><tbody>${{scheds.map((s) => `<tr><td>${{esc(s.name)}}</td><td><code>${{esc(s.cron)}}</code></td><td>${{esc(s.agent)}}</td><td><span class="pill ${{s.enabled?"pill-good":"pill-muted"}}">${{s.enabled?"on":"off"}}</span></td><td><button class="btn btn-sm" data-sched="${{esc(s.id)}}">Run now</button></td></tr>`).join("")}}</tbody></table></div>` : `<div class="card-body"><p class="notice">${{esc(d.schedule_error || "Configure direct MOTHOWL_RUNNER_TOKEN to list & trigger benchyard-cn schedules from this console.")}}</p></div>`}}
  </section>`;
}}

function renderDrawer() {{
  const t = state.selectedTask;
  if (!t) return "";
  const msgs = t.messages || [];
  const changes = t.changes || [];
  const runner = state.data?.runner || {{}};
  const byLink = (runner.benchyard_url && t.session_id) ? `${{runner.benchyard_url}}/` : "";
  const acLink = (runner.acahti_url && t.acahti_item_id) ? `${{runner.acahti_url}}/items?item=${{t.acahti_item_id}}` : "";
  return `<div class="drawer-mask" id="drawer-mask">
    <aside class="drawer" role="dialog" aria-label="Task execution drawer">
      <div class="drawer-head">
        <div style="min-width:0">
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:6px">
            <code>${{esc(t.ref)}}</code>
            <span class="pill ${{statusTone(t.priority)}}">${{esc(t.priority)}}</span>
            <span class="pill ${{statusTone(t.autonomy_level)}}">${{esc(t.autonomy_level)}}</span>
            <span class="pill ${{statusTone(t.runner_status)}}">${{esc(t.runner_status)}}</span>
          </div>
          <h2 style="margin:0;font-size:16px">${{esc(t.title)}}</h2>
          <p style="margin:4px 0 0;color:var(--fg-dim);font-size:12.5px"><code>${{esc(t.target)}}</code> · hits ×${{t.hit_count}}</p>
        </div>
        <button class="btn btn-sm" id="btn-close-drawer">${{tr("close")}}</button>
      </div>
      <div class="drawer-body">
        <div class="runner-strip">
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;font-size:12px">
            <strong>Benchyard Runner</strong>
            ${{t.runner_backend ? `<span class="pill pill-info">${{esc(t.runner_backend)}}</span>` : ""}}
            ${{t.session_title ? `<code>${{esc(t.session_title)}}</code>` : ""}}
            ${{acLink ? `<a href="${{esc(acLink)}}" target="_blank" rel="noopener">Acahti I-${{t.acahti_item_id}} ↗</a>` : ""}}
            ${{byLink ? `<a href="${{esc(byLink)}}" target="_blank" rel="noopener">Benchyard ↗</a>` : ""}}
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            ${{!t.session_id && !t.acahti_item_id ? `<button class="btn btn-sm btn-primary" data-dispatch="${{t.id}}">${{tr("dispatch")}}</button>` : ""}}
            ${{t.runner_status !== "done" && t.runner_status !== "archived" ? `<button class="btn btn-sm" data-status="${{t.id}}:done">${{tr("done")}}</button>` : ""}}
          </div>
        </div>
        ${{t.last_error ? `<p class="notice" style="border-color:var(--bad);color:var(--bad)">${{esc(t.last_error)}}</p>` : ""}}
        <div><h3 style="margin:0 0 6px;font-size:13px">Detail</h3><p style="margin:0;color:var(--fg-dim);font-size:13px">${{esc(t.detail)}}</p></div>
        ${{msgs.length ? `<div><h3 style="margin:0 0 6px;font-size:13px">Sanitized Execution Transcript</h3><div class="msg-list">${{msgs.map((m) => `<div class="msg"><div class="msg-meta"><span>${{esc(m.role)}}</span><span>${{esc(m.at || "")}}</span></div><div style="white-space:pre-wrap;overflow-wrap:anywhere">${{esc(m.text)}}</div></div>`).join("")}}</div></div>` : ""}}
        ${{changes.length ? `<div><h3 style="margin:0 0 6px;font-size:13px">Worktree Changes (sessions_changes)</h3><pre>${{esc(JSON.stringify(changes, null, 2))}}</pre></div>` : ""}}
        <div>
          <h3 style="margin:0 0 6px;font-size:13px">Follow-up / Steer Session</h3>
          <textarea id="wake-prompt" rows="2" style="width:100%" placeholder="输入纠偏或续跑指令（自动 steer 至原 Benchyard 会话）"></textarea>
          <div style="margin-top:6px"><button class="btn btn-sm btn-primary" data-wake="${{t.id}}">${{tr("wake")}}</button></div>
        </div>
        <div><h3 style="margin:0 0 6px;font-size:13px">Evidence Snapshot</h3><pre>${{esc(JSON.stringify(t.evidence || {{}}, null, 2))}}</pre></div>
      </div>
    </aside>
  </div>`;
}}

function render() {{
  const root = document.getElementById("app");
  if (state.needLogin) {{
    root.innerHTML = `<div class="login-box"><h2 style="margin-top:0">Mothowl <code>/motou/</code></h2><p style="color:var(--fg-dim)">Enter dashboard bearer token to continue.</p><form id="login-form"><input name="token" type="password" style="width:100%;margin-bottom:10px;padding:8px;border-radius:8px;border:1px solid var(--border);background:var(--card)" placeholder="token" /><button type="submit" class="btn btn-primary" style="width:100%">Sign in</button></form></div>${{state.toast ? `<div class="toast">${{esc(state.toast)}}</div>` : ""}}`;
    document.getElementById("login-form")?.addEventListener("submit", loginSubmit);
    return;
  }}
  const d = state.data;
  const p = d?.pipeline || {{}};
  const views = [
    ["overview", tr("nav_overview"), ""],
    ["probes", tr("nav_probes"), d?.latest_inspection ? d.latest_inspection.pass_count + d.latest_inspection.fail_count : ""],
    ["logs", tr("nav_logs"), d?.latest_inspection ? d.latest_inspection.unexpected_clusters : ""],
    ["ops", tr("nav_ops"), p.open_tasks ? p.open_tasks : ""],
    ["optimize", tr("nav_optimize"), d?.latest_optimization ? d.latest_optimization.recommendations.length : ""],
    ["runner", tr("nav_runner"), d?.schedules?.length || ""],
  ];
  let content = `<p class="notice">Loading Mothowl lifecycle data…</p>`;
  if (d) {{
    if (state.view === "overview") content = renderOverview(d);
    else if (state.view === "probes") content = renderProbes(d);
    else if (state.view === "logs") content = renderLogs(d);
    else if (state.view === "ops") content = renderOps(d);
    else if (state.view === "optimize") content = renderOptimize(d);
    else if (state.view === "runner") content = renderRunner(d);
  }}
  const rState = d?.runner?.active_backend || "loading";
  root.innerHTML = `
  <header class="top">
    <div class="top-left">
      <span class="brand"><img src="/logo.svg" alt="Mothowl" />Mothowl</span>
      <span class="pill pill-amber">/motou/</span>
      <span class="pill pill-muted hide-sm">v${{VERSION}}</span>
      <span class="pill ${{rState!=="unconfigured"?"pill-good":"pill-amber"}} hide-sm">${{esc(rState)}}</span>
    </div>
    <div class="top-right">
      <button class="btn btn-primary btn-sm" id="btn-inspect" ${{state.busy?"disabled":""}}>${{state.busy ? tr("running") : tr("runInspect")}}</button>
      <button class="btn btn-sm" id="btn-optimize" ${{state.busy?"disabled":""}}>${{tr("runOptimize")}}</button>
      <button class="btn btn-sm" id="btn-lang">${{state.lang==="zh"?"EN":"中文"}}</button>
      <button class="btn btn-sm" id="btn-theme">${{state.theme==="dark"?"☀":"☾"}}</button>
    </div>
  </header>
  <div class="shell">
    <nav class="side">
      <div class="side-lbl">Lifecycle</div>
      ${{views.map(([k, lbl, cnt]) => `<button class="nav-btn${{state.view===k?" active":""}}" data-view="${{k}}"><span>${{lbl}}</span>${{cnt!==""?`<span class="nav-cnt">${{cnt}}</span>`:""}}</button>`).join("")}}
      <div class="side-lbl">API</div>
      <a class="nav-btn" href="/openapi.json" target="_blank" rel="noopener"><span>OpenAPI 3.1 ↗</span></a>
    </nav>
    <main class="main">${{content}}</main>
  </div>
  ${{renderDrawer()}}
  ${{state.toast ? `<div class="toast">${{esc(state.toast)}}</div>` : ""}}`;

  document.getElementById("btn-inspect")?.addEventListener("click", () => triggerScan("inspect"));
  document.getElementById("btn-optimize")?.addEventListener("click", () => triggerScan("optimize"));
  document.getElementById("btn-lang")?.addEventListener("click", () => {{
    state.lang = state.lang === "zh" ? "en" : "zh";
    localStorage.setItem("mo_lang", state.lang);
    render();
  }});
  document.getElementById("btn-theme")?.addEventListener("click", () => {{
    state.theme = state.theme === "dark" ? "light" : "dark";
    localStorage.setItem("mo_theme", state.theme);
    document.documentElement.dataset.theme = state.theme;
    render();
  }});
  root.querySelectorAll("[data-view]").forEach((el) => el.addEventListener("click", () => {{ state.view = el.dataset.view; render(); }}));
  root.querySelectorAll("[data-go]").forEach((el) => el.addEventListener("click", () => {{ state.view = el.dataset.go; render(); }}));
  root.querySelectorAll("[data-task]").forEach((el) => el.addEventListener("click", () => openTask(Number(el.dataset.task))));
  root.querySelectorAll("[data-filter]").forEach((el) => el.addEventListener("click", () => {{ state.filterStatus = el.dataset.filter; render(); }}));
  root.querySelectorAll("[data-drill]").forEach((el) => el.addEventListener("click", () => runDrilldown(el.dataset.drill)));
  root.querySelectorAll("[data-dispatch]").forEach((el) => el.addEventListener("click", () => dispatchTask(Number(el.dataset.dispatch))));
  root.querySelectorAll("[data-wake]").forEach((el) => el.addEventListener("click", () => wakeTask(Number(el.dataset.wake))));
  root.querySelectorAll("[data-status]").forEach((el) => el.addEventListener("click", () => {{
    const [id, st] = el.dataset.status.split(":");
    markStatus(Number(id), st);
  }}));
  root.querySelectorAll("[data-sched]").forEach((el) => el.addEventListener("click", () => triggerSchedule(el.dataset.sched)));
  document.getElementById("btn-close-drawer")?.addEventListener("click", closeTask);
  document.getElementById("drawer-mask")?.addEventListener("click", (e) => {{ if (e.target.id === "drawer-mask") closeTask(); }});
  document.getElementById("runner-form")?.addEventListener("submit", saveRunner);
  document.getElementById("btn-test-runner")?.addEventListener("click", testRunner);
}}

if (REQUIRE_AUTH) {{
  loadOverview();
}} else {{
  loadOverview();
}}
setInterval(() => {{ if (!state.needLogin && !state.busy) loadOverview(); }}, 20000);
</script>
</body>
</html>
"""
