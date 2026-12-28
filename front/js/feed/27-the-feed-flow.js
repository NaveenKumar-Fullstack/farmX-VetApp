  /* ===== THE FEED FLOW: needs, ingredients with lots, premix, optimise, feed plan ===== */
  const STEPS = [
    ['check', 'Check'],
    ['need', 'Needs'],
    ['ing', 'Ingredients'],
    ['premix', 'Premix'],
    ['form', 'Optimise'],
    ['plan', 'Feed plan'],
  ];
  const isSup = (id) => ['Mineral', 'Amino acid', 'Premix'].includes(L[id]?.g);
  const sibs = (f) => (f.grp ? D.forms.filter((x) => x !== f && x.grp === f.grp && x.status === 'Draft') : []);
  const both = (f) => [f, ...(U.same === false ? [] : sibs(f))];
  const stepOk = (f, k) =>
    k === 'check'
      ? calc(f).T > 0 && !f.un?.length
      : k === 'need'
        ? !!f.nd || f.rows.length > 0
        : k === 'ing'
          ? rowsOf(f).some((r) => !isSup(r.id))
          : k === 'premix'
            ? rowsOf(f).some((r) => isSup(r.id))
            : k === 'form'
              ? calc(f).T > 0
              : (D.fp?.sheds || []).some((x) => x.birds > 0 && x.fi > 0) || D.plan[f.id] > 0;
  const flow = (k) => {
    const f = F();
    return `<nav class="mesh stp" aria-label="Steps"><label class="fs9"><span>Formula</span>${sel('u.f', formOpts(), { t: 'n', al: 'Formula' })}</label><div>${STEPS.map(([p, t], i) => `<button type="button" data-a="go:${p}" ${p === k ? 'aria-current="step"' : ''}><i>${p !== k && stepOk(f, p) ? SVG('<path d="M5 12.500l4.500 4.500L19 7.500"/>') : i + 1}</i><span>${t}</span></button>`).join('')}</div></nav>`;
  };
  const foot = (k) => {
    const i = STEPS.findIndex((s) => s[0] === k),
      n = STEPS[i + 1] || ['mill', 'Mill'];
    return `<div class="act end2 nxb">${i ? btn('Back', 'go:' + STEPS[i - 1][0]) : btn('Back to Home', 'go:home')}${btn('Next: ' + n[1].toLowerCase(), 'next:' + k, 'p')}</div>`;
  };
  A.next = (k) => {
    const f = F(),
      i = STEPS.findIndex((s) => s[0] === k);
    if (k === 'check') {
      if (f.un?.length) return toast('Choose what the marked items are, or remove them, first');
      if (calc(f).T) {
        const q = fcSame(f);
        fcPut(f);
        if (q && f.ent) fcSnap(f);
      }
    }
    if (k === 'need') f.nd = 1;
    if (k === 'ing' && !rowsOf(f).some((r) => !isSup(r.id))) return toast('Choose at least one ingredient first');
    if (k === 'form' && !calc(f).T) return toast('Press Optimise first, or type the kilograms');
    A.go(STEPS[i + 1]?.[0] || 'mill');
  };

  /* home */
  const when = (f) => f.at || Date.parse(f.date) || 0;
  const ration = (f, i) => {
    const z = score(f),
      T = z.r.T,
      top = (T ? z.r.R.slice().sort((a, b) => b.kg - a.kg) : rowsOf(f)).slice(0, 4);
    return `<button class="rr" data-a="opens:${i}"><span class="rp">${top.length ? top.map((r) => pic(r.id)).join('') : `<i class="ph none">${SVG(NI.form)}</i>`}</span><b>${esc(f.name)}</b><small>${esc([f.farm, f.shed].filter(Boolean).join(', ') || breed(f)[1])}</small><small>${esc(phase(f).label)}</small><span class="rf">${T ? `<em>${rs(z.r.cost)}<small>/kg</small></em>${tag(z.lo ? 'lo' : 'ok', z.lo ? z.lo + ' short' : 'Needs met')}` : tag('na', 'Not optimised yet')}</span><small class="rd">${dt(new Date(when(f) || Date.now()).toLocaleDateString('en-CA'))}${f.status !== 'Draft' ? ' · ' + f.status : ''}</small></button>`;
  };
  const recent = () =>
    D.forms
      .map((f, i) => [f, i])
      .filter(([f]) => f.rows.length || f.nd)
      .sort((a, b) => when(b[0]) - when(a[0]));
  /* farms: details entered once, then used in any formula */
  const farmsOk = () => D.farms.map((x, i) => [x, i]).filter(([x]) => (x.name || '').trim());
  const farmPick = () => {
    const R = farmsOk();
    return `<div class="fr">${R.length ? sfld('Use a saved farm', 'u.fs', [['', 'Choose'], ...R.map(([x, i]) => [i, x.name + (x.shed ? ', shed ' + x.shed : '')])]) : ''}<div>${btn('Enter farm details', 'farmNew')}</div></div>`;
  };
  const farmPut = (f, x) => {
    f.farm = x.name.trim();
    f.shed = x.shed || '';
    f.phone = x.phone || '';
  };
  const farmHas = (i) => {
    if ((D.farms[i]?.name || '').trim()) return true;
    toast('Enter the farm name first');
    return false;
  };
  A.farmNew = () => {
    D.farms = D.farms.filter((x) => (x.name || '').trim());
    D.farms.push({
      id: uid(),
      name: '',
      owner: '',
      phone: '',
      village: '',
      district: '',
      state: '',
      shed: '',
      sp: 'layer',
      breed: BR.layer[0][0],
      birds: null,
    });
    U.fa = D.farms.length - 1;
    DLG = 'farm';
  };
  A.farmEd = (i) => {
    U.fa = +i;
    DLG = 'farm';
  };
  A.farmOk = () => {
    if (!farmHas(U.fa)) return;
    farmOut(D.farms[U.fa]);
    DLG = null;
    toast('Farm saved');
  };
  A.farmUse = () => {
    if (!farmHas(U.fa)) return;
    farmOut(D.farms[U.fa]);
    farmPut(F(), D.farms[U.fa]);
    DLG = null;
    toast('Farm added to ' + F().name);
  };
  A.farmGo = (i) => {
    if (!farmHas(+i)) return;
    const x = D.farms[i];
    farmOut(x);
    DLG = null;
    A.fNew();
    const f = F();
    farmPut(f, x);
    if (f.sp !== x.sp || f.breed !== x.breed) {
      f.sp = x.sp;
      f.breed = x.breed;
      f.phase = breed(f)[2].slice(-2)[0].id;
      f.eat = phase(f).eat || f.eat;
      f.tgt = {};
    }
  };
  A.farmDel = () => {
    const x = D.farms[U.fa];
    if (x.vid && VT().used(x.vid)) return toast('This farm has clinic documents or files, so it stays in the list');
    ask('Delete this farm?', 'Formulas already made for it stay as they are.', 'Delete farm', () => {
      if (x.vid) VT().dropFarm(x.vid);
      D.farms = D.farms.filter((y) => y !== x);
      DLG = null;
    });
  };
  DL.farm = () => {
    const x = D.farms[U.fa];
    if (!x) return null;
    const p = 'farms.' + U.fa + '.';
    return [
      'Farm details',
      `<div class="fr">${fld('Farm name', p + 'name', { t: 's' })}${fld('Farmer or owner', p + 'owner', { t: 's' })}${fld('Phone', p + 'phone', { t: 's', x: 'inputmode="tel"' })}${fld('Village', p + 'village', { t: 's' })}${fld('District', p + 'district', { t: 's' })}${fld('State', p + 'state', { t: 's' })}</div><h3>Shed and birds</h3><div class="fr">${fld('Shed number', p + 'shed', { t: 's' })}${fld('Number of birds', p + 'birds')}${fld('Placed on', p + 'placed', { t: 'd', x: `max="${today()}"` })}${sfld(
        'Type of bird',
        p + 'sp',
        [
          ['layer', 'Layer'],
          ['broiler', 'Broiler'],
          ['breeder', 'Breeder'],
        ],
      )}${sfld(
        'Breed',
        p + 'breed',
        BR[x.sp].map((b) => [b[0], b[1]]),
      )}</div><div class="act end2">${btn('Delete', 'farmDel')}${U.p === 'need' ? btn('Save', 'farmOk') + btn('Use in this formula', 'farmUse', 'p') : btn('Save', 'farmOk', 'p') + btn('New formula for this farm', 'farmGo:' + U.fa)}</div>`,
    ];
  };
  A.fOpen = () => {
    U.oq = '';
    DLG = 'openf';
  };
  A.opens = (i) => {
    U.f = +i;
    U.gh = U.gm = null;
    A.go('need');
  };
  A.fNew = () => {
    let i = D.forms.findIndex((f) => /^Formula \d+$/.test(f.name) && !f.rows.length && f.status === 'Draft' && !f.farm);
    if (i < 0) {
      let n = 1;
      while (D.forms.some((f) => f.name === 'Formula ' + n)) n++;
      D.forms.push(newForm({ name: 'Formula ' + n, at: Date.now(), phy: false }));
      i = D.forms.length - 1;
    }
    D.forms[i].at = Date.now();
    U.f = i;
    U.ft = 'price';
    U.gh = U.gm = null;
    A.go('need');
  };
  DL.openf = () => {
    const q = (U.oq || '').toLowerCase(),
      R = D.forms
        .map((f, i) => [f, i])
        .sort((a, b) => when(b[0]) - when(a[0]))
        .filter(([f]) =>
          (f.name + ' ' + f.farm + ' ' + f.shed + ' ' + breed(f)[1] + ' ' + f.sp).toLowerCase().includes(q),
        );
    return [
      'Open formula',
      `<label class="l">Search<input class="f" data-b="u.oq" data-t="s" data-live value="${esc(U.oq || '')}" placeholder="Name, farm, shed or breed"></label><div class="rrs" style="margin-top:12px">${R.map(([f, i]) => ration(f, i)).join('') || '<p class="m">No formula matches.</p>'}</div>`,
      1,
    ];
  };

  /* step 1: what the birds need */
  let INJ = '';
  const needLay = M.need,
    TK = ['me', 'cp', 'lys', 'met', 'mc', 'thr', 'trp', 'arg', 'ile', 'val', 'ca', 'avp', 'na', 'cl', 'la'];
  const tgtCard = (f) => {
    const p = 'forms.' + U.f + '.tgt.',
      G = std({ ...f, tgt: {} }),
      own = TK.filter((k) => f.tgt[k]),
      mine = specOwn(f),
      pick = `<div class="seg" role="group" aria-label="Nutrient specs" style="margin-bottom:10px">${[
        ['breed', 'Use breed specs'],
        ['own', 'Customise specs'],
      ]
        .map(
          ([k, t]) => `<button type="button" data-a="spec:${k}" aria-pressed="${mine === (k === 'own')}">${t}</button>`,
        )
        .join('')}</div>`;
    if (!mine)
      return card(
        'Nutrient specs',
        pick +
          `<p class="m">${esc(breed(f)[1])}, ${esc(phase(f).label)}${phase(f).ref && f.eat > 0 ? ', adjusted to ' + fk(f.eat) + ' g feed a day' : ''}.</p>` +
          stats(TK.filter((k) => G[k]?.[0] != null).map((k) => stat(N[k].n, nv(k, G[k][0])))) +
          `<p class="m">Source: ${esc(breed(f)[3])}.</p>`,
      );
    return card(
      'Nutrient specs',
      pick +
        tbl(
          ['Nutrient', 'Breed guide', 'Your target', ''],
          TK.filter((k) => G[k] || f.tgt[k]).map((k) => [
            N[k].n,
            G[k]?.[0] != null ? nv(k, G[k][0]) : '–',
            inp(p + k + '.0', {
              v: f.tgt[k]?.[0] ?? '',
              ph: G[k]?.[0] != null ? fx(G[k][0], N[k].d) : '',
              c: 'nm bg',
              al: N[k].n + ' target',
            }),
            f.tgt[k] ? tag('hi', 'Yours') : tag('na', 'Guide'),
          ]),
        ) +
        `<p class="m">Source: ${esc(breed(f)[3])}. Leave a box empty to use the guide.</p>`,
      own.length ? btn('Clear my values', 'tgtX', 'sm') : '',
    );
  };
  /* breed specs or the user's own; own values are kept aside while breed specs are in use */
  const specOwn = (f) => f.spec === 'own' || Object.keys(f.tgt).length > 0;
  A.spec = (k) => {
    const f = F();
    if (specOwn(f) === (k === 'own')) return;
    f.spec = k;
    if (k === 'own') {
      if (f.ownT?.sp === f.sp) {
        edited(f);
        f.tgt = f.ownT.tgt;
      }
      delete f.ownT;
    } else if (Object.keys(f.tgt).length) {
      edited(f);
      f.ownT = { sp: f.sp, tgt: f.tgt };
      f.tgt = {};
    }
  };
  A.tgtX = () => {
    const f = F();
    edited(f);
    f.spec = 'own';
    f.tgt = {};
    toast('Your values are cleared. The breed guide is used until you type new ones');
  };
  M.need = () => {
    const f = F(),
      i = U.f,
      p = 'forms.' + i + '.',
      b = breed(f),
      ph = phase(f),
      lay = f.sp === 'layer',
      key = f.id + f.sp + f.breed;
    U.nsp = f.sp;
    U.nt = i;
    if (U.nk0 !== key) {
      U.nk0 = key;
      if (f.sp === 'broiler') D.needB.breed = f.breed;
      if (f.sp === 'breeder' && D.needP.breed !== f.breed) {
        D.needP.breed = f.breed;
        growFill('breeder');
      }
    }
    INJ =
      flow('need') +
      card(
        'The feed',
        farmPick() +
          `<div class="act tp8">${btn('Make several formulas at once', 'mzOpen')}</div><div class="fr f5">${fld('Formula name', p + 'name', { t: 's' })}${fld('Farm name', p + 'farm', { t: 's' })}${fld('Shed number', p + 'shed', { t: 's' })}${fld('Date', p + 'date', { t: 'd' })}${sfld(
            'Type of bird',
            p + 'sp',
            [
              ['layer', 'Layer'],
              ['broiler', 'Broiler'],
              ['breeder', 'Breeder'],
            ],
          )}${
            lay
              ? sfld(
                  'Breed',
                  p + 'breed',
                  BR[f.sp].map((x) => [x[0], x[1]]),
                )
              : ''
          }${sfld(
            'Age',
            p + 'phase',
            b[2].map((x) => [x.id, x.label]),
          )}${lay && ph.ref ? fld('Feed eaten, g/bird/day', p + 'eat') : ''}</div>`,
      );
    INJ += tgtCard(f);
    const h =
      f.sp === 'broiler'
        ? needBro()
        : f.sp === 'breeder'
          ? needPar()
          : ph.ref
            ? needLay()
            : page('Nutrient needs', 'Growing pullets are fed to the breed guide for their age.', '');
    INJ = '';
    return h + foot('need');
  };

  /* step 2: ingredients, with their lots and lab results in the same window */
  const ENG = ['Cereal', 'Cereal by-product', 'Oil & fat'],
    PRO = ['Plant protein', 'Animal protein', 'Concentrate', 'Full feed'];
  const keyN = (g) =>
    ENG.includes(g.g)
      ? 'me'
      : PRO.includes(g.g)
        ? 'cp'
        : g.g === 'Amino acid'
          ? topN(g)[0] || 'cp'
          : g.g === 'Mineral'
            ? ['ca', 'avp', 'na'].find((k) => g.v[k] > 1) || 'ca'
            : 'dm';
  const KL = { me: 'Energy', cp: 'Protein', dm: 'Dry matter' };
  const basic = (g, l) => {
    const k = keyN(g),
      v = l ? lotV(l) : g.v,
      a = l?.res.afb1;
    return [
      [
        KL[k] || N[k].s,
        k === 'dm' ? fx(v.dm, 1) + '%' : nv(k, v[k]),
        l ? (l.res[k] ? 'tested' : 'estimated') : 'table',
      ],
      ...(isSup(g.id)
        ? []
        : [
            ['Moisture', fx(100 - v.dm, 1) + '%', l ? (l.res.moist ? 'tested' : 'estimated') : 'table'],
            [
              'Aflatoxin B1',
              a ? fk(a.v) + ' ppb' : 'Not tested',
              a ? (D.lim.afb1 != null && a.v > D.lim.afb1 ? 'bad' : 'ok') : '',
            ],
          ]),
    ];
  };
  const bas = (g, l) =>
    `<span class="bs">${basic(g, l)
      .map(
        ([t, v, s]) =>
          `<span class="${s === 'bad' ? 'bad' : ''}"><small>${t}</small><b>${v}</b><small>${s === 'bad' ? 'over the feed limit' : s === 'ok' ? 'within the feed limit' : s}</small></span>`,
      )
      .join('')}</span>`;
  const rowOf = (f, id) => f.rows.find((r) => r.id === id),
    lotOf = (r) => r?.lot && D.lots.find((l) => l.id === r.lot);
  const addRow = (f, id, kg = 0) => {
      if (!rowOf(f, id)) {
        edited(f);
        f.rows.push({ id, kg });
      }
    },
    rmRow = (f, id) => {
      if (rowOf(f, id)) {
        edited(f);
        f.rows = f.rows.filter((r) => r.id !== id);
      }
    };
  A.pick = (id) => {
    const f = F();
    both(f).forEach((x) => {
      if (!rowOf(x, id)) {
        addRow(x, id, DOSE[id] || 0);
        enz(x, id, true);
        reOpt(x);
      }
    });
    U.ro = null;
    U.pk = id;
    U.pkf = 0;
    DLG = 'pk';
  };
  A.pkX = (id) => {
    both(F()).forEach((x) => {
      rmRow(x, id);
      enz(x, id, false);
    });
    U.ro = null;
    DLG = null;
    toast(L[id].n + ' removed');
    both(F()).forEach(reOpt);
  };
  A.pkUse = (l) => {
    both(F()).forEach((f) => {
      const r = rowOf(f, U.pk);
      if (r) {
        edited(f);
        if (l) r.lot = l;
        else delete r.lot;
        reOpt(f);
      }
    });
  };
  A.pkLot = (i) => {
    U.pkb = 1;
    A.lot(i);
  };
  A.pkNew = () => {
    U.pkb = 1;
    A.lotNew(U.pk);
  };
  A.dlgX = () => {
    if ((DLG === 'lot' || DLG === 'ingd') && U.pkb) {
      U.pkb = 0;
      DLG = 'pk';
    } else {
      U.pkb = 0;
      DLG = null;
    }
  };
  DL.pk = () => {
    const g = L[U.pk],
      r = g && rowOf(F(), g.id);
    if (!r) return null;
    const T = [
        ['Accepted', 0],
        ['On hold', 1],
        ['Rejected', 2],
      ],
      ls = D.lots
        .map((l, i) => [l, i])
        .filter(([l]) => l.ing === g.id)
        .sort(
          (a, b) =>
            T.find((t) => t[0] === a[0].status)[1] - T.find((t) => t[0] === b[0].status)[1] ||
            String(b[0].date).localeCompare(String(a[0].date)),
        );
    const opt = (id, t, s, body, x, no) =>
      `<div class="lo9 ${(r.lot || '') === id ? 'on' : ''}"><button type="button" data-a="pkUse:${id}" aria-pressed="${(r.lot || '') === id}" ${no ? 'disabled' : ''}><span class="lh"><b>${t}</b>${x}</span><small>${s}</small>${body}</button></div>`;
    return [
      esc(g.n),
      `<div class="pkh">${pic(g.id)}<div><p>${ls.length ? 'Choose the lot you will use. Its own test results go into the feed.' : 'No tested lots yet, so table values are used.'}</p><div class="fr">${fld('Price ₹/kg', 'price.' + g.id, { v: g.p })}${fixedRow(r) ? fld('Kg per tonne of feed', 'forms.' + U.f + '.rows.' + F().rows.indexOf(r) + '.kg', { v: r.kg }) : ''}</div></div></div>${U.pkf || D.fx.includes(g.id) ? `<h3>Values filled in</h3>${valGrid(g) || '<p class="m">This product adds no counted nutrients.</p>'}` : ''}${g.g === 'Concentrate' && (g.vit || g.id === 'sg' || g.id === 'lc27') && sepV(F()).length ? `<div class="note">Concentrates and 5% premixes usually carry vitamins and trace minerals already. ${btn('Remove the separate ones', 'fxSolo', 'sm')}</div>` : ''}${g.g === 'Full feed' ? `<div class="act">${btn('Use this full feed alone', 'fxWhole:' + g.id, 'p')}</div>` : ''}${ls
        .map(([l, i]) => {
          const s = D.sup.find((s) => s.id === l.sup)?.n;
          return (
            opt(
              l.id,
              'Lot ' + esc(l.no || 'without number'),
              [
                s && esc(s),
                dt(l.date),
                l.qty && fx(l.qty, 0) + ' kg',
                l.price != null && rs(l.price + (l.freight || 0)) + '/kg landed',
              ]
                .filter(Boolean)
                .join(' · '),
              bas(g, l),
              tag(STT[l.status], l.status),
              l.status === 'Rejected',
            ) + `<div class="lx">${btn('See all lab results', 'pkLot:' + i, 'sm')}</div>`
          );
        })
        .join(
          '',
        )}${opt('', 'Table values', esc(g.src) + ' · ' + rs(g.p) + '/kg', bas(g), '')}<div class="act">${btn('Change nutrient values', 'pkIng')}${btn('Add a tested lot', 'pkNew')}${btn('Remove from this feed', 'pkX:' + g.id)}${U.pkf ? btn('Back to FarmX products', 'fxBack') : ''}${btn('Done', 'dlgX', 'p')}</div>`,
    ];
  };
  const ingCard = (g, f) => {
    const r = rowOf(f, g.id),
      l = lotOf(r),
      n = D.lots.filter((x) => x.ing === g.id && x.status !== 'Rejected').length;
    return `<article class="${r ? 'on' : ''}"><button data-a="pick:${g.id}" aria-pressed="${!!r}" aria-label="${esc(g.n)}">${pic(g.id)}<span class="gs">${esc(g.g)}</span>${r ? `<span class="tk">${SVG('<path d="M5 12.500l4.500 4.500L19 7.500"/>')}</span>` : ''}</button><div><h3>${esc(g.n)}</h3>${pills(g.v, topN(g))}<div class="igf"><button class="lk" data-a="${r ? 'pick' : 'ingd'}:${g.id}">${r ? (l ? 'Lot ' + esc(l.no || dt(l.date)) : 'Table values') + ', change' : n ? n + (n > 1 ? ' lots' : ' lot') + ' in store' : 'Change nutrient values'}</button>${r || n ? `<br><button class="lk" data-a="ingd:${g.id}">Change nutrient values</button>` : ''}</div><label><span>₹ per kg</span>${inp('price.' + g.id, { v: g.p, al: 'Price of ' + g.n, c: 'nm' })}</label></div></article>`;
  };
  const same = (f) =>
    sibs(f).length
      ? `<label class="ck"><input type="checkbox" data-b="u.same" data-t="b" ${U.same === false ? '' : 'checked'}><span>Same choices in ${esc(
          sibs(f)
            .map((x) => x.name)
            .join(' and '),
        )}</span></label>`
      : '';
  const chosen = (f, sup) => {
    const R = rowsOf(f)
      .filter((r) => isSup(r.id) === sup)
      .sort((a, b) => (b.kg || 0) - (a.kg || 0));
    return R.map((r) => {
      const g = L[r.id],
        l = lotOf(r),
        k = keyN(g),
        v = l ? lotV(l) : g.v;
      return `<div class="ch9"><button class="pb" data-a="pick:${r.id}" aria-label="Lots of ${esc(g.n)}">${pic(r.id)}</button><span><b>${esc(g.n)}</b><small>${sup && k === 'dm' ? fk(r.kg) + ' kg per tonne' : `${KL[k] || N[k].s} ${nv(k, v[k])}`}${l ? ' · lot ' + esc(l.no || dt(l.date)) : ''}</small></span>${xb('pkX:' + r.id, 'Remove ' + g.n)}</div>`;
    }).join('');
  };
  M.ing = () => {
    const f = F(),
      q = (U.q || '').toLowerCase(),
      A0 = Object.values(L)
        .filter(
          (g) =>
            (U.g ? g.g === U.g : q || U.iv === 'tab' || !isSup(g.id)) &&
            (!q || (g.n + ' ' + (ALT[g.id] || '')).toLowerCase().includes(q)),
        )
        .sort((a, b) => GO.indexOf(a.g) - GO.indexOf(b.g) || ORD(a.id) - ORD(b.id)),
      gs = GO.filter((g) => !['Mineral', 'Amino acid', 'Premix'].includes(g)),
      c = chosen(f, false);
    return page(
      'Ingredients',
      'Tap what you can buy. Its lots open with their lab results, so you can choose the one you will use.',
      flow('ing') +
        `<div class="two w"><div>${card(
          '',
          `<div class="fr"><label class="l gr2">Search<input class="f" data-b="u.q" data-t="s" data-live value="${esc(U.q)}" placeholder="maize, soya, tavudu, stone"></label><div>${tabs(
            'iv',
            [
              ['pic', 'Pictures'],
              ['tab', 'Table'],
            ],
          )}</div></div><div class="chips gp">${[['', 'All'], ...gs.map((g) => [g, g])].map(([k, t]) => `<button type="button" class="b sm" data-a="set:g:${k}" aria-pressed="${(U.g || '') === k}">${t}</button>`).join('')}</div>`,
        )}
 ${
   U.iv === 'tab'
     ? card(
         '',
         tbl(
           [
             'Ingredient',
             'Price ₹/kg',
             'Energy kcal',
             'Protein %',
             'Lysine %',
             'Met %',
             'Calcium %',
             'Avail. P %',
             'Lots',
             'Source',
             '',
           ],
           A0.map((g) => [
             `<button class="lk" data-a="ingd:${g.id}">${esc(g.n)}</button><small>${esc(g.g)}</small>`,
             inp('price.' + g.id, { v: g.p, al: 'Price of ' + g.n, c: 'nm' }),
             fx(g.v.me, 0),
             fx(g.v.cp, 1),
             fx(g.v.lys),
             fx(g.v.met),
             fx(g.v.ca),
             fx(g.v.avp),
             D.lots.filter((l) => l.ing === g.id).length || '–',
             `<small>${esc(g.src)}</small>`,
             rowOf(f, g.id) ? tag('ok', 'In this feed') : btn('Choose', 'pick:' + g.id, 'sm'),
           ]),
           { empty: 'No ingredient matches. Try another name.' },
         ),
       )
     : `<div class="ig pk9">${A0.map((g) => ingCard(g, f)).join('') || `<p class="m">${U.g === 'Full feed' ? 'No full feed yet. Browse from FarmX to add one.' : 'No ingredient matches. Try another name.'}</p>`}</div>`
 }${fxBar('ing')}</div>
 ${card('In this feed', (c || '<p class="m">Nothing chosen yet.</p>') + same(f) + `<div class="act">${btn('Next: premix', 'next:ing', 'p')}</div>`, '', 'stick')}</div>` +
        lotsCard() +
        foot('ing'),
      btn('Browse from FarmX', 'fxOpen:ing', 'p') +
        btn('Load price list', 'priceIn') +
        btn('Save table as CSV', 'ingCsv') +
        btn('Add ingredient', 'ingNew'),
    );
  };

  /* step 3: minerals, amino acids, vitamins, trace minerals and additives. Doses are kg per tonne of feed */
  const DOSE = {
      vitpx: 0.5,
      tmpx: 1,
      choline: 0.6,
      adbind: 1,
      adphy: 0.1,
      adxyl: 0.1,
      adprob: 0.5,
      adacid: 1,
      adanti: 0.125,
      ademul: 0.5,
      adbeta: 1,
      adcocc: 0.5,
      adpig: 0.5,
    },
    ADD = ['adbind', 'adphy', 'adxyl', 'adprob', 'adacid', 'adanti', 'ademul', 'adbeta', 'adpig', 'adcocc'];
  const fxd = (id) => L[id].g === 'Premix';
  const supCard = (id, f) => {
    const g = L[id];
    if (!g) return '';
    const r = rowOf(f, id),
      j = f.rows.indexOf(r),
      bad = id === 'adcocc' && f.sp !== 'broiler' && phase(f).old,
      n = D.lots.filter((l) => l.ing === id && l.status !== 'Rejected').length;
    return `<article class="${r ? 'on' : ''}"><button data-a="sup:${id}" aria-pressed="${!!r}" aria-label="${esc(g.n)}">${pic(id)}${r ? `<span class="tk">${SVG('<path d="M5 12.500l4.500 4.500L19 7.500"/>')}</span>` : ''}</button><div><h3>${esc(g.n)}</h3>${pills(g.v, topN(g))}${bad ? `<p class="cau9">Not for hens laying eggs for sale</p>` : ''}<div class="igf">${n ? `<button class="lk" data-a="pick:${id}">${n} ${n > 1 ? 'lots' : 'lot'} in store</button><br>` : ''}<button class="lk" data-a="ingd:${id}">Change nutrient values</button></div>${r && fxd(id) ? `<label><span>kg per tonne</span>${inp(`forms.${U.f}.rows.${j}.kg`, { c: 'nm', al: 'Dose of ' + g.n })}</label>` : ''}<label><span>₹ per kg</span>${inp('price.' + id, { v: g.p, al: 'Price of ' + g.n, c: 'nm' })}</label></div></article>`;
  };
  const enzK = (id) => ({ adphy: 'phy', adxyl: 'xyl' })[id] || L[id]?.enz,
    enz = (f, id, on) => {
      const k = enzK(id);
      if (k) f[k] = on || f.rows.some((r) => r.id !== id && enzK(r.id) === k);
    };
  A.sup = (id) => {
    const f = F(),
      on = !rowOf(f, id);
    both(f).forEach((x) => {
      on ? addRow(x, id, DOSE[id] || 0) : rmRow(x, id);
      enz(x, id, on);
      reOpt(x);
    });
    U.ro = null;
  };
  A.usual = () => {
    const f = F(),
      lay = f.sp !== 'broiler' && phase(f).old;
    [
      'lime',
      ...(lay ? ['stone'] : []),
      'dcp',
      'salt',
      'soda',
      'met',
      'lyshcl',
      'thr',
      'vitpx',
      'tmpx',
      'choline',
      'adphy',
    ].forEach((id) =>
      both(f).forEach((x) => {
        if (id === 'lime' && lay) return;
        addRow(x, id, DOSE[id] || 0);
        enz(x, id, true);
      }),
    );
    toast('Usual minerals, amino acids and vitamins added. Check each dose');
  };
  const supSec = (t, s, ids, f) =>
    `<section class="ss9"><h2>${t}</h2><p class="m">${s}</p><div class="ig pk9 sm9">${ids.map((id) => supCard(id, f)).join('')}</div></section>`;
  const ofG = (g) =>
    Object.values(L)
      .filter((x) => x.g === g)
      .sort((a, b) => ORD(a.id) - ORD(b.id))
      .map((x) => x.id);
  M.premix = () => {
    const f = F(),
      c = chosen(f, true),
      xa = ofG('Premix').filter((id) => L[id].k === 'add'),
      px = ofG('Premix').filter((id) => !ADD.includes(id) && !xa.includes(id) && (id !== 'other' || rowOf(f, id)));
    return page(
      'Premix',
      'Choose the minerals, amino acids, vitamins and additives for this feed.',
      flow('premix') +
        `<div class="two w"><div>
 ${supSec('Major minerals', 'Optimise works out the kilograms.', ofG('Mineral'), f)}${supSec('Amino acids', 'Optimise adds only what the feed is short of.', ofG('Amino acid'), f)}
 ${supSec('Vitamins and trace minerals', 'Doses are kept as you type them.', px, f)}${supSec('Additives', 'Starting doses and prices. Follow the label of the product you buy.', [...ADD, ...xa], f)}</div>
 ${card('In this feed', `${c || '<p class="m">Nothing chosen yet.</p>'}${same(f)}<div class="act">${btn('Add the usual set', 'usual')}${btn('Next: optimise', 'next:premix', 'p')}</div>`, '', 'stick')}</div>
 <h2 class="sec9">Make your own vitamin and mineral premix</h2>${pmxCards()}` +
        fxBar('sup') +
        foot('premix'),
      btn('Browse from FarmX', 'fxOpen:sup', 'p'),
    );
  };
  A.pmxUse = () => {
    const P = D.pmx,
      kg = P.kg || 1,
      cost = sum(P.rows.map((r) => ((r[2] * (1 + (r[5] ? (P.over || 0) / 100 : 0)) * 1000) / r[3] / 1000) * r[4])),
      id = 'mypmx',
      f = F();
    D.ing[id] = {
      ...(D.ing[id] || {}),
      n: 'Own vitamin and mineral premix',
      g: 'Premix',
      p: 0,
      v: { dm: 95, ...D.ing[id]?.v },
    };
    setPrice(id, +(cost / kg).toFixed(1));
    lib();
    both(f).forEach((x) => {
      ['vitpx', 'tmpx'].forEach((k) => rmRow(x, k));
      addRow(x, id, kg);
      rowOf(x, id).kg = kg;
    });
    toast('Your premix is in this feed, in place of the bought vitamin and trace mineral premixes');
  };

  /* step 4 */
  A.optAll = () => {
    const f = F(),
      k = U.f,
      l = [f, ...sibs(f)],
      o = [];
    l.forEach((x) => {
      U.f = D.forms.indexOf(x);
      A.fOpt();
      const s = shorts(x);
      o.push(
        x.name +
          (calc(x).T
            ? s.length
              ? ': short of ' + s.map((q) => N[q].s).join(', ')
              : ': ' + rs(calc(x).cost) + '/kg'
            : ': not solved'),
      );
    });
    U.f = k;
    toast(o.join('. '));
  };
  const optTop = (f, z) => {
    const n = z.r.n,
      sd = z.std,
      T = z.r.T,
      al2 = sd.me?.[0] || 1,
      rg = (k, c) => {
        const lo = T && status(k, n[k] || 0, sd[k]) === 'lo',
          d = lo ? 3 : 2;
        return ring(
          n[k],
          sd[k]?.[0] || n[k] || 1,
          k === 'avp' ? 'Avail. P' : N[k].n,
          `${T ? fx(n[k], d) : '–'} of ${sd[k]?.[0] != null ? fx(sd[k][0], d) : '–'}%`,
          c,
          lo,
        );
      },
      sh = T ? CORE.filter((k) => status(k, n[k], sd[k]) === 'lo') : [],
      hi = T ? NUT.filter((x) => status(x.k, n[x.k], sd[x.k]) === 'hi') : [],
      g = sibs(f);
    return `<div class="hm"><section class="mesh hero"><header><div><p>${esc(breed(f)[1])}, ${esc(phase(f).label)}</p><h1>${esc(f.name)}</h1></div></header>${gauge(z.s, 'Feed score', T ? `${z.n} needs checked. ${z.lo ? z.lo + ' short' : 'None short'}${z.hi ? ', ' + z.hi + ' too much' : ''}.` : 'Press Optimise to find the cheapest mix.')}<footer><span><b>${T ? rs(z.r.cost) : '–'}</b>per kg</span><span><b>${T ? rs(z.r.cost * 1000, 0) : '–'}</b>per tonne</span>${btn(g.length ? 'Optimise all ' + (g.length + 1) : 'Optimise', g.length ? 'optAll' : 'fOpt', 'gb')}</footer></section><div class="act tp8">${btn('Make several formulas', 'mzOpen')}${T ? btn('Compare prices', 'pcGo:form') : ''}</div>
 <section class="card goal"><div class="ch"><h2>Feed goal</h2>${T ? tag(z.lo ? 'lo' : 'ok', z.lo ? z.lo + ' short' : 'Needs met') : tag('na', 'Not optimised')}</div><div class="hb"><i style="width:${T ? Math.min(1, (n.me || 0) / al2) * 100 : 0}%"></i></div><div class="hl"><b>Energy</b><span><b>${T ? fx(n.me, 0) : '–'}</b> / ${fx(al2, 0)} kcal</span></div>${sh.length || hi.length ? `<div class="chips">${sh.map((k) => tag('lo', 'Short: ' + N[k].s)).join('')}${hi.map((x) => tag('hi', 'Too much: ' + x.s)).join('')}</div>` : ''}<div class="rgs">${rg('lys', 'r1')}${rg('met', 'r2')}${rg('ca', 'r3')}${rg('avp', 'r4')}</div></section></div>`;
  };
  const planOld = M.plan;
  M.plan = () => {
    INJ = flow('plan');
    const h = planOld();
    INJ = '';
    return h + foot('plan');
  };

