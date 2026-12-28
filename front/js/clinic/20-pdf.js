  /* ---------- PDF ---------- */
  const cssImg = async (cls) => {
    const e = document.createElement('i');
    e.className = cls;
    e.style.cssText = 'position:absolute;visibility:hidden';
    document.body.append(e);
    const u = (/url\("?([^")]+)/.exec(getComputedStyle(e).backgroundImage) || [])[1];
    e.remove();
    const i = await toI(u),
      c = document.createElement('canvas'),
      w = (c.width = i.naturalWidth),
      h = (c.height = i.naturalHeight),
      g = c.getContext('2d'),
      q = g.createRadialGradient(w / 2, h * 0.44, 0, w / 2, h * 0.44, w * 0.62);
    q.addColorStop(0, LOOK.css('q50'));
    q.addColorStop(1, LOOK.css('q20'));
    g.fillStyle = q;
    g.fillRect(0, 0, w, h);
    g.drawImage(i, 0, 0);
    return c.toDataURL('image/jpeg', 0.88);
  };
  const toI = (u) =>
    new Promise((y, n) => {
      const i = new Image();
      i.onload = () => y(i);
      i.onerror = n;
      i.src = u;
    });
  const toJ = async (u, x = 0, y = 0, w, h) => {
    const i = await toI(u),
      c = document.createElement('canvas');
    c.width = w || i.naturalWidth;
    c.height = h || i.naturalHeight;
    const g = c.getContext('2d');
    g.fillStyle = '#fff';
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(i, -x, -y);
    return c.toDataURL('image/jpeg', 0.88);
  };
  const sprU = async (k) => {
    const e = document.createElement('i');
    e.className = 'ci';
    e.style.cssText = 'position:absolute;visibility:hidden';
    document.body.append(e);
    const u = getComputedStyle(e).backgroundImage.slice(5, -2);
    e.remove();
    const n = SPX[k];
    return toJ(u, (n % 13) * 144, Math.floor(n / 13) * 108, 144, 108);
  };
  /* top of the PDF page, 8 dots a mm: soft light that fades to white, with the glowing header on it */
  async function headJ() {
    const c = document.createElement('canvas');
    c.width = 1680;
    c.height = 672;
    const g = c.getContext('2d');
    g.fillStyle = '#fff';
    g.fillRect(0, 0, 1680, 672);
    for (const [x, y, r, k, o] of [
      [1500, 120, 760, LOOK.c('g2').join(), 0.42],
      [160, 200, 700, LOOK.c('g1').join(), 0.24],
      [900, 60, 620, LOOK.c('q60').join(), 0.16],
    ]) {
      const q = g.createRadialGradient(x, y, 0, x, y, r);
      q.addColorStop(0, `rgba(${k},${o})`);
      q.addColorStop(1, `rgba(${k},0)`);
      g.fillStyle = q;
      g.fillRect(0, 0, 1680, 672);
    }
    const w0 = g.createLinearGradient(0, 300, 0, 664);
    w0.addColorStop(0, 'rgba(255,255,255,0)');
    w0.addColorStop(1, '#fff');
    g.fillStyle = w0;
    g.fillRect(0, 300, 1680, 372);
    g.translate(80, 80);
    g.beginPath();
    g.roundRect ? g.roundRect(0, 0, 1520, 230, 44) : g.rect(0, 0, 1520, 230);
    g.shadowColor = LOOK.css('g1', 0.55);
    g.shadowBlur = 60;
    g.shadowOffsetY = 16;
    g.fillStyle = LOOK.css('q40');
    g.fill();
    g.shadowColor = 'transparent';
    g.clip();
    g.fillStyle = LOOK.css('q40');
    g.fillRect(0, 0, 1520, 230);
    for (const [x, y, r, k] of [
      [1560, 60, 620, LOOK.c('g3').join()],
      [1240, 270, 520, LOOK.c('g1').join()],
      [1130, -40, 300, LOOK.c('g4').join()],
      [180, 280, 520, LOOK.c('q24').join()],
    ]) {
      const q = g.createRadialGradient(x, y, 0, x, y, r);
      q.addColorStop(0, `rgba(${k},1)`);
      q.addColorStop(1, `rgba(${k},0)`);
      g.fillStyle = q;
      g.fillRect(0, 0, 1520, 230);
    }
    const l = await toI(LOGO),
      h = 92,
      w = (l.naturalWidth / l.naturalHeight) * h;
    g.drawImage(l, 44, (230 - h) / 2, w, h);
    return c.toDataURL('image/jpeg', 0.92);
  }
  async function makePDF(d) {
    await loadJS('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
    await loadJS('https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js');
    const p = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' }),
      f = farm(d.farm),
      k = d.k === 'vx' ? d.flock : cf(d) || f,
      W = 190,
      ink = LOOK.c('n10'),
      mut = LOOK.c('n42');
    const T = (s) =>
      String(s ?? '')
        .replace(/[–—]/g, '-')
        .replace(/₹/g, 'Rs ')
        .replace(/×/g, 'x')
        .replace(/[^\x20-\x7e\n\u00a0-\u00ff’‘“”•]/g, '?');
    p.addImage(await headJ(), 'JPEG', 0, 0, 210, 84);
    p.setTextColor(255);
    p.setFont('helvetica', 'bold');
    p.setFontSize(12.5);
    p.text(T(S.vet.n), 194, 20, { align: 'right' });
    p.setFont('helvetica', 'normal');
    p.setFontSize(9);
    p.text(
      [
        T(S.vet.q),
        S.vet.reg ? 'Reg. no. ' + T(S.vet.reg) : 'Registration number not added',
        ...(S.vet.tel || S.vet.mail ? [T([S.vet.tel, S.vet.mail].filter(Boolean).join(', '))] : []),
      ],
      194,
      25.5,
      { align: 'right' },
    );
    p.setTextColor(...ink);
    p.setFont('helvetica', 'bold');
    p.setFontSize(18);
    p.text(KT[d.k][0], 10, 50);
    p.setFontSize(10);
    p.text(T(d.no), 200, 46, { align: 'right' });
    p.setFont('helvetica', 'normal');
    p.setTextColor(...mut);
    p.text(fd(iso(new Date(d.at))), 200, 51, { align: 'right' });
    p.setFontSize(10);
    p.setTextColor(...ink);
    const age = d.k === 'cr' ? k.age + ' days' : d.k === 'vx' ? 'placed ' + fd(k.placed) : ageT(f);
    p.text(
      p.splitTextToSize(
        T(
          [f.n + ', ' + f.sh, f.loc].filter(Boolean).join('. ') +
            `\n${k.br || f.br}, ${FT[k.type || f.type].toLowerCase()}, ${age}, ${nf(((d.k === 'rx' && d.f0) || k).birds)} birds`,
        ),
        W,
      ),
      10,
      57,
    );
    let y = 70;
    const st = {
      theme: 'plain',
      margin: { left: 10, right: 10, bottom: 26 },
      styles: {
        font: 'helvetica',
        fontSize: 9.5,
        textColor: ink,
        cellPadding: { top: 2.2, bottom: 2.2, left: 2.5, right: 2.5 },
        valign: 'middle',
        lineColor: LOOK.c('q92'),
        lineWidth: { bottom: 0.25 },
      },
      headStyles: { fillColor: LOOK.c('q95'), textColor: LOOK.c('q30'), fontSize: 9 },
    };
    const pic = (rows, ims, wd) => ({
      didDrawCell: (c) => {
        if (c.section === 'body' && c.column.index === 0 && ims[c.row.index]) {
          const h = 15,
            w = h * wd;
          p.addImage(ims[c.row.index], 'JPEG', c.cell.x + 1.5, c.cell.y + (c.cell.height - h) / 2, w, h);
        }
      },
      bodyStyles: { minCellHeight: 19 },
    });
    const para = (t, s) => {
      if (!s) return;
      const l = p.splitTextToSize(T(s), W);
      if (y + 8 + l.length * 4.6 > 268) {
        p.addPage();
        y = 18;
      }
      p.setFont('helvetica', 'bold');
      p.setFontSize(10.5);
      p.setTextColor(...LOOK.c('q40'));
      p.text(t, 10, y);
      p.setTextColor(...ink);
      p.setFont('helvetica', 'normal');
      p.setFontSize(10);
      p.text(l, 10, y + 5);
      y += 8 + l.length * 4.6 + 2;
    };
    if (d.k === 'rx') {
      if (d.dx) para('Diagnosis', d.dx);
      const im = [];
      for (const l of d.items) im.push(await cssImg('ph-' + l.p));
      p.autoTable({
        ...st,
        ...pic(0, im, 1.17),
        startY: y,
        head: [['', 'Medicine', 'Dose', 'Days', 'Directions']],
        body: d.items.map((l) => {
          const q = by(l.p);
          return [
            '',
            T(q.n + '\n' + q.a),
            T(nf(l.dose, 4) + ' ' + unitT(unit(l))),
            l.days,
            T(
              `${whenT(l)}. ${dirT(l)}${q.pre ? '\n' + q.pre : ''}\n${wd(q, d).join('. ')}${l.why ? '\nReason: ' + l.why : ''}`,
            ),
          ];
        }),
        columnStyles: {
          0: { cellWidth: 21 },
          1: { cellWidth: 43, fontStyle: 'bold' },
          2: { cellWidth: 30 },
          3: { cellWidth: 13 },
        },
      });
      y = p.lastAutoTable.finalY + 8;
      para('Validity', validT(d));
    }
    if (d.k === 'vx') {
      const im = [];
      for (const i of vsort(d)) im.push(await cssImg('ph-v_' + i.v));
      p.autoTable({
        ...st,
        ...pic(0, im, 1.17),
        startY: y,
        head: [['', 'Day', 'Date', 'Vaccine', 'How', 'Care', 'Given']],
        body: d.items.map((i) => [
          '',
          i.a,
          wd1(vdate(d, i)),
          T(vby(i.v).n + (i.b ? '\n' + BRANDS[i.b] : '') + (i.note ? '\n' + i.note : '')),
          T(ROUTES[i.r] + '\n' + i.dose),
          T(i.care.map((c) => CARE[c][0]).join('; ')),
          i.done ? fd1(i.done) : '',
        ]),
        columnStyles: {
          0: { cellWidth: 21 },
          1: { cellWidth: 11 },
          2: { cellWidth: 24 },
          3: { fontStyle: 'bold', cellWidth: 46 },
          4: { cellWidth: 29 },
          6: { cellWidth: 17 },
        },
      });
      y = p.lastAutoTable.finalY + 8;
      para('Vials each time', `${vials(d)} of 1,000 doses, with 5% extra for wastage`);
    }
    if (d.k === 'cr') {
      if (d.mdl) para('Model report', 'Example figures, not a real visit.');
      para('Complaint', d.cp + (d.on ? `. Started ${fd(d.on)}` : ''));
      const m = mortN(d);
      if (m.t)
        para(
          'Deaths in 7 days',
          `${nf(m.t)} birds, ${nf(m.p, 2)}% (${d.b.mort.map((x) => (x === '' ? '-' : x)).join(', ')})`,
        );
      const b = [
        ['bw', 'Body weight', ' g'],
        ['feed', 'Feed a bird', ' g'],
        ['water', 'Water a bird', ' ml'],
        ['hd', 'Eggs', '%'],
        ['unif', 'Uniformity', '%'],
        ['temp', 'Shed', ' °C'],
        ['rh', 'Humidity', '%'],
        ['nh3', 'Ammonia', ' ppm'],
      ]
        .filter((x) => d.b[x[0]] !== '')
        .map((x) => `${x[1]} ${d.b[x[0]]}${x[2]}`)
        .join('. ');
      para('Flock', b);
      para(
        'Vaccines given',
        vaccOf(d)
          .map((i) => `${vby(i.v).s} (${fd1(i.done)})`)
          .join(', '),
      );
      para('Behaviour', [...d.beh, d.snd && 'Sound: ' + d.snd, ...d.ev].filter(Boolean).join('. '));
      const t = topF(d, 99);
      if (t.length) {
        const im = [];
        for (const x of t) im.push(SPX[x[0]] === undefined ? null : await sprU(x[0]));
        p.autoTable({
          ...st,
          ...pic(0, im, 1.33),
          startY: y,
          head: [['', 'Finding', 'Where', 'Severity']],
          body: t.map(([q, s]) => ['', LBL[q], [...SG, ...PG].find((g) => q.startsWith(g[0] + ':'))[1], SEV[s]]),
          columnStyles: { 0: { cellWidth: 25 }, 1: { fontStyle: 'bold' } },
        });
        y = p.lastAutoTable.finalY + 8;
      }
      const s = d.sc;
      para(
        'Lesion scores',
        [
          ['Duodenum', s.duo],
          ['Jejunum', s.jej],
          ['Caeca', s.cae],
          ['Necrotic enteritis', s.ne],
          ...NSC.map((x) => [x[1], s[x[0]]]),
        ]
          .filter((x) => x[1] != null)
          .map((x) => x.join(' '))
          .join(', '),
      );
      para('Diagnosis', d.dx);
      para('Samples', d.sm.map((x) => `${x.t}, ${x.test}, to ${x.lab}`).join('\n'));
      para(
        'Advice',
        [...d.rec, d.rt]
          .filter(Boolean)
          .map((x) => '• ' + x)
          .join('\n'),
      );
      para('Next visit', d.fu && fd(d.fu));
      if (d.ph.length) {
        if (y > 210) {
          p.addPage();
          y = 18;
        }
        let x = 10;
        for (const u of d.ph) {
          const i = await toI(u),
            h = 36,
            w = Math.min(60, (i.naturalWidth / i.naturalHeight) * h);
          if (x + w > 200) {
            x = 10;
            y += 39;
            if (y > 235) {
              p.addPage();
              y = 18;
            }
          }
          p.addImage(u, 'JPEG', x, y, w, h);
          x += w + 3;
        }
        y += 42;
      }
    }
    if (y > 256) {
      p.addPage();
      y = 18;
    }
    p.setDrawColor(20, 99, 58);
    p.setLineWidth(0.5);
    p.roundedRect(10, y, W, 15, 3, 3);
    p.setFont('helvetica', 'bold');
    p.setFontSize(10);
    p.setTextColor(...ink);
    p.text(T(`Signed by ${S.vet.n}`), 15, y + 6.2);
    p.setFont('helvetica', 'normal');
    p.setTextColor(...mut);
    p.text(
      `${fd(iso(new Date(d.sign.at)))}, ${ft(d.sign.at)}, with ${d.sign.m}. Preview: not a certified digital signature.`,
      15,
      y + 11.2,
    );
    const n = p.getNumberOfPages();
    for (let i = 1; i <= n; i++) {
      p.setPage(i);
      p.setFontSize(8.5);
      p.setTextColor(...mut);
      p.text(T(link(d)), 10, 289);
      p.text(`${i} of ${n}`, 200, 289, { align: 'right' });
    }
    return p.output('blob');
  }
  A.pdf = async () => {
    const d = D();
    toast('Making the PDF');
    try {
      const b = await makePDF(d),
        n = `${d.no}-${farm(d.farm).n}`.replace(/[^\w-]+/g, '-') + '.pdf',
        dl = await cap('downloads');
      if (dl) {
        try {
          await dl.save({ filename: n, data: b });
          return toast('PDF saved');
        } catch (e) {
          return toast(e?.code === 'declined' ? 'Download cancelled' : 'The PDF could not be saved here');
        }
      }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(b);
      a.download = n;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 3e4);
      toast('PDF downloaded');
    } catch (e) {
      console.error(e);
      toast('The PDF could not be made. Check the internet connection');
    }
  };

