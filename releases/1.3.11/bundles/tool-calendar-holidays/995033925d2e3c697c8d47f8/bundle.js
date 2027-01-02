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
var _ = 1 << 24, v = 2048, y = 4096, b = 8192, x = 16384, ee = 32768, S = 1 << 25, C = 65536, te = 1 << 19, w = 1 << 28, ne = 1 << 20, re = 1 << 21, ie = 1 << 22, ae = 1 << 23, oe = 1 << 26, se = Symbol("$state"), ce = Symbol("component"), le = Symbol("legacy props"), ue = Symbol("attributes"), de = Symbol("class"), fe = Symbol("style"), pe = Symbol("text");
globalThis.document?.contentType;
function me(e) {
	console.warn("https://svelte.dev/e/hydration_mismatch");
}
function he(e) {
	console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/hydration.js
var T = !1;
function ge(e) {
	T = e;
}
var _e = !1;
function et(e) {
	_e = e;
}
var E;
function D(t) {
	if (t === null) throw me(), e;
	return E = t;
}
function tt() {
	return D(/* @__PURE__ */ ha(E));
}
function O(t) {
	if (T) {
		if (/* @__PURE__ */ ha(E) !== null) throw me(), e;
		E = t;
	}
}
function nt(e = 1) {
	if (T) {
		for (var t = e, n = E; t--;) n = /* @__PURE__ */ ha(n);
		E = n;
	}
}
function rt(e = !0) {
	for (var t = 0, n = E;;) {
		if (ao(n) === 8) {
			var r = fo(n) ?? "";
			if (r === "]") {
				if (t === 0) return n;
				--t;
			} else (r === "[" || r === "[!" || r.startsWith("[?") || r[0] === "[" && !isNaN(Number(r.slice(1)))) && (t += 1);
		}
		var i = /* @__PURE__ */ ha(n);
		e && uo(n), n = i;
	}
}
function it(t) {
	if (!t || ao(t) !== 8) throw me(), e;
	return fo(t) ?? "";
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/reactivity/equality.js
function at(e) {
	return e === this.v;
}
function ot(e, t) {
	return e == e ? e !== t || typeof e == "object" && !!e || typeof e == "function" : t == t;
}
function st(e) {
	return !ot(e, this.v);
}
function ct(e) {
	throw Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function lt(e) {
	throw Error("https://svelte.dev/e/invalid_bundler_config");
}
function ut(e) {
	throw Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/task.js
var dt = [];
function ft() {
	var e = dt;
	dt = [], function(e) {
		for (var t = 0; t < e.length; t++) e[t]();
	}(e);
}
function pt(e) {
	if (dt.length === 0 && !sr) {
		var t = dt;
		queueMicrotask(() => {
			t === dt && ft();
		});
	}
	dt.push(e);
}
function mt() {
	for (; dt.length > 0;) ft();
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/reactivity/status.js
var ht = ~(v | y);
function k(e, t) {
	e.f = e.f & ht | t;
}
function gt(e) {
	e.f & 512 || e.edges === null ? k(e, 0) : k(e, y);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/shared/context.js
function _t(e) {
	let t = e.p;
	for (; t !== null && t.c === null;) t = t.p;
	return t?.c ?? null;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/context.js
var A = null;
function en(e) {
	A = e;
}
function tn(e, t = !1, n) {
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
function nn(e) {
	var t = A, n = t.e;
	if (n !== null) {
		t.e = null;
		for (var r of n) ns(r);
	}
	return e !== void 0 && (t.x = e), t.i = !0, A = t.p, rn(e);
}
function rn(e = {}) {
	return o(e, ce, { value: !0 }), e;
}
function an() {
	return !0;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/custom-renderer/state.js
var on = null;
function sn(e) {
	for (; e.merged !== null;) e = e.merged;
	return e;
}
/*#__NO_SIDE_EFFECTS__*/
function cn(e) {
	var n = 2 | v;
	return G !== null && (G.f |= te), {
		ctx: A,
		deps: null,
		dv: null,
		edges: null,
		effects: null,
		equals: at,
		f: n,
		fn: e,
		reactions: null,
		mv: 0,
		rv: 0,
		v: t,
		wv: 0,
		parent: G,
		ac: null
	};
}
/*#__NO_SIDE_EFFECTS__*/
function ln(e) {
	let t = /* @__PURE__ */ cn(e);
	return fc(t), t;
}
/*#__NO_SIDE_EFFECTS__*/
function un(e) {
	let t = /* @__PURE__ */ cn(e);
	return t.equals = st, t;
}
function dn(e) {
	var t = e.effects;
	if (t !== null) {
		e.effects = null;
		for (var n = 0; n < t.length; n += 1) B(t[n]);
	}
}
function fn(e) {
	var n = G, r = e.parent;
	if (!V && r !== null && e.v !== t && r.f & 24576) return console.warn("https://svelte.dev/e/derived_inert"), gt(e), e.v;
	dc(r);
	try {
		return dn(e), nu(e);
	} finally {
		dc(n);
	}
}
function pn(e) {
	if (_l(e)) {
		var t = P?.records, n = t?.get(e), r = n === void 0 ? null : hl(e);
		if (n !== void 0 && fl(n.deps, n.dv, r)) {
			if (gl(r)) return;
			t.delete(e), cu(e, n);
		} else fn(e);
	}
}
function mn(e) {
	return e;
}
function hn(e) {
	if (e.effects !== null) for (let t of e.effects) t.teardown && t.fn !== null && mu(t);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/reactivity/batch.js
var gn = null, _n = null, j = null, er = null, M = null;
function tr(e) {
	M = e;
}
function nr(e) {
	var t = M = {
		reverted_values: new Map(M?.reverted_values),
		derived_cache: null,
		parent: M
	};
	for (let [n, r] of e ?? []) t.reverted_values.set(n, r);
	return t;
}
function rr(e, t) {
	for (var n = M; n !== null; n = n.parent) {
		var r = n.reverted_values;
		if (t !== void 0) {
			var i = r.get(e);
			if (i === void 0 || i.v === ir(e)) continue;
			r.set(t, {
				v: t.v,
				wv: ul(),
				e: !1,
				assigned: !1
			});
		}
		r.delete(e), n.derived_cache?.clear();
	}
}
var N = null;
function ir(e) {
	return (N?.get(e) ?? e).v;
}
var ar = null, P = null, or = null, sr = !1, cr = null, lr = null, ur = 0, dr = 0;
function fr() {
	return ++dr;
}
var pr = 1, mr = null, hr = 0, gr = [], _r = [], ei = class e {
	id = pr++;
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
		_n === null ? gn = _n = this : (_n.next = this, this.prev = _n), _n = this;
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
		if (j = er = this, this.#n !== null && this.#r.length > 0) {
			for (let e of this.#r) {
				var t = this.#n.get(e) ?? 0;
				t <= 1 ? this.#n.delete(e) : this.#n.set(e, t - 1);
			}
			this.#r.length = 0;
		}
		if (M?.derived_cache?.clear(), this.started = !0, mr = this.id, this.#a !== null) {
			for (let [e, t] of this.#a) this.#x(e, t);
			this.#a.clear();
		}
		this.activate();
		var n = cr = [], r = [], i = lr = [];
		for (hr + 1; this.#o.length > 0;) {
			ur++ > 1e3 && (this.#C(), ni());
			var a = ++hr, o = this.#d(a);
			gr.push(o), _r.push(a);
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
				for (let e of o) hi(e, 0);
				throw t || this.discard(), e;
			} finally {
				gr.pop(), _r.pop();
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
		if (lr = cr = null, this.merge_requests !== null && this.merge_requests.size > 0) {
			let e = Array.from(this.merge_requests, sn).filter((e) => e !== this && e.linked && !e.is_fork).sort((e, t) => e.id - t.id);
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
		var p = ri, m = ii;
		try {
			ri = !0, ci(n, ci(r));
		} finally {
			ri = p, ii = m;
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
				o ? a & 64 && (i.wv = r - 1) : a & 4 ? t.push(i) : a & 1048576 ? n.push(i) : _l(i) && mu(i);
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
			r !== 0 && (this.#v(n, n.dv === null ? y : r), k(n, 0));
		}
	}
	capture(e, n, r, i = !1, a = null) {
		var o = this.previous.get(e), s = li(this, e);
		o === void 0 && ((o = s?.previous.get(e)) !== void 0 || e.v === t && e.f & 4194306 || (o = {
			v: e.v,
			wv: e.wv,
			e: (e.f & ae) !== 0,
			assigned: (e.f & oe) !== 0
		}), o !== void 0 && this.previous.set(e, o)), V ? rr(e) : o !== void 0 && (M?.reverted_values.set(e, o), M?.derived_cache?.clear());
		var c = {
			v: n,
			wv: r ? e.wv : ul(),
			e: i,
			assigned: !!(e.f & 2),
			async: (e.f & ie) !== 0
		};
		this.current.set(e, c), ri && (ii ??= /* @__PURE__ */ new Set()).add(e), N?.set(e, c), r && cl(), ar?.delete(e), !this.is_fork && s !== null && s.previous.set(e, c), !this.is_fork && !r && s === null && ui(e, c), r || (dr++, this.mark(e, v, a));
	}
	deactivate() {
		j = er = P = null;
	}
	flush() {
		var e = nr(this.previous);
		try {
			this.#f();
		} finally {
			ur = 0, lr = cr = or = null, M = e.parent, this.deactivate();
		}
	}
	discard() {
		this.#b(this.#t), this.#C(), this.#i?.resolve();
	}
	commit_writes() {}
	increment(e) {}
	decrement(e) {}
	oncommit(e) {
		(this.#e ??= /* @__PURE__ */ new Map()).set(e, oi?.size ? oi : null);
	}
	ondiscard(e) {
		(this.#t ??= /* @__PURE__ */ new Map()).set(e, oi?.size ? oi : null);
	}
	#b(e) {
		e !== null && e.size !== 0 && (td(() => {
			for (let [n, r] of e) if (r === null) n(this);
			else {
				var t = nr();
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
			er === null && !sr && pt(() => {
				t.started || t.flush();
			});
		}
		return j;
	}
	activate() {
		j = this, P = this, mr !== this.id && (mr = null);
	}
	with_view(e) {
		return P === this ? e() : mi(() => (this.activate(), e()));
	}
	get_record(e) {
		return this.records?.get(e);
	}
	mark(e, t, n = null) {
		var r = e.reactions;
		if (r !== null) for (var i = an(), a = r.length, o = 0; o < a; o++) {
			var s = r[o], c = s.f;
			if (i || s !== G) {
				var l = (c & v) === 0;
				if (rs && c & 131072) {
					if (!this.is_fork) {
						l && k(s, t);
						var u = s;
						di.size === 0 && pt(fi), di.set(u, this);
					}
				} else if (c & 2) {
					l && k(s, t);
					var d = s;
					ar?.delete(d), d.mv !== dr && (d.mv = dr, this.mark(d, y, n));
				} else if (l) {
					var f = s;
					c & 16 && ai !== null && (k(f, t), ai.add(f)), n === null ? this.schedule(f, t) : (k(f, t), n.push(f));
				}
			}
		}
	}
	schedule(e, t) {
		or = e, er === this || !this.started && !this.is_fork && e === H || !this.started && !this.is_fork && this.prev === null && this.next === null && P === null ? this.#x(e, t) : (e.f & 2097152 || (t = y), this.#v(e, t));
	}
	#x(e, t) {
		e.f & 2048 || k(e, t), this.#o.push(e);
	}
	#S(e = !1) {
		var t = this.records;
		if (t !== null) {
			this.records = null;
			for (let [n, r] of t) n.f & 16386 || (e && cu(n, r), uu(n));
		}
	}
	#C() {
		if (this.linked) {
			var e = this.prev, t = this.next;
			e === null ? gn = t : e.next = t, t === null ? _n = e : t.prev = e, this.linked = !1, this.#S();
		}
	}
};
function ti(e) {
	var t = sr, n = P === j ? null : P;
	sr = !0;
	try {
		var r;
		for (e && (ti(), r = e());;) {
			if (mt(), j === null) return r;
			j.flush();
		}
	} finally {
		sr = t, P = n;
	}
}
function ni() {
	try {
		ct();
	} catch (e) {
		ho(e, or);
	}
}
var ri = !1, ii = null, ai = null, oi = null;
function si(e) {
	if ((e.f & 32772) != 4) return !1;
	for (var t = e.b; t !== null; t = t.parent) if (t.is_pending) return t.defer_effect(e), !0;
	return !1;
}
function ci(e, t = null) {
	var n = e.length;
	if (n === 0) return t;
	for (var r = 0; r < n;) {
		var i = e[r++];
		if (!(i.f & 24576) && !j?.is_skipped(i) && !si(i) && _l(i)) {
			ai = /* @__PURE__ */ new Set();
			var a = hc;
			if (mu(i), i.edges === null && i.first === null && i.nodes === null && i.teardown === null && i.ac === null && ps(i), ai?.size > 0) {
				var o = M;
				t !== null && nr(t);
				var s = oi;
				oi = new Map(t);
				try {
					for (let e of ai) {
						if (e.f & 24576 || j?.is_skipped(e)) continue;
						let t = [e], n = e.parent;
						for (; n !== null;) ai.has(n) && (ai.delete(n), t.push(n)), n = n.parent;
						for (let e = t.length - 1; e >= 0; e--) {
							let n = t[e];
							n.f & 24576 || j?.is_skipped(n) || mu(n);
						}
					}
				} finally {
					oi = s, ai?.clear(), M = o;
				}
			}
			if (hc !== a && j !== null && ii !== null) for (let e of ii) {
				var c = j.current.get(e);
				c !== void 0 && c.wv > a && (t ??= /* @__PURE__ */ new Map()).set(e, c);
			}
		}
		ii?.clear();
	}
	return ai = null, t;
}
function li(e, t) {
	for (var n = e.next; n !== null && (n.is_fork || !n.current.has(t));) n = n.next;
	return n;
}
function ui(e, t) {
	cl(), e.v = t.v, e.wv = t.wv, e.f = t.e ? e.f | ae : e.f & ~ae, e.f & 2 && (e.f |= oe, gt(e));
}
var di = /* @__PURE__ */ new Map();
function fi() {
	(function(e) {
		return ti(e);
	})(() => {
		let e = di;
		di = /* @__PURE__ */ new Map();
		for (let [t, n] of e) {
			let e = pi.get(t);
			t.f & 16384 || !(t.f & 10240) && (t.f & 4096 || k(t, y), _l(t) === !1) || aa(e);
		}
	});
}
var pi = /* @__PURE__ */ new WeakMap();
function mi(e) {
	var t = P;
	P = null;
	try {
		return e();
	} finally {
		P = t;
	}
}
function hi(e, t) {
	if (!(t !== 0 && e.f & 32 && e.wv < t)) {
		k(e, 0);
		for (var n = e.first; n !== null;) hi(n, t), n = n.next;
	}
}
function gi(e, t) {
	return {
		f: 0,
		v: e,
		reactions: null,
		equals: at,
		rv: 0,
		wv: 0
	};
}
/*#__NO_SIDE_EFFECTS__*/
function _i(e, t) {
	let n = gi(e, t);
	return fc(n), n;
}
/*#__NO_SIDE_EFFECTS__*/
function ea(e, t = !1, n = !0) {
	let r = gi(e);
	return t || (r.equals = st), r;
}
function ta(e) {
	if (H !== null) {
		var t = H.f;
		(t & 131072 || !U && t & 4194322) && an() && (K === null || !K.has(e)) && function(e) {
			throw Error("https://svelte.dev/e/state_unsafe_mutation");
		}();
	}
}
function na(e, t) {
	return ta(e), ra(e, t);
}
function ra(e, t) {
	return ia(e, t, lr);
}
function ia(e, t, n = null) {
	var r = e.equals(t) && !(e.f & 8388608), i = N?.get(e);
	if (!r || i !== void 0 && (i.e || !e.equals.call(i, t))) {
		var a = ei.ensure();
		(e.f & 67110914) == 2050 && fn(e), a.capture(e, t, r, !1, n), an() && G !== null && !(G.f & 6240) && function(e) {
			uc !== null && (mc ??= []).push(e);
		}(e);
	} else V && rr(e);
	return t;
}
function aa(e) {
	ta(e), oa(e);
}
function oa(e) {
	ra(e, e.v + 1);
}
function sa(e) {
	return ((V && e.wv <= sc ? M?.reverted_values.get(e) : void 0) ?? N?.get(e) ?? e).v;
}
function ca(e) {
	if (typeof e != "object" || !e || se in e || ce in e) return e;
	let r = d(e);
	if (r !== l && r !== u) return e;
	var i = /* @__PURE__ */ new Map(), a = n(e), o = /* @__PURE__ */ _i(0), c = null, m = nl, h = (e) => {
		if (nl === m) return e();
		var t = H, n = nl;
		W(null), rl(m);
		var r = e();
		return W(t), rl(n), r;
	}, g = e;
	a && i.set("length", /* @__PURE__ */ _i(e.length, c));
	var _ = (e, n) => h(() => {
		var e = n?.writable ? n.value : t, r = /* @__PURE__ */ _i(e, c);
		try {
			r.v = ca(e);
		} catch {}
		return r;
	});
	return new Proxy(g, {
		defineProperty(e, t, n) {
			"value" in n && n.configurable !== !1 && n.enumerable !== !1 && n.writable !== !1 || function(e) {
				throw Error("https://svelte.dev/e/state_descriptors_fixed");
			}(), ta(o);
			var r = i.get(t);
			return r === void 0 ? h(() => {
				var e = /* @__PURE__ */ _i(n.value, c);
				return i.set(t, e), e;
			}) : ra(r, ca(n.value)), !0;
		},
		deleteProperty(e, n) {
			ta(o);
			var r = i.get(n);
			if (r === void 0) {
				var a = s(e, n);
				if (a === void 0) return !0;
				r = _(n, a), i.set(n, r);
			} else if (ir(r) === t) return V && rr(r, o), !0;
			return ra(r, t), oa(o), !0;
		},
		get(n, a, o) {
			if (a === se) return e;
			var l = i.get(a);
			if (l === void 0) {
				var u = a in n, d = u ? s(n, a) : void 0;
				(!u || d?.writable || !d && H !== null) && (l = h(() => /* @__PURE__ */ _i(d ? ca(n[a]) : t, c)), i.set(a, l));
			}
			if (l !== void 0) {
				var f = Y(l);
				return f === t ? Reflect.get(r, a, o) : f;
			}
			return Reflect.get(n, a, o);
		},
		getOwnPropertyDescriptor(e, n) {
			this.has?.(e, n);
			var r = Reflect.getOwnPropertyDescriptor(e, n), a = i.get(n);
			if (a === void 0 && r === void 0 && H !== null && (a = _(n, r), i.set(n, a)), a !== void 0) {
				var o = Y(a);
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
			if (n === se) return !0;
			var a = i.get(n), o = a === void 0 && Reflect.has(e, n);
			return a !== void 0 || (G !== null || H !== null) && (!o || s(e, n)?.writable) ? (a === void 0 && (a = h(() => /* @__PURE__ */ _i(o ? ca(e[n]) : t, c)), i.set(n, a)), Y(a) !== t || n in r) : o;
		},
		set(e, n, c, u) {
			ta(o);
			var d = i.get(n), p = s(e, n), m = d === void 0 ? p !== void 0 : ir(d) !== t;
			if (!m && p === void 0 && n in e && (!(s(r, n) ?? s(l, n))?.writable || !f(e))) return !0;
			if (a && n === "length") for (var g = c; g < ir(d); g += 1) {
				var v = i.get(g + "");
				v === void 0 && g in e && (v = _(g + "", s(e, g)), i.set(g + "", v)), v !== void 0 && ra(v, t);
			}
			if (d === void 0) (!m || p?.writable) && (d = _(n, p), ra(d, ca(c)), i.set(n, d));
			else {
				var y = h(() => ca(c));
				ra(d, y);
			}
			if (p?.set && p.set.call(u, c), !m) {
				if (a && typeof n == "string" && function(e) {
					var t = e >>> 0;
					return t !== 0xffffffff && String(t) === e;
				}(n)) {
					var b = i.get("length"), x = Number(n);
					x >= ir(b) && ra(b, x + 1);
				}
				oa(o);
			}
			return !0;
		},
		ownKeys(e) {
			Y(o);
			var n = Reflect.ownKeys(e).filter((e) => {
				var n = i.get(e);
				return n === void 0 || sa(n) !== t;
			});
			for (var [r, a] of i) sa(a) !== t && !p.call(e, r) && n.push(r);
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
var la, ua = lt, da = lt;
function fa() {
	return document.createTextNode("");
}
function pa() {
	return document.createTextNode("");
}
/*@__NO_SIDE_EFFECTS__*/
function ma(e) {
	return ua.call(e);
}
/*@__NO_SIDE_EFFECTS__*/
function ha(e) {
	return da.call(e);
}
function F(e, t) {
	if (!T) return /* @__PURE__ */ ma(e);
	var n = /* @__PURE__ */ ma(E);
	if (n === null) n = co(E, fa());
	else if (t && ao(n) !== 3) {
		var r = fa();
		return lo(n, r), D(r), r;
	}
	return t && io(n), D(n), n;
}
function ga(e, t = !1) {
	if (!T) {
		var n = /* @__PURE__ */ ma(e);
		return n instanceof Comment && fo(n) === "" ? /* @__PURE__ */ ha(n) : n;
	}
	if (t) {
		if (ao(E) !== 3) {
			var r = fa();
			return E && lo(E, r), D(r), r;
		}
		io(E);
	}
	return E;
}
function I(e, t = !1) {
	if (!T) return /* @__PURE__ */ ma(e);
	var n = F(e, t);
	return O(e), n;
}
function L(e, t = 1, n = !1) {
	let r = T ? E : e;
	for (var i; t--;) i = r, r = /* @__PURE__ */ ha(r);
	if (!T) return r;
	if (n) {
		if (ao(r) !== 3) {
			var a = fa();
			return r === null ? i && function(e, t) {
				e.after(t);
			}(i, a) : lo(r, a), D(a), a;
		}
		io(r);
	}
	return D(r), r;
}
function _a() {
	return oi !== null && (G.f & ee) !== 0;
}
function eo(e, t, n) {
	return t == null || t === "http://www.w3.org/1999/xhtml" ? n ? document.createElement(e, { is: n }) : document.createElement(e) : n ? document.createElementNS(t, e, { is: n }) : document.createElementNS(t, e);
}
function to() {
	return document.createDocumentFragment();
}
function no(e = "") {
	return document.createComment(e);
}
function ro(e, t, n = "") {
	if (t.startsWith("xlink:")) e.setAttributeNS("http://www.w3.org/1999/xlink", t, n);
	else return e.setAttribute(t, n);
}
function io(e) {
	if (e.nodeValue.length < 65536) return;
	let t = e.nextSibling;
	for (; t !== null && ao(t) === 3;) t.remove(), e.nodeValue += t.nodeValue, t = e.nextSibling;
}
function ao(e) {
	if (e != null) return e.nodeType;
}
function oo(e) {
	return e.lastChild;
}
function so(e) {
	return e.parentNode;
}
function co(e, t) {
	return e.appendChild(t);
}
function lo(e, t) {
	e.before(t);
}
function uo(e) {
	e.remove();
}
function fo(e) {
	return e.nodeValue;
}
function po(e, t, n) {
	e.classList.toggle(t, n);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/error-handling.js
function mo(e) {
	var t = G;
	if (t === null) return e;
	if (!(t.f & 32768) && !(t.f & 4)) throw e;
	ho(e, t);
}
function ho(t, n) {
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
function go(e) {
	G === null && (H === null && function(e) {
		throw Error("https://svelte.dev/e/effect_orphan");
	}({ rune: e }), function(e) {
		throw Error("https://svelte.dev/e/effect_in_unowned_derived");
	}()), V && function(e) {
		throw Error("https://svelte.dev/e/effect_in_teardown");
	}({ rune: e });
}
function _o(e, t) {
	var n = G;
	n !== null && n.f & 8192 && (e |= b);
	var r = {
		ctx: A,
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
		r: on
	}, i = r;
	if (e & 4) cr === null ? ei.ensure().schedule(r, v) : cr.push(r);
	else if (t !== null) {
		try {
			mu(r);
		} catch (e) {
			throw B(r), e;
		}
		i.edges === null && i.teardown === null && i.nodes === null && i.first === i.last && !(i.f & 524288) && (i = i.first, e & 16 && e & 65536 && i !== null && (i.f |= C));
	}
	if (i !== null && (i.parent = n, n !== null && function(e, t) {
		var n = t.last;
		n === null ? t.last = t.first = e : (n.next = e, e.prev = n, t.last = e);
	}(i, n), H !== null && H.f & 2 && !(e & 64))) {
		var a = H;
		(a.effects ??= []).push(i);
	}
	return r;
}
function es() {
	return H !== null && !U;
}
function ts(e) {
	go("$effect");
	var t = G.f;
	if (!H && t & 32 && A !== null && !A.i) {
		var n = A;
		(n.e ??= []).push(e);
	} else return ns(e);
}
function ns(e) {
	return _o(4, e);
}
var rs = !1;
function is(e) {
	ei.ensure();
	let t = _o(64 | te, e);
	return (e = {}) => new Promise((n) => {
		e.outro ? ms(t, () => {
			B(t), n(void 0);
		}) : (B(t), n(void 0));
	});
}
function as(e, t = 0) {
	return _o(t, e);
}
function R(e, t = [], n = [], r = []) {
	(function(e, t, n, r) {
		r(t.map(an() ? cn : un));
	})(r, t, n, (t) => {
		_o(0, () => {
			e(...t.map(Y));
		});
	});
}
function os(e, t = 0) {
	return _o(16 | t, e);
}
function ss(e, t = 0) {
	return _o(_ | t, e);
}
function z(e) {
	return _o(32 | te, e);
}
function cs(e) {
	var t = e.teardown;
	if (t !== null) {
		e.teardown = null;
		let n = V, r = sc, i = M, a = H;
		cc(!0), W(null);
		try {
			t.call(null);
		} catch (t) {
			ho(t, e.parent);
		} finally {
			cc(n, r), tr(i), W(a);
		}
	}
}
function ls(e, t = !1, n = null) {
	var r = n === null ? e.first : n.next;
	for (n === null && (e.first = e.last = null); r !== null;) {
		var i = r.next;
		r.f & 64 ? (n !== null && ps(r), ds(r)) : B(r, t), r = i;
	}
}
function us(e) {
	for (var t = e.first; t !== null;) {
		var n = t.next;
		t.f & 64 ? (ps(t), ds(t)) : t.f & 32 || B(t), t = n;
	}
}
function ds(e) {
	e.parent = e.prev = e.next = null, function(e) {
		for (let t = _r.length - 1; t >= 0; t--) e.wv >= _r[t] && gr[t].push(e);
	}(e);
}
function B(e, t = !0) {
	var n = !1;
	try {
		t && e.nodes !== null && e.nodes.end !== null && (fs(e.nodes.start, e.nodes.end), n = !0), e.f |= S, ls(e, t && !n), pu(e);
		var r = e.nodes && e.nodes.t;
		if (r !== null) for (let e of r) e.stop();
		cs(e);
	} finally {}
	e.f ^= S, e.f |= x;
	var i = e.parent;
	i !== null && i.first !== null && ps(e), e.next = e.prev = e.teardown = e.ctx = e.deps = e.dv = e.edges = e.fn = e.nodes = e.ac = e.b = e.r = null;
}
function fs(e, t) {
	for (; e !== null;) {
		var n = e === t ? null : /* @__PURE__ */ ha(e);
		uo(e), e = n;
	}
}
function ps(e) {
	var t = e.parent, n = e.prev, r = e.next;
	n !== null && (n.next = r), r !== null && (r.prev = n), t !== null && (t.first === e && (t.first = r), t.last === e && (t.last = n)), e.prev = e.next = null;
}
function ms(e, t, n = !0) {
	var r = [];
	e.f |= 256, hs(e, r, !0);
	var i = () => {
		n && B(e), t && t();
	}, a = r.length;
	if (a > 0) {
		var o = M, s = () => {
			if (!--a) {
				var e = M;
				try {
					o && (o.derived_cache?.clear(), tr(o)), i();
				} finally {
					o && tr(e);
				}
			}
		};
		for (var c of r) c.out(s);
	} else i();
}
function hs(e, t, n) {
	if (!(e.f & 8192)) {
		e.f ^= b;
		var r = e.nodes && e.nodes.t;
		if (r !== null) for (let e of r) (e.is_global || n) && t.push(e);
		for (var i = e.first; i !== null;) {
			var a = i.next;
			if (!(i.f & 268435520)) {
				var o = !!(i.f & 65536) || !!(i.f & 32) && !!(e.f & 16);
				hs(i, t, o ? n : !1);
			}
			i = a;
		}
	}
}
function gs(e) {
	if (e.f & 8448) {
		var t = (e.f & w) === 0;
		t && (e.f &= -257), _s(e, !0, t);
	}
}
function _s(e, t, n) {
	e.f &= ~b, e.f & 6144 && ei.ensure().schedule(e, y);
	for (var r = e.first; r !== null;) {
		var i = r.next, a = !!(r.f & 65536) || !!(r.f & 32);
		r.f & 268435776 || _s(r, a ? t : !1, n), r = i;
	}
	var o = e.nodes && e.nodes.t;
	if (n && o !== null) for (let e of o) (e.is_global || t) && e.in();
}
function ec(e, t) {
	if (e.nodes) try {
		for (var n = e.nodes.start, r = e.nodes.end; n !== null;) {
			var i = n === r ? null : /* @__PURE__ */ ha(n);
			co(t, n), n = i;
		}
	} finally {}
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/legacy.js
var tc = null, nc = /* @__PURE__ */ new Set(), rc = /* @__PURE__ */ new Set(), ic = null;
function ac(e) {
	for (var t = 0; t < e.length; t++) nc.add(e[t]);
	for (var n of rc) n(e);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/elements/bindings/shared.js
function oc(e) {
	var t = H, n = G;
	W(null), dc(null);
	try {
		return e();
	} finally {
		W(t), dc(n);
	}
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/runtime.js
var V = !1, sc = 0;
function cc(e, t = hc) {
	V = e, sc = t;
}
var lc = {
	v: void 0,
	wv: 0,
	e: !1,
	assigned: !1
}, H = null, uc = null, U = !1;
function W(e) {
	H = e;
}
var G = null;
function dc(e) {
	G = e;
}
var K = null;
function fc(e) {
	H !== null && (H.f & 2097152 || H.f & 2) && (K ??= /* @__PURE__ */ new Set()).add(e);
}
var q = null, pc = null, mc = null, hc = 1, gc = [], J = 1, _c = 1;
function el() {
	return _c - J - (q === null ? 0 : q.length);
}
var tl = 0, nl = 0;
function rl(e) {
	nl = e;
}
var il = 0, al = null, ol = 0, sl = 0;
function cl() {
	(il !== 0 || N !== null) && (al?.clear(), sl++, ol = fr());
}
function ll() {
	il = 0, al = null;
}
function ul(e = !1) {
	return e || cl(), ++hc;
}
function dl(e) {
	return N === null ? (e.f & 2 && pn(e), e.wv) : e.f & 2 ? mn(e).wv : (N.get(e) ?? e).wv;
}
function fl(e, t, n = null) {
	if (e !== null) {
		il !== 0 && N !== null && (il += t.length) > 1e5 && (al ??= /* @__PURE__ */ new Map());
		for (var r = 0; r < t.length; r++) {
			var i = dl(e[r]);
			if (gl(n)) return !0;
			if (i !== t[r]) return !1;
		}
	}
	return !0;
}
function pl(e, t, n = null, r = null) {
	if (e !== null) for (var i = 0; i < e.length; i++) {
		if (gl(n)) return !1;
		var a = e[i];
		if (a.f & 2) {
			var o = a;
			if (N === null ? pn(a) : o = mn(a), gl(n)) return !1;
			if (o.wv > t) {
				if (o === a ? a.f & 67108864 : !("dv" in o)) return !0;
				if (r === null) r = /* @__PURE__ */ new Set();
				else if (r.has(o)) continue;
				if (pl(o.deps, t, n, r)) return !0;
				r.add(o);
			}
		} else if (dl(a) > t) return !0;
	}
	return !1;
}
function ml(e) {
	return !!(e.f & 4194320) && P?.get_record(e) || e;
}
function hl(e) {
	var t = e.f & 2 ? e.parent : e;
	return gl(t) ? null : t;
}
function gl(e) {
	return e !== null && !!(e.f & 16384);
}
function _l(e) {
	var t = e.f;
	if (!(t & 6144)) return !1;
	if ((t & 67110912) == 2048) return !0;
	var n = hl(e);
	if (t & 67108864) {
		if (pl(e.deps, e.wv, n)) return !0;
	} else {
		var r = ml(e), i = r.deps, a = r.dv;
		if (a === null) return !0;
		if (il !== 0 && (t & 514) == 2 && N === null) {
			var o = e, s = ol;
			if (o.mv === s) return !1;
			if (!fl(i, a, n)) return !0;
			s === ol && !gl(n) && (o.mv = s);
		} else if (!fl(i, a, n)) return !0;
	}
	return gl(n) || t & 512 && k(e, 0), !1;
}
function eu(e, t, n, r = v) {
	var i = e.reactions;
	if (i !== null && !(K !== null && K.has(e))) for (var a = 0; a < i.length; a++) {
		var o = i[a];
		if (o.f & 2) {
			var s = o;
			if (s.mv === n) continue;
			s.mv = n, eu(s, t, n, y);
		} else t === o && ei.ensure().schedule(t, r);
	}
}
var tu = null;
function nu(e) {
	var t = q, n = J, r = pc, i = mc, a = H, o = uc, s = K, c = A, l = U, u = nl, d = e.f, f = e.deps;
	J = _c, mc = pc = q = null, H = d & 96 ? null : e, K = null, uc = e, en(e.ctx), U = !1, nl = ++tl;
	var p = tu;
	tu = null;
	try {
		e.f |= re;
		var m = (0, e.fn)();
		if (e.f |= ee, iu(e, d, m, !1), mc !== null && an() && !U && _c > J && !(e.f & 6146)) for (var h = fr(), g = 0; g < mc.length; g++) eu(mc[g], e, h);
		return mc !== null && a !== null && a === o && a !== e && (i === null ? i = mc : i.push(...mc)), m;
	} catch (t) {
		var _ = t;
		try {
			_ = mo(t);
		} finally {
			iu(e, d, _, _ === t);
		}
		return _;
	} finally {
		tu?.signal, q !== null && ru(q, q.length), f !== null && ru(f, el()), e.f ^= re, _c = J, J = n, q = t, pc = r, mc = i, H = a, uc = o, K = s, en(c), U = l, nl = u, tu = p;
	}
}
function ru(e, t) {
	if (J === 1) for (let n = 0; n < t; n++) e[n].rv = 0;
	else for (let n = t - 1; n >= 0; n--) e[n].rv = gc.pop();
}
function iu(e, t, n, r) {
	var i = e.deps, a = _c - J, o = e.dv;
	if (!(e.f & 16384)) {
		if (t & 2 && V) gu(i, a, t, n, r);
		else if (t & 2 && N === null && gn !== null && gn.next !== null && su(e, t), q === null && N === null && o !== null && a === i?.length && e.edges === i && !(t & 4194320)) {
			for (var s = 0; s < a; s++) o[s] = i[s].wv;
			o.length !== a && (o.length = a), t & 2 && au(e, n, r);
		} else ou(e, t, a, n, r);
	}
}
function au(e, t, n) {
	var r = e.f & ~oe;
	(n || r & 8388608 || !e.equals(t)) && (e.v = t, e.wv = ul(!0), r = n ? r | ae : r & ~ae), e.f = r, gt(e);
}
function ou(e, t, n, r, a) {
	var o = !(t & 4194304) && (t & 32784) != 32784 ? !1 : P !== null && P === j, s = e.deps, c = s, l = el();
	(q !== null || l !== s?.length) && (c = l === 0 ? q : s.slice(0, l).concat(q ?? []));
	var u = (!o && N === null ? e.dv : pc) ?? [];
	if (N === null) for (var d = 0; d < n; d++) u[d] = c[d].wv;
	else for (d = 0; d < n; d++) {
		var f = c[d];
		f.f & 2 ? u[d] ??= -1 : u[d] = (N.get(f) ?? f).wv;
	}
	if (N !== null && t & 2) {
		var p = e, m = N.get(p);
		for (o = m !== void 0 && m.wv !== p.wv, d = 0; !o && d < n; d++) f = c[d], o = u[d] !== f.wv || !!(f.f & 6144);
		o || su(p, t);
	}
	u.length !== n && (u.length = n);
	var h = o || lu(e), g = es() && !!(e.f & 512), _ = e.edges;
	if (o && _ !== null) {
		if (q !== null) {
			e.edges = _ = _.slice();
			for (f of q) i.call(_, f) || (_.push(f), g && (f.reactions ??= []).push(e));
		}
	} else if (!h && _ === s) {
		if (_ !== null) for (d = l; d < _.length; d++) fu(e, _[d]);
		if (g && q !== null) for (f of q) (f.reactions ??= []).push(e);
		e.edges = c;
	} else {
		var v = new Set(c);
		if (h) for (var y = gn; y !== null; y = y.next) for (f of y.records?.get(e)?.deps ?? []) v.add(f);
		var b = h ? Array.from(v) : c;
		for (f of _ ?? []) v.delete(f) || fu(e, f);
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
			ac: tu
		} : {
			deps: c,
			dv: u,
			ac: tu
		});
	} else e.deps = c, e.dv = u, t & 2 && (au(e, r, a), P?.records?.delete(e));
}
function su(e, t) {
	var n = e.dv;
	if (!(n === null || n.length === 0 || t & 67108864)) for (var r, i = gn; i !== null; i = i.next) i !== P && !i.records?.has(e) && (r ??= {
		deps: e.deps,
		dv: n.slice(),
		v: e.v,
		wv: e.wv,
		e: (t & ae) !== 0
	}, (i.records ??= /* @__PURE__ */ new Map()).set(e, r));
}
function cu(e, t) {
	if (e.deps = t.deps, e.dv = e.f & 2 ? t.dv.slice() : t.dv, e.f & 2) {
		var n = e;
		n.v = t.v, n.wv = t.wv, n.f = (t.e ? n.f | ae : n.f & ~ae) & ~oe, gt(n);
	}
	e.ac = t.ac ?? null, t.ac = null;
}
function lu(e) {
	for (var t = gn; t !== null; t = t.next) if (t.records?.has(e)) return !0;
	return !1;
}
function uu(e) {
	var t = e.edges, n = e.deps;
	if (!(t === n || lu(e))) {
		for (var r of t) n !== null && i.call(n, r) || fu(e, r);
		e.edges = n;
	}
}
function du(e, t) {
	var n = e.reactions ??= [];
	i.call(n, t) || n.push(t);
}
function fu(e, n) {
	let a = n.reactions;
	if (a !== null) {
		var o = r.call(a, e);
		if (o !== -1) {
			var s = a.length - 1;
			s === 0 ? a = n.reactions = null : (a[o] = a[s], a.pop());
		}
	}
	if (a === null && n.f & 2 && (q === null || !i.call(q, n))) {
		var c = n;
		c.f & 512 && (c.f ^= 512, ar?.delete(c)), c.v !== t && gt(c), function(e) {
			if (e.effects !== null) for (let t of e.effects) (t.teardown || t.f & 0x8000000) && (t.teardown?.(), t.fn !== null && (t.teardown = h), pu(t), ls(t));
		}(c), pu(c);
	}
}
function pu(e) {
	var t = e.edges;
	if (t !== null) for (var n = 0; n < t.length; n++) fu(e, t[n]);
}
function mu(e) {
	var t = e.f;
	if (!(t & 16384)) {
		k(e, 0);
		var n = G;
		G = e;
		try {
			if (t & 16777232 ? us(e) : ls(e), cs(e), e.f & 16384) return;
			var r = nu(e);
			e.teardown = typeof r == "function" ? r : null, t & 96 || (e.wv = hc);
		} finally {
			G = n;
		}
	}
}
function Y(e) {
	var t = e.f, n = !!(t & 2), r = !1;
	tc?.add(e);
	var a = null, o = !1;
	if (H !== null && !U && !(G !== null && G.f & 16384) && (K === null || !K.has(e))) {
		r = n && !(e.f & 512) && !!(H.f & 512);
		var s = H.deps;
		if (H.f & 2097152) e.rv < J && (J !== 1 && gc.push(e.rv), e.rv = _c++, q === null ? (s === null || s[e.rv - J] !== e) && (q = [e]) : q.push(e)), o = !0;
		else {
			a = H;
			var c = H.edges;
			c !== null && i.call(c, e) || (H.edges = c === null ? [e] : [...c, e]), du(e, H);
		}
	}
	if (V) {
		var l = _u(e);
		if (l !== void 0) {
			if (l.e) throw l.v;
			return l.v;
		}
	}
	var u;
	if (n) {
		var d = e, f = !(t & 32768) && d.edges === null;
		if (r && (d.f |= 512), !(t & 512) && !f) {
			var p = il === 0;
			p && (il = 1, ol = fr());
			try {
				N === null ? pn(d) : u = mn(d);
			} finally {
				p && ll(), r && (hn(d), hu(d));
			}
		} else N === null ? pn(d) : u = mn(d);
		if (u !== void 0 && o) {
			var m = e.rv - J, h = pc ??= Array(m + 1), g = h[m];
			g === void 0 ? h[m] = u.wv : g !== u.wv && (h[m] = -1);
		}
	} else N !== null && (u = N.get(e));
	if (a !== null && function(e, t, n) {
		var r = ml(e), a = r.deps;
		r.dv === null || a !== null && i.call(a, t) || (r.deps = a === null ? [t] : [...a, t], r.dv.push(n));
	}(a, e, u === void 0 ? e.wv : u.wv), u !== void 0 && u !== e) {
		if (u.e) throw u.v;
		return u.v;
	}
	if (e.f & 8388608) throw e.v;
	return e.v;
}
function hu(e) {
	if (e.f |= 512, e.edges !== null) for (let t of e.edges) du(t, e), t.f & 2 && !(t.f & 512) && (hn(t), hu(t));
}
function gu(e, t, n, r, i) {
	for (var a = 0, o = el(), s = 0; s < t; s++) {
		var c = s < o ? e[s] : q[s - o];
		a = Math.max(a, ed(c));
	}
	lc = {
		v: r,
		wv: a,
		e: i,
		assigned: (n & oe) !== 0
	};
}
function _u(e) {
	var t = e.wv > sc ? void 0 : M?.reverted_values.get(e);
	if (!(e.f & 2)) return t;
	var n = e, r = (M ?? nr()).derived_cache ??= /* @__PURE__ */ new Map(), i = r.get(n);
	if (i !== void 0) return i;
	var a = t ?? N?.get(n), o = a === void 0 ? (n.f & oe) !== 0 : a.assigned, s = a === void 0 && !o ? n.dv : null, c = n.deps ?? [], l = o || s !== null, u = s?.length ?? c.length;
	a ??= {
		v: n.v,
		wv: n.wv,
		e: (n.f & ae) !== 0,
		assigned: (n.f & oe) !== 0
	};
	for (var d = 0; l && d < u; d++) {
		var f = ed(c[d]);
		l = s === null ? f <= a.wv : f === s[d];
	}
	return l ? i = a : (fn(n), i = lc, a.wv < i.wv && !a.e && !i.e && n.equals.call(a, i.v) && (i.wv = a.wv)), r.set(n, i), i;
}
function ed(e) {
	return (_u(e) ?? N?.get(e) ?? e).wv;
}
function td(e) {
	var t = U;
	try {
		return U = !0, e();
	} finally {
		U = t;
	}
}
function nd(e) {
	if (!(typeof e != "object" || !e || e instanceof EventTarget)) {
		if (se in e) rd(e);
		else if (!Array.isArray(e)) for (let t in e) {
			let n = e[t];
			typeof n == "object" && n && se in n && rd(n);
		}
	}
}
function rd(e, t = /* @__PURE__ */ new Set()) {
	if (typeof e == "object" && e && !(e instanceof EventTarget) && !t.has(e)) {
		t.add(e), e instanceof Date && e.getTime();
		for (let n in e) try {
			rd(e[n], t);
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
var id = ["touchstart", "touchmove"];
function ad(e) {
	return id.includes(e);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/elements/events.js
var od = Symbol("events"), sd = Symbol("propagation stopped at");
function cd(e, t, n, r = {}) {
	var i = on != null;
	function a(...e) {
		if (i) return oc(() => n?.apply(this, e));
		var a = e[0];
		if (r.capture || hd.call(t, a), r.capture || a[sd] !== t) return oc(() => n?.call(this, a));
	}
	return function(e, t, n, r) {
		e.addEventListener(t, n, r);
	}(t, e, a, r), a;
}
function ld(e, t, n, r = {}) {
	var i = cd(t, e, n, r);
	return () => {
		(function(e, t, n, r) {
			e.removeEventListener(t, n, r);
		})(e, t, i, r);
	};
}
function ud(e, t, n) {
	(t[od] ??= {})[e] = n;
}
var dd = /* @__PURE__ */ new Map();
function fd(e) {
	var t = /* @__PURE__ */ new Set(), n = (n) => {
		for (var r = 0; r < n.length; r++) {
			var i = n[r];
			if (ic !== null && i === "reset") for (let t of [e, Node.prototype.getRootNode.call(e)]) Node.prototype.addEventListener.call(t, i, ic, !0);
			else if (!t.has(i)) {
				t.add(i);
				var a = ad(i);
				for (let t of [e, document]) {
					var o = dd.get(t);
					o === void 0 && (o = /* @__PURE__ */ new Map(), dd.set(t, o));
					var s = o.get(i);
					s === void 0 ? (Node.prototype.addEventListener.call(t, i, hd, { passive: a }), o.set(i, 1)) : o.set(i, s + 1);
				}
			}
		}
	};
	return n(a(nc)), rc.add(n), () => {
		for (var r of t) for (let t of [e, document]) {
			var i = dd.get(t), a = i.get(r);
			--a == 0 ? (Node.prototype.removeEventListener.call(t, r, hd), i.delete(r), i.size === 0 && dd.delete(t)) : i.set(r, a);
		}
		rc.delete(n);
	};
}
var pd = null, md = !1;
function hd(e) {
	var t = this, n = e.cancelBubble;
	if (!(n && e[sd] === t)) {
		n || delete e[sd];
		var r = t.ownerDocument, i = e.type, a = e.composedPath?.() || [], s = a[0] || e.target;
		pd = e, md || (md = !0, setTimeout(() => {
			md = !1, pd = null;
		}));
		var c = 0, l = pd === e && e[od];
		if (l) {
			var u = a.indexOf(l);
			if (u !== -1 && (t === document || t === window)) {
				e[od] = t;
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
			var f = H, p = G;
			W(null), dc(null);
			try {
				for (var m, h = []; s !== null && s !== t;) {
					try {
						var g = s[od]?.[i];
						g == null || s.disabled && e.target !== s || g.call(s, e);
					} catch (e) {
						m ? h.push(e) : m = e;
					}
					if (e.cancelBubble) {
						n || (e[sd] = t);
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
				s = null, e[od] = t, delete e.currentTarget, W(f), dc(p);
			}
		}
	}
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/reconciler.js
var gd = globalThis?.window?.trustedTypes && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", { createHTML: (e) => e });
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/template.js
function _d(e, t) {
	var n = G;
	n.nodes === null && (n.nodes = {
		start: e,
		end: t,
		a: null,
		t: null
	});
}
/*#__NO_SIDE_EFFECTS__*/
function X(e, t) {
	var n = !!(t & 1), r, i = !e.startsWith("<!>");
	return () => {
		if (T) return _d(E, null), E;
		r === void 0 && (r = function(e) {
			var t, n = eo("template");
			return function(e, t) {
				e.innerHTML = t;
			}(n, (t = e.replaceAll("<!>", "<!---->"), gd?.createHTML(t) ?? t)), n.content;
		}(i ? e : "<!>" + e), n || (r = /* @__PURE__ */ ma(r)));
		var t = function(e, t) {
			return document.importNode(e, t);
		}(r, !0);
		return n ? _d(/* @__PURE__ */ ma(t), oo(t)) : _d(t, t), t;
	};
}
function ef() {
	if (T) return _d(E, null), E;
	var e = to(), t = no(""), n = pa();
	return co(e, t), co(e, n), _d(t, n), e;
}
function Z(e, t) {
	if (T) {
		var n = G;
		n.f & 32768 && n.nodes.end !== null || (n.nodes.end = E), tt();
	} else e !== null && lo(e, t);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/reactivity/create-subscriber.js
function tf(e) {
	let t = 0, n = gi(0), r;
	return () => {
		es() && (Y(n), as(() => (t === 0 && (r = td(() => e(() => aa(n)))), t += 1, () => {
			pt(() => {
				--t === 0 && (r?.(), r = void 0, aa(n));
			});
		})));
	};
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/blocks/boundary.js
var nf = C | te, rf = !1, af = class {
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
			var t = G;
			t.b = this, t.f |= 128, n(e);
		}, this.parent = G.b, this.transform_error = r ?? this.parent?.transform_error ?? ((e) => e), this.#i = os(() => {
			if (T) {
				let e = it(this.#t);
				if (tt(), e.startsWith("[?")) {
					let t = JSON.parse(e.slice(2));
					this.#d(t);
				} else this.#u();
			} else this.#m();
		}, nf), T && (this.#e = E);
	}
	#u() {
		var e = T;
		try {
			this.#a = z(() => this.#r(this.#e));
		} catch (t) {
			e && ge(!0), this.error(t);
		}
	}
	#d(e) {
		let t = td(() => this.#n.failed), { reset: n, invoke_onerror: r } = this.#f(e);
		pt(r), t && (this.#s = z(() => {
			t(this.#e, () => e, () => n);
		}));
	}
	#f(e) {
		var t = !1, n = !1;
		let r = () => {
			this.#p() || (t ? he() : (t = !0, n && ut(), this.#s !== null && ms(this.#s, () => {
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
					ho(e, this.#i && this.#i.parent);
				}
			}
		};
	}
	#p() {
		return (this.#i.f & (x | S)) !== 0;
	}
	#m() {
		try {
			this.local_pending_count = 0, this.#a = z(() => {
				this.#r(this.#e);
			}), ei.ensure();
		} catch (e) {
			this.error(e);
		}
	}
	defer_effect(e) {
		this.#l.push(e);
	}
	#h(e) {
		var t = G, n = H, r = A;
		dc(this.#i), W(this.#i), en(this.#i.ctx);
		try {
			return ei.ensure().with_view(e);
		} finally {
			dc(t), W(n), en(r);
		}
	}
	is_ready(e) {
		return e.is_boundary_ready(this.#a);
	}
	reveal() {
		if (this.is_pending = !1, this.#o && ms(this.#o, () => {
			this.#o = null;
		}), this.#c) try {
			lo(this.#e, this.#c), this.#c = null;
		} finally {}
	}
	queue_effects(e) {
		for (let t of this.#l) k(t, v), e.push(t);
		this.#l.length = 0;
	}
	update_effect_pending(e) {}
	error(t) {
		if (t === e || !rf || !td(() => this.#n.onerror || this.#n.failed)) throw t;
		this.#g(t);
	}
	#g(e) {
		if (!rf) return;
		this.#a &&= (B(this.#a), null), this.#o &&= (B(this.#o), null), this.#s &&= (B(this.#s), null), T && (D(this.#t), nt(), D(rt()));
		let t = td(() => this.#n.failed), n = (e) => {
			if (this.#p()) return;
			let { reset: n, invoke_onerror: r } = this.#f(e);
			r(), t && !this.#p() && (this.#s = this.#h(() => {
				try {
					return z(() => {
						var r = G;
						r.b = this, r.f |= 128, t(this.#e, () => e, () => n);
					});
				} catch (e) {
					return ho(e, this.#i.parent), null;
				}
			}));
		};
		pt(() => {
			if (!this.#p()) {
				var t;
				try {
					t = this.transform_error(e);
				} catch (e) {
					ho(e, this.#i && this.#i.parent);
					return;
				}
				typeof t == "object" && t && typeof t.then == "function" ? t.then(n, (e) => ho(e, this.#i && this.#i.parent)) : n(t);
			}
		});
	}
};
function Q(e, t) {
	var n = t == null ? "" : typeof t == "object" ? `${t}` : t;
	n !== (e[pe] ??= fo(e)) && (e[pe] = n, function(e, t) {
		e.nodeValue = t;
	}(e, `${n}`));
}
function of(e, t) {
	var n = _e;
	et(!1);
	try {
		return sf(e, t);
	} finally {
		et(n);
	}
}
function sf(t, { target: n, anchor: r, props: i = {}, events: a, context: o, intro: s = !0, transformError: c, renderer: l }) {
	var u = void 0, d = is(() => {
		var s = r ?? co(n, pa());
		new af(s, { pending: () => {} }, (n) => {
			tn({});
			var r = A;
			if (o && (r.c = o), a && (i.$$events = a), T && _d(n, null), u = t(n, i) || rn(), T && (G.nodes.end = E, E === null || ao(E) !== 8 || fo(E) !== "]")) throw me(), e;
			nn();
		}, c);
		var d = l ? null : fd(n);
		return () => {
			if (d?.(), s !== r) {
				var e = so(s);
				e && function(e, t) {
					return e.removeChild(t);
				}(e, s);
			}
		};
	});
	return cf.set(u, d), u;
}
var cf = /* @__PURE__ */ new WeakMap(), lf = class {
	anchor;
	#e = /* @__PURE__ */ new Map();
	#t = /* @__PURE__ */ new Map();
	#n = /* @__PURE__ */ new Map();
	#r = /* @__PURE__ */ new Set();
	#i = !0;
	#a = null;
	#o = null;
	constructor(e, t = !0) {
		this.anchor = e, this.#i = t, this.#a = on;
	}
	#s(e, t) {
		if (this.#e.has(t)) {
			if (e && t.is_skipped(e)) k(e, v), this.#c(t);
			else try {
				var n = this.#e.get(t), r = this.#t.get(n);
				if (r) gs(r), this.#r.delete(n);
				else {
					var i = this.#n.get(n);
					i && (this.#t.set(n, i.effect), this.#n.delete(n), uo(oo(i.fragment)), lo(this.anchor, i.fragment), r = i.effect, r.f &= ~w, gs(r));
				}
				this.#c(t);
				for (let [e, t] of this.#t) {
					if (e === n || this.#r.has(e)) continue;
					let i = () => {
						if (Array.from(this.#e.values()).includes(e)) {
							var n = to();
							ec(t, n), t.f |= w, gs(t), co(n, pa()), this.#n.set(e, {
								effect: t,
								fragment: n
							});
						} else B(t);
						this.#r.delete(e), this.#t.delete(e);
					};
					this.#i || !r ? (this.#r.add(e), ms(t, i, !1)) : i();
				}
			} finally {}
		}
	}
	#c = (e) => {
		for (let t of this.#e.keys()) t !== e && t.linked || this.#e.delete(t);
		let t = Array.from(this.#e.values());
		for (let [e, n] of this.#n) t.includes(e) || (B(n.effect), this.#n.delete(e));
	};
	ensure(e, t) {
		var n = j, r = _a();
		if (t && !this.#t.has(e) && !this.#n.has(e)) {
			if (r) {
				var i = to(), a = pa();
				co(i, a);
				var o = z(() => t(a));
				o.f |= w, n.unskip_new_effect(o), this.#n.set(e, {
					effect: o,
					fragment: i
				});
			} else this.#t.set(e, z(() => t(this.anchor)));
		}
		if (this.#e.set(n, e), T && (this.anchor = E), r) {
			for (let [t, r] of this.#t) t === e ? n.unskip_effect(r) : n.skip_effect(r);
			for (let [t, r] of this.#n) t === e ? n.unskip_effect(r.effect) : n.skip_effect(r.effect);
			this.#o ??= this.#s.bind(this, G), n.oncommit(this.#o), n.ondiscard(this.#c);
		} else if (this.#s(null, n), n !== null && n.has_skipped_branches) {
			var s = this.#t.get(e);
			s !== void 0 && n.unskip_effect(s);
		}
	}
};
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/blocks/snippet.js
function uf(e, t, ...n) {
	var r = new lf(e);
	os(() => {
		let e = t() ?? null;
		r.ensure(e, e && ((t) => e(t, ...n)));
	}, C);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/attachments/index.js
function df(e, t = h) {
	return (n) => {
		let { update: r, destroy: i } = td(() => e(n, t()) ?? {});
		if (r) {
			var a = !1;
			as(() => {
				let e = t();
				nd(e), a && r(e);
			}, ne), a = !0;
		}
		i && function(e) {
			let t = _o(0, null);
			return k(t, 0), t.teardown = e, t;
		}(i);
	};
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/blocks/if.js
function ff(e, t, n = !1) {
	var r;
	T && (r = E, tt());
	var i = new lf(e);
	function a(e, t) {
		if (T) {
			var n = it(r);
			if (e !== parseInt(n.substring(1))) {
				var a = rt();
				D(a), i.anchor = a, ge(!1), i.ensure(e, t), ge(!0);
				return;
			}
		}
		i.ensure(e, t);
	}
	os(() => {
		var e = !1;
		t((t, n = 0) => {
			e = !0, a(n, t);
		}), e || a(-1, null);
	}, n ? C : 0);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/shared/attributes.js
function pf(e) {
	return typeof e == "object" ? hf(e) : e ?? "";
}
var mf = /[ \t\n\r\f\v\u00a0\ufeff]+/;
function hf(e) {
	var t = [], r = /* @__PURE__ */ new Map();
	function i(e) {
		var n = t.length;
		if (t.push(e), !mf.test(e)) {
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
				else if (u === !1) for (var d of l.split(mf)) {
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
function gf(e, t) {
	for (var n = 0; (n = e.indexOf(t, n)) >= 0;) {
		var r = n + t.length;
		if ((n === 0 || mf.test(e[n - 1])) && (r === e.length || mf.test(e[r]))) {
			if (r === e.length) return e.substring(0, n - 1);
			e = e.substring(0, n) + e.substring(r + 1);
		} else n = r;
	}
	return e;
}
function _f(e, t, n) {
	var r = e == null ? "" : "" + e;
	if (t && (r = r ? r + " " + t : t), n) for (var i of Object.keys(n)) n[i] ? r = r ? r + " " + i : i : r.length && (r = gf(r, i));
	return r === "" ? null : r;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/blocks/each.js
function ep(e, t, n) {
	for (var r = [], i = t.length, o, s = 0; s < i; s++) {
		let n = t[s];
		ms(n, () => {
			if (o) {
				if (o.pending.delete(n), o.done.add(n), o.pending.size === 0) {
					var t = e.outrogroups;
					np(e, a(o.done)), t.delete(o), t.size === 0 && (e.outrogroups = null);
				}
			} else r.push(n);
		}, !1);
	}
	if (r.length === i) {
		var c = n !== null && e.pending.size === 0;
		if (c) {
			var l = n, u = so(l);
			(function(e) {
				e.textContent = "";
			})(u), co(u, l), e.items.clear();
		}
		np(e, t, !c);
	} else {
		o = {
			pending: new Set(t),
			done: new Set(r)
		};
		for (let e of r) o.pending.delete(e);
		(e.outrogroups ??= /* @__PURE__ */ new Set()).add(o);
	}
}
function tp(e) {
	var t = /* @__PURE__ */ new Set();
	for (let n of e.pending.values()) for (let r of n) t.add(e.items.get(r).e);
	return t;
}
function np(e, t, n = !0) {
	for (var r = e.pending.size > 0 ? tp(e) : void 0, i = 0; i < t.length; i++) {
		var a = t[i];
		r?.has(a) ? (a.f |= w, ec(a, to()), gs(a), a !== e.effect.last && ($(e, a.prev, a.next), $(e, e.effect.last, a), $(e, a, null))) : B(t[i], n);
	}
}
function rp(e, t) {
	if (e.outrogroups !== null) {
		for (let n of e.outrogroups) if (n.pending.has(t) || n.done.has(t)) return !0;
	}
	return !1;
}
var ip = /* @__PURE__ */ new WeakMap(), ap = {};
function op() {
	var e = ip.get(on ?? ap);
	if (e) return e;
	var t = pa();
	return ip.set(on ?? ap, t), t;
}
function sp(e, t, r, i, o, s = null) {
	var c = e, l = /* @__PURE__ */ new Map();
	if (t & 4) {
		var u = e;
		c = T ? D(/* @__PURE__ */ ma(u)) : co(u, pa());
	}
	T && tt();
	var d = null, f = /* @__PURE__ */ un(() => {
		var e = r();
		return n(e) ? e : e == null ? [] : a(e);
	}), p = /* @__PURE__ */ new Map(), m = 0;
	function h(e) {
		if (!(v.effect.f & 16384)) {
			try {
				if (v.pending.delete(e), m === 1) return;
				var n = Y(f);
				v.fallback = d, lp(v, n, c, t, i), d !== null && (n.length === 0 ? d.f & 268435456 ? (d.f ^= w, dp(d, null, c)) : gs(d) : ms(d, () => {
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
				!(e ??= tp(v)).has(t) && !rp(v, t) && B(t);
			}
			t = n;
		}
	}
	var v = {
		effect: os(() => {
			var e = ++m === 1, n = Y(f), a = n.length;
			let u = !1;
			T && it(c) === "[!" != (a === 0) && (c = rt(), D(c), ge(!1), u = !0);
			for (var _ = /* @__PURE__ */ new Set(), v = j, y = _a() || !1, b = 0; b < a; b += 1) {
				T && ao(E) === 8 && fo(E) === "]" && (c = E, u = !0, ge(!1));
				var x = n[b], ee = i(x, b), S = e ? null : l.get(ee);
				S ? (S.v && ia(S.v, x), S.i && ia(S.i, b), y && v.unskip_effect(S.e)) : (S = up(l, e ? c : op(), x, ee, b, o, t, r), e || (S.e.f |= w), y && v.unskip_new_effect(S.e), l.set(ee, S)), _.add(ee);
			}
			if (a === 0 && s && !d && (e ? d = z(() => s(c)) : (d = z(() => s(op())), d.f |= w, y && v.unskip_new_effect(d))), y && d !== null && (a === 0 ? v.unskip_effect(d) : v.skip_effect(d)), a > _.size && function(e) {
				throw Error("https://svelte.dev/e/each_key_duplicate");
			}({
				a: "",
				b: "",
				value: ""
			}), T && a > 0 && D(rt()), !e || y) {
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
			u && ge(!0), Y(f);
		}),
		flags: t,
		items: l,
		pending: p,
		outrogroups: null,
		fallback: d
	};
	T && (c = E);
}
function cp(e) {
	for (; e !== null && !(e.f & 32);) e = e.next;
	return e;
}
function lp(e, t, n, r, i) {
	var o = !!(r & 8), s = t.length, c = e.items, l = cp(e.effect.first), u, d = null, f, p = [], m = [], h, g, _, v;
	if (o) for (v = 0; v < s; v += 1) h = t[v], g = i(h, v), (_ = c.get(g).e).f & 268435456 || (_.nodes?.a?.measure(), (f ??= /* @__PURE__ */ new Set()).add(_));
	for (v = 0; v < s; v += 1) {
		if (h = t[v], g = i(h, v), _ = c.get(g).e, e.outrogroups !== null) for (let t of e.outrogroups) t.pending.delete(_), t.done.delete(_);
		if (_.f & 8192 && (gs(_), o && (_.nodes?.a?.unfix(), (f ??= /* @__PURE__ */ new Set()).delete(_))), _.f & 268435456) {
			if (_.f ^= w, o && _.nodes?.a?.unfix(), _ === l) dp(_, null, n), gs(_);
			else {
				var y = d ? d.next : l;
				_ === e.effect.last && (e.effect.last = _.prev), _.prev && (_.prev.next = _.next), _.next && (_.next.prev = _.prev), $(e, d, _), $(e, _, y), dp(_, y, n), gs(_), d = _, p = [], m = [], l = cp(d.next);
				continue;
			}
		}
		if (_ !== l) {
			if (u !== void 0 && u.has(_)) {
				if (p.length < m.length) {
					var b = m[0], x;
					d = b.prev;
					var ee = p[0], S = p[p.length - 1];
					for (x = 0; x < p.length; x += 1) dp(p[x], b, n);
					for (x = 0; x < m.length; x += 1) u.delete(m[x]);
					$(e, ee.prev, S.next), $(e, d, ee), $(e, S, b), l = b, d = S, --v, p = [], m = [];
				} else u.delete(_), dp(_, l, n), $(e, _.prev, _.next), $(e, _, d === null ? e.effect.first : d.next), $(e, d, _), d = _;
				continue;
			}
			for (p = [], m = []; l !== null && l !== _;) (u ??= /* @__PURE__ */ new Set()).add(l), m.push(l), l = cp(l.next);
			if (l === null) continue;
		}
		_.f & 268435456 || p.push(_), d = _, l = cp(_.next);
	}
	if (e.outrogroups !== null) {
		for (let t of e.outrogroups) t.pending.size === 0 && (np(e, a(t.done)), e.outrogroups?.delete(t));
		e.outrogroups.size === 0 && (e.outrogroups = null);
	}
	if (l !== null || u !== void 0) {
		var C = [];
		if (u !== void 0) for (_ of u) _.f & 8192 || C.push(_);
		for (; l !== null;) !(l.f & 268443648) && l !== e.fallback && C.push(l), l = cp(l.next);
		var te = C.length;
		if (te > 0) {
			var ne = r & 4 && s === 0 ? n : null;
			if (o) {
				for (v = 0; v < te; v += 1) {
					var re = C[v].nodes?.a;
					re?.measure(), re?.capture_size();
				}
				for (v = 0; v < te; v += 1) C[v].nodes?.a?.set_position();
				for (v = 0; v < te; v += 1) C[v].nodes?.a?.set_transform();
			}
			ep(e, C, ne);
		}
	}
	o && pt(() => {
		if (f !== void 0) for (_ of f) _.nodes?.a?.apply();
	});
}
function up(e, t, n, r, i, a, o, s) {
	var c = o & 1 ? o & 16 ? gi(n) : /* @__PURE__ */ ea(n, !1, !1) : null, l = o & 2 ? gi(i) : null;
	return {
		v: c,
		i: l,
		e: z(() => (a(t, c ?? n, l ?? i, s), () => {
			e.delete(r);
		}))
	};
}
function dp(e, t, n) {
	if (e.nodes) for (var r = e.nodes.start, i = e.nodes.end, a = t && !(t.f & 268435456) ? t.nodes.start : n; r !== null;) {
		var o = /* @__PURE__ */ ha(r);
		if (lo(a, r), r === i) return;
		r = o;
	}
}
function $(e, t, n) {
	t === null ? e.effect.first = n : t.next = n, n === null ? e.effect.last = t : n.prev = t;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/blocks/svelte-component.js
function fp(e, t, n) {
	var r;
	T && (r = E, tt());
	var i = new lf(e);
	os(() => {
		var e = t() ?? null;
		if (T && it(r) === "[" != (e !== null)) {
			var a = rt();
			D(a), i.anchor = a, ge(!1), i.ensure(e, e && ((t) => n(t, e))), ge(!0);
		} else i.ensure(e, e && ((t) => n(t, e)));
	}, C);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/elements/attachments.js
function pp(e, t) {
	var n = void 0, r;
	ss(() => {
		n !== (n = t()) && (r &&= (B(r), null), n && (r = z(() => {
			(function(e) {
				return _o(4, e);
			})(() => n(e));
		})));
	});
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/elements/class.js
function mp(e, t, n, r, i, a) {
	var o = e[de];
	if (T || o !== n || o === void 0) {
		var s = _f(n, r, a);
		T && s === function(e, t) {
			return e.getAttribute(t);
		}(e, "class") || (s == null ? function(e, t) {
			e.removeAttribute(t);
		}(e, "class") : t ? e.className = s : ro(e, "class", s)), e[de] = n;
	} else if (a && i !== a) for (var c in a) {
		var l = !!a[c];
		(i == null || l !== !!i[c]) && po(e, c, l);
	}
	return a;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/elements/attributes.js
var hp = Symbol("is custom element"), gp = Symbol("is html");
function _p(e, t, n) {
	var r = e, i = r[ue] ??= {
		[hp]: r.nodeName.includes("-"),
		[gp]: on == null && r.namespaceURI === "http://www.w3.org/1999/xhtml"
	};
	t in i && i[t] === n || (i[t] = n, e[t] = n);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/store/utils.js
function em(e, t, n) {
	if (e == null) return t(void 0), n && n(void 0), h;
	let r = td(() => e.subscribe(t, n));
	return r.unsubscribe ? () => r.unsubscribe() : r;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/store/shared/index.js
var tm = [];
function nm(e, t = h) {
	let n = null, r = /* @__PURE__ */ new Set();
	function i(t) {
		if (ot(e, t) && (e = t, n)) {
			let t = !tm.length;
			for (let t of r) t[1](), tm.push(t, e);
			if (t) {
				for (let e = 0; e < tm.length; e += 2) tm[e][0](tm[e + 1]);
				tm.length = 0;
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
function rm(e) {
	let t;
	return em(e, (e) => t = e)(), t;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/reactivity/store.js
var im = !1;
function am(e) {
	var t = im;
	try {
		return im = !1, [e(), im];
	} finally {
		im = t;
	}
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/reactivity/props.js
var om = {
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
		if (t === se || t === le) return !1;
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
function sm(...e) {
	return new Proxy({ props: e }, om);
}
function cm(e, t, n, r) {
	var i = !!(n & 8), a = !!(n & 16), o = r, c = !0, l = void 0, u = () => a ? (l ??= /* @__PURE__ */ cn(r), Y(l)) : (c && (c = !1, o = a ? td(r) : r), o);
	let d;
	if (i) {
		var f = se in e || le in e;
		d = s(e, t)?.set ?? (f && t in e ? (n) => e[t] = n : void 0);
	}
	var p, m = !1;
	i ? [p, m] = am(() => e[t]) : p = e[t], p === void 0 && r !== void 0 && (p = u(), d && (function(e) {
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
	var _ = (n & 1 ? cn : un)(h);
	i && Y(_);
	var v = G;
	return (function(e, t) {
		if (arguments.length > 0) {
			let n = t ? Y(_) : i ? ca(e) : e;
			return na(_, n), o !== void 0 && (o = n), e;
		}
		return v.f & 16384 ? _.v : Y(_);
	});
}
// packages/core/src/domain/clone-domain-value.ts
function lm(e, t = !1) {
	if (typeof e != "object" || !e) return e;
	if (e instanceof Date) return new Date(e.getTime());
	let n = Array.isArray(e) ? e.map((e) => lm(e, t)) : Object.fromEntries(Object.entries(e).map(([e, n]) => [e, lm(n, t)]));
	return t ? Object.freeze(n) : n;
}
// packages/core/src/algorithms/date.ts
function um(e) {
	let t = e.trim();
	if (!/^\d{4}-\d{2}-\d{2}$/.test(t)) throw Error(`Invalid ISO date: ${e}`);
	let n = /* @__PURE__ */ new Date(`${t}T12:00:00.000Z`);
	if (dm(n) !== t) throw Error(`Invalid ISO date: ${e}`);
	return n;
}
function dm(e) {
	return `${String(e.getUTCFullYear()).padStart(4, "0")}-${String(e.getUTCMonth() + 1).padStart(2, "0")}-${String(e.getUTCDate()).padStart(2, "0")}`;
}
function fm(e) {
	let [, t, n] = e.split("-");
	return `${t.padStart(2, "0")}/${n.padStart(2, "0")}`;
}
function pm(e) {
	let t = new Date(e.getTime()), n = t.getUTCDay(), r = n === 0 ? -6 : 1 - n;
	return t.setUTCDate(t.getUTCDate() + r), t;
}
function mm(e, t) {
	let n = new Date(e.getTime());
	return n.setUTCDate(n.getUTCDate() + t), n;
}
function hm(e, t) {
	return mm(e, t * 7);
}
function gm(e, t) {
	return Math.floor((t.getTime() - e.getTime()) / 6048e5);
}
function _m(e, t) {
	return e.getTime() < t.getTime();
}
function eh(e) {
	return dm(pm(um(e)));
}
function th(e = /* @__PURE__ */ new Date()) {
	return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
}
// packages/core/src/algorithms/calendar.ts
var nh = class {
	normalizeTermStartDate(e, t) {
		let n = eh(t);
		if (!e.trim()) return n;
		try {
			return dm(pm(um(e)));
		} catch {
			let t = this.inferTermStartDateFromTermName(e);
			return t ? dm(pm(t)) : n;
		}
	}
	inferTermStartDateFromTermName(e) {
		let t = /(20\d{2})\D+(20\d{2})[^\d]*([12])/.exec(e);
		if (!t) return null;
		let n = Number.parseInt(t[1], 10), r = Number.parseInt(t[2], 10);
		return t[3] === "1" ? new Date(Date.UTC(n, 8, 1, 12)) : new Date(Date.UTC(r, 2, 1, 12));
	}
	calculateAcademicWeek(e, t) {
		let n = t ?? rh, r = um(this.normalizeTermStartDate(n.termStartDate, e)), i = um(e);
		if (_m(i, r)) return n.startWeek;
		let a = gm(r, i);
		return Math.min(n.startWeek + a, n.endWeek);
	}
	resolveWeekStart(e, t, n) {
		return dm(hm(um(this.normalizeTermStartDate(e.termStartDate, n)), t - e.startWeek));
	}
	resolveCourseDate(e, t, n, r) {
		return dm(mm(um(this.resolveWeekStart(e, t, r)), n - 1));
	}
}, rh = {
	termStartDate: "",
	startWeek: 1,
	endWeek: 20,
	periodTimes: []
};
// packages/core/src/algorithms/holiday-calendar.ts
function ih(e, t = th()) {
	let n = new nh(), r = um(n.resolveWeekStart(e, e.startWeek, t)), i = mm(um(n.resolveWeekStart(e, e.endWeek, t)), 6);
	return {
		startDate: dm(r),
		endDate: dm(i)
	};
}
function ah(e, t, n = th()) {
	let { startDate: r, endDate: i } = ih(t, n);
	return e.filter((e) => e.date >= r && e.date <= i).map((e) => ({ ...e }));
}
function oh(e, t = th()) {
	let { startDate: n, endDate: r } = ih(e, t), i = Number.parseInt(n.slice(0, 4), 10), a = Number.parseInt(r.slice(0, 4), 10), o = [];
	for (let e = i; e <= a; e += 1) o.push(e);
	return o.length === 0 && o.push(Number.parseInt(t.slice(0, 4), 10)), o;
}
var sh = { key: "pluginHttp" };
// packages/core/src/i18n/i18n-catalog.ts
function ch(e, t) {
	return t ? e.replace(/\{(\w+)\}/g, (e, n) => {
		let r = t[n];
		return r == null ? `{${n}}` : typeof r == "string" || typeof r == "number" || typeof r == "boolean" ? String(r) : JSON.stringify(r);
	}) : e;
}
// packages/core/src/types/mountable.ts
var lh = Symbol.for("chronos.mountable");
// packages/core/src/runtime/immutable-snapshot.ts
function uh(e) {
	return lm(e, !0);
}
// packages/core/src/plugin/define-chronos-plugin.ts
function dh(e, t, n) {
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
function fh(e, t, n = "zh-cn") {
	return e[n]?.[t] ?? e.en?.[t] ?? t;
}
function ph(e) {
	let t;
	return {
		id: e.id,
		name: () => t?.(e.nameKey) ?? fh(e.messages, e.nameKey),
		version: e.version ?? "1.3.11",
		description: e.descriptionKey ? () => t?.(e.descriptionKey) ?? fh(e.messages, e.descriptionKey) : void 0,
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
function mh(e) {
	let t, n = tf((n) => {
		let r = !1, i = em(e, (e) => {
			t = e, r && n();
		});
		return r = !0, i;
	});
	function r() {
		return es() ? (n(), t) : rm(e);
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
	if (la === void 0) {
		la = window;
		var e = Element.prototype, t = Node.prototype, n = Text.prototype;
		ua = s(t, "firstChild").get, da = s(t, "nextSibling").get, f(e) && (e[de] = void 0, e[ue] = null, e[fe] = void 0, e.__e = void 0), f(n) && (n[pe] = void 0);
	}
})(), typeof window < "u" && ((globalThis.__svelte ??= {}).v ??= /* @__PURE__ */ new Set()).add("5");
// packages/ui-kit/src/overlay/history-overlay.ts
var hh = Symbol("overlay-lifecycle"), gh = class {
	#e;
	#t;
	constructor(e, t) {
		this.#e = e, this.#t = tf(t);
	}
	get current() {
		return this.#t(), this.#e();
	}
}, _h = /\(.+\)/, eg = /* @__PURE__ */ new Set([
	"all",
	"print",
	"screen",
	"and",
	"or",
	"not",
	"only"
]), tg = class extends gh {
	constructor(e, t) {
		let n = _h.test(e) || e.split(/[\s,]+/).some((e) => eg.has(e.toLowerCase())) ? e : `(${e})`, r = typeof window < "u" ? window.matchMedia(n) : null;
		super(() => r === null ? t ?? !1 : r.matches, (e) => {
			if (r !== null) return ld(r, "change", e);
		});
	}
};
// packages/ui-kit/src/form/date-field-utils.ts
function ng(e) {
	return e?.toLowerCase() === "en" ? "en" : "zh-CN";
}
// packages/ui-kit/src/plugin-screen/PluginScreenFailure.svelte
var rg = /* @__PURE__ */ X("<div class=\"flex flex-col items-center gap-3 p-4 text-center\"><p class=\"text-body-medium text-error\" role=\"alert\"> </p> <button type=\"button\" class=\"ui-btn ui-btn-outlined\"> </button></div>");
function ig(e, t) {
	tn(t, !0);
	let n = (e, n) => t.controller?.translatePlugin("host-ui", e) ?? n;
	var r = rg(), i = F(r), a = I(i, !0), o = L(i, 2), s = I(o, !0);
	O(r), R((e, t) => {
		Q(a, e), Q(s, t);
	}, [() => n("pluginScreen.failed", "Plugin screen failed to load"), () => n("pluginScreen.retry", "Reload")]), ud("click", o, function(...e) {
		t.retry?.apply(this, e);
	}), Z(e, r), nn();
}
ac(["click"]);
// packages/ui-kit/src/actions/scroll-reveal-scrollbar.ts
var ag = 900, og = 24, sg = /* @__PURE__ */ new Set([
	"flex-1",
	"min-h-0",
	"h-full",
	"w-full",
	"mx-auto",
	"grow",
	"shrink-0"
]);
function cg(e) {
	let t = [], n = [];
	for (let r of e) (sg.has(r) || r.startsWith("max-w-") ? t : n).push(r);
	return {
		hostClasses: t,
		scrollClasses: n
	};
}
function lg(e, t, n, r = og) {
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
function ug(e) {
	let t = e.parentNode;
	if (!t) return { destroy() {} };
	let n = document.createElement("div");
	n.className = "secondary-scroll-host";
	let { hostClasses: r, scrollClasses: i } = cg(e.classList);
	e.className = i.join(" "), n.classList.add(...r);
	let a = document.createElement("div");
	a.className = "secondary-scroll-thumb", a.setAttribute("aria-hidden", "true"), t.insertBefore(n, e), n.append(e, a);
	let o = !e.classList.contains("h-full");
	o && e.classList.add("h-full", "w-full");
	let s, c = () => {
		let t = lg(e.scrollTop, e.scrollHeight, e.clientHeight);
		a.style.display = t.visible ? "" : "none", t.visible && (a.style.height = `${t.height}px`, a.style.transform = `translateY(${t.offset}px)`);
	}, l = () => {
		n.classList.add("is-scrolling"), c(), clearTimeout(s), s = setTimeout(() => {
			n.classList.remove("is-scrolling"), s = void 0;
		}, ag);
	};
	e.addEventListener("scroll", l, { passive: !0 });
	let u = new ResizeObserver(c);
	return u.observe(e), c(), { destroy() {
		e.removeEventListener("scroll", l), u.disconnect(), clearTimeout(s), n.classList.remove("is-scrolling"), n.isConnected && (t.isConnected && t.insertBefore(e, n), n.remove()), e.classList.add(...r), o && e.classList.remove("h-full", "w-full");
	} };
}
// packages/ui-kit/src/plugin-screen/PluginScreenShell.svelte
var dg = /* @__PURE__ */ X("<header><!></header>"), fg = /* @__PURE__ */ X("<section><!></section>"), pg = /* @__PURE__ */ X("<button type=\"button\"> </button>"), mg = /* @__PURE__ */ X("<div class=\"bottom-bar plugin-bottom-actions\"><div class=\"mx-auto flex h-full w-full max-w-lg items-center gap-3\"></div></div>"), hg = /* @__PURE__ */ X("<div class=\"flex h-full min-h-0 flex-1 flex-col overflow-hidden\"><!> <div><div><!> <!></div></div> <!></div>");
function gg(e, t) {
	tn(t, !0);
	let n = cm(t, "headerClass", 3, "relative z-10 shrink-0 border-b border-outline/10 bg-surface/90 px-4 pt-6 pb-4 backdrop-blur-sm"), r = cm(t, "compactHeaderClass", 3, "ui-section-surface ui-section-surface--comfortable"), i = cm(t, "scrollClass", 3, "ui-page-surface secondary-scroll relative z-0 min-h-0 flex-1 overflow-y-auto"), a = cm(t, "contentClass", 3, "mx-auto flex w-full max-w-lg flex-col gap-4 p-4 pb-[max(1rem,env(safe-area-inset-bottom,0px))]"), o = new tg("(orientation: landscape) and (max-height: 500px)");
	ts(() => t.actions ? t.edgeActions?.register(t.actions) : void 0);
	var s = hg(), c = F(s), l = (e) => {
		var r = dg();
		uf(F(r), () => t.header), O(r), R(() => mp(r, 1, pf(n()))), Z(e, r);
	};
	ff(c, (e) => {
		t.header && !o.current && e(l);
	});
	var u = L(c, 2), d = F(u), f = F(d), p = (e) => {
		var n = fg();
		uf(F(n), () => t.header), O(n), R(() => mp(n, 1, pf(r()))), Z(e, n);
	};
	ff(f, (e) => {
		t.header && o.current && e(p);
	}), uf(L(f, 2), () => t.children), O(d), O(u), pp(u, () => df(ug));
	var m = L(u, 2), h = (e) => {
		var n = mg(), r = F(n);
		sp(r, 21, () => t.actions, (e) => e.id, (e, t) => {
			var n = pg(), r = I(n, !0);
			R(() => {
				mp(n, 1, `ui-btn ${Y(t).variant === "outlined" ? "ui-btn-outlined" : "ui-btn-filled"} flex-1`), _p(n, "disabled", Y(t).disabled), Q(r, Y(t).label);
			}), ud("click", n, () => void Y(t).onClick()), Z(e, n);
		}), O(r), O(n), Z(e, n);
	};
	ff(m, (e) => {
		t.actions && t.actions.length > 0 && e(h);
	}), O(s), R(() => {
		mp(u, 1, pf(i())), mp(d, 1, pf(a()));
	}), Z(e, s), nn();
}
ac(["click"]);
// packages/ui-kit/src/plugin-screen/MountableSvelteHost.svelte
var _g = /* @__PURE__ */ X("<div class=\"flex h-full min-h-0 w-full flex-1 flex-col overflow-hidden\"><!></div>");
function e_(e, t) {
	tn(t, !0), function(e, t) {
		return function(e, t) {
			return e === null && function(e) {
				throw Error("https://svelte.dev/e/lifecycle_outside_component");
			}({ name: t }), e.c ??= new Map(_t(e) || void 0);
		}(A, "setContext").set(e, t), t;
	}(hh, td(() => rm(t.propsStore)).overlayParent);
	let n = /* @__PURE__ */ ln(() => t.component), r = /* @__PURE__ */ ln(() => mh(t.propsStore).current);
	var i = _g();
	(function(e, t, n, r) {
		rf = !0, new af(e, t, n, r);
	})(F(i), {
		onerror: (e) => {
			console.error("[MountableSvelteHost] render failed:", e), t.onFailure?.(e);
		},
		failed: (e, t = h, n = h) => {
			ig(e, {
				get controller() {
					return Y(r).controller;
				},
				get retry() {
					return n();
				}
			});
		}
	}, (e) => {
		var t = ef();
		fp(ga(t), () => Y(n), (e, t) => {
			t(e, sm(() => Y(r)));
		}), Z(e, t);
	}), O(i), Z(e, i), nn();
}
// packages/ui-kit/src/i18n/plugin-text.ts
function t_(e, t, n, r, i) {
	let a = n["zh-cn"]?.[r] ?? n.en?.[r] ?? String(r);
	if (!e) return ch(a, i);
	let o = e.translatePlugin(t, r, i);
	return o === r ? ch(a, i) : o;
}
// packages/plugins/calendar-holidays/src/messages.ts
var n_ = {
	"zh-cn": {
		"plugin.name": "法定节假日",
		"plugin.description": "在课表中展示法定节假日",
		"mine.title": "法定节假日",
		"screen.title": "法定节假日",
		"screen.intro.body": "点击同步按钮，获取国务院公布的放假安排并在课表标注。仅标记放假，不包含调休补班。",
		"screen.intro.source": "数据来源：holiday-cn",
		"screen.sync.action": "同步",
		"screen.sync.resync": "重新同步",
		"screen.sync.syncing": "同步中…",
		"screen.sync.last": "上次同步：{time}",
		"screen.sync.never": "尚未同步",
		"screen.list.row": "{date} · {label} · {weekday}",
		"screen.list.heading": "本学期假期",
		"screen.list.empty": "本学期暂无法定节假日",
		"screen.list.emptyHint": "同步后，课表将标注法定放假日",
		"screen.error.noTimetable": "请先选择或创建课表",
		"screen.error.syncFailed": "同步失败，请检查网络后重试",
		"screen.sync.source.bundled": "使用内置离线数据：{years}",
		"screen.sync.source.cached": "网络数据暂不可用，沿用已有数据：{years}",
		"screen.sync.source.unavailable": "暂无可用数据：{years}",
		"screen.notify.synced": "法定节假日已同步"
	},
	en: {
		"plugin.name": "Public Holidays",
		"plugin.description": "Show public holidays on the timetable",
		"mine.title": "Public Holidays",
		"screen.title": "Public Holidays",
		"screen.intro.body": "Click Sync to fetch official public holiday schedules and mark them on your timetable. Only rest days are marked; makeup workdays are excluded.",
		"screen.intro.source": "Data source: holiday-cn",
		"screen.sync.action": "Sync",
		"screen.sync.resync": "Resync",
		"screen.sync.syncing": "Syncing…",
		"screen.sync.last": "Last sync: {time}",
		"screen.sync.never": "Not synced yet",
		"screen.list.row": "{date} · {label} · {weekday}",
		"screen.list.heading": "Holidays this term",
		"screen.list.empty": "No public holidays in this term",
		"screen.list.emptyHint": "After syncing, holidays will appear on your timetable",
		"screen.error.noTimetable": "Select or create a timetable first",
		"screen.error.syncFailed": "Sync failed. Check your network and try again.",
		"screen.sync.source.bundled": "Using bundled offline data: {years}",
		"screen.sync.source.cached": "Online data unavailable; keeping saved data: {years}",
		"screen.sync.source.unavailable": "No data available: {years}",
		"screen.notify.synced": "Public holidays synced"
	}
}, r_ = "tool-calendar-holidays", i_ = "https://fastly.jsdelivr.net/gh/NateScarlet/holiday-cn@master", a_ = {
	2025: {
		$schema: "https://raw.githubusercontent.com/NateScarlet/holiday-cn/master/schema.json",
		$id: "https://raw.githubusercontent.com/NateScarlet/holiday-cn/master/2025.json",
		year: 2025,
		papers: ["https://www.gov.cn/zhengce/zhengceku/202411/content_6986383.htm"],
		days: [
			{
				name: "元旦",
				date: "2025-01-01",
				isOffDay: !0
			},
			{
				name: "春节",
				date: "2025-01-26",
				isOffDay: !1
			},
			{
				name: "春节",
				date: "2025-01-28",
				isOffDay: !0
			},
			{
				name: "春节",
				date: "2025-01-29",
				isOffDay: !0
			},
			{
				name: "春节",
				date: "2025-01-30",
				isOffDay: !0
			},
			{
				name: "春节",
				date: "2025-01-31",
				isOffDay: !0
			},
			{
				name: "春节",
				date: "2025-02-01",
				isOffDay: !0
			},
			{
				name: "春节",
				date: "2025-02-02",
				isOffDay: !0
			},
			{
				name: "春节",
				date: "2025-02-03",
				isOffDay: !0
			},
			{
				name: "春节",
				date: "2025-02-04",
				isOffDay: !0
			},
			{
				name: "春节",
				date: "2025-02-08",
				isOffDay: !1
			},
			{
				name: "清明节",
				date: "2025-04-04",
				isOffDay: !0
			},
			{
				name: "清明节",
				date: "2025-04-05",
				isOffDay: !0
			},
			{
				name: "清明节",
				date: "2025-04-06",
				isOffDay: !0
			},
			{
				name: "劳动节",
				date: "2025-04-27",
				isOffDay: !1
			},
			{
				name: "劳动节",
				date: "2025-05-01",
				isOffDay: !0
			},
			{
				name: "劳动节",
				date: "2025-05-02",
				isOffDay: !0
			},
			{
				name: "劳动节",
				date: "2025-05-03",
				isOffDay: !0
			},
			{
				name: "劳动节",
				date: "2025-05-04",
				isOffDay: !0
			},
			{
				name: "劳动节",
				date: "2025-05-05",
				isOffDay: !0
			},
			{
				name: "端午节",
				date: "2025-05-31",
				isOffDay: !0
			},
			{
				name: "端午节",
				date: "2025-06-01",
				isOffDay: !0
			},
			{
				name: "端午节",
				date: "2025-06-02",
				isOffDay: !0
			},
			{
				name: "国庆节、中秋节",
				date: "2025-09-28",
				isOffDay: !1
			},
			{
				name: "国庆节、中秋节",
				date: "2025-10-01",
				isOffDay: !0
			},
			{
				name: "国庆节、中秋节",
				date: "2025-10-02",
				isOffDay: !0
			},
			{
				name: "国庆节、中秋节",
				date: "2025-10-03",
				isOffDay: !0
			},
			{
				name: "国庆节、中秋节",
				date: "2025-10-04",
				isOffDay: !0
			},
			{
				name: "国庆节、中秋节",
				date: "2025-10-05",
				isOffDay: !0
			},
			{
				name: "国庆节、中秋节",
				date: "2025-10-06",
				isOffDay: !0
			},
			{
				name: "国庆节、中秋节",
				date: "2025-10-07",
				isOffDay: !0
			},
			{
				name: "国庆节、中秋节",
				date: "2025-10-08",
				isOffDay: !0
			},
			{
				name: "国庆节、中秋节",
				date: "2025-10-11",
				isOffDay: !1
			}
		]
	},
	2026: {
		$schema: "https://raw.githubusercontent.com/NateScarlet/holiday-cn/master/schema.json",
		$id: "https://raw.githubusercontent.com/NateScarlet/holiday-cn/master/2026.json",
		year: 2026,
		papers: ["https://www.gov.cn/zhengce/zhengceku/202511/content_7047091.htm"],
		days: [
			{
				name: "元旦",
				date: "2026-01-01",
				isOffDay: !0
			},
			{
				name: "元旦",
				date: "2026-01-02",
				isOffDay: !0
			},
			{
				name: "元旦",
				date: "2026-01-03",
				isOffDay: !0
			},
			{
				name: "元旦",
				date: "2026-01-04",
				isOffDay: !1
			},
			{
				name: "春节",
				date: "2026-02-14",
				isOffDay: !1
			},
			{
				name: "春节",
				date: "2026-02-15",
				isOffDay: !0
			},
			{
				name: "春节",
				date: "2026-02-16",
				isOffDay: !0
			},
			{
				name: "春节",
				date: "2026-02-17",
				isOffDay: !0
			},
			{
				name: "春节",
				date: "2026-02-18",
				isOffDay: !0
			},
			{
				name: "春节",
				date: "2026-02-19",
				isOffDay: !0
			},
			{
				name: "春节",
				date: "2026-02-20",
				isOffDay: !0
			},
			{
				name: "春节",
				date: "2026-02-21",
				isOffDay: !0
			},
			{
				name: "春节",
				date: "2026-02-22",
				isOffDay: !0
			},
			{
				name: "春节",
				date: "2026-02-23",
				isOffDay: !0
			},
			{
				name: "春节",
				date: "2026-02-28",
				isOffDay: !1
			},
			{
				name: "清明节",
				date: "2026-04-04",
				isOffDay: !0
			},
			{
				name: "清明节",
				date: "2026-04-05",
				isOffDay: !0
			},
			{
				name: "清明节",
				date: "2026-04-06",
				isOffDay: !0
			},
			{
				name: "劳动节",
				date: "2026-05-01",
				isOffDay: !0
			},
			{
				name: "劳动节",
				date: "2026-05-02",
				isOffDay: !0
			},
			{
				name: "劳动节",
				date: "2026-05-03",
				isOffDay: !0
			},
			{
				name: "劳动节",
				date: "2026-05-04",
				isOffDay: !0
			},
			{
				name: "劳动节",
				date: "2026-05-05",
				isOffDay: !0
			},
			{
				name: "劳动节",
				date: "2026-05-09",
				isOffDay: !1
			},
			{
				name: "端午节",
				date: "2026-06-19",
				isOffDay: !0
			},
			{
				name: "端午节",
				date: "2026-06-20",
				isOffDay: !0
			},
			{
				name: "端午节",
				date: "2026-06-21",
				isOffDay: !0
			},
			{
				name: "国庆节",
				date: "2026-09-20",
				isOffDay: !1
			},
			{
				name: "中秋节",
				date: "2026-09-25",
				isOffDay: !0
			},
			{
				name: "中秋节",
				date: "2026-09-26",
				isOffDay: !0
			},
			{
				name: "中秋节",
				date: "2026-09-27",
				isOffDay: !0
			},
			{
				name: "国庆节",
				date: "2026-10-01",
				isOffDay: !0
			},
			{
				name: "国庆节",
				date: "2026-10-02",
				isOffDay: !0
			},
			{
				name: "国庆节",
				date: "2026-10-03",
				isOffDay: !0
			},
			{
				name: "国庆节",
				date: "2026-10-04",
				isOffDay: !0
			},
			{
				name: "国庆节",
				date: "2026-10-05",
				isOffDay: !0
			},
			{
				name: "国庆节",
				date: "2026-10-06",
				isOffDay: !0
			},
			{
				name: "国庆节",
				date: "2026-10-07",
				isOffDay: !0
			},
			{
				name: "国庆节",
				date: "2026-10-10",
				isOffDay: !1
			}
		]
	},
	2027: {
		$schema: "https://raw.githubusercontent.com/NateScarlet/holiday-cn/master/schema.json",
		$id: "https://raw.githubusercontent.com/NateScarlet/holiday-cn/master/2027.json",
		year: 2027,
		papers: [],
		days: []
	}
};
function o_(e) {
	return e.days.filter((e) => e.isOffDay).map((e) => ({
		date: e.date,
		label: e.name
	}));
}
async function s_(e, t, n) {
	let r = `${i_}/${t}.json`;
	try {
		let t = await e.request(r, {
			method: "GET",
			timeoutMs: 15e3,
			signal: n
		});
		if (!t.ok) throw Error(`HTTP ${t.status}`);
		return {
			holidays: o_(await t.json()),
			source: "remote"
		};
	} catch (e) {
		n.throwIfAborted();
		let r = a_[t];
		return r ? {
			holidays: o_(r),
			source: "bundled"
		} : (console.warn(`[calendar-holidays] No holiday-cn data for ${t}`, e), {
			holidays: [],
			source: "unavailable"
		});
	}
}
async function c_(e, t, n) {
	let r = await Promise.all(t.map(async (t) => [t, await s_(e, t, n)]));
	return {
		byYear: Object.fromEntries(r.map(([e, t]) => [e, t.holidays])),
		sourceByYear: Object.fromEntries(r.map(([e, t]) => [e, t.source]))
	};
}
// packages/plugins/calendar-holidays/src/holiday-sync.ts
var l_ = "calendars", u_ = /* @__PURE__ */ new WeakMap(), d_ = 216e5;
function f_(e) {
	if (e === null) return {};
	if (typeof e != "object" || Array.isArray(e)) throw Error("Invalid holiday cache");
	for (let t of Object.values(e)) {
		if (!t || typeof t != "object" || !t.years || typeof t.years != "object" || Array.isArray(t.years)) throw Error("Invalid holiday cache");
		if (t.requestId !== void 0 && typeof t.requestId != "string") throw Error("Invalid holiday request");
		for (let [e, n] of Object.entries(t.years)) {
			if (!/^\d{4}$/.test(e) || !n || ![
				"remote",
				"bundled",
				"cached",
				"unavailable"
			].includes(n.source) || !Array.isArray(n.holidays)) throw Error("Invalid holiday year");
			for (let t of n.holidays) {
				if (typeof t.date != "string" || !/^\d{4}-\d{2}-\d{2}$/.test(t.date) || t.date.slice(0, 4) !== e || typeof t.label != "string") throw Error("Invalid holiday");
				um(t.date);
			}
		}
	}
	return e;
}
function p_(e, t) {
	let n = u_.get(e)?.snapshot[t];
	if (!n) return;
	let r = Object.values(n.years);
	return {
		holidays: r.flatMap((e) => e.holidays).sort((e, t) => e.date.localeCompare(t.date)),
		syncedAt: Math.max(0, ...r.map((e) => e.syncedAt ?? 0)),
		sourceByYear: Object.fromEntries(Object.entries(n.years).map(([e, t]) => [e, t.source]))
	};
}
function m_(e, t, n = Date.now()) {
	return e ? t.every((t) => e.years[t]?.source === "remote") ? !1 : !e.lastAttemptedAt || n - e.lastAttemptedAt >= d_ : !0;
}
function h_() {
	return new DOMException("Holiday sync cancelled", "AbortError");
}
function g_(e) {
	return e instanceof Error && e.name === "AbortError";
}
var __ = class {
	ctx;
	snapshot = uh({});
	readGeneration = 0;
	reading;
	contribution;
	pruneGeneration = 0;
	tasks = /* @__PURE__ */ new Map();
	constructor(e) {
		this.ctx = e;
	}
	load() {
		let e = ++this.readGeneration;
		return this.reading = this.ctx.storage.get(l_).then((t) => {
			if (this.ctx.signal.aborted) return;
			if (e !== this.readGeneration) return this.reading;
			let n = f_(t);
			for (let [e, t] of this.tasks) t.claimed && n[e]?.requestId !== t.requestId && t.controller.abort();
			this.publish(n);
		}), this.reading;
	}
	publish(e) {
		if (this.ctx.signal.aborted) return;
		this.snapshot = uh(e);
		let t = this.snapshot, n = this.contribution;
		this.contribution = this.ctx.registerSlot("calendar.holidays", {
			id: "holiday-calendar",
			getHolidays: (e) => Object.values(t[e.id]?.years ?? {}).flatMap((e) => e.holidays)
		}), n?.dispose();
	}
	async prune() {
		let e = ++this.pruneGeneration, t = await this.ctx.query.listTimetables();
		if (this.ctx.signal.aborted || e !== this.pruneGeneration) return;
		let n = new Set(t.map((e) => e.id));
		for (let [e, t] of this.tasks) n.has(e) || (t.controller.abort(), this.tasks.delete(e));
		Object.keys(this.snapshot).every((e) => n.has(e)) || (await this.ctx.storage.updateJson(l_, (t) => e === this.pruneGeneration ? Object.fromEntries(Object.entries(f_(t)).filter(([e]) => n.has(e))) : f_(t)), await this.load());
	}
	async sync(e, t) {
		this.ctx.signal.throwIfAborted();
		let n = e.id, r = oh(e.academicConfig);
		if (!t && !m_(this.snapshot[n], r)) return !1;
		this.tasks.get(n)?.controller.abort();
		let i = new AbortController(), a = AbortSignal.any([i.signal, this.ctx.signal]), o = crypto.randomUUID(), s = {
			controller: i,
			requestId: o,
			claimed: !1
		};
		this.tasks.set(n, s);
		try {
			await this.ctx.storage.updateJson(l_, (e) => {
				a.throwIfAborted();
				let t = f_(e);
				return {
					...t,
					[n]: {
						...t[n],
						years: { ...t[n]?.years },
						requestId: o
					}
				};
			}), s.claimed = !0, a.throwIfAborted();
			let e = await c_(this.ctx.service(sh), r, a);
			if (a.throwIfAborted(), !await this.ctx.query.getTimetable(n)) throw h_();
			let t = !1;
			if (await this.ctx.storage.updateJson(l_, (i) => {
				let s = f_(i);
				a.throwIfAborted();
				let c = s[n];
				if (c?.requestId !== o) return s;
				let l = { ...c.years };
				for (let t of r) {
					let n = e.sourceByYear[t];
					n === "unavailable" && l[t] || (l[t] = {
						holidays: e.byYear[t],
						source: n,
						...n === "remote" ? { syncedAt: Date.now() } : {}
					});
				}
				if (!r.some((e) => l[e]?.source !== "unavailable")) throw Error(`No holiday data available for years: ${r.join(", ")}`);
				return t = !0, f_({
					...s,
					[n]: {
						...c,
						years: l,
						lastAttemptedAt: Date.now()
					}
				});
			}), a.throwIfAborted(), !t || (await this.load(), a.throwIfAborted(), this.snapshot[n]?.requestId !== o)) throw h_();
			return !0;
		} finally {
			this.tasks.get(n)?.controller === i && this.tasks.delete(n);
		}
	}
};
async function e1(e) {
	let t = new __(e);
	u_.set(e, t), e.storage.onKeyChanged(l_, () => t.load()), e.on("plugin:loaded", ({ pluginId: n }) => n === e.pluginId ? t.prune() : void 0), e.on("timetables:updated", () => t.prune()), e.addDisposable({ dispose() {
		u_.delete(e);
	} }), await t.load();
}
async function t1(e, t = {}) {
	let n = e.state.currentTimetable;
	if (!n) throw Error("No active timetable");
	let r = u_.get(e);
	if (!r) throw Error("Holiday plugin is not active");
	return r.sync(n, t.force ?? !1);
}
// packages/plugins/calendar-holidays/src/HolidayCalendarScreen.svelte
var n1 = /* @__PURE__ */ X("<p class=\"text-body-small text-amber-700 dark:text-amber-300\"> </p>"), r1 = /* @__PURE__ */ X("<p class=\"text-body-medium py-6 text-center text-on-surface-variant\"> </p>"), i1 = /* @__PURE__ */ X("<li class=\"py-3\"><span class=\"text-body-medium text-on-surface\"> </span></li>"), a1 = /* @__PURE__ */ X("<ul class=\"divide-y divide-outline/10\"></ul>"), o1 = /* @__PURE__ */ X("<div class=\"mt-3 flex flex-col gap-4\"></div>"), s1 = /* @__PURE__ */ X("<p class=\"text-body-small text-error\"> </p>"), c1 = /* @__PURE__ */ X("<section class=\"ui-section-surface ui-section-surface--comfortable\"><div class=\"ui-section-stack\"><p class=\"text-body-medium text-on-surface-variant\"> </p> <button type=\"button\" class=\"ui-btn ui-btn-filled ui-btn-block\"> </button> <!> <div class=\"flex items-center justify-between gap-3\"><a class=\"text-body-small shrink-0 text-primary\" href=\"https://github.com/NateScarlet/holiday-cn\" target=\"_blank\" rel=\"noreferrer\"> </a> <p class=\"text-body-small text-supporting text-right text-on-surface-variant\"> </p></div></div></section> <section class=\"ui-section-surface ui-section-surface--comfortable\"><h3 class=\"text-title-small text-on-surface\"> </h3> <!></section> <!>", 1);
ac(["click"]);
// packages/plugins/calendar-holidays/bundle/entry.ts
var l1 = function(e = {}) {
	return ph({
		id: r_,
		messages: n_,
		nameKey: "plugin.name",
		descriptionKey: "plugin.description",
		category: "tool",
		toolGroup: "utility",
		order: 45,
		author: "Chronos",
		homepage: "https://github.com/NateScarlet/holiday-cn",
		allowedDomains: ["fastly.jsdelivr.net", "raw.githubusercontent.com"],
		async apply(t, n) {
			await e1(t), dh(t, n, {
				id: r_,
				titleKey: "screen.title",
				component: e.screenComponent,
				mineItem: {
					id: "holiday-calendar",
					sectionId: "data-sync",
					titleKey: "mine.title",
					href: `/plugins/${r_}`,
					icon: "event",
					iconTone: "secondary",
					order: 25
				}
			});
		}
	});
}({ screenComponent: function(e) {
	return {
		[lh]: !0,
		mount(t, n, r) {
			let i = !1, a = nm({ ...n }), o = function(e, t) {
				return of(e, t);
			}(e_, {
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
						let n = cf.get(e);
						return n ? (cf.delete(e), n(t)) : Promise.resolve();
					}(o).catch((e) => console.error("[MountableSvelteHost] unmount failed:", e));
				}
			};
		}
	};
}(function(e, t) {
	tn(t, !0);
	let n = /* @__PURE__ */ _i(!1), r = /* @__PURE__ */ _i(null), i = /* @__PURE__ */ ln(() => mh(t.controller.snapshot)), a = /* @__PURE__ */ ln(() => Y(i).current.currentTimetable), o = /* @__PURE__ */ ln(() => (Y(i).current.calendarRevision, Y(a) ? p_(t.context, Y(a).id) : void 0)), s = /* @__PURE__ */ ln(() => Y(a) && Y(o) ? ah(Y(o).holidays, Y(a).academicConfig) : []), c = /* @__PURE__ */ ln(() => p(Y(s))), l = /* @__PURE__ */ ln(() => !!Y(o)?.syncedAt), u = /* @__PURE__ */ ln(() => function(e) {
		return e ? [
			"bundled",
			"cached",
			"unavailable"
		].flatMap((t) => {
			let n = Object.entries(e).filter(([, e]) => e === t).map(([e]) => e).sort();
			return n.length > 0 ? [f(d[t], { years: n.join("、") })] : [];
		}) : [];
	}(Y(o)?.sourceByYear)), d = {
		bundled: "screen.sync.source.bundled",
		cached: "screen.sync.source.cached",
		unavailable: "screen.sync.source.unavailable"
	};
	function f(e, n) {
		return Y(i).current.slotVersion, t_(t.controller, r_, n_, e, n);
	}
	function p(e) {
		let t = /* @__PURE__ */ new Map();
		for (let n of e) {
			let e = n.date.slice(0, 7), r = t.get(e) ?? [];
			r.push(n), t.set(e, r);
		}
		return [...t.entries()].map(([e, t]) => ({
			key: e,
			items: t
		}));
	}
	function m(e, t) {
		let n = (/* @__PURE__ */ new Date(`${e.date}T12:00:00`)).toLocaleDateString(t, { weekday: "short" });
		return f("screen.list.row", {
			date: fm(e.date),
			label: e.label,
			weekday: n
		});
	}
	function h(e) {
		if (!e) return f("screen.sync.never");
		let t = new Date(e), n = String(t.getHours()).padStart(2, "0"), r = String(t.getMinutes()).padStart(2, "0");
		return f("screen.sync.last", { time: `${fm(th(t))} ${n}:${r}` });
	}
	async function g() {
		if (!Y(a)) na(r, ca(f("screen.error.noTimetable")));
		else {
			na(n, !0), na(r, null);
			try {
				if (!await t1(t.context, { force: !0 }) || t.context.signal.aborted) return;
				t.context.actions.notify(f("screen.notify.synced"), "info");
			} catch (e) {
				if (g_(e) || t.context.signal.aborted) return;
				na(r, ca(e instanceof Error ? e.message : f("screen.error.syncFailed")));
			} finally {
				na(n, !1);
			}
		}
	}
	gg(e, {
		children: (e, t) => {
			var d = c1(), p = ga(d), _ = F(p), v = F(_), y = I(v, !0), b = L(v, 2), x = I(b, !0), ee = L(b, 2);
			sp(ee, 16, () => Y(u), (e) => e, (e, t) => {
				var n = n1(), r = I(n, !0);
				R(() => Q(r, t)), Z(e, n);
			});
			var S = L(ee, 2), C = F(S), te = I(C, !0), w = I(L(C, 2), !0);
			O(S), O(_), O(p);
			var ne = L(p, 2), re = F(ne), ie = I(re, !0), ae = L(re, 2), oe = (e) => {
				var t = r1(), n = I(t, !0);
				R((e) => Q(n, e), [() => Y(o)?.holidays.length ? f("screen.list.empty") : f("screen.list.emptyHint")]), Z(e, t);
			}, se = (e) => {
				var t = o1();
				sp(t, 21, () => Y(c), (e) => e.key, (e, t) => {
					var n = a1();
					sp(n, 21, () => Y(t).items, (e) => e.date, (e, t) => {
						var n = i1(), r = I(F(n), !0);
						O(n), R((e) => Q(r, e), [() => m(Y(t), ng(Y(i).current.locale))]), Z(e, n);
					}), O(n), Z(e, n);
				}), O(t), Z(e, t);
			};
			ff(ae, (e) => {
				Y(s).length === 0 ? e(oe) : e(se, -1);
			}), O(ne);
			var ce = L(ne, 2), le = (e) => {
				var t = s1(), n = I(t, !0);
				R(() => Q(n, Y(r))), Z(e, t);
			};
			ff(ce, (e) => {
				Y(r) && e(le);
			}), R((e, t, r, i, o) => {
				Q(y, e), _p(b, "disabled", Y(n) || !Y(a)), Q(x, t), Q(te, r), Q(w, i), Q(ie, o);
			}, [
				() => f("screen.intro.body"),
				() => Y(n) ? f("screen.sync.syncing") : Y(l) ? f("screen.sync.resync") : f("screen.sync.action"),
				() => f("screen.intro.source"),
				() => h(Y(o)?.syncedAt),
				() => f("screen.list.heading")
			]), ud("click", b, g), Z(e, d);
		},
		$$slots: { default: !0 }
	}), nn();
}) });
export { l1 as default };
