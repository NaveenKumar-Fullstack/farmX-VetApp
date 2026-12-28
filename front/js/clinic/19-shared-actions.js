  /* ---------- generic actions ---------- */
  let undoF;
  const undoT = (m, f) => {
    undoF = f;
    toast('');
    const t = $('toast');
    t.innerHTML =
      esc(m) + ' <button class="rs" data-a="undo" style="display:inline;color:inherit;margin:0 0 0 8px">Undo</button>';
  };
  A.hf = (k) => {
    U.hf = k;
    render();
  };
  A.open = (id) => {
    const d = DOCS().find((x) => x.id === id);
    if (!d) return;
    U.ve = U.sw = null;
    U.vf = 'all';
    if (d.k === 'vx') return go('vx', id);
    go(d.sign ? 'send' : d.k, id);
  };
  A.del = (id) => {
    const d = DOCS().find((x) => x.id === id),
      L = S[d.k];
    L.splice(L.indexOf(d), 1);
    go({ rx: 'rxs', vx: 'vac', cr: 'cases' }[d.k], null);
    undoT(`${KT[d.k][0]} deleted.`, () => S[d.k].push(d));
  };
  A.undo = () => {
    undoF?.();
    undoF = null;
    $('toast').hidden = true;
    render();
  };
  A.clearEx = () => {
    const old = JSON.stringify(S);
    exDrop();
    S.exg = 2;
    const gone = new Set(
      DOCS()
        .filter((d) => d.ex)
        .map((d) => d.id),
    );
    for (const k of ['rx', 'vx', 'cr']) S[k] = S[k].filter((d) => !d.ex);
    const used = new Set([...DOCS(), ...S.files, ...S.appts.filter((a) => !a.ex)].map((d) => d.farm));
    S.farms = S.farms.filter((f) => !f.ex || used.has(f.id));
    S.req = [];
    S.appts = S.appts.filter((a) => !a.ex);
    S.areq = S.areq.filter((a) => !a.ex);
    S.crm = S.crm.filter((a) => !a.ex);
    for (const k in S.chats) S.chats[k] = S.chats[k].filter((m) => (m.rx ? !gone.has(m.rx) : m.me || m.file));
    S.ex = false;
    render();
    undoT('Examples cleared.', () => {
      S = JSON.parse(old);
    });
  };
  A.tl = () => go('vx');
  A.vfrom = (f) => {
    const q = S.req.find((x) => x.farm === f && !S.vx.some((d) => d.link === x.id));
    q ? A.vreq(q.id) : A.vnewFor(f);
    A.vimp();
  };
  A.often = (p) => {
    const r = R();
    if (!r.items.some((l) => l.p === p)) r.items.push(line(p));
    render();
  };
  A.fix = () => {
    const o = D(),
      c = JSON.parse(JSON.stringify(o)),
      d = {
        ...c,
        id: code(),
        at: o.k === 'cr' ? o.at : Date.now(),
        sign: null,
        sent: {},
        ex: 0,
        rev: 1,
        f0: o.k === 'cr' ? o.f0 : null,
        no: nextNo(0, o.k === 'cr' ? 'CR' : 'RX'),
      };
    if (d.valid && d.valid < iso(new Date())) d.valid = null;
    if (d.k === 'rx') {
      d.cart = false;
      d.exec = {};
    }
    S[o.k].push(d);
    go(o.k, d.id);
    toast(`Copied from ${o.no}. The signed one is unchanged`);
  };

