// Deterministic mathematical SVG generator for Mothowl (/motou/).
// Iteration 3: Negative-space horned-owl crest & sweeping caliper wings
// enclosing a captured 4-wing amber geometric moth — inspired by classic
// Pentagram / George Bokhua negative-space marks.
// Color discipline: cool owl silhouette (#E0F2FE -> #38BDF8 -> #6366F1) with
// negative-space eyes & beak so the captured amber moth is the sole warm focal point.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const brandDir = import.meta.dirname;
const publicDir = join(brandDir, "..", "site", "public");
const CX = 32;
const mx = (x) => Number((2 * CX - x).toFixed(2));
const n = (v) => Number(v.toFixed(2));

function mirrorPath(leftD) {
  const tokens = leftD.match(/[A-Z]|-?\d*\.?\d+/g);
  if (!tokens) throw new Error("empty path");
  const out = [];
  let i = 0;
  let cmd = "";
  while (i < tokens.length) {
    if (/^[A-Z]$/.test(tokens[i])) {
      cmd = tokens[i++];
      out.push(cmd);
    }
    if (cmd === "Z") continue;
    const arity = cmd === "C" ? 6 : cmd === "Q" ? 4 : 2;
    const vals = [];
    for (let k = 0; k < arity; k++) {
      const v = Number(tokens[i++]);
      vals.push(k % 2 === 0 ? mx(v) : n(v));
    }
    out.push(vals.join(" "));
  }
  return out.join(" ");
}

function buildPaths(variant = "default") {
  const isFav = variant === "favicon";

  // 1. Horned-owl upper chevron ear-tuft brow (clean angular crown, separates smoothly from head mask).
  const earBrow =
    "M17.2 9.4 " +
    "L32.0 18.8 " +
    "L46.8 9.4 " +
    "L45.2 15.8 " +
    "L32.0 24.4 " +
    "L18.8 15.8 Z";

  // 2. Sculptural owl body + sweeping caliper wings rendered with `fill-rule="evenodd"`
  //    so the fierce angular raptor eyes and central diamond beak are true transparent negative space.
  //    Outer silhouette starts beneath the ear-tuft channel, flares into broad raptor shoulders,
  //    and tapers sharply down around the vaulted sanctuary holding the moth.
  const bodyOuterLeft =
    "M19.8 18.4 " +
    "L32.0 26.2 ";
  const bodyRightAndBottom =
    "M19.6 18.6 " +
    "L32.0 26.6 " +
    "L44.4 18.6 " +
    "L46.0 25.4 " +
    "C51.6 29.8 54.4 34.4 53.0 40.4 " +
    "C51.4 47.0 45.2 52.4 36.2 56.2 " +
    // inner vaulted edge sweeping up around the moth shelter (right side)
    "C41.8 50.0 44.6 43.2 43.8 37.8 " +
    "C43.0 32.8 37.8 31.8 32.0 36.4 " +
    // mirror inner vaulted edge (left side)
    "C26.2 31.8 21.0 32.8 20.2 37.8 " +
    "C19.4 43.2 22.2 50.0 27.8 56.2 " +
    "C18.8 52.4 12.6 47.0 11.0 40.4 " +
    "C9.6 34.4 12.4 29.8 18.0 25.4 Z";

  // Negative-space fierce raptor eyes (slanted angular triangles, zero circles/pupils).
  const leftEyeCut = isFav
    ? "M21.4 21.8 L29.0 26.4 L23.4 26.8 Z"
    : "M21.8 22.0 L29.0 26.4 L23.6 26.4 Z";
  const rightEyeCut = mirrorPath(leftEyeCut);

  // Negative-space central diamond beak keystone right above the moth.
  const beakCut = isFav
    ? "M32.0 27.0 L34.2 30.2 L32.0 33.4 L29.8 30.2 Z"
    : "M32.0 27.0 L34.0 29.8 L32.0 33.0 L30.0 29.8 Z";

  const owlCompound = `${bodyRightAndBottom} ${leftEyeCut} ${rightEyeCut} ${beakCut}`;

  // 3. Captured 4-wing geometric amber moth hovering safely inside the owl's vaulted sanctuary (cx=32, cy=43.8).
  const mothForeL = isFav
    ? "M30.4 43.0 L22.6 38.8 L24.6 44.6 L30.4 44.4 Z"
    : "M30.4 43.2 L23.0 39.2 L24.8 44.6 L30.4 44.4 Z";
  const mothForeR = mirrorPath(mothForeL);

  const mothHindL = isFav
    ? "M30.6 45.4 L25.2 45.6 L27.6 49.4 L30.6 46.8 Z"
    : "M30.6 45.4 L25.6 45.6 L27.8 49.0 L30.6 46.8 Z";
  const mothHindR = mirrorPath(mothHindL);

  const mothBody = isFav
    ? "M32.0 41.2 L33.6 44.6 L32.0 48.8 L30.4 44.6 Z"
    : "M32.0 41.4 L33.4 44.6 L32.0 48.4 L30.6 44.6 Z";

  return {
    earBrow,
    owlCompound,
    mothForeL,
    mothForeR,
    mothHindL,
    mothHindR,
    mothBody,
    unused: bodyOuterLeft,
  };
}

function renderMark({ mode = "dark", variant = "default", standalone = true }) {
  const p = buildPaths(variant);
  const label = "Mothowl logo: geometric owl catching a golden moth";
  if (mode === "mono") {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" role="img" aria-label="${label}">
  <g fill="#0B1120">
    <path d="${p.earBrow}"/>
    <path fill-rule="evenodd" clip-rule="evenodd" d="${p.owlCompound}"/>
    <path d="${p.mothForeL}"/>
    <path d="${p.mothForeR}"/>
    <path d="${p.mothHindL}"/>
    <path d="${p.mothHindR}"/>
    <path d="${p.mothBody}"/>
  </g>
</svg>
`;
  }

  const isDark = mode === "dark";
  const bgTop = isDark ? "#0F172A" : "#FFFFFF";
  const bgBot = isDark ? "#070B14" : "#F1F5F9";
  const tileStroke = isDark ? "#1E2D46" : "#CBD5E1";
  const wingStart = isDark ? "#7DD3FC" : "#0369A1";
  const wingMid = isDark ? "#38BDF8" : "#0284C7";
  const wingEnd = isDark ? "#6366F1" : "#3730A3";
  const mothTop = isDark ? "#FDE047" : "#F59E0B";
  const mothBot = isDark ? "#F59E0B" : "#D97706";
  const bodyFill = isDark ? "#FEF08A" : "#B45309";

  const idPfx = variant === "favicon" ? "mf" : isDark ? "md" : "ml";
  const tile = standalone
    ? `<rect x="2" y="2" width="60" height="60" rx="15" fill="url(#${idPfx}-bg)" stroke="${tileStroke}" stroke-width="1.3"/>`
    : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" role="img" aria-label="${label}">
  <defs>
    <linearGradient id="${idPfx}-bg" x1="6" y1="2" x2="58" y2="62" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${bgTop}"/>
      <stop offset="100%" stop-color="${bgBot}"/>
    </linearGradient>
    <linearGradient id="${idPfx}-owl" x1="12" y1="9" x2="52" y2="56" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${wingStart}"/>
      <stop offset="48%" stop-color="${wingMid}"/>
      <stop offset="100%" stop-color="${wingEnd}"/>
    </linearGradient>
    <linearGradient id="${idPfx}-moth" x1="23" y1="39" x2="41" y2="49" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${mothTop}"/>
      <stop offset="100%" stop-color="${mothBot}"/>
    </linearGradient>
  </defs>
  ${tile}
  <path d="${p.earBrow}" fill="url(#${idPfx}-owl)"/>
  <path fill-rule="evenodd" clip-rule="evenodd" d="${p.owlCompound}" fill="url(#${idPfx}-owl)"/>
  <path d="${p.mothForeL}" fill="url(#${idPfx}-moth)"/>
  <path d="${p.mothForeR}" fill="url(#${idPfx}-moth)"/>
  <path d="${p.mothHindL}" fill="url(#${idPfx}-moth)"/>
  <path d="${p.mothHindR}" fill="url(#${idPfx}-moth)"/>
  <path d="${p.mothBody}" fill="${bodyFill}"/>
</svg>
`;
}

function renderWordmark(mode = "dark") {
  const isDark = mode === "dark";
  const textColor = isDark ? "#F8FAFC" : "#0B1120";
  const pillBg = isDark ? "#1E293B" : "#FEF3C7";
  const pillBorder = isDark ? "#F59E0B" : "#D97706";
  const pillText = isDark ? "#FDE047" : "#92400E";
  const markInner = renderMark({ mode: isDark ? "dark" : "light", variant: "default", standalone: true })
    .replace(/^<svg[^>]*>/, `<g transform="translate(8,8) scale(0.75)">`)
    .replace(/<\/svg>\s*$/, `</g>`);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 282 64" fill="none" role="img" aria-label="Mothowl (/motou/) wordmark">
  ${markInner}
  <text x="66" y="42" fill="${textColor}" font-family="Geist Variable, Inter, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-size="30" font-weight="750" letter-spacing="-0.03em">Mothowl</text>
  <rect x="192" y="19" width="80" height="26" rx="13" fill="${pillBg}" stroke="${pillBorder}" stroke-opacity="0.55" stroke-width="1.2"/>
  <text x="232" y="36.5" text-anchor="middle" fill="${pillText}" font-family="Geist Mono Variable, ui-monospace, SFMono-Regular, Menlo, monospace" font-size="13.5" font-weight="600">/motou/</text>
</svg>
`;
}

function save(path, content) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content, "utf8");
}

save(join(brandDir, "mothowl-mark.svg"), renderMark({ mode: "dark", variant: "default" }));
save(join(brandDir, "mothowl-mark-light.svg"), renderMark({ mode: "light", variant: "default" }));
save(join(brandDir, "mothowl-mark-mono.svg"), renderMark({ mode: "mono", variant: "default" }));
save(join(brandDir, "mothowl-wordmark-dark.svg"), renderWordmark("dark"));
save(join(brandDir, "mothowl-wordmark-light.svg"), renderWordmark("light"));

save(join(publicDir, "logo.svg"), renderMark({ mode: "dark", variant: "default" }));
save(join(publicDir, "favicon.svg"), renderMark({ mode: "dark", variant: "favicon" }));

console.log("Generated Mothowl v3 negative-space brand suite in brand/ and site/public/");
