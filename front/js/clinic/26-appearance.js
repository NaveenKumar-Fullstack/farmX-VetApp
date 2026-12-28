  /* ===== APPEARANCE: colour themes and light or dark ===== */
  const lkSw = (k) => {
    const b = LOOK.build(k),
      c = (x, a = 1) => `rgba(${x},${a})`;
    if (k === 'ember')
      return `background:radial-gradient(60% 110% at 104% 30%,${c(b.g[2])},transparent 76%),radial-gradient(62% 95% at 84% 118%,${c(b.g[3])},transparent 74%),radial-gradient(40% 85% at 74% -12%,${c(b.g[1])},transparent 78%),${c(b.q[47])}`;
    return `background:radial-gradient(60% 80% at 88% 112%,${c(b.g[1])},transparent 74%),radial-gradient(70% 90% at 60% 118%,${c(b.g[0])},transparent 74%),radial-gradient(80% 90% at 100% 20%,${c(b.q[46])},transparent 78%),linear-gradient(150deg,${c(b.q[8])},${c(b.q[26])})`;
  };
  const lookH = () => {
    let m = 'auto';
    try {
      m = localStorage.getItem('fx_theme') || 'auto';
    } catch (e) {}
    return `<div class="card" id="lookc" style="max-width:720px"><div class="ch"><h2>Colour theme</h2></div><p class="m">Changes every screen, the product backgrounds, your folders and new PDFs.</p><div class="lk3" role="radiogroup" aria-label="Colour theme">${Object.entries(
      LOOK.T,
    )
      .map(
        ([k, t]) =>
          `<button role="radio" aria-checked="${LOOK.cur === k}" data-a="look:${k}"><i style="${lkSw(k)}"><u style="background:rgb(${LOOK.build(k).h})"></u></i><b>${t.n}</b><small>${t.s}</small></button>`,
      )
      .join('')}</div><div class="seg sg3" role="group" aria-label="Light or dark" style="margin:16px 0 0">${[
      ['light', 'Light'],
      ['dark', 'Dark'],
      ['auto', 'Auto'],
    ]
      .map(([k, t]) => `<button data-a="lmode:${k}" aria-pressed="${m === k}">${t}</button>`)
      .join('')}</div></div>`;
  };
  const lkD = () => {
    const e = $('lookc');
    if (e) e.outerHTML = lookH();
  };
  A.look = (k) => {
    LOOK.set(k, 1);
    lkD();
    toast(LOOK.T[k].n + ' theme is on');
  };
  A.lmode = (k) => {
    const d = document.documentElement;
    if (k === 'auto') delete d.dataset.theme;
    else d.dataset.theme = k;
    try {
      k === 'auto' ? localStorage.removeItem('fx_theme') : localStorage.setItem('fx_theme', k);
    } catch (e) {}
    lkD();
  };
