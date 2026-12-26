import o, * as e from "/_plugin-sdk/react.js";
// \0rolldown/runtime.js
var c = Object.defineProperty, u = Object.getOwnPropertyDescriptor, i = Object.getOwnPropertyNames, a = Object.prototype.hasOwnProperty, t = (e, t) => {
	let n = Object.setPrototypeOf({}, null);
	for (var r in e) c(n, r, {
		get: e[r],
		enumerable: !0
	});
	return t & 1 || c(n, Symbol.toStringTag, { value: "Module" }), t & 2 ? n : Object.preventExtensions(n);
}, s = (e, t, n, r) => {
	if (t && typeof t == "object" || typeof t == "function") for (let o of i(t)) !a.call(e, o) && o !== n && (r = u(t, o), c(e, o, {
		get: r && r.get && !r.configurable ? r.get : () => t[o],
		enumerable: !r || r.enumerable
	}));
	return e;
}, n = (e, t, n) => (s(e, t, "default"), n && s(n, t, "default")), 
// \0acahti-host/sidebar
l = /* @__PURE__ */ t({}, 2);
import * as r from "/_plugin-sdk/sidebar.js";
n(l, r);
// \0acahti-host/react
var d = /* @__PURE__ */ t({ default: () => o }, 2);
n(d, e);
// node_modules/lucide-react/dist/esm/shared/src/utils/toKebabCase.mjs
var f = (e) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(e) ? e : (e.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
// node_modules/lucide-react/dist/esm/shared/src/utils/toLucideIconData.mjs
function p(e, t, n = []) {
	if (t == null) throw Error("[lucide]: iconNode is required when icon name is used");
	return {
		name: f(e),
		size: 24,
		node: t,
		...n.length > 0 ? { aliases: n } : {}
	};
}
// node_modules/lucide-react/dist/esm/shared/src/utils/toCamelCase.mjs
var m = (e) => {
	let t = "", n = !1;
	for (let r of e) r === "-" || r === "_" || r <= " " ? n = t.length > 0 : (t.length === 0 ? t += r.toLowerCase() : t += n ? r.toUpperCase() : r, n = !1);
	return t;
}, 
// node_modules/lucide-react/dist/esm/shared/src/utils/toPascalCase.mjs
h = (e) => {
	let t = m(e);
	return t.charAt(0).toUpperCase() + t.slice(1);
}, 
// node_modules/lucide-react/dist/esm/shared/src/utils/mergeClasses.mjs
g = (...e) => {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) if (typeof n == "string") for (let e of n.split(/\s+/)) e && t.add(e);
	return [...t].join(" ");
}, 
// node_modules/lucide-react/dist/esm/shared/src/build/defaultAttributes.mjs
_ = {
	xmlns: "http://www.w3.org/2000/svg",
	width: 24,
	height: 24,
	viewBox: "0 0 24 24",
	fill: "none",
	stroke: "currentColor",
	"stroke-width": 2,
	"stroke-linecap": "round",
	"stroke-linejoin": "round"
};
// node_modules/lucide-react/dist/esm/shared/src/build/buildLucideIconNode.mjs
function v(e) {
	return e != null;
}
function y(e, t = {}) {
	let n = t.attributeNames ?? {}, r = (e) => n[e] ?? e, i = e.size ?? e.width ?? _.width, a = e.size ?? e.height ?? _.height, o = e.aliases?.filter((e) => typeof e == "string" && e.trim() !== "").map((e) => `lucide-${e}`) ?? [], s = [...e.name ? [`lucide-${e.name}`] : [], ...o], c = t.className?.split(" ").filter(Boolean) ?? [], l = t.includeDefaultClasses === !1 ? g(...c) : g("lucide", ...s, ...c), u = t.strokeWidth ?? _["stroke-width"];
	if (t.absoluteStrokeWidth) {
		let n = Number(u) * Number(e.size ?? e.width ?? _.width) / Number(t.size ?? t.width ?? _.width);
		Number.isFinite(n) && (u = n);
	}
	return [
		"svg",
		{
			...Object.entries(_).reduce((e, [t, n]) => (e[r(t)] = n, e), {}),
			..."color" in t && t.color && { [r("stroke")]: t.color },
			..."size" in t && v(t.size) && {
				[r("width")]: t.size,
				[r("height")]: t.size
			},
			..."width" in t && v(t.width) && { [r("width")]: t.width },
			..."height" in t && v(t.height) && { [r("height")]: t.height },
			[r("stroke-width")]: u,
			...l && { [r("class")]: l },
			[r("viewBox")]: `0 0 ${i} ${a}`,
			...t.hasA11yProp === !1 ? { [r("aria-hidden")]: "true" } : {},
			..."attributes" in t && t.attributes
		},
		e.node.map((e) => {
			let [n, i, a] = e, o = t.nonScalingStroke ? {
				[r("vector-effect")]: "non-scaling-stroke",
				...i
			} : i;
			return a ? [
				n,
				o,
				a
			] : [n, o];
		})
	];
}
// node_modules/lucide-react/dist/esm/shared/src/build/buildLucideIconForReact.mjs
function b(e, t = {}) {
	return y(e, {
		...t,
		attributeNames: {
			...t.attributeNames,
			class: "className",
			"stroke-width": "strokeWidth",
			"stroke-linecap": "strokeLinecap",
			"stroke-linejoin": "strokeLinejoin",
			"vector-effect": "vectorEffect"
		}
	});
}
// node_modules/lucide-react/dist/esm/shared/src/utils/hasA11yProp.mjs
var x = (e) => {
	if (typeof e != "object" || !e) return !1;
	for (let t in e) if (Object.prototype.hasOwnProperty.call(e, t) && (t.startsWith("aria-") || t === "role" || t === "title") && e[t] != null) return !0;
	return !1;
}, 
// node_modules/lucide-react/dist/esm/context.mjs
S = (0, d.createContext)({}), 
// node_modules/lucide-react/dist/esm/Icon.mjs
C = (0, d.forwardRef)(({ color: e, size: t, width: n, height: r, strokeWidth: i, absoluteStrokeWidth: a, nonScalingStroke: o, className: s = "", children: c, iconNode: l = [], icon: u = {
	node: l,
	aliases: [],
	size: 24
}, ...f }, p) => {
	let { size: m = 24, strokeWidth: h = 2, absoluteStrokeWidth: _ = !1, nonScalingStroke: v = !1, color: y = "currentColor", className: C = "" } = (0, d.useContext)(S) ?? {}, w = x(f), [T, E, D = []] = b(u, {
		color: e ?? y,
		width: n ?? t ?? m,
		height: r ?? t ?? m,
		strokeWidth: i ?? h,
		absoluteStrokeWidth: a ?? _,
		nonScalingStroke: o ?? v,
		className: g(C, s),
		hasA11yProp: w,
		attributes: f
	});
	return (0, d.createElement)(T, {
		ref: p,
		...E
	}, [...D.map(([e, t]) => (0, d.createElement)(e, t)), ...Array.isArray(c) ? c : [c]]);
});
// node_modules/lucide-react/dist/esm/createLucideIcon.mjs
function w(e, t = [], n = []) {
	let r = typeof e == "string" ? p(e, t, n) : e, i = (0, d.forwardRef)(({ className: e, ...t }, n) => (0, d.createElement)(C, {
		ref: n,
		icon: r,
		className: e,
		...t
	}));
	return r.name && (i.displayName = h(r.name)), i;
}
// node_modules/lucide-react/dist/esm/icons/activity.mjs
var T = {
	name: "activity",
	size: 24,
	node: [["path", {
		d: "M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2",
		key: "169zse"
	}]]
};
T.node;
var E = w(T), 
// node_modules/lucide-react/dist/esm/icons/bot.mjs
D = {
	name: "bot",
	size: 24,
	node: [
		["path", {
			d: "M12 8V4H8",
			key: "hb8ula"
		}],
		["rect", {
			width: "16",
			height: "12",
			x: "4",
			y: "8",
			rx: "2",
			key: "enze0r"
		}],
		["path", {
			d: "M2 14h2",
			key: "vft8re"
		}],
		["path", {
			d: "M20 14h2",
			key: "4cs60a"
		}],
		["path", {
			d: "M15 13v2",
			key: "1xurst"
		}],
		["path", {
			d: "M9 13v2",
			key: "rq6x2g"
		}]
	]
};
D.node;
var O = w(D), 
// node_modules/lucide-react/dist/esm/icons/chart-column.mjs
ee = {
	name: "chart-column",
	size: 24,
	node: [
		["path", {
			d: "M3 3v16a2 2 0 0 0 2 2h16",
			key: "c24i48"
		}],
		["path", {
			d: "M18 17V9",
			key: "2bz60n"
		}],
		["path", {
			d: "M13 17V5",
			key: "1frdt8"
		}],
		["path", {
			d: "M8 17v-3",
			key: "17ska0"
		}]
	],
	aliases: ["bar-chart-3"]
};
ee.node;
var te = w(ee), 
// node_modules/lucide-react/dist/esm/icons/circle-check.mjs
k = {
	name: "circle-check",
	size: 24,
	node: [["circle", {
		cx: "12",
		cy: "12",
		r: "10",
		key: "1mglay"
	}], ["path", {
		d: "m16 9-5.5 5.5L8 12",
		key: "xofnsj"
	}]],
	aliases: ["check-circle-2"]
};
k.node;
var ne = w(k), 
// node_modules/lucide-react/dist/esm/icons/circle-plus.mjs
re = {
	name: "circle-plus",
	size: 24,
	node: [
		["circle", {
			cx: "12",
			cy: "12",
			r: "10",
			key: "1mglay"
		}],
		["path", {
			d: "M8 12h8",
			key: "1wcyev"
		}],
		["path", {
			d: "M12 8v8",
			key: "napkw2"
		}]
	],
	aliases: ["plus-circle"]
};
re.node;
var A = w(re), 
// node_modules/lucide-react/dist/esm/icons/file-search.mjs
ie = {
	name: "file-search",
	size: 24,
	node: [
		["path", {
			d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z",
			key: "1oefj6"
		}],
		["path", {
			d: "M14 2v5a1 1 0 0 0 1 1h5",
			key: "wfsgrz"
		}],
		["circle", {
			cx: "11.5",
			cy: "14.5",
			r: "2.5",
			key: "1bq0ko"
		}],
		["path", {
			d: "M13.3 16.3 15 18",
			key: "2quom7"
		}]
	]
};
ie.node;
var ae = w(ie), 
// node_modules/lucide-react/dist/esm/icons/flask-conical.mjs
oe = {
	name: "flask-conical",
	size: 24,
	node: [
		["path", {
			d: "M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2",
			key: "18mbvz"
		}],
		["path", {
			d: "M6.453 15h11.094",
			key: "3shlmq"
		}],
		["path", {
			d: "M8.5 2h7",
			key: "csnxdl"
		}]
	]
};
oe.node;
var se = w(oe), 
// node_modules/lucide-react/dist/esm/icons/git-compare-arrows.mjs
ce = {
	name: "git-compare-arrows",
	size: 24,
	node: [
		["circle", {
			cx: "5",
			cy: "6",
			r: "3",
			key: "1qnov2"
		}],
		["path", {
			d: "M12 6h5a2 2 0 0 1 2 2v7",
			key: "1yj91y"
		}],
		["path", {
			d: "m15 9-3-3 3-3",
			key: "1lwv8l"
		}],
		["circle", {
			cx: "19",
			cy: "18",
			r: "3",
			key: "1qljk2"
		}],
		["path", {
			d: "M12 18H7a2 2 0 0 1-2-2V9",
			key: "16sdep"
		}],
		["path", {
			d: "m9 15 3 3-3 3",
			key: "1m3kbl"
		}]
	]
};
ce.node;
var le = w(ce), 
// node_modules/lucide-react/dist/esm/icons/radar.mjs
ue = {
	name: "radar",
	size: 24,
	node: [
		["path", {
			d: "M19.07 4.93A10 10 0 0 0 6.99 3.34",
			key: "z3du51"
		}],
		["path", {
			d: "M4 6h.01",
			key: "oypzma"
		}],
		["path", {
			d: "M2.29 9.62a10 10 0 1 0 19.02-1.27",
			key: "uxxui8"
		}],
		["path", {
			d: "M16.24 7.76a6 6 0 1 0-8.01 8.91",
			key: "3f92ms"
		}],
		["path", {
			d: "M12 18h.01",
			key: "mhygvu"
		}],
		["path", {
			d: "M17.99 11.66a6 6 0 0 1-2.22 5.01",
			key: "1a22kg"
		}],
		["circle", {
			cx: "12",
			cy: "12",
			r: "2",
			key: "1c9p78"
		}],
		["path", {
			d: "m13.41 10.59 5.66-5.66",
			key: "mhq4k0"
		}]
	]
};
ue.node;
var de = w(ue), 
// node_modules/lucide-react/dist/esm/icons/refresh-cw.mjs
et = {
	name: "refresh-cw",
	size: 24,
	node: [
		["path", {
			d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8",
			key: "v9h5vc"
		}],
		["path", {
			d: "M21 3v5h-5",
			key: "1q7to0"
		}],
		["path", {
			d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16",
			key: "3uifl3"
		}],
		["path", {
			d: "M8 16H3v5",
			key: "1cv678"
		}]
	]
};
et.node;
var j = w(et), 
// node_modules/lucide-react/dist/esm/icons/search-code.mjs
tt = {
	name: "search-code",
	size: 24,
	node: [
		["path", {
			d: "m13 13.5 2-2.5-2-2.5",
			key: "1rvxrh"
		}],
		["path", {
			d: "m21 21-4.3-4.3",
			key: "1qie3q"
		}],
		["path", {
			d: "M9 8.5 7 11l2 2.5",
			key: "6ffwbx"
		}],
		["circle", {
			cx: "11",
			cy: "11",
			r: "8",
			key: "4ej97u"
		}]
	]
};
tt.node;
var nt = w(tt), 
// node_modules/lucide-react/dist/esm/icons/shield-check.mjs
rt = {
	name: "shield-check",
	size: 24,
	node: [["path", {
		d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
		key: "oel41y"
	}], ["path", {
		d: "m9 12 2 2 4-4",
		key: "dzmm74"
	}]]
};
rt.node;
var M = w(rt), 
// node_modules/lucide-react/dist/esm/icons/shield-exclamation-point.mjs
N = {
	name: "shield-exclamation-point",
	size: 24,
	node: [
		["path", {
			d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
			key: "oel41y"
		}],
		["path", {
			d: "M12 8v4",
			key: "1got3b"
		}],
		["path", {
			d: "M12 16h.01",
			key: "1drbdi"
		}]
	],
	aliases: ["shield-alert"]
};
N.node;
var P = w(N), 
// node_modules/lucide-react/dist/esm/icons/shield-off.mjs
F = {
	name: "shield-off",
	size: 24,
	node: [
		["path", {
			d: "m2 2 20 20",
			key: "1ooewy"
		}],
		["path", {
			d: "M5 5a1 1 0 0 0-1 1v7c0 5 3.5 7.5 7.67 8.94a1 1 0 0 0 .67.01c2.35-.82 4.48-1.97 5.9-3.71",
			key: "1jlk70"
		}],
		["path", {
			d: "M9.309 3.652A12.3 12.3 0 0 0 11.24 2.28a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1v7a10 10 0 0 1-.08 1.264",
			key: "1nm52a"
		}]
	]
};
F.node;
var it = w(F), 
// node_modules/lucide-react/dist/esm/icons/square-check-big.mjs
I = {
	name: "square-check-big",
	size: 24,
	node: [["path", {
		d: "M21 10.656V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12.344",
		key: "2acyp4"
	}], ["path", {
		d: "m9 11 3 3L22 4",
		key: "1pflzl"
	}]],
	aliases: ["check-square"]
};
I.node;
var at = w(I), 
// node_modules/lucide-react/dist/esm/icons/triangle-exclamation-point.mjs
L = {
	name: "triangle-exclamation-point",
	size: 24,
	node: [
		["path", {
			d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",
			key: "wmoenq"
		}],
		["path", {
			d: "M12 9v4",
			key: "juzpu7"
		}],
		["path", {
			d: "M12 17h.01",
			key: "p32p05"
		}]
	],
	aliases: ["alert-triangle", "triangle-alert"]
};
L.node;
var ot = w(L), 
// node_modules/lucide-react/dist/esm/icons/volume-x.mjs
R = {
	name: "volume-x",
	size: 24,
	node: [
		["path", {
			d: "M11 4.702a.7.7 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.7.7 0 0 0 11 19.298z",
			key: "1p7khw"
		}],
		["path", {
			d: "m16.5 14.5 5-5",
			key: "cul3yw"
		}],
		["path", {
			d: "m16.5 9.5 5 5",
			key: "1akey5"
		}]
	]
};
R.node;
var st = w(R), 
// node_modules/lucide-react/dist/esm/icons/zap.mjs
ct = {
	name: "zap",
	size: 24,
	node: [["path", {
		d: "M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z",
		key: "1ozidm"
	}]]
};
ct.node;
var lt = w(ct), 
// \0acahti-host/router
z = /* @__PURE__ */ t({}, 2);
import * as ut from "/_plugin-sdk/router.js";
n(z, ut);
// \0acahti-host/sonner
var B = /* @__PURE__ */ t({}, 2);
import * as dt from "/_plugin-sdk/sonner.js";
n(B, dt);
// src/api.ts
var V = "/api/plugins/mothowl";
async function H(e, t) {
	let n = new Headers(t?.headers);
	n.has("Accept") || n.set("Accept", "application/json"), t?.body && !n.has("Content-Type") && n.set("Content-Type", "application/json");
	let r = await fetch(e, {
		...t,
		credentials: "same-origin",
		headers: n
	}), i = await r.text();
	if (!r.ok) {
		let e = i.slice(0, 200) || `HTTP ${r.status}`;
		try {
			let t = JSON.parse(i);
			typeof t.error == "string" ? e = t.error : t.error?.message && (e = t.error.message);
		} catch {}
		throw Error(e);
	}
	return i ? JSON.parse(i) : {};
}
function en() {
	return H(`${V}/overview`);
}
function tn() {
	return H(`${V}/omni`);
}
function nn() {
	return H(`${V}/inspect/run`, {
		method: "POST",
		body: JSON.stringify({})
	});
}
function rn() {
	return H(`${V}/optimize/run`, {
		method: "POST",
		body: JSON.stringify({})
	});
}
function an() {
	return H(`${V}/omni/sync`, {
		method: "POST",
		body: JSON.stringify({})
	});
}
function on(e) {
	return H(`${V}/logs/drilldown`, {
		method: "POST",
		body: JSON.stringify(e)
	});
}
function sn(e) {
	return H(`${V}/anomalies/link-item`, {
		method: "POST",
		body: JSON.stringify(e)
	});
}
function cn(e) {
	return H(`${V}/anomalies/mute`, {
		method: "POST",
		body: JSON.stringify(e)
	});
}
function ln(e) {
	return H(`${V}/rpc/mothowl_guard_check`, {
		method: "POST",
		body: JSON.stringify({ action: e })
	});
}
function un(e) {
	return H(`${V}/omni/settings`, {
		method: "PUT",
		body: JSON.stringify(e)
	});
}
// src/acahti-bridge.ts
async function dn() {
	try {
		let e = await fetch("/api/work/runner/status", {
			method: "GET",
			credentials: "same-origin",
			headers: { Accept: "application/json" }
		});
		if (!e.ok) return null;
		let t = await e.json();
		return {
			enabled: !!t.enabled,
			delegate_login: String(t.delegate_login ?? ""),
			agent: t.agent ? String(t.agent) : void 0,
			model: t.model ? String(t.model) : void 0
		};
	} catch {
		return null;
	}
}
async function er() {
	try {
		let e = await fetch("/api/work/item-approvals?source=mothowl_ops&page_size=50", {
			method: "GET",
			credentials: "same-origin",
			headers: { Accept: "application/json" }
		});
		if (!e.ok) return [];
		let t = await e.json();
		return Array.isArray(t.items) ? t.items : [];
	} catch {
		return [];
	}
}
async function U(e) {
	let t = {
		project: e.project || "platform",
		type: e.type,
		title: e.title.slice(0, 180),
		description: e.description
	};
	e.assigneeLogin && (t.assignee_login = e.assigneeLogin);
	let n = await fetch("/api/work/items", {
		method: "POST",
		credentials: "same-origin",
		headers: {
			"Content-Type": "application/json",
			Accept: "application/json"
		},
		body: JSON.stringify(t)
	});
	if (!n.ok) throw Error(`HTTP ${n.status}`);
	let r = await n.json(), i = r.id ?? r.item?.id ?? 0;
	if (!i) throw Error("missing item id");
	return await sn({
		acahti_item_id: i,
		task_id: e.taskId,
		dedup_key: e.dedupKey,
		title: e.title,
		target: e.target,
		category: e.category,
		autonomy_level: e.autonomyLevel
	}), i;
}
async function tr(e) {
	let t = await fetch("/api/work/item-approvals", {
		method: "POST",
		credentials: "same-origin",
		headers: {
			"Content-Type": "application/json",
			Accept: "application/json"
		},
		body: JSON.stringify({
			flow_key: "mothowl_l3_ops",
			project: e.project || "platform",
			source: "mothowl_ops",
			subject_type: "mothowl_guard",
			subject_key: e.dedupKey,
			subject_url: "/mothowl/governance",
			title: e.title.slice(0, 180),
			summary: e.summary,
			fields: [
				{
					label: e.labels.tier,
					value: e.autonomyLevel
				},
				{
					label: e.labels.action,
					value: e.action
				},
				{
					label: e.labels.target,
					value: e.target
				},
				{
					label: e.labels.blastRadius,
					value: e.blastRadius
				},
				{
					label: e.labels.evidence,
					value: e.evidence.slice(0, 400)
				}
			],
			payload: {
				dedup_key: e.dedupKey,
				action: e.action,
				target: e.target,
				autonomy_level: e.autonomyLevel
			}
		})
	});
	if (!t.ok) throw Error(`HTTP ${t.status}`);
	let n = await t.json(), r = n.approval ?? n, i = r.item_id ?? n.item?.id ?? 0, a = String(r.version ?? "v1");
	if (!i) throw Error("missing approval item id");
	return await sn({
		acahti_item_id: i,
		task_id: e.taskId,
		dedup_key: e.dedupKey,
		title: e.title,
		target: e.target,
		category: e.category,
		autonomy_level: e.autonomyLevel,
		approval_version: a
	}), {
		itemId: i,
		version: a
	};
}
// \0acahti-host/i18n
var nr = /* @__PURE__ */ t({}, 2);
import * as rr from "/_plugin-sdk/i18n.js";
n(nr, rr);
var W = {
	navGroup: "Mothowl",
	navOverview: "Overview",
	navLogs: "Log intelligence",
	navProbes: "Probes & Argos",
	navRepos: "Repo matrix",
	navGovernance: "Governance",
	titleOverview: "Fleet watch",
	titleLogs: "Log intelligence",
	titleProbes: "Probes & Argos",
	titleRepos: "Repository drift",
	titleGovernance: "Autonomy & approvals",
	subtitleOverview: "Zero-token sensing converged with Acahti items, approvals, and Benchyard Runner.",
	subtitleLogs: "Push-down SQL volumes, SHA-256 fingerprints, and redacted +-2m drill-down.",
	subtitleProbes: "Live HTTP, TCP, TLS horizon, and cluster checks linked to Argos.",
	subtitleRepos: "CI/CD compliance, branch hygiene, upstream drift, and post-release canaries.",
	subtitleGovernance: "Fail-closed L0-L3 guard, Benchyard Runner status, and Acahti L3 approvals.",
	actionInspect: "Inspect now",
	actionSyncOmni: "Sync Omni",
	actionRefresh: "Refresh",
	actionOpenArgos: "Open Argos",
	actionOpenMetrics: "Open Metrics",
	actionOpenApprovals: "Open Approvals",
	actionFileItem: "File item",
	actionDelegateRunner: "Delegate runner",
	actionRequestL3: "Request L3",
	actionMute14d: "Mute 14d",
	actionCheckGuard: "Classify",
	actionSaveSettings: "Save governor",
	actionOptimize: "Scan drift",
	statusAlive: "Patrol active",
	statusScanning: "Scanning: {op}",
	statusPass: "Healthy",
	statusFail: "Degraded",
	statusSkip: "Skipped",
	statusPending: "Pending",
	statusApproved: "Approved",
	statusRejected: "Rejected",
	statusCancelled: "Cancelled",
	metricOpenAnomalies: "Open anomalies",
	metricActiveRunner: "Active remediations",
	metricVerified: "Auto-verified",
	metricMinTls: "Min TLS horizon",
	metricMttr: "Avg MTTR",
	metricDays: "{days}d",
	metricSeconds: "{sec}s",
	metricDash: "—",
	governorTitle: "4-valve PR quota governor",
	governorDaily: "Daily dispatch {used}/{budget}",
	governorPerRepo: "Open PR cap {cap}/repo",
	governorCooldown: "Dismiss cooldown {days}d",
	anomaliesTitle: "Active anomalies",
	anomaliesEmpty: "All patrols clean. No active anomalies.",
	filterAll: "All",
	filterUnexpected: "Unexpected",
	filterExpired: "Expired baseline",
	filterSuppressed: "Suppressed",
	filterDrifted: "Drifted only",
	colTarget: "Target",
	colIssue: "Anomaly",
	colLevel: "Tier",
	colHits: "Hits",
	colItem: "Item",
	colActions: "Actions",
	colApp: "App",
	colCount: "Count",
	colFingerprint: "Fingerprint",
	colTemplate: "Template",
	colTicket: "Ticket",
	colStatus: "Status",
	colLatency: "Latency",
	colTls: "TLS",
	colRepo: "Repository",
	colBranch: "Branch",
	colHealth: "Health",
	colPolicy: "Policy issues",
	colVersion: "Version",
	volumesTitle: "15m app log volumes",
	volumesEmpty: "No log volume data yet.",
	fingerprintsTitle: "SHA-256 error fingerprints",
	fingerprintsEmpty: "No matching log fingerprints.",
	drilldownTitle: "Redacted +-2m context",
	drilldownLoading: "Fetching redacted log lines...",
	drilldownEmpty: "No log lines returned for this window.",
	drilldownHint: "Click any fingerprint row to fetch redacted +-2m context.",
	instancesTitle: "Core instances",
	probesTitle: "Active checks",
	probesEmpty: "No probe results recorded yet.",
	reposEmpty: "No repository snapshots available.",
	canariesTitle: "Post-release canaries",
	canariesEmpty: "No recent release canaries.",
	guardTitle: "L0-L3 autonomy guard check",
	guardPlaceholder: "Enter action (e.g. prod_deploy, open_pr, raw_sql_write)",
	guardUnattended: "Unattended allowed",
	guardApprovalReq: "Approval required",
	guardDenied: "Denied",
	runnerTitle: "Acahti Benchyard Runner",
	runnerEnabled: "Connected via {login}",
	runnerDisabled: "Not configured in this org",
	approvalsTitle: "L3 approvals in Acahti",
	approvalsEmpty: "No Mothowl L3 approvals submitted yet.",
	settingsTitle: "Governor settings (admin)",
	settingsReadOnly: "Administrator role required to change governor settings.",
	labelDailyBudget: "Daily dispatch budget",
	labelPerRepoCap: "Open PR cap per repo",
	labelCooldownDays: "Mute cooldown (days)",
	labelAutoHealL1: "Enable L1 safe heal",
	labelAutoDispatchL2: "Auto-dispatch L2 PR items",
	fieldTier: "Autonomy Tier",
	fieldAction: "Action",
	fieldTarget: "Target",
	fieldBlastRadius: "Blast Radius",
	fieldEvidence: "Evidence",
	blastRadiusDefault: "Production state mutation gated by human approval",
	toastInspectStarted: "Inspection started in background.",
	toastOptimizeStarted: "Drift scan started in background.",
	toastOmniStarted: "Omni sync started in background.",
	toastItemFiled: "Filed Acahti item I-{id}.",
	toastApprovalFiled: "Submitted L3 approval on I-{id} ({version}).",
	toastMuted: "Muted for {days} days.",
	toastSettingsSaved: "Governor settings saved.",
	toastError: "Request failed: {msg}",
	loading: "Loading Mothowl...",
	errorLoad: "Unable to load Mothowl data: {msg}",
	retry: "Retry",
	itemLinkLabel: "Open item I-{id}"
}, ir = {
	navGroup: "捕蛾枭",
	navOverview: "全景值守",
	navLogs: "日志指纹",
	navProbes: "探针与 Argos",
	navRepos: "仓群漂移",
	navGovernance: "自治与审批",
	titleOverview: "全景值守",
	titleLogs: "日志指纹",
	titleProbes: "探针与 Argos",
	titleRepos: "仓群漂移",
	titleGovernance: "自治与审批",
	subtitleOverview: "零 Token 感知全面收敛至 Acahti 事项、审批中心与 Benchyard Runner。",
	subtitleLogs: "SQL 下推日志量、SHA-256 错误指纹与 ±2 分钟脱敏上下文下钻。",
	subtitleProbes: "HTTP / TCP / TLS 证书水位与集群检查，直通内置 Argos。",
	subtitleRepos: "多仓 CI/CD 合规、分支卫生、上游漂移与发布后 5 分钟金丝雀。",
	subtitleGovernance: "L0-L3 自治门禁校验、Benchyard Runner 状态与 L3 审批记录。",
	actionInspect: "立即巡检",
	actionSyncOmni: "同步全域",
	actionRefresh: "刷新",
	actionOpenArgos: "打开 Argos",
	actionOpenMetrics: "打开度量",
	actionOpenApprovals: "打开审批中心",
	actionFileItem: "提事项",
	actionDelegateRunner: "派发 Runner",
	actionRequestL3: "发起 L3 审批",
	actionMute14d: "静默 14 天",
	actionCheckGuard: "校验级别",
	actionSaveSettings: "保存门禁配置",
	actionOptimize: "扫描漂移",
	statusAlive: "巡检守护中",
	statusScanning: "扫描中：{op}",
	statusPass: "健康",
	statusFail: "异常",
	statusSkip: "跳过",
	statusPending: "待审批",
	statusApproved: "已批准",
	statusRejected: "已驳回",
	statusCancelled: "已撤回",
	metricOpenAnomalies: "待处理异常",
	metricActiveRunner: "处置中",
	metricVerified: "自动验证闭合",
	metricMinTls: "最低 TLS 余量",
	metricMttr: "平均 MTTR",
	metricDays: "{days}天",
	metricSeconds: "{sec}秒",
	metricDash: "—",
	governorTitle: "四道防风暴 PR 配额阀门",
	governorDaily: "日派发 {used}/{budget}",
	governorPerRepo: "单仓上限 {cap} 个 PR",
	governorCooldown: "驳回冷却 {days} 天",
	anomaliesTitle: "当前活跃异常",
	anomaliesEmpty: "全部巡检正常，暂无活跃异常。",
	filterAll: "全部",
	filterUnexpected: "未预期",
	filterExpired: "基线已过期",
	filterSuppressed: "已抑噪",
	filterDrifted: "仅看漂移",
	colTarget: "目标",
	colIssue: "异常描述",
	colLevel: "自治级",
	colHits: "命中",
	colItem: "关联事项",
	colActions: "操作",
	colApp: "应用",
	colCount: "行数",
	colFingerprint: "指纹",
	colTemplate: "归并模板",
	colTicket: "豁免单",
	colStatus: "状态",
	colLatency: "耗时",
	colTls: "TLS",
	colRepo: "仓库",
	colBranch: "分支",
	colHealth: "健康分",
	colPolicy: "合规问题",
	colVersion: "轮次",
	volumesTitle: "近 15 分钟应用日志量",
	volumesEmpty: "暂无日志量数据。",
	fingerprintsTitle: "SHA-256 错误指纹",
	fingerprintsEmpty: "无匹配日志指纹。",
	drilldownTitle: "±2 分钟脱敏上下文",
	drilldownLoading: "正在拉取脱敏日志上下文...",
	drilldownEmpty: "该时间窗未返回日志。",
	drilldownHint: "点击任意指纹行即可拉取 ±2 分钟脱敏上下文。",
	instancesTitle: "核心实例矩阵",
	probesTitle: "主动探针检查",
	probesEmpty: "暂无探针记录。",
	reposEmpty: "暂无仓库快照。",
	canariesTitle: "发布后金丝雀",
	canariesEmpty: "暂无近期发布金丝雀。",
	guardTitle: "L0-L3 自治门禁校验",
	guardPlaceholder: "输入操作标识（如 prod_deploy、open_pr、raw_sql_write）",
	guardUnattended: "允许无人值守",
	guardApprovalReq: "需要人工审批",
	guardDenied: "禁止执行",
	runnerTitle: "Acahti Benchyard Runner",
	runnerEnabled: "已连接：{login}",
	runnerDisabled: "当前组织未配置 Runner",
	approvalsTitle: "Acahti L3 审批记录",
	approvalsEmpty: "暂无捕蛾枭 L3 审批记录。",
	settingsTitle: "防风暴配额设置（管理员）",
	settingsReadOnly: "仅管理员可修改配额阀门设置。",
	labelDailyBudget: "每日派发预算上限",
	labelPerRepoCap: "单仓 Open PR 上限",
	labelCooldownDays: "静默冷却天数",
	labelAutoHealL1: "启用 L1 安全自愈",
	labelAutoDispatchL2: "自动派发 L2 PR 事项",
	fieldTier: "自治等级",
	fieldAction: "动作",
	fieldTarget: "目标",
	fieldBlastRadius: "影响范围",
	fieldEvidence: "脱敏证据",
	blastRadiusDefault: "涉及生产状态变更，需人工会签审批",
	toastInspectStarted: "已在后台触发新一轮巡检。",
	toastOptimizeStarted: "已在后台启动仓群漂移扫描。",
	toastOmniStarted: "已在后台启动全域同步。",
	toastItemFiled: "已创建 Acahti 事项 I-{id}。",
	toastApprovalFiled: "已在 I-{id} 提交 L3 审批（{version}）。",
	toastMuted: "已静默 {days} 天。",
	toastSettingsSaved: "配额阀门设置已保存。",
	toastError: "请求失败：{msg}",
	loading: "正在加载捕蛾枭...",
	errorLoad: "无法加载捕蛾枭数据：{msg}",
	retry: "重试",
	itemLinkLabel: "打开事项 I-{id}"
}, 
// \0acahti-host/jsx-runtime
G = /* @__PURE__ */ t({}, 2);
import * as ar from "/_plugin-sdk/jsx-runtime.js";
n(G, ar);
// src/i18n/index.tsx
var or = {
	en: W,
	zh: ir
}, sr = (0, d.createContext)((e) => W[e] ?? e);
function cr({ children: e }) {
	let t = (0, nr.useLocale)() === "zh" ? or.zh : or.en, n = (0, d.useCallback)((e, n) => {
		let r = t[e] ?? W[e] ?? e;
		if (n) for (let [e, t] of Object.entries(n)) r = r.replaceAll(`{${e}}`, String(t));
		return r;
	}, [t]);
	return /* @__PURE__ */ (0, G.jsx)(sr.Provider, {
		value: n,
		children: e
	});
}
function K() {
	return (0, d.useContext)(sr);
}
// src/context.tsx
var q = (0, d.createContext)(null);
function lr({ children: e }) {
	let t = K(), n = (0, z.useNavigate)(), r = (0, z.useLocation)(), [i, a] = (0, d.useState)(null), [o, s] = (0, d.useState)(null), [c, l] = (0, d.useState)(null), [u, f] = (0, d.useState)([]), [p, m] = (0, d.useState)(!0), [h, g] = (0, d.useState)(""), _ = (0, d.useCallback)(async () => {
		try {
			let [e, t, n, r] = await Promise.all([
				en(),
				tn().catch(() => null),
				dn(),
				er()
			]);
			a(e), t && s(t), l(n), f(r), g("");
		} catch (e) {
			g(e.message || "unknown error");
		} finally {
			m(!1);
		}
	}, []);
	(0, d.useEffect)(() => {
		_();
	}, [_]), (0, d.useEffect)(() => {
		if (!i?.busy_op) return;
		let e = window.setInterval(() => {
			_();
		}, 3e3);
		return () => window.clearInterval(e);
	}, [i?.busy_op, _]);
	let v = (0, d.useCallback)((e) => {
		let t = new URLSearchParams(r.search), i = !!t.get("item");
		t.set("item", String(e)), n({
			pathname: r.pathname,
			search: `?${t.toString()}`
		}, {
			replace: i,
			state: {
				...r.state,
				itemPreview: !0
			}
		});
	}, [
		r.pathname,
		r.search,
		r.state,
		n
	]), y = (0, d.useCallback)(async () => {
		try {
			await nn(), B.toast.success(t("toastInspectStarted")), await _();
		} catch (e) {
			B.toast.error(t("toastError", { msg: e.message }));
		}
	}, [_, t]), b = (0, d.useCallback)(async () => {
		try {
			await rn(), B.toast.success(t("toastOptimizeStarted")), await _();
		} catch (e) {
			B.toast.error(t("toastError", { msg: e.message }));
		}
	}, [_, t]), x = (0, d.useCallback)(async () => {
		try {
			await an(), B.toast.success(t("toastOmniStarted")), await _();
		} catch (e) {
			B.toast.error(t("toastError", { msg: e.message }));
		}
	}, [_, t]), S = (0, d.useCallback)(async (e, n) => {
		try {
			let r = e.category.includes("log") || e.category.includes("probe") ? "bug" : "ops", i = await U({
				taskId: e.id,
				dedupKey: e.dedup_key,
				project: e.resolved_project || "platform",
				type: r,
				title: `[${e.target}] ${e.title}`,
				description: `${e.detail}

- Tier: ${e.autonomy_level}
- Category: ${e.category}
- Dedup: \`${e.dedup_key}\`
- Hits: ${e.hit_count}`,
				target: e.target,
				category: e.category,
				autonomyLevel: e.autonomy_level,
				assigneeLogin: n && c?.enabled ? c.delegate_login : void 0
			});
			B.toast.success(t("toastItemFiled", { id: i })), await _(), v(i);
		} catch (e) {
			B.toast.error(t("toastError", { msg: e.message }));
		}
	}, [
		v,
		_,
		c,
		t
	]), C = (0, d.useCallback)(async (e, n) => {
		try {
			let r = e.fingerprint.slice(0, 12), i = `log-fp:${e.app}:${e.fingerprint}`, a = `[${e.app}] Unexpected log fingerprint ${r}`, o = e.template || e.sample || "", s = await U({
				dedupKey: i,
				project: "platform",
				type: "bug",
				title: a,
				description: `- Bucket: ${n}
- App: \`${e.app}\`
- Fingerprint: \`${e.fingerprint}\`
- Count: ${e.count}

${o}`,
				target: e.app,
				category: "log-fingerprint",
				autonomyLevel: "L2_GITOPS_PR",
				assigneeLogin: c?.enabled ? c.delegate_login : void 0
			});
			B.toast.success(t("toastItemFiled", { id: s })), await _(), v(s);
		} catch (e) {
			B.toast.error(t("toastError", { msg: e.message }));
		}
	}, [
		v,
		_,
		c,
		t
	]), w = (0, d.useCallback)(async (e, n, r) => {
		try {
			let i = `repo-drift:${e}`, a = `[${e}] Policy & drift remediation (${n})`, o = await U({
				dedupKey: i,
				project: "platform",
				type: "ops",
				title: a,
				description: r.length > 0 ? r.map((e) => `- ${e}`).join("\n") : a,
				target: e,
				category: "policy-bundle",
				autonomyLevel: "L2_GITOPS_PR",
				assigneeLogin: c?.enabled ? c.delegate_login : void 0
			});
			B.toast.success(t("toastItemFiled", { id: o })), await _(), v(o);
		} catch (e) {
			B.toast.error(t("toastError", { msg: e.message }));
		}
	}, [
		v,
		_,
		c,
		t
	]), T = (0, d.useCallback)(async (e) => {
		try {
			let { itemId: n, version: r } = await tr({
				taskId: e.task?.id,
				dedupKey: e.dedupKey,
				project: e.task?.resolved_project || "platform",
				title: e.title,
				summary: e.evidence.slice(0, 300),
				action: e.action,
				target: e.target,
				category: e.task?.category || "ops",
				autonomyLevel: "L3_HUMAN_APPROVAL",
				evidence: e.evidence,
				blastRadius: t("blastRadiusDefault"),
				labels: {
					tier: t("fieldTier"),
					action: t("fieldAction"),
					target: t("fieldTarget"),
					blastRadius: t("fieldBlastRadius"),
					evidence: t("fieldEvidence")
				}
			});
			B.toast.success(t("toastApprovalFiled", {
				id: n,
				version: r
			})), await _(), v(n);
		} catch (e) {
			B.toast.error(t("toastError", { msg: e.message }));
		}
	}, [
		v,
		_,
		t
	]), E = (0, d.useCallback)(async (e) => {
		try {
			let n = o?.settings.dismiss_cooldown_days ?? 14;
			await cn({
				task_id: e.id,
				dedup_key: e.dedup_key,
				days: n
			}), B.toast.success(t("toastMuted", { days: n })), await _();
		} catch (e) {
			B.toast.error(t("toastError", { msg: e.message }));
		}
	}, [
		o?.settings.dismiss_cooldown_days,
		_,
		t
	]);
	return /* @__PURE__ */ (0, G.jsx)(q.Provider, {
		value: {
			overview: i,
			omni: o,
			runner: c,
			approvals: u,
			loading: p,
			error: h,
			refresh: _,
			startInspect: y,
			startOptimize: b,
			startOmniSync: x,
			fileItemForTask: S,
			fileItemForFingerprint: C,
			fileItemForRepo: w,
			submitL3Approval: T,
			muteTaskItem: E,
			openItemDrawer: v
		},
		children: e
	});
}
function J() {
	let e = (0, d.useContext)(q);
	if (!e) throw Error("useMothowlData must be used inside MothowlDataProvider");
	return e;
}
// \0acahti-host/session
var Y = /* @__PURE__ */ t({}, 2);
import * as ur from "/_plugin-sdk/session.js";
n(Y, ur);
// src/views/badges.tsx
function X({ status: e }) {
	let t = K(), n = e.toLowerCase();
	return n === "pass" || n === "approved" || n === "ok" ? /* @__PURE__ */ (0, G.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300",
		children: [/* @__PURE__ */ (0, G.jsx)(ne, { className: "size-3" }), t(n === "approved" ? "statusApproved" : "statusPass")]
	}) : n === "fail" || n === "rejected" || n === "error" ? /* @__PURE__ */ (0, G.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-destructive/12 px-2 py-0.5 text-[11px] font-medium text-destructive",
		children: [/* @__PURE__ */ (0, G.jsx)(ot, { className: "size-3" }), t(n === "rejected" ? "statusRejected" : "statusFail")]
	}) : n === "pending" ? /* @__PURE__ */ (0, G.jsx)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-300",
		children: t("statusPending")
	}) : n === "cancelled" ? /* @__PURE__ */ (0, G.jsx)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground",
		children: t("statusCancelled")
	}) : /* @__PURE__ */ (0, G.jsx)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground",
		children: t("statusSkip")
	});
}
function dr({ level: e }) {
	let t = e.toUpperCase();
	return t === "BLOCKED" ? /* @__PURE__ */ (0, G.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-md border border-destructive/30 bg-destructive/10 px-1.5 py-0.5 font-mono text-[11px] font-medium text-destructive",
		children: [/* @__PURE__ */ (0, G.jsx)(it, { className: "size-3" }), "BLOCKED"]
	}) : t === "L3_HUMAN_APPROVAL" ? /* @__PURE__ */ (0, G.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-md border border-amber-500/35 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[11px] font-medium text-amber-700 dark:text-amber-300",
		children: [/* @__PURE__ */ (0, G.jsx)(P, { className: "size-3" }), "L3"]
	}) : t === "L2_GITOPS_PR" ? /* @__PURE__ */ (0, G.jsx)("span", {
		className: "inline-flex items-center gap-1 rounded-md border border-primary/30 bg-primary/10 px-1.5 py-0.5 font-mono text-[11px] font-medium text-primary",
		children: "L2"
	}) : /* @__PURE__ */ (0, G.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[11px] font-medium text-emerald-700 dark:text-emerald-300",
		children: [/* @__PURE__ */ (0, G.jsx)(M, { className: "size-3" }), t === "L1_SAFE_HEAL" ? "L1" : "L0"]
	});
}
function Z({ itemId: e }) {
	let t = K();
	return e ? /* @__PURE__ */ (0, G.jsxs)(z.Link, {
		to: `/items/${e}`,
		"aria-label": t("itemLinkLabel", { id: e }),
		className: "inline-flex items-center rounded-md border border-border bg-muted/50 px-1.5 py-0.5 font-mono text-xs font-medium text-foreground hover:border-ring hover:bg-accent",
		children: ["I-", e]
	}) : /* @__PURE__ */ (0, G.jsx)("span", {
		className: "text-xs text-muted-foreground",
		children: "—"
	});
}
function Q({ label: e, onClick: t, disabled: n, children: r }) {
	return /* @__PURE__ */ (0, G.jsx)("button", {
		type: "button",
		title: e,
		"aria-label": e,
		disabled: n,
		onClick: t,
		className: "inline-flex size-8 items-center justify-center rounded-md border border-input bg-background text-foreground transition-colors hover:bg-accent disabled:opacity-50",
		children: r
	});
}
// src/views/governance.tsx
function ei() {
	let e = K(), { me: t } = (0, Y.useSession)(), { omni: n, runner: r, approvals: i, refresh: a } = J(), [o, s] = (0, d.useState)("prod_deploy"), [c, l] = (0, d.useState)(null), [u, f] = (0, d.useState)(n?.settings.daily_dispatch_budget ?? 3), [p, m] = (0, d.useState)(n?.settings.per_repo_open_pr_cap ?? 1), [h, g] = (0, d.useState)(n?.settings.dismiss_cooldown_days ?? 14), [_, v] = (0, d.useState)(n?.settings.auto_heal_l1 ?? !0), [y, b] = (0, d.useState)(n?.settings.auto_dispatch_l2 ?? !1);
	(0, d.useEffect)(() => {
		n?.settings && (f(n.settings.daily_dispatch_budget), m(n.settings.per_repo_open_pr_cap), g(n.settings.dismiss_cooldown_days), v(n.settings.auto_heal_l1), b(n.settings.auto_dispatch_l2));
	}, [n?.settings]);
	async function x(t) {
		t.preventDefault();
		try {
			let e = await ln(o.trim());
			l(e);
		} catch (t) {
			B.toast.error(e("toastError", { msg: t.message }));
		}
	}
	async function S(t) {
		t.preventDefault();
		try {
			await un({
				daily_dispatch_budget: Number(u),
				per_repo_open_pr_cap: Number(p),
				dismiss_cooldown_days: Number(h),
				auto_heal_l1: _,
				auto_dispatch_l2: y
			}), B.toast.success(e("toastSettingsSaved")), await a();
		} catch (t) {
			B.toast.error(e("toastError", { msg: t.message }));
		}
	}
	return /* @__PURE__ */ (0, G.jsxs)("div", {
		className: "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 lg:p-6",
		children: [
			/* @__PURE__ */ (0, G.jsxs)("header", {
				className: "flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3",
				children: [/* @__PURE__ */ (0, G.jsxs)("div", { children: [/* @__PURE__ */ (0, G.jsx)("h1", {
					className: "text-base font-semibold tracking-tight",
					children: e("titleGovernance")
				}), /* @__PURE__ */ (0, G.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: e("subtitleGovernance")
				})] }), /* @__PURE__ */ (0, G.jsx)(z.Link, {
					to: "/approvals",
					title: e("actionOpenApprovals"),
					"aria-label": e("actionOpenApprovals"),
					className: "inline-flex size-8 items-center justify-center rounded-md border border-input bg-background text-foreground hover:bg-accent",
					children: /* @__PURE__ */ (0, G.jsx)(at, { className: "size-4" })
				})]
			}),
			/* @__PURE__ */ (0, G.jsxs)("div", {
				className: "grid grid-cols-1 gap-4 lg:grid-cols-2",
				children: [/* @__PURE__ */ (0, G.jsxs)("section", {
					className: "rounded-lg border border-border bg-card p-4",
					children: [
						/* @__PURE__ */ (0, G.jsxs)("h2", {
							className: "flex items-center gap-1.5 text-sm font-medium",
							children: [/* @__PURE__ */ (0, G.jsx)(M, { className: "size-4" }), e("guardTitle")]
						}),
						/* @__PURE__ */ (0, G.jsxs)("form", {
							onSubmit: (e) => void x(e),
							className: "mt-3 flex gap-2",
							children: [/* @__PURE__ */ (0, G.jsx)("input", {
								type: "text",
								value: o,
								onChange: (e) => s(e.target.value),
								placeholder: e("guardPlaceholder"),
								className: "min-w-0 flex-1 rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
							}), /* @__PURE__ */ (0, G.jsx)("button", {
								type: "submit",
								className: "rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90",
								children: e("actionCheckGuard")
							})]
						}),
						c ? /* @__PURE__ */ (0, G.jsxs)("div", {
							className: "mt-3 space-y-1.5 rounded-md border border-border bg-muted/40 p-3 text-xs",
							children: [/* @__PURE__ */ (0, G.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2",
								children: [
									/* @__PURE__ */ (0, G.jsx)(dr, { level: c.level }),
									/* @__PURE__ */ (0, G.jsx)("span", {
										className: "font-mono",
										children: c.action
									}),
									/* @__PURE__ */ (0, G.jsx)("span", {
										className: "text-muted-foreground",
										children: c.level === "BLOCKED" ? e("guardDenied") : c.requires_approval ? e("guardApprovalReq") : e("guardUnattended")
									})
								]
							}), /* @__PURE__ */ (0, G.jsx)("p", {
								className: "text-muted-foreground",
								children: c.reason
							})]
						}) : null
					]
				}), /* @__PURE__ */ (0, G.jsxs)("section", {
					className: "rounded-lg border border-border bg-card p-4",
					children: [
						/* @__PURE__ */ (0, G.jsxs)("h2", {
							className: "flex items-center gap-1.5 text-sm font-medium",
							children: [/* @__PURE__ */ (0, G.jsx)(O, { className: "size-4" }), e("runnerTitle")]
						}),
						/* @__PURE__ */ (0, G.jsx)("p", {
							className: "mt-2 text-xs text-muted-foreground",
							children: r?.enabled ? e("runnerEnabled", { login: r.delegate_login }) : e("runnerDisabled")
						}),
						r?.enabled && (r.agent || r.model) ? /* @__PURE__ */ (0, G.jsx)("div", {
							className: "mt-2 font-mono text-[11px] text-muted-foreground",
							children: [r.agent, r.model].filter(Boolean).join(" · ")
						}) : null
					]
				})]
			}),
			/* @__PURE__ */ (0, G.jsxs)("section", {
				className: "min-w-0 rounded-lg border border-border bg-card",
				children: [/* @__PURE__ */ (0, G.jsx)("div", {
					className: "border-b border-border px-3 py-2.5 text-sm font-medium",
					children: e("approvalsTitle")
				}), i.length === 0 ? /* @__PURE__ */ (0, G.jsx)("p", {
					className: "px-3 py-6 text-center text-xs text-muted-foreground",
					children: e("approvalsEmpty")
				}) : /* @__PURE__ */ (0, G.jsx)("div", {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ (0, G.jsxs)("table", {
						className: "w-full min-w-[560px] text-left text-xs",
						children: [/* @__PURE__ */ (0, G.jsx)("thead", {
							className: "border-b border-border bg-muted/40 text-muted-foreground",
							children: /* @__PURE__ */ (0, G.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, G.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colItem")
								}),
								/* @__PURE__ */ (0, G.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colVersion")
								}),
								/* @__PURE__ */ (0, G.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colIssue")
								}),
								/* @__PURE__ */ (0, G.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colStatus")
								})
							] })
						}), /* @__PURE__ */ (0, G.jsx)("tbody", {
							className: "divide-y divide-border",
							children: i.map((e) => /* @__PURE__ */ (0, G.jsxs)("tr", {
								className: "hover:bg-muted/30",
								children: [
									/* @__PURE__ */ (0, G.jsx)("td", {
										className: "px-3 py-2",
										children: /* @__PURE__ */ (0, G.jsx)(Z, { itemId: e.item_id })
									}),
									/* @__PURE__ */ (0, G.jsx)("td", {
										className: "px-3 py-2 font-mono",
										children: e.version
									}),
									/* @__PURE__ */ (0, G.jsx)("td", {
										className: "px-3 py-2 font-medium",
										children: e.title
									}),
									/* @__PURE__ */ (0, G.jsx)("td", {
										className: "px-3 py-2",
										children: /* @__PURE__ */ (0, G.jsx)(X, { status: e.status })
									})
								]
							}, `${e.item_id}-${e.version}`))
						})]
					})
				})]
			}),
			/* @__PURE__ */ (0, G.jsxs)("section", {
				className: "rounded-lg border border-border bg-card p-4",
				children: [/* @__PURE__ */ (0, G.jsx)("h2", {
					className: "text-sm font-medium",
					children: e("settingsTitle")
				}), t?.admin ? /* @__PURE__ */ (0, G.jsxs)("form", {
					onSubmit: (e) => void S(e),
					className: "mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3",
					children: [
						/* @__PURE__ */ (0, G.jsxs)("label", {
							className: "flex flex-col gap-1 text-xs",
							children: [/* @__PURE__ */ (0, G.jsx)("span", {
								className: "text-muted-foreground",
								children: e("labelDailyBudget")
							}), /* @__PURE__ */ (0, G.jsx)("input", {
								type: "number",
								min: 0,
								max: 50,
								value: u,
								onChange: (e) => f(Number(e.target.value)),
								className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
							})]
						}),
						/* @__PURE__ */ (0, G.jsxs)("label", {
							className: "flex flex-col gap-1 text-xs",
							children: [/* @__PURE__ */ (0, G.jsx)("span", {
								className: "text-muted-foreground",
								children: e("labelPerRepoCap")
							}), /* @__PURE__ */ (0, G.jsx)("input", {
								type: "number",
								min: 1,
								max: 10,
								value: p,
								onChange: (e) => m(Number(e.target.value)),
								className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
							})]
						}),
						/* @__PURE__ */ (0, G.jsxs)("label", {
							className: "flex flex-col gap-1 text-xs",
							children: [/* @__PURE__ */ (0, G.jsx)("span", {
								className: "text-muted-foreground",
								children: e("labelCooldownDays")
							}), /* @__PURE__ */ (0, G.jsx)("input", {
								type: "number",
								min: 1,
								max: 90,
								value: h,
								onChange: (e) => g(Number(e.target.value)),
								className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
							})]
						}),
						/* @__PURE__ */ (0, G.jsxs)("label", {
							className: "flex items-center gap-2 text-xs",
							children: [/* @__PURE__ */ (0, G.jsx)("input", {
								type: "checkbox",
								checked: _,
								onChange: (e) => v(e.target.checked)
							}), /* @__PURE__ */ (0, G.jsx)("span", { children: e("labelAutoHealL1") })]
						}),
						/* @__PURE__ */ (0, G.jsxs)("label", {
							className: "flex items-center gap-2 text-xs",
							children: [/* @__PURE__ */ (0, G.jsx)("input", {
								type: "checkbox",
								checked: y,
								onChange: (e) => b(e.target.checked)
							}), /* @__PURE__ */ (0, G.jsx)("span", { children: e("labelAutoDispatchL2") })]
						}),
						/* @__PURE__ */ (0, G.jsx)("div", {
							className: "flex items-center justify-end",
							children: /* @__PURE__ */ (0, G.jsx)("button", {
								type: "submit",
								className: "rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90",
								children: e("actionSaveSettings")
							})
						})
					]
				}) : /* @__PURE__ */ (0, G.jsx)("p", {
					className: "mt-2 text-xs text-muted-foreground",
					children: e("settingsReadOnly")
				})]
			})
		]
	});
}
function ti() {
	let e = K(), { overview: t, runner: n, refresh: r, fileItemForFingerprint: i } = J(), [a, o] = (0, d.useState)("all"), [s, c] = (0, d.useState)(null), [l, u] = (0, d.useState)(!1), [f, p] = (0, d.useState)(""), [m, h] = (0, d.useState)([]), g = t?.latest_inspection?.findings, _ = g?.volumes ?? [], v = g?.noise_evaluation ?? {}, y = [
		...(v.unexpected ?? []).map((e) => ({
			bucket: "unexpected",
			cluster: e
		})),
		...(v.expired ?? []).map((e) => ({
			bucket: "expired",
			cluster: e
		})),
		...(v.suppressed ?? []).map((e) => ({
			bucket: "suppressed",
			cluster: e
		}))
	].filter((e) => a === "all" || e.bucket === a);
	async function b(e) {
		c(e), u(!0), p(""), h([]);
		try {
			let t = await on({
				app: e.app,
				around_ts: e.last_ts ? Math.floor(e.last_ts) : void 0,
				window_s: 120
			});
			h(t.lines ?? []);
		} catch (e) {
			p(e.message || "failed");
		} finally {
			u(!1);
		}
	}
	return /* @__PURE__ */ (0, G.jsxs)("div", {
		className: "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 lg:p-6",
		children: [
			/* @__PURE__ */ (0, G.jsxs)("header", {
				className: "flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3",
				children: [/* @__PURE__ */ (0, G.jsxs)("div", { children: [/* @__PURE__ */ (0, G.jsx)("h1", {
					className: "text-base font-semibold tracking-tight",
					children: e("titleLogs")
				}), /* @__PURE__ */ (0, G.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: e("subtitleLogs")
				})] }), /* @__PURE__ */ (0, G.jsx)(Q, {
					label: e("actionRefresh"),
					onClick: () => void r(),
					children: /* @__PURE__ */ (0, G.jsx)(j, { className: "size-4" })
				})]
			}),
			/* @__PURE__ */ (0, G.jsxs)("div", {
				className: "grid grid-cols-1 gap-4 lg:grid-cols-2",
				children: [/* @__PURE__ */ (0, G.jsxs)("section", {
					className: "min-w-0 rounded-lg border border-border bg-card",
					children: [/* @__PURE__ */ (0, G.jsx)("div", {
						className: "border-b border-border px-3 py-2.5 text-sm font-medium",
						children: e("volumesTitle")
					}), _.length === 0 ? /* @__PURE__ */ (0, G.jsx)("p", {
						className: "px-3 py-6 text-center text-xs text-muted-foreground",
						children: e("volumesEmpty")
					}) : /* @__PURE__ */ (0, G.jsx)("div", {
						className: "divide-y divide-border text-xs",
						children: _.slice(0, 12).map((e) => /* @__PURE__ */ (0, G.jsxs)("div", {
							className: "flex items-center justify-between gap-2 px-3 py-2",
							children: [/* @__PURE__ */ (0, G.jsx)("span", {
								className: "truncate font-mono",
								children: e.app
							}), /* @__PURE__ */ (0, G.jsx)("span", {
								className: "font-mono text-muted-foreground",
								children: e.count.toLocaleString()
							})]
						}, e.app))
					})]
				}), /* @__PURE__ */ (0, G.jsxs)("section", {
					className: "min-w-0 rounded-lg border border-border bg-card",
					children: [/* @__PURE__ */ (0, G.jsxs)("div", {
						className: "flex items-center justify-between border-b border-border px-3 py-2.5",
						children: [/* @__PURE__ */ (0, G.jsx)("span", {
							className: "text-sm font-medium",
							children: e("drilldownTitle")
						}), s ? /* @__PURE__ */ (0, G.jsx)("span", {
							className: "font-mono text-[11px] text-muted-foreground",
							children: s.app
						}) : null]
					}), /* @__PURE__ */ (0, G.jsx)("div", {
						className: "p-3 text-xs",
						children: s ? l ? /* @__PURE__ */ (0, G.jsx)("p", {
							className: "text-muted-foreground",
							children: e("drilldownLoading")
						}) : f ? /* @__PURE__ */ (0, G.jsx)("p", {
							className: "text-destructive",
							children: f
						}) : m.length === 0 ? /* @__PURE__ */ (0, G.jsx)("p", {
							className: "text-muted-foreground",
							children: e("drilldownEmpty")
						}) : /* @__PURE__ */ (0, G.jsx)("div", {
							className: "max-h-60 space-y-1 overflow-y-auto rounded-md bg-muted/40 p-2 font-mono text-[11px]",
							children: m.map((e, t) => /* @__PURE__ */ (0, G.jsxs)("div", {
								className: "break-all",
								children: [
									/* @__PURE__ */ (0, G.jsx)("span", {
										className: "text-muted-foreground",
										children: e.timestamp
									}),
									" ",
									/* @__PURE__ */ (0, G.jsx)("span", { children: e.line })
								]
							}, `${e.timestamp}-${t}`))
						}) : /* @__PURE__ */ (0, G.jsx)("p", {
							className: "text-muted-foreground",
							children: e("drilldownHint")
						})
					})]
				})]
			}),
			/* @__PURE__ */ (0, G.jsxs)("section", {
				className: "min-w-0 rounded-lg border border-border bg-card",
				children: [/* @__PURE__ */ (0, G.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-2.5",
					children: [/* @__PURE__ */ (0, G.jsx)("h2", {
						className: "text-sm font-medium",
						children: e("fingerprintsTitle")
					}), /* @__PURE__ */ (0, G.jsx)("div", {
						className: "flex flex-wrap items-center gap-1",
						children: [
							"all",
							"unexpected",
							"expired",
							"suppressed"
						].map((t) => /* @__PURE__ */ (0, G.jsx)("button", {
							type: "button",
							onClick: () => o(t),
							className: `rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${a === t ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"}`,
							children: e(t === "all" ? "filterAll" : t === "unexpected" ? "filterUnexpected" : t === "expired" ? "filterExpired" : "filterSuppressed")
						}, t))
					})]
				}), y.length === 0 ? /* @__PURE__ */ (0, G.jsx)("p", {
					className: "px-3 py-8 text-center text-xs text-muted-foreground",
					children: e("fingerprintsEmpty")
				}) : /* @__PURE__ */ (0, G.jsx)("div", {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ (0, G.jsxs)("table", {
						className: "w-full min-w-[680px] text-left text-xs",
						children: [/* @__PURE__ */ (0, G.jsx)("thead", {
							className: "border-b border-border bg-muted/40 text-muted-foreground",
							children: /* @__PURE__ */ (0, G.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, G.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colApp")
								}),
								/* @__PURE__ */ (0, G.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colStatus")
								}),
								/* @__PURE__ */ (0, G.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colCount")
								}),
								/* @__PURE__ */ (0, G.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colFingerprint")
								}),
								/* @__PURE__ */ (0, G.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colTemplate")
								}),
								/* @__PURE__ */ (0, G.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colTicket")
								}),
								/* @__PURE__ */ (0, G.jsx)("th", {
									className: "px-3 py-2 text-right font-medium",
									children: e("colActions")
								})
							] })
						}), /* @__PURE__ */ (0, G.jsx)("tbody", {
							className: "divide-y divide-border",
							children: y.map(({ bucket: t, cluster: r }) => {
								let a = (
								// src/views/logs.tsx
								function(e) {
									if (!e) return null;
									let t = e.match(/^(?:I-)?(\d+)$/i);
									return t ? Number(t[1]) : null;
								})(r.ticket), o = t === "expired";
								return /* @__PURE__ */ (0, G.jsxs)("tr", {
									onClick: () => void b(r),
									className: `cursor-pointer hover:bg-muted/40 ${o ? "bg-amber-500/8" : ""}`,
									children: [
										/* @__PURE__ */ (0, G.jsx)("td", {
											className: "px-3 py-2 font-mono text-[11px]",
											children: r.app
										}),
										/* @__PURE__ */ (0, G.jsx)("td", {
											className: "px-3 py-2",
											children: /* @__PURE__ */ (0, G.jsx)("span", {
												className: `rounded-full px-2 py-0.5 text-[11px] font-medium ${t === "unexpected" ? "bg-destructive/12 text-destructive" : o ? "bg-amber-500/20 text-amber-800 dark:text-amber-200" : "bg-muted text-muted-foreground"}`,
												children: e(t === "unexpected" ? "filterUnexpected" : o ? "filterExpired" : "filterSuppressed")
											})
										}),
										/* @__PURE__ */ (0, G.jsx)("td", {
											className: "px-3 py-2 font-mono",
											children: r.count
										}),
										/* @__PURE__ */ (0, G.jsx)("td", {
											className: "px-3 py-2 font-mono text-[11px] text-muted-foreground",
											children: r.fingerprint.slice(0, 12)
										}),
										/* @__PURE__ */ (0, G.jsx)("td", {
											className: "max-w-md truncate px-3 py-2 font-mono text-[11px]",
											children: r.template || r.sample || "—"
										}),
										/* @__PURE__ */ (0, G.jsx)("td", {
											className: "px-3 py-2",
											onClick: (e) => e.stopPropagation(),
											children: a ? /* @__PURE__ */ (0, G.jsx)(Z, { itemId: a }) : r.ticket ? /* @__PURE__ */ (0, G.jsx)("span", {
												className: "font-mono text-[11px] text-muted-foreground",
												children: r.ticket
											}) : "—"
										}),
										/* @__PURE__ */ (0, G.jsx)("td", {
											className: "px-3 py-2 text-right",
											onClick: (e) => e.stopPropagation(),
											children: t === "unexpected" || o ? /* @__PURE__ */ (0, G.jsx)("div", {
												className: "flex justify-end",
												children: /* @__PURE__ */ (0, G.jsx)(Q, {
													label: n?.enabled ? e("actionDelegateRunner") : e("actionFileItem"),
													onClick: () => void i(r, t),
													children: n?.enabled ? /* @__PURE__ */ (0, G.jsx)(O, { className: "size-3.5" }) : /* @__PURE__ */ (0, G.jsx)(A, { className: "size-3.5" })
												})
											}) : /* @__PURE__ */ (0, G.jsx)("span", {
												className: "text-muted-foreground",
												children: "—"
											})
										})
									]
								}, `${t}-${r.fingerprint}-${r.app}`);
							})
						})]
					})
				})]
			})
		]
	});
}
// src/views/overview.tsx
function ni() {
	let e = K(), { me: t } = (0, Y.useSession)(), { overview: n, omni: r, runner: i, loading: a, error: o, refresh: s, startInspect: c, startOmniSync: l, fileItemForTask: u, submitL3Approval: d, muteTaskItem: f } = J();
	if (a && !n) return /* @__PURE__ */ (0, G.jsx)("div", {
		className: "p-6 text-sm text-muted-foreground",
		children: e("loading")
	});
	if (o && !n) return /* @__PURE__ */ (0, G.jsxs)("div", {
		className: "flex flex-col items-start gap-3 p-6",
		children: [/* @__PURE__ */ (0, G.jsx)("p", {
			className: "text-sm text-destructive",
			children: e("errorLoad", { msg: o })
		}), /* @__PURE__ */ (0, G.jsx)("button", {
			type: "button",
			onClick: () => void s(),
			className: "rounded-md border border-input bg-background px-3 py-1.5 text-xs font-medium hover:bg-accent",
			children: e("retry")
		})]
	});
	let p = n?.pipeline, m = n?.heartbeat, h = r?.quota_usage ?? n?.omni_summary?.quota ?? {}, g = (n?.tasks ?? []).filter((e) => e.runner_status !== "done" && e.runner_status !== "archived"), _ = n?.latest_inspection?.min_tls_days, v = !!m?.busy_op;
	return /* @__PURE__ */ (0, G.jsxs)("div", {
		className: "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 lg:p-6",
		children: [
			/* @__PURE__ */ (0, G.jsxs)("header", {
				className: "flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3",
				children: [/* @__PURE__ */ (0, G.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, G.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, G.jsx)("h1", {
							className: "text-base font-semibold tracking-tight",
							children: e("titleOverview")
						}), /* @__PURE__ */ (0, G.jsxs)("span", {
							className: "inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300",
							children: [/* @__PURE__ */ (0, G.jsx)("span", { className: "size-1.5 rounded-full bg-emerald-500" }), v ? e("statusScanning", { op: m?.busy_op ?? "" }) : e("statusAlive")]
						})]
					}), /* @__PURE__ */ (0, G.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: e("subtitleOverview")
					})]
				}), /* @__PURE__ */ (0, G.jsxs)("div", {
					className: "flex items-center gap-1.5",
					children: [
						t?.admin ? /* @__PURE__ */ (0, G.jsxs)(G.Fragment, { children: [/* @__PURE__ */ (0, G.jsx)(Q, {
							label: e("actionInspect"),
							disabled: v,
							onClick: () => void c(),
							children: /* @__PURE__ */ (0, G.jsx)(lt, { className: "size-4" })
						}), /* @__PURE__ */ (0, G.jsx)(Q, {
							label: e("actionSyncOmni"),
							onClick: () => void l(),
							children: /* @__PURE__ */ (0, G.jsx)(E, { className: "size-4" })
						})] }) : null,
						/* @__PURE__ */ (0, G.jsx)(Q, {
							label: e("actionRefresh"),
							onClick: () => void s(),
							children: /* @__PURE__ */ (0, G.jsx)(j, { className: "size-4" })
						}),
						/* @__PURE__ */ (0, G.jsx)(z.Link, {
							to: "/argos",
							title: e("actionOpenArgos"),
							"aria-label": e("actionOpenArgos"),
							className: "inline-flex size-8 items-center justify-center rounded-md border border-input bg-background text-foreground hover:bg-accent",
							children: /* @__PURE__ */ (0, G.jsx)(se, { className: "size-4" })
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, G.jsxs)("section", {
				className: "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, G.jsx)($, {
						label: e("metricOpenAnomalies"),
						value: String(p?.open_tasks ?? 0)
					}),
					/* @__PURE__ */ (0, G.jsx)($, {
						label: e("metricActiveRunner"),
						value: String(p?.active_sessions ?? 0)
					}),
					/* @__PURE__ */ (0, G.jsx)($, {
						label: e("metricVerified"),
						value: String(p?.auto_verified_count ?? 0)
					}),
					/* @__PURE__ */ (0, G.jsx)($, {
						label: e("metricMinTls"),
						value: _ == null ? e("metricDash") : e("metricDays", { days: _ })
					})
				]
			}),
			/* @__PURE__ */ (0, G.jsx)("section", {
				className: "rounded-lg border border-border bg-card p-3",
				children: /* @__PURE__ */ (0, G.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-2 text-xs",
					children: [/* @__PURE__ */ (0, G.jsx)("span", {
						className: "font-medium text-foreground",
						children: e("governorTitle")
					}), /* @__PURE__ */ (0, G.jsxs)("div", {
						className: "flex flex-wrap items-center gap-3 text-muted-foreground",
						children: [
							/* @__PURE__ */ (0, G.jsx)("span", { children: e("governorDaily", {
								used: h.daily_dispatched ?? 0,
								budget: h.daily_budget ?? r?.settings.daily_dispatch_budget ?? 3
							}) }),
							/* @__PURE__ */ (0, G.jsx)("span", { children: e("governorPerRepo", { cap: h.per_repo_open_pr_cap ?? r?.settings.per_repo_open_pr_cap ?? 1 }) }),
							/* @__PURE__ */ (0, G.jsx)("span", { children: e("governorCooldown", { days: h.dismiss_cooldown_days ?? r?.settings.dismiss_cooldown_days ?? 14 }) })
						]
					})]
				})
			}),
			/* @__PURE__ */ (0, G.jsxs)("section", {
				className: "min-w-0 rounded-lg border border-border bg-card",
				children: [/* @__PURE__ */ (0, G.jsxs)("div", {
					className: "flex items-center justify-between border-b border-border px-3 py-2.5",
					children: [/* @__PURE__ */ (0, G.jsx)("h2", {
						className: "text-sm font-medium",
						children: e("anomaliesTitle")
					}), /* @__PURE__ */ (0, G.jsx)("span", {
						className: "font-mono text-xs text-muted-foreground",
						children: g.length
					})]
				}), g.length === 0 ? /* @__PURE__ */ (0, G.jsx)("p", {
					className: "px-3 py-8 text-center text-xs text-muted-foreground",
					children: e("anomaliesEmpty")
				}) : /* @__PURE__ */ (0, G.jsx)("div", {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ (0, G.jsxs)("table", {
						className: "w-full min-w-[680px] text-left text-xs",
						children: [/* @__PURE__ */ (0, G.jsx)("thead", {
							className: "border-b border-border bg-muted/40 text-muted-foreground",
							children: /* @__PURE__ */ (0, G.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, G.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colTarget")
								}),
								/* @__PURE__ */ (0, G.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colIssue")
								}),
								/* @__PURE__ */ (0, G.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colLevel")
								}),
								/* @__PURE__ */ (0, G.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colHits")
								}),
								/* @__PURE__ */ (0, G.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colItem")
								}),
								/* @__PURE__ */ (0, G.jsx)("th", {
									className: "px-3 py-2 text-right font-medium",
									children: e("colActions")
								})
							] })
						}), /* @__PURE__ */ (0, G.jsx)("tbody", {
							className: "divide-y divide-border",
							children: g.map((t) => {
								let n = t.autonomy_level === "L3_HUMAN_APPROVAL";
								return /* @__PURE__ */ (0, G.jsxs)("tr", {
									className: "hover:bg-muted/30",
									children: [
										/* @__PURE__ */ (0, G.jsx)("td", {
											className: "px-3 py-2 font-mono text-[11px]",
											children: t.target
										}),
										/* @__PURE__ */ (0, G.jsxs)("td", {
											className: "max-w-md px-3 py-2",
											children: [/* @__PURE__ */ (0, G.jsx)("div", {
												className: "truncate font-medium text-foreground",
												children: t.title
											}), /* @__PURE__ */ (0, G.jsx)("div", {
												className: "truncate text-[11px] text-muted-foreground",
												children: t.detail
											})]
										}),
										/* @__PURE__ */ (0, G.jsx)("td", {
											className: "px-3 py-2",
											children: /* @__PURE__ */ (0, G.jsx)(dr, { level: t.autonomy_level })
										}),
										/* @__PURE__ */ (0, G.jsx)("td", {
											className: "px-3 py-2 font-mono",
											children: t.hit_count
										}),
										/* @__PURE__ */ (0, G.jsx)("td", {
											className: "px-3 py-2",
											children: /* @__PURE__ */ (0, G.jsx)(Z, { itemId: t.acahti_item_id })
										}),
										/* @__PURE__ */ (0, G.jsx)("td", {
											className: "px-3 py-2",
											children: /* @__PURE__ */ (0, G.jsxs)("div", {
												className: "flex items-center justify-end gap-1",
												children: [n ? /* @__PURE__ */ (0, G.jsx)(Q, {
													label: e("actionRequestL3"),
													onClick: () => void d({
														task: t,
														dedupKey: t.dedup_key,
														action: "prod_deploy",
														target: t.target,
														title: `[L3] ${t.title}`,
														evidence: t.detail
													}),
													children: /* @__PURE__ */ (0, G.jsx)(P, { className: "size-3.5 text-amber-600 dark:text-amber-300" })
												}) : /* @__PURE__ */ (0, G.jsx)(Q, {
													label: i?.enabled ? e("actionDelegateRunner") : e("actionFileItem"),
													onClick: () => void u(t, !!i?.enabled),
													children: i?.enabled ? /* @__PURE__ */ (0, G.jsx)(O, { className: "size-3.5" }) : /* @__PURE__ */ (0, G.jsx)(A, { className: "size-3.5" })
												}), /* @__PURE__ */ (0, G.jsx)(Q, {
													label: e("actionMute14d"),
													onClick: () => void f(t),
													children: /* @__PURE__ */ (0, G.jsx)(st, { className: "size-3.5" })
												})]
											})
										})
									]
								}, t.id);
							})
						})]
					})
				})]
			})
		]
	});
}
function $({ label: e, value: t }) {
	return /* @__PURE__ */ (0, G.jsxs)("div", {
		className: "min-w-0 rounded-lg border border-border bg-card px-3.5 py-3",
		children: [/* @__PURE__ */ (0, G.jsx)("div", {
			className: "truncate text-[11px] text-muted-foreground",
			children: e
		}), /* @__PURE__ */ (0, G.jsx)("div", {
			className: "mt-1 truncate font-mono text-xl font-semibold text-foreground",
			children: t
		})]
	});
}
// src/views/probes.tsx
function ri() {
	let e = K(), { overview: t, refresh: n } = J(), r = t?.instances ?? [], i = t?.latest_inspection?.report?.cases ?? [];
	return /* @__PURE__ */ (0, G.jsxs)("div", {
		className: "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 lg:p-6",
		children: [
			/* @__PURE__ */ (0, G.jsxs)("header", {
				className: "flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3",
				children: [/* @__PURE__ */ (0, G.jsxs)("div", { children: [/* @__PURE__ */ (0, G.jsx)("h1", {
					className: "text-base font-semibold tracking-tight",
					children: e("titleProbes")
				}), /* @__PURE__ */ (0, G.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: e("subtitleProbes")
				})] }), /* @__PURE__ */ (0, G.jsxs)("div", {
					className: "flex items-center gap-1.5",
					children: [
						/* @__PURE__ */ (0, G.jsx)(z.Link, {
							to: "/argos",
							title: e("actionOpenArgos"),
							"aria-label": e("actionOpenArgos"),
							className: "inline-flex size-8 items-center justify-center rounded-md border border-input bg-background text-foreground hover:bg-accent",
							children: /* @__PURE__ */ (0, G.jsx)(se, { className: "size-4" })
						}),
						/* @__PURE__ */ (0, G.jsx)(z.Link, {
							to: "/metrics",
							title: e("actionOpenMetrics"),
							"aria-label": e("actionOpenMetrics"),
							className: "inline-flex size-8 items-center justify-center rounded-md border border-input bg-background text-foreground hover:bg-accent",
							children: /* @__PURE__ */ (0, G.jsx)(te, { className: "size-4" })
						}),
						/* @__PURE__ */ (0, G.jsx)(Q, {
							label: e("actionRefresh"),
							onClick: () => void n(),
							children: /* @__PURE__ */ (0, G.jsx)(j, { className: "size-4" })
						})
					]
				})]
			}),
			r.length > 0 ? /* @__PURE__ */ (0, G.jsx)("section", {
				className: "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3",
				children: r.map((t) => /* @__PURE__ */ (0, G.jsxs)("div", {
					className: "min-w-0 rounded-lg border border-border bg-card p-3",
					children: [/* @__PURE__ */ (0, G.jsxs)("div", {
						className: "flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, G.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, G.jsx)("div", {
								className: "truncate text-sm font-medium",
								children: t.name
							}), /* @__PURE__ */ (0, G.jsx)("div", {
								className: "truncate text-[11px] text-muted-foreground",
								children: t.transport
							})]
						}), /* @__PURE__ */ (0, G.jsx)(X, { status: t.status })]
					}), /* @__PURE__ */ (0, G.jsxs)("div", {
						className: "mt-2 flex items-center gap-3 font-mono text-[11px] text-muted-foreground",
						children: [
							/* @__PURE__ */ (0, G.jsxs)("span", { children: [
								t.pass_count,
								"/",
								t.total_count
							] }),
							/* @__PURE__ */ (0, G.jsx)("span", { children: e("metricSeconds", { sec: t.max_latency_s.toFixed(2) }) }),
							/* @__PURE__ */ (0, G.jsx)("span", { children: t.min_tls_days == null ? e("metricDash") : `TLS ${e("metricDays", { days: t.min_tls_days })}` })
						]
					})]
				}, t.id))
			}) : null,
			/* @__PURE__ */ (0, G.jsxs)("section", {
				className: "min-w-0 rounded-lg border border-border bg-card",
				children: [/* @__PURE__ */ (0, G.jsxs)("div", {
					className: "flex items-center justify-between border-b border-border px-3 py-2.5",
					children: [/* @__PURE__ */ (0, G.jsx)("h2", {
						className: "text-sm font-medium",
						children: e("probesTitle")
					}), /* @__PURE__ */ (0, G.jsx)("span", {
						className: "font-mono text-xs text-muted-foreground",
						children: i.length
					})]
				}), i.length === 0 ? /* @__PURE__ */ (0, G.jsx)("p", {
					className: "px-3 py-8 text-center text-xs text-muted-foreground",
					children: e("probesEmpty")
				}) : /* @__PURE__ */ (0, G.jsx)("div", {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ (0, G.jsxs)("table", {
						className: "w-full min-w-[640px] text-left text-xs",
						children: [/* @__PURE__ */ (0, G.jsx)("thead", {
							className: "border-b border-border bg-muted/40 text-muted-foreground",
							children: /* @__PURE__ */ (0, G.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, G.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colTarget")
								}),
								/* @__PURE__ */ (0, G.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colStatus")
								}),
								/* @__PURE__ */ (0, G.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colLatency")
								}),
								/* @__PURE__ */ (0, G.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colTls")
								}),
								/* @__PURE__ */ (0, G.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colIssue")
								})
							] })
						}), /* @__PURE__ */ (0, G.jsx)("tbody", {
							className: "divide-y divide-border",
							children: i.map((t) => {
								let n = t.metrics?.tls_days_remaining;
								return /* @__PURE__ */ (0, G.jsxs)("tr", {
									className: "hover:bg-muted/30",
									children: [
										/* @__PURE__ */ (0, G.jsx)("td", {
											className: "px-3 py-2 font-medium",
											children: t.title
										}),
										/* @__PURE__ */ (0, G.jsx)("td", {
											className: "px-3 py-2",
											children: /* @__PURE__ */ (0, G.jsx)(X, { status: t.status })
										}),
										/* @__PURE__ */ (0, G.jsx)("td", {
											className: "px-3 py-2 font-mono",
											children: e("metricSeconds", { sec: (t.elapsed_s ?? 0).toFixed(2) })
										}),
										/* @__PURE__ */ (0, G.jsx)("td", {
											className: "px-3 py-2 font-mono",
											children: n == null ? e("metricDash") : e("metricDays", { days: n })
										}),
										/* @__PURE__ */ (0, G.jsx)("td", {
											className: "max-w-md truncate px-3 py-2 text-muted-foreground",
											children: t.error || t.summary
										})
									]
								}, t.id);
							})
						})]
					})
				})]
			})
		]
	});
}
// src/views/repos.tsx
function ii() {
	let e = K(), { me: t } = (0, Y.useSession)(), { omni: n, refresh: r, startOptimize: i, fileItemForRepo: a } = J(), [o, s] = (0, d.useState)(!1), c = (n?.repo_matrix ?? []).filter((e) => {
		if (!o) return !0;
		let t = e.policy_summary?.issues ?? [], n = Object.values(e.policy_summary?.rules ?? {});
		return t.length > 0 || n.some((e) => e === "fail" || e === "warn") || e.health_score < 95;
	}), l = n?.canaries ?? [];
	return /* @__PURE__ */ (0, G.jsxs)("div", {
		className: "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 lg:p-6",
		children: [
			/* @__PURE__ */ (0, G.jsxs)("header", {
				className: "flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3",
				children: [/* @__PURE__ */ (0, G.jsxs)("div", { children: [/* @__PURE__ */ (0, G.jsx)("h1", {
					className: "text-base font-semibold tracking-tight",
					children: e("titleRepos")
				}), /* @__PURE__ */ (0, G.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: e("subtitleRepos")
				})] }), /* @__PURE__ */ (0, G.jsxs)("div", {
					className: "flex items-center gap-1.5",
					children: [
						/* @__PURE__ */ (0, G.jsx)("button", {
							type: "button",
							onClick: () => s((e) => !e),
							className: `rounded-md border px-2.5 py-1.5 text-xs font-medium ${o ? "border-primary bg-primary text-primary-foreground" : "border-input bg-background text-foreground hover:bg-accent"}`,
							children: e("filterDrifted")
						}),
						t?.admin ? /* @__PURE__ */ (0, G.jsx)(Q, {
							label: e("actionOptimize"),
							onClick: () => void i(),
							children: /* @__PURE__ */ (0, G.jsx)(nt, { className: "size-4" })
						}) : null,
						/* @__PURE__ */ (0, G.jsx)(Q, {
							label: e("actionRefresh"),
							onClick: () => void r(),
							children: /* @__PURE__ */ (0, G.jsx)(j, { className: "size-4" })
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, G.jsx)("section", {
				className: "min-w-0 rounded-lg border border-border bg-card",
				children: /* @__PURE__ */ (0, G.jsx)("div", {
					className: "overflow-x-auto",
					children: c.length === 0 ? /* @__PURE__ */ (0, G.jsx)("p", {
						className: "px-3 py-8 text-center text-xs text-muted-foreground",
						children: e("reposEmpty")
					}) : /* @__PURE__ */ (0, G.jsxs)("table", {
						className: "w-full min-w-[680px] text-left text-xs",
						children: [/* @__PURE__ */ (0, G.jsx)("thead", {
							className: "border-b border-border bg-muted/40 text-muted-foreground",
							children: /* @__PURE__ */ (0, G.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, G.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colRepo")
								}),
								/* @__PURE__ */ (0, G.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colBranch")
								}),
								/* @__PURE__ */ (0, G.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colHealth")
								}),
								/* @__PURE__ */ (0, G.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colPolicy")
								}),
								/* @__PURE__ */ (0, G.jsx)("th", {
									className: "px-3 py-2 text-right font-medium",
									children: e("colActions")
								})
							] })
						}), /* @__PURE__ */ (0, G.jsx)("tbody", {
							className: "divide-y divide-border",
							children: c.map((t) => {
								let n = t.policy_summary?.issues ?? [];
								return /* @__PURE__ */ (0, G.jsxs)("tr", {
									className: "hover:bg-muted/30",
									children: [
										/* @__PURE__ */ (0, G.jsx)("td", {
											className: "px-3 py-2 font-mono text-[11px] font-medium",
											children: t.repo
										}),
										/* @__PURE__ */ (0, G.jsx)("td", {
											className: "px-3 py-2 font-mono text-[11px] text-muted-foreground",
											children: t.branch
										}),
										/* @__PURE__ */ (0, G.jsx)("td", {
											className: "px-3 py-2 font-mono",
											children: t.health_score
										}),
										/* @__PURE__ */ (0, G.jsx)("td", {
											className: "max-w-md truncate px-3 py-2 text-muted-foreground",
											children: n.length > 0 ? n.join(" · ") : "—"
										}),
										/* @__PURE__ */ (0, G.jsx)("td", {
											className: "px-3 py-2 text-right",
											children: /* @__PURE__ */ (0, G.jsx)(Q, {
												label: e("actionFileItem"),
												onClick: () => void a(t.repo, t.branch, n),
												children: /* @__PURE__ */ (0, G.jsx)(A, { className: "size-3.5" })
											})
										})
									]
								}, t.repo);
							})
						})]
					})
				})
			}),
			/* @__PURE__ */ (0, G.jsxs)("section", {
				className: "min-w-0 rounded-lg border border-border bg-card",
				children: [/* @__PURE__ */ (0, G.jsx)("div", {
					className: "border-b border-border px-3 py-2.5 text-sm font-medium",
					children: e("canariesTitle")
				}), l.length === 0 ? /* @__PURE__ */ (0, G.jsx)("p", {
					className: "px-3 py-6 text-center text-xs text-muted-foreground",
					children: e("canariesEmpty")
				}) : /* @__PURE__ */ (0, G.jsx)("div", {
					className: "divide-y divide-border text-xs",
					children: l.map((e, t) => /* @__PURE__ */ (0, G.jsxs)("div", {
						className: "flex items-center justify-between gap-2 px-3 py-2",
						children: [/* @__PURE__ */ (0, G.jsxs)("div", {
							className: "min-w-0 truncate",
							children: [
								/* @__PURE__ */ (0, G.jsx)("span", {
									className: "font-mono font-medium",
									children: e.repo
								}),
								" ",
								/* @__PURE__ */ (0, G.jsx)("span", {
									className: "font-mono text-muted-foreground",
									children: e.tag_or_sha
								})
							]
						}), /* @__PURE__ */ (0, G.jsx)(X, { status: e.status })]
					}, `${e.repo}-${e.tag_or_sha}-${t}`))
				})]
			})
		]
	});
}
// src/plugin.tsx
function ai() {
	return /* @__PURE__ */ (0, G.jsxs)(z.Routes, { children: [
		/* @__PURE__ */ (0, G.jsx)(z.Route, {
			path: "/mothowl",
			element: /* @__PURE__ */ (0, G.jsx)(ni, {})
		}),
		/* @__PURE__ */ (0, G.jsx)(z.Route, {
			path: "/mothowl/logs",
			element: /* @__PURE__ */ (0, G.jsx)(ti, {})
		}),
		/* @__PURE__ */ (0, G.jsx)(z.Route, {
			path: "/mothowl/probes",
			element: /* @__PURE__ */ (0, G.jsx)(ri, {})
		}),
		/* @__PURE__ */ (0, G.jsx)(z.Route, {
			path: "/mothowl/repos",
			element: /* @__PURE__ */ (0, G.jsx)(ii, {})
		}),
		/* @__PURE__ */ (0, G.jsx)(z.Route, {
			path: "/mothowl/governance",
			element: /* @__PURE__ */ (0, G.jsx)(ei, {})
		})
	] });
}
function oi() {
	let e = K(), { pathname: t } = (0, z.useLocation)(), { setOpenMobile: n } = (0, l.useSidebar)(), { overview: r, approvals: i } = J(), a = r?.pipeline?.open_tasks ?? 0, o = (r?.latest_inspection?.unexpected_clusters ?? 0) + (r?.latest_inspection?.expired_clusters ?? 0), s = r?.latest_inspection?.fail_count ?? 0, c = i.filter((e) => e.status === "pending").length, u = [
		{
			to: "/mothowl",
			label: e("navOverview"),
			icon: /* @__PURE__ */ (0, G.jsx)(de, {}),
			badge: a
		},
		{
			to: "/mothowl/logs",
			label: e("navLogs"),
			icon: /* @__PURE__ */ (0, G.jsx)(ae, {}),
			badge: o
		},
		{
			to: "/mothowl/probes",
			label: e("navProbes"),
			icon: /* @__PURE__ */ (0, G.jsx)(E, {}),
			badge: s
		},
		{
			to: "/mothowl/repos",
			label: e("navRepos"),
			icon: /* @__PURE__ */ (0, G.jsx)(le, {}),
			badge: 0
		},
		{
			to: "/mothowl/governance",
			label: e("navGovernance"),
			icon: /* @__PURE__ */ (0, G.jsx)(M, {}),
			badge: c
		}
	];
	return /* @__PURE__ */ (0, G.jsxs)(l.SidebarGroup, { children: [/* @__PURE__ */ (0, G.jsx)(l.SidebarGroupLabel, { children: e("navGroup") }), /* @__PURE__ */ (0, G.jsx)(l.SidebarGroupContent, { children: /* @__PURE__ */ (0, G.jsx)(l.SidebarMenu, { children: u.map((e) => /* @__PURE__ */ (0, G.jsx)(l.SidebarMenuItem, { children: /* @__PURE__ */ (0, G.jsxs)(l.SidebarMenuButton, {
		tooltip: e.label,
		isActive: t === e.to,
		render: /* @__PURE__ */ (0, G.jsx)(z.Link, {
			to: e.to,
			onClick: () => n(!1)
		}),
		children: [
			e.icon,
			/* @__PURE__ */ (0, G.jsx)("span", {
				className: "min-w-0 flex-1 truncate",
				children: e.label
			}),
			e.badge > 0 ? /* @__PURE__ */ (0, G.jsx)(l.SidebarMenuBadge, { children: e.badge }) : null
		]
	}) }, e.to)) }) })] });
}
function si({ children: e }) {
	return /* @__PURE__ */ (0, G.jsx)(cr, { children: /* @__PURE__ */ (0, G.jsx)(lr, { children: e }) });
}
export { ai as Page, si as Provider, oi as Sidebar };
