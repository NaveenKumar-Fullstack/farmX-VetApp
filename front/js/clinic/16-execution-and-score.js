  /* ---------- execution and performance score ----------
   r.exec[product id] = {s:'fx' bought on FarmX | 'ot' bought elsewhere, a: rupees at the time, at}. A product without an entry is not executed.
   Today the vet records this by hand. When FarmX orders are connected, fill r.exec from the order instead.
   S.pts = {from: time of the last reset, log: earlier totals}. Purchases up to that time no longer count, but stay on the prescription. */
  const XP5 = { full: 10, semi: 5, per: 100 };
  const xamt5 = (l, r) => packs(l, r) * by(l.p).pack[2];
  const ex5 = (r) => {
    if (r.exec) return r.exec;
    const e = {};
    if (r.ex && r.sign)
      r.items.forEach((l, i) => {
        if (r.farm === 'gl' || (r.farm === 'sl' && i < 2)) e[l.p] = { s: 'fx', a: xamt5(l, r), at: r.sign.at + 864e5 };
      });
    return (r.exec = e);
  };
  const xl5 = (r) => r.items.map((l) => ex5(r)[l.p]).filter(Boolean);
  const xstat5 = (r) => {
    if (r.k !== 'rx' || !r.sign) return stat(r);
    const n = xl5(r).length;
    return !n ? stat(r) : n === r.items.length ? ['Executed', 'ok'] : ['Semi executed', 'hi'];
  };
  const xsub5 = (r) => {
    const n = xl5(r).length;
    return n ? `${n} of ${r.items.length} executed` : '';
  };
  const pts5 = () => (S.pts ??= { from: 0, log: [] });
  const ptSum5 = () => {
    const from = pts5().from,
      o = { p: 0, full: 0, semi: 0, val: 0 };
    for (const r of S.rx) {
      if (!r.sign || !r.items.length) continue;
      const a = xl5(r),
        old = a.filter((e) => e.at <= from).length,
        v = (n) => (n === r.items.length ? XP5.full : n ? XP5.semi : 0);
      if (a.length === old) continue;
      o.p += v(a.length) - v(old);
      a.length === r.items.length ? o.full++ : o.semi++;
      for (const e of a) if (e.at > from && e.s === 'fx') o.val += e.a;
    }
    o.p += Math.floor(o.val / XP5.per);
    return o;
  };
  const xH5 = (r) => {
    if (r.k !== 'rx') return '';
    const e = ex5(r),
      n = xl5(r).length,
      all = n === r.items.length,
      t = n ? xstat5(r) : ['Not executed', 'lo'];
    return `<div class="card"><div class="ch"><h2>Execution</h2><span class="tag ${t[1]}">${t[0]}${n && !all ? `, ${n} of ${r.items.length}` : ''}</span></div>${r.items
      .map((l) => {
        const p = by(l.p),
          x = e[l.p],
          k = x?.s || 'no';
        return `<div class="xq5">${pack(p)}<span><b>${esc(p.n)}</b><small>${packs(l, r)} × ${esc(p.pack[1])}, ₹${nf(x ? x.a : xamt5(l, r))}${x ? ` · ${x.s === 'fx' ? 'FarmX' : 'Elsewhere'}, ${fd1(iso(new Date(x.at)))}` : ''}</small></span><span class="tag ${x ? 'ok' : 'lo'}">${x ? 'Executed' : 'Not executed'}</span><div class="seg" role="group" aria-label="Execution of ${esc(p.n)}">${[
          ['no', 'Not executed'],
          ['fx', 'Bought on FarmX'],
          ['ot', 'Bought elsewhere'],
        ]
          .map(([v, s]) => `<button data-a="xq5:${l.p}:${v}" aria-pressed="${k === v}">${s}</button>`)
          .join('')}</div></div>`;
      })
      .join(
        '',
      )}${all ? '' : '<div class="act"><button class="b" data-a="xqall5">Mark all as bought on FarmX</button></div>'}</div>`;
  };
  A.xq5 = (x) => {
    const r = D(),
      e = ex5(r),
      [p, k] = x.split(':'),
      o = e[p];
    if (o && o.at <= pts5().from) return toast('This was counted before the last reset, so it stays as it is');
    if (k === 'no') delete e[p];
    else
      e[p] = {
        s: k,
        a: xamt5(
          r.items.find((l) => l.p === p),
          r,
        ),
        at: o?.at || Date.now(),
      };
    save();
    render();
    document.querySelector(`[data-a="xq5:${x}"]`)?.focus({ preventScroll: true });
  };
  A.xqall5 = () => {
    const r = D(),
      e = ex5(r);
    for (const l of r.items) e[l.p] ??= { s: 'fx', a: xamt5(l, r), at: Date.now() };
    save();
    render();
    toast('Prescription executed');
  };
  const xlist5 = (l) => {
    const g = (r) => {
        const s = xstat5(r)[0];
        return ['Draft', 'Semi executed', 'Executed', 'Expired'].includes(s) ? s : 'Not executed';
      },
      k = U.xf5 || 'all',
      c = k === 'all' ? l : l.filter((r) => g(r) === k);
    return `<div class="seg fl5" role="group" aria-label="Prescription status">${[
      ['all', 'All'],
      ['Draft', 'Drafts'],
      ['Not executed', 'Not executed'],
      ['Semi executed', 'Semi executed'],
      ['Executed', 'Executed'],
      ['Expired', 'Expired'],
    ]
      .map(
        ([v, t]) =>
          `<button data-a="xf5:${v}" aria-pressed="${k === v}">${t} ${v === 'all' ? l.length : l.filter((r) => g(r) === v).length}</button>`,
      )
      .join('')}</div>${c.map(rowD).join('') || '<p class="m">No prescriptions with this status.</p>'}`;
  };
  A.xf5 = (k) => {
    U.xf5 = k;
    render();
  };
  const ptH5 = () => {
    const s = ptSum5(),
      p = pts5();
    return `<div class="card pt5"><div class="ch"><h2>Performance score</h2><button class="b sm" data-a="ptr5">Admin reset</button></div><div class="sts"><div class="st"><b>${nf(s.p)}</b>points</div><div class="st"><b>${s.full}</b>executed</div><div class="st"><b>${s.semi}</b>semi executed</div></div><p class="m">For performance review only. Points cannot be redeemed.${p.from ? ` Counting since ${fd(iso(new Date(p.from)))}.` : ''}</p><details class="fs3"><summary>How points are counted</summary><p class="m">${XP5.full} points for an executed prescription, ${XP5.semi} for a semi executed one, and 1 point for every ₹${XP5.per} bought on FarmX. Products bought elsewhere count as executed but add no purchase value.</p>${
      p.log.length
        ? `<h3>Earlier totals</h3><div class="grp3">${[...p.log]
            .reverse()
            .map(
              (x) =>
                `<div class="gr3"><span>Reset on ${fd(iso(new Date(x.at)))} by ${esc(x.by)}</span><b>${nf(x.p)} points</b></div>`,
            )
            .join('')}</div>`
        : ''
    }</details></div>`;
  };
  /* Example admin accounts, like SUBS. Replace check() with a call to the FarmX server before real use */
  const ADM5 = {
    list: [
      { id: 'FARMX-ADMIN', pw: 'reset-demo', n: 'FarmX admin' },
      { id: 'EXH-ADMIN', pw: 'reset-demo', n: 'Example Hatcheries admin', co: 'Example Hatcheries' },
    ],
    async check(id, pw) {
      const a = ADM5.list.find((a) => a.id === id.trim().toUpperCase() && a.pw === pw),
        s = sb();
      if (!a) return { err: 'The admin ID or password is not right.' };
      if (a.co && !(s.st === 'on' && s.co === a.co))
        return { err: `This doctor is not signed in under ${a.co}, so only the FarmX admin can reset the points.` };
      return { ok: 1, n: a.n };
    },
  };
  A.ptr5 = () => {
    $('dT').textContent = 'Reset points';
    $('dX').textContent = 'Cancel';
    $('dB').innerHTML =
      `<form id="ptf5" autocomplete="off"><p>Only the FarmX admin or the doctor’s company admin can do this. The score of <b>${nf(ptSum5().p)} points</b> goes back to zero and is kept under earlier totals.</p><div class="fr"><label class="l">Admin ID<input class="f" name="id" required autocapitalize="characters" autocomplete="off"></label><label class="l">Password<input class="f" name="pw" type="password" required autocomplete="off"></label></div><p class="cau9" id="pte5" role="alert" hidden></p><button class="b p big" style="margin-top:12px">Reset points</button><p class="hint">Example to try: FARMX-ADMIN, or EXH-ADMIN for a doctor of Example Hatcheries. Password reset-demo.</p></form>`;
    if (!dlg.open) dlg.showModal();
  };
  on$(document, 'submit', async (e) => {
    if (e.target.getAttribute('id') !== 'ptf5') return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const x = Object.fromEntries(new FormData(e.target)),
      r = await ADM5.check(x.id, x.pw);
    if (!r.ok) {
      $('pte5').textContent = r.err;
      $('pte5').hidden = false;
      return;
    }
    const p = pts5(),
      n = Date.now();
    p.log.push({ at: n, by: r.n, p: ptSum5().p });
    p.from = n;
    save();
    dlg.close();
    render();
    toast('Points reset to zero');
  });
  V.rxs = () => {
    const l = [...S.rx].sort((a, b) => b.at - a.at);
    return `<section class="mesh hd2"><div><h1>Prescriptions</h1><button class="b" data-a="new">New prescription</button></div><div class="nums">${[
      [l.filter((r) => !r.sign).length, 'drafts'],
      [l.filter((r) => !['Draft', 'Executed', 'Expired'].includes(xstat5(r)[0])).length, 'in use'],
      [l.filter((r) => xstat5(r)[0] === 'Executed').length, 'executed'],
      [l.filter((r) => xstat5(r)[0] === 'Expired').length, 'expired'],
    ]
      .map((x) => `<div><b>${x[0]}</b>${x[1]}</div>`)
      .join(
        '',
      )}</div><div class="vx3" aria-hidden="true">${['doxy', 'tolt', 'elec'].map((i) => `<span>${pack(by(i))}</span>`).join('')}</div></section>${ptH5()}<div class="card"><div class="ch"><h2>Your prescriptions</h2></div>${l.length ? xlist5(l) : '<p class="m">Prescriptions you write will be listed here.</p>'}</div>`;
  };
  /* phone and email print on documents; fees are only kept here */
  const vetF = ([k, t, x = '']) =>
      `<label class="l">${t}<input class="f" id="v-${k}" data-vet="${k}" value="${esc(S.vet[k] ?? '')}" autocomplete="off" ${x}></label>`,
    FEE = 'type="number" min="0" step="any" inputmode="decimal" placeholder="₹"';
  V.me = () =>
    `<div class="pt"><div><h1>My details</h1><p>Your name, qualifications, registration, phone and email print at the top of every prescription, schedule and report.</p></div></div><div class="card" style="max-width:720px"><div class="mep"><span class="mpv" role="img" aria-label="${S.vet.ph ? 'Your profile photo' : 'No profile photo yet'}" ${meBg()}>${S.vet.ph ? '' : I(G.set, 38)}</span><div><b>Profile photo</b><p class="m">Farmers see it beside your name in FarmX chat.</p><div class="act"><label class="b p upl">${S.vet.ph ? 'Change photo' : 'Add photo'}<input type="file" id="mef" accept="image/*" data-file="me"></label><button class="b" data-a="megal">Choose from Gallery</button>${S.vet.ph ? '<button class="b" data-a="merm">Remove</button>' : ''}</div></div></div><div class="fr">${[
      ['n', 'Name'],
      ['q', 'Qualifications'],
      ['reg', 'Council registration number'],
      ['tel', 'Phone number', 'type="tel" inputmode="tel"'],
      ['mail', 'Email ID', 'type="email" inputmode="email"'],
      ['base', 'FarmX link address'],
    ]
      .map(vetF)
      .join(
        '',
      )}</div><p class="hint">Every link starts with this address and ends in its own code.</p></div>${subH()}<div class="card" style="max-width:720px"><div class="ch"><h2>Your fees</h2></div><p class="m">In rupees. Fees do not print on documents.</p><div class="fr">${[
      ['fee', 'Consultation fee', FEE],
      ['feeTele', 'Tele-consultation fee', FEE],
      ['feeVisit', 'Farm visit fee', FEE],
      ['feeYear', 'Yearly retainer', FEE],
    ]
      .map(vetF)
      .join('')}</div></div>${lookH()}${skH()}`;

