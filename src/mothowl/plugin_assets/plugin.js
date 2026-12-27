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
// node_modules/lucide-react/dist/esm/icons/arrow-up-right.mjs
D = {
	name: "arrow-up-right",
	size: 24,
	node: [["path", {
		d: "M7 7h10v10",
		key: "1tivn9"
	}], ["path", {
		d: "M7 17 17 7",
		key: "1vkiza"
	}]]
};
D.node;
var ee = w(D), 
// node_modules/lucide-react/dist/esm/icons/calendar-clock.mjs
O = {
	name: "calendar-clock",
	size: 24,
	node: [
		["path", {
			d: "M16 2v3",
			key: "otl347"
		}],
		["path", {
			d: "M17 15.5v1.7l1 .625",
			key: "100ewj"
		}],
		["path", {
			d: "M21 8.936V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.935",
			key: "bb81qd"
		}],
		["path", {
			d: "M3 9h9.873",
			key: "7y8bi6"
		}],
		["path", {
			d: "M8 2v3",
			key: "1ioesn"
		}],
		["circle", {
			cx: "17",
			cy: "17",
			r: "5",
			key: "1op1d2"
		}]
	]
};
O.node;
var te = w(O), 
// node_modules/lucide-react/dist/esm/icons/chart-column.mjs
k = {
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
k.node;
var A = w(k), 
// node_modules/lucide-react/dist/esm/icons/circle-check.mjs
j = {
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
j.node;
var M = w(j), 
// node_modules/lucide-react/dist/esm/icons/circle-pause.mjs
N = {
	name: "circle-pause",
	size: 24,
	node: [
		["circle", {
			cx: "12",
			cy: "12",
			r: "10",
			key: "1mglay"
		}],
		["line", {
			x1: "10",
			x2: "10",
			y1: "15",
			y2: "9",
			key: "c1nkhi"
		}],
		["line", {
			x1: "14",
			x2: "14",
			y1: "15",
			y2: "9",
			key: "h65svq"
		}]
	],
	aliases: ["pause-circle"]
};
N.node;
var ne = w(N), 
// node_modules/lucide-react/dist/esm/icons/circle-stop.mjs
P = {
	name: "circle-stop",
	size: 24,
	node: [["circle", {
		cx: "12",
		cy: "12",
		r: "10",
		key: "1mglay"
	}], ["rect", {
		x: "9",
		y: "9",
		width: "6",
		height: "6",
		rx: "1",
		key: "1ssd4o"
	}]],
	aliases: ["stop-circle"]
};
P.node;
var re = w(P), 
// node_modules/lucide-react/dist/esm/icons/file-search.mjs
F = {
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
F.node;
var ie = w(F), 
// node_modules/lucide-react/dist/esm/icons/flask-conical.mjs
ae = {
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
ae.node;
var I = w(ae), 
// node_modules/lucide-react/dist/esm/icons/git-compare-arrows.mjs
L = {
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
L.node;
var oe = w(L), 
// node_modules/lucide-react/dist/esm/icons/loader-circle.mjs
R = {
	name: "loader-circle",
	size: 24,
	node: [["path", {
		d: "M21 12a9 9 0 1 1-6.219-8.56",
		key: "13zald"
	}]],
	aliases: ["loader-2"]
};
R.node;
var se = w(R), 
// node_modules/lucide-react/dist/esm/icons/message-circle.mjs
z = {
	name: "message-circle",
	size: 24,
	node: [["path", {
		d: "M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719",
		key: "1sd12s"
	}]]
};
z.node;
var B = w(z), 
// node_modules/lucide-react/dist/esm/icons/play.mjs
V = {
	name: "play",
	size: 24,
	node: [["path", {
		d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
		key: "10ikf1"
	}]]
};
V.node;
var ce = w(V), 
// node_modules/lucide-react/dist/esm/icons/radar.mjs
H = {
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
H.node;
var le = w(H), 
// node_modules/lucide-react/dist/esm/icons/refresh-cw.mjs
ue = {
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
ue.node;
var U = w(ue), 
// node_modules/lucide-react/dist/esm/icons/search-code.mjs
de = {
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
de.node;
var et = w(de), 
// node_modules/lucide-react/dist/esm/icons/shield-check.mjs
tt = {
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
tt.node;
var nt = w(tt), 
// node_modules/lucide-react/dist/esm/icons/shield-exclamation-point.mjs
W = {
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
W.node;
var rt = w(W), 
// node_modules/lucide-react/dist/esm/icons/shield-off.mjs
it = {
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
it.node;
var at = w(it), 
// node_modules/lucide-react/dist/esm/icons/triangle-exclamation-point.mjs
ot = {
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
ot.node;
var st = w(ot), 
// node_modules/lucide-react/dist/esm/icons/volume-x.mjs
ct = {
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
ct.node;
var lt = w(ct), 
// node_modules/lucide-react/dist/esm/icons/zap.mjs
ut = {
	name: "zap",
	size: 24,
	node: [["path", {
		d: "M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z",
		key: "1ozidm"
	}]]
};
ut.node;
var dt = w(ut), 
// \0acahti-host/router
G = /* @__PURE__ */ t({}, 2);
import * as en from "/_plugin-sdk/router.js";
n(G, en);
// \0acahti-host/sonner
var K = /* @__PURE__ */ t({}, 2);
import * as tn from "/_plugin-sdk/sonner.js";
n(K, tn);
// src/api.ts
var q = "/api/plugins/mothowl";
async function J(e, t) {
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
function nn() {
	return J(`${q}/overview`);
}
function rn() {
	return J(`${q}/omni`);
}
function an() {
	return J(`${q}/runner`);
}
function on(e) {
	return J(`${q}/runner`, {
		method: "PUT",
		body: JSON.stringify(e)
	});
}
function sn() {
	return J(`${q}/runner/test`, {
		method: "POST",
		body: JSON.stringify({})
	});
}
function cn(e) {
	return J(`${q}/schedules/${encodeURIComponent(e)}/run`, {
		method: "POST",
		body: JSON.stringify({})
	});
}
function ln() {
	return J(`${q}/agents`);
}
function un() {
	return J(`${q}/inspect/run`, {
		method: "POST",
		body: JSON.stringify({})
	});
}
function dn() {
	return J(`${q}/optimize/run`, {
		method: "POST",
		body: JSON.stringify({})
	});
}
function er() {
	return J(`${q}/omni/sync`, {
		method: "POST",
		body: JSON.stringify({})
	});
}
function tr(e) {
	return J(`${q}/logs/drilldown`, {
		method: "POST",
		body: JSON.stringify(e)
	});
}
function nr(e) {
	return J(`${q}/anomalies/mute`, {
		method: "POST",
		body: JSON.stringify(e)
	});
}
function rr(e) {
	return J(`${q}/rpc/mothowl_guard_check`, {
		method: "POST",
		body: JSON.stringify({ action: e })
	});
}
function ir(e) {
	return J(`${q}/omni/settings`, {
		method: "PUT",
		body: JSON.stringify(e)
	});
}
// \0acahti-host/i18n
var ar = /* @__PURE__ */ t({}, 2);
import * as or from "/_plugin-sdk/i18n.js";
n(ar, or);
var sr = {
	navGroup: "Owl",
	navOverview: "Overview",
	navAgents: "Fleet",
	navLogs: "Log intelligence",
	navProbes: "Probes & Argos",
	navRepos: "Repo matrix",
	navGovernance: "Governance",
	titleOverview: "Fleet watch",
	titleAgents: "Autonomous Fleet",
	titleLogs: "Log intelligence",
	titleProbes: "Probes & Argos",
	titleRepos: "Repository drift",
	titleGovernance: "Runner & guardrails",
	subtitleOverview: "Fleet health, patrol findings, and parallel Benchyard dispatch.",
	subtitleAgents: "Parallel dispatch for Acahti items, patrols, and playbooks.",
	subtitleLogs: "Push-down SQL volumes, SHA-256 fingerprints, and redacted +-2m drill-down.",
	subtitleProbes: "Live HTTP, TCP, TLS horizon, and cluster checks linked to Argos.",
	subtitleRepos: "CI/CD compliance, branch hygiene, upstream drift, and post-release canaries.",
	subtitleGovernance: "Direct Benchyard MCP execution runner, patrol schedules, L0-L3 guard, and 4-valve quota governor.",
	actionInspect: "Inspect now",
	actionSyncOmni: "Sync Omni",
	actionRefresh: "Refresh",
	actionOpenArgos: "Open Argos",
	actionOpenMetrics: "Open Metrics",
	actionOpenBenchyard: "Open Benchyard",
	actionConfigureRunner: "Configure runner",
	actionMute14d: "Mute 14d",
	actionCheckGuard: "Classify",
	actionSaveSettings: "Save governor",
	actionSaveRunner: "Save runner",
	actionTestRunner: "Test connection",
	actionTestingRunner: "Testing...",
	actionRunSchedule: "Run now",
	actionOptimize: "Scan drift",
	actionCancel: "Cancel",
	actionClose: "Close",
	statusAlive: "Patrol active",
	statusScanning: "Scanning: {op}",
	statusPass: "Healthy",
	statusFail: "Degraded",
	statusSkip: "Skipped",
	statusPending: "Unconfigured",
	statusApproved: "Approved",
	statusRejected: "Rejected",
	statusCancelled: "Cancelled",
	agentStateRunning: "Running",
	agentStateWaiting: "Waiting",
	agentStateIdle: "Idle",
	agentStateStopped: "Stopped",
	agentStateDone: "Done",
	agentStateArchived: "Archived",
	metricOpenAnomalies: "Open anomalies",
	metricActiveAgents: "Working owls",
	metricVerified: "Auto-verified",
	metricMinTls: "Min TLS horizon",
	metricDays: "{days}d",
	metricSeconds: "{sec}s",
	metricDash: "—",
	governorTitle: "4-valve PR quota governor",
	governorDaily: "Daily dispatch {used}/{budget}",
	governorPerRepo: "Open PR cap {cap}/repo",
	governorCooldown: "Dismiss cooldown {days}d",
	anomaliesTitle: "Active anomalies",
	anomaliesEmpty: "All patrols clean. No active anomalies.",
	agentLinkLabel: "Open agent {id}",
	filterAll: "All",
	filterUnexpected: "Unexpected",
	filterExpired: "Expired baseline",
	filterSuppressed: "Suppressed",
	filterDrifted: "Drifted only",
	colTarget: "Target",
	colIssue: "Anomaly",
	colLevel: "Tier",
	colHits: "Hits",
	colAgent: "Agent",
	colActions: "Actions",
	colApp: "App",
	colCount: "Count",
	colFingerprint: "Fingerprint",
	colTemplate: "Template",
	colTicket: "Rule ref",
	colStatus: "Status",
	colLatency: "Latency",
	colTls: "TLS",
	colRepo: "Repository",
	colBranch: "Branch",
	colHealth: "Health",
	colPolicy: "Policy issues",
	volumesTitle: "15m app log volumes",
	volumesEmpty: "No log volume data yet.",
	fingerprintsTitle: "SHA-256 error fingerprints",
	fingerprintsEmpty: "No matching log fingerprints.",
	drilldownTitle: "Redacted +-2m context",
	drilldownLoading: "Fetching redacted log lines...",
	drilldownEmpty: "No log lines returned for this window.",
	drilldownHint: "Click any fingerprint row to fetch redacted +-2m context.",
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
	runnerTitle: "Benchyard MCP execution runner",
	runnerHint: "Owl talks directly to POST <benchyard_url>/api/mcp using its own write-only API token and never creates Acahti Work Items.",
	labelRunnerEnabled: "Enable Benchyard agent spin-up",
	labelBenchyardUrl: "Benchyard URL",
	labelRunnerWorkspace: "Workspace",
	labelRunnerFolder: "Session folder",
	labelRunnerProjectRoot: "Project root",
	labelRunnerAgent: "Agent",
	labelRunnerModel: "Model",
	labelRunnerEffort: "Effort",
	labelRunnerToken: "API token",
	labelClearToken: "Clear saved token",
	runnerTokenSet: "configured",
	runnerTokenMissing: "not set",
	placeholderTokenKeep: "Leave blank to keep saved token",
	placeholderTokenNew: "Paste Benchyard API token (write-only)",
	runnerTestOk: "Connected to workspace {ws} ({state}).",
	runnerOnline: "online",
	schedulesTitle: "Benchyard patrol schedules",
	schedulesEmpty: "No Benchyard schedules found.",
	settingsTitle: "Governor settings (admin)",
	settingsReadOnly: "Administrator role required to change governor settings.",
	labelDailyBudget: "Daily spin-up budget",
	labelPerRepoCap: "Open PR cap per repo",
	labelCooldownDays: "Mute cooldown (days)",
	labelAutoHealL1: "Enable L1 safe heal",
	labelAutoDispatchL2: "Auto spin-up L2 agents",
	toastInspectStarted: "Inspection started in background.",
	toastOptimizeStarted: "Drift scan started in background.",
	toastOmniStarted: "Omni sync started in background.",
	toastAgentSpunUp: "Spun up {ref} (session {sid}).",
	toastRunnerSaved: "Benchyard runner config saved.",
	toastScheduleTriggered: "Triggered schedule {id}.",
	toastMuted: "Muted for {days} days.",
	toastSettingsSaved: "Governor settings saved.",
	toastError: "Request failed: {msg}",
	loading: "Loading Owl...",
	errorLoad: "Unable to load Owl data: {msg}",
	retry: "Retry",
	agentStateQueued: "Queued",
	agentStateFailed: "Failed",
	fleetAttention: "Action required",
	fleetAttentionTooltip: "{count} dispatches need your attention",
	fleetOpenAttention: "Respond in Benchyard-CN",
	fleetRunning: "Working in parallel",
	fleetItemLane: "Item lane",
	fleetOpsLane: "Patrol & playbook lane",
	fleetDispatches: "Active & recent dispatches",
	fleetEmpty: "No dispatches yet.",
	fleetUnconfigured: "Set up a Benchyard runner to dispatch work.",
	dispatchItem: "Item",
	dispatchPatrol: "Patrol",
	dispatchPlaybook: "Playbook",
	waitingQuestion: "Question",
	waitingPermission: "Permission request",
	waitingPlan: "Plan review",
	waitingApproval: "Approval",
	labelRunnerOpsConcurrent: "Patrol & playbook concurrency",
	labelRunnerItemsConcurrent: "Item concurrency",
	fleetNoAction: "Autonomous parallel fleet active · No action needed",
	fleetNeedsActionBanner: "{count} dispatches are waiting for your response in Benchyard-CN",
	fleetOpenQueue: "Open Fleet",
	fleetAgentModel: "Agent {agent} · Model {model}"
}, cr = {
	navGroup: "Owl",
	navOverview: "全景值守",
	navAgents: "舰队",
	navLogs: "日志指纹",
	navProbes: "探针与 Argos",
	navRepos: "仓群漂移",
	navGovernance: "Runner 与门禁",
	titleOverview: "全景值守",
	titleAgents: "自治舰队",
	titleLogs: "日志指纹",
	titleProbes: "探针与 Argos",
	titleRepos: "仓群漂移",
	titleGovernance: "Runner 与门禁",
	subtitleOverview: "查看舰队运行状态、巡检结果与 Benchyard 并行派发。",
	subtitleAgents: "并行派发 Acahti 事项、巡检任务和 Playbook。",
	subtitleLogs: "SQL 下推日志量、SHA-256 错误指纹与 ±2 分钟脱敏上下文下钻。",
	subtitleProbes: "HTTP / TCP / TLS 证书水位与集群检查，直通内置 Argos。",
	subtitleRepos: "多仓 CI/CD 合规、分支卫生、上游漂移与发布后 5 分钟金丝雀。",
	subtitleGovernance: "直连 Benchyard MCP 执行面配置、定时巡检触发、L0-L3 自治门禁与四道防风暴配额。",
	actionInspect: "立即巡检",
	actionSyncOmni: "同步全域",
	actionRefresh: "刷新",
	actionOpenArgos: "打开 Argos",
	actionOpenMetrics: "打开度量",
	actionOpenBenchyard: "打开 Benchyard",
	actionConfigureRunner: "去配置 Runner",
	actionMute14d: "静默 14 天",
	actionCheckGuard: "校验级别",
	actionSaveSettings: "保存门禁配置",
	actionSaveRunner: "保存 Runner 配置",
	actionTestRunner: "测试连通性",
	actionTestingRunner: "测试中...",
	actionRunSchedule: "立即运行",
	actionOptimize: "扫描漂移",
	actionCancel: "取消",
	actionClose: "关闭",
	statusAlive: "巡检守护中",
	statusScanning: "扫描中：{op}",
	statusPass: "健康",
	statusFail: "异常",
	statusSkip: "跳过",
	statusPending: "未就绪",
	statusApproved: "已批准",
	statusRejected: "已驳回",
	statusCancelled: "已撤回",
	agentStateRunning: "运行中",
	agentStateWaiting: "等待输入",
	agentStateIdle: "空闲",
	agentStateStopped: "已停止",
	agentStateDone: "已完成",
	agentStateArchived: "已归档",
	metricOpenAnomalies: "待处理异常",
	metricActiveAgents: "工作中的 Owl",
	metricVerified: "自动验证闭合",
	metricMinTls: "最低 TLS 余量",
	metricDays: "{days}天",
	metricSeconds: "{sec}秒",
	metricDash: "—",
	governorTitle: "四道防风暴 PR 配额阀门",
	governorDaily: "日拉起 {used}/{budget}",
	governorPerRepo: "单仓上限 {cap} 个 PR",
	governorCooldown: "静默冷却 {days} 天",
	anomaliesTitle: "当前活跃异常",
	anomaliesEmpty: "全部巡检正常，暂无活跃异常。",
	agentLinkLabel: "打开 Agent {id}",
	filterAll: "全部",
	filterUnexpected: "未预期",
	filterExpired: "基线已过期",
	filterSuppressed: "已抑噪",
	filterDrifted: "仅看漂移",
	colTarget: "目标",
	colIssue: "异常描述",
	colLevel: "自治级",
	colHits: "命中",
	colAgent: "关联 Agent",
	colActions: "操作",
	colApp: "应用",
	colCount: "行数",
	colFingerprint: "指纹",
	colTemplate: "归并模板",
	colTicket: "豁免规则",
	colStatus: "状态",
	colLatency: "耗时",
	colTls: "TLS",
	colRepo: "仓库",
	colBranch: "分支",
	colHealth: "健康分",
	colPolicy: "合规问题",
	volumesTitle: "近 15 分钟应用日志量",
	volumesEmpty: "暂无日志量数据。",
	fingerprintsTitle: "SHA-256 错误指纹",
	fingerprintsEmpty: "无匹配日志指纹。",
	drilldownTitle: "±2 分钟脱敏上下文",
	drilldownLoading: "正在拉取脱敏日志上下文...",
	drilldownEmpty: "该时间窗未返回日志。",
	drilldownHint: "点击任意指纹行即可拉取 ±2 分钟脱敏上下文。",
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
	runnerTitle: "Benchyard MCP 执行面配置",
	runnerHint: "Owl 通过独立只写 API Token 直连 POST <benchyard_url>/api/mcp，不创建 Acahti 事项。",
	labelRunnerEnabled: "启用 Benchyard Agent 拉起",
	labelBenchyardUrl: "Benchyard 地址",
	labelRunnerWorkspace: "工作区",
	labelRunnerFolder: "会话目录",
	labelRunnerProjectRoot: "项目根目录",
	labelRunnerAgent: "默认 Agent",
	labelRunnerModel: "默认模型",
	labelRunnerEffort: "推理强度",
	labelRunnerToken: "API Token",
	labelClearToken: "清除已保存 Token",
	runnerTokenSet: "已配置",
	runnerTokenMissing: "未配置",
	placeholderTokenKeep: "留空以保留已保存 Token",
	placeholderTokenNew: "粘贴 Benchyard API Token（只写）",
	runnerTestOk: "已连通工作区 {ws}（{state}）。",
	runnerOnline: "在线",
	schedulesTitle: "Benchyard 定时巡检任务",
	schedulesEmpty: "未查询到 Benchyard 定时任务。",
	settingsTitle: "防风暴配额设置（管理员）",
	settingsReadOnly: "仅管理员可修改配额阀门设置。",
	labelDailyBudget: "每日自动拉起上限",
	labelPerRepoCap: "单仓 Open PR 上限",
	labelCooldownDays: "静默冷却天数",
	labelAutoHealL1: "启用 L1 安全自愈",
	labelAutoDispatchL2: "自动拉起 L2 修复 Agent",
	toastInspectStarted: "已在后台触发新一轮巡检。",
	toastOptimizeStarted: "已在后台启动仓群漂移扫描。",
	toastOmniStarted: "已在后台启动全域同步。",
	toastAgentSpunUp: "已拉起 {ref}（会话 {sid}）。",
	toastRunnerSaved: "Runner 配置已保存。",
	toastScheduleTriggered: "已触发定时任务 {id}。",
	toastMuted: "已静默 {days} 天。",
	toastSettingsSaved: "配额阀门设置已保存。",
	toastError: "请求失败：{msg}",
	loading: "正在加载 Owl...",
	errorLoad: "无法加载 Owl 数据：{msg}",
	retry: "重试",
	agentStateQueued: "排队中",
	agentStateFailed: "失败",
	fleetAttention: "待你处理",
	fleetAttentionTooltip: "{count} 个派发待你处理",
	fleetOpenAttention: "前往 Benchyard-CN 处理",
	fleetRunning: "并行工作中",
	fleetItemLane: "事项通道",
	fleetOpsLane: "巡检与 Playbook 通道",
	fleetDispatches: "进行中及最近派发",
	fleetEmpty: "暂无派发。",
	fleetUnconfigured: "请先配置 Benchyard 执行器。",
	dispatchItem: "事项",
	dispatchPatrol: "巡检",
	dispatchPlaybook: "Playbook",
	waitingQuestion: "问题",
	waitingPermission: "权限请求",
	waitingPlan: "计划审阅",
	waitingApproval: "审批",
	labelRunnerOpsConcurrent: "巡检与 Playbook 并发上限",
	labelRunnerItemsConcurrent: "事项并发上限",
	fleetNoAction: "自动并行值守已启用 · 当前无需人工干预",
	fleetNeedsActionBanner: "有 {count} 个派发等待你在 Benchyard-CN 回复确认",
	fleetOpenQueue: "查看舰队",
	fleetAgentModel: "Agent {agent} · 模型 {model}"
}, 
// \0acahti-host/jsx-runtime
Y = /* @__PURE__ */ t({}, 2);
import * as lr from "/_plugin-sdk/jsx-runtime.js";
n(Y, lr);
// src/i18n/index.tsx
var ur = {
	en: sr,
	zh: cr
}, dr = (0, d.createContext)((e) => sr[e] ?? e);
function ei({ children: e }) {
	let t = (0, ar.useLocale)() === "zh" ? ur.zh : ur.en, n = (0, d.useCallback)((e, n) => {
		let r = t[e] ?? sr[e] ?? e;
		if (n) for (let [e, t] of Object.entries(n)) r = r.replaceAll(`{${e}}`, String(t));
		return r;
	}, [t]);
	return /* @__PURE__ */ (0, Y.jsx)(dr.Provider, {
		value: n,
		children: e
	});
}
function X() {
	return (0, d.useContext)(dr);
}
// src/context.tsx
var ti = (0, d.createContext)(null);
function ni({ children: e }) {
	let t = X(), [n, r] = (0, d.useState)(null), [i, a] = (0, d.useState)(null), [o, s] = (0, d.useState)(null), [c, l] = (0, d.useState)(null), [u, f] = (0, d.useState)(!0), [p, m] = (0, d.useState)(""), [h, g] = (0, d.useState)(""), _ = (0, d.useCallback)(async () => {
		try {
			l(await ln()), g("");
		} catch (e) {
			g(e.message);
		}
	}, []), v = (0, d.useCallback)(async () => {
		try {
			let [e, t, n] = await Promise.all([
				nn(),
				rn().catch(() => null),
				an().catch(() => null)
			]);
			r(e), t && a(t), n ? s(n) : e.runner && s(e.runner), m("");
		} catch (e) {
			m(e.message || "unknown error");
		} finally {
			f(!1);
		}
	}, []);
	(0, d.useEffect)(() => {
		v();
	}, [v]), (0, d.useEffect)(() => {
		if (!n?.busy_op) return;
		let e = window.setInterval(() => {
			v();
		}, 3e3);
		return () => window.clearInterval(e);
	}, [n?.busy_op, v]), (0, d.useEffect)(() => {
		_();
		let e = window.setInterval(() => void _(), 5e3);
		return () => window.clearInterval(e);
	}, [_]);
	let y = (0, d.useCallback)(async () => {
		try {
			await un(), K.toast.success(t("toastInspectStarted")), await v();
		} catch (e) {
			K.toast.error(t("toastError", { msg: e.message }));
		}
	}, [v, t]), b = (0, d.useCallback)(async () => {
		try {
			await dn(), K.toast.success(t("toastOptimizeStarted")), await v();
		} catch (e) {
			K.toast.error(t("toastError", { msg: e.message }));
		}
	}, [v, t]), x = (0, d.useCallback)(async () => {
		try {
			await er(), K.toast.success(t("toastOmniStarted")), await v();
		} catch (e) {
			K.toast.error(t("toastError", { msg: e.message }));
		}
	}, [v, t]), S = (0, d.useCallback)(async (e) => {
		try {
			let n = i?.settings.dismiss_cooldown_days ?? 14;
			await nr({
				task_id: e.id,
				dedup_key: e.dedup_key,
				days: n
			}), K.toast.success(t("toastMuted", { days: n })), await v();
		} catch (e) {
			K.toast.error(t("toastError", { msg: e.message }));
		}
	}, [
		i?.settings.dismiss_cooldown_days,
		v,
		t
	]);
	return /* @__PURE__ */ (0, Y.jsx)(ti.Provider, {
		value: {
			overview: n,
			omni: i,
			runner: o,
			agents: c,
			loading: u,
			error: p,
			agentsError: h,
			refresh: v,
			refreshAgents: _,
			startInspect: y,
			startOptimize: b,
			startOmniSync: x,
			muteTaskItem: S
		},
		children: e
	});
}
function Z() {
	let e = (0, d.useContext)(ti);
	if (!e) throw Error("useMothowlData must be used inside MothowlDataProvider");
	return e;
}
// src/views/owl-icon.tsx
function ri(e) {
	return /* @__PURE__ */ (0, Y.jsxs)("svg", {
		xmlns: "http://www.w3.org/2000/svg",
		width: 24,
		height: 24,
		viewBox: "0 0 24 24",
		fill: "none",
		stroke: "currentColor",
		strokeWidth: 1.85,
		strokeLinecap: "round",
		strokeLinejoin: "round",
		"aria-hidden": "true",
		...e,
		children: [
			/* @__PURE__ */ (0, Y.jsx)("path", { d: "M12 18.5c-3.6 0-6-2.6-6-6.1V3l3.4 2.6a7.4 7.4 0 0 1 5.2 0L18 3v9.4c0 3.5-2.4 6.1-6 6.1Z" }),
			/* @__PURE__ */ (0, Y.jsx)("circle", {
				cx: "9.5",
				cy: "9",
				r: "1"
			}),
			/* @__PURE__ */ (0, Y.jsx)("circle", {
				cx: "14.5",
				cy: "9",
				r: "1"
			}),
			/* @__PURE__ */ (0, Y.jsx)("path", { d: "m11.4 11.4.6.8.6-.8M14.8 13.2c-.7 1.9-2.1 3-4.1 3.4M9.5 18.2V21m5-2.8V21M5 21h14" })
		]
	});
}
// src/views/badges.tsx
function Q({ status: e }) {
	let t = X(), n = e.toLowerCase();
	return n === "pass" || n === "approved" || n === "ok" ? /* @__PURE__ */ (0, Y.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300",
		children: [/* @__PURE__ */ (0, Y.jsx)(M, { className: "size-3" }), t(n === "approved" ? "statusApproved" : "statusPass")]
	}) : n === "fail" || n === "rejected" || n === "error" ? /* @__PURE__ */ (0, Y.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-destructive/12 px-2 py-0.5 text-[11px] font-medium text-destructive",
		children: [/* @__PURE__ */ (0, Y.jsx)(st, { className: "size-3" }), t(n === "rejected" ? "statusRejected" : "statusFail")]
	}) : n === "pending" ? /* @__PURE__ */ (0, Y.jsx)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-300",
		children: t("statusPending")
	}) : n === "cancelled" ? /* @__PURE__ */ (0, Y.jsx)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground",
		children: t("statusCancelled")
	}) : /* @__PURE__ */ (0, Y.jsx)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground",
		children: t("statusSkip")
	});
}
function ii({ state: e }) {
	let t = X(), n = (e || "idle").toLowerCase();
	return n === "running" || n === "working" ? /* @__PURE__ */ (0, Y.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300",
		children: [/* @__PURE__ */ (0, Y.jsx)(se, { className: "size-3 animate-spin" }), t("agentStateRunning")]
	}) : n === "awaiting_approval" || n === "waiting" || n === "blocked" || n === "needs_input" ? /* @__PURE__ */ (0, Y.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-300",
		children: [/* @__PURE__ */ (0, Y.jsx)(ne, { className: "size-3" }), t("agentStateWaiting")]
	}) : n === "stopped" || n === "interrupted" || n === "failed" ? /* @__PURE__ */ (0, Y.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-destructive/12 px-2 py-0.5 text-[11px] font-medium text-destructive",
		children: [/* @__PURE__ */ (0, Y.jsx)(re, { className: "size-3" }), t(n === "failed" ? "agentStateFailed" : "agentStateStopped")]
	}) : n === "archived" ? /* @__PURE__ */ (0, Y.jsx)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground",
		children: t("agentStateArchived")
	}) : n === "done" || n === "completed" ? /* @__PURE__ */ (0, Y.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary",
		children: [/* @__PURE__ */ (0, Y.jsx)(M, { className: "size-3" }), t("agentStateDone")]
	}) : /* @__PURE__ */ (0, Y.jsx)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground",
		children: t(n === "queued" ? "agentStateQueued" : "agentStateIdle")
	});
}
function ai({ level: e }) {
	let t = e.toUpperCase();
	return t === "BLOCKED" ? /* @__PURE__ */ (0, Y.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-md border border-destructive/30 bg-destructive/10 px-1.5 py-0.5 font-mono text-[11px] font-medium text-destructive",
		children: [/* @__PURE__ */ (0, Y.jsx)(at, { className: "size-3" }), "BLOCKED"]
	}) : t === "L3_HUMAN_APPROVAL" ? /* @__PURE__ */ (0, Y.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-md border border-amber-500/35 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[11px] font-medium text-amber-700 dark:text-amber-300",
		children: [/* @__PURE__ */ (0, Y.jsx)(rt, { className: "size-3" }), "L3"]
	}) : t === "L2_GITOPS_PR" ? /* @__PURE__ */ (0, Y.jsx)("span", {
		className: "inline-flex items-center gap-1 rounded-md border border-primary/30 bg-primary/10 px-1.5 py-0.5 font-mono text-[11px] font-medium text-primary",
		children: "L2"
	}) : /* @__PURE__ */ (0, Y.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[11px] font-medium text-emerald-700 dark:text-emerald-300",
		children: [/* @__PURE__ */ (0, Y.jsx)(nt, { className: "size-3" }), t === "L1_SAFE_HEAL" ? "L1" : "L0"]
	});
}
function oi(e) {
	if (e) try {
		let t = new URL(e);
		if (t.username || t.password) return;
		if (t.protocol === "https:" || t.protocol === "http:" && [
			"localhost",
			"127.0.0.1",
			"[::1]"
		].includes(t.hostname)) return t.href;
	} catch {}
}
function si({ url: e, refLabel: t }) {
	let n = X(), r = oi(e);
	return r ? /* @__PURE__ */ (0, Y.jsxs)("a", {
		href: r,
		target: "_blank",
		rel: "noopener noreferrer",
		"aria-label": n("agentLinkLabel", { id: t }),
		className: "inline-flex items-center gap-1 rounded-md border border-border bg-muted/50 px-1.5 py-0.5 font-mono text-[11px] font-medium text-foreground hover:border-ring hover:bg-accent",
		children: [/* @__PURE__ */ (0, Y.jsx)(ri, { className: "size-3" }), /* @__PURE__ */ (0, Y.jsx)("span", { children: t })]
	}) : /* @__PURE__ */ (0, Y.jsx)("span", {
		className: "text-xs text-muted-foreground",
		children: n("metricDash")
	});
}
function $({ label: e, onClick: t, disabled: n, children: r }) {
	return /* @__PURE__ */ (0, Y.jsx)("button", {
		type: "button",
		title: e,
		"aria-label": e,
		disabled: n,
		onClick: t,
		className: "inline-flex size-8 items-center justify-center rounded-md border border-input bg-background text-foreground transition-colors hover:bg-accent disabled:opacity-50",
		children: r
	});
}
// src/views/agents.tsx
var ci = {
	item: "dispatchItem",
	patrol: "dispatchPatrol",
	playbook: "dispatchPlaybook"
}, li = {
	question: "waitingQuestion",
	permission: "waitingPermission",
	plan: "waitingPlan",
	approval: "waitingApproval",
	"": "waitingApproval"
};
function ui() {
	let e = X(), { agents: t, agentsError: n, refreshAgents: r } = Z();
	return /* @__PURE__ */ (0, Y.jsxs)("div", {
		className: "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 lg:p-6",
		children: [
			/* @__PURE__ */ (0, Y.jsxs)("header", {
				className: "flex items-center gap-3 border-b border-border pb-3",
				children: [/* @__PURE__ */ (0, Y.jsx)(ri, { className: "size-7 shrink-0 text-primary" }), /* @__PURE__ */ (0, Y.jsxs)("div", { children: [/* @__PURE__ */ (0, Y.jsx)("h1", {
					className: "text-base font-semibold tracking-tight",
					children: e("titleAgents")
				}), /* @__PURE__ */ (0, Y.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: e("subtitleAgents")
				})] })]
			}),
			t && t.needs_human_count > 0 && /* @__PURE__ */ (0, Y.jsxs)("section", {
				"aria-labelledby": "fleet-attention",
				className: "rounded-lg border border-amber-500/50 bg-amber-500/10",
				children: [/* @__PURE__ */ (0, Y.jsxs)("h2", {
					id: "fleet-attention",
					className: "flex items-center gap-2 border-b border-amber-500/25 px-4 py-3 text-sm font-semibold text-amber-900 dark:text-amber-200",
					children: [
						/* @__PURE__ */ (0, Y.jsx)(B, { className: "size-4" }),
						e("fleetAttention"),
						/* @__PURE__ */ (0, Y.jsx)("span", {
							className: "rounded-full bg-amber-400/35 px-2 py-0.5 text-xs",
							children: t.needs_human_count
						})
					]
				}), /* @__PURE__ */ (0, Y.jsx)("ul", {
					className: "m-0 list-none divide-y divide-amber-500/25 p-0",
					children: t.attention_items.map((t) => {
						let n = oi(t.session_url);
						return /* @__PURE__ */ (0, Y.jsxs)("li", {
							className: "flex flex-col items-start gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between",
							children: [/* @__PURE__ */ (0, Y.jsxs)("div", {
								className: "min-w-0",
								children: [
									/* @__PURE__ */ (0, Y.jsxs)("div", {
										className: "text-xs font-medium text-amber-900 dark:text-amber-200",
										children: [
											t.ref,
											" · ",
											e(li[t.waiting_kind])
										]
									}),
									/* @__PURE__ */ (0, Y.jsx)("p", {
										className: "mt-1 break-words text-sm font-medium",
										children: t.title
									}),
									/* @__PURE__ */ (0, Y.jsx)("p", {
										className: "mt-1 whitespace-pre-wrap break-words text-sm text-muted-foreground",
										children: t.waiting_prompt
									})
								]
							}), n && /* @__PURE__ */ (0, Y.jsxs)("a", {
								href: n,
								target: "_blank",
								rel: "noopener noreferrer",
								className: "inline-flex shrink-0 items-center gap-1.5 rounded-md bg-amber-300 px-3 py-2 text-xs font-semibold text-amber-950 hover:bg-amber-200",
								children: [
									e("fleetOpenAttention"),
									" ",
									/* @__PURE__ */ (0, Y.jsx)(ee, {
										className: "size-3.5",
										"aria-hidden": "true"
									})
								]
							})]
						}, t.ref);
					})
				})]
			}),
			n && /* @__PURE__ */ (0, Y.jsxs)("div", {
				role: "status",
				className: "flex flex-wrap items-center justify-between gap-2 rounded-md border border-destructive/30 p-3 text-xs text-destructive",
				children: [/* @__PURE__ */ (0, Y.jsx)("span", { children: e("errorLoad", { msg: n }) }), /* @__PURE__ */ (0, Y.jsx)("button", {
					type: "button",
					onClick: () => void r(),
					className: "font-medium underline",
					children: e("retry")
				})]
			}),
			!t && !n && /* @__PURE__ */ (0, Y.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: e("loading")
			}),
			t && /* @__PURE__ */ (0, Y.jsxs)(Y.Fragment, { children: [
				/* @__PURE__ */ (0, Y.jsxs)("div", {
					className: "grid grid-cols-2 gap-2 lg:grid-cols-4",
					children: [
						/* @__PURE__ */ (0, Y.jsx)(di, {
							label: e("fleetRunning"),
							value: String(t.running_count)
						}),
						/* @__PURE__ */ (0, Y.jsx)(di, {
							label: e("fleetAttention"),
							value: String(t.needs_human_count)
						}),
						/* @__PURE__ */ (0, Y.jsx)(di, {
							label: e("fleetItemLane"),
							value: `${t.items_running} / ${t.items_max_concurrent}`
						}),
						/* @__PURE__ */ (0, Y.jsx)(di, {
							label: e("fleetOpsLane"),
							value: `${t.ops_running} / ${t.ops_max_concurrent}`
						})
					]
				}),
				t.configured && t.needs_human_count === 0 && /* @__PURE__ */ (0, Y.jsx)("p", {
					className: "rounded-md border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-900 dark:text-emerald-200",
					children: e("fleetNoAction")
				}),
				!t.configured && /* @__PURE__ */ (0, Y.jsxs)("p", {
					className: "rounded-md border border-border px-3 py-2 text-sm text-muted-foreground",
					children: [
						e("fleetUnconfigured"),
						" ",
						/* @__PURE__ */ (0, Y.jsx)(G.Link, {
							to: "/mothowl/governance",
							className: "font-medium text-primary underline",
							children: e("navGovernance")
						})
					]
				}),
				/* @__PURE__ */ (0, Y.jsxs)("section", {
					className: "rounded-lg border border-border bg-card",
					"aria-labelledby": "fleet-dispatches",
					children: [/* @__PURE__ */ (0, Y.jsx)("h2", {
						id: "fleet-dispatches",
						className: "border-b border-border px-4 py-3 text-sm font-medium",
						children: e("fleetDispatches")
					}), t.dispatches.length === 0 ? /* @__PURE__ */ (0, Y.jsx)("p", {
						className: "px-4 py-6 text-sm text-muted-foreground",
						children: e("fleetEmpty")
					}) : /* @__PURE__ */ (0, Y.jsx)("ul", {
						className: "m-0 list-none divide-y divide-border p-0",
						children: t.dispatches.map((t) => {
							let n = oi(t.session_url), r = "flex items-start justify-between gap-2 px-4 py-3 sm:items-center", i = /* @__PURE__ */ (0, Y.jsxs)(Y.Fragment, { children: [/* @__PURE__ */ (0, Y.jsxs)("div", {
								className: "min-w-0",
								children: [
									/* @__PURE__ */ (0, Y.jsx)("div", {
										className: "break-words text-sm font-medium",
										children: t.title
									}),
									/* @__PURE__ */ (0, Y.jsxs)("div", {
										className: "mt-1 break-words text-xs text-muted-foreground",
										children: [
											t.ref,
											" · ",
											e(ci[t.source_kind]),
											" · ",
											t.target,
											t.agent || t.model ? /* @__PURE__ */ (0, Y.jsxs)("span", { children: [" · ", e("fleetAgentModel", {
												agent: t.agent || "—",
												model: t.model || "—"
											})] }) : null
										]
									}),
									t.last_error && /* @__PURE__ */ (0, Y.jsx)("p", {
										className: "mt-1 break-words text-xs text-destructive",
										children: t.last_error
									})
								]
							}), /* @__PURE__ */ (0, Y.jsxs)("div", {
								className: "flex shrink-0 items-center gap-2",
								children: [/* @__PURE__ */ (0, Y.jsx)(ii, { state: t.state }), n && /* @__PURE__ */ (0, Y.jsx)(ee, {
									className: "size-4 text-muted-foreground",
									"aria-hidden": "true"
								})]
							})] });
							return /* @__PURE__ */ (0, Y.jsx)("li", { children: n ? /* @__PURE__ */ (0, Y.jsx)("a", {
								href: n,
								target: "_blank",
								rel: "noopener noreferrer",
								className: `${r} text-inherit hover:bg-accent focus-visible:bg-accent`,
								children: i
							}) : /* @__PURE__ */ (0, Y.jsx)("div", {
								className: r,
								children: i
							}) }, t.id);
						})
					})]
				})
			] })
		]
	});
}
function di({ label: e, value: t }) {
	return /* @__PURE__ */ (0, Y.jsxs)("div", {
		className: "min-w-0 rounded-lg border border-border bg-card px-3 py-2.5",
		children: [/* @__PURE__ */ (0, Y.jsx)("div", {
			className: "text-xs text-muted-foreground",
			children: e
		}), /* @__PURE__ */ (0, Y.jsx)("div", {
			className: "mt-1 font-mono text-xl font-semibold",
			children: t
		})]
	});
}
// \0acahti-host/session
var ea = /* @__PURE__ */ t({}, 2);
import * as ta from "/_plugin-sdk/session.js";
n(ea, ta);
// src/views/governance.tsx
function na() {
	let e = X(), { me: t } = (0, ea.useSession)(), { overview: n, omni: r, runner: i, refresh: a } = Z(), [o, s] = (0, d.useState)("prod_deploy"), [c, l] = (0, d.useState)(null), [u, f] = (0, d.useState)(i?.enabled ?? !0), [p, m] = (0, d.useState)(i?.benchyard_url ?? ""), [h, g] = (0, d.useState)(i?.workspace ?? ""), [_, v] = (0, d.useState)(i?.folder ?? "mothowl"), [y, b] = (0, d.useState)(i?.agent ?? ""), [x, S] = (0, d.useState)(i?.model ?? ""), [C, w] = (0, d.useState)(i?.effort ?? ""), [T, E] = (0, d.useState)(i?.project_root ?? "/workspace/project"), [D, ee] = (0, d.useState)(i?.items_max_concurrent ?? 6), [O, k] = (0, d.useState)(i?.ops_max_concurrent ?? 4), [A, j] = (0, d.useState)(""), [M, N] = (0, d.useState)(!1), [ne, P] = (0, d.useState)(!1), [re, F] = (0, d.useState)(null), [ie, ae] = (0, d.useState)(""), [I, L] = (0, d.useState)(r?.settings.daily_dispatch_budget ?? 12), [oe, R] = (0, d.useState)(r?.settings.per_repo_open_pr_cap ?? 1), [se, z] = (0, d.useState)(r?.settings.dismiss_cooldown_days ?? 14), [B, V] = (0, d.useState)(r?.settings.auto_heal_l1 ?? !0), [H, le] = (0, d.useState)(r?.settings.auto_dispatch_l2 ?? !1);
	(0, d.useEffect)(() => {
		i && (f(i.enabled), m(i.benchyard_url), g(i.workspace), v(i.folder || "mothowl"), b(i.agent || ""), S(i.model || ""), w(i.effort || ""), E(i.project_root || "/workspace/project"), ee(i.items_max_concurrent ?? 6), k(i.ops_max_concurrent ?? 4));
	}, [i]), (0, d.useEffect)(() => {
		r?.settings && (L(r.settings.daily_dispatch_budget), R(r.settings.per_repo_open_pr_cap), z(r.settings.dismiss_cooldown_days), V(r.settings.auto_heal_l1), le(r.settings.auto_dispatch_l2));
	}, [r?.settings]);
	async function ue(t) {
		t.preventDefault();
		try {
			let e = await rr(o.trim());
			l(e);
		} catch (t) {
			K.toast.error(e("toastError", { msg: t.message }));
		}
	}
	async function U(t) {
		t.preventDefault();
		try {
			await on({
				enabled: u,
				benchyard_url: p.trim(),
				workspace: h.trim(),
				folder: _.trim() || "mothowl",
				agent: y.trim(),
				model: x.trim(),
				effort: C.trim(),
				project_root: T.trim() || "/workspace/project",
				items_max_concurrent: D,
				ops_max_concurrent: O,
				...A.trim() ? { token: A.trim() } : {},
				...M ? { clear_token: !0 } : {}
			}), j(""), N(!1), F(null), K.toast.success(e("toastRunnerSaved")), await a();
		} catch (t) {
			K.toast.error(e("toastError", { msg: t.message }));
		}
	}
	async function de() {
		P(!0), F(null);
		try {
			let t = await sn();
			t.status === "ok" ? F({
				ok: !0,
				text: e("runnerTestOk", {
					ws: t.workspace_name || t.workspace_id || h || "ok",
					state: t.online ? e("runnerOnline") : t.phase || "ok"
				})
			}) : F({
				ok: !1,
				text: t.error || t.status
			});
		} catch (e) {
			F({
				ok: !1,
				text: e.message
			});
		} finally {
			P(!1);
		}
	}
	async function et(t) {
		ae(t);
		try {
			await cn(t), K.toast.success(e("toastScheduleTriggered", { id: t })), await a();
		} catch (t) {
			K.toast.error(e("toastError", { msg: t.message }));
		} finally {
			ae("");
		}
	}
	async function tt(t) {
		t.preventDefault();
		try {
			await ir({
				daily_dispatch_budget: Number(I),
				per_repo_open_pr_cap: Number(oe),
				dismiss_cooldown_days: Number(se),
				auto_heal_l1: B,
				auto_dispatch_l2: H
			}), K.toast.success(e("toastSettingsSaved")), await a();
		} catch (t) {
			K.toast.error(e("toastError", { msg: t.message }));
		}
	}
	let W = n?.schedules ?? [];
	return /* @__PURE__ */ (0, Y.jsxs)("div", {
		className: "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 lg:p-6",
		children: [
			/* @__PURE__ */ (0, Y.jsx)("header", {
				className: "flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3",
				children: /* @__PURE__ */ (0, Y.jsxs)("div", { children: [/* @__PURE__ */ (0, Y.jsx)("h1", {
					className: "text-base font-semibold tracking-tight",
					children: e("titleGovernance")
				}), /* @__PURE__ */ (0, Y.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: e("subtitleGovernance")
				})] })
			}),
			/* @__PURE__ */ (0, Y.jsxs)("section", {
				className: "rounded-lg border border-border bg-card p-4",
				children: [
					/* @__PURE__ */ (0, Y.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, Y.jsxs)("h2", {
							className: "flex items-center gap-1.5 text-sm font-medium",
							children: [/* @__PURE__ */ (0, Y.jsx)(ri, { className: "size-4" }), e("runnerTitle")]
						}), /* @__PURE__ */ (0, Y.jsx)(Q, { status: i?.active_backend === "benchyard_mcp" ? "ok" : "pending" })]
					}),
					/* @__PURE__ */ (0, Y.jsx)("p", {
						className: "mt-1 text-xs text-muted-foreground",
						children: e("runnerHint")
					}),
					t?.admin ? /* @__PURE__ */ (0, Y.jsxs)("form", {
						onSubmit: (e) => void U(e),
						className: "mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3",
						children: [
							/* @__PURE__ */ (0, Y.jsxs)("label", {
								className: "flex items-center gap-2 text-xs sm:col-span-2 lg:col-span-3",
								children: [/* @__PURE__ */ (0, Y.jsx)("input", {
									type: "checkbox",
									checked: u,
									onChange: (e) => f(e.target.checked)
								}), /* @__PURE__ */ (0, Y.jsx)("span", { children: e("labelRunnerEnabled") })]
							}),
							/* @__PURE__ */ (0, Y.jsxs)("label", {
								className: "flex flex-col gap-1 text-xs sm:col-span-2",
								children: [/* @__PURE__ */ (0, Y.jsx)("span", {
									className: "text-muted-foreground",
									children: e("labelBenchyardUrl")
								}), /* @__PURE__ */ (0, Y.jsx)("input", {
									type: "url",
									value: p,
									onChange: (e) => m(e.target.value),
									placeholder: "https://benchyard.example.com",
									className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
								})]
							}),
							/* @__PURE__ */ (0, Y.jsxs)("label", {
								className: "flex flex-col gap-1 text-xs",
								children: [/* @__PURE__ */ (0, Y.jsx)("span", {
									className: "text-muted-foreground",
									children: e("labelRunnerWorkspace")
								}), /* @__PURE__ */ (0, Y.jsx)("input", {
									type: "text",
									value: h,
									onChange: (e) => g(e.target.value),
									placeholder: "ops-runner",
									className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
								})]
							}),
							/* @__PURE__ */ (0, Y.jsxs)("label", {
								className: "flex flex-col gap-1 text-xs",
								children: [/* @__PURE__ */ (0, Y.jsxs)("span", {
									className: "text-muted-foreground",
									children: [
										e("labelRunnerToken"),
										" (",
										i?.has_token ? e("runnerTokenSet") : e("runnerTokenMissing"),
										")"
									]
								}), /* @__PURE__ */ (0, Y.jsx)("input", {
									type: "password",
									autoComplete: "new-password",
									value: A,
									onChange: (e) => j(e.target.value),
									placeholder: i?.has_token ? e("placeholderTokenKeep") : e("placeholderTokenNew"),
									className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
								})]
							}),
							/* @__PURE__ */ (0, Y.jsxs)("label", {
								className: "flex flex-col gap-1 text-xs",
								children: [/* @__PURE__ */ (0, Y.jsx)("span", {
									className: "text-muted-foreground",
									children: e("labelRunnerFolder")
								}), /* @__PURE__ */ (0, Y.jsx)("input", {
									type: "text",
									value: _,
									onChange: (e) => v(e.target.value),
									placeholder: "mothowl",
									className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
								})]
							}),
							/* @__PURE__ */ (0, Y.jsxs)("label", {
								className: "flex flex-col gap-1 text-xs",
								children: [/* @__PURE__ */ (0, Y.jsx)("span", {
									className: "text-muted-foreground",
									children: e("labelRunnerProjectRoot")
								}), /* @__PURE__ */ (0, Y.jsx)("input", {
									type: "text",
									value: T,
									onChange: (e) => E(e.target.value),
									placeholder: "/workspace/project",
									className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
								})]
							}),
							/* @__PURE__ */ (0, Y.jsxs)("label", {
								className: "flex flex-col gap-1 text-xs",
								children: [/* @__PURE__ */ (0, Y.jsx)("span", {
									className: "text-muted-foreground",
									children: e("labelRunnerAgent")
								}), /* @__PURE__ */ (0, Y.jsx)("input", {
									type: "text",
									value: y,
									onChange: (e) => b(e.target.value),
									placeholder: "codex",
									className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
								})]
							}),
							/* @__PURE__ */ (0, Y.jsxs)("label", {
								className: "flex flex-col gap-1 text-xs",
								children: [/* @__PURE__ */ (0, Y.jsx)("span", {
									className: "text-muted-foreground",
									children: e("labelRunnerModel")
								}), /* @__PURE__ */ (0, Y.jsx)("input", {
									type: "text",
									value: x,
									onChange: (e) => S(e.target.value),
									placeholder: "default",
									className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
								})]
							}),
							/* @__PURE__ */ (0, Y.jsxs)("label", {
								className: "flex flex-col gap-1 text-xs",
								children: [/* @__PURE__ */ (0, Y.jsx)("span", {
									className: "text-muted-foreground",
									children: e("labelRunnerEffort")
								}), /* @__PURE__ */ (0, Y.jsx)("input", {
									type: "text",
									value: C,
									onChange: (e) => w(e.target.value),
									placeholder: "high",
									className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
								})]
							}),
							/* @__PURE__ */ (0, Y.jsxs)("label", {
								className: "flex flex-col gap-1 text-xs",
								children: [/* @__PURE__ */ (0, Y.jsx)("span", {
									className: "text-muted-foreground",
									children: e("labelRunnerOpsConcurrent")
								}), /* @__PURE__ */ (0, Y.jsx)("input", {
									type: "number",
									min: 1,
									max: 20,
									value: O,
									onChange: (e) => k(Number(e.target.value)),
									className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
								})]
							}),
							/* @__PURE__ */ (0, Y.jsxs)("label", {
								className: "flex flex-col gap-1 text-xs",
								children: [/* @__PURE__ */ (0, Y.jsx)("span", {
									className: "text-muted-foreground",
									children: e("labelRunnerItemsConcurrent")
								}), /* @__PURE__ */ (0, Y.jsx)("input", {
									type: "number",
									min: 1,
									max: 20,
									value: D,
									onChange: (e) => ee(Number(e.target.value)),
									className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
								})]
							}),
							i?.has_token ? /* @__PURE__ */ (0, Y.jsxs)("label", {
								className: "flex items-center gap-2 self-end pb-1.5 text-xs",
								children: [/* @__PURE__ */ (0, Y.jsx)("input", {
									type: "checkbox",
									checked: M,
									onChange: (e) => N(e.target.checked)
								}), /* @__PURE__ */ (0, Y.jsx)("span", { children: e("labelClearToken") })]
							}) : /* @__PURE__ */ (0, Y.jsx)("div", {}),
							/* @__PURE__ */ (0, Y.jsxs)("div", {
								className: "flex flex-wrap items-center justify-end gap-2 sm:col-span-2 lg:col-span-3",
								children: [/* @__PURE__ */ (0, Y.jsx)("button", {
									type: "button",
									disabled: ne,
									onClick: () => void de(),
									className: "rounded-md border border-input bg-background px-3 py-1.5 text-xs font-medium hover:bg-accent disabled:opacity-50",
									children: e(ne ? "actionTestingRunner" : "actionTestRunner")
								}), /* @__PURE__ */ (0, Y.jsx)("button", {
									type: "submit",
									className: "rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90",
									children: e("actionSaveRunner")
								})]
							}),
							re ? /* @__PURE__ */ (0, Y.jsx)("div", {
								className: `rounded-md px-3 py-2 text-xs sm:col-span-2 lg:col-span-3 ${re.ok ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "border border-destructive/30 bg-destructive/10 text-destructive"}`,
								children: re.text
							}) : null
						]
					}) : /* @__PURE__ */ (0, Y.jsxs)("div", {
						className: "mt-3 grid grid-cols-1 gap-2 rounded-md border border-border bg-muted/30 p-3 text-xs sm:grid-cols-3",
						children: [
							/* @__PURE__ */ (0, Y.jsxs)("div", { children: [/* @__PURE__ */ (0, Y.jsxs)("span", {
								className: "text-muted-foreground",
								children: [e("labelBenchyardUrl"), ": "]
							}), /* @__PURE__ */ (0, Y.jsx)("span", {
								className: "font-mono",
								children: i?.benchyard_url || "—"
							})] }),
							/* @__PURE__ */ (0, Y.jsxs)("div", { children: [/* @__PURE__ */ (0, Y.jsxs)("span", {
								className: "text-muted-foreground",
								children: [e("labelRunnerWorkspace"), ": "]
							}), /* @__PURE__ */ (0, Y.jsx)("span", {
								className: "font-mono",
								children: i?.workspace || "—"
							})] }),
							/* @__PURE__ */ (0, Y.jsxs)("div", { children: [/* @__PURE__ */ (0, Y.jsxs)("span", {
								className: "text-muted-foreground",
								children: [e("labelRunnerFolder"), ": "]
							}), /* @__PURE__ */ (0, Y.jsx)("span", {
								className: "font-mono",
								children: i?.folder || "mothowl"
							})] }),
							/* @__PURE__ */ (0, Y.jsxs)("div", { children: [/* @__PURE__ */ (0, Y.jsxs)("span", {
								className: "text-muted-foreground",
								children: [e("labelRunnerToken"), ": "]
							}), /* @__PURE__ */ (0, Y.jsx)("span", {
								className: "font-mono",
								children: i?.has_token ? e("runnerTokenSet") : e("runnerTokenMissing")
							})] }),
							/* @__PURE__ */ (0, Y.jsxs)("div", { children: [/* @__PURE__ */ (0, Y.jsxs)("span", {
								className: "text-muted-foreground",
								children: [e("labelRunnerProjectRoot"), ": "]
							}), /* @__PURE__ */ (0, Y.jsx)("span", {
								className: "font-mono",
								children: i?.project_root || "/workspace/project"
							})] }),
							/* @__PURE__ */ (0, Y.jsxs)("div", { children: [/* @__PURE__ */ (0, Y.jsxs)("span", {
								className: "text-muted-foreground",
								children: [e("labelRunnerOpsConcurrent"), ": "]
							}), /* @__PURE__ */ (0, Y.jsx)("span", {
								className: "font-mono",
								children: i?.ops_max_concurrent ?? 4
							})] }),
							/* @__PURE__ */ (0, Y.jsxs)("div", { children: [/* @__PURE__ */ (0, Y.jsxs)("span", {
								className: "text-muted-foreground",
								children: [e("labelRunnerItemsConcurrent"), ": "]
							}), /* @__PURE__ */ (0, Y.jsx)("span", {
								className: "font-mono",
								children: i?.items_max_concurrent ?? 6
							})] })
						]
					})
				]
			}),
			/* @__PURE__ */ (0, Y.jsxs)("div", {
				className: "grid grid-cols-1 gap-4 lg:grid-cols-2",
				children: [/* @__PURE__ */ (0, Y.jsxs)("section", {
					className: "rounded-lg border border-border bg-card p-4",
					children: [
						/* @__PURE__ */ (0, Y.jsxs)("h2", {
							className: "flex items-center gap-1.5 text-sm font-medium",
							children: [/* @__PURE__ */ (0, Y.jsx)(te, { className: "size-4" }), e("schedulesTitle")]
						}),
						n?.schedule_error ? /* @__PURE__ */ (0, Y.jsx)("p", {
							className: "mt-2 text-xs text-destructive",
							children: n.schedule_error
						}) : null,
						W.length === 0 ? /* @__PURE__ */ (0, Y.jsx)("p", {
							className: "mt-3 text-xs text-muted-foreground",
							children: e("schedulesEmpty")
						}) : /* @__PURE__ */ (0, Y.jsx)("div", {
							className: "mt-3 divide-y divide-border rounded-md border border-border text-xs",
							children: W.map((n) => /* @__PURE__ */ (0, Y.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-2 px-3 py-2",
								children: [/* @__PURE__ */ (0, Y.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, Y.jsx)("div", {
										className: "truncate font-medium",
										children: n.name || n.title || n.id
									}), /* @__PURE__ */ (0, Y.jsx)("div", {
										className: "font-mono text-[11px] text-muted-foreground",
										children: n.cron || n.schedule || n.id
									})]
								}), t?.admin ? /* @__PURE__ */ (0, Y.jsxs)("button", {
									type: "button",
									disabled: ie === n.id,
									onClick: () => void et(n.id),
									className: "inline-flex items-center gap-1 rounded-md border border-input bg-background px-2.5 py-1 text-[11px] font-medium hover:bg-accent disabled:opacity-50",
									children: [/* @__PURE__ */ (0, Y.jsx)(ce, { className: "size-3" }), e("actionRunSchedule")]
								}) : null]
							}, n.id))
						})
					]
				}), /* @__PURE__ */ (0, Y.jsxs)("section", {
					className: "rounded-lg border border-border bg-card p-4",
					children: [
						/* @__PURE__ */ (0, Y.jsxs)("h2", {
							className: "flex items-center gap-1.5 text-sm font-medium",
							children: [/* @__PURE__ */ (0, Y.jsx)(nt, { className: "size-4" }), e("guardTitle")]
						}),
						/* @__PURE__ */ (0, Y.jsxs)("form", {
							onSubmit: (e) => void ue(e),
							className: "mt-3 flex gap-2",
							children: [/* @__PURE__ */ (0, Y.jsx)("input", {
								type: "text",
								value: o,
								onChange: (e) => s(e.target.value),
								placeholder: e("guardPlaceholder"),
								className: "min-w-0 flex-1 rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
							}), /* @__PURE__ */ (0, Y.jsx)("button", {
								type: "submit",
								className: "rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90",
								children: e("actionCheckGuard")
							})]
						}),
						c ? /* @__PURE__ */ (0, Y.jsxs)("div", {
							className: "mt-3 space-y-1.5 rounded-md border border-border bg-muted/40 p-3 text-xs",
							children: [/* @__PURE__ */ (0, Y.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2",
								children: [
									/* @__PURE__ */ (0, Y.jsx)(ai, { level: c.level }),
									/* @__PURE__ */ (0, Y.jsx)("span", {
										className: "font-mono",
										children: c.action
									}),
									/* @__PURE__ */ (0, Y.jsx)("span", {
										className: "text-muted-foreground",
										children: c.level === "BLOCKED" ? e("guardDenied") : c.requires_approval ? e("guardApprovalReq") : e("guardUnattended")
									})
								]
							}), /* @__PURE__ */ (0, Y.jsx)("p", {
								className: "text-muted-foreground",
								children: c.reason
							})]
						}) : null
					]
				})]
			}),
			/* @__PURE__ */ (0, Y.jsxs)("section", {
				className: "rounded-lg border border-border bg-card p-4",
				children: [/* @__PURE__ */ (0, Y.jsx)("h2", {
					className: "text-sm font-medium",
					children: e("settingsTitle")
				}), t?.admin ? /* @__PURE__ */ (0, Y.jsxs)("form", {
					onSubmit: (e) => void tt(e),
					className: "mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3",
					children: [
						/* @__PURE__ */ (0, Y.jsxs)("label", {
							className: "flex flex-col gap-1 text-xs",
							children: [/* @__PURE__ */ (0, Y.jsx)("span", {
								className: "text-muted-foreground",
								children: e("labelDailyBudget")
							}), /* @__PURE__ */ (0, Y.jsx)("input", {
								type: "number",
								min: 0,
								max: 50,
								value: I,
								onChange: (e) => L(Number(e.target.value)),
								className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
							})]
						}),
						/* @__PURE__ */ (0, Y.jsxs)("label", {
							className: "flex flex-col gap-1 text-xs",
							children: [/* @__PURE__ */ (0, Y.jsx)("span", {
								className: "text-muted-foreground",
								children: e("labelPerRepoCap")
							}), /* @__PURE__ */ (0, Y.jsx)("input", {
								type: "number",
								min: 1,
								max: 10,
								value: oe,
								onChange: (e) => R(Number(e.target.value)),
								className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
							})]
						}),
						/* @__PURE__ */ (0, Y.jsxs)("label", {
							className: "flex flex-col gap-1 text-xs",
							children: [/* @__PURE__ */ (0, Y.jsx)("span", {
								className: "text-muted-foreground",
								children: e("labelCooldownDays")
							}), /* @__PURE__ */ (0, Y.jsx)("input", {
								type: "number",
								min: 1,
								max: 90,
								value: se,
								onChange: (e) => z(Number(e.target.value)),
								className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
							})]
						}),
						/* @__PURE__ */ (0, Y.jsxs)("label", {
							className: "flex items-center gap-2 text-xs",
							children: [/* @__PURE__ */ (0, Y.jsx)("input", {
								type: "checkbox",
								checked: B,
								onChange: (e) => V(e.target.checked)
							}), /* @__PURE__ */ (0, Y.jsx)("span", { children: e("labelAutoHealL1") })]
						}),
						/* @__PURE__ */ (0, Y.jsxs)("label", {
							className: "flex items-center gap-2 text-xs",
							children: [/* @__PURE__ */ (0, Y.jsx)("input", {
								type: "checkbox",
								checked: H,
								onChange: (e) => le(e.target.checked)
							}), /* @__PURE__ */ (0, Y.jsx)("span", { children: e("labelAutoDispatchL2") })]
						}),
						/* @__PURE__ */ (0, Y.jsx)("div", {
							className: "flex items-center justify-end",
							children: /* @__PURE__ */ (0, Y.jsx)("button", {
								type: "submit",
								className: "rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90",
								children: e("actionSaveSettings")
							})
						})
					]
				}) : /* @__PURE__ */ (0, Y.jsx)("p", {
					className: "mt-2 text-xs text-muted-foreground",
					children: e("settingsReadOnly")
				})]
			})
		]
	});
}
// src/views/logs.tsx
function ra() {
	let e = X(), { overview: t, refresh: n } = Z(), [r, i] = (0, d.useState)("all"), [a, o] = (0, d.useState)(null), [s, c] = (0, d.useState)(!1), [l, u] = (0, d.useState)(""), [f, p] = (0, d.useState)([]), m = t?.latest_inspection?.findings, h = m?.volumes ?? [], g = m?.noise_evaluation ?? {}, _ = [
		...(g.unexpected ?? []).map((e) => ({
			bucket: "unexpected",
			cluster: e
		})),
		...(g.expired ?? []).map((e) => ({
			bucket: "expired",
			cluster: e
		})),
		...(g.suppressed ?? []).map((e) => ({
			bucket: "suppressed",
			cluster: e
		}))
	].filter((e) => r === "all" || e.bucket === r);
	async function v(e) {
		o(e), c(!0), u(""), p([]);
		try {
			let t = await tr({
				app: e.app,
				around_ts: e.last_ts ? Math.floor(e.last_ts) : void 0,
				window_s: 120
			});
			p(t.lines ?? []);
		} catch (e) {
			u(e.message || "failed");
		} finally {
			c(!1);
		}
	}
	return /* @__PURE__ */ (0, Y.jsxs)("div", {
		className: "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 lg:p-6",
		children: [
			/* @__PURE__ */ (0, Y.jsxs)("header", {
				className: "flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3",
				children: [/* @__PURE__ */ (0, Y.jsxs)("div", { children: [/* @__PURE__ */ (0, Y.jsx)("h1", {
					className: "text-base font-semibold tracking-tight",
					children: e("titleLogs")
				}), /* @__PURE__ */ (0, Y.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: e("subtitleLogs")
				})] }), /* @__PURE__ */ (0, Y.jsx)($, {
					label: e("actionRefresh"),
					onClick: () => void n(),
					children: /* @__PURE__ */ (0, Y.jsx)(U, { className: "size-4" })
				})]
			}),
			/* @__PURE__ */ (0, Y.jsxs)("div", {
				className: "grid grid-cols-1 gap-4 lg:grid-cols-2",
				children: [/* @__PURE__ */ (0, Y.jsxs)("section", {
					className: "min-w-0 rounded-lg border border-border bg-card",
					children: [/* @__PURE__ */ (0, Y.jsx)("div", {
						className: "border-b border-border px-3 py-2.5 text-sm font-medium",
						children: e("volumesTitle")
					}), h.length === 0 ? /* @__PURE__ */ (0, Y.jsx)("p", {
						className: "px-3 py-6 text-center text-xs text-muted-foreground",
						children: e("volumesEmpty")
					}) : /* @__PURE__ */ (0, Y.jsx)("div", {
						className: "divide-y divide-border text-xs",
						children: h.slice(0, 12).map((e) => /* @__PURE__ */ (0, Y.jsxs)("div", {
							className: "flex items-center justify-between gap-2 px-3 py-2",
							children: [/* @__PURE__ */ (0, Y.jsx)("span", {
								className: "truncate font-mono",
								children: e.app
							}), /* @__PURE__ */ (0, Y.jsx)("span", {
								className: "font-mono text-muted-foreground",
								children: e.count.toLocaleString()
							})]
						}, e.app))
					})]
				}), /* @__PURE__ */ (0, Y.jsxs)("section", {
					className: "min-w-0 rounded-lg border border-border bg-card",
					children: [/* @__PURE__ */ (0, Y.jsxs)("div", {
						className: "flex items-center justify-between border-b border-border px-3 py-2.5",
						children: [/* @__PURE__ */ (0, Y.jsx)("span", {
							className: "text-sm font-medium",
							children: e("drilldownTitle")
						}), a ? /* @__PURE__ */ (0, Y.jsx)("span", {
							className: "font-mono text-[11px] text-muted-foreground",
							children: a.app
						}) : null]
					}), /* @__PURE__ */ (0, Y.jsx)("div", {
						className: "p-3 text-xs",
						children: a ? s ? /* @__PURE__ */ (0, Y.jsx)("p", {
							className: "text-muted-foreground",
							children: e("drilldownLoading")
						}) : l ? /* @__PURE__ */ (0, Y.jsx)("p", {
							className: "text-destructive",
							children: l
						}) : f.length === 0 ? /* @__PURE__ */ (0, Y.jsx)("p", {
							className: "text-muted-foreground",
							children: e("drilldownEmpty")
						}) : /* @__PURE__ */ (0, Y.jsx)("div", {
							className: "max-h-60 space-y-1 overflow-y-auto rounded-md bg-muted/40 p-2 font-mono text-[11px]",
							children: f.map((e, t) => /* @__PURE__ */ (0, Y.jsxs)("div", {
								className: "break-all",
								children: [
									/* @__PURE__ */ (0, Y.jsx)("span", {
										className: "text-muted-foreground",
										children: e.timestamp
									}),
									" ",
									/* @__PURE__ */ (0, Y.jsx)("span", { children: e.line })
								]
							}, `${e.timestamp}-${t}`))
						}) : /* @__PURE__ */ (0, Y.jsx)("p", {
							className: "text-muted-foreground",
							children: e("drilldownHint")
						})
					})]
				})]
			}),
			/* @__PURE__ */ (0, Y.jsxs)("section", {
				className: "min-w-0 rounded-lg border border-border bg-card",
				children: [/* @__PURE__ */ (0, Y.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-2.5",
					children: [/* @__PURE__ */ (0, Y.jsx)("h2", {
						className: "text-sm font-medium",
						children: e("fingerprintsTitle")
					}), /* @__PURE__ */ (0, Y.jsx)("div", {
						className: "flex flex-wrap items-center gap-1",
						children: [
							"all",
							"unexpected",
							"expired",
							"suppressed"
						].map((t) => /* @__PURE__ */ (0, Y.jsx)("button", {
							type: "button",
							onClick: () => i(t),
							className: `rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${r === t ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"}`,
							children: e(t === "all" ? "filterAll" : t === "unexpected" ? "filterUnexpected" : t === "expired" ? "filterExpired" : "filterSuppressed")
						}, t))
					})]
				}), _.length === 0 ? /* @__PURE__ */ (0, Y.jsx)("p", {
					className: "px-3 py-8 text-center text-xs text-muted-foreground",
					children: e("fingerprintsEmpty")
				}) : /* @__PURE__ */ (0, Y.jsx)("div", {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ (0, Y.jsxs)("table", {
						className: "w-full min-w-[680px] text-left text-xs",
						children: [/* @__PURE__ */ (0, Y.jsx)("thead", {
							className: "border-b border-border bg-muted/40 text-muted-foreground",
							children: /* @__PURE__ */ (0, Y.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, Y.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colApp")
								}),
								/* @__PURE__ */ (0, Y.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colStatus")
								}),
								/* @__PURE__ */ (0, Y.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colCount")
								}),
								/* @__PURE__ */ (0, Y.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colFingerprint")
								}),
								/* @__PURE__ */ (0, Y.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colTemplate")
								}),
								/* @__PURE__ */ (0, Y.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colTicket")
								})
							] })
						}), /* @__PURE__ */ (0, Y.jsx)("tbody", {
							className: "divide-y divide-border",
							children: _.map(({ bucket: t, cluster: n }) => {
								let r = t === "expired";
								return /* @__PURE__ */ (0, Y.jsxs)("tr", {
									onClick: () => void v(n),
									className: `cursor-pointer hover:bg-muted/40 ${r ? "bg-amber-500/8" : ""}`,
									children: [
										/* @__PURE__ */ (0, Y.jsx)("td", {
											className: "px-3 py-2 font-mono text-[11px]",
											children: n.app
										}),
										/* @__PURE__ */ (0, Y.jsx)("td", {
											className: "px-3 py-2",
											children: /* @__PURE__ */ (0, Y.jsx)("span", {
												className: `rounded-full px-2 py-0.5 text-[11px] font-medium ${t === "unexpected" ? "bg-destructive/12 text-destructive" : r ? "bg-amber-500/20 text-amber-800 dark:text-amber-200" : "bg-muted text-muted-foreground"}`,
												children: e(t === "unexpected" ? "filterUnexpected" : r ? "filterExpired" : "filterSuppressed")
											})
										}),
										/* @__PURE__ */ (0, Y.jsx)("td", {
											className: "px-3 py-2 font-mono",
											children: n.count
										}),
										/* @__PURE__ */ (0, Y.jsx)("td", {
											className: "px-3 py-2 font-mono text-[11px] text-muted-foreground",
											children: n.fingerprint.slice(0, 12)
										}),
										/* @__PURE__ */ (0, Y.jsx)("td", {
											className: "max-w-md truncate px-3 py-2 font-mono text-[11px]",
											children: n.template || n.sample || "—"
										}),
										/* @__PURE__ */ (0, Y.jsx)("td", {
											className: "px-3 py-2",
											children: n.ticket ? /* @__PURE__ */ (0, Y.jsx)("span", {
												className: "font-mono text-[11px] text-muted-foreground",
												children: n.ticket
											}) : "—"
										})
									]
								}, `${t}-${n.fingerprint}-${n.app}`);
							})
						})]
					})
				})]
			})
		]
	});
}
// src/views/overview.tsx
function ia() {
	let e = X(), { me: t } = (0, ea.useSession)(), { overview: n, omni: r, agents: i, loading: a, error: o, refresh: s, startInspect: c, startOmniSync: l, muteTaskItem: u } = Z();
	if (a && !n) return /* @__PURE__ */ (0, Y.jsx)("div", {
		className: "p-6 text-sm text-muted-foreground",
		children: e("loading")
	});
	if (o && !n) return /* @__PURE__ */ (0, Y.jsxs)("div", {
		className: "flex flex-col items-start gap-3 p-6",
		children: [/* @__PURE__ */ (0, Y.jsx)("p", {
			className: "text-sm text-destructive",
			children: e("errorLoad", { msg: o })
		}), /* @__PURE__ */ (0, Y.jsx)("button", {
			type: "button",
			onClick: () => void s(),
			className: "rounded-md border border-input bg-background px-3 py-1.5 text-xs font-medium hover:bg-accent",
			children: e("retry")
		})]
	});
	let d = n?.pipeline, f = n?.heartbeat, p = r?.quota_usage ?? n?.omni_summary?.quota ?? {}, m = (n?.tasks ?? []).filter((e) => e.runner_status !== "done" && e.runner_status !== "archived"), h = /* @__PURE__ */ new Map(), g = /* @__PURE__ */ new Map();
	for (let e of i?.dispatches ?? []) e.task_id != null && !h.has(e.task_id) && h.set(e.task_id, e), e.session_id && !g.has(e.session_id) && g.set(e.session_id, e);
	let _ = n?.latest_inspection?.min_tls_days, v = !!f?.busy_op, y = (n?.runner?.benchyard_url ?? "").replace(/\/+$/, ""), b = n?.runner?.workspace ?? "", x = p.dispatched_today ?? p.daily_dispatched ?? 0, S = p.daily_dispatch_budget ?? p.daily_budget ?? r?.settings.daily_dispatch_budget ?? 12, C = i?.active_count ?? i?.running_count ?? 0;
	return /* @__PURE__ */ (0, Y.jsxs)("div", {
		className: "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 lg:p-6",
		children: [
			/* @__PURE__ */ (0, Y.jsxs)("header", {
				className: "flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3",
				children: [/* @__PURE__ */ (0, Y.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, Y.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, Y.jsx)("h1", {
							className: "text-base font-semibold tracking-tight",
							children: e("titleOverview")
						}), /* @__PURE__ */ (0, Y.jsxs)("span", {
							className: "inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300",
							children: [/* @__PURE__ */ (0, Y.jsx)("span", { className: "size-1.5 rounded-full bg-emerald-500" }), v ? e("statusScanning", { op: f?.busy_op ?? "" }) : e("statusAlive")]
						})]
					}), /* @__PURE__ */ (0, Y.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: e("subtitleOverview")
					})]
				}), /* @__PURE__ */ (0, Y.jsxs)("div", {
					className: "flex items-center gap-1.5",
					children: [
						t?.admin ? /* @__PURE__ */ (0, Y.jsxs)(Y.Fragment, { children: [/* @__PURE__ */ (0, Y.jsx)($, {
							label: e("actionInspect"),
							disabled: v,
							onClick: () => void c(),
							children: /* @__PURE__ */ (0, Y.jsx)(dt, { className: "size-4" })
						}), /* @__PURE__ */ (0, Y.jsx)($, {
							label: e("actionSyncOmni"),
							onClick: () => void l(),
							children: /* @__PURE__ */ (0, Y.jsx)(E, { className: "size-4" })
						})] }) : null,
						/* @__PURE__ */ (0, Y.jsx)($, {
							label: e("actionRefresh"),
							onClick: () => void s(),
							children: /* @__PURE__ */ (0, Y.jsx)(U, { className: "size-4" })
						}),
						/* @__PURE__ */ (0, Y.jsx)(G.Link, {
							to: "/argos",
							title: e("actionOpenArgos"),
							"aria-label": e("actionOpenArgos"),
							className: "inline-flex size-8 items-center justify-center rounded-md border border-input bg-background text-foreground hover:bg-accent",
							children: /* @__PURE__ */ (0, Y.jsx)(I, { className: "size-4" })
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, Y.jsxs)("section", {
				className: "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, Y.jsx)(aa, {
						label: e("metricOpenAnomalies"),
						value: String(d?.open_tasks ?? 0)
					}),
					/* @__PURE__ */ (0, Y.jsx)(aa, {
						label: e("metricActiveAgents"),
						value: String(C),
						to: "/mothowl/agents"
					}),
					/* @__PURE__ */ (0, Y.jsx)(aa, {
						label: e("metricVerified"),
						value: String(d?.auto_verified_count ?? 0)
					}),
					/* @__PURE__ */ (0, Y.jsx)(aa, {
						label: e("metricMinTls"),
						value: _ == null ? e("metricDash") : e("metricDays", { days: _ })
					})
				]
			}),
			i && i.needs_human_count > 0 ? /* @__PURE__ */ (0, Y.jsxs)("section", {
				className: "flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/45 bg-amber-500/10 px-3 py-2 text-xs text-amber-900 dark:text-amber-200",
				children: [/* @__PURE__ */ (0, Y.jsx)("span", {
					className: "font-medium",
					children: e("fleetNeedsActionBanner", { count: i.needs_human_count })
				}), /* @__PURE__ */ (0, Y.jsx)(G.Link, {
					to: "/mothowl/agents",
					className: "font-semibold underline",
					children: e("fleetOpenQueue")
				})]
			}) : i?.configured ? /* @__PURE__ */ (0, Y.jsxs)("section", {
				className: "flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-900 dark:text-emerald-200",
				children: [/* @__PURE__ */ (0, Y.jsx)("span", { children: e("fleetNoAction") }), /* @__PURE__ */ (0, Y.jsx)(G.Link, {
					to: "/mothowl/agents",
					className: "font-medium underline",
					children: e("fleetOpenQueue")
				})]
			}) : null,
			/* @__PURE__ */ (0, Y.jsx)("section", {
				className: "rounded-lg border border-border bg-card p-3",
				children: /* @__PURE__ */ (0, Y.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-2 text-xs",
					children: [/* @__PURE__ */ (0, Y.jsx)("span", {
						className: "font-medium text-foreground",
						children: e("governorTitle")
					}), /* @__PURE__ */ (0, Y.jsxs)("div", {
						className: "flex flex-wrap items-center gap-3 text-muted-foreground",
						children: [
							/* @__PURE__ */ (0, Y.jsx)("span", { children: e("governorDaily", {
								used: x,
								budget: S
							}) }),
							/* @__PURE__ */ (0, Y.jsx)("span", { children: e("governorPerRepo", { cap: p.per_repo_open_pr_cap ?? r?.settings.per_repo_open_pr_cap ?? 1 }) }),
							/* @__PURE__ */ (0, Y.jsx)("span", { children: e("governorCooldown", { days: p.dismiss_cooldown_days ?? r?.settings.dismiss_cooldown_days ?? 14 }) })
						]
					})]
				})
			}),
			/* @__PURE__ */ (0, Y.jsxs)("section", {
				className: "min-w-0 rounded-lg border border-border bg-card",
				children: [/* @__PURE__ */ (0, Y.jsxs)("div", {
					className: "flex items-center justify-between border-b border-border px-3 py-2.5",
					children: [/* @__PURE__ */ (0, Y.jsx)("h2", {
						className: "text-sm font-medium",
						children: e("anomaliesTitle")
					}), /* @__PURE__ */ (0, Y.jsx)("span", {
						className: "font-mono text-xs text-muted-foreground",
						children: m.length
					})]
				}), m.length === 0 ? /* @__PURE__ */ (0, Y.jsx)("p", {
					className: "px-3 py-8 text-center text-xs text-muted-foreground",
					children: e("anomaliesEmpty")
				}) : /* @__PURE__ */ (0, Y.jsx)("div", {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ (0, Y.jsxs)("table", {
						className: "w-full min-w-[680px] text-left text-xs",
						children: [/* @__PURE__ */ (0, Y.jsx)("thead", {
							className: "border-b border-border bg-muted/40 text-muted-foreground",
							children: /* @__PURE__ */ (0, Y.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, Y.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colTarget")
								}),
								/* @__PURE__ */ (0, Y.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colIssue")
								}),
								/* @__PURE__ */ (0, Y.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colLevel")
								}),
								/* @__PURE__ */ (0, Y.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colHits")
								}),
								/* @__PURE__ */ (0, Y.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colAgent")
								}),
								/* @__PURE__ */ (0, Y.jsx)("th", {
									className: "px-3 py-2 text-right font-medium",
									children: e("colActions")
								})
							] })
						}), /* @__PURE__ */ (0, Y.jsx)("tbody", {
							className: "divide-y divide-border",
							children: m.map((t) => {
								let n = h.get(t.id) ?? (t.session_id ? g.get(t.session_id) : void 0), r = t.session_id && y && (t.workspace_id || b) ? `${y}/w/${encodeURIComponent(t.workspace_id || b)}/s/${encodeURIComponent(t.session_id)}` : void 0, i = n?.session_url || r, a = n?.state || (t.session_id ? t.runner_status : "");
								return /* @__PURE__ */ (0, Y.jsxs)("tr", {
									className: "hover:bg-muted/30",
									children: [
										/* @__PURE__ */ (0, Y.jsx)("td", {
											className: "px-3 py-2 font-mono text-[11px]",
											children: t.target
										}),
										/* @__PURE__ */ (0, Y.jsxs)("td", {
											className: "max-w-md px-3 py-2",
											children: [/* @__PURE__ */ (0, Y.jsx)("div", {
												className: "truncate font-medium text-foreground",
												children: t.title
											}), /* @__PURE__ */ (0, Y.jsx)("div", {
												className: "truncate text-[11px] text-muted-foreground",
												children: t.detail
											})]
										}),
										/* @__PURE__ */ (0, Y.jsx)("td", {
											className: "px-3 py-2",
											children: /* @__PURE__ */ (0, Y.jsx)(ai, { level: t.autonomy_level })
										}),
										/* @__PURE__ */ (0, Y.jsx)("td", {
											className: "px-3 py-2 font-mono",
											children: t.hit_count
										}),
										/* @__PURE__ */ (0, Y.jsx)("td", {
											className: "px-3 py-2",
											children: /* @__PURE__ */ (0, Y.jsxs)("div", {
												className: "flex flex-wrap items-center gap-1.5",
												children: [/* @__PURE__ */ (0, Y.jsx)(si, {
													url: i,
													refLabel: t.ref
												}), a ? /* @__PURE__ */ (0, Y.jsx)(ii, { state: a }) : null]
											})
										}),
										/* @__PURE__ */ (0, Y.jsx)("td", {
											className: "px-3 py-2",
											children: /* @__PURE__ */ (0, Y.jsx)("div", {
												className: "flex items-center justify-end gap-1",
												children: /* @__PURE__ */ (0, Y.jsx)($, {
													label: e("actionMute14d"),
													onClick: () => void u(t),
													children: /* @__PURE__ */ (0, Y.jsx)(lt, { className: "size-3.5" })
												})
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
function aa({ label: e, value: t, to: n }) {
	let r = /* @__PURE__ */ (0, Y.jsxs)(Y.Fragment, { children: [/* @__PURE__ */ (0, Y.jsx)("div", {
		className: "truncate text-[11px] text-muted-foreground",
		children: e
	}), /* @__PURE__ */ (0, Y.jsx)("div", {
		className: "mt-1 truncate font-mono text-xl font-semibold text-foreground",
		children: t
	})] }), i = "min-w-0 rounded-lg border border-border bg-card px-3.5 py-3";
	return n ? /* @__PURE__ */ (0, Y.jsx)(G.Link, {
		to: n,
		className: `${i} hover:bg-accent`,
		children: r
	}) : /* @__PURE__ */ (0, Y.jsx)("div", {
		className: i,
		children: r
	});
}
// src/views/probes.tsx
function oa() {
	let e = X(), { overview: t, refresh: n } = Z(), r = t?.instances ?? [], i = t?.latest_inspection?.report?.cases ?? [];
	return /* @__PURE__ */ (0, Y.jsxs)("div", {
		className: "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 lg:p-6",
		children: [
			/* @__PURE__ */ (0, Y.jsxs)("header", {
				className: "flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3",
				children: [/* @__PURE__ */ (0, Y.jsxs)("div", { children: [/* @__PURE__ */ (0, Y.jsx)("h1", {
					className: "text-base font-semibold tracking-tight",
					children: e("titleProbes")
				}), /* @__PURE__ */ (0, Y.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: e("subtitleProbes")
				})] }), /* @__PURE__ */ (0, Y.jsxs)("div", {
					className: "flex items-center gap-1.5",
					children: [
						/* @__PURE__ */ (0, Y.jsx)(G.Link, {
							to: "/argos",
							title: e("actionOpenArgos"),
							"aria-label": e("actionOpenArgos"),
							className: "inline-flex size-8 items-center justify-center rounded-md border border-input bg-background text-foreground hover:bg-accent",
							children: /* @__PURE__ */ (0, Y.jsx)(I, { className: "size-4" })
						}),
						/* @__PURE__ */ (0, Y.jsx)(G.Link, {
							to: "/metrics",
							title: e("actionOpenMetrics"),
							"aria-label": e("actionOpenMetrics"),
							className: "inline-flex size-8 items-center justify-center rounded-md border border-input bg-background text-foreground hover:bg-accent",
							children: /* @__PURE__ */ (0, Y.jsx)(A, { className: "size-4" })
						}),
						/* @__PURE__ */ (0, Y.jsx)($, {
							label: e("actionRefresh"),
							onClick: () => void n(),
							children: /* @__PURE__ */ (0, Y.jsx)(U, { className: "size-4" })
						})
					]
				})]
			}),
			r.length > 0 ? /* @__PURE__ */ (0, Y.jsx)("section", {
				className: "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3",
				children: r.map((t) => /* @__PURE__ */ (0, Y.jsxs)("div", {
					className: "min-w-0 rounded-lg border border-border bg-card p-3",
					children: [/* @__PURE__ */ (0, Y.jsxs)("div", {
						className: "flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, Y.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, Y.jsx)("div", {
								className: "truncate text-sm font-medium",
								children: t.name
							}), /* @__PURE__ */ (0, Y.jsx)("div", {
								className: "truncate text-[11px] text-muted-foreground",
								children: t.transport
							})]
						}), /* @__PURE__ */ (0, Y.jsx)(Q, { status: t.status })]
					}), /* @__PURE__ */ (0, Y.jsxs)("div", {
						className: "mt-2 flex items-center gap-3 font-mono text-[11px] text-muted-foreground",
						children: [
							/* @__PURE__ */ (0, Y.jsxs)("span", { children: [
								t.pass_count,
								"/",
								t.total_count
							] }),
							/* @__PURE__ */ (0, Y.jsx)("span", { children: e("metricSeconds", { sec: t.max_latency_s.toFixed(2) }) }),
							/* @__PURE__ */ (0, Y.jsx)("span", { children: t.min_tls_days == null ? e("metricDash") : `TLS ${e("metricDays", { days: t.min_tls_days })}` })
						]
					})]
				}, t.id))
			}) : null,
			/* @__PURE__ */ (0, Y.jsxs)("section", {
				className: "min-w-0 rounded-lg border border-border bg-card",
				children: [/* @__PURE__ */ (0, Y.jsxs)("div", {
					className: "flex items-center justify-between border-b border-border px-3 py-2.5",
					children: [/* @__PURE__ */ (0, Y.jsx)("h2", {
						className: "text-sm font-medium",
						children: e("probesTitle")
					}), /* @__PURE__ */ (0, Y.jsx)("span", {
						className: "font-mono text-xs text-muted-foreground",
						children: i.length
					})]
				}), i.length === 0 ? /* @__PURE__ */ (0, Y.jsx)("p", {
					className: "px-3 py-8 text-center text-xs text-muted-foreground",
					children: e("probesEmpty")
				}) : /* @__PURE__ */ (0, Y.jsx)("div", {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ (0, Y.jsxs)("table", {
						className: "w-full min-w-[680px] text-left text-xs",
						children: [/* @__PURE__ */ (0, Y.jsx)("thead", {
							className: "border-b border-border bg-muted/40 text-muted-foreground",
							children: /* @__PURE__ */ (0, Y.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, Y.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colTarget")
								}),
								/* @__PURE__ */ (0, Y.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colStatus")
								}),
								/* @__PURE__ */ (0, Y.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colLatency")
								}),
								/* @__PURE__ */ (0, Y.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colTls")
								}),
								/* @__PURE__ */ (0, Y.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colIssue")
								})
							] })
						}), /* @__PURE__ */ (0, Y.jsx)("tbody", {
							className: "divide-y divide-border",
							children: i.map((t) => {
								let n = t.metrics?.tls_days_remaining;
								return /* @__PURE__ */ (0, Y.jsxs)("tr", {
									className: "hover:bg-muted/30",
									children: [
										/* @__PURE__ */ (0, Y.jsx)("td", {
											className: "px-3 py-2 font-medium",
											children: t.title
										}),
										/* @__PURE__ */ (0, Y.jsx)("td", {
											className: "px-3 py-2",
											children: /* @__PURE__ */ (0, Y.jsx)(Q, { status: t.status })
										}),
										/* @__PURE__ */ (0, Y.jsx)("td", {
											className: "px-3 py-2 font-mono",
											children: e("metricSeconds", { sec: (t.elapsed_s ?? 0).toFixed(2) })
										}),
										/* @__PURE__ */ (0, Y.jsx)("td", {
											className: "px-3 py-2 font-mono",
											children: n == null ? e("metricDash") : e("metricDays", { days: n })
										}),
										/* @__PURE__ */ (0, Y.jsx)("td", {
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
function sa() {
	let e = X(), { me: t } = (0, ea.useSession)(), { omni: n, refresh: r, startOptimize: i } = Z(), [a, o] = (0, d.useState)(!1), s = (n?.repo_matrix ?? []).filter((e) => {
		if (!a) return !0;
		let t = e.policy ?? e.policy_summary, n = t?.issues ?? [], r = Object.values(t?.rules ?? {});
		return n.length > 0 || r.some((e) => e === "fail" || e === "warn") || e.health_score < 95;
	}), c = n?.canaries ?? [];
	return /* @__PURE__ */ (0, Y.jsxs)("div", {
		className: "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 lg:p-6",
		children: [
			/* @__PURE__ */ (0, Y.jsxs)("header", {
				className: "flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3",
				children: [/* @__PURE__ */ (0, Y.jsxs)("div", { children: [/* @__PURE__ */ (0, Y.jsx)("h1", {
					className: "text-base font-semibold tracking-tight",
					children: e("titleRepos")
				}), /* @__PURE__ */ (0, Y.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: e("subtitleRepos")
				})] }), /* @__PURE__ */ (0, Y.jsxs)("div", {
					className: "flex items-center gap-1.5",
					children: [
						/* @__PURE__ */ (0, Y.jsx)("button", {
							type: "button",
							onClick: () => o((e) => !e),
							className: `rounded-md border px-2.5 py-1.5 text-xs font-medium ${a ? "border-primary bg-primary text-primary-foreground" : "border-input bg-background text-foreground hover:bg-accent"}`,
							children: e("filterDrifted")
						}),
						t?.admin ? /* @__PURE__ */ (0, Y.jsx)($, {
							label: e("actionOptimize"),
							onClick: () => void i(),
							children: /* @__PURE__ */ (0, Y.jsx)(et, { className: "size-4" })
						}) : null,
						/* @__PURE__ */ (0, Y.jsx)($, {
							label: e("actionRefresh"),
							onClick: () => void r(),
							children: /* @__PURE__ */ (0, Y.jsx)(U, { className: "size-4" })
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, Y.jsx)("section", {
				className: "min-w-0 rounded-lg border border-border bg-card",
				children: /* @__PURE__ */ (0, Y.jsx)("div", {
					className: "overflow-x-auto",
					children: s.length === 0 ? /* @__PURE__ */ (0, Y.jsx)("p", {
						className: "px-3 py-8 text-center text-xs text-muted-foreground",
						children: e("reposEmpty")
					}) : /* @__PURE__ */ (0, Y.jsxs)("table", {
						className: "w-full min-w-[680px] text-left text-xs",
						children: [/* @__PURE__ */ (0, Y.jsx)("thead", {
							className: "border-b border-border bg-muted/40 text-muted-foreground",
							children: /* @__PURE__ */ (0, Y.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, Y.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colRepo")
								}),
								/* @__PURE__ */ (0, Y.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colBranch")
								}),
								/* @__PURE__ */ (0, Y.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colHealth")
								}),
								/* @__PURE__ */ (0, Y.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colPolicy")
								})
							] })
						}), /* @__PURE__ */ (0, Y.jsx)("tbody", {
							className: "divide-y divide-border",
							children: s.map((e) => {
								let t = (e.policy ?? e.policy_summary)?.issues ?? [];
								return /* @__PURE__ */ (0, Y.jsxs)("tr", {
									className: "hover:bg-muted/30",
									children: [
										/* @__PURE__ */ (0, Y.jsx)("td", {
											className: "px-3 py-2 font-mono text-[11px] font-medium",
											children: e.repo
										}),
										/* @__PURE__ */ (0, Y.jsx)("td", {
											className: "px-3 py-2 font-mono text-[11px] text-muted-foreground",
											children: e.branch
										}),
										/* @__PURE__ */ (0, Y.jsx)("td", {
											className: "px-3 py-2 font-mono",
											children: e.health_score
										}),
										/* @__PURE__ */ (0, Y.jsx)("td", {
											className: "max-w-md truncate px-3 py-2 text-muted-foreground",
											children: t.length > 0 ? t.join(" · ") : "—"
										})
									]
								}, e.repo);
							})
						})]
					})
				})
			}),
			/* @__PURE__ */ (0, Y.jsxs)("section", {
				className: "min-w-0 rounded-lg border border-border bg-card",
				children: [/* @__PURE__ */ (0, Y.jsx)("div", {
					className: "border-b border-border px-3 py-2.5 text-sm font-medium",
					children: e("canariesTitle")
				}), c.length === 0 ? /* @__PURE__ */ (0, Y.jsx)("p", {
					className: "px-3 py-6 text-center text-xs text-muted-foreground",
					children: e("canariesEmpty")
				}) : /* @__PURE__ */ (0, Y.jsx)("div", {
					className: "divide-y divide-border text-xs",
					children: c.map((e, t) => /* @__PURE__ */ (0, Y.jsxs)("div", {
						className: "flex items-center justify-between gap-2 px-3 py-2",
						children: [/* @__PURE__ */ (0, Y.jsxs)("div", {
							className: "min-w-0 truncate",
							children: [
								/* @__PURE__ */ (0, Y.jsx)("span", {
									className: "font-mono font-medium",
									children: e.repo
								}),
								" ",
								/* @__PURE__ */ (0, Y.jsx)("span", {
									className: "font-mono text-muted-foreground",
									children: e.tag_or_sha
								})
							]
						}), /* @__PURE__ */ (0, Y.jsx)(Q, { status: e.status })]
					}, `${e.repo}-${e.tag_or_sha}-${t}`))
				})]
			})
		]
	});
}
// src/plugin.tsx
function ca() {
	return /* @__PURE__ */ (0, Y.jsxs)(G.Routes, { children: [
		/* @__PURE__ */ (0, Y.jsx)(G.Route, {
			path: "/mothowl",
			element: /* @__PURE__ */ (0, Y.jsx)(ia, {})
		}),
		/* @__PURE__ */ (0, Y.jsx)(G.Route, {
			path: "/mothowl/agents",
			element: /* @__PURE__ */ (0, Y.jsx)(ui, {})
		}),
		/* @__PURE__ */ (0, Y.jsx)(G.Route, {
			path: "/mothowl/logs",
			element: /* @__PURE__ */ (0, Y.jsx)(ra, {})
		}),
		/* @__PURE__ */ (0, Y.jsx)(G.Route, {
			path: "/mothowl/probes",
			element: /* @__PURE__ */ (0, Y.jsx)(oa, {})
		}),
		/* @__PURE__ */ (0, Y.jsx)(G.Route, {
			path: "/mothowl/repos",
			element: /* @__PURE__ */ (0, Y.jsx)(sa, {})
		}),
		/* @__PURE__ */ (0, Y.jsx)(G.Route, {
			path: "/mothowl/governance",
			element: /* @__PURE__ */ (0, Y.jsx)(na, {})
		})
	] });
}
function la() {
	let e = X(), { pathname: t } = (0, G.useLocation)(), { setOpenMobile: n } = (0, l.useSidebar)(), { overview: r, agents: i } = Z(), a = r?.pipeline?.open_tasks ?? 0, o = i?.running_count ?? 0, s = i?.needs_human_count ?? 0, c = (r?.latest_inspection?.unexpected_clusters ?? 0) + (r?.latest_inspection?.expired_clusters ?? 0), u = r?.latest_inspection?.fail_count ?? 0, d = [
		{
			to: "/mothowl",
			label: e("navOverview"),
			icon: /* @__PURE__ */ (0, Y.jsx)(le, {}),
			badge: a
		},
		{
			to: "/mothowl/agents",
			label: e("navAgents"),
			icon: /* @__PURE__ */ (0, Y.jsx)(ri, {}),
			badge: s || o,
			attention: s > 0
		},
		{
			to: "/mothowl/logs",
			label: e("navLogs"),
			icon: /* @__PURE__ */ (0, Y.jsx)(ie, {}),
			badge: c
		},
		{
			to: "/mothowl/probes",
			label: e("navProbes"),
			icon: /* @__PURE__ */ (0, Y.jsx)(E, {}),
			badge: u
		},
		{
			to: "/mothowl/repos",
			label: e("navRepos"),
			icon: /* @__PURE__ */ (0, Y.jsx)(oe, {}),
			badge: 0
		},
		{
			to: "/mothowl/governance",
			label: e("navGovernance"),
			icon: /* @__PURE__ */ (0, Y.jsx)(nt, {}),
			badge: 0
		}
	];
	return /* @__PURE__ */ (0, Y.jsxs)(l.SidebarGroup, { children: [/* @__PURE__ */ (0, Y.jsx)(l.SidebarGroupLabel, { children: e("navGroup") }), /* @__PURE__ */ (0, Y.jsx)(l.SidebarGroupContent, { children: /* @__PURE__ */ (0, Y.jsx)(l.SidebarMenu, { children: d.map((r) => /* @__PURE__ */ (0, Y.jsx)(l.SidebarMenuItem, { children: /* @__PURE__ */ (0, Y.jsxs)(l.SidebarMenuButton, {
		tooltip: r.label,
		isActive: t === r.to,
		render: /* @__PURE__ */ (0, Y.jsx)(G.Link, {
			to: r.to,
			onClick: () => n(!1)
		}),
		children: [
			r.icon,
			/* @__PURE__ */ (0, Y.jsx)("span", {
				className: "min-w-0 flex-1 truncate",
				children: r.label
			}),
			r.badge > 0 && /* @__PURE__ */ (0, Y.jsxs)(l.SidebarMenuBadge, {
				className: r.attention ? "mothowl-attention-badge" : void 0,
				title: r.attention ? e("fleetAttentionTooltip", { count: r.badge }) : void 0,
				"aria-label": r.attention ? e("fleetAttentionTooltip", { count: r.badge }) : void 0,
				children: [r.attention && /* @__PURE__ */ (0, Y.jsx)(B, {
					size: 12,
					"aria-hidden": "true"
				}), r.badge]
			})
		]
	}) }, r.to)) }) })] });
}
function ua({ children: e }) {
	return /* @__PURE__ */ (0, Y.jsx)(ei, { children: /* @__PURE__ */ (0, Y.jsx)(ni, { children: e }) });
}
export { ca as Page, ua as Provider, la as Sidebar };
