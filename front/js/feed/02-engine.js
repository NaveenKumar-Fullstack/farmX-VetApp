  /* ===== ENGINE: pure maths, no screen code ===== */
  /* Two-phase simplex. Returns x, objective, shadow price per row (y) and reduced cost per variable (d) */
  function LPS(c, cons) {
    const n = c.length,
      EPS = 1e-9,
      meta = [],
      rows = cons.map((k) => {
        let a = k.a,
          b = k.b,
          op = k.op,
          s = 0,
          f = 1;
        for (const v of a) s = Math.max(s, Math.abs(v));
        if (!s) s = 1;
        a = Array.from(a, (v) => v / s);
        b /= s;
        if (b < 0) {
          a = a.map((v) => -v);
          b = -b;
          f = -1;
          op = op === '<=' ? '>=' : op === '>=' ? '<=' : '=';
        }
        meta.push({ s, f });
        return { a, b, op };
      });
    const m = rows.length;
    let nS = 0,
      nA = 0;
    rows.forEach((r) => {
      if (r.op !== '=') nS++;
      if (r.op !== '<=') nA++;
    });
    const N = n + nS + nA,
      T = [],
      B = [];
    let s = n,
      ar = n + nS;
    rows.forEach((r, i) => {
      const w = new Float64Array(N + 1);
      for (let j = 0; j < n; j++) w[j] = r.a[j] || 0;
      if (r.op === '<=') {
        w[s] = 1;
        meta[i].col = s;
        meta[i].sg = -1;
        B.push(s++);
      } else if (r.op === '>=') {
        w[s] = -1;
        meta[i].col = s;
        meta[i].sg = 1;
        s++;
        w[ar] = 1;
        B.push(ar++);
      } else {
        w[ar] = 1;
        meta[i].col = ar;
        meta[i].sg = -1;
        B.push(ar++);
      }
      w[N] = r.b + (i + 1) * 1e-11;
      T.push(w);
    });
    const art = (j) => j >= n + nS;
    let z;
    const price = (cost) => {
      z = new Float64Array(N + 1);
      for (let j = 0; j < N; j++) z[j] = cost[j];
      for (let i = 0; i < m; i++) {
        const cb = cost[B[i]];
        if (cb) {
          const t = T[i];
          for (let j = 0; j <= N; j++) z[j] -= cb * t[j];
        }
      }
    };
    const piv = (r, e) => {
      const p = T[r],
        v = p[e];
      for (let j = 0; j <= N; j++) p[j] /= v;
      for (let i = 0; i < m; i++)
        if (i !== r) {
          const f = T[i][e];
          if (f) {
            const t = T[i];
            for (let j = 0; j <= N; j++) t[j] -= f * p[j];
          }
        }
      const f = z[e];
      if (f) for (let j = 0; j <= N; j++) z[j] -= f * p[j];
      B[r] = e;
    };
    const run = (ok) => {
      for (let it = 0; it < 20000; it++) {
        let e = -1,
          bd = -1e-9;
        for (let j = 0; j < N; j++)
          if (ok(j) && z[j] < bd) {
            e = j;
            if (it > 4000) break;
            bd = z[j];
          }
        if (e < 0) return 'ok';
        let l = -1,
          q = Infinity;
        for (let i = 0; i < m; i++) {
          const v = T[i][e];
          if (v > EPS) {
            const r = T[i][N] / v;
            if (r < q - 1e-12 || (r < q + 1e-12 && l >= 0 && B[i] < B[l])) {
              q = r;
              l = i;
            }
          }
        }
        if (l < 0) return 'unbounded';
        piv(l, e);
      }
      return 'iterlimit';
    };
    if (nA) {
      const c1 = new Float64Array(N);
      for (let j = n + nS; j < N; j++) c1[j] = 1;
      price(c1);
      run(() => true);
      let w = 0;
      for (let i = 0; i < m; i++) if (art(B[i])) w += T[i][N];
      if (w > 1e-6) return { status: 'infeasible' };
      for (let i = 0; i < m; i++)
        if (art(B[i]))
          for (let j = 0; j < n + nS; j++)
            if (Math.abs(T[i][j]) > 1e-7) {
              piv(i, j);
              break;
            }
    }
    const c2 = new Float64Array(N);
    for (let j = 0; j < n; j++) c2[j] = c[j];
    price(c2);
    const st = run((j) => !art(j));
    if (st !== 'ok') return { status: st };
    const x = new Array(n).fill(0);
    for (let i = 0; i < m; i++) if (B[i] < n) x[B[i]] = Math.max(0, T[i][N]);
    return {
      status: 'optimal',
      x,
      obj: x.reduce((a, v, j) => a + v * c[j], 0),
      y: meta.map((k) => (k.sg * z[k.col] * k.f) / k.s),
      d: Array.from(z.slice(0, n)),
    };
  }

  /* Least-cost formulation in % of feed.
 items:[{id,p,v:{},sd:{},lo,hi}] spec:{k:[min,max]} ratios:[{a,b,lo,hi}] opt:{z,credit:{},cpw} -> rows, unmet, duals */
  const PEN = {
    me: 1,
    lys: 1,
    met: 1,
    mc: 1,
    thr: 1,
    trp: 1,
    ca: 1,
    avp: 1,
    na: 1,
    cp: 0.35,
    arg: 0.6,
    ile: 0.6,
    val: 0.6,
    cl: 0.3,
    k: 0.05,
    la: 0.15,
    cf: 0.1,
    deb: 0.02,
  };
  function formulate(items, spec, ratios = [], opt = {}) {
    const n = items.length,
      z = opt.z || 0,
      cr = opt.credit || {},
      ks = Object.keys(spec).filter((k) => spec[k] && (spec[k][0] != null || spec[k][1] != null));
    const el = [];
    ks.forEach((k) => {
      if (spec[k][0] != null) el.push({ k, s: 'lo', t: spec[k][0] });
      if (spec[k][1] != null) el.push({ k, s: 'hi', t: spec[k][1] });
    });
    ratios.forEach((r, i) => {
      if (r.lo != null) el.push({ r, i, s: 'lo', t: r.lo });
      if (r.hi != null) el.push({ r, i, s: 'hi', t: r.hi });
    });
    const V = n + el.length,
      val = (it, k) =>
        k === 'deb'
          ? ((it.v.na || 0) / 23) * 1e4 + ((it.v.k || 0) / 39.1) * 1e4 - ((it.v.cl || 0) / 35.45) * 1e4
          : it.v[k] || 0;
    const c = items.map((i) => i.p + ((opt.cpw || 0) * (i.v.cp || 0)) / 100);
    el.forEach((e) => c.push(1e4 * (e.r ? 0.6 : (PEN[e.k] ?? 0.5)) * (e.s === 'hi' ? 0.6 : 1)));
    const cuts = el.map(() => []);
    let res, x;
    for (let it = 0; it < (z ? 14 : 1); it++) {
      const cons = [{ a: [...items.map(() => 1), ...el.map(() => 0)], op: '=', b: 100 }];
      const tag = [{ t: 'total' }];
      items.forEach((i, j) => {
        const u = new Array(V).fill(0);
        u[j] = 1;
        if (i.hi != null && i.hi < 100) {
          cons.push({ a: u, op: '<=', b: i.hi });
          tag.push({ t: 'imax', j });
        }
        if (i.lo > 0) {
          cons.push({ a: u, op: '>=', b: i.lo });
          tag.push({ t: 'imin', j });
        }
      });
      el.forEach((e, q) => {
        const mk = (g) => {
          const a = new Array(V).fill(0),
            sc = e.r ? 100 : Math.max(Math.abs(e.t), 0.05) * 100;
          items.forEach((i, j) => {
            a[j] = e.r ? val(i, e.r.a) - e.t * val(i, e.r.b) : val(i, e.k) + (g ? (e.s === 'lo' ? -1 : 1) * g[j] : 0);
          });
          a[n + q] = (e.s === 'lo' ? 1 : -1) * sc;
          cons.push({ a, op: e.s === 'lo' ? '>=' : '<=', b: e.r ? 0 : 100 * (e.t - (cr[e.k] || 0)) });
          tag.push({ t: 'nut', e, q });
        };
        mk(null);
        cuts[q].forEach(mk);
      });
      const r = LPS(c, cons);
      if (r.status !== 'optimal') return { status: r.status };
      res = { r, tag };
      x = r.x.slice(0, n);
      if (!z) break;
      let add = 0;
      el.forEach((e, q) => {
        if (e.r || e.k === 'deb' || e.s === 'hi') return;
        let S = 0;
        items.forEach((i, j) => (S += ((i.sd?.[e.k] || 0) * x[j]) ** 2));
        S = Math.sqrt(S);
        if (S < 1e-9) return;
        const m = items.reduce((a, i, j) => a + val(i, e.k) * x[j], 0),
          g = items.map((i, j) => (z * (i.sd?.[e.k] || 0) ** 2 * x[j]) / S),
          lhs = e.s === 'lo' ? m - z * S : m + z * S,
          sl = r.x[n + q] * Math.max(Math.abs(e.t), 0.05) * 100,
          rhs = 100 * (e.t - (cr[e.k] || 0));
        if (
          e.s === 'lo' ? lhs + sl < rhs - Math.abs(rhs) * 2e-4 - 1e-6 : lhs - sl > rhs + Math.abs(rhs) * 2e-4 + 1e-6
        ) {
          cuts[q].push(g);
          add++;
        }
      });
      if (!add) break;
    }
    const unmet = [],
      dual = {},
      rd = [],
      lim = [];
    el.forEach((e, q) => {
      const s = res.r.x[n + q];
      if (s > 1e-5) unmet.push({ k: e.k, r: e.r, s: e.s, gap: e.r ? s : s * Math.max(Math.abs(e.t), 0.05), t: e.t });
    });
    let yt = 0;
    res.tag.forEach((t, i) => {
      const y = res.r.y[i];
      if (t.t === 'total') yt = y;
      if (Math.abs(y) < 1e-7) return;
      if (t.t === 'nut' && t.e.r) rd.push({ a: t.e.r.a, b: t.e.r.b, t: t.e.t, y });
      if (t.t === 'nut' && !t.e.r) {
        const id = t.e.k + ':' + t.e.s;
        dual[id] = (dual[id] || 0) + y;
      } else if (t.t === 'imax' || t.t === 'imin') lim.push({ id: items[t.j].id, s: t.t, y });
    });
    return {
      status: 'ok',
      x,
      cost: items.reduce((a, i, j) => a + i.p * x[j], 0) / 100,
      unmet,
      dual,
      rd,
      yt,
      lim,
      red: items.map((i, j) => res.r.d[j]),
    };
  }

  /* Several feeds sharing limited stock. feeds:[{items,spec,credit,t(kg)}], stock:{id:kg} */
  function multi(feeds, stock) {
    let off = 0;
    const F = feeds.map((f) => {
      const el = [];
      for (const k in f.spec) {
        const s = f.spec[k];
        if (!s) continue;
        if (s[0] != null) el.push([k, 'lo', s[0]]);
        if (s[1] != null) el.push([k, 'hi', s[1]]);
      }
      const o = { f, off, n: f.items.length, el };
      off += o.n + el.length;
      return o;
    });
    const V = off,
      c = new Array(V).fill(0),
      cons = [],
      Z = () => new Array(V).fill(0),
      val = (i, k) =>
        k === 'deb'
          ? ((i.v.na || 0) / 23) * 1e4 + ((i.v.k || 0) / 39.1) * 1e4 - ((i.v.cl || 0) / 35.45) * 1e4
          : i.v[k] || 0,
      use = {};
    F.forEach((o) => {
      const w = o.f.t / 1000,
        a = Z();
      o.f.items.forEach((i, j) => {
        a[o.off + j] = 1;
        c[o.off + j] = i.p * w;
        (use[i.id] = use[i.id] || []).push([o.off + j, o.f.t / 100]);
        const u = Z();
        u[o.off + j] = 1;
        if (i.hi != null && i.hi < 100) cons.push({ a: u, op: '<=', b: i.hi });
        if (i.lo > 0) cons.push({ a: u, op: '>=', b: i.lo });
      });
      cons.push({ a, op: '=', b: 100 });
      o.el.forEach(([k, s, t], q) => {
        const r = Z(),
          sc = Math.max(Math.abs(t), 0.05) * 100;
        o.f.items.forEach((i, j) => (r[o.off + j] = val(i, k)));
        r[o.off + o.n + q] = s === 'lo' ? sc : -sc;
        c[o.off + o.n + q] = 1e4 * w * (PEN[k] ?? 0.5);
        cons.push({ a: r, op: s === 'lo' ? '>=' : '<=', b: 100 * (t - ((o.f.credit || {})[k] || 0)) });
      });
    });
    const sr = {};
    for (const id in stock)
      if (use[id] && stock[id] != null) {
        const a = Z();
        use[id].forEach(([j, m]) => (a[j] = m));
        sr[id] = cons.length;
        cons.push({ a, op: '<=', b: stock[id] });
      }
    const r = LPS(c, cons);
    if (r.status !== 'optimal') return { status: r.status };
    return {
      status: 'ok',
      feeds: F.map((o) => {
        const x = r.x.slice(o.off, o.off + o.n);
        return {
          x,
          cost: o.f.items.reduce((a, i, j) => a + i.p * x[j], 0) / 100,
          unmet: o.el.filter((e, q) => r.x[o.off + o.n + q] > 1e-5).map((e) => ({ k: e[0], s: e[1] })),
        };
      }),
      worth: Object.fromEntries(Object.entries(sr).map(([id, i]) => [id, Math.max(0, -r.y[i]) * 10])),
    };
  }

  /* statistics */
  const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length,
    sdv = (a) => {
      if (a.length < 2) return 0;
      const m = mean(a);
      return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1));
    };
  function gln(x) {
    const c = [
      76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.001208650973866179,
      -0.000005395239384953,
    ];
    let y = x,
      t = x + 5.5;
    t -= (x + 0.5) * Math.log(t);
    let s = 1.000000000190015;
    for (const k of c) s += k / ++y;
    return -t + Math.log((2.5066282746310005 * s) / x);
  }
  function ibeta(x, a, b) {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    const bt = Math.exp(gln(a + b) - gln(a) - gln(b) + a * Math.log(x) + b * Math.log(1 - x));
    const cf = (x, a, b) => {
      let c = 1,
        d = 1 - ((a + b) * x) / (a + 1);
      if (Math.abs(d) < 1e-30) d = 1e-30;
      d = 1 / d;
      let h = d;
      for (let m = 1; m < 300; m++) {
        const m2 = 2 * m;
        let aa = (m * (b - m) * x) / ((a - 1 + m2) * (a + m2));
        d = 1 + aa * d;
        if (Math.abs(d) < 1e-30) d = 1e-30;
        c = 1 + aa / c;
        if (Math.abs(c) < 1e-30) c = 1e-30;
        d = 1 / d;
        h *= d * c;
        aa = (-(a + m) * (a + b + m) * x) / ((a + m2) * (a + 1 + m2));
        d = 1 + aa * d;
        if (Math.abs(d) < 1e-30) d = 1e-30;
        c = 1 + aa / c;
        if (Math.abs(c) < 1e-30) c = 1e-30;
        d = 1 / d;
        const q = d * c;
        h *= q;
        if (Math.abs(q - 1) < 1e-12) break;
      }
      return h;
    };
    return x < (a + 1) / (a + b + 2) ? (bt * cf(x, a, b)) / a : 1 - (bt * cf(1 - x, b, a)) / b;
  }
  const pF = (F, a, b) => (F > 0 ? ibeta(b / (b + a * F), b / 2, a / 2) : 1),
    pT = (t, v) => ibeta(v / (v + t * t), v / 2, 0.5);
  function tInv(p, v) {
    let lo = 0,
      hi = 700;
    for (let i = 0; i < 80; i++) {
      const m = (lo + hi) / 2;
      pT(m, v) > p ? (lo = m) : (hi = m);
    }
    return (lo + hi) / 2;
  }
  function ncdf(x) {
    const t = 1 / (1 + 0.2316419 * Math.abs(x)),
      d = 0.3989422804 * Math.exp((-x * x) / 2),
      p = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
    return x > 0 ? 1 - p : p;
  }
  function anova(g) {
    const G = g.filter((q) => q.v.length),
      all = G.flatMap((q) => q.v),
      k = G.length,
      N = all.length,
      gm = mean(all),
      sb = G.reduce((s, q) => s + q.v.length * (mean(q.v) - gm) ** 2, 0),
      sw = G.reduce((s, q) => s + q.v.reduce((a, v) => a + (v - mean(q.v)) ** 2, 0), 0),
      d1 = k - 1,
      d2 = N - k;
    if (d1 < 1 || d2 < 1) return null;
    const ms = sw / d2,
      F = ms ? sb / d1 / ms : Infinity,
      p = isFinite(F) ? pF(F, d1, d2) : 0,
      h = k / G.reduce((s, q) => s + 1 / q.v.length, 0);
    return {
      F,
      p,
      d1,
      d2,
      sem: Math.sqrt(ms / h),
      lsd: tInv(0.05, d2) * Math.sqrt((2 * ms) / h),
      cv: (Math.sqrt(ms) / gm) * 100,
    };
  }
  function accuracy(p, m) {
    const n = p.length,
      e = p.map((v, i) => v - m[i]),
      mm = mean(m),
      pm = mean(p),
      bias = mean(e),
      sst = m.reduce((s, v) => s + (v - mm) ** 2, 0),
      spp = p.reduce((s, v) => s + (v - pm) ** 2, 0),
      spm = p.reduce((s, v, i) => s + (v - pm) * (m[i] - mm), 0),
      rmse = Math.sqrt(mean(e.map((v) => v * v)));
    return {
      n,
      bias,
      rmse,
      r2: sst && spp ? (spm * spm) / (sst * spp) : 0,
      slope: spp ? spm / spp : 0,
      rpd: rmse ? sdv(m) / rmse : Infinity,
      sep: n > 1 ? sdv(e) : 0,
    };
  }
  /* dose response: broken line and quadratic plateau, both y = top - drop below the break */
  function doseFit(x, y) {
    const best = (q) => {
      let b = null;
      const lo = Math.min(...x),
        hi = Math.max(...x),
        st = mean(y),
        sst = y.reduce((s, v) => s + (v - st) ** 2, 0);
      for (let i = 1; i <= 400; i++) {
        const r = lo + ((hi - lo) * i) / 400,
          u = x.map((v) => Math.max(0, r - v) ** q),
          um = mean(u),
          su = u.reduce((s, v) => s + (v - um) ** 2, 0);
        if (su < 1e-12) continue;
        const sl = u.reduce((s, v, j) => s + (v - um) * (y[j] - st), 0) / su,
          top = st - sl * um,
          sse = y.reduce((s, v, j) => s + (v - top - sl * u[j]) ** 2, 0);
        if (!b || sse < b.sse) b = { brk: r, top, sl, sse, q, r2: sst ? 1 - sse / sst : 0 };
      }
      return b;
    };
    return { line: best(1), quad: best(2) };
  }
  const dose = (f, x) => f.top + f.sl * Math.max(0, f.brk - x) ** f.q;

  /* NIR: pre-treatment, PLS1 (NIPALS), PCA */
  function pre(X, mode) {
    return X.map((r) => {
      let a = r.slice();
      if (mode === 'snv' || mode === 'snvd') {
        const m = mean(a),
          s = sdv(a) || 1;
        a = a.map((v) => (v - m) / s);
      }
      if (mode === 'd1' || mode === 'snvd') {
        const o = [];
        for (let i = 2; i < a.length - 2; i++) o.push((-2 * a[i - 2] - a[i - 1] + a[i + 1] + 2 * a[i + 2]) / 10);
        a = o;
      }
      return a;
    });
  }
  const dot = (a, b) => {
    let s = 0;
    for (let i = 0; i < a.length; i++) s += a[i] * b[i];
    return s;
  };
  function pls(X, y, A) {
    const n = X.length,
      p = X[0].length,
      xm = Array.from({ length: p }, (_, j) => {
        let s = 0;
        for (let i = 0; i < n; i++) s += X[i][j];
        return s / n;
      }),
      ym = mean(y),
      E = X.map((r) => Float64Array.from(r, (v, j) => v - xm[j]));
    let f = y.map((v) => v - ym);
    const W = [],
      P = [],
      Q = [],
      TT = [];
    for (let a = 0; a < A; a++) {
      const w = new Float64Array(p);
      for (let i = 0; i < n; i++) for (let j = 0; j < p; j++) w[j] += E[i][j] * f[i];
      const nw = Math.sqrt(dot(w, w));
      if (nw < 1e-12) break;
      for (let j = 0; j < p; j++) w[j] /= nw;
      const t = E.map((r) => dot(r, w)),
        tt = dot(t, t);
      if (tt < 1e-14) break;
      const l = new Float64Array(p);
      for (let i = 0; i < n; i++) for (let j = 0; j < p; j++) l[j] += (E[i][j] * t[i]) / tt;
      const q = dot(f, t) / tt;
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < p; j++) E[i][j] -= t[i] * l[j];
        f[i] -= q * t[i];
      }
      W.push(Array.from(w));
      P.push(Array.from(l));
      Q.push(q);
      TT.push(tt);
    }
    let rs = E.map((r) => dot(r, r));
    return { xm, ym, W, P, Q, TT, n, q95: mean(rs) + 2 * sdv(rs) + 1e-12 };
  }
  function plsP(m, x, A = m.W.length) {
    const e = x.map((v, j) => v - m.xm[j]);
    let y = m.ym,
      h = 1 / m.n;
    const T = [];
    for (let a = 0; a < Math.min(A, m.W.length); a++) {
      const t = dot(e, m.W[a]);
      T.push(t);
      y += t * m.Q[a];
      h += (t * t) / m.TT[a];
      for (let j = 0; j < e.length; j++) e[j] -= t * m.P[a][j];
    }
    const q = dot(e, e);
    return { y, h, q, T, out: h > (3 * (m.W.length + 1)) / m.n || q > m.q95 * 1.5 };
  }
  function plsCV(X, y, Amax, K = 8) {
    const n = X.length;
    Amax = Math.min(Amax, n - Math.ceil(n / K) - 2, X[0].length);
    const P = Array.from({ length: Amax }, () => new Array(n));
    for (let k = 0; k < K; k++) {
      const tr = [],
        te = [];
      for (let i = 0; i < n; i++) (i % K === k ? te : tr).push(i);
      if (!te.length) continue;
      const m = pls(
        tr.map((i) => X[i]),
        tr.map((i) => y[i]),
        Amax,
      );
      te.forEach((i) => {
        for (let a = 1; a <= Amax; a++) P[a - 1][i] = plsP(m, X[i], a).y;
      });
    }
    const rm = P.map((p) => Math.sqrt(mean(p.map((v, i) => (v - y[i]) ** 2))));
    const mn = Math.min(...rm);
    let A = rm.findIndex((v) => v <= mn * 1.03) + 1;
    return { rm, A };
  }
  function pca2(X) {
    const n = X.length,
      p = X[0].length,
      xm = Array.from({ length: p }, (_, j) => mean(X.map((r) => r[j]))),
      E = X.map((r) => r.map((v, j) => v - xm[j])),
      tot = E.reduce((s, r) => s + dot(r, r), 0),
      S = [],
      ex = [];
    for (let a = 0; a < 2; a++) {
      let t = E.map((r) => r[0] + 1e-6 * r[p >> 1]),
        b = 0;
      E.forEach((r, i) => {
        const s = dot(r, r);
        if (s > b) {
          b = s;
          t = E.map((q) => dot(q, r));
        }
      });
      let l;
      for (let it = 0; it < 200; it++) {
        l = new Array(p).fill(0);
        for (let i = 0; i < n; i++) for (let j = 0; j < p; j++) l[j] += E[i][j] * t[i];
        const nl = Math.sqrt(dot(l, l)) || 1;
        l = l.map((v) => v / nl);
        const u = E.map((r) => dot(r, l)),
          d = u.reduce((s, v, i) => s + (v - t[i]) ** 2, 0);
        t = u;
        if (d < 1e-14) break;
      }
      ex.push(dot(t, t) / (tot || 1));
      for (let i = 0; i < n; i++) for (let j = 0; j < p; j++) E[i][j] -= t[i] * l[j];
      S.push(t);
    }
    return { s: S[0].map((v, i) => [v, S[1][i]]), ex };
  }

  /* Layer needs per bird per day. Energy: NRC 1994 equation. Amino acids: mg per g egg mass, set from the Hendrix layer guide (803 mg dig. lysine at 59.5 g) */
  const AAR = { lys: 100, met: 54.8, mc: 86.3, thr: 69.9, trp: 22.2, arg: 104, ile: 80, val: 95.9 };
  const NC = { a: 173, b: 1.95, g: 5.5, e: 2.07, lys: 13.5, corr: 1 };
  function needs(f, C = NC) {
    const em = (f.hd / 100) * f.ew,
      mt = Math.pow(f.bw, 0.75) * (C.a - C.b * f.temp),
      mg = C.g * (f.gain || 0),
      me = C.e * em,
      ME = mt + mg + me,
      al = 1 + (f.allow || 0) / 100,
      lys = C.lys * em * al * (C.corr || 1),
      old = f.age >= 55,
      d = { me: ME, ca: old ? 4450 : 4200, avp: f.age < 55 ? 380 : 340, na: 180 };
    for (const k in AAR) d[k] = (lys * AAR[k]) / 100;
    return { em, ME, mt, mg, mEgg: me, d };
  }
  /* mg/bird/day -> % of feed */
  const conc = (k, v, fi) => (k === 'me' ? (v / fi) * 1000 : v / fi / 10);
  /* egg mass the intake can support: whichever runs out first */
  function supports(n, f, C = NC) {
    const fi = f.fi,
      ME = (n.me * fi) / 1000,
      byE = (ME - Math.pow(f.bw, 0.75) * (C.a - C.b * f.temp) - C.g * (f.gain || 0)) / C.e,
      o = [['me', byE]];
    for (const k of ['lys', 'met', 'mc', 'thr', 'trp', 'ile', 'val'])
      o.push([k, (n[k] * fi * 10) / ((C.lys * (C.corr || 1) * AAR[k]) / 100)]);
    o.sort((a, b) => a[1] - b[1]);
    return { em: Math.max(0, o[0][1]), k: o[0][0], all: o };
  }

