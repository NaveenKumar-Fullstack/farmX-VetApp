  /* ===== RESEARCH ===== */
  const trialG = (t) =>
    String(t.txt || '')
      .split('\n')
      .map((l) => {
        const i = l.indexOf(':');
        if (i < 0) return null;
        return {
          n: l.slice(0, i).trim(),
          v: l
            .slice(i + 1)
            .split(/[\s,;]+/)
            .filter(Boolean)
            .map(Number)
            .filter(isFinite),
        };
      })
      .filter((g) => g && g.v.length);
  M.res = () => {
    const t = D.trials[U.tr ?? 0],
      G = t ? trialG(t) : [],
      a = G.length > 1 ? anova(G) : null,
      num_ = G.length >= 4 && G.every((g) => num(g.n) != null),
      fit = num_
        ? doseFit(
            G.flatMap((g) => g.v.map(() => +g.n)),
            G.flatMap((g) => g.v),
          )
        : null,
      b = fit?.quad && fit?.line ? (fit.quad.r2 >= fit.line.r2 ? fit.quad : fit.line) : null,
      vp = pairs(U.vp),
      va =
        vp.length > 2
          ? accuracy(
              vp.map((p) => p[0]),
              vp.map((p) => p[1]),
            )
          : null;
    return page(
      'Research',
      'Analyse a feeding trial, fit a response curve, and check any prediction against real results.',
      `<div class="two w">${card(
        'Trial',
        t
          ? `<div class="fr">${sfld(
              'Trial',
              'u.tr',
              D.trials.map((x, i) => [i, x.name]),
              { t: 'n' },
            )}${fld('Name', 'trials.' + (U.tr ?? 0) + '.name', { t: 's' })}${fld('Measured', 'trials.' + (U.tr ?? 0) + '.unit', { t: 's' })}${fld('Treatment means', 'trials.' + (U.tr ?? 0) + '.x', { t: 's' })}</div><label class="l">One treatment per line: name or dose, colon, then each pen’s result<textarea class="f" data-b="trials.${U.tr ?? 0}.txt" data-t="s" rows="7">${esc(t.txt)}</textarea></label>${
              a
                ? `<h3>Comparison</h3>${tbl(
                    ['Treatment', 'Pens', 'Average', 'SD'],
                    G.map((g) => [esc(g.n), g.v.length, fx(mean(g.v)), fx(sdv(g.v))]),
                  )}${stats([stat('P value', a.p < 0.001 ? 'below 0.001' : fx(a.p, 3), a.p < 0.05 ? 'the treatments differ' : 'no clear difference'), stat('Least difference', fx(a.lsd), 'needed at 5%'), stat('Variation (CV)', fx(a.cv, 1) + '%')])}`
                : '<p class="m">Enter at least two treatments with two pens each.</p>'
            }<div class="act">${btn('New trial', 'trNew')}${btn('Delete trial', 'trDel')}</div>`
          : btn('New trial', 'trNew', 'p'),
      )}
 <div>${card(
   'Response curve',
   b
     ? `${chart(
         [
           { n: 'Pens', p: G.flatMap((g) => g.v.map((v) => [+g.n, v])), dots: 1 },
           {
             n: b.q === 2 ? 'Curve with plateau' : 'Broken line',
             p: Array.from({ length: 41 }, (_, i) => {
               const lo = Math.min(...G.map((g) => +g.n)),
                 hi = Math.max(...G.map((g) => +g.n)),
                 x = lo + ((hi - lo) * i) / 40;
               return [x, dose(b, x)];
             }),
             nd: 1,
           },
         ],
         { xl: t.x, al: 'Dose response' },
       )}<p>Output stops rising at <b>${fk(b.brk)}</b>, at ${fk(b.top)} ${esc(t.unit)}. R² ${fx(b.r2)}.</p>${tbl(
         ['Model', 'Turning point', 'R²'],
         [
           ['Broken line', fk(fit.line.brk), fx(fit.line.r2, 3)],
           ['Curve with plateau', fk(fit.quad.brk), fx(fit.quad.r2, 3)],
         ],
       )}<div class="act">${btn('Use this curve in Profit', 'cvUse', 'p')}${D.curve ? btn('Stop using a trial curve', 'cvNo') : ''}</div><p class="m">Profit expects the dose in mg digestible lysine per hen per day and the result as egg mass.</p>`
     : '<p class="m">Use numbers as treatment names, at least 4 levels, to fit a curve.</p>',
 )}
 ${card('Check a prediction', `<label class="l">Predicted, measured – one pair per line<textarea class="f" data-b="u.vp" data-t="s" rows="4" placeholder="45.2, 44.8">${esc(U.vp || '')}</textarea></label>${va ? stats([stat('R²', fx(va.r2, 3)), stat('Typical error', fk(va.rmse)), stat('Bias', fk(va.bias), va.bias > 0 ? 'predicts too high' : 'predicts too low'), stat('Slope', fx(va.slope))]) : '<p class="m">Enter at least 3 pairs.</p>'}`)}</div></div>`,
    );
  };
  A.trNew = () => {
    D.trials.push({ id: uid(), name: 'New trial', unit: '', x: '', txt: '' });
    U.tr = D.trials.length - 1;
  };
  A.trDel = () =>
    ask('Delete this trial?', 'The pen results are deleted.', 'Delete trial', () => {
      D.trials.splice(U.tr ?? 0, 1);
      U.tr = 0;
    });
  A.cvUse = () => {
    const t = D.trials[U.tr ?? 0],
      G = trialG(t),
      f = doseFit(
        G.flatMap((g) => g.v.map(() => +g.n)),
        G.flatMap((g) => g.v),
      ),
      b = f.quad.r2 >= f.line.r2 ? f.quad : f.line;
    if (b.sl >= 0) return toast('Output does not rise with the dose, so this curve cannot be used');
    D.curve = { brk: b.brk, top: b.top, sl: b.sl, q: b.q, name: t.name, lo: Math.min(...G.map((g) => +g.n)), ex: t.ex };
    log('Response curve in use: ' + t.name);
    toast('Profit now uses this curve');
  };
  A.cvNo = () => {
    D.curve = null;
    U.mp = null;
  };
