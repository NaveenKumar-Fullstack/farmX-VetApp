  /* ===== STATE AND SHARED LOGIC ===== */
  const $ = (i) => document.getElementById(i),
    esc = (s) =>
      String(s ?? '').replace(
        /[&<>"']/g,
        (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
      );
  const fx = (v, d = 2) =>
      v == null || !isFinite(v)
        ? '–'
        : (+v).toLocaleString('en-IN', { minimumFractionDigits: d, maximumFractionDigits: d }),
    fk = (v) =>
      v == null || !isFinite(v) ? '–' : (+v).toLocaleString('en-IN', { maximumFractionDigits: v < 20 ? 2 : 1 }),
    rs = (v, d = 2) => (v == null || !isFinite(v) ? '–' : (v < 0 ? '−₹' : '₹') + fx(Math.abs(v), d));
  const today = () => {
      const d = new Date();
      return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    },
    uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
    num = (x) => (x === '' || x == null || !isFinite(+x) ? null : +x),
    last = (a) => a[a.length - 1],
    sum = (a) => a.reduce((s, v) => s + (+v || 0), 0),
    dt = (d) =>
      d ? new Date(d + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '–';
  REC.stone = [2, 2, 2.5, 12];
  ALT.lc27 = 'lc layer concentrate cp concentrate';
  ALT.sbm46 += ' soya soy sbm doc';
  ALT.dorb += ' dob';
  ALT.stone = 'stone grit chips limestone marble 34';
  FIX.ca = ['stone', 'lime', 'shell'];
  const EXTRA = [
    ...[
      ['adbind', 'Toxin binder', 120],
      ['adphy', 'Phytase', 600],
      ['adxyl', 'Xylanase', 550],
      ['adprob', 'Probiotic', 350],
      ['adacid', 'Feed acidifier', 160],
      ['adanti', 'Antioxidant', 420],
      ['ademul', 'Fat emulsifier', 260],
      ['adbeta', 'Betaine', 330],
      ['adpig', 'Egg yolk pigment', 900],
      ['adcocc', 'Coccidiostat', 700],
    ].map(([i, n, p]) => [i, n, 'Premix', p, [95]]),
    ['stone', 'Stone grit (34% calcium)', 'Mineral', 4, [99, 0, 0, 0, 0, 92, 0, 0, 34]],
    [
      'lc27',
      'Layer concentrate 27% (check bag)',
      'Concentrate',
      46.5,
      [
        90, 1950, 27, 1.6, 8, 30, 2, 3, 10, 1.1, 0.5, 0.4, 0.9, 0.3, 0.6, 1.346, 0.67, 1.053, 0.851, 0.269, 1.6, 1.115,
        1.145,
      ],
    ],
  ];
  /* Atlas: every parameter an ingredient can carry. k present in COLS = used by the formulation engine */
  const ATL = [
    [
      'Proximate',
      [
        ['moist', 'Moisture', '%'],
        ['cp', 'Crude protein', '%'],
        ['ee', 'Crude fat', '%'],
        ['cf', 'Crude fibre', '%'],
        ['ash', 'Ash', '%'],
      ],
    ],
    [
      'Energy',
      [
        ['ge', 'Gross energy', 'kcal/kg'],
        ['ame', 'AME', 'kcal/kg'],
        ['me', 'ME (AMEn)', 'kcal/kg'],
        ['de', 'DE', 'kcal/kg'],
        ['ne', 'NE', 'kcal/kg'],
      ],
    ],
    [
      'Total amino acids',
      [
        ['tlys', 'Lysine, total', '%'],
        ['tmet', 'Methionine, total', '%'],
        ['tmc', 'Met + Cys, total', '%'],
        ['tthr', 'Threonine, total', '%'],
        ['ttrp', 'Tryptophan, total', '%'],
        ['targ', 'Arginine, total', '%'],
        ['tile', 'Isoleucine, total', '%'],
        ['tval', 'Valine, total', '%'],
      ],
    ],
    [
      'Digestible amino acids',
      [
        ['lys', 'Lysine, digestible', '%'],
        ['met', 'Methionine, digestible', '%'],
        ['mc', 'Met + Cys, digestible', '%'],
        ['thr', 'Threonine, digestible', '%'],
        ['trp', 'Tryptophan, digestible', '%'],
        ['arg', 'Arginine, digestible', '%'],
        ['ile', 'Isoleucine, digestible', '%'],
        ['val', 'Valine, digestible', '%'],
      ],
    ],
    [
      'Major minerals',
      [
        ['ca', 'Calcium', '%'],
        ['tp', 'Phosphorus, total', '%'],
        ['na', 'Sodium', '%'],
        ['k', 'Potassium', '%'],
        ['cl', 'Chloride', '%'],
        ['mg', 'Magnesium', '%'],
        ['s', 'Sulphur', '%'],
      ],
    ],
    [
      'Phosphorus fractions',
      [
        ['phyp', 'Phytate phosphorus', '%'],
        ['avp', 'Available phosphorus', '%'],
      ],
    ],
    [
      'Trace minerals',
      [
        ['fe', 'Iron', 'mg/kg'],
        ['cu', 'Copper', 'mg/kg'],
        ['zn', 'Zinc', 'mg/kg'],
        ['mn', 'Manganese', 'mg/kg'],
        ['se', 'Selenium', 'mg/kg'],
        ['i', 'Iodine', 'mg/kg'],
      ],
    ],
    [
      'Vitamins',
      [
        ['va', 'Vitamin A', 'IU/kg'],
        ['vd', 'Vitamin D3', 'IU/kg'],
        ['ve', 'Vitamin E', 'mg/kg'],
        ['vk', 'Vitamin K', 'mg/kg'],
        ['b1', 'Thiamine', 'mg/kg'],
        ['b2', 'Riboflavin', 'mg/kg'],
        ['b3', 'Niacin', 'mg/kg'],
        ['b5', 'Pantothenic acid', 'mg/kg'],
        ['b6', 'Pyridoxine', 'mg/kg'],
        ['b7', 'Biotin', 'mg/kg'],
        ['b9', 'Folic acid', 'mg/kg'],
        ['b12', 'Vitamin B12', 'mg/kg'],
      ],
    ],
    [
      'Fatty acids',
      [
        ['sfa', 'Saturated', '% of fat'],
        ['mufa', 'MUFA', '% of fat'],
        ['pufa', 'PUFA', '% of fat'],
        ['o3', 'Omega-3', '% of fat'],
        ['o6', 'Omega-6', '% of fat'],
        ['la', 'Linoleic acid, in the ingredient', '%'],
      ],
    ],
    [
      'Carbohydrates',
      [
        ['starch', 'Starch', '%'],
        ['sugar', 'Sugars', '%'],
        ['nsp', 'NSP', '%'],
        ['rst', 'Resistant starch', '%'],
      ],
    ],
    [
      'Fibre fractions',
      [
        ['ndf', 'NDF', '%'],
        ['adf', 'ADF', '%'],
        ['adl', 'ADL', '%'],
        ['sfib', 'Soluble fibre', '%'],
        ['ifib', 'Insoluble fibre', '%'],
      ],
    ],
    [
      'Anti-nutritional factors',
      [
        ['tan', 'Tannins', '%'],
        ['phyt', 'Phytate', '%'],
        ['tia', 'Trypsin inhibitor', 'mg/g'],
        ['lec', 'Lectins', 'mg/g'],
      ],
    ],
    [
      'Mycotoxins',
      [
        ['afb1', 'Aflatoxin B1', 'ppb'],
        ['don', 'DON', 'ppb'],
        ['fum', 'Fumonisins B1+B2', 'ppb'],
        ['zen', 'Zearalenone', 'ppb'],
        ['ota', 'Ochratoxin A', 'ppb'],
        ['t2', 'T-2 + HT-2', 'ppb'],
      ],
    ],
    [
      'Processing quality',
      [
        ['ps', 'Protein solubility in KOH', '%'],
        ['pdi', 'PDI', '%'],
        ['ure', 'Urease', 'pH rise'],
        ['rl', 'Reactive lysine', '% of total'],
      ],
    ],
    [
      'Fat quality',
      [
        ['ffa', 'Free fatty acids', '%'],
        ['pv', 'Peroxide value', 'meq/kg'],
        ['anv', 'Anisidine value', ''],
      ],
    ],
    [
      'Physical',
      [
        ['bd', 'Bulk density', 'kg/m³'],
        ['psz', 'Mean particle size', 'µm'],
        ['flow', 'Angle of repose', '°'],
      ],
    ],
    [
      'Contaminants',
      [
        ['pb', 'Lead', 'mg/kg'],
        ['cd', 'Cadmium', 'mg/kg'],
        ['as', 'Arsenic', 'mg/kg'],
        ['hg', 'Mercury', 'mg/kg'],
        ['pest', 'Pesticide residues', 'mg/kg'],
        ['urea', 'Urea (adulterant)', '%'],
        ['sand', 'Sand and silica', '%'],
      ],
    ],
  ];
  const PR = {};
  ATL.forEach(([g, l]) => l.forEach(([k, n, u]) => (PR[k] = { k, n, u, g })));
  const TOX = ['afb1', 'ota', 'zen', 'don', 'fum', 't2'];
  const METH = [
      'Wet chemistry',
      'Kjeldahl / Dumas',
      'HPLC',
      'LC-MS/MS',
      'ICP-OES',
      'ICP-MS',
      'GC-FID',
      'ELISA',
      'NIR',
      'Calculation',
      'Published table',
      'Supplier sheet',
    ],
    KIND = ['Measured', 'NIR predicted', 'Estimated', 'Literature'];
  /* reference digestibility used only to turn a TOTAL amino acid result into a digestible one */
  const DIGC = {
    Cereal: [82, 89, 87, 81, 81, 88, 88, 85],
    'Cereal by-product': [72, 79, 73, 69, 75, 85, 76, 76],
    'Plant protein': [90, 91, 87, 85, 89, 93, 88, 87],
    'Animal protein': [82, 86, 75, 80, 78, 85, 83, 82],
    Concentrate: [88, 93, 90, 86, 88, 92, 88, 87],
  };
  const digc = (g, k) => {
    if (g?.dg?.[k]) return g.dg[k];
    const a = DIGC[g?.g];
    return a ? a[AA.indexOf(k)] / 100 : 1;
  };
  const PCOST = {
    cp: 600,
    moist: 150,
    ee: 500,
    cf: 500,
    ash: 250,
    ca: 350,
    tp: 400,
    na: 400,
    lys: 4500,
    met: 4500,
    thr: 4500,
    me: 900,
    afb1: 1500,
    fum: 1500,
    ps: 500,
    tia: 1800,
  };
  const PMXD = [
    ['Vitamin A', 'IU', 10000, 1000000, 650, 1],
    ['Vitamin D3', 'IU', 2500, 500000, 700, 1],
    ['Vitamin E', 'mg', 20, 500, 900, 1],
    ['Vitamin K3', 'mg', 2.5, 430, 900, 1],
    ['Vitamin B1', 'mg', 2, 980, 2200, 1],
    ['Vitamin B2', 'mg', 5, 800, 1900, 1],
    ['Vitamin B6', 'mg', 3.5, 980, 1900, 1],
    ['Vitamin B12', 'mg', 0.015, 10, 900, 1],
    ['Niacin', 'mg', 30, 990, 600, 1],
    ['Pantothenic acid', 'mg', 10, 900, 900, 1],
    ['Folic acid', 'mg', 1, 950, 2600, 1],
    ['Biotin', 'mg', 0.1, 20, 900, 1],
    ['Iron', 'mg', 40, 300, 60, 0],
    ['Copper', 'mg', 8, 250, 280, 0],
    ['Zinc', 'mg', 80, 720, 260, 0],
    ['Manganese', 'mg', 90, 600, 130, 0],
    ['Selenium', 'mg', 0.25, 10, 250, 0],
    ['Iodine', 'mg', 1, 620, 3500, 0],
  ];
  /* General white-layer curve so a new flock has something to compare with. Editable per flock. */
  const CUR = {
    hd: [
      [18, 5],
      [20, 45],
      [22, 80],
      [24, 92],
      [27, 95.5],
      [34, 96],
      [42, 94.5],
      [50, 92],
      [60, 88],
      [70, 84],
      [80, 79],
      [90, 73],
      [100, 67],
    ],
    ew: [
      [18, 43],
      [20, 46],
      [24, 52.5],
      [28, 56.5],
      [34, 59],
      [42, 60.3],
      [50, 61.2],
      [60, 62],
      [80, 63],
      [100, 63.5],
    ],
    fi: [
      [18, 82],
      [20, 92],
      [24, 102],
      [28, 107],
      [40, 109],
      [60, 110],
      [100, 111],
    ],
    bw: [
      [18, 1.25],
      [24, 1.45],
      [30, 1.52],
      [50, 1.6],
      [80, 1.67],
      [100, 1.7],
    ],
  };
  const at = (c, x) => {
    if (x <= c[0][0]) return c[0][1];
    for (let i = 1; i < c.length; i++)
      if (x <= c[i][0]) {
        const [a, b] = c[i - 1],
          [p, q] = c[i];
        return b + ((q - b) * (x - a)) / (p - a);
      }
    return last(c)[1];
  };
  const target = (fl, age) => {
    const s = fl.adj || {};
    return {
      hd: at(CUR.hd, age) + (s.hd || 0),
      ew: at(CUR.ew, age) + (s.ew || 0),
      fi: at(CUR.fi, age) + (s.fi || 0),
      bw: at(CUR.bw, age) + (s.bw || 0),
    };
  };

  const newForm = (o) => ({
    id: uid(),
    name: 'New formula',
    sp: 'layer',
    breed: 'bovansw',
    phase: 'w1',
    eat: 108,
    farm: '',
    shed: '',
    date: today(),
    tgt: {},
    rows: [],
    ratios: [],
    phy: true,
    xyl: false,
    safe: false,
    cpw: 0,
    tox: true,
    ban: [],
    versions: [],
    status: 'Draft',
    log: [],
    ...o,
  });
  function fresh() {
    const R = (a) => a.map(([id, kg]) => ({ id, kg }));
    return {
      v: 1,
      user: '',
      role: 'nut',
      ing: {},
      price: { maize: 30, sbm46: 73.5, dorb: 23.5, sg: 73, lc27: 46.5 },
      ph: {},
      mkt: 'https://www.farmxlabs.com/',
      lots: [],
      sup: [],
      stock: {},
      farms: [],
      runs: [],
      mixt: [],
      models: [],
      trials: [],
      curve: null,
      reqs: [],
      log: [],
      flocks: [],
      fx: [],
      fxk: {},
      fxc: [],
      forms: [
        newForm({
          name: 'Example layer, 38 weeks',
          ex: 1,
          tgt: { me: [2500, null] },
          rows: R([
            ['maize', 595.5],
            ['sbm46', 215],
            ['dorb', 25],
            ['stone', 110],
            ['sg', 50],
            ['met', 0.35],
            ['soda', 1],
            ['val', 0.4],
            ['dcp', 2.75],
          ]),
        }),
        newForm({
          name: 'Example layer, 64 weeks',
          ex: 1,
          phase: 'w2',
          eat: 110,
          tgt: { me: [2500, null] },
          rows: R([
            ['maize', 604],
            ['sbm46', 190],
            ['dorb', 43.8],
            ['stone', 110],
            ['sg', 50],
            ['met', 0.2],
            ['soda', 1.7],
            ['val', 0.3],
          ]),
        }),
      ],
      lim: { afb1: 20, ota: 100, zen: null, don: 5000, fum: 20000, t2: 250 },
      hm: { pb: 5, cd: 0.5, as: 2, hg: 0.1 },
      coef: { ...NC },
      asm: {
        sd: {
          Cereal: 5,
          'Cereal by-product': 8,
          'Plant protein': 3,
          'Animal protein': 6,
          Mineral: 3,
          'Amino acid': 1,
          'Oil & fat': 1,
          Concentrate: 3,
          Premix: 0,
        },
        rho: 0.8,
        phy: 0.15,
        xyl: 40,
        both: 1,
      },
      dc: { ps: 0.45, psLo: 78, tia: 1.5, tiaHi: 4, rl: 0.8, rlLo: 88, ox: 0.3, oxHi: 10 },
      bio: {
        id: 'sbm46',
        a: { cp: 46, lys: 2.9, price: 45, ps: 82, tia: 2.5, rl: 90, ox: 4 },
        b: { cp: 46, lys: 2.9, price: 43, ps: 62, tia: 2.5, rl: 80, ox: 6 },
      },
      pmx: { kg: 1, over: 15, rows: PMXD.map((r) => r.slice()) },
      plan: {},
      fp: { days: 7, waste: null, sheds: [], inv: null, mode: 'keep' },
      fpm: {},
      pr: {
        birds: 100000,
        fi: 110,
        egg: 5,
        other: 0.3,
        hd: 90,
        ew: 59,
        cost: null,
        diets: [
          ['Diet A', 28, 110, 85],
          ['Diet B', 29, 110, 90],
          ['Diet C', 30, 110, 93],
        ],
      },
      need: { age: 38, hd: 92, ew: 60, bw: 1.55, gain: 0, temp: 27, fi: 108, allow: 0 },
      needB: {
        kg: 2,
        days: 31,
        ends: [10, 21],
        house: 'open',
        waste: 5,
        top: {},
        vent: [],
        env: { open: [{}, {}, {}], ec: [{}, {}, {}] },
        breed: 'ross308ap',
        age: 28,
        bw: 1.68,
        gain: 99,
        temp: 25,
        fi: 148,
        allow: 0,
      },
      needP: {
        breed: 'ps308',
        sex: 'hen',
        age: 32,
        hd: 83,
        ew: 59,
        bw: 3.56,
        gain: 5,
        temp: 25,
        fi: 167,
        allow: 0,
        m: { bw: 4.07, gain: 6, fi: 134, allow: 0 },
      },
      ex: true,
    };
  }
  function examples() {
    D.ex = true;
    const s = [
      { id: 's1', ex: 1, n: 'Example Traders, Guntur', place: 'Guntur', terms: '' },
      { id: 's2', ex: 1, n: 'Example Agro, Tanuku', place: 'Tanuku', terms: '' },
    ];
    D.sup.push(...s);
    const lot = (id, no, sup, date, qty, price, st, res) => ({
      id: uid(),
      ex: 1,
      ing: id,
      no,
      sup,
      state: 'Andhra Pradesh',
      district: 'Guntur',
      crop: '2026',
      season: 'Kharif',
      proc: '',
      date,
      qty,
      price,
      freight: 0.6,
      status: st,
      res: Object.fromEntries(
        Object.entries(res).map(([k, v]) => [
          k,
          { v, m: TOX.includes(k) ? 'ELISA' : 'Wet chemistry', n: 1, date, kind: 'Measured' },
        ]),
      ),
    });
    D.lots.push(
      lot('maize', 'M-101', 's1', '2026-12-02', 12000, 30, 'Accepted', { moist: 12.4, cp: 8.8, afb1: 8 }),
      lot('maize', 'M-102', 's2', '2026-12-10', 9000, 29, 'On hold', { moist: 14.6, cp: 8.1, afb1: 46 }),
      lot('sbm46', 'S-55', 's1', '2026-12-05', 6000, 73.5, 'Accepted', { moist: 11.2, cp: 45.2, ps: 80, tia: 2.8 }),
      lot('sbm46', 'S-56', 's2', '2026-12-12', 6000, 71, 'Accepted', { moist: 11.6, cp: 46.1, ps: 66, tia: 1.9 }),
      lot('dorb', 'D-20', 's1', '2026-12-06', 5000, 23.5, 'Accepted', { moist: 10.1, cp: 14.2, cf: 14.8, sand: 3.1 }),
    );
    Object.assign(D.stock, { maize: 12000, sbm46: 6000, dorb: 5000, stone: 6000, sg: 900, met: 25, soda: 30 });
    D.ph.maize = [
      ['2026-07-01', 26],
      ['2026-08-01', 26.5],
      ['2026-09-01', 27.8],
      ['2026-10-01', 28.4],
      ['2026-11-01', 29.2],
      ['2026-12-01', 30],
    ];
    const f = D.forms[0]?.id,
      rec = (w, hd, ew, fi, bw, temp, ev) => ({ w, hd, ew, fi, bw, temp, mort: 0.1, ev: ev || '' });
    D.flocks.push({
      id: 'ex1',
      ex: 1,
      name: 'Example shed 1',
      birds: 20000,
      breed: 'Bovans White',
      form: f,
      egg: 5,
      cal: 1,
      adj: {},
      recs: [
        rec(33, 94.5, 58.4, 108, 1.5, 27),
        rec(34, 94.8, 58.7, 108, 1.51, 27),
        rec(35, 94.1, 58.9, 107, 1.51, 28),
        rec(36, 93.6, 59.2, 107, 1.52, 28),
        rec(37, 90.2, 58.8, 102, 1.5, 31, 'Heat spell'),
        rec(38, 91.4, 59, 105, 1.51, 28),
      ],
    });
    D.trials.push({
      id: uid(),
      ex: 1,
      name: 'Practice trial: digestible lysine and egg mass',
      unit: 'g egg mass/day',
      x: 'mg lysine per hen per day',
      txt: '600: 49.8 50.6 50.1 49.5\n660: 52.7 53.4 52.2 53.0\n720: 55.1 54.6 55.8 55.0\n780: 56.3 56.9 55.9 56.6\n840: 56.8 56.4 57.1 56.9\n900: 56.7 57.2 56.6 57.0',
    });
  }
  function clearEx() {
    if (D.curve?.ex) D.curve = null;
    for (const k of ['forms', 'lots', 'sup', 'flocks', 'trials', 'models']) D[k] = D[k].filter((x) => !x.ex);
    if (D.ex) {
      D.stock = {};
      delete D.ph.maize;
    }
    D.ex = false;
    D.plan = {};
    D.quo = null;
    for (const x of D.fp.sheds) if (!D.forms.some((f) => f.id === x.form)) x.form = '';
    if (!D.forms.length) D.forms.push(newForm({}));
    U.f = 0;
    U.fl = 0;
  }
  let D = fresh(),
    L = {},
    U = {
      p: 'home',
      f: 0,
      fl: 0,
      ft: 'price',
      q: '',
      g: '',
      bt: 'val',
      bm: 'lys',
      fv: 'now',
      mt: 'bat',
      bw: 'A',
      np: 'snvd',
      nk: 'cp',
      ni: 'sbm46',
      bh: 'maize',
      cmp: 1,
      iv: 'pic',
      nsp: 'layer',
    };
  const log = (m) => {
    D.log.unshift([new Date().toISOString(), D.user || 'No name set', m]);
    D.log.length = Math.min(D.log.length, 400);
  };
  const debOf = (v) => ((v.na || 0) / 23) * 1e4 + ((v.k || 0) / 39.1) * 1e4 - ((v.cl || 0) / 35.45) * 1e4;
  const SI = 'INRAE-CIRAD-AFZ feed tables',
    NOTE = {
      guar: 'Feedipedia, guar meal (churi). Digestibility taken as 80%; energy, tryptophan, potassium and chloride are FarmX estimates',
      rddgs: SI + '; available phosphorus, sodium, potassium and chloride are FarmX estimates',
      rbo: 'FarmX table (rice bran oil is not in the INRAE tables)',
      lyss: 'FarmX table (not in the INRAE tables)',
      choline: 'FarmX table (not in the INRAE tables)',
      stone: 'Your figure: 34% calcium',
      sg: 'Uniquevet SG 50 Gold sheet, protein set to 20% as you decided',
    };
  function lib() {
    L = {};
    [...ROWS, ...EXTRA].forEach((r) => {
      const v = {},
        q = INR[r[0]];
      COLS.forEach((k, i) => (v[k] = q?.[k] ?? r[4][i] ?? 0));
      const x = {},
        dg = {};
      if (q) {
        if (q.meb != null) v.meb = q.meb;
        for (const k in q) if (k !== 'meb' && !COLS.includes(k)) x[k] = q[k];
        AA.forEach((k) => {
          if (q['t' + k]) dg[k] = q[k] / q['t' + k];
        });
      }
      L[r[0]] = {
        id: r[0],
        n: INM[r[0]] || r[1],
        g: r[2],
        p: r[3],
        v,
        x,
        x0: x,
        dg,
        src:
          NOTE[r[0]] ||
          (q ? SI : 0) ||
          (r[0] === 'lc27'
            ? 'Your figures for energy and protein; calcium and phosphorus from the CP Indonesia page; the rest estimated'
            : 'FarmX table'),
      };
    });
    fxLib();
    for (const id in D.ing) {
      const o = D.ing[id],
        b = L[id] || {
          id,
          g: 'Plant protein',
          p: 0,
          v: Object.fromEntries(COLS.map((k) => [k, 0])),
          mine: 1,
          src: 'Added by you',
        };
      L[id] = {
        ...b,
        n: o.n || b.n,
        g: o.g || b.g,
        p: o.p ?? b.p,
        max: o.max ?? b.max,
        x: { ...b.x0, ...Object.fromEntries(Object.entries(o.x || {}).filter((e) => e[1] != null)) },
        v: { ...b.v, ...o.v },
        src: o.v && Object.keys(o.v).length && !b.mine ? b.src + '. Edited by you' : b.src,
      };
      if (o.v?.me != null) delete L[id].v.meb;
    }
    for (const id in D.price) if (L[id] && D.price[id] != null) L[id].p = D.price[id];
    for (const id in L) L[id].v.deb = debOf(L[id].v);
  }
  const breed = (f) => BR[f.sp].find((b) => b[0] === f.breed) || BR[f.sp][0],
    phase = (f) => breed(f)[2].find((p) => p.id === f.phase) || breed(f)[2][0],
    DAILY = ['cp', 'ca', 'avp', 'na', 'cl', 'k', 'la', ...AA];
  function std(f) {
    const b = breed(f),
      p = phase(f),
      m = b[5] || {},
      o = {};
    for (const n of NUT) {
      const k = n.k,
        t = p.t[k],
        c = f.tgt[k];
      if (t == null && !c) continue;
      let [a, z] = t == null ? [null, null] : Array.isArray(t) ? t.slice() : [t, null];
      if (AA.includes(k) && m.aa) a *= m.aa;
      if (k === 'me' && m.me) a += m.me;
      if (k === 'ca' && m.ca && p.ref) a += m.ca;
      if (p.ref && f.eat > 0 && (DAILY.includes(k) || (k === 'me' && p.med))) {
        const q = p.ref / f.eat;
        if (a != null) a *= q;
        if (z != null) z *= q;
      }
      if (c && c[0] != null) {
        a = c[0];
        if (!Array.isArray(t)) z = null;
      }
      if (z == null && a != null && UP[k]) z = a * (p.up?.[k] ?? UP[k]);
      if (c && c[1] != null) z = c[1];
      if (a != null || z != null) o[k] = [a, z];
    }
    return o;
  }
  const recMax = (id, f) => {
    const g = L[id];
    if (g?.max != null) return g.max;
    const r = REC[id],
      p = phase(f);
    if (p.pre && ['stone', 'lime', 'shell'].includes(id)) return 8;
    return r
      ? r[(f.sp === 'broiler' ? 0 : 2) + (p.old ? 1 : 0)]
      : ['Premix'].includes(g?.g)
        ? 1
        : g?.g === 'Concentrate'
          ? 40
          : 100;
  };
  /* values of one lot: its own results over the table, amino acids moved with protein unless tested */
  const CV = {};
  const WPSA = (v) => 155.1 * v.cp + 343 * v.ee + 166.9 * v.starch + 130.1 * v.sugar;
  function lotV(lot) {
    const g = L[lot.ing];
    if (!g) return null;
    const b = g.v,
      x = {};
    for (const k in lot.res) x[k] = lot.res[k].v;
    const v = { ...b },
      dm = x.moist != null ? 100 - x.moist : b.dm,
      q = b.dm ? dm / b.dm : 1;
    v.dm = dm;
    for (const k of COLS) if (k !== 'dm') v[k] = b[k] * q;
    for (const k of COLS) if (x[k] != null) v[k] = x[k];
    if (x.tp != null && x.avp == null && b.tp) v.avp = (b.avp * x.tp) / b.tp;
    AA.forEach((k) => {
      if (x[k] != null) return;
      if (x['t' + k] != null) v[k] = x['t' + k] * digc(g, k);
      else if (b.cp) v[k] = (b[k] * v.cp) / b.cp;
      if (lot.dig?.[k]) v[k] *= lot.dig[k] / digc(g, k);
    });
    const p0 = WPSA(b);
    if (x.me == null && b.me && p0 > 0) v.me = b.me * Math.min(1.12, Math.max(0.8, WPSA(v) / p0));
    if (v.meb != null) {
      if (x.me != null) delete v.meb;
      else v.meb = (b.meb * v.me) / b.me;
    }
    TOX.forEach((k) => {
      if (x[k] != null) v[k] = x[k];
    });
    v.deb = debOf(v);
    return v;
  }
  const okLots = (id) => D.lots.filter((l) => l.ing === id && l.status !== 'Rejected');
  function sdOf(g, k, lot) {
    const r = lot?.res[k];
    if (r?.sd != null) return r.sd;
    const own = D.lots.filter((l) => l.ing === g.id && l.res[k]).map((l) => l.res[k].v);
    if (!lot && own.length >= 5) return sdv(own);
    const pc = ((D.asm.sd[g.g] ?? 4) * (k === 'me' ? 0.45 : AA.includes(k) ? 1.15 : MINR.includes(k) ? 1.8 : 1)) / 100;
    return (g.v[k] || 0) * pc * (r ? 0.35 : lot && lot.res.cp && AA.includes(k) ? 0.6 : 1);
  }
  const MINR = ['ca', 'avp', 'na', 'cl', 'k'];
  function item(r, f) {
    const g = L[r.id],
      lot = r.lot && D.lots.find((l) => l.id === r.lot),
      v0 = lot ? lotV(lot) : g.v,
      v = f.sp === 'broiler' && v0.meb != null ? { ...v0, me: v0.meb } : v0,
      sd = {};
    if (f.safe) for (const n of NUT) sd[n.k] = sdOf(g, n.k, lot);
    return { id: r.id, p: lot && lot.price != null ? lot.price + (lot.freight || 0) : g.p, v, sd, lot };
  }
  const cred = (f) => {
    const a = D.asm,
      c = {};
    if (f.phy) c.avp = a.phy;
    if (f.xyl) c.me = a.xyl * (f.phy ? a.both : 1);
    return c;
  };
  const rowsOf = (f) => f.rows.filter((r) => L[r.id]);
  const raw = (f) => {
    const R = rowsOf(f);
    return R.length > 0 && !R.some((r) => r.kg > 0 && !fixedRow(r));
  };
  function calc(f, rows) {
    const R = (rows || (raw(f) ? [] : rowsOf(f))).filter((r) => r.kg > 0 && L[r.id]),
      T = sum(R.map((r) => r.kg)),
      n = {},
      c = cred(f),
      un = {};
    let cost = 0,
      dm = 0;
    NUT.forEach((x) => (n[x.k] = 0));
    n.ee = 0;
    TOX.forEach((k) => {
      n[k] = 0;
      un[k] = 0;
    });
    const it = (R.sort((a, b) => b.kg - a.kg), R.map((r) => item(r, f)));
    R.forEach((r, j) => {
      const i = it[j];
      cost += r.kg * i.p;
      dm += r.kg * (i.v.dm || 90);
      for (const k in n) {
        if (TOX.includes(k) && i.v[k] == null) {
          un[k] += r.kg;
        } else n[k] += r.kg * (i.v[k] || 0);
      }
    });
    if (T) {
      cost /= T;
      dm /= T;
      for (const k in n) n[k] /= T;
      for (const k in un) un[k] *= 100 / T;
      for (const k in c) n[k] += c[k];
    }
    return { T, cost, n, dm, un, R, it };
  }
  const tol = (k, x) => (k === 'deb' ? 5 : Math.abs(x) * 0.01 + 1e-9),
    status = (k, v, s) =>
      !s
        ? 'na'
        : s[0] != null && v < s[0] - tol(k, s[0])
          ? 'lo'
          : s[1] != null && v > s[1] + tol(k, s[1])
            ? 'hi'
            : 'ok';
  const CORE = ['me', 'cp', 'ca', 'avp', 'na', 'lys', 'met', 'mc', 'thr', 'trp', 'ile', 'val', 'arg'];
  const shorts = (f) => {
    const r = calc(f),
      s = std(f);
    return r.T ? CORE.filter((k) => status(k, r.n[k], s[k]) === 'lo') : [];
  };
  /* feed score: every core need counts the same; met = 100, a shortfall loses 5 points per 1% short, too much scores 70 */
  function score(f) {
    const r = calc(f),
      s = std(f),
      ks = CORE.filter((k) => s[k]);
    if (!r.T || !ks.length) return { s: 0, n: 0, lo: 0, hi: 0, r, std: s };
    let t = 0,
      lo = 0,
      hi = 0;
    ks.forEach((k) => {
      const q = status(k, r.n[k], s[k]);
      if (q === 'lo') {
        lo++;
        t += Math.max(0, 1 - (1 - r.n[k] / s[k][0]) * 5);
      } else if (q === 'hi') {
        hi++;
        t += 0.7;
      } else t++;
    });
    return { s: (t / ks.length) * 100, n: ks.length, lo, hi, r, std: s };
  }
  /* "maize 540, soya 210, stone 110" -> rows */
  function findIng(nm) {
    nm = nm
      .toLowerCase()
      .replace(/[^a-z0-9% ]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!nm) return null;
    if (L[nm]) return nm;
    const G = Object.values(L),
      w = ' ' + nm + ' ';
    return (
      (
        G.find((g) => g.n.toLowerCase() === nm) ||
        G.find((g) => (' ' + (ALT[g.id] || '') + ' ').includes(w)) ||
        G.find((g) => g.n.toLowerCase().startsWith(nm)) ||
        G.find((g) => nm.split(' ').every((x) => (g.n + ' ' + (ALT[g.id] || '')).toLowerCase().includes(x)))
      )?.id || null
    );
  }
  function readMix(t) {
    const o = [],
      miss = [];
    String(t || '')
      .split(/[,;\n]+|\band\b/i)
      .forEach((p) => {
        p = p.trim();
        if (!p) return;
        let m = p.match(/^(.*?)[\s:=\-]+(\d+(?:\.\d+)?)\s*(kgs?|gm?s?|grams?)?$/i),
          n,
          q,
          u;
        if (m) {
          n = m[1];
          q = +m[2];
          u = m[3];
        } else if ((m = p.match(/^(\d+(?:\.\d+)?)\s*(kgs?|gm?s?|grams?)?\s+(?:of\s+)?(.+)$/i))) {
          n = m[3];
          q = +m[1];
          u = m[2];
        } else {
          miss.push(p);
          return;
        }
        const id = findIng(n);
        if (!id) {
          miss.push(n);
          return;
        }
        if (u && /^g/i.test(u)) q /= 1000;
        const e = o.find((r) => r.id === id);
        e ? (e.kg += q) : o.push({ id, kg: q });
      });
    return { rows: o, miss };
  }
  const fixedRow = (r) => r.hold ?? ['Premix', 'Concentrate'].includes(L[r.id].g);
  function specOf(f) {
    const s = std(f);
    if (f.tox)
      TOX.forEach((k) => {
        if (D.lim[k] != null) s[k] = [null, D.lim[k]];
      });
    return s;
  }
  function setup(f) {
    const R = rowsOf(f).filter((r) => !f.ban.includes(r.id)),
      T = 1000;
    /* fixed kilograms are per tonne of feed and never rescaled */ return {
      R,
      T,
      I: R.map((r) => {
        const i = item(r, f),
          h = fixedRow(r) && (r.kg > 0 || r.hold === true),
          q = ((+r.kg || 0) / T) * 100;
        i.lo = h ? q : (r.lo ?? 0);
        i.hi = h ? q : (r.hi ?? recMax(r.id, f));
        return i;
      }),
    };
  }
  function optimise(f, dry, sp) {
    const { R, I } = setup(f);
    if (!R.length) return null;
    const S0 = sp || specOf(f),
      RA = f.ratios.filter((r) => r.a && r.b && (r.lo != null || r.hi != null)),
      OP = { z: f.safe ? 1.645 : 0, credit: cred(f), cpw: f.cpw || 0 };
    let o = formulate(I, S0, RA, OP);
    if (o.status !== 'ok') return o;
    /* where a need cannot be reached, price the mix again at the level that can be, so shadow prices are real rupees and not penalties */
    const U0 = o.unmet;
    if (U0.length) {
      const S1 = {};
      for (const k in S0) S1[k] = S0[k] && S0[k].slice();
      U0.forEach((u) => {
        if (!u.r) S1[u.k][u.s === 'lo' ? 0 : 1] = u.t + (u.s === 'lo' ? -1 : 1) * (u.gap * 1.0005 + 1e-7);
      });
      const q = formulate(I, S1, RA, OP);
      if (q.status === 'ok' && q.unmet.every((u) => u.r || u.gap < tol(u.k, u.t) * 0.2)) o = q;
      o.unmet = U0;
    }
    o.ids = R.map((r) => r.id);
    if (dry) return o;
    /* major ingredients go in whole kilograms; minerals, amino acids and additives under 20 kg keep grams and are solved again around them, so the total stays 1,000 kg */
    const isF = (i) => fixedRow(R[i]) && I[i].lo === I[i].hi,
      big = (i) =>
        !fixedRow(R[i]) && (o.x[i] * 10 >= 20 || !['Mineral', 'Amino acid', 'Premix'].includes(L[R[i].id].g)),
      least = (i) => Math.ceil(I[i].lo * 10 - 1e-6),
      most = (i) => Math.floor(I[i].hi * 10 + 1e-6),
      rnd = (x, i) => {
        if (isF(i)) return +(I[i].lo * 10).toFixed(6);
        const k = x * 10;
        return big(i)
          ? Math.max(least(i), Math.min(most(i), Math.round(k)))
          : k < 0.004
            ? 0
            : k >= 2
              ? Math.round(k * 20) / 20
              : Math.ceil(k * 100 - 0.05) / 100;
      };
    let kg = o.x.map(rnd),
      b = -1;
    kg.forEach((k, i) => {
      if (!fixedRow(R[i]) && (b < 0 || k > kg[b])) b = i;
    });
    if (b >= 0) {
      const rest = +(kg[b] + 1000 - sum(kg)).toFixed(3);
      let best = null;
      if (big(b) && rest % 1) {
        const n0 = Math.floor(rest);
        for (const n of [n0, n0 + 1, n0 - 1]) {
          if (n < least(b) || n > most(b)) continue;
          const q = formulate(
            I.map((t, i) => {
              if (!big(i)) return { ...t };
              const w = (i === b ? n : kg[i]) / 10;
              return { ...t, lo: w, hi: w };
            }),
            S0,
            RA,
            OP,
          );
          if (q.status !== 'ok') continue;
          const g = q.x.map((x, i) => (i === b ? n : big(i) ? kg[i] : rnd(x, i)));
          let c = -1;
          g.forEach((k, i) => {
            if (!isF(i) && !big(i) && (c < 0 || k > g[c])) c = i;
          });
          if (c < 0) continue;
          g[c] = +(g[c] + 1000 - sum(g)).toFixed(3);
          if (g[c] < 0) continue;
          const r = calc(
              f,
              R.map((t, i) => ({ ...t, kg: g[i] })),
            ),
            z = CORE.reduce((s, k) => s + ({ lo: 1e6, hi: 1e4 }[status(k, r.n[k], S0[k])] || 0), 0) + r.cost;
          if (!best || z < best.z) best = { z, g };
        }
      }
      if (best) kg = best.g;
      else kg[b] = rest;
    }
    f.rows.forEach((r) => {
      const i = R.indexOf(r);
      r.kg = i < 0 ? 0 : kg[i];
    });
    f.res = {
      cost: o.cost,
      unmet: o.unmet.map((u) => ({ k: u.k, s: u.s, gap: u.gap, t: u.t, r: u.r && { a: u.r.a, b: u.r.b } })),
      dual: o.dual,
      rd: o.rd,
      yt: o.yt,
      lim: o.lim,
      red: Object.fromEntries(o.ids.map((id, i) => [id, o.red[i]])),
      at: Date.now(),
    };
    return o;
  }
  /* once optimised, a draft is solved again after every change to prices, values, limits or ingredients */
  function reOpt(f) {
    if (f.auto === false || !(f.opt || f.res) || f.status !== 'Draft' || !rowsOf(f).length) return false;
    lib();
    f.opt = 1;
    f.res = null;
    const o = optimise(f);
    if (!o || o.status !== 'ok') {
      toast('No mix fits these limits and fixed levels. Change one, then press Optimise');
      return false;
    }
    if (U.p === 'form') {
      const s = shorts(f);
      toast(
        'Cheapest mix updated: ' +
          rs(calc(f).cost) +
          '/kg' +
          (s.length ? ', still short of ' + s.map((k) => N[k].s).join(', ') : ''),
      );
    }
    return true;
  }
  const badCore = (o) =>
    o.unmet.filter((u) => u.gap > (u.r ? 1e-3 : tol(u.k, u.t)) && (u.r || (u.s === 'lo' && CORE.includes(u.k))));
  const worth = (res, v) =>
    res.yt +
    Object.entries(res.dual).reduce((s, [k, y]) => s + y * (v[k.split(':')[0]] || 0), 0) +
    res.rd.reduce((s, r) => s + r.y * ((v[r.a] || 0) - r.t * (v[r.b] || 0)), 0);
  /* chance that the finished feed really meets each minimum; amino acids move together with protein */
  function risk(f, N = 3000) {
    const g = { ...f, safe: true },
      r = calc(g),
      s = std(f),
      ks = CORE.filter((k) => s[k]?.[0] != null),
      hit = {},
      rho = D.asm.rho,
      c = cred(f);
    let all = 0,
      sd = 7;
    const u = () => (sd = (sd * 16807) % 2147483647) / 2147483647,
      z = () => Math.sqrt(-2 * Math.log(u())) * Math.cos(2 * Math.PI * u());
    ks.forEach((k) => (hit[k] = 0));
    const cp0 = r.n;
    for (let t = 0; t < N; t++) {
      let ok = 1;
      const Z = r.it.map(() => z()),
        e = {};
      ks.forEach((k) => (e[k] = cp0[k]));
      r.R.forEach((q, j) => {
        const i = r.it[j],
          w = q.kg / r.T;
        ks.forEach((k) => {
          const x = k === 'cp' ? Z[j] : AA.includes(k) ? rho * Z[j] + Math.sqrt(1 - rho * rho) * z() : z();
          e[k] += w * (i.sd[k] || 0) * x;
        });
      });
      ks.forEach((k) => {
        if (e[k] >= s[k][0] - Math.abs(s[k][0]) * 0.01) hit[k]++;
        else ok = 0;
      });
      all += ok;
    }
    return { all: (all / N) * 100, k: ks.map((k) => [k, (hit[k] / N) * 100]) };
  }
  const formKg = (f, id) => {
    const T = sum(f.rows.map((r) => r.kg));
    return T ? sum(f.rows.filter((r) => r.id === id).map((r) => r.kg)) / T : 0;
  };
  /* daily use from the flocks, by ingredient */
  function dailyUse() {
    const o = {};
    D.flocks.forEach((fl) => {
      const f = D.forms.find((x) => x.id === fl.form),
        r = last(fl.recs);
      if (!f || !r) return;
      const kg = (fl.birds * r.fi) / 1000;
      new Set(f.rows.map((x) => x.id)).forEach((id) => (o[id] = (o[id] || 0) + kg * formKg(f, id)));
    });
    return o;
  }
  function flockCalc(fl, r) {
    const f = D.forms.find((x) => x.id === fl.form),
      t = target(fl, r.w),
      em = (r.hd * r.ew) / 100,
      o = { t, em, tem: (t.hd * t.ew) / 100, fcr: r.fi / em };
    if (f) {
      const c = calc(f);
      o.cost = c.cost;
      o.pegg = ((r.fi / 1000) * c.cost) / (r.hd / 100);
      o.n = c.n;
      const s = supports(c.n, { fi: r.fi, bw: r.bw, temp: r.temp ?? 25, gain: 0, age: r.w }, D.coef);
      o.sup = s;
      o.raw = Math.min(s.em, o.tem);
      o.pred = o.raw * (fl.cal || 1);
    }
    return o;
  }
  /* digestibility from processing markers */
  function digest(b, k) {
    const c = D.dc,
      w = { lys: 1, met: 0.6, mc: 0.8, thr: 0.8, trp: 0.7, arg: 0.7, ile: 0.6, val: 0.6 }[k] || 0.7,
      loss =
        c.ps * Math.max(0, c.psLo - (b.ps ?? c.psLo)) +
        c.tia * Math.max(0, (b.tia ?? 0) - c.tiaHi) +
        c.rl * Math.max(0, c.rlLo - (b.rl ?? c.rlLo)) +
        c.ox * Math.max(0, (b.ox ?? 0) - c.oxHi);
    return Math.max(0.3, digc(L[D.bio.id] || { g: 'Plant protein' }, k) * (1 - (w * loss) / 100));
  }

