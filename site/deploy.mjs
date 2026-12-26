// Deploys site/dist as a single-call Cloudflare Worker script and binds custom domains.
// Works identically inside GitHub Actions and behind credential proxy environments.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join, relative } from "node:path";

const dist = join(import.meta.dirname, "dist");
const accountId = process.env.CLOUDFLARE_ACCOUNT_ID || "";
const apiToken = process.env.CLOUDFLARE_API_TOKEN || "";
if (!accountId || !apiToken) {
  throw new Error("CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN are required");
}

const scriptName = "mothowl-site";
const customDomains = [
  { hostname: "mothowl.com", zoneName: "mothowl.com" },
  { hostname: "www.mothowl.com", zoneName: "mothowl.com" },
];
const mimeMap = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".md": "text/markdown; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".woff2": "font/woff2",
};

const files = {};
function walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      walk(full);
    } else {
      const rel = "/" + relative(dist, full);
      files[rel] = {
        type: mimeMap[extname(full)] || "application/octet-stream",
        b64: readFileSync(full).toString("base64"),
        cache: rel.startsWith("/assets/")
          ? "public, max-age=31536000, immutable"
          : "public, max-age=300",
      };
    }
  }
}
walk(dist);

const workerSource = `const FILES = ${JSON.stringify(files)};
const LEGACY_SLUGS = new Set(["architecture", "log-intelligence", "autonomy", "optimization", "cli", "skill"]);
function decodeBase64(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}
export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.hostname === "www.mothowl.com") {
      url.hostname = "mothowl.com";
      return Response.redirect(url.toString(), 301);
    }
    const path = url.pathname;
    const legacyEn = path.match(/^\\/([a-z-]+)\\/?$/);
    if (legacyEn && LEGACY_SLUGS.has(legacyEn[1])) {
      url.pathname = "/docs/" + legacyEn[1] + "/";
      return Response.redirect(url.toString(), 301);
    }
    const legacyZh = path.match(/^\\/zh\\/([a-z-]+)\\/?$/);
    if (legacyZh && LEGACY_SLUGS.has(legacyZh[1])) {
      url.pathname = "/zh/docs/" + legacyZh[1] + "/";
      return Response.redirect(url.toString(), 301);
    }
    let entry = FILES[path];
    if (!entry && path.endsWith("/")) entry = FILES[path + "index.html"];
    if (!entry && FILES[path + "/index.html"]) entry = FILES[path + "/index.html"];
    if (!entry) {
      const nf = FILES["/404.html"];
      return new Response(decodeBase64(nf.b64), {
        status: 404,
        headers: { "Content-Type": nf.type },
      });
    }
    return new Response(decodeBase64(entry.b64), {
      status: 200,
      headers: { "Content-Type": entry.type, "Cache-Control": entry.cache },
    });
  },
};
`;

const headers = { Authorization: `Bearer ${apiToken}` };
const form = new FormData();
form.append("metadata", JSON.stringify({ main_module: "worker.mjs", compatibility_date: "2026-10-01" }));
form.append("worker.mjs", new Blob([workerSource], { type: "application/javascript+module" }), "worker.mjs");

const uploadRes = await fetch(
  `https://api.cloudflare.com/client/v4/accounts/${accountId}/workers/scripts/${scriptName}`,
  { method: "PUT", headers, body: form },
);
if (!uploadRes.ok) {
  throw new Error(`Worker upload failed (${uploadRes.status}): ${await uploadRes.text()}`);
}
console.log(`Uploaded ${scriptName} (${Object.keys(files).length} files) HTTP ${uploadRes.status}`);

const zonesRes = await fetch("https://api.cloudflare.com/client/v4/zones?per_page=50", { headers });
if (!zonesRes.ok) {
  throw new Error(`Zone listing failed (${zonesRes.status}): ${await zonesRes.text()}`);
}
const zonesJson = await zonesRes.json();
const zoneMap = Object.fromEntries((zonesJson.result || []).map((z) => [z.name, z.id]));

for (const { hostname, zoneName } of customDomains) {
  const zoneId = zoneMap[zoneName];
  if (!zoneId) {
    throw new Error(`Cloudflare zone not found for ${zoneName}`);
  }
  const domRes = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${accountId}/workers/domains`,
    {
      method: "PUT",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({
        environment: "production",
        hostname,
        service: scriptName,
        zone_id: zoneId,
      }),
    },
  );
  if (!domRes.ok) {
    throw new Error(`Domain binding failed for ${hostname} (${domRes.status}): ${await domRes.text()}`);
  }
  console.log(`Bound ${hostname} -> ${scriptName} HTTP ${domRes.status}`);
}
