  /* ===== COPILOT: answers built from the data on this computer, no internet ===== */
  const COP = [
    [
      'Why does this feed cost what it does?',
      /cost|price|expens|why/i,
      () => {
        const f = F(),
          r = calc(f);
        if (!r.T) return 'The open formula is empty.';
        const a = r.R.map((q, j) => [L[q.id].n, ((q.kg * r.it[j].p) / r.T / r.cost) * 100]).sort((x, y) => y[1] - x[1]),
          o = f.res,
          d = o
            ? Object.entries(o.dual)
                .filter(([k]) => !o.unmet.some((u) => u.k + ':' + u.s === k))
                .map(([k, y]) => {
                  const [n, s] = k.split(':');
                  return [n, Math.abs(y * (std(f)[n]?.[s === 'lo' ? 0 : 1] || 0) * 10), y];
                })
                .filter((x) => N[x[0]] && Math.abs(x[2]) < 1e3)
                .sort((x, y) => y[1] - x[1])[0]
            : null;
        return `<b>${esc(f.name)}</b> costs ${rs(r.cost)} per kg. ${esc(a[0][0])} makes up ${fx(a[0][1], 0)}% of that and ${esc(a[1]?.[0] || '')} ${fx(a[1]?.[1], 0)}%.${d ? ` The need that pushes the cost up most is ${N[d[0]].n.toLowerCase()}: easing it by 1% saves about ${rs(d[1], 1)} per tonne.` : ' Press Optimise in the studio to see which need pushes the cost up.'}`;
      },
    ],
    [
      'How can I save money?',
      /save|cheap|reduce|lower/i,
      () => {
        const f = F(),
          was = calc(f).cost,
          c = JSON.parse(JSON.stringify(f)),
          o = optimise(c),
          n = calc(c).cost,
          s0 = shorts(f),
          s1 = shorts(c);
        let h =
          !o || o.status !== 'ok'
            ? 'The limits on this formula contradict each other, so it cannot be optimised.'
            : s1.length > s0.length
              ? 'No cheaper mix keeps all needs met.'
              : n < was - 0.01
                ? `Re-optimising <b>${esc(f.name)}</b> would cut the cost from ${rs(was)} to ${rs(n)} per kg with the same ingredients.`
                : `<b>${esc(f.name)}</b> is already at the cheapest mix${s0.length && !s1.length ? ' once its shortfalls are fixed, at ' + rs(n) + ' per kg' : ''}.`;
        if (c.res && !c.res.unmet.some((u) => CORE.includes(u.k) && u.gap > tol(u.k, u.t))) {
          const w = Object.values(L)
            .filter(
              (g) =>
                !c.rows.some((r) => r.id === g.id) &&
                !f.ban.includes(g.id) &&
                !['Premix', 'Concentrate', 'Full feed'].includes(g.g) &&
                g.p < worth(c.res, g.v) * 0.99,
            )
            .map((g) => g.n)
            .slice(0, 3);
          if (w.length)
            h += ` At the listed prices these may lower it further: ${esc(w.join(', '))}. Confirm price, supply, toxins and quality first.`;
        }
        return h;
      },
    ],
    [
      'What is short in my feeds?',
      /short|miss|deficien|lack|wrong/i,
      () =>
        D.forms
          .map((f) => {
            const r = calc(f),
              s = std(f),
              k = shorts(f);
            return `<b>${esc(f.name)}</b>: ${!r.T ? 'empty' : k.length ? k.map((n) => `${N[n].n.toLowerCase()} is ${nv(n, r.n[n])}, needs ${nv(n, s[n][0])}`).join('; ') : 'all needs met'}.`;
          })
          .join('<br>'),
    ],
    [
      'Why is my flock below target?',
      /flock|production|drop|egg|below/i,
      () => {
        const f = FL(),
          r = f && last(f.recs);
        if (!r) return 'Add a flock and its weekly records first.';
        const c = flockCalc(f, r),
          e = f.recs.filter((q) => q.ev && q.w >= r.w - 2);
        return `<b>${esc(f.name)}</b> gives ${fx(c.em, 1)} g egg mass at week ${r.w}, against ${fx(c.tem, 1)} g. ${c.sup ? (c.em > c.sup.em * (f.cal || 1) * 1.03 ? 'It already lays more than the standard equation allows, so fit the model under Flocks, Prediction check, before blaming the feed.' : c.sup.em * (f.cal || 1) < c.tem * 0.97 ? `At ${fx(r.fi, 0)} g intake, ${N[c.sup.k].n.toLowerCase()} in the feed runs out first and supports about ${fx(c.sup.em * (f.cal || 1), 1)} g by the standard equation.` : 'The feed can support the target.') : 'No formula is linked, so the feed cannot be judged.'} ${e.length ? `An event is recorded (${esc(e.map((q) => q.ev).join(', '))}). Rule that out first.` : 'No health event is recorded. Check health, water, light and heat as well.'}`;
      },
    ],
    [
      'Which lot should I worry about?',
      /lot|toxin|afla|safe|risk/i,
      () => {
        const a = alerts().filter((x) => x[2].startsWith('lot:'));
        return a.length
          ? a.map((x) => esc(x[1]) + '.').join('<br>')
          : 'No lot is on hold or over a toxin limit. Lots without a toxin test are not covered.';
      },
    ],
    [
      'What should I buy?',
      /buy|stock|order|purchase/i,
      () => {
        const u = dailyUse(),
          r = Object.keys(u)
            .filter((k) => u[k] > 0 && L[k])
            .map((k) => [L[k].n, (D.stock[k] || 0) / u[k], u[k] * 7 - (D.stock[k] || 0)])
            .filter((x) => x[2] > 0)
            .sort((a, b) => a[1] - b[1]);
        return r.length
          ? 'For the next 7 days, at today’s intake:<br>' +
              r.map((x) => `<b>${esc(x[0])}</b>: ${fk(x[2])} kg (stock lasts ${fx(x[1], 1)} days)`).join('<br>')
          : Object.keys(u).length
            ? 'Stock covers the next 7 days.'
            : 'Link a flock to a formula so daily use can be worked out.';
      },
    ],
  ];
  M.copi = () =>
    page(
      'Copilot',
      'Plain answers from the data in this program. It works offline and follows fixed rules; it does not guess.',
      `<div class="two w">${card('Ask', `<div class="chips">${COP.map((c, i) => btn(c[0], 'cop:' + i, 'sm')).join('')}</div><div class="fr"><label class="l gr2">Or type a question<input class="f" data-b="u.cq" data-t="s" data-enter="copQ" value="${esc(U.cq || '')}" placeholder="Why did egg production drop?"></label><div class="end">${btn('Ask', 'copQ', 'p')}</div></div>${(U.ca || []).map((a) => `<div class="qa"><b>${esc(a[0])}</b><p>${a[1]}</p></div>`).join('')}`)}${card('Reports', `<p class="m">A printable summary of formulas, flocks, lots and items that need attention.</p>${btn('Full report', 'rep', 'p')}<h3>About these answers</h3><p class="m">“This feed” means the formula open in the studio: <b>${esc(F().name)}</b>. Answers support your judgement; they do not replace a nutritionist or vet.</p>`)}</div>`,
    );
  A.cop = (i) => {
    U.ca = [[COP[i][0], COP[i][2]()], ...(U.ca || [])].slice(0, 6);
  };
  A.copQ = () => {
    const q = (U.cq || '').trim();
    if (!q) return;
    const s = [5, 4, 3, 2, 1, 0].find((i) => COP[i][1].test(q) && !(i === 3 && /feed cost|cost per/i.test(q)));
    U.ca = [
      [
        q,
        s == null
          ? 'I can answer about feed cost, savings, shortfalls, flocks, lots and buying. Try one of the buttons above.'
          : COP[s][2](),
      ],
      ...(U.ca || []),
    ].slice(0, 6);
    U.cq = '';
  };
  A.rep = () =>
    printDoc(
      'Feed and flock report',
      `<h2>Needs attention</h2><ul>${
        alerts()
          .map((a) => `<li>${esc(a[1])}</li>`)
          .join('') || '<li>Nothing</li>'
      }</ul><h2>Formulas</h2><table><thead><tr><th>Formula</th><th>Status</th><th>₹/kg</th><th>Energy</th><th>Protein</th><th>Lysine</th><th>Calcium</th><th>Short of</th></tr></thead><tbody>${D.forms
        .map((f) => {
          const r = calc(f);
          return `<tr><td>${esc(f.name)}</td><td>${f.status}</td><td>${fx(r.cost)}</td><td>${fx(r.n.me, 0)}</td><td>${fx(r.n.cp, 1)}</td><td>${fx(r.n.lys)}</td><td>${fx(r.n.ca)}</td><td>${
            shorts(f)
              .map((k) => N[k].s)
              .join(', ') || '–'
          }</td></tr>`;
        })
        .join(
          '',
        )}</tbody></table><h2>Flocks</h2><table><thead><tr><th>Flock</th><th>Week</th><th>Production</th><th>Egg mass</th><th>Target</th><th>Feed cost per egg</th></tr></thead><tbody>${D.flocks
        .filter((f) => f.recs.length)
        .map((f) => {
          const r = last(f.recs),
            c = flockCalc(f, r);
          return `<tr><td>${esc(f.name)}</td><td>${r.w}</td><td>${fx(r.hd, 1)}%</td><td>${fx(c.em, 1)} g</td><td>${fx(c.tem, 1)} g</td><td>${rs(c.pegg)}</td></tr>`;
        })
        .join('')}</tbody></table>`,
    );
