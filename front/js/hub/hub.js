'use strict';
/* ===== HUB: joins the clinic tool and the feed tool. Each tool keeps its own code, style sheet and saved data; only one draws at a time.
   FX.reg(name, api) is called by each tool. FX.to(name, fn) switches tools. The home and farms screens are drawn by the feed tool with data from both. ===== */
{
  const T = {},
    $ = (id) => document.getElementById(id),
    KEY = 'fx_hub_v1';
  let cur = 'feed',
    H = { off: {}, more: 0 };
  try {
    H = { ...H, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  } catch (e) {}
  const keep = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(H));
    } catch (e) {}
  };
  const esc = (s) =>
    String(s ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const FX = (window.FX = {
    tools: T,
    H,
    keep,
    is: (n) => cur === n,
    reg: (n, a) => {
      T[n] = a;
    },
    to(n, fn) {
      if (cur !== n) {
        cur = n;
        $('cssFeed').disabled = n !== 'feed';
        $('cssVet').disabled = n !== 'vet';
        document.body.className = '';
        const d = $('dlg');
        if (d.open) d.close();
        d.className = '';
        $('dX').hidden = false;
        $('dX').textContent = 'Done';
        $('main').className = '';
        $('tip').hidden = true;
      }
      fn?.();
    },
    nav(x) {
      const [n, p] = x.split(':');
      FX.to(n, () => T[n].go(p));
    },
    act(n, a) {
      FX.to(n, () => T[n].act(a));
    },
    /* every notice from both tools, most urgent first */
    all() {
      const o = [];
      for (const n of ['vet', 'feed'])
        try {
          o.push(...T[n].notices());
        } catch (e) {
          console.error(e);
        }
      const r = { lo: 0, hi: 1, na: 2 };
      return o.sort((a, b) => r[a.s] - r[b.s] || (b.at || 0) - (a.at || 0));
    },
    live() {
      return FX.all().filter((x) => !H.off[x.id]);
    },
    hide(id) {
      H.off[id] = Date.now();
      const k = Object.entries(H.off)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 400);
      H.off = Object.fromEntries(k);
      keep();
    },
    unhide() {
      H.off = {};
      keep();
    },
    more() {
      H.more = H.more ? 0 : 1;
      keep();
    },
    drawNav(tool, at) {
      const F = T.feed,
        V = T.vet,
        L = FX.live(),
        n = (c) => L.filter((x) => c.includes(x.c) && x.s !== 'na').length,
        b = (t, p, name, ic, c) => {
          const on = tool === t && at === p,
            k = c ? n(c) : 0,
            link = p === 'buy' && F.mkt();
          const body = `${ic}<b>${name}</b>${k ? `<em class="bdg" aria-label="${k} to look at">${k}</em>` : ''}`;
          return link
            ? `<a href="${esc(link)}" target="_blank" rel="noopener noreferrer" data-a="nv:${t}:${p}" ${on ? 'aria-current="page"' : ''}>${body}<small>Opens marketplace</small></a>`
            : `<button data-a="nv:${t}:${p}" ${on ? 'aria-current="page"' : ''}>${body}</button>`;
        };
      const [main, more] = F.items(),
        open = H.more || (tool === 'feed' && more.some((x) => x[0] === at)),
        tot = L.filter((x) => x.s !== 'na').length;
      const home = b('feed', 'home', 'Home', F.icon('home')).replace(
        '</b>',
        '</b>' + (tot ? `<em class="bdg" aria-label="${tot} to look at">${tot}</em>` : ''),
      );
      $('nav').innerHTML =
        home +
        b('feed', 'farms', 'Farms', F.icon('farms'), ['Farms']) +
        '<p>Clinic</p>' +
        V.items()
          .map(([p, t, c]) => b('vet', p, t, V.icon(p), c))
          .join('') +
        '<p>Feed</p>' +
        main.map(([p, t]) => b('feed', p, t, F.icon(p), p === 'form' ? ['Feed'] : null)).join('') +
        `<button data-a="nm:1" aria-expanded="${!!open}">${F.icon(open ? 'less' : 'more')}<b>${open ? 'Fewer feed tools' : 'More feed tools'}</b></button>` +
        (open ? more.map(([p, t]) => b('feed', p, t, F.icon(p))).join('') : '') +
        '<p>You</p>' +
        b('vet', 'me', 'My details', V.icon('me')) +
        b('feed', 'set', 'Settings', F.icon('set'));
      FX.tabs(tool, at, tot, (c) => n(c));
    },
    /* phone: a floating tab bar, and a sheet that lists every tool */
    tabs(tool, at, tot, n) {
      const F = T.feed,
        V = T.vet,
        clinic = ['cases', 'vac', 'rxs', 'gal'],
        step = ['check', 'need', 'ing', 'premix', 'form', 'plan'],
        o = [
          ['feed:home', 'Home', F.icon('home'), tot],
          ['vet:cal', 'Visits', V.icon('cal'), n(['Visits'])],
          ['feed:form', 'Feed', F.icon('form'), n(['Feed'])],
          ['vet:chat', 'Chats', V.icon('chat'), n(['Chats'])],
        ],
        cur = tool === 'feed' ? (step.includes(at) ? 'feed:form' : 'feed:' + at) : 'vet:' + at;
      $('tabs').innerHTML =
        o
          .map(
            ([p, t, ic, k]) =>
              `<button data-a="nv:${p}" ${cur === p ? 'aria-current="page"' : ''} aria-label="${t}${k ? ', ' + k + ' to look at' : ''}">${ic}<b>${t}</b>${k ? `<em class="bdg">${k}</em>` : ''}</button>`,
          )
          .join('') +
        `<button class="al9" id="allO" aria-label="All tools"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="3.500" y="3.500" width="7" height="7" rx="2.200"/><rect x="13.500" y="3.500" width="7" height="7" rx="2.200"/><rect x="3.500" y="13.500" width="7" height="7" rx="2.200"/><rect x="13.500" y="13.500" width="7" height="7" rx="2.200"/></svg></button>`;
      const p = V.me().ph,
        h = $('hme');
      h.style.backgroundImage = p ? `url(${p})` : '';
      h.innerHTML = p ? '' : V.icon('me');
    },
    sheet(tool, at) {
      const F = T.feed,
        V = T.vet,
        L = FX.live(),
        n = (c) => L.filter((x) => c.includes(x.c) && x.s !== 'na').length,
        [main, more] = F.items(),
        it = (t, p, name, ic, k) => {
          const l = p === 'buy' && F.mkt(),
            on = tool === t && at === p ? 'aria-current="page"' : '',
            i = `${ic}<b>${name}</b>${k ? `<em class="bdg">${k}</em>` : ''}`;
          return l
            ? `<a href="${esc(l)}" target="_blank" rel="noopener noreferrer">${i}<small>Opens marketplace</small></a>`
            : `<button data-a="nv:${t}:${p}" ${on}>${i}</button>`;
        },
        g = (t, x) => `<section><p>${t}</p><div>${x}</div></section>`;
      $('allB').innerHTML =
        g(
          'Start',
          it('feed', 'home', 'Home', F.icon('home')) + it('feed', 'farms', 'Farms', F.icon('farms'), n(['Farms'])),
        ) +
        g(
          'Clinic',
          V.items()
            .map(([p, t, c]) => it('vet', p, t, V.icon(p), c ? n(c) : 0))
            .join(''),
        ) +
        g('Feed', [...main, ...more].map(([p, t]) => it('feed', p, t, F.icon(p))).join('')) +
        g(
          'You',
          it('vet', 'me', 'My details and subscription', V.icon('me')) +
            it('feed', 'set', 'Settings', F.icon('set')) +
            `<button data-a="theme">${F.icon('set')}<b>Light or dark</b></button>`,
        );
    },
    async start() {
      let last = ['feed', 'home'];
      const dn = FX.drawNav;
      FX.drawNav = (t, a) => {
        last = [t, a];
        dn(t, a);
      };
      document.addEventListener(
        'click',
        (e) => {
          const d = $('allD');
          if (e.target.closest('#allO')) {
            FX.sheet(...last);
            d.showModal();
            return;
          }
          if (e.target === d || e.target.closest('#allX') || e.target.closest('#allB [data-a],#allB a')) d.close();
        },
        true,
      );
      const go = async (s) => {
        try {
          await T.vet.boot(s);
        } catch (e) {
          console.error(e);
        }
        try {
          T.feed.link = 1;
          await T.feed.boot(s);
        } catch (e) {
          console.error(e);
        }
        if (s?.t === 'vet') FX.to('vet', () => T.vet.draw());
      };
      const h = window.claude?.hot;
      h?.snapshot?.(() => ({ t: cur, ...T.feed.snap(), ...T.vet.snap() }));
      h?.ready ? h.ready(go) : go(h?.data);
    },
  });
}
