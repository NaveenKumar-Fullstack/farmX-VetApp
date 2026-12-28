  /* ---------- pack pictures: the FarmX packaging range, one photo class per product id (.ph-doxy and so on) ----------
   jar = soluble powders, bottle = 1 L liquids, can = 5 L liquids, pouch = supplements, sack = feed additives */
  const pack = (p) => `<span class="pk ph-${p.id}" role="img" aria-label="${esc(p.n)}, ${esc(p.pack[1])}"></span>`;

  /* ---------- small helpers ---------- */
  const I = (d, z = 20) =>
    `<svg width="${z}" height="${z}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const G = {
    feed: '<path d="M5 4v16M12 4v16M19 4v16"/><circle cx="5" cy="9" r="2.400"/><circle cx="12" cy="15" r="2.400"/><circle cx="19" cy="8" r="2.400"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 4 6 4 9s-1 6-4 9c-3-3-4-6-4-9s1-6 4-9z"/>',
    rx: '<path d="M6 3h9l4 4v14H6zM9 12h7M9 16h5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    chat: '<path d="M5 5h14v10h-8l-4 4v-4H5z"/>',
    set: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
    tick: '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    warn: '<path d="M12 4l9 16H3zM12 10v4M12 17v.1"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    vac: '<path d="M18 2.500l3.500 3.500M19.700 4.300l-3 3M14 5l5 5M16.500 7.500l-8.500 8.500-4 0 0-4L12.500 3.500M4 16l-2 5" transform="rotate(0)"/><path d="M10 9l2 2M7.500 11.500l2 2"/>',
    case: '<path d="M8 4H5v17h14V4h-3"/><rect x="8" y="2.500" width="8" height="4" rx="1.500"/><path d="M8.500 13h2l1.500-3 2 5.500 1.200-2.500h1.300"/>',
    home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
    find: '<circle cx="11" cy="11" r="7"/><path d="M16.500 16.500L21 21"/>',
    pen: '<path d="M4 20l1-5L16 4l4 4L9 19zM13 7l4 4"/>',
    wa: '<path d="M4 20l1.300-4A8.500 8.500 0 1 1 8.500 19z"/><path d="M9 9c0 3.500 2.500 6 6 6l.8-1.800-2-1-1 .9c-1-.4-1.700-1.100-2.100-2.100l.9-1-1-2z" fill="currentColor" stroke="none"/>',
  };
  const nf = (x, d = 0) => Number(x).toLocaleString('en-IN', { maximumFractionDigits: d });
  const iso = (d) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const addD = (n) => {
    const d = new Date();
    d.setDate(d.getDate() + n);
    return iso(d);
  };
  const fd = (s) => {
    if (!s) return '';
    const [y, m, d] = s.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };
  const ft = (t) => new Date(t).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
  const amt = (x, p) => {
    const w = p.f !== 'bottle' && p.f !== 'can';
    return x >= 1000 ? nf(x / 1000, x >= 1e5 ? 0 : 1) + (w ? ' kg' : ' L') : nf(x) + (w ? ' g' : ' ml');
  };
  const total = (l, r) => {
    const p = by(l.p),
      f = r.f0 || farm(r.farm);
    if (!f || !(l.dose > 0) || !(l.days > 0)) return null;
    return daily(l.dose, unit(l), f) * l.days;
  };
  /* dose units: by drinking water, by feed, or by flock size. l.u is the doctor's choice, otherwise the product's usual unit */
  const unit = (l) => l.u || by(l.p).du;
  const basis = (u) => u.split('/')[1];
  const UT = { '1000 L': '1,000 L water', tonne: '1 tonne feed', '10,000 birds': '10,000 birds' };
  const unitT = (u) => u.split('/')[0] + ' per ' + UT[basis(u)];
  const unitsFor = (p) =>
    (p.f === 'bottle' || p.f === 'can' ? ['ml', 'L'] : ['g', 'kg']).flatMap((m) =>
      Object.keys(UT).map((b) => m + '/' + b),
    );
  const daily = (dose, u, f) =>
    dose *
    (/^(kg|L)\//.test(u) ? 1000 : 1) *
    { '1000 L': f.w / 1000, tonne: f.fd / 1000, '10,000 birds': f.birds / 1e4 }[basis(u)];
  /* same daily amount in another unit; a new basis needs the farm's water, feed and birds, so without a farm the dose is left empty */
  const conv = (from, u, f) => {
    if (!(from.dose > 0)) return null;
    const g = basis(from.u) === basis(u) ? { w: 1, fd: 1, birds: 1 } : f;
    return g ? Number((daily(from.dose, from.u, g) / daily(1, u, g)).toPrecision(4)) : null;
  };
  /* 'feed' or 'water' when the chosen unit moves a product away from its usual route */
  const moved = (l) => {
    const a = basis(unit(l)),
      b = basis(by(l.p).du);
    return a === b || a === '10,000 birds' ? '' : a === 'tonne' ? 'feed' : 'water';
  };
  const whenT = (l) => ({ feed: 'In all feed', water: 'In the drinking water' })[moved(l)] || by(l.p).when;
  const packs = (l, r) => {
    const t = total(l, r);
    return t ? Math.max(1, Math.ceil(t / by(l.p).pack[0] - 1e-9)) : 1;
  };
  const code = () => {
    const a = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ',
      b = crypto.getRandomValues(new Uint8Array(10));
    return [...b].map((x) => a[x % 32]).join('');
  };

