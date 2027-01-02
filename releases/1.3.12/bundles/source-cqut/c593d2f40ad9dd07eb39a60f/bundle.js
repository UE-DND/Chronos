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
// packages/core/src/domain/course.ts
function n(e) {
	let n = t(e.name);
	return {
		remark: "",
		...e,
		teacher: e.teacher ?? "",
		location: e.location ?? "",
		weeks: e.weeks ?? [],
		name: n || e.name
	};
}
function r(e) {
	return {
		showSaturday: e.some((e) => e.dayOfWeek === 6),
		showSunday: e.some((e) => e.dayOfWeek === 7)
	};
}
var i = "未命名课表";
function a(e) {
	if (!e) return;
	let t = e.source.trim() || "UNKNOWN", n = e.campusId?.trim();
	return n ? {
		source: t,
		campusId: n
	} : { source: t };
}
function o(e) {
	let t = Date.now(), n = a(e.importMetadata), r = e.courses ?? [];
	return {
		schemaVersion: 1,
		id: e.id,
		name: function(e) {
			let t = e.trim().slice(0, 50);
			return t.length > 0 ? t : i;
		}(e.name),
		courses: r,
		academicConfig: {
			termStartDate: e.academicConfig?.termStartDate ?? "",
			startWeek: e.academicConfig?.startWeek ?? 1,
			endWeek: e.academicConfig?.endWeek ?? 20,
			periodTimes: e.academicConfig?.periodTimes ?? []
		},
		viewPrefs: {
			showSaturday: e.viewPrefs?.showSaturday ?? !0,
			showSunday: e.viewPrefs?.showSunday ?? !0,
			showNonCurrentWeekCourses: e.viewPrefs?.showNonCurrentWeekCourses ?? !1
		},
		createdAt: e.createdAt ?? t,
		updatedAt: e.updatedAt ?? t,
		...n ? { importMetadata: n } : {},
		...e.customMetadata ? { customMetadata: { ...e.customMetadata } } : {}
	};
}
// packages/core/src/algorithms/date.ts
function s(e) {
	let t = e.trim();
	if (!/^\d{4}-\d{2}-\d{2}$/.test(t)) throw Error(`Invalid ISO date: ${e}`);
	let n = /* @__PURE__ */ new Date(`${t}T12:00:00.000Z`);
	if (c(n) !== t) throw Error(`Invalid ISO date: ${e}`);
	return n;
}
function c(e) {
	return `${String(e.getUTCFullYear()).padStart(4, "0")}-${String(e.getUTCMonth() + 1).padStart(2, "0")}-${String(e.getUTCDate()).padStart(2, "0")}`;
}
function l(e) {
	let t = new Date(e.getTime()), n = t.getUTCDay(), r = n === 0 ? -6 : 1 - n;
	return t.setUTCDate(t.getUTCDate() + r), t;
}
function u(e, t) {
	let n = new Date(e.getTime());
	return n.setUTCDate(n.getUTCDate() + t), n;
}
function d(e, t) {
	return u(e, t * 7);
}
function f(e, t) {
	return Math.floor((t.getTime() - e.getTime()) / 6048e5);
}
function p(e, t) {
	return e.getTime() < t.getTime();
}
function m(e) {
	return c(l(s(e)));
}
// packages/core/src/algorithms/calendar.ts
var h = class {
	normalizeTermStartDate(e, t) {
		let n = m(t);
		if (!e.trim()) return n;
		try {
			return c(l(s(e)));
		} catch {
			let t = this.inferTermStartDateFromTermName(e);
			return t ? c(l(t)) : n;
		}
	}
	inferTermStartDateFromTermName(e) {
		let t = /(20\d{2})\D+(20\d{2})[^\d]*([12])/.exec(e);
		if (!t) return null;
		let n = Number.parseInt(t[1], 10), r = Number.parseInt(t[2], 10);
		return t[3] === "1" ? new Date(Date.UTC(n, 8, 1, 12)) : new Date(Date.UTC(r, 2, 1, 12));
	}
	calculateAcademicWeek(e, t) {
		let n = t ?? g, r = s(this.normalizeTermStartDate(n.termStartDate, e)), i = s(e);
		if (p(i, r)) return n.startWeek;
		let a = f(r, i);
		return Math.min(n.startWeek + a, n.endWeek);
	}
	resolveWeekStart(e, t, n) {
		return c(d(s(this.normalizeTermStartDate(e.termStartDate, n)), t - e.startWeek));
	}
	resolveCourseDate(e, t, n, r) {
		return c(u(s(this.resolveWeekStart(e, t, r)), n - 1));
	}
}, g = {
	termStartDate: "",
	startWeek: 1,
	endWeek: 20,
	periodTimes: []
};
// packages/core/src/schema/schema-types.ts
function _(e) {
	return e;
}
var ee = { key: "pluginHttp" };
// packages/core/src/i18n/i18n-catalog.ts
function te(e, t) {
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
}, ne = Symbol.for("chronos.mountable");
// packages/core/src/types/plugin-server.ts
function re(e, t) {
	return {
		ok: !1,
		error: {
			kind: e,
			message: t
		}
	};
}
function ie(e) {
	if (!e || typeof e != "object") return !1;
	let t = e;
	return typeof t.kind == "string" && typeof t.message == "string";
}
function ae(e) {
	if (!e || typeof e != "object") return re("DataFormat", "Invalid plugin server response");
	let t = e;
	return t.ok === !0 ? {
		ok: !0,
		payload: t.payload
	} : t.ok === !1 && ie(t.error) ? {
		ok: !1,
		error: t.error
	} : re("DataFormat", "Invalid plugin server response");
}
// packages/core/src/plugin/define-chronos-plugin.ts
function oe(e, t, n = "zh-cn") {
	return e[n]?.[t] ?? e.en?.[t] ?? t;
}
function se(e) {
	let t;
	return {
		id: e.id,
		name: () => t?.(e.nameKey) ?? oe(e.messages, e.nameKey),
		version: e.version ?? "1.3.12",
		description: e.descriptionKey ? () => t?.(e.descriptionKey) ?? oe(e.messages, e.descriptionKey) : void 0,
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
// packages/core/src/plugin/call-plugin-server.ts
async function ce(e, t, n) {
	let r = await e.proxy(t, n), i = await r.json();
	return {
		response: r,
		body: r.ok ? {
			ok: !0,
			payload: i
		} : ae(i)
	};
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/constants.js
var y = {}, b = Symbol("uninitialized"), le = Array.isArray, ue = Array.prototype.indexOf, de = Array.prototype.includes, fe = Array.from, pe = Object.defineProperty, x = Object.getOwnPropertyDescriptor, me = Object.getOwnPropertyDescriptors, he = Object.prototype, ge = Array.prototype, _e = Object.getPrototypeOf, et = Object.isExtensible, tt = Object.prototype.hasOwnProperty;
function nt(e) {
	return typeof e == "function";
}
var S = () => {};
function rt() {
	var e, t;
	return {
		promise: new Promise((n, r) => {
			e = n, t = r;
		}),
		resolve: e,
		reject: t
	};
}
var C = 2048, w = 4096, it = 8192, at = 16384, ot = 32768, st = 1 << 25, ct = 65536, lt = 1 << 19, ut = 1 << 28, dt = 1 << 21, ft = 1 << 22, pt = 1 << 23, mt = 1 << 26, ht = Symbol("$state"), gt = Symbol("component"), _t = Symbol("legacy props"), en = Symbol("attributes"), tn = Symbol("class"), nn = Symbol("style"), rn = Symbol("text"), an = Symbol("form reset"), on = !!globalThis.document?.contentType && /* @__PURE__ */ globalThis.document.contentType.includes("xml");
function sn(e) {
	console.warn("https://svelte.dev/e/hydration_mismatch");
}
function cn(e) {
	console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/hydration.js
var T = !1;
function ln(e) {
	T = e;
}
var un = !1;
function dn(e) {
	un = e;
}
var E;
function D(e) {
	if (e === null) throw sn(), y;
	return E = e;
}
function fn() {
	return D(/* @__PURE__ */ is(E));
}
function O(e) {
	if (T) {
		if (/* @__PURE__ */ is(E) !== null) throw sn(), y;
		E = e;
	}
}
function pn(e = 1) {
	if (T) {
		for (var t = e, n = E; t--;) n = /* @__PURE__ */ is(n);
		E = n;
	}
}
function mn(e = !0) {
	for (var t = 0, n = E;;) {
		if (fs(n) === 8) {
			var r = ec(n) ?? "";
			if (r === "]") {
				if (t === 0) return n;
				--t;
			} else (r === "[" || r === "[!" || r.startsWith("[?") || r[0] === "[" && !isNaN(Number(r.slice(1)))) && (t += 1);
		}
		var i = /* @__PURE__ */ is(n);
		e && _s(n), n = i;
	}
}
function hn(e) {
	if (!e || fs(e) !== 8) throw sn(), y;
	return ec(e) ?? "";
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/reactivity/equality.js
function gn(e) {
	return e === this.v;
}
function _n(e, t) {
	return e == e ? e !== t || typeof e == "object" && !!e || typeof e == "function" : t == t;
}
function er(e) {
	return !_n(e, this.v);
}
function tr(e) {
	throw Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function nr(e) {
	throw Error("https://svelte.dev/e/invalid_bundler_config");
}
function rr(e) {
	throw Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/task.js
var ir = [];
function ar() {
	var e = ir;
	ir = [], function(e) {
		for (var t = 0; t < e.length; t++) e[t]();
	}(e);
}
function or(e) {
	if (ir.length === 0 && !gi) {
		var t = ir;
		queueMicrotask(() => {
			t === ir && ar();
		});
	}
	ir.push(e);
}
function sr() {
	for (; ir.length > 0;) ar();
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/reactivity/status.js
var cr = ~(C | w);
function k(e, t) {
	e.f = e.f & cr | t;
}
function lr(e) {
	e.f & 512 || e.edges === null ? k(e, 0) : k(e, w);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/shared/context.js
function ur(e) {
	let t = e.p;
	for (; t !== null && t.c === null;) t = t.p;
	return t?.c ?? null;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/context.js
var A = null;
function dr(e) {
	A = e;
}
function fr(e, t = !1, n) {
	A = {
		p: A,
		i: !1,
		c: null,
		e: null,
		s: e,
		x: null,
		r: K,
		l: null
	};
}
function pr(e) {
	var t = A, n = t.e;
	if (n !== null) {
		t.e = null;
		for (var r of n) cc(r);
	}
	return e !== void 0 && (t.x = e), t.i = !0, A = t.p, mr(e);
}
function mr(e = {}) {
	return pe(e, gt, { value: !0 }), e;
}
function hr() {
	return !0;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/custom-renderer/state.js
var gr = null;
function _r(e) {
	for (; e.merged !== null;) e = e.merged;
	return e;
}
/*#__NO_SIDE_EFFECTS__*/
function ei(e) {
	var t = 2 | C;
	return K !== null && (K.f |= lt), {
		ctx: A,
		deps: null,
		dv: null,
		edges: null,
		effects: null,
		equals: gn,
		f: t,
		fn: e,
		reactions: null,
		mv: 0,
		rv: 0,
		v: b,
		wv: 0,
		parent: K,
		ac: null
	};
}
/*#__NO_SIDE_EFFECTS__*/
function j(e) {
	let t = /* @__PURE__ */ ei(e);
	return ou(t), t;
}
/*#__NO_SIDE_EFFECTS__*/
function ti(e) {
	let t = /* @__PURE__ */ ei(e);
	return t.equals = er, t;
}
function ni(e) {
	var t = e.effects;
	if (t !== null) {
		e.effects = null;
		for (var n = 0; n < t.length; n += 1) H(t[n]);
	}
}
function ri(e) {
	var t = K, n = e.parent;
	if (!eu && n !== null && e.v !== b && n.f & 24576) return console.warn("https://svelte.dev/e/derived_inert"), lr(e), e.v;
	au(n);
	try {
		return ni(e), pd(e);
	} finally {
		au(t);
	}
}
function ii(e) {
	if (ud(e)) {
		var t = F?.records, n = t?.get(e), r = n === void 0 ? null : cd(e);
		if (n !== void 0 && ad(n.deps, n.dv, r)) {
			if (ld(r)) return;
			t.delete(e), tf(e, n);
		} else ri(e);
	}
}
function ai(e) {
	return e;
}
function oi(e) {
	if (e.effects !== null) for (let t of e.effects) t.teardown && t.fn !== null && cf(t);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/reactivity/batch.js
var si = null, ci = null, M = null, li = null, N = null;
function ui(e) {
	N = e;
}
function di(e) {
	var t = N = {
		reverted_values: new Map(N?.reverted_values),
		derived_cache: null,
		parent: N
	};
	for (let [n, r] of e ?? []) t.reverted_values.set(n, r);
	return t;
}
function fi(e, t) {
	for (var n = N; n !== null; n = n.parent) {
		var r = n.reverted_values;
		if (t !== void 0) {
			var i = r.get(e);
			if (i === void 0 || i.v === pi(e)) continue;
			r.set(t, {
				v: t.v,
				wv: rd(),
				e: !1,
				assigned: !1
			});
		}
		r.delete(e), n.derived_cache?.clear();
	}
}
var P = null;
function pi(e) {
	return (P?.get(e) ?? e).v;
}
var mi = null, F = null, hi = null, gi = !1, _i = null, ea = null, ta = 0, na = 0;
function ra() {
	return ++na;
}
var ia = 1, aa = null, oa = 0, sa = [], ca = [], la = class e {
	id = ia++;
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
		ci === null ? si = ci = this : (ci.next = this, this.prev = ci), ci = this;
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
			!(n & 24576) && !this.#u(t) && (!(n & 131168) && t.fn !== null && this.schedule(t, w), this.revalidate_branch(t));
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
		if (M = li = this, this.#n !== null && this.#r.length > 0) {
			for (let e of this.#r) {
				var t = this.#n.get(e) ?? 0;
				t <= 1 ? this.#n.delete(e) : this.#n.set(e, t - 1);
			}
			this.#r.length = 0;
		}
		if (N?.derived_cache?.clear(), this.started = !0, aa = this.id, this.#a !== null) {
			for (let [e, t] of this.#a) this.#x(e, t);
			this.#a.clear();
		}
		this.activate();
		var n = _i = [], r = [], i = ea = [];
		for (oa + 1; this.#o.length > 0;) {
			ta++ > 1e3 && (this.#C(), fa());
			var a = ++oa, o = this.#d(a);
			sa.push(o), ca.push(a);
			try {
				for (let e = 0; e < o.length; e++) {
					var s = o[e];
					s.f & 16384 || this.#m(s, n, r, a);
				}
			} catch (e) {
				let t = this.#l();
				if (t) this.#y(r), this.#y(n), this.#y(this.#o), this.#y(i);
				else {
					for (let e of this.#o) k(e, 0);
					for (let e of i) k(e, 0);
				}
				this.#o = [];
				for (let e of o) so(e, 0);
				throw t || this.discard(), e;
			} finally {
				sa.pop(), ca.pop();
			}
			if (this.#o.length > 0) {
				for (let e of r) this.#o.push(e);
				for (let e of n) this.#o.push(e);
				r.length = 0, n.length = 0;
			}
		}
		if (M = null, i.length > 0) {
			var c = e.ensure();
			for (let e of i) e.f & 6144 && c.schedule(e, w);
		}
		if (ea = _i = null, this.merge_requests !== null && this.merge_requests.size > 0) {
			let e = Array.from(this.merge_requests, _r).filter((e) => e !== this && e.linked && !e.is_fork).sort((e, t) => e.id - t.id);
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
		var p = pa, m = ma;
		try {
			pa = !0, eo(n, eo(r));
		} finally {
			pa = p, ma = m;
		}
		this.#i?.resolve();
		var h = M;
		if (this.#n?.size || this.#o.length !== 0 && h === null || this.#C(), h !== null && N !== null) for (let [e, t] of N.reverted_values) h.previous.get(e)?.wv !== t.wv && N.reverted_values.delete(e);
		return h;
	}
	#m(e, t, n, r) {
		e.wv = r - 1;
		for (var i = e.first; i !== null;) {
			var a = i.f, o = !!(a & 96);
			if (!(o && i.wv < r || a & 139264 || this.#u(i)) && i.fn !== null) {
				o ? a & 64 && (i.wv = r - 1) : a & 4 ? t.push(i) : a & 1048576 ? n.push(i) : ud(i) && cf(i);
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
			var n = e[t], r = n.f & (C | w);
			r !== 0 && (this.#v(n, n.dv === null ? w : r), k(n, 0));
		}
	}
	capture(e, t, n, r = !1, i = null) {
		var a = this.previous.get(e), o = to(this, e);
		a === void 0 && ((a = o?.previous.get(e)) !== void 0 || e.v === b && e.f & 4194306 || (a = {
			v: e.v,
			wv: e.wv,
			e: (e.f & pt) !== 0,
			assigned: (e.f & mt) !== 0
		}), a !== void 0 && this.previous.set(e, a)), eu ? fi(e) : a !== void 0 && (N?.reverted_values.set(e, a), N?.derived_cache?.clear());
		var s = {
			v: t,
			wv: n ? e.wv : rd(),
			e: r,
			assigned: !!(e.f & 2),
			async: (e.f & ft) !== 0
		};
		this.current.set(e, s), pa && (ma ??= /* @__PURE__ */ new Set()).add(e), P?.set(e, s), n && td(), mi?.delete(e), !this.is_fork && o !== null && o.previous.set(e, s), !this.is_fork && !n && o === null && no(e, s), n || (na++, this.mark(e, C, i));
	}
	deactivate() {
		M = li = F = null;
	}
	flush() {
		var e = di(this.previous);
		try {
			this.#f();
		} finally {
			ta = 0, ea = _i = hi = null, N = e.parent, this.deactivate();
		}
	}
	discard() {
		this.#b(this.#t), this.#C(), this.#i?.resolve();
	}
	commit_writes() {}
	increment(e) {}
	decrement(e) {}
	oncommit(e) {
		(this.#e ??= /* @__PURE__ */ new Map()).set(e, ga?.size ? ga : null);
	}
	ondiscard(e) {
		(this.#t ??= /* @__PURE__ */ new Map()).set(e, ga?.size ? ga : null);
	}
	#b(e) {
		e !== null && e.size !== 0 && (mf(() => {
			for (let [n, r] of e) if (r === null) n(this);
			else {
				var t = di();
				for (let [e, n] of r) t.reverted_values.has(e) && t.reverted_values.set(e, n);
				try {
					n(this);
				} finally {
					N = t.parent;
				}
			}
		}), e.clear());
	}
	settled() {
		return (this.#i ??= rt()).promise;
	}
	static ensure() {
		if (M === null) {
			let t = M = new e();
			li === null && !gi && or(() => {
				t.started || t.flush();
			});
		}
		return M;
	}
	activate() {
		M = this, F = this, aa !== this.id && (aa = null);
	}
	with_view(e) {
		return F === this ? e() : oo(() => (this.activate(), e()));
	}
	get_record(e) {
		return this.records?.get(e);
	}
	mark(e, t, n = null) {
		var r = e.reactions;
		if (r !== null) for (var i = hr(), a = r.length, o = 0; o < a; o++) {
			var s = r[o], c = s.f;
			if (i || s !== K) {
				var l = (c & C) === 0;
				if (lc && c & 131072) {
					if (!this.is_fork) {
						l && k(s, t);
						var u = s;
						ro.size === 0 && or(io), ro.set(u, this);
					}
				} else if (c & 2) {
					l && k(s, t);
					var d = s;
					mi?.delete(d), d.mv !== na && (d.mv = na, this.mark(d, w, n));
				} else if (l) {
					var f = s;
					c & 16 && ha !== null && (k(f, t), ha.add(f)), n === null ? this.schedule(f, t) : (k(f, t), n.push(f));
				}
			}
		}
	}
	schedule(e, t) {
		hi = e, li === this || !this.started && !this.is_fork && e === U || !this.started && !this.is_fork && this.prev === null && this.next === null && F === null ? this.#x(e, t) : (e.f & 2097152 || (t = w), this.#v(e, t));
	}
	#x(e, t) {
		e.f & 2048 || k(e, t), this.#o.push(e);
	}
	#S(e = !1) {
		var t = this.records;
		if (t !== null) {
			this.records = null;
			for (let [n, r] of t) n.f & 16386 || (e && tf(n, r), rf(n));
		}
	}
	#C() {
		if (this.linked) {
			var e = this.prev, t = this.next;
			e === null ? si = t : e.next = t, t === null ? ci = e : t.prev = e, this.linked = !1, this.#S();
		}
	}
};
function ua(e) {
	return da(e);
}
function da(e) {
	var t = gi, n = F === M ? null : F;
	gi = !0;
	try {
		var r;
		for (e && (da(), r = e());;) {
			if (sr(), M === null) return r;
			M.flush();
		}
	} finally {
		gi = t, F = n;
	}
}
function fa() {
	try {
		tr();
	} catch (e) {
		ac(e, hi);
	}
}
var pa = !1, ma = null, ha = null, ga = null;
function _a(e) {
	if ((e.f & 32772) != 4) return !1;
	for (var t = e.b; t !== null; t = t.parent) if (t.is_pending) return t.defer_effect(e), !0;
	return !1;
}
function eo(e, t = null) {
	var n = e.length;
	if (n === 0) return t;
	for (var r = 0; r < n;) {
		var i = e[r++];
		if (!(i.f & 24576) && !M?.is_skipped(i) && !_a(i) && ud(i)) {
			ha = /* @__PURE__ */ new Set();
			var a = cu;
			if (cf(i), i.edges === null && i.first === null && i.nodes === null && i.teardown === null && i.ac === null && nl(i), ha?.size > 0) {
				var o = N;
				t !== null && di(t);
				var s = ga;
				ga = new Map(t);
				try {
					for (let e of ha) {
						if (e.f & 24576 || M?.is_skipped(e)) continue;
						let t = [e], n = e.parent;
						for (; n !== null;) ha.has(n) && (ha.delete(n), t.push(n)), n = n.parent;
						for (let e = t.length - 1; e >= 0; e--) {
							let n = t[e];
							n.f & 24576 || M?.is_skipped(n) || cf(n);
						}
					}
				} finally {
					ga = s, ha?.clear(), N = o;
				}
			}
			if (cu !== a && M !== null && ma !== null) for (let e of ma) {
				var c = M.current.get(e);
				c !== void 0 && c.wv > a && (t ??= /* @__PURE__ */ new Map()).set(e, c);
			}
		}
		ma?.clear();
	}
	return ha = null, t;
}
function to(e, t) {
	for (var n = e.next; n !== null && (n.is_fork || !n.current.has(t));) n = n.next;
	return n;
}
function no(e, t) {
	td(), e.v = t.v, e.wv = t.wv, e.f = t.e ? e.f | pt : e.f & ~pt, e.f & 2 && (e.f |= mt, lr(e));
}
var ro = /* @__PURE__ */ new Map();
function io() {
	ua(() => {
		let e = ro;
		ro = /* @__PURE__ */ new Map();
		for (let [t, n] of e) {
			let e = ao.get(t);
			t.f & 16384 || !(t.f & 10240) && (t.f & 4096 || k(t, w), ud(t) === !1) || po(e);
		}
	});
}
var ao = /* @__PURE__ */ new WeakMap();
function oo(e) {
	var t = F;
	F = null;
	try {
		return e();
	} finally {
		F = t;
	}
}
function so(e, t) {
	if (!(t !== 0 && e.f & 32 && e.wv < t)) {
		k(e, 0);
		for (var n = e.first; n !== null;) so(n, t), n = n.next;
	}
}
function co(e, t) {
	return {
		f: 0,
		v: e,
		reactions: null,
		equals: gn,
		rv: 0,
		wv: 0
	};
}
/*#__NO_SIDE_EFFECTS__*/
function I(e, t) {
	let n = co(e, t);
	return ou(n), n;
}
function lo(e) {
	if (U !== null) {
		var t = U.f;
		(t & 131072 || !W && t & 4194322) && hr() && (q === null || !q.has(e)) && function(e) {
			throw Error("https://svelte.dev/e/state_unsafe_mutation");
		}();
	}
}
function L(e, t) {
	return lo(e), uo(e, t);
}
function uo(e, t) {
	return fo(e, t, ea);
}
function fo(e, t, n = null) {
	var r = e.equals(t) && !(e.f & 8388608), i = P?.get(e);
	if (!r || i !== void 0 && (i.e || !e.equals.call(i, t))) {
		var a = la.ensure();
		(e.f & 67110914) == 2050 && ri(e), a.capture(e, t, r, !1, n), hr() && K !== null && !(K.f & 6240) && function(e) {
			iu !== null && (Y ??= []).push(e);
		}(e);
	} else eu && fi(e);
	return t;
}
function po(e) {
	lo(e), mo(e);
}
function mo(e) {
	uo(e, e.v + 1);
}
function ho(e) {
	return ((eu && e.wv <= tu ? N?.reverted_values.get(e) : void 0) ?? P?.get(e) ?? e).v;
}
function go(e) {
	if (typeof e != "object" || !e || ht in e || gt in e) return e;
	let t = _e(e);
	if (t !== he && t !== ge) return e;
	var n = /* @__PURE__ */ new Map(), r = le(e), i = /* @__PURE__ */ I(0), a = null, o = pu, s = (e) => {
		if (pu === o) return e();
		var t = U, n = pu;
		G(null), mu(o);
		var r = e();
		return G(t), mu(n), r;
	}, c = e;
	r && n.set("length", /* @__PURE__ */ I(e.length, a));
	var l = (e, t) => s(() => {
		var e = t?.writable ? t.value : b, n = /* @__PURE__ */ I(e, a);
		try {
			n.v = go(e);
		} catch {}
		return n;
	});
	return new Proxy(c, {
		defineProperty(e, t, r) {
			"value" in r && r.configurable !== !1 && r.enumerable !== !1 && r.writable !== !1 || function(e) {
				throw Error("https://svelte.dev/e/state_descriptors_fixed");
			}(), lo(i);
			var o = n.get(t);
			return o === void 0 ? s(() => {
				var e = /* @__PURE__ */ I(r.value, a);
				return n.set(t, e), e;
			}) : uo(o, go(r.value)), !0;
		},
		deleteProperty(e, t) {
			lo(i);
			var r = n.get(t);
			if (r === void 0) {
				var a = x(e, t);
				if (a === void 0) return !0;
				r = l(t, a), n.set(t, r);
			} else if (pi(r) === b) return eu && fi(r, i), !0;
			return uo(r, b), mo(i), !0;
		},
		get(r, i, o) {
			if (i === ht) return e;
			var c = n.get(i);
			if (c === void 0) {
				var l = i in r, u = l ? x(r, i) : void 0;
				(!l || u?.writable || !u && U !== null) && (c = s(() => /* @__PURE__ */ I(u ? go(r[i]) : b, a)), n.set(i, c));
			}
			if (c !== void 0) {
				var d = Z(c);
				return d === b ? Reflect.get(t, i, o) : d;
			}
			return Reflect.get(r, i, o);
		},
		getOwnPropertyDescriptor(e, t) {
			this.has?.(e, t);
			var r = Reflect.getOwnPropertyDescriptor(e, t), i = n.get(t);
			if (i === void 0 && r === void 0 && U !== null && (i = l(t, r), n.set(t, i)), i !== void 0) {
				var a = Z(i);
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
		has(e, r) {
			if (r === ht) return !0;
			var i = n.get(r), o = i === void 0 && Reflect.has(e, r);
			return i !== void 0 || (K !== null || U !== null) && (!o || x(e, r)?.writable) ? (i === void 0 && (i = s(() => /* @__PURE__ */ I(o ? go(e[r]) : b, a)), n.set(r, i)), Z(i) !== b || r in t) : o;
		},
		set(e, a, o, c) {
			lo(i);
			var u = n.get(a), d = x(e, a), f = u === void 0 ? d !== void 0 : pi(u) !== b;
			if (!f && d === void 0 && a in e && (!(x(t, a) ?? x(he, a))?.writable || !et(e))) return !0;
			if (r && a === "length") for (var p = o; p < pi(u); p += 1) {
				var m = n.get(p + "");
				m === void 0 && p in e && (m = l(p + "", x(e, p)), n.set(p + "", m)), m !== void 0 && uo(m, b);
			}
			if (u === void 0) (!f || d?.writable) && (u = l(a, d), uo(u, go(o)), n.set(a, u));
			else {
				var h = s(() => go(o));
				uo(u, h);
			}
			if (d?.set && d.set.call(c, o), !f) {
				if (r && typeof a == "string" && function(e) {
					var t = e >>> 0;
					return t !== 0xffffffff && String(t) === e;
				}(a)) {
					var g = n.get("length"), _ = Number(a);
					_ >= pi(g) && uo(g, _ + 1);
				}
				mo(i);
			}
			return !0;
		},
		ownKeys(e) {
			Z(i);
			var t = Reflect.ownKeys(e).filter((e) => {
				var t = n.get(e);
				return t === void 0 || ho(t) !== b;
			});
			for (var [r, a] of n) ho(a) !== b && !tt.call(e, r) && t.push(r);
			return t;
		},
		setPrototypeOf() {
			(function(e) {
				throw Error("https://svelte.dev/e/state_prototype_fixed");
			})();
		}
	});
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/operations.js
var _o, es = nr, ts = nr;
function ns() {
	return document.createTextNode("");
}
function rs() {
	return document.createTextNode("");
}
/*@__NO_SIDE_EFFECTS__*/
function R(e) {
	return es.call(e);
}
/*@__NO_SIDE_EFFECTS__*/
function is(e) {
	return ts.call(e);
}
function z(e, t) {
	if (!T) return /* @__PURE__ */ R(e);
	var n = /* @__PURE__ */ R(E);
	if (n === null) n = hs(E, ns());
	else if (t && fs(n) !== 3) {
		var r = ns();
		return gs(n, r), D(r), r;
	}
	return t && ds(n), D(n), n;
}
function as(e, t = !1) {
	if (!T) {
		var n = /* @__PURE__ */ R(e);
		return n instanceof Comment && ec(n) === "" ? /* @__PURE__ */ is(n) : n;
	}
	if (t) {
		if (fs(E) !== 3) {
			var r = ns();
			return E && gs(E, r), D(r), r;
		}
		ds(E);
	}
	return E;
}
function B(e, t = !1) {
	if (!T) return /* @__PURE__ */ R(e);
	var n = z(e, t);
	return O(e), n;
}
function V(e, t = 1, n = !1) {
	let r = T ? E : e;
	for (var i; t--;) i = r, r = /* @__PURE__ */ is(r);
	if (!T) return r;
	if (n) {
		if (fs(r) !== 3) {
			var a = ns();
			return r === null ? i && function(e, t) {
				e.after(t);
			}(i, a) : gs(r, a), D(a), a;
		}
		ds(r);
	}
	return D(r), r;
}
function os() {
	return ga !== null && (K.f & ot) !== 0;
}
function ss(e, t, n) {
	return t == null || t === "http://www.w3.org/1999/xhtml" ? n ? document.createElement(e, { is: n }) : document.createElement(e) : n ? document.createElementNS(t, e, { is: n }) : document.createElementNS(t, e);
}
function cs() {
	return document.createDocumentFragment();
}
function ls(e = "") {
	return document.createComment(e);
}
function us(e, t, n = "") {
	if (t.startsWith("xlink:")) e.setAttributeNS("http://www.w3.org/1999/xlink", t, n);
	else return e.setAttribute(t, n);
}
function ds(e) {
	if (e.nodeValue.length < 65536) return;
	let t = e.nextSibling;
	for (; t !== null && fs(t) === 3;) t.remove(), e.nodeValue += t.nodeValue, t = e.nextSibling;
}
function fs(e) {
	if (e != null) return e.nodeType;
}
function ps(e) {
	return e.nodeName;
}
function ms(e) {
	return e.lastChild;
}
function hs(e, t) {
	return e.appendChild(t);
}
function gs(e, t) {
	e.before(t);
}
function _s(e) {
	e.remove();
}
function ec(e) {
	return e.nodeValue;
}
function tc(e, t) {
	return e.getAttribute(t);
}
function nc(e, t) {
	return e.hasAttribute(t);
}
function rc(e, t) {
	return document.importNode(e, t);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/error-handling.js
function ic(e) {
	var t = K;
	if (t === null) return e;
	if (!(t.f & 32768) && !(t.f & 4)) throw e;
	ac(e, t);
}
function ac(e, t) {
	if (e === y) throw e;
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
function oc(e, t) {
	var n = K;
	n !== null && n.f & 8192 && (e |= it);
	var r = {
		ctx: A,
		deps: null,
		dv: null,
		edges: null,
		nodes: null,
		f: e | C | 512,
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
		r: gr
	}, i = r;
	if (e & 4) _i === null ? la.ensure().schedule(r, C) : _i.push(r);
	else if (t !== null) {
		try {
			cf(r);
		} catch (e) {
			throw H(r), e;
		}
		i.edges === null && i.teardown === null && i.nodes === null && i.first === i.last && !(i.f & 524288) && (i = i.first, e & 16 && e & 65536 && i !== null && (i.f |= ct));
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
function sc() {
	return U !== null && !W;
}
function cc(e) {
	return oc(4, e);
}
var lc = !1;
function uc(e) {
	la.ensure();
	let t = oc(64 | lt, e);
	return (e = {}) => new Promise((n) => {
		e.outro ? rl(t, () => {
			H(t), n(void 0);
		}) : (H(t), n(void 0));
	});
}
function dc(e, t = 0) {
	return oc(t, e);
}
function fc(e, t = [], n = [], r = []) {
	(function(e, t, n, r) {
		r(t.map(hr() ? ei : ti));
	})(r, t, n, (t) => {
		oc(0, () => {
			e(...t.map(Z));
		});
	});
}
function pc(e, t = 0) {
	return oc(16 | t, e);
}
function mc(e) {
	return oc(32 | lt, e);
}
function hc(e) {
	var t = e.teardown;
	if (t !== null) {
		e.teardown = null;
		let n = eu, r = tu, i = N, a = U;
		nu(!0), G(null);
		try {
			t.call(null);
		} catch (t) {
			ac(t, e.parent);
		} finally {
			nu(n, r), ui(i), G(a);
		}
	}
}
function gc(e, t = !1, n = null) {
	var r = n === null ? e.first : n.next;
	for (n === null && (e.first = e.last = null); r !== null;) {
		var i = r.next;
		r.f & 64 ? (n !== null && nl(r), el(r)) : H(r, t), r = i;
	}
}
function _c(e) {
	for (var t = e.first; t !== null;) {
		var n = t.next;
		t.f & 64 ? (nl(t), el(t)) : t.f & 32 || H(t), t = n;
	}
}
function el(e) {
	e.parent = e.prev = e.next = null, function(e) {
		for (let t = ca.length - 1; t >= 0; t--) e.wv >= ca[t] && sa[t].push(e);
	}(e);
}
function H(e, t = !0) {
	var n = !1;
	try {
		t && e.nodes !== null && e.nodes.end !== null && (tl(e.nodes.start, e.nodes.end), n = !0), e.f |= st, gc(e, t && !n), sf(e);
		var r = e.nodes && e.nodes.t;
		if (r !== null) for (let e of r) e.stop();
		hc(e);
	} finally {}
	e.f ^= st, e.f |= at;
	var i = e.parent;
	i !== null && i.first !== null && nl(e), e.next = e.prev = e.teardown = e.ctx = e.deps = e.dv = e.edges = e.fn = e.nodes = e.ac = e.b = e.r = null;
}
function tl(e, t) {
	for (; e !== null;) {
		var n = e === t ? null : /* @__PURE__ */ is(e);
		_s(e), e = n;
	}
}
function nl(e) {
	var t = e.parent, n = e.prev, r = e.next;
	n !== null && (n.next = r), r !== null && (r.prev = n), t !== null && (t.first === e && (t.first = r), t.last === e && (t.last = n)), e.prev = e.next = null;
}
function rl(e, t, n = !0) {
	var r = [];
	e.f |= 256, il(e, r, !0);
	var i = () => {
		n && H(e), t && t();
	}, a = r.length;
	if (a > 0) {
		var o = N, s = () => {
			if (!--a) {
				var e = N;
				try {
					o && (o.derived_cache?.clear(), ui(o)), i();
				} finally {
					o && ui(e);
				}
			}
		};
		for (var c of r) c.out(s);
	} else i();
}
function il(e, t, n) {
	if (!(e.f & 8192)) {
		e.f ^= it;
		var r = e.nodes && e.nodes.t;
		if (r !== null) for (let e of r) (e.is_global || n) && t.push(e);
		for (var i = e.first; i !== null;) {
			var a = i.next;
			if (!(i.f & 268435520)) {
				var o = !!(i.f & 65536) || !!(i.f & 32) && !!(e.f & 16);
				il(i, t, o ? n : !1);
			}
			i = a;
		}
	}
}
function al(e) {
	if (e.f & 8448) {
		var t = (e.f & ut) === 0;
		t && (e.f &= -257), ol(e, !0, t);
	}
}
function ol(e, t, n) {
	e.f &= ~it, e.f & 6144 && la.ensure().schedule(e, w);
	for (var r = e.first; r !== null;) {
		var i = r.next, a = !!(r.f & 65536) || !!(r.f & 32);
		r.f & 268435776 || ol(r, a ? t : !1, n), r = i;
	}
	var o = e.nodes && e.nodes.t;
	if (n && o !== null) for (let e of o) (e.is_global || t) && e.in();
}
function sl(e, t) {
	if (e.nodes) try {
		for (var n = e.nodes.start, r = e.nodes.end; n !== null;) {
			var i = n === r ? null : /* @__PURE__ */ is(n);
			hs(t, n), n = i;
		}
	} finally {}
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/legacy.js
var cl = null, ll = /* @__PURE__ */ new Set(), ul = /* @__PURE__ */ new Set(), dl = null;
function fl(e) {
	for (var t = 0; t < e.length; t++) ll.add(e[t]);
	for (var n of ul) n(e);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/elements/misc.js
var pl = /* @__PURE__ */ new WeakSet();
function ml() {
	{
		let e = hl;
		dl === null && (dl = e, Node.prototype.addEventListener.call(document, "reset", e, !0), fl(["reset"]));
	}
}
function hl(e) {
	if (!(e.target instanceof HTMLFormElement) || pl.has(e)) return;
	let t = e.target;
	pl.add(e), Promise.resolve().then(function n() {
		if (e.eventPhase !== Event.NONE) setTimeout(n);
		else if (pl.delete(e), !e.defaultPrevented) {
			var r = Reflect.get(HTMLFormElement.prototype, "elements", t);
			for (let e of r) e[an]?.();
		}
	});
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/elements/bindings/shared.js
function gl(e) {
	var t = U, n = K;
	G(null), au(null);
	try {
		return e();
	} finally {
		G(t), au(n);
	}
}
function _l(e, t, n, r = n) {
	e.addEventListener(t, () => {
		(function(e) {
			var t = Node.prototype.getRootNode.call(e);
			t !== document && Node.prototype.addEventListener.call(t, "reset", hl, !0);
		})(e), gl(n);
	});
	let i = e[an];
	e[an] = i ? () => {
		i(), r(!0);
	} : () => r(!0), ml();
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/runtime.js
var eu = !1, tu = 0;
function nu(e, t = cu) {
	eu = e, tu = t;
}
var ru = {
	v: void 0,
	wv: 0,
	e: !1,
	assigned: !1
}, U = null, iu = null, W = !1;
function G(e) {
	U = e;
}
var K = null;
function au(e) {
	K = e;
}
var q = null;
function ou(e) {
	U !== null && (U.f & 2097152 || U.f & 2) && (q ??= /* @__PURE__ */ new Set()).add(e);
}
var J = null, su = null, Y = null, cu = 1, lu = [], X = 1, uu = 1;
function du() {
	return uu - X - (J === null ? 0 : J.length);
}
var fu = 0, pu = 0;
function mu(e) {
	pu = e;
}
var hu = 0, gu = null, _u = 0, ed = 0;
function td() {
	(hu !== 0 || P !== null) && (gu?.clear(), ed++, _u = ra());
}
function nd() {
	hu = 0, gu = null;
}
function rd(e = !1) {
	return e || td(), ++cu;
}
function id(e) {
	return P === null ? (e.f & 2 && ii(e), e.wv) : e.f & 2 ? ai(e).wv : (P.get(e) ?? e).wv;
}
function ad(e, t, n = null) {
	if (e !== null) {
		hu !== 0 && P !== null && (hu += t.length) > 1e5 && (gu ??= /* @__PURE__ */ new Map());
		for (var r = 0; r < t.length; r++) {
			var i = id(e[r]);
			if (ld(n)) return !0;
			if (i !== t[r]) return !1;
		}
	}
	return !0;
}
function od(e, t, n = null, r = null) {
	if (e !== null) for (var i = 0; i < e.length; i++) {
		if (ld(n)) return !1;
		var a = e[i];
		if (a.f & 2) {
			var o = a;
			if (P === null ? ii(a) : o = ai(a), ld(n)) return !1;
			if (o.wv > t) {
				if (o === a ? a.f & 67108864 : !("dv" in o)) return !0;
				if (r === null) r = /* @__PURE__ */ new Set();
				else if (r.has(o)) continue;
				if (od(o.deps, t, n, r)) return !0;
				r.add(o);
			}
		} else if (id(a) > t) return !0;
	}
	return !1;
}
function sd(e) {
	return !!(e.f & 4194320) && F?.get_record(e) || e;
}
function cd(e) {
	var t = e.f & 2 ? e.parent : e;
	return ld(t) ? null : t;
}
function ld(e) {
	return e !== null && !!(e.f & 16384);
}
function ud(e) {
	var t = e.f;
	if (!(t & 6144)) return !1;
	if ((t & 67110912) == 2048) return !0;
	var n = cd(e);
	if (t & 67108864) {
		if (od(e.deps, e.wv, n)) return !0;
	} else {
		var r = sd(e), i = r.deps, a = r.dv;
		if (a === null) return !0;
		if (hu !== 0 && (t & 514) == 2 && P === null) {
			var o = e, s = _u;
			if (o.mv === s) return !1;
			if (!ad(i, a, n)) return !0;
			s === _u && !ld(n) && (o.mv = s);
		} else if (!ad(i, a, n)) return !0;
	}
	return ld(n) || t & 512 && k(e, 0), !1;
}
function dd(e, t, n, r = C) {
	var i = e.reactions;
	if (i !== null && !(q !== null && q.has(e))) for (var a = 0; a < i.length; a++) {
		var o = i[a];
		if (o.f & 2) {
			var s = o;
			if (s.mv === n) continue;
			s.mv = n, dd(s, t, n, w);
		} else t === o && la.ensure().schedule(t, r);
	}
}
var fd = null;
function pd(e) {
	var t = J, n = X, r = su, i = Y, a = U, o = iu, s = q, c = A, l = W, u = pu, d = e.f, f = e.deps;
	X = uu, Y = su = J = null, U = d & 96 ? null : e, q = null, iu = e, dr(e.ctx), W = !1, pu = ++fu;
	var p = fd;
	fd = null;
	try {
		e.f |= dt;
		var m = (0, e.fn)();
		if (e.f |= ot, hd(e, d, m, !1), Y !== null && hr() && !W && uu > X && !(e.f & 6146)) for (var h = ra(), g = 0; g < Y.length; g++) dd(Y[g], e, h);
		return Y !== null && a !== null && a === o && a !== e && (i === null ? i = Y : i.push(...Y)), m;
	} catch (t) {
		var _ = t;
		try {
			_ = ic(t);
		} finally {
			hd(e, d, _, _ === t);
		}
		return _;
	} finally {
		fd?.signal, J !== null && md(J, J.length), f !== null && md(f, du()), e.f ^= dt, uu = X, X = n, J = t, su = r, Y = i, U = a, iu = o, q = s, dr(c), W = l, pu = u, fd = p;
	}
}
function md(e, t) {
	if (X === 1) for (let n = 0; n < t; n++) e[n].rv = 0;
	else for (let n = t - 1; n >= 0; n--) e[n].rv = lu.pop();
}
function hd(e, t, n, r) {
	var i = e.deps, a = uu - X, o = e.dv;
	if (!(e.f & 16384)) {
		if (t & 2 && eu) df(i, a, t, n, r);
		else if (t & 2 && P === null && si !== null && si.next !== null && ef(e, t), J === null && P === null && o !== null && a === i?.length && e.edges === i && !(t & 4194320)) {
			for (var s = 0; s < a; s++) o[s] = i[s].wv;
			o.length !== a && (o.length = a), t & 2 && gd(e, n, r);
		} else _d(e, t, a, n, r);
	}
}
function gd(e, t, n) {
	var r = e.f & ~mt;
	(n || r & 8388608 || !e.equals(t)) && (e.v = t, e.wv = rd(!0), r = n ? r | pt : r & ~pt), e.f = r, lr(e);
}
function _d(e, t, n, r, i) {
	var a = !(t & 4194304) && (t & 32784) != 32784 ? !1 : F !== null && F === M, o = e.deps, s = o, c = du();
	(J !== null || c !== o?.length) && (s = c === 0 ? J : o.slice(0, c).concat(J ?? []));
	var l = (!a && P === null ? e.dv : su) ?? [];
	if (P === null) for (var u = 0; u < n; u++) l[u] = s[u].wv;
	else for (u = 0; u < n; u++) {
		var d = s[u];
		d.f & 2 ? l[u] ??= -1 : l[u] = (P.get(d) ?? d).wv;
	}
	if (P !== null && t & 2) {
		var f = e, p = P.get(f);
		for (a = p !== void 0 && p.wv !== f.wv, u = 0; !a && u < n; u++) d = s[u], a = l[u] !== d.wv || !!(d.f & 6144);
		a || ef(f, t);
	}
	l.length !== n && (l.length = n);
	var m = a || nf(e), h = sc() && !!(e.f & 512), g = e.edges;
	if (a && g !== null) {
		if (J !== null) {
			e.edges = g = g.slice();
			for (d of J) de.call(g, d) || (g.push(d), h && (d.reactions ??= []).push(e));
		}
	} else if (!m && g === o) {
		if (g !== null) for (u = c; u < g.length; u++) of(e, g[u]);
		if (h && J !== null) for (d of J) (d.reactions ??= []).push(e);
		e.edges = s;
	} else {
		var _ = new Set(s);
		if (m) for (var ee = si; ee !== null; ee = ee.next) for (d of ee.records?.get(e)?.deps ?? []) _.add(d);
		var te = m ? Array.from(_) : s;
		for (d of g ?? []) _.delete(d) || of(e, d);
		if (h) for (d of _) (d.reactions ??= []).push(e);
		e.edges = te;
	}
	if (a) {
		var v = F;
		(v.records ??= /* @__PURE__ */ new Map()).set(e, t & 2 ? {
			deps: s,
			dv: l,
			v: r,
			e: i,
			wv: function(e, t, n, r) {
				return e.wv;
			}(e, v, r, i),
			ac: fd
		} : {
			deps: s,
			dv: l,
			ac: fd
		});
	} else e.deps = s, e.dv = l, t & 2 && (gd(e, r, i), F?.records?.delete(e));
}
function ef(e, t) {
	var n = e.dv;
	if (!(n === null || n.length === 0 || t & 67108864)) for (var r, i = si; i !== null; i = i.next) i !== F && !i.records?.has(e) && (r ??= {
		deps: e.deps,
		dv: n.slice(),
		v: e.v,
		wv: e.wv,
		e: (t & pt) !== 0
	}, (i.records ??= /* @__PURE__ */ new Map()).set(e, r));
}
function tf(e, t) {
	if (e.deps = t.deps, e.dv = e.f & 2 ? t.dv.slice() : t.dv, e.f & 2) {
		var n = e;
		n.v = t.v, n.wv = t.wv, n.f = (t.e ? n.f | pt : n.f & ~pt) & ~mt, lr(n);
	}
	e.ac = t.ac ?? null, t.ac = null;
}
function nf(e) {
	for (var t = si; t !== null; t = t.next) if (t.records?.has(e)) return !0;
	return !1;
}
function rf(e) {
	var t = e.edges, n = e.deps;
	if (!(t === n || nf(e))) {
		for (var r of t) n !== null && de.call(n, r) || of(e, r);
		e.edges = n;
	}
}
function af(e, t) {
	var n = e.reactions ??= [];
	de.call(n, t) || n.push(t);
}
function of(e, t) {
	let n = t.reactions;
	if (n !== null) {
		var r = ue.call(n, e);
		if (r !== -1) {
			var i = n.length - 1;
			i === 0 ? n = t.reactions = null : (n[r] = n[i], n.pop());
		}
	}
	if (n === null && t.f & 2 && (J === null || !de.call(J, t))) {
		var a = t;
		a.f & 512 && (a.f ^= 512, mi?.delete(a)), a.v !== b && lr(a), function(e) {
			if (e.effects !== null) for (let t of e.effects) (t.teardown || t.f & 0x8000000) && (t.teardown?.(), t.fn !== null && (t.teardown = S), sf(t), gc(t));
		}(a), sf(a);
	}
}
function sf(e) {
	var t = e.edges;
	if (t !== null) for (var n = 0; n < t.length; n++) of(e, t[n]);
}
function cf(e) {
	var t = e.f;
	if (!(t & 16384)) {
		k(e, 0);
		var n = K;
		K = e;
		try {
			if (t & 16777232 ? _c(e) : gc(e), hc(e), e.f & 16384) return;
			var r = pd(e);
			e.teardown = typeof r == "function" ? r : null, t & 96 || (e.wv = cu);
		} finally {
			K = n;
		}
	}
}
async function lf() {
	await Promise.resolve(), ua();
}
function Z(e) {
	var t = e.f, n = !!(t & 2), r = !1;
	cl?.add(e);
	var i = null, a = !1;
	if (U !== null && !W && !(K !== null && K.f & 16384) && (q === null || !q.has(e))) {
		r = n && !(e.f & 512) && !!(U.f & 512);
		var o = U.deps;
		if (U.f & 2097152) e.rv < X && (X !== 1 && lu.push(e.rv), e.rv = uu++, J === null ? (o === null || o[e.rv - X] !== e) && (J = [e]) : J.push(e)), a = !0;
		else {
			i = U;
			var s = U.edges;
			s !== null && de.call(s, e) || (U.edges = s === null ? [e] : [...s, e]), af(e, U);
		}
	}
	if (eu) {
		var c = ff(e);
		if (c !== void 0) {
			if (c.e) throw c.v;
			return c.v;
		}
	}
	var l;
	if (n) {
		var u = e, d = !(t & 32768) && u.edges === null;
		if (r && (u.f |= 512), !(t & 512) && !d) {
			var f = hu === 0;
			f && (hu = 1, _u = ra());
			try {
				P === null ? ii(u) : l = ai(u);
			} finally {
				f && nd(), r && (oi(u), uf(u));
			}
		} else P === null ? ii(u) : l = ai(u);
		if (l !== void 0 && a) {
			var p = e.rv - X, m = su ??= Array(p + 1), h = m[p];
			h === void 0 ? m[p] = l.wv : h !== l.wv && (m[p] = -1);
		}
	} else P !== null && (l = P.get(e));
	if (i !== null && function(e, t, n) {
		var r = sd(e), i = r.deps;
		r.dv === null || i !== null && de.call(i, t) || (r.deps = i === null ? [t] : [...i, t], r.dv.push(n));
	}(i, e, l === void 0 ? e.wv : l.wv), l !== void 0 && l !== e) {
		if (l.e) throw l.v;
		return l.v;
	}
	if (e.f & 8388608) throw e.v;
	return e.v;
}
function uf(e) {
	if (e.f |= 512, e.edges !== null) for (let t of e.edges) af(t, e), t.f & 2 && !(t.f & 512) && (oi(t), uf(t));
}
function df(e, t, n, r, i) {
	for (var a = 0, o = du(), s = 0; s < t; s++) {
		var c = s < o ? e[s] : J[s - o];
		a = Math.max(a, pf(c));
	}
	ru = {
		v: r,
		wv: a,
		e: i,
		assigned: (n & mt) !== 0
	};
}
function ff(e) {
	var t = e.wv > tu ? void 0 : N?.reverted_values.get(e);
	if (!(e.f & 2)) return t;
	var n = e, r = (N ?? di()).derived_cache ??= /* @__PURE__ */ new Map(), i = r.get(n);
	if (i !== void 0) return i;
	var a = t ?? P?.get(n), o = a === void 0 ? (n.f & mt) !== 0 : a.assigned, s = a === void 0 && !o ? n.dv : null, c = n.deps ?? [], l = o || s !== null, u = s?.length ?? c.length;
	a ??= {
		v: n.v,
		wv: n.wv,
		e: (n.f & pt) !== 0,
		assigned: (n.f & mt) !== 0
	};
	for (var d = 0; l && d < u; d++) {
		var f = pf(c[d]);
		l = s === null ? f <= a.wv : f === s[d];
	}
	return l ? i = a : (ri(n), i = ru, a.wv < i.wv && !a.e && !i.e && n.equals.call(a, i.v) && (i.wv = a.wv)), r.set(n, i), i;
}
function pf(e) {
	return (ff(e) ?? P?.get(e) ?? e).wv;
}
function mf(e) {
	var t = W;
	try {
		return W = !0, e();
	} finally {
		W = t;
	}
}
[.../* @__PURE__ */ "allowfullscreen.async.autofocus.autoplay.checked.controls.default.disabled.formnovalidate.indeterminate.inert.ismap.loop.multiple.muted.nomodule.novalidate.open.playsinline.readonly.required.reversed.seamless.selected.webkitdirectory.defer.disablepictureinpicture.disableremoteplayback".split(".")];
var hf = ["touchstart", "touchmove"];
function gf(e) {
	return hf.includes(e);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/elements/events.js
var _f = Symbol("events"), ep = Symbol("propagation stopped at");
function tp(e, t, n, r = {}) {
	var i = gr != null;
	function a(...e) {
		if (i) return gl(() => n?.apply(this, e));
		var a = e[0];
		if (r.capture || cp.call(t, a), r.capture || a[ep] !== t) return gl(() => n?.call(this, a));
	}
	return function(e, t, n, r) {
		e.addEventListener(t, n, r);
	}(t, e, a, r), a;
}
function np(e, t, n, r, i) {
	var a = {
		capture: r,
		passive: i
	}, o = tp(e, t, n, a);
	gr == null && (t === document.body || t === window || t === document || typeof HTMLMediaElement < "u" && t instanceof HTMLMediaElement) && function(e) {
		let t = oc(0, null);
		return k(t, 0), t.teardown = e, t;
	}(() => {
		{
			let n = t, r = e, i = o, s = a;
			n.removeEventListener(r, i, s);
		}
	});
}
function rp(e, t, n) {
	(t[_f] ??= {})[e] = n;
}
var ip = /* @__PURE__ */ new Map();
function ap(e) {
	var t = /* @__PURE__ */ new Set(), n = (n) => {
		for (var r = 0; r < n.length; r++) {
			var i = n[r];
			if (dl !== null && i === "reset") for (let t of [e, Node.prototype.getRootNode.call(e)]) Node.prototype.addEventListener.call(t, i, dl, !0);
			else if (!t.has(i)) {
				t.add(i);
				var a = gf(i);
				for (let t of [e, document]) {
					var o = ip.get(t);
					o === void 0 && (o = /* @__PURE__ */ new Map(), ip.set(t, o));
					var s = o.get(i);
					s === void 0 ? (Node.prototype.addEventListener.call(t, i, cp, { passive: a }), o.set(i, 1)) : o.set(i, s + 1);
				}
			}
		}
	};
	return n(fe(ll)), ul.add(n), () => {
		for (var r of t) for (let t of [e, document]) {
			var i = ip.get(t), a = i.get(r);
			--a == 0 ? (Node.prototype.removeEventListener.call(t, r, cp), i.delete(r), i.size === 0 && ip.delete(t)) : i.set(r, a);
		}
		ul.delete(n);
	};
}
var op = null, sp = !1;
function cp(e) {
	var t = this, n = e.cancelBubble;
	if (!(n && e[ep] === t)) {
		n || delete e[ep];
		var r = t.ownerDocument, i = e.type, a = e.composedPath?.() || [], o = a[0] || e.target;
		op = e, sp || (sp = !0, setTimeout(() => {
			sp = !1, op = null;
		}));
		var s = 0, c = op === e && e[_f];
		if (c) {
			var l = a.indexOf(c);
			if (l !== -1 && (t === document || t === window)) {
				e[_f] = t;
				return;
			}
			var u = a.indexOf(t);
			if (u === -1) return;
			l <= u && (s = l);
		}
		if ((o = a[s] || e.target) !== t) {
			pe(e, "currentTarget", {
				configurable: !0,
				get() {
					return o || r;
				}
			});
			var d = U, f = K;
			G(null), au(null);
			try {
				for (var p, m = []; o !== null && o !== t;) {
					try {
						var h = o[_f]?.[i];
						h == null || o.disabled && e.target !== o || h.call(o, e);
					} catch (e) {
						p ? m.push(e) : p = e;
					}
					if (e.cancelBubble) {
						n || (e[ep] = t);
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
				o = null, e[_f] = t, delete e.currentTarget, G(d), au(f);
			}
		}
	}
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/reconciler.js
var lp = globalThis?.window?.trustedTypes && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", { createHTML: (e) => e });
function up(e) {
	var t, n = ss("template");
	return function(e, t) {
		e.innerHTML = t;
	}(n, (t = e.replaceAll("<!>", "<!---->"), lp?.createHTML(t) ?? t)), n.content;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/template.js
function Q(e, t) {
	var n = K;
	n.nodes === null && (n.nodes = {
		start: e,
		end: t,
		a: null,
		t: null
	});
}
/*#__NO_SIDE_EFFECTS__*/
function dp(e, t) {
	var n = !!(t & 1), r, i = !e.startsWith("<!>");
	return () => {
		if (T) return Q(E, null), E;
		r === void 0 && (r = up(i ? e : "<!>" + e), n || (r = /* @__PURE__ */ R(r)));
		var t = rc(r, !0);
		return n ? Q(/* @__PURE__ */ R(t), ms(t)) : Q(t, t), t;
	};
}
/*#__NO_SIDE_EFFECTS__*/
function fp(e, t, n = "svg") {
	var r = !e.startsWith("<!>"), i = !!(t & 1), a = `<${n}>${r ? e : "<!>" + e}</${n}>`, o;
	return () => {
		if (T) return Q(E, null), E;
		if (!o) {
			var e = /* @__PURE__ */ R(up(a));
			if (i) for (o = cs(); /* @__PURE__ */ R(e);) hs(o, /* @__PURE__ */ R(e));
			else o = /* @__PURE__ */ R(e);
		}
		var t = rc(o, !0);
		return i ? Q(/* @__PURE__ */ R(t), ms(t)) : Q(t, t), t;
	};
}
/*#__NO_SIDE_EFFECTS__*/
function pp(e, t) {
	return /* @__PURE__ */ fp(e, t, "svg");
}
function mp() {
	if (T) return Q(E, null), E;
	var e = cs(), t = ls(""), n = rs();
	return hs(e, t), hs(e, n), Q(t, n), e;
}
function hp(e, t) {
	if (T) {
		var n = K;
		n.f & 32768 && n.nodes.end !== null || (n.nodes.end = E), fn();
	} else e !== null && gs(e, t);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/reactivity/create-subscriber.js
function gp(e) {
	let t = 0, n = co(0), r;
	return () => {
		sc() && (Z(n), dc(() => (t === 0 && (r = mf(() => e(() => po(n)))), t += 1, () => {
			or(() => {
				--t === 0 && (r?.(), r = void 0, po(n));
			});
		})));
	};
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/blocks/boundary.js
var _p = ct | lt, em = !1, tm = class {
	parent;
	is_pending = !1;
	transform_error;
	#e;
	#t = T ? E : null;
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
			var t = K;
			t.b = this, t.f |= 128, n(e);
		}, this.parent = K.b, this.transform_error = r ?? this.parent?.transform_error ?? ((e) => e), this.#i = pc(() => {
			if (T) {
				let e = hn(this.#t);
				if (fn(), e.startsWith("[?")) {
					let t = JSON.parse(e.slice(2));
					this.#d(t);
				} else this.#u();
			} else this.#m();
		}, _p), T && (this.#e = E);
	}
	#u() {
		var e = T;
		try {
			this.#a = mc(() => this.#r(this.#e));
		} catch (t) {
			e && ln(!0), this.error(t);
		}
	}
	#d(e) {
		let t = mf(() => this.#n.failed), { reset: n, invoke_onerror: r } = this.#f(e);
		or(r), t && (this.#s = mc(() => {
			t(this.#e, () => e, () => n);
		}));
	}
	#f(e) {
		var t = !1, n = !1;
		let r = () => {
			this.#p() || (t ? cn() : (t = !0, n && rr(), this.#s !== null && rl(this.#s, () => {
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
					ac(e, this.#i && this.#i.parent);
				}
			}
		};
	}
	#p() {
		return (this.#i.f & (at | st)) !== 0;
	}
	#m() {
		try {
			this.local_pending_count = 0, this.#a = mc(() => {
				this.#r(this.#e);
			}), la.ensure();
		} catch (e) {
			this.error(e);
		}
	}
	defer_effect(e) {
		this.#l.push(e);
	}
	#h(e) {
		var t = K, n = U, r = A;
		au(this.#i), G(this.#i), dr(this.#i.ctx);
		try {
			return la.ensure().with_view(e);
		} finally {
			au(t), G(n), dr(r);
		}
	}
	is_ready(e) {
		return e.is_boundary_ready(this.#a);
	}
	reveal() {
		if (this.is_pending = !1, this.#o && rl(this.#o, () => {
			this.#o = null;
		}), this.#c) try {
			gs(this.#e, this.#c), this.#c = null;
		} finally {}
	}
	queue_effects(e) {
		for (let t of this.#l) k(t, C), e.push(t);
		this.#l.length = 0;
	}
	update_effect_pending(e) {}
	error(e) {
		if (e === y || !em || !mf(() => this.#n.onerror || this.#n.failed)) throw e;
		this.#g(e);
	}
	#g(e) {
		if (!em) return;
		this.#a &&= (H(this.#a), null), this.#o &&= (H(this.#o), null), this.#s &&= (H(this.#s), null), T && (D(this.#t), pn(), D(mn()));
		let t = mf(() => this.#n.failed), n = (e) => {
			if (this.#p()) return;
			let { reset: n, invoke_onerror: r } = this.#f(e);
			r(), t && !this.#p() && (this.#s = this.#h(() => {
				try {
					return mc(() => {
						var r = K;
						r.b = this, r.f |= 128, t(this.#e, () => e, () => n);
					});
				} catch (e) {
					return ac(e, this.#i.parent), null;
				}
			}));
		};
		or(() => {
			if (!this.#p()) {
				var t;
				try {
					t = this.transform_error(e);
				} catch (e) {
					ac(e, this.#i && this.#i.parent);
					return;
				}
				typeof t == "object" && t && typeof t.then == "function" ? t.then(n, (e) => ac(e, this.#i && this.#i.parent)) : n(t);
			}
		});
	}
};
function $(e, t) {
	var n = t == null ? "" : typeof t == "object" ? `${t}` : t;
	n !== (e[rn] ??= ec(e)) && (e[rn] = n, function(e, t) {
		e.nodeValue = t;
	}(e, `${n}`));
}
function nm(e, t) {
	var n = un;
	dn(!1);
	try {
		return rm(e, t);
	} finally {
		dn(n);
	}
}
function rm(e, { target: t, anchor: n, props: r = {}, events: i, context: a, intro: o = !0, transformError: s, renderer: c }) {
	var l = void 0, u = uc(() => {
		var o = n ?? hs(t, rs());
		new tm(o, { pending: () => {} }, (t) => {
			fr({});
			var n = A;
			if (a && (n.c = a), i && (r.$$events = i), T && Q(t, null), l = e(t, r) || mr(), T && (K.nodes.end = E, E === null || fs(E) !== 8 || ec(E) !== "]")) throw sn(), y;
			pr();
		}, s);
		var u = c ? null : ap(t);
		return () => {
			if (u?.(), o !== n) {
				var e = o.parentNode;
				e && function(e, t) {
					return e.removeChild(t);
				}(e, o);
			}
		};
	});
	return im.set(l, u), l;
}
var im = /* @__PURE__ */ new WeakMap(), am = class {
	anchor;
	#e = /* @__PURE__ */ new Map();
	#t = /* @__PURE__ */ new Map();
	#n = /* @__PURE__ */ new Map();
	#r = /* @__PURE__ */ new Set();
	#i = !0;
	#a = null;
	#o = null;
	constructor(e, t = !0) {
		this.anchor = e, this.#i = t, this.#a = gr;
	}
	#s(e, t) {
		if (this.#e.has(t)) {
			if (e && t.is_skipped(e)) k(e, C), this.#c(t);
			else try {
				var n = this.#e.get(t), r = this.#t.get(n);
				if (r) al(r), this.#r.delete(n);
				else {
					var i = this.#n.get(n);
					i && (this.#t.set(n, i.effect), this.#n.delete(n), _s(ms(i.fragment)), gs(this.anchor, i.fragment), r = i.effect, r.f &= ~ut, al(r));
				}
				this.#c(t);
				for (let [e, t] of this.#t) {
					if (e === n || this.#r.has(e)) continue;
					let i = () => {
						if (Array.from(this.#e.values()).includes(e)) {
							var n = cs();
							sl(t, n), t.f |= ut, al(t), hs(n, rs()), this.#n.set(e, {
								effect: t,
								fragment: n
							});
						} else H(t);
						this.#r.delete(e), this.#t.delete(e);
					};
					this.#i || !r ? (this.#r.add(e), rl(t, i, !1)) : i();
				}
			} finally {}
		}
	}
	#c = (e) => {
		for (let t of this.#e.keys()) t !== e && t.linked || this.#e.delete(t);
		let t = Array.from(this.#e.values());
		for (let [e, n] of this.#n) t.includes(e) || (H(n.effect), this.#n.delete(e));
	};
	ensure(e, t) {
		var n = M, r = os();
		if (t && !this.#t.has(e) && !this.#n.has(e)) {
			if (r) {
				var i = cs(), a = rs();
				hs(i, a);
				var o = mc(() => t(a));
				o.f |= ut, n.unskip_new_effect(o), this.#n.set(e, {
					effect: o,
					fragment: i
				});
			} else this.#t.set(e, mc(() => t(this.anchor)));
		}
		if (this.#e.set(n, e), T && (this.anchor = E), r) {
			for (let [t, r] of this.#t) t === e ? n.unskip_effect(r) : n.skip_effect(r);
			for (let [t, r] of this.#n) t === e ? n.unskip_effect(r.effect) : n.skip_effect(r.effect);
			this.#o ??= this.#s.bind(this, K), n.oncommit(this.#o), n.ondiscard(this.#c);
		} else if (this.#s(null, n), n !== null && n.has_skipped_branches) {
			var s = this.#t.get(e);
			s !== void 0 && n.unskip_effect(s);
		}
	}
};
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/blocks/if.js
function om(e, t, n = !1) {
	var r;
	T && (r = E, fn());
	var i = new am(e);
	function a(e, t) {
		if (T) {
			var n = hn(r);
			if (e !== parseInt(n.substring(1))) {
				var a = mn();
				D(a), i.anchor = a, ln(!1), i.ensure(e, t), ln(!0);
				return;
			}
		}
		i.ensure(e, t);
	}
	pc(() => {
		var e = !1;
		t((t, n = 0) => {
			e = !0, a(n, t);
		}), e || a(-1, null);
	}, n ? ct : 0);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/blocks/svelte-component.js
function sm(e, t, n) {
	var r;
	T && (r = E, fn());
	var i = new am(e);
	pc(() => {
		var e = t() ?? null;
		if (T && hn(r) === "[" != (e !== null)) {
			var a = mn();
			D(a), i.anchor = a, ln(!1), i.ensure(e, e && ((t) => n(t, e))), ln(!0);
		} else i.ensure(e, e && ((t) => n(t, e)));
	}, ct);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/elements/attributes.js
var cm = Symbol("is custom element"), lm = Symbol("is html"), um = on ? "link" : "LINK";
function dm(e) {
	if (T) {
		var t = !1, n = () => {
			if (!t) {
				if (t = !0, nc(e, "value")) {
					var n = e.value, r = /^(email|number|password|search|tel|text|url)$/.test(e.type);
					r && (e.value = n), pm(e, "value", null), r || (e.value = n);
				}
				if (nc(e, "checked")) {
					var i = e.checked;
					pm(e, "checked", null), e.checked = i;
				}
			}
		};
		e[an] = n, or(n), ml();
	}
}
function fm(e, t, n) {
	var r = mm(e);
	t in r && r[t] === n || (r[t] = n, e[t] = n);
}
function pm(e, t, n, r) {
	var i = mm(e);
	if (!(T && (i[t] = tc(e, t), t === "src" || t === "srcset" || t === "href" && ps(e) === um))) {
		var a = i[t];
		a !== (i[t] = n) && (n == null ? function(e, t) {
			e.removeAttribute(t);
		}(e, t) : typeof n != "string" && gm(e).has(t) ? e[t] = n : (!T || typeof n != "number" && typeof n != "boolean" || a !== String(n)) && us(e, t, n));
	}
}
function mm(e) {
	return e[en] ??= {
		[cm]: ps(e).includes("-"),
		[lm]: gr == null && e.namespaceURI === "http://www.w3.org/1999/xhtml"
	};
}
var hm = /* @__PURE__ */ new Map();
function gm(e) {
	var t = tc(e, "is"), n = t || ps(e), r = hm.get(n);
	if (r) return r;
	r = /* @__PURE__ */ new Set(), customElements && (t || n.includes("-")) && !customElements.get(t || n.toLowerCase()) || hm.set(n, r);
	for (var i, a = e, o = Element.prototype; o !== a;) {
		for (var s in i = me(a)) i[s].set && s !== "innerHTML" && s !== "textContent" && s !== "innerText" && r.add(s);
		a = _e(a);
	}
	return r;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/elements/bindings/input.js
function _m(e, t, n = t) {
	var r = /* @__PURE__ */ new WeakSet();
	_l(e, "input", async (i) => {
		var a = i ? e.defaultValue : e.value;
		if (a = eh(e) ? th(a) : a, n(a), M !== null && r.add(M), await lf(), a !== (a = t())) {
			var o = e.selectionStart, s = e.selectionEnd, c = e.value.length;
			if (e.value = a ?? "", s !== null) {
				var l = e.value.length;
				o === s && s === c && l > c ? (e.selectionStart = l, e.selectionEnd = l) : (e.selectionStart = o, e.selectionEnd = Math.min(s, l));
			}
		}
	}), (T && e.defaultValue !== e.value || mf(t) == null && e.value) && (n(eh(e) ? th(e.value) : e.value), M !== null && r.add(M)), dc(() => {
		var n = t();
		e === document.activeElement && r.has(F) || eh(e) && n === th(e.value) || (e.type !== "date" || n || e.value) && n !== e.value && (e.value = n ?? "");
	});
}
function eh(e) {
	var t = e.type;
	return t === "number" || t === "range";
}
function th(e) {
	return e === "" ? null : +e;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/elements/bindings/this.js
function nh(e, t) {
	return e === t || e?.[ht] === t;
}
function rh(e = mr(), t, n, r) {
	var i = A.r, a = K;
	return function(e) {
		return oc(4, e);
	}(() => {
		var o, s;
		return dc(() => {
			o = s, s = r?.() || [], mf(() => {
				nh(n(...s), e) || (t(e, ...s), o && nh(n(...o), e) && t(null, ...o));
			});
		}), () => {
			let r = a;
			for (; r !== i && r.parent !== null && r.parent.f & 33554432;) r = r.parent;
			let o = () => {
				s && nh(n(...s), e) && t(null, ...s);
			}, c = r.teardown;
			r.teardown = () => {
				o(), c?.();
			};
		};
	}), e;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/store/utils.js
function ih(e, t, n) {
	if (e == null) return t(void 0), n && n(void 0), S;
	let r = mf(() => e.subscribe(t, n));
	return r.unsubscribe ? () => r.unsubscribe() : r;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/store/shared/index.js
var ah = [];
function oh(e, t = S) {
	let n = null, r = /* @__PURE__ */ new Set();
	function i(t) {
		if (_n(e, t) && (e = t, n)) {
			let t = !ah.length;
			for (let t of r) t[1](), ah.push(t, e);
			if (t) {
				for (let e = 0; e < ah.length; e += 2) ah[e][0](ah[e + 1]);
				ah.length = 0;
			}
		}
	}
	function a(t) {
		i(t(e));
	}
	return {
		set: i,
		update: a,
		subscribe: function(o, s = S) {
			let c = [o, s];
			return r.add(c), r.size === 1 && (n = t(i, a) || S), o(e), () => {
				if (r.delete(c), r.size === 0 && n) {
					let e = n;
					n = null, e();
				}
			};
		}
	};
}
function sh(e) {
	let t;
	return ih(e, (e) => t = e)(), t;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/reactivity/props.js
var ch = {
	get(e, t) {
		let n = e.props.length;
		for (; n--;) {
			let r = e.props[n];
			if (nt(r) && (r = r()), typeof r == "object" && r && t in r) return r[t];
		}
	},
	set(e, t, n) {
		let r = e.props.length;
		for (; r--;) {
			let i = e.props[r];
			nt(i) && (i = i());
			let a = x(i, t);
			if (a && a.set) return a.set(n), !0;
		}
		return !1;
	},
	getOwnPropertyDescriptor(e, t) {
		let n = e.props.length;
		for (; n--;) {
			let r = e.props[n];
			if (nt(r) && (r = r()), typeof r == "object" && r && t in r) {
				let e = x(r, t);
				return e && !e.configurable && (e.configurable = !0), e;
			}
		}
	},
	has(e, t) {
		if (t === ht || t === _t) return !1;
		for (let n of e.props) if (nt(n) && (n = n()), n != null && t in n) return !0;
		return !1;
	},
	ownKeys(e) {
		let t = [];
		for (let n of e.props) if (nt(n) && (n = n()), n) {
			for (let e in n) t.includes(e) || t.push(e);
			for (let e of Object.getOwnPropertySymbols(n)) t.includes(e) || t.push(e);
		}
		return t;
	}
};
function lh(...e) {
	return new Proxy({ props: e }, ch);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/store/index-client.js
function uh(e) {
	let t, n = gp((n) => {
		let r = !1, i = ih(e, (e) => {
			t = e, r && n();
		});
		return r = !0, i;
	});
	function r() {
		return sc() ? (n(), t) : sh(e);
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
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/disclose-version.js
(function() {
	if (_o === void 0) {
		_o = window;
		var e = Element.prototype, t = Node.prototype, n = Text.prototype;
		es = x(t, "firstChild").get, ts = x(t, "nextSibling").get, et(e) && (e[tn] = void 0, e[en] = null, e[nn] = void 0, e.__e = void 0), et(n) && (n[rn] = void 0);
	}
})(), typeof window < "u" && ((globalThis.__svelte ??= {}).v ??= /* @__PURE__ */ new Set()).add("5");
// packages/ui-kit/src/overlay/history-overlay.ts
var dh = Symbol("overlay-lifecycle"), fh = /* @__PURE__ */ dp("<div class=\"flex flex-col items-center gap-3 p-4 text-center\"><p class=\"text-body-medium text-error\" role=\"alert\"> </p> <button type=\"button\" class=\"ui-btn ui-btn-outlined\"> </button></div>");
function ph(e, t) {
	fr(t, !0);
	let n = (e, n) => t.controller?.translatePlugin("host-ui", e) ?? n;
	var r = fh(), i = z(r), a = B(i, !0), o = V(i, 2), s = B(o, !0);
	O(r), fc((e, t) => {
		$(a, e), $(s, t);
	}, [() => n("pluginScreen.failed", "Plugin screen failed to load"), () => n("pluginScreen.retry", "Reload")]), rp("click", o, function(...e) {
		t.retry?.apply(this, e);
	}), hp(e, r), pr();
}
fl(["click"]);
// packages/ui-kit/src/plugin-screen/MountableSvelteHost.svelte
var mh = /* @__PURE__ */ dp("<div class=\"flex h-full min-h-0 w-full flex-1 flex-col overflow-hidden\"><!></div>");
function hh(e, t) {
	fr(t, !0), function(e, t) {
		return function(e, t) {
			return e === null && function(e) {
				throw Error("https://svelte.dev/e/lifecycle_outside_component");
			}({ name: t }), e.c ??= new Map(ur(e) || void 0);
		}(A, "setContext").set(e, t), t;
	}(dh, mf(() => sh(t.propsStore)).overlayParent);
	let n = /* @__PURE__ */ j(() => t.component), r = /* @__PURE__ */ j(() => uh(t.propsStore).current);
	var i = mh();
	(function(e, t, n, r) {
		em = !0, new tm(e, t, n, r);
	})(z(i), {
		onerror: (e) => {
			console.error("[MountableSvelteHost] render failed:", e), t.onFailure?.(e);
		},
		failed: (e, t = S, n = S) => {
			ph(e, {
				get controller() {
					return Z(r).controller;
				},
				get retry() {
					return n();
				}
			});
		}
	}, (e) => {
		var t = mp();
		sm(as(t), () => Z(n), (e, t) => {
			t(e, lh(() => Z(r)));
		}), hp(e, t);
	}), O(i), hp(e, i), pr();
}
// packages/ui-kit/src/plugin-screen/mountable-svelte.ts
function gh(e) {
	return {
		[ne]: !0,
		mount(t, n, r) {
			let i = !1, a = oh({ ...n }), o = function(e, t) {
				return nm(e, t);
			}(hh, {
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
						let n = im.get(e);
						return n ? (im.delete(e), n(t)) : Promise.resolve();
					}(o).catch((e) => console.error("[MountableSvelteHost] unmount failed:", e));
				}
			};
		}
	};
}
// packages/ui-kit/src/i18n/plugin-text.ts
function _h(e, t, n, r, i) {
	let a = n["zh-cn"]?.[r] ?? n.en?.[r] ?? String(r);
	if (!e) return te(a, i);
	let o = e.translatePlugin(t, r, i);
	return o === r ? te(a, i) : o;
}
// packages/ui-kit/src/plugin-screen/import-tab-props.ts
async function eg(e, t, n, r) {
	let i = await e.previewWithSlot(t, n);
	return !i && e.state.errorMessage && r.actions.notify(e.state.errorMessage, "error"), i;
}
// packages/plugins/source-cqut/server/definition.ts
var tg = {
	pluginId: "source-cqut",
	proxy: {
		action: "preview",
		domains: ["cqut.edu.cn"]
	}
}, ng = "liangjiang", rg = (e) => e.map(([e, t], n) => ({
	index: n + 1,
	startTime: e,
	endTime: t
})), ig = {
	huaxi: rg([
		["08:20", "09:05"],
		["09:15", "10:00"],
		["10:20", "11:05"],
		["11:15", "12:00"],
		["14:00", "14:45"],
		["14:55", "15:40"],
		["16:00", "16:45"],
		["16:55", "17:40"],
		["19:00", "19:45"],
		["19:50", "20:35"]
	]),
	liangjiang: rg([
		["08:30", "09:15"],
		["09:25", "10:10"],
		["10:30", "11:15"],
		["11:25", "12:10"],
		["14:20", "15:05"],
		["15:15", "16:00"],
		["16:20", "17:05"],
		["17:15", "18:00"],
		["19:00", "19:45"],
		["19:50", "20:35"]
	])
};
function ag(e) {
	return _({
		campusId: {
			type: "select",
			presentation: "radio",
			title: () => e("import.html.confirm.campusPeriodTitle"),
			description: () => e("import.html.confirm.campusPeriodHint"),
			default: ng,
			required: !0,
			options: [{
				value: "liangjiang",
				label: () => e("import.html.campus.liangjiang")
			}, {
				value: "huaxi",
				label: () => e("import.html.campus.huaxi")
			}]
		},
		termStartDate: {
			type: "date",
			title: () => e("import.html.confirm.termStartLabel"),
			description: () => e("import.html.confirm.termStartHint"),
			required: !0
		}
	});
}
var og = {
	"zh-cn": {
		"plugin.name": "CQUT-Timetable",
		"plugin.description": "在线课表及正方教务导入支持",
		"import.online.tab.title": "知行理工",
		"import.online.tab.supporting": "输入知行理工账号密码，获取在线课表",
		"import.online.field.username.title": "账号",
		"import.online.field.username.placeholder": "请输入工号 / 学号",
		"import.online.field.password.title": "密码",
		"import.online.field.password.placeholder": "请输入密码",
		"import.online.error.credentials": "请输入学号与密码",
		"import.online.notify.connecting": "正在连接知行理工…",
		"import.online.error.authFailed": "教务认证失败，请检查学号与密码",
		"import.html.tab.title": "教务 HTML",
		"import.html.tab.supporting": "从教务系统导出的 HTML 课表文件导入",
		"import.html.error.invalidFile": "请选择有效的 HTML 课表文件",
		"import.online.offline": "当前处于离线模式，无法连接知行理工",
		"import.online.intro": "请输入知行理工账号密码以获取在线课表。",
		"import.online.attribution": "导入后课表保存在本地；如需更新，请重新导入。",
		"import.online.accountLabel": "工号 / 学号",
		"import.online.password.hide": "隐藏密码",
		"import.online.password.show": "显示密码",
		"import.online.submit.loading": "获取中…",
		"import.online.submit": "从此账号导入课表",
		"import.html.intro": "选择教务系统导出的 HTML 课表文件。",
		"import.html.campus.liangjiang": "两江校区",
		"import.html.campus.huaxi": "花溪校区",
		"import.html.submit.loading": "解析中…",
		"import.html.submit": "选择 HTML 文件",
		"import.html.field.file.title": "选择 HTML 文件",
		"import.html.field.file.description": "请选择从 CQUT 教务系统导出的 HTML 课表文件",
		"import.html.confirm.campusPeriodTitle": "节次时间",
		"import.html.confirm.campusPeriodHint": "课表对应的校区（决定节次时间）",
		"import.html.confirm.termStartLabel": "学期起始日期",
		"import.html.confirm.termStartHint": "HTML 导入需要指定本学期第一周的周一日期。",
		"import.html.error.termStartRequired": "请选择学期起始日期",
		"import.html.error.tableNotFound": "未找到教务课表表格结构",
		"import.html.error.noCourses": "HTML 中未找到可导入的课程数据",
		"import.html.timetableDefaultName": "导入的 HTML 课表",
		"import.online.error.network": "网络连接失败，请稍后重试",
		"import.online.error.upstream": "教务系统暂时不可用，请稍后重试",
		"import.online.error.rateLimited": "请求过于频繁，请稍后再试",
		"import.online.error.validation": "请求参数无效，请检查账号与密码",
		"import.online.error.dataFormat": "教务返回数据格式异常",
		"timetable.defaultName": "重庆理工大学课表",
		"timetable.studentSuffix": "的课表"
	},
	en: {
		"plugin.name": "CQUT Timetable",
		"plugin.description": "Online timetable and ZF educational system import support",
		"import.online.tab.title": "CQUT Online",
		"import.online.tab.supporting": "Sign in with CQUT credentials to fetch your timetable",
		"import.online.field.username.title": "Account",
		"import.online.field.username.placeholder": "Student or staff ID",
		"import.online.field.password.title": "Password",
		"import.online.field.password.placeholder": "Enter password",
		"import.online.error.credentials": "Enter student ID and password",
		"import.online.notify.connecting": "Connecting to CQUT…",
		"import.online.error.authFailed": "Authentication failed. Check your credentials",
		"import.html.tab.title": "Academic HTML",
		"import.html.tab.supporting": "Import an HTML timetable export file",
		"import.html.error.invalidFile": "Choose a valid HTML timetable file",
		"import.online.offline": "You are offline and cannot connect to CQUT",
		"import.online.intro": "Enter your CQUT credentials to fetch your online timetable.",
		"import.online.attribution": "Imported timetables are stored offline. Import again to update.",
		"import.online.accountLabel": "Student or staff ID",
		"import.online.password.hide": "Hide password",
		"import.online.password.show": "Show password",
		"import.online.submit.loading": "Fetching…",
		"import.online.submit": "Import from this account",
		"import.html.intro": "Choose an HTML timetable file exported from the academic system.",
		"import.html.campus.liangjiang": "Liangjiang campus",
		"import.html.campus.huaxi": "Huaxi campus",
		"import.html.submit.loading": "Parsing…",
		"import.html.submit": "Choose HTML file",
		"import.html.field.file.title": "Choose HTML file",
		"import.html.field.file.description": "Select an HTML timetable file exported from the academic system.",
		"import.html.confirm.campusPeriodTitle": "Period times",
		"import.html.confirm.campusPeriodHint": "Campus for this timetable (determines period times).",
		"import.html.confirm.termStartLabel": "Term start date",
		"import.html.confirm.termStartHint": "HTML import requires the Monday date of the first week of this term.",
		"import.html.error.termStartRequired": "Choose the term start date",
		"import.html.error.tableNotFound": "Timetable table structure was not found in the HTML",
		"import.html.error.noCourses": "No importable course data was found in the HTML",
		"import.html.timetableDefaultName": "Imported HTML timetable",
		"import.online.error.network": "Network error. Try again later.",
		"import.online.error.upstream": "The academic system is unavailable. Try again later.",
		"import.online.error.rateLimited": "Too many requests. Try again later.",
		"import.online.error.validation": "Invalid request. Check your account and password.",
		"import.online.error.dataFormat": "Unexpected response from the academic system.",
		"timetable.defaultName": "CQUT Timetable",
		"timetable.studentSuffix": "'s timetable"
	}
};
function sg(e, t, n = "import.online.error.authFailed") {
	return e.ok ? t(n) : t({
		Auth: "import.online.error.authFailed",
		Validation: "import.online.error.validation",
		Network: "import.online.error.network",
		Upstream: "import.online.error.upstream",
		RateLimited: "import.online.error.rateLimited",
		DataFormat: "import.online.error.dataFormat"
	}[e.error.kind] ?? n);
}
// packages/plugins/source-cqut/src/cqut-schedule-parser.ts
function cg(e) {
	if (e.termStartDate && /^\d{4}-\d{2}-\d{2}$/.test(e.termStartDate)) return e.termStartDate;
	let t = Number(e.weekNum) || 1, n = e.weekDayList?.find((e) => e.weekDay === "1" || e.weekDay === "一") ?? e.weekDayList?.[0];
	if (!n || !n.weekDate) return "";
	let [r, i] = n.weekDate.split("/"), a = Number(r), o = Number(i);
	if (!a || !o) return "";
	let s = (/* @__PURE__ */ new Date()).getFullYear();
	if (e.yearTerm) {
		let t = e.yearTerm.match(/(\d{4})-(\d{4})/);
		if (t) {
			let e = Number(t[1]), n = Number(t[2]);
			s = a >= 8 ? e : n;
		}
	}
	let c = new Date(Date.UTC(s, a - 1, o)), l = (t - 1) * 7;
	return c.setUTCDate(c.getUTCDate() - l), `${c.getUTCFullYear()}-${String(c.getUTCMonth() + 1).padStart(2, "0")}-${String(c.getUTCDate()).padStart(2, "0")}`;
}
function lg(e, r) {
	let i = Number(e.weekDay), a = Number(e.sessionStart);
	if (!i || Number.isNaN(a) || !e.eventName?.trim()) return null;
	let o = -1e400;
	e.sessionList?.length && e.sessionList.forEach((e) => {
		let t = Number(e);
		Number.isNaN(t) || (o = Math.max(o, t));
	});
	let s = Number(e.sessionLast) || 1, c = Number.isFinite(o) ? o : a + s - 1, l = /* @__PURE__ */ new Set();
	(e.weekList || []).forEach((e) => {
		let t = Number(e);
		Number.isNaN(t) || l.add(t);
	});
	let u = [...l].sort((e, t) => e - t);
	return n({
		id: e.eventID?.trim() || `cqut-${i}-${a}-${c}-${r}`,
		name: t(e.eventName.trim()),
		teacher: e.memberName?.trim() ?? "",
		location: e.address?.trim() ?? "",
		dayOfWeek: i,
		startPeriod: a,
		endPeriod: Math.max(a, c),
		weeks: u,
		remark: e.remark?.trim() ?? ""
	});
}
function ug(e, t = "", n = ng, i = (e) => e) {
	let a = e.payload;
	if (!a || !Array.isArray(a.eventList)) throw Error("Invalid CQUT online schedule payload");
	let s = t ? function(e, t) {
		let n = e.trim();
		return n ? `${n}${t("timetable.studentSuffix")}` : t("timetable.defaultName");
	}(t, i) : a.yearTerm || i("timetable.defaultName"), c = cg(a), l = [], u = 20;
	a.eventList.forEach((e, t) => {
		let n = lg(e, t);
		if (n) {
			l.push(n);
			for (let e of n.weeks) u = Math.max(u, e);
		}
	});
	let d = e.campusId || n, f = e.campusPeriodTimes || ig, p = f[d] ?? ig.liangjiang, m = { "source-cqut": {
		campusId: d,
		campusPeriodTimes: f,
		studentId: t
	} }, h = {
		termStartDate: c,
		startWeek: 1,
		endWeek: u,
		periodTimes: p
	};
	return o({
		id: `cqut_${t || Date.now()}`,
		name: s,
		courses: l,
		academicConfig: h,
		viewPrefs: {
			...r(l),
			showNonCurrentWeekCourses: !1
		},
		importMetadata: {
			source: "cqut-online",
			campusId: d
		},
		customMetadata: m
	});
}
// packages/plugins/source-cqut/src/CqutOnlineImportTab.svelte
var dg = /* @__PURE__ */ dp("<div class=\"flex items-center gap-2 rounded-inset bg-error-container/40 p-3 text-error\"><span class=\"text-body-small\"> </span></div>"), fg = /* @__PURE__ */ pp("<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"currentColor\" class=\"size-5\"><path d=\"M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z\"></path></svg>"), pg = /* @__PURE__ */ pp("<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"currentColor\" class=\"size-5\"><path d=\"M12 7c2.76 0 5 2.24 5 5 0 .65-.13 1.26-.36 1.83l2.92 2.92c1.51-1.26 2.7-2.89 3.44-4.75-1.73-4.39-6-7.5-11-7.5-1.4 0-2.74.25-3.98.7l2.16 2.16C10.74 7.13 11.35 7 12 7zM2 4.27l2.28 2.28.46.46C3.08 8.3 1.78 10.02 1 12c1.73 4.39 6 7.5 11 7.5 1.55 0 3.03-.3 4.38-.84l.42.42L19.73 22 21 20.73 3.27 3 2 4.27zM7.53 9.8l1.55 1.55c-.05.21-.08.43-.08.65 0 1.66 1.34 3 3 3 .22 0 .44-.03.65-.08l1.55 1.55c-.67.33-1.41.53-2.2.53-2.76 0-5-2.24-5-5 0-.79.2-1.53.53-2.2zm4.31-.78l3.15 3.15.02-.16c0-1.66-1.34-3-3-3l-.17.01z\"></path></svg>"), mg = /* @__PURE__ */ dp("<div class=\"ui-section-surface ui-section-surface--comfortable\"><form class=\"flex flex-col gap-4\"><!> <div><h2 class=\"text-title-medium text-on-surface\"> </h2> <p class=\"text-body-small text-supporting mt-0.5 text-on-surface-variant\"> </p> <p class=\"text-body-small text-supporting mt-1 text-on-surface-variant/80\"> </p></div> <div class=\"flex flex-col gap-3\"><div class=\"ui-form-field\"><label class=\"ui-field-label\" for=\"import-account\"> </label> <input id=\"import-account\" name=\"username\" required=\"\" class=\"ui-form-field-input\" type=\"text\" inputmode=\"numeric\" autocomplete=\"username\" autocapitalize=\"none\" autocorrect=\"off\" enterkeyhint=\"next\"/></div> <div class=\"ui-form-field\"><label class=\"ui-field-label\" for=\"import-password\"> </label> <div class=\"ui-form-field-input-row\"><input id=\"import-password\" name=\"password\" required=\"\" class=\"ui-form-field-input\" autocomplete=\"current-password\" autocapitalize=\"none\" autocorrect=\"off\" enterkeyhint=\"done\"/> <button type=\"button\" class=\"ui-row-state flex size-11 shrink-0 items-center justify-center rounded-control text-on-surface-variant transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand\"><!></button></div></div></div> <div class=\"flex w-full pt-1\"><button type=\"submit\" class=\"ui-btn ui-btn-filled ui-btn-block\"> </button></div></form></div>");
function hg(e, t) {
	fr(t, !0);
	let n = /* @__PURE__ */ I(!1), r = /* @__PURE__ */ I(""), i = /* @__PURE__ */ I(""), a = /* @__PURE__ */ I(!1), o = /* @__PURE__ */ I(go(typeof navigator < "u" ? navigator.onLine : !0));
	function s(e) {
		return _h(t.controller, "source-cqut", og, e);
	}
	let c = /* @__PURE__ */ j(() => s("import.online.offline")), l = /* @__PURE__ */ j(() => s("import.online.tab.title")), u = /* @__PURE__ */ j(() => s("import.online.intro")), d = /* @__PURE__ */ j(() => s("import.online.attribution")), f = /* @__PURE__ */ j(() => s("import.online.accountLabel")), p = /* @__PURE__ */ j(() => s("import.online.field.password.title")), m = /* @__PURE__ */ j(() => s(Z(a) ? "import.online.password.hide" : "import.online.password.show")), h = /* @__PURE__ */ j(() => s(Z(n) ? "import.online.submit.loading" : "import.online.submit")), g = /* @__PURE__ */ j(() => Z(n) || !Z(o));
	async function _() {
		if (!Z(g)) {
			L(n, !0);
			try {
				await eg(t.transfer, "cqut-online", {
					username: Z(r),
					password: Z(i)
				}, t.context) && t.onContinue();
			} finally {
				L(n, !1);
			}
		}
	}
	var ee = mg();
	np("online", _o, function() {
		L(o, !0);
	}), np("offline", _o, function() {
		L(o, !1);
	});
	var te = z(ee), v = z(te), ne = (e) => {
		var t = dg(), n = B(z(t), !0);
		O(t), fc(() => $(n, Z(c))), hp(e, t);
	};
	om(v, (e) => {
		Z(o) || e(ne);
	});
	var re = V(v, 2), ie = z(re), ae = B(ie, !0), oe = V(ie, 2), se = B(oe, !0), ce = B(V(oe, 2), !0);
	O(re);
	var y = V(re, 2), b = z(y), le = z(b), ue = B(le, !0), de = V(le, 2);
	dm(de), pm(de, "spellcheck", !1), O(b);
	var fe = V(b, 2), pe = z(fe), x = B(pe, !0), me = V(pe, 2), he = z(me);
	dm(he), pm(he, "spellcheck", !1);
	var ge = V(he, 2), _e = z(ge), et = (e) => {
		hp(e, fg());
	}, tt = (e) => {
		hp(e, pg());
	};
	om(_e, (e) => {
		Z(a) ? e(et) : e(tt, -1);
	}), O(ge), O(me), O(fe), O(y);
	var nt = V(y, 2), S = z(nt), rt = B(S, !0);
	O(nt), O(te), O(ee), fc(() => {
		$(ae, Z(l)), $(se, Z(u)), $(ce, Z(d)), $(ue, Z(f)), $(x, Z(p)), pm(he, "type", Z(a) ? "text" : "password"), pm(ge, "aria-label", Z(m)), fm(S, "disabled", Z(g)), $(rt, Z(h));
	}), np("submit", te, (e) => {
		e.preventDefault(), _();
	}), _m(de, () => Z(r), (e) => L(r, e)), _m(he, () => Z(i), (e) => L(i, e)), rp("click", ge, () => L(a, !Z(a))), hp(e, ee), pr();
}
fl(["click"]);
// packages/plugins/source-cqut/src/EduHtmlImportTab.svelte
var gg = /* @__PURE__ */ dp("<div class=\"ui-section-surface ui-section-surface--comfortable\"><div class=\"flex flex-col gap-4\"><div><h2 class=\"text-title-medium text-on-surface\"> </h2> <p class=\"text-body-small text-supporting mt-0.5 text-on-surface-variant\"> </p></div> <input type=\"file\" accept=\".html,.htm,text/html\" class=\"hidden\"/> <div class=\"flex w-full pt-1\"><button type=\"button\" class=\"ui-btn ui-btn-outlined ui-btn-block\"> </button></div></div></div>");
function _g(e, t) {
	fr(t, !0);
	let n = /* @__PURE__ */ I(void 0), r = /* @__PURE__ */ I(!1);
	function i(e) {
		return _h(t.controller, "source-cqut", og, e);
	}
	let a = /* @__PURE__ */ j(() => i("import.html.tab.title")), o = /* @__PURE__ */ j(() => i("import.html.intro")), s = /* @__PURE__ */ j(() => i(Z(r) ? "import.html.submit.loading" : "import.html.submit"));
	var c = gg(), l = z(c), u = z(l), d = z(u), f = B(d, !0), p = B(V(d, 2), !0);
	O(u);
	var m = V(u, 2);
	rh(m, (e) => L(n, e), () => Z(n));
	var h = V(m, 2), g = z(h), _ = B(g, !0);
	O(h), O(l), O(c), fc(() => {
		$(f, Z(a)), $(p, Z(o)), fm(g, "disabled", Z(r)), $(_, Z(s));
	}), rp("change", m, async function(e) {
		let n = e.currentTarget, i = n.files?.[0];
		if (i) {
			L(r, !0);
			try {
				let e = await i.text();
				await eg(t.transfer, "edu-html", { file: e }, t.context) && t.onContinue();
			} finally {
				L(r, !1), n.value = "";
			}
		}
	}), rp("click", g, () => Z(n)?.click()), hp(e, c), pr();
}
fl(["change", "click"]);
// packages/plugins/source-cqut/src/week-parser.ts
function e_(e) {
	let t = /* @__PURE__ */ new Set(), n = e.replace(/（/g, "(").replace(/）/g, ")").replace(/~/g, "-").replace(/第/g, "");
	for (let e of n.matchAll(/([\d,\-\s]+)周(?:\((?:单|双)\))?/g)) {
		let [n, r] = e, i = n.includes("(单)") ? "ODD" : n.includes("(双)") ? "EVEN" : "ALL", a = r.split(",");
		for (let e of a) {
			let n = e.trim();
			if (!n) continue;
			let r = n.indexOf("-"), a = Number.parseInt(r >= 0 ? n.slice(0, r) : n, 10), o = Number.parseInt(r >= 0 ? n.slice(r + 1) : n, 10);
			if (Number.isNaN(a)) continue;
			let s = Number.isNaN(o) ? a : o;
			for (let e = Math.min(a, s); e <= Math.max(a, s); e += 1) (i === "ALL" || (i === "ODD" ? e % 2 == 1 : e % 2 == 0)) && t.add(e);
		}
	}
	return [...t].sort((e, t) => e - t);
}
// packages/plugins/source-cqut/src/html-dom-utils.ts
var t_ = /\s+/g;
function n_(e) {
	return e.trim().replace(t_, " ");
}
function r_(e) {
	if (!e) return "";
	let t = "";
	for (let n = 0; n < e.childNodes.length; n += 1) {
		let r = e.childNodes[n];
		r.nodeType === 3 && (t += r.textContent ?? "");
	}
	return t;
}
// packages/plugins/source-cqut/src/html-parser.ts
var i_ = new h();
function a_(e, t, n, r = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)) {
	let i = t.campusId ?? "liangjiang", a = t.termStartDate?.trim() ?? "";
	if (!a) throw new v("invalid-data", n("import.html.error.termStartRequired"));
	let o = i_.normalizeTermStartDate(a, r), s = ig[i].map((e) => ({ ...e }));
	return {
		...e,
		academicConfig: {
			...e.academicConfig,
			termStartDate: o,
			periodTimes: s
		},
		importMetadata: {
			...e.importMetadata,
			source: "FILE_HTML",
			campusId: i
		},
		customMetadata: {
			...e.customMetadata,
			"source-cqut": {
				...e.customMetadata?.["source-cqut"],
				source: "FILE_HTML",
				campusId: i
			}
		}
	};
}
function o_(e, i) {
	let a = i?.t ?? ((e) => e), s = i?.customDocParser ? i.customDocParser(e) : function(e) {
		if (typeof DOMParser < "u") return new DOMParser().parseFromString(e, "text/html");
		throw Error("DOMParser is not available in current runtime");
	}(e), c = s.querySelector("#kbgrid_table_0") ?? s.querySelector("table.timetable1") ?? s.querySelector("table[id*=\"kbgrid\"]");
	if (!c) throw new v("invalid-data", a("import.html.error.tableNotFound"));
	let l = c.querySelector(".timetable_title"), u = n_(l?.querySelector("h6.pull-left")?.textContent ?? ""), d = n_(r_(l)).replace(/的课表$/, ""), f = c.querySelectorAll("td.td_wrap[id]"), p = [];
	if (f.forEach((e) => {
		let [r, i] = (e.getAttribute("id") ?? "").split("-"), a = Number.parseInt(r ?? "", 10), o = Number.parseInt(i ?? "", 10);
		if (Number.isNaN(a) || Number.isNaN(o)) return;
		let s = Number.parseInt(e.getAttribute("rowspan") ?? "1", 10), c = o + (Number.isNaN(s) ? 1 : s) - 1;
		e.querySelectorAll(".timetable_con").forEach((e, r) => {
			let i = n_(e.querySelector(".title")?.textContent ?? "");
			if (!i) return;
			let s = /* @__PURE__ */ new Map();
			e.querySelectorAll("p").forEach((e) => {
				let t = e.querySelector("[title]"), n = n_(t?.getAttribute("title") ?? "");
				if (!n) return;
				let r = "";
				for (let n = 0; n < e.childNodes.length; n += 1) {
					let i = e.childNodes[n];
					i !== t && (r += i.textContent ?? "");
				}
				let i = n_(r);
				if (!i) return;
				let a = s.get(n);
				s.set(n, a ? `${a}, ${i}` : i);
			});
			let l = t(i);
			p.push(n({
				id: `html-${a}-${o}-${c}-${r}-${p.length}`,
				name: l,
				teacher: s.get("教师") ?? "",
				location: s.get("上课地点") ?? "",
				dayOfWeek: a,
				startPeriod: o,
				endPeriod: c,
				weeks: e_(s.get("节/周") ?? "")
			}));
		});
	}), p.length === 0) throw new v("no-data", a("import.html.error.noCourses"));
	let m = 20;
	for (let e of p) for (let t of e.weeks) t > m && (m = t);
	return o({
		id: `html_${Date.now()}`,
		name: d ? `${d}${a("timetable.studentSuffix")}` : u || a("import.html.timetableDefaultName"),
		courses: p,
		academicConfig: {
			termStartDate: i?.termStartDate ?? "",
			startWeek: 1,
			endWeek: m,
			periodTimes: i?.campusId ? ig[i.campusId].map((e) => ({ ...e })) : []
		},
		viewPrefs: {
			...r(p),
			showNonCurrentWeekCourses: !1
		},
		importMetadata: i?.campusId ? {
			source: "FILE_HTML",
			campusId: i.campusId
		} : void 0,
		customMetadata: { "source-cqut": {
			source: "FILE_HTML",
			...i?.campusId ? { campusId: i.campusId } : {}
		} }
	});
}
var s_ = function(e = {}) {
	let { onlineComponent: t = gh(hg), htmlComponent: n = gh(_g) } = e;
	return se({
		id: "source-cqut",
		messages: og,
		nameKey: "plugin.name",
		descriptionKey: "plugin.description",
		category: "source",
		order: 10,
		author: "UE-DND",
		homepage: "https://github.com/UE-DND/Chronos",
		allowedDomains: [
			"authserver.cqut.edu.cn",
			"uis.cqut.edu.cn",
			"timetable-cfc.cqut.edu.cn"
		],
		apply(e, r) {
			e.service(ee).supportsServer(tg.proxy.action) && e.registerSlot("import.source.tab", {
				id: "cqut-online",
				title: () => r("import.online.tab.title"),
				order: 10,
				importKind: "online",
				supportingText: () => r("import.online.tab.supporting"),
				component: t,
				inputSchema: function(e) {
					return _({
						username: {
							type: "string",
							title: () => e("import.online.field.username.title"),
							placeholder: () => e("import.online.field.username.placeholder"),
							required: !0
						},
						password: {
							type: "password",
							title: () => e("import.online.field.password.title"),
							placeholder: () => e("import.online.field.password.placeholder"),
							required: !0
						}
					});
				}(r),
				async executeImport(t, n) {
					let i = n ?? e, a = t.username?.trim(), o = t.password;
					if (!a || !o?.trim()) throw new v("unsupported", r("import.online.error.credentials"));
					i.actions.notify(r("import.online.notify.connecting"), "info");
					let { response: s, body: c } = await ce(i.service(ee), tg.proxy.action, {
						account: a,
						password: o
					});
					if (!s.ok || !c.ok) throw new v("network", sg(c, r));
					return ug(c.payload, a, ng, r);
				}
			}), e.registerSlot("import.source.tab", {
				id: "edu-html",
				title: () => r("import.html.tab.title"),
				order: 30,
				importKind: "file",
				supportingText: () => r("import.html.tab.supporting"),
				component: n,
				inputSchema: function(e) {
					return _({ file: {
						type: "file",
						title: () => e("import.html.field.file.title"),
						description: () => e("import.html.field.file.description"),
						accept: ".html,.htm,text/html",
						required: !0
					} });
				}(r),
				confirmSchema: ag(r),
				confirmDefaultInput: {
					campusId: ng,
					termStartDate: ""
				},
				validateConfirmInputs: (e) => e.termStartDate?.trim() ? null : r("import.html.error.termStartRequired"),
				finalizePreview: (e, t) => a_(e, t, r),
				async executeImport(e) {
					if (!e.file) throw new v("no-data", r("import.html.error.invalidFile"));
					return o_(e.file, {
						campusId: ng,
						t: r
					});
				}
			});
		}
	});
}();
export { s_ as default };
