  /* ===== APPOINTMENTS: calendar, booking, company sales calls and video consultations =====
   S.appts: {id, farm, fn, ct, ph, m: 'visit'|'video', d, t, dur, why, st: 'booked'|'done'|'missed', src: request or company call id, link, first}
   S.areq: farmers' requests {id, farm, m, why, pref, at}. S.crm: company call list {id, fn, ct, ph, pl, pr, why, pri, due, st, out, note, farm} */
  Object.assign(G, {
    cal: '<rect x="4" y="5.500" width="16" height="15" rx="3"/><path d="M4 10.500h16M8.500 3v4M15.500 3v4M12 13v5M9.500 15.500h5"/>',
    vid: '<rect x="3" y="6.500" width="12.500" height="11" rx="3"/><path d="M15.500 11l5.500-3.500v9L15.500 13"/>',
    walk: '<circle cx="12" cy="4.500" r="2"/><path d="M5 9.500l7 1 7-1M12 10.500v4M12 14.500l-3.500 6M12 14.500l3.500 6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.500l3.500 2"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600L7 7M17 17l1.400 1.400M5.600 18.400L7 17M17 7l1.400-1.400"/>',
    cloud:
      '<path d="M8 19h9a4 4 0 0 0 .5-8 5.500 5.500 0 0 0-10.400 1.300A3.400 3.400 0 0 0 8 19z"/><path d="M6.500 9A4 4 0 0 1 12 5.500M4 4.500l1 1M9 2.500V4M2.500 9.500H4"/>',
    moon: '<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500z" fill="currentColor"/>',
    flip: '<path d="M4 8h3l1.500-2.500h7L17 8h3v11H4z"/><path d="M9 13a3.200 3.200 0 0 1 5.700-1.500M15 13.500a3.200 3.200 0 0 1-5.700 1.500M15 9.500v2h-2M9 17v-2h2"/>',
    mark: '<circle cx="6" cy="17" r="2.500"/><circle cx="18" cy="15" r="2.500"/><circle cx="11" cy="6" r="2.500"/><path d="M7 14.700l3-6.400M12.800 7.900l3.700 5M8.500 16.700l7-1.300"/>',
    end: '<path d="M3 14.500c0-6 18-6 18 0v1.500l-5 1v-3.500c-2.500-.8-5.500-.8-8 0V17l-5-1z" fill="currentColor"/>',
    build: '<path d="M4 21V5h10v16M14 10h6v11M7.500 9h3M7.500 13h3M7.500 17h3M3 21h18"/>',
  });
  const HRS = () => (S.vet.hrs ??= { a: '07:00', b: '20:00', s: 45 }),
    hm = (t) => {
      const [h, m] = t.split(':').map(Number);
      return h * 60 + m;
    },
    mh = (n) => String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');
  const t12 = (t) => {
      const n = hm(t),
        h = Math.floor(n / 60);
      return `${h % 12 || 12}:${String(n % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
    },
    tI = (t) => I(hm(t) < 720 ? G.sun : hm(t) < 1020 ? G.cloud : G.moon, 20);
  const today$ = () => iso(new Date()),
    nowM = () => {
      const d = new Date();
      return d.getHours() * 60 + d.getMinutes();
    },
    wkS = (d) => addT(d, -((dayN(d) + 3) % 7)),
    dw = (d) => {
      const [y, m, x] = d.split('-').map(Number);
      return new Date(y, m - 1, x);
    },
    GAP = 30;
  const apN = (a) => (a.farm && farm(a.farm) ? fsh(farm(a.farm)) : a.fn || 'No farm chosen'),
    apC = (a) => {
      const f = farm(a.farm);
      return f?.ct[0] ? { n: f.ct[0][1], id: f.ct[0][0] } : { n: a.ct || 'the farmer', id: '' };
    },
    mT = (m) => (m === 'video' ? 'Video visit' : 'Farm visit');
  const onDay = (d) => S.appts.filter((a) => a.d === d).sort((a, b) => hm(a.t) - hm(b.t)),
    live$ = (a) => a.st === 'booked';
  /* free times: inside working hours, not over another appointment, with 30 minutes to travel beside a farm visit */
  const slots = (d, m, dur, skip) => {
    const h = HRS(),
      o = [],
      bz = onDay(d).filter((a) => live$(a) && a.id !== skip);
    for (let t = hm(h.a); t + dur <= hm(h.b); t += Math.max(15, +h.s || 45)) {
      const past = d < today$() || (d === today$() && t <= nowM()),
        hit = bz.find((a) => {
          const g = a.m === 'visit' || m === 'visit' ? GAP : 0;
          return t < hm(a.t) + a.dur + g && hm(a.t) < t + dur + g;
        });
      o.push({ t: mh(t), no: past ? 'past' : hit ? 'taken' : '' });
    }
    return o;
  };
  const vdue = (d) => {
      const o = [],
        seen = new Set();
      for (const x of [...S.vx].sort((a, b) => b.at - a.at)) {
        if (!x.sign || seen.has(x.farm)) continue;
        seen.add(x.farm);
        for (const i of x.items) if (!i.done && vdate(x, i) === d) o.push({ x, i });
      }
      return o;
    },
    fups = (d) => S.cr.filter((c) => c.sign && c.fu === d && !S.appts.some((a) => a.farm === c.farm && a.d >= d)),
    areqs = () => S.areq.filter((q) => farm(q.farm) && !S.appts.some((a) => a.src === q.id)),
    isCo = () => S.vet.wt === 'company',
    crmO = () => (isCo() ? S.crm.filter((c) => c.st === 'open') : []);
  function seedAp() {
    S.apS = 1;
    if (!S.ex) return;
    const n = Date.now(),
      h = 36e5,
      has = (id) => farm(id);
    S.areq.push(
      ...[
        {
          id: 'AR1',
          farm: 'sl',
          m: 'visit',
          why: 'Droppings are better but birds are still dull. Please see them.',
          pref: 'Any morning',
          at: n - 2 * h,
        },
        {
          id: 'AR2',
          farm: 'gb',
          m: 'video',
          why: 'Want to talk about uneven body weight in the pullets.',
          pref: 'After 5 pm',
          at: n - 5 * h,
        },
        {
          id: 'AR3',
          farm: 'al',
          m: 'video',
          why: 'Questions on the vaccine chart before lay.',
          pref: 'Tomorrow',
          at: n - 20 * h,
        },
      ]
        .filter((q) => has(q.farm))
        .map((q) => ({ ...q, ex: 1 })),
    );
    S.appts.push(
      ...[
        { farm: 'gl', m: 'visit', d: addD(1), t: '09:15', dur: 60, why: 'Follow-up on suspected mycotoxicosis' },
        { farm: 'an', m: 'video', d: addD(1), t: '16:00', dur: 30, why: 'Lasota vaccination, check water plan' },
        { farm: 'sl', m: 'visit', d: addD(4), t: '08:30', dur: 60, why: 'Coccidiosis follow-up' },
      ]
        .filter((a) => has(a.farm))
        .map((a) => ({ id: code(), st: 'booked', ex: 1, ...a })),
    );
  }
  const apNorm = () => {
    for (const k of ['appts', 'areq', 'crm']) S[k] ??= [];
    if (!S.apS) seedAp();
  };

  /* ---------- the calendar ---------- */
  const pill = (d, sel, act) => {
    const n = onDay(d).filter(live$),
      x = dw(d);
    return `<button type="button" class="dp ${d === today$() ? 'td' : ''}" data-a="${act}:${d}" aria-pressed="${d === sel}" aria-label="${x.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}${n.length ? ', ' + n.length + ' booked' : ''}"><span>${x.toLocaleDateString('en-IN', { weekday: 'short' })}</span><b>${x.getDate()}</b><i>${n
      .slice(0, 3)
      .map((a) => `<u class="${a.m}"></u>`)
      .join('')}</i></button>`;
  };
  const apRow = (a, big) => {
    const late = live$(a) && (a.d < today$() || (a.d === today$() && hm(a.t) + a.dur < nowM())),
      wa = waNo(a.ph),
      txt = apTx(a);
    return `<article class="ap ${a.m} ${a.st}"><div class="at"><b>${t12(a.t)}</b><small>${a.dur} min</small></div><div class="ab"><div class="ah"><span class="ai">${I(a.m === 'video' ? G.vid : G.walk, 21)}</span><div><b>${esc(apN(a))}</b><small>${mT(a.m)}${a.crm ? ' · Company call' : ''}${a.first ? ' · First visit' : ''}${a.why ? ' · ' + esc(a.why) : ''}</small></div>${a.st === 'done' ? '<span class="tag ok">Done</span>' : a.st === 'missed' ? '<span class="tag lo">Missed</span>' : late ? '<span class="tag hi">Did it happen?</span>' : ''}</div>
 <div class="act">${live$(a) ? `${a.m === 'video' ? `<button class="b sm p" data-a="call:${a.id}">${late ? 'Open call' : 'Start video visit'}</button>` : `<button class="b sm p" data-a="apgo:${a.id}">Start visit</button>`}<button class="b sm" data-a="apdone:${a.id}">Mark done</button>${late ? `<button class="b sm" data-a="apmiss:${a.id}">Missed</button>` : ''}<button class="b sm" data-a="apmv:${a.id}">Move</button><a class="b sm" href="${esc(`https://wa.me/${wa}?text=${encodeURIComponent(txt)}`)}" target="_blank" rel="noopener noreferrer">WhatsApp</a><button class="b sm" data-a="apics:${a.id}">Add to phone calendar</button><button class="b sm" data-a="apx:${a.id}">Cancel</button>` : a.farm && farm(a.farm) ? `<button class="b sm" data-a="cnewFor:${a.farm}">Write case report</button><button class="b sm" data-a="bk:${a.farm}">Book again</button>` : ''}</div></div></article>`;
  };
  const apTx = (a) =>
    `Namaste ${apC(a).n}. ${S.vet.n} has booked a ${mT(a.m).toLowerCase()} for ${apN(a)}.\n\n${dw(a.d).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}, ${t12(a.t)}${a.why ? '\nFor: ' + a.why : ''}${a.m === 'video' && meetL(a) ? '\nJoin here: ' + meetL(a) : ''}${a.m === 'video' ? '\n\nPlease keep the sick birds, fresh droppings and the flock record ready.' : '\n\nPlease keep the flock record ready and a clean pair of boots at the gate.'}`;
  const meetL = (a) => {
    const u = (a.link || S.vet.meet || '').trim();
    return /^https:\/\/[^\s]+\.[^\s]+/i.test(u) ? u : '';
  };
  const dayX = (d) => {
    const v = vdue(d),
      f = fups(d);
    return v.length || f.length
      ? `<div class="also"><b>Also on this day</b>${f.map((c) => `<div><span class="ai">${I(G.case, 19)}</span><span>Follow-up for ${esc(fsh(farm(c.farm)))}<small>${esc(c.dx)}</small></span><button class="b sm" data-a="bkf:${c.id}">Book</button></div>`).join('')}${v.map(({ x, i }) => `<div><span class="ai">${I(G.vac, 19)}</span><span>${esc(vby(i.v).s)} due<small>${esc(fsh(farm(x.farm)))}</small></span><button class="b sm" data-a="open:${x.id}">Open</button></div>`).join('')}</div>`
      : '';
  };
  const reqCard = () => {
    const q = areqs();
    return `<div class="card"><div class="ch"><h2>Farmers asking for you</h2>${q.length ? `<span class="tag hi">${q.length} waiting</span>` : ''}</div>${
      q
        .map((x) => {
          const f = farm(x.farm);
          return `<div class="rq9"><div class="rh"><span class="av" aria-hidden="true">${esc((f.ct[0]?.[1] || f.n)[0])}</span><div><b>${esc(f.ct[0]?.[1] || f.n)}, ${esc(f.n)}</b><small>Wants a ${mT(x.m).toLowerCase()} · ${esc(x.pref)}</small></div></div><p>${esc(x.why)}</p><div class="act"><button class="b p sm" data-a="bkq:${x.id}:${x.m}">${I(G.cal, 17)}Schedule</button><button class="b sm" data-a="bkq:${x.id}:${x.m === 'video' ? 'visit' : 'video'}">${x.m === 'video' ? 'Visit instead' : 'Video instead'}</button><button class="b sm" data-a="callq:${x.id}">${I(G.vid, 17)}Video now</button></div></div>`;
        })
        .join('') || '<p class="m">No requests are waiting.</p>'
    }</div>`;
  };
  const WT = [
    ['free', 'On my own', 'Freelance vet'],
    ['company', 'A company', 'You attend its sales calls'],
    ['farmx', 'FarmX', 'FarmX vet'],
  ];
  const OUT = ['Interested', 'Order expected', 'Needs a follow-up', 'Not now', 'Could not meet'];
  const crmCard = () => {
    if (!S.vet.wt)
      return `<div class="card"><div class="ch"><h2>Who do you work for?</h2></div><p class="m">Company vets also get their company’s technical sales call list here.</p><div class="wt3">${WT.map((w) => `<button data-a="wt:${w[0]}"><b>${w[1]}</b><small>${w[2]}</small></button>`).join('')}</div></div>`;
    if (!isCo()) return '';
    const k = U.cf || 'open',
      l = S.crm
        .filter((c) => (k === 'open' ? c.st === 'open' : c.st === k))
        .sort((a, b) => ((a.due || '9') < (b.due || '9') ? -1 : 1)),
      t = today$(),
      n = (s) => S.crm.filter((c) => c.st === s).length;
    return `<div class="card"><div class="ch"><h2>Technical sales calls</h2><button class="b sm" data-a="crmin">Load company list</button></div><label class="l">Company<input class="f" id="ap-co" data-vet="co" value="${esc(S.vet.co || '')}" placeholder="Your company’s name" autocomplete="off"></label>${
      S.crm.length
        ? `<div class="seg" role="group" aria-label="Calls to show" style="margin:12px 0 4px">${[
            ['open', 'To attend'],
            ['booked', 'Booked'],
            ['done', 'Attended'],
          ]
            .map(([x, y]) => `<button data-a="cfl:${x}" aria-pressed="${k === x}">${y} ${n(x)}</button>`)
            .join(
              '',
            )}</div>${l.map((c) => `<div class="rq9"><div class="rh"><span class="ai co">${I(G.build, 20)}</span><div><b>${esc(c.fn)}</b><small>${[c.ct, c.pl, c.ph].filter(Boolean).map(esc).join(' · ')}</small></div>${c.st === 'done' ? `<span class="tag ok">${esc(c.out || 'Attended')}</span>` : c.due ? `<span class="tag ${c.due < t ? 'lo' : c.due === t ? 'hi' : 'na'}">${c.due < t ? 'Late, ' + fd1(c.due) : c.due === t ? 'Due today' : 'By ' + fd1(c.due)}</span>` : ''}</div><p>${[c.pr && `<b>${esc(c.pr)}</b>`, esc(c.why), c.pri === 'High' ? 'High priority' : ''].filter(Boolean).join('. ')}</p>${c.note ? `<p class="m">${esc(c.note)}</p>` : ''}<div class="act">${c.st === 'open' ? `<button class="b p sm" data-a="bkc:${c.id}:visit">${I(G.walk, 17)}Schedule visit</button><button class="b sm" data-a="bkc:${c.id}:video">${I(G.vid, 17)}Video visit</button><button class="b sm" data-a="crmok:${c.id}">Mark attended</button>` : c.st === 'booked' ? `<button class="b sm" data-a="crmday:${c.id}">See in calendar</button><button class="b sm p" data-a="crmok:${c.id}">Mark attended</button>` : `<button class="b sm" data-a="crmok:${c.id}">Change result</button>`}</div></div>`).join('') || '<p class="m" style="margin-top:10px">Nothing here.</p>'}<div class="act">${n('done') ? '<button class="b sm" data-a="crmout">Send results as a file</button>' : ''}${S.crm.some((c) => c.ex) ? '<button class="b sm" data-a="crmexx">Remove example calls</button>' : ''}</div>`
        : `<p class="m" style="margin-top:12px">Load the list your company sends from its CRM as a CSV file, or look at an example first.</p><div class="act"><button class="b sm p" data-a="crmin">Load company list</button><button class="b sm" data-a="crmex">Show an example</button><button class="b sm" data-a="crmlay">Save an empty list</button></div>`
    }<input type="file" id="crmf" accept=".csv,.txt" hidden></div>`;
  };
  V.cal = () => {
    const t = today$(),
      s = (U.cd ||= t),
      vw = U.cvw || 'day',
      ws = wkS(s),
      x = dw(s),
      up = S.appts.filter((a) => live$(a) && a.d === t),
      l = onDay(s);
    const nav = (n) =>
      `<div class="cnv"><button class="b sm" data-a="cmove:-${n}" aria-label="Earlier">${I(G.back, 18)}</button><button class="b sm" data-a="cday:${t}">Today</button><button class="b sm" data-a="cmove:${n}" aria-label="Later"><span style="transform:scaleX(-1);display:grid">${I(G.back, 18)}</span></button></div>`;
    const m0 = s.slice(0, 8) + '01',
      ms = wkS(m0),
      nd = new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate(),
      rows = Math.ceil((dayN(m0) - dayN(ms) + nd) / 7);
    const body =
      vw === 'month'
        ? `<div class="mo">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => `<small>${d}</small>`).join('')}${[
            ...Array(rows * 7).keys(),
          ]
            .map((i) => {
              const d = addT(ms, i),
                a = onDay(d).filter((q) => q.st !== 'missed'),
                ot = d.slice(0, 7) !== s.slice(0, 7);
              return `<button data-a="cday:${d}" class="${ot ? 'ot' : ''} ${d === t ? 'td' : ''}" aria-pressed="${d === s}" aria-label="${dw(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })}, ${a.length} booked"><b>${dw(d).getDate()}</b>${a
                .slice(0, 2)
                .map((q) => `<span class="${q.m}">${t12(q.t)}</span>`)
                .join('')}${a.length > 2 ? `<em>+${a.length - 2}</em>` : ''}</button>`;
            })
            .join('')}</div>`
        : vw === 'week'
          ? [...Array(7).keys()]
              .map((i) => {
                const d = addT(ws, i),
                  a = onDay(d);
                return `<section class="wkd"><h3>${dw(d).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}${d === t ? ' <span class="tag ok">Today</span>' : ''}</h3>${a.map((q) => apRow(q)).join('') || `<p class="m">Free <button class="rs" data-a="bkd:${d}">Book</button></p>`}</section>`;
              })
              .join('')
          : (l.length
              ? l.map((a) => apRow(a)).join('')
              : `<div class="emp">${I(G.cal, 34)}<b>Nothing booked</b><button class="b p" data-a="bkd:${s < t ? t : s}">Book an appointment</button></div>`) +
            dayX(s);
    return `<section class="mesh hd2"><div><h1>Appointments</h1><button class="b" data-a="bkd:${s < t ? t : s}">New appointment</button></div><div class="nums"><div><b>${up.filter((a) => a.m === 'visit').length}</b>visits today</div><div><b>${up.filter((a) => a.m === 'video').length}</b>video today</div><div><b>${areqs().length}</b>requests</div>${isCo() ? `<div><b>${crmO().length}</b>company calls</div>` : ''}</div></section>
 <div class="two w"><div><div class="card calc"><div class="ch"><h2>${x.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</h2><div class="seg" role="group" aria-label="Calendar view">${[
   ['day', 'Day'],
   ['week', 'Week'],
   ['month', 'Month'],
 ]
   .map(([k, y]) => `<button data-a="cvw:${k}" aria-pressed="${vw === k}">${y}</button>`)
   .join(
     '',
   )}</div>${nav(vw === 'month' ? 'm' : 7)}</div>${vw === 'month' ? '' : `<div class="dps">${[...Array(7).keys()].map((i) => pill(addT(ws, i), s, 'cday')).join('')}</div>`}${vw === 'day' ? `<h3 class="dh9">${x.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</h3>` : ''}${body}</div>${crmCard()}</div><div>${reqCard()}
 <div class="card"><div class="ch"><h2>Working hours</h2></div><div class="fr"><label class="l">Start<input class="f" type="time" id="h-a" data-ap="h.a" value="${HRS().a}"></label><label class="l">End<input class="f" type="time" id="h-b" data-ap="h.b" value="${HRS().b}"></label><label class="l">Time between slots<select class="f" id="h-s" data-ap="h.s">${[15, 30, 45, 60].map((n) => `<option value="${n}" ${+HRS().s === n ? 'selected' : ''}>${n} minutes</option>`).join('')}</select></label></div><label class="l">Your video meeting link<input class="f" id="v-meet" data-vet="meet" type="url" value="${esc(S.vet.meet || '')}" placeholder="https://meet.google.com/…" autocomplete="off"></label><p class="hint">Farmers get this link with each video visit. Visits keep 30 minutes free for travel.</p>${S.vet.wt ? `<label class="l">You work for<select class="f" id="v-wt" data-ap="wt">${WT.map((w) => `<option value="${w[0]}" ${S.vet.wt === w[0] ? 'selected' : ''}>${w[1]}</option>`).join('')}</select></label>` : ''}</div></div></div>`;
  };
  A.cday = (d) => {
    U.cd = d;
    if (U.cvw === 'month') U.cvw = 'day';
    render();
  };
  A.cvw = (k) => {
    U.cvw = k;
    render();
  };
  A.cmove = (n) => {
    if (/m/.test(n)) {
      const x = dw(U.cd),
        k = n[0] === '-' ? -1 : 1;
      U.cd = iso(new Date(x.getFullYear(), x.getMonth() + k, 1));
    } else U.cd = addT(U.cd, +n);
    render();
  };
  A.wt = (k) => {
    S.vet.wt = k;
    render();
    if (k === 'company') $('ap-co')?.focus();
  };
  A.cfl = (k) => {
    U.cf = k;
    render();
  };

  /* ---------- booking ---------- */
  const bkGo = (o) => {
    U.bk = {
      id: '',
      farm: '',
      m: 'visit',
      d: U.cd && U.cd >= today$() ? U.cd : today$(),
      t: '',
      dur: o.m === 'video' ? 30 : 60,
      why: '',
      first: false,
      src: '',
      fn: '',
      ct: '',
      ph: '',
      link: '',
      ...o,
    };
    const f = farm(U.bk.farm);
    if (f && !U.bk.ph) U.bk.ph = S.appts.find((a) => a.farm === f.id && a.ph)?.ph || '';
    if (!U.bk.t && !slots(U.bk.d, U.bk.m, U.bk.dur, U.bk.id).some((s) => !s.no))
      for (let i = 1; i < 30; i++) {
        const d = addT(U.bk.d, i);
        if (slots(d, U.bk.m, U.bk.dur).some((s) => !s.no)) {
          U.bk.d = d;
          break;
        }
      }
    go('book');
  };
  A.bk = (f) => bkGo({ farm: f, first: !DOCS().some((d) => d.farm === f && d.k === 'cr') });
  A.bkd = (d) => bkGo({ d });
  A.bkf = (id) => {
    const c = S.cr.find((c) => c.id === id);
    bkGo({ farm: c.farm, d: c.fu > today$() ? c.fu : today$(), why: 'Follow-up: ' + c.dx });
  };
  A.bkq = (x) => {
    const [i, m] = x.split(':'),
      q = S.areq.find((q) => q.id === i);
    bkGo({ farm: q.farm, m, why: q.why, src: q.id });
  };
  A.bkc = (x) => {
    const [i, m] = x.split(':'),
      c = S.crm.find((c) => c.id === i);
    bkGo({
      farm: c.farm || '',
      fn: c.fn,
      ct: c.ct,
      ph: c.ph,
      m,
      why: [c.pr, c.why].filter(Boolean).join(': '),
      src: c.id,
      crm: 1,
      d: c.due && c.due > today$() ? c.due : today$(),
    });
  };
  A.apmv = (id) => {
    const a = S.appts.find((a) => a.id === id);
    bkGo({ ...a, d: a.d < today$() ? today$() : a.d, t: a.d < today$() ? '' : a.t });
  };
  V.book = () => {
    const b = U.bk;
    if (!b) {
      U.v = 'cal';
      return V.cal();
    }
    const f = farm(b.farm),
      sl = slots(b.d, b.m, b.dur, b.id),
      st = today$(),
      free = sl.filter((s) => !s.no || s.t === b.t);
    if (b.t && sl.find((s) => s.t === b.t)?.no) b.t = '';
    const lc = f && S.cr.filter((c) => c.farm === f.id && c.sign).sort((x, y) => y.at - x.at)[0],
      ok = (f || b.fn.trim()) && b.t;
    return `<div class="bk9"><section class="bph"><div class="bpt"><button class="gl9" data-a="go:cal" aria-label="Back to the calendar">${I(G.back, 22)}</button>${f ? `<button class="gl9 w" data-a="chatTo:${f.ct[0]?.[0]}">${I(G.chat, 20)}Chat</button>` : ''}</div><div class="bpn"><h1>${esc(f ? f.n : b.fn || 'New appointment')}</h1><p>${f ? [f.sh, FT[f.type], f.br].map(esc).join(' · ') : esc([b.ct, b.ph].filter(Boolean).join(' · ') || 'Choose a farm to begin')}</p>${f ? `<div class="bpf"><span><small>Flock</small><b>${nf(f.birds)} birds, ${f.nop ? 'age not known' : ageT(f)}</b></span><span><small>Last case</small><b>${lc ? esc(lc.dx) : 'None yet'}</b></span></div>` : ''}</div></section>
 <section class="bsh"><h2>${b.id ? 'Move the appointment' : 'Book an appointment'}</h2>
 ${b.crm && !f ? `<p class="m">From ${esc(S.vet.co || 'your company')}’s call list</p>` : `<label class="l">Farm<select class="f" id="b-farm" data-ap="b.farm"><option value="">Choose a farm</option>${S.farms.map((x) => `<option value="${x.id}" ${x.id === b.farm ? 'selected' : ''}>${esc(fsh(x))}</option>`).join('')}</select></label>`}
 <label class="ck"><input type="checkbox" id="b-first" data-ap="b.first" ${b.first ? 'checked' : ''}><span>First visit to this farm</span></label>
 <div class="big2" role="group" aria-label="Kind of appointment">${[
   ['visit', 'In person', G.walk],
   ['video', 'Video visit', G.vid],
 ]
   .map(([k, t, i]) => `<button data-a="bm:${k}" aria-pressed="${b.m === k}">${I(i, 23)}${t}</button>`)
   .join('')}</div>
 <h3>${I(G.cal, 22)}Appointment date</h3><div class="dps sc" id="b-days">${[...Array(21).keys()].map((i) => pill(addT(st, i), b.d, 'bd')).join('')}</div>
 <h3>${I(G.clock, 22)}Time</h3>${free.length ? `<div class="tps">${free.map((s) => `<button data-a="bt:${s.t}" aria-pressed="${s.t === b.t}">${tI(s.t)}${t12(s.t)}</button>`).join('')}</div>` : '<p class="m">No free time on this day. Choose another date.</p>'}
 <div class="fr" style="margin-top:18px"><label class="l">Length<select class="f" id="b-dur" data-ap="b.dur">${[15, 30, 45, 60, 90, 120].map((n) => `<option value="${n}" ${b.dur === n ? 'selected' : ''}>${n} minutes</option>`).join('')}</select></label><label class="l">Farmer’s phone<input class="f" type="tel" id="b-ph" data-ap="b.ph" value="${esc(b.ph)}" autocomplete="off" placeholder="10 digits"></label></div>
 <label class="l">Reason<input class="f" id="b-why" data-ap="b.why" value="${esc(b.why)}" autocomplete="off" placeholder="For example, drop in egg production"></label>
 ${b.m === 'video' ? `<label class="l">Meeting link<input class="f" type="url" id="b-link" data-ap="b.link" value="${esc(b.link || S.vet.meet || '')}" autocomplete="off" placeholder="https://"></label><p class="hint">No link yet? <a href="https://meet.google.com/new" target="_blank" rel="noopener noreferrer">Start a Google Meet</a> and paste its address. You can also use a WhatsApp video call.</p>` : ''}
 <button class="b p big" data-a="bok" ${ok ? '' : 'disabled'}>${ok ? `${b.id ? 'Move to' : 'Book for'} ${dw(b.d).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}, ${t12(b.t)}` : f || b.fn ? 'Choose a time' : 'Choose a farm and time'}</button></section></div>`;
  };
  A.bm = (m) => {
    const b = U.bk;
    if (b.m !== m) {
      b.m = m;
      b.dur = m === 'video' ? 30 : 60;
    }
    render();
  };
  A.bd = (d) => {
    const x = $('b-days').scrollLeft;
    U.bk.d = d;
    render();
    $('b-days').scrollLeft = x;
  };
  A.bt = (t) => {
    const e = document.querySelector('.tps').scrollLeft,
      x = $('b-days').scrollLeft;
    U.bk.t = t;
    render();
    const p = document.querySelector('.tps'),
      q = p.querySelector('[aria-pressed=true]');
    p.scrollLeft = e;
    const l = q.offsetLeft - p.offsetLeft;
    if (l + q.offsetWidth > p.scrollLeft + p.clientWidth || l < p.scrollLeft)
      p.scrollLeft = l - (p.clientWidth - q.offsetWidth) / 2;
    $('b-days').scrollLeft = x;
  };
  A.bok = () => {
    const b = U.bk;
    if (slots(b.d, b.m, b.dur, b.id).find((s) => s.t === b.t)?.no) {
      render();
      return toast('That time was just taken. Choose another');
    }
    const nw = !b.id,
      a = { ...b, id: b.id || code(), st: 'booked' },
      i = S.appts.findIndex((x) => x.id === a.id);
    i < 0 ? S.appts.push(a) : (S.appts[i] = a);
    const c = S.crm.find((c) => c.id === a.src);
    if (c && c.st === 'open') c.st = 'booked';
    const k = farm(a.farm)?.ct[0];
    if (k) (S.chats[k[0]] ??= []).push({ me: 1, t: (nw ? '' : 'Changed: ') + apTx(a), at: Date.now() });
    U.bk = null;
    U.cd = a.d;
    U.cvw = 'day';
    go('cal');
    toast(
      `${nw ? 'Booked for' : 'Moved to'} ${fd1(a.d)}, ${t12(a.t)}${k ? '. Message added to FarmX chat (preview)' : ''}`,
    );
  };
  const ap = (id) => S.appts.find((a) => a.id === id);
  A.apdone = (id) => {
    const a = ap(id);
    a.st = 'done';
    render();
    const c = S.crm.find((c) => c.id === a.src && c.st !== 'done');
    if (c) return A.crmok(c.id);
    undoT('Marked done.', () => {
      a.st = 'booked';
      render();
    });
  };
  A.apmiss = (id) => {
    const a = ap(id);
    a.st = 'missed';
    render();
    undoT('Marked as missed.', () => {
      a.st = 'booked';
      render();
    });
  };
  A.apx = (id) => {
    const i = S.appts.findIndex((a) => a.id === id),
      [a] = S.appts.splice(i, 1),
      c = S.crm.find((c) => c.id === a.src);
    if (c && c.st === 'booked') c.st = 'open';
    render();
    undoT('Appointment cancelled. Tell the farmer.', () => {
      S.appts.push(a);
      if (c && c.st === 'open') c.st = 'booked';
      render();
    });
  };
  A.apgo = (id) => {
    const a = ap(id);
    if (!farm(a.farm)) {
      a.st = 'done';
      const c = S.crm.find((c) => c.id === a.src);
      render();
      return c ? A.crmok(c.id) : toast('Marked done');
    }
    a.st = 'done';
    newC({ farm: a.farm, cp: a.why, type: /follow/i.test(a.why) ? 'followup' : 'onfarm' });
  };
  const saveT = async (n, t, ty) => {
    const dl = await cap('downloads');
    try {
      if (dl) await dl.save({ filename: n, data: new Blob([t], { type: ty }) });
      else {
        const l = document.createElement('a');
        l.href = URL.createObjectURL(new Blob([t], { type: ty }));
        l.download = n;
        l.click();
      }
      toast('File saved');
    } catch (e) {
      toast(e?.code === 'declined' ? 'Download cancelled' : 'The file could not be saved here');
    }
  };
  A.apics = (id) => {
    const a = ap(id),
      s = dw(a.d);
    s.setMinutes(hm(a.t));
    const e = new Date(+s + a.dur * 6e4),
      z = (d) => d.toISOString().replace(/[-:]|\.\d+/g, ''),
      q = (t) =>
        String(t || '')
          .replace(/([\\;,])/g, '\\$1')
          .replace(/\n/g, '\\n');
    saveT(
      `FarmX appointment ${a.d}.ics`,
      [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//FarmX Labs//Vet//EN',
        'BEGIN:VEVENT',
        'UID:' + a.id + '@farmxlabs.com',
        'DTSTAMP:' + z(new Date()),
        'DTSTART:' + z(s),
        'DTEND:' + z(e),
        'SUMMARY:' + q(mT(a.m) + ': ' + apN(a)),
        'DESCRIPTION:' + q([a.why, a.ph, a.m === 'video' && meetL(a)].filter(Boolean).join('\n')),
        'LOCATION:' + q(a.m === 'video' ? meetL(a) : farm(a.farm)?.loc || ''),
        'BEGIN:VALARM',
        'TRIGGER:-PT30M',
        'ACTION:DISPLAY',
        'DESCRIPTION:FarmX appointment',
        'END:VALARM',
        'END:VEVENT',
        'END:VCALENDAR',
      ].join('\r\n'),
      'text/calendar',
    );
  };

  /* ---------- company call list ---------- */
  const CH = ['farm', 'contact', 'phone', 'place', 'product', 'purpose', 'priority', 'due'],
    cs = (v) =>
      /[",\n]/.test((v = String(v ?? '')))
        ? '"' + v.replace(/"/g, '""') + '"'
        : /^[=+\-@]/.test(v) && !/^\+?[\d ]+$/.test(v)
          ? "'" + v
          : v;
  A.crmin = () => $('crmf')?.click();
  A.crmlay = () => saveT('Company call list.csv', CH.join(',') + '\n', 'text/csv');
  A.crmex = () => {
    const d = addD;
    S.crm.push(
      ...[
        ['Vasavi Layers', 'Mohan', '', 'Tanuku', 'Phytase trial', 'Show the 21-day trial result', 'High', d(0)],
        [
          'Kalyani Broiler Farm',
          'Rambabu',
          '',
          'Eluru',
          'Toxin binder',
          'Wet litter complaint, explain dosing',
          'High',
          d(1),
        ],
        [
          'Siri Hatcheries',
          'Dr. Anitha',
          '',
          'Nuzvid',
          'Vaccine programme',
          'Review titres with the breeder team',
          'Normal',
          d(3),
        ],
        [
          'Surya Feeds',
          'Kishore',
          '',
          'Anaparthy',
          'Layer 5% premix',
          'First meeting with the mill manager',
          'Normal',
          d(5),
        ],
      ].map((r) => ({
        id: code(),
        fn: r[0],
        ct: r[1],
        ph: r[2],
        pl: r[3],
        pr: r[4],
        why: r[5],
        pri: r[6],
        due: r[7],
        st: 'open',
        ex: 1,
      })),
    );
    U.cf = 'open';
    render();
  };
  A.crmexx = () => {
    const g = new Set(S.crm.filter((c) => c.ex).map((c) => c.id));
    S.crm = S.crm.filter((c) => !c.ex);
    S.appts = S.appts.filter((a) => !g.has(a.src));
    render();
  };
  const dGuess = (v) => {
    v = String(v || '').trim();
    let m = v.match(/^(\d{4})-(\d\d?)-(\d\d?)/);
    if (m) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
    m = v.match(/^(\d\d?)[\/.-](\d\d?)[\/.-](\d{2,4})$/);
    return m && +m[2] < 13
      ? `${m[3].length === 2 ? '20' + m[3] : m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`
      : '';
  };
  async function crmRead(f) {
    const R = FX.tools.feed.rcsv(await f.text()),
      h = (R[0] || []).map((x) => x.toLowerCase().trim()),
      at = (...n) => h.findIndex((x) => n.some((k) => x.includes(k))),
      ix = {
        fn: at('farm', 'customer', 'account', 'name'),
        ct: at('contact', 'person', 'owner'),
        ph: at('phone', 'mobile'),
        pl: at('place', 'village', 'city', 'location', 'district'),
        pr: at('product'),
        why: at('purpose', 'reason', 'remark', 'note', 'subject'),
        pri: at('priority'),
        due: at('due', 'date', 'by'),
      };
    if (ix.fn < 0) return toast('The first row needs column names, with one for the farm or customer');
    let n = 0,
      s = 0;
    for (const r of R.slice(1)) {
      const g = (k) => (ix[k] < 0 ? '' : String(r[ix[k]] || '').trim()),
        fn = g('fn');
      if (!fn) continue;
      const o = {
        fn,
        ct: g('ct'),
        ph: g('ph'),
        pl: g('pl'),
        pr: g('pr'),
        why: g('why'),
        pri: /high|urgent|hot|^a$/i.test(g('pri')) ? 'High' : 'Normal',
        due: dGuess(g('due')),
      };
      if (S.crm.some((c) => c.fn === fn && c.pr === o.pr && c.due === o.due)) {
        s++;
        continue;
      }
      const m = S.farms.find((x) => x.n.toLowerCase() === fn.toLowerCase());
      S.crm.push({ id: code(), st: 'open', farm: m?.id || '', ...o });
      n++;
    }
    U.cf = 'open';
    render();
    toast(
      n
        ? `${n} calls loaded${s ? `, ${s} were already here` : ''}`
        : s
          ? 'These calls are already in your list'
          : 'No calls found in that file',
    );
  }
  A.crmok = (id) => {
    const c = S.crm.find((c) => c.id === id);
    U.co = id;
    $('dT').textContent = c.fn;
    $('dX').textContent = 'Cancel';
    $('dB').innerHTML =
      `<form id="cof"><label class="l">How did it go?<select class="f" name="out">${OUT.map((o) => `<option ${o === c.out ? 'selected' : ''}>${o}</option>`).join('')}</select></label><label class="l" style="margin-top:10px">Note for the company<textarea class="f" name="note" rows="3">${esc(c.note || '')}</textarea></label><button class="b p big" style="margin-top:14px">Save result</button></form>`;
    if (!dlg.open) dlg.showModal();
  };
  A.crmday = (id) => {
    const a = S.appts.find((a) => a.src === id);
    if (a) {
      U.cd = a.d;
      U.cvw = 'day';
    }
    render();
  };
  A.crmout = () =>
    saveT(
      `Call results ${today$()}.csv`,
      '\ufeff' +
        [
          [...CH, 'result', 'note', 'attended on'],
          ...S.crm
            .filter((c) => c.st === 'done')
            .map((c) => [c.fn, c.ct, c.ph, c.pl, c.pr, c.why, c.pri, c.due, c.out, c.note, c.on]),
        ]
          .map((r) => r.map(cs).join(','))
          .join('\n'),
      'text/csv',
    );

  /* ---------- video consultation ---------- */
  let camS = null;
  const camOff = () => {
    camS?.getTracks().forEach((t) => t.stop());
    camS = null;
  };
  const ASK = [
    'Deaths today',
    'Feed intake',
    'Water intake',
    'Droppings',
    'Breathing sounds',
    'Egg drop',
    'Recent vaccine',
    'Medicines in use',
  ];
  A.call = (id) => {
    const a = ap(id);
    U.call = {
      ap: id,
      farm: a.farm,
      fn: a.fn,
      ct: a.ct,
      ph: a.ph,
      why: a.why,
      link: a.link,
      t0: Date.now(),
      ask: [],
      note: '',
      ph9: [],
      pts: [],
      img: '',
    };
    go('call');
  };
  A.callq = (id) => {
    const q = S.areq.find((q) => q.id === id),
      a = {
        id: code(),
        farm: q.farm,
        m: 'video',
        d: today$(),
        t: mh(nowM()),
        dur: 30,
        why: q.why,
        st: 'booked',
        src: q.id,
        fn: '',
        ct: '',
        ph: '',
        link: '',
      };
    S.appts.push(a);
    A.call(a.id);
  };
  const mks = (p, s = 1) =>
    p.length
      ? `${p.length > 1 ? `<polyline points="${p.map((q) => q.join(',')).join(' ')}"/>` : ''}${p.map((q, i) => `<circle cx="${q[0]}" cy="${q[1]}" r="2.300"/><text x="${q[0]}" y="${q[1] + 0.9}">${i + 1}</text>`).join('')}`
      : '';
  V.call = () => {
    const c = U.call;
    if (!c) {
      U.v = 'cal';
      return V.cal();
    }
    const a = { ...c, m: 'video' },
      l = meetL(a),
      k = apC(a);
    setTimeout(() => {
      const v = $('pipv');
      if (v && camS) v.srcObject = camS;
      tick();
    }, 0);
    return `<div class="cl9"><section class="room"><header><span><b>${esc(k.n)}</b><small>${esc(apN(a))}</small></span><span class="tm9" id="ctm">0:00</span></header>
 <div class="stg">${c.img ? `<div class="mk9" data-a="mkpt"><img src="${esc(c.img)}" alt="Farmer’s picture"><svg viewBox="0 0 100 ${c.rat || 75}" aria-hidden="true">${mks(c.pts)}</svg></div>` : `<div class="who"><span>${esc(k.n[0])}</span><p>The call opens in your meeting app or WhatsApp.<br>Keep this screen for notes and pictures.</p><div class="act">${l ? `<a class="b" href="${esc(l)}" target="_blank" rel="noopener noreferrer">${I(G.vid, 19)}Join video call</a>` : `<a class="b" href="https://meet.google.com/new" target="_blank" rel="noopener noreferrer">${I(G.vid, 19)}Start a Google Meet</a>`}<a class="b wa" href="https://wa.me/${waNo(c.ph)}" target="_blank" rel="noopener noreferrer">${I(G.wa, 19)}Call on WhatsApp</a></div></div>`}
 <div class="pip ${camS ? 'on' : ''}">${camS ? '<video id="pipv" autoplay playsinline muted></video>' : `<span ${meBg()}>${S.vet.ph ? '' : I(G.set, 30)}</span>`}<small>You</small></div></div>
 <footer>${camS ? `<button data-a="cflip" aria-label="Switch camera">${I(G.flip, 25)}</button>` : ''}<button data-a="ccam" aria-label="${camS ? 'Turn off' : 'Check'} my camera" aria-pressed="${!!camS}">${I(G.vid, 25)}</button><label aria-label="Open a picture to mark">${I(G.mark, 25)}<input type="file" accept="image/*" id="mkf" class="sr9"></label><button class="end" data-a="cend" aria-label="End the consultation">${I(G.end, 27)}</button></footer></section>
 <section><div class="card"><div class="ch"><h2>Consultation notes</h2></div>${c.why ? `<p style="margin-bottom:10px">${esc(c.why)}</p>` : ''}<h3>Asked about</h3><div class="chs">${ASK.map((x) => `<button data-a="cask:${x}" aria-pressed="${c.ask.includes(x)}">${x}</button>`).join('')}</div><label class="l" style="margin-top:14px">Notes<textarea class="f" id="c-note" data-ap="c.note" rows="6" placeholder="What you saw and what the farmer said">${esc(c.note)}</textarea></label></div>
 <div class="card"><div class="ch"><h2>Pictures</h2></div>${c.img ? `<p class="m">Tap the picture to mark what you see. Marks are numbered and joined.</p><div class="act"><button class="b sm p" data-a="mksv">Keep this picture</button><button class="b sm" data-a="mkun">Undo mark</button><button class="b sm" data-a="mkx">Close picture</button></div>` : `<div class="act"><button class="b sm" data-a="mkup">Open a picture</button>${S.files.some((f) => f.farm === c.farm && /^image\//.test(f.t)) ? '<button class="b sm" data-a="mklast">Farmer’s last picture</button>' : ''}</div>`}${c.ph9.length ? `<div class="phs" style="margin-top:12px">${c.ph9.map((p, i) => `<span><img src="${esc(p)}" alt="Kept picture ${i + 1}"></span>`).join('')}</div>` : ''}</div>
 <div class="card"><div class="act" style="margin:0"><button class="b p" data-a="cend:cr">End and write case report</button><button class="b" data-a="cend">End call</button></div></div></section></div>`;
  };
  let tkT;
  function tick() {
    clearTimeout(tkT);
    const e = $('ctm');
    if (!e || !U.call) return;
    const s = Math.floor((Date.now() - U.call.t0) / 1e3);
    e.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    tkT = setTimeout(tick, 1e3);
  }
  const camGo = async (fm) => {
    camOff();
    try {
      camS = await navigator.mediaDevices.getUserMedia({ video: { facingMode: fm } });
      if (U.v !== 'call') camOff();
      U.fm = fm;
      render();
    } catch (e) {
      render();
      toast(
        e?.name === 'NotFoundError'
          ? 'No camera was found'
          : 'The camera is not available here. Your meeting app can still use it',
      );
    }
  };
  A.ccam = () => {
    if (camS) {
      camOff();
      render();
    } else camGo(U.fm || 'user');
  };
  A.cflip = () => camGo(U.fm === 'environment' ? 'user' : 'environment');
  A.cask = (x) => {
    const l = U.call.ask,
      i = l.indexOf(x);
    i < 0 ? l.push(x) : l.splice(i, 1);
    render();
  };
  const mkImg = async (f) => {
    try {
      const u = await shrink(f, 1000, 0.8, 1),
        i = await toI(u);
      Object.assign(U.call, { img: u, pts: [], rat: +((100 * i.naturalHeight) / i.naturalWidth).toFixed(1) });
      render();
    } catch (e) {
      toast('That picture could not be opened');
    }
  };
  A.mkup = () => $('mkf').click();
  A.mklast = async () => {
    const x = S.files.filter((f) => f.farm === U.call.farm && /^image\//.test(f.t)).sort((a, b) => b.at - a.at)[0],
      b = await getF(x.id);
    b ? mkImg(b) : toast('That picture is not stored in this browser');
  };
  A.mkun = () => {
    U.call.pts.pop();
    render();
  };
  A.mkx = () => {
    Object.assign(U.call, { img: '', pts: [] });
    render();
  };
  A.mkpt = () => {};
  on$(document, 'pointerup', (e) => {
    const m = e.target.closest?.('.mk9');
    if (!m || !U.call) return;
    const r = m.querySelector('img').getBoundingClientRect(),
      x = (e.clientX - r.left) / r.width,
      y = (e.clientY - r.top) / r.height;
    if (x < 0 || y < 0 || x > 1 || y > 1) return;
    U.call.pts.push([+(x * 100).toFixed(1), +(y * U.call.rat).toFixed(1)]);
    render();
  });
  A.mksv = async () => {
    const c = U.call;
    if (c.ph9.length >= 6) return toast('You can keep 6 pictures');
    const i = await toI(c.img),
      v = document.createElement('canvas'),
      w = (v.width = Math.min(800, i.naturalWidth)),
      h = (v.height = Math.round((w * c.rat) / 100)),
      g = v.getContext('2d'),
      k = w / 100;
    g.drawImage(i, 0, 0, w, h);
    g.lineWidth = k * 0.55;
    g.strokeStyle = '#fff';
    g.shadowColor = LOOK.css('g1');
    g.shadowBlur = k * 2.4;
    g.beginPath();
    c.pts.forEach(([x, y], n) => (n ? g.lineTo(x * k, y * k) : g.moveTo(x * k, y * k)));
    g.stroke();
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = `700 ${k * 2.6}px Inter,Arial`;
    c.pts.forEach(([x, y], n) => {
      g.beginPath();
      g.arc(x * k, y * k, k * 2.3, 0, 7);
      g.fillStyle = LOOK.css('q40');
      g.fill();
      g.stroke();
      g.shadowBlur = 0;
      g.fillStyle = '#fff';
      g.fillText(n + 1, x * k, y * k);
      g.shadowBlur = k * 2.4;
    });
    c.ph9.push(v.toDataURL('image/jpeg', 0.78));
    Object.assign(c, { img: '', pts: [] });
    render();
    toast('Picture kept');
  };
  A.cend = (k) => {
    const c = U.call,
      a = ap(c.ap);
    camOff();
    if (a) {
      a.st = 'done';
      a.note = c.note;
    }
    U.call = null;
    const nt = [c.ask.length ? 'Asked about: ' + c.ask.join(', ') + '.' : '', c.note].filter(Boolean).join('\n');
    if (k === 'cr') {
      const n = newC({ farm: farm(c.farm) ? c.farm : '', type: 'remote', cp: c.why || '', ph: c.ph9, rt: nt });
      render();
      return toast(
        farm(c.farm) ? 'Case report started with your notes and pictures' : 'Choose the farm for this case report',
      );
    }
    const m = S.crm.find((x) => x.id === a?.src);
    U.cd = a?.d || today$();
    go('cal');
    if (m) return A.crmok(m.id);
    toast('Consultation ended and marked done');
  };

  on$(document, 'input', (e) => {
    const k = e.target.dataset?.ap;
    if (k && /^(b\.(ph|why|link)|c\.note)$/.test(k)) {
      (k[0] === 'b' ? U.bk : U.call)[k.slice(2)] = e.target.value;
      save();
    }
  });
  on$(document, 'change', (e) => {
    const t = e.target,
      k = t.dataset?.ap;
    if (t.id === 'crmf' && t.files[0]) {
      crmRead(t.files[0]);
      t.value = '';
      return;
    }
    if (t.id === 'mkf' && t.files[0]) {
      mkImg(t.files[0]);
      return;
    }
    if (!k) return;
    if (k === 'wt') {
      S.vet.wt = t.value;
      return render();
    }
    if (k[0] === 'h') {
      const h = HRS(),
        o = { ...h };
      h[k.slice(2)] = k === 'h.s' ? +t.value : t.value || h[k.slice(2)];
      if (hm(h.b) - hm(h.a) < 60) {
        Object.assign(h, o);
        toast('The day needs to end at least an hour after it starts');
      }
      return render();
    }
    if (k === 'b.farm') {
      Object.assign(U.bk, {
        farm: t.value,
        first: !!t.value && !DOCS().some((d) => d.farm === t.value && d.k === 'cr'),
      });
      render();
    }
    if (k === 'b.first') U.bk.first = t.checked;
    if (k === 'b.dur') {
      U.bk.dur = +t.value;
      render();
    }
  });
  on$(document, 'submit', (e) => {
    if (e.target.id !== 'cof') return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const x = Object.fromEntries(new FormData(e.target)),
      c = S.crm.find((c) => c.id === U.co);
    Object.assign(c, { st: 'done', out: x.out, note: x.note.trim(), on: today$() });
    for (const a of S.appts) if (a.src === c.id && live$(a)) a.st = 'done';
    dlg.close();
    render();
    toast('Result saved');
  });
  const apNotices = (add) => {
    const t = today$(),
      n = nowM();
    for (const a of S.appts) {
      if (!live$(a)) continue;
      const d = dayN(a.d) - dayN(t);
      if (d < 0 || (d === 0 && hm(a.t) + a.dur < n))
        add(
          'ap:' + a.id + ':late',
          'hi',
          'Visits',
          `Did the ${mT(a.m).toLowerCase()} happen?`,
          `${apN(a)} · ${fd1(a.d)}, ${t12(a.t)}`,
          'apday:' + a.d,
          'Close it',
        );
      else if (d <= 1)
        add(
          'ap:' + a.id + ':' + d,
          d || hm(a.t) - n > 120 ? 'na' : 'hi',
          'Visits',
          `${mT(a.m)} ${d ? 'tomorrow' : 'today'} at ${t12(a.t)}`,
          [apN(a), a.why].filter(Boolean).join(' · '),
          a.m === 'video' && !d ? 'call:' + a.id : 'apday:' + a.d,
          a.m === 'video' && !d ? 'Start' : 'Open',
        );
    }
    for (const q of areqs())
      add(
        'aq:' + q.id,
        'hi',
        'Visits',
        `${farm(q.farm).ct[0]?.[1] || 'A farmer'} wants a ${mT(q.m).toLowerCase()}`,
        `${fsh(farm(q.farm))} · ${q.why}`,
        `bkq:${q.id}:${q.m}`,
        'Schedule',
        q.at,
      );
    for (const c of crmO())
      if (c.due && c.due <= t)
        add(
          'cc:' + c.id + ':' + (c.due < t),
          c.due < t ? 'lo' : 'hi',
          'Visits',
          `Company call ${c.due < t ? 'is late' : 'due today'}`,
          [c.fn, c.pr].filter(Boolean).join(' · '),
          `bkc:${c.id}:visit`,
          'Schedule',
        );
  };
  A.apday = (d) => {
    U.cd = d;
    U.cvw = 'day';
    go('cal');
  };

