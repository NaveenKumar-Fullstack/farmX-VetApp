  /* ===== HOME AND FARMS: one home for the clinic and the feed tools ===== */
  const VT = () => FX.tools.vet,
    nk = (s) =>
      String(s || '')
        .toLowerCase()
        .replace(/parents|\bps\b|\bap\b/g, '')
        .replace(/[^a-z0-9]/g, '');
  const brOf = (sp, b) => {
    const n = nk(b),
      l = BR[sp];
    return (l.find((x) => nk(x[1]) === n) || l.find((x) => n && (nk(x[1]).includes(n) || n.includes(nk(x[1])))))?.[0];
  };
  /* one farm list: every clinic farm is also in D.farms, tied by vid */
  function farmSync() {
    const V = VT();
    if (!V) return;
    const l = V.farms();
    D.farms = D.farms.filter((x) => !x.vid || l.some((f) => f.id === x.vid));
    for (const f of l) {
      let x =
        D.farms.find((x) => x.vid === f.id) ||
        D.farms.find((x) => !x.vid && nk(x.name) === nk(f.n) && nk(x.shed) === nk(f.sh));
      if (!x) {
        const p = String(f.loc || '')
          .split(',')
          .map((s) => s.trim());
        x = {
          id: uid(),
          owner: '',
          phone: '',
          village: p.slice(0, -1).join(', '),
          district: p.at(-1) || '',
          state: '',
          birds: null,
          sp: 'layer',
        };
        D.farms.push(x);
      }
      x.vid = f.id;
      x.name = f.n;
      x.shed = f.sh;
      x.birds = f.birds;
      x.owner = f.ct[0]?.[1] || x.owner;
      x.placed = f.nop ? '' : f.placed;
      x.brn = f.br;
      const k = f.type + '|' + f.br;
      if (x.vbr !== k) {
        x.vbr = k;
        x.sp = V.type(f);
        x.breed = brOf(x.sp, f.br) || BR[x.sp][0][0];
      }
    }
    for (const x of D.farms) if (!x.vid && (x.name || '').trim()) farmOut(x);
  }
  /* the farm form writes back to the clinic list */
  function farmOut(x) {
    const V = VT();
    if (!V || !(x.name || '').trim()) return;
    const f = V.farms().find((f) => f.id === x.vid),
      same = f && V.type(f) === x.sp && brOf(x.sp, f.br) === x.breed,
      b = BR[x.sp].find((b) => b[0] === x.breed) || BR[x.sp][0],
      lay = /^lp/.test(x.breed) || /layer|lohmann|hy-line|bv-300|bovans/i.test(b[1]);
    x.vid = V.saveFarm(x.vid, {
      name: x.name.trim(),
      shed: (x.shed || '').trim(),
      birds: x.birds,
      owner: (x.owner || '').trim(),
      loc: [x.village, x.district, x.state].filter(Boolean).join(', '),
      placed: x.placed || '',
      ...(same
        ? {}
        : { type: x.sp === 'breeder' ? (lay ? 'lbreeder' : 'bbreeder') : x.sp, br: b[1].replace(/ parents$/, ' PS') }),
    });
    const g = V.farms().find((f) => f.id === x.vid);
    x.vbr = g.type + '|' + g.br;
    x.brn = g.br;
    x.shed = g.sh;
  }
  const flink = (f) =>
    D.farms.find((x) => x.vid && f.farm && nk(x.name) === nk(f.farm) && nk(x.shed) === nk(f.shed)) ||
    D.farms.find((x) => x.vid && f.farm && nk(x.name) === nk(f.farm));
  const formOf = (x) =>
    D.forms
      .map((f, i) => [f, i])
      .filter(([f]) => f.farm && nk(f.farm) === nk(x.name) && (!f.shed || nk(f.shed) === nk(x.shed)))
      .sort((a, b) => when(b[0]) - when(a[0]))[0];

  const fNotices = () =>
    alerts().map(([s, t, a, b]) => {
      const i = t.indexOf(': ');
      return {
        id: 'fd:' + t.replace(/[\d.,]+/g, '#') + a,
        s,
        c: 'Feed',
        t: i > 0 ? t.slice(i + 2).replace(/^./, (c) => c.toUpperCase()) : t,
        m: i > 0 ? t.slice(0, i) : '',
        a: '#' + a,
        b,
      };
    });
  const ago = (t) => {
    if (!t) return '';
    const h = (Date.now() - t) / 36e5;
    return h < 1
      ? 'just now'
      : h < 24
        ? Math.floor(h) + ' h ago'
        : h < 48
          ? 'yesterday'
          : Math.floor(h / 24) + ' days ago';
  };
  const NCT = {
    Visits: [
      'Visits',
      '<rect x="4" y="5.500" width="16" height="15" rx="3"/><path d="M4 10.500h16M8.500 3v4M15.500 3v4M12 13v5M9.500 15.500h5"/>',
      '#0b7285',
    ],
    Health: ['Health', '<path d="M3 12h4l2.500-6 4 12 2.500-6h5"/>', 'rgb(var(--q49))'],
    Vaccines: [
      'Vaccines',
      '<path d="M17 3l4 4M19 5l-3.500 3.500M13 5.500l5.500 5.500L10 19.500H4.500V14z"/>',
      'rgb(var(--g4))',
    ],
    Prescriptions: ['Prescriptions', '<path d="M6 3h9l4 4v14H6zM9 12h7M9 16h5"/>', 'rgb(var(--g3))'],
    Feed: [
      'Feed',
      '<path d="M5 4v16M12 4v16M19 4v16"/><circle cx="5" cy="9" r="2.4"/><circle cx="12" cy="15" r="2.4"/><circle cx="19" cy="8" r="2.4"/>',
      'rgb(var(--q47))',
    ],
    Farms: ['Farms', '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>', '#1c7a48'],
    Chats: ['Chats', '<path d="M5 5h14v10h-8l-4 4v-4H5z"/>', '#1f63c0'],
    You: ['You', '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>', 'rgb(var(--n37))'],
  };
  const nRow = (x) =>
    `<li class="nt9"><i style="background:${NCT[x.c][2]}">${SVG(NCT[x.c][1])}</i><span><b>${esc(x.t)}</b><small>${[esc(x.m), ago(x.at)].filter(Boolean).join(' · ')}</small></span>${x.s === 'na' ? '' : tag(x.s, x.s === 'lo' ? 'Urgent' : 'To do')}${x.a ? btn(x.b, x.a[0] === '#' ? x.a.slice(1) : 'nx:' + x.a, 'sm') : ''}<button type="button" class="ic" data-a="nh:${esc(x.id)}" aria-label="Hide: ${esc(x.t)}" title="Hide">${SVG('<path d="M6 6l12 12M18 6L6 18"/>')}</button></li>`;
  const noticeCard = () => {
    const all = FX.live(),
      k = U.nfl || '',
      l = all.filter((x) => !k || (k === '!' ? x.s === 'lo' : x.c === k)),
      n = U.nall ? 999 : 7,
      hid = FX.all().length - all.length,
      cs = Object.keys(NCT).filter((c) => all.some((x) => x.c === c)),
      ur = all.filter((x) => x.s === 'lo').length;
    return card(
      'Notifications',
      `<div class="chips nf9">${[['', 'All', all.length], ...(ur ? [['!', 'Urgent', ur]] : []), ...cs.map((c) => [c, NCT[c][0], all.filter((x) => x.c === c).length])].map(([c, t, n]) => `<button type="button" class="b sm" data-a="nf:${c}" aria-pressed="${k === c}">${t} ${n}</button>`).join('')}</div>${l.length ? `<ul class="log">${l.slice(0, n).map(nRow).join('')}</ul>` : '<p class="m">Nothing needs you now.</p>'}<div class="act">${l.length > 7 ? btn(U.nall ? 'Show fewer' : 'Show all ' + l.length, 'nall', 'sm') : ''}${hid ? btn(`Bring back ${hid} hidden`, 'nu', 'sm') : ''}</div>`,
      ur ? tag('lo', ur + ' urgent') : '',
    );
  };
  A.nf = (k) => {
    U.nfl = k;
    U.nall = 0;
  };
  A.nall = () => {
    U.nall = !U.nall;
  };
  A.nh = (id) => {
    FX.hide(id);
    toast('Hidden. It returns if things change');
  };
  A.nu = () => FX.unhide();
  A.nx = (s) => {
    if (s === '@me') {
      FX.nav('vet:me');
      return false;
    }
    if (s.startsWith('@farm:')) {
      U.p = 'farms';
      A.farmV(s.slice(6));
      return;
    }
    FX.act('vet', s);
    return false;
  };
  A.nv = (x) => {
    if (x === 'feed:buy' && mkt()) {
      setTimeout(() => FX.nav(x), 60);
      return false;
    }
    FX.nav(x);
    return false;
  };
  A.nm = () => {
    FX.more();
  };
  A.farmV = (id) => {
    const i = D.farms.findIndex((x) => x.vid === id);
    if (i >= 0) A.farmEd(i);
  };

  const farmName = (x) => `${x.name}${x.shed ? ', ' + x.shed : ''}`;
  const farmMini = (x, i) => {
    const V = VT(),
      f = V.farms().find((f) => f.id === x.vid),
      n = f && V.info(f);
    return `<li><span><b>${esc(farmName(x))}</b><small>${[f ? esc(V.tname(f)) + ' · ' + esc(V.age(f)) : '', x.birds && fx(x.birds, 0) + ' birds'].filter(Boolean).join(' · ')}</small></span>${n?.vx && n.vx.s[0] !== 'ok' ? tag(n.vx.s[2], n.vx.s[1]) : ''}${btn('Open', 'farmSh:' + i, 'sm')}</li>`;
  };
  A.farmSh = (i) => {
    U.fsel = D.farms[i]?.id;
    U.p = 'farms';
    U.top = 1;
    setTimeout(() => document.getElementById('fm-' + U.fsel)?.scrollIntoView({ block: 'center' }), 80);
  };
