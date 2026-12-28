  /* ---------- state ---------- */
  let S,
    U = { v: 'home', id: null, q: '', cat: 'all', sel: [], tab: 'msg', chat: null };
  const mk = (o) => ({
    id: code(),
    k: 'rx',
    f0: null,
    src: null,
    no: '',
    at: Date.now(),
    farm: '',
    dx: '',
    items: [],
    valid: null,
    noEnd: false,
    sign: null,
    sent: {},
    phone: {},
    rev: 0,
    cart: false,
    ...o,
  });
  const line = (p, o = {}) => ({ p, dose: by(p).dv, days: by(p).d, why: '', ...o });
  function nextNo(t, pre = 'RX') {
    S.n = (S.n || 0) + 1;
    const d = new Date(t || Date.now());
    return `${pre}-${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}-${String(S.n).padStart(3, '0')}`;
  }
  const seedM = () => {
    const day = 864e5,
      n = Date.now(),
      h = 3600e3;
    return {
      sl1: [{ t: 'Doctor, birds are passing bloody droppings since morning.', at: n - 2 * day - h }],
      sl2: [],
      gl1: [{ t: 'Feed sample sent to the lab today.', at: n - 21 * day }],
      al1: [
        {
          t: 'Namaste doctor. This is the chart we follow. Please correct it for before lay.\n16 week - RDVK\n17 week ND + IB + EDS killed injection\n20 week Lasota water',
          at: n - 20 * h,
        },
      ],
      gb1: [{ t: 'Doctor garu, we need the full vaccine plan for the breeders.', at: n - 26 * h }],
    };
  };
  const listSL =
    'Hatchery gave this for shed 3. Please check and correct.\n1 day - hatchery vaccine\n5th day - RD + IB (Lasota) eye drop\n12th day - Gumboro intermediate in water\n18 day Lasota booster water\n22 day Gumboro booster\n28 day RD Clone 30 water';
  /* example schedules, case report and requests, added once */
  function seedMore() {
    const n = Date.now(),
      day = 864e5;
    S.farms = seedF();
    S.req = [
      { id: 'VR-2026-1221-0087', farm: 'sl' },
      { id: 'VR-2026-1220-0074', farm: 'al' },
      { id: 'VR-2026-1219-0068', farm: 'gb' },
    ];
    const m = seedM();
    for (const k in m) if (!S.chats[k]?.length) S.chats[k] = m[k];
    (S.chats.sl1 ??= []).push({ t: listSL, at: n - 3 * 36e5 });
    const v = (f, ago, mt, who) => {
      const d = mkv({ ex: 1, farm: f, at: n - ago * day });
      d.flock = flockOf(farm(f));
      d.items = tpl(d.flock.type, d.flock.br, 'std');
      d.from = 'FarmX standard';
      d.no = nextNo(d.at, 'VS');
      d.seen = true;
      d.sign = { at: d.at, m: mt };
      d.sent = { [who + ':chat']: d.at };
      for (const i of d.items) if (vst(d, i)[0] === 'over') i.done = vdate(d, i);
      (S.chats[who] ??= []).push({ me: 1, rx: d.id, t: 'Please vaccinate on the dates shown.', at: d.at });
      S.vx.push(d);
    };
    v('an', 15, 'fingerprint', 'an1');
    v('gl', 40, 'Face ID', 'gl1');
    const c = mkc({
      ex: 1,
      farm: 'sl',
      at: n - 2 * day - 18e5,
      cp: 'Blood in droppings since morning',
      on: addD(-3),
      dx: 'Coccidiosis',
      step: 5,
    });
    c.no = nextNo(c.at, 'CR');
    c.b = {
      ...c.b,
      mort: ['4', '5', '4', '7', '11', '16', '19'],
      bw: '640',
      feed: '72',
      water: '158',
      temp: '30',
      rh: '74',
      nh3: '24',
    };
    c.sg = {
      'sign-ent:blood-in-droppings': 3,
      'sign-ent:wet-litter': 2,
      'sign-gen:ruffled-feathers': 2,
      'sign-gen:huddling': 1,
    };
    c.ls = { 'pm-dig:caecal-blood': 3, 'pm-dig:intestinal-thickening': 2 };
    c.sc = { ...c.sc, duo: 1, jej: 1, cae: 3, lit: 4 };
    c.sm = [{ t: 'Litter', test: 'Coccidial oocyst count (OPG)', lab: 'Interferon Labs' }];
    c.rec = ['Replace wet litter around drinkers', 'Remove dead birds twice daily', 'Increase minimum ventilation'];
    c.fu = addD(4);
    c.f0 = { br: 'Cobb 430Y', type: 'broiler', birds: 11000, placed: farm('sl').placed, docAge: 1, age: 16 };
    c.sign = { at: n - 2 * day, m: 'Face ID' };
    c.sent = { 'sl1:chat': n - 2 * day };
    S.cr.push(c);
    const r = S.rx.find((r) => r.ex && r.farm === 'sl' && r.sign);
    if (r) r.src = c.id;
    S.chats.sl1.push({ me: 1, rx: c.id, t: 'Here is my report and what to do next.', at: n - 2 * day });
    for (const k in S.chats) S.chats[k].sort((a, b) => a.at - b.at);
  }
  /* saved work from the earlier prescriptions-only version opens here with nothing lost */
  function norm(x) {
    S = x;
    S.chats ??= {};
    S.files ??= [];
    S.vet ??= { n: '', q: '', reg: '', base: '' };
    const old = !Array.isArray(S.farms);
    for (const k of ['vx', 'cr', 'req', 'farms']) S[k] ??= [];
    const F0 = {
      sl: { birds: 10614, w: 2300, fd: 1150 },
      gl: { birds: 12000, w: 2700, fd: 1320 },
      an: { birds: 6200, w: 900, fd: 470 },
    };
    for (const r of S.rx) {
      r.k ??= 'rx';
      r.sent ??= {};
      r.phone ??= {};
      if (old && r.sign && !r.f0 && F0[r.farm]) r.f0 = F0[r.farm];
    }
    if (old) {
      if (S.ex) seedMore();
      else {
        const used = new Set(S.rx.map((r) => r.farm));
        for (const k in S.chats) if (S.chats[k].length) used.add(k.slice(0, 2));
        S.farms = seedF().filter((f) => used.has(f.id));
      }
    }
    for (const c of S.cr) c.sc.gut ??= {};
  }
  function sample() {
    S = {
      v: 1,
      n: 0,
      ex: true,
      vet: { n: 'Dr. P. Rama Narayana', q: 'BVSc & AH, MVSc (Microbiology)', reg: '', base: 'farmxlabs.com/rx' },
      rx: [],
      chats: {},
      farms: [],
      vx: [],
      cr: [],
      req: [],
      files: [],
    };
    const day = 864e5,
      sg = (t, m) => ({ at: t, m });
    const a = mk({
      ex: 1,
      farm: 'sl',
      dx: 'Caecal coccidiosis',
      at: Date.now() - 2 * day,
      valid: addD(5),
      items: [line('tolt'), line('bcom', { days: 3 }), line('prob')],
      sign: sg(Date.now() - 2 * day, 'Face ID'),
    });
    a.no = nextNo(a.at);
    a.sent = { 'sl1:chat': Date.now() - 2 * day };
    const b = mk({
      ex: 1,
      farm: 'gl',
      dx: 'Suspected mycotoxicosis',
      at: Date.now() - 20 * day,
      valid: addD(-5),
      items: [line('bind'), line('live', { days: 7 })],
      sign: sg(Date.now() - 20 * day, 'fingerprint'),
    });
    b.no = nextNo(b.at);
    b.sent = { 'gl1:wa': Date.now() - 20 * day };
    S.rx = [a, b];
    S.n = 0;
    S.chats = {
      sl1: [
        { t: 'Doctor, birds are passing bloody droppings since morning.', at: Date.now() - 2 * day - 36e5 },
        { me: 1, rx: a.id, at: Date.now() - 2 * day },
      ],
      gl1: [{ t: 'Feed sample sent to the lab today.', at: Date.now() - 21 * day }],
    };
    for (const r of S.rx)
      r.f0 = {
        birds: r.farm === 'sl' ? 11000 : 12000,
        w: r.farm === 'sl' ? 1700 : 2700,
        fd: r.farm === 'sl' ? 880 : 1320,
      };
    seedMore();
  }
  const KEY = 'fx_vet_rx_v1';
  let sT;
  const save = () => {
    clearTimeout(sT);
    sT = setTimeout(() => {
      try {
        localStorage.setItem(KEY, JSON.stringify(S));
      } catch (e) {}
    }, 200);
  };
  const R = () => S.rx.find((r) => r.id === U.id);
  const link = (r) =>
    'https://' +
    String(S.vet.base || 'farmxlabs.com/rx')
      .replace(/^https?:\/\//, '')
      .replace(/\/+$/, '')
      .replace(/\/rx$/, '') +
    '/' +
    KT[r.k][2] +
    '/' +
    r.id;
  const stat = (r) =>
    !r.sign
      ? ['Draft', 'na']
      : r.valid && r.valid < iso(new Date())
        ? ['Expired', 'lo']
        : Object.keys(r.sent).length
          ? ['Sent', 'ok']
          : [r.k === 'vx' ? 'Approved, not sent' : 'Signed, not sent', 'hi'];
  const validT = (r) => (r.valid ? 'Valid until ' + fd(r.valid) : 'No end date');
  const dirT = (l) =>
    l.dir ??
    ({ feed: 'Mix evenly into the full feed batch.', water: 'Mix evenly into the drinking water.' }[moved(l)] ||
      by(l.p).dir);
  const layer = (r) => !!farm(r.farm) && farm(r.farm).type !== 'broiler';
  const needWhy = (l, r) => {
    const p = by(l.p);
    return layer(r) && p.we === NP ? 'egg' : p.cia ? 'cia' : '';
  };

  /* things to settle before signing: [state, text]; 'n' stops signing, 'w' only warns */
  const checks = (d) => (d.k === 'vx' ? vchecks(d) : d.k === 'cr' ? cchecks(d) : rchecks(d));
  function rchecks(r) {
    const c = [],
      has = (k) => r.items.some((l) => by(l.p).id === k),
      cat = (k) => r.items.some((l) => by(l.p).c === k);
    c.push(farm(r.farm) ? ['y', 'Farm and flock chosen'] : ['n', 'Choose the farm']);
    c.push(
      r.items.length
        ? ['y', `${r.items.length} product${r.items.length > 1 ? 's' : ''} added`]
        : ['n', 'Add at least one product'],
    );
    if (r.items.length) {
      const bad = r.items.filter((l) => !(l.dose > 0) || !(l.days > 0));
      c.push(
        bad.length
          ? ['n', 'Fill in dose and days for ' + bad.map((l) => by(l.p).n).join(', ')]
          : ['y', 'Dose and days on every product'],
      );
    }
    for (const l of r.items) if (needWhy(l, r) && !l.why.trim()) c.push(['n', `Write your reason for ${by(l.p).n}`]);
    for (const l of r.items) {
      const m = moved(l);
      if (m)
        c.push([
          'w',
          `${by(l.p).n} is usually given in ${m === 'feed' ? 'water' : 'feed'}. Check that it suits ${m}, and its directions`,
        ]);
    }
    if (has('ampr') && has('bcom')) c.push(['w', 'Amprolium and B-complex work against each other']);
    if ((has('doxy') || has('enro')) && has('capd'))
      c.push(['w', 'Calcium blocks doxycycline and enrofloxacin. Keep them apart']);
    if (has('prob') && cat('ab')) c.push(['w', 'Start the probiotic after the antibiotic ends']);
    c.push(...clash(r));
    if (!S.vet.reg.trim()) c.push(['w', 'Your council registration number is missing. Add it in My details']);
    return c;
  }
  const clear = (r) => checks(r).every((c) => c[0] !== 'n');

