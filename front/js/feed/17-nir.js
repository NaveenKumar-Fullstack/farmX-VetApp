  /* ===== NIR ===== */
  const PRE = [
    ['snvd', 'Scatter correction + slope'],
    ['snv', 'Scatter correction (SNV)'],
    ['d1', 'Slope (first derivative)'],
    ['none', 'None'],
  ];
  const parseSpec = (t, ref) => {
    const R = rCSV(t),
      h = R[0] || [],
      st = ref ? 2 : 1,
      wl = h.slice(st).map(Number);
    if (wl.length < 10 || wl.some((v) => !isFinite(v)))
      return {
        e: `The first row must be: sample${ref ? ', lab value' : ''}, then one column per wavelength. At least 10 wavelengths.`,
      };
    const rows = R.slice(1).filter((r) => r.length >= wl.length + st),
      X = rows.map((r) => r.slice(st, st + wl.length).map(Number)),
      y = ref ? rows.map((r) => +r[1]) : null;
    if (X.some((r) => r.some((v) => !isFinite(v))) || y?.some((v) => !isFinite(v)))
      return { e: 'Some cells are not numbers. Fill or remove those samples.' };
    return { wl, id: rows.map((r) => r[0]), X, y };
  };
  M.nir = () => {
    const S = U.sp,
      m = D.models[U.mi ?? 0];
    return page(
      'NIR',
      'Build a calibration from your own spectra and lab results, check it on samples it has not seen, then read new samples.',
      `<div class="two">${card(
        '1. Build a calibration',
        `<div class="fr">${sfld('Ingredient', 'u.ni', ingOpts())}${sfld(
          'Nutrient to predict',
          'u.nk',
          ATL.filter((a) => !['Mycotoxins', 'Vitamins', 'Trace minerals', 'Contaminants'].includes(a[0])).flatMap((a) =>
            a[1].map((p) => [p[0], p[1]]),
          ),
        )}${sfld('Pre-treatment', 'u.np', PRE)}</div><p class="m">CSV layout: sample name, lab value, then one column per wavelength.</p><div class="act">${btn('Load spectra with lab values', 'spIn', 'p')}${btn('Use practice data', 'spDemo')}</div>${S?.e ? `<div class="note bad">${S.e}</div>` : ''}${S?.m ? nirRes(S.m) : ''}`,
      )}
 <div>${card(
   '2. Read new samples',
   D.models.length
     ? `${sfld(
         'Calibration',
         'u.mi',
         D.models.map((m, i) => [i, m.name]),
         { t: 'n' },
       )}<p class="m">${m ? `Typical error on unseen samples ±${fk(m.acc.rmse * 1.96)} ${PR[m.k].u} (95%).` : ''}</p><div class="act">${btn('Load spectra to read', 'spRead', 'p')}${btn('Delete calibration', 'spDel')}</div>${
         U.sr
           ? tbl(
               ['Sample', 'Reading', 'Range', 'Check', 'Lot'],
               U.sr.map((r, i) => [
                 esc(r.id),
                 fk(r.y) + ' ' + PR[r.k].u,
                 fk(r.y - r.e) + ' to ' + fk(r.y + r.e),
                 r.out ? tag('lo', 'Unlike the calibration samples') : tag('ok', 'Good'),
                 r.done
                   ? 'Saved'
                   : `<select class="f" data-b="u.sr.${i}.lot" data-t="s" aria-label="Save to lot"><option value="">Save to…</option>${D.lots
                       .filter((l) => l.ing === r.ing)
                       .map((l) => `<option value="${l.id}">${esc(l.no || dt(l.date))}</option>`)
                       .join('')}</select>`,
               ]),
             )
           : ''
       }<h3>Slope and bias correction</h3><p class="m">After an instrument service or on a second instrument, scan 5 or more samples with known lab values.</p>${m ? `<p class="m">Now: slope ${fx(m.sl ?? 1, 3)}, bias ${fx(m.bi ?? 0, 3)}.</p>` : ''}<textarea class="f" data-b="u.sbt" data-t="s" rows="3" placeholder="NIR reading, lab value – one pair per line">${esc(U.sbt || '')}</textarea><div class="act">${btn('Apply correction', 'spSB')}</div>`
     : '<p class="m">Save a calibration first.</p>',
 )}
 ${card('Bluetooth instrument', `<p class="m" id="btm">${esc(U.btm || 'For instruments that send readings as text. Many NIR makers use a private format and need their own software; export a CSV from it and load it here.')}</p><div class="act">${btn('Connect instrument', 'bt')}</div>${U.btr ? `<textarea class="f" data-b="u.btr" data-t="s" rows="4">${esc(U.btr)}</textarea><div class="act">${btn('Put these results in a new lot', 'btLot')}</div>` : ''}`)}</div></div>`,
    );
  };
  function nirRes(m) {
    const a = m.acc;
    return (
      stats([
        stat('R² on unseen samples', fx(a.r2, 3)),
        stat('Error (RMSEP)', fk(a.rmse), PR[m.k].u),
        stat(
          'RPD',
          fx(a.rpd, 1),
          a.rpd >= 3 ? 'good for routine use' : a.rpd >= 2 ? 'rough screening only' : 'not usable yet',
        ),
        stat('Bias', fx(a.bias, 3)),
      ]) +
      `<h3>Lab value against NIR reading, unseen samples</h3>${chart(
        [
          { n: 'Sample', p: m.pts.map((p) => [p[0], p[1], `${p[2]}: lab ${fk(p[0])}, NIR ${fk(p[1])}`]), dots: 1 },
          {
            n: 'Perfect match',
            p: [Math.min(...m.pts.map((p) => p[0])), Math.max(...m.pts.map((p) => p[0]))].map((v) => [
              v,
              v,
              'Perfect match line',
            ]),
            nd: 1,
          },
        ],
        { xl: 'Lab value, ' + PR[m.k].u, al: 'Lab against NIR' },
      )}<h3>Sample map</h3>${chart([{ n: 'Sample', p: m.pc.s.map((p, i) => [p[0], p[1], m.ids[i] + (m.outs.includes(i) ? ' – unusual' : '')]).filter((p, i) => !m.outs.includes(i)), dots: 1, c: 1 }, ...(m.outs.length ? [{ n: 'Unusual', p: m.outs.map((i) => [...m.pc.s[i], m.ids[i] + ' – unusual']), dots: 1, c: 0 }] : [])], { xl: `Main difference (${fx(m.pc.ex[0] * 100, 0)}% of variation)`, al: 'Sample map' })}<p class="m">${m.n} samples: ${m.nt} to build, ${m.n - m.nt} kept aside to test. ${m.A} factors, chosen by cross-validation. ${m.outs.length ? m.outs.length + ' unusual samples: check them for adulteration or scanning errors.' : ''} ${m.n < 60 ? 'With fewer than about 60 samples, treat this as a trial calibration.' : ''}</p><div class="act">${btn('Save this calibration', 'spSave', 'p')}</div>`
    );
  }
  function buildCal(d) {
    if (d.e) return { e: d.e };
    const n = d.X.length;
    if (n < 20) return { e: `${n} samples found. At least 20 are needed, and 100 or more is better.` };
    const pt = U.np || 'snvd',
      X = pre(d.X, pt),
      o = d.y
        .map((v, i) => [v, i])
        .sort((a, b) => a[0] - b[0])
        .map((a) => a[1]),
      te = o.filter((_, i) => i % 4 === 2),
      tr = o.filter((_, i) => i % 4 !== 2),
      sh = tr
        .map((v, i) => [(i * 7919) % tr.length, v])
        .sort((a, b) => a[0] - b[0])
        .map((a) => a[1]),
      cv = plsCV(
        sh.map((i) => X[i]),
        sh.map((i) => d.y[i]),
        12,
      ),
      t = pls(
        sh.map((i) => X[i]),
        sh.map((i) => d.y[i]),
        cv.A,
      ),
      P = te.map((i) => plsP(t, X[i]).y),
      pc = pca2(X),
      full = pls(X, d.y, cv.A),
      outs = X.map((x, i) => (plsP(t, x).out ? i : -1)).filter((i) => i >= 0);
    return {
      m: {
        pt,
        wl: d.wl,
        k: U.nk || 'cp',
        ing: U.ni || 'sbm46',
        A: cv.A,
        n,
        nt: tr.length,
        acc: accuracy(
          P,
          te.map((i) => d.y[i]),
        ),
        pts: te.map((i, j) => [d.y[i], P[j], d.id[i]]),
        pc,
        ids: d.id,
        outs,
        mod: full,
      },
    };
  }
  A.spIn = () =>
    pickFor('spIn', '.csv,.txt', (t) => {
      U.sp = buildCal(parseSpec(t, 1));
      render();
    });
  A.spDemo = () => {
    let s = 11;
    const u = () => (s = (s * 16807) % 2147483647) / 2147483647,
      g = (x, c, w) => Math.exp(-(((x - c) / w) ** 2)),
      wl = Array.from({ length: 120 }, (_, i) => 1100 + i * 12),
      X = [],
      y = [],
      id = [];
    for (let i = 0; i < 90; i++) {
      const cp = 42 + 8 * u(),
        mo = 9 + 5 * u(),
        fat = 1 + 2 * u(),
        sc = 0.85 + 0.3 * u(),
        of = 0.1 * u();
      id.push('P' + (i + 1));
      y.push(+(cp + 0.5 * (u() - 0.5)).toFixed(2));
      X.push(
        wl.map(
          (w) =>
            of +
            sc *
              (0.3 +
                0.0002 * (w - 1100) +
                cp * 0.006 * g(w, 2180, 40) +
                cp * 0.004 * g(w, 1510, 45) +
                mo * 0.02 * g(w, 1940, 35) +
                mo * 0.01 * g(w, 1450, 40) +
                fat * 0.02 * g(w, 1725, 20)) +
            0.001 * (u() - 0.5),
        ),
      );
    }
    U.nk = 'cp';
    U.ni = 'sbm46';
    U.sp = buildCal({ wl, id, X, y });
    if (U.sp.m) U.sp.m.demo = 1;
    toast('Practice data loaded. These spectra are simulated, not real samples.');
  };
  A.spSave = () => {
    const m = U.sp.m,
      { pc, pts, ids, outs, ...k } = m;
    D.models.push({
      ...k,
      name: `${m.demo ? 'PRACTICE – ' : ''}${L[m.ing].n}, ${PR[m.k].n.toLowerCase()}`,
      at: today(),
      sl: 1,
      bi: 0,
    });
    U.mi = D.models.length - 1;
    log('Saved NIR calibration for ' + L[m.ing].n);
    toast('Calibration saved');
  };
  A.spDel = () =>
    ask(
      'Delete this calibration?',
      'You would need the original spectra to build it again.',
      'Delete calibration',
      () => {
        D.models.splice(U.mi ?? 0, 1);
        U.mi = 0;
        U.sr = null;
      },
    );
  A.spRead = () =>
    pickFor('spRead', '.csv,.txt', (t) => {
      const m = D.models[U.mi ?? 0],
        d = parseSpec(t);
      if (d.e) {
        toast(d.e);
        return;
      }
      if (d.wl.length !== m.wl.length || Math.abs(d.wl[0] - m.wl[0]) > 1 || Math.abs(last(d.wl) - last(m.wl)) > 1) {
        toast('These spectra use different wavelengths from the calibration');
        return;
      }
      U.sr = pre(d.X, m.pt).map((x, i) => {
        const p = plsP(m.mod, x);
        return {
          id: d.id[i],
          k: m.k,
          ing: m.ing,
          y: p.y * (m.sl ?? 1) + (m.bi ?? 0),
          e: m.acc.rmse * 1.96,
          out: p.out,
          demo: m.demo,
        };
      });
      render();
    });
  function spLot(i) {
    const r = U.sr[i],
      l = D.lots.find((q) => q.id === r.lot);
    if (!l) return;
    if (r.demo) {
      r.lot = '';
      toast('This is the practice calibration. Its readings cannot be saved to a real lot.');
      return;
    }
    if (l.res[r.k]?.kind === 'Measured') {
      r.lot = '';
      toast('This lot already has a measured ' + PR[r.k].n.toLowerCase() + '. Measured values are kept.');
      return;
    }
    l.res[r.k] = {
      v: +r.y.toFixed(3),
      sd: +(r.e / 1.96).toFixed(3),
      m: 'NIR',
      n: 1,
      date: today(),
      kind: 'NIR predicted',
    };
    r.done = 1;
    toast('Saved as an NIR prediction');
  }
  const pairs = (t) =>
    String(t || '')
      .split('\n')
      .map((l) =>
        l
          .split(/[,;\t ]+/)
          .filter(Boolean)
          .map(Number),
      )
      .filter((a) => a.length >= 2 && a.every(isFinite));
  A.spSB = () => {
    const p = pairs(U.sbt),
      m = D.models[U.mi ?? 0];
    if (p.length < 5) return toast('Enter at least 5 pairs');
    const a = accuracy(
        p.map((x) => x[0]),
        p.map((x) => x[1]),
      ),
      b = mean(p.map((x) => x[1])) - a.slope * mean(p.map((x) => x[0]));
    if (a.r2 < 0.7)
      return toast(
        'The pairs do not follow each other closely enough (R² ' + fx(a.r2) + '). Rescan before correcting.',
      );
    m.bi = (m.bi ?? 0) * a.slope + b;
    m.sl = (m.sl ?? 1) * a.slope;
    U.sbt = '';
    log('Slope and bias correction on ' + m.name);
    toast('Correction applied');
  };
  const NUS = '6e400001-b5a3-f393-e0a9-e50e24dcca9e';
  A.bt = async () => {
    const say = (m) => {
      U.btm = m;
      if ($('btm')) $('btm').textContent = m;
    };
    if (!navigator.bluetooth)
      return say('Bluetooth is not available here. It needs the installed desktop program and a Bluetooth adapter.');
    try {
      say('Looking for instruments…');
      const d = await navigator.bluetooth.requestDevice({ acceptAllDevices: true, optionalServices: [NUS, 0xffe0] });
      say('Connecting…');
      const s = await d.gatt.connect();
      let ok = 0;
      const dec = new TextDecoder();
      for (const u of [NUS, 0xffe0]) {
        let v;
        try {
          v = await s.getPrimaryService(u);
        } catch (_) {
          continue;
        }
        for (const c of await v.getCharacteristics())
          if (c.properties.notify || c.properties.indicate) {
            await c.startNotifications();
            ok++;
            let t;
            c.addEventListener('characteristicvaluechanged', (e) => {
              U.btr = (U.btr || '') + dec.decode(e.target.value, { stream: true });
              clearTimeout(t);
              t = setTimeout(() => {
                if (U.p === 'nir') render();
              }, 500);
            });
          }
      }
      if (!ok) {
        s.disconnect();
        return say(
          `${d.name || 'This device'} connected but does not send text. Export a CSV from its own software and load it here.`,
        );
      }
      say(`${d.name || 'Instrument'} connected. Scan a sample.`);
    } catch (e) {
      say(
        e.name === 'NotFoundError'
          ? 'No instrument chosen.'
          : /polic|permission|secure/i.test(e.message)
            ? 'Bluetooth is blocked inside Claude. Use the installed desktop program.'
            : 'Could not connect: ' + e.message,
      );
    }
  };
  A.btLot = () => {
    const o = parseLab(U.btr);
    if (!Object.keys(o).length) return toast('No nutrient names found in the reading');
    A.lotNew(U.ni || 'maize');
    const l = last(D.lots);
    for (const k in o) l.res[k] = { v: o[k], m: 'NIR', n: 1, date: today(), kind: 'NIR predicted' };
    U.btr = '';
  };
