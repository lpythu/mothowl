import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const dist = join(import.meta.dirname, "dist");
for (const rel of ["index.html", "zh/index.html", "skill.md", "zh/skill.md", "llms.txt", "sitemap.xml", "logo.svg", "favicon.svg"]) {
  assert.ok(existsSync(join(dist, rel)), `missing ${rel}`);
}

const en = readFileSync(join(dist, "index.html"), "utf8");
const zh = readFileSync(join(dist, "zh/index.html"), "utf8");
const logo = readFileSync(join(dist, "logo.svg"), "utf8");
const llms = readFileSync(join(dist, "llms.txt"), "utf8");
const sitemap = readFileSync(join(dist, "sitemap.xml"), "utf8");

assert.ok(en.includes("/motou/"), "EN homepage must show /motou/ pronunciation");
assert.ok(zh.includes("/motou/"), "ZH homepage must show /motou/ pronunciation");
assert.ok(llms.includes("/motou/"), "llms.txt must mention /motou/");
assert.ok(llms.includes("https://mothowl.com"), "llms.txt must point to https://mothowl.com");
assert.ok(sitemap.includes("https://mothowl.com"), "sitemap.xml must point to https://mothowl.com");
assert.ok(en.includes("https://github.com/lpythu/mothowl"), "EN homepage must link to lpythu/mothowl");
assert.ok(zh.includes("https://github.com/lpythu/mothowl"), "ZH homepage must link to lpythu/mothowl");
assert.ok(logo.includes("owl catching a glowing moth"), "logo.svg must depict owl catching moth");
assert.ok(en.includes('src="/logo.svg"'), "EN homepage must embed logo.svg");
assert.ok(zh.includes('src="/logo.svg"'), "ZH homepage must embed logo.svg");

for (const [name, content] of [["index.html", en], ["zh/index.html", zh], ["llms.txt", llms], ["sitemap.xml", sitemap]]) {
  for (const oldRef of ["mothowl.benchyard.com", "mothowl.acahti.dev", "benchyard/mothowl"]) {
    assert.ok(!content.includes(oldRef), `${name} still contains stale reference ${oldRef}`);
  }
}
console.log("mothowl site verification passed");
