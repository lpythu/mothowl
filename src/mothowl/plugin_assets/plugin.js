import o, * as e from "/_plugin-sdk/react.js";
// \0rolldown/runtime.js
var s = Object.defineProperty, l = Object.getOwnPropertyDescriptor, i = Object.getOwnPropertyNames, a = Object.prototype.hasOwnProperty, t = (e, t) => () => (t || (e((t = { exports: {} }).exports, t, t.exports), e = null), t.exports), n = (e, t) => {
	let n = Object.setPrototypeOf({}, null);
	for (var r in e) s(n, r, {
		get: e[r],
		enumerable: !0
	});
	return t & 1 || s(n, Symbol.toStringTag, { value: "Module" }), t & 2 ? n : Object.preventExtensions(n);
}, c = (e, t, n, r) => {
	if (t && typeof t == "object" || typeof t == "function") for (let o of i(t)) !a.call(e, o) && o !== n && (r = l(t, o), s(e, o, {
		get: r && r.get && !r.configurable ? r.get : () => t[o],
		enumerable: !r || r.enumerable
	}));
	return e;
}, r = (e, t, n) => (c(e, t, "default"), n && c(n, t, "default")), u = (e) => a.call(e, "module.exports") ? e["module.exports"] : c(s({}, "__esModule", { value: !0 }), e), 
// \0acahti-host/sidebar
d = /* @__PURE__ */ n({}, 2);
import * as f from "/_plugin-sdk/sidebar.js";
r(d, f);
// \0acahti-host/react
var p = /* @__PURE__ */ n({ default: () => o }, 2);
r(p, e);
var m = ((e, t, n) => () => {
	if (n) throw n[0];
	try {
		return e && (t = e(e = 0)), t;
	} catch (e) {
		throw n = [e], e;
	}
})((() => {})), 
// node_modules/lucide-react/dist/esm/shared/src/utils/toKebabCase.mjs
h = (e) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(e) ? e : (e.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
// node_modules/lucide-react/dist/esm/shared/src/utils/toLucideIconData.mjs
function g(e, t, n = []) {
	if (t == null) throw Error("[lucide]: iconNode is required when icon name is used");
	return {
		name: h(e),
		size: 24,
		node: t,
		...n.length > 0 ? { aliases: n } : {}
	};
}
// node_modules/lucide-react/dist/esm/shared/src/utils/toCamelCase.mjs
var _ = (e) => {
	let t = "", n = !1;
	for (let r of e) r === "-" || r === "_" || r <= " " ? n = t.length > 0 : (t.length === 0 ? t += r.toLowerCase() : t += n ? r.toUpperCase() : r, n = !1);
	return t;
}, 
// node_modules/lucide-react/dist/esm/shared/src/utils/toPascalCase.mjs
v = (e) => {
	let t = _(e);
	return t.charAt(0).toUpperCase() + t.slice(1);
}, 
// node_modules/lucide-react/dist/esm/shared/src/utils/mergeClasses.mjs
y = (...e) => {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) if (typeof n == "string") for (let e of n.split(/\s+/)) e && t.add(e);
	return [...t].join(" ");
}, 
// node_modules/lucide-react/dist/esm/shared/src/build/defaultAttributes.mjs
b = {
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
function x(e) {
	return e != null;
}
function S(e, t = {}) {
	let n = t.attributeNames ?? {}, r = (e) => n[e] ?? e, i = e.size ?? e.width ?? b.width, a = e.size ?? e.height ?? b.height, o = e.aliases?.filter((e) => typeof e == "string" && e.trim() !== "").map((e) => `lucide-${e}`) ?? [], s = [...e.name ? [`lucide-${e.name}`] : [], ...o], c = t.className?.split(" ").filter(Boolean) ?? [], l = t.includeDefaultClasses === !1 ? y(...c) : y("lucide", ...s, ...c), u = t.strokeWidth ?? b["stroke-width"];
	if (t.absoluteStrokeWidth) {
		let n = Number(u) * Number(e.size ?? e.width ?? b.width) / Number(t.size ?? t.width ?? b.width);
		Number.isFinite(n) && (u = n);
	}
	return [
		"svg",
		{
			...Object.entries(b).reduce((e, [t, n]) => (e[r(t)] = n, e), {}),
			..."color" in t && t.color && { [r("stroke")]: t.color },
			..."size" in t && x(t.size) && {
				[r("width")]: t.size,
				[r("height")]: t.size
			},
			..."width" in t && x(t.width) && { [r("width")]: t.width },
			..."height" in t && x(t.height) && { [r("height")]: t.height },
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
function C(e, t = {}) {
	return S(e, {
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
var w = (e) => {
	if (typeof e != "object" || !e) return !1;
	for (let t in e) if (Object.prototype.hasOwnProperty.call(e, t) && (t.startsWith("aria-") || t === "role" || t === "title") && e[t] != null) return !0;
	return !1;
};
// node_modules/lucide-react/dist/esm/context.mjs
m();
var T = (0, p.createContext)({});
// node_modules/lucide-react/dist/esm/Icon.mjs
m();
var E = (0, p.forwardRef)(({ color: e, size: t, width: n, height: r, strokeWidth: i, absoluteStrokeWidth: a, nonScalingStroke: o, className: s = "", children: c, iconNode: l = [], icon: u = {
	node: l,
	aliases: [],
	size: 24
}, ...d }, f) => {
	let { size: m = 24, strokeWidth: h = 2, absoluteStrokeWidth: g = !1, nonScalingStroke: _ = !1, color: v = "currentColor", className: b = "" } = (0, p.useContext)(T) ?? {}, x = w(d), [S, E, D = []] = C(u, {
		color: e ?? v,
		width: n ?? t ?? m,
		height: r ?? t ?? m,
		strokeWidth: i ?? h,
		absoluteStrokeWidth: a ?? g,
		nonScalingStroke: o ?? _,
		className: y(b, s),
		hasA11yProp: x,
		attributes: d
	});
	return (0, p.createElement)(S, {
		ref: f,
		...E
	}, [...D.map(([e, t]) => (0, p.createElement)(e, t)), ...Array.isArray(c) ? c : [c]]);
});
// node_modules/lucide-react/dist/esm/createLucideIcon.mjs
m();
function D(e, t = [], n = []) {
	let r = typeof e == "string" ? g(e, t, n) : e, i = (0, p.forwardRef)(({ className: e, ...t }, n) => (0, p.createElement)(E, {
		ref: n,
		icon: r,
		className: e,
		...t
	}));
	return r.name && (i.displayName = v(r.name)), i;
}
// node_modules/lucide-react/dist/esm/icons/activity.mjs
var O = {
	name: "activity",
	size: 24,
	node: [["path", {
		d: "M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2",
		key: "169zse"
	}]]
};
O.node;
var k = D(O), 
// node_modules/lucide-react/dist/esm/icons/arrow-down.mjs
A = {
	name: "arrow-down",
	size: 24,
	node: [["path", {
		d: "M12 5v14",
		key: "s699le"
	}], ["path", {
		d: "m19 12-7 7-7-7",
		key: "1idqje"
	}]]
};
A.node;
var j = D(A), 
// node_modules/lucide-react/dist/esm/icons/arrow-up-down.mjs
M = {
	name: "arrow-up-down",
	size: 24,
	node: [
		["path", {
			d: "m21 16-4 4-4-4",
			key: "f6ql7i"
		}],
		["path", {
			d: "M17 20V4",
			key: "1ejh1v"
		}],
		["path", {
			d: "m3 8 4-4 4 4",
			key: "11wl7u"
		}],
		["path", {
			d: "M7 4v16",
			key: "1glfcx"
		}]
	]
};
M.node;
var N = D(M), 
// node_modules/lucide-react/dist/esm/icons/arrow-up-right.mjs
P = {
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
P.node;
var F = D(P), 
// node_modules/lucide-react/dist/esm/icons/arrow-up.mjs
I = {
	name: "arrow-up",
	size: 24,
	node: [["path", {
		d: "m5 12 7-7 7 7",
		key: "hav0vg"
	}], ["path", {
		d: "M12 19V5",
		key: "x0mq9r"
	}]]
};
I.node;
var L = D(I), 
// node_modules/lucide-react/dist/esm/icons/book-open.mjs
R = {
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
R.node;
var z = D(R), 
// node_modules/lucide-react/dist/esm/icons/calendar-clock.mjs
B = {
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
B.node;
var V = D(B), 
// node_modules/lucide-react/dist/esm/icons/chart-column.mjs
H = {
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
H.node;
var U = D(H), 
// node_modules/lucide-react/dist/esm/icons/check.mjs
W = {
	name: "check",
	size: 24,
	node: [["path", {
		d: "M20 6 9 17l-5-5",
		key: "1gmf2c"
	}]]
};
W.node;
var G = D(W), 
// node_modules/lucide-react/dist/esm/icons/chevron-down.mjs
K = {
	name: "chevron-down",
	size: 24,
	node: [["path", {
		d: "m6 9 6 6 6-6",
		key: "qrunsl"
	}]]
};
K.node;
var ee = D(K), 
// node_modules/lucide-react/dist/esm/icons/chevron-up.mjs
te = {
	name: "chevron-up",
	size: 24,
	node: [["path", {
		d: "m18 15-6-6-6 6",
		key: "153udz"
	}]]
};
te.node;
var ne = D(te), 
// node_modules/lucide-react/dist/esm/icons/circle-check.mjs
re = {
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
re.node;
var ie = D(re), 
// node_modules/lucide-react/dist/esm/icons/circle-pause.mjs
ae = {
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
ae.node;
var oe = D(ae), 
// node_modules/lucide-react/dist/esm/icons/circle-stop.mjs
se = {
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
se.node;
var ce = D(se), 
// node_modules/lucide-react/dist/esm/icons/copy.mjs
q = {
	name: "copy",
	size: 24,
	node: [["rect", {
		width: "14",
		height: "14",
		x: "8",
		y: "8",
		rx: "2",
		ry: "2",
		key: "17jyea"
	}], ["path", {
		d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",
		key: "zix9uf"
	}]]
};
q.node;
var le = D(q), 
// node_modules/lucide-react/dist/esm/icons/file-search.mjs
ue = {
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
ue.node;
var J = D(ue), 
// node_modules/lucide-react/dist/esm/icons/flask-conical.mjs
de = {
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
de.node;
var fe = D(de), 
// node_modules/lucide-react/dist/esm/icons/funnel.mjs
pe = {
	name: "funnel",
	size: 24,
	node: [["path", {
		d: "M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z",
		key: "sc7q7i"
	}]],
	aliases: ["filter"]
};
pe.node;
var me = D(pe), 
// node_modules/lucide-react/dist/esm/icons/git-compare-arrows.mjs
he = {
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
he.node;
var ge = D(he), 
// node_modules/lucide-react/dist/esm/icons/loader-circle.mjs
_e = {
	name: "loader-circle",
	size: 24,
	node: [["path", {
		d: "M21 12a9 9 0 1 1-6.219-8.56",
		key: "13zald"
	}]],
	aliases: ["loader-2"]
};
_e.node;
var ve = D(_e), 
// node_modules/lucide-react/dist/esm/icons/message-circle.mjs
ye = {
	name: "message-circle",
	size: 24,
	node: [["path", {
		d: "M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719",
		key: "1sd12s"
	}]]
};
ye.node;
var be = D(ye), 
// node_modules/lucide-react/dist/esm/icons/minus.mjs
xe = {
	name: "minus",
	size: 24,
	node: [["path", {
		d: "M5 12h14",
		key: "1ays0h"
	}]]
};
xe.node;
var Se = D(xe), 
// node_modules/lucide-react/dist/esm/icons/play.mjs
Ce = {
	name: "play",
	size: 24,
	node: [["path", {
		d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
		key: "10ikf1"
	}]]
};
Ce.node;
var we = D(Ce), 
// node_modules/lucide-react/dist/esm/icons/radar.mjs
Te = {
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
Te.node;
var Ee = D(Te), 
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
var tt = D(et), 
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
var rt = D(nt), 
// node_modules/lucide-react/dist/esm/icons/search.mjs
it = {
	name: "search",
	size: 24,
	node: [["path", {
		d: "m21 21-4.34-4.34",
		key: "14j7rj"
	}], ["circle", {
		cx: "11",
		cy: "11",
		r: "8",
		key: "4ej97u"
	}]]
};
it.node;
var at = D(it), 
// node_modules/lucide-react/dist/esm/icons/shield-check.mjs
ot = {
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
ot.node;
var st = D(ot), 
// node_modules/lucide-react/dist/esm/icons/shield-exclamation-point.mjs
ct = {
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
ct.node;
var lt = D(ct), 
// node_modules/lucide-react/dist/esm/icons/shield-off.mjs
ut = {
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
ut.node;
var dt = D(ut), 
// node_modules/lucide-react/dist/esm/icons/square-check.mjs
ft = {
	name: "square-check",
	size: 24,
	node: [["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2",
		key: "afitv7"
	}], ["path", {
		d: "m16 9-5.5 5.5L8 12",
		key: "xofnsj"
	}]],
	aliases: ["check-square-2"]
};
ft.node;
var pt = D(ft), 
// node_modules/lucide-react/dist/esm/icons/triangle-exclamation-point.mjs
mt = {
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
mt.node;
var ht = D(mt), 
// node_modules/lucide-react/dist/esm/icons/volume-x.mjs
gt = {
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
gt.node;
var _t = D(gt), 
// node_modules/lucide-react/dist/esm/icons/x.mjs
vt = {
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
vt.node;
var yt = D(vt), 
// node_modules/lucide-react/dist/esm/icons/zap.mjs
bt = {
	name: "zap",
	size: 24,
	node: [["path", {
		d: "M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z",
		key: "1ozidm"
	}]]
};
bt.node;
var xt = D(bt), 
// \0acahti-host/router
St = /* @__PURE__ */ n({}, 2);
import * as Ct from "/_plugin-sdk/router.js";
r(St, Ct);
// \0acahti-host/events
var wt = /* @__PURE__ */ n({}, 2);
import * as Tt from "/_plugin-sdk/events.js";
r(wt, Tt);
// \0acahti-host/sonner
var Et = /* @__PURE__ */ n({}, 2);
import * as en from "/_plugin-sdk/sonner.js";
r(Et, en);
// src/api.ts
var tn = "/api/plugins/mothowl";
async function nn(e, t) {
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
function rn() {
	return nn(`${tn}/overview`);
}
function an() {
	return nn(`${tn}/playbooks`);
}
function on() {
	return nn(`${tn}/omni`);
}
function sn() {
	return nn(`${tn}/runner`);
}
function cn(e) {
	return nn(`${tn}/runner`, {
		method: "PUT",
		body: JSON.stringify(e)
	});
}
function ln() {
	return nn(`${tn}/runner/test`, {
		method: "POST",
		body: JSON.stringify({})
	});
}
function un(e) {
	return nn(`${tn}/schedules/${encodeURIComponent(e)}/run`, {
		method: "POST",
		body: JSON.stringify({})
	});
}
function dn() {
	return nn(`${tn}/agents`);
}
function fn() {
	return nn(`${tn}/inspect/run`, {
		method: "POST",
		body: JSON.stringify({})
	});
}
function pn() {
	return nn(`${tn}/optimize/run`, {
		method: "POST",
		body: JSON.stringify({})
	});
}
function mn() {
	return nn(`${tn}/omni/sync`, {
		method: "POST",
		body: JSON.stringify({})
	});
}
function hn(e) {
	return nn(`${tn}/logs/drilldown`, {
		method: "POST",
		body: JSON.stringify(e)
	});
}
function gn(e) {
	return nn(`${tn}/anomalies/mute`, {
		method: "POST",
		body: JSON.stringify(e)
	});
}
function _n(e) {
	return nn(`${tn}/rpc/mothowl_guard_check`, {
		method: "POST",
		body: JSON.stringify({ action: e })
	});
}
function vn(e) {
	return nn(`${tn}/omni/settings`, {
		method: "PUT",
		body: JSON.stringify(e)
	});
}
// \0acahti-host/i18n
var yn = /* @__PURE__ */ n({}, 2);
import * as bn from "/_plugin-sdk/i18n.js";
r(yn, bn);
var xn = {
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
	fleetQueued: "Queued {count}",
	loadError: "Failed to load",
	tableNoMatches: "No matching rows.",
	tableClearFilters: "Clear filters",
	tableNoOpenRows: "No open rows right now ({total} total).",
	tableShowAll: "Show all ({total})",
	tableMoreGroups: "More groups",
	tableGroupTabs: "Group tabs",
	tableCopySelected: "Copy selected",
	tableCopiedRows: "Copied {n} rows.",
	planSelected: "{n} selected",
	planClearSelection: "Clear selection",
	planSelectPage: "Select all rows on this page",
	planSelectRow: "Select row {id}",
	statusFilterOpen: "Open",
	statusPendingOpen: "Pending",
	statusDrifted: "Drifted",
	statusCompliant: "Compliant",
	statusVolumeBreach: "High volume",
	statusVolumeNormal: "Normal",
	statusWatching: "Watching",
	statusEnabled: "Enabled",
	statusDisabled: "Disabled",
	filterAllStatuses: "All statuses",
	filterAllTargets: "All targets",
	filterAllLevels: "All tiers",
	filterAllAgents: "All agents",
	filterAllSources: "All sources",
	filterAllApps: "All apps",
	filterAllRules: "All rules",
	filterAllGroups: "All groups",
	filterAllBranches: "All branches",
	filterAllPolicies: "All issues",
	filterAllRepos: "All repos",
	filterNoRule: "No rule",
	agentKindItem: "Linked item",
	agentKindSession: "Owl session",
	fleetAgentDefault: "Default",
	colDomain: "Domain",
	colRef: "Ref",
	colTask: "Task",
	colSource: "Source",
	colGroup: "Instance / Group",
	colRevision: "Revision",
	colReleasedAt: "Released",
	colScheduleName: "Schedule",
	colCron: "Cron",
	searchAnomalies: "Search target, anomaly, or ref…",
	searchDispatches: "Search dispatch, target, or ref…",
	searchFingerprints: "Search app, template, or fingerprint…",
	searchProbes: "Search check or summary…",
	searchRepos: "Search repo, branch, or issue…",
	actionBatchMute14d: "Mute 14d"
}, Sn = {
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
	fleetQueued: "排队 {count}",
	loadError: "加载失败",
	tableNoMatches: "没有符合筛选条件的记录。",
	tableClearFilters: "清除筛选",
	tableNoOpenRows: "当前没有未关闭记录（共 {total} 条）。",
	tableShowAll: "查看全部 ({total})",
	tableMoreGroups: "更多分组",
	tableGroupTabs: "分组筛选",
	tableCopySelected: "复制所选",
	tableCopiedRows: "已复制 {n} 行。",
	planSelected: "已选 {n} 项",
	planClearSelection: "取消选择",
	planSelectPage: "选择当前页全部行",
	planSelectRow: "选择行 {id}",
	statusFilterOpen: "未关闭",
	statusPendingOpen: "待处理",
	statusDrifted: "存在漂移",
	statusCompliant: "合规",
	statusVolumeBreach: "超阈值",
	statusVolumeNormal: "正常",
	statusWatching: "观察中",
	statusEnabled: "启用中",
	statusDisabled: "已停用",
	filterAllStatuses: "全部状态",
	filterAllTargets: "全部目标",
	filterAllLevels: "全部级别",
	filterAllAgents: "全部关联",
	filterAllSources: "全部来源",
	filterAllApps: "全部应用",
	filterAllRules: "全部规则",
	filterAllGroups: "全部分组",
	filterAllBranches: "全部分支",
	filterAllPolicies: "全部问题",
	filterAllRepos: "全部仓库",
	filterNoRule: "无豁免规则",
	agentKindItem: "关联事项",
	agentKindSession: "Owl 会话",
	fleetAgentDefault: "默认",
	colDomain: "领域",
	colRef: "编号",
	colTask: "任务",
	colSource: "来源",
	colGroup: "实例 / 分组",
	colRevision: "版本 / SHA",
	colReleasedAt: "发布时间",
	colScheduleName: "任务名称",
	colCron: "Cron",
	searchAnomalies: "筛选目标、描述或编号…",
	searchDispatches: "筛选派发、目标或编号…",
	searchFingerprints: "筛选应用、模板或指纹…",
	searchProbes: "筛选探针或异常说明…",
	searchRepos: "筛选仓库、分支或合规问题…",
	actionBatchMute14d: "批量静默 14 天"
}, 
// \0acahti-host/jsx-runtime
Y = /* @__PURE__ */ n({}, 2);
import * as Cn from "/_plugin-sdk/jsx-runtime.js";
// src/i18n/index.tsx
r(Y, Cn), m();
var wn = {
	en: xn,
	zh: Sn
}, Tn = (0, p.createContext)((e) => xn[e] ?? e);
function En({ children: e }) {
	let t = (0, yn.useLocale)() === "zh" ? wn.zh : wn.en, n = (0, p.useCallback)((e, n) => {
		let r = t[e] ?? xn[e] ?? e;
		if (n) for (let [e, t] of Object.entries(n)) r = r.replaceAll(`{${e}}`, String(t));
		return r;
	}, [t]);
	return /* @__PURE__ */ (0, Y.jsx)(Tn.Provider, {
		value: n,
		children: e
	});
}
function er() {
	return (0, p.useContext)(Tn);
}
// src/context.tsx
m();
var tr = (0, p.createContext)(null);
function nr({ children: e }) {
	let t = er(), [n, r] = (0, p.useState)(null), [i, a] = (0, p.useState)(null), [o, s] = (0, p.useState)(null), [c, l] = (0, p.useState)(null), [u, d] = (0, p.useState)(!0), [f, m] = (0, p.useState)(""), [h, g] = (0, p.useState)(""), _ = (0, p.useCallback)(async () => {
		try {
			l(await dn()), g("");
		} catch (e) {
			g(e.message);
		}
	}, []), v = (0, p.useCallback)(async () => {
		try {
			let [e, t, n] = await Promise.all([
				rn(),
				on().catch(() => null),
				sn().catch(() => null)
			]);
			r(e), t && a(t), n ? s(n) : e.runner && s(e.runner), m("");
		} catch (e) {
			m(e.message || "unknown error");
		} finally {
			d(!1);
		}
	}, []);
	(0, p.useEffect)(() => {
		v();
	}, [v]), (0, wt.useEvents)((e) => {
		e.type === "work.updated" ? _() : e.type === wt.HUB_RESET && (_(), v());
	}), (0, p.useEffect)(() => {
		if (!n?.busy_op) return;
		let e = window.setInterval(() => {
			document.visibilityState === "visible" && v();
		}, 3e3);
		return () => window.clearInterval(e);
	}, [n?.busy_op, v]), (0, p.useEffect)(() => {
		_();
		let e = window.setInterval(() => {
			document.visibilityState === "visible" && _();
		}, 5e3);
		return () => window.clearInterval(e);
	}, [_]);
	let y = (0, p.useCallback)(async () => {
		try {
			await fn(), Et.toast.success(t("toastInspectStarted")), await v();
		} catch (e) {
			Et.toast.error(t("toastError", { msg: e.message }));
		}
	}, [v, t]), b = (0, p.useCallback)(async () => {
		try {
			await pn(), Et.toast.success(t("toastOptimizeStarted")), await v();
		} catch (e) {
			Et.toast.error(t("toastError", { msg: e.message }));
		}
	}, [v, t]), x = (0, p.useCallback)(async () => {
		try {
			await mn(), Et.toast.success(t("toastOmniStarted")), await v();
		} catch (e) {
			Et.toast.error(t("toastError", { msg: e.message }));
		}
	}, [v, t]), S = (0, p.useCallback)(async (e) => {
		try {
			let n = i?.settings.dismiss_cooldown_days ?? 14;
			await gn({
				task_id: e.id,
				dedup_key: e.dedup_key,
				days: n
			}), Et.toast.success(t("toastMuted", { days: n })), await v();
		} catch (e) {
			Et.toast.error(t("toastError", { msg: e.message }));
		}
	}, [
		i?.settings.dismiss_cooldown_days,
		v,
		t
	]);
	return /* @__PURE__ */ (0, Y.jsx)(tr.Provider, {
		value: {
			overview: n,
			omni: i,
			runner: o,
			agents: c,
			loading: u,
			error: f,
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
function rr() {
	let e = (0, p.useContext)(tr);
	if (!e) throw Error("useMothowlData must be used inside MothowlDataProvider");
	return e;
}
// \0acahti-host/approvals
var ir = /* @__PURE__ */ n({}, 2);
import * as ar from "/_plugin-sdk/approvals.js";
r(ir, ar);
// \0acahti-host/items
var or = /* @__PURE__ */ n({}, 2);
import * as sr from "/_plugin-sdk/items.js";
r(or, sr);
// \0acahti-host/track
var cr = /* @__PURE__ */ n({}, 2);
import * as lr from "/_plugin-sdk/track.js";
r(cr, lr);
// src/acahti-item.ts
var ur = /^I-([1-9][0-9]*)$/i;
function dr(e) {
	return typeof e.item_id == "number" && e.item_id > 0 ? e.item_id : fr(e.ref);
}
function fr(e) {
	let t = e.match(ur);
	return t ? Number.parseInt(t[1], 10) : null;
}
// \0acahti-host/react-dom
var pr = /* @__PURE__ */ n({}, 2);
import * as mr from "/_plugin-sdk/react-dom.js";
r(pr, mr);
// node_modules/@floating-ui/utils/dist/floating-ui.utils.dom.mjs
function hr() {
	return typeof window < "u";
}
function gr(e) {
	return yr(e) ? (e.nodeName || "").toLowerCase() : "#document";
}
function _r(e) {
	var t;
	return (e == null || (t = e.ownerDocument) == null ? void 0 : t.defaultView) || window;
}
function vr(e) {
	return ((yr(e) ? e.ownerDocument : e.document) || window.document)?.documentElement;
}
function yr(e) {
	return hr() ? e instanceof Node || e instanceof _r(e).Node : !1;
}
function br(e) {
	return hr() ? e instanceof Element || e instanceof _r(e).Element : !1;
}
function xr(e) {
	return hr() ? e instanceof HTMLElement || e instanceof _r(e).HTMLElement : !1;
}
function Sr(e) {
	return !hr() || typeof ShadowRoot > "u" ? !1 : e instanceof ShadowRoot || e instanceof _r(e).ShadowRoot;
}
function Cr(e) {
	let { overflow: t, overflowX: n, overflowY: r, display: i } = si(e);
	return /auto|scroll|overlay|hidden|clip/.test(t + r + n) && i !== "inline" && i !== "contents";
}
function wr(e) {
	return /^(table|td|th)$/.test(gr(e));
}
var Tr = [":popover-open", ":modal"];
function Er(e) {
	if (typeof e.matches != "function") return !1;
	for (let t = 0; t < Tr.length;) try {
		if (e.matches(Tr[t])) return !0;
		t++;
	} catch {
		Tr.splice(t, 1);
	}
	return !1;
}
var ei = /transform|translate|scale|rotate|perspective|filter/, ti = /paint|layout|strict|content/, ni = (e) => !!e && e !== "none", ri;
function ii(e) {
	let t = br(e) ? si(e) : e;
	return ni(t.transform) || ni(t.translate) || ni(t.scale) || ni(t.rotate) || ni(t.perspective) || !ai() && (ni(t.backdropFilter) || ni(t.filter)) || ei.test(t.willChange || "") || ti.test(t.contain || "");
}
function ai() {
	return ri ??= typeof CSS < "u" && CSS.supports && CSS.supports("-webkit-backdrop-filter", "none");
}
function oi(e) {
	return /^(html|body|#document)$/.test(gr(e));
}
function si(e) {
	return _r(e).getComputedStyle(e);
}
function ci(e) {
	return br(e) ? {
		scrollLeft: e.scrollLeft,
		scrollTop: e.scrollTop
	} : {
		scrollLeft: e.scrollX,
		scrollTop: e.scrollY
	};
}
function li(e) {
	if (gr(e) === "html") return e;
	let t = e.assignedSlot || e.parentNode || Sr(e) && e.host || vr(e);
	return Sr(t) ? t.host : t;
}
function ui(e) {
	let t = li(e);
	return oi(t) ? (e.ownerDocument || e).body || vr(e) : xr(t) && Cr(t) ? t : ui(t);
}
function di(e, t, n) {
	t === void 0 && (t = []), n === void 0 && (n = !0);
	let r = ui(e), i = r === e.ownerDocument?.body || r === vr(e), a = _r(r);
	if (i) {
		let e = fi(a);
		return t.concat(a, a.visualViewport || [], r && Cr(r) ? r : [], e && n ? di(e) : []);
	}
	return t.concat(r, di(r, [], n));
}
function fi(e) {
	return e.parent && Object.getPrototypeOf(e.parent) ? e.frameElement : null;
}
// node_modules/@base-ui/utils/safeReact.mjs
m();
var pi = { ...p };
// node_modules/@base-ui/utils/useRefWithInit.mjs
m();
var mi = {};
function hi(e, t) {
	let n = p.useRef(mi);
	return n.current === mi && (n.current = e(t)), n;
}
// node_modules/@base-ui/utils/useStableCallback.mjs
var gi = pi.useInsertionEffect, _i = gi && gi !== pi.useLayoutEffect ? gi : (e) => e();
function X(e) {
	let t = hi(vi).current;
	return t.next = e, _i(t.effect), t.trampoline;
}
function vi() {
	let e = {
		next: void 0,
		callback: yi,
		trampoline: (...t) => e.callback?.(...t),
		effect: () => {
			e.callback = e.next;
		}
	};
	return e;
}
function yi() {}
// node_modules/@base-ui/utils/useIsoLayoutEffect.mjs
m();
var Z = typeof document < "u" ? p.useLayoutEffect : () => {};
// node_modules/@base-ui/utils/mergeObjects.mjs
function bi(e, t) {
	if (e && !t) return e;
	if (!e && t) return t;
	if (e || t) return {
		...e,
		...t
	};
}
// node_modules/@base-ui/react/merge-props/mergeProps.mjs
var xi = {};
function Si(e, t, n, r, i) {
	if (!n && !r && !i && !e) return Ci(t);
	let a = Ci(e);
	return t && (a = wi(a, t)), n && (a = wi(a, n)), r && (a = wi(a, r)), i && (a = wi(a, i)), a;
}
function Ci(e) {
	if (Ei(e)) return { ...e(xi) };
	let t = { ...e };
	for (let e in t) {
		let n = t[e];
		Ti(e, n) && (t[e] = ea(n));
	}
	return t;
}
function wi(e, t) {
	return Ei(t) ? t(e) : function(e, t) {
		if (!t) return e;
		for (let n in t) {
			let r = t[n];
			switch (n) {
				case "style":
					e[n] = bi(e.style, r);
					break;
				case "className":
					e[n] = na(e.className, r);
					break;
				default: e[n] = Ti(n, r) ? ea(r, e[n]) : r;
			}
		}
		return e;
	}(e, t);
}
function Ti(e, t) {
	if (!e.startsWith("on")) return !1;
	let n = e.charCodeAt(2);
	return n >= 65 && n <= 90 && (typeof t == "function" || t === void 0);
}
function Ei(e) {
	return typeof e == "function";
}
function ea(e, t) {
	return e ? (...n) => {
		let r = n[0], i = typeof r == "object" && r && "nativeEvent" in r ? ta(r) : null, a = e(...n);
		return t && !i?.baseUIHandlerPrevented && t(...n), a;
	} : t;
}
function ta(e) {
	return e.preventBaseUIHandler = () => {
		e.baseUIHandlerPrevented = !0;
	}, e;
}
function na(e, t) {
	return t ? e ? t + " " + e : t : e;
}
var ra = (
// node_modules/@base-ui/utils/formatErrorMessage.mjs
function(e, t) {
	return function(n, ...r) {
		let i = new URL(e);
		return i.searchParams.set("code", n.toString()), r.forEach((e) => i.searchParams.append("args[]", e)), `${t} error #${n}; visit ${i} for the full message.`;
	};
})("https://base-ui.com/production-error", "Base UI");
// node_modules/@base-ui/react/internals/composite/root/CompositeRootContext.mjs
m();
var ia = /*#__PURE__*/ p.createContext(void 0);
function aa(e) {
	let t = p.useContext(ia);
	if (t === void 0 && !e) throw Error(ra(16));
	return t;
}
var { userAgent: oa, platform: sa, maxTouchPoints: ca } = typeof navigator > "u" ? {
	userAgent: "",
	platform: "",
	maxTouchPoints: 0
} : {
	userAgent: navigator.userAgent,
	platform: navigator.platform ?? "",
	maxTouchPoints: navigator.maxTouchPoints ?? 0
}, la = oa.toLowerCase(), ua = sa.toLowerCase(), 
// node_modules/@base-ui/utils/platform/os.mjs
da = /^i(os$|p)/.test(ua) || ua === "macintel" && ca > 1, fa = "android", pa = ua === fa || la.includes(fa), ma = !da && ua.startsWith("mac");
ua.startsWith("win"), !pa && /^(linux|chrome os)/.test(ua);
var ha = ma || da, 
// node_modules/@base-ui/utils/platform/engine.mjs
ga = typeof CSS < "u" && !!CSS.supports?.("-webkit-backdrop-filter:none");
!ga && la.includes("firefox"), !ga && la.includes("chrom");
// node_modules/@base-ui/utils/platform/screen-reader.mjs
var _a = ha, 
// node_modules/@base-ui/utils/platform/env.mjs
va = /jsdom|happydom/.test(la);
// node_modules/@base-ui/utils/owner.mjs
function ya(e) {
	return e?.ownerDocument || document;
}
// node_modules/@base-ui/utils/shadowDom.mjs
function ba(e) {
	let t;
	if (br(e)) {
		let n = e.getRootNode();
		t = Sr(n) ? n : ya(e);
	} else t = e;
	let n = t.activeElement;
	for (; n?.shadowRoot?.activeElement != null;) n = n.shadowRoot.activeElement;
	return n;
}
function Q(e, t) {
	if (!e || !t) return !1;
	let n = t.getRootNode?.();
	if (e.contains(t)) return !0;
	if (n && Sr(n)) {
		let n = t;
		for (; n;) {
			if (e === n) return !0;
			n = n.parentNode || n.host;
		}
	}
	return !1;
}
function xa(e, t) {
	let n = e;
	for (; n;) {
		if (br(n) && n.matches(t)) return n;
		n = n.assignedSlot ?? n.parentNode ?? (Sr(n) ? n.host : null);
	}
	return null;
}
function Sa(e) {
	return "composedPath" in e ? e.composedPath()[0] ?? e.target : e.target;
}
var Ca = "input:not([type='hidden']):not([disabled]),[contenteditable]:not([contenteditable='false']),textarea:not([disabled])", wa = "ArrowLeft", Ta = "ArrowRight", Ea = "ArrowUp", eo = "ArrowDown", 
// node_modules/@base-ui/react/internals/TransitionStatusDataAttributes.mjs
to = "data-starting-style", 
// node_modules/@base-ui/react/internals/stateAttributesMapping.mjs
no = { [to]: "" }, ro = { "data-ending-style": "" }, io = { transitionStatus(e) {
	return e === "starting" ? no : e === "ending" ? ro : null;
} }, 
// node_modules/@base-ui/react/utils/popups/CommonTriggerDataAttributes.mjs
ao = "data-popup-open", 
// node_modules/@base-ui/react/utils/popups/popupStateMapping.mjs
oo = { [ao]: "" }, so = {
	[ao]: "",
	"data-pressed": ""
}, co = { "data-open": "" }, lo = { "data-closed": "" }, uo = { "data-anchor-hidden": "" }, fo = { open(e) {
	return e ? oo : null;
} }, po = { open(e) {
	return e ? so : null;
} }, mo = {
	open(e) {
		return e ? co : lo;
	},
	anchorHidden(e) {
		return e ? uo : null;
	}
}, ho = {
	...mo,
	...io
}, go = "data-trigger-disabled";
// node_modules/@base-ui/react/utils/popups/element.mjs
function _o(e, t) {
	if (!br(e)) return !1;
	if (t.hasElement(e)) return !e.hasAttribute(go);
	for (let [, n] of t.entries()) if (Q(n, e)) return !n.hasAttribute(go);
	return !1;
}
function vo(e, t) {
	return t == null ? !1 : "composedPath" in e ? e.composedPath().includes(t) : e.target != null && Q(t, e.target);
}
function yo(e) {
	return e.target === e.currentTarget || vo(e.nativeEvent, e.currentTarget);
}
function bo(e) {
	return xr(e) && e.matches("input:not([type='hidden']):not([disabled]),[contenteditable]:not([contenteditable='false']),textarea:not([disabled])");
}
function xo(e) {
	return e ? e.getAttribute("role") === "combobox" && bo(e) : !1;
}
function So(e) {
	return e ? e.hasAttribute("data-base-ui-focusable") ? e : e.querySelector("[data-base-ui-focusable]") || e : null;
}
// node_modules/@base-ui/react/utils/dispatchClickWithModifiers.mjs
function Co(e, t, { detail: n = 0, pointerType: r = "" } = {}) {
	e.dispatchEvent(new (_r(e)).PointerEvent("click", {
		bubbles: !0,
		cancelable: !0,
		composed: !0,
		detail: n,
		pointerType: r,
		shiftKey: t.shiftKey,
		ctrlKey: t.ctrlKey,
		altKey: t.altKey,
		metaKey: t.metaKey
	}));
}
function wo(e = {}) {
	let { disabled: t = !1, focusableWhenDisabled: n, tabIndex: r = 0, native: i = !0, composite: a } = e, o = p.useRef(null), s = aa(!0), c = a ?? s !== void 0, { props: l } = function(e) {
		let { focusableWhenDisabled: t, disabled: n, composite: r = !1, disabledKeys: i = "all", tabIndex: a = 0, isNativeButton: o } = e, s = r && t !== !1, c = r && t === !1;
		return { props: p.useMemo(() => {
			let e = { onKeyDown(e) {
				n && t && e.key !== "Tab" && (i === "all" || e.key === " " || e.key === "Enter") && yo(e) && e.preventDefault();
			} };
			return r || (e.tabIndex = a, !o && n && (e.tabIndex = t ? a : -1)), (o && (t || s) || !o && n) && (e["aria-disabled"] = n), o && (!t || c) && (e.disabled = n), e;
		}, [
			r,
			n,
			i,
			t,
			s,
			c,
			o,
			a
		]) };
	}({
		focusableWhenDisabled: n,
		disabledKeys: e.disabledKeys,
		disabled: t,
		composite: c,
		tabIndex: r,
		isNativeButton: i
	}), u = p.useCallback(() => {
		let e = o.current;
		To(e) && c && t && l.disabled === void 0 && e.disabled && (e.disabled = !1);
	}, [
		t,
		l.disabled,
		c
	]);
	return Z(u, [u]), {
		getButtonProps: p.useCallback((e = {}) => {
			let { onClick: n, onMouseDown: r, onKeyUp: a, onKeyDown: o, onPointerDown: s, ...u } = e;
			return Si({
				onClick(e) {
					t ? yo(e) && e.preventDefault() : n?.(e);
				},
				onMouseDown(e) {
					t || r?.(e);
				},
				onKeyDown(e) {
					if (t || (ta(e), o?.(e), e.baseUIHandlerPrevented)) return;
					let n = e.target === e.currentTarget, r = e.currentTarget, a = To(r), s = !i && xr(r) && r.tagName === "A" && !!r.href, l = e.key === "Enter", u = e.key === " ", d = r.getAttribute("role"), f = d?.startsWith("menuitem") || d === "option" || d === "gridcell";
					if (n && c && u) {
						if (e.defaultPrevented && f) return;
						e.preventDefault(), (!i || a) && (e.preventBaseUIHandler(), Co(r, e));
					} else i || !n || s || !u && !l ? n && s && u && e.preventDefault() : e.defaultPrevented || (e.preventDefault(), l && (e.preventBaseUIHandler(), Co(r, e)));
				},
				onKeyUp(e) {
					t || (ta(e), a?.(e), e.target === e.currentTarget && i && c && To(e.currentTarget) && e.key === " " ? e.preventDefault() : e.baseUIHandlerPrevented || e.target !== e.currentTarget || i || c || e.defaultPrevented || e.key !== " " || (e.preventBaseUIHandler(), Co(e.currentTarget, e)));
				},
				onPointerDown(e) {
					t ? yo(e) && e.preventDefault() : s?.(e);
				}
			}, i ? { type: "button" } : { role: "button" }, l, u);
		}, [
			t,
			l,
			c,
			i
		]),
		buttonRef: X((e) => {
			o.current = e, u();
		})
	};
}
function To(e) {
	return xr(e) && e.tagName === "BUTTON";
}
// node_modules/@base-ui/utils/useMergedRefs.mjs
function Eo(e, t, n, r) {
	let i = hi(es).current;
	return (i.refs[0] !== e || i.refs[1] !== t || i.refs[2] !== n || i.refs[3] !== r) && ts(i, [
		e,
		t,
		n,
		r
	]), i.callback;
}
function es() {
	return {
		callback: null,
		cleanup: null,
		refs: []
	};
}
function ts(e, t) {
	e.refs = t, e.callback = t.every((e) => e == null) ? null : (n) => {
		if (e.cleanup &&= (e.cleanup(), null), n != null) {
			let r = Array(t.length).fill(null);
			for (let e = 0; e < t.length; e += 1) {
				let i = t[e];
				if (typeof i == "function") {
					let t = i(n);
					typeof t == "function" && (r[e] = t);
				} else typeof i == "object" && i && (i.current = n);
			}
			e.cleanup = () => {
				for (let e = 0; e < t.length; e += 1) {
					let n = t[e];
					if (typeof n == "function") {
						let t = r[e];
						typeof t == "function" ? t() : n(null);
					} else typeof n == "object" && n && (n.current = null);
				}
			};
		}
	};
}
// node_modules/@base-ui/utils/reactVersion.mjs
m(), m(), m();
var ns = parseInt(p.version, 10);
function rs(e) {
	return ns >= e;
}
// node_modules/@base-ui/utils/getReactElementRef.mjs
m();
function is(e) {
	if (!/*#__PURE__*/ p.isValidElement(e)) return null;
	let t = e.props;
	return (rs(19) ? t?.ref : e.ref) ?? null;
}
// node_modules/@base-ui/utils/empty.mjs
function as() {}
var os = Object.freeze([]), ss = Object.freeze({});
// node_modules/@base-ui/react/internals/useRenderElement.mjs
m();
function cs(e, t, n = {}) {
	var r;
	let { ref: i, props: a } = n, o = n.state ?? ss, s = typeof document < "u";
	if (n.enabled === !1) return s && Eo(null, null), null;
	let c = us(t.render), l = (
	// node_modules/@base-ui/react/utils/resolveClassName.mjs
	function(e, t) {
		return typeof e == "function" ? e(t) : e;
	})(t.className, o), u = (
	// node_modules/@base-ui/react/utils/resolveStyle.mjs
	function(e, t) {
		return typeof e == "function" ? e(t) : e;
	})(t.style, o), d = (
	// node_modules/@base-ui/react/internals/getStateAttributesProps.mjs
	function(e, t) {
		let n = {};
		for (let r in e) {
			let i = e[r];
			if (t?.hasOwnProperty(r)) {
				let e = t[r](i);
				e != null && Object.assign(n, e);
			} else i && (n[`data-${r.toLowerCase()}`] = i === !0 ? "" : i.toString());
		}
		return n;
	})(o, n.stateAttributesMapping), f = a ? {
		...d,
		...(r = a, Array.isArray(r) ? function(e) {
			if (e.length === 0) return xi;
			if (e.length === 1) return Ci(e[0]);
			let t = Ci(e[0]);
			for (let n = 1; n < e.length; n += 1) t = wi(t, e[n]);
			return t;
		}(r) : Si(void 0, r))
	} : d;
	return s && (f.ref = Array.isArray(i) ? function(e) {
		let t = hi(es).current;
		return function(e, t) {
			return e.refs.length !== t.length || e.refs.some((e, n) => e !== t[n]);
		}(t, e) && ts(t, e), t.callback;
	}([
		f.ref,
		is(c),
		...i
	]) : Eo(f.ref, is(c), i)), l !== void 0 && (f.className = na(f.className, l)), u !== void 0 && (f.style = bi(f.style, u)), function(e, t, n, r) {
		if (t) {
			if (typeof t == "function") return t(n, r);
			let e = Si(n, t.props);
			return e.ref = n.ref, /*#__PURE__*/ p.cloneElement(t, e);
		}
		return e === "button" ? /*#__PURE__*/ (0, p.createElement)("button", {
			type: "button",
			...n,
			key: n.key
		}) : e === "img" ? /*#__PURE__*/ (0, p.createElement)("img", {
			alt: "",
			...n,
			key: n.key
		}) : /*#__PURE__*/ p.createElement(e, n);
	}(e, c, f, o);
}
var ls = Symbol.for("react.lazy");
function us(e) {
	if (e?.$$typeof !== ls) return e;
	let t;
	return p.Children.forEach(e, (e) => {
		t ??= e;
	}), /*#__PURE__*/ p.isValidElement(t) ? t : e;
}
// node_modules/@base-ui/react/button/Button.mjs
m();
var ds = /*#__PURE__*/ p.forwardRef(function(e, t) {
	let { render: n, className: r, disabled: i = !1, focusableWhenDisabled: a = !1, nativeButton: o = !0, style: s, ...c } = e, { getButtonProps: l, buttonRef: u } = wo({
		disabled: i,
		focusableWhenDisabled: a,
		native: o
	});
	return cs("button", e, {
		state: { disabled: i },
		ref: [t, u],
		props: [c, l]
	});
});
// node_modules/clsx/dist/clsx.mjs
function fs(e) {
	var t, n, r = "";
	if (typeof e == "string" || typeof e == "number") r += e;
	else if (typeof e == "object") {
		if (Array.isArray(e)) {
			var i = e.length;
			for (t = 0; t < i; t++) e[t] && (n = fs(e[t])) && (r && (r += " "), r += n);
		} else for (n in e) e[n] && (r && (r += " "), r += n);
	}
	return r;
}
// node_modules/class-variance-authority/dist/index.mjs
var ps = (e) => typeof e == "boolean" ? `${e}` : e === 0 ? "0" : e, ms = function() {
	for (var e, t, n = 0, r = "", i = arguments.length; n < i; n++) (e = arguments[n]) && (t = fs(e)) && (r && (r += " "), r += t);
	return r;
}, 
// node_modules/cn/dist/tables.js
hs = 48, gs = (e, t = 0) => {
	let n = new Int32Array(e.length);
	for (let r = 0; r < e.length; r++) n[r] = e.charCodeAt(r) - hs - t;
	return n;
}, _s = (e) => {
	let t = new Int32Array(e.length + 1);
	for (let n = 0; n < e.length; n++) t[n + 1] = t[n] + e[n];
	return t;
}, vs = (e) => {
	let t = new Int32Array(e.length), n = 0;
	for (let r = 0; r < e.length; r++) {
		let i = e.charCodeAt(r) - hs;
		n += i >>> 1 ^ -(i & 1), t[r] = n;
	}
	return t;
}, ys = [], bs = _s(gs("E0500002005282000000002000150000020021820000011200000003022202000300004200120000200420001200021200301200010400162000010000220021010:2192001200220012000220012000200200200400010200040000000000400200108200110100000022010313000162002000020020012020080213000228200000000082000000000120002000120020020040101020300130001001010")), xs = _s(gs(":11111111211111119311546544411119731869:671397415686432441111111111161114151214313433415:78311132233313187211117221449443411141111151152226611131111112212518142224214215421421542142424242516171151615616347111111111197911327451111111111111111111113134714133513411111311111111111111111111112444411111342312715245411117:3")), Ss = (() => {
	let e = bs.length - 1, t = new Int32Array(e);
	for (let n = e - 1; n >= 0; n--) {
		let e = 1, r = n + 1;
		for (let i = bs[n]; i < bs[n + 1]; i++) e += t[r], r += t[r];
		t[n] = e;
	}
	let n = new Int32Array(bs[e]), r = 0;
	for (let i = 0; i < e; i++) {
		let e = i + 1;
		for (let a = bs[i]; a < bs[i + 1]; a++) n[r++] = e, e += t[e];
	}
	return n;
})(), Cs = gs("02000000000000900<=0?000B000F00F00ŏI0J0LNPRTVX0000]_a00000000000000000000000rst0000000zŏ00000000000ŏ0000000ŏ00000000000000000000000000000000000000000000000000000000000000Ë000000000000000000000Þ000000000000000000ð0000000ø0ùúûüýþÿĀāĂăĄąĆ000000000000000000000000000000000000000000ħ0ĨĪ00000000000000000000ļĽ00000Ŭ000000", 1), ws = _s(gs("123333359346463635126536711576")), Ts = gs("93203242332583253248325D>E?F@03263243255B:032523853:0325B:8GA032542H<C=12727B:0328432553;D>E?3257D>032585:0325B:;0328B:032"), Es = gs("012113445661666666789111:5;;;;;;;;444;;;:62999<1161=62>>?61:21@ABCD4446996:64E:::;:?::64:F114GHHIHHHHIHH1HH1HH1HHHHHH::EEJ4444::EE4444441691;644444114244444:;K6666555555555555555999666664444444444444444444444226?6:66644L9M?D:111::::6DE199"), ec = vs("020200202020020020020020020020200200200200200200200002020202001003040106000200200200200200200200200200200200200200200200200200200200200200200200200200200200020020020020020020002020200202002002002002002002002002002020002002020020200220200200200200200200200200200200020020020000200020002000200200200020020020002000200200200020020202002020202000200200020022000200200020020002002000200220002002000200W0Z00020020002002020002002000200g0j0002002000200200020020002002000200200020020002000200002000002002002002002000200020000200002002002002002002002020020020200200200200200200200200202020020020020020020020020002002002020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020002002002002002002000200200200200200200200200200020202020002000200020002002002002000020200200"), tc = (() => {
	let e = (/* @__PURE__ */ new Int32Array(319)).fill(-1), t = vs("02422242:222222242224222242442222222422222244442242226224222426222422442462222422622222222626222462242622422622422424242422222222422222222242422222222222222222622442224222222222222224424442262222222222222222222226224222424242422224422422422222"), n = vs("02222222222222222222202222222222222222222222221422222222222222222222222222222222222Y\\222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222221422222222222222222222222222222222222222Ŀł222222222222222222");
	for (let r = 0; r < t.length; r++) e[t[r]] = n[r];
	return e;
})(), nc = "container |break-after- all auto avoid avoid-page column left page right|break-before- all auto avoid avoid-page column left page right|break-inside-a uto void void-column void-page|box-decoration- clone slice|box- border content| contents flow-root hidden table table-caption table-cell table-column table-column-group table-footer-group table-header-group table-row table-row-group| not-sr-only sr-only|float- end left none right start|clear- both end left none right start|isolat e ion-auto|overflow- auto clip hidden scroll visible|overflow-x- auto clip hidden scroll visible|overflow-y- auto clip hidden scroll visible|overscroll- auto contain none|overscroll-x- auto contain none|overscroll-y- auto contain none| absolute fixed relative static sticky| collapse invisible visible|justify- around baseline between center center-safe end end-safe evenly normal start stretch|justify-items- center center-safe end end-safe normal start stretch|justify-self- auto center center-safe end end-safe start stretch|items- baseline baseline-last center center-safe end end-safe start stretch|self- auto baseline baseline-last center center-safe end end-safe start stretch|place-content- around baseline between center center-safe end end-safe evenly start stretch|place-items- baseline center center-safe end end-safe start stretch|place-self- auto center center-safe end end-safe start stretch| antialiased subpixel-antialiased| italic not-italic|normal-nums |ordinal |slashed-zero | lining-nums oldstyle-nums| proportional-nums tabular-nums| diagonal-fractions stacked-fractions| no-underline overline| capitalize lowercase normal-case uppercase|truncate |whitespace- break-spaces normal nowrap pre pre-line pre-wrap|break- all keep normal words|wrap- anywhere break-word normal|hyphens- auto manual none|mix-blend- color color-burn color-dodge darken difference exclusion hard-light hue lighten luminosity multiply normal overlay plus-darker plus-lighter saturation screen soft-light|table- auto fixed|caption- bottom top|backface- hidden visible|appearance- auto none|scheme- dark light light-dark normal only-dark only-light|field-sizing- content fixed|pointer-events- auto none|resize  -none -x -y|snap- align-none center end start|snap- always normal|snap- both none x y|snap- mandatory proximity|touch- auto manipulation none|touch-pan- left right x|touch-pan- down up y|touch-pinch-zoom |select- all auto none text|forced-color-adjust- auto none| normal size| baseline bottom middle sub super text-bottom text-top top| bounce none ping pulse spin| auto square video| auto fr max min px|none | auto full px| fixed local scroll|clip- border content padding text|origin- border content padding| bottom bottom-left bottom-right center left left-bottom left-top right right-bottom right-top top top-left top-right| no-repeat repeat repeat-round repeat-space repeat-x repeat-y| auto contain cover| gradient-to-b gradient-to-bl gradient-to-br gradient-to-l gradient-to-r gradient-to-t gradient-to-tl gradient-to-tr none|blend- color color-burn color-dodge darken difference exclusion hard-light hue lighten luminosity multiply normal overlay saturation screen soft-light|to- b bl br l r t tl tr| auto dvh fit full lh lvh max min px screen svh| dashed dotted double hidden none solid| collapse separate|px |auto |full | content none strict| inline-size size|layout |paint |style | around baseline between center center-safe end end-safe evenly normal start stretch| alias all-scroll auto cell col-resize context-menu copy crosshair default e-resize ew-resize grab grabbing help move n-resize ne-resize nesw-resize no-drop none not-allowed ns-resize nw-resize nwse-resize pointer progress row-resize s-resize se-resize sw-resize text vertical-text w-resize wait zoom-in zoom-out| dashed dotted double solid wavy| auto from-font|reverse |initial | in in-out initial linear out| col col-reverse row row-reverse| nowrap wrap wrap-reverse| auto initial none| black bold extrabold extralight light medium normal semibold thin| condensed expanded extra-condensed extra-expanded normal semi-condensed semi-expanded ultra-condensed ultra-expanded|flow- col col-dense dense row row-dense| none subgrid| auto dvh dvw fit full lh lvh lvw max min px screen svh svw| block flex grid table| auto dvw fit full lvw max min px screen svw| loose none normal px relaxed snug tight|through |item | inside outside| decimal disc none| auto px| clip-border clip-content clip-fill clip-padding clip-stroke clip-view no-clip| add exclude intersect subtract| alpha luminance match|origin- border content fill padding stroke view|type- alpha luminance| circle ellipse| closest-corner closest-side farthest-corner farthest-side|at- bottom bottom-left bottom-right center left left-bottom left-top right right-bottom right-top top top-left top-right| dvh fit full lh lvh max min none px screen svh| auto dvh dvw fit full lh lvh lvw max min none px screen svh svw| dvw fit full lvw max min none px screen svw| auto dvh dvw fit full lvh lvw max min none prose px svh svw| auto dvh dvw fit full lvh lvw max min none px screen svh svw| contain cover fill none scale-down| first last none| distant dramatic midrange near none normal|inset | full none|3d | auto smooth|gutter- auto both stable| auto none thin| inner none| auto dvh dvw fit full lvh lvw max min px svh svw|base | center end justify left right start| clip ellipsis| balance nowrap pretty wrap| normal tight tighter wide wider widest| cpu gpu none| 3d flat| all colors none opacity shadow transform| discrete normal| full px| auto dvh dvw fit full lvh lvw max min px screen svh svw| auto contents scroll transform".split("|").map((e) => {
	let t = e.split(" "), n = t.shift();
	for (let e = 0; e < t.length; e++) t[e] = n + t[e];
	return t;
}), rc = vs("0000000000000000000000000000000000000000000000000000000000000262242:6@200000006:240B428:4422400002046044222426220026642642462026224222824220022400000000\\00N222422242222222224062242222222422226264222422222222222222442804222422222222222222222222220<4<0204260002444020204224422"), ic = vs("ɠ222222222222222222222222222222222222222222222222222222222222˕4222226>ʶ22ʷʺʷ2ʸʷ42ʴ2ʓ22>621422ɶ222ɹɼɷɺɷɺ22ɱ42222ɨ2ɧ26622ɘɓ244ƸƵ222]d24242ǖǓƚÄȫ2263ȨȥȨ2222222ǣ222222222222222222ǂƽ2ƾƵ2222222422222ƜƑ22222222222222222222144Ŧţ22Ţş222222222222222222222ĸ2ı68ĦģĦɡŰ4Ġ«®ĝ822ĔđĔ2ē2222622"), ac = vs("02222222222222222222222222222222222222222222222222222222222222222202022222222222EH2200IL021042222Y\\222IL0cf2e10j2222U00X202[^2y0000120|{~22:22|22222222222G000qOVI00000}2>40000B00000I¨©000¬00000000000000021M®­00°000000000000000000000222HGHa1º222¿2À2222ÉÌ000­°2±"), oc = /* @__PURE__ */ new Int32Array(995), sc = /* @__PURE__ */ new Int32Array(995), cc = /* @__PURE__ */ new Int32Array(995), lc = "", uc = /* @__PURE__ */ new Int32Array(1038);
{
	let e = /* @__PURE__ */ new Map(), t = 0, n = 0;
	for (let r = 0; r < rc.length; r++) for (let i of nc[ac[r]]) {
		let a = e.get(i);
		a === void 0 && (a = t++, e.set(i, a), uc[a * 2] = lc.length, uc[a * 2 + 1] = i.length, lc += i), oc[n] = rc[r], sc[n] = ic[r], cc[n] = a, n++;
	}
}
var dc = vs("0b2N:222@R>F@286¦2@H2D266226FB22B2>BD\\6N22222Z222D222p"), fc = _s(gs("1::24444432:442:44:44>222222:44:4421322511111311111114")), pc = vs("24A;33N=C@H4A;33N=C@<27;83:;8393NQ:3NQʰ222ˉºŴŽ2R2=18cƴÅŇ=cĞÛC1ƈǝȈ:ħ25=11D3A@4=<1;1DEr25;11B3?<6;:371BCn9@7=<8192>2E121@9@EHE@9>2T25511<398454131<=V25511<398454131<=ƧNž2Đå242L222290000f22500ɛ000ǘ222"), mc = gs("ĳ"), hc = gs(""), gc = gs("1"), _c = {
	GROUP_COUNT: 384,
	customValidatorNames: ys,
	edgeStart: bs,
	labelStart: xs,
	labelText: "@containerabcdefghinlmoprstunderlineviawzccentlignnimatespectuto-colsrowsaglorightnessckdrop-sisbcontrastfiltergrayscalehue-rotateinvertopacityslurrightnessaturateepia-coniclinearpositionradialsizeockurrderttom-belrstxyespacing-xyaretoursorlnt-umnsendspantartainentrasteividerop-shadowurationcorationlay-xyasendillexontromlter-featuresstretchapr-xyayscaleidow-colsrowsue-rotatedentlinesetvert-beringsxyeshadoweiadingftnest-clamp-imageabein-lrstxyskx--b-coniclpositionrsizet-x-y-fromto-fromto-inearfromto-fromto-adialfromto-fromtofromtofromtofromtoblockhinlinew-screenesblockhinlinewbjectpacityrutlinederigin-offsetbelrstxyesrspective-originaceholderioghtng-offsettateundedw-xyz-belrstlreseslr-endspantartaturatecepiahizekewpace-taleroll-xyz-barmpbelrstxyesbelrstxyes-thumbrackadowrink-xyxyartrokeabextora-shadowpckingnsformitionlate-xyz-offsetill-changeoom",
	edgeTarget: Ss,
	nodeGroup: Cs,
	nodeVlist: tc,
	vlistPat: ws,
	vlistOps: Ts,
	vlistRef: Es,
	vlistGroup: ec,
	litAnchor: oc,
	litGroup: sc,
	litPool: cc,
	poolOffsets: uc,
	poolText: lc,
	adjGid: dc,
	adjStart: fc,
	adjTgt: pc,
	patGid: mc,
	patTgt: hc,
	postfixLookupGroups: gc,
	orderSensitiveModifiers: "* ** after backdrop before details-content file first-letter first-line marker placeholder selection"
}, 
// node_modules/cn/dist/engine.js
vc = "line" in /* @__PURE__ */ Error(), yc = -1, bc = -1, xc = (e, t, n) => {
	let r = 0x811c9dc5;
	for (let i = t; i < n; i++) r = Math.imul(r ^ e.charCodeAt(i), 16777619);
	return r;
}, Sc = (e, t, n) => {
	let r = n - t, i = Math.imul(r, 0x9e3779b1) ^ e.charCodeAt(t);
	if (r > 3) {
		let a = r >> 2, o = r >> 1;
		i = Math.imul(i ^ e.charCodeAt(t + 1) << 8 ^ e.charCodeAt(t + 2) << 16 ^ e.charCodeAt(t + a), 0x85ebca6b), i = Math.imul(i ^ e.charCodeAt(t + o) << 8 ^ e.charCodeAt(t + o + a) << 16 ^ e.charCodeAt(n - 3), 0xc2b2ae35), i ^= e.charCodeAt(n - 2) << 8 ^ e.charCodeAt(n - 1) << 16;
		for (let r = t + 3, a = n - 4; r < t + 8 && r < a; r++, a--) i = Math.imul(i ^ e.charCodeAt(r) ^ e.charCodeAt(a) << 8, 16777619);
	}
	return i ^ i >>> 15;
}, Cc = (e, t, n = {}) => {
	let { GROUP_COUNT: r, edgeStart: i, labelStart: a, labelText: o, edgeTarget: s, nodeGroup: c, nodeVlist: l, vlistPat: u, vlistOps: d, vlistRef: f, vlistGroup: p, litAnchor: m, litGroup: h, litPool: g, poolOffsets: _, poolText: v, adjGid: y, adjStart: b, adjTgt: x, patGid: S, patTgt: C, postfixLookupGroups: w, customValidatorNames: T, orderSensitiveModifiers: E } = e, D = new Int32Array(r).fill(-1);
	for (let e = 0; e < y.length; e++) D[y[e]] = e;
	let O = 0;
	for (let e = 0; e + 1 < b.length; e++) {
		let t = b[e + 1] - b[e];
		t > O && (O = t);
	}
	let k = 32;
	for (; k < 2 * (1 + O + S.length);) k <<= 1;
	let A = new Int32Array(f.length + 1);
	for (let e = 0; e < f.length; e++) A[e + 1] = A[e] + u[f[e] + 1] - u[f[e]];
	let j = new Uint8Array(r);
	for (let e = 0; e < w.length; e++) j[w[e]] = 1;
	let M = i.length - 1, N = new Uint8Array(M), P = 0, F = !0;
	for (let e = 0; e < m.length; e++) {
		N[m[e]] = 1;
		let t = _[g[e] * 2 + 1];
		t > P && (P = t);
		let n = v.charCodeAt(_[g[e] * 2]);
		(n === 91 || n === 40) && (F = !1);
	}
	let I = 1;
	for (; I < m.length * 2;) I <<= 1;
	let L = new Int32Array(I).fill(-1);
	for (let e = 0; e < m.length; e++) {
		let t = _[g[e] * 2], n = (xc(v, t, t + _[g[e] * 2 + 1]) ^ Math.imul(m[e], 0x9e3779b1) | 0) & I - 1;
		for (; L[n] !== -1;) n = n + 1 & I - 1;
		L[n] = e;
	}
	let R = (e, t, n, r) => {
		let i = (xc(t, n, r) ^ Math.imul(e, 0x9e3779b1) | 0) & I - 1, a = r - n;
		for (;;) {
			let r = L[i];
			if (r === -1) return -1;
			if (m[r] === e && _[g[r] * 2 + 1] === a) {
				let e = _[g[r] * 2], i = !0;
				for (let r = 0; r < a; r++) if (v.charCodeAt(e + r) !== t.charCodeAt(n + r)) {
					i = !1;
					break;
				}
				if (i) return h[r];
			}
			i = i + 1 & I - 1;
		}
	}, z = n.cacheSize ?? 8192, B = n.prefix ?? e.prefix ?? "", V = B === "" ? "" : B + ":", H = V.length, U = (T ?? []).map((e) => {
		let n = t && t[e];
		if (!n) throw Error("cn: missing validator " + e);
		return n;
	}), W = /\d+(%|px|r?em|[sdl]?v([hwib]|min|max)|pt|pc|in|cm|mm|cap|ch|ex|r?lh|cq(w|h|i|b|min|max))|\b(calc|min|max|clamp)\(.+\)|^0$/, G = /^(rgba?|hsla?|hwb|(ok)?(lab|lch)|color-mix)\(.+\)$/, K = /^(inset_)?-?((\d+)?\.?(\d+)[a-z]+|0)_-?((\d+)?\.?(\d+)[a-z]+|0)/, ee = /^(url|image|image-set|cross-fade|element|(repeating-)?(linear|radial|conic)-gradient)\(.+\)$/, te = 0, ne = -1, re = -1, ie = -1, ae = -1, oe = (e) => e >= 97 && e <= 122 || e >= 65 && e <= 90 || e >= 48 && e <= 57 || e === 95, se = (e) => /\s/.test(String.fromCharCode(e)), ce = (e, t, n) => {
		if (te = 0, ne = -1, n - t < 3) return;
		let r = e.charCodeAt(t), i = e.charCodeAt(n - 1);
		if (r === 91 && i === 93) te = 1;
		else if (r === 40 && i === 41) te = 2;
		else return;
		ie = t + 1, ae = n - 1;
		let a = t + 1;
		if (oe(e.charCodeAt(a))) {
			for (a++; a < n - 1;) {
				let t = e.charCodeAt(a);
				if (!oe(t) && t !== 45) break;
				a++;
			}
			a < n - 2 && e.charCodeAt(a) === 58 && (ne = t + 1, re = a, ie = a + 1);
		}
	}, q = (e, t, n, r) => {
		if (n - t !== r.length) return !1;
		for (let n = 0; n < r.length; n++) if (e.charCodeAt(t + n) !== r.charCodeAt(n)) return !1;
		return !0;
	}, le = /^\d+(?:\.\d+)?\/\d+(?:\.\d+)?$/, ue = /^(\d+(\.\d+)?)?(xs|sm|md|lg|xl)$/, J = (e) => !!e && !Number.isNaN(Number(e)), de = (e, t, n) => {
		if (n - t < 11 || !q(e, t, t + 10, "@container")) return !1;
		if (e.charCodeAt(t + 10) === 47) return n - t >= 12;
		let r = e.charCodeAt(t + 11);
		return r === 115 && n - t >= 17 && q(e, t + 10, t + 16, "-size/") || r === 110 && n - t >= 19 && q(e, t + 10, t + 18, "-normal/");
	}, fe = [
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		2,
		2,
		2,
		2,
		2,
		2,
		2
	], pe = "length|number|number weight|family-name|position percentage|length size bg-size|image url|shadow|length|family-name|position percentage|length size bg-size|image url|shadow|number weight".split("|").map((e) => e.split(" ")), me = [
		2,
		3,
		1,
		0,
		0,
		0,
		4,
		5,
		0,
		0,
		0,
		0,
		0,
		1,
		1
	], he = (e, t, n, r) => {
		if (e >= 10) {
			if (e >= 25) return U[e - 25](t.slice(n, r));
			let i = e - 10;
			if (te !== fe[i]) return !1;
			if (ne >= 0) {
				for (let e of pe[i]) if (q(t, ne, re, e)) return !0;
				return !1;
			}
			switch (me[i]) {
				case 0: return !1;
				case 1: return !0;
				case 2: {
					let e = t.slice(ie, ae);
					return W.test(e) && !G.test(e);
				}
				case 3: return J(t.slice(ie, ae));
				case 4: return ee.test(t.slice(ie, ae));
				default: return K.test(t.slice(ie, ae));
			}
		}
		switch (e) {
			case 0: return !0;
			case 1: return te === 0;
			case 2: return te === 1;
			case 3: return te === 2;
			case 4: return le.test(t.slice(n, r));
			case 5: return J(t.slice(n, r));
			case 6: {
				let e = t.slice(n, r);
				return !!e && Number.isInteger(Number(e));
			}
			case 7: return r > n && t.charCodeAt(r - 1) === 37 && J(t.slice(n, r - 1));
			case 8: return ue.test(t.slice(n, r));
			default: return de(t, n, r);
		}
	}, ge = new Set(typeof E == "string" ? E.split(" ") : E), _e = (e, t, n, r, i, a) => {
		let o = xc(t, n, r) ^ (i ? 0x9e3779b9 : 0), s = e.get(o);
		if (s !== void 0) e: for (let e = 0; e < s.length; e++) {
			let a = s[e];
			if (a.imp === i && a.k.length === r - n) {
				for (let e = 0; e < a.k.length; e++) if (a.k.charCodeAt(e) !== t.charCodeAt(n + e)) continue e;
				return a.id;
			}
		}
		else e.set(o, s = []);
		let c = t.slice(n, r), l = a(c);
		return s.push({
			k: c,
			imp: i,
			id: l
		}), l;
	}, ve = /* @__PURE__ */ new Map(), ye = /* @__PURE__ */ new Map(), be = 2, xe = (e, t) => {
		let n = [], r = 0, i = 0, a = 0;
		for (let t = 0; t < e.length; t++) {
			let o = e.charCodeAt(t);
			r === 0 && i === 0 && o === 58 ? (n.push(e.slice(a, t)), a = t + 1) : o === 91 ? r++ : o === 93 ? r-- : o === 40 ? i++ : o === 41 && i--;
		}
		n.push(e.slice(a));
		let o = n[0];
		if (n.length > 1) {
			let e = [], t = [];
			for (let r of n) r.charCodeAt(0) === 91 || ge.has(r) ? (t.length && (e.push(...t.sort()), t = []), e.push(r)) : t.push(r);
			t.length && e.push(...t.sort()), o = e.join(":");
		}
		let s = t ? o + " !" : o, c = ye.get(s);
		return c === void 0 && ye.set(s, c = be++), c;
	}, Se = /* @__PURE__ */ new Map(), Ce = r, we = r + 4096, Te = () => Ce++, Ee = 8192, et = new Int32Array(Ee), tt = Array(Ee).fill(null), nt = new Int32Array(Ee), rt = new Int32Array(Ee), it = new Uint8Array(Ee), at = 0, ot = (e, t, n, r, i, a, o, s) => {
		let c = e;
		if (tt[e] !== null) {
			if (tt[e | 1] === null) c = e | 1;
			else if (!(at++ & 3)) c = e | at >> 2 & 1;
			else return;
		}
		tt[c] = t.slice(n, r), et[c] = i, nt[c] = a, rt[c] = o, it[c] = s;
	}, st = () => tt.fill(null), ct = 256, lt = [
		new Int32Array(ct),
		new Int32Array(ct),
		new Int32Array(ct),
		new Int32Array(ct)
	], [ut, dt, ft, pt] = lt, mt = new Uint8Array(ct), ht = new Uint8Array(ct), gt = () => {
		ct *= 2, lt = lt.map((e) => {
			let t = new Int32Array(ct);
			return t.set(e), t;
		}), [ut, dt, ft, pt] = lt;
		let e = new Uint8Array(ct);
		e.set(mt), mt = e, ht = new Uint8Array(ct);
	}, _t = 64, vt = new Int32Array(_t), yt = new Int32Array(_t), bt = new Int32Array(r), xt = 2048, St = 21, Ct = new Float64Array(xt), wt = new Int32Array(xt), Tt = 0, Et = (e, t) => {
		if (e === 0 && t < r) return bt[t] === Tt ? 1 : (bt[t] = Tt, 0);
		let n = e * 2097152 + t + 1, i = Math.imul(n, 0x9e3779b1) >>> St;
		for (; wt[i] === Tt;) {
			if (Ct[i] === n) return 1;
			i = i + 1 & xt - 1;
		}
		return Ct[i] = n, wt[i] = Tt, 0;
	}, en = (e, t, n, r, i) => {
		if (n - t >= 2 && e.charCodeAt(t) === 91 && e.charCodeAt(n - 1) === 93) {
			let r = -1;
			for (let i = t + 1; i < n - 1; i++) if (e.charCodeAt(i) === 58) {
				r = i;
				break;
			}
			return r === -1 || r === t + 1 ? yc : _e(Se, e, t + 1, r, 0, Te);
		}
		if (r >= 0 && c[r] >= 0) return c[r];
		for (let t = i - 1; t >= 0; t--) {
			let r = yt[t];
			if (r > n) continue;
			let i = vt[t], a = n - r;
			if (N[i] === 1 && a > 0 && a <= P) {
				let t = e.charCodeAt(r);
				if (F === !1 || t !== 91 && t !== 40) {
					let t = R(i, e, r, n);
					if (t >= 0) return t;
				}
			}
			let o = l[i];
			if (o < 0) continue;
			let s = f[o], c = u[s], m = u[s + 1];
			if (c === m) continue;
			ce(e, r, n);
			let h = A[o] - c;
			for (let t = c; t < m; t++) if (he(d[t], e, r, n)) return p[h + t];
		}
		return yc;
	}, tn = (e) => {
		let t = e.length, n = 0, c = 0, u = !1;
		(be > 4096 || ve.size > 4096) && (ve = /* @__PURE__ */ new Map(), ye = /* @__PURE__ */ new Map(), be = 2, st()), Ce > we && (Se = /* @__PURE__ */ new Map(), Ce = r, st());
		let d = 0;
		for (; d < t;) {
			let f = e.charCodeAt(d);
			if (f === 32 || f >= 9 && f <= 13 || f >= 160 && se(f)) {
				f !== 32 && (u = !0), d++;
				continue;
			}
			let p = d, m = 0;
			for (; d < t;) {
				if ((f = e.charCodeAt(d)) <= 32) {
					if (f === 32) break;
					if (f >= 9 && f <= 13) {
						u = !0;
						break;
					}
				} else if (f >= 160 && se(f)) {
					u = !0;
					break;
				}
				m = Math.imul(m ^ f, 16777619), d++;
			}
			let h = d, g = h - p;
			n === ct && gt();
			let _ = n++;
			ut[_] = p, dt[_] = h, c += g, m ^= Math.imul(g, 0x9e3779b1);
			let v = m ^ m >>> 15, y = v & 8190;
			{
				let t = -1;
				if (et[y] === v && tt[y] !== null && tt[y].length === g ? t = y : et[y | 1] === v && tt[y | 1] !== null && tt[y | 1].length === g && (t = y | 1), t >= 0) {
					let n = tt[t], r = !0;
					for (let t = 0; t < g; t++) if (n.charCodeAt(t) !== e.charCodeAt(p + t)) {
						r = !1;
						break;
					}
					if (r) {
						ft[_] = nt[t], pt[_] = rt[t], mt[_] = it[t];
						continue;
					}
				}
			}
			let b = p;
			if (H !== 0) {
				if (h - p <= H || !e.startsWith(V, p)) {
					ft[_] = yc, ot(y, e, p, h, v, yc, 0, 0);
					continue;
				}
				b = p + H;
			}
			let x = 0, S = 0, C = -1, w = -1;
			for (let t = b; t < h; t++) {
				let n = e.charCodeAt(t);
				if (x === 0 && S === 0) {
					if (n === 58) {
						C = t;
						continue;
					}
					if (n === 47) {
						w = t;
						continue;
					}
				}
				n === 91 ? x++ : n === 93 ? x-- : n === 40 ? S++ : n === 41 && S--;
			}
			let T = C >= b ? C + 1 : b, E = T, D = h, O = !1, k = 0;
			D > E && e.charCodeAt(D - 1) === 33 ? (O = !0, D--) : D > E && e.charCodeAt(E) === 33 && (O = !0, E++, k = 1);
			let A = -1;
			w > T && (A = w + k) >= D && (A = -1);
			let M = E;
			D - E > 1 && e.charCodeAt(E) === 45 && (M = E + 1);
			let P = 0, F = 0, I = 0, L = -1, R = 0;
			(l[0] >= 0 || N[0] === 1) && (vt[0] = 0, yt[0] = M, R = 1);
			let z = bc, B = 0;
			for (let t = M; t < D; t++) if (t === A && (z = F < I ? bc : P, B = R), P !== bc) {
				let n = e.charCodeAt(t), r = -1;
				if (F < I) o.charCodeAt(F) === n ? ++F === I && (r = P = L) : P = bc;
				else {
					let e = i[P], t = i[P + 1], c = bc;
					for (let i = e; i < t; i++) {
						let e = a[i];
						if (o.charCodeAt(e) === n) {
							a[i + 1] - e === 1 ? r = c = s[i] : (F = e + 1, I = a[i + 1], L = s[i], c = P);
							break;
						}
					}
					P = c;
				}
				if (r >= 0 && (l[r] >= 0 || N[r] === 1) && t + 1 < D && e.charCodeAt(t + 1) === 45) {
					if (R === _t) {
						_t *= 2;
						let e = new Int32Array(_t);
						e.set(vt), vt = e;
						let t = new Int32Array(_t);
						t.set(yt), yt = t;
					}
					vt[R] = r, yt[R] = t + 2, R++;
				}
			}
			A === D && (z = F < I ? bc : P, B = R);
			let U = F < I ? bc : P, W, G = !1;
			if (A >= 0) {
				if (G = !0, (W = en(e, E, A, z, B)) !== yc && W < r && j[W]) {
					let t = en(e, E, D, U, R);
					t !== yc && t !== W && (W = t, G = !1);
				} else W === yc && (W = en(e, E, D, U, R), G = !1);
			} else W = en(e, E, D, U, R);
			let K = 0, ee = 0;
			W === yc ? ft[_] = yc : (ee = +!!G, K = b >= C ? +!!O : _e(ve, e, b, C, +!!O, (e) => xe(e, O)), ft[_] = W, mt[_] = ee, pt[_] = K), ot(y, e, p, h, v, W, K, ee);
		}
		if (n === 0) return "";
		if (n === 1) return ut[0] === 0 && dt[0] === t ? e : e.slice(ut[0], dt[0]);
		if (n * k > xt) {
			for (; n * k > xt;) xt <<= 1, St--;
			Ct = new Float64Array(xt), wt = new Int32Array(xt);
		}
		if (be >= 2097152 || Ce >= 2097152) throw Error("cn: too many distinct classes in one merge");
		(Tt = Tt + 1 | 0) == 0 && (bt.fill(0), wt.fill(0), Tt = 1);
		let f = !1;
		for (let e = n - 1; e >= 0; e--) {
			let t = ft[e];
			if (t === yc) {
				ht[e] = 1;
				continue;
			}
			let n = pt[e];
			if (Et(n, t) === 1) ht[e] = 0, f = !0;
			else if (ht[e] = 1, t < r) {
				let r = D[t];
				if (r >= 0) for (let e = b[r]; e < b[r + 1]; e++) Et(n, x[e]);
				if (mt[e] & 1) for (let e = 0; e < S.length; e++) S[e] === t && Et(n, C[e]);
			}
		}
		if (!f && !u && t === c + n - 1) return e;
		let p = "", m = 0;
		for (; m < n;) {
			if (!ht[m]) {
				m++;
				continue;
			}
			let t = ut[m], r = dt[m], i = m + 1;
			for (; i < n && ht[i] && ut[i] === r + 1 && e.charCodeAt(r) === 32;) r = dt[i], i++;
			p.length > 0 && (p += " "), p += e.slice(t, r), m = i;
		}
		return p;
	}, nn = 16384, rn = new Int32Array(nn * 2), an = 0, on = 1, sn = Object.create(null), cn = Object.create(null), ln = /* @__PURE__ */ new Map(), un = /* @__PURE__ */ new Map(), dn = 0, fn = 0, pn = () => {
		an ^= nn, on = on + 1 | 0, fn = 0;
	}, mn = (e) => {
		let t = sn[e];
		if (t !== void 0) return t;
		let n = Sc(e, 0, e.length), r = (n & 16383) + an, i = rn[r] === (n ^ on) || rn[r ^ nn] === (n ^ on - 1);
		return i && (t = cn[e]) !== void 0 ? sn[e] = t : (t = tn(e), i ? (sn[e] = t, ++dn > z && (dn = 0, cn = sn, sn = Object.create(null), pn())) : (rn[r] = n ^ on, ++fn > nn && pn())), t;
	}, hn = (e) => {
		let t = ln.get(e);
		if (t !== void 0) return t;
		let n = Sc(e, 0, e.length), r = (n & 16383) + an, i = rn[r] === (n ^ on) || rn[r ^ nn] === (n ^ on - 1);
		return i && (t = un.get(e)) !== void 0 ? ln.set(e, t) : (t = tn(e), i ? (ln.set(e, t), ++dn > z && (dn = 0, un = ln, ln = /* @__PURE__ */ new Map(), pn())) : (rn[r] = n ^ on, ++fn > nn && pn())), t;
	}, gn = (e) => {
		let t = Sc(e, 0, e.length), n = (t & 16383) + an;
		return rn[n] === (t ^ on) || rn[n ^ nn] === (t ^ on - 1) || (rn[n] = t ^ on, ++fn > nn && pn(), !1);
	}, _n = z === 0 ? tn : vc ? (e) => {
		let t = ln.get(e);
		return t === void 0 ? hn(e) : t;
	} : mn;
	return {
		merge: function() {
			return arguments.length === 1 && typeof arguments[0] == "string" ? _n(arguments[0]) : _n(Ec.apply(null, arguments));
		},
		mergeString: _n,
		seenBefore: z === 0 ? () => !1 : gn,
		mergeUncached: tn
	};
}, wc = (e, t) => {
	if (!e) return "";
	if (typeof e == "string") return e;
	let n = "";
	if (typeof e.length == "number" && (!t || Array.isArray(e))) {
		for (let r = 0; r < e.length; r++) {
			let i = e[r];
			if (!i) continue;
			let a = typeof i == "string" ? i : wc(i, t);
			a && (n && (n += " "), n += a);
		}
		return n;
	}
	if (t) {
		if (typeof e == "number") return "" + e;
		if (typeof e == "object") for (let t in e) e[t] && (n && (n += " "), n += t);
	}
	return n;
}, Tc = (e, t) => {
	let n = "";
	for (let r = 0; r < e.length; r++) {
		let i = e[r];
		if (!i) continue;
		let a = typeof i == "string" ? i : wc(i, t);
		a && (n && (n += " "), n += a);
	}
	return n;
}, Ec = function() {
	return Tc(arguments, !1);
}, el = 256, tl = 16, nl = 1024, rl = 4096, il = (e, t) => {
	let n = t === void 0 ? () => !0 : t.seenBefore, r = t === void 0 ? e : t.mergeUncached, i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), o = 0, s = null, c = null, l = [], u = [], d = 0, f = (t, n, r) => {
		c === null && (c = Array(rl).fill(""), l = Array(rl).fill(""), u = Array(rl).fill(""));
		let i = Sc(t, 0, t.length) & 4094;
		if (c[i] === t && l[i] === n) return u[i];
		if (c[i | 1] === t && l[i | 1] === n) return u[i | 1];
		let a = e(r ? n + " " + t : t), o = c[i] === "" ? i : i | (c[i | 1] === "" ? 1 : d++ & 1);
		return c[o] = t, l[o] = n, u[o] = a, a;
	}, p = (e, t, n, r) => {
		let i = 0;
		if (t) {
			if (t !== e.a0) return !1;
			i = 1;
		}
		if (n) {
			if (n !== (i === 0 ? e.a0 : e.a1)) return !1;
			i++;
		}
		if (r) {
			if (r !== (i === 0 ? e.a0 : i === 1 ? e.a1 : e.a2)) return !1;
			i++;
		}
		return i === e.t;
	}, m = (e, t) => {
		let n = e.a, r = 0;
		for (let e = 0; e < t.length; e++) {
			let i = t[e];
			if (i) {
				if (i !== n[r]) return !1;
				r++;
			}
		}
		return r === e.t;
	}, h = (t, c) => {
		let l = t.length, u = s === null ? null : s.n;
		if (!c) {
			if (u !== null && m(u, t)) return s = u, u.r;
			if (s !== null && s !== u && m(s, t)) return s.r;
		}
		let d = "", p = -1, h = 0, g = !1;
		for (let e = 0; e < l; e++) {
			let n = t[e];
			if (n) {
				if (typeof n != "string") {
					if (!(n = t[e] = wc(n, !0))) continue;
					g = !0;
				}
				p < 0 && (d = n, p = e), h++;
			}
		}
		if (h === 0) return "";
		if (h === 1) return e(d);
		if (g) {
			if (u !== null && m(u, t)) return s = u, u.r;
			if (s !== null && s !== u && m(s, t)) return s.r;
		}
		let _ = i.get(d);
		_ === void 0 && (_ = a.get(d)) !== void 0 && i.set(d, _);
		let v = null;
		if (_ !== void 0) {
			if (_.skip > 0) {
				_.skip--, s = null;
				let e = d;
				for (let n = p + 1; n < l; n++) {
					let r = t[n];
					r && (e += " " + r);
				}
				return f(e, "", !1);
			}
			let e = _.e;
			e: for (let n = 0; n < e.length; n++) {
				let r = e[n];
				if (r.t !== h) continue;
				let i = r.a, a = 1;
				for (let e = p + 1; e < l; e++) {
					let n = t[e];
					if (n && n !== i[a++]) continue e;
				}
				v = r;
				break;
			}
			v !== null && (_.miss = 0);
		}
		if (v === null) {
			let s = d, c = [d];
			for (let e = p + 1; e < l; e++) {
				let n = t[e];
				n && (s += " " + n, c.push(n));
			}
			if (!n(s)) return r(s);
			v = {
				r: e(s),
				t: c.length,
				a0: c[0],
				a1: c[1],
				a2: c[2] ?? "",
				a: c,
				n: null
			}, _ === void 0 ? i.set(d, _ = {
				e: [],
				miss: 0,
				skip: 0,
				at: 0
			}) : ++_.miss > tl && (_.miss = tl, _.skip = nl, _.e.length = 0, _.at = 0);
			let u = _.e;
			u.length < el ? u.push(v) : (u[_.at] = v, _.at = _.at + 1 & 255), ++o > 1e3 && (o = 0, a = i, i = /* @__PURE__ */ new Map());
		}
		return s !== null && s !== v && (s.n = v), s = v, v.r;
	};
	return function(t, n, r) {
		let a = arguments.length;
		if ((a | 1) == 3) {
			let e = s;
			if (e !== null) {
				let i = e.n;
				if (i !== null && p(i, t, n, r)) return s = i, i.r;
				if (e !== i && p(e, t, n, r)) return e.r;
			}
			if (a === 2 && typeof n == "string" && n !== "") {
				let e = i.get(t);
				if (e !== void 0 && e.skip > 0) return e.skip--, s = null, f(n, t, !0);
			}
			return h([
				t,
				n,
				r
			], !0);
		}
		if (a === 1) return typeof t == "string" ? e(t) : Array.isArray(t) ? h(t.slice(), !1) : e(wc(t, !0));
		let o = s;
		if (o !== null) {
			let e = o.n;
			if (e !== null) {
				let t = e.a, n = 0, r = !0;
				for (let e = 0; e < a; e++) {
					let i = arguments[e];
					if (i) {
						if (i !== t[n]) {
							r = !1;
							break;
						}
						n++;
					}
				}
				if (r && n === e.t) return s = e, e.r;
			}
			if (o !== e) {
				let e = o.a, t = 0, n = !0;
				for (let r = 0; r < a; r++) {
					let i = arguments[r];
					if (i) {
						if (i !== e[t]) {
							n = !1;
							break;
						}
						t++;
					}
				}
				if (n && t === o.t) return o.r;
			}
		}
		let c = [];
		for (let e = 0; e < a; e++) c.push(arguments[e]);
		return h(c, !0);
	};
}, 
// node_modules/cn/dist/index.js
al = /* @__PURE__ */ Cc(_c), ol = /* @__PURE__ */ il(al.mergeString, al);
al.merge;
// src/components/ui/button.tsx
var sl = ((e, t) => (n) => {
	if (t?.variants == null) return ms(e, n?.class, n?.className);
	let { variants: r, defaultVariants: i } = t, a = Object.keys(r).map((e) => {
		let t = n?.[e], a = i?.[e];
		if (t === null) return null;
		let o = ps(t) || ps(a);
		return r[e][o];
	}), o = n && Object.entries(n).reduce((e, t) => {
		let [n, r] = t;
		return r === void 0 || (e[n] = r), e;
	}, {});
	return ms(e, a, t?.compoundVariants?.reduce((e, t) => {
		let { class: n, className: r, ...a } = t;
		return Object.entries(a).every((e) => {
			let [t, n] = e;
			return Array.isArray(n) ? n.includes({
				...i,
				...o
			}[t]) : {
				...i,
				...o
			}[t] === n;
		}) ? [
			...e,
			n,
			r
		] : e;
	}, []), n?.class, n?.className);
})("group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4", {
	variants: {
		variant: {
			default: "bg-primary text-primary-foreground hover:bg-primary/80",
			outline: "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
			secondary: "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
			ghost: "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
			destructive: "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 dark:bg-destructive/20 dark:hover:bg-destructive/30",
			link: "text-primary underline-offset-4 hover:underline"
		},
		size: {
			default: "h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
			xs: "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
			sm: "h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
			lg: "h-9 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
			icon: "size-8",
			"icon-xs": "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
			"icon-sm": "size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg",
			"icon-lg": "size-9"
		}
	},
	defaultVariants: {
		variant: "default",
		size: "default"
	}
});
function cl({ className: e, variant: t = "default", size: n = "default", ...r }) {
	return /* @__PURE__ */ (0, Y.jsx)(ds, {
		"data-slot": "button",
		className: ol(sl({
			variant: t,
			size: n,
			className: e
		})),
		...r
	});
}
// src/components/common/selection-bar.tsx
m();
var ll = 8;
function ul(e, t, n) {
	let r = document.createRange();
	return [...e.childNodes].some((e) => e.nodeType !== Node.TEXT_NODE || !e.textContent?.trim() ? !1 : (r.selectNodeContents(e), [...r.getClientRects()].some((e) => t >= e.left && t <= e.right && n >= e.top && n <= e.bottom)));
}
function dl({ count: e, note: t, onClear: n, children: r }) {
	let i = er(), a = e > 0, o = (0, p.useRef)(null), s = (0, p.useRef)(null), [c, l] = (0, p.useState)(null), [u, d] = (0, p.useState)(null);
	return (0, p.useEffect)(() => {
		if (!a) return;
		let e = (e) => {
			e.key === "Escape" && !e.defaultPrevented && !document.querySelector("[role=dialog], [role=menu], [role=listbox]") && n();
		};
		return document.addEventListener("keydown", e), () => document.removeEventListener("keydown", e);
	}, [a, n]), (0, p.useLayoutEffect)(() => {
		let e = o.current;
		if (!a || !e) return;
		let t = function(e) {
			let t = e.parentElement;
			for (; t && !/(auto|scroll)/.test(getComputedStyle(t).overflowY);) t = t.parentElement;
			return t;
		}(e);
		d(e.parentElement);
		let n = 0, r = () => {
			n = 0;
			let r = (e.nextElementSibling ?? e).getBoundingClientRect(), i = t?.getBoundingClientRect() ?? {
				top: 0,
				bottom: window.innerHeight
			}, a = s.current?.offsetHeight ?? 46, o = s.current?.offsetWidth ?? 448, c = r.left + r.width / 2, u = r.top - ll - a, d = u >= i.top && !function(e, t, n, r) {
				return e.some((e) => {
					let i = document.elementsFromPoint(e, t).find((e) => !r?.contains(e));
					for (let r = i ?? null; r && r !== n; r = r.parentElement) {
						if (/^(SECTION|ARTICLE|A|BUTTON|INPUT|SELECT|TEXTAREA|TABLE)$/.test(r.tagName)) return !0;
						let n = getComputedStyle(r);
						if (parseFloat(n.borderTopWidth) > 0 || parseFloat(n.borderBottomWidth) > 0 || ul(r, e, t)) return !0;
					}
					return !1;
				});
			}([
				c - o / 2 + 12,
				c,
				c + o / 2 - 12
			], u + a / 2, t, s.current);
			l(d ? {
				left: c,
				top: u
			} : {
				left: c,
				bottom: window.innerHeight - Math.min(i.bottom, window.innerHeight) + ll + 4
			});
		}, i = () => {
			n ||= requestAnimationFrame(r);
		};
		r(), t?.addEventListener("scroll", i, { passive: !0 }), window.addEventListener("resize", i);
		let c = new ResizeObserver(i);
		return c.observe(e.parentElement ?? e), () => {
			cancelAnimationFrame(n), t?.removeEventListener("scroll", i), window.removeEventListener("resize", i), c.disconnect();
		};
	}, [a]), a ? /* @__PURE__ */ (0, Y.jsxs)(Y.Fragment, { children: [
		/* @__PURE__ */ (0, Y.jsx)("div", {
			ref: o,
			"aria-hidden": !0,
			className: "h-0"
		}),
		u && c && "bottom" in c ? (0, pr.createPortal)(/* @__PURE__ */ (0, Y.jsx)("div", {
			"aria-hidden": !0,
			"data-acahti-plugin": "mothowl",
			className: "h-14"
		}), u) : null,
		(0, pr.createPortal)(/* @__PURE__ */ (0, Y.jsx)("div", {
			"data-acahti-plugin": "mothowl",
			className: "contents",
			children: /* @__PURE__ */ (0, Y.jsxs)("div", {
				ref: s,
				role: "toolbar",
				"aria-label": i("planSelected", { n: e }),
				style: c ? {
					...c,
					visibility: "visible"
				} : {
					visibility: "hidden",
					top: 0,
					left: 0
				},
				className: "fixed z-50 flex w-max max-w-[calc(100vw-2rem)] min-w-[min(28rem,calc(100vw-2rem))] -translate-x-1/2 flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border border-border bg-card px-3 py-2 text-sm text-foreground shadow-lg animate-in fade-in",
				children: [/* @__PURE__ */ (0, Y.jsxs)("div", {
					className: "flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1",
					children: [/* @__PURE__ */ (0, Y.jsxs)("span", {
						className: "flex items-center gap-2 font-medium tabular-nums",
						children: [/* @__PURE__ */ (0, Y.jsx)(pt, {
							"aria-hidden": !0,
							className: "size-4 text-primary"
						}), i("planSelected", { n: e })]
					}), t ? /* @__PURE__ */ (0, Y.jsx)("span", {
						className: "text-xs text-muted-foreground",
						children: t
					}) : null]
				}), /* @__PURE__ */ (0, Y.jsxs)("div", {
					className: "flex shrink-0 items-center gap-2",
					children: [r, /* @__PURE__ */ (0, Y.jsx)(cl, {
						size: "icon-sm",
						variant: "ghost",
						"aria-label": i("planClearSelection"),
						title: i("planClearSelection"),
						onClick: n,
						children: /* @__PURE__ */ (0, Y.jsx)(yt, {})
					})]
				})]
			})
		}), document.body)
	] }) : null;
}
function fl({ controlled: e, default: t, name: n, state: r = "value" }) {
	let { current: i } = p.useRef(e !== void 0), [a, o] = p.useState(() => t);
	return [i && e !== void 0 ? e : a, p.useCallback((e) => {
		i || o(e);
	}, [])];
}
function pl() {
	return p.useReducer(ml, 0)[1];
}
function ml(e) {
	return e + 1;
}
// node_modules/@base-ui/react/internals/composite/list/CompositeListContext.mjs
m(), m(), m();
var hl = /*#__PURE__*/ p.createContext({
	register: as,
	unregister: as,
	subscribeMapChange: () => as,
	guessIndex: () => -1
}), 
// node_modules/@base-ui/react/internals/composite/list/CompositeListModel.mjs
gl = class {
	dirty = !0;
	#e = null;
	#t = null;
	#n = null;
	#r = null;
	#i = 0;
	#a = null;
	#o = os;
	constructor(e) {
		this.elementsRef = e.elementsRef, this.labelsRef = e.labelsRef, this.onMapChange = e.onMapChange, this.requestFlush = e.requestFlush;
	}
	get context() {
		return this.#e ??= {
			register: (e, t) => {
				this.#t ??= /* @__PURE__ */ new Map();
				let n = this.#t.get(e);
				this.#t.set(e, n && n.setIndex !== t.setIndex ? function(e, t) {
					let n = {
						...t,
						setIndex(n) {
							vl(e) && e.setIndex(n), t.index === null && t.setIndex(n);
						}
					};
					return _l.add(n), n;
				}(n, t) : t), this.#l();
			},
			unregister: (e) => {
				this.#t?.delete(e) && this.#l();
			},
			subscribeMapChange: (e) => {
				this.#n ??= /* @__PURE__ */ new Set();
				let t = this.#n;
				return t.add(e), () => {
					t.delete(e);
				};
			},
			guessIndex: () => {
				let e = this.#i;
				return this.#i += 1, e;
			}
		}, this.#e;
	}
	setRefs(e, t) {
		(this.elementsRef !== e || this.labelsRef !== t) && (this.#d(), this.elementsRef = e, this.labelsRef = t, e.current.length = 0, t && (t.current.length = 0), this.dirty = !0);
	}
	flush() {
		if (this.dirty = !1, !this.#t?.size) {
			this.#s();
			return;
		}
		let e = this.#r, [t, n] = function(e) {
			let t = [], n = [];
			e.forEach((e, r) => {
				if (!r.isConnected) return;
				let i = e.index, a = {
					index: i ?? -1,
					element: r,
					registration: e
				};
				i === null ? n.push(a) : i >= 0 && t.push(a);
			}), n.sort((e, t) => bl(e.element, t.element));
			let r = n.map((e) => e.element);
			if (t.length === 0) return n.forEach((e, t) => {
				e.index = t;
			}), [n, r];
			let i = new Set(t.map((e) => e.index)), a = 0;
			return n.forEach((e) => {
				for (; i.has(a);) a += 1;
				e.index = a, t.push(e), a += 1;
			}), t.sort((e, t) => e.index - t.index), [t, r];
		}(this.#t);
		this.#r = t, this.#u(t), function(e, t) {
			return e.length === t.length && e.every((e, n) => e === t[n]);
		}(this.#o, n) || this.#f(n), e && function(e, t) {
			return e.length === t.length && t.every((t, n) => {
				let r = e[n];
				return t.index === r.index && t.element === r.element && t.registration.index === r.registration.index && t.registration.metadata === r.registration.metadata;
			});
		}(e, t) || (t.forEach((e) => {
			vl(e.registration) && e.registration.setIndex(e.index);
		}), this.#c(t));
	}
	dispose() {
		this.#p(), this.#d(), this.#r = null, this.dirty = !0;
	}
	#s() {
		this.#i = 0, this.#r?.length !== 0 && (this.#r = os, this.#p(), this.elementsRef.current.length = 0, this.labelsRef && (this.labelsRef.current.length = 0), this.#c(os));
	}
	#c(e) {
		if (!this.#n?.size && !this.onMapChange) return;
		let t = function(e) {
			let t = /* @__PURE__ */ new Map();
			return e.forEach((e) => {
				t.set(e.element, {
					...e.registration.metadata,
					index: e.index
				});
			}), t;
		}(e);
		this.#n?.forEach((e) => e(t)), this.onMapChange?.(t);
	}
	#l() {
		this.dirty || (this.dirty = !0, this.requestFlush());
	}
	#u(e) {
		let t = this.elementsRef.current, n = this.labelsRef?.current;
		t.length = 0, n && (n.length = 0), e.forEach((e) => {
			t[e.index] = e.element, n && (n[e.index] = function(e) {
				let { label: t, textRef: n } = e.registration;
				return t === void 0 ? n?.current?.textContent ?? e.element.textContent : t;
			}(e));
		}), this.#i = t.length;
	}
	#d() {
		this.elementsRef.current = [], this.labelsRef && (this.labelsRef.current = []);
	}
	#f(e) {
		if (this.#p(), this.#o = e, typeof MutationObserver != "function" || e.length < 2) return;
		let t = new MutationObserver((t) => {
			(function(e) {
				for (let t of e) for (let e = 0; e < t.removedNodes.length; e += 1) if (t.removedNodes[e].isConnected) return !0;
				return !1;
			})(t) && !function(e) {
				let t = null;
				for (let n of e) if (n.isConnected) {
					if (t && bl(t, n) > 0) return !1;
					t = n;
				}
				return !0;
			}(e) && (this.#p(), this.#l());
		});
		this.#a = t;
		let n = /* @__PURE__ */ new Set();
		for (let t = 1; t < e.length; t += 1) {
			let r = yl(e[t - 1], e[t]);
			r && n.add(r);
		}
		n.forEach((e) => t.observe(e, { childList: !0 }));
	}
	#p() {
		this.#a?.disconnect(), this.#a = null, this.#o = os;
	}
}, _l = /* @__PURE__ */ new WeakSet();
function vl(e) {
	return e.index === null || _l.has(e);
}
function yl(e, t) {
	let n = e.parentElement;
	for (; n && !n.contains(t);) n = n.parentElement;
	return n;
}
function bl(e, t) {
	return e.nextElementSibling === t ? -1 : t.nextElementSibling === e ? 1 : e.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
}
function xl(e) {
	let t = (
	// node_modules/@base-ui/react/internals/composite/list/CompositeList.mjs
	function(e) {
		let { elementsRef: t, labelsRef: n, onMapChange: r } = e, i = pl(), a = hi(() => new gl({
			elementsRef: t,
			labelsRef: n,
			requestFlush: i
		})).current;
		return Z(() => {
			a.onMapChange = r, a.setRefs(t, n), a.dirty && a.flush();
		}), Z(() => () => a.dispose(), [a]), a.context;
	})(e);
	return /*#__PURE__*/ (0, Y.jsx)(hl.Provider, {
		value: t,
		children: e.children
	});
}
// node_modules/@base-ui/react/tabs/root/TabsRootContext.mjs
m();
var Sl = /*#__PURE__*/ p.createContext(void 0);
function Cl() {
	let e = p.useContext(Sl);
	if (e === void 0) throw Error(ra(64));
	return e;
}
// node_modules/@base-ui/react/tabs/root/TabsRootDataAttributes.mjs
var wl = "data-activation-direction", 
// node_modules/@base-ui/react/tabs/root/stateAttributesMapping.mjs
Tl = { tabActivationDirection: (e) => ({ [wl]: e }) };
// node_modules/@base-ui/react/internals/createBaseUIEventDetails.mjs
function El(e, t, n, r) {
	let i = !1, a = !1, o = r ?? ss;
	return {
		reason: e,
		event: t ?? new Event("base-ui"),
		cancel() {
			i = !0;
		},
		allowPropagation() {
			a = !0;
		},
		get isCanceled() {
			return i;
		},
		get isPropagationAllowed() {
			return a;
		},
		trigger: n,
		...o
	};
}
function eu(e, t, n) {
	let r = n ?? ss;
	return {
		reason: e,
		event: t ?? new Event("base-ui"),
		...r
	};
}
// node_modules/@base-ui/react/internals/reason-parts.mjs
var tu = "none", nu = "trigger-press", ru = "trigger-hover", iu = "outside-press", au = "item-press", ou = "focus-out", su = "escape-key", cu = "list-navigation", lu = "keyboard", uu = "pointer", du = "cancel-open", fu = "sibling-open", pu = "disabled", mu = "missing", hu = "initial", gu = "imperative-action", _u = "window-resize";
// node_modules/@base-ui/react/tabs/root/TabsRoot.mjs
m();
var vu = /*#__PURE__*/ p.forwardRef(function(e, t) {
	let { className: n, defaultValue: r = 0, onValueChange: i, orientation: a = "horizontal", render: o, value: s, style: c, ...l } = e, u = e.defaultValue !== void 0, d = p.useRef([]), [f, m] = p.useState(() => /* @__PURE__ */ new Map()), [h, g] = fl({
		controlled: s,
		default: r,
		name: "Tabs",
		state: "value"
	}), _ = s !== void 0, [v, y] = p.useState(() => /* @__PURE__ */ new Map()), b = p.useRef(void 0), x = p.useCallback((e) => yu(v, e)?.[0] ?? null, [v]), [S, C] = p.useState(() => ({
		previousValue: h,
		tabActivationDirection: "none"
	})), { previousValue: w, tabActivationDirection: T } = S, E = T, D = h;
	w !== h && (E = bu(w, h, a, v), w != null && h != null && yu(v, h) == null && (D = w));
	let O = w !== D || T !== E;
	Z(() => {
		O && C({
			previousValue: D,
			tabActivationDirection: E
		});
	}, [
		D,
		O,
		E
	]);
	let k = X((e, t) => {
		t.activationDirection = bu(h, e, a, v), i?.(e, t), t.isCanceled || g(() => e);
	}), A = X((e, t) => {
		i?.(e, El(t, void 0, void 0, { activationDirection: "none" }));
	}), j = X((e, t) => (m((n) => {
		let r = new Map(n);
		return r.set(e, t), r;
	}), () => {
		m((n) => {
			if (n.get(e) !== t) return n;
			let r = new Map(n);
			return r.delete(e), r;
		});
	})), M = p.useCallback((e) => f.get(e), [f]), N = p.useCallback((e) => yu(v, e)?.[1].id, [v]), P = p.useMemo(() => ({
		getTabElementBySelectedValue: x,
		getTabIdByPanelValue: N,
		getTabPanelIdByValue: M,
		onValueChange: k,
		orientation: a,
		registerMountedTabPanel: j,
		setTabMap: y,
		tabActivationDirection: E,
		value: h
	}), [
		x,
		N,
		M,
		k,
		a,
		j,
		y,
		E,
		h
	]), F = p.useRef(!u), I = p.useRef(r), L = p.useRef(u);
	Z(() => {
		if (_) return;
		function e(e, t) {
			g(() => e), C({
				previousValue: e,
				tabActivationDirection: "none"
			}), A(e, t), F.current = !1;
		}
		if (v.size === 0) {
			h !== null && b.current?.isConnected === !1 && e(null, mu);
			return;
		}
		b.current = v.keys().next().value;
		let t = yu(v, h)?.[1], n = t?.disabled, r = t == null && h !== null;
		if (!n && h === I.current && (L.current = !1), L.current && n && h === I.current) return;
		let i = F.current;
		if (n || r) {
			let t = null;
			for (let e of v.values()) if (!e.disabled) {
				t = e.value ?? null;
				break;
			}
			if (h === t) {
				F.current = !1;
				return;
			}
			let r = mu;
			i ? r = hu : n && (r = pu), e(t, r);
		} else i && t != null && (A(h, hu), F.current = !1);
	}, [
		_,
		A,
		g,
		v,
		h
	]);
	let R = cs("div", e, {
		state: {
			orientation: a,
			tabActivationDirection: E
		},
		ref: t,
		props: l,
		stateAttributesMapping: Tl
	});
	return /*#__PURE__*/ (0, Y.jsx)(Sl.Provider, {
		value: P,
		children: /*#__PURE__*/ (0, Y.jsx)(xl, {
			elementsRef: d,
			children: R
		})
	});
});
function yu(e, t) {
	for (let n of e) if (t === n[1].value) return n;
}
function bu(e, t, n, r) {
	if (e == null || t == null) return "none";
	let [i, a, o] = n === "horizontal" ? [
		"left",
		"left",
		"right"
	] : [
		"top",
		"up",
		"down"
	], s = yu(r, e)?.[0], c = yu(r, t)?.[0];
	if (s == null || c == null) return s !== c && (typeof e == "number" || typeof e == "string") && typeof e == typeof t ? t > e ? o : a : "none";
	let l = s.getBoundingClientRect()[i], u = c.getBoundingClientRect()[i];
	return u < l ? a : u > l ? o : "none";
}
// node_modules/@base-ui/utils/useId.mjs
m();
var xu = 0;
function Su(e, t = "base-ui") {
	let n = p.useRef(void 0), r = pl(), i = e ?? n.current;
	return p.useEffect(() => {
		n.current ?? (xu += 1, n.current = `${t}-${xu}`, e ?? r());
	}, [
		e,
		t,
		r
	]), i;
}
var Cu = pi.useId;
function wu(e, t) {
	if (Cu !== void 0) {
		let n = Cu();
		return e ?? (t ? `${t}-${n}` : n);
	}
	return Su(e, t);
}
// node_modules/@base-ui/react/internals/useBaseUiId.mjs
function Tu(e) {
	return wu(e, "base-ui");
}
// node_modules/@base-ui/react/internals/resolveRenderedId.mjs
m();
function Eu(e, t) {
	let n = us(e.render);
	if (/*#__PURE__*/ p.isValidElement(n)) {
		let e = n.props;
		if (Object.hasOwn(e, "id")) return e.id ?? "";
	}
	return e.id ?? t;
}
// node_modules/@base-ui/react/internals/composite/constants.mjs
var ed = "data-composite-item-active", td = "data-base-ui-composite-root";
// node_modules/@base-ui/utils/isElementDisabled.mjs
function nd(e) {
	return e == null || e.hasAttribute("disabled") || e.getAttribute("aria-disabled") === "true";
}
function rd(e = {}) {
	let { guess: t, label: n, metadata: r, textRef: i, index: a, list: o } = e, s = p.useContext(hl), { register: c, unregister: l, guessIndex: u } = o ?? s, d = -1, [f, m] = p.useState(a == null && t ? () => (d === -1 && (d = u()), d) : -1), h = a ?? f, g = hi(() => function(e, t) {
		let n = {
			element: null,
			index: e,
			setIndex(e) {
				n.index !== e && (n.index = e, t(e));
			}
		};
		return n;
	}(f, m)).current;
	return {
		ref: p.useCallback((e) => {
			g.element && l(g.element), g.element = e, e && c(e, {
				metadata: r ?? null,
				index: a ?? null,
				label: n,
				textRef: i,
				setIndex: g.setIndex
			});
		}, [
			a,
			c,
			l,
			r,
			n,
			i,
			g
		]),
		index: h
	};
}
function id(e = {}) {
	let { highlightItemOnHover: t, highlightedIndex: n, onHighlightedIndexChange: r } = aa(), { ref: i, index: a } = rd(e), o = n === a, s = p.useRef(null), c = Eo(i, s);
	return {
		compositeProps: {
			tabIndex: o ? 0 : -1,
			onFocus() {
				r(a);
			},
			onMouseMove() {
				let e = s.current;
				t && e && !o && !nd(e) && e.focus();
			}
		},
		compositeRef: c,
		index: a
	};
}
// node_modules/@base-ui/react/tabs/list/TabsListContext.mjs
m(), m(), m();
var ad = /*#__PURE__*/ p.createContext(void 0);
// node_modules/@base-ui/react/tabs/tab/TabsTab.mjs
m();
var od = /*#__PURE__*/ p.forwardRef(function(e, t) {
	let { className: n, disabled: r = !1, render: i, value: a, id: o, nativeButton: s = !0, style: c, ...l } = e, { value: u, getTabPanelIdByValue: d, onValueChange: f, orientation: m, tabActivationDirection: h } = Cl(), { activateOnFocus: g, registerTabResizeObserverElement: _, tabsListElement: v } = function() {
		let e = p.useContext(ad);
		if (e === void 0) throw Error(ra(65));
		return e;
	}(), { highlightedIndex: y, onHighlightedIndexChange: b } = aa(), x = Eu(e, Tu(o)) || void 0, { compositeProps: S, compositeRef: C, index: w } = id({ metadata: p.useMemo(() => ({
		disabled: r,
		id: x,
		value: a
	}), [
		r,
		x,
		a
	]) }), T = a === u, E = p.useRef(!1), D = p.useRef(null), O = X((e) => {
		D.current?.(), D.current = e ? _(e) : null;
	});
	Z(() => {
		E.current ? E.current = !1 : T && w > -1 && y !== w && (v != null && Q(v, ba(ya(v))) || r || b(w));
	}, [
		T,
		w,
		y,
		b,
		r,
		v
	]);
	let { getButtonProps: k, buttonRef: A } = wo({
		disabled: r,
		native: s,
		focusableWhenDisabled: !0
	}), j = d(a), M = p.useRef(!1);
	function N(e) {
		f(a, El(tu, e.nativeEvent, void 0, { activationDirection: "none" }));
	}
	return cs("button", e, {
		state: {
			disabled: r,
			active: T,
			orientation: m,
			tabActivationDirection: h
		},
		ref: [
			t,
			A,
			C,
			O
		],
		props: [
			S,
			{
				role: "tab",
				"aria-controls": j,
				"aria-selected": T,
				id: x,
				onClick: function(e) {
					T || r || N(e);
				},
				onFocus: function(e) {
					T || r || g && !M.current && N(e);
				},
				onPointerDown: function(e) {
					if (T || r) return;
					M.current = e.button !== 0;
					let t = ya(e.currentTarget);
					function n() {
						M.current = !1, t.removeEventListener("pointerup", n), t.removeEventListener("pointercancel", n);
					}
					t.addEventListener("pointerup", n), t.addEventListener("pointercancel", n);
				},
				[ed]: T ? "" : void 0,
				onKeyDownCapture() {
					E.current = !0;
				}
			},
			l,
			k
		],
		stateAttributesMapping: Tl
	});
});
// node_modules/@base-ui/react/internals/csp-context/CSPContext.mjs
m();
var sd = /*#__PURE__*/ p.createContext(void 0), cd = { disableStyleElements: !1 }, 
// node_modules/@floating-ui/utils/dist/floating-ui.utils.mjs
ld = Math.min, ud = Math.max, dd = Math.round, fd = Math.floor, pd = (e) => ({
	x: e,
	y: e
}), md = {
	left: "right",
	right: "left",
	bottom: "top",
	top: "bottom"
};
function hd(e, t, n) {
	return ud(e, ld(t, n));
}
function gd(e, t) {
	return typeof e == "function" ? e(t) : e;
}
function _d(e) {
	return e.split("-")[0];
}
function vd(e) {
	return e.split("-")[1];
}
function yd(e) {
	return e === "x" ? "y" : "x";
}
function bd(e) {
	return e === "y" ? "height" : "width";
}
function xd(e) {
	let t = e[0];
	return t === "t" || t === "b" ? "y" : "x";
}
function Sd(e) {
	return yd(xd(e));
}
function Cd(e) {
	return e.includes("start") ? e.replace("start", "end") : e.replace("end", "start");
}
function wd(e) {
	let t = _d(e);
	return md[t] + e.slice(t.length);
}
function Td(e) {
	return typeof e == "number" ? {
		top: e,
		right: e,
		bottom: e,
		left: e
	} : {
		top: e.top ?? 0,
		right: e.right ?? 0,
		bottom: e.bottom ?? 0,
		left: e.left ?? 0
	};
}
function Ed(e) {
	let { x: t, y: n, width: r, height: i } = e;
	return {
		width: r,
		height: i,
		top: n,
		left: t,
		right: t + r,
		bottom: n + i,
		x: t,
		y: n
	};
}
// node_modules/@base-ui/react/utils/popups/event.mjs
function ef(e) {
	e.preventDefault(), e.stopPropagation();
}
function tf(e) {
	return e.pointerType === "" && e.isTrusted ? !0 : pa && e.pointerType ? e.type === "click" && e.buttons === 1 : e.detail === 0 && !e.pointerType;
}
function nf(e) {
	return va ? !1 : !pa && e.width === 0 && e.height === 0 || e.type === "pointerdown" && e.width === 1 && e.height === 1 && e.pressure === 0 && e.detail === 0 && e.pointerType === "mouse" && (pa || e.buttons === 0) || e.width < 1 && e.height < 1 && e.pressure === 0 && e.detail === 0 && e.pointerType === "touch";
}
function rf(e, t) {
	let n = ["mouse", "pen"];
	return t || n.push("", void 0), n.includes(e);
}
function af(e) {
	return ga && e.movementX === 0 && e.movementY === 0;
}
// node_modules/@base-ui/react/internals/composite/listIndex.mjs
function of(e, t) {
	return t < 0 || t >= e.length;
}
function sf(e, t) {
	return lf(e.current, { disabledIndices: t });
}
function cf(e, t) {
	return lf(e.current, {
		decrement: !0,
		startingIndex: e.current.length,
		disabledIndices: t
	});
}
function lf(e, { startingIndex: t = -1, decrement: n, disabledIndices: r, amount: i = 1 } = {}) {
	let a = t;
	do
		a += n ? -i : i;
	while (a >= 0 && a <= e.length - 1 && uf(e, a, r));
	return a;
}
function uf(e, t, n, r = !1) {
	if (typeof n == "function" ? n(t) : n?.includes(t)) return !0;
	let i = e[t];
	return i ? i.matches(":disabled") || !n && nd(i) ? !0 : r ? i.hidden : !df(i) : !1;
}
function df(e, t = e ? si(e) : null) {
	return !e || !e.isConnected || !t || t.visibility === "hidden" || t.visibility === "collapse" ? !1 : typeof e.checkVisibility == "function" ? e.checkVisibility() : t.display !== "none" && t.display !== "contents";
}
// node_modules/@base-ui/react/internals/composite/composite.mjs
var ff = "ArrowUp", pf = "ArrowDown", mf = "ArrowLeft", hf = "ArrowRight", gf = /* @__PURE__ */ new Set([
	ff,
	pf,
	mf,
	hf,
	"Home",
	"End"
]), _f = [
	"Shift",
	"Control",
	"Alt",
	"Meta"
];
function vf(e) {
	return xr(e) && (e.tagName === "TEXTAREA" || e.tagName === "INPUT" && e.selectionStart != null);
}
function yf(e, t, n, r) {
	e && t && t.scrollTo && e.scrollTo({
		left: bf(e, t, !0, r !== "vertical", n === "ltr"),
		top: bf(e, t, !1, r !== "horizontal", !1),
		behavior: "auto"
	});
}
function bf(e, t, n, r, i) {
	let a = n ? "Left" : "Top", o = n ? "Right" : "Bottom", s = n ? "Width" : "Height", c = e[`scroll${a}`], l = e[`client${s}`];
	if (r && l < e[`scroll${s}`]) {
		let r = function(e, t) {
			let n = xf(e), r = xf(t), i = n.left - r.left - t.clientLeft, a = n.top - r.top - t.clientTop, o = li(e);
			for (; xr(o) && o !== t && !oi(o);) i -= o.scrollLeft, a -= o.scrollTop, o = li(o);
			return {
				left: i,
				top: a
			};
		}(t, e)[n ? "left" : "top"], u = si(e), d = si(t), f = parseFloat(u[`scrollPadding${a}`]) || 0, p = parseFloat(u[`scrollPadding${o}`]) || 0, m = r - (parseFloat(d[`scrollMargin${a}`]) || 0), h = r + t[`offset${s}`] + (parseFloat(d[`scrollMargin${o}`]) || 0), g = m < c + f;
		if (h > c + l - p && (i || !g)) return h - l + p;
		if (g) return m - f;
	}
	return c;
}
function xf(e) {
	let t = 0, n = 0, r = e;
	for (; r != null;) {
		t += r.offsetLeft, n += r.offsetTop;
		let e = r.offsetParent;
		e != null && (t += e.clientLeft, n += e.clientTop), r = e;
	}
	return {
		left: t,
		top: n
	};
}
// node_modules/@base-ui/utils/inertValue.mjs
function Sf(e) {
	return rs(19) ? e : e ? "true" : void 0;
}
// node_modules/@base-ui/utils/useOnMount.mjs
m();
function Cf(e) {
	p.useEffect(e, os);
}
// node_modules/@base-ui/utils/useAnimationFrame.mjs
var wf = null, Tf = new class {
	callbacks = [];
	callbacksCount = 0;
	nextId = 1;
	startId = 1;
	isScheduled = !1;
	tick = (e) => {
		this.isScheduled = !1;
		let t = this.callbacks, n = this.callbacksCount;
		if (this.callbacks = [], this.callbacksCount = 0, this.startId = this.nextId, n > 0) for (let n = 0; n < t.length; n += 1) t[n]?.(e);
	};
	request(e) {
		let t = this.nextId;
		return this.nextId += 1, this.callbacks.push(e), this.callbacksCount += 1, this.isScheduled ||= (requestAnimationFrame(this.tick), !0), t;
	}
	cancel(e) {
		let t = e - this.startId;
		t < 0 || t >= this.callbacks.length || this.callbacks[t] !== null && (this.callbacks[t] = null, --this.callbacksCount);
	}
}(), Ef = class e {
	static create() {
		return new e();
	}
	static request(e) {
		return Tf.request(e);
	}
	static cancel(e) {
		return Tf.cancel(e);
	}
	currentId = wf;
	request(e) {
		this.cancel(), this.currentId = Tf.request(() => {
			this.currentId = wf, e();
		});
	}
	cancel = () => {
		this.currentId !== wf && (Tf.cancel(this.currentId), this.currentId = wf);
	};
	disposeEffect = () => this.cancel;
};
function ep() {
	let e = hi(Ef.create).current;
	return Cf(e.disposeEffect), e;
}
// node_modules/@base-ui/react/utils/resolveRef.mjs
function tp(e) {
	return e == null ? e : "current" in e ? e.current : e;
}
// node_modules/@base-ui/react/utils/getFiniteAnimations.mjs
function np(e) {
	let t = e.effect?.getTiming();
	return t?.duration !== 1e400 && t?.iterations !== 1e400;
}
// node_modules/@base-ui/react/internals/createFlushBeforePaint.mjs
function rp() {
	let e = null;
	return function(t) {
		if (!e) {
			let t = [];
			e = t, queueMicrotask(() => {
				e = null, pr.flushSync(() => {
					for (let e of t) e();
				});
			});
		}
		e.push(t);
	};
}
var ip = (
// node_modules/@base-ui/react/internals/useAnimationsFinished.mjs
function(e) {
	let t = [];
	return (n) => {
		t.length || queueMicrotask(() => {
			let n = t;
			t = [], e(n);
		}), t.push(n);
	};
})((e) => {
	let t = /* @__PURE__ */ new Map();
	for (let [n] of e) t.set(n, void 0);
	let n = t.size, r, i;
	for (let [a, o] of e) {
		let e = t.get(a);
		if (!e) {
			--n;
			let o = a.getRootNode();
			if (o === r && !i) {
				i = /* @__PURE__ */ new Map();
				for (let e of o.getAnimations()) {
					let t = e.effect;
					t.pseudoElement || i.set(t.target, [...i.get(t.target) ?? [], e]);
				}
			}
			e = o === r ? i.get(a) ?? [] : a.getAnimations(), n > 1 && e.length && a.isConnected && o.getAnimations && (r ??= o), t.set(a, e);
		}
		o(e);
	}
}), ap = rp();
function op(e, t, n) {
	let r = ep();
	return X((i, a) => {
		r.cancel();
		let o = tp(e);
		if (o == null) return;
		let s = o, c = () => {
			n ? ap(() => {
				a?.aborted || i();
			}) : pr.flushSync(i);
		};
		if (typeof s.getAnimations != "function" || globalThis.BASE_UI_ANIMATIONS_DISABLED) {
			i();
			return;
		}
		function l() {
			ip([s, u]);
		}
		function u(e) {
			Promise.all(e.filter(np).map((e) => e.finished.then(as))).then(() => {
				a?.aborted || c();
			}, () => {
				a?.aborted || l();
			});
		}
		if (t) {
			let e = to;
			if (!s.hasAttribute(e)) {
				r.request(l);
				return;
			}
			let t = new MutationObserver(() => {
				s.hasAttribute(e) || (t.disconnect(), l());
			});
			t.observe(s, {
				attributes: !0,
				attributeFilter: [e]
			}), a?.addEventListener("abort", () => t.disconnect(), { once: !0 });
		} else r.request(l);
	});
}
function sp(e) {
	let { enabled: t = !0, open: n, ref: r, batch: i, restartKey: a, onComplete: o } = e, s = X(o), c = op(r, n, i);
	p.useEffect(() => {
		if (!t) return;
		let e = new AbortController();
		return c(s, e.signal), () => {
			e.abort();
		};
	}, [
		t,
		n,
		s,
		c,
		a
	]);
}
function cp(e, t = !1, n = !1, r) {
	let [i, a] = p.useState(e && t ? "idle" : void 0), [o, s] = p.useState(e && !r);
	return e && !o && (s(!0), a("starting")), !e && o && i !== "ending" && !n && a("ending"), !e && !o && i === "ending" && a(void 0), Z(() => {
		if (!e && o && i !== "ending" && n) {
			let e = Ef.request(() => {
				a("ending");
			});
			return () => {
				Ef.cancel(e);
			};
		}
	}, [
		e,
		o,
		i,
		n
	]), Z(() => {
		if (!e || t || i === void 0) return;
		let n = Ef.request(() => {
			a(void 0);
		});
		return () => {
			Ef.cancel(n);
		};
	}, [
		t,
		e,
		i
	]), Z(() => {
		if (!e || !t) return;
		o && i !== "idle" && a("starting");
		let n = Ef.request(() => {
			a("idle");
		});
		return () => {
			Ef.cancel(n);
		};
	}, [
		t,
		e,
		o,
		i
	]), {
		mounted: o,
		setMounted: s,
		transitionStatus: i
	};
}
function lp(e, t, n = 0, r = !1) {
	let i = -1;
	for (let n = 0; n < e.length; n += 1) {
		let a = e[n];
		if (a && !uf(e, n, t, r)) {
			if (a.hasAttribute("data-composite-item-active")) return n;
			i === -1 && (i = n);
		}
	}
	return i === -1 ? n : i;
}
// node_modules/@base-ui/react/internals/direction-context/DirectionContext.mjs
m(), m(), m(), m();
var up = /*#__PURE__*/ p.createContext(void 0);
function dp() {
	return p.useContext(up)?.direction ?? "ltr";
}
function fp(e) {
	let { render: t, className: n, style: r, refs: i = os, props: a = os, state: o, stateAttributesMapping: s, highlightedIndex: c, onHighlightedIndexChange: l, orientation: u, grid: d, loopFocus: f, onLoop: m, enableHomeAndEndKeys: h, onMapChange: g, stopEventPropagation: _ = !0, rootRef: v, disabledIndices: y, modifierKeys: b, highlightItemOnHover: x = !1, tag: S = "div", ...C } = e, { props: w, highlightedIndex: T, onHighlightedIndexChange: E, elementsRef: D, onMapChange: O, relayKeyboardEvent: k, syncTabStop: A } = function(e) {
		let { loopFocus: t = !0, orientation: n = "both", grid: r, onLoop: i, direction: a, highlightedIndex: o, onHighlightedIndexChange: s, rootRef: c, enableHomeAndEndKeys: l, stopEventPropagation: u, disabledIndices: d, modifierKeys: f = os } = e, [m, h] = p.useState(0), g = p.useRef(null), _ = Eo(g, c), v = p.useRef([]), y = p.useRef(!1), b = p.useRef(null), x = o ?? m, S = X((e, t) => {
			if (b.current = v.current[e] ?? null, (s ?? h)(e), t) {
				let t = v.current[e];
				yf(g.current, t, a, n);
			}
		}), C = X(() => {
			let e = v.current;
			if (e[x]?.isConnected === !1) return null;
			let t = ba(ya(g.current)), n = e.find((e) => e === t) ?? e.find((e) => e?.hasAttribute("data-composite-item-active")) ?? null, r = n ? e.indexOf(n) : -1, i = r;
			return (!n || n !== t) && uf(e, r === -1 ? x : r, d) && (i = lp(e, d, -1)) === -1 && (i = df(g.current) ? r : lp(e, d, r, !0)), i !== -1 && S(i), n;
		}), w = X((e) => {
			if (e.size === 0) return;
			let t = ba(ya(g.current));
			if (y.current) {
				let e = v.current, n = e.indexOf(b.current), r = t ? e.indexOf(t) : -1;
				if (n === -1 && r !== -1) S(r);
				else if (n === -1) {
					let t = e[x];
					!t || uf(e, x, d) ? S(lp(e, d)) : b.current = t;
				} else n !== x && S(n);
			} else y.current = !0, yf(g.current, C(), a, n);
		});
		Z(() => {
			if (d == null || o != null || !y.current) return;
			let e = v.current;
			if (uf(e, x, d)) {
				let t = lf(e, { disabledIndices: d });
				of(e, t) || S(t);
			}
		}, [
			d,
			o,
			x,
			v,
			S
		]);
		let T = X((e, t, n) => i ? i(e, t, n, v) : n), E = X((e) => {
			let o = e.key === "Home" || e.key === "End";
			if (!gf.has(e.key) || !l && o || function(e, t) {
				for (let n of _f) if (!t.includes(n) && e.getModifierState(n)) return !0;
				return !1;
			}(e, f) || !g.current) return;
			let s = a === "rtl", c = s ? mf : hf, p = s ? hf : mf, m = n === "vertical" ? pf : c, h = n === "vertical" ? ff : p, _ = Sa(e.nativeEvent);
			if (_ != null && vf(_) && !nd(_)) {
				let t = _.selectionStart, n = _.selectionEnd, r = _.value;
				if (t == null || e.shiftKey || t !== n || e.key !== h && t < r.length || e.key !== m && t > 0) return;
			}
			let y = x, b = sf(v, d), C = cf(v, d);
			r && (y = r({
				disabledIndices: d,
				elementsRef: v,
				event: e,
				highlightedIndex: x,
				loopFocus: t,
				maxIndex: C,
				minIndex: b,
				onLoop: T,
				orientation: n,
				rtl: s
			}));
			let w = n !== "vertical" && e.key === c || n !== "horizontal" && e.key === "ArrowDown", E = n !== "vertical" && e.key === p || n !== "horizontal" && e.key === "ArrowUp";
			l && (e.key === "Home" ? y = b : e.key === "End" && (y = C)), y === x && (w || E) && (t && y === (w ? C : b) ? (y = w ? b : C, i && (y = i(e, x, y, v))) : y = lf(v.current, {
				startingIndex: y,
				decrement: E,
				disabledIndices: d
			})), y !== x && !of(v.current, y) && (u && e.stopPropagation(), (r || o || w || E) && e.preventDefault(), S(y, !0), queueMicrotask(() => {
				v.current[y]?.focus();
			}));
		});
		function D(e) {
			return !Q(g.current, e.target);
		}
		return {
			props: {
				[td]: "",
				ref: _,
				onFocus(e) {
					if (D(e)) return;
					let t = Sa(e.nativeEvent), n = v.current.indexOf(t);
					n !== -1 && S(n), t != null && vf(t) && t.setSelectionRange(0, t.value.length);
				},
				onKeyDown(e) {
					D(e) || E(e);
				}
			},
			highlightedIndex: x,
			onHighlightedIndexChange: S,
			elementsRef: v,
			onMapChange: w,
			relayKeyboardEvent: E,
			syncTabStop: C
		};
	}({
		grid: d,
		loopFocus: f,
		onLoop: m,
		orientation: u,
		highlightedIndex: c,
		onHighlightedIndexChange: l,
		rootRef: v,
		stopEventPropagation: _,
		enableHomeAndEndKeys: h,
		direction: dp(),
		disabledIndices: y,
		modifierKeys: b
	}), j = cs(S, e, {
		state: o,
		ref: i,
		props: [
			w,
			...a,
			C
		],
		stateAttributesMapping: s
	}), M = p.useMemo(() => ({
		highlightedIndex: T,
		onHighlightedIndexChange: E,
		highlightItemOnHover: x,
		relayKeyboardEvent: k,
		syncTabStop: A
	}), [
		T,
		E,
		x,
		k,
		A
	]);
	return /*#__PURE__*/ (0, Y.jsx)(ia.Provider, {
		value: M,
		children: /*#__PURE__*/ (0, Y.jsx)(xl, {
			elementsRef: D,
			onMapChange: (e) => {
				g?.(e), O(e);
			},
			children: j
		})
	});
}
// node_modules/@base-ui/react/tabs/list/TabsList.mjs
m(), m();
var pp = /*#__PURE__*/ p.forwardRef(function(e, t) {
	let { activateOnFocus: n = !1, className: r, loopFocus: i = !0, render: a, style: o, ...s } = e, { orientation: c, setTabMap: l, tabActivationDirection: u } = Cl(), [d, f] = p.useState(0), [m, h] = p.useState(null), g = p.useRef(/* @__PURE__ */ new Set()), _ = p.useRef(/* @__PURE__ */ new Set()), v = p.useRef(null);
	Z(() => {
		if (typeof ResizeObserver > "u") return;
		let e = new ResizeObserver(() => {
			g.current.forEach((e) => {
				e();
			});
		});
		return v.current = e, m && e.observe(m), _.current.forEach((t) => {
			e.observe(t);
		}), () => {
			e.disconnect(), v.current = null;
		};
	}, [m]);
	let y = X((e) => (g.current.add(e), () => {
		g.current.delete(e);
	})), b = X((e) => (_.current.add(e), v.current?.observe(e), () => {
		_.current.delete(e), v.current?.unobserve(e);
	})), x = {
		orientation: c,
		tabActivationDirection: u
	}, S = {
		"aria-orientation": c === "vertical" ? "vertical" : void 0,
		role: "tablist"
	}, C = p.useMemo(() => ({
		activateOnFocus: n,
		registerIndicatorUpdateListener: y,
		registerTabResizeObserverElement: b,
		tabsListElement: m
	}), [
		n,
		y,
		b,
		m
	]);
	return /*#__PURE__*/ (0, Y.jsx)(ad.Provider, {
		value: C,
		children: /*#__PURE__*/ (0, Y.jsx)(fp, {
			render: a,
			className: r,
			style: o,
			state: x,
			refs: [t, h],
			props: [S, s],
			stateAttributesMapping: Tl,
			highlightedIndex: d,
			enableHomeAndEndKeys: !0,
			loopFocus: i,
			orientation: c,
			onHighlightedIndexChange: f,
			onMapChange: l,
			disabledIndices: os
		})
	});
});
// src/components/common/table-group-tabs-layout.ts
function mp(e, t) {
	let n = e.filter((e) => e.pinned), r = e.filter((e) => !e.pinned), i = t.flatMap((e) => r.filter((t) => t.id === e));
	return [
		...n,
		...i,
		...r.filter((e) => !t.includes(e.id))
	];
}
function hp(e, t) {
	if (e.reduce((e, n) => e + (t.widths[n.id] ?? 0), 0) + Math.max(0, e.length - 1) * t.gap <= t.available) return e.length;
	let n = t.available - t.trigger - t.gap, r = 0, i = 0;
	for (let a = 0; a < e.length; a++) {
		let o = e[a];
		if (!o) continue;
		let s = t.widths[o.id] ?? 0, c = r + (a > 0 ? t.gap : 0) + s;
		if (c > n) break;
		r = c, i += 1;
	}
	return i;
}
// node_modules/@base-ui/react/menu/positioner/MenuPositionerContext.mjs
m();
var gp = /*#__PURE__*/ p.createContext(void 0);
// node_modules/@base-ui/react/menu/root/MenuRootContext.mjs
m();
var _p = /*#__PURE__*/ p.createContext(void 0), vp = /*#__PURE__*/ p.createContext(!1);
function yp(e) {
	let t = p.useContext(_p);
	if (t === void 0 && !e) throw Error(ra(36));
	return t;
}
// node_modules/@base-ui/react/context-menu/root/ContextMenuRootContext.mjs
m();
var bp = /*#__PURE__*/ p.createContext(void 0);
function xp(e = !0) {
	let t = p.useContext(bp);
	if (t === void 0 && !e) throw Error(ra(25));
	return t;
}
// node_modules/@base-ui/react/menu/filter-root/MenuFilterContext.mjs
m();
var Sp = /*#__PURE__*/ p.createContext(null);
function Cp(e = "root") {
	let t = p.useContext(Sp), n = p.useContext(_p);
	return t === null || n === void 0 ? null : (e === "submenu-trigger" ? n.virtualFocus || n.parentVirtualFocus : n.virtualFocus) ? t : null;
}
var wp = {
	visible: !0,
	ref: null
};
function Tp() {
	return wp;
}
function Ep(e, t, n = "root") {
	let r = Cp(n), i = ((n === "submenu-trigger" ? r?.useSubmenuTrigger : r?.useItem) ?? Tp)({
		label: e.label,
		children: e.children,
		render: e.render
	}), a = Eo(t, i.ref);
	return {
		visible: i.visible,
		ref: a,
		props: i.props
	};
}
// node_modules/@base-ui/react/utils/popups/createEventEmitter.mjs
function em() {
	let e = /* @__PURE__ */ new Map();
	return {
		emit(t, n) {
			e.get(t)?.forEach((e) => e(n));
		},
		on(t, n) {
			e.has(t) || e.set(t, /* @__PURE__ */ new Set()), e.get(t).add(n);
		},
		off(t, n) {
			e.get(t)?.delete(n);
		}
	};
}
// node_modules/@base-ui/react/menu/utils/menuTreeEvents.mjs
var tm = /* @__PURE__ */ new WeakMap();
function nm(e) {
	let t = tm.get(e);
	return t || (t = em(), tm.set(e, t)), t;
}
// node_modules/@base-ui/react/menu/item/useMenuItemCommonProps.mjs
function rm(e) {
	e.preventDefault();
}
// node_modules/@base-ui/react/menu/item/useMenuItem.mjs
m();
// node_modules/@base-ui/react/menu/checkbox-item/MenuCheckboxItemDataAttributes.mjs
var im = "data-checked", am = "data-unchecked", 
// node_modules/@base-ui/react/menu/utils/stateAttributesMapping.mjs
om = {
	checked(e) {
		return e ? { [im]: "" } : { [am]: "" };
	},
	...io
};
// node_modules/@base-ui/react/menu/group/MenuGroupContext.mjs
m(), m();
var sm = /*#__PURE__*/ p.createContext(void 0);
// node_modules/@base-ui/utils/addEventListener.mjs
function $(e, t, n, r) {
	return e.addEventListener(t, n, r), () => {
		e.removeEventListener(t, n, r);
	};
}
// node_modules/@base-ui/utils/mergeCleanups.mjs
function cm(...e) {
	return () => {
		for (let t = 0; t < e.length; t += 1) {
			let n = e[t];
			n && n();
		}
	};
}
// node_modules/@base-ui/utils/useValueAsRef.mjs
function lm(e) {
	let t = hi(um, e).current;
	return t.next = e, Z(t.effect), t;
}
function um(e) {
	let t = {
		current: e,
		next: e,
		effect: () => {
			t.current = t.next;
		}
	};
	return t;
}
// node_modules/@base-ui/utils/useTimeout.mjs
var dm = 0, fm = class e {
	static create() {
		return new e();
	}
	currentId = dm;
	start(e, t) {
		this.clear(), this.currentId = setTimeout(() => {
			this.currentId = dm, t();
		}, e);
	}
	isStarted() {
		return this.currentId !== dm;
	}
	clear = () => {
		this.currentId !== dm && (clearTimeout(this.currentId), this.currentId = dm);
	};
	disposeEffect = () => this.clear;
};
function pm() {
	let e = hi(fm.create).current;
	return Cf(e.disposeEffect), e;
}
// node_modules/@base-ui/utils/visuallyHidden.mjs
var mm = {
	clipPath: "inset(50%)",
	overflow: "hidden",
	whiteSpace: "nowrap",
	border: 0,
	padding: 0,
	width: 1,
	height: 1,
	margin: -1
}, hm = {
	...mm,
	position: "fixed",
	margin: 0,
	top: -1,
	left: 0
}, gm = {
	...mm,
	position: "absolute"
}, _m = {
	...hm,
	width: 0,
	height: 0,
	top: 0
};
// node_modules/@base-ui/react/utils/popups/focus/FocusGuard.mjs
m();
var vm = /*#__PURE__*/ p.forwardRef(function(e, t) {
	let [n, r] = p.useState();
	Z(() => {
		_a && ga && r("button");
	}, []);
	let i = {
		tabIndex: 0,
		role: n
	};
	return /*#__PURE__*/ (0, Y.jsx)("span", {
		...e,
		ref: t,
		style: hm,
		"aria-hidden": !n || void 0,
		...i,
		"data-base-ui-focus-guard": ""
	});
}), 
// node_modules/@base-ui/react/utils/popups/focus/tabbable.mjs
ym = "a[href],button,input,select,textarea,summary,details,iframe,object,embed,[tabindex],[contenteditable]:not([contenteditable=\"false\"]),audio[controls],video[controls]";
function bm(e) {
	let t = e.assignedSlot;
	if (t) return t;
	if (e.parentElement) return e.parentElement;
	let n = e.getRootNode();
	return Sr(n) ? n.host : null;
}
function xm(e) {
	return Array.from(e.children).find((e) => gr(e) === "summary");
}
function Sm(e) {
	let t = e ? gr(e) : "";
	return e != null && e.matches(ym) && (t !== "summary" || e.parentElement != null && gr(e.parentElement) === "details" && xm(e.parentElement) === e) && (t !== "details" || xm(e) == null) && (t !== "input" || e.type !== "hidden");
}
function Cm(e) {
	if (!Sm(e) || !e.isConnected || e.matches(":disabled")) return !1;
	for (let t = e; t; t = bm(t)) {
		let n = t !== e, r = gr(t) === "slot";
		if (t.hasAttribute("inert") || n && gr(t) === "details" && !t.open && !Q(xm(t), e) || t.hasAttribute("hidden") || !r && !wm(t, n)) return !1;
	}
	return !0;
}
function wm(e, t) {
	let n = si(e);
	return t ? n.display !== "none" : df(e, n);
}
function Tm(e) {
	let t = e.tabIndex;
	if (t < 0) {
		let t = gr(e);
		if (t === "details" || t === "audio" || t === "video" || xr(e) && e.isContentEditable) return 0;
	}
	return t;
}
function Em(e) {
	return gr(e) === "input" && e.type === "radio" && e.name !== "" ? e : null;
}
function eh(e, t) {
	let n = Em(e);
	if (!n) return !0;
	let r = t.find((e) => {
		let t = Em(e);
		return t?.name === n.name && t.form === n.form && t.checked;
	});
	return r ? r === n : t.find((e) => {
		let t = Em(e);
		return t?.name === n.name && t.form === n.form;
	}) === n;
}
function th(e, t, n) {
	(function(e) {
		if (xr(e) && gr(e) === "slot") {
			let t = e.assignedElements({ flatten: !0 });
			if (t.length > 0) return t;
		}
		return xr(e) && e.shadowRoot ? Array.from(e.shadowRoot.children) : Array.from(e.children);
	})(e).forEach((e) => {
		t(e) && n.push(e), th(e, t, n);
	});
}
function nh(e) {
	return Cm(e) && Tm(e) >= 0;
}
function rh(e) {
	let t = [];
	return th(e, Sm, t), t.filter(Cm);
}
function ih(e) {
	let t = rh(e);
	return t.filter((e) => Tm(e) >= 0 && eh(e, t));
}
function ah(e, t) {
	let n = ih(e), r = n.length;
	if (r === 0) return;
	let i = ba(ya(e)), a = n.indexOf(i);
	return n[a === -1 ? t === 1 ? 0 : r - 1 : a + t];
}
function oh(e) {
	return ah(ya(e).body, 1) || e;
}
function sh(e) {
	return ah(ya(e).body, -1) || e;
}
function ch(e, t, n) {
	if (!e) return null;
	let r = [];
	th(ya(e).body, Sm, r);
	let i = r.indexOf(e);
	if (i === -1) return null;
	let a = r.filter(Cm);
	for (let e = 1; e < r.length; e += 1) {
		let o = r[(i + t * e + r.length) % r.length];
		if (!Q(n, o) && nh(o) && eh(o, a)) return o;
	}
	return r[i];
}
function lh(e, t) {
	let n = t || e.currentTarget, r = e.relatedTarget;
	return !r || !Q(n, r);
}
function uh(e) {
	let t = [];
	th(e, (e) => xr(e) && e.matches("[data-tabindex]"), t), t.forEach((e) => {
		let t = e.dataset.tabindex;
		delete e.dataset.tabindex, t ? e.setAttribute("tabindex", t) : e.removeAttribute("tabindex");
	});
}
// node_modules/@base-ui/react/utils/popups/createAttribute.mjs
function dh(e) {
	return `data-base-ui-${e}`;
}
// node_modules/@base-ui/react/utils/popups/focus/enqueueFocus.mjs
var fh = 0;
function ph(e, t) {
	let { preventScroll: n, sync: r, shouldFocus: i } = t;
	cancelAnimationFrame(fh);
	function a() {
		(!i || i()) && e?.focus({ preventScroll: n });
	}
	if (r) return a(), as;
	let o = requestAnimationFrame(a);
	return fh = o, () => {
		fh === o && (cancelAnimationFrame(o), fh = 0);
	};
}
// node_modules/@base-ui/react/utils/popups/focus/markOthers.mjs
var mh = "data-base-ui-inert", hh = /* @__PURE__ */ new WeakMap(), gh = /* @__PURE__ */ new WeakSet(), _h = /* @__PURE__ */ new WeakMap(), vh = 0;
function yh(e) {
	return e ? Sr(e) ? e.host : yh(e.parentNode) : null;
}
var bh = (e, t) => t.map((t) => {
	if (e.contains(t)) return t;
	let n = yh(t);
	return e.contains(n) ? n : null;
}).filter((e) => e != null), xh = (e) => {
	let t = /* @__PURE__ */ new Set();
	return e.forEach((e) => {
		let n = e;
		for (; n && !t.has(n);) t.add(n), n = n.parentNode;
	}), t;
}, Sh = (e, t, n) => {
	let r = [], i = (e) => {
		e && !n.has(e) && Array.from(e.children).forEach((e) => {
			gr(e) !== "script" && (t.has(e) ? i(e) : r.push(e));
		});
	};
	return i(e), r;
};
function Ch(e, t = {}) {
	let { ariaHidden: n = !1, mark: r = !0 } = t, i = ya(e[0]).body, a = bh(i, e), o = r ? Sh(i, xh(a), new Set(a)) : [], s = [], c = [];
	if (n) {
		let e = bh(i, Array.from(i.querySelectorAll("[aria-live]:not([aria-live=\"off\" i])"))), t = a.concat(e);
		Sh(i, xh(t), new Set(t)).forEach((e) => {
			let t = e.getAttribute("aria-hidden"), n = t !== null && t !== "false", r = (hh.get(e) || 0) + 1;
			hh.set(e, r), s.push(e), r === 1 && n && gh.add(e), n || e.setAttribute("aria-hidden", "true");
		});
	}
	return o.forEach((e) => {
		let t = (_h.get(e) || 0) + 1;
		_h.set(e, t), c.push(e), t === 1 && e.setAttribute(mh, "");
	}), vh += 1, () => {
		s.forEach((e) => {
			let t = (hh.get(e) || 0) - 1;
			hh.set(e, t), t || (gh.has(e) || e.removeAttribute("aria-hidden"), gh.delete(e));
		}), c.forEach((e) => {
			let t = (_h.get(e) || 0) - 1;
			_h.set(e, t), t || e.removeAttribute(mh);
		}), --vh || (hh = /* @__PURE__ */ new WeakMap(), gh = /* @__PURE__ */ new WeakSet(), _h = /* @__PURE__ */ new WeakMap());
	};
}
// node_modules/@base-ui/react/internals/constants.mjs
var wh = { style: { transition: "none" } }, Th = { fallbackAxisSide: "none" }, Eh = { fallbackAxisSide: "end" }, eg = {
	clipPath: "inset(50%)",
	position: "fixed",
	top: 0,
	left: 0
};
// node_modules/@base-ui/react/utils/popups/portal/FloatingPortal.mjs
m();
var tg = /*#__PURE__*/ p.createContext(null), ng = () => p.useContext(tg), rg = dh("portal"), ig = rp();
function ag(e) {
	let { node: t } = e, [n] = p.useState(t);
	return t && t !== n ? /*#__PURE__*/ pr.createPortal(e.children, t) : null;
}
var og = /*#__PURE__*/ p.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, children: a, container: o, portalOwnerRole: s, ...c } = e, { node: l, nodeId: u, subtree: d } = function(e) {
		let { ref: t, container: n, componentProps: r, elementProps: i, children: a } = e, o = wu(), s = ng()?.portalNode, [c, l] = p.useState(null), [u, d] = p.useState(null), f = X((e) => {
			e !== null && d(e);
		}), m = p.useRef(null), [h, g] = p.useState(0), _ = p.useRef(null);
		Z(() => {
			let e = _.current;
			e && (_.current = null, ig(e));
		}, [h]), Z(() => {
			if (n === null) {
				m.current && (m.current = null, d(null), l(null));
				return;
			}
			let e = !1;
			function t() {
				if (e) return;
				let t = (n && (yr(n) ? n : n.current)) ?? s ?? document.body;
				m.current !== t && (m.current = t, d(null), l(t));
			}
			return n && !yr(n) && !n.current ? (_.current = t, g((e) => e + 1)) : t(), () => {
				e = !0, _.current === t && (_.current = null);
			};
		}, [n, s]);
		let v = cs("div", r, {
			ref: [t, f],
			props: [{
				id: o,
				[rg]: ""
			}, i]
		}), y = /*#__PURE__*/ p.isValidElement(v) ? v.props : null, b = /*#__PURE__*/ (0, Y.jsx)(ag, {
			node: u,
			children: a
		}), x = null;
		return c && v && (x = y && typeof v.type == "string" && rg in y ? /*#__PURE__*/ pr.createPortal(/*#__PURE__*/ p.cloneElement(v, void 0, y.children, b), c) : /*#__PURE__*/ (0, Y.jsxs)(p.Fragment, { children: [/*#__PURE__*/ pr.createPortal(v, c), b] })), {
			node: u,
			nodeId: y?.id,
			subtree: x
		};
	}({
		container: o,
		ref: t,
		componentProps: e,
		elementProps: c,
		children: a
	}), f = p.useRef(null), m = p.useRef(null), h = p.useRef(null), g = p.useRef(null), [_, v] = p.useState(null), y = p.useRef(!1), b = _?.modal, x = _?.open, S = !!_ && !_.modal && _.open && !!l;
	p.useEffect(() => {
		if (!l || b) return;
		function e(e) {
			l && lh(e) && (e.type === "focusin" ? y.current &&= (uh(l), !1) : e.relatedTarget && (function(e) {
				ih(e).forEach((e) => {
					e.dataset.tabindex = e.getAttribute("tabindex") || "", e.setAttribute("tabindex", "-1");
				});
			}(l), y.current = !0));
		}
		return cm($(l, "focusin", e, !0), $(l, "focusout", e, !0));
	}, [l, b]), Z(() => {
		l && x === !0 && y.current && (uh(l), y.current = !1);
	}, [x, l]);
	let C = p.useMemo(() => ({
		beforeOutsideRef: f,
		afterOutsideRef: m,
		beforeInsideRef: h,
		afterInsideRef: g,
		portalNode: l,
		setFocusManagerState: v
	}), [l]);
	return /*#__PURE__*/ (0, Y.jsxs)(tg.Provider, {
		value: C,
		children: [
			d,
			S && /*#__PURE__*/ (0, Y.jsx)(vm, {
				"data-type": "outside",
				ref: f,
				onFocus: (e) => {
					lh(e, l) ? h.current?.focus() : sh(_.domReference)?.focus();
				}
			}),
			S && /*#__PURE__*/ (0, Y.jsx)("span", {
				role: s,
				"aria-owns": u,
				style: eg
			}),
			S && /*#__PURE__*/ (0, Y.jsx)(vm, {
				"data-type": "outside",
				ref: m,
				onFocus: (e) => {
					lh(e, l) ? g.current?.focus() : (oh(_.domReference)?.focus(), _.closeOnFocusOut && _.onOpenChange(!1, El("focus-out", e.nativeEvent)));
				}
			})
		]
	});
});
// node_modules/@base-ui/react/utils/popups/focus/FloatingFocusManager.mjs
m();
var sg = 20, cg = [];
function lg() {
	cg = cg.filter((e) => e.deref()?.isConnected);
}
function ug(e) {
	lg(), e && gr(e) !== "body" && (cg.push(new WeakRef(e)), cg.length > sg && (cg = cg.slice(-20)));
}
function dg(e) {
	lg();
	for (let t = cg.length - 1; t >= 0; --t) {
		let n = cg[t].deref();
		if (!e || !xa(n, "[hidden],[data-base-ui-inert]")) return n;
	}
}
function fg(e) {
	if (e.hasAttribute("tabindex") && !e.hasAttribute("data-tabindex") || !e.getAttribute("role")?.includes("dialog")) return;
	let t = rh(e).filter((e) => {
		let t = e.getAttribute("data-tabindex") || "";
		return nh(e) || e.hasAttribute("data-tabindex") && !t.startsWith("-");
	}), n = e.getAttribute("tabindex");
	t.length === 0 ? n !== "0" && (e.setAttribute("tabindex", "0"), e.setAttribute("data-tabindex", "0")) : (n !== "-1" || e.hasAttribute("data-tabindex") && e.getAttribute("data-tabindex") !== "-1") && (e.setAttribute("tabindex", "-1"), e.setAttribute("data-tabindex", "-1"));
}
function pg(e) {
	let { store: t, children: n, disabled: r = !1, initialFocus: i = !0, returnFocus: a = !0, explicitReturnFocus: o, restoreFocus: s = !1, modal: c = !0, closeOnFocusOut: l = !0, openInteractionType: u = "", nextFocusableElement: d, previousFocusableElement: f, beforeContentFocusGuardRef: m, getInsideElements: h } = e, g = t.useState("open"), _ = t.useState("anchorElement"), v = t.useState("positionerElement"), y = t.context, { events: b } = y, x = i === !1, S = xo(_) && x, C = lm(i), w = lm(a), T = lm(o), E = lm(u), D = lm(g), O = t.useState("popupTree"), k = ng(), A = p.useRef(!1), j = p.useRef(!1), M = p.useRef(!1), N = p.useRef(null), P = p.useRef(""), F = p.useRef(""), I = p.useRef(null), L = p.useRef(null), R = Eo(I, m, k?.beforeInsideRef), z = Eo(L, k?.afterInsideRef), B = pm(), V = pm(), H = ep(), U = So(v), W = X((e = U) => e ? ih(e) : []), G = X(() => h?.().filter((e) => e != null) ?? []);
	p.useEffect(() => r || !c ? void 0 : $(ya(U), "keydown", function(e) {
		e.key === "Tab" && Q(U, ba(ya(U))) && W().length === 0 && !S && ef(e);
	}), [
		r,
		U,
		c,
		S,
		W
	]), p.useEffect(() => {
		if (r || !g) return;
		let e = ya(U);
		function t() {
			M.current = !1;
		}
		return cm($(e, "pointerdown", function(e) {
			let t = Sa(e), n = G(), r = Q(v, t) || Q(_, t) || Q(k?.portalNode, t) || n.some((e) => Q(e, t));
			M.current = !r, F.current = e.pointerType || "keyboard", xa(t, "[data-base-ui-click-trigger]") && (j.current = !0, V.start(0, () => {
				j.current = !1;
			}));
		}, !0), $(e, "pointerup", t, !0), $(e, "pointercancel", t, !0), $(e, "keydown", function() {
			F.current = "keyboard";
		}, !0), t);
	}, [
		r,
		v,
		_,
		U,
		g,
		k,
		V,
		G
	]), p.useEffect(() => {
		if (r || !l) return;
		let e = ya(U), n = /* @__PURE__ */ new WeakSet();
		function i(r) {
			let i = r.relatedTarget, a = r.currentTarget, o = Sa(r);
			c && i == null && o != null && Q(v, o) && ug(o), queueMicrotask(() => {
				let l = t.select("popupNodeId"), u = t.context.triggerElements, p = G(), m = i?.hasAttribute(dh("focus-guard")) && [
					I.current,
					L.current,
					k?.beforeInsideRef.current,
					k?.afterInsideRef.current,
					k?.beforeOutsideRef.current,
					k?.afterOutsideRef.current,
					tp(f),
					tp(d)
				].includes(i), h = !(Q(_, i) || Q(v, i) || Q(i, v) || Q(k?.portalNode, i) || p.some((e) => Q(e, i)) || u.hasMatchingElement((e) => Q(e, i)) || m || O?.descendantContains(l, i, !1, !0) || O?.ancestors(l).some((e) => [e.context?.elements.floating, So(e.context?.elements.floating)].includes(i) || e.context?.elements.domReference === i));
				if (a === _ && U && fg(U), s && a !== _ && !df(o) && ba(e) === e.body) {
					if (xr(U) && (U.focus(), s === "popup")) {
						H.request(() => {
							let t = ba(e);
							(t == null || t === e.body) && U.focus();
						});
						return;
					}
					let t = W(), n = N.current, r = (n && t.includes(n) ? n : null) || t[t.length - 1] || U;
					xr(r) && r.focus();
				}
				n.has(r) || y.insideReactTree ? y.insideReactTree = !1 : (S || !c) && i && h && !j.current && (S || i !== dg()) && (A.current = !0, t.select("open") && t.setOpen(!1, El(ou, r)));
			});
		}
		let a = xr(_) ? _ : null;
		if (v || a) return cm(a && $(a, "focusout", i), a && $(a, "pointerdown", function() {
			j.current = !0, V.start(0, () => {
				j.current = !1;
			});
		}), v && $(v, "focusin", function(e) {
			let t = Sa(e);
			nh(t) && (N.current = t);
		}), v && $(v, "focusout", i), v && k && $(v, "focusout", function(e) {
			M.current || (n.add(e), y.insideReactTree = !0, B.start(0, () => {
				y.insideReactTree = !1;
			}));
		}, !0));
	}, [
		r,
		_,
		v,
		U,
		c,
		O,
		k,
		t,
		l,
		s,
		W,
		S,
		y,
		B,
		V,
		H,
		d,
		f,
		G
	]), p.useEffect(() => {
		if (r || !v || !g) return;
		let e = Array.from(k?.portalNode?.querySelectorAll(`[${dh("portal")}]`) || []), n = O?.ancestors(t.select("popupNodeId")).find((e) => xo(e.context?.elements.domReference || null))?.context?.elements.domReference, i = Ch([
			v,
			...e,
			I.current,
			L.current,
			k?.beforeOutsideRef.current,
			k?.afterOutsideRef.current,
			...G(),
			n,
			tp(f),
			tp(d),
			S ? _ : null,
			...S ? function(e) {
				if (!e) return [];
				let t = _r(e);
				return e instanceof t.HTMLInputElement || e instanceof t.HTMLTextAreaElement ? Array.from(e.labels ?? []) : [];
			}(_) : []
		].filter((e) => e != null), {
			ariaHidden: c || S,
			mark: !1
		}), a = Ch([v, ...e].filter((e) => e != null));
		return () => {
			a(), i();
		};
	}, [
		g,
		r,
		_,
		v,
		c,
		k,
		S,
		O,
		t,
		d,
		f,
		G
	]), Z(() => {
		if (!g || r || !xr(U)) return;
		P.current = "", F.current = "";
		let e = ya(U), t = ba(e);
		queueMicrotask(() => {
			let n = C.current, r = typeof n == "function" ? n(E.current || "") : n;
			if (r === void 0 || r === !1 || Q(U, t)) return;
			let i = null, a = () => (i ??= W(U))[0] || U, o;
			o = r === !0 || r === null ? a() : tp(r), o ||= a();
			let s = Q(U, ba(e)), c = y.openEvent, l = c?.type === "mousedown" && tf(c);
			ph(o, {
				sync: l,
				preventScroll: o === U,
				shouldFocus() {
					if (!D.current) return !1;
					if (s) return !0;
					let t = ba(e);
					return !(t !== o && Q(U, t));
				}
			});
		});
	}, [
		r,
		g,
		U,
		W,
		C,
		E,
		D,
		y
	]);
	let K = p.useRef(null);
	Z(() => {
		if (r || !U) {
			K.current = null;
			return;
		}
		K.current &&= (K.current.cancelled = !0, null);
		let e = ya(U), n = ba(e), i = E.current == null;
		function a(e) {
			if (e.open || (P.current = function(e, t) {
				let n = _r(Sa(e));
				return e instanceof n.KeyboardEvent ? "keyboard" : e instanceof n.FocusEvent ? t || "keyboard" : "pointerType" in e ? e.pointerType || (tf(e) ? "keyboard" : t || "mouse") : "touches" in e ? "touch" : e instanceof n.MouseEvent ? t || (e.detail === 0 ? "keyboard" : "mouse") : "";
			}(e.nativeEvent, F.current)), (e.reason === "focus-out" && e.triggerElement?.hasAttribute(dh("focus-guard")) || e.reason === "trigger-hover" && e.nativeEvent.type === "mouseleave") && (A.current = !0), e.reason !== "outside-press") return;
			let n = t.select("popupParentNodeId") != null || tf(e.nativeEvent) || nf(e.nativeEvent);
			n || ya(U).createElement("div").focus({ get preventScroll() {
				return n = !0, !1;
			} }), A.current = !n;
		}
		ug(n === e.body && !i ? _ : n), b.on("openChange", a);
		function o() {
			let e = _?.isConnected ? _ : null, t = n?.isConnected && gr(n) !== "body" ? n : null;
			return (i ? t || e : e || t) || dg() || null;
		}
		return () => {
			b.off("openChange", a);
			let n = ba(e), r = G(), i = Q(v, n) || r.some((e) => Q(e, n)) || O?.descendantContains(t.select("popupNodeId"), n, !0), s = w.current, c = P.current, l = typeof s == "function" ? s(c) : s, u = typeof l == "object" && tp(l), d = o(), f = xa(d, `[${dh("portal")}]`), p = xa(v, `[${dh("portal")}]`), m = Q(p, n), h = { cancelled: !1 };
			K.current = h, queueMicrotask(() => {
				var t;
				K.current === h && (K.current = null);
				let r = (t = l === void 0 || l === !1 ? null : u || (f?.isConnected === !1 ? o() : d)) ? nh(t) ? t : ih(t)[0] || t : null;
				r?.isConnected && xa(r, "[hidden]") && (r = [n, e.body].includes(ba(e)) && dg(!0) || null);
				let a = T.current ?? typeof s != "boolean";
				if (!h.cancelled && s && !A.current && xr(r) && (a || r === n || n === e.body || m && !p?.isConnected || i)) {
					let e = { preventScroll: !0 };
					c === "keyboard" && (e.focusVisible = !0), r.focus(e);
				}
				A.current = !1;
			});
		};
	}, [
		r,
		v,
		U,
		w,
		T,
		E,
		b,
		O,
		_,
		G,
		t
	]), Z(() => {
		if (!ga || g || !v) return;
		let e = ba(ya(v));
		xr(e) && bo(e) && Q(v, e) && e.blur();
	}, [g, v]), Z(() => {
		if (!r && k) return k.setFocusManagerState({
			modal: c,
			closeOnFocusOut: l,
			open: g,
			onOpenChange: t.setOpen,
			domReference: _
		}), () => {
			k.setFocusManagerState(null);
		};
	}, [
		r,
		k,
		c,
		g,
		t,
		l,
		_
	]), Z(() => {
		if (!r && U) return fg(U), () => {
			queueMicrotask(lg);
		};
	}, [r, U]);
	let ee = !r && (c ? !S : k != null);
	return /*#__PURE__*/ (0, Y.jsxs)(p.Fragment, { children: [
		ee && /*#__PURE__*/ (0, Y.jsx)(vm, {
			"data-type": "inside",
			ref: R,
			onFocus: (e) => {
				if (c) {
					let e = W();
					e[e.length - 1]?.focus();
				} else k?.portalNode && (A.current = !1, lh(e, k.portalNode) ? oh(_)?.focus() : (tp(f) ?? k.beforeOutsideRef.current)?.focus());
			}
		}),
		n,
		ee && /*#__PURE__*/ (0, Y.jsx)(vm, {
			"data-type": "inside",
			ref: z,
			onFocus: (e) => {
				c ? W()[0]?.focus() : k?.portalNode && (l && (A.current = !0), lh(e, k.portalNode) ? sh(_)?.focus() : (tp(d) ?? k.afterOutsideRef.current ?? ch(_, 1, v))?.focus());
			}
		})
	] });
}
function mg(e, t, n) {
	let r = n != null && !rf(n) ? 0 : typeof e == "function" ? e() : e;
	return typeof r == "number" ? r : r?.[t];
}
function hg(e) {
	return typeof e == "function" ? e() : e;
}
function gg(e) {
	return e?.includes("mouse") && e !== "mousedown";
}
// node_modules/@base-ui/react/utils/popups/interactions/hoverIntent.mjs
var _g = /* @__PURE__ */ new WeakMap(), vg = class {
	pointerType = void 0;
	interactedInside = !1;
	safePolygonHandler = void 0;
	blockMouseMove = !0;
	blockedPointerEvents = null;
	restTimeoutPending = !1;
	openChangeTimeout = new fm();
	restTimeout = new fm();
	handleCloseOptions = void 0;
	constructor(e) {
		this.store = e, e.context.events.on("droppedClose", () => this.cancel());
	}
	isClickLikeOpen() {
		return function(e, t) {
			return t || e === "click" || e === "mousedown";
		}(this.store.context.openEvent?.type, this.interactedInside);
	}
	cancelPendingOpen() {
		this.openChangeTimeout.clear(), this.restTimeout.clear(), this.restTimeoutPending = !1;
	}
	cancel() {
		this.stopSafePolygon(), this.cancelPendingOpen(), this.blockMouseMove = !0;
	}
	reset() {
		this.pointerType = void 0, this.restTimeoutPending = !1, this.interactedInside = !1, this.restoreOutsidePointerEvents();
	}
	stopSafePolygon = () => {
		this.safePolygonHandler &&= (ya(this.store.select("anchorElement")).removeEventListener("mousemove", this.safePolygonHandler), void 0);
	};
	blockOutsidePointerEvents(e) {
		let { scopeElement: t, triggerElement: n, positionerElement: r } = e, i = _g.get(t);
		i && i !== this && i.restoreOutsidePointerEvents(), this.restoreOutsidePointerEvents(), this.blockedPointerEvents = e, _g.set(t, this), t.style.pointerEvents = "none", n.style.pointerEvents = "auto", r.style.pointerEvents = "auto";
	}
	restoreOutsidePointerEvents = () => {
		let e = this.blockedPointerEvents;
		if (!e) return;
		let { scopeElement: t, triggerElement: n, positionerElement: r } = e;
		_g.get(t) === this && (t.style.removeProperty("pointer-events"), n.style.removeProperty("pointer-events"), r.style.removeProperty("pointer-events"), _g.delete(t)), this.blockedPointerEvents = null;
	};
	onTriggerMouseEnter(e, t) {
		let { store: n } = this;
		if (this.openChangeTimeout.clear(), this.blockMouseMove = !1, t.mouseOnly && !rf(this.pointerType)) return;
		let r = hg(t.restMs.current), i = mg(t.delay.current, "open", this.pointerType), a = Sa(e), o = e.currentTarget ?? null, s = n.select("anchorElement"), c = o;
		if (br(a) && !n.context.triggerElements.hasElement(a)) {
			for (let e of n.context.triggerElements.elements()) if (Q(e, a)) {
				c = e;
				break;
			}
		}
		br(o) && br(s) && !n.context.triggerElements.hasElement(o) && Q(o, s) && (c = s);
		let l = c != null && this.isOverInactiveTrigger(s, c, a), u = n.select("open"), d = n.select("transitionStatus") === "ending", f = !u && d && t.isHoverCloseActive.current, p = !l && br(c) && br(s) && Q(s, c) && f, m = r > 0 && !i, h = l && (u || f) || p, g = !u || l, _ = () => {
			t.shouldOpen() && n.setOpen(!0, El(ru, e, c));
		};
		h ? (this.cancelPendingOpen(), _()) : !m && g && (i ? this.openChangeTimeout.start(i, _) : _());
	}
	onTriggerMouseLeave(e, t) {
		let { store: n } = this;
		if (this.isClickLikeOpen()) {
			this.restoreOutsidePointerEvents();
			return;
		}
		this.stopSafePolygon();
		let r = ya(n.select("anchorElement"));
		this.restTimeout.clear(), this.restTimeoutPending = !1;
		let i = this.store.context.positioning ?? t.getHandleCloseContext?.();
		if (_o(e.relatedTarget, n.context.triggerElements)) return;
		let a = t.handleClose.current;
		if (a && i) {
			n.select("open") || this.openChangeTimeout.clear();
			let o = t.triggerElementRef.current, s = n.select("popupTree");
			this.safePolygonHandler = a({
				...i,
				tree: s,
				nodeId: n.select("popupNodeId"),
				x: e.clientX,
				y: e.clientY,
				onClose: () => {
					this.restoreOutsidePointerEvents(), this.stopSafePolygon(), t.enabled.current && !this.isClickLikeOpen() && o === n.select("anchorElement") && this.closeWithDelay(e, t.delay.current);
				}
			}), r.addEventListener("mousemove", this.safePolygonHandler), this.safePolygonHandler(e);
		} else this.pointerType === "touch" && Q(n.select("positionerElement"), e.relatedTarget) || this.closeWithDelay(e, t.delay.current);
	}
	onTriggerMouseMove(e, t) {
		let { store: n } = this, { nativeEvent: r } = e, i = e.currentTarget, a = n.select("anchorElement"), o = n.select("open"), s = this.isOverInactiveTrigger(a, i, e.target);
		if (t.mouseOnly && !rf(this.pointerType)) return;
		if (o && s && this.handleCloseOptions?.blockPointerEvents) {
			let e = n.select("positionerElement");
			if (e) {
				let t = this.handleCloseOptions?.getScope?.() ?? i.ownerDocument.body;
				this.blockOutsidePointerEvents({
					scopeElement: t,
					triggerElement: i,
					positionerElement: e
				});
			}
		}
		let c = hg(t.restMs.current);
		if (o && !s || c === 0 || !s && this.restTimeoutPending && e.movementX ** 2 + e.movementY ** 2 < 2) return;
		this.restTimeout.clear();
		let l = () => {
			if (this.restTimeoutPending = !1, this.isClickLikeOpen()) return;
			let e = n.select("open");
			!this.blockMouseMove && (!e || s) && t.shouldOpen() && n.setOpen(!0, El(ru, r, i));
		};
		this.pointerType === "touch" ? pr.flushSync(l) : s && o ? l() : (this.restTimeoutPending = !0, this.restTimeout.start(c, l));
	}
	blockOutsidePointerEventsForPopup(e, t, n, r) {
		if (!this.handleCloseOptions?.blockPointerEvents || !gg(this.store.context.openEvent?.type)) return !1;
		let i = ya(t), a = n?.getNode(r)?.context?.elements.floating;
		a && (a.style.pointerEvents = "");
		let o = this.blockedPointerEvents?.scopeElement ?? null, s = o === t ? null : o, c = a === t ? null : a, l = this.handleCloseOptions?.getScope?.() ?? s ?? c ?? xa(e, "[data-rootownerid]") ?? i.body;
		return this.blockOutsidePointerEvents({
			scopeElement: l,
			triggerElement: e,
			positionerElement: t
		}), !0;
	}
	onPopupMouseEnter() {
		this.openChangeTimeout.clear(), this.restoreOutsidePointerEvents();
	}
	onPopupMouseLeave(e, t) {
		let { store: n } = this;
		_o(e.relatedTarget, n.context.triggerElements) || n.select("popupTree")?.descendantContains(n.select("popupNodeId"), e.relatedTarget, !0) || (this.safePolygonHandler ? this.safePolygonHandler(e) : (this.restoreOutsidePointerEvents(), gg(this.store.context.openEvent?.type) && !this.isClickLikeOpen() && this.closeWithDelay(e, t)));
	}
	onPopupPointerDown(e) {
		let t = Sa(e), n = e.currentTarget;
		if (!function(e, t) {
			let n = xa(e, `button,a[href],[role="button"],select,[tabindex]:not([tabindex="-1"]),${Ca}`);
			return n ? !t || n !== t && Q(t, n) : !1;
		}(t, n)) {
			this.interactedInside = !1;
			return;
		}
		let r = xa(t, "[aria-haspopup]");
		this.interactedInside = r !== n && Q(n, r);
	}
	closeWithDelay(e, t) {
		let n = () => {
			this.store.setOpen(!1, El(ru, e)), this.store.select("popupTree")?.events.emit("nodeHoverClose", e);
		}, r = mg(t, "close", this.pointerType);
		r ? this.openChangeTimeout.start(r, n) : (this.openChangeTimeout.clear(), n());
	}
	isOverInactiveTrigger(e, t, n) {
		let r = this.store.context.triggerElements;
		if (r.hasElement(t)) return !e || !Q(e, t);
		if (!br(n)) return !1;
		let i = n;
		return r.hasMatchingElement((e) => Q(e, i)) && (!e || !Q(e, i));
	}
}, yg = /* @__PURE__ */ new WeakMap();
function bg(e) {
	let t = yg.get(e.context);
	return t || (t = new vg(e), yg.set(e.context, t)), t;
}
function xg(e, t = {}) {
	let { enabled: n = !0, closeDelay: r = 0 } = t, i = e.useState("open"), a = e.useState("positionerElement"), o = e.useState("anchorElement"), s = e.useState("popupTree"), c = e.useState("popupNodeId"), l = e.useState("popupParentNodeId"), u = c ?? l, d = bg(e), f = pm();
	Z(() => {
		i || d.reset();
	}, [i, d]), p.useEffect(() => () => {
		d.cancelPendingOpen(), d.restoreOutsidePointerEvents();
	}, [d]), Z(() => {
		if (n && i && br(o) && a && d.blockOutsidePointerEventsForPopup(o, a, s, u)) return d.restoreOutsidePointerEvents;
	}, [
		n,
		i,
		o,
		a,
		d,
		s,
		u
	]), p.useEffect(() => {
		if (!n) return;
		function t() {
			return !!(u && s?.descendants(u).length);
		}
		function i(n) {
			s && u && !t() && f.start(0, () => {
				s.events.off("nodeHoverClose", i), e.setOpen(!1, El(ru, n)), s.events.emit("nodeHoverClose", n);
			});
		}
		let o = a;
		return cm(o && $(o, "mouseenter", function() {
			d.onPopupMouseEnter(), f.clear(), s?.events.off("nodeHoverClose", i);
		}), o && $(o, "mouseleave", function(e) {
			t() && s ? s.events.on("nodeHoverClose", i) : d.onPopupMouseLeave(e, r);
		}), o && $(o, "pointerdown", function(e) {
			d.onPopupPointerDown(e);
		}, !0), () => {
			s?.events.off("nodeHoverClose", i);
		});
	}, [
		n,
		a,
		e,
		r,
		d,
		s,
		u,
		f
	]);
}
// node_modules/@base-ui/react/toolbar/root/ToolbarRootContext.mjs
m(), m();
var Sg = /*#__PURE__*/ p.createContext(void 0);
function Cg(e) {
	let t = p.useContext(Sg);
	if (t === void 0 && !e) throw Error(ra(69));
	return t;
}
// node_modules/@base-ui/react/internals/getDisabledMountTransitionStyles.mjs
function wg(e) {
	return e === "starting" ? wh : ss;
}
// node_modules/@base-ui/react/menu/submenu-root/MenuSubmenuRootContext.mjs
m();
var Tg = /*#__PURE__*/ p.createContext(void 0);
// node_modules/@base-ui/react/menu/popup/MenuPopup.mjs
m(), m();
var Eg = /*#__PURE__*/ p.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, finalFocus: a, id: o, initialFocus: s, ...c } = e, { store: l, generatedPopupId: u, setRenderedPopupId: d, virtualFocus: f, orientation: m } = yp(), h = p.useContext(Tg), { side: g, align: _ } = function() {
		let e = p.useContext(gp);
		if (e === void 0) throw Error(ra(33));
		return e;
	}(), v = Cg(!0) != null, y = l.useState("open"), b = l.useState("transitionStatus"), x = l.useState("popupProps"), S = l.useState("mounted"), C = l.useState("instantType"), w = l.useState("activeTriggerElement"), T = l.useState("parent"), E = l.useState("lastOpenChangeReason"), D = l.useState("rootId"), O = l.useState("popupTree"), k = l.useState("closeDelay"), A = l.useState("hoverEnabled"), j = l.useState("disabled"), M = l.useState("openMethod"), N = l.useState("activeTriggerId"), P = l.useState("listElement"), [F, I] = function(e, t, n) {
		let r = Eu(e, t), i = r === t ? void 0 : r;
		return [r, p.useCallback((e) => n?.(e ? i : void 0), [i, n])];
	}(e, u, d), L = function(e, t, n) {
		let r = us(e.render), i = /*#__PURE__*/ p.isValidElement(r) ? r.props : void 0, a = e["aria-label"] ?? i?.["aria-label"], o = e["aria-labelledby"] ?? i?.["aria-labelledby"];
		return o == null && !a && (o = t ? t.id || void 0 : n || void 0), o;
	}(e, w, N), R = T.type === "menu" ? h : void 0, z = T.type === "context-menu", B = s ?? T.type !== "menu";
	s === void 0 && P && T.type !== "menu" && (B = () => l.state.activeIndex === null && P), sp({
		open: y,
		ref: l.context.popupRef,
		onComplete() {
			y && l.context.onOpenChangeComplete?.(!0);
		}
	}), p.useEffect(() => {
		function e(e) {
			l.setOpen(!1, El(e.reason, e.domEvent));
		}
		let t = nm(O);
		return t.on("treeClose", e), () => {
			t.off("treeClose", e);
		};
	}, [O, l]), xg(l, {
		enabled: A && !j && !z && T.type !== "menubar",
		closeDelay: k
	});
	let V = l.useStateSetter("popupElement"), { parentVirtualFocusRef: H, handleFocus: U } = (p.useContext(Sp)?.useParentHandoff ?? t_)(l, T, y, f), W = cs("div", e, {
		state: {
			transitionStatus: b,
			side: g,
			align: _,
			open: y,
			nested: T.type === "menu",
			instant: C
		},
		ref: [
			t,
			l.context.popupRef,
			V,
			I
		],
		stateAttributesMapping: ho,
		props: [
			x,
			{
				id: F,
				...P ? { role: "presentation" } : {
					role: "menu",
					"aria-orientation": m === "horizontal" ? "horizontal" : void 0,
					"aria-labelledby": L
				},
				onKeyDown(e) {
					R?.onPopupKeyDown?.(e), v && gf.has(e.key) && e.stopPropagation();
				},
				onFocus: U
			},
			wg(b),
			c,
			{ "data-rootownerid": D }
		]
	}), G = T.type === void 0 || z || w != null || T.type === "menubar" && E !== "outside-press", K = R?.getReturnElement ?? H;
	return /*#__PURE__*/ (0, Y.jsx)(pg, {
		store: l,
		openInteractionType: M,
		modal: z,
		disabled: !S,
		returnFocus: a ?? K ?? G,
		explicitReturnFocus: a === void 0 && K ? !1 : void 0,
		initialFocus: B,
		restoreFocus: !0,
		getInsideElements: T.type === void 0 ? () => [l.context.beforeTriggerFocusGuardRef.current] : void 0,
		previousFocusableElement: w,
		nextFocusableElement: T.type === void 0 ? l.context.triggerFocusTargetRef : void 0,
		beforeContentFocusGuardRef: l.context.beforeContentFocusGuardRef,
		children: W
	});
}), e_ = {
	parentVirtualFocusRef: void 0,
	handleFocus: void 0
};
function t_() {
	return e_;
}
var n_ = /*#__PURE__*/ p.forwardRef(function(e, t) {
	let n = Cp()?.Popup ?? Eg;
	return /*#__PURE__*/ (0, Y.jsx)(n, {
		...e,
		ref: t
	});
});
// node_modules/@base-ui/react/menu/portal/MenuPortalContext.mjs
m();
var r_ = /*#__PURE__*/ p.createContext(void 0);
// node_modules/@base-ui/react/menu/portal/MenuPortal.mjs
m();
var i_ = /*#__PURE__*/ p.forwardRef(function(e, t) {
	let { keepMounted: n = !1, ...r } = e, { store: i, parent: a } = yp();
	if (!(i.useState("mounted") || n)) return null;
	let o = a.type === "menu" || a.type === "menubar" ? "group" : void 0;
	return /*#__PURE__*/ (0, Y.jsx)(r_.Provider, {
		value: n,
		children: /*#__PURE__*/ (0, Y.jsx)(og, {
			ref: t,
			...r,
			portalOwnerRole: o
		})
	});
}), 
// node_modules/@base-ui/react/utils/popups/tree/PopupTreeRegistry.mjs
a_ = class {
	nodes = [];
	events = em();
	addNode(e) {
		this.nodes.push(e);
	}
	removeNode(e) {
		let t = this.nodes.indexOf(e);
		t !== -1 && this.nodes.splice(t, 1);
	}
	getNode(e) {
		return this.nodes.find((t) => t.id === e);
	}
	descendants(e, t = !0) {
		return this.nodes.filter((t) => t.parentId === e).flatMap((e) => [...!t || e.context?.open ? [e] : [], ...this.descendants(e.id, t)]);
	}
	ancestors(e) {
		let t = [], n = this.getNode(this.getNode(e)?.parentId);
		for (; n;) t.push(n), n = this.getNode(n.parentId);
		return t;
	}
	hasBlockingChild(e, t) {
		return this.descendants(e).some((e) => !e.context.rootStore.context[t]);
	}
	descendantContains(e, t, n = !1, r = !1) {
		return this.descendants(e, !n).some((e) => Q(e.context?.elements.floating, t) || r && Q(e.context?.elements.domReference, t));
	}
};
// node_modules/@base-ui/react/utils/popups/tree/PopupTree.mjs
m();
var o_ = /*#__PURE__*/ p.createContext(void 0), s_ = /*#__PURE__*/ p.createContext(null), c_ = () => p.useContext(o_) || null, l_ = () => p.useContext(s_);
function u_(e) {
	let { children: t, id: n } = e;
	return /*#__PURE__*/ (0, Y.jsx)(o_.Provider, {
		value: n,
		children: t
	});
}
// node_modules/@base-ui/react/utils/popups/InternalBackdrop.mjs
m();
var d_ = /*#__PURE__*/ p.forwardRef(function(e, t) {
	let { cutout: n, ...r } = e, i;
	if (n) {
		let e = n.getBoundingClientRect();
		i = `polygon(0% 0%,100% 0%,100% 100%,0% 100%,0% 0%,${e.left}px ${e.top}px,${e.left}px ${e.bottom}px,${e.right}px ${e.bottom}px,${e.right}px ${e.top}px,${e.left}px ${e.top}px)`;
	}
	return /*#__PURE__*/ (0, Y.jsx)("div", {
		ref: t,
		role: "presentation",
		"data-base-ui-inert": "",
		...r,
		style: {
			position: "fixed",
			inset: 0,
			userSelect: "none",
			WebkitUserSelect: "none",
			clipPath: i
		}
	});
});
// node_modules/@base-ui/react/internals/useTriggerSwitchTransition.mjs
m();
// node_modules/@floating-ui/core/dist/floating-ui.core.mjs
function f_(e, t, n) {
	let { reference: r, floating: i } = e, a = xd(t), o = Sd(t), s = bd(a), c = bd(o), l = _d(t), u = vd(t), d = r[c] / 2 - i[c] / 2;
	return {
		[a]: l === "top" || l === "left" ? r[a] - i[s] : r[a] + r[s],
		[o]: r[o] + r[c] / 2 - i[c] / 2 + (u ? d * (u === "end" ? 1 : -1) * (n && a === "y" ? -1 : 1) : 0)
	};
}
async function p_(e, t) {
	t === void 0 && (t = {});
	let { x: n, y: r, platform: i, rects: a, elements: o, strategy: s } = e, { boundary: c = "clippingAncestors", rootBoundary: l = "viewport", elementContext: u = "floating", altBoundary: d = !1, padding: f = 0 } = gd(t, e), p = Td(f), m = o[d ? u === "floating" ? "reference" : "floating" : u], h = Ed(await i.getClippingRect({
		element: await (i.isElement == null ? void 0 : i.isElement(m)) ?? !0 ? m : m.contextElement || await (i.getDocumentElement == null ? void 0 : i.getDocumentElement(o.floating)),
		boundary: c,
		rootBoundary: l,
		strategy: s
	})), g = u === "floating" ? {
		x: n,
		y: r,
		width: a.floating.width,
		height: a.floating.height
	} : a.reference, _ = await (i.getOffsetParent == null ? void 0 : i.getOffsetParent(o.floating)), v = Ed(i.convertOffsetParentRelativeRectToViewportRelativeRect ? await i.convertOffsetParentRelativeRectToViewportRelativeRect({
		elements: o,
		rect: g,
		offsetParent: _,
		strategy: s
	}) : g), y = g.width ? v.width / g.width : 0, b = g.height ? v.height / g.height : 0, x = await (i.isElement == null ? void 0 : i.isElement(_)) && await (i.getScale == null ? void 0 : i.getScale(_)) || {
		x: y || b || 1,
		y: b || y || 1
	};
	return {
		top: (h.top - v.top + p.top) / x.y,
		bottom: (v.bottom - h.bottom + p.bottom) / x.y,
		left: (h.left - v.left + p.left) / x.x,
		right: (v.right - h.right + p.right) / x.x
	};
}
var m_ = 50, h_ = async (e, t, n) => {
	let { placement: r = "bottom", strategy: i = "absolute", middleware: a = [], platform: o } = n, s = o.detectOverflow ? o : {
		...o,
		detectOverflow: p_
	}, c = await (o.isRTL == null ? void 0 : o.isRTL(t)), l = await o.getElementRects({
		reference: e,
		floating: t,
		strategy: i
	}), { x: u, y: d } = f_(l, r, c), f = r, p = 0, m = {};
	for (let n = 0; n < a.length; n++) {
		let h = a[n];
		if (!h) continue;
		let { name: g, fn: _ } = h, { x: v, y, data: b, reset: x } = await _({
			x: u,
			y: d,
			initialPlacement: r,
			placement: f,
			strategy: i,
			middlewareData: m,
			rects: l,
			platform: s,
			elements: {
				reference: e,
				floating: t
			}
		});
		u = v ?? u, d = y ?? d, m[g] = {
			...m[g],
			...b
		}, x && p < m_ && (p++, typeof x == "object" && (x.placement && (f = x.placement), x.rects && (l = x.rects === !0 ? await o.getElementRects({
			reference: e,
			floating: t,
			strategy: i
		}) : x.rects), {x: u, y: d} = f_(l, f, c)), n = -1);
	}
	return {
		x: u,
		y: d,
		placement: f,
		strategy: i,
		middlewareData: m
	};
}, g_ = function(e) {
	return e === void 0 && (e = {}), {
		name: "flip",
		options: e,
		async fn(t) {
			var n, r, i;
			let { placement: a, middlewareData: o, rects: s, initialPlacement: c, platform: l, elements: u } = t, { mainAxis: d = !0, crossAxis: f = !0, fallbackPlacements: p, fallbackStrategy: m = "bestFit", fallbackAxisSideDirection: h = "none", flipAlignment: g = !0, ..._ } = gd(e, t);
			if ((i = o.arrow) != null && i.alignmentOffset) return {};
			let v = _d(a), y = xd(c), b = _d(c) === c, x = await (l.isRTL == null ? void 0 : l.isRTL(u.floating)), S = p || (b || !g ? [wd(c)] : (n = c, r = wd(n), [
				Cd(n),
				r,
				Cd(r)
			])), C = h !== "none";
			!p && C && S.push(...function(e, t, n, r) {
				let i = vd(e), a = function(e, t, n) {
					return xd(e) === "y" ? t === !!n ? ["right", "left"] : ["left", "right"] : t ? ["top", "bottom"] : ["bottom", "top"];
				}(e, n === "start", r);
				return i && (a = a.map((e) => e + "-" + i), t && (a = a.concat(a.map(Cd)))), a;
			}(c, g, h, x));
			let w = [c, ...S], T = await l.detectOverflow(t, _), E = [], D = o.flip?.overflows || [];
			if (d && E.push(T[v]), f) {
				let e = function(e, t, n) {
					n === void 0 && (n = !1);
					let r = vd(e), i = Sd(e), a = bd(i), o = i === "x" ? r === (n ? "end" : "start") ? "right" : "left" : r === "start" ? "bottom" : "top";
					return t.reference[a] > t.floating[a] && (o = wd(o)), [o, wd(o)];
				}(a, s, x);
				E.push(T[e[0]], T[e[1]]);
			}
			if (D = [...D, {
				placement: a,
				overflows: E
			}], !E.every((e) => e <= 0)) {
				let e = (o.flip?.index || 0) + 1, t = w[e];
				if (t && (f !== "alignment" || y === xd(t) || D.every((e) => xd(e.placement) !== y || e.overflows[0] > 0))) return {
					data: {
						index: e,
						overflows: D
					},
					reset: { placement: t }
				};
				let n = D.filter((e) => e.overflows[0] <= 0).sort((e, t) => e.overflows[1] - t.overflows[1])[0]?.placement;
				if (n || (m === "bestFit" ? n = D.filter((e) => {
					let t = xd(e.placement);
					return !C || t === y || t === "y";
				}).map((e) => [e.placement, e.overflows.reduce((e, t) => e + (t > 0 ? t : 0), 0)]).sort((e, t) => e[1] - t[1])[0]?.[0] : m === "initialPlacement" && (n = c)), a !== n) return { reset: { placement: n } };
			}
			return {};
		}
	};
}, __ = /*#__PURE__*/ new Set(["left", "top"]);
async function v_(e, t) {
	let { placement: n, platform: r, elements: i } = e, a = await (r.isRTL == null ? void 0 : r.isRTL(i.floating)), o = _d(n), s = vd(n), c = xd(n) === "y", l = __.has(o) ? -1 : 1, u = a && c ? -1 : 1, d = gd(t, e), f, p = 0, m;
	return typeof d == "number" ? f = d : (f = d.mainAxis || 0, p = d.crossAxis || 0, m = d.alignmentAxis), s && typeof m == "number" && (p = s === "end" ? m * -1 : m), c ? {
		x: p * u,
		y: f * l
	} : {
		x: f * l,
		y: p * u
	};
}
var y_ = function(e) {
	return e === void 0 && (e = 0), {
		name: "offset",
		options: e,
		async fn(t) {
			var n;
			let { x: r, y: i, placement: a, middlewareData: o } = t, s = await v_(t, e);
			return a === o.offset?.placement && (n = o.arrow) != null && n.alignmentOffset ? {} : {
				x: r + s.x,
				y: i + s.y,
				data: {
					...s,
					placement: a
				}
			};
		}
	};
}, b_ = function(e) {
	return e === void 0 && (e = {}), {
		name: "shift",
		options: e,
		async fn(t) {
			let { x: n, y: r, placement: i, platform: a } = t, { mainAxis: o = !0, crossAxis: s = !1, limiter: c = { fn: (e) => {
				let { x: t, y: n } = e;
				return {
					x: t,
					y: n
				};
			} }, ...l } = gd(e, t), u = await a.detectOverflow(t, l), d = xd(i), f = yd(d), p = t[f], m = t[d], h = (e, t) => hd(t + u[e === "y" ? "top" : "left"], t, t - u[e === "y" ? "bottom" : "right"]);
			o && (p = h(f, p)), s && (m = h(d, m));
			let g = c.fn({
				...t,
				[f]: p,
				[d]: m
			});
			return {
				...g,
				data: {
					x: g.x - n,
					y: g.y - r,
					enabled: {
						[f]: o,
						[d]: s
					}
				}
			};
		}
	};
}, x_ = function(e) {
	return e === void 0 && (e = {}), {
		options: e,
		fn(t) {
			let { placement: n, rects: r, middlewareData: i } = t, { offset: a = 0, mainAxis: o = !0, crossAxis: s = !0 } = gd(e, t), c = xd(n), l = yd(c), u = t[l], d = t[c], f = gd(a, t), { mainAxis: p = 0, crossAxis: m = 0 } = typeof f == "number" ? { mainAxis: f } : f;
			if (o) {
				let e = l === "y" ? "height" : "width", t = r.reference[l] - r.floating[e] + p, n = r.reference[l] + r.reference[e] - p;
				u < t ? u = t : u > n && (u = n);
			}
			if (s) {
				let e = l === "y" ? "width" : "height", t = __.has(_d(n)), a = i.offset?.[c] || 0, o = r.reference[c] - r.floating[e] + (t ? a : m), s = r.reference[c] + r.reference[e] + (t ? -m : a);
				d < o ? d = o : d > s && (d = s);
			}
			return {
				[l]: u,
				[c]: d
			};
		}
	};
}, S_ = function(e) {
	return e === void 0 && (e = {}), {
		name: "size",
		options: e,
		async fn(t) {
			let { placement: n, rects: r, platform: i, elements: a } = t, { apply: o = () => {}, ...s } = gd(e, t), c = await i.detectOverflow(t, s), l = _d(n), u = vd(n), d = xd(n) === "y", { width: f, height: p } = r.floating, m, h;
			d ? (m = l, h = u === (await (i.isRTL == null ? void 0 : i.isRTL(a.floating)) ? "start" : "end") ? "left" : "right") : (h = l, m = u === "end" ? "top" : "bottom");
			let g = p - c.top - c.bottom, _ = f - c.left - c.right, v = ld(p - c[m], g), y = ld(f - c[h], _), b = t.middlewareData.shift, x = !b, S = v, C = y;
			b != null && b.enabled.x && (C = _), b != null && b.enabled.y && (S = g), x && !u && (d ? C = f - 2 * ud(c.left, c.right) : S = p - 2 * ud(c.top, c.bottom)), await o({
				...t,
				availableWidth: C,
				availableHeight: S
			});
			let w = await i.getDimensions(a.floating);
			return f !== w.width || p !== w.height ? { reset: { rects: !0 } } : {};
		}
	};
};
// node_modules/@floating-ui/dom/dist/floating-ui.dom.mjs
function C_(e) {
	let t = si(e), n = parseFloat(t.width) || 0, r = parseFloat(t.height) || 0, i = xr(e), a = i ? e.offsetWidth : n, o = i ? e.offsetHeight : r, s = dd(n) !== a || dd(r) !== o;
	return s && (n = a, r = o), {
		width: n,
		height: r,
		$: s
	};
}
function w_(e) {
	return br(e) ? e : e.contextElement;
}
function T_(e) {
	let t = w_(e);
	if (!xr(t)) return pd(1);
	let n = t.getBoundingClientRect(), { width: r, height: i, $: a } = C_(t), o = (a ? dd(n.width) : n.width) / r, s = (a ? dd(n.height) : n.height) / i;
	return {
		x: o && Number.isFinite(o) ? o : 1,
		y: s && Number.isFinite(s) ? s : 1
	};
}
var E_ = /*#__PURE__*/ pd(0);
function e1(e) {
	let t = _r(e);
	return !ai() || !t.visualViewport ? E_ : {
		x: t.visualViewport.offsetLeft,
		y: t.visualViewport.offsetTop
	};
}
function t1(e, t, n, r) {
	t === void 0 && (t = !1), n === void 0 && (n = !1);
	let i = e.getBoundingClientRect(), a = w_(e), o = t && (!r || br(r)) ? T_(r || e) : pd(1), s = function(e, t, n) {
		return t === void 0 && (t = !1), !!n && t && n === _r(e);
	}(a, n, r) ? e1(a) : pd(0), c = (i.left + s.x) / o.x, l = (i.top + s.y) / o.y, u = i.width / o.x, d = i.height / o.y;
	if (a && r) {
		let e = _r(a), t = br(r) ? _r(r) : r, n = e, i = fi(n);
		for (; i && t !== n;) {
			let e = T_(i), t = i.getBoundingClientRect(), r = si(i), a = t.left + (i.clientLeft + parseFloat(r.paddingLeft)) * e.x, o = t.top + (i.clientTop + parseFloat(r.paddingTop)) * e.y;
			c *= e.x, l *= e.y, u *= e.x, d *= e.y, c += a, l += o, n = _r(i), i = fi(n);
		}
	}
	return Ed({
		width: u,
		height: d,
		x: c,
		y: l
	});
}
function n1(e) {
	return e.currentCSSZoom || 1;
}
function r1(e, t) {
	return t === void 0 && (t = e.getBoundingClientRect()), t.left + e.scrollLeft;
}
function i1(e, t) {
	let n = e.getBoundingClientRect();
	return {
		x: n.left + t.scrollLeft - r1(e, n),
		y: n.top + t.scrollTop
	};
}
function a1(e, t, n) {
	let r;
	if (t === "viewport" || t === "layoutViewport") r = function(e, t, n) {
		n === void 0 && (n = "viewport");
		let r = n === "layoutViewport", i = _r(e), a = vr(e), o = i.visualViewport, s = a.clientWidth, c = a.clientHeight, l = 0, u = 0;
		if (o) {
			let e = !ai() || t === "fixed";
			r ? e || (l = -o.offsetLeft, u = -o.offsetTop) : (s = o.width, c = o.height, e && (l = o.offsetLeft, u = o.offsetTop));
		}
		let d = r1(a, a.getBoundingClientRect()), f = i.document.compatMode === "BackCompat" ? s - a.clientWidth : a.clientWidth - a.offsetWidth * n1(a);
		if (d <= 0 && f > 0 && f / n1(a.ownerDocument.body || a) <= 25) {
			let e = si(a).scrollbarGutter;
			e && e !== "auto" && (s -= f);
		}
		return {
			width: s,
			height: c,
			x: l,
			y: u
		};
	}(e, n, t);
	else if (t === "document") r = function(e) {
		let t = ci(e), n = e.ownerDocument.body || e, r = ud(e.scrollWidth, e.clientWidth, n.scrollWidth, n.clientWidth), i = ud(e.scrollHeight, e.clientHeight, n.scrollHeight, n.clientHeight), a = -t.scrollLeft + r1(e), o = -t.scrollTop;
		return si(n).direction === "rtl" && (a += ud(e.clientWidth, n.clientWidth) - r), {
			width: r,
			height: i,
			x: a,
			y: o
		};
	}(vr(e));
	else if (br(t)) r = function(e, t) {
		let n = t1(e, !0, t === "fixed"), r = n.top + e.clientTop, i = n.left + e.clientLeft, a = T_(e);
		return {
			width: e.clientWidth * a.x,
			height: e.clientHeight * a.y,
			x: i * a.x,
			y: r * a.y
		};
	}(t, n);
	else {
		let n = e1(e);
		r = {
			x: t.x - n.x,
			y: t.y - n.y,
			width: t.width,
			height: t.height
		};
	}
	return Ed(r);
}
function o1(e) {
	return si(e).position === "static";
}
function s1(e, t) {
	if (!xr(e) || si(e).position === "fixed") return null;
	if (t) return t(e);
	let n = e.offsetParent;
	return vr(e) === n && (n = n.ownerDocument.body), n;
}
function c1(e, t) {
	let n = _r(e);
	if (Er(e)) return n;
	if (!xr(e)) {
		let t = li(e);
		for (; t && !oi(t);) {
			if (br(t) && !o1(t)) return t;
			t = li(t);
		}
		return n;
	}
	let r = s1(e, t);
	for (; r && wr(r) && o1(r);) r = s1(r, t);
	return r && oi(r) && o1(r) && !ii(r) ? n : r || function(e) {
		let t = li(e);
		for (; xr(t) && !oi(t);) {
			if (ii(t)) return t;
			if (Er(t)) return null;
			t = li(t);
		}
		return null;
	}(e) || n;
}
var l1 = {
	convertOffsetParentRelativeRectToViewportRelativeRect: function(e) {
		let { elements: t, rect: n, offsetParent: r, strategy: i } = e, a = i === "fixed", o = vr(r);
		if (r === o) return n;
		let s = {
			scrollLeft: 0,
			scrollTop: 0
		}, c = pd(1), l = 0, u = 0, d = xr(r);
		if ((d || !a) && ((gr(r) !== "body" || Cr(o)) && (s = ci(r)), d)) {
			let e = t1(r);
			c = T_(r), l = e.x + r.clientLeft * c.x, u = e.y + r.clientTop * c.y;
		}
		let f = !d && !a ? i1(o, s) : pd(0);
		return !br(r) && t && (c = pd(n1(t.floating))), {
			width: n.width * c.x,
			height: n.height * c.y,
			x: n.x * c.x - s.scrollLeft * (d ? c.x : 1) + l + f.x,
			y: n.y * c.y - s.scrollTop * (d ? c.y : 1) + u + f.y
		};
	},
	getDocumentElement: vr,
	getClippingRect: function(e) {
		let { element: t, boundary: n, rootBoundary: r, strategy: i } = e, a = [...n === "clippingAncestors" ? Er(t) ? [] : function(e, t) {
			let n = t.get(e);
			if (n) return n;
			let r = di(e, [], !1).filter((e) => br(e) && !oi(e)), i = null, a = si(e).position === "fixed", o = a ? li(e) : e;
			for (; br(o) && !oi(o);) {
				let e = si(o), t = ii(o), n = i ? i.position : a ? "fixed" : "";
				if (!t && (n === "fixed" || n === "absolute" && e.position === "static") ? r = r.filter((e) => e !== o) : i = e, Er(o)) {
					let e = di(o, [], !1);
					r = r.filter((t) => !e.includes(t));
					break;
				}
				o = li(o);
			}
			return t.set(e, r), r;
		}(t, this._c) : [].concat(n), r], o = a1(t, a[0], i), s = o.top, c = o.right, l = o.bottom, u = o.left;
		for (let e = 1; e < a.length; e++) {
			let n = a1(t, a[e], i);
			s = ud(n.top, s), c = ld(n.right, c), l = ld(n.bottom, l), u = ud(n.left, u);
		}
		return {
			width: c - u,
			height: l - s,
			x: u,
			y: s
		};
	},
	getOffsetParent: c1,
	getElementRects: async function(e) {
		let t = this.getOffsetParent || c1, n = await (0, this.getDimensions)(e.floating);
		return {
			reference: function(e, t, n, r) {
				let i = xr(t), a = vr(t), o = n === "fixed", s = t1(e, !0, o, t), c = {
					scrollLeft: 0,
					scrollTop: 0
				}, l = 0, u = 0;
				if ((i || !o) && ((gr(t) !== "body" || Cr(a)) && (c = ci(t)), i)) {
					let e = t1(t, !0, o, t);
					l = e.x + t.clientLeft, u = e.y + t.clientTop;
				}
				i || (l = r1(a));
				let d = !i && !o ? i1(a, c) : pd(0), f = br(t) ? 1 : n1(r);
				return {
					x: (s.left + c.scrollLeft - l - d.x) / f,
					y: (s.top + c.scrollTop - u - d.y) / f,
					width: s.width / f,
					height: s.height / f
				};
			}(e.reference, await t(e.floating), e.strategy, e.floating),
			floating: {
				x: 0,
				y: 0,
				width: n.width,
				height: n.height
			}
		};
	},
	getClientRects: function(e) {
		return e.getClientRects ? Array.from(e.getClientRects()) : [];
	},
	getDimensions: function(e) {
		let { width: t, height: n } = C_(e);
		return {
			width: t,
			height: n
		};
	},
	getScale: T_,
	isElement: br,
	isRTL: function(e) {
		return si(e).direction === "rtl";
	}
};
function u1(e, t) {
	return e.x === t.x && e.y === t.y && e.width === t.width && e.height === t.height;
}
function d1(e, t, n, r) {
	r === void 0 && (r = {});
	let { ancestorScroll: i = !0, ancestorResize: a = !0, elementResize: o = typeof ResizeObserver == "function", layoutShift: s = typeof IntersectionObserver == "function", animationFrame: c = !1 } = r, l = w_(e), u = i || a ? [...l ? di(l) : [], ...t ? di(t) : []] : [];
	u.forEach((e) => {
		i && e.addEventListener("scroll", n), a && e.addEventListener("resize", n);
	});
	let d = l && s ? function(e, t, n) {
		let r = null, i, a = vr(e);
		function o() {
			var e;
			clearTimeout(i), (e = r) == null || e.disconnect(), r = null;
		}
		function s(n, c) {
			n === void 0 && (n = !1), c === void 0 && (c = 1), o();
			let l = e.getBoundingClientRect(), { left: u, top: d, width: f, height: p } = l;
			if (n || t(), !f || !p) return;
			let m = fd(d), h = fd(a.clientWidth - (u + f)), g = fd(a.clientHeight - (d + p)), _ = fd(u), v = {
				rootMargin: -m + "px " + -h + "px " + -g + "px " + -_ + "px",
				threshold: hd(0, c, 1) || 1
			}, y = !0;
			function b(t) {
				let n = t[0].intersectionRatio;
				if (!u1(l, e.getBoundingClientRect())) return s();
				if (n !== c) {
					if (!y) return s();
					n ? s(!1, n) : i = setTimeout(() => {
						s(!1, 1e-7);
					}, 1e3);
				}
				y = !1;
			}
			try {
				r = new IntersectionObserver(b, {
					...v,
					root: a.ownerDocument
				});
			} catch {
				r = new IntersectionObserver(b, v);
			}
			r.observe(e);
		}
		let c = _r(e), l = () => s(n);
		return c.addEventListener("resize", l), s(!0), () => {
			c.removeEventListener("resize", l), o();
		};
	}(l, n, a) : null, f = -1, p = null, m = -1, h = -1, g = !1;
	o && (p = new ResizeObserver((e) => {
		let r = !1, i = !1;
		e.forEach((e) => {
			let { target: n, contentRect: a } = e;
			if (n !== t) {
				r = !0, i = !0;
				return;
			}
			g && (g = !1, r = !0);
			let { width: o, height: s } = a;
			(o !== m || s !== h) && (r = !0), m = o, h = s;
		}), r && (p && t && (p.unobserve(t), cancelAnimationFrame(f), f = requestAnimationFrame(() => {
			var e;
			(e = p) == null || e.observe(t);
		}), g = i), n());
	}), l && !c && p.observe(l), t && p.observe(t));
	let _, v = null, y = !1;
	function b() {
		let t = t1(e);
		v && !u1(v, t) && n(), v = t, y || (_ = requestAnimationFrame(b));
	}
	return c && b(), n(), () => {
		var e;
		u.forEach((e) => {
			i && e.removeEventListener("scroll", n), a && e.removeEventListener("resize", n);
		}), d?.(), (e = p) == null || e.disconnect(), p = null, c && (y = !0, cancelAnimationFrame(_));
	};
}
var f1 = (e, t, n) => {
	let r = /* @__PURE__ */ new Map(), i = n ?? {}, a = {
		...l1,
		...i.platform,
		_c: r
	};
	return h_(e, t, {
		...i,
		platform: a
	});
};
// node_modules/@floating-ui/react-dom/dist/floating-ui.react-dom.mjs
m();
var p1 = typeof document < "u" ? p.useLayoutEffect : function() {};
function m1(e, t) {
	if (e === t) return !0;
	if (typeof e != typeof t) return !1;
	if (typeof e == "function" && e.toString() === t.toString()) return !0;
	let n, r, i;
	if (e && t && typeof e == "object") {
		if (Array.isArray(e)) {
			if ((n = e.length) !== t.length) return !1;
			for (r = n; r-- !== 0;) if (!m1(e[r], t[r])) return !1;
			return !0;
		}
		if (i = Object.keys(e), (n = i.length) !== Object.keys(t).length) return !1;
		for (r = n; r-- !== 0;) if (!{}.hasOwnProperty.call(t, i[r])) return !1;
		for (r = n; r-- !== 0;) {
			let n = i[r];
			if (!(n === "_owner" && e.$$typeof) && !m1(e[n], t[n])) return !1;
		}
		return !0;
	}
	return e !== e && t !== t;
}
function h1(e) {
	return typeof window > "u" ? 1 : (e.ownerDocument.defaultView || window).devicePixelRatio || 1;
}
function g1(e, t) {
	let n = h1(e);
	return Math.round(t * n) / n;
}
var _1 = { ...p }.useInsertionEffect || ((e) => e());
function v1(e) {
	let t = p.useRef(e);
	return _1(() => {
		t.current = e;
	}), t;
}
var y1 = (e) => (t, n) => ({
	...e(t),
	options: [t, n]
}), b1 = /* #__PURE__ */ y1(y_), x1 = /* #__PURE__ */ y1(b_), S1 = /* #__PURE__ */ y1(x_), C1 = /* #__PURE__ */ y1(g_), w1 = /* #__PURE__ */ y1(S_);
// node_modules/@base-ui/react/utils/popups/positioning/useFloating.mjs
m();
// node_modules/@base-ui/react/utils/popups/positioning/arrow.mjs
var T1 = (e, t) => ({
	name: "arrow",
	options: t,
	async fn(n) {
		let { placement: r, rects: i, platform: a, elements: o, middlewareData: s } = n, c = e.current, l = Sd(r), u = bd(l), d = (await (c && a.getDimensions(c)))?.[u] ?? 0, f = i.reference[u] + i.reference[l] - n[l] - i.floating[u], p = n[l] - i.reference[l], m = o.floating[l === "y" ? "clientHeight" : "clientWidth"] || i.floating[u], h = f / 2 - p / 2, g = m / 2 - d / 2, _ = Math.min(c ? t : 0, g - 1), v = g + h, y = hd(_, v, m - d - _), b = !s.arrow && vd(r) != null && v !== y && i.reference[u] / 2 - _ - d / 2 < 0, x = b ? v - y : 0;
		return {
			[l]: n[l] + x,
			data: {
				[l]: y,
				centerOffset: v - y - x,
				...b && { alignmentOffset: x }
			},
			reset: b
		};
	}
}), 
// node_modules/@base-ui/react/utils/popups/positioning/hideMiddleware.mjs
E1 = {
	name: "hide",
	async fn(e) {
		let { width: t, height: n, x: r, y: i } = e.rects.reference, a = t === 0 && n === 0 && r === 0 && i === 0, o = await e.platform.detectOverflow(e, { elementContext: "reference" });
		return { data: { referenceHidden: o.top - n >= 0 || o.right - t >= 0 || o.bottom - n >= 0 || o.left - t >= 0 || a } };
	}
}, e0 = "--anchor-width", t0 = "--anchor-height", n0 = "--transform-origin", 
// node_modules/@base-ui/react/utils/popups/popupTriggerMap.mjs
r0 = class {
	idMap = /* @__PURE__ */ new Map();
	add(e, t) {
		this.idMap.set(e, t);
	}
	delete(e) {
		this.idMap.delete(e);
	}
	hasElement(e) {
		for (let t of this.idMap.values()) if (t === e) return !0;
		return !1;
	}
	hasMatchingElement(e) {
		for (let t of this.idMap.values()) if (e(t)) return !0;
		return !1;
	}
	getById(e) {
		return this.idMap.get(e);
	}
	entries() {
		return this.idMap.entries();
	}
	elements() {
		return this.idMap.values();
	}
	get size() {
		return this.idMap.size;
	}
}, 
// node_modules/use-sync-external-store/cjs/use-sync-external-store-shim.production.js
i0 = /* @__PURE__ */ t(((e) => {
	var t = (m(), u(p)), n = typeof Object.is == "function" ? Object.is : function(e, t) {
		return e === t && (e !== 0 || 1 / e == 1 / t) || e !== e && t !== t;
	}, r = t.useState, i = t.useEffect, a = t.useLayoutEffect, o = t.useDebugValue;
	function s(e) {
		var t = e.getSnapshot;
		e = e.value;
		try {
			var r = t();
			return !n(e, r);
		} catch {
			return !0;
		}
	}
	var c = typeof window > "u" || window.document === void 0 || window.document.createElement === void 0 ? function(e, t) {
		return t();
	} : function(e, t) {
		var n = t(), c = r({ inst: {
			value: n,
			getSnapshot: t
		} }), l = c[0].inst, u = c[1];
		return a(function() {
			l.value = n, l.getSnapshot = t, s(l) && u({ inst: l });
		}, [
			e,
			n,
			t
		]), i(function() {
			return s(l) && u({ inst: l }), e(function() {
				s(l) && u({ inst: l });
			});
		}, [e]), o(n), n;
	};
	e.useSyncExternalStore = t.useSyncExternalStore === void 0 ? c : t.useSyncExternalStore;
})), 
// node_modules/use-sync-external-store/shim/index.js
a0 = /* @__PURE__ */ t(((e, t) => {
	t.exports = i0();
})), 
// node_modules/use-sync-external-store/cjs/use-sync-external-store-shim/with-selector.production.js
o0 = /* @__PURE__ */ t(((e) => {
	var t = (m(), u(p)), n = a0(), r = typeof Object.is == "function" ? Object.is : function(e, t) {
		return e === t && (e !== 0 || 1 / e == 1 / t) || e !== e && t !== t;
	}, i = n.useSyncExternalStore, a = t.useRef, o = t.useEffect, s = t.useMemo, c = t.useDebugValue;
	e.useSyncExternalStoreWithSelector = function(e, t, n, l, u) {
		var d = a(null);
		if (d.current === null) {
			var f = {
				hasValue: !1,
				value: null
			};
			d.current = f;
		} else f = d.current;
		d = s(function() {
			function e(e) {
				if (!i) {
					if (i = !0, a = e, e = l(e), u !== void 0 && f.hasValue) {
						var t = f.value;
						if (u(t, e)) return o = t;
					}
					return o = e;
				}
				if (t = o, r(a, e)) return t;
				var n = l(e);
				return u !== void 0 && u(t, n) ? (a = e, t) : (a = e, o = n);
			}
			var i = !1, a, o, s = n === void 0 ? null : n;
			return [function() {
				return e(t());
			}, s === null ? void 0 : function() {
				return e(s());
			}];
		}, [
			t,
			n,
			l,
			u
		]);
		var p = i(e, d[0], d[1]);
		return o(function() {
			f.hasValue = !0, f.value = p;
		}, [p]), c(p), p;
	};
})), 
// node_modules/use-sync-external-store/shim/with-selector.js
s0 = /* @__PURE__ */ t(((e, t) => {
	t.exports = o0();
}));
// node_modules/@base-ui/utils/fastHooks.mjs
m();
var c0 = [], l0 = void 0;
function u0(e) {
	let t = (t, n) => {
		let r = hi(d0).current, i;
		try {
			l0 = r;
			for (let e of c0) e.before(r);
			i = e(t, n);
			for (let e of c0) e.after(r);
			r.didInitialize = !0;
		} finally {
			l0 = void 0;
		}
		return i;
	};
	return t.displayName = e.displayName || e.name, t;
}
function d0() {
	return { didInitialize: !1 };
}
// node_modules/@base-ui/utils/store/useStore.mjs
m();
var f0 = a0(), p0 = s0(), m0 = rs(19) ? function(e, t, n, r, i) {
	let a = l0;
	if (!a) return function(e, t, n, r, i) {
		let a = p.useCallback(() => t(e.getSnapshot(), n, r, i), [
			e,
			t,
			n,
			r,
			i
		]);
		return (0, f0.useSyncExternalStore)(e.subscribe, a, a);
	}(e, t, n, r, i);
	let o = a.syncIndex, s;
	return a.syncIndex += 1, a.didInitialize ? (s = a.syncHooks[o]).store === e && s.selector === t && Object.is(s.a1, n) && Object.is(s.a2, r) && Object.is(s.a3, i) || (s.store !== e && (a.didChangeStore = !0), s.store = e, s.selector = t, s.a1 = n, s.a2 = r, s.a3 = i, s.value = t(e.getSnapshot(), n, r, i)) : (s = {
		store: e,
		selector: t,
		a1: n,
		a2: r,
		a3: i,
		value: t(e.getSnapshot(), n, r, i)
	}, a.syncHooks.push(s)), s.value;
} : function(e, t, n, r, i) {
	return p0.useSyncExternalStoreWithSelector(e.subscribe, e.getSnapshot, e.getSnapshot, (e) => t(e, n, r, i));
};
function h0(e, t, n, r, i) {
	return m0(e, t, n, r, i);
}
c0.push({
	before(e) {
		e.syncIndex = 0, e.didInitialize || (e.syncTick = 1, e.syncHooks = [], e.didChangeStore = !0, e.getSnapshot = () => {
			let t = !1;
			for (let n = 0; n < e.syncHooks.length; n += 1) {
				let r = e.syncHooks[n], i = r.selector(r.store.state, r.a1, r.a2, r.a3);
				Object.is(r.value, i) || (t = !0, r.value = i);
			}
			return t && (e.syncTick += 1), e.syncTick;
		});
	},
	after(e) {
		e.syncHooks.length > 0 && (e.didChangeStore && (e.didChangeStore = !1, e.subscribe = (t) => {
			let n = /* @__PURE__ */ new Set();
			for (let t of e.syncHooks) n.add(t.store);
			let r = [];
			for (let e of n) r.push(e.subscribe(t));
			return () => {
				for (let e of r) e();
			};
		}), (0, f0.useSyncExternalStore)(e.subscribe, e.getSnapshot, e.getSnapshot));
	}
});
// node_modules/@base-ui/utils/store/Store.mjs
var g0 = class {
	static create(e) {
		return new this(e);
	}
	constructor(e) {
		this.state = e, this.listeners = /* @__PURE__ */ new Set(), this.updateTick = 0;
	}
	subscribe = (e) => (this.listeners.add(e), () => {
		this.listeners.delete(e);
	});
	getSnapshot = () => this.state;
	setState(e) {
		if (this.state === e) return;
		this.state = e, this.updateTick += 1;
		let t = this.updateTick;
		for (let n of this.listeners) {
			if (t !== this.updateTick) return;
			n(e);
		}
	}
	update(e) {
		for (let t in e) if (!Object.is(this.state[t], e[t])) {
			this.setState({
				...this.state,
				...e
			});
			return;
		}
	}
	set(e, t) {
		Object.is(this.state[e], t) || this.setState({
			...this.state,
			[e]: t
		});
	}
	notifyAll() {
		let e = { ...this.state };
		this.setState(e);
	}
	use(e, t, n, r) {
		return h0(this, e, t, n, r);
	}
};
// node_modules/@base-ui/utils/store/ReactStore.mjs
m();
var _0 = class extends g0 {
	constructor(e, t = {}, n) {
		super(e), this.context = t, this.selectors = n;
	}
	useSyncedValue(e, t) {
		p.useDebugValue(e);
		let n = this;
		Z(() => {
			n.state[e] !== t && n.set(e, t);
		}, [
			n,
			e,
			t
		]);
	}
	useSyncedValueWithCleanup(e, t) {
		let n = this;
		Z(() => (n.state[e] !== t && n.set(e, t), () => {
			n.set(e, void 0);
		}), [
			n,
			e,
			t
		]);
	}
	useSyncedValues(e) {
		let t = this;
		Z(() => {
			t.update(e);
		}, [t, ...Object.values(e)]);
	}
	useControlledProp(e, t) {
		p.useDebugValue(e);
		let n = this, r = t !== void 0;
		Z(() => {
			r && !Object.is(n.state[e], t) && n.setState({
				...n.state,
				[e]: t
			});
		}, [
			n,
			e,
			t,
			r
		]);
	}
	select(e, t, n, r) {
		return (0, this.selectors[e])(this.state, t, n, r);
	}
	useState(e, t, n, r) {
		return p.useDebugValue(e), h0(this, this.selectors[e], t, n, r);
	}
	useContextCallback(e, t) {
		p.useDebugValue(e);
		let n = X(t ?? as);
		this.context[e] = n;
	}
	useStateSetter(e) {
		let t = p.useRef(void 0);
		return t.current === void 0 && (t.current = (t) => {
			this.set(e, t);
		}), t.current;
	}
	observe(e, t) {
		let n;
		n = typeof e == "function" ? e : this.selectors[e];
		let r = n(this.state);
		return t(r, r, this), this.subscribe((e) => {
			let i = n(e);
			if (!Object.is(r, i)) {
				let e = r;
				r = i, t(i, e, this);
			}
		});
	}
};
// node_modules/@base-ui/react/utils/popups/floating-root/dispatchOpenChange.mjs
function v0(e, t, n, r, i = !1) {
	let a = r.event;
	(!n || !t || i || a != null && function(e) {
		let t = e.type;
		return t === "click" || t === "mousedown" || t === "keydown" || t === "keyup";
	}(a)) && (e.openEvent = n ? a : void 0);
	let o = {
		open: n,
		reason: r.reason,
		nativeEvent: a,
		triggerElement: r.trigger
	};
	e.events.emit("openChange", o);
}
// node_modules/@base-ui/react/internals/useAnchorPositioning.mjs
m();
var y0 = "--available-width", b0 = "--available-height";
function x0(e, t, n) {
	return (e === "inline-start" || e === "inline-end") && (t === "right" || t === "left") ? t === "right" === n ? "inline-start" : "inline-end" : t;
}
function S0(e, t, n) {
	let { rects: r, placement: i } = e;
	return {
		side: x0(t, _d(i), n),
		align: vd(i) || "center",
		anchor: {
			width: r.reference.width,
			height: r.reference.height
		},
		positioner: {
			width: r.floating.width,
			height: r.floating.height
		}
	};
}
function C0(e) {
	let { anchor: t, positionMethod: n = "absolute", side: r = "bottom", sideOffset: i = 0, align: a = "center", alignOffset: o = 0, collisionBoundary: s = "clipping-ancestors", collisionPadding: c = 5, sticky: l = !1, arrowPadding: u = 5, disableAnchorTracking: d = !1, inline: f, keepMounted: m, interactionStore: h, mounted: g, collisionAvoidance: _, shift: v, adaptiveOrigin: y, lazyFlip: b } = e, x = _.side || "flip", S = _.align || "flip", C = _.fallbackAxisSide || "end", w = v?.crossAxis, T = v?.rootBoundary, E = typeof t == "function" || t, D = lm({
		anchor: t,
		mounted: g,
		sideOffset: i,
		alignOffset: o
	}), O = dp() === "rtl", [k, A] = p.useState(null);
	!g && k !== null && A(null);
	let j = b === "placement", M = k ? _d(k) : null, N = k && j ? vd(k) || "center" : null, P = M || function(e, t) {
		return e === "inline-start" ? t ? "right" : "left" : e === "inline-end" ? t ? "left" : "right" : e;
	}(r, O), F = N || a, I = F === "center" ? P : `${P}-${F}`, L = Td(0), R = Td(0);
	function z(e, t) {
		let n = typeof c == "number" ? c : c[e] || 0;
		L[e] = n, R[e] = n + 1 + +(r === t);
	}
	z("top", "bottom"), z("right", "left"), z("bottom", "top"), z("left", "right");
	let B = {
		boundary: s === "clipping-ancestors" ? "clippingAncestors" : s,
		padding: L
	}, V = p.useRef(null), H = typeof i == "function" ? 0 : i, U = typeof o == "function" ? 0 : o, W = [];
	f && W.push(f), W.push(b1((e) => {
		let { sideOffset: t, alignOffset: n } = D.current;
		if (typeof t == "function" || typeof n == "function") {
			let i = S0(e, r, O);
			t = gd(t, i), n = gd(n, i);
		}
		return {
			mainAxis: t,
			crossAxis: n,
			alignmentAxis: n
		};
	}, [
		H,
		U,
		O,
		r
	]));
	let G = S === "none" && x !== "shift", K = !G && (l || w || x === "shift"), ee = {
		...B,
		padding: R,
		mainAxis: !w && x === "flip",
		crossAxis: S === "flip" && "alignment",
		fallbackAxisSideDirection: C
	}, te = x === "none" ? null : C1(({ middlewareData: e }) => e.size ? {
		...ee,
		padding: L
	} : ee, [ee]), ne = G ? null : x1({
		...B,
		rootBoundary: T,
		mainAxis: S !== "none",
		crossAxis: K,
		limiter: l || w ? void 0 : S1((e) => {
			if (!V.current) return {};
			let { width: t, height: n } = V.current.getBoundingClientRect(), r = xd(e.placement), i = r === "y" ? t : n, a = r === "y" ? L.left + L.right : L.top + L.bottom;
			return { offset: i / 2 + a / 2 };
		})
	}, [
		B,
		l,
		w,
		T,
		L,
		S
	]);
	x === "shift" || S === "shift" || F === "center" ? W.push(ne, te) : W.push(te, ne), W.push(w1({
		...B,
		apply({ elements: { floating: e }, availableWidth: t, availableHeight: n, rects: r }) {
			if (!D.current.mounted) return;
			let i = e.style;
			i.setProperty(y0, `${t}px`), i.setProperty(b0, `${n}px`);
			let a = _r(e).devicePixelRatio || 1, { x: o, y: s, width: c, height: l } = r.reference, u = (Math.round((o + c) * a) - Math.round(o * a)) / a, d = (Math.round((s + l) * a) - Math.round(s * a)) / a;
			i.setProperty(e0, `${u}px`), i.setProperty(t0, `${d}px`);
		}
	}), T1(V, u), {
		name: "transformOrigin",
		fn(e) {
			let { elements: { floating: t }, middlewareData: n, placement: a, platform: o, rects: s, y: c } = e, l = _d(a), u = vd(a), d = Sd(a), f = d === "x", p = V.current, m = typeof i == "function" ? i(S0(e, r, O)) : i, h;
			h = !p && u && Math.abs(n.shift?.[d] || 0) <= 1 ? u === "start" === (f && o.isRTL?.(t) === !0) ? "100%" : "0%" : `${(n.arrow?.[d] || 0) + (p?.[f ? "clientWidth" : "clientHeight"] || 0) / 2}px`;
			let g = l === "top" || l === "left" ? `calc(100% + ${m}px)` : `${-m}px`;
			return K && f && Math.abs(n.shift?.y || 0) > m && (g = `${s.reference.y + s.reference.height / 2 - c}px`), t.style.setProperty(n0, f ? `${h} ${g}` : `${g} ${h}`), {};
		}
	}, E1, y), Z(() => {
		g || h.clearPositioning();
	}, [g, h]);
	let re = p.useMemo(() => ({
		ancestorScroll: !d,
		elementResize: !d && typeof ResizeObserver < "u",
		layoutShift: !d && typeof IntersectionObserver < "u"
	}), [d]), { refs: ie, elements: ae, x: oe, y: se, middlewareData: ce, update: q, placement: le, context: ue, isPositioned: J, floatingStyles: de } = function(e) {
		let { rootStore: t } = e, n = t.useState("anchor"), r = t.useState("positionerElement"), i = t.useState("anchorElement"), a = t.useState("open"), [o, s] = p.useState(null), c = t.useState("popupTree"), l = p.useMemo(() => ({
			reference: n,
			floating: r
		}), [n, r]), u = function(e) {
			e === void 0 && (e = {});
			let { placement: t = "bottom", strategy: n = "absolute", middleware: r = [], platform: i, elements: { reference: a, floating: o } = {}, transform: s = !0, whileElementsMounted: c, open: l } = e, [u, d] = p.useState({
				x: 0,
				y: 0,
				strategy: n,
				placement: t,
				middlewareData: {},
				isPositioned: !1
			}), [f, m] = p.useState(r);
			m1(f, r) || m(r);
			let [h, g] = p.useState(null), [_, v] = p.useState(null), y = p.useCallback((e) => {
				e !== C.current && (C.current = e, g(e));
			}, []), b = p.useCallback((e) => {
				e !== w.current && (w.current = e, v(e));
			}, []), x = a || h, S = o || _, C = p.useRef(null), w = p.useRef(null), T = p.useRef(u), E = c != null, D = v1(c), O = v1({
				placement: t,
				strategy: n,
				middleware: f,
				...i && { platform: i },
				open: l
			}), k = p.useCallback(() => {
				C.current && w.current && f1(C.current, w.current, O.current).then((e) => {
					let t = {
						...e,
						isPositioned: O.current.open !== !1
					};
					A.current && !m1(T.current, t) && (T.current = t, pr.flushSync(() => {
						d(t);
					}));
				});
			}, [O]);
			p1(() => {
				l === !1 && T.current.isPositioned && (T.current.isPositioned = !1, d((e) => ({
					...e,
					isPositioned: !1
				})));
			}, [l]);
			let A = p.useRef(!1);
			p1(() => (A.current = !0, () => {
				A.current = !1;
			}), []);
			let j = p.useRef(!1);
			p1(() => {
				if (x && (C.current = x), S && (w.current = S), x && S) {
					if (j.current = !0, D.current) return D.current(x, S, k);
					k();
				}
			}, [
				x,
				S,
				k,
				D,
				E
			]), p1(() => {
				x && S && !j.current && k(), j.current = !1;
			}, [
				x,
				S,
				k,
				E,
				t,
				n,
				f
			]);
			let M = p.useMemo(() => ({
				reference: C,
				floating: w,
				setReference: y,
				setFloating: b
			}), [y, b]), N = p.useMemo(() => ({
				reference: x,
				floating: S
			}), [x, S]), P = p.useMemo(() => {
				let e = {
					position: n,
					left: 0,
					top: 0
				};
				if (!N.floating) return e;
				let t = g1(N.floating, u.x), r = g1(N.floating, u.y);
				return s ? {
					...e,
					transform: "translate(" + t + "px, " + r + "px)",
					...h1(N.floating) >= 1.5 && { willChange: "transform" }
				} : {
					position: n,
					left: t,
					top: r
				};
			}, [
				n,
				s,
				N.floating,
				u.x,
				u.y
			]);
			return p.useMemo(() => ({
				...u,
				update: k,
				refs: M,
				elements: N,
				floatingStyles: P
			}), [
				u,
				k,
				M,
				N,
				P
			]);
		}({
			...e,
			elements: {
				...l,
				...o && { reference: o }
			}
		}), d = p.useCallback((e) => {
			let t = br(e) ? {
				getBoundingClientRect: () => e.getBoundingClientRect(),
				getClientRects: () => e.getClientRects(),
				contextElement: e
			} : e;
			s(t), u.refs.setReference(t);
		}, [u.refs]), f = p.useMemo(() => ({
			...u.refs,
			setPositionReference: d
		}), [u.refs, d]), m = p.useMemo(() => ({
			...u.elements,
			domReference: i
		}), [u.elements, i]), h = p.useMemo(() => ({
			...u,
			open: a,
			refs: f,
			elements: m,
			rootStore: t
		}), [
			u,
			f,
			m,
			t,
			a
		]);
		return Z(() => {
			t.context.positioning = h;
			let e = c?.getNode(t.select("popupNodeId"));
			e && (e.context = h);
		}), p.useMemo(() => ({
			...u,
			context: h,
			refs: f,
			elements: m
		}), [
			u,
			f,
			m,
			h
		]);
	}({
		rootStore: h,
		open: m ? g : void 0,
		placement: I,
		middleware: W,
		strategy: n,
		whileElementsMounted: m ? void 0 : (...e) => d1(...e, re)
	}), fe = X(q), pe = X((e) => {
		V.current = e, J && queueMicrotask(fe);
	}), me = ce.adaptiveOrigin, he = J ? n : "fixed", ge = p.useMemo(() => {
		let e;
		return e = J ? y ? {
			position: he,
			...me ?? {
				left: oe,
				top: se
			}
		} : {
			...de,
			position: he
		} : {
			position: he,
			top: 0,
			left: 0
		}, e[y0] = "100vw", e[b0] = "100vh", J || (e.opacity = 0), e;
	}, [
		y,
		he,
		me,
		oe,
		se,
		de,
		J
	]), _e = p.useRef(null);
	Z(() => {
		if (!g) return;
		let e = D.current.anchor, t = typeof e == "function" ? e() : e, n = (w0(t) ? t.current : t) || null;
		n !== _e.current && (ie.setPositionReference(n), _e.current = n);
	}, [
		g,
		ie,
		E,
		D
	]), p.useEffect(() => {
		if (!g) return;
		let e = D.current.anchor;
		typeof e != "function" && w0(e) && e.current !== _e.current && (ie.setPositionReference(e.current), _e.current = e.current);
	}, [
		g,
		ie,
		E,
		D
	]), p.useEffect(() => {
		if (m && g && ae.reference && ae.floating) return d1(ae.reference, ae.floating, q, re);
	}, [
		m,
		g,
		ae,
		q,
		re
	]);
	let ve = _d(le), ye = x0(r, ve, O), be = vd(le) || "center", xe = !!ce.hide?.referenceHidden;
	Z(() => {
		b && g && J && (ve !== P || j && be !== F) && A(le);
	}, [
		b,
		j,
		g,
		J,
		le,
		ve,
		be,
		P,
		F
	]);
	let Se = p.useMemo(() => ({
		position: "absolute",
		top: ce.arrow?.y,
		left: ce.arrow?.x
	}), [ce.arrow]), Ce = ce.arrow?.centerOffset !== 0;
	return p.useMemo(() => ({
		positionerStyles: ge,
		arrowStyles: Se,
		arrowRef: pe,
		arrowUncentered: Ce,
		side: ye,
		align: be,
		physicalSide: ve,
		anchorHidden: xe,
		refs: ie,
		context: ue,
		isPositioned: J,
		update: q
	}), [
		ge,
		Se,
		pe,
		Ce,
		ye,
		be,
		ve,
		xe,
		ie,
		ue,
		J,
		q
	]);
}
function w0(e) {
	return e != null && "current" in e;
}
// node_modules/@base-ui/react/utils/popups/positioning/usePositioner.mjs
function T0(e, t, { styles: n, transitionStatus: r, props: i, refs: a, hidden: o, inert: s = !1 }) {
	let c = { ...n };
	return s && (c.pointerEvents = "none"), cs("div", e, {
		state: t,
		ref: a,
		props: [
			{
				role: "presentation",
				hidden: o,
				style: c
			},
			wg(r),
			i
		],
		stateAttributesMapping: mo
	});
}
// node_modules/@base-ui/react/utils/popups/popupPositioner.mjs
m();
// node_modules/@base-ui/utils/useScrollLock.mjs
var E0 = {}, ev = {}, tv = "";
function nv(e, t) {
	return Cr(e) ? e : t;
}
function rv(e, t, n) {
	return /hidden|clip/.test(e.getComputedStyle(nv(t, n)).overflowY);
}
var iv = new class {
	lockCount = 0;
	restore = null;
	timeoutLock = fm.create();
	timeoutUnlock = fm.create();
	acquire(e) {
		return this.lockCount += 1, this.lockCount === 1 && this.restore === null && this.timeoutLock.start(0, () => this.lock(e)), this.release;
	}
	release = () => {
		--this.lockCount, this.lockCount === 0 && this.restore && this.timeoutUnlock.start(0, this.unlock);
	};
	unlock = () => {
		this.lockCount === 0 && this.restore && (this.restore(), this.restore = null);
	};
	lock(e) {
		if (this.lockCount === 0 || this.restore !== null) return;
		let t = ya(e), n = t.documentElement, r = t.body, i = _r(n);
		if (rv(i, n, r)) {
			let t = new i.MutationObserver(() => {
				rv(i, n, r) || (t.disconnect(), this.restore = null, this.lock(e));
			}), a = { attributes: !0 };
			t.observe(n, a), t.observe(r, a), this.restore = () => t.disconnect();
			return;
		}
		let a = da || !function(e) {
			if (typeof document > "u") return !1;
			let t = ya(e);
			return _r(t).innerWidth - t.documentElement.clientWidth > 0;
		}(e);
		this.restore = a ? function(e, t) {
			let n = nv(e, t), r = {
				overflowY: n.style.overflowY,
				overflowX: n.style.overflowX
			};
			return Object.assign(n.style, {
				overflowY: "hidden",
				overflowX: "hidden"
			}), () => {
				Object.assign(n.style, r);
			};
		}(n, r) : function(e, t, n) {
			let r = 0, i = 0, a = !1, o = Ef.create();
			if (ga && (e.visualViewport?.scale ?? 1) !== 1) return () => {};
			function s() {
				let o = e.getComputedStyle(t), s = e.getComputedStyle(n), c = (o.scrollbarGutter || "").includes("both-edges") ? "stable both-edges" : "stable";
				r = t.scrollTop, i = t.scrollLeft, E0 = {
					scrollbarGutter: t.style.scrollbarGutter,
					overflowY: t.style.overflowY,
					overflowX: t.style.overflowX
				}, tv = t.style.scrollBehavior, ev = {
					position: n.style.position,
					height: n.style.height,
					width: n.style.width,
					boxSizing: n.style.boxSizing,
					overflowY: n.style.overflowY,
					overflowX: n.style.overflowX,
					scrollBehavior: n.style.scrollBehavior
				};
				let l = t.scrollHeight > t.clientHeight, u = t.scrollWidth > t.clientWidth, d = o.overflowY === "scroll" || s.overflowY === "scroll", f = o.overflowX === "scroll" || s.overflowX === "scroll", p = Math.max(0, e.innerWidth - n.clientWidth), m = Math.max(0, e.innerHeight - n.clientHeight), h = parseFloat(s.marginTop) + parseFloat(s.marginBottom), g = parseFloat(s.marginLeft) + parseFloat(s.marginRight), _ = nv(t, n);
				(a = function(e, t) {
					if (!(typeof CSS < "u" && CSS.supports && CSS.supports("scrollbar-gutter", "stable"))) return !1;
					let n = nv(e, t), r = n.style.overflowY, i = e.style.scrollbarGutter;
					e.style.scrollbarGutter = "stable", n.style.overflowY = "scroll";
					let a = n.offsetWidth;
					n.style.overflowY = "hidden";
					let o = n.offsetWidth;
					return n.style.overflowY = r, e.style.scrollbarGutter = i, a === o;
				}(t, n)) ? (t.style.scrollbarGutter = c, _.style.overflowY = "hidden", _.style.overflowX = "hidden") : (Object.assign(t.style, {
					scrollbarGutter: c,
					overflowY: "hidden",
					overflowX: "hidden"
				}), (l || d) && (t.style.overflowY = "scroll"), (u || f) && (t.style.overflowX = "scroll"), Object.assign(n.style, {
					position: "relative",
					height: h || m ? `calc(100dvh - ${h + m}px)` : "100dvh",
					width: g || p ? `calc(100vw - ${g + p}px)` : "100vw",
					boxSizing: "border-box",
					overflowY: "hidden",
					overflowX: "hidden",
					scrollBehavior: "unset"
				}), n.scrollTop = r, n.scrollLeft = i, t.setAttribute("data-base-ui-scroll-locked", ""), t.style.scrollBehavior = "unset");
			}
			function c() {
				Object.assign(t.style, E0), Object.assign(n.style, ev), a || (t.scrollTop = r, t.scrollLeft = i, t.removeAttribute("data-base-ui-scroll-locked"), t.style.scrollBehavior = tv);
			}
			s();
			let l = $(e, "resize", function() {
				c(), o.request(s);
			});
			return () => {
				o.cancel(), c(), typeof e.removeEventListener == "function" && l();
			};
		}(i, n, r);
	}
}();
function av(e = !0, t = null) {
	Z(() => {
		if (e) return iv.acquire(t);
	}, [e, t]);
}
// node_modules/@base-ui/react/utils/popups/useAnchoredPopupScrollLock.mjs
m();
var ov = 20;
function sv(e, t, n, r) {
	let [i, a] = p.useState(!1);
	Z(() => {
		if (!e || !t || n == null) {
			a(!1);
			return;
		}
		let r = ya(n).documentElement.clientWidth, i = n.offsetWidth;
		a(r > 0 && i > 0 && i >= r - ov);
	}, [
		e,
		t,
		n
	]), av(e && (!t || i), r);
}
// node_modules/@base-ui/react/menu/positioner/MenuPositioner.mjs
m();
var cv = /*#__PURE__*/ p.forwardRef(function(e, t) {
	let { store: n, virtualFocus: r, syncHighlightedItem: i } = yp(), a = function() {
		let e = p.useContext(r_);
		if (e === void 0) throw Error(ra(32));
		return e;
	}(), o = xp(!0), s = n.useState("parent"), c = nm(n.useState("popupTree")), l = n.useState("modal"), u = n.useState("openMethod"), d = n.useState("activeTriggerElement"), f = n.useState("positionerElement"), m = n.useState("lastOpenChangeReason"), h = n.useState("popupNodeId"), g = n.useState("popupParentNodeId"), _ = n.useState("anchorElement"), { anchor: v, side: y, sideOffset: b, align: x, alignOffset: S } = e;
	s.type !== void 0 && (x ??= "start"), s.type === "context-menu" ? (v ??= s.context?.anchor, !y && x !== "center" && (S ??= 2, b ??= -5)) : s.type === "menu" ? y ??= "inline-end" : s.type === "menubar" && (y ??= s.context.orientation === "vertical" ? "inline-end" : "bottom");
	let C = s.type === "menu" ? Eh : Th, w = e.collisionAvoidance ?? C, T = s.type === "context-menu", { element: E, positioning: D, open: O, mounted: k } = function(e, t, n) {
		let { render: r, className: i, style: a, anchor: o, positionMethod: s, side: c, align: l, sideOffset: u, alignOffset: d, collisionBoundary: f, collisionPadding: m, arrowPadding: h, sticky: g, disableAnchorTracking: _, collisionAvoidance: v, ...y } = t, { forwardedRef: b, keepMounted: x, positioning: S } = n, C = e.useState("open"), w = e.useState("mounted"), T = e.useState("transitionStatus"), E = e.useState("instantType"), D = e.useState("adaptiveOrigin"), O = C0({
			anchor: o,
			interactionStore: e,
			positionMethod: s,
			mounted: w,
			side: c,
			sideOffset: u,
			align: l,
			alignOffset: d,
			arrowPadding: h,
			collisionBoundary: f,
			collisionPadding: m,
			sticky: g,
			disableAnchorTracking: _,
			keepMounted: x,
			collisionAvoidance: v ?? Eh,
			adaptiveOrigin: D,
			...S
		}), k = n.state, A = k ? Object.values(k) : os;
		return {
			element: T0(t, p.useMemo(() => ({
				open: C,
				side: O.side,
				align: O.align,
				anchorHidden: O.anchorHidden,
				instant: E,
				...k
			}), [
				C,
				O.side,
				O.align,
				O.anchorHidden,
				E,
				...A
			]), {
				styles: O.positionerStyles,
				transitionStatus: T,
				props: y,
				refs: [b, e.useStateSetter("positionerElement")],
				hidden: !w,
				inert: n.inert ?? !C
			}),
			positioning: O,
			open: C,
			mounted: w
		};
	}(n, e, {
		forwardedRef: t,
		keepMounted: a,
		positioning: {
			anchor: v,
			collisionAvoidance: w,
			positionMethod: o ? "fixed" : e.positionMethod,
			side: y,
			sideOffset: b,
			align: x,
			alignOffset: S,
			arrowPadding: T ? 0 : e.arrowPadding,
			shift: T ? {
				crossAxis: !("side" in w && w.side === "flip"),
				rootBoundary: "layoutViewport"
			} : void 0,
			lazyFlip: r ? "placement" : !1
		},
		state: { nested: s.type === "menu" }
	});
	p.useEffect(() => {
		function e(e) {
			e.open && (e.parentNodeId === h && n.set("hoverEnabled", !1), e.nodeId !== h && e.parentNodeId === n.select("popupParentNodeId") && (n.state.open || n.state.openProp) && n.setOpen(!1, El(fu)));
		}
		return c.on("nodeOpenChange", e), () => {
			c.off("nodeOpenChange", e);
		};
	}, [
		n,
		c,
		h
	]), p.useEffect(() => {
		if (n.select("popupParentNodeId") == null) return;
		function e(e) {
			if (e.open || e.nodeId !== n.select("popupParentNodeId")) return;
			let t = e.reason ?? "sibling-open";
			n.setOpen(!1, El(t));
		}
		return c.on("nodeOpenChange", e), () => {
			c.off("nodeOpenChange", e);
		};
	}, [c, n]);
	let A = pm();
	p.useEffect(() => {
		O || A.clear();
	}, [O, A]), p.useEffect(() => {
		function e(e) {
			if (O && e.nodeId === n.select("popupParentNodeId")) {
				if (e.target && d && d !== e.target) {
					let e = n.select("closeDelay");
					e > 0 ? A.isStarted() || A.start(e, () => {
						n.setOpen(!1, El(fu));
					}) : n.setOpen(!1, El(fu));
				} else A.clear();
			}
		}
		return c.on("nodeItemHover", e), () => {
			c.off("nodeItemHover", e);
		};
	}, [
		c,
		O,
		d,
		n,
		A
	]), p.useEffect(() => {
		let e = {
			open: O,
			nodeId: h,
			parentNodeId: g,
			reason: n.select("lastOpenChangeReason")
		};
		c.emit("nodeOpenChange", e);
	}, [
		c,
		O,
		n,
		h,
		g
	]), function(e) {
		let { store: t, domReference: n, positionerElement: r, open: i } = e, a = p.useRef(null), o = p.useRef(null), s = op(r);
		Z(() => {
			i || (o.current?.abort(), o.current = null, t.state.instantType === "trigger-change" && t.set("instantType", void 0));
		}, [i, t]), Z(() => {
			let e = n, r = a.current;
			if (e && (a.current = e), !r || !e || e === r || !t.select("open")) return;
			t.set("instantType", void 0);
			let i = new AbortController();
			return o.current = i, s(() => {
				t.select("open") && t.set("instantType", "trigger-change");
			}, i.signal), () => {
				i.abort();
			};
		}, [
			n,
			s,
			t
		]);
	}({
		store: n,
		domReference: _,
		positionerElement: f,
		open: O
	});
	let j = s.type === "menubar" && s.context.modal || l && m !== "trigger-hover";
	sv(O && j, u === "touch", f, d);
	let M = null;
	return s.type === "menubar" ? M = s.context.contentElement : s.type === void 0 && (M = d), /*#__PURE__*/ (0, Y.jsxs)(gp.Provider, {
		value: D,
		children: [k && j && /*#__PURE__*/ (0, Y.jsx)(d_, {
			ref: s.type === "context-menu" ? s.context.internalBackdropRef : null,
			inert: Sf(!O),
			cutout: M
		}), /*#__PURE__*/ (0, Y.jsx)(u_, {
			id: h,
			children: /*#__PURE__*/ (0, Y.jsx)(xl, {
				elementsRef: n.context.itemDomElements,
				labelsRef: n.context.itemLabels,
				onMapChange: i,
				children: E
			})
		})]
	});
});
// node_modules/@base-ui/react/menu/radio-group/MenuRadioGroupContext.mjs
m();
var lv = /*#__PURE__*/ p.createContext(void 0);
// node_modules/@base-ui/react/menu/radio-group/MenuRadioGroup.mjs
m();
var uv = /*#__PURE__*/ p.forwardRef(function(e, t) {
	let { render: n, className: r, value: i, defaultValue: a, onValueChange: o, disabled: s = !1, style: c, "aria-labelledby": l, ...u } = e, [d, f] = p.useState(void 0), [m, h] = fl({
		controlled: i,
		default: a,
		name: "MenuRadioGroup"
	}), g = X((e, t) => {
		o?.(e, t), t.isCanceled || h(e);
	}), _ = cs("div", e, {
		state: { disabled: s },
		ref: t,
		props: {
			role: "group",
			"aria-labelledby": l ?? d,
			"aria-disabled": s || void 0,
			...u
		}
	}), v = p.useMemo(() => ({
		value: m,
		setValue: g,
		disabled: s
	}), [
		m,
		g,
		s
	]);
	return /*#__PURE__*/ (0, Y.jsx)(sm.Provider, {
		value: f,
		children: /*#__PURE__*/ (0, Y.jsx)(lv.Provider, {
			value: v,
			children: _
		})
	});
}), dv = /*#__PURE__*/ p.memo(/*#__PURE__*/ p.forwardRef(function(e, t) {
	let n = Cp()?.RadioGroup ?? uv;
	return /*#__PURE__*/ (0, Y.jsx)(n, {
		...e,
		ref: t
	});
}));
// node_modules/@base-ui/react/menu/radio-item/MenuRadioItemContext.mjs
m();
var fv = /*#__PURE__*/ p.createContext(void 0);
// node_modules/@base-ui/react/menu/radio-item/MenuRadioItem.mjs
m();
var pv = /*#__PURE__*/ p.forwardRef(function(e, t) {
	let { render: n, className: r, id: i, label: a, nativeButton: o = !1, disabled: s = !1, closeOnClick: c = !1, value: l, style: u, ...d } = e;
	yp();
	let { value: f, setValue: m, disabled: h } = function() {
		let e = p.useContext(lv);
		if (e === void 0) throw Error(ra(34));
		return e;
	}(), { disabled: g, highlighted: _, itemProps: v, getItemProps: y, ref: b } = function(e, t) {
		let { store: n } = yp(), r = rd({
			guess: !0,
			label: e.label
		}), i = Tu(e.id), a = n.useState("disabled"), o = n.useState("isActive", r.index), s = n.useState("itemProps"), c = e.disabled || a, { getItemProps: l, itemRef: u } = function(e) {
			let { closeOnClick: t, disabled: n, highlighted: r, id: i, nativeButton: a, isSubmenuTrigger: o } = e, s = p.useRef(null), { getButtonProps: c, buttonRef: l } = wo({
				disabled: n,
				focusableWhenDisabled: !0,
				native: a,
				composite: !0
			}), u = function(e) {
				let { closeOnClick: t, highlighted: n, id: r, itemRef: i, isSubmenuTrigger: a } = e, o = yp(), s = xp(!0), { store: c } = o, l = a ? o.parentVirtualFocus : o.virtualFocus, u = a && o.parent.type === "menu" ? o.parent.store : c, d = u.useState("webkitAriaSelected", n), f = u.useState("popupNodeId"), p = u.context.typingRef, m = nm(c.useState("popupTree")), h = c.useState("highlightedWhileOpen", n);
				return {
					id: r,
					role: "menuitem",
					tabIndex: !l && h ? 0 : -1,
					"aria-selected": d,
					onMouseDown: l ? rm : void 0,
					onKeyDown(e) {
						e.key === " " && p.current && e.preventDefault();
					},
					onMouseMove(e) {
						f && m.emit("nodeItemHover", {
							nodeId: f,
							target: e.currentTarget
						});
					},
					onClick(e) {
						t && m.emit("treeClose", {
							domEvent: e.nativeEvent,
							reason: au
						});
					},
					onMouseUp(e) {
						if (s) {
							let t = s.initialCursorPointRef.current;
							if (s.initialCursorPointRef.current = null, t && Math.abs(e.clientX - t.x) <= 1 && Math.abs(e.clientY - t.y) <= 1 || !ma && e.button === 2) return;
						}
						i.current && !a && c.context.allowMouseUpTriggerRef.current && (!s || e.button === 2) && (l || i.current.focus({ preventScroll: !0 }), Co(i.current, e, {
							detail: 1,
							pointerType: "mouse"
						}));
					}
				};
			}({
				closeOnClick: t,
				highlighted: r,
				id: i,
				itemRef: s,
				isSubmenuTrigger: o
			});
			return {
				getItemProps: function(e) {
					return Si(u, e, c);
				},
				itemRef: Eo(s, l)
			};
		}({
			closeOnClick: e.closeOnClick,
			disabled: c,
			highlighted: o,
			id: i,
			nativeButton: e.nativeButton
		});
		return {
			disabled: c,
			highlighted: o,
			itemProps: s,
			getItemProps: l,
			ref: [
				u,
				t,
				r.ref
			]
		};
	}({
		label: a,
		id: i,
		disabled: s || h,
		closeOnClick: c,
		nativeButton: o
	}, t), x = f === l, S = p.useMemo(() => ({
		disabled: g,
		highlighted: _,
		checked: x
	}), [
		g,
		_,
		x
	]), C = cs("div", e, {
		state: S,
		stateAttributesMapping: om,
		props: [
			v,
			{
				role: "menuitemradio",
				"aria-checked": x,
				onClick: function(e) {
					let t = El(au, e.nativeEvent, void 0, { preventUnmountOnClose: as });
					m(l, t);
				}
			},
			d,
			y
		],
		ref: b
	});
	return /*#__PURE__*/ (0, Y.jsx)(fv.Provider, {
		value: S,
		children: C
	});
}), mv = /*#__PURE__*/ p.forwardRef(function(e, t) {
	let n = Ep(e, t);
	return n.visible ? /*#__PURE__*/ (0, Y.jsx)(pv, {
		...e,
		ref: n.ref
	}) : null;
});
// node_modules/@base-ui/react/menu/radio-item-indicator/MenuRadioItemIndicator.mjs
m();
var hv = /*#__PURE__*/ p.forwardRef(function(e, t) {
	return function(e, t, n) {
		let { render: r, className: i, style: a, keepMounted: o = !1, ...s } = e, c = p.useRef(null), { transitionStatus: l, mounted: u, setMounted: d } = cp(n.checked);
		return sp({
			batch: !0,
			enabled: !n.checked,
			open: n.checked,
			ref: c,
			onComplete() {
				n.checked || d(!1);
			}
		}), cs("span", e, {
			state: {
				checked: n.checked,
				disabled: n.disabled,
				highlighted: n.highlighted,
				transitionStatus: l
			},
			ref: [t, c],
			stateAttributesMapping: om,
			props: {
				"aria-hidden": !0,
				...s
			},
			enabled: o || u
		});
	}(e, t, function() {
		let e = p.useContext(fv);
		if (e === void 0) throw Error(ra(35));
		return e;
	}());
});
// node_modules/@base-ui/react/utils/popups/interactions/useDismiss.mjs
m();
var gv = 0, _v = /* @__PURE__ */ new WeakMap(), vv = /* @__PURE__ */ new WeakMap(), yv = () => !0;
function bv(e, t = {}) {
	let { enabled: n = !0, escapeKey: r = !0, outsidePress: i = yv, outsidePressEvent: a = "sloppy", referencePress: o, bubbles: s } = t, c = e.useState("open"), l = e.useState("positionerElement"), u = e.context, { events: d } = u, f = e.useState("popupTree"), m = X(i), h = X(() => a), g = typeof s == "boolean" ? s : s?.escapeKey ?? !1, _ = s !== !1, v = p.useRef(!1), y = p.useRef(!1), b = p.useRef(!1), x = p.useRef(!1), S = p.useRef(!1), C = p.useRef(""), w = p.useRef(null), T = pm(), E = pm(), D = pm(), O = X(() => {
		E.clear(), u.insideReactTree = !1;
	}), k = X((t) => vo(t, e.select("positionerElement")) || vo(t, e.select("anchorElement"))), A = X((t) => {
		o?.() && e.setOpen(!1, El(nu, t.nativeEvent));
	}), j = X((t) => {
		if (!c || !n || !r || t.key !== "Escape") return;
		let i = function(e) {
			return "nativeEvent" in e;
		}(t) ? t.nativeEvent : t, a = i.keyCode === 229;
		if (S.current || i.isComposing || a || !g && f?.hasBlockingChild(e.select("popupNodeId"), "escapeKeyBubbles")) return;
		let o = El(su, i);
		e.setOpen(!1, o), o.isCanceled || t.preventDefault(), !g && !o.isPropagationAllowed && t.stopPropagation();
	}), M = p.useMemo(() => c ? gv += 1 : 0, [c]), N = X(() => {
		u.insideReactTree = !0, E.start(0, O);
	}), P = X((t) => {
		if (!c || !n || t.button !== 0) return;
		let r = Sa(t.nativeEvent);
		Q(e.select("positionerElement"), r) && (v.current || (v.current = !0, y.current = !1));
	}), F = X((e) => {
		c && n && (e.defaultPrevented || e.nativeEvent.defaultPrevented) && v.current && (y.current = !0);
	});
	p.useEffect(() => {
		function e(e) {
			e.open || (x.current = !1);
		}
		return d.on("openChange", e), () => {
			d.off("openChange", e);
		};
	}, [d]), p.useEffect(() => O, [O]), p.useEffect(() => {
		if (!c || !n) return c || (x.current = !1, S.current = !1, C.current = "", w.current = null), O;
		u.escapeKeyBubbles = g, u.outsidePressBubbles = _;
		let t = new fm(), i = ya(l);
		function a() {
			b.current = !0, t.start(0, () => {
				b.current = !1;
			});
		}
		function o() {
			v.current = !1, y.current = !1;
		}
		function s() {
			let e = C.current, t = e === "pen" || !e ? "mouse" : e, n = h(), r = typeof n == "function" ? n() : n;
			return typeof r == "string" ? r : r[t];
		}
		function d(t) {
			return k(t) || f?.descendants(e.select("popupNodeId")).some((e) => vo(t, e.context?.elements.floating));
		}
		function p(n) {
			if (function(e) {
				let t = s();
				return t === "intentional" && e.type !== "click" || t === "sloppy" && e.type === "click";
			}(n)) {
				n.type !== "click" && !k(n) && (t.clear(), b.current = !1), O();
				return;
			}
			if (u.insideReactTree) {
				O();
				return;
			}
			if ((vv.get(n) ?? 0) > M) return;
			let r = Sa(n), i = `[${dh("inert")}]`, a = br(r) ? r.getRootNode() : null, o = Array.from((Sr(a) ? a : ya(e.select("positionerElement"))).querySelectorAll(i));
			if (e.context.triggerElements.hasMatchingElement((e) => Q(e, r))) return;
			let c = br(r) ? r : null;
			for (; c && !oi(c);) {
				let e = li(c);
				if (oi(e) || !br(e)) break;
				c = e;
			}
			if (!(o.length && br(r) && !r.matches("html,body") && !Q(r, e.select("positionerElement")) && o.every((e) => !Q(c, e)))) {
				if (xr(r) && !("touches" in n)) {
					let e = oi(r), t = si(r), i = /auto|scroll/, a = e || i.test(t.overflowX), o = e || i.test(t.overflowY), s = a && r.clientWidth > 0 && r.scrollWidth > r.clientWidth, c = o && r.clientHeight > 0 && r.scrollHeight > r.clientHeight, l = t.direction === "rtl", u = c && (l ? n.offsetX <= r.offsetWidth - r.clientWidth : n.offsetX > r.clientWidth), d = s && n.offsetY > r.clientHeight;
					if (u || d) return;
				}
				if (!d(n)) {
					if (s() === "intentional") {
						if (n.detail !== 0 && !tf(n) && !x.current) return;
						if (b.current) {
							t.clear(), b.current = !1;
							return;
						}
					}
					m(n) && (f?.hasBlockingChild(e.select("popupNodeId"), "outsidePressBubbles") || (e.setOpen(!1, El(iu, n)), O()));
				}
			}
		}
		function E(t) {
			if (s() !== "sloppy" || !e.select("open") || k(t)) return;
			let n = t.touches[0];
			n && (w.current = {
				startTime: Date.now(),
				startX: n.clientX,
				startY: n.clientY,
				dismissOnTouchEnd: !1,
				dismissOnMouseDown: !0
			}, T.start(1e3, () => {
				w.current && (w.current.dismissOnTouchEnd = !1, w.current.dismissOnMouseDown = !1);
			}));
		}
		function A(e, t) {
			let n = Sa(e);
			if (!n) return;
			let r = $(n, e.type, (n) => {
				r(), n === e && t(e);
			});
		}
		function N(t) {
			T.clear(), t.type === "pointerdown" && (t.button === 0 && (x.current = !0), C.current = t.pointerType), (t.type !== "mousedown" || !w.current || w.current.dismissOnMouseDown) && A(t, (t) => {
				t.type === "pointerdown" ? function(t) {
					s() === "sloppy" && t.pointerType !== "touch" && e.select("open") && !k(t) && p(t);
				}(t) : p(t);
			});
		}
		function P(e) {
			if (e.type === "pointercancel" && (x.current = !1), !v.current) return;
			let n = y.current;
			o(), s() === "intentional" && (e.type === "pointercancel" ? n && a() : d(e) || (n ? a() : m(e) && (t.clear(), b.current = !0, O())));
		}
		function F(e) {
			if (s() !== "sloppy" || !w.current || k(e)) return;
			let t = e.touches[0];
			if (!t) return;
			let n = Math.abs(t.clientX - w.current.startX), r = Math.abs(t.clientY - w.current.startY), i = Math.sqrt(n * n + r * r);
			i > 5 && (w.current.dismissOnTouchEnd = !0), i > 10 && (p(e), T.clear(), w.current = null);
		}
		function I(e) {
			s() === "sloppy" && w.current && !k(e) && (w.current.dismissOnTouchEnd && p(e), T.clear(), w.current = null);
		}
		function L(t) {
			vo(t, e.select("positionerElement")) && vv.set(t, Math.max(vv.get(t) ?? 0, M));
		}
		let R = cm($(i, "pointerdown", L, !0), $(i, "mousedown", L, !0), $(i, "click", L, !0), $(i, "touchmove", L, {
			capture: !0,
			passive: !0
		}), $(i, "touchend", L, {
			capture: !0,
			passive: !0
		}), r && cm($(i, "keydown", (e) => {
			g || _v.set(e, Math.max(_v.get(e) ?? 0, M));
		}, !0), $(i, "keydown", (e) => {
			M >= (_v.get(e) ?? 0) && j(e);
		}), $(i, "compositionend", function() {
			S.current = !0, D.start(ga ? 5 : 0, () => {
				S.current = !1;
			});
		})), $(i, "click", N, !0), $(i, "pointerdown", N, !0), $(i, "pointerup", P, !0), $(i, "pointercancel", P, !0), $(i, "mousedown", N, !0), $(i, "mouseup", P, !0), $(i, "touchstart", function(e) {
			C.current = "touch", A(e, E);
		}, {
			capture: !0,
			passive: !0
		}), $(i, "touchmove", function(e) {
			A(e, F);
		}, {
			capture: !0,
			passive: !0
		}), $(i, "touchend", function(e) {
			A(e, I);
		}, {
			capture: !0,
			passive: !0
		}));
		return () => {
			R(), t.clear(), o(), b.current = !1;
		};
	}, [
		u,
		l,
		r,
		m,
		c,
		n,
		g,
		_,
		j,
		M,
		O,
		h,
		k,
		f,
		e,
		T,
		D
	]);
	let I = p.useMemo(() => ({
		onKeyDown: j,
		onPointerDown: A,
		onClick: A
	}), [j, A]), L = p.useMemo(() => ({
		onKeyDown: j,
		onPointerDown: F,
		onMouseDown: F,
		onClickCapture: N,
		onMouseDownCapture(e) {
			N(), P(e);
		},
		onPointerDownCapture(e) {
			N(), P(e);
		},
		onMouseUpCapture: N,
		onTouchEndCapture: N,
		onTouchMoveCapture: N
	}), [
		j,
		N,
		P,
		F
	]);
	return p.useMemo(() => n ? {
		reference: I,
		floating: L,
		trigger: I
	} : {}, [
		n,
		I,
		L
	]);
}
function xv(e, t, n) {
	switch (e) {
		case "vertical": return t;
		case "horizontal": return n;
		default: return t || n;
	}
}
function Sv(e, t) {
	return xv(t, e === "ArrowUp" || e === "ArrowDown", e === "ArrowLeft" || e === "ArrowRight");
}
function Cv(e, t, n) {
	return xv(t, e === "ArrowDown", n ? e === "ArrowLeft" : e === "ArrowRight") || e === "Enter" || e === " " || e === "";
}
function wv(e, t) {
	let { listRef: n, activeIndex: r, onNavigate: i = () => {}, enabled: a = !0, selectedIndex: o = null, allowEscape: s = !1, loopFocus: c = !1, nested: l = !1, rtl: u = !1, virtual: d = !1, focusItemOnOpen: f = "auto", focusItemOnHover: m = !0, openOnArrowKeyDown: h = !0, disabledIndices: g = void 0, orientation: _ = "vertical", triggerOrientation: v = _, parentOrientation: y, id: b, resetOnPointerLeave: x = !0, nestedReturnFocusRef: S, grid: C, closeOnTab: w = !1 } = t, T = C != null, E = e.useState("open"), D = e.useState("positionerElement"), O = e.useState("anchorElement"), k = e.context, A = So(D), j = xo(O), M = lm(A), N = e.useState("popupTree"), P = p.useRef(f), F = p.useRef(o ?? -1), I = p.useRef(null), L = p.useRef(!0), R = X((e) => {
		i(F.current === -1 ? null : F.current, e);
	}), z = p.useRef(!!D), B = p.useRef(E), V = p.useRef(!1), H = p.useRef(!1), U = p.useRef(null), W = lm(g), G = lm(E), K = lm(o), ee = lm(x), te = ep(), ne = ep(), re = X(() => {
		te.cancel();
		function e(e) {
			d || (U.current = ph(e, {
				sync: V.current,
				preventScroll: !0
			}));
		}
		let t = n.current[F.current], r = H.current;
		t && e(t);
		let i = () => {
			let i = n.current[F.current] || t;
			i && (t || e(i), r || !L.current) && i.scrollIntoView?.({
				block: "nearest",
				inline: "nearest"
			});
		};
		V.current ? i() : te.request(i);
	});
	Z(() => {
		k.orientation = _;
	}, [k, _]), Z(() => {
		E || (I.current = null);
	}, [E]), Z(() => {
		E && f === "auto" || (P.current = f);
	}, [E, f]), Z(() => {
		a && (E && D ? (F.current = o ?? -1, P.current && o != null && (H.current = !0, R())) : z.current && (F.current = -1, R()));
	}, [
		a,
		E,
		D,
		o,
		R
	]), Z(() => {
		if (a) {
			if (!E) V.current = !1;
			else if (D) {
				if (r == null) {
					if (V.current = !1, K.current != null) return;
					if (z.current && (F.current = -1, re()), (!B.current || !z.current) && P.current && (I.current != null || P.current === !0)) {
						let e = 0, t = () => {
							n.current[0] == null ? (e === 0 ? queueMicrotask(t) : e === 1 && ne.request(t), e += 1) : (F.current = I.current == null || Cv(I.current, v, u) || l ? sf(n) : cf(n), I.current = null, R());
						};
						t();
					}
				} else of(n.current, r) || (F.current = r, re(), H.current = !1);
			}
		}
	}, [
		a,
		E,
		D,
		r,
		K,
		l,
		n,
		v,
		u,
		R,
		re,
		ne
	]), Z(() => {
		if (!a || D || !N || d || !z.current) return;
		let t = N.getNode(e.select("popupParentNodeId"))?.context?.elements.floating, n = ba(ya(O ?? t ?? null)), r = N.nodes.some((e) => Q(e.context?.elements.floating, n));
		t && !r && L.current && t.focus({ preventScroll: !0 });
	}, [
		a,
		D,
		O,
		N,
		e,
		d
	]), Z(() => {
		B.current = E, z.current = !!D;
	});
	let ie = r != null, ae = X((e) => {
		if (!G.current) return;
		let t = n.current.indexOf(e.currentTarget);
		t !== -1 && (F.current !== t || r !== t) && (F.current = t, R(e));
	}), oe = X(() => y ?? N?.getNode(e.select("popupParentNodeId"))?.context?.rootStore.context.orientation), se = X(() => sf(n, W.current)), ce = X((t) => {
		if (L.current = !1, V.current = !0, t.which === 229 || !G.current && t.currentTarget === M.current) return;
		if (l && function(e, t, n, r) {
			return t === "both" || t === "horizontal" && r ? e === "Escape" : xv(t, n ? e === Ta : e === wa, e === Ea);
		}(t.key, _, u, T)) {
			Sv(t.key, oe()) || ef(t), e.setOpen(!1, El(cu, t.nativeEvent));
			let n = S?.current ?? O;
			xr(n) && n.focus();
			return;
		}
		r != null && r !== F.current && !of(n.current, r) && (F.current = r);
		let i = F.current, a = sf(n, g), o = cf(n, g);
		if (j || (t.key === "Home" && (ef(t), F.current = a, R(t)), t.key === "End" && (ef(t), F.current = o, R(t))), C != null) {
			let e = C(t, F.current, n, _, c, u, g, a, o);
			if (e != null && e !== F.current && (F.current = e, R(t)), _ === "both") return;
		}
		if (Sv(t.key, _)) {
			ef(t);
			let e = ba(t.currentTarget.ownerDocument);
			if (E && !d && Q(t.currentTarget, e) && !n.current.some((t) => t != null && Q(t, e))) {
				F.current = Cv(t.key, _, u) ? a : o, R(t), r === F.current && re();
				return;
			}
			let { index: l, wrapped: f } = function(e, t, n) {
				let { decrement: r, loopFocus: i, allowEscape: a, disabledIndices: o, minIndex: s, maxIndex: c } = n, l = () => lf(e, {
					startingIndex: t,
					decrement: r,
					disabledIndices: o
				}), u, d = !1;
				if (!i) u = r ? Math.max(s, l()) : Math.min(c, l());
				else if (r ? t <= s : t >= c) {
					let n = r ? -1 : e.length;
					a && t !== n ? u = -1 : (u = r ? c : s, d = !0);
				} else u = l();
				return {
					index: of(e, u) ? -1 : u,
					wrapped: d
				};
			}(n.current, i, {
				decrement: !Cv(t.key, _, u),
				loopFocus: c,
				allowEscape: s,
				disabledIndices: g,
				minIndex: a,
				maxIndex: o
			});
			f && (V.current = !1), F.current = l, R(t);
		}
	}), q = p.useMemo(() => ({
		onFocus(e) {
			V.current = !0, ae(e);
		},
		onMouseMove(e) {
			af(e) || (V.current = !0, H.current = !1, m && ae(e));
		},
		onPointerLeave(e) {
			if (!G.current || !L.current || e.pointerType === "touch" || (V.current = !0, !ee.current)) return;
			let t = br(e.relatedTarget) ? e.relatedTarget : null;
			if (m && !n.current.some((e) => Q(e, t)) && (U.current?.(), U.current = null, F.current = -1, R(e), !d)) {
				let e = M.current, t = ba(ya(e));
				e && Q(e, t) && e.focus({ preventScroll: !0 });
			}
		}
	}), [
		ae,
		G,
		M,
		m,
		n,
		R,
		ee,
		d
	]), le = p.useMemo(() => d && E && ie && { "aria-activedescendant": `${b}-${r}` }, [
		d,
		E,
		ie,
		b,
		r
	]), ue = p.useMemo(() => ({
		...j ? {} : le,
		onKeyDown(t) {
			if (t.key === "Tab" && (t.shiftKey || w) && E && !d) {
				let n = Sa(t.nativeEvent);
				if (n && !Q(M.current, n)) return;
				ef(t);
				let r = El(ou, t.nativeEvent);
				e.setOpen(!1, r);
				let i = S?.current ?? O;
				!r.isCanceled && xr(i) && i.focus();
			} else ce(t);
		},
		onPointerMove(e) {
			af(e) || (L.current = !0);
		}
	}), [
		le,
		ce,
		M,
		j,
		e,
		E,
		d,
		O,
		S,
		w
	]), J = p.useMemo(() => {
		function t(t) {
			e.setOpen(!0, El(cu, t.nativeEvent, t.currentTarget));
		}
		function n(e) {
			f === "auto" && tf(e.nativeEvent) && (P.current = !d);
		}
		function r(e) {
			P.current = f, f === "auto" && nf(e.nativeEvent) && (P.current = !0);
		}
		return {
			onKeyDown(n) {
				let r = e.select("open");
				L.current = !1;
				let i = n.key.startsWith("Arrow"), a = function(e, t, n) {
					return xv(t, n ? e === wa : e === Ta, e === eo);
				}(n.key, oe(), u), o = Sv(n.key, r ? _ : v), s = (l ? a : o) || n.key === "Enter" || n.key.trim() === "";
				if (d && r && (!l || bo(n.currentTarget))) return ce(n);
				if (r || h || !i) {
					if (s) {
						let e = Sv(n.key, oe());
						I.current = l && e ? null : n.key;
					}
					l ? a && (ef(n), r ? (F.current = se(), R(n), d && M.current?.focus()) : t(n)) : o && (K.current != null && (F.current = K.current), ef(n), !r && h ? t(n) : ce(n), r && R(n));
				}
			},
			onFocus(t) {
				t.target === t.currentTarget && e.select("open") && !d && (F.current = -1, R(t));
			},
			onPointerDown: r,
			onPointerEnter: r,
			onMouseDown: n,
			onClick: n
		};
	}, [
		ce,
		f,
		se,
		l,
		R,
		e,
		h,
		_,
		v,
		oe,
		u,
		K,
		d,
		M
	]), de = p.useMemo(() => ({
		...le,
		...J
	}), [le, J]);
	return p.useMemo(() => a ? {
		reference: de,
		floating: ue,
		item: q,
		trigger: J
	} : {}, [
		a,
		de,
		ue,
		J,
		q
	]);
}
function Tv(e, t) {
	let { listRef: n, activeIndex: r, enabled: i = !0, selectedIndex: a = null, ...o } = t, s = e.useState("open"), { onKeyDown: c, endSession: l, reset: u } = function(e) {
		let { getLabel: t, getCount: n, elementsRef: r, getActiveIndex: i, onMatch: a, disabledIndices: o, onTyping: s, resetMs: c = 750, selectedIndex: l = null, stopTypingKeys: u = !1 } = e, d = X(s), f = pm(), m = p.useRef(""), h = p.useRef(-1), g = p.useRef(null), _ = X(() => m.current !== "");
		return {
			onKeyDown: X((e) => {
				function s(e) {
					let t = function(e) {
						return r?.current[e];
					}(e);
					return t && !df(t) || t?.matches(":disabled") ? !1 : o == null || !uf(os, e, o);
				}
				function p(e, r = 0) {
					let i = n();
					if (i === 0) return -1;
					let a = (r % i + i) % i, o = e.toLowerCase();
					for (let e = 0; e < i; e += 1) {
						let n = (a + e) % i;
						if (t(n)?.toLowerCase().startsWith(o) && s(n)) return n;
					}
					return -1;
				}
				if (m.current.length > 0 && e.key === " " && (ef(e), d?.(!0)), m.current.length > 0 && m.current[0] !== " " && p(m.current) === -1 && e.key !== " " && d?.(!1), e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey) return;
				u && e.key !== " " && (ef(e), d?.(!0));
				let _ = m.current === "";
				_ && (h.current = l ?? i() ?? -1), m.current === e.key && p(e.key + e.key) === -1 && (m.current = "", h.current = g.current), m.current += e.key, f.start(c, () => {
					m.current = "", h.current = g.current, d?.(!1);
				});
				let v = ((_ ? l ?? i() ?? -1 : h.current) ?? 0) + 1, y = p(m.current, v);
				y === -1 ? e.key !== " " && (m.current = "", d?.(!1)) : (a?.(y, e), g.current = y);
			}),
			isTyping: _,
			endSession: X(() => {
				f.clear(), m.current = "", h.current = g.current, d?.(!1);
			}),
			reset: X(() => {
				f.clear(), g.current = null, m.current !== "" && (m.current = "", d?.(!1));
			})
		};
	}({
		...o,
		selectedIndex: a,
		getActiveIndex: () => r,
		getLabel: (e) => n.current[e],
		getCount: () => n.current.length,
		stopTypingKeys: s
	}), d = X((t) => {
		let n = t.relatedTarget, r = e.select("anchorElement"), i = e.select("positionerElement");
		Q(r, n) || Q(i, n) || l();
	});
	Z(() => {
		(s || a === null) && u();
	}, [
		s,
		a,
		u
	]);
	let f = p.useMemo(() => ({
		onKeyDown: c,
		onBlur: d
	}), [c, d]);
	return p.useMemo(() => i ? {
		reference: f,
		floating: f
	} : {}, [i, f]);
}
// node_modules/@base-ui/react/menubar/MenubarContext.mjs
m(), m(), m(), m();
var Ev = /*#__PURE__*/ p.createContext(null);
function ey(e, t) {
	let n = p.useRef(e), r = X(t);
	Z(() => {
		n.current !== e && r(n.current), n.current = e;
	}, [e, r]);
}
function ty(e) {
	let [t, n] = p.useState(null), r = function(e, t) {
		let { onClick: n, onPointerDown: r } = function(e) {
			let t = p.useRef(""), n = p.useCallback((n) => {
				n.defaultPrevented || (t.current = n.pointerType, e(n, n.pointerType));
			}, [e]);
			return {
				onClick: p.useCallback((n) => {
					n.detail === 0 ? e(n, "keyboard") : ("pointerType" in n ? e(n, n.pointerType) : e(n, t.current), t.current = "");
				}, [e]),
				onPointerDown: n
			};
		}(X((n, r) => {
			(typeof e == "function" ? e() : e) || t(r || (da ? "touch" : ""));
		}));
		return p.useMemo(() => ({
			onClick: n,
			onPointerDown: r
		}), [n, r]);
	}(e, n);
	return ey(e, (t) => {
		t && !e && n(null);
	}), p.useMemo(() => ({
		openMethod: t,
		triggerProps: r
	}), [t, r]);
}
// node_modules/@base-ui/react/utils/getHighlightReason.mjs
function ny(e) {
	return e == null ? tu : e.type.startsWith("key") ? lu : e.type.startsWith("mouse") || e.type.startsWith("pointer") ? uu : tu;
}
// node_modules/@base-ui/react/utils/popups/store.mjs
m(), m(), m(), m();
function ry(e) {
	return {
		open: !1,
		openProp: void 0,
		mounted: !1,
		transitionStatus: void 0,
		defaultPopupId: e,
		triggerCount: 0,
		popupTree: null,
		popupNodeId: void 0,
		popupParentNodeId: null,
		preventUnmountingOnClose: !1,
		payload: void 0,
		activeTriggerId: null,
		activeTriggerElement: null,
		anchorElement: null,
		openedWithoutTrigger: !1,
		openChangeReason: null,
		triggerIdProp: void 0,
		popupElement: null,
		positionerElement: null,
		anchorOverride: null,
		activeTriggerProps: ss,
		inactiveTriggerProps: ss,
		popupProps: ss
	};
}
function iy() {
	return {
		popupRef: /*#__PURE__*/ p.createRef(),
		triggerElements: new r0(),
		onOpenChange: void 0,
		onOpenChangeComplete: void 0,
		events: em()
	};
}
var ay = (e) => e.triggerIdProp ?? e.activeTriggerId, oy = (e) => e.openProp ?? e.open, sy = (e) => e.mounted ? e.activeTriggerElement : null, cy = (e) => (e.popupElement?.id ?? e.defaultPopupId) || void 0;
function ly(e, t) {
	return t !== void 0 && oy(e) && ay(e) === t;
}
var uy = {
	open: oy,
	mounted: (e) => e.mounted,
	transitionStatus: (e) => oy(e) && !e.mounted ? "starting" : e.transitionStatus,
	triggerCount: (e) => e.triggerCount,
	popupTree: (e) => e.popupTree,
	popupNodeId: (e) => e.popupNodeId,
	popupParentNodeId: (e) => e.popupParentNodeId,
	preventUnmountingOnClose: (e) => e.preventUnmountingOnClose,
	payload: (e) => e.payload,
	activeTriggerId: ay,
	activeTriggerElement: sy,
	popupId: cy,
	isTriggerActive: (e, t) => t !== void 0 && ay(e) === t,
	isOpenedByTrigger: ly,
	isMountedByTrigger: (e, t) => t !== void 0 && ay(e) === t && e.mounted,
	triggerProps: (e, t) => t ? e.activeTriggerProps : e.inactiveTriggerProps,
	triggerPopupId: (e, t) => ly(e, t) || t !== void 0 && oy(e) && ay(e) == null && !e.openedWithoutTrigger && e.triggerCount === 1 ? cy(e) : void 0,
	popupProps: (e) => e.popupProps,
	popupElement: (e) => e.popupElement,
	positionerElement: (e) => oy(e) && !e.mounted ? null : e.positionerElement,
	defaultPopupId: (e) => e.defaultPopupId,
	anchorElement: (e) => e.anchorElement,
	anchor: (e) => e.anchorOverride ?? sy(e)
}, dy = class extends _0 {
	openSession = {};
	appliedOpenProp = this.state.openProp;
	setState(e) {
		!oy(this.state) && oy(e) && (this.openSession = {}), super.setState(this.anchorsToActiveTrigger() ? function(e, t) {
			let n = sy(e), r = sy(t);
			if (n === r) return t;
			let i = t.anchorOverride === e.anchorOverride && e.anchorOverride === n;
			return {
				...t,
				anchorElement: r ?? t.anchorElement,
				anchorOverride: i ? r : t.anchorOverride
			};
		}(this.state, e) : e);
	}
	anchorsToActiveTrigger() {
		return !0;
	}
	clearPositioning() {
		this.update({
			anchorElement: null,
			anchorOverride: null
		});
	}
	setOpen = (e, t) => {
		let n = t;
		if (!e && !this.state.open && !this.state.openProp) {
			this.context.events.emit("droppedClose", void 0);
			return;
		}
		if (this.isOpenChangeIgnored(e, n)) return;
		if (!e && n.trigger == null) {
			let e = this.getCloseTrigger();
			n.trigger = e?.isConnected ? e : void 0;
		}
		let r = !1, i;
		if (n.preventUnmountOnClose = () => {
			r = !0, i === this.openSession && this.set("preventUnmountingOnClose", !0);
		}, this.context.onOpenChange?.(e, n), n.isCanceled) return;
		v0(this.context, uy.open(this.state), e, n, n.trigger != null && n.trigger !== this.state.activeTriggerElement);
		let a = this.prepareOpenChange(e, n), o = () => {
			this.update({
				...a,
				...function(e, t, n, r) {
					let i = !t && (e.preventUnmountingOnClose || r), a = n?.id ?? null, o = ay(e), s = e.activeTriggerElement;
					return (t || a && n !== e.activeTriggerElement) && (o = a, s = n ?? null), {
						open: t,
						preventUnmountingOnClose: i,
						activeTriggerId: o,
						activeTriggerElement: s,
						openedWithoutTrigger: t ? n == null : e.openedWithoutTrigger
					};
				}(this.state, e, n.trigger, r),
				openChangeReason: n.reason
			});
		};
		e || (i = this.openSession), this.isCommittedSynchronously(n) ? pr.flushSync(o) : o();
	};
	isOpenChangeIgnored(e, t) {
		return !1;
	}
	getCloseTrigger() {
		let e = ay(this.state);
		if (e != null) return this.context.triggerElements.getById(e) ?? sy(this.state);
	}
	prepareOpenChange(e, t) {
		return {};
	}
	applyOpenProp(e) {
		let t = e !== this.appliedOpenProp;
		this.appliedOpenProp = e, e !== void 0 && e !== this.state.open && this.update({
			...t ? this.prepareOpenPropChange() : void 0,
			...e ? void 0 : { open: !1 }
		});
	}
	prepareOpenPropChange() {
		return {};
	}
	isCommittedSynchronously(e) {
		return e.reason === ru;
	}
	resetOnUnmount() {
		let e = {
			mounted: !1,
			preventUnmountingOnClose: !1
		};
		this.state.open || (e.activeTriggerId = null, e.activeTriggerElement = null), this.update({
			...this.prepareUnmount(),
			...e
		});
	}
	prepareUnmount() {
		return {};
	}
};
function fy(e, t) {
	return (e === "trigger-press" || e === "item-press") && t?.detail === 0;
}
function py(e, t, n) {
	if (fy(t, n) || e && t === "list-navigation") return "click";
	if (!e && (t === "escape-key" || t === "list-navigation" || t == null)) return "dismiss";
}
// node_modules/@base-ui/react/utils/isKeyboardOpen.mjs
function my(e, t) {
	return e === "list-navigation" || fy(e, t);
}
// node_modules/@base-ui/react/menu/store/MenuStore.mjs
m();
var hy = {
	...uy,
	disabled: (e) => e.parent.type === "menubar" && e.parent.context.disabled || e.disabled,
	modal: (e) => (e.parent.type === void 0 || e.parent.type === "context-menu") && (e.modal ?? !0),
	openMethod: (e) => e.openMethod,
	keyboardOpen: (e) => e.keyboardOpen,
	allowMouseEnter: (e) => e.allowMouseEnter,
	highlightItemOnHover: (e) => e.highlightItemOnHover,
	parent: (e) => e.parent,
	rootId: (e) => e.parent.type === "menu" ? e.parent.store.select("rootId") : e.parent.type === void 0 ? e.rootId : e.parent.context.rootId,
	activeIndex: (e) => e.activeIndex,
	listElement: (e) => e.listElement,
	triggerControlsId: (e, t) => {
		let n = uy.triggerPopupId(e, t);
		return n ? e.listElement?.id || n : void 0;
	},
	filterTriggerProps: (e) => e.filterTriggerProps,
	inputProps: (e) => e.inputProps,
	webkitAriaSelected: (e, t) => ga && e.inputFocused && t ? !0 : void 0,
	highlightedItemId: (e) => e.highlightedItem?.id || void 0,
	isActive: (e, t) => e.activeIndex === t,
	highlightedWhileOpen: (e, t) => t && uy.open(e),
	hoverEnabled: (e) => e.hoverEnabled,
	instantType: (e) => e.instantType === "trigger-change" && !uy.open(e) ? void 0 : e.instantType,
	lastOpenChangeReason: (e) => e.openChangeReason,
	popupTree: (e) => e.parent.type === "menu" ? e.parent.store.select("popupTree") : e.activeTriggerElement && e.triggerTree || e.ownTree,
	popupParentNodeId: (e) => e.activeTriggerElement && e.triggerParentNodeId !== void 0 ? e.triggerParentNodeId : e.popupParentNodeId,
	itemProps: (e) => e.itemProps,
	closeDelay: (e) => e.closeDelay,
	adaptiveOrigin: (e) => e.adaptiveOrigin,
	keyboardEventRelay: (e) => {
		if (e.keyboardEventRelay) return e.keyboardEventRelay;
		if (e.parent.type === "menu") return e.parent.store.select("keyboardEventRelay");
	}
}, gy = class extends dy {
	constructor(e, t) {
		let n = {
			...ry(t),
			disabled: !1,
			modal: !0,
			openMethod: null,
			keyboardOpen: !1,
			allowMouseEnter: !1,
			highlightItemOnHover: !0,
			parent: { type: void 0 },
			rootId: void 0,
			activeIndex: null,
			listElement: null,
			filterTriggerProps: ss,
			inputProps: ss,
			inputFocused: !1,
			highlightedItem: void 0,
			hoverEnabled: !0,
			instantType: void 0,
			openChangeReason: null,
			ownTree: new a_(),
			triggerTree: void 0,
			triggerParentNodeId: void 0,
			itemProps: ss,
			keyboardEventRelay: void 0,
			closeDelay: 0,
			adaptiveOrigin: void 0,
			...e
		};
		super(n, {
			...iy(),
			positionerRef: /*#__PURE__*/ p.createRef(),
			typingRef: { current: !1 },
			itemDomElements: { current: [] },
			itemLabels: { current: [] },
			highlightReason: "none",
			highlightEvent: void 0,
			reportedItem: void 0,
			allowMouseUpTriggerRef: { current: !1 },
			virtualFocusRef: void 0,
			triggerFocusTargetRef: /*#__PURE__*/ p.createRef(),
			beforeTriggerFocusGuardRef: /*#__PURE__*/ p.createRef(),
			beforeContentFocusGuardRef: /*#__PURE__*/ p.createRef(),
			lastOpenChangeEvent: void 0,
			allowTouchToClose: !0,
			allowTouchToCloseTimeout: new fm(),
			getCommittedOpenState: void 0
		}, hy), this.observe("parent", (e) => {
			e.type === "menu" ? this.context.allowMouseUpTriggerRef = e.store.context.allowMouseUpTriggerRef : e.type !== void 0 && (this.context.allowMouseUpTriggerRef = e.context.allowMouseUpTriggerRef);
		});
	}
	registerTreeNode(e) {
		let t = {
			id: e,
			parentId: null
		}, n = null, r = () => {
			t.parentId = this.select("popupParentNodeId");
			let e = this.select("popupTree");
			e !== n && (n?.removeNode(t), e.addNode(t), n = e);
		};
		r();
		let i = this.subscribe(r);
		return () => {
			i(), n?.removeNode(t);
		};
	}
	subscribeToParentMenu() {
		let e = this.state.parent;
		if (e.type !== "menu") return;
		let t = e.store.select("rootId"), n = e.store.select("popupTree"), r = e.store.select("keyboardEventRelay");
		return e.store.subscribe(() => {
			let i = e.store.select("rootId"), a = e.store.select("popupTree"), o = e.store.select("keyboardEventRelay");
			(t !== i || n !== a || r !== o) && (t = i, n = a, r = o, this.notifyAll());
		});
	}
	isOpenChangeIgnored(e, t) {
		let n = this.context.getCommittedOpenState;
		if (!n) return !0;
		let r = t.event;
		if (!e && t.reason !== "item-press" && r?.type === "click" && r.pointerType === "touch" && !this.context.allowTouchToClose) return !0;
		let i = n();
		return i.open === e && t.trigger === i.activeTriggerElement && i.openChangeReason === t.reason;
	}
	getCloseTrigger() {
		return this.context.getCommittedOpenState().activeTriggerElement;
	}
	isCommittedSynchronously() {
		return !1;
	}
	prepareOpenChange(e, t) {
		let n = t.reason, r = t.event, i;
		return e && n === "trigger-focus" ? (this.context.allowTouchToClose = !1, this.context.allowTouchToCloseTimeout.start(300, () => {
			this.context.allowTouchToClose = !0;
		})) : (this.context.allowTouchToClose = !0, this.context.allowTouchToCloseTimeout.clear()), this.context.lastOpenChangeEvent = t.event, i = this.state.parent.type === "menubar" && (n === "trigger-focus" || n === "focus-out" || n === "trigger-hover" || n === "list-navigation" || n === "sibling-open") ? "group" : py(e, n, r), {
			keyboardOpen: e && my(n, r),
			instantType: i
		};
	}
	prepareOpenPropChange() {
		return { instantType: void 0 };
	}
	prepareUnmount() {
		return { allowMouseEnter: !1 };
	}
	setActiveIndex(e, t, n) {
		if (this.state.activeIndex !== e) {
			let r = (e === null ? void 0 : this.context.itemDomElements.current[e]) === this.context.reportedItem;
			this.context.highlightReason = r ? "none" : t, this.context.highlightEvent = r ? void 0 : n;
		}
		this.set("activeIndex", e);
	}
	highlightItem(e, t, n) {
		let r = this.context.itemDomElements.current.indexOf(e);
		r > -1 && this.setActiveIndex(r, t, n);
	}
};
function _y(e, t, n) {
	let { open: r, onOpenChange: i, onOpenChangeComplete: a } = t;
	e.useControlledProp("openProp", r), e.useContextCallback("onOpenChange", i), e.useContextCallback("onOpenChangeComplete", a);
	let o = e.useState("open");
	return !n && (r ?? o);
}
function vy(e, t, n, r, i) {
	let { forceUnmount: a, transitionStatus: o } = Sy(t, e, n.open, r, i);
	return p.useImperativeHandle(n.actionsRef, () => ({
		unmount: a,
		close: () => e.setOpen(!1, El(gu))
	}), [a, e]), o;
}
function yy(e, t, n) {
	let r = l_(), i = c_(), a = wu(), o = n ? a : void 0, s = hi(() => {
		let n = e(t);
		return n.update({
			popupTree: r,
			popupNodeId: o,
			popupParentNodeId: i
		}), n;
	}).current;
	return s.useSyncedValue("defaultPopupId", t), s.useSyncedValues({
		popupTree: r,
		popupNodeId: o,
		popupParentNodeId: i
	}), s;
}
function by({ handle: e, store: t }) {
	return Z(() => e.attachStore(t), [e, t]), null;
}
function xy(e, t = {}) {
	let { closeOnActiveTriggerUnmount: n = !1 } = t, r = p.useRef(null), i = e.useState("open");
	Z(() => {
		if (!i) {
			r.current = null, e.set("triggerCount", 0), e.set("openedWithoutTrigger", !1);
			return;
		}
		let t = e.context.triggerElements.size, a = { triggerCount: t }, o = e.select("activeTriggerId"), s = null;
		if (o) {
			let t = e.context.triggerElements.getById(o);
			if (t) r.current = o, t !== e.state.activeTriggerElement && (a.activeTriggerElement = t);
			else {
				for (let [t, n] of e.context.triggerElements.entries()) if (n === e.state.activeTriggerElement) {
					a.activeTriggerId = t, a.activeTriggerElement = n, r.current = t;
					break;
				}
				a.activeTriggerId === void 0 && (r.current === o ? s = o : r.current = null);
			}
		} else r.current = null;
		if (!s && !o && !e.state.openedWithoutTrigger && t === 1) {
			let t = e.context.triggerElements.entries().next();
			if (!t.done) {
				let [e, n] = t.value;
				a.activeTriggerId = e, a.activeTriggerElement = n, r.current = e;
			}
		}
		e.update(a), s && n && queueMicrotask(() => {
			if (e.select("open") && e.select("activeTriggerId") === s && !e.context.triggerElements.getById(s)) {
				let t = El(tu);
				e.setOpen(!1, t), t.isCanceled || e.update({
					activeTriggerId: null,
					activeTriggerElement: null
				});
			}
		});
	}, [
		i,
		e,
		e.useState("triggerCount"),
		e.useState("activeTriggerId"),
		e.useState("activeTriggerElement"),
		n
	]);
}
function Sy(e, t, n, r, i = t.context.popupRef) {
	Z(() => {
		t.applyOpenProp(n);
	}, [n, t]);
	let { mounted: a, transitionStatus: o, forceUnmount: s } = function(e) {
		let { open: t, ref: n, preventUnmountOnClose: r, setPreventUnmountOnClose: i, onUnmount: a, animateInitialOpen: o, subscribeToAttach: s } = e, c = X(i), { mounted: l, setMounted: u, transitionStatus: d } = cp(t, !1, !1, o), f = !t && r;
		Z(() => {
			t && c(!1);
		}, [t, c]);
		let m = p.useRef(l), [h, g] = p.useState(0), _ = p.useRef(0), v = p.useRef(null), y = !1, b = () => {
			y = !0, m.current = !1, u(!1), a();
		};
		Z(() => {
			y || (m.current = l), v.current !== null && v.current <= h && (v.current = null, !t && m.current && b());
		});
		let x = X(() => {
			m.current && (t ? (_.current += 1, v.current = _.current, g(_.current)) : b());
		}), S = l && !t && !f, [C, w] = p.useState(0);
		return p.useEffect(() => {
			if (!S || n.current != null || !s) return;
			let e = s(() => {
				n.current != null && (e(), w((e) => e + 1));
			});
			return e;
		}, [
			S,
			n,
			s
		]), sp({
			enabled: S,
			open: t,
			ref: n,
			restartKey: C,
			onComplete() {
				t || x();
			}
		}), {
			mounted: l,
			transitionStatus: d,
			preventUnmountingOnClose: f,
			forceUnmount: x
		};
	}({
		open: e,
		ref: i,
		subscribeToAttach: t.subscribe,
		preventUnmountOnClose: t.useState("preventUnmountingOnClose"),
		setPreventUnmountOnClose: (e) => t.set("preventUnmountingOnClose", e),
		animateInitialOpen: r,
		onUnmount() {
			t.resetOnUnmount(), t.context.onOpenChangeComplete?.(!1);
		}
	});
	return hi(() => (t.set("mounted", a), null)), t.useSyncedValues({
		mounted: a,
		transitionStatus: o
	}), {
		forceUnmount: s,
		transitionStatus: o
	};
}
// node_modules/@base-ui/react/utils/popups/popupStoreUtils.mjs
m(), m(), m();
var Cy = {
	tabIndex: -1,
	"data-base-ui-focusable": ""
};
function wy(e) {
	e.select("open") && e.set("triggerCount", e.context.triggerElements.size);
}
// node_modules/@base-ui/react/menu/filter-provider/MenuFilterProviderContext.mjs
m();
var Ty = /*#__PURE__*/ p.createContext(null);
// node_modules/@base-ui/react/menu/root/MenuRoot.mjs
m();
var Ey = u0(function(e) {
	let { children: t, open: n, onItemHighlighted: r, defaultOpen: i = !1, disabled: a = !1, modal: o, loopFocus: s = !0, orientation: c = "vertical", closeParentOnEsc: l = !1, handle: u, highlightItemOnHover: d = !0, isSubmenu: f = !1, virtualFocus: m = !1, virtualFocusRef: h, allowEscape: g = !0, resetOnPointerLeave: _ = !0 } = e, v = xp(!0), y = yp(!0), b = p.useContext(Ev), x = y?.store, S = y?.virtualFocus ?? !1, C = p.useMemo(() => f && x ? {
		type: "menu",
		store: x
	} : b ? b.parent : v && !x ? {
		type: "context-menu",
		context: v
	} : { type: void 0 }, [
		v,
		x,
		b,
		f
	]), w = Tu(), T = Tu(), [E, D] = p.useState(void 0), O = (E ?? T) || void 0, k = C.type === "menu" ? C.store : void 0, A = (n ?? i) && k?.state.transitionStatus === "starting", j = hi(() => A ? k?.state.instantType : void 0).current, { store: M, open: N, payload: P, transitionStatus: F } = function(e, t, n, r) {
		let { open: i, defaultOpen: a = !1, triggerId: o, defaultTriggerId: s = null } = e, { closeOnActiveTriggerUnmount: c = !1, animateInitialOpen: l = !1, disabled: u = !1, ownsTreeNode: d } = r, f = yy((e) => t({
			open: a,
			openProp: i,
			activeTriggerId: s,
			triggerIdProp: o
		}, e), n, d), p = _y(f, e, u);
		f.useControlledProp("triggerIdProp", o);
		let m = f.useState("open"), h = !u && m, g = f.useState("mounted"), _ = f.useState("payload");
		return xy(f, { closeOnActiveTriggerUnmount: c }), {
			store: f,
			open: h,
			mounted: g,
			payload: _,
			transitionStatus: vy(f, p, e, l)
		};
	}(e, (e, t) => {
		let n = new gy({
			...e,
			parent: C,
			disabled: a,
			highlightItemOnHover: d,
			modal: C.type === void 0 ? o : void 0,
			rootId: w,
			instantType: j
		}, t);
		return n.context.virtualFocusRef = h, n;
	}, O, {
		animateInitialOpen: A,
		ownsTreeNode: !0
	}), I = M.useState("popupTree"), L = M.useState("activeTriggerElement"), R = M.useState("positionerElement"), z = M.useState("hoverEnabled"), B = M.useState("disabled"), V = M.useState("parent"), H = M.useState("activeIndex"), U = M.useState("keyboardOpen"), W = p.useRef(V.type !== "context-menu"), G = pm(), { openMethod: K, triggerProps: ee } = ty(N);
	M.useSyncedValues({
		disabled: a,
		highlightItemOnHover: d,
		modal: V.type === void 0 ? o : void 0,
		openMethod: K,
		rootId: w
	});
	let te = M.useState("popupNodeId");
	Z(() => {
		if (te) return M.registerTreeNode(te);
	}, [M, te]);
	let ne = op(M.context.popupRef);
	p.useEffect(() => {
		if (j === void 0) return;
		let e = () => {
			M.state.instantType === j && M.set("instantType", void 0);
		};
		if (!N) {
			e();
			return;
		}
		if (F !== void 0) return;
		if (M.context.popupRef.current == null) {
			e();
			return;
		}
		let t = new AbortController();
		return ne(e, t.signal), () => {
			t.abort();
		};
	}, [
		j,
		N,
		F,
		ne,
		M
	]), Z(() => {
		v && !y && M.set("parent", {
			type: "context-menu",
			context: v
		});
	}, [
		v,
		y,
		M
	]), p.useEffect(() => {
		N || (M.context.lastOpenChangeEvent = void 0), V.type === "context-menu" && (N ? G.start(500, () => {
			W.current = !0;
		}) : (G.clear(), W.current = !1));
	}, [
		G,
		N,
		V.type,
		M
	]), p.useEffect(() => M.context.allowTouchToCloseTimeout.disposeEffect(), [M]), Z(() => {
		!N && !z && M.set("hoverEnabled", !0);
	}, [
		N,
		z,
		M
	]), Z(() => M.subscribeToParentMenu(), [M]);
	let re = M.useState("lastOpenChangeReason"), ie = X(() => ({
		open: N,
		activeTriggerElement: L,
		openChangeReason: re
	}));
	Z(() => (M.context.getCommittedOpenState = ie, () => {
		M.context.getCommittedOpenState = void 0;
	}), [M, ie]);
	let ae = V.type === "context-menu" ? V.context : void 0;
	p.useImperativeHandle(ae?.positionerRef, () => R, [R]), p.useImperativeHandle(ae?.actionsRef, () => ({ setOpen: M.setOpen }), [M]);
	let oe = bv(M, {
		enabled: !B,
		bubbles: { escapeKey: l && V.type === "menu" },
		outsidePress() {
			return V.type !== "context-menu" || M.context.lastOpenChangeEvent?.type === "contextmenu" || W.current;
		}
	}), se = dp(), ce = V.type === "menubar" || !m && V.type === "menu", q = wv(M, {
		enabled: !B,
		listRef: M.context.itemDomElements,
		activeIndex: H,
		virtual: m,
		nested: ce,
		parentOrientation: V.type === "menubar" ? V.context.orientation : void 0,
		loopFocus: s,
		focusItemOnOpen: m ? U : void 0,
		allowEscape: m && s && g,
		orientation: c,
		triggerOrientation: m ? "vertical" : c,
		rtl: se === "rtl",
		disabledIndices: os,
		onNavigate(e, t) {
			M.setActiveIndex(e, ny(t), t?.nativeEvent);
		},
		openOnArrowKeyDown: V.type !== "context-menu" && !(m && f),
		closeOnTab: V.type === "context-menu",
		nestedReturnFocusRef: k?.context.virtualFocusRef,
		focusItemOnHover: d,
		resetOnPointerLeave: _
	}), le = p.useCallback((e) => {
		M.context.typingRef.current = e;
	}, [M]), ue = Tv(M, {
		enabled: !B && !m,
		listRef: M.context.itemLabels,
		elementsRef: M.context.itemDomElements,
		activeIndex: H,
		resetMs: 500,
		onMatch: (e, t) => {
			N && e !== H && M.setActiveIndex(e, lu, t.nativeEvent);
		},
		onTyping: le
	}), J = X(r), de = p.useRef(-1), fe = X(() => {
		let e = M.state.activeIndex, t = e === null ? void 0 : M.context.itemDomElements.current[e] ?? void 0;
		if (t?.isConnected === !1) return;
		let n = t === void 0 ? -1 : e;
		if (de.current === n && M.context.reportedItem === t) return;
		de.current = n, M.context.reportedItem = t, m && M.set("highlightedItem", t);
		let { highlightReason: i, highlightEvent: a } = M.context;
		M.context.highlightReason = tu, M.context.highlightEvent = void 0, r && J(t, eu(i, a, { label: t === void 0 ? void 0 : M.context.itemLabels.current[n] ?? void 0 }));
	});
	Z(() => {
		fe();
	}, [H, fe]);
	let pe = p.useMemo(() => {
		if (!m) return q.reference;
		if (!q.trigger) return ss;
		let { onFocus: e, ...t } = q.trigger;
		return t;
	}, [
		m,
		q.reference,
		q.trigger
	]);
	M.useSyncedValue("inputProps", m ? q.reference ?? ss : ss);
	let me = p.useMemo(() => {
		let e = Si(ue.reference, pe, oe.reference, { onMouseMove() {
			M.set("allowMouseEnter", !0);
		} }, ee);
		return e["aria-haspopup"] = "menu", e["aria-expanded"] = N, e;
	}, [
		M,
		ue.reference,
		pe,
		oe.reference,
		ee,
		N
	]), he = p.useMemo(() => {
		let e = Si(q.trigger, oe.trigger, ee);
		return e["aria-haspopup"] = "menu", e["aria-expanded"] = !1, e;
	}, [
		q.trigger,
		oe.trigger,
		ee
	]);
	hi(() => (M.update({ inactiveTriggerProps: he }), null)), function(e, t) {
		e.useSyncedValues(t), Z(() => () => {
			e.update({
				activeTriggerProps: ss,
				inactiveTriggerProps: ss,
				popupProps: ss
			});
		}, [e]);
	}(M, {
		activeTriggerProps: me,
		inactiveTriggerProps: he,
		popupProps: p.useMemo(() => Si(Cy, {
			onMouseMove() {
				M.set("allowMouseEnter", !0), V.type === "menu" && M.set("hoverEnabled", !1);
			},
			onClick() {
				M.select("hoverEnabled") && M.set("hoverEnabled", !1);
			},
			onKeyDown(e) {
				let t = M.select("keyboardEventRelay");
				t && !e.isPropagationStopped() && t(e);
			}
		}, ue.floating, q.floating, oe.floating), [
			V.type,
			M,
			ue.floating,
			q.floating,
			oe.floating
		]),
		itemProps: q.item ?? ss
	});
	let ge = p.useMemo(() => ({
		store: M,
		parent: C,
		orientation: c,
		loopFocus: s,
		allowEscape: g,
		generatedPopupId: T,
		setRenderedPopupId: D,
		virtualFocus: m,
		parentVirtualFocus: S,
		syncHighlightedItem: fe
	}), [
		M,
		C,
		c,
		s,
		g,
		T,
		m,
		S,
		fe
	]), _e = /*#__PURE__*/ (0, Y.jsx)(_p.Provider, {
		value: ge,
		children: /*#__PURE__*/ (0, Y.jsx)(vp.Provider, {
			value: a,
			children: function(e) {
				let { store: t, handle: n, interactions: r, children: i, payload: a } = e;
				return /*#__PURE__*/ (0, Y.jsxs)(p.Fragment, { children: [
					n && /*#__PURE__*/ (0, Y.jsx)(by, {
						handle: n,
						store: t
					}),
					r,
					typeof i == "function" ? i({ payload: a }) : i
				] });
			}({
				store: M,
				handle: u,
				children: t,
				payload: P
			})
		})
	});
	return (V.type === void 0 || V.type === "context-menu") && (_e = /*#__PURE__*/ (0, Y.jsx)(s_.Provider, {
		value: I,
		children: _e
	})), _e;
});
function e2(e) {
	let t = p.useContext(Ty);
	if (t === null) return /*#__PURE__*/ (0, Y.jsx)(Ey, { ...e });
	let n = t.Root;
	return /*#__PURE__*/ (0, Y.jsx)(Ty.Provider, {
		value: null,
		children: /*#__PURE__*/ (0, Y.jsx)(n, {
			...t.options,
			...e
		})
	});
}
var t2 = .1 * .1, n2 = .5;
function r2(e, t, n, r, i, a) {
	return r >= t != a >= t && e <= (i - n) * (t - r) / (a - r) + n;
}
function i2(e, t, n, r, i, a, o, s, c, l) {
	return r2(e, t, n, r, i, a) !== r2(e, t, i, a, o, s) !== r2(e, t, o, s, c, l) !== r2(e, t, c, l, n, r);
}
function a2(e, t, n, r, i, a) {
	return e >= Math.min(n, i) && e <= Math.max(n, i) && t >= Math.min(r, a) && t <= Math.max(r, a);
}
function o2(e = {}) {
	let { blockPointerEvents: t = !1 } = e, n = new fm(), r = ({ x: e, y: t, placement: r, elements: i, onClose: a, nodeId: o, tree: s }) => {
		let c = r?.split("-")[0], l = !1, u = null, d = null, f = typeof performance < "u" ? performance.now() : 0;
		return function(r) {
			n.clear();
			let p = i.domReference, m = i.floating;
			if (!p || !m || c == null || e == null || t == null) return;
			let { clientX: h, clientY: g } = r, _ = Sa(r), v = r.type === "mouseleave", y = Q(m, _), b = Q(p, _);
			if (y && (l = !0, !v)) return;
			if (b && (l = !1, !v)) {
				l = !0;
				return;
			}
			if (v && br(r.relatedTarget) && Q(m, r.relatedTarget)) return;
			function x() {
				return !!s?.descendants(o).length;
			}
			function S() {
				x() || (n.clear(), a());
			}
			if (x()) return;
			let C = p.getBoundingClientRect(), w = m.getBoundingClientRect(), T = e > w.right - w.width / 2, E = t > w.bottom - w.height / 2, D = w.width > C.width, O = w.height > C.height, k = (D ? C : w).left, A = (D ? C : w).right, j = (O ? C : w).top, M = (O ? C : w).bottom;
			if (c === "top" && t >= C.bottom - 1 || c === "bottom" && t <= C.top + 1 || c === "left" && e >= C.right - 1 || c === "right" && e <= C.left + 1) {
				S();
				return;
			}
			let N = !1;
			switch (c) {
				case "top":
					N = a2(h, g, k, C.top + 1, A, w.bottom - 1);
					break;
				case "bottom":
					N = a2(h, g, k, w.top + 1, A, C.bottom - 1);
					break;
				case "left":
					N = a2(h, g, w.right - 1, M, C.left + 1, j);
					break;
				case "right": N = a2(h, g, C.right - 1, M, w.left + 1, j);
			}
			if (N) return;
			if (l && !function(e, t, n) {
				return e >= n.x && e <= n.x + n.width && t >= n.y && t <= n.y + n.height;
			}(h, g, C) || !v && function(e, t) {
				let n = performance.now(), r = n - f;
				if (u === null || d === null || r === 0) return u = e, d = t, f = n, !1;
				let i = e - u, a = t - d, o = i * i + a * a, s = r * r * t2;
				return u = e, d = t, f = n, o < s;
			}(h, g)) {
				S();
				return;
			}
			let P = c === "top" || c === "bottom", F = c === "top" || c === "left", I = P ? D : O, L = P ? T : E, R = P ? e : t, z = P ? t : e, B = I ? n2 / 2 : n2 * 4, V = I || L ? R + B : R - B, H = !I && L ? R + B : R - B, U = F ? z + n2 + 1 : z - n2, W = P ? w.top : w.left, G = P ? w.bottom : w.right, K = F ? G - n2 : W + n2, ee = F ? W : G, te = L || I ? K : ee, ne = L && !I ? ee : K;
			(P ? i2(h, g, V, U, H, U, w.left, te, w.right, ne) : i2(h, g, U, V, U, H, te, w.top, ne, w.bottom)) ? l || n.start(40, S) : S();
		};
	};
	return r.__options = {
		...e,
		blockPointerEvents: t
	}, r;
}
function s2(e, t = {}) {
	let { enabled: n = !0, event: r = "click", toggle: i = !0, ignoreMouse: a = !1, stickIfOpen: o = !0, touchOpenDelay: s = 0, reason: c = nu } = t, l = e.context, u = p.useRef(void 0), d = ep(), f = pm(), m = p.useMemo(() => {
		function t(t, n, r, i) {
			let a = El(c, n, r);
			t && i === "touch" && s > 0 ? f.start(s, () => {
				e.setOpen(!0, a);
			}) : e.setOpen(t, a);
		}
		function n(t, n, r) {
			let a = l.openEvent, s = e.select("anchorElement") !== n;
			return t && s || !t || !i ? !0 : a && (typeof o == "function" ? o() : o) ? !r(a.type) : !1;
		}
		return {
			onPointerDown(e) {
				u.current = rf(e.pointerType, !0) && nf(e.nativeEvent) ? "virtual" : e.pointerType;
			},
			onMouseDown(i) {
				let o = u.current, s = i.nativeEvent, c = e.select("open");
				if (i.button !== 0 || r === "click" || rf(o, !0) && a) return;
				let l = n(c, i.currentTarget, (e) => e === "click" || e === "mousedown"), f = Sa(s), p = bo(f);
				if (p || o === "virtual") {
					let e = p ? f : i.currentTarget;
					c || p || i.defaultPrevented || e.focus({ preventScroll: !0 }), t(l, s, e, o);
					return;
				}
				let m = i.currentTarget;
				d.request(() => {
					t(l, s, m, o);
				});
			},
			onClick(i) {
				if (r === "mousedown-only") return;
				let o = u.current;
				r === "mousedown" && o ? u.current = void 0 : rf(o, !0) && a || t(n(e.select("open"), i.currentTarget, (e) => e === "click" || e === "mousedown" || e === "keydown" || e === "keyup"), i.nativeEvent, i.currentTarget, o);
			},
			onKeyDown() {
				u.current = void 0;
			}
		};
	}, [
		l,
		r,
		a,
		c,
		e,
		o,
		i,
		d,
		f,
		s
	]);
	return p.useMemo(() => n ? { reference: m } : ss, [n, m]);
}
// node_modules/@base-ui/react/utils/popups/interactions/useHoverTriggerInteraction.mjs
m(), m();
var c2 = { current: null };
function l2(e, t = {}) {
	let { enabled: n = !0, delay: r = 0, handleClose: i = null, mouseOnly: a = !1, restMs: o = 0, move: s = !0, triggerElementRef: c = c2, isActiveTrigger: l = !0, getHandleCloseContext: u, shouldOpen: d, guardStaleOpen: f = !1 } = t, { events: m } = e.context, h = bg(e), g = p.useRef(!1), _ = lm(i), v = lm(r), y = lm(o), b = lm(n), x = lm(d), S = X(() => x.current?.() !== !1);
	return l && (h.handleCloseOptions = i?.__options), p.useEffect(() => () => {
		h.cancelPendingOpen(), h.stopSafePolygon();
	}, [h]), p.useEffect(() => {
		if (!n) return;
		function e(e) {
			e.open ? g.current = !1 : (g.current = e.reason === ru, h.cancel());
		}
		return m.on("openChange", e), () => {
			m.off("openChange", e);
		};
	}, [
		n,
		m,
		h
	]), p.useEffect(() => {
		if (!n) return;
		let t = c.current ?? (l ? e.select("anchorElement") : null);
		if (!br(t)) return;
		let r = {
			delay: v,
			restMs: y,
			handleClose: _,
			enabled: b,
			isHoverCloseActive: g,
			triggerElementRef: c,
			mouseOnly: a,
			shouldOpen: S,
			getHandleCloseContext: u
		};
		function i(e) {
			h.onTriggerMouseEnter(e, r);
		}
		return cm(s && $(t, "mousemove", i, { once: !0 }), $(t, "mouseenter", i), $(t, "mouseleave", function(e) {
			h.onTriggerMouseLeave(e, r);
		}), f && $(t, "mouseout", function(e) {
			Q(t, e.relatedTarget) || h.cancelPendingOpen();
		}));
	}, [
		v,
		e,
		n,
		_,
		h,
		l,
		a,
		s,
		y,
		c,
		b,
		u,
		S,
		f
	]), p.useMemo(() => {
		if (!n) return;
		function e(e) {
			h.pointerType = e.pointerType;
		}
		return {
			onPointerDown: e,
			onPointerEnter: e,
			onMouseMove(e) {
				h.onTriggerMouseMove(e, {
					restMs: y,
					mouseOnly: a,
					shouldOpen: S
				});
			}
		};
	}, [
		n,
		h,
		a,
		y,
		S
	]);
}
// node_modules/@base-ui/react/utils/getPseudoElementBounds.mjs
var u2 = 5;
function d2(e, t) {
	let n = function(e) {
		let t = e.getBoundingClientRect(), n = _r(e);
		if (va) return t;
		let r = n.getComputedStyle(e, "::before"), i = n.getComputedStyle(e, "::after");
		if (r.content === "none" && i.content === "none") return t;
		let a = parseFloat(r.width) || 0, o = parseFloat(r.height) || 0, s = parseFloat(i.width) || 0, c = parseFloat(i.height) || 0, l = Math.max(t.width, a, s), u = Math.max(t.height, o, c), d = l - t.width, f = u - t.height;
		return {
			left: t.left - d / 2,
			right: t.right + d / 2,
			top: t.top - f / 2,
			bottom: t.bottom + f / 2
		};
	}(t);
	return e.clientX >= n.left - u2 && e.clientX <= n.right + u2 && e.clientY >= n.top - u2 && e.clientY <= n.bottom + u2;
}
// node_modules/@base-ui/react/menu/utils/findRootOwnerId.mjs
function f2(e) {
	if (xr(e) && e.hasAttribute("data-rootownerid")) return e.getAttribute("data-rootownerid");
	if (!oi(e)) return f2(li(e));
}
// node_modules/@base-ui/react/menu/trigger/MenuTrigger.mjs
m(), m();
var p2 = { type: void 0 }, m2 = function(e) {
	return /*#__PURE__*/ p.forwardRef(u0(e));
}(function(e, t) {
	let { render: n, className: r, style: i, disabled: a = !1, nativeButton: o = !0, id: s, openOnHover: c, delay: l = 100, closeDelay: u = 0, handle: d, payload: f, ...m } = e, h = yp(!0), g = function(e) {
		let t = p.useCallback((t) => e === void 0 ? as : e.subscribeStore(t), [e]), n = p.useCallback(() => e === void 0 ? void 0 : e.store, [e]);
		return (0, f0.useSyncExternalStore)(t, n, () => e?.serverStore);
	}(d) ?? h?.store;
	if (!g) throw Error(ra(85));
	let _ = Tu(s), v = g.useState("isTriggerActive", _), y = g.useState("isOpenedByTrigger", _), b = g.useState("triggerControlsId", _), x = p.useRef(null), S = p.useContext(Ev), C = S?.parent ?? p2, w = C.type === "menubar", T = aa(!0), { registerTrigger: E, isMountedByThisTrigger: D } = function(e, t, n, r) {
		let i = n.useState("isMountedByTrigger", e), a = function(e, t) {
			let n = p.useRef(null);
			return X((r) => {
				let i = n.current;
				if (i !== null) {
					if (i.element === r && i.store === t && i.id === e) return;
					n.current = null;
					let a = i.store;
					a.context.triggerElements.getById(i.id) === i.element && (a.context.triggerElements.delete(i.id), wy(a));
				}
				r !== null && e !== void 0 && (n.current = {
					store: t,
					id: e,
					element: r
				}, t.context.triggerElements.add(e, r), wy(t));
			});
		}(e, n), o = X((t) => {
			let i = n.select("open"), a = n.select("activeTriggerId");
			if (a === e) {
				let e = {
					activeTriggerElement: t,
					...i ? r : null
				};
				n.update(e);
			} else if (a == null && i && !n.state.openedWithoutTrigger) {
				let i = {
					activeTriggerId: e ?? null,
					activeTriggerElement: t,
					...r
				};
				n.update(i);
			}
		}), s = X((e) => {
			a(e), e && o(e);
		});
		return Z(() => (s(t.current), () => s(null)), [
			s,
			t,
			n,
			e
		]), Z(() => {
			if (i) {
				let e = {
					activeTriggerElement: t.current,
					...r
				};
				n.update(e);
			}
		}, [
			i,
			n,
			t,
			...Object.values(r)
		]), {
			registerTrigger: s,
			isMountedByThisTrigger: i
		};
	}(_, x, g, {
		payload: f,
		closeDelay: u,
		parent: C,
		triggerTree: l_(),
		triggerParentNodeId: c_(),
		keyboardEventRelay: w ? T?.relayKeyboardEvent : void 0
	}), O = g.useState("disabled"), k = p.useContext(vp), A = h?.store === g ? k : O, j = a || A || w && C.context.disabled, { getButtonProps: M, buttonRef: N } = wo({
		disabled: j,
		native: o
	});
	p.useEffect(() => {
		!y && C.type === void 0 && (g.context.allowMouseUpTriggerRef.current = !1);
	}, [
		g,
		y,
		C.type
	]);
	let P = pm(), F = X((e) => {
		if (!x.current) return;
		P.clear(), g.context.allowMouseUpTriggerRef.current = !1;
		let t = Sa(e);
		Q(x.current, t) || Q(g.select("positionerElement"), t) || t === x.current || t != null && f2(t) === g.select("rootId") || d2(e, x.current) || nm(g.select("popupTree")).emit("treeClose", {
			domEvent: e,
			reason: du
		});
	});
	p.useEffect(() => {
		let e = ya(x.current);
		if (y && g.select("lastOpenChangeReason") === "trigger-hover") return e.addEventListener("mouseup", F, { once: !0 }), () => {
			e.removeEventListener("mouseup", F);
		};
	}, [
		y,
		F,
		g
	]);
	let I = w && C.context.hasSubmenuOpen, L = l2(g, {
		enabled: (c ?? I) && !j && (!w || I && !D),
		handleClose: o2({ blockPointerEvents: !w }),
		mouseOnly: !0,
		move: !1,
		restMs: C.type === void 0 ? l : void 0,
		delay: { close: u },
		triggerElementRef: x,
		isActiveTrigger: v
	}), R = function(e, t) {
		let n = pm(), [r, i] = p.useState(!1);
		return Z(() => {
			e && t === "trigger-hover" ? (i(!0), n.start(500, () => {
				i(!1);
			})) : e || (n.clear(), i(!1));
		}, [
			e,
			t,
			n
		]), r;
	}(y, g.select("lastOpenChangeReason")), z = s2(g, {
		enabled: !j,
		event: y && w ? "click" : "mousedown",
		toggle: !0,
		ignoreMouse: !1,
		stickIfOpen: C.type === void 0 && R
	}), B = g.useState("triggerProps", D), V = g.useState("filterTriggerProps"), { handlePreFocusGuardFocus: H, handleFocusTargetFocus: U } = (
	// node_modules/@base-ui/react/utils/popups/useTriggerFocusGuards.mjs
	function(e, t) {
		function n(n, r, i) {
			let a = n.currentTarget;
			pr.flushSync(() => {
				e.setOpen(!1, El(ou, n.nativeEvent, a));
			}), ch(a.isConnected ? a : t.current, r, i)?.focus();
		}
		return {
			handlePreFocusGuardFocus: function(t) {
				n(t, -1, e.select("positionerElement"));
			},
			handleFocusTargetFocus: function(t) {
				let r = e.select("positionerElement");
				r && lh(t, r) ? e.context.beforeContentFocusGuardRef.current?.focus() : n(t, 1, r);
			}
		};
	})(g, x), W = {
		disabled: j,
		open: y
	}, G = [
		t,
		N,
		E,
		x
	], K = (e) => [
		z.reference,
		L ?? ss,
		B,
		{
			"aria-haspopup": "menu",
			"aria-controls": b,
			id: _,
			onMouseDown: (e) => {
				g.select("open") || (P.start(200, () => {
					g.context.allowMouseUpTriggerRef.current = !0;
				}), ya(e.currentTarget).addEventListener("mouseup", F, { once: !0 }));
			}
		},
		V,
		e,
		m,
		M
	], ee = cs("button", e, {
		enabled: !w,
		stateAttributesMapping: po,
		state: W,
		ref: G,
		props: w ? void 0 : K()
	});
	return S ? /*#__PURE__*/ (0, Y.jsx)(S.Trigger, {
		store: g,
		focusEnabled: !j && I,
		render: n,
		className: r,
		style: i,
		state: W,
		refs: G,
		getProps: K
	}) : /*#__PURE__*/ (0, Y.jsxs)(p.Fragment, { children: [
		y && /*#__PURE__*/ (0, Y.jsx)(vm, {
			ref: g.context.beforeTriggerFocusGuardRef,
			onFocus: H
		}),
		ee,
		y && /*#__PURE__*/ (0, Y.jsx)(vm, {
			ref: g.context.triggerFocusTargetRef,
			onFocus: U
		})
	] });
});
// node_modules/@base-ui/react/internals/serializeValue.mjs
function h2(e) {
	if (e == null) return "";
	if (typeof e == "string") return e;
	try {
		return JSON.stringify(e);
	} catch {
		return String(e);
	}
}
function g2(e, t) {
	return function(e) {
		var t = e?.[0];
		return typeof t == "object" && !!t && Array.isArray(t.items);
	}(e) ? e.some((e) => e.items.some(t)) : e.some(t);
}
function _2(e, t) {
	if (t && e != null) return t(e) ?? "";
	if (e && typeof e == "object") {
		if ("label" in e && e.label != null) return String(e.label);
		if ("value" in e) return String(e.value);
	}
	return h2(e);
}
function v2(e, t) {
	return t && e != null ? t(e) ?? "" : e && typeof e == "object" && "value" in e && "label" in e ? h2(e.value) : h2(e);
}
function y2(e, t, n) {
	if (n && e != null) return n(e);
	let r = typeof e == "object" && !!e;
	if (r && "label" in e && e.label != null) return e.label;
	let i;
	if (Array.isArray(t)) {
		if (!r || "value" in e) {
			let n = r ? e.value : e;
			g2(t, (e) => e != null && e.value === n && (i = e.label, !0));
		}
	} else t && Object.hasOwn(t, e) && (i = t[e]);
	return i ?? _2(e);
}
function b2({ ...e }) {
	return /* @__PURE__ */ (0, Y.jsx)(e2, {
		"data-slot": "dropdown-menu",
		...e
	});
}
function x2({ ...e }) {
	return /* @__PURE__ */ (0, Y.jsx)(m2, {
		"data-slot": "dropdown-menu-trigger",
		...e
	});
}
function S2({ align: e = "start", alignOffset: t = 0, side: n = "bottom", sideOffset: r = 4, className: i, children: a, ...o }) {
	return /* @__PURE__ */ (0, Y.jsx)(i_, {
		"data-acahti-plugin": "mothowl",
		children: /* @__PURE__ */ (0, Y.jsx)(cv, {
			className: "isolate z-50 outline-none",
			align: e,
			alignOffset: t,
			side: n,
			sideOffset: r,
			children: /* @__PURE__ */ (0, Y.jsx)(n_, {
				"data-slot": "dropdown-menu-content",
				className: ol("z-50 flex max-h-(--available-height) w-max max-w-[min(24rem,calc(100vw-2rem))] min-w-32 origin-(--transform-origin) flex-col overflow-hidden rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 duration-100 outline-none data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:overflow-hidden data-closed:fade-out-0 data-closed:zoom-out-95", i),
				...o,
				children: /* @__PURE__ */ (0, Y.jsx)("div", {
					className: "max-h-(--available-height) overflow-y-auto p-1",
					children: a
				})
			})
		})
	});
}
function C2({ ...e }) {
	return /* @__PURE__ */ (0, Y.jsx)(dv, {
		"data-slot": "dropdown-menu-radio-group",
		...e
	});
}
function w2({ className: e, children: t, inset: n, ...r }) {
	return /* @__PURE__ */ (0, Y.jsxs)(mv, {
		"data-slot": "dropdown-menu-radio-item",
		"data-inset": n,
		className: ol("relative flex cursor-default items-center gap-1.5 rounded-md py-1 pr-8 pl-1.5 text-sm outline-hidden select-none focus:bg-accent focus:text-accent-foreground focus:**:text-accent-foreground data-inset:pl-7 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4", e),
		...r,
		children: [/* @__PURE__ */ (0, Y.jsx)("span", {
			className: "pointer-events-none absolute right-2 flex items-center justify-center",
			"data-slot": "dropdown-menu-radio-item-indicator",
			children: /* @__PURE__ */ (0, Y.jsx)(hv, { children: /* @__PURE__ */ (0, Y.jsx)(G, {}) })
		}), t]
	});
}
// src/components/common/table-group-tabs.tsx
m(), m(), m(), m();
var T2 = 4, E2 = "group/table-tab relative inline-flex max-w-52 shrink-0 cursor-pointer items-center gap-1.5 rounded-t-lg border border-b-0 px-3 text-xs font-medium whitespace-nowrap outline-none select-none focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-3.5 [&_svg]:shrink-0";
function e4({ item: e }) {
	return /* @__PURE__ */ (0, Y.jsxs)(Y.Fragment, { children: [
		e.icon ? /* @__PURE__ */ (0, Y.jsx)("span", {
			className: "inline-flex shrink-0 items-center text-muted-foreground group-data-active/table-tab:text-foreground",
			children: e.icon
		}) : null,
		/* @__PURE__ */ (0, Y.jsx)("span", {
			className: "min-w-0 truncate",
			children: e.label
		}),
		e.count === void 0 ? null : /* @__PURE__ */ (0, Y.jsx)("span", {
			className: "inline-flex h-4.5 min-w-4.5 shrink-0 items-center justify-center rounded-full bg-muted px-1.5 text-[11px] leading-none font-medium text-muted-foreground tabular-nums group-hover/table-tab:bg-background/80 group-data-active/table-tab:bg-primary/12 group-data-active/table-tab:text-primary",
			children: e.count
		})
	] });
}
function t4({ items: e, value: t, onValueChange: n, "aria-label": r, className: i }) {
	let a = er(), [o, s] = (0, p.useState)([]), { root: c, rail: l, sizes: u } = function(e) {
		let t = (0, p.useRef)(null), n = (0, p.useRef)(null), [r, i] = (0, p.useState)(null);
		return (0, p.useLayoutEffect)(() => {
			let e = t.current, r = n.current;
			if (!e || !r) return;
			let a = e.getBoundingClientRect().width, o = () => {
				let e = Object.fromEntries(Array.from(r.querySelectorAll("[data-measure-tab]"), (e) => [e.dataset.measureTab, Math.ceil(e.getBoundingClientRect().width)])), t = r.querySelector("[data-measure-overflow]"), n = t ? Math.ceil(t.getBoundingClientRect().width) : 0, o = {
					available: a,
					widths: e,
					trigger: n,
					gap: T2
				};
				i((e) => e && e.available === o.available && e.trigger === o.trigger && Object.keys(o.widths).length === Object.keys(e.widths).length && Object.entries(o.widths).every(([t, n]) => e.widths[t] === n) ? e : o);
			};
			o();
			let s = new ResizeObserver((t) => {
				let n = t.find((t) => t.target === e);
				n && (a = n.contentRect.width), o();
			});
			return s.observe(e), s.observe(r), () => s.disconnect();
		}, [e]), {
			root: t,
			rail: n,
			sizes: r
		};
	}(e), { visible: d, overflow: f } = function(e) {
		let { items: t, activeId: n, sizes: r } = e;
		if (!r) return {
			visible: t,
			overflow: []
		};
		let i = hp(t, r), a = t.slice(i).some((e) => e.id === n) ? mp(t, [n]) : t, o = hp(a, r);
		return {
			visible: a.slice(0, o),
			overflow: a.slice(o)
		};
	}({
		items: mp(e, o),
		activeId: t,
		sizes: u
	}), m = a("tableMoreGroups"), h = r || a("tableGroupTabs");
	if (e.length <= 1) return null;
	let g = (t) => {
		s((n) => [t, ...n.filter((n) => n !== t && e.some((e) => e.id === n))]), n(t);
	};
	return /* @__PURE__ */ (0, Y.jsxs)("div", {
		ref: c,
		"data-slot": "table-group-tabs",
		className: ol("relative z-10 -mb-px flex w-full min-w-0 items-end pl-2 pr-2", i),
		style: { gap: T2 },
		children: [
			/* @__PURE__ */ (0, Y.jsx)(vu, {
				value: t,
				onValueChange: (e) => {
					e != null && n(String(e));
				},
				className: "min-w-0",
				children: /* @__PURE__ */ (0, Y.jsx)(pp, {
					activateOnFocus: !0,
					"aria-label": h,
					className: "flex min-w-0 items-end",
					style: { gap: T2 },
					children: d.map((e) => /* @__PURE__ */ (0, Y.jsx)(od, {
						value: e.id,
						title: e.title ?? (typeof e.label == "string" ? e.label : void 0),
						className: ol(E2, "mb-px h-[31px] border-transparent bg-muted/45 text-muted-foreground hover:border-border/60 hover:bg-muted/80 hover:text-foreground", "data-active:z-20 data-active:mb-0 data-active:h-8 data-active:border-border data-active:bg-card data-active:text-foreground data-active:hover:border-border data-active:hover:bg-card", "data-active:after:pointer-events-none data-active:after:absolute data-active:after:inset-x-0 data-active:after:-bottom-[2px] data-active:after:h-[3px] data-active:after:bg-card"),
						children: /* @__PURE__ */ (0, Y.jsx)(e4, { item: e })
					}, e.id))
				})
			}),
			f.length > 0 ? /* @__PURE__ */ (0, Y.jsxs)(b2, { children: [/* @__PURE__ */ (0, Y.jsxs)(x2, {
				render: /* @__PURE__ */ (0, Y.jsx)(cl, {
					type: "button",
					variant: "ghost",
					size: "sm",
					"aria-label": m,
					title: m,
					className: "mb-px h-[31px] shrink-0 gap-1 rounded-t-lg rounded-b-none border border-b-0 border-transparent bg-muted/45 px-2 text-xs text-muted-foreground hover:border-border/60 hover:bg-muted/80 hover:text-foreground"
				}),
				children: [/* @__PURE__ */ (0, Y.jsxs)("span", {
					className: "tabular-nums",
					children: ["+", f.length]
				}), /* @__PURE__ */ (0, Y.jsx)(ee, { className: "size-3.5" })]
			}), /* @__PURE__ */ (0, Y.jsx)(S2, {
				align: "end",
				children: /* @__PURE__ */ (0, Y.jsx)(C2, {
					value: t,
					onValueChange: (e) => g(e),
					children: f.map((e) => /* @__PURE__ */ (0, Y.jsxs)(w2, {
						value: e.id,
						closeOnClick: !0,
						children: [
							e.icon ? /* @__PURE__ */ (0, Y.jsx)("span", {
								className: "inline-flex shrink-0 items-center text-muted-foreground",
								children: e.icon
							}) : null,
							/* @__PURE__ */ (0, Y.jsx)("span", {
								className: "min-w-0 truncate",
								children: e.label
							}),
							e.count === void 0 ? null : /* @__PURE__ */ (0, Y.jsx)("span", {
								className: "ml-auto pl-4 text-xs text-muted-foreground tabular-nums",
								children: e.count
							})
						]
					}, e.id))
				})
			})] }) : null,
			/* @__PURE__ */ (0, Y.jsxs)("div", {
				ref: l,
				"aria-hidden": "true",
				inert: !0,
				className: "pointer-events-none fixed top-0 left-0 flex w-max invisible",
				style: { gap: T2 },
				children: [e.map((e) => /* @__PURE__ */ (0, Y.jsx)("span", {
					"data-measure-tab": e.id,
					className: ol(E2, "h-8"),
					children: /* @__PURE__ */ (0, Y.jsx)(e4, { item: e })
				}, e.id)), /* @__PURE__ */ (0, Y.jsxs)("span", {
					"data-measure-overflow": "",
					className: "inline-flex h-[31px] shrink-0 items-center gap-1 px-2 text-xs font-medium",
					children: [/* @__PURE__ */ (0, Y.jsxs)("span", { children: ["+", e.length] }), /* @__PURE__ */ (0, Y.jsx)(ee, { className: "size-3.5" })]
				})]
			})
		]
	});
}
// node_modules/@base-ui/react/field/control/FieldControlDataAttributes.mjs
var n4 = "data-valid", r4 = "data-invalid", 
// node_modules/@base-ui/react/internals/field-constants/constants.mjs
i4 = {
	badInput: !1,
	customError: !1,
	patternMismatch: !1,
	rangeOverflow: !1,
	rangeUnderflow: !1,
	stepMismatch: !1,
	tooLong: !1,
	tooShort: !1,
	typeMismatch: !1,
	valid: null,
	valueMissing: !1
}, a4 = {
	disabled: !1,
	valid: null,
	touched: !1,
	dirty: !1,
	filled: !1,
	focused: !1
}, o4 = { valid(e) {
	return e === null ? null : e ? { [n4]: "" } : { [r4]: "" };
} }, 
// node_modules/@base-ui/react/checkbox/root/CheckboxRootDataAttributes.mjs
s4 = "data-checked", c4 = "data-unchecked";
// node_modules/@base-ui/react/checkbox/utils/getCheckboxStateAttributesMapping.mjs
function l4(e) {
	return {
		checked(t) {
			return e.indeterminate ? {} : t ? { [s4]: "" } : { [c4]: "" };
		},
		...o4
	};
}
// node_modules/@base-ui/react/internals/field-root-context/FieldRootContext.mjs
m();
var u4 = {
	invalid: void 0,
	name: void 0,
	validityData: {
		state: i4,
		errors: [],
		error: "",
		value: "",
		initialValue: null
	},
	setValidityData: as,
	disabled: void 0,
	setTouched: as,
	setDirty: as,
	setFilled: as,
	setFocused: as,
	focusOwnerRef: { current: void 0 },
	validationMode: "onSubmit",
	shouldValidateOnChange: () => !1,
	state: a4,
	registerFieldControl: as,
	validation: {
		getValidationProps: (e, t = ss) => t,
		inputRef: { current: null },
		registeredInputs: /* @__PURE__ */ new Map(),
		registerInput: as,
		getInputControl: () => null,
		commit: async () => {},
		change: as
	}
}, d4 = /*#__PURE__*/ p.createContext(u4);
function f4(e = !0) {
	let t = p.useContext(d4);
	if (t.setValidityData === as && !e) throw Error(ra(28));
	return t;
}
// node_modules/@base-ui/react/internals/field-root-context/useSetFieldFocused.mjs
function p4(e, t, n) {
	let { setFocused: r, focusOwnerRef: i } = f4(), a = X((t) => {
		(t ? !e : i.current === a) && (i.current = t && a, n?.(t), r(t));
	});
	return Z(() => {
		let e = t.current;
		return e?.getRootNode()?.activeElement === e && a(!0), () => a(!1);
	}, [
		e,
		t,
		a
	]), a;
}
// node_modules/@base-ui/react/internals/field-register-control/useRegisterFieldControl.mjs
function m4(e, t, n, r, i = !0, a) {
	let { registerFieldControl: o } = f4(), s = hi(() => Symbol());
	Z(() => {
		let c = s.current;
		i ? o(c, {
			controlRef: e,
			getValue: r,
			id: t,
			name: a,
			value: n
		}) : o(c, void 0);
	}, [
		e,
		i,
		r,
		t,
		a,
		o,
		s,
		n
	]), Z(() => {
		let e = s.current;
		return () => {
			o(e, void 0);
		};
	}, [o, s]);
}
// node_modules/@base-ui/react/field/item/FieldItemContext.mjs
m();
var h4 = /*#__PURE__*/ p.createContext({ disabled: !1 });
// node_modules/@base-ui/react/internals/form-context/FormContext.mjs
m();
var g4 = /*#__PURE__*/ p.createContext({
	elementRef: { current: null },
	formRef: { current: { fields: /* @__PURE__ */ new Map() } },
	errors: {},
	clearErrors: as,
	validationMode: "onSubmit",
	submitCountRef: { current: 0 }
});
function _4() {
	return p.useContext(g4);
}
// node_modules/@base-ui/react/internals/labelable-provider/LabelableContext.mjs
m();
var v4 = /*#__PURE__*/ p.createContext({
	controlId: void 0,
	registerControlId: as,
	resetControlId: as,
	labelId: void 0,
	setLabelId: as,
	messageIds: [],
	setMessageIds: as,
	getDescriptionProps: (e) => e
});
function y4() {
	return p.useContext(v4);
}
function b4(e, t, n, r = !0, i, a) {
	let [o, s] = p.useState(), c = Tu(i ? `${i}-label` : void 0), l = !!a?.trim(), u = e ?? (l ? void 0 : t) ?? o;
	return Z(() => {
		let i = e || t || l || !r ? void 0 : function(e, t) {
			let n = function(e) {
				if (!e) return;
				let t = e.parentElement;
				if (t && t.tagName === "LABEL") return t;
				let n = e.id;
				if (n) {
					let t = e.nextElementSibling;
					if (t && t.htmlFor === n) return t;
				}
				let r = e.labels;
				return r && r[0];
			}(e);
			if (n) return !n.id && t && (n.id = t), n.id || void 0;
		}(n.current, c);
		o !== i && s(i);
	}), u;
}
function x4(e = {}) {
	let { id: t, enabled: n = !0 } = e, { controlId: r, registerControlId: i, resetControlId: a } = y4(), o = Tu(), s = hi(() => Symbol()), c = p.useRef(!1), l = p.useRef(!1), u = X(() => {
		c.current && i !== as && (c.current = !1, i(s.current, void 0));
	});
	return Z(() => {
		if (!n || i === as) {
			u();
			return;
		}
		let e;
		if (t !== void 0) l.current = !0, e = t;
		else if (l.current) e = o;
		else {
			a();
			return;
		}
		e === void 0 ? u() : (c.current = !0, i(s.current, e));
	}, [
		t,
		n,
		i,
		a,
		o,
		s,
		u
	]), Z(() => u, [u]), (n ? r : void 0) ?? t ?? o;
}
// node_modules/@base-ui/react/checkbox-group/CheckboxGroupContext.mjs
m(), m(), m(), m();
var S4 = /*#__PURE__*/ p.createContext(void 0);
// node_modules/@base-ui/react/checkbox/root/CheckboxRootContext.mjs
m();
var C4 = /*#__PURE__*/ p.createContext(void 0);
// node_modules/@base-ui/react/internals/handleHiddenInputInvalid.mjs
function w4(e) {
	let { style: t } = e.currentTarget;
	t.width = "1px", t.height = "1px";
}
// node_modules/@base-ui/react/checkbox/root/CheckboxRoot.mjs
m();
var T4 = "data-parent", E4 = /*#__PURE__*/ p.forwardRef(function(e, t) {
	let { checked: n, className: r, defaultChecked: i = !1, "aria-labelledby": a, disabled: o = !1, form: s, id: c, indeterminate: l = !1, inputRef: u, name: d, onCheckedChange: f, parent: m = !1, readOnly: h = !1, render: g, required: _ = !1, uncheckedValue: v, value: y, nativeButton: b = !1, style: x, ...S } = e, { clearErrors: C } = _4(), { disabled: w, name: T, setDirty: E, setFilled: D, setTouched: O, state: k, validationMode: A, validityData: j, validation: M } = f4(), N = p.useContext(h4), { labelId: P, registerControlId: F, getDescriptionProps: I } = y4(), L = p.useContext(S4), R = L?.allValues === void 0 ? void 0 : L.parent, z = R !== void 0, B = w || N.disabled || L?.disabled || o, V = T ?? d, H = y ?? V, U = Tu(), W = L?.registerControlId !== F, G = x4({
		id: c || void 0,
		enabled: W
	}), K = b ? G : U, ee = {};
	z && (m ? ee = R.getParentProps(l) : H !== void 0 && (ee = R.getChildProps(H)));
	let { checked: te = n, indeterminate: ne = l, onCheckedChange: re, ...ie } = ee, ae = L?.value, oe = p.useRef(null), se = p4(B, oe), { getButtonProps: ce, buttonRef: q } = wo({
		disabled: B,
		native: b
	}), le = L?.validation ?? M, [ue, J] = fl({
		controlled: H !== void 0 && ae !== void 0 && !m ? ae.includes(H) : te,
		default: i,
		name: "Checkbox",
		state: "checked"
	}), de = z ? !!te : ue, fe = z && ne || l;
	m4(oe, U, ue, void 0, !L && !B, d);
	let pe = R?.registerChildId, me = p.useRef(null), he = le.registerInput, ge = L ? H : void 0, _e = p.useCallback((e) => he(e, {
		controlRef: oe,
		value: ge
	}), [he, ge]), ve = Eo(u, me, m ? void 0 : _e), ye = b4(a, P, me, !b, G, function(e) {
		let t = us(e.render);
		if (/*#__PURE__*/ p.isValidElement(t)) {
			let e = t.props;
			if (Object.hasOwn(e, "aria-label")) return e["aria-label"];
		}
		return e["aria-label"];
	}(e));
	Z(() => {
		me.current && (me.current.indeterminate = fe), L || D(ue);
	}, [
		ue,
		fe,
		L,
		D
	]), ey(ue, () => {
		L || (C(V), E(ue !== j.initialValue), le.change(ue));
	});
	let be = Si({
		checked: ue,
		disabled: B,
		form: s,
		name: m ? void 0 : V,
		id: b ? void 0 : G,
		required: _,
		ref: ve,
		style: V ? gm : _m,
		onInvalid: w4,
		tabIndex: -1,
		type: "checkbox",
		"aria-hidden": !0,
		onChange(e) {
			if (e.nativeEvent.defaultPrevented) return;
			if (h) {
				e.preventDefault();
				return;
			}
			let t = e.currentTarget.checked, n = El(tu, e.nativeEvent);
			if (f?.(t, n), !n.isCanceled && (re?.(t, n), !n.isCanceled && (J(t), H !== void 0 && L !== void 0 && !m && !z))) {
				let e = t ? [...L.value, H] : L.value.filter((e) => e !== H);
				L.setValue(e, n);
			}
		},
		onClick(e) {
			e.stopPropagation();
		},
		onFocus() {
			oe.current?.focus();
		}
	}, y === void 0 ? ss : { value: (L ? ue && y : y) || "" }, I, (e) => le.getValidationProps(B, e));
	p.useEffect(() => {
		if (!R || H === void 0) return;
		let e = R.disabledStatesRef.current;
		return e.set(H, B), () => {
			e.delete(H);
		};
	}, [
		R,
		B,
		H
	]);
	let xe = p.useMemo(() => ({
		...k,
		checked: de,
		disabled: B,
		readOnly: h,
		required: _,
		indeterminate: fe
	}), [
		k,
		de,
		B,
		h,
		_,
		fe
	]), Se = l4(xe), Ce = cs("span", e, {
		state: xe,
		ref: [
			q,
			oe,
			t
		],
		props: [
			{
				id: K,
				role: "checkbox",
				"aria-checked": fe ? "mixed" : de,
				"aria-readonly": h || void 0,
				"aria-required": _ || void 0,
				"aria-labelledby": ye,
				[T4]: m ? "" : void 0,
				onFocus() {
					se(!0);
				},
				onBlur() {
					let e = me.current;
					e && (O(!0), se(!1), A === "onBlur" && le.commit(L ? ae : e.checked));
				},
				onKeyDown(e) {
					if (e.key !== "Enter" || (e.preventBaseUIHandler(), e.defaultPrevented)) return;
					let t = me.current?.form ?? null, n = e.currentTarget, r = e.nativeEvent, i = e.preventDefault, a = r.preventDefault, o = !1;
					e.preventDefault = () => {
						o = !0, i.call(e);
					}, r.preventDefault = () => {
						o = !0, a.call(r);
					}, a.call(r), _r(n).queueMicrotask(() => {
						e.preventDefault = i, r.preventDefault = a, o || (
						// node_modules/@base-ui/utils/getDefaultFormSubmitter.mjs
						function(e) {
							if (!e) return null;
							for (let t of e.elements) {
								let e = t.tagName;
								if (e === "BUTTON" || e === "INPUT") {
									let e = t;
									if (e.type === "submit") return e;
								}
							}
							return null;
						})(t)?.click();
					});
				},
				onClick(e) {
					if (h || B) return;
					e.preventDefault();
					let t = me.current;
					t && Co(t, e);
				}
			},
			S,
			ie,
			ce,
			I,
			(e) => le.getValidationProps(B, e)
		],
		stateAttributesMapping: Se
	}), we = Ce.props.id;
	return Z(() => {
		if (pe && !m && H !== void 0 && we !== void 0) return pe(H, we);
	}, [
		pe,
		m,
		H,
		we
	]), /*#__PURE__*/ (0, Y.jsxs)(C4.Provider, {
		value: xe,
		children: [
			Ce,
			!ue && !L && V && !m && v !== void 0 && /*#__PURE__*/ (0, Y.jsx)("input", {
				type: "hidden",
				form: s,
				name: V,
				value: v,
				disabled: B
			}),
			/*#__PURE__*/ (0, Y.jsx)("input", {
				...be,
				suppressHydrationWarning: !0
			})
		]
	});
});
// node_modules/@base-ui/react/checkbox/indicator/CheckboxIndicator.mjs
m();
var e3 = /*#__PURE__*/ p.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, keepMounted: a = !1, ...o } = e, s = function() {
		let e = p.useContext(C4);
		if (e === void 0) throw Error(ra(14));
		return e;
	}(), c = s.checked || s.indeterminate, { mounted: l, transitionStatus: u, setMounted: d } = cp(c), f = p.useRef(null), m = {
		...s,
		transitionStatus: u
	};
	sp({
		batch: !0,
		enabled: !c,
		open: c,
		ref: f,
		onComplete() {
			c || d(!1);
		}
	});
	let h = {
		...l4(s),
		...io
	};
	return cs("span", e, {
		enabled: a || l,
		ref: [t, f],
		state: m,
		stateAttributesMapping: h,
		props: o
	});
});
// src/components/ui/checkbox.tsx
function t3({ className: e, ...t }) {
	return /* @__PURE__ */ (0, Y.jsx)(E4, {
		"data-slot": "checkbox",
		className: ol("peer relative flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-input transition-colors outline-none group-has-disabled/field:opacity-50 group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:not-data-checked:border-input after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ring disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:aria-checked:border-primary dark:bg-input/30 dark:aria-invalid:border-destructive/50 data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground data-indeterminate:border-primary data-indeterminate:bg-primary data-indeterminate:text-primary-foreground group-has-[:focus-visible]/field-label:data-checked:border-primary dark:data-checked:bg-primary dark:data-indeterminate:bg-primary", e),
		...t,
		children: /* @__PURE__ */ (0, Y.jsx)(e3, {
			"data-slot": "checkbox-indicator",
			className: "grid place-content-center text-current transition-none [&>svg]:size-3.5",
			children: t.indeterminate ? /* @__PURE__ */ (0, Y.jsx)(Se, {}) : /* @__PURE__ */ (0, Y.jsx)(G, {})
		})
	});
}
function n3({ rows: e, getRowId: t, keepAcrossPages: n = !1, resetKey: r }) {
	let [i, a] = (0, p.useState)({}), o = (0, p.useRef)(null), s = (0, p.useRef)(r), c = (0, p.useMemo)(() => e.map((e, n) => t(e, n)), [e, t]);
	(0, p.useEffect)(() => {
		Object.is(s.current, r) ? a((t) => function(e, t, n, r) {
			let i = Object.keys(e);
			if (i.length === 0) return e;
			let a = /* @__PURE__ */ new Map();
			for (let e = 0; e < n.length; e++) {
				let r = n[e], i = t[e];
				r !== void 0 && i !== void 0 && a.set(r, i);
			}
			let o = !1, s = {};
			for (let t of i) if (a.has(t)) {
				let n = a.get(t);
				s[t] = n, n !== e[t] && (o = !0);
			} else if (r) {
				let n = e[t];
				n !== void 0 && (s[t] = n);
			} else o = !0;
			return o ? s : e;
		}(t, e, c, n)) : (s.current = r, o.current = null, a({}));
	}, [
		e,
		c,
		n,
		r
	]);
	let l = (0, p.useMemo)(() => Object.keys(i), [i]), u = (0, p.useMemo)(() => l.map((e) => i[e]).filter((e) => e !== void 0), [l, i]), d = (0, p.useMemo)(() => {
		let e = {};
		for (let t of l) e[t] = !0;
		return e;
	}, [l]), { allVisibleSelected: f, someVisibleSelected: m } = (0, p.useMemo)(() => (
	// src/components/common/table-selection-state.ts
	function(e, t) {
		let n = 0;
		for (let r of t) Object.hasOwn(e, r) && n++;
		let r = t.length > 0 && n === t.length;
		return {
			visibleSelected: n,
			allVisibleSelected: r,
			someVisibleSelected: n > 0 && !r
		};
	})(i, c), [i, c]), h = (0, p.useCallback)((e) => Object.hasOwn(i, e), [i]), g = (0, p.useCallback)((t, n, r = !1) => {
		a((i) => {
			let a = function(e, t, n, r, i, a, o) {
				let s = { ...e }, c = n.indexOf(r), l = a == null ? -1 : n.indexOf(a);
				if (o && l >= 0 && c >= 0) {
					let e = Math.min(l, c), r = Math.max(l, c);
					for (let a = e; a <= r; a++) {
						let e = n[a], r = t[a];
						e !== void 0 && r !== void 0 && (i ? s[e] = r : delete s[e]);
					}
				} else if (c >= 0) {
					let e = t[c];
					i && e !== void 0 ? s[r] = e : delete s[r];
				} else i || delete s[r];
				return {
					next: s,
					anchor: r
				};
			}(i, e, c, t, n, o.current, r);
			return o.current = a.anchor, a.next;
		});
	}, [e, c]), _ = (0, p.useCallback)((t) => {
		a((n) => function(e, t, n, r) {
			let i = { ...e };
			for (let e = 0; e < n.length; e++) {
				let a = n[e], o = t[e];
				a !== void 0 && (r && o !== void 0 ? i[a] = o : delete i[a]);
			}
			return i;
		}(n, e, c, t));
	}, [e, c]), v = (0, p.useCallback)(() => {
		o.current = null, a({});
	}, []), y = (0, p.useCallback)((e) => {
		o.current = null, a((t) => function(e, t) {
			let n = new Set(t), r = {};
			for (let t of Object.keys(e)) {
				let i = e[t];
				n.has(t) && i !== void 0 && (r[t] = i);
			}
			return r;
		}(t, e));
	}, []);
	return {
		selectedMap: i,
		selectedIds: l,
		selectedRows: u,
		count: l.length,
		rowSelectionState: d,
		allVisibleSelected: f,
		someVisibleSelected: m,
		isSelected: h,
		toggleRow: g,
		toggleAllVisible: _,
		clear: v,
		retain: y
	};
}
function r3({ checked: e, indeterminate: t, disabled: n, onToggle: r }) {
	let i = er();
	return /* @__PURE__ */ (0, Y.jsx)("span", {
		className: "inline-flex items-center justify-center",
		onClick: (e) => e.stopPropagation(),
		children: /* @__PURE__ */ (0, Y.jsx)(t3, {
			"aria-label": i("planSelectPage"),
			checked: e,
			indeterminate: t,
			disabled: n,
			onCheckedChange: (e) => r(e === !0)
		})
	});
}
function i3({ id: e, checked: t, disabled: n, onToggle: r }) {
	let i = er(), a = (0, p.useRef)(!1);
	return /* @__PURE__ */ (0, Y.jsx)("span", {
		className: "inline-flex items-center justify-center select-none",
		onMouseDown: (e) => {
			e.shiftKey && e.preventDefault();
		},
		onPointerDown: (e) => {
			a.current = e.shiftKey;
		},
		onClick: (e) => {
			a.current = e.shiftKey, e.stopPropagation();
		},
		children: /* @__PURE__ */ (0, Y.jsx)(t3, {
			"aria-label": i("planSelectRow", { id: e }),
			checked: t,
			disabled: n,
			onCheckedChange: (e) => {
				let t = a.current;
				a.current = !1, r(e === !0, t);
			}
		})
	});
}
function a3({ rows: e, rowIds: t, containerRef: n, copyRow: r }) {
	let i = er();
	async function a() {
		let a = e.map((e, i) => {
			if (r) return r(e);
			let a = t[i] ?? "";
			return function(e, t) {
				if (!e) return null;
				let n = e.querySelector(`tr[data-row-id="${t.replace(/\\/g, "\\\\").replace(/"/g, "\\\"")}"]`);
				if (!n) return null;
				let r = [], i = Array.from(n.children);
				for (let e = 0; e < i.length; e++) {
					let t = i[e];
					if (!t || e === 0 && t.querySelector("[role='checkbox']")) continue;
					let n = (t.textContent ?? "").replace(/\s+/g, " ").trim();
					n && r.push(n);
				}
				return r.length ? r.join("	") : null;
			}(n.current, a) ?? a;
		}).filter(Boolean).join("\n");
		try {
			await navigator.clipboard.writeText(a), Et.toast.success(i("tableCopiedRows", { n: e.length }));
		} catch {
			Et.toast.error(i("loadError"));
		}
	}
	return /* @__PURE__ */ (0, Y.jsxs)(cl, {
		type: "button",
		size: "sm",
		variant: "outline",
		onClick: () => void a(),
		children: [/* @__PURE__ */ (0, Y.jsx)(le, { "aria-hidden": !0 }), i("tableCopySelected")]
	});
}
// node_modules/@tanstack/react-table/dist/FlexRender.js
m(), m();
function o3(e, t) {
	return e == null ? null : function(e) {
		return typeof e == "function" && (() => {
			let t = Object.getPrototypeOf(e);
			return t.prototype && t.prototype.isReactComponent;
		})();
	}(e) || typeof e == "function" || typeof e == "object" && typeof e.$$typeof == "symbol" && ["react.memo", "react.forward_ref"].includes(e.$$typeof.description) ? /* @__PURE__ */ o.createElement(e, t) : e;
}
function s3(e) {
	if ("cell" in e && e.cell) {
		let t = e.cell, n = t.column.columnDef;
		return t.getIsAggregated?.() ? o3(n.aggregatedCell ?? n.cell, t.getContext()) : t.getIsPlaceholder?.() ? null : o3(n.cell, t.getContext());
	}
	return "header" in e && e.header ? o3(e.header.column.columnDef.header, e.header.getContext()) : "footer" in e && e.footer ? o3(e.footer.column.columnDef.footer, e.footer.getContext()) : null;
}
var c3 = [], l3 = 0, { link: u3, unlink: d3, propagate: f3, checkDirty: p3, shallowPropagate: m3 } = /* @__PURE__ */ (
// node_modules/@tanstack/store/dist/alien.js
function({ update: e, notify: t, unwatched: n }) {
	return {
		link: function(e, t, n) {
			let r = t.depsTail;
			if (r !== void 0 && r.dep === e) return;
			let i = r === void 0 ? t.deps : r.nextDep;
			if (i !== void 0 && i.dep === e) {
				i.version = n, t.depsTail = i;
				return;
			}
			let a = e.subsTail;
			if (a !== void 0 && a.version === n && a.sub === t) return;
			let o = t.depsTail = e.subsTail = {
				version: n,
				dep: e,
				sub: t,
				prevDep: r,
				nextDep: i,
				prevSub: a,
				nextSub: void 0
			};
			i !== void 0 && (i.prevDep = o), r === void 0 ? t.deps = o : r.nextDep = o, a === void 0 ? e.subs = o : a.nextSub = o;
		},
		unlink: function(e, t = e.sub) {
			let r = e.dep, i = e.prevDep, a = e.nextDep, o = e.nextSub, s = e.prevSub;
			return a === void 0 ? t.depsTail = i : a.prevDep = i, i === void 0 ? t.deps = a : i.nextDep = a, o === void 0 ? r.subsTail = s : o.prevSub = s, s === void 0 ? (r.subs = o) === void 0 && n(r) : s.nextSub = o, a;
		},
		propagate: function(e) {
			let n = e.nextSub, r;
			e: do {
				let a = e.sub, o = a.flags;
				if (o & 60 ? o & 12 ? o & 4 ? !(o & 48) && i(e, a) ? (a.flags = o | 40, o &= 1) : o = 0 : a.flags = o & -9 | 32 : o = 0 : a.flags = o | 32, o & 2 && t(a), o & 1) {
					let t = a.subs;
					if (t !== void 0) {
						let i = (e = t).nextSub;
						i !== void 0 && (r = {
							value: n,
							prev: r
						}, n = i);
						continue;
					}
				}
				if ((e = n) !== void 0) n = e.nextSub;
				else {
					for (; r !== void 0;) if (e = r.value, r = r.prev, e !== void 0) {
						n = e.nextSub;
						continue e;
					}
					break;
				}
			} while (1);
		},
		checkDirty: function(t, n) {
			let i, a = 0, o = !1;
			e: do {
				let s = t.dep, c = s.flags;
				if (n.flags & 16) o = !0;
				else if ((c & 17) == 17) {
					if (e(s)) {
						let e = s.subs;
						e.nextSub !== void 0 && r(e), o = !0;
					}
				} else if ((c & 33) == 33) {
					(t.nextSub !== void 0 || t.prevSub !== void 0) && (i = {
						value: t,
						prev: i
					}), t = s.deps, n = s, ++a;
					continue;
				}
				if (!o) {
					let e = t.nextDep;
					if (e !== void 0) {
						t = e;
						continue;
					}
				}
				for (; a--;) {
					let a = n.subs, s = a.nextSub !== void 0;
					if (s ? (t = i.value, i = i.prev) : t = a, o) {
						if (e(n)) {
							s && r(a), n = t.sub;
							continue;
						}
						o = !1;
					} else n.flags &= -33;
					n = t.sub;
					let c = t.nextDep;
					if (c !== void 0) {
						t = c;
						continue e;
					}
				}
				return o;
			} while (1);
		},
		shallowPropagate: r
	};
	function r(e) {
		do {
			let n = e.sub, r = n.flags;
			(r & 48) == 32 && (n.flags = r | 16, (r & 6) == 2 && t(n));
		} while ((e = e.nextSub) !== void 0);
	}
	function i(e, t) {
		let n = t.depsTail;
		for (; n !== void 0;) {
			if (n === e) return !0;
			n = n.prevDep;
		}
		return !1;
	}
})({
	update(e) {
		return e._update();
	},
	notify(e) {
		c3[g3++] = e, e.flags &= -3;
	},
	unwatched(e) {
		e.depsTail !== void 0 && (e.depsTail = void 0, e.flags = 17, b3(e));
	}
}), h3 = 0, g3 = 0, _3, v3 = 0;
function y3(e) {
	try {
		++v3, e();
	} finally {
		--v3 || x3();
	}
}
function b3(e) {
	let t = e.depsTail, n = t === void 0 ? e.deps : t.nextDep;
	for (; n !== void 0;) n = d3(n, e);
}
function x3() {
	if (!(v3 > 0)) {
		for (; h3 < g3;) {
			let e = c3[h3];
			c3[h3++] = void 0, e.notify();
		}
		g3 = h3 = 0;
	}
}
function S3(e, t) {
	let n = typeof e == "function", r = e, i = {
		_snapshot: n ? void 0 : e,
		subs: void 0,
		subsTail: void 0,
		deps: void 0,
		depsTail: void 0,
		flags: +!n,
		get() {
			return _3 !== void 0 && u3(i, _3, l3), i._snapshot;
		},
		subscribe(e) {
			let t = (
			// node_modules/@tanstack/store/dist/atom.js
			function(e, t, n) {
				let r = typeof e == "object", i = r ? e : void 0;
				return {
					next: (r ? e.next : e)?.bind(i),
					error: (r ? e.error : t)?.bind(i),
					complete: (r ? e.complete : n)?.bind(i)
				};
			})(e), n = { current: !1 }, r = function(e) {
				let t = () => {
					let t = _3;
					_3 = n, ++l3, n.depsTail = void 0, n.flags = 6;
					try {
						return e();
					} finally {
						_3 = t, n.flags &= -5, b3(n);
					}
				}, n = {
					deps: void 0,
					depsTail: void 0,
					subs: void 0,
					subsTail: void 0,
					flags: 6,
					notify() {
						let e = this.flags;
						e & 16 || e & 32 && p3(this.deps, this) ? t() : this.flags = 2;
					},
					stop() {
						this.flags = 0, this.depsTail = void 0, b3(this);
					}
				};
				return t(), n;
			}(() => {
				i.get(), n.current ? (_3 = void 0, t.next?.(i._snapshot)) : n.current = !0;
			});
			return { unsubscribe: () => {
				r.stop();
			} };
		},
		_update(e) {
			let a = _3, o = t?.compare ?? Object.is;
			if (n) _3 = i, ++l3, i.depsTail = void 0;
			else if (e === void 0) return !1;
			n && (i.flags = 5);
			try {
				let t = i._snapshot, a = typeof e == "function" ? e(t) : e === void 0 && n ? r(t) : e;
				return t === void 0 || !o(t, a) ? (i._snapshot = a, !0) : !1;
			} finally {
				_3 = a, n && (i.flags &= -5), b3(i);
			}
		}
	};
	return n ? (i.flags = 17, i.get = function() {
		let e = i.flags;
		if (e & 16 || e & 32 && p3(i.deps, i)) {
			if (i._update()) {
				let e = i.subs;
				e !== void 0 && m3(e);
			}
		} else e & 32 && (i.flags = e & -33);
		return _3 !== void 0 && u3(i, _3, l3), i._snapshot;
	}) : i.set = function(e) {
		if (i._update(e)) {
			let e = i.subs;
			e !== void 0 && (f3(e), m3(e), x3());
		}
	}, i;
}
// node_modules/@tanstack/store/dist/shallow.js
function C3(e, t) {
	if (Object.is(e, t)) return !0;
	if (typeof e != "object" || !e || typeof t != "object" || !t) return !1;
	if (e instanceof Map && t instanceof Map) {
		if (e.size !== t.size) return !1;
		for (let [n, r] of e) if (!t.has(n) || !Object.is(r, t.get(n))) return !1;
		return !0;
	}
	if (e instanceof Set && t instanceof Set) {
		if (e.size !== t.size) return !1;
		for (let n of e) if (!t.has(n)) return !1;
		return !0;
	}
	if (e instanceof Date && t instanceof Date) return e.getTime() === t.getTime();
	let n = w3(e);
	if (n.length !== w3(t).length) return !1;
	for (let r = 0; r < n.length; r++) if (!Object.prototype.hasOwnProperty.call(t, n[r]) || !Object.is(e[n[r]], t[n[r]])) return !1;
	return !0;
}
function w3(e) {
	return Object.keys(e).concat(Object.getOwnPropertySymbols(e));
}
// node_modules/@tanstack/react-store/dist/useSelector.js
m();
function T3(e, t) {
	return e === t;
}
function E3(e, t = (e) => e, n) {
	let r = n?.compare ?? T3, i = (0, p.useCallback)((t) => {
		let { unsubscribe: n } = e.subscribe(t);
		return n;
	}, [e]), a = (0, p.useCallback)(() => e.get(), [e]);
	return p0.useSyncExternalStoreWithSelector(i, a, a, t, r);
}
// node_modules/@tanstack/table-core/dist/utils.js
function e6(e, t) {
	return typeof e == "function" ? e(t) : e;
}
function t6(e) {
	if (Array.isArray(e)) return e.map(t6);
	if (e && typeof e == "object") {
		let t = Object.getPrototypeOf(e);
		if (t !== Object.prototype && t !== null) return e;
		let n = t === null ? n6() : {}, r = Object.keys(e);
		for (let t = 0; t < r.length; t++) {
			let i = r[t];
			Object.defineProperty(n, i, {
				configurable: !0,
				enumerable: !0,
				value: t6(e[i]),
				writable: !0
			});
		}
		return n;
	}
	return e;
}
function n6() {
	return Object.create(null);
}
function r6(e, t) {
	return Object.prototype.hasOwnProperty.call(e, t);
}
function i6(e, t) {
	return (n) => {
		(t.options.atoms?.[e] ?? t.baseAtoms[e]).set((e) => e6(n, e));
	};
}
function a6(e) {
	if (typeof e != "object" || !e) return !1;
	if (Array.isArray(e)) return !0;
	let t = Object.getPrototypeOf(e);
	return t === Object.prototype || t === null;
}
function o6(e) {
	return Reflect.ownKeys(e).filter((t) => Object.prototype.propertyIsEnumerable.call(e, t));
}
var s6 = 3;
function c6(e, t) {
	return l6(e, t, s6);
}
function l6(e, t, n) {
	if (Object.is(e, t)) return !0;
	if (n <= 0 || !a6(e) || !a6(t) || (Array.isArray(e) || Array.isArray(t)) && (!Array.isArray(e) || !Array.isArray(t) || e.length !== t.length)) return !1;
	let r = o6(e), i = o6(t);
	if (r.length !== i.length) return !1;
	for (let i = 0; i < r.length; i++) {
		let a = r[i];
		if (!Object.prototype.propertyIsEnumerable.call(t, a) || !l6(e[a], t[a], n - 1)) return !1;
	}
	return !0;
}
function u6(e, t, n, r = c6) {
	let i = `on${t.charAt(0).toUpperCase()}${t.slice(1)}Change`, a = e.options[i];
	a && a((e) => {
		let t = e6(n, e);
		return r(e, t) ? e : t;
	});
}
function d6(e) {
	return e instanceof Function;
}
function f6(e, t) {
	if (!t || t.length !== e?.length) return !0;
	for (let n = 0; n < t.length; n++) if (t[n] !== e[n]) return !0;
	return !1;
}
var p6 = ({ fn: e, memoDeps: t, onAfterCompare: n, onAfterUpdate: r, onBeforeCompare: i, onBeforeUpdate: a }) => {
	let o = [], s;
	return (c) => {
		i?.();
		let l = t?.(c), u = f6(o, l);
		return n?.(u), u && (o = l, a?.(), s = e(...l ?? []), r?.(s)), s;
	};
};
function m6(e) {
	let t = !1;
	return () => {
		t ? e() : t = !0;
	};
}
function h6({ feature: e, fnName: t, objectId: n, onAfterUpdate: r, table: i, ...a }) {
	let o = r ? () => {
		let { schedule: e, untrack: t } = i._reactivity;
		e(() => t(() => r()));
	} : void 0;
	return p6({
		...a,
		onAfterUpdate: o
	});
}
function g6(e, t = "_") {
	let [n, r] = e.replace(t, " ").split(" ");
	return {
		fnKey: r,
		fnName: `${n}.${r}`,
		parentName: n
	};
}
function _6(e, t, n) {
	for (let [r, { fn: i, memoDeps: a }] of Object.entries(n)) {
		let { fnKey: n, fnName: o } = g6(r), s = a ? h6({
			memoDeps: a,
			fn: i,
			fnName: o,
			table: t,
			feature: e
		}) : i;
		n in t || Object.defineProperty(t, n, {
			configurable: !0,
			enumerable: !0,
			value: void 0,
			writable: !0
		}), t[n] = s;
	}
}
function v6(e, t, n) {
	let r = [], i;
	return (a) => {
		let o = n(e, a);
		return f6(r, o) && (r = o, i = t(e, ...o ?? [])), i;
	};
}
function y6(e, t, n, r) {
	for (let [e, { fn: n, memoDeps: i }] of Object.entries(r)) {
		let { fnKey: r, fnName: a } = g6(e);
		if (i) {
			let e = `_memo_${r}`;
			t[r] = function(t) {
				if (!this[e]) {
					let t = this;
					this[e] = v6(t, n, i);
				}
				return this[e](t);
			};
		} else t[r] = function(...e) {
			return n(this, ...e);
		};
	}
}
function b6(e, t, n, ...r) {
	return e[t]?.(...r) ?? n(e, ...r);
}
// node_modules/@tanstack/table-core/dist/core/cells/coreCellsFeature.js
var x6 = { assignCellPrototype: (e, t) => {
	e.getValue = function() {
		var e = this;
		return e.row.getValue(e.column.id);
	}, e.renderValue = function() {
		var e = this;
		return e.getValue() ?? e.table.options.renderFallbackValue;
	}, e.getContext = function() {
		if (!this._memo_getContext) {
			let e = function(e) {
				return {
					table: e.table,
					column: e.column,
					row: e.row,
					cell: e,
					getValue: () => e.getValue(),
					renderValue: () => e.renderValue()
				};
			}(this);
			this._memo_getContext = () => e;
		}
		return this._memo_getContext();
	};
} };
// node_modules/@tanstack/table-core/dist/core/featureStubs.js
function S6(e) {
	return e.getIsVisible?.() ?? !0;
}
function C6(e, t) {
	return e.getOrderColumnsFn?.()(t) ?? e._orderGroupedColumns?.(t) ?? t;
}
function w6(e, t, n, r) {
	return e._orderByColumnPinning?.(t, n, r) ?? t;
}
function T6(e) {
	return e.getCanGlobalFilter?.() ?? !1;
}
function E6(e, t) {
	return e._expandRows?.(t) ?? t;
}
function eb(e) {
	e.autoResetPageIndex?.();
}
function tb(e, t, n, r) {
	let i = {
		...e.getDefaultColumnDef(),
		...t
	}, a = i.accessorKey, o = a === void 0 ? void 0 : String(a), s = i.id ?? o?.replaceAll(".", "_") ?? (typeof i.header == "string" ? i.header : void 0), c;
	if (i.accessorFn) c = i.accessorFn;
	else if (a !== void 0) {
		if (typeof a == "string" && a.includes(".")) {
			let e = a.split(".");
			c = (t) => {
				let n = t;
				for (let t = 0; t < e.length; t++) {
					let r = e[t];
					n = n?.[r];
				}
				return n;
			};
		} else c = (e) => e[i.accessorKey];
	}
	if (!s) throw Error();
	let l = (
	// node_modules/@tanstack/table-core/dist/core/columns/constructColumn.js
	function(e) {
		if (!e._columnPrototype) {
			e._columnPrototype = { table: e };
			let t = Object.values(e._features);
			for (let n = 0; n < t.length; n++) t[n].assignColumnPrototype?.(e._columnPrototype, e);
		}
		return e._columnPrototype;
	})(e), u = Object.create(l);
	u.accessorFn = c, u.columnDef = i, u.columns = [], u.depth = n, u.id = `${String(s)}`, u.parent = r;
	let d = e._columnInstanceInitFns;
	for (let e = 0; e < d.length; e++) d[e](u);
	return u;
}
// node_modules/@tanstack/table-core/dist/core/columns/coreColumnsFeature.utils.js
function nb(e) {
	return [e, ...e.columns.flatMap((e) => e.getFlatColumns())];
}
function rb(e) {
	if (e.columns.length) {
		let t = e.columns.flatMap((e) => e.getLeafColumns());
		return C6(e.table, t);
	}
	return [e];
}
function ib(e, t, n, r = 0) {
	let i = Array(t.length);
	for (let a = 0; a < t.length; a++) {
		if (!(a in t)) continue;
		let o = t[a], s = tb(e, o, r, n);
		s.columns = o.columns ? ib(e, o.columns, s, r + 1) : [], i[a] = s;
	}
	return i;
}
function ab(e, t) {
	return e.getAllFlatColumnsById()[t];
}
// node_modules/@tanstack/table-core/dist/core/columns/coreColumnsFeature.js
var ob = {
	assignColumnPrototype: (e, t) => {
		y6("coreColumnsFeature", e, t, {
			column_getFlatColumns: {
				fn: nb,
				memoDeps: (e) => [e.table.options.columns]
			},
			column_getLeafColumns: {
				fn: rb,
				memoDeps: (e) => [
					e.table.atoms.columnOrder?.get(),
					e.table.atoms.grouping?.get(),
					e.table.options.columns,
					e.table.options.groupedColumnMode
				]
			}
		});
	},
	constructTableAPIs: (e) => {
		_6("coreColumnsFeature", e, {
			table_getDefaultColumnDef: {
				fn: () => {
					var t = e;
					return {
						header: (e) => {
							let t = e.header.column.columnDef;
							return t.accessorKey ? t.accessorKey : t.accessorFn ? t.id : null;
						},
						cell: (e) => e.renderValue()?.toString?.() ?? null,
						...Object.values(t._features).reduce((e, t) => Object.assign(e, t.getDefaultColumnDef?.()), {}),
						...t.options.defaultColumn
					};
				},
				memoDeps: () => [e.options.defaultColumn]
			},
			table_getAllColumns: {
				fn: () => {
					var t = e;
					return ib(t, t.options.columns);
				},
				memoDeps: () => [e.options.columns]
			},
			table_getAllFlatColumns: {
				fn: () => e.getAllColumns().flatMap((e) => e.getFlatColumns()),
				memoDeps: () => [e.options.columns]
			},
			table_getAllFlatColumnsById: {
				fn: () => function(e) {
					let t = n6(), n = e.getAllFlatColumns();
					for (let e = 0; e < n.length; e++) {
						let r = n[e];
						t[r.id] = r;
					}
					return t;
				}(e),
				memoDeps: () => [e.options.columns]
			},
			table_getAllLeafColumns: {
				fn: () => {
					var t = e;
					return C6(t, t.getAllColumns().flatMap((e) => e.getLeafColumns()));
				},
				memoDeps: () => [
					e.atoms.columnOrder?.get(),
					e.atoms.grouping?.get(),
					e.options.columns,
					e.options.groupedColumnMode
				]
			},
			table_getAllLeafColumnsById: {
				fn: () => function(e) {
					let t = n6(), n = e.getAllLeafColumns();
					for (let e = 0; e < n.length; e++) {
						let r = n[e];
						t[r.id] = r;
					}
					return t;
				}(e),
				memoDeps: () => [e.getAllLeafColumns()]
			},
			table_getColumn: { fn: (t) => ab(e, t) }
		});
	}
};
function sb(e, t, n) {
	let r = (
	// node_modules/@tanstack/table-core/dist/core/headers/constructHeader.js
	function(e) {
		if (!e._headerPrototype) {
			e._headerPrototype = { table: e };
			let t = Object.values(e._features);
			for (let n = 0; n < t.length; n++) t[n].assignHeaderPrototype?.(e._headerPrototype, e);
		}
		return e._headerPrototype;
	})(e), i = Object.create(r);
	i.colSpan = 0, i.column = t, i.depth = n.depth, i.headerGroup = null, i.id = n.id ?? t.id, i.index = n.index, i.isPlaceholder = !!n.isPlaceholder, i.placeholderId = n.placeholderId, i.rowSpan = 0, i.subHeaders = [];
	let a = e._headerInstanceInitFns;
	for (let e = 0; e < a.length; e++) a[e](i);
	return i;
}
// node_modules/@tanstack/table-core/dist/core/headers/buildHeaderGroups.js
function cb(e, t = 1) {
	let n = t;
	for (let r = 0; r < e.length; r++) {
		let i = e[r];
		S6(i) && i.columns.length && (n = Math.max(n, cb(i.columns, t + 1)));
	}
	return n;
}
function lb(e, t, n, r) {
	let i = e ?? "";
	return t && (i = i ? `${i}_${t}` : String(t)), n && (i = i ? `${i}_${n}` : n), r && (i = i ? `${i}_${r}` : r), i;
}
function ub(e, t) {
	let n = 0;
	for (let r = 0; r < e.length; r++) e[r].column === t && n++;
	return n;
}
function db(e, t, n, r, i, a) {
	let o = {
		depth: t,
		id: r ? `${r}_${t}` : String(t),
		headers: []
	}, s = [];
	for (let i = 0; i < e.length; i++) {
		if (!(i in e)) continue;
		let a = e[i], c = s[s.length - 1], l = a.column.depth === o.depth, u, d = !1;
		if (l && a.column.parent ? u = a.column.parent : (u = a.column, d = !0), c && c.column === u) c.subHeaders.push(a);
		else {
			let e = sb(n, u, {
				id: lb(r, t, u.id, a.id),
				isPlaceholder: d,
				placeholderId: d ? String(ub(s, u)) : void 0,
				depth: t,
				index: s.length
			});
			e.subHeaders.push(a), s.push(e);
		}
		o.headers.push(a), a.headerGroup = o;
	}
	for (let e = 0; e < a.length; e++) a[e](o);
	i.push(o), t > 0 && db(s, t - 1, n, r, i, a);
}
function fb(e) {
	for (let t = 0; t < e.length; t++) {
		let n = e[t];
		if (!S6(n.column)) continue;
		let r = 0;
		if (n.subHeaders.length) {
			fb(n.subHeaders);
			for (let e = 0; e < n.subHeaders.length; e++) {
				let t = n.subHeaders[e];
				S6(t.column) && (r += t.colSpan);
			}
		} else r = 1;
		if (n.colSpan = r, n.isPlaceholder && n.subHeaders.length === 1 && n.subHeaders[0].column === n.column) {
			let e = 1, t = n.subHeaders[0];
			for (; t;) t.rowSpan = 0, e++, t = t.subHeaders.length === 1 && t.subHeaders[0].column === n.column ? t.subHeaders[0] : void 0;
			n.rowSpan = e;
		} else n.rowSpan = 1;
	}
}
// node_modules/@tanstack/table-core/dist/core/headers/coreHeadersFeature.utils.js
function pb(e, t) {
	for (let n = 0; n < e.subHeaders.length; n++) pb(e.subHeaders[n], t);
	t.push(e);
}
function mb(e) {
	let t = [];
	return pb(e, t), t;
}
function hb(e) {
	return {
		column: e.column,
		header: e,
		table: e.column.table
	};
}
// node_modules/@tanstack/table-core/dist/core/headers/coreHeadersFeature.js
var gb = {
	assignHeaderPrototype: (e, t) => {
		y6("coreHeadersFeature", e, t, {
			header_getLeafHeaders: {
				fn: mb,
				memoDeps: (e) => [e.column.table.options.columns]
			},
			header_getContext: {
				fn: hb,
				memoDeps: (e) => [e.column.table.options.columns]
			}
		});
	},
	constructTableAPIs: (e) => {
		_6("coreHeadersFeature", e, {
			table_getHeaderGroups: {
				fn: () => {
					var t = e, n;
					return function(e, t, n, r) {
						let i = cb(e), a = [], o = n._headerGroupInstanceInitFns, s = Array(t.length);
						for (let e = 0; e < t.length; e++) e in t && (s[e] = sb(n, t[e], {
							depth: i,
							index: e
						}));
						return db(s, i - 1, n, r, a, o), a.reverse(), fb(a[0]?.headers ?? []), a;
					}(t.getAllColumns(), w6(t, (n = t).getVisibleLeafColumns?.() ?? n.getAllLeafColumns(), (e) => e.id), t);
				},
				memoDeps: () => [
					e.options.columns,
					e.atoms.columnOrder?.get(),
					e.atoms.grouping?.get(),
					e.atoms.columnPinning?.get(),
					e.atoms.columnVisibility?.get(),
					e.options.groupedColumnMode
				]
			},
			table_getFooterGroups: {
				fn: () => function(e) {
					return [...e.getHeaderGroups()].reverse();
				}(e),
				memoDeps: () => [e.getHeaderGroups()]
			},
			table_getFlatHeaders: {
				fn: () => function(e) {
					let t = e.getHeaderGroups(), n = [];
					for (let e = 0; e < t.length; e++) {
						let r = t[e].headers;
						for (let e = 0; e < r.length; e++) n.push(r[e]);
					}
					return n;
				}(e),
				memoDeps: () => [e.getHeaderGroups()]
			},
			table_getLeafHeaders: {
				fn: () => function(e) {
					let t = e.getHeaderGroups()[0]?.headers ?? [], n = [];
					for (let e = 0; e < t.length; e++) {
						let r = t[e].getLeafHeaders();
						for (let e = 0; e < r.length; e++) n.push(r[e]);
					}
					return n;
				}(e),
				memoDeps: () => [e.getHeaderGroups()]
			}
		});
	}
}, 
// node_modules/@tanstack/table-core/dist/core/rows/rowValue.js
_b = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.create(null));
function vb() {
	return Object.create(_b);
}
var yb = /* @__PURE__ */ Symbol();
function bb(e) {
	let { id: t, table: n } = e, r = n._coreGetValue;
	return (n) => {
		let { getValue: i } = n;
		if (i !== r) return i.call(n, t);
		let a = n._valuesCache;
		if (r6(a, t)) return a[t];
		if (e.accessorFn) return a[t] = e.accessorFn(n.original, n.index), a[t];
	};
}
var xb = (e, t, n, r, i, a, o) => {
	let s = new ((
	// node_modules/@tanstack/table-core/dist/core/rows/constructRow.js
	function(e) {
		if (!e._rowPrototype) {
			e._rowPrototype = { table: e };
			let t = Object.values(e._features);
			for (let n = 0; n < t.length; n++) t[n].assignRowPrototype?.(e._rowPrototype, e);
		}
		if (e._rowConstructor?.prototype !== e._rowPrototype) {
			let t = function(e, t, n, r, i, a) {
				this._displayIndexCache = -1, this._valuesCache = vb(), this.depth = r, this.id = e, this.index = n, this.original = t, this.parentId = a, this.subRows = i;
			};
			t.prototype = e._rowPrototype, e._rowConstructor = t;
		}
		return e._rowConstructor;
	})(e))(t, n, r, i, a ?? [], o), c = e._rowInstanceInitFns;
	for (let e = 0; e < c.length; e++) c[e](s);
	return s;
};
function Sb(e, t, n, r = 0, i) {
	let a = [], { options: o } = e;
	for (let s = 0; s < n.length; s++) {
		let c = n[s], l = xb(e, e.getRowId(c, s, i), c, s, r, void 0, i?.id);
		t.rowsById[l.id] = l, a.push(l), o.getSubRows && (t.flatRows.push(l), l.originalSubRows = o.getSubRows(c, s), l.originalSubRows?.length && (l.subRows = Sb(e, t, l.originalSubRows, r + 1, l)));
	}
	return a;
}
// node_modules/@tanstack/table-core/dist/core/row-models/coreRowModelsFeature.utils.js
function Cb(e, t, n, r) {
	let { _rowModels: i } = e;
	return i[t] ??= e.options.features[t]?.(e), e.options[n] || !i[t] ? e[r]() : i[t]();
}
function wb(e, t, n) {
	let r = (
	// node_modules/@tanstack/table-core/dist/core/cells/constructCell.js
	function(e) {
		if (!e._cellPrototype) {
			e._cellPrototype = { table: e };
			let t = Object.values(e._features);
			for (let n = 0; n < t.length; n++) t[n].assignCellPrototype?.(e._cellPrototype, e);
		}
		return e._cellPrototype;
	})(n), i = Object.create(r);
	i._memo_getContext = void 0, i.column = e, i.id = `${t.id}_${e.id}`, i.row = t;
	let a = n._cellInstanceInitFns;
	for (let e = 0; e < a.length; e++) a[e](i);
	return i;
}
// node_modules/@tanstack/table-core/dist/core/rows/coreRowsFeature.utils.js
function Tb(e) {
	let t = e.table.getRowsInDisplayOrder(), n = e._displayIndexCache;
	return t[n] === e ? n : -1;
}
function Eb(e, t) {
	let n = e._valuesCache;
	if (r6(n, t)) return n[t];
	let r = e.table.getColumn(t);
	if (r?.accessorFn) return n[t] = r.accessorFn(e.original, e.index), n[t];
}
function e8(e, t) {
	let n = e._uniqueValuesCache;
	if (r6(n, t)) return n[t];
	let r = e.table.getColumn(t);
	if (r?.accessorFn) return n[t] = r.columnDef.getUniqueValues ? r.columnDef.getUniqueValues(e.original, e.index) : [e.getValue(t)], n[t];
}
function t8(e, t) {
	return e.getValue(t) ?? e.table.options.renderFallbackValue;
}
function n8(e) {
	return function(e, t) {
		let n = [], r = (e) => {
			e.forEach((e) => {
				n.push(e);
				let i = t(e);
				i.length && r(i);
			});
		};
		return r(e), n;
	}(e.subRows, (e) => e.subRows);
}
function r8(e) {
	if (e.parentId) return e.table.getCoreRowModel().rowsById[e.parentId] ?? e.table.getRow(e.parentId, !0);
}
function i8(e) {
	let t = [], n = e;
	for (;;) {
		let e = n.getParentRow();
		if (!e) break;
		t.push(e), n = e;
	}
	return t.reverse();
}
function a8(e) {
	let t = e.table.getAllLeafColumns(), n = e._cellsCache;
	n ||= e._cellsCache = /* @__PURE__ */ new WeakMap();
	let r = Array(t.length);
	for (let i = 0; i < t.length; i++) {
		let a = t[i], o = n.get(a);
		o || (o = wb(a, e, e.table), n.set(a, o)), r[i] = o;
	}
	return r;
}
function o8(e) {
	let t = n6(), n = e.getAllCells();
	for (let e = 0; e < n.length; e++) {
		let r = n[e];
		t[r.column.id] = r;
	}
	return t;
}
// node_modules/@tanstack/table-core/dist/core/table/coreTablesFeature.utils.js
function s8(e, t, n = (e, t) => e === t) {
	let r = t === void 0 ? e.options.state : t;
	e._reactivity.batch(() => {
		if (r) for (let t in r) {
			let i = e.baseAtoms[t];
			if (!i) continue;
			let a = r[t], o = a === void 0 ? e.initialState[t] : a;
			n(e._reactivity.untrack(() => i.get()), o) || i.set(() => o);
		}
	});
}
function c8(e, t, n = (e, t) => e === t) {
	e._reactivity.batch(() => {
		s8(e, t, n), e._reactivity.commit?.();
	});
}
function l8(e, t, n) {
	let r = function(e, t) {
		let { features: n, atoms: r, initialState: i } = e.options;
		if (!e.options.mergeOptions) return {
			...e.options,
			...t,
			features: n,
			atoms: r,
			initialState: i
		};
		let a = e.options.mergeOptions(e.options, t), o = { ...Object.getOwnPropertyDescriptors(a) };
		return Object.defineProperties(Object.create(Object.getPrototypeOf(a)), {
			...o,
			features: {
				value: n,
				enumerable: !0,
				configurable: !0,
				writable: !0
			},
			atoms: {
				value: r,
				enumerable: !0,
				configurable: !0,
				writable: !0
			},
			initialState: {
				value: i,
				enumerable: !0,
				configurable: !0,
				writable: !0
			}
		});
	}(e, e6(t, e.options));
	e.optionsStore ? e.optionsStore.set(() => r) : e.options = r, n?.syncExternalState !== !1 && c8(e, r.state ?? null);
}
// node_modules/@tanstack/table-core/dist/core/coreFeatures.js
var u8 = {
	coreCellsFeature: x6,
	coreColumnsFeature: ob,
	coreHeadersFeature: gb,
	coreRowModelsFeature: { constructTableAPIs: (e) => {
		_6("coreRowModelsFeature", e, {
			table_getCoreRowModel: { fn: () => {
				var t = e;
				return t._rowModels.coreRowModel || (t._rowModels.coreRowModel = t.options.features.coreRowModel?.(t) ?? ((e) => h6({
					feature: "coreRowModelsFeature",
					table: e,
					fnName: "table.getCoreRowModel",
					memoDeps: () => [e.options.data],
					fn: () => function(e, t) {
						let n = {
							rows: [],
							flatRows: [],
							rowsById: n6()
						};
						return n.rows = Sb(e, n, t), n.flatRows.length || (n.flatRows = n.rows.slice()), n;
					}(e, e.options.data),
					onAfterUpdate: m6(() => {
						(function(e) {
							e.autoResetExpanded?.();
						})(e), eb(e), function(e) {
							e.autoResetSorting?.();
						}(e), function(e) {
							e.autoResetCellSelection?.();
						}(e);
					})
				}))(t)), t._rowModels.coreRowModel();
			} },
			table_getPreFilteredRowModel: { fn: () => e.getCoreRowModel() },
			table_getFilteredRowModel: { fn: () => function(e) {
				return Cb(e, "filteredRowModel", "manualFiltering", "getPreFilteredRowModel");
			}(e) },
			table_getPreGroupedRowModel: { fn: () => e.getFilteredRowModel() },
			table_getGroupedRowModel: { fn: () => function(e) {
				return Cb(e, "groupedRowModel", "manualGrouping", "getPreGroupedRowModel");
			}(e) },
			table_getPreSortedRowModel: { fn: () => e.getGroupedRowModel() },
			table_getSortedRowModel: { fn: () => function(e) {
				return Cb(e, "sortedRowModel", "manualSorting", "getPreSortedRowModel");
			}(e) },
			table_getPreExpandedRowModel: { fn: () => e.getSortedRowModel() },
			table_getExpandedRowModel: { fn: () => function(e) {
				return Cb(e, "expandedRowModel", "manualExpanding", "getPreExpandedRowModel");
			}(e) },
			table_getPrePaginatedRowModel: { fn: () => e.getExpandedRowModel() },
			table_getPaginatedRowModel: { fn: () => function(e) {
				return Cb(e, "paginatedRowModel", "manualPagination", "getPrePaginatedRowModel");
			}(e) },
			table_getRowModel: { fn: () => e.getPaginatedRowModel() }
		});
	} },
	coreRowsFeature: {
		assignRowPrototype: (e, t) => {
			(function(e, t, n) {
				Object.defineProperty(e, t, {
					configurable: !0,
					get() {
						let e = this._valuesCache;
						return e && (e[n] ??= vb()), e?.[n];
					},
					set(e) {
						this._valuesCache[n] = e;
					}
				});
			})(e, "_uniqueValuesCache", yb), y6("coreRowsFeature", e, t, {
				row_getDisplayIndex: { fn: Tb },
				row_getAllCellsByColumnId: {
					fn: o8,
					memoDeps: (e) => [e.getAllCells()]
				},
				row_getAllCells: {
					fn: a8,
					memoDeps: (e) => [e.table.getAllLeafColumns()]
				},
				row_getLeafRows: {
					fn: n8,
					memoDeps: (e) => [e.subRows]
				},
				row_getParentRow: { fn: r8 },
				row_getParentRows: { fn: i8 },
				row_getUniqueValues: { fn: e8 },
				row_getValue: { fn: Eb },
				row_renderValue: { fn: t8 }
			}), t._coreGetValue = e.getValue, t._coreGetUniqueValues = e.getUniqueValues;
		},
		constructTableAPIs: (e) => {
			_6("coreRowsFeature", e, {
				table_getRowsInDisplayOrder: {
					fn: () => function(e) {
						let t = e.getPrePaginatedRowModel(), n = e.options.paginateExpandedRows === !1 ? E6(e, t).rows : t.rows;
						for (let e = 0; e < n.length; e++) n[e]._displayIndexCache = e;
						return n;
					}(e),
					memoDeps: () => [
						e.getPrePaginatedRowModel().rows,
						e.options.paginateExpandedRows,
						e.options.paginateExpandedRows === !1 ? e.atoms.expanded?.get() : void 0
					]
				},
				table_getRowId: { fn: (t, n, r) => function(e, t, n, r) {
					return t.options.getRowId?.(e, n, r) ?? (r ? `${r.id}.${n}` : String(n));
				}(t, e, n, r) },
				table_getRow: { fn: (t, n) => function(e, t, n) {
					let r = (n ? e.getPrePaginatedRowModel() : e.getRowModel()).rowsById[t];
					if (!r && !(r = e.getCoreRowModel().rowsById[t])) throw Error();
					return r;
				}(e, t, n) },
				table_getMaxSubRowDepth: {
					fn: () => function(e) {
						let t = e.getCoreRowModel().flatRows, n = 0;
						for (let e = 0; e < t.length; e++) n = Math.max(n, t[e].depth);
						return n;
					}(e),
					memoDeps: () => [e.getCoreRowModel()]
				}
			}), e._coreGetRow = e.getRow;
		}
	},
	coreTablesFeature: { constructTableAPIs: (e) => {
		_6("coreTablesFeature", e, {
			table_reset: { fn: () => function(e) {
				let t = t6(e.initialState);
				e._reactivity.batch(() => {
					let n = Object.keys(t);
					for (let r = 0; r < n.length; r++) {
						let i = n[r];
						e.baseAtoms[i].set(t[i]);
					}
				});
				let n = Object.values(e._features);
				for (let t = 0; t < n.length; t++) n[t].resetTableInstanceData?.(e);
			}(e) },
			table_setOptions: { fn: (t) => l8(e, t) }
		});
	} }
}, 
// node_modules/@tanstack/table-core/dist/core/table/constructTable.js
d8 = {
	configurable: !0,
	enumerable: !0,
	get() {
		return this._getOptionsStore().get();
	},
	set(e) {
		this._getOptionsStore().set(() => e);
	}
};
function f8(e, t = {}) {
	return Object.values(e).forEach((e) => {
		t = e.getInitialState?.(t) ?? t;
	}), t6(t);
}
function p8(e, t) {
	let n = e?.id ?? "", r = t._rowModels.facetedRowModels ??= n6();
	return (r[n] ??= t.options.features.facetedRowModel?.(t, n) ?? (() => t.getPreFilteredRowModel()))();
}
function m8() {
	let e = /* @__PURE__ */ new Map();
	return () => e;
}
function h8(e) {
	return (e._rowModels.globalFacetedRowModel ??= e.options.features.facetedRowModel?.(e, "__global__") ?? (() => e.getPreFilteredRowModel()))();
}
// node_modules/@tanstack/table-core/dist/features/column-faceting/columnFacetingFeature.js
var g8 = {
	assignColumnPrototype: (e, t) => {
		y6("columnFacetingFeature", e, t, {
			column_getFacetedRowModel: { fn: (e) => p8(e, e.table) },
			column_getFacetedMinMaxValues: { fn: (e) => (
			// node_modules/@tanstack/table-core/dist/features/column-faceting/columnFacetingFeature.utils.js
			function(e, t) {
				let n = t._rowModels.facetedMinMaxValues ??= n6();
				return (n[e.id] ??= t.options.features.facetedMinMaxValues?.(t, e.id) ?? (() => void 0))();
			})(e, e.table) },
			column_getFacetedUniqueValues: { fn: (e) => function(e, t) {
				let n = t._rowModels.facetedUniqueValues ??= n6();
				return (n[e.id] ??= t.options.features.facetedUniqueValues?.(t, e.id) ?? m8())();
			}(e, e.table) }
		});
	},
	constructTableAPIs: (e) => {
		_6("columnFacetingFeature", e, {
			table_getGlobalFacetedRowModel: { fn: () => h8(e) },
			table_getGlobalFacetedMinMaxValues: { fn: () => {
				var t = e;
				return (t._rowModels.globalFacetedMinMaxValues ??= t.options.features.facetedMinMaxValues?.(t, "__global__") ?? (() => void 0))();
			} },
			table_getGlobalFacetedUniqueValues: { fn: () => {
				var t = e;
				return (t._rowModels.globalFacetedUniqueValues ??= t.options.features.facetedUniqueValues?.(t, "__global__") ?? m8())();
			} }
		});
	}
};
function _8(e) {
	let t = e.table._rowModelFns.filterFns, n = e.table.getCoreRowModel().flatRows, r, i;
	for (let t = 0; t < n.length; t++) {
		let i = n[t].getValue(e.id);
		if (i != null) {
			r = i;
			break;
		}
	}
	return i = typeof r == "string" ? "includesString" : typeof r == "number" ? "inNumberRange" : typeof r == "boolean" ? "equals" : Array.isArray(r) ? "arrIncludes" : Object.prototype.toString.call(r) === "[object Date]" ? "inDateRange" : typeof r == "object" && r ? "equals" : "weakEquals", t?.[i];
}
function v8(e) {
	let t = e.table._rowModelFns.filterFns;
	return (d6(e.columnDef.filterFn) ? e.columnDef.filterFn : e.columnDef.filterFn === "auto" ? _8(e) : t?.[e.columnDef.filterFn]) ?? void 0;
}
function y8(e) {
	return (e.columnDef.enableColumnFilter ?? !0) && (e.table.options.enableColumnFilters ?? !0) && (e.table.options.enableFilters ?? !0) && !!e.accessorFn;
}
function b8(e) {
	return S8(e) > -1;
}
function x8(e) {
	return e.table.atoms.columnFilters?.get()?.find((t) => t.id === e.id)?.value;
}
function S8(e) {
	return e.table.atoms.columnFilters?.get()?.findIndex((t) => t.id === e.id) ?? -1;
}
function C8(e, t) {
	w8(e.table, (n) => {
		let r = v8(e), i = n.find((t) => t.id === e.id), a = e6(t, i ? i.value : void 0);
		if (T8(r, a, e)) return n.filter((t) => t.id !== e.id);
		let o = {
			id: e.id,
			value: a
		};
		return i ? n.map((t) => t.id === e.id ? o : t) : n.length ? [...n, o] : [o];
	});
}
function w8(e, t) {
	let n = e.getAllLeafColumnsById();
	u6(e, "columnFilters", (e) => e6(t, e).filter((e) => {
		let t = n[e.id];
		return !(t && T8(v8(t), e.value, t));
	}));
}
function T8(e, t, n) {
	return t === void 0 ? !0 : e?.autoRemove ? !!e.autoRemove(t, n) : typeof t == "string" && !t;
}
// node_modules/@tanstack/table-core/dist/features/column-filtering/rowFilterResults.js
var E8;
function ex(e) {
	if (e) e.parent = E8, E8 = e;
	else if (E8) {
		let e = E8.parent;
		E8.parent = void 0, E8 = e;
	}
}
function tx(e) {
	for (let t = E8; t; t = t.parent) if (t.row === e) return t;
}
function nx(e) {
	e && (e.dirty = !0);
	for (let e = E8; e; e = e.parent) e.token.dirty = !0;
}
function rx(e, t, n, r) {
	let i = {
		flags: t,
		meta: n,
		state: r
	}, a = tx(e);
	return a && (a.rowMaps = i), e._filterResults = i;
}
function ix(e) {
	let t = tx(e), n = t ? t.rowMaps ?? t : e._filterResults;
	return n && n.bits === void 0 ? n : rx(e, 0, 0, n);
}
function ax(e) {
	Object.defineProperties(e, {
		_hasFilterAccessors: { value: !0 },
		columnFilters: {
			configurable: !0,
			enumerable: !0,
			get() {
				let e = ix(this);
				return e.flags === 0 ? e.flags = function(e) {
					let t = n6(), { state: n } = e;
					if (n) {
						let { bits: e, ids: r } = n;
						for (let n = 0; e >> n > 1; n++) t[r[n]] = (e >> n & 1) == 1;
					}
					return nx(n?.token), t;
				}(e) : e.flags;
			},
			set(e) {
				let t = tx(this);
				t && (t.replaced ??= this.columnFilters);
				let n = ix(this);
				nx(n.state?.token), rx(this, e, this.columnFiltersMeta, n.state);
			}
		},
		columnFiltersMeta: {
			configurable: !0,
			enumerable: !0,
			get() {
				var e, t;
				let n = ix(this);
				return n.meta === 0 ? n.meta = (e = n, t = n6(), e.mId !== void 0 && (t[e.mId] = e.mVal, e.mId = e.mVal = void 0), t) : n.meta;
			},
			set(e) {
				rx(this, this.columnFilters, e, ix(this).state);
			}
		}
	});
}
function ox(e, t) {
	t._hasFilterAccessors ? e._filterResults = ix(t) : (e.columnFilters = t.columnFilters, e.columnFiltersMeta = t.columnFiltersMeta);
}
function sx(e, t) {
	let n = 0;
	for (let r = 0; r < t.length; r++) {
		let i = e.lastIndexOf(t[r]);
		i >= 0 && (n |= 1 << i);
	}
	return n;
}
function cx(e, t) {
	if (!e) return !0;
	for (let n = 0; n < t.length; n++) if (e[t[n]] === !1) return !1;
	return !0;
}
// node_modules/@tanstack/table-core/dist/features/column-filtering/columnFilteringFeature.js
var lx = {
	getInitialState: (e) => ({
		columnFilters: [],
		...e
	}),
	getDefaultColumnDef: () => ({ filterFn: "auto" }),
	getDefaultTableOptions: (e) => ({
		onColumnFiltersChange: i6("columnFilters", e),
		filterFromLeafRows: !1,
		maxLeafRowFilterDepth: 100
	}),
	assignColumnPrototype: (e, t) => {
		y6("columnFilteringFeature", e, t, {
			column_getAutoFilterFn: { fn: _8 },
			column_getFilterFn: { fn: v8 },
			column_getCanFilter: { fn: y8 },
			column_getIsFiltered: { fn: b8 },
			column_getFilterValue: { fn: x8 },
			column_getFilterIndex: { fn: S8 },
			column_setFilterValue: { fn: C8 }
		});
	},
	assignRowPrototype: ax,
	initRowInstanceData: function(e) {
		e._filterResults = void 0;
	},
	constructTableAPIs: (e) => {
		_6("columnFilteringFeature", e, {
			table_setColumnFilters: { fn: (t) => w8(e, t) },
			table_resetColumnFilters: { fn: (t) => function(e, t) {
				w8(e, t ? [] : t6(e.initialState.columnFilters ?? []));
			}(e, t) }
		});
	}
};
function ux(e, t) {
	fx(e) && gx(e.table, (n) => {
		let r = Object.assign(n6(), n), i = t ?? !b6(e, "getIsVisible", dx), a = e.getLeafColumns();
		for (let e = 0; e < a.length; e++) {
			let t = a[e];
			fx(t) && (r[t.id] = i);
		}
		return r;
	});
}
function dx(e) {
	let t = e.table.atoms.columnVisibility?.get();
	if (!t) return !0;
	let n = e.columns;
	return n.length ? n.some((e) => b6(e, "getIsVisible", dx)) : (r6(t, e.id) ? t[e.id] : void 0) ?? !0;
}
function fx(e) {
	return (e.columnDef.enableHiding ?? !0) && (e.table.options.enableHiding ?? !0);
}
function px(e) {
	return (t) => {
		ux(e, t.target.checked);
	};
}
function mx(e) {
	let t = e.getAllCells(), n = [];
	for (let e = 0; e < t.length; e++) {
		let r = t[e];
		b6(r.column, "getIsVisible", dx) && n.push(r);
	}
	return w6(e.table, n, (e) => e.column.id, () => b6(e, "getVisibleCellsByColumnId", hx));
}
function hx(e) {
	let t = n6(), n = e.getAllCells();
	for (let e = 0; e < n.length; e++) {
		let r = n[e];
		b6(r.column, "getIsVisible", dx) && (t[r.column.id] = r);
	}
	return t;
}
function gx(e, t) {
	u6(e, "columnVisibility", t);
}
function _x(e, t) {
	t ??= !vx(e);
	let n = n6(), r = e.getAllLeafColumns();
	for (let e = 0; e < r.length; e++) {
		let i = r[e];
		n[i.id] = t || !fx(i);
	}
	gx(e, n);
}
function vx(e) {
	return !e.getAllLeafColumns().some((e) => !b6(e, "getIsVisible", dx));
}
// node_modules/@tanstack/table-core/dist/features/column-visibility/columnVisibilityFeature.js
var yx = {
	getInitialState: (e) => ({
		columnVisibility: n6(),
		...e
	}),
	getDefaultTableOptions: (e) => ({ onColumnVisibilityChange: i6("columnVisibility", e) }),
	assignColumnPrototype: (e, t) => {
		y6("columnVisibilityFeature", e, t, {
			column_getIsVisible: {
				fn: dx,
				memoDeps: (e) => [
					t.options.columns,
					t.atoms.columnVisibility?.get(),
					e.columns
				]
			},
			column_getCanHide: { fn: fx },
			column_getToggleVisibilityHandler: { fn: px },
			column_toggleVisibility: { fn: ux }
		});
	},
	assignRowPrototype: (e, t) => {
		y6("columnVisibilityFeature", e, t, {
			row_getVisibleCells: {
				fn: mx,
				memoDeps: (e) => [
					e.getAllCells(),
					t.atoms.columnPinning?.get(),
					t.atoms.columnVisibility?.get()
				]
			},
			row_getVisibleCellsByColumnId: {
				fn: hx,
				memoDeps: (e) => [e.getAllCells(), t.atoms.columnVisibility?.get()]
			}
		});
	},
	constructTableAPIs: (e) => {
		_6("columnVisibilityFeature", e, {
			table_getVisibleFlatColumns: {
				fn: () => e.getAllFlatColumns().filter((e) => b6(e, "getIsVisible", dx)),
				memoDeps: () => [
					e.atoms.columnVisibility?.get(),
					e.atoms.columnOrder?.get(),
					e.atoms.grouping?.get(),
					e.options.columns,
					e.options.groupedColumnMode
				]
			},
			table_getVisibleLeafColumns: {
				fn: () => e.getAllLeafColumns().filter((e) => b6(e, "getIsVisible", dx)),
				memoDeps: () => [
					e.atoms.columnVisibility?.get(),
					e.atoms.columnOrder?.get(),
					e.atoms.grouping?.get(),
					e.options.columns,
					e.options.groupedColumnMode
				]
			},
			table_setColumnVisibility: { fn: (t) => gx(e, t) },
			table_resetColumnVisibility: { fn: (t) => function(e, t) {
				gx(e, t ? n6() : Object.assign(n6(), t6(e.initialState.columnVisibility ?? {})));
			}(e, t) },
			table_toggleAllColumnsVisible: { fn: (t) => _x(e, t) },
			table_getIsAllColumnsVisible: { fn: () => vx(e) },
			table_getIsSomeColumnsVisible: { fn: () => e.getAllLeafColumns().some((e) => b6(e, "getIsVisible", dx)) },
			table_getToggleAllColumnsVisibilityHandler: { fn: () => function(e) {
				return (t) => {
					_x(e, t.target.checked);
				};
			}(e) }
		});
	}
}, 
// node_modules/@tanstack/table-core/dist/features/column-filtering/builtInFilterFns.js
bx = /* @__PURE__ */ new WeakMap();
// node_modules/@tanstack/table-core/dist/features/column-filtering/filterFns.js
/* @__NO_SIDE_EFFECTS__ */
function xx(e, t) {
	let n = Object.assign((e, t, r, i) => {
		let a = e.getValue(t), o = n.resolveDataValue ? n.resolveDataValue(a) : a;
		return n.filter(o, r, e, t, i);
	}, e);
	return bx.set(n, [t, e]), n;
}
var Sx = (e) => e == null || e === "", Cx = (e) => Sx(e) || e === !1, wx = (e) => Sx(e) || Array.isArray(e) && Sx(e[0]) && Sx(e[1]), Tx = (e) => Sx(e) || !e?.length, Ex = (e) => String(e), e5 = (e) => e == null ? void 0 : String(e), t5 = (e) => String(e).toLowerCase(), n5 = (e) => e == null ? void 0 : String(e).toLowerCase(), r5 = /* @__PURE__ */ xx({
	filter: (e, t) => e === t,
	autoRemove: Sx
}), i5 = /* @__PURE__ */ xx({
	filter: (e, t) => e == t,
	autoRemove: Sx
}), a5 = /* @__PURE__ */ xx({
	filter: (e, t) => !!e?.includes(t),
	autoRemove: Sx,
	resolveFilterValue: Ex,
	resolveDataValue: e5
}), o5 = /* @__PURE__ */ xx({
	filter: (e, t) => !!e?.includes(t),
	autoRemove: Sx,
	resolveFilterValue: t5,
	resolveDataValue: n5
}, 4), s5 = {
	arrIncludes: /* @__PURE__ */ xx({
		filter: (e, t) => {
			if (typeof e != "string" && !Array.isArray(e)) return !1;
			for (let n = 0; n < t.length; n++) if (e.includes(t[n])) return !0;
			return !1;
		},
		autoRemove: Tx
	}),
	arrIncludesAll: /* @__PURE__ */ xx({
		filter: (e, t) => {
			if (!Array.isArray(e)) return !1;
			for (let n = 0; n < t.length; n++) if (!e.includes(t[n])) return !1;
			return !0;
		},
		autoRemove: Tx
	}),
	arrHas: /* @__PURE__ */ xx({
		filter: (e, t) => {
			for (let n = 0; n < t.length; n++) if (e === t[n]) return !0;
			return !1;
		},
		autoRemove: Tx
	}, 2),
	arrIncludesSome: /* @__PURE__ */ xx({
		filter: (e, t) => {
			if (!Array.isArray(e)) return !1;
			for (let n = 0; n < t.length; n++) if (e.includes(t[n])) return !0;
			return !1;
		},
		autoRemove: Tx
	}),
	between: /* @__PURE__ */ xx({
		filter: (e, t) => _5(e, t, !1),
		resolveFilterValue: (e) => l5(e, "between"),
		autoRemove: wx
	}),
	betweenInclusive: /* @__PURE__ */ xx({
		filter: (e, t) => _5(e, t, !0),
		resolveFilterValue: (e) => l5(e, "betweenInclusive"),
		autoRemove: wx
	}),
	empty: /* @__PURE__ */ xx({
		filter: d5,
		autoRemove: Cx
	}),
	endsWith: /* @__PURE__ */ xx({
		filter: (e, t) => !!e?.endsWith(t),
		autoRemove: Sx,
		resolveFilterValue: t5,
		resolveDataValue: n5
	}, 6),
	equals: r5,
	equalsString: /* @__PURE__ */ xx({
		filter: (e, t) => e === t,
		autoRemove: Sx,
		resolveFilterValue: t5,
		resolveDataValue: n5
	}, 7),
	equalsStringSensitive: /* @__PURE__ */ xx({
		filter: (e, t) => e === t,
		autoRemove: Sx,
		resolveFilterValue: Ex,
		resolveDataValue: e5
	}),
	inDateRange: /* @__PURE__ */ xx({
		filter: f5,
		resolveFilterValue: (e) => {
			let [t, n] = l5(e, "inDateRange");
			return u5(p5(t), p5(n));
		},
		resolveDataValue: p5,
		autoRemove: wx
	}),
	inNumberRange: /* @__PURE__ */ xx({
		filter: (e, t) => typeof e == "number" && f5(e, t),
		resolveFilterValue: (e) => {
			let [t, n] = l5(e, "inNumberRange");
			return u5(c5(t), c5(n));
		},
		autoRemove: wx
	}),
	includesString: o5,
	includesStringSensitive: a5,
	notEmpty: /* @__PURE__ */ xx({
		filter: (e) => !d5(e),
		autoRemove: Cx
	}),
	startsWith: /* @__PURE__ */ xx({
		filter: (e, t) => !!e?.startsWith(t),
		autoRemove: Sx,
		resolveFilterValue: t5,
		resolveDataValue: n5
	}, 5),
	weakEquals: i5
};
function c5(e) {
	return typeof e == "number" ? e : parseFloat(e);
}
function l5(e, t) {
	return Array.isArray(e) ? e : [void 0, void 0];
}
function u5(e, t) {
	let n = Number.isNaN(e) ? -1e400 : e, r = Number.isNaN(t) ? 1e400 : t;
	return n > r ? [r, n] : [n, r];
}
function d5(e) {
	return e == null || typeof e != "number" && String(e).trim() === "";
}
function f5(e, t) {
	return e >= t[0] && e <= t[1];
}
function p5(e) {
	return e instanceof Date ? e.getTime() : typeof e == "number" ? e : e == null || e === "" ? NaN : typeof e == "string" ? Date.parse(e) : new Date(e).getTime();
}
function m5(e, t, n) {
	let r = e == null ? 0 : Number(e), i = Number(t);
	if (!Number.isNaN(i) && !Number.isNaN(r)) return r > i || n && r === i && !d5(e);
	let a = String(e ?? "").toLowerCase().trim(), o = String(t).toLowerCase().trim();
	return n ? a >= o : a > o;
}
function h5(e, t) {
	return m5(e, t, !1);
}
function g5(e, t) {
	return e === t || m5(e, t, !0);
}
function _5(e, t, n) {
	let r = t[0], i = r !== "" && r !== void 0;
	if (i && !(n ? g5(e, r) : h5(e, r))) return !1;
	let a = t[1];
	if (a === "" || a === void 0) return !0;
	if (i) {
		let e = Number(r), t = Number(a);
		if (!Number.isNaN(e) && !Number.isNaN(t) && e > t) return !0;
	}
	return n ? !h5(e, a) : !g5(e, a);
}
// node_modules/@tanstack/table-core/dist/features/global-filtering/globalFilteringFeature.utils.js
function v5(e) {
	return (e.columnDef.enableGlobalFilter ?? !0) && (e.table.options.enableGlobalFilter ?? !0) && (e.table.options.enableFilters ?? !0) && (e.table.options.getColumnCanGlobalFilter?.(e) ?? !0) && !!e.accessorFn;
}
function y5() {
	return o5;
}
function b5(e, t) {
	e.options.onGlobalFilterChange?.(t);
}
// node_modules/@tanstack/table-core/dist/features/global-filtering/globalFilteringFeature.js
var x5 = {
	getInitialState: (e) => ({
		globalFilter: void 0,
		...e
	}),
	getDefaultTableOptions: (e) => ({
		onGlobalFilterChange: i6("globalFilter", e),
		globalFilterFn: "auto",
		getColumnCanGlobalFilter: (t) => {
			if ("enableGlobalFilter" in t.columnDef && t.columnDef.enableGlobalFilter === !0) return !0;
			let n = e.getCoreRowModel().flatRows.find((e) => e.getAllCellsByColumnId()[t.id]?.getValue() != null)?.getAllCellsByColumnId()[t.id]?.getValue();
			return typeof n == "string" || typeof n == "number";
		}
	}),
	assignColumnPrototype: (e, t) => {
		y6("globalFilteringFeature", e, t, { column_getCanGlobalFilter: { fn: v5 } });
	},
	constructTableAPIs: (e) => {
		_6("globalFilteringFeature", e, {
			table_getGlobalAutoFilterFn: { fn: () => y5() },
			table_getGlobalFilterFn: { fn: () => function(e) {
				let { globalFilterFn: t } = e.options, n = e._rowModelFns.filterFns;
				return d6(t) ? t : t === "auto" ? y5() : n?.[t];
			}(e) },
			table_setGlobalFilter: { fn: (t) => b5(e, t) },
			table_resetGlobalFilter: { fn: (t) => function(e, t) {
				b5(e, t ? void 0 : t6(e.initialState.globalFilter));
			}(e, t) }
		});
	}
}, 
// node_modules/@tanstack/table-core/dist/features/row-pagination/rowPaginationFeature.utils.js
S5 = 0, C5 = 10;
function w5() {
	return {
		pageIndex: S5,
		pageSize: C5
	};
}
function T5(e, t) {
	u6(e, "pagination", t);
}
function E5(e, t) {
	T5(e, (n) => {
		let r = e6(t, n.pageIndex), i = e.options.pageCount === void 0 || e.options.pageCount === -1 ? 2 ** 53 - 1 : e.options.pageCount - 1;
		return r = Math.max(0, Math.min(r, i)), {
			...n,
			pageIndex: r
		};
	});
}
function e7(e, t) {
	E5(e, t ? S5 : e.initialState.pagination?.pageIndex ?? S5);
}
function t7(e, t) {
	T5(e, (e) => {
		let n = Math.max(1, e6(t, e.pageSize)), r = e.pageSize === 1e400 ? 0 : e.pageSize * e.pageIndex, i = n === 1e400 ? 0 : Math.floor(r / n);
		return {
			...e,
			pageIndex: i,
			pageSize: n
		};
	});
}
function n7(e) {
	let t = e.options.pageCount;
	if (t != null) return t;
	let n = r7(e), r = e.atoms.pagination?.get()?.pageSize ?? C5;
	return r === 1e400 && Number.isFinite(n) && n > 0 ? 1 : Math.ceil(n / r);
}
function r7(e) {
	return e.options.rowCount ?? e.getPrePaginatedRowModel().rows.length;
}
// node_modules/@tanstack/table-core/dist/features/row-pagination/rowPaginationFeature.js
var i7 = {
	getInitialState: (e) => ({
		...e,
		pagination: {
			...w5(),
			...e.pagination
		}
	}),
	getDefaultTableOptions: (e) => ({ onPaginationChange: i6("pagination", e) }),
	constructTableAPIs: (e) => {
		_6("rowPaginationFeature", e, {
			table_autoResetPageIndex: { fn: () => function(e) {
				if (e.options.autoResetAll ?? e.options.autoResetPageIndex ?? !e.options.manualPagination) {
					if ((e.atoms.pagination?.get()?.pageIndex ?? S5) === S5) return;
					e7(e, !0);
				}
			}(e) },
			table_setPagination: { fn: (t) => T5(e, t) },
			table_resetPagination: { fn: (t) => function(e, t) {
				T5(e, t ? w5() : t6(e.initialState.pagination ?? w5()));
			}(e, t) },
			table_setPageIndex: { fn: (t) => E5(e, t) },
			table_resetPageIndex: { fn: (t) => e7(e, t) },
			table_setPageSize: { fn: (t) => t7(e, t) },
			table_getPageCount: { fn: () => n7(e) },
			table_resetPageSize: { fn: (t) => function(e, t) {
				t7(e, t ? C5 : e.initialState.pagination?.pageSize ?? C5);
			}(e, t) },
			table_getPageOptions: { fn: () => function(e) {
				let t = n7(e), n = [];
				return t && t > 0 && (n = [...Array(t)].fill(null).map((e, t) => t)), n;
			}(e) },
			table_getCanPreviousPage: { fn: () => function(e) {
				return (e.atoms.pagination?.get()?.pageIndex ?? 0) > 0;
			}(e) },
			table_getCanNextPage: { fn: () => function(e) {
				let t = e.atoms.pagination?.get()?.pageIndex ?? S5, n = n7(e);
				return n === -1 || n !== 0 && t < n - 1;
			}(e) },
			table_getCanLastPage: { fn: () => function(e) {
				let t = e.atoms.pagination?.get()?.pageIndex ?? S5, n = n7(e);
				return Number.isFinite(n) && n > 0 && t < n - 1;
			}(e) },
			table_previousPage: { fn: () => function(e) {
				return E5(e, (e) => e - 1);
			}(e) },
			table_nextPage: { fn: () => function(e) {
				return E5(e, (e) => e + 1);
			}(e) },
			table_firstPage: { fn: () => function(e) {
				return E5(e, 0);
			}(e) },
			table_lastPage: { fn: () => function(e) {
				let t = n7(e);
				if (!(!Number.isFinite(t) || t <= 0)) return E5(e, t - 1);
			}(e) },
			table_getRowCount: { fn: () => r7(e) }
		});
	}
}, 
// node_modules/@tanstack/table-core/dist/features/row-selection/rowSelectionChecks.js
a7 = /* @__PURE__ */ new WeakMap();
function o7(e, t, n) {
	let r = a7.get(e);
	if (typeof r == "string" && Object.prototype.propertyIsEnumerable.call(t, r)) return !0;
	let i = n ? n() : Object.keys(t);
	return a7.set(e, i[Math.floor(i.length / 2)] ?? t), i.length > 0;
}
function s7(e, t) {
	return !t || a7.get(e) === t && !Object.getOwnPropertyNames(t).length;
}
function c7(e, t) {
	return typeof t.enableRowSelection == "function" ? t.enableRowSelection(e) : t.enableRowSelection ?? !0;
}
function l7(e, t, n) {
	return (n || r6(t, e.id)) && !!t[e.id];
}
function u7(e, t) {
	let { subRows: n, table: r } = e, { options: i } = r, a = r.atoms.rowSelection?.get() ?? {}, o = Object.getPrototypeOf(a) === null, s = !1, c = !0;
	for (let e = 0; e < n.length; e++) {
		let l = n[e];
		if (c7(l, l.table === r ? i : l.table.options) && (l7(l, a, o) ? s = !0 : c = !1), l.subRows.length) {
			let e = t && l.table === r ? t(l) : u7(l);
			e && (s = !0), e !== "all" && (c = !1);
		}
		if (s && !c) return "some";
	}
	return s && c ? "all" : !1;
}
var d7 = /* @__PURE__ */ new WeakMap();
function f7(e, t = !1) {
	let { subRows: n, table: r } = e;
	if (!n.length) return !1;
	let i = r.atoms.rowSelection.get(), a = r.options.enableRowSelection, o = d7.get(r);
	o && o.selection === i && o.enabled === a || (o = {
		id: (o?.id ?? 0) + 1,
		selection: i,
		enabled: a
	}, d7.set(r, o)), (e._memo_scan !== o.id || e._memo_subRows !== n) && (e._memo_scan = o.id, e._memo_subRows = n, e._memo_some = e._memo_all = void 0);
	let s = t ? e._memo_all : e._memo_some;
	if (s !== void 0) return s;
	let c = typeof a == "function", l = !s7(r, i) && u7(e, c ? void 0 : f7);
	return (t || !c) && (e._memo_all = l), t && c || (e._memo_some = l), l;
}
// node_modules/@tanstack/table-core/dist/core/rows/cloneRow.js
function p7(e, t) {
	let n = Object.create(Object.getPrototypeOf(e));
	return function(e, t) {
		let n = Object.keys(t), r = e;
		for (let e = 0; e < n.length; e++) {
			let i = n[e];
			!i.startsWith("_memo_") && i !== "_cellsCache" && (r[i] = t[i]);
		}
		return e;
	}(n, e), n.subRows = t, n;
}
function m7(e, t) {
	e.options.onRowSelectionChange?.(t);
}
function h7(e, t, n) {
	e._lastSelectedRowId = null, m7(e, (r) => {
		if (t = t === void 0 ? !b6(e, "getIsAllRowsSelected", b7) : t, n?.deselectAll && !t) return n6();
		let i = new s9(r), a = e.getPreGroupedRowModel(), { flatRows: o, rowsById: s } = a, { options: c } = e;
		if (!t && o[0]?.table.options.enableRowSelection === !0 && a === e.getCoreRowModel()) {
			let e = n6();
			for (let t of Object.keys(i.old)) r6(s, t) || (e[t] = r[t]);
			return e;
		}
		if (t) {
			let t = l9(e), n = i.get();
			for (let e = 0; e < o.length; e++) {
				let r = o[e];
				t(r) && (n[r.id] = !0);
			}
		} else for (let t = 0; t < o.length; t++) {
			let n = o[t];
			c7(n, n.table === e ? c : n.table.options) && i.remove(n.id);
		}
		return i.get();
	});
}
function g7(e, t, n) {
	e._lastSelectedRowId = null, m7(e, (r) => {
		let i = t === void 0 ? !b6(e, "getIsAllPageRowsSelected", x7) : t;
		if (n?.deselectAll && !i) return n6();
		let a = new s9(r), { rows: o } = e.getRowModel(), s = c9(e, a, i, !0, !0);
		for (let e = 0; e < o.length; e++) s(o[e].id);
		return a.get();
	});
}
var _7 = /* @__PURE__ */ new WeakMap();
function v7(e, t) {
	if (!b6(t, "getIsSomeRowsSelected", C7)) return {
		rows: [],
		flatRows: [],
		rowsById: n6()
	};
	let { rows: n, flatRows: r, rowsById: i } = e, a = n.length / Math.log2(n.length + 2), o = _7.get(e);
	if (o && o === n.length && n.length === r.length) {
		let o = t.atoms.rowSelection?.get() ?? {}, s = Object.getOwnPropertyNames(o);
		if (s.length < a) {
			let a = [];
			for (let r of s) {
				let o = i[r];
				if (o) {
					if (n[o.index] !== o || o.subRows.length) return _7.set(e, 0), f9(e, t);
					a.push(o);
				}
			}
			return a.sort((e, t) => e.index - t.index), f9({
				rows: a,
				flatRows: r,
				rowsById: i
			}, t);
		}
		s.length > n.length ? _7.set(e, 0) : _7.delete(e);
	}
	let s = f9(e, t);
	return o === void 0 && n.length === r.length && n.length >= 256 && s.rows.length < a && _7.set(e, n.every((e, t) => !e.subRows.length && e.index === t && i[e.id] === e) ? n.length : 0), s;
}
function y7(e) {
	return Object.keys(e.atoms.rowSelection?.get() ?? {});
}
function b7(e) {
	let { flatRows: t } = e.getFilteredRowModel(), n = e.atoms.rowSelection?.get() ?? {};
	return !t.length || !o7(e, n) ? !1 : S7(e, t, n, !1);
}
function x7(e) {
	return S7(e, e.getPaginatedRowModel().flatRows, e.atoms.rowSelection?.get() ?? {}, !0);
}
function S7(e, t, n, r) {
	let i = Object.getPrototypeOf(n) === null, a = l9(e), o = !r;
	for (let e = 0; e < t.length; e++) {
		let r = t[e];
		if (l7(r, n, i)) o ||= a(r);
		else if (a(r)) return !1;
	}
	return o;
}
function C7(e) {
	return o7(e, e.atoms.rowSelection?.get() ?? {}, () => b6(e, "getSelectedRowIds", y7));
}
function w7(e, t, n) {
	let r = t === void 0 ? !T7(e) : t;
	m7(e.table, (t) => {
		let i = new s9(t);
		return c9(e.table, i, r, (n?.selectChildren ?? !0) && r9(e))(e.id), !r && n?.deselectParents && u9(i, e), i.get();
	});
}
function T7(e) {
	return function(e, t) {
		return l7(e, t, !1);
	}(e, e.table.atoms.rowSelection?.get() ?? {});
}
function E7(e) {
	return function(e) {
		return u7(e);
	}(e) === "some";
}
function e9(e) {
	return c7(e, e.table.options);
}
function t9(e) {
	return n9(e, e.table.options);
}
function n9(e, t) {
	return typeof t.enableSubRowSelection == "function" ? t.enableSubRowSelection(e) : t.enableSubRowSelection ?? !0;
}
function r9(e) {
	return i9(e, e.table.options);
}
function i9(e, t) {
	return typeof t.enableMultiRowSelection == "function" ? t.enableMultiRowSelection(e) : t.enableMultiRowSelection ?? !0;
}
function a9(e, t) {
	let n = e9(e);
	return (r) => {
		if (!n) return;
		let i = e.table, a = r.target.checked, o = i._lastSelectedRowId;
		i.options.enableRowRangeSelection !== !1 && o !== null && r9(e) && (i.options.isRowRangeSelectionEvent?.(r) ?? !1) && o9(e, o, a, t) || w7(e, a, t), i._lastSelectedRowId = e.id;
	};
}
function o9(e, t, n, r) {
	let i = r?.selectChildren ?? !0, a = e.table, o = a.getRowsInDisplayOrder(), s = a.getPrePaginatedRowModel().rowsById[t] ?? a.getCoreRowModel().rowsById[t];
	if (!s) return !1;
	let c = s.getDisplayIndex(), l = e.getDisplayIndex();
	if (o[c]?.id !== s.id || o[l]?.id !== e.id || !r9(s) || !r9(e)) return !1;
	let u = Math.min(c, l), d = Math.max(c, l);
	return m7(a, (e) => {
		let t = new s9(e), s = c9(a, t, n, i), { options: c } = a;
		for (let e = u; e <= d; e++) {
			let i = o[e], l = i.table === a ? c : i.table.options;
			c7(i, l) && i9(i, l) && (s(i.id), !n && r?.deselectParents && u9(t, i));
		}
		return t.get();
	}), !0;
}
var s9 = class {
	old;
	ids;
	start = 0;
	selection;
	constructor(e) {
		this.old = e ?? {};
	}
	remove(e) {
		if (!this.selection) {
			let t = this.ids ??= Object.keys(this.old);
			if (this.start === t.length) return;
			if (t[this.start] === e) {
				this.start++;
				return;
			}
			if (t[t.length - 1] === e) {
				t.pop();
				return;
			}
			if (!r6(this.old, e)) return;
		}
		delete this.get()[e];
	}
	get() {
		if (this.selection) return this.selection;
		let e = this.ids ?? Object.keys(this.old), t = n6();
		for (let n = this.start; n < e.length; n++) {
			let r = e[n];
			t[r] = this.old[r];
		}
		return this.selection = t, t;
	}
};
function c9(e, t, n, r, i) {
	let a = e.getRow === e._coreGetRow ? e.getPrePaginatedRowModel().rowsById : void 0, { options: o } = e, s = (c) => {
		let l = a?.[c] ?? e.getRow(c, !0), u = l.table === e ? o : l.table.options;
		if (n ? (i9(l, u) || (t.selection = n6()), c7(l, u) && (t.get()[c] = !0)) : (!i || c7(l, u)) && t.remove(c), r && l.subRows.length && n9(l, u)) for (let e = 0; e < l.subRows.length; e++) s(l.subRows[e].id);
	};
	return s;
}
function l9(e) {
	let { options: t } = e, n, r = (i) => {
		let { parentId: a, table: o } = i;
		if (a === void 0 || (o === e ? t : o.options).enableSubRowSelection === !0) return !0;
		n ??= /* @__PURE__ */ new Map();
		let s = n.get(a);
		if (s === void 0) {
			let e = o.getCoreRowModel().rowsById[a] ?? o.getRow(a, !0);
			s = t9(e) && r(e), n.set(a, s);
		}
		return s;
	};
	return (n) => c7(n, n.table === e ? t : n.table.options) && r(n);
}
function u9(e, t) {
	let n = t.table.getCoreRowModel().rowsById, r = t.parentId;
	for (; r !== void 0;) e.remove(r), r = (n[r] ?? t.table.getRow(r, !0)).parentId;
}
function d9(e, t, n, r) {
	let i = [], a = Object.getPrototypeOf(t) === null;
	for (let o = 0; o < e.length; o++) {
		let s = e[o], c = l7(s, t, a);
		if (c && (n.push(s), r[s.id] = s), s.subRows.length) {
			let e = d9(s.subRows, t, n, r);
			c && i.push(p7(s, e));
		} else c && i.push(s);
	}
	return i;
}
function f9(e, t) {
	let n = [], r = n6(), i = t.atoms.rowSelection?.get() ?? {};
	return {
		rows: d9(e.rows, i, n, r),
		flatRows: n,
		rowsById: r
	};
}
// node_modules/@tanstack/table-core/dist/features/row-selection/rowSelectionFeature.js
var p9 = {
	initTableInstanceData: (e) => {
		e._lastSelectedRowId = null;
	},
	resetTableInstanceData: (e) => {
		e._lastSelectedRowId = null;
	},
	getInitialState: (e) => ({
		rowSelection: n6(),
		...e
	}),
	getDefaultTableOptions: (e) => ({
		onRowSelectionChange: i6("rowSelection", e),
		enableRowSelection: !0,
		enableMultiRowSelection: !0,
		enableRowRangeSelection: !0,
		enableSubRowSelection: !0,
		isRowRangeSelectionEvent: (e) => !!(e.shiftKey || e.nativeEvent?.shiftKey)
	}),
	assignRowPrototype: (e, t) => {
		y6("rowSelectionFeature", e, t, {
			row_toggleSelected: { fn: w7 },
			row_getIsSelected: { fn: T7 },
			row_getIsSomeSelected: {
				memoDeps: void 0,
				fn: (e) => f7(e) === "some"
			},
			row_getIsAllSubRowsSelected: {
				memoDeps: void 0,
				fn: (e) => f7(e, !0) === "all"
			},
			row_getCanSelect: { fn: e9 },
			row_getCanSelectSubRows: { fn: t9 },
			row_getCanMultiSelect: { fn: r9 },
			row_getToggleSelectedHandler: { fn: a9 }
		});
	},
	constructTableAPIs: (e) => {
		_6("rowSelectionFeature", e, {
			table_setRowSelection: { fn: (t) => m7(e, t) },
			table_resetRowSelection: { fn: (t) => function(e, t) {
				e._lastSelectedRowId = null, m7(e, t ? n6() : new s9(e.initialState.rowSelection).get());
			}(e, t) },
			table_toggleAllRowsSelected: { fn: (t, n) => h7(e, t, n) },
			table_toggleAllPageRowsSelected: { fn: (t, n) => g7(e, t, n) },
			table_getPreSelectedRowModel: { fn: () => e.getCoreRowModel() },
			table_getSelectedRowModel: {
				fn: () => {
					var t = e;
					return v7(t.getCoreRowModel(), t);
				},
				memoDeps: () => [e.atoms.rowSelection?.get(), e.getCoreRowModel()]
			},
			table_getFilteredSelectedRowModel: {
				fn: () => {
					var t = e;
					return v7(t.getFilteredRowModel(), t);
				},
				memoDeps: () => [e.atoms.rowSelection?.get(), e.getFilteredRowModel()]
			},
			table_getGroupedSelectedRowModel: {
				fn: () => {
					var t = e;
					return v7(t.getSortedRowModel(), t);
				},
				memoDeps: () => [e.atoms.rowSelection?.get(), e.getSortedRowModel()]
			},
			table_getSelectedRowIds: {
				fn: () => y7(e),
				memoDeps: () => [e.atoms.rowSelection?.get()]
			},
			table_getIsAllRowsSelected: {
				fn: () => b7(e),
				memoDeps: () => [
					e.atoms.rowSelection?.get(),
					e.getFilteredRowModel(),
					e.options.enableRowSelection,
					e.options.enableSubRowSelection
				]
			},
			table_getIsAllPageRowsSelected: {
				fn: () => x7(e),
				memoDeps: () => [
					e.atoms.rowSelection?.get(),
					e.getPaginatedRowModel(),
					e.options.enableRowSelection,
					e.options.enableSubRowSelection
				]
			},
			table_getIsSomeRowsSelected: {
				fn: () => C7(e),
				memoDeps: () => [e.atoms.rowSelection?.get()]
			},
			table_getIsSomePageRowsSelected: {
				fn: (t) => !s7(e, t) && function(e) {
					let { flatRows: t } = e.getPaginatedRowModel(), { options: n } = e, r = e.atoms.rowSelection?.get() ?? {}, i = Object.getPrototypeOf(r) === null, a = n.enableRowSelection === !0;
					for (let o = 0; o < t.length; o++) {
						let s = t[o], c = s.table === e, l = c && a;
						if ((l || c7(s, c ? n : s.table.options)) && ((c ? l7(s, r, i) : T7(s)) || !l && b6(s, "getIsSomeSelected", E7))) return !0;
					}
					return !1;
				}(e),
				memoDeps: () => [
					e.atoms.rowSelection?.get(),
					e.getPaginatedRowModel(),
					e.options.enableRowSelection
				]
			},
			table_getToggleAllRowsSelectedHandler: { fn: () => function(e) {
				return (t) => {
					h7(e, t.target.checked);
				};
			}(e) },
			table_getToggleAllPageRowsSelectedHandler: { fn: () => function(e) {
				return (t) => {
					g7(e, t.target.checked);
				};
			}(e) }
		});
	}
}, 
// node_modules/@tanstack/table-core/dist/features/row-sorting/constructedSortFns.js
m9 = /* @__PURE__ */ new WeakSet();
/* @__NO_SIDE_EFFECTS__ */
function h9(e) {
	return m9.add(e), e;
}
function g9(e) {
	return m9.has(e);
}
// node_modules/@tanstack/table-core/dist/features/row-sorting/sortFns.js
var _9 = /([0-9]+)/gm;
/* @__NO_SIDE_EFFECTS__ */
function v9(e) {
	let t = Object.assign((e, n, r) => {
		let i = e.getValue(r), a = n.getValue(r), o = t.resolveDataValue;
		return o && (i = o(i), a = o(a)), t.sort(i, a, e, n, r);
	}, e);
	return /* @__PURE__ */ h9(t);
}
var y9 = /* @__PURE__ */ h9(/* @__PURE__ */ Object.assign((e, t, n) => {
	let r = e.getValue(n), i = t.getValue(n), a = y9.resolveDataValue;
	return a !== eS || y9.sort !== nS ? (a && (r = a(r), i = a(i)), y9.sort(r, i, e, t, n)) : Number.isSafeInteger(r) && Number.isSafeInteger(i) && r >= 0 && i >= 0 ? T9(r, i) : rS(E9(r), E9(i), !0);
}, {
	resolveDataValue: eS,
	sort: nS
})), b9 = /* @__PURE__ */ v9({
	resolveDataValue: E9,
	sort: nS
}), x9 = /* @__PURE__ */ v9({
	resolveDataValue: eS,
	sort: T9
}), S9 = /* @__PURE__ */ v9({
	resolveDataValue: E9,
	sort: T9
}), C9 = /* @__PURE__ */ v9({
	resolveDataValue: (e) => e instanceof Date ? e.getTime() : e,
	sort: (e, t) => e > t ? 1 : e < t ? -1 : Number(Number.isNaN(e)) - Number(Number.isNaN(t))
}), w9 = /* @__PURE__ */ v9({ sort: (e, t) => e === t ? 0 : e > t ? 1 : Number.isNaN(e) ? +!Number.isNaN(t) : -1 });
function T9(e, t) {
	return e === t ? 0 : e > t ? 1 : -1;
}
function E9(e) {
	return typeof e == "string" ? e : typeof e == "number" && isFinite(e) ? String(e) : "";
}
function eS(e) {
	return E9(e).toLowerCase();
}
function tS(e) {
	return (e ^ 48) <= 9;
}
function nS(e, t) {
	return rS(e, t);
}
function rS(e, t, n) {
	let r = e.length, i = t.length, a = 0, o = 0;
	for (; a < r && o < i;) {
		let s = e.charCodeAt(a), c = t.charCodeAt(o);
		if (!tS(s)) {
			if (s !== c || s === 931) {
				if (tS(c)) return a ? 1 : -1;
				if (n) {
					if (s > 127 || c > 127) return rS(e.toLowerCase(), t.toLowerCase());
					s += s > 64 && s < 91 ? 32 : 0, c += c > 64 && c < 91 ? 32 : 0;
				}
				if (s !== c) return s > c ? 1 : -1;
			}
			a++, o++;
			continue;
		}
		if (!tS(c)) return a ? -1 : 1;
		let l = a, u = o, d = s - 48, f = c - 48;
		for (; ++a < r && tS(s = e.charCodeAt(a));) d = d * 10 + s - 48;
		for (; ++o < i && tS(c = t.charCodeAt(o));) f = f * 10 + c - 48;
		if (d >= 1e15 && f >= 1e15) {
			let n = e.slice(l, a).replace(/^0+/, ""), r = t.slice(u, o).replace(/^0+/, "");
			if (n !== r) return (n.length === r.length ? n > r : n.length > r.length) ? 1 : -1;
		} else if (d !== f) return d > f ? 1 : -1;
	}
	return iS(e, a) - iS(t, o);
}
function iS(e, t) {
	let n = 0, r = t ? tS(e.charCodeAt(t - 1)) : void 0;
	for (; t < e.length; t++) {
		let i = tS(e.charCodeAt(t));
		if (i !== r) n++;
		else if (!n) return 1;
		r = i;
	}
	return n;
}
var aS = {
	alphanumeric: y9,
	alphanumericCaseSensitive: b9,
	basic: w9,
	datetime: C9,
	text: x9,
	textCaseSensitive: S9
};
function oS(e, t) {
	u6(e, "sorting", t);
}
function sS(e, t) {
	oS(e, t ? [] : t6(e.initialState.sorting ?? []));
}
function cS(e) {
	let t = e.table._rowModelFns.sortFns, n = e.table.getFilteredRowModel().flatRows.slice(0, 10), r, i = !1;
	for (let t = 0; t < n.length; t++) {
		let a = n[t].getValue(e.id);
		if (Object.prototype.toString.call(a) === "[object Date]") {
			r = "datetime";
			break;
		}
		if (typeof a == "string" && (i = !0, a.split(_9).length > 1)) {
			r = "alphanumeric";
			break;
		}
	}
	if (!r && i && (r = "text"), r) {
		let e = t?.[r];
		if (e || r === "alphanumeric" && (e = t?.text), e) return e;
	}
	return w9;
}
function lS(e) {
	let t = e.table.getFilteredRowModel().flatRows.slice(0, 10);
	for (let n = 0; n < t.length; n++) {
		let r = t[n].getValue(e.id);
		if (r != null) return typeof r == "string" ? "asc" : "desc";
	}
	return "desc";
}
function uS(e) {
	let t = e.table._rowModelFns.sortFns;
	return d6(e.columnDef.sortFn) ? e.columnDef.sortFn : e.columnDef.sortFn === "auto" ? cS(e) : t?.[e.columnDef.sortFn] ?? w9;
}
function dS(e, t, n) {
	let r = pS(e, n && hS(e)), i = t !== void 0;
	oS(e.table, (a) => {
		let o = a.findIndex((t) => t.id === e.id), s = o === -1 ? void 0 : a[o], c = [], l, u = i ? t : r === "desc", d = !!(a.length && hS(e) && n);
		return (l = d ? s ? "toggle" : "add" : s ? "toggle" : "replace") == "toggle" && (i || r || (l = "remove")), l === "add" ? (c = [...a, {
			id: e.id,
			desc: u
		}]).splice(0, c.length - (e.table.options.maxMultiSortColCount ?? 2 ** 53 - 1)) : c = l === "toggle" ? d ? a.map((t) => t.id === e.id ? {
			...t,
			desc: u
		} : t) : [{
			id: e.id,
			desc: u
		}] : l === "remove" ? d ? a.filter((t) => t.id !== e.id) : [] : [{
			id: e.id,
			desc: u
		}], c;
	});
}
function fS(e) {
	return e.columnDef.sortDescFirst ?? e.table.options.sortDescFirst ?? lS(e) === "desc" ? "desc" : "asc";
}
function pS(e, t) {
	let n = fS(e), r = gS(e);
	return r ? r !== n && (e.table.options.enableSortingRemoval ?? !0) && (!t || (e.table.options.enableMultiRemove ?? !0)) ? !1 : r === "desc" ? "asc" : "desc" : n;
}
function mS(e) {
	return (e.columnDef.enableSorting ?? !0) && (e.table.options.enableSorting ?? !0) && !!e.accessorFn;
}
function hS(e) {
	return e.columnDef.enableMultiSort ?? e.table.options.enableMultiSort ?? !!e.accessorFn;
}
function gS(e) {
	let t = e.table.atoms.sorting?.get()?.find((t) => t.id === e.id);
	return t ? t.desc ? "desc" : "asc" : !1;
}
function _S(e) {
	return e.table.atoms.sorting?.get()?.findIndex((t) => t.id === e.id) ?? -1;
}
function vS(e) {
	oS(e.table, (t) => t.length ? t.filter((t) => t.id !== e.id) : []);
}
function yS(e) {
	let t = mS(e);
	return (n) => {
		t && dS(e, void 0, hS(e) ? e.table.options.isMultiSortEvent?.(n) : !1);
	};
}
// node_modules/@tanstack/table-core/dist/features/row-sorting/rowSortingFeature.js
var bS = {
	getInitialState(e) {
		return {
			sorting: [],
			...e
		};
	},
	getDefaultColumnDef() {
		return {
			sortFn: "auto",
			sortUndefined: 1
		};
	},
	getDefaultTableOptions(e) {
		return {
			autoResetSorting: !1,
			onSortingChange: i6("sorting", e),
			isMultiSortEvent: (e) => e.shiftKey
		};
	},
	assignColumnPrototype(e, t) {
		y6("rowSortingFeature", e, t, {
			column_getAutoSortFn: { fn: cS },
			column_getAutoSortDir: { fn: lS },
			column_getSortFn: { fn: uS },
			column_toggleSorting: { fn: dS },
			column_getFirstSortDir: { fn: fS },
			column_getNextSortingOrder: { fn: pS },
			column_getCanSort: { fn: mS },
			column_getCanMultiSort: { fn: hS },
			column_getIsSorted: { fn: gS },
			column_getSortIndex: { fn: _S },
			column_clearSorting: { fn: vS },
			column_getToggleSortingHandler: { fn: yS }
		});
	},
	constructTableAPIs(e) {
		_6("rowSortingFeature", e, {
			table_autoResetSorting: { fn: () => function(e) {
				e.atoms.sorting && (e.options.autoResetAll ?? e.options.autoResetSorting ?? !1) && sS(e);
			}(e) },
			table_setSorting: { fn: (t) => oS(e, t) },
			table_resetSorting: { fn: (t) => sS(e, t) }
		});
	}
};
function xS(e, t, n) {
	return (
	// node_modules/@tanstack/table-core/dist/features/column-filtering/filterRowsUtils.js
	function(e, t, n) {
		let r = [], i = n6(), a = n.options.maxLeafRowFilterDepth ?? 100, o = n.options.filterFromLeafRows, s = (e) => {
			for (let t = 0; t < e.length; t++) {
				let n = e[t];
				r.push(n), i[n.id] = n, n.subRows.length && s(n.subRows);
			}
		}, c = (e, l = 0) => {
			let u = [];
			for (let d = 0; d < e.length; d++) {
				let f = e[d], p = f.subRows.length > 0 && l < a, m;
				if (!o && !t(f) || o && (p && (m = c(f.subRows, l + 1)), !m?.length && !t(f))) continue;
				let h = f;
				(o || p) && (h = xb(n, f.id, f.original, f.index, f.depth, void 0, f.parentId), ox(h, f)), o ? h.subRows = m ?? f.subRows : (r.push(h), i[h.id] = h, p ? h.subRows = c(f.subRows, l + 1) : f.subRows.length && s(f.subRows)), u.push(h);
			}
			return u;
		}, l = c(e);
		return o && s(l), {
			rows: l,
			flatRows: r,
			rowsById: i
		};
	})(e, function(e) {
		let t, n = 0;
		return (r) => {
			let i = r._filterResults;
			if (i && i.bits === void 0) {
				if (i.flags !== 0) return cx(i.flags, e);
				i = i.state;
			}
			return i ? (i.ids !== t && (n = sx(t = i.ids, e)), (i.bits & n) === n) : cx(r.columnFilters, e);
		};
	}(t), n);
}
function SS(e, t) {
	return e.filter === t.filter && e.resolveDataValue === t.resolveDataValue;
}
function CS(e, t) {
	return t !== void 0 && t[0] !== 0 && SS(e, t[1]);
}
function wS(e, t) {
	return {
		fn: e,
		matcher: null,
		meta: bx.get(e),
		val: e.resolveFilterValue?.(t) ?? t
	};
}
function TS(e, t) {
	return (n) => {
		let r = tx(e);
		if (r && !r.rowMaps) {
			r.rowMaps = e._filterResults = {
				flags: 0,
				meta: 0,
				state: r,
				mId: t,
				mVal: n
			};
			return;
		}
		let i = e.columnFiltersMeta ??= n6();
		i[t] = n;
	};
}
function ES(e, t, n, r) {
	let { fn: i, matcher: a, meta: o, val: s } = e, c = t.id;
	if (!o) return i(n, c, s, TS(n, c));
	let l = r(n);
	if (a) {
		if (SS(i, o[1])) return a(l);
		e.matcher = null;
	}
	let u = i.resolveDataValue ? i.resolveDataValue(l) : l;
	return i.filter(u, s, n, c, TS(n, c));
}
function eC(e, t) {
	let n = function(e, t) {
		return e.states[t] ??= {
			bits: t,
			ids: e.ids,
			token: e.token
		};
	}(e, e.bits);
	e.rowMaps ? e.rowMaps.state = n : t._filterResults = n;
}
var tC = /^[\x00-\x40\x5b-\x7f]{1,256}$/, nC = /^[0-9.+\-e]*$/;
function rC(e, t) {
	let { fn: n, meta: r, val: i } = e;
	if (!CS(n, r)) return null;
	let [a, { filter: o, resolveDataValue: s }] = r, c = o, l = s ? (e) => c(s(e), i) : (e) => c(e, i);
	if (a === void 0) return l;
	if (a >= 4) {
		if (typeof i != "string" || !tC.test(i)) return l;
		let e = nC.test(i), t = i.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/k/g, "[k\\u212a]");
		a & 2 || (t = t.replace(/i$/, "[i\\u0130]")), a & 1 && (t = `^${t}`), a & 2 && (t = `${t}$`);
		let n = new RegExp(t, "i");
		return (t) => typeof t == "string" ? n.test(t) : t != null && (e || !Number.isFinite(t)) && n.test(String(t));
	}
	if (a === 1) {
		let e = Number(i), t;
		return (n) => {
			if (e === e) {
				let t = n == null ? 0 : Number(n);
				if (t === t) return t > e;
			}
			return String(n ?? "").toLowerCase().trim() > (t ??= String(i).toLowerCase().trim());
		};
	}
	if (a === 2 && t && Array.isArray(i) && i.length >= 4) {
		let e = /* @__PURE__ */ new Set();
		for (let t = 0; t < i.length; t++) {
			let n = i[t];
			n === n && e.add(n);
		}
		return (t) => e.has(t);
	}
	return l;
}
var iC = (e) => typeof e != "object" && typeof e != "function";
function aC(e, t = Object.is) {
	let n = !1, r;
	return {
		get: e.get,
		markCommitted: (e) => {
			r = e, n = !0;
		},
		subscribe: (i) => e.subscribe((e) => {
			n && t(r, e) || i(e);
		})
	};
}
// node_modules/@tanstack/react-table/dist/useTable.js
m();
var oC = typeof window > "u" ? p.useEffect : p.useLayoutEffect;
// node_modules/@base-ui/react/select/root/SelectRootContext.mjs
m(), m();
var sC = /*#__PURE__*/ p.createContext(void 0), cC = /*#__PURE__*/ p.createContext(null), lC = /*#__PURE__*/ p.createContext(!1);
function uC() {
	let e = p.useContext(sC);
	if (e === void 0) throw Error(ra(60));
	return e;
}
// node_modules/@base-ui/utils/areArraysEqual.mjs
function dC(e, t, n = Object.is) {
	let { length: r } = e;
	if (r !== t.length) return !1;
	for (let i = 0; i < r; i += 1) if (!n(e[i], t[i])) return !1;
	return !0;
}
// node_modules/@base-ui/react/internals/itemEquality.mjs
var fC = (e, t) => Object.is(e, t);
function pC(e, t, n) {
	return e == null || t == null ? Object.is(e, t) : n(e, t);
}
function mC(e, t, n) {
	return e ? e.findIndex((e) => e !== void 0 && pC(e, t, n)) : -1;
}
function hC(e, t, n, r) {
	let i = r && Array.isArray(t) ? e.findIndex(function(e, t) {
		if (t !== fC) return (n) => function(e, t, n) {
			return e ? e.some((e) => e !== void 0 && pC(t, e, n)) : !1;
		}(e, n, t);
		let n = new Set(e);
		return n.delete(void 0), (t) => n.has(t) && (t !== 0 || e.some((e) => Object.is(t, e)));
	}(t, n)) : mC(e, t, n);
	return i === -1 ? null : i;
}
// node_modules/@base-ui/react/utils/popups/value-popup/ValuePopupStore.mjs
var gC = {
	...uy,
	id: (e) => e.id,
	labelId: (e) => e.labelId,
	itemToStringLabel: (e) => e.itemToStringLabel,
	isItemEqualToValue: (e) => e.isItemEqualToValue,
	selectedValue: (e) => e.selectedValue,
	selectionMode: (e) => e.selectionMode,
	forceMounted: (e) => e.forceMounted,
	openMethod: (e) => e.openMethod,
	instantType: (e) => e.instantType,
	activeIndex: (e) => e.activeIndex,
	selectedIndex: (e) => e.selectedIndex,
	isActive: (e, t) => e.activeIndex === t,
	triggerElement: (e) => e.triggerElement,
	listElement: (e) => e.listElement,
	popupSide: (e) => e.popupSide,
	anchor: (e) => e.anchorOverride ?? e.anchorElement,
	disabled: (e) => e.disabled,
	readOnly: (e) => e.readOnly,
	required: (e) => e.required,
	modal: (e) => e.modal
}, _C = class extends dy {
	setState(e) {
		let t = this.state, n = this.getAnchorElement(e);
		n !== this.getAnchorElement(t) || uy.open(e) !== uy.open(t) || e.positionerElement !== t.positionerElement ? super.setState({
			...e,
			anchorElement: n
		}) : super.setState(e);
	}
	anchorsToActiveTrigger() {
		return !1;
	}
	prepareOpenChange(e, t) {
		return { instantType: py(e, t.reason, t.event) };
	}
	prepareOpenPropChange() {
		return { instantType: void 0 };
	}
}, 
// node_modules/@base-ui/react/select/store.mjs
vC = {
	...gC,
	items: (e) => e.items,
	hasNullItemLabel: (e, t) => {
		var n;
		return t && (n = e.items, Array.isArray(n) ? g2(n, (e) => e != null && e.value == null && e.label != null) : n != null && "null" in n);
	},
	multiple: (e) => e.selectionMode === "multiple",
	highlightItemOnHover: (e) => e.highlightItemOnHover,
	hasSelectedValue: (e) => {
		let { selectedValue: t, itemToStringValue: n } = e;
		return t == null ? !1 : e.selectionMode === "multiple" && Array.isArray(t) ? t.length > 0 : v2(t, n) !== "";
	},
	isActiveWhileOpen: (e, t) => uy.open(e) && e.activeIndex === t,
	isSelected: (e, t) => {
		let n = e.isItemEqualToValue, r = e.selectedValue;
		return e.selectionMode === "multiple" ? Array.isArray(r) && r.some((e) => pC(t, e, n)) : pC(t, r, n);
	},
	keyboardOpen: (e) => e.keyboardOpen,
	navigateFromSelected: (e) => e.navigateFromSelected,
	inputProps: (e) => e.inputProps,
	highlightedItemId: (e) => e.highlightedItem?.id || void 0,
	itemRoot: (e) => e.itemRoot,
	scrollUpArrowVisible: (e) => e.scrollUpArrowVisible,
	scrollDownArrowVisible: (e) => e.scrollDownArrowVisible,
	hasScrollArrows: (e) => e.hasScrollArrows
}, yC = class extends _C {
	getAnchorElement(e) {
		return e.triggerElement;
	}
	setState(e) {
		let t = this.state, n = uy.open(e) && uy.transitionStatus(e) === void 0 ? e.selectionAnchor : e.selectedValue;
		if (n === t.selectionAnchor && e.itemValues === t.itemValues && e.isItemEqualToValue === t.isItemEqualToValue && e.selectionMode === t.selectionMode) {
			super.setState(e);
			return;
		}
		let r = hC(e.itemValues, n, e.isItemEqualToValue, e.selectionMode === "multiple");
		super.setState({
			...e,
			selectionAnchor: n,
			selectedIndex: r
		});
	}
	prepareOpenChange(e, t) {
		return {
			...super.prepareOpenChange(e, t),
			keyboardOpen: e && my(t.reason, t.event)
		};
	}
	prepareUnmount() {
		return {
			activeIndex: null,
			openMethod: null,
			scrollUpArrowVisible: !1,
			scrollDownArrowVisible: !1
		};
	}
};
// node_modules/@base-ui/utils/clamp.mjs
function bC(e, t = -(2 ** 53 - 1), n = 2 ** 53 - 1) {
	return Math.max(t, Math.min(e, n));
}
function xC(e, t) {
	if (t <= 0) return 0;
	let n = bC(e, 0, t), r = t - n, i = n <= 1, a = r <= 1;
	return i && a ? n <= r ? 0 : t : i ? 0 : a ? t : n;
}
// node_modules/@base-ui/react/select/popup/utils.mjs
function SC(e, t) {
	e && Object.assign(e.style, t);
}
function CC(e) {
	return function(e, t) {
		return Math.max(0, e - t);
	}(e.scrollHeight, e.clientHeight);
}
var wC = {
	position: "relative",
	maxHeight: "100%",
	overflowX: "hidden",
	overflowY: "auto"
};
// node_modules/@base-ui/react/select/filter-provider/SelectFilterProviderContext.mjs
m();
var TC = /*#__PURE__*/ p.createContext(null);
// node_modules/@base-ui/react/select/root/SelectRoot.mjs
m();
function EC(e) {
	let { id: t, value: n, defaultValue: r = null, onValueChange: i, open: a, defaultOpen: o = !1, onOpenChange: s, name: c, form: l, autoComplete: u, disabled: d = !1, readOnly: f = !1, required: m = !1, modal: h = !0, actionsRef: g, inputRef: _, onOpenChangeComplete: v, items: y, multiple: b = !1, itemToStringLabel: x, itemToStringValue: S, isItemEqualToValue: C = fC, highlightItemOnHover: w = !0, onItemHighlighted: T, children: E, filterable: D = !1, allowEscape: O, resetOnPointerLeave: k } = e, { clearErrors: A } = _4(), { setDirty: j, setTouched: M, setFocused: N, validityData: P, setFilled: F, name: I, disabled: L, validation: R, validationMode: z, setValidityData: B } = f4(), V = x4({ id: t }), H = L || d, U = I ?? c, [W, G] = fl({
		controlled: n,
		default: b ? r ?? os : r,
		name: "Select",
		state: "value"
	}), K = p.useRef([]), ee = p.useRef([]), te = p.useRef(null), ne = p.useRef(null), re = p.useRef(0), ie = p.useRef(null), ae = p.useRef([]), oe = p.useRef(!1), se = p.useRef(null), ce = p.useRef(os), q = p.useRef({
		allowSelectedMouseUp: !1,
		allowUnselectedMouseUp: !1,
		dragY: 0
	}), le = p.useRef(!1), ue = p.useRef(W), { store: J, open: de } = function(e, t, n) {
		let { open: r, defaultOpen: i = !1 } = e, a = yy((e) => t({
			open: i,
			openProp: r,
			activeTriggerId: null,
			triggerIdProp: void 0
		}, e), wu()), o = _y(a, e, !1);
		return {
			store: a,
			open: o,
			transitionStatus: vy(a, o, e, !1, n)
		};
	}({
		open: a,
		defaultOpen: o,
		onOpenChange: X((e, t) => {
			s?.(e, t), t.isCanceled || e || t.reason !== "focus-out" && t.reason !== "outside-press" || (M(!0), N(!1), z === "onBlur" && R.commit(W));
		}),
		onOpenChangeComplete: v,
		actionsRef: g
	}, (e, t) => new yC({
		...ry(t),
		...e,
		id: V,
		labelId: void 0,
		modal: h,
		selectionMode: b ? "multiple" : "single",
		disabled: H,
		readOnly: f,
		required: m,
		highlightItemOnHover: w,
		itemToStringLabel: x,
		itemToStringValue: S,
		isItemEqualToValue: C,
		selectedValue: W,
		items: y,
		forceMounted: !1,
		openMethod: null,
		instantType: void 0,
		activeIndex: null,
		selectedIndex: null,
		itemRoot: {
			props: ss,
			multiple: b,
			disabled: H,
			readOnly: f,
			isItemEqualToValue: C
		},
		triggerElement: null,
		listElement: null,
		popupSide: null,
		scrollUpArrowVisible: !1,
		scrollDownArrowVisible: !1,
		hasScrollArrows: !1,
		keyboardOpen: !1,
		navigateFromSelected: !1,
		inputProps: ss,
		highlightedItem: void 0,
		itemValues: os,
		selectionAnchor: W
	}, {
		...iy(),
		isItemEqualToValue: C,
		setValue: as,
		onItemToggle: as,
		handleScrollArrowVisibility: as,
		syncHighlight: as,
		listRef: K,
		popupRef: te,
		scrollHandlerRef: ne,
		scrollArrowsMountedCountRef: re,
		valueRef: ie,
		valuesRef: ae,
		labelsRef: ee,
		typingRef: oe,
		selectionRef: q,
		firstItemTextRef: se,
		itemTextRefsRef: ce,
		alignItemWithTriggerActiveRef: le,
		initialValueRef: ue,
		filterable: D
	}, vC)), { openMethod: fe, triggerProps: pe } = ty(de), me = J.useState("activeIndex"), he = J.useState("selectedIndex"), ge = J.useState("keyboardOpen"), _e = J.useState("navigateFromSelected"), ve = J.useState("triggerElement"), ye = function(e) {
		let [t, n] = p.useState({
			current: e,
			previous: null
		});
		return Object.is(e, t.current) || n({
			current: e,
			previous: t.current
		}), t.previous;
	}(fe), be = fe ?? ye, xe = p.useMemo(() => b && Array.isArray(W) ? W.map((e) => v2(e, S)) : v2(W, S), [
		b,
		W,
		S
	]), Se = b ? "" : xe;
	m4(lm(ve), V, W, X(() => xe), !H, c);
	let Ce = b ? Array.isArray(W) && W.length > 0 : W != null && Se !== "";
	Z(() => {
		F(Ce);
	}, [Ce, F]), ey(W, () => {
		A(U), j(function(e, t, n) {
			return Array.isArray(e) && Array.isArray(t) ? !dC(e, t, (e, t) => pC(e, t, n)) : e !== t;
		}(W, P.initialValue, C)), R.change(W);
	});
	let we = X((e, t, n) => {
		i?.(e, t), t.isCanceled || (G(e), n && J.context.onItemToggle(n.value, t));
	}), Te = X((e) => {
		let t = CC(e), n = xC(e.scrollTop, t), r = n > 0, i = n < t;
		J.set("scrollUpArrowVisible", r), J.set("scrollDownArrowVisible", i);
	}), Ee = s2(J, {
		enabled: !H,
		event: "mousedown"
	}), et = bv(J), tt = p.useRef(void 0), nt = p.useRef({
		index: null,
		value: void 0
	});
	Z(() => J.context.syncHighlight(), [me, J]);
	let rt = D && !_e ? null : he, it = wv(J, {
		enabled: !H,
		listRef: K,
		activeIndex: me,
		selectedIndex: rt,
		disabledIndices: os,
		virtual: D,
		focusItemOnOpen: D ? ge || rt !== null : void 0,
		loopFocus: D,
		allowEscape: O,
		resetOnPointerLeave: k,
		onNavigate(e, t) {
			(e !== null || de) && (e !== J.state.activeIndex && (tt.current = t?.nativeEvent), J.set("activeIndex", e));
		},
		focusItemOnHover: w
	}), at = Tv(J, {
		enabled: !H && (de ? !D : !f && !b),
		listRef: ee,
		activeIndex: me,
		selectedIndex: he,
		disabledIndices: (e) => nd(K.current[e]),
		onMatch(e, t) {
			de ? (e !== J.state.activeIndex && (tt.current = t.nativeEvent), J.set("activeIndex", e)) : we(ae.current[e], El(tu));
		},
		onTyping(e) {
			oe.current = e;
		}
	}), ot = p.useMemo(() => {
		if (!D) return it.reference;
		if (!it.trigger) return ss;
		let { onFocus: e, ...t } = it.trigger;
		return t;
	}, [
		D,
		it.reference,
		it.trigger
	]);
	J.useSyncedValue("inputProps", D ? it.reference ?? ss : ss);
	let st = p.useMemo(() => Si(at.reference, ot, et.reference, Ee.reference, pe), [
		Ee.reference,
		at.reference,
		ot,
		et.reference,
		pe
	]), ct = p.useMemo(() => Si(Cy, D ? ss : at.floating, it.floating, et.floating), [
		D,
		at.floating,
		it.floating,
		et.floating
	]), lt = it.item ?? ss, ut = p.useMemo(() => ({
		props: lt,
		multiple: b,
		disabled: H,
		readOnly: f,
		isItemEqualToValue: C
	}), [
		lt,
		b,
		H,
		f,
		C
	]);
	J.useContextCallback("isItemEqualToValue", C), J.useContextCallback("setValue", we), J.useContextCallback("handleScrollArrowVisibility", Te), J.useContextCallback("syncHighlight", function() {
		let e = J.state.activeIndex, t = e === null ? void 0 : K.current[e];
		if (t?.isConnected === !1) return;
		D && J.set("highlightedItem", t ?? void 0);
		let n = e === null ? void 0 : ae.current[e], r = nt.current;
		if (e !== null && n === void 0 || e === r.index && pC(n, r.value, C)) return;
		let i = tt.current;
		tt.current = void 0, nt.current = {
			index: e,
			value: n
		}, T?.(n, eu(ny(i), i, { index: e ?? -1 }));
	}), function(e) {
		let t = p.useRef(!0);
		t.current && (t.current = !1, e());
	}(() => {
		J.update({
			popupProps: ct,
			activeTriggerProps: st,
			itemRoot: ut
		});
	}), J.useSyncedValues({
		id: V,
		modal: h,
		selectionMode: b ? "multiple" : "single",
		disabled: H,
		readOnly: f,
		required: m,
		highlightItemOnHover: w,
		selectedValue: W,
		popupProps: ct,
		activeTriggerProps: st,
		itemRoot: ut,
		items: y,
		itemToStringLabel: x,
		itemToStringValue: S,
		isItemEqualToValue: C,
		openMethod: be
	});
	let dt = Eo(_, R.inputRef), ft = b ? void 0 : U, pt = p.useMemo(() => !b || !Array.isArray(xe) || !U ? null : xe.map((e) => /*#__PURE__*/ (0, Y.jsx)("input", {
		type: "hidden",
		form: l,
		name: U,
		value: e,
		disabled: H
	}, e)), [
		b,
		xe,
		l,
		U,
		H
	]), mt = p.useMemo(() => ({
		value: W,
		multiple: b
	}), [W, b]);
	return /*#__PURE__*/ (0, Y.jsxs)(sC.Provider, {
		value: J,
		children: [
			/*#__PURE__*/ (0, Y.jsx)(cC.Provider, {
				value: mt,
				children: /*#__PURE__*/ (0, Y.jsx)(lC.Provider, {
					value: H,
					children: E
				})
			}),
			/*#__PURE__*/ (0, Y.jsx)("input", {
				...R.getValidationProps(H, {
					onFocus() {
						J.state.triggerElement?.focus({ focusVisible: !0 });
					},
					onChange(e) {
						if (e.nativeEvent.defaultPrevented || H || f) return;
						let t = e.currentTarget.value, n = El(tu, e.nativeEvent);
						J.set("forceMounted", !0), queueMicrotask(function() {
							if (b) return;
							let e = t.toLowerCase(), r = ae.current.findIndex((t) => v2(t, S).toLowerCase() === e || _2(t, x).toLowerCase() === e);
							r === -1 && (r = ae.current.findIndex((t, n) => ee.current[n]?.toLowerCase() === e));
							let i = ae.current[r];
							i != null && we(i, n);
						});
					}
				}),
				id: V && ft == null ? `${V}-hidden-input` : void 0,
				form: l,
				name: ft,
				type: (
				// node_modules/@base-ui/react/internals/getHiddenInputType.mjs
				function(e, t, n, r, i) {
					return e || t || n || r || i ? void 0 : "hidden";
				})(B !== as, U, u, m, _),
				autoComplete: u,
				value: Se,
				disabled: H,
				required: m && !(b && Ce),
				readOnly: f,
				ref: dt,
				style: U ? gm : _m,
				onInvalid: w4,
				tabIndex: -1,
				"aria-hidden": !0,
				suppressHydrationWarning: !0
			}),
			pt
		]
	});
}
function ew(e) {
	let t = p.useContext(TC);
	return t === null ? /*#__PURE__*/ (0, Y.jsx)(EC, { ...e }) : /*#__PURE__*/ (0, Y.jsx)(t.Root, {
		...e,
		filterOptions: t.options
	});
}
var tw = "data-popup-side";
// node_modules/@base-ui/react/select/filter-root/SelectFilterContext.mjs
m();
var nw = /*#__PURE__*/ p.createContext(null);
function rw() {
	let e = p.useContext(nw);
	return p.useContext(sC)?.context.filterable ? e : null;
}
function iw() {
	return ss;
}
// node_modules/@base-ui/react/select/trigger/SelectTrigger.mjs
m();
var aw = 400, ow = {
	...po,
	...o4,
	popupSide: (e) => e ? { [tw]: e } : null,
	value: () => null
}, sw = /*#__PURE__*/ p.forwardRef(function(e, t) {
	let { render: n, className: r, id: i, disabled: a = !1, nativeButton: o = !0, style: s, ...c } = e, { setTouched: l, validationMode: u, validation: d, state: f, disabled: m } = f4(), { labelId: h } = y4(), g = uC(), _ = g.useState("readOnly"), v = g.useState("required"), y = p.useContext(lC), b = m || y || a, x = g.useState("open"), S = g.useState("mounted"), C = g.useState("selectedValue"), w = g.useState("triggerProps", !0), T = g.useState("positionerElement"), E = g.useState("listElement"), D = g.useState("popupSide"), O = g.useState("id"), k = g.useState("labelId"), A = g.useState("hasSelectedValue"), j = S && T ? D : null, M = i ?? O, N = (
	// node_modules/@base-ui/react/utils/resolveAriaLabelledBy.mjs
	function(e, t) {
		return e ?? t;
	})(h, k);
	x4({ id: i });
	let P = lm(T), F = p.useRef(null), I = p4(b, F), { getButtonProps: L, buttonRef: R } = wo({
		disabled: b,
		native: o
	}), z = g.useStateSetter("triggerElement"), B = pm(), V = pm(), H = p.useRef(as);
	p.useEffect(() => {
		if (x) return V.start(aw, () => {
			g.context.selectionRef.current.allowUnselectedMouseUp = !0, g.context.selectionRef.current.allowSelectedMouseUp = !0;
		}), () => {
			V.clear(), H.current();
		};
		g.context.selectionRef.current = {
			allowSelectedMouseUp: !1,
			allowUnselectedMouseUp: !1,
			dragY: 0
		};
	}, [
		x,
		g,
		V
	]);
	let U = (rw()?.useTriggerProps ?? iw)(), W = Si(w, {
		id: M,
		role: "combobox",
		"aria-expanded": x,
		"aria-haspopup": "listbox",
		"aria-controls": x ? E?.id ?? So(T)?.id : void 0,
		"aria-labelledby": N,
		"aria-readonly": _ || void 0,
		"aria-required": v || void 0,
		tabIndex: b ? -1 : 0,
		onFocus(e) {
			I(!0), x && g.context.alignItemWithTriggerActiveRef.current && g.setOpen(!1, El(tu, e.nativeEvent)), B.start(0, () => {
				g.set("forceMounted", !0);
			});
		},
		onBlur(e) {
			Q(T, e.relatedTarget) || (l(!0), I(!1), u === "onBlur" && d.commit(C));
		},
		onMouseDown(e) {
			if (x) return;
			let t = ya(e.currentTarget);
			H.current(), H.current = $(t, "mouseup", function(e) {
				if (!F.current) return;
				let t = Sa(e);
				Q(F.current, t) || Q(P.current, t) || d2(e, F.current) || g.setOpen(!1, El(du, e));
			}, { once: !0 });
		}
	}, U, c, L), G = d.getValidationProps(b, W);
	G.role = "combobox";
	let K = {
		...f,
		open: x,
		disabled: b,
		value: C,
		readOnly: _,
		popupSide: j,
		placeholder: !A
	};
	return cs("button", e, {
		ref: [
			t,
			F,
			R,
			z
		],
		state: K,
		stateAttributesMapping: ow,
		props: G
	});
});
// node_modules/@base-ui/react/select/value/SelectValue.mjs
m();
var cw = { value: () => null }, lw = /*#__PURE__*/ p.forwardRef(function(e, t) {
	let { className: n, render: r, children: i, placeholder: a, style: o, ...s } = e, c = uC(), l = c.useState("selectedValue"), u = c.useState("items"), d = c.useState("itemToStringLabel"), f = c.useState("hasSelectedValue"), m = !f && a != null && i == null, h = c.useState("hasNullItemLabel", m), g = {
		value: l,
		placeholder: !f
	}, _ = null;
	return _ = typeof i == "function" ? i(l) : i ?? (m && !h ? a : Array.isArray(l) ? function(e, t, n) {
		let r = [];
		return e.forEach((e, i) => {
			i > 0 && r.push(", "), r.push(/*#__PURE__*/ (0, Y.jsx)(p.Fragment, { children: y2(e, t, n) }, i));
		}), r;
	}(l, u, d) : y2(l, u, d)), cs("span", e, {
		state: g,
		ref: [t, c.context.valueRef],
		props: [{ children: _ }, s],
		stateAttributesMapping: cw
	});
});
// node_modules/@base-ui/react/select/icon/SelectIcon.mjs
m();
var uw = /*#__PURE__*/ p.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, ...a } = e;
	return cs("span", e, {
		state: { open: uC().useState("open") },
		ref: t,
		props: [{
			"aria-hidden": !0,
			children: "▼"
		}, a],
		stateAttributesMapping: fo
	});
});
// node_modules/@base-ui/react/select/portal/SelectPortal.mjs
m();
var dw = /*#__PURE__*/ p.forwardRef(function(e, t) {
	let n = uC(), r = n.useState("mounted"), i = n.useState("forceMounted");
	return r || i ? /*#__PURE__*/ (0, Y.jsx)(og, {
		ref: t,
		...e
	}) : null;
});
// node_modules/@base-ui/react/select/positioner/SelectPositionerContext.mjs
m();
var fw = /*#__PURE__*/ p.createContext(void 0);
function pw() {
	let e = p.useContext(fw);
	if (!e) throw Error(ra(59));
	return e;
}
// node_modules/@base-ui/react/select/positioner/SelectPositioner.mjs
m();
var mw = { position: "fixed" }, hw = /*#__PURE__*/ p.forwardRef(function(e, t) {
	let { anchor: n, className: r, render: i, positionMethod: a, side: o, align: s, sideOffset: c, alignOffset: l, collisionBoundary: u, collisionPadding: d, arrowPadding: f, sticky: m, disableAnchorTracking: h, alignItemWithTrigger: g = !0, collisionAvoidance: _ = Th, style: v, ...y } = e, b = uC(), x = function() {
		let e = p.useContext(cC);
		if (e === null) throw Error(ra(60));
		return e;
	}(), { filterable: S } = b.context, C = !S && g, w = b.useState("open"), T = b.useState("mounted"), E = b.useState("modal"), D = b.useState("openMethod"), O = b.useState("instantType"), k = b.useState("positionerElement"), A = b.useState("triggerElement"), j = b.useState("transitionStatus"), [M, N] = p.useState(C), P = T && M && D !== "touch";
	!T && M !== C && N(C), p.useImperativeHandle(b.context.alignItemWithTriggerActiveRef, () => P), sv((P || E) && w, D === "touch", k, A);
	let F = C0({
		anchor: n,
		interactionStore: b,
		positionMethod: a,
		mounted: T,
		side: o,
		sideOffset: c,
		align: s,
		alignOffset: l,
		arrowPadding: f,
		collisionBoundary: u,
		collisionPadding: d,
		sticky: m,
		disableAnchorTracking: h ?? P,
		collisionAvoidance: _,
		keepMounted: !0
	}), I = P ? "none" : F.side, L = P ? mw : F.positionerStyles, R = {
		open: w,
		side: I,
		align: F.align,
		anchorHidden: F.anchorHidden,
		instant: O
	};
	Z(() => {
		b.set("popupSide", F.side);
	}, [b, F.side]);
	let z = T0(e, R, {
		styles: L,
		transitionStatus: j,
		props: y,
		refs: [t, b.useStateSetter("positionerElement")],
		hidden: !T,
		inert: !w
	}), { valuesRef: B, itemTextRefsRef: V } = b.context, H = b.useStateSetter("itemValues"), U = p.useRef(os), W = X((e) => {
		let t = b.state.itemValues, n = U.current, r = [...e.keys()];
		U.current = r;
		let i = n.length !== r.length || r.some((e, t) => e !== n[t]), a = [...e.values()], o = a.map((e) => e.value), s = a.map((e) => e.textRef), { value: c, multiple: l } = x, { isItemEqualToValue: u } = b.context, d = (e, n) => n >= t.length || !pC(e, t[n], u), f = t.length !== o.length || o.some(d), p = o.some((e, t) => d(e, t) && hC([e], c, u, l) !== null);
		if (B.current = o, V.current = s, p ? b.update({
			itemValues: o,
			selectionAnchor: c
		}) : f && H(o), b.context.syncHighlight(), !S) {
			if (i && n.length !== 0) {
				let e = El(tu), t = (e) => mC(o, e, u) !== -1;
				if (!l && c != null && !t(c)) {
					let n = b.context.initialValueRef.current, r = n != null && t(n) ? n : null;
					b.context.setValue(r, e);
				}
				if (l && Array.isArray(c)) {
					let n = c.filter(t);
					n.length !== c.length && b.context.setValue(n, e);
				}
			}
			if (i && w && P) {
				b.update({
					scrollUpArrowVisible: !1,
					scrollDownArrowVisible: !1
				});
				let e = { height: "" };
				SC(k, e), SC(b.context.popupRef.current, e);
			}
		}
	});
	Z(() => () => {
		B.current = os, V.current = os, U.current = os, H(os);
	}, [
		B,
		V,
		H
	]);
	let G = p.useMemo(() => ({
		...F,
		side: I,
		alignItemWithTriggerActive: P,
		setControlledAlignItemWithTrigger: N
	}), [
		F,
		I,
		P,
		N
	]);
	return /*#__PURE__*/ (0, Y.jsx)(xl, {
		elementsRef: b.context.listRef,
		labelsRef: b.context.labelsRef,
		onMapChange: W,
		children: /*#__PURE__*/ (0, Y.jsxs)(fw.Provider, {
			value: G,
			children: [T && E && /*#__PURE__*/ (0, Y.jsx)(d_, {
				inert: Sf(!w),
				cutout: A
			}), z]
		})
	});
}), 
// node_modules/@base-ui/react/utils/styles.mjs
gw = "base-ui-disable-scrollbar", _w = `.${gw}{scrollbar-width:none}@supports not (scrollbar-width:none){.${gw}::-webkit-scrollbar{display:none}}`, vw = "@supports (-webkit-backdrop-filter:none){@layer{.base-ui-scroll-area-content{--scroll-area-overflow-x-start:initial;--scroll-area-overflow-x-end:initial;--scroll-area-overflow-y-start:initial;--scroll-area-overflow-y-end:initial}}}", yw = {
	className: gw,
	getElement(e) {
		return /*#__PURE__*/ (0, Y.jsx)("style", {
			nonce: e,
			href: gw,
			precedence: "base-ui:low",
			children: _w + vw
		});
	}
}, 
// node_modules/@base-ui/react/select/positioner/SelectPositionerCssVars.mjs
bw = "--transform-origin";
// node_modules/@base-ui/react/select/popup/SelectPopup.mjs
m();
var xw = /*#__PURE__*/ p.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, finalFocus: a, initialFocus: o, ...s } = e, c = uC(), l = c.useState("multiple"), u = c.useState("readOnly"), d = c.useState("highlightItemOnHover"), { side: f, align: m, alignItemWithTriggerActive: h, isPositioned: g, setControlledAlignItemWithTrigger: _ } = pw(), v = Cg(!0) != null, y = dp(), { nonce: b, disableStyleElements: x } = p.useContext(sd) ?? cd, S = c.useState("id"), C = c.useState("open"), w = c.useState("openMethod"), T = c.useState("instantType"), E = c.useState("mounted"), D = c.useState("popupProps"), O = c.useState("transitionStatus"), k = c.useState("triggerElement"), A = c.useState("positionerElement"), j = c.useState("listElement"), M = p.useRef(!1), N = p.useRef(!1), P = p.useRef({}), F = ep(), I = X((e) => {
		if (!A || !c.context.popupRef.current || !N.current) return;
		let t = A.style.top === "0px", n = A.style.bottom === "0px";
		if (M.current || !h || !t && !n) {
			c.context.handleScrollArrowVisibility(e);
			return;
		}
		let r = ww(A), i = A.getBoundingClientRect().height / r.y, a = ya(A), o = _r(A), s = o.getComputedStyle(A), l = parseFloat(s.marginTop), u = parseFloat(s.marginBottom), d = Cw(o.getComputedStyle(c.context.popupRef.current)), f = Math.min(a.documentElement.clientHeight - l - u, d), p = e.scrollTop, m = CC(e), g = null, _ = (e) => {
			A.style.height = `${e}px`;
		}, v = t ? m - p : p, y = Math.min(i + v, f);
		if (v <= 1) {
			let n = bC(v, 0, f - i);
			n > 0 && _(i + n), e.scrollTop = t ? m : 0, f - (i + n) <= 1 && (M.current = !0), c.context.handleScrollArrowVisibility(e);
			return;
		}
		f - y > 1 ? g = t ? 1e400 : 0 : n && p < m && (g = p - (v - (i + v - f)));
		let b = Math.ceil(y);
		if (b !== 0 && _(b), g != null) {
			let t = bC(g, 0, CC(e));
			Math.abs(e.scrollTop - t) > 1 && (e.scrollTop = t);
		}
		b >= f - 1 && (M.current = !0), c.context.handleScrollArrowVisibility(e);
	});
	p.useImperativeHandle(c.context.scrollHandlerRef, () => I, [I]), sp({
		open: C,
		ref: c.context.popupRef,
		onComplete() {
			C && c.context.onOpenChangeComplete?.(!0);
		}
	});
	let L = {
		open: C,
		transitionStatus: O,
		side: f,
		align: m,
		instant: T
	};
	Z(() => {
		A && c.context.popupRef.current && !Object.keys(P.current).length && (P.current = {
			top: A.style.top || "0",
			left: A.style.left || "0",
			right: A.style.right,
			height: A.style.height,
			bottom: A.style.bottom,
			minHeight: A.style.minHeight,
			maxHeight: A.style.maxHeight,
			marginTop: A.style.marginTop,
			marginBottom: A.style.marginBottom
		});
	}, [c, A]), Z(() => {
		C || h || (N.current = !1, M.current = !1, SC(A, P.current));
	}, [
		C,
		h,
		A
	]), Z(() => {
		let e = c.context.popupRef.current;
		if (!C || !k || !A || !e || h && !g || c.state.transitionStatus === "ending") return;
		if (N.current = !0, e.style.removeProperty(bw), !h) {
			F.request(() => c.context.handleScrollArrowVisibility(j || e));
			return;
		}
		let t = function(e) {
			let { style: t } = e, n = {};
			for (let [e, r] of Ew) n[e] = t.getPropertyValue(e), t.setProperty(e, r, "important");
			return () => {
				for (let [e] of Ew) {
					let r = n[e];
					r ? t.setProperty(e, r) : t.removeProperty(e);
				}
			};
		}(e);
		try {
			let { selectedIndex: t } = c.state, n = t === null ? null : c.context.itemTextRefsRef.current[t]?.current ?? null;
			n?.isConnected || (n = !c.select("hasSelectedValue") && c.context.firstItemTextRef.current?.isConnected ? c.context.firstItemTextRef.current : null);
			let r = c.context.valueRef.current, i = _r(A), a = i.getComputedStyle(A), o = i.getComputedStyle(e), s = ya(k), l = ww(k), u = Tw(k.getBoundingClientRect(), l), f = Tw(A.getBoundingClientRect(), l), p = u.height, m = j || e, h = m.scrollHeight, g = parseFloat(o.borderBottomWidth), v = parseFloat(a.marginTop) || 10, b = parseFloat(a.marginBottom) || 10, x = parseFloat(a.minHeight) || 100, S = Cw(o), C = s.documentElement.clientHeight - v - b, w = s.documentElement.clientWidth, T = C - u.bottom + p, E, D = y === "rtl" ? u.right - f.width : u.left, O = 0;
			if (n && r) {
				let e = Tw(r.getBoundingClientRect(), l);
				E = Tw(n.getBoundingClientRect(), l), D = f.left + (y === "rtl" ? e.right - E.right : e.left - E.left);
				let t = e.top - u.top + e.height / 2;
				O = E.top - f.top + E.height / 2 - t;
			}
			let N = T + O + b + g, F = Math.min(C, N), I = C - v - b, L = N - F, R = w - 5;
			A.style.left = `${bC(D, 5, R - f.width)}px`, A.style.height = `${F}px`, A.style.maxHeight = "none", A.style.marginTop = `${v}px`, A.style.marginBottom = `${b}px`, e.style.height = "100%";
			let z = CC(m), B = L >= z - 1;
			B && (F = Math.min(C, f.height) - (L - z));
			let V = u.top < 20 || u.bottom > C - 20 || Math.ceil(F) + 1 < Math.min(h, x), H = (i.visualViewport?.scale ?? 1) !== 1 && ga;
			if (V || H) {
				SC(A, P.current), _(!1);
				return;
			}
			let U = Math.max(x, F);
			if (B) {
				let e = Math.max(0, C - N);
				A.style.top = f.height >= I ? "0" : `${e}px`, A.style.height = `${F}px`, m.scrollTop = CC(m);
			} else A.style.bottom = "0", m.scrollTop = L;
			if (E) {
				let t = f.top, n = f.height, r = E.top + E.height / 2, i = bC(n > 0 ? (r - t) / n * 100 : 50, 0, 100);
				e.style.setProperty(bw, `50% ${i}%`);
			}
			(U === C || F >= S) && (M.current = !0), c.context.handleScrollArrowVisibility(m), d && c.state.selectedIndex === null && c.state.activeIndex === null && c.context.listRef.current[0] != null && c.set("activeIndex", 0);
		} finally {
			t();
		}
	}, [
		c,
		C,
		A,
		k,
		h,
		_,
		F,
		j,
		d,
		y,
		g
	]), p.useEffect(() => !h || !A || !C ? void 0 : $(_r(A), "resize", function(e) {
		c.setOpen(!1, El(_u, e));
	}), [
		c,
		h,
		A,
		C
	]);
	let R = {
		...j ? { role: "presentation" } : {
			role: "listbox",
			"aria-multiselectable": l || void 0,
			"aria-readonly": u || void 0,
			id: `${S}-list`
		},
		onKeyDown(e) {
			v && gf.has(e.key) && e.stopPropagation();
		},
		onScroll(e) {
			j || I(e.currentTarget);
		},
		...h && { style: j ? { height: "100%" } : wC },
		className: !j && h ? yw.className : void 0
	}, z = cs("div", e, {
		ref: [
			t,
			c.context.popupRef,
			c.useStateSetter("popupElement")
		],
		state: L,
		stateAttributesMapping: ho,
		props: [
			D,
			R,
			wg(O),
			s
		]
	});
	return /*#__PURE__*/ (0, Y.jsxs)(p.Fragment, { children: [!x && yw.getElement(b), /*#__PURE__*/ (0, Y.jsx)(pg, {
		store: c,
		modal: !1,
		disabled: !E,
		openInteractionType: w,
		initialFocus: o,
		returnFocus: a,
		restoreFocus: !0,
		previousFocusableElement: k,
		children: z
	})] });
}), Sw = /*#__PURE__*/ p.forwardRef(function(e, t) {
	let n = rw()?.Popup ?? xw;
	return /*#__PURE__*/ (0, Y.jsx)(n, {
		...e,
		ref: t
	});
});
function Cw(e) {
	let t = e.maxHeight;
	return t.endsWith("px") && parseFloat(t) || 1e400;
}
function ww(e) {
	return l1.getScale(e);
}
function Tw(e, t) {
	return Ed({
		x: e.x / t.x,
		y: e.y / t.y,
		width: e.width / t.x,
		height: e.height / t.y
	});
}
var Ew = [
	["transform", "none"],
	["scale", "1"],
	["translate", "0 0"]
];
// node_modules/@base-ui/react/select/list/SelectList.mjs
m();
var eT = /*#__PURE__*/ p.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, ...a } = e, o = uC(), s = o.useState("multiple"), c = o.useState("readOnly"), { alignItemWithTriggerActive: l } = pw(), u = o.useState("hasScrollArrows"), d = o.useState("openMethod"), f = {
		id: `${o.useState("id")}-list`,
		role: "listbox",
		"aria-multiselectable": s || void 0,
		"aria-readonly": c || void 0,
		onScroll(e) {
			o.context.scrollHandlerRef.current?.(e.currentTarget);
		},
		...l && { style: wC },
		className: u && d !== "touch" ? yw.className : void 0
	};
	return cs("div", e, {
		ref: [t, o.useStateSetter("listElement")],
		props: [f, a]
	});
}), tT = /*#__PURE__*/ p.forwardRef(function(e, t) {
	let n = rw()?.List ?? eT;
	return /*#__PURE__*/ (0, Y.jsx)(n, {
		...e,
		ref: t
	});
});
// node_modules/@base-ui/react/select/item/SelectItemContext.mjs
m();
var nT = /*#__PURE__*/ p.createContext(void 0);
function rT() {
	let e = p.useContext(nT);
	if (!e) throw Error(ra(57));
	return e;
}
// node_modules/@base-ui/react/select/item/SelectItem.mjs
m();
var iT = /*#__PURE__*/ p.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, value: a = null, label: o, disabled: s = !1, nativeButton: c = !1, ...l } = e, u = p.useRef(null), d = rd({
		guess: !0,
		label: o,
		textRef: u,
		metadata: p.useMemo(() => ({
			value: a,
			textRef: u
		}), [a])
	}), f = uC(), { props: m, multiple: h, disabled: g, readOnly: _, isItemEqualToValue: v } = f.useState("itemRoot"), y = g || s, b = f.useState("isActive", d.index), x = f.useState("isActiveWhileOpen", d.index), S = f.useState("isSelected", a), C = d.index, w = p.useRef(null), T = p.useRef("mouse"), E = p.useRef(!1), { getButtonProps: D, buttonRef: O } = wo({
		disabled: y,
		focusableWhenDisabled: !0,
		native: c,
		composite: !0
	}), k = {
		disabled: y,
		selected: S,
		highlighted: b
	};
	function A() {
		f.context.selectionRef.current.dragY = 0;
	}
	let j = {
		role: "option",
		"aria-selected": S,
		tabIndex: x ? 0 : -1,
		onKeyDown(e) {
			f.set("activeIndex", C), e.key === " " && f.context.typingRef.current && e.preventDefault();
		},
		onClick(e) {
			let t = T.current !== "touch", n = e.nativeEvent.pointerType, r = t && tf(e.nativeEvent) && (n !== void 0 || b), i = !f.context.filterable && t && !r && !E.current;
			E.current = !1, y || i || function(e) {
				if (g || _) return;
				let t = f.state.selectedValue;
				if (h) {
					let n = Array.isArray(t) ? t : [], r = S ? function(e, t, n) {
						return e.filter((e) => !pC(t, e, n));
					}(n, a, v) : [...n, a];
					f.context.setValue(r, El(au, e), { value: a });
				} else f.context.setValue(a, El(au, e)), f.setOpen(!1, El(au, e));
			}(e.nativeEvent);
		},
		onPointerEnter(e) {
			T.current = e.pointerType;
		},
		onPointerMove(e) {
			if (e.pointerType === "mouse" && e.buttons === 1) {
				let t = f.context.selectionRef.current;
				t.dragY += e.movementY, t.dragY ** 2 >= 64 && (t.allowUnselectedMouseUp = !0);
			}
		},
		onPointerDown(e) {
			T.current = e.pointerType, E.current = !0, A();
		},
		onMouseUp(e) {
			if (A(), y || T.current === "touch" || E.current) return;
			let t = f.context.selectionRef.current;
			(S ? t.allowSelectedMouseUp : t.allowUnselectedMouseUp) && (E.current = !0, f.context.filterable || w.current?.focus({ preventScroll: !0 }), w.current && Co(w.current, e, {
				detail: 1,
				pointerType: "mouse"
			}), E.current = !1);
		}
	}, M = cs("div", e, {
		ref: [
			O,
			t,
			d.ref,
			w
		],
		state: k,
		props: [
			m,
			j,
			l,
			D
		]
	}), N = p.useMemo(() => ({
		selected: S,
		index: C,
		textRef: u
	}), [
		S,
		C,
		u
	]);
	return /*#__PURE__*/ (0, Y.jsx)(nT.Provider, {
		value: N,
		children: M
	});
}), aT = /*#__PURE__*/ p.memo(/*#__PURE__*/ p.forwardRef(function(e, t) {
	let n = rw()?.Item ?? iT;
	return /*#__PURE__*/ (0, Y.jsx)(n, {
		...e,
		ref: t
	});
}));
// node_modules/@base-ui/react/utils/ItemIndicator.mjs
m();
var oT = /*#__PURE__*/ p.memo(/*#__PURE__*/ p.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, keepMounted: a, selected: o, ...s } = e, c = p.useRef(null), { transitionStatus: l, setMounted: u } = cp(o), d = cs("span", e, {
		ref: [t, c],
		state: {
			selected: o,
			transitionStatus: l
		},
		props: [{
			"aria-hidden": !0,
			children: "✔️"
		}, s],
		stateAttributesMapping: io
	});
	return sp({
		batch: !0,
		enabled: !o,
		open: o,
		ref: c,
		onComplete() {
			o || u(!1);
		}
	}), d;
}));
// node_modules/@base-ui/react/select/item-indicator/SelectItemIndicator.mjs
m();
var sT = /*#__PURE__*/ p.forwardRef(function(e, t) {
	let { selected: n } = rT();
	return e.keepMounted || n ? /*#__PURE__*/ (0, Y.jsx)(oT, {
		...e,
		selected: n,
		ref: t
	}) : null;
});
// node_modules/@base-ui/react/select/item-text/SelectItemText.mjs
m();
var cT = /*#__PURE__*/ p.memo(/*#__PURE__*/ p.forwardRef(function(e, t) {
	let { index: n, textRef: r } = rT(), i = uC(), { render: a, className: o, style: s, ...c } = e;
	return cs("div", e, {
		ref: [
			p.useCallback((e) => {
				e && n === 0 && (i.context.firstItemTextRef.current = e);
			}, [i, n]),
			t,
			r
		],
		props: c
	});
}));
// node_modules/@base-ui/react/select/scroll-arrow/SelectScrollArrow.mjs
m();
var lT = /*#__PURE__*/ p.forwardRef(function(e, t) {
	let { render: n, className: r, style: i, direction: a, keepMounted: o, ...s } = e, c = a === "up", l = uC(), { side: u } = pw(), d = c ? "scrollUpArrowVisible" : "scrollDownArrowVisible", f = l.useState(d), m = l.useState("openMethod"), h = f && m !== "touch", g = pm(), _ = p.useRef(null), { mounted: v, transitionStatus: y, setMounted: b } = cp(h);
	Z(() => (l.context.scrollArrowsMountedCountRef.current += 1, l.set("hasScrollArrows", !0), () => {
		--l.context.scrollArrowsMountedCountRef.current, l.context.scrollArrowsMountedCountRef.current === 0 && l.set("hasScrollArrows", !1);
	}), [l]), sp({
		open: h,
		ref: _,
		onComplete() {
			h || b(!1);
		}
	});
	let x = cs("div", e, {
		ref: [t, _],
		state: {
			direction: a,
			visible: h,
			side: u,
			transitionStatus: y
		},
		props: [{
			"aria-hidden": !0,
			children: c ? "▲" : "▼",
			style: { position: "absolute" },
			onMouseMove(e) {
				if (e.movementX === 0 && e.movementY === 0 || g.isStarted()) return;
				function t() {
					let e = l.state.listElement ?? l.context.popupRef.current;
					if (!e) return;
					l.set("activeIndex", null), l.context.handleScrollArrowVisibility(e);
					let n = CC(e), r = xC(e.scrollTop, n), i = r === (c ? 0 : n), a = l.context.listRef.current;
					if (r !== e.scrollTop && (e.scrollTop = r), !i) {
						if (a.length > 0) {
							let t = _.current?.offsetHeight || 0;
							e.scrollTop = function(e, t, n, r, i, a) {
								if (t) {
									let t = 0, r = n + i - 1;
									for (let n = 0; n < e.length; n += 1) {
										let i = e[n];
										if (i && i.offsetTop >= r) {
											t = n;
											break;
										}
									}
									let o = Math.max(0, t - 1), s = e[o];
									return o < t && s ? xC(s.offsetTop - i, a) : 0;
								}
								let o = e.length - 1, s = n + r - i + 1;
								for (let t = 0; t < e.length; t += 1) {
									let n = e[t];
									if (n && n.offsetTop + n.offsetHeight > s) {
										o = Math.max(0, t - 1);
										break;
									}
								}
								let c = Math.min(e.length - 1, o + 1), l = e[c];
								return c > o && l ? xC(l.offsetTop + l.offsetHeight - r + i, a) : a;
							}(a, c, r, e.clientHeight, t, n);
						}
						g.start(40, t);
					}
				}
				l.set("activeIndex", null), g.start(40, t);
			},
			onMouseLeave() {
				g.clear();
			}
		}, s],
		stateAttributesMapping: io
	});
	return v || o ? x : null;
});
// node_modules/@base-ui/react/select/scroll-down-arrow/SelectScrollDownArrow.mjs
m();
var uT = /*#__PURE__*/ p.forwardRef(function(e, t) {
	return /*#__PURE__*/ (0, Y.jsx)(lT, {
		...e,
		ref: t,
		direction: "down"
	});
});
// node_modules/@base-ui/react/select/scroll-up-arrow/SelectScrollUpArrow.mjs
m();
var dT = /*#__PURE__*/ p.forwardRef(function(e, t) {
	return /*#__PURE__*/ (0, Y.jsx)(lT, {
		...e,
		ref: t,
		direction: "up"
	});
});
// src/components/ui/select.tsx
m(), m();
var fT = p.createContext(!1);
function pT({ multiple: e, ...t }) {
	return /* @__PURE__ */ (0, Y.jsx)(fT.Provider, {
		value: !!e,
		children: /* @__PURE__ */ (0, Y.jsx)(ew, {
			multiple: e,
			...t
		})
	});
}
function mT({ className: e, ...t }) {
	return /* @__PURE__ */ (0, Y.jsx)(lw, {
		"data-slot": "select-value",
		className: ol("flex flex-1 text-left", e),
		...t
	});
}
function hT({ className: e, size: t = "default", icon: n, children: r, ...i }) {
	return /* @__PURE__ */ (0, Y.jsxs)(sw, {
		"data-slot": "select-trigger",
		"data-size": t,
		className: ol("flex w-fit items-center justify-between gap-1.5 rounded-lg border border-input bg-transparent py-2 pr-2 pl-2.5 text-sm whitespace-nowrap transition-colors outline-none select-none focus-visible:border-ring disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive data-placeholder:text-muted-foreground data-[size=default]:h-8 data-[size=sm]:h-7 data-[size=sm]:rounded-[min(var(--radius-md),10px)] *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:min-w-0 *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-1.5 dark:bg-input/30 dark:hover:bg-input/50 dark:aria-invalid:border-destructive/50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4", e),
		...i,
		children: [r, /* @__PURE__ */ (0, Y.jsx)(uw, { render: n ?? /* @__PURE__ */ (0, Y.jsx)(ee, { className: "pointer-events-none size-4 text-muted-foreground" }) })]
	});
}
function gT({ className: e, children: t, side: n = "bottom", sideOffset: r = 4, align: i = "start", alignOffset: a = 0, alignItemWithTrigger: o = !1, ...s }) {
	return /* @__PURE__ */ (0, Y.jsx)(dw, {
		"data-acahti-plugin": "mothowl",
		children: /* @__PURE__ */ (0, Y.jsx)(hw, {
			side: n,
			sideOffset: r,
			align: i,
			alignOffset: a,
			alignItemWithTrigger: o,
			className: "isolate z-[60]",
			children: /* @__PURE__ */ (0, Y.jsxs)(Sw, {
				"data-slot": "select-content",
				"data-align-trigger": o,
				className: ol("relative isolate z-50 flex max-h-(--available-height) w-max max-w-[min(28rem,calc(100vw-2rem))] min-w-[max(var(--anchor-width),9rem)] origin-(--transform-origin) flex-col overflow-hidden rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 duration-100 data-[align-trigger=true]:animate-none data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95", e),
				...s,
				children: [
					/* @__PURE__ */ (0, Y.jsx)(yT, {}),
					/* @__PURE__ */ (0, Y.jsx)(_T, { children: t }),
					/* @__PURE__ */ (0, Y.jsx)(bT, {})
				]
			})
		})
	});
}
function _T({ children: e }) {
	return /* @__PURE__ */ (0, Y.jsx)("div", {
		className: "relative min-h-0",
		children: /* @__PURE__ */ (0, Y.jsx)(tT, {
			className: "max-h-(--available-height) overflow-x-hidden overflow-y-auto overscroll-contain p-1",
			children: e
		})
	});
}
function vT({ className: e, children: t, title: n, onPointerEnter: r, ...i }) {
	let a = p.useContext(fT);
	return /* @__PURE__ */ (0, Y.jsxs)(aT, {
		"data-slot": "select-item",
		className: ol("relative flex w-full cursor-default items-center gap-1.5 rounded-md py-1 text-sm outline-hidden select-none focus:bg-accent focus:text-accent-foreground not-data-[variant=destructive]:focus:**:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 *:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2", a ? "px-1.5" : "pr-8 pl-1.5", e),
		title: n,
		onPointerEnter: (e) => {
			n === void 0 && function(e) {
				let t = Array.from(e.querySelectorAll("*")).some((e) => e.scrollWidth > e.clientWidth && getComputedStyle(e).textOverflow === "ellipsis"), n = e.textContent?.trim();
				t && n ? e.title = n : e.removeAttribute("title");
			}(e.currentTarget), r?.(e);
		},
		...i,
		children: [a ? /* @__PURE__ */ (0, Y.jsx)(sT, {
			keepMounted: !0,
			render: (e, t) => {
				let n = { ...e };
				return delete n.children, /* @__PURE__ */ (0, Y.jsx)(t3, {
					...n,
					checked: t.selected,
					tabIndex: -1,
					className: ol("pointer-events-none", n.className)
				});
			}
		}) : /* @__PURE__ */ (0, Y.jsx)(sT, {
			render: /* @__PURE__ */ (0, Y.jsx)("span", { className: "pointer-events-none absolute right-2 flex size-4 items-center justify-center" }),
			children: /* @__PURE__ */ (0, Y.jsx)(G, { className: "pointer-events-none" })
		}), /* @__PURE__ */ (0, Y.jsx)(cT, {
			className: "flex min-w-0 flex-1 items-center gap-2 whitespace-nowrap",
			children: function(e) {
				return p.Children.map(e, (e) => typeof e == "string" || typeof e == "number" ? /* @__PURE__ */ (0, Y.jsx)("span", {
					className: "min-w-0 truncate",
					children: e
				}) : e);
			}(t)
		})]
	});
}
function yT({ className: e, ...t }) {
	return /* @__PURE__ */ (0, Y.jsx)(dT, {
		"data-slot": "select-scroll-up-button",
		className: ol("top-0 z-10 flex w-full cursor-default items-center justify-center bg-popover py-1 [&_svg:not([class*='size-'])]:size-4", e),
		...t,
		children: /* @__PURE__ */ (0, Y.jsx)(ne, {})
	});
}
function bT({ className: e, ...t }) {
	return /* @__PURE__ */ (0, Y.jsx)(uT, {
		"data-slot": "select-scroll-down-button",
		className: ol("bottom-0 z-10 flex w-full cursor-default items-center justify-center bg-popover py-1 [&_svg:not([class*='size-'])]:size-4", e),
		...t,
		children: /* @__PURE__ */ (0, Y.jsx)(ee, {})
	});
}
// src/components/common/table-header.tsx
var xT = "-mx-2 inline-flex h-7 w-auto min-w-0 items-center gap-1.5 rounded-md border-0 bg-transparent px-2 text-xs font-medium text-muted-foreground shadow-none hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring dark:bg-transparent dark:hover:bg-muted";
function ST(e) {
	let { label: t, active: n, summary: r, children: i } = e, a = n && r ? `${t}: ${r}` : t, o = /* @__PURE__ */ (0, Y.jsxs)(Y.Fragment, { children: [/* @__PURE__ */ (0, Y.jsx)(hT, {
		size: "sm",
		className: ol(xT, n && "bg-accent text-foreground"),
		"aria-label": a,
		title: a,
		icon: /* @__PURE__ */ (0, Y.jsx)(me, {
			"aria-hidden": !0,
			className: ol("size-3.5", n && "fill-current/20")
		}),
		children: /* @__PURE__ */ (0, Y.jsxs)(mT, { children: [/* @__PURE__ */ (0, Y.jsx)("span", { children: t }), n && r ? /* @__PURE__ */ (0, Y.jsxs)("span", {
			className: "max-w-28 truncate font-normal",
			children: ["· ", r]
		}) : null] })
	}), /* @__PURE__ */ (0, Y.jsx)(gT, { children: i })] });
	return e.multiple ? /* @__PURE__ */ (0, Y.jsx)(pT, {
		multiple: !0,
		value: e.value,
		onValueChange: (t) => e.onValueChange(Array.isArray(t) ? t.map(String) : []),
		children: o
	}) : /* @__PURE__ */ (0, Y.jsx)(pT, {
		value: e.value,
		onValueChange: (t) => {
			t != null && e.onValueChange(String(t));
		},
		children: o
	});
}
var CT = "__all__";
function wT({ label: e, allLabel: t, value: n, options: r, onChange: i }) {
	let a = r.find((e) => e.value === n), o = n && !a ? [...r, {
		value: n,
		label: n
	}] : r;
	return /* @__PURE__ */ (0, Y.jsxs)(ST, {
		label: e,
		value: n || CT,
		active: !!n,
		summary: a?.label ?? n,
		onValueChange: (e) => i(e === CT ? "" : e),
		children: [/* @__PURE__ */ (0, Y.jsx)(vT, {
			value: CT,
			children: t
		}), o.map((e) => /* @__PURE__ */ (0, Y.jsxs)(vT, {
			value: e.value,
			children: [
				e.icon,
				/* @__PURE__ */ (0, Y.jsx)("span", {
					className: "min-w-0 flex-1 truncate",
					children: e.label
				}),
				e.count === void 0 ? null : /* @__PURE__ */ (0, Y.jsx)("span", {
					className: "pl-3 text-xs text-muted-foreground tabular-nums",
					children: e.count
				})
			]
		}, e.value))]
	});
}
function TT({ label: e, direction: t, onToggle: n, ariaLabel: r, className: i }) {
	let a = t === "asc" ? L : t === "desc" ? j : N;
	return /* @__PURE__ */ (0, Y.jsxs)("button", {
		type: "button",
		className: ol(xT, t && "text-foreground", i),
		onClick: n,
		"aria-label": r,
		children: [e, /* @__PURE__ */ (0, Y.jsx)(a, {
			"aria-hidden": !0,
			className: ol("size-3.5", !t && "opacity-50")
		})]
	});
}
// src/components/dashboardblocks/table.tsx
m();
function ET({ caption: e, children: t, className: n, density: r = "default", scroll: i = !0, ...a }) {
	let o = (0, p.useId)(), [s, c] = function() {
		let e = (0, p.useRef)(null), [t, n] = (0, p.useState)(!1);
		return (0, p.useEffect)(() => {
			let t = e.current;
			if (!t) return;
			let r = new ResizeObserver(() => {
				t.style.setProperty("--data-table-visible-width", `${t.clientWidth}px`), n(t.scrollWidth > t.clientWidth);
			});
			return r.observe(t), t.firstElementChild && r.observe(t.firstElementChild), () => r.disconnect();
		}, []), [e, t];
	}(), [l, u] = function() {
		let e = (0, p.useRef)(null), [t, n] = (0, p.useState)(!1);
		return (0, p.useEffect)(() => {
			let t = e.current;
			if (!t) return;
			let r = t.parentElement;
			for (; r && !/(auto|scroll)/.test(getComputedStyle(r).overflowY);) r = r.parentElement;
			let i = new IntersectionObserver(([e]) => {
				e && n(e.boundingClientRect.top < (e.rootBounds?.top ?? 0));
			}, {
				root: r,
				threshold: [0, 1]
			});
			return i.observe(t), () => i.disconnect();
		}, []), [e, t];
	}(), d = /* @__PURE__ */ (0, Y.jsxs)("table", {
		role: "table",
		"data-slot": "data-table",
		className: ol("w-full border-collapse text-sm", r === "compact" && "[--data-table-cell-height:auto] [--data-table-cell-py:0.625rem] [--data-table-head-height:2rem]", n),
		...a,
		children: [e && /* @__PURE__ */ (0, Y.jsx)("caption", {
			id: o,
			className: "sr-only",
			children: e
		}), t]
	});
	return /* @__PURE__ */ (0, Y.jsxs)("div", {
		className: "relative w-full",
		children: [
			/* @__PURE__ */ (0, Y.jsx)("div", {
				ref: l,
				"aria-hidden": !0,
				className: "h-0"
			}),
			u && !(i && c) ? /* @__PURE__ */ (0, Y.jsxs)("div", {
				"aria-hidden": !0,
				className: "pointer-events-none sticky top-0 z-40 h-0",
				children: [
					/* @__PURE__ */ (0, Y.jsx)("div", { className: "bg-card absolute top-0 left-0 size-2" }),
					/* @__PURE__ */ (0, Y.jsx)("div", { className: "bg-card absolute top-0 right-0 size-2" }),
					/* @__PURE__ */ (0, Y.jsx)("div", { className: "absolute inset-x-0 top-0 h-2.5 rounded-t-lg border-x border-t" })
				]
			}) : null,
			/* @__PURE__ */ (0, Y.jsx)("div", {
				ref: i ? s : void 0,
				"data-slot": "data-table-container",
				role: i && c && e ? "region" : void 0,
				"aria-labelledby": i && c && e ? o : void 0,
				tabIndex: i && c ? 0 : void 0,
				className: ol("bg-card relative isolate w-full rounded-lg border border-border", i && c ? "focus-visible:ring-ring/50 overflow-x-auto outline-none focus-visible:ring-3 focus-visible:ring-inset" : "overflow-clip"),
				children: d
			})
		]
	});
}
function eE({ className: e, ...t }) {
	return /* @__PURE__ */ (0, Y.jsx)("thead", {
		role: "rowgroup",
		className: e,
		...t
	});
}
function tE(e) {
	return /* @__PURE__ */ (0, Y.jsx)("tbody", {
		role: "rowgroup",
		...e
	});
}
var nE = "has-data-[slot=data-table-row-trigger]:hover:bg-muted/50 has-data-[slot=data-table-row-trigger]:relative has-data-[slot=data-table-row-trigger]:[&_:is(a,button,input,select,textarea,[role=checkbox]):not([data-slot=data-table-row-trigger])]:relative has-data-[slot=data-table-row-trigger]:[&_:is(a,button,input,select,textarea,[role=checkbox]):not([data-slot=data-table-row-trigger])]:z-10 transition-colors";
function rE({ className: e, highlighted: t, ...n }) {
	return /* @__PURE__ */ (0, Y.jsx)("tr", {
		role: "row",
		"data-highlighted": t || void 0,
		className: ol("group/data-table-row data-[state=selected]:bg-muted/50 data-highlighted:bg-muted/50 hover:bg-muted/40 border-b border-border last:border-b-0", nE, e),
		...n
	});
}
var iE = "first:ps-[var(--data-table-inset,0.75rem)] last:pe-[var(--data-table-inset,0.75rem)]", aE = "sticky start-0 z-10 bg-[var(--data-table-surface,var(--color-background))] transition-colors group-data-highlighted/data-table-row:bg-[color-mix(in_oklab,var(--color-muted)_50%,var(--data-table-surface,var(--color-background)))] group-data-[state=selected]/data-table-row:bg-[color-mix(in_oklab,var(--color-muted)_50%,var(--data-table-surface,var(--color-background)))] group-hover/data-table-row:bg-[color-mix(in_oklab,var(--color-muted)_50%,var(--data-table-surface,var(--color-background)))]", oE = {
	center: "text-center",
	end: "text-end",
	start: "text-start"
};
function sE({ align: e = "start", className: t, sticky: n = !1, ...r }) {
	return /* @__PURE__ */ (0, Y.jsx)("th", {
		role: "columnheader",
		scope: "col",
		className: ol("text-muted-foreground bg-card sticky top-0 z-20 h-[var(--data-table-head-height,2.25rem)] px-3 align-middle text-xs font-medium whitespace-nowrap shadow-[inset_0_-1px_0_var(--color-border)]", iE, oE[e], n && ol(aE, "z-30 bg-card"), t),
		...r
	});
}
function cE({ align: e = "start", primary: t = !1, truncate: n = !1 }) {
	return ol("h-[var(--data-table-cell-height,2.75rem)] whitespace-nowrap px-3 py-[var(--data-table-cell-py,0.5rem)] align-middle", iE, oE[e], e === "end" && "whitespace-nowrap tabular-nums", n && "w-full max-w-0 min-w-32 truncate", t && "font-medium");
}
function lE({ align: e, className: t, primary: n, truncate: r, ...i }) {
	return /* @__PURE__ */ (0, Y.jsx)("td", {
		role: "cell",
		className: ol(cE({
			align: e,
			primary: n,
			truncate: r
		}), t),
		...i
	});
}
function uE({ align: e, className: t, primary: n, sticky: r = !1, truncate: i, ...a }) {
	return /* @__PURE__ */ (0, Y.jsx)("th", {
		role: "rowheader",
		scope: "row",
		className: ol("font-normal", cE({
			align: e,
			primary: n,
			truncate: i
		}), r && aE, t),
		...a
	});
}
// src/components/dashboardblocks/data-table.tsx
var dE = /* @__PURE__ */ function(e) {
	return /* @__PURE__ */ xx(e, 0);
}({
	autoRemove: (e) => !e?.length,
	filter: (e, t) => {
		let n = new Set(t.map(String));
		return Array.isArray(e) ? e.some((e) => n.has(String(e))) : n.has(String(e));
	}
}), fE = {
	columnFacetingFeature: g8,
	columnFilteringFeature: lx,
	columnMeta: {},
	columnVisibilityFeature: yx,
	facetedRowModel: (e, t) => {
		let n = e;
		return h6({
			feature: "columnFacetingFeature",
			table: n,
			fnName: "createFacetedRowModel",
			memoDeps: () => [
				n.getPreFilteredRowModel(),
				n.atoms.columnFilters?.get(),
				n.atoms.globalFilter?.get(),
				n.getFilteredRowModel()
			],
			fn: (e, r, i, a) => function(e, t, n, r, i, a) {
				let o = a != null && a !== "";
				if (!n.rows.length || !i?.length && !o) return n;
				let s = [];
				if (i) for (let e = 0; e < i.length; e++) {
					let n = i[e].id;
					n !== t && s.push(n);
				}
				if (o && t !== "__global__" && s.push("__global__"), !s.length) return n;
				let c = s.length === (i?.length ?? 0) + Number(o), l = e._filteredClean;
				return c && l && !l[0].dirty && l[1] === r ? r : xS(n.rows, s, e);
			}(n, t, e, a, r, i)
		});
	},
	facetedUniqueValues: (e, t) => {
		let n = e;
		return h6({
			feature: "columnFacetingFeature",
			table: n,
			fnName: "table.getFacetedUniqueValues",
			memoDeps: () => [(
			// node_modules/@tanstack/table-core/dist/features/column-faceting/facetedValues.js
			function(e, t) {
				if (t === "__global__") return b6(e, "getGlobalFacetedRowModel", h8).flatRows;
				let n = e.getColumn(t);
				return n ? b6(n, "getFacetedRowModel", p8, e).flatRows : e.getPreFilteredRowModel().flatRows;
			})(n, t)],
			fn: (e) => function(e, t, n) {
				let r = t === "__global__" ? e.getAllLeafColumns().filter(T6).map((e) => e.id) : [t], i = /* @__PURE__ */ new Map(), a = (e) => {
					i.set(e, (i.get(e) ?? 0) + 1);
				}, o = r.map((t) => {
					let n = e.getColumn(t);
					return n?.accessorFn && !n.columnDef.getUniqueValues && bb(n);
				});
				for (let t = 0; t < n.length; t++) {
					let i = n[t], s = i.getUniqueValues === e._coreGetUniqueValues && i.getValue === e._coreGetValue;
					for (let e = 0; e < r.length; e++) {
						let t = r[e], n = s && o[e];
						if (n && !i._valuesCache[yb]?.[t]) {
							a(n(i));
							continue;
						}
						let c = i.getUniqueValues(t);
						if (c) for (let e = 0; e < c.length; e++) a(c[e]);
					}
				}
				return i;
			}(n, t, e)
		});
	},
	filterFns: {
		...s5,
		oneOf: dE
	},
	filteredRowModel: (e) => {
		let t = e;
		return h6({
			feature: "columnFilteringFeature",
			table: t,
			fnName: "table.getFilteredRowModel",
			memoDeps: () => [
				t.getPreFilteredRowModel(),
				t.atoms.columnFilters?.get(),
				t.atoms.globalFilter?.get()
			],
			fn: () => function(e) {
				let t = e.getPreFilteredRowModel(), n = e.atoms.columnFilters?.get(), r = e.atoms.globalFilter?.get(), i = r != null && r !== "", a = e;
				a._filteredClean = void 0;
				let o = t.flatRows, s = e._rowPrototype;
				if (s && !s._hasFilterAccessors && ax(s), !t.rows.length || !n?.length && !i) {
					for (let e = 0; e < o.length; e++) {
						let t = o[e];
						t._hasFilterAccessors ? t._filterResults !== void 0 && (t._filterResults = void 0) : (t.columnFilters = n6(), t.columnFiltersMeta = n6());
					}
					return t;
				}
				let c = [], l = [], u = n?.map((e) => e.id) ?? [], d = !0, f = !1;
				if (n) for (let t = 0; t < n.length; t++) {
					let r = n[t], i = ab(e, r.id), a = i && v8(i);
					if (!a) continue;
					r.id === "__global__" && (f = !0);
					let o = wS(a, r.value);
					o.col = i, CS(a, o.meta) || (d = !1), c.push(o), l.push(r.id);
				}
				let p, m = [];
				if (i) {
					let t = function(e) {
						return e.getGlobalFilterFn?.();
					}(e);
					t && (m = e.getAllLeafColumns().filter(T6)).length && (p = wS(t, r), CS(t, p.meta) || (d = !1), u.push("__global__"), l.push("__global__"));
				}
				for (let e = 0; e < c.length; e++) c[e].matcher = rC(c[e], d);
				p && (p.matcher = rC(p, d));
				let h = l.length <= 29 && (!p || !f), g = { dirty: !h }, _ = {
					bits: 1,
					ids: l,
					parent: void 0,
					row: void 0,
					rowMaps: void 0,
					replaced: void 0,
					states: [],
					token: g
				}, v = h && !e.options.filterFromLeafRows && t.rows.length === o.length, y = function(e, t, n, r, i, a, o, s, c) {
					let { token: l } = e, u = t.length, d = r.length, f = a ? i.length : 0, p = sx(e.ids, c), m = [], h = n6(), g = r.map((e) => bb(e.col)), _ = i.map(bb);
					ex(e);
					try {
						for (let c = 0; c < u; c++) {
							let u = t[c];
							s && n[c] !== u && (l.dirty = !0);
							let v = !!u._hasFilterAccessors;
							v ? (e.row = u, e.bits = 1, e.rowMaps = void 0, o || (e.rowMaps = u._filterResults = {
								flags: n6(),
								meta: 0,
								state: e
							})) : (e.row = void 0, l.dirty = !0, u.columnFilters = n6(), u.columnFiltersMeta = n6());
							for (let t = 0; t < d; t++) {
								let n = r[t], i = v ? void 0 : u.columnFilters, a = ES(n, n.col, u, g[t]), o = i ?? e.replaced ?? (e.rowMaps ? e.rowMaps.flags : 0);
								o === 0 ? a !== !0 && a !== !1 ? u.columnFilters[n.col.id] = a : e.bits += a ? 2 << t : 1 << t : (o[n.col.id] = a, e.replaced = void 0);
							}
							if (f) {
								let t = !1;
								for (let e = 0; e < f; e++) if (ES(a, i[e], u, _[e])) {
									t = !0;
									break;
								}
								let n = v ? e.rowMaps ? e.rowMaps.flags : 0 : u.columnFilters;
								n === 0 ? e.bits += t ? 2 << d : 1 << d : (t || n.__global__ !== !0) && (n.__global__ = t);
							}
							v && (e.replaced = void 0, eC(e, u), s && (e.bits & p) === p && (m.push(u), h[u.id] = u));
						}
						e.row = void 0;
					} finally {
						e.row && (e.row.columnFilters, eC(e, e.row)), e.row = e.rowMaps = void 0, ex(void 0);
					}
					return s && !l.dirty ? {
						rows: m,
						flatRows: m.slice(),
						rowsById: h
					} : null;
				}(_, o, t.rows, c, m, p, h, v, u), b = y && !g.dirty ? y : xS(t.rows, u, e);
				return g.dirty || (a._filteredClean = [g, b]), b;
			}(t),
			onAfterUpdate: m6(() => eb(t))
		});
	},
	globalFilteringFeature: x5,
	paginatedRowModel: (e) => {
		let t = e;
		return h6({
			feature: "rowPaginationFeature",
			table: t,
			fnName: "table.getPaginatedRowModel",
			memoDeps: () => [
				t.getPrePaginatedRowModel(),
				t.atoms.pagination?.get(),
				t.options.paginateExpandedRows ? void 0 : t.atoms.expanded?.get()
			],
			fn: () => function(e) {
				let t = e.getPrePaginatedRowModel(), n = e.atoms.pagination?.get();
				if (!t.rows.length) return t;
				let { pageSize: r, pageIndex: i } = n ?? w5(), { rows: a, flatRows: o, rowsById: s } = t, c = a;
				if (r !== 1e400 || i !== 0) {
					let e = r * i, t = e + r;
					c = a.slice(e, t);
				}
				let l = {
					rows: c,
					flatRows: o,
					rowsById: s
				}, u = e.options.paginateExpandedRows ? l : E6(e, l), d = u.rows;
				if (d.every((e) => !e.subRows.length && s[e.id] === e) && (d.every((e, t) => !t || e.index > d[t - 1].index) || new Set(d).size === d.length)) return u.flatRows = d.slice(), u;
				u.flatRows = [];
				let f = /* @__PURE__ */ new Set(), p = (e) => {
					f.has(e.id) || (f.add(e.id), u.flatRows.push(e), e.subRows.length && e.subRows.forEach(p));
				};
				return d.forEach(p), u;
			}(t)
		});
	},
	rowPaginationFeature: i7,
	rowSelectionFeature: p9,
	rowSortingFeature: bS,
	sortFns: aS,
	sortedRowModel: (e) => {
		let t = e;
		return h6({
			feature: "rowSortingFeature",
			table: t,
			fnName: "table.getSortedRowModel",
			memoDeps: () => [t.atoms.sorting?.get(), t.getPreSortedRowModel()],
			fn: () => function(e) {
				let t = e.getPreSortedRowModel(), n = e.atoms.sorting?.get();
				if (!t.rows.length || !n?.length) return t;
				let r = [];
				for (let { id: t, desc: i } of n) {
					let n = e.getColumn(t);
					if (n && mS(n)) {
						let { sortUndefined: e, invertSorting: a } = n.columnDef, o = uS(n);
						r.push({
							id: t,
							desc: i,
							sortUndefined: e,
							invertSorting: a,
							sortFn: o,
							isConstructed: g9(o),
							values: [],
							resolvedValues: []
						});
					}
				}
				if (!r.length) return t;
				let i = [], a = (e) => {
					if (e.length < 2) return e.slice();
					for (let t = 0; t < r.length; t++) {
						let n = r[t];
						n.values = Array(e.length), n.resolvedValues = Array(e.length);
					}
					return e.map((e, t) => t).sort((t, n) => {
						let i = e[t], a = e[n];
						for (let e = 0; e < r.length; e++) {
							let o = r[e], { id: s, isConstructed: c, resolvedValues: l, sortFn: u, sortUndefined: d, values: f } = o, p = 0, m, h;
							if ((d || c) && (m = f[t] ??= i.getValue(s), h = f[n] ??= a.getValue(s)), d && (m === void 0 || h === void 0)) {
								if (m === h) continue;
								if (p = m === void 0 ? 1 : -1, d === "last") return p;
								if (d === "first") return -p;
								p *= d;
							}
							if (p === 0) {
								if (c) {
									let { resolveDataValue: e } = u;
									e && (m = l[t] ?? e(m), h = l[n] ?? e(h), iC(m) && (l[t] = m), iC(h) && (l[n] = h)), p = u.sort(m, h, i, a, s);
								} else p = o.sortFn(i, a, s);
							}
							if (p !== 0) return !o.desc == !o.invertSorting ? p : -p;
						}
						return i.index - a.index;
					}).map((t) => e[t]);
				}, o = (e) => {
					let t = a(e), n = !1;
					for (let r = 0; r < t.length; r++) {
						let a = t[r];
						a !== e[r] && (n = !0);
						let s = i.length;
						if (i.push(a), a.subRows.length) {
							let e = o(a.subRows);
							e !== a.subRows && (t[r] = i[s] = p7(a, e), n = !0);
						}
					}
					return n ? t : e;
				};
				return {
					rows: o(t.rows.slice()),
					flatRows: i,
					rowsById: t.rowsById
				};
			}(t),
			onAfterUpdate: m6(() => eb(t))
		});
	}
};
function pE({ initialState: e, pageSize: t, ...n }) {
	return function(e, t) {
		let [{ table: n, rootSource: r }] = (0, p.useState)(() => {
			let t = function(e) {
				let t = e.features.coreReactivityFeature, { aggregationFns: n, columnMeta: r, coreRowModel: i, expandedRowModel: a, facetedMinMaxValues: o, facetedRowModel: s, facetedUniqueValues: c, filterFns: l, filterMeta: u, filteredRowModel: d, groupedRowModel: f, paginatedRowModel: p, sortFns: m, sortedRowModel: h, tableMeta: g, ..._ } = e.features, v = {
					_getOptionsStore: () => v.optionsStore,
					_cellInstanceInitFns: [],
					_columnInstanceInitFns: [],
					_features: {
						...u8,
						..._
					},
					_headerGroupInstanceInitFns: [],
					_headerInstanceInitFns: [],
					_reactivity: t,
					_rowInstanceInitFns: [],
					_rowModelFns: {
						aggregationFns: n,
						filterFns: l,
						sortFns: m
					},
					_rowModels: {},
					atoms: {},
					baseAtoms: {}
				}, y = Object.values(v._features), b = {
					...y.reduce((e, t) => Object.assign(e, t.getDefaultTableOptions?.(v)), {}),
					...e
				};
				if (t.wrapExternalAtoms && b.atoms) for (let [e, n] of Object.entries(b.atoms)) {
					let r = n, i = t.createWritableAtom(r.get(), { debugName: `externalAtom/${e}` });
					b.atoms[e] = i;
					let a = !1, o = r.subscribe((e) => {
						a || i.set(e);
					}), s = i.subscribe((e) => {
						a = !0, r.set(e), a = !1;
					});
					t.addSubscription(o), t.addSubscription(s);
				}
				t.createOptionsStore ? (v.optionsStore = t.createWritableAtom(b, { debugName: "table/optionsStore" }), Object.defineProperty(v, "options", d8)) : v.options = b, v.initialState = f8(v._features, v.options.initialState);
				let x = Object.keys(v.initialState);
				for (let e = 0; e < x.length; e++) {
					let n = x[e];
					v.baseAtoms[n] = t.createWritableAtom(v.initialState[n], { debugName: `table/baseAtoms/${n}` }), v.atoms[n] = t.createReadonlyAtom(() => {
						let e = v.options, t = e.atoms?.[n], r = t ? t.get() : v.baseAtoms[n].get();
						if (t) return r;
						let i = e.state;
						if (i && r6(i, n)) {
							let e = i[n];
							return e === void 0 ? v.initialState[n] : e;
						}
						return r;
					}, { debugName: `table/atoms/${n}` });
				}
				s8(v), v.store = (
				// node_modules/@tanstack/table-core/dist/core/reactivity/coreReactivityFeature.utils.js
				function(e) {
					return Object.defineProperty(e, "state", { get() {
						return e.get();
					} }), "set" in e && (e.setState = e.set.bind(e)), e;
				})(t.createReadonlyAtom(() => {
					let e = {};
					for (let t = 0; t < x.length; t++) {
						let n = x[t];
						e[n] = v.atoms[n].get();
					}
					return e;
				}, {
					compare: C3,
					debugName: "table/store"
				}));
				for (let e = 0; e < y.length; e++) {
					let t = y[e];
					t.initTableInstanceData?.(v), t.initCellInstanceData && v._cellInstanceInitFns.push(t.initCellInstanceData.bind(t)), t.initColumnInstanceData && v._columnInstanceInitFns.push(t.initColumnInstanceData.bind(t)), t.initHeaderGroupInstanceData && v._headerGroupInstanceInitFns.push(t.initHeaderGroupInstanceData.bind(t)), t.initHeaderInstanceData && v._headerInstanceInitFns.push(t.initHeaderInstanceData.bind(t)), t.initRowInstanceData && v._rowInstanceInitFns.push(t.initRowInstanceData.bind(t)), t.constructTableAPIs?.(v);
				}
				return v;
			}({
				...e,
				features: {
					coreReactivityFeature: (
					// node_modules/@tanstack/table-core/dist/core/reactivity/renderPhaseReactivity.js
					function(e) {
						let { createAtom: t, batch: n } = e, r = t(0);
						return {
							createOptionsStore: !1,
							wrapExternalAtoms: !1,
							addSubscription: () => {
								throw Error("Feature not supported in current reactivity implementation");
							},
							unmount: () => {
								throw Error("Feature not supported in current reactivity implementation");
							},
							schedule: e.schedule ?? ((e) => queueMicrotask(e)),
							batch: n,
							untrack: (e) => e(),
							createReadonlyAtom: (e, n) => {
								let i = n?.compare ?? Object.is, a = !1, o, s = () => {
									let t = e();
									return a && i(o, t) || (o = t, a = !0), o;
								}, c = t(() => (r.get(), s()), { compare: i });
								return {
									get: s,
									subscribe: c.subscribe.bind(c)
								};
							},
							createWritableAtom: (e, n) => t(e, { compare: n?.compare }),
							commit: () => {
								r.set((e) => e + 1);
							}
						};
					})({
						createAtom: S3,
						batch: y3
					}),
					...e.features
				}
			});
			return t.Subscribe = ((e) => (
			// node_modules/@tanstack/react-table/dist/Subscribe.js
			function(e) {
				let t = E3(e.source, e.selector, { compare: C3 });
				return typeof e.children == "function" ? e.children(t) : e.children;
			})({
				...e,
				source: e.source ?? t.store
			})), t.FlexRender = s3, {
				table: t,
				rootSource: aC(t.store, C3)
			};
		}), i = n;
		l8(i, (t) => ({
			...t,
			...e
		}), { syncExternalState: !1 });
		let a = i.options.state, o = r.get(), s = E3(r, t, { compare: C3 });
		return oC(() => {
			r.markCommitted(o), c8(i, a ?? null, C3);
		}), (0, p.useMemo)(() => ({
			...n,
			options: e,
			state: s
		}), [
			n,
			e,
			s
		]);
	}({
		enableSortingRemoval: !1,
		globalFilterFn: "includesString",
		manualPagination: t === void 0 && e?.pagination === void 0 && n.state?.pagination === void 0,
		...n,
		defaultColumn: {
			filterFn: "oneOf",
			...n.defaultColumn
		},
		features: fE,
		initialState: t === void 0 ? e : {
			...e,
			pagination: {
				pageIndex: 0,
				...e?.pagination,
				pageSize: t
			}
		}
	});
}
var mE = {
	asc: "ascending",
	desc: "descending"
};
function hE({ className: e, column: t }) {
	"use no memo";
	let n = t.getIsSorted();
	return /* @__PURE__ */ (0, Y.jsx)(TT, {
		label: function(e) {
			let { header: t, meta: n } = e.columnDef;
			return n?.label ?? (typeof t == "string" ? t : e.id);
		}(t),
		direction: n,
		onToggle: t.getToggleSortingHandler(),
		className: e
	});
}
function gE({ className: e, header: t, ...n }) {
	"use no memo";
	let { column: r } = t, { meta: i } = r.columnDef, a = r.getCanSort(), o = r.getIsSorted(), s = typeof r.columnDef.header == "function";
	return /* @__PURE__ */ (0, Y.jsx)(sE, {
		align: i?.align,
		"aria-sort": a ? o ? mE[o] : "none" : void 0,
		colSpan: t.colSpan,
		...i?.headerProps,
		className: ol(i?.idColumn && _E, i?.headerClassName, i?.headerProps?.className, e),
		...n,
		children: t.isPlaceholder ? null : a && !s ? /* @__PURE__ */ (0, Y.jsx)(hE, { column: r }) : typeof r.columnDef.header == "function" ? r.columnDef.header(t.getContext()) : r.columnDef.header
	});
}
var _E = "w-16 font-mono tabular-nums text-muted-foreground";
function vE({ caption: e, empty: t, highlightedRowId: n, onRowClick: r, headerProps: i, rowClassName: a, table: o, ...s }) {
	"use no memo";
	let c = o.getRowModel().rows, l = o.getVisibleLeafColumns();
	return /* @__PURE__ */ (0, Y.jsxs)(ET, {
		...s,
		caption: e,
		className: ol("focus-visible:ring-ring/50 outline-none focus-visible:ring-3 focus-visible:ring-inset", s.className),
		children: [/* @__PURE__ */ (0, Y.jsx)(eE, {
			...i,
			children: o.getHeaderGroups().map((e) => /* @__PURE__ */ (0, Y.jsx)(rE, { children: e.headers.map((e) => /* @__PURE__ */ (0, Y.jsx)(gE, { header: e }, e.id)) }, e.id))
		}), /* @__PURE__ */ (0, Y.jsx)(tE, { children: c.length > 0 ? c.map((e) => /* @__PURE__ */ (0, Y.jsx)(rE, {
			className: typeof a == "function" ? a(e.original) : a,
			"data-row-id": e.id,
			"data-state": e.getIsSelected() ? "selected" : void 0,
			highlighted: e.id === n,
			onClick: r ? (t) => {
				t.target?.closest("a,button,input,select,textarea,[role=checkbox]") || r(e.original);
			} : void 0,
			children: e.getVisibleCells().map((e) => {
				let { meta: t } = e.column.columnDef, n = t?.rowHeader ? uE : lE;
				return /* @__PURE__ */ (0, Y.jsx)(n, {
					align: t?.align,
					primary: t?.primary,
					truncate: t?.truncate,
					...t?.cellProps,
					className: ol(t?.idColumn && _E, t?.cellClassName, t?.cellProps?.className),
					children: typeof e.column.columnDef.cell == "function" ? e.column.columnDef.cell(e.getContext()) : e.column.columnDef.cell
				}, e.id);
			})
		}, e.id)) : /* @__PURE__ */ (0, Y.jsx)(rE, { children: /* @__PURE__ */ (0, Y.jsx)(lE, {
			colSpan: l.length,
			className: "text-muted-foreground h-24 text-center whitespace-normal",
			children: t ?? /* @__PURE__ */ (0, Y.jsx)(yE, { table: o })
		}) }) })]
	});
}
function yE({ table: e }) {
	"use no memo";
	let t = er();
	return e.state.globalFilter || e.state.columnFilters.length > 0 ? /* @__PURE__ */ (0, Y.jsxs)("span", {
		className: "inline-flex flex-col items-center gap-2",
		children: [t("tableNoMatches"), /* @__PURE__ */ (0, Y.jsx)(cl, {
			variant: "outline",
			size: "sm",
			className: "text-foreground",
			onClick: (t) => {
				(function(e) {
					let t = e.closest("[data-slot='card'], section");
					for (let n = e.parentElement; n; n = n.parentElement) {
						let e = n.querySelector("[data-slot='data-table']");
						if (e) {
							e.tabIndex = -1, e.addEventListener("blur", () => e.removeAttribute("tabindex"), { once: !0 }), e.focus();
							return;
						}
						if (n === t) return;
					}
				})(t.currentTarget), function(e) {
					e.resetGlobalFilter(!0), e.resetColumnFilters(!0);
				}(e);
			},
			children: t("tableClearFilters")
		})]
	}) : /* @__PURE__ */ (0, Y.jsx)("span", { children: t("tableNoMatches") });
}
function bE({ columns: e, data: t, getRowId: n, initialState: r, selectable: i = !0, keepSelectionAcrossPages: a = !1, selectionResetKey: o, selectionNote: s, selectionActions: c, copyRow: l, hideCopyAction: u = !1, groupTabs: d, ...f }) {
	let m = (0, p.useRef)(null), h = e.some((e) => e.id === "select"), g = i && !h, _ = n3({
		rows: t,
		getRowId: (0, p.useCallback)((e, t) => n ? n(e, t) : String(t), [n]),
		keepAcrossPages: a,
		resetKey: o
	}), v = pE({
		columns: (0, p.useMemo)(() => g ? [{
			id: "select",
			enableSorting: !1,
			enableHiding: !1,
			header: () => /* @__PURE__ */ (0, Y.jsx)(r3, {
				checked: _.allVisibleSelected,
				indeterminate: _.someVisibleSelected,
				disabled: t.length === 0,
				onToggle: _.toggleAllVisible
			}),
			cell: ({ row: e }) => /* @__PURE__ */ (0, Y.jsx)(i3, {
				id: e.id,
				checked: _.isSelected(e.id),
				onToggle: (t, n) => _.toggleRow(e.id, t, n)
			}),
			meta: {
				headerClassName: "w-10 pr-1",
				cellClassName: "w-10 pr-1"
			}
		}, ...e] : e, [
			g,
			e,
			t.length,
			_
		]),
		data: t,
		getRowId: n,
		initialState: r,
		enableRowSelection: g,
		...g ? { state: { rowSelection: _.rowSelectionState } } : {}
	}), y = g ? /* @__PURE__ */ (0, Y.jsxs)(dl, {
		count: _.count,
		note: _.count > 0 ? s?.(_.selectedRows) : void 0,
		onClear: _.clear,
		children: [_.count > 0 ? c?.({
			selectedRows: _.selectedRows,
			selectedIds: _.selectedIds,
			clear: _.clear,
			retain: _.retain
		}) : null, !u && _.count > 0 ? /* @__PURE__ */ (0, Y.jsx)(a3, {
			rows: _.selectedRows,
			rowIds: _.selectedIds,
			containerRef: m,
			copyRow: l
		}) : null]
	}) : null, b = d ? /* @__PURE__ */ (0, Y.jsx)(t4, { ...d }) : null;
	return !g && !b ? /* @__PURE__ */ (0, Y.jsx)(vE, {
		table: v,
		...f
	}) : /* @__PURE__ */ (0, Y.jsxs)("div", {
		ref: m,
		className: "relative w-full",
		children: [
			y,
			b,
			/* @__PURE__ */ (0, Y.jsx)(vE, {
				table: v,
				...f
			})
		]
	});
}
// node_modules/@base-ui/react/field/control/FieldControlOwnerContext.mjs
m(), m();
var xE = /*#__PURE__*/ p.createContext(void 0);
// node_modules/@base-ui/react/field/control/FieldControl.mjs
m(), m();
var SE = /*#__PURE__*/ p.forwardRef(function(e, t) {
	let { state: n, ref: r, props: i } = function(e) {
		let { render: t, className: n, id: r, name: i, value: a, disabled: o = !1, onValueChange: s, defaultValue: c, autoFocus: l = !1, style: u, ...d } = e, { state: f, name: m, disabled: h, setTouched: g, setDirty: _, validityData: v, setFilled: y, validationMode: b, validation: x } = f4(), { clearErrors: S, elementRef: C, submitCountRef: w } = _4(), T = p.useContext(xE), E = T !== void 0, D = h || o, O = m ?? i, k = {
			...f,
			disabled: D
		}, { labelId: A } = y4(), j = x4({
			id: r,
			enabled: !E
		}), M = a !== void 0, N = v.initialValue ?? "", P = a == null ? void 0 : String(a), F = X(() => x.inputRef.current?.value);
		m4(x.inputRef, j, P, F, !D && !E, i), Z(() => {
			if (E) return;
			let e = P ?? x.inputRef.current?.value;
			e !== void 0 && y(e !== "");
		}, [
			E,
			P,
			c,
			x.inputRef,
			y
		]), ey(P, () => {
			E || P === void 0 || (S(O), _(P !== N), x.change(P));
		});
		let I = p.useRef(null), L = p4(D, I), R = pm(), z = {
			id: j,
			disabled: D,
			name: O,
			autoFocus: l,
			...M ? { value: a } : { defaultValue: c }
		};
		return E ? {
			state: T,
			ref: I,
			props: [{
				...z,
				onChange(e) {
					s?.(e.currentTarget.value, El(tu, e.nativeEvent));
				}
			}, d]
		} : {
			state: k,
			ref: I,
			props: [
				{
					...z,
					ref: x.inputRef,
					"aria-labelledby": A,
					onChange(e) {
						let t = e.currentTarget.value, n = El(tu, e.nativeEvent);
						s?.(t, n), M || (_(t !== N), y(t !== ""), !e.nativeEvent.defaultPrevented && !n.isCanceled && (S(O), x.change(t)));
					},
					onFocus() {
						L(!0);
					},
					onBlur(e) {
						if (g(!0), L(!1), b === "onBlur") {
							let t = e.currentTarget.value;
							x.commit(t), M && queueMicrotask(() => {
								let e = x.inputRef.current?.value;
								e !== void 0 && e !== t && e !== N && x.commit(e);
							});
						}
					},
					onKeyDown(e) {
						let t = e.currentTarget;
						if (t.tagName === "INPUT" && e.key === "Enter") {
							if (g(!0), t.form && t.form === C.current && !e.defaultPrevented) {
								let e = w.current;
								R.start(0, () => {
									w.current === e && x.commit(t.value);
								});
							} else x.commit(t.value);
						}
					}
				},
				d,
				(e) => x.getValidationProps(D, e)
			]
		};
	}(e);
	return cs("input", e, {
		ref: [t, r],
		state: n,
		props: i,
		stateAttributesMapping: o4
	});
});
// node_modules/@base-ui/react/input/Input.mjs
m();
var CE = /*#__PURE__*/ p.forwardRef(function(e, t) {
	return /*#__PURE__*/ (0, Y.jsx)(SE, {
		ref: t,
		...e
	});
});
function wE({ className: e, type: t, ...n }) {
	return /* @__PURE__ */ (0, Y.jsx)(CE, {
		type: t,
		"data-slot": "input",
		className: ol("h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-ring disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive md:text-sm dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50", e),
		...n
	});
}
function TE({ value: e, onChange: t, label: n, className: r }) {
	let [i, a] = (0, p.useState)(e), o = (0, p.useRef)(!1), s = (0, p.useRef)(e);
	(0, p.useEffect)(() => {
		s.current = e, o.current || a(e);
	}, [e]);
	let c = (e) => {
		e !== s.current && (s.current = e, t(e));
	};
	return /* @__PURE__ */ (0, Y.jsxs)("label", {
		className: ol("relative min-w-44 flex-1 sm:max-w-72", r),
		children: [/* @__PURE__ */ (0, Y.jsx)(at, {
			"aria-hidden": !0,
			className: "pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
		}), /* @__PURE__ */ (0, Y.jsx)(wE, {
			type: "search",
			value: i,
			placeholder: n,
			"aria-label": n,
			className: "h-8 pl-8",
			onCompositionStart: () => {
				o.current = !0;
			},
			onCompositionEnd: (e) => {
				o.current = !1;
				let t = e.currentTarget.value;
				a(t), c(t);
			},
			onChange: (e) => {
				let t = e.target.value;
				a(t), o.current || "isComposing" in e.nativeEvent && e.nativeEvent.isComposing || c(t);
			}
		})]
	});
}
// src/components/common/table-filters.tsx
m(), m(), m();
var EE = "open";
function eD({ keys: e, statusKey: t, prefix: n = "", defaultStatus: r = EE }) {
	let [i, a] = (0, St.useSearchParams)(), o = `${n}q`, s = i.get(o) ?? "", c = (0, p.useMemo)(() => {
		let a = {};
		for (let o of e) {
			let e = i.get(`${n}${o}`);
			a[o] = o === t ? e === null ? r : e === "all" ? "" : e : e ?? "";
		}
		return a;
	}, [
		e,
		t,
		n,
		r,
		i
	]), l = (0, p.useCallback)((e) => {
		a((t) => {
			let n = new URLSearchParams(typeof window < "u" ? window.location.search : t.toString());
			return e(n), n;
		}, { replace: !0 });
	}, [a]), u = (0, p.useCallback)((e) => {
		l((t) => {
			e ? t.set(o, e) : t.delete(o);
		});
	}, [o, l]), d = (0, p.useCallback)((e, i) => {
		let a = `${n}${e}`;
		l((n) => {
			e === t ? i ? i === r ? n.delete(a) : n.set(a, i) : n.set(a, "all") : i ? n.set(a, i) : n.delete(a);
		});
	}, [
		n,
		t,
		r,
		l
	]), f = (0, p.useCallback)(() => {
		l((r) => {
			r.delete(o);
			for (let i of e) {
				let e = `${n}${i}`;
				i === t ? r.set(e, "all") : r.delete(e);
			}
		});
	}, [
		e,
		n,
		o,
		t,
		l
	]), m = (0, p.useCallback)((r, i) => {
		l((a) => {
			a.delete(o);
			for (let o of e) {
				let e = `${n}${o}`;
				o === t && r === 0 && (i ?? 0) > 0 ? a.set(e, "all") : a.delete(e);
			}
		});
	}, [
		e,
		n,
		o,
		t,
		l
	]), h = !!s.trim() || e.some((e) => e !== t && !!c[e]);
	return {
		q: s,
		setQ: u,
		filters: c,
		setFilter: d,
		hasOtherFilters: h,
		openOnlyActive: c[t] === r && !h,
		showAll: f,
		resetFilters: m
	};
}
function tD(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) {
		if (typeof n != "string") continue;
		let e = n.trim();
		e && t.set(e, (t.get(e) ?? 0) + 1);
	}
	return t;
}
function nD(e, t = (e) => e, n) {
	return [...e.entries()].map(([e, r]) => {
		let i = String(e), a = t(i);
		return {
			value: i,
			label: typeof a == "string" ? a : String(a ?? i),
			count: r,
			...n ? { icon: n(i) } : {}
		};
	}).sort((e, t) => e.label.localeCompare(t.label));
}
function rD({ totalCount: e, openOnlyActive: t, emptyLabel: n, onShowAll: r, onReset: i }) {
	let a = er();
	return e === 0 ? /* @__PURE__ */ (0, Y.jsx)("span", { children: n }) : t ? /* @__PURE__ */ (0, Y.jsxs)("span", {
		className: "inline-flex flex-col items-center gap-2 py-2",
		children: [/* @__PURE__ */ (0, Y.jsx)("span", { children: a("tableNoOpenRows", { total: e }) }), /* @__PURE__ */ (0, Y.jsx)(cl, {
			type: "button",
			variant: "outline",
			size: "sm",
			className: "text-foreground",
			onClick: r,
			children: a("tableShowAll", { total: e })
		})]
	}) : /* @__PURE__ */ (0, Y.jsxs)("span", {
		className: "inline-flex flex-col items-center gap-2 py-2",
		children: [/* @__PURE__ */ (0, Y.jsx)("span", { children: a("tableNoMatches") }), /* @__PURE__ */ (0, Y.jsx)(cl, {
			type: "button",
			variant: "outline",
			size: "sm",
			className: "text-foreground",
			onClick: i,
			children: a("tableClearFilters")
		})]
	});
}
// src/views/owl-icon.tsx
function iD(e) {
	return /* @__PURE__ */ (0, Y.jsx)("svg", {
		xmlns: "http://www.w3.org/2000/svg",
		width: 24,
		height: 24,
		viewBox: "0 0 24 24",
		"aria-hidden": "true",
		...e,
		children: /* @__PURE__ */ (0, Y.jsx)("text", {
			x: "12",
			y: "18.5",
			textAnchor: "middle",
			fontSize: "19",
			children: "🦉"
		})
	});
}
// src/views/badges.tsx
function aD({ status: e, label: t }) {
	let n = er(), r = e.toLowerCase();
	return r === "pass" || r === "approved" || r === "ok" ? /* @__PURE__ */ (0, Y.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300",
		children: [/* @__PURE__ */ (0, Y.jsx)(ie, { className: "size-3" }), t ?? n(r === "approved" ? "statusApproved" : "statusPass")]
	}) : r === "fail" || r === "rejected" || r === "error" ? /* @__PURE__ */ (0, Y.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-destructive/12 px-2 py-0.5 text-[11px] font-medium text-destructive",
		children: [/* @__PURE__ */ (0, Y.jsx)(ht, { className: "size-3" }), t ?? n(r === "rejected" ? "statusRejected" : "statusFail")]
	}) : r === "pending" || r === "watching" ? /* @__PURE__ */ (0, Y.jsx)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-300",
		children: t ?? n(r === "watching" ? "statusWatching" : "statusPending")
	}) : r === "cancelled" ? /* @__PURE__ */ (0, Y.jsx)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground",
		children: t ?? n("statusCancelled")
	}) : /* @__PURE__ */ (0, Y.jsx)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground",
		children: t ?? n("statusSkip")
	});
}
function oD({ state: e }) {
	let t = er(), n = (e || "idle").toLowerCase();
	return n === "running" || n === "working" ? /* @__PURE__ */ (0, Y.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300",
		children: [/* @__PURE__ */ (0, Y.jsx)(ve, { className: "size-3 animate-spin" }), t("agentStateRunning")]
	}) : n === "awaiting_approval" || n === "waiting" || n === "blocked" || n === "needs_input" ? /* @__PURE__ */ (0, Y.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-300",
		children: [/* @__PURE__ */ (0, Y.jsx)(oe, { className: "size-3" }), t("agentStateWaiting")]
	}) : n === "stopped" || n === "interrupted" || n === "failed" ? /* @__PURE__ */ (0, Y.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-destructive/12 px-2 py-0.5 text-[11px] font-medium text-destructive",
		children: [/* @__PURE__ */ (0, Y.jsx)(ce, { className: "size-3" }), t(n === "failed" ? "agentStateFailed" : "agentStateStopped")]
	}) : n === "archived" ? /* @__PURE__ */ (0, Y.jsx)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground",
		children: t("agentStateArchived")
	}) : n === "done" || n === "completed" ? /* @__PURE__ */ (0, Y.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary",
		children: [/* @__PURE__ */ (0, Y.jsx)(ie, { className: "size-3" }), t("agentStateDone")]
	}) : /* @__PURE__ */ (0, Y.jsx)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground",
		children: t(n === "queued" ? "agentStateQueued" : "agentStateIdle")
	});
}
function sD({ level: e }) {
	let t = e.toUpperCase();
	return t === "BLOCKED" ? /* @__PURE__ */ (0, Y.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-md border border-destructive/30 bg-destructive/10 px-1.5 py-0.5 font-mono text-[11px] font-medium text-destructive",
		children: [/* @__PURE__ */ (0, Y.jsx)(dt, { className: "size-3" }), "BLOCKED"]
	}) : t === "L3_HUMAN_APPROVAL" ? /* @__PURE__ */ (0, Y.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-md border border-amber-500/35 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[11px] font-medium text-amber-700 dark:text-amber-300",
		children: [/* @__PURE__ */ (0, Y.jsx)(lt, { className: "size-3" }), "L3"]
	}) : t === "L2_GITOPS_PR" ? /* @__PURE__ */ (0, Y.jsx)("span", {
		className: "inline-flex items-center gap-1 rounded-md border border-primary/30 bg-primary/10 px-1.5 py-0.5 font-mono text-[11px] font-medium text-primary",
		children: "L2"
	}) : /* @__PURE__ */ (0, Y.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[11px] font-medium text-emerald-700 dark:text-emerald-300",
		children: [/* @__PURE__ */ (0, Y.jsx)(st, { className: "size-3" }), t === "L1_SAFE_HEAL" ? "L1" : "L0"]
	});
}
function cD(e) {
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
function lD({ url: e, refLabel: t }) {
	let n = er(), r = cD(e);
	return r ? /* @__PURE__ */ (0, Y.jsxs)("a", {
		href: r,
		target: "_blank",
		rel: "noopener noreferrer",
		"aria-label": n("agentLinkLabel", { id: t }),
		className: "inline-flex items-center gap-1 rounded-md border border-border bg-muted/50 px-1.5 py-0.5 font-mono text-[11px] font-medium text-foreground hover:border-ring hover:bg-accent",
		children: [/* @__PURE__ */ (0, Y.jsx)(iD, { className: "size-3" }), /* @__PURE__ */ (0, Y.jsx)("span", { children: t })]
	}) : /* @__PURE__ */ (0, Y.jsx)("span", {
		className: "text-xs text-muted-foreground",
		children: n("metricDash")
	});
}
function uD({ label: e, onClick: t, disabled: n, children: r }) {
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
m();
var dD = {
	item: "dispatchItem",
	patrol: "dispatchPatrol",
	playbook: "dispatchPlaybook"
}, fD = [
	"item",
	"patrol",
	"playbook"
], pD = {
	question: "waitingQuestion",
	permission: "waitingPermission",
	plan: "waitingPlan",
	approval: "waitingApproval",
	"": "waitingApproval"
}, mD = [
	"source",
	"target",
	"agent",
	"status"
], hD = [
	"running",
	"waiting",
	"queued",
	"idle",
	"done",
	"failed",
	"archived"
], gD = /* @__PURE__ */ new Set([
	"running",
	"waiting",
	"queued"
]);
function _D(e, t) {
	switch (e) {
		case EE: return t("statusFilterOpen");
		case "running": return t("agentStateRunning");
		case "waiting": return t("agentStateWaiting");
		case "queued": return t("agentStateQueued");
		case "idle": return t("agentStateIdle");
		case "done": return t("agentStateDone");
		case "failed": return t("agentStateFailed");
		case "archived": return t("agentStateArchived");
		default: return e;
	}
}
function vD() {
	let e = er(), t = (0, or.useItemPreview)(), { agents: n, agentsError: r, refreshAgents: i } = rr(), [a, o] = (0, p.useState)(null), { q: s, setQ: c, filters: l, setFilter: u, openOnlyActive: d, showAll: f, resetFilters: m } = eD({
		keys: mD,
		statusKey: "status",
		defaultStatus: EE
	}), h = (0, p.useCallback)(async (n) => {
		let r = dr(n);
		o(n.ref);
		try {
			let i = await ir.workApprovals.request({
				flow_key: "owl_l3_mutation",
				item_id: r ?? void 0,
				title: `[Owl] ${n.ref} · ${n.title}`,
				summary: n.waiting_prompt || n.title,
				subject_type: "owl_dispatch",
				subject_key: n.ref,
				subject_url: "/mothowl/agents"
			});
			t(i.item.id), Et.toast.success(e("toastApprovalRequested"));
		} catch (t) {
			Et.toast.error(e("toastError", { msg: t.message }));
		} finally {
			o(null);
		}
	}, [t, e]), g = (0, p.useMemo)(() => (n?.dispatches ?? []).map((e) => ({
		dispatch: e,
		itemId: dr(e),
		agentKey: e.agent || "default",
		statusKey: function(e) {
			let t = (e || "idle").toLowerCase();
			return t === "running" || t === "working" ? "running" : t === "awaiting_approval" || t === "waiting" || t === "blocked" || t === "needs_input" ? "waiting" : t === "queued" ? "queued" : t === "done" || t === "completed" ? "done" : t === "archived" ? "archived" : t === "failed" || t === "stopped" || t === "interrupted" ? "failed" : "idle";
		}(e.state)
	})), [n?.dispatches]), _ = (0, p.useMemo)(() => g.filter((e) => gD.has(e.statusKey)).length, [g]), v = (0, p.useMemo)(() => {
		let e = s.trim().toLowerCase();
		return e ? g.filter(({ dispatch: t }) => `${t.ref} ${t.title} ${t.target} ${t.agent} ${t.model} ${t.last_error}`.toLowerCase().includes(e)) : g;
	}, [g, s]), y = (0, p.useCallback)((e) => v.filter((t) => mD.every((n) => n === e || !l[n] || function(e, t, n) {
		switch (t) {
			case "source": return e.dispatch.source_kind === n;
			case "target": return e.dispatch.target === n;
			case "agent": return e.agentKey === n;
			case "status": return n === "open" ? gD.has(e.statusKey) : e.statusKey === n;
		}
	}(t, n, l[n]))), [v, l]), b = (0, p.useMemo)(() => y(), [y]), x = (0, p.useMemo)(() => y("source"), [y]), S = (0, p.useMemo)(() => tD(x.map((e) => e.dispatch.source_kind)), [x]), C = (0, p.useMemo)(() => tD(y("target").map((e) => e.dispatch.target)), [y]), w = (0, p.useMemo)(() => tD(y("agent").map((e) => e.agentKey)), [y]), T = (0, p.useMemo)(() => y("status"), [y]), E = (0, p.useMemo)(() => tD(T.map((e) => e.statusKey)), [T]), D = (0, p.useMemo)(() => T.filter((e) => gD.has(e.statusKey)).length, [T]), O = (0, p.useMemo)(() => fD.flatMap((t) => {
		let n = S.get(t);
		return n ? [{
			value: t,
			label: e(dD[t]),
			count: n
		}] : [];
	}), [S, e]), k = (0, p.useMemo)(() => nD(C), [C]), A = (0, p.useMemo)(() => nD(w, (t) => t === "default" ? e("fleetAgentDefault") : t), [w, e]), j = (0, p.useMemo)(() => {
		let t = [{
			value: EE,
			label: e("statusFilterOpen"),
			count: D
		}];
		for (let n of hD) {
			let r = E.get(n);
			r && t.push({
				value: n,
				label: _D(n, e),
				count: r
			});
		}
		return t;
	}, [
		D,
		E,
		e
	]), M = (0, p.useMemo)(() => [{
		id: "__all__",
		label: e("filterAll"),
		count: x.length,
		pinned: !0
	}, ...fD.map((t) => ({
		id: t,
		label: e(dD[t]),
		count: S.get(t) ?? 0
	}))], [
		S,
		x.length,
		e
	]), N = (0, p.useMemo)(() => [
		{
			id: "ref",
			enableSorting: !1,
			header: e("colRef"),
			cell: ({ row: { original: n } }) => n.itemId == null ? /* @__PURE__ */ (0, Y.jsx)("span", {
				className: "font-mono text-xs",
				children: n.dispatch.ref
			}) : /* @__PURE__ */ (0, Y.jsx)(yD, {
				itemId: n.itemId,
				openItem: t,
				label: e("openAcahtiItemBtn", { ref: (0, or.itemRef)(n.itemId) })
			})
		},
		{
			id: "title",
			enableSorting: !1,
			header: e("colTask"),
			cell: ({ row: { original: e } }) => /* @__PURE__ */ (0, Y.jsxs)("div", {
				className: "min-w-48 max-w-md",
				children: [
					/* @__PURE__ */ (0, Y.jsx)("div", {
						className: "break-words text-xs font-medium text-foreground",
						children: e.dispatch.title
					}),
					e.itemId == null ? null : /* @__PURE__ */ (0, Y.jsx)(cr.TrackSummary, {
						id: String(e.itemId),
						className: "mt-1"
					}),
					e.dispatch.last_error ? /* @__PURE__ */ (0, Y.jsx)("p", {
						className: "mt-1 break-words text-[11px] text-destructive",
						children: e.dispatch.last_error
					}) : null
				]
			}),
			meta: { cellClassName: "max-w-md whitespace-normal" }
		},
		{
			id: "source",
			enableSorting: !1,
			header: () => /* @__PURE__ */ (0, Y.jsx)(wT, {
				label: e("colSource"),
				allLabel: e("filterAllSources"),
				value: l.source,
				options: O,
				onChange: (e) => u("source", e)
			}),
			cell: ({ row: { original: t } }) => /* @__PURE__ */ (0, Y.jsx)("span", {
				className: "rounded bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground",
				children: e(dD[t.dispatch.source_kind])
			})
		},
		{
			id: "target",
			enableSorting: !1,
			header: () => /* @__PURE__ */ (0, Y.jsx)(wT, {
				label: e("colTarget"),
				allLabel: e("filterAllTargets"),
				value: l.target,
				options: k,
				onChange: (e) => u("target", e)
			}),
			cell: ({ row: { original: e } }) => /* @__PURE__ */ (0, Y.jsx)("span", {
				className: "font-mono text-[11px]",
				children: e.dispatch.target
			})
		},
		{
			id: "agent",
			enableSorting: !1,
			header: () => /* @__PURE__ */ (0, Y.jsx)(wT, {
				label: e("colAgent"),
				allLabel: e("filterAllAgents"),
				value: l.agent,
				options: A,
				onChange: (e) => u("agent", e)
			}),
			cell: ({ row: { original: t } }) => /* @__PURE__ */ (0, Y.jsx)("span", {
				className: "font-mono text-[11px] text-muted-foreground",
				children: e("fleetAgentModel", {
					agent: t.dispatch.agent || e("fleetAgentDefault"),
					model: t.dispatch.model || e("metricDash")
				})
			})
		},
		{
			id: "status",
			enableSorting: !1,
			header: () => /* @__PURE__ */ (0, Y.jsx)(wT, {
				label: e("colStatus"),
				allLabel: e("filterAllStatuses"),
				value: l.status,
				options: j,
				onChange: (e) => u("status", e)
			}),
			cell: ({ row: { original: e } }) => /* @__PURE__ */ (0, Y.jsx)(oD, { state: e.dispatch.state })
		},
		{
			id: "actions",
			enableSorting: !1,
			header: e("colActions"),
			cell: ({ row: { original: t } }) => {
				let { dispatch: n } = t, r = cD(n.session_url), i = n.waiting_kind === "approval" || n.waiting_kind === "permission";
				return /* @__PURE__ */ (0, Y.jsxs)("div", {
					className: "flex items-center justify-end gap-1.5",
					children: [i ? /* @__PURE__ */ (0, Y.jsx)("button", {
						type: "button",
						disabled: a === n.ref,
						onClick: () => void h(n),
						title: e("actionRequestAcahtiApproval"),
						"aria-label": e("actionRequestAcahtiApproval"),
						className: "inline-flex size-8 items-center justify-center rounded-md border border-amber-600/40 bg-background text-amber-900 hover:bg-amber-100 disabled:opacity-50 dark:text-amber-100 dark:hover:bg-amber-900/40",
						children: /* @__PURE__ */ (0, Y.jsx)(st, {
							className: "size-4",
							"aria-hidden": "true"
						})
					}) : null, r ? /* @__PURE__ */ (0, Y.jsx)("a", {
						href: r,
						target: "_blank",
						rel: "noopener noreferrer",
						title: e("fleetOpenAttention"),
						"aria-label": e("fleetOpenAttention"),
						className: "inline-flex size-8 items-center justify-center rounded-md border border-input hover:bg-accent",
						children: /* @__PURE__ */ (0, Y.jsx)(F, {
							className: "size-4 text-muted-foreground",
							"aria-hidden": "true"
						})
					}) : null]
				});
			},
			meta: { align: "end" }
		}
	], [
		e,
		t,
		l,
		u,
		O,
		k,
		A,
		j,
		a,
		h
	]), P = `${s}|${mD.map((e) => l[e]).join("|")}`;
	return /* @__PURE__ */ (0, Y.jsxs)("div", {
		className: "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 lg:p-6",
		children: [
			/* @__PURE__ */ (0, Y.jsxs)("header", {
				className: "flex items-center gap-3 border-b border-border pb-3",
				children: [/* @__PURE__ */ (0, Y.jsx)(iD, { className: "size-7 shrink-0 text-primary" }), /* @__PURE__ */ (0, Y.jsxs)("div", { children: [/* @__PURE__ */ (0, Y.jsx)("h1", {
					className: "text-base font-semibold tracking-tight",
					children: e("titleAgents")
				}), /* @__PURE__ */ (0, Y.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: e("subtitleAgents")
				})] })]
			}),
			n && n.needs_human_count > 0 && /* @__PURE__ */ (0, Y.jsxs)("section", {
				"aria-labelledby": "fleet-attention",
				className: "rounded-lg border border-amber-500/50 bg-amber-500/10",
				children: [/* @__PURE__ */ (0, Y.jsxs)("h2", {
					id: "fleet-attention",
					className: "flex items-center gap-2 border-b border-amber-500/25 px-4 py-3 text-sm font-semibold text-amber-900 dark:text-amber-200",
					children: [
						/* @__PURE__ */ (0, Y.jsx)(be, { className: "size-4" }),
						e("fleetAttention"),
						/* @__PURE__ */ (0, Y.jsx)("span", {
							className: "rounded-full bg-amber-400/35 px-2 py-0.5 text-xs",
							children: n.needs_human_count
						})
					]
				}), /* @__PURE__ */ (0, Y.jsx)("ul", {
					className: "m-0 list-none divide-y divide-amber-500/25 p-0",
					children: n.attention_items.map((n) => {
						let r = cD(n.session_url), i = dr(n), o = n.waiting_kind === "approval" || n.waiting_kind === "permission";
						return /* @__PURE__ */ (0, Y.jsxs)("li", {
							className: "flex flex-col items-start gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between",
							children: [/* @__PURE__ */ (0, Y.jsxs)("div", {
								className: "min-w-0 w-full",
								children: [
									/* @__PURE__ */ (0, Y.jsxs)("div", {
										className: "flex flex-wrap items-center gap-2 text-xs font-medium text-amber-900 dark:text-amber-200",
										children: [i == null ? /* @__PURE__ */ (0, Y.jsx)("span", { children: n.ref }) : /* @__PURE__ */ (0, Y.jsx)(yD, {
											itemId: i,
											openItem: t,
											label: e("openAcahtiItemBtn", { ref: (0, or.itemRef)(i) })
										}), /* @__PURE__ */ (0, Y.jsxs)("span", { children: ["· ", e(pD[n.waiting_kind])] })]
									}),
									/* @__PURE__ */ (0, Y.jsx)("p", {
										className: "mt-1 break-words text-sm font-medium",
										children: n.title
									}),
									/* @__PURE__ */ (0, Y.jsx)("p", {
										className: "mt-1 whitespace-pre-wrap break-words text-sm text-muted-foreground",
										children: n.waiting_prompt
									}),
									i == null ? null : /* @__PURE__ */ (0, Y.jsx)(cr.TrackSummary, {
										id: String(i),
										className: "mt-1.5"
									})
								]
							}), /* @__PURE__ */ (0, Y.jsxs)("div", {
								className: "flex shrink-0 flex-wrap items-center gap-2",
								children: [o ? /* @__PURE__ */ (0, Y.jsxs)("button", {
									type: "button",
									disabled: a === n.ref,
									onClick: () => void h(n),
									className: "inline-flex items-center gap-1.5 rounded-md border border-amber-600/40 bg-background px-3 py-2 text-xs font-semibold text-amber-950 hover:bg-amber-100 disabled:opacity-50 dark:text-amber-100 dark:hover:bg-amber-900/40",
									children: [/* @__PURE__ */ (0, Y.jsx)(st, {
										className: "size-3.5",
										"aria-hidden": "true"
									}), e("actionRequestAcahtiApproval")]
								}) : null, r ? /* @__PURE__ */ (0, Y.jsxs)("a", {
									href: r,
									target: "_blank",
									rel: "noopener noreferrer",
									className: "inline-flex shrink-0 items-center gap-1.5 rounded-md bg-amber-300 px-3 py-2 text-xs font-semibold text-amber-950 hover:bg-amber-200",
									children: [
										e("fleetOpenAttention"),
										" ",
										/* @__PURE__ */ (0, Y.jsx)(F, {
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
			r && /* @__PURE__ */ (0, Y.jsxs)("div", {
				role: "status",
				className: "flex flex-wrap items-center justify-between gap-2 rounded-md border border-destructive/30 p-3 text-xs text-destructive",
				children: [/* @__PURE__ */ (0, Y.jsx)("span", { children: e("errorLoad", { msg: r }) }), /* @__PURE__ */ (0, Y.jsx)("button", {
					type: "button",
					onClick: () => void i(),
					className: "font-medium underline",
					children: e("retry")
				})]
			}),
			!n && !r && /* @__PURE__ */ (0, Y.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: e("loading")
			}),
			n && /* @__PURE__ */ (0, Y.jsxs)(Y.Fragment, { children: [
				/* @__PURE__ */ (0, Y.jsxs)("div", {
					className: "grid grid-cols-2 gap-2 lg:grid-cols-4",
					children: [
						/* @__PURE__ */ (0, Y.jsx)(bD, {
							label: e("fleetRunning"),
							value: String(n.running_count)
						}),
						/* @__PURE__ */ (0, Y.jsx)(bD, {
							label: e("fleetAttention"),
							value: String(n.needs_human_count)
						}),
						/* @__PURE__ */ (0, Y.jsx)(bD, {
							label: e("fleetItemLane"),
							value: `${n.items_running}${n.queued_count ? ` · ${e("fleetQueued", { count: n.queued_count })}` : ""}`,
							hint: e("fleetAdaptiveLabel")
						}),
						/* @__PURE__ */ (0, Y.jsx)(bD, {
							label: e("fleetOpsLane"),
							value: `${n.ops_running}`,
							hint: e("fleetAdaptiveLabel")
						})
					]
				}),
				n.configured && n.needs_human_count === 0 && /* @__PURE__ */ (0, Y.jsx)("p", {
					className: "rounded-md border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-900 dark:text-emerald-200",
					children: e("fleetNoAction")
				}),
				!n.configured && /* @__PURE__ */ (0, Y.jsxs)("p", {
					className: "rounded-md border border-border px-3 py-2 text-sm text-muted-foreground",
					children: [
						e("fleetUnconfigured"),
						" ",
						/* @__PURE__ */ (0, Y.jsx)(St.Link, {
							to: "/mothowl/governance",
							className: "font-medium text-primary underline",
							children: e("navGovernance")
						})
					]
				}),
				/* @__PURE__ */ (0, Y.jsxs)("section", {
					className: "flex min-w-0 flex-col gap-2",
					"aria-labelledby": "fleet-dispatches",
					children: [/* @__PURE__ */ (0, Y.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, Y.jsx)("h2", {
							id: "fleet-dispatches",
							className: "text-sm font-medium",
							children: e("fleetDispatches")
						}), /* @__PURE__ */ (0, Y.jsx)(TE, {
							value: s,
							onChange: c,
							label: e("searchDispatches")
						})]
					}), /* @__PURE__ */ (0, Y.jsx)(bE, {
						caption: e("fleetDispatches"),
						data: b,
						columns: N,
						getRowId: (e) => String(e.dispatch.id),
						selectable: !0,
						selectionResetKey: P,
						groupTabs: {
							items: M,
							value: l.source || "__all__",
							"aria-label": e("colSource"),
							onValueChange: (e) => u("source", e === "__all__" ? "" : e)
						},
						empty: /* @__PURE__ */ (0, Y.jsx)(rD, {
							totalCount: g.length,
							openOnlyActive: d,
							emptyLabel: e("fleetEmpty"),
							onShowAll: f,
							onReset: () => m(_, g.length)
						})
					})]
				})
			] })
		]
	});
}
function yD({ itemId: e, openItem: t, label: n }) {
	return /* @__PURE__ */ (0, Y.jsx)("button", {
		type: "button",
		"aria-label": n,
		onClick: (n) => {
			n.preventDefault(), n.stopPropagation(), t(e);
		},
		className: "inline-flex items-center rounded-md border border-primary/35 bg-primary/10 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-primary hover:bg-primary/20",
		children: (0, or.itemRef)(e)
	});
}
function bD({ label: e, value: t, hint: n }) {
	return /* @__PURE__ */ (0, Y.jsxs)("div", {
		className: "min-w-0 rounded-lg border border-border bg-card px-3 py-2.5",
		children: [
			/* @__PURE__ */ (0, Y.jsx)("div", {
				className: "text-xs text-muted-foreground",
				children: e
			}),
			/* @__PURE__ */ (0, Y.jsx)("div", {
				className: "mt-1 font-mono text-xl font-semibold",
				children: t
			}),
			n ? /* @__PURE__ */ (0, Y.jsx)("div", {
				className: "mt-0.5 text-[10px] text-muted-foreground",
				children: n
			}) : null
		]
	});
}
// \0acahti-host/session
var xD = /* @__PURE__ */ n({}, 2);
import * as SD from "/_plugin-sdk/session.js";
// src/views/governance.tsx
r(xD, SD), m();
var CD = ["status"];
function wD() {
	let e = er(), { me: t } = (0, xD.useSession)(), { overview: n, omni: r, runner: i, refresh: a } = rr(), [o, s] = (0, p.useState)("prod_deploy"), [c, l] = (0, p.useState)(null), [u, d] = (0, p.useState)(i?.enabled ?? !0), [f, m] = (0, p.useState)(i?.benchyard_url ?? ""), [h, g] = (0, p.useState)(i?.workspace ?? ""), [_, v] = (0, p.useState)(i?.folder ?? "mothowl"), [y, b] = (0, p.useState)(i?.agent ?? ""), [x, S] = (0, p.useState)(i?.model ?? ""), [C, w] = (0, p.useState)(i?.effort ?? ""), [T, E] = (0, p.useState)(i?.project_root ?? "/workspace/project"), [D, O] = (0, p.useState)(i?.item_agent ?? ""), [k, A] = (0, p.useState)(i?.item_model ?? ""), [j, M] = (0, p.useState)(""), [N, P] = (0, p.useState)(!1), [F, I] = (0, p.useState)(!1), [L, R] = (0, p.useState)(null), [z, B] = (0, p.useState)(""), [H, U] = (0, p.useState)(r?.settings.per_repo_open_pr_cap ?? 0), [W, G] = (0, p.useState)(r?.settings.dismiss_cooldown_days ?? 14), [K, ee] = (0, p.useState)(r?.settings.auto_heal_l1 ?? !0), [te, ne] = (0, p.useState)(r?.settings.auto_dispatch_l2 ?? !1), re = eD({
		keys: CD,
		statusKey: "status",
		prefix: "s_",
		defaultStatus: EE
	});
	(0, p.useEffect)(() => {
		i && (d(i.enabled), m(i.benchyard_url), g(i.workspace), v(i.folder || "mothowl"), b(i.agent || ""), S(i.model || ""), w(i.effort || ""), E(i.project_root || "/workspace/project"), O(i.item_agent || ""), A(i.item_model || ""));
	}, [i]), (0, p.useEffect)(() => {
		r?.settings && (U(r.settings.per_repo_open_pr_cap), G(r.settings.dismiss_cooldown_days), ee(r.settings.auto_heal_l1), ne(r.settings.auto_dispatch_l2));
	}, [r?.settings]);
	async function ie(t) {
		t.preventDefault();
		try {
			let e = await _n(o.trim());
			l(e);
		} catch (t) {
			Et.toast.error(e("toastError", { msg: t.message }));
		}
	}
	async function ae(t) {
		t.preventDefault();
		try {
			await cn({
				enabled: u,
				benchyard_url: f.trim(),
				workspace: h.trim(),
				folder: _.trim() || "mothowl",
				agent: y.trim(),
				model: x.trim(),
				effort: C.trim(),
				project_root: T.trim() || "/workspace/project",
				item_agent: D.trim(),
				item_model: k.trim(),
				...j.trim() ? { token: j.trim() } : {},
				...N ? { clear_token: !0 } : {}
			}), M(""), P(!1), R(null), Et.toast.success(e("toastRunnerSaved")), await a();
		} catch (t) {
			Et.toast.error(e("toastError", { msg: t.message }));
		}
	}
	async function oe() {
		I(!0), R(null);
		try {
			let t = await ln();
			t.status === "ok" ? R({
				ok: !0,
				text: e("runnerTestOk", {
					ws: t.workspace_name || t.workspace_id || h || "ok",
					state: t.online ? e("runnerOnline") : t.phase || "ok"
				})
			}) : R({
				ok: !1,
				text: t.error || t.status
			});
		} catch (e) {
			R({
				ok: !1,
				text: e.message
			});
		} finally {
			I(!1);
		}
	}
	let se = (0, p.useCallback)(async (t) => {
		B(t);
		try {
			await un(t), Et.toast.success(e("toastScheduleTriggered", { id: t })), await a();
		} catch (t) {
			Et.toast.error(e("toastError", { msg: t.message }));
		} finally {
			B("");
		}
	}, [a, e]);
	async function ce(t) {
		t.preventDefault();
		try {
			await vn({
				per_repo_open_pr_cap: Number(H),
				dismiss_cooldown_days: Number(W),
				auto_heal_l1: K,
				auto_dispatch_l2: te
			}), Et.toast.success(e("toastSettingsSaved")), await a();
		} catch (t) {
			Et.toast.error(e("toastError", { msg: t.message }));
		}
	}
	let q = (0, p.useMemo)(() => (n?.schedules ?? []).map((e) => ({
		schedule: e,
		statusKey: e.enabled === !1 ? "disabled" : "enabled"
	})), [n?.schedules]), le = (0, p.useMemo)(() => tD(q.map((e) => e.statusKey)), [q]), ue = (0, p.useMemo)(() => q.filter((e) => e.statusKey === "enabled").length, [q]), J = (0, p.useMemo)(() => {
		let e = re.filters.status;
		return e ? e === "open" ? q.filter((e) => e.statusKey === "enabled") : q.filter((t) => t.statusKey === e) : q;
	}, [q, re.filters.status]), de = (0, p.useMemo)(() => {
		let t = [{
			value: EE,
			label: e("statusFilterOpen"),
			count: ue
		}], n = le.get("enabled");
		n && t.push({
			value: "enabled",
			label: e("statusEnabled"),
			count: n
		});
		let r = le.get("disabled");
		return r && t.push({
			value: "disabled",
			label: e("statusDisabled"),
			count: r
		}), t;
	}, [
		ue,
		le,
		e
	]), fe = (0, p.useMemo)(() => [
		{
			id: "name",
			enableSorting: !1,
			header: e("colScheduleName"),
			cell: ({ row: { original: e } }) => /* @__PURE__ */ (0, Y.jsx)("span", {
				className: "text-xs font-medium text-foreground",
				children: e.schedule.name || e.schedule.title || e.schedule.id
			})
		},
		{
			id: "cron",
			enableSorting: !1,
			header: e("colCron"),
			cell: ({ row: { original: e } }) => /* @__PURE__ */ (0, Y.jsx)("span", {
				className: "font-mono text-[11px] text-muted-foreground",
				children: e.schedule.cron || e.schedule.schedule || e.schedule.id
			})
		},
		{
			id: "status",
			enableSorting: !1,
			header: () => /* @__PURE__ */ (0, Y.jsx)(wT, {
				label: e("colStatus"),
				allLabel: e("filterAllStatuses"),
				value: re.filters.status,
				options: de,
				onChange: (e) => re.setFilter("status", e)
			}),
			cell: ({ row: { original: t } }) => /* @__PURE__ */ (0, Y.jsx)(aD, {
				status: t.statusKey === "enabled" ? "pass" : "cancelled",
				label: t.statusKey === "enabled" ? e("statusEnabled") : e("statusDisabled")
			})
		},
		{
			id: "actions",
			enableSorting: !1,
			header: e("colActions"),
			cell: ({ row: { original: n } }) => t?.admin ? /* @__PURE__ */ (0, Y.jsx)("div", {
				className: "flex justify-end",
				children: /* @__PURE__ */ (0, Y.jsxs)("button", {
					type: "button",
					disabled: z === n.schedule.id,
					onClick: () => void se(n.schedule.id),
					className: "inline-flex items-center gap-1 rounded-md border border-input bg-background px-2.5 py-1 text-[11px] font-medium hover:bg-accent disabled:opacity-50",
					children: [/* @__PURE__ */ (0, Y.jsx)(we, { className: "size-3" }), e("actionRunSchedule")]
				})
			}) : /* @__PURE__ */ (0, Y.jsx)("span", {
				className: "text-xs text-muted-foreground",
				children: e("metricDash")
			}),
			meta: { align: "end" }
		}
	], [
		e,
		re,
		de,
		t?.admin,
		z,
		se
	]);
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
							children: [/* @__PURE__ */ (0, Y.jsx)(iD, { className: "size-4" }), e("runnerTitle")]
						}), /* @__PURE__ */ (0, Y.jsx)(aD, { status: i?.active_backend === "benchyard_mcp" ? "ok" : "pending" })]
					}),
					/* @__PURE__ */ (0, Y.jsx)("p", {
						className: "mt-1 text-xs text-muted-foreground",
						children: e("runnerHint")
					}),
					t?.admin ? /* @__PURE__ */ (0, Y.jsxs)("form", {
						onSubmit: (e) => void ae(e),
						className: "mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3",
						children: [
							/* @__PURE__ */ (0, Y.jsxs)("label", {
								className: "flex items-center gap-2 text-xs sm:col-span-2 lg:col-span-3",
								children: [/* @__PURE__ */ (0, Y.jsx)("input", {
									type: "checkbox",
									checked: u,
									onChange: (e) => d(e.target.checked)
								}), /* @__PURE__ */ (0, Y.jsx)("span", { children: e("labelRunnerEnabled") })]
							}),
							/* @__PURE__ */ (0, Y.jsxs)("label", {
								className: "flex flex-col gap-1 text-xs sm:col-span-2",
								children: [/* @__PURE__ */ (0, Y.jsx)("span", {
									className: "text-muted-foreground",
									children: e("labelBenchyardUrl")
								}), /* @__PURE__ */ (0, Y.jsx)("input", {
									type: "url",
									value: f,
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
									value: j,
									onChange: (e) => M(e.target.value),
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
								className: "flex flex-col gap-1 text-xs sm:col-span-2 lg:col-span-3",
								children: [/* @__PURE__ */ (0, Y.jsx)("span", {
									className: "text-muted-foreground",
									children: e("labelConcurrencyMode")
								}), /* @__PURE__ */ (0, Y.jsx)("span", {
									className: "rounded-md border border-border bg-muted/30 px-2.5 py-1.5 text-xs",
									children: e("concurrencyAdaptive")
								})]
							}),
							/* @__PURE__ */ (0, Y.jsxs)("label", {
								className: "flex flex-col gap-1 text-xs",
								children: [/* @__PURE__ */ (0, Y.jsx)("span", {
									className: "text-muted-foreground",
									children: e("labelItemAgent")
								}), /* @__PURE__ */ (0, Y.jsx)("input", {
									type: "text",
									value: D,
									onChange: (e) => O(e.target.value),
									placeholder: "antigravity",
									className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
								})]
							}),
							/* @__PURE__ */ (0, Y.jsxs)("label", {
								className: "flex flex-col gap-1 text-xs",
								children: [/* @__PURE__ */ (0, Y.jsx)("span", {
									className: "text-muted-foreground",
									children: e("labelItemModel")
								}), /* @__PURE__ */ (0, Y.jsx)("input", {
									type: "text",
									value: k,
									onChange: (e) => A(e.target.value),
									placeholder: "gemini-pro-orchestrator",
									className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
								})]
							}),
							i?.has_token ? /* @__PURE__ */ (0, Y.jsxs)("label", {
								className: "flex items-center gap-2 self-end pb-1.5 text-xs",
								children: [/* @__PURE__ */ (0, Y.jsx)("input", {
									type: "checkbox",
									checked: N,
									onChange: (e) => P(e.target.checked)
								}), /* @__PURE__ */ (0, Y.jsx)("span", { children: e("labelClearToken") })]
							}) : /* @__PURE__ */ (0, Y.jsx)("div", {}),
							/* @__PURE__ */ (0, Y.jsxs)("div", {
								className: "flex flex-wrap items-center justify-end gap-2 sm:col-span-2 lg:col-span-3",
								children: [/* @__PURE__ */ (0, Y.jsx)("button", {
									type: "button",
									disabled: F,
									onClick: () => void oe(),
									className: "rounded-md border border-input bg-background px-3 py-1.5 text-xs font-medium hover:bg-accent disabled:opacity-50",
									children: e(F ? "actionTestingRunner" : "actionTestRunner")
								}), /* @__PURE__ */ (0, Y.jsx)("button", {
									type: "submit",
									className: "rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90",
									children: e("actionSaveRunner")
								})]
							}),
							L ? /* @__PURE__ */ (0, Y.jsx)("div", {
								className: `rounded-md px-3 py-2 text-xs sm:col-span-2 lg:col-span-3 ${L.ok ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "border border-destructive/30 bg-destructive/10 text-destructive"}`,
								children: L.text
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
							/* @__PURE__ */ (0, Y.jsxs)("div", {
								className: "sm:col-span-2",
								children: [/* @__PURE__ */ (0, Y.jsxs)("span", {
									className: "text-muted-foreground",
									children: [e("labelConcurrencyMode"), ": "]
								}), /* @__PURE__ */ (0, Y.jsx)("span", { children: e("concurrencyAdaptive") })]
							}),
							/* @__PURE__ */ (0, Y.jsxs)("div", { children: [/* @__PURE__ */ (0, Y.jsxs)("span", {
								className: "text-muted-foreground",
								children: [e("labelItemAgent"), ": "]
							}), /* @__PURE__ */ (0, Y.jsx)("span", {
								className: "font-mono",
								children: i?.item_agent || "antigravity"
							})] }),
							/* @__PURE__ */ (0, Y.jsxs)("div", { children: [/* @__PURE__ */ (0, Y.jsxs)("span", {
								className: "text-muted-foreground",
								children: [e("labelItemModel"), ": "]
							}), /* @__PURE__ */ (0, Y.jsx)("span", {
								className: "font-mono",
								children: i?.item_model || "gemini-pro-orchestrator"
							})] })
						]
					})
				]
			}),
			/* @__PURE__ */ (0, Y.jsxs)("div", {
				className: "grid grid-cols-1 gap-4 lg:grid-cols-2",
				children: [/* @__PURE__ */ (0, Y.jsxs)("section", {
					className: "flex min-w-0 flex-col gap-2",
					children: [
						/* @__PURE__ */ (0, Y.jsxs)("h2", {
							className: "flex items-center gap-1.5 text-sm font-medium",
							children: [/* @__PURE__ */ (0, Y.jsx)(V, { className: "size-4" }), e("schedulesTitle")]
						}),
						n?.schedule_error ? /* @__PURE__ */ (0, Y.jsx)("p", {
							className: "text-xs text-destructive",
							children: n.schedule_error
						}) : null,
						/* @__PURE__ */ (0, Y.jsx)(bE, {
							caption: e("schedulesTitle"),
							density: "compact",
							selectable: !1,
							data: J,
							columns: fe,
							getRowId: (e) => e.schedule.id,
							empty: /* @__PURE__ */ (0, Y.jsx)(rD, {
								totalCount: q.length,
								openOnlyActive: re.openOnlyActive,
								emptyLabel: e("schedulesEmpty"),
								onShowAll: re.showAll,
								onReset: () => re.resetFilters(ue, q.length)
							})
						})
					]
				}), /* @__PURE__ */ (0, Y.jsxs)("section", {
					className: "rounded-lg border border-border bg-card p-4",
					children: [
						/* @__PURE__ */ (0, Y.jsxs)("h2", {
							className: "flex items-center gap-1.5 text-sm font-medium",
							children: [/* @__PURE__ */ (0, Y.jsx)(st, { className: "size-4" }), e("guardTitle")]
						}),
						/* @__PURE__ */ (0, Y.jsxs)("form", {
							onSubmit: (e) => void ie(e),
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
									/* @__PURE__ */ (0, Y.jsx)(sD, { level: c.level }),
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
					onSubmit: (e) => void ce(e),
					className: "mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3",
					children: [
						/* @__PURE__ */ (0, Y.jsxs)("div", {
							className: "flex flex-col gap-1 text-xs sm:col-span-3",
							children: [/* @__PURE__ */ (0, Y.jsx)("span", {
								className: "text-muted-foreground",
								children: e("labelConcurrencyMode")
							}), /* @__PURE__ */ (0, Y.jsx)("span", {
								className: "rounded-md border border-border bg-muted/30 px-2.5 py-1.5",
								children: e("concurrencyAdaptive")
							})]
						}),
						/* @__PURE__ */ (0, Y.jsxs)("label", {
							className: "flex flex-col gap-1 text-xs",
							children: [/* @__PURE__ */ (0, Y.jsx)("span", {
								className: "text-muted-foreground",
								children: e("labelPerRepoCap")
							}), /* @__PURE__ */ (0, Y.jsx)("input", {
								type: "number",
								min: 0,
								max: 50,
								value: H,
								onChange: (e) => U(Number(e.target.value)),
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
								value: W,
								onChange: (e) => G(Number(e.target.value)),
								className: "rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs"
							})]
						}),
						/* @__PURE__ */ (0, Y.jsxs)("label", {
							className: "flex items-center gap-2 text-xs",
							children: [/* @__PURE__ */ (0, Y.jsx)("input", {
								type: "checkbox",
								checked: K,
								onChange: (e) => ee(e.target.checked)
							}), /* @__PURE__ */ (0, Y.jsx)("span", { children: e("labelAutoHealL1") })]
						}),
						/* @__PURE__ */ (0, Y.jsxs)("label", {
							className: "flex items-center gap-2 text-xs",
							children: [/* @__PURE__ */ (0, Y.jsx)("input", {
								type: "checkbox",
								checked: te,
								onChange: (e) => ne(e.target.checked)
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
// src/owl-followup.tsx
function TD(e) {
	return e ? e.runner_status !== "done" && e.runner_status !== "archived" : !1;
}
function ED(e, t) {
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
function eO({ task: e, agentUrl: t, agentState: n, linkedItemId: r }) {
	if (r != null) return "item";
	if (t || n) return "session";
	let i = e.auto_followup_state || "";
	return i === "confirming_hit_1" ? "debounce" : i === "awaiting_verify" ? "awaiting_verify" : i === "queued_for_governor" ? (e.autonomy_level || "").toUpperCase() === "L1_SAFE_HEAL" ? "l1_heal" : "queued" : i === "manual_only" ? "manual" : "observe";
}
function tO(e, t, n, r) {
	let i = t.get(e);
	if (!i) return "observe";
	let { task: a, dispatch: o } = i, s = a.session_id && n && (a.workspace_id || r) ? `${n}/w/${encodeURIComponent(a.workspace_id || r)}/s/${encodeURIComponent(a.session_id)}` : void 0;
	return eO({
		task: a,
		agentUrl: o?.session_url || s,
		agentState: o?.state || (a.session_id ? a.runner_status : "")
	});
}
function nO(e, t, n = 0) {
	switch (e) {
		case "item": return t("agentKindItem");
		case "session": return t("agentKindSession");
		case "l1_heal": return t("followupL1Heal");
		case "debounce": return t("followupDebounce");
		case "awaiting_verify": return t("followupAwaitingVerify");
		case "queued": return t(n === 0 ? "followupQueuedDispatch" : "followupRepoBusy");
		case "manual": return t("followupManual");
		default: return t("followupObserveOnly");
	}
}
function rO({ task: e, perRepoOpenPrCap: t = 0 }) {
	let n = er(), r = e.auto_followup_state || "";
	if (r === "confirming_hit_1") return /* @__PURE__ */ (0, Y.jsx)("span", {
		className: "inline-flex items-center rounded-full bg-amber-500/12 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-300",
		children: n("followupDebounce")
	});
	if (r === "awaiting_verify") return /* @__PURE__ */ (0, Y.jsx)("span", {
		className: "inline-flex items-center rounded-full bg-emerald-500/12 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300",
		children: n("followupAwaitingVerify")
	});
	if (r === "queued_for_governor") {
		let r = (e.autonomy_level || "").toUpperCase() === "L1_SAFE_HEAL" ? "followupL1Heal" : t === 0 ? "followupQueuedDispatch" : "followupRepoBusy";
		return /* @__PURE__ */ (0, Y.jsx)("span", {
			className: "inline-flex items-center rounded-full bg-sky-500/12 px-2 py-0.5 text-[11px] font-medium text-sky-700 dark:text-sky-300",
			children: n(r)
		});
	}
	return r === "manual_only" ? /* @__PURE__ */ (0, Y.jsx)("span", {
		className: "inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground",
		children: n("followupManual")
	}) : /* @__PURE__ */ (0, Y.jsx)("span", {
		className: "inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground",
		children: n("followupObserveOnly")
	});
}
function iO({ dedupKey: e, index: t, runnerBase: n, runnerWs: r, perRepoOpenPrCap: i = 0 }) {
	let a = er(), o = t.get(e);
	if (!o) return /* @__PURE__ */ (0, Y.jsx)("span", {
		className: "inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground",
		children: a("followupObserveOnly")
	});
	let { task: s, dispatch: c } = o, l = s.session_id && n && (s.workspace_id || r) ? `${n}/w/${encodeURIComponent(s.workspace_id || r)}/s/${encodeURIComponent(s.session_id)}` : void 0, u = c?.session_url || l, d = c?.state || (s.session_id ? s.runner_status : "");
	return !d && !u ? /* @__PURE__ */ (0, Y.jsx)(rO, {
		task: s,
		perRepoOpenPrCap: i
	}) : /* @__PURE__ */ (0, Y.jsxs)("div", {
		className: "flex flex-wrap items-center gap-1.5",
		children: [u ? /* @__PURE__ */ (0, Y.jsx)(lD, {
			url: u,
			refLabel: s.ref
		}) : /* @__PURE__ */ (0, Y.jsx)("span", {
			className: "font-mono text-[11px]",
			children: s.ref
		}), d ? /* @__PURE__ */ (0, Y.jsx)(oD, { state: d }) : null]
	});
}
// src/views/logs.tsx
m();
var aO = [
	"app",
	"status",
	"ticket",
	"agent"
], oO = [
	"unexpected",
	"expired",
	"suppressed"
], sO = "__none__", cO = ["app", "status"], lO = 5e4;
function uO(e, t) {
	switch (e) {
		case EE: return t("statusFilterOpen");
		case "unexpected": return t("filterUnexpected");
		case "expired": return t("filterExpired");
		case "suppressed": return t("filterSuppressed");
		default: return e;
	}
}
function dO() {
	let e = er(), t = (0, or.useItemPreview)(), { overview: n, omni: r, agents: i, refresh: a } = rr(), o = (n?.runner?.benchyard_url ?? "").replace(/\/+$/, ""), s = n?.runner?.workspace ?? "", c = r?.quota_usage?.per_repo_open_pr_cap ?? n?.omni_summary?.quota?.per_repo_open_pr_cap ?? r?.settings.per_repo_open_pr_cap ?? 0, l = (0, p.useMemo)(() => ED(n?.tasks, i?.dispatches), [n?.tasks, i?.dispatches]), u = eD({
		keys: aO,
		statusKey: "status",
		defaultStatus: EE
	}), d = eD({
		keys: cO,
		statusKey: "status",
		prefix: "v_",
		defaultStatus: EE
	}), [f, m] = (0, p.useState)(null), [h, g] = (0, p.useState)(null), [_, v] = (0, p.useState)(!1), [y, b] = (0, p.useState)(""), [x, S] = (0, p.useState)([]), C = n?.latest_inspection?.findings, w = C?.volumes, T = C?.noise_evaluation, E = (0, p.useMemo)(() => [
		...(T?.unexpected ?? []).map((e) => ({
			bucket: "unexpected",
			cluster: e
		})),
		...(T?.expired ?? []).map((e) => ({
			bucket: "expired",
			cluster: e
		})),
		...(T?.suppressed ?? []).map((e) => ({
			bucket: "suppressed",
			cluster: e
		}))
	].map(({ bucket: e, cluster: t }) => {
		let n = e === "expired" ? `expired-noise:${t.fingerprint}` : `fp:${t.fingerprint}`, r = (t.ticket || "").trim();
		return {
			id: `${e}:${t.app}:${t.fingerprint}`,
			bucket: e,
			cluster: t,
			dedupKey: n,
			ticketKey: r || sO,
			ticketItemId: fr(r),
			agentKey: tO(n, l, o, s)
		};
	}), [
		T,
		l,
		o,
		s
	]), D = (0, p.useMemo)(() => E.filter((e) => e.bucket === "unexpected" || e.bucket === "expired").length, [E]), O = (0, p.useMemo)(() => {
		let e = u.q.trim().toLowerCase();
		return e ? E.filter(({ cluster: t }) => `${t.app} ${t.fingerprint} ${t.template ?? ""} ${t.sample ?? ""} ${t.ticket ?? ""}`.toLowerCase().includes(e)) : E;
	}, [E, u.q]), k = (0, p.useCallback)((e) => O.filter((t) => aO.every((n) => n === e || !u.filters[n] || function(e, t, n) {
		switch (t) {
			case "app": return e.cluster.app === n;
			case "status": return n === "open" ? e.bucket === "unexpected" || e.bucket === "expired" : e.bucket === n;
			case "ticket": return e.ticketKey === n;
			case "agent": return e.agentKey === n;
		}
	}(t, n, u.filters[n]))), [O, u.filters]), A = (0, p.useMemo)(() => k(), [k]), j = (0, p.useMemo)(() => tD(k("app").map((e) => e.cluster.app)), [k]), M = (0, p.useMemo)(() => k("status"), [k]), N = (0, p.useMemo)(() => tD(M.map((e) => e.bucket)), [M]), P = (0, p.useMemo)(() => M.filter((e) => e.bucket === "unexpected" || e.bucket === "expired").length, [M]), F = (0, p.useMemo)(() => tD(k("ticket").map((e) => e.ticketKey)), [k]), I = (0, p.useMemo)(() => tD(k("agent").map((e) => e.agentKey)), [k]), L = (0, p.useMemo)(() => nD(j), [j]), R = (0, p.useMemo)(() => {
		let t = [{
			value: EE,
			label: e("statusFilterOpen"),
			count: P
		}];
		for (let n of oO) {
			let r = N.get(n);
			r && t.push({
				value: n,
				label: uO(n, e),
				count: r
			});
		}
		return t;
	}, [
		P,
		N,
		e
	]), z = (0, p.useMemo)(() => nD(F, (t) => t === sO ? e("filterNoRule") : t), [F, e]), B = (0, p.useMemo)(() => nD(I, (t) => nO(t, e, c)), [
		I,
		e,
		c
	]), V = (0, p.useCallback)(async (e) => {
		m(e.id), g(e.cluster), v(!0), b(""), S([]);
		try {
			let t = await hn({
				app: e.cluster.app,
				around_ts: e.cluster.last_ts ? Math.floor(e.cluster.last_ts) : void 0,
				window_s: 120
			});
			S(t.lines ?? []);
		} catch (e) {
			b(e.message || "failed");
		} finally {
			v(!1);
		}
	}, []), H = (0, p.useMemo)(() => [
		{
			id: "app",
			enableSorting: !1,
			header: () => /* @__PURE__ */ (0, Y.jsx)(wT, {
				label: e("colApp"),
				allLabel: e("filterAllApps"),
				value: u.filters.app,
				options: L,
				onChange: (e) => u.setFilter("app", e)
			}),
			cell: ({ row: { original: e } }) => /* @__PURE__ */ (0, Y.jsx)("span", {
				className: "font-mono text-[11px]",
				children: e.cluster.app
			})
		},
		{
			id: "status",
			enableSorting: !1,
			header: () => /* @__PURE__ */ (0, Y.jsx)(wT, {
				label: e("colStatus"),
				allLabel: e("filterAllStatuses"),
				value: u.filters.status,
				options: R,
				onChange: (e) => u.setFilter("status", e)
			}),
			cell: ({ row: { original: t } }) => /* @__PURE__ */ (0, Y.jsx)("span", {
				className: ol("rounded-full px-2 py-0.5 text-[11px] font-medium", t.bucket === "unexpected" ? "bg-destructive/12 text-destructive" : t.bucket === "expired" ? "bg-amber-500/20 text-amber-800 dark:text-amber-200" : "bg-muted text-muted-foreground"),
				children: uO(t.bucket, e)
			})
		},
		{
			id: "count",
			accessorFn: (e) => e.cluster.count,
			header: e("colCount"),
			enableSorting: !0,
			cell: ({ row: { original: e } }) => e.cluster.count,
			meta: {
				align: "end",
				cellClassName: "font-mono text-xs tabular-nums"
			}
		},
		{
			id: "fingerprint",
			enableSorting: !1,
			header: e("colFingerprint"),
			cell: ({ row: { original: e } }) => /* @__PURE__ */ (0, Y.jsx)("span", {
				className: "font-mono text-[11px] text-muted-foreground",
				children: e.cluster.fingerprint.slice(0, 12)
			})
		},
		{
			id: "template",
			enableSorting: !1,
			header: e("colTemplate"),
			cell: ({ row: { original: t } }) => /* @__PURE__ */ (0, Y.jsx)("span", {
				className: "block max-w-md truncate font-mono text-[11px]",
				children: t.cluster.template || t.cluster.sample || e("metricDash")
			}),
			meta: { cellClassName: "max-w-md" }
		},
		{
			id: "ticket",
			enableSorting: !1,
			header: () => /* @__PURE__ */ (0, Y.jsx)(wT, {
				label: e("colTicket"),
				allLabel: e("filterAllRules"),
				value: u.filters.ticket,
				options: z,
				onChange: (e) => u.setFilter("ticket", e)
			}),
			cell: ({ row: { original: n } }) => n.ticketItemId == null ? n.cluster.ticket ? /* @__PURE__ */ (0, Y.jsx)("span", {
				className: "font-mono text-[11px] text-muted-foreground",
				children: n.cluster.ticket
			}) : /* @__PURE__ */ (0, Y.jsx)("span", {
				className: "text-xs text-muted-foreground",
				children: e("metricDash")
			}) : /* @__PURE__ */ (0, Y.jsx)("button", {
				type: "button",
				onClick: () => t(n.ticketItemId),
				"aria-label": e("openAcahtiItemBtn", { ref: (0, or.itemRef)(n.ticketItemId) }),
				className: "inline-flex items-center rounded-md border border-primary/35 bg-primary/10 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-primary hover:bg-primary/20",
				children: (0, or.itemRef)(n.ticketItemId)
			})
		},
		{
			id: "agent",
			enableSorting: !1,
			header: () => /* @__PURE__ */ (0, Y.jsx)(wT, {
				label: e("colAgent"),
				allLabel: e("filterAllAgents"),
				value: u.filters.agent,
				options: B,
				onChange: (e) => u.setFilter("agent", e)
			}),
			cell: ({ row: { original: e } }) => /* @__PURE__ */ (0, Y.jsx)(iO, {
				dedupKey: e.dedupKey,
				index: l,
				runnerBase: o,
				runnerWs: s,
				perRepoOpenPrCap: c
			})
		}
	], [
		e,
		u,
		L,
		R,
		z,
		B,
		t,
		l,
		o,
		s,
		c
	]), U = (0, p.useMemo)(() => (w ?? []).map((e) => {
		let t = l.get(`opt:log-volume:${e.app}`);
		return {
			volume: e,
			statusKey: e.count >= lO || TD(t?.task) ? "breach" : "normal"
		};
	}), [w, l]), W = (0, p.useMemo)(() => U.filter((e) => e.statusKey === "breach").length, [U]), G = (0, p.useCallback)((e) => U.filter((t) => cO.every((n) => n === e || !d.filters[n] || function(e, t, n) {
		switch (t) {
			case "app": return e.volume.app === n;
			case "status": return n === "open" ? e.statusKey === "breach" : e.statusKey === n;
		}
	}(t, n, d.filters[n]))), [U, d.filters]), K = (0, p.useMemo)(() => G(), [G]), ee = (0, p.useMemo)(() => tD(G("app").map((e) => e.volume.app)), [G]), te = (0, p.useMemo)(() => G("status"), [G]), ne = (0, p.useMemo)(() => tD(te.map((e) => e.statusKey)), [te]), re = (0, p.useMemo)(() => te.filter((e) => e.statusKey === "breach").length, [te]), ie = (0, p.useMemo)(() => nD(ee), [ee]), ae = (0, p.useMemo)(() => {
		let t = [{
			value: EE,
			label: e("statusFilterOpen"),
			count: re
		}], n = ne.get("breach");
		n && t.push({
			value: "breach",
			label: e("statusVolumeBreach"),
			count: n
		});
		let r = ne.get("normal");
		return r && t.push({
			value: "normal",
			label: e("statusVolumeNormal"),
			count: r
		}), t;
	}, [
		re,
		ne,
		e
	]), oe = (0, p.useMemo)(() => [
		{
			id: "app",
			enableSorting: !1,
			header: () => /* @__PURE__ */ (0, Y.jsx)(wT, {
				label: e("colApp"),
				allLabel: e("filterAllApps"),
				value: d.filters.app,
				options: ie,
				onChange: (e) => d.setFilter("app", e)
			}),
			cell: ({ row: { original: e } }) => /* @__PURE__ */ (0, Y.jsx)("span", {
				className: "font-mono text-[11px]",
				children: e.volume.app
			})
		},
		{
			id: "status",
			enableSorting: !1,
			header: () => /* @__PURE__ */ (0, Y.jsx)(wT, {
				label: e("colStatus"),
				allLabel: e("filterAllStatuses"),
				value: d.filters.status,
				options: ae,
				onChange: (e) => d.setFilter("status", e)
			}),
			cell: ({ row: { original: t } }) => /* @__PURE__ */ (0, Y.jsx)(aD, {
				status: t.statusKey === "breach" ? "fail" : "pass",
				label: t.statusKey === "breach" ? e("statusVolumeBreach") : e("statusVolumeNormal")
			})
		},
		{
			id: "count",
			accessorFn: (e) => e.volume.count,
			header: e("colCount"),
			enableSorting: !0,
			cell: ({ row: { original: e } }) => e.volume.count.toLocaleString(),
			meta: {
				align: "end",
				cellClassName: "font-mono text-xs tabular-nums"
			}
		}
	], [
		e,
		d,
		ie,
		ae
	]), se = `${u.q}|${aO.map((e) => u.filters[e]).join("|")}`;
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
				})] }), /* @__PURE__ */ (0, Y.jsx)(uD, {
					label: e("actionRefresh"),
					onClick: () => void a(),
					children: /* @__PURE__ */ (0, Y.jsx)(tt, { className: "size-4" })
				})]
			}),
			/* @__PURE__ */ (0, Y.jsxs)("div", {
				className: "grid grid-cols-1 gap-4 lg:grid-cols-2",
				children: [/* @__PURE__ */ (0, Y.jsxs)("section", {
					className: "flex min-w-0 flex-col gap-2",
					children: [/* @__PURE__ */ (0, Y.jsx)("h2", {
						className: "text-sm font-medium",
						children: e("volumesTitle")
					}), /* @__PURE__ */ (0, Y.jsx)(bE, {
						caption: e("volumesTitle"),
						density: "compact",
						selectable: !1,
						data: K,
						columns: oe,
						getRowId: (e) => e.volume.app,
						empty: /* @__PURE__ */ (0, Y.jsx)(rD, {
							totalCount: U.length,
							openOnlyActive: d.openOnlyActive,
							emptyLabel: e("volumesEmpty"),
							onShowAll: d.showAll,
							onReset: () => d.resetFilters(W, U.length)
						})
					})]
				}), /* @__PURE__ */ (0, Y.jsxs)("section", {
					className: "min-w-0 rounded-lg border border-border bg-card",
					children: [/* @__PURE__ */ (0, Y.jsxs)("div", {
						className: "flex items-center justify-between border-b border-border px-3 py-2.5",
						children: [/* @__PURE__ */ (0, Y.jsx)("span", {
							className: "text-sm font-medium",
							children: e("drilldownTitle")
						}), h ? /* @__PURE__ */ (0, Y.jsx)("span", {
							className: "font-mono text-[11px] text-muted-foreground",
							children: h.app
						}) : null]
					}), /* @__PURE__ */ (0, Y.jsx)("div", {
						className: "p-3 text-xs",
						children: h ? _ ? /* @__PURE__ */ (0, Y.jsx)("p", {
							className: "text-muted-foreground",
							children: e("drilldownLoading")
						}) : y ? /* @__PURE__ */ (0, Y.jsx)("p", {
							className: "text-destructive",
							children: y
						}) : x.length === 0 ? /* @__PURE__ */ (0, Y.jsx)("p", {
							className: "text-muted-foreground",
							children: e("drilldownEmpty")
						}) : /* @__PURE__ */ (0, Y.jsx)("div", {
							className: "max-h-60 space-y-1 overflow-y-auto rounded-md bg-muted/40 p-2 font-mono text-[11px]",
							children: x.map((e, t) => /* @__PURE__ */ (0, Y.jsxs)("div", {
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
				className: "flex min-w-0 flex-col gap-2",
				children: [/* @__PURE__ */ (0, Y.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, Y.jsx)("h2", {
						className: "text-sm font-medium",
						children: e("fingerprintsTitle")
					}), /* @__PURE__ */ (0, Y.jsx)(TE, {
						value: u.q,
						onChange: u.setQ,
						label: e("searchFingerprints")
					})]
				}), /* @__PURE__ */ (0, Y.jsx)(bE, {
					caption: e("fingerprintsTitle"),
					data: A,
					columns: H,
					getRowId: (e) => e.id,
					selectable: !0,
					selectionResetKey: se,
					highlightedRowId: f,
					onRowClick: (e) => void V(e),
					rowClassName: (e) => ol("cursor-pointer", e.bucket === "expired" && "bg-amber-500/8"),
					empty: /* @__PURE__ */ (0, Y.jsx)(rD, {
						totalCount: E.length,
						openOnlyActive: u.openOnlyActive,
						emptyLabel: e("fingerprintsEmpty"),
						onShowAll: u.showAll,
						onReset: () => u.resetFilters(D, E.length)
					})
				})]
			})
		]
	});
}
// src/task-domains.ts
var fO = /* @__PURE__ */ new Set([
	"probe",
	"compute",
	"availability",
	"metric-breach",
	"argos-regression"
]), pO = /* @__PURE__ */ new Set([
	"log-fingerprint",
	"expired-noise",
	"log-volume",
	"observability"
]), mO = /* @__PURE__ */ new Set([
	"policy-bundle",
	"upstream-drift",
	"dependency-skew",
	"dockerfile-base",
	"fastapi-alembic",
	"frontend-i18n",
	"ci-coverage"
]), hO = /* @__PURE__ */ new Set([
	"pipeline-failure",
	"canary-regression",
	"tls",
	"capacity"
]);
// src/views/overview.tsx
m();
var gO = [
	"domain",
	"target",
	"level",
	"status",
	"agent"
], _O = [
	"probe_argos",
	"logs",
	"repos",
	"pipeline"
], vO = [
	"BLOCKED",
	"L3",
	"L2",
	"L1",
	"L0"
], yO = [
	"pending",
	"running",
	"waiting",
	"queued",
	"failed",
	"idle",
	"done",
	"archived"
], bO = /* @__PURE__ */ new Set([
	"pending",
	"queued",
	"running",
	"waiting",
	"failed"
]);
function xO(e, t) {
	switch (e) {
		case EE: return t("statusFilterOpen");
		case "pending": return t("statusPendingOpen");
		case "running": return t("agentStateRunning");
		case "waiting": return t("agentStateWaiting");
		case "queued": return t("agentStateQueued");
		case "failed": return t("agentStateFailed");
		case "idle": return t("agentStateIdle");
		case "done": return t("agentStateDone");
		case "archived": return t("agentStateArchived");
		default: return e;
	}
}
function SO(e, t) {
	switch (e) {
		case "probe_argos": return t("domainProbeArgos");
		case "logs": return t("domainLogs");
		case "repos": return t("domainRepos");
		case "pipeline": return t("domainPipeline");
		default: return t("domainAll");
	}
}
function CO() {
	let e = er(), t = (0, or.useItemPreview)(), { me: n } = (0, xD.useSession)(), { overview: r, omni: i, agents: a, loading: o, error: s, refresh: c, startInspect: l, startOmniSync: u, muteTaskItem: d } = rr(), { q: f, setQ: m, filters: h, setFilter: g, openOnlyActive: _, showAll: v, resetFilters: y } = eD({
		keys: gO,
		statusKey: "status",
		defaultStatus: EE
	}), b = i?.quota_usage ?? r?.omni_summary?.quota ?? {}, x = (r?.runner?.benchyard_url ?? "").replace(/\/+$/, ""), S = r?.runner?.workspace ?? "", C = b.per_repo_open_pr_cap ?? i?.settings.per_repo_open_pr_cap ?? 0, w = (0, p.useMemo)(() => {
		let e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Map();
		for (let n of a?.dispatches ?? []) n.task_id != null && !e.has(n.task_id) && e.set(n.task_id, n), n.session_id && !t.has(n.session_id) && t.set(n.session_id, n);
		return (r?.tasks ?? []).map((n) => {
			let r = e.get(n.id) ?? (n.session_id ? t.get(n.session_id) : void 0), i = n.session_id && x && (n.workspace_id || S) ? `${x}/w/${encodeURIComponent(n.workspace_id || S)}/s/${encodeURIComponent(n.session_id)}` : void 0, a = r?.session_url || i, o = (n.runner_status || "").toLowerCase(), s = r?.state || (n.session_id || o === "done" || o === "archived" || o === "idle" ? n.runner_status : ""), c = r?.state || (o === "healing" ? "running" : s), l = fr(n.ref);
			return {
				task: n,
				dispatch: r,
				agentUrl: a,
				agentState: s,
				badgeState: c,
				linkedItemId: l,
				domain: function(e) {
					let t = (e.category || "").toLowerCase();
					return fO.has(t) ? "probe_argos" : pO.has(t) ? "logs" : mO.has(t) ? "repos" : hO.has(t) ? "pipeline" : "probe_argos";
				}(n),
				levelKey: function(e) {
					let t = (e || "").toUpperCase();
					return t === "BLOCKED" ? "BLOCKED" : t === "L3_HUMAN_APPROVAL" ? "L3" : t === "L2_GITOPS_PR" ? "L2" : t === "L1_SAFE_HEAL" ? "L1" : "L0";
				}(n.autonomy_level),
				statusKey: function(e, t) {
					let n = (e.runner_status || "").toLowerCase(), r = (t?.state || "").toLowerCase();
					return n === "done" || r === "done" || r === "completed" ? "done" : n === "archived" || r === "archived" ? "archived" : n === "idle" || r === "idle" ? "idle" : n === "blocked" || r === "awaiting_approval" || r === "waiting" || r === "blocked" || r === "needs_input" ? "waiting" : n === "running" || n === "healing" || r === "running" || r === "working" ? "running" : n === "queued" || r === "queued" ? "queued" : n === "failed" || r === "failed" || r === "stopped" || r === "interrupted" ? "failed" : "pending";
				}(n, r),
				agentKey: eO({
					task: n,
					agentUrl: a,
					agentState: s,
					linkedItemId: l
				})
			};
		});
	}, [
		r?.tasks,
		a?.dispatches,
		x,
		S
	]), T = (0, p.useMemo)(() => w.filter((e) => bO.has(e.statusKey)).length, [w]), E = (0, p.useMemo)(() => {
		let e = f.trim().toLowerCase();
		return e ? w.filter((t) => `${t.task.target} ${t.task.title} ${t.task.detail} ${t.task.ref} ${t.task.resolved_repo ?? ""} ${t.task.category}`.toLowerCase().includes(e)) : w;
	}, [w, f]), D = (0, p.useCallback)((e) => E.filter((t) => gO.every((n) => n === e || !h[n] || function(e, t, n) {
		switch (t) {
			case "domain": return e.domain === n;
			case "target": return e.task.target === n;
			case "level": return e.levelKey === n;
			case "status": return n === "open" ? bO.has(e.statusKey) : e.statusKey === n;
			case "agent": return e.agentKey === n;
		}
	}(t, n, h[n]))), [E, h]), O = (0, p.useMemo)(() => D(), [D]), A = (0, p.useMemo)(() => D("domain"), [D]), j = (0, p.useMemo)(() => tD(A.map((e) => e.domain)), [A]), M = (0, p.useMemo)(() => tD(D("target").map((e) => e.task.target)), [D]), N = (0, p.useMemo)(() => tD(D("level").map((e) => e.levelKey)), [D]), P = (0, p.useMemo)(() => D("status"), [D]), F = (0, p.useMemo)(() => tD(P.map((e) => e.statusKey)), [P]), I = (0, p.useMemo)(() => P.filter((e) => bO.has(e.statusKey)).length, [P]), L = (0, p.useMemo)(() => tD(D("agent").map((e) => e.agentKey)), [D]), R = (0, p.useMemo)(() => {
		let t = [{
			value: EE,
			label: e("statusFilterOpen"),
			count: I
		}];
		for (let n of yO) {
			let r = F.get(n);
			r && t.push({
				value: n,
				label: xO(n, e),
				count: r
			});
		}
		return t;
	}, [
		I,
		F,
		e
	]), z = (0, p.useMemo)(() => vO.flatMap((e) => {
		let t = N.get(e);
		return t ? [{
			value: e,
			label: e,
			count: t
		}] : [];
	}), [N]), B = (0, p.useMemo)(() => _O.flatMap((t) => {
		let n = j.get(t);
		return n ? [{
			value: t,
			label: SO(t, e),
			count: n
		}] : [];
	}), [j, e]), V = (0, p.useMemo)(() => nD(M), [M]), H = (0, p.useMemo)(() => nD(L, (t) => nO(t, e, C)), [
		L,
		e,
		C
	]), U = (0, p.useMemo)(() => [{
		id: "__all__",
		label: e("domainAll"),
		count: A.length,
		pinned: !0
	}, ..._O.map((t) => ({
		id: t,
		label: SO(t, e),
		count: j.get(t) ?? 0
	}))], [
		j,
		A.length,
		e
	]), W = (0, p.useMemo)(() => [
		{
			id: "target",
			enableSorting: !1,
			header: () => /* @__PURE__ */ (0, Y.jsx)(wT, {
				label: e("colTarget"),
				allLabel: e("filterAllTargets"),
				value: h.target,
				options: V,
				onChange: (e) => g("target", e)
			}),
			cell: ({ row: { original: e } }) => /* @__PURE__ */ (0, Y.jsxs)("div", {
				className: "flex flex-col gap-0.5 font-mono text-[11px]",
				children: [/* @__PURE__ */ (0, Y.jsx)("span", { children: e.task.target }), e.task.resolved_repo ? /* @__PURE__ */ (0, Y.jsx)("span", {
					className: "truncate text-[10px] font-sans text-muted-foreground",
					children: e.task.resolved_repo
				}) : null]
			}),
			meta: { cellClassName: "min-w-36 max-w-56 whitespace-normal" }
		},
		{
			id: "domain",
			enableSorting: !1,
			header: () => /* @__PURE__ */ (0, Y.jsx)(wT, {
				label: e("colDomain"),
				allLabel: e("domainAll"),
				value: h.domain,
				options: B,
				onChange: (e) => g("domain", e)
			}),
			cell: ({ row: { original: t } }) => /* @__PURE__ */ (0, Y.jsx)("span", {
				className: "w-fit rounded bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground",
				children: SO(t.domain, e)
			})
		},
		{
			id: "issue",
			enableSorting: !1,
			header: e("colIssue"),
			cell: ({ row: { original: e } }) => /* @__PURE__ */ (0, Y.jsxs)("div", {
				className: "min-w-0 max-w-md",
				children: [/* @__PURE__ */ (0, Y.jsx)("div", {
					className: "truncate text-xs font-medium text-foreground",
					children: e.task.title
				}), /* @__PURE__ */ (0, Y.jsx)("div", {
					className: "truncate text-[11px] text-muted-foreground",
					children: e.task.detail
				})]
			}),
			meta: { cellClassName: "max-w-md whitespace-normal" }
		},
		{
			id: "level",
			enableSorting: !1,
			header: () => /* @__PURE__ */ (0, Y.jsx)(wT, {
				label: e("colLevel"),
				allLabel: e("filterAllLevels"),
				value: h.level,
				options: z,
				onChange: (e) => g("level", e)
			}),
			cell: ({ row: { original: e } }) => /* @__PURE__ */ (0, Y.jsx)(sD, { level: e.task.autonomy_level })
		},
		{
			id: "status",
			enableSorting: !1,
			header: () => /* @__PURE__ */ (0, Y.jsx)(wT, {
				label: e("colStatus"),
				allLabel: e("filterAllStatuses"),
				value: h.status,
				options: R,
				onChange: (e) => g("status", e)
			}),
			cell: ({ row: { original: e } }) => e.badgeState ? /* @__PURE__ */ (0, Y.jsx)(oD, { state: e.badgeState }) : /* @__PURE__ */ (0, Y.jsx)(rO, {
				task: e.task,
				perRepoOpenPrCap: C
			})
		},
		{
			id: "hits",
			accessorFn: (e) => e.task.hit_count,
			header: e("colHits"),
			enableSorting: !0,
			cell: ({ row: { original: e } }) => e.task.hit_count,
			meta: {
				align: "end",
				cellClassName: "font-mono text-xs tabular-nums"
			}
		},
		{
			id: "agent",
			enableSorting: !1,
			header: () => /* @__PURE__ */ (0, Y.jsx)(wT, {
				label: e("colAgent"),
				allLabel: e("filterAllAgents"),
				value: h.agent,
				options: H,
				onChange: (e) => g("agent", e)
			}),
			cell: ({ row: { original: n } }) => /* @__PURE__ */ (0, Y.jsxs)("div", {
				className: "flex flex-wrap items-center gap-1.5",
				children: [n.linkedItemId == null ? null : /* @__PURE__ */ (0, Y.jsx)("button", {
					type: "button",
					onClick: () => t(n.linkedItemId),
					"aria-label": e("openAcahtiItemBtn", { ref: (0, or.itemRef)(n.linkedItemId) }),
					className: "inline-flex items-center rounded-md border border-primary/35 bg-primary/10 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-primary hover:bg-primary/20",
					children: (0, or.itemRef)(n.linkedItemId)
				}), n.agentUrl ? /* @__PURE__ */ (0, Y.jsx)(lD, {
					url: n.agentUrl,
					refLabel: n.task.ref
				}) : n.agentState ? n.linkedItemId == null ? /* @__PURE__ */ (0, Y.jsx)("span", {
					className: "font-mono text-[11px]",
					children: n.task.ref
				}) : null : /* @__PURE__ */ (0, Y.jsx)("span", {
					className: "text-xs text-muted-foreground",
					children: e("metricDash")
				})]
			})
		},
		{
			id: "actions",
			enableSorting: !1,
			header: e("colActions"),
			cell: ({ row: { original: t } }) => /* @__PURE__ */ (0, Y.jsx)("div", {
				className: "flex items-center justify-end gap-1",
				children: /* @__PURE__ */ (0, Y.jsx)(uD, {
					label: e("actionMute14d"),
					onClick: () => void d(t.task),
					children: /* @__PURE__ */ (0, Y.jsx)(_t, { className: "size-3.5" })
				})
			}),
			meta: { align: "end" }
		}
	], [
		e,
		h,
		g,
		V,
		B,
		z,
		R,
		H,
		C,
		t,
		d
	]);
	if (o && !r) return /* @__PURE__ */ (0, Y.jsx)("div", {
		className: "p-6 text-sm text-muted-foreground",
		children: e("loading")
	});
	if (s && !r) return /* @__PURE__ */ (0, Y.jsxs)("div", {
		className: "flex flex-col items-start gap-3 p-6",
		children: [/* @__PURE__ */ (0, Y.jsx)("p", {
			className: "text-sm text-destructive",
			children: e("errorLoad", { msg: s })
		}), /* @__PURE__ */ (0, Y.jsx)("button", {
			type: "button",
			onClick: () => void c(),
			className: "rounded-md border border-input bg-background px-3 py-1.5 text-xs font-medium hover:bg-accent",
			children: e("retry")
		})]
	});
	let G = r?.pipeline, K = r?.heartbeat, ee = r?.latest_inspection?.min_tls_days, te = !!K?.busy_op, ne = b.dispatched_today ?? b.daily_dispatched ?? 0, re = b.dismiss_cooldown_days ?? i?.settings.dismiss_cooldown_days ?? 14, ie = a?.adaptive, ae = `${f}|${gO.map((e) => h[e]).join("|")}`;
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
							children: [/* @__PURE__ */ (0, Y.jsx)("span", { className: "size-1.5 rounded-full bg-emerald-500" }), te ? e("statusScanning", { op: K?.busy_op ?? "" }) : e("statusAlive")]
						})]
					}), /* @__PURE__ */ (0, Y.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: e("subtitleOverview")
					})]
				}), /* @__PURE__ */ (0, Y.jsxs)("div", {
					className: "flex items-center gap-1.5",
					children: [
						n?.admin ? /* @__PURE__ */ (0, Y.jsxs)(Y.Fragment, { children: [/* @__PURE__ */ (0, Y.jsx)(uD, {
							label: e("actionInspect"),
							disabled: te,
							onClick: () => void l(),
							children: /* @__PURE__ */ (0, Y.jsx)(xt, { className: "size-4" })
						}), /* @__PURE__ */ (0, Y.jsx)(uD, {
							label: e("actionSyncOmni"),
							onClick: () => void u(),
							children: /* @__PURE__ */ (0, Y.jsx)(k, { className: "size-4" })
						})] }) : null,
						/* @__PURE__ */ (0, Y.jsx)(uD, {
							label: e("actionRefresh"),
							onClick: () => void c(),
							children: /* @__PURE__ */ (0, Y.jsx)(tt, { className: "size-4" })
						}),
						/* @__PURE__ */ (0, Y.jsx)(St.Link, {
							to: "/argos",
							title: e("actionOpenArgos"),
							"aria-label": e("actionOpenArgos"),
							className: "inline-flex size-8 items-center justify-center rounded-md border border-input bg-background text-foreground hover:bg-accent",
							children: /* @__PURE__ */ (0, Y.jsx)(fe, { className: "size-4" })
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, Y.jsxs)("section", {
				className: "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, Y.jsx)(wO, {
						label: e("metricOpenAnomalies"),
						value: String(G?.open_tasks ?? 0)
					}),
					/* @__PURE__ */ (0, Y.jsx)(wO, {
						label: e("metricActiveAgents"),
						value: String(a?.running_count ?? 0),
						to: "/mothowl/agents"
					}),
					/* @__PURE__ */ (0, Y.jsx)(wO, {
						label: e("metricVerified"),
						value: String(G?.auto_verified_count ?? 0)
					}),
					/* @__PURE__ */ (0, Y.jsx)(wO, {
						label: e("metricMinTls"),
						value: ee == null ? e("metricDash") : e("metricDays", { days: ee })
					})
				]
			}),
			a && a.needs_human_count > 0 ? /* @__PURE__ */ (0, Y.jsxs)("section", {
				className: "flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/45 bg-amber-500/10 px-3 py-2 text-xs text-amber-900 dark:text-amber-200",
				children: [/* @__PURE__ */ (0, Y.jsx)("span", {
					className: "font-medium",
					children: e("fleetNeedsActionBanner", { count: a.needs_human_count })
				}), /* @__PURE__ */ (0, Y.jsx)(St.Link, {
					to: "/mothowl/agents",
					className: "font-semibold underline",
					children: e("fleetOpenQueue")
				})]
			}) : a?.configured ? /* @__PURE__ */ (0, Y.jsxs)("section", {
				className: "flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-900 dark:text-emerald-200",
				children: [/* @__PURE__ */ (0, Y.jsx)("span", { children: e("fleetNoAction") }), /* @__PURE__ */ (0, Y.jsx)(St.Link, {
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
						children: e("governorAdaptiveTitle")
					}), /* @__PURE__ */ (0, Y.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2 text-muted-foreground",
						children: [
							ie?.backpressure ? /* @__PURE__ */ (0, Y.jsx)("span", {
								className: "rounded-full bg-amber-500/15 px-2 py-0.5 font-medium text-amber-800 dark:text-amber-200",
								children: e("governorBackpressure", { reason: ie.reason || "pressure" })
							}) : /* @__PURE__ */ (0, Y.jsx)("span", {
								className: "rounded-full bg-emerald-500/12 px-2 py-0.5 font-medium text-emerald-800 dark:text-emerald-200",
								children: e("governorAdaptiveMode")
							}),
							/* @__PURE__ */ (0, Y.jsx)("span", { children: e("governorDailyUsed", { used: ne }) }),
							/* @__PURE__ */ (0, Y.jsx)("span", { children: C === 0 ? e("governorPerRepoUnlimited") : e("governorPerRepo", { cap: C }) }),
							/* @__PURE__ */ (0, Y.jsx)("span", { children: e("governorCooldown", { days: re }) })
						]
					})]
				})
			}),
			/* @__PURE__ */ (0, Y.jsxs)("section", {
				className: "flex min-w-0 flex-col gap-2",
				children: [/* @__PURE__ */ (0, Y.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, Y.jsx)("h2", {
						className: "text-sm font-medium",
						children: e("anomaliesTitle")
					}), /* @__PURE__ */ (0, Y.jsx)(TE, {
						value: f,
						onChange: m,
						label: e("searchAnomalies")
					})]
				}), /* @__PURE__ */ (0, Y.jsx)(bE, {
					caption: e("anomaliesTitle"),
					data: O,
					columns: W,
					getRowId: (e) => String(e.task.id),
					selectable: !0,
					selectionResetKey: ae,
					groupTabs: {
						items: U,
						value: h.domain || "__all__",
						"aria-label": e("colDomain"),
						onValueChange: (e) => g("domain", e === "__all__" ? "" : e)
					},
					selectionActions: ({ selectedRows: t, clear: n }) => /* @__PURE__ */ (0, Y.jsxs)(cl, {
						type: "button",
						size: "sm",
						variant: "outline",
						onClick: () => {
							Promise.allSettled(t.map((e) => d(e.task))).then(() => {
								n();
							});
						},
						children: [/* @__PURE__ */ (0, Y.jsx)(_t, { "aria-hidden": !0 }), e("actionBatchMute14d")]
					}),
					empty: /* @__PURE__ */ (0, Y.jsx)(rD, {
						totalCount: w.length,
						openOnlyActive: _,
						emptyLabel: e("anomaliesEmpty"),
						onShowAll: v,
						onReset: () => y(T, w.length)
					})
				})]
			})
		]
	});
}
function wO({ label: e, value: t, to: n }) {
	let r = /* @__PURE__ */ (0, Y.jsxs)(Y.Fragment, { children: [/* @__PURE__ */ (0, Y.jsx)("div", {
		className: "truncate text-[11px] text-muted-foreground",
		children: e
	}), /* @__PURE__ */ (0, Y.jsx)("div", {
		className: "mt-1 truncate font-mono text-xl font-semibold text-foreground",
		children: t
	})] }), i = "min-w-0 rounded-lg border border-border bg-card px-3.5 py-3";
	return n ? /* @__PURE__ */ (0, Y.jsx)(St.Link, {
		to: n,
		className: `${i} hover:bg-accent`,
		children: r
	}) : /* @__PURE__ */ (0, Y.jsx)("div", {
		className: i,
		children: r
	});
}
// src/views/probes.tsx
m();
var TO = [
	"group",
	"status",
	"agent"
], EO = [
	"fail",
	"pending",
	"pass",
	"skip"
];
function ek(e, t) {
	switch (e) {
		case EE: return t("statusFilterOpen");
		case "fail": return t("statusFail");
		case "pending": return t("statusPending");
		case "pass": return t("statusPass");
		case "skip": return t("statusSkip");
		default: return e;
	}
}
function tk() {
	let e = er(), { overview: t, omni: n, agents: r, refresh: i } = rr(), a = (t?.runner?.benchyard_url ?? "").replace(/\/+$/, ""), o = t?.runner?.workspace ?? "", s = n?.quota_usage?.per_repo_open_pr_cap ?? t?.omni_summary?.quota?.per_repo_open_pr_cap ?? n?.settings.per_repo_open_pr_cap ?? 0, c = (0, p.useMemo)(() => ED(t?.tasks, r?.dispatches), [t?.tasks, r?.dispatches]), { q: l, setQ: u, filters: d, setFilter: f, openOnlyActive: m, showAll: h, resetFilters: g } = eD({
		keys: TO,
		statusKey: "status",
		defaultStatus: EE
	}), _ = t?.instances ?? [], v = t?.latest_inspection?.report?.cases, y = (0, p.useMemo)(() => (v ?? []).map((e) => {
		let t = `inspect:${e.id}`, n = c.get(t);
		return {
			probe: e,
			groupKey: e.metrics?.instance || e.group || "default",
			statusKey: function(e) {
				let t = (e || "").toLowerCase();
				return t === "fail" || t === "error" || t === "rejected" ? "fail" : t === "pending" ? "pending" : t === "pass" || t === "ok" || t === "approved" ? "pass" : "skip";
			}(e.status),
			hasOpenTask: TD(n?.task),
			agentKey: tO(t, c, a, o)
		};
	}), [
		v,
		c,
		a,
		o
	]), b = (0, p.useMemo)(() => y.filter((e) => e.statusKey === "fail" || e.statusKey === "pending" || e.hasOpenTask).length, [y]), x = (0, p.useMemo)(() => {
		let e = l.trim().toLowerCase();
		return e ? y.filter(({ probe: t, groupKey: n }) => `${t.id} ${t.title} ${n} ${t.error} ${t.summary}`.toLowerCase().includes(e)) : y;
	}, [y, l]), S = (0, p.useCallback)((e) => x.filter((t) => TO.every((n) => n === e || !d[n] || function(e, t, n) {
		switch (t) {
			case "group": return e.groupKey === n;
			case "status": return n === "open" ? e.statusKey === "fail" || e.statusKey === "pending" || e.hasOpenTask : e.statusKey === n;
			case "agent": return e.agentKey === n;
		}
	}(t, n, d[n]))), [x, d]), C = (0, p.useMemo)(() => S(), [S]), w = (0, p.useMemo)(() => tD(S("group").map((e) => e.groupKey)), [S]), T = (0, p.useMemo)(() => S("status"), [S]), E = (0, p.useMemo)(() => tD(T.map((e) => e.statusKey)), [T]), D = (0, p.useMemo)(() => T.filter((e) => e.statusKey === "fail" || e.statusKey === "pending" || e.hasOpenTask).length, [T]), O = (0, p.useMemo)(() => tD(S("agent").map((e) => e.agentKey)), [S]), k = (0, p.useMemo)(() => nD(w), [w]), A = (0, p.useMemo)(() => {
		let t = [{
			value: EE,
			label: e("statusFilterOpen"),
			count: D
		}];
		for (let n of EO) {
			let r = E.get(n);
			r && t.push({
				value: n,
				label: ek(n, e),
				count: r
			});
		}
		return t;
	}, [
		D,
		E,
		e
	]), j = (0, p.useMemo)(() => nD(O, (t) => nO(t, e, s)), [
		O,
		e,
		s
	]), M = (0, p.useMemo)(() => [
		{
			id: "target",
			enableSorting: !1,
			header: e("colTarget"),
			cell: ({ row: { original: e } }) => /* @__PURE__ */ (0, Y.jsx)("span", {
				className: "text-xs font-medium text-foreground",
				children: e.probe.title
			})
		},
		{
			id: "group",
			enableSorting: !1,
			header: () => /* @__PURE__ */ (0, Y.jsx)(wT, {
				label: e("colGroup"),
				allLabel: e("filterAllGroups"),
				value: d.group,
				options: k,
				onChange: (e) => f("group", e)
			}),
			cell: ({ row: { original: e } }) => /* @__PURE__ */ (0, Y.jsx)("span", {
				className: "rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground",
				children: e.groupKey
			})
		},
		{
			id: "status",
			enableSorting: !1,
			header: () => /* @__PURE__ */ (0, Y.jsx)(wT, {
				label: e("colStatus"),
				allLabel: e("filterAllStatuses"),
				value: d.status,
				options: A,
				onChange: (e) => f("status", e)
			}),
			cell: ({ row: { original: e } }) => /* @__PURE__ */ (0, Y.jsx)(aD, { status: e.probe.status })
		},
		{
			id: "latency",
			accessorFn: (e) => e.probe.elapsed_s ?? 0,
			header: e("colLatency"),
			enableSorting: !0,
			cell: ({ row: { original: t } }) => e("metricSeconds", { sec: (t.probe.elapsed_s ?? 0).toFixed(2) }),
			meta: {
				align: "end",
				cellClassName: "font-mono text-xs tabular-nums"
			}
		},
		{
			id: "tls",
			accessorFn: (e) => e.probe.metrics?.tls_days_remaining ?? 1e400,
			header: e("colTls"),
			enableSorting: !0,
			cell: ({ row: { original: t } }) => {
				let n = t.probe.metrics?.tls_days_remaining;
				return n == null ? e("metricDash") : e("metricDays", { days: n });
			},
			meta: {
				align: "end",
				cellClassName: "font-mono text-xs tabular-nums"
			}
		},
		{
			id: "issue",
			enableSorting: !1,
			header: e("colIssue"),
			cell: ({ row: { original: e } }) => /* @__PURE__ */ (0, Y.jsx)("span", {
				className: "block max-w-md truncate text-xs text-muted-foreground",
				children: e.probe.error || e.probe.summary
			}),
			meta: { cellClassName: "max-w-md" }
		},
		{
			id: "agent",
			enableSorting: !1,
			header: () => /* @__PURE__ */ (0, Y.jsx)(wT, {
				label: e("colAgent"),
				allLabel: e("filterAllAgents"),
				value: d.agent,
				options: j,
				onChange: (e) => f("agent", e)
			}),
			cell: ({ row: { original: e } }) => /* @__PURE__ */ (0, Y.jsx)(iO, {
				dedupKey: `inspect:${e.probe.id}`,
				index: c,
				runnerBase: a,
				runnerWs: o,
				perRepoOpenPrCap: s
			})
		}
	], [
		e,
		d,
		f,
		k,
		A,
		j,
		c,
		a,
		o,
		s
	]), N = `${l}|${TO.map((e) => d[e]).join("|")}`;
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
						/* @__PURE__ */ (0, Y.jsx)(St.Link, {
							to: "/argos",
							title: e("actionOpenArgos"),
							"aria-label": e("actionOpenArgos"),
							className: "inline-flex size-8 items-center justify-center rounded-md border border-input bg-background text-foreground hover:bg-accent",
							children: /* @__PURE__ */ (0, Y.jsx)(fe, { className: "size-4" })
						}),
						/* @__PURE__ */ (0, Y.jsx)(St.Link, {
							to: "/metrics",
							title: e("actionOpenMetrics"),
							"aria-label": e("actionOpenMetrics"),
							className: "inline-flex size-8 items-center justify-center rounded-md border border-input bg-background text-foreground hover:bg-accent",
							children: /* @__PURE__ */ (0, Y.jsx)(U, { className: "size-4" })
						}),
						/* @__PURE__ */ (0, Y.jsx)(uD, {
							label: e("actionRefresh"),
							onClick: () => void i(),
							children: /* @__PURE__ */ (0, Y.jsx)(tt, { className: "size-4" })
						})
					]
				})]
			}),
			_.length > 0 ? /* @__PURE__ */ (0, Y.jsx)("section", {
				className: "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3",
				children: _.map((t) => /* @__PURE__ */ (0, Y.jsxs)("div", {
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
						}), /* @__PURE__ */ (0, Y.jsx)(aD, { status: t.status })]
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
				className: "flex min-w-0 flex-col gap-2",
				children: [/* @__PURE__ */ (0, Y.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, Y.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, Y.jsx)("h2", {
							className: "text-sm font-medium",
							children: e("probesTitle")
						}), /* @__PURE__ */ (0, Y.jsxs)("span", {
							className: "font-mono text-xs text-muted-foreground tabular-nums",
							children: [
								C.length,
								"/",
								y.length
							]
						})]
					}), /* @__PURE__ */ (0, Y.jsx)(TE, {
						value: l,
						onChange: u,
						label: e("searchProbes")
					})]
				}), /* @__PURE__ */ (0, Y.jsx)(bE, {
					caption: e("probesTitle"),
					data: C,
					columns: M,
					getRowId: (e) => e.probe.id,
					selectable: !0,
					selectionResetKey: N,
					empty: /* @__PURE__ */ (0, Y.jsx)(rD, {
						totalCount: y.length,
						openOnlyActive: m,
						emptyLabel: e("probesEmpty"),
						onShowAll: h,
						onReset: () => g(b, y.length)
					})
				})]
			})
		]
	});
}
// src/views/playbooks.tsx
m();
var nk = [
	"overview",
	"probes",
	"logs",
	"pipelines",
	"items"
], rk = {
	overview: "playbookTab_overview",
	probes: "playbookTab_probes",
	logs: "playbookTab_logs",
	pipelines: "playbookTab_pipelines",
	items: "playbookTab_items"
};
function ik({ content: e }) {
	return /* @__PURE__ */ (0, Y.jsx)("div", {
		className: "min-h-0 flex-1 overflow-y-auto rounded-md border border-border bg-muted/20 p-4",
		children: /* @__PURE__ */ (0, Y.jsx)("pre", {
			className: "whitespace-pre-wrap font-sans text-sm leading-relaxed text-foreground",
			children: e
		})
	});
}
function ak() {
	let e = er(), [t, n] = (0, p.useState)([]), [r, i] = (0, p.useState)("overview"), [a, o] = (0, p.useState)(!0), [s, c] = (0, p.useState)(""), l = (0, p.useCallback)(async () => {
		o(!0), c("");
		try {
			let e = await an();
			n(e.playbooks), e.playbooks.length && i((t) => e.playbooks.some((e) => e.id === t) ? t : e.playbooks[0]?.id ?? "overview");
		} catch (e) {
			c(e.message);
		} finally {
			o(!1);
		}
	}, []);
	(0, p.useEffect)(() => {
		l();
	}, [l]);
	let u = t.find((e) => e.id === r) ?? t[0];
	return /* @__PURE__ */ (0, Y.jsxs)("div", {
		className: "flex min-h-0 flex-1 flex-col gap-4 overflow-hidden p-4 lg:p-6",
		children: [/* @__PURE__ */ (0, Y.jsxs)("header", {
			className: "flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3",
			children: [/* @__PURE__ */ (0, Y.jsxs)("div", {
				className: "flex min-w-0 items-start gap-2",
				children: [/* @__PURE__ */ (0, Y.jsx)(z, {
					className: "mt-0.5 size-5 shrink-0 text-muted-foreground",
					"aria-hidden": !0
				}), /* @__PURE__ */ (0, Y.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, Y.jsx)("h1", {
						className: "text-base font-semibold tracking-tight",
						children: e("titlePlaybooks")
					}), /* @__PURE__ */ (0, Y.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: e("subtitlePlaybooks")
					})]
				})]
			}), /* @__PURE__ */ (0, Y.jsx)(uD, {
				label: e("actionRefresh"),
				onClick: () => void l(),
				children: /* @__PURE__ */ (0, Y.jsx)(tt, { className: "size-4" })
			})]
		}), /* @__PURE__ */ (0, Y.jsxs)("div", {
			className: "flex min-h-0 flex-1 flex-col gap-3",
			children: [/* @__PURE__ */ (0, Y.jsx)("div", {
				className: "flex flex-wrap gap-1.5",
				children: nk.map((n) => {
					let o = t.some((e) => e.id === n);
					return /* @__PURE__ */ (0, Y.jsx)("button", {
						type: "button",
						disabled: a && !o,
						onClick: () => i(n),
						className: `rounded-full px-3 py-1 text-xs font-medium transition-colors ${r === n ? "bg-primary text-primary-foreground" : "border border-border bg-background text-foreground hover:bg-accent"}`,
						children: e(rk[n])
					}, n);
				})
			}), s ? /* @__PURE__ */ (0, Y.jsx)("p", {
				className: "text-sm text-destructive",
				children: s
			}) : a && !u ? /* @__PURE__ */ (0, Y.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: e("playbooksLoading")
			}) : u ? /* @__PURE__ */ (0, Y.jsx)(ik, { content: u.content || e("playbooksEmpty") }) : /* @__PURE__ */ (0, Y.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: e("playbooksEmpty")
			})]
		})]
	});
}
// src/views/repos.tsx
m();
var ok = [
	"branch",
	"status",
	"policy"
], sk = ["repo", "status"], ck = /* @__PURE__ */ new Set([
	"pass",
	"ok",
	"approved",
	"done",
	"verified"
]);
function lk(e) {
	if (typeof e == "string") return e.trim();
	if (e && typeof e == "object") {
		let t = typeof e.rule == "string" ? e.rule.trim() : "", n = typeof e.detail == "string" ? e.detail.trim() : typeof e.title == "string" ? e.title.trim() : "";
		return t && n ? `${t}: ${n}` : n || t;
	}
	return "";
}
function uk(e) {
	if (typeof e == "string") return e.trim();
	if (e && typeof e == "object") {
		let t = typeof e.rule == "string" ? e.rule.trim() : "";
		if (t) return t;
		let n = typeof e.detail == "string" ? e.detail.trim() : "";
		if (n) return n;
		let r = typeof e.title == "string" ? e.title.trim() : "";
		if (r) return r;
	}
	return "";
}
function dk() {
	let e = er(), { me: t } = (0, xD.useSession)(), { omni: n, refresh: r, startOptimize: i } = rr(), a = eD({
		keys: ok,
		statusKey: "status",
		defaultStatus: EE
	}), o = eD({
		keys: sk,
		statusKey: "status",
		prefix: "c_",
		defaultStatus: EE
	}), s = (0, p.useMemo)(() => (n?.repo_matrix ?? []).map((e) => {
		let t = e.policy ?? e.policy_summary, n = Array.isArray(t?.issues) ? t.issues : [], r = n.map(lk).filter(Boolean), i = n.map(uk).filter(Boolean), a = Object.entries(t?.rules ?? {}).filter(([, e]) => e === "fail" || e === "warn").map(([e]) => e), o = r.length > 0 || a.length > 0 || e.health_score < 95, s = Array.from(/* @__PURE__ */ new Set([...i, ...a]));
		return {
			repo: e,
			branchKey: e.branch || "—",
			issues: r,
			policyKeys: s,
			statusKey: o ? "drifted" : "compliant"
		};
	}), [n?.repo_matrix]), c = (0, p.useMemo)(() => s.filter((e) => e.statusKey === "drifted").length, [s]), l = (0, p.useMemo)(() => {
		let e = a.q.trim().toLowerCase();
		return e ? s.filter((t) => `${t.repo.repo} ${t.repo.branch} ${t.repo.latest_tag} ${t.issues.join(" ")}`.toLowerCase().includes(e)) : s;
	}, [s, a.q]), u = (0, p.useCallback)((e) => l.filter((t) => ok.every((n) => n === e || !a.filters[n] || function(e, t, n) {
		switch (t) {
			case "branch": return e.branchKey === n;
			case "status": return n === "open" ? e.statusKey === "drifted" : e.statusKey === n;
			case "policy": return e.policyKeys.includes(n);
		}
	}(t, n, a.filters[n]))), [l, a.filters]), d = (0, p.useMemo)(() => u(), [u]), f = (0, p.useMemo)(() => tD(u("branch").map((e) => e.branchKey)), [u]), m = (0, p.useMemo)(() => u("status"), [u]), h = (0, p.useMemo)(() => tD(m.map((e) => e.statusKey)), [m]), g = (0, p.useMemo)(() => m.filter((e) => e.statusKey === "drifted").length, [m]), _ = (0, p.useMemo)(() => tD(u("policy").flatMap((e) => e.policyKeys)), [u]), v = (0, p.useMemo)(() => nD(f), [f]), y = (0, p.useMemo)(() => {
		let t = [{
			value: EE,
			label: e("statusFilterOpen"),
			count: g
		}], n = h.get("drifted");
		n && t.push({
			value: "drifted",
			label: e("statusDrifted"),
			count: n
		});
		let r = h.get("compliant");
		return r && t.push({
			value: "compliant",
			label: e("statusCompliant"),
			count: r
		}), t;
	}, [
		g,
		h,
		e
	]), b = (0, p.useMemo)(() => nD(_), [_]), x = (0, p.useMemo)(() => [
		{
			id: "repo",
			enableSorting: !1,
			header: e("colRepo"),
			cell: ({ row: { original: e } }) => /* @__PURE__ */ (0, Y.jsxs)("div", {
				className: "flex flex-wrap items-center gap-1.5 font-mono text-[11px]",
				children: [/* @__PURE__ */ (0, Y.jsx)("span", {
					className: "font-medium text-foreground",
					children: e.repo.repo
				}), e.repo.latest_tag ? /* @__PURE__ */ (0, Y.jsx)("span", {
					className: "rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground",
					children: e.repo.latest_tag
				}) : null]
			})
		},
		{
			id: "branch",
			enableSorting: !1,
			header: () => /* @__PURE__ */ (0, Y.jsx)(wT, {
				label: e("colBranch"),
				allLabel: e("filterAllBranches"),
				value: a.filters.branch,
				options: v,
				onChange: (e) => a.setFilter("branch", e)
			}),
			cell: ({ row: { original: e } }) => /* @__PURE__ */ (0, Y.jsx)("span", {
				className: "font-mono text-[11px] text-muted-foreground",
				children: e.branchKey
			})
		},
		{
			id: "status",
			enableSorting: !1,
			header: () => /* @__PURE__ */ (0, Y.jsx)(wT, {
				label: e("colStatus"),
				allLabel: e("filterAllStatuses"),
				value: a.filters.status,
				options: y,
				onChange: (e) => a.setFilter("status", e)
			}),
			cell: ({ row: { original: t } }) => /* @__PURE__ */ (0, Y.jsx)(aD, {
				status: t.statusKey === "drifted" ? "fail" : "pass",
				label: t.statusKey === "drifted" ? e("statusDrifted") : e("statusCompliant")
			})
		},
		{
			id: "health",
			accessorFn: (e) => e.repo.health_score,
			header: e("colHealth"),
			enableSorting: !0,
			cell: ({ row: { original: e } }) => e.repo.health_score,
			meta: {
				align: "end",
				cellClassName: "font-mono text-xs tabular-nums"
			}
		},
		{
			id: "policy",
			enableSorting: !1,
			header: () => /* @__PURE__ */ (0, Y.jsx)(wT, {
				label: e("colPolicy"),
				allLabel: e("filterAllPolicies"),
				value: a.filters.policy,
				options: b,
				onChange: (e) => a.setFilter("policy", e)
			}),
			cell: ({ row: { original: t } }) => /* @__PURE__ */ (0, Y.jsx)("span", {
				className: "block max-w-md truncate text-xs text-muted-foreground",
				children: t.issues.length > 0 ? t.issues.join(" · ") : e("metricDash")
			}),
			meta: { cellClassName: "max-w-md" }
		}
	], [
		e,
		a,
		v,
		y,
		b
	]), S = (0, p.useMemo)(() => (n?.canaries ?? []).map((e, t) => {
		let n = (e.status || "pending").toLowerCase();
		return {
			id: `${e.repo}:${e.tag_or_sha}:${t}`,
			canary: e,
			statusNorm: n,
			isOpen: !ck.has(n)
		};
	}), [n?.canaries]), C = (0, p.useMemo)(() => S.filter((e) => e.isOpen).length, [S]), w = (0, p.useCallback)((e) => S.filter((t) => sk.every((n) => n === e || !o.filters[n] || function(e, t, n) {
		switch (t) {
			case "repo": return e.canary.repo === n;
			case "status": return n === "open" ? e.isOpen : e.statusNorm === n;
		}
	}(t, n, o.filters[n]))), [S, o.filters]), T = (0, p.useMemo)(() => w(), [w]), E = (0, p.useMemo)(() => tD(w("repo").map((e) => e.canary.repo)), [w]), D = (0, p.useMemo)(() => w("status"), [w]), O = (0, p.useMemo)(() => tD(D.map((e) => e.statusNorm)), [D]), k = (0, p.useMemo)(() => D.filter((e) => e.isOpen).length, [D]), A = (0, p.useMemo)(() => nD(E), [E]), j = (0, p.useMemo)(() => [{
		value: EE,
		label: e("statusFilterOpen"),
		count: k
	}, ...nD(O, (t) => function(e, t) {
		switch (e.toLowerCase()) {
			case "watching": return t("statusWatching");
			case "pending": return t("statusPending");
			case "fail":
			case "error":
			case "rejected": return t("statusFail");
			case "pass":
			case "ok":
			case "approved": return t("statusPass");
			default: return e;
		}
	}(t, e))], [
		k,
		O,
		e
	]), M = (0, p.useMemo)(() => [
		{
			id: "repo",
			enableSorting: !1,
			header: () => /* @__PURE__ */ (0, Y.jsx)(wT, {
				label: e("colRepo"),
				allLabel: e("filterAllRepos"),
				value: o.filters.repo,
				options: A,
				onChange: (e) => o.setFilter("repo", e)
			}),
			cell: ({ row: { original: e } }) => /* @__PURE__ */ (0, Y.jsx)("span", {
				className: "font-mono text-[11px] font-medium",
				children: e.canary.repo
			})
		},
		{
			id: "tag",
			enableSorting: !1,
			header: e("colRevision"),
			cell: ({ row: { original: e } }) => /* @__PURE__ */ (0, Y.jsx)("span", {
				className: "font-mono text-[11px] text-muted-foreground",
				children: e.canary.tag_or_sha
			})
		},
		{
			id: "status",
			enableSorting: !1,
			header: () => /* @__PURE__ */ (0, Y.jsx)(wT, {
				label: e("colStatus"),
				allLabel: e("filterAllStatuses"),
				value: o.filters.status,
				options: j,
				onChange: (e) => o.setFilter("status", e)
			}),
			cell: ({ row: { original: e } }) => /* @__PURE__ */ (0, Y.jsx)(aD, { status: e.canary.status })
		},
		{
			id: "released_at",
			accessorFn: (e) => e.canary.released_at || "",
			header: e("colReleasedAt"),
			enableSorting: !0,
			cell: ({ row: { original: t } }) => /* @__PURE__ */ (0, Y.jsx)("span", {
				className: "font-mono text-[11px] text-muted-foreground",
				children: t.canary.released_at || e("metricDash")
			})
		}
	], [
		e,
		o,
		A,
		j
	]), N = `${a.q}|${ok.map((e) => a.filters[e]).join("|")}`;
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
					children: [t?.admin ? /* @__PURE__ */ (0, Y.jsx)(uD, {
						label: e("actionOptimize"),
						onClick: () => void i(),
						children: /* @__PURE__ */ (0, Y.jsx)(rt, { className: "size-4" })
					}) : null, /* @__PURE__ */ (0, Y.jsx)(uD, {
						label: e("actionRefresh"),
						onClick: () => void r(),
						children: /* @__PURE__ */ (0, Y.jsx)(tt, { className: "size-4" })
					})]
				})]
			}),
			/* @__PURE__ */ (0, Y.jsxs)("section", {
				className: "flex min-w-0 flex-col gap-2",
				children: [/* @__PURE__ */ (0, Y.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, Y.jsxs)("span", {
						className: "font-mono text-xs text-muted-foreground tabular-nums",
						children: [
							d.length,
							"/",
							s.length
						]
					}), /* @__PURE__ */ (0, Y.jsx)(TE, {
						value: a.q,
						onChange: a.setQ,
						label: e("searchRepos")
					})]
				}), /* @__PURE__ */ (0, Y.jsx)(bE, {
					caption: e("titleRepos"),
					data: d,
					columns: x,
					getRowId: (e) => e.repo.repo,
					selectable: !0,
					selectionResetKey: N,
					empty: /* @__PURE__ */ (0, Y.jsx)(rD, {
						totalCount: s.length,
						openOnlyActive: a.openOnlyActive,
						emptyLabel: e("reposEmpty"),
						onShowAll: a.showAll,
						onReset: () => a.resetFilters(c, s.length)
					})
				})]
			}),
			/* @__PURE__ */ (0, Y.jsxs)("section", {
				className: "flex min-w-0 flex-col gap-2",
				children: [/* @__PURE__ */ (0, Y.jsx)("h2", {
					className: "text-sm font-medium",
					children: e("canariesTitle")
				}), /* @__PURE__ */ (0, Y.jsx)(bE, {
					caption: e("canariesTitle"),
					density: "compact",
					selectable: !1,
					data: T,
					columns: M,
					getRowId: (e) => e.id,
					empty: /* @__PURE__ */ (0, Y.jsx)(rD, {
						totalCount: S.length,
						openOnlyActive: o.openOnlyActive,
						emptyLabel: e("canariesEmpty"),
						onShowAll: o.showAll,
						onReset: () => o.resetFilters(C, S.length)
					})
				})]
			})
		]
	});
}
// src/plugin.tsx
function fk() {
	return /* @__PURE__ */ (0, Y.jsxs)(St.Routes, { children: [
		/* @__PURE__ */ (0, Y.jsx)(St.Route, {
			path: "/mothowl",
			element: /* @__PURE__ */ (0, Y.jsx)(CO, {})
		}),
		/* @__PURE__ */ (0, Y.jsx)(St.Route, {
			path: "/mothowl/agents",
			element: /* @__PURE__ */ (0, Y.jsx)(vD, {})
		}),
		/* @__PURE__ */ (0, Y.jsx)(St.Route, {
			path: "/mothowl/logs",
			element: /* @__PURE__ */ (0, Y.jsx)(dO, {})
		}),
		/* @__PURE__ */ (0, Y.jsx)(St.Route, {
			path: "/mothowl/probes",
			element: /* @__PURE__ */ (0, Y.jsx)(tk, {})
		}),
		/* @__PURE__ */ (0, Y.jsx)(St.Route, {
			path: "/mothowl/repos",
			element: /* @__PURE__ */ (0, Y.jsx)(dk, {})
		}),
		/* @__PURE__ */ (0, Y.jsx)(St.Route, {
			path: "/mothowl/playbooks",
			element: /* @__PURE__ */ (0, Y.jsx)(ak, {})
		}),
		/* @__PURE__ */ (0, Y.jsx)(St.Route, {
			path: "/mothowl/governance",
			element: /* @__PURE__ */ (0, Y.jsx)(wD, {})
		})
	] });
}
function pk() {
	let e = er(), { pathname: t } = (0, St.useLocation)(), { setOpenMobile: n } = (0, d.useSidebar)(), { overview: r, agents: i } = rr(), a = r?.pipeline?.open_tasks ?? 0, o = i?.needs_human_count ?? 0, s = (r?.latest_inspection?.unexpected_clusters ?? 0) + (r?.latest_inspection?.expired_clusters ?? 0), c = r?.latest_inspection?.fail_count ?? 0, l = [
		{
			to: "/mothowl",
			label: e("navOverview"),
			icon: /* @__PURE__ */ (0, Y.jsx)(Ee, {}),
			badge: a
		},
		{
			to: "/mothowl/agents",
			label: e("navAgents"),
			icon: /* @__PURE__ */ (0, Y.jsx)(iD, {}),
			badge: o || i?.running_count || i?.queued_count || 0,
			attention: o > 0
		},
		{
			to: "/mothowl/logs",
			label: e("navLogs"),
			icon: /* @__PURE__ */ (0, Y.jsx)(J, {}),
			badge: s
		},
		{
			to: "/mothowl/probes",
			label: e("navProbes"),
			icon: /* @__PURE__ */ (0, Y.jsx)(k, {}),
			badge: c
		},
		{
			to: "/mothowl/repos",
			label: e("navRepos"),
			icon: /* @__PURE__ */ (0, Y.jsx)(ge, {}),
			badge: 0
		},
		{
			to: "/mothowl/playbooks",
			label: e("navPlaybooks"),
			icon: /* @__PURE__ */ (0, Y.jsx)(z, {}),
			badge: 0
		},
		{
			to: "/mothowl/governance",
			label: e("navGovernance"),
			icon: /* @__PURE__ */ (0, Y.jsx)(st, {}),
			badge: 0
		}
	];
	return /* @__PURE__ */ (0, Y.jsxs)(d.SidebarGroup, { children: [/* @__PURE__ */ (0, Y.jsx)(d.SidebarGroupLabel, { children: e("navGroup") }), /* @__PURE__ */ (0, Y.jsx)(d.SidebarGroupContent, { children: /* @__PURE__ */ (0, Y.jsx)(d.SidebarMenu, { children: l.map((r) => /* @__PURE__ */ (0, Y.jsx)(d.SidebarMenuItem, { children: /* @__PURE__ */ (0, Y.jsxs)(d.SidebarMenuButton, {
		tooltip: r.label,
		isActive: t === r.to,
		render: /* @__PURE__ */ (0, Y.jsx)(St.Link, {
			to: r.to,
			onClick: () => n(!1)
		}),
		children: [
			r.icon,
			/* @__PURE__ */ (0, Y.jsx)("span", {
				className: "min-w-0 flex-1 truncate",
				children: r.label
			}),
			r.badge > 0 && /* @__PURE__ */ (0, Y.jsxs)(d.SidebarMenuBadge, {
				className: r.attention ? "mothowl-attention-badge" : void 0,
				title: r.attention ? e("fleetAttentionTooltip", { count: r.badge }) : void 0,
				"aria-label": r.attention ? e("fleetAttentionTooltip", { count: r.badge }) : void 0,
				children: [r.attention && /* @__PURE__ */ (0, Y.jsx)(be, {
					size: 12,
					"aria-hidden": "true"
				}), r.badge]
			})
		]
	}) }, r.to)) }) })] });
}
function mk({ children: e }) {
	return /* @__PURE__ */ (0, Y.jsx)(En, { children: /* @__PURE__ */ (0, Y.jsx)(nr, { children: e }) });
}
export { fk as Page, mk as Provider, pk as Sidebar };
