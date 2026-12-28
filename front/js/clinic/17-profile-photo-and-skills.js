  /* ---------- profile photo: a small square copy kept in S.vet.ph ---------- */
  const meBg = () =>
    S.vet.ph ? `style="background-image:url(${esc(S.vet.ph)});background-size:cover;background-position:center"` : '';
  const readU = (b) =>
    new Promise((y, n) => {
      const r = new FileReader();
      r.onload = () => y(r.result);
      r.onerror = n;
      r.readAsDataURL(b);
    });
  const squareJ = async (u) => {
    const i = await toI(u),
      w = i.naturalWidth,
      h = i.naturalHeight,
      s = Math.min(w, h),
      c = document.createElement('canvas');
    c.width = c.height = 320;
    const g = c.getContext('2d');
    g.fillStyle = '#fff';
    g.fillRect(0, 0, 320, 320);
    g.drawImage(i, (w - s) / 2, (h - s) * 0.3, s, s, 0, 0, 320, 320);
    return c.toDataURL('image/jpeg', 0.86);
  };
  /* ---------- skills: the vet's choices are kept by name in S.vet.sk ---------- */
  const SKILLS = [
    [
      'Birds you work with',
      ['Broilers', 'Commercial layers', 'Breeders', 'Hatchery', 'Backyard and native birds', 'Turkey, duck and quail'],
    ],
    [
      'Diagnosis',
      [
        'Flock health examination',
        'Post-mortem examination',
        'Lesion scoring',
        'Sample collection',
        'Lab report reading',
        'Serology and titre reading',
        'PCR and molecular tests',
        'Bacterial culture and sensitivity',
        'Microscopy and oocyst counts',
      ],
    ],
    [
      'Treatment and prevention',
      [
        'Disease treatment',
        'Responsible antibiotic use',
        'Vaccination planning',
        'Vaccinator training',
        'Coccidiosis control',
        'Gut health',
        'Mycotoxin control',
        'Parasite control',
        'Outbreak control',
      ],
    ],
    [
      'Farm management',
      [
        'Brooding and chick care',
        'Ventilation and shed climate',
        'Litter management',
        'Water quality',
        'Lighting programmes',
        'Heat stress care',
        'Egg production and quality',
        'Body weight and uniformity',
        'Biosecurity audits',
        'Cleaning and disinfection',
        'Bird welfare',
      ],
    ],
    ['Feed and nutrition', ['Feed formulation', 'Feed quality checks', 'Feed mill advice', 'FCR improvement']],
    [
      'Advice and business',
      [
        'Farmer training',
        'Online consultation',
        'Flock record analysis',
        'Farm economics',
        'Food safety and residues',
        'Research and field trials',
      ],
    ],
  ];
  const skB = (s, on) =>
    `<button class="b sm" data-a="sk:${esc(s)}" aria-pressed="${on}">${on ? I(G.tick, 16) : ''}${esc(s)}</button>`;
  const skH = () => {
    const c = S.vet.sk || [],
      all = SKILLS.flatMap((g) => g[1]),
      own = c.filter((s) => !all.includes(s));
    return `<div class="card" id="skc" style="max-width:720px"><div class="ch"><h2>What are your skills?</h2><span class="tag ${c.length ? 'ok' : 'na'}" aria-live="polite">${c.length ? c.length + ' chosen' : 'None chosen yet'}</span></div><p class="m">Tap every skill you have. Tap again to remove it.</p>${[...SKILLS, ...(own.length ? [['Added by you', own]] : [])].map(([t, l]) => `<h3>${t}</h3><div class="skl" role="group" aria-label="${t}">${l.map((s) => skB(s, c.includes(s))).join('')}</div>`).join('')}<form id="skf"><label class="l">Another skill<input class="f" id="ski" maxlength="60" autocomplete="off" placeholder="Type a skill that is not listed"></label><button class="b">Add</button></form></div>`;
  };
  const skR = () => {
    save();
    const e = $('skc');
    if (e) e.outerHTML = skH();
  };
  A.sk = (s) => {
    const c = (S.vet.sk ??= []),
      i = c.indexOf(s);
    i < 0 ? c.push(s) : c.splice(i, 1);
    skR();
    ([...document.querySelectorAll('#skc [data-a]')].find((b) => b.dataset.a === 'sk:' + s) || $('ski'))?.focus({
      preventScroll: true,
    });
  };
  on$(document, 'submit', (e) => {
    if (e.target.id !== 'skf') return;
    e.preventDefault();
    const t = $('ski').value.trim().replace(/\s+/g, ' ');
    if (!t) return $('ski').focus();
    const c = (S.vet.sk ??= []),
      n = [...SKILLS.flatMap((g) => g[1]), ...c].find((s) => s.toLowerCase() === t.toLowerCase()) || t;
    if (!c.includes(n)) c.push(n);
    skR();
    $('ski').focus({ preventScroll: true });
  });
  let mePics = [];
  const setMe = (u) => {
    S.vet.ph = u;
    render();
    toast('Profile photo saved');
  };
  async function addMe(f) {
    try {
      setMe(await squareJ(await readU(f)));
    } catch (e) {
      toast('This photo could not be opened. Try a JPG or PNG');
    }
  }
  A.megal = async () => {
    mePics = [];
    $('dT').textContent = 'Choose from Gallery';
    $('dX').textContent = 'Cancel';
    $('dB').innerHTML = '<div id="mpl"><p class="m">Opening your photos</p></div>';
    if (!dlg.open) dlg.showModal();
    const box = $('mpl'),
      src = [
        ...S.files
          .filter((x) => /^image\//.test(x.t))
          .sort((a, b) => b.at - a.at)
          .map((x) => [x.n, async () => readU(await getF(x.id))]),
        ...S.cr.flatMap((d) => d.ph.map((p) => ['Case photo, ' + d.no, async () => p])),
      ],
      l = [];
    for (const [n, get] of src) {
      try {
        l.push([n, await squareJ(await get())]);
      } catch (e) {}
      if (!box.isConnected || !dlg.open) return;
    }
    mePics = l.map((x) => x[1]);
    box.innerHTML = l.length
      ? `<p class="m">Photos saved in your farm folders</p><div class="mpg">${l.map(([n, u], i) => `<button data-a="mepick:${i}" aria-label="Use ${esc(n)}" title="${esc(n)}" style="background-image:url(${esc(u)})"></button>`).join('')}</div>`
      : '<p>There are no photos in your FarmX Gallery yet. Close this and use the photo button to pick one from your phone or computer.</p>';
  };
  A.mepick = (i) => {
    const u = mePics[+i];
    if (!u) return;
    dlg.close();
    setMe(u);
  };
  A.merm = () => {
    const u = S.vet.ph;
    S.vet.ph = '';
    render();
    undoT('Profile photo removed.', () => {
      S.vet.ph = u;
    });
  };

