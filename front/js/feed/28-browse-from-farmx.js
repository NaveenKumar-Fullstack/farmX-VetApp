  /* ===== BROWSE FROM FARMX: products with their values. A chosen product becomes an ingredient (D.fx) and keeps its values as its own table */
  const FXT = {
    full: ['Full feed', 'Full feed'],
    conc: ['Layer concentrate', 'Concentrate', 45],
    five: ['5% premix or crumble', 'Concentrate', 8],
    raw: ['Raw materials', 'Cereal'],
    vit: ['Vitamins and trace minerals', 'Premix'],
    add: ['Additives', 'Premix'],
    min: ['Minerals', 'Mineral'],
    aa: ['Amino acids', 'Amino acid'],
  };
  const FXS = { ing: ['full', 'conc', 'five', 'raw'], sup: ['vit', 'add', 'min', 'aa', 'five'] };
  const vx = (m) => ({
    va: 2e7 * m,
    vd: 5e6 * m,
    ve: 4e4 * m,
    vk: 6e3 * m,
    b1: 4e3 * m,
    b2: 1.2e4 * m,
    b3: 6e4 * m,
    b5: 2e4 * m,
    b6: 6e3 * m,
    b7: 100 * m,
    b9: 2e3 * m,
    b12: 40 * m,
  });
  /* dm me cp ee cf ash starch sugar ca tp avp na k cl la lys met mc thr trp arg ile val: starting figures for the type of product, to be checked against the bag */
  const FXC = [
    [
      'fxl1',
      'Layer chick crumble, 0–8 weeks',
      'full',
      42,
      0,
      [
        89, 2850, 20, 3.5, 4.5, 6.5, 38, 3, 1.0, 0.7, 0.45, 0.18, 0.85, 0.22, 1.5, 1.0, 0.45, 0.76, 0.66, 0.19, 1.12,
        0.71, 0.79,
      ],
      'guar',
    ],
    [
      'fxl2',
      'Pullet grower mash, 9–16 weeks',
      'full',
      36,
      0,
      [
        89, 2700, 16.5, 3, 6, 6.5, 36, 3, 1.0, 0.68, 0.4, 0.17, 0.8, 0.2, 1.2, 0.74, 0.36, 0.62, 0.53, 0.16, 0.88, 0.58,
        0.65,
      ],
      'whem',
    ],
    [
      'fxl3',
      'Layer mash, phase 1',
      'full',
      38,
      0,
      [
        89, 2600, 17, 3.5, 5.5, 13, 34, 3, 3.9, 0.62, 0.38, 0.17, 0.78, 0.2, 1.6, 0.76, 0.39, 0.66, 0.54, 0.16, 0.92,
        0.61, 0.68,
      ],
      'whem',
    ],
    [
      'fxl4',
      'Layer mash, phase 2',
      'full',
      36,
      0,
      [
        89, 2550, 16, 3.2, 6, 13.5, 34, 3, 4.1, 0.6, 0.35, 0.17, 0.76, 0.2, 1.4, 0.7, 0.36, 0.61, 0.5, 0.15, 0.86, 0.57,
        0.64,
      ],
      'whem',
    ],
    [
      'fxb1',
      'Broiler pre-starter crumble',
      'full',
      50,
      0,
      [
        89, 2950, 22.5, 4.5, 3.5, 6, 38, 3, 0.96, 0.72, 0.48, 0.21, 0.95, 0.22, 1.8, 1.28, 0.55, 0.94, 0.83, 0.21, 1.38,
        0.86, 0.96,
      ],
      'guar',
    ],
    [
      'fxb2',
      'Broiler starter crumble',
      'full',
      48,
      0,
      [
        89, 3020, 21.5, 5, 3.5, 5.8, 39, 3, 0.9, 0.68, 0.45, 0.19, 0.9, 0.21, 2.0, 1.18, 0.53, 0.89, 0.78, 0.2, 1.28,
        0.8, 0.9,
      ],
      'guar',
    ],
    [
      'fxb3',
      'Broiler finisher pellet',
      'full',
      47,
      0,
      [
        89, 3150, 19.5, 6.5, 3.5, 5.4, 41, 3, 0.8, 0.6, 0.4, 0.18, 0.82, 0.2, 2.6, 1.05, 0.49, 0.82, 0.7, 0.18, 1.13,
        0.72, 0.81,
      ],
      'guar',
    ],
    [
      'fxp1',
      'Breeder laying mash',
      'full',
      36,
      0,
      [
        89, 2720, 15.5, 3.5, 5, 10.5, 38, 3, 3.1, 0.6, 0.37, 0.17, 0.72, 0.2, 1.5, 0.65, 0.34, 0.58, 0.47, 0.15, 0.82,
        0.54, 0.62,
      ],
      'whem',
    ],
    [
      'fxc1',
      'Layer concentrate 35%, used at 25%',
      'conc',
      52,
      250,
      [90, 2050, 35, 3, 7, 30, 4, 4, 12, 1.4, 0.95, 0.6, 1.3, 0.55, 0.8, 1.95, 1.0, 1.5, 1.2, 0.38, 2.2, 1.4, 1.55],
      'sg',
      1,
    ],
    [
      'fxc2',
      'Pullet grower concentrate 34%, used at 25%',
      'conc',
      50,
      250,
      [
        90, 2150, 34, 3, 7.5, 22, 4, 4, 3.4, 1.5, 1.05, 0.6, 1.35, 0.55, 0.8, 1.85, 0.8, 1.3, 1.15, 0.38, 2.2, 1.4,
        1.55,
      ],
      'sg',
      1,
    ],
    [
      'fxc3',
      'Broiler concentrate 40%, used at 35%',
      'conc',
      62,
      350,
      [90, 2700, 40, 7, 5.5, 12, 4, 5, 2.4, 1.5, 1.0, 0.45, 1.7, 0.45, 2.8, 2.7, 1.15, 1.75, 1.6, 0.46, 2.7, 1.65, 1.8],
      'sg',
      1,
    ],
    [
      'fxv1',
      'Layer 5% premix',
      'five',
      68,
      50,
      [92, 1000, 15, 1, 3, 60, 0, 0, 16, 5.2, 4.3, 2.8, 0.3, 3.6, 0.2, 2.0, 2.6, 2.8, 0.75, 0.15, 0.6, 0.4, 0.5],
      'wtm',
      1,
    ],
    [
      'fxv2',
      'Layer 5% crumble',
      'five',
      70,
      50,
      [91, 1400, 21, 2, 4, 48, 2, 2, 14, 4.8, 4.0, 2.8, 0.5, 3.6, 0.4, 2.4, 2.7, 3.0, 0.95, 0.22, 1.1, 0.7, 0.8],
      'guar',
      1,
    ],
    [
      'fxv3',
      'Broiler 5% premix',
      'five',
      82,
      50,
      [92, 1300, 24, 2, 3, 46, 0, 0, 12, 5.6, 4.6, 3.0, 0.3, 3.4, 0.3, 4.6, 4.3, 4.5, 1.6, 0.2, 0.9, 0.5, 0.8],
      'wtm',
      1,
    ],
    ['fxa1', 'Layer vitamin premix', 'vit', 600, 0.5, [95], 'wvit', 0, vx(1)],
    ['fxa2', 'Broiler vitamin premix', 'vit', 650, 0.5, [95], 'wvit', 0, vx(1.2)],
    ['fxa3', 'Breeder vitamin premix', 'vit', 800, 0.5, [95], 'wvit', 0, vx(1.5)],
    [
      'fxa4',
      'Trace mineral premix, sulphate',
      'vit',
      120,
      1,
      [95],
      'wtm',
      0,
      { zn: 8e4, mn: 9e4, fe: 5e4, cu: 1e4, i: 1e3, se: 250 },
    ],
    [
      'fxa5',
      'Trace mineral premix, organic',
      'vit',
      320,
      0.5,
      [95],
      'wtm',
      0,
      { zn: 8e4, mn: 8e4, fe: 4e4, cu: 1.6e4, i: 2e3, se: 400 },
    ],
    ['fxd1', 'Phytase, high strength', 'add', 1100, 0.05, [95], 'wtan', 0, 0, 'phy'],
    ['fxd2', 'Multi-enzyme with xylanase', 'add', 480, 0.25, [95], 'wtub', 0, 0, 'xyl'],
    ['fxd3', 'Broad toxin binder with yeast wall', 'add', 220, 1, [95], 'wclay'],
    ['fxd4', 'Butyrate, coated', 'add', 380, 0.5, [95], 'wthr'],
    ['fxm1', 'MDCP (21% P)', 'min', 72, 0, [97, 0, 0, 0, 0, 85, 0, 0, 17, 21, 18.5, 0.1, 0.1, 0.05], 'wdcp'],
    ['fxm2', 'Coarse limestone, 2–4 mm', 'min', 4.5, 0, [99, 0, 0, 0, 0, 95, 0, 0, 37], 'wstone'],
    [
      'fxx1',
      'Liquid methionine (MHA, 88%)',
      'aa',
      240,
      0,
      [88, 3600, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 66, 66],
      'wsoyoil',
    ],
  ].map(([id, n, k, p, dose, a, ph, vit, x, enz]) => ({ id, n, k, p, dose, a, ph: 'p_' + id, vit, x, enz }));
  const fxAll = () => [
    ...(D.fxc || []).map((c) => ({ ...c, own: 1 })),
    ...FXC.filter((c) => !(D.fxc || []).some((q) => q.id === c.id)),
  ];
  /* a product as a table row of the library */
  const fxRow = (c) => ({
    id: c.id,
    n: c.n,
    g: c.g || FXT[c.k][1],
    p: c.p || 0,
    v: Object.fromEntries(COLS.map((k, i) => [k, c.a[i] || 0])),
    x: { ...c.x },
    x0: { ...c.x },
    dg: {},
    k: c.k,
    vit: c.vit,
    enz: c.enz,
    dose: c.dose,
    max: c.max ?? FXT[c.k][2],
    src: c.own ? 'Your FarmX product list' : 'Starting figures for this type of product. Check them against the bag',
  });
  const fxLib = () =>
    (D.fx || []).forEach((id) => {
      const c = fxAll().find((q) => q.id === id) || D.fxk?.[id];
      if (!c) return;
      L[id] = fxRow(c);
      DOSE[id] = c.dose || 0;
      PHO[id] = c.ph;
      PN[id] = CP;
    });
  /* what the shelf shows: products plus the matching ingredients the program already holds */
  const fxShelf = (k) => {
    const have = new Set(D.fx || []),
      lib0 = Object.values(L)
        .filter((g) => !have.has(g.id) && !g.id.startsWith('my') && g.id !== 'other')
        .filter((g) =>
          k === 'five'
            ? g.id === 'sg'
            : k === 'conc'
              ? g.id === 'lc27'
              : k === 'raw'
                ? !isSup(g.id) && !['Concentrate', 'Full feed'].includes(g.g)
                : k === 'vit'
                  ? g.g === 'Premix' && !ADD.includes(g.id)
                  : k === 'add'
                    ? ADD.includes(g.id)
                    : k === 'min'
                      ? g.g === 'Mineral'
                      : k === 'aa'
                        ? g.g === 'Amino acid'
                        : false,
        )
        .sort((a, b) => GO.indexOf(a.g) - GO.indexOf(b.g) || ORD(a.id) - ORD(b.id))
        .map((g) => ({ id: g.id, k, g, dose: DOSE[g.id] || (k === 'five' ? 50 : 0) }));
    return [
      ...fxAll()
        .filter((c) => c.k === k)
        .map((c) => ({ id: c.id, k, g: (have.has(c.id) && L[c.id]) || fxRow(c), dose: c.dose, ph: c.ph, own: c.own })),
      ...lib0,
    ];
  };
  const XN = Object.fromEntries(ATL.flatMap(([g, ps]) => ps.map(([k, n, u]) => [k, [n, u]])));
  /* every value the product fills in */
  const fxVals = (g, n = 99) => {
    const K = ['me', 'cp', 'lys', 'met', 'ca', 'avp', 'na'],
      o = (x) => (n < 99 && K.includes(x.k) ? K.indexOf(x.k) - 9 : 0),
      a = NUT.filter((x) => x.k !== 'deb' && g.v[x.k])
        .sort((p, q) => o(p) - o(q))
        .map((x) => [x.s, nv(x.k, g.v[x.k])]),
      b = Object.entries(g.x || {})
        .filter(([k, v]) => v != null && XN[k] && !COLS.includes(k) && g.k === 'vit')
        .map(([k, v]) => [
          XN[k][0],
          (v >= 1e6 ? fk(v / 1e6) + ' million ' : fx(v, 0) + ' ') + XN[k][1].replace('/kg', ''),
        ]);
    return [...a, ...b].slice(0, n);
  };
  const valGrid = (g) => {
    const r = fxVals(g);
    return r.length
      ? `<div class="vg9">${r.map(([a, b]) => `<span><small>${a}</small><b>${b}</b></span>`).join('')}</div>`
      : '';
  };
  const fxBar = (s) =>
    `<section class="mesh fxb"><div><h2>Browse from FarmX</h2><p>${s === 'ing' ? 'Full feed, layer concentrate, 5% premix or crumble, and raw materials.' : 'Vitamins, trace minerals, additives, minerals, amino acids and 5% premixes.'} Pick a product and its values fill in.</p></div>${btn(SVG('<circle cx="11" cy="11" r="6.500"/><path d="M16 16l5 5"/>') + 'Browse', 'fxOpen:' + s)}</section>`;
  A.fxOpen = (s) => {
    U.fxs = s;
    U.fxk = FXS[s][0];
    U.fxq = '';
    DLG = 'fx';
  };
  A.fxTab = (k) => {
    U.fxk = k;
    U.fxq = '';
  };
  DL.fx = () => {
    const f = F(),
      T = FXS[U.fxs || 'ing'],
      q = (U.fxq || '').toLowerCase().trim(),
      R = (q ? T.flatMap(fxShelf) : fxShelf(U.fxk)).filter(
        (c) => !q || (c.g.n + ' ' + (ALT[c.id] || '')).toLowerCase().includes(q),
      ),
      mine = (D.fxc || []).length;
    return [
      'Browse from FarmX',
      `<div class="fr"><label class="l">Search<input class="f" data-b="u.fxq" data-t="s" data-live value="${esc(U.fxq || '')}" placeholder="layer concentrate, crumble, phytase"></label></div><div class="chips gp" style="margin:10px 0 12px">${T.map((k) => `<button type="button" class="b sm" data-a="fxTab:${k}" aria-pressed="${!q && U.fxk === k}">${FXT[k][0]}</button>`).join('')}</div>
 <div class="ig pk9 sm9">${
   R.map((c) => {
     const g = c.g,
       on = !!rowOf(f, c.id),
       v = fxVals(g, c.k === 'vit' ? 4 : 6),
       ph = PHO[c.id] || c.ph;
     return `<article class="${on ? 'on' : ''}"><button data-a="fxAdd:${c.id}" aria-pressed="${on}" aria-label="${esc(g.n)}"><i class="ph ph-${ph}" aria-hidden="true"></i>${on ? `<span class="tk">${SVG('<path d="M5 12.500l4.500 4.500L19 7.500"/>')}</span>` : ''}</button><div><h3>${esc(g.n)}</h3>${v.length ? `<span class="fv9">${v.map(([a, b]) => `<span>${a} <b>${b}</b></span>`).join('')}</span>` : ''}<p class="fd9"><b>${rs(g.p)}</b>/kg${c.dose ? ` · ${fk(c.dose)} kg per tonne` : ''}</p>${btn(on ? 'In this feed' : 'Choose', 'fxAdd:' + c.id, 'sm' + (on ? '' : ' p'))}</div></article>`;
   }).join('') || '<p class="m">No product matches. Try another name.</p>'
 }</div>
 <p class="m" style="margin-top:14px">${mine ? mine + ' products come from the FarmX list you loaded. The rest are' : 'These are'} starting products with typical values and prices, not live FarmX listings. Load your FarmX product list to show the real ones, and check values against the bag.</p><div class="act">${btn('Load FarmX product list', 'fxIn')}${btn('See the list layout', 'fxLay')}${mine ? btn('Remove loaded list', 'fxClr') : ''}${mkA('Open FarmX store', 'b')}</div>`,
      1,
    ];
  };
  A.fxAdd = (id) => {
    const f = F();
    if (!L[id]) {
      const c = fxAll().find((q) => q.id === id);
      if (!c) return;
      D.fx.push(id);
      D.fxk[id] = c;
      lib();
    }
    const g = L[id],
      d = DOSE[id] || (id === 'sg' ? 50 : 0);
    both(f).forEach((x) => {
      if (!rowOf(x, id)) {
        addRow(x, id, d);
        enz(x, id, true);
        reOpt(x);
      }
    });
    U.ro = null;
    U.pk = id;
    U.pkf = 1;
    DLG = 'pk';
  };
  A.fxBack = () => {
    U.pkf = 0;
    DLG = 'fx';
  };
  const sepV = (f) =>
    f.rows.filter((r) => L[r.id]?.g === 'Premix' && (['vitpx', 'tmpx', 'mypmx'].includes(r.id) || L[r.id].k === 'vit'));
  A.fxSolo = () => {
    both(F()).forEach((f) => {
      sepV(f).forEach((r) => rmRow(f, r.id));
      reOpt(f);
    });
    toast('Separate vitamin and trace mineral premixes removed');
  };
  A.fxWhole = (id) => {
    const go = () => {
      const f = F();
      edited(f);
      f.rows = [{ id, kg: 1000, lo: 100 }];
      f.phy = false;
      f.xyl = false;
      f.opt = 0;
      U.ro = null;
      DLG = null;
      U.pkf = 0;
      A.go('form');
      toast('This feed is now ' + L[id].n + ' alone, checked against the bird’s needs');
    };
    F().rows.some((r) => r.id !== id)
      ? ask('Use this full feed alone?', 'The other ingredients in ' + F().name + ' are taken out.', 'Use it alone', go)
      : go();
  };
  /* product list from FarmX: one product a row */
  const FXH = [
    'name',
    'type',
    'price',
    'kg per tonne',
    'moisture',
    ...COLS.filter((k) => k !== 'dm'),
    'va',
    'vd',
    've',
    'zn',
    'mn',
    'fe',
    'cu',
    'i',
    'se',
  ];
  A.fxLay = () =>
    dl(
      'FarmX product list layout.csv',
      csv([
        FXH,
        ...['fxl3', 'fxc1', 'fxv2', 'fxa1'].map((i) => {
          const c = FXC.find((q) => q.id === i),
            r = fxRow(c);
          return [
            c.n,
            FXT[c.k][0],
            c.p,
            c.dose || '',
            100 - r.v.dm,
            ...FXH.slice(5).map((k) => (COLS.includes(k) ? r.v[k] || '' : (r.x[k] ?? ''))),
          ];
        }),
      ]),
    );
  const fxType = (t) => {
    t = t.toLowerCase();
    return /full|complete|finished|mash|pellet/.test(t)
      ? 'full'
      : /\b(2\.5|5)\s*%|crumble/.test(t)
        ? 'five'
        : /conc/.test(t)
          ? 'conc'
          : /vit|trace/.test(t)
            ? 'vit'
            : /add|enzyme|binder|acidif|probio/.test(t)
              ? 'add'
              : /amino/.test(t)
                ? 'aa'
                : /mineral|calcium|phosph/.test(t)
                  ? 'min'
                  : /raw|ingredient|cereal|protein|oil|fat/.test(t)
                    ? 'raw'
                    : null;
  };
  A.fxIn = () =>
    pickFor('fxIn', '.csv,.txt', (t) => {
      const R = rCSV(t),
        h = (R[0] || []).map((x) => x.toLowerCase().trim());
      if (!h.includes('name') || !h.includes('type')) {
        toast('The first row needs column names, including “name” and “type”. Press “See the list layout”.');
        render();
        return;
      }
      let n = 0;
      const miss = [];
      R.slice(1).forEach((r) => {
        const c = (k) => (h.includes(k) ? (r[h.indexOf(k)] || '').trim() : ''),
          nu = (k) => {
            const v = num(c(k).replace(/[₹,% ]/g, ''));
            return v != null && v >= 0 ? v : null;
          },
          nm = c('name'),
          k = fxType(c('type'));
        if (!nm) return;
        if (!k) {
          miss.push(nm);
          return;
        }
        const id = 'fi_' + nm.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
          x = {};
        Object.keys(XN).forEach((q) => {
          if (!COLS.includes(q) && q !== 'moist' && nu(q) != null) x[q] = nu(q);
        });
        const m = nu('moisture'),
          gr = GO.find((g) => g.toLowerCase() === c('type').toLowerCase());
        const o = {
            id,
            n: nm,
            k,
            g: k === 'raw' ? gr || 'Cereal' : undefined,
            p: nu('price') || 0,
            dose: nu('kg per tonne') || 0,
            a: COLS.map((q) => (q === 'dm' ? (m != null && m < 100 ? 100 - m : nu('dm') || 90) : nu(q) || 0)),
            x,
            ph: FXC.find((q) => q.k === k)?.ph || 'sbm',
            vit: ['conc', 'five'].includes(k) ? 1 : 0,
            enz: /phytase/i.test(nm) ? 'phy' : /xylanase/i.test(nm) ? 'xyl' : undefined,
          },
          i = D.fxc.findIndex((q) => q.id === id);
        i < 0 ? D.fxc.push(o) : (D.fxc[i] = o);
        if (D.fx.includes(id)) {
          D.fxk[id] = { ...o, own: 1 };
          delete D.price[id];
        }
        n++;
      });
      toast(
        n
          ? `${n} FarmX products loaded${miss.length ? '. Type not recognised: ' + miss.slice(0, 3).join(', ') : ''}`
          : 'No products found. Press “See the list layout”.',
      );
      log(n + ' FarmX products loaded');
      render();
    });
  A.fxClr = () =>
    ask(
      'Remove the loaded list?',
      'Products already used in a formula stay there with their values.',
      'Remove list',
      () => {
        D.fxc = [];
      },
    );

