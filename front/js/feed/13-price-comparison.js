  /* ===== PRICE COMPARISON: formulas with each other, supplier quotes, and own mixing against ready feed ===== */
  const QU = () => {
    const q = (D.quo ??= {});
    if (!q.sup) {
      const l = D.sup.slice(0, 3);
      q.sup = l.length
        ? l.map((s) => ({ id: s.id, n: s.n, del: null }))
        : [
            { id: uid(), n: 'Supplier 1', del: null },
            { id: uid(), n: 'Supplier 2', del: null },
          ];
      q.p = {};
      for (const s of l)
        for (const x of D.lots)
          if (x.sup === s.id && x.status !== 'Rejected' && x.price > 0)
            (q.p[x.ing] ??= {})[s.id] = +(x.price + (x.freight || 0)).toFixed(2);
    }
    q.p ??= {};
    q.rdy ??= {};
    return q;
  };
  A.pcGo = (k) => {
    if (k) U.pc = k;
    if (U.p !== 'plan') A.go('plan');
    pcShow();
  };
  A.pcT = (k) => {
    U.pc = k;
  };
  const pcForms = () => {
    const l = D.forms.map((f, i) => ({ f, i, r: calc(f) })).filter((x) => x.r.T),
      d = U.pco || {};
    if (!l.length) return '<p class="m">Optimise a formula first. Its cost shows here.</p>';
    const g = {};
    for (const x of l) (g[x.f.sp] ??= []).push(x);
    const could = l.some((x) => d[x.f.id]);
    return (
      Object.entries(g)
        .map(([sp, a]) => {
          const lo = Math.min(...a.map((x) => x.r.cost)),
            hi = Math.max(...a.map((x) => x.r.cost));
          return `<h3>${{ layer: 'Layer', broiler: 'Broiler', breeder: 'Breeder' }[sp]} feeds</h3><div class="pc8">${a
            .sort((x, y) => x.r.cost - y.r.cost)
            .map((x) => {
              const s = shorts(x.f),
                c = d[x.f.id],
                sv = c && c.k === pcK(x.f) && x.r.cost - c.v > 0.005 ? x.r.cost - c.v : 0;
              return `<button type="button" data-a="mzOp:${x.i}"><span class="n8"><b>${esc(x.f.name)}</b><small>${esc(phase(x.f).label)}</small></span><span class="v8"><b>${rs(x.r.cost)}</b><small>a kg</small></span><i aria-hidden="true"><u style="width:${(35 + 65 * (hi > lo ? (x.r.cost - lo) / (hi - lo) : 1)).toFixed(1)}%"></u></i><span class="d8"><span>${rs(x.r.cost * 50, 0)} a 50 kg bag</span><span>${rs(x.r.cost * 1000, 0)} a tonne</span>${x.f.eat > 0 && x.f.sp !== 'broiler' ? `<span>${rs((x.r.cost * x.f.eat) / 1000)} a bird a day</span>` : ''}${s.length ? tag('lo', 'Short of ' + s.map((k) => N[k].s).join(', ')) : ''}${sv ? tag('ok', `Can be ${rs(sv)} cheaper a kg`) : c && c.k === pcK(x.f) && !s.length ? tag('na', 'Already the cheapest mix') : ''}</span></button>`;
            })
            .join('')}</div>`;
        })
        .join('') +
      `<div class="act">${btn('Find savings at today’s prices', 'pcOpt')}${could && l.some((x) => d[x.f.id]?.k === pcK(x.f) && x.r.cost - d[x.f.id].v > 0.005 && x.f.status === 'Draft') ? btn('Use the cheaper mixes', 'pcUse', 'p') : ''}</div>`
    );
  };
  const pcK = (f) => JSON.stringify([f.rows, f.tgt, f.phase, f.breed, D.price]);
  A.pcOpt = () => {
    const o = {};
    let n = 0;
    for (const f of D.forms) {
      if (!calc(f).T) continue;
      const c = JSON.parse(JSON.stringify(f)),
        r = optimise(c);
      if (r?.status === 'ok' && !shorts(c).length) {
        const v = calc(c).cost;
        o[f.id] = { v, k: pcK(f) };
        if (calc(f).cost - v > 0.005) n++;
      }
    }
    U.pco = o;
    toast(
      n
        ? `${n} formula${n > 1 ? 's' : ''} can cost less with the same ingredients`
        : 'Every formula is already at its lowest cost',
    );
  };
  A.pcUse = () => {
    let n = 0;
    for (const f of D.forms) {
      const c = U.pco?.[f.id];
      if (!c || c.k !== pcK(f) || f.status !== 'Draft' || calc(f).cost - c.v <= 0.005) continue;
      edited(f);
      const o = optimise(f);
      if (o?.status === 'ok') {
        f.opt = 1;
        flog(f, 'Optimised from the price comparison');
        n++;
      }
    }
    toast(`${n} formula${n === 1 ? '' : 's'} updated`);
  };
  const pcSup = () => {
    const q = QU(),
      c = fpCalc(),
      plan = c.ing.length > 0,
      ids = plan
        ? c.ing.some((x) => x.buy > 0.01)
          ? c.ing.filter((x) => x.buy > 0.01).map((x) => [x.id, x.buy])
          : c.ing.map((x) => [x.id, x.need])
        : rowsOf(F())
            .filter((r) => r.kg > 0)
            .map((r) => [r.id, r.kg]),
      R = ids.map(([id, kg]) => {
        const v = q.sup.map((s) => q.p[id]?.[s.id]).map((x) => (x > 0 ? x : null)),
          m = Math.min(...v.filter((x) => x != null)),
          b = isFinite(m) ? v.indexOf(m) : -1;
        return { id, kg, v, b, now: L[id].p || 0 };
      }),
      T = q.sup.map((s, j) => ({
        all: R.length && R.every((r) => r.v[j] != null),
        n: R.filter((r) => r.v[j] != null).length,
        t: sum(R.map((r) => (r.v[j] || 0) * r.kg)) + (+s.del || 0),
      })),
      quoted = R.filter((r) => r.b >= 0),
      used = [...new Set(quoted.map((r) => r.b))],
      split = sum(quoted.map((r) => r.v[r.b] * r.kg)) + sum(used.map((j) => +q.sup[j].del || 0)),
      now = sum(quoted.map((r) => r.now * r.kg)),
      full = T.map((t, j) => [t, j])
        .filter((x) => x[0].all)
        .sort((a, b) => a[0].t - b[0].t)[0];
    if (!R.length)
      return '<p class="m">Add sheds to the plan, or ingredients to a formula, to compare quotes for them.</p>';
    return `<p class="m">Type each supplier’s price in ₹ a kg, for ${plan ? (c.ing.some((x) => x.buy > 0.01) ? 'what the plan needs you to buy' : 'what the plan needs') : '1 tonne of ' + esc(F().name)}. The lowest is marked.</p><div class="scroll" tabindex="0"><table class="qt8"><thead><tr><th scope="col">Ingredient</th><th scope="col">Price now</th>${q.sup.map((s, j) => `<th scope="col">${inp(`quo.sup.${j}.n`, { t: 's', al: 'Supplier name' })}</th>`).join('')}</tr></thead><tbody>${R.map((r) => `<tr><td>${esc(L[r.id].n)}<small>${kgT(r.kg)}</small></td><td>${fx(r.now)}</td>${q.sup.map((s, j) => `<td class="${r.b === j && r.v.filter((x) => x != null).length > 1 ? 'lw' : ''}">${inp(`quo.p.${r.id}.${s.id}`, { c: 'nm', al: `${L[r.id].n} from ${s.n}`, ph: '–' })}</td>`).join('')}</tr>`).join('')}<tr><td>Delivery, ₹</td><td>–</td>${q.sup.map((s, j) => `<td>${inp(`quo.sup.${j}.del`, { c: 'nm', al: 'Delivery charge of ' + s.n, ph: '0' })}</td>`).join('')}</tr><tr class="tt8"><td>Total</td><td></td>${T.map((t) => `<td>${t.n ? rs(t.t, 0) : '–'}<small>${t.all ? 'All items' : t.n ? `${t.n} of ${R.length} items` : 'No prices'}</small></td>`).join('')}</tr></tbody></table></div><div class="act">${q.sup.length < 5 ? btn('Add supplier', 'pcSA', 'sm') : ''}${q.sup.length > 1 ? btn('Remove last supplier', 'pcSD', 'sm') : ''}</div>${quoted.length ? `<div class="sts">${stat('Lowest price for each item', rs(split, 0), `${quoted.length} of ${R.length} items, delivery included`)}${full ? stat('Best single supplier', rs(full[0].t, 0), esc(q.sup[full[1]].n)) : ''}${stat(split <= now ? 'Saving against price now' : 'More than price now', rs(Math.abs(now - split), 0), 'same items')}</div>${full && full[0].t <= split && quoted.length === R.length ? `<p class="m">Buying everything from ${esc(q.sup[full[1]].n)} costs least once delivery is counted.</p>` : ''}<div class="act">${btn('Use the lowest prices in my formulas', 'pcSU', 'p')}${btn('Save as CSV', 'pcCsv')}</div>` : ''}`;
  };
  A.pcSA = () => {
    const q = QU();
    q.sup.push({ id: uid(), n: 'Supplier ' + (q.sup.length + 1), del: null });
  };
  A.pcSD = () => {
    const q = QU(),
      s = q.sup.pop();
    for (const k in q.p) delete q.p[k][s.id];
  };
  A.pcSU = () => {
    const q = QU();
    let n = 0;
    for (const id in q.p) {
      const v = q.sup.map((s) => q.p[id][s.id]).filter((x) => x > 0);
      if (v.length && L[id]) {
        setPrice(id, Math.min(...v));
        n++;
      }
    }
    lib();
    U.pco = null;
    U.pc = 'form';
    toast(`${n} price${n === 1 ? '' : 's'} updated. Now find savings at these prices`);
  };
  A.pcCsv = () => {
    const q = QU();
    dl(
      'FarmX supplier prices.csv',
      csv([
        ['Ingredient', 'Price now', ...q.sup.map((s) => s.n)],
        ...Object.keys(q.p)
          .filter((id) => L[id] && q.sup.some((s) => q.p[id][s.id] > 0))
          .map((id) => [L[id].n, L[id].p, ...q.sup.map((s) => q.p[id][s.id] ?? '')]),
      ]),
    );
  };
  /* the ready feed nearest to a formula's birds; its price is a starting figure */
  const pcReady = (f) => {
    const ph = breed(f)[2].filter((p) => !mkMale(p.label)),
      i = ph.findIndex((p) => p.id === f.phase),
      l = phase(f).label;
    let k = '';
    if (f.sp === 'broiler') k = i <= 0 ? 'fxb1' : i >= ph.length - 1 || /finish/i.test(l) ? 'fxb3' : 'fxb2';
    else if (mkLay(l))
      k =
        f.sp === 'breeder'
          ? 'fxp1'
          : ph.filter((p) => mkLay(p.label)).findIndex((p) => p.id === f.phase) > 0
            ? 'fxl4'
            : 'fxl3';
    else if (f.sp === 'layer') k = i <= 1 ? 'fxl1' : 'fxl2';
    return fxAll().find((c) => c.id === k);
  };
  const pcBuy = () => {
    const q = QU(),
      c = fpCalc(),
      l = D.forms.filter((f) => calc(f).T),
      kgOf = (f) => c.feeds.find((x) => x.f.id === f.id)?.kg || 0;
    if (!l.length) return '<p class="m">Optimise a formula first.</p>';
    return `<p class="m">Compares mixing your own feed with buying it ready. Type the price you are offered. The grey figure is a FarmX starting price, so check it.</p><div class="fr" style="max-width:330px">${fld('Your milling and labour, ₹ a kg', 'quo.mill', { ph: '0' })}</div>${tbl(
      ['Formula', 'Own mix ₹/kg', 'Ready feed ₹/kg', 'Cheaper by'],
      l.map((f) => {
        const p = pcReady(f),
          own = calc(f).cost + (+q.mill || 0),
          r = q.rdy[f.id] > 0 ? q.rdy[f.id] : p?.p,
          d = r != null ? r - own : null,
          kg = kgOf(f);
        const vd =
          d == null
            ? '–'
            : `${tag(!(q.rdy[f.id] > 0) ? 'na' : d > 0 ? 'ok' : 'hi', (d > 0 ? 'Own mix, ' : 'Ready feed, ') + rs(Math.abs(d)))}${kg ? `<small>${rs(Math.abs(d) * kg, 0)} on this plan</small>` : ''}`;
        return [
          esc(f.name) +
            (p ? `<small>Like ${esc(p.n)}</small>` : '') +
            (d == null ? '' : `<span class="vm8">${vd}</span>`),
          fx(own),
          inp('quo.rdy.' + f.id, { c: 'nm', ph: p ? String(p.p) : '–', al: 'Ready feed price for ' + f.name }),
          vd,
        ];
      }),
      { c: 'rb8' },
    )}<p class="m" style="margin-top:9px">Ready feed and your mix may not have the same nutrients. Check the bag before you choose on price.</p>`;
  };
  const pcCard = () =>
    `<div id="pc9">${card(
      'Compare prices',
      `<div class="seg" role="group" aria-label="What to compare">${[
        ['form', 'Formulas'],
        ['sup', 'Suppliers'],
        ['buy', 'Mix or buy ready'],
      ]
        .map(
          ([k, t]) => `<button type="button" data-a="pcT:${k}" aria-pressed="${(U.pc || 'form') === k}">${t}</button>`,
        )
        .join('')}</div><div class="tb">${({ form: pcForms, sup: pcSup, buy: pcBuy }[U.pc] || pcForms)()}</div>`,
    )}</div>`;
