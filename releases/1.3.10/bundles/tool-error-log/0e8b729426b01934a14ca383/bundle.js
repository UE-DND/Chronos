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
var _ = 1 << 24, v = 2048, y = 4096, b = 8192, x = 16384, ee = 32768, S = 1 << 25, C = 65536, te = 1 << 19, w = 1 << 28, ne = 1 << 20, re = 1 << 21, ie = 1 << 22, T = 1 << 23, ae = 1 << 26, oe = Symbol("$state"), se = Symbol("component"), ce = Symbol("legacy props"), le = Symbol("attributes"), ue = Symbol("class"), de = Symbol("style"), fe = Symbol("text");
globalThis.document?.contentType;
function pe(e) {
	console.warn("https://svelte.dev/e/hydration_mismatch");
}
function me(e) {
	console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/hydration.js
var E = !1;
function he(e) {
	E = e;
}
var ge = !1;
function _e(e) {
	ge = e;
}
var D;
function O(t) {
	if (t === null) throw pe(), e;
	return D = t;
}
function et() {
	return O(/* @__PURE__ */ I(D));
}
function k(t) {
	if (E) {
		if (/* @__PURE__ */ I(D) !== null) throw pe(), e;
		D = t;
	}
}
function tt(e = 1) {
	if (E) {
		for (var t = e, n = D; t--;) n = /* @__PURE__ */ I(n);
		D = n;
	}
}
function nt(e = !0) {
	for (var t = 0, n = D;;) {
		if (ao(n) === 8) {
			var r = fo(n) ?? "";
			if (r === "]") {
				if (t === 0) return n;
				--t;
			} else (r === "[" || r === "[!" || r.startsWith("[?") || r[0] === "[" && !isNaN(Number(r.slice(1)))) && (t += 1);
		}
		var i = /* @__PURE__ */ I(n);
		e && uo(n), n = i;
	}
}
function rt(t) {
	if (!t || ao(t) !== 8) throw pe(), e;
	return fo(t) ?? "";
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/reactivity/equality.js
function it(e) {
	return e === this.v;
}
function at(e, t) {
	return e == e ? e !== t || typeof e == "object" && !!e || typeof e == "function" : t == t;
}
function ot(e) {
	return !at(e, this.v);
}
function st(e) {
	throw Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function ct(e) {
	throw Error("https://svelte.dev/e/invalid_bundler_config");
}
function lt(e) {
	throw Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/task.js
var ut = [];
function dt() {
	var e = ut;
	ut = [], function(e) {
		for (var t = 0; t < e.length; t++) e[t]();
	}(e);
}
function ft(e) {
	if (ut.length === 0 && !or) {
		var t = ut;
		queueMicrotask(() => {
			t === ut && dt();
		});
	}
	ut.push(e);
}
function pt() {
	for (; ut.length > 0;) dt();
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/reactivity/status.js
var mt = ~(v | y);
function A(e, t) {
	e.f = e.f & mt | t;
}
function ht(e) {
	e.f & 512 || e.edges === null ? A(e, 0) : A(e, y);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/shared/context.js
function gt(e) {
	let t = e.p;
	for (; t !== null && t.c === null;) t = t.p;
	return t?.c ?? null;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/context.js
var j = null;
function _t(e) {
	j = e;
}
function en(e, t = !1, n) {
	j = {
		p: j,
		i: !1,
		c: null,
		e: null,
		s: e,
		x: null,
		r: G,
		l: null
	};
}
function tn(e) {
	var t = j, n = t.e;
	if (n !== null) {
		t.e = null;
		for (var r of n) ns(r);
	}
	return e !== void 0 && (t.x = e), t.i = !0, j = t.p, nn(e);
}
function nn(e = {}) {
	return o(e, se, { value: !0 }), e;
}
function rn() {
	return !0;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/custom-renderer/state.js
var an = null;
function on(e) {
	for (; e.merged !== null;) e = e.merged;
	return e;
}
/*#__NO_SIDE_EFFECTS__*/
function sn(e) {
	var n = 2 | v;
	return G !== null && (G.f |= te), {
		ctx: j,
		deps: null,
		dv: null,
		edges: null,
		effects: null,
		equals: it,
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
function cn(e) {
	let t = /* @__PURE__ */ sn(e);
	return pc(t), t;
}
/*#__NO_SIDE_EFFECTS__*/
function ln(e) {
	let t = /* @__PURE__ */ sn(e);
	return t.equals = ot, t;
}
function un(e) {
	var t = e.effects;
	if (t !== null) {
		e.effects = null;
		for (var n = 0; n < t.length; n += 1) B(t[n]);
	}
}
function dn(e) {
	var n = G, r = e.parent;
	if (!V && r !== null && e.v !== t && r.f & 24576) return console.warn("https://svelte.dev/e/derived_inert"), ht(e), e.v;
	fc(r);
	try {
		return un(e), nu(e);
	} finally {
		fc(n);
	}
}
function fn(e) {
	if (_l(e)) {
		var t = F?.records, n = t?.get(e), r = n === void 0 ? null : hl(e);
		if (n !== void 0 && fl(n.deps, n.dv, r)) {
			if (gl(r)) return;
			t.delete(e), cu(e, n);
		} else dn(e);
	}
}
function pn(e) {
	return e;
}
function mn(e) {
	if (e.effects !== null) for (let t of e.effects) t.teardown && t.fn !== null && mu(t);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/reactivity/batch.js
var hn = null, gn = null, M = null, _n = null, N = null;
function er(e) {
	N = e;
}
function tr(e) {
	var t = N = {
		reverted_values: new Map(N?.reverted_values),
		derived_cache: null,
		parent: N
	};
	for (let [n, r] of e ?? []) t.reverted_values.set(n, r);
	return t;
}
function nr(e, t) {
	for (var n = N; n !== null; n = n.parent) {
		var r = n.reverted_values;
		if (t !== void 0) {
			var i = r.get(e);
			if (i === void 0 || i.v === rr(e)) continue;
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
var P = null;
function rr(e) {
	return (P?.get(e) ?? e).v;
}
var ir = null, F = null, ar = null, or = !1, sr = null, cr = null, lr = 0, ur = 0;
function dr() {
	return ++ur;
}
var fr = 1, pr = null, mr = 0, hr = [], gr = [], _r = class e {
	id = fr++;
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
		gn === null ? hn = gn = this : (gn.next = this, this.prev = gn), gn = this;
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
		if (M = _n = this, this.#n !== null && this.#r.length > 0) {
			for (let e of this.#r) {
				var t = this.#n.get(e) ?? 0;
				t <= 1 ? this.#n.delete(e) : this.#n.set(e, t - 1);
			}
			this.#r.length = 0;
		}
		if (N?.derived_cache?.clear(), this.started = !0, pr = this.id, this.#a !== null) {
			for (let [e, t] of this.#a) this.#x(e, t);
			this.#a.clear();
		}
		this.activate();
		var n = sr = [], r = [], i = cr = [];
		for (mr + 1; this.#o.length > 0;) {
			lr++ > 1e3 && (this.#C(), ti());
			var a = ++mr, o = this.#d(a);
			hr.push(o), gr.push(a);
			try {
				for (let e = 0; e < o.length; e++) {
					var s = o[e];
					s.f & 16384 || this.#m(s, n, r, a);
				}
			} catch (e) {
				let t = this.#l();
				if (t) this.#y(r), this.#y(n), this.#y(this.#o), this.#y(i);
				else {
					for (let e of this.#o) A(e, 0);
					for (let e of i) A(e, 0);
				}
				this.#o = [];
				for (let e of o) mi(e, 0);
				throw t || this.discard(), e;
			} finally {
				hr.pop(), gr.pop();
			}
			if (this.#o.length > 0) {
				for (let e of r) this.#o.push(e);
				for (let e of n) this.#o.push(e);
				r.length = 0, n.length = 0;
			}
		}
		if (M = null, i.length > 0) {
			var c = e.ensure();
			for (let e of i) e.f & 6144 && c.schedule(e, y);
		}
		if (cr = sr = null, this.merge_requests !== null && this.merge_requests.size > 0) {
			let e = Array.from(this.merge_requests, on).filter((e) => e !== this && e.linked && !e.is_fork).sort((e, t) => e.id - t.id);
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
		var p = ni, m = ri;
		try {
			ni = !0, si(n, si(r));
		} finally {
			ni = p, ri = m;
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
			r !== 0 && (this.#v(n, n.dv === null ? y : r), A(n, 0));
		}
	}
	capture(e, n, r, i = !1, a = null) {
		var o = this.previous.get(e), s = ci(this, e);
		o === void 0 && ((o = s?.previous.get(e)) !== void 0 || e.v === t && e.f & 4194306 || (o = {
			v: e.v,
			wv: e.wv,
			e: (e.f & T) !== 0,
			assigned: (e.f & ae) !== 0
		}), o !== void 0 && this.previous.set(e, o)), V ? nr(e) : o !== void 0 && (N?.reverted_values.set(e, o), N?.derived_cache?.clear());
		var c = {
			v: n,
			wv: r ? e.wv : ul(),
			e: i,
			assigned: !!(e.f & 2),
			async: (e.f & ie) !== 0
		};
		this.current.set(e, c), ni && (ri ??= /* @__PURE__ */ new Set()).add(e), P?.set(e, c), r && cl(), ir?.delete(e), !this.is_fork && s !== null && s.previous.set(e, c), !this.is_fork && !r && s === null && li(e, c), r || (ur++, this.mark(e, v, a));
	}
	deactivate() {
		M = _n = F = null;
	}
	flush() {
		var e = tr(this.previous);
		try {
			this.#f();
		} finally {
			lr = 0, cr = sr = ar = null, N = e.parent, this.deactivate();
		}
	}
	discard() {
		this.#b(this.#t), this.#C(), this.#i?.resolve();
	}
	commit_writes() {}
	increment(e) {}
	decrement(e) {}
	oncommit(e) {
		(this.#e ??= /* @__PURE__ */ new Map()).set(e, ai?.size ? ai : null);
	}
	ondiscard(e) {
		(this.#t ??= /* @__PURE__ */ new Map()).set(e, ai?.size ? ai : null);
	}
	#b(e) {
		e !== null && e.size !== 0 && (td(() => {
			for (let [n, r] of e) if (r === null) n(this);
			else {
				var t = tr();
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
		return (this.#i ??= g()).promise;
	}
	static ensure() {
		if (M === null) {
			let t = M = new e();
			_n === null && !or && ft(() => {
				t.started || t.flush();
			});
		}
		return M;
	}
	activate() {
		M = this, F = this, pr !== this.id && (pr = null);
	}
	with_view(e) {
		return F === this ? e() : pi(() => (this.activate(), e()));
	}
	get_record(e) {
		return this.records?.get(e);
	}
	mark(e, t, n = null) {
		var r = e.reactions;
		if (r !== null) for (var i = rn(), a = r.length, o = 0; o < a; o++) {
			var s = r[o], c = s.f;
			if (i || s !== G) {
				var l = (c & v) === 0;
				if (rs && c & 131072) {
					if (!this.is_fork) {
						l && A(s, t);
						var u = s;
						ui.size === 0 && ft(di), ui.set(u, this);
					}
				} else if (c & 2) {
					l && A(s, t);
					var d = s;
					ir?.delete(d), d.mv !== ur && (d.mv = ur, this.mark(d, y, n));
				} else if (l) {
					var f = s;
					c & 16 && ii !== null && (A(f, t), ii.add(f)), n === null ? this.schedule(f, t) : (A(f, t), n.push(f));
				}
			}
		}
	}
	schedule(e, t) {
		ar = e, _n === this || !this.started && !this.is_fork && e === H || !this.started && !this.is_fork && this.prev === null && this.next === null && F === null ? this.#x(e, t) : (e.f & 2097152 || (t = y), this.#v(e, t));
	}
	#x(e, t) {
		e.f & 2048 || A(e, t), this.#o.push(e);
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
			e === null ? hn = t : e.next = t, t === null ? gn = e : t.prev = e, this.linked = !1, this.#S();
		}
	}
};
function ei(e) {
	var t = or, n = F === M ? null : F;
	or = !0;
	try {
		var r;
		for (e && (ei(), r = e());;) {
			if (pt(), M === null) return r;
			M.flush();
		}
	} finally {
		or = t, F = n;
	}
}
function ti() {
	try {
		st();
	} catch (e) {
		ho(e, ar);
	}
}
var ni = !1, ri = null, ii = null, ai = null;
function oi(e) {
	if ((e.f & 32772) != 4) return !1;
	for (var t = e.b; t !== null; t = t.parent) if (t.is_pending) return t.defer_effect(e), !0;
	return !1;
}
function si(e, t = null) {
	var n = e.length;
	if (n === 0) return t;
	for (var r = 0; r < n;) {
		var i = e[r++];
		if (!(i.f & 24576) && !M?.is_skipped(i) && !oi(i) && _l(i)) {
			ii = /* @__PURE__ */ new Set();
			var a = hc;
			if (mu(i), i.edges === null && i.first === null && i.nodes === null && i.teardown === null && i.ac === null && ms(i), ii?.size > 0) {
				var o = N;
				t !== null && tr(t);
				var s = ai;
				ai = new Map(t);
				try {
					for (let e of ii) {
						if (e.f & 24576 || M?.is_skipped(e)) continue;
						let t = [e], n = e.parent;
						for (; n !== null;) ii.has(n) && (ii.delete(n), t.push(n)), n = n.parent;
						for (let e = t.length - 1; e >= 0; e--) {
							let n = t[e];
							n.f & 24576 || M?.is_skipped(n) || mu(n);
						}
					}
				} finally {
					ai = s, ii?.clear(), N = o;
				}
			}
			if (hc !== a && M !== null && ri !== null) for (let e of ri) {
				var c = M.current.get(e);
				c !== void 0 && c.wv > a && (t ??= /* @__PURE__ */ new Map()).set(e, c);
			}
		}
		ri?.clear();
	}
	return ii = null, t;
}
function ci(e, t) {
	for (var n = e.next; n !== null && (n.is_fork || !n.current.has(t));) n = n.next;
	return n;
}
function li(e, t) {
	cl(), e.v = t.v, e.wv = t.wv, e.f = t.e ? e.f | T : e.f & ~T, e.f & 2 && (e.f |= ae, ht(e));
}
var ui = /* @__PURE__ */ new Map();
function di() {
	(function(e) {
		return ei(e);
	})(() => {
		let e = ui;
		ui = /* @__PURE__ */ new Map();
		for (let [t, n] of e) {
			let e = fi.get(t);
			t.f & 16384 || !(t.f & 10240) && (t.f & 4096 || A(t, y), _l(t) === !1) || ia(e);
		}
	});
}
var fi = /* @__PURE__ */ new WeakMap();
function pi(e) {
	var t = F;
	F = null;
	try {
		return e();
	} finally {
		F = t;
	}
}
function mi(e, t) {
	if (!(t !== 0 && e.f & 32 && e.wv < t)) {
		A(e, 0);
		for (var n = e.first; n !== null;) mi(n, t), n = n.next;
	}
}
function hi(e, t) {
	return {
		f: 0,
		v: e,
		reactions: null,
		equals: it,
		rv: 0,
		wv: 0
	};
}
/*#__NO_SIDE_EFFECTS__*/
function gi(e, t) {
	let n = hi(e, t);
	return pc(n), n;
}
/*#__NO_SIDE_EFFECTS__*/
function _i(e, t = !1, n = !0) {
	let r = hi(e);
	return t || (r.equals = ot), r;
}
function ea(e) {
	if (H !== null) {
		var t = H.f;
		(t & 131072 || !U && t & 4194322) && rn() && (K === null || !K.has(e)) && function(e) {
			throw Error("https://svelte.dev/e/state_unsafe_mutation");
		}();
	}
}
function ta(e, t) {
	return ea(e), na(e, t);
}
function na(e, t) {
	return ra(e, t, cr);
}
function ra(e, t, n = null) {
	var r = e.equals(t) && !(e.f & 8388608), i = P?.get(e);
	if (!r || i !== void 0 && (i.e || !e.equals.call(i, t))) {
		var a = _r.ensure();
		(e.f & 67110914) == 2050 && dn(e), a.capture(e, t, r, !1, n), rn() && G !== null && !(G.f & 6240) && function(e) {
			dc !== null && (J ??= []).push(e);
		}(e);
	} else V && nr(e);
	return t;
}
function ia(e) {
	ea(e), aa(e);
}
function aa(e) {
	na(e, e.v + 1);
}
function oa(e) {
	return ((V && e.wv <= cc ? N?.reverted_values.get(e) : void 0) ?? P?.get(e) ?? e).v;
}
function sa(e) {
	if (typeof e != "object" || !e || oe in e || se in e) return e;
	let r = d(e);
	if (r !== l && r !== u) return e;
	var i = /* @__PURE__ */ new Map(), a = n(e), o = /* @__PURE__ */ gi(0), c = null, m = nl, h = (e) => {
		if (nl === m) return e();
		var t = H, n = nl;
		W(null), rl(m);
		var r = e();
		return W(t), rl(n), r;
	}, g = e;
	a && i.set("length", /* @__PURE__ */ gi(e.length, c));
	var _ = (e, n) => h(() => {
		var e = n?.writable ? n.value : t, r = /* @__PURE__ */ gi(e, c);
		try {
			r.v = sa(e);
		} catch {}
		return r;
	});
	return new Proxy(g, {
		defineProperty(e, t, n) {
			"value" in n && n.configurable !== !1 && n.enumerable !== !1 && n.writable !== !1 || function(e) {
				throw Error("https://svelte.dev/e/state_descriptors_fixed");
			}(), ea(o);
			var r = i.get(t);
			return r === void 0 ? h(() => {
				var e = /* @__PURE__ */ gi(n.value, c);
				return i.set(t, e), e;
			}) : na(r, sa(n.value)), !0;
		},
		deleteProperty(e, n) {
			ea(o);
			var r = i.get(n);
			if (r === void 0) {
				var a = s(e, n);
				if (a === void 0) return !0;
				r = _(n, a), i.set(n, r);
			} else if (rr(r) === t) return V && nr(r, o), !0;
			return na(r, t), aa(o), !0;
		},
		get(n, a, o) {
			if (a === oe) return e;
			var l = i.get(a);
			if (l === void 0) {
				var u = a in n, d = u ? s(n, a) : void 0;
				(!u || d?.writable || !d && H !== null) && (l = h(() => /* @__PURE__ */ gi(d ? sa(n[a]) : t, c)), i.set(a, l));
			}
			if (l !== void 0) {
				var f = X(l);
				return f === t ? Reflect.get(r, a, o) : f;
			}
			return Reflect.get(n, a, o);
		},
		getOwnPropertyDescriptor(e, n) {
			this.has?.(e, n);
			var r = Reflect.getOwnPropertyDescriptor(e, n), a = i.get(n);
			if (a === void 0 && r === void 0 && H !== null && (a = _(n, r), i.set(n, a)), a !== void 0) {
				var o = X(a);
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
			if (n === oe) return !0;
			var a = i.get(n), o = a === void 0 && Reflect.has(e, n);
			return a !== void 0 || (G !== null || H !== null) && (!o || s(e, n)?.writable) ? (a === void 0 && (a = h(() => /* @__PURE__ */ gi(o ? sa(e[n]) : t, c)), i.set(n, a)), X(a) !== t || n in r) : o;
		},
		set(e, n, c, u) {
			ea(o);
			var d = i.get(n), p = s(e, n), m = d === void 0 ? p !== void 0 : rr(d) !== t;
			if (!m && p === void 0 && n in e && (!(s(r, n) ?? s(l, n))?.writable || !f(e))) return !0;
			if (a && n === "length") for (var g = c; g < rr(d); g += 1) {
				var v = i.get(g + "");
				v === void 0 && g in e && (v = _(g + "", s(e, g)), i.set(g + "", v)), v !== void 0 && na(v, t);
			}
			if (d === void 0) (!m || p?.writable) && (d = _(n, p), na(d, sa(c)), i.set(n, d));
			else {
				var y = h(() => sa(c));
				na(d, y);
			}
			if (p?.set && p.set.call(u, c), !m) {
				if (a && typeof n == "string" && function(e) {
					var t = e >>> 0;
					return t !== 0xffffffff && String(t) === e;
				}(n)) {
					var b = i.get("length"), x = Number(n);
					x >= rr(b) && na(b, x + 1);
				}
				aa(o);
			}
			return !0;
		},
		ownKeys(e) {
			X(o);
			var n = Reflect.ownKeys(e).filter((e) => {
				var n = i.get(e);
				return n === void 0 || oa(n) !== t;
			});
			for (var [r, a] of i) oa(a) !== t && !p.call(e, r) && n.push(r);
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
var ca, la = ct, ua = ct;
function da() {
	return document.createTextNode("");
}
function fa() {
	return document.createTextNode("");
}
/*@__NO_SIDE_EFFECTS__*/
function pa(e) {
	return la.call(e);
}
/*@__NO_SIDE_EFFECTS__*/
function I(e) {
	return ua.call(e);
}
function L(e, t) {
	if (!E) return /* @__PURE__ */ pa(e);
	var n = /* @__PURE__ */ pa(D);
	if (n === null) n = R(D, da());
	else if (t && ao(n) !== 3) {
		var r = da();
		return lo(n, r), O(r), r;
	}
	return t && io(n), O(n), n;
}
function ma(e, t = !1) {
	if (!E) {
		var n = /* @__PURE__ */ pa(e);
		return n instanceof Comment && fo(n) === "" ? /* @__PURE__ */ I(n) : n;
	}
	if (t) {
		if (ao(D) !== 3) {
			var r = da();
			return D && lo(D, r), O(r), r;
		}
		io(D);
	}
	return D;
}
function ha(e, t = !1) {
	if (!E) return /* @__PURE__ */ pa(e);
	var n = L(e, t);
	return k(e), n;
}
function ga(e, t = 1, n = !1) {
	let r = E ? D : e;
	for (var i; t--;) i = r, r = /* @__PURE__ */ I(r);
	if (!E) return r;
	if (n) {
		if (ao(r) !== 3) {
			var a = da();
			return r === null ? i && function(e, t) {
				e.after(t);
			}(i, a) : lo(r, a), O(a), a;
		}
		io(r);
	}
	return O(r), r;
}
function _a() {
	return ai !== null && (G.f & ee) !== 0;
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
	return e.nodeName;
}
function so(e) {
	return e.lastChild;
}
function co(e) {
	return e.parentNode;
}
function R(e, t) {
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
		ctx: j,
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
		r: an
	}, i = r;
	if (e & 4) sr === null ? _r.ensure().schedule(r, v) : sr.push(r);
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
	if (!H && t & 32 && j !== null && !j.i) {
		var n = j;
		(n.e ??= []).push(e);
	} else return ns(e);
}
function ns(e) {
	return _o(4, e);
}
var rs = !1;
function is(e) {
	_r.ensure();
	let t = _o(64 | te, e);
	return (e = {}) => new Promise((n) => {
		e.outro ? hs(t, () => {
			B(t), n(void 0);
		}) : (B(t), n(void 0));
	});
}
function as(e, t = 0) {
	return _o(t, e);
}
function os(e, t = [], n = [], r = []) {
	(function(e, t, n, r) {
		r(t.map(rn() ? sn : ln));
	})(r, t, n, (t) => {
		_o(0, () => {
			e(...t.map(X));
		});
	});
}
function ss(e, t = 0) {
	return _o(16 | t, e);
}
function cs(e, t = 0) {
	return _o(_ | t, e);
}
function z(e) {
	return _o(32 | te, e);
}
function ls(e) {
	var t = e.teardown;
	if (t !== null) {
		e.teardown = null;
		let n = V, r = cc, i = N, a = H;
		lc(!0), W(null);
		try {
			t.call(null);
		} catch (t) {
			ho(t, e.parent);
		} finally {
			lc(n, r), er(i), W(a);
		}
	}
}
function us(e, t = !1, n = null) {
	var r = n === null ? e.first : n.next;
	for (n === null && (e.first = e.last = null); r !== null;) {
		var i = r.next;
		r.f & 64 ? (n !== null && ms(r), fs(r)) : B(r, t), r = i;
	}
}
function ds(e) {
	for (var t = e.first; t !== null;) {
		var n = t.next;
		t.f & 64 ? (ms(t), fs(t)) : t.f & 32 || B(t), t = n;
	}
}
function fs(e) {
	e.parent = e.prev = e.next = null, function(e) {
		for (let t = gr.length - 1; t >= 0; t--) e.wv >= gr[t] && hr[t].push(e);
	}(e);
}
function B(e, t = !0) {
	var n = !1;
	try {
		t && e.nodes !== null && e.nodes.end !== null && (ps(e.nodes.start, e.nodes.end), n = !0), e.f |= S, us(e, t && !n), pu(e);
		var r = e.nodes && e.nodes.t;
		if (r !== null) for (let e of r) e.stop();
		ls(e);
	} finally {}
	e.f ^= S, e.f |= x;
	var i = e.parent;
	i !== null && i.first !== null && ms(e), e.next = e.prev = e.teardown = e.ctx = e.deps = e.dv = e.edges = e.fn = e.nodes = e.ac = e.b = e.r = null;
}
function ps(e, t) {
	for (; e !== null;) {
		var n = e === t ? null : /* @__PURE__ */ I(e);
		uo(e), e = n;
	}
}
function ms(e) {
	var t = e.parent, n = e.prev, r = e.next;
	n !== null && (n.next = r), r !== null && (r.prev = n), t !== null && (t.first === e && (t.first = r), t.last === e && (t.last = n)), e.prev = e.next = null;
}
function hs(e, t, n = !0) {
	var r = [];
	e.f |= 256, gs(e, r, !0);
	var i = () => {
		n && B(e), t && t();
	}, a = r.length;
	if (a > 0) {
		var o = N, s = () => {
			if (!--a) {
				var e = N;
				try {
					o && (o.derived_cache?.clear(), er(o)), i();
				} finally {
					o && er(e);
				}
			}
		};
		for (var c of r) c.out(s);
	} else i();
}
function gs(e, t, n) {
	if (!(e.f & 8192)) {
		e.f ^= b;
		var r = e.nodes && e.nodes.t;
		if (r !== null) for (let e of r) (e.is_global || n) && t.push(e);
		for (var i = e.first; i !== null;) {
			var a = i.next;
			if (!(i.f & 268435520)) {
				var o = !!(i.f & 65536) || !!(i.f & 32) && !!(e.f & 16);
				gs(i, t, o ? n : !1);
			}
			i = a;
		}
	}
}
function _s(e) {
	if (e.f & 8448) {
		var t = (e.f & w) === 0;
		t && (e.f &= -257), ec(e, !0, t);
	}
}
function ec(e, t, n) {
	e.f &= ~b, e.f & 6144 && _r.ensure().schedule(e, y);
	for (var r = e.first; r !== null;) {
		var i = r.next, a = !!(r.f & 65536) || !!(r.f & 32);
		r.f & 268435776 || ec(r, a ? t : !1, n), r = i;
	}
	var o = e.nodes && e.nodes.t;
	if (n && o !== null) for (let e of o) (e.is_global || t) && e.in();
}
function tc(e, t) {
	if (e.nodes) try {
		for (var n = e.nodes.start, r = e.nodes.end; n !== null;) {
			var i = n === r ? null : /* @__PURE__ */ I(n);
			R(t, n), n = i;
		}
	} finally {}
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/legacy.js
var nc = null, rc = /* @__PURE__ */ new Set(), ic = /* @__PURE__ */ new Set(), ac = null;
function oc(e) {
	for (var t = 0; t < e.length; t++) rc.add(e[t]);
	for (var n of ic) n(e);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/elements/bindings/shared.js
function sc(e) {
	var t = H, n = G;
	W(null), fc(null);
	try {
		return e();
	} finally {
		W(t), fc(n);
	}
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/runtime.js
var V = !1, cc = 0;
function lc(e, t = hc) {
	V = e, cc = t;
}
var uc = {
	v: void 0,
	wv: 0,
	e: !1,
	assigned: !1
}, H = null, dc = null, U = !1;
function W(e) {
	H = e;
}
var G = null;
function fc(e) {
	G = e;
}
var K = null;
function pc(e) {
	H !== null && (H.f & 2097152 || H.f & 2) && (K ??= /* @__PURE__ */ new Set()).add(e);
}
var q = null, mc = null, J = null, hc = 1, gc = [], Y = 1, _c = 1;
function el() {
	return _c - Y - (q === null ? 0 : q.length);
}
var tl = 0, nl = 0;
function rl(e) {
	nl = e;
}
var il = 0, al = null, ol = 0, sl = 0;
function cl() {
	(il !== 0 || P !== null) && (al?.clear(), sl++, ol = dr());
}
function ll() {
	il = 0, al = null;
}
function ul(e = !1) {
	return e || cl(), ++hc;
}
function dl(e) {
	return P === null ? (e.f & 2 && fn(e), e.wv) : e.f & 2 ? pn(e).wv : (P.get(e) ?? e).wv;
}
function fl(e, t, n = null) {
	if (e !== null) {
		il !== 0 && P !== null && (il += t.length) > 1e5 && (al ??= /* @__PURE__ */ new Map());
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
			if (P === null ? fn(a) : o = pn(a), gl(n)) return !1;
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
	return !!(e.f & 4194320) && F?.get_record(e) || e;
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
		if (il !== 0 && (t & 514) == 2 && P === null) {
			var o = e, s = ol;
			if (o.mv === s) return !1;
			if (!fl(i, a, n)) return !0;
			s === ol && !gl(n) && (o.mv = s);
		} else if (!fl(i, a, n)) return !0;
	}
	return gl(n) || t & 512 && A(e, 0), !1;
}
function eu(e, t, n, r = v) {
	var i = e.reactions;
	if (i !== null && !(K !== null && K.has(e))) for (var a = 0; a < i.length; a++) {
		var o = i[a];
		if (o.f & 2) {
			var s = o;
			if (s.mv === n) continue;
			s.mv = n, eu(s, t, n, y);
		} else t === o && _r.ensure().schedule(t, r);
	}
}
var tu = null;
function nu(e) {
	var t = q, n = Y, r = mc, i = J, a = H, o = dc, s = K, c = j, l = U, u = nl, d = e.f, f = e.deps;
	Y = _c, J = mc = q = null, H = d & 96 ? null : e, K = null, dc = e, _t(e.ctx), U = !1, nl = ++tl;
	var p = tu;
	tu = null;
	try {
		e.f |= re;
		var m = (0, e.fn)();
		if (e.f |= ee, iu(e, d, m, !1), J !== null && rn() && !U && _c > Y && !(e.f & 6146)) for (var h = dr(), g = 0; g < J.length; g++) eu(J[g], e, h);
		return J !== null && a !== null && a === o && a !== e && (i === null ? i = J : i.push(...J)), m;
	} catch (t) {
		var _ = t;
		try {
			_ = mo(t);
		} finally {
			iu(e, d, _, _ === t);
		}
		return _;
	} finally {
		tu?.signal, q !== null && ru(q, q.length), f !== null && ru(f, el()), e.f ^= re, _c = Y, Y = n, q = t, mc = r, J = i, H = a, dc = o, K = s, _t(c), U = l, nl = u, tu = p;
	}
}
function ru(e, t) {
	if (Y === 1) for (let n = 0; n < t; n++) e[n].rv = 0;
	else for (let n = t - 1; n >= 0; n--) e[n].rv = gc.pop();
}
function iu(e, t, n, r) {
	var i = e.deps, a = _c - Y, o = e.dv;
	if (!(e.f & 16384)) {
		if (t & 2 && V) gu(i, a, t, n, r);
		else if (t & 2 && P === null && hn !== null && hn.next !== null && su(e, t), q === null && P === null && o !== null && a === i?.length && e.edges === i && !(t & 4194320)) {
			for (var s = 0; s < a; s++) o[s] = i[s].wv;
			o.length !== a && (o.length = a), t & 2 && au(e, n, r);
		} else ou(e, t, a, n, r);
	}
}
function au(e, t, n) {
	var r = e.f & ~ae;
	(n || r & 8388608 || !e.equals(t)) && (e.v = t, e.wv = ul(!0), r = n ? r | T : r & ~T), e.f = r, ht(e);
}
function ou(e, t, n, r, a) {
	var o = !(t & 4194304) && (t & 32784) != 32784 ? !1 : F !== null && F === M, s = e.deps, c = s, l = el();
	(q !== null || l !== s?.length) && (c = l === 0 ? q : s.slice(0, l).concat(q ?? []));
	var u = (!o && P === null ? e.dv : mc) ?? [];
	if (P === null) for (var d = 0; d < n; d++) u[d] = c[d].wv;
	else for (d = 0; d < n; d++) {
		var f = c[d];
		f.f & 2 ? u[d] ??= -1 : u[d] = (P.get(f) ?? f).wv;
	}
	if (P !== null && t & 2) {
		var p = e, m = P.get(p);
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
		if (h) for (var y = hn; y !== null; y = y.next) for (f of y.records?.get(e)?.deps ?? []) v.add(f);
		var b = h ? Array.from(v) : c;
		for (f of _ ?? []) v.delete(f) || fu(e, f);
		if (g) for (f of v) (f.reactions ??= []).push(e);
		e.edges = b;
	}
	if (o) {
		var x = F;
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
	} else e.deps = c, e.dv = u, t & 2 && (au(e, r, a), F?.records?.delete(e));
}
function su(e, t) {
	var n = e.dv;
	if (!(n === null || n.length === 0 || t & 67108864)) for (var r, i = hn; i !== null; i = i.next) i !== F && !i.records?.has(e) && (r ??= {
		deps: e.deps,
		dv: n.slice(),
		v: e.v,
		wv: e.wv,
		e: (t & T) !== 0
	}, (i.records ??= /* @__PURE__ */ new Map()).set(e, r));
}
function cu(e, t) {
	if (e.deps = t.deps, e.dv = e.f & 2 ? t.dv.slice() : t.dv, e.f & 2) {
		var n = e;
		n.v = t.v, n.wv = t.wv, n.f = (t.e ? n.f | T : n.f & ~T) & ~ae, ht(n);
	}
	e.ac = t.ac ?? null, t.ac = null;
}
function lu(e) {
	for (var t = hn; t !== null; t = t.next) if (t.records?.has(e)) return !0;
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
		c.f & 512 && (c.f ^= 512, ir?.delete(c)), c.v !== t && ht(c), function(e) {
			if (e.effects !== null) for (let t of e.effects) (t.teardown || t.f & 0x8000000) && (t.teardown?.(), t.fn !== null && (t.teardown = h), pu(t), us(t));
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
		A(e, 0);
		var n = G;
		G = e;
		try {
			if (t & 16777232 ? ds(e) : us(e), ls(e), e.f & 16384) return;
			var r = nu(e);
			e.teardown = typeof r == "function" ? r : null, t & 96 || (e.wv = hc);
		} finally {
			G = n;
		}
	}
}
function X(e) {
	var t = e.f, n = !!(t & 2), r = !1;
	nc?.add(e);
	var a = null, o = !1;
	if (H !== null && !U && !(G !== null && G.f & 16384) && (K === null || !K.has(e))) {
		r = n && !(e.f & 512) && !!(H.f & 512);
		var s = H.deps;
		if (H.f & 2097152) e.rv < Y && (Y !== 1 && gc.push(e.rv), e.rv = _c++, q === null ? (s === null || s[e.rv - Y] !== e) && (q = [e]) : q.push(e)), o = !0;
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
			p && (il = 1, ol = dr());
			try {
				P === null ? fn(d) : u = pn(d);
			} finally {
				p && ll(), r && (mn(d), hu(d));
			}
		} else P === null ? fn(d) : u = pn(d);
		if (u !== void 0 && o) {
			var m = e.rv - Y, h = mc ??= Array(m + 1), g = h[m];
			g === void 0 ? h[m] = u.wv : g !== u.wv && (h[m] = -1);
		}
	} else P !== null && (u = P.get(e));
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
	if (e.f |= 512, e.edges !== null) for (let t of e.edges) du(t, e), t.f & 2 && !(t.f & 512) && (mn(t), hu(t));
}
function gu(e, t, n, r, i) {
	for (var a = 0, o = el(), s = 0; s < t; s++) {
		var c = s < o ? e[s] : q[s - o];
		a = Math.max(a, ed(c));
	}
	uc = {
		v: r,
		wv: a,
		e: i,
		assigned: (n & ae) !== 0
	};
}
function _u(e) {
	var t = e.wv > cc ? void 0 : N?.reverted_values.get(e);
	if (!(e.f & 2)) return t;
	var n = e, r = (N ?? tr()).derived_cache ??= /* @__PURE__ */ new Map(), i = r.get(n);
	if (i !== void 0) return i;
	var a = t ?? P?.get(n), o = a === void 0 ? (n.f & ae) !== 0 : a.assigned, s = a === void 0 && !o ? n.dv : null, c = n.deps ?? [], l = o || s !== null, u = s?.length ?? c.length;
	a ??= {
		v: n.v,
		wv: n.wv,
		e: (n.f & T) !== 0,
		assigned: (n.f & ae) !== 0
	};
	for (var d = 0; l && d < u; d++) {
		var f = ed(c[d]);
		l = s === null ? f <= a.wv : f === s[d];
	}
	return l ? i = a : (dn(n), i = uc, a.wv < i.wv && !a.e && !i.e && n.equals.call(a, i.v) && (i.wv = a.wv)), r.set(n, i), i;
}
function ed(e) {
	return (_u(e) ?? P?.get(e) ?? e).wv;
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
		if (oe in e) rd(e);
		else if (!Array.isArray(e)) for (let t in e) {
			let n = e[t];
			typeof n == "object" && n && oe in n && rd(n);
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
	var i = an != null;
	function a(...e) {
		if (i) return sc(() => n?.apply(this, e));
		var a = e[0];
		if (r.capture || hd.call(t, a), r.capture || a[sd] !== t) return sc(() => n?.call(this, a));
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
			if (ac !== null && i === "reset") for (let t of [e, Node.prototype.getRootNode.call(e)]) Node.prototype.addEventListener.call(t, i, ac, !0);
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
	return n(a(rc)), ic.add(n), () => {
		for (var r of t) for (let t of [e, document]) {
			var i = dd.get(t), a = i.get(r);
			--a == 0 ? (Node.prototype.removeEventListener.call(t, r, hd), i.delete(r), i.size === 0 && dd.delete(t)) : i.set(r, a);
		}
		ic.delete(n);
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
			W(null), fc(null);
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
				s = null, e[od] = t, delete e.currentTarget, W(f), fc(p);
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
function Z(e, t) {
	var n = !!(t & 1), r, i = !e.startsWith("<!>");
	return () => {
		if (E) return _d(D, null), D;
		r === void 0 && (r = function(e) {
			var t, n = eo("template");
			return function(e, t) {
				e.innerHTML = t;
			}(n, (t = e.replaceAll("<!>", "<!---->"), gd?.createHTML(t) ?? t)), n.content;
		}(i ? e : "<!>" + e), n || (r = /* @__PURE__ */ pa(r)));
		var t = function(e, t) {
			return document.importNode(e, t);
		}(r, !0);
		return n ? _d(/* @__PURE__ */ pa(t), so(t)) : _d(t, t), t;
	};
}
function ef() {
	if (E) return _d(D, null), D;
	var e = to(), t = no(""), n = fa();
	return R(e, t), R(e, n), _d(t, n), e;
}
function Q(e, t) {
	if (E) {
		var n = G;
		n.f & 32768 && n.nodes.end !== null || (n.nodes.end = D), et();
	} else e !== null && lo(e, t);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/reactivity/create-subscriber.js
function tf(e) {
	let t = 0, n = hi(0), r;
	return () => {
		es() && (X(n), as(() => (t === 0 && (r = td(() => e(() => ia(n)))), t += 1, () => {
			ft(() => {
				--t === 0 && (r?.(), r = void 0, ia(n));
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
	#t = E ? D : null;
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
		}, this.parent = G.b, this.transform_error = r ?? this.parent?.transform_error ?? ((e) => e), this.#i = ss(() => {
			if (E) {
				let e = rt(this.#t);
				if (et(), e.startsWith("[?")) {
					let t = JSON.parse(e.slice(2));
					this.#d(t);
				} else this.#u();
			} else this.#m();
		}, nf), E && (this.#e = D);
	}
	#u() {
		var e = E;
		try {
			this.#a = z(() => this.#r(this.#e));
		} catch (t) {
			e && he(!0), this.error(t);
		}
	}
	#d(e) {
		let t = td(() => this.#n.failed), { reset: n, invoke_onerror: r } = this.#f(e);
		ft(r), t && (this.#s = z(() => {
			t(this.#e, () => e, () => n);
		}));
	}
	#f(e) {
		var t = !1, n = !1;
		let r = () => {
			this.#p() || (t ? me() : (t = !0, n && lt(), this.#s !== null && hs(this.#s, () => {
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
			}), _r.ensure();
		} catch (e) {
			this.error(e);
		}
	}
	defer_effect(e) {
		this.#l.push(e);
	}
	#h(e) {
		var t = G, n = H, r = j;
		fc(this.#i), W(this.#i), _t(this.#i.ctx);
		try {
			return _r.ensure().with_view(e);
		} finally {
			fc(t), W(n), _t(r);
		}
	}
	is_ready(e) {
		return e.is_boundary_ready(this.#a);
	}
	reveal() {
		if (this.is_pending = !1, this.#o && hs(this.#o, () => {
			this.#o = null;
		}), this.#c) try {
			lo(this.#e, this.#c), this.#c = null;
		} finally {}
	}
	queue_effects(e) {
		for (let t of this.#l) A(t, v), e.push(t);
		this.#l.length = 0;
	}
	update_effect_pending(e) {}
	error(t) {
		if (t === e || !rf || !td(() => this.#n.onerror || this.#n.failed)) throw t;
		this.#g(t);
	}
	#g(e) {
		if (!rf) return;
		this.#a &&= (B(this.#a), null), this.#o &&= (B(this.#o), null), this.#s &&= (B(this.#s), null), E && (O(this.#t), tt(), O(nt()));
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
		ft(() => {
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
function of(e, t) {
	var n = t == null ? "" : typeof t == "object" ? `${t}` : t;
	n !== (e[fe] ??= fo(e)) && (e[fe] = n, function(e, t) {
		e.nodeValue = t;
	}(e, `${n}`));
}
function sf(e, t) {
	var n = ge;
	_e(!1);
	try {
		return cf(e, t);
	} finally {
		_e(n);
	}
}
function cf(t, { target: n, anchor: r, props: i = {}, events: a, context: o, intro: s = !0, transformError: c, renderer: l }) {
	var u = void 0, d = is(() => {
		var s = r ?? R(n, fa());
		new af(s, { pending: () => {} }, (n) => {
			en({});
			var r = j;
			if (o && (r.c = o), a && (i.$$events = a), E && _d(n, null), u = t(n, i) || nn(), E && (G.nodes.end = D, D === null || ao(D) !== 8 || fo(D) !== "]")) throw pe(), e;
			tn();
		}, c);
		var d = l ? null : fd(n);
		return () => {
			if (d?.(), s !== r) {
				var e = co(s);
				e && function(e, t) {
					return e.removeChild(t);
				}(e, s);
			}
		};
	});
	return lf.set(u, d), u;
}
var lf = /* @__PURE__ */ new WeakMap(), uf = class {
	anchor;
	#e = /* @__PURE__ */ new Map();
	#t = /* @__PURE__ */ new Map();
	#n = /* @__PURE__ */ new Map();
	#r = /* @__PURE__ */ new Set();
	#i = !0;
	#a = null;
	#o = null;
	constructor(e, t = !0) {
		this.anchor = e, this.#i = t, this.#a = an;
	}
	#s(e, t) {
		if (this.#e.has(t)) {
			if (e && t.is_skipped(e)) A(e, v), this.#c(t);
			else try {
				var n = this.#e.get(t), r = this.#t.get(n);
				if (r) _s(r), this.#r.delete(n);
				else {
					var i = this.#n.get(n);
					i && (this.#t.set(n, i.effect), this.#n.delete(n), uo(so(i.fragment)), lo(this.anchor, i.fragment), r = i.effect, r.f &= ~w, _s(r));
				}
				this.#c(t);
				for (let [e, t] of this.#t) {
					if (e === n || this.#r.has(e)) continue;
					let i = () => {
						if (Array.from(this.#e.values()).includes(e)) {
							var n = to();
							tc(t, n), t.f |= w, _s(t), R(n, fa()), this.#n.set(e, {
								effect: t,
								fragment: n
							});
						} else B(t);
						this.#r.delete(e), this.#t.delete(e);
					};
					this.#i || !r ? (this.#r.add(e), hs(t, i, !1)) : i();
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
		var n = M, r = _a();
		if (t && !this.#t.has(e) && !this.#n.has(e)) {
			if (r) {
				var i = to(), a = fa();
				R(i, a);
				var o = z(() => t(a));
				o.f |= w, n.unskip_new_effect(o), this.#n.set(e, {
					effect: o,
					fragment: i
				});
			} else this.#t.set(e, z(() => t(this.anchor)));
		}
		if (this.#e.set(n, e), E && (this.anchor = D), r) {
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
function df(e, t, ...n) {
	var r = new uf(e);
	ss(() => {
		let e = t() ?? null;
		r.ensure(e, e && ((t) => e(t, ...n)));
	}, C);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/attachments/index.js
function ff(e, t = h) {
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
			return A(t, 0), t.teardown = e, t;
		}(i);
	};
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/blocks/if.js
function pf(e, t, n = !1) {
	var r;
	E && (r = D, et());
	var i = new uf(e);
	function a(e, t) {
		if (E) {
			var n = rt(r);
			if (e !== parseInt(n.substring(1))) {
				var a = nt();
				O(a), i.anchor = a, he(!1), i.ensure(e, t), he(!0);
				return;
			}
		}
		i.ensure(e, t);
	}
	ss(() => {
		var e = !1;
		t((t, n = 0) => {
			e = !0, a(n, t);
		}), e || a(-1, null);
	}, n ? C : 0);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/shared/attributes.js
function mf(e) {
	return typeof e == "object" ? gf(e) : e ?? "";
}
var hf = /[ \t\n\r\f\v\u00a0\ufeff]+/;
function gf(e) {
	var t = [], r = /* @__PURE__ */ new Map();
	function i(e) {
		var n = t.length;
		if (t.push(e), !hf.test(e)) {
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
				else if (u === !1) for (var d of l.split(hf)) {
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
function _f(e, t) {
	for (var n = 0; (n = e.indexOf(t, n)) >= 0;) {
		var r = n + t.length;
		if ((n === 0 || hf.test(e[n - 1])) && (r === e.length || hf.test(e[r]))) {
			if (r === e.length) return e.substring(0, n - 1);
			e = e.substring(0, n) + e.substring(r + 1);
		} else n = r;
	}
	return e;
}
function ep(e, t, n) {
	var r = e == null ? "" : "" + e;
	if (t && (r = r ? r + " " + t : t), n) for (var i of Object.keys(n)) n[i] ? r = r ? r + " " + i : i : r.length && (r = _f(r, i));
	return r === "" ? null : r;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/blocks/each.js
function tp(e, t, n) {
	for (var r = [], i = t.length, o, s = 0; s < i; s++) {
		let n = t[s];
		hs(n, () => {
			if (o) {
				if (o.pending.delete(n), o.done.add(n), o.pending.size === 0) {
					var t = e.outrogroups;
					rp(e, a(o.done)), t.delete(o), t.size === 0 && (e.outrogroups = null);
				}
			} else r.push(n);
		}, !1);
	}
	if (r.length === i) {
		var c = n !== null && e.pending.size === 0;
		if (c) {
			var l = n, u = co(l);
			(function(e) {
				e.textContent = "";
			})(u), R(u, l), e.items.clear();
		}
		rp(e, t, !c);
	} else {
		o = {
			pending: new Set(t),
			done: new Set(r)
		};
		for (let e of r) o.pending.delete(e);
		(e.outrogroups ??= /* @__PURE__ */ new Set()).add(o);
	}
}
function np(e) {
	var t = /* @__PURE__ */ new Set();
	for (let n of e.pending.values()) for (let r of n) t.add(e.items.get(r).e);
	return t;
}
function rp(e, t, n = !0) {
	for (var r = e.pending.size > 0 ? np(e) : void 0, i = 0; i < t.length; i++) {
		var a = t[i];
		r?.has(a) ? (a.f |= w, tc(a, to()), _s(a), a !== e.effect.last && ($(e, a.prev, a.next), $(e, e.effect.last, a), $(e, a, null))) : B(t[i], n);
	}
}
function ip(e, t) {
	if (e.outrogroups !== null) {
		for (let n of e.outrogroups) if (n.pending.has(t) || n.done.has(t)) return !0;
	}
	return !1;
}
var ap = /* @__PURE__ */ new WeakMap(), op = {};
function sp() {
	var e = ap.get(an ?? op);
	if (e) return e;
	var t = fa();
	return ap.set(an ?? op, t), t;
}
function cp(e, t, r, i, o, s = null) {
	var c = e, l = /* @__PURE__ */ new Map();
	if (t & 4) {
		var u = e;
		c = E ? O(/* @__PURE__ */ pa(u)) : R(u, fa());
	}
	E && et();
	var d = null, f = /* @__PURE__ */ ln(() => {
		var e = r();
		return n(e) ? e : e == null ? [] : a(e);
	}), p = /* @__PURE__ */ new Map(), m = 0;
	function h(e) {
		if (!(v.effect.f & 16384)) {
			try {
				if (v.pending.delete(e), m === 1) return;
				var n = X(f);
				v.fallback = d, up(v, n, c, t, i), d !== null && (n.length === 0 ? d.f & 268435456 ? (d.f ^= w, fp(d, null, c)) : _s(d) : hs(d, () => {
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
				!(e ??= np(v)).has(t) && !ip(v, t) && B(t);
			}
			t = n;
		}
	}
	var v = {
		effect: ss(() => {
			var e = ++m === 1, n = X(f), a = n.length;
			let u = !1;
			E && rt(c) === "[!" != (a === 0) && (c = nt(), O(c), he(!1), u = !0);
			for (var _ = /* @__PURE__ */ new Set(), v = M, y = _a() || !1, b = 0; b < a; b += 1) {
				E && ao(D) === 8 && fo(D) === "]" && (c = D, u = !0, he(!1));
				var x = n[b], ee = i(x, b), S = e ? null : l.get(ee);
				S ? (S.v && ra(S.v, x), S.i && ra(S.i, b), y && v.unskip_effect(S.e)) : (S = dp(l, e ? c : sp(), x, ee, b, o, t, r), e || (S.e.f |= w), y && v.unskip_new_effect(S.e), l.set(ee, S)), _.add(ee);
			}
			if (a === 0 && s && !d && (e ? d = z(() => s(c)) : (d = z(() => s(sp())), d.f |= w, y && v.unskip_new_effect(d))), y && d !== null && (a === 0 ? v.unskip_effect(d) : v.skip_effect(d)), a > _.size && function(e) {
				throw Error("https://svelte.dev/e/each_key_duplicate");
			}({
				a: "",
				b: "",
				value: ""
			}), E && a > 0 && O(nt()), !e || y) {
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
			u && he(!0), X(f);
		}),
		flags: t,
		items: l,
		pending: p,
		outrogroups: null,
		fallback: d
	};
	E && (c = D);
}
function lp(e) {
	for (; e !== null && !(e.f & 32);) e = e.next;
	return e;
}
function up(e, t, n, r, i) {
	var o = !!(r & 8), s = t.length, c = e.items, l = lp(e.effect.first), u, d = null, f, p = [], m = [], h, g, _, v;
	if (o) for (v = 0; v < s; v += 1) h = t[v], g = i(h, v), (_ = c.get(g).e).f & 268435456 || (_.nodes?.a?.measure(), (f ??= /* @__PURE__ */ new Set()).add(_));
	for (v = 0; v < s; v += 1) {
		if (h = t[v], g = i(h, v), _ = c.get(g).e, e.outrogroups !== null) for (let t of e.outrogroups) t.pending.delete(_), t.done.delete(_);
		if (_.f & 8192 && (_s(_), o && (_.nodes?.a?.unfix(), (f ??= /* @__PURE__ */ new Set()).delete(_))), _.f & 268435456) {
			if (_.f ^= w, o && _.nodes?.a?.unfix(), _ === l) fp(_, null, n), _s(_);
			else {
				var y = d ? d.next : l;
				_ === e.effect.last && (e.effect.last = _.prev), _.prev && (_.prev.next = _.next), _.next && (_.next.prev = _.prev), $(e, d, _), $(e, _, y), fp(_, y, n), _s(_), d = _, p = [], m = [], l = lp(d.next);
				continue;
			}
		}
		if (_ !== l) {
			if (u !== void 0 && u.has(_)) {
				if (p.length < m.length) {
					var b = m[0], x;
					d = b.prev;
					var ee = p[0], S = p[p.length - 1];
					for (x = 0; x < p.length; x += 1) fp(p[x], b, n);
					for (x = 0; x < m.length; x += 1) u.delete(m[x]);
					$(e, ee.prev, S.next), $(e, d, ee), $(e, S, b), l = b, d = S, --v, p = [], m = [];
				} else u.delete(_), fp(_, l, n), $(e, _.prev, _.next), $(e, _, d === null ? e.effect.first : d.next), $(e, d, _), d = _;
				continue;
			}
			for (p = [], m = []; l !== null && l !== _;) (u ??= /* @__PURE__ */ new Set()).add(l), m.push(l), l = lp(l.next);
			if (l === null) continue;
		}
		_.f & 268435456 || p.push(_), d = _, l = lp(_.next);
	}
	if (e.outrogroups !== null) {
		for (let t of e.outrogroups) t.pending.size === 0 && (rp(e, a(t.done)), e.outrogroups?.delete(t));
		e.outrogroups.size === 0 && (e.outrogroups = null);
	}
	if (l !== null || u !== void 0) {
		var C = [];
		if (u !== void 0) for (_ of u) _.f & 8192 || C.push(_);
		for (; l !== null;) !(l.f & 268443648) && l !== e.fallback && C.push(l), l = lp(l.next);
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
			tp(e, C, ne);
		}
	}
	o && ft(() => {
		if (f !== void 0) for (_ of f) _.nodes?.a?.apply();
	});
}
function dp(e, t, n, r, i, a, o, s) {
	var c = o & 1 ? o & 16 ? hi(n) : /* @__PURE__ */ _i(n, !1, !1) : null, l = o & 2 ? hi(i) : null;
	return {
		v: c,
		i: l,
		e: z(() => (a(t, c ?? n, l ?? i, s), () => {
			e.delete(r);
		}))
	};
}
function fp(e, t, n) {
	if (e.nodes) for (var r = e.nodes.start, i = e.nodes.end, a = t && !(t.f & 268435456) ? t.nodes.start : n; r !== null;) {
		var o = /* @__PURE__ */ I(r);
		if (lo(a, r), r === i) return;
		r = o;
	}
}
function $(e, t, n) {
	t === null ? e.effect.first = n : t.next = n, n === null ? e.effect.last = t : n.prev = t;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/blocks/svelte-component.js
function pp(e, t, n) {
	var r;
	E && (r = D, et());
	var i = new uf(e);
	ss(() => {
		var e = t() ?? null;
		if (E && rt(r) === "[" != (e !== null)) {
			var a = nt();
			O(a), i.anchor = a, he(!1), i.ensure(e, e && ((t) => n(t, e))), he(!0);
		} else i.ensure(e, e && ((t) => n(t, e)));
	}, C);
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/elements/attachments.js
function mp(e, t) {
	var n = void 0, r;
	cs(() => {
		n !== (n = t()) && (r &&= (B(r), null), n && (r = z(() => {
			(function(e) {
				return _o(4, e);
			})(() => n(e));
		})));
	});
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/elements/class.js
function hp(e, t, n, r, i, a) {
	var o = e[ue];
	if (E || o !== n || o === void 0) {
		var s = ep(n, r, a);
		E && s === function(e, t) {
			return e.getAttribute(t);
		}(e, "class") || (s == null ? function(e, t) {
			e.removeAttribute(t);
		}(e, "class") : t ? e.className = s : ro(e, "class", s)), e[ue] = n;
	} else if (a && i !== a) for (var c in a) {
		var l = !!a[c];
		(i == null || l !== !!i[c]) && po(e, c, l);
	}
	return a;
}
// node_modules/.pnpm/svelte@5.64.0/node_modules/svelte/src/internal/client/dom/elements/attributes.js
var gp = Symbol("is custom element"), _p = Symbol("is html");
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
		if (at(e, t) && (e = t, n)) {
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
		if (t === oe || t === ce) return !1;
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
	var i = !!(n & 8), a = !!(n & 16), o = r, c = !0, l = void 0, u = () => a ? (l ??= /* @__PURE__ */ sn(r), X(l)) : (c && (c = !1, o = a ? td(r) : r), o);
	let d;
	if (i) {
		var f = oe in e || ce in e;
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
	var _ = (n & 1 ? sn : ln)(h);
	i && X(_);
	var v = G;
	return (function(e, t) {
		if (arguments.length > 0) {
			let n = t ? X(_) : i ? sa(e) : e;
			return ta(_, n), o !== void 0 && (o = n), e;
		}
		return v.f & 16384 ? _.v : X(_);
	});
}
// packages/core/src/types/services.ts
function lm(e) {
	return { key: e };
}
var um = lm("analytics"), dm = lm("errorCapture");
// packages/core/src/i18n/i18n-catalog.ts
function fm(e, t) {
	return t ? e.replace(/\{(\w+)\}/g, (e, n) => {
		let r = t[n];
		return r == null ? `{${n}}` : typeof r == "string" || typeof r == "number" || typeof r == "boolean" ? String(r) : JSON.stringify(r);
	}) : e;
}
// packages/core/src/types/mountable.ts
var pm = Symbol.for("chronos.mountable");
// packages/core/src/analytics/plugin-analytics.ts
function mm(e, t, n) {
	let r = e.tryService(um);
	r && r.track(t, n);
}
// packages/core/src/plugin/define-chronos-plugin.ts
function hm(e, t, n) {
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
function gm(e, t, n = "zh-cn") {
	return e[n]?.[t] ?? e.en?.[t] ?? t;
}
function _m() {
	return "1.3.10";
}
function eh(e) {
	let t;
	return {
		id: e.id,
		name: () => t?.(e.nameKey) ?? gm(e.messages, e.nameKey),
		version: e.version ?? _m(),
		description: e.descriptionKey ? () => t?.(e.descriptionKey) ?? gm(e.messages, e.descriptionKey) : void 0,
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
function th(e) {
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
	if (ca === void 0) {
		ca = window;
		var e = Element.prototype, t = Node.prototype, n = Text.prototype;
		la = s(t, "firstChild").get, ua = s(t, "nextSibling").get, f(e) && (e[ue] = void 0, e[le] = null, e[de] = void 0, e.__e = void 0), f(n) && (n[fe] = void 0);
	}
})(), typeof window < "u" && ((globalThis.__svelte ??= {}).v ??= /* @__PURE__ */ new Set()).add("5");
// packages/ui-kit/src/overlay/history-overlay.ts
var nh = Symbol("overlay-lifecycle"), rh = class {
	#e;
	#t;
	constructor(e, t) {
		this.#e = e, this.#t = tf(t);
	}
	get current() {
		return this.#t(), this.#e();
	}
}, ih = /\(.+\)/, ah = /* @__PURE__ */ new Set([
	"all",
	"print",
	"screen",
	"and",
	"or",
	"not",
	"only"
]), oh = class extends rh {
	constructor(e, t) {
		let n = ih.test(e) || e.split(/[\s,]+/).some((e) => ah.has(e.toLowerCase())) ? e : `(${e})`, r = typeof window < "u" ? window.matchMedia(n) : null;
		super(() => r === null ? t ?? !1 : r.matches, (e) => {
			if (r !== null) return ld(r, "change", e);
		});
	}
}, sh = "__CHRONOS_NATIVE__";
function ch() {
	if (typeof window > "u") return null;
	let e = window[sh];
	return typeof e == "object" && e && typeof e.callNative == "function" ? e : null;
}
// packages/ui-kit/src/plugin-screen/PluginScreenFailure.svelte
var lh = /* @__PURE__ */ Z("<div class=\"flex flex-col items-center gap-3 p-4 text-center\"><p class=\"text-body-medium text-error\" role=\"alert\"> </p> <button type=\"button\" class=\"ui-btn ui-btn-outlined\"> </button></div>");
function uh(e, t) {
	en(t, !0);
	let n = (e, n) => t.controller?.translatePlugin("host-ui", e) ?? n;
	var r = lh(), i = L(r), a = ha(i, !0), o = ga(i, 2), s = ha(o, !0);
	k(r), os((e, t) => {
		of(a, e), of(s, t);
	}, [() => n("pluginScreen.failed", "Plugin screen failed to load"), () => n("pluginScreen.retry", "Reload")]), ud("click", o, function(...e) {
		t.retry?.apply(this, e);
	}), Q(e, r), tn();
}
oc(["click"]);
// packages/ui-kit/src/actions/scroll-reveal-scrollbar.ts
var dh = 900, fh = 24, ph = /* @__PURE__ */ new Set([
	"flex-1",
	"min-h-0",
	"h-full",
	"w-full",
	"mx-auto",
	"grow",
	"shrink-0"
]);
function mh(e) {
	let t = [], n = [];
	for (let r of e) (ph.has(r) || r.startsWith("max-w-") ? t : n).push(r);
	return {
		hostClasses: t,
		scrollClasses: n
	};
}
function hh(e, t, n, r = fh) {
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
function gh(e) {
	let t = e.parentNode;
	if (!t) return { destroy() {} };
	let n = document.createElement("div");
	n.className = "secondary-scroll-host";
	let { hostClasses: r, scrollClasses: i } = mh(e.classList);
	e.className = i.join(" "), n.classList.add(...r);
	let a = document.createElement("div");
	a.className = "secondary-scroll-thumb", a.setAttribute("aria-hidden", "true"), t.insertBefore(n, e), n.append(e, a);
	let o = !e.classList.contains("h-full");
	o && e.classList.add("h-full", "w-full");
	let s, c = () => {
		let t = hh(e.scrollTop, e.scrollHeight, e.clientHeight);
		a.style.display = t.visible ? "" : "none", t.visible && (a.style.height = `${t.height}px`, a.style.transform = `translateY(${t.offset}px)`);
	}, l = () => {
		n.classList.add("is-scrolling"), c(), clearTimeout(s), s = setTimeout(() => {
			n.classList.remove("is-scrolling"), s = void 0;
		}, dh);
	};
	e.addEventListener("scroll", l, { passive: !0 });
	let u = new ResizeObserver(c);
	return u.observe(e), c(), { destroy() {
		e.removeEventListener("scroll", l), u.disconnect(), clearTimeout(s), n.classList.remove("is-scrolling"), n.isConnected && (t.isConnected && t.insertBefore(e, n), n.remove()), e.classList.add(...r), o && e.classList.remove("h-full", "w-full");
	} };
}
// packages/ui-kit/src/plugin-screen/PluginScreenShell.svelte
var _h = /* @__PURE__ */ Z("<header><!></header>"), eg = /* @__PURE__ */ Z("<section><!></section>"), tg = /* @__PURE__ */ Z("<button type=\"button\"> </button>"), ng = /* @__PURE__ */ Z("<div class=\"bottom-bar plugin-bottom-actions\"><div class=\"mx-auto flex h-full w-full max-w-lg items-center gap-3\"></div></div>"), rg = /* @__PURE__ */ Z("<div class=\"flex h-full min-h-0 flex-1 flex-col overflow-hidden\"><!> <div><div><!> <!></div></div> <!></div>");
function ig(e, t) {
	en(t, !0);
	let n = cm(t, "headerClass", 3, "relative z-10 shrink-0 border-b border-outline/10 bg-surface/90 px-4 pt-6 pb-4 backdrop-blur-sm"), r = cm(t, "compactHeaderClass", 3, "ui-section-surface ui-section-surface--comfortable"), i = cm(t, "scrollClass", 3, "ui-page-surface secondary-scroll relative z-0 min-h-0 flex-1 overflow-y-auto"), a = cm(t, "contentClass", 3, "mx-auto flex w-full max-w-lg flex-col gap-4 p-4 pb-[max(1rem,env(safe-area-inset-bottom,0px))]"), o = new oh("(orientation: landscape) and (max-height: 500px)");
	ts(() => t.actions ? t.edgeActions?.register(t.actions) : void 0);
	var s = rg(), c = L(s), l = (e) => {
		var r = _h();
		df(L(r), () => t.header), k(r), os(() => hp(r, 1, mf(n()))), Q(e, r);
	};
	pf(c, (e) => {
		t.header && !o.current && e(l);
	});
	var u = ga(c, 2), d = L(u), f = L(d), p = (e) => {
		var n = eg();
		df(L(n), () => t.header), k(n), os(() => hp(n, 1, mf(r()))), Q(e, n);
	};
	pf(f, (e) => {
		t.header && o.current && e(p);
	}), df(ga(f, 2), () => t.children), k(d), k(u), mp(u, () => ff(gh));
	var m = ga(u, 2), h = (e) => {
		var n = ng(), r = L(n);
		cp(r, 21, () => t.actions, (e) => e.id, (e, t) => {
			var n = tg(), r = ha(n, !0);
			os(() => {
				hp(n, 1, `ui-btn ${X(t).variant === "outlined" ? "ui-btn-outlined" : "ui-btn-filled"} flex-1`), function(e, t, n) {
					var r = e, i = r[le] ??= {
						[gp]: oo(r).includes("-"),
						[_p]: an == null && r.namespaceURI === "http://www.w3.org/1999/xhtml"
					};
					t in i && i[t] === n || (i[t] = n, e[t] = n);
				}(n, "disabled", X(t).disabled), of(r, X(t).label);
			}), ud("click", n, () => void X(t).onClick()), Q(e, n);
		}), k(r), k(n), Q(e, n);
	};
	pf(m, (e) => {
		t.actions && t.actions.length > 0 && e(h);
	}), k(s), os(() => {
		hp(u, 1, mf(i())), hp(d, 1, mf(a()));
	}), Q(e, s), tn();
}
oc(["click"]);
// packages/ui-kit/src/plugin-screen/MountableSvelteHost.svelte
var ag = /* @__PURE__ */ Z("<div class=\"flex h-full min-h-0 w-full flex-1 flex-col overflow-hidden\"><!></div>");
function og(e, t) {
	en(t, !0), function(e, t) {
		return function(e, t) {
			return e === null && function(e) {
				throw Error("https://svelte.dev/e/lifecycle_outside_component");
			}({ name: t }), e.c ??= new Map(gt(e) || void 0);
		}(j, "setContext").set(e, t), t;
	}(nh, td(() => rm(t.propsStore)).overlayParent);
	let n = /* @__PURE__ */ cn(() => t.component), r = /* @__PURE__ */ cn(() => th(t.propsStore).current);
	var i = ag();
	(function(e, t, n, r) {
		rf = !0, new af(e, t, n, r);
	})(L(i), {
		onerror: (e) => {
			console.error("[MountableSvelteHost] render failed:", e), t.onFailure?.(e);
		},
		failed: (e, t = h, n = h) => {
			uh(e, {
				get controller() {
					return X(r).controller;
				},
				get retry() {
					return n();
				}
			});
		}
	}, (e) => {
		var t = ef();
		pp(ma(t), () => X(n), (e, t) => {
			t(e, sm(() => X(r)));
		}), Q(e, t);
	}), k(i), Q(e, i), tn();
}
// packages/ui-kit/src/i18n/plugin-text.ts
function sg(e, t, n, r, i) {
	let a = n["zh-cn"]?.[r] ?? n.en?.[r] ?? String(r);
	if (!e) return fm(a, i);
	let o = e.translatePlugin(t, r, i);
	return o === r ? fm(a, i) : o;
}
// packages/ui-kit/src/platform/clipboard.ts
async function cg(e) {
	let t = ch();
	if (t) try {
		return await t.callNative("clipboard", "writeText", { text: e }), !0;
	} catch {}
	if (typeof navigator < "u" && navigator.clipboard?.writeText) try {
		return await navigator.clipboard.writeText(e), !0;
	} catch {}
	if (typeof document < "u") try {
		let t = document.createElement("textarea");
		t.value = e, t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t), t.select();
		let n = document.execCommand("copy");
		return document.body.removeChild(t), n;
	} catch {}
	return !1;
}
// packages/plugins/error-log/src/constants.ts
var lg = "tool-error-log", ug = "error_log", dg = 2e3, fg = 8e3, pg = {
	"zh-cn": {
		"plugin.name": "错误日志",
		"mine.title": "错误日志",
		"screen.title": "错误日志",
		"screen.empty": "暂无错误记录",
		"screen.action.copyAll": "复制全部",
		"screen.action.copyOne": "复制",
		"screen.action.clear": "清空",
		"screen.notify.copySuccess": "已复制到剪贴板",
		"screen.notify.copyFailed": "复制失败",
		"screen.notify.cleared": "已清空"
	},
	en: {
		"plugin.name": "Error Log",
		"mine.title": "Error Log",
		"screen.title": "Error Log",
		"screen.empty": "No errors recorded yet",
		"screen.action.copyAll": "Copy all",
		"screen.action.copyOne": "Copy",
		"screen.action.clear": "Clear",
		"screen.notify.copySuccess": "Copied to clipboard",
		"screen.notify.copyFailed": "Copy failed",
		"screen.notify.cleared": "Cleared"
	}
};
// packages/plugins/error-log/src/error-log.ts
function mg(e, t) {
	return e.length <= t ? e : `${e.slice(0, t)}…`;
}
function hg(e) {
	return {
		...e,
		message: mg(e.message, dg),
		stack: e.stack ? mg(e.stack, fg) : void 0
	};
}
function gg(e) {
	if (!e || typeof e != "object") return !1;
	let t = e;
	return typeof t.id == "string" && typeof t.ts == "number" && (t.source === "error" || t.source === "unhandledrejection" || t.source === "console") && typeof t.message == "string";
}
function _g(e, t, n = 100) {
	let r = [...e, hg(t)];
	return r.length <= n ? r : r.slice(r.length - n);
}
function e_(e) {
	let t = new Date(e.ts).toISOString(), n = e.name ? ` / ${e.name}` : "", r = [`${t} / ${e.source}${n} / ${e.message}`];
	return e.stack && r.push(e.stack), r.join("\n");
}
function t_(e, t) {
	let n = ["Chronos Error Log", `Plugin: ${lg} v${t.pluginVersion}`];
	t.userAgent && n.push(`User-Agent: ${t.userAgent}`);
	let r = [...e].sort((e, t) => t.ts - e.ts).map(e_).join("\n\n");
	return r ? `${n.join("\n")}

---

${r}` : n.join("\n");
}
// packages/plugins/error-log/src/runtime.svelte.ts
var n_ = /* @__PURE__ */ new WeakMap();
function r_(e) {
	let t = n_.get(e);
	if (!t) throw Error(`[ErrorLogRuntime] not initialized for plugin "${e.pluginId}"`);
	return t;
}
function i_(e) {
	let t = /* @__PURE__ */ gi([]), n = Promise.resolve();
	function r(e) {
		return n = n.then(e, e);
	}
	let i = {
		get entries() {
			return X(t);
		},
		async load() {
			await n;
			let r = await e.storage.get(ug);
			ta(t, Array.isArray(r) ? r.filter(gg).map(hg) : []);
		},
		async append(n) {
			ta(t, _g(X(t), n)), await r(() => e.storage.set(ug, X(t)));
		},
		async clear() {
			ta(t, []), await r(() => e.storage.delete(ug));
		},
		dispose() {
			n_.get(e) === i && n_.delete(e);
		}
	};
	return n_.set(e, i), i;
}
// packages/plugins/error-log/src/analytics.ts
var a_ = {
	copy: "copy",
	clear: "clear"
}, o_ = /* @__PURE__ */ Z("<div class=\"p-6 text-center\"><p class=\"text-body-medium text-on-surface-variant\"> </p></div>"), s_ = /* @__PURE__ */ Z("<p class=\"text-title-small text-on-surface\"> </p>"), c_ = /* @__PURE__ */ Z("<pre class=\"text-body-small text-supporting mt-2 max-h-40 overflow-auto font-mono whitespace-pre-wrap text-on-surface-variant\"> </pre>"), l_ = /* @__PURE__ */ Z("<div class=\"flex items-start justify-between gap-3 p-3\"><div class=\"min-w-0 flex-1\"><p class=\"text-body-small text-supporting text-on-surface-variant\"> </p> <!> <p class=\"text-body-medium text-on-surface\"> </p> <!></div> <button type=\"button\" class=\"ui-btn ui-btn-text shrink-0\"> </button></div>"), u_ = /* @__PURE__ */ Z("<div class=\"ui-section-surface divide-y divide-outline/10 overflow-hidden\"><!></div>");
oc(["click"]);
// packages/plugins/error-log/bundle/entry.ts
var d_ = function(e = {}) {
	return eh({
		id: lg,
		messages: pg,
		nameKey: "plugin.name",
		category: "tool",
		toolGroup: "dev",
		order: 50,
		author: "Chronos",
		homepage: "https://github.com/UE-DND/Chronos",
		async apply(t, n) {
			let r = i_(t);
			t.addDisposable({ dispose: () => r.dispose() }), await r.load();
			let i = t.tryService(dm);
			t.on("plugin:loaded", ({ pluginId: e }) => {
				e === t.pluginId && i && i.onCaptured((e) => {
					r.append(e).catch((e) => {
						t.signal.aborted || console.warn("[error-log] Failed to save captured error", e);
					});
				});
			}), hm(t, n, {
				id: lg,
				titleKey: "screen.title",
				component: e.screenComponent,
				mineItem: {
					id: "error-log",
					sectionId: lg,
					titleKey: "mine.title",
					href: `/plugins/${lg}`,
					icon: "history",
					iconTone: "secondary",
					order: 35
				}
			});
		}
	});
}({ screenComponent: function(e) {
	return {
		[pm]: !0,
		mount(t, n, r) {
			let i = !1, a = nm({ ...n }), o = function(e, t) {
				return sf(e, t);
			}(og, {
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
						let n = lf.get(e);
						return n ? (lf.delete(e), n(t)) : Promise.resolve();
					}(o).catch((e) => console.error("[MountableSvelteHost] unmount failed:", e));
				}
			};
		}
	};
}(function(e, t) {
	en(t, !0);
	let n = /* @__PURE__ */ cn(() => th(t.controller.snapshot)), r = /* @__PURE__ */ cn(() => r_(t.context)), i = /* @__PURE__ */ cn(() => {
		let e = /* @__PURE__ */ new Set();
		return [...X(r).entries].sort((e, t) => t.ts - e.ts).filter((t) => !e.has(t.id) && (e.add(t.id), !0));
	});
	function a(e) {
		return X(n).current.slotVersion, sg(t.controller, lg, pg, e);
	}
	async function o(e) {
		let n = await cg(t_(e, {
			pluginVersion: _m(),
			userAgent: navigator.userAgent
		}));
		mm(t.context, a_.copy), t.context.actions.notify(a(n ? "screen.notify.copySuccess" : "screen.notify.copyFailed"), n ? "info" : "error");
	}
	async function s() {
		await X(r).clear(), mm(t.context, a_.clear), t.context.actions.notify(a("screen.notify.cleared"), "info");
	}
	let c = /* @__PURE__ */ cn(() => [{
		id: "copy-all",
		label: a("screen.action.copyAll"),
		icon: "content-copy",
		variant: "outlined",
		disabled: X(i).length === 0,
		onClick: () => o(X(i))
	}, {
		id: "clear",
		label: a("screen.action.clear"),
		icon: "delete",
		variant: "outlined",
		disabled: X(i).length === 0,
		onClick: s
	}]);
	ig(e, {
		get edgeActions() {
			return t.edgeActions;
		},
		get actions() {
			return X(c);
		},
		contentClass: "p-4",
		children: (e, t) => {
			var r = u_(), s = L(r), c = (e) => {
				var t = o_(), n = ha(L(t), !0);
				k(t), os((e) => of(n, e), [() => a("screen.empty")]), Q(e, t);
			}, l = (e) => {
				var t = ef();
				cp(ma(t), 17, () => X(i), (e) => e.id, (e, t) => {
					var r = l_(), i = L(r), s = L(i), c = ha(s), l = ga(s, 2), u = (e) => {
						var n = s_(), r = ha(n, !0);
						os(() => of(r, X(t).name)), Q(e, n);
					};
					pf(l, (e) => {
						X(t).name && e(u);
					});
					var d = ga(l, 2), f = ha(d, !0), p = ga(d, 2), m = (e) => {
						var n = c_(), r = ha(n, !0);
						os(() => of(r, X(t).stack)), Q(e, n);
					};
					pf(p, (e) => {
						X(t).stack && e(m);
					}), k(i);
					var h = ga(i, 2), g = ha(h, !0);
					k(r), os((e, n) => {
						of(c, `${e ?? ""} · ${X(t).source ?? ""}`), of(f, X(t).message), of(g, n);
					}, [() => new Date(X(t).ts).toLocaleString(X(n).current.locale), () => a("screen.action.copyOne")]), ud("click", h, () => void o([X(t)])), Q(e, r);
				}), Q(e, t);
			};
			pf(s, (e) => {
				X(i).length === 0 ? e(c) : e(l, -1);
			}), k(r), Q(e, r);
		},
		$$slots: { default: !0 }
	}), tn();
}) });
export { d_ as default };
