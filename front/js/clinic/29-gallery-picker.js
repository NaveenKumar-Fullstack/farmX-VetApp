  /* ===== THE GALLERY OPENS FOR EVERY UPLOAD. The file box is filled from the Gallery, or from this device, and then works as before ===== */
  const PKX = {
      'fp:farm': ['perf', 'bw'],
      'fp:inv': ['inv'],
      'fp:perf': ['perf', 'bw'],
      'fp:form': ['feed'],
      rep: ['cr', 'perf', 'bw'],
      lab: ['ser', 'mol', 'lab', 'wat', 'frep'],
      photo: ['pho'],
      list: ['vx'],
      me: ['pho'],
      mkf: ['pho'],
      'lr:water': ['wat'],
      'lr:feed': ['frep'],
      'lr:res': ['lab'],
      gchat: [],
      crmf: ['imp'],
    },
    PKT = {
      'fp:farm': 'performance reports',
      'fp:inv': 'stock lists',
      'fp:perf': 'performance reports',
      'fp:form': 'feed formulas',
      rep: 'visit and performance reports',
      lab: 'lab reports',
      photo: 'photos',
      list: 'vaccine schedules',
      me: 'photos',
      mkf: 'photos',
      'lr:water': 'water reports',
      'lr:feed': 'feed reports',
      'lr:res': 'residue reports',
      crmf: 'call lists',
      priceIn: 'price lists',
      lotIn: 'lot lists',
      labFile: 'lab tests',
      ventFile: 'shed sensor logs',
      spIn: 'NIR calibration sets',
      spRead: 'NIR readings',
      fxIn: 'product lists',
    };
  let PK = null,
    pkPass = 0;
  const pkD = () => {
    let d = $('gpk');
    if (!d) {
      d = document.createElement('dialog');
      d.id = 'gpk';
      d.setAttribute('aria-labelledby', 'gpkT');
      document.body.append(d);
      d.addEventListener('click', pkClick);
      d.addEventListener('input', (e) => {
        if (e.target.id === 'pkq') {
          PK.q = e.target.value;
          pkList();
        }
      });
      d.addEventListener('close', () => {
        PK = null;
      });
    }
    return d;
  };
  const pkCtx = (i) =>
      i.dataset.fpf
        ? 'fp:' + i.dataset.fpf
        : i.id === 'lrf'
          ? 'lr:' + LR()?.k
          : i.id === 'mkf' || i.id === 'crmf'
            ? i.id
            : i.id === 'file'
              ? i.dataset.use || ''
              : i.dataset.file || '',
    pkOk = (x, a) => {
      if (!a) return true;
      const n = x.n.toLowerCase(),
        t = x.t || '';
      return a.split(',').some((p) => {
        p = p.trim().toLowerCase();
        return p[0] === '.' ? n.endsWith(p) : p.endsWith('/*') ? t.startsWith(p.slice(0, -1)) : t === p;
      });
    };
  document.addEventListener(
    'click',
    (e) => {
      const i = e.target;
      if (!i.matches?.('input[type=file]') || i.disabled) return;
      if (pkPass) {
        pkPass = 0;
        return;
      }
      if (i.dataset.file === 'gfarm') return;
      e.preventDefault();
      e.stopPropagation();
      pkOpen(i);
    },
    true,
  );
  function pkOpen(i) {
    const c = pkCtx(i),
      fm =
        c === 'gchat'
          ? cont(U.chat)?.f.id
          : c === 'rep' || c === 'photo' || c === 'lab' || c === 'list'
            ? D()?.farm
            : c.startsWith('lr:')
              ? LR()?.farm
              : c === 'mkf'
                ? U.call?.farm
                : '';
    PK = { i, c, fm, q: '', s: new Set(), multi: i.multiple && c !== 'gchat' };
    const d = pkD();
    d.innerHTML = `<div class="dh"><h2 id="gpkT">Choose from Gallery</h2><button class="b" type="button" data-pk="x">Cancel</button></div><div class="pk0"><button class="b" type="button" data-pk="dev">${I(G.fold, 20)}${/^image\/\*$/.test(i.accept) ? 'Camera or this device' : 'From this device'}</button><input class="f" id="pkq" type="search" placeholder="Search files or farms" aria-label="Search files or farms"></div><div class="pk1" id="pkl"></div><div class="pk2" id="pkf" hidden></div>`;
    pkList();
    d.showModal();
  }
  const pkRow = (x) => {
    const on = PK.s.has(x.id),
      im = /^image\//.test(x.t),
      f = farm(x.farm);
    return `<button type="button" class="pk3" data-pk="f:${esc(x.id)}" ${PK.multi ? `aria-pressed="${on}"` : ''}><i ${im ? `data-th="${esc(x.id)}"` : ''}>${I(fold(x.k)[2], 22)}</i><span><b>${esc(x.n)}</b><small>${esc([fold(x.k)[1], f && fsh(f), x.by && 'from ' + x.by].filter(Boolean).join(' · '))}</small></span>${x.ex ? '<em>Example</em>' : ''}${PK.multi ? `<u aria-hidden="true"></u>` : ''}</button>`;
  };
  function pkList() {
    const { i, c, q, fm } = PK,
      all = S.files
        .filter(
          (x) =>
            pkOk(x, i.accept) &&
            (!q ||
              (x.n + ' ' + (farm(x.farm)?.n || '') + ' ' + fold(x.k)[1])
                .toLowerCase()
                .includes(q.trim().toLowerCase())),
        )
        .sort((a, b) => (b.farm === fm) - (a.farm === fm) || b.at - a.at),
      use = (x) => exF(x.id)?.use.split(' ').includes(c),
      imp = !PKX[c] && c && PKT[c],
      kx = (x) => Math.max(0, (PKX[c] || []).indexOf(x.k)),
      best =
        c === 'gchat'
          ? []
          : all
              .filter(
                (x) =>
                  (use(x) && x.ex) ||
                  (PKX[c]?.includes(x.k) && !(x.k === 'imp' && x.ex)) ||
                  (imp && x.k === 'imp' && !x.ex),
              )
              .sort((a, b) =>
                c === 'lab'
                  ? kx(a) - kx(b)
                  : c === 'rep'
                    ? (b.farm === fm) - (a.farm === fm) || use(b) - use(a)
                    : use(b) - use(a) || (exF(b.id)?.use.startsWith(c) || 0) - (exF(a.id)?.use.startsWith(c) || 0),
              ),
      rest = all.filter((x) => !best.includes(x)),
      g = {};
    for (const x of rest) (g[x.k] ??= []).push(x);
    $('pkl').innerHTML =
      (best.length
        ? `<h3>${(PKT[c] || 'Files').replace(/^./, (x) => x.toUpperCase())}</h3>${best.map(pkRow).join('')}`
        : PKT[c] && !q
          ? `<p class="m">No ${PKT[c]} in the Gallery yet.</p>`
          : '') +
        (rest.length
          ? (best.length ? `<details ${q ? 'open' : ''}><summary>Other files (${rest.length})</summary>` : '') +
            FOLD.filter((k) => g[k[0]])
              .map((k) => `<h3>${k[1]}</h3>${g[k[0]].map(pkRow).join('')}`)
              .join('') +
            (best.length ? '</details>' : '')
          : '') ||
      `<p class="m">${q ? 'Nothing matches that search.' : 'Nothing in the Gallery fits here. Choose a file from this device.'}</p>`;
    for (const e of $('pkl').querySelectorAll('[data-th]'))
      getF(e.dataset.th)
        .then((b) => {
          if (b && e.isConnected) {
            const r = new FileReader();
            r.onload = () => {
              e.style.backgroundImage = `url(${r.result})`;
              e.innerHTML = '';
            };
            r.readAsDataURL(b);
          }
        })
        .catch(() => {});
    pkFoot();
  }
  const pkFoot = () => {
    const f = $('pkf'),
      n = PK.s.size;
    f.hidden = !n;
    f.innerHTML = n
      ? `<button type="button" class="b p big" data-pk="go">Use ${n === 1 ? 'this file' : n + ' files'}</button>`
      : '';
  };
  async function pkClick(e) {
    if (e.target === e.currentTarget) return e.currentTarget.close();
    const a = e.target.closest('[data-pk]')?.dataset.pk;
    if (!a || !PK) return;
    const p = PK,
      d = $('gpk');
    if (a === 'x') return d.close();
    if (a === 'dev') {
      d.close();
      pkPass = 1;
      p.i.click();
      pkPass = 0;
      return;
    }
    if (a.startsWith('f:')) {
      const id = a.slice(2);
      if (p.multi) {
        p.s.has(id) ? p.s.delete(id) : p.s.add(id);
        const b = e.target.closest('[data-pk]');
        b.setAttribute('aria-pressed', p.s.has(id));
        return pkFoot();
      }
      p.s = new Set([id]);
    }
    const ids = [...p.s];
    d.close();
    if (p.c === 'gchat') {
      for (const id of ids) (S.chats[U.chat] ??= []).push({ me: 1, file: id, t: '', at: Date.now() });
      render();
      return toast('File sent in the chat');
    }
    try {
      const dt = new DataTransfer();
      for (const id of ids) {
        const x = S.files.find((f) => f.id === id),
          b = await getF(id);
        if (!b) throw 0;
        dt.items.add(new File([b], x.n, { type: x.t || b.type }));
      }
      let i = p.i;
      if (!i.isConnected)
        i =
          (i.id && $(i.id)) ||
          document.querySelector(i.dataset.fpf ? `[data-fpf="${i.dataset.fpf}"]` : `[data-file="${i.dataset.file}"]`) ||
          i;
      i.files = dt.files;
      i.dispatchEvent(new Event('change', { bubbles: true }));
    } catch (err) {
      console.error(err);
      toast('That file could not be opened. Ask for it again, or choose it from this device');
    }
  }
  /* notices: id changes when the situation changes, so a hidden one comes back if things move on */
  const vNotices = () => {
    const o = [],
      now = Date.now(),
      t0 = iso(new Date()),
      td = dayN(t0),
      add = (id, s, c, t, m, a, b, at) => o.push({ id, s, c, t, m, a, b, at });
    for (const { d, it, s, t } of dueV())
      add(
        `v:${d.id}:${it.id}:${s[0]}`,
        s[0] === 'over' ? 'lo' : s[0] === 'today' ? 'hi' : 'na',
        'Vaccines',
        `${vby(it.v).s}: ${s[0] === 'over' ? 'late by ' + (td - dayN(t)) + (td - dayN(t) === 1 ? ' day' : ' days') : s[0] === 'today' ? 'due today' : 'due ' + wd1(t)}`,
        fsh(farm(d.farm)),
        'open:' + d.id,
        'Open schedule',
      );
    for (const q of reqs()) {
      const f = farm(q.farm);
      add(
        'q:' + q.id,
        'hi',
        'Vaccines',
        'Farm is asking for a vaccine schedule',
        fsh(f),
        'vreq:' + q.id,
        'Make schedule',
      );
    }
    for (const c of S.cr) {
      const f = farm(c.farm);
      if (!f) continue;
      const m = mortN(c);
      if (m.up && now - c.at < 7 * DY)
        add(
          `m:${c.id}:${m.t}`,
          'lo',
          'Health',
          `Deaths are rising: ${nf(m.t)} birds in 7 days`,
          [fsh(f), c.dx].filter(Boolean).join(' · '),
          'open:' + c.id,
          'Open case',
          c.at,
        );
      if (c.sign && c.fu) {
        const n = dayN(c.fu) - td;
        if (n <= 1 && n > -15 && !S.cr.some((x) => x !== c && x.farm === c.farm && x.at > c.at))
          add(
            `f:${c.id}:${n < 0 ? 'late' : n}`,
            n < 0 ? 'lo' : 'hi',
            'Health',
            n < 0 ? `Follow-up visit missed on ${fd1(c.fu)}` : n ? 'Follow-up visit tomorrow' : 'Follow-up visit today',
            [fsh(f), c.dx].filter(Boolean).join(' · '),
            'cnewFor:' + c.farm,
            'Start visit',
          );
      }
    }
    for (const d of DOCS()) {
      const f = farm(d.farm),
        nm = KT[d.k][0],
        c = { rx: 'Prescriptions', vx: 'Vaccines', cr: 'Health' }[d.k];
      if (!f) continue;
      if (!d.sign && (d.k === 'cr' ? d.cp || d.dx || Object.keys(d.sg).length : d.items.length))
        add(
          'd:' + d.id,
          'na',
          c,
          `${d.k === 'cr' ? 'Case report' : nm} not signed yet`,
          `${fsh(f)} · ${d.no}`,
          'open:' + d.id,
          'Finish',
          d.at,
        );
      else if (d.sign && !Object.keys(d.sent).length && stat(d)[0] !== 'Expired')
        add(
          's:' + d.id,
          'hi',
          c,
          `${nm} not sent to the farmer`,
          `${fsh(f)} · ${d.no}`,
          'open:' + d.id,
          'Send',
          d.sign.at,
        );
      if (d.k === 'rx' && d.sign && d.valid) {
        const n = dayN(d.valid) - td;
        if (n === 0 || n === 1)
          add(
            `x:${d.id}:${n}`,
            'na',
            c,
            `Prescription ends ${n ? 'tomorrow' : 'today'}`,
            [fsh(f), d.dx].filter(Boolean).join(' · '),
            'open:' + d.id,
            'Open',
          );
      }
    }
    for (const f of S.farms)
      for (const c of f.ct) {
        const m = (S.chats[c[0]] || []).at(-1);
        if (m && !m.me)
          add(
            `c:${c[0]}:${m.at}`,
            now - m.at < 2 * DY ? 'hi' : 'na',
            'Chats',
            `${c[1]} is waiting for a reply`,
            `${fsh(f)} · ${(m.t || 'Sent a file').trim().split('\n')[0].slice(0, 80)}`,
            'chatTo:' + c[0],
            'Reply',
            m.at,
          );
      }
    for (const f of S.farms) {
      if (!f.kyc) add('k:' + f.id, 'na', 'Farms', 'KYC is not on file', fsh(f), '', '');
      if (f.nop)
        add(
          'p:' + f.id,
          'hi',
          'Farms',
          'Add the placement date',
          `${fsh(f)} · bird age and vaccine dates start from it`,
          '@farm:' + f.id,
          'Add date',
        );
    }
    apNotices(add);
    sbNotice(add);
    lNotice(add);
    if (!S.vet.reg)
      add(
        'reg',
        'na',
        'You',
        'Add your registration number',
        'It prints on every prescription and report',
        '@me',
        'Add',
      );
    return o;
  };
  const TY = { layer: 'layer', broiler: 'broiler', bbreeder: 'breeder', lbreeder: 'breeder' };
  FX.reg('vet', {
    boot,
    snap: () => ({ S, U }),
    draw: () => render(),
    go: (v) => A.go(v),
    notices: vNotices,
    act(s) {
      const i = s.indexOf(':'),
        n = i < 0 ? s : s.slice(0, i);
      if (U.v === 'home') U.v = 'cases';
      U.top = 1;
      A[n]?.(i < 0 ? undefined : s.slice(i + 1));
    },
    items: () => [
      ['cal', 'Appointments', ['Visits']],
      ['cases', 'Case reports', ['Health']],
      ['vac', 'Vaccination', ['Vaccines']],
      ['rxs', 'Prescriptions', ['Prescriptions']],
      ['labs', 'Lab reports'],
      ['chat', 'Farmer chats', ['Chats']],
      ['gal', 'Gallery'],
    ],
    icon: (k) => I(k === 'cal' ? G.cal : NAV.find((n) => n[0] === k)?.[2] || '', 19),
    me: () => S.vet,
    data: () => S,
    ex: () => S.ex,
    load(x, fl) {
      norm(x);
      apNorm();
      save();
      for (const f of fl || [])
        (async () => {
          try {
            const b = await (await fetch(f.d)).blob();
            fmem.set(f.id, b);
            await fio('put', f.id, b);
          } catch (e) {
            console.error(e);
            toast('One gallery file could not be brought in');
          }
        })();
    },
    clearEx() {
      A.clearEx();
    },
    farms: () => S.farms,
    days: (id) => {
      const f = S.farms.find((x) => x.id === id);
      return f && !f.nop ? ageN(f) : null;
    },
    type: (f) => TY[f.type] || 'layer',
    tname: (f) => FT[f.type],
    age: (f) => (f.nop ? 'age not known' : ageT(f)),
    /* the state of one farm, for its card */
    info(f) {
      const c = S.cr.filter((d) => d.farm === f.id).sort((a, b) => b.at - a.at)[0],
        v = dueV().find((x) => x.d.farm === f.id),
        r = S.rx.filter((d) => d.farm === f.id && d.sign && stat(d)[0] !== 'Expired').length,
        cv = curV(f.id);
      return {
        ct: f.ct[0] && { id: f.ct[0][0], n: f.ct[0][1], r: f.ct[0][2] },
        cs: c && { id: c.id, t: c.dx || c.cp || 'No diagnosis yet', at: c.at },
        vx: v
          ? { id: v.d.id, t: vby(v.it.v).s, s: v.s }
          : cv
            ? { id: cv.id, t: 'Nothing due this week', s: ['ok', 'On time', 'ok'] }
            : null,
        rx: r,
      };
    },
    recent: (n) =>
      DOCS()
        .filter((d) => farm(d.farm))
        .sort((a, b) => b.at - a.at)
        .slice(0, n)
        .map((d) => ({ id: d.id, k: d.k, t: KT[d.k][0], f: fsh(farm(d.farm)), s: stat(d), at: d.at, x: d.dx || '' })),
    dicon: (k) => I(G[kindI[k]], 21),
    next(n) {
      const t = today$(),
        l = S.appts
          .filter((a) => live$(a) && a.d >= t)
          .sort((a, b) => (a.d + a.t < b.d + b.t ? -1 : 1))
          .slice(0, n);
      return l.map((a) => ({
        id: a.id,
        m: a.m,
        f: apN(a),
        w: a.why,
        d: a.d,
        when: (a.d === t ? 'Today' : a.d === addT(t, 1) ? 'Tomorrow' : wd1(a.d)) + ', ' + t12(a.t),
        today: a.d === t,
      }));
    },
    /* farm details typed in the hub's farm form */
    saveFarm(id, x) {
      let f = farm(id);
      const nw = !f;
      if (nw) {
        f = {
          id: 'f' + code().toLowerCase(),
          ct: [['c' + code().toLowerCase(), x.owner || 'Farmer', 'Farm owner']],
          kyc: '',
          placed: iso(new Date()),
          docAge: 1,
          est: 1,
          nop: 1,
          type: x.type,
          br: x.br,
          birds: x.birds || 1000,
        };
        S.farms.push(f);
      } else {
        if (x.birds > 0 && x.birds !== f.birds && !f.est && f.birds > 0) {
          f.w = Math.round((f.w * x.birds) / f.birds);
          f.fd = Math.round((f.fd * x.birds) / f.birds);
        }
        if (x.birds > 0) f.birds = x.birds;
        if (x.type && (f.type !== x.type || x.br)) {
          if (f.type !== x.type) f.est = 1;
          f.type = x.type;
          f.br = x.br || f.br;
        }
        if (x.owner && f.ct[0]) f.ct[0][1] = x.owner;
      }
      Object.assign(f, { n: x.name, sh: x.shed || f.sh || 'SHED-01', loc: x.loc });
      if (x.placed) {
        f.placed = x.placed;
        delete f.nop;
      }
      estAll();
      for (const d of S.vx) if (d.farm === f.id && !d.sign && d.flock) d.flock = flockOf(f);
      save();
      return f.id;
    },
    used: (id) =>
      S.appts.some((a) => a.farm === id && a.st === 'booked') ||
      DOCS().some((d) => d.farm === id) ||
      S.files.some((d) => d.farm === id),
    dropFarm(id) {
      S.farms = S.farms.filter((f) => f.id !== id);
      S.req = S.req.filter((q) => q.farm !== id);
      save();
    },
    /* a feed formula PDF into the farm's Gallery folder */
    /* the Gallery and file reader, for the feed plan */
    files: () =>
      S.files
        .map((f) => ({ id: f.id, n: f.n, t: f.t, k: f.k, by: f.by, at: f.at, farm: f.farm, fn: fsh(farm(f.farm)) }))
        .sort((a, b) => b.at - a.at),
    file: async (id) => {
      const b = await getF(id),
        x = S.files.find((f) => f.id === id);
      return b && x ? new File([b], x.n, { type: x.t || b.type }) : null;
    },
    read: openFiles,
    ask: async (p, img) => {
      const s = await cap('sample');
      if (!s) throw { code: 'here' };
      return s.json(p, img?.length ? { images: img } : {});
    },
    err: aiErr,
    perf(id) {
      const f = farm(id);
      if (!f) return null;
      const c = S.cr.filter((c) => c.farm === id && +c.b.feed > 0).sort((a, b) => b.at - a.at)[0],
        g = f.fd > 0 && f.birds > 0 ? Math.round((f.fd * 1e4) / f.birds) / 10 : null;
      return c && !(f.pf?.feed > 0 && f.pf.d > iso(new Date(c.at)))
        ? { birds: f.birds, fi: +c.b.feed, src: `Feed from the visit report of ${fd(iso(new Date(c.at)))}` }
        : f.pf?.feed > 0
          ? { birds: f.birds, fi: f.pf.feed, src: `From the performance report of ${fd(f.pf.d)}` }
          : {
              birds: f.birds,
              fi: g,
              src: f.est ? 'Estimated for this age. Check it' : 'From the farm’s details. Check it',
            };
    },
    date: (s) => dateR(s),
    setPerf(id, p) {
      const f = farm(id);
      if (!f) return;
      if (f.pf && f.pf.d > p.d) return;
      f.pf = p;
      if (p.feed > 0) {
        f.fd = Math.round((f.birds * p.feed) / 1000);
        delete f.est;
      }
      if (p.water > 0 && !f.est) f.w = Math.round((f.birds * p.water) / 1000);
      save();
    },
    async keepFile(id, n, b, fk = 'feed', ft = 'application/pdf') {
      const k = code();
      let ok = true;
      fmem.set(k, b);
      try {
        await fio('put', k, b);
      } catch (e) {
        console.error(e);
        ok = false;
      }
      S.files.push({ id: k, farm: id, k: fk, n, t: ft, z: b.size, at: Date.now(), by: '', chat: '' });
      save();
      return ok;
    },
    sendChat(id, t) {
      const c = farm(id)?.ct[0];
      if (!c) return null;
      (S.chats[c[0]] ??= []).push({ me: 1, t, at: Date.now() });
      save();
      return { id: c[0], n: c[1] };
    },
  });
  A.nv = (x) => FX.nav(x);
  A.nm = () => {
    FX.more();
    FX.drawNav('vet', U.v in need ? { rx: 'rxs', vx: 'vac', cr: 'cases' }[D()?.k] : U.v);
  };
  A.ff = (id) => FX.to('feed', () => FX.tools.feed.newFor(id));
}
