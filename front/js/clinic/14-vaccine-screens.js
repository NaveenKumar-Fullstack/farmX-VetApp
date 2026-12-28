  /* ---------- screens ---------- */
  const kycH = (f) =>
    `<div class="kyc"><span class="av" aria-hidden="true">${esc(f.n[0])}</span><div><b>${esc(f.n)}, ${esc(f.sh)}</b><small>${[f.ct[0] && f.ct[0][1], f.mob, f.loc].filter(Boolean).map(esc).join(' · ')}</small></div>${f.kyc ? `<span class="tag ok">KYC checked ${fd(f.kyc)}</span>` : '<span class="tag hi">KYC not on file</span>'}</div>`;
  const flockH = (f) =>
    `<div class="ds">${[
      [FT[f.type], f.br],
      [ageT(f), 'Age today'],
      [nf(f.birds), 'Birds'],
      [nf(f.w) + ' L', 'Water a day'],
      [nf(f.fd) + ' kg', 'Feed a day'],
    ]
      .map((x) => `<div class="st"><b>${esc(x[0])}</b>${esc(x[1])}</div>`)
      .join('')}</div>`;
  const reqs = () => S.req.filter((q) => farm(q.farm) && !S.vx.some((d) => d.link === q.id && d.sign));
  const reqH = () => {
    const q = reqs();
    return q.length
      ? `<div class="card"><div class="ch"><h2>Farms asking for a schedule</h2></div>${q
          .map((x) => {
            const f = farm(x.farm);
            return `<div class="rq"><span class="av" aria-hidden="true">${esc(f.n[0])}</span><div><b>${esc(f.n)}, ${esc(f.sh)}</b><small>${esc(FT[f.type])} · ${esc(f.br)} · ${nf(f.birds)} birds · ${ageT(f)}<br>${esc(x.id)}</small>${listMsg(f) ? '<span class="tag ok">Sent their own list in chat</span>' : ''}</div><button class="b p" data-a="vreq:${esc(x.id)}">Make schedule</button></div>`;
          })
          .join('')}</div>`
      : '';
  };
  const dueH = (max, all) => {
    const u = dueV().slice(0, max);
    return `<div class="card"><div class="ch"><h2>Vaccines due this week</h2>${all ? '<button class="b sm" data-a="go:vac">See all</button>' : ''}</div>${u.length ? u.map(({ d, it, s, t }) => `<div class="dv"><button class="im" data-a="open:${d.id}" aria-label="Open the schedule for ${esc(farm(d.farm)?.n)}">${vial(vby(it.v))}</button><div><b>${esc(vby(it.v).s)}</b><small>${esc(farm(d.farm)?.n)}, ${esc(farm(d.farm)?.sh)}<br>${wd1(t)} · ${ROUTES[it.r]}</small></div><span class="tag ${s[2]}">${s[1]}</span><button class="b sm" data-a="vgiven:${d.id}:${it.id}">Mark given</button></div>`).join('') : '<p class="m">Nothing is due in the next 7 days.</p>'}</div>`;
  };
  V.vac = () => {
    const u = dueV(),
      n = (k) => u.filter((x) => k.includes(x.s[0])).length,
      ds = [...S.vx].sort((a, b) => b.at - a.at);
    return `<section class="mesh hd2"><div><h1>Vaccination</h1><button class="b" data-a="vnew">New vaccine schedule</button></div><div class="nums">${[
      [n(['today']), 'due today'],
      [n(['today', 'soon']), 'due this week'],
      [n(['over']), 'late'],
      [S.vx.filter((d) => !d.sign).length, 'to approve'],
    ]
      .map((x) => `<div><b>${x[0]}</b>${x[1]}</div>`)
      .join(
        '',
      )}</div><div class="vx3" aria-hidden="true">${['ndl', 'ibdi', 'coryza'].map((i) => `<span>${vial(vby(i))}</span>`).join('')}</div></section>
 <div class="two w"><div>${reqH()}<div class="card"><div class="ch"><h2>Your schedules</h2></div>${ds.length ? ds.map(rowD).join('') : '<p class="m">Schedules you make will be listed here.</p>'}</div></div>${dueH(20)}</div>`;
  };

  const farmPick = (sel, act) =>
    `<label class="l">Farm<select class="f" id="fm" data-s="${act}"><option value="">Choose a farm</option>${S.farms.map((x) => `<option value="${x.id}" ${x.id === sel ? 'selected' : ''}>${esc(x.n)}, ${esc(x.sh)}</option>`).join('')}<option value="+">Add a new farm</option></select></label>`;
  V.vnew = () => {
    const d = D(),
      f = farm(d.farm);
    return `<div class="pt"><div><h1>New vaccine schedule</h1><p>${esc(d.no)}${d.link ? ', for request ' + esc(d.link) : ''}</p></div><div class="px"><button class="b" data-a="del:${d.id}">Delete</button></div></div>
 <div class="card"><div class="ch"><h2>Farm and flock</h2>${f ? `<button class="b sm" data-a="fdlg:${f.id}">Edit flock</button>` : ''}</div>${farmPick(d.farm, 'farm')}${f ? `<div style="margin-top:12px">${kycH(f)}</div>${flockH(f)}` : ''}</div>
 ${
   f
     ? `<h2 class="sec">How do you want to start?</h2><div class="opt">
 <div class="card o1"><h2>Ready-made schedule</h2><p class="m">For ${esc(f.br)} ${esc(FT[f.type].toLowerCase())}s</p>${PROG.map(
   ([k, t, s]) => {
     const x = tpl(f.type, f.br, k);
     return `<button class="pr" data-a="vtpl:${k}"><span class="tt">${x
       .slice(0, 3)
       .map((i) => `<span>${vial(vby(i.v))}</span>`)
       .join(
         '',
       )}</span><span><b>${t}</b><small>${s}</small><small>${x.length} vaccines, day ${x[0].a} to day ${x.at(-1).a}</small></span></button>`;
   },
 ).join('')}${TWEAK[f.br]?.note ? `<p class="hint">${esc(TWEAK[f.br].note)}</p>` : ''}</div>
 <div class="card o1 mesh2"><h2>The farmer’s own list</h2><p>From the chat, a photo, a PDF or pasted text. You check every line before it is used.</p><button class="b p big" data-a="vimp">${listMsg(f) ? 'Open the list from chat' : 'Bring in the list'}</button><hr><h2>Blank schedule</h2><p>Add the vaccines one by one.</p><button class="b big" data-a="vblank">Start blank</button></div></div>`
     : ''
 }`;
  };
  const listMsg = (f) => {
    for (const c of f.ct) {
      const m = (S.chats[c[0]] || [])
        .filter((m) => !m.me && m.t && m.t.split('\n').length > 2 && readList(m.t, flockOf(f)).length > 2)
        .at(-1);
      if (m) return { c, m };
    }
    return null;
  };

  /* bring in the farmer's list: source, then line by line */
  V.vimp = () => {
    const d = D(),
      f = farm(d.farm),
      L = U.il,
      ms = f.ct
        .flatMap((c) => (S.chats[c[0]] || []).filter((m) => !m.me && m.t).map((m) => ({ ...m, c })))
        .sort((a, b) => a.at - b.at);
    if (L) {
      const n = L.filter((x) => x.on).length;
      return `<div class="pt"><div><h1>Check each line</h1><p>${esc(f.n)}, ${esc(f.sh)}. The farmer’s words stay on the record.</p></div><div class="px"><button class="b" data-a="ilback">Back</button></div></div>
  <div class="card">${L.map(
    (x, i) =>
      `<div class="il ${x.on ? '' : 'off'}"><label class="ck"><input type="checkbox" data-il="${i}:on" ${x.on ? 'checked' : ''} aria-label="Use this line"></label><div class="q"><small>Farmer wrote</small><b>${esc(x.w)}</b><span class="tag ${{ y: 'ok', c: 'hi', n: 'lo' }[x.q]}">${{ y: 'Matched', c: 'Check this one', n: x.v ? 'Age missing' : 'Choose the vaccine' }[x.q]}</span></div><span class="im">${x.v ? vial(vby(x.v)) : ''}</span><label class="l">Vaccine<select class="f" data-il="${i}:v"><option value="">Choose</option>${VAC.map((v) => `<option value="${v.id}" ${v.id === x.v ? 'selected' : ''}>${esc(v.n)}</option>`).join('')}</select></label><label class="l">Age, days<input class="f" type="number" min="0" max="700" data-il="${i}:a" value="${x.a ?? ''}"></label><label class="l">Route<select class="f" data-il="${i}:r"><option value="">Choose</option>${Object.entries(
        ROUTES,
      )
        .map(([k, t]) => `<option value="${k}" ${k === x.r ? 'selected' : ''}>${t}</option>`)
        .join('')}</select></label></div>`,
  ).join('')}
  <div class="act end2">${d.items.length ? `<button class="b" data-a="iladd" ${n ? '' : 'disabled'}>Add to the schedule</button>` : ''}<button class="b p big" style="width:auto" data-a="iluse" ${n ? '' : 'disabled'}>${d.items.length ? 'Replace the schedule' : `Use ${n} vaccine${n === 1 ? '' : 's'}`}</button></div></div>`;
    }
    return `<div class="pt"><div><h1>The farmer’s own list</h1><p>${esc(f.n)}, ${esc(f.sh)}</p></div><div class="px"><button class="b" data-a="open:${d.id}">Back</button></div></div>
 <div class="card"><div class="seg">${[
   ['chat', 'From chat'],
   ['photo', 'Photo or PDF'],
   ['text', 'Paste text'],
 ]
   .map(([k, t]) => `<button data-a="itab:${k}" aria-pressed="${U.it === k}">${t}</button>`)
   .join('')}</div><div class="tb">
 ${
   U.it === 'chat'
     ? ms.length
       ? `<div class="cvb">${ms
           .map((m) => {
             const n = readList(m.t, flockOf(f)).filter((x) => x.v).length;
             return `<div class="bub ${n > 1 ? 'hit2' : ''}">${esc(m.t)}<small>${esc(m.c[1])}, ${fd(iso(new Date(m.at)))}</small>${n > 1 ? `<button class="b p" data-a="iluse1:${m.c[0]}:${m.at}">Read this message</button>` : ''}</div>`;
           })
           .join('')}</div>`
       : '<p class="m">No messages from this farm yet. Use a photo or paste the text.</p>'
     : U.it === 'photo'
       ? `<label class="drop ${U.bz ? 'bz' : ''}"><input type="file" id="ifl" data-file="list" accept="image/*,.pdf,.csv,.txt" multiple ${U.bz ? 'disabled' : ''}><b>${U.bz ? 'Reading the list' : 'Choose a photo, PDF or text file'}</b><span>${U.bz ? 'This can take up to a minute' : 'Hatchery card, printed table or WhatsApp screenshot'}</span></label>${U.bz ? '<button class="b" data-a="aistop" style="margin-top:10px">Stop</button>' : ''}<p class="hint">Photos and scanned pages are read by Claude, and only when this page is open in Claude. Typed PDFs and text files are read on your device.</p>`
       : `<label class="l">Paste the farmer’s list<textarea class="f" id="itx" rows="9" placeholder="5th day RD + IB eye drop&#10;12th day Gumboro in water"></textarea></label><button class="b p big" style="margin-top:12px" data-a="iltext">Read the list</button>`
 }
 ${U.er ? `<div class="note bad" role="alert">${esc(U.er)}</div>` : ''}</div></div>`;
  };

  const vcard = (d, it, ro) => {
    const v = vby(it.v),
      s = vst(d, it),
      t = vdate(d, it),
      ed = U.ve === it.id && !ro,
      sw = U.sw && !it.done && !ro;
    return `<div class="vt ${s[0]} ${sw ? (U.sw === it.id ? 'swa' : 'swb') : ''}"><div class="da"><b>Day ${it.a}</b>${it.a >= 70 ? `<small>Week ${Math.ceil(it.a / 7)}</small>` : ''}<small>${wd1(t)}</small></div><div class="im">${vial(v)}</div><div class="bdy"><h3>${esc(v.n)}</h3><p>${ROUTES[it.r]}, ${esc(it.dose)}${it.b ? ` · ${esc(BRANDS[it.b])}` : ''}</p>${it.fw ? `<p class="fw">Farmer wrote: ${esc(it.fw)}</p>` : ''}${v.c && !it.done ? `<p class="cau">${esc(v.c)}</p>` : ''}${it.ai ? `<p class="fw">From the lab review: ${esc(it.ai)}</p>` : ''}${it.note ? `<p class="fw">Note: ${esc(it.note)}</p>` : ''}${it.done ? '' : `<div class="tg">${it.care.map((k) => `<span class="tag na">${esc(CARE[k][0])}</span>`).join('')}</div>`}</div>
 <div class="ac"><span class="tag ${s[2]}">${it.done ? 'Given ' + fd1(it.done) : s[1]}</span>${sw ? (U.sw === it.id ? '<button class="b sm" data-a="vswx">Cancel swap</button>' : `<button class="b sm p" data-a="vswap:${it.id}">Swap with this</button>`) : `<button class="b sm" data-a="vgiven:${d.id}:${it.id}">${it.done ? 'Undo' : 'Mark given'}</button>${ro ? '' : `<button class="b sm" data-a="ved:${it.id}" aria-expanded="${ed}">${ed ? 'Close' : 'Edit'}</button>${it.done ? '' : `<button class="b sm" data-a="vsw:${it.id}">Swap dates</button>`}`}`}</div>
 ${
   ed
     ? `<div class="edt"><div class="fr3"><label class="l">Vaccine<select class="f" id="iv" data-it="v">${VAC.map((x) => `<option value="${x.id}" ${x.id === it.v ? 'selected' : ''}>${esc(x.n)}</option>`).join('')}</select></label><label class="l">Brand<select class="f" id="ib" data-it="b"><option value="">Any licensed brand</option>${(CARRY[it.v] || []).map((b) => `<option value="${b}" ${b === it.b ? 'selected' : ''}>${esc(BRANDS[b])}</option>`).join('')}</select></label><label class="l">Route<select class="f" id="ir" data-it="r">${Object.entries(
         ROUTES,
       )
         .map(
           ([k, x]) =>
             `<option value="${k}" ${k === it.r ? 'selected' : ''}>${x}${v.r.includes(k) ? '' : ' (not usual)'}</option>`,
         )
         .join(
           '',
         )}</select></label><label class="l">Dose<input class="f" id="id" data-it="dose" value="${esc(it.dose)}"></label><label class="l">Age in days<input class="f" id="ia" type="number" min="0" max="700" data-it="a" value="${it.a}"></label><label class="l">Date<input class="f" id="it" type="date" data-it="t" value="${t}"></label></div><p class="l" style="margin-top:12px">Supportive care</p><div class="chs">${Object.entries(
         CARE,
       )
         .map(([k, c]) => `<button data-a="vcare:${k}" aria-pressed="${it.care.includes(k)}">${esc(c[0])}</button>`)
         .join(
           '',
         )}</div><label class="l" style="margin-top:10px">Note for the farm<input class="f" id="in" data-it="note" value="${esc(it.note)}" autocomplete="off"></label><div class="act"><button class="b p" data-a="ved:${it.id}">Done</button><button class="b" data-a="vdel:${it.id}">Remove this vaccine</button></div></div>`
     : ''
 }</div>`;
  };
  const vline = (d, ro) => {
    vsort(d);
    let g = '';
    const fl = U.vf || 'all',
      l = d.items.filter((i) => {
        const s = vst(d, i)[0];
        return (
          fl === 'all' ||
          (fl === 'up' ? ['today', 'soon', 'up'].includes(s) : fl === 'over' ? s === 'over' : s === 'done')
        );
      });
    return (
      l
        .map((it) => {
          const x = grp(it.a, d.flock.type),
            h = x !== g ? `<h3 class="gh">${x}</h3>` : '';
          g = x;
          return h + vcard(d, it, ro);
        })
        .join('') || '<p class="m">Nothing here.</p>'
    );
  };
  const vprog = (d) => {
    const n = d.items.length,
      g = d.items.filter((i) => i.done).length,
      nx = d.items
        .filter((i) => !i.done)
        .sort((a, b) => a.a - b.a)
        .find((i) => vst(d, i)[0] !== 'over');
    return `<div class="mesh vh"><div class="ring" style="--p:${n ? (g / n) * 100 : 0}" role="img" aria-label="${g} of ${n} given"><b>${g}/${n}</b><span>given</span></div><div><h2>${esc(farm(d.farm)?.n)}, ${esc(farm(d.farm)?.sh)}</h2><p>${esc(d.flock.br)} · ${nf(d.flock.birds)} birds · day ${vage(d)} today</p>${nx ? `<p><b>Next: ${esc(vby(nx.v).s)}, ${wd1(vdate(d, nx))}.</b> Take ${vials(d)} vial${vials(d) > 1 ? 's' : ''} of 1,000 doses.</p>` : ''}</div></div>`;
  };
  const vfil = (d) => {
    const c = { all: d.items.length, up: 0, over: 0, done: 0 };
    for (const i of d.items) {
      const s = vst(d, i)[0];
      c[s === 'over' ? 'over' : s === 'done' ? 'done' : 'up']++;
    }
    return `<div class="seg">${[
      ['all', 'All'],
      ['up', 'Coming'],
      ['over', 'Late'],
      ['done', 'Given'],
    ]
      .map(([k, t]) => `<button data-a="vfil:${k}" aria-pressed="${(U.vf || 'all') === k}">${t} ${c[k]}</button>`)
      .join('')}</div>`;
  };
  V.vx = () => {
    const d = D();
    if (!d.flock) return V.vnew();
    const ro = !!d.sign,
      f = farm(d.farm),
      late = d.items.filter((i) => vst(d, i)[0] === 'over');
    return `<div class="pt"><div><h1>Vaccine schedule</h1><p>${esc(d.no)}${d.link ? ' · ' + esc(d.link) : ''}${d.from ? ' · ' + esc(d.from) : ''}</p></div><div class="px">${ro ? `<button class="b" data-a="pdf">Download PDF</button><button class="b" data-a="vedit">Edit schedule</button><button class="b p" data-a="tosend">Send to the farmer</button>` : `<button class="b" data-a="del:${d.id}">Delete</button><button class="b" data-a="vimp">Farmer’s list</button><button class="b" data-a="draft">Save as draft</button>`}</div></div>
 ${vprog(d)}
 <div class="two w"><div><div class="card"><div class="ch"><h2>Timeline</h2>${vfil(d)}</div>${U.sw ? `<div class="note">Choose the vaccine that should take the date of ${esc(vby(d.items.find((i) => i.id === U.sw)?.v)?.s)}. <button class="b sm" data-a="vswx">Cancel</button></div>` : ''}${late.length > 1 && !ro ? `<div class="note">${late.length} vaccines have dates before today. <button class="b sm" data-a="vlate:done">Mark all as given</button><button class="b sm" data-a="vlate:rm">Leave them out</button></div>` : ''}${ro ? '' : `<div class="blank" style="margin-bottom:6px"><input id="vq" autocomplete="off" placeholder="Add a vaccine, disease or strain" aria-label="Vaccine to add"><button class="gx" data-a="vadd" aria-label="Choose vaccines from FarmX" title="Choose vaccines from FarmX">${I(G.globe, 24)}</button></div>`}${vline(d, ro)}</div></div>
 <div class="stk">${ro ? `<div class="card">${seal(d)}</div>` : `<div class="card"><div class="ch"><h2>Before you approve</h2></div><ul class="cl" id="ck">${ckH(d)}</ul><label class="ck rev"><input type="checkbox" id="sn" data-seen ${d.seen ? 'checked' : ''}><span>I have checked every vaccine, date and route</span></label><button class="b p big" id="sb" data-a="sign" style="margin-top:12px" ${clear(d) ? '' : 'disabled'}>${I(G.pen)}Approve schedule</button></div>`}
 ${
   carePick(d).length
     ? `<div class="card"><div class="ch"><h2>Care around the vaccines</h2></div><div class="tt3">${carePick(d)
         .map((p) => `<span title="${esc(by(p).n)}">${pack(by(p))}</span>`)
         .join('')}</div><p class="m">${carePick(d)
         .map((p) => esc(by(p).n))
         .join(
           ', ',
         )}</p><button class="b big" style="margin-top:12px" data-a="vrx">Put on a prescription</button></div>`
     : ''
 }
 ${ro ? '' : labH(d)}</div></div>`;
  };
  const carePick = (d) => [
    ...new Set(
      d.items
        .filter((i) => !i.done && ['today', 'soon', 'up'].includes(vst(d, i)[0]))
        .slice(0, 3)
        .flatMap((i) => i.care.map((k) => CARE[k][2]).filter(Boolean)),
    ),
  ];

  /* lab results to suggestions: advisory, the doctor applies each one */
  const labH = (d) => {
    const x = U.lab?.id === d.id ? U.lab : null;
    return `<div class="card"><div class="ch"><h2>Check against lab results</h2><span class="tag na">Advice only</span></div>${
      x?.res
        ? `<p>${esc(x.res.summary)}</p>${(x.res.findings || []).length ? `<ul class="pl">${x.res.findings.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}${x.res.changes.map((c, i) => `<div class="sug"><b>${{ add: 'Add', modify: 'Change', remove: 'Remove' }[c.action]} ${esc(vby(c.vaccine_id)?.s || vby(d.items.find((y) => y.id === c.item_id)?.v)?.s)}${c.age_days != null && c.action !== 'remove' ? `, day ${+c.age_days}` : ''}</b><p>${esc(c.reason)}</p>${c.ok ? `<span class="tag ${c.ok === 1 ? 'ok' : 'na'}">${c.ok === 1 ? 'Applied' : 'Ignored'}</span>` : `<div class="act"><button class="b sm p" data-a="labok:${i}">Apply</button><button class="b sm" data-a="labno:${i}">Ignore</button></div>`}</div>`).join('') || '<p class="hint">No change suggested.</p>'}${(x.res.monitoring || []).length ? `<p class="hint">Test next: ${x.res.monitoring.map(esc).join('; ')}</p>` : ''}<button class="b" data-a="labx" style="margin-top:10px">Start again</button>`
        : `<label class="l">Titres or disease history<textarea class="f" id="lt" rows="3" placeholder="ND HI mean 3.2, CV 48%. Gumboro in the last flock at day 24." ${x?.bz ? 'disabled' : ''}>${esc(x?.t || '')}</textarea></label><label class="drop sm2"><input type="file" data-file="lab" accept="image/*,.pdf,.csv,.txt" multiple ${x?.bz ? 'disabled' : ''}><b>${x?.f?.length ? `${x.f.length} file${x.f.length > 1 ? 's' : ''} added` : 'Add lab reports'}</b></label><button class="b big" data-a="${x?.bz ? 'aistop' : 'lab'}" style="margin-top:10px">${x?.bz ? 'Reading. Tap to stop' : 'Get suggestions from Claude'}</button><p class="hint">Works when this page is open in Claude. Nothing changes until you apply it.</p>`
    }${x?.er ? `<div class="note bad" role="alert">${esc(x.er)}</div>` : ''}</div>`;
  };

  /* vaccine shelf: same way of choosing as the medicines */
  const vhits = () => {
    const w = U.q.toLowerCase().split(/\s+/).filter(Boolean);
    return VAC.filter((v) => {
      const h = (v.n + ' ' + v.s + ' ' + v.k + ' ' + (CARRY[v.id] || []).map((b) => BRANDS[b]).join(' '))
          .toLowerCase()
          .replace(/’/g, "'"),
        ws = h.split(/[^a-z0-9]+/);
      return w.every((x) => h.includes(x) || (x.length > 3 && ws.some((y) => lev(y.slice(0, x.length + 1), x) < 2)));
    });
  };
  function lev(a, b) {
    const m = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++) {
      let p = m[0];
      m[0] = i;
      for (let j = 1; j <= b.length; j++) {
        const t = m[j];
        m[j] = Math.min(m[j] + 1, m[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1));
        p = t;
      }
    }
    return m[b.length];
  }
  const vgrid = () => {
    const h = vhits();
    return h.length
      ? `<div class="ig">${h.map((v) => `<button class="pd" data-a="vpick:${v.id}" aria-pressed="${U.sel.includes(v.id)}"><span class="tk">${I(G.tick)}</span><span class="im">${vial(v)}</span><span><b>${esc(v.n)}</b><small>${esc(v.t)}. ${v.r.map((r) => ROUTES[r]).join(' or ')}</small><span class="ft2"><span class="m">${(CARRY[v.id] || []).length} brands</span></span></span></button>`).join('')}</div>`
      : `<div class="card"><p>No vaccine matches “${esc(U.q)}”. Try the disease, such as Ranikhet or Gumboro.</p></div>`;
  };
  const vbar = () => {
    const n = U.sel.length;
    return `<div class="th">${U.sel
      .slice(-6)
      .map((i) => `<span>${vial(vby(i))}</span>`)
      .join(
        '',
      )}</div><p aria-live="polite">${n ? n + ' selected' : 'Select one or more vaccines'}</p><button class="b" data-a="vdone">Done</button>`;
  };
  V.vstore = () =>
    `<div class="mesh sh1"><div><div class="t"><button class="b bk" data-a="open:${D().id}">Back to schedule</button><span class="ad">${I(G.lock, 15)}FarmX app, opened from ${esc(D().no)}</span><img src="${LOGO}" alt="FarmX Labs"></div><label class="sr">${I(G.find)}<input id="vs" type="search" value="${esc(U.q)}" autocomplete="off" placeholder="Search vaccine, disease or strain" aria-label="Search vaccines"></label></div></div><div class="sbd"><div id="vg" style="padding-top:4px">${vgrid()}</div></div><div class="bar" id="br">${vbar()}</div>`;

