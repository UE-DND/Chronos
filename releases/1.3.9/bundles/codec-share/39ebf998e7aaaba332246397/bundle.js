[
	["#CCC7F7", "#1A1836"],
	["#FFCB98", "#2C1600"],
	["#B2DFBA", "#01210D"],
	["#BBDEFF", "#001E31"],
	["#FFBBB8", "#331111"],
	["#DAD895", "#1D1D00"],
	["#A4DFE1", "#002021"],
	["#F7C6EC", "#2C1229"]
].map(([e, t]) => ({
	background: e,
	foreground: t
}));
var e = /\s+/g;
function t(t) {
	return t.replace(/^【调】/, "").replace(/[★☆〇■◆]$/u, "").trim().replace(e, " ");
}
// packages/core/src/domain/course-merge.ts
function n(e) {
	return JSON.stringify([
		e.name,
		e.teacher,
		e.location,
		e.dayOfWeek,
		e.startPeriod,
		e.endPeriod,
		e.remark ?? ""
	]);
}
var r = (e) => [...e].sort((e, t) => e - t), i = (e, t) => e.length === 0 || t.length === 0 ? [] : r([.../* @__PURE__ */ new Set([...e, ...t])]), a = (e, t) => ({
	...e,
	weeks: t,
	...e.customMetadata ? { customMetadata: { ...e.customMetadata } } : {}
});
function o(e, t) {
	let o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), c = [];
	for (let t of e) {
		let e = n(t), l = s.get(e);
		if (l === void 0) {
			s.set(e, c.length), c.push(a(t, r(t.weeks))), o.set(t.id, t.id);
			continue;
		}
		let u = c[l];
		o.set(t.id, u.id), c[l] = a(u, i(u.weeks, t.weeks));
	}
	return {
		courses: c,
		canonicalIds: o
	};
}
var s = (e, t) => o(e, t).courses;
// packages/core/src/domain/timetable.ts
function c(e) {
	return {
		showSaturday: e.some((e) => e.dayOfWeek === 6),
		showSunday: e.some((e) => e.dayOfWeek === 7)
	};
}
var l = "未命名课表";
function u(e) {
	let t = e.trim().slice(0, 50);
	return t.length > 0 ? t : l;
}
// packages/core/src/algorithms/date.ts
function d(e) {
	let t = e.trim();
	if (!/^\d{4}-\d{2}-\d{2}$/.test(t)) throw Error(`Invalid ISO date: ${e}`);
	let n = /* @__PURE__ */ new Date(`${t}T12:00:00.000Z`);
	if (f(n) !== t) throw Error(`Invalid ISO date: ${e}`);
	return n;
}
function f(e) {
	return `${String(e.getUTCFullYear()).padStart(4, "0")}-${String(e.getUTCMonth() + 1).padStart(2, "0")}-${String(e.getUTCDate()).padStart(2, "0")}`;
}
function p(e) {
	let t = new Date(e.getTime()), n = t.getUTCDay(), r = n === 0 ? -6 : 1 - n;
	return t.setUTCDate(t.getUTCDate() + r), t;
}
function m(e, t) {
	let n = new Date(e.getTime());
	return n.setUTCDate(n.getUTCDate() + t), n;
}
function h(e, t) {
	return m(e, t * 7);
}
function g(e, t) {
	return Math.floor((t.getTime() - e.getTime()) / 6048e5);
}
function _(e, t) {
	return e.getTime() < t.getTime();
}
function ee(e) {
	return f(p(d(e)));
}
function te(e = /* @__PURE__ */ new Date()) {
	return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
}
// packages/core/src/algorithms/calendar.ts
var ne = class {
	normalizeTermStartDate(e, t) {
		let n = ee(t);
		if (!e.trim()) return n;
		try {
			return f(p(d(e)));
		} catch {
			let t = this.inferTermStartDateFromTermName(e);
			return t ? f(p(t)) : n;
		}
	}
	inferTermStartDateFromTermName(e) {
		let t = /(20\d{2})\D+(20\d{2})[^\d]*([12])/.exec(e);
		if (!t) return null;
		let n = Number.parseInt(t[1], 10), r = Number.parseInt(t[2], 10);
		return t[3] === "1" ? new Date(Date.UTC(n, 8, 1, 12)) : new Date(Date.UTC(r, 2, 1, 12));
	}
	calculateAcademicWeek(e, t) {
		let n = t ?? {
			termStartDate: "",
			startWeek: 1,
			endWeek: 20,
			periodTimes: []
		}, r = d(this.normalizeTermStartDate(n.termStartDate, e)), i = d(e);
		if (_(i, r)) return n.startWeek;
		let a = g(r, i);
		return Math.min(n.startWeek + a, n.endWeek);
	}
	resolveWeekStart(e, t, n) {
		return f(h(d(this.normalizeTermStartDate(e.termStartDate, n)), t - e.startWeek));
	}
	resolveCourseDate(e, t, n, r) {
		return f(m(d(this.resolveWeekStart(e, t, r)), n - 1));
	}
}, re = /^(\d{1,2}):(\d{2})$/;
function ie(e) {
	if (typeof e != "string") return;
	let t = re.exec(e.trim());
	if (!t) return;
	let n = Number(t[1]), r = Number(t[2]);
	if (!(n > 23 || r > 59)) return n * 60 + r;
}
// packages/core/src/algorithms/wallpaper-adaptive.ts
var ae = (e) => e <= .04045 ? e / 12.92 : ((e + .055) / 1.055) ** 2.4;
.2126 * ae(15 / 255) + .7152 * ae(23 / 255) + .0722 * ae(42 / 255);
// packages/core/src/schema/schema-types.ts
function oe(e) {
	return e;
}
// packages/core/src/types/services.ts
function se(e) {
	return { key: e };
}
var ce = se("hostLinks");
// packages/core/src/i18n/i18n-catalog.ts
function le(e, t) {
	return t ? e.replace(/\{(\w+)\}/g, (e, n) => {
		let r = t[n];
		return r == null ? `{${n}}` : typeof r == "string" || typeof r == "number" || typeof r == "boolean" ? String(r) : JSON.stringify(r);
	}) : e;
}
// packages/core/src/types/slots.ts
var v = class extends Error {
	kind;
	constructor(e, t) {
		super(t), this.name = "ImportSlotError", this.kind = e;
	}
}, ue = Symbol.for("chronos.mountable"), de = /* @__PURE__ */ "surface-dim.surface-bright.surface-container-lowest.surface-container-low.surface-container.surface-container-highest.on-surface-variant.inverse-surface.inverse-on-surface.primary-fixed.primary-fixed-dim.on-primary-fixed.on-primary-fixed-variant.secondary-fixed.secondary-fixed-dim.on-secondary-fixed.on-secondary-fixed-variant.tertiary.tertiary-dim.on-tertiary.tertiary-container.on-tertiary-container.tertiary-fixed.tertiary-fixed-dim.on-tertiary-fixed.on-tertiary-fixed-variant.error.error-dim.on-error.error-container.on-error-container.shadow.scrim.on-on-primary.tertiary-container-subtle.on-tertiary-container-subtle.error-container-subtle.on-error-container-subtle.surface.on-surface.primary.on-primary.surface-variant.outline.secondary.primary-dim.primary-container.on-primary-container.inverse-primary.secondary-dim.on-secondary.secondary-container.on-secondary-container.primary-container-subtle.on-primary-container-subtle.secondary-container-subtle.on-secondary-container-subtle.outline-variant.surface-container-high.canvas.ink.border-subtle.success.warning.danger".split("."), fe = {
	"shell.bottomTab.activeBackground": { cssVar: "--shell-bottom-tab-active-bg" },
	"shell.bottomTab.activeForeground": { cssVar: "--shell-bottom-tab-active-fg" },
	"shell.bottomBar.background": { cssVar: "--shell-bottom-bar-bg" },
	"shell.topBar.background": { cssVar: "--shell-top-bar-bg" },
	"leadingIcon.background": { cssVar: "--leading-icon-bg" },
	"leadingIcon.color": { cssVar: "--leading-icon-color" },
	"leadingIcon.backgroundPrimary": { cssVar: "--leading-icon-bg-primary" },
	"leadingIcon.colorPrimary": { cssVar: "--leading-icon-color-primary" },
	"leadingIcon.backgroundSecondary": { cssVar: "--leading-icon-bg-secondary" },
	"leadingIcon.colorSecondary": { cssVar: "--leading-icon-color-secondary" },
	"leadingIcon.backgroundTertiary": { cssVar: "--leading-icon-bg-tertiary" },
	"leadingIcon.colorTertiary": { cssVar: "--leading-icon-color-tertiary" },
	"leadingIcon.backgroundNeutral": { cssVar: "--leading-icon-bg-neutral" },
	"leadingIcon.colorNeutral": { cssVar: "--leading-icon-color-neutral" }
}, pe = {
	...Object.fromEntries(de.map((e) => [`color.${e}`, { cssVar: `--color-${e}` }])),
	...fe
}, me = Object.keys(pe);
new Set(me);
// packages/core/src/plugin/define-chronos-plugin.ts
function he(e, t, n = "zh-cn") {
	return e[n]?.[t] ?? e.en?.[t] ?? t;
}
function ge() {
	return "1.3.9";
}
function _e(e) {
	let t;
	return {
		id: e.id,
		name: () => t?.(e.nameKey) ?? he(e.messages, e.nameKey),
		version: e.version ?? ge(),
		description: e.descriptionKey ? () => t?.(e.descriptionKey) ?? he(e.messages, e.descriptionKey) : void 0,
		category: e.category,
		toolGroup: e.toolGroup,
		order: e.order,
		author: e.author,
		homepage: e.homepage,
		configSchema: e.configSchema,
		defaultConfig: e.defaultConfig,
		allowedDomains: e.allowedDomains,
		capabilities: e.capabilities,
		async apply(n) {
			n.i18n.registerMessages(e.messages);
			let r = (e, t) => n.i18n.t(e, t);
			t = r, await e.apply(n, r);
		},
		dispose: e.dispose
	};
}
// packages/codec-kit/src/deflate.ts
var ve = class extends Error {
	constructor() {
		super("decompressed payload exceeds limit");
	}
};
async function ye(e, t, n) {
	let r = new ReadableStream({ start(t) {
		t.enqueue(e), t.close();
	} }).pipeThrough(t);
	if (n === void 0) return new Uint8Array(await new Response(r).arrayBuffer());
	let i = r.getReader(), a = [], o = 0;
	for (;;) {
		let { done: e, value: t } = await i.read();
		if (e) break;
		if (o += t.byteLength, o > n) throw await i.cancel().catch(() => {}), new ve();
		a.push(t);
	}
	let s = new Uint8Array(o), c = 0;
	for (let e of a) s.set(e, c), c += e.byteLength;
	return s;
}
var be = (e) => ye(e, new CompressionStream("deflate-raw")), xe = (e, t) => ye(e, new DecompressionStream("deflate-raw"), t), Se = 8192;
function Ce(e) {
	let t = "";
	for (let n = 0; n < e.length; n += Se) t += String.fromCharCode(...e.subarray(n, n + Se));
	return t;
}
function we(e) {
	let t = new Uint8Array(e.length);
	for (let n = 0; n < e.length; n += 1) t[n] = e.charCodeAt(n);
	return t;
}
function Te(e) {
	return btoa(Ce(e));
}
function Ee(e) {
	return Te(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function De(e) {
	return we(atob(e));
}
function Oe(e) {
	let t = e.replace(/-/g, "+").replace(/_/g, "/");
	return De(t + "=".repeat((4 - t.length % 4) % 4));
}
// packages/codec-kit/src/crc32.ts
var ke = (() => {
	let e = /* @__PURE__ */ new Uint32Array(256);
	for (let t = 0; t < 256; t += 1) {
		let n = t;
		for (let e = 0; e < 8; e += 1) n = n & 1 ? n >>> 1 ^ 3988292384 : n >>> 1;
		e[t] = n >>> 0;
	}
	return e;
})();
function Ae(e) {
	let t = 4294967295;
	for (let n of e) t = (ke[(t ^ n) & 255] ^ t >>> 8) >>> 0;
	return (t ^ 4294967295) >>> 0;
}
function je(e) {
	let t = Ae(e), n = new Uint8Array(e.length + 4);
	return n.set(e), n[e.length] = t & 255, n[e.length + 1] = t >>> 8 & 255, n[e.length + 2] = t >>> 16 & 255, n[e.length + 3] = t >>> 24 & 255, n;
}
function Me(e) {
	if (e.length < 4) return null;
	let t = e.subarray(0, -4), n = e[e.length - 4] | e[e.length - 3] << 8 | e[e.length - 2] << 16 | e[e.length - 1] << 24;
	return Ae(t) === n >>> 0 ? t : null;
}
// packages/codec-kit/src/varint.ts
var Ne = new TextEncoder(), Pe = new TextDecoder();
function Fe(e, t) {
	if (e < 0) throw RangeError("varint value must be non-negative");
	let n = e;
	do {
		let e = n & 127;
		n >>>= 7, n > 0 && (e |= 128), t.push(e);
	} while (n > 0);
}
function Ie(e, t) {
	for (let n of e) {
		let e = Ne.encode(n);
		Fe(e.length, t);
		for (let n of e) t.push(n);
	}
}
function Le(e, t, n) {
	let r = new Re(e);
	r.position = t;
	let i = [];
	for (let t = 0; t < n; t += 1) {
		let t = r.read(), n = r.position, a = e.subarray(n, n + t);
		if (a.length !== t) throw RangeError("truncated string entry");
		i.push(Pe.decode(a)), r.position = n + t;
	}
	return {
		strings: i,
		nextOffset: r.position
	};
}
var Re = class {
	bytes;
	offset = 0;
	constructor(e) {
		this.bytes = e;
	}
	read() {
		let e = 0, t = 0;
		for (; this.offset < this.bytes.length;) {
			let n = this.bytes[this.offset++];
			if (e |= (n & 127) << t, !(n & 128)) return e;
			if (t += 7, t > 35) throw RangeError("varint overflow");
		}
		throw RangeError("unexpected end of varint");
	}
	get position() {
		return this.offset;
	}
	set position(e) {
		this.offset = e;
	}
};
function ze(e) {
	let t = e.filter((e) => e < 1 || e > 32);
	if (t.length > 0) throw RangeError(`week out of range: ${t.join(", ")}`);
}
function Be(e) {
	ze(e);
	let t = 0;
	for (let n of e) t |= 1 << n - 1;
	return t >>> 0;
}
function Ve(e) {
	let t = [];
	for (let n = 1; n <= 32; n += 1) e & 1 << n - 1 && t.push(n);
	return t;
}
// packages/codec-kit/src/interner.ts
var He = class {
	strings = [];
	index = /* @__PURE__ */ new Map();
	maxEntries;
	constructor(e = {}) {
		this.maxEntries = e.maxEntries ?? Infinity, e.seed !== void 0 && this.intern(e.seed);
	}
	intern(e) {
		let t = e?.trim() ?? "";
		if (!t) return -1;
		let n = this.index.get(t);
		if (n !== void 0) return n;
		if (this.strings.length >= this.maxEntries) throw RangeError("string table overflow");
		let r = this.strings.length;
		return this.strings.push(t), this.index.set(t, r), r;
	}
};
// packages/plugins/codec-share/src/share-link/import-course-utils.ts
function Ue(e) {
	return s(e).sort((e, t) => e.dayOfWeek === t.dayOfWeek ? e.startPeriod === t.startPeriod ? e.endPeriod - t.endPeriod : e.startPeriod - t.startPeriod : e.dayOfWeek - t.dayOfWeek);
}
// packages/plugins/codec-share/src/share-link/location-codec.ts
var We = /^(.+?[楼馆])([A-Za-z]?\d[\w]*)$/;
function Ge(e) {
	let t = e.trim(), n = t ? We.exec(t) : null;
	return n?.[1] && n[2] ? {
		kind: "split",
		building: n[1],
		room: n[2].slice(0, 5)
	} : {
		kind: "full",
		value: t
	};
}
function Ke(e, t) {
	let n = e.trim().slice(0, 5);
	for (let e = 0; e < 5; e += 1) {
		let r = n.charCodeAt(e);
		t.push(e < n.length && r > 0 ? r : 32);
	}
}
function qe(e, t) {
	let n = "";
	for (let r = 0; r < 5; r += 1) {
		let i = e[t + r];
		i && i !== 32 && (n += String.fromCharCode(i));
	}
	return n.trim();
}
// packages/plugins/codec-share/src/share-link/week-mask-table.ts
var Je = 128, Ye = 255;
function Xe(e) {
	if (e.length === 0) return [];
	let t = [...e].sort((e, t) => e - t), n = t[0], r = t[t.length - 1];
	if (t.every((e, n) => n === 0 || e === t[n - 1] + 1) && n >= 1 && n <= 127 && r <= 255) return [Je | n, r];
	let i = Be(t);
	return [
		i & 255,
		i >>> 8 & 255,
		i >>> 16 & 255,
		i >>> 24 & 255
	];
}
function Ze(e) {
	if (e.length === 2 && (e[0] & Je) !== 0) {
		let t = e[0] & 127, n = e[1];
		return n >= t ? Array.from({ length: n - t + 1 }, (e, n) => t + n) : [];
	}
	return e.length === 4 ? Ve((e[0] | e[1] << 8 | e[2] << 16 | e[3] << 24) >>> 0) : [];
}
var Qe = class e {
	entries = [];
	indexOf = /* @__PURE__ */ new Map();
	intern(e) {
		let t = Xe(e), n = t.join(","), r = this.indexOf.get(n);
		if (r !== void 0) return r;
		if (this.entries.length >= Ye) throw Error("week mask table overflow");
		let i = this.entries.length;
		return this.entries.push(t), this.indexOf.set(n, i), i;
	}
	write(e) {
		e.push(this.entries.length);
		for (let t of this.entries) e.push(t.length, ...t);
	}
	static read(t, n) {
		let r = t[n];
		if (r === void 0) throw Error("truncated week mask table");
		let i = new e(), a = n + 1;
		for (let e = 0; e < r; e += 1) {
			let n = t[a++];
			if (n === void 0 || a + n > t.length) throw Error("truncated week mask entry");
			let r = t.subarray(a, a + n);
			i.entries.push(r), i.indexOf.set(r.join(","), e), a += n;
		}
		return {
			table: i,
			nextOffset: a
		};
	}
	decode(e) {
		let t = this.entries[e];
		return t ? Ze(t) : [];
	}
}, y = class extends Error {
	constructor(e) {
		super(e), this.name = "ShareBinaryDecodeError";
	}
}, $e = [67, 83], et = 1, tt = Date.UTC(2020, 0, 1), nt = 20, rt = 255, it = 255, at = 32, ot = 14, st = 15, ct = 1440, lt = 1, ut = 2, dt = 4, ft = 8, pt = (e, t) => e.push(t & 255, t >> 8 & 255);
function mt(e) {
	let [t, n, r] = e.split("-").map((e) => Number.parseInt(e, 10));
	if (!t || !n || !r) throw new y("invalid term start date");
	return Math.floor((Date.UTC(t, n - 1, r) - tt) / 864e5);
}
function ht(e) {
	let t = ie(e);
	if (t === void 0) throw new y("invalid period time");
	return t;
}
function gt(e) {
	if (e < 0 || e >= ct) throw new y("invalid period minutes");
	return `${String(Math.floor(e / 60)).padStart(2, "0")}:${String(e % 60).padStart(2, "0")}`;
}
function _t(e, t) {
	t.push(e.length), Ie(e, t);
}
function vt(e, t, n) {
	let r = e[t];
	if (r === void 0) throw new y(`truncated ${n} table`);
	try {
		return Le(e, t + 1, r);
	} catch {
		throw new y(`truncated ${n} entry`);
	}
}
function yt(e, t) {
	if (e.length > at) throw new y("too many period times");
	t.push(e.length);
	for (let n of e) {
		if (n.index < 1 || n.index > at) throw new y("invalid period index");
		t.push(n.index), pt(t, ht(n.startTime)), pt(t, ht(n.endTime));
	}
}
function bt(e, t) {
	let n = e[t];
	if (n === void 0) throw new y("truncated period table");
	let r = t + 1, i = [];
	for (let t = 0; t < n; t += 1) {
		if (r + 5 > e.length) throw new y("truncated period entry");
		i.push({
			index: e[r],
			startTime: gt(e[r + 1] | e[r + 2] << 8),
			endTime: gt(e[r + 3] | e[r + 4] << 8)
		}), r += 5;
	}
	return {
		periodTimes: i,
		nextOffset: r
	};
}
function xt(e) {
	let t = -1;
	for (let n of e) {
		if (!n.isSplitLocation || n.buildingIdx === 255) return -1;
		if (t === -1) t = n.buildingIdx;
		else if (t !== n.buildingIdx) return -1;
	}
	return t;
}
var St = new ne();
function Ct(e) {
	let n = St.normalizeTermStartDate(e.academicConfig.termStartDate, te());
	return {
		...e,
		name: u(e.name),
		academicConfig: {
			...e.academicConfig,
			termStartDate: n
		},
		courses: Ue(e.courses.map((e) => ({
			...e,
			weeks: [...e.weeks],
			name: t(e.name),
			teacher: (e.teacher ?? "").trim(),
			location: (e.location ?? "").trim(),
			remark: e.remark?.trim() ?? ""
		})))
	};
}
function wt(e) {
	let t = Ct(e);
	if (t.courses.length === 0) throw new y("timetable has no courses");
	if (t.courses.length > it) throw new y("too many courses");
	let n = new He({
		maxEntries: rt,
		seed: t.name
	}), r = new Qe(), i = new He({ maxEntries: ot }), a = t.academicConfig.endWeek || nt;
	if (a > 32) throw new y(`week out of range: ${a}`);
	let o = t.courses.some((e) => !!e.remark?.length), s = t.courses[0].weeks, c = t.courses.every((e) => e.weeks.length === s.length && e.weeks.every((e, t) => e === s[t])), l = c ? r.intern(s) : -1, u = t.courses.map((e) => {
		if (!e.name) throw new y("course name is required");
		ze(e.weeks);
		let t = n.intern(e.name), a = i.intern(e.teacher), o = a >= 0 ? a + 1 : st, s = e.remark ? n.intern(e.remark) : -1, u = Ge(e.location), d = u.kind === "split" ? n.intern(u.building) : u.value ? n.intern(u.value) : 255;
		return {
			nameIdx: t,
			dayPeriod: (e.dayOfWeek & 7) << 5 | (e.startPeriod - 1 & 15) << 1 | s >= 0,
			endTeacher: (e.endPeriod & 15) << 4 | o & 15,
			buildingIdx: d,
			room: u.kind === "split" ? u.room : "",
			weekMaskIdx: c ? l : r.intern(e.weeks),
			remarkIdx: s,
			isSplitLocation: u.kind === "split"
		};
	}), d = xt(u), f = (o ? lt : 0) | (a === nt ? 0 : ut) | (c ? dt : 0) | (d >= 0 ? ft : 0), p = [
		...$e,
		et,
		f
	];
	pt(p, mt(t.academicConfig.termStartDate)), f & ut && p.push(a), p.push(t.courses.length), f & ft && p.push(d), yt(t.academicConfig.periodTimes, p), _t(n.strings, p), r.write(p), _t(i.strings, p);
	for (let e of u) p.push(e.nameIdx);
	for (let e of u) p.push(e.dayPeriod);
	for (let e of u) p.push(e.endTeacher);
	if (!(f & ft)) for (let e of u) p.push(e.buildingIdx);
	for (let e of u) Ke(e.room, p);
	if (!(f & dt)) for (let e of u) p.push(e.weekMaskIdx);
	if (f & lt) for (let e of u) p.push(Math.max(0, e.remarkIdx));
	return Uint8Array.from(p);
}
function Tt(e, t = Date.now()) {
	if (e.length < 6) throw new y("payload too short");
	if (e[0] !== $e[0] || e[1] !== $e[1]) throw new y("invalid magic");
	if (e[2] !== et) throw new y("unsupported version");
	let n = e[3], r = e[4] | e[5] << 8, i = 6, a = (t) => {
		let n = e[i++];
		if (n === void 0) throw new y(t);
		return n;
	}, o = nt;
	if (n & ut && (o = a("truncated header"), o > 32)) throw new y(`week out of range: ${o}`);
	let s = e[i++];
	if (!s) throw new y("no courses in payload");
	let l = !!(n & ft), d = l ? a("truncated header") : -1, p = bt(e, i);
	i = p.nextOffset;
	let m = vt(e, i, "string");
	i = m.nextOffset;
	let h = Qe.read(e, i);
	i = h.nextOffset;
	let g = vt(e, i, "teacher");
	i = g.nextOffset;
	let _ = (e) => {
		let t = i;
		return i += e, t;
	}, ee = !!(n & dt), te = !!(n & lt), ne = _(s), re = _(s), ie = _(s), ae = l ? -1 : _(s), oe = _(s * 5), se = ee ? -1 : _(s), ce = te ? _(s) : -1;
	if (e.length < i) throw new y("truncated course columns");
	let le = m.strings, v = [];
	for (let t = 0; t < s; t += 1) {
		let n = e[re + t], r = n >> 5 & 7, i = (n >> 1 & 15) + 1;
		if (r < 1 || r > 7) throw new y("invalid day of week");
		let a = e[ie + t], o = a >> 4 & 15, s = a & 15, c = le[e[ne + t]];
		if (!c) throw new y("invalid course name index");
		let u = l ? d : e[ae + t], f = u === 255 ? "" : le[u] ?? "", p = qe(e, oe + t * 5), m = te ? e[ce + t] : 0;
		v.push({
			id: `share-course-${t + 1}`,
			name: c,
			teacher: s === st || s === 0 ? "" : g.strings[s - 1] ?? "",
			location: f ? p ? `${f}${p}` : f : "",
			dayOfWeek: r,
			startPeriod: i,
			endPeriod: Math.max(i, o),
			weeks: h.table.decode(ee ? 0 : e[se + t]),
			remark: m > 0 ? le[m] ?? "" : ""
		});
	}
	return v.sort((e, t) => e.dayOfWeek - t.dayOfWeek || e.startPeriod - t.startPeriod || e.name.localeCompare(t.name)), {
		schemaVersion: 1,
		id: "share-import",
		name: u(le[0] ?? ""),
		courses: v,
		createdAt: t,
		updatedAt: t,
		academicConfig: {
			termStartDate: f(new Date(tt + r * 864e5)),
			startWeek: 1,
			endWeek: o,
			periodTimes: p.periodTimes
		},
		importMetadata: { source: "share-link" },
		viewPrefs: {
			...c(v),
			showNonCurrentWeekCourses: !1
		}
	};
}
// packages/plugins/codec-share/src/messages.ts
function Et(e) {
	return oe({ content: {
		type: "string",
		title: () => e("import.field.content.title"),
		placeholder: () => e("import.field.content.placeholder"),
		required: !0
	} });
}
var Dt = {
	"zh-cn": {
		"plugin.name": "分享口令",
		"plugin.description": "通过分享口令导入/导出课表",
		"import.tab.title": "分享口令",
		"import.field.content.title": "分享链接或口令",
		"import.field.content.placeholder": "粘贴课表分享链接或完整口令",
		"import.error.empty": "未识别到有效的课表分享链接",
		"export.action.title": "分享口令",
		"export.action.description": "生成紧凑分享口令并复制到剪贴板",
		"export.success": "已复制课表链接",
		"export.tokenSuccess": "已复制分享口令",
		"export.warning.large": "课表较大，部分应用可能截断分享内容，请注意核对导入结果",
		"import.ui.title": "分享口令",
		"import.ui.subtitle": "复制课表分享口令后点击下方按钮",
		"import.ui.loading": "读取中…",
		"import.ui.clipboard": "从剪贴板导入课表",
		"import.ui.clipboardError": "无法读取剪贴板，请检查浏览器权限",
		"share.error.corrupted": "分享链接已损坏或内容不完整",
		"share.error.unsupported": "不支持的分享链接格式",
		"share.error.parseFailed": "分享链接解析失败",
		"share.clipboard.unnamed": "未命名课表",
		"share.clipboard.template": "我分享了一张课表：“{name}”\n复制这段文本后，打开 Chronos，选择从“分享口令”方式导入\n{link}"
	},
	en: {
		"plugin.name": "Share token",
		"plugin.description": "Import and export timetables via share tokens",
		"import.tab.title": "Share token",
		"import.field.content.title": "Share link or token",
		"import.field.content.placeholder": "Paste a timetable share link or full token",
		"import.error.empty": "No valid timetable share link was recognized",
		"export.action.title": "Share token",
		"export.action.description": "Generate a compact share token and copy to clipboard",
		"export.success": "Timetable link copied",
		"export.tokenSuccess": "Share token copied",
		"export.warning.large": "The timetable is large; some apps may truncate the shared content. Verify the import result.",
		"import.ui.title": "Share token",
		"import.ui.subtitle": "Copy a share token, then tap the button below",
		"import.ui.loading": "Reading…",
		"import.ui.clipboard": "Import from clipboard",
		"import.ui.clipboardError": "Could not read clipboard. Check browser permissions",
		"share.error.corrupted": "Share link is corrupted or incomplete",
		"share.error.unsupported": "Unsupported share link format",
		"share.error.parseFailed": "Failed to parse share link",
		"share.clipboard.unnamed": "Untitled timetable",
		"share.clipboard.template": "I shared a timetable: “{name}”\nCopy this text, open Chronos, and import via Share token\n{link}"
	}
}, Ot = 65536, kt = 262144, At = Dt["zh-cn"];
async function jt(e) {
	return `1.${Ee(await be(je(wt(e))))}`;
}
async function Mt(e, t = At) {
	let n = e.trim();
	if (n.length > Ot) return {
		ok: !1,
		errorMessage: t["share.error.corrupted"]
	};
	if (!n.startsWith("1.")) return {
		ok: !1,
		errorMessage: t["share.error.unsupported"]
	};
	try {
		let e = Me(await xe(Oe(n.slice(2)), kt));
		if (!e) throw new y("checksum mismatch");
		return {
			ok: !0,
			value: Tt(e)
		};
	} catch (e) {
		return e instanceof ve ? {
			ok: !1,
			errorMessage: t["share.error.corrupted"]
		} : {
			ok: !1,
			errorMessage: e instanceof y ? e.message === "checksum mismatch" ? t["share.error.corrupted"] : e.message : e instanceof Error ? e.message : t["share.error.parseFailed"]
		};
	}
}
async function Nt(e, t) {
	let n = new URL(t);
	return n.hash = await jt(e), n.href;
}
function Pt(e, t, n = At) {
	let r = e.trim() ? u(e) : n["share.clipboard.unnamed"];
	return n["share.clipboard.template"].replace("{name}", r).replace("{link}", t);
}
async function Ft(e, t) {
	return (t === null ? await jt(e) : await Nt(e, t)).length;
}
var It = (e) => e.replace(/[^A-Za-z0-9\-_]+$/, "");
function Lt(e) {
	try {
		return decodeURIComponent(e);
	} catch {
		return e;
	}
}
function Rt(e, t = !0) {
	let n = e.trim().split(/\s/)[0] ?? "", r = It(t ? Lt(n) : n);
	return r.startsWith("1.") ? r : null;
}
function zt(e) {
	let t = Rt(e.hash.startsWith("#") ? e.hash.slice(1) : e.hash);
	if (t) return t;
	let n = new URLSearchParams(e.search).get("d");
	return n ? Rt(n, !1) : null;
}
function Bt(e) {
	let t = e.trim();
	try {
		return zt(new URL(t));
	} catch {
		let e = t.indexOf("#");
		return e >= 0 ? Rt(t.slice(e + 1)) : null;
	}
}
function Vt(e) {
	let t = e.trim(), n = Rt(t);
	if (n) return n;
	for (let e of t.split(/\r?\n/)) {
		let t = e.trim().match(/https?:\/\/\S+/);
		if (!t) continue;
		let n = Bt(t[0]);
		if (n) return n;
	}
	return Bt(t);
}
// node_modules/.pnpm/svelte@5.57.3/node_modules/svelte/src/internal/disclose-version.js
typeof window < "u" && ((window.__svelte ??= {}).v ??= /* @__PURE__ */ new Set()).add("5");
// node_modules/.pnpm/svelte@5.57.3/node_modules/svelte/src/constants.js
var Ht = {}, b = Symbol("uninitialized"), Ut = Array.isArray, Wt = Array.prototype.indexOf, Gt = Array.prototype.includes, Kt = Array.from, qt = Object.defineProperty, Jt = Object.getOwnPropertyDescriptor, Yt = Object.prototype, Xt = Array.prototype, Zt = Object.getPrototypeOf, Qt = Object.isExtensible;
function $t(e) {
	return typeof e == "function";
}
var en = () => {};
function tn(e) {
	for (var t = 0; t < e.length; t++) e[t]();
}
function nn() {
	var e, t;
	return {
		promise: new Promise((n, r) => {
			e = n, t = r;
		}),
		resolve: e,
		reject: t
	};
}
var x = 1024, S = 2048, C = 4096, rn = 8192, an = 16384, on = 32768, sn = 1 << 25, cn = 65536, ln = 1 << 19, un = 1 << 20, dn = 1 << 21, fn = 1 << 22, pn = 1 << 23, mn = Symbol("$state"), hn = Symbol("component"), gn = Symbol("legacy props"), _n = Symbol("attributes"), vn = Symbol("class"), yn = Symbol("style"), bn = Symbol("text"), xn = new class extends Error {
	name = "StaleReactionError";
	message = "The reaction that called `getAbortSignal()` was re-run or destroyed";
}();
globalThis.document?.contentType;
function Sn() {
	console.warn("https://svelte.dev/e/derived_inert");
}
function Cn(e) {
	console.warn("https://svelte.dev/e/hydration_mismatch");
}
function wn() {
	console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
// node_modules/.pnpm/svelte@5.57.3/node_modules/svelte/src/internal/client/dom/hydration.js
var w = !1;
function Tn(e) {
	w = e;
}
var T;
function E(e) {
	if (e === null) throw Cn(), Ht;
	return T = e;
}
function En() {
	return E(/* @__PURE__ */ R(T));
}
function D(e) {
	if (w) {
		if (/* @__PURE__ */ R(T) !== null) throw Cn(), Ht;
		T = e;
	}
}
function Dn(e = 1) {
	if (w) {
		for (var t = e, n = T; t--;) n = /* @__PURE__ */ R(n);
		T = n;
	}
}
function On(e = !0) {
	for (var t = 0, n = T;;) {
		if (n.nodeType === 8) {
			var r = n.data;
			if (r === "]") {
				if (t === 0) return n;
				--t;
			} else (r === "[" || r === "[!" || r[0] === "[" && !isNaN(Number(r.slice(1)))) && (t += 1);
		}
		var i = /* @__PURE__ */ R(n);
		e && n.remove(), n = i;
	}
}
function kn(e) {
	if (!e || e.nodeType !== 8) throw Cn(), Ht;
	return e.data;
}
// node_modules/.pnpm/svelte@5.57.3/node_modules/svelte/src/internal/client/reactivity/equality.js
function An(e) {
	return e === this.v;
}
function jn(e, t) {
	return e == e ? e !== t || typeof e == "object" && !!e || typeof e == "function" : t == t;
}
function Mn(e) {
	return !jn(e, this.v);
}
function Nn(e) {
	throw Error("https://svelte.dev/e/lifecycle_outside_component");
}
function Pn() {
	throw Error("https://svelte.dev/e/missing_context");
}
// node_modules/.pnpm/svelte@5.57.3/node_modules/svelte/src/internal/client/errors.js
function Fn() {
	throw Error("https://svelte.dev/e/async_derived_orphan");
}
function In() {
	throw Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function Ln() {
	throw Error("https://svelte.dev/e/state_descriptors_fixed");
}
function Rn() {
	throw Error("https://svelte.dev/e/state_prototype_fixed");
}
function zn() {
	throw Error("https://svelte.dev/e/state_unsafe_mutation");
}
function Bn() {
	throw Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
}
// node_modules/.pnpm/svelte@5.57.3/node_modules/svelte/src/internal/shared/context.js
function Vn(e, t, n) {
	let r = {};
	return [
		() => (n(r) || Pn(), e(r)),
		(e) => t(r, e),
		() => n(r)
	];
}
function Hn(e) {
	let t = e.p;
	for (; t !== null && t.c === null;) t = t.p;
	return t?.c ?? null;
}
function Un(e, t) {
	return e === null && Nn(t), e.c ??= new Map(Hn(e) || void 0);
}
// node_modules/.pnpm/svelte@5.57.3/node_modules/svelte/src/internal/client/context.js
var O = null;
function Wn(e) {
	O = e;
}
function Gn() {
	return Vn(Kn, qn, Jn);
}
function Kn(e) {
	return Un(O, "getContext").get(e);
}
function qn(e, t) {
	return Un(O, "setContext").set(e, t), t;
}
function Jn(e) {
	return Un(O, "hasContext").has(e);
}
function Yn(e, t = !1, n) {
	O = {
		p: O,
		i: !1,
		c: null,
		e: null,
		s: e,
		x: null,
		r: K,
		l: null
	};
}
function Xn(e) {
	var t = O, n = t.e;
	if (n !== null) {
		t.e = null;
		for (var r of n) si(r);
	}
	return e !== void 0 && (t.x = e), t.i = !0, O = t.p, Zn(e);
}
function Zn(e = {}) {
	return qt(e, hn, { value: !0 }), e;
}
function Qn() {
	return !0;
}
// node_modules/.pnpm/svelte@5.57.3/node_modules/svelte/src/internal/client/dom/task.js
var $n = [];
function er() {
	var e = $n;
	$n = [], tn(e);
}
function k(e) {
	if ($n.length === 0 && !Sr) {
		var t = $n;
		queueMicrotask(() => {
			t === $n && er();
		});
	}
	$n.push(e);
}
// node_modules/.pnpm/svelte@5.57.3/node_modules/svelte/src/internal/client/reactivity/status.js
var tr = ~(S | C | x);
function A(e, t) {
	e.f = e.f & tr | t;
}
function nr(e) {
	e.f & 512 || e.deps === null ? A(e, x) : A(e, C);
}
// node_modules/.pnpm/svelte@5.57.3/node_modules/svelte/src/internal/client/reactivity/utils.js
function rr(e, t) {
	e.f & 2048 ? t.set(e, S) : e.f & 4096 && t.get(e) !== 2048 && t.set(e, C), A(e, x);
}
// node_modules/.pnpm/svelte@5.57.3/node_modules/svelte/src/internal/client/dom/elements/bindings/shared.js
function ir(e) {
	var t = U, n = K;
	G(null), q(null);
	try {
		return e();
	} finally {
		G(t), q(n);
	}
}
// node_modules/.pnpm/svelte@5.57.3/node_modules/svelte/src/internal/client/reactivity/async.js
function ar(e, t, n, r) {
	let i = Qn() ? lr : pr;
	var a = e.filter((e) => !e.settled), o = t.map(i);
	if (n.length === 0 && a.length === 0) {
		r(o);
		return;
	}
	var s = K, c = or(), l = a.length === 1 ? a[0].promise : a.length > 1 ? Promise.all(a.map((e) => e.promise)) : null;
	function u(e) {
		if (!(s.f & 16384)) {
			c();
			try {
				r([...o, ...e]);
			} catch (e) {
				z(e, s);
			}
			sr();
		}
	}
	var d = cr();
	if (n.length === 0) {
		l.then(() => u([])).finally(d);
		return;
	}
	function f() {
		Promise.all(n.map((e) => /* @__PURE__ */ dr(e))).then(u).catch((e) => z(e, s)).finally(d);
	}
	l ? l.then(() => {
		s.f & 16384 ? d() : (c(), f(), sr());
	}) : f();
}
function or() {
	var e = K, t = U, n = O, r = j;
	return function(i = !0) {
		q(e), G(t), Wn(n), i && !(e.f & 16384) && (r?.activate(), r?.apply());
	};
}
function sr(e = !0) {
	q(null), G(null), Wn(null), e && j?.deactivate();
}
function cr() {
	var e = K, t = e.b, n = j, r = !!t?.is_rendered();
	return t?.update_pending_count(1, n), n.increment(r, e), () => {
		t?.update_pending_count(-1, n), n.decrement(r, e);
	};
}
/*#__NO_SIDE_EFFECTS__*/
function lr(e) {
	var t = 2 | S;
	return K !== null && (K.f |= ln), {
		ctx: O,
		deps: null,
		effects: null,
		equals: An,
		f: t,
		fn: e,
		reactions: null,
		rv: 0,
		v: b,
		wv: 0,
		parent: K,
		ac: null
	};
}
var ur = Symbol("obsolete");
/*#__NO_SIDE_EFFECTS__*/
function dr(e, t, n) {
	let r = K;
	r === null && Fn();
	var i = void 0, a = Ir(b), o = !U, s = /* @__PURE__ */ new Set();
	return li(() => {
		var t = K, n = nn();
		i = n.promise;
		try {
			Promise.resolve(e()).then(n.resolve, (e) => {
				e !== xn && n.reject(e);
			}).finally(sr);
		} catch (e) {
			n.reject(e), sr();
		}
		var c = j;
		if (o) {
			if (t.f & 32768) var l = cr();
			if (r.b?.is_rendered()) c.async_deriveds.get(t)?.reject(ur);
			else for (let e of s.values()) e.reject(ur);
			s.add(n), c.async_deriveds.set(t, n);
		}
		let u = (e, t = void 0) => {
			l?.(), s.delete(n), t !== ur && (c.activate(), t ? (a.f |= pn, zr(a, t)) : (a.f & 8388608 && (a.f ^= pn), zr(a, e)), c.deactivate());
		};
		n.promise.then(u, (e) => u(null, e || "unknown"));
	}), oi(() => {
		for (let e of s) e.reject(ur);
	}), new Promise((e) => {
		function t(n) {
			function r() {
				n === i ? e(a) : t(i);
			}
			n.then(r, r);
		}
		t(i);
	});
}
/*#__NO_SIDE_EFFECTS__*/
function fr(e) {
	let t = /* @__PURE__ */ lr(e);
	return Ei(t), t;
}
/*#__NO_SIDE_EFFECTS__*/
function pr(e) {
	let t = /* @__PURE__ */ lr(e);
	return t.equals = Mn, t;
}
function mr(e) {
	var t = e.effects;
	if (t !== null) {
		e.effects = null;
		for (var n = 0; n < t.length; n += 1) H(t[n]);
	}
}
function hr(e) {
	var t, n = K, r = e.parent;
	if (!wi && r !== null && e.v !== b && r.f & 24576) return Sn(), e.v;
	q(r);
	try {
		mr(e), t = Fi(e);
	} finally {
		q(n);
	}
	return t;
}
function gr(e) {
	var t = hr(e);
	!e.equals(t) && (e.wv = Mi(), (!j?.is_fork || e.deps === null) && (j === null ? e.v = t : (j.capture(e, t, !0), br?.capture(e, t, !0)), e.deps === null)) ? A(e, x) : wi || (M === null ? nr(e) : (ai() || j?.is_fork) && M.set(e, t));
}
function _r(e) {
	if (e.effects !== null) for (let t of e.effects) (t.teardown || t.ac) && (t.teardown?.(), t.ac !== null && ir(() => {
		t.ac.abort(xn), t.ac = null;
	}), t.fn !== null && (t.teardown = en), Ri(t, 0), mi(t));
}
function vr(e) {
	if (e.effects !== null) for (let t of e.effects) t.teardown && t.fn !== null && zi(t);
}
// node_modules/.pnpm/svelte@5.57.3/node_modules/svelte/src/internal/client/reactivity/batch.js
var yr = null, j = null, br = null, M = null, xr = null, Sr = !1, Cr = !1, wr = null, Tr = null, Er = 0, Dr = 1, Or = class e {
	id = Dr++;
	started = !1;
	linked = !0;
	prev = null;
	next = null;
	async_deriveds = /* @__PURE__ */ new Map();
	current = /* @__PURE__ */ new Map();
	previous = /* @__PURE__ */ new Map();
	#e = /* @__PURE__ */ new Set();
	#t = /* @__PURE__ */ new Set();
	#n = 0;
	#r = /* @__PURE__ */ new Map();
	#i = null;
	#a = [];
	#o = [];
	#s = /* @__PURE__ */ new Map();
	#c = /* @__PURE__ */ new Map();
	#l = /* @__PURE__ */ new Set();
	is_fork = !1;
	#u = !1;
	constructor() {
		yr === null ? yr = this : (yr.next = this, this.prev = yr), yr = this;
	}
	#d() {
		if (this.is_fork) return !0;
		for (let e of this.#r.keys()) if (!this.#f(e)) return !0;
		return !1;
	}
	#f(e) {
		for (var t = e; t !== null; t = t.parent) if (this.#c.has(t)) return !0;
		return !1;
	}
	skip_effect(e) {
		this.#c.has(e) || this.#c.set(e, {
			d: [],
			m: []
		}), this.#l.delete(e);
	}
	unskip_effect(e, t = (e) => this.schedule(e)) {
		var n = this.#c.get(e);
		if (n) {
			this.#c.delete(e);
			for (var r of n.d) A(r, S), t(r);
			for (r of n.m) A(r, C), t(r);
		}
		this.#l.add(e);
	}
	#p() {
		var e = [];
		for (let i of this.#a) if (!(i.f & 16384 || !(i.f & 6144))) {
			for (var t = i, n = !1; t.parent !== null;) {
				t = t.parent;
				var r = t.f;
				if (r & 96) {
					if (!(r & 1024)) {
						n = !0;
						break;
					}
					t.f ^= x;
				}
			}
			n || e.push(t);
		}
		return this.#a = [], e;
	}
	#m() {
		this.started = !0;
		for (let [e, t] of this.#s) A(e, t), this.schedule(e);
		this.apply();
		for (var t = wr = [], n = [], r = Tr = []; this.#a.length > 0;) {
			Er++ > 1e3 && (this.#b(), kr());
			for (let e of this.#p()) try {
				this.#h(e, t, n);
			} catch (t) {
				throw Nr(e), this.#d() || this.discard(), t;
			}
		}
		if (j = null, r.length > 0) {
			var i = e.ensure();
			for (let e of r) i.schedule(e);
		}
		if (wr = null, Tr = null, this.#d()) {
			this.#y(n), this.#y(t);
			for (let [e, t] of this.#c) Mr(e, t);
			r.length > 0 && j.#m();
			return;
		}
		let a = this.#g();
		if (a) this.#y(n), this.#y(t), a.#v(this);
		else {
			this.#s.clear();
			for (let e of this.#e) e(this);
			this.#e.clear(), br = this, Ar(n), Ar(t), br = null, this.#i?.resolve();
			var o = j;
			this.#n === 0 && (this.#a.length === 0 || o !== null) && this.#b(), o !== null && (P.clear(), o.#m());
		}
	}
	#h(e, t, n) {
		e.f ^= x;
		for (var r = e.first; r !== null;) {
			var i = r.f, a = !!(i & 96);
			if (!(a && i & 1024 || i & 8192 || this.#c.has(r)) && r.fn !== null) {
				a ? r.f ^= x : i & 4 ? t.push(r) : Ni(r) && (i & 16 && this.add_dirty_reaction(r, C), zi(r));
				var o = r.first;
				if (o !== null) {
					r = o;
					continue;
				}
			}
			for (; r !== null;) {
				var s = r.next;
				if (s !== null) {
					r = s;
					break;
				}
				r = r.parent;
			}
		}
	}
	#g() {
		for (var e = this.prev; e !== null; e = e.prev) if (!e.is_fork && this.#_(e)) return e;
		return null;
	}
	#_(e) {
		for (let [t, [, n]] of this.current) if (!n && e.current.has(t)) return !0;
		return !1;
	}
	#v(e) {
		for (let [t, n] of e.current) !this.previous.has(t) && e.previous.has(t) && this.previous.set(t, e.previous.get(t)), this.current.set(t, n);
		for (let [t, n] of e.async_deriveds) {
			let e = this.async_deriveds.get(t);
			e && n.promise.then(e.resolve).catch(e.reject);
		}
		e.async_deriveds.clear(), this.transfer_reactions(e.#s);
		let t = (e) => {
			var n = e.reactions;
			if (n !== null && !(e.f & 2 && !(e.f & 6144))) for (let e of n) {
				var r = e.f;
				if (r & 2) t(e);
				else {
					var i = e;
					r & 4194320 && !this.async_deriveds.has(i) && (this.#s.delete(i), A(i, S), this.schedule(i));
				}
			}
		};
		for (let e of this.current.keys()) t(e);
		this.oncommit(() => e.discard()), e.#b(), j = this, this.#m();
	}
	#y(e) {
		for (var t = 0; t < e.length; t += 1) rr(e[t], this.#s);
	}
	capture(e, t, n = !1) {
		e.v !== b && !this.previous.has(e) && this.previous.set(e, e.v), e.f & 8388608 || (this.current.set(e, [t, n]), M?.set(e, t)), this.is_fork || (e.v = t);
	}
	activate() {
		j = this;
	}
	deactivate() {
		j = null, M = null;
	}
	flush() {
		try {
			Cr = !0, j = this, this.#m();
		} finally {
			Er = 0, xr = null, wr = null, Tr = null, Cr = !1, j = null, M = null, P.clear();
		}
	}
	discard() {
		for (let e of this.#t) e(this);
		this.#t.clear();
		for (let e of this.async_deriveds.values()) e.reject(ur);
		this.#b(), this.#i?.resolve();
	}
	register_created_effect(e) {
		this.#o.push(e);
	}
	increment(e, t) {
		if (this.#n += 1, e) {
			let e = this.#r.get(t) ?? 0;
			this.#r.set(t, e + 1);
		}
	}
	decrement(e, t) {
		if (--this.#n, e) {
			let e = this.#r.get(t) ?? 0;
			e === 1 ? this.#r.delete(t) : this.#r.set(t, e - 1);
		}
		this.#u || (this.#u = !0, k(() => {
			this.#u = !1, this.linked && this.flush();
		}));
	}
	transfer_reactions(e) {
		for (let [t, n] of e) this.add_dirty_reaction(t, n);
		e.clear();
	}
	add_dirty_reaction(e, t) {
		(t === 2048 || this.#s.get(e) !== 2048) && this.#s.set(e, t);
	}
	oncommit(e) {
		this.#e.add(e);
	}
	ondiscard(e) {
		this.#t.add(e);
	}
	settled() {
		return (this.#i ??= nn()).promise;
	}
	static ensure() {
		if (j === null) {
			let t = j = new e();
			!Cr && k(() => {
				t.started || t.flush();
			});
		}
		return j;
	}
	apply() {
		M = null;
	}
	schedule(e) {
		xr = e, e.b?.is_pending && e.f & 16777228 && !(e.f & 32768) ? e.b.defer_effect(e) : this.#a.push(e);
	}
	#b() {
		if (this.linked) {
			var e = this.prev, t = this.next;
			e === null || (e.next = t), t === null ? yr = e : t.prev = e, this.linked = !1;
		}
	}
};
function kr() {
	try {
		In();
	} catch (e) {
		z(e, xr);
	}
}
var N = null;
function Ar(e) {
	var t = e.length;
	if (t !== 0) {
		for (var n = 0; n < t;) {
			var r = e[n++];
			if (!(r.f & 24576) && Ni(r) && (N = /* @__PURE__ */ new Set(), zi(r), r.deps === null && r.first === null && r.nodes === null && r.teardown === null && r.ac === null && _i(r), N?.size > 0)) {
				P.clear();
				for (let e of N) {
					if (e.f & 24576) continue;
					let t = [e], n = e.parent;
					for (; n !== null;) N.has(n) && (N.delete(n), t.push(n)), n = n.parent;
					for (let e = t.length - 1; e >= 0; e--) {
						let n = t[e];
						n.f & 24576 || zi(n);
					}
				}
				N.clear();
			}
		}
		N = null;
	}
}
function jr(e) {
	j.schedule(e);
}
function Mr(e, t) {
	if (!(e.f & 32 && e.f & 1024)) {
		e.f & 2048 ? t.d.push(e) : e.f & 4096 && t.m.push(e), A(e, x);
		for (var n = e.first; n !== null;) Mr(n, t), n = n.next;
	}
}
function Nr(e) {
	A(e, x);
	for (var t = e.first; t !== null;) Nr(t), t = t.next;
}
// node_modules/.pnpm/svelte@5.57.3/node_modules/svelte/src/internal/client/reactivity/sources.js
var Pr = /* @__PURE__ */ new Set(), P = /* @__PURE__ */ new Map(), Fr = !1;
function Ir(e, t) {
	return {
		f: 0,
		v: e,
		reactions: null,
		equals: An,
		rv: 0,
		wv: 0
	};
}
/*#__NO_SIDE_EFFECTS__*/
function F(e, t) {
	let n = Ir(e, t);
	return Ei(n), n;
}
function I(e, t, n = !1) {
	return U !== null && (!W || U.f & 131072) && Qn() && U.f & 4325394 && (J === null || !J.has(e)) && zn(), zr(e, n ? Ur(t) : t, Tr);
}
var Lr = null, Rr = 0;
function zr(e, t, n = null) {
	if (!e.equals(t)) {
		wi ? P.set(e, t) : P.has(e) || P.set(e, e.v);
		var r = Or.ensure();
		if (r.capture(e, t), e.f & 2) {
			let t = e;
			e.f & 2048 && hr(t), M === null && nr(t);
		}
		e.wv = Mi(), Lr = null, Rr = 0, Hr(e, S, n), Lr = null, Qn() && K !== null && K.f & 1024 && !(K.f & 96) && (Z === null ? Di([e]) : Z.push(e)), !r.is_fork && Pr.size > 0 && !Fr && Br();
	}
	return t;
}
function Br() {
	Fr = !1;
	for (let e of Pr) {
		e.f & 1024 && A(e, C);
		let t;
		try {
			t = Ni(e);
		} catch {
			t = !0;
		}
		t && zi(e);
	}
	Pr.clear();
}
function Vr(e) {
	I(e, e.v + 1);
}
function Hr(e, t, n) {
	var r = e.reactions;
	if (r !== null) {
		var i = Qn(), a = r.length;
		if (Rr += a, Rr > 1e5 && Lr === null && (Lr = /* @__PURE__ */ new Set()), Lr !== null) {
			if (Lr.has(e)) return;
			Lr.add(e);
		}
		for (var o = 0; o < a; o++) {
			var s = r[o], c = s.f;
			if (i || s !== K) {
				var l = (c & S) === 0;
				if (l && A(s, t), c & 131072) Pr.add(s);
				else if (c & 2) {
					var u = s;
					M?.delete(u), Hr(u, C, n);
				} else if (l) {
					var d = s;
					c & 16 && N !== null && N.add(d), n === null ? jr(d) : n.push(d);
				}
			}
		}
	}
}
function Ur(e) {
	if (typeof e != "object" || !e || mn in e || hn in e) return e;
	let t = Zt(e);
	if (t !== Yt && t !== Xt) return e;
	var n = /* @__PURE__ */ new Map(), r = Ut(e), i = /* @__PURE__ */ F(0), a = null, o = Ai, s = (e) => {
		if (Ai === o) return e();
		var t = U, n = Ai;
		G(null), ji(o);
		var r = e();
		return G(t), ji(n), r;
	};
	return r && n.set("length", /* @__PURE__ */ F(e.length, a)), new Proxy(e, {
		defineProperty(e, t, r) {
			"value" in r && r.configurable !== !1 && r.enumerable !== !1 && r.writable !== !1 || Ln();
			var i = n.get(t);
			return i === void 0 ? s(() => {
				var e = /* @__PURE__ */ F(r.value, a);
				return n.set(t, e), e;
			}) : I(i, r.value, !0), !0;
		},
		deleteProperty(e, t) {
			var r = n.get(t);
			if (r === void 0) {
				if (t in e) {
					let e = s(() => /* @__PURE__ */ F(b, a));
					n.set(t, e), Vr(i);
				}
			} else I(r, b), Vr(i);
			return !0;
		},
		get(t, r, i) {
			if (r === mn) return e;
			var o = n.get(r), c = r in t;
			if (o === void 0 && (!c || Jt(t, r)?.writable) && (o = s(() => /* @__PURE__ */ F(Ur(c ? t[r] : b), a)), n.set(r, o)), o !== void 0) {
				var l = Q(o);
				return l === b ? void 0 : l;
			}
			return Reflect.get(t, r, i);
		},
		getOwnPropertyDescriptor(e, t) {
			this.has?.(e, t);
			var r = Reflect.getOwnPropertyDescriptor(e, t), i = n.get(t);
			if (i !== void 0) {
				var a = Q(i);
				if (a === b) return;
				if (r && "value" in r) r.value = a;
				else return {
					enumerable: !0,
					configurable: !0,
					value: a,
					writable: !0
				};
			}
			return r;
		},
		has(e, t) {
			if (t === mn) return !0;
			var r = n.get(t), i = r !== void 0 && r.v !== b || Reflect.has(e, t);
			return (r !== void 0 || (K !== null || U !== null) && (!i || Jt(e, t)?.writable)) && (r === void 0 && (r = s(() => /* @__PURE__ */ F(i ? Ur(e[t]) : b, a)), n.set(t, r)), Q(r) === b) ? !1 : i;
		},
		set(e, t, o, c) {
			var l = n.get(t), u = t in e;
			if (r && t === "length") for (var d = o; d < l.v; d += 1) {
				var f = n.get(d + "");
				f === void 0 ? d in e && (f = s(() => /* @__PURE__ */ F(b, a)), n.set(d + "", f)) : I(f, b);
			}
			if (l === void 0) (!u || Jt(e, t)?.writable) && (l = s(() => /* @__PURE__ */ F(void 0, a)), I(l, Ur(o)), n.set(t, l));
			else {
				u = l.v !== b;
				var p = s(() => Ur(o));
				I(l, p);
			}
			var m = Reflect.getOwnPropertyDescriptor(e, t);
			if (m?.set && m.set.call(c, o), !u) {
				if (r && typeof t == "string") {
					var h = n.get("length"), g = Number(t);
					Number.isInteger(g) && g >= h.v && I(h, g + 1);
				}
				Vr(i);
			}
			return !0;
		},
		ownKeys(e) {
			Q(i);
			var t = Reflect.ownKeys(e).filter((e) => {
				var t = n.get(e);
				return t === void 0 || t.v !== b;
			});
			for (var [r, a] of n) a.v !== b && !(r in e) && t.push(r);
			return t;
		},
		setPrototypeOf() {
			Rn();
		}
	});
}
var Wr, Gr, Kr, qr;
function Jr() {
	if (Wr === void 0) {
		Wr = window, Gr = /Firefox/.test(navigator.userAgent);
		var e = Element.prototype, t = Node.prototype, n = Text.prototype;
		Kr = Jt(t, "firstChild").get, qr = Jt(t, "nextSibling").get, Qt(e) && (e[vn] = void 0, e[_n] = null, e[yn] = void 0, e.__e = void 0), Qt(n) && (n[bn] = void 0);
	}
}
function L(e = "") {
	return document.createTextNode(e);
}
/*@__NO_SIDE_EFFECTS__*/
function Yr(e) {
	return Kr.call(e);
}
/*@__NO_SIDE_EFFECTS__*/
function R(e) {
	return qr.call(e);
}
function Xr(e, t) {
	if (!w) return /* @__PURE__ */ Yr(e);
	var n = /* @__PURE__ */ Yr(T);
	if (n === null) n = T.appendChild(L());
	else if (t && n.nodeType !== 3) {
		var r = L();
		return n?.before(r), E(r), r;
	}
	return t && ni(n), E(n), n;
}
function Zr(e, t = !1) {
	if (!w) {
		var n = /* @__PURE__ */ Yr(e);
		return n instanceof Comment && n.data === "" ? /* @__PURE__ */ R(n) : n;
	}
	if (t) {
		if (T?.nodeType !== 3) {
			var r = L();
			return T?.before(r), E(r), r;
		}
		ni(T);
	}
	return T;
}
function Qr(e, t = !1) {
	if (!w) return /* @__PURE__ */ Yr(e);
	var n = Xr(e, t);
	return D(e), n;
}
function $r(e, t = 1, n = !1) {
	let r = w ? T : e;
	for (var i; t--;) i = r, r = /* @__PURE__ */ R(r);
	if (!w) return r;
	if (n) {
		if (r?.nodeType !== 3) {
			var a = L();
			return r === null ? i?.after(a) : r.before(a), E(a), a;
		}
		ni(r);
	}
	return E(r), r;
}
function ei() {
	return !1;
}
function ti(e, t, n) {
	return t == null || t === "http://www.w3.org/1999/xhtml" ? n ? document.createElement(e, { is: n }) : document.createElement(e) : n ? document.createElementNS(t, e, { is: n }) : document.createElementNS(t, e);
}
function ni(e) {
	if (e.nodeValue.length < 65536) return;
	let t = e.nextSibling;
	for (; t !== null && t.nodeType === 3;) t.remove(), e.nodeValue += t.nodeValue, t = e.nextSibling;
}
function ri(e) {
	var t = K;
	if (t === null) return U.f |= pn, e;
	if (!(t.f & 32768) && !(t.f & 4)) throw e;
	z(e, t);
}
function z(e, t) {
	if (e === Ht) throw e;
	if (!(t !== null && t.f & 16384)) {
		for (; t !== null;) {
			if (t.f & 128 && !(t.f & 33570816)) {
				if (!(t.f & 32768)) throw e;
				try {
					t.b.error(e);
					return;
				} catch (t) {
					e = t;
				}
			}
			t = t.parent;
		}
		throw e;
	}
}
// node_modules/.pnpm/svelte@5.57.3/node_modules/svelte/src/internal/client/reactivity/effects.js
function ii(e, t) {
	var n = t.last;
	n === null ? t.last = t.first = e : (n.next = e, e.prev = n, t.last = e);
}
function B(e, t) {
	var n = K;
	n !== null && n.f & 8192 && (e |= rn);
	var r = {
		ctx: O,
		deps: null,
		nodes: null,
		f: e | S | 512,
		first: null,
		fn: t,
		last: null,
		next: null,
		parent: n,
		b: n && n.b,
		prev: null,
		teardown: null,
		wv: 0,
		ac: null
	};
	j?.register_created_effect(r);
	var i = r;
	if (e & 4) wr === null ? Or.ensure().schedule(r) : wr.push(r);
	else if (t !== null) {
		try {
			zi(r);
		} catch (e) {
			throw H(r), e;
		}
		i.deps === null && i.teardown === null && i.nodes === null && i.first === i.last && !(i.f & 524288) && (i = i.first, e & 16 && e & 65536 && i !== null && (i.f |= cn));
	}
	if (i !== null && (i.parent = n, n !== null && ii(i, n), U !== null && U.f & 2 && !(e & 64))) {
		var a = U;
		(a.effects ??= []).push(i);
	}
	return r;
}
function ai() {
	return U !== null && !W;
}
function oi(e) {
	let t = B(8, null);
	return A(t, x), t.teardown = e, t;
}
function si(e) {
	return B(4 | un, e);
}
function ci(e) {
	Or.ensure();
	let t = B(64 | ln, e);
	return (e = {}) => new Promise((n) => {
		e.outro ? vi(t, () => {
			H(t), n(void 0);
		}) : (H(t), n(void 0));
	});
}
function li(e) {
	return B(fn | ln, e);
}
function ui(e, t = 0) {
	return B(8 | t, e);
}
function di(e, t = [], n = [], r = []) {
	ar(r, t, n, (t) => {
		B(8, () => {
			e(...t.map(Q));
		});
	});
}
function fi(e, t = 0) {
	return B(16 | t, e);
}
function V(e) {
	return B(32 | ln, e);
}
function pi(e) {
	var t = e.teardown;
	if (t !== null) {
		let n = wi, r = U;
		Ti(!0), G(null);
		try {
			t.call(null);
		} catch (t) {
			z(t, e.parent);
		} finally {
			Ti(n), G(r);
		}
	}
}
function mi(e, t = !1) {
	var n = e.first;
	for (e.first = e.last = null; n !== null;) {
		let e = n.ac;
		e !== null && ir(() => {
			e.abort(xn);
		});
		var r = n.next;
		n.f & 64 ? n.parent = null : H(n, t), n = r;
	}
}
function hi(e) {
	for (var t = e.first; t !== null;) {
		var n = t.next;
		t.f & 32 || H(t), t = n;
	}
}
function H(e, t = !0) {
	var n = !1;
	(t || e.f & 262144) && e.nodes !== null && e.nodes.end !== null && (gi(e.nodes.start, e.nodes.end), n = !0), e.f |= sn, mi(e, t && !n), Ri(e, 0);
	var r = e.nodes && e.nodes.t;
	if (r !== null) for (let e of r) e.stop();
	pi(e), e.f ^= sn, e.f |= an;
	var i = e.parent;
	i !== null && i.first !== null && _i(e), e.next = e.prev = e.teardown = e.ctx = e.deps = e.fn = e.nodes = e.ac = e.b = null;
}
function gi(e, t) {
	for (; e !== null;) {
		var n = e === t ? null : /* @__PURE__ */ R(e);
		e.remove(), e = n;
	}
}
function _i(e) {
	var t = e.parent, n = e.prev, r = e.next;
	n !== null && (n.next = r), r !== null && (r.prev = n), t !== null && (t.first === e && (t.first = r), t.last === e && (t.last = n));
}
function vi(e, t, n = !0) {
	var r = [];
	e.f |= 256, yi(e, r, !0);
	var i = () => {
		n && H(e), t && t();
	}, a = r.length;
	if (a > 0) {
		var o = () => --a || i();
		for (var s of r) s.out(o);
	} else i();
}
function yi(e, t, n) {
	if (!(e.f & 8192)) {
		e.f ^= rn;
		var r = e.nodes && e.nodes.t;
		if (r !== null) for (let e of r) (e.is_global || n) && t.push(e);
		for (var i = e.first; i !== null;) {
			var a = i.next;
			if (!(i.f & 64)) {
				var o = !!(i.f & 65536) || !!(i.f & 32) && !!(e.f & 16);
				yi(i, t, o ? n : !1);
			}
			i = a;
		}
	}
}
function bi(e) {
	e.f &= -257, xi(e, !0);
}
function xi(e, t) {
	if (!(e.f & 256) && e.f & 8192) {
		e.f ^= rn, e.f & 1024 || (A(e, S), Or.ensure().schedule(e));
		for (var n = e.first; n !== null;) {
			var r = n.next, i = !!(n.f & 65536) || !!(n.f & 32);
			xi(n, i ? t : !1), n = r;
		}
		var a = e.nodes && e.nodes.t;
		if (a !== null) for (let e of a) (e.is_global || t) && e.in();
	}
}
function Si(e, t) {
	if (e.nodes) for (var n = e.nodes.start, r = e.nodes.end; n !== null;) {
		var i = n === r ? null : /* @__PURE__ */ R(n);
		t.append(n), n = i;
	}
}
// node_modules/.pnpm/svelte@5.57.3/node_modules/svelte/src/internal/client/legacy.js
var Ci = null, wi = !1;
function Ti(e) {
	wi = e;
}
var U = null, W = !1;
function G(e) {
	U = e;
}
var K = null;
function q(e) {
	K = e;
}
var J = null;
function Ei(e) {
	U !== null && (U.f & 2097152 || U.f & 2) && (J ??= /* @__PURE__ */ new Set()).add(e);
}
var Y = null, X = 0, Z = null;
function Di(e) {
	Z = e;
}
var Oi = 1, ki = 0, Ai = ki;
function ji(e) {
	Ai = e;
}
function Mi() {
	return ++Oi;
}
function Ni(e) {
	var t = e.f;
	if (t & 2048) return !0;
	if (t & 4096) {
		for (var n = e.deps, r = n.length, i = 0; i < r; i++) {
			var a = n[i];
			if (Ni(a) && gr(a), a.wv > e.wv) return !0;
		}
		t & 512 && M === null && A(e, x);
	}
	return !1;
}
function Pi(e, t, n = !0) {
	var r = e.reactions;
	if (r !== null && !(J !== null && J.has(e))) for (var i = 0; i < r.length; i++) {
		var a = r[i];
		a.f & 2 ? Pi(a, t, !1) : t === a && (n ? A(a, S) : a.f & 1024 && A(a, C), jr(a));
	}
}
function Fi(e) {
	var t = Y, n = X, r = Z, i = U, a = J, o = O, s = W, c = Ai, l = e.f;
	Y = null, X = 0, Z = null, U = l & 96 ? null : e, J = null, Wn(e.ctx), W = !1, Ai = ++ki, e.ac !== null && (ir(() => {
		e.ac.abort(xn);
	}), e.ac = null);
	try {
		e.f |= dn;
		var u = e.fn, d = u();
		e.f |= on;
		var f = Ii(e);
		if (Qn() && Z !== null && !W && f !== null && !(e.f & 6146)) for (var p = 0; p < Z.length; p++) Pi(Z[p], e);
		if (i !== null && i !== e) {
			if (ki++, i.deps !== null) for (let e = 0; e < n; e += 1) i.deps[e].rv = ki;
			if (t !== null) for (let e of t) e.rv = ki;
			Z !== null && (r === null ? r = Z : r.push(...Z));
		}
		return e.f & 8388608 && (e.f ^= pn), d;
	} catch (t) {
		return Ii(e), ri(t);
	} finally {
		e.f ^= dn, Y = t, X = n, Z = r, U = i, J = a, Wn(o), W = s, Ai = c;
	}
}
function Ii(e) {
	var t = e.deps, n = j?.is_fork;
	if (Y !== null) {
		var r;
		if (n || Ri(e, X), t !== null && X > 0) for (t.length = X + Y.length, r = 0; r < Y.length; r++) t[X + r] = Y[r];
		else e.deps = t = Y;
		if (ai() && e.f & 512) for (r = X; r < t.length; r++) (t[r].reactions ??= []).push(e);
	} else !n && t !== null && X < t.length && (Ri(e, X), t.length = X);
	return t;
}
function Li(e, t) {
	let n = t.reactions;
	if (n !== null) {
		var r = Wt.call(n, e);
		if (r !== -1) {
			var i = n.length - 1;
			i === 0 ? n = t.reactions = null : (n[r] = n[i], n.pop());
		}
	}
	if (n === null && t.f & 2 && (Y === null || !Gt.call(Y, t))) {
		var a = t;
		a.f & 512 && (a.f ^= 512), a.v !== b && nr(a), a.ac !== null && ir(() => {
			a.ac.abort(xn), a.ac = null, A(a, S);
		}), _r(a), Ri(a, 0);
	}
}
function Ri(e, t) {
	var n = e.deps;
	if (n !== null) for (var r = t; r < n.length; r++) Li(e, n[r]);
}
function zi(e) {
	var t = e.f;
	if (!(t & 16384)) {
		A(e, x);
		var n = K;
		K = e;
		try {
			t & 16777232 ? hi(e) : mi(e), pi(e);
			var r = Fi(e);
			e.teardown = typeof r == "function" ? r : null, e.wv = Oi;
		} finally {
			K = n;
		}
	}
}
function Q(e) {
	var t = !!(e.f & 2);
	if (Ci?.add(e), U !== null && !W && !(K !== null && K.f & 16384) && (J === null || !J.has(e))) {
		var n = U.deps;
		if (U.f & 2097152) e.rv < ki && (e.rv = ki, Y === null && n !== null && n[X] === e ? X++ : Y === null ? Y = [e] : Y.push(e));
		else {
			U.deps ??= [], Gt.call(U.deps, e) || U.deps.push(e);
			var r = e.reactions;
			r === null ? e.reactions = [U] : Gt.call(r, U) || r.push(U);
		}
	}
	if (wi && P.has(e)) return P.get(e);
	if (t) {
		var i = e;
		if (wi) {
			var a = i.v;
			return (!(i.f & 1024) && i.reactions !== null || Vi(i)) && (a = hr(i)), P.set(i, a), a;
		}
		var o = !(i.f & 512) && !W && U !== null && !!(U.f & 512), s = (i.f & on) === 0;
		Ni(i) && (o && (i.f |= 512), gr(i)), o && !s && (vr(i), Bi(i));
	}
	if (M?.has(e)) return M.get(e);
	if (e.f & 8388608) throw e.v;
	return e.v;
}
function Bi(e) {
	if (e.f |= 512, e.deps !== null) for (let n of e.deps) {
		var t = n.reactions;
		t === null ? n.reactions = [e] : Gt.call(t, e) || t.push(e), n.f & 2 && !(n.f & 512) && (vr(n), Bi(n));
	}
}
function Vi(e) {
	if (e.v === b) return !0;
	if (e.deps === null) return !1;
	for (let t of e.deps) if (P.has(t) || t.f & 2 && Vi(t)) return !0;
	return !1;
}
function Hi(e) {
	var t = W;
	try {
		return W = !0, e();
	} finally {
		W = t;
	}
}
// node_modules/.pnpm/svelte@5.57.3/node_modules/svelte/src/internal/client/dom/elements/events.js
var Ui = Symbol("events"), Wi = /* @__PURE__ */ new Set(), Gi = /* @__PURE__ */ new Set();
function Ki(e, t, n) {
	(t[Ui] ??= {})[e] = n;
}
function $(e) {
	for (var t = 0; t < e.length; t++) Wi.add(e[t]);
	for (var n of Gi) n(e);
}
var qi = null, Ji = !1;
function Yi(e) {
	var t = this, n = t.ownerDocument, r = e.type, i = e.composedPath?.() || [], a = i[0] || e.target;
	qi = e, Ji || (Ji = !0, setTimeout(() => {
		Ji = !1, qi = null;
	}));
	var o = 0, s = qi === e && e[Ui];
	if (s) {
		var c = i.indexOf(s);
		if (c !== -1 && (t === document || t === window)) {
			e[Ui] = t;
			return;
		}
		var l = i.indexOf(t);
		if (l === -1) return;
		c <= l && (o = c);
	}
	if (a = i[o] || e.target, a !== t) {
		qt(e, "currentTarget", {
			configurable: !0,
			get() {
				return a || n;
			}
		});
		var u = U, d = K;
		G(null), q(null);
		try {
			for (var f, p = []; a !== null && a !== t;) {
				try {
					var m = a[Ui]?.[r];
					m == null || a.disabled && e.target !== a || m.call(a, e);
				} catch (e) {
					f ? p.push(e) : f = e;
				}
				if (e.cancelBubble) break;
				o++, a = o < i.length ? i[o] : null;
			}
			if (f) {
				for (let e of p) queueMicrotask(() => {
					throw e;
				});
				throw f;
			}
		} finally {
			e[Ui] = t, delete e.currentTarget, G(u), q(d);
		}
	}
}
// node_modules/.pnpm/svelte@5.57.3/node_modules/svelte/src/internal/client/dom/reconciler.js
var Xi = globalThis?.window?.trustedTypes && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", { createHTML: (e) => e });
function Zi(e) {
	return Xi?.createHTML(e) ?? e;
}
function Qi(e) {
	var t = ti("template");
	return t.innerHTML = Zi(e.replaceAll("<!>", "<!---->")), t.content;
}
// node_modules/.pnpm/svelte@5.57.3/node_modules/svelte/src/internal/client/dom/template.js
function $i(e, t) {
	var n = K;
	n.nodes === null && (n.nodes = {
		start: e,
		end: t,
		a: null,
		t: null
	});
}
/*#__NO_SIDE_EFFECTS__*/
function ea(e, t) {
	var n = !!(t & 1), r = !!(t & 2), i, a = !e.startsWith("<!>");
	return () => {
		if (w) return $i(T, null), T;
		i === void 0 && (i = Qi(a ? e : "<!>" + e), n || (i = /* @__PURE__ */ Yr(i)));
		var t = r || Gr ? document.importNode(i, !0) : i.cloneNode(!0);
		if (n) {
			var o = /* @__PURE__ */ Yr(t), s = t.lastChild;
			$i(o, s);
		} else $i(t, t);
		return t;
	};
}
function ta() {
	if (w) return $i(T, null), T;
	var e = document.createDocumentFragment(), t = document.createComment(""), n = L();
	return e.append(t, n), $i(t, n), e;
}
function na(e, t) {
	if (w) {
		var n = K;
		n.f & 32768 && n.nodes.end !== null || (n.nodes.end = T), En();
	} else e !== null && e.before(t);
}
[.../* @__PURE__ */ "allowfullscreen.async.autofocus.autoplay.checked.controls.default.disabled.formnovalidate.indeterminate.inert.ismap.loop.multiple.muted.nomodule.novalidate.open.playsinline.readonly.required.reversed.seamless.selected.webkitdirectory.defer.disablepictureinpicture.disableremoteplayback".split(".")];
var ra = ["touchstart", "touchmove"];
function ia(e) {
	return ra.includes(e);
}
// node_modules/.pnpm/svelte@5.57.3/node_modules/svelte/src/reactivity/create-subscriber.js
function aa(e) {
	let t = 0, n = Ir(0), r;
	return () => {
		ai() && (Q(n), ui(() => (t === 0 && (r = Hi(() => e(() => Vr(n)))), t += 1, () => {
			k(() => {
				--t, t === 0 && (r?.(), r = void 0, Vr(n));
			});
		})));
	};
}
// node_modules/.pnpm/svelte@5.57.3/node_modules/svelte/src/internal/client/dom/blocks/boundary.js
var oa = cn | ln;
function sa(e, t, n, r) {
	new ca(e, t, n, r);
}
var ca = class {
	parent;
	is_pending = !1;
	transform_error;
	#e;
	#t = w ? T : null;
	#n;
	#r;
	#i;
	#a = null;
	#o = null;
	#s = null;
	#c = null;
	#l = 0;
	#u = 0;
	#d = !1;
	#f = /* @__PURE__ */ new Map();
	#p = null;
	#m = aa(() => (this.#p = Ir(this.#l), () => {
		this.#p = null;
	}));
	constructor(e, t, n, r) {
		this.#e = e, this.#n = t, this.#r = (e) => {
			var t = K;
			t.b = this, t.f |= 128, n(e);
		}, this.parent = K.b, this.transform_error = r ?? this.parent?.transform_error ?? ((e) => e), this.#i = fi(() => {
			if (w) {
				let e = kn(this.#t);
				En();
				let t = e === "[!";
				if (e.startsWith("[?")) {
					let t = JSON.parse(e.slice(2));
					this.#g(t);
				} else t ? this.#y() : this.#h();
			} else this.#b();
		}, oa), w && (this.#e = T);
	}
	#h() {
		try {
			this.#a = V(() => this.#r(this.#e));
		} catch (e) {
			this.error(e);
		}
	}
	#g(e) {
		let t = this.#n.failed, { reset: n, invoke_onerror: r } = this.#_(e);
		k(r), t && (this.#s = V(() => {
			t(this.#e, () => e, () => n);
		}));
	}
	#_(e) {
		var t = !1, n = !1;
		let r = () => {
			this.#v() || (t ? wn() : (t = !0, n && Bn(), this.#s !== null && vi(this.#s, () => {
				this.#s = null;
			}), this.#S(() => {
				this.#b();
			})));
		};
		return {
			reset: r,
			invoke_onerror: () => {
				if (!this.#v()) try {
					n = !0, this.#n.onerror?.(e, r), n = !1;
				} catch (e) {
					z(e, this.#i && this.#i.parent);
				}
			}
		};
	}
	#v() {
		return (this.#i.f & (an | sn)) !== 0;
	}
	#y() {
		let e = this.#n.pending;
		e && (this.is_pending = !0, this.#o = V(() => e(this.#e)), k(() => {
			if (!this.#v()) {
				var e = this.#c = document.createDocumentFragment(), t = L(), n = !1;
				e.append(t), this.#a = this.#S(() => {
					try {
						return V(() => this.#r(t));
					} catch (e) {
						try {
							this.error(e), n = !0;
						} catch (e) {
							z(e, this.#i.parent);
						}
						return null;
					}
				}), this.#a === null ? (this.#c = null, n && this.#x(j)) : this.#u === 0 && (this.#e.before(e), this.#c = null, vi(this.#o, () => {
					this.#o = null;
				}), this.#x(j));
			}
		}));
	}
	#b() {
		try {
			if (this.is_pending = this.has_pending_snippet(), this.#u = 0, this.#l = 0, this.#a = V(() => {
				this.#r(this.#e);
			}), this.#u > 0) {
				var e = this.#c = document.createDocumentFragment();
				Si(this.#a, e);
				let t = this.#n.pending;
				this.#o = V(() => t(this.#e));
			} else this.#x(j);
		} catch (e) {
			this.error(e);
		}
	}
	#x(e) {
		this.is_pending = !1, e.transfer_reactions(this.#f);
	}
	defer_effect(e) {
		rr(e, this.#f);
	}
	is_rendered() {
		return !this.is_pending && (!this.parent || this.parent.is_rendered());
	}
	has_pending_snippet() {
		return !!this.#n.pending;
	}
	#S(e) {
		var t = K, n = U, r = O;
		q(this.#i), G(this.#i), Wn(this.#i.ctx);
		try {
			return Or.ensure(), e();
		} finally {
			q(t), G(n), Wn(r);
		}
	}
	#C(e, t) {
		this.has_pending_snippet() ? (this.#u += e, this.#u === 0 && (this.#x(t), this.#o && vi(this.#o, () => {
			this.#o = null;
		}), this.#c &&= (this.#e.before(this.#c), null))) : this.parent && this.parent.#C(e, t);
	}
	update_pending_count(e, t) {
		this.#C(e, t), this.#l += e, !this.#p || this.#d || (this.#d = !0, k(() => {
			this.#d = !1, this.#p && zr(this.#p, this.#l);
		}));
	}
	get_effect_pending() {
		return this.#m(), Q(this.#p);
	}
	error(e) {
		if (e === Ht || !this.#n.onerror && !this.#n.failed) throw e;
		j?.is_fork ? (this.#a && j.skip_effect(this.#a), this.#o && j.skip_effect(this.#o), this.#s && j.skip_effect(this.#s), j.oncommit(() => {
			this.#v() || this.#w(e);
		})) : this.#w(e);
	}
	#w(e) {
		this.#a &&= (H(this.#a), null), this.#o &&= (H(this.#o), null), this.#s &&= (H(this.#s), null), w && (E(this.#t), Dn(), E(On()));
		let t = this.#n.failed, n = (e) => {
			if (this.#v()) return;
			let { reset: n, invoke_onerror: r } = this.#_(e);
			r(), t && !this.#v() && (this.#s = this.#S(() => {
				try {
					return V(() => {
						var r = K;
						r.b = this, r.f |= 128, t(this.#e, () => e, () => n);
					});
				} catch (e) {
					return z(e, this.#i.parent), null;
				}
			}));
		};
		k(() => {
			if (!this.#v()) {
				var t;
				try {
					t = this.transform_error(e);
				} catch (e) {
					z(e, this.#i && this.#i.parent);
					return;
				}
				typeof t == "object" && t && typeof t.then == "function" ? t.then(n, (e) => z(e, this.#i && this.#i.parent)) : n(t);
			}
		});
	}
};
function la(e, t) {
	var n = t == null ? "" : typeof t == "object" ? `${t}` : t;
	n !== (e[bn] ??= e.nodeValue) && (e[bn] = n, e.nodeValue = `${n}`);
}
function ua(e, t) {
	return fa(e, t);
}
var da = /* @__PURE__ */ new Map();
function fa(e, { target: t, anchor: n, props: r = {}, events: i, context: a, intro: o = !0, transformError: s }) {
	Jr();
	var c = void 0, l = ci(() => {
		var o = n ?? t.appendChild(L());
		sa(o, { pending: () => {} }, (t) => {
			Yn({});
			var n = O;
			if (a && (n.c = a), i && (r.$$events = i), w && $i(t, null), c = e(t, r) || Zn(), w && (K.nodes.end = T, T === null || T.nodeType !== 8 || T.data !== "]")) throw Cn(), Ht;
			Xn();
		}, s);
		var l = /* @__PURE__ */ new Set(), u = (e) => {
			for (var n = 0; n < e.length; n++) {
				var r = e[n];
				if (!l.has(r)) {
					l.add(r);
					var i = ia(r);
					for (let e of [t, document]) {
						var a = da.get(e);
						a === void 0 && (a = /* @__PURE__ */ new Map(), da.set(e, a));
						var o = a.get(r);
						o === void 0 ? (e.addEventListener(r, Yi, { passive: i }), a.set(r, 1)) : a.set(r, o + 1);
					}
				}
			}
		};
		return u(Kt(Wi)), Gi.add(u), () => {
			for (var e of l) for (let n of [t, document]) {
				var r = da.get(n), i = r.get(e);
				--i == 0 ? (n.removeEventListener(e, Yi), r.delete(e), r.size === 0 && da.delete(n)) : r.set(e, i);
			}
			Gi.delete(u), o !== n && o.parentNode?.removeChild(o);
		};
	});
	return pa.set(c, l), c;
}
var pa = /* @__PURE__ */ new WeakMap();
function ma(e, t) {
	let n = pa.get(e);
	return n ? (pa.delete(e), n(t)) : Promise.resolve();
}
// node_modules/.pnpm/svelte@5.57.3/node_modules/svelte/src/internal/client/dom/blocks/branches.js
var ha = class {
	anchor;
	#e = /* @__PURE__ */ new Map();
	#t = /* @__PURE__ */ new Map();
	#n = /* @__PURE__ */ new Map();
	#r = /* @__PURE__ */ new Set();
	#i = !0;
	constructor(e, t = !0) {
		this.anchor = e, this.#i = t;
	}
	#a = (e) => {
		if (this.#e.has(e)) {
			var t = this.#e.get(e), n = this.#t.get(t);
			if (n) bi(n), this.#r.delete(t);
			else {
				var r = this.#n.get(t);
				r && (bi(r.effect), this.#t.set(t, r.effect), this.#n.delete(t), r.fragment.lastChild.remove(), this.anchor.before(r.fragment), n = r.effect);
			}
			for (let [t, n] of this.#e) {
				if (this.#e.delete(t), t === e) break;
				let r = this.#n.get(n);
				r && (H(r.effect), this.#n.delete(n));
			}
			for (let [e, r] of this.#t) {
				if (e === t || this.#r.has(e)) continue;
				let i = () => {
					if (Array.from(this.#e.values()).includes(e)) {
						var t = document.createDocumentFragment();
						Si(r, t), t.append(L()), this.#n.set(e, {
							effect: r,
							fragment: t
						});
					} else H(r);
					this.#r.delete(e), this.#t.delete(e);
				};
				this.#i || !n ? (this.#r.add(e), vi(r, i, !1)) : i();
			}
		}
	};
	#o = (e) => {
		this.#e.delete(e);
		let t = Array.from(this.#e.values());
		for (let [e, n] of this.#n) t.includes(e) || (H(n.effect), this.#n.delete(e));
	};
	ensure(e, t) {
		var n = j, r = ei();
		if (t && !this.#t.has(e) && !this.#n.has(e)) {
			if (r) {
				var i = document.createDocumentFragment(), a = L();
				i.append(a), this.#n.set(e, {
					effect: V(() => t(a)),
					fragment: i
				});
			} else this.#t.set(e, V(() => t(this.anchor)));
		}
		if (this.#e.set(n, e), r) {
			for (let [t, r] of this.#t) t === e ? n.unskip_effect(r) : n.skip_effect(r);
			for (let [t, r] of this.#n) t === e ? n.unskip_effect(r.effect) : n.skip_effect(r.effect);
			n.oncommit(this.#a), n.ondiscard(this.#o);
		} else w && (this.anchor = T), this.#a(n);
	}
};
// node_modules/.pnpm/svelte@5.57.3/node_modules/svelte/src/internal/client/dom/blocks/svelte-component.js
function ga(e, t, n) {
	var r;
	w && (r = T, En());
	var i = new ha(e);
	fi(() => {
		var e = t() ?? null;
		if (w && kn(r) === "[" != (e !== null)) {
			var a = On();
			E(a), i.anchor = a, Tn(!1), i.ensure(e, e && ((t) => n(t, e))), Tn(!0);
		} else i.ensure(e, e && ((t) => n(t, e)));
	}, cn);
}
// node_modules/.pnpm/svelte@5.57.3/node_modules/svelte/src/store/utils.js
function _a(e, t, n) {
	if (e == null) return t(void 0), n && n(void 0), en;
	let r = Hi(() => e.subscribe(t, n));
	return r.unsubscribe ? () => r.unsubscribe() : r;
}
// node_modules/.pnpm/svelte@5.57.3/node_modules/svelte/src/store/shared/index.js
var va = [];
function ya(e, t = en) {
	let n = null, r = /* @__PURE__ */ new Set();
	function i(t) {
		if (jn(e, t) && (e = t, n)) {
			let t = !va.length;
			for (let t of r) t[1](), va.push(t, e);
			if (t) {
				for (let e = 0; e < va.length; e += 2) va[e][0](va[e + 1]);
				va.length = 0;
			}
		}
	}
	function a(t) {
		i(t(e));
	}
	function o(o, s = en) {
		let c = [o, s];
		return r.add(c), r.size === 1 && (n = t(i, a) || en), o(e), () => {
			r.delete(c), r.size === 0 && n && (n(), n = null);
		};
	}
	return {
		set: i,
		update: a,
		subscribe: o
	};
}
function ba(e) {
	let t;
	return _a(e, (e) => t = e)(), t;
}
// node_modules/.pnpm/svelte@5.57.3/node_modules/svelte/src/internal/client/reactivity/props.js
var xa = {
	get(e, t) {
		let n = e.props.length;
		for (; n--;) {
			let r = e.props[n];
			if ($t(r) && (r = r()), typeof r == "object" && r && t in r) return r[t];
		}
	},
	set(e, t, n) {
		let r = e.props.length;
		for (; r--;) {
			let i = e.props[r];
			$t(i) && (i = i());
			let a = Jt(i, t);
			if (a && a.set) return a.set(n), !0;
		}
		return !1;
	},
	getOwnPropertyDescriptor(e, t) {
		let n = e.props.length;
		for (; n--;) {
			let r = e.props[n];
			if ($t(r) && (r = r()), typeof r == "object" && r && t in r) {
				let e = Jt(r, t);
				return e && !e.configurable && (e.configurable = !0), e;
			}
		}
	},
	has(e, t) {
		if (t === mn || t === gn) return !1;
		for (let n of e.props) if ($t(n) && (n = n()), n != null && t in n) return !0;
		return !1;
	},
	ownKeys(e) {
		let t = [];
		for (let n of e.props) if ($t(n) && (n = n()), n) {
			for (let e in n) t.includes(e) || t.push(e);
			for (let e of Object.getOwnPropertySymbols(n)) t.includes(e) || t.push(e);
		}
		return t;
	}
};
function Sa(...e) {
	return new Proxy({ props: e }, xa);
}
// node_modules/.pnpm/svelte@5.57.3/node_modules/svelte/src/store/index-client.js
function Ca(e) {
	let t, n = aa((n) => {
		let r = !1, i = e.subscribe((e) => {
			t = e, r && n();
		});
		return r = !0, i;
	});
	function r() {
		return ai() ? (n(), t) : ba(e);
	}
	return "set" in e ? {
		get current() {
			return r();
		},
		set current(t) {
			e.set(t);
		}
	} : { get current() {
		return r();
	} };
}
// packages/ui-kit/src/schema-form/inputs/FileField.svelte
$(["input"]), $(["change"]), $(["change"]);
// packages/ui-kit/src/overlay/history-overlay.ts
var wa = Symbol("overlay-lifecycle"), Ta = "__CHRONOS_NATIVE__";
function Ea() {
	if (typeof window > "u") return null;
	let e = window[Ta];
	return typeof e == "object" && e && typeof e.callNative == "function" ? e : null;
}
// packages/ui-kit/src/form/TimePicker.svelte
$(["click"]), $(["click", "keydown"]), $(["pointerdown"]), $(["keydown", "click"]), $(["click"]);
// packages/ui-kit/src/plugin-screen/PluginScreenFailure.svelte
var Da = /* @__PURE__ */ ea("<div class=\"flex flex-col items-center gap-3 p-4 text-center\"><p class=\"text-body-medium text-error\" role=\"alert\"> </p> <button type=\"button\" class=\"ui-btn ui-btn-outlined\"> </button></div>");
function Oa(e, t) {
	Yn(t, !0);
	let n = (e, n) => t.controller?.translatePlugin("host-ui", e) ?? n;
	var r = Da(), i = Xr(r), a = Qr(i, !0), o = $r(i, 2), s = Qr(o, !0);
	D(r), di((e, t) => {
		la(a, e), la(s, t);
	}, [() => n("pluginScreen.failed", "Plugin screen failed to load"), () => n("pluginScreen.retry", "Reload")]), Ki("click", o, function(...e) {
		t.retry?.apply(this, e);
	}), na(e, r), Xn();
}
$(["click"]);
// packages/ui-kit/src/plugin-screen/edge-bar-actions.svelte.ts
var [ka, Aa] = Gn();
// packages/ui-kit/src/plugin-screen/PluginScreenShell.svelte
$(["click"]), $(["click"]);
// packages/ui-kit/src/plugin-screen/MountableSvelteHost.svelte
var ja = /* @__PURE__ */ ea("<div class=\"flex h-full min-h-0 w-full flex-1 flex-col overflow-hidden\"><!></div>");
function Ma(e, t) {
	Yn(t, !0), qn(wa, Hi(() => ba(t.propsStore)).overlayParent);
	let n = /* @__PURE__ */ fr(() => t.component), r = /* @__PURE__ */ fr(() => Ca(t.propsStore).current);
	var i = ja();
	sa(Xr(i), {
		onerror: (e) => {
			console.error("[MountableSvelteHost] render failed:", e), t.onFailure?.(e);
		},
		failed: (e, t = en, n = en) => {
			Oa(e, {
				get controller() {
					return Q(r).controller;
				},
				get retry() {
					return n();
				}
			});
		}
	}, (e) => {
		var t = ta();
		ga(Zr(t), () => Q(n), (e, t) => {
			t(e, Sa(() => Q(r)));
		}), na(e, t);
	}), D(i), na(e, i), Xn();
}
// packages/ui-kit/src/plugin-screen/mountable-svelte.ts
function Na(e) {
	return {
		[ue]: !0,
		mount(t, n, r) {
			let i = !1, a = ya({ ...n }), o = ua(Ma, {
				target: t,
				context: /* @__PURE__ */ new Map(),
				props: {
					component: e,
					propsStore: a,
					onFailure: r ? (e) => queueMicrotask(() => {
						i || r.onError(e);
					}) : void 0
				}
			});
			return {
				update(e) {
					a.set({ ...e });
				},
				unmount: () => {
					i = !0, ma(o).catch((e) => console.error("[MountableSvelteHost] unmount failed:", e));
				}
			};
		}
	};
}
// packages/ui-kit/src/i18n/plugin-text.ts
function Pa(e, t, n, r, i) {
	let a = n["zh-cn"]?.[r] ?? n.en?.[r] ?? String(r);
	if (!e) return le(a, i);
	let o = e.translatePlugin(t, r, i);
	return o === r ? le(a, i) : o;
}
// packages/ui-kit/src/plugin-screen/import-tab-props.ts
async function Fa(e, t, n, r) {
	let i = await e.previewWithSlot(t, n);
	return !i && e.state.errorMessage && r.actions.notify(e.state.errorMessage, "error"), i;
}
// packages/ui-kit/src/import-preview/ImportCourseList.svelte
aa((e) => {
	let t = document.createElement("span");
	t.setAttribute("aria-hidden", "true"), t.style.cssText = "position:fixed;visibility:hidden;pointer-events:none;width:1rem;height:1rem;inset:0;", document.body.append(t);
	let n = new ResizeObserver(e);
	n.observe(t);
	let r = new MutationObserver(e);
	return r.observe(document.documentElement, {
		attributes: !0,
		attributeFilter: ["style", "class"]
	}), window.addEventListener("resize", e), () => {
		n.disconnect(), r.disconnect(), t.remove(), window.removeEventListener("resize", e);
	};
}), $([
	"click",
	"pointerdown",
	"pointerup"
]), $(["click"]);
// packages/ui-kit/src/platform/clipboard.ts
async function Ia() {
	let e = Ea();
	if (e) try {
		let t = await e.callNative("clipboard", "readText");
		if (typeof t == "string") return t;
	} catch {}
	if (typeof navigator < "u" && navigator.clipboard?.readText) return navigator.clipboard.readText();
	throw Error("Clipboard read is not supported");
}
// packages/plugins/codec-share/src/ShareLinkImportTab.svelte
var La = /* @__PURE__ */ ea("<div class=\"ui-section-surface ui-section-surface--comfortable\"><div class=\"flex flex-col gap-4\"><div><h2 class=\"text-title-medium text-on-surface\"> </h2> <p class=\"text-body-small text-supporting mt-0.5 text-on-surface-variant\"> </p></div> <div class=\"flex w-full pt-1\"><button type=\"button\" class=\"ui-btn ui-btn-filled ui-btn-block\"> </button></div></div></div>");
function Ra(e, t) {
	Yn(t, !0);
	let n = "codec-share", r = /* @__PURE__ */ F(!1), i = /* @__PURE__ */ fr(() => Pa(t.controller, n, Dt, "import.ui.title")), a = /* @__PURE__ */ fr(() => Pa(t.controller, n, Dt, "import.ui.subtitle")), o = /* @__PURE__ */ fr(() => Pa(t.controller, n, Dt, "import.ui.loading")), s = /* @__PURE__ */ fr(() => Pa(t.controller, n, Dt, "import.ui.clipboard"));
	async function c() {
		I(r, !0);
		try {
			let e = await Ia();
			await Fa(t.transfer, "share-link", { content: e.trim() }, t.context) && t.onContinue();
		} catch (e) {
			let r = e instanceof Error ? e.message : Pa(t.controller, n, Dt, "import.ui.clipboardError");
			t.context.actions.notify(r, "error");
		} finally {
			I(r, !1);
		}
	}
	var l = La(), u = Xr(l), d = Xr(u), f = Xr(d), p = Qr(f, !0), m = Qr($r(f, 2), !0);
	D(d);
	var h = $r(d, 2), g = Xr(h), _ = Qr(g, !0);
	D(h), D(u), D(l), di(() => {
		la(p, Q(i)), la(m, Q(a)), g.disabled = Q(r), la(_, Q(r) ? Q(o) : Q(s));
	}), Ki("click", g, c), na(e, l), Xn();
}
$(["click"]);
// packages/plugins/codec-share/src/index.ts
function za(e = {}) {
	let { shareComponent: t = Na(Ra) } = e;
	return _e({
		id: "codec-share",
		messages: Dt,
		nameKey: "plugin.name",
		descriptionKey: "plugin.description",
		category: "codec",
		order: 30,
		author: "UE-DND",
		homepage: "https://github.com/UE-DND/Chronos",
		async apply(e, n) {
			let r = Et(n), i = {
				"share.error.corrupted": n("share.error.corrupted"),
				"share.error.unsupported": n("share.error.unsupported"),
				"share.error.parseFailed": n("share.error.parseFailed")
			}, a = {
				"share.clipboard.unnamed": n("share.clipboard.unnamed"),
				"share.clipboard.template": n("share.clipboard.template")
			};
			e.registerSlot("import.source.tab", {
				id: "share-link",
				title: () => n("import.tab.title"),
				order: 15,
				importKind: "link",
				component: t,
				inputSchema: r,
				deepLink: { fromLocation(e) {
					let t = zt(e);
					return t ? { content: t } : null;
				} },
				async executeImport(e) {
					let t = e.content;
					if (!t?.trim()) throw new v("no-data", n("import.error.empty"));
					let r = Vt(t);
					if (!r) throw new v("no-data", n("import.error.empty"));
					let a = await Mt(r, i);
					if (!a.ok) throw new v(a.errorMessage === i["share.error.unsupported"] ? "unsupported" : "invalid-data", a.errorMessage);
					return a.value;
				}
			});
			let o = () => e.tryService(ce)?.getImportUrl() ?? null;
			e.registerSlot("export.action", {
				id: "share-link",
				title: () => n("export.action.title"),
				order: 5,
				disposition: "clipboard",
				isPrimary: !0,
				description: () => n("export.action.description"),
				async export(e) {
					let t = o(), r = t === null ? await jt(e) : Pt(e.name, await Nt(e, t), a);
					return {
						filename: t === null ? "share-token.txt" : "share-link.txt",
						mimeType: t === null ? "text/plain" : "application/x-chronos-share-link",
						content: r,
						disposition: "clipboard",
						successMessage: () => n(t === null ? "export.tokenSuccess" : "export.success")
					};
				},
				estimateLength: (e) => Ft(e, o()),
				async checkWarning(e) {
					if (e.courses.length === 0) return null;
					try {
						return await Ft(e, o()) > 2e3 ? n("export.warning.large") : null;
					} catch {
						return null;
					}
				}
			});
		}
	});
}
var Ba = za();
export { Ba as default };
