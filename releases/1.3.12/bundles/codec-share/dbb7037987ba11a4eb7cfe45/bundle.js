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
// packages/core/src/domain/course-merge.ts
function t(e) {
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
var n = (e) => [...e].sort((e, t) => e - t), r = (e, t) => e.length === 0 || t.length === 0 ? [] : n([.../* @__PURE__ */ new Set([...e, ...t])]), i = (e, t) => ({
	...e,
	weeks: t,
	...e.customMetadata ? { customMetadata: { ...e.customMetadata } } : {}
});
function a(e, a) {
	let o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), c = [];
	for (let a of e) {
		let e = t(a), l = s.get(e);
		if (l === void 0) {
			s.set(e, c.length), c.push(i(a, n(a.weeks))), o.set(a.id, a.id);
			continue;
		}
		let u = c[l];
		o.set(a.id, u.id), c[l] = i(u, r(u.weeks, a.weeks));
	}
	return {
		courses: c,
		canonicalIds: o
	};
}
var o = (e, t) => a(e, t).courses, s = "未命名课表";
function c(e) {
	let t = e.trim().slice(0, 50);
	return t.length > 0 ? t : s;
}
// packages/core/src/algorithms/date.ts
function l(e) {
	let t = e.trim();
	if (!/^\d{4}-\d{2}-\d{2}$/.test(t)) throw Error(`Invalid ISO date: ${e}`);
	let n = /* @__PURE__ */ new Date(`${t}T12:00:00.000Z`);
	if (u(n) !== t) throw Error(`Invalid ISO date: ${e}`);
	return n;
}
function u(e) {
	return `${String(e.getUTCFullYear()).padStart(4, "0")}-${String(e.getUTCMonth() + 1).padStart(2, "0")}-${String(e.getUTCDate()).padStart(2, "0")}`;
}
function d(e) {
	let t = new Date(e.getTime()), n = t.getUTCDay(), r = n === 0 ? -6 : 1 - n;
	return t.setUTCDate(t.getUTCDate() + r), t;
}
function f(e, t) {
	let n = new Date(e.getTime());
	return n.setUTCDate(n.getUTCDate() + t), n;
}
function p(e, t) {
	return f(e, t * 7);
}
function m(e, t) {
	return Math.floor((t.getTime() - e.getTime()) / 6048e5);
}
function h(e, t) {
	return e.getTime() < t.getTime();
}
function g(e) {
	return u(d(l(e)));
}
function _(e = /* @__PURE__ */ new Date()) {
	return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
}
// packages/core/src/algorithms/calendar.ts
var v = class {
	normalizeTermStartDate(e, t) {
		let n = g(t);
		if (!e.trim()) return n;
		try {
			return u(d(l(e)));
		} catch {
			let t = this.inferTermStartDateFromTermName(e);
			return t ? u(d(t)) : n;
		}
	}
	inferTermStartDateFromTermName(e) {
		let t = /(20\d{2})\D+(20\d{2})[^\d]*([12])/.exec(e);
		if (!t) return null;
		let n = Number.parseInt(t[1], 10), r = Number.parseInt(t[2], 10);
		return t[3] === "1" ? new Date(Date.UTC(n, 8, 1, 12)) : new Date(Date.UTC(r, 2, 1, 12));
	}
	calculateAcademicWeek(e, t) {
		let n = t ?? ee, r = l(this.normalizeTermStartDate(n.termStartDate, e)), i = l(e);
		if (h(i, r)) return n.startWeek;
		let a = m(r, i);
		return Math.min(n.startWeek + a, n.endWeek);
	}
	resolveWeekStart(e, t, n) {
		return u(p(l(this.normalizeTermStartDate(e.termStartDate, n)), t - e.startWeek));
	}
	resolveCourseDate(e, t, n, r) {
		return u(f(l(this.resolveWeekStart(e, t, r)), n - 1));
	}
}, ee = {
	termStartDate: "",
	startWeek: 1,
	endWeek: 20,
	periodTimes: []
}, te = /^(\d{1,2}):(\d{2})$/;
function ne(e) {
	if (typeof e != "string") return;
	let t = te.exec(e.trim());
	if (!t) return;
	let n = Number(t[1]), r = Number(t[2]);
	if (!(n > 23 || r > 59)) return n * 60 + r;
}
var re = { key: "hostLinks" };
// packages/core/src/i18n/i18n-catalog.ts
function ie(e, t) {
	return t ? e.replace(/\{(\w+)\}/g, (e, n) => {
		let r = t[n];
		return r == null ? `{${n}}` : typeof r == "string" || typeof r == "number" || typeof r == "boolean" ? String(r) : JSON.stringify(r);
	}) : e;
}
// packages/core/src/types/slots.ts
var ae = class extends Error {
	kind;
	constructor(e, t) {
		super(t), this.name = "ImportSlotError", this.kind = e;
	}
}, oe = Symbol.for("chronos.mountable");
// packages/core/src/plugin/define-chronos-plugin.ts
function se(e, t, n = "zh-cn") {
	return e[n]?.[t] ?? e.en?.[t] ?? t;
}
function ce(e) {
	let t;
	return {
		id: e.id,
		name: () => t?.(e.nameKey) ?? se(e.messages, e.nameKey),
		version: e.version ?? "1.3.12",
		description: e.descriptionKey ? () => t?.(e.descriptionKey) ?? se(e.messages, e.descriptionKey) : void 0,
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
var le = class extends Error {
	constructor() {
		super("decompressed payload exceeds limit");
	}
};
async function ue(e, t, n) {
	let r = new ReadableStream({ start(t) {
		t.enqueue(e), t.close();
	} }).pipeThrough(t);
	if (n === void 0) return new Uint8Array(await new Response(r).arrayBuffer());
	let i = r.getReader(), a = [], o = 0;
	for (;;) {
		let { done: e, value: t } = await i.read();
		if (e) break;
		if ((o += t.byteLength) > n) throw await i.cancel().catch(() => {}), new le();
		a.push(t);
	}
	let s = new Uint8Array(o), c = 0;
	for (let e of a) s.set(e, c), c += e.byteLength;
	return s;
}
var de = (e) => ue(e, new CompressionStream("deflate-raw")), fe = (e, t) => ue(e, new DecompressionStream("deflate-raw"), t), pe = 8192;
function me(e) {
	let t = "";
	for (let n = 0; n < e.length; n += pe) t += String.fromCharCode(...e.subarray(n, n + pe));
	return t;
}
function he(e) {
	let t = new Uint8Array(e.length);
	for (let n = 0; n < e.length; n += 1) t[n] = e.charCodeAt(n);
	return t;
}
function ge(e) {
	let t = e.replace(/-/g, "+").replace(/_/g, "/");
	return function(e) {
		return he(atob(e));
	}(t + "=".repeat((4 - t.length % 4) % 4));
}
// packages/codec-kit/src/crc32.ts
var _e = (() => {
	let e = /* @__PURE__ */ new Uint32Array(256);
	for (let t = 0; t < 256; t += 1) {
		let n = t;
		for (let e = 0; e < 8; e += 1) n = n & 1 ? n >>> 1 ^ 0xedb88320 : n >>> 1;
		e[t] = n >>> 0;
	}
	return e;
})();
function et(e) {
	let t = 0xffffffff;
	for (let n of e) t = (_e[(t ^ n) & 255] ^ t >>> 8) >>> 0;
	return (t ^ 0xffffffff) >>> 0;
}
function tt(e) {
	let t = et(e), n = new Uint8Array(e.length + 4);
	return n.set(e), n[e.length] = t & 255, n[e.length + 1] = t >>> 8 & 255, n[e.length + 2] = t >>> 16 & 255, n[e.length + 3] = t >>> 24 & 255, n;
}
function nt(e) {
	if (e.length < 4) return null;
	let t = e.subarray(0, -4), n = e[e.length - 4] | e[e.length - 3] << 8 | e[e.length - 2] << 16 | e[e.length - 1] << 24;
	return et(t) === n >>> 0 ? t : null;
}
// packages/codec-kit/src/varint.ts
var rt = new TextEncoder(), it = new TextDecoder();
function at(e, t) {
	if (e < 0) throw RangeError("varint value must be non-negative");
	let n = e;
	do {
		let e = n & 127;
		(n >>>= 7) > 0 && (e |= 128), t.push(e);
	} while (n > 0);
}
function ot(e, t) {
	for (let n of e) {
		let e = rt.encode(n);
		at(e.length, t);
		for (let n of e) t.push(n);
	}
}
function st(e, t, n) {
	let r = new ct(e);
	r.position = t;
	let i = [];
	for (let t = 0; t < n; t += 1) {
		let t = r.read(), n = r.position, a = e.subarray(n, n + t);
		if (a.length !== t) throw RangeError("truncated string entry");
		i.push(it.decode(a)), r.position = n + t;
	}
	return {
		strings: i,
		nextOffset: r.position
	};
}
var ct = class {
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
			if ((t += 7) > 35) throw RangeError("varint overflow");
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
function lt(e) {
	let t = e.filter((e) => e < 1 || e > 32);
	if (t.length > 0) throw RangeError(`week out of range: ${t.join(", ")}`);
}
function ut(e) {
	lt(e);
	let t = 0;
	for (let n of e) t |= 1 << n - 1;
	return t >>> 0;
}
function dt(e) {
	let t = [];
	for (let n = 1; n <= 32; n += 1) e & 1 << n - 1 && t.push(n);
	return t;
}
// packages/codec-kit/src/interner.ts
var ft = class {
	strings = [];
	index = /* @__PURE__ */ new Map();
	maxEntries;
	constructor(e = {}) {
		this.maxEntries = e.maxEntries ?? 1e400, e.seed !== void 0 && this.intern(e.seed);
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
function pt(e) {
	return o(e).sort((e, t) => e.dayOfWeek === t.dayOfWeek ? e.startPeriod === t.startPeriod ? e.endPeriod - t.endPeriod : e.startPeriod - t.startPeriod : e.dayOfWeek - t.dayOfWeek);
}
// packages/plugins/codec-share/src/share-link/location-codec.ts
var mt = /^(.+?[楼馆])([A-Za-z]?\d[\w]*)$/;
function ht(e, t) {
	let n = e.trim().slice(0, 5);
	for (let e = 0; e < 5; e += 1) {
		let r = n.charCodeAt(e);
		t.push(e < n.length && r > 0 ? r : 32);
	}
}
function gt(e, t) {
	let n = "";
	for (let r = 0; r < 5; r += 1) {
		let i = e[t + r];
		i && i !== 32 && (n += String.fromCharCode(i));
	}
	return n.trim();
}
// packages/plugins/codec-share/src/share-link/week-mask-table.ts
var _t = 128, en = 255;
function tn(e) {
	if (e.length === 0) return [];
	let t = [...e].sort((e, t) => e - t), n = t[0], r = t[t.length - 1];
	if (t.every((e, n) => n === 0 || e === t[n - 1] + 1) && n >= 1 && n <= 127 && r <= 255) return [_t | n, r];
	let i = ut(t);
	return [
		i & 255,
		i >>> 8 & 255,
		i >>> 16 & 255,
		i >>> 24 & 255
	];
}
function nn(e) {
	if (e.length === 2 && (e[0] & _t) !== 0) {
		let t = e[0] & 127, n = e[1];
		return n >= t ? Array.from({ length: n - t + 1 }, (e, n) => t + n) : [];
	}
	return e.length === 4 ? dt((e[0] | e[1] << 8 | e[2] << 16 | e[3] << 24) >>> 0) : [];
}
var rn = class e {
	entries = [];
	indexOf = /* @__PURE__ */ new Map();
	intern(e) {
		let t = tn(e), n = t.join(","), r = this.indexOf.get(n);
		if (r !== void 0) return r;
		if (this.entries.length >= en) throw Error("week mask table overflow");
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
		return t ? nn(t) : [];
	}
}, y = class extends Error {
	constructor(e) {
		super(e), this.name = "ShareBinaryDecodeError";
	}
}, an = [67, 83], on = 1, sn = Date.UTC(2020, 0, 1), cn = 20, ln = 255, un = 255, dn = 32, fn = 14, pn = 15, mn = 1440, hn = 1, gn = 2, _n = 4, er = 8, tr = (e, t) => e.push(t & 255, t >> 8 & 255);
function nr(e) {
	let [t, n, r] = e.split("-").map((e) => Number.parseInt(e, 10));
	if (!t || !n || !r) throw new y("invalid term start date");
	return Math.floor((Date.UTC(t, n - 1, r) - sn) / 864e5);
}
function rr(e) {
	let t = ne(e);
	if (t === void 0) throw new y("invalid period time");
	return t;
}
function ir(e) {
	if (e < 0 || e >= mn) throw new y("invalid period minutes");
	return `${String(Math.floor(e / 60)).padStart(2, "0")}:${String(e % 60).padStart(2, "0")}`;
}
function ar(e, t) {
	t.push(e.length), ot(e, t);
}
function or(e, t, n) {
	let r = e[t];
	if (r === void 0) throw new y(`truncated ${n} table`);
	try {
		return st(e, t + 1, r);
	} catch {
		throw new y(`truncated ${n} entry`);
	}
}
function sr(e, t) {
	if (e.length > dn) throw new y("too many period times");
	t.push(e.length);
	for (let n of e) {
		if (n.index < 1 || n.index > dn) throw new y("invalid period index");
		t.push(n.index), tr(t, rr(n.startTime)), tr(t, rr(n.endTime));
	}
}
function cr(e, t) {
	let n = e[t];
	if (n === void 0) throw new y("truncated period table");
	let r = t + 1, i = [];
	for (let t = 0; t < n; t += 1) {
		if (r + 5 > e.length) throw new y("truncated period entry");
		i.push({
			index: e[r],
			startTime: ir(e[r + 1] | e[r + 2] << 8),
			endTime: ir(e[r + 3] | e[r + 4] << 8)
		}), r += 5;
	}
	return {
		periodTimes: i,
		nextOffset: r
	};
}
function lr(e) {
	let t = -1;
	for (let n of e) {
		if (!n.isSplitLocation || n.buildingIdx === 255) return -1;
		if (t === -1) t = n.buildingIdx;
		else if (t !== n.buildingIdx) return -1;
	}
	return t;
}
var ur = new v();
function dr(t) {
	let n = ur.normalizeTermStartDate(t.academicConfig.termStartDate, _());
	return {
		...t,
		name: c(t.name),
		academicConfig: {
			...t.academicConfig,
			termStartDate: n
		},
		courses: pt(t.courses.map((t) => ({
			...t,
			weeks: [...t.weeks],
			name: t.name.replace(/^【调】/, "").replace(/[★☆〇■◆]$/u, "").trim().replace(e, " "),
			teacher: (t.teacher ?? "").trim(),
			location: (t.location ?? "").trim(),
			remark: t.remark?.trim() ?? ""
		})))
	};
}
function fr(e) {
	let t = dr(e);
	if (t.courses.length === 0) throw new y("timetable has no courses");
	if (t.courses.length > un) throw new y("too many courses");
	let n = new ft({
		maxEntries: ln,
		seed: t.name
	}), r = new rn(), i = new ft({ maxEntries: fn }), a = t.academicConfig.endWeek || cn;
	if (a > 32) throw new y(`week out of range: ${a}`);
	let o = t.courses.some((e) => !!e.remark?.length), s = t.courses[0].weeks, c = t.courses.every((e) => e.weeks.length === s.length && e.weeks.every((e, t) => e === s[t])), l = c ? r.intern(s) : -1, u = t.courses.map((e) => {
		if (!e.name) throw new y("course name is required");
		lt(e.weeks);
		let t = n.intern(e.name), a = i.intern(e.teacher), o = a >= 0 ? a + 1 : pn, s = e.remark ? n.intern(e.remark) : -1, u = function(e) {
			let t = e.trim(), n = t ? mt.exec(t) : null;
			return n?.[1] && n[2] ? {
				kind: "split",
				building: n[1],
				room: n[2].slice(0, 5)
			} : {
				kind: "full",
				value: t
			};
		}(e.location), d = u.kind === "split" ? n.intern(u.building) : u.value ? n.intern(u.value) : 255;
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
	}), d = lr(u), f = (o ? hn : 0) | (a === cn ? 0 : gn) | (c ? _n : 0) | (d >= 0 ? er : 0), p = [
		...an,
		on,
		f
	];
	tr(p, nr(t.academicConfig.termStartDate)), f & gn && p.push(a), p.push(t.courses.length), f & er && p.push(d), sr(t.academicConfig.periodTimes, p), ar(n.strings, p), r.write(p), ar(i.strings, p);
	for (let e of u) p.push(e.nameIdx);
	for (let e of u) p.push(e.dayPeriod);
	for (let e of u) p.push(e.endTeacher);
	if (!(f & er)) for (let e of u) p.push(e.buildingIdx);
	for (let e of u) ht(e.room, p);
	if (!(f & _n)) for (let e of u) p.push(e.weekMaskIdx);
	if (f & hn) for (let e of u) p.push(Math.max(0, e.remarkIdx));
	return Uint8Array.from(p);
}
function pr(e, t = Date.now()) {
	if (e.length < 6) throw new y("payload too short");
	if (e[0] !== an[0] || e[1] !== an[1]) throw new y("invalid magic");
	if (e[2] !== on) throw new y("unsupported version");
	let n = e[3], r = e[4] | e[5] << 8, i = 6, a = (t) => {
		let n = e[i++];
		if (n === void 0) throw new y(t);
		return n;
	}, o = cn;
	if (n & gn && (o = a("truncated header")) > 32) throw new y(`week out of range: ${o}`);
	let s = e[i++];
	if (!s) throw new y("no courses in payload");
	let l = !!(n & er), d = l ? a("truncated header") : -1, f = cr(e, i);
	i = f.nextOffset;
	let p = or(e, i, "string");
	i = p.nextOffset;
	let m = rn.read(e, i);
	i = m.nextOffset;
	let h = or(e, i, "teacher");
	i = h.nextOffset;
	let g = (e) => {
		let t = i;
		return i += e, t;
	}, _ = !!(n & _n), v = !!(n & hn), ee = g(s), te = g(s), ne = g(s), re = l ? -1 : g(s), ie = g(s * 5), ae = _ ? -1 : g(s), oe = v ? g(s) : -1;
	if (e.length < i) throw new y("truncated course columns");
	let se = p.strings, ce = [];
	for (let t = 0; t < s; t += 1) {
		let n = e[te + t], r = n >> 5 & 7, i = (n >> 1 & 15) + 1;
		if (r < 1 || r > 7) throw new y("invalid day of week");
		let a = e[ne + t], o = a >> 4 & 15, s = a & 15, c = se[e[ee + t]];
		if (!c) throw new y("invalid course name index");
		let u = l ? d : e[re + t], f = u === 255 ? "" : se[u] ?? "", p = gt(e, ie + t * 5), g = v ? e[oe + t] : 0;
		ce.push({
			id: `share-course-${t + 1}`,
			name: c,
			teacher: s === pn || s === 0 ? "" : h.strings[s - 1] ?? "",
			location: f ? p ? `${f}${p}` : f : "",
			dayOfWeek: r,
			startPeriod: i,
			endPeriod: Math.max(i, o),
			weeks: m.table.decode(_ ? 0 : e[ae + t]),
			remark: g > 0 ? se[g] ?? "" : ""
		});
	}
	return ce.sort((e, t) => e.dayOfWeek - t.dayOfWeek || e.startPeriod - t.startPeriod || e.name.localeCompare(t.name)), {
		schemaVersion: 1,
		id: "share-import",
		name: c(se[0] ?? ""),
		courses: ce,
		createdAt: t,
		updatedAt: t,
		academicConfig: {
			termStartDate: u(new Date(sn + r * 864e5)),
			startWeek: 1,
			endWeek: o,
			periodTimes: f.periodTimes
		},
		importMetadata: { source: "share-link" },
		viewPrefs: {
			showSaturday: ce.some((e) => e.dayOfWeek === 6),
			showSunday: ce.some((e) => e.dayOfWeek === 7),
			showNonCurrentWeekCourses: !1
		}
	};
}
var b = {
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
}, mr = 65536, hr = 262144, gr = b["zh-cn"];
async function _r(e) {
	return `1.${function(e) {
		return function(e) {
			return btoa(me(e));
		}(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
	}(await de(tt(fr(e))))}`;
}
async function ei(e, t = gr) {
	let n = e.trim();
	if (n.length > mr) return {
		ok: !1,
		errorMessage: t["share.error.corrupted"]
	};
	if (!n.startsWith("1.")) return {
		ok: !1,
		errorMessage: t["share.error.unsupported"]
	};
	try {
		let e = nt(await fe(ge(n.slice(2)), hr));
		if (!e) throw new y("checksum mismatch");
		return {
			ok: !0,
			value: pr(e)
		};
	} catch (e) {
		return e instanceof le ? {
			ok: !1,
			errorMessage: t["share.error.corrupted"]
		} : {
			ok: !1,
			errorMessage: e instanceof y ? e.message === "checksum mismatch" ? t["share.error.corrupted"] : e.message : e instanceof Error ? e.message : t["share.error.parseFailed"]
		};
	}
}
async function ti(e, t) {
	let n = new URL(t);
	return n.hash = await _r(e), n.href;
}
function ni(e, t, n = gr) {
	let r = e.trim() ? c(e) : n["share.clipboard.unnamed"];
	return n["share.clipboard.template"].replace("{name}", r).replace("{link}", t);
}
async function ri(e, t) {
	return (t === null ? await _r(e) : await ti(e, t)).length;
}
var ii = (e) => e.replace(/[^A-Za-z0-9\-_]+$/, "");
function ai(e, t = !0) {
	let n = e.trim().split(/\s/)[0] ?? "", r = ii(t ? function(e) {
		try {
			return decodeURIComponent(e);
		} catch {
			return e;
		}
	}(n) : n);
	return r.startsWith("1.") ? r : null;
}
function oi(e) {
	let t = ai(e.hash.startsWith("#") ? e.hash.slice(1) : e.hash);
	if (t) return t;
	let n = new URLSearchParams(e.search).get("d");
	return n ? ai(n, !1) : null;
}
function si(e) {
	let t = e.trim();
	try {
		return oi(new URL(t));
	} catch {
		let e = t.indexOf("#");
		return e >= 0 ? ai(t.slice(e + 1)) : null;
	}
}
function ci(e) {
	let t = e.trim(), n = ai(t);
	if (n) return n;
	for (let e of t.split(/\r?\n/)) {
		let t = e.trim().match(/https?:\/\/\S+/);
		if (!t) continue;
		let n = si(t[0]);
		if (n) return n;
	}
	return si(t);
}
var x = 2048, S = 4096, li = 8192, ui = 16384, di = 32768, fi = 1 << 25, pi = 65536, mi = 1 << 17, hi = 1 << 19, gi = 1 << 28, _i = 1 << 21, ea = 1 << 22, C = 1 << 23, ta = 1 << 26, na = Symbol("$state"), ra = Symbol("component"), ia = Symbol("legacy props"), aa = Symbol("attributes"), oa = Symbol("class"), sa = Symbol("style"), ca = Symbol("text");
globalThis.document?.contentType;
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/constants.js
var la = {}, ua = Symbol("uninitialized");
function da(e) {
	console.warn("https://svelte.dev/e/hydration_mismatch");
}
function fa(e) {
	console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/hydration.js
var w = !1;
function pa(e) {
	w = e;
}
var ma = !1;
function ha(e) {
	ma = e;
}
var T;
function E(e) {
	if (e === null) throw da(), la;
	return T = e;
}
function ga() {
	return E(/* @__PURE__ */ $(T));
}
function D(e) {
	if (w) {
		if (/* @__PURE__ */ $(T) !== null) throw da(), la;
		T = e;
	}
}
function _a(e = 1) {
	if (w) {
		for (var t = e, n = T; t--;) n = /* @__PURE__ */ $(n);
		T = n;
	}
}
function eo(e = !0) {
	for (var t = 0, n = T;;) {
		if (rh(n) === 8) {
			var r = ch(n) ?? "";
			if (r === "]") {
				if (t === 0) return n;
				--t;
			} else (r === "[" || r === "[!" || r.startsWith("[?") || r[0] === "[" && !isNaN(Number(r.slice(1)))) && (t += 1);
		}
		var i = /* @__PURE__ */ $(n);
		e && sh(n), n = i;
	}
}
function to(e) {
	if (!e || rh(e) !== 8) throw da(), la;
	return ch(e) ?? "";
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/shared/utils.js
var no = Array.prototype.indexOf, ro = Array.prototype.includes, io = Array.from, ao = Object.defineProperty, oo = Object.getOwnPropertyDescriptor, so = Object.isExtensible;
function co(e) {
	return typeof e == "function";
}
var O = () => {};
function lo() {
	var e, t;
	return {
		promise: new Promise((n, r) => {
			e = n, t = r;
		}),
		resolve: e,
		reject: t
	};
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/error-handling.js
function uo(e) {
	var t = G;
	if (t === null) return e;
	if (!(t.f & 32768) && !(t.f & 4)) throw e;
	k(e, t);
}
function k(e, t) {
	if (e === la) throw e;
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
function fo(e) {
	throw Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function po(e) {
	throw Error("https://svelte.dev/e/invalid_bundler_config");
}
function mo(e) {
	throw Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/shared/context.js
function ho(e) {
	let t = e.p;
	for (; t !== null && t.c === null;) t = t.p;
	return t?.c ?? null;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/context.js
var A = null;
function go(e) {
	A = e;
}
function _o(e, t = !1, n) {
	A = {
		p: A,
		i: !1,
		c: null,
		e: null,
		s: e,
		x: null,
		r: G,
		l: null
	};
}
function es(e) {
	var t = A, n = t.e;
	if (n !== null) {
		t.e = null;
		for (var r of n) cu(r);
	}
	return e !== void 0 && (t.x = e), t.i = !0, A = t.p, ts(e);
}
function ts(e = {}) {
	return ao(e, ra, { value: !0 }), e;
}
function ns() {
	return !0;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/task.js
var j = [];
function rs() {
	var e = j;
	j = [], function(e) {
		for (var t = 0; t < e.length; t++) e[t]();
	}(e);
}
function is(e) {
	if (j.length === 0 && !_c) {
		var t = j;
		queueMicrotask(() => {
			t === j && rs();
		});
	}
	j.push(e);
}
function as() {
	for (; j.length > 0;) rs();
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/reactivity/equality.js
function os(e) {
	return e === this.v;
}
function ss(e, t) {
	return e == e ? e !== t || typeof e == "object" && !!e || typeof e == "function" : t == t;
}
function cs(e) {
	return !ss(e, this.v);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/custom-renderer/state.js
var ls = null;
function us(e) {
	for (; e.merged !== null;) e = e.merged;
	return e;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/reactivity/status.js
var ds = ~(x | S);
function M(e, t) {
	e.f = e.f & ds | t;
}
function fs(e) {
	e.f & 512 || e.edges === null ? M(e, 0) : M(e, S);
}
/*#__NO_SIDE_EFFECTS__*/
function ps(e) {
	var t = 2 | x;
	return G !== null && (G.f |= hi), {
		ctx: A,
		deps: null,
		dv: null,
		edges: null,
		effects: null,
		equals: os,
		f: t,
		fn: e,
		reactions: null,
		mv: 0,
		rv: 0,
		v: ua,
		wv: 0,
		parent: G,
		ac: null
	};
}
/*#__NO_SIDE_EFFECTS__*/
function ms(e) {
	let t = /* @__PURE__ */ ps(e);
	return tf(t), t;
}
/*#__NO_SIDE_EFFECTS__*/
function hs(e) {
	let t = /* @__PURE__ */ ps(e);
	return t.equals = cs, t;
}
function gs(e) {
	var t = e.effects;
	if (t !== null) {
		e.effects = null;
		for (var n = 0; n < t.length; n += 1) V(t[n]);
	}
}
function _s(e) {
	var t = G, n = e.parent;
	if (!H && n !== null && e.v !== ua && n.f & 24576) return console.warn("https://svelte.dev/e/derived_inert"), fs(e), e.v;
	ef(n);
	try {
		return gs(e), op(e);
	} finally {
		ef(t);
	}
}
function ec(e) {
	if (rp(e)) {
		var t = L?.records, n = t?.get(e), r = n === void 0 ? null : np(e);
		if (n !== void 0 && _f(n.deps, n.dv, r)) {
			if (Z(r)) return;
			t.delete(e), fp(e, n);
		} else _s(e);
	}
}
function tc(e) {
	return e;
}
function nc(e) {
	if (e.effects !== null) for (let t of e.effects) t.teardown && t.fn !== null && em(t);
}
function rc(e, t) {
	return {
		f: 0,
		v: e,
		reactions: null,
		equals: os,
		rv: 0,
		wv: 0
	};
}
function ic(e) {
	if (U !== null) {
		var t = tu && U === tu ? mi : U.f;
		(t & 131072 || !W && t & 4194322) && ns() && (K === null || !K.has(e)) && function(e) {
			throw Error("https://svelte.dev/e/state_unsafe_mutation");
		}();
	}
}
function ac(e, t) {
	return ic(e), oc(e, t);
}
function oc(e, t) {
	return sc(e, t, tl);
}
function sc(e, t, n = null) {
	var r = e.equals(t) && !(e.f & 8388608), i = I?.get(e);
	if (!r || i !== void 0 && (i.e || !e.equals.call(i, t))) {
		var a = R.ensure();
		(e.f & 67110914) == 2050 && _s(e), a.capture(e, t, r, !1, n), ns() && G !== null && !(G.f & 6240) && function(e) {
			gd !== null && (J ??= []).push(e);
		}(e);
	} else H && pc(e);
	return t;
}
function cc(e) {
	ic(e), function(e) {
		oc(e, e.v + 1);
	}(e);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/reactivity/batch.js
var N = null, lc = null, P = null, uc = null, F = null;
function dc(e) {
	F = e;
}
function fc(e) {
	var t = F = {
		reverted_values: new Map(F?.reverted_values),
		derived_cache: null,
		parent: F
	};
	for (let [n, r] of e ?? []) t.reverted_values.set(n, r);
	return t;
}
function pc(e, t) {
	for (var n = F; n !== null; n = n.parent) {
		var r = n.reverted_values;
		if (t !== void 0) {
			var i = r.get(e);
			if (i === void 0 || i.v === mc(e)) continue;
			r.set(t, {
				v: t.v,
				wv: hf(),
				e: !1,
				assigned: !1
			});
		}
		r.delete(e), n.derived_cache?.clear();
	}
}
var I = null;
function mc(e) {
	return (I?.get(e) ?? e).v;
}
var hc = null, L = null, gc = null, _c = !1, el = null, tl = null, nl = 0, rl = 0;
function il() {
	return ++rl;
}
var al = 1, ol = null, sl = 0, cl = [], ll = [], R = class e {
	id = al++;
	started = !1;
	linked = !0;
	prev = null;
	next = null;
	async_deriveds = null;
	current = /* @__PURE__ */ new Map();
	previous = /* @__PURE__ */ new Map();
	records = null;
	folded = [];
	#e = null;
	#t = null;
	#n = null;
	#r = [];
	#i = null;
	#a = null;
	#o = [];
	#s = null;
	#c = null;
	is_fork = !1;
	merged = null;
	merge_requests = null;
	constructor() {
		lc === null ? N = lc = this : (lc.next = this, this.prev = lc), lc = this;
	}
	#l() {
		return !1;
	}
	#u(e) {
		if (this.#s?.has(e)) return !0;
		if (this.#c?.has(e)) return !1;
		if (e.f & 268435456) return !0;
		for (var t = this.folded.length - 1; t >= 0; t--) {
			var n = this.folded[t];
			if (n.#s?.has(e)) return !0;
			if (n.#c?.has(e)) return !1;
		}
		return !1;
	}
	is_skipped(e) {
		for (var t = e; t !== null; t = t.parent) if (this.#u(t)) return !0;
		return !1;
	}
	is_blocked_by(e, t = null) {
		return !1;
	}
	is_boundary_ready(e) {
		return !0;
	}
	skip_effect(e) {
		(this.#s ??= /* @__PURE__ */ new Set()).add(e), this.#c?.delete(e);
	}
	unskip_effect(e) {
		(this.#s?.delete(e) || !this.#c?.has(e) && e.f & 268435456) && this.revalidate_branch(e), (this.#c ??= /* @__PURE__ */ new Set()).add(e);
	}
	get has_skipped_branches() {
		return this.#s !== null && this.#s.size > 0;
	}
	unskip_new_effect(e) {
		(this.#c ??= /* @__PURE__ */ new Set()).add(e);
	}
	revalidate_branch(e) {
		for (var t = e.first; t !== null; t = t.next) {
			var n = t.f;
			!(n & 24576) && !this.#u(t) && (!(n & 131168) && t.fn !== null && this.schedule(t, S), this.revalidate_branch(t));
		}
	}
	#d(e) {
		var t = [];
		for (let i of this.#o) if (!(i.f & 24576 || !(i.f & 6144))) {
			for (var n = i, r = !1; n.parent !== null;) if ((n = n.parent).f & 96) {
				if (n.wv === e) {
					r = !0;
					break;
				}
				n.wv = e;
			}
			r || t.push(n);
		}
		return this.#o = [], t;
	}
	#f() {
		for (var e = this; e !== null;) e = e.#p();
	}
	#p() {
		if (P = uc = this, this.#n !== null && this.#r.length > 0) {
			for (let e of this.#r) {
				var t = this.#n.get(e) ?? 0;
				t <= 1 ? this.#n.delete(e) : this.#n.set(e, t - 1);
			}
			this.#r.length = 0;
		}
		if (F?.derived_cache?.clear(), this.started = !0, ol = this.id, this.#a !== null) {
			for (let [e, t] of this.#a) this.#x(e, t);
			this.#a.clear();
		}
		this.activate();
		var n = el = [], r = [], i = tl = [];
		for (sl + 1; this.#o.length > 0;) {
			nl++ > 1e3 && (this.#C(), dl());
			var a = ++sl, o = this.#d(a);
			cl.push(o), ll.push(a);
			try {
				for (let e = 0; e < o.length; e++) {
					var s = o[e];
					s.f & 16384 || this.#m(s, n, r, a);
				}
			} catch (e) {
				let t = this.#l();
				if (t) this.#y(r), this.#y(n), this.#y(this.#o), this.#y(i);
				else {
					for (let e of this.#o) M(e, 0);
					for (let e of i) M(e, 0);
				}
				this.#o = [];
				for (let e of o) au(e, 0);
				throw t || this.discard(), e;
			} finally {
				cl.pop(), ll.pop();
			}
			if (this.#o.length > 0) {
				for (let e of r) this.#o.push(e);
				for (let e of n) this.#o.push(e);
				r.length = 0, n.length = 0;
			}
		}
		if (P = null, i.length > 0) {
			var c = e.ensure();
			for (let e of i) e.f & 6144 && c.schedule(e, S);
		}
		if (tl = el = null, this.merge_requests !== null && this.merge_requests.size > 0) {
			let e = Array.from(this.merge_requests, us).filter((e) => e !== this && e.linked && !e.is_fork).sort((e, t) => e.id - t.id);
			if (this.merge_requests.clear(), e.length > 0) {
				this.#y(r), this.#y(n);
				for (var l = this, u = e.length; u--;) {
					var d = e[u];
					d !== l && (d.#_(l), l = d);
				}
				return l;
			}
		}
		let f = this.#h();
		if (f) return this.#y(r), this.#y(n), f.#_(this), f;
		this.#S(!0), this.#b(this.#e);
		var p = fl, m = pl;
		try {
			fl = !0, hl(n, hl(r));
		} finally {
			fl = p, pl = m;
		}
		this.#i?.resolve();
		var h = P;
		if (this.#n?.size || this.#o.length !== 0 && h === null || this.#C(), h !== null && F !== null) for (let [e, t] of F.reverted_values) h.previous.get(e)?.wv !== t.wv && F.reverted_values.delete(e);
		return h;
	}
	#m(e, t, n, r) {
		e.wv = r - 1;
		for (var i = e.first; i !== null;) {
			var a = i.f, o = !!(a & 96);
			if (!(o && i.wv < r || a & 139264 || this.#u(i)) && i.fn !== null) {
				o ? a & 64 && (i.wv = r - 1) : a & 4 ? t.push(i) : a & 1048576 ? n.push(i) : rp(i) && em(i);
				var s = i.first;
				if (s !== null) {
					i = s;
					continue;
				}
			}
			for (; i !== null;) {
				var c = i.next;
				if (c !== null) {
					i = c;
					break;
				}
				i = i.parent;
			}
		}
	}
	#h() {
		for (var e = this.prev; e !== null; e = e.prev) if (!e.is_fork && this.#g(e)) return e;
		return null;
	}
	#g(e) {
		for (let t of this.current.keys()) if (e.current.has(t)) return !0;
		return !1;
	}
	#_(e) {
		if (e.merge_requests !== null) {
			for (let t of e.merge_requests) (this.merge_requests ??= /* @__PURE__ */ new Set()).add(t);
			e.merge_requests.clear();
		}
		for (let [t, n] of e.current) {
			if (!this.previous.has(t)) {
				let n = e.previous.get(t);
				n && this.previous.set(t, n);
			}
			this.current.set(t, n);
		}
		for (let [t, n] of e.records ?? []) t.f & 16 || (this.records?.get(t), (this.records ??= /* @__PURE__ */ new Map()).set(t, n), e.records?.delete(t));
		if (e.#r.length > 0) {
			for (let t of e.#r) this.#r.push(t);
			e.#r.length = 0;
		}
		if (e.#a !== null) {
			for (let [t, n] of e.#a) this.#v(t, n);
			e.#a.clear();
		}
		let t = () => e.discard();
		this.oncommit(t), this.ondiscard(t), e.merged = this, e.#C();
	}
	#v(e, t) {
		(t === 2048 || this.#a?.get(e) !== 2048) && (this.#a ??= /* @__PURE__ */ new Map()).set(e, t);
	}
	#y(e) {
		for (var t = 0; t < e.length; t += 1) {
			var n = e[t], r = n.f & (x | S);
			r !== 0 && (this.#v(n, n.dv === null ? S : r), M(n, 0));
		}
	}
	capture(e, t, n, r = !1, i = null) {
		var a = this.previous.get(e), o = gl(this, e);
		a === void 0 && ((a = o?.previous.get(e)) !== void 0 || e.v === ua && e.f & 4194306 || (a = {
			v: e.v,
			wv: e.wv,
			e: (e.f & C) !== 0,
			assigned: (e.f & ta) !== 0
		}), a !== void 0 && this.previous.set(e, a)), H ? pc(e) : a !== void 0 && (F?.reverted_values.set(e, a), F?.derived_cache?.clear());
		var s = {
			v: t,
			wv: n ? e.wv : hf(),
			e: r,
			assigned: !!(e.f & 2),
			async: (e.f & ea) !== 0
		};
		this.current.set(e, s), fl && (pl ??= /* @__PURE__ */ new Set()).add(e), I?.set(e, s), n && pf(), hc?.delete(e), !this.is_fork && o !== null && o.previous.set(e, s), !this.is_fork && !n && o === null && _l(e, s), n || (rl++, this.mark(e, x, i));
	}
	deactivate() {
		P = uc = L = null;
	}
	flush() {
		var e = fc(this.previous);
		try {
			this.#f();
		} finally {
			nl = 0, tl = el = gc = null, F = e.parent, this.deactivate();
		}
	}
	discard() {
		this.#b(this.#t), this.#C(), this.#i?.resolve();
	}
	commit_writes() {}
	increment(e) {}
	decrement(e) {}
	oncommit(e) {
		(this.#e ??= /* @__PURE__ */ new Map()).set(e, B?.size ? B : null);
	}
	ondiscard(e) {
		(this.#t ??= /* @__PURE__ */ new Map()).set(e, B?.size ? B : null);
	}
	#b(e) {
		e !== null && e.size !== 0 && (am(() => {
			for (let [n, r] of e) if (r === null) n(this);
			else {
				var t = fc();
				for (let [e, n] of r) t.reverted_values.has(e) && t.reverted_values.set(e, n);
				try {
					n(this);
				} finally {
					F = t.parent;
				}
			}
		}), e.clear());
	}
	settled() {
		return (this.#i ??= lo()).promise;
	}
	static ensure() {
		if (P === null) {
			let t = P = new e();
			uc === null && !_c && is(() => {
				t.started || t.flush();
			});
		}
		return P;
	}
	activate() {
		P = this, L = this, ol !== this.id && (ol = null);
	}
	with_view(e) {
		return L === this ? e() : iu(() => (this.activate(), e()));
	}
	get_record(e) {
		return this.records?.get(e);
	}
	mark(e, t, n = null) {
		var r = e.reactions;
		if (r !== null) for (var i = ns(), a = r.length, o = 0; o < a; o++) {
			var s = r[o], c = s.f;
			if (i || s !== G) {
				var l = (c & x) === 0;
				if (lu && c & 131072) {
					if (!this.is_fork) {
						l && M(s, t);
						var u = s;
						eu.size === 0 && is(nu), eu.set(u, this);
					}
				} else if (c & 2) {
					l && M(s, t);
					var d = s;
					hc?.delete(d), d.mv !== rl && (d.mv = rl, this.mark(d, S, n));
				} else if (l) {
					var f = s;
					c & 16 && z !== null && (M(f, t), z.add(f)), n === null ? this.schedule(f, t) : (M(f, t), n.push(f));
				}
			}
		}
	}
	schedule(e, t) {
		gc = e, uc === this || !this.started && !this.is_fork && e === U || !this.started && !this.is_fork && this.prev === null && this.next === null && L === null ? this.#x(e, t) : (e.f & 2097152 || (t = S), this.#v(e, t));
	}
	#x(e, t) {
		e.f & 2048 || M(e, t), this.#o.push(e);
	}
	#S(e = !1) {
		var t = this.records;
		if (t !== null) {
			this.records = null;
			for (let [n, r] of t) n.f & 16386 || (e && fp(n, r), mp(n));
		}
	}
	#C() {
		if (this.linked) {
			var e = this.prev, t = this.next;
			e === null ? N = t : e.next = t, t === null ? lc = e : t.prev = e, this.linked = !1, this.#S();
		}
	}
};
function ul(e) {
	var t = _c, n = L === P ? null : L;
	_c = !0;
	try {
		var r;
		for (e && (ul(), r = e());;) {
			if (as(), P === null) return r;
			P.flush();
		}
	} finally {
		_c = t, L = n;
	}
}
function dl() {
	try {
		fo();
	} catch (e) {
		k(e, gc);
	}
}
var fl = !1, pl = null, z = null, B = null;
function ml(e) {
	if ((e.f & 32772) != 4) return !1;
	for (var t = e.b; t !== null; t = t.parent) if (t.is_pending) return t.defer_effect(e), !0;
	return !1;
}
function hl(e, t = null) {
	var n = e.length;
	if (n === 0) return t;
	for (var r = 0; r < n;) {
		var i = e[r++];
		if (!(i.f & 24576) && !P?.is_skipped(i) && !ml(i) && rp(i)) {
			z = /* @__PURE__ */ new Set();
			var a = rf;
			if (em(i), i.edges === null && i.first === null && i.nodes === null && i.teardown === null && i.ac === null && nd(i), z?.size > 0) {
				var o = F;
				t !== null && fc(t);
				var s = B;
				B = new Map(t);
				try {
					for (let e of z) {
						if (e.f & 24576 || P?.is_skipped(e)) continue;
						let t = [e], n = e.parent;
						for (; n !== null;) z.has(n) && (z.delete(n), t.push(n)), n = n.parent;
						for (let e = t.length - 1; e >= 0; e--) {
							let n = t[e];
							n.f & 24576 || P?.is_skipped(n) || em(n);
						}
					}
				} finally {
					B = s, z?.clear(), F = o;
				}
			}
			if (rf !== a && P !== null && pl !== null) for (let e of pl) {
				var c = P.current.get(e);
				c !== void 0 && c.wv > a && (t ??= /* @__PURE__ */ new Map()).set(e, c);
			}
		}
		pl?.clear();
	}
	return z = null, t;
}
function gl(e, t) {
	for (var n = e.next; n !== null && (n.is_fork || !n.current.has(t));) n = n.next;
	return n;
}
function _l(e, t) {
	pf(), e.v = t.v, e.wv = t.wv, e.f = t.e ? e.f | C : e.f & ~C, e.f & 2 && (e.f |= ta, fs(e));
}
var eu = /* @__PURE__ */ new Map(), tu = null;
function nu() {
	(function(e) {
		return ul(e);
	})(() => {
		let e = eu;
		eu = /* @__PURE__ */ new Map();
		for (let [t, n] of e) {
			let e = ru.get(t);
			t.f & 16384 || !(t.f & 10240) && (t.f & 4096 || M(t, S), rp(t) === !1) || cc(e);
		}
	});
}
var ru = /* @__PURE__ */ new WeakMap();
function iu(e) {
	var t = L;
	L = null;
	try {
		return e();
	} finally {
		L = t;
	}
}
function au(e, t) {
	if (!(t !== 0 && e.f & 32 && e.wv < t)) {
		M(e, 0);
		for (var n = e.first; n !== null;) au(n, t), n = n.next;
	}
}
function ou(e, t) {
	var n = G;
	n !== null && n.f & 8192 && (e |= li);
	var r = {
		ctx: A,
		deps: null,
		dv: null,
		edges: null,
		nodes: null,
		f: e | x | 512,
		first: null,
		fn: t,
		last: null,
		next: null,
		parent: n,
		b: n && n.b,
		prev: null,
		teardown: null,
		wv: 0,
		ac: null,
		r: ls
	}, i = r;
	if (e & 4) el === null ? R.ensure().schedule(r, x) : el.push(r);
	else if (t !== null) {
		try {
			em(r);
		} catch (e) {
			throw V(r), e;
		}
		i.edges === null && i.teardown === null && i.nodes === null && i.first === i.last && !(i.f & 524288) && (i = i.first, e & 16 && e & 65536 && i !== null && (i.f |= pi));
	}
	if (i !== null && (i.parent = n, n !== null && function(e, t) {
		var n = t.last;
		n === null ? t.last = t.first = e : (n.next = e, e.prev = n, t.last = e);
	}(i, n), U !== null && U.f & 2 && !(e & 64))) {
		var a = U;
		(a.effects ??= []).push(i);
	}
	return r;
}
function su() {
	return U !== null && !W;
}
function cu(e) {
	return ou(4, e);
}
var lu = !1;
function uu(e) {
	R.ensure();
	let t = ou(64 | hi, e);
	return (e = {}) => new Promise((n) => {
		e.outro ? rd(t, () => {
			V(t), n(void 0);
		}) : (V(t), n(void 0));
	});
}
function du(e, t = 0) {
	return ou(t, e);
}
function fu(e, t = [], n = [], r = []) {
	(function(e, t, n, r) {
		r(t.map(ns() ? ps : hs));
	})(r, t, n, (t) => {
		ou(0, () => {
			e(...t.map(Q));
		});
	});
}
function pu(e, t = 0) {
	return ou(16 | t, e);
}
function mu(e) {
	return ou(32 | hi, e);
}
function hu(e) {
	var t = e.teardown;
	if (t !== null) {
		e.teardown = null;
		let n = H, r = pd, i = F, a = U;
		md(!0), _d(null);
		try {
			t.call(null);
		} catch (t) {
			k(t, e.parent);
		} finally {
			md(n, r), dc(i), _d(a);
		}
	}
}
function gu(e, t = !1, n = null) {
	var r = n === null ? e.first : n.next;
	for (n === null && (e.first = e.last = null); r !== null;) {
		var i = r.next;
		r.f & 64 ? (n !== null && nd(r), ed(r)) : V(r, t), r = i;
	}
}
function _u(e) {
	for (var t = e.first; t !== null;) {
		var n = t.next;
		t.f & 64 ? (nd(t), ed(t)) : t.f & 32 || V(t), t = n;
	}
}
function ed(e) {
	e.parent = e.prev = e.next = null, function(e) {
		for (let t = ll.length - 1; t >= 0; t--) e.wv >= ll[t] && cl[t].push(e);
	}(e);
}
function V(e, t = !0) {
	var n = !1;
	try {
		t && e.nodes !== null && e.nodes.end !== null && (td(e.nodes.start, e.nodes.end), n = !0), e.f |= fi, gu(e, t && !n), _p(e);
		var r = e.nodes && e.nodes.t;
		if (r !== null) for (let e of r) e.stop();
		hu(e);
	} finally {}
	e.f ^= fi, e.f |= ui;
	var i = e.parent;
	i !== null && i.first !== null && nd(e), e.next = e.prev = e.teardown = e.ctx = e.deps = e.dv = e.edges = e.fn = e.nodes = e.ac = e.b = e.r = null;
}
function td(e, t) {
	for (; e !== null;) {
		var n = e === t ? null : /* @__PURE__ */ $(e);
		sh(e), e = n;
	}
}
function nd(e) {
	var t = e.parent, n = e.prev, r = e.next;
	n !== null && (n.next = r), r !== null && (r.prev = n), t !== null && (t.first === e && (t.first = r), t.last === e && (t.last = n)), e.prev = e.next = null;
}
function rd(e, t, n = !0) {
	var r = [];
	e.f |= 256, id(e, r, !0);
	var i = () => {
		n && V(e), t && t();
	}, a = r.length;
	if (a > 0) {
		var o = F, s = () => {
			if (!--a) {
				var e = F;
				try {
					o && (o.derived_cache?.clear(), dc(o)), i();
				} finally {
					o && dc(e);
				}
			}
		};
		for (var c of r) c.out(s);
	} else i();
}
function id(e, t, n) {
	if (!(e.f & 8192)) {
		e.f ^= li;
		var r = e.nodes && e.nodes.t;
		if (r !== null) for (let e of r) (e.is_global || n) && t.push(e);
		for (var i = e.first; i !== null;) {
			var a = i.next;
			if (!(i.f & 268435520)) {
				var o = !!(i.f & 65536) || !!(i.f & 32) && !!(e.f & 16);
				id(i, t, o ? n : !1);
			}
			i = a;
		}
	}
}
function ad(e) {
	if (e.f & 8448) {
		var t = (e.f & gi) === 0;
		t && (e.f &= -257), od(e, !0, t);
	}
}
function od(e, t, n) {
	e.f &= ~li, e.f & 6144 && R.ensure().schedule(e, S);
	for (var r = e.first; r !== null;) {
		var i = r.next, a = !!(r.f & 65536) || !!(r.f & 32);
		r.f & 268435776 || od(r, a ? t : !1, n), r = i;
	}
	var o = e.nodes && e.nodes.t;
	if (n && o !== null) for (let e of o) (e.is_global || t) && e.in();
}
function sd(e, t) {
	if (e.nodes) try {
		for (var n = e.nodes.start, r = e.nodes.end; n !== null;) {
			var i = n === r ? null : /* @__PURE__ */ $(n);
			ah(t, n), n = i;
		}
	} finally {}
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/legacy.js
var cd = null, ld = /* @__PURE__ */ new Set(), ud = /* @__PURE__ */ new Set(), dd = null;
function fd(e) {
	for (var t = 0; t < e.length; t++) ld.add(e[t]);
	for (var n of ud) n(e);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/runtime.js
var H = !1, pd = 0;
function md(e, t = rf) {
	H = e, pd = t;
}
var hd = {
	v: void 0,
	wv: 0,
	e: !1,
	assigned: !1
}, U = null, gd = null, W = !1;
function _d(e) {
	U = e;
}
var G = null;
function ef(e) {
	G = e;
}
var K = null;
function tf(e) {
	U !== null && (U.f & 2097152 || U.f & 2) && (K ??= /* @__PURE__ */ new Set()).add(e);
}
var q = null, nf = null, J = null, rf = 1, af = [], Y = 1, of = 1;
function sf() {
	return of - Y - (q === null ? 0 : q.length);
}
var cf = 0, lf = 0, X = 0, uf = null, df = 0, ff = 0;
function pf() {
	(X !== 0 || I !== null) && (uf?.clear(), ff++, df = il());
}
function mf() {
	X = 0, uf = null;
}
function hf(e = !1) {
	return e || pf(), ++rf;
}
function gf(e) {
	return I === null ? (e.f & 2 && ec(e), e.wv) : e.f & 2 ? tc(e).wv : (I.get(e) ?? e).wv;
}
function _f(e, t, n = null) {
	if (e !== null) {
		X !== 0 && I !== null && (X += t.length) > 1e5 && (uf ??= /* @__PURE__ */ new Map());
		for (var r = 0; r < t.length; r++) {
			var i = gf(e[r]);
			if (Z(n)) return !0;
			if (i !== t[r]) return !1;
		}
	}
	return !0;
}
function ep(e, t, n = null, r = null) {
	if (e !== null) for (var i = 0; i < e.length; i++) {
		if (Z(n)) return !1;
		var a = e[i];
		if (a.f & 2) {
			var o = a;
			if (I === null ? ec(a) : o = tc(a), Z(n)) return !1;
			if (o.wv > t) {
				if (o === a ? a.f & 67108864 : !("dv" in o)) return !0;
				if (r === null) r = /* @__PURE__ */ new Set();
				else if (r.has(o)) continue;
				if (ep(o.deps, t, n, r)) return !0;
				r.add(o);
			}
		} else if (gf(a) > t) return !0;
	}
	return !1;
}
function tp(e) {
	return !!(e.f & 4194320) && L?.get_record(e) || e;
}
function np(e) {
	var t = e.f & 2 ? e.parent : e;
	return Z(t) ? null : t;
}
function Z(e) {
	return e !== null && !!(e.f & 16384);
}
function rp(e) {
	var t = e.f;
	if (!(t & 6144)) return !1;
	if ((t & 67110912) == 2048) return !0;
	var n = np(e);
	if (t & 67108864) {
		if (ep(e.deps, e.wv, n)) return !0;
	} else {
		var r = tp(e), i = r.deps, a = r.dv;
		if (a === null) return !0;
		if (X !== 0 && (t & 514) == 2 && I === null) {
			var o = e, s = df;
			if (o.mv === s) return !1;
			if (!_f(i, a, n)) return !0;
			s === df && !Z(n) && (o.mv = s);
		} else if (!_f(i, a, n)) return !0;
	}
	return Z(n) || t & 512 && M(e, 0), !1;
}
function ip(e, t, n, r = x) {
	var i = e.reactions;
	if (i !== null && !(K !== null && K.has(e))) for (var a = 0; a < i.length; a++) {
		var o = i[a];
		if (o.f & 2) {
			var s = o;
			if (s.mv === n) continue;
			s.mv = n, ip(s, t, n, S);
		} else t === o && R.ensure().schedule(t, r);
	}
}
var ap = null;
function op(e) {
	var t = q, n = Y, r = nf, i = J, a = U, o = gd, s = K, c = A, l = W, u = lf, d = e.f, f = e.deps;
	Y = of, J = nf = q = null, U = d & 96 ? null : e, K = null, gd = e, go(e.ctx), W = !1, lf = ++cf;
	var p = ap;
	ap = null;
	try {
		e.f |= _i;
		var m = (0, e.fn)();
		if (e.f |= di, cp(e, d, m, !1), J !== null && ns() && !W && of > Y && !(e.f & 6146)) for (var h = il(), g = 0; g < J.length; g++) ip(J[g], e, h);
		return J !== null && a !== null && a === o && a !== e && (i === null ? i = J : i.push(...J)), m;
	} catch (t) {
		var _ = t;
		try {
			_ = uo(t);
		} finally {
			cp(e, d, _, _ === t);
		}
		return _;
	} finally {
		ap?.signal, q !== null && sp(q, q.length), f !== null && sp(f, sf()), e.f ^= _i, of = Y, Y = n, q = t, nf = r, J = i, U = a, gd = o, K = s, go(c), W = l, lf = u, ap = p;
	}
}
function sp(e, t) {
	if (Y === 1) for (let n = 0; n < t; n++) e[n].rv = 0;
	else for (let n = t - 1; n >= 0; n--) e[n].rv = af.pop();
}
function cp(e, t, n, r) {
	var i = e.deps, a = of - Y, o = e.dv;
	if (!(e.f & 16384)) {
		if (t & 2 && H) nm(i, a, t, n, r);
		else if (t & 2 && I === null && N !== null && N.next !== null && dp(e, t), q === null && I === null && o !== null && a === i?.length && e.edges === i && !(t & 4194320)) {
			for (var s = 0; s < a; s++) o[s] = i[s].wv;
			o.length !== a && (o.length = a), t & 2 && lp(e, n, r);
		} else up(e, t, a, n, r);
	}
}
function lp(e, t, n) {
	var r = e.f & ~ta;
	(n || r & 8388608 || !e.equals(t)) && (e.v = t, e.wv = hf(!0), r = n ? r | C : r & ~C), e.f = r, fs(e);
}
function up(e, t, n, r, i) {
	var a = !(t & 4194304) && (t & 32784) != 32784 ? !1 : L !== null && L === P, o = e.deps, s = o, c = sf();
	(q !== null || c !== o?.length) && (s = c === 0 ? q : o.slice(0, c).concat(q ?? []));
	var l = (!a && I === null ? e.dv : nf) ?? [];
	if (I === null) for (var u = 0; u < n; u++) l[u] = s[u].wv;
	else for (u = 0; u < n; u++) {
		var d = s[u];
		d.f & 2 ? l[u] ??= -1 : l[u] = (I.get(d) ?? d).wv;
	}
	if (I !== null && t & 2) {
		var f = e, p = I.get(f);
		for (a = p !== void 0 && p.wv !== f.wv, u = 0; !a && u < n; u++) d = s[u], a = l[u] !== d.wv || !!(d.f & 6144);
		a || dp(f, t);
	}
	l.length !== n && (l.length = n);
	var m = a || pp(e), h = su() && !!(e.f & 512), g = e.edges;
	if (a && g !== null) {
		if (q !== null) {
			e.edges = g = g.slice();
			for (d of q) ro.call(g, d) || (g.push(d), h && (d.reactions ??= []).push(e));
		}
	} else if (!m && g === o) {
		if (g !== null) for (u = c; u < g.length; u++) gp(e, g[u]);
		if (h && q !== null) for (d of q) (d.reactions ??= []).push(e);
		e.edges = s;
	} else {
		var _ = new Set(s);
		if (m) for (var v = N; v !== null; v = v.next) for (d of v.records?.get(e)?.deps ?? []) _.add(d);
		var ee = m ? Array.from(_) : s;
		for (d of g ?? []) _.delete(d) || gp(e, d);
		if (h) for (d of _) (d.reactions ??= []).push(e);
		e.edges = ee;
	}
	if (a) {
		var te = L;
		(te.records ??= /* @__PURE__ */ new Map()).set(e, t & 2 ? {
			deps: s,
			dv: l,
			v: r,
			e: i,
			wv: function(e, t, n, r) {
				return e.wv;
			}(e, te, r, i),
			ac: ap
		} : {
			deps: s,
			dv: l,
			ac: ap
		});
	} else e.deps = s, e.dv = l, t & 2 && (lp(e, r, i), L?.records?.delete(e));
}
function dp(e, t) {
	var n = e.dv;
	if (!(n === null || n.length === 0 || t & 67108864)) for (var r, i = N; i !== null; i = i.next) i !== L && !i.records?.has(e) && (r ??= {
		deps: e.deps,
		dv: n.slice(),
		v: e.v,
		wv: e.wv,
		e: (t & C) !== 0
	}, (i.records ??= /* @__PURE__ */ new Map()).set(e, r));
}
function fp(e, t) {
	if (e.deps = t.deps, e.dv = e.f & 2 ? t.dv.slice() : t.dv, e.f & 2) {
		var n = e;
		n.v = t.v, n.wv = t.wv, n.f = (t.e ? n.f | C : n.f & ~C) & ~ta, fs(n);
	}
	e.ac = t.ac ?? null, t.ac = null;
}
function pp(e) {
	for (var t = N; t !== null; t = t.next) if (t.records?.has(e)) return !0;
	return !1;
}
function mp(e) {
	var t = e.edges, n = e.deps;
	if (!(t === n || pp(e))) {
		for (var r of t) n !== null && ro.call(n, r) || gp(e, r);
		e.edges = n;
	}
}
function hp(e, t) {
	var n = e.reactions ??= [];
	ro.call(n, t) || n.push(t);
}
function gp(e, t) {
	let n = t.reactions;
	if (n !== null) {
		var r = no.call(n, e);
		if (r !== -1) {
			var i = n.length - 1;
			i === 0 ? n = t.reactions = null : (n[r] = n[i], n.pop());
		}
	}
	if (n === null && t.f & 2 && (q === null || !ro.call(q, t))) {
		var a = t;
		a.f & 512 && (a.f ^= 512, hc?.delete(a)), a.v !== ua && fs(a), function(e) {
			if (e.effects !== null) for (let t of e.effects) (t.teardown || t.f & 0x8000000) && (t.teardown?.(), t.fn !== null && (t.teardown = O), _p(t), gu(t));
		}(a), _p(a);
	}
}
function _p(e) {
	var t = e.edges;
	if (t !== null) for (var n = 0; n < t.length; n++) gp(e, t[n]);
}
function em(e) {
	var t = e.f;
	if (!(t & 16384)) {
		M(e, 0);
		var n = G;
		G = e;
		try {
			if (t & 16777232 ? _u(e) : gu(e), hu(e), e.f & 16384) return;
			var r = op(e);
			e.teardown = typeof r == "function" ? r : null, t & 96 || (e.wv = rf);
		} finally {
			G = n;
		}
	}
}
function Q(e) {
	var t = e.f, n = !!(t & 2), r = !1;
	cd?.add(e);
	var i = null, a = !1;
	if (U !== null && !W && !(G !== null && G.f & 16384) && (K === null || !K.has(e))) {
		r = n && !(e.f & 512) && !!(U.f & 512);
		var o = U.deps;
		if (U.f & 2097152) e.rv < Y && (Y !== 1 && af.push(e.rv), e.rv = of++, q === null ? (o === null || o[e.rv - Y] !== e) && (q = [e]) : q.push(e)), a = !0;
		else {
			i = U;
			var s = U.edges;
			s !== null && ro.call(s, e) || (U.edges = s === null ? [e] : [...s, e]), hp(e, U);
		}
	}
	if (H) {
		var c = rm(e);
		if (c !== void 0) {
			if (c.e) throw c.v;
			return c.v;
		}
	}
	var l;
	if (n) {
		var u = e, d = !(t & 32768) && u.edges === null;
		if (r && (u.f |= 512), !(t & 512) && !d) {
			var f = X === 0;
			f && (X = 1, df = il());
			try {
				I === null ? ec(u) : l = tc(u);
			} finally {
				f && mf(), r && (nc(u), tm(u));
			}
		} else I === null ? ec(u) : l = tc(u);
		if (l !== void 0 && a) {
			var p = e.rv - Y, m = nf ??= Array(p + 1), h = m[p];
			h === void 0 ? m[p] = l.wv : h !== l.wv && (m[p] = -1);
		}
	} else I !== null && (l = I.get(e));
	if (i !== null && function(e, t, n) {
		var r = tp(e), i = r.deps;
		r.dv === null || i !== null && ro.call(i, t) || (r.deps = i === null ? [t] : [...i, t], r.dv.push(n));
	}(i, e, l === void 0 ? e.wv : l.wv), l !== void 0 && l !== e) {
		if (l.e) throw l.v;
		return l.v;
	}
	if (e.f & 8388608) throw e.v;
	return e.v;
}
function tm(e) {
	if (e.f |= 512, e.edges !== null) for (let t of e.edges) hp(t, e), t.f & 2 && !(t.f & 512) && (nc(t), tm(t));
}
function nm(e, t, n, r, i) {
	for (var a = 0, o = sf(), s = 0; s < t; s++) {
		var c = s < o ? e[s] : q[s - o];
		a = Math.max(a, im(c));
	}
	hd = {
		v: r,
		wv: a,
		e: i,
		assigned: (n & ta) !== 0
	};
}
function rm(e) {
	var t = e.wv > pd ? void 0 : F?.reverted_values.get(e);
	if (!(e.f & 2)) return t;
	var n = e, r = (F ?? fc()).derived_cache ??= /* @__PURE__ */ new Map(), i = r.get(n);
	if (i !== void 0) return i;
	var a = t ?? I?.get(n), o = a === void 0 ? (n.f & ta) !== 0 : a.assigned, s = a === void 0 && !o ? n.dv : null, c = n.deps ?? [], l = o || s !== null, u = s?.length ?? c.length;
	a ??= {
		v: n.v,
		wv: n.wv,
		e: (n.f & C) !== 0,
		assigned: (n.f & ta) !== 0
	};
	for (var d = 0; l && d < u; d++) {
		var f = im(c[d]);
		l = s === null ? f <= a.wv : f === s[d];
	}
	return l ? i = a : (_s(n), i = hd, a.wv < i.wv && !a.e && !i.e && n.equals.call(a, i.v) && (i.wv = a.wv)), r.set(n, i), i;
}
function im(e) {
	return (rm(e) ?? I?.get(e) ?? e).wv;
}
function am(e) {
	var t = W;
	try {
		return W = !0, e();
	} finally {
		W = t;
	}
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/operations.js
var om, sm = po, cm = po;
function lm() {
	return document.createTextNode("");
}
function um() {
	return document.createTextNode("");
}
/*@__NO_SIDE_EFFECTS__*/
function dm(e) {
	return sm.call(e);
}
/*@__NO_SIDE_EFFECTS__*/
function $(e) {
	return cm.call(e);
}
function fm(e, t) {
	if (!w) return /* @__PURE__ */ dm(e);
	var n = /* @__PURE__ */ dm(T);
	if (n === null) n = ah(T, lm());
	else if (t && rh(n) !== 3) {
		var r = lm();
		return oh(n, r), E(r), r;
	}
	return t && nh(n), E(n), n;
}
function pm(e, t = !1) {
	if (!w) {
		var n = /* @__PURE__ */ dm(e);
		return n instanceof Comment && ch(n) === "" ? /* @__PURE__ */ $(n) : n;
	}
	if (t) {
		if (rh(T) !== 3) {
			var r = lm();
			return T && oh(T, r), E(r), r;
		}
		nh(T);
	}
	return T;
}
function mm(e, t = !1) {
	if (!w) return /* @__PURE__ */ dm(e);
	var n = fm(e, t);
	return D(e), n;
}
function hm(e, t = 1, n = !1) {
	let r = w ? T : e;
	for (var i; t--;) i = r, r = /* @__PURE__ */ $(r);
	if (!w) return r;
	if (n) {
		if (rh(r) !== 3) {
			var a = lm();
			return r === null ? i && function(e, t) {
				e.after(t);
			}(i, a) : oh(r, a), E(a), a;
		}
		nh(r);
	}
	return E(r), r;
}
function gm() {
	return B !== null && (G.f & di) !== 0;
}
function _m(e, t, n) {
	return t == null || t === "http://www.w3.org/1999/xhtml" ? n ? document.createElement(e, { is: n }) : document.createElement(e) : n ? document.createElementNS(t, e, { is: n }) : document.createElementNS(t, e);
}
function eh() {
	return document.createDocumentFragment();
}
function th(e = "") {
	return document.createComment(e);
}
function nh(e) {
	if (e.nodeValue.length < 65536) return;
	let t = e.nextSibling;
	for (; t !== null && rh(t) === 3;) t.remove(), e.nodeValue += t.nodeValue, t = e.nextSibling;
}
function rh(e) {
	if (e != null) return e.nodeType;
}
function ih(e) {
	return e.lastChild;
}
function ah(e, t) {
	return e.appendChild(t);
}
function oh(e, t) {
	e.before(t);
}
function sh(e) {
	e.remove();
}
function ch(e) {
	return e.nodeValue;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/disclose-version.js
(function() {
	if (om === void 0) {
		om = window;
		var e = Element.prototype, t = Node.prototype, n = Text.prototype;
		sm = oo(t, "firstChild").get, cm = oo(t, "nextSibling").get, so(e) && (e[oa] = void 0, e[aa] = null, e[sa] = void 0, e.__e = void 0), so(n) && (n[ca] = void 0);
	}
})(), typeof window < "u" && ((globalThis.__svelte ??= {}).v ??= /* @__PURE__ */ new Set()).add("5"), [.../* @__PURE__ */ "allowfullscreen.async.autofocus.autoplay.checked.controls.default.disabled.formnovalidate.indeterminate.inert.ismap.loop.multiple.muted.nomodule.novalidate.open.playsinline.readonly.required.reversed.seamless.selected.webkitdirectory.defer.disablepictureinpicture.disableremoteplayback".split(".")];
var lh = ["touchstart", "touchmove"];
function uh(e) {
	return lh.includes(e);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/elements/events.js
var dh = Symbol("events"), fh = Symbol("propagation stopped at");
function ph(e, t, n) {
	(t[dh] ??= {})[e] = n;
}
var mh = /* @__PURE__ */ new Map();
function hh(e) {
	var t = /* @__PURE__ */ new Set(), n = (n) => {
		for (var r = 0; r < n.length; r++) {
			var i = n[r];
			if (dd !== null && i === "reset") for (let t of [e, Node.prototype.getRootNode.call(e)]) Node.prototype.addEventListener.call(t, i, dd, !0);
			else if (!t.has(i)) {
				t.add(i);
				var a = uh(i);
				for (let t of [e, document]) {
					var o = mh.get(t);
					o === void 0 && (o = /* @__PURE__ */ new Map(), mh.set(t, o));
					var s = o.get(i);
					s === void 0 ? (Node.prototype.addEventListener.call(t, i, eg, { passive: a }), o.set(i, 1)) : o.set(i, s + 1);
				}
			}
		}
	};
	return n(io(ld)), ud.add(n), () => {
		for (var r of t) for (let t of [e, document]) {
			var i = mh.get(t), a = i.get(r);
			--a == 0 ? (Node.prototype.removeEventListener.call(t, r, eg), i.delete(r), i.size === 0 && mh.delete(t)) : i.set(r, a);
		}
		ud.delete(n);
	};
}
var gh = null, _h = !1;
function eg(e) {
	var t = this, n = e.cancelBubble;
	if (!(n && e[fh] === t)) {
		n || delete e[fh];
		var r = t.ownerDocument, i = e.type, a = e.composedPath?.() || [], o = a[0] || e.target;
		gh = e, _h || (_h = !0, setTimeout(() => {
			_h = !1, gh = null;
		}));
		var s = 0, c = gh === e && e[dh];
		if (c) {
			var l = a.indexOf(c);
			if (l !== -1 && (t === document || t === window)) {
				e[dh] = t;
				return;
			}
			var u = a.indexOf(t);
			if (u === -1) return;
			l <= u && (s = l);
		}
		if ((o = a[s] || e.target) !== t) {
			ao(e, "currentTarget", {
				configurable: !0,
				get() {
					return o || r;
				}
			});
			var d = U, f = G;
			_d(null), ef(null);
			try {
				for (var p, m = []; o !== null && o !== t;) {
					try {
						var h = o[dh]?.[i];
						h == null || o.disabled && e.target !== o || h.call(o, e);
					} catch (e) {
						p ? m.push(e) : p = e;
					}
					if (e.cancelBubble) {
						n || (e[fh] = t);
						break;
					}
					s++, o = s < a.length ? a[s] : null;
				}
				if (p) {
					for (let e of m) queueMicrotask(() => {
						throw e;
					});
					throw p;
				}
			} finally {
				o = null, e[dh] = t, delete e.currentTarget, _d(d), ef(f);
			}
		}
	}
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/reconciler.js
var tg = globalThis?.window?.trustedTypes && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", { createHTML: (e) => e });
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/template.js
function ng(e, t) {
	var n = G;
	n.nodes === null && (n.nodes = {
		start: e,
		end: t,
		a: null,
		t: null
	});
}
/*#__NO_SIDE_EFFECTS__*/
function rg(e, t) {
	var n = !!(t & 1), r, i = !e.startsWith("<!>");
	return () => {
		if (w) return ng(T, null), T;
		r === void 0 && (r = function(e) {
			var t, n = _m("template");
			return function(e, t) {
				e.innerHTML = t;
			}(n, (t = e.replaceAll("<!>", "<!---->"), tg?.createHTML(t) ?? t)), n.content;
		}(i ? e : "<!>" + e), n || (r = /* @__PURE__ */ dm(r)));
		var t = function(e, t) {
			return document.importNode(e, t);
		}(r, !0);
		return n ? ng(/* @__PURE__ */ dm(t), ih(t)) : ng(t, t), t;
	};
}
function ig() {
	if (w) return ng(T, null), T;
	var e = eh(), t = th(""), n = um();
	return ah(e, t), ah(e, n), ng(t, n), e;
}
function ag(e, t) {
	if (w) {
		var n = G;
		n.f & 32768 && n.nodes.end !== null || (n.nodes.end = T), ga();
	} else e !== null && oh(e, t);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/reactivity/create-subscriber.js
function og(e) {
	let t = 0, n = rc(0), r;
	return () => {
		su() && (Q(n), du(() => (t === 0 && (r = am(() => e(() => cc(n)))), t += 1, () => {
			is(() => {
				--t === 0 && (r?.(), r = void 0, cc(n));
			});
		})));
	};
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/blocks/boundary.js
var sg = pi | hi, cg = !1, lg = class {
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
	local_pending_count = 0;
	#l = [];
	effect_pending = null;
	effect_pending_subscriber = null;
	constructor(e, t, n, r) {
		this.#e = e, this.#n = t, this.#r = (e) => {
			var t = G;
			t.b = this, t.f |= 128, n(e);
		}, this.parent = G.b, this.transform_error = r ?? this.parent?.transform_error ?? ((e) => e), this.#i = pu(() => {
			if (w) {
				let e = to(this.#t);
				if (ga(), e.startsWith("[?")) {
					let t = JSON.parse(e.slice(2));
					this.#d(t);
				} else this.#u();
			} else this.#m();
		}, sg), w && (this.#e = T);
	}
	#u() {
		var e = w;
		try {
			this.#a = mu(() => this.#r(this.#e));
		} catch (t) {
			e && pa(!0), this.error(t);
		}
	}
	#d(e) {
		let t = am(() => this.#n.failed), { reset: n, invoke_onerror: r } = this.#f(e);
		is(r), t && (this.#s = mu(() => {
			t(this.#e, () => e, () => n);
		}));
	}
	#f(e) {
		var t = !1, n = !1;
		let r = () => {
			this.#p() || (t ? fa() : (t = !0, n && mo(), this.#s !== null && rd(this.#s, () => {
				this.#s = null;
			}), this.#h(() => {
				this.#m();
			})));
		};
		return {
			reset: r,
			invoke_onerror: () => {
				if (!this.#p()) try {
					n = !0, this.#n.onerror?.(e, r), n = !1;
				} catch (e) {
					k(e, this.#i && this.#i.parent);
				}
			}
		};
	}
	#p() {
		return (this.#i.f & (ui | fi)) !== 0;
	}
	#m() {
		try {
			this.local_pending_count = 0, this.#a = mu(() => {
				this.#r(this.#e);
			}), R.ensure();
		} catch (e) {
			this.error(e);
		}
	}
	defer_effect(e) {
		this.#l.push(e);
	}
	#h(e) {
		var t = G, n = U, r = A;
		ef(this.#i), _d(this.#i), go(this.#i.ctx);
		try {
			return R.ensure().with_view(e);
		} finally {
			ef(t), _d(n), go(r);
		}
	}
	is_ready(e) {
		return e.is_boundary_ready(this.#a);
	}
	reveal() {
		if (this.is_pending = !1, this.#o && rd(this.#o, () => {
			this.#o = null;
		}), this.#c) try {
			oh(this.#e, this.#c), this.#c = null;
		} finally {}
	}
	queue_effects(e) {
		for (let t of this.#l) M(t, x), e.push(t);
		this.#l.length = 0;
	}
	update_effect_pending(e) {}
	error(e) {
		if (e === la || !cg || !am(() => this.#n.onerror || this.#n.failed)) throw e;
		this.#g(e);
	}
	#g(e) {
		if (!cg) return;
		this.#a &&= (V(this.#a), null), this.#o &&= (V(this.#o), null), this.#s &&= (V(this.#s), null), w && (E(this.#t), _a(), E(eo()));
		let t = am(() => this.#n.failed), n = (e) => {
			if (this.#p()) return;
			let { reset: n, invoke_onerror: r } = this.#f(e);
			r(), t && !this.#p() && (this.#s = this.#h(() => {
				try {
					return mu(() => {
						var r = G;
						r.b = this, r.f |= 128, t(this.#e, () => e, () => n);
					});
				} catch (e) {
					return k(e, this.#i.parent), null;
				}
			}));
		};
		is(() => {
			if (!this.#p()) {
				var t;
				try {
					t = this.transform_error(e);
				} catch (e) {
					k(e, this.#i && this.#i.parent);
					return;
				}
				typeof t == "object" && t && typeof t.then == "function" ? t.then(n, (e) => k(e, this.#i && this.#i.parent)) : n(t);
			}
		});
	}
};
function ug(e, t) {
	var n = t == null ? "" : typeof t == "object" ? `${t}` : t;
	n !== (e[ca] ??= ch(e)) && (e[ca] = n, function(e, t) {
		e.nodeValue = t;
	}(e, `${n}`));
}
function dg(e, t) {
	var n = ma;
	ha(!1);
	try {
		return fg(e, t);
	} finally {
		ha(n);
	}
}
function fg(e, { target: t, anchor: n, props: r = {}, events: i, context: a, intro: o = !0, transformError: s, renderer: c }) {
	var l = void 0, u = uu(() => {
		var o = n ?? ah(t, um());
		new lg(o, { pending: () => {} }, (t) => {
			_o({});
			var n = A;
			if (a && (n.c = a), i && (r.$$events = i), w && ng(t, null), l = e(t, r) || ts(), w && (G.nodes.end = T, T === null || rh(T) !== 8 || ch(T) !== "]")) throw da(), la;
			es();
		}, s);
		var u = c ? null : hh(t);
		return () => {
			if (u?.(), o !== n) {
				var e = o.parentNode;
				e && function(e, t) {
					return e.removeChild(t);
				}(e, o);
			}
		};
	});
	return pg.set(l, u), l;
}
var pg = /* @__PURE__ */ new WeakMap(), mg = class {
	anchor;
	#e = /* @__PURE__ */ new Map();
	#t = /* @__PURE__ */ new Map();
	#n = /* @__PURE__ */ new Map();
	#r = /* @__PURE__ */ new Set();
	#i = !0;
	#a = null;
	#o = null;
	constructor(e, t = !0) {
		this.anchor = e, this.#i = t, this.#a = ls;
	}
	#s(e, t) {
		if (this.#e.has(t)) {
			if (e && t.is_skipped(e)) M(e, x), this.#c(t);
			else try {
				var n = this.#e.get(t), r = this.#t.get(n);
				if (r) ad(r), this.#r.delete(n);
				else {
					var i = this.#n.get(n);
					i && (this.#t.set(n, i.effect), this.#n.delete(n), sh(ih(i.fragment)), oh(this.anchor, i.fragment), r = i.effect, r.f &= ~gi, ad(r));
				}
				this.#c(t);
				for (let [e, t] of this.#t) {
					if (e === n || this.#r.has(e)) continue;
					let i = () => {
						if (Array.from(this.#e.values()).includes(e)) {
							var n = eh();
							sd(t, n), t.f |= gi, ad(t), ah(n, um()), this.#n.set(e, {
								effect: t,
								fragment: n
							});
						} else V(t);
						this.#r.delete(e), this.#t.delete(e);
					};
					this.#i || !r ? (this.#r.add(e), rd(t, i, !1)) : i();
				}
			} finally {}
		}
	}
	#c = (e) => {
		for (let t of this.#e.keys()) t !== e && t.linked || this.#e.delete(t);
		let t = Array.from(this.#e.values());
		for (let [e, n] of this.#n) t.includes(e) || (V(n.effect), this.#n.delete(e));
	};
	ensure(e, t) {
		var n = P, r = gm();
		if (t && !this.#t.has(e) && !this.#n.has(e)) {
			if (r) {
				var i = eh(), a = um();
				ah(i, a);
				var o = mu(() => t(a));
				o.f |= gi, n.unskip_new_effect(o), this.#n.set(e, {
					effect: o,
					fragment: i
				});
			} else this.#t.set(e, mu(() => t(this.anchor)));
		}
		if (this.#e.set(n, e), w && (this.anchor = T), r) {
			for (let [t, r] of this.#t) t === e ? n.unskip_effect(r) : n.skip_effect(r);
			for (let [t, r] of this.#n) t === e ? n.unskip_effect(r.effect) : n.skip_effect(r.effect);
			this.#o ??= this.#s.bind(this, G), n.oncommit(this.#o), n.ondiscard(this.#c);
		} else if (this.#s(null, n), n !== null && n.has_skipped_branches) {
			var s = this.#t.get(e);
			s !== void 0 && n.unskip_effect(s);
		}
	}
};
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/blocks/svelte-component.js
function hg(e, t, n) {
	var r;
	w && (r = T, ga());
	var i = new mg(e);
	pu(() => {
		var e = t() ?? null;
		if (w && to(r) === "[" != (e !== null)) {
			var a = eo();
			E(a), i.anchor = a, pa(!1), i.ensure(e, e && ((t) => n(t, e))), pa(!0);
		} else i.ensure(e, e && ((t) => n(t, e)));
	}, pi);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/elements/attributes.js
var gg = Symbol("is custom element"), _g = Symbol("is html");
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/store/utils.js
function e_(e, t, n) {
	if (e == null) return t(void 0), n && n(void 0), O;
	let r = am(() => e.subscribe(t, n));
	return r.unsubscribe ? () => r.unsubscribe() : r;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/store/shared/index.js
var t_ = [];
function n_(e, t = O) {
	let n = null, r = /* @__PURE__ */ new Set();
	function i(t) {
		if (ss(e, t) && (e = t, n)) {
			let t = !t_.length;
			for (let t of r) t[1](), t_.push(t, e);
			if (t) {
				for (let e = 0; e < t_.length; e += 2) t_[e][0](t_[e + 1]);
				t_.length = 0;
			}
		}
	}
	function a(t) {
		i(t(e));
	}
	return {
		set: i,
		update: a,
		subscribe: function(o, s = O) {
			let c = [o, s];
			return r.add(c), r.size === 1 && (n = t(i, a) || O), o(e), () => {
				if (r.delete(c), r.size === 0 && n) {
					let e = n;
					n = null, e();
				}
			};
		}
	};
}
function r_(e) {
	let t;
	return e_(e, (e) => t = e)(), t;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/reactivity/props.js
var i_ = {
	get(e, t) {
		let n = e.props.length;
		for (; n--;) {
			let r = e.props[n];
			if (co(r) && (r = r()), typeof r == "object" && r && t in r) return r[t];
		}
	},
	set(e, t, n) {
		let r = e.props.length;
		for (; r--;) {
			let i = e.props[r];
			co(i) && (i = i());
			let a = oo(i, t);
			if (a && a.set) return a.set(n), !0;
		}
		return !1;
	},
	getOwnPropertyDescriptor(e, t) {
		let n = e.props.length;
		for (; n--;) {
			let r = e.props[n];
			if (co(r) && (r = r()), typeof r == "object" && r && t in r) {
				let e = oo(r, t);
				return e && !e.configurable && (e.configurable = !0), e;
			}
		}
	},
	has(e, t) {
		if (t === na || t === ia) return !1;
		for (let n of e.props) if (co(n) && (n = n()), n != null && t in n) return !0;
		return !1;
	},
	ownKeys(e) {
		let t = [];
		for (let n of e.props) if (co(n) && (n = n()), n) {
			for (let e in n) t.includes(e) || t.push(e);
			for (let e of Object.getOwnPropertySymbols(n)) t.includes(e) || t.push(e);
		}
		return t;
	}
};
function a_(...e) {
	return new Proxy({ props: e }, i_);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/store/index-client.js
function o_(e) {
	let t, n = og((n) => {
		let r = !1, i = e_(e, (e) => {
			t = e, r && n();
		});
		return r = !0, i;
	});
	function r() {
		return su() ? (n(), t) : r_(e);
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
// packages/ui-kit/src/overlay/history-overlay.ts
var s_ = Symbol("overlay-lifecycle"), c_ = "__CHRONOS_NATIVE__";
function l_() {
	if (typeof window > "u") return null;
	let e = window[c_];
	return typeof e == "object" && e && typeof e.callNative == "function" ? e : null;
}
// packages/ui-kit/src/plugin-screen/PluginScreenFailure.svelte
var u_ = /* @__PURE__ */ rg("<div class=\"flex flex-col items-center gap-3 p-4 text-center\"><p class=\"text-body-medium text-error\" role=\"alert\"> </p> <button type=\"button\" class=\"ui-btn ui-btn-outlined\"> </button></div>");
function d_(e, t) {
	_o(t, !0);
	let n = (e, n) => t.controller?.translatePlugin("host-ui", e) ?? n;
	var r = u_(), i = fm(r), a = mm(i, !0), o = hm(i, 2), s = mm(o, !0);
	D(r), fu((e, t) => {
		ug(a, e), ug(s, t);
	}, [() => n("pluginScreen.failed", "Plugin screen failed to load"), () => n("pluginScreen.retry", "Reload")]), ph("click", o, function(...e) {
		t.retry?.apply(this, e);
	}), ag(e, r), es();
}
fd(["click"]);
// packages/ui-kit/src/plugin-screen/MountableSvelteHost.svelte
var f_ = /* @__PURE__ */ rg("<div class=\"flex h-full min-h-0 w-full flex-1 flex-col overflow-hidden\"><!></div>");
function p_(e, t) {
	_o(t, !0), function(e, t) {
		return function(e, t) {
			return e === null && function(e) {
				throw Error("https://svelte.dev/e/lifecycle_outside_component");
			}({ name: t }), e.c ??= new Map(ho(e) || void 0);
		}(A, "setContext").set(e, t), t;
	}(s_, am(() => r_(t.propsStore)).overlayParent);
	let n = /* @__PURE__ */ ms(() => t.component), r = /* @__PURE__ */ ms(() => o_(t.propsStore).current);
	var i = f_();
	(function(e, t, n, r) {
		cg = !0, new lg(e, t, n, r);
	})(fm(i), {
		onerror: (e) => {
			console.error("[MountableSvelteHost] render failed:", e), t.onFailure?.(e);
		},
		failed: (e, t = O, n = O) => {
			d_(e, {
				get controller() {
					return Q(r).controller;
				},
				get retry() {
					return n();
				}
			});
		}
	}, (e) => {
		var t = ig();
		hg(pm(t), () => Q(n), (e, t) => {
			t(e, a_(() => Q(r)));
		}), ag(e, t);
	}), D(i), ag(e, i), es();
}
// packages/ui-kit/src/plugin-screen/mountable-svelte.ts
function m_(e) {
	return {
		[oe]: !0,
		mount(t, n, r) {
			let i = !1, a = n_({ ...n }), o = function(e, t) {
				return dg(e, t);
			}(p_, {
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
					i = !0, function(e, t) {
						let n = pg.get(e);
						return n ? (pg.delete(e), n(t)) : Promise.resolve();
					}(o).catch((e) => console.error("[MountableSvelteHost] unmount failed:", e));
				}
			};
		}
	};
}
// packages/ui-kit/src/i18n/plugin-text.ts
function h_(e, t, n, r, i) {
	let a = n["zh-cn"]?.[r] ?? n.en?.[r] ?? String(r);
	if (!e) return ie(a, i);
	let o = e.translatePlugin(t, r, i);
	return o === r ? ie(a, i) : o;
}
// packages/ui-kit/src/plugin-screen/import-tab-props.ts
async function g_(e, t, n, r) {
	let i = await e.previewWithSlot(t, n);
	return !i && e.state.errorMessage && r.actions.notify(e.state.errorMessage, "error"), i;
}
// packages/ui-kit/src/platform/clipboard.ts
async function __() {
	let e = l_();
	if (e) try {
		let t = await e.callNative("clipboard", "readText");
		if (typeof t == "string") return t;
	} catch {}
	if (typeof navigator < "u" && navigator.clipboard?.readText) return navigator.clipboard.readText();
	throw Error("Clipboard read is not supported");
}
// packages/plugins/codec-share/src/ShareLinkImportTab.svelte
var e1 = /* @__PURE__ */ rg("<div class=\"ui-section-surface ui-section-surface--comfortable\"><div class=\"flex flex-col gap-4\"><div><h2 class=\"text-title-medium text-on-surface\"> </h2> <p class=\"text-body-small text-supporting mt-0.5 text-on-surface-variant\"> </p></div> <div class=\"flex w-full pt-1\"><button type=\"button\" class=\"ui-btn ui-btn-filled ui-btn-block\"> </button></div></div></div>");
function t1(e, t) {
	_o(t, !0);
	let n = "codec-share", r = /* @__PURE__ */ function(e, t) {
		let n = rc(e, t);
		return tf(n), n;
	}(!1), i = /* @__PURE__ */ ms(() => h_(t.controller, n, b, "import.ui.title")), a = /* @__PURE__ */ ms(() => h_(t.controller, n, b, "import.ui.subtitle")), o = /* @__PURE__ */ ms(() => h_(t.controller, n, b, "import.ui.loading")), s = /* @__PURE__ */ ms(() => h_(t.controller, n, b, "import.ui.clipboard"));
	var c = e1(), l = fm(c), u = fm(l), d = fm(u), f = mm(d, !0), p = mm(hm(d, 2), !0);
	D(u);
	var m = hm(u, 2), h = fm(m), g = mm(h, !0);
	D(m), D(l), D(c), fu(() => {
		ug(f, Q(i)), ug(p, Q(a)), function(e, t, n) {
			var r = e, i = r[aa] ??= {
				[gg]: r.nodeName.includes("-"),
				[_g]: ls == null && r.namespaceURI === "http://www.w3.org/1999/xhtml"
			};
			t in i && i[t] === n || (i[t] = n, e[t] = n);
		}(h, "disabled", Q(r)), ug(g, Q(r) ? Q(o) : Q(s));
	}), ph("click", h, async function() {
		ac(r, !0);
		try {
			let e = await __();
			await g_(t.transfer, "share-link", { content: e.trim() }, t.context) && t.onContinue();
		} catch (e) {
			let r = e instanceof Error ? e.message : h_(t.controller, n, b, "import.ui.clipboardError");
			t.context.actions.notify(r, "error");
		} finally {
			ac(r, !1);
		}
	}), ag(e, c), es();
}
fd(["click"]);
var n1 = function(e = {}) {
	let { shareComponent: t = m_(t1) } = e;
	return ce({
		id: "codec-share",
		messages: b,
		nameKey: "plugin.name",
		descriptionKey: "plugin.description",
		category: "codec",
		order: 30,
		author: "UE-DND",
		homepage: "https://github.com/UE-DND/Chronos",
		async apply(e, n) {
			let r = function(e) {
				return { content: {
					type: "string",
					title: () => e("import.field.content.title"),
					placeholder: () => e("import.field.content.placeholder"),
					required: !0
				} };
			}(n), i = {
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
					let t = oi(e);
					return t ? { content: t } : null;
				} },
				async executeImport(e) {
					let t = e.content;
					if (!t?.trim()) throw new ae("no-data", n("import.error.empty"));
					let r = ci(t);
					if (!r) throw new ae("no-data", n("import.error.empty"));
					let a = await ei(r, i);
					if (!a.ok) throw new ae(a.errorMessage === i["share.error.unsupported"] ? "unsupported" : "invalid-data", a.errorMessage);
					return a.value;
				}
			});
			let o = () => e.tryService(re)?.getImportUrl() ?? null;
			e.registerSlot("export.action", {
				id: "share-link",
				title: () => n("export.action.title"),
				order: 5,
				disposition: "clipboard",
				isPrimary: !0,
				description: () => n("export.action.description"),
				async export(e) {
					let t = o(), r = t === null ? await _r(e) : ni(e.name, await ti(e, t), a);
					return {
						filename: t === null ? "share-token.txt" : "share-link.txt",
						mimeType: t === null ? "text/plain" : "application/x-chronos-share-link",
						content: r,
						disposition: "clipboard",
						successMessage: () => n(t === null ? "export.tokenSuccess" : "export.success")
					};
				},
				estimateLength: (e) => ri(e, o()),
				async checkWarning(e) {
					if (e.courses.length === 0) return null;
					try {
						return await ri(e, o()) > 2e3 ? n("export.warning.large") : null;
					} catch {
						return null;
					}
				}
			});
		}
	});
}();
export { n1 as default };
