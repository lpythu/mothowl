"""Self-contained bilingual visual Web Console UI for Mothowl (/motou/).

Features a live radar heartbeat banner with ticking countdown and activity chips,
an interactive animated 4-stage topology with SVG radial rings, a 24-slot patrol
heartbeat strip, visual TLS/latency spark-bars, structured redacted log timelines,
and a graphical Benchyard execution drawer with zero raw JSON <pre> blocks.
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
    """Return the complete zero-build visual SPA HTML for the Mothowl Lifecycle Dashboard."""
    auth_flag = "true" if require_auth else "false"
    return f"""<!doctype html>
<html lang="zh-CN" data-theme="dark">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Mothowl (/motou/) · 实时巡检与运维可视化控制台</title>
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
  --indigo: #818cf8;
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
  --bg: #eef2f6;
  --surface: #ffffff;
  --card: #f8fafc;
  --muted: #e2e8f0;
  --border: #cbd5e1;
  --fg: #0b1120;
  --fg-dim: #475569;
  --primary: #0284c7;
  --primary-soft: rgba(2,132,199,.10);
  --primary-fg: #ffffff;
  --indigo: #4f46e5;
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

@keyframes mo-pulse {{
  0% {{ transform:scale(.95); box-shadow:0 0 0 0 rgba(52,211,153,.65); }}
  70% {{ transform:scale(1); box-shadow:0 0 0 9px rgba(52,211,153,0); }}
  100% {{ transform:scale(.95); box-shadow:0 0 0 0 rgba(52,211,153,0); }}
}}
@keyframes mo-pulse-scan {{
  0% {{ transform:scale(.95); box-shadow:0 0 0 0 rgba(56,189,248,.75); }}
  70% {{ transform:scale(1); box-shadow:0 0 0 10px rgba(56,189,248,0); }}
  100% {{ transform:scale(.95); box-shadow:0 0 0 0 rgba(56,189,248,0); }}
}}
@keyframes mo-flow {{
  from {{ stroke-dashoffset: 24; }}
  to {{ stroke-dashoffset: 0; }}
}}
@keyframes mo-shimmer {{
  0% {{ background-position: 200% 0; }}
  100% {{ background-position: -200% 0; }}
}}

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
.live-dot {{ width:8px; height:8px; border-radius:50%; background:var(--good); animation:mo-pulse 2s infinite; flex-shrink:0; }}
.live-dot.scanning {{ background:var(--primary); animation:mo-pulse-scan 1.2s infinite; }}
.live-dot.warn {{ background:var(--amber); }}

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

.shell {{ display:grid; grid-template-columns:210px minmax(0,1fr); min-height:calc(100dvh - 56px); }}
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

.main {{ padding:18px; min-width:0; max-width:1380px; }}

/* Live Radar Heartbeat Banner */
.hb-banner {{
  border:1px solid rgba(52,211,153,.32); border-radius:14px;
  background:linear-gradient(125deg, rgba(52,211,153,.09), rgba(56,189,248,.05) 55%, var(--surface));
  padding:12px 16px; margin-bottom:14px; display:grid; gap:10px;
}}
.hb-banner.is-scanning {{
  border-color:rgba(56,189,248,.5);
  background:linear-gradient(125deg, rgba(56,189,248,.14), rgba(129,140,248,.08) 55%, var(--surface));
}}
.hb-top {{ display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px; }}
.hb-state {{ display:flex; align-items:center; gap:10px; min-width:0; }}
.hb-ring-wrap {{ position:relative; width:34px; height:34px; flex-shrink:0; display:grid; place-items:center; }}
.hb-ring-wrap svg {{ position:absolute; inset:0; transform:rotate(-90deg); }}
.hb-title {{ font-weight:700; font-size:14px; display:flex; align-items:center; gap:8px; flex-wrap:wrap; }}
.hb-sub {{ font:500 11.5px var(--mono); color:var(--fg-dim); }}
.hb-clocks {{ display:flex; flex-wrap:wrap; align-items:center; gap:8px; }}
.hb-metric {{
  display:flex; align-items:center; gap:7px; padding:5px 10px; border-radius:10px;
  border:1px solid var(--border); background:var(--surface); min-width:0;
}}
.hb-metric small {{ display:block; font-size:10px; color:var(--fg-dim); text-transform:uppercase; letter-spacing:.04em; }}
.hb-metric strong {{ display:block; font:700 12.5px var(--mono); white-space:nowrap; }}
.hb-progress {{ height:5px; border-radius:999px; background:var(--muted); overflow:hidden; }}
.hb-progress-fill {{
  height:100%; border-radius:999px;
  background:linear-gradient(90deg, var(--primary), var(--indigo), var(--primary));
  background-size:200% 100%; animation:mo-shimmer 2s linear infinite; transition:width .4s ease;
}}
.hb-events {{ display:flex; gap:6px; overflow-x:auto; padding-bottom:2px; }}
.ev-chip {{
  display:inline-flex; align-items:center; gap:6px; padding:3px 9px; border-radius:999px;
  border:1px solid var(--border); background:var(--surface); font:500 11px var(--mono);
  white-space:nowrap; color:var(--fg-dim); flex-shrink:0;
}}
.ev-dot {{ width:6px; height:6px; border-radius:50%; background:var(--primary); flex-shrink:0; }}
.ev-dot.pass, .ev-dot.ok {{ background:var(--good); }}
.ev-dot.fail, .ev-dot.bad {{ background:var(--bad); }}
.ev-dot.warning {{ background:var(--amber); }}

/* Interactive 4-Stage Closed-Loop Topology */
.topo-card {{
  border:1px solid var(--border); border-radius:14px; background:var(--surface);
  padding:14px 16px; margin-bottom:14px; overflow:hidden;
}}
.topo-head {{ display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px; margin-bottom:12px; }}
.topo-head h2 {{ margin:0; font-size:13.5px; font-weight:700; display:flex; align-items:center; gap:8px; }}
.topo-grid {{
  display:grid; grid-template-columns:minmax(0,1fr) 26px minmax(0,1fr) 26px minmax(0,1fr) 26px minmax(0,1fr);
  gap:4px; align-items:stretch;
}}
.topo-node {{
  border:1px solid var(--border); border-radius:12px; background:var(--card);
  padding:12px; cursor:pointer; display:flex; flex-direction:column; gap:8px;
  transition:border-color .15s, transform .15s; min-width:0;
}}
.topo-node:hover {{ border-color:var(--primary); transform:translateY(-1px); }}
.topo-node-top {{ display:flex; align-items:center; justify-content:space-between; gap:8px; }}
.topo-node-lbl {{ font:700 11px var(--mono); color:var(--fg-dim); text-transform:uppercase; letter-spacing:.03em; }}
.topo-node-main {{ display:flex; align-items:center; gap:10px; min-width:0; }}
.topo-val {{ font:700 20px/1.15 var(--mono); }}
.topo-sub {{ font-size:11.5px; color:var(--fg-dim); margin-top:2px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }}
.topo-arrow {{ display:flex; align-items:center; justify-content:center; }}
.topo-arrow path {{ stroke:var(--primary); stroke-width:2; stroke-dasharray:5 4; animation:mo-flow 1.2s linear infinite; opacity:.75; }}
.ring-svg {{ width:46px; height:46px; flex-shrink:0; transform:rotate(-90deg); }}
.mini-stack {{ display:flex; height:7px; border-radius:999px; overflow:hidden; background:var(--muted); gap:1px; }}
.mini-stack i {{ display:block; height:100%; }}
.slot-dots {{ display:flex; gap:5px; align-items:center; }}
.slot-dot {{ width:10px; height:10px; border-radius:3px; border:1px solid var(--border); background:var(--muted); }}
.slot-dot.active {{ background:var(--good); border-color:var(--good); box-shadow:0 0 8px rgba(52,211,153,.45); }}
.slot-dot.queued {{ background:var(--amber); border-color:var(--amber); }}

/* 24-Slot Patrol Heartbeat Strip */
.strip-card {{
  border:1px solid var(--border); border-radius:14px; background:var(--surface);
  padding:14px 16px; margin-bottom:14px;
}}
.strip-bars {{
  display:grid; grid-template-columns:repeat(24, minmax(0,1fr)); gap:4px;
  height:42px; align-items:stretch; margin:10px 0 8px;
}}
.s-bar {{
  border:0; border-radius:6px; cursor:pointer; padding:0;
  background:var(--muted); opacity:.4; transition:transform .12s, opacity .12s;
}}
.s-bar.empty {{ cursor:default; border:1px dashed var(--border); background:transparent; opacity:.5; }}
.s-bar.pass {{ background:var(--good); opacity:.85; }}
.s-bar.fail {{ background:var(--bad); opacity:.95; }}
.s-bar.warn {{ background:var(--amber); opacity:.9; }}
.s-bar:not(.empty):hover, .s-bar.selected {{ opacity:1; transform:scaleY(1.1); box-shadow:0 0 0 2px var(--fg); }}
.strip-axis {{ display:flex; justify-content:space-between; font:500 10.5px var(--mono); color:var(--fg-dim); }}
.strip-detail {{
  margin-top:8px; padding:8px 12px; border-radius:9px; border:1px solid var(--border);
  background:var(--card); display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px;
  font-size:12.5px;
}}

.card {{ border:1px solid var(--border); border-radius:14px; background:var(--surface); overflow:hidden; margin-bottom:14px; min-width:0; }}
.card-head {{
  display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px;
  padding:11px 16px; border-bottom:1px solid var(--border); background:var(--card);
}}
.card-head h2 {{ margin:0; font-size:14px; font-weight:700; }}
.card-body {{ padding:14px 16px; }}
.grid-2 {{ display:grid; grid-template-columns:minmax(0,1.25fr) minmax(0,1fr); gap:14px; align-items:start; }}
.kpis {{ display:grid; grid-template-columns:repeat(4, minmax(0,1fr)); gap:10px; margin-bottom:14px; }}
.kpi {{ padding:13px; border-radius:12px; border:1px solid var(--border); background:var(--surface); min-width:0; }}
.kpi span {{ display:block; font-size:12px; color:var(--fg-dim); }}
.kpi strong {{ display:block; margin-top:4px; font:700 21px/1.2 var(--mono); }}
.kpi small {{ display:block; margin-top:2px; font-size:11px; color:var(--fg-dim); }}
.kpi.is-amber {{ border-color:rgba(245,158,11,.45); background:var(--amber-soft); }}
.kpi.is-amber strong {{ color:var(--amber); }}
.kpi.is-bad {{ border-color:rgba(248,113,113,.45); background:var(--bad-soft); }}
.kpi.is-bad strong {{ color:var(--bad); }}

/* Visual Queue Rows */
.q-list {{ display:grid; }}
.q-row {{
  display:grid; grid-template-columns:4px minmax(0,1fr) auto; gap:12px; align-items:center;
  padding:11px 14px; border-bottom:1px solid var(--border); cursor:pointer; background:transparent;
}}
.q-row:last-child {{ border-bottom:0; }}
.q-row:hover {{ background:var(--primary-soft); }}
.q-rail {{ width:4px; align-self:stretch; border-radius:999px; background:var(--border); }}
.q-rail.P1 {{ background:var(--bad); }}
.q-rail.P2 {{ background:var(--amber); }}
.q-rail.P3 {{ background:var(--primary); }}
.q-main {{ min-width:0; }}
.q-title {{ font-weight:600; font-size:13.5px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }}
.q-meta {{ display:flex; flex-wrap:wrap; align-items:center; gap:6px; margin-top:4px; font-size:11.5px; color:var(--fg-dim); }}
.q-right {{ display:flex; flex-direction:column; align-items:flex-end; gap:4px; flex-shrink:0; }}

/* Spark Bars (TLS & Latency & Volumes) */
.spark-list {{ display:grid; gap:9px; }}
.spark-row {{ display:grid; grid-template-columns:minmax(0,145px) minmax(0,1fr) 64px; gap:10px; align-items:center; font-size:12px; }}
.spark-name {{ overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-family:var(--mono); font-size:11.5px; }}
.bar-track {{ height:10px; border-radius:999px; background:var(--muted); overflow:hidden; position:relative; }}
.bar-fill {{ height:100%; border-radius:999px; background:linear-gradient(90deg, var(--primary), var(--indigo)); transition:width .35s ease; }}
.bar-fill.good {{ background:linear-gradient(90deg, #10b981, #34d399); }}
.bar-fill.warn {{ background:linear-gradient(90deg, #f59e0b, #fbbf24); }}
.bar-fill.bad {{ background:linear-gradient(90deg, #ef4444, #f87171); }}
.spark-val {{ font:700 11.5px var(--mono); text-align:right; white-space:nowrap; }}

.table-wrap {{ overflow-x:auto; }}
table {{ width:100%; min-width:560px; border-collapse:collapse; font-size:13px; }}
th code, td code {{ white-space:nowrap; overflow-wrap:normal; }}
th, td {{ padding:10px 12px; border-bottom:1px solid var(--border); text-align:left; vertical-align:middle; }}
thead th {{ font:600 11.5px var(--mono); color:var(--fg-dim); background:var(--card); white-space:nowrap; }}
tbody tr:last-child td {{ border-bottom:0; }}
.inline-bar {{ width:86px; height:7px; border-radius:999px; background:var(--muted); overflow:hidden; display:inline-block; vertical-align:middle; margin-right:6px; }}
.inline-bar i {{ display:block; height:100%; border-radius:999px; }}

/* Visual +-2m Log Timeline */
.log-tl {{ display:grid; gap:6px; max-height:460px; overflow-y:auto; }}
.log-item {{
  display:grid; gap:5px;
  padding:8px 10px; border-radius:8px; border:1px solid var(--border); background:var(--card); font-size:12px;
}}
.log-item-head {{ display:flex; flex-wrap:wrap; align-items:center; gap:6px; font:500 11px var(--mono); color:var(--fg-dim); }}
.log-item.lvl-error {{ border-left:3px solid var(--bad); }}
.log-item.lvl-warn {{ border-left:3px solid var(--amber); }}
.log-item.lvl-info {{ border-left:3px solid var(--primary); }}
.log-msg {{ font-family:var(--mono); font-size:11.5px; line-height:1.5; overflow-wrap:anywhere; }}
.tok-mask {{ display:inline-block; padding:0 4px; border-radius:4px; background:var(--amber-soft); color:var(--amber); font-weight:700; }}

/* Forms & Misc */
.form-grid {{ display:grid; grid-template-columns:repeat(2, minmax(0,1fr)); gap:12px; }}
.field {{ display:flex; flex-direction:column; gap:5px; }}
.field label {{ font-size:12px; font-weight:600; color:var(--fg-dim); }}
.field input, .field select, textarea {{
  padding:8px 10px; border-radius:8px; border:1px solid var(--border); background:var(--card);
}}
.notice {{ padding:10px 14px; border-radius:10px; border:1px solid var(--border); background:var(--card); font-size:12.5px; color:var(--fg-dim); margin:0; }}
.toast {{
  position:fixed; bottom:20px; right:20px; z-index:60; padding:10px 14px;
  border-radius:10px; background:var(--card); border:1px solid var(--primary);
  color:var(--fg); box-shadow:0 12px 28px rgba(0,0,0,.35); font-size:13px; max-width:380px;
}}
.sched-grid {{ display:grid; grid-template-columns:repeat(auto-fill, minmax(260px, 1fr)); gap:12px; }}
.sched-card {{ border:1px solid var(--border); border-radius:12px; background:var(--card); padding:13px; display:grid; gap:8px; }}

/* Graphical Execution Drawer (?task=<id>) */
.drawer-mask {{ position:fixed; inset:0; z-index:40; background:rgba(3,7,18,.62); display:flex; justify-content:flex-end; }}
.drawer {{
  width:min(700px, 100vw); height:100dvh; background:var(--surface); border-left:1px solid var(--border);
  display:flex; flex-direction:column; overflow:hidden; box-shadow:-12px 0 40px rgba(0,0,0,.45);
}}
.drawer-head {{ padding:14px 18px; border-bottom:1px solid var(--border); background:var(--card); display:flex; justify-content:space-between; align-items:flex-start; gap:10px; }}
.drawer-body {{ padding:16px 18px; overflow-y:auto; flex:1; display:grid; gap:14px; align-content:start; }}
.stepper {{ display:grid; grid-template-columns:repeat(4, minmax(0,1fr)); gap:8px; }}
.step {{
  border:1px solid var(--border); border-radius:10px; padding:9px 10px; background:var(--card);
  display:grid; gap:2px; font-size:11.5px; color:var(--fg-dim);
}}
.step strong {{ color:var(--fg); font-size:12px; }}
.step.done {{ border-color:rgba(52,211,153,.45); background:var(--good-soft); }}
.step.done strong {{ color:var(--good); }}
.step.active {{ border-color:var(--primary); background:var(--primary-soft); }}
.step.active strong {{ color:var(--primary); }}
.ev-grid {{ display:grid; grid-template-columns:repeat(auto-fit, minmax(120px, 1fr)); gap:8px; }}
.ev-tile {{ border:1px solid var(--border); border-radius:10px; background:var(--card); padding:10px 12px; min-width:0; }}
.ev-tile small {{ display:block; font:600 10.5px var(--mono); color:var(--fg-dim); text-transform:uppercase; }}
.ev-tile strong {{ display:block; margin-top:3px; font:700 14px var(--mono); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }}
.sig-card {{
  border:1px solid rgba(248,113,113,.35); border-left:3px solid var(--bad);
  border-radius:9px; background:var(--bad-soft); padding:9px 12px; font:500 12px/1.5 var(--mono); overflow-wrap:anywhere;
}}
.diff-list {{ display:grid; gap:7px; }}
.diff-row {{
  display:grid; grid-template-columns:minmax(0,1fr) auto 90px; gap:10px; align-items:center;
  padding:8px 10px; border-radius:9px; border:1px solid var(--border); background:var(--card); font-size:12px;
}}
.diff-bar {{ display:flex; height:8px; border-radius:999px; overflow:hidden; background:var(--muted); }}
.diff-bar .add {{ background:var(--good); height:100%; }}
.diff-bar .del {{ background:var(--bad); height:100%; }}
.runner-strip {{
  border:1px solid var(--border); border-radius:10px; background:var(--card); padding:10px 12px;
  display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px;
}}
.msg-list {{ display:grid; gap:8px; max-height:260px; overflow-y:auto; }}
.msg {{ padding:9px 12px; border-radius:12px; border:1px solid var(--border); background:var(--card); font-size:12.5px; max-width:92%; }}
.msg.role-operator, .msg.role-mothowl {{ justify-self:end; border-color:rgba(56,189,248,.4); background:var(--primary-soft); }}
.msg-meta {{ display:flex; justify-content:space-between; gap:12px; font:600 10.5px var(--mono); color:var(--fg-dim); margin-bottom:4px; }}
.login-box {{ max-width:380px; margin:12vh auto; padding:24px; border:1px solid var(--border); border-radius:14px; background:var(--surface); }}

@media (max-width: 1080px) {{
  .topo-grid {{ grid-template-columns:repeat(2, minmax(0,1fr)); gap:10px; }}
  .topo-arrow {{ display:none; }}
}}
@media (max-width: 960px) {{
  .shell {{ grid-template-columns:minmax(0,1fr); }}
  .side {{ position:static; height:auto; max-width:100%; flex-direction:row; overflow-x:auto; border-right:0; border-bottom:1px solid var(--border); padding:8px; }}
  .side-lbl {{ display:none; }}
  .nav-btn {{ width:auto; white-space:nowrap; gap:6px; }}
  .main {{ padding:12px; max-width:100%; overflow-x:hidden; }}
  .grid-2, .form-grid {{ grid-template-columns:minmax(0,1fr); }}
  .kpis, .ev-grid, .stepper {{ grid-template-columns:repeat(2, minmax(0,1fr)); }}
}}
@media (max-width: 640px) {{
  .top {{ padding:0 10px; gap:6px; }}
  .hide-sm {{ display:none !important; }}
  .top-right {{ gap:4px; }}
  .top-right .btn-sm {{ padding:0 7px; font-size:11.5px; }}
  .topo-grid {{ grid-template-columns:minmax(0,1fr); }}
  .strip-bars {{ gap:2px; height:32px; }}
  .spark-row {{ grid-template-columns:minmax(0,108px) minmax(0,1fr) 54px; gap:6px; }}
  .diff-row {{ grid-template-columns:minmax(0,1fr) auto; }}
  .diff-bar {{ grid-column:1 / -1; }}
  .hb-clocks {{ width:100%; }}
  .hb-metric {{ flex:1 1 calc(50% - 4px); }}
  .repo-grid {{ grid-template-columns:minmax(0,1fr); }}
  .omni-dom-grid {{ grid-template-columns:repeat(2, minmax(0,1fr)); }}
}}

/* Omni-Watch: 7-Domain Causal Events & 54-Repo Policy Matrix */
.omni-dom-grid {{ display:grid; grid-template-columns:repeat(auto-fit, minmax(118px, 1fr)); gap:8px; margin-bottom:12px; }}
.dom-chip {{
  border:1px solid var(--border); border-radius:10px; background:var(--card); padding:8px 10px;
  display:flex; flex-direction:column; gap:2px; cursor:pointer; text-align:left;
}}
.dom-chip:hover {{ border-color:var(--primary); }}
.dom-chip.active {{ border-color:var(--primary); background:var(--primary-soft); }}
.dom-chip small {{ font:600 10.5px var(--mono); color:var(--fg-dim); }}
.dom-chip strong {{ font:700 17px/1.2 var(--mono); }}
.canary-grid {{ display:grid; grid-template-columns:repeat(auto-fill, minmax(220px, 1fr)); gap:10px; margin-bottom:12px; }}
.canary-card {{ border:1px solid var(--border); border-radius:11px; background:var(--card); padding:10px 12px; display:grid; gap:4px; }}
.canary-card.watching {{ border-left:3px solid var(--primary); }}
.canary-card.verified_pass {{ border-left:3px solid var(--good); }}
.canary-card.regression_detected {{ border-left:3px solid var(--bad); background:var(--bad-soft); }}
.oe-list {{ display:grid; gap:8px; }}
.oe-item {{
  border:1px solid var(--border); border-left:3px solid var(--primary); border-radius:10px;
  background:var(--card); padding:10px 12px; display:grid; gap:5px;
}}
.oe-item.bad {{ border-left-color:var(--bad); }}
.oe-item.warning {{ border-left-color:var(--amber); }}
.oe-item.ok {{ border-left-color:var(--good); }}
.oe-head {{ display:flex; flex-wrap:wrap; align-items:center; gap:6px; font-size:11px; color:var(--fg-dim); }}
.oe-title {{ font-weight:650; font-size:13.5px; overflow-wrap:anywhere; }}
.repo-grid {{ display:grid; grid-template-columns:repeat(auto-fill, minmax(250px, 1fr)); gap:10px; }}
.repo-card {{
  border:1px solid var(--border); border-radius:12px; background:var(--card); padding:12px;
  display:grid; gap:8px; cursor:pointer; min-width:0; transition:border-color .15s;
}}
.repo-card:hover {{ border-color:var(--primary); }}
.repo-top {{ display:flex; justify-content:space-between; align-items:center; gap:8px; min-width:0; }}
.repo-name {{ font:700 13.5px var(--mono); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }}
.score-badge {{ font:700 12px var(--mono); padding:2px 7px; border-radius:999px; flex-shrink:0; }}
.score-badge.good {{ background:var(--good-soft); color:var(--good); }}
.score-badge.mid {{ background:var(--primary-soft); color:var(--primary); }}
.score-badge.low {{ background:var(--amber-soft); color:var(--amber); }}
.rule-dots {{ display:grid; grid-template-columns:repeat(7, minmax(0,1fr)); gap:3px; }}
.rdot {{
  height:18px; border-radius:4px; display:grid; place-items:center;
  font:700 9.5px var(--mono); color:var(--fg-dim); background:var(--muted);
}}
.rdot.pass {{ background:var(--good-soft); color:var(--good); border:1px solid rgba(52,211,153,.35); }}
.rdot.warn {{ background:var(--amber-soft); color:var(--amber); border:1px solid rgba(245,158,11,.4); }}
.rdot.fail {{ background:var(--bad-soft); color:var(--bad); border:1px solid rgba(248,113,113,.45); }}
.rdot.na {{ opacity:.45; }}
.gov-grid {{ display:grid; grid-template-columns:repeat(4, minmax(0,1fr)); gap:8px; margin-bottom:12px; }}
@media (max-width: 960px) {{ .gov-grid {{ grid-template-columns:repeat(2, minmax(0,1fr)); }} }}
.chk-row {{ display:flex; align-items:center; gap:8px; font-size:12.5px; color:var(--fg); padding:6px 0; }}
.chk-row input {{ width:16px; height:16px; accent-color:var(--primary); }}
/* Core Managed Instances Matrix */
.inst-grid {{ display:grid; grid-template-columns:repeat(auto-fit, minmax(185px, 1fr)); gap:10px; }}
.inst-card {{
  border:1px solid var(--border); border-radius:12px; background:var(--card); padding:12px;
  display:grid; gap:7px; min-width:0; border-top:3px solid var(--primary);
}}
.inst-card.pass {{ border-top-color:var(--good); }}
.inst-card.fail {{ border-top-color:var(--bad); background:var(--bad-soft); }}
.inst-card.pending {{ border-top-color:var(--amber); }}
.inst-head {{ display:flex; justify-content:space-between; align-items:center; gap:6px; min-width:0; }}
.inst-name {{ font-weight:700; font-size:13.5px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }}
.inst-checks {{ display:flex; flex-wrap:wrap; gap:5px; }}
.inst-chk {{
  display:inline-flex; align-items:center; gap:4px; font:600 10.5px var(--mono);
  padding:2px 6px; border-radius:6px; background:var(--surface); border:1px solid var(--border); color:var(--fg-dim);
  max-width:100%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;
}}
@media (max-width: 1120px) {{ .inst-grid {{ grid-template-columns:repeat(2, minmax(0,1fr)); }} }}
@media (max-width: 640px) {{ .inst-grid {{ grid-template-columns:minmax(0,1fr); }} }}
/* 4-Stage Closed-Loop Funnel, Active Remediations & Resolution Proofs */
.loop-funnel {{
  display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); gap:10px; margin-bottom:14px;
}}
.funnel-step {{
  border:1px solid var(--border); border-radius:12px; background:var(--surface); padding:12px 14px;
  display:grid; gap:4px; cursor:pointer; text-align:left; transition:border-color .15s, transform .15s;
  min-width:0;
}}
.funnel-step:hover {{ border-color:var(--primary); transform:translateY(-1px); }}
.funnel-step.active {{ border-color:var(--primary); background:var(--primary-soft); }}
.funnel-step.is-fixing {{ border-top:3px solid var(--primary); }}
.funnel-step.is-verifying {{ border-top:3px solid var(--amber); }}
.funnel-step.is-verified {{ border-top:3px solid var(--good); }}
.funnel-step.is-detected {{ border-top:3px solid var(--bad); }}
.funnel-lbl {{ font:700 11px var(--mono); color:var(--fg-dim); display:flex; align-items:center; justify-content:space-between; gap:6px; }}
.funnel-val {{ font:700 22px/1.15 var(--mono); }}
.funnel-sub {{ font-size:11.5px; color:var(--fg-dim); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }}
.remed-strip {{
  display:grid; grid-template-columns:repeat(auto-fill, minmax(260px, 1fr)); gap:8px; margin-bottom:14px;
}}
.remed-card {{
  border:1px solid rgba(56,189,248,.4); border-left:3px solid var(--primary);
  border-radius:10px; background:var(--primary-soft); padding:9px 12px; cursor:pointer;
  display:grid; gap:4px; min-width:0;
}}
.remed-card:hover {{ border-color:var(--primary); }}
.proof-grid {{ display:grid; grid-template-columns:repeat(auto-fill, minmax(240px, 1fr)); gap:9px; }}
.proof-card {{
  border:1px solid rgba(52,211,153,.35); border-left:3px solid var(--good);
  border-radius:10px; background:var(--card); padding:10px 12px; cursor:pointer;
  display:grid; gap:5px; min-width:0; transition:border-color .15s;
}}
.proof-card:hover {{ border-color:var(--good); }}
.proof-top {{ display:flex; justify-content:space-between; align-items:center; gap:6px; min-width:0; }}
.proof-box {{
  border:1px solid rgba(52,211,153,.4); border-left:3px solid var(--good);
  border-radius:10px; background:var(--good-soft); padding:10px 12px; display:grid; gap:6px;
}}
.proof-box.is-healing {{ border-color:rgba(56,189,248,.45); border-left-color:var(--primary); background:var(--primary-soft); }}
.mini-steps {{ display:inline-flex; align-items:center; gap:3px; margin-left:4px; vertical-align:middle; }}
.mstep {{ width:11px; height:4px; border-radius:999px; background:var(--muted); }}
.mstep.done {{ background:var(--good); }}
.mstep.active {{ background:var(--primary); }}
.mstep.warn {{ background:var(--amber); }}
.q-tabs {{ display:flex; gap:5px; flex-wrap:wrap; align-items:center; }}
@media (max-width: 960px) {{ .loop-funnel {{ grid-template-columns:repeat(2, minmax(0, 1fr)); }} }}
@media (max-width: 640px) {{ .loop-funnel {{ grid-template-columns:repeat(2, minmax(0, 1fr)); gap:8px; }} .funnel-val {{ font-size:18px; }} }}
/* 8-Type Taxonomy & Auto Follow-Up Matrix */
.type-grid {{ display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); gap:9px; }}
.type-card {{
  border:1px solid var(--border); border-radius:11px; background:var(--card); padding:10px 11px;
  cursor:pointer; text-align:left; display:grid; gap:6px; min-width:0; transition:border-color .15s, transform .15s;
}}
.type-card:hover {{ border-color:var(--primary); transform:translateY(-1px); }}
.type-card.active {{ border-color:var(--primary); background:var(--primary-soft); }}
.type-head {{ display:flex; align-items:center; justify-content:space-between; gap:6px; min-width:0; }}
.type-name {{ font-weight:700; font-size:12.5px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }}
.type-desc {{ font-size:11px; line-height:1.4; color:var(--fg-dim); }}
.type-counts {{ display:flex; flex-wrap:wrap; gap:4px; font:600 10.5px var(--mono); }}
.tc-pill {{ padding:1px 6px; border-radius:999px; border:1px solid var(--border); background:var(--surface); color:var(--fg-dim); }}
.tc-pill.bad {{ color:var(--bad); border-color:rgba(248,113,113,.35); background:var(--bad-soft); }}
.tc-pill.info {{ color:var(--primary); border-color:rgba(56,189,248,.35); background:var(--primary-soft); }}
.tc-pill.warn {{ color:var(--amber); border-color:rgba(245,158,11,.35); background:var(--amber-soft); }}
.tc-pill.good {{ color:var(--good); border-color:rgba(52,211,153,.35); background:var(--good-soft); }}
@media (max-width: 1120px) {{ .type-grid {{ grid-template-columns:repeat(2, minmax(0, 1fr)); }} }}
@media (max-width: 640px) {{ .type-grid {{ grid-template-columns:minmax(0, 1fr); }} }}
</style>
</head>
<body>
<div id="app"></div>
<script>
const REQUIRE_AUTH = {auth_flag};
const VERSION = "{version}";
const I18N = {{
  zh: {{
    liveIdle: "实时值守中",
    liveBusy: "正在执行巡检",
    lastScan: "上次巡检",
    nextScan: "下次自动巡航",
    uptime: "守护运行",
    cycles: "自动周期",
    runInspect: "立即巡检",
    runOptimize: "扫描优化",
    running: "巡检中…",
    nav_overview: "全景闭环",
    nav_events: "全域事件",
    nav_matrix: "仓群矩阵",
    nav_probes: "主动探针",
    nav_logs: "日志指纹",
    nav_ops: "运维队列",
    nav_optimize: "持续优化",
    nav_runner: "调度与治理",
    syncOmni: "同步全事件",
    mute14: "静默 14 天",
    topoTitle: "四段式自治闭环实时拓扑（点击节点下钻）",
    stripTitle: "24 格巡检心跳时间轴（本地 + Acahti Argos 定时实证）",
    queueTitle: "运维与优化任务流（点击打开图形抽屉）",
    tlsTitle: "TLS 证书剩余寿命预警（120d 标尺）",
    latTitle: "最慢探针延迟分布（5s 预算）",
    stage1: "① 感知探针",
    stage2: "② 日志指纹",
    stage3: "③ Benchyard 运维",
    stage4: "④ 仓群优化",
    dispatch: "派发至 Benchyard",
    wake: "发送指令 / 唤醒",
    done: "标记完成并归档",
    close: "关闭",
    save: "保存配置",
    test: "测试连通",
    drilldown: "±2m 脱敏时间线",
    emptyTasks: "当前全量健康，暂无异常或待优化任务。",
    openArgos: "查看 Argos 证据",
    loopDetected: "① 已捕获",
    loopFixing: "② 自动修复中",
    loopVerifying: "③ 待复验",
    loopVerified: "④ 已复验闭环",
    recentProofs: "最近已自动复验闭环实证（Proof Cards）",
    activeRemed: "正在自动修复 / 自愈中",
    tabAll: "全部",
    tabFixing: "自动修复中",
    tabOpen: "待处置",
    tabVerified: "已复验闭环",
    proofTitle: "自动复验闭环实证",
    healingTitle: "L1 自愈执行中",
    typeMatrixTitle: "8 大巡检与治理类型 · 自动跟进与核销矩阵（点击筛选队列）",
    clearTypeFilter: "清除类型筛选",
  }},
  en: {{
    liveIdle: "Night-Watch Active",
    liveBusy: "Scanning Now",
    lastScan: "Last patrol",
    nextScan: "Next auto-patrol",
    uptime: "Uptime",
    cycles: "Cycles",
    runInspect: "Run inspect",
    runOptimize: "Scan optimize",
    running: "Running…",
    nav_overview: "Overview",
    nav_events: "Omni Events",
    nav_matrix: "Repo Matrix",
    nav_probes: "Probes",
    nav_logs: "Log intelligence",
    nav_ops: "Benchyard Ops",
    nav_optimize: "Optimization",
    nav_runner: "Schedules & Gov",
    syncOmni: "Sync omni",
    mute14: "Mute 14d",
    topoTitle: "Live 4-Stage Autonomous Loop (click any node)",
    stripTitle: "24-Slot Patrol Heartbeat Strip (local + Acahti Argos runs)",
    queueTitle: "Ops & Optimization Queue (click for Execution Drawer)",
    tlsTitle: "Shortest TLS Horizons (120d scale)",
    latTitle: "Slowest Probe Latencies (5s budget)",
    stage1: "① Sense Probes",
    stage2: "② Log Fingerprints",
    stage3: "③ Benchyard Ops",
    stage4: "④ Fleet Optimize",
    dispatch: "Dispatch to Benchyard",
    wake: "Send steer / wake",
    done: "Mark done & archive",
    close: "Close",
    save: "Save settings",
    test: "Test connection",
    drilldown: "±2m redacted timeline",
    emptyTasks: "All clear — zero open anomalies or optimization proposals.",
    openArgos: "View Argos",
    loopDetected: "① Detected",
    loopFixing: "② Remediating",
    loopVerifying: "③ Verifying",
    loopVerified: "④ Verified Closed",
    recentProofs: "Recent Closed-Loop Proofs",
    activeRemed: "Active Remediations",
    tabAll: "All",
    tabFixing: "Fixing",
    tabOpen: "Open",
    tabVerified: "Verified",
    proofTitle: "Closed-Loop Resolution Proof",
    healingTitle: "L1 Self-Healing Active",
    typeMatrixTitle: "8-Type Taxonomy · Auto Follow-Up & Verification Matrix",
    clearTypeFilter: "Clear filter",
  }},
}};

const state = {{
  lang: localStorage.getItem("mo_lang") || "zh",
  theme: localStorage.getItem("mo_theme") || "dark",
  view: "overview",
  data: null,
  omni: null,
  omniDomain: "",
  repoFilter: "all",
  hb: null,
  lastSeenRunId: null,
  selectedTask: null,
  selectedSlot: -1,
  drilldown: null,
  drillingApp: "",
  busy: false,
  toast: "",
  needLogin: false,
  ssoEnabled: false,
  ssoProvider: "Acahti SSO",
  user: null,
  filterStatus: "",
  taskFilter: "all",
  typeFilter: "",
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
  if (["pass","ok","done","running","verified"].includes(st)) return "pill-good";
  if (["fail","failed","blocked","danger","P1"].includes(st)) return "pill-bad";
  if (["queued","healing","warning","warn","P2","L3_HUMAN_APPROVAL","verifying"].includes(st)) return "pill-amber";
  if (["idle","L2_GITOPS_PR","info","fixing"].includes(st)) return "pill-info";
  return "pill-muted";
}}

function fmtDur(sec) {{
  if (sec == null || !Number.isFinite(sec)) return "—";
  const s = Math.max(0, Math.floor(sec));
  if (s < 60) return s + "s";
  const m = Math.floor(s / 60);
  if (m < 60) return m + "m " + (s % 60) + "s";
  const h = Math.floor(m / 60);
  return h + "h " + (m % 60) + "m";
}}

function fmtAgo(iso) {{
  if (!iso) return "—";
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return "—";
  const diff = (Date.now() - ms) / 1000;
  return state.lang === "zh" ? fmtDur(diff) + "前" : fmtDur(diff) + " ago";
}}

function fmtCountdown(iso) {{
  if (!iso) return state.lang === "zh" ? "手动" : "manual";
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return "—";
  const diff = (ms - Date.now()) / 1000;
  if (diff <= 0) return state.lang === "zh" ? "即将触发" : "due now";
  return fmtDur(diff);
}}

function fmtClock(iso) {{
  if (!iso) return "";
  const dt = new Date(iso);
  if (!Number.isFinite(dt.getTime())) return String(iso).slice(11, 16);
  return dt.toLocaleTimeString([], {{ hour: "2-digit", minute: "2-digit", hour12: false }});
}}

function svgRing(ratio, color, centerText) {{
  const r = 19;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, Number.isFinite(ratio) ? ratio : 0));
  const dash = (c * pct).toFixed(2);
  return `<svg class="ring-svg" viewBox="0 0 46 46" aria-hidden="true">
    <circle cx="23" cy="23" r="${{r}}" fill="none" stroke="var(--muted)" stroke-width="5" />
    <circle cx="23" cy="23" r="${{r}}" fill="none" stroke="${{color}}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${{dash}} ${{c.toFixed(2)}}" />
    <text x="23" y="23" transform="rotate(90 23 23)" text-anchor="middle" dominant-baseline="central" fill="var(--fg)" font-family="var(--mono)" font-size="10.5" font-weight="700">${{esc(centerText)}}</text>
  </svg>`;
}}

function fmtEpochSec(raw) {{
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return "";
  const dt = new Date(n * 1000);
  if (!Number.isFinite(dt.getTime())) return "";
  return dt.toLocaleTimeString([], {{ hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }});
}}

function highlightTokens(text) {{
  return esc(text)
    .replace(/(\\[REDACTED\\]|&lt;(?:UUID|IP|NUM|TOKEN|TS)&gt;)/gi, '<span class="tok-mask">$1</span>');
}}

async function fetchAuthStatus() {{
  try {{
    const res = await fetch("/api/auth/status");
    if (!res.ok) return null;
    const info = await res.json();
    state.ssoEnabled = Boolean(info.sso_enabled);
    state.ssoProvider = info.sso_provider || "Acahti SSO";
    state.user = info.user || null;
    return info;
  }} catch (_err) {{
    return null;
  }}
}}

async function logoutNow() {{
  try {{
    await fetch("/api/auth/logout", {{ method: "POST", headers: {{ "Content-Type": "application/json" }}, body: "{{}}" }});
    state.user = null;
    state.data = null;
    state.needLogin = true;
    render();
  }} catch (err) {{
    showToast(err.message);
  }}
}}

async function api(path, opts = {{}}) {{
  const headers = {{ "Content-Type": "application/json", ...(opts.headers || {{}}) }};
  const res = await fetch(path, {{ ...opts, headers }});
  if (res.status === 401) {{ state.needLogin = true; await fetchAuthStatus(); render(); throw new Error("Unauthorized"); }}
  const data = await res.json().catch(() => ({{}}));
  if (!res.ok) throw new Error(data.error || ("HTTP " + res.status));
  return data;
}}

async function loadOverview() {{
  try {{
    state.data = await api("/api/overview");
    state.hb = state.data.heartbeat || state.hb;
    const rid = state.hb?.latest_run?.id ?? null;
    if (rid != null) state.lastSeenRunId = rid;
    state.needLogin = false;
    const qp = new URLSearchParams(location.search).get("task");
    if (qp && !state.selectedTask) {{
      await openTask(Number(qp), false);
    }}
    if (state.view === "events" || state.view === "matrix" || state.view === "runner") {{
      state.omni = await api(`/api/omni${{state.omniDomain ? "?domain=" + encodeURIComponent(state.omniDomain) : ""}}`);
    }}
    render();
  }} catch (err) {{
    if (!state.needLogin) showToast(err.message);
  }}
}}

async function loadOmni(dom = "") {{
  state.omniDomain = dom;
  try {{
    state.omni = await api(`/api/omni${{dom ? "?domain=" + encodeURIComponent(dom) : ""}}`);
    render();
  }} catch (err) {{
    showToast(err.message);
  }}
}}

async function syncOmniNow() {{
  state.busy = true; render();
  try {{
    await api("/api/omni/sync", {{ method: "POST", body: "{{}}" }});
    showToast(state.lang === "zh" ? "7 域全事件与 54 仓规则扫描已完成" : "Omni 7-domain sync complete");
    await loadOmni(state.omniDomain);
    await loadOverview();
  }} catch (err) {{
    showToast(err.message);
  }} finally {{
    state.busy = false; render();
  }}
}}

async function muteTask(id) {{
  try {{
    const res = await api(`/api/tasks/${{id}}/mute`, {{ method: "POST", body: JSON.stringify({{ days: 14 }}) }});
    state.selectedTask = res.task;
    showToast(state.lang === "zh" ? `已归档并静默 ${{res.muted_days}} 天` : `Muted for ${{res.muted_days}}d`);
    await loadOverview();
  }} catch (err) {{
    showToast(err.message);
  }}
}}

async function saveOmniSettings(e) {{
  e.preventDefault();
  const f = e.target;
  const payload = {{
    sse_enabled: f.sse_enabled.checked,
    auto_heal_l1: f.auto_heal_l1.checked,
    auto_dispatch_l2: f.auto_dispatch_l2.checked,
    per_repo_open_pr_cap: Number(f.per_repo_open_pr_cap.value || 1),
    daily_dispatch_budget: Number(f.daily_dispatch_budget.value || 3),
    dismiss_cooldown_days: Number(f.dismiss_cooldown_days.value || 14),
    allowlist_repos: f.allowlist_repos.value,
  }};
  try {{
    await api("/api/omni/settings", {{ method: "PUT", body: JSON.stringify(payload) }});
    showToast(state.lang === "zh" ? "Omni-Watch 限流与自愈策略已保存（0600）" : "Omni-Watch governor saved (0600)");
    await loadOmni(state.omniDomain);
    await loadOverview();
  }} catch (err) {{
    showToast(err.message);
  }}
}}

async function pollHeartbeat() {{
  if (state.needLogin) return;
  try {{
    const hb = await api("/api/heartbeat");
    state.hb = hb;
    if (state.data) state.data.heartbeat = hb;
    const rid = hb.latest_run?.id ?? null;
    if (rid != null && state.lastSeenRunId != null && rid !== state.lastSeenRunId) {{
      state.lastSeenRunId = rid;
      await loadOverview();
      return;
    }}
    if (rid != null) state.lastSeenRunId = rid;
    if (hb.busy_op || document.activeElement?.tagName !== "INPUT" && document.activeElement?.tagName !== "TEXTAREA") {{
      patchLiveClocks();
    }}
  }} catch (_err) {{
    // keep current display during transient poll failure
  }}
}}

function patchLiveClocks() {{
  const hb = state.hb;
  if (!hb) return;
  const elLast = document.getElementById("hb-last");
  if (elLast) elLast.textContent = fmtAgo(hb.last_patrol_at);
  const elNext = document.getElementById("hb-next");
  if (elNext) elNext.textContent = hb.busy_op ? tr("liveBusy") : fmtCountdown(hb.next_patrol_at);
  const elUp = document.getElementById("hb-up");
  if (elUp) elUp.textContent = fmtDur(hb.uptime_s);
  const elRing = document.getElementById("hb-ring-arc");
  if (elRing && hb.patrol_interval_s > 0 && hb.next_patrol_at) {{
    const rem = Math.max(0, (Date.parse(hb.next_patrol_at) - Date.now()) / 1000);
    const ratio = 1 - Math.min(1, rem / hb.patrol_interval_s);
    const circ = 2 * Math.PI * 14;
    elRing.setAttribute("stroke-dasharray", `${{(circ * ratio).toFixed(2)}} ${{circ.toFixed(2)}}`);
  }}
  const elStep = document.getElementById("hb-step");
  if (elStep) elStep.textContent = hb.busy_op ? `${{hb.live_step}} (${{hb.live_progress}}%)` : hb.live_step;
  const elFill = document.getElementById("hb-fill");
  if (elFill) elFill.style.width = `${{hb.live_progress}}%`;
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
  state.drillingApp = appName;
  render();
  try {{
    const res = await api("/api/logs/drilldown", {{ method: "POST", body: JSON.stringify({{ app: appName }}) }});
    state.drilldown = res;
  }} catch (err) {{
    showToast(err.message);
  }} finally {{
    state.drillingApp = "";
    render();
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
    await pollHeartbeat();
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
    await fetchAuthStatus();
    await loadOverview();
  }} catch (err) {{
    showToast(err.message);
  }}
}}

function renderHeartbeatBanner(d) {{
  const hb = state.hb || d?.heartbeat || {{}};
  const scanning = Boolean(hb.busy_op || (hb.live_phase && hb.live_phase !== "idle"));
  const circ = 2 * Math.PI * 14;
  let ratio = 0;
  if (hb.patrol_interval_s > 0 && hb.next_patrol_at) {{
    const rem = Math.max(0, (Date.parse(hb.next_patrol_at) - Date.now()) / 1000);
    ratio = 1 - Math.min(1, rem / hb.patrol_interval_s);
  }}
  const events = (hb.events || []).slice(0, 6);
  return `<section class="hb-banner${{scanning ? " is-scanning" : ""}}" aria-label="Live heartbeat monitor">
    <div class="hb-top">
      <div class="hb-state">
        <div class="hb-ring-wrap">
          <svg viewBox="0 0 34 34" width="34" height="34" aria-hidden="true">
            <circle cx="17" cy="17" r="14" fill="none" stroke="var(--muted)" stroke-width="3" />
            <circle id="hb-ring-arc" cx="17" cy="17" r="14" fill="none" stroke="${{scanning ? "var(--primary)" : "var(--good)"}}" stroke-width="3" stroke-linecap="round" stroke-dasharray="${{(circ * ratio).toFixed(2)}} ${{circ.toFixed(2)}}" />
          </svg>
          <span class="live-dot${{scanning ? " scanning" : ""}}"></span>
        </div>
        <div style="min-width:0">
          <div class="hb-title">
            <span>${{scanning ? tr("liveBusy") : tr("liveIdle")}}</span>
            <span class="pill ${{scanning ? "pill-info" : "pill-good"}}">${{scanning ? esc(hb.live_phase) : "LIVE"}}</span>
          </div>
          <div class="hb-sub" id="hb-step">${{esc(scanning ? `${{hb.live_step}} (${{hb.live_progress}}%)` : (hb.live_step || "Night-watch standing by"))}}</div>
        </div>
      </div>
      <div class="hb-clocks">
        <div class="hb-metric"><div><small>${{tr("lastScan")}}</small><strong id="hb-last">${{fmtAgo(hb.last_patrol_at)}}</strong></div></div>
        <div class="hb-metric"><div><small>${{tr("nextScan")}}</small><strong id="hb-next">${{scanning ? tr("liveBusy") : fmtCountdown(hb.next_patrol_at)}}</strong></div></div>
        <div class="hb-metric hide-sm"><div><small>${{tr("uptime")}}</small><strong id="hb-up">${{fmtDur(hb.uptime_s)}}</strong></div></div>
        <div class="hb-metric hide-sm"><div><small>${{tr("cycles")}}</small><strong>${{hb.patrol_cycles ?? 0}}</strong></div></div>
      </div>
    </div>
    ${{scanning ? `<div class="hb-progress"><div class="hb-progress-fill" id="hb-fill" style="width:${{hb.live_progress || 10}}%"></div></div>` : ""}}
    ${{events.length ? `<div class="hb-events">${{events.map((ev) => `<span class="ev-chip"><i class="ev-dot ${{esc(ev.status)}}"></i><span>${{esc(fmtClock(ev.created_at))}}</span><span>${{esc(ev.summary)}}</span></span>`).join("")}}</div>` : ""}}
  </section>`;
}}

function renderTopology(d) {{
  const ins = d.latest_inspection;
  const opt = d.latest_optimization;
  const p = d.pipeline || {{}};
  const r = d.runner || {{}};
  const totalP = ins ? ins.pass_count + ins.fail_count : 0;
  const passRatio = totalP > 0 ? ins.pass_count / totalP : 0;
  const probeColor = ins && ins.fail_count > 0 ? "var(--bad)" : "var(--good)";
  const unexp = ins ? ins.unexpected_clusters : 0;
  const expd = ins ? ins.expired_clusters : 0;
  const supp = ins ? ins.suppressed_clusters : 0;
  const clTot = Math.max(1, unexp + expd + supp);
  const maxSlots = Math.max(1, Number(r.max_concurrent || 3));
  const ciRatio = opt && opt.repo_count > 0 ? opt.repos_with_ci / opt.repo_count : 0;
  const backendTxt = r.active_backend === "benchyard_mcp" ? "MCP Direct" : r.active_backend === "acahti_delegate" ? "Acahti Bridge" : "Unconfigured";
  const arrowSvg = `<div class="topo-arrow" aria-hidden="true"><svg viewBox="0 0 26 20" width="26" height="20"><path d="M1 10 L21 10" fill="none"/><path d="M17 6 L22 10 L17 14" fill="none" style="stroke-dasharray:none;animation:none"/></svg></div>`;
  return `<section class="topo-card">
    <div class="topo-head">
      <h2>${{tr("topoTitle")}}</h2>
      <span class="pill pill-info">${{esc(ins ? ins.env : "fleet")}} · ${{esc(backendTxt)}}</span>
    </div>
    <div class="topo-grid">
      <div class="topo-node" data-go="probes">
        <div class="topo-node-top"><span class="topo-node-lbl">${{tr("stage1")}}</span><span class="pill ${{ins && ins.min_tls_days != null && ins.min_tls_days < 30 ? "pill-amber" : "pill-good"}}">TLS ${{ins && ins.min_tls_days != null ? ins.min_tls_days + "d" : "—"}}</span></div>
        <div class="topo-node-main">
          ${{svgRing(passRatio, probeColor, totalP ? `${{Math.round(passRatio * 100)}}%` : "—")}}
          <div style="min-width:0"><div class="topo-val">${{totalP ? `${{ins.pass_count}}/${{totalP}}` : "—"}}</div><div class="topo-sub">HTTP + TLS + compute</div></div>
        </div>
      </div>
      ${{arrowSvg}}
      <div class="topo-node" data-go="logs">
        <div class="topo-node-top"><span class="topo-node-lbl">${{tr("stage2")}}</span><span class="pill ${{unexp > 0 ? "pill-bad" : "pill-good"}}">${{unexp}} new</span></div>
        <div class="topo-node-main">
          <div style="flex:1;min-width:0">
            <div class="topo-val">${{ins ? ins.sls_apps : 0}} apps</div>
            <div class="topo-sub">${{ins ? ins.sls_total_lines.toLocaleString() : "0"}} lines / 15m</div>
          </div>
        </div>
        <div class="mini-stack" title="unexpected / expired / suppressed">
          <i style="width:${{Math.round((unexp / clTot) * 100)}}%;background:var(--bad)"></i>
          <i style="width:${{Math.round((expd / clTot) * 100)}}%;background:var(--amber)"></i>
          <i style="width:${{Math.round((supp / clTot) * 100)}}%;background:var(--primary)"></i>
        </div>
      </div>
      ${{arrowSvg}}
      <div class="topo-node" data-go="ops">
        <div class="topo-node-top"><span class="topo-node-lbl">${{tr("stage3")}}</span><span class="pill ${{p.active_sessions > 0 ? "pill-good" : "pill-muted"}}">${{p.open_tasks}} open</span></div>
        <div class="topo-node-main">
          <div style="flex:1;min-width:0">
            <div class="topo-val">${{p.active_sessions}} / ${{maxSlots}}</div>
            <div class="topo-sub">${{esc(backendTxt)}} · ${{p.done_tasks}} done</div>
          </div>
        </div>
        <div class="slot-dots">${{Array.from({{length: Math.min(6, maxSlots)}}, (_, i) => `<i class="slot-dot${{i < p.running_sessions ? " active" : i < p.active_sessions ? " queued" : ""}}"></i>`).join("")}}</div>
      </div>
      ${{arrowSvg}}
      <div class="topo-node" data-go="optimize">
        <div class="topo-node-top"><span class="topo-node-lbl">${{tr("stage4")}}</span><span class="pill pill-info">${{opt ? opt.recommendations.length : 0}} PRs</span></div>
        <div class="topo-node-main">
          ${{svgRing(ciRatio, "var(--indigo)", opt ? `${{Math.round(ciRatio * 100)}}%` : "—")}}
          <div style="min-width:0"><div class="topo-val">${{opt ? opt.repo_count : "—"}}</div><div class="topo-sub">${{opt ? `${{opt.repos_with_ci}} CI · ${{opt.repos_dirty}} dirty` : "pending"}}</div></div>
        </div>
      </div>
    </div>
  </section>`;
}}

function renderHeartbeatStrip(d) {{
  const timeline = d.patrol_timeline || [];
  const slots = [];
  const pad = Math.max(0, 24 - timeline.length);
  for (let i = 0; i < pad; i++) slots.push(null);
  for (const item of timeline) slots.push(item);
  const selIdx = state.selectedSlot >= 0 && slots[state.selectedSlot] ? state.selectedSlot : (slots.length - 1);
  const sel = slots[selIdx];
  return `<section class="strip-card">
    <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px">
      <h2 style="margin:0;font-size:13.5px;font-weight:700">${{tr("stripTitle")}}</h2>
      <div style="display:flex;gap:8px;font:600 11px var(--mono);color:var(--fg-dim)">
        <span><i class="ev-dot pass" style="display:inline-block;margin-right:4px"></i>pass</span>
        <span><i class="ev-dot fail" style="display:inline-block;margin-right:4px"></i>fail</span>
        <span class="pill pill-muted">${{timeline.length}} / 24</span>
      </div>
    </div>
    <div class="strip-bars">
      ${{slots.map((it, idx) => {{
        if (!it) return `<button class="s-bar empty" type="button" disabled aria-label="empty slot"></button>`;
        const cls = it.status === "pass" ? "pass" : it.status === "fail" ? "fail" : "warn";
        const tip = `${{fmtClock(it.created_at || it.stamp)}} · ${{it.status}} ${{it.sid ? "#" + it.sid : ""}}`;
        return `<button class="s-bar ${{cls}}${{idx === selIdx ? " selected" : ""}}" type="button" data-slot="${{idx}}" title="${{esc(tip)}}" aria-label="${{esc(tip)}}"></button>`;
      }}).join("")}}
    </div>
    <div class="strip-axis"><span>${{timeline.length ? esc((timeline[0].created_at || timeline[0].stamp).slice(5, 16).replace("T", " ")) : "—"}}</span><span>${{state.lang === "zh" ? "最新实证" : "Latest"}}</span></div>
    ${{sel ? `<div class="strip-detail">
      <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px">
        <span class="pill ${{statusTone(sel.status)}}">${{esc(sel.status)}}</span>
        <span class="pill pill-muted">${{esc(sel.source)}}</span>
        <code>${{esc((sel.created_at || sel.stamp || "").replace("T", " ").slice(0, 19))}}</code>
        ${{sel.pass_count || sel.fail_count ? `<code>${{sel.pass_count}} pass / ${{sel.fail_count}} fail</code>` : ""}}
        ${{sel.min_tls_days != null ? `<span class="pill pill-good">TLS ${{sel.min_tls_days}}d</span>` : ""}}
      </div>
      ${{sel.url ? `<a href="${{esc(sel.url)}}" target="_blank" rel="noopener"><code>#${{esc(sel.sid)}}</code> ${{tr("openArgos")}} ↗</a>` : (sel.sid ? `<code>Argos #${{esc(sel.sid)}}</code>` : "")}}
    </div>` : ""}}
  </section>`;
}}

function miniProgressTrack(loopStage) {{
  const map = {{
    detected: ["active", "", "", ""],
    fixing: ["done", "active", "", ""],
    verifying: ["done", "done", "warn", ""],
    verified: ["done", "done", "done", "done"],
    muted: ["done", "", "", ""],
  }};
  const arr = map[loopStage] || map.detected;
  return `<span class="mini-steps" title="${{esc(loopStage || "detected")}}">${{arr.map((c) => `<i class="mstep ${{c}}"></i>`).join("")}}</span>`;
}}

function proofLabel(vb) {{
  const zh = state.lang === "zh";
  const m = {{
    probe_verified_pass: zh ? "探针复测通过" : "probe pass",
    pipeline_green: zh ? "流水线转绿" : "CI green",
    canary_recovered: zh ? "金丝雀恢复" : "canary ok",
    log_fingerprint_cleared: zh ? "日志指纹清零" : "fp cleared",
    noise_reclassified: zh ? "噪音重分级" : "noise filtered",
    tls_renewed: zh ? "证书已续期" : "TLS renewed",
    log_volume_normalized: zh ? "日志量回落" : "volume ok",
    argos_green: zh ? "Argos 转绿" : "Argos pass",
    metric_recovered: zh ? "度量已恢复" : "metric ok",
    policy_clean: zh ? "策略合规" : "policy clean",
    acahti_item_done: zh ? "Acahti 事项完成" : "item done",
    l1_auto_rerun: zh ? "L1 自动重跑" : "L1 rerun",
  }};
  return m[vb] || vb || "";
}}

function followupLabel(fs) {{
  const zh = state.lang === "zh";
  const m = {{
    confirming_hit_1: [zh ? "观察确认 (1/2)" : "confirming (1/2)", "pill-muted"],
    queued_for_governor: [zh ? "待自动派发 (排队)" : "queued for auto", "pill-amber"],
    active_session: [zh ? "自动修复中" : "remediating", "pill-info"],
    l1_healing: [zh ? "L1 自愈中" : "L1 healing", "pill-amber"],
    awaiting_verify: [zh ? "待复验" : "verifying", "pill-amber"],
    blocked: [zh ? "需人工介入" : "blocked", "pill-bad"],
    manual_only: [zh ? "待手动派发" : "manual dispatch", "pill-muted"],
    verified: [zh ? "已复验闭环" : "verified", "pill-good"],
    muted: [zh ? "已静默" : "muted", "pill-muted"],
  }};
  return m[fs] || [fs || "open", "pill-muted"];
}}

function renderTaskQueue(tasks) {{
  if (!tasks.length) return `<div class="card-body"><p class="notice">${{esc(tr("emptyTasks"))}}</p></div>`;
  const acUrl = (state.data?.runner || {{}}).acahti_url || "";
  return `<div class="q-list">${{tasks.map((t) => {{
    const ls = t.loop_stage || (t.runner_status === "done" ? "verified" : "detected");
    const res = t.resolution || {{}};
    let badgeTxt = t.runner_status;
    let badgeTone = statusTone(t.runner_status);
    if (res.verified_by) {{
      badgeTxt = proofLabel(res.verified_by);
      badgeTone = "pill-good";
    }} else if (t.runner_status === "healing") {{
      badgeTxt = proofLabel(res.action) || (state.lang === "zh" ? "L1 自愈中" : "healing");
      badgeTone = "pill-amber";
    }} else if (t.auto_followup_state) {{
      const pair = followupLabel(t.auto_followup_state);
      badgeTxt = pair[0];
      badgeTone = pair[1];
    }}
    const mttrTxt = res.mttr_s != null ? `MTTR ${{fmtDur(res.mttr_s)}}` : `×${{t.hit_count}}`;
    const routeTxt = (t.resolved_repo && t.resolved_repo !== t.target) ? `${{t.target}} → ${{t.resolved_repo}}` : t.target;
    const itemPill = t.acahti_item_id
      ? (acUrl
          ? `<a class="pill pill-info" href="${{esc(acUrl)}}/items?item=${{t.acahti_item_id}}" target="_blank" rel="noopener" onclick="event.stopPropagation()">I-${{t.acahti_item_id}} ↗</a>`
          : `<span class="pill pill-info">I-${{t.acahti_item_id}}</span>`)
      : "";
    return `<div class="q-row" data-task="${{t.id}}" role="button" tabindex="0">
      <div class="q-rail ${{ls === "verified" ? "P3" : esc(t.priority)}}" style="${{ls === "verified" ? "background:var(--good)" : ""}}"></div>
      <div class="q-main">
        <div class="q-title">${{esc(t.title)}}</div>
        <div class="q-meta">
          <code>${{esc(t.ref)}}</code>
          ${{t.type_key ? `<span class="pill pill-muted">${{esc(t.type_key)}}</span>` : `<span class="pill pill-muted">${{esc(t.stage)}}</span>`}}
          <code title="${{esc(t.resolved_project ? "project: " + t.resolved_project : "")}}">${{esc(routeTxt)}}</code>
          ${{itemPill}}
          ${{miniProgressTrack(ls)}}
        </div>
      </div>
      <div class="q-right">
        <span class="pill ${{badgeTone}}">${{esc(badgeTxt)}}</span>
        <code>${{esc(mttrTxt)}}</code>
      </div>
    </div>`;
  }}).join("")}}</div>`;
}}

function renderInstances(d) {{
  const list = d.instances || [];
  if (!list.length) return "";
  return `<section class="card"><div class="card-head">
    <h2>${{state.lang === "zh" ? "核心受控实例矩阵（可用性 · TLS · SSO 边界）" : "Core Managed Instances Matrix"}}</h2>
    <span class="pill ${{list.every((x) => x.status === "pass") ? "pill-good" : "pill-amber"}}">${{list.filter((x) => x.status === "pass").length}} / ${{list.length}} UP</span>
  </div><div class="card-body"><div class="inst-grid">
    ${{list.map((it) => `<div class="inst-card ${{esc(it.status)}}">
      <div class="inst-head">
        <span class="inst-name" title="${{esc(it.name)}}">${{esc(it.name)}}</span>
        <span class="pill ${{it.status==="pass"?"pill-good":it.status==="fail"?"pill-bad":"pill-amber"}}">${{it.pass_count}}/${{it.total_count}}</span>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:5px;font-size:11px">
        ${{it.product ? `<span class="pill pill-info">${{esc(it.product)}}</span>` : ""}}
        ${{it.tier ? `<span class="pill pill-muted">${{esc(it.tier)}}</span>` : ""}}
        <span class="pill pill-muted">${{esc(it.transport)}}</span>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;font:600 11.5px var(--mono);color:var(--fg-dim)">
        <span>TLS ${{it.min_tls_days != null ? it.min_tls_days + "d" : "—"}}</span>
        <span>max ${{Number(it.max_latency_s || 0).toFixed(2)}}s</span>
      </div>
      <div class="inst-checks">${{(it.checks || []).map((ck) => `<span class="inst-chk" title="${{esc(ck.summary)}}"><i class="ev-dot ${{esc(ck.status)}}"></i>${{esc(ck.name.replace(it.id + "-", ""))}}</span>`).join("")}}</div>
    </div>`).join("")}}
  </div></div></section>`;
}}

function renderClosedLoopFunnel(d) {{
  const p = d.pipeline || {{}};
  const det = Number(p.detected_count ?? p.open_tasks ?? 0);
  const fix = Number(p.fixing_count ?? p.running_sessions ?? 0);
  const ver = Number(p.verifying_count ?? 0);
  const done = Number(p.verified_count ?? p.done_tasks ?? 0);
  const autoN = Number(p.auto_verified_count ?? 0);
  const l1N = Number(p.l1_healed_count ?? 0);
  const avgMttr = p.avg_mttr_s != null ? fmtDur(p.avg_mttr_s) : "—";
  const cards = [
    ["open", "is-detected", tr("loopDetected"), det, state.lang === "zh" ? "待分派或观测" : "awaiting triage"],
    ["fixing", "is-fixing", tr("loopFixing"), fix, state.lang === "zh" ? `${{l1N}} 次 L1 自愈` : `${{l1N}} L1 auto-heals`],
    ["verifying", "is-verifying", tr("loopVerifying"), ver, state.lang === "zh" ? "复测 / 待合入" : "awaiting re-check"],
    ["verified", "is-verified", tr("loopVerified"), done, `${{autoN}} auto · MTTR ${{avgMttr}}`],
  ];
  return `<section class="loop-funnel" aria-label="Closed-loop funnel">${{cards.map(([fk, cls, lbl, val, sub]) => `
    <button type="button" class="funnel-step ${{cls}}${{state.taskFilter === fk ? " active" : ""}}" data-tfilter="${{fk}}">
      <span class="funnel-lbl"><span>${{esc(lbl)}}</span>${{fk === "fixing" && fix > 0 ? `<i class="live-dot scanning"></i>` : ""}}</span>
      <strong class="funnel-val">${{val}}</strong>
      <span class="funnel-sub">${{esc(sub)}}</span>
    </button>
  `).join("")}}</section>`;
}}

function renderActiveRemediations(d) {{
  const items = (d.pipeline || {{}}).active_remediations || [];
  if (!items.length) return "";
  return `<section class="card" style="margin-bottom:14px"><div class="card-head">
    <h2 style="display:flex;align-items:center;gap:8px"><i class="live-dot scanning"></i>${{tr("activeRemed")}}</h2>
    <span class="pill pill-info">${{items.length}} active</span>
  </div><div class="card-body" style="padding-bottom:6px"><div class="remed-strip">
    ${{items.map((it) => `<div class="remed-card" data-task="${{it.id}}">
      <div class="proof-top"><code>${{esc(it.ref)}} · ${{esc(it.target)}}</code><span class="pill pill-amber">${{esc(proofLabel(it.action) || it.runner_status)}}</span></div>
      <div style="font-size:12.5px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${{esc(it.title)}}</div>
      ${{it.summary ? `<div style="font-size:11.5px;color:var(--fg-dim);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${{esc(it.summary)}}</div>` : ""}}
    </div>`).join("")}}
  </div></div></section>`;
}}

function renderRecentProofs(d) {{
  const items = (d.pipeline || {{}}).recent_proofs || [];
  if (!items.length) return "";
  return `<section class="card" style="margin-bottom:14px"><div class="card-head">
    <h2>${{tr("recentProofs")}}</h2>
    <span class="pill pill-good">${{items.length}} verified</span>
  </div><div class="card-body"><div class="proof-grid">
    ${{items.slice(0, 6).map((it) => {{
      const res = it.resolution || {{}};
      return `<div class="proof-card" data-task="${{it.id}}">
        <div class="proof-top"><code>${{esc(it.ref)}}</code><span class="pill pill-good">${{esc(proofLabel(res.verified_by) || "done")}}</span></div>
        <div style="font-size:12.5px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${{esc(it.title)}}</div>
        <div style="display:flex;justify-content:space-between;align-items:center;font:600 11px var(--mono);color:var(--fg-dim)">
          <span>${{res.mttr_s != null ? "MTTR " + esc(fmtDur(res.mttr_s)) : esc(it.target)}}</span>
          <span>${{esc(fmtClock(it.resolved_at))}}</span>
        </div>
      </div>`;
    }}).join("")}}
  </div></div></section>`;
}}

function renderTypeMatrix(d) {{
  const list = (d.pipeline || {{}}).type_matrix || [];
  if (!list.length) return "";
  const zh = state.lang === "zh";
  return `<section class="card" style="margin-bottom:14px"><div class="card-head">
    <h2>${{tr("typeMatrixTitle")}}</h2>
    <div style="display:flex;gap:6px;align-items:center">
      ${{state.typeFilter ? `<button type="button" class="btn btn-sm" data-typefilter="">${{tr("clearTypeFilter")}}</button>` : ""}}
      <span class="pill pill-info">${{list.length}} types</span>
    </div>
  </div><div class="card-body"><div class="type-grid">
    ${{list.map((it) => `<button type="button" class="type-card${{state.typeFilter === it.type_key ? " active" : ""}}" data-typefilter="${{esc(it.type_key)}}">
      <div class="type-head">
        <span class="type-name" title="${{esc(zh ? it.zh_name : it.en_name)}}">${{esc(zh ? it.zh_name : it.en_name)}}</span>
        <span class="pill pill-muted">${{it.total || 0}}</span>
      </div>
      <div class="type-desc">${{esc(zh ? "跟进：" + it.zh_followup : it.en_followup)}}</div>
      <div class="type-desc" style="color:var(--good)">${{esc(zh ? "核销：" + it.zh_verify : "Verify: " + it.en_verify)}}</div>
      <div class="type-counts">
        <span class="tc-pill${{it.detected ? " bad" : ""}}">${{zh ? "待" : "open"}} ${{it.detected || 0}}</span>
        <span class="tc-pill${{it.fixing ? " info" : ""}}">${{zh ? "修" : "fix"}} ${{it.fixing || 0}}</span>
        <span class="tc-pill${{it.verifying ? " warn" : ""}}">${{zh ? "验" : "ver"}} ${{it.verifying || 0}}</span>
        <span class="tc-pill${{it.verified ? " good" : ""}}">${{zh ? "闭" : "done"}} ${{it.verified || 0}}</span>
      </div>
    </button>`).join("")}}
  </div></div></section>`;
}}

function renderOverview(d) {{
  const cases = (d.latest_inspection?.report?.cases || []).filter((c) => c.group !== "logs" && c.group !== "compute" && c.group !== "k8s");
  const tlsItems = cases
    .filter((c) => c.metrics && c.metrics.tls_days_remaining != null)
    .sort((a, b) => a.metrics.tls_days_remaining - b.metrics.tls_days_remaining)
    .slice(0, 6);
  const latItems = [...cases]
    .sort((a, b) => (b.elapsed_s || 0) - (a.elapsed_s || 0))
    .slice(0, 6);
  const allTasks = d.tasks || [];
  const filteredTasks = allTasks.filter((t) => {{
    if (state.typeFilter && t.type_key !== state.typeFilter) return false;
    const ls = t.loop_stage || (t.runner_status === "done" ? "verified" : "detected");
    if (state.taskFilter === "fixing") return ls === "fixing" || ls === "verifying";
    if (state.taskFilter === "verifying") return ls === "verifying";
    if (state.taskFilter === "open") return ls === "detected";
    if (state.taskFilter === "verified") return ls === "verified" || t.runner_status === "done";
    return true;
  }});
  const tabs = [
    ["all", tr("tabAll")],
    ["fixing", tr("tabFixing")],
    ["open", tr("tabOpen")],
    ["verified", tr("tabVerified")],
  ];
  return `
  ${{renderTopology(d)}}
  ${{renderClosedLoopFunnel(d)}}
  ${{renderTypeMatrix(d)}}
  ${{renderActiveRemediations(d)}}
  ${{renderInstances(d)}}
  ${{renderRecentProofs(d)}}
  ${{renderHeartbeatStrip(d)}}
  <div class="grid-2">
    <section class="card"><div class="card-head">
      <h2>${{tr("queueTitle")}}</h2>
      <div class="q-tabs">${{state.typeFilter ? `<span class="pill pill-info">${{esc(state.typeFilter)}}</span>` : ""}}${{tabs.map(([k, l]) => `<button type="button" class="btn btn-sm${{state.taskFilter === k ? " btn-primary" : ""}}" data-tfilter="${{k}}">${{esc(l)}}</button>`).join("")}}<span class="pill pill-info">${{filteredTasks.length}}</span></div>
    </div>
      ${{renderTaskQueue(filteredTasks.slice(0, 14))}}
    </section>
    <div style="display:grid;gap:14px">
      <section class="card" style="margin:0"><div class="card-head"><h2>${{tr("tlsTitle")}}</h2></div><div class="card-body">
        ${{tlsItems.length ? `<div class="spark-list">${{tlsItems.map((c) => {{
          const days = Number(c.metrics.tls_days_remaining);
          const pct = Math.max(4, Math.min(100, Math.round((days / 120) * 100)));
          const cls = days < 14 ? "bad" : days < 30 ? "warn" : "good";
          const label = c.id.replace("mothowl:probe-", "");
          return `<div class="spark-row"><span class="spark-name" title="${{esc(label)}}">${{esc(label)}}</span><div class="bar-track"><div class="bar-fill ${{cls}}" style="width:${{pct}}%"></div></div><span class="spark-val">${{days}}d</span></div>`;
        }}).join("")}}</div>` : `<p class="notice">Enable <code>check_tls: true</code> in fleet manifest to chart TLS horizons.</p>`}}
      </div></section>
      <section class="card" style="margin:0"><div class="card-head"><h2>${{tr("latTitle")}}</h2></div><div class="card-body">
        ${{latItems.length ? `<div class="spark-list">${{latItems.map((c) => {{
          const sec = Number(c.elapsed_s || 0);
          const pct = Math.max(3, Math.min(100, Math.round((sec / 5.0) * 100)));
          const cls = sec > 5 ? "bad" : sec >= 2 ? "warn" : sec < 0.5 ? "good" : "";
          const label = c.id.replace("mothowl:probe-", "");
          return `<div class="spark-row"><span class="spark-name" title="${{esc(label)}}">${{esc(label)}}</span><div class="bar-track"><div class="bar-fill ${{cls}}" style="width:${{pct}}%"></div></div><span class="spark-val">${{sec.toFixed(2)}}s</span></div>`;
        }}).join("")}}</div>` : `<p class="notice">No probe samples yet.</p>`}}
      </div></section>
    </div>
  </div>`;
}}

function renderProbes(d) {{
  const cases = (d.latest_inspection?.report?.cases || []).filter((c) => c.group !== "logs");
  const passN = cases.filter((c) => c.status === "pass").length;
  const failN = cases.filter((c) => c.status === "fail").length;
  const lats = cases.map((c) => Number(c.elapsed_s || 0)).sort((a, b) => a - b);
  const p50 = lats.length ? lats[Math.floor(lats.length * 0.5)] : 0;
  const p95 = lats.length ? lats[Math.floor(lats.length * 0.95)] : 0;
  const minTls = d.latest_inspection?.min_tls_days;
  return `<div class="kpis">
    <div class="kpi${{failN ? " is-bad" : ""}}"><span>Pass / Total</span><strong>${{passN}}/${{cases.length}}</strong></div>
    <div class="kpi${{minTls != null && minTls < 30 ? " is-amber" : ""}}"><span>Min TLS Horizon</span><strong>${{minTls != null ? minTls + "d" : "—"}}</strong></div>
    <div class="kpi"><span>Latency P50</span><strong>${{p50.toFixed(2)}}s</strong></div>
    <div class="kpi${{p95 > 4 ? " is-amber" : ""}}"><span>Latency P95</span><strong>${{p95.toFixed(2)}}s</strong></div>
  </div>
  <section class="card"><div class="card-head"><h2>${{tr("nav_probes")}}</h2><span class="pill pill-muted">${{cases.length}} checks</span></div>
    <div class="table-wrap"><table><thead><tr><th>Target</th><th>Status</th><th>Latency (5s budget)</th><th>TLS (120d)</th><th>Detail</th></tr></thead>
    <tbody>${{cases.map((c) => {{
      const sec = Number(c.elapsed_s || 0);
      const lPct = Math.max(3, Math.min(100, Math.round((sec / 5.0) * 100)));
      const lCol = sec > 5 ? "var(--bad)" : sec >= 2 ? "var(--amber)" : "var(--good)";
      const days = c.metrics?.tls_days_remaining;
      const tPct = days != null ? Math.max(4, Math.min(100, Math.round((days / 120) * 100))) : 0;
      const tCol = days == null ? "var(--muted)" : days < 14 ? "var(--bad)" : days < 30 ? "var(--amber)" : "var(--good)";
      return `<tr>
        <td><code>${{esc(c.id.replace("mothowl:probe-", ""))}}</code></td>
        <td><span class="pill ${{statusTone(c.status)}}">${{esc(c.status)}}</span></td>
        <td><span class="inline-bar"><i style="width:${{lPct}}%;background:${{lCol}}"></i></span><code>${{sec.toFixed(2)}}s</code></td>
        <td>${{days != null ? `<span class="inline-bar"><i style="width:${{tPct}}%;background:${{tCol}}"></i></span><code>${{days}}d</code>` : `<span style="color:var(--fg-dim)">—</span>`}}</td>
        <td style="font-size:12px;color:var(--fg-dim)">${{esc(c.error || c.summary || (c.metrics?.status_code ? "HTTP " + c.metrics.status_code : "—"))}}</td>
      </tr>`;
    }}).join("")}}</tbody></table></div>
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
  const clTot = Math.max(1, unexpected.length + expired.length + suppressed.length);
  const lines = state.drilldown?.lines || [];
  return `
  <div class="grid-2">
    <section class="card"><div class="card-head"><h2>15m App Log Volumes (SQL push-down)</h2></div><div class="card-body">
      ${{vols.length ? `<div class="spark-list">${{vols.slice(0, 14).map((v) => `<div class="spark-row"><span class="spark-name" title="${{esc(v.app)}}">${{esc(v.app)}}</span><div class="bar-track"><div class="bar-fill${{v.count >= 50000 ? " warn" : ""}}" style="width:${{Math.max(2, Math.round((v.count / maxV) * 100))}}%"></div></div><button class="btn btn-sm" data-drill="${{esc(v.app)}}">${{v.count.toLocaleString()}}</button></div>`).join("")}}</div>` : `<p class="notice">No SLS volume rows yet.</p>`}}
    </div></section>
    <section class="card"><div class="card-head"><h2>${{tr("drilldown")}}</h2>${{state.drillingApp ? `<span class="pill pill-info"><i class="live-dot scanning"></i>${{esc(state.drillingApp)}}</span>` : (state.drilldown ? `<span class="pill pill-info">${{esc(state.drilldown.app)}} · ${{lines.length}} lines</span>` : "")}}</div><div class="card-body">
      ${{state.drillingApp ? `<p class="notice" style="display:flex;align-items:center;gap:8px"><i class="live-dot scanning"></i>正在拉取 ${{esc(state.drillingApp)}} ±2m 脱敏日志…</p>` : (state.drilldown ? (lines.length ? `<div class="log-tl">${{lines.map((ln) => {{
        const isObj = ln && typeof ln === "object";
        const txt = isObj ? String(ln.line ?? ln.message ?? "") : String(ln ?? "");
        const pod = isObj ? String(ln.pod ?? "") : "";
        const ts = isObj && ln.timestamp ? fmtEpochSec(ln.timestamp) : "";
        const low = txt.toLowerCase();
        const lvl = /fatal|panic|error|exception|traceback/.test(low) ? "error" : /warn/.test(low) ? "warn" : "info";
        return `<div class="log-item lvl-${{lvl}}"><div class="log-item-head"><span class="pill ${{lvl==="error"?"pill-bad":lvl==="warn"?"pill-amber":"pill-info"}}">${{lvl.toUpperCase()}}</span>${{ts ? `<code>${{esc(ts)}}</code>` : ""}}${{pod ? `<span class="pill pill-muted">${{esc(pod)}}</span>` : ""}}</div><div class="log-msg">${{highlightTokens(txt)}}</div></div>`;
      }}).join("")}}</div>` : `<p class="notice">No matching lines inside ±2m window.</p>`) : `<p class="notice">点击左侧任意应用条数按钮，展开结构化 ±2m 脱敏日志时间线。</p>`)}}
    </div></section>
  </div>
  <section class="card"><div class="card-head"><h2>SHA-256 Fingerprints</h2><div style="display:flex;gap:6px"><span class="pill pill-bad">${{unexpected.length}} unexpected</span><span class="pill pill-amber">${{expired.length}} expired</span><span class="pill pill-muted">${{suppressed.length}} suppressed</span></div></div>
    <div style="padding:10px 16px;border-bottom:1px solid var(--border)"><div class="mini-stack" style="height:9px"><i style="width:${{Math.round((unexpected.length/clTot)*100)}}%;background:var(--bad)"></i><i style="width:${{Math.round((expired.length/clTot)*100)}}%;background:var(--amber)"></i><i style="width:${{Math.round((suppressed.length/clTot)*100)}}%;background:var(--primary)"></i></div></div>
    <div class="table-wrap"><table><thead><tr><th>Fingerprint</th><th>Bucket</th><th>Level</th><th>App</th><th>Count</th><th>Redacted Signature</th></tr></thead>
    <tbody>${{[...unexpected.map((c) => ({{...c, b:"unexpected"}})), ...expired.map((c) => ({{...c, b:"expired"}})), ...suppressed.map((c) => ({{...c, b:"suppressed"}}))].slice(0, 40).map((c) => `<tr><td><code>${{esc(c.fingerprint)}}</code></td><td><span class="pill ${{c.b === "unexpected" ? "pill-bad" : c.b === "expired" ? "pill-amber" : "pill-muted"}}">${{c.b}}</span></td><td>${{esc(c.level)}}</td><td><code>${{esc(c.app)}}</code></td><td><code>×${{c.count}}</code></td><td style="font-size:12px">${{highlightTokens((c.signature || "").slice(0, 120))}}</td></tr>`).join("")}}</tbody></table></div>
  </section>`;
}}

function renderOps(d) {{
  const filtered = d.tasks.filter((t) => !state.filterStatus || t.runner_status === state.filterStatus);
  return `<section class="card"><div class="card-head"><h2>${{tr("nav_ops")}}</h2>
    <div style="display:flex;gap:6px;flex-wrap:wrap">${{["","open","healing","running","queued","blocked","idle","done"].map((st) => `<button class="btn btn-sm${{state.filterStatus===st?" btn-primary":""}}" data-filter="${{st}}">${{st || "all"}}</button>`).join("")}}</div>
  </div>${{renderTaskQueue(filtered)}}</section>`;
}}

function renderOptimize(d) {{
  const opt = d.latest_optimization;
  const tasks = d.tasks.filter((t) => t.stage === "optimize");
  const ciRatio = opt && opt.repo_count > 0 ? opt.repos_with_ci / opt.repo_count : 0;
  return `<div class="kpis">
    <div class="kpi"><span>Repositories</span><strong>${{opt ? opt.repo_count : "—"}}</strong></div>
    <div class="kpi" style="display:flex;align-items:center;justify-content:space-between;gap:8px"><div><span>CI/CD Coverage</span><strong>${{opt ? opt.repos_with_ci : "—"}}</strong></div>${{svgRing(ciRatio, "var(--good)", opt ? `${{Math.round(ciRatio*100)}}%` : "—")}}</div>
    <div class="kpi${{opt && opt.repos_dirty > 0 ? " is-amber" : ""}}"><span>Dirty checkouts</span><strong>${{opt ? opt.repos_dirty : "—"}}</strong></div>
    <div class="kpi"><span>Proposals</span><strong>${{opt ? opt.recommendations.length : 0}}</strong></div>
  </div>
  <section class="card"><div class="card-head"><h2>${{tr("nav_optimize")}}</h2></div>${{renderTaskQueue(tasks)}}</section>`;
}}

function renderEvents(d) {{
  const o = state.omni || {{ domain_counts: d.omni_summary?.domain_counts || {{}}, events: [], canaries: [], sse_status: d.omni_summary?.sse || {{}} }};
  const labels = state.lang === "zh"
    ? {{ code: "代码发版", pipeline: "流水线", work: "事项跟踪", argos: "Argos", approval_docs: "知识审批", metrics_cost: "度量成本", chat: "对话指令" }}
    : {{ code: "Code", pipeline: "Pipeline", work: "Work", argos: "Argos", approval_docs: "Approvals", metrics_cost: "Metrics", chat: "Chat" }};
  const doms = ["code", "pipeline", "work", "argos", "approval_docs", "metrics_cost", "chat"];
  const totalEv = Object.values(o.domain_counts || {{}}).reduce((a, b) => a + Number(b || 0), 0);
  const canaries = o.canaries || [];
  const evs = o.events || [];
  const sse = o.sse_status || {{}};
  return `
  <section class="card"><div class="card-head">
    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
      <h2>${{state.lang === "zh" ? "7 域全事件实时账本" : "7-Domain Omni Event Ledger"}}</h2>
      <span class="pill ${{sse.connected ? "pill-good" : "pill-muted"}}"><i class="live-dot${{sse.connected ? "" : " warn"}}"></i>SSE ${{sse.connected ? "ON" : "OFF"}} · ${{sse.events_received || 0}}</span>
    </div>
    <button class="btn btn-primary btn-sm" id="btn-sync-omni" ${{state.busy ? "disabled" : ""}}>${{tr("syncOmni")}}</button>
  </div><div class="card-body">
    <div class="omni-dom-grid">
      <button type="button" class="dom-chip${{!state.omniDomain ? " active" : ""}}" data-dom=""><small>ALL</small><strong>${{totalEv}}</strong></button>
      ${{doms.map((k) => `<button type="button" class="dom-chip${{state.omniDomain === k ? " active" : ""}}" data-dom="${{k}}"><small>${{labels[k]}}</small><strong>${{(o.domain_counts || {{}})[k] || 0}}</strong></button>`).join("")}}
    </div>
    ${{canaries.length ? `<h3 style="margin:8px 0 6px;font-size:12.5px;color:var(--fg-dim)">${{state.lang === "zh" ? "发版后 5m 金丝雀回测" : "Post-Release 5m Canaries"}}</h3>
    <div class="canary-grid">${{canaries.slice(0, 6).map((c) => `<div class="canary-card ${{esc(c.status)}}"><div style="display:flex;justify-content:space-between;gap:6px"><code style="font-weight:700">${{esc(c.repo)}}</code><span class="pill ${{c.status==="verified_pass"?"pill-good":c.status==="regression_detected"?"pill-bad":"pill-info"}}">${{esc(c.status)}}</span></div><div style="font:500 11.5px var(--mono);color:var(--fg-dim)">${{esc(c.tag_or_sha)}} · after ${{esc(fmtClock(c.check_after))}}</div></div>`).join("")}}</div>` : ""}}
    ${{evs.length ? `<div class="oe-list">${{evs.slice(0, 40).map((ev) => `<div class="oe-item ${{esc(ev.severity)}}">
      <div class="oe-head">
        <span class="pill pill-info">${{esc(labels[ev.domain] || ev.domain)}}</span>
        <span class="pill pill-muted">${{esc(ev.source)}}</span>
        <code>${{esc(fmtClock(ev.created_at))}}</code>
        ${{ev.repo ? `<code>${{esc(ev.repo)}}</code>` : ""}}
        ${{ev.item_id ? `<span class="pill pill-amber">I-${{ev.item_id}}</span>` : ""}}
        ${{ev.ref_sha ? `<code>${{esc(ev.ref_sha)}}</code>` : ""}}
      </div>
      <div class="oe-title">${{esc(ev.title)}}</div>
      ${{ev.summary ? `<div style="font-size:12px;color:var(--fg-dim);overflow-wrap:anywhere">${{highlightTokens(ev.summary)}}</div>` : ""}}
    </div>`).join("")}}</div>` : `<p class="notice">${{state.lang === "zh" ? "点击右上角「同步全事件」采集 54 仓、流水线、事项、Argos 与审批流。" : "Click Sync omni to pull 54 repos, pipelines, items, Argos, and approvals."}}</p>`}}
  </div></section>`;
}}

function renderMatrix(d) {{
  const o = state.omni || {{ repo_matrix: [] }};
  const all = o.repo_matrix || [];
  const filtered = all.filter((r) => {{
    if (state.repoFilter === "warn") return r.health_score < 95;
    if (state.repoFilter === "github") return String(r.remote_host).includes("github");
    if (state.repoFilter === "acahti") return String(r.remote_host).includes("acahti");
    return true;
  }});
  const rulesMeta = [["ci", "CI"], ["docker", "DK"], ["alembic", "AL"], ["i18n", "I1"], ["skew", "SK"], ["drift", "DR"], ["branch", "BR"]];
  const avg = all.length ? Math.round(all.reduce((a, b) => a + (b.health_score || 0), 0) / all.length) : 0;
  const tasksByTarget = {{}};
  for (const t of (d.tasks || [])) {{
    if (!tasksByTarget[t.target] && t.runner_status !== "archived") tasksByTarget[t.target] = t;
  }}
  return `<div class="kpis">
    <div class="kpi"><span>Repositories</span><strong>${{all.length}}</strong></div>
    <div class="kpi"><span>Avg Health Score</span><strong>${{avg}}</strong></div>
    <div class="kpi is-amber"><span>Needs Attention</span><strong>${{all.filter((r) => r.health_score < 95).length}}</strong></div>
    <div class="kpi"><span>Tagged Releases</span><strong>${{all.filter((r) => r.latest_tag).length}}</strong></div>
  </div>
  <section class="card"><div class="card-head">
    <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
      <h2>${{state.lang === "zh" ? "仓群 7 规则健康热力矩阵" : "Fleet 7-Rule Policy Heatmap"}}</h2>
      ${{[["all", "ALL"], ["warn", "<95"], ["github", "GitHub"], ["acahti", "Acahti"]].map(([k, lbl]) => `<button class="btn btn-sm${{state.repoFilter===k?" btn-primary":""}}" data-rfilter="${{k}}">${{lbl}}</button>`).join("")}}
    </div>
    <button class="btn btn-primary btn-sm" id="btn-sync-omni" ${{state.busy ? "disabled" : ""}}>${{tr("syncOmni")}}</button>
  </div><div class="card-body">
    ${{filtered.length ? `<div class="repo-grid">${{filtered.map((r) => {{
      const sc = Number(r.health_score || 0);
      const scls = sc >= 90 ? "good" : sc >= 75 ? "mid" : "low";
      const rules = r.policy?.rules || {{}};
      const linked = tasksByTarget[r.repo];
      return `<div class="repo-card" ${{linked ? `data-task="${{linked.id}}"` : ""}}>
        <div class="repo-top"><span class="repo-name" title="${{esc(r.repo)}}">${{esc(r.repo)}}</span><span class="score-badge ${{scls}}">${{sc}}</span></div>
        <div style="display:flex;flex-wrap:wrap;gap:5px;font-size:11px">
          <span class="pill pill-muted">${{esc(String(r.remote_host).includes("github") ? "GitHub" : String(r.remote_host).includes("acahti") ? "Acahti" : "Local")}}</span>
          <span class="pill pill-info">${{r.commits_7d || 0}}c/7d</span>
          ${{r.latest_tag ? `<span class="pill pill-good">${{esc(r.latest_tag)}}</span>` : ""}}
        </div>
        <div class="rule-dots">${{rulesMeta.map(([k, code]) => {{
          const st = rules[k] || "na";
          return `<i class="rdot ${{st}}" title="${{k}}: ${{st}}">${{code}}</i>`;
        }}).join("")}}</div>
        <div style="font:500 11px var(--mono);color:var(--fg-dim);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${{esc(r.head_sha)}} · ${{esc(r.head_subject || r.branch)}}</div>
      </div>`;
    }}).join("")}}</div>` : `<p class="notice">${{state.lang === "zh" ? "点击右上角「同步全事件」生成 54 仓健康热力矩阵。" : "Click Sync omni to scan workspace repositories."}}</p>`}}
  </div></section>`;
}}

function renderRunner(d) {{
  const r = d.runner;
  const scheds = d.schedules || [];
  const o = state.omni || {{ settings: {{}}, quota_usage: d.omni_summary?.quota || {{}} }};
  const os = o.settings || {{}};
  const q = o.quota_usage || {{}};
  return `
  <section class="card"><div class="card-head"><h2>${{state.lang === "zh" ? "Omni-Watch 四道防风暴门禁配额" : "Omni-Watch 4-Valve PR Governor"}}</h2>
    <span class="pill ${{os.auto_dispatch_l2 ? "pill-good" : "pill-amber"}}">${{os.auto_dispatch_l2 ? "AUTO L2 ON" : "MANUAL L2"}}</span>
  </div><div class="card-body">
    <div class="gov-grid">
      <div class="kpi"><span>Daily Auto PR Budget</span><strong>${{q.dispatched_today || 0}} / ${{q.daily_dispatch_budget ?? 3}}</strong></div>
      <div class="kpi"><span>Active Worktree Slots</span><strong>${{q.active_sessions || 0}} / ${{q.max_concurrent || 3}}</strong></div>
      <div class="kpi"><span>Per-Repo Open PR Cap</span><strong>≤ ${{q.per_repo_open_pr_cap || 1}}</strong></div>
      <div class="kpi"><span>Dismiss Cooldown</span><strong>${{q.dismiss_cooldown_days || 14}}d</strong></div>
    </div>
    <form id="omni-form" class="form-grid">
      <div class="chk-row"><input type="checkbox" name="sse_enabled" ${{os.sse_enabled !== false ? "checked" : ""}} /><span>Acahti SSE 实时事件流（<code>/api/events</code>）</span></div>
      <div class="chk-row"><input type="checkbox" name="auto_heal_l1" ${{os.auto_heal_l1 !== false ? "checked" : ""}} /><span>L1 抖动流水线自动重跑 1 次</span></div>
      <div class="chk-row"><input type="checkbox" name="auto_dispatch_l2" ${{os.auto_dispatch_l2 ? "checked" : ""}} /><span>L2 限流自动派发 GitOps PR 会话</span></div>
      <div class="field"><label>Auto-PR Allowlist Repos (comma or *)</label><input name="allowlist_repos" value="${{esc((os.allowlist_repos || []).join(","))}}" placeholder="mothowl,my-service" /></div>
      <div class="field"><label>Per-Repo PR Cap</label><input name="per_repo_open_pr_cap" type="number" min="1" max="5" value="${{q.per_repo_open_pr_cap || 1}}" /></div>
      <div class="field"><label>Daily Dispatch Budget</label><input name="daily_dispatch_budget" type="number" min="0" max="50" value="${{q.daily_dispatch_budget ?? 3}}" /></div>
      <div class="field"><label>Dismiss Cooldown (days)</label><input name="dismiss_cooldown_days" type="number" min="1" max="90" value="${{q.dismiss_cooldown_days || 14}}" /></div>
      <div class="field" style="justify-content:flex-end"><button type="submit" class="btn btn-primary">${{tr("save")}}</button></div>
    </form>
  </div></section>
  <section class="card"><div class="card-head"><h2>Benchyard-CN Execution Runner (/api/mcp)</h2>
    <div style="display:flex;gap:8px;align-items:center"><span class="pill ${{r.active_backend !== "unconfigured" ? "pill-good" : "pill-amber"}}">${{esc(r.active_backend)}}</span><button class="btn btn-sm" id="btn-test-runner">${{tr("test")}}</button></div>
  </div><div class="card-body">
    <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px">
      <span class="pill ${{r.acahti_runner?.enabled ? "pill-good" : "pill-muted"}}">Acahti Bridge: ${{esc(r.acahti_runner?.enabled ? ("@" + r.acahti_runner.delegate_login) : "off")}}</span>
      <span class="pill ${{r.has_benchyard_token ? "pill-good" : "pill-amber"}}">Direct Token: ${{r.has_benchyard_token ? "configured (0600)" : "unset (" + r.benchyard_token_env + ")"}}</span>
    </div>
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
  <section class="card"><div class="card-head"><h2>Benchyard-CN Cron Schedules</h2><span class="pill pill-info">${{scheds.length}} active</span></div><div class="card-body">
    ${{scheds.length ? `<div class="sched-grid">${{scheds.map((s) => `<div class="sched-card"><div style="display:flex;justify-content:space-between;align-items:center;gap:6px"><strong style="font-size:13.5px">${{esc(s.name)}}</strong><span class="pill ${{s.enabled?"pill-good":"pill-muted"}}">${{s.enabled?"ON":"OFF"}}</span></div><div style="display:flex;flex-wrap:wrap;gap:6px"><span class="pill pill-info">${{esc(s.cron)}}</span><span class="pill pill-muted">${{esc(s.agent || "auto")}}</span></div><button class="btn btn-sm" data-sched="${{esc(s.id)}}">Run now</button></div>`).join("")}}</div>` : `<p class="notice">${{esc(d.schedule_error || "Configure direct MOTHOWL_RUNNER_TOKEN to list & trigger benchyard-cn schedules here.")}}</p>`}}
  </div></section>`;
}}

function renderEvidenceVisual(t) {{
  const ev = t.evidence || {{}};
  const tiles = [];
  let sig = "";
  if (ev.case) {{
    const m = ev.case.metrics || {{}};
    if (m.status_code != null) tiles.push(["HTTP", String(m.status_code)]);
    if (m.latency_s != null) tiles.push(["Latency", m.latency_s + "s"]);
    if (m.tls_days_remaining != null) tiles.push(["TLS Left", m.tls_days_remaining + "d"]);
    if (ev.case.group) tiles.push(["Group", ev.case.group]);
    if (ev.case.error) sig = ev.case.error;
  }} else if (ev.cluster) {{
    const cl = ev.cluster;
    if (cl.fingerprint) tiles.push(["Fingerprint", cl.fingerprint]);
    if (cl.level) tiles.push(["Level", String(cl.level).toUpperCase()]);
    if (cl.app) tiles.push(["App", cl.app]);
    if (cl.count != null) tiles.push(["Window Hits", "×" + cl.count]);
    if (cl.signature) sig = cl.signature;
  }} else if (ev.recommendation) {{
    const rec = ev.recommendation;
    if (rec.category) tiles.push(["Category", rec.category]);
    if (rec.priority) tiles.push(["Priority", rec.priority]);
    if (rec.level) tiles.push(["Guard Tier", rec.level]);
    if (rec.detail) sig = rec.detail;
  }}
  if (!tiles.length) {{
    tiles.push(["Stage", t.stage], ["Target", t.target], ["Hits", "×" + t.hit_count]);
  }}
  return `<div style="display:grid;gap:8px">
    <div class="ev-grid">${{tiles.slice(0, 6).map(([k, v]) => `<div class="ev-tile"><small>${{esc(k)}}</small><strong title="${{esc(v)}}">${{esc(v)}}</strong></div>`).join("")}}</div>
    ${{sig ? `<div class="sig-card">${{highlightTokens(sig)}}</div>` : ""}}
  </div>`;
}}

function renderChangesVisual(changes) {{
  if (!changes.length) return "";
  return `<div><h3 style="margin:0 0 6px;font-size:13px">Worktree Changes (sessions_changes)</h3><div class="diff-list">${{changes.map((c) => {{
    if (typeof c === "string") return `<div class="diff-row"><code>${{esc(c)}}</code><span class="pill pill-muted">modified</span></div>`;
    const p = c.path || c.file || c.name || "file";
    const add = Number(c.added ?? c.additions ?? 0);
    const del = Number(c.removed ?? c.deletions ?? 0);
    const sum = Math.max(1, add + del);
    return `<div class="diff-row"><code style="overflow:hidden;text-overflow:ellipsis">${{esc(p)}}</code><span style="font:700 11.5px var(--mono);white-space:nowrap"><span style="color:var(--good)">+${{add}}</span> <span style="color:var(--bad)">-${{del}}</span></span><div class="diff-bar"><i class="add" style="width:${{Math.round((add/sum)*100)}}%"></i><i class="del" style="width:${{Math.round((del/sum)*100)}}%"></i></div></div>`;
  }}).join("")}}</div></div>`;
}}

function renderDrawer() {{
  const t = state.selectedTask;
  if (!t) return "";
  const msgs = t.messages || [];
  const changes = t.changes || [];
  const runner = state.data?.runner || {{}};
  const byLink = (runner.benchyard_url && t.session_id) ? `${{runner.benchyard_url}}/` : "";
  const acLink = (runner.acahti_url && t.acahti_item_id) ? `${{runner.acahti_url}}/items?item=${{t.acahti_item_id}}` : "";
  const isDone = ["done", "archived"].includes(t.runner_status);
  const res = t.resolution || {{}};
  const ls = t.loop_stage || (isDone ? "verified" : "detected");
  const isFixing = ls === "fixing";
  const isVerifying = ls === "verifying";
  const hasSession = Boolean(t.session_id || t.acahti_item_id);
  const isHygiene = ["policy-bundle","dockerfile-base","frontend-i18n","log-volume","tls","dependency-skew","branch-hygiene"].includes(t.category) && t.priority !== "P1";
  const tierLabel = isHygiene ? "Cursor Free Pool" : "Reasoning + Codex Review";
  const proofCard = res.verified_by
    ? `<div class="proof-box"><div class="proof-top"><strong>${{tr("proofTitle")}}</strong><span class="pill pill-good">${{esc(proofLabel(res.verified_by))}}</span></div><div style="display:flex;flex-wrap:wrap;gap:8px;font:600 11.5px var(--mono)">${{res.mttr_s != null ? `<span>MTTR: ${{esc(fmtDur(res.mttr_s))}}</span>` : ""}}${{res.auto_closed ? `<span class="pill pill-good">AUTO-CLOSED</span>` : ""}}${{res.resolved_at ? `<span>${{esc(res.resolved_at.replace("T"," ").slice(0,19))}}</span>` : ""}}</div>${{res.summary ? `<div style="font-size:12.5px">${{esc(res.summary)}}</div>` : ""}}</div>`
    : (res.healing_at ? `<div class="proof-box is-healing"><div class="proof-top"><strong>${{tr("healingTitle")}}</strong><span class="pill pill-info">${{esc(proofLabel(res.action) || "healing")}}</span></div><div style="font-size:12.5px">${{esc(res.summary || "")}}</div></div>` : "");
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
        <div class="stepper">
          <div class="step done"><span>①</span><strong>${{state.lang === "zh" ? "已捕获" : "Detected"}}</strong></div>
          <div class="step ${{isDone || isVerifying ? "done" : isFixing ? "active" : ""}}"><span>②</span><strong>${{state.lang === "zh" ? "自动修复/自愈" : "Remediating"}}</strong></div>
          <div class="step ${{isDone ? "done" : isVerifying ? "active" : ""}}"><span>③</span><strong>${{state.lang === "zh" ? "待复验" : "Verifying"}}</strong></div>
          <div class="step ${{isDone ? "done" : ""}}"><span>④</span><strong>${{state.lang === "zh" ? "已复验闭环" : "Verified"}}</strong></div>
        </div>
        ${{proofCard}}
        <div class="runner-strip">
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;font-size:12px">
            <strong>Benchyard Runner</strong>
            ${{t.runner_backend ? `<span class="pill pill-info">${{esc(t.runner_backend)}}</span>` : ""}}
            ${{acLink ? `<a href="${{esc(acLink)}}" target="_blank" rel="noopener">Acahti I-${{t.acahti_item_id}} ↗</a>` : ""}}
            ${{byLink ? `<a href="${{esc(byLink)}}" target="_blank" rel="noopener">Benchyard ↗</a>` : ""}}
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            ${{!hasSession ? `<button class="btn btn-sm btn-primary" data-dispatch="${{t.id}}">${{tr("dispatch")}}</button>` : ""}}
            ${{!isDone ? `<button class="btn btn-sm" data-status="${{t.id}}:done">${{tr("done")}}</button>` : ""}}
            ${{!isDone ? `<button class="btn btn-sm" data-mute="${{t.id}}">${{tr("mute14")}}</button>` : ""}}
          </div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap"><span class="pill pill-info">Tier: ${{tierLabel}}</span></div>
        ${{t.last_error ? `<div class="sig-card">${{esc(t.last_error)}}</div>` : ""}}
        <div><h3 style="margin:0 0 6px;font-size:13px">Evidence Snapshot</h3>${{renderEvidenceVisual(t)}}</div>
        ${{renderChangesVisual(changes)}}
        ${{msgs.length ? `<div><h3 style="margin:0 0 6px;font-size:13px">Execution Transcript</h3><div class="msg-list">${{msgs.map((m) => `<div class="msg role-${{esc(m.role)}}"><div class="msg-meta"><span>${{esc(m.role)}}</span><span>${{esc(m.at || "")}}</span></div><div style="white-space:pre-wrap;overflow-wrap:anywhere">${{highlightTokens(m.text)}}</div></div>`).join("")}}</div></div>` : ""}}
        <div>
          <h3 style="margin:0 0 6px;font-size:13px">Follow-up / Steer Session</h3>
          <textarea id="wake-prompt" rows="2" style="width:100%" placeholder="输入纠偏或续跑指令（自动 steer 至原 Benchyard 会话）"></textarea>
          <div style="margin-top:6px"><button class="btn btn-sm btn-primary" data-wake="${{t.id}}">${{tr("wake")}}</button></div>
        </div>
      </div>
    </aside>
  </div>`;
}}

function render() {{
  const root = document.getElementById("app");
  if (state.needLogin) {{
    const ssoBtn = state.ssoEnabled
      ? `<a class="btn btn-primary" href="/api/auth/sso/acahti/start" style="display:flex;justify-content:center;align-items:center;text-decoration:none;width:100%;margin-bottom:12px">Sign in with ${{esc(state.ssoProvider)}}</a>`
      : "";
    const divider = state.ssoEnabled
      ? `<div style="text-align:center;color:var(--fg-dim);font-size:11.5px;margin:8px 0">or bearer token</div>`
      : "";
    const hint = state.ssoEnabled
      ? `Sign in with ${{esc(state.ssoProvider)}} (admin access required).`
      : "Enter dashboard bearer token to continue.";
    root.innerHTML = `<div class="login-box"><h2 style="margin-top:0;display:flex;align-items:center;gap:8px"><img src="/logo.svg" alt="" width="24" height="24" />Mothowl <code>/motou/</code></h2><p style="color:var(--fg-dim)">${{hint}}</p>${{ssoBtn}}${{divider}}<form id="login-form"><input name="token" type="password" style="width:100%;margin-bottom:10px;padding:8px;border-radius:8px;border:1px solid var(--border);background:var(--card);color:var(--fg)" placeholder="token" /><button type="submit" class="btn ${{state.ssoEnabled ? "" : "btn-primary"}}" style="width:100%">Sign in with token</button></form></div>${{state.toast ? `<div class="toast">${{esc(state.toast)}}</div>` : ""}}`;
    document.getElementById("login-form")?.addEventListener("submit", loginSubmit);
    return;
  }}
  const d = state.data;
  const p = d?.pipeline || {{}};
  const evTotal = Object.values(d?.omni_summary?.domain_counts || {{}}).reduce((a, b) => a + Number(b || 0), 0);
  const views = [
    ["overview", tr("nav_overview"), ""],
    ["events", tr("nav_events"), evTotal || ""],
    ["matrix", tr("nav_matrix"), d?.omni_summary?.repo_count || ""],
    ["probes", tr("nav_probes"), d?.latest_inspection ? d.latest_inspection.pass_count + d.latest_inspection.fail_count : ""],
    ["logs", tr("nav_logs"), d?.latest_inspection ? d.latest_inspection.unexpected_clusters : ""],
    ["ops", tr("nav_ops"), p.open_tasks ? p.open_tasks : ""],
    ["optimize", tr("nav_optimize"), d?.latest_optimization ? d.latest_optimization.recommendations.length : ""],
    ["runner", tr("nav_runner"), d?.schedules?.length || ""],
  ];
  let content = `<p class="notice">Connecting to Mothowl live heartbeat…</p>`;
  if (d) {{
    if (state.view === "overview") content = renderOverview(d);
    else if (state.view === "events") content = renderEvents(d);
    else if (state.view === "matrix") content = renderMatrix(d);
    else if (state.view === "probes") content = renderProbes(d);
    else if (state.view === "logs") content = renderLogs(d);
    else if (state.view === "ops") content = renderOps(d);
    else if (state.view === "optimize") content = renderOptimize(d);
    else if (state.view === "runner") content = renderRunner(d);
  }}
  const rState = d?.runner?.active_backend || "loading";
  const sseOn = Boolean(state.hb?.sse_connected);
  const scanning = Boolean(state.hb?.busy_op || (state.hb?.live_phase && state.hb.live_phase !== "idle"));
  root.innerHTML = `
  <header class="top">
    <div class="top-left">
      <span class="brand"><img src="/logo.svg" alt="Mothowl" />Mothowl</span>
      <span class="pill pill-amber hide-sm">/motou/</span>
      <span class="pill ${{scanning ? "pill-info" : "pill-good"}}"><i class="live-dot${{scanning ? " scanning" : ""}}"></i>${{scanning ? "SCAN" : "LIVE"}}</span>
      <span class="pill ${{sseOn ? "pill-good" : "pill-muted"}} hide-sm">SSE ${{sseOn ? "ON" : "OFF"}}</span>
      <span class="pill pill-muted hide-sm">v${{VERSION}}</span>
      <span class="pill ${{rState!=="unconfigured"?"pill-good":"pill-amber"}} hide-sm">${{esc(rState)}}</span>
    </div>
    <div class="top-right">
      <button class="btn btn-primary btn-sm" id="btn-inspect" ${{state.busy?"disabled":""}}>${{state.busy ? tr("running") : tr("runInspect")}}</button>
      <button class="btn btn-sm hide-sm" id="btn-optimize" ${{state.busy?"disabled":""}}>${{tr("runOptimize")}}</button>
      <button class="btn btn-sm" id="btn-lang">${{state.lang==="zh"?"EN":"中文"}}</button>
      <button class="btn btn-sm" id="btn-theme">${{state.theme==="dark"?"☀":"☾"}}</button>
      ${{state.user?.login ? `<span class="pill pill-muted hide-sm">${{esc(state.user.login)}}</span><button class="btn btn-sm hide-sm" id="btn-logout">${{state.lang==="zh"?"退出":"Logout"}}</button>` : ""}}
    </div>
  </header>
  <div class="shell">
    <nav class="side">
      <div class="side-lbl">Lifecycle</div>
      ${{views.map(([k, lbl, cnt]) => `<button class="nav-btn${{state.view===k?" active":""}}" data-view="${{k}}"><span>${{lbl}}</span>${{cnt!==""?`<span class="nav-cnt">${{cnt}}</span>`:""}}</button>`).join("")}}
      <div class="side-lbl">API</div>
      <a class="nav-btn" href="/openapi.json" target="_blank" rel="noopener"><span>OpenAPI 3.1 ↗</span></a>
      <a class="nav-btn" href="/api/heartbeat" target="_blank" rel="noopener"><span>Heartbeat JSON ↗</span></a>
    </nav>
    <main class="main">${{d ? renderHeartbeatBanner(d) : ""}}${{content}}</main>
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
  document.getElementById("btn-logout")?.addEventListener("click", logoutNow);
  root.querySelectorAll("[data-view]").forEach((el) => el.addEventListener("click", () => {{
    state.view = el.dataset.view;
    if (["events", "matrix", "runner"].includes(state.view)) loadOmni(state.omniDomain);
    else render();
  }}));
  root.querySelectorAll("[data-go]").forEach((el) => el.addEventListener("click", () => {{ state.view = el.dataset.go; render(); }}));
  root.querySelectorAll("[data-dom]").forEach((el) => el.addEventListener("click", () => loadOmni(el.dataset.dom)));
  root.querySelectorAll("[data-rfilter]").forEach((el) => el.addEventListener("click", () => {{ state.repoFilter = el.dataset.rfilter; render(); }}));
  root.querySelectorAll("[data-mute]").forEach((el) => el.addEventListener("click", () => muteTask(Number(el.dataset.mute))));
  document.getElementById("btn-sync-omni")?.addEventListener("click", syncOmniNow);
  document.getElementById("omni-form")?.addEventListener("submit", saveOmniSettings);
  root.querySelectorAll("[data-slot]").forEach((el) => el.addEventListener("click", () => {{ state.selectedSlot = Number(el.dataset.slot); render(); }}));
  root.querySelectorAll("[data-task]").forEach((el) => el.addEventListener("click", () => openTask(Number(el.dataset.task))));
  root.querySelectorAll("[data-filter]").forEach((el) => el.addEventListener("click", () => {{ state.filterStatus = el.dataset.filter; render(); }}));
  root.querySelectorAll("[data-tfilter]").forEach((el) => el.addEventListener("click", () => {{ state.taskFilter = el.dataset.tfilter; render(); }}));
  root.querySelectorAll("[data-typefilter]").forEach((el) => el.addEventListener("click", () => {{
    const next = el.dataset.typefilter;
    state.typeFilter = (!next || state.typeFilter === next) ? "" : next;
    render();
  }}));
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

async function bootstrap() {{
  const auth = await fetchAuthStatus();
  if (auth && auth.require_auth && !auth.authenticated) {{
    state.needLogin = true;
    render();
    return;
  }}
  await loadOverview();
}}

bootstrap();
setInterval(() => {{ patchLiveClocks(); }}, 1000);
setInterval(() => {{ pollHeartbeat(); }}, 4000);
setInterval(() => {{ if (!state.needLogin && !state.busy) loadOverview(); }}, 30000);
</script>
</body>
</html>
"""
