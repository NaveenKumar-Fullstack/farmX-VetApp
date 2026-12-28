  /* ===== MILL ===== */
  M.mill = () => {
    const w = U.w,
      u = dailyUse(),
      cv = pairsN(U.mx),
      c = cv.length > 2 ? (sdv(cv) / mean(cv)) * 100 : null;
    return page(
      'Mill',
      'Weigh batches, see how close they came to the formula, and keep the stock right.',
      tabs('mt', [
        ['bat', 'Batches'],
        ['stk', 'Stock'],
        ['mix', 'Mixer test'],
      ]) +
        '<div class="tb"></div>' +
        {
          bat: () =>
            (w
              ? card(
                  `Batch of ${esc(w.name)}`,
                  tbl(
                    ['Ingredient', 'To weigh, kg', 'Weighed, kg', 'Difference'],
                    w.rows.map((r, j) => {
                      const d = r.a != null ? ((r.a - r.t) / r.t) * 100 : null;
                      return [
                        `<div class="tp">${pic(r.id)}<span>${esc(L[r.id].n)}</span></div>`,
                        fx(r.t, 3),
                        inp('u.w.rows.' + j + '.a', { c: 'nm', al: 'Weighed ' + L[r.id].n }),
                        d == null
                          ? '–'
                          : tag(Math.abs(d) <= (w.tol || 1) ? 'ok' : 'lo', (d > 0 ? '+' : '') + fx(d, 1) + '%'),
                      ];
                    }),
                  ) +
                    (() => {
                      const f = D.forms.find((x) => x.id === w.f);
                      if (!f || !w.rows.every((r) => r.a != null)) return '';
                      const a = calc(
                          f,
                          w.rows.map((r) => ({ ...f.rows.find((q) => q.id === r.id), kg: r.a })),
                        ),
                        b = calc(f);
                      return `<h3>Effect on the feed</h3>${tbl(
                        ['Nutrient', 'Formula', 'This batch'],
                        ['me', 'cp', 'lys', 'met', 'ca', 'avp', 'na'].map((k) => [
                          N[k].n,
                          nv(k, b.n[k]),
                          nv(k, a.n[k]),
                        ]),
                      )}`;
                    })() +
                    `<div class="act">${btn('Fill with target weights', 'wFill')}${btn('Finish batch', 'wDone', 'p')}${btn('Cancel batch', 'wNo')}</div>`,
                )
              : card(
                  'Start a batch',
                  `<div class="fr">${sfld(
                    'Formula',
                    'u.wf',
                    D.forms.map((f, i) => [
                      i,
                      f.name + (f.status === 'Approved' ? '' : ' (' + f.status.toLowerCase() + ')'),
                    ]),
                    { t: 'n' },
                  )}${fld('Batch size, kg', 'u.wk', { v: U.wk ?? 500 })}${fld('Allowed difference, %', 'u.wt', { v: U.wt ?? 1 })}<div class="end">${btn('Start batch', 'wGo', 'p')}</div></div>`,
                )) +
            card(
              'Finished batches',
              tbl(
                ['Batch', 'Date', 'Formula', 'Kg', 'Largest difference', 'By'],
                D.runs.map((r) => [
                  esc(r.no),
                  dt(r.at),
                  esc(r.name),
                  fx(r.kg, 1),
                  tag(r.mx <= r.tol ? 'ok' : 'lo', fx(r.mx, 1) + '%'),
                  esc(r.by || '–'),
                ]),
                { empty: 'No batches yet.' },
              ),
            ),
          stk: () =>
            card(
              'Stock',
              tbl(
                ['Ingredient', 'In stock, kg', 'Used per day, kg', 'Lasts', 'Value ₹'],
                [...new Set([...Object.keys(D.stock), ...Object.keys(u)])]
                  .filter((id) => L[id])
                  .map((id) => [
                    `<div class="tp">${pic(id)}<span>${esc(L[id].n)}</span></div>`,
                    inp('stock.' + id, { c: 'nm', al: 'Stock of ' + L[id].n, ph: 'not counted' }),
                    u[id] ? fk(u[id]) : '–',
                    u[id] && D.stock[id] != null
                      ? tag(D.stock[id] / u[id] < 3 ? 'hi' : 'ok', fx(D.stock[id] / u[id], 1) + ' days')
                      : '–',
                    D.stock[id] != null ? fx(D.stock[id] * L[id].p, 0) : '–',
                  ]),
                { empty: 'No stock yet. Accept a lot and add it to stock.' },
              ) +
                `<div class="fr"><label class="l">Add an ingredient to count<select class="f" data-b="u.sa" data-t="s"><option value="">Choose…</option>${ingOpts()
                  .filter(([id]) => D.stock[id] == null)
                  .map(([a, t]) => `<option value="${a}">${esc(t)}</option>`)
                  .join(
                    '',
                  )}</select></label></div><p class="m">Daily use comes from the flocks and the formula each one eats.</p>`,
            ),
          mix: () =>
            card(
              'Mixer test',
              `<p class="m">Take 10 samples from one batch, test the same marker in each (salt works well), and type the results.</p><textarea class="f" data-b="u.mx" data-t="s" rows="3" placeholder="0.31 0.29 0.30 0.32 …">${esc(U.mx || '')}</textarea>${c != null ? stats([stat('Variation (CV)', fx(c, 1) + '%', c <= 10 ? 'well mixed' : c <= 15 ? 'mix longer' : c <= 20 ? 'mix much longer, check the mixer' : 'poor mix, check worn parts and fill level'), stat('Average', fk(mean(cv)), cv.length + ' samples')]) + btn('Save result', 'mxSave') : ''}<h3>Past tests</h3>${tbl(
                ['Date', 'CV', 'Samples'],
                D.mixt.map((m) => [dt(m.at), tag(m.cv <= 10 ? 'ok' : 'hi', fx(m.cv, 1) + '%'), m.n]),
                { empty: 'No tests saved.' },
              )}`,
            ),
        }[U.mt || 'bat'](),
    );
  };
  const pairsN = (t) =>
    String(t || '')
      .split(/[\s,;]+/)
      .filter(Boolean)
      .map(Number)
      .filter(isFinite);
  A.wGo = () => {
    const f = D.forms[U.wf ?? 0],
      r = calc(f),
      k = U.wk ?? 500;
    if (!r.T || !(k > 0)) return toast('Choose a formula with ingredients and a batch size');
    const go = () => {
      U.w = {
        f: f.id,
        name: f.name,
        kg: k,
        tol: U.wt ?? 1,
        rows: r.R.map((q) => ({ id: q.id, t: (q.kg / r.T) * k, a: null })),
      };
    };
    f.status === 'Approved'
      ? go()
      : ask(
          'This formula is not approved',
          'It is a ' + f.status.toLowerCase() + ' formula. Start the batch anyway?',
          'Start batch',
          go,
        );
  };
  A.wFill = () => U.w.rows.forEach((r) => (r.a = r.a ?? +r.t.toFixed(3)));
  A.wNo = () => (U.w = null);
  A.wDone = () => {
    const w = U.w;
    if (w.rows.some((r) => r.a == null)) return toast('Enter every weight first');
    w.rows.forEach((r) => {
      if (D.stock[r.id] != null) D.stock[r.id] = +Math.max(0, D.stock[r.id] - r.a).toFixed(3);
    });
    D.runs.unshift({
      no: 'B-' + (D.runs.length + 1),
      at: today(),
      name: w.name,
      kg: sum(w.rows.map((r) => r.a)),
      mx: Math.max(...w.rows.map((r) => (Math.abs(r.a - r.t) / r.t) * 100)),
      tol: w.tol,
      by: D.user,
      rows: w.rows,
    });
    log('Finished a batch of ' + w.name);
    U.w = null;
    toast('Batch saved and stock updated');
  };
  A.mxSave = () => {
    const c = pairsN(U.mx);
    D.mixt.unshift({ at: today(), cv: (sdv(c) / mean(c)) * 100, n: c.length });
    U.mx = '';
  };

