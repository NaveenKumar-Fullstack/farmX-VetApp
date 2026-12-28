  /* ===== FLOCKS ===== */
  const SIGN = {
    'Thin or cracked shells': [['ca', 'avp', 'na', 'cl'], 'Age, heat, IB or EDS, fine limestone only, vitamin D'],
    'Drop in egg numbers': [['me', 'lys', 'na', 'ca', 'mc'], 'Disease, light, water, heat, moult'],
    'Small eggs': [['mc', 'lys', 'la', 'me'], 'Young flock, low body weight, low intake'],
    'Feather pecking': [['mc', 'na', 'cf', 'lys'], 'Bright light, crowding, mites, worms'],
    'Wet droppings': [['na', 'k', 'cl', 'cp'], 'Gut infection, heat, water leaks, mycotoxins'],
    'Weak legs or cage fatigue': [['ca', 'avp'], 'Low body weight at first egg, vitamin D, viral arthritis'],
    'Poor feathering': [['mc', 'lys', 'arg'], 'Mites, moult, T-2 toxin'],
    'Low feed intake': [['na', 'trp', 'me'], 'Heat, disease, mould or rancid feed'],
  };
  const FL = () => D.flocks[U.fl] || ((U.fl = 0), D.flocks[0]);
  M.flock = () => {
    const f = FL();
    if (!f)
      return page(
        'Flocks',
        'Weekly records against target, and what the feed can support.',
        card(
          'No flocks yet',
          '<p class="m">Add a laying flock, then enter its weekly records.</p>' + btn('Add flock', 'flAdd', 'p'),
        ),
      );
    const p = 'flocks.' + U.fl + '.',
      R = f.recs.map((r, i) => [r, i]).sort((a, b) => a[0].w - b[0].w),
      C = R.map(([r]) => flockCalc(f, r)),
      r = last(R)?.[0],
      c = last(C),
      view = U.fv || 'now';
    return page(
      'Flocks',
      'Weekly records against target, and what the feed can support.',
      card(
        '',
        `<div class="fr f5">${sfld(
          'Flock',
          'u.fl',
          D.flocks.map((x, i) => [i, x.name]),
          { t: 'n' },
        )}${fld('Name', p + 'name', { t: 's' })}${fld('Birds now', p + 'birds')}${sfld('Formula fed', p + 'form', [['', 'None'], ...D.forms.map((x) => [x.id, x.name])])}${fld('Egg price ₹', p + 'egg')}</div><div class="act">${tabs(
          'fv',
          [
            ['now', 'Performance'],
            ['rec', 'Records'],
            ['loop', 'Prediction check'],
            ['sim', 'Try a change'],
            ['sign', 'Signs and feed'],
          ],
        )}${btn('Delete flock', 'flDel', 'sm')}</div>`,
      ) +
        (!r && view !== 'rec'
          ? card('', '<p class="m">Enter the first weekly record to start.</p>' + btn('Add a record', 'recAdd', 'p'))
          : {
              now: () => {
                const ev = R.filter(([q]) => q.ev && q.w >= r.w - 2).map(([q]) => `week ${q.w}: ${esc(q.ev)}`),
                  row = (n, a, t, d, u, lowBad) => [
                    n,
                    fx(a, d) + u,
                    fx(t, d) + u,
                    tag(
                      (lowBad ? a < t * 0.98 : a > t * 1.02) ? 'lo' : 'ok',
                      (a > t ? '+' : '') + fx((a / t - 1) * 100, 1) + '%',
                    ),
                  ],
                  gap = c.em < c.tem * 0.97;
                return (
                  stats([
                    stat('Age', r.w + ' weeks'),
                    stat('Egg mass', fx(c.em, 1) + ' g', `target ${fx(c.tem, 1)} g`),
                    stat('Feed per kg eggs', fx(c.fcr) + ' kg', `target ${fx(c.t.fi / c.tem)} kg`),
                    stat('Feed cost per egg', c.pegg ? rs(c.pegg) : '–', ''),
                  ]) +
                  `<div class="two">${card('Latest record against target', tbl(['', 'Actual', 'Target', 'Gap'], [row('Hen-day production', r.hd, c.t.hd, 1, '%', 1), row('Egg weight', r.ew, c.t.ew, 1, ' g', 1), row('Egg mass', c.em, c.tem, 1, ' g', 1), row('Feed eaten', r.fi, c.t.fi, 0, ' g', 1), row('Body weight', r.bw, c.t.bw, 2, ' kg', 1), row('Feed per kg eggs', c.fcr, c.t.fi / c.tem, 2, ' kg', 0)]) + '<p class="m">The target is a general white-layer curve. Adjust it to your breed guide under Records.</p>')}${card(
                    'What could be holding it back',
                    c.sup
                      ? `${ev.length ? note(`Event recorded (${ev.join('; ')}). Rule out health and management before changing the feed.`) : ''}${gap ? `<p>Egg mass is ${fx(c.tem - c.em, 1)} g below target.</p>` : '<p>Egg mass is close to target.</p>'}${tbl(
                          ['Nutrient', 'Feed supports', 'Room'],
                          c.sup.all
                            .slice(0, 5)
                            .map(([k, v]) => [
                              N[k].n,
                              fx(v * (f.cal || 1), 1) + ' g egg mass',
                              tag(
                                v * (f.cal || 1) < c.tem * 0.97 ? 'lo' : 'ok',
                                v * (f.cal || 1) < c.tem * 0.97 ? 'Limits' : 'Enough',
                              ),
                            ]),
                        )}<p class="m">${c.em > c.sup.em * (f.cal || 1) * 1.03 ? `This flock already lays more than the equation allows, so do not rely on the energy line yet. Fit the model under Prediction check first.` : c.sup.em * (f.cal || 1) < c.tem * 0.97 ? `${N[c.sup.k].n} runs out first at this intake.` : 'The feed can support the target. Look at health, water, light and heat.'} This is an estimate; confirm on the farm.</p>`
                      : '<p class="m">Choose the formula this flock eats.</p>',
                  )}</div><div class="two">${card(
                    'Egg mass, g per hen per day',
                    chart(
                      [
                        { n: 'Actual', p: R.map(([q], i) => [q.w, C[i].em]) },
                        { n: 'Target', p: R.map(([q], i) => [q.w, C[i].tem]), nd: 1 },
                      ],
                      { xl: 'Age, weeks', al: 'Egg mass by week' },
                    ),
                  )}${card(
                    'Feed eaten, g per hen per day',
                    chart(
                      [
                        { n: 'Actual', p: R.map(([q]) => [q.w, q.fi]) },
                        { n: 'Target', p: R.map(([q], i) => [q.w, C[i].t.fi]), nd: 1 },
                      ],
                      { xl: 'Age, weeks', al: 'Feed eaten by week' },
                    ),
                  )}</div>`
                );
              },
              rec: () =>
                card(
                  'Weekly records',
                  tbl(
                    [
                      'Age, weeks',
                      'Production %',
                      'Egg weight g',
                      'Feed g/bird',
                      'Body weight kg',
                      'Shed °C',
                      'Deaths %',
                      'Health or management event',
                      '',
                    ],
                    R.map(([q, i]) =>
                      ['w', 'hd', 'ew', 'fi', 'bw', 'temp', 'mort']
                        .map((k) => inp(p + 'recs.' + i + '.' + k, { c: 'nm', al: k }))
                        .concat(
                          inp(p + 'recs.' + i + '.ev', { t: 's', al: 'Event' }),
                          xb('recDel:' + i, 'Delete record'),
                        ),
                    ),
                    { empty: 'No records yet.' },
                  ) +
                    `<div class="act">${btn('Add a record', 'recAdd', 'p')}${btn('Save records as CSV', 'recCsv')}</div><h3>Move the target curve to your breed guide</h3><div class="fr">${fld('Production, + or − %', p + 'adj.hd', { ph: '0' })}${fld('Egg weight, + or − g', p + 'adj.ew', { ph: '0' })}${fld('Feed eaten, + or − g', p + 'adj.fi', { ph: '0' })}${fld('Body weight, + or − kg', p + 'adj.bw', { ph: '0' })}</div>`,
                ),
              loop: () => {
                const ok = R.map(([q], i) => [q, C[i]]).filter(([q, x]) => x.pred && !q.ev),
                  ra = ok.map(([, x]) => x.em / x.raw),
                  n = ra.length,
                  sg = n ? 1 + ((mean(ra) - 1) * n) / (n + 6) : 1,
                  er = ok.map(([, x]) => x.pred - x.em),
                  e2 = ok.map(([, x]) => x.raw * sg - x.em),
                  rm = (a) => (a.length ? Math.sqrt(mean(a.map((v) => v * v))) : NaN);
                return `<div class="two">${card(
                  'Prediction against what happened',
                  chart(
                    [
                      { n: 'Actual', p: R.map(([q], i) => [q.w, C[i].em]) },
                      ...(C[0].pred ? [{ n: 'Predicted', p: R.map(([q], i) => [q.w, C[i].pred]) }] : []),
                    ],
                    { xl: 'Age, weeks', al: 'Predicted and actual egg mass' },
                  ) +
                    tbl(
                      ['Week', 'Actual g', 'Predicted g', 'Error', 'Used to learn'],
                      R.map(([q], i) => [
                        q.w,
                        fx(C[i].em, 1),
                        fx(C[i].pred, 1),
                        C[i].pred ? fx(C[i].pred - C[i].em, 1) : '–',
                        q.ev ? 'No: ' + esc(q.ev) : 'Yes',
                      ]),
                    ),
                )}${card(
                  'Adjust the model to this flock',
                  `<p>The prediction is multiplied by <b>${fx(f.cal || 1, 3)}</b> for this flock. The records suggest <b>${fx(sg, 3)}</b>.</p>${tbl(
                    ['Typical error', 'g egg mass'],
                    [
                      ['Now', fx(rm(er), 2)],
                      ['With the suggested change', fx(rm(e2), 2)],
                    ],
                  )}<p class="m">Weeks with a health or management event are left out, so disease is not mistaken for a feed problem. The change is held back while there are few records.</p>${n >= 4 ? btn('Approve this adjustment', 'calOk:' + sg.toFixed(4), 'p') : `<p class="m">${4 - n} more normal weeks are needed.</p>`}<h3>Next formula</h3><p class="m">Send the latest record to Flock needs, set the targets, then optimise and get approval.</p>${btn('Work out the next needs', 'flNeed:' + U.fl)}`,
                )}</div>`;
              },
              sim: () => {
                const s = U.sm || (U.sm = { fi: r.fi, temp: r.temp ?? 27, me: 100, aa: 100 }),
                  fo = D.forms.find((x) => x.id === f.form);
                if (!fo) return card('', '<p class="m">Choose the formula this flock eats.</p>');
                const x = calc(fo),
                  n = { ...x.n, me: (x.n.me * s.me) / 100 };
                AA.forEach((k) => (n[k] *= s.aa / 100));
                const sp = supports(n, { fi: s.fi, bw: r.bw, temp: s.temp, gain: 0 }, D.coef),
                  b = c.pred,
                  q = Math.min(sp.em, c.tem) * (f.cal || 1),
                  er = C.map((y, i) => (y.pred && !R[i][0].ev ? y.pred - y.em : null)).filter((v) => v != null),
                  se = er.length > 2 ? Math.sqrt(mean(er.map((v) => v * v))) * 1.96 : null;
                return `<div class="two">${card('Change something', `<div class="fr">${fld('Feed eaten, g', 'u.sm.fi')}${fld('Shed temperature, °C', 'u.sm.temp')}${fld('Feed energy, % of now', 'u.sm.me')}${fld('Amino acids, % of now', 'u.sm.aa')}</div>${btn('Back to today', 'smNo')}`)}${card('Expected result', stats([stat('Egg mass', fx(q, 1) + ' g', se ? `give or take ${fx(se, 1)} g` : 'no error range yet'), stat('Change', (q >= b ? '+' : '') + fx(q - b, 1) + ' g', 'against the prediction for today'), stat('Runs out first', N[sp.k].n)]) + `<p class="m">Eggs per 100 hens at ${fx(r.ew, 1)} g: ${fx((q / r.ew) * 100, 1)}. ${se ? 'The range comes from past errors on this flock.' : 'Add at least 3 normal weeks to get a range.'} The model covers feed only, not disease or light.</p>`)}</div>`;
              },
              sign: () => {
                const k = U.sg || Object.keys(SIGN)[0],
                  S = SIGN[k],
                  fo = D.forms.find((x) => x.id === f.form),
                  x = fo && calc(fo),
                  s = fo && std(fo);
                return card(
                  'What the feed may be doing',
                  sfld(
                    'Sign seen',
                    'u.sg',
                    Object.keys(SIGN).map((a) => [a, a]),
                  ) +
                    (fo
                      ? tbl(
                          ['Nutrient', 'In the feed', 'Standard', 'Check'],
                          S[0].map((n) => [
                            N[n].n,
                            nv(n, x.n[n]),
                            s[n]
                              ? (s[n][0] != null ? 'min ' + fx(s[n][0], N[n].d) + ' ' : '') +
                                (s[n][1] != null ? 'max ' + fx(s[n][1], N[n].d) : '')
                              : '–',
                            s[n]
                              ? tag(
                                  status(n, x.n[n], s[n]),
                                  { lo: 'Short', hi: 'Too much', ok: 'Met' }[status(n, x.n[n], s[n])],
                                )
                              : '–',
                          ]),
                        )
                      : '<p class="m">Choose the formula this flock eats.</p>') +
                    note(
                      `<b>Also check:</b> ${S[1]}. A formula that meets the standard makes a feed cause less likely, but check mixing and the real ingredients.`,
                    ),
                );
              },
            }[view]()),
      btn('Add flock', 'flAdd'),
    );
  };
  A.flAdd = () => {
    D.flocks.push({
      id: uid(),
      name: 'Flock ' + (D.flocks.length + 1),
      birds: 10000,
      breed: '',
      form: D.forms[0]?.id || '',
      egg: 5,
      cal: 1,
      adj: {},
      recs: [],
    });
    U.fl = D.flocks.length - 1;
    U.fv = 'rec';
  };
  A.flDel = () =>
    ask('Delete ' + FL().name + '?', 'All its records are deleted.', 'Delete flock', () => {
      D.flocks.splice(U.fl, 1);
      U.fl = 0;
    });
  A.recAdd = () => {
    const f = FL(),
      l = f.recs
        .slice()
        .sort((a, b) => a.w - b.w)
        .pop(),
      w = l ? l.w + 1 : 20,
      t = target(f, w);
    f.recs.push(l ? { ...l, w, ev: '' } : { w, hd: t.hd, ew: t.ew, fi: t.fi, bw: t.bw, temp: 27, mort: 0, ev: '' });
    U.fv = 'rec';
    U.sm = null;
  };
  A.recDel = (i) => {
    FL().recs.splice(i, 1);
  };
  A.smNo = () => (U.sm = null);
  A.recCsv = () => {
    const f = FL();
    dl(
      'FarmX flock records.csv',
      csv([
        ['week', 'production', 'egg weight', 'feed', 'body weight', 'temperature', 'deaths', 'event'],
        ...f.recs.map((r) => [r.w, r.hd, r.ew, r.fi, r.bw, r.temp, r.mort, r.ev]),
      ]),
    );
  };
  A.calOk = (v) => {
    const f = FL();
    if (!D.user) return toast('Set your name in Settings first, so the approval has a name on it');
    f.cal = +v;
    log(`${f.name}: prediction factor set to ${v}`);
    toast('Adjustment approved');
  };
  A.flNeed = (i) => {
    const f = D.flocks[i],
      r = f.recs
        .slice()
        .sort((a, b) => a.w - b.w)
        .pop();
    if (!r) return toast('This flock has no records');
    D.need = { ...D.need, age: r.w, hd: r.hd, ew: r.ew, bw: r.bw, temp: r.temp ?? 27, fi: r.fi };
    U.p = 'need';
  };
