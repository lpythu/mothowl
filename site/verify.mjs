import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const dist = join(import.meta.dirname, "dist");
const docSlugs = ["architecture", "log-intelligence", "autonomy", "optimization", "cli", "skill"];

for (const rel of [
  "index.html",
  "zh/index.html",
  "dashboard/index.html",
  "zh/dashboard/index.html",
  "docs/index.html",
  "zh/docs/index.html",
  "skill.md",
  "skills/owl/SKILL.md",
  "owl-perched.svg",
  "zh/skill.md",
  "docs/architecture.md",
  "zh/docs/architecture.md",
  "llms.txt",
  "llms-full.txt",
  "sitemap.xml",
  "logo.svg",
  "favicon.svg",
  "og.png",
  ...docSlugs.flatMap((s) => [`docs/${s}/index.html`, `zh/docs/${s}/index.html`]),
]) {
  assert.ok(existsSync(join(dist, rel)), `missing ${rel}`);
}

const en = readFileSync(join(dist, "index.html"), "utf8");
const zh = readFileSync(join(dist, "zh/index.html"), "utf8");
const docsEn = readFileSync(join(dist, "docs/index.html"), "utf8");
const docsZh = readFileSync(join(dist, "zh/docs/index.html"), "utf8");
const dashEn = readFileSync(join(dist, "dashboard/index.html"), "utf8");
const dashZh = readFileSync(join(dist, "zh/dashboard/index.html"), "utf8");
const logo = readFileSync(join(dist, "logo.svg"), "utf8");
const llms = readFileSync(join(dist, "llms.txt"), "utf8");
const sitemap = readFileSync(join(dist, "sitemap.xml"), "utf8");

// Standalone Hero landing pages MUST NOT carry the docs sidebar.
assert.ok(en.includes("frame-full"), "EN Hero must use frame-full layout");
assert.ok(zh.includes("frame-full"), "ZH Hero must use frame-full layout");
assert.ok(!en.includes('class="doc-nav"'), "EN Hero must be separated from doc sidebar");
assert.ok(!zh.includes('class="doc-nav"'), "ZH Hero must be separated from doc sidebar");
assert.ok(en.includes('href="/docs/"'), "EN Hero must link to /docs/");
assert.ok(zh.includes('href="/zh/docs/"'), "ZH Hero must link to /zh/docs/");
assert.ok(dashEn.includes("mo-demo-root"), "EN /dashboard/ must include interactive demo");
assert.ok(dashZh.includes("mo-demo-root"), "ZH /dashboard/ must include interactive demo");
assert.ok(!dashEn.includes('class="doc-nav"'), "EN /dashboard/ must be separated from doc sidebar");

// Documentation pages MUST carry the docs sidebar.
assert.ok(docsEn.includes('class="doc-nav"'), "EN /docs/ must include doc sidebar");
assert.ok(docsZh.includes('class="doc-nav"'), "ZH /zh/docs/ must include doc sidebar");

// Branding, pronunciation, and repo links.
assert.ok(en.includes("/motou/"), "EN Hero must show /motou/");
assert.ok(zh.includes("/motou/"), "ZH Hero must show /motou/");
assert.ok(llms.includes("/motou/"), "llms.txt must mention /motou/");
assert.ok(llms.includes("https://mothowl.com/docs/architecture.md"), "llms.txt must link to /docs/*.md");
assert.ok(sitemap.includes("https://mothowl.com/docs/"), "sitemap.xml must include /docs/");
assert.ok(en.includes("https://github.com/lpythu/mothowl"), "EN Hero must link to lpythu/mothowl");
assert.ok(zh.includes("https://github.com/lpythu/mothowl"), "ZH Hero must link to lpythu/mothowl");
assert.ok(logo.includes("geometric owl catching a golden moth"), "logo.svg must carry new geometric aria-label");
assert.ok(en.includes('src="/logo.svg"'), "EN Hero must embed logo.svg");
assert.ok(zh.includes('src="/logo.svg"'), "ZH Hero must embed logo.svg");
assert.ok(en.includes('https://mothowl.com/og.png'), "EN Hero must set og.png meta");

for (const [name, content] of [["index.html", en], ["zh/index.html", zh], ["docs/index.html", docsEn], ["llms.txt", llms], ["sitemap.xml", sitemap]]) {
  for (const oldRef of ["mothowl.benchyard.com", "mothowl.acahti.dev", "benchyard/mothowl"]) {
    assert.ok(!content.includes(oldRef), `${name} still contains stale reference ${oldRef}`);
  }
}
console.log("mothowl Hero + /docs/ site verification passed");
