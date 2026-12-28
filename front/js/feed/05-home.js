  /* ===== HOME ===== */
  const ROLES = {
    farm: ['Farmer', ['home', 'form', 'need', 'flock', 'profit', 'safe', 'copi']],
    nut: [
      'Nutritionist',
      ['home', 'form', 'need', 'ing', 'lots', 'plan', 'premix', 'buy', 'flock', 'profit', 'safe', 'res', 'copi'],
    ],
    mill: ['Feed mill', ['home', 'lots', 'form', 'plan', 'premix', 'buy', 'mill', 'safe', 'copi']],
    lab: ['Laboratory', ['home', 'ing', 'lots', 'nir', 'bio', 'safe', 'res', 'copi']],
    vet: ['Veterinarian', ['home', 'flock', 'need', 'form', 'safe', 'copi']],
    sup: ['Raw material supplier', ['home', 'ing', 'lots', 'buy', 'safe']],
    mgt: ['Management', ['home', 'flock', 'profit', 'buy', 'mill', 'copi']],
  };
  const FLOW = ['home', 'check', 'need', 'ing', 'premix', 'form', 'plan'],
    NAV = [
      ['home', 'Home', ''],
      ['check', 'Formula check', ''],
      ['need', 'Nutrient needs', ''],
      ['ing', 'Ingredients and lots', ''],
      ['premix', 'Premix', ''],
      ['form', 'Optimise', ''],
      ['plan', 'Feed plan', ''],
      ['nir', 'NIR', 'Spectra'],
      ['bio', 'Digestibility', 'BioValue'],
      ['buy', 'Buying', 'Opens FarmX marketplace'],
      ['mill', 'Mill', 'Batches and stock'],
      ['flock', 'Flocks', 'Twin'],
      ['profit', 'Profit', 'Margin over feed'],
      ['safe', 'Safety', 'Toxins and limits'],
      ['res', 'Research', 'Trials and models'],
      ['copi', 'Copilot', 'Explains your data'],
    ];
  function alerts() {
    const o = [];
    D.lots.forEach((l, i) => {
      const g = L[l.ing];
      if (!g) return;
      if (l.status === 'On hold')
        o.push(['hi', `${g.n}, lot ${l.no || 'without number'}: on hold`, 'lot:' + i, 'Open lot']);
      TOX.forEach((k) => {
        if (l.status !== 'Rejected' && l.res[k] && D.lim[k] != null && l.res[k].v > D.lim[k])
          o.push([
            'lo',
            `${g.n}, lot ${l.no}: ${PR[k].n} ${fk(l.res[k].v)} ppb, over the feed limit of ${D.lim[k]}`,
            'lot:' + i,
            'Open lot',
          ]);
      });
    });
    D.forms.forEach((f, i) => {
      const s = shorts(f);
      if (s.length)
        o.push([
          'lo',
          `${f.name}: short of ${s.map((k) => N[k].n.toLowerCase()).join(', ')}`,
          'openf:' + i,
          'Open formula',
        ]);
      if (f.status === 'Sent for approval') o.push(['hi', f.name + ': waiting for approval', 'openf:' + i, 'Review']);
    });
    const u = dailyUse();
    for (const id in u)
      if (u[id] > 0 && D.stock[id] != null && D.stock[id] / u[id] < 3)
        o.push(['hi', `${L[id]?.n}: stock lasts ${fx(D.stock[id] / u[id], 1)} days`, 'go:mill', 'See stock']);
    D.flocks.forEach((fl, i) => {
      const r = last(fl.recs);
      if (!r) return;
      const c = flockCalc(fl, r);
      if (c.em < c.tem * 0.96)
        o.push([
          'lo',
          `${fl.name}: egg mass ${fx(c.em, 1)} g against a target of ${fx(c.tem, 1)} g`,
          'openfl:' + i,
          'Open flock',
        ]);
    });
    return o;
  }
  A.mixGo = () => {
    const x = readMix(U.mixT);
    if (!x.rows.length) {
      U.mixM = 'Nothing found. Type a name and a weight, such as “maize 545, soya 210”.';
      return;
    }
    const b = D.forms[U.f] || D.forms[0],
      f = newForm({
        name: 'Quick mix ' + (D.forms.filter((q) => q.name.startsWith('Quick mix')).length + 1),
        sp: b.sp,
        breed: b.breed,
        phase: b.phase,
        eat: b.eat,
        phy: b.phy,
        tgt: JSON.parse(JSON.stringify(b.tgt)),
        rows: x.rows,
        at: Date.now(),
      });
    D.forms.push(f);
    U.f = D.forms.length - 1;
    f.un = x.miss.map((n) => ({ nm: n, kg: null }));
    f.typ = 1;
    fcSnap(f);
    U.p = 'check';
    U.top = 1;
    U.mixT = '';
    U.mixM = x.miss.length ? 'Not found: ' + x.miss.join(', ') + '. Choose what they are in the formula check.' : '';
    log('Added ' + f.name);
    toast(f.name + ' added' + (x.miss.length ? '. Not found: ' + x.miss.join(', ') : ''));
  };
  A.clearEx = () => {
    ask(
      'Clear the examples?',
      'The example formulas, lots, flock, stock and trial are removed. Anything you added yourself stays.',
      'Clear examples',
      () => {
        clearEx();
        log('Cleared the examples');
      },
    );
  };
