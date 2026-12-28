  /* ===== SCREEN HELPERS ===== */
  const SVG = (p) =>
    `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const btn = (t, a, c = '', x = '') => `<button type="button" class="b ${c}" data-a="${esc(a)}" ${x}>${t}</button>`,
    xb = (a, t) =>
      `<button type="button" class="ic" data-a="${esc(a)}" aria-label="${esc(t)}" title="${esc(t)}">${SVG('<path d="M6 6l12 12M18 6L6 18"/>')}</button>`;
  /* FarmX marketplace: opens in the person's own browser */
  const mkt = () => {
    let u = (D.mkt || '').trim();
    if (!u) return null;
    if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
    try {
      u = new URL(u);
      return /^https?:$/.test(u.protocol) && u.hostname.includes('.') ? u.href : null;
    } catch (e) {
      return null;
    }
  };
  const mkA = (t, c = '', a = 'mkGo') =>
    mkt()
      ? `<a class="${c}" href="${esc(mkt())}" target="_blank" rel="noopener noreferrer" data-a="${a}">${t}</a>`
      : `<button type="button" class="${c}" data-a="mkSet">${t}</button>`;
  const get = (p) => p.split('.').reduce((o, k) => o?.[k], p.startsWith('u.') ? { u: U } : D),
    put = (p, v) => {
      const a = p.split('.'),
        k = a.pop();
      let o = p.startsWith('u.') ? { u: U } : D;
      for (const q of a) o = o[q] ?? (o[q] = {});
      if (v === null && !Array.isArray(o)) delete o[k];
      else o[k] = v;
    };
  const inp = (p, o = {}) => {
    const v = o.v !== undefined ? o.v : get(p);
    return `<input class="f ${o.c || ''}" data-b="${esc(p)}" data-t="${o.t || 'n'}" ${o.t === 's' ? 'type="text"' : o.t === 'd' ? 'type="date"' : 'type="number" step="any" inputmode="decimal"'} value="${esc(v ?? '')}" ${o.ph != null ? `placeholder="${esc(o.ph)}"` : ''} ${o.al ? `aria-label="${esc(o.al)}"` : ''} ${o.x || ''}>`;
  };
  const fld = (l, p, o = {}) => `<label class="l">${l}${inp(p, o)}</label>`;
  const sel = (p, opts, o = {}) => {
      const v = get(p);
      return `<select class="f ${o.c || ''}" data-b="${esc(p)}" data-t="${o.t || 's'}" ${o.al ? `aria-label="${esc(o.al)}"` : ''}>${opts.map(([a, t]) => `<option value="${esc(a)}"${String(v ?? '') === String(a) ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
    },
    sfld = (l, p, opts, o) => `<label class="l">${l}${sel(p, opts, o)}</label>`;
  const chk = (l, p) =>
    `<label class="ck"><input type="checkbox" data-b="${esc(p)}" data-t="b" ${get(p) ? 'checked' : ''}><span>${l}</span></label>`;
  const card = (t, b, x = '', c = '') =>
    `<section class="card ${c}">${t ? `<div class="ch"><h2>${t}</h2>${x}</div>` : ''}${b}</section>`;
  const tbl = (h, rows, o = {}) =>
    rows.length
      ? `<div class="scroll" tabindex="0"><table class="${o.c || ''}"><thead><tr>${h.map((x) => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr${r.cls ? ` class="${r.cls}"` : ''}>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
      : `<p class="m">${o.empty || 'Nothing here yet.'}</p>`;
  const tag = (s, t) => `<span class="tag ${s}">${t}</span>`,
    note = (t) => `<div class="note">${t}</div>`,
    stat = (l, v, s = '') => `<div class="st"><span>${l}</span><b>${v}</b>${s ? `<small>${s}</small>` : ''}</div>`,
    stats = (a) => `<div class="sts">${a.join('')}</div>`;
  const tabs = (p, a) =>
    `<div class="seg" role="group">${a.map(([k, t]) => `<button type="button" data-a="set:${p}:${k}" aria-pressed="${U[p] === k}">${t}</button>`).join('')}</div>`;
  const page = (t, s, b, x = '') =>
    `<header class="pt"><div><h1 tabindex="-1">${t}</h1><p>${s}</p></div><div class="px">${x}</div></header>${INJ}${b}`;
  const STT = {
    Draft: 'na',
    'Sent for approval': 'hi',
    Approved: 'ok',
    Accepted: 'ok',
    'On hold': 'hi',
    Rejected: 'lo',
  };
  const ingOpts = (all) =>
      Object.values(L)
        .sort((a, b) => a.n.localeCompare(b.n))
        .map((g) => [g.id, g.n]),
    formOpts = () => D.forms.map((f, i) => [i, f.name]);
  const NU = (n) => (n.u === '%' ? '%' : n.u === 'kcal' ? ' kcal' : '');
  const nv = (k, v) => fx(v, N[k]?.d ?? 2) + (N[k] ? NU(N[k]) : '');
  /* charts: one axis, light grid, hover values, two fixed series colours */
  function chart(se, o = {}) {
    const W = o.w || 560,
      H = o.h || 230,
      l = 54,
      r = 14,
      t = 12,
      b = 42,
      P = se.flatMap((s) => s.p);
    if (!P.length) return '<p class="m">No data yet.</p>';
    let x0 = Math.min(...P.map((p) => p[0])),
      x1 = Math.max(...P.map((p) => p[0])),
      y0 = Math.min(...P.map((p) => p[1])),
      y1 = Math.max(...P.map((p) => p[1]));
    if (x0 === x1) {
      x0 -= 1;
      x1 += 1;
    }
    const pad = (y1 - y0) * 0.12 || Math.abs(y1) * 0.05 || 1;
    y0 = o.y0 ?? y0 - pad;
    y1 += pad;
    const step = (a, b, n) => {
        const q = (b - a) / n,
          m = 10 ** Math.floor(Math.log10(q)),
          f = q / m;
        return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * m;
      },
      tk = (a, b, n) => {
        const s = step(a, b, n),
          z = [];
        for (let v = Math.ceil(a / s - 1e-9) * s; v <= b + s * 1e-6; v += s) z.push(+v.toFixed(10) || 0);
        return z;
      },
      X = (v) => l + ((v - x0) / (x1 - x0)) * (W - l - r),
      Y = (v) => H - b - ((v - y0) / (y1 - y0)) * (H - t - b),
      xf = o.xf || fk,
      yf = o.yf || fk;
    return `<figure class="cf">${se.length > 1 ? `<div class="lg">${se.map((s, i) => `<span><i class="s${s.c ?? i}"></i>${esc(s.n)}</span>`).join('')}</div>` : ''}<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.al || 'Chart')}">${tk(
      y0,
      y1,
      4,
    )
      .map(
        (v) =>
          `<line class="gr" x1="${l}" x2="${W - r}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${l - 7}" y="${Y(v) + 4}" text-anchor="end">${yf(v)}</text>`,
      )
      .join(
        '',
      )}${(o.xt || tk(x0, x1, 6)).map((v) => `<text x="${X(v)}" y="${H - 22}" text-anchor="middle">${xf(v)}</text>`).join('')}${o.xl ? `<text x="${(l + W - r) / 2}" y="${H - 4}" text-anchor="middle">${esc(o.xl)}</text>` : ''}${se
      .map((s, i) => {
        const c = 's' + (s.c ?? i);
        return (
          (s.dots
            ? ''
            : `<path class="ln ${c}" d="${s.p.map((p, j) => (j ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join('')}"/>`) +
          s.p
            .map(
              (p) =>
                `<g data-tip="${esc(p[2] || `${s.n ? s.n + ': ' : ''}${yf(p[1])} at ${xf(p[0])}`)}"><circle class="hit" cx="${X(p[0])}" cy="${Y(p[1])}" r="11"/>${s.dots || (s.p.length < 16 && !s.nd) ? `<circle class="dt ${c}" cx="${X(p[0])}" cy="${Y(p[1])}" r="4"/>` : ''}</g>`,
            )
            .join('')
        );
      })
      .join('')}</svg></figure>`;
  }
  /* files: saved through the viewer when it allows downloads, otherwise shown as text or saved by the browser */
  let capP;
  const saver = () => {
    const c = window.claude;
    if (!c?.use) return Promise.resolve(null);
    capP ??= Promise.resolve(c.use('downloads'))
      .catch(() => null)
      .then((x) => {
        if (!x) capP = null;
        return x;
      });
    return Promise.race([capP, new Promise((r) => setTimeout(() => r(null), 8000))]);
  };
  const byLink = (name, b) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(b);
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 3e4);
  };
  const refused = (e) => /declin|cancel|denied/i.test((e?.code || '') + ' ' + (e?.name || ''));
  async function dl(name, text, type = 'text/csv') {
    const b = new Blob([(type === 'text/csv' ? '\ufeff' : '') + text], { type });
    if (window.claude && !window.fxd) {
      const s = await saver();
      if (s)
        try {
          await s.save({ filename: name, data: b });
          return toast(name + ' saved');
        } catch (e) {
          if (refused(e)) return toast('Download cancelled');
        }
      U.txt = [name, text];
      DLG = 'txt';
      render();
      return;
    }
    byLink(name, b);
    toast('Saving ' + name);
  }
  const jsL = {},
    loadJS = (u) =>
      (jsL[u] ??= new Promise((y, n) => {
        const s = document.createElement('script');
        s.src = u;
        s.onload = y;
        s.onerror = () => {
          delete jsL[u];
          n(Error('load'));
        };
        document.head.append(s);
      }));
  /* the brand band at the top of a PDF */
  const bandJ = () => {
    const c = document.createElement('canvas'),
      W = (c.width = 1520),
      H = (c.height = 230),
      x = c.getContext('2d');
    x.fillStyle = LOOK.css('q40');
    x.fillRect(0, 0, W, H);
    [
      [1.04, 0.3, 0.48, LOOK.c('g3').join()],
      [0.84, 1.18, 0.5, LOOK.c('g1').join()],
      [0.74, -0.12, 0.3, LOOK.c('g4').join()],
      [0.14, 1.18, 0.42, LOOK.c('q24').join()],
    ].forEach(([a, b, r, k]) => {
      x.save();
      x.translate(a * W, b * H);
      x.scale(1, (H * 0.95) / (r * W));
      const g = x.createRadialGradient(0, 0, 0, 0, 0, r * W);
      g.addColorStop(0, `rgba(${k},1)`);
      g.addColorStop(1, `rgba(${k},0)`);
      x.fillStyle = g;
      x.fillRect(-W * 2, -W * 2, W * 4, W * 4);
      x.restore();
    });
    const i = $('logo');
    if (i.naturalWidth) {
      const h = 124;
      x.drawImage(i, 44, (H - h) / 2, (h * i.naturalWidth) / i.naturalHeight, h);
    }
    return c.toDataURL('image/jpeg', 0.92);
  };
  /* turns the printed layout (headings, lines, lists and tables) into an A4 PDF */
  async function pdfOf(title, date) {
    const C = 'https://cdnjs.cloudflare.com/ajax/libs/';
    await loadJS(C + 'jspdf/2.5.1/jspdf.umd.min.js');
    await loadJS(C + 'jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js');
    const p = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' }),
      ink = LOOK.c('n10'),
      mut = LOOK.c('n42'),
      W = 190,
      T = (s) =>
        String(s ?? '')
          .replace(/[–—−]/g, '-')
          .replace(/₹\s?/g, 'Rs ')
          .replace(/×/g, 'x')
          .replace(/≥/g, '>=')
          .replace(/≤/g, '<=')
          .replace(/\s+/g, ' ')
          .trim()
          .replace(/[^\x20-\x7e\u00a0-\u00ff’‘“”•]/g, '?');
    p.addImage(bandJ(), 'JPEG', 10, 10, W, 28.75);
    p.setTextColor(255);
    p.setFont('helvetica', 'bold');
    p.setFontSize(10.5);
    p.text([dt(date || today()), ...(D.user ? [T(D.user)] : [])], 194, 23, { align: 'right' });
    p.setTextColor(...ink);
    p.setFontSize(18);
    const tl = p.splitTextToSize(T(title), W);
    p.text(tl, 10, 49);
    let y = 49 + tl.length * 7.2;
    const room = (h) => {
        if (y + h > 278) {
          p.addPage();
          y = 18;
        }
      },
      line = (t, s = 10, b = 'normal', c = ink) => {
        if (!t) return;
        p.setFont('helvetica', b);
        p.setFontSize(s);
        p.setTextColor(...c);
        const l = p.splitTextToSize(t, W);
        room(l.length * s * 0.47 + 2);
        p.text(l, 10, y);
        y += l.length * s * 0.47 + 2;
      };
    for (const e of [...$('prt').children]) {
      if (e.matches('.ph,.pf')) continue;
      if (e.tagName === 'H2') {
        room(26);
        y += 2.5;
        line(T(e.textContent), 12.5, 'bold');
        y += 0.5;
      } else if (e.tagName === 'TABLE') {
        const R = (s) =>
            [...e.querySelectorAll(s + ' tr')].map((r) =>
              [...r.cells].map((c) => T(c.textContent).replace(/(min \S+) max/, '$1, max')),
            ),
          h = R('thead'),
          b = R('tbody');
        const lc = (h[0] || []).indexOf('Lot');
        if (lc > 0 && b.every((q) => q[lc] === '-')) [...h, ...b].forEach((q) => q.splice(lc, 1));
        const n = (h[0] || b[0] || []).length,
          num = [...Array(n).keys()].filter(
            (i) => i && b.length && b.every((r) => /^((Rs )?-?[\d.,]+( ?(%|kcal|kg|g|ppb))?|-|)$/.test(r[i] || '')),
          );
        p.autoTable({
          theme: 'plain',
          startY: y - 3.5,
          margin: { left: 10, right: 10, top: 16, bottom: 18 },
          head: h.length ? h : undefined,
          body: b,
          styles: {
            font: 'helvetica',
            fontSize: 9.5,
            textColor: ink,
            cellPadding: { top: 1.3, bottom: 1.3, left: 2.5, right: 2.5 },
            lineColor: LOOK.c('q92'),
            lineWidth: { bottom: 0.25 },
          },
          headStyles: { fillColor: LOOK.c('q95'), textColor: mut, fontSize: 9 },
          rowPageBreak: 'avoid',
          didParseCell: (c) => {
            if (num.includes(c.column.index)) c.cell.styles.halign = 'right';
            if (c.section === 'body' && c.column.index === 0) c.cell.styles.fontStyle = 'bold';
            if (c.section === 'body' && ['Short', 'Too much'].includes(c.cell.raw)) {
              c.cell.styles.textColor = [168, 15, 40];
              c.cell.styles.fontStyle = 'bold';
            }
          },
        });
        y = p.lastAutoTable.finalY + 6;
      } else if (e.tagName === 'UL') [...e.children].forEach((l) => line('• ' + T(l.textContent)));
      else line(T(e.textContent));
    }
    const n = p.getNumberOfPages();
    for (let i = 1; i <= n; i++) {
      p.setPage(i);
      p.setFont('helvetica', 'normal');
      p.setFontSize(8.5);
      p.setTextColor(...mut);
      p.text('FarmX Labs Private Limited', 10, 289);
      p.text(`${i} of ${n}`, 200, 289, { align: 'right' });
    }
    return p.output('blob');
  }
  async function savePdf(title, date, n) {
    toast('Making the PDF');
    let b;
    try {
      b = await pdfOf(title, date);
    } catch (e) {
      console.error(e);
      return toast('The PDF could not be made. Check the internet connection');
    }
    if (window.claude) {
      const s = await saver();
      if (!s) return toast('Downloads are not available in this view. Open the page in Claude and try again');
      try {
        await s.save({ filename: n, data: b });
        toast('PDF saved');
      } catch (e) {
        toast(refused(e) ? 'Download cancelled' : 'The PDF could not be saved here');
      }
    } else {
      byLink(n, b);
      toast('PDF downloaded');
    }
  }
  const csv = (r) =>
    r
      .map((a) =>
        a
          .map((c) => {
            c = String(c ?? '');
            if (/^[=+\-@]/.test(c) && isNaN(c)) c = "'" + c;
            return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c;
          })
          .join(','),
      )
      .join('\n');
  function rCSV(t) {
    const o = [];
    let r = [''],
      q = false;
    t = t.replace(/^\ufeff/, '').replace(/\r/g, '');
    const sep = (t.split('\n')[0].match(/\t/g) || []).length
      ? '\t'
      : (t.split('\n')[0].match(/;/g) || []).length > (t.split('\n')[0].match(/,/g) || []).length
        ? ';'
        : ',';
    for (let i = 0; i < t.length; i++) {
      const c = t[i];
      if (q) {
        if (c === '"') {
          if (t[i + 1] === '"') {
            r[r.length - 1] += '"';
            i++;
          } else q = false;
        } else r[r.length - 1] += c;
      } else if (c === '"') q = true;
      else if (c === sep) r.push('');
      else if (c === '\n') {
        o.push(r);
        r = [''];
      } else r[r.length - 1] += c;
    }
    if (r.length > 1 || r[0]) o.push(r);
    return o.map((a) => a.map((c) => c.trim())).filter((a) => a.some((c) => c));
  }
  let tt;
  function toast(m) {
    const t = $('toast');
    t.textContent = m;
    t.hidden = false;
    clearTimeout(tt);
    tt = setTimeout(() => (t.hidden = true), 3600);
  }
  function prtFill(title, body, date) {
    $('prt').innerHTML =
      `<div class="ph"><img src="${$('logo').src}" alt="FarmX Labs"><div><h1>${esc(title)}</h1><p>${dt(date || today())}${D.user ? ' · ' + esc(D.user) : ''}</p></div></div>${body}<p class="pf">FarmX Labs Private Limited</p>`;
  }
  function printDoc(title, body, date) {
    prtFill(title, body, date);
    const n = title.replace(/[^\p{L}\p{N} ._-]/gu, '') + '.pdf';
    if (window.fxd?.pdf) window.fxd.pdf(n).then((r) => r && toast(r));
    else savePdf(title, date, n);
  }
  let PFU = '';
  const pickFor = (u, a, cb) => {
    PFU = u;
    pickFile(a, cb);
  };
  function pickFile(accept, cb) {
    const i = $('file');
    i.accept = accept;
    i.dataset.use = PFU;
    PFU = '';
    i.value = '';
    i.onchange = () => {
      const f = i.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => cb(String(r.result), f.name);
      r.onerror = () => toast('That file could not be read');
      r.readAsText(f);
    };
    i.click();
  }
  /* ingredient photos: FarmX pictures; ingredients without their own use a recoloured one, grains and oils an icon */
  const PHO = {
    maize: 'maize',
    brice: 'brice',
    ddgs: 'ddgs',
    rddgs: 'rddgs',
    mgm: 'mgm',
    sbm46: 'sbm',
    sbm44: 'sbm',
    sfm: 'sfm',
    rsm: 'rsm',
    mbm: 'mbm',
    pbm: 'mbm',
    blood: 'blood',
    sg: 'sg',
    wheat: 'wwheat',
    sorghum: 'wsorghum',
    bajra: 'wbajra',
    ricepol: 'wtub',
    dorb: 'wclay ph-dorb9',
    wbran: 'wbran',
    ffsb: 'wffsb',
    gnc: 'wgnc',
    csm: 'wcsm',
    guar: 'guar',
    sesame: 'wsesame',
    fish: 'wfish',
    soyoil: 'wsoyoil',
    rbo: 'wrbo',
    palm: 'wpalm',
    lime: 'wlime',
    shell: 'wshell',
    stone: 'wstone',
    dcp: 'wdcp',
    mcp: 'wdcp',
    salt: 'wsalt',
    soda: 'wsoda',
    lyshcl: 'wlys',
    lyss: 'wtub',
    met: 'wmet',
    thr: 'wthr',
    val: 'wsoda',
    arg: 'wdcp',
    ile: 'wthr',
    trp: 'wlys',
    vitpx: 'p_fxa1',
    tmpx: 'p_fxa4',
    choline: 'p_gchol',
    adbind: 'p_fxd3',
    adphy: 'p_fxd1',
    adxyl: 'p_fxd2',
    adprob: 'p_prob',
    adacid: 'p_gacid',
    adanti: 'p_ganti',
    ademul: 'p_gemul',
    adbeta: 'p_beta',
    adpig: 'p_gpig',
    adcocc: 'p_gcocc',
    mypmx: 'p_gown',
    lc27: 'whem',
    other: 'wlime',
  };
  /* photos that show the raw crop or a look-alike and not the product itself */
  const PCR =
    'Unsplash (Hetc Foods: sorghum; Mick Haupt: shells) and Pexels, photo numbers ' +
    [
      54084, 18275951, 10111745, 30536276, 36187110, 30688175, 36063252, 31275834, 3693296, 36346846, 8108249, 7110136,
      12625114, 10994727, 6104931, 6086301, 4725728, 11350102, 13013813, 7788364, 7222324,
    ].join(', ');
  const CP = 'a FarmX concept pack, not the product you buy',
    PL = 'a similar-looking powder, not the product',
    PN = {
      guar: 'an illustration of roasted korma granules',
      gnc: 'raw groundnuts, not the cake',
      csm: 'cotton, not the meal',
      sesame: 'whole sesame seed, not the cake',
      ffsb: 'whole soybeans',
      fish: 'dried fish, not the meal',
      bajra: 'mixed millet seed',
      soyoil: 'a clear vegetable oil',
      rbo: 'a golden vegetable oil',
      palm: 'vegetable oil tinted to palm oil colour',
      shell: 'whole sea shells',
      wbran: 'cereal flakes tinted to bran colour',
      lc27: 'birds eating finished feed',
      pbm: 'meat and bone meal',
      ...Object.fromEntries(
        'ricepol dorb lime stone dcp mcp soda lyshcl lyss met thr val arg ile trp vitpx tmpx choline other '
          .trim()
          .split(' ')
          .map((k) => [k, PL]),
      ),
      ...Object.fromEntries(
        'vitpx tmpx choline adbind adphy adxyl adprob adacid adanti ademul adbeta adpig adcocc mypmx'
          .split(' ')
          .map((k) => [k, CP]),
      ),
    };
  const GI = {
    'Oil & fat': '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>',
    Cereal:
      '<path d="M12 21V9M12 9c-3 0-4-2-4-5 3 0 4 2 4 5zM12 9c3 0 4-2 4-5-3 0-4 2-4 5zM12 15c-3 0-5-1-5-4 3 0 5 1 5 4zM12 15c3 0 5-1 5-4-3 0-5 1-5 4z"/>',
  };
  const pic = (id, c = '') =>
    PHO[id]
      ? `<i class="ph ph-${PHO[id]} ${c}" role="img" aria-label="${esc(L[id]?.n)}"></i>`
      : `<i class="ph none ${c}" aria-hidden="true">${SVG(GI[L[id]?.g] || '<path d="M5 9h14l-1.5 11h-11zM8 9V5h8v4"/>')}</i>`;
  const pills = (v, ks) =>
    `<span class="pl">${ks.map((k) => (v[k] ? `<i class="p-${k}">${{ me: fx(v.me, 0) + ' kcal', cp: fx(v.cp, 1) + '% protein', lys: fx(v.lys) + '% lysine', ca: fx(v.ca, 1) + '% calcium', avp: fx(v.avp) + '% avail. P', na: fx(v.na, 1) + '% sodium', met: fx(v.met) + '% methionine', thr: fx(v.thr, 1) + '% threonine', val: fx(v.val, 1) + '% valine', trp: fx(v.trp) + '% tryptophan', arg: fx(v.arg) + '% arginine', ile: fx(v.ile) + '% isoleucine' }[k]}</i>` : '')).join('')}</span>`;
  const topN = (g) => {
    const v = g.v;
    if (g.g === 'Mineral') return ['ca', 'avp', 'na'];
    if (g.g === 'Amino acid') {
      return AA.filter((k) => k !== 'mc' && v[k] > 20);
    }
    return ['me', 'cp', 'lys'];
  };
  const ring = (v, m, l, t, c, lo) => {
    const p = Math.max(0, Math.min(1, m ? v / m : 0)),
      R = 25,
      C = 2 * Math.PI * R;
    return `<div class="rg${lo ? ' lo' : ''}"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="${R}"/><circle class="${c}" cx="32" cy="32" r="${R}" stroke-dasharray="${C * p} ${C}" transform="rotate(-90 32 32)"/></svg><b>${l}</b><span>${t}</span></div>`;
  };
  const gauge = (s, l, sub) => {
    const n = 56,
      cx = 160,
      cy = 152,
      a = (i) => Math.PI * (1 - i / (n - 1)),
      q = s / 100,
      ka = Math.PI * (1 - q);
    return `<div class="gg"><svg viewBox="0 0 320 172" role="img" aria-label="${l} ${Math.round(s)} out of 100">${Array.from(
      { length: n },
      (_, i) => {
        const t = a(i),
          on = i / (n - 1) <= q;
        return `<line x1="${(cx + 118 * Math.cos(t)).toFixed(1)}" y1="${(cy - 118 * Math.sin(t)).toFixed(1)}" x2="${(cx + 138 * Math.cos(t)).toFixed(1)}" y2="${(cy - 138 * Math.sin(t)).toFixed(1)}" ${on ? '' : 'class="of"'}/>`;
      },
    ).join(
      '',
    )}<circle cx="${(cx + 128 * Math.cos(ka)).toFixed(1)}" cy="${(cy - 128 * Math.sin(ka)).toFixed(1)}" r="13"/><circle class="k" cx="${(cx + 128 * Math.cos(ka)).toFixed(1)}" cy="${(cy - 128 * Math.sin(ka)).toFixed(1)}" r="5"/></svg><div><b>${Math.round(s)}</b><span>${l}</span></div></div>${sub ? `<p>${sub}</p>` : ''}`;
  };
  const M = {},
    A = {};
  A.cpy = () =>
    navigator.clipboard
      .writeText(U.txt[1])
      .then(() => toast('Copied'))
      .catch(() => toast('Select the text and copy it'));
  let DLG = null;

