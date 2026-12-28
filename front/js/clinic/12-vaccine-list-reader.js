  /* ---------- reading the farmer's own list ---------- */
  const ALIAS = [
    ['triple', /\b(eds|triple|egg drop)\b/, 1],
    ['triple', /\b(nd|rd|ranikhet)\b.*\bib\b.*\b(kill\w*|inact\w*)/, 0],
    [
      'ndib',
      /((nd|rd|ranikhet|newcastle|lasota|clone|b1)[^a-z0-9]*(\w*[^a-z0-9]*){0,2}(\+|&|and|,|\/)[^a-z0-9]*(ib|h120|h-120|ma5|bronchitis))/,
      1,
    ],
    ['r2b', /\b(r2b|r₂b|rdvk|rdk|mukt\w+)\b/, 1],
    ['ndk', /\b(nd|rd|ranikhet)\b.*\b(kill\w*|inact\w*|oil)\b|\b(kill\w*|inact\w*)\b.*\b(nd|rd|ranikhet)\b/, 1],
    ['ndc', /\bclone\b/, 1],
    ['ndl', /\blasota\b/, 1],
    ['ndl', /\b(nd|rd|ranikhet|ranikheth|newcastle|f1)\b/, 0],
    ['ibdvec', /\b(vector|hvt[- ]?ibd|vaxxitek)\b/, 1],
    ['ibdc', /\b(immune complex|icx)\b/, 1],
    ['ibdk', /\b(gumboro|ibd)\b.*\b(kill\w*|inact\w*)\b/, 1],
    ['ibdp', /\b(gumboro|gumbaro|ibd)\b.*\b(plus|hot)\b/, 1],
    ['ibdp', /\b(gumboro|gumbaro|ibd)\b.*\b(boost\w*|2nd|second|repeat)\b/, 0],
    ['ibdi', /\b(gumboro|gumbaro|ibd|bursal)\b.*\b(inter\w*|georgia|228e|1st|first)\b/, 1],
    ['ibdi', /\b(gumboro|gumbaro|ibd|bursal)\b/, 0],
    ['ibv', /\b(793b|4\/91|variant|qx)\b/, 1],
    ['ibm', /\b(ma5|h52)\b|\bib\b.*\bboost/, 1],
    ['ibh', /\b(ib|h120|bronchitis)\b/, 1],
    ['md', /\b(marek\w*|md|rispens)\b/, 1],
    ['fp', /\b(fowl ?pox|pox)\b/, 1],
    ['coryza', /\bcoryza\b/, 1],
    ['ae', /\b(ae|encephalo\w*|tremor)\b/, 1],
    ['ilt', /\b(ilt|laryngo\w*)\b/, 1],
    ['mgk', /\b(mg|mycoplasma)\b.*\b(kill\w*|inact\w*|bacterin)\b/, 1],
    ['mgl', /\b(mg|mycoplasma)\b/, 0],
    ['reo', /\b(reo\w*|s1133)\b/, 1],
    ['cav', /\b(cav|cia|an(a)?emia)\b/, 1],
    ['sg9r', /\b(9r|typhoid|gallinarum)\b/, 1],
    ['se', /\b(enteritidis|se|salmonella)\b/, 0],
    ['cocci', /\bcocci\w*\b/, 1],
    ['fc', /\b(cholera|pasteurella)\b/, 1],
  ];
  const FAM = {
    ndib: 'nd ib',
    triple: 'nd ib',
    r2b: 'nd',
    ndk: 'nd',
    ndc: 'nd',
    ndl: 'nd',
    ibdvec: 'ibd',
    ibdc: 'ibd',
    ibdk: 'ibd',
    ibdp: 'ibd',
    ibdi: 'ibd',
    ibv: 'ib',
    ibm: 'ib',
    ibh: 'ib',
    mgk: 'mg',
    mgl: 'mg',
  };
  const RT = [
    ['ED', /\b(eye|ocular|e\/d)\b/],
    ['IN', /\b(nasal|nose|nostril)\b/],
    ['DW', /\b(water|dw|d\/w|oral)\b/],
    ['SC', /\b(s\/?c|sub ?cut\w*|neck|skin)\b/],
    ['IM', /\b(i\/?m|muscle|breast|intra ?muscular)\b/],
    ['WW', /\b(wing|w\/?w|stab)\b/],
    ['Spray', /\bspray\b/],
    ['Feed', /\b(in|on) feed\b/],
  ];
  function readList(t, fl) {
    const out = [];
    for (let raw of t.split(/\n+/)) {
      raw = raw.trim();
      if (!raw) continue;
      const s = ' ' + raw.toLowerCase().replace(/’/g, "'") + ' ';
      let a = null,
        m;
      if ((m = s.match(/(\d{1,3})\s*(?:st|nd|rd|th)?\s*(?:-|to)?\s*(days?|d|weeks?|wks?|w)\b/)))
        a = +m[1] * (m[2][0] === 'w' ? 7 : 1);
      else if ((m = s.match(/\b(days?|weeks?|wks?|age)\s*[-:]?\s*(\d{1,3})\b/))) a = +m[2] * (m[1][0] === 'w' ? 7 : 1);
      else if ((m = s.match(/\b(\d{1,2})[\/.-](\d{1,2})(?:[\/.-](\d{2,4}))?\b/))) {
        const y = m[3] ? +(m[3].length === 2 ? '20' + m[3] : m[3]) : new Date().getFullYear(),
          d = new Date(y, +m[2] - 1, +m[1]);
        if (d.getMonth() === +m[2] - 1) a = dayN(iso(d)) - dayN(fl.placed) + fl.docAge;
      } else if ((m = s.match(/^\s*(\d{1,3})\s*[-–:).]/))) a = +m[1];
      const body = m ? s.replace(m[0], ' ') : s,
        got = [],
        fam = new Set();
      for (const [id, re, sure] of ALIAS) {
        if (!re.test(body)) continue;
        const fs = (FAM[id] || id).split(' ');
        if (fs.some((x) => fam.has(x))) continue;
        fs.forEach((x) => fam.add(x));
        got.push([id, sure]);
      }
      if (a === null && !got.length && !/vaccin|dose|drop/.test(s)) continue;
      const r = RT.find((x) => x[1].test(body))?.[0] || '';
      if (!got.length) got.push(['', 0]);
      for (const [v, sure] of got)
        out.push({
          w: raw,
          a,
          v,
          r: r || (v ? vby(v).r[0] : ''),
          q: !v || a === null ? 'n' : sure ? 'y' : 'c',
          on: !!v && a !== null,
        });
    }
    return out;
  }

