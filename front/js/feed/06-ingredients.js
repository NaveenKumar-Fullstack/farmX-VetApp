  /* ===== INGREDIENTS ===== */
  const GO = [
      'Cereal',
      'Cereal by-product',
      'Plant protein',
      'Animal protein',
      'Full feed',
      'Concentrate',
      'Mineral',
      'Amino acid',
      'Oil & fat',
      'Premix',
    ],
    ORD = (i) => {
      const k = [...ROWS, ...EXTRA].findIndex((r) => r[0] === i);
      return i === 'stone' ? 25.5 : k < 0 ? 999 : k;
    };
  A.ingCsv = () =>
    dl(
      'FarmX ingredients.csv',
      csv([
        ['id', 'name', 'group', 'price', ...COLS],
        ...Object.values(L).map((g) => [g.id, g.n, g.g, g.p, ...COLS.map((k) => +(g.v[k] || 0).toFixed(4))]),
      ]),
    );
  A.ingNew = () => {
    const id = 'my' + uid();
    D.ing[id] = { n: 'New ingredient', g: 'Plant protein', p: 0, v: { dm: 90 } };
    lib();
    U.ig = id;
    DLG = 'ingd';
  };
  A.ingd = (id) => {
    U.pkb = 0;
    U.ig = id;
    DLG = 'ingd';
  };
  A.pkIng = () => {
    U.pkb = 1;
    U.ig = U.pk;
    DLG = 'ingd';
  };
  A.ingReset = () => {
    delete D.ing[U.ig]?.v;
    log('Reset ' + L[U.ig].n + ' to the table values');
    if (rowOf(F(), U.ig)) reOpt(F());
  };
  A.ingDel = () => {
    const id = U.ig,
      use = D.forms.filter((f) => f.rows.some((r) => r.id === id)).length + D.lots.filter((l) => l.ing === id).length;
    if (use) return toast('This ingredient is used in a formula or lot. Remove it there first.');
    delete D.ing[id];
    delete D.price[id];
    D.fx = D.fx.filter((x) => x !== id);
    delete D.fxk[id];
    DLG = null;
  };
  A.priceIn = () =>
    pickFor('priceIn', '.csv,.txt', (t) => {
      let n = 0,
        miss = [];
      rCSV(t).forEach((r) => {
        const p = num(String(last(r.filter((x) => x !== '')) || '').replace(/[₹, ]/g, '')),
          nm = (r[0] || '').toLowerCase();
        if (p == null || !nm) return;
        const g =
          L[r[0]] ||
          Object.values(L).find((g) => g.n.toLowerCase() === nm) ||
          Object.values(L).find((g) => (' ' + (ALT[g.id] || '') + ' ').includes(' ' + nm + ' '));
        if (g) {
          setPrice(g.id, p);
          n++;
        } else miss.push(r[0]);
      });
      toast(
        n
          ? `${n} prices loaded${miss.length ? '. Not found: ' + miss.slice(0, 3).join(', ') : ''}`
          : 'No prices found. Use two columns: ingredient name, price.',
      );
      render();
    });
  function setPrice(id, p) {
    if (p != null && p >= 0) {
      D.price[id] = p;
      const h = (D.ph[id] = D.ph[id] || []),
        t = today();
      if (last(h)?.[0] === t) last(h)[1] = p;
      else h.push([t, p]);
    } else delete D.price[id];
  }
  const DL = {};
  DL.txt = () => [
    esc(U.txt[0]),
    `<p class="m">The file could not be saved here. Copy the text into a file with this name.</p><textarea class="f" rows="12" readonly>${esc(U.txt[1])}</textarea><div class="act">${btn('Copy', 'cpy', 'p')}</div>`,
  ];
  DL.ingd = () => {
    const g = L[U.ig];
    if (!g) return null;
    const own = g.id.startsWith('my'),
      lots = D.lots.filter((l) => l.ing === g.id);
    if (!D.ing[g.id]) D.ing[g.id] = {};
    const pf = 'ing.' + g.id + '.';
    return [
      esc(g.n),
      `<div class="ihero mesh">${pic(g.id)}<div><h3>${esc(g.n)}</h3>${topN(g)
        .slice(0, 4)
        .map((k) => `<span><b>${fx(g.v[k], k === 'me' ? 0 : 2)}</b>${N[k].s}${k === 'me' ? ', kcal' : ', %'}</span>`)
        .join(
          '',
        )}<span><b>${rs(g.p)}</b>per kg</span></div></div>${POSTER[g.id] ? `<details class="dt"><summary>FarmX nutrient poster<small>reference averages, not the numbers used in your formulas</small></summary><img class="pst" src="${POSTER[g.id]}" alt="FarmX nutrient poster for ${esc(g.n)}"></details>` : ''}<div class="fr">${fld('Name', pf + 'n', { t: 's', v: g.n })}${sfld2('Group', pf + 'g', g.g)}${fld('Price ₹/kg', 'price.' + g.id, { v: g.p })}${fld('Most to use, % of feed', pf + 'max', { v: D.ing[g.id].max ?? '', ph: 'automatic' })}</div>
 <p class="m">Source: ${esc(g.src)}.${g.v.meb != null && Math.abs(g.v.meb - g.v.me) > 1 ? ` Broiler feeds use ${fx(g.v.meb, 0)} kcal, layer and breeder feeds ${fx(g.v.me, 0)}.` : ''}${PN[g.id] ? ' Photo: ' + PN[g.id] + '.' : ''} Change a number to use your own in every formula.${rowOf(F(), g.id)?.lot ? ' This feed uses a tested lot, so that lot’s results come first.' : ''} The average and spread come from your tested lots.</p>
 ${ATL.map(([gr, ps]) => {
   const known = ps.some(([k]) => g.v[k] || g.x?.[k] != null || lots.some((l) => l.res[k]));
   return `<details class="dt" ${['Proximate', 'Energy', 'Digestible amino acids', 'Major minerals'].includes(gr) ? 'open' : ''}><summary>${gr}${known ? '' : '<small>no values yet</small>'}</summary><table><thead><tr><th>Nutrient</th><th>Value</th><th>Unit</th><th>Status</th><th>Your lots</th><th>Average</th><th>Spread (SD)</th><th>95% range of average</th></tr></thead><tbody>${ps
     .map(([k, n, u]) => {
       const inC = COLS.includes(k),
         mo = k === 'moist',
         cur = mo ? 100 - g.v.dm : inC ? g.v[k] : g.x?.[k],
         r = lots.map((l) => l.res[k]?.v).filter((v) => v != null),
         ed = inC ? D.ing[g.id].v?.[k] != null : mo ? D.ing[g.id].v?.dm != null : D.ing[g.id].x?.[k] != null,
         m = r.length ? mean(r) : null,
         s = r.length > 1 ? sdv(r) : null;
       return `<tr><td>${n}</td><td>${mo ? fx(cur, 1) : inp(pf + (inC ? 'v.' : 'x.') + k, { v: cur == null || (!inC && cur === undefined) ? '' : +(+cur).toFixed(4), c: 'nm', ph: '–', al: n })}</td><td>${u}</td><td>${ed ? 'Your value' : inC || mo ? (g.v[k] || mo ? 'Table' : 'Not available or zero') : g.x?.[k] != null ? 'Table' : 'Not available'}</td><td>${r.length || '–'}</td><td>${m != null ? fk(m) : '–'}</td><td>${s != null ? fk(s) : '–'}</td><td>${s != null ? fk(m - (tInv(0.05, r.length - 1) * s) / Math.sqrt(r.length)) + ' to ' + fk(m + (tInv(0.05, r.length - 1) * s) / Math.sqrt(r.length)) : '–'}</td></tr>`;
     })
     .join('')}</tbody></table></details>`;
 }).join('')}
 <div class="act">${D.fx.includes(g.id) ? btn('Take off my list', 'ingDel') : ''}${own ? btn('Delete ingredient', 'ingDel') : btn('Go back to table values', 'ingReset')}${btn('Add a tested lot', 'lotNew:' + g.id)}</div>`,
      1,
    ];
  };
  const sfld2 = (l, p, v) =>
    `<label class="l">${l}<select class="f" data-b="${p}" data-t="s">${['Cereal', 'Cereal by-product', 'Plant protein', 'Animal protein', 'Oil & fat', 'Mineral', 'Amino acid', 'Premix', 'Concentrate', 'Full feed'].map((o) => `<option${o === v ? ' selected' : ''}>${o}</option>`).join('')}</select></label>`;
