  /* =====================================================================
   VACCINATION: catalogue, ready-made schedules, farmer's list import, timeline
   ===================================================================== */
  const ROUTES = {
    ED: 'Eye drop',
    IN: 'Nose drop',
    DW: 'Drinking water',
    SC: 'Under the skin',
    IM: 'Into the muscle',
    WW: 'Wing web',
    Spray: 'Coarse spray',
    Ovo: 'In ovo',
    Feed: 'In feed',
  };
  const RDOSE = {
    ED: '1 drop (0.03 ml)',
    IN: '1 drop (0.03 ml)',
    DW: '1 dose per bird',
    SC: '0.2 ml',
    IM: '0.5 ml',
    WW: '1 dose, double-needle stab',
    Spray: '1 dose per bird',
    Ovo: '0.05 ml',
    Feed: '1 dose per bird',
  };
  const VAC = [
    {
      id: 'md',
      n: 'Marek’s disease (HVT + Rispens CVI988)',
      s: 'Marek’s',
      d: ['MD'],
      t: 'Live, cell-associated',
      r: ['SC', 'IM', 'Ovo'],
      dose: '0.2 ml',
      k: 'marek mareks hvt rispens cvi988 md hatchery',
      c: 'Keep in liquid nitrogen; use within 1 hour of thawing.',
    },
    {
      id: 'ndib',
      n: 'ND + IB live (Lasota/Clone + H120)',
      s: 'ND + IB live',
      d: ['ND', 'IB'],
      t: 'Live',
      r: ['ED', 'IN', 'DW', 'Spray'],
      k: 'newcastle ranikhet bronchitis lasota clone h120 combo nd ib',
    },
    {
      id: 'ndl',
      n: 'ND live (Lasota)',
      s: 'ND Lasota',
      d: ['ND'],
      t: 'Live',
      r: ['DW', 'ED', 'Spray'],
      k: 'newcastle ranikhet lasota rd nd booster',
    },
    {
      id: 'ndc',
      n: 'ND live (Clone 30)',
      s: 'ND Clone',
      d: ['ND'],
      t: 'Live',
      r: ['DW', 'ED', 'Spray'],
      k: 'newcastle ranikhet clone c30 nd booster lay',
    },
    {
      id: 'r2b',
      n: 'ND live mesogenic (R2B / Mukteswar)',
      s: 'ND R2B',
      d: ['ND'],
      t: 'Live, mesogenic',
      r: ['SC', 'IM', 'WW'],
      dose: '0.5 ml',
      k: 'r2b mukteswar ranikhet newcastle mesogenic rd',
      c: 'Healthy birds over 6 weeks only; never during disease or heavy stress.',
    },
    {
      id: 'ndk',
      n: 'ND inactivated (oil emulsion)',
      s: 'ND killed',
      d: ['ND'],
      t: 'Inactivated',
      r: ['SC', 'IM'],
      dose: '0.5 ml',
      k: 'newcastle killed oil emulsion inactivated nd',
    },
    {
      id: 'ibh',
      n: 'IB live (H120)',
      s: 'IB H120',
      d: ['IB'],
      t: 'Live',
      r: ['ED', 'DW', 'Spray'],
      k: 'infectious bronchitis h120 mass ib',
    },
    {
      id: 'ibm',
      n: 'IB live booster (Ma5 / H52)',
      s: 'IB booster',
      d: ['IB'],
      t: 'Live',
      r: ['DW', 'ED', 'Spray'],
      k: 'infectious bronchitis ma5 h52 mass booster ib',
    },
    {
      id: 'ibv',
      n: 'IB live variant (793B)',
      s: 'IB variant',
      d: ['IB'],
      t: 'Live',
      r: ['ED', 'Spray'],
      k: 'variant 793b 4/91 qx ib bronchitis',
      c: 'Use only where the strain is licensed and the variant is confirmed.',
    },
    {
      id: 'ibdi',
      n: 'IBD live intermediate',
      s: 'IBD intermediate',
      d: ['IBD'],
      t: 'Live',
      r: ['DW', 'ED'],
      k: 'gumboro ibd infectious bursal intermediate georgia 228e',
    },
    {
      id: 'ibdp',
      n: 'IBD live intermediate plus',
      s: 'IBD int. plus',
      d: ['IBD'],
      t: 'Live',
      r: ['DW'],
      k: 'gumboro ibd intermediate plus hot strain bursal',
    },
    {
      id: 'ibdc',
      n: 'IBD immune complex',
      s: 'IBD immune complex',
      d: ['IBD'],
      t: 'Live, immune complex',
      r: ['SC', 'Ovo'],
      dose: '0.2 ml',
      k: 'gumboro ibd immune complex icx hatchery bursal',
    },
    {
      id: 'ibdvec',
      n: 'HVT-IBD vector',
      s: 'HVT-IBD vector',
      d: ['IBD', 'MD'],
      t: 'Live vector',
      r: ['SC', 'Ovo'],
      dose: '0.2 ml',
      k: 'vector hvt ibd gumboro marek hatchery',
    },
    {
      id: 'ibdk',
      n: 'IBD inactivated',
      s: 'IBD killed',
      d: ['IBD'],
      t: 'Inactivated',
      r: ['IM'],
      dose: '0.5 ml',
      k: 'gumboro ibd killed inactivated breeder',
    },
    {
      id: 'fp',
      n: 'Fowl pox live',
      s: 'Fowl pox',
      d: ['FP'],
      t: 'Live',
      r: ['WW'],
      k: 'pox fowlpox pigeon pox wing web',
      c: 'Check for takes (swelling or scab) 7–10 days later.',
    },
    {
      id: 'coryza',
      n: 'Infectious coryza inactivated',
      s: 'Coryza',
      d: ['Coryza'],
      t: 'Inactivated',
      r: ['IM', 'SC'],
      dose: '0.5 ml',
      k: 'coryza avibacterium paragallinarum haemophilus',
    },
    {
      id: 'ae',
      n: 'Avian encephalomyelitis live',
      s: 'AE',
      d: ['AE'],
      t: 'Live',
      r: ['DW', 'WW'],
      k: 'ae epidemic tremor encephalomyelitis',
      c: 'Give at least 4 weeks before lay; never to laying birds.',
    },
    {
      id: 'triple',
      n: 'ND + IB + EDS inactivated',
      s: 'ND+IB+EDS killed',
      d: ['ND', 'IB', 'EDS'],
      t: 'Inactivated',
      r: ['IM', 'SC'],
      dose: '0.5 ml',
      k: 'eds egg drop syndrome triple killed pre lay',
    },
    {
      id: 'quad',
      n: 'ND + IB + IBD + Reo inactivated',
      s: 'ND+IB+IBD+Reo killed',
      d: ['ND', 'IB', 'IBD', 'Reo'],
      t: 'Inactivated',
      r: ['IM'],
      dose: '0.5 ml',
      k: 'reo breeder multivalent killed quad',
    },
    {
      id: 'ilt',
      n: 'ILT live (CEO)',
      s: 'ILT',
      d: ['ILT'],
      t: 'Live',
      r: ['ED'],
      k: 'laryngotracheitis ilt ceo',
      c: 'Only in ILT-endemic areas; vaccinated birds can spread the virus to unvaccinated flocks.',
    },
    {
      id: 'mgl',
      n: 'Mycoplasma gallisepticum live',
      s: 'MG live',
      d: ['MG'],
      t: 'Live',
      r: ['ED', 'Spray'],
      k: 'mycoplasma mg crd ts-11 6/85',
      c: 'No antibiotics active against mycoplasma for 1 week before and 2 weeks after.',
    },
    {
      id: 'mgk',
      n: 'Mycoplasma gallisepticum inactivated',
      s: 'MG killed',
      d: ['MG'],
      t: 'Inactivated',
      r: ['IM', 'SC'],
      dose: '0.5 ml',
      k: 'mycoplasma mg crd killed bacterin',
    },
    {
      id: 'reo',
      n: 'Reovirus live (S1133)',
      s: 'Reo live',
      d: ['Reo'],
      t: 'Live',
      r: ['SC', 'DW'],
      dose: '0.2 ml',
      k: 'reo reovirus viral arthritis tenosynovitis s1133',
    },
    {
      id: 'cav',
      n: 'Chicken infectious anaemia live',
      s: 'CAV',
      d: ['CAV'],
      t: 'Live',
      r: ['DW', 'WW'],
      k: 'cav chicken anaemia anemia cia',
      c: 'Give at least 6 weeks before lay.',
    },
    {
      id: 'se',
      n: 'Salmonella Enteritidis inactivated',
      s: 'SE killed',
      d: ['Salmonella'],
      t: 'Inactivated',
      r: ['IM'],
      dose: '0.5 ml',
      k: 'salmonella enteritidis se bacterin food safety',
    },
    {
      id: 'sg9r',
      n: 'Salmonella Gallinarum live (9R)',
      s: 'SG 9R',
      d: ['Salmonella'],
      t: 'Live',
      r: ['SC'],
      dose: '0.2 ml',
      k: 'fowl typhoid gallinarum 9r salmonella',
    },
    {
      id: 'cocci',
      n: 'Coccidiosis live (attenuated)',
      s: 'Cocci live',
      d: ['Coccidiosis'],
      t: 'Live',
      r: ['Spray', 'Feed', 'DW'],
      k: 'coccidiosis eimeria cocci',
      c: 'Do not use anticoccidials in feed when birds are vaccinated.',
    },
    {
      id: 'fc',
      n: 'Fowl cholera inactivated',
      s: 'Fowl cholera',
      d: ['Fowl cholera'],
      t: 'Inactivated',
      r: ['SC', 'IM'],
      dose: '0.5 ml',
      k: 'pasteurella multocida cholera',
    },
  ];
  const CARRY = {
    md: ['venkys', 'hester', 'indovax', 'bi', 'ceva', 'zoetis'],
    ndib: ['venkys', 'hester', 'indovax', 'msd', 'bi', 'ceva', 'globion', 'brilliant'],
    ndl: ['venkys', 'hester', 'indovax', 'msd', 'bi', 'globion', 'brilliant'],
    ndc: ['venkys', 'hester', 'msd', 'ceva', 'zoetis'],
    r2b: ['venkys', 'hester', 'indovax', 'globion', 'brilliant'],
    ndk: ['venkys', 'hester', 'indovax', 'msd', 'bi', 'ceva', 'zoetis'],
    ibh: ['venkys', 'hester', 'indovax', 'msd', 'bi'],
    ibm: ['venkys', 'hester', 'msd', 'bi', 'ceva'],
    ibv: ['msd', 'bi', 'ceva'],
    ibdi: ['venkys', 'hester', 'indovax', 'msd', 'bi', 'ceva', 'zoetis', 'globion'],
    ibdp: ['venkys', 'hester', 'indovax', 'msd', 'ceva', 'zoetis'],
    ibdc: ['ceva', 'zoetis', 'bi'],
    ibdvec: ['ceva', 'bi', 'msd'],
    ibdk: ['venkys', 'msd', 'bi', 'ceva'],
    fp: ['venkys', 'hester', 'indovax', 'msd', 'globion', 'brilliant'],
    coryza: ['venkys', 'hester', 'indovax', 'msd', 'bi', 'globion'],
    ae: ['venkys', 'hester', 'msd', 'bi', 'ceva'],
    triple: ['venkys', 'hester', 'indovax', 'msd', 'bi', 'ceva', 'zoetis'],
    quad: ['venkys', 'msd', 'bi', 'ceva'],
    ilt: ['msd', 'bi', 'ceva', 'hester'],
    mgl: ['msd', 'bi', 'ceva'],
    mgk: ['venkys', 'msd', 'bi', 'ceva'],
    reo: ['venkys', 'msd', 'bi', 'ceva', 'zoetis'],
    cav: ['msd', 'bi', 'ceva'],
    se: ['venkys', 'msd', 'bi', 'ceva', 'zoetis'],
    sg9r: ['venkys', 'msd', 'hester', 'indovax'],
    cocci: ['msd', 'ceva', 'hester', 'bi'],
    fc: ['venkys', 'hester', 'indovax', 'msd', 'bi'],
  };
  const TPL = {
    layer: [
      [1, 'md', 'SC'],
      [5, 'ndib', 'ED'],
      [10, 'ibdi', 'ED'],
      [14, 'ibv', 'ED', 'hc'],
      [18, 'ibdp', 'DW'],
      [24, 'ndl', 'DW'],
      [28, 'ibdp', 'DW'],
      [35, 'fp', 'WW'],
      [42, 'ndk', 'SC'],
      [42, 'ibm', 'DW'],
      [49, 'mgl', 'ED', 'hc'],
      [56, 'r2b', 'SC'],
      [63, 'ibm', 'DW'],
      [70, 'coryza', 'IM'],
      [70, 'ilt', 'ED', 'hc'],
      [77, 'ae', 'DW'],
      [84, 'fp', 'WW'],
      [91, 'ndl', 'DW'],
      [98, 'coryza', 'IM'],
      [105, 'ilt', 'ED', 'hc'],
      [112, 'r2b', 'SC'],
      [119, 'triple', 'IM'],
      [126, 'mgk', 'IM', 'hc'],
      [140, 'ndc', 'DW'],
      [196, 'ndc', 'DW'],
      [224, 'ibm', 'DW'],
      [252, 'ndc', 'DW'],
      [308, 'ndc', 'DW'],
      [336, 'ibm', 'DW'],
      [364, 'ndc', 'DW'],
      [420, 'ndc', 'DW'],
    ],
    broiler: [
      [1, 'ibdvec', 'SC', 'hc'],
      [5, 'ndib', 'ED'],
      [12, 'ibdi', 'DW'],
      [19, 'ndl', 'DW'],
      [22, 'ibdp', 'DW'],
      [28, 'ndc', 'DW', 'hc'],
    ],
    bbreeder: [
      [1, 'md', 'SC'],
      [1, 'cocci', 'Spray', 'opt'],
      [5, 'ndib', 'ED'],
      [7, 'reo', 'SC'],
      [10, 'ibdi', 'ED'],
      [18, 'ibdp', 'DW'],
      [24, 'ndl', 'DW'],
      [28, 'ibdp', 'DW'],
      [35, 'fp', 'WW'],
      [42, 'reo', 'SC'],
      [42, 'ibm', 'DW'],
      [42, 'se', 'IM'],
      [49, 'r2b', 'SC'],
      [56, 'mgl', 'ED', 'hc'],
      [63, 'coryza', 'IM'],
      [70, 'cav', 'DW'],
      [77, 'ae', 'DW'],
      [84, 'fp', 'WW'],
      [84, 'ilt', 'ED', 'hc'],
      [91, 'ndl', 'DW'],
      [98, 'coryza', 'IM'],
      [105, 'se', 'IM'],
      [112, 'r2b', 'SC'],
      [126, 'quad', 'IM'],
      [140, 'triple', 'IM'],
      [175, 'ndc', 'DW'],
      [210, 'ibm', 'DW'],
      [231, 'ndc', 'DW'],
      [287, 'ndc', 'DW'],
      [315, 'ibm', 'DW'],
      [343, 'ndc', 'DW'],
    ],
    lbreeder: [
      [1, 'md', 'SC'],
      [1, 'cocci', 'Spray', 'opt'],
      [5, 'ndib', 'ED'],
      [10, 'ibdi', 'ED'],
      [18, 'ibdp', 'DW'],
      [24, 'ndl', 'DW'],
      [28, 'ibdp', 'DW'],
      [35, 'fp', 'WW'],
      [42, 'ndk', 'SC'],
      [42, 'ibm', 'DW'],
      [42, 'se', 'IM'],
      [49, 'mgl', 'ED', 'hc'],
      [56, 'r2b', 'SC'],
      [63, 'ibm', 'DW'],
      [70, 'coryza', 'IM'],
      [70, 'cav', 'DW'],
      [77, 'ae', 'DW'],
      [84, 'fp', 'WW'],
      [84, 'ilt', 'ED', 'hc'],
      [91, 'ndl', 'DW'],
      [98, 'coryza', 'IM'],
      [105, 'se', 'IM'],
      [112, 'r2b', 'SC'],
      [119, 'triple', 'IM'],
      [126, 'ibdk', 'IM'],
      [140, 'ndc', 'DW'],
      [196, 'ndc', 'DW'],
      [224, 'ibm', 'DW'],
      [252, 'ndc', 'DW'],
      [308, 'ndc', 'DW'],
      [336, 'ibm', 'DW'],
      [364, 'ndc', 'DW'],
    ],
  };
  const TWEAK = {
    'Hy-Line W-80': {
      add: [[84, 'ilt', 'ED', 'hc']],
      note: 'Hy-Line flocks in ILT areas: high challenge adds ILT at 12 weeks.',
    },
    'Hy-Line Brown': {
      add: [[84, 'ilt', 'ED', 'hc']],
      note: 'Brown birds: watch coryza, and consider a third dose in endemic areas.',
    },
    'Lohmann LSL-Lite': { shift: { ae: -7 }, note: 'AE is moved to 10 weeks.' },
    'Lohmann Brown-Classic': { shift: { ae: -7 }, note: 'AE is moved to 10 weeks.' },
    'Cobb 430Y': { add: [[28, 'ndc', 'DW', 'opt']], note: 'Longer grow-out: ND Clone booster at day 28.' },
    'Vencobb 400': { add: [[28, 'ndc', 'DW', 'opt']], note: 'Longer grow-out: ND Clone booster at day 28.' },
    'Vencobb 430': { add: [[28, 'ndc', 'DW', 'opt']], note: 'Longer grow-out: ND Clone booster at day 28.' },
    'Hubbard Flex': { add: [[28, 'ndc', 'DW', 'opt']], note: 'Longer grow-out: ND Clone booster at day 28.' },
  };
  const BRANDS = {
    venkys: 'Venky’s (Ventri Biologicals)',
    hester: 'Hester Biosciences',
    indovax: 'Indovax',
    msd: 'MSD Animal Health',
    bi: 'Boehringer Ingelheim',
    ceva: 'Ceva Santé Animale',
    zoetis: 'Zoetis',
    globion: 'Globion India',
    brilliant: 'Brilliant Bio Pharma',
  };
  const BREEDS = {
    broiler: ['Cobb 430Y', 'Cobb 500', 'Vencobb 430', 'Vencobb 400', 'Ross 308', 'Hubbard Flex'],
    layer: ['BV-300', 'Bovans White', 'Hy-Line W-80', 'Hy-Line Brown', 'Lohmann LSL-Lite', 'Lohmann Brown-Classic'],
    bbreeder: ['Cobb 500 PS', 'Ross 308 PS', 'Vencobb 400 PS'],
    lbreeder: ['BV-300 PS', 'Hy-Line W-80 PS', 'Lohmann LSL-Lite PS'],
  };
  const vby = (id) => VAC.find((v) => v.id === id);
  const live1 = (v) => /Live/.test(v.t);
  const vial = (v) => `<span class="pk ph-v_${v.id}" role="img" aria-label="${esc(v.n)} vial"></span>`;
  /* supportive care: k is stored on the vaccine, p is the FarmX product that can go on a prescription */
  const CARE = {
    milk: ['Skim milk stabiliser, 2 g per litre', 'With the vaccine'],
    chlor: ['Stop chlorine and sanitiser', '48 hours before to 24 hours after'],
    thirst: ['Hold water for 1 to 2 hours, less in heat', 'Just before'],
    elec: ['Electrolytes with vitamin C', '2 days before to 3 days after', 'elec'],
    immu: ['Herbal immunomodulator', '2 days before to 3 days after', 'immu'],
    ad3e: ['Vitamin AD3E', '3 days after', 'ad3e'],
    esel: ['Vitamin E and selenium', '5 days around the vaccine', 'esel'],
    prob: ['Probiotic', '5 days after', 'prob'],
    live: ['Liver tonic', '3 days after', 'live'],
    bind: ['Toxin binder in feed', 'Through the week', 'bind'],
    takes: ['Look for swelling or scab at the stab', '7 to 10 days after'],
    sero: ['Blood samples from 20 to 25 birds', '21 to 28 days after'],
  };
  const careFor = (v, r) =>
    r === 'DW'
      ? ['milk', 'chlor', 'thirst', 'elec']
      : r === 'WW'
        ? ['takes', 'elec']
        : !live1(vby(v)) || v === 'r2b'
          ? ['elec', 'immu']
          : ['elec'];
  const doseFor = (v, r) => (['SC', 'IM'].includes(r) && vby(v).dose) || RDOSE[r];
  const vit = (v, a, r, o = {}) => {
    r = r || vby(v).r[0];
    return { id: code(), v, a, r, dose: doseFor(v, r), b: '', care: careFor(v, r), note: '', fw: '', done: null, ...o };
  };
  const FT = { broiler: 'Broiler', layer: 'Layer', bbreeder: 'Broiler breeder', lbreeder: 'Layer breeder' };
  const mkv = (o) => ({ ...mk({}), k: 'vx', items: [], from: '', link: '', flock: null, seen: false, ...o });
  const flockOf = (f) => ({ br: f.br, type: f.type, placed: f.placed, docAge: f.docAge || 1, birds: f.birds });
  const vdate = (d, it) => addT(d.flock.placed, it.a - d.flock.docAge);
  const vage = (d) => dayN(iso(new Date())) - dayN(d.flock.placed) + d.flock.docAge;
  const vst = (d, it) => {
    if (it.done) return ['done', 'Given', 'ok'];
    const x = dayN(vdate(d, it)) - dayN(iso(new Date()));
    return x < 0
      ? ['over', `Late by ${-x} day${x < -1 ? 's' : ''}`, 'lo']
      : x === 0
        ? ['today', 'Due today', 'hi']
        : x <= 7
          ? ['soon', x === 1 ? 'Tomorrow' : `In ${x} days`, 'hi']
          : ['up', `In ${x} days`, 'na'];
  };
  const vsort = (d) => d.items.sort((a, b) => a.a - b.a);
  const vials = (d) => Math.ceil((d.flock.birds * 1.05) / 1000);
  const grp = (a, t) =>
    a <= 7
      ? 'First week'
      : t === 'broiler'
        ? 'Grow-out'
        : a <= 42
          ? 'Brooding, weeks 2 to 6'
          : a <= 112
            ? 'Growing, weeks 7 to 16'
            : a <= 140
              ? 'Before lay, weeks 17 to 20'
              : 'In production';
  const PROG = [
    ['std', 'FarmX standard', 'Core vaccines for usual disease pressure'],
    ['hc', 'FarmX high challenge', 'Adds vaccines for high-pressure areas'],
    ['min', 'Minimum core', 'Core vaccines only, for low-risk farms'],
  ];
  function tpl(type, br, prog) {
    const tw = TWEAK[br] || {},
      seen = new Set();
    return TPL[type]
      .concat(tw.add || [])
      .filter((t) => prog === 'hc' || t[3] !== 'hc')
      .filter((t) => prog !== 'min' || t[3] !== 'opt')
      .filter((t) => {
        const k = t[0] + t[1];
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      })
      .map((t) => vit(t[1], t[0] + (tw.shift?.[t[1]] || 0), t[2]))
      .sort((a, b) => a.a - b.a);
  }
  const curV = (fid) => S.vx.filter((d) => d.farm === fid && d.sign).sort((a, b) => b.at - a.at)[0];
  const dueV = () => {
    const o = [],
      seen = new Set();
    for (const d of [...S.vx].sort((a, b) => b.at - a.at)) {
      if (!d.sign || seen.has(d.farm)) continue;
      seen.add(d.farm);
      for (const it of d.items) {
        const s = vst(d, it);
        if (['over', 'today', 'soon'].includes(s[0])) o.push({ d, it, s, t: vdate(d, it) });
      }
    }
    return o.sort((a, b) => (a.t < b.t ? -1 : 1));
  };
  function vclose(d) {
    const l = d.items.filter((i) => !i.done && live1(vby(i.v))),
      o = [];
    for (let i = 1; i < l.length; i++) if (l[i].a - l[i - 1].a > 0 && l[i].a - l[i - 1].a < 7) o.push([l[i - 1], l[i]]);
    return o;
  }
  function vchecks(d) {
    const c = [];
    c.push(
      d.items.length
        ? ['y', `${d.items.length} vaccine${d.items.length > 1 ? 's' : ''} on the schedule`]
        : ['n', 'Add at least one vaccine'],
    );
    const late = d.items.filter((i) => vst(d, i)[0] === 'over');
    if (late.length)
      c.push(['w', `${late.length} earlier vaccine${late.length > 1 ? 's are' : ' is'} not marked as given`]);
    for (const [a, b] of vclose(d))
      c.push(['w', `${vby(a.v).s} and ${vby(b.v).s} are live and only ${b.a - a.a} days apart`]);
    for (const i of d.items)
      if (!i.done && !vby(i.v).r.includes(i.r))
        c.push(['w', `${vby(i.v).s} is not usually given by this route: ${ROUTES[i.r].toLowerCase()}`]);
    if (d.items.some((i) => i.v === 'cocci'))
      c.push(['w', 'Live coccidiosis vaccine: keep anticoccidials out of the feed']);
    if (d.items.some((i) => i.v === 'mgl' && !i.done))
      c.push(['w', 'Live MG vaccine: no mycoplasma antibiotics for 1 week before and 2 weeks after']);
    if (!S.vet.reg.trim()) c.push(['w', 'Your council registration number is missing. Add it in My details']);
    c.push(
      d.seen
        ? ['y', 'You have checked every vaccine, date and route']
        : ['n', 'Tick that you have checked the schedule'],
    );
    return c;
  }
  /* a medicine that spoils a live vaccine due during the course */
  function clash(r) {
    const d = curV(r.farm);
    if (!d || !r.items.length) return [];
    const n0 = dayN(iso(new Date())),
      o = [];
    for (const it of d.items) {
      const v = vby(it.v);
      if (!live1(v)) continue;
      const x = dayN(it.done || vdate(d, it)) - n0,
        t = `${v.s}, ${it.done ? 'given' : 'due'} on ${fd1(it.done || vdate(d, it))}`;
      for (const l of r.items) {
        const e = (l.days || 1) - 1,
          p = by(l.p);
        if (p.id === 'acid' && it.r === 'DW' && !it.done && x >= -1 && x <= e + 2)
          o.push(['w', `Stop the acidifier 2 days before and after ${t}`]);
        if (p.c === 'ab' && (it.v === 'mgl' || it.v === 'sg9r') && x >= -14 && x <= e + 7)
          o.push(['w', `${p.n} can kill the live vaccine ${t}`]);
        if (p.c === 'co' && it.v === 'cocci' && x >= -28 && x <= e)
          o.push(['w', `${p.n} can stop the live vaccine ${t}`]);
      }
    }
    return o;
  }

