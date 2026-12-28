  /* ===== BUYING ===== */
  M.buy = () => {
    const f = D.forms[U.bf ?? 0] || D.forms[0],
      r = calc(f),
      src = [];
    Object.values(L).forEach((g) =>
      src.push({ n: g.n, s: D.price[g.id] != null ? 'Your price' : 'Starting price, check it', v: g.v, p: g.p, g }),
    );
    D.lots
      .filter((l) => l.status !== 'Rejected' && L[l.ing] && l.price != null)
      .forEach((l) =>
        src.push({
          n: L[l.ing].n + ', lot ' + l.no,
          s: D.sup.find((s) => s.id === l.sup)?.n || '–',
          v: lotV(l),
          p: l.price + (l.freight || 0),
          g: L[l.ing],
          lot: 1,
        }),
      );
    const m = U.bm || 'lys',
      val = {
        lys: (x) => x.v.lys,
        cp: (x) => x.v.cp * (x.g.g === 'Amino acid' ? 1 : digc(x.g, 'mc')),
        me: (x) => x.v.me / 10,
        avp: (x) => x.v.avp,
      }[m],
      un = {
        lys: '₹ per kg digestible lysine',
        cp: '₹ per kg digestible protein',
        me: '₹ per 1,000 kcal',
        avp: '₹ per kg available phosphorus',
      }[m],
      Q = src
        .filter((x) => val(x) > { lys: 0.15, cp: 7, me: 90, avp: 0.15 }[m] && x.p > 0)
        .map((x) => ({ ...x, c: m === 'me' ? x.p / (x.v.me / 1000) : x.p / (val(x) / 100) }))
        .sort((a, b) => a.c - b.c)
        .slice(0, 14);
    const wt = U.bt,
      res = f.res,
      okv = res && !badCore(res).length;
    return page(
      'Buying',
      'Compare ingredients by the nutrients they deliver, not just the price per kg.',
      note(
        `FarmX marketplace opens in your browser. ${mkA('Open it again', 'b sm')} ${btn('Change address', 'mkSet', 'sm')}`,
      ) +
        `<div class="act tp8">${btn('Compare supplier quotes', 'pcGo:sup')}${btn('Mix or buy ready', 'pcGo:buy')}</div>` +
        tabs('bt', [
          ['val', 'Best value'],
          ['sup', 'Suppliers'],
          ['his', 'Price history'],
          ['req', 'Purchase requests'],
        ]) +
        `<div class="tb"></div>` +
        {
          val: () =>
            `<div class="two">${card(
              'Cheapest source',
              sfld('Compare by', 'u.bm', [
                ['lys', 'Digestible lysine'],
                ['cp', 'Digestible protein'],
                ['me', 'Energy'],
                ['avp', 'Available phosphorus'],
              ]) +
                tbl(
                  ['Ingredient', 'Supplier', 'Landed ₹/kg', un],
                  Q.map((x, i) => [
                    esc(x.n),
                    esc(x.s),
                    fx(x.p),
                    i ? fx(x.c, m === 'me' ? 2 : 0) : `<b>${fx(x.c, m === 'me' ? 2 : 0)}</b>`,
                  ]),
                ),
            )}${card(
              'What each lot is worth to your formula',
              sfld('Formula', 'u.bf', formOpts(), { t: 'n' }) +
                (okv
                  ? tbl(
                      ['Lot', 'Landed ₹/kg', 'Worth up to', 'Verdict'],
                      src
                        .filter((x) => x.lot && !f.ban.includes(x.g.id))
                        .map((x) => {
                          const w = worth(res, x.v);
                          return [
                            esc(x.n),
                            fx(x.p),
                            fx(w),
                            x.p <= w * 1.002 ? tag('ok', 'Good buy') : tag('na', 'Pay ' + rs(x.p - w) + ' less'),
                          ];
                        }),
                      { empty: 'Add lots with prices to compare them.' },
                    ) + '<p class="m">“Worth up to” is the most you can pay before it raises this formula’s cost.</p>'
                  : `<p class="m">${res ? 'This formula cannot meet all its needs yet, so prices cannot be judged.' : 'Optimise this formula first.'}</p>${btn('Open formula', 'openf:' + (U.bf ?? 0), 'sm')}`),
            )}</div>`,
          sup: () =>
            card(
              'Supplier record',
              tbl(
                [
                  'Supplier',
                  'Place',
                  'Lots',
                  'Rejected',
                  'Protein steadiness',
                  'Toxin results over limit',
                  'Average price against list',
                  '',
                ],
                D.sup.map((s, i) => {
                  const l = D.lots.filter((x) => x.sup === s.id && L[x.ing]),
                    cv = [...new Set(l.map((x) => x.ing))]
                      .map((id) => l.filter((x) => x.ing === id && x.res.cp).map((x) => x.res.cp.v))
                      .filter((a) => a.length > 1)
                      .map((a) => (sdv(a) / mean(a)) * 100),
                    pr = l.filter((x) => x.price).map((x) => (x.price / L[x.ing].p) * 100 - 100),
                    tx = l.filter((x) => TOX.some((k) => x.res[k] && D.lim[k] != null && x.res[k].v > D.lim[k])).length,
                    sc = cv.length ? Math.max(0, 100 - mean(cv) * 10) : null;
                  return [
                    inp('sup.' + i + '.n', { t: 's', al: 'Supplier name' }),
                    inp('sup.' + i + '.place', { t: 's', al: 'Place' }),
                    l.length,
                    l.length ? fx((l.filter((x) => x.status === 'Rejected').length / l.length) * 100, 0) + '%' : '–',
                    sc != null ? `${fx(sc, 0)} of 100` : 'needs 2 tested lots',
                    tx ? tag('lo', tx) : '0',
                    pr.length ? (mean(pr) > 0 ? '+' : '') + fx(mean(pr), 1) + '%' : '–',
                    xb('supDel:' + i, 'Remove ' + s.n),
                  ];
                }),
                { empty: 'No suppliers yet.' },
              ) +
                `<div class="act">${btn('Add supplier', 'supAdd')}</div><p class="m">Steadiness is 100 when every lot has the same protein, and loses 10 points for each 1% of variation.</p>`,
            ),
          his: () => {
            const id = U.bh || 'maize',
              h = D.ph[id] || [],
              P = h.map((a) => [+new Date(a[0]), a[1], `${dt(a[0])}: ${rs(a[1])}`]);
            return card(
              'Price history',
              sfld('Ingredient', 'u.bh', ingOpts()) +
                (P.length > 1
                  ? chart([{ n: L[id].n, p: P }], {
                      xf: (v) => new Date(v).toLocaleDateString('en-IN', { month: 'short', year: '2-digit' }),
                      yf: (v) => '₹' + fk(v),
                      al: 'Price of ' + L[id].n,
                    })
                  : '') +
                tbl(
                  ['Date', '₹/kg'],
                  h
                    .slice()
                    .reverse()
                    .map((a) => [dt(a[0]), fx(a[1])]),
                  { empty: 'No prices recorded yet.' },
                ) +
                `<div class="fr">${fld('Date', 'u.hd', { t: 'd', v: U.hd || today() })}${fld('Price ₹/kg', 'u.hp')}<div class="end">${btn('Add price', 'hisAdd')}</div></div><p class="m">Every price you change is added here automatically.</p>`,
            );
          },
          req: () =>
            card(
              'New purchase request',
              `<div class="fr">${sfld('Formula', 'u.bf', formOpts(), { t: 'n' })}${fld('Feed to make, tonnes', 'u.rt', { v: U.rt ?? 10 })}<div class="end">${btn('Create request', 'reqNew', 'p')}</div></div><p class="m">Stock is taken off, so the request lists only what is missing.</p>`,
            ) +
            D.reqs
              .map((q, i) =>
                card(
                  `Request ${esc(q.no)}`,
                  tbl(
                    ['Ingredient', 'Kg to buy', '₹/kg', 'Cost'],
                    q.rows.map((x) => [esc(x.n), fx(x.kg, 0), fx(x.p), rs(x.kg * x.p, 0)]),
                    { empty: 'Stock covers everything.' },
                  ) +
                    `<div class="tot"><span>Total</span><span>${rs(sum(q.rows.map((x) => x.kg * x.p)), 0)}</span></div><div class="act">${btn('Download PDF', 'reqP:' + i, 'sm')}${btn('CSV', 'reqC:' + i, 'sm')}${mkA('Order on FarmX', 'b p sm')}${btn('Delete', 'reqD:' + i, 'sm')}</div>`,
                  `<span class="m">${dt(q.at)}, ${esc(q.f)}, ${fk(q.t)} t</span>`,
                ),
              )
              .join(''),
        }[wt](),
    );
  };
  A.supAdd = () => D.sup.push({ id: uid(), n: 'New supplier', place: '', terms: '' });
  A.supDel = (i) => {
    if (D.lots.some((l) => l.sup === D.sup[i].id)) return toast('This supplier has lots. Change those first.');
    D.sup.splice(i, 1);
  };
  A.hisAdd = () => {
    const id = U.bh || 'maize',
      p = num(U.hp),
      d = U.hd || today();
    if (p == null) return toast('Enter a price');
    const h = (D.ph[id] = D.ph[id] || []),
      e = h.find((a) => a[0] === d);
    e ? (e[1] = p) : h.push([d, p]);
    h.sort((a, b) => (a[0] < b[0] ? -1 : 1));
    if (last(h)[0] === d) D.price[id] = p;
    U.hp = null;
  };
  A.reqNew = () => {
    const f = D.forms[U.bf ?? 0],
      r = calc(f),
      t = U.rt ?? 10;
    if (!r.T || !(t > 0)) return toast('Enter the tonnes to make');
    const rows = r.R.map((q, j) => ({
      id: q.id,
      n: L[q.id].n,
      p: r.it[j].p,
      kg: Math.max(0, (q.kg / r.T) * t * 1000 - (D.stock[q.id] || 0)),
    })).filter((x) => x.kg > 0.01);
    D.reqs.unshift({
      no: 'PR-' + today().replace(/-/g, '').slice(2) + '-' + (D.reqs.length + 1),
      at: today(),
      f: f.name,
      t,
      rows,
    });
    log('Purchase request for ' + f.name);
  };
  A.reqD = (i) => D.reqs.splice(i, 1);
  A.reqC = (i) => {
    const q = D.reqs[i];
    dl(
      'FarmX ' + q.no + '.csv',
      csv([
        ['request', 'ingredient', 'kg', 'price', 'cost'],
        ...q.rows.map((x) => [q.no, x.n, +x.kg.toFixed(1), x.p, +(x.kg * x.p).toFixed(0)]),
      ]),
    );
  };
  A.reqP = (i) => {
    const q = D.reqs[i];
    printDoc(
      'Purchase request ' + q.no,
      `<p>For ${fk(q.t)} tonnes of ${esc(q.f)}.</p><table><thead><tr><th>Ingredient</th><th>Kg</th><th>₹/kg</th><th>Cost</th></tr></thead><tbody>${q.rows.map((x) => `<tr><td>${esc(x.n)}</td><td>${fx(x.kg, 0)}</td><td>${fx(x.p)}</td><td>${rs(x.kg * x.p, 0)}</td></tr>`).join('')}</tbody></table><p><b>Total ${rs(sum(q.rows.map((x) => x.kg * x.p)), 0)}</b></p>`,
    );
  };
