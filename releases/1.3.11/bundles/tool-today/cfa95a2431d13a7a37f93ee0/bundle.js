// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/constants.js
var e = {}, t = Symbol("uninitialized"), n = Array.isArray, r = Array.prototype.indexOf, i = Array.prototype.includes, a = Array.from, o = Object.defineProperty, s = Object.getOwnPropertyDescriptor, c = Object.getOwnPropertyDescriptors, l = Object.prototype, u = Array.prototype, d = Object.getPrototypeOf, f = Object.isExtensible, p = Object.prototype.hasOwnProperty;
function m(e) {
	return typeof e == "function";
}
var h = () => {};
function g() {
	var e, t;
	return {
		promise: new Promise((n, r) => {
			e = n, t = r;
		}),
		resolve: e,
		reject: t
	};
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/constants.js
var _ = 1 << 24, v = 2048, y = 4096, b = 8192, x = 16384, ee = 32768, S = 1 << 25, C = 65536, te = 1 << 19, ne = 1 << 28, re = 1 << 20, ie = 1 << 21, ae = 1 << 22, oe = 1 << 23, se = 1 << 26, ce = Symbol("$state"), le = Symbol("component"), ue = Symbol("legacy props"), de = Symbol("attributes"), fe = Symbol("class"), pe = Symbol("style"), me = Symbol("text"), he = !!globalThis.document?.contentType && /* @__PURE__ */ globalThis.document.contentType.includes("xml");
function ge(e) {
	console.warn("https://svelte.dev/e/hydration_mismatch");
}
function _e(e) {
	console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/hydration.js
var w = !1;
function et(e) {
	w = e;
}
var tt = !1;
function nt(e) {
	tt = e;
}
var T;
function E(t) {
	if (t === null) throw ge(), e;
	return T = t;
}
function rt() {
	return E(/* @__PURE__ */ ga(T));
}
function D(t) {
	if (w) {
		if (/* @__PURE__ */ ga(T) !== null) throw ge(), e;
		T = t;
	}
}
function it(e = 1) {
	if (w) {
		for (var t = e, n = T; t--;) n = /* @__PURE__ */ ga(n);
		T = n;
	}
}
function at(e = !0) {
	for (var t = 0, n = T;;) {
		if (oo(n) === 8) {
			var r = mo(n) ?? "";
			if (r === "]") {
				if (t === 0) return n;
				--t;
			} else (r === "[" || r === "[!" || r.startsWith("[?") || r[0] === "[" && !isNaN(Number(r.slice(1)))) && (t += 1);
		}
		var i = /* @__PURE__ */ ga(n);
		e && po(n), n = i;
	}
}
function ot(t) {
	if (!t || oo(t) !== 8) throw ge(), e;
	return mo(t) ?? "";
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/reactivity/equality.js
function st(e) {
	return e === this.v;
}
function ct(e, t) {
	return e == e ? e !== t || typeof e == "object" && !!e || typeof e == "function" : t == t;
}
function lt(e) {
	return !ct(e, this.v);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/shared/errors.js
function ut(e) {
	throw Error("https://svelte.dev/e/lifecycle_outside_component");
}
function dt(e) {
	throw Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function ft(e) {
	throw Error("https://svelte.dev/e/invalid_bundler_config");
}
function pt(e) {
	throw Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/task.js
var mt = [];
function ht() {
	var e = mt;
	mt = [], function(e) {
		for (var t = 0; t < e.length; t++) e[t]();
	}(e);
}
function gt(e) {
	if (mt.length === 0 && !lr) {
		var t = mt;
		queueMicrotask(() => {
			t === mt && ht();
		});
	}
	mt.push(e);
}
function _t() {
	for (; mt.length > 0;) ht();
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/reactivity/status.js
var en = ~(v | y);
function O(e, t) {
	e.f = e.f & en | t;
}
function tn(e) {
	e.f & 512 || e.edges === null ? O(e, 0) : O(e, y);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/shared/context.js
function nn(e) {
	let t = e.p;
	for (; t !== null && t.c === null;) t = t.p;
	return t?.c ?? null;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/context.js
var k = null;
function rn(e) {
	k = e;
}
function an(e, t = !1, n) {
	k = {
		p: k,
		i: !1,
		c: null,
		e: null,
		s: e,
		x: null,
		r: W,
		l: null
	};
}
function on(e) {
	var t = k, n = t.e;
	if (n !== null) {
		t.e = null;
		for (var r of n) ss(r);
	}
	return e !== void 0 && (t.x = e), t.i = !0, k = t.p, sn(e);
}
function sn(e = {}) {
	return o(e, le, { value: !0 }), e;
}
function cn() {
	return !0;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/custom-renderer/state.js
var ln = null;
function un(e) {
	for (; e.merged !== null;) e = e.merged;
	return e;
}
/*#__NO_SIDE_EFFECTS__*/
function dn(e) {
	var n = 2 | v;
	return W !== null && (W.f |= te), {
		ctx: k,
		deps: null,
		dv: null,
		edges: null,
		effects: null,
		equals: st,
		f: n,
		fn: e,
		reactions: null,
		mv: 0,
		rv: 0,
		v: t,
		wv: 0,
		parent: W,
		ac: null
	};
}
/*#__NO_SIDE_EFFECTS__*/
function A(e) {
	let t = /* @__PURE__ */ dn(e);
	return rl(t), t;
}
/*#__NO_SIDE_EFFECTS__*/
function fn(e) {
	let t = /* @__PURE__ */ dn(e);
	return t.equals = lt, t;
}
function pn(e) {
	var t = e.effects;
	if (t !== null) {
		e.effects = null;
		for (var n = 0; n < t.length; n += 1) H(t[n]);
	}
}
function mn(e) {
	var n = W, r = e.parent;
	if (!fc && r !== null && e.v !== t && r.f & 24576) return console.warn("https://svelte.dev/e/derived_inert"), tn(e), e.v;
	tl(r);
	try {
		return pn(e), du(e);
	} finally {
		tl(n);
	}
}
function hn(e) {
	if (cu(e)) {
		var t = P?.records, n = t?.get(e), r = n === void 0 ? null : ou(e);
		if (n !== void 0 && ru(n.deps, n.dv, r)) {
			if (su(r)) return;
			t.delete(e), _u(e, n);
		} else mn(e);
	}
}
function gn(e) {
	return e;
}
function _n(e) {
	if (e.effects !== null) for (let t of e.effects) t.teardown && t.fn !== null && ad(t);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/reactivity/batch.js
var er = null, tr = null, j = null, nr = null, M = null;
function rr(e) {
	M = e;
}
function ir(e) {
	var t = M = {
		reverted_values: new Map(M?.reverted_values),
		derived_cache: null,
		parent: M
	};
	for (let [n, r] of e ?? []) t.reverted_values.set(n, r);
	return t;
}
function ar(e, t) {
	for (var n = M; n !== null; n = n.parent) {
		var r = n.reverted_values;
		if (t !== void 0) {
			var i = r.get(e);
			if (i === void 0 || i.v === or(e)) continue;
			r.set(t, {
				v: t.v,
				wv: tu(),
				e: !1,
				assigned: !1
			});
		}
		r.delete(e), n.derived_cache?.clear();
	}
}
var N = null;
function or(e) {
	return (N?.get(e) ?? e).v;
}
var sr = null, P = null, cr = null, lr = !1, ur = null, dr = null, fr = 0, pr = 0;
function mr() {
	return ++pr;
}
var hr = 1, gr = null, _r = 0, ei = [], ti = [], ni = class e {
	id = hr++;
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
		tr === null ? er = tr = this : (tr.next = this, this.prev = tr), tr = this;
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
			!(n & 24576) && !this.#u(t) && (!(n & 131168) && t.fn !== null && this.schedule(t, y), this.revalidate_branch(t));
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
		if (j = nr = this, this.#n !== null && this.#r.length > 0) {
			for (let e of this.#r) {
				var t = this.#n.get(e) ?? 0;
				t <= 1 ? this.#n.delete(e) : this.#n.set(e, t - 1);
			}
			this.#r.length = 0;
		}
		if (M?.derived_cache?.clear(), this.started = !0, gr = this.id, this.#a !== null) {
			for (let [e, t] of this.#a) this.#x(e, t);
			this.#a.clear();
		}
		this.activate();
		var n = ur = [], r = [], i = dr = [];
		for (_r + 1; this.#o.length > 0;) {
			fr++ > 1e3 && (this.#C(), ii());
			var a = ++_r, o = this.#d(a);
			ei.push(o), ti.push(a);
			try {
				for (let e = 0; e < o.length; e++) {
					var s = o[e];
					s.f & 16384 || this.#m(s, n, r, a);
				}
			} catch (e) {
				let t = this.#l();
				if (t) this.#y(r), this.#y(n), this.#y(this.#o), this.#y(i);
				else {
					for (let e of this.#o) O(e, 0);
					for (let e of i) O(e, 0);
				}
				this.#o = [];
				for (let e of o) _i(e, 0);
				throw t || this.discard(), e;
			} finally {
				ei.pop(), ti.pop();
			}
			if (this.#o.length > 0) {
				for (let e of r) this.#o.push(e);
				for (let e of n) this.#o.push(e);
				r.length = 0, n.length = 0;
			}
		}
		if (j = null, i.length > 0) {
			var c = e.ensure();
			for (let e of i) e.f & 6144 && c.schedule(e, y);
		}
		if (dr = ur = null, this.merge_requests !== null && this.merge_requests.size > 0) {
			let e = Array.from(this.merge_requests, un).filter((e) => e !== this && e.linked && !e.is_fork).sort((e, t) => e.id - t.id);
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
		var p = ai, m = oi;
		try {
			ai = !0, ui(n, ui(r));
		} finally {
			ai = p, oi = m;
		}
		this.#i?.resolve();
		var h = j;
		if (this.#n?.size || this.#o.length !== 0 && h === null || this.#C(), h !== null && M !== null) for (let [e, t] of M.reverted_values) h.previous.get(e)?.wv !== t.wv && M.reverted_values.delete(e);
		return h;
	}
	#m(e, t, n, r) {
		e.wv = r - 1;
		for (var i = e.first; i !== null;) {
			var a = i.f, o = !!(a & 96);
			if (!(o && i.wv < r || a & 139264 || this.#u(i)) && i.fn !== null) {
				o ? a & 64 && (i.wv = r - 1) : a & 4 ? t.push(i) : a & 1048576 ? n.push(i) : cu(i) && ad(i);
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
			var n = e[t], r = n.f & (v | y);
			r !== 0 && (this.#v(n, n.dv === null ? y : r), O(n, 0));
		}
	}
	capture(e, n, r, i = !1, a = null) {
		var o = this.previous.get(e), s = di(this, e);
		o === void 0 && ((o = s?.previous.get(e)) !== void 0 || e.v === t && e.f & 4194306 || (o = {
			v: e.v,
			wv: e.wv,
			e: (e.f & oe) !== 0,
			assigned: (e.f & se) !== 0
		}), o !== void 0 && this.previous.set(e, o)), fc ? ar(e) : o !== void 0 && (M?.reverted_values.set(e, o), M?.derived_cache?.clear());
		var c = {
			v: n,
			wv: r ? e.wv : tu(),
			e: i,
			assigned: !!(e.f & 2),
			async: (e.f & ae) !== 0
		};
		this.current.set(e, c), ai && (oi ??= /* @__PURE__ */ new Set()).add(e), N?.set(e, c), r && _l(), sr?.delete(e), !this.is_fork && s !== null && s.previous.set(e, c), !this.is_fork && !r && s === null && fi(e, c), r || (pr++, this.mark(e, v, a));
	}
	deactivate() {
		j = nr = P = null;
	}
	flush() {
		var e = ir(this.previous);
		try {
			this.#f();
		} finally {
			fr = 0, dr = ur = cr = null, M = e.parent, this.deactivate();
		}
	}
	discard() {
		this.#b(this.#t), this.#C(), this.#i?.resolve();
	}
	commit_writes() {}
	increment(e) {}
	decrement(e) {}
	oncommit(e) {
		(this.#e ??= /* @__PURE__ */ new Map()).set(e, ci?.size ? ci : null);
	}
	ondiscard(e) {
		(this.#t ??= /* @__PURE__ */ new Map()).set(e, ci?.size ? ci : null);
	}
	#b(e) {
		e !== null && e.size !== 0 && (ud(() => {
			for (let [n, r] of e) if (r === null) n(this);
			else {
				var t = ir();
				for (let [e, n] of r) t.reverted_values.has(e) && t.reverted_values.set(e, n);
				try {
					n(this);
				} finally {
					M = t.parent;
				}
			}
		}), e.clear());
	}
	settled() {
		return (this.#i ??= g()).promise;
	}
	static ensure() {
		if (j === null) {
			let t = j = new e();
			nr === null && !lr && gt(() => {
				t.started || t.flush();
			});
		}
		return j;
	}
	activate() {
		j = this, P = this, gr !== this.id && (gr = null);
	}
	with_view(e) {
		return P === this ? e() : gi(() => (this.activate(), e()));
	}
	get_record(e) {
		return this.records?.get(e);
	}
	mark(e, t, n = null) {
		var r = e.reactions;
		if (r !== null) for (var i = cn(), a = r.length, o = 0; o < a; o++) {
			var s = r[o], c = s.f;
			if (i || s !== W) {
				var l = (c & v) === 0;
				if (cs && c & 131072) {
					if (!this.is_fork) {
						l && O(s, t);
						var u = s;
						pi.size === 0 && gt(mi), pi.set(u, this);
					}
				} else if (c & 2) {
					l && O(s, t);
					var d = s;
					sr?.delete(d), d.mv !== pr && (d.mv = pr, this.mark(d, y, n));
				} else if (l) {
					var f = s;
					c & 16 && si !== null && (O(f, t), si.add(f)), n === null ? this.schedule(f, t) : (O(f, t), n.push(f));
				}
			}
		}
	}
	schedule(e, t) {
		cr = e, nr === this || !this.started && !this.is_fork && e === U || !this.started && !this.is_fork && this.prev === null && this.next === null && P === null ? this.#x(e, t) : (e.f & 2097152 || (t = y), this.#v(e, t));
	}
	#x(e, t) {
		e.f & 2048 || O(e, t), this.#o.push(e);
	}
	#S(e = !1) {
		var t = this.records;
		if (t !== null) {
			this.records = null;
			for (let [n, r] of t) n.f & 16386 || (e && _u(n, r), td(n));
		}
	}
	#C() {
		if (this.linked) {
			var e = this.prev, t = this.next;
			e === null ? er = t : e.next = t, t === null ? tr = e : t.prev = e, this.linked = !1, this.#S();
		}
	}
};
function ri(e) {
	var t = lr, n = P === j ? null : P;
	lr = !0;
	try {
		var r;
		for (e && (ri(), r = e());;) {
			if (_t(), j === null) return r;
			j.flush();
		}
	} finally {
		lr = t, P = n;
	}
}
function ii() {
	try {
		dt();
	} catch (e) {
		rs(e, cr);
	}
}
var ai = !1, oi = null, si = null, ci = null;
function li(e) {
	if ((e.f & 32772) != 4) return !1;
	for (var t = e.b; t !== null; t = t.parent) if (t.is_pending) return t.defer_effect(e), !0;
	return !1;
}
function ui(e, t = null) {
	var n = e.length;
	if (n === 0) return t;
	for (var r = 0; r < n;) {
		var i = e[r++];
		if (!(i.f & 24576) && !j?.is_skipped(i) && !li(i) && cu(i)) {
			si = /* @__PURE__ */ new Set();
			var a = ol;
			if (ad(i), i.edges === null && i.first === null && i.nodes === null && i.teardown === null && i.ac === null && ec(i), si?.size > 0) {
				var o = M;
				t !== null && ir(t);
				var s = ci;
				ci = new Map(t);
				try {
					for (let e of si) {
						if (e.f & 24576 || j?.is_skipped(e)) continue;
						let t = [e], n = e.parent;
						for (; n !== null;) si.has(n) && (si.delete(n), t.push(n)), n = n.parent;
						for (let e = t.length - 1; e >= 0; e--) {
							let n = t[e];
							n.f & 24576 || j?.is_skipped(n) || ad(n);
						}
					}
				} finally {
					ci = s, si?.clear(), M = o;
				}
			}
			if (ol !== a && j !== null && oi !== null) for (let e of oi) {
				var c = j.current.get(e);
				c !== void 0 && c.wv > a && (t ??= /* @__PURE__ */ new Map()).set(e, c);
			}
		}
		oi?.clear();
	}
	return si = null, t;
}
function di(e, t) {
	for (var n = e.next; n !== null && (n.is_fork || !n.current.has(t));) n = n.next;
	return n;
}
function fi(e, t) {
	_l(), e.v = t.v, e.wv = t.wv, e.f = t.e ? e.f | oe : e.f & ~oe, e.f & 2 && (e.f |= se, tn(e));
}
var pi = /* @__PURE__ */ new Map();
function mi() {
	(function(e) {
		return ri(e);
	})(() => {
		let e = pi;
		pi = /* @__PURE__ */ new Map();
		for (let [t, n] of e) {
			let e = hi.get(t);
			t.f & 16384 || !(t.f & 10240) && (t.f & 4096 || O(t, y), cu(t) === !1) || oa(e);
		}
	});
}
var hi = /* @__PURE__ */ new WeakMap();
function gi(e) {
	var t = P;
	P = null;
	try {
		return e();
	} finally {
		P = t;
	}
}
function _i(e, t) {
	if (!(t !== 0 && e.f & 32 && e.wv < t)) {
		O(e, 0);
		for (var n = e.first; n !== null;) _i(n, t), n = n.next;
	}
}
function ea(e, t) {
	return {
		f: 0,
		v: e,
		reactions: null,
		equals: st,
		rv: 0,
		wv: 0
	};
}
/*#__NO_SIDE_EFFECTS__*/
function F(e, t) {
	let n = ea(e, t);
	return rl(n), n;
}
/*#__NO_SIDE_EFFECTS__*/
function ta(e, t = !1, n = !0) {
	let r = ea(e);
	return t || (r.equals = lt), r;
}
function na(e) {
	if (U !== null) {
		var t = U.f;
		(t & 131072 || !_c && t & 4194322) && cn() && (nl === null || !nl.has(e)) && function(e) {
			throw Error("https://svelte.dev/e/state_unsafe_mutation");
		}();
	}
}
function ra(e, t) {
	return na(e), ia(e, t);
}
function ia(e, t) {
	return aa(e, t, dr);
}
function aa(e, t, n = null) {
	var r = e.equals(t) && !(e.f & 8388608), i = N?.get(e);
	if (!r || i !== void 0 && (i.e || !e.equals.call(i, t))) {
		var a = ni.ensure();
		(e.f & 67110914) == 2050 && mn(e), a.capture(e, t, r, !1, n), cn() && W !== null && !(W.f & 6240) && function(e) {
			gc !== null && (al ??= []).push(e);
		}(e);
	} else fc && ar(e);
	return t;
}
function oa(e) {
	na(e), sa(e);
}
function sa(e) {
	ia(e, e.v + 1);
}
function ca(e) {
	return ((fc && e.wv <= pc ? M?.reverted_values.get(e) : void 0) ?? N?.get(e) ?? e).v;
}
function la(e) {
	if (typeof e != "object" || !e || ce in e || le in e) return e;
	let r = d(e);
	if (r !== l && r !== u) return e;
	var i = /* @__PURE__ */ new Map(), a = n(e), o = /* @__PURE__ */ F(0), c = null, m = dl, h = (e) => {
		if (dl === m) return e();
		var t = U, n = dl;
		el(null), fl(m);
		var r = e();
		return el(t), fl(n), r;
	}, g = e;
	a && i.set("length", /* @__PURE__ */ F(e.length, c));
	var _ = (e, n) => h(() => {
		var e = n?.writable ? n.value : t, r = /* @__PURE__ */ F(e, c);
		try {
			r.v = la(e);
		} catch {}
		return r;
	});
	return new Proxy(g, {
		defineProperty(e, t, n) {
			"value" in n && n.configurable !== !1 && n.enumerable !== !1 && n.writable !== !1 || function(e) {
				throw Error("https://svelte.dev/e/state_descriptors_fixed");
			}(), na(o);
			var r = i.get(t);
			return r === void 0 ? h(() => {
				var e = /* @__PURE__ */ F(n.value, c);
				return i.set(t, e), e;
			}) : ia(r, la(n.value)), !0;
		},
		deleteProperty(e, n) {
			na(o);
			var r = i.get(n);
			if (r === void 0) {
				var a = s(e, n);
				if (a === void 0) return !0;
				r = _(n, a), i.set(n, r);
			} else if (or(r) === t) return fc && ar(r, o), !0;
			return ia(r, t), sa(o), !0;
		},
		get(n, a, o) {
			if (a === ce) return e;
			var l = i.get(a);
			if (l === void 0) {
				var u = a in n, d = u ? s(n, a) : void 0;
				(!u || d?.writable || !d && U !== null) && (l = h(() => /* @__PURE__ */ F(d ? la(n[a]) : t, c)), i.set(a, l));
			}
			if (l !== void 0) {
				var f = q(l);
				return f === t ? Reflect.get(r, a, o) : f;
			}
			return Reflect.get(n, a, o);
		},
		getOwnPropertyDescriptor(e, n) {
			this.has?.(e, n);
			var r = Reflect.getOwnPropertyDescriptor(e, n), a = i.get(n);
			if (a === void 0 && r === void 0 && U !== null && (a = _(n, r), i.set(n, a)), a !== void 0) {
				var o = q(a);
				if (o === t) return;
				if (r && "value" in r) r.value = o;
				else return {
					enumerable: !0,
					configurable: !0,
					value: o,
					writable: !0
				};
			}
			return r;
		},
		has(e, n) {
			if (n === ce) return !0;
			var a = i.get(n), o = a === void 0 && Reflect.has(e, n);
			return a !== void 0 || (W !== null || U !== null) && (!o || s(e, n)?.writable) ? (a === void 0 && (a = h(() => /* @__PURE__ */ F(o ? la(e[n]) : t, c)), i.set(n, a)), q(a) !== t || n in r) : o;
		},
		set(e, n, c, u) {
			na(o);
			var d = i.get(n), p = s(e, n), m = d === void 0 ? p !== void 0 : or(d) !== t;
			if (!m && p === void 0 && n in e && (!(s(r, n) ?? s(l, n))?.writable || !f(e))) return !0;
			if (a && n === "length") for (var g = c; g < or(d); g += 1) {
				var v = i.get(g + "");
				v === void 0 && g in e && (v = _(g + "", s(e, g)), i.set(g + "", v)), v !== void 0 && ia(v, t);
			}
			if (d === void 0) (!m || p?.writable) && (d = _(n, p), ia(d, la(c)), i.set(n, d));
			else {
				var y = h(() => la(c));
				ia(d, y);
			}
			if (p?.set && p.set.call(u, c), !m) {
				if (a && typeof n == "string" && function(e) {
					var t = e >>> 0;
					return t !== 0xffffffff && String(t) === e;
				}(n)) {
					var b = i.get("length"), x = Number(n);
					x >= or(b) && ia(b, x + 1);
				}
				sa(o);
			}
			return !0;
		},
		ownKeys(e) {
			q(o);
			var n = Reflect.ownKeys(e).filter((e) => {
				var n = i.get(e);
				return n === void 0 || ca(n) !== t;
			});
			for (var [r, a] of i) ca(a) !== t && !p.call(e, r) && n.push(r);
			return n;
		},
		setPrototypeOf() {
			(function(e) {
				throw Error("https://svelte.dev/e/state_prototype_fixed");
			})();
		}
	});
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/operations.js
var ua, da = ft, fa = ft;
function pa() {
	return document.createTextNode("");
}
function ma() {
	return document.createTextNode("");
}
/*@__NO_SIDE_EFFECTS__*/
function ha(e) {
	return da.call(e);
}
/*@__NO_SIDE_EFFECTS__*/
function ga(e) {
	return fa.call(e);
}
function I(e, t) {
	if (!w) return /* @__PURE__ */ ha(e);
	var n = /* @__PURE__ */ ha(T);
	if (n === null) n = uo(T, pa());
	else if (t && oo(n) !== 3) {
		var r = pa();
		return fo(n, r), E(r), r;
	}
	return t && ao(n), E(n), n;
}
function _a(e, t = !1) {
	if (!w) {
		var n = /* @__PURE__ */ ha(e);
		return n instanceof Comment && mo(n) === "" ? /* @__PURE__ */ ga(n) : n;
	}
	if (t) {
		if (oo(T) !== 3) {
			var r = pa();
			return T && fo(T, r), E(r), r;
		}
		ao(T);
	}
	return T;
}
function L(e, t = !1) {
	if (!w) return /* @__PURE__ */ ha(e);
	var n = I(e, t);
	return D(e), n;
}
function R(e, t = 1, n = !1) {
	let r = w ? T : e;
	for (var i; t--;) i = r, r = /* @__PURE__ */ ga(r);
	if (!w) return r;
	if (n) {
		if (oo(r) !== 3) {
			var a = pa();
			return r === null ? i && function(e, t) {
				e.after(t);
			}(i, a) : fo(r, a), E(a), a;
		}
		ao(r);
	}
	return E(r), r;
}
function eo() {
	return ci !== null && (W.f & ee) !== 0;
}
function to(e, t, n) {
	return t == null || t === "http://www.w3.org/1999/xhtml" ? n ? document.createElement(e, { is: n }) : document.createElement(e) : n ? document.createElementNS(t, e, { is: n }) : document.createElementNS(t, e);
}
function no() {
	return document.createDocumentFragment();
}
function ro(e = "") {
	return document.createComment(e);
}
function io(e, t, n = "") {
	if (t.startsWith("xlink:")) e.setAttributeNS("http://www.w3.org/1999/xlink", t, n);
	else return e.setAttribute(t, n);
}
function ao(e) {
	if (e.nodeValue.length < 65536) return;
	let t = e.nextSibling;
	for (; t !== null && oo(t) === 3;) t.remove(), e.nodeValue += t.nodeValue, t = e.nextSibling;
}
function oo(e) {
	if (e != null) return e.nodeType;
}
function so(e) {
	return e.nodeName;
}
function co(e) {
	return e.lastChild;
}
function lo(e) {
	return e.parentNode;
}
function uo(e, t) {
	return e.appendChild(t);
}
function fo(e, t) {
	e.before(t);
}
function po(e) {
	e.remove();
}
function mo(e) {
	return e.nodeValue;
}
function ho(e, t) {
	return e.getAttribute(t);
}
function go(e, t) {
	e.removeAttribute(t);
}
function _o(e, t, n, r) {
	e.style.setProperty(t, n, r);
}
function es(e, t) {
	e.style.removeProperty(t);
}
function ts(e, t, n) {
	e.classList.toggle(t, n);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/error-handling.js
function ns(e) {
	var t = W;
	if (t === null) return e;
	if (!(t.f & 32768) && !(t.f & 4)) throw e;
	rs(e, t);
}
function rs(t, n) {
	if (t === e) throw t;
	if (!(n !== null && n.f & 16384)) {
		for (; n !== null;) {
			if (n.f & 128 && !(n.f & 33570816)) {
				if (!(n.f & 32768)) throw t;
				try {
					n.b.error(t);
					return;
				} catch (e) {
					t = e;
				}
			}
			n = n.parent;
		}
		throw t;
	}
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/reactivity/effects.js
function is(e) {
	W === null && (U === null && function(e) {
		throw Error("https://svelte.dev/e/effect_orphan");
	}({ rune: e }), function(e) {
		throw Error("https://svelte.dev/e/effect_in_unowned_derived");
	}()), fc && function(e) {
		throw Error("https://svelte.dev/e/effect_in_teardown");
	}({ rune: e });
}
function z(e, t) {
	var n = W;
	n !== null && n.f & 8192 && (e |= b);
	var r = {
		ctx: k,
		deps: null,
		dv: null,
		edges: null,
		nodes: null,
		f: e | v | 512,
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
		r: ln
	}, i = r;
	if (e & 4) ur === null ? ni.ensure().schedule(r, v) : ur.push(r);
	else if (t !== null) {
		try {
			ad(r);
		} catch (e) {
			throw H(r), e;
		}
		i.edges === null && i.teardown === null && i.nodes === null && i.first === i.last && !(i.f & 524288) && (i = i.first, e & 16 && e & 65536 && i !== null && (i.f |= C));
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
function as() {
	return U !== null && !_c;
}
function os(e) {
	is("$effect");
	var t = W.f;
	if (!U && t & 32 && k !== null && !k.i) {
		var n = k;
		(n.e ??= []).push(e);
	} else return ss(e);
}
function ss(e) {
	return z(4, e);
}
var cs = !1;
function ls(e) {
	ni.ensure();
	let t = z(64 | te, e);
	return (e = {}) => new Promise((n) => {
		e.outro ? tc(t, () => {
			H(t), n(void 0);
		}) : (H(t), n(void 0));
	});
}
function us(e, t = 0) {
	return z(t, e);
}
function B(e, t = [], n = [], r = []) {
	(function(e, t, n, r) {
		r(t.map(cn() ? dn : fn));
	})(r, t, n, (t) => {
		z(0, () => {
			e(...t.map(q));
		});
	});
}
function ds(e, t = 0) {
	return z(16 | t, e);
}
function fs(e, t = 0) {
	return z(_ | t, e);
}
function V(e) {
	return z(32 | te, e);
}
function ps(e) {
	var t = e.teardown;
	if (t !== null) {
		e.teardown = null;
		let n = fc, r = pc, i = M, a = U;
		mc(!0), el(null);
		try {
			t.call(null);
		} catch (t) {
			rs(t, e.parent);
		} finally {
			mc(n, r), rr(i), el(a);
		}
	}
}
function ms(e, t = !1, n = null) {
	var r = n === null ? e.first : n.next;
	for (n === null && (e.first = e.last = null); r !== null;) {
		var i = r.next;
		r.f & 64 ? (n !== null && ec(r), gs(r)) : H(r, t), r = i;
	}
}
function hs(e) {
	for (var t = e.first; t !== null;) {
		var n = t.next;
		t.f & 64 ? (ec(t), gs(t)) : t.f & 32 || H(t), t = n;
	}
}
function gs(e) {
	e.parent = e.prev = e.next = null, function(e) {
		for (let t = ti.length - 1; t >= 0; t--) e.wv >= ti[t] && ei[t].push(e);
	}(e);
}
function H(e, t = !0) {
	var n = !1;
	try {
		t && e.nodes !== null && e.nodes.end !== null && (_s(e.nodes.start, e.nodes.end), n = !0), e.f |= S, ms(e, t && !n), id(e);
		var r = e.nodes && e.nodes.t;
		if (r !== null) for (let e of r) e.stop();
		ps(e);
	} finally {}
	e.f ^= S, e.f |= x;
	var i = e.parent;
	i !== null && i.first !== null && ec(e), e.next = e.prev = e.teardown = e.ctx = e.deps = e.dv = e.edges = e.fn = e.nodes = e.ac = e.b = e.r = null;
}
function _s(e, t) {
	for (; e !== null;) {
		var n = e === t ? null : /* @__PURE__ */ ga(e);
		po(e), e = n;
	}
}
function ec(e) {
	var t = e.parent, n = e.prev, r = e.next;
	n !== null && (n.next = r), r !== null && (r.prev = n), t !== null && (t.first === e && (t.first = r), t.last === e && (t.last = n)), e.prev = e.next = null;
}
function tc(e, t, n = !0) {
	var r = [];
	e.f |= 256, nc(e, r, !0);
	var i = () => {
		n && H(e), t && t();
	}, a = r.length;
	if (a > 0) {
		var o = M, s = () => {
			if (!--a) {
				var e = M;
				try {
					o && (o.derived_cache?.clear(), rr(o)), i();
				} finally {
					o && rr(e);
				}
			}
		};
		for (var c of r) c.out(s);
	} else i();
}
function nc(e, t, n) {
	if (!(e.f & 8192)) {
		e.f ^= b;
		var r = e.nodes && e.nodes.t;
		if (r !== null) for (let e of r) (e.is_global || n) && t.push(e);
		for (var i = e.first; i !== null;) {
			var a = i.next;
			if (!(i.f & 268435520)) {
				var o = !!(i.f & 65536) || !!(i.f & 32) && !!(e.f & 16);
				nc(i, t, o ? n : !1);
			}
			i = a;
		}
	}
}
function rc(e) {
	if (e.f & 8448) {
		var t = (e.f & ne) === 0;
		t && (e.f &= -257), ic(e, !0, t);
	}
}
function ic(e, t, n) {
	e.f &= ~b, e.f & 6144 && ni.ensure().schedule(e, y);
	for (var r = e.first; r !== null;) {
		var i = r.next, a = !!(r.f & 65536) || !!(r.f & 32);
		r.f & 268435776 || ic(r, a ? t : !1, n), r = i;
	}
	var o = e.nodes && e.nodes.t;
	if (n && o !== null) for (let e of o) (e.is_global || t) && e.in();
}
function ac(e, t) {
	if (e.nodes) try {
		for (var n = e.nodes.start, r = e.nodes.end; n !== null;) {
			var i = n === r ? null : /* @__PURE__ */ ga(n);
			uo(t, n), n = i;
		}
	} finally {}
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/legacy.js
var oc = null, sc = /* @__PURE__ */ new Set(), cc = /* @__PURE__ */ new Set(), lc = null;
function uc(e) {
	for (var t = 0; t < e.length; t++) sc.add(e[t]);
	for (var n of cc) n(e);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/elements/bindings/shared.js
function dc(e) {
	var t = U, n = W;
	el(null), tl(null);
	try {
		return e();
	} finally {
		el(t), tl(n);
	}
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/runtime.js
var fc = !1, pc = 0;
function mc(e, t = ol) {
	fc = e, pc = t;
}
var hc = {
	v: void 0,
	wv: 0,
	e: !1,
	assigned: !1
}, U = null, gc = null, _c = !1;
function el(e) {
	U = e;
}
var W = null;
function tl(e) {
	W = e;
}
var nl = null;
function rl(e) {
	U !== null && (U.f & 2097152 || U.f & 2) && (nl ??= /* @__PURE__ */ new Set()).add(e);
}
var G = null, il = null, al = null, ol = 1, sl = [], K = 1, cl = 1;
function ll() {
	return cl - K - (G === null ? 0 : G.length);
}
var ul = 0, dl = 0;
function fl(e) {
	dl = e;
}
var pl = 0, ml = null, hl = 0, gl = 0;
function _l() {
	(pl !== 0 || N !== null) && (ml?.clear(), gl++, hl = mr());
}
function eu() {
	pl = 0, ml = null;
}
function tu(e = !1) {
	return e || _l(), ++ol;
}
function nu(e) {
	return N === null ? (e.f & 2 && hn(e), e.wv) : e.f & 2 ? gn(e).wv : (N.get(e) ?? e).wv;
}
function ru(e, t, n = null) {
	if (e !== null) {
		pl !== 0 && N !== null && (pl += t.length) > 1e5 && (ml ??= /* @__PURE__ */ new Map());
		for (var r = 0; r < t.length; r++) {
			var i = nu(e[r]);
			if (su(n)) return !0;
			if (i !== t[r]) return !1;
		}
	}
	return !0;
}
function iu(e, t, n = null, r = null) {
	if (e !== null) for (var i = 0; i < e.length; i++) {
		if (su(n)) return !1;
		var a = e[i];
		if (a.f & 2) {
			var o = a;
			if (N === null ? hn(a) : o = gn(a), su(n)) return !1;
			if (o.wv > t) {
				if (o === a ? a.f & 67108864 : !("dv" in o)) return !0;
				if (r === null) r = /* @__PURE__ */ new Set();
				else if (r.has(o)) continue;
				if (iu(o.deps, t, n, r)) return !0;
				r.add(o);
			}
		} else if (nu(a) > t) return !0;
	}
	return !1;
}
function au(e) {
	return !!(e.f & 4194320) && P?.get_record(e) || e;
}
function ou(e) {
	var t = e.f & 2 ? e.parent : e;
	return su(t) ? null : t;
}
function su(e) {
	return e !== null && !!(e.f & 16384);
}
function cu(e) {
	var t = e.f;
	if (!(t & 6144)) return !1;
	if ((t & 67110912) == 2048) return !0;
	var n = ou(e);
	if (t & 67108864) {
		if (iu(e.deps, e.wv, n)) return !0;
	} else {
		var r = au(e), i = r.deps, a = r.dv;
		if (a === null) return !0;
		if (pl !== 0 && (t & 514) == 2 && N === null) {
			var o = e, s = hl;
			if (o.mv === s) return !1;
			if (!ru(i, a, n)) return !0;
			s === hl && !su(n) && (o.mv = s);
		} else if (!ru(i, a, n)) return !0;
	}
	return su(n) || t & 512 && O(e, 0), !1;
}
function lu(e, t, n, r = v) {
	var i = e.reactions;
	if (i !== null && !(nl !== null && nl.has(e))) for (var a = 0; a < i.length; a++) {
		var o = i[a];
		if (o.f & 2) {
			var s = o;
			if (s.mv === n) continue;
			s.mv = n, lu(s, t, n, y);
		} else t === o && ni.ensure().schedule(t, r);
	}
}
var uu = null;
function du(e) {
	var t = G, n = K, r = il, i = al, a = U, o = gc, s = nl, c = k, l = _c, u = dl, d = e.f, f = e.deps;
	K = cl, al = il = G = null, U = d & 96 ? null : e, nl = null, gc = e, rn(e.ctx), _c = !1, dl = ++ul;
	var p = uu;
	uu = null;
	try {
		e.f |= ie;
		var m = (0, e.fn)();
		if (e.f |= ee, pu(e, d, m, !1), al !== null && cn() && !_c && cl > K && !(e.f & 6146)) for (var h = mr(), g = 0; g < al.length; g++) lu(al[g], e, h);
		return al !== null && a !== null && a === o && a !== e && (i === null ? i = al : i.push(...al)), m;
	} catch (t) {
		var _ = t;
		try {
			_ = ns(t);
		} finally {
			pu(e, d, _, _ === t);
		}
		return _;
	} finally {
		uu?.signal, G !== null && fu(G, G.length), f !== null && fu(f, ll()), e.f ^= ie, cl = K, K = n, G = t, il = r, al = i, U = a, gc = o, nl = s, rn(c), _c = l, dl = u, uu = p;
	}
}
function fu(e, t) {
	if (K === 1) for (let n = 0; n < t; n++) e[n].rv = 0;
	else for (let n = t - 1; n >= 0; n--) e[n].rv = sl.pop();
}
function pu(e, t, n, r) {
	var i = e.deps, a = cl - K, o = e.dv;
	if (!(e.f & 16384)) {
		if (t & 2 && fc) sd(i, a, t, n, r);
		else if (t & 2 && N === null && er !== null && er.next !== null && gu(e, t), G === null && N === null && o !== null && a === i?.length && e.edges === i && !(t & 4194320)) {
			for (var s = 0; s < a; s++) o[s] = i[s].wv;
			o.length !== a && (o.length = a), t & 2 && mu(e, n, r);
		} else hu(e, t, a, n, r);
	}
}
function mu(e, t, n) {
	var r = e.f & ~se;
	(n || r & 8388608 || !e.equals(t)) && (e.v = t, e.wv = tu(!0), r = n ? r | oe : r & ~oe), e.f = r, tn(e);
}
function hu(e, t, n, r, a) {
	var o = !(t & 4194304) && (t & 32784) != 32784 ? !1 : P !== null && P === j, s = e.deps, c = s, l = ll();
	(G !== null || l !== s?.length) && (c = l === 0 ? G : s.slice(0, l).concat(G ?? []));
	var u = (!o && N === null ? e.dv : il) ?? [];
	if (N === null) for (var d = 0; d < n; d++) u[d] = c[d].wv;
	else for (d = 0; d < n; d++) {
		var f = c[d];
		f.f & 2 ? u[d] ??= -1 : u[d] = (N.get(f) ?? f).wv;
	}
	if (N !== null && t & 2) {
		var p = e, m = N.get(p);
		for (o = m !== void 0 && m.wv !== p.wv, d = 0; !o && d < n; d++) f = c[d], o = u[d] !== f.wv || !!(f.f & 6144);
		o || gu(p, t);
	}
	u.length !== n && (u.length = n);
	var h = o || ed(e), g = as() && !!(e.f & 512), _ = e.edges;
	if (o && _ !== null) {
		if (G !== null) {
			e.edges = _ = _.slice();
			for (f of G) i.call(_, f) || (_.push(f), g && (f.reactions ??= []).push(e));
		}
	} else if (!h && _ === s) {
		if (_ !== null) for (d = l; d < _.length; d++) rd(e, _[d]);
		if (g && G !== null) for (f of G) (f.reactions ??= []).push(e);
		e.edges = c;
	} else {
		var v = new Set(c);
		if (h) for (var y = er; y !== null; y = y.next) for (f of y.records?.get(e)?.deps ?? []) v.add(f);
		var b = h ? Array.from(v) : c;
		for (f of _ ?? []) v.delete(f) || rd(e, f);
		if (g) for (f of v) (f.reactions ??= []).push(e);
		e.edges = b;
	}
	if (o) {
		var x = P;
		(x.records ??= /* @__PURE__ */ new Map()).set(e, t & 2 ? {
			deps: c,
			dv: u,
			v: r,
			e: a,
			wv: function(e, t, n, r) {
				return e.wv;
			}(e, x, r, a),
			ac: uu
		} : {
			deps: c,
			dv: u,
			ac: uu
		});
	} else e.deps = c, e.dv = u, t & 2 && (mu(e, r, a), P?.records?.delete(e));
}
function gu(e, t) {
	var n = e.dv;
	if (!(n === null || n.length === 0 || t & 67108864)) for (var r, i = er; i !== null; i = i.next) i !== P && !i.records?.has(e) && (r ??= {
		deps: e.deps,
		dv: n.slice(),
		v: e.v,
		wv: e.wv,
		e: (t & oe) !== 0
	}, (i.records ??= /* @__PURE__ */ new Map()).set(e, r));
}
function _u(e, t) {
	if (e.deps = t.deps, e.dv = e.f & 2 ? t.dv.slice() : t.dv, e.f & 2) {
		var n = e;
		n.v = t.v, n.wv = t.wv, n.f = (t.e ? n.f | oe : n.f & ~oe) & ~se, tn(n);
	}
	e.ac = t.ac ?? null, t.ac = null;
}
function ed(e) {
	for (var t = er; t !== null; t = t.next) if (t.records?.has(e)) return !0;
	return !1;
}
function td(e) {
	var t = e.edges, n = e.deps;
	if (!(t === n || ed(e))) {
		for (var r of t) n !== null && i.call(n, r) || rd(e, r);
		e.edges = n;
	}
}
function nd(e, t) {
	var n = e.reactions ??= [];
	i.call(n, t) || n.push(t);
}
function rd(e, n) {
	let a = n.reactions;
	if (a !== null) {
		var o = r.call(a, e);
		if (o !== -1) {
			var s = a.length - 1;
			s === 0 ? a = n.reactions = null : (a[o] = a[s], a.pop());
		}
	}
	if (a === null && n.f & 2 && (G === null || !i.call(G, n))) {
		var c = n;
		c.f & 512 && (c.f ^= 512, sr?.delete(c)), c.v !== t && tn(c), function(e) {
			if (e.effects !== null) for (let t of e.effects) (t.teardown || t.f & 0x8000000) && (t.teardown?.(), t.fn !== null && (t.teardown = h), id(t), ms(t));
		}(c), id(c);
	}
}
function id(e) {
	var t = e.edges;
	if (t !== null) for (var n = 0; n < t.length; n++) rd(e, t[n]);
}
function ad(e) {
	var t = e.f;
	if (!(t & 16384)) {
		O(e, 0);
		var n = W;
		W = e;
		try {
			if (t & 16777232 ? hs(e) : ms(e), ps(e), e.f & 16384) return;
			var r = du(e);
			e.teardown = typeof r == "function" ? r : null, t & 96 || (e.wv = ol);
		} finally {
			W = n;
		}
	}
}
function q(e) {
	var t = e.f, n = !!(t & 2), r = !1;
	oc?.add(e);
	var a = null, o = !1;
	if (U !== null && !_c && !(W !== null && W.f & 16384) && (nl === null || !nl.has(e))) {
		r = n && !(e.f & 512) && !!(U.f & 512);
		var s = U.deps;
		if (U.f & 2097152) e.rv < K && (K !== 1 && sl.push(e.rv), e.rv = cl++, G === null ? (s === null || s[e.rv - K] !== e) && (G = [e]) : G.push(e)), o = !0;
		else {
			a = U;
			var c = U.edges;
			c !== null && i.call(c, e) || (U.edges = c === null ? [e] : [...c, e]), nd(e, U);
		}
	}
	if (fc) {
		var l = cd(e);
		if (l !== void 0) {
			if (l.e) throw l.v;
			return l.v;
		}
	}
	var u;
	if (n) {
		var d = e, f = !(t & 32768) && d.edges === null;
		if (r && (d.f |= 512), !(t & 512) && !f) {
			var p = pl === 0;
			p && (pl = 1, hl = mr());
			try {
				N === null ? hn(d) : u = gn(d);
			} finally {
				p && eu(), r && (_n(d), od(d));
			}
		} else N === null ? hn(d) : u = gn(d);
		if (u !== void 0 && o) {
			var m = e.rv - K, h = il ??= Array(m + 1), g = h[m];
			g === void 0 ? h[m] = u.wv : g !== u.wv && (h[m] = -1);
		}
	} else N !== null && (u = N.get(e));
	if (a !== null && function(e, t, n) {
		var r = au(e), a = r.deps;
		r.dv === null || a !== null && i.call(a, t) || (r.deps = a === null ? [t] : [...a, t], r.dv.push(n));
	}(a, e, u === void 0 ? e.wv : u.wv), u !== void 0 && u !== e) {
		if (u.e) throw u.v;
		return u.v;
	}
	if (e.f & 8388608) throw e.v;
	return e.v;
}
function od(e) {
	if (e.f |= 512, e.edges !== null) for (let t of e.edges) nd(t, e), t.f & 2 && !(t.f & 512) && (_n(t), od(t));
}
function sd(e, t, n, r, i) {
	for (var a = 0, o = ll(), s = 0; s < t; s++) {
		var c = s < o ? e[s] : G[s - o];
		a = Math.max(a, ld(c));
	}
	hc = {
		v: r,
		wv: a,
		e: i,
		assigned: (n & se) !== 0
	};
}
function cd(e) {
	var t = e.wv > pc ? void 0 : M?.reverted_values.get(e);
	if (!(e.f & 2)) return t;
	var n = e, r = (M ?? ir()).derived_cache ??= /* @__PURE__ */ new Map(), i = r.get(n);
	if (i !== void 0) return i;
	var a = t ?? N?.get(n), o = a === void 0 ? (n.f & se) !== 0 : a.assigned, s = a === void 0 && !o ? n.dv : null, c = n.deps ?? [], l = o || s !== null, u = s?.length ?? c.length;
	a ??= {
		v: n.v,
		wv: n.wv,
		e: (n.f & oe) !== 0,
		assigned: (n.f & se) !== 0
	};
	for (var d = 0; l && d < u; d++) {
		var f = ld(c[d]);
		l = s === null ? f <= a.wv : f === s[d];
	}
	return l ? i = a : (mn(n), i = hc, a.wv < i.wv && !a.e && !i.e && n.equals.call(a, i.v) && (i.wv = a.wv)), r.set(n, i), i;
}
function ld(e) {
	return (cd(e) ?? N?.get(e) ?? e).wv;
}
function ud(e) {
	var t = _c;
	try {
		return _c = !0, e();
	} finally {
		_c = t;
	}
}
function dd(e) {
	if (!(typeof e != "object" || !e || e instanceof EventTarget)) {
		if (ce in e) fd(e);
		else if (!Array.isArray(e)) for (let t in e) {
			let n = e[t];
			typeof n == "object" && n && ce in n && fd(n);
		}
	}
}
function fd(e, t = /* @__PURE__ */ new Set()) {
	if (typeof e == "object" && e && !(e instanceof EventTarget) && !t.has(e)) {
		t.add(e), e instanceof Date && e.getTime();
		for (let n in e) try {
			fd(e[n], t);
		} catch {}
		let n = d(e);
		if (n !== Object.prototype && n !== Array.prototype && n !== Map.prototype && n !== Set.prototype && n !== Date.prototype) {
			let t = c(n);
			for (let n in t) {
				let r = t[n].get;
				if (r) try {
					r.call(e);
				} catch {}
			}
		}
	}
}
[.../* @__PURE__ */ "allowfullscreen.async.autofocus.autoplay.checked.controls.default.disabled.formnovalidate.indeterminate.inert.ismap.loop.multiple.muted.nomodule.novalidate.open.playsinline.readonly.required.reversed.seamless.selected.webkitdirectory.defer.disablepictureinpicture.disableremoteplayback".split(".")];
var pd = ["touchstart", "touchmove"];
function md(e) {
	return pd.includes(e);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/elements/events.js
var hd = Symbol("events"), gd = Symbol("propagation stopped at");
function _d(e, t, n, r = {}) {
	var i = ln != null;
	function a(...e) {
		if (i) return dc(() => n?.apply(this, e));
		var a = e[0];
		if (r.capture || sf.call(t, a), r.capture || a[gd] !== t) return dc(() => n?.call(this, a));
	}
	return function(e, t, n, r) {
		e.addEventListener(t, n, r);
	}(t, e, a, r), a;
}
function ef(e, t, n, r = {}) {
	var i = _d(t, e, n, r);
	return () => {
		(function(e, t, n, r) {
			e.removeEventListener(t, n, r);
		})(e, t, i, r);
	};
}
function tf(e, t, n) {
	(t[hd] ??= {})[e] = n;
}
var nf = /* @__PURE__ */ new Map();
function rf(e) {
	var t = /* @__PURE__ */ new Set(), n = (n) => {
		for (var r = 0; r < n.length; r++) {
			var i = n[r];
			if (lc !== null && i === "reset") for (let t of [e, Node.prototype.getRootNode.call(e)]) Node.prototype.addEventListener.call(t, i, lc, !0);
			else if (!t.has(i)) {
				t.add(i);
				var a = md(i);
				for (let t of [e, document]) {
					var o = nf.get(t);
					o === void 0 && (o = /* @__PURE__ */ new Map(), nf.set(t, o));
					var s = o.get(i);
					s === void 0 ? (Node.prototype.addEventListener.call(t, i, sf, { passive: a }), o.set(i, 1)) : o.set(i, s + 1);
				}
			}
		}
	};
	return n(a(sc)), cc.add(n), () => {
		for (var r of t) for (let t of [e, document]) {
			var i = nf.get(t), a = i.get(r);
			--a == 0 ? (Node.prototype.removeEventListener.call(t, r, sf), i.delete(r), i.size === 0 && nf.delete(t)) : i.set(r, a);
		}
		cc.delete(n);
	};
}
var af = null, of = !1;
function sf(e) {
	var t = this, n = e.cancelBubble;
	if (!(n && e[gd] === t)) {
		n || delete e[gd];
		var r = t.ownerDocument, i = e.type, a = e.composedPath?.() || [], s = a[0] || e.target;
		af = e, of || (of = !0, setTimeout(() => {
			of = !1, af = null;
		}));
		var c = 0, l = af === e && e[hd];
		if (l) {
			var u = a.indexOf(l);
			if (u !== -1 && (t === document || t === window)) {
				e[hd] = t;
				return;
			}
			var d = a.indexOf(t);
			if (d === -1) return;
			u <= d && (c = u);
		}
		if ((s = a[c] || e.target) !== t) {
			o(e, "currentTarget", {
				configurable: !0,
				get() {
					return s || r;
				}
			});
			var f = U, p = W;
			el(null), tl(null);
			try {
				for (var m, h = []; s !== null && s !== t;) {
					try {
						var g = s[hd]?.[i];
						g == null || s.disabled && e.target !== s || g.call(s, e);
					} catch (e) {
						m ? h.push(e) : m = e;
					}
					if (e.cancelBubble) {
						n || (e[gd] = t);
						break;
					}
					c++, s = c < a.length ? a[c] : null;
				}
				if (m) {
					for (let e of h) queueMicrotask(() => {
						throw e;
					});
					throw m;
				}
			} finally {
				s = null, e[hd] = t, delete e.currentTarget, el(f), tl(p);
			}
		}
	}
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/reconciler.js
var cf = globalThis?.window?.trustedTypes && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", { createHTML: (e) => e });
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/template.js
function lf(e, t) {
	var n = W;
	n.nodes === null && (n.nodes = {
		start: e,
		end: t,
		a: null,
		t: null
	});
}
/*#__NO_SIDE_EFFECTS__*/
function J(e, t) {
	var n = !!(t & 1), r, i = !e.startsWith("<!>");
	return () => {
		if (w) return lf(T, null), T;
		r === void 0 && (r = function(e) {
			var t, n = to("template");
			return function(e, t) {
				e.innerHTML = t;
			}(n, (t = e.replaceAll("<!>", "<!---->"), cf?.createHTML(t) ?? t)), n.content;
		}(i ? e : "<!>" + e), n || (r = /* @__PURE__ */ ha(r)));
		var t = function(e, t) {
			return document.importNode(e, t);
		}(r, !0);
		return n ? lf(/* @__PURE__ */ ha(t), co(t)) : lf(t, t), t;
	};
}
function uf() {
	if (w) return lf(T, null), T;
	var e = no(), t = ro(""), n = ma();
	return uo(e, t), uo(e, n), lf(t, n), e;
}
function Y(e, t) {
	if (w) {
		var n = W;
		n.f & 32768 && n.nodes.end !== null || (n.nodes.end = T), rt();
	} else e !== null && fo(e, t);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/reactivity/create-subscriber.js
function df(e) {
	let t = 0, n = ea(0), r;
	return () => {
		as() && (q(n), us(() => (t === 0 && (r = ud(() => e(() => oa(n)))), t += 1, () => {
			gt(() => {
				--t === 0 && (r?.(), r = void 0, oa(n));
			});
		})));
	};
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/blocks/boundary.js
var ff = C | te, pf = !1, mf = class {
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
			var t = W;
			t.b = this, t.f |= 128, n(e);
		}, this.parent = W.b, this.transform_error = r ?? this.parent?.transform_error ?? ((e) => e), this.#i = ds(() => {
			if (w) {
				let e = ot(this.#t);
				if (rt(), e.startsWith("[?")) {
					let t = JSON.parse(e.slice(2));
					this.#d(t);
				} else this.#u();
			} else this.#m();
		}, ff), w && (this.#e = T);
	}
	#u() {
		var e = w;
		try {
			this.#a = V(() => this.#r(this.#e));
		} catch (t) {
			e && et(!0), this.error(t);
		}
	}
	#d(e) {
		let t = ud(() => this.#n.failed), { reset: n, invoke_onerror: r } = this.#f(e);
		gt(r), t && (this.#s = V(() => {
			t(this.#e, () => e, () => n);
		}));
	}
	#f(e) {
		var t = !1, n = !1;
		let r = () => {
			this.#p() || (t ? _e() : (t = !0, n && pt(), this.#s !== null && tc(this.#s, () => {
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
					rs(e, this.#i && this.#i.parent);
				}
			}
		};
	}
	#p() {
		return (this.#i.f & (x | S)) !== 0;
	}
	#m() {
		try {
			this.local_pending_count = 0, this.#a = V(() => {
				this.#r(this.#e);
			}), ni.ensure();
		} catch (e) {
			this.error(e);
		}
	}
	defer_effect(e) {
		this.#l.push(e);
	}
	#h(e) {
		var t = W, n = U, r = k;
		tl(this.#i), el(this.#i), rn(this.#i.ctx);
		try {
			return ni.ensure().with_view(e);
		} finally {
			tl(t), el(n), rn(r);
		}
	}
	is_ready(e) {
		return e.is_boundary_ready(this.#a);
	}
	reveal() {
		if (this.is_pending = !1, this.#o && tc(this.#o, () => {
			this.#o = null;
		}), this.#c) try {
			fo(this.#e, this.#c), this.#c = null;
		} finally {}
	}
	queue_effects(e) {
		for (let t of this.#l) O(t, v), e.push(t);
		this.#l.length = 0;
	}
	update_effect_pending(e) {}
	error(t) {
		if (t === e || !pf || !ud(() => this.#n.onerror || this.#n.failed)) throw t;
		this.#g(t);
	}
	#g(e) {
		if (!pf) return;
		this.#a &&= (H(this.#a), null), this.#o &&= (H(this.#o), null), this.#s &&= (H(this.#s), null), w && (E(this.#t), it(), E(at()));
		let t = ud(() => this.#n.failed), n = (e) => {
			if (this.#p()) return;
			let { reset: n, invoke_onerror: r } = this.#f(e);
			r(), t && !this.#p() && (this.#s = this.#h(() => {
				try {
					return V(() => {
						var r = W;
						r.b = this, r.f |= 128, t(this.#e, () => e, () => n);
					});
				} catch (e) {
					return rs(e, this.#i.parent), null;
				}
			}));
		};
		gt(() => {
			if (!this.#p()) {
				var t;
				try {
					t = this.transform_error(e);
				} catch (e) {
					rs(e, this.#i && this.#i.parent);
					return;
				}
				typeof t == "object" && t && typeof t.then == "function" ? t.then(n, (e) => rs(e, this.#i && this.#i.parent)) : n(t);
			}
		});
	}
};
function X(e, t) {
	var n = t == null ? "" : typeof t == "object" ? `${t}` : t;
	n !== (e[me] ??= mo(e)) && (e[me] = n, function(e, t) {
		e.nodeValue = t;
	}(e, `${n}`));
}
function hf(e, t) {
	var n = tt;
	nt(!1);
	try {
		return gf(e, t);
	} finally {
		nt(n);
	}
}
function gf(t, { target: n, anchor: r, props: i = {}, events: a, context: o, intro: s = !0, transformError: c, renderer: l }) {
	var u = void 0, d = ls(() => {
		var s = r ?? uo(n, ma());
		new mf(s, { pending: () => {} }, (n) => {
			an({});
			var r = k;
			if (o && (r.c = o), a && (i.$$events = a), w && lf(n, null), u = t(n, i) || sn(), w && (W.nodes.end = T, T === null || oo(T) !== 8 || mo(T) !== "]")) throw ge(), e;
			on();
		}, c);
		var d = l ? null : rf(n);
		return () => {
			if (d?.(), s !== r) {
				var e = lo(s);
				e && function(e, t) {
					return e.removeChild(t);
				}(e, s);
			}
		};
	});
	return _f.set(u, d), u;
}
var _f = /* @__PURE__ */ new WeakMap(), ep = class {
	anchor;
	#e = /* @__PURE__ */ new Map();
	#t = /* @__PURE__ */ new Map();
	#n = /* @__PURE__ */ new Map();
	#r = /* @__PURE__ */ new Set();
	#i = !0;
	#a = null;
	#o = null;
	constructor(e, t = !0) {
		this.anchor = e, this.#i = t, this.#a = ln;
	}
	#s(e, t) {
		if (this.#e.has(t)) {
			if (e && t.is_skipped(e)) O(e, v), this.#c(t);
			else try {
				var n = this.#e.get(t), r = this.#t.get(n);
				if (r) rc(r), this.#r.delete(n);
				else {
					var i = this.#n.get(n);
					i && (this.#t.set(n, i.effect), this.#n.delete(n), po(co(i.fragment)), fo(this.anchor, i.fragment), r = i.effect, r.f &= ~ne, rc(r));
				}
				this.#c(t);
				for (let [e, t] of this.#t) {
					if (e === n || this.#r.has(e)) continue;
					let i = () => {
						if (Array.from(this.#e.values()).includes(e)) {
							var n = no();
							ac(t, n), t.f |= ne, rc(t), uo(n, ma()), this.#n.set(e, {
								effect: t,
								fragment: n
							});
						} else H(t);
						this.#r.delete(e), this.#t.delete(e);
					};
					this.#i || !r ? (this.#r.add(e), tc(t, i, !1)) : i();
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
		var n = j, r = eo();
		if (t && !this.#t.has(e) && !this.#n.has(e)) {
			if (r) {
				var i = no(), a = ma();
				uo(i, a);
				var o = V(() => t(a));
				o.f |= ne, n.unskip_new_effect(o), this.#n.set(e, {
					effect: o,
					fragment: i
				});
			} else this.#t.set(e, V(() => t(this.anchor)));
		}
		if (this.#e.set(n, e), w && (this.anchor = T), r) {
			for (let [t, r] of this.#t) t === e ? n.unskip_effect(r) : n.skip_effect(r);
			for (let [t, r] of this.#n) t === e ? n.unskip_effect(r.effect) : n.skip_effect(r.effect);
			this.#o ??= this.#s.bind(this, W), n.oncommit(this.#o), n.ondiscard(this.#c);
		} else if (this.#s(null, n), n !== null && n.has_skipped_branches) {
			var s = this.#t.get(e);
			s !== void 0 && n.unskip_effect(s);
		}
	}
};
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/blocks/snippet.js
function tp(e, t, ...n) {
	var r = new ep(e);
	ds(() => {
		let e = t() ?? null;
		r.ensure(e, e && ((t) => e(t, ...n)));
	}, C);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/index-client.js
function np(e) {
	k === null && ut({ name: "onMount" }), os(() => {
		let t = ud(e);
		if (typeof t == "function") return t;
	});
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/attachments/index.js
function rp(e, t = h) {
	return (n) => {
		let { update: r, destroy: i } = ud(() => e(n, t()) ?? {});
		if (r) {
			var a = !1;
			us(() => {
				let e = t();
				dd(e), a && r(e);
			}, re), a = !0;
		}
		i && function(e) {
			let t = z(0, null);
			return O(t, 0), t.teardown = e, t;
		}(i);
	};
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/blocks/if.js
function Z(e, t, n = !1) {
	var r;
	w && (r = T, rt());
	var i = new ep(e);
	function a(e, t) {
		if (w) {
			var n = ot(r);
			if (e !== parseInt(n.substring(1))) {
				var a = at();
				E(a), i.anchor = a, et(!1), i.ensure(e, t), et(!0);
				return;
			}
		}
		i.ensure(e, t);
	}
	ds(() => {
		var e = !1;
		t((t, n = 0) => {
			e = !0, a(n, t);
		}), e || a(-1, null);
	}, n ? C : 0);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/shared/attributes.js
function ip(e) {
	return typeof e == "object" ? op(e) : e ?? "";
}
var ap = /[ \t\n\r\f\v\u00a0\ufeff]+/;
function op(e) {
	var t = [], r = /* @__PURE__ */ new Map();
	function i(e) {
		var n = t.length;
		if (t.push(e), !ap.test(e)) {
			var i = r.get(e);
			i ? i.push(n) : r.set(e, [n]);
		}
	}
	function a() {
		for (t.pop(); t[t.length - 1] === "";) t.pop();
	}
	function o(e) {
		if (e) {
			if (typeof e == "string" || typeof e == "number") {
				t.length && i(" ");
				for (var s of ("" + e).match(/[^ \t\n\r\f\v\u00a0\ufeff]+|[ \t\n\r\f\v\u00a0\ufeff]/g) || []) i(s);
			} else if (n(e)) for (var c = 0; c < e.length; c++) o(e[c]);
			else if (typeof e == "object") for (var l in e) {
				var u = e[l];
				if (u && l) o(l);
				else if (u === !1) for (var d of l.split(ap)) {
					var f = r.get(d);
					if (f) {
						r.delete(d);
						for (var p of f) p < t.length - 2 ? t[p] = t[p + 1] = "" : (a(), a());
					}
				}
			}
		}
	}
	return o(e), t.join("");
}
function sp(e, t) {
	for (var n = 0; (n = e.indexOf(t, n)) >= 0;) {
		var r = n + t.length;
		if ((n === 0 || ap.test(e[n - 1])) && (r === e.length || ap.test(e[r]))) {
			if (r === e.length) return e.substring(0, n - 1);
			e = e.substring(0, n) + e.substring(r + 1);
		} else n = r;
	}
	return e;
}
function cp(e, t, n) {
	var r = e == null ? "" : "" + e;
	if (t && (r = r ? r + " " + t : t), n) for (var i of Object.keys(n)) n[i] ? r = r ? r + " " + i : i : r.length && (r = sp(r, i));
	return r === "" ? null : r;
}
function lp(e, t = !1) {
	var n = t ? " !important;" : ";", r = "";
	for (var i of Object.keys(e)) {
		var a = e[i];
		a != null && a !== "" && (r += " " + i + ": " + a + n);
	}
	return r;
}
function up(e) {
	return e[0] !== "-" || e[1] !== "-" ? e.toLowerCase() : e;
}
function dp(e, t) {
	if (t) {
		var n = "", r, i;
		if (Array.isArray(t) ? (r = t[0], i = t[1]) : r = t, e) {
			e = String(e).trim();
			var a = !1, o = 0, s = [];
			r && s.push(...Object.keys(r).map(up)), i && s.push(...Object.keys(i).map(up));
			var c = 0, l = "", u = null;
			let t = e.length;
			for (var d = 0; d <= t; d++) {
				var f = e[d];
				if (a) a === f && (a = !1);
				else if (f === "/" && e[d + 1] === "*") {
					var p = e.indexOf("*/", d + 2);
					if (p === -1) break;
					l += e.slice(c, d), d = p + 1, c = d + 1;
				} else f === "\"" || f === "'" ? a = f : f === "(" ? o++ : f === ")" ? o-- : o === 0 && (f === ":" && u === null ? u = up((l + e.slice(c, d)).trim()) : (f === ";" || d === t) && (u !== null && !s.includes(u) && (l += e.slice(c, d), n += " " + l.trim() + ";"), c = d + 1, l = "", u = null));
			}
		}
		return r && (n += lp(r)), i && (n += lp(i, !0)), (n = n.trim()) === "" ? null : n;
	}
	return e == null ? null : String(e);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/blocks/each.js
function fp(e, t, n) {
	for (var r = [], i = t.length, o, s = 0; s < i; s++) {
		let n = t[s];
		tc(n, () => {
			if (o) {
				if (o.pending.delete(n), o.done.add(n), o.pending.size === 0) {
					var t = e.outrogroups;
					mp(e, a(o.done)), t.delete(o), t.size === 0 && (e.outrogroups = null);
				}
			} else r.push(n);
		}, !1);
	}
	if (r.length === i) {
		var c = n !== null && e.pending.size === 0;
		if (c) {
			var l = n, u = lo(l);
			(function(e) {
				e.textContent = "";
			})(u), uo(u, l), e.items.clear();
		}
		mp(e, t, !c);
	} else {
		o = {
			pending: new Set(t),
			done: new Set(r)
		};
		for (let e of r) o.pending.delete(e);
		(e.outrogroups ??= /* @__PURE__ */ new Set()).add(o);
	}
}
function pp(e) {
	var t = /* @__PURE__ */ new Set();
	for (let n of e.pending.values()) for (let r of n) t.add(e.items.get(r).e);
	return t;
}
function mp(e, t, n = !0) {
	for (var r = e.pending.size > 0 ? pp(e) : void 0, i = 0; i < t.length; i++) {
		var a = t[i];
		r?.has(a) ? (a.f |= ne, ac(a, no()), rc(a), a !== e.effect.last && (Q(e, a.prev, a.next), Q(e, e.effect.last, a), Q(e, a, null))) : H(t[i], n);
	}
}
function hp(e, t) {
	if (e.outrogroups !== null) {
		for (let n of e.outrogroups) if (n.pending.has(t) || n.done.has(t)) return !0;
	}
	return !1;
}
var gp = /* @__PURE__ */ new WeakMap(), _p = {};
function em() {
	var e = gp.get(ln ?? _p);
	if (e) return e;
	var t = ma();
	return gp.set(ln ?? _p, t), t;
}
function tm(e, t, r, i, o, s = null) {
	var c = e, l = /* @__PURE__ */ new Map();
	if (t & 4) {
		var u = e;
		c = w ? E(/* @__PURE__ */ ha(u)) : uo(u, ma());
	}
	w && rt();
	var d = null, f = /* @__PURE__ */ fn(() => {
		var e = r();
		return n(e) ? e : e == null ? [] : a(e);
	}), p = /* @__PURE__ */ new Map(), m = 0;
	function h(e) {
		if (!(v.effect.f & 16384)) {
			try {
				if (v.pending.delete(e), m === 1) return;
				var n = q(f);
				v.fallback = d, rm(v, n, c, t, i), d !== null && (n.length === 0 ? d.f & 268435456 ? (d.f ^= ne, am(d, null, c)) : rc(d) : tc(d, () => {
					d = null;
				}));
			} finally {}
			_();
		}
	}
	function g(e) {
		v.pending.delete(e), v.effect.f & 16384 || _();
	}
	function _() {
		for (var e, t = v.effect.last; t !== null;) {
			var n = t.prev;
			if (t.f & 32 && t !== d) {
				if (!(t.f & 268435456)) break;
				!(e ??= pp(v)).has(t) && !hp(v, t) && H(t);
			}
			t = n;
		}
	}
	var v = {
		effect: ds(() => {
			var e = ++m === 1, n = q(f), a = n.length;
			let u = !1;
			w && ot(c) === "[!" != (a === 0) && (c = at(), E(c), et(!1), u = !0);
			for (var _ = /* @__PURE__ */ new Set(), v = j, y = eo() || !1, b = 0; b < a; b += 1) {
				w && oo(T) === 8 && mo(T) === "]" && (c = T, u = !0, et(!1));
				var x = n[b], ee = i(x, b), S = e ? null : l.get(ee);
				S ? (S.v && aa(S.v, x), S.i && aa(S.i, b), y && v.unskip_effect(S.e)) : (S = im(l, e ? c : em(), x, ee, b, o, t, r), e || (S.e.f |= ne), y && v.unskip_new_effect(S.e), l.set(ee, S)), _.add(ee);
			}
			if (a === 0 && s && !d && (e ? d = V(() => s(c)) : (d = V(() => s(em())), d.f |= ne, y && v.unskip_new_effect(d))), y && d !== null && (a === 0 ? v.unskip_effect(d) : v.skip_effect(d)), a > _.size && function(e) {
				throw Error("https://svelte.dev/e/each_key_duplicate");
			}({
				a: "",
				b: "",
				value: ""
			}), w && a > 0 && E(at()), !e || y) {
				if (p.set(v, _), y) {
					if (l.size !== _.size) for (let [e, t] of l) _.has(e) || v.skip_effect(t.e);
					v.oncommit(h), v.ondiscard(g);
				} else if (h(v), v !== null && v.has_skipped_branches) {
					for (let e of _) {
						var C = l.get(e);
						C !== void 0 && v.unskip_effect(C.e);
					}
					a === 0 && d !== null && v.unskip_effect(d);
				}
			}
			u && et(!0), q(f);
		}),
		flags: t,
		items: l,
		pending: p,
		outrogroups: null,
		fallback: d
	};
	w && (c = T);
}
function nm(e) {
	for (; e !== null && !(e.f & 32);) e = e.next;
	return e;
}
function rm(e, t, n, r, i) {
	var o = !!(r & 8), s = t.length, c = e.items, l = nm(e.effect.first), u, d = null, f, p = [], m = [], h, g, _, v;
	if (o) for (v = 0; v < s; v += 1) h = t[v], g = i(h, v), (_ = c.get(g).e).f & 268435456 || (_.nodes?.a?.measure(), (f ??= /* @__PURE__ */ new Set()).add(_));
	for (v = 0; v < s; v += 1) {
		if (h = t[v], g = i(h, v), _ = c.get(g).e, e.outrogroups !== null) for (let t of e.outrogroups) t.pending.delete(_), t.done.delete(_);
		if (_.f & 8192 && (rc(_), o && (_.nodes?.a?.unfix(), (f ??= /* @__PURE__ */ new Set()).delete(_))), _.f & 268435456) {
			if (_.f ^= ne, o && _.nodes?.a?.unfix(), _ === l) am(_, null, n), rc(_);
			else {
				var y = d ? d.next : l;
				_ === e.effect.last && (e.effect.last = _.prev), _.prev && (_.prev.next = _.next), _.next && (_.next.prev = _.prev), Q(e, d, _), Q(e, _, y), am(_, y, n), rc(_), d = _, p = [], m = [], l = nm(d.next);
				continue;
			}
		}
		if (_ !== l) {
			if (u !== void 0 && u.has(_)) {
				if (p.length < m.length) {
					var b = m[0], x;
					d = b.prev;
					var ee = p[0], S = p[p.length - 1];
					for (x = 0; x < p.length; x += 1) am(p[x], b, n);
					for (x = 0; x < m.length; x += 1) u.delete(m[x]);
					Q(e, ee.prev, S.next), Q(e, d, ee), Q(e, S, b), l = b, d = S, --v, p = [], m = [];
				} else u.delete(_), am(_, l, n), Q(e, _.prev, _.next), Q(e, _, d === null ? e.effect.first : d.next), Q(e, d, _), d = _;
				continue;
			}
			for (p = [], m = []; l !== null && l !== _;) (u ??= /* @__PURE__ */ new Set()).add(l), m.push(l), l = nm(l.next);
			if (l === null) continue;
		}
		_.f & 268435456 || p.push(_), d = _, l = nm(_.next);
	}
	if (e.outrogroups !== null) {
		for (let t of e.outrogroups) t.pending.size === 0 && (mp(e, a(t.done)), e.outrogroups?.delete(t));
		e.outrogroups.size === 0 && (e.outrogroups = null);
	}
	if (l !== null || u !== void 0) {
		var C = [];
		if (u !== void 0) for (_ of u) _.f & 8192 || C.push(_);
		for (; l !== null;) !(l.f & 268443648) && l !== e.fallback && C.push(l), l = nm(l.next);
		var te = C.length;
		if (te > 0) {
			var re = r & 4 && s === 0 ? n : null;
			if (o) {
				for (v = 0; v < te; v += 1) {
					var ie = C[v].nodes?.a;
					ie?.measure(), ie?.capture_size();
				}
				for (v = 0; v < te; v += 1) C[v].nodes?.a?.set_position();
				for (v = 0; v < te; v += 1) C[v].nodes?.a?.set_transform();
			}
			fp(e, C, re);
		}
	}
	o && gt(() => {
		if (f !== void 0) for (_ of f) _.nodes?.a?.apply();
	});
}
function im(e, t, n, r, i, a, o, s) {
	var c = o & 1 ? o & 16 ? ea(n) : /* @__PURE__ */ ta(n, !1, !1) : null, l = o & 2 ? ea(i) : null;
	return {
		v: c,
		i: l,
		e: V(() => (a(t, c ?? n, l ?? i, s), () => {
			e.delete(r);
		}))
	};
}
function am(e, t, n) {
	if (e.nodes) for (var r = e.nodes.start, i = e.nodes.end, a = t && !(t.f & 268435456) ? t.nodes.start : n; r !== null;) {
		var o = /* @__PURE__ */ ga(r);
		if (fo(a, r), r === i) return;
		r = o;
	}
}
function Q(e, t, n) {
	t === null ? e.effect.first = n : t.next = n, n === null ? e.effect.last = t : n.prev = t;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/blocks/svelte-component.js
function om(e, t, n) {
	var r;
	w && (r = T, rt());
	var i = new ep(e);
	ds(() => {
		var e = t() ?? null;
		if (w && ot(r) === "[" != (e !== null)) {
			var a = at();
			E(a), i.anchor = a, et(!1), i.ensure(e, e && ((t) => n(t, e))), et(!0);
		} else i.ensure(e, e && ((t) => n(t, e)));
	}, C);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/elements/attachments.js
function sm(e, t) {
	var n = void 0, r;
	fs(() => {
		n !== (n = t()) && (r &&= (H(r), null), n && (r = V(() => {
			(function(e) {
				return z(4, e);
			})(() => n(e));
		})));
	});
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/elements/class.js
function cm(e, t, n, r, i, a) {
	var o = e[fe];
	if (w || o !== n || o === void 0) {
		var s = cp(n, r, a);
		w && s === ho(e, "class") || (s == null ? go(e, "class") : t ? e.className = s : io(e, "class", s)), e[fe] = n;
	} else if (a && i !== a) for (var c in a) {
		var l = !!a[c];
		(i == null || l !== !!i[c]) && ts(e, c, l);
	}
	return a;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/elements/style.js
function lm(e, t = {}, n, r) {
	for (var i in n) {
		var a = n[i];
		t[i] !== a && (n[i] == null ? es(e, i) : _o(e, i, a, r));
	}
}
function um(e, t, n, r) {
	var i = e[pe];
	if (w || i !== t) {
		var a = dp(t, r);
		w && a === ho(e, "style") || (a == null ? go(e, "style") : function(e, t) {
			e.style.cssText = t;
		}(e, a)), e[pe] = t;
	} else r && (Array.isArray(r) ? (lm(e, n?.[0], r[0]), lm(e, n?.[1], r[1], "important")) : lm(e, n, r));
	return r;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/elements/attributes.js
var dm = Symbol("is custom element"), fm = Symbol("is html"), pm = he ? "link" : "LINK";
function mm(e, t, n, r) {
	var i = hm(e);
	if (!(w && (i[t] = ho(e, t), t === "src" || t === "srcset" || t === "href" && so(e) === pm))) {
		var a = i[t];
		a !== (i[t] = n) && (n == null ? go(e, t) : typeof n != "string" && _m(e).has(t) ? e[t] = n : (!w || typeof n != "number" && typeof n != "boolean" || a !== String(n)) && io(e, t, n));
	}
}
function hm(e) {
	return e[de] ??= {
		[dm]: so(e).includes("-"),
		[fm]: ln == null && e.namespaceURI === "http://www.w3.org/1999/xhtml"
	};
}
var gm = /* @__PURE__ */ new Map();
function _m(e) {
	var t = ho(e, "is"), n = t || so(e), r = gm.get(n);
	if (r) return r;
	r = /* @__PURE__ */ new Set(), customElements && (t || n.includes("-")) && !customElements.get(t || n.toLowerCase()) || gm.set(n, r);
	for (var i, a = e, o = Element.prototype; o !== a;) {
		for (var s in i = c(a)) i[s].set && s !== "innerHTML" && s !== "textContent" && s !== "innerText" && r.add(s);
		a = d(a);
	}
	return r;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/store/utils.js
function eh(e, t, n) {
	if (e == null) return t(void 0), n && n(void 0), h;
	let r = ud(() => e.subscribe(t, n));
	return r.unsubscribe ? () => r.unsubscribe() : r;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/store/shared/index.js
var th = [];
function nh(e, t = h) {
	let n = null, r = /* @__PURE__ */ new Set();
	function i(t) {
		if (ct(e, t) && (e = t, n)) {
			let t = !th.length;
			for (let t of r) t[1](), th.push(t, e);
			if (t) {
				for (let e = 0; e < th.length; e += 2) th[e][0](th[e + 1]);
				th.length = 0;
			}
		}
	}
	function a(t) {
		i(t(e));
	}
	return {
		set: i,
		update: a,
		subscribe: function(o, s = h) {
			let c = [o, s];
			return r.add(c), r.size === 1 && (n = t(i, a) || h), o(e), () => {
				if (r.delete(c), r.size === 0 && n) {
					let e = n;
					n = null, e();
				}
			};
		}
	};
}
function rh(e) {
	let t;
	return eh(e, (e) => t = e)(), t;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/reactivity/store.js
var ih = !1;
function ah(e) {
	var t = ih;
	try {
		return ih = !1, [e(), ih];
	} finally {
		ih = t;
	}
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/reactivity/props.js
var oh = {
	get(e, t) {
		let n = e.props.length;
		for (; n--;) {
			let r = e.props[n];
			if (m(r) && (r = r()), typeof r == "object" && r && t in r) return r[t];
		}
	},
	set(e, t, n) {
		let r = e.props.length;
		for (; r--;) {
			let i = e.props[r];
			m(i) && (i = i());
			let a = s(i, t);
			if (a && a.set) return a.set(n), !0;
		}
		return !1;
	},
	getOwnPropertyDescriptor(e, t) {
		let n = e.props.length;
		for (; n--;) {
			let r = e.props[n];
			if (m(r) && (r = r()), typeof r == "object" && r && t in r) {
				let e = s(r, t);
				return e && !e.configurable && (e.configurable = !0), e;
			}
		}
	},
	has(e, t) {
		if (t === ce || t === ue) return !1;
		for (let n of e.props) if (m(n) && (n = n()), n != null && t in n) return !0;
		return !1;
	},
	ownKeys(e) {
		let t = [];
		for (let n of e.props) if (m(n) && (n = n()), n) {
			for (let e in n) t.includes(e) || t.push(e);
			for (let e of Object.getOwnPropertySymbols(n)) t.includes(e) || t.push(e);
		}
		return t;
	}
};
function sh(...e) {
	return new Proxy({ props: e }, oh);
}
function ch(e, t, n, r) {
	var i = !!(n & 8), a = !!(n & 16), o = r, c = !0, l = void 0, u = () => a ? (l ??= /* @__PURE__ */ dn(r), q(l)) : (c && (c = !1, o = a ? ud(r) : r), o);
	let d;
	if (i) {
		var f = ce in e || ue in e;
		d = s(e, t)?.set ?? (f && t in e ? (n) => e[t] = n : void 0);
	}
	var p, m = !1;
	i ? [p, m] = ah(() => e[t]) : p = e[t], p === void 0 && r !== void 0 && (p = u(), d && (function(e) {
		throw Error("https://svelte.dev/e/props_invalid_value");
	}({ key: t }), d(p)));
	var h = () => {
		var n = e[t];
		return n === void 0 ? u() : (c = !0, n);
	};
	if (!(n & 4)) return h;
	if (d) {
		var g = e.$$legacy;
		return (function(e, t) {
			return arguments.length > 0 ? ((!t || g || m) && d(t ? h() : e), e) : h();
		});
	}
	var _ = (n & 1 ? dn : fn)(h);
	i && q(_);
	var v = W;
	return (function(e, t) {
		if (arguments.length > 0) {
			let n = t ? q(_) : i ? la(e) : e;
			return ra(_, n), o !== void 0 && (o = n), e;
		}
		return v.f & 16384 ? _.v : q(_);
	});
}
var lh = [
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
})), uh = /\s+/g, dh = {
	currentTimetableId: "chronos_preferences:current_timetable_id",
	themeMode: "chronos_preferences:theme_mode",
	fontSizeScale: "chronos_preferences:font_size_scale",
	timetableLayoutMode: "chronos_preferences:timetable_layout_mode",
	wallpaperSource: "chronos_preferences:wallpaper_source",
	wallpaperColorEnabled: "chronos_preferences:wallpaper_color_enabled",
	wallpaperMaskEnabled: "chronos_preferences:wallpaper_mask_enabled",
	capsuleCornerStyle: "chronos_preferences:capsule_corner_style",
	hapticFeedbackEnabled: "chronos_preferences:haptic_feedback_enabled",
	reduceMotionEnabled: "chronos_preferences:reduce_motion_enabled",
	prepareReminderMinutes: "chronos_preferences:prepare_reminder_minutes",
	classNotificationsEnabled: "chronos_preferences:class_notifications_enabled",
	analyticsEnabled: "chronos_preferences:analytics_enabled",
	currentPeriodHighlightEnabled: "chronos_preferences:current_period_highlight_enabled",
	visualThemeId: "chronos_preferences:visual_theme_id",
	locale: "chronos_preferences:locale"
}, fh = {
	schemaVersion: 1,
	themeMode: "auto",
	fontSizeScale: 1,
	wallpaperSource: "none",
	wallpaperColorEnabled: !1,
	wallpaperMaskEnabled: !0,
	timetableLayoutMode: "compact",
	capsuleCornerStyle: "sharp",
	hapticFeedbackEnabled: !0,
	reduceMotionEnabled: !1,
	prepareReminderMinutes: 30,
	classNotificationsEnabled: !1,
	analyticsEnabled: !0,
	currentPeriodHighlightEnabled: !1
};
// packages/core/src/algorithms/date.ts
function $(e) {
	let t = e.trim();
	if (!/^\d{4}-\d{2}-\d{2}$/.test(t)) throw Error(`Invalid ISO date: ${e}`);
	let n = /* @__PURE__ */ new Date(`${t}T12:00:00.000Z`);
	if (ph(n) !== t) throw Error(`Invalid ISO date: ${e}`);
	return n;
}
function ph(e) {
	return `${String(e.getUTCFullYear()).padStart(4, "0")}-${String(e.getUTCMonth() + 1).padStart(2, "0")}-${String(e.getUTCDate()).padStart(2, "0")}`;
}
function mh(e) {
	let t = new Date(e.getTime()), n = t.getUTCDay(), r = n === 0 ? -6 : 1 - n;
	return t.setUTCDate(t.getUTCDate() + r), t;
}
function hh(e, t) {
	let n = new Date(e.getTime());
	return n.setUTCDate(n.getUTCDate() + t), n;
}
function gh(e, t) {
	return hh(e, t * 7);
}
function _h(e, t) {
	return Math.floor((t.getTime() - e.getTime()) / 6048e5);
}
function eg(e, t) {
	return e.getTime() < t.getTime();
}
function tg(e) {
	return ph(mh($(e)));
}
function ng(e = /* @__PURE__ */ new Date()) {
	return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
}
// packages/core/src/algorithms/calendar.ts
var rg = class {
	normalizeTermStartDate(e, t) {
		let n = tg(t);
		if (!e.trim()) return n;
		try {
			return ph(mh($(e)));
		} catch {
			let t = this.inferTermStartDateFromTermName(e);
			return t ? ph(mh(t)) : n;
		}
	}
	inferTermStartDateFromTermName(e) {
		let t = /(20\d{2})\D+(20\d{2})[^\d]*([12])/.exec(e);
		if (!t) return null;
		let n = Number.parseInt(t[1], 10), r = Number.parseInt(t[2], 10);
		return t[3] === "1" ? new Date(Date.UTC(n, 8, 1, 12)) : new Date(Date.UTC(r, 2, 1, 12));
	}
	calculateAcademicWeek(e, t) {
		let n = t ?? ig, r = $(this.normalizeTermStartDate(n.termStartDate, e)), i = $(e);
		if (eg(i, r)) return n.startWeek;
		let a = _h(r, i);
		return Math.min(n.startWeek + a, n.endWeek);
	}
	resolveWeekStart(e, t, n) {
		return ph(gh($(this.normalizeTermStartDate(e.termStartDate, n)), t - e.startWeek));
	}
	resolveCourseDate(e, t, n, r) {
		return ph(hh($(this.resolveWeekStart(e, t, r)), n - 1));
	}
}, ig = {
	termStartDate: "",
	startWeek: 1,
	endWeek: 20,
	periodTimes: []
};
// packages/core/src/algorithms/holiday-calendar.ts
function ag(e) {
	let t = /* @__PURE__ */ new Map();
	if (!e.length) return t;
	for (let n of e) t.set(n.date, { ...n });
	return t;
}
// packages/core/src/algorithms/course-schedule.ts
function og(e, t) {
	let n = e.dayOfWeek, r = e.startPeriod, i = e.endPeriod;
	return Number.isInteger(n) && n >= 1 && n <= 7 && Number.isInteger(r) && Number.isInteger(i) && r >= 1 && i >= r && function(e, t) {
		return e.endPeriod >= 1 && e.startPeriod <= t;
	}(e, t);
}
function sg(e) {
	try {
		return ph($(e)) === e;
	} catch {
		return !1;
	}
}
function cg(e, t, n) {
	if (n && !(sg(n.startDateIso) && sg(n.endDateIso) && n.startDateIso <= n.endDateIso)) throw RangeError("Expected an inclusive ISO date range");
	let r = e.academicConfig;
	if (!(sg(r.termStartDate) && Number.isInteger(r.startWeek) && Number.isInteger(r.endWeek) && r.startWeek >= 1 && r.endWeek >= r.startWeek)) return [];
	let i = new rg(), a = $(i.resolveWeekStart(r, r.startWeek, r.termStartDate)), o = n ? Math.max(r.startWeek, r.startWeek + _h(a, $(n.startDateIso))) : r.startWeek, s = n ? Math.min(r.endWeek, r.startWeek + _h(a, $(n.endDateIso))) : r.endWeek, c = ag(t), l = e.courses.filter((e) => og(e, r.periodTimes.length)), u = [];
	for (let t = o; t <= s; t++) for (let a of l) {
		if (a.weeks.length && !a.weeks.includes(t)) continue;
		let o = i.resolveCourseDate(r, t, a.dayOfWeek, r.termStartDate);
		n && (o < n.startDateIso || o > n.endDateIso) || c.has(o) || u.push({
			timetableId: e.id,
			timetableName: e.name,
			course: a,
			dateIso: o,
			academicWeek: t
		});
	}
	return u.sort((e, t) => e.dateIso.localeCompare(t.dateIso));
}
// packages/core/src/algorithms/period-clock.ts
function lg(e) {
	let t = /^(\d{1,2}):(\d{2})$/.exec(e.trim());
	return t ? Number(t[1]) * 60 + Number(t[2]) : 0;
}
function ug(e) {
	return e.map((e) => ({
		index: e.index,
		startMinutes: lg(e.startTime),
		endMinutes: lg(e.endTime)
	})).sort((e, t) => e.index - t.index);
}
function dg(e) {
	return e.getHours() * 60 + e.getMinutes();
}
function fg(e, t, n = "upcomingOrLast") {
	if (n === "withinDay") {
		let n = e.at(-1);
		if (!n || t < 0 || t > n.endMinutes) return null;
	}
	let r = null;
	for (let n of e) {
		if (t >= n.startMinutes && t <= n.endMinutes) return n.index;
		r == null && t < n.startMinutes && (r = n.index);
	}
	return n === "none" ? null : r ?? e.at(-1)?.index ?? null;
}
// packages/core/src/types/services.ts
function pg(e) {
	return { key: e };
}
var mg = pg("analytics"), hg = pg("hostNavigation"), gg = pg("coursePresentation");
// packages/core/src/i18n/i18n-catalog.ts
function _g(e, t) {
	return t ? e.replace(/\{(\w+)\}/g, (e, n) => {
		let r = t[n];
		return r == null ? `{${n}}` : typeof r == "string" || typeof r == "number" || typeof r == "boolean" ? String(r) : JSON.stringify(r);
	}) : e;
}
// packages/core/src/types/mountable.ts
var e_ = Symbol.for("chronos.mountable");
// packages/core/src/plugin/define-chronos-plugin.ts
function t_(e, t, n = "zh-cn") {
	return e[n]?.[t] ?? e.en?.[t] ?? t;
}
function n_(e) {
	let t;
	return {
		id: e.id,
		name: () => t?.(e.nameKey) ?? t_(e.messages, e.nameKey),
		version: e.version ?? "1.3.11",
		description: e.descriptionKey ? () => t?.(e.descriptionKey) ?? t_(e.messages, e.descriptionKey) : void 0,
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
// packages/core/src/constants/storage-namespace.ts
function r_(e) {
	let t = e.replace(/\/+$/, "") || "/", n = `chronos:${t}:`;
	return {
		prefix: n,
		databaseName: `${n}db`,
		localeCookie: `chronos_${encodeURIComponent(t)}_locale`,
		key: (e) => n + e
	};
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/store/index-client.js
function i_(e) {
	let t, n = df((n) => {
		let r = !1, i = eh(e, (e) => {
			t = e, r && n();
		});
		return r = !0, i;
	});
	function r() {
		return as() ? (n(), t) : rh(e);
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
	if (ua === void 0) {
		ua = window;
		var e = Element.prototype, t = Node.prototype, n = Text.prototype;
		da = s(t, "firstChild").get, fa = s(t, "nextSibling").get, f(e) && (e[fe] = void 0, e[de] = null, e[pe] = void 0, e.__e = void 0), f(n) && (n[me] = void 0);
	}
})(), typeof window < "u" && ((globalThis.__svelte ??= {}).v ??= /* @__PURE__ */ new Set()).add("5");
// packages/ui-kit/src/overlay/history-overlay.ts
var a_ = Symbol("overlay-lifecycle"), o_ = class {
	#e;
	#t;
	constructor(e, t) {
		this.#e = e, this.#t = df(t);
	}
	get current() {
		return this.#t(), this.#e();
	}
}, s_ = /\(.+\)/, c_ = /* @__PURE__ */ new Set([
	"all",
	"print",
	"screen",
	"and",
	"or",
	"not",
	"only"
]), l_ = class extends o_ {
	constructor(e, t) {
		let n = s_.test(e) || e.split(/[\s,]+/).some((e) => c_.has(e.toLowerCase())) ? e : `(${e})`, r = typeof window < "u" ? window.matchMedia(n) : null;
		super(() => r === null ? t ?? !1 : r.matches, (e) => {
			if (r !== null) return ef(r, "change", e);
		});
	}
};
// packages/ui-kit/src/form/date-field-utils.ts
function u_(e) {
	return e?.toLowerCase() === "en" ? "en" : "zh-CN";
}
// packages/ui-kit/src/motion/motion.ts
function d_(e) {
	if (typeof window < "u") try {
		let t = typeof document < "u" ? document.documentElement?.dataset?.chronosBase ?? "" : "";
		return localStorage.getItem(r_(t).key(e));
	} catch {
		return null;
	}
}
// packages/ui-kit/src/platform/native-bridge.ts
var f_ = "__CHRONOS_NATIVE__";
function p_() {
	if (typeof window > "u") return null;
	let e = window[f_];
	return typeof e == "object" && e && typeof e.callNative == "function" ? e : null;
}
// packages/ui-kit/src/haptic/haptic.ts
var m_ = () => typeof navigator < "u" && typeof navigator.vibrate == "function", h_ = () => m_() && (!("userActivation" in navigator) || navigator.userActivation.hasBeenActive);
function g_(e) {
	if (!h_()) return !1;
	try {
		return navigator.vibrate(e);
	} catch {
		return !1;
	}
}
function __(e, t) {
	if (!function() {
		let e = d_(dh.hapticFeedbackEnabled);
		return e !== void 0 && e !== "0" && e !== "false";
	}()) return !1;
	let n = p_();
	return n ? (n.callNative("haptic", e.method, e.params ?? {}).catch(() => {
		g_(t);
	}), !0) : g_(t);
}
var e1 = {
	selection: () => __({ method: "selection" }, 15),
	light: () => __({
		method: "vibrate",
		params: { duration: 12 }
	}, 12),
	medium: () => __({
		method: "impact",
		params: { style: "medium" }
	}, 50),
	heavy: () => __({
		method: "impact",
		params: { style: "heavy" }
	}, 80),
	success: () => __({
		method: "notification",
		params: { type: "success" }
	}, [
		30,
		60,
		40
	]),
	warning: () => __({
		method: "notification",
		params: { type: "warning" }
	}, [
		50,
		60,
		50
	]),
	cancel: () => g_(0)
};
// packages/ui-kit/src/components/segmented-control.ts
function t1(e, t, n = !1) {
	let r = e.currentTarget;
	if (!(r instanceof HTMLButtonElement)) return null;
	let i = r.parentElement?.querySelectorAll(":scope > button"), a;
	if (!i?.length) return null;
	switch (e.key) {
		case "ArrowRight":
		case "ArrowDown":
			if (e.key === "ArrowDown" && !n) return null;
			a = (t + 1) % i.length;
			break;
		case "ArrowLeft":
		case "ArrowUp":
			if (e.key === "ArrowUp" && !n) return null;
			a = (t - 1 + i.length) % i.length;
			break;
		case "Home":
			a = 0;
			break;
		case "End":
			a = i.length - 1;
			break;
		default: return null;
	}
	return e.preventDefault(), i[a]?.focus(), a;
}
// packages/ui-kit/src/components/SegmentedControl.svelte
var n1 = /* @__PURE__ */ J("<div class=\"ui-segmented-thumb svelte-18hs0qh\" aria-hidden=\"true\"></div>"), r1 = /* @__PURE__ */ J("<button type=\"button\"> </button>"), i1 = /* @__PURE__ */ J("<div><!> <!></div>");
function a1(e, t) {
	an(t, !0);
	let n = ch(t, "class", 3, ""), r = ch(t, "animateThumb", 3, !0), i = ch(t, "semantics", 3, "tabs"), a = /* @__PURE__ */ A(() => t.segments.findIndex((e) => e.value === t.value)), o = /* @__PURE__ */ A(() => t.segments.length), s = /* @__PURE__ */ A(() => q(a) < 0 ? 0 : q(a));
	function c(e) {
		let t;
		(function(e) {
			return is("$effect.pre"), z(0, e);
		})(() => {
			let n = q(s), r = t === void 0 || n > t;
			e.style.setProperty("--left-delay", r ? "80ms" : "0ms"), e.style.setProperty("--right-delay", r ? "0ms" : "80ms"), t = n;
		});
	}
	function l(e) {
		e !== t.value && e1.medium(), t.onValueChange(e);
	}
	function u(e, n) {
		let r = t1(e, n, i() === "options");
		if (r === null || r === n) return;
		let a = t.segments[r]?.value;
		a !== void 0 && l(a);
	}
	var d = i1(), f = I(d), p = (e) => {
		var t = n1();
		let n;
		sm(t, () => c), B(() => n = um(t, "", n, {
			left: `calc(var(--ui-segmented-track-padding, 0.25rem) + ${q(s) ?? ""} * ((100% - var(--ui-segmented-track-padding, 0.25rem) * 2) / ${q(o) ?? ""}))`,
			right: `calc(var(--ui-segmented-track-padding, 0.25rem) + ${q(o) - q(s) - 1} * ((100% - var(--ui-segmented-track-padding, 0.25rem) * 2)
			/ ${q(o) ?? ""}))`,
			transition: r() ? void 0 : "none"
		})), Y(e, t);
	};
	Z(f, (e) => {
		q(o) > 0 && q(a) >= 0 && e(p);
	}), tm(R(f, 2), 19, () => t.segments, (e) => e.value, (e, n, r) => {
		var o = r1(), s = L(o, !0);
		B(() => {
			mm(o, "id", q(n).id), mm(o, "role", i() === "tabs" ? "tab" : "radio"), mm(o, "aria-controls", i() === "tabs" ? q(n).controls : void 0), mm(o, "aria-selected", i() === "tabs" ? t.value === q(n).value : void 0), mm(o, "aria-checked", i() === "options" ? t.value === q(n).value : void 0), mm(o, "tabindex", t.value === q(n).value || q(a) < 0 && q(r) === 0 ? 0 : -1), cm(o, 1, `ui-segmented-tab text-label-large relative z-10 flex-1 cursor-pointer rounded-control py-2 text-center transition-[color] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-1 ${t.value === q(n).value ? "text-on-secondary-container" : "text-on-surface-variant hover:text-on-surface"}`), X(s, q(n).label);
		}), tf("click", o, () => l(q(n).value)), tf("keydown", o, (e) => u(e, q(r))), Y(e, o);
	}), D(d), B(() => {
		cm(d, 1, `ui-segmented-track ${n() ?? ""}`, "svelte-18hs0qh"), mm(d, "role", i() === "tabs" ? "tablist" : "radiogroup"), mm(d, "aria-label", t.ariaLabel);
	}), Y(e, d), on();
}
uc(["click", "keydown"]);
// packages/ui-kit/src/plugin-screen/PluginScreenFailure.svelte
var o1 = /* @__PURE__ */ J("<div class=\"flex flex-col items-center gap-3 p-4 text-center\"><p class=\"text-body-medium text-error\" role=\"alert\"> </p> <button type=\"button\" class=\"ui-btn ui-btn-outlined\"> </button></div>");
function s1(e, t) {
	an(t, !0);
	let n = (e, n) => t.controller?.translatePlugin("host-ui", e) ?? n;
	var r = o1(), i = I(r), a = L(i, !0), o = R(i, 2), s = L(o, !0);
	D(r), B((e, t) => {
		X(a, e), X(s, t);
	}, [() => n("pluginScreen.failed", "Plugin screen failed to load"), () => n("pluginScreen.retry", "Reload")]), tf("click", o, function(...e) {
		t.retry?.apply(this, e);
	}), Y(e, r), on();
}
uc(["click"]);
// packages/ui-kit/src/actions/scroll-reveal-scrollbar.ts
var c1 = 900, l1 = 24, u1 = /* @__PURE__ */ new Set([
	"flex-1",
	"min-h-0",
	"h-full",
	"w-full",
	"mx-auto",
	"grow",
	"shrink-0"
]);
function d1(e) {
	let t = [], n = [];
	for (let r of e) (u1.has(r) || r.startsWith("max-w-") ? t : n).push(r);
	return {
		hostClasses: t,
		scrollClasses: n
	};
}
function f1(e, t, n, r = l1) {
	if (t <= n + 1) return {
		visible: !1,
		height: 0,
		offset: 0
	};
	let i = Math.max(n / t * n, r);
	return {
		visible: !0,
		height: i,
		offset: e / (t - n) * (n - i)
	};
}
function p1(e) {
	let t = e.parentNode;
	if (!t) return { destroy() {} };
	let n = document.createElement("div");
	n.className = "secondary-scroll-host";
	let { hostClasses: r, scrollClasses: i } = d1(e.classList);
	e.className = i.join(" "), n.classList.add(...r);
	let a = document.createElement("div");
	a.className = "secondary-scroll-thumb", a.setAttribute("aria-hidden", "true"), t.insertBefore(n, e), n.append(e, a);
	let o = !e.classList.contains("h-full");
	o && e.classList.add("h-full", "w-full");
	let s, c = () => {
		let t = f1(e.scrollTop, e.scrollHeight, e.clientHeight);
		a.style.display = t.visible ? "" : "none", t.visible && (a.style.height = `${t.height}px`, a.style.transform = `translateY(${t.offset}px)`);
	}, l = () => {
		n.classList.add("is-scrolling"), c(), clearTimeout(s), s = setTimeout(() => {
			n.classList.remove("is-scrolling"), s = void 0;
		}, c1);
	};
	e.addEventListener("scroll", l, { passive: !0 });
	let u = new ResizeObserver(c);
	return u.observe(e), c(), { destroy() {
		e.removeEventListener("scroll", l), u.disconnect(), clearTimeout(s), n.classList.remove("is-scrolling"), n.isConnected && (t.isConnected && t.insertBefore(e, n), n.remove()), e.classList.add(...r), o && e.classList.remove("h-full", "w-full");
	} };
}
// packages/ui-kit/src/plugin-screen/PluginScreenShell.svelte
var m1 = /* @__PURE__ */ J("<header><!></header>"), h1 = /* @__PURE__ */ J("<section><!></section>"), g1 = /* @__PURE__ */ J("<button type=\"button\"> </button>"), _1 = /* @__PURE__ */ J("<div class=\"bottom-bar plugin-bottom-actions\"><div class=\"mx-auto flex h-full w-full max-w-lg items-center gap-3\"></div></div>"), e0 = /* @__PURE__ */ J("<div class=\"flex h-full min-h-0 flex-1 flex-col overflow-hidden\"><!> <div><div><!> <!></div></div> <!></div>");
function t0(e, t) {
	an(t, !0);
	let n = ch(t, "headerClass", 3, "relative z-10 shrink-0 border-b border-outline/10 bg-surface/90 px-4 pt-6 pb-4 backdrop-blur-sm"), r = ch(t, "compactHeaderClass", 3, "ui-section-surface ui-section-surface--comfortable"), i = ch(t, "scrollClass", 3, "ui-page-surface secondary-scroll relative z-0 min-h-0 flex-1 overflow-y-auto"), a = ch(t, "contentClass", 3, "mx-auto flex w-full max-w-lg flex-col gap-4 p-4 pb-[max(1rem,env(safe-area-inset-bottom,0px))]"), o = new l_("(orientation: landscape) and (max-height: 500px)");
	os(() => t.actions ? t.edgeActions?.register(t.actions) : void 0);
	var s = e0(), c = I(s), l = (e) => {
		var r = m1();
		tp(I(r), () => t.header), D(r), B(() => cm(r, 1, ip(n()))), Y(e, r);
	};
	Z(c, (e) => {
		t.header && !o.current && e(l);
	});
	var u = R(c, 2), d = I(u), f = I(d), p = (e) => {
		var n = h1();
		tp(I(n), () => t.header), D(n), B(() => cm(n, 1, ip(r()))), Y(e, n);
	};
	Z(f, (e) => {
		t.header && o.current && e(p);
	}), tp(R(f, 2), () => t.children), D(d), D(u), sm(u, () => rp(p1));
	var m = R(u, 2), h = (e) => {
		var n = _1(), r = I(n);
		tm(r, 21, () => t.actions, (e) => e.id, (e, t) => {
			var n = g1(), r = L(n, !0);
			B(() => {
				cm(n, 1, `ui-btn ${q(t).variant === "outlined" ? "ui-btn-outlined" : "ui-btn-filled"} flex-1`), function(e, t, n) {
					var r = hm(e);
					t in r && r[t] === n || (r[t] = n, e[t] = n);
				}(n, "disabled", q(t).disabled), X(r, q(t).label);
			}), tf("click", n, () => void q(t).onClick()), Y(e, n);
		}), D(r), D(n), Y(e, n);
	};
	Z(m, (e) => {
		t.actions && t.actions.length > 0 && e(h);
	}), D(s), B(() => {
		cm(u, 1, ip(i())), cm(d, 1, ip(a()));
	}), Y(e, s), on();
}
uc(["click"]);
// packages/ui-kit/src/plugin-screen/MountableSvelteHost.svelte
var n0 = /* @__PURE__ */ J("<div class=\"flex h-full min-h-0 w-full flex-1 flex-col overflow-hidden\"><!></div>");
function r0(e, t) {
	an(t, !0), function(e, t) {
		return function(e, t) {
			return e === null && ut({ name: t }), e.c ??= new Map(nn(e) || void 0);
		}(k, "setContext").set(e, t), t;
	}(a_, ud(() => rh(t.propsStore)).overlayParent);
	let n = /* @__PURE__ */ A(() => t.component), r = /* @__PURE__ */ A(() => i_(t.propsStore).current);
	var i = n0();
	(function(e, t, n, r) {
		pf = !0, new mf(e, t, n, r);
	})(I(i), {
		onerror: (e) => {
			console.error("[MountableSvelteHost] render failed:", e), t.onFailure?.(e);
		},
		failed: (e, t = h, n = h) => {
			s1(e, {
				get controller() {
					return q(r).controller;
				},
				get retry() {
					return n();
				}
			});
		}
	}, (e) => {
		var t = uf();
		om(_a(t), () => q(n), (e, t) => {
			t(e, sh(() => q(r)));
		}), Y(e, t);
	}), D(i), Y(e, i), on();
}
// packages/ui-kit/src/i18n/plugin-text.ts
function i0(e, t, n, r, i) {
	let a = n["zh-cn"]?.[r] ?? n.en?.[r] ?? String(r);
	if (!e) return _g(a, i);
	let o = e.translatePlugin(t, r, i);
	return o === r ? _g(a, i) : o;
}
// packages/plugins/today/src/messages.ts
var a0 = {
	"zh-cn": {
		"plugin.name": "今日",
		"plugin.description": "快速查看当天课程",
		"tab.label": "今日",
		"screen.title": "今日",
		"screen.week": "第 {week} 周",
		"screen.scope.active": "当前课表",
		"screen.scope.all": "全部课表",
		"screen.summary.count": "共 {count} 节课",
		"screen.empty.noTimetable": "请先选择或创建课表",
		"screen.empty.noCourses": "今天没有课",
		"screen.loading": "正在加载课程…",
		"screen.queryFailed": "课程加载失败，请重试",
		"screen.stale": "下方显示上次加载的课程，可能不是最新结果。",
		"screen.retry": "重试",
		"screen.scope.saveFailed": "范围未能保存，本次选择仍可使用",
		"screen.status.current": "上课中",
		"screen.status.preparing": "准备上课",
		"screen.course.timetable": "{name}",
		"screen.course.periodSingle": "第 {n} 节",
		"screen.course.periodRange": "第 {start}-{end} 节",
		"config.scope.title": "范围"
	},
	en: {
		"plugin.name": "Today",
		"plugin.description": "Quickly view today's courses",
		"tab.label": "Today",
		"screen.title": "Today",
		"screen.week": "Week {week}",
		"screen.scope.active": "Current timetable",
		"screen.scope.all": "All timetables",
		"screen.summary.count": "{count} course(s) today",
		"screen.empty.noTimetable": "Select or create a timetable first",
		"screen.empty.noCourses": "No classes today",
		"screen.loading": "Loading courses…",
		"screen.queryFailed": "Could not load courses. Try again.",
		"screen.stale": "The last successful courses are shown below and may differ from the current date or scope.",
		"screen.retry": "Retry",
		"screen.scope.saveFailed": "The scope could not be saved. Your selection still applies for now.",
		"screen.status.current": "Now",
		"screen.status.preparing": "Get ready",
		"screen.course.timetable": "{name}",
		"screen.course.periodSingle": "Period {n}",
		"screen.course.periodRange": "Periods {start}–{end}",
		"config.scope.title": "Scope"
	}
}, o0 = "tool-today", s0 = { preparingStatusShown: "preparing_status_shown" };
function c0(e, t, n, r = ug(t)) {
	let i = r.find((t) => t.index === e.startPeriod);
	return i && n < i.startMinutes ? i.startMinutes - n : null;
}
function l0(e, t, n, r, i = 0, a = ug(t)) {
	let o = a.find((t) => t.index === e.startPeriod), s = a.find((t) => t.index === e.endPeriod);
	return o && s ? n > s.endMinutes ? "past" : n >= o.startMinutes ? "current" : i > 0 && o.startMinutes - n <= i ? "preparing" : "upcoming" : r == null ? "upcoming" : e.endPeriod < r ? "past" : e.startPeriod <= r && e.endPeriod >= r ? "current" : "upcoming";
}
function u0(e, t, n, r) {
	return function(e, t) {
		return e.sort((e, n) => e.course.startPeriod - n.course.startPeriod || e.course.endPeriod - n.course.endPeriod || e.course.name.localeCompare(n.course.name, t));
	}(e, r).map((e) => {
		let r = ug(e.periodTimes);
		return {
			hit: e,
			timeRange: function(e, t, n) {
				let r = e.find((e) => e.index === t), i = e.find((e) => e.index === n);
				return r && i ? {
					startTime: r.startTime,
					endTime: i.endTime
				} : null;
			}(e.periodTimes, e.course.startPeriod, e.course.endPeriod),
			status: l0(e.course, e.periodTimes, t, fg(r, t), n, r),
			minutesUntilStart: c0(e.course, e.periodTimes, t, r)
		};
	});
}
async function d0(e, t) {
	let { todayIso: n, scope: r, timetable: i, getHolidays: a } = t;
	if (!i) return [];
	let o = (e) => function(e, t, n) {
		return cg(e, n, {
			startDateIso: t,
			endDateIso: t
		}).map(({ timetableId: e, timetableName: t, course: n }) => ({
			timetableId: e,
			timetableName: t,
			course: n
		}));
	}(e, n, a(e)).map((t) => ({
		...t,
		periodTimes: e.academicConfig.periodTimes
	}));
	if (r === "active") return o(i);
	let s = await e.listTimetables();
	return (await Promise.all(s.map((t) => e.getTimetable(t.id)))).flatMap((e) => e ? o(e) : []);
}
// packages/plugins/today/src/today-screen.svelte.ts
function f0(e, t) {
	return `${e} ${t.replace(/^【调】/, "").replace(/[★☆〇■◆]$/u, "").trim().replace(uh, " ")}`;
}
var p0 = {
	phase: "loading",
	error: null,
	hasResult: !1,
	saveError: null
}, m0 = class {
	controller;
	context;
	#e = /* @__PURE__ */ F(null);
	get snapshot() {
		return q(this.#e);
	}
	set snapshot(e) {
		ra(this.#e, e);
	}
	#t = /* @__PURE__ */ F("active");
	get scope() {
		return q(this.#t);
	}
	set scope(e) {
		ra(this.#t, la(e));
	}
	#n = /* @__PURE__ */ F([]);
	get courseEntries() {
		return q(this.#n);
	}
	set courseEntries(e) {
		ra(this.#n, e);
	}
	#r = /* @__PURE__ */ F(/* @__PURE__ */ new Map());
	get paintByCourseKey() {
		return q(this.#r);
	}
	set paintByCourseKey(e) {
		ra(this.#r, e);
	}
	#i = /* @__PURE__ */ F(p0);
	get state() {
		return q(this.#i);
	}
	set state(e) {
		ra(this.#i, e);
	}
	hits = [];
	disposed = !1;
	unsubscribeSnapshot;
	unsubscribeConfig;
	courseRequest = 0;
	paintRequest = 0;
	saveRequest = 0;
	queryKey = "";
	paletteRevision;
	queryDirty = !1;
	paintsDirty = !1;
	queued;
	get now() {
		return this.snapshot?.now ?? /* @__PURE__ */ new Date();
	}
	get today() {
		return this.snapshot?.todayIso || ng();
	}
	get prepareReminderMinutes() {
		return this.snapshot?.userPreferences.prepareReminderMinutes ?? fh.prepareReminderMinutes;
	}
	updateStatuses() {
		this.courseEntries = u0(this.hits, dg(this.now), this.prepareReminderMinutes, u_(this.snapshot?.locale));
	}
	async refreshPaints() {
		let e = ++this.paintRequest, t = this.courseEntries;
		try {
			let n = this.context?.tryService(gg), r = /* @__PURE__ */ new Map();
			n && await Promise.all([...new Set(t.map((e) => e.hit.timetableId))].map(async (e) => {
				let t = await n.resolveCoursePaintsForTimetable(e);
				for (let [n, i] of t) r.set(f0(e, n), i);
			})), !this.disposed && e === this.paintRequest && (this.paintByCourseKey = r);
		} catch (t) {
			if (this.disposed || e !== this.paintRequest) return;
			console.error("[today] course colors failed", t), this.paintByCourseKey = /* @__PURE__ */ new Map();
		}
	}
	failQuery(e) {
		console.error("[today] course query failed", e), this.state = {
			...this.state,
			phase: "failed",
			error: e
		};
	}
	async queryCourses() {
		let e = ++this.courseRequest, t = this.snapshot?.currentTimetable;
		if (this.state = {
			...this.state,
			phase: "loading",
			error: null
		}, !this.controller || !t) this.hits = [], this.courseEntries = [], this.paintByCourseKey = /* @__PURE__ */ new Map(), this.state = {
			...this.state,
			phase: "ready",
			hasResult: !0
		};
		else try {
			let n = await d0(this.context.query, {
				todayIso: this.today,
				scope: this.scope,
				timetable: t,
				getHolidays: (e) => this.context.calendar.getHolidays(e)
			});
			if (this.disposed || e !== this.courseRequest) return;
			this.hits = n, this.updateStatuses(), this.state = {
				...this.state,
				phase: "ready",
				error: null,
				hasResult: !0
			}, await this.refreshPaints();
		} catch (t) {
			if (this.disposed || e !== this.courseRequest) return;
			this.failQuery(t), ++this.paintRequest;
		}
	}
	schedule() {
		if (this.disposed || !this.snapshot) return Promise.resolve();
		let e = this.snapshot.currentTimetable, t = JSON.stringify([
			this.today,
			this.scope,
			this.snapshot.calendarRevision,
			e?.id,
			e?.academicConfig,
			e?.courses,
			this.scope === "all" ? this.snapshot.timetables.map((e) => [e.id, e.updatedAt]) : null
		]);
		return t !== this.queryKey && (this.queryKey = t, this.queryDirty = !0, ++this.courseRequest, ++this.paintRequest), this.paletteRevision !== this.snapshot.coursePaletteRevision && (this.paletteRevision = this.snapshot.coursePaletteRevision, this.paintsDirty = !0, ++this.paintRequest), this.queued ??= Promise.resolve().then(async () => {
			if (this.queued = void 0, this.disposed) return;
			let e = this.queryDirty, t = this.paintsDirty;
			if (this.queryDirty = !1, this.paintsDirty = !1, e) await this.queryCourses();
			else if (this.state.phase === "ready") try {
				this.updateStatuses(), t && await this.refreshPaints();
			} catch (e) {
				this.disposed || this.failQuery(e);
			}
		}), this.queued;
	}
	readConfig(e) {
		this.scope = e.scope === "all" ? "all" : "active";
	}
	async init(e, t) {
		if (this.disposed || this.controller || (this.controller = e, this.context = t, this.readConfig(t.config), await Promise.resolve(), this.disposed)) return;
		let n = t.on("config:changed", (e) => {
			this.disposed || e.pluginId !== this.context?.pluginId || (this.readConfig(e.config), this.schedule());
		});
		this.unsubscribeConfig = () => n.dispose(), this.unsubscribeSnapshot = e.snapshot.subscribe((e) => {
			this.snapshot = e, this.schedule();
		}), await this.queued;
	}
	async persistScope(e) {
		if (this.disposed || !this.controller) return;
		let t = ++this.saveRequest;
		this.scope !== e && e1.medium(), this.scope = e, this.state = {
			...this.state,
			saveError: null
		};
		let n = this.schedule();
		try {
			await this.context.updateConfig({ scope: e });
		} catch (e) {
			!this.disposed && t === this.saveRequest && (console.error("[today] scope save failed", e), this.state = {
				...this.state,
				saveError: e
			});
		}
		await n;
	}
	retry() {
		return this.disposed || !this.controller || this.state.phase === "loading" ? Promise.resolve() : (this.queryDirty = !0, ++this.courseRequest, ++this.paintRequest, this.schedule());
	}
	dispose() {
		this.disposed || (this.disposed = !0, ++this.courseRequest, ++this.paintRequest, ++this.saveRequest, this.unsubscribeSnapshot?.(), this.unsubscribeConfig?.(), this.controller = void 0, this.snapshot = null, this.hits = [], this.courseEntries = [], this.paintByCourseKey = /* @__PURE__ */ new Map(), this.state = p0);
	}
}, h0 = (e, t = h, n = h, r = h) => {
	var i = g0(), a = I(i), o = L(I(a));
	D(a);
	var s = L(R(a, 2), !0);
	D(i), B(() => {
		cm(a, 1, `mb-4 flex size-16 items-center justify-center rounded-full ${t() ?? ""}`), mm(o, "d", n()), X(s, r());
	}), Y(e, i);
}, g0 = /* @__PURE__ */ J("<section class=\"ui-section-surface ui-section-surface--comfortable flex flex-1 flex-col items-center justify-center py-16 text-center\"><div aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\" class=\"size-8 fill-current\"><path></path></svg></div> <p class=\"text-title-medium text-on-surface\"> </p></section>"), _0 = /* @__PURE__ */ J("<p class=\"text-label-large shrink-0 text-on-surface-variant\"> </p>"), ev = /* @__PURE__ */ J("<div class=\"mt-1 flex items-center justify-between gap-3\"><p class=\"text-body-medium text-on-surface-variant\"> </p> <!></div>"), tv = /* @__PURE__ */ J("<p class=\"text-body-small mt-2 text-error\" role=\"alert\"> </p>"), nv = /* @__PURE__ */ J("<p class=\"text-title-large leading-tight text-on-surface\"> </p> <!> <!> <!>", 1), rv = /* @__PURE__ */ J("<p class=\"text-body-medium text-on-surface-variant\" role=\"status\"> </p>"), iv = /* @__PURE__ */ J("<p class=\"text-body-small mt-2 text-on-surface-variant\"> </p>"), av = /* @__PURE__ */ J("<section class=\"ui-section-surface ui-section-surface--comfortable\"><p class=\"text-body-medium text-error\" role=\"alert\"> </p> <!> <button type=\"button\" class=\"ui-btn ui-btn-outlined mt-3\"> </button></section>"), ov = /* @__PURE__ */ J("<p class=\"text-label-large whitespace-nowrap text-on-surface tabular-nums\"> </p> <div class=\"min-h-4 w-1 flex-1 rounded-full\" aria-hidden=\"true\"></div> <p class=\"text-label-large whitespace-nowrap text-on-surface tabular-nums\"> </p>", 1), sv = /* @__PURE__ */ J("<span class=\"text-label-small shrink-0 rounded-full bg-primary px-2 py-0.5 text-on-primary\"> </span>"), cv = /* @__PURE__ */ J("<span class=\"text-label-small shrink-0 rounded-full bg-secondary-container px-2 py-0.5 text-on-secondary-container\"> </span>"), lv = /* @__PURE__ */ J("<p> </p>"), uv = /* @__PURE__ */ J("<div class=\"text-body-small mt-1 flex flex-col gap-1 text-on-surface-variant\"><!> <!> <!></div>"), dv = /* @__PURE__ */ J("<span class=\"h-px w-2 bg-outline/50\" aria-hidden=\"true\"></span> <span aria-hidden=\"true\" class=\"text-caption grid size-5 shrink-0 place-items-center rounded-full tabular-nums\"> </span>", 1), fv = /* @__PURE__ */ J("<div class=\"flex w-11 shrink-0 flex-col items-center gap-1 self-stretch\"><!></div> <div class=\"min-w-0 flex-1\"><div class=\"flex items-start justify-between gap-2\"><p class=\"text-title-medium truncate text-on-surface\"> </p> <!></div> <!> <div role=\"img\" class=\"mt-2 inline-flex items-center gap-0.5\"><span aria-hidden=\"true\" class=\"text-caption grid size-5 shrink-0 place-items-center rounded-full tabular-nums\"> </span> <!></div></div>", 1), pv = /* @__PURE__ */ J("<button type=\"button\"><!></button>"), mv = /* @__PURE__ */ J("<div><!></div>"), hv = /* @__PURE__ */ J("<li><!></li>"), gv = /* @__PURE__ */ J("<section class=\"ui-section-surface overflow-hidden\"><ul class=\"divide-y divide-outline/10\"></ul></section>"), _v = /* @__PURE__ */ J("<!> <!>", 1);
uc(["click"]);
// packages/plugins/today/bundle/entry.ts
var ey = function(e = {}) {
	let { screenComponent: t } = e;
	return n_({
		id: o0,
		messages: a0,
		nameKey: "plugin.name",
		descriptionKey: "plugin.description",
		category: "tool",
		toolGroup: "utility",
		order: 35,
		author: "Chronos",
		defaultConfig: { scope: "active" },
		async apply(e, n) {
			e.registerSlot("shell.bottom-bar.tab", {
				navigationIntent: "today",
				id: "today",
				label: () => n("tab.label"),
				order: 15,
				icon: "calendar-clock",
				iconFill: "calendar-clock-fill",
				defaultLaunch: !0
			}), e.registerSlot("shell.route.screen", {
				id: o0,
				title: () => n("screen.title"),
				...t ? { component: t } : {}
			});
		}
	});
}({ screenComponent: function(e) {
	return {
		[e_]: !0,
		mount(t, n, r) {
			let i = !1, a = nh({ ...n }), o = function(e, t) {
				return hf(e, t);
			}(r0, {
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
						let n = _f.get(e);
						return n ? (_f.delete(e), n(t)) : Promise.resolve();
					}(o).catch((e) => console.error("[MountableSvelteHost] unmount failed:", e));
				}
			};
		}
	};
}(function(e, t) {
	an(t, !0);
	let n = ch(t, "active", 3, !0), r = /* @__PURE__ */ A(() => i_(t.controller.snapshot)), i = new rg(), a = new m0(), o = !1, s = /* @__PURE__ */ A(() => q(r).current.currentTimetable), c = /* @__PURE__ */ A(() => q(r).current.todayIso || a.today), l = /* @__PURE__ */ A(() => q(s) ? i.calculateAcademicWeek(q(c), q(s).academicConfig) : 1), u = /* @__PURE__ */ A(() => [{
		value: "active",
		label: f("screen.scope.active")
	}, {
		value: "all",
		label: f("screen.scope.all")
	}]), d = /* @__PURE__ */ A(() => t.context.tryService(hg));
	function f(e, n) {
		return q(r).current.slotVersion, q(r).current.coursePaletteRevision, i0(t.controller, o0, a0, e, n);
	}
	os(() => {
		n() && !o && a.courseEntries.some((e) => e.status === "preparing") && (o = !0, function(e, t, n) {
			let r = e.tryService(mg);
			r && r.track(t, n);
		}(t.context, s0.preparingStatusShown));
	}), np(() => (a.init(t.controller, t.context), () => a.dispose())), t0(e, {
		headerClass: "ui-safe-area-top--comfortable relative z-10 shrink-0 border-b border-outline/10 bg-surface/90 px-4 pb-4 backdrop-blur-sm",
		contentClass: "flex flex-col gap-4 p-4",
		header: (e) => {
			var t = nv(), i = _a(t), o = L(i, !0), d = R(i, 2), p = (e) => {
				var t = ev(), n = I(t), r = L(n, !0), i = R(n, 2), o = (e) => {
					var t = _0(), n = L(t, !0);
					B((e) => X(n, e), [() => f("screen.summary.count", { count: a.courseEntries.length })]), Y(e, t);
				};
				Z(i, (e) => {
					a.state.phase === "ready" && a.courseEntries.length > 0 && e(o);
				}), D(t), B((e) => X(r, e), [() => f("screen.week", { week: q(l) })]), Y(e, t);
			};
			Z(d, (e) => {
				q(s) && e(p);
			});
			var m = R(d, 2);
			{
				let e = /* @__PURE__ */ A(() => f("config.scope.title"));
				a1(m, {
					semantics: "options",
					get ariaLabel() {
						return q(e);
					},
					class: "mt-4",
					get segments() {
						return q(u);
					},
					get value() {
						return a.scope;
					},
					get animateThumb() {
						return n();
					},
					onValueChange: (e) => void a.persistScope(e)
				});
			}
			var h = R(m, 2), g = (e) => {
				var t = tv(), n = L(t, !0);
				B((e) => X(n, e), [() => f("screen.scope.saveFailed")]), Y(e, t);
			};
			Z(h, (e) => {
				a.state.saveError && e(g);
			}), B((e) => X(o, e), [() => function(e) {
				let t = (/* @__PURE__ */ new Date(`${e}T12:00:00`)).toLocaleDateString(u_(q(r).current.locale), { weekday: "short" });
				return `${function(e) {
					let [, t, n] = e.split("-");
					return `${t.padStart(2, "0")}/${n.padStart(2, "0")}`;
				}(e)} ${t}`;
			}(q(c))]), Y(e, t);
		},
		children: (e, t) => {
			var n = _v(), r = _a(n), i = (e) => {
				var t = rv(), n = L(t, !0);
				B((e) => X(n, e), [() => f("screen.loading")]), Y(e, t);
			}, o = (e) => {
				var t = av(), n = I(t), r = L(n, !0), i = R(n, 2), o = (e) => {
					var t = iv(), n = L(t, !0);
					B((e) => X(n, e), [() => f("screen.stale")]), Y(e, t);
				};
				Z(i, (e) => {
					a.state.hasResult && a.courseEntries.length > 0 && e(o);
				});
				var s = R(i, 2), c = L(s, !0);
				D(t), B((e, t) => {
					X(r, e), X(c, t);
				}, [() => f("screen.queryFailed"), () => f("screen.retry")]), tf("click", s, () => void a.retry()), Y(e, t);
			};
			Z(r, (e) => {
				q(s) && a.state.phase === "loading" ? e(i) : q(s) && a.state.phase === "failed" && e(o, 1);
			});
			var c = R(r, 2), l = (e) => {
				{
					let t = /* @__PURE__ */ A(() => f("screen.empty.noTimetable"));
					h0(e, () => "bg-secondary-container text-on-secondary-container", () => "M19 4h-1V2h-2v2H8V2H6v2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zM5 8V6h14v2H5z", () => q(t));
				}
			}, u = (e) => {
				{
					let t = /* @__PURE__ */ A(() => f("screen.empty.noCourses"));
					h0(e, () => "bg-tertiary-container text-on-tertiary-container", () => "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z", () => q(t));
				}
			}, p = (e) => {
				var t = gv(), n = I(t);
				tm(n, 21, () => a.courseEntries, (e) => `${e.hit.timetableId}-${e.hit.course.id}`, (e, t) => {
					var n = hv();
					{
						let e = (e) => {
							var n = fv(), r = _a(n), i = I(r), o = (e) => {
								var t = ov(), n = _a(t), r = L(n, !0), i = R(n, 2);
								let a;
								var o = L(R(i, 2), !0);
								B(() => {
									X(r, q(c).startTime), a = um(i, "", a, { "background-color": q(s).background }), X(o, q(c).endTime);
								}), Y(e, t);
							};
							Z(i, (e) => {
								q(c) && e(o);
							}), D(r);
							var u = R(r, 2), d = I(u), p = I(d), m = L(p, !0), h = R(p, 2), g = (e) => {
								var t = sv(), n = L(t, !0);
								B((e) => X(n, e), [() => f("screen.status.current")]), Y(e, t);
							}, _ = (e) => {
								var t = cv(), n = L(t, !0);
								B((e) => X(n, e), [() => f("screen.status.preparing")]), Y(e, t);
							};
							Z(h, (e) => {
								q(t).status === "current" ? e(g) : q(t).status === "preparing" && e(_, 1);
							}), D(d);
							var v = R(d, 2), y = (e) => {
								var n = uv(), r = I(n), i = (e) => {
									var n = lv(), r = L(n, !0);
									B((e) => X(r, e), [() => f("screen.course.timetable", { name: q(t).hit.timetableName })]), Y(e, n);
								};
								Z(r, (e) => {
									a.scope === "all" && q(t).hit.timetableName && e(i);
								});
								var o = R(r, 2), s = (e) => {
									var n = lv(), r = L(n, !0);
									B(() => X(r, q(t).hit.course.location)), Y(e, n);
								};
								Z(o, (e) => {
									q(t).hit.course.location && e(s);
								});
								var c = R(o, 2), l = (e) => {
									var n = lv(), r = L(n, !0);
									B(() => X(r, q(t).hit.course.teacher)), Y(e, n);
								};
								Z(c, (e) => {
									q(t).hit.course.teacher && e(l);
								}), D(n), Y(e, n);
							};
							Z(v, (e) => {
								(a.scope === "all" && q(t).hit.timetableName || q(t).hit.course.location || q(t).hit.course.teacher) && e(y);
							});
							var b = R(v, 2), x = I(b);
							let ee;
							var S = L(x, !0), C = R(x, 2), te = (e) => {
								var n = dv(), r = R(_a(n), 2);
								let i;
								var a = L(r, !0);
								B(() => {
									i = um(r, "", i, {
										"background-color": q(s).background,
										color: q(s).foreground
									}), X(a, q(t).hit.course.endPeriod);
								}), Y(e, n);
							};
							Z(C, (e) => {
								q(t).hit.course.endPeriod !== q(t).hit.course.startPeriod && e(te);
							}), D(b), D(u), B(() => {
								X(m, q(t).hit.course.name), mm(b, "aria-label", q(l)), ee = um(x, "", ee, {
									"background-color": q(s).background,
									color: q(s).foreground
								}), X(S, q(t).hit.course.startPeriod);
							}), Y(e, n);
						}, s = /* @__PURE__ */ A(() => {
							var e = q(t).hit;
							return a.paintByCourseKey.get(f0(e.timetableId, e.course.name)) ?? lh[0];
						}), c = /* @__PURE__ */ A(() => q(t).timeRange), l = /* @__PURE__ */ A(() => q(t).hit.course.startPeriod === q(t).hit.course.endPeriod ? f("screen.course.periodSingle", { n: q(t).hit.course.startPeriod }) : f("screen.course.periodRange", {
							start: q(t).hit.course.startPeriod,
							end: q(t).hit.course.endPeriod
						}));
						var r = I(n), i = (n) => {
							var r = pv(), i = I(r);
							e(i), D(r), B(() => cm(r, 1, `flex w-full gap-3 px-4 py-4 text-left transition-colors hover:bg-surface-container-low ${q(t).status === "past" ? "opacity-60" : ""}`)), tf("click", r, () => q(d).openCourseDetail?.(q(t).hit.course.id, q(t).hit.timetableId)), Y(n, r);
						}, o = (n) => {
							var r = mv(), i = I(r);
							e(i), D(r), B(() => cm(r, 1, `flex gap-3 px-4 py-4 ${q(t).status === "past" ? "opacity-60" : ""}`)), Y(n, r);
						};
						Z(r, (e) => {
							q(d)?.openCourseDetail ? e(i) : e(o, -1);
						}), D(n);
					}
					Y(e, n);
				}), D(n), D(t), Y(e, t);
			};
			Z(c, (e) => {
				q(s) ? a.state.phase === "ready" && a.courseEntries.length === 0 ? e(u, 1) : a.courseEntries.length > 0 && e(p, 2) : e(l);
			}), Y(e, n);
		},
		$$slots: {
			header: !0,
			default: !0
		}
	}), on();
}) });
export { ey as default };
