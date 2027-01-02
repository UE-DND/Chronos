// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/constants.js
var e = {}, t = Symbol("uninitialized"), n = Array.prototype.indexOf, r = Array.prototype.includes, i = Array.from, a = Object.defineProperty, o = Object.getOwnPropertyDescriptor, s = Object.getOwnPropertyDescriptors, c = Object.getPrototypeOf, l = Object.isExtensible;
function u(e) {
	return typeof e == "function";
}
var d = () => {};
function f() {
	var e, t;
	return {
		promise: new Promise((n, r) => {
			e = n, t = r;
		}),
		resolve: e,
		reject: t
	};
}
var p = 2048, m = 4096, h = 8192, g = 16384, _ = 32768, v = 1 << 25, y = 65536, b = 1 << 19, x = 1 << 28, ee = 1 << 21, te = 1 << 22, S = 1 << 23, C = 1 << 26, ne = Symbol("$state"), re = Symbol("component"), ie = Symbol("legacy props"), ae = Symbol("attributes"), oe = Symbol("class"), se = Symbol("style"), ce = Symbol("text"), le = !!globalThis.document?.contentType && /* @__PURE__ */ globalThis.document.contentType.includes("xml");
function ue(e) {
	console.warn("https://svelte.dev/e/hydration_mismatch");
}
function de(e) {
	console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/hydration.js
var w = !1;
function fe(e) {
	w = e;
}
var pe = !1;
function me(e) {
	pe = e;
}
var T;
function E(t) {
	if (t === null) throw ue(), e;
	return T = t;
}
function he() {
	return E(/* @__PURE__ */ R(T));
}
function D(t) {
	if (w) {
		if (/* @__PURE__ */ R(T) !== null) throw ue(), e;
		T = t;
	}
}
function ge(e = 1) {
	if (w) {
		for (var t = e, n = T; t--;) n = /* @__PURE__ */ R(n);
		T = n;
	}
}
function _e(e = !0) {
	for (var t = 0, n = T;;) {
		if (da(n) === 8) {
			var r = _a(n) ?? "";
			if (r === "]") {
				if (t === 0) return n;
				--t;
			} else (r === "[" || r === "[!" || r.startsWith("[?") || r[0] === "[" && !isNaN(Number(r.slice(1)))) && (t += 1);
		}
		var i = /* @__PURE__ */ R(n);
		e && ga(n), n = i;
	}
}
function et(t) {
	if (!t || da(t) !== 8) throw ue(), e;
	return _a(t) ?? "";
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/reactivity/equality.js
function tt(e) {
	return e === this.v;
}
function nt(e, t) {
	return e == e ? e !== t || typeof e == "object" && !!e || typeof e == "function" : t == t;
}
function rt(e) {
	return !nt(e, this.v);
}
function it(e) {
	throw Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function at(e) {
	throw Error("https://svelte.dev/e/invalid_bundler_config");
}
function ot(e) {
	throw Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/task.js
var st = [];
function ct() {
	var e = st;
	st = [], function(e) {
		for (var t = 0; t < e.length; t++) e[t]();
	}(e);
}
function lt(e) {
	if (st.length === 0 && !nr) {
		var t = st;
		queueMicrotask(() => {
			t === st && ct();
		});
	}
	st.push(e);
}
function ut() {
	for (; st.length > 0;) ct();
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/reactivity/status.js
var dt = ~(p | m);
function O(e, t) {
	e.f = e.f & dt | t;
}
function ft(e) {
	e.f & 512 || e.edges === null ? O(e, 0) : O(e, m);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/shared/context.js
function pt(e) {
	let t = e.p;
	for (; t !== null && t.c === null;) t = t.p;
	return t?.c ?? null;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/context.js
var k = null;
function mt(e) {
	k = e;
}
function ht(e, t = !1, n) {
	k = {
		p: k,
		i: !1,
		c: null,
		e: null,
		s: e,
		x: null,
		r: K,
		l: null
	};
}
function gt(e) {
	var t = k, n = t.e;
	if (n !== null) {
		t.e = null;
		for (var r of n) oo(r);
	}
	return e !== void 0 && (t.x = e), t.i = !0, k = t.p, _t(e);
}
function _t(e = {}) {
	return a(e, re, { value: !0 }), e;
}
function en() {
	return !0;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/custom-renderer/state.js
var tn = null;
function nn(e) {
	for (; e.merged !== null;) e = e.merged;
	return e;
}
/*#__NO_SIDE_EFFECTS__*/
function rn(e) {
	var n = 2 | p;
	return K !== null && (K.f |= b), {
		ctx: k,
		deps: null,
		dv: null,
		edges: null,
		effects: null,
		equals: tt,
		f: n,
		fn: e,
		reactions: null,
		mv: 0,
		rv: 0,
		v: t,
		wv: 0,
		parent: K,
		ac: null
	};
}
/*#__NO_SIDE_EFFECTS__*/
function A(e) {
	let t = /* @__PURE__ */ rn(e);
	return ec(t), t;
}
/*#__NO_SIDE_EFFECTS__*/
function an(e) {
	let t = /* @__PURE__ */ rn(e);
	return t.equals = rt, t;
}
function on(e) {
	var t = e.effects;
	if (t !== null) {
		e.effects = null;
		for (var n = 0; n < t.length; n += 1) H(t[n]);
	}
}
function sn(e) {
	var n = K, r = e.parent;
	if (!ps && r !== null && e.v !== t && r.f & 24576) return console.warn("https://svelte.dev/e/derived_inert"), ft(e), e.v;
	q(r);
	try {
		return on(e), ol(e);
	} finally {
		q(n);
	}
}
function cn(e) {
	if (rl(e)) {
		var t = P?.records, n = t?.get(e), r = n === void 0 ? null : tl(e);
		if (n !== void 0 && gc(n.deps, n.dv, r)) {
			if (nl(r)) return;
			t.delete(e), fl(e, n);
		} else sn(e);
	}
}
function ln(e) {
	return e;
}
function un(e) {
	if (e.effects !== null) for (let t of e.effects) t.teardown && t.fn !== null && eu(t);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/reactivity/batch.js
var dn = null, fn = null, j = null, pn = null, M = null;
function mn(e) {
	M = e;
}
function hn(e) {
	var t = M = {
		reverted_values: new Map(M?.reverted_values),
		derived_cache: null,
		parent: M
	};
	for (let [n, r] of e ?? []) t.reverted_values.set(n, r);
	return t;
}
function gn(e, t) {
	for (var n = M; n !== null; n = n.parent) {
		var r = n.reverted_values;
		if (t !== void 0) {
			var i = r.get(e);
			if (i === void 0 || i.v === _n(e)) continue;
			r.set(t, {
				v: t.v,
				wv: mc(),
				e: !1,
				assigned: !1
			});
		}
		r.delete(e), n.derived_cache?.clear();
	}
}
var N = null;
function _n(e) {
	return (N?.get(e) ?? e).v;
}
var er = null, P = null, tr = null, nr = !1, rr = null, ir = null, ar = 0, or = 0;
function sr() {
	return ++or;
}
var cr = 1, lr = null, ur = 0, dr = [], fr = [], F = class e {
	id = cr++;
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
		fn === null ? dn = fn = this : (fn.next = this, this.prev = fn), fn = this;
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
			!(n & 24576) && !this.#u(t) && (!(n & 131168) && t.fn !== null && this.schedule(t, m), this.revalidate_branch(t));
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
		if (j = pn = this, this.#n !== null && this.#r.length > 0) {
			for (let e of this.#r) {
				var t = this.#n.get(e) ?? 0;
				t <= 1 ? this.#n.delete(e) : this.#n.set(e, t - 1);
			}
			this.#r.length = 0;
		}
		if (M?.derived_cache?.clear(), this.started = !0, lr = this.id, this.#a !== null) {
			for (let [e, t] of this.#a) this.#x(e, t);
			this.#a.clear();
		}
		this.activate();
		var n = rr = [], r = [], i = ir = [];
		for (ur + 1; this.#o.length > 0;) {
			ar++ > 1e3 && (this.#C(), mr());
			var a = ++ur, o = this.#d(a);
			dr.push(o), fr.push(a);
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
				for (let e of o) si(e, 0);
				throw t || this.discard(), e;
			} finally {
				dr.pop(), fr.pop();
			}
			if (this.#o.length > 0) {
				for (let e of r) this.#o.push(e);
				for (let e of n) this.#o.push(e);
				r.length = 0, n.length = 0;
			}
		}
		if (j = null, i.length > 0) {
			var c = e.ensure();
			for (let e of i) e.f & 6144 && c.schedule(e, m);
		}
		if (ir = rr = null, this.merge_requests !== null && this.merge_requests.size > 0) {
			let e = Array.from(this.merge_requests, nn).filter((e) => e !== this && e.linked && !e.is_fork).sort((e, t) => e.id - t.id);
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
		var p = hr, h = gr;
		try {
			hr = !0, ei(n, ei(r));
		} finally {
			hr = p, gr = h;
		}
		this.#i?.resolve();
		var g = j;
		if (this.#n?.size || this.#o.length !== 0 && g === null || this.#C(), g !== null && M !== null) for (let [e, t] of M.reverted_values) g.previous.get(e)?.wv !== t.wv && M.reverted_values.delete(e);
		return g;
	}
	#m(e, t, n, r) {
		e.wv = r - 1;
		for (var i = e.first; i !== null;) {
			var a = i.f, o = !!(a & 96);
			if (!(o && i.wv < r || a & 139264 || this.#u(i)) && i.fn !== null) {
				o ? a & 64 && (i.wv = r - 1) : a & 4 ? t.push(i) : a & 1048576 ? n.push(i) : rl(i) && eu(i);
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
			var n = e[t], r = n.f & (p | m);
			r !== 0 && (this.#v(n, n.dv === null ? m : r), O(n, 0));
		}
	}
	capture(e, n, r, i = !1, a = null) {
		var o = this.previous.get(e), s = ti(this, e);
		o === void 0 && ((o = s?.previous.get(e)) !== void 0 || e.v === t && e.f & 4194306 || (o = {
			v: e.v,
			wv: e.wv,
			e: (e.f & S) !== 0,
			assigned: (e.f & C) !== 0
		}), o !== void 0 && this.previous.set(e, o)), ps ? gn(e) : o !== void 0 && (M?.reverted_values.set(e, o), M?.derived_cache?.clear());
		var c = {
			v: n,
			wv: r ? e.wv : mc(),
			e: i,
			assigned: !!(e.f & 2),
			async: (e.f & te) !== 0
		};
		this.current.set(e, c), hr && (gr ??= /* @__PURE__ */ new Set()).add(e), N?.set(e, c), r && fc(), er?.delete(e), !this.is_fork && s !== null && s.previous.set(e, c), !this.is_fork && !r && s === null && ni(e, c), r || (or++, this.mark(e, p, a));
	}
	deactivate() {
		j = pn = P = null;
	}
	flush() {
		var e = hn(this.previous);
		try {
			this.#f();
		} finally {
			ar = 0, ir = rr = tr = null, M = e.parent, this.deactivate();
		}
	}
	discard() {
		this.#b(this.#t), this.#C(), this.#i?.resolve();
	}
	commit_writes() {}
	increment(e) {}
	decrement(e) {}
	oncommit(e) {
		(this.#e ??= /* @__PURE__ */ new Map()).set(e, L?.size ? L : null);
	}
	ondiscard(e) {
		(this.#t ??= /* @__PURE__ */ new Map()).set(e, L?.size ? L : null);
	}
	#b(e) {
		e !== null && e.size !== 0 && ($(() => {
			for (let [n, r] of e) if (r === null) n(this);
			else {
				var t = hn();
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
		return (this.#i ??= f()).promise;
	}
	static ensure() {
		if (j === null) {
			let t = j = new e();
			pn === null && !nr && lt(() => {
				t.started || t.flush();
			});
		}
		return j;
	}
	activate() {
		j = this, P = this, lr !== this.id && (lr = null);
	}
	with_view(e) {
		return P === this ? e() : oi(() => (this.activate(), e()));
	}
	get_record(e) {
		return this.records?.get(e);
	}
	mark(e, t, n = null) {
		var r = e.reactions;
		if (r !== null) for (var i = en(), a = r.length, o = 0; o < a; o++) {
			var s = r[o], c = s.f;
			if (i || s !== K) {
				var l = (c & p) === 0;
				if (so && c & 131072) {
					if (!this.is_fork) {
						l && O(s, t);
						var u = s;
						ri.size === 0 && lt(ii), ri.set(u, this);
					}
				} else if (c & 2) {
					l && O(s, t);
					var d = s;
					er?.delete(d), d.mv !== or && (d.mv = or, this.mark(d, m, n));
				} else if (l) {
					var f = s;
					c & 16 && I !== null && (O(f, t), I.add(f)), n === null ? this.schedule(f, t) : (O(f, t), n.push(f));
				}
			}
		}
	}
	schedule(e, t) {
		tr = e, pn === this || !this.started && !this.is_fork && e === U || !this.started && !this.is_fork && this.prev === null && this.next === null && P === null ? this.#x(e, t) : (e.f & 2097152 || (t = m), this.#v(e, t));
	}
	#x(e, t) {
		e.f & 2048 || O(e, t), this.#o.push(e);
	}
	#S(e = !1) {
		var t = this.records;
		if (t !== null) {
			this.records = null;
			for (let [n, r] of t) n.f & 16386 || (e && fl(n, r), ml(n));
		}
	}
	#C() {
		if (this.linked) {
			var e = this.prev, t = this.next;
			e === null ? dn = t : e.next = t, t === null ? fn = e : t.prev = e, this.linked = !1, this.#S();
		}
	}
};
function pr(e) {
	var t = nr, n = P === j ? null : P;
	nr = !0;
	try {
		var r;
		for (e && (pr(), r = e());;) {
			if (ut(), j === null) return r;
			j.flush();
		}
	} finally {
		nr = t, P = n;
	}
}
function mr() {
	try {
		it();
	} catch (e) {
		io(e, tr);
	}
}
var hr = !1, gr = null, I = null, L = null;
function _r(e) {
	if ((e.f & 32772) != 4) return !1;
	for (var t = e.b; t !== null; t = t.parent) if (t.is_pending) return t.defer_effect(e), !0;
	return !1;
}
function ei(e, t = null) {
	var n = e.length;
	if (n === 0) return t;
	for (var r = 0; r < n;) {
		var i = e[r++];
		if (!(i.f & 24576) && !j?.is_skipped(i) && !_r(i) && rl(i)) {
			I = /* @__PURE__ */ new Set();
			var a = nc;
			if (eu(i), i.edges === null && i.first === null && i.nodes === null && i.teardown === null && i.ac === null && ts(i), I?.size > 0) {
				var o = M;
				t !== null && hn(t);
				var s = L;
				L = new Map(t);
				try {
					for (let e of I) {
						if (e.f & 24576 || j?.is_skipped(e)) continue;
						let t = [e], n = e.parent;
						for (; n !== null;) I.has(n) && (I.delete(n), t.push(n)), n = n.parent;
						for (let e = t.length - 1; e >= 0; e--) {
							let n = t[e];
							n.f & 24576 || j?.is_skipped(n) || eu(n);
						}
					}
				} finally {
					L = s, I?.clear(), M = o;
				}
			}
			if (nc !== a && j !== null && gr !== null) for (let e of gr) {
				var c = j.current.get(e);
				c !== void 0 && c.wv > a && (t ??= /* @__PURE__ */ new Map()).set(e, c);
			}
		}
		gr?.clear();
	}
	return I = null, t;
}
function ti(e, t) {
	for (var n = e.next; n !== null && (n.is_fork || !n.current.has(t));) n = n.next;
	return n;
}
function ni(e, t) {
	fc(), e.v = t.v, e.wv = t.wv, e.f = t.e ? e.f | S : e.f & ~S, e.f & 2 && (e.f |= C, ft(e));
}
var ri = /* @__PURE__ */ new Map();
function ii() {
	(function(e) {
		return pr(e);
	})(() => {
		let e = ri;
		ri = /* @__PURE__ */ new Map();
		for (let [t, n] of e) {
			let e = ai.get(t);
			t.f & 16384 || !(t.f & 10240) && (t.f & 4096 || O(t, m), rl(t) === !1) || mi(e);
		}
	});
}
var ai = /* @__PURE__ */ new WeakMap();
function oi(e) {
	var t = P;
	P = null;
	try {
		return e();
	} finally {
		P = t;
	}
}
function si(e, t) {
	if (!(t !== 0 && e.f & 32 && e.wv < t)) {
		O(e, 0);
		for (var n = e.first; n !== null;) si(n, t), n = n.next;
	}
}
function ci(e, t) {
	return {
		f: 0,
		v: e,
		reactions: null,
		equals: tt,
		rv: 0,
		wv: 0
	};
}
/*#__NO_SIDE_EFFECTS__*/
function li(e, t) {
	let n = ci(e, t);
	return ec(n), n;
}
function ui(e) {
	if (U !== null) {
		var t = U.f;
		(t & 131072 || !W && t & 4194322) && en() && (J === null || !J.has(e)) && function(e) {
			throw Error("https://svelte.dev/e/state_unsafe_mutation");
		}();
	}
}
function di(e, t) {
	return ui(e), fi(e, t);
}
function fi(e, t) {
	return pi(e, t, ir);
}
function pi(e, t, n = null) {
	var r = e.equals(t) && !(e.f & 8388608), i = N?.get(e);
	if (!r || i !== void 0 && (i.e || !e.equals.call(i, t))) {
		var a = F.ensure();
		(e.f & 67110914) == 2050 && sn(e), a.capture(e, t, r, !1, n), en() && K !== null && !(K.f & 6240) && function(e) {
			_s !== null && (X ??= []).push(e);
		}(e);
	} else ps && gn(e);
	return t;
}
function mi(e) {
	ui(e), function(e) {
		fi(e, e.v + 1);
	}(e);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/operations.js
var hi, gi = at, _i = at;
function ea() {
	return document.createTextNode("");
}
function ta() {
	return document.createTextNode("");
}
/*@__NO_SIDE_EFFECTS__*/
function na(e) {
	return gi.call(e);
}
/*@__NO_SIDE_EFFECTS__*/
function R(e) {
	return _i.call(e);
}
function z(e, t) {
	if (!w) return /* @__PURE__ */ na(e);
	var n = /* @__PURE__ */ na(T);
	if (n === null) n = ma(T, ea());
	else if (t && da(n) !== 3) {
		var r = ea();
		return ha(n, r), E(r), r;
	}
	return t && ua(n), E(n), n;
}
function ra(e, t = !1) {
	if (!w) {
		var n = /* @__PURE__ */ na(e);
		return n instanceof Comment && _a(n) === "" ? /* @__PURE__ */ R(n) : n;
	}
	if (t) {
		if (da(T) !== 3) {
			var r = ea();
			return T && ha(T, r), E(r), r;
		}
		ua(T);
	}
	return T;
}
function B(e, t = !1) {
	if (!w) return /* @__PURE__ */ na(e);
	var n = z(e, t);
	return D(e), n;
}
function ia(e, t = 1, n = !1) {
	let r = w ? T : e;
	for (var i; t--;) i = r, r = /* @__PURE__ */ R(r);
	if (!w) return r;
	if (n) {
		if (da(r) !== 3) {
			var a = ea();
			return r === null ? i && function(e, t) {
				e.after(t);
			}(i, a) : ha(r, a), E(a), a;
		}
		ua(r);
	}
	return E(r), r;
}
function aa() {
	return L !== null && (K.f & _) !== 0;
}
function oa(e, t, n) {
	return t == null || t === "http://www.w3.org/1999/xhtml" ? n ? document.createElement(e, { is: n }) : document.createElement(e) : n ? document.createElementNS(t, e, { is: n }) : document.createElementNS(t, e);
}
function sa() {
	return document.createDocumentFragment();
}
function ca(e = "") {
	return document.createComment(e);
}
function la(e, t, n = "") {
	if (t.startsWith("xlink:")) e.setAttributeNS("http://www.w3.org/1999/xlink", t, n);
	else return e.setAttribute(t, n);
}
function ua(e) {
	if (e.nodeValue.length < 65536) return;
	let t = e.nextSibling;
	for (; t !== null && da(t) === 3;) t.remove(), e.nodeValue += t.nodeValue, t = e.nextSibling;
}
function da(e) {
	if (e != null) return e.nodeType;
}
function fa(e) {
	return e.nodeName;
}
function pa(e) {
	return e.lastChild;
}
function ma(e, t) {
	return e.appendChild(t);
}
function ha(e, t) {
	e.before(t);
}
function ga(e) {
	e.remove();
}
function _a(e) {
	return e.nodeValue;
}
function eo(e, t) {
	return e.getAttribute(t);
}
function to(e, t) {
	e.removeAttribute(t);
}
function no(e, t, n) {
	e.classList.toggle(t, n);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/error-handling.js
function ro(e) {
	var t = K;
	if (t === null) return e;
	if (!(t.f & 32768) && !(t.f & 4)) throw e;
	io(e, t);
}
function io(t, n) {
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
function V(e, t) {
	var n = K;
	n !== null && n.f & 8192 && (e |= h);
	var r = {
		ctx: k,
		deps: null,
		dv: null,
		edges: null,
		nodes: null,
		f: e | p | 512,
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
		r: tn
	}, i = r;
	if (e & 4) rr === null ? F.ensure().schedule(r, p) : rr.push(r);
	else if (t !== null) {
		try {
			eu(r);
		} catch (e) {
			throw H(r), e;
		}
		i.edges === null && i.teardown === null && i.nodes === null && i.first === i.last && !(i.f & 524288) && (i = i.first, e & 16 && e & 65536 && i !== null && (i.f |= y));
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
function ao() {
	return U !== null && !W;
}
function oo(e) {
	return V(4, e);
}
var so = !1;
function co(e) {
	F.ensure();
	let t = V(64 | b, e);
	return (e = {}) => new Promise((n) => {
		e.outro ? ns(t, () => {
			H(t), n(void 0);
		}) : (H(t), n(void 0));
	});
}
function lo(e, t = 0) {
	return V(t, e);
}
function uo(e, t = [], n = [], r = []) {
	(function(e, t, n, r) {
		r(t.map(en() ? rn : an));
	})(r, t, n, (t) => {
		V(0, () => {
			e(...t.map(Q));
		});
	});
}
function fo(e, t = 0) {
	return V(16 | t, e);
}
function po(e) {
	return V(32 | b, e);
}
function mo(e) {
	var t = e.teardown;
	if (t !== null) {
		e.teardown = null;
		let n = ps, r = ms, i = M, a = U;
		hs(!0), G(null);
		try {
			t.call(null);
		} catch (t) {
			io(t, e.parent);
		} finally {
			hs(n, r), mn(i), G(a);
		}
	}
}
function ho(e, t = !1, n = null) {
	var r = n === null ? e.first : n.next;
	for (n === null && (e.first = e.last = null); r !== null;) {
		var i = r.next;
		r.f & 64 ? (n !== null && ts(r), _o(r)) : H(r, t), r = i;
	}
}
function go(e) {
	for (var t = e.first; t !== null;) {
		var n = t.next;
		t.f & 64 ? (ts(t), _o(t)) : t.f & 32 || H(t), t = n;
	}
}
function _o(e) {
	e.parent = e.prev = e.next = null, function(e) {
		for (let t = fr.length - 1; t >= 0; t--) e.wv >= fr[t] && dr[t].push(e);
	}(e);
}
function H(e, t = !0) {
	var n = !1;
	try {
		t && e.nodes !== null && e.nodes.end !== null && (es(e.nodes.start, e.nodes.end), n = !0), e.f |= v, ho(e, t && !n), _l(e);
		var r = e.nodes && e.nodes.t;
		if (r !== null) for (let e of r) e.stop();
		mo(e);
	} finally {}
	e.f ^= v, e.f |= g;
	var i = e.parent;
	i !== null && i.first !== null && ts(e), e.next = e.prev = e.teardown = e.ctx = e.deps = e.dv = e.edges = e.fn = e.nodes = e.ac = e.b = e.r = null;
}
function es(e, t) {
	for (; e !== null;) {
		var n = e === t ? null : /* @__PURE__ */ R(e);
		ga(e), e = n;
	}
}
function ts(e) {
	var t = e.parent, n = e.prev, r = e.next;
	n !== null && (n.next = r), r !== null && (r.prev = n), t !== null && (t.first === e && (t.first = r), t.last === e && (t.last = n)), e.prev = e.next = null;
}
function ns(e, t, n = !0) {
	var r = [];
	e.f |= 256, rs(e, r, !0);
	var i = () => {
		n && H(e), t && t();
	}, a = r.length;
	if (a > 0) {
		var o = M, s = () => {
			if (!--a) {
				var e = M;
				try {
					o && (o.derived_cache?.clear(), mn(o)), i();
				} finally {
					o && mn(e);
				}
			}
		};
		for (var c of r) c.out(s);
	} else i();
}
function rs(e, t, n) {
	if (!(e.f & 8192)) {
		e.f ^= h;
		var r = e.nodes && e.nodes.t;
		if (r !== null) for (let e of r) (e.is_global || n) && t.push(e);
		for (var i = e.first; i !== null;) {
			var a = i.next;
			if (!(i.f & 268435520)) {
				var o = !!(i.f & 65536) || !!(i.f & 32) && !!(e.f & 16);
				rs(i, t, o ? n : !1);
			}
			i = a;
		}
	}
}
function is(e) {
	if (e.f & 8448) {
		var t = (e.f & x) === 0;
		t && (e.f &= -257), as(e, !0, t);
	}
}
function as(e, t, n) {
	e.f &= ~h, e.f & 6144 && F.ensure().schedule(e, m);
	for (var r = e.first; r !== null;) {
		var i = r.next, a = !!(r.f & 65536) || !!(r.f & 32);
		r.f & 268435776 || as(r, a ? t : !1, n), r = i;
	}
	var o = e.nodes && e.nodes.t;
	if (n && o !== null) for (let e of o) (e.is_global || t) && e.in();
}
function os(e, t) {
	if (e.nodes) try {
		for (var n = e.nodes.start, r = e.nodes.end; n !== null;) {
			var i = n === r ? null : /* @__PURE__ */ R(n);
			ma(t, n), n = i;
		}
	} finally {}
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/legacy.js
var ss = null, cs = /* @__PURE__ */ new Set(), ls = /* @__PURE__ */ new Set(), us = null;
function ds(e) {
	for (var t = 0; t < e.length; t++) cs.add(e[t]);
	for (var n of ls) n(e);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/elements/bindings/shared.js
function fs(e) {
	var t = U, n = K;
	G(null), q(null);
	try {
		return e();
	} finally {
		G(t), q(n);
	}
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/runtime.js
var ps = !1, ms = 0;
function hs(e, t = nc) {
	ps = e, ms = t;
}
var gs = {
	v: void 0,
	wv: 0,
	e: !1,
	assigned: !1
}, U = null, _s = null, W = !1;
function G(e) {
	U = e;
}
var K = null;
function q(e) {
	K = e;
}
var J = null;
function ec(e) {
	U !== null && (U.f & 2097152 || U.f & 2) && (J ??= /* @__PURE__ */ new Set()).add(e);
}
var Y = null, tc = null, X = null, nc = 1, rc = [], Z = 1, ic = 1;
function ac() {
	return ic - Z - (Y === null ? 0 : Y.length);
}
var oc = 0, sc = 0, cc = 0, lc = null, uc = 0, dc = 0;
function fc() {
	(cc !== 0 || N !== null) && (lc?.clear(), dc++, uc = sr());
}
function pc() {
	cc = 0, lc = null;
}
function mc(e = !1) {
	return e || fc(), ++nc;
}
function hc(e) {
	return N === null ? (e.f & 2 && cn(e), e.wv) : e.f & 2 ? ln(e).wv : (N.get(e) ?? e).wv;
}
function gc(e, t, n = null) {
	if (e !== null) {
		cc !== 0 && N !== null && (cc += t.length) > 1e5 && (lc ??= /* @__PURE__ */ new Map());
		for (var r = 0; r < t.length; r++) {
			var i = hc(e[r]);
			if (nl(n)) return !0;
			if (i !== t[r]) return !1;
		}
	}
	return !0;
}
function _c(e, t, n = null, r = null) {
	if (e !== null) for (var i = 0; i < e.length; i++) {
		if (nl(n)) return !1;
		var a = e[i];
		if (a.f & 2) {
			var o = a;
			if (N === null ? cn(a) : o = ln(a), nl(n)) return !1;
			if (o.wv > t) {
				if (o === a ? a.f & 67108864 : !("dv" in o)) return !0;
				if (r === null) r = /* @__PURE__ */ new Set();
				else if (r.has(o)) continue;
				if (_c(o.deps, t, n, r)) return !0;
				r.add(o);
			}
		} else if (hc(a) > t) return !0;
	}
	return !1;
}
function el(e) {
	return !!(e.f & 4194320) && P?.get_record(e) || e;
}
function tl(e) {
	var t = e.f & 2 ? e.parent : e;
	return nl(t) ? null : t;
}
function nl(e) {
	return e !== null && !!(e.f & 16384);
}
function rl(e) {
	var t = e.f;
	if (!(t & 6144)) return !1;
	if ((t & 67110912) == 2048) return !0;
	var n = tl(e);
	if (t & 67108864) {
		if (_c(e.deps, e.wv, n)) return !0;
	} else {
		var r = el(e), i = r.deps, a = r.dv;
		if (a === null) return !0;
		if (cc !== 0 && (t & 514) == 2 && N === null) {
			var o = e, s = uc;
			if (o.mv === s) return !1;
			if (!gc(i, a, n)) return !0;
			s === uc && !nl(n) && (o.mv = s);
		} else if (!gc(i, a, n)) return !0;
	}
	return nl(n) || t & 512 && O(e, 0), !1;
}
function il(e, t, n, r = p) {
	var i = e.reactions;
	if (i !== null && !(J !== null && J.has(e))) for (var a = 0; a < i.length; a++) {
		var o = i[a];
		if (o.f & 2) {
			var s = o;
			if (s.mv === n) continue;
			s.mv = n, il(s, t, n, m);
		} else t === o && F.ensure().schedule(t, r);
	}
}
var al = null;
function ol(e) {
	var t = Y, n = Z, r = tc, i = X, a = U, o = _s, s = J, c = k, l = W, u = sc, d = e.f, f = e.deps;
	Z = ic, X = tc = Y = null, U = d & 96 ? null : e, J = null, _s = e, mt(e.ctx), W = !1, sc = ++oc;
	var p = al;
	al = null;
	try {
		e.f |= ee;
		var m = (0, e.fn)();
		if (e.f |= _, cl(e, d, m, !1), X !== null && en() && !W && ic > Z && !(e.f & 6146)) for (var h = sr(), g = 0; g < X.length; g++) il(X[g], e, h);
		return X !== null && a !== null && a === o && a !== e && (i === null ? i = X : i.push(...X)), m;
	} catch (t) {
		var v = t;
		try {
			v = ro(t);
		} finally {
			cl(e, d, v, v === t);
		}
		return v;
	} finally {
		al?.signal, Y !== null && sl(Y, Y.length), f !== null && sl(f, ac()), e.f ^= ee, ic = Z, Z = n, Y = t, tc = r, X = i, U = a, _s = o, J = s, mt(c), W = l, sc = u, al = p;
	}
}
function sl(e, t) {
	if (Z === 1) for (let n = 0; n < t; n++) e[n].rv = 0;
	else for (let n = t - 1; n >= 0; n--) e[n].rv = rc.pop();
}
function cl(e, t, n, r) {
	var i = e.deps, a = ic - Z, o = e.dv;
	if (!(e.f & 16384)) {
		if (t & 2 && ps) nu(i, a, t, n, r);
		else if (t & 2 && N === null && dn !== null && dn.next !== null && dl(e, t), Y === null && N === null && o !== null && a === i?.length && e.edges === i && !(t & 4194320)) {
			for (var s = 0; s < a; s++) o[s] = i[s].wv;
			o.length !== a && (o.length = a), t & 2 && ll(e, n, r);
		} else ul(e, t, a, n, r);
	}
}
function ll(e, t, n) {
	var r = e.f & ~C;
	(n || r & 8388608 || !e.equals(t)) && (e.v = t, e.wv = mc(!0), r = n ? r | S : r & ~S), e.f = r, ft(e);
}
function ul(e, t, n, i, a) {
	var o = !(t & 4194304) && (t & 32784) != 32784 ? !1 : P !== null && P === j, s = e.deps, c = s, l = ac();
	(Y !== null || l !== s?.length) && (c = l === 0 ? Y : s.slice(0, l).concat(Y ?? []));
	var u = (!o && N === null ? e.dv : tc) ?? [];
	if (N === null) for (var d = 0; d < n; d++) u[d] = c[d].wv;
	else for (d = 0; d < n; d++) {
		var f = c[d];
		f.f & 2 ? u[d] ??= -1 : u[d] = (N.get(f) ?? f).wv;
	}
	if (N !== null && t & 2) {
		var p = e, m = N.get(p);
		for (o = m !== void 0 && m.wv !== p.wv, d = 0; !o && d < n; d++) f = c[d], o = u[d] !== f.wv || !!(f.f & 6144);
		o || dl(p, t);
	}
	u.length !== n && (u.length = n);
	var h = o || pl(e), g = ao() && !!(e.f & 512), _ = e.edges;
	if (o && _ !== null) {
		if (Y !== null) {
			e.edges = _ = _.slice();
			for (f of Y) r.call(_, f) || (_.push(f), g && (f.reactions ??= []).push(e));
		}
	} else if (!h && _ === s) {
		if (_ !== null) for (d = l; d < _.length; d++) gl(e, _[d]);
		if (g && Y !== null) for (f of Y) (f.reactions ??= []).push(e);
		e.edges = c;
	} else {
		var v = new Set(c);
		if (h) for (var y = dn; y !== null; y = y.next) for (f of y.records?.get(e)?.deps ?? []) v.add(f);
		var b = h ? Array.from(v) : c;
		for (f of _ ?? []) v.delete(f) || gl(e, f);
		if (g) for (f of v) (f.reactions ??= []).push(e);
		e.edges = b;
	}
	if (o) {
		var x = P;
		(x.records ??= /* @__PURE__ */ new Map()).set(e, t & 2 ? {
			deps: c,
			dv: u,
			v: i,
			e: a,
			wv: function(e, t, n, r) {
				return e.wv;
			}(e, x, i, a),
			ac: al
		} : {
			deps: c,
			dv: u,
			ac: al
		});
	} else e.deps = c, e.dv = u, t & 2 && (ll(e, i, a), P?.records?.delete(e));
}
function dl(e, t) {
	var n = e.dv;
	if (!(n === null || n.length === 0 || t & 67108864)) for (var r, i = dn; i !== null; i = i.next) i !== P && !i.records?.has(e) && (r ??= {
		deps: e.deps,
		dv: n.slice(),
		v: e.v,
		wv: e.wv,
		e: (t & S) !== 0
	}, (i.records ??= /* @__PURE__ */ new Map()).set(e, r));
}
function fl(e, t) {
	if (e.deps = t.deps, e.dv = e.f & 2 ? t.dv.slice() : t.dv, e.f & 2) {
		var n = e;
		n.v = t.v, n.wv = t.wv, n.f = (t.e ? n.f | S : n.f & ~S) & ~C, ft(n);
	}
	e.ac = t.ac ?? null, t.ac = null;
}
function pl(e) {
	for (var t = dn; t !== null; t = t.next) if (t.records?.has(e)) return !0;
	return !1;
}
function ml(e) {
	var t = e.edges, n = e.deps;
	if (!(t === n || pl(e))) {
		for (var i of t) n !== null && r.call(n, i) || gl(e, i);
		e.edges = n;
	}
}
function hl(e, t) {
	var n = e.reactions ??= [];
	r.call(n, t) || n.push(t);
}
function gl(e, i) {
	let a = i.reactions;
	if (a !== null) {
		var o = n.call(a, e);
		if (o !== -1) {
			var s = a.length - 1;
			s === 0 ? a = i.reactions = null : (a[o] = a[s], a.pop());
		}
	}
	if (a === null && i.f & 2 && (Y === null || !r.call(Y, i))) {
		var c = i;
		c.f & 512 && (c.f ^= 512, er?.delete(c)), c.v !== t && ft(c), function(e) {
			if (e.effects !== null) for (let t of e.effects) (t.teardown || t.f & 0x8000000) && (t.teardown?.(), t.fn !== null && (t.teardown = d), _l(t), ho(t));
		}(c), _l(c);
	}
}
function _l(e) {
	var t = e.edges;
	if (t !== null) for (var n = 0; n < t.length; n++) gl(e, t[n]);
}
function eu(e) {
	var t = e.f;
	if (!(t & 16384)) {
		O(e, 0);
		var n = K;
		K = e;
		try {
			if (t & 16777232 ? go(e) : ho(e), mo(e), e.f & 16384) return;
			var r = ol(e);
			e.teardown = typeof r == "function" ? r : null, t & 96 || (e.wv = nc);
		} finally {
			K = n;
		}
	}
}
function Q(e) {
	var t = e.f, n = !!(t & 2), i = !1;
	ss?.add(e);
	var a = null, o = !1;
	if (U !== null && !W && !(K !== null && K.f & 16384) && (J === null || !J.has(e))) {
		i = n && !(e.f & 512) && !!(U.f & 512);
		var s = U.deps;
		if (U.f & 2097152) e.rv < Z && (Z !== 1 && rc.push(e.rv), e.rv = ic++, Y === null ? (s === null || s[e.rv - Z] !== e) && (Y = [e]) : Y.push(e)), o = !0;
		else {
			a = U;
			var c = U.edges;
			c !== null && r.call(c, e) || (U.edges = c === null ? [e] : [...c, e]), hl(e, U);
		}
	}
	if (ps) {
		var l = ru(e);
		if (l !== void 0) {
			if (l.e) throw l.v;
			return l.v;
		}
	}
	var u;
	if (n) {
		var d = e, f = !(t & 32768) && d.edges === null;
		if (i && (d.f |= 512), !(t & 512) && !f) {
			var p = cc === 0;
			p && (cc = 1, uc = sr());
			try {
				N === null ? cn(d) : u = ln(d);
			} finally {
				p && pc(), i && (un(d), tu(d));
			}
		} else N === null ? cn(d) : u = ln(d);
		if (u !== void 0 && o) {
			var m = e.rv - Z, h = tc ??= Array(m + 1), g = h[m];
			g === void 0 ? h[m] = u.wv : g !== u.wv && (h[m] = -1);
		}
	} else N !== null && (u = N.get(e));
	if (a !== null && function(e, t, n) {
		var i = el(e), a = i.deps;
		i.dv === null || a !== null && r.call(a, t) || (i.deps = a === null ? [t] : [...a, t], i.dv.push(n));
	}(a, e, u === void 0 ? e.wv : u.wv), u !== void 0 && u !== e) {
		if (u.e) throw u.v;
		return u.v;
	}
	if (e.f & 8388608) throw e.v;
	return e.v;
}
function tu(e) {
	if (e.f |= 512, e.edges !== null) for (let t of e.edges) hl(t, e), t.f & 2 && !(t.f & 512) && (un(t), tu(t));
}
function nu(e, t, n, r, i) {
	for (var a = 0, o = ac(), s = 0; s < t; s++) {
		var c = s < o ? e[s] : Y[s - o];
		a = Math.max(a, iu(c));
	}
	gs = {
		v: r,
		wv: a,
		e: i,
		assigned: (n & C) !== 0
	};
}
function ru(e) {
	var t = e.wv > ms ? void 0 : M?.reverted_values.get(e);
	if (!(e.f & 2)) return t;
	var n = e, r = (M ?? hn()).derived_cache ??= /* @__PURE__ */ new Map(), i = r.get(n);
	if (i !== void 0) return i;
	var a = t ?? N?.get(n), o = a === void 0 ? (n.f & C) !== 0 : a.assigned, s = a === void 0 && !o ? n.dv : null, c = n.deps ?? [], l = o || s !== null, u = s?.length ?? c.length;
	a ??= {
		v: n.v,
		wv: n.wv,
		e: (n.f & S) !== 0,
		assigned: (n.f & C) !== 0
	};
	for (var d = 0; l && d < u; d++) {
		var f = iu(c[d]);
		l = s === null ? f <= a.wv : f === s[d];
	}
	return l ? i = a : (sn(n), i = gs, a.wv < i.wv && !a.e && !i.e && n.equals.call(a, i.v) && (i.wv = a.wv)), r.set(n, i), i;
}
function iu(e) {
	return (ru(e) ?? N?.get(e) ?? e).wv;
}
function $(e) {
	var t = W;
	try {
		return W = !0, e();
	} finally {
		W = t;
	}
}
[.../* @__PURE__ */ "allowfullscreen.async.autofocus.autoplay.checked.controls.default.disabled.formnovalidate.indeterminate.inert.ismap.loop.multiple.muted.nomodule.novalidate.open.playsinline.readonly.required.reversed.seamless.selected.webkitdirectory.defer.disablepictureinpicture.disableremoteplayback".split(".")];
var au = ["touchstart", "touchmove"];
function ou(e) {
	return au.includes(e);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/elements/events.js
var su = Symbol("events"), cu = Symbol("propagation stopped at");
function lu(e, t, n, r = {}) {
	var i = tn != null;
	function a(...e) {
		if (i) return fs(() => n?.apply(this, e));
		var a = e[0];
		if (r.capture || gu.call(t, a), r.capture || a[cu] !== t) return fs(() => n?.call(this, a));
	}
	return function(e, t, n, r) {
		e.addEventListener(t, n, r);
	}(t, e, a, r), a;
}
function uu(e, t, n, r, i) {
	var a = {
		capture: r,
		passive: i
	}, o = lu(e, t, n, a);
	tn == null && (t === document.body || t === window || t === document || typeof HTMLMediaElement < "u" && t instanceof HTMLMediaElement) && function(e) {
		let t = V(0, null);
		return O(t, 0), t.teardown = e, t;
	}(() => {
		{
			let n = t, r = e, i = o, s = a;
			n.removeEventListener(r, i, s);
		}
	});
}
function du(e, t, n) {
	(t[su] ??= {})[e] = n;
}
var fu = /* @__PURE__ */ new Map();
function pu(e) {
	var t = /* @__PURE__ */ new Set(), n = (n) => {
		for (var r = 0; r < n.length; r++) {
			var i = n[r];
			if (us !== null && i === "reset") for (let t of [e, Node.prototype.getRootNode.call(e)]) Node.prototype.addEventListener.call(t, i, us, !0);
			else if (!t.has(i)) {
				t.add(i);
				var a = ou(i);
				for (let t of [e, document]) {
					var o = fu.get(t);
					o === void 0 && (o = /* @__PURE__ */ new Map(), fu.set(t, o));
					var s = o.get(i);
					s === void 0 ? (Node.prototype.addEventListener.call(t, i, gu, { passive: a }), o.set(i, 1)) : o.set(i, s + 1);
				}
			}
		}
	};
	return n(i(cs)), ls.add(n), () => {
		for (var r of t) for (let t of [e, document]) {
			var i = fu.get(t), a = i.get(r);
			--a == 0 ? (Node.prototype.removeEventListener.call(t, r, gu), i.delete(r), i.size === 0 && fu.delete(t)) : i.set(r, a);
		}
		ls.delete(n);
	};
}
var mu = null, hu = !1;
function gu(e) {
	var t = this, n = e.cancelBubble;
	if (!(n && e[cu] === t)) {
		n || delete e[cu];
		var r = t.ownerDocument, i = e.type, o = e.composedPath?.() || [], s = o[0] || e.target;
		mu = e, hu || (hu = !0, setTimeout(() => {
			hu = !1, mu = null;
		}));
		var c = 0, l = mu === e && e[su];
		if (l) {
			var u = o.indexOf(l);
			if (u !== -1 && (t === document || t === window)) {
				e[su] = t;
				return;
			}
			var d = o.indexOf(t);
			if (d === -1) return;
			u <= d && (c = u);
		}
		if ((s = o[c] || e.target) !== t) {
			a(e, "currentTarget", {
				configurable: !0,
				get() {
					return s || r;
				}
			});
			var f = U, p = K;
			G(null), q(null);
			try {
				for (var m, h = []; s !== null && s !== t;) {
					try {
						var g = s[su]?.[i];
						g == null || s.disabled && e.target !== s || g.call(s, e);
					} catch (e) {
						m ? h.push(e) : m = e;
					}
					if (e.cancelBubble) {
						n || (e[cu] = t);
						break;
					}
					c++, s = c < o.length ? o[c] : null;
				}
				if (m) {
					for (let e of h) queueMicrotask(() => {
						throw e;
					});
					throw m;
				}
			} finally {
				s = null, e[su] = t, delete e.currentTarget, G(f), q(p);
			}
		}
	}
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/reconciler.js
var _u = globalThis?.window?.trustedTypes && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", { createHTML: (e) => e });
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/template.js
function ed(e, t) {
	var n = K;
	n.nodes === null && (n.nodes = {
		start: e,
		end: t,
		a: null,
		t: null
	});
}
/*#__NO_SIDE_EFFECTS__*/
function td(e, t) {
	var n = !!(t & 1), r, i = !e.startsWith("<!>");
	return () => {
		if (w) return ed(T, null), T;
		r === void 0 && (r = function(e) {
			var t, n = oa("template");
			return function(e, t) {
				e.innerHTML = t;
			}(n, (t = e.replaceAll("<!>", "<!---->"), _u?.createHTML(t) ?? t)), n.content;
		}(i ? e : "<!>" + e), n || (r = /* @__PURE__ */ na(r)));
		var t = function(e, t) {
			return document.importNode(e, t);
		}(r, !0);
		return n ? ed(/* @__PURE__ */ na(t), pa(t)) : ed(t, t), t;
	};
}
function nd() {
	if (w) return ed(T, null), T;
	var e = sa(), t = ca(""), n = ta();
	return ma(e, t), ma(e, n), ed(t, n), e;
}
function rd(e, t) {
	if (w) {
		var n = K;
		n.f & 32768 && n.nodes.end !== null || (n.nodes.end = T), he();
	} else e !== null && ha(e, t);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/reactivity/create-subscriber.js
function id(e) {
	let t = 0, n = ci(0), r;
	return () => {
		ao() && (Q(n), lo(() => (t === 0 && (r = $(() => e(() => mi(n)))), t += 1, () => {
			lt(() => {
				--t === 0 && (r?.(), r = void 0, mi(n));
			});
		})));
	};
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/blocks/boundary.js
var ad = y | b, od = !1, sd = class {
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
			var t = K;
			t.b = this, t.f |= 128, n(e);
		}, this.parent = K.b, this.transform_error = r ?? this.parent?.transform_error ?? ((e) => e), this.#i = fo(() => {
			if (w) {
				let e = et(this.#t);
				if (he(), e.startsWith("[?")) {
					let t = JSON.parse(e.slice(2));
					this.#d(t);
				} else this.#u();
			} else this.#m();
		}, ad), w && (this.#e = T);
	}
	#u() {
		var e = w;
		try {
			this.#a = po(() => this.#r(this.#e));
		} catch (t) {
			e && fe(!0), this.error(t);
		}
	}
	#d(e) {
		let t = $(() => this.#n.failed), { reset: n, invoke_onerror: r } = this.#f(e);
		lt(r), t && (this.#s = po(() => {
			t(this.#e, () => e, () => n);
		}));
	}
	#f(e) {
		var t = !1, n = !1;
		let r = () => {
			this.#p() || (t ? de() : (t = !0, n && ot(), this.#s !== null && ns(this.#s, () => {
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
					io(e, this.#i && this.#i.parent);
				}
			}
		};
	}
	#p() {
		return (this.#i.f & (g | v)) !== 0;
	}
	#m() {
		try {
			this.local_pending_count = 0, this.#a = po(() => {
				this.#r(this.#e);
			}), F.ensure();
		} catch (e) {
			this.error(e);
		}
	}
	defer_effect(e) {
		this.#l.push(e);
	}
	#h(e) {
		var t = K, n = U, r = k;
		q(this.#i), G(this.#i), mt(this.#i.ctx);
		try {
			return F.ensure().with_view(e);
		} finally {
			q(t), G(n), mt(r);
		}
	}
	is_ready(e) {
		return e.is_boundary_ready(this.#a);
	}
	reveal() {
		if (this.is_pending = !1, this.#o && ns(this.#o, () => {
			this.#o = null;
		}), this.#c) try {
			ha(this.#e, this.#c), this.#c = null;
		} finally {}
	}
	queue_effects(e) {
		for (let t of this.#l) O(t, p), e.push(t);
		this.#l.length = 0;
	}
	update_effect_pending(e) {}
	error(t) {
		if (t === e || !od || !$(() => this.#n.onerror || this.#n.failed)) throw t;
		this.#g(t);
	}
	#g(e) {
		if (!od) return;
		this.#a &&= (H(this.#a), null), this.#o &&= (H(this.#o), null), this.#s &&= (H(this.#s), null), w && (E(this.#t), ge(), E(_e()));
		let t = $(() => this.#n.failed), n = (e) => {
			if (this.#p()) return;
			let { reset: n, invoke_onerror: r } = this.#f(e);
			r(), t && !this.#p() && (this.#s = this.#h(() => {
				try {
					return po(() => {
						var r = K;
						r.b = this, r.f |= 128, t(this.#e, () => e, () => n);
					});
				} catch (e) {
					return io(e, this.#i.parent), null;
				}
			}));
		};
		lt(() => {
			if (!this.#p()) {
				var t;
				try {
					t = this.transform_error(e);
				} catch (e) {
					io(e, this.#i && this.#i.parent);
					return;
				}
				typeof t == "object" && t && typeof t.then == "function" ? t.then(n, (e) => io(e, this.#i && this.#i.parent)) : n(t);
			}
		});
	}
};
function cd(e, t) {
	var n = t == null ? "" : typeof t == "object" ? `${t}` : t;
	n !== (e[ce] ??= _a(e)) && (e[ce] = n, function(e, t) {
		e.nodeValue = t;
	}(e, `${n}`));
}
function ld(e, t) {
	var n = pe;
	me(!1);
	try {
		return ud(e, t);
	} finally {
		me(n);
	}
}
function ud(t, { target: n, anchor: r, props: i = {}, events: a, context: o, intro: s = !0, transformError: c, renderer: l }) {
	var u = void 0, d = co(() => {
		var s = r ?? ma(n, ta());
		new sd(s, { pending: () => {} }, (n) => {
			ht({});
			var r = k;
			if (o && (r.c = o), a && (i.$$events = a), w && ed(n, null), u = t(n, i) || _t(), w && (K.nodes.end = T, T === null || da(T) !== 8 || _a(T) !== "]")) throw ue(), e;
			gt();
		}, c);
		var d = l ? null : pu(n);
		return () => {
			if (d?.(), s !== r) {
				var e = s.parentNode;
				e && function(e, t) {
					return e.removeChild(t);
				}(e, s);
			}
		};
	});
	return dd.set(u, d), u;
}
var dd = /* @__PURE__ */ new WeakMap(), fd = class {
	anchor;
	#e = /* @__PURE__ */ new Map();
	#t = /* @__PURE__ */ new Map();
	#n = /* @__PURE__ */ new Map();
	#r = /* @__PURE__ */ new Set();
	#i = !0;
	#a = null;
	#o = null;
	constructor(e, t = !0) {
		this.anchor = e, this.#i = t, this.#a = tn;
	}
	#s(e, t) {
		if (this.#e.has(t)) {
			if (e && t.is_skipped(e)) O(e, p), this.#c(t);
			else try {
				var n = this.#e.get(t), r = this.#t.get(n);
				if (r) is(r), this.#r.delete(n);
				else {
					var i = this.#n.get(n);
					i && (this.#t.set(n, i.effect), this.#n.delete(n), ga(pa(i.fragment)), ha(this.anchor, i.fragment), r = i.effect, r.f &= ~x, is(r));
				}
				this.#c(t);
				for (let [e, t] of this.#t) {
					if (e === n || this.#r.has(e)) continue;
					let i = () => {
						if (Array.from(this.#e.values()).includes(e)) {
							var n = sa();
							os(t, n), t.f |= x, is(t), ma(n, ta()), this.#n.set(e, {
								effect: t,
								fragment: n
							});
						} else H(t);
						this.#r.delete(e), this.#t.delete(e);
					};
					this.#i || !r ? (this.#r.add(e), ns(t, i, !1)) : i();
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
		var n = j, r = aa();
		if (t && !this.#t.has(e) && !this.#n.has(e)) {
			if (r) {
				var i = sa(), a = ta();
				ma(i, a);
				var o = po(() => t(a));
				o.f |= x, n.unskip_new_effect(o), this.#n.set(e, {
					effect: o,
					fragment: i
				});
			} else this.#t.set(e, po(() => t(this.anchor)));
		}
		if (this.#e.set(n, e), w && (this.anchor = T), r) {
			for (let [t, r] of this.#t) t === e ? n.unskip_effect(r) : n.skip_effect(r);
			for (let [t, r] of this.#n) t === e ? n.unskip_effect(r.effect) : n.skip_effect(r.effect);
			this.#o ??= this.#s.bind(this, K), n.oncommit(this.#o), n.ondiscard(this.#c);
		} else if (this.#s(null, n), n !== null && n.has_skipped_branches) {
			var s = this.#t.get(e);
			s !== void 0 && n.unskip_effect(s);
		}
	}
}, pd = /[ \t\n\r\f\v\u00a0\ufeff]+/;
function md(e, t) {
	for (var n = 0; (n = e.indexOf(t, n)) >= 0;) {
		var r = n + t.length;
		if ((n === 0 || pd.test(e[n - 1])) && (r === e.length || pd.test(e[r]))) {
			if (r === e.length) return e.substring(0, n - 1);
			e = e.substring(0, n) + e.substring(r + 1);
		} else n = r;
	}
	return e;
}
function hd(e, t, n) {
	var r = e == null ? "" : "" + e;
	if (t && (r = r ? r + " " + t : t), n) for (var i of Object.keys(n)) n[i] ? r = r ? r + " " + i : i : r.length && (r = md(r, i));
	return r === "" ? null : r;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/blocks/svelte-component.js
function gd(e, t, n) {
	var r;
	w && (r = T, he());
	var i = new fd(e);
	fo(() => {
		var e = t() ?? null;
		if (w && et(r) === "[" != (e !== null)) {
			var a = _e();
			E(a), i.anchor = a, fe(!1), i.ensure(e, e && ((t) => n(t, e))), fe(!0);
		} else i.ensure(e, e && ((t) => n(t, e)));
	}, y);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/elements/class.js
function _d(e, t, n, r, i, a) {
	var o = e[oe];
	if (w || o !== n || o === void 0) {
		var s = hd(n, r, a);
		w && s === eo(e, "class") || (s == null ? to(e, "class") : t ? e.className = s : la(e, "class", s)), e[oe] = n;
	} else if (a && i !== a) for (var c in a) {
		var l = !!a[c];
		(i == null || l !== !!i[c]) && no(e, c, l);
	}
	return a;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/elements/attributes.js
var ef = Symbol("is custom element"), tf = Symbol("is html"), nf = le ? "link" : "LINK";
function rf(e, t, n, r) {
	var i = af(e);
	if (!(w && (i[t] = eo(e, t), t === "src" || t === "srcset" || t === "href" && fa(e) === nf))) {
		var a = i[t];
		a !== (i[t] = n) && (n == null ? to(e, t) : typeof n != "string" && sf(e).has(t) ? e[t] = n : (!w || typeof n != "number" && typeof n != "boolean" || a !== String(n)) && la(e, t, n));
	}
}
function af(e) {
	return e[ae] ??= {
		[ef]: fa(e).includes("-"),
		[tf]: tn == null && e.namespaceURI === "http://www.w3.org/1999/xhtml"
	};
}
var of = /* @__PURE__ */ new Map();
function sf(e) {
	var t = eo(e, "is"), n = t || fa(e), r = of.get(n);
	if (r) return r;
	r = /* @__PURE__ */ new Set(), customElements && (t || n.includes("-")) && !customElements.get(t || n.toLowerCase()) || of.set(n, r);
	for (var i, a = e, o = Element.prototype; o !== a;) {
		for (var l in i = s(a)) i[l].set && l !== "innerHTML" && l !== "textContent" && l !== "innerText" && r.add(l);
		a = c(a);
	}
	return r;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/elements/bindings/this.js
function cf(e, t) {
	return e === t || e?.[ne] === t;
}
function lf(e = _t(), t, n, r) {
	var i = k.r, a = K;
	return function(e) {
		return V(4, e);
	}(() => {
		var o, s;
		return lo(() => {
			o = s, s = r?.() || [], $(() => {
				cf(n(...s), e) || (t(e, ...s), o && cf(n(...o), e) && t(null, ...o));
			});
		}), () => {
			let r = a;
			for (; r !== i && r.parent !== null && r.parent.f & 33554432;) r = r.parent;
			let o = () => {
				s && cf(n(...s), e) && t(null, ...s);
			}, c = r.teardown;
			r.teardown = () => {
				o(), c?.();
			};
		};
	}), e;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/store/utils.js
function uf(e, t, n) {
	if (e == null) return t(void 0), n && n(void 0), d;
	let r = $(() => e.subscribe(t, n));
	return r.unsubscribe ? () => r.unsubscribe() : r;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/store/shared/index.js
var df = [];
function ff(e, t = d) {
	let n = null, r = /* @__PURE__ */ new Set();
	function i(t) {
		if (nt(e, t) && (e = t, n)) {
			let t = !df.length;
			for (let t of r) t[1](), df.push(t, e);
			if (t) {
				for (let e = 0; e < df.length; e += 2) df[e][0](df[e + 1]);
				df.length = 0;
			}
		}
	}
	function a(t) {
		i(t(e));
	}
	return {
		set: i,
		update: a,
		subscribe: function(o, s = d) {
			let c = [o, s];
			return r.add(c), r.size === 1 && (n = t(i, a) || d), o(e), () => {
				if (r.delete(c), r.size === 0 && n) {
					let e = n;
					n = null, e();
				}
			};
		}
	};
}
function pf(e) {
	let t;
	return uf(e, (e) => t = e)(), t;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/reactivity/props.js
var mf = {
	get(e, t) {
		let n = e.props.length;
		for (; n--;) {
			let r = e.props[n];
			if (u(r) && (r = r()), typeof r == "object" && r && t in r) return r[t];
		}
	},
	set(e, t, n) {
		let r = e.props.length;
		for (; r--;) {
			let i = e.props[r];
			u(i) && (i = i());
			let a = o(i, t);
			if (a && a.set) return a.set(n), !0;
		}
		return !1;
	},
	getOwnPropertyDescriptor(e, t) {
		let n = e.props.length;
		for (; n--;) {
			let r = e.props[n];
			if (u(r) && (r = r()), typeof r == "object" && r && t in r) {
				let e = o(r, t);
				return e && !e.configurable && (e.configurable = !0), e;
			}
		}
	},
	has(e, t) {
		if (t === ne || t === ie) return !1;
		for (let n of e.props) if (u(n) && (n = n()), n != null && t in n) return !0;
		return !1;
	},
	ownKeys(e) {
		let t = [];
		for (let n of e.props) if (u(n) && (n = n()), n) {
			for (let e in n) t.includes(e) || t.push(e);
			for (let e of Object.getOwnPropertySymbols(n)) t.includes(e) || t.push(e);
		}
		return t;
	}
};
function hf(...e) {
	return new Proxy({ props: e }, mf);
}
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
var gf = /\s+/g;
// packages/core/src/domain/course.ts
function _f(e) {
	let t = e.name.replace(/^【调】/, "").replace(/[★☆〇■◆]$/u, "").trim().replace(gf, " ");
	return {
		remark: "",
		...e,
		teacher: e.teacher ?? "",
		location: e.location ?? "",
		weeks: e.weeks ?? [],
		name: t || e.name
	};
}
function ep(e) {
	return {
		showSaturday: e.some((e) => e.dayOfWeek === 6),
		showSunday: e.some((e) => e.dayOfWeek === 7)
	};
}
var tp = "未命名课表";
function np(e) {
	if (!e) return;
	let t = e.source.trim() || "UNKNOWN", n = e.campusId?.trim();
	return n ? {
		source: t,
		campusId: n
	} : { source: t };
}
function rp(e) {
	let t = Date.now(), n = np(e.importMetadata), r = e.courses ?? [];
	return {
		schemaVersion: 1,
		id: e.id,
		name: function(e) {
			let t = e.trim().slice(0, 50);
			return t.length > 0 ? t : tp;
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
// packages/core/src/i18n/i18n-catalog.ts
function ip(e, t) {
	return t ? e.replace(/\{(\w+)\}/g, (e, n) => {
		let r = t[n];
		return r == null ? `{${n}}` : typeof r == "string" || typeof r == "number" || typeof r == "boolean" ? String(r) : JSON.stringify(r);
	}) : e;
}
// packages/core/src/types/slots.ts
var ap = class extends Error {
	kind;
	constructor(e, t) {
		super(t), this.name = "ImportSlotError", this.kind = e;
	}
}, op = Symbol.for("chronos.mountable");
// packages/core/src/plugin/define-chronos-plugin.ts
function sp(e, t, n = "zh-cn") {
	return e[n]?.[t] ?? e.en?.[t] ?? t;
}
function cp(e) {
	let t;
	return {
		id: e.id,
		name: () => t?.(e.nameKey) ?? sp(e.messages, e.nameKey),
		version: e.version ?? "1.3.12",
		description: e.descriptionKey ? () => t?.(e.descriptionKey) ?? sp(e.messages, e.descriptionKey) : void 0,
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
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/store/index-client.js
function lp(e) {
	let t, n = id((n) => {
		let r = !1, i = uf(e, (e) => {
			t = e, r && n();
		});
		return r = !0, i;
	});
	function r() {
		return ao() ? (n(), t) : pf(e);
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
	if (hi === void 0) {
		hi = window;
		var e = Element.prototype, t = Node.prototype, n = Text.prototype;
		gi = o(t, "firstChild").get, _i = o(t, "nextSibling").get, l(e) && (e[oe] = void 0, e[ae] = null, e[se] = void 0, e.__e = void 0), l(n) && (n[ce] = void 0);
	}
})(), typeof window < "u" && ((globalThis.__svelte ??= {}).v ??= /* @__PURE__ */ new Set()).add("5");
// packages/ui-kit/src/overlay/history-overlay.ts
var up = Symbol("overlay-lifecycle"), dp = /* @__PURE__ */ td("<div class=\"flex flex-col items-center gap-3 p-4 text-center\"><p class=\"text-body-medium text-error\" role=\"alert\"> </p> <button type=\"button\" class=\"ui-btn ui-btn-outlined\"> </button></div>");
function fp(e, t) {
	ht(t, !0);
	let n = (e, n) => t.controller?.translatePlugin("host-ui", e) ?? n;
	var r = dp(), i = z(r), a = B(i, !0), o = ia(i, 2), s = B(o, !0);
	D(r), uo((e, t) => {
		cd(a, e), cd(s, t);
	}, [() => n("pluginScreen.failed", "Plugin screen failed to load"), () => n("pluginScreen.retry", "Reload")]), du("click", o, function(...e) {
		t.retry?.apply(this, e);
	}), rd(e, r), gt();
}
ds(["click"]);
// packages/ui-kit/src/plugin-screen/MountableSvelteHost.svelte
var pp = /* @__PURE__ */ td("<div class=\"flex h-full min-h-0 w-full flex-1 flex-col overflow-hidden\"><!></div>");
function mp(e, t) {
	ht(t, !0), function(e, t) {
		return function(e, t) {
			return e === null && function(e) {
				throw Error("https://svelte.dev/e/lifecycle_outside_component");
			}({ name: t }), e.c ??= new Map(pt(e) || void 0);
		}(k, "setContext").set(e, t), t;
	}(up, $(() => pf(t.propsStore)).overlayParent);
	let n = /* @__PURE__ */ A(() => t.component), r = /* @__PURE__ */ A(() => lp(t.propsStore).current);
	var i = pp();
	(function(e, t, n, r) {
		od = !0, new sd(e, t, n, r);
	})(z(i), {
		onerror: (e) => {
			console.error("[MountableSvelteHost] render failed:", e), t.onFailure?.(e);
		},
		failed: (e, t = d, n = d) => {
			fp(e, {
				get controller() {
					return Q(r).controller;
				},
				get retry() {
					return n();
				}
			});
		}
	}, (e) => {
		var t = nd();
		gd(ra(t), () => Q(n), (e, t) => {
			t(e, hf(() => Q(r)));
		}), rd(e, t);
	}), D(i), rd(e, i), gt();
}
// packages/ui-kit/src/plugin-screen/mountable-svelte.ts
function hp(e) {
	return {
		[op]: !0,
		mount(t, n, r) {
			let i = !1, a = ff({ ...n }), o = function(e, t) {
				return ld(e, t);
			}(mp, {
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
						let n = dd.get(e);
						return n ? (dd.delete(e), n(t)) : Promise.resolve();
					}(o).catch((e) => console.error("[MountableSvelteHost] unmount failed:", e));
				}
			};
		}
	};
}
// packages/ui-kit/src/i18n/plugin-text.ts
function gp(e, t, n, r, i) {
	let a = n["zh-cn"]?.[r] ?? n.en?.[r] ?? String(r);
	if (!e) return ip(a, i);
	let o = e.translatePlugin(t, r, i);
	return o === r ? ip(a, i) : o;
}
// packages/ui-kit/src/plugin-screen/import-tab-props.ts
async function _p(e, t, n, r) {
	let i = await e.previewWithSlot(t, n);
	return !i && e.state.errorMessage && r.actions.notify(e.state.errorMessage, "error"), i;
}
// packages/codec-kit/src/deflate.ts
var em = class extends Error {
	constructor() {
		super("decompressed payload exceeds limit");
	}
};
async function tm(e, t, n) {
	let r = new ReadableStream({ start(t) {
		t.enqueue(e), t.close();
	} }).pipeThrough(t);
	if (n === void 0) return new Uint8Array(await new Response(r).arrayBuffer());
	let i = r.getReader(), a = [], o = 0;
	for (;;) {
		let { done: e, value: t } = await i.read();
		if (e) break;
		if ((o += t.byteLength) > n) throw await i.cancel().catch(() => {}), new em();
		a.push(t);
	}
	let s = new Uint8Array(o), c = 0;
	for (let e of a) s.set(e, c), c += e.byteLength;
	return s;
}
var nm = (e) => tm(e, new CompressionStream("deflate-raw")), rm = (e, t) => tm(e, new DecompressionStream("deflate-raw"), t), im = (e) => tm(e, new CompressionStream("deflate")), am = 8192;
function om(e) {
	let t = "";
	for (let n = 0; n < e.length; n += am) t += String.fromCharCode(...e.subarray(n, n + am));
	return t;
}
function sm(e) {
	let t = new Uint8Array(e.length);
	for (let n = 0; n < e.length; n += 1) t[n] = e.charCodeAt(n);
	return t;
}
function cm(e) {
	return sm(atob(e));
}
// packages/codec-kit/src/crc32.ts
var lm = (() => {
	let e = /* @__PURE__ */ new Uint32Array(256);
	for (let t = 0; t < 256; t += 1) {
		let n = t;
		for (let e = 0; e < 8; e += 1) n = n & 1 ? n >>> 1 ^ 0xedb88320 : n >>> 1;
		e[t] = n >>> 0;
	}
	return e;
})();
function um(e) {
	let t = 0xffffffff;
	for (let n of e) t = (lm[(t ^ n) & 255] ^ t >>> 8) >>> 0;
	return (t ^ 0xffffffff) >>> 0;
}
new TextEncoder(), new TextDecoder();
function dm(e) {
	{
		let t = e.filter((e) => e < 1 || e > 32);
		if (t.length > 0) throw RangeError(`week out of range: ${t.join(", ")}`);
	}
	let t = 0;
	for (let n of e) t |= 1 << n - 1;
	return t >>> 0;
}
function fm(e) {
	let t = [];
	for (let n = 1; n <= 32; n += 1) e & 1 << n - 1 && t.push(n);
	return t;
}
// packages/codec-kit/src/interner.ts
var pm = class {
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
}, mm = 9174;
function hm(e) {
	if (e === 1) return [];
	let t = Math.floor(e / 7) + 2, n = e === 32 ? 26 : Math.floor((e * 4 + t * 2 + 1) / (t * 2 - 2)) * 2;
	return [6, ...Array.from({ length: t - 1 }, (r, i) => e * 4 + 10 - (t - 2 - i) * n)];
}
function gm(e) {
	let t = e;
	for (let e = 0; e < 12; e++) t = t << 1 ^ (t >> 11) * 7973;
	return e << 12 | t;
}
var _m = [
	[
		7,
		1,
		19
	],
	[
		10,
		1,
		34
	],
	[
		15,
		1,
		55
	],
	[
		20,
		1,
		80
	],
	[
		26,
		1,
		108
	],
	[
		18,
		2,
		68
	],
	[
		20,
		2,
		78
	],
	[
		24,
		2,
		97
	],
	[
		30,
		2,
		116
	],
	[
		18,
		2,
		68,
		2,
		69
	],
	[
		20,
		4,
		81
	],
	[
		24,
		2,
		92,
		2,
		93
	],
	[
		26,
		4,
		107
	],
	[
		30,
		3,
		115,
		1,
		116
	],
	[
		22,
		5,
		87,
		1,
		88
	],
	[
		24,
		5,
		98,
		1,
		99
	],
	[
		28,
		1,
		107,
		5,
		108
	],
	[
		30,
		5,
		120,
		1,
		121
	],
	[
		28,
		3,
		113,
		4,
		114
	],
	[
		28,
		3,
		107,
		5,
		108
	],
	[
		28,
		4,
		116,
		4,
		117
	],
	[
		28,
		2,
		123,
		7,
		124
	],
	[
		30,
		4,
		117,
		5,
		118
	],
	[
		30,
		6,
		121,
		4,
		122
	],
	[
		26,
		8,
		107,
		4,
		108
	],
	[
		28,
		10,
		114,
		2,
		115
	],
	[
		30,
		8,
		122,
		4,
		123
	],
	[
		30,
		3,
		117,
		10,
		118
	],
	[
		30,
		7,
		116,
		7,
		117
	],
	[
		30,
		5,
		115,
		10,
		116
	],
	[
		30,
		13,
		115,
		3,
		116
	],
	[
		30,
		17,
		115
	],
	[
		30,
		17,
		115,
		1,
		116
	],
	[
		30,
		13,
		115,
		6,
		116
	],
	[
		30,
		12,
		121,
		7,
		122
	],
	[
		30,
		6,
		121,
		14,
		122
	],
	[
		30,
		17,
		122,
		4,
		123
	],
	[
		30,
		4,
		122,
		18,
		123
	],
	[
		30,
		20,
		117,
		4,
		118
	],
	[
		30,
		19,
		118,
		6,
		119
	]
].map(([e, t, n, r, i]) => ({
	eccPerBlock: e,
	blocks: r !== void 0 && i !== void 0 ? [{
		count: t,
		dataCodewords: n
	}, {
		count: r,
		dataCodewords: i
	}] : [{
		count: t,
		dataCodewords: n
	}]
})), eh = /* @__PURE__ */ new Uint8Array(512), th = /* @__PURE__ */ new Uint8Array(256);
{
	let e = 1;
	for (let t = 0; t < 255; t++) eh[t] = e, eh[t + 255] = e, th[e] = t, (e <<= 1) & 256 && (e ^= 285);
}
function nh(e, t) {
	return e === 0 || t === 0 ? 0 : eh[th[e] + th[t]];
}
function rh(e) {
	let t = new Uint8Array([1]);
	for (let n = 0; n < e; n++) {
		let e = new Uint8Array(t.length + 1);
		for (let r = 0; r < t.length; r++) e[r] ^= nh(t[r], eh[n]), e[r + 1] ^= t[r];
		t = e;
	}
	return t;
}
function ih(e, t) {
	let n = rh(t), r = new Uint8Array(t);
	for (let i = 0; i < e.length; i++) {
		let a = e[i] ^ r[0];
		for (let e = 0; e < t - 1; e++) r[e] = r[e + 1] ^ nh(n[e + 1], a);
		r[t - 1] = nh(n[t], a);
	}
	return r;
}
// packages/plugins/codec-qrcode/src/qr/qr-payload-encoder.ts
var ah = new TextEncoder();
function oh(e) {
	let t = _m[e - 1];
	if (!t) throw Error(`Unsupported QR version: ${e}`);
	return t;
}
function sh(e) {
	for (let t = 1; t <= 40; t++) {
		let n = oh(t).blocks.reduce((e, t) => e + t.count * t.dataCodewords, 0);
		if (e + (t <= 9 ? 2 : 3) <= n) return t;
	}
	throw Error(`Data payload too large for QR Code (length: ${e}, max capacity: 2953 bytes)`);
}
function ch(e, t) {
	let n = ah.encode(e), r = oh(t), i = r.blocks.reduce((e, t) => e + t.count * t.dataCodewords, 0), a = new Uint8Array(i), o = n.length, s = 0, c = 4, l = (e) => {
		a[s++] = c << 4 | e >> 4, c = e & 15;
	};
	t <= 9 ? l(o) : (l(o >> 8), l(o & 255));
	for (let e of n) l(e);
	s < i && (a[s++] = c << 4);
	for (let e = s; e < i; e++) a[e] = (e - s) % 2 == 0 ? 236 : 17;
	let u = [], d = [], f = 0;
	for (let e of r.blocks) for (let t = 0; t < e.count; t++) {
		let t = a.subarray(f, f + e.dataCodewords);
		u.push(t), d.push(ih(t, r.eccPerBlock)), f += e.dataCodewords;
	}
	let p = [], m = Math.max(...u.map((e) => e.length));
	for (let e = 0; e < m; e++) for (let t of u) e < t.length && p.push(t[e]);
	for (let e = 0; e < r.eccPerBlock; e++) for (let t of d) p.push(t[e]);
	return Uint8Array.from(p);
}
// packages/plugins/codec-qrcode/src/qr/qr-matrix-layout.ts
var lh = new TextEncoder();
function uh(e, t) {
	let n = t * 4 + 17, r = Array.from({ length: n }, () => Array(n).fill(null)), i = ch(e, t), a = (e, t, i) => {
		e >= 0 && e < n && t >= 0 && t < n && (r[e][t] = i);
	}, o = (e, t) => {
		for (let n = -1; n <= 7; n++) for (let r = -1; r <= 7; r++) {
			let i = n >= 0 && n <= 6 && r >= 0 && r <= 6 && (n === 0 || n === 6 || r === 0 || r === 6 || n >= 2 && n <= 4 && r >= 2 && r <= 4);
			a(e + n, t + r, i);
		}
	};
	o(0, 0), o(0, n - 7), o(n - 7, 0);
	for (let e = 8; e < n - 8; e++) r[6][e] === null && (r[6][e] = e % 2 == 0), r[e][6] === null && (r[e][6] = e % 2 == 0);
	let s = hm(t);
	for (let e of s) for (let t of s) if (r[e][t] === null) for (let n = -2; n <= 2; n++) for (let r = -2; r <= 2; r++) a(e + n, t + r, Math.max(Math.abs(n), Math.abs(r)) !== 1);
	r[n - 8][8] = !0;
	for (let e = 0; e < 9; e++) r[8][e] === null && (r[8][e] = !1), r[e][8] === null && (r[e][8] = !1);
	for (let e = 0; e < 8; e++) r[8][n - 1 - e] === null && (r[8][n - 1 - e] = !1), r[n - 1 - e][8] === null && (r[n - 1 - e][8] = !1);
	if (t >= 7) {
		let e = gm(t);
		for (let t = 0; t < 18; t++) {
			let i = (e >> t & 1) == 1, a = Math.floor(t / 3), o = t % 3 + n - 11;
			r[a][o] = i, r[o][a] = i;
		}
	}
	let c = 0, l = n - 1, u = -1;
	for (let e = n - 1; e > 0; e -= 2) for (e === 6 && e--;;) {
		for (let t = 0; t < 2; t++) {
			let n = e - t;
			if (r[l][n] === null) {
				let e = c >> 3, t = e < i.length && (i[e] >> 7 - (c & 7) & 1) == 1;
				r[l][n] = (l + n) % 2 == 0 ? !t : t, c++;
			}
		}
		if ((l += u) < 0 || l >= n) {
			u = -u, l += u;
			break;
		}
	}
	for (let e = 0; e < 15; e++) {
		let t = (mm >> e & 1) == 1;
		r[8][e < 6 ? e : e < 8 ? e + 1 : n - 15 + e] = t, r[e < 8 ? n - 1 - e : 14 - e][8] = t;
	}
	return {
		size: n,
		modules: r
	};
}
// packages/plugins/codec-qrcode/src/qr/qr-png.ts
var dh = new Uint8Array([
	137,
	80,
	78,
	71,
	13,
	10,
	26,
	10
]), fh = new TextEncoder();
function ph(e, t) {
	let n = new Uint8Array(12 + t.length), r = new DataView(n.buffer);
	return r.setUint32(0, t.length, !1), n.set(fh.encode(e), 4), n.set(t, 8), r.setUint32(8 + t.length, um(n.subarray(4, 8 + t.length)), !1), n;
}
async function mh(e, t = {}) {
	let { margin: n = 2, size: r = 512 } = t, i = uh(e, sh(lh.encode(e).length)), a = i.size + n * 2, o = Math.max(1, Math.floor(r / a)), s = a * o, c = 1 + s * 4, l = new Uint8Array(s * c);
	for (let e = 0; e < s; e++) {
		let t = Math.floor(e / o) - n, r = e * c;
		for (let e = 0; e < s; e++) {
			let a = Math.floor(e / o) - n, s = t >= 0 && t < i.size && a >= 0 && a < i.size && i.modules[t][a], c = r + 1 + e * 4, u = s ? 0 : 255;
			l[c] = l[c + 1] = l[c + 2] = u, l[c + 3] = 255;
		}
	}
	let u = /* @__PURE__ */ new Uint8Array(13), d = new DataView(u.buffer);
	d.setUint32(0, s, !1), d.setUint32(4, s, !1), u[8] = 8, u[9] = 6;
	let f = [
		dh,
		ph("IHDR", u),
		ph("IDAT", await im(l)),
		function(e, t) {
			let n = fh.encode(e), r = fh.encode(t), i = new Uint8Array(n.length + 1 + r.length);
			return i.set(n, 0), i.set(r, n.length + 1), ph("tEXt", i);
		}("chronos-qr", e),
		ph("IEND", /* @__PURE__ */ new Uint8Array())
	], p = new Uint8Array(f.reduce((e, t) => e + t.length, 0)), m = 0;
	for (let e of f) p.set(e, m), m += e.length;
	return p;
}
// packages/plugins/codec-qrcode/src/qr/qr-decode.ts
var hh = "chronos-qr", gh = new TextDecoder();
function _h(e) {
	if (e.length < 8 || e[0] !== 137 || e[1] !== 80 || e[2] !== 78 || e[3] !== 71) return null;
	let t = new DataView(e.buffer, e.byteOffset, e.byteLength), n = 8;
	for (; n + 12 <= e.length;) {
		let r = t.getUint32(n, !1), i = gh.decode(e.subarray(n + 4, n + 8)), a = n + 8, o = a + r;
		if (o > e.length) break;
		if (i === "tEXt") {
			let t = e.subarray(a, o), n = t.indexOf(0);
			if (n > 0 && gh.decode(t.subarray(0, n)) === hh) {
				let e = gh.decode(t.subarray(n + 1));
				if (e.startsWith("chronos-qr:")) return e;
			}
		}
		n = o + 4;
	}
	return null;
}
async function eg(e, t) {
	if (typeof window > "u") throw Error(t("decode.browserOnly"));
	let n = new Uint8Array(await e.arrayBuffer()), r = _h(n);
	if (r) return r;
	let i = /chronos-qr:[A-Za-z0-9+/=:_-]+/.exec(gh.decode(n));
	if (i) return i[0];
	let a = URL.createObjectURL(e);
	try {
		let e = new Image();
		await new Promise((n, r) => {
			e.onload = () => n(), e.onerror = () => r(Error(t("decode.unreadableImage"))), e.src = a;
		});
		let n = document.createElement("canvas");
		if (n.width = e.naturalWidth || e.width || 512, n.height = e.naturalHeight || e.height || 512, n.getContext("2d")?.drawImage(e, 0, 0, n.width, n.height), window.BarcodeDetector) try {
			let e = await new window.BarcodeDetector({ formats: ["qr_code"] }).detect(n);
			if (e[0]?.rawValue) return e[0].rawValue;
		} catch (e) {
			console.warn("[BarcodeDetector] detect failed on canvas:", e);
		}
	} finally {
		URL.revokeObjectURL(a);
	}
	throw Error(t("decode.noQrFound"));
}
var tg = {
	"zh-cn": {
		"plugin.name": "二维码",
		"plugin.description": "通过二维码导入/导出课表",
		"import.tab.title": "二维码",
		"import.tab.badge": "图片",
		"import.tab.supporting": "选择或扫描课表二维码图片导入",
		"import.field.content.title": "二维码内容",
		"import.field.content.placeholder": "二维码识别出的数据内容",
		"import.error.empty": "未识别到有效的二维码内容",
		"import.error.corrupt": "二维码数据格式损坏或无法解析为课表",
		"import.error.decodeFailed": "二维码识别失败",
		"import.ui.title": "二维码",
		"import.ui.subtitle": "选择或拖入他人分享的课表二维码图片",
		"import.ui.dropLabel": "点击选择二维码图片",
		"import.ui.formats": "支持 PNG、JPEG、WebP 或 SVG 格式",
		"import.ui.select": "选择图片",
		"import.ui.scanning": "识别中…",
		"import.ui.dropAria": "二维码图片上传区域",
		"export.action.title": "二维码",
		"export.action.description": "生成分享二维码 PNG 图片并保存",
		"export.success": "已导出并下载课表二维码",
		"timetable.unnamedCourse": "未命名课程",
		"timetable.defaultName": "二维码导入课表",
		"decode.browserOnly": "二维码解码仅支持在浏览器环境中运行",
		"decode.unreadableImage": "无法读取图片内容",
		"decode.noQrFound": "未能从该图片中识别出有效的二维码或当前浏览器不支持原生扫码识别"
	},
	en: {
		"plugin.name": "QR Code",
		"plugin.description": "Import and export timetables via QR codes",
		"import.tab.title": "QR code",
		"import.tab.badge": "Image",
		"import.tab.supporting": "Select or scan a timetable QR code image to import",
		"import.field.content.title": "QR content",
		"import.field.content.placeholder": "Decoded QR payload",
		"import.error.empty": "No valid QR content was recognized",
		"import.error.corrupt": "QR data is corrupted or cannot be parsed as a timetable",
		"import.error.decodeFailed": "Failed to decode QR code",
		"import.ui.title": "QR code",
		"import.ui.subtitle": "Select or drop a shared timetable QR image",
		"import.ui.dropLabel": "Choose a QR image",
		"import.ui.formats": "PNG, JPEG, WebP, or SVG",
		"import.ui.select": "Choose image",
		"import.ui.scanning": "Scanning…",
		"import.ui.dropAria": "QR image upload area",
		"export.action.title": "QR code",
		"export.action.description": "Generate a shareable QR PNG image and download",
		"export.success": "Timetable QR code downloaded",
		"timetable.unnamedCourse": "Untitled course",
		"timetable.defaultName": "Imported timetable (QR)",
		"decode.browserOnly": "QR decoding is only available in the browser",
		"decode.unreadableImage": "Could not read image contents",
		"decode.noQrFound": "No valid QR code was found in this image, or the browser does not support native scanning"
	}
};
function ng(e) {
	return tg[e.toLowerCase() === "en" ? "en" : "zh-cn"];
}
// packages/plugins/codec-qrcode/src/QrCodeImportTab.svelte
var rg = /* @__PURE__ */ td("<div class=\"ui-section-surface ui-section-surface--comfortable\"><div class=\"flex flex-col gap-4\"><div><h2 class=\"text-title-medium text-on-surface\"> </h2> <p class=\"text-body-small text-supporting mt-0.5 text-on-surface-variant\"> </p></div> <input type=\"file\" accept=\"image/*,.svg\" class=\"hidden\"/> <div role=\"region\"><svg class=\"size-10 text-on-surface-variant/80\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"><rect x=\"3\" y=\"3\" width=\"7\" height=\"7\" rx=\"1.5\"></rect><rect x=\"14\" y=\"3\" width=\"7\" height=\"7\" rx=\"1.5\"></rect><rect x=\"3\" y=\"14\" width=\"7\" height=\"7\" rx=\"1.5\"></rect><path d=\"M14 14h3v3h-3z\"></path><path d=\"M20 14v3h-3\"></path><path d=\"M14 20h7\"></path></svg> <div class=\"flex flex-col gap-1\"><span class=\"text-body-medium font-semibold text-on-surface\"> </span> <span class=\"text-body-small text-supporting text-on-surface-variant\"> </span></div> <button type=\"button\" class=\"ui-btn ui-btn-filled mt-1\"> </button></div></div></div>");
function ig(e, t) {
	ht(t, !0);
	let n = /* @__PURE__ */ li(!1), r = /* @__PURE__ */ li(null), i = /* @__PURE__ */ li(!1);
	function a(e) {
		return gp(t.controller, "tool-qrcode", tg, e);
	}
	let o = /* @__PURE__ */ A(() => a("import.ui.title")), s = /* @__PURE__ */ A(() => a("import.ui.subtitle")), c = /* @__PURE__ */ A(() => a("import.ui.dropLabel")), l = /* @__PURE__ */ A(() => a("import.ui.formats")), u = /* @__PURE__ */ A(() => a("import.ui.select")), d = /* @__PURE__ */ A(() => a("import.ui.scanning")), f = /* @__PURE__ */ A(() => a("import.ui.dropAria"));
	async function p(e) {
		di(n, !0);
		try {
			let n = await eg(e, (e) => a(e));
			await _p(t.transfer, "qrcode", { content: n }, t.context) && t.onContinue();
		} catch (e) {
			let n = e instanceof Error ? e.message : a("import.error.decodeFailed");
			t.context.actions.notify(n, "error");
		} finally {
			di(n, !1);
		}
	}
	var m = rg(), h = z(m), g = z(h), _ = z(g), v = B(_, !0), y = B(ia(_, 2), !0);
	D(g);
	var b = ia(g, 2);
	lf(b, (e) => di(r, e), () => Q(r));
	var x = ia(b, 2), ee = ia(z(x), 2), te = z(ee), S = B(te, !0), C = B(ia(te, 2), !0);
	D(ee);
	var ne = ia(ee, 2), re = B(ne, !0);
	D(x), D(h), D(m), uo(() => {
		cd(v, Q(o)), cd(y, Q(s)), _d(x, 1, `flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-6 text-center transition-colors ${Q(i) ? "border-primary bg-primary/5" : "border-outline/40 bg-surface-variant/20"}`), rf(x, "aria-label", Q(f)), cd(S, Q(c)), cd(C, Q(l)), function(e, t, n) {
			var r = af(e);
			t in r && r[t] === n || (r[t] = n, e[t] = n);
		}(ne, "disabled", Q(n)), cd(re, Q(n) ? Q(d) : Q(u));
	}), du("change", b, async function(e) {
		let t = e.target, n = t.files?.[0];
		n && (await p(n), t.value = "");
	}), uu("dragover", x, (e) => {
		e.preventDefault(), di(i, !0);
	}), uu("dragleave", x, () => di(i, !1)), uu("drop", x, async function(e) {
		e.preventDefault(), di(i, !1);
		let t = e.dataTransfer?.files?.[0];
		t && await p(t);
	}), du("click", ne, () => Q(r)?.click()), rd(e, m), gt();
}
ds(["change", "click"]);
// packages/plugins/codec-qrcode/src/index.ts
var ag = "chronos-qr:v1:";
async function og(e) {
	let t = new pm(), n = e.courses.map((e) => {
		let n = t.intern(e.name), r = t.intern(e.teacher), i = t.intern(e.location), a = t.intern(e.remark), o = dm(e.weeks), s = [
			n,
			r,
			i,
			e.dayOfWeek,
			e.startPeriod,
			e.endPeriod,
			o
		];
		return a >= 0 && s.push(a), s;
	}), r = {
		v: 2,
		n: e.name,
		s: t.strings,
		c: n
	}, { termStartDate: i, startWeek: a, endWeek: o, periodTimes: s } = e.academicConfig;
	i && (r.d = i), r.w = [a, o], s.length > 0 && (r.p = s.map((e) => [
		e.index,
		e.startTime,
		e.endTime
	]));
	let c = JSON.stringify(r);
	return `${ag}${function(e) {
		return btoa(om(e));
	}(await nm(new TextEncoder().encode(c)))}`;
}
async function sg(e, t = ng("zh-cn")) {
	let n = e.trim();
	if (!n.startsWith("chronos-qr:v1:")) throw new ap("invalid-data", t["import.error.corrupt"]);
	try {
		let e = await rm(cm(n.slice(14))), r = new TextDecoder().decode(e), i = JSON.parse(r), a = i.s ?? [], o = (i.c ?? []).map((e, n) => {
			let r = (e[0] >= 0 ? a[e[0]] : null) ?? t["timetable.unnamedCourse"], i = (e[1] >= 0 ? a[e[1]] : null) ?? "", o = (e[2] >= 0 ? a[e[2]] : null) ?? "", s = e[3] ?? 1, c = e[4] ?? 1, l = e[5] ?? 1, u = fm(e[6] ?? 1), d = e[7] !== void 0 && e[7] >= 0 ? a[e[7]] : void 0;
			return _f({
				id: `c-qr-${n + 1}-${Date.now().toString(36)}`,
				name: r,
				teacher: i,
				location: o,
				dayOfWeek: s,
				startPeriod: c,
				endPeriod: l,
				weeks: u,
				remark: d
			});
		});
		return rp({
			id: `t-qr-${Date.now().toString(36)}`,
			name: i.n || t["timetable.defaultName"],
			academicConfig: {
				termStartDate: i.d ?? "",
				startWeek: i.w?.[0] ?? 1,
				endWeek: i.w?.[1] ?? 20,
				periodTimes: (i.p ?? []).map((e) => ({
					index: e[0],
					startTime: e[1],
					endTime: e[2]
				}))
			},
			viewPrefs: {
				...ep(o),
				showNonCurrentWeekCourses: !1
			},
			courses: o
		});
	} catch (e) {
		throw e instanceof ap ? e : new ap("invalid-data", t["import.error.corrupt"]);
	}
}
function cg(e = {}) {
	let { importComponent: t = hp(ig) } = e;
	return cp({
		id: "tool-qrcode",
		messages: tg,
		nameKey: "plugin.name",
		descriptionKey: "plugin.description",
		category: "tool",
		toolGroup: "utility",
		order: 35,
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
			}(n);
			e.registerSlot("import.source.tab", {
				id: "qrcode",
				title: () => n("import.tab.title"),
				order: 25,
				importKind: "file",
				badge: () => n("import.tab.badge"),
				supportingText: () => n("import.tab.supporting"),
				component: t,
				inputSchema: r,
				async executeImport(t) {
					let r = ng(e.i18n.locale), i = t.content;
					if (!i?.trim()) throw new ap("no-data", n("import.error.empty"));
					return sg(i, r);
				}
			}), e.registerSlot("export.action", {
				id: "qrcode",
				title: () => n("export.action.title"),
				order: 20,
				disposition: "download",
				isPrimary: !1,
				description: () => n("export.action.description"),
				async export(e) {
					let t = await mh(await og(e), { margin: 2 });
					return {
						filename: `${(e.name || "timetable").replace(/[/\\?%*:|"<>]/g, "_")}-qrcode.png`,
						mimeType: "image/png",
						content: t,
						disposition: "download",
						successMessage: () => n("export.success")
					};
				}
			});
		}
	});
}
cg();
// packages/plugins/codec-qrcode/bundle/entry.ts
var lg = cg({ importComponent: hp(ig) });
export { lg as default };
