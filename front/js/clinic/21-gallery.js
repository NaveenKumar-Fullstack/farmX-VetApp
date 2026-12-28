  /* ---------- gallery ----------
   Documents, case figures and typed lists are read live from S. Shared files: details in S.files, contents in this browser's IndexedDB */
  G.fold = '<path d="M3 6h6l2 3h10v11H3z"/>';
  G.clip =
    '<path d="M20 11l-8.500 8.500a5 5 0 0 1-7-7L13 4a3.400 3.400 0 0 1 4.800 4.800l-8.300 8.300a1.700 1.700 0 0 1-2.400-2.400L14.500 7.500"/>';
  G.pic = '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 16l5-5 5 5 3-3 5 4M15.500 9v.1"/>';
  G.graph = '<path d="M4 4v16h16M8 15l4-5 3 3 5-7"/>';
  G.scale = '<path d="M12 4v16M7 20h10M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z"/>';
  G.tube = '<path d="M9 3h6M10 3v7l-5 9a1.500 1.500 0 0 0 1.300 2h11.400a1.500 1.500 0 0 0 1.300-2l-5-9V3M8 15h8"/>';
  G.sack = '<path d="M8 4h8l-1.500 4c3 2 4.500 5 4.500 8 0 3-2 4-7 4s-7-1-7-4c0-3 1.500-6 4.500-8zM9.500 8h5"/>';
  G.drop = '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>';
  G.shield = '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM8.500 12l2.500 2.500 4.500-5"/>';
  G.fWat = '<path d="M6 4h12l-1.500 16h-9zM6.800 11c2-1.500 3.500 1.500 5.200 0s3.200 1.500 5.200 0"/>';
  G.fFeed = '<path d="M6 4h12v17H6zM9 4V2.500h6V4M9 10h6M9 14l2 2 4-4"/>';
  G.fSer =
    '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8" cy="10" r="1.200"/><circle cx="12" cy="10" r="1.200"/><circle cx="16" cy="10" r="1.200"/><circle cx="8" cy="14.500" r="1.200"/><circle cx="12" cy="14.500" r="1.200"/><circle cx="16" cy="14.500" r="1.200"/>';
  G.fMol = '<path d="M7 3c0 6 10 6 10 12v6M17 3c0 6-10 6-10 12v6M8 5.500h8M8 18.500h8"/>';
  const FOLD = [
    ['inv', 'Inventory lists', G.sack],
    ['imp', 'Price, lot and data lists', G.graph],
    ['perf', 'Flock performance', G.graph],
    ['bw', 'Body weight reports', G.scale],
    ['lab', 'Lab reports', G.tube],
    ['wat', 'Water reports', G.fWat],
    ['frep', 'Feed reports', G.fFeed],
    ['ser', 'Serology', G.fSer],
    ['mol', 'Molecular tests', G.fMol],
    ['rx', 'Prescriptions', G.rx],
    ['feed', 'Feed formulae', G.sack],
    ['vx', 'Vaccine schedules', G.vac],
    ['cr', 'Case reports', G.case],
    ['dis', 'Disinfection plans', G.drop],
    ['bio', 'Biosecurity plans', G.shield],
    ['pho', 'Photos', G.pic],
    ['oth', 'Other files', G.fold],
  ];
  /* folder for a sample sent from a case report */
  const smF = (s) =>
    /pcr/i.test(s.test)
      ? 'mol'
      : /elisa|titre|serolog/i.test(s.test)
        ? 'ser'
        : s.t === 'Water' || /water/i.test(s.test)
          ? 'wat'
          : s.t === 'Feed' || /feed|mycotoxin/i.test(s.test)
            ? 'frep'
            : 'lab';
  const fold = (k) => FOLD.find((x) => x[0] === k) || FOLD.at(-1);
  /* choose a folder from a file name or a typed list; the doctor can change it */
  const guessF = (s, mime = '') => {
    s = String(s)
      .toLowerCase()
      .replace(/[_\-.]+/g, ' ');
    return ([
      ['inv', /inventor|\bstock\b|closing balance|raw material/],
      ['bio', /bio ?secur/],
      ['dis', /disinfect|saniti[sz]|fumigat|terminal clean/],
      ['mol', /pcr\b|molecular|genotyp|sequencing/],
      ['ser', /serolog|elisa|\btit(re|er)s?\b|\bhi test/],
      [
        'wat',
        /water (lab |quality )?(report|test|quality|analysis|sample|culture|microbio)|(report|test|analysis) (of |on |for )?water|borewell/,
      ],
      [
        'frep',
        /feed (lab |quality )?(report|test|quality|analysis|sample)|(report|test|analysis) (of |on |for )?feed|proximate|(myco|afla)toxins?(?! ?binder)/,
      ],
      ['vx', /vaccin|lasota|gumboro|\brdvk\b/],
      ['rx', /prescri|\brx\b/],
      ['lab', /\blab\b|laborator|elisa|tit(re|er)|culture|\bpcr\b|mycotoxin|test result/],
      ['bw', /body ?w(eigh)?t|\bbw\b|weigh|uniformity/],
      ['feed', /formul|\bfeed\b|ration\b|premix|ingredient/],
      ['cr', /case report|visit report|post ?mortem|necropsy/],
      ['perf', /perform|production|mortalit|\bfcr\b|\beggs?\b|daily|weekly|flock/],
    ].find((x) => x[1].test(s)) || [/^image\//.test(mime) ? 'pho' : 'oth'])[0];
  };
  const fmem = new Map();
  let fdbP;
  const fdb = () =>
    (fdbP ??= new Promise((y, n) => {
      const q = indexedDB.open('fx_vet_files', 1);
      q.onupgradeneeded = () => q.result.createObjectStore('f');
      q.onsuccess = () => y(q.result);
      q.onerror = () => n(q.error);
    }));
  const fio = async (m, k, v) => {
    const db = await fdb();
    return new Promise((y, n) => {
      const t = db.transaction('f', m === 'get' ? 'readonly' : 'readwrite'),
        o = t.objectStore('f'),
        q = m === 'put' ? o.put(v, k) : o[m](k);
      t.oncomplete = () => y(q.result);
      t.onerror = t.onabort = () => n(t.error);
    });
  };
  /* sheds of one farm share a folder */
  const fam = (f) => S.farms.filter((x) => x.n.trim().toLowerCase() === f.n.trim().toLowerCase());
  const dOf = (t) => fd(iso(new Date(t)));
  const rowG = (a, ic, t, s, tag, meta, im) =>
    `<button class="rw" data-a="${a}"><span class="st3"><span class="${im ? '' : 'no'}">${im ? `<img src="${esc(im)}" alt="">` : I(ic)}</span></span><span><b style="overflow-wrap:anywhere">${esc(t)}</b><small>${esc(s)}</small></span>${tag ? `<span class="tag ${tag[1]}">${tag[0]}</span>` : '<span></span>'}<small class="go3">${esc(meta)}</small></button>`;
  function gItems(f) {
    const ids = fam(f).map((x) => x.id),
      o = [],
      add = (k, at, h, th) => o.push({ k, at, h, th });
    for (const d of DOCS())
      if (ids.includes(d.farm)) {
        add(d.k, d.at, rowD(d), thumbs(d, 1)[0]);
        if (d.k !== 'cr') continue;
        const tg = d.mdl ? ['Model figures', 'hi'] : null,
          a = 'open:' + d.id,
          sh = farm(d.farm).sh,
          m = mortN(d);
        if (d.b.mort.some((x) => x !== '') || d.b.feed !== '')
          add(
            'perf',
            d.at,
            rowG(
              a,
              G.graph,
              `Flock figures, ${dOf(d.at)}`,
              [
                sh,
                m.t && `${nf(m.t)} deaths in 7 days`,
                d.b.feed !== '' && `feed ${d.b.feed} g a bird`,
                d.b.hd && `eggs ${d.b.hd}%`,
              ]
                .filter(Boolean)
                .join(' · '),
              tg,
              d.no,
            ),
          );
        if (d.b.bw !== '')
          add(
            'bw',
            d.at,
            rowG(
              a,
              G.scale,
              `${nf(d.b.bw)} g body weight`,
              [sh, dOf(d.at), d.b.unif && `uniformity ${d.b.unif}%`].filter(Boolean).join(' · '),
              tg,
              d.no,
            ),
          );
        for (const s of d.sm)
          add(
            smF(s),
            d.at,
            rowG(a, fold(smF(s))[2], s.test, `${sh} · ${s.t} sample for ${s.lab}`, tg || ['Sample', 'na'], d.no),
          );
        for (const p of d.ph)
          add(
            'pho',
            d.at,
            rowG(a, G.pic, 'Case photo', `${sh} · ${dOf(d.at)}`, tg, d.no, p),
            `<img src="${esc(p)}" alt="">`,
          );
      }
    for (const x of fam(f))
      for (const c of x.ct)
        for (const m of S.chats[c[0]] || [])
          if (!m.me && m.t && m.t.trim().split('\n').length > 2) {
            const k = guessF(m.t);
            add(
              k,
              m.at,
              rowG(
                'chatTo:' + c[0],
                G.chat,
                m.t.trim().split('\n')[0].slice(0, 90),
                `${x.sh} · Typed in chat by ${c[1]}`,
                ['From chat', 'ok'],
                dOf(m.at),
              ),
            );
          }
    for (const x of S.files)
      if (ids.includes(x.farm))
        add(
          x.k,
          x.at,
          rowG(
            'gfile:' + x.id,
            fold(x.k)[2],
            x.n,
            `${farm(x.farm).sh} · ${x.ex ? 'Example' : x.by ? 'Shared by ' + x.by : 'Added by you'}`,
            x.chat ? ['From chat', 'ok'] : null,
            dOf(x.at),
          ),
        );
    return o.sort((a, b) => b.at - a.at);
  }
  const cnt = (n) => (n ? `${n} item${n > 1 ? 's' : ''}` : 'Empty');
  /* folder looks: a = colour field, b = paper in a clear pocket, c = dark pocket. The artwork files are in art/ */
  const GSH = {
    a: 'M0 18Q0 0 18 0H88C104 0 108 6 116 15C124 24 128 30 144 30H262Q280 30 280 48V139Q280 157 262 157H18Q0 157 0 139Z',
    b: 'M1 21Q0 1 20 1H100C116 1 120 7 128 16C136 25 140 31 156 31H280Q300 31 299 51L291 141Q289 157 273 157H27Q11 157 9 141Z',
  };
  const GDEF = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${[
    ['gfa', GSH.a, 280, 157, ''],
    ['gft', GSH.b, 300, 158, ''],
    ['gfr', GSH.b, 300, 158, 'translate(300 0) scale(-1 1)'],
    [
      'gfb',
      'M0 48Q0 30 18 30H140C156 30 160 24 168 15C176 6 180 0 196 0H262Q280 0 280 18V190Q280 208 262 208H18Q0 208 0 190Z',
      280,
      208,
      '',
    ],
  ]
    .map(
      ([i, d, w, h, t]) =>
        `<clipPath id="${i}" clipPathUnits="objectBoundingBox"><path transform="scale(${1 / w} ${1 / h}) ${t}" d="${d}"/></clipPath>`,
    )
    .join('')}</defs></svg>`;
  const folder = (a, t, s, l, ic, n) => {
    const k = !l.length ? 'a' : 'bca'[n % 3],
      w = k === 'a' ? 280 : 300,
      fm = ic === G.fold && a.startsWith('gf:');
    return `<button class="gfo ${k} ${l.length ? '' : 'mt'}" data-a="${a}"><span class="gb a${n % 5}"></span>${k === 'b' ? `<span class="gp" aria-hidden="true">${l.length > 1 ? '<span></span>' : ''}<span><i>${l[0].th || I(fold(l[0].k)[2], 22)}</i><u></u></span></span>` : ''}<span class="gg2"></span><svg class="gl2" viewBox="0 0 ${w} ${k === 'a' ? 157 : 158}" preserveAspectRatio="none" aria-hidden="true"><path d="${GSH[k === 'a' ? 'a' : 'b']}"${k === 'c' ? ' transform="translate(300 0) scale(-1 1)"' : ''}/></svg><span class="gt"><b>${esc(t)}</b><small>${esc(s)}${fm ? `<em> · ${cnt(l.length)}</em>` : ''}</small></span><span class="gn" aria-hidden="true">${fm ? l.length : I(ic, 22)}</span></button>`;
  };
  const dropG = (t) =>
    `<label class="drop" style="padding-block:24px"><input type="file" data-file="gfarm" multiple><b>${t}</b><span>Or tap to choose photos, PDF, Excel or any other file</span></label>`;
  V.gal = () => {
    const f = farm(U.gf);
    if (!f) {
      const seen = new Set(),
        fs = S.farms
          .filter((x) => {
            const k = fam(x)[0].id;
            return !seen.has(k) && seen.add(k);
          })
          .map((x) => [x, gItems(x)])
          .sort((a, b) => (b[1][0]?.at || 0) - (a[1][0]?.at || 0));
      return `<section class="mesh hd2"><h1 style="margin:0">Gallery</h1><div class="nums"><div><b>${fs.length}</b>farms</div><div><b>${fs.reduce((a, x) => a + x[1].length, 0)}</b>items</div><div><b>${S.files.length}</b>shared files</div></div></section>${
        fs.length
          ? `${GDEF}<div class="gfs">${fs
              .map(([x, l], n) =>
                folder(
                  'gf:' + x.id,
                  x.n,
                  fam(x)
                    .map((y) => y.sh)
                    .join(', '),
                  l,
                  G.fold,
                  n,
                ),
              )
              .join('')}</div>`
          : '<div class="card"><p>Each farm you add gets its own folder here.</p><button class="b p" style="margin-top:10px" data-a="fdlg:+">Add a farm</button></div>'
      }<div class="card"><div class="ch"><h2>Example reports</h2></div><p class="m">${S.files.some((x) => x.ex) ? `${S.files.filter((x) => x.ex).length} example files are in these folders for trying each tool. They are marked Example.` : 'Add example files of every kind to try each tool.'}</p><div class="act">${S.files.some((x) => x.ex) ? `<button class="b" data-a="exOff">Remove the examples</button>${EXF.every((x) => S.files.some((f) => f.id === x.id)) ? '' : '<button class="b" data-a="exOn">Add the missing ones</button>'}` : '<button class="b p" data-a="exOn">Add example reports</button>'}</div></div>`;
    }
    const l = gItems(f);
    if (!U.gk)
      return `<div class="pt"><div><h1>${esc(f.n)}</h1><p>${esc(
        [
          fam(f)
            .map((y) => y.sh)
            .join(', '),
          f.loc,
        ]
          .filter(Boolean)
          .join(' · '),
      )}</p></div><div class="px"><button class="b" data-a="go:gal">All farms</button></div></div>${GDEF}<div class="gfs">${FOLD.map(
        ([k, t, ic], n) => {
          const x = l.filter((i) => i.k === k);
          return folder('gk:' + k, t, cnt(x.length), x, ic, n);
        },
      ).join('')}</div><div class="card">${dropG('Drop files for this farm here')}</div>`;
    const x = l.filter((i) => i.k === U.gk),
      t = fold(U.gk)[1];
    return `<div class="pt"><div><h1>${t}</h1><p>${esc(f.n)}</p></div><div class="px"><button class="b" data-a="go:gal">All farms</button><button class="b" data-a="gk:">Back to ${esc(f.n)}</button></div></div><div class="card">${x.length ? x.map((i) => i.h).join('') : '<p class="m">Nothing in this folder yet.</p>'}</div><div class="card">${dropG('Add to ' + t.toLowerCase())}</div>`;
  };
  A.gf = (id) => {
    U.gf = id;
    U.gk = null;
    go('gal', null);
  };
  A.gk = (k) => {
    U.gk = k || null;
    go('gal', null);
  };
  A.chatTo = (id) => {
    U.chat = id;
    go('chat', null);
  };
  const fcard = (id) => {
    const x = S.files.find((f) => f.id === id);
    return x
      ? `<button class="fc" data-a="gfile:${id}">${I(fold(x.k)[2], 22)}<span><b>${esc(x.n)}</b><small>Saved in ${fold(x.k)[1]}</small></span></button>`
      : 'File removed';
  };
  const fpBtn = (id) => {
    const x = S.files.find((f) => f.id === id);
    return x && ['wat', 'frep', 'lab'].includes(x.k)
      ? `<button class="b sm p" data-a="lrgo:${id}" style="margin-top:8px">Read as a lab report</button>`
      : x && ['inv', 'perf', 'feed'].includes(x.k)
        ? `<button class="b sm p" data-a="fpuse:${id}" style="margin-top:8px">${x.k === 'feed' ? 'Check this formula' : x.k === 'inv' ? 'Use in feed plan' : 'Use birds and feed in feed plan'}</button>`
        : '';
  };
  A.fpuse = (id) => {
    if (dlg.open) dlg.close();
    FX.act('feed', 'fpGal:' + id);
  };
  const foldO = (k) =>
    FOLD.map((x) => `<option value="${x[0]}" ${x[0] === k ? 'selected' : ''}>${x[1]}</option>`).join('');
  let ask = null;
  function askF(fs, src) {
    const big = fs.filter((f) => f.size > 25e6);
    fs = fs.filter((f) => f.size <= 25e6);
    if (big.length) toast(`${big.map((f) => f.name).join(', ')} is over 25 MB and was not added`);
    if (!fs.length) return;
    const c = src === 'gchat' ? cont(U.chat) : null;
    ask = { fs, farm: c ? c.f.id : U.gf, c };
    if (!c && U.gk) return keepF(fs.map(() => U.gk));
    $('dT').textContent = fs.length > 1 ? `Save ${fs.length} files` : 'Save file';
    $('dX').textContent = 'Cancel';
    $('dB').innerHTML =
      `<form id="gaf">${c ? `<label class="l">Who shared it?<select class="f" name="who"><option value="c">${esc(c.n)}, ${esc(c.f.n)}</option><option value="me">${esc(S.vet.n)}</option></select></label>` : ''}${fs.map((f, i) => `<label class="l" style="margin-top:12px;overflow-wrap:anywhere">Folder for ${esc(f.name)}<select class="f" name="k${i}">${foldO(guessF(f.name, f.type))}</select></label>`).join('')}<button class="b p big" style="margin-top:16px">Save to ${esc(farm(ask.farm).n)}</button></form>`;
    if (!dlg.open) dlg.showModal();
  }
  function saveAsk(fm) {
    const x = new FormData(fm),
      ks = ask.fs.map((f, i) => x.get('k' + i)),
      me = x.get('who') === 'me';
    dlg.close();
    keepF(ks, me);
  }
  async function keepF(ks, me) {
    const a = ask;
    ask = null;
    if (!a) return;
    let lost = 0;
    for (const [i, f] of a.fs.entries()) {
      const id = code();
      fmem.set(id, f);
      try {
        await fio('put', id, f);
      } catch (e) {
        console.error(e);
        lost++;
      }
      S.files.push({
        id,
        farm: a.farm,
        k: ks[i],
        n: f.name,
        t: f.type,
        z: f.size,
        at: Date.now(),
        by: a.c && !me ? a.c.n : '',
        chat: a.c ? a.c.id : '',
      });
      if (a.c) (S.chats[a.c.id] ??= []).push({ me: me ? 1 : 0, file: id, t: '', at: Date.now() });
    }
    render();
    toast(
      lost
        ? 'This browser could not store the file. It opens only until you close the page'
        : `Saved in ${ks.every((k) => k === ks[0]) ? fold(ks[0])[1] : farm(a.farm).n}`,
    );
  }
  const getF = async (id) => {
    if (fmem.has(id)) return fmem.get(id);
    if (String(id).startsWith('ex-')) {
      const x = exF(id);
      if (!x) return null;
      const b = await x.mk(
        farm(S.files.find((f) => f.id === id)?.farm) || farm(x.f) || seedF().find((f) => f.id === x.f),
      );
      fmem.set(id, b);
      return b;
    }
    try {
      const b = await fio('get', id);
      if (b) fmem.set(id, b);
      return b;
    } catch (e) {
      return null;
    }
  };
  A.gfile = async (id) => {
    const x = S.files.find((f) => f.id === id);
    if (!x) return;
    const b = await getF(id);
    let v = '<p class="m" style="margin-bottom:12px">This file type has no preview here. Save a copy to open it.</p>';
    if (!b)
      v = '<div class="note bad">This file is not stored in this browser. Ask for it again and add it here.</div>';
    else if (/^image\//.test(x.t)) {
      const u = await new Promise((y) => {
        const r = new FileReader();
        r.onload = () => y(r.result);
        r.onerror = () => y('');
        r.readAsDataURL(b);
      });
      if (u) v = `<img class="gpv" src="${esc(u)}" alt="${esc(x.n)}">`;
    } else if (/pdf|sheet|csv/.test(x.t) || /\.(pdf|xlsx?|csv)$/i.test(x.n)) {
      $('dT').textContent = x.n;
      $('dB').innerHTML = '<p class="m">Opening the file</p>';
      if (!dlg.open) dlg.showModal();
      try {
        v = await gPrev(x, b);
      } catch (e) {
        console.error(e);
      }
      if (!dlg.open) return;
    } else if (/^text\//.test(x.t) || /\.(csv|txt)$/i.test(x.n))
      v = `<pre class="gpv">${esc((await b.text()).slice(0, 20000))}</pre>`;
    $('dT').textContent = x.n;
    $('dX').textContent = 'Close';
    $('dB').innerHTML =
      `${v}<p>${esc(farm(x.farm)?.n || '')} · ${dOf(x.at)}${x.by ? ' · Shared by ' + esc(x.by) : ''}</p><label class="l" style="margin-top:12px">Folder<select class="f" data-gmv="${id}">${foldO(x.k)}</select></label>${b ? fpBtn(id) : ''}<div class="act">${b ? `<button class="b p" data-a="gsave:${id}">Save a copy</button>` : ''}${x.chat ? `<button class="b" data-a="gchatx:${x.chat}">Open the chat</button>` : ''}<button class="b" data-a="gdel:${id}">Remove</button></div>`;
    if (!dlg.open) dlg.showModal();
  };
  A.gchatx = (id) => {
    dlg.close();
    A.chatTo(id);
  };
  A.gsave = async (id) => {
    const x = S.files.find((f) => f.id === id),
      b = await getF(id),
      dl = await cap('downloads');
    dlg.close();
    if (!dl || !b) return toast('Saving works when this page is open in Claude');
    try {
      await dl.save({ filename: x.n, data: b });
      toast('File saved');
    } catch (e) {
      toast(e?.code === 'declined' ? 'Download cancelled' : 'The file could not be saved here');
    }
  };
  A.gdel = (id) => {
    const i = S.files.findIndex((f) => f.id === id);
    if (i < 0) return;
    const [x] = S.files.splice(i, 1);
    dlg.close();
    render();
    undoT('File removed.', () => S.files.push(x));
    setTimeout(() => {
      if (!S.files.some((f) => f.id === id)) {
        if (undoF) undoF = null;
        fmem.delete(id);
        fio('delete', id).catch(() => {});
      }
    }, 6e4);
  };
  on$(document, 'change', (e) => {
    const id = e.target.dataset?.gmv,
      x = id && S.files.find((f) => f.id === id);
    if (!x) return;
    x.k = e.target.value;
    render();
    toast('Moved to ' + fold(x.k)[1]);
  });

