  /* ---------- screens ---------- */
  const V = {};
  const wd = (p, r) => {
    const a = [];
    if (!r.farm || !layer(r)) a.push(p.wm ? `Meat: ${p.wm} days after last dose` : 'Meat: no waiting');
    if (!r.farm || layer(r))
      a.push(p.we === NP ? 'Not for birds laying eggs for sale' : p.we ? `Eggs: ${p.we} days` : 'Eggs: no waiting');
    return a;
  };
  V.rx = () => {
    const r = R(),
      f = farm(r.farm),
      lock = !!r.sign;
    if (lock) return V.send();
    const blank = `<div class="blank"><input id="bq" autocomplete="off" placeholder="${r.items.length ? 'Add another product' : 'Add products from FarmX'}" aria-label="Product name to look for in the FarmX app"><button class="gx" data-a="store" aria-label="Open the FarmX app to choose products" title="Open the FarmX app">${I(G.globe, 24)}</button></div><p class="hint">Tap the globe to open FarmX, pick everything you need, then press Done.</p>`;
    return `<div class="pt"><div><h1>${r.rev ? 'Corrected prescription' : 'New prescription'}</h1></div><div class="px"><button class="b" data-a="del:${r.id}">Delete</button><button class="b" data-a="draft">Save as draft</button></div></div>
 <div class="mesh rxh"><img src="${LOGO}" alt="FarmX Labs"><div><b>${esc(S.vet.n)}</b>${esc(S.vet.q)}<br>${S.vet.reg ? 'Reg. no. ' + esc(S.vet.reg) : 'Registration number not added'}</div><div class="r"><b>${esc(r.no)}</b>${fd(iso(new Date(r.at)))}</div></div>
 <div class="two w"><div>
 <div class="card"><div class="ch"><h2>Farm and flock</h2>${f ? `<button class="b sm" data-a="fdlg:${f.id}">Edit flock</button>` : ''}</div><div class="fr">${farmPick(r.farm, 'farm')}<label class="l">Diagnosis<input class="f" id="dx" data-b="dx" value="${esc(r.dx)}" autocomplete="off" placeholder="For example, coccidiosis"></label></div>${f ? flockH(f) : ''}</div>
 <div class="card"><div class="ch"><h2>Products</h2></div>${r.items.map((l, i) => item(l, i, r)).join('')}${blank}<div id="oft">${oftH(r)}</div></div></div>
 <div class="stk"><div class="card"><div class="ch"><h2>Prescription valid until</h2></div><input class="f" type="date" id="vd" data-v min="${iso(new Date())}" value="${r.valid || ''}" aria-label="Valid until date"><div class="vq" id="vq">${vq(r)}</div></div>
 <div class="card"><div class="ch"><h2>Before you sign</h2></div><ul class="cl" id="ck">${ckH(r)}</ul><button class="b p big" id="sb" data-a="sign" style="margin-top:12px" ${clear(r) ? '' : 'disabled'}>${I(G.pen)}Sign prescription</button><p class="hint" id="vh">${vh(r)}</p></div></div></div>`;
  };
  const oftH = (r) => {
    const l = often(r.dx).filter((p) => !r.items.some((i) => i.p === p));
    return l.length
      ? `<p class="l" style="margin:14px 0 6px">Doctors often look at these for ${esc(r.dx.toLowerCase())}</p><div class="oft">${l.map((p) => `<button data-a="often:${p}"><span class="im">${pack(by(p))}</span><b>${esc(by(p).n)}</b>${I(G.plus, 18)}</button>`).join('')}</div>`
      : '';
  };
  const vq = (r) =>
    [
      [7, '7 days'],
      [15, '15 days'],
      [30, '30 days'],
    ]
      .map(([n, t]) => `<button class="b sm" data-a="val:${n}" aria-pressed="${r.valid === addD(n)}">${t}</button>`)
      .join('') + `<button class="b sm" data-a="val:0" aria-pressed="${!r.valid}">No end date</button>`;
  const vh = (r) =>
    r.valid ? `The farmer can order with it until ${fd(r.valid)}.` : 'No end date set. You can sign without one.';
  const ckH = (r) =>
    checks(r)
      .map(
        (c) =>
          `<li class="${c[0]}">${I(G[{ y: 'tick', n: 'x', w: 'warn' }[c[0]]])}<span style="color:var(--ink)">${esc(c[1])}</span></li>`,
      )
      .join('');
  const totH = (l, r) => {
    const t = total(l, r);
    return t
      ? `${amt(t, by(l.p))} for the course`
      : farm(r.farm)
        ? 'Fill in dose and days'
        : 'Choose a farm to see the quantity';
  };
  const wasH = (l, i) => {
    const p = by(l.p);
    return l.dose !== p.dv || l.days !== p.d || unit(l) !== p.du
      ? `<button class="rs" data-a="reset:${i}">Back to usual: ${p.dv} ${unitT(p.du)}, ${p.d} days</button>`
      : '';
  };
  function item(l, i, r) {
    const p = by(l.p),
      w = needWhy(l, r);
    return `<div class="li"><button class="im" data-a="zoom:${p.id}" aria-label="See the pack of ${esc(p.n)}">${pack(p)}</button><div><h3>${esc(p.n)}</h3><small>${esc(p.a)}</small>${U.ed === r.id + i ? `<label class="l" style="margin-top:8px">Directions for use<textarea class="f" id="dr${i}" data-d="${i}" rows="3">${esc(dirT(l))}</textarea></label><button class="rs" data-a="edOk">Save directions</button>` : `<p class="dir"><b>${esc(whenT(l))}.</b> ${esc(dirT(l))}</p><button class="rs" data-a="ed:${i}">Edit directions</button>`}${p.pre ? `<p class="cau">${esc(p.pre)}</p>` : ''}<div class="tg"><span class="tag ok" id="tt${i}">${totH(l, r)}</span>${wd(
      p,
      r,
    )
      .map((x) => `<span class="tag ${x.startsWith('Not') ? 'lo' : 'na'}">${x}</span>`)
      .join(
        '',
      )}</div>${w ? `<label class="l" style="margin-top:10px">${w === 'egg' ? 'Not for birds laying eggs for sale. Your reason for using it' : 'Critically important antibiotic. Your reason or culture test number'}<input class="f" id="why${i}" data-w="${i}" value="${esc(l.why)}" autocomplete="off"></label>` : ''}</div>
 <div class="ed"><div class="l"><label for="ds${i}">Dose</label><div class="du q"><input type="number" inputmode="decimal" min="0" step="any" id="ds${i}" data-n="${i}:dose" value="${l.dose ?? ''}"></div><select class="f un" id="un${i}" data-u="${i}" aria-label="Dose unit for ${esc(p.n)}">${unitsFor(
   p,
 )
   .map((u) => `<option value="${u}" ${u === unit(l) ? 'selected' : ''}>${unitT(u)}</option>`)
   .join(
     '',
   )}</select></div><div class="l"><label for="dy${i}">Days</label><div class="du d"><button data-a="day:${i}:-1" aria-label="One day less">−</button><input type="number" inputmode="numeric" min="1" step="1" id="dy${i}" data-n="${i}:days" value="${l.days ?? ''}"><button data-a="day:${i}:1" aria-label="One day more">+</button></div></div><div id="ws${i}" style="grid-column:1/-1">${wasH(l, i)}</div><button class="rm" data-a="rm:${i}">Remove</button></div></div>`;
  }
  /* refresh only the worked-out parts while the doctor types */
  function live() {
    const r = R();
    if (!r || U.v !== 'rx' || r.sign) return;
    r.items.forEach((l, i) => {
      const t = $('tt' + i),
        w = $('ws' + i);
      if (t) t.textContent = totH(l, r);
      if (w) w.innerHTML = wasH(l, i);
    });
    if ($('ck')) $('ck').innerHTML = ckH(r);
    if ($('sb')) $('sb').disabled = !clear(r);
    if ($('vq')) $('vq').innerHTML = vq(r);
    if ($('vh')) $('vh').textContent = vh(r);
    if ($('oft')) $('oft').innerHTML = oftH(r);
    save();
  }

  const hits = () => {
    const w = U.q.toLowerCase().split(/\s+/).filter(Boolean);
    return P.filter(
      (p) =>
        (U.cat === 'all' || p.c === U.cat) &&
        w.every((x) => (p.n + ' ' + p.a + ' ' + p.kw + ' ' + CATS[p.c][0]).toLowerCase().includes(x)),
    );
  };
  const grid = () => {
    const r = R(),
      h = hits();
    return h.length
      ? `<div class="ig">${h.map((p) => `<button class="pd" data-a="pick:${p.id}" aria-pressed="${U.sel.includes(p.id)}"><span class="tk">${I(G.tick)}</span><span class="im">${pack(p)}</span><span><b>${esc(p.n)}</b><small>${esc(p.a)}</small>${layer(r) && p.we === NP ? '<small style="color:var(--lo);font-weight:600">Not for laying birds</small>' : ''}<span class="ft2"><b>₹${nf(p.pack[2])}</b><span class="m">${p.pack[1]}</span></span></span></button>`).join('')}</div>`
      : `<div class="card"><p>No product matches “${esc(U.q)}”. Try the medicine name or the disease.</p><button class="b" data-a="cat:all" style="margin-top:10px">Show all products</button></div>`;
  };
  const barH = () => {
    const n = U.sel.length;
    return `<div class="th">${U.sel
      .slice(-6)
      .map((i) => `<span>${pack(by(i))}</span>`)
      .join(
        '',
      )}</div><p aria-live="polite">${n ? n + ' selected' : 'Select one or more products'}</p><button class="b" data-a="done">Done</button>`;
  };
  V.store = () =>
    `<div class="mesh sh1"><div><div class="t"><button class="b bk" data-a="cancel">Back to prescription</button><span class="ad">${I(G.lock, 15)}FarmX app, opened from ${esc(R().no)}</span><img src="${LOGO}" alt="FarmX Labs"></div><label class="sr">${I(G.find)}<input id="sq" type="search" value="${esc(U.q)}" autocomplete="off" placeholder="Search medicine or disease" aria-label="Search products"></label></div></div><div class="sbd"><div class="cat" id="cats">${catH()}</div><div id="gr">${grid()}</div></div><div class="bar" id="br">${barH()}</div>`;
  const catH = () =>
    [['all', 'All'], ...Object.entries(CATS).map(([k, v]) => [k, v[0]])]
      .map(([k, t]) => `<button class="b sm" data-a="cat:${k}" aria-pressed="${U.cat === k}">${t}</button>`)
      .join('');

  const phone = (r) => {
    const d = (r.phone[U.to] || '').replace(/\D/g, '');
    return d;
  };
  const waNo = (v) => {
    const d = String(v || '')
      .replace(/\D/g, '')
      .replace(/^0+/, '');
    return d.length === 10 ? '91' + d : d.length > 10 ? d : '';
  };
  const waURL = (r, c) => `https://wa.me/${waNo(r.phone[c.id])}?text=${encodeURIComponent(msg(r, c))}`;
  const seal = (r) =>
    `<div class="seal">${I(G.lock, 26)}<div><b>${r.k === 'vx' ? 'Approved' : 'Signed'} by ${esc(S.vet.n)}</b><span>${fd(iso(new Date(r.sign.at)))}, ${ft(r.sign.at)}, with ${r.sign.m}.${r.k === 'rx' ? ' ' + validT(r) + '.' : ''}</span></div></div>`;
