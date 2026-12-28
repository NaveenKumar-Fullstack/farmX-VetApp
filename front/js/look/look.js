/* ===== COLOUR THEMES. Each theme is a ramp from dark to light plus glow colours. The page uses only tokens: --q0..--q100 (theme ramp by lightness), --n0..--n100 (quiet neutrals) and --g1..--g4 (glows). */
const LOOK = (() => {
  const T = {
    ember: {
      n: 'Ember',
      s: 'Orange, red and pink',
      r: ['160604', '4a1207', 'a92709', 'dc3f12', 'ff8a4f', 'ffc9a6', 'fff0e6'],
      g: ['e0187a', 'ff9a1f', 'c4126a', '6a35f0'],
      h: 'ffb347',
      t: [4, 9],
    },
    violet: {
      n: 'Violet bloom',
      s: 'Violet, purple and pink',
      r: ['12061f', '190B2E', '4A1D78', '8B4AE3', 'C2A4F4', 'F0E8FF'],
      g: ['ff5fc8', 'ffa6ea', 'b026d9', '5a2be0'],
      h: 'ff8fdc',
      t: [5, -10],
    },
    midnight: {
      n: 'Midnight aqua',
      s: 'Deep blue, aqua and yellow',
      r: ['04060f', '0b1238', '15308f', '2166ea', '5BB4F9', 'B9F3FD', 'EAFCFF'],
      g: ['2f8cff', '5BEEFC', '1212a8', '3a4fd0'],
      h: 'EEE638',
      t: [0, -7],
    },
    lagoon: {
      n: 'Blue lagoon',
      s: 'Turquoise to navy',
      r: ['050E24', '0C2F6B', '1477B8', '2FD4C4', 'D9FBF6'],
      g: ['2FD4C4', '8ff2e6', '0C2F6B', '1477B8'],
      h: '2FD4C4',
      t: [-3, -6],
    },
    lime: {
      n: 'Electric lime',
      s: 'Lime to deep green',
      r: ['052616', '0f4a2a', '1E7F45', '8FD621', 'DDF73A', 'F7FFD6'],
      g: ['8FD621', 'DDF73A', '146b3a', '2f9a45'],
      h: 'DDF73A',
      t: [-4, 4],
    },
    royal: {
      n: 'Royal blue',
      s: 'Electric blue on black',
      r: ['02030c', '08114f', '0d2fd0', '2f66ff', 'a9c4ff', 'ecf2ff'],
      g: ['5b8cff', 'bcd0ff', '0a22c0', '1740f0'],
      h: 'FFE66B',
      t: [2, -9],
    },
  };
  const hx = (h) => [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)),
    M = [
      [0.4124, 0.3576, 0.1805],
      [0.2126, 0.7152, 0.0722],
      [0.0193, 0.1192, 0.9505],
    ],
    I = [
      [3.2406, -1.5372, -0.4986],
      [-0.9689, 1.8758, 0.0415],
      [0.0557, -0.204, 1.057],
    ],
    W = [0.9505, 1, 1.089];
  const lab = (c) => {
    const l = c.map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)),
      f = M.map((r, i) => {
        const t = (r[0] * l[0] + r[1] * l[1] + r[2] * l[2]) / W[i];
        return t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
      });
    return [116 * f[1] - 16, 500 * (f[0] - f[1]), 200 * (f[1] - f[2])];
  };
  const rgb = ([L, a, b]) => {
    const y = (L + 16) / 116,
      x = [y + a / 500, y, y - b / 200].map((f, i) => (f ** 3 > 0.008856 ? f ** 3 : (f - 16 / 116) / 7.787) * W[i]);
    return I.map((r) => {
      let c = r[0] * x[0] + r[1] * x[1] + r[2] * x[2];
      c = c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055;
      return Math.round(Math.max(0, Math.min(1, c)) * 255);
    });
  };
  const R = {},
    build = (k) => {
      if (R[k]) return R[k];
      const t = T[k],
        p = [[0, 0, 0], ...t.r.map((h) => lab(hx(h))), [100, 0, 0]].sort((a, b) => a[0] - b[0]),
        q = [],
        n = [];
      for (let l = 0; l <= 100; l++) {
        let i = 1;
        while (p[i][0] < l && i < p.length - 1) i++;
        const a = p[i - 1],
          b = p[i],
          u = (l - a[0]) / (b[0] - a[0] || 1);
        q.push(rgb([l, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]));
        const w = l > 99.4 ? 0 : Math.min(1, 0.28 + (100 - l) / 70);
        n.push(rgb([l, t.t[0] * w, t.t[1] * w]));
      }
      return (R[k] = { q, n, g: t.g.map(hx), h: hx(t.h) });
    };
  let cur = 'ember';
  try {
    const s = localStorage.getItem('fx_look');
    if (T[s]) cur = s;
  } catch (e) {}
  const o = {
    T,
    build,
    get cur() {
      return cur;
    },
    c(x) {
      const b = build(cur),
        k = x[0],
        i = +x.slice(1);
      return k === 'q' ? b.q[i] : k === 'n' ? b.n[i] : k === 'g' ? b.g[i - 1] : b.h;
    },
    css: (x, a = 1) => `rgba(${o.c(x)},${a})`,
    set(k, keep) {
      if (!T[k]) return;
      cur = k;
      const b = build(k),
        d = document.documentElement;
      d.dataset.look = k;
      const v = (p, l) => l.map((c, i) => `--${p}${p === 'g' ? i + 1 : i}:${c.join(' ')}`).join(';');
      let e = document.getElementById('lookV');
      if (!e) {
        e = document.createElement('style');
        e.id = 'lookV';
        document.head.append(e);
      }
      e.textContent = `:root{${v('q', b.q)};${v('n', b.n)};${v('g', b.g)};--h:${b.h.join(' ')};${['streak-dawn', 'marble-violet', 'marble-ember', 'marble-rose', 'streak-lagoon'].map((a, i) => `--art${i}:url(art/${k}-${a}.webp)`).join(';')}}`;
      if (keep)
        try {
          localStorage.setItem('fx_look', k);
        } catch (e) {}
    },
  };
  o.set(cur);
  return (window.LOOK = o);
})();
