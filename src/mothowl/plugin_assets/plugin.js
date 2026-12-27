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
// node_modules/lucide-react/dist/esm/icons/archive.mjs
D = {
	name: "archive",
	size: 24,
	node: [
		["rect", {
			width: "20",
			height: "5",
			x: "2",
			y: "3",
			rx: "1",
			key: "1wp1u1"
		}],
		["path", {
			d: "M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8",
			key: "1s80jp"
		}],
		["path", {
			d: "M10 12h4",
			key: "a56b0p"
		}]
	]
};
D.node;
var ee = w(D), 
// node_modules/lucide-react/dist/esm/icons/bot.mjs
O = {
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
O.node;
var k = w(O), 
// node_modules/lucide-react/dist/esm/icons/calendar-clock.mjs
A = {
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
A.node;
var te = w(A), 
// node_modules/lucide-react/dist/esm/icons/chart-column.mjs
j = {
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
j.node;
var M = w(j), 
// node_modules/lucide-react/dist/esm/icons/circle-check.mjs
N = {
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
N.node;
var P = w(N), 
// node_modules/lucide-react/dist/esm/icons/circle-pause.mjs
F = {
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
F.node;
var I = w(F), 
// node_modules/lucide-react/dist/esm/icons/circle-stop.mjs
ne = {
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
ne.node;
var re = w(ne), 
// node_modules/lucide-react/dist/esm/icons/external-link.mjs
L = {
	name: "external-link",
	size: 24,
	node: [
		["path", {
			d: "M15 3h6v6",
			key: "1q9fwt"
		}],
		["path", {
			d: "M10 14 21 3",
			key: "gplh6r"
		}],
		["path", {
			d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6",
			key: "a6xqqp"
		}]
	]
};
L.node;
var ie = w(L), 
// node_modules/lucide-react/dist/esm/icons/file-diff.mjs
ae = {
	name: "file-diff",
	size: 24,
	node: [
		["path", {
			d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z",
			key: "1oefj6"
		}],
		["path", {
			d: "M9 10h6",
			key: "9gxzsh"
		}],
		["path", {
			d: "M12 13V7",
			key: "h0r20n"
		}],
		["path", {
			d: "M9 17h6",
			key: "r8uit2"
		}]
	]
};
ae.node;
var oe = w(ae), 
// node_modules/lucide-react/dist/esm/icons/file-search.mjs
R = {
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
R.node;
var z = w(R), 
// node_modules/lucide-react/dist/esm/icons/flask-conical.mjs
B = {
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
B.node;
var V = w(B), 
// node_modules/lucide-react/dist/esm/icons/git-compare-arrows.mjs
H = {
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
H.node;
var se = w(H), 
// node_modules/lucide-react/dist/esm/icons/loader-circle.mjs
ce = {
	name: "loader-circle",
	size: 24,
	node: [["path", {
		d: "M21 12a9 9 0 1 1-6.219-8.56",
		key: "13zald"
	}]],
	aliases: ["loader-2"]
};
ce.node;
var le = w(ce), 
// node_modules/lucide-react/dist/esm/icons/pause.mjs
ue = {
	name: "pause",
	size: 24,
	node: [["rect", {
		x: "14",
		y: "3",
		width: "5",
		height: "18",
		rx: "1",
		key: "kaeet6"
	}], ["rect", {
		x: "5",
		y: "3",
		width: "5",
		height: "18",
		rx: "1",
		key: "1wsw3u"
	}]]
};
ue.node;
var de = w(ue), 
// node_modules/lucide-react/dist/esm/icons/play.mjs
et = {
	name: "play",
	size: 24,
	node: [["path", {
		d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
		key: "10ikf1"
	}]]
};
et.node;
var tt = w(et), 
// node_modules/lucide-react/dist/esm/icons/plus.mjs
U = {
	name: "plus",
	size: 24,
	node: [["path", {
		d: "M5 12h14",
		key: "1ays0h"
	}], ["path", {
		d: "M12 5v14",
		key: "s699le"
	}]]
};
U.node;
var nt = w(U), 
// node_modules/lucide-react/dist/esm/icons/radar.mjs
rt = {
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
rt.node;
var it = w(rt), 
// node_modules/lucide-react/dist/esm/icons/refresh-cw.mjs
at = {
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
at.node;
var W = w(at), 
// node_modules/lucide-react/dist/esm/icons/search-code.mjs
ot = {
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
ot.node;
var st = w(ot), 
// node_modules/lucide-react/dist/esm/icons/send.mjs
ct = {
	name: "send",
	size: 24,
	node: [["path", {
		d: "M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z",
		key: "16rpl6"
	}], ["path", {
		d: "M20.7 3.3 9.34 14.66",
		key: "zlf921"
	}]]
};
ct.node;
var lt = w(ct), 
// node_modules/lucide-react/dist/esm/icons/shield-check.mjs
ut = {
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
ut.node;
var dt = w(ut), 
// node_modules/lucide-react/dist/esm/icons/shield-exclamation-point.mjs
en = {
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
en.node;
var tn = w(en), 
// node_modules/lucide-react/dist/esm/icons/shield-off.mjs
nn = {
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
nn.node;
var rn = w(nn), 
// node_modules/lucide-react/dist/esm/icons/terminal.mjs
an = {
	name: "terminal",
	size: 24,
	node: [["path", {
		d: "M12 19h8",
		key: "baeox8"
	}], ["path", {
		d: "m4 17 6-6-6-6",
		key: "1yngyt"
	}]]
};
an.node;
var on = w(an), 
// node_modules/lucide-react/dist/esm/icons/triangle-exclamation-point.mjs
sn = {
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
sn.node;
var cn = w(sn), 
// node_modules/lucide-react/dist/esm/icons/volume-x.mjs
ln = {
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
ln.node;
var un = w(ln), 
// node_modules/lucide-react/dist/esm/icons/x.mjs
dn = {
	name: "x",
	size: 24,
	node: [["path", {
		d: "M18 6 6 18",
		key: "1bl5f8"
	}], ["path", {
		d: "m6 6 12 12",
		key: "d8bk6v"
	}]]
};
dn.node;
var er = w(dn), 
// node_modules/lucide-react/dist/esm/icons/zap.mjs
tr = {
	name: "zap",
	size: 24,
	node: [["path", {
		d: "M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z",
		key: "1ozidm"
	}]]
};
tr.node;
var nr = w(tr), 
// \0acahti-host/router
G = /* @__PURE__ */ t({}, 2);
import * as rr from "/_plugin-sdk/router.js";
n(G, rr);
// \0acahti-host/sonner
var K = /* @__PURE__ */ t({}, 2);
import * as ir from "/_plugin-sdk/sonner.js";
n(K, ir);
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
function ar() {
	return J(`${q}/overview`);
}
function or() {
	return J(`${q}/omni`);
}
function sr() {
	return J(`${q}/runner`);
}
function cr(e) {
	return J(`${q}/runner`, {
		method: "PUT",
		body: JSON.stringify(e)
	});
}
function lr() {
	return J(`${q}/runner/test`, {
		method: "POST",
		body: JSON.stringify({})
	});
}
function ur(e) {
	return J(`${q}/schedules/${encodeURIComponent(e)}/run`, {
		method: "POST",
		body: JSON.stringify({})
	});
}
function dr(e) {
	let t = new URLSearchParams();
	return e?.includeArchived && t.set("include_archived", "1"), e?.limit && t.set("limit", String(e.limit)), J(`${q}/agents${t.toString() ? `?${t.toString()}` : ""}`);
}
function Y(e) {
	return J(`${q}/agents/spinup`, {
		method: "POST",
		body: JSON.stringify(e)
	});
}
function ei(e) {
	return J(`${q}/agents/${encodeURIComponent(e)}`);
}
function ti(e, t) {
	let n = new URLSearchParams({ path: t });
	return J(`${q}/agents/${encodeURIComponent(e)}/diff?${n.toString()}`);
}
function ni(e, t) {
	return J(`${q}/agents/${encodeURIComponent(e)}/steer`, {
		method: "POST",
		body: JSON.stringify({ prompt: t })
	});
}
function ri(e, t = !1) {
	return J(`${q}/agents/${encodeURIComponent(e)}/stop`, {
		method: "POST",
		body: JSON.stringify({ interrupt: t })
	});
}
function ii(e) {
	return J(`${q}/agents/${encodeURIComponent(e)}/archive`, {
		method: "POST",
		body: JSON.stringify({})
	});
}
function ai() {
	return J(`${q}/inspect/run`, {
		method: "POST",
		body: JSON.stringify({})
	});
}
function oi() {
	return J(`${q}/optimize/run`, {
		method: "POST",
		body: JSON.stringify({})
	});
}
function si() {
	return J(`${q}/omni/sync`, {
		method: "POST",
		body: JSON.stringify({})
	});
}
function ci(e) {
	return J(`${q}/logs/drilldown`, {
		method: "POST",
		body: JSON.stringify(e)
	});
}
function li(e) {
	return J(`${q}/anomalies/mute`, {
		method: "POST",
		body: JSON.stringify(e)
	});
}
function ui(e) {
	return J(`${q}/rpc/mothowl_guard_check`, {
		method: "POST",
		body: JSON.stringify({ action: e })
	});
}
function di(e) {
	return J(`${q}/omni/settings`, {
		method: "PUT",
		body: JSON.stringify(e)
	});
}
// \0acahti-host/i18n
var ea = /* @__PURE__ */ t({}, 2);
import * as ta from "/_plugin-sdk/i18n.js";
n(ea, ta);
var na = {
	navGroup: "Mothowl",
	navOverview: "Overview",
	navAgents: "Agents",
	navLogs: "Log intelligence",
	navProbes: "Probes & Argos",
	navRepos: "Repo matrix",
	navGovernance: "Governance",
	titleOverview: "Fleet watch",
	titleAgents: "Agent fleet",
	titleLogs: "Log intelligence",
	titleProbes: "Probes & Argos",
	titleRepos: "Repository drift",
	titleGovernance: "Runner & guardrails",
	subtitleOverview: "Zero-token fleet sensing that spins up isolated Benchyard agents without creating Work Items.",
	subtitleAgents: "Live shells, transcripts, token usage, and worktree diffs for every Mothowl Benchyard agent.",
	subtitleLogs: "Push-down SQL volumes, SHA-256 fingerprints, and redacted +-2m drill-down.",
	subtitleProbes: "Live HTTP, TCP, TLS horizon, and cluster checks linked to Argos.",
	subtitleRepos: "CI/CD compliance, branch hygiene, upstream drift, and post-release canaries.",
	subtitleGovernance: "Direct Benchyard MCP execution runner, patrol schedules, L0-L3 guard, and 4-valve quota governor.",
	actionInspect: "Inspect now",
	actionSyncOmni: "Sync Omni",
	actionRefresh: "Refresh",
	actionOpenArgos: "Open Argos",
	actionOpenMetrics: "Open Metrics",
	actionOpenAgentsFleet: "View all agents",
	actionOpenBenchyard: "Open Benchyard",
	actionSpinupAgent: "Spin up agent",
	actionWatchAgent: "Inspect running agent",
	actionSpinupAdhoc: "Spin up patrol agent",
	actionLaunchAgent: "Launch agent",
	actionSpinningUp: "Launching...",
	actionConfigureRunner: "Configure runner",
	actionInterruptAgent: "Interrupt current step",
	actionStopAgent: "Stop agent",
	actionArchiveAgent: "Archive agent",
	actionSteerSend: "Send steering",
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
	metricActiveAgents: "Active agents",
	metricVerified: "Auto-verified",
	metricMinTls: "Min TLS horizon",
	metricDays: "{days}d",
	metricSeconds: "{sec}s",
	metricDash: "—",
	liveAgentsStripTitle: "Live Benchyard agents",
	liveAgentsStripEmpty: "No agents are running right now. Spin one up from any anomaly, log fingerprint, probe, or repo.",
	governorTitle: "4-valve PR quota governor",
	governorDaily: "Daily dispatch {used}/{budget}",
	governorPerRepo: "Open PR cap {cap}/repo",
	governorCooldown: "Dismiss cooldown {days}d",
	anomaliesTitle: "Active anomalies",
	anomaliesEmpty: "All patrols clean. No active anomalies.",
	agentsSummaryCounts: "{running} running · {waiting} waiting",
	agentsListTitle: "Agent sessions",
	agentsEmpty: "No Mothowl agent sessions yet.",
	agentsFilesChanged: "{count} files",
	agentsUnconfiguredBanner: "Direct Benchyard MCP runner is not fully configured. Save the URL, workspace, and API token under Governance to spin up live agents.",
	agentSelectHint: "Select an agent session to inspect its live shells, transcript, and worktree diff.",
	agentLinkLabel: "Open agent {id}",
	spinupModalTitle: "Spin up ad-hoc patrol agent",
	labelSpinupTitle: "Mission title",
	placeholderSpinupTitle: "Audit ingress latency spike",
	labelSpinupTarget: "Target service or repo",
	labelSpinupPrompt: "Mission prompt",
	placeholderSpinupPrompt: "Inspect read-only metrics and logs first, summarize root cause, and stop before any production mutation.",
	inspectorShellsTitle: "Running shells & terminal output",
	inspectorShellsEmpty: "No active shell commands.",
	inspectorStreamTitle: "Live conversation & diagnostics",
	inspectorStreamEmpty: "No messages recorded yet.",
	inspectorChangesTitle: "Worktree changes",
	inspectorChangesEmpty: "No changed files in this agent worktree.",
	inspectorDiffEmpty: "Empty diff.",
	steerPlaceholder: "Steer agent, answer a question, or confirm an L3 step...",
	filterAll: "All",
	filterUnexpected: "Unexpected",
	filterExpired: "Expired baseline",
	filterSuppressed: "Suppressed",
	filterDrifted: "Drifted only",
	filterShowArchived: "Show archived",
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
	runnerHint: "Mothowl talks directly to POST <benchyard_url>/api/mcp using its own write-only API token and never creates Acahti Work Items.",
	labelRunnerEnabled: "Enable Benchyard agent spin-up",
	labelBenchyardUrl: "Benchyard URL",
	labelRunnerWorkspace: "Workspace",
	labelRunnerFolder: "Session folder",
	labelRunnerProjectRoot: "Project root",
	labelRunnerAgent: "Agent",
	labelRunnerModel: "Model",
	labelRunnerEffort: "Effort",
	labelRunnerMaxConcurrent: "Max concurrent",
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
	toastAgentSteered: "Steering message sent.",
	toastAgentInterrupted: "Interrupt sent to agent.",
	toastAgentStopped: "Agent stopped.",
	toastAgentArchived: "Agent archived.",
	toastRunnerSaved: "Benchyard runner config saved.",
	toastScheduleTriggered: "Triggered schedule {id}.",
	toastMuted: "Muted for {days} days.",
	toastSettingsSaved: "Governor settings saved.",
	toastError: "Request failed: {msg}",
	loading: "Loading Mothowl...",
	errorLoad: "Unable to load Mothowl data: {msg}",
	retry: "Retry"
}, ra = {
	navGroup: "捕蛾枭",
	navOverview: "全景值守",
	navAgents: "Agent 舰队",
	navLogs: "日志指纹",
	navProbes: "探针与 Argos",
	navRepos: "仓群漂移",
	navGovernance: "Runner 与门禁",
	titleOverview: "全景值守",
	titleAgents: "Agent 舰队",
	titleLogs: "日志指纹",
	titleProbes: "探针与 Argos",
	titleRepos: "仓群漂移",
	titleGovernance: "Runner 与门禁",
	subtitleOverview: "零 Token 感知直连 Benchyard 拉起独立运维 Agent，不创建或修改 Acahti 事项。",
	subtitleAgents: "实时查看每个捕蛾枭 Agent 在跑什么命令、输出了什么、改了哪些文件，并可随时纠偏或终止。",
	subtitleLogs: "SQL 下推日志量、SHA-256 错误指纹与 ±2 分钟脱敏上下文下钻。",
	subtitleProbes: "HTTP / TCP / TLS 证书水位与集群检查，直通内置 Argos。",
	subtitleRepos: "多仓 CI/CD 合规、分支卫生、上游漂移与发布后 5 分钟金丝雀。",
	subtitleGovernance: "直连 Benchyard MCP 执行面配置、定时巡检触发、L0-L3 自治门禁与四道防风暴配额。",
	actionInspect: "立即巡检",
	actionSyncOmni: "同步全域",
	actionRefresh: "刷新",
	actionOpenArgos: "打开 Argos",
	actionOpenMetrics: "打开度量",
	actionOpenAgentsFleet: "查看全部 Agent",
	actionOpenBenchyard: "打开 Benchyard",
	actionSpinupAgent: "拉起 Agent",
	actionWatchAgent: "查看运行中 Agent",
	actionSpinupAdhoc: "临时拉起巡检 Agent",
	actionLaunchAgent: "立即拉起",
	actionSpinningUp: "拉起中...",
	actionConfigureRunner: "去配置 Runner",
	actionInterruptAgent: "中断当前步骤",
	actionStopAgent: "停止 Agent",
	actionArchiveAgent: "归档会话",
	actionSteerSend: "发送指令",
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
	metricActiveAgents: "活跃 Agent",
	metricVerified: "自动验证闭合",
	metricMinTls: "最低 TLS 余量",
	metricDays: "{days}天",
	metricSeconds: "{sec}秒",
	metricDash: "—",
	liveAgentsStripTitle: "运行中的 Benchyard Agent",
	liveAgentsStripEmpty: "当前没有运行中的 Agent。可从异常列表、日志指纹、探针或仓库漂移一键拉起。",
	governorTitle: "四道防风暴 PR 配额阀门",
	governorDaily: "日拉起 {used}/{budget}",
	governorPerRepo: "单仓上限 {cap} 个 PR",
	governorCooldown: "静默冷却 {days} 天",
	anomaliesTitle: "当前活跃异常",
	anomaliesEmpty: "全部巡检正常，暂无活跃异常。",
	agentsSummaryCounts: "{running} 运行中 · {waiting} 等待输入",
	agentsListTitle: "Agent 会话列表",
	agentsEmpty: "暂无捕蛾枭 Agent 会话。",
	agentsFilesChanged: "{count} 个文件改动",
	agentsUnconfiguredBanner: "直连 Benchyard MCP Runner 尚未完成配置。请在「Runner 与门禁」填写地址、工作区和 API Token。",
	agentSelectHint: "从左侧选择一个 Agent 会话，实时查看正在执行的命令、对话流与工作树 diff。",
	agentLinkLabel: "打开 Agent {id}",
	spinupModalTitle: "临时拉起巡检 Agent",
	labelSpinupTitle: "任务标题",
	placeholderSpinupTitle: "排查入口延迟突增",
	labelSpinupTarget: "目标服务或仓库",
	labelSpinupPrompt: "巡检指令",
	placeholderSpinupPrompt: "先执行只读日志和指标排查定位根因，涉及任何生产变更前必须暂停等待确认。",
	inspectorShellsTitle: "运行中的 Shell 与终端输出",
	inspectorShellsEmpty: "当前没有活跃的 Shell 命令。",
	inspectorStreamTitle: "实时对话与诊断流",
	inspectorStreamEmpty: "暂无消息记录。",
	inspectorChangesTitle: "工作树文件改动",
	inspectorChangesEmpty: "该 Agent 工作树暂无改动文件。",
	inspectorDiffEmpty: "空 diff。",
	steerPlaceholder: "发送纠偏指令、回答提问或确认 L3 操作...",
	filterAll: "全部",
	filterUnexpected: "未预期",
	filterExpired: "基线已过期",
	filterSuppressed: "已抑噪",
	filterDrifted: "仅看漂移",
	filterShowArchived: "显示已归档",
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
	runnerHint: "捕蛾枭通过独立只写 API Token 直连 POST <benchyard_url>/api/mcp，不创建 Acahti 事项。",
	labelRunnerEnabled: "启用 Benchyard Agent 拉起",
	labelBenchyardUrl: "Benchyard 地址",
	labelRunnerWorkspace: "工作区",
	labelRunnerFolder: "会话目录",
	labelRunnerProjectRoot: "项目根目录",
	labelRunnerAgent: "默认 Agent",
	labelRunnerModel: "默认模型",
	labelRunnerEffort: "推理强度",
	labelRunnerMaxConcurrent: "最大并发数",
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
	toastAgentSteered: "已发送纠偏指令。",
	toastAgentInterrupted: "已中断当前步骤。",
	toastAgentStopped: "Agent 已停止。",
	toastAgentArchived: "会话已归档。",
	toastRunnerSaved: "Runner 配置已保存。",
	toastScheduleTriggered: "已触发定时任务 {id}。",
	toastMuted: "已静默 {days} 天。",
	toastSettingsSaved: "配额阀门设置已保存。",
	toastError: "请求失败：{msg}",
	loading: "正在加载捕蛾枭...",
	errorLoad: "无法加载捕蛾枭数据：{msg}",
	retry: "重试"
}, 
// \0acahti-host/jsx-runtime
X = /* @__PURE__ */ t({}, 2);
import * as ia from "/_plugin-sdk/jsx-runtime.js";
n(X, ia);
// src/i18n/index.tsx
var aa = {
	en: na,
	zh: ra
}, oa = (0, d.createContext)((e) => na[e] ?? e);
function sa({ children: e }) {
	let t = (0, ea.useLocale)() === "zh" ? aa.zh : aa.en, n = (0, d.useCallback)((e, n) => {
		let r = t[e] ?? na[e] ?? e;
		if (n) for (let [e, t] of Object.entries(n)) r = r.replaceAll(`{${e}}`, String(t));
		return r;
	}, [t]);
	return /* @__PURE__ */ (0, X.jsx)(oa.Provider, {
		value: n,
		children: e
	});
}
function Z() {
	return (0, d.useContext)(oa);
}
// src/context.tsx
var ca = (0, d.createContext)(null);
function la({ children: e }) {
	let t = Z(), n = (0, G.useNavigate)(), [r, i] = (0, d.useState)(null), [a, o] = (0, d.useState)(null), [s, c] = (0, d.useState)(null), [l, u] = (0, d.useState)(null), [f, p] = (0, d.useState)(!1), [m, h] = (0, d.useState)(!0), [g, _] = (0, d.useState)(""), [v, y] = (0, d.useState)(""), b = (0, d.useCallback)(async (e) => {
		let t = e ?? f;
		e !== void 0 && p(e);
		try {
			let e = await dr({
				includeArchived: t,
				limit: 40
			});
			u(e);
		} catch {}
	}, [f]), x = (0, d.useCallback)(async () => {
		try {
			let [e, t, n, r] = await Promise.all([
				ar(),
				or().catch(() => null),
				sr().catch(() => null),
				dr({
					includeArchived: f,
					limit: 40
				}).catch(() => null)
			]);
			i(e), t && o(t), n ? c(n) : e.runner && c(e.runner), r && u(r), _("");
		} catch (e) {
			_(e.message || "unknown error");
		} finally {
			h(!1);
		}
	}, [f]);
	(0, d.useEffect)(() => {
		x();
	}, [x]), (0, d.useEffect)(() => {
		if (!r?.busy_op) return;
		let e = window.setInterval(() => {
			x();
		}, 3e3);
		return () => window.clearInterval(e);
	}, [r?.busy_op, x]), (0, d.useEffect)(() => {
		if ((l?.active_count ?? 0) <= 0) return;
		let e = window.setInterval(() => {
			b();
		}, 5e3);
		return () => window.clearInterval(e);
	}, [l?.active_count, b]);
	let S = (0, d.useCallback)((e) => {
		n(`/mothowl/agents?session=${encodeURIComponent(e)}`);
	}, [n]), C = (0, d.useCallback)(async () => {
		try {
			await ai(), K.toast.success(t("toastInspectStarted")), await x();
		} catch (e) {
			K.toast.error(t("toastError", { msg: e.message }));
		}
	}, [x, t]), w = (0, d.useCallback)(async () => {
		try {
			await oi(), K.toast.success(t("toastOptimizeStarted")), await x();
		} catch (e) {
			K.toast.error(t("toastError", { msg: e.message }));
		}
	}, [x, t]), T = (0, d.useCallback)(async () => {
		try {
			await si(), K.toast.success(t("toastOmniStarted")), await x();
		} catch (e) {
			K.toast.error(t("toastError", { msg: e.message }));
		}
	}, [x, t]), E = (0, d.useCallback)(async (e) => {
		let n = `task:${e.id}`;
		y(n);
		try {
			let n = await Y({ task_id: e.id });
			return K.toast.success(t("toastAgentSpunUp", {
				ref: n.task.ref,
				sid: n.session_id.slice(0, 8)
			})), await Promise.all([x(), b()]), S(n.session_id), n.session_id;
		} catch (e) {
			return K.toast.error(t("toastError", { msg: e.message })), null;
		} finally {
			y("");
		}
	}, [
		S,
		x,
		b,
		t
	]), D = (0, d.useCallback)(async (e, n, r) => {
		let i = `log-fp:${e.app}:${e.fingerprint}`;
		y(i);
		try {
			let a = e.fingerprint.slice(0, 12), o = r && r.length > 0 ? r.slice(-20).map((e) => `${e.timestamp} ${e.line}`).join("\n") : "", s = await Y({
				dedup_key: i,
				stage: "inspect",
				category: "log-fingerprint",
				priority: n === "unexpected" ? "P1" : "P2",
				autonomy_level: "L2_GITOPS_PR",
				target: e.app,
				title: `Unexpected log fingerprint ${a}`,
				detail: (e.template || e.sample || "").slice(0, 500),
				evidence: {
					bucket: n,
					app: e.app,
					fingerprint: e.fingerprint,
					count: e.count,
					last_ts: e.last_ts,
					drilldown_tail: o.slice(0, 1800)
				}
			});
			return K.toast.success(t("toastAgentSpunUp", {
				ref: s.task.ref,
				sid: s.session_id.slice(0, 8)
			})), await Promise.all([x(), b()]), S(s.session_id), s.session_id;
		} catch (e) {
			return K.toast.error(t("toastError", { msg: e.message })), null;
		} finally {
			y("");
		}
	}, [
		S,
		x,
		b,
		t
	]), ee = (0, d.useCallback)(async (e) => {
		let n = `probe:${e.id}`;
		y(n);
		try {
			let r = e.metrics?.instance || e.group || e.id, i = e.metrics?.tls_days_remaining != null && e.metrics.tls_days_remaining < 21, a = await Y({
				dedup_key: n,
				stage: "inspect",
				category: i ? "tls" : "probe",
				priority: e.status === "fail" ? "P1" : "P2",
				autonomy_level: i ? "L2_GITOPS_PR" : "L0_OBSERVE",
				target: r,
				title: `Probe ${e.status}: ${e.title}`,
				detail: (e.error || e.summary || e.title).slice(0, 500),
				evidence: {
					probe_id: e.id,
					status: e.status,
					elapsed_s: e.elapsed_s,
					metrics: e.metrics ?? {}
				}
			});
			return K.toast.success(t("toastAgentSpunUp", {
				ref: a.task.ref,
				sid: a.session_id.slice(0, 8)
			})), await Promise.all([x(), b()]), S(a.session_id), a.session_id;
		} catch (e) {
			return K.toast.error(t("toastError", { msg: e.message })), null;
		} finally {
			y("");
		}
	}, [
		S,
		x,
		b,
		t
	]), O = (0, d.useCallback)(async (e, n, r) => {
		let i = `repo-drift:${e}`;
		y(i);
		try {
			let a = await Y({
				dedup_key: i,
				stage: "optimize",
				category: "policy-bundle",
				priority: "P2",
				autonomy_level: "L2_GITOPS_PR",
				target: e,
				title: `Policy & drift remediation (${n})`,
				detail: (r.length > 0 ? r.join(" · ") : `Drift check on ${e}`).slice(0, 500),
				evidence: {
					repo: e,
					branch: n,
					issues: r
				}
			});
			return K.toast.success(t("toastAgentSpunUp", {
				ref: a.task.ref,
				sid: a.session_id.slice(0, 8)
			})), await Promise.all([x(), b()]), S(a.session_id), a.session_id;
		} catch (e) {
			return K.toast.error(t("toastError", { msg: e.message })), null;
		} finally {
			y("");
		}
	}, [
		S,
		x,
		b,
		t
	]), k = (0, d.useCallback)(async (e) => {
		y("adhoc");
		try {
			let n = await Y({
				adhoc: !0,
				title: e.title,
				target: e.target || "fleet",
				category: e.category || "patrol",
				priority: "P2",
				autonomy_level: e.autonomyLevel,
				prompt: e.prompt,
				agent: e.agent || void 0,
				model: e.model || void 0
			});
			return K.toast.success(t("toastAgentSpunUp", {
				ref: n.task.ref,
				sid: n.session_id.slice(0, 8)
			})), await Promise.all([x(), b()]), S(n.session_id), n.session_id;
		} catch (e) {
			return K.toast.error(t("toastError", { msg: e.message })), null;
		} finally {
			y("");
		}
	}, [
		S,
		x,
		b,
		t
	]), A = (0, d.useCallback)(async (e) => {
		try {
			let n = a?.settings.dismiss_cooldown_days ?? 14;
			await li({
				task_id: e.id,
				dedup_key: e.dedup_key,
				days: n
			}), K.toast.success(t("toastMuted", { days: n })), await x();
		} catch (e) {
			K.toast.error(t("toastError", { msg: e.message }));
		}
	}, [
		a?.settings.dismiss_cooldown_days,
		x,
		t
	]);
	return /* @__PURE__ */ (0, X.jsx)(ca.Provider, {
		value: {
			overview: r,
			omni: a,
			runner: s,
			agents: l,
			loading: m,
			error: g,
			spinningUpKey: v,
			refresh: x,
			refreshAgents: b,
			startInspect: C,
			startOptimize: w,
			startOmniSync: T,
			spinupForTask: E,
			spinupForFingerprint: D,
			spinupForProbe: ee,
			spinupForRepo: O,
			spinupAdhocAgent: k,
			muteTaskItem: A,
			openAgentInspector: S
		},
		children: e
	});
}
function Q() {
	let e = (0, d.useContext)(ca);
	if (!e) throw Error("useMothowlData must be used inside MothowlDataProvider");
	return e;
}
// src/views/badges.tsx
function ua({ status: e }) {
	let t = Z(), n = e.toLowerCase();
	return n === "pass" || n === "approved" || n === "ok" ? /* @__PURE__ */ (0, X.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300",
		children: [/* @__PURE__ */ (0, X.jsx)(P, { className: "size-3" }), t(n === "approved" ? "statusApproved" : "statusPass")]
	}) : n === "fail" || n === "rejected" || n === "error" ? /* @__PURE__ */ (0, X.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-destructive/12 px-2 py-0.5 text-[11px] font-medium text-destructive",
		children: [/* @__PURE__ */ (0, X.jsx)(cn, { className: "size-3" }), t(n === "rejected" ? "statusRejected" : "statusFail")]
	}) : n === "pending" ? /* @__PURE__ */ (0, X.jsx)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-300",
		children: t("statusPending")
	}) : n === "cancelled" ? /* @__PURE__ */ (0, X.jsx)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground",
		children: t("statusCancelled")
	}) : /* @__PURE__ */ (0, X.jsx)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground",
		children: t("statusSkip")
	});
}
function da({ state: e }) {
	let t = Z(), n = (e || "idle").toLowerCase();
	return n === "running" || n === "working" || n === "queued" ? /* @__PURE__ */ (0, X.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300",
		children: [/* @__PURE__ */ (0, X.jsx)(le, { className: "size-3 animate-spin" }), t("agentStateRunning")]
	}) : n === "waiting" || n === "blocked" || n === "needs_input" ? /* @__PURE__ */ (0, X.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-300",
		children: [/* @__PURE__ */ (0, X.jsx)(I, { className: "size-3" }), t("agentStateWaiting")]
	}) : n === "stopped" || n === "interrupted" ? /* @__PURE__ */ (0, X.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-destructive/12 px-2 py-0.5 text-[11px] font-medium text-destructive",
		children: [/* @__PURE__ */ (0, X.jsx)(re, { className: "size-3" }), t("agentStateStopped")]
	}) : n === "archived" ? /* @__PURE__ */ (0, X.jsx)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground",
		children: t("agentStateArchived")
	}) : n === "done" || n === "completed" ? /* @__PURE__ */ (0, X.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary",
		children: [/* @__PURE__ */ (0, X.jsx)(P, { className: "size-3" }), t("agentStateDone")]
	}) : /* @__PURE__ */ (0, X.jsx)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground",
		children: t("agentStateIdle")
	});
}
function eo({ level: e }) {
	let t = e.toUpperCase();
	return t === "BLOCKED" ? /* @__PURE__ */ (0, X.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-md border border-destructive/30 bg-destructive/10 px-1.5 py-0.5 font-mono text-[11px] font-medium text-destructive",
		children: [/* @__PURE__ */ (0, X.jsx)(rn, { className: "size-3" }), "BLOCKED"]
	}) : t === "L3_HUMAN_APPROVAL" ? /* @__PURE__ */ (0, X.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-md border border-amber-500/35 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[11px] font-medium text-amber-700 dark:text-amber-300",
		children: [/* @__PURE__ */ (0, X.jsx)(tn, { className: "size-3" }), "L3"]
	}) : t === "L2_GITOPS_PR" ? /* @__PURE__ */ (0, X.jsx)("span", {
		className: "inline-flex items-center gap-1 rounded-md border border-primary/30 bg-primary/10 px-1.5 py-0.5 font-mono text-[11px] font-medium text-primary",
		children: "L2"
	}) : /* @__PURE__ */ (0, X.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[11px] font-medium text-emerald-700 dark:text-emerald-300",
		children: [/* @__PURE__ */ (0, X.jsx)(dt, { className: "size-3" }), t === "L1_SAFE_HEAL" ? "L1" : "L0"]
	});
}
function to({ sessionId: e, refLabel: t, state: n }) {
	let r = Z();
	return e ? /* @__PURE__ */ (0, X.jsxs)(G.Link, {
		to: `/mothowl/agents?session=${encodeURIComponent(e)}`,
		"aria-label": r("agentLinkLabel", { id: t || e.slice(0, 8) }),
		className: "inline-flex items-center gap-1 rounded-md border border-border bg-muted/50 px-1.5 py-0.5 font-mono text-[11px] font-medium text-foreground hover:border-ring hover:bg-accent",
		children: [
			/* @__PURE__ */ (0, X.jsx)(k, { className: "size-3" }),
			/* @__PURE__ */ (0, X.jsx)("span", { children: t || e.slice(0, 8) }),
			n ? /* @__PURE__ */ (0, X.jsxs)("span", {
				className: "text-muted-foreground",
				children: ["· ", n]
			}) : null
		]
	}) : /* @__PURE__ */ (0, X.jsx)("span", {
		className: "text-xs text-muted-foreground",
		children: "—"
	});
}
function $({ label: e, onClick: t, disabled: n, children: r }) {
	return /* @__PURE__ */ (0, X.jsx)("button", {
		type: "button",
		title: e,
		"aria-label": e,
		disabled: n,
		onClick: t,
		className: "inline-flex size-8 items-center justify-center rounded-md border border-input bg-background text-foreground transition-colors hover:bg-accent disabled:opacity-50",
		children: r
	});
}
function no() {
	let e = Z(), { agents: t, runner: n, refreshAgents: r, spinupAdhocAgent: i, spinningUpKey: a } = Q(), [o, s] = (0, G.useSearchParams)(), c = o.get("session") || "", [l, u] = (0, d.useState)(!1), [f, p] = (0, d.useState)(!1), [m, h] = (0, d.useState)(null), [g, _] = (0, d.useState)(!1), [v, y] = (0, d.useState)(""), [b, x] = (0, d.useState)(""), [S, C] = (0, d.useState)(""), [w, T] = (0, d.useState)(!1), [E, D] = (0, d.useState)(""), [O, A] = (0, d.useState)(!1), [te, j] = (0, d.useState)(""), [M, N] = (0, d.useState)("fleet"), [P, F] = (0, d.useState)("L0_OBSERVE"), [I, ne] = (0, d.useState)(""), [L, ae] = (0, d.useState)(""), [R, z] = (0, d.useState)(""), B = t?.agents ?? [], V = (0, d.useCallback)(async (e, t = !1) => {
		if (!e) h(null);
		else {
			t || (_(!0), y(""));
			try {
				let t = await ei(e);
				h(t), y("");
			} catch (e) {
				t || y(e.message || "failed");
			} finally {
				t || _(!1);
			}
		}
	}, []);
	(0, d.useEffect)(() => {
		x(""), C(""), V(c, !1);
	}, [c, V]), (0, d.useEffect)(() => {
		if (!c || m && m.state !== "running" && m.state !== "waiting") return;
		let e = window.setInterval(() => {
			V(c, !0);
		}, 4e3);
		return () => window.clearInterval(e);
	}, [
		m,
		c,
		V
	]), (0, d.useEffect)(() => {
		if (!c && B.length > 0) {
			let e = new URLSearchParams(o);
			e.set("session", B[0].session_id), s(e, { replace: !0 });
		}
	}, [
		B,
		o,
		c,
		s
	]);
	async function H() {
		let e = !l;
		u(e), await r(e);
	}
	async function se(t) {
		if (c) {
			x(t), T(!0), C("");
			try {
				let e = await ti(c, t);
				C(e.diff || "");
			} catch (t) {
				K.toast.error(e("toastError", { msg: t.message }));
			} finally {
				T(!1);
			}
		}
	}
	async function ce(t) {
		if (t.preventDefault(), c && E.trim()) {
			A(!0);
			try {
				await ni(c, E.trim()), D(""), K.toast.success(e("toastAgentSteered")), await Promise.all([V(c, !0), r(l)]);
			} catch (t) {
				K.toast.error(e("toastError", { msg: t.message }));
			} finally {
				A(!1);
			}
		}
	}
	async function le(t) {
		if (c) {
			A(!0);
			try {
				await ri(c, t), K.toast.success(e(t ? "toastAgentInterrupted" : "toastAgentStopped")), await Promise.all([V(c, !0), r(l)]);
			} catch (t) {
				K.toast.error(e("toastError", { msg: t.message }));
			} finally {
				A(!1);
			}
		}
	}
	async function ue() {
		if (c) {
			A(!0);
			try {
				await ii(c), K.toast.success(e("toastAgentArchived")), await Promise.all([V(c, !0), r(l)]);
			} catch (t) {
				K.toast.error(e("toastError", { msg: t.message }));
			} finally {
				A(!1);
			}
		}
	}
	async function et(e) {
		e.preventDefault(), te.trim() && R.trim() && await i({
			title: te.trim(),
			target: M.trim() || "fleet",
			autonomyLevel: P,
			prompt: R.trim(),
			agent: I.trim() || void 0,
			model: L.trim() || void 0
		}) && (p(!1), j(""), z(""));
	}
	let tt = !!(n?.active_backend === "benchyard_mcp" || t?.configured), U = (
	// src/views/agents.tsx
	function(e) {
		let t = (e || "").trim();
		if (!t) return "";
		try {
			let e = new URL(t);
			return e.protocol === "https:" || e.protocol === "http:" && (e.hostname === "localhost" || e.hostname === "127.0.0.1") ? e.toString() : "";
		} catch {
			return "";
		}
	})(m?.benchyard_url || n?.benchyard_url), rt = function(e) {
		if (e == null) return "";
		if (typeof e == "number" || typeof e == "string") return String(e);
		let t = [], n = e.total_tokens ?? e.total, r = e.input_tokens ?? e.input, i = e.output_tokens ?? e.output, a = e.cost_usd ?? e.cost;
		if (n == null ? (r != null || i != null) && t.push(`${String(r ?? 0)}↓ / ${String(i ?? 0)}↑ tok`) : t.push(`${String(n)} tok`), a != null && t.push(`$${Number(a).toFixed(4)}`), t.length > 0) return t.join(" · ");
		try {
			return JSON.stringify(e).slice(0, 120);
		} catch {
			return "";
		}
	}(m?.usage ?? null);
	return /* @__PURE__ */ (0, X.jsxs)("div", {
		className: "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 lg:p-6",
		children: [
			/* @__PURE__ */ (0, X.jsxs)("header", {
				className: "flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3",
				children: [/* @__PURE__ */ (0, X.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, X.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2",
						children: [/* @__PURE__ */ (0, X.jsx)("h1", {
							className: "text-base font-semibold tracking-tight",
							children: e("titleAgents")
						}), /* @__PURE__ */ (0, X.jsx)("span", {
							className: "rounded-full bg-muted px-2 py-0.5 font-mono text-[11px] text-muted-foreground",
							children: e("agentsSummaryCounts", {
								running: t?.running_count ?? 0,
								waiting: t?.waiting_count ?? 0
							})
						})]
					}), /* @__PURE__ */ (0, X.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: e("subtitleAgents")
					})]
				}), /* @__PURE__ */ (0, X.jsxs)("div", {
					className: "flex flex-wrap items-center gap-1.5",
					children: [
						/* @__PURE__ */ (0, X.jsx)("button", {
							type: "button",
							onClick: () => void H(),
							className: `rounded-md border px-2.5 py-1.5 text-xs font-medium ${l ? "border-primary bg-primary text-primary-foreground" : "border-input bg-background text-foreground hover:bg-accent"}`,
							children: e("filterShowArchived")
						}),
						/* @__PURE__ */ (0, X.jsxs)("button", {
							type: "button",
							onClick: () => p((e) => !e),
							className: "inline-flex items-center gap-1 rounded-md bg-primary px-2.5 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90",
							children: [/* @__PURE__ */ (0, X.jsx)(nt, { className: "size-3.5" }), e("actionSpinupAdhoc")]
						}),
						/* @__PURE__ */ (0, X.jsx)($, {
							label: e("actionRefresh"),
							onClick: () => {
								r(l), c && V(c, !1);
							},
							children: /* @__PURE__ */ (0, X.jsx)(W, { className: "size-4" })
						})
					]
				})]
			}),
			tt ? null : /* @__PURE__ */ (0, X.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/35 bg-amber-500/10 px-3.5 py-2.5 text-xs",
				children: [/* @__PURE__ */ (0, X.jsx)("span", {
					className: "text-amber-800 dark:text-amber-200",
					children: e("agentsUnconfiguredBanner")
				}), /* @__PURE__ */ (0, X.jsx)(G.Link, {
					to: "/mothowl/governance",
					className: "rounded-md border border-amber-500/40 bg-background px-2.5 py-1 font-medium text-foreground hover:bg-accent",
					children: e("actionConfigureRunner")
				})]
			}),
			t?.error ? /* @__PURE__ */ (0, X.jsx)("div", {
				className: "rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2 text-xs text-destructive",
				children: t.error
			}) : null,
			f ? /* @__PURE__ */ (0, X.jsxs)("section", {
				className: "rounded-lg border border-border bg-card p-4",
				children: [/* @__PURE__ */ (0, X.jsxs)("div", {
					className: "flex items-center justify-between gap-2 pb-3",
					children: [/* @__PURE__ */ (0, X.jsx)("h2", {
						className: "text-sm font-medium",
						children: e("spinupModalTitle")
					}), /* @__PURE__ */ (0, X.jsx)($, {
						label: e("actionClose"),
						onClick: () => p(!1),
						children: /* @__PURE__ */ (0, X.jsx)(er, { className: "size-3.5" })
					})]
				}), /* @__PURE__ */ (0, X.jsxs)("form", {
					onSubmit: (e) => void et(e),
					className: "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4",
					children: [
						/* @__PURE__ */ (0, X.jsxs)("label", {
							className: "flex flex-col gap-1 text-xs sm:col-span-2",
							children: [/* @__PURE__ */ (0, X.jsx)("span", {
								className: "text-muted-foreground",
								children: e("labelSpinupTitle")
							}), /* @__PURE__ */ (0, X.jsx)("input", {
								type: "text",
								required: !0,
								value: te,
								onChange: (e) => j(e.target.value),
								placeholder: e("placeholderSpinupTitle"),
								className: "rounded-md border border-input bg-background px-2.5 py-1.5 text-xs"
							})]
						}),
						/* @__PURE__ */ (0, X.jsxs)("label", {
							className: "flex flex-col gap-1 text-xs",
							children: [/* @__PURE__ */ (0, X.jsx)("span", {
								className: "text-muted-foreground",
								children: e("labelSpinupTarget")
							}), /* @__PURE__ */ (0, X.jsx)("input", {
								type: "text",
								value: M,
								onChange: (e) => N(e.target.value),
								placeholder: "fleet",
								className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
							})]
						}),
						/* @__PURE__ */ (0, X.jsxs)("label", {
							className: "flex flex-col gap-1 text-xs",
							children: [/* @__PURE__ */ (0, X.jsx)("span", {
								className: "text-muted-foreground",
								children: e("colLevel")
							}), /* @__PURE__ */ (0, X.jsxs)("select", {
								value: P,
								onChange: (e) => F(e.target.value),
								className: "rounded-md border border-input bg-background px-2.5 py-1.5 text-xs",
								children: [
									/* @__PURE__ */ (0, X.jsx)("option", {
										value: "L0_OBSERVE",
										children: "L0_OBSERVE"
									}),
									/* @__PURE__ */ (0, X.jsx)("option", {
										value: "L1_SAFE_HEAL",
										children: "L1_SAFE_HEAL"
									}),
									/* @__PURE__ */ (0, X.jsx)("option", {
										value: "L2_GITOPS_PR",
										children: "L2_GITOPS_PR"
									}),
									/* @__PURE__ */ (0, X.jsx)("option", {
										value: "L3_HUMAN_APPROVAL",
										children: "L3_HUMAN_APPROVAL"
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, X.jsxs)("label", {
							className: "flex flex-col gap-1 text-xs",
							children: [/* @__PURE__ */ (0, X.jsx)("span", {
								className: "text-muted-foreground",
								children: e("labelRunnerAgent")
							}), /* @__PURE__ */ (0, X.jsx)("input", {
								type: "text",
								value: I,
								onChange: (e) => ne(e.target.value),
								placeholder: n?.agent || "auto",
								className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
							})]
						}),
						/* @__PURE__ */ (0, X.jsxs)("label", {
							className: "flex flex-col gap-1 text-xs",
							children: [/* @__PURE__ */ (0, X.jsx)("span", {
								className: "text-muted-foreground",
								children: e("labelRunnerModel")
							}), /* @__PURE__ */ (0, X.jsx)("input", {
								type: "text",
								value: L,
								onChange: (e) => ae(e.target.value),
								placeholder: n?.model || "default",
								className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
							})]
						}),
						/* @__PURE__ */ (0, X.jsxs)("label", {
							className: "flex flex-col gap-1 text-xs sm:col-span-2 lg:col-span-4",
							children: [/* @__PURE__ */ (0, X.jsx)("span", {
								className: "text-muted-foreground",
								children: e("labelSpinupPrompt")
							}), /* @__PURE__ */ (0, X.jsx)("textarea", {
								required: !0,
								rows: 3,
								value: R,
								onChange: (e) => z(e.target.value),
								placeholder: e("placeholderSpinupPrompt"),
								className: "rounded-md border border-input bg-background px-2.5 py-1.5 text-xs"
							})]
						}),
						/* @__PURE__ */ (0, X.jsxs)("div", {
							className: "flex items-center justify-end gap-2 sm:col-span-2 lg:col-span-4",
							children: [/* @__PURE__ */ (0, X.jsx)("button", {
								type: "button",
								onClick: () => p(!1),
								className: "rounded-md border border-input bg-background px-3 py-1.5 text-xs font-medium hover:bg-accent",
								children: e("actionCancel")
							}), /* @__PURE__ */ (0, X.jsx)("button", {
								type: "submit",
								disabled: a === "adhoc",
								className: "rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50",
								children: e(a === "adhoc" ? "actionSpinningUp" : "actionLaunchAgent")
							})]
						})
					]
				})]
			}) : null,
			/* @__PURE__ */ (0, X.jsxs)("div", {
				className: "grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-[minmax(280px,360px)_minmax(0,1fr)]",
				children: [/* @__PURE__ */ (0, X.jsxs)("section", {
					className: "flex min-h-0 flex-col overflow-hidden rounded-lg border border-border bg-card",
					children: [/* @__PURE__ */ (0, X.jsxs)("div", {
						className: "flex items-center justify-between border-b border-border px-3 py-2.5",
						children: [/* @__PURE__ */ (0, X.jsx)("span", {
							className: "text-sm font-medium",
							children: e("agentsListTitle")
						}), /* @__PURE__ */ (0, X.jsx)("span", {
							className: "font-mono text-xs text-muted-foreground",
							children: B.length
						})]
					}), B.length === 0 ? /* @__PURE__ */ (0, X.jsx)("p", {
						className: "px-3 py-8 text-center text-xs text-muted-foreground",
						children: e("agentsEmpty")
					}) : /* @__PURE__ */ (0, X.jsx)("div", {
						className: "divide-y divide-border overflow-y-auto",
						children: B.map((t) => {
							let n = t.session_id === c;
							return /* @__PURE__ */ (0, X.jsxs)("button", {
								type: "button",
								onClick: () => function(e) {
									let t = new URLSearchParams(o);
									t.set("session", e), s(t);
								}(t.session_id),
								className: `flex w-full min-w-0 flex-col gap-1.5 px-3 py-2.5 text-left transition-colors hover:bg-muted/40 ${n ? "bg-accent/60" : ""}`,
								children: [
									/* @__PURE__ */ (0, X.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, X.jsxs)("div", {
											className: "flex min-w-0 items-center gap-1.5",
											children: [
												/* @__PURE__ */ (0, X.jsx)(k, { className: "size-3.5 shrink-0 text-muted-foreground" }),
												/* @__PURE__ */ (0, X.jsx)("span", {
													className: "truncate font-mono text-[11px] font-medium",
													children: t.task?.ref || t.session_id.slice(0, 8)
												}),
												t.task?.target ? /* @__PURE__ */ (0, X.jsxs)("span", {
													className: "truncate font-mono text-[11px] text-muted-foreground",
													children: ["· ", t.task.target]
												}) : null
											]
										}), /* @__PURE__ */ (0, X.jsx)(da, { state: t.state })]
									}),
									/* @__PURE__ */ (0, X.jsx)("div", {
										className: "truncate text-xs font-medium text-foreground",
										children: t.title
									}),
									t.active_command ? /* @__PURE__ */ (0, X.jsxs)("div", {
										className: "truncate rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground",
										children: ["▶ ", t.active_command]
									}) : t.current_activity ? /* @__PURE__ */ (0, X.jsx)("div", {
										className: "truncate text-[11px] text-muted-foreground",
										children: t.current_activity
									}) : null,
									/* @__PURE__ */ (0, X.jsxs)("div", {
										className: "flex flex-wrap items-center gap-2 font-mono text-[10px] text-muted-foreground",
										children: [/* @__PURE__ */ (0, X.jsx)("span", { children: [t.agent, t.model].filter(Boolean).join(" · ") || "auto" }), t.changed_files_count > 0 ? /* @__PURE__ */ (0, X.jsx)("span", { children: e("agentsFilesChanged", { count: t.changed_files_count }) }) : null]
									})
								]
							}, t.session_id);
						})
					})]
				}), /* @__PURE__ */ (0, X.jsx)("section", {
					className: "flex min-h-0 min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-card",
					children: c ? g && !m ? /* @__PURE__ */ (0, X.jsx)("p", {
						className: "p-8 text-center text-xs text-muted-foreground",
						children: e("loading")
					}) : v && !m ? /* @__PURE__ */ (0, X.jsx)("p", {
						className: "p-8 text-center text-xs text-destructive",
						children: v
					}) : m ? /* @__PURE__ */ (0, X.jsxs)("div", {
						className: "flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4",
						children: [
							/* @__PURE__ */ (0, X.jsxs)("div", {
								className: "flex flex-wrap items-start justify-between gap-2 border-b border-border pb-3",
								children: [/* @__PURE__ */ (0, X.jsxs)("div", {
									className: "min-w-0 space-y-1",
									children: [
										/* @__PURE__ */ (0, X.jsxs)("div", {
											className: "flex flex-wrap items-center gap-2",
											children: [
												/* @__PURE__ */ (0, X.jsx)("h2", {
													className: "truncate text-sm font-semibold",
													children: m.title
												}),
												/* @__PURE__ */ (0, X.jsx)(da, { state: m.state }),
												m.task ? /* @__PURE__ */ (0, X.jsx)(eo, { level: m.task.autonomy_level }) : null
											]
										}),
										/* @__PURE__ */ (0, X.jsxs)("div", {
											className: "flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-muted-foreground",
											children: [
												/* @__PURE__ */ (0, X.jsx)("span", { children: m.session_id.slice(0, 12) }),
												m.agent || m.model ? /* @__PURE__ */ (0, X.jsx)("span", { children: [m.agent, m.model].filter(Boolean).join(" · ") }) : null,
												m.cwd ? /* @__PURE__ */ (0, X.jsx)("span", {
													className: "truncate",
													children: m.cwd
												}) : null,
												rt ? /* @__PURE__ */ (0, X.jsx)("span", { children: rt }) : null
											]
										}),
										m.task?.last_error ? /* @__PURE__ */ (0, X.jsx)("div", {
											className: "text-[11px] text-amber-700 dark:text-amber-300",
											children: m.task.last_error
										}) : null,
										m.live_error ? /* @__PURE__ */ (0, X.jsx)("div", {
											className: "text-[11px] text-destructive",
											children: m.live_error
										}) : null
									]
								}), /* @__PURE__ */ (0, X.jsxs)("div", {
									className: "flex flex-wrap items-center gap-1.5",
									children: [
										U ? /* @__PURE__ */ (0, X.jsx)("a", {
											href: U,
											target: "_blank",
											rel: "noreferrer",
											title: e("actionOpenBenchyard"),
											"aria-label": e("actionOpenBenchyard"),
											className: "inline-flex size-8 items-center justify-center rounded-md border border-input bg-background text-foreground hover:bg-accent",
											children: /* @__PURE__ */ (0, X.jsx)(ie, { className: "size-3.5" })
										}) : null,
										/* @__PURE__ */ (0, X.jsx)($, {
											label: e("actionInterruptAgent"),
											disabled: O || m.state !== "running",
											onClick: () => void le(!0),
											children: /* @__PURE__ */ (0, X.jsx)(de, { className: "size-3.5" })
										}),
										/* @__PURE__ */ (0, X.jsx)($, {
											label: e("actionStopAgent"),
											disabled: O || m.state === "stopped" || m.state === "archived",
											onClick: () => void le(!1),
											children: /* @__PURE__ */ (0, X.jsx)(re, { className: "size-3.5" })
										}),
										/* @__PURE__ */ (0, X.jsx)($, {
											label: e("actionArchiveAgent"),
											disabled: O || m.state === "archived",
											onClick: () => void ue(),
											children: /* @__PURE__ */ (0, X.jsx)(ee, { className: "size-3.5" })
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, X.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, X.jsxs)("h3", {
									className: "flex items-center gap-1.5 text-xs font-medium text-foreground",
									children: [/* @__PURE__ */ (0, X.jsx)(on, { className: "size-3.5" }), e("inspectorShellsTitle")]
								}), m.shells.length === 0 ? /* @__PURE__ */ (0, X.jsx)("p", {
									className: "rounded-md bg-muted/40 px-3 py-2 text-[11px] text-muted-foreground",
									children: e("inspectorShellsEmpty")
								}) : /* @__PURE__ */ (0, X.jsx)("div", {
									className: "space-y-2",
									children: m.shells.map((t, n) => /* @__PURE__ */ (0, X.jsxs)("div", {
										className: "overflow-hidden rounded-md border border-border bg-muted/30",
										children: [/* @__PURE__ */ (0, X.jsxs)("div", {
											className: "flex flex-wrap items-center justify-between gap-2 border-b border-border/60 px-2.5 py-1.5 font-mono text-[11px]",
											children: [/* @__PURE__ */ (0, X.jsxs)("span", {
												className: "truncate font-medium",
												children: ["$ ", t.command || "shell"]
											}), /* @__PURE__ */ (0, X.jsx)("span", {
												className: "text-muted-foreground",
												children: t.elapsed || (t.waiting ? e("agentStateWaiting") : "")
											})]
										}), t.output_tail ? /* @__PURE__ */ (0, X.jsx)("pre", {
											className: "max-h-44 overflow-auto p-2.5 font-mono text-[11px] leading-relaxed text-foreground whitespace-pre-wrap break-all",
											children: t.output_tail
										}) : null]
									}, `${t.pid ?? n}`))
								})]
							}),
							/* @__PURE__ */ (0, X.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, X.jsx)("h3", {
									className: "text-xs font-medium text-foreground",
									children: e("inspectorStreamTitle")
								}), m.messages.length === 0 ? /* @__PURE__ */ (0, X.jsx)("p", {
									className: "rounded-md bg-muted/40 px-3 py-2 text-[11px] text-muted-foreground",
									children: e("inspectorStreamEmpty")
								}) : /* @__PURE__ */ (0, X.jsx)("div", {
									className: "max-h-72 space-y-2 overflow-y-auto rounded-md border border-border bg-muted/20 p-2.5",
									children: m.messages.map((e, t) => /* @__PURE__ */ (0, X.jsxs)("div", {
										className: `rounded-md px-2.5 py-2 text-xs ${e.role === "user" ? "border border-primary/25 bg-primary/8" : "border border-border/70 bg-background"}`,
										children: [/* @__PURE__ */ (0, X.jsxs)("div", {
											className: "mb-1 flex items-center justify-between gap-2 font-mono text-[10px] text-muted-foreground",
											children: [/* @__PURE__ */ (0, X.jsx)("span", {
												className: "uppercase",
												children: e.role
											}), e.at ? /* @__PURE__ */ (0, X.jsx)("span", { children: e.at }) : null]
										}), /* @__PURE__ */ (0, X.jsx)("div", {
											className: "whitespace-pre-wrap break-words leading-relaxed",
											children: e.text
										})]
									}, `${e.seq}-${t}`))
								})]
							}),
							/* @__PURE__ */ (0, X.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, X.jsxs)("h3", {
									className: "flex items-center gap-1.5 text-xs font-medium text-foreground",
									children: [
										/* @__PURE__ */ (0, X.jsx)(oe, { className: "size-3.5" }),
										e("inspectorChangesTitle"),
										/* @__PURE__ */ (0, X.jsx)("span", {
											className: "font-mono text-[11px] text-muted-foreground",
											children: m.changes.length
										})
									]
								}), m.changes.length === 0 ? /* @__PURE__ */ (0, X.jsx)("p", {
									className: "rounded-md bg-muted/40 px-3 py-2 text-[11px] text-muted-foreground",
									children: e("inspectorChangesEmpty")
								}) : /* @__PURE__ */ (0, X.jsxs)("div", {
									className: "space-y-2",
									children: [/* @__PURE__ */ (0, X.jsx)("div", {
										className: "flex flex-wrap gap-1.5",
										children: m.changes.map((e) => {
											let t = e.path === b;
											return /* @__PURE__ */ (0, X.jsxs)("button", {
												type: "button",
												onClick: () => void se(e.path),
												className: `inline-flex max-w-full items-center gap-1.5 rounded-md border px-2 py-1 font-mono text-[11px] ${t ? "border-primary bg-primary/10 text-primary" : "border-border bg-background text-foreground hover:bg-accent"}`,
												children: [
													/* @__PURE__ */ (0, X.jsx)("span", {
														className: "truncate",
														children: e.path
													}),
													/* @__PURE__ */ (0, X.jsxs)("span", {
														className: "text-emerald-600 dark:text-emerald-400",
														children: ["+", e.added]
													}),
													/* @__PURE__ */ (0, X.jsxs)("span", {
														className: "text-destructive",
														children: ["-", e.removed]
													})
												]
											}, e.path);
										})
									}), b ? /* @__PURE__ */ (0, X.jsxs)("div", {
										className: "overflow-hidden rounded-md border border-border bg-muted/30",
										children: [/* @__PURE__ */ (0, X.jsxs)("div", {
											className: "flex items-center justify-between border-b border-border px-2.5 py-1 font-mono text-[11px]",
											children: [/* @__PURE__ */ (0, X.jsx)("span", {
												className: "truncate",
												children: b
											}), /* @__PURE__ */ (0, X.jsx)("button", {
												type: "button",
												onClick: () => {
													x(""), C("");
												},
												className: "text-muted-foreground hover:text-foreground",
												children: e("actionClose")
											})]
										}), w ? /* @__PURE__ */ (0, X.jsx)("p", {
											className: "p-3 text-[11px] text-muted-foreground",
											children: e("loading")
										}) : /* @__PURE__ */ (0, X.jsx)("pre", {
											className: "max-h-64 overflow-auto p-2.5 font-mono text-[11px] leading-relaxed",
											children: (S || e("inspectorDiffEmpty")).split("\n").map((e, t) => {
												let n = e.startsWith("+") && !e.startsWith("+++") ? "text-emerald-700 dark:text-emerald-300" : e.startsWith("-") && !e.startsWith("---") ? "text-destructive" : e.startsWith("@@") ? "text-primary" : "text-foreground";
												return /* @__PURE__ */ (0, X.jsx)("div", {
													className: n,
													children: e || " "
												}, t);
											})
										})]
									}) : null]
								})]
							}),
							/* @__PURE__ */ (0, X.jsxs)("form", {
								onSubmit: (e) => void ce(e),
								className: "mt-auto flex flex-col gap-2 border-t border-border pt-3 sm:flex-row",
								children: [/* @__PURE__ */ (0, X.jsx)("input", {
									type: "text",
									value: E,
									onChange: (e) => D(e.target.value),
									placeholder: e("steerPlaceholder"),
									className: "min-w-0 flex-1 rounded-md border border-input bg-background px-2.5 py-1.5 text-xs"
								}), /* @__PURE__ */ (0, X.jsxs)("button", {
									type: "submit",
									disabled: O || !E.trim(),
									className: "inline-flex items-center justify-center gap-1 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50",
									children: [/* @__PURE__ */ (0, X.jsx)(lt, { className: "size-3.5" }), e("actionSteerSend")]
								})]
							})
						]
					}) : null : /* @__PURE__ */ (0, X.jsx)("p", {
						className: "p-8 text-center text-xs text-muted-foreground",
						children: e("agentSelectHint")
					})
				})]
			})
		]
	});
}
// \0acahti-host/session
var ro = /* @__PURE__ */ t({}, 2);
import * as io from "/_plugin-sdk/session.js";
n(ro, io);
// src/views/governance.tsx
function ao() {
	let e = Z(), { me: t } = (0, ro.useSession)(), { overview: n, omni: r, runner: i, refresh: a } = Q(), [o, s] = (0, d.useState)("prod_deploy"), [c, l] = (0, d.useState)(null), [u, f] = (0, d.useState)(i?.enabled ?? !0), [p, m] = (0, d.useState)(i?.benchyard_url ?? ""), [h, g] = (0, d.useState)(i?.workspace ?? ""), [_, v] = (0, d.useState)(i?.folder ?? "mothowl"), [y, b] = (0, d.useState)(i?.agent ?? ""), [x, S] = (0, d.useState)(i?.model ?? ""), [C, w] = (0, d.useState)(i?.effort ?? ""), [T, E] = (0, d.useState)(i?.project_root ?? "/workspace/project"), [D, ee] = (0, d.useState)(i?.max_concurrent ?? 3), [O, A] = (0, d.useState)(""), [j, M] = (0, d.useState)(!1), [N, P] = (0, d.useState)(!1), [F, I] = (0, d.useState)(null), [ne, re] = (0, d.useState)(""), [L, ie] = (0, d.useState)(r?.settings.daily_dispatch_budget ?? 3), [ae, oe] = (0, d.useState)(r?.settings.per_repo_open_pr_cap ?? 1), [R, z] = (0, d.useState)(r?.settings.dismiss_cooldown_days ?? 14), [B, V] = (0, d.useState)(r?.settings.auto_heal_l1 ?? !0), [H, se] = (0, d.useState)(r?.settings.auto_dispatch_l2 ?? !1);
	(0, d.useEffect)(() => {
		i && (f(i.enabled), m(i.benchyard_url), g(i.workspace), v(i.folder || "mothowl"), b(i.agent || ""), S(i.model || ""), w(i.effort || ""), E(i.project_root || "/workspace/project"), ee(i.max_concurrent || 3));
	}, [i]), (0, d.useEffect)(() => {
		r?.settings && (ie(r.settings.daily_dispatch_budget), oe(r.settings.per_repo_open_pr_cap), z(r.settings.dismiss_cooldown_days), V(r.settings.auto_heal_l1), se(r.settings.auto_dispatch_l2));
	}, [r?.settings]);
	async function ce(t) {
		t.preventDefault();
		try {
			let e = await ui(o.trim());
			l(e);
		} catch (t) {
			K.toast.error(e("toastError", { msg: t.message }));
		}
	}
	async function le(t) {
		t.preventDefault();
		try {
			await cr({
				enabled: u,
				benchyard_url: p.trim(),
				workspace: h.trim(),
				folder: _.trim() || "mothowl",
				agent: y.trim(),
				model: x.trim(),
				effort: C.trim(),
				project_root: T.trim() || "/workspace/project",
				max_concurrent: Number(D),
				...O.trim() ? { token: O.trim() } : {},
				...j ? { clear_token: !0 } : {}
			}), A(""), M(!1), I(null), K.toast.success(e("toastRunnerSaved")), await a();
		} catch (t) {
			K.toast.error(e("toastError", { msg: t.message }));
		}
	}
	async function ue() {
		P(!0), I(null);
		try {
			let t = await lr();
			t.status === "ok" ? I({
				ok: !0,
				text: e("runnerTestOk", {
					ws: t.workspace_name || t.workspace_id || h || "ok",
					state: t.online ? e("runnerOnline") : t.phase || "ok"
				})
			}) : I({
				ok: !1,
				text: t.error || t.status
			});
		} catch (e) {
			I({
				ok: !1,
				text: e.message
			});
		} finally {
			P(!1);
		}
	}
	async function de(t) {
		re(t);
		try {
			await ur(t), K.toast.success(e("toastScheduleTriggered", { id: t })), await a();
		} catch (t) {
			K.toast.error(e("toastError", { msg: t.message }));
		} finally {
			re("");
		}
	}
	async function et(t) {
		t.preventDefault();
		try {
			await di({
				daily_dispatch_budget: Number(L),
				per_repo_open_pr_cap: Number(ae),
				dismiss_cooldown_days: Number(R),
				auto_heal_l1: B,
				auto_dispatch_l2: H
			}), K.toast.success(e("toastSettingsSaved")), await a();
		} catch (t) {
			K.toast.error(e("toastError", { msg: t.message }));
		}
	}
	let U = n?.schedules ?? [];
	return /* @__PURE__ */ (0, X.jsxs)("div", {
		className: "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 lg:p-6",
		children: [
			/* @__PURE__ */ (0, X.jsx)("header", {
				className: "flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3",
				children: /* @__PURE__ */ (0, X.jsxs)("div", { children: [/* @__PURE__ */ (0, X.jsx)("h1", {
					className: "text-base font-semibold tracking-tight",
					children: e("titleGovernance")
				}), /* @__PURE__ */ (0, X.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: e("subtitleGovernance")
				})] })
			}),
			/* @__PURE__ */ (0, X.jsxs)("section", {
				className: "rounded-lg border border-border bg-card p-4",
				children: [
					/* @__PURE__ */ (0, X.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, X.jsxs)("h2", {
							className: "flex items-center gap-1.5 text-sm font-medium",
							children: [/* @__PURE__ */ (0, X.jsx)(k, { className: "size-4" }), e("runnerTitle")]
						}), /* @__PURE__ */ (0, X.jsx)(ua, { status: i?.active_backend === "benchyard_mcp" ? "ok" : "pending" })]
					}),
					/* @__PURE__ */ (0, X.jsx)("p", {
						className: "mt-1 text-xs text-muted-foreground",
						children: e("runnerHint")
					}),
					t?.admin ? /* @__PURE__ */ (0, X.jsxs)("form", {
						onSubmit: (e) => void le(e),
						className: "mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3",
						children: [
							/* @__PURE__ */ (0, X.jsxs)("label", {
								className: "flex items-center gap-2 text-xs sm:col-span-2 lg:col-span-3",
								children: [/* @__PURE__ */ (0, X.jsx)("input", {
									type: "checkbox",
									checked: u,
									onChange: (e) => f(e.target.checked)
								}), /* @__PURE__ */ (0, X.jsx)("span", { children: e("labelRunnerEnabled") })]
							}),
							/* @__PURE__ */ (0, X.jsxs)("label", {
								className: "flex flex-col gap-1 text-xs sm:col-span-2",
								children: [/* @__PURE__ */ (0, X.jsx)("span", {
									className: "text-muted-foreground",
									children: e("labelBenchyardUrl")
								}), /* @__PURE__ */ (0, X.jsx)("input", {
									type: "url",
									value: p,
									onChange: (e) => m(e.target.value),
									placeholder: "https://benchyard.example.com",
									className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
								})]
							}),
							/* @__PURE__ */ (0, X.jsxs)("label", {
								className: "flex flex-col gap-1 text-xs",
								children: [/* @__PURE__ */ (0, X.jsx)("span", {
									className: "text-muted-foreground",
									children: e("labelRunnerWorkspace")
								}), /* @__PURE__ */ (0, X.jsx)("input", {
									type: "text",
									value: h,
									onChange: (e) => g(e.target.value),
									placeholder: "ops-runner",
									className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
								})]
							}),
							/* @__PURE__ */ (0, X.jsxs)("label", {
								className: "flex flex-col gap-1 text-xs",
								children: [/* @__PURE__ */ (0, X.jsxs)("span", {
									className: "text-muted-foreground",
									children: [
										e("labelRunnerToken"),
										" (",
										i?.has_token ? e("runnerTokenSet") : e("runnerTokenMissing"),
										")"
									]
								}), /* @__PURE__ */ (0, X.jsx)("input", {
									type: "password",
									autoComplete: "new-password",
									value: O,
									onChange: (e) => A(e.target.value),
									placeholder: i?.has_token ? e("placeholderTokenKeep") : e("placeholderTokenNew"),
									className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
								})]
							}),
							/* @__PURE__ */ (0, X.jsxs)("label", {
								className: "flex flex-col gap-1 text-xs",
								children: [/* @__PURE__ */ (0, X.jsx)("span", {
									className: "text-muted-foreground",
									children: e("labelRunnerFolder")
								}), /* @__PURE__ */ (0, X.jsx)("input", {
									type: "text",
									value: _,
									onChange: (e) => v(e.target.value),
									placeholder: "mothowl",
									className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
								})]
							}),
							/* @__PURE__ */ (0, X.jsxs)("label", {
								className: "flex flex-col gap-1 text-xs",
								children: [/* @__PURE__ */ (0, X.jsx)("span", {
									className: "text-muted-foreground",
									children: e("labelRunnerProjectRoot")
								}), /* @__PURE__ */ (0, X.jsx)("input", {
									type: "text",
									value: T,
									onChange: (e) => E(e.target.value),
									placeholder: "/workspace/project",
									className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
								})]
							}),
							/* @__PURE__ */ (0, X.jsxs)("label", {
								className: "flex flex-col gap-1 text-xs",
								children: [/* @__PURE__ */ (0, X.jsx)("span", {
									className: "text-muted-foreground",
									children: e("labelRunnerAgent")
								}), /* @__PURE__ */ (0, X.jsx)("input", {
									type: "text",
									value: y,
									onChange: (e) => b(e.target.value),
									placeholder: "codex",
									className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
								})]
							}),
							/* @__PURE__ */ (0, X.jsxs)("label", {
								className: "flex flex-col gap-1 text-xs",
								children: [/* @__PURE__ */ (0, X.jsx)("span", {
									className: "text-muted-foreground",
									children: e("labelRunnerModel")
								}), /* @__PURE__ */ (0, X.jsx)("input", {
									type: "text",
									value: x,
									onChange: (e) => S(e.target.value),
									placeholder: "default",
									className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
								})]
							}),
							/* @__PURE__ */ (0, X.jsxs)("label", {
								className: "flex flex-col gap-1 text-xs",
								children: [/* @__PURE__ */ (0, X.jsx)("span", {
									className: "text-muted-foreground",
									children: e("labelRunnerEffort")
								}), /* @__PURE__ */ (0, X.jsx)("input", {
									type: "text",
									value: C,
									onChange: (e) => w(e.target.value),
									placeholder: "high",
									className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
								})]
							}),
							/* @__PURE__ */ (0, X.jsxs)("label", {
								className: "flex flex-col gap-1 text-xs",
								children: [/* @__PURE__ */ (0, X.jsx)("span", {
									className: "text-muted-foreground",
									children: e("labelRunnerMaxConcurrent")
								}), /* @__PURE__ */ (0, X.jsx)("input", {
									type: "number",
									min: 1,
									max: 20,
									value: D,
									onChange: (e) => ee(Number(e.target.value)),
									className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
								})]
							}),
							i?.has_token ? /* @__PURE__ */ (0, X.jsxs)("label", {
								className: "flex items-center gap-2 self-end pb-1.5 text-xs",
								children: [/* @__PURE__ */ (0, X.jsx)("input", {
									type: "checkbox",
									checked: j,
									onChange: (e) => M(e.target.checked)
								}), /* @__PURE__ */ (0, X.jsx)("span", { children: e("labelClearToken") })]
							}) : /* @__PURE__ */ (0, X.jsx)("div", {}),
							/* @__PURE__ */ (0, X.jsxs)("div", {
								className: "flex flex-wrap items-center justify-end gap-2 sm:col-span-2 lg:col-span-3",
								children: [/* @__PURE__ */ (0, X.jsx)("button", {
									type: "button",
									disabled: N,
									onClick: () => void ue(),
									className: "rounded-md border border-input bg-background px-3 py-1.5 text-xs font-medium hover:bg-accent disabled:opacity-50",
									children: e(N ? "actionTestingRunner" : "actionTestRunner")
								}), /* @__PURE__ */ (0, X.jsx)("button", {
									type: "submit",
									className: "rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90",
									children: e("actionSaveRunner")
								})]
							}),
							F ? /* @__PURE__ */ (0, X.jsx)("div", {
								className: `rounded-md px-3 py-2 text-xs sm:col-span-2 lg:col-span-3 ${F.ok ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "border border-destructive/30 bg-destructive/10 text-destructive"}`,
								children: F.text
							}) : null
						]
					}) : /* @__PURE__ */ (0, X.jsxs)("div", {
						className: "mt-3 grid grid-cols-1 gap-2 rounded-md border border-border bg-muted/30 p-3 text-xs sm:grid-cols-3",
						children: [
							/* @__PURE__ */ (0, X.jsxs)("div", { children: [/* @__PURE__ */ (0, X.jsxs)("span", {
								className: "text-muted-foreground",
								children: [e("labelBenchyardUrl"), ": "]
							}), /* @__PURE__ */ (0, X.jsx)("span", {
								className: "font-mono",
								children: i?.benchyard_url || "—"
							})] }),
							/* @__PURE__ */ (0, X.jsxs)("div", { children: [/* @__PURE__ */ (0, X.jsxs)("span", {
								className: "text-muted-foreground",
								children: [e("labelRunnerWorkspace"), ": "]
							}), /* @__PURE__ */ (0, X.jsx)("span", {
								className: "font-mono",
								children: i?.workspace || "—"
							})] }),
							/* @__PURE__ */ (0, X.jsxs)("div", { children: [/* @__PURE__ */ (0, X.jsxs)("span", {
								className: "text-muted-foreground",
								children: [e("labelRunnerFolder"), ": "]
							}), /* @__PURE__ */ (0, X.jsx)("span", {
								className: "font-mono",
								children: i?.folder || "mothowl"
							})] }),
							/* @__PURE__ */ (0, X.jsxs)("div", { children: [/* @__PURE__ */ (0, X.jsxs)("span", {
								className: "text-muted-foreground",
								children: [e("labelRunnerToken"), ": "]
							}), /* @__PURE__ */ (0, X.jsx)("span", {
								className: "font-mono",
								children: i?.has_token ? e("runnerTokenSet") : e("runnerTokenMissing")
							})] }),
							/* @__PURE__ */ (0, X.jsxs)("div", { children: [/* @__PURE__ */ (0, X.jsxs)("span", {
								className: "text-muted-foreground",
								children: [e("labelRunnerProjectRoot"), ": "]
							}), /* @__PURE__ */ (0, X.jsx)("span", {
								className: "font-mono",
								children: i?.project_root || "/workspace/project"
							})] }),
							/* @__PURE__ */ (0, X.jsxs)("div", { children: [/* @__PURE__ */ (0, X.jsxs)("span", {
								className: "text-muted-foreground",
								children: [e("labelRunnerMaxConcurrent"), ": "]
							}), /* @__PURE__ */ (0, X.jsx)("span", {
								className: "font-mono",
								children: i?.max_concurrent ?? 3
							})] })
						]
					})
				]
			}),
			/* @__PURE__ */ (0, X.jsxs)("div", {
				className: "grid grid-cols-1 gap-4 lg:grid-cols-2",
				children: [/* @__PURE__ */ (0, X.jsxs)("section", {
					className: "rounded-lg border border-border bg-card p-4",
					children: [
						/* @__PURE__ */ (0, X.jsxs)("h2", {
							className: "flex items-center gap-1.5 text-sm font-medium",
							children: [/* @__PURE__ */ (0, X.jsx)(te, { className: "size-4" }), e("schedulesTitle")]
						}),
						n?.schedule_error ? /* @__PURE__ */ (0, X.jsx)("p", {
							className: "mt-2 text-xs text-destructive",
							children: n.schedule_error
						}) : null,
						U.length === 0 ? /* @__PURE__ */ (0, X.jsx)("p", {
							className: "mt-3 text-xs text-muted-foreground",
							children: e("schedulesEmpty")
						}) : /* @__PURE__ */ (0, X.jsx)("div", {
							className: "mt-3 divide-y divide-border rounded-md border border-border text-xs",
							children: U.map((n) => /* @__PURE__ */ (0, X.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-2 px-3 py-2",
								children: [/* @__PURE__ */ (0, X.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, X.jsx)("div", {
										className: "truncate font-medium",
										children: n.name || n.title || n.id
									}), /* @__PURE__ */ (0, X.jsx)("div", {
										className: "font-mono text-[11px] text-muted-foreground",
										children: n.cron || n.schedule || n.id
									})]
								}), t?.admin ? /* @__PURE__ */ (0, X.jsxs)("button", {
									type: "button",
									disabled: ne === n.id,
									onClick: () => void de(n.id),
									className: "inline-flex items-center gap-1 rounded-md border border-input bg-background px-2.5 py-1 text-[11px] font-medium hover:bg-accent disabled:opacity-50",
									children: [/* @__PURE__ */ (0, X.jsx)(tt, { className: "size-3" }), e("actionRunSchedule")]
								}) : null]
							}, n.id))
						})
					]
				}), /* @__PURE__ */ (0, X.jsxs)("section", {
					className: "rounded-lg border border-border bg-card p-4",
					children: [
						/* @__PURE__ */ (0, X.jsxs)("h2", {
							className: "flex items-center gap-1.5 text-sm font-medium",
							children: [/* @__PURE__ */ (0, X.jsx)(dt, { className: "size-4" }), e("guardTitle")]
						}),
						/* @__PURE__ */ (0, X.jsxs)("form", {
							onSubmit: (e) => void ce(e),
							className: "mt-3 flex gap-2",
							children: [/* @__PURE__ */ (0, X.jsx)("input", {
								type: "text",
								value: o,
								onChange: (e) => s(e.target.value),
								placeholder: e("guardPlaceholder"),
								className: "min-w-0 flex-1 rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
							}), /* @__PURE__ */ (0, X.jsx)("button", {
								type: "submit",
								className: "rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90",
								children: e("actionCheckGuard")
							})]
						}),
						c ? /* @__PURE__ */ (0, X.jsxs)("div", {
							className: "mt-3 space-y-1.5 rounded-md border border-border bg-muted/40 p-3 text-xs",
							children: [/* @__PURE__ */ (0, X.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2",
								children: [
									/* @__PURE__ */ (0, X.jsx)(eo, { level: c.level }),
									/* @__PURE__ */ (0, X.jsx)("span", {
										className: "font-mono",
										children: c.action
									}),
									/* @__PURE__ */ (0, X.jsx)("span", {
										className: "text-muted-foreground",
										children: c.level === "BLOCKED" ? e("guardDenied") : c.requires_approval ? e("guardApprovalReq") : e("guardUnattended")
									})
								]
							}), /* @__PURE__ */ (0, X.jsx)("p", {
								className: "text-muted-foreground",
								children: c.reason
							})]
						}) : null
					]
				})]
			}),
			/* @__PURE__ */ (0, X.jsxs)("section", {
				className: "rounded-lg border border-border bg-card p-4",
				children: [/* @__PURE__ */ (0, X.jsx)("h2", {
					className: "text-sm font-medium",
					children: e("settingsTitle")
				}), t?.admin ? /* @__PURE__ */ (0, X.jsxs)("form", {
					onSubmit: (e) => void et(e),
					className: "mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3",
					children: [
						/* @__PURE__ */ (0, X.jsxs)("label", {
							className: "flex flex-col gap-1 text-xs",
							children: [/* @__PURE__ */ (0, X.jsx)("span", {
								className: "text-muted-foreground",
								children: e("labelDailyBudget")
							}), /* @__PURE__ */ (0, X.jsx)("input", {
								type: "number",
								min: 0,
								max: 50,
								value: L,
								onChange: (e) => ie(Number(e.target.value)),
								className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
							})]
						}),
						/* @__PURE__ */ (0, X.jsxs)("label", {
							className: "flex flex-col gap-1 text-xs",
							children: [/* @__PURE__ */ (0, X.jsx)("span", {
								className: "text-muted-foreground",
								children: e("labelPerRepoCap")
							}), /* @__PURE__ */ (0, X.jsx)("input", {
								type: "number",
								min: 1,
								max: 10,
								value: ae,
								onChange: (e) => oe(Number(e.target.value)),
								className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
							})]
						}),
						/* @__PURE__ */ (0, X.jsxs)("label", {
							className: "flex flex-col gap-1 text-xs",
							children: [/* @__PURE__ */ (0, X.jsx)("span", {
								className: "text-muted-foreground",
								children: e("labelCooldownDays")
							}), /* @__PURE__ */ (0, X.jsx)("input", {
								type: "number",
								min: 1,
								max: 90,
								value: R,
								onChange: (e) => z(Number(e.target.value)),
								className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
							})]
						}),
						/* @__PURE__ */ (0, X.jsxs)("label", {
							className: "flex items-center gap-2 text-xs",
							children: [/* @__PURE__ */ (0, X.jsx)("input", {
								type: "checkbox",
								checked: B,
								onChange: (e) => V(e.target.checked)
							}), /* @__PURE__ */ (0, X.jsx)("span", { children: e("labelAutoHealL1") })]
						}),
						/* @__PURE__ */ (0, X.jsxs)("label", {
							className: "flex items-center gap-2 text-xs",
							children: [/* @__PURE__ */ (0, X.jsx)("input", {
								type: "checkbox",
								checked: H,
								onChange: (e) => se(e.target.checked)
							}), /* @__PURE__ */ (0, X.jsx)("span", { children: e("labelAutoDispatchL2") })]
						}),
						/* @__PURE__ */ (0, X.jsx)("div", {
							className: "flex items-center justify-end",
							children: /* @__PURE__ */ (0, X.jsx)("button", {
								type: "submit",
								className: "rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90",
								children: e("actionSaveSettings")
							})
						})
					]
				}) : /* @__PURE__ */ (0, X.jsx)("p", {
					className: "mt-2 text-xs text-muted-foreground",
					children: e("settingsReadOnly")
				})]
			})
		]
	});
}
// src/views/logs.tsx
function oo() {
	let e = Z(), { overview: t, spinningUpKey: n, refresh: r, spinupForFingerprint: i } = Q(), [a, o] = (0, d.useState)("all"), [s, c] = (0, d.useState)(null), [l, u] = (0, d.useState)(!1), [f, p] = (0, d.useState)(""), [m, h] = (0, d.useState)([]), g = t?.latest_inspection?.findings, _ = g?.volumes ?? [], v = g?.noise_evaluation ?? {}, y = [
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
			let t = await ci({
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
	return /* @__PURE__ */ (0, X.jsxs)("div", {
		className: "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 lg:p-6",
		children: [
			/* @__PURE__ */ (0, X.jsxs)("header", {
				className: "flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3",
				children: [/* @__PURE__ */ (0, X.jsxs)("div", { children: [/* @__PURE__ */ (0, X.jsx)("h1", {
					className: "text-base font-semibold tracking-tight",
					children: e("titleLogs")
				}), /* @__PURE__ */ (0, X.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: e("subtitleLogs")
				})] }), /* @__PURE__ */ (0, X.jsx)($, {
					label: e("actionRefresh"),
					onClick: () => void r(),
					children: /* @__PURE__ */ (0, X.jsx)(W, { className: "size-4" })
				})]
			}),
			/* @__PURE__ */ (0, X.jsxs)("div", {
				className: "grid grid-cols-1 gap-4 lg:grid-cols-2",
				children: [/* @__PURE__ */ (0, X.jsxs)("section", {
					className: "min-w-0 rounded-lg border border-border bg-card",
					children: [/* @__PURE__ */ (0, X.jsx)("div", {
						className: "border-b border-border px-3 py-2.5 text-sm font-medium",
						children: e("volumesTitle")
					}), _.length === 0 ? /* @__PURE__ */ (0, X.jsx)("p", {
						className: "px-3 py-6 text-center text-xs text-muted-foreground",
						children: e("volumesEmpty")
					}) : /* @__PURE__ */ (0, X.jsx)("div", {
						className: "divide-y divide-border text-xs",
						children: _.slice(0, 12).map((e) => /* @__PURE__ */ (0, X.jsxs)("div", {
							className: "flex items-center justify-between gap-2 px-3 py-2",
							children: [/* @__PURE__ */ (0, X.jsx)("span", {
								className: "truncate font-mono",
								children: e.app
							}), /* @__PURE__ */ (0, X.jsx)("span", {
								className: "font-mono text-muted-foreground",
								children: e.count.toLocaleString()
							})]
						}, e.app))
					})]
				}), /* @__PURE__ */ (0, X.jsxs)("section", {
					className: "min-w-0 rounded-lg border border-border bg-card",
					children: [/* @__PURE__ */ (0, X.jsxs)("div", {
						className: "flex items-center justify-between border-b border-border px-3 py-2.5",
						children: [/* @__PURE__ */ (0, X.jsx)("span", {
							className: "text-sm font-medium",
							children: e("drilldownTitle")
						}), s ? /* @__PURE__ */ (0, X.jsx)("span", {
							className: "font-mono text-[11px] text-muted-foreground",
							children: s.app
						}) : null]
					}), /* @__PURE__ */ (0, X.jsx)("div", {
						className: "p-3 text-xs",
						children: s ? l ? /* @__PURE__ */ (0, X.jsx)("p", {
							className: "text-muted-foreground",
							children: e("drilldownLoading")
						}) : f ? /* @__PURE__ */ (0, X.jsx)("p", {
							className: "text-destructive",
							children: f
						}) : m.length === 0 ? /* @__PURE__ */ (0, X.jsx)("p", {
							className: "text-muted-foreground",
							children: e("drilldownEmpty")
						}) : /* @__PURE__ */ (0, X.jsx)("div", {
							className: "max-h-60 space-y-1 overflow-y-auto rounded-md bg-muted/40 p-2 font-mono text-[11px]",
							children: m.map((e, t) => /* @__PURE__ */ (0, X.jsxs)("div", {
								className: "break-all",
								children: [
									/* @__PURE__ */ (0, X.jsx)("span", {
										className: "text-muted-foreground",
										children: e.timestamp
									}),
									" ",
									/* @__PURE__ */ (0, X.jsx)("span", { children: e.line })
								]
							}, `${e.timestamp}-${t}`))
						}) : /* @__PURE__ */ (0, X.jsx)("p", {
							className: "text-muted-foreground",
							children: e("drilldownHint")
						})
					})]
				})]
			}),
			/* @__PURE__ */ (0, X.jsxs)("section", {
				className: "min-w-0 rounded-lg border border-border bg-card",
				children: [/* @__PURE__ */ (0, X.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-2.5",
					children: [/* @__PURE__ */ (0, X.jsx)("h2", {
						className: "text-sm font-medium",
						children: e("fingerprintsTitle")
					}), /* @__PURE__ */ (0, X.jsx)("div", {
						className: "flex flex-wrap items-center gap-1",
						children: [
							"all",
							"unexpected",
							"expired",
							"suppressed"
						].map((t) => /* @__PURE__ */ (0, X.jsx)("button", {
							type: "button",
							onClick: () => o(t),
							className: `rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${a === t ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"}`,
							children: e(t === "all" ? "filterAll" : t === "unexpected" ? "filterUnexpected" : t === "expired" ? "filterExpired" : "filterSuppressed")
						}, t))
					})]
				}), y.length === 0 ? /* @__PURE__ */ (0, X.jsx)("p", {
					className: "px-3 py-8 text-center text-xs text-muted-foreground",
					children: e("fingerprintsEmpty")
				}) : /* @__PURE__ */ (0, X.jsx)("div", {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ (0, X.jsxs)("table", {
						className: "w-full min-w-[680px] text-left text-xs",
						children: [/* @__PURE__ */ (0, X.jsx)("thead", {
							className: "border-b border-border bg-muted/40 text-muted-foreground",
							children: /* @__PURE__ */ (0, X.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, X.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colApp")
								}),
								/* @__PURE__ */ (0, X.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colStatus")
								}),
								/* @__PURE__ */ (0, X.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colCount")
								}),
								/* @__PURE__ */ (0, X.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colFingerprint")
								}),
								/* @__PURE__ */ (0, X.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colTemplate")
								}),
								/* @__PURE__ */ (0, X.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colTicket")
								}),
								/* @__PURE__ */ (0, X.jsx)("th", {
									className: "px-3 py-2 text-right font-medium",
									children: e("colActions")
								})
							] })
						}), /* @__PURE__ */ (0, X.jsx)("tbody", {
							className: "divide-y divide-border",
							children: y.map(({ bucket: t, cluster: r }) => {
								let a = t === "expired", o = `log-fp:${r.app}:${r.fingerprint}`, c = n === o, l = s?.app === r.app && s?.fingerprint === r.fingerprint ? m : void 0;
								return /* @__PURE__ */ (0, X.jsxs)("tr", {
									onClick: () => void b(r),
									className: `cursor-pointer hover:bg-muted/40 ${a ? "bg-amber-500/8" : ""}`,
									children: [
										/* @__PURE__ */ (0, X.jsx)("td", {
											className: "px-3 py-2 font-mono text-[11px]",
											children: r.app
										}),
										/* @__PURE__ */ (0, X.jsx)("td", {
											className: "px-3 py-2",
											children: /* @__PURE__ */ (0, X.jsx)("span", {
												className: `rounded-full px-2 py-0.5 text-[11px] font-medium ${t === "unexpected" ? "bg-destructive/12 text-destructive" : a ? "bg-amber-500/20 text-amber-800 dark:text-amber-200" : "bg-muted text-muted-foreground"}`,
												children: e(t === "unexpected" ? "filterUnexpected" : a ? "filterExpired" : "filterSuppressed")
											})
										}),
										/* @__PURE__ */ (0, X.jsx)("td", {
											className: "px-3 py-2 font-mono",
											children: r.count
										}),
										/* @__PURE__ */ (0, X.jsx)("td", {
											className: "px-3 py-2 font-mono text-[11px] text-muted-foreground",
											children: r.fingerprint.slice(0, 12)
										}),
										/* @__PURE__ */ (0, X.jsx)("td", {
											className: "max-w-md truncate px-3 py-2 font-mono text-[11px]",
											children: r.template || r.sample || "—"
										}),
										/* @__PURE__ */ (0, X.jsx)("td", {
											className: "px-3 py-2",
											children: r.ticket ? /* @__PURE__ */ (0, X.jsx)("span", {
												className: "font-mono text-[11px] text-muted-foreground",
												children: r.ticket
											}) : "—"
										}),
										/* @__PURE__ */ (0, X.jsx)("td", {
											className: "px-3 py-2 text-right",
											onClick: (e) => e.stopPropagation(),
											children: t === "unexpected" || a ? /* @__PURE__ */ (0, X.jsx)("div", {
												className: "flex justify-end",
												children: /* @__PURE__ */ (0, X.jsx)($, {
													label: e("actionSpinupAgent"),
													disabled: c,
													onClick: () => void i(r, t, l),
													children: /* @__PURE__ */ (0, X.jsx)(k, { className: "size-3.5" })
												})
											}) : /* @__PURE__ */ (0, X.jsx)("span", {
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
function so() {
	let e = Z(), { me: t } = (0, ro.useSession)(), { overview: n, omni: r, agents: i, loading: a, error: o, spinningUpKey: s, refresh: c, startInspect: l, startOmniSync: u, spinupForTask: d, muteTaskItem: f } = Q();
	if (a && !n) return /* @__PURE__ */ (0, X.jsx)("div", {
		className: "p-6 text-sm text-muted-foreground",
		children: e("loading")
	});
	if (o && !n) return /* @__PURE__ */ (0, X.jsxs)("div", {
		className: "flex flex-col items-start gap-3 p-6",
		children: [/* @__PURE__ */ (0, X.jsx)("p", {
			className: "text-sm text-destructive",
			children: e("errorLoad", { msg: o })
		}), /* @__PURE__ */ (0, X.jsx)("button", {
			type: "button",
			onClick: () => void c(),
			className: "rounded-md border border-input bg-background px-3 py-1.5 text-xs font-medium hover:bg-accent",
			children: e("retry")
		})]
	});
	let p = n?.pipeline, m = n?.heartbeat, h = r?.quota_usage ?? n?.omni_summary?.quota ?? {}, g = (n?.tasks ?? []).filter((e) => e.runner_status !== "done" && e.runner_status !== "archived"), _ = (i?.agents ?? []).filter((e) => e.state === "running" || e.state === "waiting"), v = n?.latest_inspection?.min_tls_days, y = !!m?.busy_op;
	return /* @__PURE__ */ (0, X.jsxs)("div", {
		className: "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 lg:p-6",
		children: [
			/* @__PURE__ */ (0, X.jsxs)("header", {
				className: "flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3",
				children: [/* @__PURE__ */ (0, X.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, X.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, X.jsx)("h1", {
							className: "text-base font-semibold tracking-tight",
							children: e("titleOverview")
						}), /* @__PURE__ */ (0, X.jsxs)("span", {
							className: "inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300",
							children: [/* @__PURE__ */ (0, X.jsx)("span", { className: "size-1.5 rounded-full bg-emerald-500" }), y ? e("statusScanning", { op: m?.busy_op ?? "" }) : e("statusAlive")]
						})]
					}), /* @__PURE__ */ (0, X.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: e("subtitleOverview")
					})]
				}), /* @__PURE__ */ (0, X.jsxs)("div", {
					className: "flex items-center gap-1.5",
					children: [
						t?.admin ? /* @__PURE__ */ (0, X.jsxs)(X.Fragment, { children: [/* @__PURE__ */ (0, X.jsx)($, {
							label: e("actionInspect"),
							disabled: y,
							onClick: () => void l(),
							children: /* @__PURE__ */ (0, X.jsx)(nr, { className: "size-4" })
						}), /* @__PURE__ */ (0, X.jsx)($, {
							label: e("actionSyncOmni"),
							onClick: () => void u(),
							children: /* @__PURE__ */ (0, X.jsx)(E, { className: "size-4" })
						})] }) : null,
						/* @__PURE__ */ (0, X.jsx)($, {
							label: e("actionRefresh"),
							onClick: () => void c(),
							children: /* @__PURE__ */ (0, X.jsx)(W, { className: "size-4" })
						}),
						/* @__PURE__ */ (0, X.jsx)(G.Link, {
							to: "/argos",
							title: e("actionOpenArgos"),
							"aria-label": e("actionOpenArgos"),
							className: "inline-flex size-8 items-center justify-center rounded-md border border-input bg-background text-foreground hover:bg-accent",
							children: /* @__PURE__ */ (0, X.jsx)(V, { className: "size-4" })
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, X.jsxs)("section", {
				className: "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, X.jsx)(co, {
						label: e("metricOpenAnomalies"),
						value: String(p?.open_tasks ?? 0)
					}),
					/* @__PURE__ */ (0, X.jsx)(co, {
						label: e("metricActiveAgents"),
						value: String(i?.active_count ?? p?.active_sessions ?? 0)
					}),
					/* @__PURE__ */ (0, X.jsx)(co, {
						label: e("metricVerified"),
						value: String(p?.auto_verified_count ?? 0)
					}),
					/* @__PURE__ */ (0, X.jsx)(co, {
						label: e("metricMinTls"),
						value: v == null ? e("metricDash") : e("metricDays", { days: v })
					})
				]
			}),
			/* @__PURE__ */ (0, X.jsxs)("section", {
				className: "min-w-0 rounded-lg border border-border bg-card",
				children: [/* @__PURE__ */ (0, X.jsxs)("div", {
					className: "flex items-center justify-between border-b border-border px-3 py-2.5",
					children: [/* @__PURE__ */ (0, X.jsxs)("h2", {
						className: "flex items-center gap-1.5 text-sm font-medium",
						children: [/* @__PURE__ */ (0, X.jsx)(k, { className: "size-4" }), e("liveAgentsStripTitle")]
					}), /* @__PURE__ */ (0, X.jsx)(G.Link, {
						to: "/mothowl/agents",
						className: "text-xs font-medium text-primary hover:underline",
						children: e("actionOpenAgentsFleet")
					})]
				}), _.length === 0 ? /* @__PURE__ */ (0, X.jsx)("p", {
					className: "px-3 py-4 text-xs text-muted-foreground",
					children: e("liveAgentsStripEmpty")
				}) : /* @__PURE__ */ (0, X.jsx)("div", {
					className: "divide-y divide-border",
					children: _.slice(0, 5).map((e) => /* @__PURE__ */ (0, X.jsxs)(G.Link, {
						to: `/mothowl/agents?session=${encodeURIComponent(e.session_id)}`,
						className: "flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs hover:bg-muted/40",
						children: [/* @__PURE__ */ (0, X.jsxs)("div", {
							className: "min-w-0 flex-1",
							children: [/* @__PURE__ */ (0, X.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, X.jsx)("span", {
									className: "font-mono text-[11px] font-medium",
									children: e.task?.ref || e.session_id.slice(0, 8)
								}), /* @__PURE__ */ (0, X.jsx)("span", {
									className: "truncate font-medium text-foreground",
									children: e.title
								})]
							}), /* @__PURE__ */ (0, X.jsx)("div", {
								className: "truncate font-mono text-[11px] text-muted-foreground",
								children: e.active_command ? `▶ ${e.active_command}` : e.current_activity || "—"
							})]
						}), /* @__PURE__ */ (0, X.jsx)(da, { state: e.state })]
					}, e.session_id))
				})]
			}),
			/* @__PURE__ */ (0, X.jsx)("section", {
				className: "rounded-lg border border-border bg-card p-3",
				children: /* @__PURE__ */ (0, X.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-2 text-xs",
					children: [/* @__PURE__ */ (0, X.jsx)("span", {
						className: "font-medium text-foreground",
						children: e("governorTitle")
					}), /* @__PURE__ */ (0, X.jsxs)("div", {
						className: "flex flex-wrap items-center gap-3 text-muted-foreground",
						children: [
							/* @__PURE__ */ (0, X.jsx)("span", { children: e("governorDaily", {
								used: h.daily_dispatched ?? 0,
								budget: h.daily_budget ?? r?.settings.daily_dispatch_budget ?? 3
							}) }),
							/* @__PURE__ */ (0, X.jsx)("span", { children: e("governorPerRepo", { cap: h.per_repo_open_pr_cap ?? r?.settings.per_repo_open_pr_cap ?? 1 }) }),
							/* @__PURE__ */ (0, X.jsx)("span", { children: e("governorCooldown", { days: h.dismiss_cooldown_days ?? r?.settings.dismiss_cooldown_days ?? 14 }) })
						]
					})]
				})
			}),
			/* @__PURE__ */ (0, X.jsxs)("section", {
				className: "min-w-0 rounded-lg border border-border bg-card",
				children: [/* @__PURE__ */ (0, X.jsxs)("div", {
					className: "flex items-center justify-between border-b border-border px-3 py-2.5",
					children: [/* @__PURE__ */ (0, X.jsx)("h2", {
						className: "text-sm font-medium",
						children: e("anomaliesTitle")
					}), /* @__PURE__ */ (0, X.jsx)("span", {
						className: "font-mono text-xs text-muted-foreground",
						children: g.length
					})]
				}), g.length === 0 ? /* @__PURE__ */ (0, X.jsx)("p", {
					className: "px-3 py-8 text-center text-xs text-muted-foreground",
					children: e("anomaliesEmpty")
				}) : /* @__PURE__ */ (0, X.jsx)("div", {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ (0, X.jsxs)("table", {
						className: "w-full min-w-[680px] text-left text-xs",
						children: [/* @__PURE__ */ (0, X.jsx)("thead", {
							className: "border-b border-border bg-muted/40 text-muted-foreground",
							children: /* @__PURE__ */ (0, X.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, X.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colTarget")
								}),
								/* @__PURE__ */ (0, X.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colIssue")
								}),
								/* @__PURE__ */ (0, X.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colLevel")
								}),
								/* @__PURE__ */ (0, X.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colHits")
								}),
								/* @__PURE__ */ (0, X.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colAgent")
								}),
								/* @__PURE__ */ (0, X.jsx)("th", {
									className: "px-3 py-2 text-right font-medium",
									children: e("colActions")
								})
							] })
						}), /* @__PURE__ */ (0, X.jsx)("tbody", {
							className: "divide-y divide-border",
							children: g.map((t) => {
								let n = s === `task:${t.id}`;
								return /* @__PURE__ */ (0, X.jsxs)("tr", {
									className: "hover:bg-muted/30",
									children: [
										/* @__PURE__ */ (0, X.jsx)("td", {
											className: "px-3 py-2 font-mono text-[11px]",
											children: t.target
										}),
										/* @__PURE__ */ (0, X.jsxs)("td", {
											className: "max-w-md px-3 py-2",
											children: [/* @__PURE__ */ (0, X.jsx)("div", {
												className: "truncate font-medium text-foreground",
												children: t.title
											}), /* @__PURE__ */ (0, X.jsx)("div", {
												className: "truncate text-[11px] text-muted-foreground",
												children: t.detail
											})]
										}),
										/* @__PURE__ */ (0, X.jsx)("td", {
											className: "px-3 py-2",
											children: /* @__PURE__ */ (0, X.jsx)(eo, { level: t.autonomy_level })
										}),
										/* @__PURE__ */ (0, X.jsx)("td", {
											className: "px-3 py-2 font-mono",
											children: t.hit_count
										}),
										/* @__PURE__ */ (0, X.jsx)("td", {
											className: "px-3 py-2",
											children: /* @__PURE__ */ (0, X.jsx)(to, {
												sessionId: t.session_id,
												refLabel: t.ref,
												state: t.session_id ? t.runner_status : null
											})
										}),
										/* @__PURE__ */ (0, X.jsx)("td", {
											className: "px-3 py-2",
											children: /* @__PURE__ */ (0, X.jsxs)("div", {
												className: "flex items-center justify-end gap-1",
												children: [t.session_id && (t.runner_status === "running" || t.runner_status === "blocked") ? /* @__PURE__ */ (0, X.jsx)(G.Link, {
													to: `/mothowl/agents?session=${encodeURIComponent(t.session_id)}`,
													title: e("actionWatchAgent"),
													"aria-label": e("actionWatchAgent"),
													className: "inline-flex size-8 items-center justify-center rounded-md border border-primary/40 bg-primary/10 text-primary hover:bg-primary/20",
													children: /* @__PURE__ */ (0, X.jsx)(k, { className: "size-3.5" })
												}) : /* @__PURE__ */ (0, X.jsx)($, {
													label: e("actionSpinupAgent"),
													disabled: n,
													onClick: () => void d(t),
													children: /* @__PURE__ */ (0, X.jsx)(tt, { className: "size-3.5" })
												}), /* @__PURE__ */ (0, X.jsx)($, {
													label: e("actionMute14d"),
													onClick: () => void f(t),
													children: /* @__PURE__ */ (0, X.jsx)(un, { className: "size-3.5" })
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
function co({ label: e, value: t }) {
	return /* @__PURE__ */ (0, X.jsxs)("div", {
		className: "min-w-0 rounded-lg border border-border bg-card px-3.5 py-3",
		children: [/* @__PURE__ */ (0, X.jsx)("div", {
			className: "truncate text-[11px] text-muted-foreground",
			children: e
		}), /* @__PURE__ */ (0, X.jsx)("div", {
			className: "mt-1 truncate font-mono text-xl font-semibold text-foreground",
			children: t
		})]
	});
}
// src/views/probes.tsx
function lo() {
	let e = Z(), { overview: t, spinningUpKey: n, refresh: r, spinupForProbe: i } = Q(), a = t?.instances ?? [], o = t?.latest_inspection?.report?.cases ?? [];
	return /* @__PURE__ */ (0, X.jsxs)("div", {
		className: "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 lg:p-6",
		children: [
			/* @__PURE__ */ (0, X.jsxs)("header", {
				className: "flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3",
				children: [/* @__PURE__ */ (0, X.jsxs)("div", { children: [/* @__PURE__ */ (0, X.jsx)("h1", {
					className: "text-base font-semibold tracking-tight",
					children: e("titleProbes")
				}), /* @__PURE__ */ (0, X.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: e("subtitleProbes")
				})] }), /* @__PURE__ */ (0, X.jsxs)("div", {
					className: "flex items-center gap-1.5",
					children: [
						/* @__PURE__ */ (0, X.jsx)(G.Link, {
							to: "/argos",
							title: e("actionOpenArgos"),
							"aria-label": e("actionOpenArgos"),
							className: "inline-flex size-8 items-center justify-center rounded-md border border-input bg-background text-foreground hover:bg-accent",
							children: /* @__PURE__ */ (0, X.jsx)(V, { className: "size-4" })
						}),
						/* @__PURE__ */ (0, X.jsx)(G.Link, {
							to: "/metrics",
							title: e("actionOpenMetrics"),
							"aria-label": e("actionOpenMetrics"),
							className: "inline-flex size-8 items-center justify-center rounded-md border border-input bg-background text-foreground hover:bg-accent",
							children: /* @__PURE__ */ (0, X.jsx)(M, { className: "size-4" })
						}),
						/* @__PURE__ */ (0, X.jsx)($, {
							label: e("actionRefresh"),
							onClick: () => void r(),
							children: /* @__PURE__ */ (0, X.jsx)(W, { className: "size-4" })
						})
					]
				})]
			}),
			a.length > 0 ? /* @__PURE__ */ (0, X.jsx)("section", {
				className: "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3",
				children: a.map((t) => /* @__PURE__ */ (0, X.jsxs)("div", {
					className: "min-w-0 rounded-lg border border-border bg-card p-3",
					children: [/* @__PURE__ */ (0, X.jsxs)("div", {
						className: "flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, X.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, X.jsx)("div", {
								className: "truncate text-sm font-medium",
								children: t.name
							}), /* @__PURE__ */ (0, X.jsx)("div", {
								className: "truncate text-[11px] text-muted-foreground",
								children: t.transport
							})]
						}), /* @__PURE__ */ (0, X.jsx)(ua, { status: t.status })]
					}), /* @__PURE__ */ (0, X.jsxs)("div", {
						className: "mt-2 flex items-center gap-3 font-mono text-[11px] text-muted-foreground",
						children: [
							/* @__PURE__ */ (0, X.jsxs)("span", { children: [
								t.pass_count,
								"/",
								t.total_count
							] }),
							/* @__PURE__ */ (0, X.jsx)("span", { children: e("metricSeconds", { sec: t.max_latency_s.toFixed(2) }) }),
							/* @__PURE__ */ (0, X.jsx)("span", { children: t.min_tls_days == null ? e("metricDash") : `TLS ${e("metricDays", { days: t.min_tls_days })}` })
						]
					})]
				}, t.id))
			}) : null,
			/* @__PURE__ */ (0, X.jsxs)("section", {
				className: "min-w-0 rounded-lg border border-border bg-card",
				children: [/* @__PURE__ */ (0, X.jsxs)("div", {
					className: "flex items-center justify-between border-b border-border px-3 py-2.5",
					children: [/* @__PURE__ */ (0, X.jsx)("h2", {
						className: "text-sm font-medium",
						children: e("probesTitle")
					}), /* @__PURE__ */ (0, X.jsx)("span", {
						className: "font-mono text-xs text-muted-foreground",
						children: o.length
					})]
				}), o.length === 0 ? /* @__PURE__ */ (0, X.jsx)("p", {
					className: "px-3 py-8 text-center text-xs text-muted-foreground",
					children: e("probesEmpty")
				}) : /* @__PURE__ */ (0, X.jsx)("div", {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ (0, X.jsxs)("table", {
						className: "w-full min-w-[680px] text-left text-xs",
						children: [/* @__PURE__ */ (0, X.jsx)("thead", {
							className: "border-b border-border bg-muted/40 text-muted-foreground",
							children: /* @__PURE__ */ (0, X.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, X.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colTarget")
								}),
								/* @__PURE__ */ (0, X.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colStatus")
								}),
								/* @__PURE__ */ (0, X.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colLatency")
								}),
								/* @__PURE__ */ (0, X.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colTls")
								}),
								/* @__PURE__ */ (0, X.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colIssue")
								}),
								/* @__PURE__ */ (0, X.jsx)("th", {
									className: "px-3 py-2 text-right font-medium",
									children: e("colActions")
								})
							] })
						}), /* @__PURE__ */ (0, X.jsx)("tbody", {
							className: "divide-y divide-border",
							children: o.map((t) => {
								let r = t.metrics?.tls_days_remaining, a = t.status === "fail" || r != null && r < 21, o = n === `probe:${t.id}`;
								return /* @__PURE__ */ (0, X.jsxs)("tr", {
									className: "hover:bg-muted/30",
									children: [
										/* @__PURE__ */ (0, X.jsx)("td", {
											className: "px-3 py-2 font-medium",
											children: t.title
										}),
										/* @__PURE__ */ (0, X.jsx)("td", {
											className: "px-3 py-2",
											children: /* @__PURE__ */ (0, X.jsx)(ua, { status: t.status })
										}),
										/* @__PURE__ */ (0, X.jsx)("td", {
											className: "px-3 py-2 font-mono",
											children: e("metricSeconds", { sec: (t.elapsed_s ?? 0).toFixed(2) })
										}),
										/* @__PURE__ */ (0, X.jsx)("td", {
											className: "px-3 py-2 font-mono",
											children: r == null ? e("metricDash") : e("metricDays", { days: r })
										}),
										/* @__PURE__ */ (0, X.jsx)("td", {
											className: "max-w-md truncate px-3 py-2 text-muted-foreground",
											children: t.error || t.summary
										}),
										/* @__PURE__ */ (0, X.jsx)("td", {
											className: "px-3 py-2 text-right",
											children: a ? /* @__PURE__ */ (0, X.jsx)("div", {
												className: "flex justify-end",
												children: /* @__PURE__ */ (0, X.jsx)($, {
													label: e("actionSpinupAgent"),
													disabled: o,
													onClick: () => void i(t),
													children: /* @__PURE__ */ (0, X.jsx)(k, { className: "size-3.5" })
												})
											}) : /* @__PURE__ */ (0, X.jsx)("span", {
												className: "text-muted-foreground",
												children: "—"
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
// src/views/repos.tsx
function uo() {
	let e = Z(), { me: t } = (0, ro.useSession)(), { omni: n, spinningUpKey: r, refresh: i, startOptimize: a, spinupForRepo: o } = Q(), [s, c] = (0, d.useState)(!1), l = (n?.repo_matrix ?? []).filter((e) => {
		if (!s) return !0;
		let t = e.policy ?? e.policy_summary, n = t?.issues ?? [], r = Object.values(t?.rules ?? {});
		return n.length > 0 || r.some((e) => e === "fail" || e === "warn") || e.health_score < 95;
	}), u = n?.canaries ?? [];
	return /* @__PURE__ */ (0, X.jsxs)("div", {
		className: "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 lg:p-6",
		children: [
			/* @__PURE__ */ (0, X.jsxs)("header", {
				className: "flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3",
				children: [/* @__PURE__ */ (0, X.jsxs)("div", { children: [/* @__PURE__ */ (0, X.jsx)("h1", {
					className: "text-base font-semibold tracking-tight",
					children: e("titleRepos")
				}), /* @__PURE__ */ (0, X.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: e("subtitleRepos")
				})] }), /* @__PURE__ */ (0, X.jsxs)("div", {
					className: "flex items-center gap-1.5",
					children: [
						/* @__PURE__ */ (0, X.jsx)("button", {
							type: "button",
							onClick: () => c((e) => !e),
							className: `rounded-md border px-2.5 py-1.5 text-xs font-medium ${s ? "border-primary bg-primary text-primary-foreground" : "border-input bg-background text-foreground hover:bg-accent"}`,
							children: e("filterDrifted")
						}),
						t?.admin ? /* @__PURE__ */ (0, X.jsx)($, {
							label: e("actionOptimize"),
							onClick: () => void a(),
							children: /* @__PURE__ */ (0, X.jsx)(st, { className: "size-4" })
						}) : null,
						/* @__PURE__ */ (0, X.jsx)($, {
							label: e("actionRefresh"),
							onClick: () => void i(),
							children: /* @__PURE__ */ (0, X.jsx)(W, { className: "size-4" })
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, X.jsx)("section", {
				className: "min-w-0 rounded-lg border border-border bg-card",
				children: /* @__PURE__ */ (0, X.jsx)("div", {
					className: "overflow-x-auto",
					children: l.length === 0 ? /* @__PURE__ */ (0, X.jsx)("p", {
						className: "px-3 py-8 text-center text-xs text-muted-foreground",
						children: e("reposEmpty")
					}) : /* @__PURE__ */ (0, X.jsxs)("table", {
						className: "w-full min-w-[680px] text-left text-xs",
						children: [/* @__PURE__ */ (0, X.jsx)("thead", {
							className: "border-b border-border bg-muted/40 text-muted-foreground",
							children: /* @__PURE__ */ (0, X.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, X.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colRepo")
								}),
								/* @__PURE__ */ (0, X.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colBranch")
								}),
								/* @__PURE__ */ (0, X.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colHealth")
								}),
								/* @__PURE__ */ (0, X.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colPolicy")
								}),
								/* @__PURE__ */ (0, X.jsx)("th", {
									className: "px-3 py-2 text-right font-medium",
									children: e("colActions")
								})
							] })
						}), /* @__PURE__ */ (0, X.jsx)("tbody", {
							className: "divide-y divide-border",
							children: l.map((t) => {
								let n = (t.policy ?? t.policy_summary)?.issues ?? [], i = r === `repo-drift:${t.repo}`;
								return /* @__PURE__ */ (0, X.jsxs)("tr", {
									className: "hover:bg-muted/30",
									children: [
										/* @__PURE__ */ (0, X.jsx)("td", {
											className: "px-3 py-2 font-mono text-[11px] font-medium",
											children: t.repo
										}),
										/* @__PURE__ */ (0, X.jsx)("td", {
											className: "px-3 py-2 font-mono text-[11px] text-muted-foreground",
											children: t.branch
										}),
										/* @__PURE__ */ (0, X.jsx)("td", {
											className: "px-3 py-2 font-mono",
											children: t.health_score
										}),
										/* @__PURE__ */ (0, X.jsx)("td", {
											className: "max-w-md truncate px-3 py-2 text-muted-foreground",
											children: n.length > 0 ? n.join(" · ") : "—"
										}),
										/* @__PURE__ */ (0, X.jsx)("td", {
											className: "px-3 py-2 text-right",
											children: /* @__PURE__ */ (0, X.jsx)($, {
												label: e("actionSpinupAgent"),
												disabled: i,
												onClick: () => void o(t.repo, t.branch, n),
												children: /* @__PURE__ */ (0, X.jsx)(k, { className: "size-3.5" })
											})
										})
									]
								}, t.repo);
							})
						})]
					})
				})
			}),
			/* @__PURE__ */ (0, X.jsxs)("section", {
				className: "min-w-0 rounded-lg border border-border bg-card",
				children: [/* @__PURE__ */ (0, X.jsx)("div", {
					className: "border-b border-border px-3 py-2.5 text-sm font-medium",
					children: e("canariesTitle")
				}), u.length === 0 ? /* @__PURE__ */ (0, X.jsx)("p", {
					className: "px-3 py-6 text-center text-xs text-muted-foreground",
					children: e("canariesEmpty")
				}) : /* @__PURE__ */ (0, X.jsx)("div", {
					className: "divide-y divide-border text-xs",
					children: u.map((e, t) => /* @__PURE__ */ (0, X.jsxs)("div", {
						className: "flex items-center justify-between gap-2 px-3 py-2",
						children: [/* @__PURE__ */ (0, X.jsxs)("div", {
							className: "min-w-0 truncate",
							children: [
								/* @__PURE__ */ (0, X.jsx)("span", {
									className: "font-mono font-medium",
									children: e.repo
								}),
								" ",
								/* @__PURE__ */ (0, X.jsx)("span", {
									className: "font-mono text-muted-foreground",
									children: e.tag_or_sha
								})
							]
						}), /* @__PURE__ */ (0, X.jsx)(ua, { status: e.status })]
					}, `${e.repo}-${e.tag_or_sha}-${t}`))
				})]
			})
		]
	});
}
// src/plugin.tsx
function es() {
	return /* @__PURE__ */ (0, X.jsxs)(G.Routes, { children: [
		/* @__PURE__ */ (0, X.jsx)(G.Route, {
			path: "/mothowl",
			element: /* @__PURE__ */ (0, X.jsx)(so, {})
		}),
		/* @__PURE__ */ (0, X.jsx)(G.Route, {
			path: "/mothowl/agents",
			element: /* @__PURE__ */ (0, X.jsx)(no, {})
		}),
		/* @__PURE__ */ (0, X.jsx)(G.Route, {
			path: "/mothowl/logs",
			element: /* @__PURE__ */ (0, X.jsx)(oo, {})
		}),
		/* @__PURE__ */ (0, X.jsx)(G.Route, {
			path: "/mothowl/probes",
			element: /* @__PURE__ */ (0, X.jsx)(lo, {})
		}),
		/* @__PURE__ */ (0, X.jsx)(G.Route, {
			path: "/mothowl/repos",
			element: /* @__PURE__ */ (0, X.jsx)(uo, {})
		}),
		/* @__PURE__ */ (0, X.jsx)(G.Route, {
			path: "/mothowl/governance",
			element: /* @__PURE__ */ (0, X.jsx)(ao, {})
		})
	] });
}
function ts() {
	let e = Z(), { pathname: t } = (0, G.useLocation)(), { setOpenMobile: n } = (0, l.useSidebar)(), { overview: r, agents: i } = Q(), a = r?.pipeline?.open_tasks ?? 0, o = i?.active_count ?? r?.pipeline?.active_sessions ?? 0, s = (r?.latest_inspection?.unexpected_clusters ?? 0) + (r?.latest_inspection?.expired_clusters ?? 0), c = r?.latest_inspection?.fail_count ?? 0, u = [
		{
			to: "/mothowl",
			label: e("navOverview"),
			icon: /* @__PURE__ */ (0, X.jsx)(it, {}),
			badge: a
		},
		{
			to: "/mothowl/agents",
			label: e("navAgents"),
			icon: /* @__PURE__ */ (0, X.jsx)(k, {}),
			badge: o
		},
		{
			to: "/mothowl/logs",
			label: e("navLogs"),
			icon: /* @__PURE__ */ (0, X.jsx)(z, {}),
			badge: s
		},
		{
			to: "/mothowl/probes",
			label: e("navProbes"),
			icon: /* @__PURE__ */ (0, X.jsx)(E, {}),
			badge: c
		},
		{
			to: "/mothowl/repos",
			label: e("navRepos"),
			icon: /* @__PURE__ */ (0, X.jsx)(se, {}),
			badge: 0
		},
		{
			to: "/mothowl/governance",
			label: e("navGovernance"),
			icon: /* @__PURE__ */ (0, X.jsx)(dt, {}),
			badge: 0
		}
	];
	return /* @__PURE__ */ (0, X.jsxs)(l.SidebarGroup, { children: [/* @__PURE__ */ (0, X.jsx)(l.SidebarGroupLabel, { children: e("navGroup") }), /* @__PURE__ */ (0, X.jsx)(l.SidebarGroupContent, { children: /* @__PURE__ */ (0, X.jsx)(l.SidebarMenu, { children: u.map((e) => /* @__PURE__ */ (0, X.jsx)(l.SidebarMenuItem, { children: /* @__PURE__ */ (0, X.jsxs)(l.SidebarMenuButton, {
		tooltip: e.label,
		isActive: t === e.to,
		render: /* @__PURE__ */ (0, X.jsx)(G.Link, {
			to: e.to,
			onClick: () => n(!1)
		}),
		children: [
			e.icon,
			/* @__PURE__ */ (0, X.jsx)("span", {
				className: "min-w-0 flex-1 truncate",
				children: e.label
			}),
			e.badge > 0 ? /* @__PURE__ */ (0, X.jsx)(l.SidebarMenuBadge, { children: e.badge }) : null
		]
	}) }, e.to)) }) })] });
}
function ns({ children: e }) {
	return /* @__PURE__ */ (0, X.jsx)(sa, { children: /* @__PURE__ */ (0, X.jsx)(la, { children: e }) });
}
export { es as Page, ns as Provider, ts as Sidebar };
