  /* ===== SEVERAL FORMULAS AT ONCE: one for each age of a breed, or one for each shed in the feed plan ===== */
  const mkLay = (l) =>
      !/pre-?lay|pre-?breeder|pre-?peak/i.test(l) && /\b(lay|laying|layer|peak|peaking|breeder|onset)\b/i.test(l),
    mkMale = (l) => /^male/i.test(l);
  /* the age step a flock is in, from the days or weeks written in the step's own name; body-weight steps use usual ages */
  const mkAge = (sp, ph, days) => {
    const wk = days / 7;
    let r = null;
    ph.forEach((p, i) => {
      const l = p.label;
      if (mkMale(l)) return;
      const u = /week/i.test(l) ? 7 : /day/i.test(l) ? 1 : 0;
      if (!u) return;
      const n = (l.match(/\d+/g) || []).map(Number),
        m = /(\d+)\s*[–-]\s*(\d+)\s*(day|week)/i.exec(l);
      let a, b;
      if (m) {
        a = +m[1] * u;
        b = (+m[2] + (u === 7 && +m[1] > 0 ? 1 : 0)) * u;
      } else if (/over (\d+)|(\d+) (days|weeks) (and over|to sale)/i.test(l)) {
        a = n.at(-1) * u;
        b = 1e9;
      } else if (/(up to|to) (\d+) weeks/i.test(l) && mkLay(l)) {
        a = sp === 'breeder' ? 168 : 126;
        b = n.at(-1) * 7;
      } else return;
      if (days >= a && days <= b) r ??= i;
    });
    if (r != null) return r;
    const g = ph.map((p, i) => i).filter((i) => !mkMale(ph[i].label)),
      yl = g.filter((i) => !mkLay(ph[i].label)),
      la = g.filter((i) => mkLay(ph[i].label));
    if (sp === 'broiler') return g[Math.min(g.length - 1, days < 10 ? 0 : days < 22 ? 1 : 2)];
    if (wk >= (sp === 'breeder' ? 24 : 18) && la.length)
      return la[Math.min(la.length - 1, wk < 45 ? 0 : wk < 65 ? 1 : 2)];
    return yl[Math.min(yl.length - 1, wk < 4 ? 0 : wk < 9 ? 1 : wk < 16 ? 2 : 3)] ?? 0;
  };
  const mkB = (sp, id) => BR[sp].find((b) => b[0] === id) || BR[sp][0],
    mkS = () =>
      FP().sheds.map((s, i) => {
        const f =
          s.vid &&
          VT()
            .farms()
            .find((f) => f.id === s.vid);
        if (!f) return { i, s };
        const sp = VT().type(f),
          br = brOf(sp, f.br) || BR[sp][0][0],
          ph = mkB(sp, br)[2],
          d = VT().days(f.id);
        return { i, s, sp, br, ph: ph[d != null ? mkAge(sp, ph, d) : 0].id, days: d };
      });
  A.mzOpen = (m) => {
    const f = F(),
      S = mkS();
    U.mk = {
      mode: m === 'sheds' && S.length ? 'sheds' : 'age',
      sp: f.sp,
      breed: f.breed,
      ph: [],
      src: rowsOf(f).length ? 'cur' : 'usual',
      extra: true,
      sh: S.map((x) => ({ on: true, sp: x.sp || f.sp, br: x.br || f.breed, ph: x.ph || f.phase })),
    };
    DLG = 'mk';
  };
  const mkNames = () => {
    const m = U.mk;
    return m.mode === 'age'
      ? mkB(m.sp, m.breed)[2].filter((p) => m.ph.includes(p.id)).length
      : m.sh.filter((x) => x.on).length;
  };
  DL.mk = () => {
    const m = U.mk,
      b = mkB(m.sp, m.breed),
      n = mkNames(),
      inv = FP().inv?.rows.some((r) => r.id),
      S = FP().sheds;
    return [
      'Make several formulas',
      `${
        S.length
          ? `<div class="seg" role="group" aria-label="Make one for">${[
              ['age', 'One for each age'],
              ['sheds', 'One for each shed'],
            ]
              .map(
                ([k, t]) => `<button type="button" data-a="mzMode:${k}" aria-pressed="${m.mode === k}">${t}</button>`,
              )
              .join('')}</div>`
          : ''
      }
 ${
   m.mode === 'age'
     ? `<div class="fr" style="margin-top:14px">${sfld('Type of bird', 'u.mk.sp', [
         ['layer', 'Layer'],
         ['broiler', 'Broiler'],
         ['breeder', 'Breeder'],
       ])}${sfld(
         'Breed',
         'u.mk.breed',
         BR[m.sp].map((x) => [x[0], x[1]]),
       )}</div><h3>Ages</h3><div class="mk9">${b[2].map((p) => `<button type="button" data-a="mzP:${p.id}" aria-pressed="${m.ph.includes(p.id)}"><b>${esc(p.label.split(',')[0])}</b><small>${esc(p.label.split(',').slice(1).join(',').trim())}</small></button>`).join('')}</div><div class="act">${btn(n === b[2].length ? 'Clear all' : 'Choose all', 'mzAll', 'sm')}</div>`
     : `<p class="m" style="margin:14px 0 8px">Ages come from the flock’s placing date. Change any that look wrong.</p><div class="mk8">${S.map(
         (s, i) => {
           const x = m.sh[i],
             bx = mkB(x.sp, x.br);
           return `<div><label class="ck"><input type="checkbox" data-b="u.mk.sh.${i}.on" data-t="b" ${x.on ? 'checked' : ''}><span><b>${esc(s.n)}</b>${fpForm(s) ? `<small style="display:block">Now uses ${esc(fpForm(s).name)}</small>` : ''}</span></label><div class="fr">${sfld(
             'Type of bird',
             `u.mk.sh.${i}.sp`,
             [
               ['layer', 'Layer'],
               ['broiler', 'Broiler'],
               ['breeder', 'Breeder'],
             ],
           )}${sfld(
             'Breed',
             `u.mk.sh.${i}.br`,
             BR[x.sp].map((q) => [q[0], q[1]]),
           )}${sfld(
             'Age',
             `u.mk.sh.${i}.ph`,
             bx[2].map((p) => [p.id, p.label]),
           )}</div></div>`;
         },
       ).join('')}</div>`
 }
 <h3>Start with these ingredients</h3><div class="mk9 sr">${[
   ['cur', 'This formula’s', rowsOf(F()).length ? F().name : 'It has none yet', !rowsOf(F()).length],
   ['usual', 'The usual ones', 'Maize, soya, DORB and oil', 0],
   ['inv', 'The stock list', inv ? FP().inv.n : 'No list in the plan yet', !inv],
 ]
   .map(
     ([k, t, s, x]) =>
       `<button type="button" data-a="mzSrc:${k}" aria-pressed="${m.src === k}" ${x ? 'disabled' : ''}><b>${t}</b><small>${esc(s)}</small></button>`,
   )
   .join('')}</div>${chk('Add the usual minerals, amino acids and vitamins', 'u.mk.extra')}
 <div class="act end2">${btn(n ? `Make ${n} formula${n > 1 ? 's' : ''}` : 'Make formulas', 'mzGo', 'p', n ? '' : 'disabled')}</div>`,
      1,
    ];
  };
  A.mzMode = (k) => {
    U.mk.mode = k;
  };
  A.mzSrc = (k) => {
    U.mk.src = k;
  };
  A.mzP = (id) => {
    const l = U.mk.ph,
      i = l.indexOf(id);
    i < 0 ? l.push(id) : l.splice(i, 1);
  };
  A.mzAll = () => {
    const a = mkB(U.mk.sp, U.mk.breed)[2].map((p) => p.id);
    U.mk.ph = mkNames() === a.length ? [] : a;
  };
  const mkSolid = (g) => g && !['Premix', 'Concentrate', 'Full feed'].includes(g.g);
  function mkRows(sp, ph, m) {
    const o = [],
      add = (id, kg = 0) => {
        if (L[id] && !o.some((r) => r.id === id)) o.push({ id, kg });
      },
      old = ph.old && sp !== 'broiler';
    if (m.src === 'cur')
      for (const r of F().rows)
        if (L[r.id] && (mkSolid(L[r.id]) || L[r.id].g === 'Premix' || (sp === F().sp && ph.old === phase(F()).old)))
          add(r.id, fixedRow(r) ? +r.kg || 0 : 0);
    if (m.src === 'usual') ['maize', 'sbm46', 'dorb', 'soyoil'].forEach((k) => add(k));
    if (m.src === 'inv') for (const r of FP().inv.rows) if (r.id && mkSolid(L[r.id]) && r.kg > 0) add(r.id);
    if (m.extra)
      for (const id of [
        ...(old ? ['stone'] : ['lime']),
        'dcp',
        'salt',
        'soda',
        'met',
        'lyshcl',
        'thr',
        ...(o.some((r) => L[r.id].g === 'Concentrate') ? [] : ['vitpx', 'tmpx', 'choline']),
        'adphy',
      ])
        add(id, DOSE[id] || 0);
    return o;
  }
  A.mzGo = () => {
    const m = U.mk,
      jobs =
        m.mode === 'age'
          ? mkB(m.sp, m.breed)[2]
              .filter((p) => m.ph.includes(p.id))
              .map((p) => ({
                sp: m.sp,
                br: m.breed,
                p,
                n: `${mkB(m.sp, m.breed)[1]} ${p.label.split(',')[0].toLowerCase()}`,
              }))
          : FP()
              .sheds.map((s, i) => [s, m.sh[i]])
              .filter((x) => x[1].on)
              .map(([s, x]) => {
                const b = mkB(x.sp, x.br),
                  p = b[2].find((p) => p.id === x.ph) || b[2][0],
                  vf =
                    s.vid &&
                    VT()
                      .farms()
                      .find((f) => f.id === s.vid);
                return { sp: x.sp, br: b[0], p, s, vf, n: `${s.n}, ${p.label.split(',')[0].toLowerCase()}` };
              });
    if (!jobs.length) return toast('Choose at least one first');
    const made = [],
      grp = m.mode === 'age' && jobs.length > 1 ? uid() : null;
    for (const j of jobs) {
      let n = j.n,
        k = 2;
      while (D.forms.some((f) => f.name === n)) n = `${j.n} ${k++}`;
      const f = newForm({
        name: n,
        sp: j.sp,
        breed: j.br,
        phase: j.p.id,
        farm: j.vf?.n || '',
        shed: j.vf?.sh || '',
        at: Date.now(),
        nd: 1,
        phy: false,
        rows: mkRows(j.sp, j.p, m),
      });
      f.eat = j.p.eat || f.eat;
      if (grp) f.grp = grp;
      f.phy = f.rows.some((r) => r.id === 'adphy');
      f.xyl = f.rows.some((r) => r.id === 'adxyl');
      D.forms.push(f);
      const o = optimise(f);
      f.opt = 1;
      const ok = o && o.status === 'ok';
      if (ok) flog(f, `Made with ${jobs.length - 1} other${jobs.length === 2 ? '' : 's'}, ${rs(calc(f).cost)}/kg`);
      const was = j.s?.form;
      if (j.s) j.s.form = f.id;
      made.push({ id: f.id, sd: j.s?.id, was, ok, sh: ok ? shorts(f).map((k) => N[k].s) : [] });
    }
    U.f = D.forms.findIndex((f) => f.id === made[0].id);
    U.made = made;
    DLG = 'mkd';
  };
  DL.mkd = () => {
    const l = (U.made || []).map((x) => [x, D.forms.find((f) => f.id === x.id)]).filter((x) => x[1]);
    return [
      `${l.length} formula${l.length === 1 ? '' : 's'} made`,
      tbl(
        ['Formula', 'Cost ₹/kg', 'Birds’ needs', ''],
        l.map(([x, f]) => [
          esc(f.name) + `<small>${esc(phase(f).label)}</small>`,
          x.ok ? fx(calc(f).cost) : '–',
          !x.ok
            ? tag('lo', 'No mix fits yet')
            : x.sh.length
              ? tag('lo', 'Short: ' + x.sh.join(', '))
              : tag('ok', 'Met'),
          btn('Open', 'mzOp:' + D.forms.indexOf(f), 'sm'),
        ]),
      ) +
        (l.some(([x]) => !x.ok || x.sh.length)
          ? '<p class="m" style="margin-top:9px">Open the ones that are short and add an ingredient, such as oil or a better protein, then press Optimise.</p>'
          : '') +
        `<div class="act end2">${btn('Delete these', 'mzUn')}${btn('Compare their prices', 'mzCmp', 'p')}</div>`,
      1,
    ];
  };
  A.mzOp = (i) => {
    DLG = null;
    U.f = +i;
    A.go('form');
  };
  A.mzUn = () => {
    const g = new Set(U.made.map((x) => x.id));
    D.forms = D.forms.filter((f) => !g.has(f.id));
    if (!D.forms.length) D.forms.push(newForm({}));
    for (const s of FP().sheds)
      if (g.has(s.form)) {
        const w = U.made.find((x) => x.sd === s.id)?.was;
        s.form = D.forms.some((f) => f.id === w) ? w : '';
      }
    U.f = 0;
    DLG = null;
    toast('Those formulas are deleted');
  };
  A.mzCmp = () => {
    DLG = null;
    U.pc = 'form';
    if (U.p !== 'plan') A.go('plan');
    pcShow();
  };
  const pcShow = () =>
    setTimeout(
      () =>
        $('pc9')?.scrollIntoView({
          behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth',
          block: 'start',
        }),
      80,
    );
