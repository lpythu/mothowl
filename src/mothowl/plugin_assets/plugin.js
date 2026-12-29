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
var O = w(D), 
// node_modules/lucide-react/dist/esm/icons/book-open.mjs
k = {
	name: "book-open",
	size: 24,
	node: [["path", {
		d: "M12 5v16",
		key: "1f6ucr"
	}], ["path", {
		d: "M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z",
		key: "1hjely"
	}]]
};
k.node;
var A = w(k), 
// node_modules/lucide-react/dist/esm/icons/calendar-clock.mjs
j = {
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
j.node;
var ee = w(j), 
// node_modules/lucide-react/dist/esm/icons/chart-column.mjs
M = {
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
M.node;
var te = w(M), 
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
L = {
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
L.node;
var ne = w(L), 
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
var re = w(R), 
// node_modules/lucide-react/dist/esm/icons/flask-conical.mjs
z = {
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
z.node;
var ie = w(z), 
// node_modules/lucide-react/dist/esm/icons/git-compare-arrows.mjs
ae = {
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
ae.node;
var oe = w(ae), 
// node_modules/lucide-react/dist/esm/icons/loader-circle.mjs
B = {
	name: "loader-circle",
	size: 24,
	node: [["path", {
		d: "M21 12a9 9 0 1 1-6.219-8.56",
		key: "13zald"
	}]],
	aliases: ["loader-2"]
};
B.node;
var se = w(B), 
// node_modules/lucide-react/dist/esm/icons/message-circle.mjs
V = {
	name: "message-circle",
	size: 24,
	node: [["path", {
		d: "M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719",
		key: "1sd12s"
	}]]
};
V.node;
var ce = w(V), 
// node_modules/lucide-react/dist/esm/icons/play.mjs
le = {
	name: "play",
	size: 24,
	node: [["path", {
		d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
		key: "10ikf1"
	}]]
};
le.node;
var ue = w(le), 
// node_modules/lucide-react/dist/esm/icons/radar.mjs
de = {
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
de.node;
var et = w(de), 
// node_modules/lucide-react/dist/esm/icons/refresh-cw.mjs
tt = {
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
tt.node;
var H = w(tt), 
// node_modules/lucide-react/dist/esm/icons/search-code.mjs
nt = {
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
nt.node;
var rt = w(nt), 
// node_modules/lucide-react/dist/esm/icons/shield-check.mjs
it = {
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
it.node;
var U = w(it), 
// node_modules/lucide-react/dist/esm/icons/shield-exclamation-point.mjs
at = {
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
at.node;
var ot = w(at), 
// node_modules/lucide-react/dist/esm/icons/shield-off.mjs
st = {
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
st.node;
var ct = w(st), 
// node_modules/lucide-react/dist/esm/icons/triangle-exclamation-point.mjs
lt = {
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
lt.node;
var ut = w(lt), 
// node_modules/lucide-react/dist/esm/icons/volume-x.mjs
dt = {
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
dt.node;
var en = w(dt), 
// node_modules/lucide-react/dist/esm/icons/zap.mjs
tn = {
	name: "zap",
	size: 24,
	node: [["path", {
		d: "M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z",
		key: "1ozidm"
	}]]
};
tn.node;
var nn = w(tn), 
// \0acahti-host/router
W = /* @__PURE__ */ t({}, 2);
import * as rn from "/_plugin-sdk/router.js";
n(W, rn);
// \0acahti-host/events
var an = /* @__PURE__ */ t({}, 2);
import * as on from "/_plugin-sdk/events.js";
n(an, on);
// \0acahti-host/sonner
var G = /* @__PURE__ */ t({}, 2);
import * as sn from "/_plugin-sdk/sonner.js";
n(G, sn);
// src/api.ts
var K = "/api/plugins/mothowl";
async function q(e, t) {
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
function cn() {
	return q(`${K}/overview`);
}
function ln() {
	return q(`${K}/playbooks`);
}
function un() {
	return q(`${K}/omni`);
}
function dn() {
	return q(`${K}/runner`);
}
function er(e) {
	return q(`${K}/runner`, {
		method: "PUT",
		body: JSON.stringify(e)
	});
}
function tr() {
	return q(`${K}/runner/test`, {
		method: "POST",
		body: JSON.stringify({})
	});
}
function nr(e) {
	return q(`${K}/schedules/${encodeURIComponent(e)}/run`, {
		method: "POST",
		body: JSON.stringify({})
	});
}
function rr() {
	return q(`${K}/agents`);
}
function ir() {
	return q(`${K}/inspect/run`, {
		method: "POST",
		body: JSON.stringify({})
	});
}
function ar() {
	return q(`${K}/optimize/run`, {
		method: "POST",
		body: JSON.stringify({})
	});
}
function or() {
	return q(`${K}/omni/sync`, {
		method: "POST",
		body: JSON.stringify({})
	});
}
function sr(e) {
	return q(`${K}/logs/drilldown`, {
		method: "POST",
		body: JSON.stringify(e)
	});
}
function cr(e) {
	return q(`${K}/anomalies/mute`, {
		method: "POST",
		body: JSON.stringify(e)
	});
}
function lr(e) {
	return q(`${K}/rpc/mothowl_guard_check`, {
		method: "POST",
		body: JSON.stringify({ action: e })
	});
}
function ur(e) {
	return q(`${K}/omni/settings`, {
		method: "PUT",
		body: JSON.stringify(e)
	});
}
// \0acahti-host/i18n
var dr = /* @__PURE__ */ t({}, 2);
import * as ei from "/_plugin-sdk/i18n.js";
n(dr, ei);
var ti = {
	navGroup: "Owl",
	navOverview: "Overview",
	navAgents: "Fleet",
	navLogs: "Log intelligence",
	navProbes: "Probes & Argos",
	navRepos: "Repo matrix",
	navPlaybooks: "Playbooks",
	navGovernance: "Governance",
	titleOverview: "Fleet watch",
	titleAgents: "Autonomous Fleet",
	titleLogs: "Log intelligence",
	titleProbes: "Probes & Argos",
	titleRepos: "Repository drift",
	titlePlaybooks: "Owl playbooks",
	titleGovernance: "Runner & guardrails",
	subtitleOverview: "Fleet health, patrol findings, and parallel Benchyard dispatch.",
	subtitleAgents: "Parallel dispatch for Acahti items, patrols, and playbooks.",
	subtitleLogs: "Push-down SQL volumes, SHA-256 fingerprints, and redacted +-2m drill-down.",
	subtitleProbes: "Live HTTP, TCP, TLS horizon, and cluster checks linked to Argos.",
	subtitleRepos: "CI/CD compliance, branch hygiene, upstream drift, and post-release canaries.",
	subtitlePlaybooks: "Packaged Owl operating design: triage, fix, verify, and domain runbooks.",
	subtitleGovernance: "Direct Benchyard MCP execution runner, patrol schedules, L0-L3 guard, and 4-valve quota governor.",
	playbooksLoading: "Loading playbooks…",
	playbooksEmpty: "No content for this playbook.",
	playbookTab_overview: "Master",
	playbookTab_probes: "Probes & on-prem VPN",
	playbookTab_logs: "Logs",
	playbookTab_pipelines: "Pipelines",
	playbookTab_items: "Items",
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
	agentStateIdle: "Turn finished",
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
	governorPerRepoUnlimited: "No per-repo PR cap",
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
	openAcahtiItemBtn: "Open {ref}",
	actionRequestAcahtiApproval: "Request Acahti approval",
	toastApprovalRequested: "Acahti approval filed.",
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
	fleetAgentModel: "Agent {agent} · Model {model}",
	governorAdaptiveTitle: "Adaptive parallel dispatch & conflict guards",
	governorAdaptiveMode: "Adaptive parallel (no hard concurrency or daily cap)",
	governorBackpressure: "Backpressure: {reason}",
	governorDailyUsed: "Dispatched today {used}",
	domainAll: "All",
	domainProbeArgos: "Probes & Argos",
	domainLogs: "Log fingerprints & volume",
	domainRepos: "Fleet policy",
	domainPipeline: "Pipelines & releases",
	followupDebounce: "Debounce (1/2)",
	followupObserveOnly: "Observe only",
	followupRepoBusy: "Waiting on repo PR",
	followupQueuedDispatch: "Queued for dispatch",
	followupL1Heal: "L1 auto-heal",
	followupAwaitingVerify: "PR open · awaiting verify",
	followupManual: "Manual review",
	labelConcurrencyMode: "Concurrency mode",
	concurrencyAdaptive: "Agent adaptive parallel (no hard cap)",
	labelItemAgent: "Item orchestrator agent",
	labelItemModel: "Item orchestrator model",
	fleetAdaptiveLabel: "Adaptive parallel",
	fleetQueued: "Queued {count}"
}, ni = {
	navGroup: "Owl",
	navOverview: "全景值守",
	navAgents: "舰队",
	navLogs: "日志指纹",
	navProbes: "探针与 Argos",
	navRepos: "仓群漂移",
	navPlaybooks: "Playbook",
	navGovernance: "Runner 与门禁",
	titleOverview: "全景值守",
	titleAgents: "自治舰队",
	titleLogs: "日志指纹",
	titleProbes: "探针与 Argos",
	titleRepos: "仓群漂移",
	titlePlaybooks: "Owl Playbook",
	titleGovernance: "Runner 与门禁",
	subtitleOverview: "查看舰队运行状态、巡检结果与 Benchyard 并行派发。",
	subtitleAgents: "并行派发 Acahti 事项、巡检任务和 Playbook。",
	subtitleLogs: "SQL 下推日志量、SHA-256 错误指纹与 ±2 分钟脱敏上下文下钻。",
	subtitleProbes: "HTTP / TCP / TLS 证书水位与集群检查，直通内置 Argos。",
	subtitleRepos: "多仓 CI/CD 合规、分支卫生、上游漂移与发布后 5 分钟金丝雀。",
	subtitlePlaybooks: "Owl 内置运维手册：分诊、修复、验证与各域 Playbook。",
	subtitleGovernance: "直连 Benchyard MCP 执行面配置、定时巡检触发、L0-L3 自治门禁与四道防风暴配额。",
	playbooksLoading: "加载 Playbook…",
	playbooksEmpty: "该 Playbook 暂无内容。",
	playbookTab_overview: "总览",
	playbookTab_probes: "探针与专线 VPN",
	playbookTab_logs: "日志指纹",
	playbookTab_pipelines: "流水线",
	playbookTab_items: "事项",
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
	agentStateIdle: "本轮已结束",
	agentStateStopped: "已停止",
	agentStateDone: "已完成",
	agentStateArchived: "已结束归档",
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
	governorPerRepoUnlimited: "无单仓 PR 上限",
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
	openAcahtiItemBtn: "打开 {ref}",
	actionRequestAcahtiApproval: "提交 Acahti 审批",
	toastApprovalRequested: "已提交 Acahti 审批。",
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
	fleetAgentModel: "Agent {agent} · 模型 {model}",
	governorAdaptiveTitle: "自适应并行编排与防冲突门禁",
	governorAdaptiveMode: "自适应并行（无并发/日配额硬顶）",
	governorBackpressure: "反压：{reason}",
	governorDailyUsed: "今日已派发 {used}",
	domainAll: "全部",
	domainProbeArgos: "探针与 Argos",
	domainLogs: "日志指纹与日志量",
	domainRepos: "仓群规范",
	domainPipeline: "流水线与发布",
	followupDebounce: "防抖确认 (1/2)",
	followupObserveOnly: "仅观测",
	followupRepoBusy: "等待同仓 PR 合并",
	followupQueuedDispatch: "排队待派发",
	followupL1Heal: "L1 自动修复",
	followupAwaitingVerify: "已提 PR · 待验证",
	followupManual: "待人工确认",
	labelConcurrencyMode: "并发模式",
	concurrencyAdaptive: "Agent 自适应并行（无硬上限）",
	labelItemAgent: "事项编排 Agent",
	labelItemModel: "事项编排模型",
	fleetAdaptiveLabel: "自适应并行",
	fleetQueued: "排队 {count}"
}, 
// \0acahti-host/jsx-runtime
J = /* @__PURE__ */ t({}, 2);
import * as ri from "/_plugin-sdk/jsx-runtime.js";
n(J, ri);
// src/i18n/index.tsx
var ii = {
	en: ti,
	zh: ni
}, ai = (0, d.createContext)((e) => ti[e] ?? e);
function oi({ children: e }) {
	let t = (0, dr.useLocale)() === "zh" ? ii.zh : ii.en, n = (0, d.useCallback)((e, n) => {
		let r = t[e] ?? ti[e] ?? e;
		if (n) for (let [e, t] of Object.entries(n)) r = r.replaceAll(`{${e}}`, String(t));
		return r;
	}, [t]);
	return /* @__PURE__ */ (0, J.jsx)(ai.Provider, {
		value: n,
		children: e
	});
}
function Y() {
	return (0, d.useContext)(ai);
}
// src/context.tsx
var si = (0, d.createContext)(null);
function ci({ children: e }) {
	let t = Y(), [n, r] = (0, d.useState)(null), [i, a] = (0, d.useState)(null), [o, s] = (0, d.useState)(null), [c, l] = (0, d.useState)(null), [u, f] = (0, d.useState)(!0), [p, m] = (0, d.useState)(""), [h, g] = (0, d.useState)(""), _ = (0, d.useCallback)(async () => {
		try {
			l(await rr()), g("");
		} catch (e) {
			g(e.message);
		}
	}, []), v = (0, d.useCallback)(async () => {
		try {
			let [e, t, n] = await Promise.all([
				cn(),
				un().catch(() => null),
				dn().catch(() => null)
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
	}, [v]), (0, an.useEvents)((e) => {
		e.type === "work.updated" ? _() : e.type === an.HUB_RESET && (_(), v());
	}), (0, d.useEffect)(() => {
		if (!n?.busy_op) return;
		let e = window.setInterval(() => {
			document.visibilityState === "visible" && v();
		}, 3e3);
		return () => window.clearInterval(e);
	}, [n?.busy_op, v]), (0, d.useEffect)(() => {
		_();
		let e = window.setInterval(() => {
			document.visibilityState === "visible" && _();
		}, 5e3);
		return () => window.clearInterval(e);
	}, [_]);
	let y = (0, d.useCallback)(async () => {
		try {
			await ir(), G.toast.success(t("toastInspectStarted")), await v();
		} catch (e) {
			G.toast.error(t("toastError", { msg: e.message }));
		}
	}, [v, t]), b = (0, d.useCallback)(async () => {
		try {
			await ar(), G.toast.success(t("toastOptimizeStarted")), await v();
		} catch (e) {
			G.toast.error(t("toastError", { msg: e.message }));
		}
	}, [v, t]), x = (0, d.useCallback)(async () => {
		try {
			await or(), G.toast.success(t("toastOmniStarted")), await v();
		} catch (e) {
			G.toast.error(t("toastError", { msg: e.message }));
		}
	}, [v, t]), S = (0, d.useCallback)(async (e) => {
		try {
			let n = i?.settings.dismiss_cooldown_days ?? 14;
			await cr({
				task_id: e.id,
				dedup_key: e.dedup_key,
				days: n
			}), G.toast.success(t("toastMuted", { days: n })), await v();
		} catch (e) {
			G.toast.error(t("toastError", { msg: e.message }));
		}
	}, [
		i?.settings.dismiss_cooldown_days,
		v,
		t
	]);
	return /* @__PURE__ */ (0, J.jsx)(si.Provider, {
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
function X() {
	let e = (0, d.useContext)(si);
	if (!e) throw Error("useMothowlData must be used inside MothowlDataProvider");
	return e;
}
// \0acahti-host/approvals
var li = /* @__PURE__ */ t({}, 2);
import * as ui from "/_plugin-sdk/approvals.js";
n(li, ui);
// \0acahti-host/items
var Z = /* @__PURE__ */ t({}, 2);
import * as di from "/_plugin-sdk/items.js";
n(Z, di);
// \0acahti-host/track
var ea = /* @__PURE__ */ t({}, 2);
import * as ta from "/_plugin-sdk/track.js";
n(ea, ta);
// src/acahti-item.ts
var na = /^I-([1-9][0-9]*)$/i;
function ra(e) {
	return typeof e.item_id == "number" && e.item_id > 0 ? e.item_id : ia(e.ref);
}
function ia(e) {
	let t = e.match(na);
	return t ? Number.parseInt(t[1], 10) : null;
}
// src/views/owl-icon.tsx
function Q(e) {
	return /* @__PURE__ */ (0, J.jsx)("svg", {
		xmlns: "http://www.w3.org/2000/svg",
		width: 24,
		height: 24,
		viewBox: "0 0 24 24",
		"aria-hidden": "true",
		...e,
		children: /* @__PURE__ */ (0, J.jsx)("text", {
			x: "12",
			y: "18.5",
			textAnchor: "middle",
			fontSize: "19",
			children: "🦉"
		})
	});
}
// src/views/badges.tsx
function aa({ status: e }) {
	let t = Y(), n = e.toLowerCase();
	return n === "pass" || n === "approved" || n === "ok" ? /* @__PURE__ */ (0, J.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300",
		children: [/* @__PURE__ */ (0, J.jsx)(P, { className: "size-3" }), t(n === "approved" ? "statusApproved" : "statusPass")]
	}) : n === "fail" || n === "rejected" || n === "error" ? /* @__PURE__ */ (0, J.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-destructive/12 px-2 py-0.5 text-[11px] font-medium text-destructive",
		children: [/* @__PURE__ */ (0, J.jsx)(ut, { className: "size-3" }), t(n === "rejected" ? "statusRejected" : "statusFail")]
	}) : n === "pending" ? /* @__PURE__ */ (0, J.jsx)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-300",
		children: t("statusPending")
	}) : n === "cancelled" ? /* @__PURE__ */ (0, J.jsx)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground",
		children: t("statusCancelled")
	}) : /* @__PURE__ */ (0, J.jsx)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground",
		children: t("statusSkip")
	});
}
function oa({ state: e }) {
	let t = Y(), n = (e || "idle").toLowerCase();
	return n === "running" || n === "working" ? /* @__PURE__ */ (0, J.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300",
		children: [/* @__PURE__ */ (0, J.jsx)(se, { className: "size-3 animate-spin" }), t("agentStateRunning")]
	}) : n === "awaiting_approval" || n === "waiting" || n === "blocked" || n === "needs_input" ? /* @__PURE__ */ (0, J.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-300",
		children: [/* @__PURE__ */ (0, J.jsx)(I, { className: "size-3" }), t("agentStateWaiting")]
	}) : n === "stopped" || n === "interrupted" || n === "failed" ? /* @__PURE__ */ (0, J.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-destructive/12 px-2 py-0.5 text-[11px] font-medium text-destructive",
		children: [/* @__PURE__ */ (0, J.jsx)(ne, { className: "size-3" }), t(n === "failed" ? "agentStateFailed" : "agentStateStopped")]
	}) : n === "archived" ? /* @__PURE__ */ (0, J.jsx)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground",
		children: t("agentStateArchived")
	}) : n === "done" || n === "completed" ? /* @__PURE__ */ (0, J.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary",
		children: [/* @__PURE__ */ (0, J.jsx)(P, { className: "size-3" }), t("agentStateDone")]
	}) : /* @__PURE__ */ (0, J.jsx)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground",
		children: t(n === "queued" ? "agentStateQueued" : "agentStateIdle")
	});
}
function sa({ level: e }) {
	let t = e.toUpperCase();
	return t === "BLOCKED" ? /* @__PURE__ */ (0, J.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-md border border-destructive/30 bg-destructive/10 px-1.5 py-0.5 font-mono text-[11px] font-medium text-destructive",
		children: [/* @__PURE__ */ (0, J.jsx)(ct, { className: "size-3" }), "BLOCKED"]
	}) : t === "L3_HUMAN_APPROVAL" ? /* @__PURE__ */ (0, J.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-md border border-amber-500/35 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[11px] font-medium text-amber-700 dark:text-amber-300",
		children: [/* @__PURE__ */ (0, J.jsx)(ot, { className: "size-3" }), "L3"]
	}) : t === "L2_GITOPS_PR" ? /* @__PURE__ */ (0, J.jsx)("span", {
		className: "inline-flex items-center gap-1 rounded-md border border-primary/30 bg-primary/10 px-1.5 py-0.5 font-mono text-[11px] font-medium text-primary",
		children: "L2"
	}) : /* @__PURE__ */ (0, J.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[11px] font-medium text-emerald-700 dark:text-emerald-300",
		children: [/* @__PURE__ */ (0, J.jsx)(U, { className: "size-3" }), t === "L1_SAFE_HEAL" ? "L1" : "L0"]
	});
}
function ca(e) {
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
function la({ url: e, refLabel: t }) {
	let n = Y(), r = ca(e);
	return r ? /* @__PURE__ */ (0, J.jsxs)("a", {
		href: r,
		target: "_blank",
		rel: "noopener noreferrer",
		"aria-label": n("agentLinkLabel", { id: t }),
		className: "inline-flex items-center gap-1 rounded-md border border-border bg-muted/50 px-1.5 py-0.5 font-mono text-[11px] font-medium text-foreground hover:border-ring hover:bg-accent",
		children: [/* @__PURE__ */ (0, J.jsx)(Q, { className: "size-3" }), /* @__PURE__ */ (0, J.jsx)("span", { children: t })]
	}) : /* @__PURE__ */ (0, J.jsx)("span", {
		className: "text-xs text-muted-foreground",
		children: n("metricDash")
	});
}
function $({ label: e, onClick: t, disabled: n, children: r }) {
	return /* @__PURE__ */ (0, J.jsx)("button", {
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
var ua = {
	item: "dispatchItem",
	patrol: "dispatchPatrol",
	playbook: "dispatchPlaybook"
}, da = {
	question: "waitingQuestion",
	permission: "waitingPermission",
	plan: "waitingPlan",
	approval: "waitingApproval",
	"": "waitingApproval"
};
function eo() {
	let e = Y(), t = (0, Z.useItemPreview)(), { agents: n, agentsError: r, refreshAgents: i } = X(), [a, o] = (0, d.useState)(null), s = (0, d.useCallback)(async (n) => {
		let r = ra(n);
		o(n.ref);
		try {
			let i = await li.workApprovals.request({
				flow_key: "owl_l3_mutation",
				item_id: r ?? void 0,
				title: `[Owl] ${n.ref} · ${n.title}`,
				summary: n.waiting_prompt || n.title,
				subject_type: "owl_dispatch",
				subject_key: n.ref,
				subject_url: "/mothowl/agents"
			});
			t(i.item.id), G.toast.success(e("toastApprovalRequested"));
		} catch (t) {
			G.toast.error(e("toastError", { msg: t.message }));
		} finally {
			o(null);
		}
	}, [t, e]);
	return /* @__PURE__ */ (0, J.jsxs)("div", {
		className: "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 lg:p-6",
		children: [
			/* @__PURE__ */ (0, J.jsxs)("header", {
				className: "flex items-center gap-3 border-b border-border pb-3",
				children: [/* @__PURE__ */ (0, J.jsx)(Q, { className: "size-7 shrink-0 text-primary" }), /* @__PURE__ */ (0, J.jsxs)("div", { children: [/* @__PURE__ */ (0, J.jsx)("h1", {
					className: "text-base font-semibold tracking-tight",
					children: e("titleAgents")
				}), /* @__PURE__ */ (0, J.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: e("subtitleAgents")
				})] })]
			}),
			n && n.needs_human_count > 0 && /* @__PURE__ */ (0, J.jsxs)("section", {
				"aria-labelledby": "fleet-attention",
				className: "rounded-lg border border-amber-500/50 bg-amber-500/10",
				children: [/* @__PURE__ */ (0, J.jsxs)("h2", {
					id: "fleet-attention",
					className: "flex items-center gap-2 border-b border-amber-500/25 px-4 py-3 text-sm font-semibold text-amber-900 dark:text-amber-200",
					children: [
						/* @__PURE__ */ (0, J.jsx)(ce, { className: "size-4" }),
						e("fleetAttention"),
						/* @__PURE__ */ (0, J.jsx)("span", {
							className: "rounded-full bg-amber-400/35 px-2 py-0.5 text-xs",
							children: n.needs_human_count
						})
					]
				}), /* @__PURE__ */ (0, J.jsx)("ul", {
					className: "m-0 list-none divide-y divide-amber-500/25 p-0",
					children: n.attention_items.map((n) => {
						let r = ca(n.session_url), i = ra(n), o = n.waiting_kind === "approval" || n.waiting_kind === "permission";
						return /* @__PURE__ */ (0, J.jsxs)("li", {
							className: "flex flex-col items-start gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between",
							children: [/* @__PURE__ */ (0, J.jsxs)("div", {
								className: "min-w-0 w-full",
								children: [
									/* @__PURE__ */ (0, J.jsxs)("div", {
										className: "flex flex-wrap items-center gap-2 text-xs font-medium text-amber-900 dark:text-amber-200",
										children: [i == null ? /* @__PURE__ */ (0, J.jsx)("span", { children: n.ref }) : /* @__PURE__ */ (0, J.jsx)(no, {
											itemId: i,
											openItem: t,
											label: e("openAcahtiItemBtn", { ref: (0, Z.itemRef)(i) })
										}), /* @__PURE__ */ (0, J.jsxs)("span", { children: ["· ", e(da[n.waiting_kind])] })]
									}),
									/* @__PURE__ */ (0, J.jsx)("p", {
										className: "mt-1 break-words text-sm font-medium",
										children: n.title
									}),
									/* @__PURE__ */ (0, J.jsx)("p", {
										className: "mt-1 whitespace-pre-wrap break-words text-sm text-muted-foreground",
										children: n.waiting_prompt
									}),
									i == null ? null : /* @__PURE__ */ (0, J.jsx)(ea.TrackSummary, {
										id: String(i),
										className: "mt-1.5"
									})
								]
							}), /* @__PURE__ */ (0, J.jsxs)("div", {
								className: "flex shrink-0 flex-wrap items-center gap-2",
								children: [o ? /* @__PURE__ */ (0, J.jsxs)("button", {
									type: "button",
									disabled: a === n.ref,
									onClick: () => void s(n),
									className: "inline-flex items-center gap-1.5 rounded-md border border-amber-600/40 bg-background px-3 py-2 text-xs font-semibold text-amber-950 hover:bg-amber-100 disabled:opacity-50 dark:text-amber-100 dark:hover:bg-amber-900/40",
									children: [/* @__PURE__ */ (0, J.jsx)(U, {
										className: "size-3.5",
										"aria-hidden": "true"
									}), e("actionRequestAcahtiApproval")]
								}) : null, r ? /* @__PURE__ */ (0, J.jsxs)("a", {
									href: r,
									target: "_blank",
									rel: "noopener noreferrer",
									className: "inline-flex shrink-0 items-center gap-1.5 rounded-md bg-amber-300 px-3 py-2 text-xs font-semibold text-amber-950 hover:bg-amber-200",
									children: [
										e("fleetOpenAttention"),
										" ",
										/* @__PURE__ */ (0, J.jsx)(O, {
											className: "size-3.5",
											"aria-hidden": "true"
										})
									]
								}) : null]
							})]
						}, n.ref);
					})
				})]
			}),
			r && /* @__PURE__ */ (0, J.jsxs)("div", {
				role: "status",
				className: "flex flex-wrap items-center justify-between gap-2 rounded-md border border-destructive/30 p-3 text-xs text-destructive",
				children: [/* @__PURE__ */ (0, J.jsx)("span", { children: e("errorLoad", { msg: r }) }), /* @__PURE__ */ (0, J.jsx)("button", {
					type: "button",
					onClick: () => void i(),
					className: "font-medium underline",
					children: e("retry")
				})]
			}),
			!n && !r && /* @__PURE__ */ (0, J.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: e("loading")
			}),
			n && /* @__PURE__ */ (0, J.jsxs)(J.Fragment, { children: [
				/* @__PURE__ */ (0, J.jsxs)("div", {
					className: "grid grid-cols-2 gap-2 lg:grid-cols-4",
					children: [
						/* @__PURE__ */ (0, J.jsx)(ro, {
							label: e("fleetRunning"),
							value: String(n.running_count)
						}),
						/* @__PURE__ */ (0, J.jsx)(ro, {
							label: e("fleetAttention"),
							value: String(n.needs_human_count)
						}),
						/* @__PURE__ */ (0, J.jsx)(ro, {
							label: e("fleetItemLane"),
							value: `${n.items_running}${n.queued_count ? ` · ${e("fleetQueued", { count: n.queued_count })}` : ""}`,
							hint: e("fleetAdaptiveLabel")
						}),
						/* @__PURE__ */ (0, J.jsx)(ro, {
							label: e("fleetOpsLane"),
							value: `${n.ops_running}`,
							hint: e("fleetAdaptiveLabel")
						})
					]
				}),
				n.configured && n.needs_human_count === 0 && /* @__PURE__ */ (0, J.jsx)("p", {
					className: "rounded-md border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-900 dark:text-emerald-200",
					children: e("fleetNoAction")
				}),
				!n.configured && /* @__PURE__ */ (0, J.jsxs)("p", {
					className: "rounded-md border border-border px-3 py-2 text-sm text-muted-foreground",
					children: [
						e("fleetUnconfigured"),
						" ",
						/* @__PURE__ */ (0, J.jsx)(W.Link, {
							to: "/mothowl/governance",
							className: "font-medium text-primary underline",
							children: e("navGovernance")
						})
					]
				}),
				/* @__PURE__ */ (0, J.jsxs)("section", {
					className: "rounded-lg border border-border bg-card",
					"aria-labelledby": "fleet-dispatches",
					children: [/* @__PURE__ */ (0, J.jsx)("h2", {
						id: "fleet-dispatches",
						className: "border-b border-border px-4 py-3 text-sm font-medium",
						children: e("fleetDispatches")
					}), n.dispatches.length === 0 ? /* @__PURE__ */ (0, J.jsx)("p", {
						className: "px-4 py-6 text-sm text-muted-foreground",
						children: e("fleetEmpty")
					}) : /* @__PURE__ */ (0, J.jsx)("ul", {
						className: "m-0 list-none divide-y divide-border p-0",
						children: n.dispatches.map((n) => /* @__PURE__ */ (0, J.jsx)(to, {
							dispatch: n,
							openItem: t,
							t: e
						}, n.id))
					})]
				})
			] })
		]
	});
}
function to({ dispatch: e, openItem: t, t: n }) {
	let r = ca(e.session_url), i = ra(e);
	return /* @__PURE__ */ (0, J.jsx)("li", { children: /* @__PURE__ */ (0, J.jsxs)("div", {
		className: "flex items-start justify-between gap-2 px-4 py-3 sm:items-center hover:bg-accent/50",
		children: [/* @__PURE__ */ (0, J.jsxs)("div", {
			className: "min-w-0",
			children: [
				/* @__PURE__ */ (0, J.jsx)("div", {
					className: "break-words text-sm font-medium",
					children: e.title
				}),
				/* @__PURE__ */ (0, J.jsxs)("div", {
					className: "mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 break-words text-xs text-muted-foreground",
					children: [
						i == null ? /* @__PURE__ */ (0, J.jsx)("span", { children: e.ref }) : /* @__PURE__ */ (0, J.jsx)(no, {
							itemId: i,
							openItem: t,
							label: n("openAcahtiItemBtn", { ref: (0, Z.itemRef)(i) })
						}),
						/* @__PURE__ */ (0, J.jsxs)("span", { children: [
							"· ",
							n(ua[e.source_kind]),
							" · ",
							e.target
						] }),
						e.agent || e.model ? /* @__PURE__ */ (0, J.jsxs)("span", { children: [" · ", n("fleetAgentModel", {
							agent: e.agent || "—",
							model: e.model || "—"
						})] }) : null
					]
				}),
				i == null ? null : /* @__PURE__ */ (0, J.jsx)(ea.TrackSummary, {
					id: String(i),
					className: "mt-1.5"
				}),
				e.last_error ? /* @__PURE__ */ (0, J.jsx)("p", {
					className: "mt-1 break-words text-xs text-destructive",
					children: e.last_error
				}) : null
			]
		}), /* @__PURE__ */ (0, J.jsxs)("div", {
			className: "flex shrink-0 items-center gap-2",
			children: [/* @__PURE__ */ (0, J.jsx)(oa, { state: e.state }), r ? /* @__PURE__ */ (0, J.jsx)("a", {
				href: r,
				target: "_blank",
				rel: "noopener noreferrer",
				"aria-label": n("fleetOpenAttention"),
				className: "inline-flex size-8 items-center justify-center rounded-md border border-input hover:bg-accent",
				children: /* @__PURE__ */ (0, J.jsx)(O, {
					className: "size-4 text-muted-foreground",
					"aria-hidden": "true"
				})
			}) : null]
		})]
	}) });
}
function no({ itemId: e, openItem: t, label: n }) {
	return /* @__PURE__ */ (0, J.jsx)("button", {
		type: "button",
		"aria-label": n,
		onClick: (n) => {
			n.preventDefault(), n.stopPropagation(), t(e);
		},
		className: "inline-flex items-center rounded-md border border-primary/35 bg-primary/10 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-primary hover:bg-primary/20",
		children: (0, Z.itemRef)(e)
	});
}
function ro({ label: e, value: t, hint: n }) {
	return /* @__PURE__ */ (0, J.jsxs)("div", {
		className: "min-w-0 rounded-lg border border-border bg-card px-3 py-2.5",
		children: [
			/* @__PURE__ */ (0, J.jsx)("div", {
				className: "text-xs text-muted-foreground",
				children: e
			}),
			/* @__PURE__ */ (0, J.jsx)("div", {
				className: "mt-1 font-mono text-xl font-semibold",
				children: t
			}),
			n ? /* @__PURE__ */ (0, J.jsx)("div", {
				className: "mt-0.5 text-[10px] text-muted-foreground",
				children: n
			}) : null
		]
	});
}
// \0acahti-host/session
var io = /* @__PURE__ */ t({}, 2);
import * as ao from "/_plugin-sdk/session.js";
n(io, ao);
// src/views/governance.tsx
function oo() {
	let e = Y(), { me: t } = (0, io.useSession)(), { overview: n, omni: r, runner: i, refresh: a } = X(), [o, s] = (0, d.useState)("prod_deploy"), [c, l] = (0, d.useState)(null), [u, f] = (0, d.useState)(i?.enabled ?? !0), [p, m] = (0, d.useState)(i?.benchyard_url ?? ""), [h, g] = (0, d.useState)(i?.workspace ?? ""), [_, v] = (0, d.useState)(i?.folder ?? "mothowl"), [y, b] = (0, d.useState)(i?.agent ?? ""), [x, S] = (0, d.useState)(i?.model ?? ""), [C, w] = (0, d.useState)(i?.effort ?? ""), [T, E] = (0, d.useState)(i?.project_root ?? "/workspace/project"), [D, O] = (0, d.useState)(i?.item_agent ?? ""), [k, A] = (0, d.useState)(i?.item_model ?? ""), [j, M] = (0, d.useState)(""), [te, N] = (0, d.useState)(!1), [P, F] = (0, d.useState)(!1), [I, L] = (0, d.useState)(null), [ne, R] = (0, d.useState)(""), [re, z] = (0, d.useState)(r?.settings.per_repo_open_pr_cap ?? 0), [ie, ae] = (0, d.useState)(r?.settings.dismiss_cooldown_days ?? 14), [oe, B] = (0, d.useState)(r?.settings.auto_heal_l1 ?? !0), [se, V] = (0, d.useState)(r?.settings.auto_dispatch_l2 ?? !1);
	(0, d.useEffect)(() => {
		i && (f(i.enabled), m(i.benchyard_url), g(i.workspace), v(i.folder || "mothowl"), b(i.agent || ""), S(i.model || ""), w(i.effort || ""), E(i.project_root || "/workspace/project"), O(i.item_agent || ""), A(i.item_model || ""));
	}, [i]), (0, d.useEffect)(() => {
		r?.settings && (z(r.settings.per_repo_open_pr_cap), ae(r.settings.dismiss_cooldown_days), B(r.settings.auto_heal_l1), V(r.settings.auto_dispatch_l2));
	}, [r?.settings]);
	async function ce(t) {
		t.preventDefault();
		try {
			let e = await lr(o.trim());
			l(e);
		} catch (t) {
			G.toast.error(e("toastError", { msg: t.message }));
		}
	}
	async function le(t) {
		t.preventDefault();
		try {
			await er({
				enabled: u,
				benchyard_url: p.trim(),
				workspace: h.trim(),
				folder: _.trim() || "mothowl",
				agent: y.trim(),
				model: x.trim(),
				effort: C.trim(),
				project_root: T.trim() || "/workspace/project",
				item_agent: D.trim(),
				item_model: k.trim(),
				...j.trim() ? { token: j.trim() } : {},
				...te ? { clear_token: !0 } : {}
			}), M(""), N(!1), L(null), G.toast.success(e("toastRunnerSaved")), await a();
		} catch (t) {
			G.toast.error(e("toastError", { msg: t.message }));
		}
	}
	async function de() {
		F(!0), L(null);
		try {
			let t = await tr();
			t.status === "ok" ? L({
				ok: !0,
				text: e("runnerTestOk", {
					ws: t.workspace_name || t.workspace_id || h || "ok",
					state: t.online ? e("runnerOnline") : t.phase || "ok"
				})
			}) : L({
				ok: !1,
				text: t.error || t.status
			});
		} catch (e) {
			L({
				ok: !1,
				text: e.message
			});
		} finally {
			F(!1);
		}
	}
	async function et(t) {
		R(t);
		try {
			await nr(t), G.toast.success(e("toastScheduleTriggered", { id: t })), await a();
		} catch (t) {
			G.toast.error(e("toastError", { msg: t.message }));
		} finally {
			R("");
		}
	}
	async function tt(t) {
		t.preventDefault();
		try {
			await ur({
				per_repo_open_pr_cap: Number(re),
				dismiss_cooldown_days: Number(ie),
				auto_heal_l1: oe,
				auto_dispatch_l2: se
			}), G.toast.success(e("toastSettingsSaved")), await a();
		} catch (t) {
			G.toast.error(e("toastError", { msg: t.message }));
		}
	}
	let H = n?.schedules ?? [];
	return /* @__PURE__ */ (0, J.jsxs)("div", {
		className: "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 lg:p-6",
		children: [
			/* @__PURE__ */ (0, J.jsx)("header", {
				className: "flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3",
				children: /* @__PURE__ */ (0, J.jsxs)("div", { children: [/* @__PURE__ */ (0, J.jsx)("h1", {
					className: "text-base font-semibold tracking-tight",
					children: e("titleGovernance")
				}), /* @__PURE__ */ (0, J.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: e("subtitleGovernance")
				})] })
			}),
			/* @__PURE__ */ (0, J.jsxs)("section", {
				className: "rounded-lg border border-border bg-card p-4",
				children: [
					/* @__PURE__ */ (0, J.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, J.jsxs)("h2", {
							className: "flex items-center gap-1.5 text-sm font-medium",
							children: [/* @__PURE__ */ (0, J.jsx)(Q, { className: "size-4" }), e("runnerTitle")]
						}), /* @__PURE__ */ (0, J.jsx)(aa, { status: i?.active_backend === "benchyard_mcp" ? "ok" : "pending" })]
					}),
					/* @__PURE__ */ (0, J.jsx)("p", {
						className: "mt-1 text-xs text-muted-foreground",
						children: e("runnerHint")
					}),
					t?.admin ? /* @__PURE__ */ (0, J.jsxs)("form", {
						onSubmit: (e) => void le(e),
						className: "mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3",
						children: [
							/* @__PURE__ */ (0, J.jsxs)("label", {
								className: "flex items-center gap-2 text-xs sm:col-span-2 lg:col-span-3",
								children: [/* @__PURE__ */ (0, J.jsx)("input", {
									type: "checkbox",
									checked: u,
									onChange: (e) => f(e.target.checked)
								}), /* @__PURE__ */ (0, J.jsx)("span", { children: e("labelRunnerEnabled") })]
							}),
							/* @__PURE__ */ (0, J.jsxs)("label", {
								className: "flex flex-col gap-1 text-xs sm:col-span-2",
								children: [/* @__PURE__ */ (0, J.jsx)("span", {
									className: "text-muted-foreground",
									children: e("labelBenchyardUrl")
								}), /* @__PURE__ */ (0, J.jsx)("input", {
									type: "url",
									value: p,
									onChange: (e) => m(e.target.value),
									placeholder: "https://benchyard.example.com",
									className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
								})]
							}),
							/* @__PURE__ */ (0, J.jsxs)("label", {
								className: "flex flex-col gap-1 text-xs",
								children: [/* @__PURE__ */ (0, J.jsx)("span", {
									className: "text-muted-foreground",
									children: e("labelRunnerWorkspace")
								}), /* @__PURE__ */ (0, J.jsx)("input", {
									type: "text",
									value: h,
									onChange: (e) => g(e.target.value),
									placeholder: "ops-runner",
									className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
								})]
							}),
							/* @__PURE__ */ (0, J.jsxs)("label", {
								className: "flex flex-col gap-1 text-xs",
								children: [/* @__PURE__ */ (0, J.jsxs)("span", {
									className: "text-muted-foreground",
									children: [
										e("labelRunnerToken"),
										" (",
										i?.has_token ? e("runnerTokenSet") : e("runnerTokenMissing"),
										")"
									]
								}), /* @__PURE__ */ (0, J.jsx)("input", {
									type: "password",
									autoComplete: "new-password",
									value: j,
									onChange: (e) => M(e.target.value),
									placeholder: i?.has_token ? e("placeholderTokenKeep") : e("placeholderTokenNew"),
									className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
								})]
							}),
							/* @__PURE__ */ (0, J.jsxs)("label", {
								className: "flex flex-col gap-1 text-xs",
								children: [/* @__PURE__ */ (0, J.jsx)("span", {
									className: "text-muted-foreground",
									children: e("labelRunnerFolder")
								}), /* @__PURE__ */ (0, J.jsx)("input", {
									type: "text",
									value: _,
									onChange: (e) => v(e.target.value),
									placeholder: "mothowl",
									className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
								})]
							}),
							/* @__PURE__ */ (0, J.jsxs)("label", {
								className: "flex flex-col gap-1 text-xs",
								children: [/* @__PURE__ */ (0, J.jsx)("span", {
									className: "text-muted-foreground",
									children: e("labelRunnerProjectRoot")
								}), /* @__PURE__ */ (0, J.jsx)("input", {
									type: "text",
									value: T,
									onChange: (e) => E(e.target.value),
									placeholder: "/workspace/project",
									className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
								})]
							}),
							/* @__PURE__ */ (0, J.jsxs)("label", {
								className: "flex flex-col gap-1 text-xs",
								children: [/* @__PURE__ */ (0, J.jsx)("span", {
									className: "text-muted-foreground",
									children: e("labelRunnerAgent")
								}), /* @__PURE__ */ (0, J.jsx)("input", {
									type: "text",
									value: y,
									onChange: (e) => b(e.target.value),
									placeholder: "codex",
									className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
								})]
							}),
							/* @__PURE__ */ (0, J.jsxs)("label", {
								className: "flex flex-col gap-1 text-xs",
								children: [/* @__PURE__ */ (0, J.jsx)("span", {
									className: "text-muted-foreground",
									children: e("labelRunnerModel")
								}), /* @__PURE__ */ (0, J.jsx)("input", {
									type: "text",
									value: x,
									onChange: (e) => S(e.target.value),
									placeholder: "default",
									className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
								})]
							}),
							/* @__PURE__ */ (0, J.jsxs)("label", {
								className: "flex flex-col gap-1 text-xs",
								children: [/* @__PURE__ */ (0, J.jsx)("span", {
									className: "text-muted-foreground",
									children: e("labelRunnerEffort")
								}), /* @__PURE__ */ (0, J.jsx)("input", {
									type: "text",
									value: C,
									onChange: (e) => w(e.target.value),
									placeholder: "high",
									className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
								})]
							}),
							/* @__PURE__ */ (0, J.jsxs)("label", {
								className: "flex flex-col gap-1 text-xs sm:col-span-2 lg:col-span-3",
								children: [/* @__PURE__ */ (0, J.jsx)("span", {
									className: "text-muted-foreground",
									children: e("labelConcurrencyMode")
								}), /* @__PURE__ */ (0, J.jsx)("span", {
									className: "rounded-md border border-border bg-muted/30 px-2.5 py-1.5 text-xs",
									children: e("concurrencyAdaptive")
								})]
							}),
							/* @__PURE__ */ (0, J.jsxs)("label", {
								className: "flex flex-col gap-1 text-xs",
								children: [/* @__PURE__ */ (0, J.jsx)("span", {
									className: "text-muted-foreground",
									children: e("labelItemAgent")
								}), /* @__PURE__ */ (0, J.jsx)("input", {
									type: "text",
									value: D,
									onChange: (e) => O(e.target.value),
									placeholder: "antigravity",
									className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
								})]
							}),
							/* @__PURE__ */ (0, J.jsxs)("label", {
								className: "flex flex-col gap-1 text-xs",
								children: [/* @__PURE__ */ (0, J.jsx)("span", {
									className: "text-muted-foreground",
									children: e("labelItemModel")
								}), /* @__PURE__ */ (0, J.jsx)("input", {
									type: "text",
									value: k,
									onChange: (e) => A(e.target.value),
									placeholder: "gemini-pro-orchestrator",
									className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
								})]
							}),
							i?.has_token ? /* @__PURE__ */ (0, J.jsxs)("label", {
								className: "flex items-center gap-2 self-end pb-1.5 text-xs",
								children: [/* @__PURE__ */ (0, J.jsx)("input", {
									type: "checkbox",
									checked: te,
									onChange: (e) => N(e.target.checked)
								}), /* @__PURE__ */ (0, J.jsx)("span", { children: e("labelClearToken") })]
							}) : /* @__PURE__ */ (0, J.jsx)("div", {}),
							/* @__PURE__ */ (0, J.jsxs)("div", {
								className: "flex flex-wrap items-center justify-end gap-2 sm:col-span-2 lg:col-span-3",
								children: [/* @__PURE__ */ (0, J.jsx)("button", {
									type: "button",
									disabled: P,
									onClick: () => void de(),
									className: "rounded-md border border-input bg-background px-3 py-1.5 text-xs font-medium hover:bg-accent disabled:opacity-50",
									children: e(P ? "actionTestingRunner" : "actionTestRunner")
								}), /* @__PURE__ */ (0, J.jsx)("button", {
									type: "submit",
									className: "rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90",
									children: e("actionSaveRunner")
								})]
							}),
							I ? /* @__PURE__ */ (0, J.jsx)("div", {
								className: `rounded-md px-3 py-2 text-xs sm:col-span-2 lg:col-span-3 ${I.ok ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "border border-destructive/30 bg-destructive/10 text-destructive"}`,
								children: I.text
							}) : null
						]
					}) : /* @__PURE__ */ (0, J.jsxs)("div", {
						className: "mt-3 grid grid-cols-1 gap-2 rounded-md border border-border bg-muted/30 p-3 text-xs sm:grid-cols-3",
						children: [
							/* @__PURE__ */ (0, J.jsxs)("div", { children: [/* @__PURE__ */ (0, J.jsxs)("span", {
								className: "text-muted-foreground",
								children: [e("labelBenchyardUrl"), ": "]
							}), /* @__PURE__ */ (0, J.jsx)("span", {
								className: "font-mono",
								children: i?.benchyard_url || "—"
							})] }),
							/* @__PURE__ */ (0, J.jsxs)("div", { children: [/* @__PURE__ */ (0, J.jsxs)("span", {
								className: "text-muted-foreground",
								children: [e("labelRunnerWorkspace"), ": "]
							}), /* @__PURE__ */ (0, J.jsx)("span", {
								className: "font-mono",
								children: i?.workspace || "—"
							})] }),
							/* @__PURE__ */ (0, J.jsxs)("div", { children: [/* @__PURE__ */ (0, J.jsxs)("span", {
								className: "text-muted-foreground",
								children: [e("labelRunnerFolder"), ": "]
							}), /* @__PURE__ */ (0, J.jsx)("span", {
								className: "font-mono",
								children: i?.folder || "mothowl"
							})] }),
							/* @__PURE__ */ (0, J.jsxs)("div", { children: [/* @__PURE__ */ (0, J.jsxs)("span", {
								className: "text-muted-foreground",
								children: [e("labelRunnerToken"), ": "]
							}), /* @__PURE__ */ (0, J.jsx)("span", {
								className: "font-mono",
								children: i?.has_token ? e("runnerTokenSet") : e("runnerTokenMissing")
							})] }),
							/* @__PURE__ */ (0, J.jsxs)("div", { children: [/* @__PURE__ */ (0, J.jsxs)("span", {
								className: "text-muted-foreground",
								children: [e("labelRunnerProjectRoot"), ": "]
							}), /* @__PURE__ */ (0, J.jsx)("span", {
								className: "font-mono",
								children: i?.project_root || "/workspace/project"
							})] }),
							/* @__PURE__ */ (0, J.jsxs)("div", {
								className: "sm:col-span-2",
								children: [/* @__PURE__ */ (0, J.jsxs)("span", {
									className: "text-muted-foreground",
									children: [e("labelConcurrencyMode"), ": "]
								}), /* @__PURE__ */ (0, J.jsx)("span", { children: e("concurrencyAdaptive") })]
							}),
							/* @__PURE__ */ (0, J.jsxs)("div", { children: [/* @__PURE__ */ (0, J.jsxs)("span", {
								className: "text-muted-foreground",
								children: [e("labelItemAgent"), ": "]
							}), /* @__PURE__ */ (0, J.jsx)("span", {
								className: "font-mono",
								children: i?.item_agent || "antigravity"
							})] }),
							/* @__PURE__ */ (0, J.jsxs)("div", { children: [/* @__PURE__ */ (0, J.jsxs)("span", {
								className: "text-muted-foreground",
								children: [e("labelItemModel"), ": "]
							}), /* @__PURE__ */ (0, J.jsx)("span", {
								className: "font-mono",
								children: i?.item_model || "gemini-pro-orchestrator"
							})] })
						]
					})
				]
			}),
			/* @__PURE__ */ (0, J.jsxs)("div", {
				className: "grid grid-cols-1 gap-4 lg:grid-cols-2",
				children: [/* @__PURE__ */ (0, J.jsxs)("section", {
					className: "rounded-lg border border-border bg-card p-4",
					children: [
						/* @__PURE__ */ (0, J.jsxs)("h2", {
							className: "flex items-center gap-1.5 text-sm font-medium",
							children: [/* @__PURE__ */ (0, J.jsx)(ee, { className: "size-4" }), e("schedulesTitle")]
						}),
						n?.schedule_error ? /* @__PURE__ */ (0, J.jsx)("p", {
							className: "mt-2 text-xs text-destructive",
							children: n.schedule_error
						}) : null,
						H.length === 0 ? /* @__PURE__ */ (0, J.jsx)("p", {
							className: "mt-3 text-xs text-muted-foreground",
							children: e("schedulesEmpty")
						}) : /* @__PURE__ */ (0, J.jsx)("div", {
							className: "mt-3 divide-y divide-border rounded-md border border-border text-xs",
							children: H.map((n) => /* @__PURE__ */ (0, J.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-2 px-3 py-2",
								children: [/* @__PURE__ */ (0, J.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, J.jsx)("div", {
										className: "truncate font-medium",
										children: n.name || n.title || n.id
									}), /* @__PURE__ */ (0, J.jsx)("div", {
										className: "font-mono text-[11px] text-muted-foreground",
										children: n.cron || n.schedule || n.id
									})]
								}), t?.admin ? /* @__PURE__ */ (0, J.jsxs)("button", {
									type: "button",
									disabled: ne === n.id,
									onClick: () => void et(n.id),
									className: "inline-flex items-center gap-1 rounded-md border border-input bg-background px-2.5 py-1 text-[11px] font-medium hover:bg-accent disabled:opacity-50",
									children: [/* @__PURE__ */ (0, J.jsx)(ue, { className: "size-3" }), e("actionRunSchedule")]
								}) : null]
							}, n.id))
						})
					]
				}), /* @__PURE__ */ (0, J.jsxs)("section", {
					className: "rounded-lg border border-border bg-card p-4",
					children: [
						/* @__PURE__ */ (0, J.jsxs)("h2", {
							className: "flex items-center gap-1.5 text-sm font-medium",
							children: [/* @__PURE__ */ (0, J.jsx)(U, { className: "size-4" }), e("guardTitle")]
						}),
						/* @__PURE__ */ (0, J.jsxs)("form", {
							onSubmit: (e) => void ce(e),
							className: "mt-3 flex gap-2",
							children: [/* @__PURE__ */ (0, J.jsx)("input", {
								type: "text",
								value: o,
								onChange: (e) => s(e.target.value),
								placeholder: e("guardPlaceholder"),
								className: "min-w-0 flex-1 rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
							}), /* @__PURE__ */ (0, J.jsx)("button", {
								type: "submit",
								className: "rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90",
								children: e("actionCheckGuard")
							})]
						}),
						c ? /* @__PURE__ */ (0, J.jsxs)("div", {
							className: "mt-3 space-y-1.5 rounded-md border border-border bg-muted/40 p-3 text-xs",
							children: [/* @__PURE__ */ (0, J.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2",
								children: [
									/* @__PURE__ */ (0, J.jsx)(sa, { level: c.level }),
									/* @__PURE__ */ (0, J.jsx)("span", {
										className: "font-mono",
										children: c.action
									}),
									/* @__PURE__ */ (0, J.jsx)("span", {
										className: "text-muted-foreground",
										children: c.level === "BLOCKED" ? e("guardDenied") : c.requires_approval ? e("guardApprovalReq") : e("guardUnattended")
									})
								]
							}), /* @__PURE__ */ (0, J.jsx)("p", {
								className: "text-muted-foreground",
								children: c.reason
							})]
						}) : null
					]
				})]
			}),
			/* @__PURE__ */ (0, J.jsxs)("section", {
				className: "rounded-lg border border-border bg-card p-4",
				children: [/* @__PURE__ */ (0, J.jsx)("h2", {
					className: "text-sm font-medium",
					children: e("settingsTitle")
				}), t?.admin ? /* @__PURE__ */ (0, J.jsxs)("form", {
					onSubmit: (e) => void tt(e),
					className: "mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3",
					children: [
						/* @__PURE__ */ (0, J.jsxs)("div", {
							className: "flex flex-col gap-1 text-xs sm:col-span-3",
							children: [/* @__PURE__ */ (0, J.jsx)("span", {
								className: "text-muted-foreground",
								children: e("labelConcurrencyMode")
							}), /* @__PURE__ */ (0, J.jsx)("span", {
								className: "rounded-md border border-border bg-muted/30 px-2.5 py-1.5",
								children: e("concurrencyAdaptive")
							})]
						}),
						/* @__PURE__ */ (0, J.jsxs)("label", {
							className: "flex flex-col gap-1 text-xs",
							children: [/* @__PURE__ */ (0, J.jsx)("span", {
								className: "text-muted-foreground",
								children: e("labelPerRepoCap")
							}), /* @__PURE__ */ (0, J.jsx)("input", {
								type: "number",
								min: 0,
								max: 50,
								value: re,
								onChange: (e) => z(Number(e.target.value)),
								className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
							})]
						}),
						/* @__PURE__ */ (0, J.jsxs)("label", {
							className: "flex flex-col gap-1 text-xs",
							children: [/* @__PURE__ */ (0, J.jsx)("span", {
								className: "text-muted-foreground",
								children: e("labelCooldownDays")
							}), /* @__PURE__ */ (0, J.jsx)("input", {
								type: "number",
								min: 1,
								max: 90,
								value: ie,
								onChange: (e) => ae(Number(e.target.value)),
								className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
							})]
						}),
						/* @__PURE__ */ (0, J.jsxs)("label", {
							className: "flex items-center gap-2 text-xs",
							children: [/* @__PURE__ */ (0, J.jsx)("input", {
								type: "checkbox",
								checked: oe,
								onChange: (e) => B(e.target.checked)
							}), /* @__PURE__ */ (0, J.jsx)("span", { children: e("labelAutoHealL1") })]
						}),
						/* @__PURE__ */ (0, J.jsxs)("label", {
							className: "flex items-center gap-2 text-xs",
							children: [/* @__PURE__ */ (0, J.jsx)("input", {
								type: "checkbox",
								checked: se,
								onChange: (e) => V(e.target.checked)
							}), /* @__PURE__ */ (0, J.jsx)("span", { children: e("labelAutoDispatchL2") })]
						}),
						/* @__PURE__ */ (0, J.jsx)("div", {
							className: "flex items-center justify-end",
							children: /* @__PURE__ */ (0, J.jsx)("button", {
								type: "submit",
								className: "rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90",
								children: e("actionSaveSettings")
							})
						})
					]
				}) : /* @__PURE__ */ (0, J.jsx)("p", {
					className: "mt-2 text-xs text-muted-foreground",
					children: e("settingsReadOnly")
				})]
			})
		]
	});
}
// src/owl-followup.tsx
function so(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let t of e ?? []) t.dedup_key && n.set(t.dedup_key, { task: t });
	for (let r of t ?? []) if (r.task_id != null) {
		let t = (e ?? []).find((e) => e.id === r.task_id);
		if (t?.dedup_key) {
			let e = n.get(t.dedup_key);
			e && (e.dispatch = r);
		}
	}
	return n;
}
function co({ task: e, perRepoOpenPrCap: t = 0 }) {
	let n = Y(), r = e.auto_followup_state || "";
	if (r === "confirming_hit_1") return /* @__PURE__ */ (0, J.jsx)("span", {
		className: "inline-flex items-center rounded-full bg-amber-500/12 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-300",
		children: n("followupDebounce")
	});
	if (r === "awaiting_verify") return /* @__PURE__ */ (0, J.jsx)("span", {
		className: "inline-flex items-center rounded-full bg-emerald-500/12 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300",
		children: n("followupAwaitingVerify")
	});
	if (r === "queued_for_governor") {
		let r = (e.autonomy_level || "").toUpperCase() === "L1_SAFE_HEAL" ? "followupL1Heal" : t === 0 ? "followupQueuedDispatch" : "followupRepoBusy";
		return /* @__PURE__ */ (0, J.jsx)("span", {
			className: "inline-flex items-center rounded-full bg-sky-500/12 px-2 py-0.5 text-[11px] font-medium text-sky-700 dark:text-sky-300",
			children: n(r)
		});
	}
	return r === "manual_only" ? /* @__PURE__ */ (0, J.jsx)("span", {
		className: "inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground",
		children: n("followupManual")
	}) : /* @__PURE__ */ (0, J.jsx)("span", {
		className: "inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground",
		children: n("followupObserveOnly")
	});
}
function lo({ dedupKey: e, index: t, runnerBase: n, runnerWs: r, perRepoOpenPrCap: i = 0 }) {
	let a = Y(), o = t.get(e);
	if (!o) return /* @__PURE__ */ (0, J.jsx)("span", {
		className: "inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground",
		children: a("followupObserveOnly")
	});
	let { task: s, dispatch: c } = o, l = s.session_id && n && (s.workspace_id || r) ? `${n}/w/${encodeURIComponent(s.workspace_id || r)}/s/${encodeURIComponent(s.session_id)}` : void 0, u = c?.session_url || l, d = c?.state || (s.session_id ? s.runner_status : "");
	return !d && !u ? /* @__PURE__ */ (0, J.jsx)(co, {
		task: s,
		perRepoOpenPrCap: i
	}) : /* @__PURE__ */ (0, J.jsxs)("div", {
		className: "flex flex-wrap items-center gap-1.5",
		children: [u ? /* @__PURE__ */ (0, J.jsx)(la, {
			url: u,
			refLabel: s.ref
		}) : /* @__PURE__ */ (0, J.jsx)("span", {
			className: "font-mono text-[11px]",
			children: s.ref
		}), d ? /* @__PURE__ */ (0, J.jsx)(oa, { state: d }) : null]
	});
}
// src/views/logs.tsx
function uo() {
	let e = Y(), { overview: t, agents: n, refresh: r } = X(), i = (t?.runner?.benchyard_url ?? "").replace(/\/+$/, ""), a = t?.runner?.workspace ?? "", o = so(t?.tasks, n?.dispatches), [s, c] = (0, d.useState)("all"), [l, u] = (0, d.useState)(null), [f, p] = (0, d.useState)(!1), [m, h] = (0, d.useState)(""), [g, _] = (0, d.useState)([]), v = t?.latest_inspection?.findings, y = v?.volumes ?? [], b = v?.noise_evaluation ?? {}, x = [
		...(b.unexpected ?? []).map((e) => ({
			bucket: "unexpected",
			cluster: e
		})),
		...(b.expired ?? []).map((e) => ({
			bucket: "expired",
			cluster: e
		})),
		...(b.suppressed ?? []).map((e) => ({
			bucket: "suppressed",
			cluster: e
		}))
	].filter((e) => s === "all" || e.bucket === s);
	async function S(e) {
		u(e), p(!0), h(""), _([]);
		try {
			let t = await sr({
				app: e.app,
				around_ts: e.last_ts ? Math.floor(e.last_ts) : void 0,
				window_s: 120
			});
			_(t.lines ?? []);
		} catch (e) {
			h(e.message || "failed");
		} finally {
			p(!1);
		}
	}
	return /* @__PURE__ */ (0, J.jsxs)("div", {
		className: "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 lg:p-6",
		children: [
			/* @__PURE__ */ (0, J.jsxs)("header", {
				className: "flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3",
				children: [/* @__PURE__ */ (0, J.jsxs)("div", { children: [/* @__PURE__ */ (0, J.jsx)("h1", {
					className: "text-base font-semibold tracking-tight",
					children: e("titleLogs")
				}), /* @__PURE__ */ (0, J.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: e("subtitleLogs")
				})] }), /* @__PURE__ */ (0, J.jsx)($, {
					label: e("actionRefresh"),
					onClick: () => void r(),
					children: /* @__PURE__ */ (0, J.jsx)(H, { className: "size-4" })
				})]
			}),
			/* @__PURE__ */ (0, J.jsxs)("div", {
				className: "grid grid-cols-1 gap-4 lg:grid-cols-2",
				children: [/* @__PURE__ */ (0, J.jsxs)("section", {
					className: "min-w-0 rounded-lg border border-border bg-card",
					children: [/* @__PURE__ */ (0, J.jsx)("div", {
						className: "border-b border-border px-3 py-2.5 text-sm font-medium",
						children: e("volumesTitle")
					}), y.length === 0 ? /* @__PURE__ */ (0, J.jsx)("p", {
						className: "px-3 py-6 text-center text-xs text-muted-foreground",
						children: e("volumesEmpty")
					}) : /* @__PURE__ */ (0, J.jsx)("div", {
						className: "divide-y divide-border text-xs",
						children: y.slice(0, 12).map((e) => /* @__PURE__ */ (0, J.jsxs)("div", {
							className: "flex items-center justify-between gap-2 px-3 py-2",
							children: [/* @__PURE__ */ (0, J.jsx)("span", {
								className: "truncate font-mono",
								children: e.app
							}), /* @__PURE__ */ (0, J.jsx)("span", {
								className: "font-mono text-muted-foreground",
								children: e.count.toLocaleString()
							})]
						}, e.app))
					})]
				}), /* @__PURE__ */ (0, J.jsxs)("section", {
					className: "min-w-0 rounded-lg border border-border bg-card",
					children: [/* @__PURE__ */ (0, J.jsxs)("div", {
						className: "flex items-center justify-between border-b border-border px-3 py-2.5",
						children: [/* @__PURE__ */ (0, J.jsx)("span", {
							className: "text-sm font-medium",
							children: e("drilldownTitle")
						}), l ? /* @__PURE__ */ (0, J.jsx)("span", {
							className: "font-mono text-[11px] text-muted-foreground",
							children: l.app
						}) : null]
					}), /* @__PURE__ */ (0, J.jsx)("div", {
						className: "p-3 text-xs",
						children: l ? f ? /* @__PURE__ */ (0, J.jsx)("p", {
							className: "text-muted-foreground",
							children: e("drilldownLoading")
						}) : m ? /* @__PURE__ */ (0, J.jsx)("p", {
							className: "text-destructive",
							children: m
						}) : g.length === 0 ? /* @__PURE__ */ (0, J.jsx)("p", {
							className: "text-muted-foreground",
							children: e("drilldownEmpty")
						}) : /* @__PURE__ */ (0, J.jsx)("div", {
							className: "max-h-60 space-y-1 overflow-y-auto rounded-md bg-muted/40 p-2 font-mono text-[11px]",
							children: g.map((e, t) => /* @__PURE__ */ (0, J.jsxs)("div", {
								className: "break-all",
								children: [
									/* @__PURE__ */ (0, J.jsx)("span", {
										className: "text-muted-foreground",
										children: e.timestamp
									}),
									" ",
									/* @__PURE__ */ (0, J.jsx)("span", { children: e.line })
								]
							}, `${e.timestamp}-${t}`))
						}) : /* @__PURE__ */ (0, J.jsx)("p", {
							className: "text-muted-foreground",
							children: e("drilldownHint")
						})
					})]
				})]
			}),
			/* @__PURE__ */ (0, J.jsxs)("section", {
				className: "min-w-0 rounded-lg border border-border bg-card",
				children: [/* @__PURE__ */ (0, J.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-2.5",
					children: [/* @__PURE__ */ (0, J.jsx)("h2", {
						className: "text-sm font-medium",
						children: e("fingerprintsTitle")
					}), /* @__PURE__ */ (0, J.jsx)("div", {
						className: "flex flex-wrap items-center gap-1",
						children: [
							"all",
							"unexpected",
							"expired",
							"suppressed"
						].map((t) => /* @__PURE__ */ (0, J.jsx)("button", {
							type: "button",
							onClick: () => c(t),
							className: `rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${s === t ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"}`,
							children: e(t === "all" ? "filterAll" : t === "unexpected" ? "filterUnexpected" : t === "expired" ? "filterExpired" : "filterSuppressed")
						}, t))
					})]
				}), x.length === 0 ? /* @__PURE__ */ (0, J.jsx)("p", {
					className: "px-3 py-8 text-center text-xs text-muted-foreground",
					children: e("fingerprintsEmpty")
				}) : /* @__PURE__ */ (0, J.jsx)("div", {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ (0, J.jsxs)("table", {
						className: "w-full min-w-[680px] text-left text-xs",
						children: [/* @__PURE__ */ (0, J.jsx)("thead", {
							className: "border-b border-border bg-muted/40 text-muted-foreground",
							children: /* @__PURE__ */ (0, J.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, J.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colApp")
								}),
								/* @__PURE__ */ (0, J.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colStatus")
								}),
								/* @__PURE__ */ (0, J.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colCount")
								}),
								/* @__PURE__ */ (0, J.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colFingerprint")
								}),
								/* @__PURE__ */ (0, J.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colTemplate")
								}),
								/* @__PURE__ */ (0, J.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colTicket")
								}),
								/* @__PURE__ */ (0, J.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colAgent")
								})
							] })
						}), /* @__PURE__ */ (0, J.jsx)("tbody", {
							className: "divide-y divide-border",
							children: x.map(({ bucket: t, cluster: n }) => {
								let r = t === "expired", s = t === "expired" ? `expired-noise:${n.fingerprint}` : `fp:${n.fingerprint}`;
								return /* @__PURE__ */ (0, J.jsxs)("tr", {
									onClick: () => void S(n),
									className: `cursor-pointer hover:bg-muted/40 ${r ? "bg-amber-500/8" : ""}`,
									children: [
										/* @__PURE__ */ (0, J.jsx)("td", {
											className: "px-3 py-2 font-mono text-[11px]",
											children: n.app
										}),
										/* @__PURE__ */ (0, J.jsx)("td", {
											className: "px-3 py-2",
											children: /* @__PURE__ */ (0, J.jsx)("span", {
												className: `rounded-full px-2 py-0.5 text-[11px] font-medium ${t === "unexpected" ? "bg-destructive/12 text-destructive" : r ? "bg-amber-500/20 text-amber-800 dark:text-amber-200" : "bg-muted text-muted-foreground"}`,
												children: e(t === "unexpected" ? "filterUnexpected" : r ? "filterExpired" : "filterSuppressed")
											})
										}),
										/* @__PURE__ */ (0, J.jsx)("td", {
											className: "px-3 py-2 font-mono",
											children: n.count
										}),
										/* @__PURE__ */ (0, J.jsx)("td", {
											className: "px-3 py-2 font-mono text-[11px] text-muted-foreground",
											children: n.fingerprint.slice(0, 12)
										}),
										/* @__PURE__ */ (0, J.jsx)("td", {
											className: "max-w-md truncate px-3 py-2 font-mono text-[11px]",
											children: n.template || n.sample || "—"
										}),
										/* @__PURE__ */ (0, J.jsx)("td", {
											className: "px-3 py-2",
											children: n.ticket ? /* @__PURE__ */ (0, J.jsx)("span", {
												className: "font-mono text-[11px] text-muted-foreground",
												children: n.ticket
											}) : "—"
										}),
										/* @__PURE__ */ (0, J.jsx)("td", {
											className: "px-3 py-2",
											children: /* @__PURE__ */ (0, J.jsx)(lo, {
												dedupKey: s,
												index: o,
												runnerBase: i,
												runnerWs: a
											})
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
// src/task-domains.ts
var es = /* @__PURE__ */ new Set([
	"probe",
	"compute",
	"availability",
	"metric-breach",
	"argos-regression"
]), ts = /* @__PURE__ */ new Set([
	"log-fingerprint",
	"expired-noise",
	"log-volume",
	"observability"
]), ns = /* @__PURE__ */ new Set([
	"policy-bundle",
	"upstream-drift",
	"dependency-skew",
	"dockerfile-base",
	"fastapi-alembic",
	"frontend-i18n",
	"ci-coverage"
]), rs = /* @__PURE__ */ new Set([
	"pipeline-failure",
	"canary-regression",
	"tls",
	"capacity"
]);
function is(e) {
	let t = (e.category || "").toLowerCase();
	return es.has(t) ? "probe_argos" : ts.has(t) ? "logs" : ns.has(t) ? "repos" : rs.has(t) ? "pipeline" : "probe_argos";
}
// src/views/overview.tsx
function as() {
	let e = Y(), t = (0, Z.useItemPreview)(), { me: n } = (0, io.useSession)(), { overview: r, omni: i, agents: a, loading: o, error: s, refresh: c, startInspect: l, startOmniSync: u, muteTaskItem: f } = X(), [p, m] = (0, d.useState)("all");
	if (o && !r) return /* @__PURE__ */ (0, J.jsx)("div", {
		className: "p-6 text-sm text-muted-foreground",
		children: e("loading")
	});
	if (s && !r) return /* @__PURE__ */ (0, J.jsxs)("div", {
		className: "flex flex-col items-start gap-3 p-6",
		children: [/* @__PURE__ */ (0, J.jsx)("p", {
			className: "text-sm text-destructive",
			children: e("errorLoad", { msg: s })
		}), /* @__PURE__ */ (0, J.jsx)("button", {
			type: "button",
			onClick: () => void c(),
			className: "rounded-md border border-input bg-background px-3 py-1.5 text-xs font-medium hover:bg-accent",
			children: e("retry")
		})]
	});
	let h = r?.pipeline, g = r?.heartbeat, _ = i?.quota_usage ?? r?.omni_summary?.quota ?? {}, v = (r?.tasks ?? []).filter((e) => e.runner_status !== "done" && e.runner_status !== "archived"), y = /* @__PURE__ */ new Map(), b = /* @__PURE__ */ new Map();
	for (let e of a?.dispatches ?? []) e.task_id != null && !y.has(e.task_id) && y.set(e.task_id, e), e.session_id && !b.has(e.session_id) && b.set(e.session_id, e);
	let x = r?.latest_inspection?.min_tls_days, S = !!g?.busy_op, C = (r?.runner?.benchyard_url ?? "").replace(/\/+$/, ""), w = r?.runner?.workspace ?? "", T = _.dispatched_today ?? _.daily_dispatched ?? 0, D = _.per_repo_open_pr_cap ?? i?.settings.per_repo_open_pr_cap ?? 0, O = _.dismiss_cooldown_days ?? i?.settings.dismiss_cooldown_days ?? 14, k = a?.adaptive, A = function(e) {
		let t = {
			all: e.length,
			probe_argos: 0,
			logs: 0,
			repos: 0,
			pipeline: 0
		};
		for (let n of e) t[is(n)] += 1;
		return t;
	}(v), j = [
		"all",
		"probe_argos",
		"logs",
		"repos",
		"pipeline"
	], ee = p === "all" ? v : v.filter((e) => is(e) === p);
	return /* @__PURE__ */ (0, J.jsxs)("div", {
		className: "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 lg:p-6",
		children: [
			/* @__PURE__ */ (0, J.jsxs)("header", {
				className: "flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3",
				children: [/* @__PURE__ */ (0, J.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, J.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, J.jsx)("h1", {
							className: "text-base font-semibold tracking-tight",
							children: e("titleOverview")
						}), /* @__PURE__ */ (0, J.jsxs)("span", {
							className: "inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300",
							children: [/* @__PURE__ */ (0, J.jsx)("span", { className: "size-1.5 rounded-full bg-emerald-500" }), S ? e("statusScanning", { op: g?.busy_op ?? "" }) : e("statusAlive")]
						})]
					}), /* @__PURE__ */ (0, J.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: e("subtitleOverview")
					})]
				}), /* @__PURE__ */ (0, J.jsxs)("div", {
					className: "flex items-center gap-1.5",
					children: [
						n?.admin ? /* @__PURE__ */ (0, J.jsxs)(J.Fragment, { children: [/* @__PURE__ */ (0, J.jsx)($, {
							label: e("actionInspect"),
							disabled: S,
							onClick: () => void l(),
							children: /* @__PURE__ */ (0, J.jsx)(nn, { className: "size-4" })
						}), /* @__PURE__ */ (0, J.jsx)($, {
							label: e("actionSyncOmni"),
							onClick: () => void u(),
							children: /* @__PURE__ */ (0, J.jsx)(E, { className: "size-4" })
						})] }) : null,
						/* @__PURE__ */ (0, J.jsx)($, {
							label: e("actionRefresh"),
							onClick: () => void c(),
							children: /* @__PURE__ */ (0, J.jsx)(H, { className: "size-4" })
						}),
						/* @__PURE__ */ (0, J.jsx)(W.Link, {
							to: "/argos",
							title: e("actionOpenArgos"),
							"aria-label": e("actionOpenArgos"),
							className: "inline-flex size-8 items-center justify-center rounded-md border border-input bg-background text-foreground hover:bg-accent",
							children: /* @__PURE__ */ (0, J.jsx)(ie, { className: "size-4" })
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, J.jsxs)("section", {
				className: "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, J.jsx)(os, {
						label: e("metricOpenAnomalies"),
						value: String(h?.open_tasks ?? 0)
					}),
					/* @__PURE__ */ (0, J.jsx)(os, {
						label: e("metricActiveAgents"),
						value: String(a?.running_count ?? 0),
						to: "/mothowl/agents"
					}),
					/* @__PURE__ */ (0, J.jsx)(os, {
						label: e("metricVerified"),
						value: String(h?.auto_verified_count ?? 0)
					}),
					/* @__PURE__ */ (0, J.jsx)(os, {
						label: e("metricMinTls"),
						value: x == null ? e("metricDash") : e("metricDays", { days: x })
					})
				]
			}),
			a && a.needs_human_count > 0 ? /* @__PURE__ */ (0, J.jsxs)("section", {
				className: "flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/45 bg-amber-500/10 px-3 py-2 text-xs text-amber-900 dark:text-amber-200",
				children: [/* @__PURE__ */ (0, J.jsx)("span", {
					className: "font-medium",
					children: e("fleetNeedsActionBanner", { count: a.needs_human_count })
				}), /* @__PURE__ */ (0, J.jsx)(W.Link, {
					to: "/mothowl/agents",
					className: "font-semibold underline",
					children: e("fleetOpenQueue")
				})]
			}) : a?.configured ? /* @__PURE__ */ (0, J.jsxs)("section", {
				className: "flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-900 dark:text-emerald-200",
				children: [/* @__PURE__ */ (0, J.jsx)("span", { children: e("fleetNoAction") }), /* @__PURE__ */ (0, J.jsx)(W.Link, {
					to: "/mothowl/agents",
					className: "font-medium underline",
					children: e("fleetOpenQueue")
				})]
			}) : null,
			/* @__PURE__ */ (0, J.jsx)("section", {
				className: "rounded-lg border border-border bg-card p-3",
				children: /* @__PURE__ */ (0, J.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-2 text-xs",
					children: [/* @__PURE__ */ (0, J.jsx)("span", {
						className: "font-medium text-foreground",
						children: e("governorAdaptiveTitle")
					}), /* @__PURE__ */ (0, J.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2 text-muted-foreground",
						children: [
							k?.backpressure ? /* @__PURE__ */ (0, J.jsx)("span", {
								className: "rounded-full bg-amber-500/15 px-2 py-0.5 font-medium text-amber-800 dark:text-amber-200",
								children: e("governorBackpressure", { reason: k.reason || "pressure" })
							}) : /* @__PURE__ */ (0, J.jsx)("span", {
								className: "rounded-full bg-emerald-500/12 px-2 py-0.5 font-medium text-emerald-800 dark:text-emerald-200",
								children: e("governorAdaptiveMode")
							}),
							/* @__PURE__ */ (0, J.jsx)("span", { children: e("governorDailyUsed", { used: T }) }),
							/* @__PURE__ */ (0, J.jsx)("span", { children: D === 0 ? e("governorPerRepoUnlimited") : e("governorPerRepo", { cap: D }) }),
							/* @__PURE__ */ (0, J.jsx)("span", { children: e("governorCooldown", { days: O }) })
						]
					})]
				})
			}),
			/* @__PURE__ */ (0, J.jsxs)("section", {
				className: "min-w-0 rounded-lg border border-border bg-card",
				children: [/* @__PURE__ */ (0, J.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-2.5",
					children: [/* @__PURE__ */ (0, J.jsx)("h2", {
						className: "text-sm font-medium",
						children: e("anomaliesTitle")
					}), /* @__PURE__ */ (0, J.jsx)("div", {
						className: "flex flex-wrap items-center gap-1",
						children: j.map((t) => {
							let n = e(t === "all" ? "domainAll" : t === "probe_argos" ? "domainProbeArgos" : t === "logs" ? "domainLogs" : t === "repos" ? "domainRepos" : "domainPipeline");
							return /* @__PURE__ */ (0, J.jsxs)("button", {
								type: "button",
								onClick: () => m(t),
								className: `rounded-md px-2 py-1 text-[11px] font-medium ${p === t ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`,
								children: [
									n,
									" (",
									A[t],
									")"
								]
							}, t);
						})
					})]
				}), ee.length === 0 ? /* @__PURE__ */ (0, J.jsx)("p", {
					className: "px-3 py-8 text-center text-xs text-muted-foreground",
					children: e("anomaliesEmpty")
				}) : /* @__PURE__ */ (0, J.jsx)("div", {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ (0, J.jsxs)("table", {
						className: "w-full min-w-[680px] text-left text-xs",
						children: [/* @__PURE__ */ (0, J.jsx)("thead", {
							className: "border-b border-border bg-muted/40 text-muted-foreground",
							children: /* @__PURE__ */ (0, J.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, J.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colTarget")
								}),
								/* @__PURE__ */ (0, J.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colIssue")
								}),
								/* @__PURE__ */ (0, J.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colLevel")
								}),
								/* @__PURE__ */ (0, J.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colHits")
								}),
								/* @__PURE__ */ (0, J.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colAgent")
								}),
								/* @__PURE__ */ (0, J.jsx)("th", {
									className: "px-3 py-2 text-right font-medium",
									children: e("colActions")
								})
							] })
						}), /* @__PURE__ */ (0, J.jsx)("tbody", {
							className: "divide-y divide-border",
							children: ee.map((n) => {
								let r = y.get(n.id) ?? (n.session_id ? b.get(n.session_id) : void 0), i = n.session_id && C && (n.workspace_id || w) ? `${C}/w/${encodeURIComponent(n.workspace_id || w)}/s/${encodeURIComponent(n.session_id)}` : void 0, a = r?.session_url || i, o = r?.state || (n.session_id ? n.runner_status : ""), s = ia(n.ref), c = is(n), l = e(c === "probe_argos" ? "domainProbeArgos" : c === "logs" ? "domainLogs" : c === "repos" ? "domainRepos" : "domainPipeline");
								return /* @__PURE__ */ (0, J.jsxs)("tr", {
									className: "hover:bg-muted/30",
									children: [
										/* @__PURE__ */ (0, J.jsx)("td", {
											className: "px-3 py-2 font-mono text-[11px]",
											children: /* @__PURE__ */ (0, J.jsxs)("div", {
												className: "flex flex-col gap-0.5",
												children: [/* @__PURE__ */ (0, J.jsx)("span", { children: n.target }), /* @__PURE__ */ (0, J.jsx)("span", {
													className: "w-fit rounded bg-muted px-1.5 py-0.5 text-[10px] font-sans text-muted-foreground",
													children: l
												})]
											})
										}),
										/* @__PURE__ */ (0, J.jsxs)("td", {
											className: "max-w-md px-3 py-2",
											children: [/* @__PURE__ */ (0, J.jsx)("div", {
												className: "truncate font-medium text-foreground",
												children: n.title
											}), /* @__PURE__ */ (0, J.jsx)("div", {
												className: "truncate text-[11px] text-muted-foreground",
												children: n.detail
											})]
										}),
										/* @__PURE__ */ (0, J.jsx)("td", {
											className: "px-3 py-2",
											children: /* @__PURE__ */ (0, J.jsx)(sa, { level: n.autonomy_level })
										}),
										/* @__PURE__ */ (0, J.jsx)("td", {
											className: "px-3 py-2 font-mono",
											children: n.hit_count
										}),
										/* @__PURE__ */ (0, J.jsx)("td", {
											className: "px-3 py-2",
											children: /* @__PURE__ */ (0, J.jsxs)("div", {
												className: "flex flex-wrap items-center gap-1.5",
												children: [
													s == null ? null : /* @__PURE__ */ (0, J.jsx)("button", {
														type: "button",
														onClick: () => t(s),
														"aria-label": e("openAcahtiItemBtn", { ref: (0, Z.itemRef)(s) }),
														className: "inline-flex items-center rounded-md border border-primary/35 bg-primary/10 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-primary hover:bg-primary/20",
														children: (0, Z.itemRef)(s)
													}),
													a ? /* @__PURE__ */ (0, J.jsx)(la, {
														url: a,
														refLabel: n.ref
													}) : o ? s == null ? /* @__PURE__ */ (0, J.jsx)("span", {
														className: "font-mono text-[11px]",
														children: n.ref
													}) : null : /* @__PURE__ */ (0, J.jsx)(co, {
														task: n,
														perRepoOpenPrCap: D
													}),
													o ? /* @__PURE__ */ (0, J.jsx)(oa, { state: o }) : null
												]
											})
										}),
										/* @__PURE__ */ (0, J.jsx)("td", {
											className: "px-3 py-2",
											children: /* @__PURE__ */ (0, J.jsx)("div", {
												className: "flex items-center justify-end gap-1",
												children: /* @__PURE__ */ (0, J.jsx)($, {
													label: e("actionMute14d"),
													onClick: () => void f(n),
													children: /* @__PURE__ */ (0, J.jsx)(en, { className: "size-3.5" })
												})
											})
										})
									]
								}, n.id);
							})
						})]
					})
				})]
			})
		]
	});
}
function os({ label: e, value: t, to: n }) {
	let r = /* @__PURE__ */ (0, J.jsxs)(J.Fragment, { children: [/* @__PURE__ */ (0, J.jsx)("div", {
		className: "truncate text-[11px] text-muted-foreground",
		children: e
	}), /* @__PURE__ */ (0, J.jsx)("div", {
		className: "mt-1 truncate font-mono text-xl font-semibold text-foreground",
		children: t
	})] }), i = "min-w-0 rounded-lg border border-border bg-card px-3.5 py-3";
	return n ? /* @__PURE__ */ (0, J.jsx)(W.Link, {
		to: n,
		className: `${i} hover:bg-accent`,
		children: r
	}) : /* @__PURE__ */ (0, J.jsx)("div", {
		className: i,
		children: r
	});
}
// src/views/probes.tsx
function ss() {
	let e = Y(), { overview: t, agents: n, refresh: r } = X(), i = (t?.runner?.benchyard_url ?? "").replace(/\/+$/, ""), a = t?.runner?.workspace ?? "", o = so(t?.tasks, n?.dispatches), s = t?.instances ?? [], c = t?.latest_inspection?.report?.cases ?? [];
	return /* @__PURE__ */ (0, J.jsxs)("div", {
		className: "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 lg:p-6",
		children: [
			/* @__PURE__ */ (0, J.jsxs)("header", {
				className: "flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3",
				children: [/* @__PURE__ */ (0, J.jsxs)("div", { children: [/* @__PURE__ */ (0, J.jsx)("h1", {
					className: "text-base font-semibold tracking-tight",
					children: e("titleProbes")
				}), /* @__PURE__ */ (0, J.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: e("subtitleProbes")
				})] }), /* @__PURE__ */ (0, J.jsxs)("div", {
					className: "flex items-center gap-1.5",
					children: [
						/* @__PURE__ */ (0, J.jsx)(W.Link, {
							to: "/argos",
							title: e("actionOpenArgos"),
							"aria-label": e("actionOpenArgos"),
							className: "inline-flex size-8 items-center justify-center rounded-md border border-input bg-background text-foreground hover:bg-accent",
							children: /* @__PURE__ */ (0, J.jsx)(ie, { className: "size-4" })
						}),
						/* @__PURE__ */ (0, J.jsx)(W.Link, {
							to: "/metrics",
							title: e("actionOpenMetrics"),
							"aria-label": e("actionOpenMetrics"),
							className: "inline-flex size-8 items-center justify-center rounded-md border border-input bg-background text-foreground hover:bg-accent",
							children: /* @__PURE__ */ (0, J.jsx)(te, { className: "size-4" })
						}),
						/* @__PURE__ */ (0, J.jsx)($, {
							label: e("actionRefresh"),
							onClick: () => void r(),
							children: /* @__PURE__ */ (0, J.jsx)(H, { className: "size-4" })
						})
					]
				})]
			}),
			s.length > 0 ? /* @__PURE__ */ (0, J.jsx)("section", {
				className: "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3",
				children: s.map((t) => /* @__PURE__ */ (0, J.jsxs)("div", {
					className: "min-w-0 rounded-lg border border-border bg-card p-3",
					children: [/* @__PURE__ */ (0, J.jsxs)("div", {
						className: "flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, J.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, J.jsx)("div", {
								className: "truncate text-sm font-medium",
								children: t.name
							}), /* @__PURE__ */ (0, J.jsx)("div", {
								className: "truncate text-[11px] text-muted-foreground",
								children: t.transport
							})]
						}), /* @__PURE__ */ (0, J.jsx)(aa, { status: t.status })]
					}), /* @__PURE__ */ (0, J.jsxs)("div", {
						className: "mt-2 flex items-center gap-3 font-mono text-[11px] text-muted-foreground",
						children: [
							/* @__PURE__ */ (0, J.jsxs)("span", { children: [
								t.pass_count,
								"/",
								t.total_count
							] }),
							/* @__PURE__ */ (0, J.jsx)("span", { children: e("metricSeconds", { sec: t.max_latency_s.toFixed(2) }) }),
							/* @__PURE__ */ (0, J.jsx)("span", { children: t.min_tls_days == null ? e("metricDash") : `TLS ${e("metricDays", { days: t.min_tls_days })}` })
						]
					})]
				}, t.id))
			}) : null,
			/* @__PURE__ */ (0, J.jsxs)("section", {
				className: "min-w-0 rounded-lg border border-border bg-card",
				children: [/* @__PURE__ */ (0, J.jsxs)("div", {
					className: "flex items-center justify-between border-b border-border px-3 py-2.5",
					children: [/* @__PURE__ */ (0, J.jsx)("h2", {
						className: "text-sm font-medium",
						children: e("probesTitle")
					}), /* @__PURE__ */ (0, J.jsx)("span", {
						className: "font-mono text-xs text-muted-foreground",
						children: c.length
					})]
				}), c.length === 0 ? /* @__PURE__ */ (0, J.jsx)("p", {
					className: "px-3 py-8 text-center text-xs text-muted-foreground",
					children: e("probesEmpty")
				}) : /* @__PURE__ */ (0, J.jsx)("div", {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ (0, J.jsxs)("table", {
						className: "w-full min-w-[680px] text-left text-xs",
						children: [/* @__PURE__ */ (0, J.jsx)("thead", {
							className: "border-b border-border bg-muted/40 text-muted-foreground",
							children: /* @__PURE__ */ (0, J.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, J.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colTarget")
								}),
								/* @__PURE__ */ (0, J.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colStatus")
								}),
								/* @__PURE__ */ (0, J.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colLatency")
								}),
								/* @__PURE__ */ (0, J.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colTls")
								}),
								/* @__PURE__ */ (0, J.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colIssue")
								}),
								/* @__PURE__ */ (0, J.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colAgent")
								})
							] })
						}), /* @__PURE__ */ (0, J.jsx)("tbody", {
							className: "divide-y divide-border",
							children: c.map((t) => {
								let n = t.metrics?.tls_days_remaining;
								return /* @__PURE__ */ (0, J.jsxs)("tr", {
									className: "hover:bg-muted/30",
									children: [
										/* @__PURE__ */ (0, J.jsx)("td", {
											className: "px-3 py-2 font-medium",
											children: t.title
										}),
										/* @__PURE__ */ (0, J.jsx)("td", {
											className: "px-3 py-2",
											children: /* @__PURE__ */ (0, J.jsx)(aa, { status: t.status })
										}),
										/* @__PURE__ */ (0, J.jsx)("td", {
											className: "px-3 py-2 font-mono",
											children: e("metricSeconds", { sec: (t.elapsed_s ?? 0).toFixed(2) })
										}),
										/* @__PURE__ */ (0, J.jsx)("td", {
											className: "px-3 py-2 font-mono",
											children: n == null ? e("metricDash") : e("metricDays", { days: n })
										}),
										/* @__PURE__ */ (0, J.jsx)("td", {
											className: "max-w-md truncate px-3 py-2 text-muted-foreground",
											children: t.error || t.summary
										}),
										/* @__PURE__ */ (0, J.jsx)("td", {
											className: "px-3 py-2",
											children: /* @__PURE__ */ (0, J.jsx)(lo, {
												dedupKey: `inspect:${t.id}`,
												index: o,
												runnerBase: i,
												runnerWs: a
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
// src/views/playbooks.tsx
var cs = [
	"overview",
	"probes",
	"logs",
	"pipelines",
	"items"
], ls = {
	overview: "playbookTab_overview",
	probes: "playbookTab_probes",
	logs: "playbookTab_logs",
	pipelines: "playbookTab_pipelines",
	items: "playbookTab_items"
};
function us({ content: e }) {
	return /* @__PURE__ */ (0, J.jsx)("div", {
		className: "min-h-0 flex-1 overflow-y-auto rounded-md border border-border bg-muted/20 p-4",
		children: /* @__PURE__ */ (0, J.jsx)("pre", {
			className: "whitespace-pre-wrap font-sans text-sm leading-relaxed text-foreground",
			children: e
		})
	});
}
function ds() {
	let e = Y(), [t, n] = (0, d.useState)([]), [r, i] = (0, d.useState)("overview"), [a, o] = (0, d.useState)(!0), [s, c] = (0, d.useState)(""), l = (0, d.useCallback)(async () => {
		o(!0), c("");
		try {
			let e = await ln();
			n(e.playbooks), e.playbooks.length && i((t) => e.playbooks.some((e) => e.id === t) ? t : e.playbooks[0]?.id ?? "overview");
		} catch (e) {
			c(e.message);
		} finally {
			o(!1);
		}
	}, []);
	(0, d.useEffect)(() => {
		l();
	}, [l]);
	let u = t.find((e) => e.id === r) ?? t[0];
	return /* @__PURE__ */ (0, J.jsxs)("div", {
		className: "flex min-h-0 flex-1 flex-col gap-4 overflow-hidden p-4 lg:p-6",
		children: [/* @__PURE__ */ (0, J.jsxs)("header", {
			className: "flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3",
			children: [/* @__PURE__ */ (0, J.jsxs)("div", {
				className: "flex min-w-0 items-start gap-2",
				children: [/* @__PURE__ */ (0, J.jsx)(A, {
					className: "mt-0.5 size-5 shrink-0 text-muted-foreground",
					"aria-hidden": !0
				}), /* @__PURE__ */ (0, J.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, J.jsx)("h1", {
						className: "text-base font-semibold tracking-tight",
						children: e("titlePlaybooks")
					}), /* @__PURE__ */ (0, J.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: e("subtitlePlaybooks")
					})]
				})]
			}), /* @__PURE__ */ (0, J.jsx)($, {
				label: e("actionRefresh"),
				onClick: () => void l(),
				children: /* @__PURE__ */ (0, J.jsx)(H, { className: "size-4" })
			})]
		}), /* @__PURE__ */ (0, J.jsxs)("div", {
			className: "flex min-h-0 flex-1 flex-col gap-3",
			children: [/* @__PURE__ */ (0, J.jsx)("div", {
				className: "flex flex-wrap gap-1.5",
				children: cs.map((n) => {
					let o = t.some((e) => e.id === n);
					return /* @__PURE__ */ (0, J.jsx)("button", {
						type: "button",
						disabled: a && !o,
						onClick: () => i(n),
						className: `rounded-full px-3 py-1 text-xs font-medium transition-colors ${r === n ? "bg-primary text-primary-foreground" : "border border-border bg-background text-foreground hover:bg-accent"}`,
						children: e(ls[n])
					}, n);
				})
			}), s ? /* @__PURE__ */ (0, J.jsx)("p", {
				className: "text-sm text-destructive",
				children: s
			}) : a && !u ? /* @__PURE__ */ (0, J.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: e("playbooksLoading")
			}) : u ? /* @__PURE__ */ (0, J.jsx)(us, { content: u.content || e("playbooksEmpty") }) : /* @__PURE__ */ (0, J.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: e("playbooksEmpty")
			})]
		})]
	});
}
// src/views/repos.tsx
function ec() {
	let e = Y(), { me: t } = (0, io.useSession)(), { omni: n, refresh: r, startOptimize: i } = X(), [a, o] = (0, d.useState)(!1), s = (n?.repo_matrix ?? []).filter((e) => {
		if (!a) return !0;
		let t = e.policy ?? e.policy_summary, n = t?.issues ?? [], r = Object.values(t?.rules ?? {});
		return n.length > 0 || r.some((e) => e === "fail" || e === "warn") || e.health_score < 95;
	}), c = n?.canaries ?? [];
	return /* @__PURE__ */ (0, J.jsxs)("div", {
		className: "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 lg:p-6",
		children: [
			/* @__PURE__ */ (0, J.jsxs)("header", {
				className: "flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3",
				children: [/* @__PURE__ */ (0, J.jsxs)("div", { children: [/* @__PURE__ */ (0, J.jsx)("h1", {
					className: "text-base font-semibold tracking-tight",
					children: e("titleRepos")
				}), /* @__PURE__ */ (0, J.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: e("subtitleRepos")
				})] }), /* @__PURE__ */ (0, J.jsxs)("div", {
					className: "flex items-center gap-1.5",
					children: [
						/* @__PURE__ */ (0, J.jsx)("button", {
							type: "button",
							onClick: () => o((e) => !e),
							className: `rounded-md border px-2.5 py-1.5 text-xs font-medium ${a ? "border-primary bg-primary text-primary-foreground" : "border-input bg-background text-foreground hover:bg-accent"}`,
							children: e("filterDrifted")
						}),
						t?.admin ? /* @__PURE__ */ (0, J.jsx)($, {
							label: e("actionOptimize"),
							onClick: () => void i(),
							children: /* @__PURE__ */ (0, J.jsx)(rt, { className: "size-4" })
						}) : null,
						/* @__PURE__ */ (0, J.jsx)($, {
							label: e("actionRefresh"),
							onClick: () => void r(),
							children: /* @__PURE__ */ (0, J.jsx)(H, { className: "size-4" })
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, J.jsx)("section", {
				className: "min-w-0 rounded-lg border border-border bg-card",
				children: /* @__PURE__ */ (0, J.jsx)("div", {
					className: "overflow-x-auto",
					children: s.length === 0 ? /* @__PURE__ */ (0, J.jsx)("p", {
						className: "px-3 py-8 text-center text-xs text-muted-foreground",
						children: e("reposEmpty")
					}) : /* @__PURE__ */ (0, J.jsxs)("table", {
						className: "w-full min-w-[680px] text-left text-xs",
						children: [/* @__PURE__ */ (0, J.jsx)("thead", {
							className: "border-b border-border bg-muted/40 text-muted-foreground",
							children: /* @__PURE__ */ (0, J.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, J.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colRepo")
								}),
								/* @__PURE__ */ (0, J.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colBranch")
								}),
								/* @__PURE__ */ (0, J.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colHealth")
								}),
								/* @__PURE__ */ (0, J.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: e("colPolicy")
								})
							] })
						}), /* @__PURE__ */ (0, J.jsx)("tbody", {
							className: "divide-y divide-border",
							children: s.map((e) => {
								let t = (e.policy ?? e.policy_summary)?.issues ?? [];
								return /* @__PURE__ */ (0, J.jsxs)("tr", {
									className: "hover:bg-muted/30",
									children: [
										/* @__PURE__ */ (0, J.jsx)("td", {
											className: "px-3 py-2 font-mono text-[11px] font-medium",
											children: e.repo
										}),
										/* @__PURE__ */ (0, J.jsx)("td", {
											className: "px-3 py-2 font-mono text-[11px] text-muted-foreground",
											children: e.branch
										}),
										/* @__PURE__ */ (0, J.jsx)("td", {
											className: "px-3 py-2 font-mono",
											children: e.health_score
										}),
										/* @__PURE__ */ (0, J.jsx)("td", {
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
			/* @__PURE__ */ (0, J.jsxs)("section", {
				className: "min-w-0 rounded-lg border border-border bg-card",
				children: [/* @__PURE__ */ (0, J.jsx)("div", {
					className: "border-b border-border px-3 py-2.5 text-sm font-medium",
					children: e("canariesTitle")
				}), c.length === 0 ? /* @__PURE__ */ (0, J.jsx)("p", {
					className: "px-3 py-6 text-center text-xs text-muted-foreground",
					children: e("canariesEmpty")
				}) : /* @__PURE__ */ (0, J.jsx)("div", {
					className: "divide-y divide-border text-xs",
					children: c.map((e, t) => /* @__PURE__ */ (0, J.jsxs)("div", {
						className: "flex items-center justify-between gap-2 px-3 py-2",
						children: [/* @__PURE__ */ (0, J.jsxs)("div", {
							className: "min-w-0 truncate",
							children: [
								/* @__PURE__ */ (0, J.jsx)("span", {
									className: "font-mono font-medium",
									children: e.repo
								}),
								" ",
								/* @__PURE__ */ (0, J.jsx)("span", {
									className: "font-mono text-muted-foreground",
									children: e.tag_or_sha
								})
							]
						}), /* @__PURE__ */ (0, J.jsx)(aa, { status: e.status })]
					}, `${e.repo}-${e.tag_or_sha}-${t}`))
				})]
			})
		]
	});
}
// src/plugin.tsx
function tc() {
	return /* @__PURE__ */ (0, J.jsxs)(W.Routes, { children: [
		/* @__PURE__ */ (0, J.jsx)(W.Route, {
			path: "/mothowl",
			element: /* @__PURE__ */ (0, J.jsx)(as, {})
		}),
		/* @__PURE__ */ (0, J.jsx)(W.Route, {
			path: "/mothowl/agents",
			element: /* @__PURE__ */ (0, J.jsx)(eo, {})
		}),
		/* @__PURE__ */ (0, J.jsx)(W.Route, {
			path: "/mothowl/logs",
			element: /* @__PURE__ */ (0, J.jsx)(uo, {})
		}),
		/* @__PURE__ */ (0, J.jsx)(W.Route, {
			path: "/mothowl/probes",
			element: /* @__PURE__ */ (0, J.jsx)(ss, {})
		}),
		/* @__PURE__ */ (0, J.jsx)(W.Route, {
			path: "/mothowl/repos",
			element: /* @__PURE__ */ (0, J.jsx)(ec, {})
		}),
		/* @__PURE__ */ (0, J.jsx)(W.Route, {
			path: "/mothowl/playbooks",
			element: /* @__PURE__ */ (0, J.jsx)(ds, {})
		}),
		/* @__PURE__ */ (0, J.jsx)(W.Route, {
			path: "/mothowl/governance",
			element: /* @__PURE__ */ (0, J.jsx)(oo, {})
		})
	] });
}
function nc() {
	let e = Y(), { pathname: t } = (0, W.useLocation)(), { setOpenMobile: n } = (0, l.useSidebar)(), { overview: r, agents: i } = X(), a = r?.pipeline?.open_tasks ?? 0, o = i?.needs_human_count ?? 0, s = (r?.latest_inspection?.unexpected_clusters ?? 0) + (r?.latest_inspection?.expired_clusters ?? 0), c = r?.latest_inspection?.fail_count ?? 0, u = [
		{
			to: "/mothowl",
			label: e("navOverview"),
			icon: /* @__PURE__ */ (0, J.jsx)(et, {}),
			badge: a
		},
		{
			to: "/mothowl/agents",
			label: e("navAgents"),
			icon: /* @__PURE__ */ (0, J.jsx)(Q, {}),
			badge: o || i?.running_count || i?.queued_count || 0,
			attention: o > 0
		},
		{
			to: "/mothowl/logs",
			label: e("navLogs"),
			icon: /* @__PURE__ */ (0, J.jsx)(re, {}),
			badge: s
		},
		{
			to: "/mothowl/probes",
			label: e("navProbes"),
			icon: /* @__PURE__ */ (0, J.jsx)(E, {}),
			badge: c
		},
		{
			to: "/mothowl/repos",
			label: e("navRepos"),
			icon: /* @__PURE__ */ (0, J.jsx)(oe, {}),
			badge: 0
		},
		{
			to: "/mothowl/playbooks",
			label: e("navPlaybooks"),
			icon: /* @__PURE__ */ (0, J.jsx)(A, {}),
			badge: 0
		},
		{
			to: "/mothowl/governance",
			label: e("navGovernance"),
			icon: /* @__PURE__ */ (0, J.jsx)(U, {}),
			badge: 0
		}
	];
	return /* @__PURE__ */ (0, J.jsxs)(l.SidebarGroup, { children: [/* @__PURE__ */ (0, J.jsx)(l.SidebarGroupLabel, { children: e("navGroup") }), /* @__PURE__ */ (0, J.jsx)(l.SidebarGroupContent, { children: /* @__PURE__ */ (0, J.jsx)(l.SidebarMenu, { children: u.map((r) => /* @__PURE__ */ (0, J.jsx)(l.SidebarMenuItem, { children: /* @__PURE__ */ (0, J.jsxs)(l.SidebarMenuButton, {
		tooltip: r.label,
		isActive: t === r.to,
		render: /* @__PURE__ */ (0, J.jsx)(W.Link, {
			to: r.to,
			onClick: () => n(!1)
		}),
		children: [
			r.icon,
			/* @__PURE__ */ (0, J.jsx)("span", {
				className: "min-w-0 flex-1 truncate",
				children: r.label
			}),
			r.badge > 0 && /* @__PURE__ */ (0, J.jsxs)(l.SidebarMenuBadge, {
				className: r.attention ? "mothowl-attention-badge" : void 0,
				title: r.attention ? e("fleetAttentionTooltip", { count: r.badge }) : void 0,
				"aria-label": r.attention ? e("fleetAttentionTooltip", { count: r.badge }) : void 0,
				children: [r.attention && /* @__PURE__ */ (0, J.jsx)(ce, {
					size: 12,
					"aria-hidden": "true"
				}), r.badge]
			})
		]
	}) }, r.to)) }) })] });
}
function rc({ children: e }) {
	return /* @__PURE__ */ (0, J.jsx)(oi, { children: /* @__PURE__ */ (0, J.jsx)(ci, { children: e }) });
}
export { tc as Page, rc as Provider, nc as Sidebar };
