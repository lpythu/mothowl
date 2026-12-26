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

const markSvg = (cls = "mark") =>
  `<img class="${cls}" src="/logo.svg" alt="Mothowl logo: owl catching a golden moth" width="64" height="64" />`;

const ui = {
  en: {
    siteTitle: "Mothowl (/motou/) · Autonomous inspection, log intelligence & fleet optimization",
    heroBadge: "pronounced /motou/ · zero runtime deps · Apache-2.0",
    heroTitle: "Mothowl",
    pronounce: "/motou/",
    heroLead:
      "Silent night-watch automation for your entire software fleet. Active HTTP/TLS probes plus white-box log fingerprinting run at zero LLM tokens; coding agents awaken only when a new moth appears — guarded by L0–L3 autonomy gates.",
    ctaDocs: "Read architecture",
    ctaSkill: "Agent skill.md",
    ctaRepo: "GitHub",
    originTitle: "Why Mothowl (/motou/)?",
    originBody:
      "In 1947, the first recorded computer bug was literally a moth trapped inside a relay. An owl patrols silently through the dark with night vision (active probes) and acoustic hunting (log fingerprinting), catching lurking moths before dawn breaks.",
    pillarsTitle: "Dual-track sensing, guarded autonomy",
    pillarsLead: "Separate deterministic observation from LLM judgment so every alert is reproducible and every production change stays human-approved.",
    pillars: [
      ["0-token probes & TLS checks", "Concurrent HTTP status, latency budget, JSON key assertions, and direct TLS expiration checks catch outages before customers do."],
      ["White-box log fingerprinting", "Push-down SQL aggregation redacts secrets, normalizes volatile fields into SHA-256 fingerprints, and enforces ticket-locked expiry on known noise."],
      ["L0–L3 autonomy & optimization", "Read-only diagnostics and safe retries run unattended; drift and fixes open isolated GitOps PRs; production mutations require explicit human approval."],
    ],
    quickTitle: "Quick start",
    quickSub: "Pure Python 3.12+ with zero runtime dependencies. Install once and run across every repo and cluster plane.",
    docsTitle: "Documentation",
    onThisPage: "On this page",
    markdownTwin: "Markdown",
    groups: { guide: "Guide", reference: "Reference" },
    footerNote: "Mothowl (/motou/) · Owl catching the 1947 relay moth.",
    notFound: "Page not found",
    notFoundLead: "This URL does not exist on mothowl.com.",
    home: "Back to overview",
  },
  zh: {
    siteTitle: "Mothowl（/motou/ · 捕蛾枭）· 自动化巡检、白盒日志智能与全域持续优化",
    heroBadge: "读音 /motou/ · 捕蛾枭 · 零运行时依赖",
    heroTitle: "Mothowl",
    pronounce: "/motou/",
    heroLead:
      "面向全域系统的静默夜巡引擎。主动 HTTP/TLS 探针与白盒日志指纹聚合全程 0 Token 确定性执行；仅在捕获新异常时唤醒 Agent，所有动作严格受 L0–L3 四级自治门禁约束。",
    ctaDocs: "阅读架构",
    ctaSkill: "Agent skill.md",
    ctaRepo: "GitHub",
    originTitle: "为什么叫 Mothowl（读音 /motou/ · 捕蛾枭）？",
    originBody:
      "1947 年人类历史上记录的第一个计算机 Bug，就是卡在继电器里的一只飞蛾（Moth）。猫头鹰（Owl）在黑夜中靠夜视（主动探针）与听声辨位（白盒日志指纹）无声巡航，在你醒来前把潜伏的飞蛾一一擒获。",
    pillarsTitle: "双轨感知，分级自治",
    pillarsLead: "将确定性观测与大模型推理彻底分层：高频巡检零幻觉零开销，高危变更永远留给人工拍板。",
    pillars: [
      ["0 Token 主动探针与证书监控", "并发校验 HTTP 状态码、延迟预算、JSON 关键字段与 TLS 证书剩余天数，提前拦截故障与过期风险。"],
      ["白盒日志指纹与噪音过期锁", "下推 SQL 聚合统计，自动脱敏凭据并折叠动态字段为 SHA-256 指纹；噪音白名单强制绑定工单与过期日期。"],
      ["L0–L3 门禁与持续优化", "只读诊断与幂等自愈无人值守；版本漂移与缺陷修复走隔离 PR；生产变更强制手机审批，直写生产库永久拒绝。"],
    ],
    quickTitle: "快速开始",
    quickSub: "纯 Python 3.12+ 零运行时依赖，一次安装即可覆盖多仓库与多运行面。",
    docsTitle: "文档目录",
    onThisPage: "本页目录",
    markdownTwin: "Markdown 原文",
    groups: { guide: "使用指南", reference: "参考规范" },
    footerNote: "Mothowl（读音 /motou/）· 捕蛾枭 · Apache-2.0",
    notFound: "页面不存在",
    notFoundLead: "当前地址未在 mothowl.com 上找到。",
    home: "返回概览",
  },
};

function layout({ at, version, lang, docs, currentSlug, body, title, description }) {
  const t = ui[lang];
  const altLang = lang === "en" ? "zh" : "en";
  const currentPath = currentSlug ? `/${currentSlug}/` : "/";
  const guides = docs.filter((d) => d.group === "guide");
  const refs = docs.filter((d) => d.group === "reference");
  const navList = (items) =>
    items
      .map((d) => `<li><a href="${localize(d.path, lang)}"${d.slug === currentSlug ? ' aria-current="page"' : ""}>${esc(d.title)}</a></li>`)
      .join("");

  return `<!doctype html>
<html lang="${locales[lang].html}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(title || t.siteTitle)}</title>
  <meta name="description" content="${esc(description || t.heroLead)}" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="stylesheet" href="${at("styles.css")}" />
</head>
<body>
  <header class="top">
    <div class="brand-group">
      <a class="brand" href="${localize("/", lang)}">${markSvg("mark")}<span>Mothowl</span></a>
      <span class="phonetic-pill" title="Pronunciation">/motou/</span>
      <a class="version" href="${repoUrl}/releases/tag/v${esc(version)}">v${esc(version)}</a>
    </div>
    <div class="actions-top">
      <nav class="lang" aria-label="Language">
        <a href="${localize(currentPath, "en")}"${lang === "en" ? ' aria-current="true"' : ""}>EN</a>
        <a href="${localize(currentPath, "zh")}"${lang === "zh" ? ' aria-current="true"' : ""}>中文</a>
      </nav>
      <a class="btn" href="${repoUrl}">GitHub</a>
    </div>
  </header>
  <div class="frame">
    <aside class="doc-nav" aria-label="Documentation">
      <h2>${esc(t.groups.guide)}</h2>
      <ul>${navList(guides)}</ul>
      <h2>${esc(t.groups.reference)}</h2>
      <ul>${navList(refs)}</ul>
    </aside>
    <main class="inset">
      ${body}
    </main>
  </div>
  <script src="${at("site.js")}" defer></script>
</body>
</html>`;
}

export function homePage({ at, version, lang, docs }) {
  const t = ui[lang];
  const cards = t.pillars
    .map(([h, p]) => `<div class="card"><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`)
    .join("");
  const docCards = docs
    .map(
      (d) =>
        `<a class="card" href="${localize(d.path, lang)}"><h3>${esc(d.title)}</h3><p>${esc(d.description)}</p></a>`,
    )
    .join("");
  const body = `<div class="page-wide">
  <section class="hero">
    <div>
      <span class="hero-badge">${esc(t.heroBadge)}</span>
      <h1>${esc(t.heroTitle)}<span class="pronounce">${esc(t.pronounce)}</span></h1>
      <p class="lead">${esc(t.heroLead)}</p>
      <div class="hero-actions">
        <a class="btn btn-primary btn-lg" href="${localize("/architecture/", lang)}">${esc(t.ctaDocs)}</a>
        <a class="btn btn-lg" href="${localize("/skill.md", lang)}">${esc(t.ctaSkill)}</a>
        <a class="btn btn-lg" href="${repoUrl}">${esc(t.ctaRepo)}</a>
      </div>
    </div>
    ${markSvg("hero-emblem")}
  </section>

  <section class="section">
    <div class="card origin">
      <h3>${esc(t.originTitle)}</h3>
      <p>${esc(t.originBody)}</p>
    </div>
  </section>

  <section class="section">
    <h2>${esc(t.pillarsTitle)}</h2>
    <p class="sub">${esc(t.pillarsLead)}</p>
    <div class="grid">${cards}</div>
  </section>

  <section class="section">
    <h2>${esc(t.quickTitle)}</h2>
    <p class="sub">${esc(t.quickSub)}</p>
    <pre><code>uv tool install git+https://github.com/lpythu/mothowl.git
mothowl inspect --manifest ~/.config/mothowl/fleet.yaml --dash
mothowl repos --root ~/workspace --json
mothowl optimize --manifest ~/.config/mothowl/fleet.yaml --root ~/workspace</code></pre>
  </section>

  <section class="section">
    <h2>${esc(t.docsTitle)}</h2>
    <div class="grid">${docCards}</div>
  </section>

  <footer class="site-footer">
    <span>${esc(t.footerNote)}</span>
    <a href="/llms.txt">llms.txt</a>
  </footer>
</div>`;
  return layout({ at, version, lang, docs, currentSlug: "", body });
}

export function docPage({ at, version, lang, docs, doc, html, headings }) {
  const t = ui[lang];
  const toc = headings
    .filter((h) => h.depth === 2)
    .map((h) => `<li><a href="#${esc(h.id)}">${h.html}</a></li>`)
    .join("");
  const body = `<div class="page">
  <article>
    <div class="article-meta">
      <span>Mothowl <code>/motou/</code></span>
      <a href="${localize(`/${doc.slug}.md`, lang)}">${esc(t.markdownTwin)}</a>
    </div>
    <h1>${esc(doc.title)}</h1>
    ${html}
    <footer class="site-footer">
      <span>${esc(t.footerNote)}</span>
      <a href="${localize("/", lang)}">${esc(t.home)}</a>
    </footer>
  </article>
  <aside class="outline">
    <h2>${esc(t.onThisPage)}</h2>
    <ul>${toc}</ul>
  </aside>
</div>`;
  return layout({
    at,
    version,
    lang,
    docs,
    currentSlug: doc.slug,
    body,
    title: `${doc.title} · Mothowl (/motou/)`,
    description: doc.description,
  });
}

export function notFound({ at, version }) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>404 · Mothowl (/motou/)</title><link rel="stylesheet" href="${at("styles.css")}"></head><body><div class="page-wide"><h1>${esc(ui.en.notFound)}</h1><p>${esc(ui.en.notFoundLead)}</p><a class="btn" href="/">${esc(ui.en.home)}</a></div></body></html>`;
}
