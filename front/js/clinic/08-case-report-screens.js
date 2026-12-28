  /* ---------- screens ---------- */
  V.cases = () => {
    const l = [...S.cr].sort((a, b) => b.at - a.at);
    return `<section class="mesh hd2"><div><h1>Case reports</h1><button class="b" data-a="cnew">New case report</button></div><div class="nums">${[
      [l.filter((c) => !c.sign).length, 'drafts'],
      [l.filter((c) => c.sign).length, 'signed'],
      [l.filter((c) => c.fu && c.fu >= iso(new Date())).length, 'follow-ups ahead'],
    ]
      .map((x) => `<div><b>${x[0]}</b>${x[1]}</div>`)
      .join(
        '',
      )}</div><div class="ic3" aria-hidden="true">${['sign-resp:gasping', 'pm-dig:caecal-blood', 'sign-gen:ruffled-feathers'].map((k) => `<span>${ci(k)}</span>`).join('')}</div></section><div class="card"><div class="ch"><h2>Your case reports</h2></div>${l.length ? l.map(rowD).join('') : '<p class="m">Case reports you write will be listed here.</p>'}</div>`;
  };
  const fnum = (k, t, v, u) =>
    `<label class="l">${t}<span class="nu"><input class="f" type="number" inputmode="decimal" min="0" step="any" id="c-${k}" data-c="b.${k}" value="${esc(v)}"><i>${u}</i></span></label>`;
  const chs = (k, list, sel) =>
    `<div class="chs">${list.map((x, i) => `<button data-a="ctog:${k}:${i}" aria-pressed="${Array.isArray(sel) ? sel.includes(x) : sel === x}">${esc(x)}</button>`).join('')}</div>`;
  const tiles = (c, gs, obj, q) => {
    const g = gs.filter((x) => !x[2] || lay(c)),
      w = (U.cq || '').toLowerCase(),
      cur = g.find((x) => x[0] === U[q]) || g[0];
    const list = w
      ? g.flatMap((x) => META[x[0]].map((n) => [x[0], n])).filter((x) => x[1].toLowerCase().includes(w))
      : META[cur[0]].map((n) => [cur[0], n]);
    return `<div class="sfi">${I(G.find, 18)}<input id="cq" type="search" value="${esc(U.cq || '')}" placeholder="Search all findings" autocomplete="off" aria-label="Search all findings"></div>${
      w
        ? ''
        : `<div class="cat">${g
            .map((x) => {
              const n = Object.keys(obj).filter((k) => k.startsWith(x[0] + ':')).length;
              return `<button class="b sm" data-a="cgrp:${q}:${x[0]}" aria-pressed="${x === cur}">${x[1]}${n ? ` <em>${n}</em>` : ''}</button>`;
            })
            .join('')}</div>`
    }<div class="tls">${
      list
        .map(([gk, n]) => {
          const k = gk + ':' + slug(n),
            s = obj[k] || 0;
          return `<button class="tl2 s${s}" data-a="ctile:${q}:${k}" aria-pressed="${!!s}" aria-label="${esc(n)}${s ? ', ' + SEV[s].toLowerCase() : ''}">${ci(k)}<b>${esc(n)}</b><span class="sv">${s ? SEV[s] : ''}</span></button>`;
        })
        .join('') || '<p class="m">No finding matches that.</p>'
    }</div><p class="hint">Tap once for mild, again for moderate, then severe. One more tap clears it.</p>`;
  };
  const score5 = (c, k, pre, lab) =>
    `<div class="s5">${lab.map((t, i) => `<button data-a="cscore:${k}:${i}" aria-pressed="${c.sc[k] === i}" title="${esc(t)}" aria-label="${i}, ${esc(t)}">${ci(pre + i)}<b>${i}</b></button>`).join('')}</div><p class="m s5t">${c.sc[k] != null ? `${c.sc[k]}: ${lab[c.sc[k]]}` : 'Not scored'}</p>`;
  const mchart = (c) => {
    const v = c.b.mort.map(n0),
      m = Math.max(5, ...v);
    return v
      .map((x, i) => `<i style="height:${Math.max(2, (x / m) * 100)}%" class="${c.b.mort[i] === '' ? 'z' : ''}"></i>`)
      .join('');
  };
  const dayL = (c, i) => {
    const d = new Date(c.at);
    d.setDate(d.getDate() - 6 + i);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  };
  function perf(c) {
    const f = cf(c);
    if (!f) return '';
    const s = STD[stdK(f.type)],
      o = [],
      cmp = (k, t, u, st) => {
        const v = n0(c.b[k]);
        if (!v) return;
        const d = ((v - st) / st) * 100;
        o.push([
          nf(v, 1) + u,
          t,
          `${Math.abs(d) < 1 ? 'at' : nf(Math.abs(d), 0) + '% ' + (d < 0 ? 'below' : 'above')} guide ${nf(st, st < 10 ? 1 : 0)}${u}`,
          Math.abs(d) > 8,
        ]);
      };
    const m = mortN(c);
    if (m.t) o.push([nf(m.p, 2) + '%', 'Deaths in 7 days', `${nf(m.t)} birds${m.up ? ', and rising' : ''}`, m.up]);
    cmp('bw', 'Body weight', ' g', interp(s.bw, f.age));
    cmp('feed', 'Feed a bird', ' g', interp(s.feed, f.age));
    if (s.hd && f.age > 125) cmp('hd', 'Egg production', '%', interp(s.hd, f.age));
    const fe = n0(c.b.feed),
      wa = n0(c.b.water);
    if (fe && wa) {
      const r = wa / fe;
      o.push([nf(r, 1), 'Water to feed', `usual ${s.wf[0]} to ${s.wf[1]}`, r < s.wf[0] || r > s.wf[1]]);
    }
    if (n0(c.b.nh3) > 20) o.push([c.b.nh3 + ' ppm', 'Ammonia', 'should be below 20', 1]);
    return o.length
      ? `<div class="ds pf2">${o.map((x) => `<div class="st ${x[3] ? 'bad' : ''}"><b>${x[0]}</b>${x[1]}<small>${x[2]}</small></div>`).join('')}</div>`
      : '<p class="hint">Fill in the numbers to see them against the guide for this age.</p>';
  }
  const cstep = [
    (c) => {
      const f = farm(c.farm);
      return `${repH(c)}<div class="card"><div class="ch"><h2>Kind of visit</h2></div><div class="vty">${CT.map((x) => `<button data-a="cset:type:${x[0]}" aria-pressed="${c.type === x[0]}">${ci(x[2])}<b>${x[1]}</b></button>`).join('')}</div></div><div class="card"><div class="ch"><h2>Farm and flock</h2>${f ? `<button class="b sm" data-a="fdlg:${f.id}">Edit flock</button>` : ''}</div>${farmPick(c.farm, 'farm')}${f ? `<div style="margin-top:12px">${kycH(f)}</div>${flockH(f)}` : ''}</div><div class="card"><div class="fr"><label class="l">Main complaint<input class="f" id="c-cp" data-c="cp" value="${esc(c.cp)}" autocomplete="off" placeholder="What the farmer is worried about"></label><label class="l">Started on<input class="f" type="date" id="c-on" data-c="on" max="${iso(new Date())}" value="${c.on}"></label></div></div>`;
    },
    (c) =>
      `${repH(c)}<div class="card"><div class="ch"><h2>Deaths in the last 7 days</h2></div><div class="mch"><div class="brs" id="mb" aria-hidden="true">${mchart(c)}</div><div class="inp">${c.b.mort.map((x, i) => `<label><input type="number" inputmode="numeric" min="0" id="m${i}" data-m="${i}" value="${esc(x)}" aria-label="Deaths on ${dayL(c, i)}"><small>${dayL(c, i)}</small></label>`).join('')}</div></div></div><div class="card"><div class="ch"><h2>Growth, feed and water</h2></div><div class="fr3">${fnum('bw', 'Body weight', c.b.bw, 'g')}${fnum('feed', 'Feed a bird a day', c.b.feed, 'g')}${fnum('water', 'Water a bird a day', c.b.water, 'ml')}${fnum('unif', 'Uniformity', c.b.unif, '%')}${lay(c) ? fnum('hd', 'Egg production', c.b.hd, '%') : ''}</div><div id="pf">${perf(c)}</div></div><div class="card"><div class="ch"><h2>Shed</h2></div><div class="fr3">${fnum('temp', 'Temperature', c.b.temp, '°C')}${fnum('rh', 'Humidity', c.b.rh, '%')}${fnum('nh3', 'Ammonia', c.b.nh3, 'ppm')}</div><p class="l" style="margin:12px 0 4px">Anything that changed this week</p>${chs('ev', EVENTS, c.ev)}</div>${known(c)}`,
    (c) =>
      `<div class="card"><div class="ch"><h2>What you see in the live birds</h2></div>${tiles(c, SG, c.sg, 'sg')}</div><div class="card"><div class="ch"><h2>Behaviour</h2></div>${chs('beh', BEHAV, c.beh)}<h3>Sound in the shed</h3>${chs('snd', SOUND, c.snd)}</div>`,
    (c) =>
      `<div class="card"><div class="ch"><h2>Post-mortem</h2><label class="l inl">Birds opened <input class="f nm" type="number" min="0" id="c-pn" data-c="pn" value="${esc(c.pn)}"></label></div>${tiles(c, PG, c.ls, 'ls')}</div>`,
    (c) => {
      const s = c.sc,
        g = Object.values(s.gut || {}),
        r = n0(s.bursa) && n0(s.bodyw) ? (n0(s.bursa) / n0(s.bodyw)) * 1000 : 0;
      return `<div class="card"><div class="ch"><h2>Coccidiosis score, 0 to 4</h2></div><div class="sc3"><div><h3>Duodenum <small>E. acervulina</small></h3>${score5(c, 'duo', 'cocci:duo-', COC)}</div><div><h3>Jejunum <small>E. maxima</small></h3>${score5(c, 'jej', 'cocci:jej-', COC)}</div><div><h3>Caeca <small>E. tenella</small></h3>${score5(c, 'cae', 'cocci:cae-', COC)}</div></div></div><div class="card"><div class="ch"><h2>Necrotic enteritis score, 0 to 4</h2></div>${score5(c, 'ne', 'ne:ne-', NEL)}</div><div class="card"><div class="ch"><h2>Gut wall</h2>${g.length ? `<span class="tag na">${g.reduce((a, b) => a + b, 0)} of 10</span>` : ''}</div>${GUTS.map(([k, t, l]) => `<div class="sr2"><b>${t}</b><div class="chs">${l.map((x, i) => `<button data-a="cgut:${k}:${i}" aria-pressed="${s.gut?.[k] === i}">${x}</button>`).join('')}</div></div>`).join('')}</div><div class="card"><div class="ch"><h2>Feet, air sacs and litter</h2></div>${NSC.map(([k, t, l]) => `<div class="sr2"><b>${t}</b><div class="chs">${l.map((x, i) => (x === null ? '' : `<button data-a="cscore:${k}:${i}" aria-pressed="${s[k] === i}">${i}: ${x}</button>`)).join('')}</div></div>`).join('')}<div class="sr2"><b>Bursa</b><div class="fr3"><label class="l">Bursa<span class="nu"><input class="f" type="number" min="0" step="any" id="c-bu" data-c="sc.bursa" value="${esc(s.bursa ?? '')}"><i>g</i></span></label><label class="l">Bird<span class="nu"><input class="f" type="number" min="0" step="any" id="c-bo" data-c="sc.bodyw" value="${esc(s.bodyw ?? '')}"><i>g</i></span></label><p id="bur" class="m">${burT(r)}</p></div></div></div>`;
    },
    (c) => {
      const g = sugg(c);
      return `${notif(c) ? `<div class="note bad" role="alert"><b>Possible notifiable disease.</b> Stop bird, egg and litter movement and tell the nearest Animal Husbandry officer before you send this report.</div>` : ''}<div class="card"><div class="ch"><h2>What the findings point to</h2><span class="tag na">Advice only</span></div>${g.length ? g.map((x) => `<button class="dd" data-a="cdx:${esc(x.dx)}" aria-pressed="${c.dx === x.dx}"><span class="bar2"><i style="width:${Math.min(100, (x.s / g[0].s) * 100)}%"></i></span><b>${esc(x.dx)}</b><small>${esc(x.why.join(', '))}</small></button>`).join('') : '<p class="m">Record two or more matching signs or lesions to see possible diseases.</p>'}<label class="l" style="margin-top:12px">Your diagnosis<input class="f" id="c-dx" data-c="dx" value="${esc(c.dx)}" autocomplete="off" placeholder="Tap one above or write your own"></label></div>
 <div class="card"><div class="ch"><h2>Samples</h2><button class="b sm" data-a="csm">Add sample</button></div>${
   c.sm
     .map(
       (s, i) =>
         `<div class="smr">${[
           ['t', 'Sample', STYPES],
           ['test', 'Test', TESTS],
           ['lab', 'Send to', LABS],
         ]
           .map(
             ([k, t, l]) =>
               `<label class="l">${t}<select class="f" id="s${i}${k}" data-sm="${i}:${k}">${l.map((x) => `<option ${x === s[k] ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></label>`,
           )
           .join('')}<button class="ic" data-a="csmx:${i}" aria-label="Remove sample">${I(G.x, 18)}</button></div>`,
     )
     .join('') || '<p class="m">No samples taken.</p>'
 }</div>
 <div class="card"><div class="ch"><h2>Photos</h2></div><div class="phs">${c.ph.map((p, i) => `<span><img src="${esc(p)}" alt="Case photo ${i + 1}"><button data-a="cphx:${i}" aria-label="Remove photo ${i + 1}">${I(G.x, 15)}</button></span>`).join('')}${c.ph.length < 6 ? `<label class="drop sm2"><input type="file" data-file="photo" accept="image/*" multiple><b>Add photos</b><span>Up to 6</span></label>` : ''}</div></div>
 <div class="card"><div class="ch"><h2>Advice for the farmer</h2></div>${Object.entries(RECS)
   .map(([t, l]) => `<h3>${t}</h3>${chs('rec~' + slug(t), l, c.rec)}`)
   .join(
     '',
   )}<label class="l" style="margin-top:12px">Anything else<textarea class="f" id="c-rt" data-c="rt" rows="3">${esc(c.rt)}</textarea></label><label class="l" style="margin-top:10px;max-width:260px">Next visit<input class="f" type="date" id="c-fu" data-c="fu" min="${iso(new Date())}" value="${c.fu}"></label></div>`;
    },
  ];
  const burT = (r) => (r ? `${nf(r, 2)} g a kg${r < 1 ? '. Low: fits bursal atrophy' : ''}` : 'Enter both weights');
  const known = (c) => {
    const v = vaccOf(c),
      m = medsOf(c);
    return farm(c.farm)
      ? `<div class="card"><div class="ch"><h2>Vaccines and medicines on record</h2></div>${v.length || m.length ? `<div class="kn">${v.map((i) => `<div><span class="im">${vial(vby(i.v))}</span><span><b>${esc(vby(i.v).s)}</b><small>Day ${i.a}, ${fd1(i.done)}</small></span></div>`).join('')}${m.flatMap((r) => r.items.map((l) => `<div><span class="im">${pack(by(l.p))}</span><span><b>${esc(by(l.p).n)}</b><small>From ${fd1(iso(new Date(r.at)))}, ${l.days} days</small></span></div>`)).join('')}</div>` : '<p class="m">Nothing recorded for this flock in the last 30 days.</p>'}</div>`
      : '';
  };
  const topF = (c, n) => [...Object.entries(c.ls), ...Object.entries(c.sg)].sort((a, b) => b[1] - a[1]).slice(0, n);
  const csum = (c) => {
    const t = topF(c, 9),
      g = sugg(c)[0];
    return `<div class="ch"><h2>So far</h2></div>${t.length ? `<div class="fs">${t.map(([k, s]) => `<span class="s${s}" title="${esc(LBL[k])}, ${SEV[s].toLowerCase()}">${ci(k)}</span>`).join('')}</div>` : '<p class="m">Signs and lesions you tap will collect here.</p>'}${g ? `<p style="margin-top:10px">Points most to <b>${esc(g.dx)}</b></p>` : ''}`;
  };
