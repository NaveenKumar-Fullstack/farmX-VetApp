  /* ===== NEEDS ===== */
  /* the bird type comes from the open formula */
  const needTabs = () => '';
  /* typical birds by age, used only to fill the boxes: broilers by day, broiler breeders by week */
  const GRO = {
    broiler: {
      bw: [
        [1, 0.06],
        [7, 0.21],
        [14, 0.53],
        [21, 1.02],
        [28, 1.68],
        [35, 2.4],
        [42, 3.1],
        [49, 3.8],
      ],
      gain: [
        [1, 14],
        [7, 33],
        [14, 60],
        [21, 84],
        [28, 99],
        [35, 104],
        [42, 102],
        [49, 95],
      ],
      fi: [
        [1, 13],
        [7, 35],
        [14, 70],
        [21, 110],
        [28, 148],
        [35, 181],
        [42, 212],
        [49, 232],
      ],
      temp: [
        [1, 32],
        [7, 29],
        [14, 27],
        [21, 25],
        [49, 25],
      ],
    },
    hen: {
      bw: [
        [1, 0.15],
        [3, 0.4],
        [5, 0.65],
        [10, 1.1],
        [15, 1.65],
        [20, 2.3],
        [25, 3.1],
        [30, 3.5],
        [40, 3.8],
        [50, 4],
        [64, 4.2],
      ],
      gain: [
        [1, 14],
        [3, 20],
        [5, 15],
        [10, 13],
        [15, 16],
        [20, 22],
        [25, 16],
        [30, 5],
        [40, 3],
        [64, 2],
      ],
      fi: [
        [1, 20],
        [3, 36],
        [5, 42],
        [10, 54],
        [15, 70],
        [20, 102],
        [25, 135],
        [30, 168],
        [40, 165],
        [50, 160],
        [64, 152],
      ],
      hd: [
        [23, 0],
        [25, 15],
        [27, 50],
        [30, 84],
        [35, 83],
        [40, 78],
        [50, 66],
        [60, 54],
        [64, 49],
      ],
      ew: [
        [25, 50],
        [30, 58],
        [40, 65],
        [50, 69],
        [64, 72],
      ],
    },
    male: {
      bw: [
        [1, 0.15],
        [5, 0.85],
        [10, 1.6],
        [15, 2.25],
        [20, 2.95],
        [25, 3.7],
        [40, 4.5],
        [64, 5],
      ],
      gain: [
        [1, 15],
        [5, 24],
        [10, 19],
        [15, 18],
        [20, 20],
        [25, 14],
        [30, 6],
        [64, 2],
      ],
      fi: [
        [1, 24],
        [5, 55],
        [10, 72],
        [15, 88],
        [20, 112],
        [25, 128],
        [40, 140],
        [64, 148],
      ],
    },
    lhen: {
      bw: [
        [1, 0.07],
        [3, 0.19],
        [5, 0.36],
        [10, 0.85],
        [15, 1.2],
        [18, 1.38],
        [20, 1.52],
        [25, 1.62],
        [30, 1.66],
        [40, 1.7],
        [50, 1.73],
        [65, 1.76],
      ],
      gain: [
        [1, 6],
        [3, 10],
        [5, 13],
        [10, 12],
        [15, 9],
        [20, 12],
        [25, 3],
        [30, 1],
        [65, 1],
      ],
      fi: [
        [1, 10],
        [3, 20],
        [5, 30],
        [10, 48],
        [15, 58],
        [18, 66],
        [20, 90],
        [25, 110],
        [40, 111],
        [65, 111],
      ],
      hd: [
        [18, 0],
        [19, 8],
        [20, 40],
        [22, 75],
        [25, 90],
        [30, 91],
        [40, 88],
        [50, 84],
        [65, 76],
      ],
      ew: [
        [18, 43],
        [20, 46],
        [25, 54],
        [30, 57.5],
        [40, 60],
        [50, 61.5],
        [65, 63],
      ],
    },
    lmale: {
      bw: [
        [1, 0.075],
        [5, 0.43],
        [10, 1.05],
        [15, 1.6],
        [20, 1.95],
        [25, 2.15],
        [40, 2.35],
        [65, 2.5],
      ],
      gain: [
        [1, 7],
        [5, 17],
        [10, 17],
        [15, 13],
        [20, 8],
        [25, 4],
        [40, 1],
        [65, 1],
      ],
      fi: [
        [1, 10],
        [5, 35],
        [10, 57],
        [15, 70],
        [20, 79],
        [25, 82],
        [40, 82],
        [65, 85],
      ],
    },
  };
  /* typical flock per breed guide; gain is worked out from the weights */
  const curve = (bw, o) => ({
    bw,
    gain: bw.map((p, i) => {
      const [a, b] = i < bw.length - 1 ? [p, bw[i + 1]] : [bw[i - 1], p];
      return [p[0], ((b[1] - a[1]) * 1000) / 7 / (b[0] - a[0])];
    }),
    ...o,
  });
  Object.assign(GRO, {
    ps308hen: curve(
      [
        [1, 0.145],
        [2, 0.26],
        [3, 0.38],
        [4, 0.49],
        [6, 0.68],
        [8, 0.86],
        [10, 1.04],
        [12, 1.22],
        [14, 1.425],
        [16, 1.655],
        [18, 1.915],
        [20, 2.215],
        [22, 2.575],
        [24, 2.915],
        [25, 3.08],
        [26, 3.235],
        [28, 3.455],
        [30, 3.555],
        [32, 3.62],
        [35, 3.68],
        [40, 3.78],
        [45, 3.88],
        [50, 3.965],
        [55, 4.04],
        [60, 4.115],
        [64, 4.175],
      ],
      {
        fi: [
          [1, 22],
          [2, 27],
          [3, 30],
          [4, 33],
          [6, 38],
          [8, 44],
          [10, 51],
          [12, 57],
          [14, 66],
          [16, 76],
          [18, 85],
          [20, 98],
          [22, 109],
          [24, 119],
          [25, 135],
          [26, 153],
          [28, 168],
          [30, 168],
          [32, 168],
          [35, 168],
          [40, 167],
          [45, 165],
          [50, 162],
          [55, 159],
          [60, 157],
          [64, 155],
        ],
        hd: [
          [24, 0],
          [25, 4.9],
          [26, 27.6],
          [28, 77.6],
          [30, 87.5],
          [32, 86.5],
          [35, 84],
          [40, 79],
          [45, 72.7],
          [50, 66.7],
          [55, 60.7],
          [60, 54.7],
          [64, 49.9],
        ],
        ew: [
          [25, 50.1],
          [26, 52.3],
          [28, 55.5],
          [30, 58],
          [32, 59.8],
          [35, 61.6],
          [40, 63.7],
          [45, 65.4],
          [50, 67.2],
          [55, 68.8],
          [60, 70],
          [64, 70.4],
        ],
      },
    ),
    ps308male: curve(
      [
        [1, 0.15],
        [2, 0.32],
        [3, 0.525],
        [4, 0.755],
        [6, 1.13],
        [8, 1.42],
        [10, 1.67],
        [12, 1.92],
        [14, 2.17],
        [16, 2.42],
        [18, 2.715],
        [20, 3.035],
        [22, 3.355],
        [24, 3.675],
        [25, 3.825],
        [26, 3.96],
        [28, 4.09],
        [30, 4.15],
        [32, 4.21],
        [35, 4.3],
        [40, 4.45],
        [45, 4.6],
        [50, 4.75],
        [55, 4.9],
        [60, 5.05],
        [64, 5.17],
      ],
      {
        fi: [
          [1, 33],
          [2, 42],
          [3, 49],
          [4, 54],
          [6, 61],
          [8, 65],
          [10, 69],
          [12, 74],
          [14, 80],
          [16, 87],
          [18, 93],
          [20, 102],
          [22, 112],
          [24, 121],
          [25, 123],
          [26, 124],
          [28, 126],
          [30, 128],
          [32, 129],
          [35, 132],
          [40, 136],
          [45, 141],
          [50, 145],
          [55, 148],
          [60, 151],
          [64, 154],
        ],
      },
    ),
    pscobb430yhen: curve(
      [
        [1, 0.15],
        [2, 0.285],
        [3, 0.41],
        [4, 0.55],
        [6, 0.76],
        [8, 0.96],
        [10, 1.15],
        [12, 1.33],
        [14, 1.515],
        [16, 1.725],
        [18, 2.005],
        [20, 2.35],
        [22, 2.7],
        [24, 3.12],
        [26, 3.32],
        [28, 3.5],
        [30, 3.66],
        [32, 3.735],
        [35, 3.83],
        [40, 3.94],
        [45, 4.015],
        [50, 4.085],
        [55, 4.135],
        [60, 4.185],
        [65, 4.235],
      ],
      {
        fi: [
          [1, 23],
          [2, 29],
          [3, 35],
          [4, 41],
          [6, 47],
          [8, 51],
          [10, 53],
          [12, 55],
          [14, 61],
          [16, 73],
          [18, 87],
          [20, 102],
          [22, 111],
          [24, 118],
          [28, 164],
          [30, 164],
          [32, 163],
          [35, 161],
          [40, 159],
          [45, 157],
          [50, 155],
          [55, 154],
          [60, 153],
          [65, 152],
        ],
        hd: [
          [24, 0],
          [25, 5],
          [26, 24],
          [28, 76],
          [30, 85.5],
          [32, 85.7],
          [35, 83.2],
          [40, 78.2],
          [45, 72.4],
          [50, 67.4],
          [55, 62.4],
          [60, 57.4],
          [65, 52.2],
        ],
        ew: [
          [25, 51.1],
          [26, 53],
          [28, 56.8],
          [30, 59.7],
          [32, 61.6],
          [35, 63.9],
          [40, 66.2],
          [45, 67.9],
          [50, 68.9],
          [55, 69.7],
          [60, 70.3],
          [65, 70.9],
        ],
      },
    ),
    pscobb430ymale: curve(
      [
        [1, 0.15],
        [2, 0.335],
        [3, 0.52],
        [4, 0.69],
        [6, 0.98],
        [8, 1.25],
        [10, 1.51],
        [12, 1.74],
        [14, 1.985],
        [16, 2.25],
        [18, 2.56],
        [20, 2.86],
        [22, 3.28],
        [24, 3.57],
        [26, 3.78],
        [28, 3.96],
        [30, 4.12],
        [35, 4.4],
        [40, 4.565],
        [45, 4.665],
        [50, 4.765],
        [55, 4.84],
        [60, 4.915],
        [65, 4.99],
      ],
      {
        fi: [
          [1, 22],
          [2, 32],
          [3, 40],
          [4, 50],
          [6, 61],
          [8, 67],
          [10, 71],
          [12, 74],
          [14, 76],
          [16, 84],
          [18, 100],
          [20, 108],
          [22, 113],
          [24, 118],
          [26, 121],
          [28, 122],
          [30, 128],
          [35, 130],
          [40, 133],
          [45, 134],
          [50, 137],
          [55, 140],
          [60, 141],
          [65, 142],
        ],
      },
    ),
    pshubbardhen: curve(
      [
        [1, 0.14],
        [2, 0.27],
        [3, 0.41],
        [4, 0.55],
        [6, 0.8],
        [8, 1.015],
        [10, 1.21],
        [12, 1.4],
        [14, 1.605],
        [16, 1.83],
        [18, 2.075],
        [20, 2.345],
        [26, 3.24],
        [28, 3.46],
        [30, 3.56],
        [35, 3.64],
        [40, 3.72],
        [45, 3.795],
        [50, 3.87],
        [55, 3.945],
        [60, 4.02],
        [64, 4.08],
      ],
      {
        fi: [
          [1, 22],
          [2, 30],
          [3, 37],
          [4, 42],
          [6, 49],
          [8, 55],
          [10, 61],
          [12, 66],
          [14, 74],
          [16, 82],
          [18, 89],
          [20, 100],
          [26, 138],
          [28, 171],
          [35, 169],
          [45, 162],
          [64, 153],
        ],
        hd: [
          [24, 0],
          [25, 5],
          [26, 23.3],
          [28, 75.2],
          [30, 87.1],
          [35, 85.5],
          [40, 81],
          [45, 76],
          [50, 70.7],
          [55, 65.4],
          [60, 59.7],
          [64, 55.1],
        ],
        ew: [
          [25, 49],
          [26, 51],
          [28, 55.8],
          [30, 58.3],
          [35, 62.6],
          [40, 65.3],
          [45, 66.3],
          [50, 66.8],
          [55, 67.1],
          [60, 67.4],
          [64, 67.6],
        ],
      },
    ),
    pshubbardmale: curve(
      [
        [1, 0.15],
        [2, 0.32],
        [3, 0.5],
        [4, 0.695],
        [6, 1],
        [8, 1.27],
        [10, 1.53],
        [12, 1.79],
        [14, 2.05],
        [16, 2.32],
        [18, 2.61],
        [20, 2.93],
        [22, 3.25],
        [24, 3.57],
        [26, 3.835],
        [28, 4],
        [30, 4.105],
        [35, 4.22],
        [40, 4.335],
        [45, 4.445],
        [50, 4.56],
        [55, 4.67],
        [60, 4.785],
        [64, 4.875],
      ],
      {
        fi: [
          [1, 25],
          [2, 36],
          [3, 41],
          [4, 46],
          [6, 55],
          [8, 60],
          [10, 66],
          [12, 72],
          [14, 80],
          [16, 90],
          [18, 100],
          [20, 112],
          [22, 122],
          [24, 129],
          [28, 130],
          [30, 131],
          [35, 133],
          [40, 137],
          [45, 140],
          [50, 144],
          [55, 147],
          [60, 151],
          [64, 153],
        ],
      },
    ),
    lphyw80hen: curve(
      [
        [1, 0.067],
        [2, 0.137],
        [3, 0.2],
        [4, 0.264],
        [6, 0.423],
        [8, 0.603],
        [10, 0.766],
        [12, 0.919],
        [14, 1.044],
        [16, 1.156],
        [18, 1.26],
        [20, 1.369],
        [22, 1.469],
        [24, 1.545],
        [26, 1.607],
        [28, 1.647],
        [30, 1.679],
        [35, 1.702],
        [45, 1.713],
        [60, 1.727],
        [75, 1.737],
      ],
      {
        fi: [
          [1, 12],
          [2, 17.5],
          [3, 23.5],
          [4, 28],
          [6, 36],
          [8, 44],
          [10, 52],
          [12, 60],
          [14, 67.5],
          [16, 73.5],
          [18, 81.5],
          [20, 93],
          [22, 106.5],
          [24, 110.5],
          [26, 112.5],
          [35, 112.5],
          [45, 114.5],
          [75, 114.5],
        ],
        hd: [
          [18, 0],
          [20, 27],
          [22, 61],
          [24, 80],
          [26, 91],
          [28, 95],
          [30, 97],
          [35, 96.5],
          [40, 95],
          [45, 93],
          [50, 91],
          [55, 89],
          [60, 87],
          [65, 85],
          [70, 83],
          [75, 81.5],
        ],
        ew: [
          [20, 44.7],
          [22, 48.8],
          [24, 53.9],
          [26, 57.2],
          [28, 58.7],
          [30, 59.7],
          [35, 61.4],
          [40, 62.3],
          [50, 63.2],
          [60, 63.7],
          [75, 64.5],
        ],
      },
    ),
    lphyw80male: curve(
      [
        [1, 0.062],
        [2, 0.124],
        [3, 0.186],
        [4, 0.269],
        [6, 0.508],
        [8, 0.756],
        [10, 0.993],
        [12, 1.134],
        [14, 1.271],
        [16, 1.394],
        [18, 1.461],
        [20, 1.723],
        [22, 1.859],
        [24, 1.969],
        [26, 2.073],
        [28, 2.157],
        [30, 2.219],
        [35, 2.257],
        [45, 2.295],
        [60, 2.324],
        [75, 2.357],
      ],
      { fi: GRO.lmale.fi },
    ),
  });
  const growQ = (sp) => (sp === 'broiler' ? D.needB : D.needP);
  function fillC(q, c, age) {
    if (age == null) return;
    for (const k in c) {
      const v = at(c[k], age);
      q[k] = k === 'bw' ? +v.toFixed(2) : Math.round(v);
    }
  }
  /* breeders: hens sit in needP, males in needP.m; breed, age and temperature are shared */
  function parFill(q, w) {
    fillC(w === 'male' ? q.m : q, GRO[q.breed + w] || GRO[(isLP(q.breed) ? 'l' : '') + w], q.age);
  }
  function growFill(sp) {
    if (sp === 'broiler') fillC(D.needB, GRO.broiler, D.needB.age);
    else ['hen', 'male'].forEach((w) => parFill(D.needP, w));
  }
  function growPhase(sp, q) {
    const l = BR[sp].find((b) => b[0] === q.breed)?.[2] || BR[sp][0][2],
      a = q.age || 0;
    if (sp === 'broiler')
      return (
        l.find((p) => {
          const m = p.label.match(/–(\d+) days/);
          return m && a <= +m[1];
        }) || last(l)
      );
    const male = q.sex === 'male',
      m = l.find((p) => p.fr);
    if (male && m && a >= m.fr) return m;
    const c = l.filter((p) => p.to && (!male || [].concat(p.t.ca)[0] < 1.6)),
      lay = (q.hd || 0) >= 5;
    return c.find((p) => !(p.pre && lay && !male) && a <= (p.pre && !lay ? p.to + 4 : p.to)) || last(c);
  }
  /* Broiler and breeder needs per bird per day. Upkeep and lysine by weight, gain and eggs; other amino acids follow the breed guide's ratio to lysine, minerals its ratio to energy */
  function growNeeds(sp, q) {
    const p = growPhase(sp, q),
      S = std({ sp, breed: q.breed, phase: p.id, eat: q.fi, tgt: {} }),
      w = q.bw || 0,
      g = q.gain || 0,
      t = q.temp ?? 25,
      a = q.age || 0,
      B = sp === 'broiler',
      male = !B && q.sex === 'male',
      em = B || male ? 0 : ((q.hd || 0) / 100) * (q.ew || 0),
      mt = Math.pow(w, 0.75) * (B ? 307.87 - 15.63 * t + 0.3105 * t * t : 192.76 - 6.32 * t + 0.12 * t * t),
      mg = g * (B ? 2.1 + 0.55 * w : a < 19 ? 2.3 : a < 25 ? 3.5 : 5.5),
      mEgg = 2.4 * em,
      ME = mt + mg + mEgg,
      lys =
        (B
          ? 40 * Math.pow(w, 0.75) + g * Math.max(13.3, 11.2 + 2.9 * w)
          : w * (!male ? 50 : isLP(q.breed) ? (a >= 20 ? 110 : 50) : a >= 25 ? 90 : 50) + 16 * g + 14 * em) *
        (1 + (q.allow || 0) / 100),
      d = { me: ME };
    for (const k of AA) if (S[k]) d[k] = (lys * S[k][0]) / S.lys[0];
    for (const k of ['ca', 'avp', 'na']) d[k] = (ME * S[k][0] * 1e4) / S.me[0];
    return { p, S, em, mt, mg, mEgg, ME, d };
  }
  const growForms = (sp) => [
    ...D.forms
      .map((f, i) => [i, f.name, f.sp])
      .filter((x) => x[2] === sp)
      .map((x) => x.slice(0, 2)),
    ['new', 'New ' + sp + ' formula'],
  ];
  const growPick = (sp) => {
    const o = growForms(sp);
    return (o.find((x) => String(x[0]) === String(U.ng)) || o[0])[0];
  };
  function needGrow(sp) {
    const B = sp === 'broiler',
      P = B ? 'needB.' : 'needP.',
      q = growQ(sp),
      n = growNeeds(sp, q),
      ok = q.fi > 0,
      male = !B && q.sex === 'male',
      lay = !B && !male && (q.age || 0) >= 19,
      K = ['me', 'lys', 'met', 'mc', 'thr', 'trp', 'arg', 'ile', 'val', 'ca', 'avp', 'na'];
    U.ng = growPick(sp);
    return page(
      'Nutrient needs',
      B
        ? 'What a broiler needs each day for its weight and growth, turned into feed values for the amount it really eats.'
        : 'What a parent bird needs each day for its weight, growth and eggs, turned into feed values for its daily feed allowance.',
      `<div class="two">${card(
        'The flock',
        `<div class="fr">${sfld(
          'Breed',
          P + 'breed',
          BR[sp].map((x) => [x[0], x[1]]),
        )}${
          B
            ? ''
            : sfld('Birds', P + 'sex', [
                ['hen', 'Hens'],
                ['male', 'Males'],
              ])
        }${fld(B ? 'Age, days' : 'Age, weeks', P + 'age')}${lay ? fld('Hen-day production, %', P + 'hd') + fld('Egg weight, g', P + 'ew') : ''}${fld('Body weight, kg', P + 'bw')}${fld('Weight gain, g/day', P + 'gain')}${fld('Shed temperature, °C', P + 'temp')}${fld(B ? 'Feed eaten, g/bird/day' : 'Feed given, g/bird/day', P + 'fi')}${fld('Extra amino acids for uneven flock, %', P + 'allow')}</div><p class="m">Changing the age fills in typical figures. Type your own weights, gain and feed over them.</p>${stats([B ? stat('Feed per kg gain', q.gain > 0 && ok ? fx(q.fi / q.gain) : '–', 'at this age') : lay ? stat('Egg mass', fx(n.em, 1) + ' g', 'per hen per day') : stat('Weight gain', fk(q.gain || 0) + ' g', 'per bird per day'), stat('Energy need', fx(n.ME, 0) + ' kcal', 'per bird per day'), stat('Feed energy', ok ? fx(conc('me', n.ME, q.fi), 0) : '–', 'kcal/kg at this intake')])}`,
      )}
 ${card(
   'Feed values needed',
   ok
     ? `<p class="m">Breed guide stage: ${esc(n.p.label)}.</p>` +
         tbl(
           ['Nutrient', 'Per bird per day', 'In the feed', 'Breed guide'],
           K.filter((k) => n.d[k] != null).map((k) => [
             N[k].n,
             k === 'me' ? fx(n.d.me, 0) + ' kcal' : fx(n.d[k], 0) + ' mg',
             nv(k, conc(k, n.d[k], q.fi)),
             nv(k, n.S[k][0]),
           ]),
         ) +
         `<div class="fr">${sfld('Use in formula', 'u.ng', growForms(sp))}<div class="end">${btn('Use these targets', 'growUse', 'p')}</div></div>`
     : '<p class="m">Enter the feed eaten.</p>',
 )}</div>
 <div class="two">${card(
   'Where the energy goes',
   tbl(
     ['Use', 'kcal/bird/day', 'Share'],
     [['Body upkeep', n.mt], ...(lay ? [['Eggs', n.mEgg]] : []), ['Weight gain', n.mg]].map((a) => [
       a[0],
       fx(a[1], 0),
       fx(n.ME ? (a[1] / n.ME) * 100 : 0, 0) + '%',
     ]),
   ) +
     `<p class="m">Why: upkeep follows body weight and shed temperature. ${B ? 'Energy and lysine per gram of gain rise as the bird gets heavier.' : 'Lysine follows body weight, gain and egg mass.'} The other amino acids keep the breed guide’s ratio to lysine, and minerals its ratio to energy. The energy and lysine factors are FarmX starting estimates, not breed guide figures, so check them against your own flock results.</p>`,
 )}
 ${card(
   B ? 'If intake changes' : 'If the feed allowance changes',
   ok
     ? tbl(
         [B ? 'Feed eaten' : 'Feed given', 'Energy kcal/kg', 'Lysine %', 'Methionine %', 'Calcium %'],
         [1.1, 1.05, 1, 0.95, 0.9]
           .map((m) => q.fi * m)
           .map((fi) => [
             fx(fi, 0) + ' g',
             fx(conc('me', n.ME, fi), 0),
             fx(conc('lys', n.d.lys, fi)),
             fx(conc('met', n.d.met, fi)),
             fx(conc('ca', n.d.ca, fi)),
           ]),
       ) +
         `<p class="m">${B ? 'Birds that eat less need a richer feed to grow the same.' : 'Parent birds are fed a set amount, so a smaller allowance needs a richer feed.'}</p>` +
         (q.temp >= 30 && (!B || q.age > 21)
           ? note('Above 30 °C birds eat and grow less than this estimate expects. Use the measured feed and gain.')
           : '')
     : '<p class="m">Enter the feed eaten.</p>',
 )}</div>`,
      needTabs(),
    );
  }
  A.growUse = () => {
    const sp = U.nsp,
      q = growQ(sp),
      n = growNeeds(sp, q);
    if (!(q.fi > 0) || !(n.ME > 0)) return toast('Enter the body weight and feed first');
    let i = growPick(sp),
      f;
    if (i === 'new') {
      f = newForm({
        name: `${sp === 'broiler' ? 'Broiler' : 'Breeder'}, ${q.age ?? '–'} ${sp === 'broiler' ? 'days' : 'weeks'}`,
        sp,
        rows: ['maize', 'sbm46', 'dorb', 'soyoil', 'lime', 'dcp', 'salt', 'soda', 'met', 'lyshcl', 'thr'].map((id) => ({
          id,
          kg: 0,
        })),
      });
      D.forms.push(f);
      i = D.forms.length - 1;
    } else f = D.forms[i];
    edited(f);
    f.breed = q.breed;
    f.phase = n.p.id;
    f.eat = q.fi;
    for (const k of ['me', ...AA, 'ca', 'avp'])
      if (n.d[k] != null) f.tgt[k] = [+conc(k, n.d[k], q.fi).toFixed(k === 'me' ? 0 : 4), null];
    flog(f, `Targets set from flock needs at ${q.fi} g intake`);
    U.ng = i;
    U.f = +i;
    U.p = 'form';
    U.ft = 'rules';
  };
  /* Breeder flock: female and male feed side by side */
  const PCV = {
    pscobb430y: 'the Cobb 500 breeder guide',
    pshubbard: 'the Hubbard Efficiency Plus and M77 male guides, except hen feed after peak, which is a FarmX estimate',
    lphyw80: 'the Hy-Line W-80 parent guide, except male feed, which is a FarmX estimate',
    ps308: 'the Ross 308 AP parent stock guide',
  };
  const PSX = ['hen', 'male'],
    PSN = ['Female', 'Male'];
  const parQ = (i) => {
    const q = D.needP,
      o = i ? q.m || {} : q;
    return {
      breed: q.breed,
      age: q.age,
      temp: q.temp,
      sex: PSX[i],
      hd: i ? 0 : q.hd,
      ew: i ? 0 : q.ew,
      bw: o.bw,
      gain: o.gain,
      fi: o.fi,
      allow: o.allow,
    };
  };
  const parOpts = (i) => [
    ...growForms('breeder').slice(0, -1),
    ['new', `New ${PSN[i].toLowerCase()} feed`],
    ['none', 'Do not make'],
  ];
  function parPick(i, id) {
    const v = U[i ? 'gm' : 'gh'],
      o = v != null && parOpts(i).find((x) => String(x[0]) === String(v));
    if (o) return o[0];
    const c = F();
    if (c.sp === 'breeder' && c.status === 'Draft') {
      if (c.par ? c.par === PSX[i] : !i) return U.f;
      const s = D.forms.findIndex((x) => c.grp && x.grp === c.grp && x.par === PSX[i] && x.status === 'Draft');
      return s < 0 ? 'new' : s;
    }
    const j = D.forms.findIndex(
      (f) =>
        f.par === PSX[i] && f.sp === 'breeder' && f.breed === D.needP.breed && f.phase === id && f.status === 'Draft',
    );
    return j < 0 ? 'new' : j;
  }
  function needPar() {
    const q = D.needP,
      PB = BR.breeder.find((b) => b[0] === q.breed) || BR.breeder[0],
      Q = [0, 1].map(parQ),
      R = Q.map((x) => growNeeds('breeder', x)),
      ok = Q.map((x, i) => x.fi > 0 && R[i].ME > 0),
      lay = (q.age || 0) >= 19,
      K = ['me', 'lys', 'met', 'mc', 'thr', 'trp', 'arg', 'ile', 'val', 'ca', 'avp', 'na'];
    U.gh = parPick(0, R[0].p.id);
    U.gm = parPick(1, R[1].p.id);
    const pair = (l, k) => [
        l,
        ...[0, 1].map((i) => inp(i ? 'needP.m.' + k : 'needP.' + k, { c: 'nm', al: PSN[i] + ' ' + l.toLowerCase() })),
      ],
      day = (i, k) => (R[i].d[k] == null ? '–' : k === 'me' ? fx(R[i].d.me, 0) + ' kcal' : fx(R[i].d[k], 0) + ' mg'),
      feed = (i, k) =>
        ok[i] && R[i].d[k] != null
          ? nv(k, conc(k, R[i].d[k], Q[i].fi)) + `<small>guide ${nv(k, R[i].S[k]?.[0])}</small>`
          : '–',
      at2 = (i, k, m) =>
        ok[i] ? (k === 'me' ? fx(conc(k, R[i].d[k], Q[i].fi * m), 0) : fx(conc(k, R[i].d[k], Q[i].fi * m))) : '–',
      pc = (i, v) => fx(v, 0) + `<small>${fx(R[i].ME ? (v / R[i].ME) * 100 : 0, 0)}%</small>`;
    return page(
      'Nutrient needs',
      'Separate female and male feeds for broiler breeders and layer breeders, worked out from weight, growth, eggs and the daily feed allowance.',
      `<div class="two">${card(
        'The flock',
        `<div class="fr">${sfld(
          'Breed',
          'needP.breed',
          BR.breeder.map((b) => [
            b[0],
            b[1].replace(' parents', '') + (isLP(b[0]) ? ', layer breeder' : ', broiler breeder'),
          ]),
        )}${fld('Age, weeks', 'needP.age')}${fld('Shed temperature, °C', 'needP.temp')}</div>${tbl(
          ['', 'Female', 'Male'],
          [
            pair('Body weight, kg', 'bw'),
            pair('Weight gain, g/day', 'gain'),
            pair('Feed given, g/bird/day', 'fi'),
            ...(lay
              ? [
                  ['Hen-day production, %', inp('needP.hd', { c: 'nm', al: 'Hen-day production' }), '–'],
                  ['Egg weight, g', inp('needP.ew', { c: 'nm', al: 'Egg weight' }), '–'],
                ]
              : []),
            pair('Extra amino acids for uneven flock, %', 'allow'),
          ],
        )}<p class="m">Changing the breed or age fills in typical figures. Type your own weights, gain and feed over them.</p>${PB[4] ? note('Guide values: ' + esc(PB[3]) + '.') : ''}${calcBtn()}`,
      )}
 ${card('Where the energy goes', tbl(['kcal per bird per day', 'Female', 'Male'], [['Body upkeep', pc(0, R[0].mt), pc(1, R[1].mt)], ...(lay ? [['Eggs', pc(0, R[0].mEgg), '–']] : []), ['Weight gain', pc(0, R[0].mg), pc(1, R[1].mg)], ['Total', fx(R[0].ME, 0), fx(R[1].ME, 0)]]) + (lay ? stats([stat('Egg mass', fx(R[0].em, 1) + ' g', 'per hen per day')]) : ''))}</div>
 ${card(
   'Female and male feed values',
   tbl(
     ['Nutrient', 'Female, per day', 'Female feed', 'Male, per day', 'Male feed'],
     [
       ['Guide stage', ...[0, 1].flatMap((i) => ['', `<span style="white-space:normal">${esc(R[i].p.label)}</span>`])],
       ...K.map((k) => [N[k].n, day(0, k), feed(0, k), day(1, k), feed(1, k)]),
     ],
   ) +
     (lay
       ? '<p class="m">Males need far less calcium than laying hens, so feed them from separate feeders that hens cannot reach.</p>'
       : '') +
     '<p class="m">Feed targets use the breed guide unless you choose the estimate. The estimate can fall well below the guide, most of all in growing birds.</p>' +
     `<div class="fr">${sfld('Female feed goes to', 'u.gh', parOpts(0))}${sfld('Male feed goes to', 'u.gm', parOpts(1))}${sfld(
       'Targets come from',
       'u.pt',
       [
         ['guide', 'Breed guide'],
         ['est', 'Estimate for your flock'],
       ],
     )}<div class="end">${btn('Set feed targets', 'parUse', 'p')}</div></div>`,
 )}
 <div class="two">${card(
   'If the feed allowance changes',
   tbl(
     ['Feed given', 'Female kcal/kg', 'Female lysine %', 'Female calcium %', 'Male kcal/kg', 'Male lysine %'],
     [1.1, 1.05, 1, 0.95, 0.9].map((m) => [
       m === 1 ? 'As above' : (m > 1 ? '+' : '−') + fx(Math.abs(m - 1) * 100, 0) + '%',
       at2(0, 'me', m),
       at2(0, 'lys', m),
       at2(0, 'ca', m),
       at2(1, 'me', m),
       at2(1, 'lys', m),
     ]),
   ) +
     '<p class="m">A smaller allowance needs a richer feed.</p>' +
     (q.temp >= 30
       ? note('Above 30 °C birds eat and grow less than this estimate expects. Use the measured feed and gain.')
       : ''),
 )}
 ${card('How this is worked out', `<p class="m">Upkeep follows body weight and shed temperature. Lysine follows body weight, gain and egg mass. The other amino acids keep the guide’s ratio to lysine, and minerals its ratio to energy. The energy and lysine factors are FarmX starting estimates, so check them against your own flock results. ${GRO[q.breed + 'hen'] ? 'Typical weights, feed and eggs start from ' + PCV[q.breed] + '.' : 'Typical weights, feed and eggs are FarmX estimates for this type of bird.'} Guide values: ${esc(PB[3])}.</p>`)}</div>`,
      needTabs(),
    );
  }
  A.parUse = () => {
    const q = D.needP,
      Q = [0, 1].map(parQ),
      R = Q.map((x) => growNeeds('breeder', x)),
      W = [0, 1].map((i) => parPick(i, R[i].p.id)),
      use = [0, 1].filter((i) => W[i] !== 'none');
    if (!use.length) return toast('Choose where the female or male feed goes');
    if (use.length === 2 && W[0] !== 'new' && String(W[0]) === String(W[1]))
      return toast('Choose different formulas for the female and male feed');
    for (const i of use)
      if (!(Q[i].fi > 0) || !(Q[i].bw > 0))
        return toast(`Enter the ${PSN[i].toLowerCase()} body weight and feed first`);
    const c = F(),
      g = c.grp || (c.sp === 'breeder' ? (c.grp = c.id) : uid());
    let first;
    const nm = (i) =>
      `${(BR.breeder.find((b) => b[0] === q.breed) || BR.breeder[0])[1].replace(' parents', '')} breeder ${PSN[i].toLowerCase()}, ${q.age ?? '–'} weeks`;
    use.forEach((i) => {
      let f = W[i] === 'new' ? null : D.forms[+W[i]];
      if (!f) {
        f = newForm({
          name: nm(i),
          phy: c.phy,
          xyl: c.xyl,
          farm: c.farm,
          shed: c.shed,
          sp: 'breeder',
          rows: c.rows.map((r) => ({ ...r, kg: DOSE[r.id] || 0 })),
        });
        D.forms.push(f);
      }
      if (/^Formula \d+$/.test(f.name)) f.name = nm(i);
      edited(f);
      f.grp = g;
      f.nd = 1;
      f.par = PSX[i];
      f.breed = q.breed;
      f.phase = R[i].p.id;
      f.eat = Q[i].fi;
      const est = U.pt === 'est';
      for (const k of ['me', ...AA, 'ca', 'avp']) {
        if (!est) delete f.tgt[k];
        else if (R[i].d[k] != null) f.tgt[k] = [+conc(k, R[i].d[k], Q[i].fi).toFixed(k === 'me' ? 0 : 4), null];
      }
      if (!est && R[i].p.med && R[i].S.me[0] > 2900) f.tgt.me = [2900, null];
      flog(f, `${PSN[i]} targets set from ${est ? 'flock needs' : 'the breed guide'} at ${Q[i].fi} g a day`);
      if (first == null) first = D.forms.indexOf(f);
    });
    U.gh = U.gm = null;
    U.f = first;
    U.p = 'ing';
    U.top = 1;
    toast(
      (use.length === 2 ? 'Female and male feeds are' : PSN[use[0]] + ' feed is') +
        ' ready. Now choose the ingredients.',
    );
  };
  /* Broiler plan: three feeds for a sale weight and day at the least feed per kg. Growth and intake follow the typical curve, scaled to the target; heat, humidity and air speed change intake */
  const BPH = ['Starter', 'Grower', 'Finisher'],
    COMF = [
      [0, 32],
      [7, 29],
      [14, 26],
      [21, 23.5],
      [28, 21],
      [35, 20],
    ],
    ENV0 = {
      open: [
        { t: 31, h: 65, v: 0.2 },
        { t: 29, h: 65, v: 0.3 },
        { t: 29, h: 65, v: 0.5 },
      ],
      ec: [
        { t: 31, h: 60, v: 0.2 },
        { t: 27, h: 60, v: 0.5 },
        { t: 25, h: 60, v: 1.5 },
      ],
    };
  function broEnv(q, i, a, b) {
    const h = q.house === 'ec' ? 'ec' : 'open',
      o = { ...ENV0[h][i], ...(q.env?.[h]?.[i] || {}) },
      R = h === 'ec' ? (q.vent || []).filter((r) => r[0] >= a && r[0] <= b) : [];
    ['t', 'h', 'v'].forEach((k, j) => {
      const x = R.map((r) => r[j + 1]).filter((v) => v != null);
      if (x.length) {
        o[k] = mean(x);
        o.log = (o.log || '') + k;
      }
    });
    return o;
  }
  function broPlan(q, sh = 0) {
    const lim = (v, a, b) => Math.min(b, Math.max(a, v)),
      T = lim(Math.round(q.days || 31), 20, 49),
      kg = q.kg > 0.5 ? q.kg : 2,
      e1 = lim(Math.round(q.ends?.[0] || 10), 3, T - 6),
      e2 = lim(Math.round(q.ends?.[1] || 21), e1 + 1, T - 1),
      C = [[0, 0.042], ...GRO.broiler.bw],
      k = (kg - 0.042) / (at(C, T) - 0.042),
      w = (d) => 0.042 + (at(C, d) - 0.042) * k;
    const R = [
      [1, e1],
      [e1 + 1, e2],
      [e2 + 1, T],
    ].map(([a, b], i) => {
      const n = b - a + 1,
        mid = (a + b) / 2,
        G = (w(b) - w(a - 1)) * 1000;
      let F0 = 0;
      for (let d = a; d <= b; d++) F0 += at(GRO.broiler.fi, d) * k;
      const p = growPhase('broiler', { breed: q.breed, age: mid }),
        S = std({ sp: 'broiler', breed: q.breed, phase: p.id, eat: 0, tgt: {} }),
        E0 = S.me[0],
        E = lim(q.top?.[i] > 0 ? q.top[i] : E0, 2600, 3400) + sh,
        v = broEnv(q, i, a, b),
        felt = v.t + (v.h - 60) * 0.12 - 2 * Math.min(v.v, 3) * lim((38 - v.t) / 10, 0, 1),
        comf = at(COMF, mid),
        hot = Math.max(0, felt - comf - 2),
        cold = Math.max(0, comf - 2 - felt),
        drop = Math.min(0.35, 0.015 * hot + 0.025 * Math.max(0, hot - 6)),
        M = F0 * E0 * (1 + Math.min(0.15, 0.01 * cold)),
        cap = F0 * (1 - drop) * (cold ? 1.1 : 1),
        eat = Math.min(M / E, cap),
        short = Math.max(0, 1 - (eat * E) / M),
        gain = G * (1 - 1.3 * short),
        f = lim(F0 / eat, 0.95, 1.1),
        d = { me: E };
      for (const x of AA) if (S[x]) d[x] = S[x][0] * f * (1 + (q.allow || 0) / 100);
      for (const x of ['ca', 'avp', 'na']) if (S[x]) d[x] = S[x][0] * f;
      if (S.cp) d.cp = S.cp[0];
      return { a, b, n, p, S, E0, v, felt, comf, hot, cold, drop, eat, gain, d };
    });
    const W = 0.042 + sum(R.map((r) => r.gain)) / 1000,
      fed = sum(R.map((r) => r.eat)) / 1000 / (1 - lim(q.waste || 0, 0, 40) / 100);
    return { T, kg, e1, e2, R, W, fed, fcr: fed / W, late: Math.max(0, ((kg - W) * 1000) / (R[2].gain / R[2].n)) };
  }
  /* shed controller file: day (or date), temperature, humidity, air speed; readings of one day are averaged */
  function ventIn(t) {
    const R = rCSV(t),
      h = (R[0] || []).map((x) => x.toLowerCase().replace(/_/g, ' ')),
      bad = /out|ambient|set|target/,
      col = (r, no) => h.findIndex((x) => r.test(x) && !(no && bad.test(x))),
      cd = col(/\b(day|age)\b/),
      cs = col(/date|time/),
      ct = col(/temp/, 1),
      ch = col(/humid|\brh\b/, 1),
      cv = col(/speed|veloc|wind/, 1);
    if ((cd < 0 && cs < 0) || (ct < 0 && ch < 0 && cv < 0)) {
      toast('The first row needs column names: day, temperature, humidity, air speed');
      return false;
    }
    const dn = (s) => {
        let m = String(s || '').match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
        if (m) return Date.UTC(+m[1], m[2] - 1, +m[3]) / 864e5;
        m = String(s || '').match(/(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/);
        return m ? Date.UTC(+m[3], m[2] - 1, +m[1]) / 864e5 : null;
      },
      B = R.slice(1)
        .map((r) => [cd >= 0 ? num1(r[cd]) : dn(r[cs]), ...[ct, ch, cv].map((c) => (c < 0 ? null : num1(r[c])))])
        .filter((r) => r[0] != null);
    const d0 = cd >= 0 ? 1 : Math.min(...B.map((r) => r[0])),
      g = {};
    B.forEach((r) => {
      const d = Math.round(r[0] - d0 + 1);
      if (d >= 1 && d <= 60) (g[d] = g[d] || []).push(r);
    });
    const out = Object.keys(g).map((d) => [
      +d,
      ...[1, 2, 3].map((j) => {
        const x = g[d].map((r) => r[j]).filter((v) => v != null);
        if (!x.length) return null;
        const m = mean(x);
        return j === 1 && m > 50 ? (m - 32) / 1.8 : j === 3 && m > 15 ? m * 0.00508 : m;
      }),
    ]);
    if (!out.length) {
      toast('No daily readings found in that file');
      return false;
    }
    D.needB.vent = out;
    D.needB.house = 'ec';
    log('Loaded shed ventilation data for ' + out.length + ' days');
    toast(`${out.length} days of shed data loaded${cd < 0 ? '. The first date is taken as day 1' : ''}`);
    return true;
  }
  A.ventFile = () =>
    pickFor('ventFile', '.csv,.txt', (t) => {
      ventIn(t);
      render();
    });
  A.ventPaste = () => {
    if (!(U.vt || '').trim()) return toast('Paste the readings first');
    if (ventIn(U.vt)) U.vt = '';
  };
  A.ventDel = () => {
    D.needB.vent = [];
  };
  on$(document, 'dragover', (e) => {
    if (e.target.closest?.('[data-drop]')) e.preventDefault();
  });
  on$(document, 'drop', (e) => {
    if (!e.target.closest?.('[data-drop]')) return;
    const f = e.dataTransfer?.files?.[0],
      t = e.dataTransfer?.getData('text');
    if (!f && !t) return;
    e.preventDefault();
    if (!f) {
      ventIn(t);
      return render();
    }
    if (/\.(xlsx?|pdf)$/i.test(f.name)) return toast('Save the file as CSV first, then drop it here');
    const r = new FileReader();
    r.onload = () => {
      ventIn(String(r.result));
      render();
    };
    r.onerror = () => toast('That file could not be read');
    r.readAsText(f);
  });
  function needBro() {
    const q = D.needB,
      z = broPlan(q),
      ec = q.house === 'ec',
      h = ec ? 'ec' : 'open',
      hot = z.R.filter((r) => r.drop > 0.02),
      nm = (r, i) => `${BPH[i]}<small>${r.a}–${r.b} days</small>`,
      K = ['me', 'cp', 'lys', 'met', 'mc', 'thr', 'trp', 'arg', 'ile', 'val', 'ca', 'avp', 'na'],
      cell = (r, i, k, l, d) =>
        r.v.log?.includes(k)
          ? fx(r.v[k], d)
          : inp(`needB.env.${h}.${i}.${k}`, { v: +r.v[k].toFixed(2), c: 'nm', al: `${BPH[i]} ${l}` });
    return page(
      'Nutrient needs',
      'Three broiler feeds that reach your sale weight on time with the least feed per kg of bird.',
      `<div class="two">${card(
        'Target',
        `<div class="fr">${sfld(
          'Breed',
          'needB.breed',
          BR.broiler.map((x) => [x[0], x[1]]),
        )}${fld('Sale weight, kg', 'needB.kg')}${fld('Sale age, days', 'needB.days')}${fld('Starter ends, day', 'needB.ends.0')}${fld('Grower ends, day', 'needB.ends.1')}${fld('Feed wasted, %', 'needB.waste')}${fld('Extra amino acids for uneven flock, %', 'needB.allow')}</div>${stats([stat('Expected FCR', fx(z.fcr), 'feed per kg live weight'), stat('Weight at ' + z.T + ' days', fx(z.W) + ' kg', 'target ' + fx(z.kg) + ' kg'), stat('Feed per bird', fx(z.fed) + ' kg', 'to ' + z.T + ' days'), stat('Target weight', z.late >= 0.5 ? 'Day ' + fk(Math.ceil(z.T + z.late)) : 'On time', z.late >= 0.5 ? 'later than planned' : 'by day ' + z.T)])}${hot.length && z.W < z.kg * 0.99 ? note(`Heat cuts feed intake, so birds finish about ${fx((z.kg - z.W) * 1000, 0)} g under target. Cooling or more air speed will help FCR more than a richer feed.`) : ''}`,
      )}
 ${card(
   'Shed climate',
   `<div class="fr">${sfld('House', 'needB.house', [
     ['open', 'Open-sided shed'],
     ['ec', 'EC house'],
   ])}</div>${tbl(
     ['Feed', 'Temperature °C', 'Humidity %', 'Air speed m/s', 'Birds feel °C', 'Comfort °C', 'Feed intake'],
     z.R.map((r, i) => [
       nm(r, i),
       cell(r, i, 't', 'temperature', 1),
       cell(r, i, 'h', 'humidity', 0),
       cell(r, i, 'v', 'air speed', 1),
       fx(r.felt, 1),
       fx(r.comf, 1),
       r.drop > 0.002
         ? tag(r.drop > 0.05 ? 'lo' : 'hi', '−' + fx(r.drop * 100, 0) + '%')
         : r.cold > 0.5
           ? tag('hi', 'Too cold')
           : tag('ok', 'Normal'),
     ]),
   )}${ec ? `<div data-drop style="border:2px dashed var(--line);border-radius:14px;padding:14px;margin-top:12px"><b>Drop shed ventilation data here</b><p class="m">A CSV file from the shed controller with day or date, temperature, humidity and air speed. ${q.vent?.length ? `${q.vent.length} days loaded; those averages are used above.` : 'Without a file, type the averages above.'}</p><textarea class="f" data-b="u.vt" data-t="s" rows="3" aria-label="Paste shed readings" placeholder="day, temperature, humidity, air speed&#10;1, 32, 60, 0.2">${esc(U.vt || '')}</textarea><div class="act">${btn('Choose file', 'ventFile')}${btn('Use pasted readings', 'ventPaste')}${q.vent?.length ? btn('Remove shed data', 'ventDel') : ''}</div></div>` : '<p class="m">Starting figures. Type the average for each feed period in your shed.</p>'}${calcBtn()}`,
 )}</div>
 ${card('Feed values for the least FCR', tbl(['Nutrient', ...z.R.map(nm)], [['Highest feed energy you can make', ...z.R.map((r, i) => inp('needB.top.' + i, { v: q.top?.[i] ?? '', ph: fx(r.E0, 0), c: 'nm', al: 'Highest energy, ' + BPH[i] }))], ...K.filter((k) => z.R.some((r) => r.d[k] != null)).map((k) => [N[k].n, ...z.R.map((r) => nv(k, r.d[k]) + `<small>guide ${nv(k, r.S[k]?.[0])}</small>`)]), ['Feed eaten, g/bird/day', ...z.R.map((r) => fx(r.eat / r.n, 0))], ['Feed eaten, g/bird in this period', ...z.R.map((r) => fx(r.eat, 0))]]) + `<p class="m">Blank energy uses the breed guide. When birds eat less, amino acids and minerals are raised to match, up to 10% over the guide. Protein stays at the guide, because extra protein adds body heat.</p><div class="act">${btn('Make these three feeds', 'broUse', 'p')}</div>`)}
 <div class="two">${card(
   'What feed energy does to FCR',
   tbl(
     ['All three feeds', 'FCR', 'Weight at ' + z.T + ' days', 'Feed per bird'],
     [-100, -50, 0, 50, 100].map((s) => {
       const x = broPlan(q, s);
       return [
         s ? (s > 0 ? '+' : '−') + Math.abs(s) + ' kcal/kg' : 'As above',
         fx(x.fcr, 3),
         fx(x.W) + ' kg',
         fx(x.fed) + ' kg',
       ];
     }),
   ) +
     '<p class="m">A richer feed gives a lower FCR, so the energy your ingredients can reach sets the limit. The lowest FCR is not always the cheapest kg of bird.</p>',
 )}
 ${card('How this is worked out', '<p class="m">Nutrient levels start from the breed guide. The growth and intake curve is scaled to your sale weight and age. Feed intake falls 1.5% for each °C the birds feel above comfort, and faster in severe heat. Humidity above 60% makes birds feel hotter and moving air makes them feel cooler. The curve and these climate factors are FarmX starting estimates, so check them against your own flock results.</p>')}</div>`,
      needTabs(),
    );
  }
  A.broUse = () => {
    const q = D.needB,
      z = broPlan(q),
      c = F(),
      old = c.bro != null && !c.grp;
    let first;
    if (c.status === 'Draft' && c.sp === 'broiler') {
      if (c.bro == null) c.bro = 0;
      c.grp = c.grp || c.id;
    }
    const g = c.grp || uid();
    z.R.forEach((r, i) => {
      let f = D.forms.find((x) => x.bro === i && x.status === 'Draft' && (x.grp === g || (old && !x.grp)));
      if (!f) {
        f = newForm({
          bro: i,
          phy: c.phy,
          xyl: c.xyl,
          farm: c.farm,
          shed: c.shed,
          name: `Broiler ${BPH[i].toLowerCase()}, ${r.a}–${r.b} days`,
          sp: 'broiler',
          rows: c.rows.map((r) => ({ ...r, kg: DOSE[r.id] || 0 })),
        });
        D.forms.push(f);
      } else if (/^(Broiler (starter|grower|finisher), \d+–\d+ days|Formula \d+)$/.test(f.name))
        f.name = `Broiler ${BPH[i].toLowerCase()}, ${r.a}–${r.b} days`;
      edited(f);
      f.grp = g;
      f.nd = 1;
      f.breed = q.breed;
      f.phase = r.p.id;
      f.eat = Math.round(r.eat / r.n);
      for (const k of ['me', ...AA, 'ca', 'avp'])
        if (r.d[k] != null) f.tgt[k] = [+r.d[k].toFixed(k === 'me' ? 0 : 4), null];
      flog(f, `Targets set for ${fx(z.kg)} kg at ${z.T} days, least FCR`);
      if (!i) first = D.forms.indexOf(f);
    });
    U.f = first;
    U.p = 'ing';
    U.top = 1;
    toast('Three broiler feeds are ready. Now choose the ingredients.');
  };
  M.need = () => {
    const q = D.need,
      n = needs(q, D.coef),
      ok = q.fi > 0,
      K = ['me', 'lys', 'met', 'mc', 'thr', 'trp', 'arg', 'ile', 'val', 'ca', 'avp', 'na'];
    return page(
      'Nutrient needs',
      'What this flock needs each day, turned into feed values for the amount it really eats. For laying hens.',
      `<div class="two">${card('The flock', `<div class="fr">${D.flocks.length ? `<label class="l gr2">Fill from a flock<select class="f" data-b="u.nf" data-t="s"><option value="">Choose…</option>${D.flocks.map((f, i) => `<option value="${i}">${esc(f.name)}</option>`).join('')}</select></label>` : ''}${fld('Age, weeks', 'need.age')}${fld('Hen-day production, %', 'need.hd')}${fld('Egg weight, g', 'need.ew')}${fld('Body weight, kg', 'need.bw')}${fld('Weight gain, g/day', 'need.gain')}${fld('Shed temperature, °C', 'need.temp')}${fld('Feed eaten, g/bird/day', 'need.fi')}${fld('Extra amino acids for uneven flock, %', 'need.allow')}</div>${stats([stat('Egg mass', fx(n.em, 1) + ' g', 'per hen per day'), stat('Energy need', fx(n.ME, 0) + ' kcal', 'per hen per day'), stat('Feed energy', ok ? fx(conc('me', n.ME, q.fi), 0) : '–', 'kcal/kg at this intake')])}${calcBtn()}`)}
 ${card(
   'Feed values needed',
   ok
     ? tbl(
         ['Nutrient', 'Per hen per day', 'In the feed'],
         K.map((k) => [
           N[k].n,
           k === 'me' ? fx(n.d.me, 0) + ' kcal' : fx(n.d[k], 0) + ' mg',
           nv(k, conc(k, n.d[k], q.fi)),
         ]),
       ) + `<div class="act">${btn('Use these targets', 'needUse', 'p')}</div>`
     : '<p class="m">Enter the feed eaten.</p>',
 )}</div>
 <div class="two">${card(
   'Where the energy goes',
   tbl(
     ['Use', 'kcal/hen/day', 'Share'],
     [
       ['Body upkeep', n.mt],
       ['Eggs', n.mEgg],
       ['Weight gain', n.mg],
     ].map((a) => [a[0], fx(a[1], 0), fx((a[1] / n.ME) * 100, 0) + '%']),
   ) +
     `<p class="m">Why: energy uses the NRC (1994) layer equation. Amino acids follow egg mass at ${fk(D.coef.lys)} mg digestible lysine per gram of egg, set from the Hendrix layer guide, with the others in proportion. Calcium rises from 4.2 to 4.45 g after 55 weeks. You can change these numbers in Settings.</p>`,
 )}
 ${card(
   'If intake changes',
   tbl(
     ['Feed eaten', 'Energy kcal/kg', 'Lysine %', 'Methionine %', 'Calcium %'],
     [10, 5, 0, -5, -10]
       .map((d) => q.fi + d)
       .map((fi) => [
         fx(fi, 0) + ' g',
         fx(conc('me', n.ME, fi), 0),
         fx(conc('lys', n.d.lys, fi)),
         fx(conc('met', n.d.met, fi)),
         fx(conc('ca', n.d.ca, fi)),
       ]),
   ) +
     '<p class="m">Birds that eat less need a richer feed to lay the same eggs.</p>' +
     (q.temp >= 30
       ? note(
           'Above 30 °C birds eat less than this equation expects. Use the measured intake and raise amino acids and minerals before energy.',
         )
       : ''),
 )}</div>`,
      needTabs(),
    );
  };
  A.needUse = () => {
    const f = F(),
      q = D.need,
      n = needs(q, D.coef);
    if (f.sp !== 'layer' || !phase(f).ref) return toast('Choose a laying formula');
    edited(f);
    f.eat = q.fi;
    for (const k of ['me', 'lys', 'met', 'mc', 'thr', 'trp', 'arg', 'ile', 'val', 'ca', 'avp'])
      f.tgt[k] = [+conc(k, n.d[k], q.fi).toFixed(k === 'me' ? 0 : 4), null];
    flog(f, `Targets set from flock needs at ${q.fi} g intake`);
    f.nd = 1;
    A.go('ing');
    toast('Targets set for ' + f.name);
  };
  /* checks the flock entries, then takes the user to the worked-out feed values */
  const calcBtn = () => `<div class="act">${btn('Calculate requirements', 'needCalc', 'p')}</div>`;
  A.needCalc = () => {
    const sp = F().sp,
      pos = (v) => v > 0,
      set = (v) => v != null,
      B = D.needB,
      P = D.needP,
      q = D.need,
      lay = (P.age || 0) >= 19;
    const C =
      sp === 'broiler'
        ? [
            ['needB.kg', 'sale weight', B.kg, pos],
            ['needB.days', 'sale age', B.days, pos],
          ]
        : sp === 'breeder'
          ? [
              ['needP.age', 'age', P.age, pos],
              ['needP.temp', 'shed temperature', P.temp, set],
              ['needP.bw', 'female body weight', P.bw, pos],
              ['needP.m.bw', 'male body weight', P.m?.bw, pos],
              ['needP.fi', 'female feed', P.fi, pos],
              ['needP.m.fi', 'male feed', P.m?.fi, pos],
              ...(lay
                ? [
                    ['needP.hd', 'hen-day production', P.hd, set],
                    ['needP.ew', 'egg weight', P.ew, set],
                  ]
                : []),
            ]
          : [
              ['need.age', 'age', q.age, pos],
              ['need.hd', 'hen-day production', q.hd, pos],
              ['need.ew', 'egg weight', q.ew, pos],
              ['need.bw', 'body weight', q.bw, pos],
              ['need.temp', 'shed temperature', q.temp, set],
              ['need.fi', 'feed eaten', q.fi, pos],
            ];
    const miss = C.filter((c) => !c[3](c[2]));
    if (miss.length) {
      setTimeout(() => document.querySelector(`#main [data-b="${miss[0][0]}"]`)?.focus(), 60);
      return toast('Enter ' + miss.map((c) => c[1]).join(', ') + ' first');
    }
    let t = 'Feed values needed',
      m;
    if (sp === 'broiler') {
      const z = broPlan(B);
      t = 'Feed values for the least FCR';
      m = `Calculated: FCR ${fx(z.fcr)}, ${fx(z.W)} kg at ${z.T} days`;
    } else if (sp === 'breeder') {
      const R = [0, 1].map((i) => growNeeds('breeder', parQ(i)));
      t = 'Female and male feed values';
      m = `Calculated: female ${fx(R[0].ME, 0)} kcal a day, male ${fx(R[1].ME, 0)} kcal a day`;
    } else {
      const n = needs(q, D.coef);
      m = `Calculated: ${fx(n.ME, 0)} kcal per hen a day, ${fx(conc('me', n.ME, q.fi), 0)} kcal/kg feed`;
    }
    toast(m);
    setTimeout(
      () =>
        [...document.querySelectorAll('#main h2')]
          .find((h) => h.textContent === t)
          ?.closest('.card')
          ?.scrollIntoView({
            behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth',
            block: 'start',
          }),
      60,
    );
  };
