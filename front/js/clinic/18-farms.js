  /* ---------- farms ---------- */
  const estF = (t, age, b) => Math.round((interp(STD[stdK(t)].feed, age) * b) / 1000);
  /* flocks without measured figures: feed and water are worked out again as the birds grow */
  const estAll = () => {
    for (const f of S.farms)
      if (f.est) {
        f.fd = Math.max(1, estF(f.type, ageN(f), f.birds));
        f.w = f.fd * 2;
      }
  };
  A.fdlg = (id) => {
    const f =
      id === '+'
        ? {
            n: '',
            sh: '',
            type: 'broiler',
            br: '',
            placed: '',
            docAge: 1,
            birds: '',
            w: '',
            fd: '',
            loc: '',
            ct: [['', '', 'Farm owner']],
          }
        : farm(id);
    U.fe = id;
    M = '';
    $('dT').textContent = id === '+' ? 'New farm' : 'Edit flock';
    $('dX').textContent = 'Cancel';
    $('dB').innerHTML =
      `<form id="ff"><div class="fr">${id === '+' ? `<label class="l">Farm name<input class="f" name="n" required autocomplete="off"></label><label class="l">Owner’s name<input class="f" name="ow" required autocomplete="off"></label><label class="l">Village and district<input class="f" name="loc" autocomplete="off"></label>` : ''}<label class="l">Shed<input class="f" name="sh" value="${esc(f.sh)}" required autocomplete="off"></label><label class="l">Birds<select class="f" name="type" id="ffT">${Object.entries(
        FT,
      )
        .map(([k, t]) => `<option value="${k}" ${k === f.type ? 'selected' : ''}>${t}</option>`)
        .join(
          '',
        )}</select></label><label class="l">Breed<select class="f" name="br" id="ffB">${brO(f.type, f.br)}</select></label><label class="l">Number of birds<input class="f" type="number" min="1" step="1" name="birds" value="${esc(f.birds)}" required></label></div>${id === '+' ? '<p class="hint">KYC will show as not on file until the farmer completes it in FarmX.</p>' : '<p class="hint">Signed documents keep the numbers they were signed with. Draft schedules use the new details.</p>'}<button class="b p big" style="margin-top:14px">Save</button></form>`;
    if (!dlg.open) dlg.showModal();
  };
  const brO = (t, v) =>
    [...new Set([...(v && !BREEDS[t].includes(v) && farm(U.fe)?.type === t ? [v] : []), ...BREEDS[t]])]
      .map((b) => `<option ${b === v ? 'selected' : ''}>${esc(b)}</option>`)
      .join('');
  function saveFarm(fm) {
    const x = Object.fromEntries(new FormData(fm)),
      nw = U.fe === '+',
      f = nw
        ? {
            id: 'f' + code().toLowerCase(),
            n: x.n.trim(),
            loc: x.loc.trim(),
            ct: [['c' + code().toLowerCase(), x.ow.trim(), 'Farm owner']],
            kyc: '',
            placed: iso(new Date()),
            docAge: 1,
            est: 1,
            nop: 1,
          }
        : farm(U.fe),
      b0 = f.birds,
      b1 = Math.round(+x.birds);
    if (f.type !== x.type) f.est = 1;
    else if (!f.est && b0 > 0 && b1 !== b0) {
      f.w = Math.round((f.w * b1) / b0);
      f.fd = Math.round((f.fd * b1) / b0);
    }
    Object.assign(f, { sh: x.sh.trim(), type: x.type, br: x.br, birds: b1 });
    estAll();
    if (nw) {
      S.farms.push(f);
      estAll();
    }
    for (const d of S.vx) if (d.farm === f.id && !d.sign && d.flock) d.flock = flockOf(f);
    const d = D();
    if (nw && d && !d.sign && ['rx', 'vx', 'cr'].includes(U.v) && !d.farm) setF(d, f.id);
    dlg.close();
    render();
    toast(nw ? 'Farm added' : 'Flock updated');
  }
  const setF = (d, id) => {
    d.farm = id;
    if (d.k === 'rx') for (const l of d.items) if (l.from) l.dose = conv(l.from, unit(l), farm(id));
  };

