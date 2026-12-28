  /* ---------- actions ---------- */
  const A = {};
  let tt;
  function toast(m) {
    const t = $('toast');
    t.textContent = m;
    t.hidden = false;
    clearTimeout(tt);
    tt = setTimeout(() => (t.hidden = true), 3200);
  }
  const go = (v, id) => {
    U.v = v;
    if (id !== undefined) U.id = id;
    U.top = 1;
    render();
  };
  A.go = (v) => {
    U.sw = U.ve = U.gf = U.gk = null;
    go(v, null);
  };
  A.new = () => {
    const e = S.rx.find((r) => !r.sign && !r.farm && !r.items.length && !r.dx);
    if (e) return go('rx', e.id);
    const r = mk({});
    r.no = nextNo();
    S.rx.push(r);
    go('rx', r.id);
  };
  A.newFor = (f) => {
    const r = mk({ farm: f });
    r.no = nextNo();
    S.rx.push(r);
    go('rx', r.id);
  };
  A.draft = () => {
    go({ rx: 'rxs', vx: 'vac', cr: 'cases' }[D().k], null);
    toast('Draft saved');
  };
  A.store = () => {
    U.q = $('bq')?.value.trim() || '';
    U.cat = 'all';
    U.sel = R().items.map((l) => l.p);
    go('store');
  };
  A.cancel = () => go('rx');
  A.pick = (id) => {
    const i = U.sel.indexOf(id);
    i < 0 ? U.sel.push(id) : U.sel.splice(i, 1);
    const b = document.querySelector(`[data-a="pick:${id}"]`);
    b?.setAttribute('aria-pressed', i < 0);
    $('br').innerHTML = barH();
  };
  A.cat = (k) => {
    U.cat = k;
    if (k === 'all') {
      U.q = '';
      $('sq').value = '';
    }
    $('cats').innerHTML = catH();
    $('gr').innerHTML = grid();
  };
  A.done = () => {
    const r = R(),
      old = r.items.map((l) => l.p),
      add = U.sel.filter((i) => !old.includes(i)),
      rem = old.filter((i) => !U.sel.includes(i));
    r.items = r.items.filter((l) => U.sel.includes(l.p)).concat(add.map((i) => line(i)));
    go('rx');
    toast(
      add.length
        ? `${add.length} product${add.length > 1 ? 's' : ''} added from FarmX`
        : rem.length
          ? `${rem.length} product${rem.length > 1 ? 's' : ''} removed`
          : 'No change',
    );
  };
  A.zoom = (id) => {
    const p = by(id);
    $('dT').textContent = p.n;
    $('dX').textContent = 'Close';
    $('dB').innerHTML =
      `<div class="zm">${pack(p)}</div><p style="margin-top:12px"><b>${esc(p.pack[1])}</b>, ${esc(p.a)}</p><p class="hint">Concept pack. The printed label still needs batch, expiry, licence and withdrawal details.</p>`;
    dlg.showModal();
  };
  A.ed = (i) => {
    U.ed = R().id + i;
    render();
    $('dr' + i).focus();
  };
  A.edOk = () => {
    U.ed = null;
    render();
  };
  A.rm = (i) => {
    U.ed = null;
    R().items.splice(+i, 1);
    render();
  };
  A.day = (x) => {
    const [i, d] = x.split(':').map(Number),
      l = R().items[i];
    l.days = Math.max(1, (l.days || 0) + d);
    $('dy' + i).value = l.days;
    live();
  };
  A.reset = (i) => {
    const l = R().items[i],
      p = by(l.p);
    l.dose = p.dv;
    l.days = p.d;
    l.u = p.du;
    l.from = null;
    render();
  };
  A.val = (n) => {
    const r = R();
    r.valid = +n ? addD(+n) : null;
    $('vd').value = r.valid || '';
    live();
  };
  A.sign = () => {
    if (clear(D())) openSign();
  };
  A.dlgX = () => dlg.close();
  A.sm = (k) => {
    if (busy && k !== M) {
      clearTimeout(busy);
      busy = 0;
    }
    M = k;
    pin = '';
    if (k === 'otp') otp = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));
    $('dB').innerHTML = signH();
    document.querySelector(`[data-a="sm:${k}"]`)?.focus();
  };
  A.scan = () => scan('Face ID');
  A.key = (k) => {
    if (bad >= 5) return;
    pin = k === 'del' ? pin.slice(0, -1) : (pin + k).slice(0, NP2());
    if (pin.length === NP2()) {
      if (pin === (M === 'otp' ? otp : PIN)) {
        bad = 0;
        return doneSign(M === 'otp' ? 'OTP' : 'PIN');
      }
      bad++;
      pin = '';
      $('dB').innerHTML = signH();
      return;
    }
    document.querySelectorAll('#dt i').forEach((e, i) => e.classList.toggle('on', i < pin.length));
    $('dt').setAttribute('aria-label', pin.length + ' of ' + NP2() + ' digits entered');
  };
  A.tab = (k) => {
    U.tab = k;
    render();
  };
  A.wa = (id) => {
    const r = D();
    r.sent[id + ':wa'] = Date.now();
    U.to = id;
    U.tab = 'msg';
    setTimeout(render, 80);
  };
  A.fxc = (id) => {
    const r = D();
    r.sent[id + ':chat'] = Date.now();
    (S.chats[id] ??= []).push({ me: 1, rx: r.id, t: MSG[r.k], at: Date.now() });
    U.to = id;
    U.tab = 'chat';
    render();
    toast(`Sent to ${cont(id).n} on FarmX chat (preview)`);
  };
  A.copy = () => {
    const t = link(D());
    (navigator.clipboard?.writeText(t) || Promise.reject()).then(
      () => toast('Link copied'),
      () => toast('Copy is blocked here. Select the link and copy it'),
    );
  };
  A.cart = () => {
    const r = D();
    r.cart = !r.cart;
    render();
  };
  A.chat = (id) => {
    U.chat = id;
    render();
  };
  A.theme = () => {
    const d = document.documentElement,
      now = d.dataset.theme || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light');
    d.dataset.theme = now === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem('fx_theme', d.dataset.theme);
    } catch (e) {}
  };

