  /* ---------- drawing and events ---------- */
  const NAV = [
    ['home', 'Home', G.home],
    ['cal', 'Appointments', G.cal],
    ['cases', 'Case reports', G.case],
    ['vac', 'Vaccination', G.vac],
    ['rxs', 'Prescriptions', G.rx],
    ['chat', 'Farmer chats', G.chat],
    ['labs', 'Lab reports', G.tube],
    ['gal', 'Gallery', G.fold],
    ['me', 'My details', G.set],
  ];
  const need = { rx: 'rx', store: 'rx', vx: 'vx', vimp: 'vx', vstore: 'vx', cr: 'cr', send: '' };
  function render() {
    estAll();
    const d = D();
    if (U.v in need && (!d || (need[U.v] && d.k !== need[U.v]))) U.v = 'home';
    else if (['rx', 'store', 'cr'].includes(U.v) && d.sign) U.v = 'send';
    else if (U.v === 'send' && !d.sign) U.v = d.k;
    else if (['vimp', 'vstore'].includes(U.v) && (!d.farm || d.sign || (U.v === 'vstore' && !d.flock))) U.v = 'vx';
    if (U.v === 'send' && !farm(d.farm)) U.v = 'home';
    if (!V[U.v]) U.v = 'home';
    if (!FX.is('vet')) {
      camOff();
      save();
      return;
    }
    if (U.v === 'home') {
      save();
      return FX.nav('feed:home');
    }
    const m = $('main'),
      a = document.activeElement?.id,
      sc = U.top ? 0 : m.scrollTop,
      ps = document.querySelector('.ph1 .bd')?.scrollTop,
      cx = [...document.querySelectorAll('.cat')].map((e) => e.scrollLeft);
    document.body.classList.toggle('store', U.v === 'store' || U.v === 'vstore');
    const at =
      U.v in need ? { rx: 'rxs', vx: 'vac', cr: 'cases' }[d.k] : { book: 'cal', call: 'cal', lr: 'labs' }[U.v] || U.v;
    if (U.v !== 'call' && camS) camOff();
    FX.drawNav('vet', at);
    m.classList.toggle('in', !!U.top);
    m.innerHTML = V[U.v]();
    m.scrollTop = sc;
    if (U.top) {
      scrollTo(0, 0);
      const n = document.querySelector('#nav [aria-current]');
      n?.parentElement.scrollTo({ left: n.offsetLeft - 60 });
    }
    const pb = document.querySelector('.ph1 .bd');
    if (pb && ps) pb.scrollTop = ps;
    const cb = $('cb');
    if (cb) cb.scrollTop = cb.scrollHeight;
    if (!U.top) document.querySelectorAll('.cat').forEach((e, i) => (e.scrollLeft = cx[i] || 0));
    U.top = 0;
    if (a && a !== 'bq') $(a)?.focus({ preventScroll: true });
    save();
  }
  on$(document, 'click', (e) => {
    const t = e.target.closest('[data-a]');
    if (!t || t.disabled) return;
    const s = t.dataset.a,
      i = s.indexOf(':');
    A[i < 0 ? s : s.slice(0, i)]?.(i < 0 ? undefined : s.slice(i + 1));
  });
  on$(document, 'input', (e) => {
    const t = e.target,
      d = t.dataset,
      r = R();
    if (t.id === 'sq') {
      U.q = t.value;
      if (U.q) U.cat = 'all';
      $('cats').innerHTML = catH();
      $('gr').innerHTML = grid();
    } else if (t.id === 'vs') {
      U.q = t.value;
      $('vg').innerHTML = vgrid();
    } else if (t.id === 'cq') {
      U.cq = t.value;
      const p = t.selectionStart;
      render();
      $('cq').setSelectionRange(p, p);
    } else if (d.c) {
      const c = D(),
        k = d.c.split('.');
      k[1] ? (c[k[0]][k[1]] = t.value) : (c[d.c] = t.value);
      liveC();
    } else if (d.m !== undefined) {
      D().b.mort[+d.m] = t.value;
      liveC();
    } else if (t.id === 'lt' && U.lab) {
      U.lab.t = t.value;
    } else if (d.b) {
      r[d.b] = t.value;
      live();
    } else if (d.w !== undefined) {
      r.items[+d.w].why = t.value;
      live();
    } else if (d.d !== undefined) {
      r.items[+d.d].dir = t.value;
      save();
    } else if (d.n) {
      const [i, k] = d.n.split(':'),
        v = t.value === '' ? null : Number(t.value);
      r.items[+i][k] = v > 0 ? (k === 'days' ? Math.round(v) : v) : null;
      if (k === 'dose') r.items[+i].from = null;
      live();
    } else if (d.v !== undefined) {
      r.valid = t.value || null;
      live();
    } else if (d.vet) {
      S.vet[d.vet] = t.value;
      save();
    } else if (d.p) {
      const x = D();
      x.phone[d.p] = t.value;
      $('wa-' + d.p).href = waURL(x, cont(d.p));
      save();
    }
  });
  on$(document, 'change', (e) => {
    const t = e.target,
      d = t.dataset;
    if (d.s === 'farm') {
      if (t.value === '+') {
        t.value = D().farm;
        return A.fdlg('+');
      }
      const x = D();
      setF(x, t.value);
      if (x.k === 'vx')
        x.link = S.req.find((q) => q.farm === t.value && !S.vx.some((y) => y !== x && y.link === q.id))?.id || '';
      render();
    } else if (t.id === 'ffT') $('ffB').innerHTML = brO(t.value, '');
    else if (d.file) {
      const f = [...t.files];
      t.value = '';
      if (!f.length) return;
      if (d.file === 'me') addMe(f[0]);
      else if (d.file[0] === 'g') askF(f, d.file);
      else if (d.file === 'photo') addPhotos(f);
      else if (d.file === 'list') readFiles(f);
      else if (d.file === 'rep') readRepF(f);
      else {
        const x = D(),
          o = U.lab?.id === x.id ? U.lab : {};
        U.lab = { id: x.id, t: $('lt')?.value || '', f: [...(o.f || []), ...f].slice(0, 5) };
        render();
      }
    } else if (d.seen !== undefined) {
      D().seen = t.checked;
      $('ck').innerHTML = ckH(D());
      $('sb').disabled = !clear(D());
      save();
    } else if (d.sm) {
      const [i, k] = d.sm.split(':');
      D().sm[+i][k] = t.value;
      save();
    } else if (d.il) {
      const [i, k] = d.il.split(':'),
        x = U.il[+i];
      if (k === 'on') x.on = t.checked;
      else if (k === 'a') x.a = t.value === '' ? null : Math.max(0, Math.round(+t.value));
      else x[k] = t.value;
      if (k === 'v' && x.v && !x.r) x.r = vby(x.v).r[0];
      if (k !== 'on') {
        x.q = x.v && x.a !== null ? 'y' : 'n';
        x.on = x.q === 'y';
      } else if (!x.v || x.a === null) x.on = false;
      render();
    } else if (d.it) {
      const x = D(),
        y = x.items.find((i) => i.id === U.ve),
        k = d.it,
        v = t.value;
      if (!y) return;
      if (k === 'a') {
        if (v !== '') y.a = Math.max(0, Math.round(+v));
      } else if (k === 't') {
        if (v) y.a = Math.max(0, dayN(v) - dayN(x.flock.placed) + x.flock.docAge);
      } else y[k] = v;
      if (k === 'v') {
        y.r = vby(v).r[0];
        y.b = '';
        y.dose = doseFor(v, y.r);
        y.care = careFor(v, y.r);
      }
      if (k === 'r') {
        y.dose = doseFor(y.v, v);
        y.care = careFor(y.v, v);
      }
      touchV(x);
      render();
    } else if (t.dataset.u !== undefined) {
      const r = R(),
        l = r.items[+t.dataset.u];
      l.from ??= { u: unit(l), dose: l.dose };
      l.u = t.value;
      l.dose = conv(l.from, l.u, farm(r.farm));
      render();
    } else if (t.dataset.v !== undefined && t.value && t.value < iso(new Date())) {
      R().valid = null;
      t.value = '';
      toast('Choose today or a later date');
      live();
    }
  });
  on$(document, 'keydown', (e) => {
    if (e.key === 'Enter' && e.target.id === 'bq') {
      e.preventDefault();
      A.store();
    }
    if (e.key === 'Enter' && e.target.id === 'vq') {
      e.preventDefault();
      A.vadd();
    }
    if (e.key === 'Escape' && U.sw && !dlg.open) A.vswx();
  });
  on$(document, 'submit', (e) => {
    e.preventDefault();
    if (e.target.id === 'ff') return saveFarm(e.target);
    if (e.target.id === 'gf') return saveGiven(e.target);
    if (e.target.id === 'gaf') return saveAsk(e.target);
    const v = $('cm')?.value.trim();
    if (!v) return;
    (S.chats[U.chat] ??= []).push({ me: 1, t: v, at: Date.now() });
    render();
    const c = $('cm');
    c.value = '';
    c.focus();
  });
  /* once: fill the open, empty BV-300 draft with the FarmX standard schedule, or make one when there is none */
  function fillBV(id) {
    if (S.bv) return null;
    S.bv = 1;
    const bv = (d) => (d.flock || farm(d.farm))?.br === 'BV-300',
      l = S.vx
        .filter((d) => !d.sign && !d.items.length && farm(d.farm) && bv(d))
        .sort((a, b) => (b.id === id) - (a.id === id) || b.at - a.at);
    let d = l[0];
    if (!d) {
      const f = S.farms.find((f) => f.br === 'BV-300' && !S.vx.some((d) => d.farm === f.id && d.items.length));
      if (!f) return null;
      d = mkv({ farm: f.id, link: S.req.find((q) => q.farm === f.id && !S.vx.some((y) => y.link === q.id))?.id || '' });
      d.no = nextNo(0, 'VS');
      S.vx.push(d);
    }
    d.flock = flockOf(farm(d.farm));
    d.items = tpl(d.flock.type, d.flock.br, 'std');
    d.from = 'FarmX standard';
    d.seen = false;
    return d;
  }
  function boot(seed) {
    try {
      const t = localStorage.getItem('fx_theme');
      if (t === 'dark' || t === 'light') document.documentElement.dataset.theme = t;
    } catch (e) {}
    let x = seed?.S;
    if (!x) {
      try {
        x = JSON.parse(localStorage.getItem(KEY));
      } catch (e) {}
    }
    if (x?.v === 1 && Array.isArray(x.rx)) norm(x);
    else sample();
    exSeed();
    apNorm();
    if (seed?.U) U = { ...U, ...seed.U, bz: 0, rz: 0, lab: null };
    if (!S.mdl)
      try {
        const c = mkModel();
        if (c && seed?.U?.v === 'cr') {
          U.v = 'cr';
          U.id = c.id;
          U.top = 1;
        }
      } catch (e) {
        console.error(e);
      }
    try {
      const d = fillBV(U.id);
      if (d && seed?.U) {
        U.v = 'vx';
        U.id = d.id;
        U.vf = 'all';
        U.ve = U.sw = U.il = null;
        U.top = 1;
      }
    } catch (e) {
      console.error(e);
    }
    try {
      render();
    } catch (e) {
      console.error(e);
      sample();
      apNorm();
      U.v = 'home';
      render();
    }
  }
