  /* ===== DIGESTIBILITY ===== */
  M.bio = () => {
    const B = D.bio,
      g = L[B.id],
      row = (k) => {
        const b = B[k],
          d = digest(b, 'lys'),
          dl = b.lys * d;
        return { b, d, dl, c: b.price / (dl / 100) };
      },
      a = row('a'),
      b = row('b'),
      win = a.c < b.c ? 'A' : 'B',
      inR = (l, k) => [
        l,
        inp('bio.a.' + k, { c: 'nm', al: l + ' batch A' }),
        inp('bio.b.' + k, { c: 'nm', al: l + ' batch B' }),
      ];
    return page(
      'Digestibility',
      'Two batches with the same protein can feed birds differently. Compare what the birds can actually use.',
      `<div class="two">${card(
        'Compare two batches',
        `<div class="fr">${sfld('Ingredient', 'bio.id', ingOpts())}${['a', 'b']
          .map(
            (k) =>
              `<label class="l">Fill ${k.toUpperCase()} from a lot<select class="f" data-b="u.bl${k}" data-t="s"><option value="">Choose…</option>${D.lots
                .filter((l) => l.ing === B.id)
                .map((l) => `<option value="${l.id}">${esc(l.no)}</option>`)
                .join('')}</select></label>`,
          )
          .join(
            '',
          )}</div>${tbl(['', 'Batch A', 'Batch B'], [inR('Crude protein, %', 'cp'), inR('Total lysine, %', 'lys'), inR('Price, ₹/kg', 'price'), inR('Protein solubility in KOH, %', 'ps'), inR('Trypsin inhibitor, mg/g', 'tia'), inR('Reactive lysine, % of total', 'rl'), inR('Peroxide value, meq/kg', 'ox'), ['Lysine digestibility', fx(a.d * 100, 1) + '%', fx(b.d * 100, 1) + '%'], ['Digestible lysine', fx(a.dl) + '%', fx(b.dl) + '%'], ['<b>Cost per kg digestible lysine</b>', `<b>${rs(a.c, 0)}</b>`, `<b>${rs(b.c, 0)}</b>`]])}${note(`Batch ${win} is the better buy: ${fx((Math.abs(a.c - b.c) / Math.max(a.c, b.c)) * 100, 1)}% less per kg of usable lysine.${(win === 'A') !== a.b.price < b.b.price ? ' It is the better buy even though it costs more per kg.' : ''}`)}`,
      )}
 <div>${card(
   'All amino acids, batch ' + (U.bw || 'A'),
   tabs('bw', [
     ['A', 'Batch A'],
     ['B', 'Batch B'],
   ]) +
     tbl(
       ['Amino acid', 'Total', 'Digestibility', 'Digestible'],
       AA.map((k) => {
         const q = (U.bw || 'A') === 'A' ? a.b : b.b,
           t = k === 'lys' ? q.lys : (g.v[k] / digc(g, k)) * (g.v.cp ? q.cp / g.v.cp : 1),
           d = digest(q, k);
         return [N[k].n, fx(t), fx(d * 100, 1) + '%', fx(t * d)];
       }),
     ) +
     `<p class="m">Lysine is your lab value. The others are estimated from protein.</p><div class="fr"><label class="l">Use this digestibility for lot<select class="f" data-b="u.bs" data-t="s"><option value="">Choose…</option>${D.lots
       .filter((l) => l.ing === B.id)
       .map((l) => `<option value="${l.id}">${esc(l.no)}</option>`)
       .join('')}</select></label><div class="end">${btn('Save to lot', 'bioUse')}</div></div>`,
 )}
 ${card('How the estimate works', `<p class="m">Digestibility starts at the reference value and drops when a marker is outside its safe range. The size of each drop is a starting assumption, not a proven figure. Replace it with your own bird trials.</p><div class="fr">${fld('Drop per 1% solubility below the limit', 'dc.ps')}${fld('Solubility limit, %', 'dc.psLo')}${fld('Drop per mg/g trypsin inhibitor', 'dc.tia')}${fld('Trypsin inhibitor limit', 'dc.tiaHi')}${fld('Drop per 1% reactive lysine lost', 'dc.rl')}${fld('Reactive lysine limit, %', 'dc.rlLo')}</div>`)}</div></div>`,
    );
  };
  function bioFill(k, id) {
    const l = D.lots.find((q) => q.id === id);
    if (!l) return;
    const g = L[l.ing],
      v = lotV(l),
      r = l.res;
    D.bio[k] = {
      cp: +v.cp.toFixed(2),
      lys: +(r.tlys?.v ?? (g.v.lys / digc(g, 'lys')) * (g.v.cp ? v.cp / g.v.cp : 1)).toFixed(3),
      price: (l.price || 0) + (l.freight || 0),
      ps: r.ps?.v ?? null,
      tia: r.tia?.v ?? null,
      rl: r.rl?.v ?? null,
      ox: r.pv?.v ?? null,
    };
  }
  A.bioUse = () => {
    const l = D.lots.find((q) => q.id === U.bs);
    if (!l) return toast('Choose a lot');
    const b = D.bio[(U.bw || 'A').toLowerCase()];
    l.dig = Object.fromEntries(AA.map((k) => [k, digest(b, k)]));
    log(`Batch digestibility saved to ${L[l.ing].n} ${l.no}`);
    toast('Saved. Formulas that use this lot now use it.');
  };
