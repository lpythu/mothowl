// Builds Mothowl (/motou/) bilingual standalone Hero + /docs/ static site into dist/.
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { Marked } from "marked";
import { dashboardPage, docPage, homePage, localize, locales, notFound, site } from "./src/page.mjs";

const root = import.meta.dirname;
const repo = join(root, "..");
const out = join(root, "dist");
const own = (p) => readFileSync(join(root, p), "utf8");
const read = (p) => readFileSync(join(repo, p), "utf8");
const write = (p, body) => {
  mkdirSync(dirname(join(out, p)), { recursive: true });
  writeFileSync(join(out, p), body);
};

const pyproject = read("pyproject.toml");
const versionMatch = pyproject.match(/^version\s*=\s*"([^"]+)"/m);
if (!versionMatch) throw new Error("missing version in pyproject.toml");
const version = versionMatch[1];

const manifest = [
  {
    slug: "overview",
    group: "",
    en: { title: "Overview", description: "Entry point to Mothowl (/motou/) architecture, logs, autonomy, and CLI reference." },
    zh: { title: "文档概览", description: "Mothowl（/motou/ · 捕蛾枭）架构、日志智能、自治门禁与 CLI 入口。" },
  },
  {
    slug: "architecture",
    group: "guide",
    en: { title: "Architecture", description: "Dual-track 0-token sensing, Acahti ingest, and L0-L3 autonomy." },
    zh: { title: "架构", description: "零 Token 双轨感知、Acahti 入库与 L0–L3 自治闭环。" },
  },
  {
    slug: "log-intelligence",
    group: "guide",
    en: { title: "Log intelligence", description: "Secret redaction, SHA-256 fingerprinting, and expiring noise baselines." },
    zh: { title: "日志智能", description: "敏感脱敏、SHA-256 错误指纹聚类与过期锁噪音基线。" },
  },
  {
    slug: "autonomy",
    group: "guide",
    en: { title: "Autonomy guard", description: "L0-L3 permission tiers, HMAC webhook verification, and deduplication." },
    zh: { title: "自治门禁", description: "L0–L3 权限分级、HMAC Webhook 验签与告警冷却去重。" },
  },
  {
    slug: "optimization",
    group: "guide",
    en: { title: "Optimization", description: "TLS horizon, log-storm cost, upstream drift, and dependency skew." },
    zh: { title: "持续优化", description: "证书续期、日志成本风暴、上游漂移与依赖分裂治理。" },
  },
  {
    slug: "cli",
    group: "reference",
    en: { title: "CLI & manifest", description: "Command flags, fleet manifest schema, and --dash ingest protocol." },
    zh: { title: "CLI 与配置清单", description: "命令参数、运行面清单结构与 --dash 上报契约。" },
  },
  {
    slug: "skill",
    group: "reference",
    en: { title: "Agent skill", description: "Installable skill.md for coding agents operating Mothowl (/motou/)." },
    zh: { title: "Agent Skill", description: "供编码 Agent 安装使用的 Mothowl（/motou/）技能规范。" },
  },
];

const docPath = (slug) => (slug === "overview" ? "/docs/" : `/docs/${slug}/`);

const stripFrontmatter = (text) => {
  const m = text.match(/^---\n[\s\S]*?\n---\n/);
  return m ? text.slice(m[0].length) : text;
};

const docsOf = (lang) =>
  manifest.map((entry) => {
    const file = lang === "en" ? `docs/${entry.slug}.md` : `docs/${lang}/${entry.slug}.md`;
    const raw = read(file);
    return {
      slug: entry.slug,
      group: entry.group,
      path: docPath(entry.slug),
      title: entry[lang].title,
      description: entry[lang].description,
      raw,
      md: stripFrontmatter(raw),
    };
  });

const docsByLang = Object.fromEntries(Object.keys(locales).map((l) => [l, docsOf(l)]));
const docsEn = docsByLang.en;

const headingsOf = (md) => new Marked().lexer(md.replace(/^\s*# .*\n/, "")).filter((t) => t.type === "heading");
const slugify = (text) => text.toLowerCase().replace(/<[^>]+>|`/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function sectionIds(doc) {
  const seen = new Map();
  return headingsOf(doc.md).map((h) => {
    const base = slugify(h.text) || "section";
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    return { depth: h.depth, id: n ? `${base}-${n}` : base };
  });
}

const idsBySlug = Object.fromEntries(docsEn.map((d) => [d.slug, sectionIds(d)]));
for (const [lang, list] of Object.entries(docsByLang)) {
  for (const d of list) {
    const want = idsBySlug[d.slug].map((h) => h.depth).join(",");
    const got = headingsOf(d.md).map((h) => h.depth).join(",");
    if (want !== got) {
      throw new Error(`${lang}/${d.slug}.md headings (${got}) differ from English (${want})`);
    }
  }
}

rmSync(out, { recursive: true, force: true });
cpSync(join(root, "public"), out, { recursive: true });
write("skills/owl/SKILL.md", read("skills/owl/SKILL.md"));
write("owl-perched.svg", read("brand/owl-perched.svg"));

const assets = {};
function publish(name, body) {
  const hash = createHash("sha256").update(body).digest("hex").slice(0, 8);
  const file = name.replace(/(\.[^.]+)$/, `.${hash}$1`);
  write(`assets/${file}`, body);
  assets[name] = `/assets/${file}`;
}
for (const f of readdirSync(join(root, "src/fonts"))) publish(f, readFileSync(join(root, "src/fonts", f)));
publish("styles.css", own("src/styles.css").replace(/url\("fonts\/([^"]+)"\)/g, (_, f) => `url("${assets[f]}")`));
publish("site.js", own("src/site.js"));
const at = (name) => assets[name];

function render(doc) {
  const ids = [...idsBySlug[doc.slug]];
  const headings = [];
  const marked = new Marked({
    renderer: {
      heading({ tokens, depth }) {
        const { id } = ids.shift();
        const inner = this.parser.parseInline(tokens);
        headings.push({ depth, id, html: inner });
        return `<h${depth} id="${id}">${inner}<a class="anchor" href="#${id}" aria-label="Section link">#</a></h${depth}>\n`;
      },
    },
    hooks: {
      postprocess: (html) =>
        html
          .replaceAll("<table>", '<div class="table-scroll"><table>')
          .replaceAll("</table>", "</table></div>"),
    },
  });
  return { html: marked.parse(doc.md.replace(/^\s*# .*\n/, "")), headings };
}

const routes = [];
for (const [lang, list] of Object.entries(docsByLang)) {
  write(`${localize("/", lang).slice(1)}index.html`, homePage({ at, version, lang, docs: list }));
  routes.push(localize("/", lang));
  write(`${localize("/dashboard/", lang).slice(1)}index.html`, dashboardPage({ at, version, lang, docs: list }));
  routes.push(localize("/dashboard/", lang));
  for (const doc of list) {
    const { html, headings } = render(doc);
    write(`${localize(doc.path, lang).slice(1)}index.html`, docPage({ at, version, lang, docs: list, doc, html, headings }));
    write(`${localize(`/docs/${doc.slug}.md`, lang).slice(1)}`, doc.raw);
    routes.push(localize(doc.path, lang));
  }
  // Keep /skill.md and /zh/skill.md at root for agent install compatibility.
  const skillDoc = list.find((d) => d.slug === "skill");
  if (skillDoc) write(`${localize("/skill.md", lang).slice(1)}`, skillDoc.raw);
}

write("404.html", notFound({ at, version }));
const llmsDoc = (lang) => (d) => `- [${d.title}](${site}${localize(`/docs/${d.slug}.md`, lang)}): ${d.description}`;
write(
  "llms.txt",
  `# Mothowl (/motou/)

> Mothowl (pronounced /motou/, Chinese: 捕蛾枭) is a zero-dependency Python CLI for autonomous fleet inspection, white-box log fingerprinting, L0-L3 ops guardrails, and continuous optimization.

Agents: install ${site}/skill.md before operating a fleet.

## Docs

${docsByLang.en.map(llmsDoc("en")).join("\n")}

## 中文文档

${docsByLang.zh.map(llmsDoc("zh")).join("\n")}
`,
);
write("llms-full.txt", docsEn.map((d) => `<!-- ${site}/docs/${d.slug}.md -->\n\n${d.raw.trim()}\n`).join("\n\n"));

const alternates = (path) =>
  Object.values(locales)
    .map((l) => `<xhtml:link rel="alternate" hreflang="${l.html}" href="${site}${l.prefix}${path}"/>`)
    .join("");
const unprefixed = (r) =>
  Object.values(locales).reduce((p, l) => (l.prefix && p.startsWith(`${l.prefix}/`) ? p.slice(l.prefix.length) : p), r);
write(
  "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${routes
    .map((r) => `  <url><loc>${site}${r}</loc>${alternates(unprefixed(r))}</url>`)
    .join("\n")}\n</urlset>\n`,
);
write(
  "_headers",
  `/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n/*.md\n  Content-Type: text/markdown; charset=utf-8\n/docs/*.md\n  Content-Type: text/markdown; charset=utf-8\n/zh/*.md\n  Content-Type: text/markdown; charset=utf-8\n/zh/docs/*.md\n  Content-Type: text/markdown; charset=utf-8\n`,
);
write("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`);

// Verify internal links and anchors across every generated HTML page.
const pages = [...routes.map((r) => `${r}index.html`), "/404.html"];
const ids = new Map(
  pages.map((p) => [p, new Set([...readFileSync(join(out, p), "utf8").matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]),
);
const broken = [];
for (const p of pages) {
  for (const [, href] of readFileSync(join(out, p), "utf8").matchAll(/\s(?:href|src)="([^"]*)"/g)) {
    if (/^(https?:|mailto:|#)/.test(href)) continue;
    if (!href.startsWith("/")) {
      broken.push(`${p} -> ${href}`);
      continue;
    }
    const [path, hash] = href.split("#");
    const file = path.endsWith("/") ? `${path}index.html` : path;
    if (!existsSync(join(out, file))) broken.push(`${p} -> ${href}`);
    else if (hash && ids.has(file) && !ids.get(file).has(hash)) broken.push(`${p} -> ${href} (missing anchor)`);
  }
}
if (broken.length) {
  console.error(`broken links:\n${broken.join("\n")}`);
  process.exit(1);
}
console.log(`built ${routes.length} pages for Mothowl (/motou/) v${version}`);
