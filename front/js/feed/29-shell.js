  /* ===== SHELL ===== */
  const norm = (x) => {
    const b = fresh(),
      P0 = x.needP;
    if (P0 && !P0.m) {
      const ml = P0.sex === 'male';
      P0.m = ml ? { bw: P0.bw, gain: P0.gain, fi: P0.fi, allow: P0.allow } : { allow: 0 };
      parFill(P0, ml ? 'hen' : 'male');
      P0.sex = 'hen';
    }
    for (const k in b)
      if (x[k] === undefined) x[k] = b[k];
      else if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && k !== 'curve') x[k] = { ...b[k], ...x[k] };
    x.forms = x.forms.map((f) => movePhase(newForm(f)));
    return x;
  };
  /* phases were renamed when breed manuals replaced the general table: keep the same stage of life */
  const movePhase = (f) => {
    const b = (BR[f.sp] || []).find((q) => q[0] === f.breed),
      l = b?.[2],
      n = +String(f.phase).slice(1);
    if (!l || l.some((p) => p.id === f.phase)) return f;
    if (f.sp === 'breeder') {
      const h = l.filter((p) => p.to),
        i = h.findIndex((p) => p.pre);
      f.phase = (
        n >= 7 && /^[pq]/.test(f.phase)
          ? l.find((p) => p.fr)
          : n < 2
            ? h[0]
            : n === 2
              ? h[i - 1]
              : n === 3
                ? h[i]
                : n === 4
                  ? h[i + 1]
                  : n === 5
                    ? h[Math.min(h.length - 1, i + 2)]
                    : last(h)
      ).id;
      return f;
    }
    const lay = l.filter((p) => p.ref),
      r = l.filter((p) => !p.ref);
    f.phase = (
      f.sp === 'layer' && /^l\d$/.test(f.phase)
        ? n < 2
          ? r[0]
          : n === 2
            ? r[r.length - 2]
            : n === 3
              ? r[r.length - 1]
              : n === 4
                ? lay[0]
                : n === 5
                  ? lay[lay.length >> 1]
                  : last(lay)
        : l[Math.min(l.length, n || 1) - 1]
    ).id;
    return f;
  };
  const KEY = 'fx_intel_v1';
  let sT;
  function save() {
    clearTimeout(sT);
    sT = setTimeout(() => {
      const j = JSON.stringify(D);
      if (window.fxd)
        window.fxd.save(j).then((e) => {
          if (e) toast('Could not save: ' + e);
        });
      else
        try {
          localStorage.setItem(KEY, j);
        } catch (e) {}
    }, 250);
  }
  function ask(t, m, y, fn) {
    U.ask = { t, m, y, fn };
  }
  A.askY = () => {
    const f = U.ask.fn;
    U.ask = null;
    f();
  };
  A.askN = () => (U.ask = null);
  A.go = (p) => {
    const l = p === 'lots';
    if (l) p = 'ing';
    U.p = p;
    DLG = null;
    U.top = 1;
    if (l) setTimeout(() => $('lots')?.scrollIntoView(), 60);
  };
  A.set = (s) => {
    const i = s.indexOf(':'),
      [, k] = [0, s.slice(0, i)];
    put('u.' + k.replace(/^u\./, ''), s.slice(i + 1));
  };
  let mode = 'auto';
  A.theme = () => {
    mode = mode === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = mode;
    try {
      localStorage.setItem('fx_theme', mode);
    } catch (e) {}
  };
  function render() {
    lib();
    if (!FX.is('feed')) {
      save();
      return;
    }
    if (DLG !== 'farm') farmSync();
    if (U.f >= D.forms.length) U.f = 0;
    const a = document.activeElement,
      key = a && (a.dataset?.b || a.dataset?.a),
      attr = a?.dataset?.b ? 'b' : 'a',
      ss = a?.selectionStart,
      mn = $('main'),
      sc = U.top ? 0 : mn.scrollTop,
      ds = $('dB')?.scrollTop || 0,
      open = [...document.querySelectorAll('details')].map((d) => d.open),
      inner = [...document.querySelectorAll('#main .scroll')].map((s) => s.scrollLeft);
    FX.drawNav('feed', U.p);
    let h;
    try {
      h = M[U.p]();
    } catch (e) {
      console.error(e);
      h = page(
        'This screen could not open',
        'Your data is safe.',
        card('', `<p>${esc(e.message)}</p>${btn('Go to Home', 'go:home')}`),
      );
    }
    mn.innerHTML = h;
    mn.scrollTop = sc;
    if (U.top) {
      scrollTo(0, 0);
      const c = document.querySelector('#nav [aria-current]');
      if (c) $('nav').scrollLeft = c.offsetLeft - 60;
    }
    U.top = 0;
    document.querySelectorAll('#main .scroll').forEach((s, i) => {
      if (inner[i]) s.scrollLeft = inner[i];
    });
    const d = $('dlg'),
      q = U.ask,
      x = q
        ? [
            esc(q.t),
            `<p>${esc(q.m)}</p><div class="act end2">${btn('Cancel', 'askN')}${btn(esc(q.y), 'askY', 'p')}</div>`,
          ]
        : DLG && DL[DLG]();
    if (x) {
      d.className = x[2] ? 'big' : '';
      $('dT').textContent = '';
      $('dT').innerHTML = x[0];
      $('dB').innerHTML = x[1];
      $('dX').hidden = !!q;
      if (!d.open) d.showModal();
      $('dB').scrollTop = ds;
      const nd = [...document.querySelectorAll('#dB details')];
      if (open.length === nd.length) nd.forEach((e, i) => (e.open = open[i]));
    } else if (d.open) d.close();
    if (key) {
      const e = [...document.querySelectorAll(`[data-${attr}]`)].filter((e) => e.dataset[attr] === key).pop();
      if (e) {
        e.focus({ preventScroll: true });
        if ((ss != null && e.type === 'text') || e?.type === 'search')
          try {
            e.setSelectionRange(ss, ss);
          } catch (_) {}
      }
    }
    save();
  }
  /* side effects of particular fields */
  function after(p, v) {
    const a = p.split('.');
    if (a[0] === 'price') setPrice(a[1], v);
    if (p === 'needB.age') growFill('broiler');
    if (p === 'needP.age' || p === 'needP.breed') {
      growFill('breeder');
      U.gh = U.gm = null;
    }
    if (p === 'needB.breed' || p === 'needP.breed') {
      const f = F();
      if (f.sp === (p === 'needB.breed' ? 'broiler' : 'breeder')) {
        f.breed = v;
        if (!breed(f)[2].some((x) => x.id === f.phase)) f.phase = breed(f)[2].slice(-2)[0].id;
        edited(f);
      }
    }
    if (a[0] === 'forms') {
      const f = D.forms[a[1]],
        k = a[2];
      if (['name', 'farm', 'shed', 'date', 'phone'].includes(k)) return;
      if (k === 'sp') {
        f.breed = BR[f.sp][0][0];
        f.phase = breed(f)[2].slice(-2)[0].id;
        f.tgt = {};
        f.eat = phase(f).eat || f.eat;
      }
      if (k === 'breed') {
        if (!breed(f)[2].some((x) => x.id === f.phase)) f.phase = breed(f)[2].slice(-2)[0].id;
      }
      if (k === 'phase' || k === 'breed') f.eat = phase(f).eat || f.eat;
      if (k === 'tgt') {
        const t = f.tgt[a[3]];
        if (t) {
          f.tgt[a[3]] = [t[0] ?? null, t[1] ?? null];
          if (f.tgt[a[3]].every((x) => x == null)) delete f.tgt[a[3]];
        }
      }
      edited(f);
      const q = k === 'rows' && f.rows[a[3]];
      if (!q || a[4] !== 'kg' || (L[q.id] && fixedRow(q))) reOpt(f);
    }
    if (p === 'u.add' && v) {
      const f = F();
      U.add = '';
      addIng(f, v);
    }
    if (p === 'u.sa' && v) {
      D.stock[v] = 0;
      U.sa = '';
    }
    if (a[0] === 'farms' && a[2] === 'sp') D.farms[a[1]].breed = BR[v][0][0];
    if (p === 'u.fs' && v !== '') {
      farmPut(F(), D.farms[+v]);
      U.fs = '';
    }
    if (p === 'u.f') {
      U.ft = 'price';
      U.ro = null;
      U.gh = U.gm = null;
    }
    if (p === 'u.fl') U.sm = null;
    if (p === 'u.nf' && v !== '') {
      const i = +v;
      U.nf = '';
      flN(i);
    }
    if (p === 'u.bla') bioFill('a', v);
    if (p === 'u.blb') bioFill('b', v);
    if (/^u\.sr\.\d+\.lot$/.test(p) && v) spLot(+a[2]);
    if (a[0] === 'lots' && a[3] && v === null && a[2] !== 'res') D.lots[a[1]][a[2]] = null;
    if (a[0] === 'ing' && a[2] === 'name' && !v) delete D.ing[a[1]].n;
    if (p === 'role') log('Work set to ' + ROLES[v][0]);
    if (['price', 'ing', 'lots'].includes(a[0])) {
      const f = F();
      if (rowOf(f, a[0] === 'lots' ? D.lots[a[1]]?.ing : a[1])) reOpt(f);
    }
  }
  const readV = (e) => {
    const t = e.dataset.t;
    if (t === 'b') return e.checked;
    if (t === 'n') {
      if (e.value === '') return null;
      const v = +e.value;
      return isFinite(v) ? v : null;
    }
    return e.value;
  };
  let dirty = false,
    down = false;
  const NEG = /adj|gain|temp|\.bi$/;
  function commit(e) {
    const p = e.dataset.b;
    let v = readV(e);
    if (e.dataset.t === 'n' && typeof v === 'number' && v < 0 && !NEG.test(p)) {
      v = null;
      toast('Use a number of 0 or more');
    }
    put(p, v);
    if (e.dataset.t === 'n' && v === null && (p.startsWith('plan.') || p.startsWith('stock.')))
      delete D[p.split('.')[0]][p.split('.')[1]];
    after(p, v);
  }
  on$(document, 'pointerdown', () => (down = true), true);
  on$(
    document,
    'pointerup',
    () => {
      down = false;
      setTimeout(() => {
        if (dirty) {
          dirty = false;
          render();
        }
      }, 0);
    },
    true,
  );
  on$(document, 'pointercancel', () => (down = false), true);
  on$(document, 'change', (e) => {
    const t = e.target;
    if (!t.dataset?.b) return;
    commit(t);
    if (down && t.tagName !== 'SELECT' && t.type !== 'checkbox') dirty = true;
    else setTimeout(render, 0);
  });
  on$(document, 'input', (e) => {
    if (e.target.dataset?.live !== undefined) {
      commit(e.target);
      render();
    }
  });
  on$(document, 'click', (e) => {
    const t = e.target.closest('[data-a]');
    if (!t) return;
    const s = t.dataset.a,
      i = s.indexOf(':'),
      n = i < 0 ? s : s.slice(0, i),
      x = i < 0 ? undefined : s.slice(i + 1);
    dirty = false;
    const r = A[n]?.(x);
    if (r === false) return;
    t.tagName === 'A' ? setTimeout(render, 60) : render();
  });
  on$(document, 'keydown', (e) => {
    const t = e.target;
    if (e.key === 'Enter' && t.tagName === 'INPUT' && t.dataset.b) {
      t.blur();
      if (t.dataset.enter) {
        A[t.dataset.enter]();
        render();
      }
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'p') {
      e.preventDefault();
      U.p === 'form' ? A.fPrint() : A.rep();
    }
  });
  on$(document, 'mousemove', (e) => {
    const g = e.target.closest?.('[data-tip]'),
      t = $('tip');
    if (!g) {
      t.hidden = true;
      return;
    }
    t.textContent = g.dataset.tip;
    t.hidden = false;
    t.style.left = Math.min(innerWidth - t.offsetWidth - 8, e.clientX + 12) + 'px';
    t.style.top = e.clientY - 36 + 'px';
  });
  on$($('dlg'), 'cancel', (e) => {
    e.preventDefault();
    if (U.ask) U.ask = null;
    else DLG = null;
    render();
  });
  addEventListener('beforeunload', () => {
    clearTimeout(sT);
    if (window.fxd) window.fxd.saveNow(JSON.stringify(D));
  });
  async function boot(seed) {
    try {
      mode = localStorage.getItem('fx_theme') || 'auto';
      if (mode !== 'auto') document.documentElement.dataset.theme = mode;
    } catch (e) {}
    let x = seed?.D;
    if (!x) {
      try {
        const j = window.fxd ? await window.fxd.load() : localStorage.getItem(KEY);
        if (j) x = JSON.parse(j);
      } catch (e) {
        console.error(e);
      }
    }
    if (x && x.v === 1) D = norm(x);
    else examples();
    if (seed?.p) U.p = seed.p === 'lots' ? 'ing' : seed.p;
    render();
  }
