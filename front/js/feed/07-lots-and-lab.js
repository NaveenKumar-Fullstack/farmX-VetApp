  /* ===== LOTS AND LAB ===== */
  const lotsCard = () => {
    const R = D.lots
      .map((l, i) => [l, i])
      .filter(([l]) => (!U.li || l.ing === U.li) && (!U.ls || l.status === U.ls))
      .sort((a, b) => String(b[0].date).localeCompare(String(a[0].date)));
    return (
      '<div id="lots">' +
      card(
        'Lots and lab',
        `<div class="fr">${sfld('Ingredient', 'u.li', [['', 'All ingredients'], ...ingOpts()])}${sfld(
          'Decision',
          'u.ls',
          [
            ['', 'All'],
            ['Accepted', 'Accepted'],
            ['On hold', 'On hold'],
            ['Rejected', 'Rejected'],
          ],
        )}</div>${tbl(
          [
            'Lot',
            'Supplier',
            'District',
            'Date',
            'Kg',
            'Price ₹',
            'Moisture',
            'Protein',
            'Aflatoxin B1',
            'Results',
            'Decision',
            '',
          ],
          R.map(([l, i]) => [
            `<div class="tp">${pic(l.ing)}<span><button class="lk" data-a="lot:${i}">${esc(L[l.ing]?.n || l.ing)}</button><small>${esc(l.no || 'no number')}</small></span></div>`,
            esc(D.sup.find((s) => s.id === l.sup)?.n || '–'),
            esc(l.district || '–'),
            dt(l.date),
            fx(l.qty, 0),
            fx(l.price),
            l.res.moist ? fx(l.res.moist.v, 1) + '%' : '–',
            l.res.cp ? fx(l.res.cp.v, 1) + '%' : '–',
            l.res.afb1
              ? tag(D.lim.afb1 != null && l.res.afb1.v > D.lim.afb1 ? 'lo' : 'ok', fk(l.res.afb1.v) + ' ppb')
              : '–',
            Object.keys(l.res).length,
            tag(STT[l.status], l.status),
            btn('Open', 'lot:' + i, 'sm'),
          ]),
          { empty: 'No lots yet. Add the next delivery with “Add lot”.' },
        )}`,
        btn('Save lots as CSV', 'lotCsv', 'sm') + btn('Load lots', 'lotIn', 'sm') + btn('Add lot', 'lotNew', 'p sm'),
      ) +
      card('Which test is worth paying for?', testAdvice()) +
      '</div>'
    );
  };
  function testAdvice() {
    const f = D.forms[U.f];
    if (!f?.res)
      return `<p class="m">Optimise a formula first. The program then compares what each test costs with how much safety margin it saves on that feed.</p>${btn('Open formulation', 'go:form', 'sm')}`;
    const P = [
        ['cp', ['cp', 'lys', 'met', 'thr', 'val', 'trp', 'ile', 'mc', 'arg']],
        ['me', ['me']],
        ['ca', ['ca']],
        ['lys', ['lys']],
        ['met', ['met', 'mc']],
      ],
      R = [];
    D.lots.forEach((l, i) => {
      if (l.status === 'Rejected') return;
      const row = f.rows.find((r) => r.id === l.ing);
      if (!row || !row.kg || !l.qty) return;
      const g = L[l.ing],
        w = row.kg / sum(f.rows.map((r) => r.kg)),
        feed = l.qty / w,
        it = f.rows.map((r) => [r, L[r.id]]);
      P.forEach(([t, ks]) => {
        if (l.res[t] && !l.res[t].kind.startsWith('Est')) return;
        let sv = 0;
        ks.forEach((k) => {
          const y = Math.max(0, f.res.dual[k + ':lo'] || 0);
          if (!y || y > 20) return;
          const S = (x) =>
              Math.sqrt(
                sum(it.map(([r, q]) => (((r === row ? x : sdOf(q, k)) * r.kg) / sum(f.rows.map((z) => z.kg))) ** 2)),
              ),
            b = sdOf(g, k, l),
            a = t === k ? b * 0.35 : b * 0.6;
          sv += y * 1.645 * (S(b) - S(a)) * feed;
        });
        if (sv > 0) R.push([i, l, t, sv, PCOST[t] || 500]);
      });
    });
    R.sort((a, b) => b[3] - b[4] - (a[3] - a[4]));
    const risk = [];
    D.lots.forEach((l, i) => {
      const g = L[l.ing];
      if (!g || l.status === 'Rejected') return;
      const r = (k, w) => {
        if (!l.res[k]) risk.push([i, l, k, w]);
      };
      if ((l.res.moist?.v || 0) > 13.5 || ['gnc'].includes(l.ing))
        r('afb1', l.ing === 'gnc' ? 'high-risk ingredient' : 'wet lot, mould risk');
      if (l.ing === 'maize' && (l.res.moist?.v || 0) > 14) r('fum', 'wet maize');
      if (l.res.ps && l.res.ps.v < D.dc.psLo) r('rl', 'low protein solubility, heat damage likely');
      if (l.res.ps && l.res.ps.v > 88) r('tia', 'high solubility, may be under-cooked');
      if (l.ing === 'dorb' && l.res.cf && l.res.cf.v > 14 && !l.res.sand) r('sand', 'high fibre, husk or sand likely');
      if (l.res.cp && l.res.cp.v > L[l.ing].v.cp * 1.12) r('urea', 'protein too high for this ingredient');
    });
    return `<p class="m">For ${esc(f.name)} with the 95% safety margin. “Worth” is the feed cost the smaller margin saves over the whole lot. Test prices are starting figures you can change in Settings.</p>${tbl(
      ['Lot', 'Test', 'Worth', 'Test price', 'Gain'],
      R.slice(0, 8).map(([i, l, t, s, c]) => [
        `<button class="lk" data-a="lot:${i}">${esc(L[l.ing].n)} ${esc(l.no)}</button>`,
        PR[t].n,
        rs(s, 0),
        rs(D.pcost?.[t] ?? c, 0),
        tag(s > (D.pcost?.[t] ?? c) ? 'ok' : 'na', s > c ? rs(s - c, 0) : 'not worth it'),
      ]),
      { empty: 'No untested lot in this formula would save money by testing.' },
    )}${risk.length ? `<h3>Needed for safety or quality</h3><ul class="log">${risk.map(([i, l, k, w]) => `<li><span><b>${esc(L[l.ing].n)} ${esc(l.no)}</b>: ${PR[k].n} – ${w}</span>${btn('Open lot', 'lot:' + i, 'sm')}</li>`).join('')}</ul>` : ''}`;
  }
  A.lotNew = (id) => {
    D.lots.push({
      id: uid(),
      ing: id || 'maize',
      no: '',
      sup: '',
      state: 'Andhra Pradesh',
      district: '',
      crop: today().slice(0, 4),
      season: '',
      proc: '',
      date: today(),
      qty: null,
      price: L[id || 'maize'].p,
      freight: 0,
      status: 'On hold',
      res: {},
    });
    U.lot = D.lots.length - 1;
    DLG = 'lot';
  };
  A.lot = (i) => {
    U.lot = +i;
    DLG = 'lot';
  };
  A.lotDel = () => {
    const l = D.lots[U.lot];
    if (D.forms.some((f) => f.rows.some((r) => r.lot === l.id)))
      return toast('A formula uses this lot. Choose table values there first.');
    ask('Delete this lot?', 'Its test results are deleted too.', 'Delete lot', () => {
      D.lots.splice(U.lot, 1);
      DLG = null;
    });
  };
  A.lotSt = (s) => {
    const l = D.lots[U.lot];
    l.status = s;
    log(`${L[l.ing].n} lot ${l.no}: ${s.toLowerCase()}`);
  };
  A.resAdd = () => {
    const l = D.lots[U.lot],
      k = U.rk || 'cp';
    if (!l.res[k])
      l.res[k] = { v: null, m: TOX.includes(k) ? 'ELISA' : 'Wet chemistry', n: 1, date: today(), kind: 'Measured' };
  };
  A.resDel = (k) => {
    delete D.lots[U.lot].res[k];
  };
  A.lotCsv = () => {
    const ks = [...new Set(D.lots.flatMap((l) => Object.keys(l.res)))];
    dl(
      'FarmX lots.csv',
      csv([
        [
          'ingredient',
          'lot',
          'supplier',
          'state',
          'district',
          'crop year',
          'season',
          'process',
          'date',
          'kg',
          'price',
          'freight',
          'decision',
          ...ks,
        ],
        ...D.lots.map((l) => [
          l.ing,
          l.no,
          D.sup.find((s) => s.id === l.sup)?.n,
          l.state,
          l.district,
          l.crop,
          l.season,
          l.proc,
          l.date,
          l.qty,
          l.price,
          l.freight,
          l.status,
          ...ks.map((k) => l.res[k]?.v),
        ]),
      ]),
    );
  };
  A.lotIn = () =>
    pickFor('lotIn', '.csv,.txt', (t) => {
      const R = rCSV(t),
        h = (R[0] || []).map((x) => x.toLowerCase());
      if (!h.includes('ingredient'))
        return toast(
          'The first row needs column names, with one called “ingredient”. Save lots as CSV to see the layout.',
        );
      let n = 0;
      R.slice(1).forEach((r) => {
        const c = (k) => r[h.indexOf(k)] || '',
          nm = c('ingredient').toLowerCase(),
          g =
            L[nm] ||
            Object.values(L).find(
              (g) => g.n.toLowerCase() === nm || (' ' + (ALT[g.id] || '') + ' ').includes(' ' + nm + ' '),
            );
        if (!g) return;
        let s = c('supplier'),
          so = D.sup.find((x) => x.n === s);
        if (s && !so) {
          so = { id: uid(), n: s, place: '', terms: '' };
          D.sup.push(so);
        }
        const res = {};
        h.forEach((k, i) => {
          const v = num(r[i]);
          if (PR[k] && v != null) res[k] = { v, m: 'Supplier sheet', n: 1, date: c('date'), kind: 'Measured' };
        });
        D.lots.push({
          id: uid(),
          ing: g.id,
          no: c('lot'),
          sup: so?.id || '',
          state: c('state'),
          district: c('district'),
          crop: c('crop year'),
          season: c('season'),
          proc: c('process'),
          date: /^\d{4}-\d\d-\d\d$/.test(c('date')) ? c('date') : today(),
          qty: num(c('kg')),
          price: num(c('price')),
          freight: num(c('freight')) || 0,
          status: STT[c('decision')] ? c('decision') : 'On hold',
          res,
        });
        n++;
      });
      toast(n + ' lots loaded');
      render();
    });
  const num1 = (s) => {
    const m = String(s || '')
      .replace(/,(?=\d{3}\b)/g, '')
      .match(/-?\d+(?:\.\d+)?/);
    return m ? +m[0] : null;
  };
  const RX = [
    ['moist', /moisture/i],
    ['me', /metaboli[sz]able\s*energy|\bame?n?\b|\bme\b/i],
    ['cp', /crude\s*protein|^protein\b/i],
    ['ee', /ether\s*extract|crude\s*fat|\bfat\b/i],
    ['cf', /crude\s*fib/i],
    ['ndf', /\bndf\b/i],
    ['adf', /\badf\b/i],
    ['sand', /sand|silica|acid\s*insoluble/i],
    ['ash', /\bash\b/i],
    ['starch', /starch/i],
    ['sugar', /sugar/i],
    ['avp', /avail\w*\.?\s*p|non.?phytate/i],
    ['tp', /phosphorus|\btotal\s*p\b/i],
    ['ca', /calcium|\bca\b/i],
    ['na', /sodium|\bna\b/i],
    ['k', /potassium/i],
    ['cl', /chloride/i],
    ['afb1', /aflatoxin/i],
    ['ota', /ochratoxin/i],
    ['zen', /zearalenone/i],
    ['don', /deoxynivalenol|vomitoxin|\bdon\b/i],
    ['fum', /fumonisin/i],
    ['t2', /\bt-?2\b/i],
    ['ps', /koh|protein\s*solub/i],
    ['ure', /urease/i],
    ['tia', /trypsin/i],
    ['rl', /reactive\s*lys/i],
    ...AA.map((k, i) => [
      '?' + k,
      [
        /lysine/i,
        /methionine(?!\s*\+)/i,
        /met\w*\s*\+\s*cys/i,
        /threonine/i,
        /tryptophan/i,
        /arginine/i,
        /isoleucine/i,
        /valine/i,
      ][i],
    ]),
  ];
  function parseLab(t) {
    const o = {};
    t.split(/\r?\n/).forEach((l) => {
      if (!l.trim() || /^\s*(report|date|sample|lab)\b/i.test(l)) return;
      for (let [k, rx] of RX) {
        if (!rx.test(l)) continue;
        if (k[0] === '?') k = (/dig/i.test(l) ? '' : 't') + k.slice(1);
        if (o[k] != null) break;
        const c = l
          .replace(rx, ' ')
          .replace(/\b[a-z]{1,2}-?\d\b/gi, ' ')
          .replace(/\([^)]*\)/g, ' ');
        let v = num1(c.includes(':') ? c.slice(c.lastIndexOf(':') + 1) : c);
        if (v == null) {
          if (/not\s*detected|\bnd\b/i.test(l) && TOX.includes(k)) v = 0;
          else break;
        }
        if (k === 'me' && /mj/i.test(l)) v *= 239;
        if (TOX.includes(k) && /ppm|mg\/kg/i.test(l)) v *= 1000;
        o[k] = +v.toFixed(3);
        break;
      }
    });
    return o;
  }
  A.labUse = () => {
    const l = D.lots[U.lot],
      o = parseLab(U.lt || '');
    const n = Object.keys(o).length;
    if (!n) return toast('No results found. Put one result on each line, such as “Crude protein 45.2 %”.');
    for (const k in o)
      l.res[k] = { v: o[k], m: TOX.includes(k) ? 'ELISA' : 'Wet chemistry', n: 1, date: today(), kind: 'Measured' };
    U.lt = '';
    toast(n + ' results read. Check them against the report.');
  };
  A.labFile = () =>
    pickFor('labFile', '.txt,.csv', (t) => {
      U.lt = t.replace(/,/g, ' ');
      render();
    });
  DL.lot = () => {
    const l = D.lots[U.lot];
    if (!l) return null;
    const p = 'lots.' + U.lot + '.',
      g = L[l.ing],
      v = lotV(l);
    return [
      `${esc(g?.n || 'Lot')} ${esc(l.no)}`,
      `<div class="fr">${sfld('Ingredient', p + 'ing', ingOpts())}${fld('Lot number', p + 'no', { t: 's' })}${sfld('Supplier', p + 'sup', [['', 'Choose'], ...D.sup.map((s) => [s.id, s.n])])}${fld('Received', p + 'date', { t: 'd' })}${fld('Quantity, kg', p + 'qty')}${fld('Price ₹/kg', p + 'price')}${fld('Freight ₹/kg', p + 'freight')}${fld('District', p + 'district', { t: 's' })}${fld('State', p + 'state', { t: 's' })}${fld('Crop year', p + 'crop', { t: 's' })}${sfld(
        'Season',
        p + 'season',
        [
          ['', '–'],
          ['Kharif', 'Kharif'],
          ['Rabi', 'Rabi'],
          ['Summer', 'Summer'],
        ],
      )}${fld('Processing', p + 'proc', { t: 's', ph: 'sun-dried, solvent…' })}</div>
 <div class="act">${tag(STT[l.status], l.status)}${['Accepted', 'On hold', 'Rejected']
   .filter((s) => s !== l.status)
   .map((s) => btn({ Accepted: 'Accept', 'On hold': 'Put on hold', Rejected: 'Reject' }[s], 'lotSt:' + s, 'sm'))
   .join('')}${btn('Add to stock', 'lotStock', 'sm')}${btn('Nutrient passport', 'passport', 'sm')}</div>
 <h3>Results</h3>${tbl(
   ['Test', 'Result', 'Unit', 'SD', 'Method', 'Samples', 'Date', 'Type', 'Detection limit', ''],
   Object.keys(l.res)
     .filter((k) => PR[k])
     .map((k) => {
       const q = p + 'res.' + k + '.';
       return [
         PR[k].n,
         inp(q + 'v', { c: 'nm', al: PR[k].n }),
         PR[k].u,
         inp(q + 'sd', { c: 'nm', ph: 'auto', al: 'SD' }),
         sel(
           q + 'm',
           METH.map((m) => [m, m]),
           { al: 'Method' },
         ),
         inp(q + 'n', { c: 'nm', al: 'Samples' }),
         inp(q + 'date', { t: 'd', al: 'Date' }),
         sel(
           q + 'kind',
           KIND.map((m) => [m, m]),
           { al: 'Type' },
         ),
         inp(q + 'lod', { c: 'nm', ph: '–', al: 'Detection limit' }),
         xb('resDel:' + k, 'Remove ' + PR[k].n),
       ];
     }),
   { empty: 'No results yet. Add one below or paste the lab report.' },
 )}
 <div class="fr">${`<label class="l">Add a test<select class="f" data-b="u.rk" data-t="s">${ATL.map(([gr, ps]) => `<optgroup label="${gr}">${ps.map(([k, n]) => `<option value="${k}"${(U.rk || 'cp') === k ? ' selected' : ''}>${n}</option>`).join('')}</optgroup>`).join('')}</select></label>`}<div class="end">${btn('Add test', 'resAdd')}</div></div>
 <label class="l">Paste the lab report text<textarea class="f" data-b="u.lt" data-t="s" rows="3" placeholder="Crude protein 45.2 %&#10;Moisture 11.4 %&#10;Aflatoxin B1 8 ppb">${esc(U.lt || '')}</textarea></label><div class="act">${btn('Read results', 'labUse')}${btn('Open a text file', 'labFile')}</div>
 <h3>Value used in formulas</h3>${tbl(
   ['', 'Energy', 'Protein', 'Lysine', 'Methionine', 'Threonine', 'Calcium', 'Avail. P'],
   [
     ['This lot', ...['me', 'cp', 'lys', 'met', 'thr', 'ca', 'avp'].map((k) => nv(k, v[k]))],
     ['Table', ...['me', 'cp', 'lys', 'met', 'thr', 'ca', 'avp'].map((k) => nv(k, g.v[k]))],
   ],
 )}<p class="m">Untested nutrients are estimated from this lot’s moisture and protein. They are predictions, not measurements.</p><div class="act">${btn('Delete lot', 'lotDel')}</div>`,
      1,
    ];
  };
  A.lotStock = () => {
    const l = D.lots[U.lot];
    if (l.stk) return toast('This lot is already in stock');
    if (l.status !== 'Accepted') return toast('Accept the lot first');
    if (!l.qty) return toast('Enter the quantity first');
    D.stock[l.ing] = (D.stock[l.ing] || 0) + l.qty;
    l.stk = 1;
    log(`Stock in: ${fx(l.qty, 0)} kg ${L[l.ing].n}`);
    toast('Added to stock');
  };
  A.passport = () => {
    const l = D.lots[U.lot],
      g = L[l.ing];
    printDoc(
      'Nutrient passport – ' + g.n + ' ' + l.no,
      `<table><tbody>${[
        ['Ingredient', g.n],
        ['Lot', l.no],
        ['Supplier', D.sup.find((s) => s.id === l.sup)?.n],
        ['Origin', [l.district, l.state].filter(Boolean).join(', ')],
        ['Crop', [l.season, l.crop].filter(Boolean).join(' ')],
        ['Processing', l.proc],
        ['Received', dt(l.date)],
        ['Quantity', fx(l.qty, 0) + ' kg'],
        ['Decision', l.status],
      ]
        .map((r) => `<tr><td>${r[0]}</td><td>${esc(r[1] || '–')}</td></tr>`)
        .join(
          '',
        )}</tbody></table><h2>Results</h2><table><thead><tr><th>Test</th><th>Result</th><th>Method</th><th>Type</th><th>Date</th></tr></thead><tbody>${Object.keys(
        l.res,
      )
        .filter((k) => PR[k])
        .map(
          (k) =>
            `<tr><td>${PR[k].n}</td><td>${fk(l.res[k].v)} ${PR[k].u}</td><td>${esc(l.res[k].m)}</td><td>${l.res[k].kind}</td><td>${dt(l.res[k].date)}</td></tr>`,
        )
        .join(
          '',
        )}</tbody></table><p>Only the results listed were recorded for this lot. The passport does not cover anything not listed.</p>`,
    );
  };

