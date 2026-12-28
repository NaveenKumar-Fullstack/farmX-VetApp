  /* ===== SAFETY ===== */
  M.safe = () =>
    page(
      'Safety',
      'Toxins, contaminants and ingredients to be careful with.',
      `<div class="two">${card(
        'Feeds against toxin limits',
        tbl(
          ['Formula', ...TOX.map((k) => PR[k].n + ', ppb')],
          D.forms.map((f) => {
            const r = calc(f);
            return [
              esc(f.name),
              ...TOX.map((k) =>
                r.T
                  ? `${tag(r.n[k] === 0 && r.un[k] > 99 ? 'na' : D.lim[k] != null && r.n[k] > D.lim[k] ? 'lo' : 'ok', r.un[k] > 99 ? 'not tested' : fk(r.n[k]))}${r.un[k] > 1 && r.un[k] <= 99 ? `<small>${fx(r.un[k], 0)}% untested</small>` : ''}`
                  : '–',
              ),
            ];
          }),
        ) +
          '<p class="m">Worked out from tested lots chosen in each formula. “Untested” is the share of the feed with no result, so the true level can be higher.</p>',
      )}
 ${card(
   'Limits',
   `<div class="fr">${TOX.map((k) => fld(PR[k].n + ', ppb in feed', 'lim.' + k, { ph: 'no limit' })).join('')}${Object.keys(
     D.hm,
   )
     .map((k) => fld(PR[k].n + ', mg/kg in feed', 'hm.' + k))
     .join(
       '',
     )}</div><p class="m">Toxin limits start at EU values for poultry feed. Set the limits your buyers or local rules require.</p>`,
 )}</div>
 ${card(
   'Lots over a feed limit',
   (() => {
     const o = [];
     D.lots.forEach((l, i) =>
       [...TOX, ...Object.keys(D.hm)].forEach((k) => {
         const m = TOX.includes(k) ? D.lim[k] : D.hm[k];
         if (l.res[k] && m != null && l.res[k].v > m)
           o.push([
             `<button class="lk" data-a="lot:${i}">${esc(L[l.ing]?.n)} ${esc(l.no)}</button>`,
             PR[k].n,
             fk(l.res[k].v) + ' ' + PR[k].u,
             fk(m),
             TOX.includes(k) ? fx((m / l.res[k].v) * 100, 0) + '% of feed, if nothing else carries it' : '–',
             tag(STT[l.status], l.status),
           ]);
       }),
     );
     return tbl(['Lot', 'Found', 'Result', 'Feed limit', 'Most you could use', 'Decision'], o, {
       empty: 'No tested lot is over a limit.',
     });
   })() +
     '<p class="m">Diluting a contaminated lot is banned in some markets, including the EU. Check before you do it.</p>',
 )}
 ${card(
   'Ingredients to use with care',
   tbl(
     ['Ingredient', 'Watch for', 'Most in layers', 'Most in finishers'],
     Object.keys(WHY)
       .filter((k) => L[k] && REC[k] && !['lime', 'shell', 'salt', 'soda'].includes(k))
       .map((k) => [esc(L[k].n), WHY[k], REC[k][3] + '%', REC[k][1] + '%']),
   ),
 )}`,
    );
