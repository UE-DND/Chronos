// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/constants.js
var e = {}, t = Symbol("uninitialized"), n = "@attach", r = Array.isArray, i = Array.prototype.indexOf, a = Array.prototype.includes, o = Array.from, s = Object.defineProperty, c = Object.getOwnPropertyDescriptor, l = Object.getOwnPropertyDescriptors, u = Object.prototype, d = Array.prototype, f = Object.getPrototypeOf, p = Object.isExtensible, m = Object.prototype.hasOwnProperty;
function h(e) {
	return typeof e == "function";
}
var g = () => {};
function _() {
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
var v = 1 << 24, y = 2048, b = 4096, x = 8192, S = 16384, C = 32768, w = 1 << 25, ee = 65536, te = 1 << 19, ne = 1 << 28, re = 1 << 20, ie = 1 << 21, ae = 1 << 22, oe = 1 << 23, se = 1 << 26, ce = Symbol("$state"), le = Symbol("component"), ue = Symbol("legacy props"), de = Symbol("attributes"), fe = Symbol("class"), pe = Symbol("style"), me = Symbol("text"), he = Symbol("form reset"), ge = !!globalThis.document?.contentType && /* @__PURE__ */ globalThis.document.contentType.includes("xml");
function _e(e) {
	console.warn("https://svelte.dev/e/hydration_mismatch");
}
function ve(e) {
	console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/hydration.js
var T = !1;
function ye(e) {
	T = e;
}
var be = !1;
function xe(e) {
	be = e;
}
var E;
function Se(t) {
	if (t === null) throw _e(), e;
	return E = t;
}
function Ce() {
	return Se(/* @__PURE__ */ ui(E));
}
function D(t) {
	if (T) {
		if (/* @__PURE__ */ ui(E) !== null) throw _e(), e;
		E = t;
	}
}
function we(e = 1) {
	if (T) {
		for (var t = e, n = E; t--;) n = /* @__PURE__ */ ui(n);
		E = n;
	}
}
function Te(e = !0) {
	for (var t = 0, n = E;;) {
		if (vi(n) === 8) {
			var r = Ti(n) ?? "";
			if (r === "]") {
				if (t === 0) return n;
				--t;
			} else (r === "[" || r === "[!" || r.startsWith("[?") || r[0] === "[" && !isNaN(Number(r.slice(1)))) && (t += 1);
		}
		var i = /* @__PURE__ */ ui(n);
		e && wi(n), n = i;
	}
}
function Ee(t) {
	if (!t || vi(t) !== 8) throw _e(), e;
	return Ti(t) ?? "";
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/reactivity/equality.js
function et(e) {
	return e === this.v;
}
function tt(e, t) {
	return e == e ? e !== t || typeof e == "object" && !!e || typeof e == "function" : t == t;
}
function nt(e) {
	return !tt(e, this.v);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/shared/errors.js
function rt(e) {
	throw Error("https://svelte.dev/e/lifecycle_outside_component");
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
	if (st.length === 0 && !bn) {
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
var dt = ~(y | b);
function ft(e, t) {
	e.f = e.f & dt | t;
}
function pt(e) {
	e.f & 512 || e.edges === null ? ft(e, 0) : ft(e, b);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/shared/context.js
function mt(e) {
	let t = e.p;
	for (; t !== null && t.c === null;) t = t.p;
	return t?.c ?? null;
}
function ht(e, t) {
	return e === null && rt({ name: t }), e.c ??= new Map(mt(e) || void 0);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/context.js
var gt = null;
function _t(e) {
	gt = e;
}
function vt(e) {
	return ht(gt, "getContext").get(e);
}
function yt(e, t) {
	return ht(gt, "setContext").set(e, t), t;
}
function bt(e) {
	return ht(gt, "hasContext").has(e);
}
function O(e, t = !1, n) {
	gt = {
		p: gt,
		i: !1,
		c: null,
		e: null,
		s: e,
		x: null,
		r: B,
		l: null
	};
}
function k(e) {
	var t = gt, n = t.e;
	if (n !== null) {
		t.e = null;
		for (var r of n) _a(r);
	}
	return e !== void 0 && (t.x = e), t.i = !0, gt = t.p, xt(e);
}
function xt(e = {}) {
	return s(e, le, { value: !0 }), e;
}
function St() {
	return !0;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/custom-renderer/state.js
var Ct = null;
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/reactivity/async.js
function wt(e, t, n, r) {
	r(t.map(St() ? Et : en));
}
function Tt(e) {
	for (; e.merged !== null;) e = e.merged;
	return e;
}
/*#__NO_SIDE_EFFECTS__*/
function Et(e) {
	var n = 2 | y;
	return B !== null && (B.f |= te), {
		ctx: gt,
		deps: null,
		dv: null,
		edges: null,
		effects: null,
		equals: et,
		f: n,
		fn: e,
		reactions: null,
		mv: 0,
		rv: 0,
		v: t,
		wv: 0,
		parent: B,
		ac: null
	};
}
/*#__NO_SIDE_EFFECTS__*/
function A(e) {
	let t = /* @__PURE__ */ Et(e);
	return as(t), t;
}
/*#__NO_SIDE_EFFECTS__*/
function en(e) {
	let t = /* @__PURE__ */ Et(e);
	return t.equals = nt, t;
}
function tn(e) {
	var t = e.effects;
	if (t !== null) {
		e.effects = null;
		for (var n = 0; n < t.length; n += 1) io(t[n]);
	}
}
function nn(e) {
	var n = B, r = e.parent;
	if (!Co && r !== null && e.v !== t && r.f & 24576) return console.warn("https://svelte.dev/e/derived_inert"), pt(e), e.v;
	rs(r);
	try {
		return tn(e), oc(e);
	} finally {
		rs(n);
	}
}
function rn(e) {
	if (rc(e)) {
		var t = vn?.records, n = t?.get(e), r = n === void 0 ? null : tc(e);
		if (n !== void 0 && Ts(n.deps, n.dv, r)) {
			if (nc(r)) return;
			t.delete(e), fc(e, n);
		} else nn(e);
	}
}
function an(e) {
	return e;
}
function on(e) {
	if (e.effects !== null) for (let t of e.effects) t.teardown && t.fn !== null && vc(t);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/reactivity/batch.js
var sn = null, cn = null, ln = null, un = null, dn = null;
function fn(e) {
	dn = e;
}
function pn(e) {
	var t = dn = {
		reverted_values: new Map(dn?.reverted_values),
		derived_cache: null,
		parent: dn
	};
	for (let [n, r] of e ?? []) t.reverted_values.set(n, r);
	return t;
}
function mn(e, t) {
	for (var n = dn; n !== null; n = n.parent) {
		var r = n.reverted_values;
		if (t !== void 0) {
			var i = r.get(e);
			if (i === void 0 || i.v === gn(e)) continue;
			r.set(t, {
				v: t.v,
				wv: Cs(),
				e: !1,
				assigned: !1
			});
		}
		r.delete(e), n.derived_cache?.clear();
	}
}
var hn = null;
function gn(e) {
	return (hn?.get(e) ?? e).v;
}
var _n = null, vn = null, yn = null, bn = !1, xn = null, Sn = null, Cn = 0, wn = 0;
function Tn() {
	return ++wn;
}
var En = 1, er = null, tr = 0, nr = [], rr = [], ir = class e {
	id = En++;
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
		cn === null ? sn = cn = this : (cn.next = this, this.prev = cn), cn = this;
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
			!(n & 24576) && !this.#u(t) && (!(n & 131168) && t.fn !== null && this.schedule(t, b), this.revalidate_branch(t));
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
		if (ln = un = this, this.#n !== null && this.#r.length > 0) {
			for (let e of this.#r) {
				var t = this.#n.get(e) ?? 0;
				t <= 1 ? this.#n.delete(e) : this.#n.set(e, t - 1);
			}
			this.#r.length = 0;
		}
		if (dn?.derived_cache?.clear(), this.started = !0, er = this.id, this.#a !== null) {
			for (let [e, t] of this.#a) this.#x(e, t);
			this.#a.clear();
		}
		this.activate();
		var n = xn = [], r = [], i = Sn = [];
		for (tr + 1; this.#o.length > 0;) {
			Cn++ > 1e3 && (this.#C(), sr());
			var a = ++tr, o = this.#d(a);
			nr.push(o), rr.push(a);
			try {
				for (let e = 0; e < o.length; e++) {
					var s = o[e];
					s.f & 16384 || this.#m(s, n, r, a);
				}
			} catch (e) {
				let t = this.#l();
				if (t) this.#y(r), this.#y(n), this.#y(this.#o), this.#y(i);
				else {
					for (let e of this.#o) ft(e, 0);
					for (let e of i) ft(e, 0);
				}
				this.#o = [];
				for (let e of o) br(e, 0);
				throw t || this.discard(), e;
			} finally {
				nr.pop(), rr.pop();
			}
			if (this.#o.length > 0) {
				for (let e of r) this.#o.push(e);
				for (let e of n) this.#o.push(e);
				r.length = 0, n.length = 0;
			}
		}
		if (ln = null, i.length > 0) {
			var c = e.ensure();
			for (let e of i) e.f & 6144 && c.schedule(e, b);
		}
		if (Sn = xn = null, this.merge_requests !== null && this.merge_requests.size > 0) {
			let e = Array.from(this.merge_requests, Tt).filter((e) => e !== this && e.linked && !e.is_fork).sort((e, t) => e.id - t.id);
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
		var p = cr, m = lr;
		try {
			cr = !0, pr(n, pr(r));
		} finally {
			cr = p, lr = m;
		}
		this.#i?.resolve();
		var h = ln;
		if (this.#n?.size || this.#o.length !== 0 && h === null || this.#C(), h !== null && dn !== null) for (let [e, t] of dn.reverted_values) h.previous.get(e)?.wv !== t.wv && dn.reverted_values.delete(e);
		return h;
	}
	#m(e, t, n, r) {
		e.wv = r - 1;
		for (var i = e.first; i !== null;) {
			var a = i.f, o = !!(a & 96);
			if (!(o && i.wv < r || a & 139264 || this.#u(i)) && i.fn !== null) {
				o ? a & 64 && (i.wv = r - 1) : a & 4 ? t.push(i) : a & 1048576 ? n.push(i) : rc(i) && vc(i);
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
			var n = e[t], r = n.f & (y | b);
			r !== 0 && (this.#v(n, n.dv === null ? b : r), ft(n, 0));
		}
	}
	capture(e, n, r, i = !1, a = null) {
		var o = this.previous.get(e), s = mr(this, e);
		o === void 0 && ((o = s?.previous.get(e)) !== void 0 || e.v === t && e.f & 4194306 || (o = {
			v: e.v,
			wv: e.wv,
			e: (e.f & oe) !== 0,
			assigned: (e.f & se) !== 0
		}), o !== void 0 && this.previous.set(e, o)), Co ? mn(e) : o !== void 0 && (dn?.reverted_values.set(e, o), dn?.derived_cache?.clear());
		var c = {
			v: n,
			wv: r ? e.wv : Cs(),
			e: i,
			assigned: !!(e.f & 2),
			async: (e.f & ae) !== 0
		};
		this.current.set(e, c), cr && (lr ??= /* @__PURE__ */ new Set()).add(e), hn?.set(e, c), r && xs(), _n?.delete(e), !this.is_fork && s !== null && s.previous.set(e, c), !this.is_fork && !r && s === null && hr(e, c), r || (wn++, this.mark(e, y, a));
	}
	deactivate() {
		ln = un = vn = null;
	}
	flush() {
		var e = pn(this.previous);
		try {
			this.#f();
		} finally {
			Cn = 0, Sn = xn = yn = null, dn = e.parent, this.deactivate();
		}
	}
	discard() {
		this.#b(this.#t), this.#C(), this.#i?.resolve();
	}
	commit_writes() {}
	increment(e) {}
	decrement(e) {}
	oncommit(e) {
		(this.#e ??= /* @__PURE__ */ new Map()).set(e, dr?.size ? dr : null);
	}
	ondiscard(e) {
		(this.#t ??= /* @__PURE__ */ new Map()).set(e, dr?.size ? dr : null);
	}
	#b(e) {
		e !== null && e.size !== 0 && (H(() => {
			for (let [n, r] of e) if (r === null) n(this);
			else {
				var t = pn();
				for (let [e, n] of r) t.reverted_values.has(e) && t.reverted_values.set(e, n);
				try {
					n(this);
				} finally {
					dn = t.parent;
				}
			}
		}), e.clear());
	}
	settled() {
		return (this.#i ??= _()).promise;
	}
	static ensure() {
		if (ln === null) {
			let t = ln = new e();
			un === null && !bn && lt(() => {
				t.started || t.flush();
			});
		}
		return ln;
	}
	activate() {
		ln = this, vn = this, er !== this.id && (er = null);
	}
	with_view(e) {
		return vn === this ? e() : yr(() => (this.activate(), e()));
	}
	get_record(e) {
		return this.records?.get(e);
	}
	mark(e, t, n = null) {
		var r = e.reactions;
		if (r !== null) for (var i = St(), a = r.length, o = 0; o < a; o++) {
			var s = r[o], c = s.f;
			if (i || s !== B) {
				var l = (c & y) === 0;
				if (ya && c & 131072) {
					if (!this.is_fork) {
						l && ft(s, t);
						var u = s;
						gr.size === 0 && lt(_r), gr.set(u, this);
					}
				} else if (c & 2) {
					l && ft(s, t);
					var d = s;
					_n?.delete(d), d.mv !== wn && (d.mv = wn, this.mark(d, b, n));
				} else if (l) {
					var f = s;
					c & 16 && ur !== null && (ft(f, t), ur.add(f)), n === null ? this.schedule(f, t) : (ft(f, t), n.push(f));
				}
			}
		}
	}
	schedule(e, t) {
		yn = e, un === this || !this.started && !this.is_fork && e === z || !this.started && !this.is_fork && this.prev === null && this.next === null && vn === null ? this.#x(e, t) : (e.f & 2097152 || (t = b), this.#v(e, t));
	}
	#x(e, t) {
		e.f & 2048 || ft(e, t), this.#o.push(e);
	}
	#S(e = !1) {
		var t = this.records;
		if (t !== null) {
			this.records = null;
			for (let [n, r] of t) n.f & 16386 || (e && fc(n, r), mc(n));
		}
	}
	#C() {
		if (this.linked) {
			var e = this.prev, t = this.next;
			e === null ? sn = t : e.next = t, t === null ? cn = e : t.prev = e, this.linked = !1, this.#S();
		}
	}
};
function ar(e) {
	return or(e);
}
function or(e) {
	var t = bn, n = vn === ln ? null : vn;
	bn = !0;
	try {
		var r;
		for (e && (or(), r = e());;) {
			if (ut(), ln === null) return r;
			ln.flush();
		}
	} finally {
		bn = t, vn = n;
	}
}
function sr() {
	try {
		it();
	} catch (e) {
		fa(e, yn);
	}
}
var cr = !1, lr = null, ur = null, dr = null;
function fr(e) {
	if ((e.f & 32772) != 4) return !1;
	for (var t = e.b; t !== null; t = t.parent) if (t.is_pending) return t.defer_effect(e), !0;
	return !1;
}
function pr(e, t = null) {
	var n = e.length;
	if (n === 0) return t;
	for (var r = 0; r < n;) {
		var i = e[r++];
		if (!(i.f & 24576) && !ln?.is_skipped(i) && !fr(i) && rc(i)) {
			ur = /* @__PURE__ */ new Set();
			var a = ls;
			if (vc(i), i.edges === null && i.first === null && i.nodes === null && i.teardown === null && i.ac === null && oo(i), ur?.size > 0) {
				var o = dn;
				t !== null && pn(t);
				var s = dr;
				dr = new Map(t);
				try {
					for (let e of ur) {
						if (e.f & 24576 || ln?.is_skipped(e)) continue;
						let t = [e], n = e.parent;
						for (; n !== null;) ur.has(n) && (ur.delete(n), t.push(n)), n = n.parent;
						for (let e = t.length - 1; e >= 0; e--) {
							let n = t[e];
							n.f & 24576 || ln?.is_skipped(n) || vc(n);
						}
					}
				} finally {
					dr = s, ur?.clear(), dn = o;
				}
			}
			if (ls !== a && ln !== null && lr !== null) for (let e of lr) {
				var c = ln.current.get(e);
				c !== void 0 && c.wv > a && (t ??= /* @__PURE__ */ new Map()).set(e, c);
			}
		}
		lr?.clear();
	}
	return ur = null, t;
}
function mr(e, t) {
	for (var n = e.next; n !== null && (n.is_fork || !n.current.has(t));) n = n.next;
	return n;
}
function hr(e, t) {
	xs(), e.v = t.v, e.wv = t.wv, e.f = t.e ? e.f | oe : e.f & ~oe, e.f & 2 && (e.f |= se, pt(e));
}
var gr = /* @__PURE__ */ new Map();
function _r() {
	ar(() => {
		let e = gr;
		gr = /* @__PURE__ */ new Map();
		for (let [t, n] of e) {
			let e = vr.get(t);
			t.f & 16384 || !(t.f & 10240) && (t.f & 4096 || ft(t, b), rc(t) === !1) || Er(e);
		}
	});
}
var vr = /* @__PURE__ */ new WeakMap();
function yr(e) {
	var t = vn;
	vn = null;
	try {
		return e();
	} finally {
		vn = t;
	}
}
function br(e, t) {
	if (!(t !== 0 && e.f & 32 && e.wv < t)) {
		ft(e, 0);
		for (var n = e.first; n !== null;) br(n, t), n = n.next;
	}
}
function xr(e, t) {
	return {
		f: 0,
		v: e,
		reactions: null,
		equals: et,
		rv: 0,
		wv: 0
	};
}
/*#__NO_SIDE_EFFECTS__*/
function j(e, t) {
	let n = xr(e, t);
	return as(n), n;
}
/*#__NO_SIDE_EFFECTS__*/
function Sr(e, t = !1, n = !0) {
	let r = xr(e);
	return t || (r.equals = nt), r;
}
function Cr(e) {
	if (z !== null) {
		var t = z.f;
		(t & 131072 || !ts && t & 4194322) && St() && (is === null || !is.has(e)) && function(e) {
			throw Error("https://svelte.dev/e/state_unsafe_mutation");
		}();
	}
}
function M(e, t) {
	return Cr(e), wr(e, t);
}
function wr(e, t) {
	return Tr(e, t, Sn);
}
function Tr(e, t, n = null) {
	var r = e.equals(t) && !(e.f & 8388608), i = hn?.get(e);
	if (!r || i !== void 0 && (i.e || !e.equals.call(i, t))) {
		var a = ir.ensure();
		(e.f & 67110914) == 2050 && nn(e), a.capture(e, t, r, !1, n), St() && B !== null && !(B.f & 6240) && function(e) {
			es !== null && (cs ??= []).push(e);
		}(e);
	} else Co && mn(e);
	return t;
}
function Er(e) {
	Cr(e), ei(e);
}
function ei(e) {
	wr(e, e.v + 1);
}
function ti(e) {
	return ((Co && e.wv <= wo ? dn?.reverted_values.get(e) : void 0) ?? hn?.get(e) ?? e).v;
}
function N(e) {
	if (typeof e != "object" || !e || ce in e || le in e) return e;
	let n = f(e);
	if (n !== u && n !== d) return e;
	var i = /* @__PURE__ */ new Map(), a = r(e), o = /* @__PURE__ */ j(0), s = null, l = hs, h = (e) => {
		if (hs === l) return e();
		var t = z, n = hs;
		ns(null), gs(l);
		var r = e();
		return ns(t), gs(n), r;
	}, g = e;
	a && i.set("length", /* @__PURE__ */ j(e.length, s));
	var _ = (e, n) => h(() => {
		var e = n?.writable ? n.value : t, r = /* @__PURE__ */ j(e, s);
		try {
			r.v = N(e);
		} catch {}
		return r;
	});
	return new Proxy(g, {
		defineProperty(e, t, n) {
			"value" in n && n.configurable !== !1 && n.enumerable !== !1 && n.writable !== !1 || function(e) {
				throw Error("https://svelte.dev/e/state_descriptors_fixed");
			}(), Cr(o);
			var r = i.get(t);
			return r === void 0 ? h(() => {
				var e = /* @__PURE__ */ j(n.value, s);
				return i.set(t, e), e;
			}) : wr(r, N(n.value)), !0;
		},
		deleteProperty(e, n) {
			Cr(o);
			var r = i.get(n);
			if (r === void 0) {
				var a = c(e, n);
				if (a === void 0) return !0;
				r = _(n, a), i.set(n, r);
			} else if (gn(r) === t) return Co && mn(r, o), !0;
			return wr(r, t), ei(o), !0;
		},
		get(r, a, o) {
			if (a === ce) return e;
			var l = i.get(a);
			if (l === void 0) {
				var u = a in r, d = u ? c(r, a) : void 0;
				(!u || d?.writable || !d && z !== null) && (l = h(() => /* @__PURE__ */ j(d ? N(r[a]) : t, s)), i.set(a, l));
			}
			if (l !== void 0) {
				var f = V(l);
				return f === t ? Reflect.get(n, a, o) : f;
			}
			return Reflect.get(r, a, o);
		},
		getOwnPropertyDescriptor(e, n) {
			this.has?.(e, n);
			var r = Reflect.getOwnPropertyDescriptor(e, n), a = i.get(n);
			if (a === void 0 && r === void 0 && z !== null && (a = _(n, r), i.set(n, a)), a !== void 0) {
				var o = V(a);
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
		has(e, r) {
			if (r === ce) return !0;
			var a = i.get(r), o = a === void 0 && Reflect.has(e, r);
			return a !== void 0 || (B !== null || z !== null) && (!o || c(e, r)?.writable) ? (a === void 0 && (a = h(() => /* @__PURE__ */ j(o ? N(e[r]) : t, s)), i.set(r, a)), V(a) !== t || r in n) : o;
		},
		set(e, r, s, l) {
			Cr(o);
			var d = i.get(r), f = c(e, r), m = d === void 0 ? f !== void 0 : gn(d) !== t;
			if (!m && f === void 0 && r in e && (!(c(n, r) ?? c(u, r))?.writable || !p(e))) return !0;
			if (a && r === "length") for (var g = s; g < gn(d); g += 1) {
				var v = i.get(g + "");
				v === void 0 && g in e && (v = _(g + "", c(e, g)), i.set(g + "", v)), v !== void 0 && wr(v, t);
			}
			if (d === void 0) (!m || f?.writable) && (d = _(r, f), wr(d, N(s)), i.set(r, d));
			else {
				var y = h(() => N(s));
				wr(d, y);
			}
			if (f?.set && f.set.call(l, s), !m) {
				if (a && typeof r == "string" && function(e) {
					var t = e >>> 0;
					return t !== 0xffffffff && String(t) === e;
				}(r)) {
					var b = i.get("length"), x = Number(r);
					x >= gn(b) && wr(b, x + 1);
				}
				ei(o);
			}
			return !0;
		},
		ownKeys(e) {
			V(o);
			var n = Reflect.ownKeys(e).filter((e) => {
				var n = i.get(e);
				return n === void 0 || ti(n) !== t;
			});
			for (var [r, a] of i) ti(a) !== t && !m.call(e, r) && n.push(r);
			return n;
		},
		setPrototypeOf() {
			(function(e) {
				throw Error("https://svelte.dev/e/state_prototype_fixed");
			})();
		}
	});
}
function ni(e) {
	try {
		if (typeof e == "object" && e && ce in e) return e[ce];
	} catch {}
	return e;
}
function ri(e, t) {
	return Object.is(ni(e), ni(t));
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/operations.js
var ii, ai = at, oi = at;
function si() {
	return document.createTextNode("");
}
function ci() {
	return document.createTextNode("");
}
/*@__NO_SIDE_EFFECTS__*/
function li(e) {
	return ai.call(e);
}
/*@__NO_SIDE_EFFECTS__*/
function ui(e) {
	return oi.call(e);
}
function P(e, t) {
	if (!T) return /* @__PURE__ */ li(e);
	var n = /* @__PURE__ */ li(E);
	if (n === null) n = Si(E, si());
	else if (t && vi(n) !== 3) {
		var r = si();
		return Ci(n, r), Se(r), r;
	}
	return t && _i(n), Se(n), n;
}
function F(e, t = !1) {
	if (!T) {
		var n = /* @__PURE__ */ li(e);
		return n instanceof Comment && Ti(n) === "" ? /* @__PURE__ */ ui(n) : n;
	}
	if (t) {
		if (vi(E) !== 3) {
			var r = si();
			return E && Ci(E, r), Se(r), r;
		}
		_i(E);
	}
	return E;
}
function di(e, t = !1) {
	if (!T) return /* @__PURE__ */ li(e);
	var n = P(e, t);
	return D(e), n;
}
function I(e, t = 1, n = !1) {
	let r = T ? E : e;
	for (var i; t--;) i = r, r = /* @__PURE__ */ ui(r);
	if (!T) return r;
	if (n) {
		if (vi(r) !== 3) {
			var a = si();
			return r === null ? i && function(e, t) {
				e.after(t);
			}(i, a) : Ci(r, a), Se(a), a;
		}
		_i(r);
	}
	return Se(r), r;
}
function fi() {
	return dr !== null && (B.f & C) !== 0;
}
function pi(e, t, n) {
	return t == null || t === "http://www.w3.org/1999/xhtml" ? n ? document.createElement(e, { is: n }) : document.createElement(e) : n ? document.createElementNS(t, e, { is: n }) : document.createElementNS(t, e);
}
function mi() {
	return document.createDocumentFragment();
}
function hi(e = "") {
	return document.createComment(e);
}
function gi(e, t, n = "") {
	if (t.startsWith("xlink:")) e.setAttributeNS("http://www.w3.org/1999/xlink", t, n);
	else return e.setAttribute(t, n);
}
function _i(e) {
	if (e.nodeValue.length < 65536) return;
	let t = e.nextSibling;
	for (; t !== null && vi(t) === 3;) t.remove(), e.nodeValue += t.nodeValue, t = e.nextSibling;
}
function vi(e) {
	if (e != null) return e.nodeType;
}
function yi(e) {
	return e.nodeName;
}
function bi(e) {
	return e.lastChild;
}
function xi(e) {
	return e.parentNode;
}
function Si(e, t) {
	return e.appendChild(t);
}
function Ci(e, t) {
	e.before(t);
}
function wi(e) {
	e.remove();
}
function Ti(e) {
	return e.nodeValue;
}
function Ei(e, t) {
	t == null && typeof e.value == "number" ? e.removeAttribute("value") : e.value = t ?? "";
}
function ea(e, t) {
	e.checked = t;
}
function ta(e, t) {
	let n = e.value;
	e.defaultValue = t, e.value = n;
}
function na(e, t) {
	let n = e.checked;
	e.defaultChecked = t, e.checked = n;
}
function ra(e, t) {
	return e.getAttribute(t);
}
function ia(e, t) {
	e.removeAttribute(t);
}
function aa(e, t) {
	return e.hasAttribute(t);
}
function oa(e, t) {
	return document.importNode(e, t);
}
function sa(e, t, n, r) {
	e.removeEventListener(t, n, r);
}
function ca(e, t, n, r) {
	e.style.setProperty(t, n, r);
}
function la(e, t) {
	e.style.removeProperty(t);
}
function ua(e, t, n) {
	e.classList.toggle(t, n);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/error-handling.js
function da(e) {
	var t = B;
	if (t === null) return e;
	if (!(t.f & 32768) && !(t.f & 4)) throw e;
	fa(e, t);
}
function fa(t, n) {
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
function pa(e) {
	B === null && (z === null && function(e) {
		throw Error("https://svelte.dev/e/effect_orphan");
	}({ rune: e }), function(e) {
		throw Error("https://svelte.dev/e/effect_in_unowned_derived");
	}()), Co && function(e) {
		throw Error("https://svelte.dev/e/effect_in_teardown");
	}({ rune: e });
}
function ma(e, t) {
	var n = B;
	n !== null && n.f & 8192 && (e |= x);
	var r = {
		ctx: gt,
		deps: null,
		dv: null,
		edges: null,
		nodes: null,
		f: e | y | 512,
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
		r: Ct
	}, i = r;
	if (e & 4) xn === null ? ir.ensure().schedule(r, y) : xn.push(r);
	else if (t !== null) {
		try {
			vc(r);
		} catch (e) {
			throw io(r), e;
		}
		i.edges === null && i.teardown === null && i.nodes === null && i.first === i.last && !(i.f & 524288) && (i = i.first, e & 16 && e & 65536 && i !== null && (i.f |= ee));
	}
	if (i !== null && (i.parent = n, n !== null && function(e, t) {
		var n = t.last;
		n === null ? t.last = t.first = e : (n.next = e, e.prev = n, t.last = e);
	}(i, n), z !== null && z.f & 2 && !(e & 64))) {
		var a = z;
		(a.effects ??= []).push(i);
	}
	return r;
}
function ha() {
	return z !== null && !ts;
}
function ga(e) {
	let t = ma(0, null);
	return ft(t, 0), t.teardown = e, t;
}
function L(e) {
	pa("$effect");
	var t = B.f;
	if (!z && t & 32 && gt !== null && !gt.i) {
		var n = gt;
		(n.e ??= []).push(e);
	} else return _a(e);
}
function _a(e) {
	return ma(4, e);
}
function va(e) {
	return pa("$effect.pre"), ma(0, e);
}
var ya = !1;
function ba(e) {
	ir.ensure();
	let t = ma(64 | te, e);
	return () => {
		io(t);
	};
}
function xa(e) {
	ir.ensure();
	let t = ma(64 | te, e);
	return (e = {}) => new Promise((n) => {
		e.outro ? so(t, () => {
			io(t), n(void 0);
		}) : (io(t), n(void 0));
	});
}
function Sa(e) {
	return ma(4, e);
}
function Ca(e, t = 0) {
	return ma(t, e);
}
function R(e, t = [], n = [], r = []) {
	wt(r, t, n, (t) => {
		ma(0, () => {
			e(...t.map(V));
		});
	});
}
function wa(e, t = 0) {
	return ma(16 | t, e);
}
function Ta(e, t = 0) {
	return ma(v | t, e);
}
function Ea(e) {
	return ma(32 | te, e);
}
function eo(e) {
	var t = e.teardown;
	if (t !== null) {
		e.teardown = null;
		let n = Co, r = wo, i = dn, a = z;
		To(!0), ns(null);
		try {
			t.call(null);
		} catch (t) {
			fa(t, e.parent);
		} finally {
			To(n, r), fn(i), ns(a);
		}
	}
}
function to(e, t = !1, n = null) {
	var r = n === null ? e.first : n.next;
	for (n === null && (e.first = e.last = null); r !== null;) {
		var i = r.next;
		r.f & 64 ? (n !== null && oo(r), ro(r)) : io(r, t), r = i;
	}
}
function no(e) {
	for (var t = e.first; t !== null;) {
		var n = t.next;
		t.f & 64 ? (oo(t), ro(t)) : t.f & 32 || io(t), t = n;
	}
}
function ro(e) {
	e.parent = e.prev = e.next = null, function(e) {
		for (let t = rr.length - 1; t >= 0; t--) e.wv >= rr[t] && nr[t].push(e);
	}(e);
}
function io(e, t = !0) {
	var n = !1;
	try {
		t && e.nodes !== null && e.nodes.end !== null && (ao(e.nodes.start, e.nodes.end), n = !0), e.f |= w, to(e, t && !n), _c(e);
		var r = e.nodes && e.nodes.t;
		if (r !== null) for (let e of r) e.stop();
		eo(e);
	} finally {}
	e.f ^= w, e.f |= S;
	var i = e.parent;
	i !== null && i.first !== null && oo(e), e.next = e.prev = e.teardown = e.ctx = e.deps = e.dv = e.edges = e.fn = e.nodes = e.ac = e.b = e.r = null;
}
function ao(e, t) {
	for (; e !== null;) {
		var n = e === t ? null : /* @__PURE__ */ ui(e);
		wi(e), e = n;
	}
}
function oo(e) {
	var t = e.parent, n = e.prev, r = e.next;
	n !== null && (n.next = r), r !== null && (r.prev = n), t !== null && (t.first === e && (t.first = r), t.last === e && (t.last = n)), e.prev = e.next = null;
}
function so(e, t, n = !0) {
	var r = [];
	e.f |= 256, co(e, r, !0);
	var i = () => {
		n && io(e), t && t();
	}, a = r.length;
	if (a > 0) {
		var o = dn, s = () => {
			if (!--a) {
				var e = dn;
				try {
					o && (o.derived_cache?.clear(), fn(o)), i();
				} finally {
					o && fn(e);
				}
			}
		};
		for (var c of r) c.out(s);
	} else i();
}
function co(e, t, n) {
	if (!(e.f & 8192)) {
		e.f ^= x;
		var r = e.nodes && e.nodes.t;
		if (r !== null) for (let e of r) (e.is_global || n) && t.push(e);
		for (var i = e.first; i !== null;) {
			var a = i.next;
			if (!(i.f & 268435520)) {
				var o = !!(i.f & 65536) || !!(i.f & 32) && !!(e.f & 16);
				co(i, t, o ? n : !1);
			}
			i = a;
		}
	}
}
function lo(e) {
	if (e.f & 8448) {
		var t = (e.f & ne) === 0;
		t && (e.f &= -257), uo(e, !0, t);
	}
}
function uo(e, t, n) {
	e.f &= ~x, e.f & 6144 && ir.ensure().schedule(e, b);
	for (var r = e.first; r !== null;) {
		var i = r.next, a = !!(r.f & 65536) || !!(r.f & 32);
		r.f & 268435776 || uo(r, a ? t : !1, n), r = i;
	}
	var o = e.nodes && e.nodes.t;
	if (n && o !== null) for (let e of o) (e.is_global || t) && e.in();
}
function fo(e, t) {
	if (e.nodes) try {
		for (var n = e.nodes.start, r = e.nodes.end; n !== null;) {
			var i = n === r ? null : /* @__PURE__ */ ui(n);
			Si(t, n), n = i;
		}
	} finally {}
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/legacy.js
var po = null, mo = /* @__PURE__ */ new Set(), ho = /* @__PURE__ */ new Set(), go = null;
function _o(e) {
	for (var t = 0; t < e.length; t++) mo.add(e[t]);
	for (var n of ho) n(e);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/elements/misc.js
function vo(e, t) {
	if (t) {
		let t = document.body;
		e.autofocus = !0, lt(() => {
			document.activeElement === t && e.focus();
		});
	}
}
var yo = /* @__PURE__ */ new WeakSet();
function bo(e) {
	if (!(e.target instanceof HTMLFormElement) || yo.has(e)) return;
	let t = e.target;
	yo.add(e), Promise.resolve().then(function n() {
		if (e.eventPhase !== Event.NONE) setTimeout(n);
		else if (yo.delete(e), !e.defaultPrevented) {
			var r = Reflect.get(HTMLFormElement.prototype, "elements", t);
			for (let e of r) e[he]?.();
		}
	});
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/elements/bindings/shared.js
function xo(e) {
	var t = z, n = B;
	ns(null), rs(null);
	try {
		return e();
	} finally {
		ns(t), rs(n);
	}
}
function So(e, t) {
	return typeof t == "object" && t ? e.some((e) => e === t || ni(e) === t) : e.includes(t);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/runtime.js
var Co = !1, wo = 0;
function To(e, t = ls) {
	Co = e, wo = t;
}
var Eo = {
	v: void 0,
	wv: 0,
	e: !1,
	assigned: !1
}, z = null, es = null, ts = !1;
function ns(e) {
	z = e;
}
var B = null;
function rs(e) {
	B = e;
}
var is = null;
function as(e) {
	z !== null && (z.f & 2097152 || z.f & 2) && (is ??= /* @__PURE__ */ new Set()).add(e);
}
var os = null, ss = null, cs = null, ls = 1, us = [], ds = 1, fs = 1;
function ps() {
	return fs - ds - (os === null ? 0 : os.length);
}
var ms = 0, hs = 0;
function gs(e) {
	hs = e;
}
var _s = 0, vs = null, ys = 0, bs = 0;
function xs() {
	(_s !== 0 || hn !== null) && (vs?.clear(), bs++, ys = Tn());
}
function Ss() {
	_s = 0, vs = null;
}
function Cs(e = !1) {
	return e || xs(), ++ls;
}
function ws(e) {
	return hn === null ? (e.f & 2 && rn(e), e.wv) : e.f & 2 ? an(e).wv : (hn.get(e) ?? e).wv;
}
function Ts(e, t, n = null) {
	if (e !== null) {
		_s !== 0 && hn !== null && (_s += t.length) > 1e5 && (vs ??= /* @__PURE__ */ new Map());
		for (var r = 0; r < t.length; r++) {
			var i = ws(e[r]);
			if (nc(n)) return !0;
			if (i !== t[r]) return !1;
		}
	}
	return !0;
}
function Es(e, t, n = null, r = null) {
	if (e !== null) for (var i = 0; i < e.length; i++) {
		if (nc(n)) return !1;
		var a = e[i];
		if (a.f & 2) {
			var o = a;
			if (hn === null ? rn(a) : o = an(a), nc(n)) return !1;
			if (o.wv > t) {
				if (o === a ? a.f & 67108864 : !("dv" in o)) return !0;
				if (r === null) r = /* @__PURE__ */ new Set();
				else if (r.has(o)) continue;
				if (Es(o.deps, t, n, r)) return !0;
				r.add(o);
			}
		} else if (ws(a) > t) return !0;
	}
	return !1;
}
function ec(e) {
	return !!(e.f & 4194320) && vn?.get_record(e) || e;
}
function tc(e) {
	var t = e.f & 2 ? e.parent : e;
	return nc(t) ? null : t;
}
function nc(e) {
	return e !== null && !!(e.f & 16384);
}
function rc(e) {
	var t = e.f;
	if (!(t & 6144)) return !1;
	if ((t & 67110912) == 2048) return !0;
	var n = tc(e);
	if (t & 67108864) {
		if (Es(e.deps, e.wv, n)) return !0;
	} else {
		var r = ec(e), i = r.deps, a = r.dv;
		if (a === null) return !0;
		if (_s !== 0 && (t & 514) == 2 && hn === null) {
			var o = e, s = ys;
			if (o.mv === s) return !1;
			if (!Ts(i, a, n)) return !0;
			s === ys && !nc(n) && (o.mv = s);
		} else if (!Ts(i, a, n)) return !0;
	}
	return nc(n) || t & 512 && ft(e, 0), !1;
}
function ic(e, t, n, r = y) {
	var i = e.reactions;
	if (i !== null && !(is !== null && is.has(e))) for (var a = 0; a < i.length; a++) {
		var o = i[a];
		if (o.f & 2) {
			var s = o;
			if (s.mv === n) continue;
			s.mv = n, ic(s, t, n, b);
		} else t === o && ir.ensure().schedule(t, r);
	}
}
var ac = null;
function oc(e) {
	var t = os, n = ds, r = ss, i = cs, a = z, o = es, s = is, c = gt, l = ts, u = hs, d = e.f, f = e.deps;
	ds = fs, cs = ss = os = null, z = d & 96 ? null : e, is = null, es = e, _t(e.ctx), ts = !1, hs = ++ms;
	var p = ac;
	ac = null;
	try {
		e.f |= ie;
		var m = (0, e.fn)();
		if (e.f |= C, cc(e, d, m, !1), cs !== null && St() && !ts && fs > ds && !(e.f & 6146)) for (var h = Tn(), g = 0; g < cs.length; g++) ic(cs[g], e, h);
		return cs !== null && a !== null && a === o && a !== e && (i === null ? i = cs : i.push(...cs)), m;
	} catch (t) {
		var _ = t;
		try {
			_ = da(t);
		} finally {
			cc(e, d, _, _ === t);
		}
		return _;
	} finally {
		ac?.signal, os !== null && sc(os, os.length), f !== null && sc(f, ps()), e.f ^= ie, fs = ds, ds = n, os = t, ss = r, cs = i, z = a, es = o, is = s, _t(c), ts = l, hs = u, ac = p;
	}
}
function sc(e, t) {
	if (ds === 1) for (let n = 0; n < t; n++) e[n].rv = 0;
	else for (let n = t - 1; n >= 0; n--) e[n].rv = us.pop();
}
function cc(e, t, n, r) {
	var i = e.deps, a = fs - ds, o = e.dv;
	if (!(e.f & 16384)) {
		if (t & 2 && Co) xc(i, a, t, n, r);
		else if (t & 2 && hn === null && sn !== null && sn.next !== null && dc(e, t), os === null && hn === null && o !== null && a === i?.length && e.edges === i && !(t & 4194320)) {
			for (var s = 0; s < a; s++) o[s] = i[s].wv;
			o.length !== a && (o.length = a), t & 2 && lc(e, n, r);
		} else uc(e, t, a, n, r);
	}
}
function lc(e, t, n) {
	var r = e.f & ~se;
	(n || r & 8388608 || !e.equals(t)) && (e.v = t, e.wv = Cs(!0), r = n ? r | oe : r & ~oe), e.f = r, pt(e);
}
function uc(e, t, n, r, i) {
	var o = !(t & 4194304) && (t & 32784) != 32784 ? !1 : vn !== null && vn === ln, s = e.deps, c = s, l = ps();
	(os !== null || l !== s?.length) && (c = l === 0 ? os : s.slice(0, l).concat(os ?? []));
	var u = (!o && hn === null ? e.dv : ss) ?? [];
	if (hn === null) for (var d = 0; d < n; d++) u[d] = c[d].wv;
	else for (d = 0; d < n; d++) {
		var f = c[d];
		f.f & 2 ? u[d] ??= -1 : u[d] = (hn.get(f) ?? f).wv;
	}
	if (hn !== null && t & 2) {
		var p = e, m = hn.get(p);
		for (o = m !== void 0 && m.wv !== p.wv, d = 0; !o && d < n; d++) f = c[d], o = u[d] !== f.wv || !!(f.f & 6144);
		o || dc(p, t);
	}
	u.length !== n && (u.length = n);
	var h = o || pc(e), g = ha() && !!(e.f & 512), _ = e.edges;
	if (o && _ !== null) {
		if (os !== null) {
			e.edges = _ = _.slice();
			for (f of os) a.call(_, f) || (_.push(f), g && (f.reactions ??= []).push(e));
		}
	} else if (!h && _ === s) {
		if (_ !== null) for (d = l; d < _.length; d++) gc(e, _[d]);
		if (g && os !== null) for (f of os) (f.reactions ??= []).push(e);
		e.edges = c;
	} else {
		var v = new Set(c);
		if (h) for (var y = sn; y !== null; y = y.next) for (f of y.records?.get(e)?.deps ?? []) v.add(f);
		var b = h ? Array.from(v) : c;
		for (f of _ ?? []) v.delete(f) || gc(e, f);
		if (g) for (f of v) (f.reactions ??= []).push(e);
		e.edges = b;
	}
	if (o) {
		var x = vn;
		(x.records ??= /* @__PURE__ */ new Map()).set(e, t & 2 ? {
			deps: c,
			dv: u,
			v: r,
			e: i,
			wv: function(e, t, n, r) {
				return e.wv;
			}(e, x, r, i),
			ac
		} : {
			deps: c,
			dv: u,
			ac
		});
	} else e.deps = c, e.dv = u, t & 2 && (lc(e, r, i), vn?.records?.delete(e));
}
function dc(e, t) {
	var n = e.dv;
	if (!(n === null || n.length === 0 || t & 67108864)) for (var r, i = sn; i !== null; i = i.next) i !== vn && !i.records?.has(e) && (r ??= {
		deps: e.deps,
		dv: n.slice(),
		v: e.v,
		wv: e.wv,
		e: (t & oe) !== 0
	}, (i.records ??= /* @__PURE__ */ new Map()).set(e, r));
}
function fc(e, t) {
	if (e.deps = t.deps, e.dv = e.f & 2 ? t.dv.slice() : t.dv, e.f & 2) {
		var n = e;
		n.v = t.v, n.wv = t.wv, n.f = (t.e ? n.f | oe : n.f & ~oe) & ~se, pt(n);
	}
	e.ac = t.ac ?? null, t.ac = null;
}
function pc(e) {
	for (var t = sn; t !== null; t = t.next) if (t.records?.has(e)) return !0;
	return !1;
}
function mc(e) {
	var t = e.edges, n = e.deps;
	if (!(t === n || pc(e))) {
		for (var r of t) n !== null && a.call(n, r) || gc(e, r);
		e.edges = n;
	}
}
function hc(e, t) {
	var n = e.reactions ??= [];
	a.call(n, t) || n.push(t);
}
function gc(e, n) {
	let r = n.reactions;
	if (r !== null) {
		var o = i.call(r, e);
		if (o !== -1) {
			var s = r.length - 1;
			s === 0 ? r = n.reactions = null : (r[o] = r[s], r.pop());
		}
	}
	if (r === null && n.f & 2 && (os === null || !a.call(os, n))) {
		var c = n;
		c.f & 512 && (c.f ^= 512, _n?.delete(c)), c.v !== t && pt(c), function(e) {
			if (e.effects !== null) for (let t of e.effects) (t.teardown || t.f & 0x8000000) && (t.teardown?.(), t.fn !== null && (t.teardown = g), _c(t), to(t));
		}(c), _c(c);
	}
}
function _c(e) {
	var t = e.edges;
	if (t !== null) for (var n = 0; n < t.length; n++) gc(e, t[n]);
}
function vc(e) {
	var t = e.f;
	if (!(t & 16384)) {
		ft(e, 0);
		var n = B;
		B = e;
		try {
			if (t & 16777232 ? no(e) : to(e), eo(e), e.f & 16384) return;
			var r = oc(e);
			e.teardown = typeof r == "function" ? r : null, t & 96 || (e.wv = ls);
		} finally {
			B = n;
		}
	}
}
async function yc() {
	await Promise.resolve(), ar();
}
function V(e) {
	var t = e.f, n = !!(t & 2), r = !1;
	po?.add(e);
	var i = null, o = !1;
	if (z !== null && !ts && !(B !== null && B.f & 16384) && (is === null || !is.has(e))) {
		r = n && !(e.f & 512) && !!(z.f & 512);
		var s = z.deps;
		if (z.f & 2097152) e.rv < ds && (ds !== 1 && us.push(e.rv), e.rv = fs++, os === null ? (s === null || s[e.rv - ds] !== e) && (os = [e]) : os.push(e)), o = !0;
		else {
			i = z;
			var c = z.edges;
			c !== null && a.call(c, e) || (z.edges = c === null ? [e] : [...c, e]), hc(e, z);
		}
	}
	if (Co) {
		var l = Sc(e);
		if (l !== void 0) {
			if (l.e) throw l.v;
			return l.v;
		}
	}
	var u;
	if (n) {
		var d = e, f = !(t & 32768) && d.edges === null;
		if (r && (d.f |= 512), !(t & 512) && !f) {
			var p = _s === 0;
			p && (_s = 1, ys = Tn());
			try {
				hn === null ? rn(d) : u = an(d);
			} finally {
				p && Ss(), r && (on(d), bc(d));
			}
		} else hn === null ? rn(d) : u = an(d);
		if (u !== void 0 && o) {
			var m = e.rv - ds, h = ss ??= Array(m + 1), g = h[m];
			g === void 0 ? h[m] = u.wv : g !== u.wv && (h[m] = -1);
		}
	} else hn !== null && (u = hn.get(e));
	if (i !== null && function(e, t, n) {
		var r = ec(e), i = r.deps;
		r.dv === null || i !== null && a.call(i, t) || (r.deps = i === null ? [t] : [...i, t], r.dv.push(n));
	}(i, e, u === void 0 ? e.wv : u.wv), u !== void 0 && u !== e) {
		if (u.e) throw u.v;
		return u.v;
	}
	if (e.f & 8388608) throw e.v;
	return e.v;
}
function bc(e) {
	if (e.f |= 512, e.edges !== null) for (let t of e.edges) hc(t, e), t.f & 2 && !(t.f & 512) && (on(t), bc(t));
}
function xc(e, t, n, r, i) {
	for (var a = 0, o = ps(), s = 0; s < t; s++) {
		var c = s < o ? e[s] : os[s - o];
		a = Math.max(a, Cc(c));
	}
	Eo = {
		v: r,
		wv: a,
		e: i,
		assigned: (n & se) !== 0
	};
}
function Sc(e) {
	var t = e.wv > wo ? void 0 : dn?.reverted_values.get(e);
	if (!(e.f & 2)) return t;
	var n = e, r = (dn ?? pn()).derived_cache ??= /* @__PURE__ */ new Map(), i = r.get(n);
	if (i !== void 0) return i;
	var a = t ?? hn?.get(n), o = a === void 0 ? (n.f & se) !== 0 : a.assigned, s = a === void 0 && !o ? n.dv : null, c = n.deps ?? [], l = o || s !== null, u = s?.length ?? c.length;
	a ??= {
		v: n.v,
		wv: n.wv,
		e: (n.f & oe) !== 0,
		assigned: (n.f & se) !== 0
	};
	for (var d = 0; l && d < u; d++) {
		var f = Cc(c[d]);
		l = s === null ? f <= a.wv : f === s[d];
	}
	return l ? i = a : (nn(n), i = Eo, a.wv < i.wv && !a.e && !i.e && n.equals.call(a, i.v) && (i.wv = a.wv)), r.set(n, i), i;
}
function Cc(e) {
	return (Sc(e) ?? hn?.get(e) ?? e).wv;
}
function H(e) {
	var t = ts;
	try {
		return ts = !0, e();
	} finally {
		ts = t;
	}
}
function wc(e) {
	if (!(typeof e != "object" || !e || e instanceof EventTarget)) {
		if (ce in e) Tc(e);
		else if (!Array.isArray(e)) for (let t in e) {
			let n = e[t];
			typeof n == "object" && n && ce in n && Tc(n);
		}
	}
}
function Tc(e, t = /* @__PURE__ */ new Set()) {
	if (typeof e == "object" && e && !(e instanceof EventTarget) && !t.has(e)) {
		t.add(e), e instanceof Date && e.getTime();
		for (let n in e) try {
			Tc(e[n], t);
		} catch {}
		let n = f(e);
		if (n !== Object.prototype && n !== Array.prototype && n !== Map.prototype && n !== Set.prototype && n !== Date.prototype) {
			let t = l(n);
			for (let n in t) {
				let r = t[n].get;
				if (r) try {
					r.call(e);
				} catch {}
			}
		}
	}
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/utils.js
function Ec(e) {
	return e.endsWith("capture") && e !== "gotpointercapture" && e !== "lostpointercapture";
}
var el = [
	"beforeinput",
	"click",
	"change",
	"dblclick",
	"contextmenu",
	"focusin",
	"focusout",
	"input",
	"keydown",
	"keyup",
	"mousedown",
	"mousemove",
	"mouseout",
	"mouseover",
	"mouseup",
	"pointerdown",
	"pointermove",
	"pointerout",
	"pointerover",
	"pointerup",
	"touchend",
	"touchmove",
	"touchstart"
];
function tl(e) {
	return el.includes(e);
}
var nl = /* @__PURE__ */ "allowfullscreen.async.autofocus.autoplay.checked.controls.default.disabled.formnovalidate.indeterminate.inert.ismap.loop.multiple.muted.nomodule.novalidate.open.playsinline.readonly.required.reversed.seamless.selected.webkitdirectory.defer.disablepictureinpicture.disableremoteplayback".split("."), rl = {
	formnovalidate: "formNoValidate",
	ismap: "isMap",
	nomodule: "noModule",
	playsinline: "playsInline",
	readonly: "readOnly",
	defaultvalue: "defaultValue",
	defaultchecked: "defaultChecked",
	srcobject: "srcObject",
	novalidate: "noValidate",
	allowfullscreen: "allowFullscreen",
	disablepictureinpicture: "disablePictureInPicture",
	disableremoteplayback: "disableRemotePlayback"
};
function il(e) {
	return e = e.toLowerCase(), rl[e] ?? e;
}
[...nl];
var al = ["touchstart", "touchmove"];
function ol(e) {
	return al.includes(e);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/elements/events.js
var sl = Symbol("events"), cl = Symbol("propagation stopped at");
function ll(e, t, n, r = {}) {
	var i = Ct != null;
	function a(...e) {
		if (i) return xo(() => n?.apply(this, e));
		var a = e[0];
		if (r.capture || _l.call(t, a), r.capture || a[cl] !== t) return xo(() => n?.call(this, a));
	}
	return function(e, t, n, r) {
		e.addEventListener(t, n, r);
	}(t, e, a, r), a;
}
function ul(e, t, n, r = {}) {
	var i = ll(t, e, n, r);
	return () => {
		sa(e, t, i, r);
	};
}
function dl(e, t, n, r, i) {
	var a = {
		capture: r,
		passive: i
	}, o = ll(e, t, n, a);
	Ct == null && (t === document.body || t === window || t === document || typeof HTMLMediaElement < "u" && t instanceof HTMLMediaElement) && ga(() => {
		sa(t, e, o, a);
	});
}
function fl(e, t, n) {
	(t[sl] ??= {})[e] = n;
}
var pl = /* @__PURE__ */ new Map();
function ml(e) {
	var t = /* @__PURE__ */ new Set(), n = (n) => {
		for (var r = 0; r < n.length; r++) {
			var i = n[r];
			if (go !== null && i === "reset") for (let t of [e, Node.prototype.getRootNode.call(e)]) Node.prototype.addEventListener.call(t, i, go, !0);
			else if (!t.has(i)) {
				t.add(i);
				var a = ol(i);
				for (let t of [e, document]) {
					var o = pl.get(t);
					o === void 0 && (o = /* @__PURE__ */ new Map(), pl.set(t, o));
					var s = o.get(i);
					s === void 0 ? (Node.prototype.addEventListener.call(t, i, _l, { passive: a }), o.set(i, 1)) : o.set(i, s + 1);
				}
			}
		}
	};
	return n(o(mo)), ho.add(n), () => {
		for (var r of t) for (let t of [e, document]) {
			var i = pl.get(t), a = i.get(r);
			--a == 0 ? (Node.prototype.removeEventListener.call(t, r, _l), i.delete(r), i.size === 0 && pl.delete(t)) : i.set(r, a);
		}
		ho.delete(n);
	};
}
var hl = null, gl = !1;
function _l(e) {
	var t = this, n = e.cancelBubble;
	if (!(n && e[cl] === t)) {
		n || delete e[cl];
		var r = t.ownerDocument, i = e.type, a = e.composedPath?.() || [], o = a[0] || e.target;
		hl = e, gl || (gl = !0, setTimeout(() => {
			gl = !1, hl = null;
		}));
		var c = 0, l = hl === e && e[sl];
		if (l) {
			var u = a.indexOf(l);
			if (u !== -1 && (t === document || t === window)) {
				e[sl] = t;
				return;
			}
			var d = a.indexOf(t);
			if (d === -1) return;
			u <= d && (c = u);
		}
		if ((o = a[c] || e.target) !== t) {
			s(e, "currentTarget", {
				configurable: !0,
				get() {
					return o || r;
				}
			});
			var f = z, p = B;
			ns(null), rs(null);
			try {
				for (var m, h = []; o !== null && o !== t;) {
					try {
						var g = o[sl]?.[i];
						g == null || o.disabled && e.target !== o || g.call(o, e);
					} catch (e) {
						m ? h.push(e) : m = e;
					}
					if (e.cancelBubble) {
						n || (e[cl] = t);
						break;
					}
					c++, o = c < a.length ? a[c] : null;
				}
				if (m) {
					for (let e of h) queueMicrotask(() => {
						throw e;
					});
					throw m;
				}
			} finally {
				o = null, e[sl] = t, delete e.currentTarget, ns(f), rs(p);
			}
		}
	}
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/reconciler.js
var vl = globalThis?.window?.trustedTypes && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", { createHTML: (e) => e });
function yl(e) {
	var t, n = pi("template");
	return function(e, t) {
		e.innerHTML = t;
	}(n, (t = e.replaceAll("<!>", "<!---->"), vl?.createHTML(t) ?? t)), n.content;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/template.js
function bl(e, t) {
	var n = B;
	n.nodes === null && (n.nodes = {
		start: e,
		end: t,
		a: null,
		t: null
	});
}
/*#__NO_SIDE_EFFECTS__*/
function U(e, t) {
	var n = !!(t & 1), r, i = !e.startsWith("<!>");
	return () => {
		if (T) return bl(E, null), E;
		r === void 0 && (r = yl(i ? e : "<!>" + e), n || (r = /* @__PURE__ */ li(r)));
		var t = oa(r, !0);
		return n ? bl(/* @__PURE__ */ li(t), bi(t)) : bl(t, t), t;
	};
}
/*#__NO_SIDE_EFFECTS__*/
function xl(e, t, n = "svg") {
	var r = !e.startsWith("<!>"), i = !!(t & 1), a = `<${n}>${r ? e : "<!>" + e}</${n}>`, o;
	return () => {
		if (T) return bl(E, null), E;
		if (!o) {
			var e = /* @__PURE__ */ li(yl(a));
			if (i) for (o = mi(); /* @__PURE__ */ li(e);) Si(o, /* @__PURE__ */ li(e));
			else o = /* @__PURE__ */ li(e);
		}
		var t = oa(o, !0);
		return i ? bl(/* @__PURE__ */ li(t), bi(t)) : bl(t, t), t;
	};
}
/*#__NO_SIDE_EFFECTS__*/
function Sl(e, t) {
	return /* @__PURE__ */ xl(e, t, "svg");
}
function Cl(e = "") {
	if (!T) {
		var t = function(e) {
			return document.createTextNode(e);
		}(e + "");
		return bl(t, t), t;
	}
	var n = E;
	return vi(n) === 3 ? _i(n) : (Ci(n, n = si()), Se(n)), bl(n, n), n;
}
function W() {
	if (T) return bl(E, null), E;
	var e = mi(), t = hi(""), n = ci();
	return Si(e, t), Si(e, n), bl(t, n), e;
}
function G(e, t) {
	if (T) {
		var n = B;
		n.f & 32768 && n.nodes.end !== null || (n.nodes.end = E), Ce();
	} else e !== null && Ci(e, t);
}
function wl() {
	let e;
	if (T && E && vi(E) === 8 && (e = Ti(E))?.startsWith("$")) {
		let t = e.substring(1);
		return Ce(), t;
	}
	return (globalThis.__svelte ??= {}).uid ??= 1, `c${globalThis.__svelte.uid++}`;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/reactivity/create-subscriber.js
function Tl(e) {
	let t = 0, n = xr(0), r;
	return () => {
		ha() && (V(n), Ca(() => (t === 0 && (r = H(() => e(() => Er(n)))), t += 1, () => {
			lt(() => {
				--t === 0 && (r?.(), r = void 0, Er(n));
			});
		})));
	};
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/blocks/boundary.js
var El = ee | te, eu = !1, tu = class {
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
			var t = B;
			t.b = this, t.f |= 128, n(e);
		}, this.parent = B.b, this.transform_error = r ?? this.parent?.transform_error ?? ((e) => e), this.#i = wa(() => {
			if (T) {
				let e = Ee(this.#t);
				if (Ce(), e.startsWith("[?")) {
					let t = JSON.parse(e.slice(2));
					this.#d(t);
				} else this.#u();
			} else this.#m();
		}, El), T && (this.#e = E);
	}
	#u() {
		var e = T;
		try {
			this.#a = Ea(() => this.#r(this.#e));
		} catch (t) {
			e && ye(!0), this.error(t);
		}
	}
	#d(e) {
		let t = H(() => this.#n.failed), { reset: n, invoke_onerror: r } = this.#f(e);
		lt(r), t && (this.#s = Ea(() => {
			t(this.#e, () => e, () => n);
		}));
	}
	#f(e) {
		var t = !1, n = !1;
		let r = () => {
			this.#p() || (t ? ve() : (t = !0, n && ot(), this.#s !== null && so(this.#s, () => {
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
					fa(e, this.#i && this.#i.parent);
				}
			}
		};
	}
	#p() {
		return (this.#i.f & (S | w)) !== 0;
	}
	#m() {
		try {
			this.local_pending_count = 0, this.#a = Ea(() => {
				this.#r(this.#e);
			}), ir.ensure();
		} catch (e) {
			this.error(e);
		}
	}
	defer_effect(e) {
		this.#l.push(e);
	}
	#h(e) {
		var t = B, n = z, r = gt;
		rs(this.#i), ns(this.#i), _t(this.#i.ctx);
		try {
			return ir.ensure().with_view(e);
		} finally {
			rs(t), ns(n), _t(r);
		}
	}
	is_ready(e) {
		return e.is_boundary_ready(this.#a);
	}
	reveal() {
		if (this.is_pending = !1, this.#o && so(this.#o, () => {
			this.#o = null;
		}), this.#c) try {
			Ci(this.#e, this.#c), this.#c = null;
		} finally {}
	}
	queue_effects(e) {
		for (let t of this.#l) ft(t, y), e.push(t);
		this.#l.length = 0;
	}
	update_effect_pending(e) {}
	error(t) {
		if (t === e || !eu || !H(() => this.#n.onerror || this.#n.failed)) throw t;
		this.#g(t);
	}
	#g(e) {
		if (!eu) return;
		this.#a &&= (io(this.#a), null), this.#o &&= (io(this.#o), null), this.#s &&= (io(this.#s), null), T && (Se(this.#t), we(), Se(Te()));
		let t = H(() => this.#n.failed), n = (e) => {
			if (this.#p()) return;
			let { reset: n, invoke_onerror: r } = this.#f(e);
			r(), t && !this.#p() && (this.#s = this.#h(() => {
				try {
					return Ea(() => {
						var r = B;
						r.b = this, r.f |= 128, t(this.#e, () => e, () => n);
					});
				} catch (e) {
					return fa(e, this.#i.parent), null;
				}
			}));
		};
		lt(() => {
			if (!this.#p()) {
				var t;
				try {
					t = this.transform_error(e);
				} catch (e) {
					fa(e, this.#i && this.#i.parent);
					return;
				}
				typeof t == "object" && t && typeof t.then == "function" ? t.then(n, (e) => fa(e, this.#i && this.#i.parent)) : n(t);
			}
		});
	}
};
function nu(e, t) {
	var n = t == null ? "" : typeof t == "object" ? `${t}` : t;
	n !== (e[me] ??= Ti(e)) && (e[me] = n, function(e, t) {
		e.nodeValue = t;
	}(e, `${n}`));
}
function ru(e, t) {
	return iu(e, t);
}
function iu(e, t) {
	var n = be;
	xe(!1);
	try {
		return au(e, t);
	} finally {
		xe(n);
	}
}
function au(t, { target: n, anchor: r, props: i = {}, events: a, context: o, intro: s = !0, transformError: c, renderer: l }) {
	var u = void 0, d = xa(() => {
		var s = r ?? Si(n, ci());
		new tu(s, { pending: () => {} }, (n) => {
			O({});
			var r = gt;
			if (o && (r.c = o), a && (i.$$events = a), T && bl(n, null), u = t(n, i) || xt(), T && (B.nodes.end = E, E === null || vi(E) !== 8 || Ti(E) !== "]")) throw _e(), e;
			k();
		}, c);
		var d = l ? null : ml(n);
		return () => {
			if (d?.(), s !== r) {
				var e = xi(s);
				e && function(e, t) {
					return e.removeChild(t);
				}(e, s);
			}
		};
	});
	return ou.set(u, d), u;
}
var ou = /* @__PURE__ */ new WeakMap();
function su(e, t) {
	let n = ou.get(e);
	return n ? (ou.delete(e), n(t)) : Promise.resolve();
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/blocks/branches.js
var cu = class {
	anchor;
	#e = /* @__PURE__ */ new Map();
	#t = /* @__PURE__ */ new Map();
	#n = /* @__PURE__ */ new Map();
	#r = /* @__PURE__ */ new Set();
	#i = !0;
	#a = null;
	#o = null;
	constructor(e, t = !0) {
		this.anchor = e, this.#i = t, this.#a = Ct;
	}
	#s(e, t) {
		if (this.#e.has(t)) {
			if (e && t.is_skipped(e)) ft(e, y), this.#c(t);
			else try {
				var n = this.#e.get(t), r = this.#t.get(n);
				if (r) lo(r), this.#r.delete(n);
				else {
					var i = this.#n.get(n);
					i && (this.#t.set(n, i.effect), this.#n.delete(n), wi(bi(i.fragment)), Ci(this.anchor, i.fragment), r = i.effect, r.f &= ~ne, lo(r));
				}
				this.#c(t);
				for (let [e, t] of this.#t) {
					if (e === n || this.#r.has(e)) continue;
					let i = () => {
						if (Array.from(this.#e.values()).includes(e)) {
							var n = mi();
							fo(t, n), t.f |= ne, lo(t), Si(n, ci()), this.#n.set(e, {
								effect: t,
								fragment: n
							});
						} else io(t);
						this.#r.delete(e), this.#t.delete(e);
					};
					this.#i || !r ? (this.#r.add(e), so(t, i, !1)) : i();
				}
			} finally {}
		}
	}
	#c = (e) => {
		for (let t of this.#e.keys()) t !== e && t.linked || this.#e.delete(t);
		let t = Array.from(this.#e.values());
		for (let [e, n] of this.#n) t.includes(e) || (io(n.effect), this.#n.delete(e));
	};
	ensure(e, t) {
		var n = ln, r = fi();
		if (t && !this.#t.has(e) && !this.#n.has(e)) {
			if (r) {
				var i = mi(), a = ci();
				Si(i, a);
				var o = Ea(() => t(a));
				o.f |= ne, n.unskip_new_effect(o), this.#n.set(e, {
					effect: o,
					fragment: i
				});
			} else this.#t.set(e, Ea(() => t(this.anchor)));
		}
		if (this.#e.set(n, e), T && (this.anchor = E), r) {
			for (let [t, r] of this.#t) t === e ? n.unskip_effect(r) : n.skip_effect(r);
			for (let [t, r] of this.#n) t === e ? n.unskip_effect(r.effect) : n.skip_effect(r.effect);
			this.#o ??= this.#s.bind(this, B), n.oncommit(this.#o), n.ondiscard(this.#c);
		} else if (this.#s(null, n), n !== null && n.has_skipped_branches) {
			var s = this.#t.get(e);
			s !== void 0 && n.unskip_effect(s);
		}
	}
};
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/blocks/snippet.js
function K(e, t, ...n) {
	var r = new cu(e);
	wa(() => {
		let e = t() ?? null;
		r.ensure(e, e && ((t) => e(t, ...n)));
	}, ee);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/index-client.js
function lu(e) {
	gt === null && rt({ name: "onMount" }), L(() => {
		let t = H(e);
		if (typeof t == "function") return t;
	});
}
function uu(e) {
	gt === null && rt({ name: "onDestroy" }), lu(() => () => H(e));
}
function du(e, t = g) {
	return (n) => {
		let { update: r, destroy: i } = H(() => e(n, t()) ?? {});
		if (r) {
			var a = !1;
			Ca(() => {
				let e = t();
				wc(e), a && r(e);
			}, re), a = !0;
		}
		i && ga(i);
	};
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/blocks/if.js
function q(e, t, n = !1) {
	var r;
	T && (r = E, Ce());
	var i = new cu(e);
	function a(e, t) {
		if (T) {
			var n = Ee(r);
			if (e !== parseInt(n.substring(1))) {
				var a = Te();
				Se(a), i.anchor = a, ye(!1), i.ensure(e, t), ye(!0);
				return;
			}
		}
		i.ensure(e, t);
	}
	wa(() => {
		var e = !1;
		t((t, n = 0) => {
			e = !0, a(n, t);
		}), e || a(-1, null);
	}, n ? ee : 0);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/blocks/key.js
var fu = Symbol("NaN");
function pu(e, t, n) {
	T && Ce();
	var r = new cu(e), i = !St();
	wa(() => {
		var e = t();
		e !== e && (e = fu), i && typeof e == "object" && e && (e = {}), r.ensure(e, n);
	});
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/shared/attributes.js
function mu(e) {
	return typeof e == "object" ? gu(e) : e ?? "";
}
var hu = /[ \t\n\r\f\v\u00a0\ufeff]+/;
function gu(e) {
	var t = [], n = /* @__PURE__ */ new Map();
	function i(e) {
		var r = t.length;
		if (t.push(e), !hu.test(e)) {
			var i = n.get(e);
			i ? i.push(r) : n.set(e, [r]);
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
			} else if (r(e)) for (var c = 0; c < e.length; c++) o(e[c]);
			else if (typeof e == "object") for (var l in e) {
				var u = e[l];
				if (u && l) o(l);
				else if (u === !1) for (var d of l.split(hu)) {
					var f = n.get(d);
					if (f) {
						n.delete(d);
						for (var p of f) p < t.length - 2 ? t[p] = t[p + 1] = "" : (a(), a());
					}
				}
			}
		}
	}
	return o(e), t.join("");
}
function _u(e, t) {
	for (var n = 0; (n = e.indexOf(t, n)) >= 0;) {
		var r = n + t.length;
		if ((n === 0 || hu.test(e[n - 1])) && (r === e.length || hu.test(e[r]))) {
			if (r === e.length) return e.substring(0, n - 1);
			e = e.substring(0, n) + e.substring(r + 1);
		} else n = r;
	}
	return e;
}
function vu(e, t, n) {
	var r = e == null ? "" : "" + e;
	if (t && (r = r ? r + " " + t : t), n) for (var i of Object.keys(n)) n[i] ? r = r ? r + " " + i : i : r.length && (r = _u(r, i));
	return r === "" ? null : r;
}
function yu(e, t = !1) {
	var n = t ? " !important;" : ";", r = "";
	for (var i of Object.keys(e)) {
		var a = e[i];
		a != null && a !== "" && (r += " " + i + ": " + a + n);
	}
	return r;
}
function bu(e) {
	return e[0] !== "-" || e[1] !== "-" ? e.toLowerCase() : e;
}
function xu(e, t) {
	if (t) {
		var n = "", r, i;
		if (Array.isArray(t) ? (r = t[0], i = t[1]) : r = t, e) {
			e = String(e).trim();
			var a = !1, o = 0, s = [];
			r && s.push(...Object.keys(r).map(bu)), i && s.push(...Object.keys(i).map(bu));
			var c = 0, l = "", u = null;
			let t = e.length;
			for (var d = 0; d <= t; d++) {
				var f = e[d];
				if (a) a === f && (a = !1);
				else if (f === "/" && e[d + 1] === "*") {
					var p = e.indexOf("*/", d + 2);
					if (p === -1) break;
					l += e.slice(c, d), d = p + 1, c = d + 1;
				} else f === "\"" || f === "'" ? a = f : f === "(" ? o++ : f === ")" ? o-- : o === 0 && (f === ":" && u === null ? u = bu((l + e.slice(c, d)).trim()) : (f === ";" || d === t) && (u !== null && !s.includes(u) && (l += e.slice(c, d), n += " " + l.trim() + ";"), c = d + 1, l = "", u = null));
			}
		}
		return r && (n += yu(r)), i && (n += yu(i, !0)), (n = n.trim()) === "" ? null : n;
	}
	return e == null ? null : String(e);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/blocks/each.js
function Su(e, t, n) {
	for (var r = [], i = t.length, a, s = 0; s < i; s++) {
		let n = t[s];
		so(n, () => {
			if (a) {
				if (a.pending.delete(n), a.done.add(n), a.pending.size === 0) {
					var t = e.outrogroups;
					wu(e, o(a.done)), t.delete(a), t.size === 0 && (e.outrogroups = null);
				}
			} else r.push(n);
		}, !1);
	}
	if (r.length === i) {
		var c = n !== null && e.pending.size === 0;
		if (c) {
			var l = n, u = xi(l);
			(function(e) {
				e.textContent = "";
			})(u), Si(u, l), e.items.clear();
		}
		wu(e, t, !c);
	} else {
		a = {
			pending: new Set(t),
			done: new Set(r)
		};
		for (let e of r) a.pending.delete(e);
		(e.outrogroups ??= /* @__PURE__ */ new Set()).add(a);
	}
}
function Cu(e) {
	var t = /* @__PURE__ */ new Set();
	for (let n of e.pending.values()) for (let r of n) t.add(e.items.get(r).e);
	return t;
}
function wu(e, t, n = !0) {
	for (var r = e.pending.size > 0 ? Cu(e) : void 0, i = 0; i < t.length; i++) {
		var a = t[i];
		r?.has(a) ? (a.f |= ne, fo(a, mi()), lo(a), a !== e.effect.last && (sd(e, a.prev, a.next), sd(e, e.effect.last, a), sd(e, a, null))) : io(t[i], n);
	}
}
function Tu(e, t) {
	if (e.outrogroups !== null) {
		for (let n of e.outrogroups) if (n.pending.has(t) || n.done.has(t)) return !0;
	}
	return !1;
}
var Eu = /* @__PURE__ */ new WeakMap(), ed = {};
function td() {
	var e = Eu.get(Ct ?? ed);
	if (e) return e;
	var t = ci();
	return Eu.set(Ct ?? ed, t), t;
}
function nd(e, t, n, i, a, s = null) {
	var c = e, l = /* @__PURE__ */ new Map();
	if (t & 4) {
		var u = e;
		c = T ? Se(/* @__PURE__ */ li(u)) : Si(u, ci());
	}
	T && Ce();
	var d = null, f = /* @__PURE__ */ en(() => {
		var e = n();
		return r(e) ? e : e == null ? [] : o(e);
	}), p = /* @__PURE__ */ new Map(), m = 0;
	function h(e) {
		if (!(v.effect.f & 16384)) {
			try {
				if (v.pending.delete(e), m === 1) return;
				var n = V(f);
				v.fallback = d, id(v, n, c, t, i), d !== null && (n.length === 0 ? d.f & 268435456 ? (d.f ^= ne, od(d, null, c)) : lo(d) : so(d, () => {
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
				!(e ??= Cu(v)).has(t) && !Tu(v, t) && io(t);
			}
			t = n;
		}
	}
	var v = {
		effect: wa(() => {
			var e = ++m === 1, r = V(f), o = r.length;
			let u = !1;
			T && Ee(c) === "[!" != (o === 0) && (c = Te(), Se(c), ye(!1), u = !0);
			for (var _ = /* @__PURE__ */ new Set(), v = ln, y = fi() || !1, b = 0; b < o; b += 1) {
				T && vi(E) === 8 && Ti(E) === "]" && (c = E, u = !0, ye(!1));
				var x = r[b], S = i(x, b), C = e ? null : l.get(S);
				C ? (C.v && Tr(C.v, x), C.i && Tr(C.i, b), y && v.unskip_effect(C.e)) : (C = ad(l, e ? c : td(), x, S, b, a, t, n), e || (C.e.f |= ne), y && v.unskip_new_effect(C.e), l.set(S, C)), _.add(S);
			}
			if (o === 0 && s && !d && (e ? d = Ea(() => s(c)) : (d = Ea(() => s(td())), d.f |= ne, y && v.unskip_new_effect(d))), y && d !== null && (o === 0 ? v.unskip_effect(d) : v.skip_effect(d)), o > _.size && function(e) {
				throw Error("https://svelte.dev/e/each_key_duplicate");
			}({
				a: "",
				b: "",
				value: ""
			}), T && o > 0 && Se(Te()), !e || y) {
				if (p.set(v, _), y) {
					if (l.size !== _.size) for (let [e, t] of l) _.has(e) || v.skip_effect(t.e);
					v.oncommit(h), v.ondiscard(g);
				} else if (h(v), v !== null && v.has_skipped_branches) {
					for (let e of _) {
						var w = l.get(e);
						w !== void 0 && v.unskip_effect(w.e);
					}
					o === 0 && d !== null && v.unskip_effect(d);
				}
			}
			u && ye(!0), V(f);
		}),
		flags: t,
		items: l,
		pending: p,
		outrogroups: null,
		fallback: d
	};
	T && (c = E);
}
function rd(e) {
	for (; e !== null && !(e.f & 32);) e = e.next;
	return e;
}
function id(e, t, n, r, i) {
	var a = !!(r & 8), s = t.length, c = e.items, l = rd(e.effect.first), u, d = null, f, p = [], m = [], h, g, _, v;
	if (a) for (v = 0; v < s; v += 1) h = t[v], g = i(h, v), (_ = c.get(g).e).f & 268435456 || (_.nodes?.a?.measure(), (f ??= /* @__PURE__ */ new Set()).add(_));
	for (v = 0; v < s; v += 1) {
		if (h = t[v], g = i(h, v), _ = c.get(g).e, e.outrogroups !== null) for (let t of e.outrogroups) t.pending.delete(_), t.done.delete(_);
		if (_.f & 8192 && (lo(_), a && (_.nodes?.a?.unfix(), (f ??= /* @__PURE__ */ new Set()).delete(_))), _.f & 268435456) {
			if (_.f ^= ne, a && _.nodes?.a?.unfix(), _ === l) od(_, null, n), lo(_);
			else {
				var y = d ? d.next : l;
				_ === e.effect.last && (e.effect.last = _.prev), _.prev && (_.prev.next = _.next), _.next && (_.next.prev = _.prev), sd(e, d, _), sd(e, _, y), od(_, y, n), lo(_), d = _, p = [], m = [], l = rd(d.next);
				continue;
			}
		}
		if (_ !== l) {
			if (u !== void 0 && u.has(_)) {
				if (p.length < m.length) {
					var b = m[0], x;
					d = b.prev;
					var S = p[0], C = p[p.length - 1];
					for (x = 0; x < p.length; x += 1) od(p[x], b, n);
					for (x = 0; x < m.length; x += 1) u.delete(m[x]);
					sd(e, S.prev, C.next), sd(e, d, S), sd(e, C, b), l = b, d = C, --v, p = [], m = [];
				} else u.delete(_), od(_, l, n), sd(e, _.prev, _.next), sd(e, _, d === null ? e.effect.first : d.next), sd(e, d, _), d = _;
				continue;
			}
			for (p = [], m = []; l !== null && l !== _;) (u ??= /* @__PURE__ */ new Set()).add(l), m.push(l), l = rd(l.next);
			if (l === null) continue;
		}
		_.f & 268435456 || p.push(_), d = _, l = rd(_.next);
	}
	if (e.outrogroups !== null) {
		for (let t of e.outrogroups) t.pending.size === 0 && (wu(e, o(t.done)), e.outrogroups?.delete(t));
		e.outrogroups.size === 0 && (e.outrogroups = null);
	}
	if (l !== null || u !== void 0) {
		var w = [];
		if (u !== void 0) for (_ of u) _.f & 8192 || w.push(_);
		for (; l !== null;) !(l.f & 268443648) && l !== e.fallback && w.push(l), l = rd(l.next);
		var ee = w.length;
		if (ee > 0) {
			var te = r & 4 && s === 0 ? n : null;
			if (a) {
				for (v = 0; v < ee; v += 1) {
					var re = w[v].nodes?.a;
					re?.measure(), re?.capture_size();
				}
				for (v = 0; v < ee; v += 1) w[v].nodes?.a?.set_position();
				for (v = 0; v < ee; v += 1) w[v].nodes?.a?.set_transform();
			}
			Su(e, w, te);
		}
	}
	a && lt(() => {
		if (f !== void 0) for (_ of f) _.nodes?.a?.apply();
	});
}
function ad(e, t, n, r, i, a, o, s) {
	var c = o & 1 ? o & 16 ? xr(n) : /* @__PURE__ */ Sr(n, !1, !1) : null, l = o & 2 ? xr(i) : null;
	return {
		v: c,
		i: l,
		e: Ea(() => (a(t, c ?? n, l ?? i, s), () => {
			e.delete(r);
		}))
	};
}
function od(e, t, n) {
	if (e.nodes) for (var r = e.nodes.start, i = e.nodes.end, a = t && !(t.f & 268435456) ? t.nodes.start : n; r !== null;) {
		var o = /* @__PURE__ */ ui(r);
		if (Ci(a, r), r === i) return;
		r = o;
	}
}
function sd(e, t, n) {
	t === null ? e.effect.first = n : t.next = n, n === null ? e.effect.last = t : n.prev = t;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/blocks/svelte-component.js
function cd(e, t, n) {
	var r;
	T && (r = E, Ce());
	var i = new cu(e);
	wa(() => {
		var e = t() ?? null;
		if (T && Ee(r) === "[" != (e !== null)) {
			var a = Te();
			Se(a), i.anchor = a, ye(!1), i.ensure(e, e && ((t) => n(t, e))), ye(!0);
		} else i.ensure(e, e && ((t) => n(t, e)));
	}, ee);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/elements/attachments.js
function ld(e, t) {
	var n = void 0, r;
	Ta(() => {
		n !== (n = t()) && (r &&= (io(r), null), n && (r = Ea(() => {
			Sa(() => n(e));
		})));
	});
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/elements/class.js
function ud(e, t, n, r, i, a) {
	var o = e[fe];
	if (T || o !== n || o === void 0) {
		var s = vu(n, r, a);
		T && s === ra(e, "class") || (s == null ? ia(e, "class") : t ? e.className = s : gi(e, "class", s)), e[fe] = n;
	} else if (a && i !== a) for (var c in a) {
		var l = !!a[c];
		(i == null || l !== !!i[c]) && ua(e, c, l);
	}
	return a;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/elements/style.js
function dd(e, t = {}, n, r) {
	for (var i in n) {
		var a = n[i];
		t[i] !== a && (n[i] == null ? la(e, i) : ca(e, i, a, r));
	}
}
function fd(e, t, n, r) {
	var i = e[pe];
	if (T || i !== t) {
		var a = xu(t, r);
		T && a === ra(e, "style") || (a == null ? ia(e, "style") : function(e, t) {
			e.style.cssText = t;
		}(e, a)), e[pe] = t;
	} else r && (Array.isArray(r) ? (dd(e, n?.[0], r[0]), dd(e, n?.[1], r[1], "important")) : dd(e, n, r));
	return r;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/elements/bindings/select.js
function pd(e, t) {
	t ? aa(e, "selected") || gi(e, "selected", "") : ia(e, "selected");
}
function md(e, t) {
	var n = !("__defaultValue" in e);
	(n || e.__defaultValue !== t) && (e.__defaultValue = t, hd(e, !n || "__value" in e));
}
function hd(e, t) {
	var n = e.__defaultValue, i = e.multiple, a = i ? n ?? [] : null;
	if (!i || r(a)) {
		var o = e.selectedIndex, s = t && i ? new Set(e.selectedOptions) : null;
		for (var c of e.options) {
			var l = vd(c);
			pd(c, i ? So(a, l) : ri(l, n));
		}
		if (t) {
			if (s !== null) for (c of e.options) {
				var u = s.has(c);
				c.selected !== u && (c.selected = u);
			}
			else e.selectedIndex !== o && (e.selectedIndex = o);
		}
	}
}
function gd(e, t, n = !1) {
	if (e.multiple) {
		if (t == null) return;
		if (!r(t)) return console.warn("https://svelte.dev/e/select_multiple_invalid_value"), void 0;
		for (var i of e.options) i.selected = So(t, vd(i));
	} else {
		for (i of e.options) if (ri(vd(i), t)) {
			e.size > 1 && !i.selected ? e.selectedIndex = i.index : i.selected = !0;
			return;
		}
		n && t === void 0 || (e.selectedIndex = -1);
	}
}
function _d(e) {
	var t = new MutationObserver((t) => {
		t.every(yd) || ("__defaultValue" in e && hd(e, !1), "__value" in e && gd(e, e.__value));
	});
	t.observe(e, {
		childList: !0,
		subtree: !0,
		attributes: !0,
		attributeFilter: ["value"]
	}), ga(() => {
		t.disconnect();
	});
}
function vd(e) {
	return "__value" in e ? e.__value : e.value;
}
function yd(e) {
	if (e.target.closest("selectedcontent") !== null) return !0;
	if (e.type === "childList") {
		var t = [...e.addedNodes, ...e.removedNodes];
		return t.length > 0 && t.every((e) => e.nodeName === "SELECTEDCONTENT");
	}
	return !1;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/elements/attributes.js
var bd = Symbol("class"), xd = Symbol("style"), Sd = Symbol("is custom element"), Cd = Symbol("is html"), wd = ge ? "link" : "LINK", Td = ge ? "input" : "INPUT", Ed = ge ? "option" : "OPTION", ef = ge ? "select" : "SELECT";
function tf(e) {
	if (T) {
		var t = !1, n = () => {
			if (!t) {
				if (t = !0, aa(e, "value")) {
					var n = e.value, r = /^(email|number|password|search|tel|text|url)$/.test(e.type);
					r && (e.value = n), af(e, "value", null), r || (e.value = n);
				}
				if (aa(e, "checked")) {
					var i = e.checked;
					af(e, "checked", null), e.checked = i;
				}
			}
		};
		e[he] = n, lt(n), function() {
			{
				let e = bo;
				go === null && (go = e, Node.prototype.addEventListener.call(document, "reset", e, !0), _o(["reset"]));
			}
		}();
	}
}
function nf(e, t, n) {
	var r = sf(e);
	t in r && r[t] === n || (r[t] = n, e[t] = n);
}
function rf(e, t) {
	var n = typeof t == "string" || !!t, r = sf(e);
	if (r.multiple !== n) {
		var i = !T && r.multiple === void 0;
		if (r.multiple = n, e.multiple !== n) {
			var a = i && !n ? e.selectedOptions : null, o = a && a.length > 1 ? a[a.length - 1] : null;
			e.multiple = n, o && !o.selected && (o.defaultSelected = !1, o.defaultSelected = !0);
		}
	}
}
function af(e, t, n, r) {
	var i = sf(e);
	if (!(T && (i[t] = ra(e, t), t === "src" || t === "srcset" || t === "href" && yi(e) === wd))) {
		var a = i[t];
		a !== (i[t] = n) && (n == null ? ia(e, t) : typeof n != "string" && lf(e).has(t) ? e[t] = n : (!T || typeof n != "number" && typeof n != "boolean" || a !== String(n)) && gi(e, t, n));
	}
}
function of(e, n, r, i, a = !1, o = !1) {
	T && a && yi(e) === Td && ("defaultValue" in r || "defaultChecked" in r || tf(e));
	var s = sf(e), c = s[Sd], l = !s[Cd];
	let u = T && c;
	u && ye(!1);
	var d = n || {}, f = yi(e) === Ed, p = yi(e) === ef;
	try {
		for (var m in n) !(m in r) && m[0] + m[1] !== "$$" && (r[m] = null);
		r.class ? r.class = mu(r.class) : (i || r[bd]) && (r.class = null), r[xd] && (r.style ??= null);
		var h = lf(e);
		if (Ct == null && yi(e) === Td && "type" in r && ("value" in r || "__value" in r)) {
			var g = r.type;
			(g !== d.type || g === void 0 && e.hasAttribute("type")) && (d.type = g, af(e, "type", g, o));
		}
		var _;
		for (let a in r) {
			let u = r[a];
			if (f && a === "value" && u == null) e.value = e.__value = "", d[a] = u;
			else if (p && Ct == null && a.toLowerCase() === "multiple") _ = u;
			else if (a === "class") ud(e, Ct == null && e.namespaceURI === "http://www.w3.org/1999/xhtml", u, i, n?.[bd], r[bd]), d[a] = u, d[bd] = r[bd];
			else if (a === "style") fd(e, u, n?.[xd], r[xd]), d[a] = u, d[xd] = r[xd];
			else {
				var v = d[a];
				if (u !== v || u === void 0 && aa(e, a)) {
					d[a] = u;
					var y = a[0] + a[1];
					if (y !== "$$" && !(y !== "on" && a.length > 2 && y.toLowerCase() === "on")) {
						if (y === "on") {
							let t = {}, n = "$$" + a, r = a.slice(2);
							var b = Ct == null && tl(r);
							if (Ec(r) && (r = r.slice(0, -7), t.capture = !0), !b && v) {
								if (u != null) continue;
								sa(e, r, d[n], t), d[n] = null;
							}
							b ? (fl(r, e, u), _o([r])) : u != null && (d[n] = ll(r, e, function(...e) {
								d[a].apply(this, e);
							}, t));
						} else if (a === "style") af(e, a, u);
						else if (a === "autofocus") Ct == null ? vo(e, !!u) : u ? gi(e, a, u) : ia(e, a);
						else if (!c && (a === "__value" || a === "value" && u != null)) e.__value = u, (v == null || Ct != null || typeof u != "string" || e.value !== u) && Ei(e, u);
						else if (a === "selected" && f) pd(e, u);
						else {
							var x = a;
							l || (x = il(x));
							var S = x === "defaultValue" || x === "defaultChecked";
							if (p && x === "defaultValue") continue;
							if (u == null && !c && !S) {
								if (s[a] = null, (x === "value" || x === "checked") && Ct == null) {
									let t = e, r = n === void 0;
									if (x === "value") {
										let e = t.defaultValue;
										ia(t, x), ta(t, e), Ei(t, t.__value = r ? e : null);
									} else {
										let e = t.defaultChecked;
										ia(t, x), na(t, e), ea(t, r ? e : !1);
									}
								} else ia(e, a), x === "value" && (e.__value = null);
							} else S && Ct != null ? (x === "defaultValue" ? ta(e, u) : na(e, u), x in s && (s[x] = t)) : S || (c || typeof u != "string") && h.has(x) ? (e[x] = u, x in s && (s[x] = t)) : (Ct != null || typeof u != "function") && af(e, x, u, o);
						}
					}
				}
			}
		}
		p && Ct == null && rf(e, _);
	} finally {
		u && ye(!0);
	}
	return d;
}
function J(e, t, n = [], r = [], i = [], a, o = !1, s = !1) {
	wt(i, n, r, (n) => {
		var r = void 0, i = {}, c = yi(e) === ef, l = !1;
		if (Ta(() => {
			var u = t(...n.map(V)), d = of(e, r, u, a, o, s);
			if (l && c) {
				var f = e;
				"defaultValue" in u && md(f, u.defaultValue), "value" in u && gd(f, u.value);
			}
			for (let e of Object.getOwnPropertySymbols(i)) u[e] || io(i[e]);
			for (let t of Object.getOwnPropertySymbols(u)) {
				var p = u[t];
				t.description !== "@attach" || r && p === r[t] || (i[t] && io(i[t]), i[t] = Ea(() => ld(e, () => p))), d[t] = p;
			}
			r = d;
		}), c) {
			var u = e;
			Sa(() => {
				var e = r;
				"defaultValue" in e && md(u, e.defaultValue), gd(u, e.value, !0), _d(u);
			});
		}
		l = !0;
	});
}
function sf(e) {
	return e[de] ??= {
		[Sd]: yi(e).includes("-"),
		[Cd]: Ct == null && e.namespaceURI === "http://www.w3.org/1999/xhtml"
	};
}
var cf = /* @__PURE__ */ new Map();
function lf(e) {
	var t = ra(e, "is"), n = t || yi(e), r = cf.get(n);
	if (r) return r;
	r = /* @__PURE__ */ new Set(), customElements && (t || n.includes("-")) && !customElements.get(t || n.toLowerCase()) || cf.set(n, r);
	for (var i, a = e, o = Element.prototype; o !== a;) {
		for (var s in i = l(a)) i[s].set && s !== "innerHTML" && s !== "textContent" && s !== "innerText" && r.add(s);
		a = f(a);
	}
	return r;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/elements/bindings/this.js
function uf(e, t) {
	return e === t || e?.[ce] === t;
}
function df(e = xt(), t, n, r) {
	var i = gt.r, a = B;
	return Sa(() => {
		var o, s;
		return Ca(() => {
			o = s, s = r?.() || [], H(() => {
				uf(n(...s), e) || (t(e, ...s), o && uf(n(...o), e) && t(null, ...o));
			});
		}), () => {
			let r = a;
			for (; r !== i && r.parent !== null && r.parent.f & 33554432;) r = r.parent;
			let o = () => {
				s && uf(n(...s), e) && t(null, ...s);
			}, c = r.teardown;
			r.teardown = () => {
				o(), c?.();
			};
		};
	}), e;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/store/utils.js
function ff(e, t, n) {
	if (e == null) return t(void 0), n && n(void 0), g;
	let r = H(() => e.subscribe(t, n));
	return r.unsubscribe ? () => r.unsubscribe() : r;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/store/shared/index.js
var pf = [];
function mf(e, t = g) {
	let n = null, r = /* @__PURE__ */ new Set();
	function i(t) {
		if (tt(e, t) && (e = t, n)) {
			let t = !pf.length;
			for (let t of r) t[1](), pf.push(t, e);
			if (t) {
				for (let e = 0; e < pf.length; e += 2) pf[e][0](pf[e + 1]);
				pf.length = 0;
			}
		}
	}
	function a(t) {
		i(t(e));
	}
	return {
		set: i,
		update: a,
		subscribe: function(o, s = g) {
			let c = [o, s];
			return r.add(c), r.size === 1 && (n = t(i, a) || g), o(e), () => {
				if (r.delete(c), r.size === 0 && n) {
					let e = n;
					n = null, e();
				}
			};
		}
	};
}
function hf(e) {
	let t;
	return ff(e, (e) => t = e)(), t;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/reactivity/store.js
var gf = !1;
function _f(e) {
	var t = gf;
	try {
		return gf = !1, [e(), gf];
	} finally {
		gf = t;
	}
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/reactivity/props.js
var vf = {
	get(e, t) {
		if (!e.exclude.has(t)) return e.props[t];
	},
	set(e, t) {
		return !1;
	},
	getOwnPropertyDescriptor(e, t) {
		if (!e.exclude.has(t) && t in e.props) return {
			enumerable: !0,
			configurable: !0,
			value: e.props[t]
		};
	},
	has(e, t) {
		return !e.exclude.has(t) && t in e.props;
	},
	ownKeys(e) {
		return Reflect.ownKeys(e.props).filter((t) => !e.exclude.has(t));
	}
};
/*#__NO_SIDE_EFFECTS__*/
function yf(e, t, n) {
	return new Proxy({
		props: e,
		exclude: t
	}, vf);
}
var bf = {
	get(e, t) {
		let n = e.props.length;
		for (; n--;) {
			let r = e.props[n];
			if (h(r) && (r = r()), typeof r == "object" && r && t in r) return r[t];
		}
	},
	set(e, t, n) {
		let r = e.props.length;
		for (; r--;) {
			let i = e.props[r];
			h(i) && (i = i());
			let a = c(i, t);
			if (a && a.set) return a.set(n), !0;
		}
		return !1;
	},
	getOwnPropertyDescriptor(e, t) {
		let n = e.props.length;
		for (; n--;) {
			let r = e.props[n];
			if (h(r) && (r = r()), typeof r == "object" && r && t in r) {
				let e = c(r, t);
				return e && !e.configurable && (e.configurable = !0), e;
			}
		}
	},
	has(e, t) {
		if (t === ce || t === ue) return !1;
		for (let n of e.props) if (h(n) && (n = n()), n != null && t in n) return !0;
		return !1;
	},
	ownKeys(e) {
		let t = [];
		for (let n of e.props) if (h(n) && (n = n()), n) {
			for (let e in n) t.includes(e) || t.push(e);
			for (let e of Object.getOwnPropertySymbols(n)) t.includes(e) || t.push(e);
		}
		return t;
	}
};
function xf(...e) {
	return new Proxy({ props: e }, bf);
}
function Y(e, t, n, r) {
	var i = !!(n & 8), a = !!(n & 16), o = r, s = !0, l = void 0, u = () => a ? (l ??= /* @__PURE__ */ Et(r), V(l)) : (s && (s = !1, o = a ? H(r) : r), o);
	let d;
	if (i) {
		var f = ce in e || ue in e;
		d = c(e, t)?.set ?? (f && t in e ? (n) => e[t] = n : void 0);
	}
	var p, m = !1;
	i ? [p, m] = _f(() => e[t]) : p = e[t], p === void 0 && r !== void 0 && (p = u(), d && (function(e) {
		throw Error("https://svelte.dev/e/props_invalid_value");
	}({ key: t }), d(p)));
	var h = () => {
		var n = e[t];
		return n === void 0 ? u() : (s = !0, n);
	};
	if (!(n & 4)) return h;
	if (d) {
		var g = e.$$legacy;
		return (function(e, t) {
			return arguments.length > 0 ? ((!t || g || m) && d(t ? h() : e), e) : h();
		});
	}
	var _ = (n & 1 ? Et : en)(h);
	i && V(_);
	var v = B;
	return (function(e, t) {
		if (arguments.length > 0) {
			let n = t ? V(_) : i ? N(e) : e;
			return M(_, n), o !== void 0 && (o = n), e;
		}
		return v.f & 16384 ? _.v : V(_);
	});
}
// packages/ui-kit/src/gesture/single-pointer-session.svelte.ts
function Sf() {
	let e = /* @__PURE__ */ j(null), t = null;
	return {
		get id() {
			return V(e);
		},
		start(n, r = null) {
			if (V(e) !== null || n.button !== 0 || !n.isPrimary) return !1;
			M(e, N(n.pointerId)), t = r;
			try {
				r?.setPointerCapture(n.pointerId);
			} catch {}
			return !0;
		},
		owns(t) {
			return V(e) !== null && V(e) === t.pointerId;
		},
		end: function() {
			let n = H(() => V(e)), r = t;
			if (M(e, null), t = null, n !== null && r) try {
				r.hasPointerCapture(n) && r.releasePointerCapture(n);
			} catch {}
		}
	};
}
// packages/core/src/domain/preferences.ts
var Cf = {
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
};
function wf(e = /* @__PURE__ */ new Date()) {
	return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
}
var Tf = { key: "analytics" };
// packages/core/src/i18n/i18n-catalog.ts
function Ef(e, t) {
	return t ? e.replace(/\{(\w+)\}/g, (e, n) => {
		let r = t[n];
		return r == null ? `{${n}}` : typeof r == "string" || typeof r == "number" || typeof r == "boolean" ? String(r) : JSON.stringify(r);
	}) : e;
}
// packages/core/src/types/mountable.ts
var ep = Symbol.for("chronos.mountable");
// packages/core/src/analytics/plugin-analytics.ts
function tp(e, t, n) {
	let r = e.tryService(Tf);
	r && r.track(t, n);
}
// packages/core/src/plugin/define-chronos-plugin.ts
function np(e, t, n) {
	if (e.registerSlot("shell.route.screen", {
		id: n.id,
		title: () => t(n.titleKey),
		...n.component ? { component: n.component } : {},
		...n.landscapeRail ? { landscapeRail: n.landscapeRail } : {}
	}), n.mineItem) {
		let r = n.mineItem;
		e.registerSlot("mine.item", {
			id: r.id ?? n.id,
			sectionId: r.sectionId,
			title: () => t(r.titleKey ?? n.titleKey),
			...r.supportingKey ? { supporting: () => t(r.supportingKey) } : {},
			...r.icon === void 0 ? {} : { icon: r.icon },
			...r.iconTone === void 0 ? {} : { iconTone: r.iconTone },
			...r.order === void 0 ? {} : { order: r.order },
			href: r.href
		});
	}
}
function rp(e, t, n = "zh-cn") {
	return e[n]?.[t] ?? e.en?.[t] ?? t;
}
function ip(e) {
	let t;
	return {
		id: e.id,
		name: () => t?.(e.nameKey) ?? rp(e.messages, e.nameKey),
		version: e.version ?? "1.3.12",
		description: e.descriptionKey ? () => t?.(e.descriptionKey) ?? rp(e.messages, e.descriptionKey) : void 0,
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
function ap(e) {
	let t = e.replace(/\/+$/, "") || "/", n = `chronos:${t}:`;
	return {
		prefix: n,
		databaseName: `${n}db`,
		localeCookie: `chronos_${encodeURIComponent(t)}_locale`,
		key: (e) => n + e
	};
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/store/index-client.js
function op(e) {
	let t, n = Tl((n) => {
		let r = !1, i = ff(e, (e) => {
			t = e, r && n();
		});
		return r = !0, i;
	});
	function r() {
		return ha() ? (n(), t) : hf(e);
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
	if (ii === void 0) {
		ii = window;
		var e = Element.prototype, t = Node.prototype, n = Text.prototype;
		ai = c(t, "firstChild").get, oi = c(t, "nextSibling").get, p(e) && (e[fe] = void 0, e[de] = null, e[pe] = void 0, e.__e = void 0), p(n) && (n[me] = void 0);
	}
})(), typeof window < "u" && ((globalThis.__svelte ??= {}).v ??= /* @__PURE__ */ new Set()).add("5");
// packages/ui-kit/src/overlay/history-overlay.ts
var sp = Symbol("overlay-lifecycle");
function cp(e) {
	let t, n = !1, r = !1, i = /* @__PURE__ */ new Set(), a = e.parent?.attachChild(s);
	function o() {
		for (let e of i) e();
	}
	function s() {
		if (!r) return;
		r = !1;
		let n = t;
		t = void 0, n?.dispose(), o(), e.setOpen(!1);
	}
	return {
		attachChild(e) {
			return n ? (e(), () => {}) : (i.add(e), () => i.delete(e));
		},
		syncOpenState(i) {
			if (!(n || i === r)) {
				if (r = i, i) t = e.port?.openOverlay(e.overlayId, () => {
					t = void 0, s();
				});
				else {
					let e = t;
					t = void 0, e?.close(), o();
				}
			}
		},
		dispose() {
			n || (n = !0, a?.(), s(), i.clear());
		}
	};
}
function lp(e) {
	return typeof e == "object" && !!e;
}
var up = [
	"string",
	"number",
	"bigint",
	"boolean"
];
function dp(e) {
	return e == null || up.includes(typeof e) ? !0 : Array.isArray(e) ? e.every((e) => dp(e)) : typeof e == "object" && Object.getPrototypeOf(e) === Object.prototype;
}
// node_modules/.pnpm/svelte-toolbelt@0.10.7_@sveltejs+kit@3.7.1_@opentelemetry+api@1.9.1_@sveltejs+vite-plug_d66f639b6b3bad254390442cd9763af6/node_modules/svelte-toolbelt/dist/box/box-extras.svelte.js
var fp = Symbol("box"), pp = Symbol("is-writable");
function X(e, t) {
	let n = /* @__PURE__ */ A(e);
	return t ? {
		[fp]: !0,
		[pp]: !0,
		get current() {
			return V(n);
		},
		set current(e) {
			t(e);
		}
	} : {
		[fp]: !0,
		get current() {
			return e();
		}
	};
}
function mp(e) {
	return lp(e) && fp in e;
}
function hp(e) {
	return mp(e) ? e : function(e) {
		return typeof e == "function";
	}(e) ? X(e) : gp(e);
}
function gp(e) {
	let t = /* @__PURE__ */ j(N(e));
	return {
		[fp]: !0,
		[pp]: !0,
		get current() {
			return V(t);
		},
		set current(e) {
			M(t, N(e));
		}
	};
}
// node_modules/.pnpm/svelte-toolbelt@0.10.7_@sveltejs+kit@3.7.1_@opentelemetry+api@1.9.1_@sveltejs+vite-plug_d66f639b6b3bad254390442cd9763af6/node_modules/svelte-toolbelt/dist/utils/compose-handlers.js
function _p(...e) {
	return function(t) {
		for (let n of e) if (n) {
			if (t.defaultPrevented) return;
			typeof n == "function" ? n.call(this, t) : n.current?.call(this, t);
		}
	};
}
// node_modules/.pnpm/inline-style-parser@0.2.7/node_modules/inline-style-parser/esm/index.mjs
var vp = /\/\*[^*]*\*+([^/*][^*]*\*+)*\//g, yp = /\n/g, bp = /^\s*/, xp = /^(\*?[-#/*\\\w]+(\[[0-9a-z_-]+\])?)\s*/, Sp = /^:\s*/, Cp = /^((?:'(?:\\'|.)*?'|"(?:\\"|.)*?"|\([^)]*?\)|[^};])+)/, wp = /^[;\s]*/, Tp = /^\s+|\s+$/g, Ep = "\n", em = "/", tm = "*", nm = "", rm = "comment", im = "declaration";
function am(e, t) {
	if (typeof e != "string") throw TypeError("First argument must be a string");
	if (!e) return [];
	t ||= {};
	var n = 1, r = 1;
	function i(e) {
		var t = e.match(yp);
		t && (n += t.length);
		var i = e.lastIndexOf(Ep);
		r = ~i ? e.length - i : r + e.length;
	}
	function a() {
		var e = {
			line: n,
			column: r
		};
		return function(t) {
			return t.position = new o(e), l(), t;
		};
	}
	function o(e) {
		this.start = e, this.end = {
			line: n,
			column: r
		}, this.source = t.source;
	}
	o.prototype.content = e;
	function s(i) {
		var a = /* @__PURE__ */ Error(t.source + ":" + n + ":" + r + ": " + i);
		if (a.reason = i, a.filename = t.source, a.line = n, a.column = r, a.source = e, !t.silent) throw a;
	}
	function c(t) {
		var n = t.exec(e);
		if (n) {
			var r = n[0];
			return i(r), e = e.slice(r.length), n;
		}
	}
	function l() {
		c(bp);
	}
	function u(e) {
		var t;
		for (e ||= []; t = d();) t !== !1 && e.push(t);
		return e;
	}
	function d() {
		var t = a();
		if (em == e.charAt(0) && tm == e.charAt(1)) {
			for (var n = 2; nm != e.charAt(n) && (tm != e.charAt(n) || em != e.charAt(n + 1));) ++n;
			if (n += 2, nm === e.charAt(n - 1)) return s("End of comment missing");
			var o = e.slice(2, n - 2);
			return r += 2, i(o), e = e.slice(n), r += 2, t({
				type: rm,
				comment: o
			});
		}
	}
	function f() {
		var e = a(), t = c(xp);
		if (t) {
			if (d(), !c(Sp)) return s("property missing ':'");
			var n = c(Cp), r = e({
				type: im,
				property: om(t[0].replace(vp, nm)),
				value: n ? om(n[0].replace(vp, nm)) : nm
			});
			return c(wp), r;
		}
	}
	return l(), function() {
		var e = [];
		u(e);
		for (var t; t = f();) t !== !1 && (e.push(t), u(e));
		return e;
	}();
}
function om(e) {
	return e ? e.replace(Tp, nm) : nm;
}
// node_modules/.pnpm/style-to-object@1.0.14/node_modules/style-to-object/esm/index.mjs
function sm(e, t) {
	let n = null;
	if (!e || typeof e != "string") return n;
	let r = am(e), i = typeof t == "function";
	return r.forEach((e) => {
		if (e.type !== "declaration") return;
		let { property: r, value: a } = e;
		i ? t(r, a, e) : a && (n ||= {}, n[r] = a);
	}), n;
}
// node_modules/.pnpm/svelte-toolbelt@0.10.7_@sveltejs+kit@3.7.1_@opentelemetry+api@1.9.1_@sveltejs+vite-plug_d66f639b6b3bad254390442cd9763af6/node_modules/svelte-toolbelt/dist/utils/strings.js
var cm = /\d/, lm = [
	"-",
	"_",
	"/",
	"."
];
function um(e = "") {
	if (!cm.test(e)) return e !== e.toLowerCase();
}
function dm(e) {
	let t = [], n = "", r, i;
	for (let a of e) {
		let e = lm.includes(a);
		if (e === !0) {
			t.push(n), n = "", r = void 0;
			continue;
		}
		let o = um(a);
		if (i === !1) {
			if (r === !1 && o === !0) {
				t.push(n), n = a, r = o;
				continue;
			}
			if (r === !0 && o === !1 && n.length > 1) {
				let e = n.at(-1);
				t.push(n.slice(0, Math.max(0, n.length - 1))), n = e + a, r = o;
				continue;
			}
		}
		n += a, r = o, i = e;
	}
	return t.push(n), t;
}
function fm(e) {
	return e ? dm(e).map((e) => e ? e[0].toUpperCase() + e.slice(1) : "").join("") : "";
}
// node_modules/.pnpm/svelte-toolbelt@0.10.7_@sveltejs+kit@3.7.1_@opentelemetry+api@1.9.1_@sveltejs+vite-plug_d66f639b6b3bad254390442cd9763af6/node_modules/svelte-toolbelt/dist/utils/css-to-style-obj.js
var pm = 1e3, mm = /* @__PURE__ */ new Map();
function hm(e) {
	let t = mm.get(e);
	return t === void 0 && (t = e.startsWith("-moz-") || e.startsWith("-webkit-") || e.startsWith("-ms-") || e.startsWith("-o-") ? fm(e) : e.startsWith("--") ? e : function(e) {
		var t = fm(e || "");
		return t ? t[0].toLowerCase() + t.slice(1) : "";
	}(e), mm.size >= pm && mm.clear(), mm.set(e, t)), t;
}
var gm = /["'\\{}]|\/\*/, _m = /^[-\w]+$/;
function vm(e) {
	if (gm.test(e)) return null;
	let t = [], n = 0, r = 0, i = -1;
	for (let a = 0; a <= e.length; a++) {
		let o = a < e.length ? e.charCodeAt(a) : 59;
		if (o === 40) n++;
		else if (o === 41) {
			if (--n < 0) return null;
		} else if (o === 58) i < 0 && (i = a);
		else if (o === 59) {
			if (n !== 0) return null;
			let o = e.slice(r, a);
			if (i < 0) {
				if (o.trim() || t.length === 0) return null;
			} else {
				let n = e.slice(r, i).trim(), o = e.slice(i + 1, a).trim();
				if (!_m.test(n) || !o) return null;
				t.push(n, o);
			}
			r = a + 1, i = -1;
		}
	}
	return t;
}
function ym(e, t) {
	let n = vm(t);
	if (n) for (let t = 0; t < n.length; t += 2) e[hm(n[t])] = n[t + 1];
	else sm(t, (t, n) => {
		e[hm(t)] = n;
	});
}
function bm(e) {
	if (!e) return {};
	let t = {};
	return ym(t, e), t;
}
// node_modules/.pnpm/svelte-toolbelt@0.10.7_@sveltejs+kit@3.7.1_@opentelemetry+api@1.9.1_@sveltejs+vite-plug_d66f639b6b3bad254390442cd9763af6/node_modules/svelte-toolbelt/dist/utils/execute-callbacks.js
function xm(...e) {
	return (...t) => {
		for (let n of e) typeof n == "function" && n(...t);
	};
}
// node_modules/.pnpm/clsx@2.1.1/node_modules/clsx/dist/clsx.mjs
function Sm(e) {
	var t, n, r = "";
	if (typeof e == "string" || typeof e == "number") r += e;
	else if (typeof e == "object") {
		if (Array.isArray(e)) {
			var i = e.length;
			for (t = 0; t < i; t++) e[t] && (n = Sm(e[t])) && (r && (r += " "), r += n);
		} else for (n in e) e[n] && (r && (r += " "), r += n);
	}
	return r;
}
function Cm() {
	for (var e, t, n = 0, r = "", i = arguments.length; n < i; n++) (e = arguments[n]) && (t = Sm(e)) && (r && (r += " "), r += t);
	return r;
}
var wm = function(e, t) {
	let n = RegExp(e, "g");
	return (e) => {
		if (typeof e != "string") throw TypeError(`expected an argument of type string, but got ${typeof e}`);
		return e.match(n) ? e.replace(n, t) : e;
	};
}(/[A-Z]/, (e) => `-${e.toLowerCase()}`), Tm = /* @__PURE__ */ new Map();
function Em(e) {
	let t = Tm.get(e);
	return t === void 0 && (t = wm(e), Tm.size >= 1e3 && Tm.clear(), Tm.set(e, t)), t;
}
function eh(e) {
	if (!e || typeof e != "object" || Array.isArray(e)) throw TypeError(`expected an argument of type object, but got ${typeof e}`);
	let t = "";
	for (let n of Object.keys(e)) {
		let r = e[n];
		r != null && r !== "" && (t += `${t ? "\n" : ""}${Em(n)}: ${r};`);
	}
	return t;
}
// node_modules/.pnpm/svelte-toolbelt@0.10.7_@sveltejs+kit@3.7.1_@opentelemetry+api@1.9.1_@sveltejs+vite-plug_d66f639b6b3bad254390442cd9763af6/node_modules/svelte-toolbelt/dist/utils/style.js
function th(e = {}) {
	return eh(e).replace("\n", " ");
}
var nh = new Set(/* @__PURE__ */ "onabort.onanimationcancel.onanimationend.onanimationiteration.onanimationstart.onauxclick.onbeforeinput.onbeforetoggle.onblur.oncancel.oncanplay.oncanplaythrough.onchange.onclick.onclose.oncompositionend.oncompositionstart.oncompositionupdate.oncontextlost.oncontextmenu.oncontextrestored.oncopy.oncuechange.oncut.ondblclick.ondrag.ondragend.ondragenter.ondragleave.ondragover.ondragstart.ondrop.ondurationchange.onemptied.onended.onerror.onfocus.onfocusin.onfocusout.onformdata.ongotpointercapture.oninput.oninvalid.onkeydown.onkeypress.onkeyup.onload.onloadeddata.onloadedmetadata.onloadstart.onlostpointercapture.onmousedown.onmouseenter.onmouseleave.onmousemove.onmouseout.onmouseover.onmouseup.onpaste.onpause.onplay.onplaying.onpointercancel.onpointerdown.onpointerenter.onpointerleave.onpointermove.onpointerout.onpointerover.onpointerup.onprogress.onratechange.onreset.onresize.onscroll.onscrollend.onsecuritypolicyviolation.onseeked.onseeking.onselect.onselectionchange.onselectstart.onslotchange.onstalled.onsubmit.onsuspend.ontimeupdate.ontoggle.ontouchcancel.ontouchend.ontouchmove.ontouchstart.ontransitioncancel.ontransitionend.ontransitionrun.ontransitionstart.onvolumechange.onwaiting.onwebkitanimationend.onwebkitanimationiteration.onwebkitanimationstart.onwebkittransitionend.onwheel".split("."));
// node_modules/.pnpm/svelte-toolbelt@0.10.7_@sveltejs+kit@3.7.1_@opentelemetry+api@1.9.1_@sveltejs+vite-plug_d66f639b6b3bad254390442cd9763af6/node_modules/svelte-toolbelt/dist/utils/merge-props.js
function rh(e) {
	return nh.has(e);
}
function Z(...e) {
	let t = { ...e[0] };
	for (let n = 1; n < e.length; n++) {
		let r = e[n];
		if (r) {
			for (let e of Object.keys(r)) {
				let n = t[e], i = r[e], a = typeof n == "function", o = typeof i == "function";
				if (a && o && rh(e)) t[e] = _p(n, i);
				else if (a && o) t[e] = xm(n, i);
				else if (e === "class") {
					let r = dp(n), a = dp(i);
					r && a ? t[e] = Cm(n, i) : r ? t[e] = Cm(n) : a && (t[e] = Cm(i));
				} else if (e === "style") {
					let r = typeof n == "object", a = typeof i == "object", o = typeof n == "string", s = typeof i == "string";
					if (r && a) t[e] = {
						...n,
						...i
					};
					else if (r && s) {
						let r = bm(i);
						t[e] = {
							...n,
							...r
						};
					} else if (o && a) t[e] = {
						...bm(n),
						...i
					};
					else if (o && s) {
						let r = bm(n), a = bm(i);
						t[e] = {
							...r,
							...a
						};
					} else r ? t[e] = n : a ? t[e] = i : o ? t[e] = n : s && (t[e] = i);
				} else t[e] = i === void 0 ? n : i;
			}
			for (let e of Object.getOwnPropertySymbols(r)) {
				let n = t[e], i = r[e];
				t[e] = i === void 0 ? n : i;
			}
		}
	}
	return typeof t.style == "object" && (t.style = th(t.style).replaceAll("\n", " ")), t.hidden === !1 && (t.hidden = void 0, delete t.hidden), t.disabled === !1 && (t.disabled = void 0, delete t.disabled), t;
}
// node_modules/.pnpm/svelte-toolbelt@0.10.7_@sveltejs+kit@3.7.1_@opentelemetry+api@1.9.1_@sveltejs+vite-plug_d66f639b6b3bad254390442cd9763af6/node_modules/svelte-toolbelt/dist/utils/sr-only-styles.js
var ih = {
	position: "absolute",
	width: "1px",
	height: "1px",
	padding: "0",
	margin: "-1px",
	overflow: "hidden",
	clip: "rect(0, 0, 0, 0)",
	whiteSpace: "nowrap",
	borderWidth: "0",
	transform: "translateX(-100%)"
}, ah = th(ih), oh = typeof window < "u" ? window : void 0;
typeof window < "u" && window.document, typeof window < "u" && window.navigator, typeof window < "u" && window.location;
// node_modules/.pnpm/runed@0.35.1_@sveltejs+kit@3.7.1_@opentelemetry+api@1.9.1_@sveltejs+vite-plugin-svelte@_7bfbc94c19bef17744e83908e87dee30/node_modules/runed/dist/internal/utils/dom.js
function sh(e) {
	let t = e.activeElement;
	for (; t?.shadowRoot;) {
		let e = t.shadowRoot.activeElement;
		if (e === t) break;
		t = e;
	}
	return t;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/reactivity/map.js
var ch = class extends Map {
	#e = /* @__PURE__ */ new Map();
	#t = /* @__PURE__ */ j(0);
	#n = /* @__PURE__ */ j(0);
	#r = hs || -1;
	constructor(e) {
		if (super(), e) {
			for (var [t, n] of e) super.set(t, n);
			this.#n.v = super.size;
		}
	}
	#i(e) {
		return hs === this.#r ? /* @__PURE__ */ j(e) : xr(e);
	}
	has(e) {
		var t = this.#e, n = t.get(e);
		if (n === void 0) {
			if (super.has(e)) n = this.#i(0), t.set(e, n);
			else return V(this.#t), !1;
		}
		return V(n), !0;
	}
	forEach(e, t) {
		V(this.#t), super.forEach(e, t);
	}
	get(e) {
		var t = this.#e, n = t.get(e);
		if (n === void 0) {
			if (super.has(e)) n = this.#i(0), t.set(e, n);
			else {
				V(this.#t);
				return;
			}
		}
		return V(n), super.get(e);
	}
	getOrInsert(e, t) {
		return super.has(e) || this.set(e, t), this.get(e);
	}
	getOrInsertComputed(e, t) {
		if (typeof t != "function") throw TypeError("callback must be a function");
		return super.has(e) || (Cr(this.#t), e === 0 && (e = 0), this.set(e, t(e))), this.get(e);
	}
	set(e, t) {
		var n = this.#e.get(e), r = super.get(e), i = super.has(e);
		Cr(this.#t);
		var a = super.set(e, t);
		return i && r === t || (i ? n !== void 0 && ei(n) : wr(this.#n, super.size), ei(this.#t)), a;
	}
	delete(e) {
		var t = this.#e, n = t.get(e);
		Cr(this.#t);
		var r = super.delete(e);
		return r && (n !== void 0 && (t.delete(e), wr(n, -1)), wr(this.#n, super.size), ei(this.#t)), r;
	}
	clear() {
		if (Cr(this.#t), super.size !== 0) {
			super.clear();
			var e = this.#e;
			wr(this.#n, 0);
			for (var t of e.values()) wr(t, -1);
			e.clear(), ei(this.#t);
		}
	}
	keys() {
		return V(this.#n), super.keys();
	}
	values() {
		return V(this.#t), super.values();
	}
	entries() {
		return V(this.#t), super.entries();
	}
	[Symbol.iterator]() {
		return this.entries();
	}
	get size() {
		return V(this.#n), super.size;
	}
}, lh = class {
	#e;
	#t;
	constructor(e, t) {
		this.#e = e, this.#t = Tl(t);
	}
	get current() {
		return this.#t(), this.#e();
	}
}, uh = /\(.+\)/, dh = /* @__PURE__ */ new Set([
	"all",
	"print",
	"screen",
	"and",
	"or",
	"not",
	"only"
]), fh = class extends lh {
	constructor(e, t) {
		let n = uh.test(e) || e.split(/[\s,]+/).some((e) => dh.has(e.toLowerCase())) ? e : `(${e})`, r = typeof window < "u" ? window.matchMedia(n) : null;
		super(() => r === null ? t ?? !1 : r.matches, (e) => {
			if (r !== null) return ul(r, "change", e);
		});
	}
};
new class {
	#e;
	#t;
	constructor(e = {}) {
		let { window: t = oh, document: n = t?.document } = e;
		t !== void 0 && (this.#e = n, this.#t = Tl((e) => {
			let n = ul(t, "focusin", e), r = ul(t, "focusout", e);
			return () => {
				n(), r();
			};
		}));
	}
	get current() {
		return this.#t?.(), this.#e ? sh(this.#e) : null;
	}
}();
// node_modules/.pnpm/runed@0.35.1_@sveltejs+kit@3.7.1_@opentelemetry+api@1.9.1_@sveltejs+vite-plugin-svelte@_7bfbc94c19bef17744e83908e87dee30/node_modules/runed/dist/utilities/context/context.js
var ph = class {
	#e;
	#t;
	constructor(e) {
		this.#e = e, this.#t = Symbol(e);
	}
	get key() {
		return this.#t;
	}
	exists() {
		return bt(this.#t);
	}
	get() {
		let e = vt(this.#t);
		if (e === void 0) throw Error(`Context "${this.#e}" not found`);
		return e;
	}
	getOr(e) {
		let t = vt(this.#t);
		return t === void 0 ? e : t;
	}
	set(e) {
		return yt(this.#t, e);
	}
};
// node_modules/.pnpm/runed@0.35.1_@sveltejs+kit@3.7.1_@opentelemetry+api@1.9.1_@sveltejs+vite-plugin-svelte@_7bfbc94c19bef17744e83908e87dee30/node_modules/runed/dist/utilities/watch/watch.svelte.js
function mh(e, t) {
	switch (e) {
		case "post":
			L(t);
			break;
		case "pre": va(t);
	}
}
function hh(e, t, n, r = {}) {
	let { lazy: i = !1 } = r, a = !i, o = Array.isArray(e) ? [] : void 0;
	mh(t, () => {
		let t = Array.isArray(e) ? e.map((e) => e()) : e();
		if (!a) {
			a = !0, o = t;
			return;
		}
		let r = H(() => n(t, o));
		return o = t, r;
	});
}
function gh(e, t, n) {
	hh(e, "post", t, n);
}
gh.pre = function(e, t, n) {
	hh(e, "pre", t, n);
};
// node_modules/.pnpm/runed@0.35.1_@sveltejs+kit@3.7.1_@opentelemetry+api@1.9.1_@sveltejs+vite-plugin-svelte@_7bfbc94c19bef17744e83908e87dee30/node_modules/runed/dist/internal/utils/get.js
function _h(e) {
	return function(e) {
		return typeof e == "function";
	}(e) ? e() : e;
}
// node_modules/.pnpm/runed@0.35.1_@sveltejs+kit@3.7.1_@opentelemetry+api@1.9.1_@sveltejs+vite-plugin-svelte@_7bfbc94c19bef17744e83908e87dee30/node_modules/runed/dist/utilities/element-size/element-size.svelte.js
var vh = class {
	#e = {
		width: 0,
		height: 0
	};
	#t = !1;
	#n;
	#r;
	#i;
	#a = /* @__PURE__ */ A(() => (V(this.#s)?.(), this.getSize().width));
	#o = /* @__PURE__ */ A(() => (V(this.#s)?.(), this.getSize().height));
	#s = /* @__PURE__ */ A(() => {
		let e = _h(this.#r);
		if (e) return Tl((t) => {
			if (!this.#i) return;
			let n = new this.#i.ResizeObserver((e) => {
				this.#t = !0;
				for (let t of e) {
					let e = this.#n.box === "content-box" ? t.contentBoxSize : t.borderBoxSize, n = Array.isArray(e) ? e : [e];
					this.#e.width = n.reduce((e, t) => Math.max(e, t.inlineSize), 0), this.#e.height = n.reduce((e, t) => Math.max(e, t.blockSize), 0);
				}
				t();
			});
			return n.observe(e), () => {
				this.#t = !1, n.disconnect();
			};
		});
	});
	constructor(e, t = { box: "border-box" }) {
		this.#i = t.window ?? oh, this.#n = t, this.#r = e, this.#e = {
			width: 0,
			height: 0
		};
	}
	calculateSize() {
		let e = _h(this.#r);
		if (!e || !this.#i) return;
		let t = e.offsetWidth, n = e.offsetHeight;
		if (this.#n.box === "border-box") return {
			width: t,
			height: n
		};
		let r = this.#i.getComputedStyle(e), i = parseFloat(r.paddingLeft) + parseFloat(r.paddingRight), a = parseFloat(r.paddingTop) + parseFloat(r.paddingBottom), o = parseFloat(r.borderLeftWidth) + parseFloat(r.borderRightWidth), s = parseFloat(r.borderTopWidth) + parseFloat(r.borderBottomWidth);
		return {
			width: t - i - o,
			height: n - a - s
		};
	}
	getSize() {
		return this.#t ? this.#e : this.calculateSize() ?? this.#e;
	}
	get current() {
		return V(this.#s)?.(), this.getSize();
	}
	get width() {
		return V(this.#a);
	}
	get height() {
		return V(this.#o);
	}
};
// node_modules/.pnpm/svelte-toolbelt@0.10.7_@sveltejs+kit@3.7.1_@opentelemetry+api@1.9.1_@sveltejs+vite-plug_d66f639b6b3bad254390442cd9763af6/node_modules/svelte-toolbelt/dist/utils/on-destroy-effect.svelte.js
function yh(e) {
	L(() => () => {
		e();
	});
}
// node_modules/.pnpm/svelte-toolbelt@0.10.7_@sveltejs+kit@3.7.1_@opentelemetry+api@1.9.1_@sveltejs+vite-plug_d66f639b6b3bad254390442cd9763af6/node_modules/svelte-toolbelt/dist/utils/after-tick.js
function bh(e) {
	yc().then(e);
}
// node_modules/.pnpm/svelte-toolbelt@0.10.7_@sveltejs+kit@3.7.1_@opentelemetry+api@1.9.1_@sveltejs+vite-plug_d66f639b6b3bad254390442cd9763af6/node_modules/svelte-toolbelt/dist/utils/dom.js
var xh = 1, Sh = 9, Ch = 11;
function wh(e) {
	return lp(e) && e.nodeType === xh && typeof e.nodeName == "string";
}
function Th(e) {
	return lp(e) && e.nodeType === Sh;
}
function Eh(e) {
	return lp(e) && e.nodeType !== void 0 && e.nodeType === Ch && "host" in e;
}
function eg(e, t) {
	if (!e || !t || !wh(e) || !wh(t)) return !1;
	let n = t.getRootNode?.();
	if (e === t || e.contains(t)) return !0;
	if (n && Eh(n)) {
		let n = t;
		for (; n;) {
			if (e === n) return !0;
			n = n.parentNode || n.host;
		}
	}
	return !1;
}
function tg(e) {
	return Th(e) ? e : lp(e) && e.constructor?.name === "VisualViewport" ? e.document : e?.ownerDocument ?? document;
}
function ng(e) {
	return Eh(e) ? ng(e.host) : Th(e) ? e.defaultView ?? window : wh(e) ? e.ownerDocument?.defaultView ?? window : window;
}
function rg(e) {
	let t = e.activeElement;
	for (; t?.shadowRoot;) {
		let e = t.shadowRoot.activeElement;
		if (e === t) break;
		t = e;
	}
	return t;
}
// node_modules/.pnpm/svelte-toolbelt@0.10.7_@sveltejs+kit@3.7.1_@opentelemetry+api@1.9.1_@sveltejs+vite-plug_d66f639b6b3bad254390442cd9763af6/node_modules/svelte-toolbelt/dist/utils/dom-context.svelte.js
var ig = class {
	element;
	#e = /* @__PURE__ */ A(() => this.element.current ? this.element.current.getRootNode() ?? document : document);
	get root() {
		return V(this.#e);
	}
	set root(e) {
		M(this.#e, e);
	}
	constructor(e) {
		this.element = typeof e == "function" ? X(e) : e;
	}
	getDocument = () => tg(this.root);
	getWindow = () => this.getDocument().defaultView ?? window;
	getActiveElement = () => rg(this.root);
	isActiveElement = (e) => e === this.getActiveElement();
	getElementById(e) {
		return this.root.getElementById(e);
	}
	querySelector = (e) => this.root ? this.root.querySelector(e) : null;
	querySelectorAll = (e) => this.root ? this.root.querySelectorAll(e) : [];
	setTimeout = (e, t) => this.getWindow().setTimeout(e, t);
	clearTimeout = (e) => this.getWindow().clearTimeout(e);
};
// node_modules/.pnpm/svelte-toolbelt@0.10.7_@sveltejs+kit@3.7.1_@opentelemetry+api@1.9.1_@sveltejs+vite-plug_d66f639b6b3bad254390442cd9763af6/node_modules/svelte-toolbelt/dist/utils/attach-ref.js
function ag(e, t) {
	return { [Symbol(n)]: (n) => mp(e) ? (e.current = n, H(() => t?.(n)), () => {
		"isConnected" in n && n.isConnected || (e.current = null, t?.(null));
	}) : (e(n), H(() => t?.(n)), () => {
		"isConnected" in n && n.isConnected || (e(null), t?.(null));
	}) };
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/internal/attrs.js
function og(e) {
	return e ? "true" : "false";
}
function sg(e) {
	return e ? "true" : void 0;
}
function Q(e) {
	return e ? "" : void 0;
}
function cg(e) {
	return e ? "open" : "closed";
}
function lg(e) {
	return e === "starting" ? { "data-starting-style": "" } : e === "ending" ? { "data-ending-style": "" } : {};
}
var ug = class {
	#e;
	#t;
	attrs;
	constructor(e) {
		this.#e = e.getVariant ? e.getVariant() : null, this.#t = this.#e ? `data-${this.#e}-` : `data-${e.component}-`, this.getAttr = this.getAttr.bind(this), this.selector = this.selector.bind(this), this.attrs = Object.fromEntries(e.parts.map((e) => [e, this.getAttr(e)]));
	}
	getAttr(e, t) {
		return t ? `data-${t}-${e}` : `${this.#t}${e}`;
	}
	selector(e, t) {
		return `[${this.getAttr(e, t)}]`;
	}
};
function dg(e) {
	let t = new ug(e);
	return {
		...t.attrs,
		selector: t.selector,
		getAttr: t.getAttr
	};
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/internal/kbd-constants.js
var fg = "ArrowDown", pg = "ArrowLeft", mg = "ArrowRight", hg = "ArrowUp", gg = "Backspace", _g = class {
	#e;
	#t = null;
	#n = null;
	#r = 0;
	constructor(e) {
		this.#e = e, yh(() => this.#i());
	}
	#i() {
		this.#t !== null && (window.cancelAnimationFrame(this.#t), this.#t = null), this.#n?.disconnect(), this.#n = null, this.#r++;
	}
	run(e) {
		this.#i();
		let t = this.#r, n = () => {
			t === this.#r && this.#a(e);
		}, r = () => {
			if (t !== this.#r) return;
			let i = this.#e.ref.current;
			if (!i) return;
			if (typeof i.getAnimations != "function") {
				this.#a(e);
				return;
			}
			let a = i.getAnimations();
			a.length === 0 ? n() : Promise.all(a.map((e) => e.finished)).then(() => {
				n();
			}).catch(() => {
				t === this.#r && (i.getAnimations().some((e) => e.pending || e.playState !== "finished") ? r() : n());
			});
		}, i = () => {
			this.#t = window.requestAnimationFrame(() => {
				this.#t = null, r();
			});
		};
		this.#e.afterTick.current ? this.#t = window.requestAnimationFrame(() => {
			this.#t = null;
			let e = "data-starting-style", n = this.#e.ref.current;
			n && (n.hasAttribute(e) ? (this.#n = new MutationObserver(() => {
				t === this.#r && (n.hasAttribute(e) || (this.#n?.disconnect(), this.#n = null, i()));
			}), this.#n.observe(n, {
				attributes: !0,
				attributeFilter: [e]
			})) : i());
		}) : i();
	}
	#a(e) {
		let t = this.#r, n = () => {
			t === this.#r && e();
		};
		this.#e.afterTick.current ? bh(n) : n();
	}
}, vg = class {
	#e;
	#t;
	#n;
	#r = /* @__PURE__ */ j(!1);
	#i = /* @__PURE__ */ j(void 0);
	#a = !1;
	#o = null;
	constructor(e) {
		this.#e = e, M(this.#r, N(e.open.current)), this.#t = e.enabled ?? !0, this.#n = new _g({
			ref: this.#e.ref,
			afterTick: this.#e.open
		}), yh(() => this.#s()), gh(() => this.#e.open.current, (e) => {
			!this.#a && (this.#a = !0, e === V(this.#r)) || (this.#s(), !e && this.#e.shouldSkipExitAnimation?.() ? (M(this.#r, !1), M(this.#i, void 0), this.#e.onComplete?.()) : (e && M(this.#r, !0), M(this.#i, N(e ? "starting" : "ending")), e && (this.#o = window.requestAnimationFrame(() => {
				this.#o = null, this.#e.open.current && M(this.#i, void 0);
			})), this.#t ? this.#n.run(() => {
				e === this.#e.open.current && (this.#e.open.current || M(this.#r, !1), M(this.#i, void 0), this.#e.onComplete?.());
			}) : (e || M(this.#r, !1), M(this.#i, void 0), this.#e.onComplete?.())));
		});
	}
	get shouldRender() {
		return V(this.#r);
	}
	get transitionStatus() {
		return V(this.#i);
	}
	#s() {
		this.#o !== null && (window.cancelAnimationFrame(this.#o), this.#o = null);
	}
}, yg = {}, bg = /* @__PURE__ */ new Set(), xg = /* @__PURE__ */ new WeakMap();
function Sg(e, t) {
	if (typeof document > "u") return () => {};
	let n, r, i = !1, a = () => {
		i || (i = !0, n?.(), n = void 0, r &&= (bg.delete(r), void 0), xg.delete(e));
	};
	if (yg.add) n = yg.add(e, t);
	else if (r = new WeakRef(e), bg.add(r), xg.set(e, () => {
		i || (n = yg.add?.(e, t));
	}), bg.size % 500 == 0) for (let e of bg) e.deref() || bg.delete(e);
	try {
		yh(a);
	} catch {}
	return a;
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/internal/noop.js
function $() {}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/internal/create-id.js
function Cg(e, t) {
	return t === void 0 ? `bits-${e}` : `bits-${e}-${t}`;
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/dialog/dialog.svelte.js
var wg = dg({
	component: "dialog",
	parts: [
		"content",
		"trigger",
		"overlay",
		"title",
		"description",
		"close",
		"cancel",
		"action"
	]
}), Tg = new ph("Dialog.Root | AlertDialog.Root"), Eg = class e {
	static create(t) {
		let n = Tg.getOr(null);
		return Tg.set(new e(t, n));
	}
	opts;
	#e = /* @__PURE__ */ j(null);
	get triggerNode() {
		return V(this.#e);
	}
	set triggerNode(e) {
		M(this.#e, N(e));
	}
	#t = /* @__PURE__ */ j(null);
	get contentNode() {
		return V(this.#t);
	}
	set contentNode(e) {
		M(this.#t, N(e));
	}
	#n = /* @__PURE__ */ j(null);
	get overlayNode() {
		return V(this.#n);
	}
	set overlayNode(e) {
		M(this.#n, N(e));
	}
	#r = /* @__PURE__ */ j(null);
	get descriptionNode() {
		return V(this.#r);
	}
	set descriptionNode(e) {
		M(this.#r, N(e));
	}
	#i = /* @__PURE__ */ j(void 0);
	get contentId() {
		return V(this.#i);
	}
	set contentId(e) {
		M(this.#i, N(e));
	}
	#a = /* @__PURE__ */ j(void 0);
	get titleId() {
		return V(this.#a);
	}
	set titleId(e) {
		M(this.#a, N(e));
	}
	#o = /* @__PURE__ */ j(void 0);
	get triggerId() {
		return V(this.#o);
	}
	set triggerId(e) {
		M(this.#o, N(e));
	}
	#s = /* @__PURE__ */ j(void 0);
	get descriptionId() {
		return V(this.#s);
	}
	set descriptionId(e) {
		M(this.#s, N(e));
	}
	#c = /* @__PURE__ */ j(null);
	get cancelNode() {
		return V(this.#c);
	}
	set cancelNode(e) {
		M(this.#c, N(e));
	}
	#l = /* @__PURE__ */ j(0);
	get nestedOpenCount() {
		return V(this.#l);
	}
	set nestedOpenCount(e) {
		M(this.#l, N(e));
	}
	depth;
	parent;
	contentPresence;
	overlayPresence;
	constructor(e, t) {
		this.opts = e, this.parent = t, this.depth = t ? t.depth + 1 : 0, this.handleOpen = this.handleOpen.bind(this), this.handleClose = this.handleClose.bind(this), this.contentPresence = new vg({
			ref: X(() => this.contentNode),
			open: this.opts.open,
			enabled: !0,
			onComplete: () => {
				this.opts.onOpenChangeComplete.current(this.opts.open.current);
			}
		}), this.overlayPresence = new vg({
			ref: X(() => this.overlayNode),
			open: this.opts.open,
			enabled: !0
		}), gh(() => this.opts.open.current, (e) => {
			this.parent && (e ? this.parent.incrementNested() : this.parent.decrementNested());
		}, { lazy: !0 }), yh(() => {
			this.opts.open.current && this.parent?.decrementNested();
		}), Sg(this, {
			component: this.opts.variant.current,
			getElements: () => [...this.opts.open.current && this.contentNode ? [this.contentNode] : [], this.triggerNode],
			getState: () => ({ open: this.opts.open.current }),
			getText: () => {
				if (!this.opts.open.current || !this.contentNode) return [];
				let e = this.contentNode.ownerDocument;
				return [this.titleId ? e.getElementById(this.titleId) : null, this.descriptionNode];
			},
			pressTarget: {
				getContainer: () => this.contentNode,
				exposeButtons: !0,
				open: () => this.handleOpen()
			},
			actions: {
				setOpen: (e) => {
					e ? this.handleOpen() : this.handleClose();
				},
				open: () => this.handleOpen(),
				close: () => this.handleClose()
			}
		});
	}
	handleOpen() {
		this.opts.open.current || (this.opts.open.current = !0);
	}
	handleClose() {
		this.opts.open.current && (this.opts.open.current = !1);
	}
	getBitsAttr = (e) => wg.getAttr(e, this.opts.variant.current);
	incrementNested() {
		this.nestedOpenCount++, this.parent?.incrementNested();
	}
	decrementNested() {
		this.nestedOpenCount !== 0 && (this.nestedOpenCount--, this.parent?.decrementNested());
	}
	#u = /* @__PURE__ */ A(() => ({ "data-state": cg(this.opts.open.current) }));
	get sharedProps() {
		return V(this.#u);
	}
	set sharedProps(e) {
		M(this.#u, e);
	}
}, e_ = class e {
	static create(t) {
		return new e(t, Tg.get());
	}
	opts;
	root;
	attachment;
	constructor(e, t) {
		this.opts = e, this.root = t, this.root.titleId = this.opts.id.current, this.attachment = ag(this.opts.ref), gh.pre(() => this.opts.id.current, (e) => {
			this.root.titleId = e;
		});
	}
	#e = /* @__PURE__ */ A(() => ({
		id: this.opts.id.current,
		role: "heading",
		"aria-level": this.opts.level.current,
		[this.root.getBitsAttr("title")]: "",
		...this.root.sharedProps,
		...this.attachment
	}));
	get props() {
		return V(this.#e);
	}
	set props(e) {
		M(this.#e, e);
	}
}, t_ = class e {
	static create(t) {
		return new e(t, Tg.get());
	}
	opts;
	root;
	attachment;
	constructor(e, t) {
		this.opts = e, this.root = t, this.root.descriptionId = this.opts.id.current, this.attachment = ag(this.opts.ref, (e) => {
			this.root.descriptionNode = e;
		}), gh.pre(() => this.opts.id.current, (e) => {
			this.root.descriptionId = e;
		});
	}
	#e = /* @__PURE__ */ A(() => ({
		id: this.opts.id.current,
		[this.root.getBitsAttr("description")]: "",
		...this.root.sharedProps,
		...this.attachment
	}));
	get props() {
		return V(this.#e);
	}
	set props(e) {
		M(this.#e, e);
	}
}, n_ = class e {
	static create(t) {
		return new e(t, Tg.get());
	}
	opts;
	root;
	attachment;
	constructor(e, t) {
		this.opts = e, this.root = t, this.attachment = ag(this.opts.ref, (e) => {
			this.root.contentNode = e, this.root.contentId = e?.id;
		});
	}
	#e = /* @__PURE__ */ A(() => ({ open: this.root.opts.open.current }));
	get snippetProps() {
		return V(this.#e);
	}
	set snippetProps(e) {
		M(this.#e, e);
	}
	#t = /* @__PURE__ */ A(() => ({
		id: this.opts.id.current,
		role: this.root.opts.variant.current === "alert-dialog" ? "alertdialog" : "dialog",
		"aria-modal": "true",
		"aria-describedby": this.root.descriptionId,
		"aria-labelledby": this.root.titleId,
		[this.root.getBitsAttr("content")]: "",
		style: {
			pointerEvents: "auto",
			outline: this.root.opts.variant.current === "alert-dialog" ? "none" : void 0,
			"--bits-dialog-depth": this.root.depth,
			"--bits-dialog-nested-count": this.root.nestedOpenCount,
			contain: "layout style"
		},
		tabindex: this.root.opts.variant.current === "alert-dialog" ? -1 : void 0,
		"data-nested-open": Q(this.root.nestedOpenCount > 0),
		"data-nested": Q(this.root.parent !== null),
		...lg(this.root.contentPresence.transitionStatus),
		...this.root.sharedProps,
		...this.attachment
	}));
	get props() {
		return V(this.#t);
	}
	set props(e) {
		M(this.#t, e);
	}
	get shouldRender() {
		return this.root.contentPresence.shouldRender;
	}
}, r_ = class e {
	static create(t) {
		return new e(t, Tg.get());
	}
	opts;
	root;
	attachment;
	constructor(e, t) {
		this.opts = e, this.root = t, this.attachment = ag(this.opts.ref, (e) => this.root.overlayNode = e);
	}
	#e = /* @__PURE__ */ A(() => ({ open: this.root.opts.open.current }));
	get snippetProps() {
		return V(this.#e);
	}
	set snippetProps(e) {
		M(this.#e, e);
	}
	#t = /* @__PURE__ */ A(() => ({
		id: this.opts.id.current,
		[this.root.getBitsAttr("overlay")]: "",
		style: {
			pointerEvents: "auto",
			"--bits-dialog-depth": this.root.depth,
			"--bits-dialog-nested-count": this.root.nestedOpenCount
		},
		"data-nested-open": Q(this.root.nestedOpenCount > 0),
		"data-nested": Q(this.root.parent !== null),
		...lg(this.root.overlayPresence.transitionStatus),
		...this.root.sharedProps,
		...this.attachment
	}));
	get props() {
		return V(this.#t);
	}
	set props(e) {
		M(this.#t, e);
	}
	get shouldRender() {
		return this.root.overlayPresence.shouldRender;
	}
}, i_ = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"id",
	"ref",
	"child",
	"children",
	"level"
]), a_ = /* @__PURE__ */ U("<div><!></div>");
function o_(e, t) {
	let n = wl();
	O(t, !0);
	let r = Y(t, "id", 19, () => Cg(n)), i = Y(t, "ref", 15, null), a = Y(t, "level", 3, 2), o = /* @__PURE__ */ yf(t, i_), s = e_.create({
		id: X(() => r()),
		level: X(() => a()),
		ref: X(() => i(), (e) => i(e))
	}), c = /* @__PURE__ */ A(() => Z(o, s.props));
	var l = W(), u = F(l), d = (e) => {
		var n = W();
		K(F(n), () => t.child, () => ({ props: V(c) })), G(e, n);
	}, f = (e) => {
		var n = a_();
		J(n, () => ({ ...V(c) })), K(P(n), () => t.children ?? g), D(n), G(e, n);
	};
	q(u, (e) => {
		t.child ? e(d) : e(f, -1);
	}), G(e, l), k();
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/utilities/portal/portal-consumer.svelte
function s_(e, t) {
	var n = W();
	pu(F(n), () => t.children, (e) => {
		var n = W();
		K(F(n), () => t.children ?? g), G(e, n);
	}), G(e, n);
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/internal/is.js
var c_ = typeof document < "u", l_ = c_ && window?.navigator?.userAgent && (/iP(ad|hone|od)/.test(window.navigator.userAgent) || window?.navigator?.maxTouchPoints > 2 && /iPad|Macintosh/.test(window?.navigator.userAgent));
function u_(e) {
	return e instanceof HTMLElement;
}
function d_(e) {
	return e instanceof Element;
}
function f_(e) {
	return e instanceof Element || e instanceof SVGElement;
}
function p_(e) {
	return e === null;
}
function m_(e) {
	return e.pointerType === "touch";
}
function h_(e) {
	return e !== null;
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/utilities/config/bits-config.js
var g_ = new ph("BitsConfig"), __ = class {
	opts;
	constructor(e, t) {
		let n = v_(e, t);
		this.opts = {
			dir: n((e) => e.dir),
			defaultPortalTo: n((e) => e.defaultPortalTo),
			defaultLocale: n((e) => e.defaultLocale)
		};
	}
};
function v_(e, t) {
	return (n) => X(() => {
		let r = n(t)?.current;
		if (r !== void 0) return r;
		if (e !== null) return n(e.opts)?.current;
	});
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/utilities/config/prop-resolvers.js
function y_(e, t) {
	return (n) => {
		let r = function() {
			let e = new __(null, {});
			return g_.getOr(e).opts;
		}();
		return X(() => {
			let i = n();
			if (i !== void 0) return i;
			let a = e(r).current;
			return a === void 0 ? t : a;
		});
	};
}
var b_ = y_((e) => e.defaultLocale, "en"), x_ = y_((e) => e.defaultPortalTo, "body"), S_ = y_((e) => e.dir, "ltr");
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/utilities/portal/portal.svelte
function C_(e, t) {
	O(t, !0);
	let n = x_(() => t.to), r = ht(gt, "getAllContexts"), i = /* @__PURE__ */ A(() => !c_ || t.disabled ? null : typeof n.current == "string" ? document.querySelector(n.current) : n.current), a;
	function o() {
		a &&= (su(a), null);
	}
	gh([() => V(i), () => t.disabled], ([e, n]) => {
		if (!e || n) o();
		else return a = ru(s_, {
			target: e,
			props: { children: t.children },
			context: r
		}), () => {
			o();
		};
	});
	var s = W(), c = F(s), l = (e) => {
		var n = W();
		K(F(n), () => t.children ?? g), G(e, n);
	};
	q(c, (e) => {
		t.disabled && e(l);
	}), G(e, s), k();
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/internal/events.js
var w_ = /* @__PURE__ */ new WeakMap();
function T_(e, t = e.composedPath()) {
	w_.set(e, t);
}
function E_(e) {
	return w_.get(e) ?? e.composedPath();
}
function e1(e, t) {
	return t ? f_(e.target) && t.contains(e.target) || E_(e).includes(t) : !1;
}
function t1(e, t) {
	for (let n of E_(e)) if (f_(n) && n.matches(t)) return n;
	return f_(e.target) ? e.target.closest(t) : null;
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/internal/debounce.js
function n1(e, t = 500) {
	let n = null, r = null, i = (...e) => {
		i.destroy(), r = e, n = setTimeout(i.flush, t);
	};
	return i.flush = () => {
		if (r === null) return;
		let t = r;
		i.destroy(), e(...t);
	}, i.destroy = () => {
		n !== null && (clearTimeout(n), n = null), r = null;
	}, i;
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/internal/elements.js
function r1(e, t) {
	return e === t || e.contains(t);
}
function i1(e) {
	return e?.ownerDocument ?? document;
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/menu/context-menu-attributes.js
var a1 = "data-context-menu-trigger", o1 = "data-context-menu-content";
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/utilities/dismissible-layer/use-dismissable-layer.svelte.js
globalThis.bitsDismissableLayers ??= /* @__PURE__ */ new Map();
var s1 = class e {
	static create(t) {
		return new e(t);
	}
	opts;
	#e = $;
	#t = () => !1;
	#n = null;
	#r = gp("close");
	#i = { pointerdown: !1 };
	#a = !1;
	#o = null;
	#s = !1;
	#c = void 0;
	#l = $;
	#u = $;
	#d = !1;
	constructor(e) {
		this.opts = e, va(() => {
			this.#r.current = e.interactOutsideBehavior.current, this.#e = e.onInteractOutside.current, this.#l = e.onFocusOutside.current, this.#t = e.isValidEvent.current, this.#n = e.ref.current;
		});
		let t = $, n = null, r = () => {
			n = null, this.#x(), globalThis.bitsDismissableLayers.delete(this), this.#g.destroy(), this.#u(), t();
		};
		gh([() => this.opts.enabled.current, () => this.opts.ref.current], ([e, i]) => {
			let a = e ? i : null;
			n !== a && (r(), a && (n = a, this.#c = i1(a), globalThis.bitsDismissableLayers.set(this, this.#r), t = this.#p()));
		}), yh(() => {
			this.#d = !0, r();
		});
	}
	#f = (e) => {
		e.defaultPrevented || this.#d || !this.#n || bh(() => {
			this.#d || this.#n && !this.#b(e.target) && e.target && !this.#s && this.#l?.(e);
		});
	};
	#p() {
		let e = this.#c, t = (e) => {
			H(() => {
				this.#g.flush(), this.#_(e), this.#y(e);
			});
		}, n = (e) => {
			e.cancelBubble || e !== this.#o || (this.#v(e), u1(e) ? (this.#g.destroy(), this.#h(e)) : this.#g(e));
		};
		return e.addEventListener("pointerdown", t, !0), e.addEventListener("pointerdown", n), xm(() => e.removeEventListener("pointerdown", t, !0), () => e.removeEventListener("pointerdown", n), ul(e, "focusin", this.#f));
	}
	#m = (e) => {
		let t = e;
		t.defaultPrevented && (t = f1(e)), this.#e(t);
	};
	#h = (e) => {
		if (!this.#n) {
			this.#u();
			return;
		}
		let t = this.#t(e, this.#n) || d1(e, this.#n);
		if (!this.#a || this.#S() || !t) {
			this.#u();
			return;
		}
		let n = e;
		if (n.defaultPrevented && (n = f1(n)), this.#r.current !== "close" && this.#r.current !== "defer-otherwise-close") this.#u();
		else if (u1(e)) {
			this.#u();
			let t = null, n = $, r = (e) => {
				n(), e1(e, this.#n) || this.#m(e);
			};
			n = xm(ul(this.#c, "click", r, { once: !0 }), ul(this.#c, "click", (e) => {
				T_(e), t = setTimeout(() => r(e), 0);
			}, {
				once: !0,
				capture: !0
			}), ul(this.#c, "pointercancel", (t) => {
				t.pointerId === e.pointerId && n();
			}, { capture: !0 }), () => {
				t !== null && clearTimeout(t), t = null;
			}), this.#u = n;
		} else this.#e(n);
	};
	#g = n1(this.#h, 10);
	#_ = (e) => {
		this.#i[e.type] = !0;
	};
	#v = (e) => {
		this.#i[e.type] = !1;
	};
	#y = (e) => {
		this.#o = e, T_(e), this.#n && (this.#a = l1(this));
	};
	#b = (e) => this.#n ? r1(this.#n, e) : !1;
	#x = () => {
		for (let e in this.#i) this.#i[e] = !1;
		this.#a = !1, this.#o = null;
	};
	#S() {
		return Object.values(this.#i).some(Boolean);
	}
	#C = () => {
		this.#s = !0;
	};
	#w = () => {
		this.#s = !1;
	};
	props = {
		onfocuscapture: this.#C,
		onblurcapture: this.#w
	};
};
function c1(e = [...globalThis.bitsDismissableLayers]) {
	return e.findLast(([e, { current: t }]) => t === "close" || t === "ignore");
}
function l1(e) {
	let t = [...globalThis.bitsDismissableLayers], n = c1(t);
	if (n) return n[0] === e;
	let [r] = t[0];
	return r === e;
}
function u1(e) {
	return e.pointerType === "touch" || e.pointerType === "pen" && e.button === 0;
}
function d1(e, t) {
	let n = e.target;
	if (!f_(n)) return !1;
	let r = !!t1(e, `[${a1}]`), i = !!t.closest(`[${o1}]`);
	return "button" in e && e.button > 0 && !r ? !1 : "button" in e && e.button === 0 && r && i ? !0 : r && i ? !1 : i1(n).documentElement.contains(n) && !e1(e, t) && function(e, t) {
		let { clientX: n, clientY: r } = e, i = t.getBoundingClientRect();
		return n < i.left || n > i.right || r < i.top || r > i.bottom;
	}(e, t);
}
function f1(e) {
	let t = e.currentTarget, n = e.target, r;
	r = e instanceof PointerEvent ? new PointerEvent(e.type, e) : new PointerEvent("pointerdown", e);
	let i = !1, a = new Proxy(r, { get: (r, a) => {
		if (a === "currentTarget") return t;
		if (a === "target") return n;
		if (a === "preventDefault") return () => {
			i = !0, typeof r.preventDefault == "function" && r.preventDefault();
		};
		if (a === "defaultPrevented") return i;
		if (a in r) {
			let e = r[a];
			return typeof e == "function" ? e.bind(r) : e;
		}
		let o = e[a];
		return typeof o == "function" ? o.bind(e) : o;
	} });
	return function(e, t) {
		T_(t, E_(e));
	}(e, a), a;
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/utilities/dismissible-layer/dismissible-layer.svelte
function p1(e, t) {
	O(t, !0);
	let n = Y(t, "interactOutsideBehavior", 3, "close"), r = Y(t, "onInteractOutside", 3, $), i = Y(t, "onFocusOutside", 3, $), a = Y(t, "isValidEvent", 3, () => !1), o = s1.create({
		id: X(() => t.id),
		interactOutsideBehavior: X(() => n()),
		onInteractOutside: X(() => r()),
		enabled: X(() => t.enabled),
		onFocusOutside: X(() => i()),
		isValidEvent: X(() => a()),
		ref: H(() => t.ref)
	});
	var s = W();
	K(F(s), () => t.children ?? g, () => ({ props: o.props })), G(e, s), k();
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/utilities/escape-layer/use-escape-layer.svelte.js
globalThis.bitsEscapeLayers ??= /* @__PURE__ */ new Map();
var m1 = class e {
	static create(t) {
		return new e(t);
	}
	opts;
	domContext;
	constructor(e) {
		this.opts = e, this.domContext = new ig(this.opts.ref);
		let t = $;
		gh(() => e.enabled.current, (n) => (n && (globalThis.bitsEscapeLayers.set(this, e.escapeKeydownBehavior), t = this.#e()), () => {
			t(), globalThis.bitsEscapeLayers.delete(this);
		}));
	}
	#e = () => ul(this.domContext.getDocument(), "keydown", this.#t, { passive: !1 });
	#t = (e) => {
		if (e.key !== "Escape" || e.defaultPrevented || !h1(this)) return;
		let t = new KeyboardEvent(e.type, e);
		e.preventDefault();
		let n = this.opts.escapeKeydownBehavior.current;
		(n === "close" || n === "defer-otherwise-close") && this.opts.onEscapeKeydown.current(t);
	};
};
function h1(e) {
	let t = [...globalThis.bitsEscapeLayers], n = t.findLast(([e, { current: t }]) => t === "close" || t === "ignore");
	if (n) return n[0] === e;
	let [r] = t[0];
	return r === e;
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/utilities/escape-layer/escape-layer.svelte
function g1(e, t) {
	O(t, !0);
	let n = Y(t, "escapeKeydownBehavior", 3, "close"), r = Y(t, "onEscapeKeydown", 3, $);
	m1.create({
		escapeKeydownBehavior: X(() => n()),
		onEscapeKeydown: X(() => r()),
		enabled: X(() => t.enabled),
		ref: H(() => t.ref)
	});
	var i = W();
	K(F(i), () => t.children ?? g), G(e, i), k();
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/utilities/focus-scope/focus-scope-manager.js
var _1 = class e {
	static instance;
	#e = gp([]);
	#t = /* @__PURE__ */ new WeakMap();
	#n = /* @__PURE__ */ new WeakMap();
	static getInstance() {
		return this.instance ||= new e(), this.instance;
	}
	register(e) {
		let t = this.getActive();
		t && t !== e && t.pause();
		let n = rg(document);
		n && n !== document.body && this.#n.set(e, n), this.#e.current = this.#e.current.filter((t) => t !== e), this.#e.current.unshift(e), e.resume();
	}
	unregister(e) {
		this.#e.current = this.#e.current.filter((t) => t !== e);
		let t = this.getActive();
		t && t.resume();
	}
	getActive() {
		return this.#e.current[0];
	}
	setFocusMemory(e, t) {
		this.#t.set(e, t);
	}
	getFocusMemory(e) {
		return this.#t.get(e);
	}
	isActiveScope(e) {
		return this.getActive() === e;
	}
	isTrapOwner(e) {
		if (!e.trapping) return !1;
		for (let t of this.#e.current) {
			if (t === e) return !0;
			if (t.trapping) return !1;
		}
		return !1;
	}
	getChildScopes(e) {
		let t = this.#e.current, n = t.indexOf(e);
		return n === -1 ? [] : t.slice(0, n).reverse();
	}
	setPreFocusMemory(e, t) {
		this.#n.set(e, t);
	}
	getPreFocusMemory(e) {
		return this.#n.get(e);
	}
	clearPreFocusMemory(e) {
		this.#n.delete(e);
	}
}, v1 = [
	"input:not([inert]):not([inert] *)",
	"select:not([inert]):not([inert] *)",
	"textarea:not([inert]):not([inert] *)",
	"a[href]:not([inert]):not([inert] *)",
	"area[href]:not([inert]):not([inert] *)",
	"button:not([inert]):not([inert] *)",
	"[tabindex]:not(slot):not([inert]):not([inert] *)",
	"audio[controls]:not([inert]):not([inert] *)",
	"video[controls]:not([inert]):not([inert] *)",
	"[contenteditable]:not([contenteditable=\"false\"]):not([inert]):not([inert] *)",
	"details>summary:first-of-type:not([inert]):not([inert] *)",
	"details:not([inert]):not([inert] *)"
], y1 = /* #__PURE__ */ v1.join(","), b1 = typeof Element > "u", x1 = b1 ? function() {} : Element.prototype.matches || Element.prototype.msMatchesSelector || Element.prototype.webkitMatchesSelector, S1 = !b1 && Element.prototype.getRootNode ? function(e) {
	return e == null || e.getRootNode == null ? void 0 : e.getRootNode();
} : function(e) {
	return e?.ownerDocument;
}, C1 = function(e, t) {
	t === void 0 && (t = !0);
	var n = e == null || e.getAttribute == null ? void 0 : e.getAttribute("inert");
	return n === "" || n === "true" || t && e && (typeof e.closest == "function" ? e.closest("[inert]") : C1(e.parentNode));
}, w1 = function(e) {
	var t, n = e == null || e.getAttribute == null || (t = e.getAttribute("contenteditable")) == null ? void 0 : t.toLowerCase();
	return n === "" || n === "true" || n === "plaintext-only";
}, T1 = function(e, t, n) {
	if (C1(e)) return [];
	var r = Array.prototype.slice.apply(e.querySelectorAll(y1));
	return t && x1.call(e, y1) && r.unshift(e), r = r.filter(n);
}, E1 = function(e, t, n) {
	for (var r = [], i = Array.from(e); i.length;) {
		var a = i.shift();
		if (!C1(a, !1)) {
			if (a.tagName === "SLOT") {
				var o = a.assignedElements(), s = E1(o.length ? o : a.children, !0, n);
				n.flatten ? r.push.apply(r, s) : r.push({
					scopeParent: a,
					candidates: s
				});
			} else {
				x1.call(a, y1) && n.filter(a) && (t || !e.includes(a)) && r.push(a);
				var c = a.shadowRoot || typeof n.getShadowRoot == "function" && n.getShadowRoot(a), l = !C1(c, !1) && (!n.shadowRootFilter || n.shadowRootFilter(a));
				if (c && l) {
					var u = E1(c === !0 ? a.children : c.children, !0, n);
					n.flatten ? r.push.apply(r, u) : r.push({
						scopeParent: a,
						candidates: u
					});
				} else i.unshift.apply(i, a.children);
			}
		}
	}
	return r;
}, e0 = function(e) {
	return !isNaN(parseInt(e.getAttribute("tabindex"), 10));
}, t0 = function(e) {
	if (!e) throw Error("No node provided");
	return e.tabIndex < 0 && (/^(AUDIO|VIDEO|DETAILS)$/.test(e.tagName) || w1(e)) && !e0(e) ? 0 : e.tabIndex;
}, n0 = function(e, t) {
	var n = t0(e);
	return n < 0 && t && !e0(e) ? 0 : n;
}, r0 = function(e, t) {
	return e.tabIndex === t.tabIndex ? e.documentOrder - t.documentOrder : e.tabIndex - t.tabIndex;
}, i0 = function(e) {
	return e.tagName === "INPUT";
}, a0 = function(e) {
	return i0(e) && e.type === "hidden";
}, o0 = function(e) {
	return e.tagName === "DETAILS" && Array.prototype.slice.apply(e.children).some(function(e) {
		return e.tagName === "SUMMARY";
	});
}, s0 = function(e, t) {
	for (var n = 0; n < e.length; n++) if (e[n].checked && e[n].form === t) return e[n];
}, c0 = function(e) {
	if (!e.name) return !0;
	var t = e.form || S1(e), n = function(e) {
		return t.querySelectorAll("input[type=\"radio\"][name=\"" + e + "\"]");
	}, r;
	if (typeof window < "u" && window.CSS !== void 0 && typeof window.CSS.escape == "function") r = n(window.CSS.escape(e.name));
	else try {
		r = n(e.name);
	} catch (e) {
		return console.error("Looks like you have a radio button with a name attribute containing invalid CSS selector characters and need the CSS.escape polyfill: %s", e.message), !1;
	}
	var i = s0(r, e.form);
	return !i || i === e;
}, l0 = function(e) {
	return i0(e) && e.type === "radio";
}, u0 = function(e) {
	return l0(e) && !c0(e);
}, d0 = function(e) {
	var t = e.getBoundingClientRect(), n = t.width, r = t.height;
	return n === 0 && r === 0;
}, f0 = function(e, t) {
	var n = t.displayCheck, r = t.getShadowRoot;
	if (n === "full-native" && "checkVisibility" in e) return !e.checkVisibility({
		checkOpacity: !1,
		opacityProperty: !1,
		contentVisibilityAuto: !0,
		visibilityProperty: !0,
		checkVisibilityCSS: !0
	});
	var i = getComputedStyle(e).visibility;
	if (i === "hidden" || i === "collapse") return !0;
	var a = x1.call(e, "details>summary:first-of-type") ? e.parentElement : e;
	if (x1.call(a, "details:not([open]) *")) return !0;
	if (!n || n === "full" || n === "full-native" || n === "legacy-full") {
		if (typeof r == "function") {
			for (var o = e; e;) {
				var s = e.parentElement, c = S1(e);
				if (s && !s.shadowRoot && r(s) === !0) return d0(e);
				e = e.assignedSlot ? e.assignedSlot : !s && c !== e.ownerDocument ? c.host : s;
			}
			e = o;
		}
		if (e.isConnected) return !e.getClientRects().length;
		if (n !== "legacy-full") return !0;
	} else if (n === "non-zero-area") return d0(e);
	return !1;
}, p0 = function(e) {
	if (/^(INPUT|BUTTON|SELECT|TEXTAREA)$/.test(e.tagName)) for (var t = e.parentElement; t;) {
		if (t.tagName === "FIELDSET" && t.disabled) {
			for (var n = 0; n < t.children.length; n++) {
				var r = t.children.item(n);
				if (r.tagName === "LEGEND") return x1.call(t, "fieldset[disabled] *") ? !0 : !r.contains(e);
			}
			return !0;
		}
		t = t.parentElement;
	}
	return !1;
}, m0 = function(e, t) {
	return !(t.disabled || a0(t) || f0(t, e) || o0(t) || p0(t));
}, h0 = function(e, t) {
	return !(u0(t) || t0(t) < 0 || !m0(e, t));
}, g0 = function(e) {
	var t = parseInt(e.getAttribute("tabindex"), 10);
	return !!(isNaN(t) || t >= 0);
}, _0 = function(e) {
	var t = [], n = [];
	return e.forEach(function(e, r) {
		var i = !!e.scopeParent, a = i ? e.scopeParent : e, o = n0(a, i), s = i ? _0(e.candidates) : a;
		o === 0 ? i ? t.push.apply(t, s) : t.push(a) : n.push({
			documentOrder: r,
			tabIndex: o,
			item: e,
			isScope: i,
			content: s
		});
	}), n.sort(r0).reduce(function(e, t) {
		return t.isScope ? e.push.apply(e, t.content) : e.push(t.content), e;
	}, []).concat(t);
}, v0 = function(e, t) {
	return t ||= {}, _0(t.getShadowRoot ? E1([e], t.includeContainer, {
		filter: h0.bind(null, t),
		flatten: !1,
		getShadowRoot: t.getShadowRoot,
		shadowRootFilter: g0
	}) : T1(e, t.includeContainer, h0.bind(null, t)));
}, y0 = function(e, t) {
	return (t ||= {}).getShadowRoot ? E1([e], t.includeContainer, {
		filter: m0.bind(null, t),
		flatten: !0,
		getShadowRoot: t.getShadowRoot
	}) : T1(e, t.includeContainer, m0.bind(null, t));
}, b0 = function(e, t) {
	if (t ||= {}, !e) throw Error("No node provided");
	return x1.call(e, y1) !== !1 && h0(t, e);
}, x0 = /* #__PURE__ */ v1.concat("iframe:not([inert]):not([inert] *)").join(","), S0 = function(e, t) {
	if (t ||= {}, !e) throw Error("No node provided");
	return x1.call(e, x0) !== !1 && m0(t, e);
};
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/utilities/focus-scope/use-focus-scope.svelte.js
function C0(e, t) {
	let n = t.getRootNode();
	for (; e;) {
		let t = e.getRootNode();
		if (t === n) return e;
		e = t !== e && "host" in t ? t.host : null;
	}
	return null;
}
function w0(e, t) {
	let n = C0(t, e);
	return n !== null && e.contains(n);
}
function T0(e) {
	return v0(e, {
		includeContainer: !1,
		getShadowRoot: !0
	});
}
var E0 = class e {
	#e = !1;
	#t = !1;
	#n = null;
	#r = _1.getInstance();
	#i = [];
	#a;
	constructor(e) {
		this.#a = e;
	}
	get paused() {
		return this.#e;
	}
	get trapping() {
		return this.#t;
	}
	get container() {
		return this.#n;
	}
	pause() {
		this.#e = !0;
	}
	resume() {
		this.#e = !1;
	}
	#o() {
		for (let e of this.#i) e();
		this.#i = [];
	}
	mount(e) {
		this.#n !== e && (this.#n && this.unmount(), this.#n = e, this.#r.register(this), this.#l(), this.#s());
	}
	unmount() {
		this.#n &&= (this.#o(), this.#c(), this.#t = !1, this.#r.unregister(this), this.#r.clearPreFocusMemory(this), null);
	}
	#s() {
		if (!this.#n) return;
		let e = new CustomEvent("focusScope.onOpenAutoFocus", {
			bubbles: !1,
			cancelable: !0
		});
		this.#a.onOpenAutoFocus.current(e), e.defaultPrevented || requestAnimationFrame(() => {
			if (!this.#n || this.#e || !this.#r.isActiveScope(this) || this.#n.contains(C0(rg(this.#n.ownerDocument), this.#n))) return;
			let e = this.#d();
			e ? (e.focus({ preventScroll: !0 }), this.#r.setFocusMemory(this, e)) : this.#n.focus({ preventScroll: !0 });
		});
	}
	#c() {
		let e = new CustomEvent("focusScope.onCloseAutoFocus", {
			bubbles: !1,
			cancelable: !0
		});
		if (this.#a.onCloseAutoFocus.current?.(e), !e.defaultPrevented) {
			let e = this.#r.getPreFocusMemory(this);
			if (e && e.isConnected) try {
				e.focus({ preventScroll: !0 });
			} catch {
				document.body.focus();
			}
		}
	}
	#l() {
		if (!this.#n || !this.#a.trap.current) return;
		this.#t = !0;
		let e = this.#n, t = e.ownerDocument;
		this.#i.push(ul(t, "focusin", (t) => {
			if (!this.#r.isTrapOwner(this)) return;
			let n = t.composedPath()[0], r = C0(n, e);
			if (r !== null && e.contains(r)) this.#r.setFocusMemory(this, r);
			else if (!this.#r.getChildScopes(this).some((e) => e.container && w0(e.container, n))) {
				let n = this.#r.getFocusMemory(this);
				if (n && e.contains(n) && S0(n)) t.preventDefault(), n.focus({ preventScroll: !0 });
				else {
					let t = this.#d(), n = this.#f()[0];
					(t || n || e).focus({ preventScroll: !0 });
				}
			}
		}, { capture: !0 }), ul(t, "keydown", (n) => {
			if (!this.#a.loop || n.key !== "Tab" || n.defaultPrevented || !this.#r.isTrapOwner(this)) return;
			let r = [e];
			for (let e of this.#r.getChildScopes(this)) e.container && !r.some((t) => w0(t, e.container)) && r.push(e.container);
			let i = r.map((e) => ({
				container: e,
				tabbables: T0(e)
			})), a = rg(t), o = i.findIndex((e) => w0(e.container, a));
			if (o === -1) return;
			let { container: s, tabbables: c } = i[o], l = n.shiftKey ? c[0] : c[c.length - 1];
			if (!(c.length === 0 || a === l || n.shiftKey && a === s)) return;
			let u = i.length;
			for (let e = 1; e <= u; e++) {
				let t = i[(o + (n.shiftKey ? u - e : e)) % u].tabbables;
				if (t.length !== 0) {
					n.preventDefault(), (n.shiftKey ? t[t.length - 1] : t[0]).focus();
					return;
				}
			}
		}));
		let n = new MutationObserver(() => {
			let t = this.#r.getFocusMemory(this);
			if (t && !e.contains(t)) {
				let t = this.#d(), n = this.#f()[0], r = t || n;
				r ? (r.focus({ preventScroll: !0 }), this.#r.setFocusMemory(this, r)) : e.focus({ preventScroll: !0 });
			}
		});
		n.observe(e, {
			childList: !0,
			subtree: !0
		}), this.#i.push(() => n.disconnect());
	}
	#u() {
		return this.#n ? T0(this.#n) : [];
	}
	#d() {
		return this.#u()[0] || null;
	}
	#f() {
		return this.#n ? y0(this.#n, {
			includeContainer: !1,
			getShadowRoot: !0
		}) : [];
	}
	static use(t) {
		let n = null;
		return gh([() => t.ref.current, () => t.enabled.current], ([r, i]) => {
			r && i ? (n ||= new e(t)).mount(r) : n &&= (n.unmount(), null);
		}), yh(() => {
			n?.unmount();
		}), { get props() {
			return { tabindex: -1 };
		} };
	}
};
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/utilities/focus-scope/focus-scope.svelte
function ev(e, t) {
	O(t, !0);
	let n = Y(t, "enabled", 3, !1), r = Y(t, "trapFocus", 3, !1), i = Y(t, "loop", 3, !1), a = Y(t, "onCloseAutoFocus", 3, $), o = Y(t, "onOpenAutoFocus", 3, $), s = E0.use({
		enabled: X(() => n()),
		trap: X(() => r()),
		loop: H(() => i()),
		onCloseAutoFocus: X(() => a()),
		onOpenAutoFocus: X(() => o()),
		ref: H(() => t.ref)
	});
	var c = W();
	K(F(c), () => t.focusScope ?? g, () => ({ props: s.props })), G(e, c), k();
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/utilities/text-selection-layer/use-text-selection-layer.svelte.js
var tv = () => {};
globalThis.bitsTextSelectionLayers ??= /* @__PURE__ */ new Map();
var nv = class e {
	static create(t) {
		return new e(t);
	}
	opts;
	domContext;
	#e = $;
	#t = !1;
	#n = tv;
	#r = tv;
	constructor(e) {
		this.opts = e, this.domContext = new ig(e.ref);
		let t = $;
		gh(() => [
			this.opts.enabled.current,
			this.opts.onPointerDown.current,
			this.opts.onPointerUp.current
		], ([e, n, r]) => (this.#t = e, this.#n = n, this.#r = r, e && (globalThis.bitsTextSelectionLayers.set(this, this.opts.enabled), t(), t = this.#i()), () => {
			this.#t = !1, t(), this.#s(), globalThis.bitsTextSelectionLayers.delete(this);
		}));
	}
	#i() {
		return xm(ul(this.domContext.getDocument(), "pointerdown", this.#o), ul(this.domContext.getDocument(), "pointerup", this.#a));
	}
	#a = (e) => {
		this.#s(), e.defaultPrevented || this.#r(e);
	};
	#o = (e) => {
		if (!this.#t) return;
		this.#s();
		let t = this.opts.ref.current, n = e.target;
		u_(t) && u_(n) && ov(this) && eg(t, n) && (this.#n(e), e.defaultPrevented || (this.#e = iv(t, this.domContext.getDocument().body)));
	};
	#s = () => {
		this.#e(), this.#e = $;
	};
}, rv = (e) => e.style.userSelect || e.style.webkitUserSelect;
function iv(e, t) {
	let n = rv(t), r = rv(e);
	return av(t, "none"), av(e, "text"), () => {
		av(t, n), av(e, r);
	};
}
function av(e, t) {
	e.style.userSelect = t, e.style.webkitUserSelect = t;
}
function ov(e) {
	let t = [...globalThis.bitsTextSelectionLayers];
	if (!t.length) return !1;
	let n = t.at(-1);
	return n ? n[0] === e : !1;
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/utilities/text-selection-layer/text-selection-layer.svelte
function sv(e, t) {
	O(t, !0);
	let n = Y(t, "preventOverflowTextSelection", 3, !0), r = Y(t, "onPointerDown", 3, $), i = Y(t, "onPointerUp", 3, $);
	nv.create({
		id: X(() => t.id),
		onPointerDown: X(() => r()),
		onPointerUp: X(() => i()),
		enabled: X(() => t.enabled && n()),
		ref: H(() => t.ref)
	});
	var a = W();
	K(F(a), () => t.children ?? g), G(e, a), k();
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/internal/use-id.js
globalThis.bitsIdCounter ??= { current: 0 };
function cv(e = "bits") {
	return globalThis.bitsIdCounter.current++, `${e}-${globalThis.bitsIdCounter.current}`;
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/internal/shared-state.svelte.js
var lv = class {
	#e;
	#t = 0;
	#n = /* @__PURE__ */ j();
	#r;
	constructor(e) {
		this.#e = e;
	}
	#i() {
		--this.#t, this.#r && this.#t <= 0 && (this.#r(), M(this.#n, void 0), this.#r = void 0);
	}
	get(...e) {
		return this.#t += 1, V(this.#n) === void 0 && (this.#r = ba(() => {
			M(this.#n, N(this.#e(...e)));
		})), L(() => () => {
			this.#i();
		}), V(this.#n);
	}
}, uv = new ch(), dv = /* @__PURE__ */ new Map(), fv = [
	"padding-right",
	"margin-right",
	"overflow",
	"overflow-x",
	"overflow-y",
	"pointer-events",
	"--scrollbar-width"
], pv = null, mv = !1, hv = /* @__PURE__ */ new Set(), gv = null, _v = null, vv = !1;
function yv(e, t, n) {
	e.setProperty(t, n), hv.add(t), t === "overflow" && (hv.add("overflow-x"), hv.add("overflow-y"));
}
var bv = X(() => {
	for (let e of uv.values()) if (e) return !0;
	return !1;
}), xv = X(() => {
	for (let [e, t] of uv) if (t && (dv.get(e)?.() ?? !0)) return !0;
	return !1;
}), Sv = null, Cv = new lv(() => {
	function e(e, t) {
		let n = pv?.get(t);
		n?.value ? e.body.style.setProperty(t, n.value, n.priority) : e.body.style.removeProperty(t);
	}
	function t(t) {
		hv.delete("pointer-events") && e(t, "pointer-events");
	}
	function n() {
		_v !== null && (window.clearTimeout(_v), _v = null);
	}
	function r() {
		if (pv === null && uv.size === 0 && !vv) {
			mv = document.body.hasAttribute("style"), pv = /* @__PURE__ */ new Map();
			for (let e of fv) pv.set(e, {
				value: document.body.style.getPropertyValue(e),
				priority: document.body.style.getPropertyPriority(e)
			});
		}
	}
	return gh(() => bv.current, () => {
		if (!bv.current) return;
		r(), vv = !1;
		let e = getComputedStyle(document.documentElement), t = getComputedStyle(document.body), n = e.scrollbarGutter?.includes("stable") || t.scrollbarGutter?.includes("stable"), i = window.innerWidth - document.documentElement.clientWidth, a = {
			padding: Number.parseInt(t.paddingRight ?? "0", 10) + i,
			margin: Number.parseInt(t.marginRight ?? "0", 10)
		};
		i > 0 && !n && (yv(document.body.style, "padding-right", `${a.padding}px`), yv(document.body.style, "margin-right", `${a.margin}px`), yv(document.body.style, "--scrollbar-width", `${i}px`)), yv(document.body.style, "overflow", "hidden"), l_ && (gv = ul(document, "touchmove", (e) => {
			e.target === document.documentElement && (e.touches.length > 1 || e.preventDefault());
		}, { passive: !1 })), bh(() => {
			xv.current && yv(document.body.style, "pointer-events", "none"), yv(document.body.style, "overflow", "hidden");
		});
	}), gh(() => xv.current, () => {
		bv.current && bh(() => {
			bv.current && (xv.current ? yv(document.body.style, "pointer-events", "none") : t(document));
		});
	}, { lazy: !0 }), yh(() => () => {
		gv?.();
	}), {
		get lockMap() {
			return uv;
		},
		resetBodyStyle: function(t) {
			for (let n of fv) hv.has(n) && e(t, n);
			!mv && t.body.style.length === 0 && t.body.removeAttribute("style"), pv = null, hv.clear(), l_ && gv?.();
		},
		restorePointerEvents: t,
		scheduleCleanupIfNoNewLocks: function(e, t) {
			n(), vv = !0, Sv = Date.now();
			let r = Sv, i = () => {
				_v = null, Sv === r && (Tv(uv) ? vv = !1 : (vv = !1, t()));
			}, a = e === null ? 24 : e;
			_v = window.setTimeout(i, a);
		},
		cancelPendingCleanup: n,
		ensureInitialStyleCaptured: r
	};
}), wv = class {
	#e = cv();
	#t;
	#n = () => null;
	#r;
	locked;
	constructor(e, t = () => null, n = () => !0) {
		this.#t = e, this.#n = t, this.#r = Cv.get(), this.#r && (this.#r.cancelPendingCleanup(), this.#r.ensureInitialStyleCaptured(), dv.set(this.#e, n), this.#r.lockMap.set(this.#e, this.#t ?? !1), this.locked = X(() => this.#r.lockMap.get(this.#e) ?? !1, (e) => this.#r.lockMap.set(this.#e, e)), yh(() => {
			if (this.#r.lockMap.delete(this.#e), dv.delete(this.#e), Tv(this.#r.lockMap)) return;
			let e = this.#n(), t = document;
			this.#r.restorePointerEvents(t), this.#r.scheduleCleanupIfNoNewLocks(e, () => {
				this.#r.resetBodyStyle(t);
			});
		}));
	}
};
function Tv(e) {
	for (let [t, n] of e) if (n) return !0;
	return !1;
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/utilities/scroll-lock/scroll-lock.svelte
function Ev(e, t) {
	O(t, !0);
	let n = Y(t, "preventScroll", 3, !0), r = Y(t, "restoreScrollDelay", 3, null), i = Y(t, "blockPointer", 3, () => !0);
	H(() => {
		n() && new wv(n(), () => r(), i());
	}), k();
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/dialog/components/dialog-overlay.svelte
var ey = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"id",
	"forceMount",
	"child",
	"children",
	"ref"
]), ty = /* @__PURE__ */ U("<div><!></div>");
function ny(e, t) {
	let n = wl();
	O(t, !0);
	let r = Y(t, "id", 19, () => Cg(n)), i = Y(t, "forceMount", 3, !1), a = Y(t, "ref", 15, null), o = /* @__PURE__ */ yf(t, ey), s = r_.create({
		id: X(() => r()),
		ref: X(() => a(), (e) => a(e))
	}), c = /* @__PURE__ */ A(() => Z(o, s.props));
	var l = W(), u = F(l), d = (e) => {
		var n = W(), r = F(n), i = (e) => {
			var n = W(), r = F(n);
			{
				let e = /* @__PURE__ */ A(() => ({
					props: Z(V(c)),
					...s.snippetProps
				}));
				K(r, () => t.child, () => V(e));
			}
			G(e, n);
		}, a = (e) => {
			var n = ty();
			J(n, (e) => ({ ...e }), [() => Z(V(c))]), K(P(n), () => t.children ?? g, () => s.snippetProps), D(n), G(e, n);
		};
		q(r, (e) => {
			t.child ? e(i) : e(a, -1);
		}), G(e, n);
	};
	q(u, (e) => {
		(s.shouldRender || i()) && e(d);
	}), G(e, l), k();
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/dialog/components/dialog-description.svelte
var ry = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"id",
	"children",
	"child",
	"ref"
]), iy = /* @__PURE__ */ U("<div><!></div>");
function ay(e, t) {
	let n = wl();
	O(t, !0);
	let r = Y(t, "id", 19, () => Cg(n)), i = Y(t, "ref", 15, null), a = /* @__PURE__ */ yf(t, ry), o = t_.create({
		id: X(() => r()),
		ref: X(() => i(), (e) => i(e))
	}), s = /* @__PURE__ */ A(() => Z(a, o.props));
	var c = W(), l = F(c), u = (e) => {
		var n = W();
		K(F(n), () => t.child, () => ({ props: V(s) })), G(e, n);
	}, d = (e) => {
		var n = iy();
		J(n, () => ({ ...V(s) })), K(P(n), () => t.children ?? g), D(n), G(e, n);
	};
	q(l, (e) => {
		t.child ? e(u) : e(d, -1);
	}), G(e, c), k();
}
// node_modules/.pnpm/@internationalized+date@3.12.4/node_modules/@internationalized/date/dist/private/utils.mjs
function oy(e, t) {
	return e - t * Math.floor(e / t);
}
// node_modules/.pnpm/@internationalized+date@3.12.4/node_modules/@internationalized/date/dist/private/calendars/GregorianCalendar.mjs
var sy = 1721426;
function cy(e, t, n, r) {
	t = uy(e, t);
	let i = t - 1, a = -2;
	return n <= 2 ? a = 0 : ly(t) && (a = -1), 1721425 + 365 * i + Math.floor(i / 4) - Math.floor(i / 100) + Math.floor(i / 400) + Math.floor((367 * n - 362) / 12 + a + r);
}
function ly(e) {
	return e % 4 == 0 && (e % 100 != 0 || e % 400 == 0);
}
function uy(e, t) {
	return e === "BC" ? 1 - t : t;
}
function dy(e) {
	let t = "AD";
	return e <= 0 && (t = "BC", e = 1 - e), [t, e];
}
var fy = {
	standard: [
		31,
		28,
		31,
		30,
		31,
		30,
		31,
		31,
		30,
		31,
		30,
		31
	],
	leapyear: [
		31,
		29,
		31,
		30,
		31,
		30,
		31,
		31,
		30,
		31,
		30,
		31
	]
}, py = class {
	fromJulianDay(e) {
		let t = e, n = t - sy, r = Math.floor(n / 146097), i = oy(n, 146097), a = Math.floor(i / 36524), o = oy(i, 36524), s = Math.floor(o / 1461), c = oy(o, 1461), l = Math.floor(c / 365), [u, d] = dy(r * 400 + a * 100 + s * 4 + l + +(a !== 4 && l !== 4)), f = t - cy(u, d, 1, 1), p = 2;
		t < cy(u, d, 3, 1) ? p = 0 : ly(d) && (p = 1);
		let m = Math.floor(((f + p) * 12 + 373) / 367);
		return new n3(u, d, m, t - cy(u, d, m, 1) + 1);
	}
	toJulianDay(e) {
		return cy(e.era, e.year, e.month, e.day);
	}
	getDaysInMonth(e) {
		return fy[ly(e.year) ? "leapyear" : "standard"][e.month - 1];
	}
	getMonthsInYear(e) {
		return 12;
	}
	getDaysInYear(e) {
		return ly(e.year) ? 366 : 365;
	}
	getMaximumMonthsInYear() {
		return 12;
	}
	getMaximumDaysInMonth() {
		return 31;
	}
	getYearsInEra(e) {
		return 9999;
	}
	getEras() {
		return ["BC", "AD"];
	}
	isInverseEra(e) {
		return e.era === "BC";
	}
	balanceDate(e) {
		e.year <= 0 && (e.era = e.era === "BC" ? "AD" : "BC", e.year = 1 - e.year);
	}
	constructor() {
		this.identifier = "gregory";
	}
}, my = {
	"001": 1,
	AD: 1,
	AE: 6,
	AF: 6,
	AI: 1,
	AL: 1,
	AM: 1,
	AN: 1,
	AR: 1,
	AT: 1,
	AU: 1,
	AX: 1,
	AZ: 1,
	BA: 1,
	BE: 1,
	BG: 1,
	BH: 6,
	BM: 1,
	BN: 1,
	BY: 1,
	CH: 1,
	CL: 1,
	CM: 1,
	CN: 1,
	CR: 1,
	CY: 1,
	CZ: 1,
	DE: 1,
	DJ: 6,
	DK: 1,
	DZ: 6,
	EC: 1,
	EE: 1,
	EG: 6,
	ES: 1,
	FI: 1,
	FJ: 1,
	FO: 1,
	FR: 1,
	GB: 1,
	GE: 1,
	GF: 1,
	GP: 1,
	GR: 1,
	HR: 1,
	HU: 1,
	IE: 1,
	IQ: 6,
	IR: 6,
	IS: 1,
	IT: 1,
	JO: 6,
	KG: 1,
	KW: 6,
	KZ: 1,
	LB: 1,
	LI: 1,
	LK: 1,
	LT: 1,
	LU: 1,
	LV: 1,
	LY: 6,
	MC: 1,
	MD: 1,
	ME: 1,
	MK: 1,
	MN: 1,
	MQ: 1,
	MV: 5,
	MY: 1,
	NL: 1,
	NO: 1,
	NZ: 1,
	OM: 6,
	PL: 1,
	QA: 6,
	RE: 1,
	RO: 1,
	RS: 1,
	RU: 1,
	SD: 6,
	SE: 1,
	SI: 1,
	SK: 1,
	SM: 1,
	SY: 6,
	TJ: 1,
	TM: 1,
	TR: 1,
	UA: 1,
	UY: 1,
	UZ: 1,
	VA: 1,
	VN: 1,
	XK: 1
};
// node_modules/.pnpm/@internationalized+date@3.12.4/node_modules/@internationalized/date/dist/private/queries.mjs
function hy(e, t) {
	return t = v2(t, e.calendar), e.era === t.era && e.year === t.year && e.month === t.month && e.day === t.day;
}
function gy(e, t) {
	return t = v2(t, e.calendar), e = e2(e), t = e2(t), e.era === t.era && e.year === t.year && e.month === t.month;
}
var _y = {
	sun: 0,
	mon: 1,
	tue: 2,
	wed: 3,
	thu: 4,
	fri: 5,
	sat: 6
};
function vy(e, t, n) {
	let r = e.calendar.toJulianDay(e), i = n ? _y[n] : i2(t), a = Math.ceil(r + 1 - i) % 7;
	return a < 0 && (a += 7), a;
}
function yy(e) {
	return g2(function(e) {
		return h2(Date.now(), e);
	}(e));
}
function by(e, t) {
	return e.calendar.toJulianDay(e) - t.calendar.toJulianDay(t);
}
function xy(e, t) {
	return Sy(e) - Sy(t);
}
function Sy(e) {
	return e.hour * 36e5 + e.minute * 6e4 + e.second * 1e3 + e.millisecond;
}
var Cy = null, wy = !1;
function Ty() {
	return Cy ??= new Intl.DateTimeFormat().resolvedOptions().timeZone;
}
function Ey() {
	return wy;
}
function e2(e) {
	return e.subtract({ days: e.day - 1 });
}
var t2 = /* @__PURE__ */ new Map(), n2 = /* @__PURE__ */ new Map();
function r2(e) {
	if (Intl.Locale) {
		let t = t2.get(e);
		return t || (t = new Intl.Locale(e).maximize().region) && t2.set(e, t), t;
	}
	let t = e.split("-")[1];
	return t === "u" ? void 0 : t;
}
function i2(e) {
	let t = n2.get(e);
	if (!t) {
		if (Intl.Locale) {
			let n = new Intl.Locale(e);
			if ("getWeekInfo" in n && (t = n.getWeekInfo())) return n2.set(e, t), t.firstDay;
		}
		let n = r2(e);
		if (e.includes("-fw-")) {
			let n = e.split("-fw-")[1].split("-")[0];
			t = n === "mon" ? { firstDay: 1 } : n === "tue" ? { firstDay: 2 } : n === "wed" ? { firstDay: 3 } : n === "thu" ? { firstDay: 4 } : n === "fri" ? { firstDay: 5 } : n === "sat" ? { firstDay: 6 } : { firstDay: 0 };
		} else t = e.includes("-ca-iso8601") ? { firstDay: 1 } : { firstDay: n && my[n] || 0 };
		n2.set(e, t);
	}
	return t.firstDay;
}
// node_modules/.pnpm/@internationalized+date@3.12.4/node_modules/@internationalized/date/dist/private/conversion.mjs
function a2(e) {
	return e = v2(e, new py()), o2(uy(e.era, e.year), e.month, e.day, e.hour, e.minute, e.second, e.millisecond);
}
function o2(e, t, n, r, i, a, o) {
	let s = /* @__PURE__ */ new Date();
	return s.setUTCHours(r, i, a, o), s.setUTCFullYear(e, t - 1, n), s.getTime();
}
function s2(e, t) {
	if (t === "UTC") return 0;
	if (e > 0 && t === Ty() && !Ey()) return new Date(e).getTimezoneOffset() * -6e4;
	let { year: n, month: r, day: i, hour: a, minute: o, second: s } = l2(e, t);
	return o2(n, r, i, a, o, s, 0) - Math.floor(e / 1e3) * 1e3;
}
var c2 = /* @__PURE__ */ new Map();
function l2(e, t) {
	let n = c2.get(t);
	n || (n = new Intl.DateTimeFormat("en-US", {
		timeZone: t,
		hour12: !1,
		era: "short",
		year: "numeric",
		month: "numeric",
		day: "numeric",
		hour: "numeric",
		minute: "numeric",
		second: "numeric"
	}), c2.set(t, n));
	let r = n.formatToParts(new Date(e)), i = {};
	for (let e of r) e.type !== "literal" && (i[e.type] = e.value);
	return {
		year: i.era === "BC" || i.era === "B" ? -i.year + 1 : +i.year,
		month: +i.month,
		day: +i.day,
		hour: i.hour === "24" ? 0 : +i.hour,
		minute: +i.minute,
		second: +i.second
	};
}
var u2 = 864e5;
function d2(e, t, n, r) {
	return (n === r ? [n] : [n, r]).filter((n) => f2(e, t, n));
}
function f2(e, t, n) {
	let r = l2(n, t);
	return e.year === r.year && e.month === r.month && e.day === r.day && e.hour === r.hour && e.minute === r.minute && e.second === r.second;
}
function p2(e, t, n = "compatible") {
	let r = _2(e);
	if (t === "UTC") return a2(r);
	if (t === Ty() && n === "compatible" && !Ey()) {
		r = v2(r, new py());
		let e = /* @__PURE__ */ new Date(), t = uy(r.era, r.year);
		return e.setFullYear(t, r.month - 1, r.day), e.setHours(r.hour, r.minute, r.second, r.millisecond), e.getTime();
	}
	let i = a2(r), a = s2(i - u2, t), o = s2(i + u2, t), s = d2(r, t, i - a, i - o);
	if (s.length === 1) return s[0];
	if (s.length > 1) switch (n) {
		case "compatible":
		case "earlier": return s[0];
		case "later": return s[s.length - 1];
		case "reject": throw RangeError("Multiple possible absolute times found");
	}
	switch (n) {
		case "earlier": return Math.min(i - a, i - o);
		case "compatible":
		case "later": return Math.max(i - a, i - o);
		case "reject": throw RangeError("No such absolute time found");
	}
}
function m2(e, t, n = "compatible") {
	return new Date(p2(e, t, n));
}
function h2(e, t) {
	let n = s2(e, t), r = new Date(e + n), i = r.getUTCFullYear(), a = r.getUTCMonth() + 1, o = r.getUTCDate(), s = r.getUTCHours(), c = r.getUTCMinutes(), l = r.getUTCSeconds(), u = r.getUTCMilliseconds();
	return new i3(i < 1 ? "BC" : "AD", i < 1 ? -i + 1 : i, a, o, t, n, s, c, l, u);
}
function g2(e) {
	return new n3(e.calendar, e.era, e.year, e.month, e.day);
}
function _2(e, t) {
	let n = 0, r = 0, i = 0, a = 0;
	if ("timeZone" in e) ({hour: n, minute: r, second: i, millisecond: a} = e);
	else if ("hour" in e && !t) return e;
	return t && ({hour: n, minute: r, second: i, millisecond: a} = t), new r3(e.calendar, e.era, e.year, e.month, e.day, n, r, i, a);
}
function v2(e, t) {
	if (function(e, t) {
		return e.isEqual?.(t) ?? t.isEqual?.(e) ?? e.identifier === t.identifier;
	}(e.calendar, t)) return e;
	let n = t.fromJulianDay(e.calendar.toJulianDay(e)), r = e.copy();
	return r.calendar = t, r.era = n.era, r.year = n.year, r.month = n.month, r.day = n.day, e4(r), r;
}
function y2(e, t, n) {
	return e instanceof i3 ? e.timeZone === t ? e : function(e, t) {
		return v2(h2(a2(e) - e.offset, t), e.calendar);
	}(e, t) : h2(p2(e, t, n), t);
}
function b2(e) {
	let t = a2(e) - e.offset;
	return new Date(t);
}
// node_modules/.pnpm/@internationalized+date@3.12.4/node_modules/@internationalized/date/dist/private/manipulation.mjs
var x2 = 36e5;
function S2(e, t) {
	let n = e.copy(), r = "hour" in n ? function(e, t) {
		return e.hour += t.hours || 0, e.minute += t.minutes || 0, e.second += t.seconds || 0, e.millisecond += t.milliseconds || 0, a4(e);
	}(n, t) : 0;
	C2(n, t.years || 0), n.calendar.balanceYearMonth && n.calendar.balanceYearMonth(n, e), n.month += t.months || 0, w2(n), E2(n), n.day += (t.weeks || 0) * 7, n.day += t.days || 0, n.day += r, T2(n), n.calendar.balanceDate && n.calendar.balanceDate(n), n.year < 1 && (n.year = 1, n.month = 1, n.day = 1);
	let i = n.calendar.getYearsInEra(n);
	if (n.year > i) {
		let e = n.calendar.isInverseEra?.(n);
		n.year = i, n.month = e ? 1 : n.calendar.getMonthsInYear(n), n.day = e ? 1 : n.calendar.getDaysInMonth(n);
	}
	n.month < 1 && (n.month = 1, n.day = 1);
	let a = n.calendar.getMonthsInYear(n);
	return n.month > a && (n.month = a, n.day = n.calendar.getDaysInMonth(n)), n.day = Math.max(1, Math.min(n.calendar.getDaysInMonth(n), n.day)), n;
}
function C2(e, t) {
	e.calendar.isInverseEra?.(e) && (t = -t), e.year += t;
}
function w2(e) {
	for (; e.month < 1;) C2(e, -1), e.month += e.calendar.getMonthsInYear(e);
	let t = 0;
	for (; e.month > (t = e.calendar.getMonthsInYear(e));) e.month -= t, C2(e, 1);
}
function T2(e) {
	for (; e.day < 1;) e.month--, w2(e), e.day += e.calendar.getDaysInMonth(e);
	for (; e.day > e.calendar.getDaysInMonth(e);) e.day -= e.calendar.getDaysInMonth(e), e.month++, w2(e);
}
function E2(e) {
	e.month = Math.max(1, Math.min(e.calendar.getMonthsInYear(e), e.month)), e.day = Math.max(1, Math.min(e.calendar.getDaysInMonth(e), e.day));
}
function e4(e) {
	e.calendar.constrainDate && e.calendar.constrainDate(e), e.year = Math.max(1, Math.min(e.calendar.getYearsInEra(e), e.year)), E2(e);
}
function t4(e) {
	let t = {};
	for (let n in e) typeof e[n] == "number" && (t[n] = -e[n]);
	return t;
}
function n4(e, t) {
	return S2(e, t4(t));
}
function r4(e, t) {
	let n = e.copy();
	return t.era != null && (n.era = t.era), t.year != null && (n.year = t.year), t.month != null && (n.month = t.month), t.day != null && (n.day = t.day), e4(n), n;
}
function i4(e, t) {
	let n = e.copy();
	return t.hour != null && (n.hour = t.hour), t.minute != null && (n.minute = t.minute), t.second != null && (n.second = t.second), t.millisecond != null && (n.millisecond = t.millisecond), o4(n), n;
}
function a4(e) {
	e.second += Math.floor(e.millisecond / 1e3), e.millisecond = s4(e.millisecond, 1e3), e.minute += Math.floor(e.second / 60), e.second = s4(e.second, 60), e.hour += Math.floor(e.minute / 60), e.minute = s4(e.minute, 60);
	let t = Math.floor(e.hour / 24);
	return e.hour = s4(e.hour, 24), t;
}
function o4(e) {
	e.millisecond = Math.max(0, Math.min(e.millisecond, 999)), e.second = Math.max(0, Math.min(e.second, 59)), e.minute = Math.max(0, Math.min(e.minute, 59)), e.hour = Math.max(0, Math.min(e.hour, 23));
}
function s4(e, t) {
	let n = e % t;
	return n < 0 && (n += t), n;
}
function c4(e, t, n, r) {
	let i = e.copy();
	switch (t) {
		case "era": {
			let t = e.calendar.getEras(), a = t.indexOf(e.era);
			if (a < 0) throw Error("Invalid era: " + e.era);
			a = u4(a, n, 0, t.length - 1, r?.round), i.era = t[a], e4(i);
			break;
		}
		case "year":
			i.calendar.isInverseEra?.(i) && (n = -n), i.year = u4(e.year, n, -1e400, 9999, r?.round), i.year === -1e400 && (i.year = 1), i.calendar.balanceYearMonth && i.calendar.balanceYearMonth(i, e);
			break;
		case "month":
			i.month = u4(e.month, n, 1, e.calendar.getMonthsInYear(e), r?.round);
			break;
		case "day":
			i.day = u4(e.day, n, 1, e.calendar.getDaysInMonth(e), r?.round);
			break;
		default: throw Error("Unsupported field " + t);
	}
	return e.calendar.balanceDate && e.calendar.balanceDate(i), e4(i), i;
}
function l4(e, t, n, r) {
	let i = e.copy();
	switch (t) {
		case "hour": {
			let t = e.hour, a = 0, o = 23;
			if (r?.hourCycle === 12) {
				let e = t >= 12;
				a = e ? 12 : 0, o = e ? 23 : 11;
			}
			i.hour = u4(t, n, a, o, r?.round);
			break;
		}
		case "minute":
			i.minute = u4(e.minute, n, 0, 59, r?.round);
			break;
		case "second":
			i.second = u4(e.second, n, 0, 59, r?.round);
			break;
		case "millisecond":
			i.millisecond = u4(e.millisecond, n, 0, 999, r?.round);
			break;
		default: throw Error("Unsupported field " + t);
	}
	return i;
}
function u4(e, t, n, r, i = !1) {
	if (i) {
		(e += Math.sign(t)) < n && (e = r);
		let i = Math.abs(t);
		(e = t > 0 ? Math.ceil(e / i) * i : Math.floor(e / i) * i) > r && (e = n);
	} else (e += t) < n ? e = r - (n - e - 1) : e > r && (e = n + (e - r - 1));
	return e;
}
function d4(e, t) {
	let n;
	return n = t.years != null && t.years !== 0 || t.months != null && t.months !== 0 || t.weeks != null && t.weeks !== 0 || t.days != null && t.days !== 0 ? p2(S2(_2(e), {
		years: t.years,
		months: t.months,
		weeks: t.weeks,
		days: t.days
	}), e.timeZone) : a2(e) - e.offset, n += t.milliseconds || 0, n += (t.seconds || 0) * 1e3, n += (t.minutes || 0) * 6e4, n += (t.hours || 0) * 36e5, v2(h2(n, e.timeZone), e.calendar);
}
function f4(e, t) {
	return d4(e, t4(t));
}
function p4(e, t, n, r) {
	switch (t) {
		case "hour": {
			let t = 0, i = 23;
			if (r?.hourCycle === 12) {
				let n = e.hour >= 12;
				t = n ? 12 : 0, i = n ? 23 : 11;
			}
			let a = _2(e), o = v2(i4(a, { hour: t }), new py()), s = [p2(o, e.timeZone, "earlier"), p2(o, e.timeZone, "later")].filter((t) => h2(t, e.timeZone).day === o.day)[0], c = v2(i4(a, { hour: i }), new py()), l = [p2(c, e.timeZone, "earlier"), p2(c, e.timeZone, "later")].filter((t) => h2(t, e.timeZone).day === c.day).pop(), u = a2(e) - e.offset, d = Math.floor(u / x2), f = u % x2;
			return u = u4(d, n, Math.floor(s / x2), Math.floor(l / x2), r?.round) * x2 + f, v2(h2(u, e.timeZone), e.calendar);
		}
		case "minute":
		case "second":
		case "millisecond": return l4(e, t, n, r);
		case "era":
		case "year":
		case "month":
		case "day": return v2(h2(p2(c4(_2(e), t, n, r), e.timeZone), e.timeZone), e.calendar);
		default: throw Error("Unsupported field " + t);
	}
}
function m4(e, t, n) {
	let r = _2(e), i = i4(r4(r, t), t);
	return i.compare(r) === 0 ? e : v2(h2(p2(i, e.timeZone, n), e.timeZone), e.calendar);
}
// node_modules/.pnpm/@internationalized+date@3.12.4/node_modules/@internationalized/date/dist/private/string.mjs
var h4 = /^([+-]\d{6}|\d{4})-(\d{2})-(\d{2})$/, g4 = /^([+-]\d{6}|\d{4})-(\d{2})-(\d{2})(?:T(\d{2}))?(?::(\d{2}))?(?::(\d{2}))?(\.\d+)?$/, _4 = /^([+-]\d{6}|\d{4})-(\d{2})-(\d{2})(?:T(\d{2}))?(?::(\d{2}))?(?::(\d{2}))?(\.\d+)?(?:([+-]\d{2})(?::?(\d{2}))?(?::?(\d{2}))?)?\[(.*?)\]$/, v4 = /^([+-]\d{6}|\d{4})-(\d{2})-(\d{2})(?:T(\d{2}))?(?::(\d{2}))?(?::(\d{2}))?(\.\d+)?(?:(?:([+-]\d{2})(?::?(\d{2}))?)|Z)$/;
function y4(e) {
	let t = e.match(h4);
	if (!t) throw v4.test(e) ? Error(`Invalid ISO 8601 date string: ${e}. Use parseAbsolute() instead.`) : Error("Invalid ISO 8601 date string: " + e);
	let n = new n3(S4(t[1], 0, 9999), S4(t[2], 1, 12), 1);
	return n.day = S4(t[3], 1, n.calendar.getDaysInMonth(n)), n;
}
function b4(e) {
	let t = e.match(g4);
	if (!t) throw v4.test(e) ? Error(`Invalid ISO 8601 date time string: ${e}. Use parseAbsolute() instead.`) : Error("Invalid ISO 8601 date time string: " + e);
	let n = S4(t[1], -9999, 9999), r = new r3(n < 1 ? "BC" : "AD", n < 1 ? -n + 1 : n, S4(t[2], 1, 12), 1, t[4] ? S4(t[4], 0, 23) : 0, t[5] ? S4(t[5], 0, 59) : 0, t[6] ? S4(t[6], 0, 59) : 0, t[7] ? S4(t[7], 0, 1e400) * 1e3 : 0);
	return r.day = S4(t[3], 0, r.calendar.getDaysInMonth(r)), r;
}
function x4(e, t) {
	let n = e.match(_4);
	if (!n) throw Error("Invalid ISO 8601 date time string: " + e);
	let r = S4(n[1], -9999, 9999), i = new i3(r < 1 ? "BC" : "AD", r < 1 ? -r + 1 : r, S4(n[2], 1, 12), 1, n[11], 0, n[4] ? S4(n[4], 0, 23) : 0, n[5] ? S4(n[5], 0, 59) : 0, n[6] ? S4(n[6], 0, 59) : 0, n[7] ? S4(n[7], 0, 1e400) * 1e3 : 0);
	i.day = S4(n[3], 0, i.calendar.getDaysInMonth(i));
	let a = _2(i), o;
	if (n[8]) {
		let e = S4(n[8], -23, 23);
		if (i.offset = Math.sign(e) * (Math.abs(e) * 36e5 + S4(n[9] ?? "0", 0, 59) * 6e4 + S4(n[10] ?? "0", 0, 59) * 1e3), o = a2(i) - i.offset, !function(e, t) {
			let n = a2(e);
			return d2(e, t, n - s2(n - u2, t), n - s2(n + u2, t));
		}(a, i.timeZone).includes(o)) throw Error(`Offset ${E4(i.offset)} is invalid for ${T4(i)} in ${i.timeZone}`);
	} else o = p2(_2(a), i.timeZone, t);
	return h2(o, i.timeZone);
}
function S4(e, t, n) {
	let r = Number(e);
	if (r < t || r > n) throw RangeError(`Value out of range: ${t} <= ${r} <= ${n}`);
	return r;
}
function C4(e) {
	return `${String(e.hour).padStart(2, "0")}:${String(e.minute).padStart(2, "0")}:${String(e.second).padStart(2, "0")}${e.millisecond ? String(e.millisecond / 1e3).slice(1) : ""}`;
}
function w4(e) {
	let t = v2(e, new py()), n;
	return n = t.era === "BC" ? t.year === 1 ? "0000" : "-" + String(Math.abs(1 - t.year)).padStart(6, "00") : String(t.year).padStart(4, "0"), `${n}-${String(t.month).padStart(2, "0")}-${String(t.day).padStart(2, "0")}`;
}
function T4(e) {
	return `${w4(e)}T${C4(e)}`;
}
function E4(e) {
	let t = Math.sign(e) < 0 ? "-" : "+";
	e = Math.abs(e);
	let n = Math.floor(e / 36e5), r = Math.floor(e % 36e5 / 6e4), i = Math.floor(e % 36e5 % 6e4 / 1e3), a = `${t}${String(n).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
	return i !== 0 && (a += `:${String(i).padStart(2, "0")}`), a;
}
function e3(e) {
	return `${T4(e)}${E4(e.offset)}[${e.timeZone}]`;
}
// node_modules/.pnpm/@internationalized+date@3.12.4/node_modules/@internationalized/date/dist/private/CalendarDate.mjs
function t3(e) {
	let t = typeof e[0] == "object" ? e.shift() : new py(), n;
	if (typeof e[0] == "string") n = e.shift();
	else {
		let e = t.getEras();
		n = e[e.length - 1];
	}
	let r = e.shift(), i = e.shift(), a = e.shift();
	return [
		t,
		n,
		r,
		i,
		a
	];
}
var n3 = class e {
	constructor(...e) {
		let [t, n, r, i, a] = t3(e);
		this.calendar = t, this.era = n, this.year = r, this.month = i, this.day = a, e4(this);
	}
	copy() {
		return this.era ? new e(this.calendar, this.era, this.year, this.month, this.day) : new e(this.calendar, this.year, this.month, this.day);
	}
	add(e) {
		return S2(this, e);
	}
	subtract(e) {
		return n4(this, e);
	}
	set(e) {
		return r4(this, e);
	}
	cycle(e, t, n) {
		return c4(this, e, t, n);
	}
	toDate(e) {
		return m2(this, e);
	}
	toString() {
		return w4(this);
	}
	compare(e) {
		return by(this, e);
	}
}, r3 = class e {
	constructor(...e) {
		let [t, n, r, i, a] = t3(e);
		this.calendar = t, this.era = n, this.year = r, this.month = i, this.day = a, this.hour = e.shift() || 0, this.minute = e.shift() || 0, this.second = e.shift() || 0, this.millisecond = e.shift() || 0, e4(this);
	}
	copy() {
		return this.era ? new e(this.calendar, this.era, this.year, this.month, this.day, this.hour, this.minute, this.second, this.millisecond) : new e(this.calendar, this.year, this.month, this.day, this.hour, this.minute, this.second, this.millisecond);
	}
	add(e) {
		return S2(this, e);
	}
	subtract(e) {
		return n4(this, e);
	}
	set(e) {
		return r4(i4(this, e), e);
	}
	cycle(e, t, n) {
		switch (e) {
			case "era":
			case "year":
			case "month":
			case "day": return c4(this, e, t, n);
			default: return l4(this, e, t, n);
		}
	}
	toDate(e, t) {
		return m2(this, e, t);
	}
	toString() {
		return T4(this);
	}
	compare(e) {
		let t = by(this, e);
		return t === 0 ? xy(this, _2(e)) : t;
	}
}, i3 = class e {
	constructor(...e) {
		let [t, n, r, i, a] = t3(e), o = e.shift(), s = e.shift();
		this.calendar = t, this.era = n, this.year = r, this.month = i, this.day = a, this.timeZone = o, this.offset = s, this.hour = e.shift() || 0, this.minute = e.shift() || 0, this.second = e.shift() || 0, this.millisecond = e.shift() || 0, e4(this);
	}
	copy() {
		return this.era ? new e(this.calendar, this.era, this.year, this.month, this.day, this.timeZone, this.offset, this.hour, this.minute, this.second, this.millisecond) : new e(this.calendar, this.year, this.month, this.day, this.timeZone, this.offset, this.hour, this.minute, this.second, this.millisecond);
	}
	add(e) {
		return d4(this, e);
	}
	subtract(e) {
		return f4(this, e);
	}
	set(e, t) {
		return m4(this, e, t);
	}
	cycle(e, t, n) {
		return p4(this, e, t, n);
	}
	toDate() {
		return b2(this);
	}
	toString() {
		return e3(this);
	}
	toAbsoluteString() {
		return this.toDate().toISOString();
	}
	compare(e) {
		return this.toDate().getTime() - y2(e, this.timeZone).toDate().getTime();
	}
}, a3 = /* @__PURE__ */ new Map(), o3 = class {
	constructor(e, t = {}) {
		this.formatter = c3(e, t), this.options = t;
	}
	format(e) {
		return this.formatter.format(e);
	}
	formatToParts(e) {
		return this.formatter.formatToParts(e);
	}
	formatRange(e, t) {
		if (typeof this.formatter.formatRange == "function") return this.formatter.formatRange(e, t);
		if (t < e) throw RangeError("End date must be >= start date");
		return `${this.formatter.format(e)} – ${this.formatter.format(t)}`;
	}
	formatRangeToParts(e, t) {
		if (typeof this.formatter.formatRangeToParts == "function") return this.formatter.formatRangeToParts(e, t);
		if (t < e) throw RangeError("End date must be >= start date");
		let n = this.formatter.formatToParts(e), r = this.formatter.formatToParts(t);
		return [
			...n.map((e) => ({
				...e,
				source: "startRange"
			})),
			{
				type: "literal",
				value: " – ",
				source: "shared"
			},
			...r.map((e) => ({
				...e,
				source: "endRange"
			}))
		];
	}
	resolvedOptions() {
		let e = this.formatter.resolvedOptions();
		return d3() && (this.resolvedHourCycle ||= f3(e.locale, this.options), e.hourCycle = this.resolvedHourCycle, e.hour12 = this.resolvedHourCycle === "h11" || this.resolvedHourCycle === "h12"), e.calendar === "ethiopic-amete-alem" && (e.calendar = "ethioaa"), e;
	}
}, s3 = {
	true: { ja: "h11" },
	false: {}
};
function c3(e, t = {}) {
	if (typeof t.hour12 == "boolean" && (l3 ??= new Intl.DateTimeFormat("en-US", {
		hour: "numeric",
		hour12: !1
	}).format(new Date(2020, 2, 3, 0)) === "24")) {
		t = { ...t };
		let n = s3[String(t.hour12)][e.split("-")[0]], r = t.hour12 ? "h12" : "h23";
		t.hourCycle = n ?? r, delete t.hour12;
	}
	let n = e + (t ? Object.entries(t).sort((e, t) => e[0] < t[0] ? -1 : 1).join() : "");
	if (a3.has(n)) return a3.get(n);
	let r = new Intl.DateTimeFormat(e, t);
	return a3.set(n, r), r;
}
var l3 = null, u3 = null;
function d3() {
	return u3 ??= new Intl.DateTimeFormat("fr", {
		hour: "numeric",
		hour12: !1
	}).resolvedOptions().hourCycle === "h12";
}
function f3(e, t) {
	if (!t.timeStyle && !t.hour) return;
	e = e.replace(/(-u-)?-nu-[a-zA-Z0-9]+/, ""), e += (e.includes("-u-") ? "" : "-u") + "-nu-latn";
	let n = c3(e, {
		...t,
		timeZone: void 0
	}), r = parseInt(n.formatToParts(new Date(2020, 2, 3, 0)).find((e) => e.type === "hour").value, 10), i = parseInt(n.formatToParts(new Date(2020, 2, 3, 23)).find((e) => e.type === "hour").value, 10);
	if (r === 0 && i === 23) return "h23";
	if (r === 24 && i === 23) return "h24";
	if (r === 0 && i === 11) return "h11";
	if (r === 12 && i === 11) return "h12";
	throw Error("Unexpected hour cycle result");
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/internal/date-time/announcer.js
function p3(e) {
	if (!c_ || !e) return null;
	let t = e.querySelector("[data-bits-announcer]"), n = (t) => {
		let n = e.createElement("div");
		return n.role = "log", n.ariaLive = t, n.setAttribute("aria-relevant", "additions"), n;
	};
	if (!u_(t)) {
		let r = e.createElement("div");
		r.style.cssText = ah, r.setAttribute("data-bits-announcer", ""), r.appendChild(n("assertive")), r.appendChild(n("polite")), t = r, e.body.insertBefore(t, e.body.firstChild);
	}
	return { getLog: (e) => {
		if (!u_(t)) return null;
		let n = t.querySelector(`[aria-live="${e}"]`);
		return u_(n) ? n : null;
	} };
}
function m3(e) {
	let t = p3(e);
	return { announce: function(n, r = "assertive", i = 7500) {
		if (!t || !c_ || !e) return;
		let a = t.getLog(r), o = e.createElement("div");
		return n = typeof n == "number" ? n.toString() : n === null ? "Empty" : n.trim(), o.innerText = n, r === "assertive" ? a?.replaceChildren(o) : a?.appendChild(o), setTimeout(() => {
			o.remove();
		}, i);
	} };
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/internal/date-time/utils.js
var h3 = {
	defaultValue: void 0,
	granularity: "day"
};
function g3(e) {
	let { defaultValue: t, granularity: n, minValue: r, maxValue: i } = {
		...h3,
		...e
	};
	if (Array.isArray(t) && t.length) return t[t.length - 1];
	if (t && !Array.isArray(t)) return t;
	{
		let e = /* @__PURE__ */ new Date();
		r && e < r.toDate(Ty()) ? e = r.toDate(Ty()) : i && e > i.toDate(Ty()) && (e = i.toDate(Ty()));
		let t = e.getFullYear(), a = e.getMonth() + 1, o = e.getDate();
		return [
			"hour",
			"minute",
			"second"
		].includes(n ?? "day") ? new r3(t, a, o, 0, 0, 0) : new n3(t, a, o);
	}
}
function _3(e, t) {
	let n;
	return (n = t instanceof i3 ? x4(e) : t instanceof r3 ? b4(e) : y4(e)).calendar === t.calendar ? n : v2(n, t.calendar);
}
function v3(e, t = Ty()) {
	return e instanceof i3 ? e.toDate() : e.toDate(t);
}
function y3(e) {
	if (e instanceof n3) return "date";
	if (e instanceof r3) return "datetime";
	if (e instanceof i3) return "zoneddatetime";
	throw Error("Unknown date type");
}
function b3(e, t) {
	switch (t) {
		case "date": return y4(e);
		case "datetime": return b4(e);
		case "zoneddatetime": return x4(e);
		default: throw Error(`Unknown date type: ${t}`);
	}
}
function x3(e) {
	return e instanceof i3;
}
function S3(e) {
	return e instanceof r3 || x3(e);
}
function C3(e) {
	if (e instanceof Date) {
		let t = e.getFullYear(), n = e.getMonth() + 1;
		return new Date(t, n, 0).getDate();
	}
	return e.set({ day: 100 }).day;
}
function w3(e, t) {
	return e.compare(t) < 0;
}
function T3(e, t, n) {
	let r = vy(e, n);
	return t > r ? e.subtract({ days: r + 7 - t }) : t === r ? e : e.subtract({ days: r - t });
}
function E3(e, t, n) {
	let r = vy(e, n), i = t === 0 ? 6 : t - 1;
	return r === i ? e : r > i ? e.add({ days: 7 - r + i }) : e.add({ days: i - r });
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/internal/date-time/field/parts.js
var e6 = [
	"day",
	"month",
	"year"
], t6 = [
	"hour",
	"minute",
	"second",
	"dayPeriod"
], n6 = ["literal", "timeZoneName"], r6 = [...e6, ...t6], i6 = [...r6, ...n6], a6 = [...t6, ...n6];
i6.filter((e) => e !== "literal"), a6.filter((e) => e !== "literal");
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/internal/date-time/placeholders.js
var o6 = /* @__PURE__ */ "ach.af.am.an.ar.ast.az.be.bg.bn.br.bs.ca.cak.ckb.cs.cy.da.de.dsb.el.en.eo.es.et.eu.fa.ff.fi.fr.fy.ga.gd.gl.he.hr.hsb.hu.ia.id.it.ja.ka.kk.kn.ko.lb.lo.lt.lv.meh.ml.ms.nl.nn.no.oc.pl.pt.rm.ro.ru.sc.scn.sk.sl.sr.sv.szl.tg.th.tr.uk.zh-CN.zh-TW".split("."), s6 = [
	"year",
	"month",
	"day"
], c6 = {
	ach: {
		year: "mwaka",
		month: "dwe",
		day: "nino"
	},
	af: {
		year: "jjjj",
		month: "mm",
		day: "dd"
	},
	am: {
		year: "ዓዓዓዓ",
		month: "ሚሜ",
		day: "ቀቀ"
	},
	an: {
		year: "aaaa",
		month: "mm",
		day: "dd"
	},
	ar: {
		year: "سنة",
		month: "شهر",
		day: "يوم"
	},
	ast: {
		year: "aaaa",
		month: "mm",
		day: "dd"
	},
	az: {
		year: "iiii",
		month: "aa",
		day: "gg"
	},
	be: {
		year: "гггг",
		month: "мм",
		day: "дд"
	},
	bg: {
		year: "гггг",
		month: "мм",
		day: "дд"
	},
	bn: {
		year: "yyyy",
		month: "মিমি",
		day: "dd"
	},
	br: {
		year: "bbbb",
		month: "mm",
		day: "dd"
	},
	bs: {
		year: "gggg",
		month: "mm",
		day: "dd"
	},
	ca: {
		year: "aaaa",
		month: "mm",
		day: "dd"
	},
	cak: {
		year: "jjjj",
		month: "ii",
		day: "q'q'"
	},
	ckb: {
		year: "ساڵ",
		month: "مانگ",
		day: "ڕۆژ"
	},
	cs: {
		year: "rrrr",
		month: "mm",
		day: "dd"
	},
	cy: {
		year: "bbbb",
		month: "mm",
		day: "dd"
	},
	da: {
		year: "åååå",
		month: "mm",
		day: "dd"
	},
	de: {
		year: "jjjj",
		month: "mm",
		day: "tt"
	},
	dsb: {
		year: "llll",
		month: "mm",
		day: "źź"
	},
	el: {
		year: "εεεε",
		month: "μμ",
		day: "ηη"
	},
	en: {
		year: "yyyy",
		month: "mm",
		day: "dd"
	},
	eo: {
		year: "jjjj",
		month: "mm",
		day: "tt"
	},
	es: {
		year: "aaaa",
		month: "mm",
		day: "dd"
	},
	et: {
		year: "aaaa",
		month: "kk",
		day: "pp"
	},
	eu: {
		year: "uuuu",
		month: "hh",
		day: "ee"
	},
	fa: {
		year: "سال",
		month: "ماه",
		day: "روز"
	},
	ff: {
		year: "hhhh",
		month: "ll",
		day: "ññ"
	},
	fi: {
		year: "vvvv",
		month: "kk",
		day: "pp"
	},
	fr: {
		year: "aaaa",
		month: "mm",
		day: "jj"
	},
	fy: {
		year: "jjjj",
		month: "mm",
		day: "dd"
	},
	ga: {
		year: "bbbb",
		month: "mm",
		day: "ll"
	},
	gd: {
		year: "bbbb",
		month: "mm",
		day: "ll"
	},
	gl: {
		year: "aaaa",
		month: "mm",
		day: "dd"
	},
	he: {
		year: "שנה",
		month: "חודש",
		day: "יום"
	},
	hr: {
		year: "gggg",
		month: "mm",
		day: "dd"
	},
	hsb: {
		year: "llll",
		month: "mm",
		day: "dd"
	},
	hu: {
		year: "éééé",
		month: "hh",
		day: "nn"
	},
	ia: {
		year: "aaaa",
		month: "mm",
		day: "dd"
	},
	id: {
		year: "tttt",
		month: "bb",
		day: "hh"
	},
	it: {
		year: "aaaa",
		month: "mm",
		day: "gg"
	},
	ja: {
		year: " 年 ",
		month: "月",
		day: "日"
	},
	ka: {
		year: "წწწწ",
		month: "თთ",
		day: "რრ"
	},
	kk: {
		year: "жжжж",
		month: "аа",
		day: "кк"
	},
	kn: {
		year: "ವವವವ",
		month: "ಮಿಮೀ",
		day: "ದಿದಿ"
	},
	ko: {
		year: "연도",
		month: "월",
		day: "일"
	},
	lb: {
		year: "jjjj",
		month: "mm",
		day: "dd"
	},
	lo: {
		year: "ປປປປ",
		month: "ດດ",
		day: "ວວ"
	},
	lt: {
		year: "mmmm",
		month: "mm",
		day: "dd"
	},
	lv: {
		year: "gggg",
		month: "mm",
		day: "dd"
	},
	meh: {
		year: "aaaa",
		month: "mm",
		day: "dd"
	},
	ml: {
		year: "വർഷം",
		month: "മാസം",
		day: "തീയതി"
	},
	ms: {
		year: "tttt",
		month: "mm",
		day: "hh"
	},
	nl: {
		year: "jjjj",
		month: "mm",
		day: "dd"
	},
	nn: {
		year: "åååå",
		month: "mm",
		day: "dd"
	},
	no: {
		year: "åååå",
		month: "mm",
		day: "dd"
	},
	oc: {
		year: "aaaa",
		month: "mm",
		day: "jj"
	},
	pl: {
		year: "rrrr",
		month: "mm",
		day: "dd"
	},
	pt: {
		year: "aaaa",
		month: "mm",
		day: "dd"
	},
	rm: {
		year: "oooo",
		month: "mm",
		day: "dd"
	},
	ro: {
		year: "aaaa",
		month: "ll",
		day: "zz"
	},
	ru: {
		year: "гггг",
		month: "мм",
		day: "дд"
	},
	sc: {
		year: "aaaa",
		month: "mm",
		day: "dd"
	},
	scn: {
		year: "aaaa",
		month: "mm",
		day: "jj"
	},
	sk: {
		year: "rrrr",
		month: "mm",
		day: "dd"
	},
	sl: {
		year: "llll",
		month: "mm",
		day: "dd"
	},
	sr: {
		year: "гггг",
		month: "мм",
		day: "дд"
	},
	sv: {
		year: "åååå",
		month: "mm",
		day: "dd"
	},
	szl: {
		year: "rrrr",
		month: "mm",
		day: "dd"
	},
	tg: {
		year: "сссс",
		month: "мм",
		day: "рр"
	},
	th: {
		year: "ปปปป",
		month: "ดด",
		day: "วว"
	},
	tr: {
		year: "yyyy",
		month: "aa",
		day: "gg"
	},
	uk: {
		year: "рррр",
		month: "мм",
		day: "дд"
	},
	"zh-CN": {
		year: "年",
		month: "月",
		day: "日"
	},
	"zh-TW": {
		year: "年",
		month: "月",
		day: "日"
	}
};
function l6(e) {
	if (d6(e)) return c6[e];
	{
		let t = function(e) {
			return Intl.Locale ? new Intl.Locale(e).language : e.split("-")[0];
		}(e);
		return d6(t) ? c6[t] : c6.en;
	}
}
function u6(e, t, n) {
	return function(e) {
		return s6.includes(e);
	}(e) ? l6(n)[e] : e === "era" || e === "dayPeriod" ? t : e === "hour" || e === "minute" || e === "second" ? "––" : "";
}
function d6(e) {
	return o6.includes(e);
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/internal/date-time/field/helpers.js
function f6(e) {
	let t = [
		"hour",
		"minute",
		"second"
	], n = r6.map((e) => e === "dayPeriod" ? [e, "AM"] : [e, null]).filter(([n]) => n === "literal" || n === null ? !1 : e !== "day" || !t.includes(n));
	return Object.fromEntries(n);
}
function p6(e) {
	let { segmentValues: t, formatter: n, locale: r, dateRef: i } = e;
	function a(a) {
		if (a === "day" && p_(t.month) && !p_(t.day)) {
			let e = Number.parseInt(t.day);
			if (e >= 1 && e <= 31) return t.day.startsWith("0") && `${e}`.length === 1 ? `0${e}` : `${e}`;
		}
		if ("hour" in t) {
			let o = t[a], s = typeof o == "string" && o?.startsWith("0"), c = o === null ? null : Number.parseInt(o);
			if (o === "0" && a !== "year") return "0";
			if (!p_(o) && !p_(c)) {
				let l = n.part(rb(a, i, t).set({ [a]: o }), a, { hourCycle: e.hourCycle === 24 ? "h23" : void 0 }), u = e.hourCycle === 12 || e.hourCycle === void 0 && function(e) {
					return new Intl.DateTimeFormat(e, { hour: "numeric" }).formatToParts(/* @__PURE__ */ new Date("2023-01-01T13:00:00")).find((e) => e.type === "hour")?.value === "1" ? 12 : 24;
				}(r) === 12;
				if (a === "hour" && u) {
					if (c > 12) {
						let e = c - 12;
						return e === 0 ? "12" : e < 10 ? `0${e}` : `${e}`;
					}
					return c === 0 ? "12" : c < 10 ? `0${c}` : `${c}`;
				}
				return a === "year" ? `${o}` : s && l.length === 1 ? `0${l}` : l;
			}
			return u6(a, "", r);
		}
		if (v6(a)) {
			let e = t[a], o = typeof e == "string" && e?.startsWith("0");
			if (e === "0") return "0";
			if (p_(e)) return u6(a, "", r);
			{
				let r = n.part(rb(a, i, t).set({ [a]: e }), a);
				return a === "year" ? `${e}` : o && r.length === 1 ? `0${r}` : r;
			}
		}
		return "";
	}
	return Object.keys(t).reduce((e, n) => {
		if (!y6(n)) return e;
		if ("hour" in t && n === "dayPeriod") {
			let i = t[n];
			e[n] = p_(i) ? u6(n, "AM", r) : i;
		} else e[n] = a(n);
		return e;
	}, {});
}
function m6(e) {
	let { granularity: t, dateRef: n, formatter: r, contentObj: i, segmentValues: a, hideTimeZone: o, hourCycle: s } = e, c = g6(t, s), l = r.toParts(n, c), u = l;
	if ("hour" in a && a.dayPeriod && "hour" in n) {
		let e = a.hour ?? ab(`${n.hour}`, a.dayPeriod);
		u = r.toParts(n.set({ hour: Number.parseInt(e) }), c);
	}
	let d = u.find((e) => e.type === "dayPeriod")?.value;
	return l.map((e) => e.type === "dayPeriod" ? {
		part: e.type,
		value: d
	} : [
		"literal",
		"timeZoneName",
		null
	].includes(e.type) || !y6(e.type) ? {
		part: e.type,
		value: e.value
	} : {
		part: e.type,
		value: i[e.type]
	}).filter((e) => !(p_(e.part) || p_(e.value) || e.part === "timeZoneName" && (!x3(n) || o)));
}
function h6(e) {
	let t = p6(e);
	return {
		obj: t,
		arr: m6({
			contentObj: t,
			...e
		})
	};
}
function g6(e, t) {
	let n = {
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit",
		timeZoneName: "short",
		hourCycle: t === 24 ? "h23" : void 0,
		hour12: t !== 24 && void 0
	};
	return e === "day" && (delete n.second, delete n.hour, delete n.minute, delete n.timeZoneName), e === "hour" && delete n.minute, e === "minute" && delete n.second, n;
}
function _6() {
	return r6.reduce((e, t) => (e[t] = {
		lastKeyZero: !1,
		hasLeftFocus: !0,
		updating: null
	}, e), {});
}
function v6(e) {
	return e6.includes(e);
}
function y6(e) {
	return r6.includes(e);
}
function b6(e) {
	return !c_ || !e ? [] : cb(e).map((e) => e.dataset.segment).filter((e) => r6.includes(e));
}
var x6 = [
	"year",
	"month",
	"day",
	"hour",
	"minute",
	"second",
	"dayPeriod"
];
function S6(e) {
	let t = x6.indexOf(e);
	return t === -1 ? x6.length : t;
}
function C6(e) {
	let { segmentObj: t, fieldNode: n, dateRef: r } = e, i = b6(n).sort((e, t) => S6(e) - S6(t)), a = r;
	for (let e of i) if ("hour" in t) {
		if (p_(t[e])) continue;
		a = a.set({ [e]: t[e] });
	} else if (v6(e)) {
		if (p_(t[e])) continue;
		a = a.set({ [e]: t[e] });
	}
	return a;
}
function w6(e, t) {
	let n = b6(t);
	for (let t of n) if ("hour" in e) {
		if (e[t] === null) return !1;
	} else if (v6(t) && e[t] === null) return !1;
	return !0;
}
function T6(e) {
	return typeof e != "object" || !e ? !1 : Object.entries(e).every(([e, t]) => (t6.includes(e) || e6.includes(e)) && (e === "dayPeriod" ? t === "AM" || t === "PM" || t === null : typeof t == "string" || typeof t == "number" || t === null));
}
function E6(e, t) {
	return t || (S3(e) ? "minute" : "day");
}
function eb(e, t) {
	if (!c_) return !1;
	let n = cb(t);
	return n.length ? n[0].id === e : !1;
}
function tb(e) {
	let { id: t, formatter: n, value: r, doc: i } = e;
	if (!c_) return;
	let a = n.selectedDate(r), o = i.getElementById(t);
	if (o) o.innerText = `Selected Date: ${a}`;
	else {
		let e = i.createElement("div");
		e.style.cssText = th({ display: "none" }), e.id = t, e.innerText = `Selected Date: ${a}`, i.body.appendChild(e);
	}
}
function nb(e, t) {
	if (!c_) return;
	let n = t.getElementById(e);
	n && t.body.removeChild(n);
}
function rb(e, t, n) {
	if (e !== "day") return t;
	let r = t;
	return p_(n.year) || (r = r.set({ year: Number.parseInt(n.year) })), p_(n.month) || (r = r.set({ month: Number.parseInt(n.month) })), r;
}
function ib(e, t) {
	let n = Number.parseInt(e);
	return Number.isNaN(n) ? e : t === "AM" ? n === 12 ? "0" : `${n}` : n < 12 ? `${n + 12}` : `${n}`;
}
function ab(e, t) {
	return `${Number.parseInt(e) % 12 + (t === "PM" ? 12 : 0)}`.padStart(2, "0");
}
function ob(e) {
	if (e === null) return e;
	let t = Number.parseInt(e);
	return Number.isNaN(t) ? e : t === 0 ? "12" : t > 12 ? `${t - 12}` : e;
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/internal/date-time/field/segments.js
function sb(e, t) {
	let n = e.currentTarget;
	if (!u_(n)) return;
	let { prev: r, next: i } = function(e, t) {
		let n = cb(t);
		return n.length ? {
			next: function(e, t) {
				let n = t.indexOf(e);
				return n === t.length - 1 || n === -1 ? null : t[n + 1];
			}(e, n),
			prev: function(e, t) {
				let n = t.indexOf(e);
				return n === 0 || n === -1 ? null : t[n - 1];
			}(e, n)
		} : {
			next: null,
			prev: null
		};
	}(n, t);
	if (e.key === "ArrowLeft") {
		if (!r) return;
		r.focus();
	} else if (e.key === "ArrowRight") {
		if (!i) return;
		i.focus();
	}
}
function cb(e) {
	return e ? Array.from(e.querySelectorAll("[data-segment]")).filter((e) => {
		if (!u_(e)) return !1;
		let t = e.dataset.segment;
		return t === "trigger" || !(!function(e) {
			return i6.includes(e);
		}(t) || t === "literal");
	}) : [];
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/internal/date-time/formatter.js
var lb = {
	year: "numeric",
	month: "numeric",
	day: "numeric",
	hour: "numeric",
	minute: "numeric",
	second: "numeric"
};
function ub(e) {
	let t = e.initialLocale;
	function n(e, n) {
		return new o3(t, n).format(e);
	}
	function r(e, n) {
		return x3(e) ? new o3(t, {
			...n,
			timeZone: e.timeZone
		}).formatToParts(v3(e)) : new o3(t, n).formatToParts(v3(e));
	}
	return {
		setLocale: function(e) {
			t = e;
		},
		getLocale: function() {
			return t;
		},
		fullMonth: function(e) {
			return new o3(t, { month: "long" }).format(e);
		},
		fullYear: function(e) {
			return new o3(t, { year: "numeric" }).format(e);
		},
		fullMonthAndYear: function(n) {
			return typeof e.monthFormat.current != "function" && typeof e.yearFormat.current != "function" ? new o3(t, {
				month: e.monthFormat.current,
				year: e.yearFormat.current
			}).format(n) : `${typeof e.monthFormat.current == "function" ? e.monthFormat.current(n.getMonth() + 1) : new o3(t, { month: e.monthFormat.current }).format(n)} ${typeof e.yearFormat.current == "function" ? e.yearFormat.current(n.getFullYear()) : new o3(t, { year: e.yearFormat.current }).format(n)}`;
		},
		toParts: r,
		custom: n,
		part: function(e, t, n = {}) {
			let i = r(e, {
				...lb,
				...n
			}).find((e) => e.type === t);
			return i ? i.value : "";
		},
		dayPeriod: function(e, t = void 0) {
			return r(e, {
				hour: "numeric",
				minute: "numeric",
				hourCycle: t === 24 ? "h23" : void 0
			}).find((e) => e.type === "dayPeriod")?.value === "PM" ? "PM" : "AM";
		},
		selectedDate: function(e, t = !0) {
			return S3(e) && t ? n(v3(e), {
				dateStyle: "long",
				timeStyle: "long"
			}) : n(v3(e), { dateStyle: "long" });
		},
		dayOfWeek: function(e, n = "narrow") {
			return new o3(t, { weekday: n }).format(e);
		}
	};
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/internal/arrays.js
function db(e, t) {
	if (t <= 0) return [];
	let n = [];
	for (let r = 0; r < e.length; r += t) n.push(e.slice(r, r + t));
	return n;
}
function fb(e, t) {
	return e >= 0 && e < t.length;
}
function pb(e, t) {
	let n = [], r = e.add({ days: 1 }), i = t;
	for (; r.compare(i) < 0;) n.push(r), r = r.add({ days: 1 });
	return n;
}
function mb(e) {
	var t;
	let { dateObj: n, weekStartsOn: r, fixedWeeks: i, locale: a } = e, o = C3(n), s = Array.from({ length: o }, (e, t) => n.set({ day: t + 1 })), c = e2(n), l = (t = n).add({ days: t.calendar.getDaysInMonth(t) - t.day }), u = r === void 0 ? T3(c, 0, a) : T3(c, r, "en-US"), d = r === void 0 ? E3(l, 0, a) : E3(l, r, "en-US"), f = pb(u.subtract({ days: 1 }), c), p = pb(l, d.add({ days: 1 })), m = f.length + s.length + p.length;
	if (i && m < 42) {
		let e = 42 - m, t = p[p.length - 1];
		t ||= n.add({ months: 1 }).set({ day: 1 });
		let r = e;
		p.length === 0 && (r = e - 1, p.push(t));
		let i = Array.from({ length: r }, (e, n) => {
			let r = n + 1;
			return t.add({ days: r });
		});
		p.push(...i);
	}
	let h = f.concat(s, p);
	return {
		value: n,
		dates: h,
		weeks: db(h, 7)
	};
}
function hb(e) {
	let { numberOfMonths: t, dateObj: n, ...r } = e, i = [];
	if (!t || t === 1) return i.push(mb({
		...r,
		dateObj: n
	})), i;
	i.push(mb({
		...r,
		dateObj: n
	}));
	for (let e = 1; e < t; e++) {
		let t = n.add({ months: e });
		i.push(mb({
			...r,
			dateObj: t
		}));
	}
	return i;
}
function gb(e) {
	return e ? Array.from(e.querySelectorAll("[data-bits-day]:not([data-disabled]):not([data-outside-visible-months])")).filter((e) => u_(e)) : [];
}
function _b(e, t) {
	let n = e.getAttribute("data-value");
	n && (t.current = _3(n, t.current));
}
function vb({ node: e, add: t, useCalendarDayOffset: n = !1, placeholder: r, calendarNode: i, isPrevButtonDisabled: a, isNextButtonDisabled: o, months: s, numberOfMonths: c }) {
	let l = gb(i);
	if (!l.length) return;
	if (n) {
		let n = e.getAttribute("data-value");
		if (!n) return;
		let l = (e) => {
			let n = Array.from(i?.querySelectorAll("[data-bits-day]:not([data-outside-visible-months])") ?? []).map((e) => e.getAttribute("data-value")).filter((e) => e !== null), a = gb(i);
			for (; n.includes(e.toString());) {
				let n = a.find((t) => t.getAttribute("data-value") === e.toString());
				if (n) {
					_b(n, r), n.focus();
					return;
				}
				e = e.add({ days: t });
			}
			return e;
		}, u = l(_3(n, r.current).add({ days: t }));
		if (!u || (t > 0 ? o : a)) return;
		let d = s[0]?.value;
		if (!d) return;
		r.current = t > 0 ? d.add({ months: c }) : d.subtract({ months: c }), bh(() => l(u));
		return;
	}
	let u = l.indexOf(e) + t;
	if (fb(u, l)) {
		let e = l[u];
		return _b(e, r), e.focus();
	}
	if (u < 0) {
		if (a) return;
		let e = s[0]?.value;
		if (!e) return;
		r.current = e.subtract({ months: c }), bh(() => {
			let e = gb(i);
			if (!e.length) return;
			let t = e.length - Math.abs(u);
			if (fb(t, e)) {
				let n = e[t];
				return _b(n, r), n.focus();
			}
		});
	}
	if (u >= l.length) {
		if (o) return;
		let e = s[0]?.value;
		if (!e) return;
		r.current = e.add({ months: c }), bh(() => {
			let e = gb(i);
			if (!e.length) return;
			let t = u - l.length;
			if (fb(t, e)) return e[t].focus();
		});
	}
}
var yb = [
	fg,
	hg,
	pg,
	mg
], bb = ["Enter", " "];
function xb({ event: e, handleCellClick: t, shiftFocus: n, placeholderValue: r }) {
	let i = e.target;
	if (!(u_(i) && i.hasAttribute("data-bits-day")) || !yb.includes(e.key) && !bb.includes(e.key)) return;
	e.preventDefault();
	let a = {
		[fg]: 7,
		[hg]: -7,
		[pg]: -1,
		[mg]: 1
	};
	if (yb.includes(e.key)) {
		let t = a[e.key];
		t !== void 0 && n(i, t);
	}
	if (bb.includes(e.key)) {
		let n = i.getAttribute("data-value");
		if (!n) return;
		t(e, _3(n, r));
	}
}
function Sb({ months: e, setMonths: t, numberOfMonths: n, pagedNavigation: r, weekStartsOn: i, locale: a, fixedWeeks: o, setPlaceholder: s }) {
	let c = e[0]?.value;
	if (c) {
		if (r) s(c.add({ months: n }));
		else {
			let e = c.add({ months: 1 }), r = hb({
				dateObj: e,
				weekStartsOn: i,
				locale: a,
				fixedWeeks: o,
				numberOfMonths: n
			});
			s(e), t(r);
		}
	}
}
function Cb({ months: e, setMonths: t, numberOfMonths: n, pagedNavigation: r, weekStartsOn: i, locale: a, fixedWeeks: o, setPlaceholder: s }) {
	let c = e[0]?.value;
	if (c) {
		if (r) s(c.subtract({ months: n }));
		else {
			let e = c.subtract({ months: 1 }), r = hb({
				dateObj: e,
				weekStartsOn: i,
				locale: a,
				fixedWeeks: o,
				numberOfMonths: n
			});
			s(e), t(r);
		}
	}
}
function wb({ months: e, formatter: t, weekdayFormat: n }) {
	if (!e.length) return [];
	let r = e[0].weeks[0];
	return r ? r.map((e) => t.dayOfWeek(v3(g2(e)), n)) : [];
}
function Tb(e) {
	L(() => {
		let t = e.weekStartsOn.current, n = e.locale.current, r = e.fixedWeeks.current, i = e.numberOfMonths.current;
		H(() => {
			let a = e.placeholder.current;
			if (!a) return;
			let o = {
				weekStartsOn: t,
				locale: n,
				fixedWeeks: r,
				numberOfMonths: i
			};
			e.setMonths(hb({
				...o,
				dateObj: a
			}));
		});
	});
}
function Eb({ calendarNode: e, label: t, level: n, accessibleHeadingId: r }) {
	let i = tg(e), a = i.createElement("div");
	a.style.cssText = th({
		border: "0px",
		clip: "rect(0px, 0px, 0px, 0px)",
		clipPath: "inset(50%)",
		height: "1px",
		margin: "-1px",
		overflow: "hidden",
		padding: "0px",
		position: "absolute",
		whiteSpace: "nowrap",
		width: "1px"
	});
	let o = i.createElement("div");
	return o.textContent = t, o.id = r, o.role = "heading", o.ariaLevel = String(n), e.insertBefore(a, e.firstChild), a.appendChild(o), () => {
		let e = i.getElementById(r);
		e && (a.parentElement?.removeChild(a), e.remove());
	};
}
function e8({ placeholder: e, getVisibleMonths: t, weekStartsOn: n, locale: r, fixedWeeks: i, numberOfMonths: a, setMonths: o }) {
	L(() => {
		e.current, H(() => {
			t().some((t) => gy(t, e.current)) || o(hb({
				weekStartsOn: n.current,
				locale: r.current,
				fixedWeeks: i.current,
				numberOfMonths: a.current,
				dateObj: e.current
			}));
		});
	});
}
function t8({ maxValue: e, months: t, disabled: n }) {
	if (!e || !t.length) return !1;
	if (n) return !0;
	let r = t[t.length - 1]?.value;
	return r ? function(e, t) {
		return e.compare(t) > 0;
	}(r.add({ months: 1 }).set({ day: 1 }), e) : !1;
}
function n8({ minValue: e, months: t, disabled: n }) {
	if (!e || !t.length) return !1;
	if (n) return !0;
	let r = t[0]?.value;
	return r ? w3(r.subtract({ months: 1 }).set({ day: 35 }), e) : !1;
}
function r8({ months: e, locale: t, formatter: n }) {
	if (!e.length) return "";
	if (t !== n.getLocale() && n.setLocale(t), e.length === 1) {
		let t = v3(g2(e[0].value));
		return `${n.fullMonthAndYear(t)}`;
	}
	let r = v3(g2(e[0].value)), i = v3(g2(e[e.length - 1].value)), a = n.fullMonth(r), o = n.fullMonth(i), s = n.fullYear(r), c = n.fullYear(i);
	return s === c ? `${a} - ${o} ${c}` : `${a} ${s} - ${o} ${c}`;
}
function i8({ fullCalendarLabel: e, id: t, isInvalid: n, disabled: r, readonly: i }) {
	return {
		id: t,
		role: "application",
		"aria-label": e,
		"data-invalid": Q(n),
		"data-disabled": Q(r),
		"data-readonly": Q(i)
	};
}
function a8(e) {
	if (e.defaultPrevented) return;
	let t = tg(e.target).querySelector("[data-bits-day][data-focused]");
	t && (e.preventDefault(), t?.focus());
}
function o8(e) {
	if (!c_) return;
	let t = Array.from(e.querySelectorAll("[data-bits-day]:not([aria-disabled=true])"));
	if (t.length === 0) return;
	let n = t[0], r = n?.getAttribute("data-value"), i = n?.getAttribute("data-type");
	if (r && i) return b3(r, i);
}
function s8(e, t, n) {
	if (!e || !n(e)) return e;
	for (let e of t) {
		let t = e.dates.find((t) => gy(t, e.value) && !n(t));
		if (t) return t;
	}
	return e;
}
function c8({ ref: e, placeholder: t, defaultPlaceholder: n, minValue: r, maxValue: i, isDateDisabled: a }) {
	gh(() => e.current, () => {
		var o;
		e.current && t.current && hy(t.current, n) && (o = n, a.current(o) || r.current && w3(o, r.current) || i.current && w3(i.current, o)) && (t.current = o8(e.current) ?? n);
	});
}
function l8(e, t) {
	return !e || !t ? e : S3(e) && S3(t) ? e.set({
		hour: t.hour,
		minute: t.minute,
		millisecond: t.millisecond,
		second: t.second
	}) : e;
}
var u8 = dg({
	component: "calendar",
	parts: [
		"root",
		"grid",
		"cell",
		"next-button",
		"prev-button",
		"day",
		"grid-body",
		"grid-head",
		"grid-row",
		"head-cell",
		"header",
		"heading",
		"month-select",
		"year-select"
	]
});
function d8(e) {
	let t = (/* @__PURE__ */ new Date()).getFullYear(), n = Math.max(e.placeholderYear, t), r, i;
	if (e.minValue) r = e.minValue.year;
	else {
		let t = n - 100;
		r = e.placeholderYear < t ? e.placeholderYear - 10 : t;
	}
	i = e.maxValue ? e.maxValue.year : n + 10, r > i && (r = i);
	let a = i - r + 1;
	return Array.from({ length: a }, (e, t) => r + t);
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/calendar/calendar.svelte.js
var f8 = new ph("Calendar.Root | RangeCalender.Root"), p8 = class e {
	static create(t) {
		return f8.set(new e(t));
	}
	opts;
	#e = /* @__PURE__ */ A(() => this.months.map((e) => e.value));
	get visibleMonths() {
		return V(this.#e);
	}
	set visibleMonths(e) {
		M(this.#e, e);
	}
	#t = /* @__PURE__ */ A(() => (this.months, yy(Ty())));
	get todayDate() {
		return V(this.#t);
	}
	set todayDate(e) {
		M(this.#t, e);
	}
	formatter;
	accessibleHeadingId = cv();
	domContext;
	attachment;
	#n = /* @__PURE__ */ j(N([]));
	get months() {
		return V(this.#n);
	}
	set months(e) {
		M(this.#n, N(e));
	}
	#r = /* @__PURE__ */ A(() => s8(this.opts.placeholder.current, this.months, (e) => this.isDateDisabled(e)));
	get tabbableDate() {
		return V(this.#r);
	}
	set tabbableDate(e) {
		M(this.#r, e);
	}
	announcer;
	constructor(e) {
		this.opts = e, this.attachment = ag(this.opts.ref), this.domContext = new ig(e.ref), this.announcer = m3(null), this.formatter = ub({
			initialLocale: this.opts.locale.current,
			monthFormat: this.opts.monthFormat,
			yearFormat: this.opts.yearFormat
		}), this.setMonths = this.setMonths.bind(this), this.nextPage = this.nextPage.bind(this), this.prevPage = this.prevPage.bind(this), this.prevYear = this.prevYear.bind(this), this.nextYear = this.nextYear.bind(this), this.setYear = this.setYear.bind(this), this.setMonth = this.setMonth.bind(this), this.isOutsideVisibleMonths = this.isOutsideVisibleMonths.bind(this), this.isDateDisabled = this.isDateDisabled.bind(this), this.isDateSelected = this.isDateSelected.bind(this), this.shiftFocus = this.shiftFocus.bind(this), this.handleCellClick = this.handleCellClick.bind(this), this.handleMultipleUpdate = this.handleMultipleUpdate.bind(this), this.handleSingleUpdate = this.handleSingleUpdate.bind(this), this.onkeydown = this.onkeydown.bind(this), this.getBitsAttr = this.getBitsAttr.bind(this), lu(() => {
			this.announcer = m3(this.domContext.getDocument());
		}), this.months = hb({
			dateObj: this.opts.placeholder.current,
			weekStartsOn: this.opts.weekStartsOn.current,
			locale: this.opts.locale.current,
			fixedWeeks: this.opts.fixedWeeks.current,
			numberOfMonths: this.opts.numberOfMonths.current
		}), this.#s(), this.#c(), this.#l(), e8({
			placeholder: this.opts.placeholder,
			getVisibleMonths: () => this.visibleMonths,
			weekStartsOn: this.opts.weekStartsOn,
			locale: this.opts.locale,
			fixedWeeks: this.opts.fixedWeeks,
			numberOfMonths: this.opts.numberOfMonths,
			setMonths: (e) => this.months = e
		}), Tb({
			fixedWeeks: this.opts.fixedWeeks,
			locale: this.opts.locale,
			numberOfMonths: this.opts.numberOfMonths,
			placeholder: this.opts.placeholder,
			setMonths: this.setMonths,
			weekStartsOn: this.opts.weekStartsOn
		}), gh(() => this.fullCalendarLabel, (e) => {
			let t = this.domContext.getElementById(this.accessibleHeadingId);
			t && (t.textContent = e);
		}), gh(() => this.opts.value.current, () => {
			let e = this.opts.value.current;
			if (Array.isArray(e) && e.length) {
				let t = e[e.length - 1];
				t && this.opts.placeholder.current !== t && (this.opts.placeholder.current = t);
			} else !Array.isArray(e) && e && this.opts.placeholder.current !== e && (this.opts.placeholder.current = e);
		}), c8({
			placeholder: e.placeholder,
			defaultPlaceholder: e.defaultPlaceholder,
			isDateDisabled: e.isDateDisabled,
			maxValue: e.maxValue,
			minValue: e.minValue,
			ref: e.ref
		});
	}
	setMonths(e) {
		this.months = e;
	}
	#i = /* @__PURE__ */ A(() => wb({
		months: this.months,
		formatter: this.formatter,
		weekdayFormat: this.opts.weekdayFormat.current
	}));
	get weekdays() {
		return V(this.#i);
	}
	set weekdays(e) {
		M(this.#i, e);
	}
	#a = /* @__PURE__ */ A(() => H(() => this.opts.placeholder.current.year));
	get initialPlaceholderYear() {
		return V(this.#a);
	}
	set initialPlaceholderYear(e) {
		M(this.#a, e);
	}
	#o = /* @__PURE__ */ A(() => d8({
		minValue: this.opts.minValue.current,
		maxValue: this.opts.maxValue.current,
		placeholderYear: this.initialPlaceholderYear
	}));
	get defaultYears() {
		return V(this.#o);
	}
	set defaultYears(e) {
		M(this.#o, e);
	}
	#s() {
		L(() => {
			if (H(() => this.opts.initialFocus.current)) {
				let e = this.opts.ref.current?.querySelector("[data-focused]");
				e && e.focus();
			}
		});
	}
	#c() {
		L(() => {
			if (this.opts.ref.current) return Eb({
				calendarNode: this.opts.ref.current,
				label: this.fullCalendarLabel,
				level: this.opts.headingLevel.current,
				accessibleHeadingId: this.accessibleHeadingId
			});
		});
	}
	#l() {
		va(() => {
			this.formatter.getLocale() !== this.opts.locale.current && this.formatter.setLocale(this.opts.locale.current);
		});
	}
	nextPage() {
		Sb({
			fixedWeeks: this.opts.fixedWeeks.current,
			locale: this.opts.locale.current,
			numberOfMonths: this.opts.numberOfMonths.current,
			pagedNavigation: this.opts.pagedNavigation.current,
			setMonths: this.setMonths,
			setPlaceholder: (e) => this.opts.placeholder.current = e,
			weekStartsOn: this.opts.weekStartsOn.current,
			months: this.months
		});
	}
	prevPage() {
		Cb({
			fixedWeeks: this.opts.fixedWeeks.current,
			locale: this.opts.locale.current,
			numberOfMonths: this.opts.numberOfMonths.current,
			pagedNavigation: this.opts.pagedNavigation.current,
			setMonths: this.setMonths,
			setPlaceholder: (e) => this.opts.placeholder.current = e,
			weekStartsOn: this.opts.weekStartsOn.current,
			months: this.months
		});
	}
	nextYear() {
		this.opts.placeholder.current = this.opts.placeholder.current.add({ years: 1 });
	}
	prevYear() {
		this.opts.placeholder.current = this.opts.placeholder.current.subtract({ years: 1 });
	}
	setYear(e) {
		this.opts.placeholder.current = this.opts.placeholder.current.set({ year: e });
	}
	setMonth(e) {
		this.opts.placeholder.current = this.opts.placeholder.current.set({ month: e });
	}
	#u = /* @__PURE__ */ A(() => t8({
		maxValue: this.opts.maxValue.current,
		months: this.months,
		disabled: this.opts.disabled.current
	}));
	get isNextButtonDisabled() {
		return V(this.#u);
	}
	set isNextButtonDisabled(e) {
		M(this.#u, e);
	}
	#d = /* @__PURE__ */ A(() => n8({
		minValue: this.opts.minValue.current,
		months: this.months,
		disabled: this.opts.disabled.current
	}));
	get isPrevButtonDisabled() {
		return V(this.#d);
	}
	set isPrevButtonDisabled(e) {
		M(this.#d, e);
	}
	#f = /* @__PURE__ */ A(() => {
		let e = this.opts.value.current, t = this.opts.isDateDisabled.current, n = this.opts.isDateUnavailable.current;
		if (Array.isArray(e)) {
			if (!e.length) return !1;
			for (let r of e) if (t(r) || n(r)) return !0;
		} else {
			if (!e) return !1;
			if (t(e) || n(e)) return !0;
		}
		return !1;
	});
	get isInvalid() {
		return V(this.#f);
	}
	set isInvalid(e) {
		M(this.#f, e);
	}
	#p = /* @__PURE__ */ A(() => (this.opts.monthFormat.current, this.opts.yearFormat.current, r8({
		months: this.months,
		formatter: this.formatter,
		locale: this.opts.locale.current
	})));
	get headingValue() {
		return V(this.#p);
	}
	set headingValue(e) {
		M(this.#p, e);
	}
	#m = /* @__PURE__ */ A(() => `${this.opts.calendarLabel.current} ${this.headingValue}`);
	get fullCalendarLabel() {
		return V(this.#m);
	}
	set fullCalendarLabel(e) {
		M(this.#m, e);
	}
	isOutsideVisibleMonths(e) {
		return !this.visibleMonths.some((t) => gy(e, t));
	}
	isDateDisabled(e) {
		if (this.opts.isDateDisabled.current(e) || this.opts.disabled.current) return !0;
		let t = this.opts.minValue.current, n = this.opts.maxValue.current;
		return !!(t && w3(e, t) || n && w3(n, e));
	}
	isDateSelected(e) {
		let t = this.opts.value.current;
		return Array.isArray(t) ? t.some((t) => hy(t, e)) : t ? hy(t, e) : !1;
	}
	shiftFocus(e, t) {
		return vb({
			node: e,
			add: t,
			useCalendarDayOffset: Math.abs(t) === 7,
			placeholder: this.opts.placeholder,
			calendarNode: this.opts.ref.current,
			isPrevButtonDisabled: this.isPrevButtonDisabled,
			isNextButtonDisabled: this.isNextButtonDisabled,
			months: this.months,
			numberOfMonths: this.opts.numberOfMonths.current
		});
	}
	#h(e) {
		if (this.opts.type.current !== "multiple" || !this.opts.maxDays.current) return !0;
		let t = e.length;
		return !(this.opts.maxDays.current && t > this.opts.maxDays.current);
	}
	handleCellClick(e, t) {
		if (this.opts.readonly.current || this.opts.isDateDisabled.current?.(t) || this.opts.isDateUnavailable.current?.(t)) return;
		let n = this.opts.value.current;
		if (this.opts.type.current === "multiple") (Array.isArray(n) || n === void 0) && (this.opts.value.current = this.handleMultipleUpdate(n, t));
		else if (!Array.isArray(n)) {
			let e = this.handleSingleUpdate(n, t);
			e ? this.announcer.announce(`Selected Date: ${this.formatter.selectedDate(e, !1)}`, "polite") : this.announcer.announce("Selected date is now empty.", "polite", 5e3), this.opts.value.current = l8(e, n), e !== void 0 && this.opts.onDateSelect?.current?.();
		}
	}
	handleMultipleUpdate(e, t) {
		if (!e) {
			let e = [t];
			return this.#h(e) ? e : [t];
		}
		if (!Array.isArray(e)) return;
		let n = e.findIndex((e) => hy(e, t)), r = this.opts.preventDeselect.current;
		if (n === -1) {
			let n = [...e, t];
			return this.#h(n) ? n : [t];
		}
		if (r) return e;
		{
			let n = e.filter((e) => !hy(e, t));
			if (!n.length) {
				this.opts.placeholder.current = t;
				return;
			}
			return n;
		}
	}
	handleSingleUpdate(e, t) {
		if (!e) return t;
		if (!this.opts.preventDeselect.current && hy(e, t)) this.opts.placeholder.current = t;
		else return t;
	}
	onkeydown(e) {
		xb({
			event: e,
			handleCellClick: this.handleCellClick,
			shiftFocus: this.shiftFocus,
			placeholderValue: this.opts.placeholder.current
		});
	}
	#g = /* @__PURE__ */ A(() => ({
		months: this.months,
		weekdays: this.weekdays
	}));
	get snippetProps() {
		return V(this.#g);
	}
	set snippetProps(e) {
		M(this.#g, e);
	}
	getBitsAttr = (e) => u8.getAttr(e);
	#_ = /* @__PURE__ */ A(() => ({
		...i8({
			fullCalendarLabel: this.fullCalendarLabel,
			id: this.opts.id.current,
			isInvalid: this.isInvalid,
			disabled: this.opts.disabled.current,
			readonly: this.opts.readonly.current
		}),
		[this.getBitsAttr("root")]: "",
		onkeydown: this.onkeydown,
		...this.attachment
	}));
	get props() {
		return V(this.#_);
	}
	set props(e) {
		M(this.#_, e);
	}
}, m8 = class e {
	static create(t) {
		return new e(t, f8.get());
	}
	opts;
	root;
	attachment;
	constructor(e, t) {
		this.opts = e, this.root = t, this.attachment = ag(this.opts.ref);
	}
	#e = /* @__PURE__ */ A(() => ({
		id: this.opts.id.current,
		"aria-hidden": sg(!0),
		"data-disabled": Q(this.root.opts.disabled.current),
		"data-readonly": Q(this.root.opts.readonly.current),
		[this.root.getBitsAttr("heading")]: "",
		...this.attachment
	}));
	get props() {
		return V(this.#e);
	}
	set props(e) {
		M(this.#e, e);
	}
}, h8 = new ph("Calendar.Cell | RangeCalendar.Cell"), g8 = class e {
	static create(t) {
		return h8.set(new e(t, f8.get()));
	}
	opts;
	root;
	#e = /* @__PURE__ */ A(() => v3(g2(this.opts.date.current)));
	get cellDate() {
		return V(this.#e);
	}
	set cellDate(e) {
		M(this.#e, e);
	}
	#t = /* @__PURE__ */ A(() => this.root.opts.isDateUnavailable.current(this.opts.date.current));
	get isUnavailable() {
		return V(this.#t);
	}
	set isUnavailable(e) {
		M(this.#t, e);
	}
	#n = /* @__PURE__ */ A(() => hy(this.opts.date.current, this.root.todayDate));
	get isDateToday() {
		return V(this.#n);
	}
	set isDateToday(e) {
		M(this.#n, e);
	}
	#r = /* @__PURE__ */ A(() => !gy(this.opts.date.current, this.opts.month.current));
	get isOutsideMonth() {
		return V(this.#r);
	}
	set isOutsideMonth(e) {
		M(this.#r, e);
	}
	#i = /* @__PURE__ */ A(() => this.root.isOutsideVisibleMonths(this.opts.date.current));
	get isOutsideVisibleMonths() {
		return V(this.#i);
	}
	set isOutsideVisibleMonths(e) {
		M(this.#i, e);
	}
	#a = /* @__PURE__ */ A(() => this.root.isDateDisabled(this.opts.date.current) || this.isOutsideMonth && this.root.opts.disableDaysOutsideMonth.current);
	get isDisabled() {
		return V(this.#a);
	}
	set isDisabled(e) {
		M(this.#a, e);
	}
	#o = /* @__PURE__ */ A(() => hy(this.opts.date.current, this.root.opts.placeholder.current));
	get isFocusedDate() {
		return V(this.#o);
	}
	set isFocusedDate(e) {
		M(this.#o, e);
	}
	#s = /* @__PURE__ */ A(() => this.root.isDateSelected(this.opts.date.current));
	get isSelectedDate() {
		return V(this.#s);
	}
	set isSelectedDate(e) {
		M(this.#s, e);
	}
	#c = /* @__PURE__ */ A(() => this.root.formatter.custom(this.cellDate, {
		weekday: "long",
		month: "long",
		day: "numeric",
		year: "numeric"
	}));
	get labelText() {
		return V(this.#c);
	}
	set labelText(e) {
		M(this.#c, e);
	}
	attachment;
	constructor(e, t) {
		this.opts = e, this.root = t, this.attachment = ag(this.opts.ref);
	}
	#l = /* @__PURE__ */ A(() => ({
		disabled: this.isDisabled,
		unavailable: this.isUnavailable,
		selected: this.isSelectedDate,
		day: `${this.opts.date.current.day}`
	}));
	get snippetProps() {
		return V(this.#l);
	}
	set snippetProps(e) {
		M(this.#l, e);
	}
	#u = /* @__PURE__ */ A(() => this.isDisabled || this.isOutsideMonth && this.root.opts.disableDaysOutsideMonth.current || this.isUnavailable);
	get ariaDisabled() {
		return V(this.#u);
	}
	set ariaDisabled(e) {
		M(this.#u, e);
	}
	#d = /* @__PURE__ */ A(() => ({
		"data-unavailable": Q(this.isUnavailable),
		"data-today": this.isDateToday ? "" : void 0,
		"data-outside-month": this.isOutsideMonth ? "" : void 0,
		"data-outside-visible-months": this.isOutsideVisibleMonths ? "" : void 0,
		"data-focused": this.isFocusedDate ? "" : void 0,
		"data-selected": Q(this.isSelectedDate),
		"data-value": this.opts.date.current.toString(),
		"data-type": y3(this.opts.date.current),
		"data-disabled": Q(this.isDisabled || this.isOutsideMonth && this.root.opts.disableDaysOutsideMonth.current)
	}));
	get sharedDataAttrs() {
		return V(this.#d);
	}
	set sharedDataAttrs(e) {
		M(this.#d, e);
	}
	#f = /* @__PURE__ */ A(() => ({
		id: this.opts.id.current,
		role: "gridcell",
		"aria-selected": og(this.isSelectedDate),
		"aria-disabled": og(this.ariaDisabled),
		...this.sharedDataAttrs,
		[this.root.getBitsAttr("cell")]: "",
		...this.attachment
	}));
	get props() {
		return V(this.#f);
	}
	set props(e) {
		M(this.#f, e);
	}
}, _8 = class e {
	static create(t) {
		return new e(t, h8.get());
	}
	opts;
	cell;
	attachment;
	constructor(e, t) {
		this.opts = e, this.cell = t, this.onclick = this.onclick.bind(this), this.attachment = ag(this.opts.ref);
	}
	#e = /* @__PURE__ */ A(() => this.cell.isOutsideMonth && this.cell.root.opts.disableDaysOutsideMonth.current || this.cell.isDisabled ? void 0 : this.cell.root.tabbableDate && hy(this.cell.opts.date.current, this.cell.root.tabbableDate) ? 0 : -1);
	onclick(e) {
		this.cell.isDisabled || this.cell.root.handleCellClick(e, this.cell.opts.date.current);
	}
	#t = /* @__PURE__ */ A(() => ({
		disabled: this.cell.isDisabled,
		unavailable: this.cell.isUnavailable,
		selected: this.cell.isSelectedDate,
		day: `${this.cell.opts.date.current.day}`
	}));
	get snippetProps() {
		return V(this.#t);
	}
	set snippetProps(e) {
		M(this.#t, e);
	}
	#n = /* @__PURE__ */ A(() => ({
		id: this.opts.id.current,
		role: "button",
		"aria-label": this.cell.labelText,
		"aria-disabled": og(this.cell.ariaDisabled),
		...this.cell.sharedDataAttrs,
		tabindex: V(this.#e),
		[this.cell.root.getBitsAttr("day")]: "",
		"data-bits-day": "",
		onclick: this.onclick,
		...this.attachment
	}));
	get props() {
		return V(this.#n);
	}
	set props(e) {
		M(this.#n, e);
	}
}, v8 = class e {
	static create(t) {
		return new e(t, f8.get());
	}
	opts;
	root;
	#e = /* @__PURE__ */ A(() => this.root.isNextButtonDisabled);
	get isDisabled() {
		return V(this.#e);
	}
	set isDisabled(e) {
		M(this.#e, e);
	}
	attachment;
	constructor(e, t) {
		this.opts = e, this.root = t, this.onclick = this.onclick.bind(this), this.attachment = ag(this.opts.ref);
	}
	onclick(e) {
		this.isDisabled || this.root.nextPage();
	}
	#t = /* @__PURE__ */ A(() => ({
		id: this.opts.id.current,
		role: "button",
		type: "button",
		"aria-disabled": og(this.isDisabled),
		"data-disabled": Q(this.isDisabled),
		disabled: this.isDisabled,
		[this.root.getBitsAttr("next-button")]: "",
		onclick: this.onclick,
		...this.attachment
	}));
	get props() {
		return V(this.#t);
	}
	set props(e) {
		M(this.#t, e);
	}
}, y8 = class e {
	static create(t) {
		return new e(t, f8.get());
	}
	opts;
	root;
	#e = /* @__PURE__ */ A(() => this.root.isPrevButtonDisabled);
	get isDisabled() {
		return V(this.#e);
	}
	set isDisabled(e) {
		M(this.#e, e);
	}
	attachment;
	constructor(e, t) {
		this.opts = e, this.root = t, this.onclick = this.onclick.bind(this), this.attachment = ag(this.opts.ref);
	}
	onclick(e) {
		this.isDisabled || this.root.prevPage();
	}
	#t = /* @__PURE__ */ A(() => ({
		id: this.opts.id.current,
		role: "button",
		type: "button",
		"aria-disabled": og(this.isDisabled),
		"data-disabled": Q(this.isDisabled),
		disabled: this.isDisabled,
		[this.root.getBitsAttr("prev-button")]: "",
		onclick: this.onclick,
		...this.attachment
	}));
	get props() {
		return V(this.#t);
	}
	set props(e) {
		M(this.#t, e);
	}
}, b8 = class e {
	static create(t) {
		return new e(t, f8.get());
	}
	opts;
	root;
	attachment;
	constructor(e, t) {
		this.opts = e, this.root = t, this.attachment = ag(this.opts.ref);
	}
	#e = /* @__PURE__ */ A(() => ({
		id: this.opts.id.current,
		tabindex: -1,
		role: "grid",
		"aria-readonly": og(this.root.opts.readonly.current),
		"aria-disabled": og(this.root.opts.disabled.current),
		"data-readonly": Q(this.root.opts.readonly.current),
		"data-disabled": Q(this.root.opts.disabled.current),
		[this.root.getBitsAttr("grid")]: "",
		...this.attachment
	}));
	get props() {
		return V(this.#e);
	}
	set props(e) {
		M(this.#e, e);
	}
}, x8 = class e {
	static create(t) {
		return new e(t, f8.get());
	}
	opts;
	root;
	attachment;
	constructor(e, t) {
		this.opts = e, this.root = t, this.attachment = ag(this.opts.ref);
	}
	#e = /* @__PURE__ */ A(() => ({
		id: this.opts.id.current,
		"data-disabled": Q(this.root.opts.disabled.current),
		"data-readonly": Q(this.root.opts.readonly.current),
		[this.root.getBitsAttr("grid-body")]: "",
		...this.attachment
	}));
	get props() {
		return V(this.#e);
	}
	set props(e) {
		M(this.#e, e);
	}
}, S8 = class e {
	static create(t) {
		return new e(t, f8.get());
	}
	opts;
	root;
	attachment;
	constructor(e, t) {
		this.opts = e, this.root = t, this.attachment = ag(this.opts.ref);
	}
	#e = /* @__PURE__ */ A(() => ({
		id: this.opts.id.current,
		"data-disabled": Q(this.root.opts.disabled.current),
		"data-readonly": Q(this.root.opts.readonly.current),
		[this.root.getBitsAttr("grid-head")]: "",
		...this.attachment
	}));
	get props() {
		return V(this.#e);
	}
	set props(e) {
		M(this.#e, e);
	}
}, C8 = class e {
	static create(t) {
		return new e(t, f8.get());
	}
	opts;
	root;
	attachment;
	constructor(e, t) {
		this.opts = e, this.root = t, this.attachment = ag(this.opts.ref);
	}
	#e = /* @__PURE__ */ A(() => ({
		id: this.opts.id.current,
		"data-disabled": Q(this.root.opts.disabled.current),
		"data-readonly": Q(this.root.opts.readonly.current),
		[this.root.getBitsAttr("grid-row")]: "",
		...this.attachment
	}));
	get props() {
		return V(this.#e);
	}
	set props(e) {
		M(this.#e, e);
	}
}, w8 = class e {
	static create(t) {
		return new e(t, f8.get());
	}
	opts;
	root;
	attachment;
	constructor(e, t) {
		this.opts = e, this.root = t, this.attachment = ag(this.opts.ref);
	}
	#e = /* @__PURE__ */ A(() => ({
		id: this.opts.id.current,
		"data-disabled": Q(this.root.opts.disabled.current),
		"data-readonly": Q(this.root.opts.readonly.current),
		[this.root.getBitsAttr("head-cell")]: "",
		...this.attachment
	}));
	get props() {
		return V(this.#e);
	}
	set props(e) {
		M(this.#e, e);
	}
}, T8 = class e {
	static create(t) {
		return new e(t, f8.get());
	}
	opts;
	root;
	attachment;
	constructor(e, t) {
		this.opts = e, this.root = t, this.attachment = ag(this.opts.ref);
	}
	#e = /* @__PURE__ */ A(() => ({
		id: this.opts.id.current,
		"data-disabled": Q(this.root.opts.disabled.current),
		"data-readonly": Q(this.root.opts.readonly.current),
		[this.root.getBitsAttr("header")]: "",
		...this.attachment
	}));
	get props() {
		return V(this.#e);
	}
	set props(e) {
		M(this.#e, e);
	}
}, E8 = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"children",
	"child",
	"ref",
	"id"
]), ex = /* @__PURE__ */ U("<div><!></div>");
function tx(e, t) {
	let n = wl();
	O(t, !0);
	let r = Y(t, "ref", 15, null), i = Y(t, "id", 19, () => Cg(n)), a = /* @__PURE__ */ yf(t, E8), o = _8.create({
		id: X(() => i()),
		ref: X(() => r(), (e) => r(e))
	}), s = /* @__PURE__ */ A(() => Z(a, o.props));
	var c = W(), l = F(c), u = (e) => {
		var n = W(), r = F(n);
		{
			let e = /* @__PURE__ */ A(() => ({
				props: V(s),
				...o.snippetProps
			}));
			K(r, () => t.child, () => V(e));
		}
		G(e, n);
	}, d = (e) => {
		var n = ex();
		J(n, () => ({ ...V(s) }));
		var r = P(n), i = (e) => {
			var n = W();
			K(F(n), () => t.children ?? g, () => o.snippetProps), G(e, n);
		}, a = (e) => {
			var t = Cl();
			R(() => nu(t, o.cell.opts.date.current.day)), G(e, t);
		};
		q(r, (e) => {
			t.children ? e(i) : e(a, -1);
		}), D(n), G(e, n);
	};
	q(l, (e) => {
		t.child ? e(u) : e(d, -1);
	}), G(e, c), k();
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/calendar/components/calendar-grid.svelte
var nx = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"children",
	"child",
	"ref",
	"id"
]), rx = /* @__PURE__ */ U("<table><!></table>");
function ix(e, t) {
	let n = wl();
	O(t, !0);
	let r = Y(t, "ref", 15, null), i = Y(t, "id", 19, () => Cg(n)), a = /* @__PURE__ */ yf(t, nx), o = b8.create({
		id: X(() => i()),
		ref: X(() => r(), (e) => r(e))
	}), s = /* @__PURE__ */ A(() => Z(a, o.props));
	var c = W(), l = F(c), u = (e) => {
		var n = W();
		K(F(n), () => t.child, () => ({ props: V(s) })), G(e, n);
	}, d = (e) => {
		var n = rx();
		J(n, () => ({ ...V(s) })), K(P(n), () => t.children ?? g), D(n), G(e, n);
	};
	q(l, (e) => {
		t.child ? e(u) : e(d, -1);
	}), G(e, c), k();
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/calendar/components/calendar-grid-body.svelte
var ax = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"children",
	"child",
	"ref",
	"id"
]), ox = /* @__PURE__ */ U("<tbody><!></tbody>");
function sx(e, t) {
	let n = wl();
	O(t, !0);
	let r = Y(t, "ref", 15, null), i = Y(t, "id", 19, () => Cg(n)), a = /* @__PURE__ */ yf(t, ax), o = x8.create({
		id: X(() => i()),
		ref: X(() => r(), (e) => r(e))
	}), s = /* @__PURE__ */ A(() => Z(a, o.props));
	var c = W(), l = F(c), u = (e) => {
		var n = W();
		K(F(n), () => t.child, () => ({ props: V(s) })), G(e, n);
	}, d = (e) => {
		var n = ox();
		J(n, () => ({ ...V(s) })), K(P(n), () => t.children ?? g), D(n), G(e, n);
	};
	q(l, (e) => {
		t.child ? e(u) : e(d, -1);
	}), G(e, c), k();
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/calendar/components/calendar-cell.svelte
var cx = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"children",
	"child",
	"ref",
	"id",
	"date",
	"month"
]), lx = /* @__PURE__ */ U("<td><!></td>");
function ux(e, t) {
	let n = wl();
	O(t, !0);
	let r = Y(t, "ref", 15, null), i = Y(t, "id", 19, () => Cg(n)), a = /* @__PURE__ */ yf(t, cx), o = g8.create({
		id: X(() => i()),
		ref: X(() => r(), (e) => r(e)),
		date: X(() => t.date),
		month: X(() => t.month)
	}), s = /* @__PURE__ */ A(() => Z(a, o.props));
	var c = W(), l = F(c), u = (e) => {
		var n = W(), r = F(n);
		{
			let e = /* @__PURE__ */ A(() => ({
				props: V(s),
				...o.snippetProps
			}));
			K(r, () => t.child, () => V(e));
		}
		G(e, n);
	}, d = (e) => {
		var n = lx();
		J(n, () => ({ ...V(s) })), K(P(n), () => t.children ?? g, () => o.snippetProps), D(n), G(e, n);
	};
	q(l, (e) => {
		t.child ? e(u) : e(d, -1);
	}), G(e, c), k();
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/calendar/components/calendar-grid-head.svelte
var dx = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"children",
	"child",
	"ref",
	"id"
]), fx = /* @__PURE__ */ U("<thead><!></thead>");
function px(e, t) {
	let n = wl();
	O(t, !0);
	let r = Y(t, "ref", 15, null), i = Y(t, "id", 19, () => Cg(n)), a = /* @__PURE__ */ yf(t, dx), o = S8.create({
		id: X(() => i()),
		ref: X(() => r(), (e) => r(e))
	}), s = /* @__PURE__ */ A(() => Z(a, o.props));
	var c = W(), l = F(c), u = (e) => {
		var n = W();
		K(F(n), () => t.child, () => ({ props: V(s) })), G(e, n);
	}, d = (e) => {
		var n = fx();
		J(n, () => ({ ...V(s) })), K(P(n), () => t.children ?? g), D(n), G(e, n);
	};
	q(l, (e) => {
		t.child ? e(u) : e(d, -1);
	}), G(e, c), k();
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/calendar/components/calendar-head-cell.svelte
var mx = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"children",
	"child",
	"ref",
	"id"
]), hx = /* @__PURE__ */ U("<th><!></th>");
function gx(e, t) {
	let n = wl();
	O(t, !0);
	let r = Y(t, "ref", 15, null), i = Y(t, "id", 19, () => Cg(n)), a = /* @__PURE__ */ yf(t, mx), o = w8.create({
		id: X(() => i()),
		ref: X(() => r(), (e) => r(e))
	}), s = /* @__PURE__ */ A(() => Z(a, o.props));
	var c = W(), l = F(c), u = (e) => {
		var n = W();
		K(F(n), () => t.child, () => ({ props: V(s) })), G(e, n);
	}, d = (e) => {
		var n = hx();
		J(n, () => ({ ...V(s) })), K(P(n), () => t.children ?? g), D(n), G(e, n);
	};
	q(l, (e) => {
		t.child ? e(u) : e(d, -1);
	}), G(e, c), k();
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/calendar/components/calendar-grid-row.svelte
var _x = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"children",
	"child",
	"ref",
	"id"
]), vx = /* @__PURE__ */ U("<tr><!></tr>");
function yx(e, t) {
	let n = wl();
	O(t, !0);
	let r = Y(t, "ref", 15, null), i = Y(t, "id", 19, () => Cg(n)), a = /* @__PURE__ */ yf(t, _x), o = C8.create({
		id: X(() => i()),
		ref: X(() => r(), (e) => r(e))
	}), s = /* @__PURE__ */ A(() => Z(a, o.props));
	var c = W(), l = F(c), u = (e) => {
		var n = W();
		K(F(n), () => t.child, () => ({ props: V(s) })), G(e, n);
	}, d = (e) => {
		var n = vx();
		J(n, () => ({ ...V(s) })), K(P(n), () => t.children ?? g), D(n), G(e, n);
	};
	q(l, (e) => {
		t.child ? e(u) : e(d, -1);
	}), G(e, c), k();
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/calendar/components/calendar-header.svelte
var bx = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"children",
	"child",
	"ref",
	"id"
]), xx = /* @__PURE__ */ U("<header><!></header>");
function Sx(e, t) {
	let n = wl();
	O(t, !0);
	let r = Y(t, "ref", 15, null), i = Y(t, "id", 19, () => Cg(n)), a = /* @__PURE__ */ yf(t, bx), o = T8.create({
		id: X(() => i()),
		ref: X(() => r(), (e) => r(e))
	}), s = /* @__PURE__ */ A(() => Z(a, o.props));
	var c = W(), l = F(c), u = (e) => {
		var n = W();
		K(F(n), () => t.child, () => ({ props: V(s) })), G(e, n);
	}, d = (e) => {
		var n = xx();
		J(n, () => ({ ...V(s) })), K(P(n), () => t.children ?? g), D(n), G(e, n);
	};
	q(l, (e) => {
		t.child ? e(u) : e(d, -1);
	}), G(e, c), k();
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/calendar/components/calendar-heading.svelte
var Cx = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"children",
	"child",
	"ref",
	"id"
]), wx = /* @__PURE__ */ U("<div><!></div>");
function Tx(e, t) {
	let n = wl();
	O(t, !0);
	let r = Y(t, "ref", 15, null), i = Y(t, "id", 19, () => Cg(n)), a = /* @__PURE__ */ yf(t, Cx), o = m8.create({
		id: X(() => i()),
		ref: X(() => r(), (e) => r(e))
	}), s = /* @__PURE__ */ A(() => Z(a, o.props));
	var c = W(), l = F(c), u = (e) => {
		var n = W();
		K(F(n), () => t.child, () => ({
			props: V(s),
			headingValue: o.root.headingValue
		})), G(e, n);
	}, d = (e) => {
		var n = wx();
		J(n, () => ({ ...V(s) }));
		var r = P(n), i = (e) => {
			var n = W();
			K(F(n), () => t.children ?? g, () => ({ headingValue: o.root.headingValue })), G(e, n);
		}, a = (e) => {
			var t = Cl();
			R(() => nu(t, o.root.headingValue)), G(e, t);
		};
		q(r, (e) => {
			t.children ? e(i) : e(a, -1);
		}), D(n), G(e, n);
	};
	q(l, (e) => {
		t.child ? e(u) : e(d, -1);
	}), G(e, c), k();
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/calendar/components/calendar-next-button.svelte
var Ex = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"children",
	"child",
	"id",
	"ref",
	"tabindex",
	"aria-label"
]), e5 = /* @__PURE__ */ U("<button><!></button>");
function t5(e, t) {
	let n = wl();
	O(t, !0);
	let r = Y(t, "id", 19, () => Cg(n)), i = Y(t, "ref", 15, null), a = Y(t, "tabindex", 3, 0), o = Y(t, "aria-label", 3, "Next"), s = /* @__PURE__ */ yf(t, Ex), c = v8.create({
		id: X(() => r()),
		ref: X(() => i(), (e) => i(e))
	}), l = /* @__PURE__ */ A(() => Z(s, c.props, {
		tabindex: a(),
		"aria-label": o()
	}));
	var u = W(), d = F(u), f = (e) => {
		var n = W();
		K(F(n), () => t.child, () => ({ props: V(l) })), G(e, n);
	}, p = (e) => {
		var n = e5();
		J(n, () => ({ ...V(l) })), K(P(n), () => t.children ?? g), D(n), G(e, n);
	};
	q(d, (e) => {
		t.child ? e(f) : e(p, -1);
	}), G(e, u), k();
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/calendar/components/calendar-prev-button.svelte
var n5 = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"children",
	"child",
	"id",
	"ref",
	"tabindex",
	"aria-label"
]), r5 = /* @__PURE__ */ U("<button><!></button>");
function i5(e, t) {
	let n = wl();
	O(t, !0);
	let r = Y(t, "id", 19, () => Cg(n)), i = Y(t, "ref", 15, null), a = Y(t, "tabindex", 3, 0), o = Y(t, "aria-label", 3, "Previous"), s = /* @__PURE__ */ yf(t, n5), c = y8.create({
		id: X(() => r()),
		ref: X(() => i(), (e) => i(e))
	}), l = /* @__PURE__ */ A(() => Z(s, c.props, {
		tabindex: a(),
		"aria-label": o()
	}));
	var u = W(), d = F(u), f = (e) => {
		var n = W();
		K(F(n), () => t.child, () => ({ props: V(l) })), G(e, n);
	}, p = (e) => {
		var n = r5();
		J(n, () => ({ ...V(l) })), K(P(n), () => t.children ?? g), D(n), G(e, n);
	};
	q(d, (e) => {
		t.child ? e(f) : e(p, -1);
	}), G(e, u), k();
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/utilities/hidden-input.svelte
var a5 = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"value"
]), o5 = /* @__PURE__ */ U("<input/>");
function s5(e, t) {
	O(t, !0);
	let n = Y(t, "value", 15), r = /* @__PURE__ */ yf(t, a5), i = /* @__PURE__ */ A(() => Z(r, {
		"aria-hidden": "true",
		tabindex: -1,
		style: {
			...ih,
			position: "absolute",
			top: "0",
			left: "0"
		}
	}));
	var a = W(), o = F(a), s = (e) => {
		var t = o5();
		J(t, () => ({
			...V(i),
			value: n(),
			defaultChecked: V(i).checked
		})), G(e, t);
	}, c = (e) => {
		var t = o5(), r = (e) => n(e.currentTarget.value);
		J(t, () => ({
			...V(i),
			value: n(),
			defaultValue: n() ?? "",
			oninput: r
		})), G(e, t);
	};
	q(o, (e) => {
		V(i).type === "checkbox" ? e(s) : e(c, -1);
	}), G(e, a), k();
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/utilities/floating-layer/floating-root.svelte.js
var c5 = new ph("Floating.Root"), l5 = new ph("Floating.Root"), u5 = class e {
	static create(t = !1) {
		return t ? l5.set(new e()) : c5.set(new e());
	}
	anchorNode = gp(null);
	customAnchorNode = gp(null);
	#e = /* @__PURE__ */ j([]);
	get triggerNode() {
		return V(this.#e).at(-1)?.current ?? null;
	}
	registerTriggerNode(e) {
		return M(this.#e, [...V(this.#e), e]), () => {
			M(this.#e, V(this.#e).filter((t) => t !== e));
		};
	}
	constructor() {
		L(() => {
			this.customAnchorNode.current ? typeof this.customAnchorNode.current == "string" ? this.anchorNode.current = document.querySelector(this.customAnchorNode.current) : this.anchorNode.current = this.customAnchorNode.current : this.anchorNode.current = this.triggerNode;
		});
	}
}, d5 = class e {
	static create(t, n = !1) {
		return n ? new e(t, l5.get()) : new e(t, c5.get());
	}
	opts;
	root;
	constructor(e, t) {
		this.opts = e, this.root = t, yh(t.registerTriggerNode(e.virtualEl && e.virtualEl.current ? hp(e.virtualEl.current) : e.ref));
	}
};
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/utilities/floating-layer/components/floating-layer.svelte
function f5(e, t) {
	O(t, !0);
	let n = Y(t, "tooltip", 3, !1);
	u5.create(H(() => n()));
	var r = W();
	K(F(r), () => t.children ?? g), G(e, r), k();
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/internal/floating-svelte/floating-utils.svelte.js
function p5(e) {
	return typeof e == "function" ? e() : e;
}
function m5(e) {
	return typeof window > "u" ? 1 : (e.ownerDocument.defaultView || window).devicePixelRatio || 1;
}
function h5(e, t) {
	let n = m5(e);
	return Math.round(t * n) / n;
}
function g5(e) {
	return {
		[`--bits-${e}-content-transform-origin`]: "var(--bits-floating-transform-origin)",
		[`--bits-${e}-content-available-width`]: "var(--bits-floating-available-width)",
		[`--bits-${e}-content-available-height`]: "var(--bits-floating-available-height)",
		[`--bits-${e}-anchor-width`]: "var(--bits-floating-anchor-width)",
		[`--bits-${e}-anchor-height`]: "var(--bits-floating-anchor-height)"
	};
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/utilities/floating-layer/components/floating-layer-anchor.svelte
function _5(e, t) {
	O(t, !0);
	let n = Y(t, "tooltip", 3, !1);
	d5.create({
		id: X(() => t.id),
		virtualEl: X(() => t.virtualEl),
		ref: H(() => t.ref)
	}, H(() => n()));
	var r = W();
	K(F(r), () => t.children ?? g), G(e, r), k();
}
// node_modules/.pnpm/@floating-ui+utils@0.2.12/node_modules/@floating-ui/utils/dist/floating-ui.utils.mjs
var v5 = [
	"top",
	"right",
	"bottom",
	"left"
], y5 = Math.min, b5 = Math.max, x5 = Math.round, S5 = Math.floor, C5 = (e) => ({
	x: e,
	y: e
}), w5 = {
	left: "right",
	right: "left",
	bottom: "top",
	top: "bottom"
};
function T5(e, t, n) {
	return b5(e, y5(t, n));
}
function E5(e, t) {
	return typeof e == "function" ? e(t) : e;
}
function e7(e) {
	return e.split("-")[0];
}
function t7(e) {
	return e.split("-")[1];
}
function n7(e) {
	return e === "x" ? "y" : "x";
}
function r7(e) {
	return e === "y" ? "height" : "width";
}
function i7(e) {
	let t = e[0];
	return t === "t" || t === "b" ? "y" : "x";
}
function a7(e) {
	return n7(i7(e));
}
function o7(e) {
	return e.includes("start") ? e.replace("start", "end") : e.replace("end", "start");
}
var s7 = ["left", "right"], c7 = ["right", "left"], l7 = ["top", "bottom"], u7 = ["bottom", "top"];
function d7(e, t, n) {
	switch (e) {
		case "top":
		case "bottom": return n ? t ? c7 : s7 : t ? s7 : c7;
		case "left":
		case "right": return t ? l7 : u7;
		default: return [];
	}
}
function f7(e) {
	let t = e7(e);
	return w5[t] + e.slice(t.length);
}
function p7(e) {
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
function m7(e) {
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
// node_modules/.pnpm/@floating-ui+core@1.8.0/node_modules/@floating-ui/core/dist/floating-ui.core.mjs
function h7(e, t, n) {
	let { reference: r, floating: i } = e, a = i7(t), o = a7(t), s = r7(o), c = e7(t), l = a === "y", u = r.x + r.width / 2 - i.width / 2, d = r.y + r.height / 2 - i.height / 2, f = r[s] / 2 - i[s] / 2, p;
	switch (c) {
		case "top":
			p = {
				x: u,
				y: r.y - i.height
			};
			break;
		case "bottom":
			p = {
				x: u,
				y: r.y + r.height
			};
			break;
		case "right":
			p = {
				x: r.x + r.width,
				y: d
			};
			break;
		case "left":
			p = {
				x: r.x - i.width,
				y: d
			};
			break;
		default: p = {
			x: r.x,
			y: r.y
		};
	}
	let m = t7(t);
	return m && (p[o] += f * (m === "end" ? 1 : -1) * (n && l ? -1 : 1)), p;
}
async function g7(e, t) {
	t === void 0 && (t = {});
	let { x: n, y: r, platform: i, rects: a, elements: o, strategy: s } = e, { boundary: c = "clippingAncestors", rootBoundary: l = "viewport", elementContext: u = "floating", altBoundary: d = !1, padding: f = 0 } = E5(t, e), p = p7(f), m = o[d ? u === "floating" ? "reference" : "floating" : u], h = m7(await i.getClippingRect({
		element: await (i.isElement == null ? void 0 : i.isElement(m)) ?? !0 ? m : m.contextElement || await (i.getDocumentElement == null ? void 0 : i.getDocumentElement(o.floating)),
		boundary: c,
		rootBoundary: l,
		strategy: s
	})), g = u === "floating" ? {
		x: n,
		y: r,
		width: a.floating.width,
		height: a.floating.height
	} : a.reference, _ = await (i.getOffsetParent == null ? void 0 : i.getOffsetParent(o.floating)), v = await (i.isElement == null ? void 0 : i.isElement(_)) && await (i.getScale == null ? void 0 : i.getScale(_)) || {
		x: 1,
		y: 1
	}, y = m7(i.convertOffsetParentRelativeRectToViewportRelativeRect ? await i.convertOffsetParentRelativeRectToViewportRelativeRect({
		elements: o,
		rect: g,
		offsetParent: _,
		strategy: s
	}) : g);
	return {
		top: (h.top - y.top + p.top) / v.y,
		bottom: (y.bottom - h.bottom + p.bottom) / v.y,
		left: (h.left - y.left + p.left) / v.x,
		right: (y.right - h.right + p.right) / v.x
	};
}
var _7 = 50, v7 = async (e, t, n) => {
	let { placement: r = "bottom", strategy: i = "absolute", middleware: a = [], platform: o } = n, s = o.detectOverflow ? o : {
		...o,
		detectOverflow: g7
	}, c = await (o.isRTL == null ? void 0 : o.isRTL(t)), l = await o.getElementRects({
		reference: e,
		floating: t,
		strategy: i
	}), { x: u, y: d } = h7(l, r, c), f = r, p = 0, m = {};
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
		}, x && p < _7 && (p++, typeof x == "object" && (x.placement && (f = x.placement), x.rects && (l = x.rects === !0 ? await o.getElementRects({
			reference: e,
			floating: t,
			strategy: i
		}) : x.rects), {x: u, y: d} = h7(l, f, c)), n = -1);
	}
	return {
		x: u,
		y: d,
		placement: f,
		strategy: i,
		middlewareData: m
	};
}, y7 = (e) => ({
	name: "arrow",
	options: e,
	async fn(t) {
		let { x: n, y: r, placement: i, rects: a, platform: o, elements: s, middlewareData: c } = t, { element: l, padding: u = 0 } = E5(e, t) || {};
		if (l == null) return {};
		let d = p7(u), f = {
			x: n,
			y: r
		}, p = a7(i), m = r7(p), h = await o.getDimensions(l), g = p === "y", _ = g ? "top" : "left", v = g ? "bottom" : "right", y = g ? "clientHeight" : "clientWidth", b = a.reference[m] + a.reference[p] - f[p] - a.floating[m], x = f[p] - a.reference[p], S = await (o.getOffsetParent == null ? void 0 : o.getOffsetParent(l)), C = S ? S[y] : 0;
		C && await (o.isElement == null ? void 0 : o.isElement(S)) || (C = s.floating[y] || a.floating[m]);
		let w = b / 2 - x / 2, ee = C / 2 - h[m] / 2 - 1, te = y5(d[_], ee), ne = y5(d[v], ee), re = C - h[m] - ne, ie = C / 2 - h[m] / 2 + w, ae = T5(te, ie, re), oe = !c.arrow && t7(i) != null && ie !== ae && a.reference[m] / 2 - (ie < te ? te : ne) - h[m] / 2 < 0, se = oe ? ie < te ? ie - te : ie - re : 0;
		return {
			[p]: f[p] + se,
			data: {
				[p]: ae,
				centerOffset: ie - ae - se,
				...oe && { alignmentOffset: se }
			},
			reset: oe
		};
	}
}), b7 = function(e) {
	return e === void 0 && (e = {}), {
		name: "flip",
		options: e,
		async fn(t) {
			var n, r, i;
			let { placement: a, middlewareData: o, rects: s, initialPlacement: c, platform: l, elements: u } = t, { mainAxis: d = !0, crossAxis: f = !0, fallbackPlacements: p, fallbackStrategy: m = "bestFit", fallbackAxisSideDirection: h = "none", flipAlignment: g = !0, ..._ } = E5(e, t);
			if ((i = o.arrow) != null && i.alignmentOffset) return {};
			let v = e7(a), y = i7(c), b = e7(c) === c, x = await (l.isRTL == null ? void 0 : l.isRTL(u.floating)), S = p || (b || !g ? [f7(c)] : (n = c, r = f7(n), [
				o7(n),
				r,
				o7(r)
			])), C = h !== "none";
			!p && C && S.push(...function(e, t, n, r) {
				let i = t7(e), a = d7(e7(e), n === "start", r);
				return i && (a = a.map((e) => e + "-" + i), t && (a = a.concat(a.map(o7)))), a;
			}(c, g, h, x));
			let w = [c, ...S], ee = await l.detectOverflow(t, _), te = [], ne = o.flip?.overflows || [];
			if (d && te.push(ee[v]), f) {
				let e = function(e, t, n) {
					n === void 0 && (n = !1);
					let r = t7(e), i = a7(e), a = r7(i), o = i === "x" ? r === (n ? "end" : "start") ? "right" : "left" : r === "start" ? "bottom" : "top";
					return t.reference[a] > t.floating[a] && (o = f7(o)), [o, f7(o)];
				}(a, s, x);
				te.push(ee[e[0]], ee[e[1]]);
			}
			if (ne = [...ne, {
				placement: a,
				overflows: te
			}], !te.every((e) => e <= 0)) {
				let e = (o.flip?.index || 0) + 1, t = w[e];
				if (t && (f !== "alignment" || y === i7(t) || ne.every((e) => i7(e.placement) !== y || e.overflows[0] > 0))) return {
					data: {
						index: e,
						overflows: ne
					},
					reset: { placement: t }
				};
				let n = ne.filter((e) => e.overflows[0] <= 0).sort((e, t) => e.overflows[1] - t.overflows[1])[0]?.placement;
				if (!n) switch (m) {
					case "bestFit": {
						let e = ne.filter((e) => {
							if (C) {
								let t = i7(e.placement);
								return t === y || t === "y";
							}
							return !0;
						}).map((e) => [e.placement, e.overflows.filter((e) => e > 0).reduce((e, t) => e + t, 0)]).sort((e, t) => e[1] - t[1])[0]?.[0];
						e && (n = e);
						break;
					}
					case "initialPlacement": n = c;
				}
				if (a !== n) return { reset: { placement: n } };
			}
			return {};
		}
	};
};
function x7(e, t) {
	return {
		top: e.top - t.height,
		right: e.right - t.width,
		bottom: e.bottom - t.height,
		left: e.left - t.width
	};
}
function S7(e) {
	return v5.some((t) => e[t] >= 0);
}
var C7 = function(e) {
	return e === void 0 && (e = {}), {
		name: "hide",
		options: e,
		async fn(t) {
			let { rects: n, platform: r } = t, { strategy: i = "referenceHidden", ...a } = E5(e, t);
			switch (i) {
				case "referenceHidden": {
					let e = x7(await r.detectOverflow(t, {
						...a,
						elementContext: "reference"
					}), n.reference);
					return { data: {
						referenceHiddenOffsets: e,
						referenceHidden: S7(e)
					} };
				}
				case "escaped": {
					let e = x7(await r.detectOverflow(t, {
						...a,
						altBoundary: !0
					}), n.floating);
					return { data: {
						escapedOffsets: e,
						escaped: S7(e)
					} };
				}
				default: return {};
			}
		}
	};
}, w7 = /*#__PURE__*/ new Set(["left", "top"]);
async function T7(e, t) {
	let { placement: n, platform: r, elements: i } = e, a = await (r.isRTL == null ? void 0 : r.isRTL(i.floating)), o = e7(n), s = t7(n), c = i7(n) === "y", l = w7.has(o) ? -1 : 1, u = a && c ? -1 : 1, d = E5(t, e), { mainAxis: f, crossAxis: p, alignmentAxis: m } = typeof d == "number" ? {
		mainAxis: d,
		crossAxis: 0,
		alignmentAxis: null
	} : {
		mainAxis: d.mainAxis || 0,
		crossAxis: d.crossAxis || 0,
		alignmentAxis: d.alignmentAxis
	};
	return s && typeof m == "number" && (p = s === "end" ? m * -1 : m), c ? {
		x: p * u,
		y: f * l
	} : {
		x: f * l,
		y: p * u
	};
}
var E7 = function(e) {
	return e === void 0 && (e = 0), {
		name: "offset",
		options: e,
		async fn(t) {
			var n;
			let { x: r, y: i, placement: a, middlewareData: o } = t, s = await T7(t, e);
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
}, e9 = function(e) {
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
			} }, ...l } = E5(e, t), u = {
				x: n,
				y: r
			}, d = await a.detectOverflow(t, l), f = i7(i), p = n7(f), m = u[p], h = u[f], g = (e, t) => T5(t + d[e === "y" ? "top" : "left"], t, t - d[e === "y" ? "bottom" : "right"]);
			o && (m = g(p, m)), s && (h = g(f, h));
			let _ = c.fn({
				...t,
				[p]: m,
				[f]: h
			});
			return {
				..._,
				data: {
					x: _.x - n,
					y: _.y - r,
					enabled: {
						[p]: o,
						[f]: s
					}
				}
			};
		}
	};
}, t9 = function(e) {
	return e === void 0 && (e = {}), {
		options: e,
		fn(t) {
			let { x: n, y: r, placement: i, rects: a, middlewareData: o } = t, { offset: s = 0, mainAxis: c = !0, crossAxis: l = !0 } = E5(e, t), u = {
				x: n,
				y: r
			}, d = i7(i), f = n7(d), p = u[f], m = u[d], h = E5(s, t), g = typeof h == "number" ? {
				mainAxis: h,
				crossAxis: 0
			} : {
				mainAxis: h.mainAxis ?? 0,
				crossAxis: h.crossAxis ?? 0
			};
			if (c) {
				let e = f === "y" ? "height" : "width", t = a.reference[f] - a.floating[e] + g.mainAxis, n = a.reference[f] + a.reference[e] - g.mainAxis;
				p < t ? p = t : p > n && (p = n);
			}
			if (l) {
				let e = f === "y" ? "width" : "height", t = w7.has(e7(i)), n = a.reference[d] - a.floating[e] + (t && o.offset?.[d] || 0) + (t ? 0 : g.crossAxis), r = a.reference[d] + a.reference[e] + (t ? 0 : o.offset?.[d] || 0) - (t ? g.crossAxis : 0);
				m < n ? m = n : m > r && (m = r);
			}
			return {
				[f]: p,
				[d]: m
			};
		}
	};
}, n9 = function(e) {
	return e === void 0 && (e = {}), {
		name: "size",
		options: e,
		async fn(t) {
			let { placement: n, rects: r, platform: i, elements: a } = t, { apply: o = () => {}, ...s } = E5(e, t), c = await i.detectOverflow(t, s), l = e7(n), u = t7(n), d = i7(n) === "y", { width: f, height: p } = r.floating, m, h;
			l === "top" || l === "bottom" ? (m = l, h = u === (await (i.isRTL == null ? void 0 : i.isRTL(a.floating)) ? "start" : "end") ? "left" : "right") : (h = l, m = u === "end" ? "top" : "bottom");
			let g = p - c.top - c.bottom, _ = f - c.left - c.right, v = y5(p - c[m], g), y = y5(f - c[h], _), b = t.middlewareData.shift, x = !b, S = v, C = y;
			b != null && b.enabled.x && (C = _), b != null && b.enabled.y && (S = g), x && !u && (d ? C = f - 2 * b5(c.left, c.right) : S = p - 2 * b5(c.top, c.bottom)), await o({
				...t,
				availableWidth: C,
				availableHeight: S
			});
			let w = await i.getDimensions(a.floating);
			return f !== w.width || p !== w.height ? { reset: { rects: !0 } } : {};
		}
	};
};
// node_modules/.pnpm/@floating-ui+utils@0.2.12/node_modules/@floating-ui/utils/dist/floating-ui.utils.dom.mjs
function r9() {
	return typeof window < "u";
}
function i9(e) {
	return s9(e) ? (e.nodeName || "").toLowerCase() : "#document";
}
function a9(e) {
	var t;
	return (e == null || (t = e.ownerDocument) == null ? void 0 : t.defaultView) || window;
}
function o9(e) {
	return ((s9(e) ? e.ownerDocument : e.document) || window.document)?.documentElement;
}
function s9(e) {
	return r9() ? e instanceof Node || e instanceof a9(e).Node : !1;
}
function c9(e) {
	return r9() ? e instanceof Element || e instanceof a9(e).Element : !1;
}
function l9(e) {
	return r9() ? e instanceof HTMLElement || e instanceof a9(e).HTMLElement : !1;
}
function u9(e) {
	return !r9() || typeof ShadowRoot > "u" ? !1 : e instanceof ShadowRoot || e instanceof a9(e).ShadowRoot;
}
function d9(e) {
	let { overflow: t, overflowX: n, overflowY: r, display: i } = S9(e);
	return /auto|scroll|overlay|hidden|clip/.test(t + r + n) && i !== "inline" && i !== "contents";
}
function f9(e) {
	return /^(table|td|th)$/.test(i9(e));
}
function p9(e) {
	try {
		if (e.matches(":popover-open")) return !0;
	} catch {}
	try {
		return e.matches(":modal");
	} catch {
		return !1;
	}
}
var m9 = /transform|translate|scale|rotate|perspective|filter/, h9 = /paint|layout|strict|content/, g9 = (e) => !!e && e !== "none", _9;
function v9(e) {
	let t = c9(e) ? S9(e) : e;
	return g9(t.transform) || g9(t.translate) || g9(t.scale) || g9(t.rotate) || g9(t.perspective) || !b9() && (g9(t.backdropFilter) || g9(t.filter)) || m9.test(t.willChange || "") || h9.test(t.contain || "");
}
function y9(e) {
	let t = w9(e);
	for (; l9(t) && !x9(t);) {
		if (v9(t)) return t;
		if (p9(t)) return null;
		t = w9(t);
	}
	return null;
}
function b9() {
	return _9 ??= typeof CSS < "u" && CSS.supports && CSS.supports("-webkit-backdrop-filter", "none");
}
function x9(e) {
	return /^(html|body|#document)$/.test(i9(e));
}
function S9(e) {
	return a9(e).getComputedStyle(e);
}
function C9(e) {
	return c9(e) ? {
		scrollLeft: e.scrollLeft,
		scrollTop: e.scrollTop
	} : {
		scrollLeft: e.scrollX,
		scrollTop: e.scrollY
	};
}
function w9(e) {
	if (i9(e) === "html") return e;
	let t = e.assignedSlot || e.parentNode || u9(e) && e.host || o9(e);
	return u9(t) ? t.host : t;
}
function T9(e) {
	let t = w9(e);
	return x9(t) ? (e.ownerDocument || e).body : l9(t) && d9(t) ? t : T9(t);
}
function E9(e, t, n) {
	t === void 0 && (t = []), n === void 0 && (n = !0);
	let r = T9(e), i = r === e.ownerDocument?.body, a = a9(r);
	if (i) {
		let e = eS(a);
		return t.concat(a, a.visualViewport || [], d9(r) ? r : [], e && n ? E9(e) : []);
	}
	return t.concat(r, E9(r, [], n));
}
function eS(e) {
	return e.parent && Object.getPrototypeOf(e.parent) ? e.frameElement : null;
}
// node_modules/.pnpm/@floating-ui+dom@1.8.0/node_modules/@floating-ui/dom/dist/floating-ui.dom.mjs
function tS(e) {
	let t = S9(e), n = parseFloat(t.width) || 0, r = parseFloat(t.height) || 0, i = l9(e), a = i ? e.offsetWidth : n, o = i ? e.offsetHeight : r, s = x5(n) !== a || x5(r) !== o;
	return s && (n = a, r = o), {
		width: n,
		height: r,
		$: s
	};
}
function nS(e) {
	return c9(e) ? e : e.contextElement;
}
function rS(e) {
	let t = nS(e);
	if (!l9(t)) return C5(1);
	let n = t.getBoundingClientRect(), { width: r, height: i, $: a } = tS(t), o = (a ? x5(n.width) : n.width) / r, s = (a ? x5(n.height) : n.height) / i;
	return o && Number.isFinite(o) || (o = 1), s && Number.isFinite(s) || (s = 1), {
		x: o,
		y: s
	};
}
var iS = /*#__PURE__*/ C5(0);
function aS(e) {
	let t = a9(e);
	return !b9() || !t.visualViewport ? iS : {
		x: t.visualViewport.offsetLeft,
		y: t.visualViewport.offsetTop
	};
}
function oS(e, t, n, r) {
	t === void 0 && (t = !1), n === void 0 && (n = !1);
	let i = e.getBoundingClientRect(), a = nS(e), o = C5(1);
	t && (r ? c9(r) && (o = rS(r)) : o = rS(e));
	let s = function(e, t, n) {
		return t === void 0 && (t = !1), !!n && t && n === a9(e);
	}(a, n, r) ? aS(a) : C5(0), c = (i.left + s.x) / o.x, l = (i.top + s.y) / o.y, u = i.width / o.x, d = i.height / o.y;
	if (a && r) {
		let e = a9(a), t = c9(r) ? a9(r) : r, n = e, i = eS(n);
		for (; i && t !== n;) {
			let e = rS(i), t = i.getBoundingClientRect(), r = S9(i), a = t.left + (i.clientLeft + parseFloat(r.paddingLeft)) * e.x, o = t.top + (i.clientTop + parseFloat(r.paddingTop)) * e.y;
			c *= e.x, l *= e.y, u *= e.x, d *= e.y, c += a, l += o, n = a9(i), i = eS(n);
		}
	}
	return m7({
		width: u,
		height: d,
		x: c,
		y: l
	});
}
function sS(e, t) {
	let n = C9(e).scrollLeft;
	return t ? t.left + n : oS(o9(e)).left + n;
}
function cS(e, t) {
	let n = e.getBoundingClientRect();
	return {
		x: n.left + t.scrollLeft - sS(e, n),
		y: n.top + t.scrollTop
	};
}
function lS(e) {
	let t = C9(e), n = e.ownerDocument.body, r = b5(e.scrollWidth, e.clientWidth, n.scrollWidth, n.clientWidth), i = b5(e.scrollHeight, e.clientHeight, n.scrollHeight, n.clientHeight), a = -t.scrollLeft + sS(e), o = -t.scrollTop;
	return S9(n).direction === "rtl" && (a += b5(e.clientWidth, n.clientWidth) - r), {
		width: r,
		height: i,
		x: a,
		y: o
	};
}
var uS = 25;
function dS(e, t, n) {
	n === void 0 && (n = "viewport");
	let r = n === "layoutViewport", i = a9(e), a = o9(e), o = i.visualViewport, s = a.clientWidth, c = a.clientHeight, l = 0, u = 0;
	if (o) {
		let e = !b9() || t === "fixed";
		r ? e || (l = -o.offsetLeft, u = -o.offsetTop) : (s = o.width, c = o.height, e && (l = o.offsetLeft, u = o.offsetTop));
	}
	if (sS(a) <= 0) {
		let e = a.ownerDocument, t = e.body, n = getComputedStyle(t), r = e.compatMode === "CSS1Compat" && parseFloat(n.marginLeft) + parseFloat(n.marginRight) || 0, i = Math.abs(a.clientWidth - t.clientWidth - r), o = getComputedStyle(a).scrollbarGutter === "stable both-edges" ? i / 2 : i;
		o <= uS && (s -= o);
	}
	return {
		width: s,
		height: c,
		x: l,
		y: u
	};
}
function fS(e, t, n) {
	let r;
	if (t === "viewport" || t === "layoutViewport") r = dS(e, n, t);
	else if (t === "document") r = lS(o9(e));
	else if (c9(t)) r = function(e, t) {
		let n = oS(e, !0, t === "fixed"), r = n.top + e.clientTop, i = n.left + e.clientLeft, a = rS(e);
		return {
			width: e.clientWidth * a.x,
			height: e.clientHeight * a.y,
			x: i * a.x,
			y: r * a.y
		};
	}(t, n);
	else {
		let n = aS(e);
		r = {
			x: t.x - n.x,
			y: t.y - n.y,
			width: t.width,
			height: t.height
		};
	}
	return m7(r);
}
function pS(e, t) {
	let n = t.get(e);
	if (n) return n;
	let r = E9(e, [], !1).filter((e) => c9(e) && i9(e) !== "body"), i = null, a = S9(e).position === "fixed", o = a ? w9(e) : e;
	for (; c9(o) && !x9(o);) {
		let e = S9(o), t = v9(o), n = i ? i.position : a ? "fixed" : "";
		!t && (n === "fixed" || n === "absolute" && e.position === "static") ? r = r.filter((e) => e !== o) : i = e, o = w9(o);
	}
	return t.set(e, r), r;
}
function mS(e, t, n) {
	let r = l9(t), i = o9(t), a = n === "fixed", o = oS(e, !0, a, t), s = {
		scrollLeft: 0,
		scrollTop: 0
	}, c = C5(0);
	if ((r || !a) && ((i9(t) !== "body" || d9(i)) && (s = C9(t)), r)) {
		let e = oS(t, !0, a, t);
		c.x = e.x + t.clientLeft, c.y = e.y + t.clientTop;
	}
	!r && i && (c.x = sS(i));
	let l = i && !r && !a ? cS(i, s) : C5(0);
	return {
		x: o.left + s.scrollLeft - c.x - l.x,
		y: o.top + s.scrollTop - c.y - l.y,
		width: o.width,
		height: o.height
	};
}
function hS(e) {
	return S9(e).position === "static";
}
function gS(e, t) {
	if (!l9(e) || S9(e).position === "fixed") return null;
	if (t) return t(e);
	let n = e.offsetParent;
	return o9(e) === n && (n = n.ownerDocument.body), n;
}
function _S(e, t) {
	let n = a9(e);
	if (p9(e)) return n;
	if (!l9(e)) {
		let t = w9(e);
		for (; t && !x9(t);) {
			if (c9(t) && !hS(t)) return t;
			t = w9(t);
		}
		return n;
	}
	let r = gS(e, t);
	for (; r && f9(r) && hS(r);) r = gS(r, t);
	return r && x9(r) && hS(r) && !v9(r) ? n : r || y9(e) || n;
}
var vS = {
	convertOffsetParentRelativeRectToViewportRelativeRect: function(e) {
		let { elements: t, rect: n, offsetParent: r, strategy: i } = e, a = i === "fixed", o = o9(r), s = t ? p9(t.floating) : !1;
		if (r === o || s && a) return n;
		let c = {
			scrollLeft: 0,
			scrollTop: 0
		}, l = C5(1), u = C5(0), d = l9(r);
		if ((d || !a) && ((i9(r) !== "body" || d9(o)) && (c = C9(r)), d)) {
			let e = oS(r);
			l = rS(r), u.x = e.x + r.clientLeft, u.y = e.y + r.clientTop;
		}
		let f = o && !d && !a ? cS(o, c) : C5(0);
		return {
			width: n.width * l.x,
			height: n.height * l.y,
			x: n.x * l.x - c.scrollLeft * l.x + u.x + f.x,
			y: n.y * l.y - c.scrollTop * l.y + u.y + f.y
		};
	},
	getDocumentElement: o9,
	getClippingRect: function(e) {
		let { element: t, boundary: n, rootBoundary: r, strategy: i } = e, a = [...n === "clippingAncestors" ? p9(t) ? [] : pS(t, this._c) : [].concat(n), r], o = fS(t, a[0], i), s = o.top, c = o.right, l = o.bottom, u = o.left;
		for (let e = 1; e < a.length; e++) {
			let n = fS(t, a[e], i);
			s = b5(n.top, s), c = y5(n.right, c), l = y5(n.bottom, l), u = b5(n.left, u);
		}
		return {
			width: c - u,
			height: l - s,
			x: u,
			y: s
		};
	},
	getOffsetParent: _S,
	getElementRects: async function(e) {
		let t = this.getOffsetParent || _S, n = await (0, this.getDimensions)(e.floating);
		return {
			reference: mS(e.reference, await t(e.floating), e.strategy),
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
		let { width: t, height: n } = tS(e);
		return {
			width: t,
			height: n
		};
	},
	getScale: rS,
	isElement: c9,
	isRTL: function(e) {
		return S9(e).direction === "rtl";
	}
};
function yS(e, t) {
	return e.x === t.x && e.y === t.y && e.width === t.width && e.height === t.height;
}
function bS(e, t, n) {
	let r = null, i, a = o9(e);
	function o() {
		var e;
		clearTimeout(i), (e = r) == null || e.disconnect(), r = null;
	}
	function s(n, c) {
		n === void 0 && (n = !1), c === void 0 && (c = 1), o();
		let l = e.getBoundingClientRect(), { left: u, top: d, width: f, height: p } = l;
		if (n || t(), !f || !p) return;
		let m = S5(d), h = S5(a.clientWidth - (u + f)), g = S5(a.clientHeight - (d + p)), _ = S5(u), v = {
			rootMargin: -m + "px " + -h + "px " + -g + "px " + -_ + "px",
			threshold: b5(0, y5(1, c)) || 1
		}, y = !0;
		function b(t) {
			let n = t[0].intersectionRatio;
			if (!yS(l, e.getBoundingClientRect())) return s();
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
	let c = a9(e), l = () => s(n);
	return c.addEventListener("resize", l), s(!0), () => {
		c.removeEventListener("resize", l), o();
	};
}
function xS(e, t, n, r) {
	r === void 0 && (r = {});
	let { ancestorScroll: i = !0, ancestorResize: a = !0, elementResize: o = typeof ResizeObserver == "function", layoutShift: s = typeof IntersectionObserver == "function", animationFrame: c = !1 } = r, l = nS(e), u = i || a ? [...l ? E9(l) : [], ...t ? E9(t) : []] : [];
	u.forEach((e) => {
		i && e.addEventListener("scroll", n), a && e.addEventListener("resize", n);
	});
	let d = l && s ? bS(l, n, a) : null, f = -1, p = null;
	o && (p = new ResizeObserver((e) => {
		let [r] = e;
		r && r.target === l && p && t && (p.unobserve(t), cancelAnimationFrame(f), f = requestAnimationFrame(() => {
			var e;
			(e = p) == null || e.observe(t);
		})), n();
	}), l && !c && p.observe(l), t && p.observe(t));
	let m, h = c ? oS(e) : null;
	c && g();
	function g() {
		let t = oS(e);
		h && !yS(h, t) && n(), h = t, m = requestAnimationFrame(g);
	}
	return n(), () => {
		var e;
		u.forEach((e) => {
			i && e.removeEventListener("scroll", n), a && e.removeEventListener("resize", n);
		}), d?.(), (e = p) == null || e.disconnect(), p = null, c && cancelAnimationFrame(m);
	};
}
var SS = E7, CS = e9, wS = b7, TS = n9, ES = C7, eC = y7, tC = t9, nC = (e, t, n) => {
	let r = /* @__PURE__ */ new Map(), i = n ?? {}, a = {
		...vS,
		...i.platform,
		_c: r
	};
	return v7(e, t, {
		...i,
		platform: a
	});
};
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/internal/floating-svelte/use-floating.svelte.js
function rC(e) {
	let t = e.whileElementsMounted, n = /* @__PURE__ */ A(() => p5(e.open) ?? !0), r = /* @__PURE__ */ A(() => p5(e.middleware)), i = /* @__PURE__ */ A(() => p5(e.transform) ?? !0), a = /* @__PURE__ */ A(() => p5(e.placement) ?? "bottom"), o = /* @__PURE__ */ A(() => p5(e.strategy) ?? "absolute"), s = /* @__PURE__ */ A(() => p5(e.sideOffset) ?? 0), c = /* @__PURE__ */ A(() => p5(e.alignOffset) ?? 0), l = e.reference, u;
	va(() => {
		u = {
			middleware: V(r),
			placement: V(a),
			strategy: V(o),
			open: V(n),
			sideOffset: V(s),
			alignOffset: V(c)
		};
	});
	let d = /* @__PURE__ */ j(0), f = /* @__PURE__ */ j(0), p = gp(null), m = /* @__PURE__ */ j(N(V(o))), h = /* @__PURE__ */ j(N(V(a))), g = /* @__PURE__ */ j(N({})), _ = /* @__PURE__ */ j(!1), v = !1, y = 0, b = !1, x = /* @__PURE__ */ A(() => {
		let e = p.current ? h5(p.current, V(d)) : V(d), t = p.current ? h5(p.current, V(f)) : V(f);
		return V(i) ? {
			position: V(m),
			left: "0",
			top: "0",
			transform: `translate(${e}px, ${t}px)`,
			...p.current && m5(p.current) >= 1.5 && { willChange: "transform" }
		} : {
			position: V(m),
			left: `${e}px`,
			top: `${t}px`
		};
	}), S;
	function C() {
		if (b || l.current === null || p.current === null) return;
		let e = l.current, t = p.current, n = ++y;
		nC(e, t, {
			middleware: u.middleware,
			placement: u.placement,
			strategy: u.strategy
		}).then((r) => {
			if (n === y && l.current === e && p.current === t) {
				if (function(e) {
					return e instanceof Element ? !e.isConnected || e instanceof HTMLElement && e.hidden ? !0 : e.getClientRects().length === 0 : !1;
				}(e)) M(g, N({
					...V(g),
					hide: {
						...V(g).hide,
						referenceHidden: !0
					}
				}));
				else {
					if (!u.open && V(d) !== 0 && V(f) !== 0) {
						let e = Math.max(Math.abs(u.sideOffset), Math.abs(u.alignOffset), 15);
						if (r.x <= e && r.y <= e) return;
					}
					M(d, N(r.x)), M(f, N(r.y)), M(m, N(r.strategy)), M(h, N(r.placement)), M(g, N(r.middlewareData)), M(_, !0);
				}
			}
		});
	}
	function w() {
		typeof S == "function" && (S(), S = void 0), y++;
	}
	function ee() {
		return [
			V(r),
			V(a),
			V(o)
		];
	}
	return L(() => {
		t === void 0 && V(n) && (ee(), C());
	}), L(function() {
		w(), t === void 0 ? (ee(), C()) : V(n) && l.current !== null && p.current !== null && (ee(), S = t(l.current, p.current, C));
	}), L(() => {
		t !== void 0 && (V(r), V(a), V(o), V(s), V(c), V(n), V(n) && V(_) ? v ? C() : v = !0 : v = !1);
	}), L(function() {
		!V(n) && p.current === null && M(_, !1);
	}), L(() => () => {
		b = !0, w();
	}), {
		floating: p,
		reference: l,
		get strategy() {
			return V(m);
		},
		get placement() {
			return V(h);
		},
		get middlewareData() {
			return V(g);
		},
		get isPositioned() {
			return V(_);
		},
		get floatingStyles() {
			return V(x);
		},
		get update() {
			return C;
		}
	};
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/utilities/floating-layer/use-floating-layer.svelte.js
var iC = {
	top: "bottom",
	right: "left",
	bottom: "top",
	left: "right"
}, aC = new ph("Floating.Content"), oC = class e {
	static create(t, n = !1) {
		return n ? aC.set(new e(t, l5.get())) : aC.set(new e(t, c5.get()));
	}
	opts;
	root;
	contentRef = gp(null);
	wrapperRef = gp(null);
	arrowRef = gp(null);
	contentAttachment = ag(this.contentRef);
	wrapperAttachment = ag(this.wrapperRef);
	arrowAttachment = ag(this.arrowRef);
	arrowId = gp(cv());
	#e = /* @__PURE__ */ A(() => {
		if (typeof this.opts.style == "string") return bm(this.opts.style);
		if (!this.opts.style) return {};
	});
	#t = void 0;
	#n = new vh(() => this.arrowRef.current ?? void 0);
	#r = /* @__PURE__ */ A(() => this.#n?.width ?? 0);
	#i = /* @__PURE__ */ A(() => this.#n?.height ?? 0);
	#a = /* @__PURE__ */ A(() => this.opts.side?.current + (this.opts.align.current === "center" ? "" : `-${this.opts.align.current}`));
	#o = /* @__PURE__ */ A(() => (Array.isArray(this.opts.collisionBoundary.current) ? this.opts.collisionBoundary.current : [this.opts.collisionBoundary.current]).filter(h_));
	#s = /* @__PURE__ */ A(() => V(this.#o).length > 0);
	get hasExplicitBoundaries() {
		return V(this.#s);
	}
	set hasExplicitBoundaries(e) {
		M(this.#s, e);
	}
	#c = /* @__PURE__ */ A(() => ({
		padding: this.opts.collisionPadding.current,
		boundary: V(this.#o),
		altBoundary: this.hasExplicitBoundaries
	}));
	get detectOverflowOptions() {
		return V(this.#c);
	}
	set detectOverflowOptions(e) {
		M(this.#c, e);
	}
	#l = /* @__PURE__ */ j(void 0);
	#u = /* @__PURE__ */ j(void 0);
	#d = /* @__PURE__ */ j(void 0);
	#f = /* @__PURE__ */ j(void 0);
	#p = /* @__PURE__ */ A(() => [
		SS({
			mainAxis: this.opts.sideOffset.current + V(this.#i),
			alignmentAxis: this.opts.alignOffset.current
		}),
		this.opts.avoidCollisions.current && CS({
			mainAxis: !0,
			crossAxis: !1,
			limiter: this.opts.sticky.current === "partial" ? tC() : void 0,
			...this.detectOverflowOptions
		}),
		this.opts.avoidCollisions.current && wS({ ...this.detectOverflowOptions }),
		TS({
			...this.detectOverflowOptions,
			apply: ({ rects: e, availableWidth: t, availableHeight: n }) => {
				let { width: r, height: i } = e.reference;
				M(this.#l, N(t)), M(this.#u, N(n)), M(this.#d, N(r)), M(this.#f, N(i));
			}
		}),
		this.arrowRef.current && eC({
			element: this.arrowRef.current,
			padding: this.opts.arrowPadding.current
		}),
		sC({
			arrowWidth: V(this.#r),
			arrowHeight: V(this.#i)
		}),
		this.opts.hideWhenDetached.current && ES({
			strategy: "referenceHidden",
			...this.detectOverflowOptions
		}),
		this.opts.hideWhenDetached.current && !this.hasExplicitBoundaries && {
			...ES({
				strategy: "referenceHidden",
				boundary: "clippingAncestors"
			}),
			name: "hideClipping"
		}
	].filter(Boolean));
	get middleware() {
		return V(this.#p);
	}
	set middleware(e) {
		M(this.#p, e);
	}
	floating;
	#m = /* @__PURE__ */ A(() => lC(this.floating.placement));
	get placedSide() {
		return V(this.#m);
	}
	set placedSide(e) {
		M(this.#m, e);
	}
	#h = /* @__PURE__ */ A(() => uC(this.floating.placement));
	get placedAlign() {
		return V(this.#h);
	}
	set placedAlign(e) {
		M(this.#h, e);
	}
	#g = /* @__PURE__ */ A(() => this.floating.middlewareData.arrow?.x ?? 0);
	get arrowX() {
		return V(this.#g);
	}
	set arrowX(e) {
		M(this.#g, e);
	}
	#_ = /* @__PURE__ */ A(() => this.floating.middlewareData.arrow?.y ?? 0);
	get arrowY() {
		return V(this.#_);
	}
	set arrowY(e) {
		M(this.#_, e);
	}
	#v = /* @__PURE__ */ A(() => this.floating.middlewareData.arrow?.centerOffset !== 0);
	get cannotCenterArrow() {
		return V(this.#v);
	}
	set cannotCenterArrow(e) {
		M(this.#v, e);
	}
	#y = /* @__PURE__ */ j("auto");
	get contentZIndex() {
		return V(this.#y);
	}
	set contentZIndex(e) {
		M(this.#y, N(e));
	}
	#b = /* @__PURE__ */ A(() => iC[this.placedSide]);
	get arrowBaseSide() {
		return V(this.#b);
	}
	set arrowBaseSide(e) {
		M(this.#b, e);
	}
	#x = /* @__PURE__ */ A(() => ({
		id: this.opts.wrapperId.current,
		"data-bits-floating-content-wrapper": "",
		style: {
			...this.floating.floatingStyles,
			transform: this.floating.isPositioned ? this.floating.floatingStyles.transform : "translate(0, -200%)",
			minWidth: "max-content",
			zIndex: this.contentZIndex,
			"--bits-floating-transform-origin": `${this.floating.middlewareData.transformOrigin?.x} ${this.floating.middlewareData.transformOrigin?.y}`,
			"--bits-floating-available-width": `${V(this.#l)}px`,
			"--bits-floating-available-height": `${V(this.#u)}px`,
			"--bits-floating-anchor-width": `${V(this.#d)}px`,
			"--bits-floating-anchor-height": `${V(this.#f)}px`,
			...(this.floating.middlewareData.hide?.referenceHidden || this.floating.middlewareData.hideClipping?.referenceHidden) && {
				visibility: "hidden",
				"pointer-events": "none"
			},
			...V(this.#e)
		},
		dir: this.opts.dir.current,
		...this.wrapperAttachment
	}));
	get wrapperProps() {
		return V(this.#x);
	}
	set wrapperProps(e) {
		M(this.#x, e);
	}
	#S = /* @__PURE__ */ A(() => ({
		"data-side": this.placedSide,
		"data-align": this.placedAlign,
		style: th({ ...V(this.#e) }),
		...this.contentAttachment
	}));
	get props() {
		return V(this.#S);
	}
	set props(e) {
		M(this.#S, e);
	}
	#C = /* @__PURE__ */ A(() => ({
		position: "absolute",
		left: this.arrowX ? `${this.arrowX}px` : void 0,
		top: this.arrowY ? `${this.arrowY}px` : void 0,
		[this.arrowBaseSide]: 0,
		"transform-origin": {
			top: "",
			right: "0 0",
			bottom: "center 0",
			left: "100% 0"
		}[this.placedSide],
		transform: {
			top: "translateY(100%)",
			right: "translateY(50%) rotate(90deg) translateX(-50%)",
			bottom: "rotate(180deg)",
			left: "translateY(50%) rotate(-90deg) translateX(50%)"
		}[this.placedSide],
		visibility: this.cannotCenterArrow ? "hidden" : void 0
	}));
	get arrowStyle() {
		return V(this.#C);
	}
	set arrowStyle(e) {
		M(this.#C, e);
	}
	constructor(e, t) {
		this.opts = e, this.root = t, this.#t = e.updatePositionStrategy, e.customAnchor && (this.root.customAnchorNode.current = e.customAnchor.current), gh(() => e.customAnchor.current, (e) => {
			this.root.customAnchorNode.current = e;
		}), this.floating = rC({
			strategy: () => this.opts.strategy.current,
			placement: () => V(this.#a),
			middleware: () => this.middleware,
			reference: this.root.anchorNode,
			whileElementsMounted: (...e) => xS(...e, { animationFrame: this.#t?.current === "always" }),
			open: () => this.opts.enabled.current,
			sideOffset: () => this.opts.sideOffset.current,
			alignOffset: () => this.opts.alignOffset.current
		}), L(() => {
			this.floating.isPositioned && this.opts.onPlaced?.current();
		}), gh([() => this.contentRef.current, () => this.opts.enabled.current], ([e, t]) => {
			if (!e || !t) return;
			let n = ng(e), r = n.requestAnimationFrame(() => {
				if (this.contentRef.current !== e || !this.opts.enabled.current) return;
				let t = n.getComputedStyle(e).zIndex;
				t !== this.contentZIndex && (this.contentZIndex = t);
			});
			return () => {
				n.cancelAnimationFrame(r);
			};
		}), L(() => {
			this.floating.floating.current = this.wrapperRef.current;
		});
	}
};
function sC(e) {
	return {
		name: "transformOrigin",
		options: e,
		fn(t) {
			let { placement: n, rects: r, middlewareData: i } = t, a = i.arrow?.centerOffset !== 0, o = a ? 0 : e.arrowWidth, s = a ? 0 : e.arrowHeight, [c, l] = cC(n), u = {
				start: "0%",
				center: "50%",
				end: "100%"
			}[l], d = (i.arrow?.x ?? 0) + o / 2, f = (i.arrow?.y ?? 0) + s / 2, p = "", m = "";
			return c === "bottom" ? (p = a ? u : `${d}px`, m = `${-s}px`) : c === "top" ? (p = a ? u : `${d}px`, m = `${r.floating.height + s}px`) : c === "right" ? (p = `${-s}px`, m = a ? u : `${f}px`) : c === "left" && (p = `${r.floating.width + s}px`, m = a ? u : `${f}px`), { data: {
				x: p,
				y: m
			} };
		}
	};
}
function cC(e) {
	let [t, n = "center"] = e.split("-");
	return [t, n];
}
function lC(e) {
	return cC(e)[0];
}
function uC(e) {
	return cC(e)[1];
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/utilities/floating-layer/components/floating-layer-content.svelte
function dC(e, t) {
	let n = wl();
	O(t, !0);
	let r = Y(t, "side", 3, "bottom"), i = Y(t, "sideOffset", 3, 0), a = Y(t, "align", 3, "center"), o = Y(t, "alignOffset", 3, 0), s = Y(t, "arrowPadding", 3, 0), c = Y(t, "avoidCollisions", 3, !0), l = Y(t, "collisionBoundary", 19, () => []), u = Y(t, "collisionPadding", 3, 0), d = Y(t, "hideWhenDetached", 3, !1), f = Y(t, "onPlaced", 3, () => {}), p = Y(t, "sticky", 3, "partial"), m = Y(t, "updatePositionStrategy", 3, "optimized"), h = Y(t, "strategy", 3, "fixed"), _ = Y(t, "style", 19, () => ({})), v = Y(t, "wrapperId", 19, () => Cg(n)), y = Y(t, "customAnchor", 3, null), b = Y(t, "tooltip", 3, !1), x = oC.create({
		side: X(() => r()),
		sideOffset: X(() => i()),
		align: X(() => a()),
		alignOffset: X(() => o()),
		id: X(() => t.id),
		arrowPadding: X(() => s()),
		avoidCollisions: X(() => c()),
		collisionBoundary: X(() => l()),
		collisionPadding: X(() => u()),
		hideWhenDetached: X(() => d()),
		onPlaced: X(() => f()),
		sticky: X(() => p()),
		updatePositionStrategy: X(() => m()),
		strategy: X(() => h()),
		dir: S_(() => t.dir),
		style: X(() => _()),
		enabled: X(() => t.enabled),
		wrapperId: X(() => v()),
		customAnchor: X(() => y())
	}, H(() => b())), S = /* @__PURE__ */ A(() => Z(x.wrapperProps, { style: { pointerEvents: "auto" } }));
	var C = W();
	K(F(C), () => t.content ?? g, () => ({
		props: x.props,
		wrapperProps: V(S)
	})), G(e, C), k();
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/utilities/floating-layer/components/floating-layer-content-static.svelte
function fC(e, t) {
	O(t, !0), gh(() => t.enabled, (e) => {
		e && t.onPlaced?.();
	});
	var n = W();
	K(F(n), () => t.content ?? g, () => ({
		props: {},
		wrapperProps: {}
	})), G(e, n), k();
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/utilities/popper-layer/popper-content.svelte
var pC = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"content",
	"isStatic",
	"onPlaced"
]);
function mC(e, t) {
	O(t, !0);
	let n = Y(t, "isStatic", 3, !1), r = /* @__PURE__ */ yf(t, pC);
	var i = W(), a = F(i), o = (e) => {
		fC(e, {
			get content() {
				return t.content;
			},
			get onPlaced() {
				return t.onPlaced;
			},
			get enabled() {
				return t.enabled;
			}
		});
	}, s = (e) => {
		dC(e, xf({
			get content() {
				return t.content;
			},
			get onPlaced() {
				return t.onPlaced;
			}
		}, () => r));
	};
	q(a, (e) => {
		n() ? e(o) : e(s, -1);
	}), G(e, i), k();
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/utilities/popper-layer/popper-layer-inner.svelte
var hC = /* @__PURE__ */ new Set(/* @__PURE__ */ "$$slots.$$events.$$legacy.popper.onEscapeKeydown.escapeKeydownBehavior.preventOverflowTextSelection.id.onPointerDown.onPointerUp.side.sideOffset.align.alignOffset.arrowPadding.avoidCollisions.collisionBoundary.collisionPadding.sticky.hideWhenDetached.updatePositionStrategy.strategy.dir.preventScroll.wrapperId.style.onPlaced.onInteractOutside.onCloseAutoFocus.onOpenAutoFocus.onFocusOutside.interactOutsideBehavior.loop.trapFocus.isValidEvent.customAnchor.isStatic.enabled.forceMount.ref.tooltip.contentPointerEvents".split(".")), gC = /* @__PURE__ */ U("<!> <!>", 1);
function _C(e, t) {
	O(t, !0);
	let n = Y(t, "interactOutsideBehavior", 3, "close"), r = Y(t, "trapFocus", 3, !0), i = Y(t, "isValidEvent", 3, () => !1), a = Y(t, "customAnchor", 3, null), o = Y(t, "isStatic", 3, !1), s = Y(t, "tooltip", 3, !1), c = Y(t, "contentPointerEvents", 3, "auto"), l = /* @__PURE__ */ yf(t, hC), u = /* @__PURE__ */ A(() => t.preventScroll ?? !0), d = /* @__PURE__ */ A(() => t.strategy ?? (V(u) ? "fixed" : "absolute"));
	mC(e, {
		get isStatic() {
			return o();
		},
		get id() {
			return t.id;
		},
		get side() {
			return t.side;
		},
		get sideOffset() {
			return t.sideOffset;
		},
		get align() {
			return t.align;
		},
		get alignOffset() {
			return t.alignOffset;
		},
		get arrowPadding() {
			return t.arrowPadding;
		},
		get avoidCollisions() {
			return t.avoidCollisions;
		},
		get collisionBoundary() {
			return t.collisionBoundary;
		},
		get collisionPadding() {
			return t.collisionPadding;
		},
		get sticky() {
			return t.sticky;
		},
		get hideWhenDetached() {
			return t.hideWhenDetached;
		},
		get updatePositionStrategy() {
			return t.updatePositionStrategy;
		},
		get strategy() {
			return V(d);
		},
		get dir() {
			return t.dir;
		},
		get wrapperId() {
			return t.wrapperId;
		},
		get style() {
			return t.style;
		},
		get onPlaced() {
			return t.onPlaced;
		},
		get customAnchor() {
			return a();
		},
		get enabled() {
			return t.enabled;
		},
		get tooltip() {
			return s();
		},
		content: (e, a) => {
			let o = () => (a?.()).props, s = () => (a?.()).wrapperProps;
			var d = gC(), f = F(d), p = (e) => {
				Ev(e, { get preventScroll() {
					return V(u);
				} });
			}, m = (e) => {
				Ev(e, { get preventScroll() {
					return V(u);
				} });
			};
			q(f, (e) => {
				t.forceMount && t.enabled ? e(p) : t.forceMount || e(m, 1);
			}), ev(I(f, 2), {
				get onOpenAutoFocus() {
					return t.onOpenAutoFocus;
				},
				get onCloseAutoFocus() {
					return t.onCloseAutoFocus;
				},
				get loop() {
					return t.loop;
				},
				get enabled() {
					return t.enabled;
				},
				get trapFocus() {
					return r();
				},
				get forceMount() {
					return t.forceMount;
				},
				get ref() {
					return t.ref;
				},
				focusScope: (e, r) => {
					let a = () => (r?.()).props;
					g1(e, {
						get onEscapeKeydown() {
							return t.onEscapeKeydown;
						},
						get escapeKeydownBehavior() {
							return t.escapeKeydownBehavior;
						},
						get enabled() {
							return t.enabled;
						},
						get ref() {
							return t.ref;
						},
						children: (e, r) => {
							p1(e, {
								get id() {
									return t.id;
								},
								get onInteractOutside() {
									return t.onInteractOutside;
								},
								get onFocusOutside() {
									return t.onFocusOutside;
								},
								get interactOutsideBehavior() {
									return n();
								},
								get isValidEvent() {
									return i();
								},
								get enabled() {
									return t.enabled;
								},
								get ref() {
									return t.ref;
								},
								children: (e, n) => {
									let r = () => (n?.()).props;
									sv(e, {
										get id() {
											return t.id;
										},
										get preventOverflowTextSelection() {
											return t.preventOverflowTextSelection;
										},
										get onPointerDown() {
											return t.onPointerDown;
										},
										get onPointerUp() {
											return t.onPointerUp;
										},
										get enabled() {
											return t.enabled;
										},
										get ref() {
											return t.ref;
										},
										children: (e, n) => {
											var i = W(), u = F(i);
											{
												let e = /* @__PURE__ */ A(() => ({
													props: Z(l, o(), r(), a(), {
														id: t.id,
														style: { pointerEvents: c() }
													}),
													wrapperProps: s()
												}));
												K(u, () => t.popper ?? g, () => V(e));
											}
											G(e, i);
										},
										$$slots: { default: !0 }
									});
								},
								$$slots: { default: !0 }
							});
						},
						$$slots: { default: !0 }
					});
				},
				$$slots: { focusScope: !0 }
			}), G(e, d);
		},
		$$slots: { content: !0 }
	}), k();
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/utilities/popper-layer/popper-layer.svelte
var vC = /* @__PURE__ */ new Set(/* @__PURE__ */ "$$slots.$$events.$$legacy.popper.open.onEscapeKeydown.escapeKeydownBehavior.preventOverflowTextSelection.id.onPointerDown.onPointerUp.side.sideOffset.align.alignOffset.arrowPadding.avoidCollisions.collisionBoundary.collisionPadding.sticky.hideWhenDetached.updatePositionStrategy.strategy.dir.preventScroll.wrapperId.style.onPlaced.onInteractOutside.onCloseAutoFocus.onOpenAutoFocus.onFocusOutside.interactOutsideBehavior.loop.trapFocus.isValidEvent.customAnchor.isStatic.ref.shouldRender".split("."));
function yC(e, t) {
	let n = Y(t, "interactOutsideBehavior", 3, "close"), r = Y(t, "trapFocus", 3, !0), i = Y(t, "isValidEvent", 3, () => !1), a = Y(t, "customAnchor", 3, null), o = Y(t, "isStatic", 3, !1), s = /* @__PURE__ */ yf(t, vC);
	var c = W(), l = F(c), u = (e) => {
		_C(e, xf({
			get popper() {
				return t.popper;
			},
			get onEscapeKeydown() {
				return t.onEscapeKeydown;
			},
			get escapeKeydownBehavior() {
				return t.escapeKeydownBehavior;
			},
			get preventOverflowTextSelection() {
				return t.preventOverflowTextSelection;
			},
			get id() {
				return t.id;
			},
			get onPointerDown() {
				return t.onPointerDown;
			},
			get onPointerUp() {
				return t.onPointerUp;
			},
			get side() {
				return t.side;
			},
			get sideOffset() {
				return t.sideOffset;
			},
			get align() {
				return t.align;
			},
			get alignOffset() {
				return t.alignOffset;
			},
			get arrowPadding() {
				return t.arrowPadding;
			},
			get avoidCollisions() {
				return t.avoidCollisions;
			},
			get collisionBoundary() {
				return t.collisionBoundary;
			},
			get collisionPadding() {
				return t.collisionPadding;
			},
			get sticky() {
				return t.sticky;
			},
			get hideWhenDetached() {
				return t.hideWhenDetached;
			},
			get updatePositionStrategy() {
				return t.updatePositionStrategy;
			},
			get strategy() {
				return t.strategy;
			},
			get dir() {
				return t.dir;
			},
			get preventScroll() {
				return t.preventScroll;
			},
			get wrapperId() {
				return t.wrapperId;
			},
			get style() {
				return t.style;
			},
			get onPlaced() {
				return t.onPlaced;
			},
			get customAnchor() {
				return a();
			},
			get isStatic() {
				return o();
			},
			get enabled() {
				return t.open;
			},
			get onInteractOutside() {
				return t.onInteractOutside;
			},
			get onCloseAutoFocus() {
				return t.onCloseAutoFocus;
			},
			get onOpenAutoFocus() {
				return t.onOpenAutoFocus;
			},
			get interactOutsideBehavior() {
				return n();
			},
			get loop() {
				return t.loop;
			},
			get trapFocus() {
				return r();
			},
			get isValidEvent() {
				return i();
			},
			get onFocusOutside() {
				return t.onFocusOutside;
			},
			forceMount: !1,
			get ref() {
				return t.ref;
			}
		}, () => s));
	};
	q(l, (e) => {
		t.shouldRender && e(u);
	}), G(e, c);
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/utilities/popper-layer/popper-layer-force-mount.svelte
var bC = /* @__PURE__ */ new Set(/* @__PURE__ */ "$$slots.$$events.$$legacy.popper.onEscapeKeydown.escapeKeydownBehavior.preventOverflowTextSelection.id.onPointerDown.onPointerUp.side.sideOffset.align.alignOffset.arrowPadding.avoidCollisions.collisionBoundary.collisionPadding.sticky.hideWhenDetached.updatePositionStrategy.strategy.dir.preventScroll.wrapperId.style.onPlaced.onInteractOutside.onCloseAutoFocus.onOpenAutoFocus.onFocusOutside.interactOutsideBehavior.loop.trapFocus.isValidEvent.customAnchor.isStatic.enabled".split("."));
function xC(e, t) {
	let n = Y(t, "interactOutsideBehavior", 3, "close"), r = Y(t, "trapFocus", 3, !0), i = Y(t, "isValidEvent", 3, () => !1), a = Y(t, "customAnchor", 3, null), o = Y(t, "isStatic", 3, !1), s = /* @__PURE__ */ yf(t, bC);
	_C(e, xf({
		get popper() {
			return t.popper;
		},
		get onEscapeKeydown() {
			return t.onEscapeKeydown;
		},
		get escapeKeydownBehavior() {
			return t.escapeKeydownBehavior;
		},
		get preventOverflowTextSelection() {
			return t.preventOverflowTextSelection;
		},
		get id() {
			return t.id;
		},
		get onPointerDown() {
			return t.onPointerDown;
		},
		get onPointerUp() {
			return t.onPointerUp;
		},
		get side() {
			return t.side;
		},
		get sideOffset() {
			return t.sideOffset;
		},
		get align() {
			return t.align;
		},
		get alignOffset() {
			return t.alignOffset;
		},
		get arrowPadding() {
			return t.arrowPadding;
		},
		get avoidCollisions() {
			return t.avoidCollisions;
		},
		get collisionBoundary() {
			return t.collisionBoundary;
		},
		get collisionPadding() {
			return t.collisionPadding;
		},
		get sticky() {
			return t.sticky;
		},
		get hideWhenDetached() {
			return t.hideWhenDetached;
		},
		get updatePositionStrategy() {
			return t.updatePositionStrategy;
		},
		get strategy() {
			return t.strategy;
		},
		get dir() {
			return t.dir;
		},
		get preventScroll() {
			return t.preventScroll;
		},
		get wrapperId() {
			return t.wrapperId;
		},
		get style() {
			return t.style;
		},
		get onPlaced() {
			return t.onPlaced;
		},
		get customAnchor() {
			return a();
		},
		get isStatic() {
			return o();
		},
		get enabled() {
			return t.enabled;
		},
		get onInteractOutside() {
			return t.onInteractOutside;
		},
		get onCloseAutoFocus() {
			return t.onCloseAutoFocus;
		},
		get onOpenAutoFocus() {
			return t.onOpenAutoFocus;
		},
		get interactOutsideBehavior() {
			return n();
		},
		get loop() {
			return t.loop;
		},
		get trapFocus() {
			return r();
		},
		get isValidEvent() {
			return i();
		},
		get onFocusOutside() {
			return t.onFocusOutside;
		}
	}, () => s, { forceMount: !0 }));
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/date-field/date-field.svelte.js
var SC = dg({
	component: "date-field",
	parts: [
		"input",
		"label",
		"segment"
	]
}), CC = new ph("DateField.Root"), wC = class e {
	static create(t, n) {
		return CC.set(new e(t, n));
	}
	value;
	placeholder;
	validate;
	minValue;
	maxValue;
	disabled;
	readonly;
	granularity;
	readonlySegments;
	hourCycle;
	locale;
	hideTimeZone;
	required;
	onInvalid;
	errorMessageId;
	isInvalidProp;
	descriptionId = cv();
	formatter;
	initialSegments;
	#e = /* @__PURE__ */ j();
	get segmentValues() {
		return V(this.#e);
	}
	set segmentValues(e) {
		M(this.#e, N(e));
	}
	announcer;
	#t = /* @__PURE__ */ A(() => new Set(this.readonlySegments.current));
	get readonlySegmentsSet() {
		return V(this.#t);
	}
	set readonlySegmentsSet(e) {
		M(this.#t, e);
	}
	segmentStates = _6();
	#n = /* @__PURE__ */ j(null);
	#r = /* @__PURE__ */ j(null);
	#i = /* @__PURE__ */ j(null);
	get descriptionNode() {
		return V(this.#i);
	}
	set descriptionNode(e) {
		M(this.#i, N(e));
	}
	#a = /* @__PURE__ */ j(null);
	get validationNode() {
		return V(this.#a);
	}
	set validationNode(e) {
		M(this.#a, N(e));
	}
	states = _6();
	#o = !1;
	#s = /* @__PURE__ */ j(null);
	get dayPeriodNode() {
		return V(this.#s);
	}
	set dayPeriodNode(e) {
		M(this.#s, N(e));
	}
	hourInputDayPeriodHint = null;
	#c = null;
	rangeRoot = void 0;
	#l = /* @__PURE__ */ j("");
	get name() {
		return V(this.#l);
	}
	set name(e) {
		M(this.#l, N(e));
	}
	domContext = new ig(() => null);
	constructor(e, t) {
		this.rangeRoot = t, this.value = e.value, this.placeholder = t ? t.opts.placeholder : e.placeholder, this.validate = t ? gp(void 0) : e.validate, this.minValue = t ? t.opts.minValue : e.minValue, this.maxValue = t ? t.opts.maxValue : e.maxValue, this.disabled = t ? t.opts.disabled : e.disabled, this.readonly = t ? t.opts.readonly : e.readonly, this.granularity = t ? t.opts.granularity : e.granularity, this.readonlySegments = t ? t.opts.readonlySegments : e.readonlySegments, this.hourCycle = t ? t.opts.hourCycle : e.hourCycle, this.locale = t ? t.opts.locale : e.locale, this.hideTimeZone = t ? t.opts.hideTimeZone : e.hideTimeZone, this.required = t ? t.opts.required : e.required, this.onInvalid = t ? t.opts.onInvalid : e.onInvalid, this.errorMessageId = t ? t.opts.errorMessageId : e.errorMessageId, this.isInvalidProp = e.isInvalidProp, this.formatter = ub({
			initialLocale: this.locale.current,
			monthFormat: X(() => "long"),
			yearFormat: X(() => "numeric")
		}), this.initialSegments = f6(this.inferredGranularity), this.segmentValues = this.initialSegments, this.announcer = m3(null), this.getFieldNode = this.getFieldNode.bind(this), this.updateSegment = this.updateSegment.bind(this), this.handleSegmentClick = this.handleSegmentClick.bind(this), this.getBaseSegmentAttrs = this.getBaseSegmentAttrs.bind(this), L(() => {
			H(() => {
				this.initialSegments = f6(this.inferredGranularity);
			});
		}), lu(() => {
			this.announcer = m3(this.domContext.getDocument());
		}), yh(() => {
			t || nb(this.descriptionId, this.domContext.getDocument());
		}), L(() => {
			this.formatter.getLocale() !== this.locale.current && this.formatter.setLocale(this.locale.current);
		}), L(() => {
			if (t) return;
			this.value.current && tb({
				id: H(() => this.descriptionId),
				formatter: this.formatter,
				value: this.value.current,
				doc: this.domContext.getDocument()
			});
			let e = H(() => this.placeholder.current);
			this.value.current && e !== this.value.current && H(() => {
				this.value.current && (this.placeholder.current = this.value.current);
			});
		}), this.value.current && this.syncSegmentValues(this.value.current), L(() => {
			this.locale.current, this.value.current && this.syncSegmentValues(this.value.current), this.#u();
		}), L(() => {
			if (this.value.current === void 0) {
				if (this.#o) {
					this.#o = !1;
					return;
				}
				this.resetSegmentValues();
			}
		}), gh(() => this.validationStatus, () => {
			this.validationStatus !== !1 && this.onInvalid.current?.(this.validationStatus.reason, this.validationStatus.message);
		});
	}
	setName(e) {
		this.name = e;
	}
	resetSegmentValues() {
		this.segmentValues = f6(this.inferredGranularity);
	}
	setFieldNode(e) {
		M(this.#n, N(e));
	}
	getFieldNode() {
		return this.rangeRoot ? this.rangeRoot.fieldNode : V(this.#n);
	}
	setLabelNode(e) {
		M(this.#r, N(e));
	}
	getLabelNode() {
		return this.rangeRoot ? this.rangeRoot.labelNode : V(this.#r);
	}
	#u() {
		this.states.day.updating = null, this.states.month.updating = null, this.states.year.updating = null, this.states.hour.updating = null, this.states.minute.updating = null, this.states.second.updating = null, this.states.dayPeriod.updating = null;
	}
	setValue(e) {
		this.value.current = e;
	}
	syncSegmentValues(e) {
		let t = e6.map((t) => {
			let n = e[t];
			if (t === "month") {
				if (this.states.month.updating) return [t, this.states.month.updating];
				if (n < 10) return [t, `0${n}`];
			}
			if (t === "day") {
				if (this.states.day.updating) return [t, this.states.day.updating];
				if (n < 10) return [t, `0${n}`];
			}
			if (t === "year") {
				if (this.states.year.updating) return [t, this.states.year.updating];
				let e = 4 - `${n}`.length;
				if (e > 0) return [t, `${"0".repeat(e)}${n}`];
			}
			return [t, `${n}`];
		});
		if ("hour" in e) {
			let n = t6.map((t) => {
				if (t === "dayPeriod") return this.states.dayPeriod.updating ? [t, this.states.dayPeriod.updating] : [t, this.formatter.dayPeriod(e)];
				if (t === "hour") {
					if (this.states.hour.updating) return [t, this.states.hour.updating];
					if (e[t] !== void 0 && e[t] < 10) return [t, `0${e[t]}`];
					if (e[t] === 0 && this.dayPeriodNode) return [t, "12"];
				} else if (t === "minute") {
					if (this.states.minute.updating) return [t, this.states.minute.updating];
					if (e[t] !== void 0 && e[t] < 10) return [t, `0${e[t]}`];
				} else if (t === "second") {
					if (this.states.second.updating) return [t, this.states.second.updating];
					if (e[t] !== void 0 && e[t] < 10) return [t, `0${e[t]}`];
				}
				return [t, `${e[t]}`];
			}), r = [...t, ...n];
			this.segmentValues = Object.fromEntries(r), this.#u();
		} else this.segmentValues = Object.fromEntries(t);
	}
	#d = /* @__PURE__ */ A(() => {
		let e = this.value.current;
		if (!e) return !1;
		let t = this.validate.current?.(e);
		if (t) return {
			reason: "custom",
			message: t
		};
		let n = this.minValue.current;
		if (n && w3(e, n)) return { reason: "min" };
		let r = this.maxValue.current;
		return r && w3(r, e) ? { reason: "max" } : !1;
	});
	get validationStatus() {
		return V(this.#d);
	}
	set validationStatus(e) {
		M(this.#d, e);
	}
	#f = /* @__PURE__ */ A(() => this.validationStatus !== !1 && (this.isInvalidProp.current, !0));
	get isInvalid() {
		return V(this.#f);
	}
	set isInvalid(e) {
		M(this.#f, e);
	}
	#p = /* @__PURE__ */ A(() => this.granularity.current || E6(this.placeholder.current, this.granularity.current));
	get inferredGranularity() {
		return V(this.#p);
	}
	set inferredGranularity(e) {
		M(this.#p, e);
	}
	#m = /* @__PURE__ */ A(() => this.value.current === void 0 ? this.placeholder.current : this.value.current);
	get dateRef() {
		return V(this.#m);
	}
	set dateRef(e) {
		M(this.#m, e);
	}
	#h = /* @__PURE__ */ A(() => h6({
		segmentValues: this.segmentValues,
		formatter: this.formatter,
		locale: this.locale.current,
		granularity: this.inferredGranularity,
		dateRef: this.dateRef,
		hideTimeZone: this.hideTimeZone.current,
		hourCycle: this.hourCycle.current
	}));
	get allSegmentContent() {
		return V(this.#h);
	}
	set allSegmentContent(e) {
		M(this.#h, e);
	}
	#g = /* @__PURE__ */ A(() => this.allSegmentContent.arr);
	get segmentContents() {
		return V(this.#g);
	}
	set segmentContents(e) {
		M(this.#g, e);
	}
	sharedSegmentAttrs = {
		role: "spinbutton",
		contenteditable: "true",
		tabindex: 0,
		spellcheck: !1,
		inputmode: "numeric",
		autocorrect: "off",
		enterkeyhint: "next",
		style: { caretColor: "transparent" },
		onbeforeinput: (e) => {
			e.preventDefault();
			let t = e.currentTarget, n = e.inputType === "deleteContentBackward" ? [gg] : Array.from(e.data ?? "");
			for (let e of n) {
				if (!this.domContext.isActiveElement(t)) break;
				t.dispatchEvent(new KeyboardEvent("keydown", {
					key: e,
					bubbles: !0,
					cancelable: !0
				}));
			}
			ar(), this.#c = {
				node: t,
				children: Array.from(t.childNodes, (e) => [e, e.nodeValue])
			};
		},
		oninput: (e) => {
			let t = this.#c;
			this.#c = null, t && t.node === e.currentTarget && t.node.replaceChildren(...t.children.map(([e, t]) => (e.nodeValue = t, e)));
		}
	};
	#_(e) {
		return `${e} ${this.getLabelNode()?.id ?? ""}`;
	}
	updateSegment(e, t) {
		let n = this.disabled.current, r = this.readonly.current, i = this.readonlySegmentsSet;
		if (n || r || i.has(e)) return;
		let a = this.segmentValues, o = a, s = this.placeholder.current;
		if (T6(a)) {
			let n = a[e], r = t;
			if (e === "month") {
				let t = r(n);
				if (this.states.month.updating = t, t !== null && a.day !== null) {
					let e = C3(v3(s.set({ month: Number.parseInt(t) })));
					Number.parseInt(a.day) > e && (a.day = `${e}`);
				}
				o = {
					...a,
					[e]: t
				};
			} else if (e === "dayPeriod") {
				let t = r(n);
				this.states.dayPeriod.updating = t, a.hour !== null && t !== null && (a.hour = ab(a.hour, t), this.states.hour.updating = a.hour), o = {
					...a,
					[e]: t
				};
			} else if (e === "hour") {
				let t = this.hourInputDayPeriodHint, i = r(t === null ? n : ob(a.hour)), c = i !== null && t !== null ? ib(i, t) : i;
				if (this.states.hour.updating = c, c !== null && a.dayPeriod !== null) {
					if (t !== null) a.dayPeriod = t;
					else {
						let e = this.formatter.dayPeriod(s.set({ hour: Number.parseInt(c) }), this.hourCycle.current);
						(e === "AM" || e === "PM") && (a.dayPeriod = e);
					}
				}
				o = {
					...a,
					[e]: c
				};
			} else if (e === "minute") {
				let t = r(n);
				this.states.minute.updating = t, o = {
					...a,
					[e]: t
				};
			} else if (e === "second") {
				let t = r(n);
				this.states.second.updating = t, o = {
					...a,
					[e]: t
				};
			} else if (e === "year") {
				let t = r(n);
				this.states.year.updating = t, o = {
					...a,
					[e]: t
				};
			} else if (e === "day") {
				let t = r(n);
				this.states.day.updating = t, o = {
					...a,
					[e]: t
				};
			} else {
				let t = r(n);
				o = {
					...a,
					[e]: t
				};
			}
		} else if (v6(e)) {
			let n = a[e], r = t, i = r(n);
			if (e === "month" && i !== null && a.day !== null) {
				this.states.month.updating = i;
				let t = C3(v3(s.set({ month: Number.parseInt(i) })));
				Number.parseInt(a.day) > t && (a.day = `${t}`), o = {
					...a,
					[e]: i
				};
			} else if (e === "year") {
				let t = r(n);
				this.states.year.updating = t, o = {
					...a,
					[e]: t
				};
			} else if (e === "day") {
				let t = r(n);
				this.states.day.updating = t, o = {
					...a,
					[e]: t
				};
			} else o = {
				...a,
				[e]: i
			};
		}
		this.segmentValues = o, w6(o, V(this.#n)) ? this.setValue(C6({
			segmentObj: o,
			fieldNode: V(this.#n),
			dateRef: this.placeholder.current
		})) : (this.value.current !== void 0 && (this.#o = !0), this.setValue(void 0), this.segmentValues = o);
	}
	handleSegmentClick(e) {
		this.disabled.current && e.preventDefault();
	}
	getBaseSegmentAttrs(e, t) {
		let n = this.readonlySegmentsSet.has(e), r = {
			"aria-invalid": sg(this.isInvalid),
			"aria-disabled": og(this.disabled.current),
			"aria-readonly": og(this.readonly.current || n),
			"data-invalid": Q(this.isInvalid),
			"data-disabled": Q(this.disabled.current),
			"data-readonly": Q(this.readonly.current || n),
			"data-segment": `${e}`,
			[SC.segment]: ""
		};
		if (e === "literal") return r;
		let i = this.descriptionNode?.id, a = eb(t, V(this.#n)) && i, o = this.errorMessageId?.current, s = a ? `${i} ${this.isInvalid && o ? o : ""}` : void 0, c = !(this.readonly.current || n || this.disabled.current);
		return {
			...r,
			"aria-labelledby": this.#_(t),
			contenteditable: c ? "true" : void 0,
			"aria-describedby": s,
			tabindex: this.disabled.current ? void 0 : 0
		};
	}
}, TC = class e {
	static create(t) {
		return new e(t, CC.get());
	}
	opts;
	root;
	domContext;
	attachment;
	constructor(e, t) {
		this.opts = e, this.root = t, this.domContext = new ig(e.ref), this.root.domContext = this.domContext, this.attachment = ag(e.ref, (e) => this.root.setFieldNode(e)), gh(() => this.opts.name.current, (e) => {
			this.root.setName(e);
		});
	}
	#e = /* @__PURE__ */ A(() => {
		if (c_ && this.domContext.getElementById(this.root.descriptionId)) return this.root.descriptionId;
	});
	#t = /* @__PURE__ */ A(() => ({
		id: this.opts.id.current,
		role: "group",
		"aria-labelledby": this.root.getLabelNode()?.id ?? void 0,
		"aria-describedby": V(this.#e),
		"aria-disabled": og(this.root.disabled.current),
		"data-invalid": this.root.isInvalid ? "" : void 0,
		"data-disabled": Q(this.root.disabled.current),
		[SC.input]: "",
		...this.attachment
	}));
	get props() {
		return V(this.#t);
	}
	set props(e) {
		M(this.#t, e);
	}
}, EC = class e {
	static create() {
		return new e(CC.get());
	}
	root;
	#e = /* @__PURE__ */ A(() => this.root.name !== "");
	get shouldRender() {
		return V(this.#e);
	}
	set shouldRender(e) {
		M(this.#e, e);
	}
	#t = /* @__PURE__ */ A(() => this.root.value.current ? this.root.value.current.toString() : "");
	get isoValue() {
		return V(this.#t);
	}
	set isoValue(e) {
		M(this.#t, e);
	}
	constructor(e) {
		this.root = e;
	}
	#n = /* @__PURE__ */ A(() => ({
		name: this.root.name,
		value: this.isoValue,
		required: this.root.required.current,
		disabled: this.root.disabled.current
	}));
	get props() {
		return V(this.#n);
	}
	set props(e) {
		M(this.#n, e);
	}
};
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/date-field/components/date-field-hidden-input.svelte
function ew(e, t) {
	O(t, !0);
	let n = EC.create();
	var r = W(), i = F(r), a = (e) => {
		s5(e, xf(() => n.props));
	};
	q(i, (e) => {
		n.shouldRender && e(a);
	}), G(e, r), k();
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/date-field/components/date-field-input.svelte
var tw = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"id",
	"ref",
	"name",
	"children",
	"child"
]), nw = /* @__PURE__ */ U("<div><!></div>"), rw = /* @__PURE__ */ U("<!> <!>", 1);
function iw(e, t) {
	let n = wl();
	O(t, !0);
	let r = Y(t, "id", 19, () => Cg(n)), i = Y(t, "ref", 15, null), a = Y(t, "name", 3, ""), o = /* @__PURE__ */ yf(t, tw), s = TC.create({
		id: X(() => r()),
		ref: X(() => i(), (e) => i(e)),
		name: X(() => a())
	}), c = /* @__PURE__ */ A(() => Z(o, s.props));
	var l = rw(), u = F(l), d = (e) => {
		var n = W();
		K(F(n), () => t.child, () => ({
			props: V(c),
			segments: s.root.segmentContents
		})), G(e, n);
	}, f = (e) => {
		var n = nw();
		J(n, () => ({ ...V(c) })), K(P(n), () => t.children ?? g, () => ({ segments: s.root.segmentContents })), D(n), G(e, n);
	};
	q(u, (e) => {
		t.child ? e(d) : e(f, -1);
	}), ew(I(u, 2), {}), G(e, l), k();
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/date-picker/date-picker.svelte.js
var aw = new ph("DatePicker.Root"), ow = class e {
	static create(t) {
		return aw.set(new e(t));
	}
	opts;
	constructor(e) {
		this.opts = e;
	}
};
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/internal/safe-polygon.svelte.js
function sw(e, t) {
	let [n, r] = e, i = !1, a = t.length;
	for (let e = 0, o = a - 1; e < a; o = e++) {
		let [a, s] = t[e] ?? [0, 0], [c, l] = t[o] ?? [0, 0];
		s >= r != l >= r && n <= (c - a) * (r - s) / (l - s) + a && (i = !i);
	}
	return i;
}
function cw(e, t) {
	return e[0] >= t.left && e[0] <= t.right && e[1] >= t.top && e[1] <= t.bottom;
}
function lw(e, t) {
	let n = e.left + e.width / 2, r = e.top + e.height / 2, i = t.left + t.width / 2, a = t.top + t.height / 2, o = i - n, s = a - r;
	return Math.abs(o) > Math.abs(s) ? o > 0 ? "right" : "left" : s > 0 ? "bottom" : "top";
}
var uw = class {
	#e;
	#t;
	#n;
	#r = null;
	#i = null;
	#a = [];
	#o = null;
	#s = null;
	#c = null;
	#l() {
		this.#s !== null && (cancelAnimationFrame(this.#s), this.#s = null);
	}
	#u() {
		this.#l(), this.#s = requestAnimationFrame(() => {
			this.#s = null, this.#r && this.#i && (this.#m(), this.#e.onPointerExit());
		});
	}
	#d() {
		this.#c !== null && (clearTimeout(this.#c), this.#c = null);
	}
	#f() {
		this.#n !== null && (this.#d(), this.#c = window.setTimeout(() => {
			this.#c = null, this.#r && this.#i && (this.#m(), this.#e.onPointerExit());
		}, this.#n));
	}
	constructor(e) {
		this.#e = e, this.#t = e.buffer ?? 1;
		let t = e.transitIntentTimeout;
		this.#n = typeof t == "number" && t > 0 ? t : null, gh([
			e.triggerNode,
			e.contentNode,
			e.enabled
		], ([e, t, n]) => {
			if (!e || !t || !n) this.#o = null, this.#m();
			else return this.#o && this.#o !== e && this.#m(), this.#o = e, [
				ul(tg(e), "pointermove", (n) => {
					this.#p([n.clientX, n.clientY], e, t);
				}),
				ul(e, "pointerleave", (e) => {
					let n = e.relatedTarget;
					if (d_(n) && t.contains(n)) return;
					let r = this.#e.ignoredTargets?.() ?? [];
					d_(n) && r.some((e) => e === n || e.contains(n)) || (this.#a = d_(n) && r.length > 0 ? r.filter((e) => n.contains(e)) : [], this.#r = [e.clientX, e.clientY], this.#i = "content", this.#u());
				}),
				ul(e, "pointerenter", () => {
					this.#m();
				}),
				ul(t, "pointerenter", () => {
					this.#m();
				}),
				ul(t, "pointerleave", (t) => {
					let n = t.relatedTarget;
					d_(n) && e.contains(n) || (this.#r = [t.clientX, t.clientY], this.#i = "trigger", this.#u());
				})
			].reduce((e, t) => () => {
				e(), t();
			}, () => {});
		});
	}
	#p(e, t, n) {
		if (!this.#r || !this.#i) return;
		this.#l(), this.#f();
		let r = t.getBoundingClientRect(), i = n.getBoundingClientRect();
		if (this.#i === "content" && cw(e, i) || this.#i === "trigger" && cw(e, r)) {
			this.#m();
			return;
		}
		if (this.#i === "content" && this.#a.length > 0) for (let t of this.#a) {
			let n = t.getBoundingClientRect();
			if (cw(e, n)) return;
			let i = lw(r, n), a = this.#h(r, n, i);
			if (a && sw(e, a)) return;
		}
		let a = lw(r, i), o = this.#h(r, i, a);
		if (o && sw(e, o)) return;
		let s = this.#i === "content" ? i : r;
		sw(e, this.#g(this.#r, s, a, this.#i)) || (this.#m(), this.#e.onPointerExit());
	}
	#m() {
		this.#r = null, this.#i = null, this.#a = [], this.#l(), this.#d();
	}
	#h(e, t, n) {
		let r = this.#t;
		switch (n) {
			case "top": return [
				[Math.min(e.left, t.left) - r, e.top],
				[Math.min(e.left, t.left) - r, t.bottom],
				[Math.max(e.right, t.right) + r, t.bottom],
				[Math.max(e.right, t.right) + r, e.top]
			];
			case "bottom": return [
				[Math.min(e.left, t.left) - r, e.bottom],
				[Math.min(e.left, t.left) - r, t.top],
				[Math.max(e.right, t.right) + r, t.top],
				[Math.max(e.right, t.right) + r, e.bottom]
			];
			case "left": return [
				[e.left, Math.min(e.top, t.top) - r],
				[t.right, Math.min(e.top, t.top) - r],
				[t.right, Math.max(e.bottom, t.bottom) + r],
				[e.left, Math.max(e.bottom, t.bottom) + r]
			];
			case "right": return [
				[e.right, Math.min(e.top, t.top) - r],
				[t.left, Math.min(e.top, t.top) - r],
				[t.left, Math.max(e.bottom, t.bottom) + r],
				[e.right, Math.max(e.bottom, t.bottom) + r]
			];
		}
	}
	#g(e, t, n, r) {
		let i = this.#t * 4, [a, o] = e;
		switch (r === "trigger" ? this.#_(n) : n) {
			case "top": return [
				[a - i, o + i],
				[a + i, o + i],
				[t.right + i, t.bottom],
				[t.right + i, t.top],
				[t.left - i, t.top],
				[t.left - i, t.bottom]
			];
			case "bottom": return [
				[a - i, o - i],
				[a + i, o - i],
				[t.right + i, t.top],
				[t.right + i, t.bottom],
				[t.left - i, t.bottom],
				[t.left - i, t.top]
			];
			case "left": return [
				[a + i, o - i],
				[a + i, o + i],
				[t.right, t.bottom + i],
				[t.left, t.bottom + i],
				[t.left, t.top - i],
				[t.right, t.top - i]
			];
			case "right": return [
				[a - i, o - i],
				[a - i, o + i],
				[t.left, t.bottom + i],
				[t.right, t.bottom + i],
				[t.right, t.top - i],
				[t.left, t.top - i]
			];
		}
	}
	#_(e) {
		switch (e) {
			case "top": return "bottom";
			case "bottom": return "top";
			case "left": return "right";
			case "right": return "left";
		}
	}
}, dw = dg({
	component: "popover",
	parts: [
		"root",
		"trigger",
		"content",
		"close",
		"overlay"
	]
}), fw = new ph("Popover.Root"), pw = class e {
	static create(t) {
		return fw.set(new e(t));
	}
	opts;
	#e = /* @__PURE__ */ j(null);
	get contentNode() {
		return V(this.#e);
	}
	set contentNode(e) {
		M(this.#e, N(e));
	}
	contentPresence;
	#t = /* @__PURE__ */ j(null);
	get triggerNode() {
		return V(this.#t);
	}
	set triggerNode(e) {
		M(this.#t, N(e));
	}
	#n = /* @__PURE__ */ j(null);
	get overlayNode() {
		return V(this.#n);
	}
	set overlayNode(e) {
		M(this.#n, N(e));
	}
	overlayPresence;
	#r = /* @__PURE__ */ j(!1);
	get openedViaHover() {
		return V(this.#r);
	}
	set openedViaHover(e) {
		M(this.#r, N(e));
	}
	#i = /* @__PURE__ */ j(!1);
	get hasInteractedWithContent() {
		return V(this.#i);
	}
	set hasInteractedWithContent(e) {
		M(this.#i, N(e));
	}
	#a = /* @__PURE__ */ j(!1);
	get hoverCooldown() {
		return V(this.#a);
	}
	set hoverCooldown(e) {
		M(this.#a, N(e));
	}
	#o = /* @__PURE__ */ j(0);
	get closeDelay() {
		return V(this.#o);
	}
	set closeDelay(e) {
		M(this.#o, N(e));
	}
	#s = null;
	#c = null;
	constructor(e) {
		this.opts = e, this.contentPresence = new vg({
			ref: X(() => this.contentNode),
			open: this.opts.open,
			onComplete: () => {
				this.opts.onOpenChangeComplete.current(this.opts.open.current);
			}
		}), this.overlayPresence = new vg({
			ref: X(() => this.overlayNode),
			open: this.opts.open
		}), gh(() => this.opts.open.current, (e) => {
			e || (this.openedViaHover = !1, this.hasInteractedWithContent = !1, this.#l());
		}), Sg(this, {
			component: "popover",
			getElements: () => [this.triggerNode, ...this.opts.open.current ? [this.contentNode] : []],
			getState: () => ({ open: this.opts.open.current }),
			pressTarget: {
				getContainer: () => this.contentNode,
				exposeButtons: !0,
				open: () => {
					this.#l(), this.opts.open.current = !0;
				}
			},
			actions: {
				setOpen: (e) => {
					this.#l(), this.opts.open.current = !!e;
				},
				open: () => {
					this.#l(), this.opts.open.current = !0;
				},
				close: () => this.handleClose()
			}
		});
	}
	setDomContext(e) {
		this.#c = e;
	}
	#l() {
		this.#s !== null && this.#c && (this.#c.clearTimeout(this.#s), this.#s = null);
	}
	toggleOpen() {
		this.#l(), this.opts.open.current = !this.opts.open.current;
	}
	handleClose() {
		this.#l(), this.opts.open.current && (this.opts.open.current = !1);
	}
	handleHoverOpen() {
		this.#l(), this.opts.open.current || (this.openedViaHover = !0, this.opts.open.current = !0);
	}
	handleHoverClose() {
		this.opts.open.current && this.openedViaHover && !this.hasInteractedWithContent && (this.opts.open.current = !1);
	}
	handleDelayedHoverClose() {
		this.opts.open.current && this.openedViaHover && !this.hasInteractedWithContent && (this.#l(), this.closeDelay <= 0 ? this.opts.open.current = !1 : this.#c && (this.#s = this.#c.setTimeout(() => {
			this.openedViaHover && !this.hasInteractedWithContent && (this.opts.open.current = !1), this.#s = null;
		}, this.closeDelay)));
	}
	cancelDelayedClose() {
		this.#l();
	}
	markInteraction() {
		this.hasInteractedWithContent = !0, this.#l();
	}
}, mw = class e {
	static create(t) {
		return new e(t, fw.get());
	}
	opts;
	root;
	attachment;
	domContext;
	#e = null;
	#t = null;
	#n = /* @__PURE__ */ j(!1);
	constructor(e, t) {
		this.opts = e, this.root = t, this.attachment = ag(this.opts.ref, (e) => this.root.triggerNode = e), this.domContext = new ig(e.ref), this.root.setDomContext(this.domContext), this.onclick = this.onclick.bind(this), this.onkeydown = this.onkeydown.bind(this), this.onpointerenter = this.onpointerenter.bind(this), this.onpointerleave = this.onpointerleave.bind(this), gh(() => this.opts.closeDelay.current, (e) => {
			this.root.closeDelay = e;
		});
	}
	#r() {
		this.#e !== null && (this.domContext.clearTimeout(this.#e), this.#e = null);
	}
	#i() {
		this.#t !== null && (this.domContext.clearTimeout(this.#t), this.#t = null);
	}
	#a() {
		this.#r(), this.#i();
	}
	onpointerenter(e) {
		if (this.opts.disabled.current || !this.opts.openOnHover.current || m_(e) || (M(this.#n, !0), this.#i(), this.root.cancelDelayedClose(), this.root.opts.open.current || this.root.hoverCooldown)) return;
		let t = this.opts.openDelay.current;
		t <= 0 ? this.root.handleHoverOpen() : this.#e = this.domContext.setTimeout(() => {
			this.root.handleHoverOpen(), this.#e = null;
		}, t);
	}
	onpointerleave(e) {
		this.opts.disabled.current || this.opts.openOnHover.current && (m_(e) || (M(this.#n, !1), this.#r(), this.root.hoverCooldown = !1));
	}
	onclick(e) {
		if (this.opts.disabled.current || e.button !== 0) return;
		let t = e.currentTarget.ownerDocument;
		t.activeElement && t.activeElement !== t.body || e.currentTarget.focus({ preventScroll: !0 }), this.#a(), V(this.#n) && this.root.opts.open.current && this.root.openedViaHover ? (this.root.openedViaHover = !1, this.root.hasInteractedWithContent = !0) : (V(this.#n) && this.opts.openOnHover.current && this.root.opts.open.current && (this.root.hoverCooldown = !0), this.root.hoverCooldown && !this.root.opts.open.current && (this.root.hoverCooldown = !1), this.root.toggleOpen());
	}
	onkeydown(e) {
		this.opts.disabled.current || (e.key === "Enter" || e.key === " ") && (e.preventDefault(), this.#a(), this.root.toggleOpen());
	}
	#o() {
		if (this.root.opts.open.current && this.root.contentNode?.id) return this.root.contentNode?.id;
	}
	#s = /* @__PURE__ */ A(() => ({
		id: this.opts.id.current,
		"aria-haspopup": "dialog",
		"aria-expanded": og(this.root.opts.open.current),
		"data-state": cg(this.root.opts.open.current),
		"aria-controls": this.#o(),
		[dw.trigger]: "",
		disabled: this.opts.disabled.current,
		onkeydown: this.onkeydown,
		onclick: this.onclick,
		onpointerenter: this.onpointerenter,
		onpointerleave: this.onpointerleave,
		...this.attachment
	}));
	get props() {
		return V(this.#s);
	}
	set props(e) {
		M(this.#s, e);
	}
}, hw = class e {
	static create(t) {
		return new e(t, fw.get());
	}
	opts;
	root;
	attachment;
	constructor(e, t) {
		this.opts = e, this.root = t, this.attachment = ag(this.opts.ref, (e) => this.root.contentNode = e), this.onpointerdown = this.onpointerdown.bind(this), this.onfocusin = this.onfocusin.bind(this), this.onpointerenter = this.onpointerenter.bind(this), this.onpointerleave = this.onpointerleave.bind(this), new uw({
			triggerNode: () => this.root.triggerNode,
			contentNode: () => this.root.contentNode,
			enabled: () => this.root.opts.open.current && this.root.openedViaHover && !this.root.hasInteractedWithContent,
			onPointerExit: () => {
				this.root.handleDelayedHoverClose();
			}
		});
	}
	onpointerdown(e) {
		this.root.markInteraction();
	}
	onfocusin(e) {
		let t = e.target;
		d_(t) && b0(t) && this.root.markInteraction();
	}
	onpointerenter(e) {
		m_(e) || this.root.cancelDelayedClose();
	}
	onpointerleave(e) {
		m_(e);
	}
	onInteractOutside = (e) => {
		if (this.opts.onInteractOutside.current(e), e.defaultPrevented || !d_(e.target)) return;
		let t = t1(e, dw.selector("trigger"));
		if (!(t && t === this.root.triggerNode)) {
			if (this.opts.customAnchor.current) {
				if (d_(this.opts.customAnchor.current)) {
					if (e1(e, this.opts.customAnchor.current)) return;
				} else if (typeof this.opts.customAnchor.current == "string") {
					let t = document.querySelector(this.opts.customAnchor.current);
					if (t && e1(e, t)) return;
				}
			}
			this.root.handleClose();
		}
	};
	onEscapeKeydown = (e) => {
		this.opts.onEscapeKeydown.current(e), e.defaultPrevented || this.root.handleClose();
	};
	get shouldRender() {
		return this.root.contentPresence.shouldRender;
	}
	get shouldTrapFocus() {
		return !(this.root.openedViaHover && !this.root.hasInteractedWithContent);
	}
	#e = /* @__PURE__ */ A(() => ({ open: this.root.opts.open.current }));
	get snippetProps() {
		return V(this.#e);
	}
	set snippetProps(e) {
		M(this.#e, e);
	}
	#t = /* @__PURE__ */ A(() => ({
		id: this.opts.id.current,
		tabindex: -1,
		"data-state": cg(this.root.opts.open.current),
		...lg(this.root.contentPresence.transitionStatus),
		[dw.content]: "",
		style: {
			pointerEvents: "auto",
			contain: "layout style"
		},
		onpointerdown: this.onpointerdown,
		onfocusin: this.onfocusin,
		onpointerenter: this.onpointerenter,
		onpointerleave: this.onpointerleave,
		...this.attachment
	}));
	get props() {
		return V(this.#t);
	}
	set props(e) {
		M(this.#t, e);
	}
	popperProps = {
		onInteractOutside: this.onInteractOutside,
		onEscapeKeydown: this.onEscapeKeydown
	};
};
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/date-picker/components/date-picker.svelte
function gw(e, t) {
	O(t, !0);
	let n = Y(t, "open", 15, !1), r = Y(t, "onOpenChange", 3, $), i = Y(t, "onOpenChangeComplete", 3, $), a = Y(t, "value", 15), o = Y(t, "onValueChange", 3, $), s = Y(t, "placeholder", 15), c = Y(t, "onPlaceholderChange", 3, $), l = Y(t, "isDateUnavailable", 3, () => !1), u = Y(t, "validate", 3, $), d = Y(t, "onInvalid", 3, $), f = Y(t, "disabled", 3, !1), p = Y(t, "readonly", 3, !1), m = Y(t, "readonlySegments", 19, () => []), h = Y(t, "hideTimeZone", 3, !1), _ = Y(t, "required", 3, !1), v = Y(t, "calendarLabel", 3, "Event"), y = Y(t, "headingLevel", 3, 2), b = Y(t, "disableDaysOutsideMonth", 3, !0), x = Y(t, "preventDeselect", 3, !1), S = Y(t, "pagedNavigation", 3, !1), C = Y(t, "weekdayFormat", 3, "narrow"), w = Y(t, "isDateDisabled", 3, () => !1), ee = Y(t, "fixedWeeks", 3, !1), te = Y(t, "numberOfMonths", 3, 1), ne = Y(t, "closeOnDateSelect", 3, !0), re = Y(t, "initialFocus", 3, !1), ie = Y(t, "monthFormat", 3, "long"), ae = Y(t, "yearFormat", 3, "numeric"), oe = H(() => g3({
		granularity: t.granularity,
		defaultValue: a(),
		minValue: t.minValue,
		maxValue: t.maxValue
	}));
	function se() {
		s() === void 0 && s(oe);
	}
	se(), gh.pre(() => s(), () => {
		se();
	});
	function ce() {
		ne() && n(!1);
	}
	let le = ow.create({
		open: X(() => n(), (e) => {
			n(e), r()(e);
		}),
		value: X(() => a(), (e) => {
			a(e), o()(e);
		}),
		placeholder: X(() => s() ?? oe, (e) => {
			s(e), c()(e);
		}),
		isDateUnavailable: X(() => l()),
		minValue: X(() => t.minValue),
		maxValue: X(() => t.maxValue),
		disabled: X(() => f()),
		readonly: X(() => p()),
		granularity: X(() => t.granularity),
		readonlySegments: X(() => m()),
		hourCycle: X(() => t.hourCycle),
		locale: b_(() => t.locale),
		hideTimeZone: X(() => h()),
		required: X(() => _()),
		calendarLabel: X(() => v()),
		headingLevel: X(() => y()),
		disableDaysOutsideMonth: X(() => b()),
		preventDeselect: X(() => x()),
		pagedNavigation: X(() => S()),
		weekStartsOn: X(() => t.weekStartsOn),
		weekdayFormat: X(() => C()),
		isDateDisabled: X(() => w()),
		fixedWeeks: X(() => ee()),
		numberOfMonths: X(() => te()),
		initialFocus: X(() => re()),
		onDateSelect: X(() => ce),
		defaultPlaceholder: oe,
		monthFormat: X(() => ie()),
		yearFormat: X(() => ae())
	});
	pw.create({
		open: le.opts.open,
		onOpenChangeComplete: X(() => i())
	}), wC.create({
		value: le.opts.value,
		disabled: le.opts.disabled,
		readonly: le.opts.readonly,
		readonlySegments: le.opts.readonlySegments,
		validate: X(() => u()),
		onInvalid: X(() => d()),
		minValue: le.opts.minValue,
		maxValue: le.opts.maxValue,
		granularity: le.opts.granularity,
		hideTimeZone: le.opts.hideTimeZone,
		hourCycle: le.opts.hourCycle,
		locale: le.opts.locale,
		required: le.opts.required,
		placeholder: le.opts.placeholder,
		errorMessageId: X(() => t.errorMessageId),
		isInvalidProp: X(() => void 0)
	});
	var ue = W();
	cd(F(ue), () => f5, (e, n) => {
		n(e, {
			children: (e, n) => {
				var r = W();
				K(F(r), () => t.children ?? g), G(e, r);
			},
			$$slots: { default: !0 }
		});
	}), G(e, ue), k();
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/date-picker/components/date-picker-calendar.svelte
var _w = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"children",
	"child",
	"id",
	"ref"
]), vw = /* @__PURE__ */ U("<div><!></div>");
function yw(e, t) {
	let n = wl();
	O(t, !0);
	let r = Y(t, "id", 19, () => Cg(n)), i = Y(t, "ref", 15, null), a = /* @__PURE__ */ yf(t, _w), o = aw.get(), s = p8.create({
		id: X(() => r()),
		ref: X(() => i(), (e) => i(e)),
		calendarLabel: o.opts.calendarLabel,
		headingLevel: o.opts.headingLevel,
		fixedWeeks: o.opts.fixedWeeks,
		isDateDisabled: o.opts.isDateDisabled,
		isDateUnavailable: o.opts.isDateUnavailable,
		locale: o.opts.locale,
		numberOfMonths: o.opts.numberOfMonths,
		pagedNavigation: o.opts.pagedNavigation,
		preventDeselect: o.opts.preventDeselect,
		readonly: o.opts.readonly,
		type: X(() => "single"),
		weekStartsOn: o.opts.weekStartsOn,
		weekdayFormat: o.opts.weekdayFormat,
		disabled: o.opts.disabled,
		disableDaysOutsideMonth: o.opts.disableDaysOutsideMonth,
		maxValue: o.opts.maxValue,
		minValue: o.opts.minValue,
		placeholder: o.opts.placeholder,
		value: o.opts.value,
		onDateSelect: o.opts.onDateSelect,
		initialFocus: o.opts.initialFocus,
		defaultPlaceholder: o.opts.defaultPlaceholder,
		maxDays: X(() => void 0),
		monthFormat: o.opts.monthFormat,
		yearFormat: o.opts.yearFormat
	}), c = /* @__PURE__ */ A(() => Z(a, s.props));
	var l = W(), u = F(l), d = (e) => {
		var n = W(), r = F(n);
		{
			let e = /* @__PURE__ */ A(() => ({
				props: V(c),
				...s.snippetProps
			}));
			K(r, () => t.child, () => V(e));
		}
		G(e, n);
	}, f = (e) => {
		var n = vw();
		J(n, () => ({ ...V(c) })), K(P(n), () => t.children ?? g, () => s.snippetProps), D(n), G(e, n);
	};
	q(u, (e) => {
		t.child ? e(d) : e(f, -1);
	}), G(e, l), k();
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/popover/components/popover-content-static.svelte
var bw = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"child",
	"children",
	"ref",
	"id",
	"forceMount",
	"onCloseAutoFocus",
	"onEscapeKeydown",
	"onInteractOutside",
	"trapFocus",
	"preventScroll",
	"style"
]), xw = /* @__PURE__ */ U("<div><!></div>");
function Sw(e, t) {
	let n = wl();
	O(t, !0);
	let r = Y(t, "ref", 15, null), i = Y(t, "id", 19, () => Cg(n)), a = Y(t, "forceMount", 3, !1), o = Y(t, "onCloseAutoFocus", 3, $), s = Y(t, "onEscapeKeydown", 3, $), c = Y(t, "onInteractOutside", 3, $), l = Y(t, "trapFocus", 3, !0), u = Y(t, "preventScroll", 3, !1), d = /* @__PURE__ */ yf(t, bw), f = hw.create({
		id: X(() => i()),
		ref: X(() => r(), (e) => r(e)),
		onInteractOutside: X(() => c()),
		onEscapeKeydown: X(() => s()),
		customAnchor: X(() => null)
	}), p = /* @__PURE__ */ A(() => Z({ role: "dialog" }, d, f.props));
	var m = W(), h = F(m), _ = (e) => {
		xC(e, xf(() => V(p), () => f.popperProps, {
			get ref() {
				return f.opts.ref;
			},
			isStatic: !0,
			get enabled() {
				return f.root.opts.open.current;
			},
			get id() {
				return i();
			},
			get trapFocus() {
				return l();
			},
			get preventScroll() {
				return u();
			},
			loop: !0,
			forceMount: !0,
			get onCloseAutoFocus() {
				return o();
			},
			get shouldRender() {
				return f.shouldRender;
			},
			popper: (e, n) => {
				let r = () => (n?.()).props, i = /* @__PURE__ */ A(() => Z(r(), { style: g5("popover") }, { style: t.style }));
				var a = W(), o = F(a), s = (e) => {
					var n = W(), r = F(n);
					{
						let e = /* @__PURE__ */ A(() => ({
							props: V(i),
							...f.snippetProps
						}));
						K(r, () => t.child, () => V(e));
					}
					G(e, n);
				}, c = (e) => {
					var n = xw();
					J(n, () => ({ ...V(i) })), K(P(n), () => t.children ?? g), D(n), G(e, n);
				};
				q(o, (e) => {
					t.child ? e(s) : e(c, -1);
				}), G(e, a);
			},
			$$slots: { popper: !0 }
		}));
	}, v = (e) => {
		yC(e, xf(() => V(p), () => f.popperProps, {
			get ref() {
				return f.opts.ref;
			},
			isStatic: !0,
			get open() {
				return f.root.opts.open.current;
			},
			get id() {
				return i();
			},
			get trapFocus() {
				return l();
			},
			get preventScroll() {
				return u();
			},
			loop: !0,
			forceMount: !1,
			get onCloseAutoFocus() {
				return o();
			},
			get shouldRender() {
				return f.shouldRender;
			},
			popper: (e, n) => {
				let r = () => (n?.()).props, i = /* @__PURE__ */ A(() => Z(r(), { style: g5("popover") }, { style: t.style }));
				var a = W(), o = F(a), s = (e) => {
					var n = W(), r = F(n);
					{
						let e = /* @__PURE__ */ A(() => ({
							props: V(i),
							...f.snippetProps
						}));
						K(r, () => t.child, () => V(e));
					}
					G(e, n);
				}, c = (e) => {
					var n = xw();
					J(n, () => ({ ...V(i) })), K(P(n), () => t.children ?? g), D(n), G(e, n);
				};
				q(o, (e) => {
					t.child ? e(s) : e(c, -1);
				}), G(e, a);
			},
			$$slots: { popper: !0 }
		}));
	};
	q(h, (e) => {
		a() ? e(_) : a() || e(v, 1);
	}), G(e, m), k();
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/date-picker/components/date-picker-content-static.svelte
var Cw = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"ref",
	"onOpenAutoFocus"
]);
function ww(e, t) {
	O(t, !0);
	let n = Y(t, "ref", 15, null), r = /* @__PURE__ */ yf(t, Cw), i = /* @__PURE__ */ A(() => Z({ onOpenAutoFocus: t.onOpenAutoFocus }, { onOpenAutoFocus: a8 }));
	Sw(e, xf(() => V(i), () => r, {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), k();
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/popover/components/popover-trigger.svelte
var Tw = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"children",
	"child",
	"id",
	"ref",
	"type",
	"disabled",
	"openOnHover",
	"openDelay",
	"closeDelay"
]), Ew = /* @__PURE__ */ U("<button><!></button>");
function eT(e, t) {
	let n = wl();
	O(t, !0);
	let r = Y(t, "id", 19, () => Cg(n)), i = Y(t, "ref", 15, null), a = Y(t, "type", 3, "button"), o = Y(t, "disabled", 3, !1), s = Y(t, "openOnHover", 3, !1), c = Y(t, "openDelay", 3, 700), l = Y(t, "closeDelay", 3, 300), u = /* @__PURE__ */ yf(t, Tw), d = mw.create({
		id: X(() => r()),
		ref: X(() => i(), (e) => i(e)),
		disabled: X(() => !!o()),
		openOnHover: X(() => s()),
		openDelay: X(() => c()),
		closeDelay: X(() => l())
	}), f = /* @__PURE__ */ A(() => Z(u, d.props, { type: a() }));
	_5(e, {
		get id() {
			return r();
		},
		get ref() {
			return d.opts.ref;
		},
		children: (e, n) => {
			var r = W(), i = F(r), a = (e) => {
				var n = W();
				K(F(n), () => t.child, () => ({ props: V(f) })), G(e, n);
			}, o = (e) => {
				var n = Ew();
				J(n, () => ({ ...V(f) })), K(P(n), () => t.children ?? g), D(n), G(e, n);
			};
			q(i, (e) => {
				t.child ? e(a) : e(o, -1);
			}), G(e, r);
		},
		$$slots: { default: !0 }
	}), k();
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/date-picker/components/date-picker-trigger.svelte
var tT = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"ref",
	"onkeydown"
]);
function nT(e, t) {
	O(t, !0);
	let n = Y(t, "ref", 15, null), r = /* @__PURE__ */ yf(t, tT);
	function i(e) {
		var t = e.key;
		if (t === "ArrowRight" || t === "ArrowLeft") {
			let t = e.currentTarget.closest(SC.selector("input"));
			if (!t) return;
			sb(e, t);
		}
	}
	let a = /* @__PURE__ */ A(() => Z({ onkeydown: t.onkeydown }, { onkeydown: i }));
	eT(e, xf(() => r, { "data-segment": "trigger" }, () => V(a), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), k();
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/dialog/components/dialog.svelte
function rT(e, t) {
	O(t, !0);
	let n = Y(t, "open", 15, !1), r = Y(t, "onOpenChange", 3, $), i = Y(t, "onOpenChangeComplete", 3, $);
	Eg.create({
		variant: X(() => "dialog"),
		open: X(() => n(), (e) => {
			n(e), r()(e);
		}),
		onOpenChangeComplete: X(() => i())
	});
	var a = W();
	K(F(a), () => t.children ?? g), G(e, a), k();
}
// node_modules/.pnpm/bits-ui@2.24.5_@internationalized+date@3.12.4_@sveltejs+kit@3.7.1_@opentelemetry+api@1._8c3c38dede5fa6414bf200fa5cdd6716/node_modules/bits-ui/dist/bits/dialog/components/dialog-content.svelte
var iT = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"id",
	"children",
	"child",
	"ref",
	"forceMount",
	"onCloseAutoFocus",
	"onOpenAutoFocus",
	"onEscapeKeydown",
	"onInteractOutside",
	"trapFocus",
	"preventScroll",
	"preventOverflowTextSelection",
	"restoreScrollDelay",
	"preventBodyPointerEvents"
]), aT = /* @__PURE__ */ U("<!> <!>", 1), oT = /* @__PURE__ */ U("<!> <div><!></div>", 1);
function sT(e, t) {
	let n = wl();
	O(t, !0);
	let r = Y(t, "id", 19, () => Cg(n)), i = Y(t, "ref", 15, null), a = Y(t, "forceMount", 3, !1), o = Y(t, "onCloseAutoFocus", 3, $), s = Y(t, "onOpenAutoFocus", 3, $), c = Y(t, "onEscapeKeydown", 3, $), l = Y(t, "onInteractOutside", 3, $), u = Y(t, "trapFocus", 3, !0), d = Y(t, "preventScroll", 3, !0), f = Y(t, "preventOverflowTextSelection", 3, !0), p = Y(t, "restoreScrollDelay", 3, null), m = Y(t, "preventBodyPointerEvents", 3, !0), h = /* @__PURE__ */ yf(t, iT), _ = n_.create({
		id: X(() => r()),
		ref: X(() => i(), (e) => i(e))
	}), v = () => m() || !_.root.overlayNode, y = /* @__PURE__ */ A(() => Z(h, _.props));
	var b = W(), x = F(b), S = (e) => {
		ev(e, {
			get ref() {
				return _.opts.ref;
			},
			loop: !0,
			get trapFocus() {
				return u();
			},
			get enabled() {
				return _.root.opts.open.current;
			},
			get onOpenAutoFocus() {
				return s();
			},
			get onCloseAutoFocus() {
				return o();
			},
			focusScope: (e, n) => {
				let r = () => (n?.()).props;
				g1(e, xf(() => V(y), {
					get enabled() {
						return _.root.opts.open.current;
					},
					get ref() {
						return _.opts.ref;
					},
					onEscapeKeydown: (e) => {
						c()(e), e.defaultPrevented || _.root.handleClose();
					},
					children: (e, n) => {
						p1(e, xf(() => V(y), {
							get ref() {
								return _.opts.ref;
							},
							get enabled() {
								return _.root.opts.open.current;
							},
							onInteractOutside: (e) => {
								l()(e), e.defaultPrevented || _.root.handleClose();
							},
							children: (e, n) => {
								sv(e, xf(() => V(y), {
									get preventOverflowTextSelection() {
										return f();
									},
									get ref() {
										return _.opts.ref;
									},
									get enabled() {
										return _.root.opts.open.current;
									},
									children: (e, n) => {
										var i = W(), a = F(i), o = (e) => {
											var n = aT(), i = F(n), a = (e) => {
												Ev(e, {
													get preventScroll() {
														return d();
													},
													get restoreScrollDelay() {
														return p();
													},
													blockPointer: v
												});
											};
											q(i, (e) => {
												_.root.opts.open.current && e(a);
											});
											var o = I(i, 2);
											{
												let e = /* @__PURE__ */ A(() => ({
													props: Z(V(y), r()),
													..._.snippetProps
												}));
												K(o, () => t.child, () => V(e));
											}
											G(e, n);
										}, s = (e) => {
											var n = oT(), i = F(n);
											Ev(i, {
												get preventScroll() {
													return d();
												},
												blockPointer: v
											});
											var a = I(i, 2);
											J(a, (e) => ({ ...e }), [() => Z(V(y), r())]), K(P(a), () => t.children ?? g), D(a), G(e, n);
										};
										q(a, (e) => {
											t.child ? e(o) : e(s, -1);
										}), G(e, i);
									},
									$$slots: { default: !0 }
								}));
							},
							$$slots: { default: !0 }
						}));
					},
					$$slots: { default: !0 }
				}));
			},
			$$slots: { focusScope: !0 }
		});
	};
	q(x, (e) => {
		(_.shouldRender || a()) && e(S);
	}), G(e, b), k();
}
// packages/ui-kit/src/form/date-field-utils.ts
var cT = {
	placeholder: "选择日期",
	today: "今天",
	clear: "清除",
	confirm: "确定",
	triggerEmpty: (e) => `选择${e}`,
	triggerLabeled: (e, t) => `${e}：${t}`
};
function lT(e) {
	if (typeof e != "string") return;
	let t = e.trim();
	if (t) try {
		return y4(t);
	} catch {}
}
function uT(e) {
	return e ? e.toString() : "";
}
function dT(e) {
	let t = lT(e);
	return t ? function(e) {
		let [t, n, r] = e.split("-");
		return `${t}/${n.padStart(2, "0")}/${r.padStart(2, "0")}`;
	}(t.toString()) : "";
}
function fT(e, t, n = cT) {
	let r = dT(t);
	return r ? n.triggerLabeled(e, r) : n.triggerEmpty(e);
}
// packages/ui-kit/src/motion/motion.ts
function pT(e) {
	if (typeof window < "u") try {
		let t = typeof document < "u" ? document.documentElement?.dataset?.chronosBase ?? "" : "";
		return localStorage.getItem(ap(t).key(e));
	} catch {
		return null;
	}
}
function mT() {
	if (typeof window > "u") return !1;
	try {
		return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	} catch {
		return !1;
	}
}
function hT() {
	return function() {
		let e = pT(Cf.reduceMotionEnabled);
		return e === "1" || e === "true";
	}() || mT();
}
// packages/ui-kit/src/platform/native-bridge.ts
var gT = "__CHRONOS_NATIVE__";
function _T() {
	if (typeof window > "u") return null;
	let e = window[gT];
	return typeof e == "object" && e && typeof e.callNative == "function" ? e : null;
}
// packages/ui-kit/src/haptic/haptic.ts
var vT = () => typeof navigator < "u" && typeof navigator.vibrate == "function", yT = () => vT() && (!("userActivation" in navigator) || navigator.userActivation.hasBeenActive);
function bT(e) {
	if (!yT()) return !1;
	try {
		return navigator.vibrate(e);
	} catch {
		return !1;
	}
}
function xT(e, t) {
	if (!function() {
		let e = pT(Cf.hapticFeedbackEnabled);
		return e !== void 0 && e !== "0" && e !== "false";
	}()) return !1;
	let n = _T();
	return n ? (n.callNative("haptic", e.method, e.params ?? {}).catch(() => {
		bT(t);
	}), !0) : bT(t);
}
var ST = {
	selection: () => xT({ method: "selection" }, 15),
	light: () => xT({
		method: "vibrate",
		params: { duration: 12 }
	}, 12),
	medium: () => xT({
		method: "impact",
		params: { style: "medium" }
	}, 50),
	heavy: () => xT({
		method: "impact",
		params: { style: "heavy" }
	}, 80),
	success: () => xT({
		method: "notification",
		params: { type: "success" }
	}, [
		30,
		60,
		40
	]),
	warning: () => xT({
		method: "notification",
		params: { type: "warning" }
	}, [
		50,
		60,
		50
	]),
	cancel: () => bT(0)
}, CT = /* @__PURE__ */ U("<span class=\"ml-0.5 text-error\">*</span>"), wT = /* @__PURE__ */ U("<p class=\"text-body-small text-supporting mt-1 text-on-surface-variant\"> </p>"), TT = /* @__PURE__ */ U("<div class=\"px-1\"><h3 class=\"text-title-medium text-on-surface\"> <!></h3> <!></div>"), ET = /* @__PURE__ */ U("<button type=\"button\" class=\"ui-field-label cursor-pointer border-0 bg-transparent p-0 text-left\"> <!></button>"), eE = /* @__PURE__ */ U("<button><span> </span> <span class=\"ui-date-field-trigger\" aria-hidden=\"true\"><svg class=\"size-5\" viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M19 4h-1V2h-2v2H8V2H6v2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2Zm0 16H5V10h14v10Zm0-12H5V6h14v2Z\"></path></svg></span></button>"), tE = /* @__PURE__ */ U("<div><!></div>"), nE = /* @__PURE__ */ U("<div aria-hidden=\"true\" class=\"date-picker-overlay fixed inset-0 z-[var(--z-overlay)] bg-black/50\"></div>"), rE = /* @__PURE__ */ Sl("<svg class=\"size-5\" viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z\"></path></svg>"), iE = /* @__PURE__ */ Sl("<svg class=\"size-5\" viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z\"></path></svg>"), aE = /* @__PURE__ */ U("<!> <!> <!>", 1), oE = /* @__PURE__ */ U("<div> </div>"), sE = /* @__PURE__ */ U("<div></div>"), cE = /* @__PURE__ */ U("<div><!> <!></div>"), lE = /* @__PURE__ */ U("<!> <!> <div class=\"mt-3 flex items-center justify-between gap-2 border-t border-outline-variant/40 pt-3\"><div><button type=\"button\" class=\"text-label-large h-9 rounded-full px-3 text-brand hover:bg-brand/10 active:bg-brand/20 disabled:opacity-40\"> </button></div> <div class=\"flex items-center gap-1\"><button type=\"button\" class=\"text-label-large h-9 rounded-full px-3 text-on-surface-variant hover:bg-on-surface/5 disabled:opacity-40\"> </button> <button type=\"button\" class=\"text-label-large h-9 rounded-full bg-brand px-4 text-on-primary active:opacity-90 disabled:opacity-40\"> </button></div></div>", 1), uE = /* @__PURE__ */ U("<!> <!>", 1), dE = /* @__PURE__ */ U("<div><!> <!> <!></div>");
function fE(e, t) {
	let n = wl();
	O(t, !0);
	let r = Y(t, "value", 15, ""), i = Y(t, "class", 3, ""), a = Y(t, "disabled", 3, !1), o = Y(t, "calendarLabel", 19, () => t.label), s = Y(t, "labels", 3, cT), c = Y(t, "required", 3, !1), l = Y(t, "variant", 3, "field"), u = Y(t, "locale", 3, "zh-CN"), d = /* @__PURE__ */ A(() => t.id ?? n), f = /* @__PURE__ */ A(() => `${V(d)}-label`), p = /* @__PURE__ */ A(() => l() === "section"), m = /* @__PURE__ */ j(!1), h = cp({
		overlayId: `date-field-${n}`,
		get port() {
			return t.historyPort;
		},
		parent: vt(sp),
		setOpen: (e) => {
			M(m, N(e));
		}
	});
	yt(sp, h), L(() => h.syncOpenState(V(m))), uu(() => h.dispose());
	let g = /* @__PURE__ */ j(""), _ = /* @__PURE__ */ j(void 0), v = /* @__PURE__ */ A(() => dT(r())), y = /* @__PURE__ */ A(() => fT(t.label, V(m) ? V(g) : r(), s())), b = /* @__PURE__ */ A(() => lT(V(g))), x = /* @__PURE__ */ A(() => t.min ? lT(t.min) : void 0), S = /* @__PURE__ */ A(() => t.max ? lT(t.max) : void 0), C = yy(Ty()).toString(), w = /* @__PURE__ */ A(() => !!(t.min && C < t.min || t.max && C > t.max));
	function ee(e) {
		if (e) {
			let e = yy(Ty()).toString();
			M(g, N(function(e, t, n, r) {
				let i = lT(e);
				return i ? i.toString() : n && t < n || r && t > r ? "" : t;
			}(r(), e, t.min, t.max))), M(_, N(lT(function(e, t) {
				return lT(e)?.toString() ?? t;
			}(V(g), e))));
		}
	}
	function te() {
		a() || (ee(!0), M(m, !0));
	}
	function ne(e) {
		let t = uT(e);
		t !== V(g) && (ST.light(), M(g, N(t)));
	}
	function re() {
		(!c() || V(g)) && (ST.light(), V(g) !== r() && (r(V(g)), t.onValueChange?.(V(g))), M(m, !1));
	}
	function ie() {
		let e = yy(Ty()), n = e.toString();
		t.min && n < t.min || t.max && n > t.max || (ST.light(), M(g, N(uT(e))), M(_, N(e)));
	}
	function ae() {
		c() || (ST.light(), M(g, ""));
	}
	function oe() {
		ST.light();
	}
	var se = cE(), ce = P(se), le = (e) => {
		var n = TT(), r = P(n), i = P(r), a = I(i), o = (e) => {
			G(e, CT());
		};
		q(a, (e) => {
			c() && e(o);
		}), D(r);
		var s = I(r, 2), l = (e) => {
			var n = wT(), r = di(n, !0);
			R(() => nu(r, t.description)), G(e, n);
		};
		q(s, (e) => {
			t.description && e(l);
		}), D(n), R(() => {
			af(r, "id", V(f)), nu(i, `${t.label ?? ""} `);
		}), G(e, n);
	};
	q(ce, (e) => {
		V(p) && e(le);
	}), cd(I(ce, 2), () => gw, (e, n) => {
		n(e, {
			onOpenChange: ee,
			get value() {
				return V(b);
			},
			onValueChange: ne,
			closeOnDateSelect: !1,
			get locale() {
				return u();
			},
			weekdayFormat: "narrow",
			weekStartsOn: 1,
			fixedWeeks: !0,
			get minValue() {
				return V(x);
			},
			get maxValue() {
				return V(S);
			},
			get disabled() {
				return a();
			},
			get calendarLabel() {
				return o();
			},
			get open() {
				return V(m);
			},
			set open(e) {
				M(m, N(e));
			},
			get placeholder() {
				return V(_);
			},
			set placeholder(e) {
				M(_, N(e));
			},
			children: (e, n) => {
				var r = dE(), o = P(r), l = (e) => {
					var n = ET(), r = P(n), i = I(r), o = (e) => {
						G(e, CT());
					};
					q(i, (e) => {
						c() && e(o);
					}), D(n), R(() => {
						af(n, "id", V(f)), nf(n, "disabled", a()), nu(r, `${t.label ?? ""} `);
					}), fl("click", n, te), G(e, n);
				};
				q(o, (e) => {
					V(p) || e(l);
				});
				var u = I(o, 2);
				{
					let e = (e, t) => {
						let n = () => (t?.()).props;
						var r = tE();
						J(r, () => ({
							...n(),
							id: V(d)
						}));
						var i = P(r);
						{
							let e = (e, t) => {
								let n = () => (t?.()).props;
								var r = eE();
								J(r, () => ({
									...n(),
									type: "button",
									class: "ui-form-field-input ui-date-field-input",
									"aria-label": V(y),
									disabled: a()
								}));
								var i = P(r), o = di(i, !0);
								we(2), D(r), R(() => {
									ud(i, 1, mu(["ui-date-field-value text-body-large truncate text-left", V(v) ? "text-on-surface" : "text-on-surface-variant/60"])), nu(o, V(v) || s().placeholder);
								}), G(e, r);
							};
							cd(i, () => nT, (t, n) => {
								n(t, {
									child: e,
									$$slots: { child: !0 }
								});
							});
						}
						D(r), G(e, r);
					};
					cd(u, () => iw, (t, n) => {
						n(t, {
							get "aria-labelledby"() {
								return V(f);
							},
							child: e,
							$$slots: { child: !0 }
						});
					});
				}
				cd(I(u, 2), () => C_, (e, t) => {
					t(e, {
						children: (e, t) => {
							var n = uE(), r = F(n), i = (e) => {
								G(e, nE());
							};
							q(r, (e) => {
								V(m) && e(i);
							}), cd(I(r, 2), () => ww, (e, t) => {
								t(e, {
									class: "ui-overlay-surface ui-date-picker-content fixed top-1/2 left-1/2 z-[var(--z-overlay)] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-2xl p-4 text-on-surface shadow-overlay outline-none",
									children: (e, t) => {
										var n = W(), r = F(n);
										{
											let e = (e, t) => {
												let n = () => (t?.()).months, r = () => (t?.()).weekdays;
												var i = lE(), a = F(i);
												cd(a, () => Sx, (e, t) => {
													t(e, {
														class: "mb-3 flex items-center justify-between gap-2",
														children: (e, t) => {
															var n = aE(), r = F(n);
															cd(r, () => i5, (e, t) => {
																t(e, {
																	class: "inline-flex size-10 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-on-surface/5 active:bg-on-surface/10",
																	onclick: oe,
																	children: (e, t) => {
																		G(e, rE());
																	},
																	$$slots: { default: !0 }
																});
															});
															var i = I(r, 2);
															cd(i, () => Tx, (e, t) => {
																t(e, { class: "text-title-small text-on-surface" });
															}), cd(I(i, 2), () => t5, (e, t) => {
																t(e, {
																	class: "inline-flex size-10 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-on-surface/5 active:bg-on-surface/10",
																	onclick: oe,
																	children: (e, t) => {
																		G(e, iE());
																	},
																	$$slots: { default: !0 }
																});
															}), G(e, n);
														},
														$$slots: { default: !0 }
													});
												});
												var o = I(a, 2);
												nd(o, 17, n, (e) => e.value, (e, t) => {
													var n = W(), i = F(n);
													{
														let e = (e, n) => {
															let i = () => (n?.()).props;
															var a = cE();
															J(a, () => ({
																...i(),
																class: "w-full"
															}));
															var o = P(a);
															{
																let e = (e, t) => {
																	let n = () => (t?.()).props;
																	var i = tE();
																	J(i, () => ({ ...n() }));
																	var a = P(i);
																	{
																		let e = (e, t) => {
																			let n = () => (t?.()).props;
																			var i = sE();
																			J(i, () => ({
																				...n(),
																				role: "row",
																				class: "mb-1 grid grid-cols-7"
																			})), nd(i, 23, r, (e, t) => `${t}-${e}`, (e, t) => {
																				var n = W(), r = F(n);
																				{
																					let e = (e, n) => {
																						let r = () => (n?.()).props;
																						var i = oE();
																						J(i, () => ({
																							...r(),
																							role: "columnheader",
																							class: "text-label-small flex h-10 w-full items-center justify-center text-on-surface-variant"
																						}));
																						var a = di(i, !0);
																						R(() => nu(a, V(t))), G(e, i);
																					};
																					cd(r, () => gx, (t, n) => {
																						n(t, {
																							child: e,
																							$$slots: { child: !0 }
																						});
																					});
																				}
																				G(e, n);
																			}), D(i), G(e, i);
																		};
																		cd(a, () => yx, (t, n) => {
																			n(t, {
																				child: e,
																				$$slots: { child: !0 }
																			});
																		});
																	}
																	D(i), G(e, i);
																};
																cd(o, () => px, (t, n) => {
																	n(t, {
																		child: e,
																		$$slots: { child: !0 }
																	});
																});
															}
															var s = I(o, 2);
															{
																let e = (e, n) => {
																	let r = () => (n?.()).props;
																	var i = sE();
																	J(i, () => ({ ...r() })), nd(i, 20, () => V(t).weeks, (e) => e, (e, n) => {
																		var r = W(), i = F(r);
																		{
																			let e = (e, r) => {
																				let i = () => (r?.()).props;
																				var a = sE();
																				J(a, () => ({
																					...i(),
																					role: "row",
																					class: "grid grid-cols-7"
																				})), nd(a, 20, () => n, (e) => e, (e, n) => {
																					var r = W(), i = F(r);
																					{
																						let e = (e, t) => {
																							let r = () => (t?.()).props;
																							var i = tE();
																							J(i, () => ({
																								...r(),
																								class: "flex h-10 w-full items-center justify-center p-0"
																							})), cd(P(i), () => tx, (e, t) => {
																								t(e, {
																									class: "ui-date-picker-day text-body-medium inline-flex size-10 items-center justify-center rounded-full border border-transparent text-on-surface transition-colors hover:bg-on-surface/5 data-disabled:pointer-events-none data-disabled:text-on-surface/30 data-outside-month:text-on-surface-variant/50 data-selected:bg-brand data-selected:font-semibold data-selected:text-on-primary data-unavailable:text-on-surface-variant data-unavailable:line-through",
																									children: (e, t) => {
																										we();
																										var r = Cl();
																										R(() => nu(r, n.day)), G(e, r);
																									},
																									$$slots: { default: !0 }
																								});
																							}), D(i), G(e, i);
																						};
																						cd(i, () => ux, (r, i) => {
																							i(r, {
																								get date() {
																									return n;
																								},
																								get month() {
																									return V(t).value;
																								},
																								child: e,
																								$$slots: { child: !0 }
																							});
																						});
																					}
																					G(e, r);
																				}), D(a), G(e, a);
																			};
																			cd(i, () => yx, (t, n) => {
																				n(t, {
																					child: e,
																					$$slots: { child: !0 }
																				});
																			});
																		}
																		G(e, r);
																	}), D(i), G(e, i);
																};
																cd(s, () => sx, (t, n) => {
																	n(t, {
																		child: e,
																		$$slots: { child: !0 }
																	});
																});
															}
															D(a), G(e, a);
														};
														cd(i, () => ix, (t, n) => {
															n(t, {
																class: "w-full",
																child: e,
																$$slots: { child: !0 }
															});
														});
													}
													G(e, n);
												});
												var l = I(o, 2), u = P(l), d = P(u), f = di(d, !0);
												D(u);
												var p = I(u, 2), m = P(p), h = di(m, !0), _ = I(m, 2), v = di(_, !0);
												D(p), D(l), R(() => {
													nf(d, "disabled", V(w)), nu(f, s().today), nf(m, "disabled", c() || !V(g)), nu(h, s().clear), nf(_, "disabled", c() && !V(g)), nu(v, s().confirm);
												}), fl("click", d, ie), fl("click", m, ae), fl("click", _, re), G(e, i);
											};
											cd(r, () => yw, (t, n) => {
												n(t, {
													class: "flex w-full flex-col",
													children: e,
													$$slots: { default: !0 }
												});
											});
										}
										G(e, n);
									},
									$$slots: { default: !0 }
								});
							}), G(e, n);
						},
						$$slots: { default: !0 }
					});
				}), D(r), R(() => ud(r, 1, mu(V(p) ? "ui-form-field" : ["ui-form-field", i()]))), G(e, r);
			},
			$$slots: { default: !0 }
		});
	}), D(se), R(() => ud(se, 1, mu(V(p) ? ["flex flex-col gap-3", i()] : void 0))), G(e, se), k();
}
_o(["click"]);
// packages/ui-kit/src/form/time-wheel-utils.ts
var pE = {
	placeholder: "选择时间",
	hour: "时",
	minute: "分",
	cancel: "取消",
	confirm: "确定",
	triggerEmpty: (e) => `选择${e}`,
	triggerLabeled: (e, t) => `${e}：${t}`,
	columnAria: (e, t) => `${e}${t}`
};
function mE(e) {
	return `${String(e.hour).padStart(2, "0")}:${String(e.minute).padStart(2, "0")}`;
}
function hE(e) {
	return !!(e && Number.isInteger(e.hour) && e.hour >= 0 && e.hour <= 23 && Number.isInteger(e.minute) && e.minute >= 0 && e.minute <= 59);
}
function gE(e, t, n = pE) {
	return hE(t) ? n.triggerLabeled(e, mE(t)) : n.triggerEmpty(e);
}
function _E(e, t, n = 40) {
	return Math.min(Math.max(Math.round(e / n), 0), t);
}
// packages/ui-kit/src/motion/gesture-motion.ts
function vE() {
	let e = [];
	return {
		reset(t, n = performance.now()) {
			e = [{
				position: t,
				time: n
			}];
		},
		add(t, n = performance.now()) {
			let r = e.at(-1), i = e.at(-2);
			for (r && i && (t - r.position) * (r.position - i.position) < 0 && (e = [r]), r?.time === n ? r.position = t : e.push({
				position: t,
				time: n
			}); e.length > 1 && e[0].time < n - 80;) e.shift();
		},
		velocity(t = performance.now()) {
			let n = e.at(-1);
			return !n || t - n.time > 80 || n.time <= e[0].time ? 0 : (n.position - e[0].position) / (n.time - e[0].time);
		},
		isReversing(t, n = performance.now()) {
			let r = e.at(-1);
			if (!r) return !1;
			let i = r.position - e[0].position;
			return Math.abs(i) >= 8 && Math.sign(i) === -Math.sign(t) && Math.abs(this.velocity(n)) >= .1;
		}
	};
}
// packages/ui-kit/src/overlay/bottom-sheet-drag.ts
var yE = .25;
function bE(e) {
	return Math.max(0, e);
}
function xE(e, t, n = yE, r = 0) {
	if (r <= -.1) return !1;
	let i = e + (r > 0 ? r * .998 / (1 - .998) : 0);
	return t <= 0 ? i >= 80 : i >= t * n;
}
function SE(e, t) {
	return t <= 0 ? 1 : Math.max(0, 1 - e / t);
}
// packages/ui-kit/src/overlay/bottom-sheet-motion.svelte.ts
function CE(e) {
	let t = /* @__PURE__ */ j(!1), n = 0, r = /* @__PURE__ */ j("hidden"), i = 0, a = 1, o = !1, s = 0, c = () => {}, l = vE();
	function u() {
		s++, c(), c = () => {};
	}
	function d(t, r) {
		u();
		let i = s, a = n;
		n = t, e.reduced() ? r() : c = e.animate(a, t, () => {
			i === s && (c = () => {}, r());
		});
	}
	function f() {
		M(r, N(o ? "returning" : "entering")), d(0, () => {
			M(r, "open"), o || (o = !0, e.onComplete(!0));
		});
	}
	function p() {
		V(t) && V(r) !== "closing" && (M(r, "closing"), d(Math.max(e.height(), 1), () => {
			M(t, !1), M(r, "hidden"), o = !1, e.onClosed(), e.onComplete(!1);
		}));
	}
	let m = {
		get present() {
			return V(t);
		},
		get offset() {
			return n;
		},
		get phase() {
			return V(r);
		}
	};
	return {
		get state() {
			return m;
		},
		setOpen(e) {
			e ? V(t) ? V(r) === "closing" && f() : (M(t, !0), M(r, "entering"), o = !1) : p();
		},
		mount() {
			V(r) === "entering" && (n = e.height(), f());
		},
		start(t) {
			V(r) === "open" && (a = Math.max(e.height(), 1), i = t, l.reset(t), M(r, "dragging"));
		},
		move(e) {
			if (V(r) === "dragging") return l.add(e), n = bE(e - i);
		},
		release(e, t = !1) {
			if (V(r) !== "dragging") return;
			t || (n = bE(e - i), l.add(e));
			let o = t ? 0 : l.velocity();
			!t && n > 0 && xE(n, a, .25, o) ? p() : f();
		},
		destroy: u
	};
}
// packages/ui-kit/src/overlay/BottomSheet.svelte
var wE = /* @__PURE__ */ U("<div class=\"relative flex shrink-0 touch-none justify-center py-3 before:absolute before:inset-x-0 before:-top-4 before:-bottom-4 before:content-['']\"><div class=\"h-1 w-10 rounded-full bg-on-surface-variant/40\"></div></div>"), TE = /* @__PURE__ */ U("<div class=\"shrink-0\"><!></div>"), EE = /* @__PURE__ */ U("<div><!> <!></div>"), eD = /* @__PURE__ */ U("<div><!></div>"), tD = /* @__PURE__ */ U("<div><!> <!> <!> <!></div>"), nD = /* @__PURE__ */ U("<!> <!>", 1);
function rD(e, t) {
	O(t, !0);
	let n = Y(t, "open", 15, !1), r = Y(t, "title", 3, ""), i = Y(t, "description", 3, ""), a = Y(t, "showHandle", 3, !0), o = Y(t, "dragDismissAria", 3, "Drag down to close"), s = Y(t, "manageHistory", 3, !0), c = Y(t, "overlayId", 3, "bottom-sheet"), l = /* @__PURE__ */ j(null), u = /* @__PURE__ */ j(null), d = /* @__PURE__ */ j(null), f = /* @__PURE__ */ j(null), p = /* @__PURE__ */ j(0), m = null, h = null, g = Sf(), _ = CE({
		height: () => (M(p, N(V(u)?.getBoundingClientRect().height ?? 0)), V(p)),
		reduced: hT,
		animate: function(e, t, n) {
			let r = V(u), i = V(d);
			if (!r) return n(), () => {};
			let a = `translate3d(0, ${t}px, 0)`, o = `${SE(t, V(p))}`, s = {
				duration: 240,
				easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
				fill: "both"
			}, c = r.animate([{ transform: m ?? `translate3d(0, ${e}px, 0)` }, { transform: a }], s), l = i?.animate([{ opacity: h ?? `${SE(e, V(p))}` }, { opacity: o }], s);
			return m = null, h = null, c.onfinish = () => {
				r.style.transform = a, i && (i.style.opacity = o), c.cancel(), l?.cancel(), n();
			}, () => {
				m = getComputedStyle(r).transform, h = i ? getComputedStyle(i).opacity : null, r.style.transform = m, i && h && (i.style.opacity = h), c.onfinish = null, c.cancel(), l?.cancel();
			};
		},
		onClosed: () => {
			g.end(), n(!1), t.onOpenChange?.(!1);
		},
		onComplete: (e) => t.onOpenChangeComplete?.(e)
	}), v = /* @__PURE__ */ A(() => _.state.present), y = /* @__PURE__ */ A(() => _.state.phase === "dragging"), b = /* @__PURE__ */ A(() => _.state.phase === "entering" || _.state.phase === "dragging" || _.state.phase === "returning" || _.state.phase === "closing"), x = /* @__PURE__ */ A(() => V(b) ? `transform: translate3d(0, ${_.state.offset}px, 0); will-change: transform` : `transform: translate3d(0, ${_.state.offset}px, 0)`), S = /* @__PURE__ */ A(() => V(b) ? `opacity: ${SE(_.state.offset, V(p))}; will-change: opacity` : `opacity: ${SE(_.state.offset, V(p))}`), C = null, w = 0;
	function ee() {
		w = 0;
		let e = C;
		if (C = null, e === null) return;
		let t = _.move(e);
		t !== void 0 && (V(u) && (V(u).style.transform = `translate3d(0, ${t}px, 0)`), V(d) && (V(d).style.opacity = String(SE(t, V(p)))));
	}
	function te() {
		w &&= (cancelAnimationFrame(w), 0), C = null;
	}
	function ne(e) {
		_.state.phase === "open" && g.start(e, V(f)) && (te(), _.start(e.clientY));
	}
	function re(e) {
		g.owns(e) && (C = e.clientY, w ||= requestAnimationFrame(ee));
	}
	function ie(e, t = !1) {
		g.owns(e) && (te(), g.end(), _.release(e.clientY, t), _.state.phase === "open" && (V(u) && (V(u).style.transform = "translate3d(0, 0px, 0)"), V(d) && (V(d).style.opacity = String(SE(0, V(p))))));
	}
	let ae = (e) => {
		e.preventDefault(), ce(!1);
	};
	function oe(e) {
		e.preventDefault(), requestAnimationFrame(() => {
			let e = V(u);
			V(v) && e && !e.contains(e.ownerDocument.activeElement) && (V(l) ?? e).focus();
		});
	}
	let se = cp({
		get overlayId() {
			return c();
		},
		get port() {
			return s() ? t.historyPort : void 0;
		},
		parent: vt(sp),
		setOpen: (e) => {
			n(e);
		}
	});
	yt(sp, se), L(() => se.syncOpenState(V(v))), uu(() => {
		te(), g.end(), _.destroy(), se.dispose();
	});
	function ce(e) {
		e ? (n(!0), t.onOpenChange?.(!0)) : _.setOpen(!1);
	}
	L(() => {
		let e = n();
		H(() => _.setOpen(e));
	}), L(() => {
		V(u) && H(() => _.mount());
	});
	var le = W();
	dl("pointermove", ii, function(...e) {
		(a() ? re : void 0)?.apply(this, e);
	}), dl("pointerup", ii, function(...e) {
		(a() ? (e) => ie(e) : void 0)?.apply(this, e);
	}), dl("pointercancel", ii, function(...e) {
		(a() ? (e) => ie(e, !0) : void 0)?.apply(this, e);
	});
	var ue = F(le), de = () => V(v), fe = ce;
	cd(ue, () => rT, (e, n) => {
		n(e, {
			get open() {
				return de();
			},
			set open(e) {
				fe(e);
			},
			children: (e, n) => {
				var s = W();
				cd(F(s), () => C_, (e, n) => {
					n(e, {
						children: (e, n) => {
							var s = nD(), c = F(s);
							cd(c, () => ny, (e, t) => {
								t(e, {
									class: "bottom-sheet-overlay fixed inset-0 z-[var(--z-overlay)] bg-black/50",
									"aria-hidden": "true",
									get style() {
										return V(S);
									},
									onclick: () => ce(!1),
									get ref() {
										return V(d);
									},
									set ref(e) {
										M(d, N(e));
									}
								});
							});
							var p = I(c, 2);
							{
								let e = (e, n) => {
									let s = () => (n?.()).props;
									var c = tD();
									J(c, () => ({ ...s() }));
									var u = P(c), d = (e) => {
										var t = wE();
										df(t, (e) => M(f, e), () => V(f)), R(() => af(t, "aria-label", o())), fl("pointerdown", t, ne), dl("lostpointercapture", t, (e) => ie(e, !0)), G(e, t);
									};
									q(u, (e) => {
										a() && e(d);
									});
									var p = I(u, 2), m = (e) => {
										var n = EE(), i = P(n), o = (e) => {
											var t = W(), n = F(t);
											{
												let e = /* @__PURE__ */ A(() => ["ui-heading-text text-title-large min-w-0 flex-1 font-medium text-on-surface outline-none", a() ? "truncate" : "text-center"]);
												cd(n, () => o_, (t, n) => {
													n(t, {
														tabindex: -1,
														get class() {
															return V(e);
														},
														get ref() {
															return V(l);
														},
														set ref(e) {
															M(l, N(e));
														},
														children: (e, t) => {
															we();
															var n = Cl();
															R(() => nu(n, r())), G(e, n);
														},
														$$slots: { default: !0 }
													});
												});
											}
											G(e, t);
										};
										q(i, (e) => {
											r() && e(o);
										});
										var s = I(i, 2), c = (e) => {
											var n = TE();
											K(P(n), () => t.actions), D(n), G(e, n);
										};
										q(s, (e) => {
											t.actions && e(c);
										}), D(n), R(() => ud(n, 1, mu(["flex shrink-0 items-center gap-3", a() ? "px-4 pb-3" : "px-6 pt-6 pb-2"]))), G(e, n);
									};
									q(p, (e) => {
										(r() || t.actions) && e(m);
									});
									var h = I(p, 2), g = (e) => {
										var n = EE(), r = P(n), o = (e) => {
											var t = W(), n = F(t);
											{
												let e = /* @__PURE__ */ A(() => ["text-body-medium text-supporting leading-relaxed text-on-surface-variant", !a() && "text-center"]);
												cd(n, () => ay, (t, n) => {
													n(t, {
														get class() {
															return V(e);
														},
														children: (e, t) => {
															we();
															var n = Cl();
															R(() => nu(n, i())), G(e, n);
														},
														$$slots: { default: !0 }
													});
												});
											}
											G(e, t);
										};
										q(r, (e) => {
											i() && e(o);
										});
										var s = I(r, 2), c = (e) => {
											var n = W();
											K(F(n), () => t.children), G(e, n);
										};
										q(s, (e) => {
											t.children && e(c);
										}), D(n), R(() => ud(n, 1, mu([a() ? ["app-scroll-y content-scroll min-h-0 flex-1 overflow-y-auto", !t.footer && "pb-[calc(1rem+env(safe-area-inset-bottom,0px))]"] : ["shrink-0 px-6", t.footer ? "pb-5" : "pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))]"]]))), G(e, n);
									};
									q(h, (e) => {
										(i() || t.children) && e(g);
									});
									var _ = I(h, 2), v = (e) => {
										var n = eD();
										K(P(n), () => t.footer), D(n), R(() => ud(n, 1, mu(["flex shrink-0 items-center gap-2", a() ? "mt-2 justify-end ps-4 pe-[calc(1rem+var(--tabbar-inline-safe,0px))] pb-[calc(env(safe-area-inset-bottom,0px)+0.75rem)]" : "w-full justify-stretch gap-3 border-t border-outline-variant/40 ps-6 pe-[calc(1.5rem+var(--tabbar-inline-safe,0px))] pt-4 pb-[calc(env(safe-area-inset-bottom,0px)+0.75rem)] [&>button]:flex-1"]))), G(e, n);
									};
									q(_, (e) => {
										t.footer && e(v);
									}), D(c), G(e, c);
								}, n = /* @__PURE__ */ A(() => V(y) ? "" : void 0), s = /* @__PURE__ */ A(() => _.state.phase === "returning" ? "" : void 0), c = /* @__PURE__ */ A(() => _.state.phase === "closing" ? "" : void 0);
								cd(p, () => sT, (t, r) => {
									r(t, {
										class: "ui-overlay-surface bottom-sheet-content rounded-t-sheet fixed inset-x-0 z-[var(--z-overlay)] flex min-h-0 flex-col overflow-hidden text-on-surface shadow-overlay outline-none",
										get style() {
											return V(x);
										},
										get "data-dragging"() {
											return V(n);
										},
										get "data-snapping-back"() {
											return V(s);
										},
										get "data-closing"() {
											return V(c);
										},
										restoreScrollDelay: 0,
										onOpenAutoFocus: oe,
										onInteractOutside: ae,
										onEscapeKeydown: ae,
										get ref() {
											return V(u);
										},
										set ref(e) {
											M(u, N(e));
										},
										child: e,
										$$slots: { child: !0 }
									});
								});
							}
							G(e, s);
						},
						$$slots: { default: !0 }
					});
				}), G(e, s);
			},
			$$slots: { default: !0 }
		});
	}), G(e, le), k();
}
_o(["pointerdown"]);
// packages/ui-kit/src/form/PickerWheel.svelte
var iD = /* @__PURE__ */ U("<div role=\"option\" tabindex=\"-1\"> </div>"), aD = /* @__PURE__ */ U("<div class=\"picker-wheel-column relative w-full rounded-xl svelte-1i06u69\"><div role=\"listbox\"></div> <div aria-hidden=\"true\" class=\"pointer-events-none absolute inset-x-2 top-1/2 h-10 -translate-y-1/2 rounded-lg border-y border-outline-variant/40 bg-brand/5\"></div></div>");
function oD(e, t) {
	O(t, !0);
	let n = Y(t, "value", 15, ""), r = Y(t, "disabled", 3, !1), i = null, a = 0, o = 0, s = 0, c = 0, l = /* @__PURE__ */ A(() => t.options.map((e) => e.value).join("\0")), u = /* @__PURE__ */ A(() => r() ? void 0 : t.options.find((e) => e.value === n()));
	function d() {
		return Math.max(0, t.options.findIndex((e) => e.value === n()));
	}
	function f(e) {
		i?.scrollTo({
			top: e * 40,
			behavior: "instant"
		});
	}
	function p() {
		a = Date.now() + 150, c = d(), f(c);
	}
	L(() => {
		V(l), H(p);
	});
	function m(e) {
		let r = t.options[e]?.value;
		r !== void 0 && r !== n() && (n(r), t.onValueChange?.(r));
	}
	function h() {
		s = 0, r() || m(c);
	}
	function g(e) {
		if (r()) return;
		let n = _E(e.scrollTop, Math.max(0, t.options.length - 1), 40);
		c !== n && (c = n, function() {
			let e = Date.now();
			e < a || e - o < 40 || (o = e, ST.medium());
		}()), window.clearTimeout(s), s = window.setTimeout(h, 90);
	}
	function _(e) {
		if (r()) return;
		let n = Math.min(Math.max(e, 0), Math.max(0, t.options.length - 1));
		c = n, m(n), f(n);
	}
	function v(e) {
		return i = e, c = d(), e.scrollTo({ top: c * 40 }), () => {
			i === e && (i = null);
		};
	}
	uu(() => clearTimeout(s));
	var y = {
		scrollToValue: p,
		commitDraft: function() {
			return r() ? n() : (window.clearTimeout(s), i && (c = _E(i.scrollTop, Math.max(0, t.options.length - 1), 40)), h(), t.options[c]?.value ?? "");
		}
	}, b = aD(), x = P(b);
	return nd(x, 23, () => t.options, (e) => e.value, (e, r, i) => {
		var a = iD();
		let o;
		var s = di(a, !0);
		R(() => {
			af(a, "id", `${t.idPrefix ?? ""}-${V(r).value ?? ""}`), af(a, "aria-selected", V(r).value === n()), ud(a, 1, `picker-wheel-row text-body-large flex cursor-pointer items-center justify-center text-center tabular-nums transition-colors ${V(r).value === n() ? "font-semibold text-on-surface" : "text-on-surface-variant/60"}`, "svelte-1i06u69"), o = fd(a, "", o, { height: "40px" }), nu(s, V(r).label);
		}), fl("click", a, () => _(V(i))), G(e, a);
	}), D(x), ld(x, () => v), we(2), D(b), R(() => {
		af(x, "aria-label", t.label), af(x, "aria-activedescendant", V(u) ? `${t.idPrefix}-${V(u).value}` : void 0), af(x, "aria-disabled", r()), af(x, "tabindex", r() ? -1 : 0), ud(x, 1, mu(["picker-wheel overflow-y-auto rounded-xl outline-none", r() && "pointer-events-none opacity-60"]), "svelte-1i06u69");
	}), dl("scroll", x, (e) => g(e.currentTarget)), dl("scrollend", x, () => {
		window.clearTimeout(s), h();
	}), fl("keydown", x, function(e) {
		r() || (e.key === "ArrowDown" || e.key === "ArrowRight" ? (e.preventDefault(), _(c + 1)) : e.key === "ArrowUp" || e.key === "ArrowLeft" ? (e.preventDefault(), _(c - 1)) : e.key === "Home" ? (e.preventDefault(), _(0)) : e.key === "End" && (e.preventDefault(), _(t.options.length - 1)));
	}), G(e, b), k(y);
}
_o(["keydown", "click"]);
// packages/ui-kit/src/form/TimeWheel.svelte
var sD = /* @__PURE__ */ U("<div class=\"flex justify-center gap-3\"><div class=\"flex min-w-0 flex-1 flex-col items-center\"><!></div> <div class=\"flex min-w-0 flex-1 flex-col items-center\"><!></div></div>");
function cD(e, t) {
	O(t, !0);
	let n = Y(t, "value", 31, () => N({
		hour: 0,
		minute: 0
	})), r = Y(t, "disabled", 3, !1), i = /* @__PURE__ */ j(N(String(n().hour))), a = /* @__PURE__ */ j(N(String(n().minute))), o = /* @__PURE__ */ j(null), s = /* @__PURE__ */ j(null), c = /* @__PURE__ */ A(() => Array.from({ length: 24 }, (e, t) => t).filter((e) => !t.minimum || e >= t.minimum.hour).map((e) => ({
		value: String(e),
		label: String(e).padStart(2, "0")
	}))), l = /* @__PURE__ */ A(() => Array.from({ length: 60 }, (e, t) => t).filter((e) => !t.minimum || Number(V(i)) > t.minimum.hour || e >= t.minimum.minute).map((e) => ({
		value: String(e),
		label: String(e).padStart(2, "0")
	})));
	function u(e) {
		return !t.minimum || e.hour * 60 + e.minute >= t.minimum.hour * 60 + t.minimum.minute ? e : { ...t.minimum };
	}
	function d(e) {
		let r = u(e), o = r.hour !== n().hour || r.minute !== n().minute;
		M(i, N(String(r.hour))), M(a, N(String(r.minute))), o && (n(r), t.onValueChange?.(r));
	}
	var f = {
		scrollToValue: function() {
			(function() {
				let e = u(n());
				M(i, N(String(e.hour))), M(a, N(String(e.minute)));
			})(), yc().then(() => {
				V(o)?.scrollToValue(), V(s)?.scrollToValue();
			});
		},
		commitDraft: function() {
			return d({
				hour: Number(V(o)?.commitDraft() ?? V(i)),
				minute: Number(V(s)?.commitDraft() ?? V(a))
			}), n();
		}
	}, p = sD(), m = P(p), h = P(m);
	{
		let e = /* @__PURE__ */ A(() => t.labels.columnAria(t.label, t.labels.hour)), n = /* @__PURE__ */ A(() => `${t.idPrefix}-hour`);
		df(oD(h, {
			get options() {
				return V(c);
			},
			get label() {
				return V(e);
			},
			get idPrefix() {
				return V(n);
			},
			get disabled() {
				return r();
			},
			onValueChange: function(e) {
				d({
					hour: Number(e),
					minute: Number(V(a))
				}), yc().then(() => V(s)?.scrollToValue());
			},
			get value() {
				return V(i);
			},
			set value(e) {
				M(i, N(e));
			}
		}), (e) => M(o, N(e)), () => V(o));
	}
	D(m);
	var g = I(m, 2), _ = P(g);
	{
		let e = /* @__PURE__ */ A(() => t.labels.columnAria(t.label, t.labels.minute)), n = /* @__PURE__ */ A(() => `${t.idPrefix}-minute`);
		df(oD(_, {
			get options() {
				return V(l);
			},
			get label() {
				return V(e);
			},
			get idPrefix() {
				return V(n);
			},
			get disabled() {
				return r();
			},
			onValueChange: function(e) {
				d({
					hour: Number(V(i)),
					minute: Number(e)
				});
			},
			get value() {
				return V(a);
			},
			set value(e) {
				M(a, N(e));
			}
		}), (e) => M(s, N(e)), () => V(s));
	}
	return D(g), D(p), G(e, p), k(f);
}
// packages/ui-kit/src/form/TimePicker.svelte
var lD = /* @__PURE__ */ U("<p class=\"text-body-small text-supporting mt-1 text-on-surface-variant\"> </p>"), uD = /* @__PURE__ */ U("<div class=\"px-1\"><h3 class=\"text-title-medium text-on-surface\"> </h3> <!></div>"), dD = /* @__PURE__ */ U("<button type=\"button\" class=\"ui-field-label cursor-pointer border-0 bg-transparent p-0 text-left\"> </button>"), fD = /* @__PURE__ */ U("<button type=\"button\" class=\"text-label-large h-11 rounded-full px-5 text-on-surface-variant hover:bg-on-surface/5 active:bg-on-surface/10\"> </button> <button type=\"button\" class=\"text-label-large h-11 rounded-full bg-brand px-6 text-on-primary active:opacity-90\"> </button>", 1), pD = /* @__PURE__ */ U("<div class=\"px-4 pt-1 pb-2\"><!></div>"), mD = /* @__PURE__ */ U("<div><!> <div><!> <button type=\"button\" class=\"ui-form-field-input ui-date-field-input\" aria-haspopup=\"dialog\"><span class=\"ui-date-field-value text-body-large truncate text-left text-on-surface tabular-nums\"> </span> <span class=\"ui-date-field-trigger\" aria-hidden=\"true\"><svg class=\"size-5\" viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z\"></path></svg></span></button></div></div> <!>", 1);
function hD(e, t) {
	let n = wl();
	O(t, !0);
	let r = Y(t, "value", 31, () => N({
		hour: 0,
		minute: 0
	})), i = Y(t, "class", 3, ""), a = Y(t, "disabled", 3, !1), o = Y(t, "variant", 3, "field"), s = Y(t, "labels", 3, pE), c = Y(t, "sheetDragDismissAria", 3, "向下拖动关闭"), l = /* @__PURE__ */ A(() => t.id ?? n), u = /* @__PURE__ */ A(() => `${V(l)}-label`), d = /* @__PURE__ */ A(() => t.idPrefix ?? V(l)), f = /* @__PURE__ */ A(() => t.overlayId ?? `time-picker-${n}`), p = /* @__PURE__ */ A(() => t.manageHistory ?? t.historyPort != null), m = /* @__PURE__ */ A(() => o() === "section"), h = /* @__PURE__ */ j(!1), g = /* @__PURE__ */ j(N({
		hour: 0,
		minute: 0
	})), _ = /* @__PURE__ */ j(null), v = /* @__PURE__ */ A(() => mE(r())), y = /* @__PURE__ */ A(() => gE(t.label, V(h) ? V(g) : r(), s()));
	function b() {
		a() || (M(g, N({
			hour: r().hour,
			minute: r().minute
		})), M(h, !0), yc().then(() => V(_)?.scrollToValue()));
	}
	function x() {
		M(h, !1);
	}
	function S() {
		ST.light();
		let e = V(_)?.commitDraft() ?? V(g);
		(e.hour !== r().hour || e.minute !== r().minute) && (r(e), t.onValueChange?.(e)), x();
	}
	var C = mD(), w = F(C), ee = P(w), te = (e) => {
		var n = uD(), r = P(n), i = di(r, !0), a = I(r, 2), o = (e) => {
			var n = lD(), r = di(n, !0);
			R(() => nu(r, t.description)), G(e, n);
		};
		q(a, (e) => {
			t.description && e(o);
		}), D(n), R(() => {
			af(r, "id", V(u)), nu(i, t.label);
		}), G(e, n);
	};
	q(ee, (e) => {
		V(m) && e(te);
	});
	var ne = I(ee, 2), re = P(ne), ie = (e) => {
		var n = dD(), r = di(n, !0);
		R(() => {
			af(n, "id", V(u)), nu(r, t.label);
		}), fl("click", n, b), G(e, n);
	};
	q(re, (e) => {
		V(m) || e(ie);
	});
	var ae = I(re, 2), oe = di(P(ae), !0);
	we(2), D(ae), D(ne), D(w), rD(I(w, 2), {
		get title() {
			return t.label;
		},
		get dragDismissAria() {
			return c();
		},
		get manageHistory() {
			return V(p);
		},
		get overlayId() {
			return V(f);
		},
		get historyPort() {
			return t.historyPort;
		},
		get open() {
			return V(h);
		},
		set open(e) {
			M(h, N(e));
		},
		footer: (e) => {
			var t = fD(), n = F(t), r = di(n, !0), i = I(n, 2), a = di(i, !0);
			R(() => {
				nu(r, s().cancel), nu(a, s().confirm);
			}), fl("click", n, x), fl("click", i, S), G(e, t);
		},
		children: (e, n) => {
			var r = pD();
			df(cD(P(r), {
				get label() {
					return t.label;
				},
				get labels() {
					return s();
				},
				get idPrefix() {
					return V(d);
				},
				get value() {
					return V(g);
				},
				set value(e) {
					M(g, N(e));
				}
			}), (e) => M(_, N(e)), () => V(_)), D(r), G(e, r);
		},
		$$slots: {
			footer: !0,
			default: !0
		}
	}), R(() => {
		ud(w, 1, mu(V(m) ? ["flex flex-col gap-3", i()] : void 0)), ud(ne, 1, mu(V(m) ? "ui-form-field" : ["ui-form-field", i()])), af(ae, "id", V(l)), af(ae, "aria-labelledby", V(u)), af(ae, "aria-label", V(y)), af(ae, "aria-expanded", V(h)), nf(ae, "disabled", a()), nu(oe, V(v));
	}), fl("click", ae, b), G(e, C), k();
}
_o(["click"]);
// packages/ui-kit/src/plugin-screen/PluginScreenFailure.svelte
var gD = /* @__PURE__ */ U("<div class=\"flex flex-col items-center gap-3 p-4 text-center\"><p class=\"text-body-medium text-error\" role=\"alert\"> </p> <button type=\"button\" class=\"ui-btn ui-btn-outlined\"> </button></div>");
function _D(e, t) {
	O(t, !0);
	let n = (e, n) => t.controller?.translatePlugin("host-ui", e) ?? n;
	var r = gD(), i = P(r), a = di(i, !0), o = I(i, 2), s = di(o, !0);
	D(r), R((e, t) => {
		nu(a, e), nu(s, t);
	}, [() => n("pluginScreen.failed", "Plugin screen failed to load"), () => n("pluginScreen.retry", "Reload")]), fl("click", o, function(...e) {
		t.retry?.apply(this, e);
	}), G(e, r), k();
}
_o(["click"]);
// packages/ui-kit/src/actions/scroll-reveal-scrollbar.ts
var vD = 900, yD = 24, bD = /* @__PURE__ */ new Set([
	"flex-1",
	"min-h-0",
	"h-full",
	"w-full",
	"mx-auto",
	"grow",
	"shrink-0"
]);
function xD(e) {
	let t = [], n = [];
	for (let r of e) (bD.has(r) || r.startsWith("max-w-") ? t : n).push(r);
	return {
		hostClasses: t,
		scrollClasses: n
	};
}
function SD(e, t, n, r = yD) {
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
function CD(e) {
	let t = e.parentNode;
	if (!t) return { destroy() {} };
	let n = document.createElement("div");
	n.className = "secondary-scroll-host";
	let { hostClasses: r, scrollClasses: i } = xD(e.classList);
	e.className = i.join(" "), n.classList.add(...r);
	let a = document.createElement("div");
	a.className = "secondary-scroll-thumb", a.setAttribute("aria-hidden", "true"), t.insertBefore(n, e), n.append(e, a);
	let o = !e.classList.contains("h-full");
	o && e.classList.add("h-full", "w-full");
	let s, c = () => {
		let t = SD(e.scrollTop, e.scrollHeight, e.clientHeight);
		a.style.display = t.visible ? "" : "none", t.visible && (a.style.height = `${t.height}px`, a.style.transform = `translateY(${t.offset}px)`);
	}, l = () => {
		n.classList.add("is-scrolling"), c(), clearTimeout(s), s = setTimeout(() => {
			n.classList.remove("is-scrolling"), s = void 0;
		}, vD);
	};
	e.addEventListener("scroll", l, { passive: !0 });
	let u = new ResizeObserver(c);
	return u.observe(e), c(), { destroy() {
		e.removeEventListener("scroll", l), u.disconnect(), clearTimeout(s), n.classList.remove("is-scrolling"), n.isConnected && (t.isConnected && t.insertBefore(e, n), n.remove()), e.classList.add(...r), o && e.classList.remove("h-full", "w-full");
	} };
}
// packages/ui-kit/src/plugin-screen/PluginScreenShell.svelte
var wD = /* @__PURE__ */ U("<header><!></header>"), TD = /* @__PURE__ */ U("<section><!></section>"), ED = /* @__PURE__ */ U("<button type=\"button\"> </button>"), eO = /* @__PURE__ */ U("<div class=\"bottom-bar plugin-bottom-actions\"><div class=\"mx-auto flex h-full w-full max-w-lg items-center gap-3\"></div></div>"), tO = /* @__PURE__ */ U("<div class=\"flex h-full min-h-0 flex-1 flex-col overflow-hidden\"><!> <div><div><!> <!></div></div> <!></div>");
function nO(e, t) {
	O(t, !0);
	let n = Y(t, "headerClass", 3, "relative z-10 shrink-0 border-b border-outline/10 bg-surface/90 px-4 pt-6 pb-4 backdrop-blur-sm"), r = Y(t, "compactHeaderClass", 3, "ui-section-surface ui-section-surface--comfortable"), i = Y(t, "scrollClass", 3, "ui-page-surface secondary-scroll relative z-0 min-h-0 flex-1 overflow-y-auto"), a = Y(t, "contentClass", 3, "mx-auto flex w-full max-w-lg flex-col gap-4 p-4 pb-[max(1rem,env(safe-area-inset-bottom,0px))]"), o = new fh("(orientation: landscape) and (max-height: 500px)");
	L(() => t.actions ? t.edgeActions?.register(t.actions) : void 0);
	var s = tO(), c = P(s), l = (e) => {
		var r = wD();
		K(P(r), () => t.header), D(r), R(() => ud(r, 1, mu(n()))), G(e, r);
	};
	q(c, (e) => {
		t.header && !o.current && e(l);
	});
	var u = I(c, 2), d = P(u), f = P(d), p = (e) => {
		var n = TD();
		K(P(n), () => t.header), D(n), R(() => ud(n, 1, mu(r()))), G(e, n);
	};
	q(f, (e) => {
		t.header && o.current && e(p);
	}), K(I(f, 2), () => t.children), D(d), D(u), ld(u, () => du(CD));
	var m = I(u, 2), h = (e) => {
		var n = eO(), r = P(n);
		nd(r, 21, () => t.actions, (e) => e.id, (e, t) => {
			var n = ED(), r = di(n, !0);
			R(() => {
				ud(n, 1, `ui-btn ${V(t).variant === "outlined" ? "ui-btn-outlined" : "ui-btn-filled"} flex-1`), nf(n, "disabled", V(t).disabled), nu(r, V(t).label);
			}), fl("click", n, () => void V(t).onClick()), G(e, n);
		}), D(r), D(n), G(e, n);
	};
	q(m, (e) => {
		t.actions && t.actions.length > 0 && e(h);
	}), D(s), R(() => {
		ud(u, 1, mu(i())), ud(d, 1, mu(a()));
	}), G(e, s), k();
}
_o(["click"]);
// packages/ui-kit/src/plugin-screen/MountableSvelteHost.svelte
var rO = /* @__PURE__ */ U("<div class=\"flex h-full min-h-0 w-full flex-1 flex-col overflow-hidden\"><!></div>");
function iO(e, t) {
	O(t, !0), yt(sp, H(() => hf(t.propsStore)).overlayParent);
	let n = /* @__PURE__ */ A(() => t.component), r = /* @__PURE__ */ A(() => op(t.propsStore).current);
	var i = rO();
	(function(e, t, n, r) {
		eu = !0, new tu(e, t, n, r);
	})(P(i), {
		onerror: (e) => {
			console.error("[MountableSvelteHost] render failed:", e), t.onFailure?.(e);
		},
		failed: (e, t = g, n = g) => {
			_D(e, {
				get controller() {
					return V(r).controller;
				},
				get retry() {
					return n();
				}
			});
		}
	}, (e) => {
		var t = W();
		cd(F(t), () => V(n), (e, t) => {
			t(e, xf(() => V(r)));
		}), G(e, t);
	}), D(i), G(e, i), k();
}
// packages/ui-kit/src/i18n/plugin-text.ts
function aO(e, t, n, r, i) {
	let a = n["zh-cn"]?.[r] ?? n.en?.[r] ?? String(r);
	if (!e) return Ef(a, i);
	let o = e.translatePlugin(t, r, i);
	return o === r ? Ef(a, i) : o;
}
// packages/plugins/clock/src/clock.ts
var oO = /^\d{4}-\d{2}-\d{2}$/;
function sO(e, t) {
	if (!oO.test(e) || !Number.isInteger(t.hour) || t.hour < 0 || t.hour > 23 || !Number.isInteger(t.minute) || t.minute < 0 || t.minute > 59) return null;
	let n = Number(e.slice(0, 4)), r = Number(e.slice(5, 7)), i = Number(e.slice(8, 10)), a = new Date(n, r - 1, i, t.hour, t.minute, 0, 0);
	return a.getFullYear() !== n || a.getMonth() !== r - 1 || a.getDate() !== i ? null : a;
}
function cO(e) {
	return {
		isoDate: wf(e),
		time: {
			hour: e.getHours(),
			minute: e.getMinutes()
		}
	};
}
// packages/plugins/clock/src/constants.ts
var lO = "tool-clock", uO = "frozen_now", dO = {
	"zh-cn": {
		"plugin.name": "自定义时间",
		"mine.title": "自定义时间",
		"screen.title": "自定义时间",
		"screen.status.subtitle.system": "课表按系统时间运行",
		"screen.status.subtitle.frozen": "课表按自定义时间运行",
		"screen.field.date": "日期",
		"screen.field.time": "时间",
		"screen.field.date.placeholder": "选择日期",
		"screen.field.date.today": "今天",
		"screen.field.date.clear": "清除",
		"screen.field.date.confirm": "确定",
		"screen.field.date.triggerEmpty": "选择{label}",
		"screen.field.date.triggerLabeled": "{label}：{display}",
		"screen.field.time.hour": "时",
		"screen.field.time.minute": "分",
		"screen.field.time.cancel": "取消",
		"screen.field.time.sheetDragDismiss": "向下拖动关闭",
		"screen.field.time.columnAria": "{label}{column}",
		"screen.action.apply": "应用",
		"screen.action.reset": "恢复系统时间",
		"screen.notify.applied": "已冻结当前时间",
		"screen.notify.reset": "已恢复系统时间",
		"screen.notify.invalid": "请选择有效的日期和时间"
	},
	en: {
		"plugin.name": "Custom Date & Time",
		"mine.title": "Custom date & time",
		"screen.title": "Custom Date & Time",
		"screen.status.subtitle.system": "Timetable follows system time",
		"screen.status.subtitle.frozen": "Timetable follows custom time",
		"screen.field.date": "Date",
		"screen.field.time": "Time",
		"screen.field.date.placeholder": "Choose a date",
		"screen.field.date.today": "Today",
		"screen.field.date.clear": "Clear",
		"screen.field.date.confirm": "OK",
		"screen.field.date.triggerEmpty": "Choose {label}",
		"screen.field.date.triggerLabeled": "{label}: {display}",
		"screen.field.time.hour": "Hour",
		"screen.field.time.minute": "Minute",
		"screen.field.time.cancel": "Cancel",
		"screen.field.time.sheetDragDismiss": "Drag down to close",
		"screen.field.time.columnAria": "{label} {column}",
		"screen.action.apply": "Apply",
		"screen.action.reset": "Use system time",
		"screen.notify.applied": "Clock frozen",
		"screen.notify.reset": "Using system time",
		"screen.notify.invalid": "Choose a valid date and time"
	}
}, fO = {
	apply: "apply",
	reset: "reset"
}, pO = /* @__PURE__ */ U("<p class=\"text-headline-small text-on-surface tabular-nums\"> <span class=\"text-on-surface-variant\">·</span> </p> <p class=\"text-body-medium mt-1 text-on-surface-variant\"> </p>", 1), mO = /* @__PURE__ */ U("<section class=\"ui-section-surface ui-section-surface--comfortable\"><div class=\"ui-section-stack\"><!> <!></div></section>"), hO = function(e = {}) {
	return ip({
		id: lO,
		messages: dO,
		nameKey: "plugin.name",
		category: "tool",
		toolGroup: "dev",
		order: 55,
		author: "Chronos",
		homepage: "https://github.com/UE-DND/Chronos",
		capabilities: ["clock"],
		async apply(t, n) {
			var r;
			if (!t.clock) throw Error("Clock capability is required");
			let i = typeof (r = await t.storage.get(uO)) != "number" || !Number.isFinite(r) ? null : r;
			i != null && t.clock.set(new Date(i)), np(t, n, {
				id: lO,
				titleKey: "screen.title",
				component: e.screenComponent,
				mineItem: {
					id: "clock",
					sectionId: lO,
					titleKey: "mine.title",
					href: `/plugins/${lO}`,
					icon: "schedule",
					iconTone: "secondary",
					order: 40
				}
			});
		}
	});
}({ screenComponent: function(e) {
	return {
		[ep]: !0,
		mount(t, n, r) {
			let i = !1, a = mf({ ...n }), o = ru(iO, {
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
					i = !0, su(o).catch((e) => console.error("[MountableSvelteHost] unmount failed:", e));
				}
			};
		}
	};
}(function(e, t) {
	O(t, !0);
	let n = /* @__PURE__ */ A(() => op(t.controller.snapshot)), r = /* @__PURE__ */ A(() => function(e) {
		return e?.toLowerCase() === "en" ? "en" : "zh-CN";
	}(V(n).current.locale));
	function i(e, r) {
		return V(n).current.slotVersion, aO(t.controller, lO, dO, e, r);
	}
	let a = cO(/* @__PURE__ */ new Date()), o = /* @__PURE__ */ j(N(a.isoDate)), s = /* @__PURE__ */ j(N(a.time));
	lu(() => {
		let e = cO(t.context.state.now);
		M(o, N(e.isoDate)), M(s, N(e.time));
	});
	let c = /* @__PURE__ */ A(() => ({
		placeholder: i("screen.field.date.placeholder"),
		today: i("screen.field.date.today"),
		clear: i("screen.field.date.clear"),
		confirm: i("screen.field.date.confirm"),
		triggerEmpty: (e) => i("screen.field.date.triggerEmpty", { label: e }),
		triggerLabeled: (e, t) => i("screen.field.date.triggerLabeled", {
			label: e,
			display: t
		})
	})), l = /* @__PURE__ */ A(() => ({
		placeholder: i("screen.field.time"),
		hour: i("screen.field.time.hour"),
		minute: i("screen.field.time.minute"),
		cancel: i("screen.field.time.cancel"),
		confirm: i("screen.field.date.confirm"),
		triggerEmpty: (e) => i("screen.field.date.triggerEmpty", { label: e }),
		triggerLabeled: (e, t) => i("screen.field.date.triggerLabeled", {
			label: e,
			display: t
		}),
		columnAria: (e, t) => i("screen.field.time.columnAria", {
			label: e,
			column: t
		})
	})), u = /* @__PURE__ */ A(() => V(n).current.clockFrozen), d = /* @__PURE__ */ A(() => V(n).current.now), f = /* @__PURE__ */ A(() => function(e) {
		let [, t, n] = e.split("-");
		return `${t.padStart(2, "0")}/${n.padStart(2, "0")}`;
	}(cO(V(d)).isoDate)), p = /* @__PURE__ */ A(() => V(d).toLocaleTimeString(V(r), {
		hour: "2-digit",
		minute: "2-digit"
	})), m = /* @__PURE__ */ A(() => V(u) ? i("screen.status.subtitle.frozen") : i("screen.status.subtitle.system")), h = /* @__PURE__ */ A(() => sO(V(o), V(s))), g = /* @__PURE__ */ A(() => V(h) != null && V(h).getTime() !== V(d).getTime()), _ = /* @__PURE__ */ A(() => [{
		id: "reset",
		label: i("screen.action.reset"),
		icon: "refresh",
		variant: "outlined",
		disabled: !V(u),
		onClick: y
	}, {
		id: "apply",
		label: i("screen.action.apply"),
		icon: "check",
		disabled: !V(g),
		onClick: v
	}]);
	async function v() {
		let e = sO(V(o), V(s));
		e ? (await t.context.storage.set(uO, e.getTime()), t.context.clock?.set(e), tp(t.context, fO.apply), t.context.actions.notify(i("screen.notify.applied"), "info")) : t.context.actions.notify(i("screen.notify.invalid"), "warn");
	}
	async function y() {
		await t.context.storage.delete(uO), t.context.clock?.set(null);
		let e = cO(t.context.state.now);
		M(o, N(e.isoDate)), M(s, N(e.time)), tp(t.context, fO.reset), t.context.actions.notify(i("screen.notify.reset"), "info");
	}
	nO(e, {
		get edgeActions() {
			return t.edgeActions;
		},
		get actions() {
			return V(_);
		},
		header: (e) => {
			var t = pO(), n = F(t), r = P(n), i = I(r, 2);
			D(n);
			var a = di(I(n, 2), !0);
			R(() => {
				nu(r, `${V(f) ?? ""} `), nu(i, ` ${V(p) ?? ""}`), nu(a, V(m));
			}), G(e, t);
		},
		children: (e, n) => {
			var a = mO(), u = P(a), d = P(u);
			{
				let e = /* @__PURE__ */ A(() => i("screen.field.date"));
				fE(d, {
					get historyPort() {
						return t.controller.overlayHistoryPort;
					},
					get label() {
						return V(e);
					},
					required: !0,
					variant: "section",
					get labels() {
						return V(c);
					},
					get locale() {
						return V(r);
					},
					get value() {
						return V(o);
					},
					set value(e) {
						M(o, N(e));
					}
				});
			}
			var f = I(d, 2);
			{
				let e = /* @__PURE__ */ A(() => i("screen.field.time")), n = /* @__PURE__ */ A(() => i("screen.field.time.sheetDragDismiss"));
				hD(f, {
					get label() {
						return V(e);
					},
					variant: "section",
					get labels() {
						return V(l);
					},
					get sheetDragDismissAria() {
						return V(n);
					},
					idPrefix: "clock-time",
					get historyPort() {
						return t.controller.overlayHistoryPort;
					},
					get value() {
						return V(s);
					},
					set value(e) {
						M(s, N(e));
					}
				});
			}
			D(u), D(a), G(e, a);
		},
		$$slots: {
			header: !0,
			default: !0
		}
	}), k();
}) });
export { hO as default };
