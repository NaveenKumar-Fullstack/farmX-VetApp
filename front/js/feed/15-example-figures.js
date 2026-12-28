  /* ===== figures for the example files in the Gallery ===== */
  const exd = (k) => {
    lib();
    if (k === 'form') {
      const f = newForm({
          name: 'Example layer formula',
          sp: 'layer',
          breed: 'bovansw',
          phase: 'w1',
          eat: 108,
          phy: true,
          rows: [
            ['maize', 560],
            ['sbm46', 242],
            ['dorb', 47],
            ['stone', 101],
            ['soyoil', 21],
            ['dcp', 9.5],
            ['lime', 8],
            ['salt', 2.6],
            ['soda', 1.6],
            ['met', 1.9],
            ['lyshcl', 0.6],
            ['thr', 0.3],
            ['vitpx', 0.5],
            ['tmpx', 1],
            ['choline', 0.6],
            ['adphy', 0.1],
            ['adbind', 2.3],
          ].map(([id, kg]) => ({ id, kg })),
        }),
        r = calc(f),
        s = std(f);
      return {
        top: `${breed(f)[1]}, ${phase(f).label}. Status: Draft. Cost ${rs(r.cost)} per kg.`,
        rows: r.R.map((q) => [L[q.id].n, fk((q.kg * 1000) / r.T)]),
        nut: NUT.filter((n) => s[n.k]).map((n) => [
          n.n,
          nv(n.k, r.n[n.k]),
          [s[n.k][0] != null ? 'min ' + fx(s[n.k][0], n.d) : '', s[n.k][1] != null ? 'max ' + fx(s[n.k][1], n.d) : '']
            .filter(Boolean)
            .join(', '),
          { lo: 'Short', hi: 'Too much', ok: 'Met' }[status(n.k, r.n[n.k], s[n.k])],
        ]),
      };
    }
    const J = (i) => 0.965 + ((i * 37) % 11) / 140,
      own = Object.values(L).filter((g) => !D.fx.includes(g.id) && !g.mine);
    if (k === 'price')
      return [['Ingredient', 'Price Rs per kg'], ...own.map((g, i) => [g.n, +(g.p * J(i)).toFixed(g.p < 20 ? 2 : 1)])];
    if (k === 'lots') {
      const X = {
          ge: 4100,
          ame: 3300,
          de: 3400,
          ne: 2500,
          mg: 0.18,
          s: 0.2,
          phyp: 0.22,
          fe: 120,
          cu: 9,
          zn: 38,
          mn: 26,
          se: 0.12,
          i: 0.1,
          va: 900,
          vd: 0,
          ve: 12,
          vk: 0.4,
          b1: 3.2,
          b2: 1.6,
          b3: 24,
          b5: 6,
          b6: 5,
          b7: 0.12,
          b9: 0.5,
          b12: 0,
          sfa: 15,
          mufa: 27,
          pufa: 56,
          o3: 2.4,
          o6: 53,
          la: 1.4,
          nsp: 12,
          rst: 2,
          ndf: 13,
          adf: 5,
          adl: 1,
          sfib: 2,
          ifib: 11,
          tan: 0.2,
          phyt: 0.8,
          tia: 1.2,
          lec: 0.1,
          afb1: 6,
          don: 240,
          fum: 900,
          zen: 35,
          ota: 2,
          t2: 12,
          ps: 80,
          pdi: 35,
          ure: 0.07,
          rl: 90,
          ffa: 2.4,
          pv: 3.1,
          anv: 6,
          bd: 680,
          psz: 850,
          flow: 38,
          pb: 0.4,
          cd: 0.05,
          as: 0.08,
          hg: 0.01,
          pest: 0.01,
          urea: 0.02,
          sand: 0.9,
        },
        P = Object.values(PR);
      return [
        [
          'ingredient',
          'lot',
          'supplier',
          'state',
          'district',
          'crop year',
          'season',
          'process',
          'date',
          'kg',
          'price',
          'freight',
          'decision',
          ...P.map((p) => p.k),
        ],
        ...[
          ['maize', 'M-201', 'Bihar', 'Khagaria', 'Sun dried', 24000],
          ['sbm46', 'SBM-118', 'Madhya Pradesh', 'Indore', 'Solvent, toasted', 15000],
          ['dorb', 'DB-077', 'Andhra Pradesh', 'West Godavari', 'Solvent', 9000],
          ['ddgs', 'DG-031', 'Punjab', 'Ludhiana', 'Grain ethanol', 6000],
          ['stone', 'SG-014', 'Rajasthan', 'Udaipur', 'Crushed, 2 to 4 mm', 10000],
          ['dcp', 'DC-052', 'Gujarat', 'Vapi', 'Feed grade', 3000],
        ]
          .filter((q) => L[q[0]])
          .map(([id, no, st, di, pr, kg], i) => {
            const g = L[id],
              mi = g.g === 'Mineral';
            return [
              g.n,
              no,
              'Example Traders, Guntur',
              st,
              di,
              '2026',
              'Kharif',
              pr,
              today(),
              kg,
              +(g.p * J(i)).toFixed(1),
              0.6,
              i === 3 ? 'On hold' : 'Accepted',
              ...P.map((p) => {
                const t = p.k[0] === 't' && AA.includes(p.k.slice(1)) ? p.k.slice(1) : '',
                  b =
                    p.k === 'moist'
                      ? 100 - g.v.dm
                      : t
                        ? (g.v[t] || 0) / (digc(g, t) || 0.88)
                        : (g.v[p.k] ?? g.x?.[p.k] ?? (mi ? 0 : X[p.k]));
                return +((b || 0) * (1 + ((((i + 3) * p.k.charCodeAt(0)) % 9) - 4) / 160)).toFixed(3);
              }),
            ];
          }),
      ];
    }
    return [
      FXH,
      ...[
        ['Example layer mash', 'Full feed', 36.5, '', 10.5, 2550, 17, 3.6, 5, 13],
        ['Example 45% layer concentrate', 'Concentrate', 47, 450, 9, 1950, 30, 3.5, 7, 24],
        ['Example 5% layer crumble', '5% premix', 74, 50, 7, 900, 12, 1.5, 3, 58],
        ['Example vitamin premix', 'Vitamins', 610, 0.5, 6, 0, 0, 0, 0, 40],
        ['Example toxin binder', 'Additives', 115, 1, 6, 0, 0, 0, 0, 88],
        ['Example DCP', 'Minerals', 54, 10, 3, 0, 0, 0, 0, 85],
        ['Example DL-methionine', 'Amino acids', 305, 1.5, 0.4, 5020, 58, 0, 0, 0.2],
        ['Example maize', 'Raw materials', 29.5, '', 11.5, 3350, 8.6, 3.7, 2.1, 1.3],
      ].map((r, i) => {
        const F = i < 3 || i === 7,
          m = [
            [30, 3],
            [18, 4],
            [10, 2],
            [0, 0],
            [0, 0],
            [0, 0],
            [0, 0],
            [64, 2],
          ][i],
          v = [
            [3.9, 0.62, 0.38, 0.17, 0.78, 0.2, 1.6],
            [7.2, 1.1, 0.7, 0.36, 1.1, 0.42, 1.9],
            [14, 3, 3, 2.6, 0.4, 3.4, 2],
            [0, 0, 0, 0, 0, 0, 0],
            [2, 0.1, 0, 0.4, 0.6, 0.1, 0],
            [23, 17, 16, 0.1, 0.05, 0.02, 0],
            [0, 0, 0, 0, 0, 0, 0],
            [0.03, 0.27, 0.08, 0.02, 0.33, 0.05, 1.8],
          ][i],
          a = F
            ? [
                [0.76, 0.39, 0.66, 0.54, 0.16, 0.92, 0.61, 0.68],
                [1.5, 0.95, 1.4, 1, 0.32, 1.8, 1.1, 1.2],
                [2.1, 5.4, 5.6, 0.9, 0.1, 0.3, 0.2, 0.3],
                0,
                0,
                0,
                0,
                [0.22, 0.17, 0.34, 0.27, 0.05, 0.36, 0.26, 0.36],
              ][i]
            : i === 6
              ? [0, 99, 99, 0, 0, 0, 0, 0]
              : [0, 0, 0, 0, 0, 0, 0, 0],
          vt = [
            [8000, 2500, 15, 80, 80, 45, 8, 1.2, 0.2],
            [18000, 5500, 35, 180, 180, 100, 18, 2.6, 0.45],
            [160000, 50000, 300, 1600, 1600, 900, 160, 24, 4],
            [20000000, 5000000, 40000, 0, 0, 0, 0, 0, 0],
          ][i] || [0, 0, 0, 0, 0, 0, 0, 0, 0];
        return [...r, ...m, ...v, ...a, ...vt];
      }),
    ];
  };
