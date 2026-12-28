  /* ===== EXAMPLE FILES in the Gallery, for trying every reader. Made when opened, with fresh dates, so nothing is stored.
   EXF: {id, k: folder, f: farm, n: name, by, d: days ago, use: which upload it suits, mk: makes the file} ===== */
  const xD = (n) => {
      const x = new Date();
      x.setDate(x.getDate() + n);
      return iso(x);
    },
    xT = (s) => new Blob(['\ufeff' + s], { type: 'text/csv' }),
    xQ = (v) => (/[",\n]/.test((v = String(v ?? ''))) ? '"' + v.replace(/"/g, '""') + '"' : v),
    xC = (r) => xT(r.map((x) => x.map(xQ).join(',')).join('\n')),
    xR = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const xL = (s) =>
    String(s ?? '')
      .replace(/[₀-₉]/g, (c) => '0123456789'[c.charCodeAt(0) - 0x2080])
      .replace(/μ/g, 'µ')
      .replace(/[–—−]/g, '-')
      .replace(/₹\s?/g, 'Rs ')
      .replace(/[’‘]/g, "'")
      .replace(/[^\x20-\xff]/g, ' ');
  /* a small PDF writer: a heading, lines of text and tables with real text in them */
  function xPdf(title, parts) {
    const pg = [];
    let o, y;
    const w = (s, z, b) =>
        [...s].reduce(
          (a, c) => a + (/[ijl.,:;'|! ]/.test(c) ? 0.27 : /[mwMW%]/.test(c) ? 0.86 : /[A-Z0-9]/.test(c) ? 0.62 : 0.52),
          0,
        ) *
        z *
        (b ? 1.06 : 1),
      E = (s) => xL(s).replace(/([\\()])/g, '\\$1'),
      tx = (s, x, yy, z, b, c = '0.12 0.09 0.17') => {
        o.push(`BT /F${b ? 2 : 1} ${z} Tf ${c} rg 1 0 0 1 ${x.toFixed(1)} ${(842 - yy).toFixed(1)} Tm (${E(s)}) Tj ET`);
      },
      cut = (s, m, z, b) => {
        s = xL(s);
        if (w(s, z, b) <= m) return s;
        while (s.length > 1 && w(s + '..', z, b) > m) s = s.slice(0, -1);
        return s + '..';
      },
      neu = () => {
        o = [];
        pg.push(o);
        const [r, g, b] = LOOK.c('q36').map((v) => (v / 255).toFixed(3));
        o.push(`${r} ${g} ${b} rg 0 788 595 54 re f`);
        tx('FarmX', 36, 34, 19, 1, '1 1 1');
        tx('EXAMPLE FOR TESTING', 430, 33, 10.5, 1, '1 1 1');
        tx(
          'Example made for testing FarmX. Not a real result, farm record or laboratory report.',
          36,
          822,
          8,
          0,
          '0.42 0.4 0.48',
        );
        y = 82;
      },
      room = (h) => {
        if (y + h > 800) neu();
      };
    neu();
    tx(title, 36, y, 17, 1);
    y += 22;
    for (const p of parts) {
      if (typeof p === 'string') {
        room(16);
        tx(cut(p, 520, 10), 36, y, 10);
        y += 15;
      } else if (p.h) {
        room(82);
        y += 9;
        tx(p.h, 36, y, 12.5, 1);
        y += 18;
      } else {
        const T = p.t,
          n = T[0].length,
          W = p.w || Array(n).fill(1 / n),
          X = W.map((_, i) => 36 + 523 * W.slice(0, i).reduce((a, b) => a + b, 0)),
          hd = () => {
            o.push(`0.95 0.94 0.98 rg 36 ${(842 - y - 5).toFixed(1)} 523 17 re f`);
            T[0].forEach((c, i) => tx(cut(c, 523 * W[i] - 9, 9, 1), X[i] + 4, y, 9, 1, '0.36 0.33 0.42'));
            y += 18;
          };
        room(40);
        hd();
        for (const r of T.slice(1)) {
          if (y > 796) {
            neu();
            hd();
          }
          r.forEach((c, i) => c !== '' && tx(cut(c, 523 * W[i] - 9, 9.5, !i), X[i] + 4, y, 9.5, !i));
          o.push(`0.88 0.87 0.91 RG 0.5 w 36 ${(842 - y - 5).toFixed(1)} m 559 ${(842 - y - 5).toFixed(1)} l S`);
          y += 17.2;
        }
        y += 7;
      }
    }
    const ob = [
      '<</Type/Catalog/Pages 2 0 R>>',
      `<</Type/Pages/Kids[${pg.map((_, i) => `${5 + i * 2} 0 R`).join(' ')}]/Count ${pg.length}>>`,
      ...['', '-Bold'].map((b) => `<</Type/Font/Subtype/Type1/BaseFont/Helvetica${b}/Encoding/WinAnsiEncoding>>`),
    ];
    pg.forEach((c, i) => {
      const s = c.join('\n');
      ob.push(
        `<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</Font<</F1 3 0 R/F2 4 0 R>>>>/Contents ${6 + i * 2} 0 R>>`,
        `<</Length ${s.length}>>\nstream\n${s}\nendstream`,
      );
    });
    let out = '%PDF-1.4\n';
    const at = [];
    ob.forEach((b, i) => {
      at.push(out.length);
      out += `${i + 1} 0 obj\n${b}\nendobj\n`;
    });
    const x = out.length;
    out += `xref\n0 ${ob.length + 1}\n0000000000 65535 f \n${at.map((a) => String(a).padStart(10, '0') + ' 00000 n \n').join('')}trailer<</Size ${ob.length + 1}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`;
    return new Blob([Uint8Array.from(out, (c) => c.charCodeAt(0))], { type: 'application/pdf' });
  }
  /* a small Excel writer: sheets as [name, rows] */
  const xCrc = (() => {
    const T = Array.from({ length: 256 }, (_, n) => {
      for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
      return n >>> 0;
    });
    return (b) => {
      let c = ~0;
      for (const v of b) c = T[(c ^ v) & 255] ^ (c >>> 8);
      return ~c >>> 0;
    };
  })();
  function xXls(sheets) {
    const te = new TextEncoder(),
      X = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'),
      cn = (i) => (i > 25 ? String.fromCharCode(64 + Math.floor(i / 26)) : '') + String.fromCharCode(65 + (i % 26)),
      H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n',
      N = 'http://schemas.openxmlformats.org/',
      fs = [
        [
          '[Content_Types].xml',
          `<Types xmlns="${N}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`,
        ],
        [
          '_rels/.rels',
          `<Relationships xmlns="${N}package/2006/relationships"><Relationship Id="rId1" Type="${N}officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
        ],
        [
          'xl/workbook.xml',
          `<workbook xmlns="${N}spreadsheetml/2006/main" xmlns:r="${N}officeDocument/2006/relationships"><sheets>${sheets.map(([n], i) => `<sheet name="${X(n)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`,
        ],
        [
          'xl/_rels/workbook.xml.rels',
          `<Relationships xmlns="${N}package/2006/relationships">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${N}officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}</Relationships>`,
        ],
        ...sheets.map(([, R], i) => [
          `xl/worksheets/sheet${i + 1}.xml`,
          `<worksheet xmlns="${N}spreadsheetml/2006/main"><sheetData>${R.map((r, y) => `<row r="${y + 1}">${r.map((c, x) => (c === '' || c == null ? '' : typeof c === 'number' ? `<c r="${cn(x)}${y + 1}"><v>${c}</v></c>` : `<c r="${cn(x)}${y + 1}" t="inlineStr"><is><t>${X(c)}</t></is></c>`)).join('')}</row>`).join('')}</sheetData></worksheet>`,
        ]),
      ].map(([n, s]) => {
        const d = te.encode(H + s);
        return { n: te.encode(n), d, c: xCrc(d) };
      });
    const out = [],
      cd = [];
    let at = 0;
    const le = (...a) =>
      Uint8Array.from(a.flatMap(([v, n]) => Array.from({ length: n }, (_, i) => (v >>> (8 * i)) & 255)));
    for (const f of fs) {
      const h = le(
        [20, 2],
        [0, 2],
        [0, 2],
        [0, 2],
        [0x5a21, 2],
        [f.c, 4],
        [f.d.length, 4],
        [f.d.length, 4],
        [f.n.length, 2],
        [0, 2],
      );
      out.push(le([0x04034b50, 4]), h, f.n, f.d);
      cd.push(le([0x02014b50, 4], [20, 2]), h, le([0, 2], [0, 2], [0, 2], [0, 4], [at, 4]), f.n);
      at += 4 + h.length + f.n.length + f.d.length;
    }
    const cl = cd.reduce((a, b) => a + b.length, 0);
    return new Blob(
      [...out, ...cd, le([0x06054b50, 4], [0, 2], [0, 2], [fs.length, 2], [fs.length, 2], [cl, 4], [at, 4], [0, 2])],
      { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
    );
  }
  /* a paper slip with handwriting, as a phone picture */
  const xPic = (t, ls) =>
    new Promise((res) => {
      const c = document.createElement('canvas');
      c.width = 900;
      c.height = 170 + ls.length * 58 + 70;
      const x = c.getContext('2d');
      x.fillStyle = '#cdbfa8';
      x.fillRect(0, 0, c.width, c.height);
      x.translate(450, c.height / 2);
      x.rotate(-0.012);
      x.translate(-450, -c.height / 2);
      x.fillStyle = '#fffdf4';
      x.fillRect(34, 26, 832, c.height - 52);
      x.strokeStyle = '#bcd0e6';
      x.lineWidth = 2;
      for (let y = 150; y < c.height - 50; y += 58) {
        x.beginPath();
        x.moveTo(34, y);
        x.lineTo(866, y);
        x.stroke();
      }
      x.fillStyle = '#1c2f7a';
      const F = "'Segoe Print','Bradley Hand','Comic Sans MS','Comic Neue',cursive";
      x.font = `700 38px ${F}`;
      x.fillText(t, 74, 104);
      x.font = `33px ${F}`;
      const r = xR(7);
      ls.forEach((l, i) => x.fillText(l, 74 + r() * 9, 190 + i * 58 + r() * 5 - 8));
      x.fillStyle = 'rgba(120,90,60,.55)';
      x.font = '600 19px sans-serif';
      x.fillText('Example for testing', 650, c.height - 42);
      c.toBlob(res, 'image/jpeg', 0.8);
    });
  const xImg = (u) =>
    new Promise((res, rej) => {
      const i = new Image();
      i.onload = () => {
        const c = document.createElement('canvas');
        c.width = i.naturalWidth;
        c.height = i.naturalHeight;
        c.getContext('2d').drawImage(i, 0, 0);
        c.toBlob((b) => (b ? res(b) : rej()), 'image/jpeg', 0.88);
      };
      i.onerror = rej;
      i.src = 'img/' + u + '.webp';
    });
  /* --- results for every test the lab module can read --- */
  const XV = {
    wat1: {
      ph: '8.1',
      ec: '2140',
      tds: '1390',
      turb: '6.4',
      col: '18',
      hard: '468',
      alk: '352',
      ca: '112',
      mg: '46',
      fe: '0.74',
      mn: '0.16',
      na: '228',
      cl: '346',
      k: '14',
      so4: '214',
      no3: '61',
      no2: '0.8',
      nh4: '0.7',
      f: '1.7',
      cu: '0.04',
      zn: '0.31',
      cl2: '0.05',
      orp: '285',
      as: '<0.005',
      pb: '0.012',
      cd: '<0.001',
      hg: 'ND',
      cr: '0.02',
      ni: '0.01',
      tpc: '8600',
      tc: '240',
      eco: '14',
      sal: 'Absent',
      camp: 'Absent',
      pse: '6',
    },
    wat2: {
      ph: '6.7',
      ec: '640',
      tds: '410',
      turb: '0.6',
      col: '3',
      hard: '142',
      alk: '118',
      ca: '38',
      mg: '16',
      fe: '0.08',
      mn: '0.02',
      na: '46',
      cl: '58',
      k: '3',
      so4: '34',
      no3: '9',
      no2: '0.02',
      nh4: '0.05',
      f: '0.6',
      cu: '0.01',
      zn: '0.05',
      cl2: '2.6',
      orp: '705',
      as: 'ND',
      pb: 'ND',
      cd: 'ND',
      hg: 'ND',
      cr: 'ND',
      ni: 'ND',
      tpc: '60',
      tc: '0',
      eco: '0',
      sal: 'Absent',
      camp: 'Absent',
      pse: '0',
    },
    fl: {
      moi: '11.6',
      cp: '16.1',
      me: '2540',
      ee: '3.4',
      cf: '5.9',
      aia: '2.8',
      salt: '0.38',
      ca: '3.52',
      tp: '0.58',
      avp: '0.31',
      na: '0.17',
      cl: '0.25',
      k: '0.74',
      lys: '0.79',
      met: '0.33',
      mc: '0.61',
      thr: '0.58',
      trp: '0.17',
      arg: '1.02',
      ile: '0.66',
      val: '0.75',
      la: '1.4',
    },
    fb: {
      moi: '10.4',
      cp: '20.6',
      me: '3020',
      ee: '5.1',
      cf: '3.6',
      aia: '1.4',
      salt: '0.34',
      ca: '0.86',
      tp: '0.66',
      avp: '0.43',
      na: '0.18',
      cl: '0.24',
      k: '0.86',
      lys: '1.21',
      met: '0.55',
      mc: '0.92',
      thr: '0.81',
      trp: '0.22',
      arg: '1.34',
      ile: '0.84',
      val: '0.95',
      la: '1.9',
    },
    res: {
      afb1: '28',
      aft: '36',
      ota: '14',
      don: '620',
      zea: '85',
      fum: '2400',
      t2: '40',
      as: '0.6',
      pb: '2.1',
      cd: '0.18',
      hg: '0.02',
      fl: '96',
      no2: '3',
      mel: 'ND',
      ald: 'ND',
      ddt: '0.012',
      endo: 'ND',
      hep: 'ND',
      chl: 'ND',
      endr: 'ND',
      hcb: 'ND',
      hcha: 'ND',
      lin: '0.004',
      ti: '3.1',
      ure: '0.08',
      koh: '81',
      gos: '34',
      hcn: 'ND',
      tan: '0.21',
      glu: '0.9',
      mus: '22',
      vto: '60',
      theo: 'ND',
    },
  };
  const xLab = (t, k, v, src, d, met) =>
    xPdf(t, [
      `Laboratory: Example laboratory`,
      `Sample: ${src}`,
      `Report date: ${xD(-d)}`,
      ...Object.keys(LGR)
        .filter((g) => LT[k].some((x) => x.g === g))
        .flatMap((g) => [
          { h: LGR[g] },
          {
            w: [0.46, 0.18, 0.18, 0.18],
            t: [
              ['Test', 'Result', 'Unit', 'Method'],
              ...LT[k].filter((x) => x.g === g).map((x) => [x.n, v[x.id], x.u, met]),
            ],
          },
        ]),
    ]);
  const xLabRows = (k, v, src, d) => [
    ['Laboratory: Example laboratory'],
    ['Sample: ' + src],
    ['Report date: ' + xD(-d)],
    ['Test', 'Result', 'Unit'],
    ...LT[k].map((x) => [x.n, /^[\d.]+$/.test(v[x.id]) ? +v[x.id] : v[x.id], x.u]),
  ];
  const xVis = (f, b) => {
    const m = modelR(f, Date.now());
    if (b) {
      const D0 = [
        [18, 86, 176, 29, 66, 12],
        [24, 85, 178, 29, 67, 13],
        [29, 84, 181, 30, 68, 14],
        [41, 82, 186, 30, 70, 16],
        [56, 79, 192, 31, 72, 18],
        [63, 77, 196, 30, 73, 19],
        [58, 78, 194, 30, 72, 19],
      ];
      m.day = [
        ['Date', 'Deaths', 'Feed g/bird', 'Water ml/bird', 'Shed temperature C', 'Humidity %', 'Ammonia ppm'],
        ...D0.map((r, i) => [xD(i - 6), ...r]),
      ];
      m.top = [
        ['Farm', f.n],
        ['Shed', f.sh],
        ['Breed', f.br],
        ['Birds', f.birds],
        ['Visit', 'Farm visit'],
        ['Main complaint', 'Bloody droppings and uneven birds'],
        ['Started on', xD(-3)],
      ];
      m.end = [
        ['Body weight', '640 g'],
        ['Uniformity', '74%'],
        ['Changes this week', 'Heavy rain'],
        ['Behaviour', 'Lethargic, reluctant to rise'],
        ['Live bird signs', 'Bloody droppings severe; Ruffled feathers moderate; Wet litter moderate'],
        ['Birds opened', '5'],
        ['Duodenum score', '1'],
        ['Jejunum score', '1'],
        ['Caeca score', '3'],
        ['Necrotic enteritis score', '0'],
        ['Footpad score', '1'],
        ['Hock burn score', '1'],
        ['Air sacs score', '0'],
        ['Litter score', '4'],
        ['Bursa weight', '1.3 g'],
        ['Bird weight', '640 g'],
        ['Diagnosis', 'Coccidiosis'],
        ['Sample 1', 'Tissue; Histopathology; Interferon Labs'],
        ['Advice', 'Remove dead birds twice daily; Replace wet litter around drinkers; Increase minimum ventilation'],
        ['Note', 'Check the coccidiostat in the last feed batch.'],
        ['Next visit', xD(3)],
      ];
    }
    return m;
  };
  const xRows = (m) => [...m.top, [], ...m.day, [], ...m.end];
  const xWeek = () => {
    const o = [
        [
          'Date',
          'Shed',
          'Live birds',
          'Mortality',
          'Culls',
          'Feed g a bird',
          'Water ml a bird',
          'Hen day %',
          'Egg weight g',
          'Body weight g',
          'Uniformity %',
          'Shed temperature C',
          'Humidity %',
          'Ammonia ppm',
        ],
      ],
      r = xR(5);
    for (let d = -6; d <= 0; d++)
      for (const [s, b, f, h, w] of [
        ['SHED-01', 12000, 109, 93, 1520],
        ['SHED-02', 11800, 111, 95, 1545],
        ['SHED-03', 9600, 82, 0, 1180],
      ])
        o.push([
          xD(d),
          s,
          b - (d + 6) * 4,
          3 + Math.round(r() * 4),
          Math.round(r()),
          +(f + r() * 3).toFixed(1),
          Math.round(f * 1.95 + r() * 8),
          h ? +(h - d * -0.3 + r()).toFixed(1) : '',
          h ? +(58 + r() * 2).toFixed(1) : '',
          w + (d + 6) * 3,
          Math.round(84 + r() * 4),
          +(27 + r() * 3).toFixed(1),
          Math.round(62 + r() * 9),
          Math.round(9 + r() * 6),
        ]);
    return o;
  };
  const xVx = {
    gl: [
      [1, 'Marek’s disease HVT + Rispens', 'under the skin'],
      [1, 'ND + IB live', 'eye drop'],
      [14, 'IBD intermediate', 'drinking water'],
      [21, 'ND Lasota', 'drinking water'],
      [24, 'IBD intermediate plus', 'drinking water'],
      [35, 'IB H120', 'eye drop'],
      [42, 'Infectious coryza killed', 'into the muscle'],
      [49, 'Fowl pox', 'wing web'],
      [56, 'R2B', 'under the skin'],
      [63, 'MG live', 'eye drop'],
      [70, 'ILT', 'eye drop'],
      [77, 'AE live', 'drinking water'],
      [84, 'IB variant 793B', 'spray'],
      [98, 'Infectious coryza killed', 'into the muscle'],
      [105, 'Salmonella Enteritidis killed', 'into the muscle'],
      [112, 'ND + IB + EDS killed', 'into the muscle'],
      [210, 'ND Clone 30', 'drinking water'],
    ],
    sl: [
      [1, 'IBD immune complex', 'under the skin'],
      [1, 'Coccidiosis live', 'spray'],
      [5, 'ND + IB live', 'eye drop'],
      [14, 'IBD intermediate', 'drinking water'],
      [21, 'ND Lasota', 'drinking water'],
    ],
    gb: [
      [1, 'Marek’s disease HVT + Rispens', 'under the skin'],
      [1, 'HVT-IBD vector', 'under the skin'],
      [5, 'Coccidiosis live', 'feed'],
      [7, 'Reo live S1133', 'under the skin'],
      [10, 'ND + IB live', 'eye drop'],
      [42, 'Fowl typhoid 9R', 'under the skin'],
      [56, 'Fowl cholera killed', 'into the muscle'],
      [70, 'CAV live', 'wing web'],
      [77, 'AE live', 'wing web'],
      [84, 'MG killed', 'into the muscle'],
      [100, 'ND killed', 'into the muscle'],
      [112, 'IBD killed', 'into the muscle'],
      [126, 'ND + IB + EDS killed', 'into the muscle'],
    ],
  };
  const xSer = [
    ['ND, HI test', '20', '6.1 log2', '31%', '4 to 9'],
    ['IB, ELISA', '20', '4,820', '48%', 'Raised'],
    ['IBD, ELISA', '20', '2,140', '62%', 'Low and uneven'],
    ['AI H9N2, HI test', '20', 'Negative', '–', 'No reaction'],
    ['EDS, HI test', '20', '5.4 log2', '22%', 'After vaccine'],
    ['ILT, ELISA', '20', 'Negative', '–', 'No reaction'],
    ['AE, ELISA', '20', '3,010', '29%', 'After vaccine'],
    ['CAV, ELISA', '20', '4,400', '35%', 'Exposed'],
    ['Reovirus, ELISA', '20', '2,650', '41%', 'Exposed'],
    ['MG, plate and ELISA', '20', '3 of 20 positive', '–', 'Retest'],
    ['MS, plate and ELISA', '20', 'Negative', '–', 'No reaction'],
    ['Salmonella Pullorum and Gallinarum', '20', 'Negative', '–', 'No reaction'],
    ['Salmonella Enteritidis, ELISA', '20', 'Negative', '–', 'No reaction'],
  ];
  const xMol = [
    ['ND virus, F gene', 'Not detected', '–', ''],
    ['ND virus, virulent type', 'Not detected', '–', ''],
    ['IB virus, all types', 'Detected', '24.6', 'Tracheal swab'],
    ['IB variant 793B', 'Detected', '26.1', 'Tracheal swab'],
    ['AI virus, M gene', 'Not detected', '–', ''],
    ['AI H5', 'Not detected', '–', ''],
    ['AI H9', 'Not detected', '–', ''],
    ['IBD virus, VP2 gene', 'Detected', '31.8', 'Bursa'],
    ['ILT virus', 'Not detected', '–', ''],
    ['Fowl adenovirus', 'Not detected', '–', ''],
    ['CAV', 'Not detected', '–', ''],
    ['Reovirus', 'Not detected', '–', ''],
    ['Marek’s disease virus', 'Not detected', '–', ''],
    ['Mycoplasma gallisepticum', 'Not detected', '–', ''],
    ['Mycoplasma synoviae', 'Detected', '33.0', 'Tracheal swab'],
    ['Avibacterium paragallinarum', 'Not detected', '–', ''],
    ['Ornithobacterium (ORT)', 'Not detected', '–', ''],
    ['Salmonella species', 'Not detected', '–', ''],
    ['E. coli virulence genes', 'Detected', '27.4', 'Liver'],
    ['Clostridium perfringens, netB', 'Not detected', '–', ''],
  ];
  const xFeed = (k) => FX.tools.feed.exd(k);
  const EXF = [
    {
      id: 'ex-visit',
      k: 'cr',
      f: 'gl',
      n: 'Full visit report, laying flock.csv',
      d: 0,
      use: 'rep',
      mk: (f) => xC(xRows(xVis(f))),
    },
    {
      id: 'ex-crpdf',
      k: 'cr',
      f: 'sl',
      n: 'Full visit report, broilers.pdf',
      d: 1,
      use: 'rep',
      mk: (f) => {
        const m = xVis(f, 1);
        return xPdf('Farm visit report', [
          ...m.top.map((r) => r.join(': ')),
          { h: 'Daily record' },
          { t: m.day.map((r) => r.map(String)) },
          { h: 'Findings' },
          ...m.end.map((r) => r.join(': ')),
        ]);
      },
    },
    {
      id: 'ex-brday',
      k: 'perf',
      f: 'sl',
      n: 'Broiler daily record.xlsx',
      by: 'Suresh',
      d: 0,
      use: 'rep fp:perf fp:farm',
      mk: (f) => xXls([['Daily record', xRows(xVis(f, 1))]]),
    },
    {
      id: 'ex-week',
      k: 'perf',
      f: 'gl',
      n: 'Weekly performance, 3 sheds.csv',
      by: 'Prasad',
      d: 0,
      use: 'fp:perf fp:farm rep',
      mk: () => xC(xWeek()),
    },
    {
      id: 'ex-comp',
      v: 2,
      k: 'perf',
      f: 'gl',
      n: 'Company performance, 3 farms.xlsx',
      by: 'Prasad',
      d: 0,
      use: 'fp:farm fp:perf',
      mk: () => {
        const o = [
            [
              'Date',
              'Farm name',
              'Farmer',
              'Village',
              'Shed',
              'Bird type',
              'Breed',
              'Age, weeks',
              'Live birds',
              'Mortality',
              'Feed g a bird',
              'Water ml a bird',
              'Hen day %',
              'Egg weight g',
              'Body weight g',
              'Uniformity %',
              'Shed temperature C',
              'Humidity %',
              'Ammonia ppm',
            ],
          ],
          r = xR(17);
        for (const [f, w, v, l] of [
          [
            'Godavari Layer Farm',
            'Lakshmi',
            'Undrajavaram, West Godavari',
            [
              ['SHED-01', 'Layer', 'Bovans White', 38, 11940, 110, 92.5, 1535],
              ['SHED-02', 'Layer', 'Bovans White', 38, 11810, 111, 93.1, 1540],
              ['SHED-03', 'Layer', 'BV-300', 14, 9620, 68, 0, 1080],
            ],
          ],
          [
            'Sai Krishna Layers',
            'Krishna Rao',
            'Attili, West Godavari',
            [
              ['Shed 1', 'Layer', 'BV-300', 52, 14800, 108, 86.4, 1560],
              ['Shed 2', 'Layer', 'Hy-Line W-80', 29, 15150, 104, 95.2, 1490],
            ],
          ],
          [
            'Vasista Broilers',
            'Srinu',
            'Kovvur, East Godavari',
            [
              ['1', 'Broiler', 'Vencobb 430Y', 3, 8200, 92, 0, 860],
              ['2', 'Broiler', 'Vencobb 430Y', 5, 7900, 176, 0, 1980],
            ],
          ],
        ])
          for (const [s, t, b, a, n, fe, h, bw] of l)
            for (let d = -6; d <= 0; d++)
              o.push([
                xD(d),
                f,
                w,
                v,
                s,
                t,
                b,
                a,
                n - (d + 6) * 3,
                2 + Math.round(r() * 4),
                +(fe + d * 0.3 + r()).toFixed(1),
                Math.round(fe * 1.95 + r() * 9),
                h ? +(h + d * 0.1 + r() * 0.4).toFixed(1) : '',
                h ? +(57 + r() * 3).toFixed(1) : '',
                bw + d * 6,
                Math.round(82 + r() * 6),
                +(27 + r() * 3).toFixed(1),
                Math.round(62 + r() * 9),
                Math.round(8 + r() * 7),
              ]);
        return xXls([['All sheds', o]]);
      },
    },
    {
      id: 'ex-bw',
      k: 'bw',
      f: 'gl',
      n: 'Body weight and uniformity.csv',
      d: 2,
      use: 'rep',
      mk: (f) => {
        const r = xR(9),
          w = Array.from({ length: 50 }, () => Math.round(1520 + (r() + r() + r() - 1.5) * 190)),
          m = w.reduce((a, b) => a + b) / 50;
        return xC([
          ['Farm', f.n],
          ['Shed', f.sh],
          ['Date', xD(-2)],
          ['Birds weighed', 50],
          ['Body weight', m.toFixed(0) + ' g'],
          ['Uniformity', Math.round(w.filter((x) => Math.abs(x - m) <= m * 0.1).length * 2) + '%'],
          ['Standard body weight', '1530 g'],
          [],
          ['Bird', 'Weight g'],
          ...w.map((x, i) => ['Bird ' + (i + 1), x]),
        ]);
      },
    },
    {
      id: 'ex-inv',
      k: 'inv',
      f: 'gl',
      n: 'Closing stock.xlsx',
      by: 'Prasad',
      d: 0,
      use: 'fp:inv',
      mk: () =>
        xXls([
          [
            'Stock',
            [
              ['Item', 'Bags', 'Kg per bag', 'Closing stock kg', 'Rate'],
              ['Maize', 300, 60, 18000, 30],
              ['Soya DOC 46%', 130, 50, 6500, 73.5],
              ['DORB', 60, 50, 3000, 23.5],
              ['Marble chips', 80, 50, 4000, 6],
              ['Lime stone powder', 30, 50, 1500, 4],
              ['DCP', 12, 50, 600, 55],
              ['Salt', 6, 50, 300, 8],
              ['Soda bicarb', 4, 25, 100, 40],
              ['DL Methionine', 4, 25, 100, 300],
              ['L-Lysine HCl', 4, 25, 100, 140],
              ['L-Threonine', 2, 25, 50, 160],
              ['L-Valine', 1, 25, 25, 600],
              ['Vitamin premix', 2, 25, 50, 600],
              ['Trace mineral premix', 4, 25, 100, 120],
              ['Choline chloride', 2, 25, 50, 90],
              ['Phytase', 1, 20, 20, 600],
              ['Toxin binder', 4, 25, 100, 110],
              ['Soya oil', 5, 15, 75, 115],
            ],
          ],
        ]),
    },
    {
      id: 'ex-invp',
      k: 'inv',
      f: 'gl',
      n: 'Stock slip, handwritten.jpg',
      by: 'Lakshmi',
      d: 1,
      use: 'fp:inv',
      mk: () =>
        xPic('Stock on hand', [
          'Maize      120 bags x 60 kg',
          'Soya DOC   2.4 ton',
          'DORB       18 bags',
          'Stone grit 35 bags',
          'DCP        4 bags',
          'Salt       60 kg',
          'Methionine 22 kg',
          'Vit premix 10 kg',
        ]),
    },
    {
      id: 'ex-form',
      k: 'feed',
      f: 'gl',
      n: 'FarmX layer formula.pdf',
      d: 3,
      use: 'fp:form',
      mk: () => {
        const x = xFeed('form');
        return xPdf('Example layer formula', [
          `Farm: Godavari Layer Farm`,
          `Shed: SHED-01`,
          x.top,
          { h: 'Formula per 1,000 kg' },
          { w: [0.7, 0.3], t: [['Ingredient', 'Kg'], ...x.rows] },
          { h: 'Nutrients' },
          { w: [0.36, 0.22, 0.27, 0.15], t: [['Nutrient', 'In the feed', 'Standard', 'Check'], ...x.nut] },
        ]);
      },
    },
    {
      id: 'ex-form2',
      k: 'feed',
      f: 'sl',
      n: 'Broiler formulas, 3 ages.xlsx',
      d: 4,
      use: 'fp:form',
      mk: () =>
        xXls([
          [
            'Formulas',
            [
              ['Vencobb 430Y broiler formulas'],
              ['Ingredient', 'Starter kg', 'Grower kg', 'Finisher kg'],
              ['Maize', 545, 590, 625],
              ['Soybean meal 46%', 375, 325, 275],
              ['Soybean oil', 28, 38, 55],
              ['DCP', 18, 16, 14],
              ['Limestone powder', 13, 12, 11.5],
              ['Salt', 2.8, 2.6, 2.4],
              ['Sodium bicarbonate', 2, 2, 2],
              ['DL-Methionine', 3.2, 2.8, 2.4],
              ['L-Lysine HCl', 2.8, 2.4, 2.2],
              ['L-Threonine', 1, 0.8, 0.7],
              ['Vitamin premix', 0.5, 0.5, 0.5],
              ['Trace mineral premix', 1, 1, 1],
              ['Choline chloride', 0.8, 0.7, 0.6],
              ['Phytase', 0.1, 0.1, 0.1],
              ['Coccidiostat', 0.5, 0.5, 0],
              ['Toxin binder', 1, 1, 1],
            ],
          ],
        ]),
    },
    {
      id: 'ex-formp',
      k: 'feed',
      f: 'gl',
      n: 'Feed mix, handwritten.jpg',
      by: 'Lakshmi',
      d: 5,
      use: 'fp:form',
      mk: () =>
        xPic('Layer mash, 1 ton', [
          'Maize       560 kg',
          'Soya DOC    235 kg',
          'DORB         75 kg',
          'Stone       105 kg',
          'DCP          14 kg',
          'Salt        3.5 kg',
          'Methionine  1.4 kg',
          'Vit + min   2.5 kg',
        ]),
    },
    {
      id: 'ex-wat1',
      k: 'wat',
      f: 'gl',
      n: 'Water test, borewell.pdf',
      d: 2,
      use: 'lr:water lab',
      mk: () => xLab('Water analysis report', 'water', XV.wat1, 'Borewell, last nipple of shed 1', 2, 'Example'),
    },
    {
      id: 'ex-wat2',
      k: 'wat',
      f: 'sl',
      n: 'Water test, treated line.xlsx',
      d: 6,
      use: 'lr:water lab',
      mk: () => xXls([['Water', xLabRows('water', XV.wat2, 'Treated line, last nipple of shed 3', 6)]]),
    },
    {
      id: 'ex-watp',
      k: 'wat',
      f: 'gl',
      n: 'Water slip, handwritten.jpg',
      by: 'Prasad',
      d: 9,
      use: 'lr:water',
      mk: () =>
        xPic('Borewell water test', [
          'pH            7.9',
          'TDS           1180 mg/l',
          'Hardness      420 mg/l',
          'Iron          0.62 mg/l',
          'Nitrate       58 mg/l',
          'Chlorine      0.1 mg/l',
          'Coliforms     240 / 100 ml',
          'E. coli       12 / 100 ml',
        ]),
    },
    {
      id: 'ex-fl',
      k: 'frep',
      f: 'gl',
      n: 'Layer feed nutrient analysis.pdf',
      d: 3,
      use: 'lr:feed lab',
      mk: () => xLab('Feed nutrient analysis', 'feed', XV.fl, 'Layer mash, bin 1', 3, 'Example'),
    },
    {
      id: 'ex-fb',
      k: 'frep',
      f: 'sl',
      n: 'Broiler feed nutrient analysis.csv',
      d: 4,
      use: 'lr:feed lab',
      mk: () => xC(xLabRows('feed', XV.fb, 'Broiler grower crumble', 4)),
    },
    {
      id: 'ex-res',
      k: 'lab',
      f: 'gl',
      n: 'Residues and toxins, all tests.pdf',
      d: 3,
      use: 'lr:res lab',
      mk: () => xLab('Residue and toxin analysis', 'res', XV.res, 'Layer mash, bin 1', 3, 'Example'),
    },
    {
      id: 'ex-ser',
      k: 'ser',
      f: 'gl',
      n: 'Serology, 13 tests.pdf',
      d: 5,
      use: 'lab',
      mk: (f) =>
        xPdf('Serology report', [
          'Laboratory: Example laboratory',
          `Farm: ${f.n}, ${f.sh}`,
          `Report date: ${xD(-5)}`,
          'Sample: 20 blood samples',
          { t: [['Test', 'Birds', 'Mean titre', 'CV', 'Reading'], ...xSer], w: [0.36, 0.1, 0.2, 0.1, 0.24] },
        ]),
    },
    {
      id: 'ex-mol',
      k: 'mol',
      f: 'sl',
      n: 'PCR panel, 20 targets.pdf',
      d: 4,
      use: 'lab',
      mk: (f) =>
        xPdf('Molecular test report', [
          'Laboratory: Example laboratory',
          `Farm: ${f.n}, ${f.sh}`,
          `Report date: ${xD(-4)}`,
          { t: [['Target', 'Result', 'Ct value', 'Sample'], ...xMol], w: [0.42, 0.2, 0.15, 0.23] },
        ]),
    },
    ...[
      ['gl', 'Layer vaccine schedule.csv', 'csv'],
      ['sl', 'Broiler vaccine schedule.pdf', 'pdf'],
      ['gb', 'Breeder vaccine schedule.csv', 'csv'],
    ].map(([f, n, t]) => ({
      id: 'ex-vx' + f,
      k: 'vx',
      f,
      n,
      d: 7,
      use: 'list',
      mk: () =>
        t === 'csv'
          ? xT(xVx[f].map((r) => `Day ${r[0]} - ${r[1]} - ${r[2]}`).join('\n'))
          : xPdf('Broiler programme by age', [...xVx[f].map((r) => `Day ${r[0]} - ${r[1]} - ${r[2]}`)]),
    })),
    {
      id: 'ex-vxp',
      k: 'vx',
      f: 'gl',
      n: 'Hatchery vaccine card.jpg',
      by: 'Lakshmi',
      d: 12,
      use: 'list',
      mk: () =>
        xPic('Vaccine programme', [
          'Day 1    Mareks  S/C',
          'Day 5    Lasota  eye drop',
          'Day 14   Gumboro  water',
          'Day 28   Lasota  water',
          'Week 6   Coryza  I/M',
          'Week 8   Fowl pox  wing',
          'Week 9   R2B  S/C',
        ]),
    },
    {
      id: 'ex-dis',
      k: 'dis',
      f: 'gl',
      n: 'Shed disinfection plan.pdf',
      d: 8,
      use: '',
      mk: (f) =>
        xPdf('Shed disinfection plan', [
          `Farm: ${f.n}, ${f.sh}`,
          'Follow the product label for the dose and contact time.',
          {
            w: [0.1, 0.42, 0.48],
            t: [
              ['Day', 'Step', 'Check'],
              ...[
                ['0', 'Remove birds, feed and litter', 'No litter left in corners'],
                ['1', 'Dry clean, then soak with detergent', 'All dust off fans and beams'],
                ['2', 'Pressure wash from roof to floor', 'No visible dirt'],
                ['3', 'Repair, then let the shed dry', 'Floor dry to the touch'],
                ['4', 'Disinfect floor, walls and equipment', 'Contact time on the label kept'],
                ['5', 'Clean and flush the water lines', 'Slime gone at the last drinker'],
                ['6', 'Treat for beetles and rodents', 'Bait points mapped'],
                ['7', 'Fumigate or fog, shed closed', 'Trained person with mask and gloves'],
                ['9', 'Air the shed, take swabs', 'Total count and Salmonella'],
                ['14', 'New litter and birds', 'Swab results are in'],
              ],
            ],
          },
        ]),
    },
    {
      id: 'ex-bio',
      k: 'bio',
      f: 'gl',
      n: 'Biosecurity checklist.pdf',
      d: 10,
      use: '',
      mk: (f) =>
        xPdf('Biosecurity checklist', [
          `Farm: ${f.n}, ${f.sh}`,
          {
            w: [0.52, 0.16, 0.32],
            t: [
              ['Point', 'Now', 'Next step'],
              ...[
                ['Fence and one locked gate', 'Yes', ''],
                ['Visitor book filled in', 'Partly', 'Name one person'],
                ['Vehicle wheel dip or spray', 'No', 'Build a dip at the gate'],
                ['Boots and clothes for each shed', 'Partly', 'Add 3 pairs'],
                ['Foot dip changed every day', 'Yes', ''],
                ['Wild birds kept out', 'No', 'Net the side of shed 2'],
                ['Rodent bait points checked weekly', 'Yes', ''],
                ['Dead birds removed twice a day', 'Yes', ''],
                ['Disposal pit covered', 'Partly', 'Fix the lid'],
                ['Water chlorine tested at last drinker', 'No', 'Buy a test kit'],
                ['Egg trays cleaned', 'Partly', 'Use plastic trays'],
                ['Workers keep no birds at home', 'Yes', ''],
              ],
            ],
          },
        ]),
    },
    {
      id: 'ex-ph1',
      k: 'pho',
      f: 'gl',
      n: 'Birds at the feeder.jpg',
      by: 'Prasad',
      d: 1,
      use: 'photo',
      mk: () => xImg('f-whem'),
    },
    { id: 'ex-ph2', k: 'pho', f: 'gl', n: 'Maize sample.jpg', d: 3, use: 'photo', mk: () => xImg('f-maize') },
    {
      id: 'ex-ph3',
      k: 'pho',
      f: 'sl',
      n: 'Soybean meal sample.jpg',
      by: 'Ravi',
      d: 2,
      use: 'photo',
      mk: () => xImg('f-sbm'),
    },
    { id: 'ex-pri', k: 'imp', f: 'gl', n: 'Ingredient prices.csv', d: 0, use: 'priceIn', mk: () => xC(xFeed('price')) },
    {
      id: 'ex-lot',
      k: 'imp',
      f: 'gl',
      n: 'Ingredient lots, all tests.csv',
      d: 1,
      use: 'lotIn',
      mk: () => xC(xFeed('lots')),
    },
    {
      id: 'ex-soy',
      k: 'imp',
      f: 'gl',
      n: 'Soybean meal lab test.txt',
      d: 2,
      use: 'labFile',
      mk: () =>
        new Blob(
          [
            [
              'Report: example for testing',
              'Sample: Soybean meal lot SBM-118',
              'Moisture: 11.2 %',
              'Metabolizable energy: 2280 kcal/kg',
              'Crude protein: 46.3 %',
              'Ether extract: 1.4 %',
              'Crude fibre: 4.6 %',
              'NDF: 11.8 %',
              'ADF: 6.9 %',
              'Sand and silica: 0.8 %',
              'Ash: 6.4 %',
              'Starch: 3.2 %',
              'Sugar: 8.1 %',
              'Calcium: 0.34 %',
              'Total phosphorus: 0.63 %',
              'Available phosphorus: 0.21 %',
              'Sodium: 0.03 %',
              'Potassium: 2.05 %',
              'Chloride: 0.04 %',
              'Aflatoxin B1: 4 ppb',
              'Ochratoxin A: ND',
              'Zearalenone: 12 ppb',
              'DON: 90 ppb',
              'Fumonisin: 180 ppb',
              'T-2 toxin: ND',
              'KOH protein solubility: 81 %',
              'Urease: 0.08 pH rise',
              'Trypsin inhibitor: 2.6 mg/g',
              'Reactive lysine: 89 %',
              'Lysine, total: 2.86 %',
              'Methionine, total: 0.63 %',
              'Met + Cys, total: 1.31 %',
              'Threonine, total: 1.82 %',
              'Tryptophan, total: 0.63 %',
              'Arginine, total: 3.37 %',
              'Isoleucine, total: 2.1 %',
              'Valine, total: 2.2 %',
            ].join('\n'),
          ],
          { type: 'text/plain' },
        ),
    },
    {
      id: 'ex-ven',
      k: 'imp',
      f: 'sl',
      n: 'Shed sensor log, 35 days.csv',
      d: 0,
      use: 'ventFile',
      mk: () => {
        const r = xR(3);
        return xC([
          ['Day', 'Temperature C', 'Humidity %', 'Air speed m/s'],
          ...Array.from({ length: 35 }, (_, i) => [
            i + 1,
            +(33 - i * 0.33 + r() * 1.2).toFixed(1),
            Math.round(58 + r() * 14),
            +(0.15 + i * 0.05 + r() * 0.1).toFixed(2),
          ]),
        ]);
      },
    },
    ...[
      ['ex-nir', 'NIR calibration set, 60 samples.csv', 60, 'spIn', 1],
      ['ex-nir2', 'NIR readings to predict.csv', 8, 'spRead', 0],
    ].map(([id, n, m, use, ref]) => ({
      id,
      k: 'imp',
      f: 'gl',
      n,
      d: 4,
      use,
      mk: () => {
        const u = xR(ref ? 11 : 23),
          g = (x, c, w) => Math.exp(-(((x - c) / w) ** 2)),
          W = Array.from({ length: 60 }, (_, i) => 1100 + i * 24);
        return xC([
          ['sample', ...(ref ? ['crude protein'] : []), ...W],
          ...Array.from({ length: m }, (_, i) => {
            const cp = 42 + 8 * u(),
              mo = 9 + 5 * u(),
              fa = 1 + 2 * u(),
              sc = 0.85 + 0.3 * u(),
              of = 0.1 * u();
            return [
              (ref ? 'P' : 'S') + (i + 1),
              ...(ref ? [(cp + 0.5 * (u() - 0.5)).toFixed(2)] : []),
              ...W.map((w) =>
                (
                  of +
                  sc *
                    (0.3 +
                      0.0002 * (w - 1100) +
                      cp * 0.006 * g(w, 2180, 40) +
                      cp * 0.004 * g(w, 1510, 45) +
                      mo * 0.02 * g(w, 1940, 35) +
                      mo * 0.01 * g(w, 1450, 40) +
                      fa * 0.02 * g(w, 1725, 20)) +
                  0.001 * (u() - 0.5)
                ).toFixed(5),
              ),
            ];
          }),
        ]);
      },
    })),
    {
      id: 'ex-prod',
      k: 'imp',
      f: 'gl',
      n: 'FarmX product list, 8 types.csv',
      d: 5,
      use: 'fxIn',
      mk: () => xC(xFeed('prod')),
    },
    {
      id: 'ex-crm',
      k: 'imp',
      f: 'gl',
      n: 'Company call list.csv',
      d: 0,
      use: 'crmf',
      mk: () =>
        xC([
          CH,
          ...[
            [
              'Vasavi Layers',
              'Mohan',
              '98480 00001',
              'Tanuku',
              'Phytase trial',
              'Show the 21-day trial result',
              'High',
              0,
            ],
            [
              'Kalyani Broiler Farm',
              'Rambabu',
              '98480 00002',
              'Eluru',
              'Toxin binder',
              'Wet litter complaint, explain dosing',
              'High',
              1,
            ],
            [
              'Siri Hatcheries',
              'Dr. Anitha',
              '98480 00003',
              'Nuzvid',
              'Vaccine programme',
              'Review titres with the breeder team',
              'Normal',
              3,
            ],
            [
              'Surya Feeds',
              'Kishore',
              '98480 00004',
              'Anaparthy',
              'Layer 5% premix',
              'First meeting with the mill manager',
              'Normal',
              5,
            ],
            [
              'Delta Poultry',
              'Sekhar',
              '98480 00005',
              'Bhimavaram',
              'Water acidifier',
              'Follow up on the water test',
              'Low',
              7,
            ],
          ].map((r) => [...r.slice(0, 7), xD(r[7])]),
        ]),
    },
  ];
  const exF = (id) => EXF.find((x) => x.id === id),
    exM = {
      csv: 'text/csv',
      txt: 'text/plain',
      pdf: 'application/pdf',
      jpg: 'image/jpeg',
      xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    };
  /* example files are put in once; removing them, or clearing the examples, keeps them out */
  function exSeed(again) {
    const up = S.exg === 1 && !again;
    if (S.exg >= 2 && !again) return;
    S.exg = 2;
    if (up && !S.files.some((f) => f.ex)) return;
    const have = new Set(S.files.map((f) => f.id));
    for (const id of ['gl', 'sl', 'gb']) if (!farm(id)) S.farms.push(seedF().find((f) => f.id === id));
    for (const x of EXF)
      if (!have.has(x.id) && (!up || x.v === 2))
        S.files.push({
          id: x.id,
          farm: x.f,
          k: x.k,
          n: x.n,
          t: exM[x.n.split('.').pop()],
          z: 0,
          at: Date.now() - x.d * 864e5 - (EXF.indexOf(x) + 1) * 6e4,
          by: x.by || '',
          chat: '',
          ex: 1,
        });
    const m = (S.chats.gl1 ??= []);
    if (!m.some((q) => q.file === 'ex-inv')) {
      m.push(
        { t: 'Doctor, this is our closing stock. Please send the feed plan.', at: Date.now() - 26e5, ex: 1 },
        { file: 'ex-inv', t: '', at: Date.now() - 25e5, ex: 1 },
      );
      const f = S.files.find((f) => f.id === 'ex-inv');
      if (f) f.chat = 'gl1';
    }
  }
  const exDrop = () => {
    S.files = S.files.filter((f) => !f.ex);
    for (const k in S.chats)
      S.chats[k] = S.chats[k].filter((m) => !(m.ex && (m.file?.startsWith('ex-') || /closing stock/.test(m.t))));
  };
  A.exOn = () => {
    exSeed(1);
    save();
    render();
    toast('Example reports added');
  };
  A.exOff = () => {
    const o = JSON.stringify([S.files, S.chats]);
    exDrop();
    render();
    undoT('Example reports removed.', () => {
      [S.files, S.chats] = JSON.parse(o);
    });
  };
  /* --- typed lab reports are read here, without Claude, when nearly every line matches a known test and unit --- */
  const lNr = (s) => xL(s).toLowerCase().replace(/[",]/g, ' ').replace(/\s+/g, ' ').trim();
  function lText(txt, k) {
    const T = LT[k].map((t) => [lNr(t.n), lNr(t.u), t.id]).sort((a, b) => b[0].length - a[0].length),
      v = {};
    let c = 0,
      o = { lab: '', date: '', sample: '', other: [] };
    for (const ln of txt.join('\n').split('\n')) {
      const s = lNr(ln);
      if (!s) continue;
      let m;
      if ((m = /^(?:laboratory|lab(?: name)?)\s*: *(.+)/i.exec(s)))
        o.lab ||= ln
          .slice(ln.indexOf(':') + 1)
          .replace(/["]|,+\s*$/g, '')
          .trim();
      else if ((m = /^sample[^:]*: *(.+)/i.exec(s)))
        o.sample ||= ln
          .slice(ln.indexOf(':') + 1)
          .replace(/["]|,+\s*$/g, '')
          .trim();
      else if (/^(report )?date[^:]*:/.test(s)) o.date ||= dateR(s);
      const val = '([<>]? ?\\d+(?:\\.\\d+)?|nd|bdl|blq|nil|absent|present|not detected|tntc)',
        t = T.find(([n]) => s.startsWith(n + ' ')),
        r = t && new RegExp('^' + val + '(?: (.*))?$').exec(s.slice(t[0].length + 1));
      if (r && (!t[1] || (r[2] || '').startsWith(t[1]) || ((r[2] || '') === '' && /^[a-z]/.test(r[1])))) {
        c++;
        v[t[2]] ??= /^\D+$/.test(r[1])
          ? r[1].replace(/^./, (x) => x.toUpperCase()).replace(/^(Nd|Bdl|Blq)$/, (x) => x.toUpperCase())
          : r[1].replace(' ', '');
      } else if (
        /^[a-z][^:]{2,60} ([<>]? ?\d[\d.]*|nd|bdl|absent|present|not detected) (%|mg|ug|ppb|ppm|cfu|per|kcal|ntu|hazen|mv|mpn|µ|ph rise)/.test(
          s,
        )
      )
        c++;
    }
    o.values = Object.entries(v).map(([id, value]) => ({ id, value }));
    o.ok = o.values.length >= 5 && o.values.length >= c * 0.9;
    return o;
  }
  /* a water, feed or residue file opened from the Gallery goes straight into a new lab report */
  A.lrgo = async (id) => {
    const x = S.files.find((f) => f.id === id),
      b = await getF(id);
    if (!x || !b) return toast('That file is not stored in this browser');
    if (dlg.open) dlg.close();
    A.lrnew({ wat: 'water', frep: 'feed', lab: 'res' }[x.k]);
    const r = LR(),
      f = farm(x.farm);
    if (f) {
      r.farm = f.id;
      r.sp = TY[f.type] || 'layer';
      const B = FD().breeds(r.sp);
      r.br = (B.find((b) => b.n.toLowerCase().includes(String(f.br).toLowerCase())) || B[0]).id;
      r.pg = '';
    }
    render();
    lFile([new File([b], x.n, { type: x.t })]);
  };
  /* --- previews of PDF and Excel files --- */
  async function gPrev(x, b) {
    if (/pdf/.test(x.t)) {
      await loadJS('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js');
      const L = window.pdfjsLib;
      L.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      const p = await L.getDocument({ data: await b.arrayBuffer() }).promise,
        o = [];
      for (let i = 1; i <= Math.min(p.numPages, 4); i++) {
        const g = await p.getPage(i),
          v = g.getViewport({ scale: 1.6 }),
          c = document.createElement('canvas');
        c.width = v.width;
        c.height = v.height;
        await g.render({ canvasContext: c.getContext('2d'), viewport: v }).promise;
        o.push(`<img class="gpv" src="${c.toDataURL('image/jpeg', 0.85)}" alt="Page ${i} of ${esc(x.n)}">`);
      }
      return o.join('');
    }
    const { txt } = await openFiles([new File([b], x.n, { type: x.t })]),
      R = FX.tools.feed.rcsv(txt.join('\n'));
    return `<div class="gtb"><table>${R.slice(0, 70)
      .map(
        (r) =>
          `<tr>${r
            .slice(0, 16)
            .map((c) => `<td>${esc(c)}</td>`)
            .join('')}</tr>`,
      )
      .join(
        '',
      )}</table></div>${R.length > 70 || R.some((r) => r.length > 16) ? '<p class="hint">Only the first part is shown.</p>' : ''}`;
  }
