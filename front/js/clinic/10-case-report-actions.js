  /* ---------- actions ---------- */
  const newC = (o) => {
    const c = mkc(o);
    c.no = nextNo(0, 'CR');
    S.cr.push(c);
    U.cq = '';
    U.sg = SG[0][0];
    U.ls = PG[0][0];
    go('cr', c.id);
    return c;
  };
  A.cnew = () => {
    const e = S.cr.find((c) => !c.sign && !c.farm && !c.cp && !Object.keys(c.sg).length);
    e ? go('cr', e.id) : newC({});
  };
  A.cnewFor = (f) => newC({ farm: f });
  A.repstop = () => {
    ctl?.abort();
    U.rz = 0;
    render();
  };
  A.mdl = () => {
    const f = mF();
    if (!f) return toast('The model report needs a laying flock on your farm list');
    const m = modelR(f, Date.now()),
      kv = (l) =>
        `<table>${l.map((r) => `<tr><td>${esc(r[0])}</td><td style="white-space:normal;text-align:left">${esc(dateR(r[1]) === r[1] ? fd(r[1]) : r[1])}</td></tr>`).join('')}</table>`;
    $('dT').textContent = 'Model production report';
    $('dX').textContent = 'Close';
    $('dB').innerHTML =
      `<p class="hint" style="margin:0 0 10px">Example figures. Keep the same row names in your own file and every field fills.</p><div class="act" style="margin:0 0 14px"><button class="b p" data-a="mdlopen">Open the filled case</button><button class="b" data-a="mdlsave">Save as CSV</button></div>${kv(m.top)}<h3>Daily record</h3><div class="scroll"><table><tr>${m.day[0].map((x) => `<th>${esc(x)}</th>`).join('')}</tr>${m.day
        .slice(1)
        .map((r) => `<tr>${r.map((x, i) => `<td>${esc(i ? x : fd1(x))}</td>`).join('')}</tr>`)
        .join('')}</table></div><h3>Health and advice</h3>${kv(m.end)}`;
    if (!dlg.open) dlg.showModal();
  };
  A.mdlopen = () => {
    const c = S.cr.find((x) => x.mdl && !x.sign) || mkModel();
    dlg.close();
    if (!c) return;
    c.step = 1;
    U.sg = 'sign-ent';
    U.ls = 'pm-dig';
    go('cr', c.id);
  };
  A.mdlsave = async () => {
    const f = mF(),
      dl = await cap('downloads');
    dlg.close();
    if (!f) return;
    if (!dl) return toast('Saving works when this page is open in Claude');
    try {
      await dl.save({
        filename: 'FarmX-model-production-report.csv',
        data: new Blob([modelC(modelR(f, Date.now()))], { type: 'text/csv' }),
      });
      toast('Model report saved');
    } catch (e) {
      toast(e?.code === 'declined' ? 'Download cancelled' : 'The file could not be saved here');
    }
  };
  A.cstep = (i) => {
    D().step = +i;
    U.cq = '';
    U.top = 1;
    render();
  };
  A.cset = (x) => {
    const [k, v] = x.split(':');
    D()[k] = v;
    render();
  };
  A.cgrp = (x) => {
    const i = x.indexOf(':');
    U[x.slice(0, i)] = x.slice(i + 1);
    render();
  };
  A.ctile = (x) => {
    const i = x.indexOf(':'),
      q = x.slice(0, i),
      k = x.slice(i + 1),
      o = D()[q],
      s = ((o[k] || 0) + 1) % 4;
    s ? (o[k] = s) : delete o[k];
    render();
  };
  A.ctog = (x) => {
    const c = D(),
      i = x.lastIndexOf(':'),
      k = x.slice(0, i),
      n = +x.slice(i + 1);
    if (k === 'snd') {
      const v = SOUND[n];
      c.snd = c.snd === v ? '' : v;
      return render();
    }
    const [l, a] = k.startsWith('rec~')
        ? [Object.entries(RECS).find((e) => slug(e[0]) === k.slice(4))[1], c.rec]
        : k === 'ev'
          ? [EVENTS, c.ev]
          : [BEHAV, c.beh],
      v = l[n],
      j = a.indexOf(v);
    j < 0 ? a.push(v) : a.splice(j, 1);
    render();
  };
  A.cscore = (x) => {
    const [k, i] = x.split(':'),
      s = D().sc;
    s[k] = s[k] === +i ? null : +i;
    render();
  };
  A.cgut = (x) => {
    const [k, i] = x.split(':'),
      g = (D().sc.gut ??= {});
    if (g[k] === +i) delete g[k];
    else g[k] = +i;
    render();
  };
  A.cdx = (x) => {
    D().dx = x;
    render();
  };
  A.csm = () => {
    D().sm.push({ t: STYPES[0], test: TESTS[0], lab: LABS[0] });
    render();
  };
  A.csmx = (i) => {
    D().sm.splice(+i, 1);
    render();
  };
  A.cphx = (i) => {
    D().ph.splice(+i, 1);
    render();
  };
  async function addPhotos(fs) {
    const c = D();
    for (const f of fs) {
      if (c.ph.length >= 6) break;
      try {
        c.ph.push(await shrink(f, 640, 0.7, 1));
      } catch (e) {
        toast('That picture could not be opened');
      }
    }
    render();
  }
  A.crx = () => {
    const c = D(),
      e = S.rx.find((r) => r.src === c.id);
    if (e) return go(e.sign ? 'send' : 'rx', e.id);
    const r = mk({ farm: c.farm, dx: c.dx });
    r.no = nextNo(0, 'RX');
    r.src = c.id;
    S.rx.push(r);
    go('rx', r.id);
  };
  A.cvx = () => {
    const c = D(),
      e = curV(c.farm) || S.vx.find((d) => d.farm === c.farm);
    if (e) return go('vx', e.id);
    newV({ farm: c.farm, link: c.no });
  };
  /* live refresh while typing in the case report */
  function liveC() {
    const c = D();
    if ($('ck')) $('ck').innerHTML = ckH(c);
    if ($('sb')) $('sb').disabled = !clear(c);
    if ($('mb')) $('mb').innerHTML = mchart(c);
    if ($('pf')) $('pf').innerHTML = perf(c);
    if ($('cs')) $('cs').innerHTML = csum(c);
    if ($('bur'))
      $('bur').textContent = burT(n0(c.sc.bursa) && n0(c.sc.bodyw) ? (n0(c.sc.bursa) / n0(c.sc.bodyw)) * 1000 : 0);
    save();
  }

