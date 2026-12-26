import { dashboardDemoPage } from "./dashboard-demo.mjs";
import {
  autonomyMatrixPreview,
  dualTrackConsolePreview,
  fingerprintPipelinePreview,
  optimizationPreview,
} from "./previews.mjs";

export const site = "https://mothowl.com";
export const repoUrl = "https://github.com/lpythu/mothowl";

export const esc = (s) =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

export const locales = {
  en: { prefix: "", html: "en", short: "EN" },
  zh: { prefix: "/zh", html: "zh-CN", short: "中文" },
};

export const localize = (path, lang) => `${locales[lang].prefix}${path}`;

const markImg = (cls = "mark", size = 32) =>
  `<img class="${cls}" src="/logo.svg" alt="Mothowl logo: geometric owl catching a golden moth" width="${size}" height="${size}" />`;

const ui = {
  en: {
    siteTitle: "Mothowl (/motou/) · Autonomous inspection, log intelligence & fleet optimization",
    siteDesc:
      "Silent night-watch automation for your software fleet. 0-token HTTP/TLS probes, white-box SHA-256 log fingerprinting, and L0–L3 autonomy guardrails.",
    navDocs: "Docs",
    navDashboard: "Dashboard",
    navLogs: "Log intelligence",
    navAutonomy: "Autonomy",
    navSkill: "Skill",
    readDocs: "Read docs",
    menu: "Menu",
    skip: "Skip to content",
    heroEyebrow: "pronounced /motou/ · 捕蛾枭 · zero runtime deps · Apache-2.0",
    heroTitle: "Silent night-watch automation for your entire software fleet.",
    heroLead:
      "Active HTTP/TLS probes and white-box log fingerprinting run deterministically at zero LLM tokens. Coding agents awaken only when a novel moth appears — guarded by fail-closed L0–L3 autonomy tiers.",
    ctaDocs: "Read Documentation",
    ctaDashboard: "Dashboard Demo",
    ctaSkill: "Install skill.md",
    ctaRepo: "GitHub",
    pills: [
      "0-token HTTP/TLS sensing",
      "Push-down SQL log aggregation",
      "SHA-256 secret-redacted fingerprints",
      "Fail-closed L0–L3 autonomy guard",
      "Pure Python 3.12+ stdlib",
    ],
    pillarsTitle: "Deterministic sensing first, LLM judgment second",
    pillarsLead:
      "Separate high-frequency observation from agent reasoning so every alert is reproducible and every production mutation stays human-approved.",
    pillars: [
      [
        "Track A · Active probes & TLS",
        "Concurrent HTTP status, latency budget, JSON/body assertions, and direct TLS expiration checks catch outages before customers report them.",
        "/docs/architecture/",
      ],
      [
        "Track B · White-box log intelligence",
        "Server-side SQL aggregation redacts secrets, folds volatile fields into SHA-256 fingerprints, and locks known noise baselines to ticket expiry dates.",
        "/docs/log-intelligence/",
      ],
      [
        "Guarded L0–L3 autonomy",
        "Read-only diagnostics and safe allowlisted retries run unattended. Code fixes open isolated GitOps PRs. Raw prod SQL writes stay permanently blocked.",
        "/docs/autonomy/",
      ],
    ],
    showcases: [
      {
        eyebrow: "Log intelligence · White-box pipeline",
        title: "Collapse noisy log storms into redacted SHA-256 fingerprints",
        desc: "Secrets are stripped before anything hits disk or prompts. Dynamic UUIDs, IPs, and timings collapse into stable fingerprint IDs, while muted noise rules require an owner ticket and hard expiry date.",
        href: "/docs/log-intelligence/",
        link: "Explore log intelligence →",
        kind: "fingerprint",
      },
      {
        eyebrow: "Autonomy guard · Fail-closed tiers",
        title: "Every mutation passes an explicit L0–L3 policy gate",
        desc: "Check mothowl guard --action <name> before acting. L0 observation and allowlisted L1 recovery stay silent; L2 changes open isolated worktree PRs; L3 production releases require human sign-off.",
        href: "/docs/autonomy/",
        link: "Explore autonomy guard →",
        kind: "autonomy",
      },
      {
        eyebrow: "Continuous optimization · Multi-repo",
        title: "Catch expiring certs, log-cost spikes, and upstream drift early",
        desc: "Combine runtime probe signals with repository-wide CI/CD coverage, worktree hygiene, and upstream commit-lag audits into one ranked optimization queue.",
        href: "/docs/optimization/",
        link: "Explore optimization →",
        kind: "optimization",
      },
    ],
    originTitle: "Why Mothowl (/motou/)?",
    originBody:
      "In 1947, the first recorded computer bug was a literal moth trapped inside a relay. An owl patrols silently through the dark using night vision (active probes) and acoustic hunting (white-box log fingerprinting), catching lurking moths before dawn breaks.",
    quickTitle: "Zero-dependency quick start",
    quickSub: "Pure Python 3.12+ standard library. Install once and point at your private fleet manifest.",
    copy: "Copy",
    docsSectionTitle: "Explore the documentation",
    docsSectionLead: "Step into the documentation portal for architecture diagrams, CLI schemas, manifest specs, and agent skills.",
    onThisPage: "On this page",
    markdownTwin: "Markdown",
    forAgents: "For agents",
    groups: { guide: "Guide", reference: "Reference" },
    footerTag: "Silent night-watch inspection, white-box log intelligence, L0–L3 ops guardrails, and fleet optimization.",
    footerDocs: "Documentation",
    footerAgents: "For agents",
    footerProject: "Project",
    footerRights: "Mothowl (/motou/) · Apache-2.0.",
    notFound: "Page not found",
    notFoundLead: "This URL does not exist on mothowl.com.",
    home: "Back to home",
  },
  zh: {
    siteTitle: "Mothowl（/motou/ · 捕蛾枭）· 自动化巡检、白盒日志智能与全域持续优化",
    siteDesc: "面向全域系统的静默夜巡引擎。0 Token 主动 HTTP/TLS 探针、白盒 SHA-256 日志指纹聚类与 L0–L3 自治门禁。",
    navDocs: "文档",
    navDashboard: "控制台",
    navLogs: "日志智能",
    navAutonomy: "自治门禁",
    navSkill: "Skill",
    readDocs: "阅读文档",
    menu: "菜单",
    skip: "跳到正文",
    heroEyebrow: "读音 /motou/ · 捕蛾枭 · 零运行时依赖 · Apache-2.0",
    heroTitle: "面向全域软件系统的静默夜巡引擎。",
    heroLead: "主动 HTTP/TLS 探针与白盒日志指纹聚合全程 0 Token 确定性执行。仅在捕获新异常时唤醒编码 Agent，所有写操作均受 L0–L3 自治门禁严格约束。",
    ctaDocs: "阅读产品文档",
    ctaDashboard: "预览全流程控制台",
    ctaSkill: "安装 skill.md",
    ctaRepo: "GitHub",
    pills: [
      "0 Token HTTP/TLS 感知",
      "服务端 SQL 日志下推聚合",
      "SHA-256 脱敏错误指纹",
      "L0–L3 失败关闭自治门禁",
      "纯 Python 3.12+ 标准库",
    ],
    pillarsTitle: "确定性观测先行，大模型推理在后",
    pillarsLead: "将高频观测与 Agent 推理彻底分层：每次告警都可复现，每次生产变更都留给人工拍板。",
    pillars: [
      [
        "A 轨 · 主动探针与 TLS",
        "并发校验 HTTP 状态码、延迟预算、JSON/正文断言与 TLS 证书剩余有效期，在用户察觉前拦截故障与过期风险。",
        "/docs/architecture/",
      ],
      [
        "B 轨 · 白盒日志智能",
        "下推 SQL 服务端聚合统计，自动脱敏凭据并折叠动态字段为 SHA-256 指纹；噪音白名单强制绑定工单与到期日期。",
        "/docs/log-intelligence/",
      ],
      [
        "L0–L3 分级自治门禁",
        "只读诊断与幂等白名单自愈无人值守；修复补丁走隔离 GitOps PR；直写生产库与手动 SSH 部署永久阻断。",
        "/docs/autonomy/",
      ],
    ],
    showcases: [
      {
        eyebrow: "日志智能 · 白盒流水线",
        title: "将嘈杂日志风暴折叠为脱敏 SHA-256 指纹",
        desc: "凭据在落盘与进入模型前即被剥离；动态 UUID、IP 与耗时自动归一化为稳定指纹 ID，任何已忽略噪音必须绑定负责人与过期日。",
        href: "/docs/log-intelligence/",
        link: "了解日志智能 →",
        kind: "fingerprint",
      },
      {
        eyebrow: "自治门禁 · 失败关闭分级",
        title: "每次变更都须通过显式 L0–L3 策略门禁",
        desc: "执行前调用 mothowl guard --action <name>。L0 观测与白名单 L1 自愈静默运行，L2 变更开隔离 worktree PR，L3 生产发版强制人工审批。",
        href: "/docs/autonomy/",
        link: "了解自治门禁 →",
        kind: "autonomy",
      },
      {
        eyebrow: "持续优化 · 多仓治理",
        title: "提前捕获证书临期、日志成本飙升与上游漂移",
        desc: "打通运行时探针指标与跨仓 CI/CD 覆盖率、worktree 卫生度与上游落后提交检查，输出按优先级排序的优化建议清单。",
        href: "/docs/optimization/",
        link: "了解持续优化 →",
        kind: "optimization",
      },
    ],
    originTitle: "为什么叫 Mothowl（读音 /motou/ · 捕蛾枭）？",
    originBody:
      "1947 年人类记录的第一个计算机 Bug，就是卡在继电器里的一只飞蛾（Moth）。猫头鹰（Owl）在黑夜中靠夜视（主动探针）与听声辨位（白盒日志指纹）无声巡航，在黎明前将潜伏的飞蛾一一擒获。",
    quickTitle: "零依赖快速开始",
    quickSub: "纯 Python 3.12+ 标准库实现，一次安装即可指向你的私有运行面清单。",
    copy: "复制",
    docsSectionTitle: "进入产品文档",
    docsSectionLead: "点击下方任一指南进入独立文档站，查阅架构图、CLI 参数、清单规范与 Agent 技能说明。",
    onThisPage: "本页目录",
    markdownTwin: "Markdown 原文",
    forAgents: "供 Agent 读取",
    groups: { guide: "使用指南", reference: "参考规范" },
    footerTag: "面向全域系统的静默夜巡、白盒日志指纹聚类、L0–L3 运维门禁与持续优化引擎。",
    footerDocs: "产品文档",
    footerAgents: "供 Agent 读取",
    footerProject: "项目",
    footerRights: "Mothowl（读音 /motou/ · 捕蛾枭）· Apache-2.0。",
    notFound: "页面不存在",
    notFoundLead: "当前地址未在 mothowl.com 上找到。",
    home: "返回首页",
  },
};

function footer(lang) {
  const t = ui[lang];
  const l = (p) => localize(p, lang);
  return `<footer class="bottom">
  <div class="footer-grid">
    <div>
      <a href="${l("/")}" class="brand">${markImg("mark", 26)}<span>Mothowl</span><span class="phonetic-pill">/motou/</span></a>
      <p>${esc(t.footerTag)}</p>
    </div>
    <nav aria-label="${esc(t.footerDocs)}"><h2>${esc(t.footerDocs)}</h2><ul>
      <li><a href="${l("/docs/")}">${esc(t.navDocs)}</a></li>
      <li><a href="${l("/docs/architecture/")}">${lang === "zh" ? "架构" : "Architecture"}</a></li>
      <li><a href="${l("/docs/log-intelligence/")}">${esc(t.navLogs)}</a></li>
      <li><a href="${l("/docs/autonomy/")}">${esc(t.navAutonomy)}</a></li>
      <li><a href="${l("/docs/optimization/")}">${lang === "zh" ? "持续优化" : "Optimization"}</a></li>
      <li><a href="${l("/docs/cli/")}">${lang === "zh" ? "CLI 与清单" : "CLI & manifest"}</a></li>
    </ul></nav>
    <nav aria-label="${esc(t.footerAgents)}"><h2>${esc(t.footerAgents)}</h2><ul>
      <li><a href="${l("/skill.md")}">skill.md</a></li>
      <li><a href="/llms.txt">llms.txt</a></li>
      <li><a href="/llms-full.txt">llms-full.txt</a></li>
    </ul></nav>
    <nav aria-label="${esc(t.footerProject)}"><h2>${esc(t.footerProject)}</h2><ul>
      <li><a href="${repoUrl}">GitHub ↗</a></li>
      <li><a href="${repoUrl}/releases">${lang === "zh" ? "版本发布" : "Releases"} ↗</a></li>
      <li><a href="${repoUrl}/issues">${lang === "zh" ? "问题反馈" : "Issues"} ↗</a></li>
    </ul></nav>
  </div>
  <div class="colophon"><p>${esc(t.footerRights)}</p></div>
</footer>`;
}

function shell({ at, version, lang, path, title, description, body, menu, twin = true }) {
  const t = ui[lang];
  const here = localize(path, lang);
  const fullTitle = path === "/" ? title : `${title} · Mothowl (/motou/)`;
  const switcher = Object.entries(locales)
    .map(
      ([code, l]) =>
        `<a href="${localize(twin ? path : "/", code)}" hreflang="${l.html}" lang="${l.html}"${code === lang ? ' aria-current="true"' : ""}>${l.short}</a>`,
    )
    .join("");
  const alternates = twin
    ? Object.values(locales)
        .map((l) => `<link rel="alternate" hreflang="${l.html}" href="${site}${l.prefix}${path}">`)
        .join("") + `<link rel="alternate" hreflang="x-default" href="${site}${path}">`
    : "";

  const isDashboard = path === "/dashboard/";
  const isDocs = path.startsWith("/docs/") && path !== "/docs/log-intelligence/" && path !== "/docs/autonomy/";
  const isLogs = path === "/docs/log-intelligence/";
  const isAutonomy = path === "/docs/autonomy/";

  return `<!doctype html>
<html lang="${locales[lang].html}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(fullTitle)}</title>
  <meta name="description" content="${esc(description)}" />
  <meta name="color-scheme" content="light dark" />
  <link rel="canonical" href="${site}${here}" />${alternates}
  <meta property="og:url" content="${site}${here}" />
  <meta property="og:title" content="${esc(fullTitle)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:site_name" content="Mothowl (/motou/)" />
  <meta property="og:type" content="website" />
  <meta property="og:image" content="${site}/og.png" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:image" content="${site}/og.png" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="alternate" type="text/plain" title="llms.txt" href="/llms.txt" />
  <link rel="stylesheet" href="${at("styles.css")}" />
  <script src="${at("site.js")}" defer></script>
</head>
<body>
  <a class="skip" href="#main">${esc(t.skip)}</a>
  <header class="top">
    <div class="top-left">
      <a class="brand" href="${localize("/", lang)}">${markImg("mark", 28)}<span>Mothowl</span></a>
      <span class="phonetic-pill" title="Pronunciation">/motou/</span>
      <a class="version" href="${repoUrl}/releases/tag/v${esc(version)}">v${esc(version)}</a>
      <nav class="top-nav" aria-label="Primary">
        <a href="${localize("/dashboard/", lang)}"${isDashboard ? ' aria-current="page"' : ""}>${esc(t.navDashboard)}</a>
        <a href="${localize("/docs/", lang)}"${isDocs ? ' aria-current="page"' : ""}>${esc(t.navDocs)}</a>
        <a href="${localize("/docs/log-intelligence/", lang)}"${isLogs ? ' aria-current="page"' : ""}>${esc(t.navLogs)}</a>
        <a href="${localize("/docs/autonomy/", lang)}"${isAutonomy ? ' aria-current="page"' : ""}>${esc(t.navAutonomy)}</a>
        <a href="${localize("/skill.md", lang)}">${esc(t.navSkill)}</a>
      </nav>
    </div>
    <div class="actions-top">
      <a class="btn btn-primary docs-top" href="${localize("/docs/", lang)}">${esc(t.readDocs)}</a>
      <nav class="lang" aria-label="Language">${switcher}</nav>
      <a class="btn github-top" href="${repoUrl}">GitHub</a>
      ${menu ? `<details class="menu"><summary>${esc(t.menu)}</summary><nav aria-label="${esc(t.menu)}"><ul>${menu}</ul></nav></details>` : ""}
    </div>
  </header>
  ${body}
</body>
</html>`;
}

function sidebarHtml(docs, currentSlug, lang) {
  const t = ui[lang];
  const topDocs = docs.filter((d) => !d.group);
  const guides = docs.filter((d) => d.group === "guide");
  const refs = docs.filter((d) => d.group === "reference");
  const link = (d) =>
    `<li><a href="${localize(d.path, lang)}"${d.slug === currentSlug ? ' aria-current="page"' : ""}>${esc(d.title)}</a></li>`;
  return [
    ...topDocs.map(link),
    `<li><h2>${esc(t.groups.guide)}</h2><ul>${guides.map(link).join("")}</ul></li>`,
    `<li><h2>${esc(t.groups.reference)}</h2><ul>${refs.map(link).join("")}</ul></li>`,
  ].join("");
}

export function homePage({ at, version, lang, docs }) {
  const t = ui[lang];
  const l = (p) => localize(p, lang);
  const sideMenu = sidebarHtml(docs, "", lang);
  const quickCmd = `uv tool install git+https://github.com/lpythu/mothowl.git
mothowl inspect --manifest ~/.config/mothowl/fleet.yaml --dash
mothowl repos --root ~/workspace --json
mothowl optimize --manifest ~/.config/mothowl/fleet.yaml --root ~/workspace`;

  const pillars = t.pillars
    .map(
      ([heading, desc, href]) =>
        `<a class="pillar-card" href="${l(href)}"><h3>${esc(heading)}</h3><p>${esc(desc)}</p></a>`,
    )
    .join("\n");

  const showcases = t.showcases
    .map((s, i) => {
      const media =
        s.kind === "fingerprint"
          ? fingerprintPipelinePreview(lang)
          : s.kind === "autonomy"
            ? autonomyMatrixPreview(lang)
            : optimizationPreview(lang);
      return `<article class="showcase-item${i % 2 === 1 ? " showcase-rev" : ""}">
  <div class="showcase-copy">
    <p class="eyebrow">${esc(s.eyebrow)}</p>
    <h3>${esc(s.title)}</h3>
    <p>${esc(s.desc)}</p>
    <div class="showcase-links"><a class="link-arrow" href="${l(s.href)}">${esc(s.link)}</a></div>
  </div>
  <div class="showcase-media">${media}</div>
</article>`;
    })
    .join("\n");

  const docCards = docs
    .map(
      (d) =>
        `<a class="doc-card" href="${l(d.path)}"><b>${esc(d.title)}</b><span>${esc(d.description)}</span></a>`,
    )
    .join("\n");

  const body = `<main id="main" tabindex="-1" class="frame frame-full">
  <div class="inset">
    <section class="landing-hero">
      <div class="landing-inner">
        <div class="landing-hero-copy">
          <div class="hero-brand-row">
            ${markImg("hero-emblem", 88)}
          </div>
          <p class="eyebrow">${esc(t.heroEyebrow)}</p>
          <h1>${esc(t.heroTitle)}</h1>
          <p class="lead">${esc(t.heroLead)}</p>
          <div class="cta cta-center">
            <a class="btn btn-primary btn-lg" href="${l("/docs/")}">${esc(t.ctaDocs)}</a>
            <a class="btn btn-lg" href="${l("/dashboard/")}">${esc(t.ctaDashboard)}</a>
            <a class="btn btn-lg" href="${l("/skill.md")}">${esc(t.ctaSkill)}</a>
            <a class="btn btn-lg" href="${repoUrl}">${esc(t.ctaRepo)}</a>
          </div>
          <ul class="hero-pills">${t.pills.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
        </div>
        ${dualTrackConsolePreview(lang)}
      </div>
    </section>

    <section class="landing-section landing-section-alt">
      <div class="landing-inner">
        <div class="section-head">
          <h2>${esc(t.pillarsTitle)}</h2>
          <p class="lead">${esc(t.pillarsLead)}</p>
        </div>
        <div class="pillar-grid">${pillars}</div>
      </div>
    </section>

    <section class="landing-section">
      <div class="landing-inner">
        <div class="showcase">${showcases}</div>
      </div>
    </section>

    <section class="landing-section landing-section-alt">
      <div class="landing-inner split-origin">
        <div class="origin-card">
          <p class="eyebrow">/motou/ · 捕蛾枭</p>
          <h2>${esc(t.originTitle)}</h2>
          <p>${esc(t.originBody)}</p>
        </div>
        <div class="quick-card">
          <div class="quick-head">
            <div>
              <h2>${esc(t.quickTitle)}</h2>
              <p>${esc(t.quickSub)}</p>
            </div>
            <button type="button" class="btn" data-copy="${esc(quickCmd)}">${esc(t.copy)}</button>
          </div>
          <pre><code>${esc(quickCmd)}</code></pre>
        </div>
      </div>
    </section>

    <section class="landing-section">
      <div class="landing-inner">
        <div class="section-head">
          <h2>${esc(t.docsSectionTitle)}</h2>
          <p class="lead">${esc(t.docsSectionLead)}</p>
        </div>
        <div class="docs-grid">${docCards}</div>
      </div>
    </section>

    ${footer(lang)}
  </div>
</main>`;

  return shell({
    at,
    version,
    lang,
    path: "/",
    title: t.siteTitle,
    description: t.siteDesc,
    body,
    menu: sideMenu,
  });
}

export function docPage({ at, version, lang, docs, doc, html, headings }) {
  const t = ui[lang];
  const side = sidebarHtml(docs, doc.slug, lang);
  const toc = headings
    .filter((h) => h.depth === 2 || h.depth === 3)
    .map((h) => `<li class="d${h.depth}"><a href="#${esc(h.id)}">${h.html}</a></li>`)
    .join("");
  const crumbs = `<p class="crumbs"><a href="${localize("/", lang)}">Mothowl</a><span aria-hidden="true">/</span><a href="${localize("/docs/", lang)}">${esc(t.navDocs)}</a>${doc.group ? `<span aria-hidden="true">/</span><span>${esc(t.groups[doc.group])}</span>` : ""}</p>`;

  const body = `<main id="main" tabindex="-1" class="frame">
  <nav class="doc-nav" aria-label="${esc(t.navDocs)}"><ul>${side}</ul></nav>
  <div class="inset">
    <div class="page">
      <article class="doc">
        ${crumbs}
        <h1>${esc(doc.title)}</h1>
        <p class="lead">${esc(doc.description)}</p>
        <div class="body">${html}</div>
        <p class="doc-foot">
          <span>${esc(t.forAgents)}: <a href="${localize(`/docs/${doc.slug}.md`, lang)}">${doc.slug}.md</a></span>
          <a href="${localize("/", lang)}">${esc(t.home)}</a>
        </p>
      </article>
      ${toc ? `<nav class="outline" aria-label="${esc(t.onThisPage)}"><h2>${esc(t.onThisPage)}</h2><ul>${toc}</ul></nav>` : ""}
    </div>
    ${footer(lang)}
  </div>
</main>`;

  return shell({
    at,
    version,
    lang,
    path: doc.path,
    title: doc.title,
    description: doc.description,
    body,
    menu: side,
  });
}

export function dashboardPage({ at, version, lang, docs }) {
  const t = ui[lang];
  const sideMenu = sidebarHtml(docs, "", lang);
  const body = `<main id="main" tabindex="-1" class="frame frame-full">
  <div class="inset">
    ${dashboardDemoPage(lang)}
    ${footer(lang)}
  </div>
</main>`;
  return shell({
    at,
    version,
    lang,
    path: "/dashboard/",
    title: lang === "zh" ? "全流程控制台预览" : "Lifecycle Dashboard Preview",
    description: t.siteDesc,
    body,
    menu: sideMenu,
  });
}

export function notFound({ at, version }) {
  const body = `<main id="main" tabindex="-1" class="frame frame-full">
  <div class="inset">
    <section class="landing-hero">
      <div class="landing-hero-copy">
        <h1>${esc(ui.en.notFound)} · ${esc(ui.zh.notFound)}</h1>
        <p class="lead">${esc(ui.en.notFoundLead)}</p>
        <div class="cta cta-center">
          <a class="btn btn-primary btn-lg" href="/">${esc(ui.en.home)}</a>
          <a class="btn btn-lg" href="/docs/">${esc(ui.en.navDocs)}</a>
          <a class="btn btn-lg" href="/zh/">${esc(ui.zh.home)}</a>
        </div>
      </div>
    </section>
  </div>
</main>`;
  return shell({
    at,
    version,
    lang: "en",
    path: "/404.html",
    title: "404",
    description: "Page not found.",
    body,
    twin: false,
  });
}
