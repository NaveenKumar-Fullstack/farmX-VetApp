  /* ===== PROFIT ===== */
  M.profit = () => {
    const P = D.pr,
      f = D.forms[U.pf ?? 0] || D.forms[0],
      co = P.cost ?? calc(f).cost,
      em = (P.hd * P.ew) / 100,
      ec = (P.fi / 1000) * co,
      rev = (P.hd / 100) * P.egg,
      mg = rev - ec - (P.other || 0),
      bi = P.birds,
      X = U.mp,
      best = P.diets.map((d) => (d[3] / 100) * P.egg - (d[1] * d[2]) / 1000),
      bx = best.indexOf(Math.max(...best));
    return page(
      'Profit',
      'The cheapest feed is not always the most profitable. Compare what is left after feed.',
      `<div class="two">${card('This farm', `<div class="fr">${sfld('Feed cost from formula', 'u.pf', formOpts(), { t: 'n' })}${fld('Or type feed cost, ₹/kg', 'pr.cost', { ph: fx(calc(f).cost) })}${fld('Birds', 'pr.birds')}${fld('Feed eaten, g/bird', 'pr.fi')}${fld('Production, %', 'pr.hd')}${fld('Egg weight, g', 'pr.ew')}${fld('Egg price, ₹', 'pr.egg')}${fld('Other cost, ₹/bird/day', 'pr.other')}</div>${stats([stat('Feed cost per egg', rs(ec / (P.hd / 100))), stat('Margin over feed', rs(rev - ec), 'per bird per day'), stat('After other costs', rs(mg * bi, 0), 'farm, per day')])}`)}
 ${card(
   'What a lower feed price saves',
   tbl(
     ['Cheaper by', 'Per day', 'Per year'],
     [0.1, 0.25, 0.5, 1].map((v) => [
       rs(v) + '/kg',
       rs((v * bi * P.fi) / 1000, 0),
       '₹' + fx((((v * bi * P.fi) / 1000) * 365) / 1e5, 2) + ' lakh',
     ]),
   ) + '<p class="m">With the same birds and intake for 365 days.</p>',
 )}</div>
 ${card(
   'Compare diets',
   tbl(
     ['Diet', 'Feed ₹/kg', 'Eaten g', 'Production %', 'Egg income', 'Feed cost', 'Margin per bird', 'Farm per day', ''],
     P.diets.map((d, i) => {
       const e = (d[3] / 100) * P.egg,
         c = (d[1] * d[2]) / 1000,
         k = 'pr.diets.' + i + '.';
       return [
         inp(k + 0, { t: 's', al: 'Diet name' }),
         inp(k + 1, { c: 'nm', al: 'Feed price' }),
         inp(k + 2, { c: 'nm', al: 'Intake' }),
         inp(k + 3, { c: 'nm', al: 'Production' }),
         rs(e),
         rs(c),
         `<b>${rs(e - c)}</b> ${i === bx ? tag('ok', 'Best') : ''}`,
         rs((e - c) * bi, 0),
         xb('dtRm:' + i, 'Remove diet'),
       ];
     }),
   ) + btn('Add diet', 'dtAdd', 'sm'),
 )}
 ${card(
   'Find the most profitable amino acid level',
   `<p class="m">Tries amino acid levels from 80% to 112% of the standard in ${esc(f.name)}. Each is priced at least cost, and egg output follows a response curve. ${D.curve ? `Curve in use: ${esc(D.curve.name)}.${D.curve.ex ? ' <b>This is made-up practice data, so the answer is for learning only.</b>' : ''}` : '<b>It needs a response curve from a real trial. Open Research, enter the trial, and choose “Use this curve in Profit”.</b>'}</p><div class="act">${D.curve ? btn('Find the best level', 'mpGo', 'p') : ''}${btn('Open Research', 'go:res')}</div>${
     X && D.curve && X.f === f.id
       ? `${chart([{ n: 'Margin', p: X.r.map((r) => [r.d * 100, r.m, `${fx(r.d * 100, 0)}% of standard: ${rs(r.m, 3)} per bird`]) }], { xl: 'Amino acids, % of standard', yf: (v) => rs(v), al: 'Margin by amino acid level' })}${tbl(
           ['Level', 'Lysine %', 'Feed ₹/kg', 'Egg mass g', 'Margin ₹/bird/day'],
           X.r
             .filter((_, i) => i % 2 === 0 || i === X.b)
             .map((r) => [
               fx(r.d * 100, 0) + '%' + (r === X.r[X.b] ? ' ' + tag('ok', 'Best') : ''),
               fx(r.l),
               fx(r.c),
               fx(r.em, 1),
               fx(r.m, 3),
             ]),
         )}${X.b === 0 ? '<div class="note bad">Margin is still rising at the lowest level your trial covers, so no best level was found. Do not go lower than the trial tested.</div>' : `<p>The best level is <b>${fx(X.r[X.b].d * 100, 0)}%</b> of the standard, worth ${rs((X.r[X.b].m - X.r[X.z].m) * bi, 0)} a day more than the 100% level for ${fx(bi, 0)} birds.</p>${D.curve.ex ? '' : btn('Use this level in the formula', 'mpUse')}`}`
       : ''
   }`,
 )}`,
    );
  };
  A.dtAdd = () => D.pr.diets.push(['Diet ' + String.fromCharCode(65 + D.pr.diets.length), 30, 110, 90]);
  A.dtRm = (i) => D.pr.diets.splice(i, 1);
  A.mpGo = () => {
    const f = D.forms[U.pf ?? 0] || D.forms[0],
      P = D.pr,
      sp = specOf(f),
      cv = D.curve,
      em0 = (P.hd * P.ew) / 100,
      l0 = sp.lys?.[0],
      now = calc(f).n.lys;
    if (!l0 || !now || !P.ew) return toast('Choose a laying formula with ingredients');
    const r = [],
      E = (l) => (em0 * dose(cv, l * P.fi * 10)) / dose(cv, now * P.fi * 10);
    for (let d = 0.8; d < 1.121; d += 0.02) {
      if (l0 * d * P.fi * 10 < cv.lo) continue;
      const s = { ...sp };
      for (const k of [...AA, 'cp']) if (s[k]) s[k] = s[k].map((v) => (v == null ? null : v * d));
      const o = optimise(f, 1, s);
      if (!o || o.status !== 'ok') continue;
      if (o.unmet.some((u) => (AA.includes(u.k) || u.k === 'me') && u.s === 'lo' && u.gap > tol(u.k, u.t))) continue;
      const em = E(l0 * d);
      r.push({ d, l: l0 * d, c: o.cost, em, m: (em / P.ew) * P.egg - (P.fi / 1000) * o.cost - (P.other || 0) });
    }
    if (r.length < 3) return toast('This formula cannot meet its needs at most levels. Add ingredients first.');
    let b = 0,
      z = 0;
    r.forEach((x, i) => {
      if (x.m > r[b].m) b = i;
      if (Math.abs(x.d - 1) < Math.abs(r[z].d - 1)) z = i;
    });
    U.mp = { f: f.id, r, b, z };
  };
  A.mpUse = () => {
    const f = D.forms.find((x) => x.id === U.mp.f),
      d = U.mp.r[U.mp.b].d,
      s = std(f);
    edited(f);
    for (const k of [...AA, 'cp']) if (s[k]?.[0] != null) f.tgt[k] = [+(s[k][0] * d).toFixed(4), null];
    flog(f, `Amino acids set to ${fx(d * 100, 0)}% for profit`);
    U.f = D.forms.indexOf(f);
    U.mp = null;
    U.p = 'form';
    toast('Targets changed. Press Optimise to update the mix.');
  };
