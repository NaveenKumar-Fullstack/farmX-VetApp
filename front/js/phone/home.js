/* ===== PHONE APP HOME: short, touch first. It uses the same data as the full home screen ===== */
const hIc = SVG('<path d="M9 5l7 7-7 7"/>');
M.home = () => {
  const V = VT(),
    me = V.me().n || D.user,
    hr = new Date().getHours(),
    live = FX.live(),
    top = live.filter((x) => x.s !== 'na').slice(0, 8),
    R = recent(),
    g = {},
    nx = V.next(3);
  for (const [x, i] of farmsOk()) (g[nk(x.name)] ??= []).push([x, i]);
  const Q = [
    ['nx:cnew', 'c1', NCT.Health[1], 'Case report'],
    ['nx:vnew', 'c2', NCT.Vaccines[1], 'Vaccines'],
    ['nx:new', 'c3', NCT.Prescriptions[1], 'Prescription'],
    ['fNew', 'c4', NCT.Feed[1], 'New feed'],
    ['go:check', 'c6', NI.check, 'Check feed'],
    [
      'nx:go:labs',
      'c5',
      '<path d="M9 3h6M10 3v7l-5 9a1.500 1.500 0 0 0 1.300 2h11.400a1.500 1.500 0 0 0 1.300-2l-5-9V3M8 15h8"/>',
      'Lab report',
    ],
    ['go:plan', 'c7', NI.plan, 'Feed plan'],
    [
      'nx:go:gal',
      'c8',
      '<path d="M3.500 7a2 2 0 0 1 2-2h4l2 2.500h7a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',
      'Gallery',
    ],
  ];
  return `<div class="hx"><section class="mesh hh7"><p>Good ${hr < 12 ? 'morning' : hr < 17 ? 'afternoon' : 'evening'}</p><h1 tabindex="-1">${
    me
      ? esc(
          me
            .replace(/^(dr\.?)\s*/i, 'Dr. ')
            .split(' ')
            .slice(0, 1)[0] +
            ' ' +
            me.split(' ').filter((w) => w.length > 2 && !/^dr\.?$/i.test(w))[0],
        )
      : 'Welcome'
  }, what does the farm need?</h1><div class="pr9 vt7" aria-hidden="true"></div></section>
 <section class="qk" aria-label="Start">${Q.map(([a, c, ic, t]) => `<button type="button" data-a="${a}"><i class="${c}">${SVG(ic)}</i>${t}</button>`).join('')}</section>
 ${D.ex || V.ex() ? note(`These farms and records are examples. ${btn('Clear them', 'clearAll', 'sm')}`) : ''}
 ${top.length ? `<section><div class="sc7"><h2>Needs attention</h2><button type="button" data-a="hAll">See all ${live.length}</button></div><div class="car">${top.map((x) => `<button type="button" class="at7" data-a="${x.a ? (x.a[0] === '#' ? x.a.slice(1) : 'nx:' + x.a) : 'hAll'}"><i style="background:${NCT[x.c][2]}">${SVG(NCT[x.c][1])}</i><b>${esc(x.t)}</b><small>${esc(x.m)}</small><span>${esc(x.b || 'Open')}${x.s === 'lo' ? tag('lo', 'Urgent') : ''}</span></button>`).join('')}</div></section>` : ''}
 <section><div class="sc7"><h2>Next visits</h2><button type="button" data-a="nx:go:cal">Calendar</button></div><div class="nx7">${
   nx.length
     ? nx
         .map((a) => {
           const [y, m, d] = a.d.split('-').map(Number),
             w = new Date(y, m - 1, d);
           return `<button type="button" data-a="nx:apday:${a.d}"><u>${d}<br>${w.toLocaleDateString('en-IN', { month: 'short' })}</u><span><b>${esc(a.f)}</b><small>${esc(a.when)}${a.m === 'video' ? ', video' : ''} · ${esc(a.w || '')}</small></span>${hIc}</button>`;
         })
         .join('')
     : `<button type="button" data-a="nx:bkd:${today()}"><u>+</u><span><b>Nothing booked</b><small>Book a farm or video visit</small></span>${hIc}</button>`
 }</div></section>
 <section><div class="sc7"><h2>Your farms</h2><button type="button" data-a="go:farms">See all</button></div><div class="car">${Object.values(
   g,
 )
   .map((l) => {
     const x = l[0][0],
       fs = l.map((e) => [e[0], e[1], V.farms().find((f) => f.id === e[0].vid)]).filter((e) => e[2]);
     return `<button type="button" class="fa7" data-a="farmSh:${l[0][1]}"><b>${esc(x.name)}</b><small>${fx(sum(fs.map((e) => e[2].birds || 0)), 0)} birds</small><div>${fs
       .slice(0, 3)
       .map(
         ([y, , f]) =>
           `<em>${esc(y.shed || 'Shed')}${live.some((n) => n.s !== 'na' && n.m.startsWith(f.n + ', ' + f.sh)) ? '<i></i>' : ''}</em>`,
       )
       .join('')}${fs.length > 3 ? `<em>+${fs.length - 3}</em>` : ''}</div></button>`;
   })
   .join(
     '',
   )}<button type="button" class="fa7" data-a="go:farms"><b>Add from a report</b><small>Drop a performance report to fill farms and sheds</small></button></div></section>
 ${
   R.length
     ? `<section><div class="sc7"><h2>Recent feeds</h2><button type="button" data-a="fOpen">See all</button></div><div class="car">${R.slice(
         0,
         6,
       )
         .map(([f, i]) => ration(f, i))
         .join('')}</div></section>`
     : ''
 }</div>`;
};
DL.hall = () => ['Notifications', noticeCard()];
A.hAll = () => {
  DLG = 'hall';
};
for (const k of ['nx', 'go', 'nv', 'openf', 'farmV', 'farmSh'])
  if (A[k]) {
    const o = A[k];
    A[k] = (x) => {
      DLG = null;
      return o(x);
    };
  }
