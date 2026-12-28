  /* ===== SETTINGS ===== */
  A.mkGo = () => {};
  A.mkSet = () => {
    U.p = 'set';
    U.top = 1;
    setTimeout(() => document.querySelector('[data-b=mkt]')?.focus(), 50);
  };
  M.set = () =>
    page(
      'Settings',
      'Your name, the assumptions behind the numbers, and backups.',
      `<div class="two">${card(
        'You',
        `<div class="fr">${fld('Your name', 'user', { t: 's', ph: 'shown on approvals and prints' })}${sfld(
          'Your work',
          'role',
          Object.entries(ROLES).map(([k, v]) => [k, v[0]]),
        )}</div><p class="m">The feed steps always come first. Your work decides which other screens follow, and all screens stay available. The name is typed, not a login, so anyone at this computer can change it.</p>`,
      )}
 ${card('FarmX marketplace', `${fld('Web address that Buying opens', 'mkt', { t: 's', ph: 'https://' })}${mkt() ? '' : '<p class="m">Enter a full web address, such as https://www.example.com.</p>'}<div class="act">${mkt() ? mkA('Test the address', 'b') : ''}</div>`)}</div><div class="two">${card('Backup', `<p class="m">Everything is stored on this computer${window.fxd ? ', with a daily backup kept for 14 days' : ''}. Save a copy elsewhere regularly.</p><div class="act">${btn('Save a backup', 'bkOut', 'p')}${btn('Restore a backup', 'bkIn')}${btn('Bring in FarmX Vet work', 'bkIn')}${window.fxd ? btn('Open data folder', 'bkDir') : ''}</div><h3>Examples</h3><div class="act">${D.ex ? btn('Clear the examples', 'clearEx') : btn('Load the examples again', 'loadEx')}</div>`)}</div>
 <div class="two">${card(
   'Ingredient variation, SD as % of protein',
   `<div class="fr">${Object.keys(D.asm.sd)
     .map((k) => fld(k, 'asm.sd.' + k))
     .join(
       '',
     )}${fld('How closely amino acids follow protein, 0 to 1', 'asm.rho')}</div><p class="m">Used for the 95% safety margin until you have five tested lots of an ingredient.</p>`,
 )}
 <div>${card('Enzyme credit', `<div class="fr">${fld('Phytase, % available P', 'asm.phy')}${fld('Xylanase, kcal/kg', 'asm.xyl')}${fld('Share of xylanase credit kept with phytase, 0 to 1', 'asm.both')}</div><p class="m">Use the figures from your enzyme supplier.</p>`)}${card('Layer needs equation', `<div class="fr">${fld('Upkeep', 'coef.a')}${fld('Upkeep per °C', 'coef.b')}${fld('kcal per g gain', 'coef.g')}${fld('kcal per g egg', 'coef.e')}${fld('mg lysine per g egg', 'coef.lys')}</div>`)}${card('Test prices, ₹', `<div class="fr">${['cp', 'me', 'ca', 'lys', 'met'].map((k) => fld(PR[k].n, 'pcost.' + k, { ph: String(PCOST[k]) })).join('')}</div>`)}</div></div>${card(
   'Where the numbers and photos come from',
   `<div class="dt-src"><p><b>Ingredient values.</b> INRAE-CIRAD-AFZ feed tables, feedtables.com, © INRAE CIRAD AFZ, as fed, with digestible amino acids for poultry. Layers and breeders use the cockerel energy value, broilers the broiler value. Guar meal: Feedipedia. Each ingredient page names its own source.</p><p><b>Bird needs.</b> ${[
     ...new Set(
       Object.values(BR)
         .flat()
         .map((b) => b[1] + ': ' + b[3].split('. ')[0]),
     ),
   ]
     .map(esc)
     .join(
       '; ',
     )}.</p><p><b>Photos.</b> Maize, broken rice, gluten, DDGS, soya, sunflower, rapeseed, meat and bone and blood meal: FarmX posters. Others: ${PCR}. Some show the raw crop or a look-alike; the ingredient page says which.</p></div>`,
 )}`,
    );
  A.bkOut = () => dl(`FarmX backup ${today()}.json`, JSON.stringify({ ...D, clinic: VT().data() }), 'application/json');
  A.bkDir = () => window.fxd.dir();
  A.bkIn = () =>
    pickFor('bkIn', '.json', (t) => {
      let x;
      try {
        x = JSON.parse(t);
      } catch (e) {}
      if (x?.k === 'fxvet' && Array.isArray(x.S?.rx)) {
        ask(
          'Bring in your FarmX Vet work?',
          `It has ${x.S.cr?.length || 0} case reports, ${x.S.vx?.length || 0} vaccine schedules, ${x.S.rx.length} prescriptions and ${x.S.farms?.length || 0} farms. It replaces the clinic part here. Your feed work stays.`,
          'Bring it in',
          () => {
            VT().load(x.S, x.files);
            U.top = 1;
            U.p = 'home';
            toast('FarmX Vet work is in');
          },
        );
        render();
        return;
      }
      if (!x || x.v !== 1 || !Array.isArray(x.forms)) return toast('That is not a FarmX backup file');
      ask(
        'Restore this backup?',
        `It has ${x.forms.length} formulas, ${x.lots?.length || 0} lots and ${x.flocks?.length || 0} flocks. ${x.clinic ? `Also ${x.clinic.cr?.length || 0} case reports, ${x.clinic.vx?.length || 0} schedules and ${x.clinic.rx?.length || 0} prescriptions. ` : ''}It replaces everything here now.`,
        'Restore',
        () => {
          const c = x.clinic;
          delete x.clinic;
          if (c) VT().load(c);
          D = norm(x);
          U = { ...U, f: 0, fl: 0, pr: null, w: null };
          toast('Backup restored');
        },
      );
      render();
    });
  A.loadEx = () => {
    clearEx();
    const b = D.forms.filter((f) => f.rows.length),
      e = fresh();
    D.forms = [...b, ...e.forms];
    examples();
    const fl = last(D.flocks);
    fl.form = e.forms[0].id;
  };

  const NI = {
    check: '<path d="M6 3h9l4 4v14H6zM9 13.500l2.200 2.200L15.500 11"/>',
    home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
    form: '<path d="M5 4v16M12 4v16M19 4v16"/><circle cx="5" cy="9" r="2.4"/><circle cx="12" cy="15" r="2.4"/><circle cx="19" cy="8" r="2.4"/>',
    need: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.500-7 10-7 10z"/>',
    plan: '<path d="M4 7h16M4 12h10M4 17h13"/>',
    premix: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7.500 15h9"/>',
    ing: '<path d="M12 21V9M12 9c-3 0-4-2-4-5 3 0 4 2 4 5zM12 9c3 0 4-2 4-5-3 0-4 2-4 5zM12 15c-3 0-5-1-5-4 3 0 5 1 5 4zM12 15c3 0 5-1 5-4-3 0-5 1-5 4z"/>',
    lots: '<path d="M6 3h9l4 4v14H6zM9 12h7M9 16h5"/>',
    nir: '<path d="M3 16c3 0 3-8 6-8s3 8 6 8 3-5 6-5"/>',
    bio: '<circle cx="12" cy="12" r="8"/><path d="M12 4v8l6 5"/>',
    buy: '<path d="M5 8h14l-1 12H6zM9 8a3 3 0 0 1 6 0"/>',
    mill: '<path d="M5 4h14l-4 8v7H9v-7z"/>',
    flock: '<path d="M12 4c4 4 6 7 6 10a6 6 0 0 1-12 0c0-3 2-6 6-10z"/>',
    profit: '<path d="M4 19h16M6 15l4-5 4 3 5-8"/>',
    safe: '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6zM9 12l2 2 4-4"/>',
    res: '<path d="M5 20V10M12 20V4M19 20v-7"/>',
    copi: '<path d="M5 5h14v10h-8l-4 4v-4H5z"/>',
    set: '<circle cx="12" cy="12" r="3"/><path d="M12 4v2M12 18v2M4 12h2M18 12h2M6.300 6.300l1.500 1.500M16.200 16.200l1.500 1.500M6.300 17.700l1.500-1.500M16.200 7.800l1.500-1.500"/>',
  };
  const flN = A.flNeed;
  A.flNeed = (i) => {
    let k = D.forms.findIndex((f) => f.id === D.flocks[i]?.form && f.sp === 'layer' && phase(f).ref);
    if (k < 0) k = D.forms.findIndex((f) => f.sp === 'layer' && phase(f).ref);
    if (k < 0) {
      D.forms.push(newForm({ name: 'Layer feed', at: Date.now() }));
      k = D.forms.length - 1;
    }
    U.f = k;
    return flN(i);
  };
