  /* ===== LIVE FORMULA: nutrient specs beside the ingredients follow every change of level while the slider or number moves ===== */
  let fB = null,
    fP = null,
    fLive = 0,
    fRaf = 0;
  const fSnap = () => {
    const f = F(),
      r = calc(f);
    return { f: f.id, n: r.n, T: r.T };
  };
  const nrV = (n, v, r) => (U.dm && r.dm ? v / (r.dm / 100) : v);
  /* one nutrient against its standard: place on the track, wording and the change since the last edit */
  const nrD = (n, r, s, f) => {
    const v = r.n[n.k],
      q = s[n.k],
      st = status(n.k, v, q),
      a = q?.[0],
      z = q?.[1],
      lo = a ?? 0,
      hi = z ?? lo * 1.4,
      e = n.k === 'me' ? 0.1 : 0.3,
      pos = !q
        ? 0
        : v < lo
          ? Math.max(1, 32 - ((lo - v) / ((lo || 1) * e)) * 32)
          : v > hi
            ? Math.min(99, 68 + ((v - hi) / ((hi || 1) * e)) * 32)
            : 32 + ((v - lo) / (hi - lo || 1)) * 36;
    const d = fB && fB.f === f.id && fB.T ? v - fB.n[n.k] : 0,
      step = 0.5 * 10 ** -n.d;
    const near = (st === 'lo' && fx(v, n.d) === fx(a, n.d)) || (st === 'hi' && fx(v, n.d) === fx(z, n.d));
    return {
      v: fx(nrV(n, v, r), n.d + (near ? 1 : 0)) + NU(n),
      st,
      pos: pos.toFixed(1),
      sd: !q
        ? '–'
        : near
          ? st === 'lo'
            ? 'min ' + fx(a, n.d + 1)
            : 'max ' + fx(z, n.d + 1)
          : a != null && z != null
            ? fx(a, n.d) + ' – ' + fx(z, n.d)
            : a != null
              ? 'min ' + fx(a, n.d)
              : 'max ' + fx(z, n.d),
      d: Math.abs(d) >= step ? (d > 0 ? '▲ ' : '▼ ') + fx(Math.abs(d), n.d) : '',
      t: { lo: 'Short', hi: 'Too much', ok: 'Met' }[st] || '',
    };
  };
  function nutLive(f) {
    const r = calc(f),
      s = std(f);
    if (fP) {
      if (fP.f === f.id && fP.T && NUT.some((n) => Math.abs(fP.n[n.k] - r.n[n.k]) >= 0.5 * 10 ** -n.d)) fB = fP;
      fP = null;
    }
    if (fB && fB.f !== f.id) fB = null;
    if (!r.T) return '<p class="m">Set the kilograms of an ingredient to see the nutrients.</p>';
    let g = '';
    return (
      `<div class="sp9s"><span>Standard: ${esc(breed(f)[1])}, ${esc(phase(f).label)}${specOwn(f) ? ', with your own targets' : ''}</span>${btn('Change', 'go:need', 'sm')}</div><div class="nr0"><span>Nutrient</span><span>In the feed</span><span>Standard</span><span></span></div>` +
      NUT.map((n) => {
        if (!s[n.k] && !r.n[n.k]) return '';
        const x = nrD(n, r, s, f);
        return (
          (n.g !== g ? `<div class="gh">${(g = n.g)}</div>` : '') +
          `<div class="nr9 ${x.st}" data-nk="${n.k}"><span>${n.n}</span><b><span>${x.v}</span><em>${x.d}</em></b><span class="sd9">${x.sd}</span><span class="tag ${x.st}" ${x.t ? '' : 'hidden'}>${x.t}</span>${s[n.k] ? `<span class="tr9"><u></u><s style="left:${x.pos}%"></s></span>` : ''}</div>`
        );
      }).join('') +
      '<p class="hint m" style="margin-top:10px">▲ and ▼ show the change since your last edit.</p>'
    );
  }
  const nsH = (f) => {
    const r = calc(f),
      s = std(f);
    return !r.T
      ? ''
      : CORE.filter((k) => s[k])
          .map((k) => {
            const x = nrD(N[k], r, s, f);
            return `<span class="${x.st}">${N[k].s}<b>${x.v}</b>${x.d || x.sd}</span>`;
          })
          .join('');
  };
  const slMax = (q, f) => {
    const m = Math.max((+q.kg || 0) * 1.5, Math.min(100, q.hi ?? recMax(q.id, f) ?? 100) * 10, 5);
    return m > 200 ? Math.ceil(m / 50) * 50 : m > 20 ? Math.ceil(m / 10) * 10 : Math.ceil(m);
  };
  const slider = (q, j, f, g) => {
    const m = slMax(q, f);
    return `<input type="range" class="sl9" data-b="forms.${U.f}.rows.${j}.kg" data-t="n" min="0" max="${m}" step="${m > 200 ? 1 : m > 50 ? 0.5 : 0.05}" value="${+q.kg || 0}" style="--p:${Math.min(100, ((+q.kg || 0) / m) * 100)}%" aria-label="Level of ${esc(g.n)}, kg">`;
  };
  function fPatch() {
    fRaf = 0;
    if (U.p !== 'form') return;
    const f = F(),
      r = calc(f),
      s = std(f);
    document.querySelectorAll('.nr9').forEach((e) => {
      const n = N[e.dataset.nk],
        x = nrD(n, r, s, f),
        b = e.querySelector('b'),
        t = e.querySelector('.tag'),
        m = e.querySelector('s');
      e.className = 'nr9 ' + x.st;
      b.firstChild.textContent = x.v;
      b.lastChild.textContent = x.d;
      e.querySelector('.sd9').textContent = x.sd;
      t.className = 'tag ' + x.st;
      t.textContent = x.t;
      if (m) m.style.left = x.pos + '%';
    });
    document.querySelectorAll('.mxr[data-j]').forEach((e) => {
      const q = f.rows[e.dataset.j],
        pc = r.T ? ((+q.kg || 0) / r.T) * 100 : 0;
      e.querySelector('.pc9').textContent = fx(pc, pc < 1 ? 2 : 1) + '%';
    });
    const h = document.querySelector('#main .hm');
    if (h) h.outerHTML = optTop(f, score(f));
    const t = $('tt9');
    if (t) t.textContent = fx(r.T, 2) + ' kg';
    const k = $('sc9');
    if (k) k.hidden = !(r.T && Math.abs(r.T - 1000) > 0.01);
    const c = $('ns9');
    if (c) {
      const x = c.scrollLeft;
      c.innerHTML = nsH(f);
      c.scrollLeft = x;
    }
  }
  on$(document, 'input', (e) => {
    const t = e.target,
      m = /^forms\.(\d+)\.rows\.(\d+)\.kg$/.exec(t.dataset?.b || '');
    if (!m || U.p !== 'form' || !t.closest('.mxr')) return;
    const f = F(),
      q = f.rows[m[2]];
    if (!q || +m[1] !== U.f) return;
    if (!fLive) {
      fB = fSnap();
      fLive = 1;
    }
    q.kg = Math.max(0, +t.value || 0);
    t.closest('.mxr')
      .querySelectorAll('input[data-b$=".kg"]')
      .forEach((x) => {
        if (x !== t) x.value = q.kg;
        if (x.type === 'range') x.style.setProperty('--p', Math.min(100, (q.kg / x.max) * 100) + '%');
      });
    fRaf = fRaf || requestAnimationFrame(fPatch);
  });
  on$(
    document,
    'change',
    (e) => {
      if (U.p !== 'form') return;
      if (fLive && /\.kg$/.test(e.target.dataset?.b || '')) {
        fLive = 0;
        fP = null;
      } else fP = fSnap();
    },
    true,
  );
  on$(
    document,
    'click',
    (e) => {
      if (U.p === 'form' && e.target.closest?.('[data-a]')) fP = fSnap();
    },
    true,
  );
  function nutPanel(f, cmp) {
    const r = calc(f),
      s = std(f);
    if (!r.T) return '<p class="m">Enter some kilograms to see the nutrients.</p>';
    let g = '';
    return NUT.map((n) => {
      const v = r.n[n.k],
        q = s[n.k],
        st = status(n.k, v, q),
        dv = U.dm ? v / (r.dm / 100) : v;
      if (!q && !v) return '';
      const a = q?.[0],
        z = q?.[1],
        lo = a ?? 0,
        hi = z ?? lo * 1.4,
        e = n.k === 'me' ? 0.1 : 0.3,
        pos = !q
          ? 0
          : v < lo
            ? Math.max(0, 32 - ((lo - v) / ((lo || 1) * e)) * 32)
            : v > hi
              ? Math.min(100, 68 + ((v - hi) / ((hi || 1) * e)) * 32)
              : 32 + ((v - lo) / (hi - lo || 1)) * 36;
      return (
        (n.g !== g ? `<div class="gh">${(g = n.g)}</div>` : '') +
        `<div class="n ${st}"><span>${n.n}<small>${q ? (a != null ? 'min ' + fx(a, n.d) : '') + (a != null && z != null ? ', ' : '') + (z != null ? 'max ' + fx(z, n.d) : '') : 'no standard'}</small></span><b>${fx(dv, n.d)}${NU(n)}</b>${q ? `<i><u style="left:32%;width:36%"></u><s style="left:${pos}%"></s></i>${tag(st, { lo: 'Short', hi: 'Too much', ok: 'Met' }[st])}` : '<i class="nb"></i><span></span>'}</div>`
      );
    }).join('');
  }
  M.form = () => {
    const f = F(),
      i = U.f,
      p = 'forms.' + i + '.',
      r = calc(f),
      s = std(f),
      T = r.T,
      sh = CORE.filter((k) => status(k, r.n[k], s[k]) === 'lo'),
      hi = NUT.filter((n) => status(n.k, r.n[n.k], s[n.k]) === 'hi'),
      b = breed(f);
    return page(
      'Optimise',
      'The cheapest mix that meets the needs. Move a slider or type kilograms: the nutrient specs beside it change as you go.',
      flow('form') +
        optTop(f, score(f)) +
        `<div class="two w fm3"><div>${card(
          'Ingredients',
          `<div class="ns9" id="ns9" aria-label="Nutrients now">${nsH(f)}</div><label class="l" style="margin-bottom:12px">Add an ingredient<select class="f" data-b="u.add" data-t="s"><option value="">Choose…</option>${ingOpts()
            .filter(([id]) => !f.rows.some((q) => q.id === id))
            .map(([a, t]) => `<option value="${a}">${esc(t)}</option>`)
            .join('')}</select></label><div class="mxs">${
            f.rows
              .map((q, j) => [q, j])
              .sort((a, b) => (b[0].kg || 0) - (a[0].kg || 0))
              .map(([q, j]) => {
                const g = L[q.id],
                  pp = p + 'rows.' + j + '.';
                if (!g) return `<div class="mx0">Removed ingredient ${xb('fRm:' + j, 'Remove')}</div>`;
                const it = item(q, f),
                  pc = T ? (q.kg / T) * 100 : 0,
                  op = U.ro === j;
                return `<div class="mxr${op ? ' op' : ''}" data-j="${j}"><button class="pb" data-a="ingd:${q.id}" aria-label="Open ${esc(g.n)}">${pic(q.id)}</button><div class="mn"><b>${esc(g.n)}</b>${f.ban.includes(q.id) ? tag('lo', 'Not allowed') : pills(it.v, topN(g))}</div><label class="kg">${inp(pp + 'kg', { c: 'nm bg', al: 'kg of ' + g.n })}<span>kg, <span class="pc9" style="display:inline">${fx(pc, pc < 1 ? 2 : 1)}%</span>${fixedRow(q) ? ', fixed' : ''}</span></label>${slider(q, j, f, g)}<div class="ra"><button type="button" class="ic" data-a="ro:${j}" aria-expanded="${op}" aria-label="Price and limits for ${esc(g.n)}" title="Price and limits">${SVG('<path d="M6 9l6 6 6-6"/>')}</button>${xb('fRm:' + j, 'Remove ' + g.n)}</div>${op ? `<div class="fr mo">${sfld('Values from', pp + 'lot', [['', 'Table'], ...okLots(q.id).map((l) => [l.id, 'Lot ' + (l.no || dt(l.date))])])}${q.lot && it.lot ? `<label class="l">Price ₹/kg<span class="f ro">${fx(it.p)}</span></label>` : fld('Price ₹/kg', 'price.' + q.id, { v: g.p })}${fld('Least, %', pp + 'lo', { ph: '0' })}${fld('Most, %', pp + 'hi', { ph: String(recMax(q.id, f)) })}<label class="ck"><input type="checkbox" data-b="${pp}hold" data-t="b" ${fixedRow(q) ? 'checked' : ''}><span>Keep fixed</span></label>${btn('Change nutrient values', 'ingd:' + q.id, 'sm')}${btn('Remove', 'fRm:' + j, 'sm')}</div>` : ''}</div>`;
              })
              .join('') || '<p class="m">No ingredients yet. Choose them in the Ingredients step.</p>'
          }</div><div class="tot"><span>Total</span><span id="tt9">${fx(T, 2)} kg</span></div><div class="act" id="sc9" ${T && Math.abs(T - 1000) > 0.01 ? '' : 'hidden'}>${btn('Scale to 1,000 kg', 'fScale')}</div>
 <div class="cks"><label class="ck"><input type="checkbox" data-b="${p}auto" data-t="b" ${f.auto === false ? '' : 'checked'}><span>Always keep the cheapest mix</span></label>${chk('Phytase in the feed', p + 'phy')}${chk('Xylanase in the feed', p + 'xyl')}${chk('95% safety margin', p + 'safe')}${chk('Keep toxins under the limit', p + 'tox')}</div>`,
        )}
 ${card(
   'Details',
   tabs('ft', [
     ['price', 'What drives the cost'],
     ['add', 'Nutrient sources'],
     ['risk', 'Risk'],
     ['rules', 'Rules'],
     ['cmp', 'Compare'],
     ['ver', 'Versions'],
     ['scale', 'Scale'],
   ]) + `<div class="tb">${FT[U.ft](f, r, s, p)}</div>`,
 )}</div>${card('Nutrient specs', nutLive(f), btn(U.dm ? 'Show as fed' : 'Show dry matter', 'dm', 'sm'), 'stick')}</div>` +
        card(
          '',
          `<div class="act">${tag(STT[f.status], f.status)}${btn('Copy', 'fCopy', 'sm')}${f.status === 'Draft' ? btn('Send for approval', 'fSend', 'sm') : f.status === 'Sent for approval' ? btn('Approve', 'fOk', 'sm') + btn('Return to draft', 'fBack', 'sm') : btn('Reopen', 'fBack', 'sm')}${btn('Save version', 'fSave', 'sm')}${btn('Download PDF', 'fPrint', 'sm')}${btn('Batching file (CSV)', 'fCsv', 'sm')}${btn('Delete', 'fDel', 'sm')}</div>`,
        ) +
        shareCard(f, r, s, sh) +
        foot('form'),
    );
  };
  /* send the finished formula to the farmer: WhatsApp opens with the message written, FarmX opens with it copied */
  const shareText = (f, r, s, sh) =>
    [
      `*${f.name}*`,
      `${breed(f)[1]}, ${phase(f).label}`,
      ...[f.farm && 'Farm: ' + f.farm, f.shed && 'Shed: ' + f.shed].filter(Boolean),
      ...(LOCK(f) ? [] : ['Status: ' + f.status + ', not yet approved']),
      '',
      '*Mix for 1,000 kg*',
      ...r.R.map((q) => `${L[q.id].n}: ${fk((q.kg * 1000) / r.T)} kg`),
      '',
      '*Nutrients in the feed*',
      ...['me', 'cp', 'lys', 'met', 'ca', 'avp'].map((k) => `${N[k].n}: ${nv(k, r.n[k])}`),
      ...(sh.length ? ['', 'Short of: ' + sh.map((k) => N[k].n.toLowerCase()).join(', ')] : []),
      '',
      `Cost: ${rs(r.cost)} per kg`,
      'FarmX Labs',
    ].join('\n');
  const waNo = (v) => {
      const d = String(v || '')
        .replace(/\D/g, '')
        .replace(/^0+/, '');
      return d.length === 10 ? '91' + d : d.length > 10 && d.length < 16 ? d : '';
    },
    shFarm = (f) =>
      D.farms.find((x) => f.farm && x.name.trim() === f.farm.trim() && (x.shed || '') === (f.shed || '')) ||
      D.farms.find((x) => f.farm && x.name.trim() === f.farm.trim()),
    shPh = (f) => f.phone || shFarm(f)?.phone || '';
  const shareCard = (f, r, s, sh) => {
    if (!r.T) return '';
    const ph = shPh(f),
      no = waNo(ph),
      who = shFarm(f)?.owner;
    return card(
      'Send to farmer',
      `<p class="m">The mix for 1,000 kg, the nutrients and the cost.${LOCK(f) ? '' : ' It says this formula is not yet approved.'}</p><div class="fr" style="max-width:340px">${fld('Farmer’s WhatsApp number', 'forms.' + U.f + '.phone', { t: 's', v: ph, ph: '10-digit mobile', x: 'inputmode="tel"' })}</div>${ph && !no ? '<p class="cau9">Check this number. It needs 10 digits, or a country code.</p>' : ''}<div class="act">${btn(SVG('<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>') + 'Download PDF', 'fPrint', 'p dlb')}${btn('Save formula', 'fKeep')}<a class="b" href="${esc('https://wa.me/' + no + '?text=' + encodeURIComponent(shareText(f, r, s, sh)))}" target="_blank" rel="noopener noreferrer">${no ? 'WhatsApp ' + esc(who || 'the farmer') : 'Send on WhatsApp'}</a>${flink(f) ? btn('Send in FarmX chat', 'shIn') + (U.sent ? btn('Open chat with ' + esc(U.sent.n), 'nx:chatTo:' + U.sent.id) : '') : mkA('Send in FarmX chat', 'b', 'shChat')}${btn('Copy message', 'shCopy')}</div><p class="m" style="margin-top:10px">WhatsApp opens with the message written; ${no ? '' : 'choose the farmer, then '}press send there. To send the PDF too, download it first and attach it in the chat. Save formula keeps this version${flink(f) ? ' and puts its PDF in this farm’s Gallery' : ''}. ${flink(f) ? 'FarmX chat puts it in this farm’s chat under Farmer chats.' : 'Choose a saved farm for this formula to send it in FarmX chat here.'}</p>`,
    );
  };
  const shCopy = (m) => {
    const f = F(),
      r = calc(f);
    if (!r.T) return toast('The formula is empty');
    navigator.clipboard
      .writeText(shareText(f, r, std(f), shorts(f)))
      .then(() => toast(m))
      .catch(() => toast('The message could not be copied. Use Send on WhatsApp instead'));
  };
  A.shCopy = () => shCopy('Message copied');
  A.shChat = () => shCopy('Message copied. Paste it into the farmer’s chat in FarmX');
  A.dm = () => (U.dm = !U.dm);
  const kS = (k) => N[k]?.n || PR[k]?.n || k;
  const FT = {
    price: (f) => {
      const o = f.res;
      if (!o)
        return '<p class="m">Press Optimise. You then see which needs push the cost up, and the price at which each ingredient is worth buying.</p>';
      const all = o.unmet.filter((u) => u.gap > (u.r ? 1e-3 : tol(u.k, u.t))),
        bad = badCore(o),
        soft = all.filter((u) => !bad.includes(u)),
        bk = new Set(all.map((u) => u.k + ':' + u.s));
      const dl = Object.entries(o.dual)
        .filter(([k, y]) => !bk.has(k) && Math.abs(y * (N[k.split(':')[0]] ? 1 : 0)) > 1e-6)
        .map(([k, y]) => {
          const [n, s] = k.split(':'),
            t = std(f)[n]?.[s === 'lo' ? 0 : 1] || 0;
          return [n, s, Math.abs(y * t * 0.01 * 1000), t];
        })
        .filter((a) => a[2] > 0.5)
        .sort((a, b) => b[2] - a[2]);
      const T = sum(f.rows.map((r) => r.kg)),
        zero = f.rows.filter((r) => L[r.id] && !(r.kg > 0) && !f.ban.includes(r.id)),
        oth = Object.values(L).filter(
          (g) =>
            !f.rows.some((r) => r.id === g.id) &&
            !f.ban.includes(g.id) &&
            !['Premix', 'Concentrate', 'Full feed'].includes(g.g),
        ),
        cand = [...zero.map((r) => L[r.id]), ...oth].map((g) => [g, worth(o, g.v)]).filter(([g, w]) => w > 0);
      return `${
        bad.length
          ? `<div class="note bad"><b>Some needs cannot be met with these ingredients and limits.</b> ${bad
              .slice(0, 6)
              .map((u) =>
                u.r
                  ? `Ratio ${kS(u.r.a)} to ${kS(u.r.b)}`
                  : `${kS(u.k)}: ${u.s === 'lo' ? 'short' : 'over'} by ${fx(u.gap, u.k === 'me' ? 0 : 3)}`,
              )
              .join('; ')}. ${relax(f, o, bad)}</div>`
          : soft.length
            ? `<p class="m">Slightly outside the guide value, not a shortfall: ${soft.map((u) => `${kS(u.k)} ${u.s === 'lo' ? 'under' : 'over'} by ${fx(u.gap, u.k === 'me' || u.k === 'deb' ? 0 : 3)}`).join('; ')}.</p>`
            : ''
      }<h3>Needs that push the cost up</h3>${tbl(
        ['Need', 'Set at', 'Saving if eased by 1%'],
        dl
          .slice(0, 8)
          .map((a) => [
            kS(a[0]) + (a[1] === 'lo' ? ', minimum' : ', maximum'),
            nv(a[0], a[3]),
            rs(a[2], 1) + ' per tonne',
          ]),
        { empty: 'No need is pushing the cost up.' },
      )}
  <h3>Ingredient limits that push the cost up</h3>${tbl(
    ['Ingredient', 'Limit', 'Effect of 1% more room'],
    o.lim
      .filter((l) => L[l.id] && Math.abs(l.y) > 1e-4 && !fixedRow(f.rows.find((r) => r.id === l.id) || { id: l.id }))
      .map((l) => [
        esc(L[l.id].n),
        l.s === 'imax' ? 'most allowed' : 'least allowed',
        'saves ' + rs(Math.abs(l.y) * 10, 1) + ' per tonne',
      ]),
    { empty: 'No limit is pushing the cost up.' },
  )}
  <h3>Worth buying at this price</h3>${
    bad.length
      ? '<p class="m">These figures appear once all needs can be met.</p>'
      : tbl(
          ['Not in the formula now', 'Price now', 'Worth using at', 'Verdict'],
          cand
            .map(([g, w]) => [
              esc(g.n),
              rs(g.p) + (D.price[g.id] == null ? '<small>starting price, check it</small>' : ''),
              rs(w),
              g.p <= w
                ? tag('ok', 'Buy') + (rowOf(f, g.id) ? '' : ' ' + btn('Add', 'addC:' + g.id, 'sm'))
                : `${fx((g.p / w - 1) * 100, 0)}% too dear`,
            ])
            .slice()
            .sort(
              (a, b) => (a[3].startsWith('<') ? -1 : parseFloat(a[3])) - (b[3].startsWith('<') ? -1 : parseFloat(b[3])),
            )
            .slice(0, 10),
        ) + '<p class="m">For the first few kilograms. Inclusion limits and toxins still apply.</p>'
  }`;
    },
    add: (f, r, s) =>
      r.T
        ? tbl(
            ['Ingredient', 'Kg', 'Cost %', ...['me', 'cp', 'lys', 'met', 'thr', 'ca', 'avp', 'na'].map((k) => N[k].s)],
            r.R.map((q, j) => [
              esc(L[q.id].n),
              fk((q.kg * 1000) / r.T),
              fx(((q.kg * r.it[j].p) / r.T / r.cost) * 100, 1),
              ...['me', 'cp', 'lys', 'met', 'thr', 'ca', 'avp', 'na'].map((k) =>
                r.n[k] ? fx((((q.kg / r.T) * (r.it[j].v[k] || 0)) / r.n[k]) * 100, 0) + '%' : '–',
              ),
            ]),
          ) +
          '<p class="m">Share of each nutrient that comes from each ingredient. Enzyme credit makes up any difference to 100%.</p>'
        : '',
    risk: (f) => {
      const q = risk(f);
      return `${stats([stat('All needs met together', fx(q.all, 0) + '%', 'chance, any one batch')])}${tbl(
        ['Nutrient', 'Chance the feed meets it'],
        q.k
          .sort((a, b) => a[1] - b[1])
          .map(([k, v]) => [N[k].n, `<span class="br"><i style="width:${v}%"></i></span>${fx(v, 0)}%`]),
      )}<p class="m">Based on 3,000 simulated batches. The spread comes from your own lots when there are five or more, otherwise from the assumptions in Settings. Turn on the 95% safety margin to raise the weak ones.</p>`;
    },
    rules: (
      f,
      r,
      s,
      p,
    ) => `<h3>Nutrient targets</h3><p class="m">Leave blank to use the breed standard.</p><div class="scroll"><table class="ft"><thead><tr><th>Nutrient</th><th>Standard</th><th>Your minimum</th><th>Your maximum</th></tr></thead><tbody>${NUT.map(
      (n) => {
        const g = { ...f, tgt: {} },
          q = std(g)[n.k],
          t = f.tgt[n.k] || [];
        return `<tr><td>${n.n}</td><td>${q ? (q[0] != null ? fx(q[0], n.d) : '–') + ' to ' + (q[1] != null ? fx(q[1], n.d) : '–') : 'none'}</td><td>${inp(p + 'tgt.' + n.k + '.0', { v: t[0] ?? '', c: 'nm', al: n.n + ' minimum' })}</td><td>${inp(p + 'tgt.' + n.k + '.1', { v: t[1] ?? '', c: 'nm', al: n.n + ' maximum' })}</td></tr>`;
      },
    ).join('')}</tbody></table></div>
 <h3>Ratios</h3>${tbl(
   ['Nutrient', 'to', 'Least', 'Most', 'Now', ''],
   f.ratios.map((q, j) => {
     const o = NUT.map((n) => [n.k, n.s]),
       pp = p + 'ratios.' + j + '.';
     return [
       sel(pp + 'a', o),
       sel(pp + 'b', o),
       inp(pp + 'lo', { c: 'nm' }),
       inp(pp + 'hi', { c: 'nm' }),
       fx(r.n[q.a] / r.n[q.b], 3),
       xb('raRm:' + j, 'Remove ratio'),
     ];
   }),
   { empty: 'No ratio rules. Example: Methionine to Lysine at least 0.50.' },
 )}${btn('Add ratio', 'raAdd', 'sm')}
 <h3>Ingredients not allowed</h3><div class="cks">${rowsOf(f)
   .map(
     (q) =>
       `<label class="ck"><input type="checkbox" data-a="ban:${q.id}" ${f.ban.includes(q.id) ? 'checked' : ''}><span>${esc(L[q.id].n)}</span></label>`,
   )
   .join('')}</div>
 <h3>Cost against waste</h3>${fld('Extra weight on protein, ₹ per kg of protein', p + 'cpw', { ph: '0' })}<p class="m">0 gives the cheapest feed. A higher number accepts a little more cost for less protein, so less nitrogen and drier litter.</p>`,
    cmp: (f, r) => {
      const o = D.forms[U.cmp ?? (U.f ? 0 : 1)],
        c = o && calc(o);
      return `${sfld('Compare with', 'u.cmp', formOpts(), { t: 'n' })}${
        c?.T
          ? tbl(
              ['', esc(f.name), esc(o.name), 'Difference'],
              [
                ['Cost ₹/kg', fx(r.cost), fx(c.cost), fx(r.cost - c.cost)],
                ...[...new Set([...f.rows, ...o.rows].map((x) => x.id))]
                  .filter((id) => L[id])
                  .sort((a, b) => formKg(f, b) - formKg(f, a))
                  .map((id) => {
                    const a = formKg(f, id) * 1000,
                      b = formKg(o, id) * 1000;
                    return [esc(L[id].n) + ', kg/t', fk(a), fk(b), fk(a - b)];
                  }),
                ...NUT.filter((n) => !['deb', 'k'].includes(n.k)).map((n) => [
                  n.n,
                  fx(r.n[n.k], n.d),
                  fx(c.n[n.k], n.d),
                  fx(r.n[n.k] - c.n[n.k], n.d),
                ]),
              ],
            )
          : '<p class="m">Add a second formula to compare.</p>'
      }`;
    },
    ver: (f) =>
      tbl(
        ['Version', 'Saved', 'By', '₹/kg', 'Status then', ''],
        f.versions
          .map((v, j) => [
            j + 1,
            new Date(v.at).toLocaleString('en-IN', {
              day: 'numeric',
              month: 'short',
              hour: 'numeric',
              minute: '2-digit',
            }),
            esc(v.by || '–'),
            fx(v.cost),
            v.status,
            btn('Bring back', 'verIn:' + j, 'sm'),
          ])
          .reverse(),
        { empty: 'No saved versions yet.' },
      ) +
      (f.log.length
        ? `<h3>History</h3><ul class="log">${f.log
            .slice(0, 12)
            .map(
              (l) =>
                `<li><span>${esc(l[1])}<small>${new Date(l[0]).toLocaleString('en-IN')}, ${esc(l[2] || 'No name set')}</small></span></li>`,
            )
            .join('')}</ul>`
        : ''),
    scale: (f, r) =>
      `${fld('Batch size, kg', 'u.bk', { v: U.bk ?? 500 })}${tbl(
        ['Ingredient', 'Kg in this batch', 'Cost ₹'],
        r.R.map((q, j) => [
          esc(L[q.id].n),
          fx((q.kg / r.T) * (U.bk ?? 500), 3),
          fx((q.kg / r.T) * (U.bk ?? 500) * r.it[j].p, 0),
        ]),
      )}`,
  };
  function relax(f, o, bad) {
    const ls = o.lim
        .filter((l) => l.s === 'imax' && Math.abs(l.y) > 0.5 && L[l.id])
        .sort((a, b) => Math.abs(b.y) - Math.abs(a.y))[0],
      k = bad.find((u) => !u.r)?.k,
      add = k && (FIX[k] || []).filter((i) => L[i] && !f.rows.some((r) => r.id === i)).map((i) => L[i].n);
    return (
      (ls ? `Most useful change: allow more ${L[ls.id].n}. ` : '') +
      (add?.length ? `Or add ${add.slice(0, 2).join(' or ')}.` : '')
    );
  }
  const flog = (f, m) => {
    f.log.unshift([Date.now(), m, D.user]);
    f.log.length = Math.min(f.log.length, 60);
    log(f.name + ': ' + m);
  };
  A.fOpt = () => {
    const f = F(),
      was = calc(f).cost;
    if (!rowsOf(f).length) return toast('Add ingredients first');
    edited(f);
    const o = optimise(f);
    if (!o || o.status !== 'ok')
      return toast(
        'The limits contradict each other. Check the least and most percentages, and the fixed ingredients.',
      );
    U.ft = 'price';
    flog(f, `Optimised to ${rs(calc(f).cost)}/kg`);
    const s = shorts(f);
    toast(
      s.length
        ? 'Cheapest mix found, but still short of ' + s.map((k) => N[k].s).join(', ')
        : `Cheapest mix: ${rs(calc(f).cost)}/kg${was ? ', was ' + rs(was) : ''}`,
    );
  };
  A.fCopy = () => {
    const c = JSON.parse(JSON.stringify(F()));
    Object.assign(c, {
      id: uid(),
      name: c.name + ' copy',
      date: today(),
      status: 'Draft',
      versions: [],
      log: [],
      at: Date.now(),
    });
    delete c.ex;
    delete c.grp;
    delete c.bro;
    delete c.par;
    D.forms.push(c);
    U.f = D.forms.length - 1;
  };
  A.fDel = () => {
    const f = F();
    ask('Delete ' + f.name + '?', 'Its saved versions are deleted too.', 'Delete formula', () => {
      log('Deleted formula ' + f.name);
      D.forms.splice(U.f, 1);
      if (!D.forms.length) D.forms.push(newForm({}));
      U.f = 0;
    });
  };
  A.fRm = (j) => {
    const f = F(),
      id = f.rows[+j]?.id;
    edited(f);
    U.ro = null;
    f.rows.splice(+j, 1);
    enz(f, id, false);
    toast((L[id]?.n || 'Ingredient') + ' removed');
    reOpt(f);
  };
  const addIng = (f, id) => {
    edited(f, 0);
    f.rows.push({ id, kg: DOSE[id] || 0 });
    enz(f, id, true);
    if (reOpt(f) && !(rowOf(f, id).kg > 0))
      toast(L[id].n + ' added at 0 kg: the cheapest mix does not need it. Set “Least, %” to force it in');
  };
  A.addC = (id) => {
    const f = F();
    if (!rowOf(f, id)) addIng(f, id);
  };
  A.fScale = () => {
    const f = F(),
      h = (r) => L[r.id] && fixedRow(r),
      S = sum(f.rows.filter(h).map((r) => +r.kg || 0)),
      T = sum(f.rows.filter((r) => !h(r)).map((r) => +r.kg || 0));
    if (!T || S >= 1000) return toast('The fixed ingredients leave no room to scale. Change a fixed level first');
    f.rows.forEach((r) => {
      if (!h(r)) r.kg = +(((+r.kg || 0) * (1000 - S)) / T).toFixed(3);
    });
  };
  A.fSave = () => {
    const f = F();
    f.versions.push({
      at: Date.now(),
      by: D.user,
      cost: calc(f).cost,
      status: f.status,
      rows: JSON.parse(JSON.stringify(f.rows)),
      tgt: JSON.parse(JSON.stringify(f.tgt)),
    });
    flog(f, 'Saved version ' + f.versions.length);
    toast('Version ' + f.versions.length + ' saved');
  };
  A.verIn = (j) => {
    const f = F(),
      v = f.versions[j];
    edited(f);
    f.rows = JSON.parse(JSON.stringify(v.rows));
    f.tgt = JSON.parse(JSON.stringify(v.tgt));
    flog(f, 'Brought back version ' + (+j + 1));
  };
  A.fSend = () => {
    const f = F();
    f.status = 'Sent for approval';
    flog(f, 'Sent for approval');
  };
  A.fBack = () => {
    const f = F();
    f.status = 'Draft';
    flog(f, 'Back to draft');
  };
  A.fOk = () => {
    const f = F();
    if (!D.user) return toast('Set your name in Settings first, so the approval has a name on it');
    const s = shorts(f),
      go = () => {
        f.status = 'Approved';
        A.fSave();
        flog(f, 'Approved');
      };
    s.length
      ? ask(
          'Approve with a shortfall?',
          'Still short of ' + s.map((k) => N[k].n.toLowerCase()).join(', ') + '.',
          'Approve anyway',
          go,
        )
      : go();
  };
  A.raAdd = () => F().ratios.push({ a: 'met', b: 'lys', lo: null, hi: null });
  A.raRm = (j) => {
    F().ratios.splice(j, 1);
    edited(F());
  };
  A.ban = (id) => {
    const b = F().ban,
      i = b.indexOf(id);
    i < 0 ? b.push(id) : b.splice(i, 1);
    edited(F());
    reOpt(F());
  };
  A.fCsv = () => {
    const f = F(),
      r = calc(f);
    dl(
      `FarmX ${f.name.replace(/[^\w ]/g, '')} batching.csv`,
      csv([
        ['formula', 'status', 'code', 'ingredient', 'lot', 'kg per 1000 kg', 'percent'],
        ...r.R.map((q, j) => [
          f.name,
          f.status,
          q.id,
          L[q.id].n,
          r.it[j].lot?.no || '',
          +((q.kg * 1000) / r.T).toFixed(3),
          +((q.kg * 100) / r.T).toFixed(4),
        ]),
      ]),
    );
  };
  /* mixing order: grains, brans, meals, concentrates, minerals, then the pre-blend of small items, oil last */
  const mixSt = (g, kg) =>
    g.g === 'Oil & fat'
      ? 6
      : kg <= 10
        ? 5
        : ({ Cereal: 0, 'Cereal by-product': 1, 'Plant protein': 2, 'Animal protein': 2, Mineral: 4 }[g.g] ?? 3);
  const mixH = (r) => {
    const l = r.R.map((q) => {
        const kg = (q.kg * 1000) / r.T;
        return { g: L[q.id], kg, s: mixSt(L[q.id], kg) };
      }).sort((a, b) => a.s - b.s || b.kg - a.kg),
      pre = l.some((x) => x.s === 5),
      c = pre ? l.filter((x) => x.s < 5).sort((a, b) => (a.s > 0) - (b.s > 0) || b.kg - a.kg)[0] : null,
      ck = c ? Math.min(20, Math.round(c.kg / 2)) : 0,
      how = [
        'Grind, then add',
        'Add',
        'Add',
        'Add',
        'Spread evenly over the mix',
        'Weigh into the pre-blend',
        'Pour or spray slowly, last',
      ];
    return `<h2>Mixing order for 1,000 kg</h2>${ck ? `<p>First make a pre-blend: stir the small items marked below into about ${ck} kg taken from the ${esc(c.g.n)}. Add it after the other dry ingredients.</p>` : ''}<table><thead><tr><th>Order</th><th>Ingredient</th><th>Kg</th><th>How to add</th></tr></thead><tbody>${l.map((x, i) => `<tr><td>${i + 1}</td><td>${esc(x.g.n)}</td><td>${fk(x.kg)}</td><td>${ck && x === c ? `${how[x.s]}. Keep ${ck} kg back for the pre-blend` : x.s === 5 && !ck ? 'Spread evenly over the mix' : how[x.s]}</td></tr>`).join('')}</tbody></table><p>${l.some((x) => x.s === 6) ? 'Mix all dry ingredients evenly before adding oil, then mix again. ' : ''}Use the mixing time tested for your mixer.</p>`;
  };
  const CON = ['me', 'cp', 'lys', 'met', 'thr', 'ca', 'avp', 'na'];
  const conH = (r) =>
    `<h2>Nutrients from each ingredient</h2><p>Share of each nutrient in the feed that comes from each ingredient. Enzyme credit makes up any difference to 100%.</p><table><thead><tr><th>Ingredient</th>${CON.map((k) => `<th>${N[k].s}</th>`).join('')}</tr></thead><tbody>${r.R.map(
      (q, j) => [q, j],
    )
      .sort((a, b) => b[0].kg - a[0].kg)
      .map(
        ([q, j]) =>
          `<tr><td>${esc(L[q.id].n)}</td>${CON.map((k) => {
            const v = r.n[k] ? (((q.kg / r.T) * (r.it[j].v[k] || 0)) / r.n[k]) * 100 : 0;
            return `<td>${v ? fx(v, v < 1 ? 1 : 0) + '%' : '–'}</td>`;
          }).join('')}</tr>`,
      )
      .join(
        '',
      )}<tr><td>Total in the feed</td>${CON.map((k) => `<td>${nv(k, r.n[k])}</td>`).join('')}</tr></tbody></table>`;
  /* save: a version of the formula, and its PDF in the farm's Gallery when the farm is known */
  A.fKeep = () => {
    const f = F(),
      r = calc(f);
    if (!r.T) return toast('The formula is empty');
    A.fSave();
    const x = flink(f),
      v = f.versions.length;
    if (!x) return toast(`Version ${v} saved. Choose a saved farm to keep the PDF in its Gallery too`);
    const t = `${f.name}, version ${v}`;
    prtFill(t, formDoc(f, r, std(f)), f.date);
    toast('Saving the formula and its PDF');
    pdfOf(t, f.date)
      .then((b) => VT().keepFile(x.vid, t.replace(/[^\p{L}\p{N} ._-]/gu, '') + '.pdf', b))
      .then((ok) =>
        toast(
          ok
            ? `Version ${v} saved, with its PDF in the Gallery`
            : `Version ${v} saved. This browser could not store the PDF`,
        ),
      )
      .catch((e) => {
        console.error(e);
        toast(`Version ${v} saved, but the PDF could not be made. Check the internet connection`);
      });
  };
  A.fPrint = () => {
    const f = F(),
      r = calc(f);
    if (!r.T) return toast('The formula is empty');
    printDoc(f.name, formDoc(f, r, std(f)), f.date);
  };
  const formDoc = (f, r, s) =>
    `${f.farm || f.shed ? `<p>${[f.farm && `<b>Farm:</b> ${esc(f.farm)}`, f.shed && `<b>Shed:</b> ${esc(f.shed)}`].filter(Boolean).join(' · ')}</p>` : ''}<p>${esc(breed(f)[1])}, ${esc(phase(f).label)}. Status: ${f.status}. Cost ${rs(r.cost)} per kg.</p><h2>Formula per 1,000 kg</h2><table><thead><tr><th>Ingredient</th><th>Lot</th><th>Kg</th></tr></thead><tbody>${r.R.map((q, j) => `<tr><td>${esc(L[q.id].n)}</td><td>${esc(r.it[j].lot?.no || '–')}</td><td>${fk((q.kg * 1000) / r.T)}</td></tr>`).join('')}</tbody></table><h2>Nutrients</h2><table><thead><tr><th>Nutrient</th><th>In the feed</th><th>Standard</th><th>Check</th></tr></thead><tbody>${NUT.filter(
      (n) => s[n.k],
    )
      .map(
        (n) =>
          `<tr><td>${n.n}</td><td>${nv(n.k, r.n[n.k])}</td><td>${s[n.k][0] != null ? 'min ' + fx(s[n.k][0], n.d) : ''} ${s[n.k][1] != null ? 'max ' + fx(s[n.k][1], n.d) : ''}</td><td>${{ lo: 'Short', hi: 'Too much', ok: 'Met' }[status(n.k, r.n[n.k], s[n.k])]}</td></tr>`,
      )
      .join('')}</tbody></table><p>Standard: ${esc(breed(f)[3])}.</p>${conH(r)}${mixH(r)}`;
