  /* ===== SUBSCRIPTION =====
   Freelance vets pay ₹2,000 a month, billed once a year. Company vets sign in with the account FarmX gives their company.
   SUBS is the only part that talks to FarmX. Today it answers from an example list on this page. Replace find() and check() with calls to the FarmX server,
   and set S.sub.st to 'on' only from its answer. The password is never saved.
   Card numbers are never asked for here: card and net banking payments open the payment company's own page (S.payc.link), UPI opens the vet's UPI app (S.payc.upi). */
  const PLAN = { m: 2000, n: 12 };
  PLAN.y = PLAN.m * PLAN.n;
  const SUBS = {
    list: [
      { n: 'Example Hatcheries', id: 'EXH-1001', pw: 'farmx-demo', till: 365 },
      { n: 'Example Feeds', id: 'EXF-1002', pw: 'farmx-demo', till: 210 },
      { n: 'Example Pharma', id: 'EXP-1003', pw: 'farmx-demo', till: -12 },
    ],
    find: (q) => {
      q = q.trim().toLowerCase();
      return q ? SUBS.list.filter((c) => c.n.toLowerCase().includes(q)) : [];
    },
    async check(c, id, pw) {
      if (id.trim().toUpperCase() !== c.id || pw !== c.pw)
        return { err: 'The company ID or password is not right. Check them with your company' };
      if (c.till < 0)
        return { err: `${c.n}’s subscription ended on ${fd(addD(c.till))}. Ask your company to renew it with FarmX` };
      return { ok: 1, till: addD(c.till) };
    },
  };
  const sb = () => (S.sub ??= { t: S.vet.wt === 'company' ? 'co' : 'solo', st: '' }),
    sbOn = () => {
      const s = sb();
      return s.st === 'on' && (!s.till || s.till >= today$());
    },
    INRS = (n) => '₹' + n.toLocaleString('en-IN');
  const sbR = (a, b) => `<div class="gr3"><span>${a}</span><b>${b}</b></div>`;
  const sbMsg = () => {
    const s = sb();
    return [
      `*FarmX Vet subscription*`,
      `Request: ${s.ref}`,
      `Name: ${S.vet.n}`,
      S.vet.reg && `Council registration: ${S.vet.reg}`,
      S.vet.tel && `Phone: ${S.vet.tel}`,
      S.vet.mail && `Email: ${S.vet.mail}`,
      s.gst && `GSTIN: ${s.gst}`,
      `Plan: freelance vet, 12 months at ${INRS(PLAN.m)} = ${INRS(PLAN.y)}, billed once a year`,
      s.m && `Pay with: ${pmN(s.m)}`,
      s.utr ? `Payment reference: ${s.utr}` : 'Please send the payment link.',
    ]
      .filter(Boolean)
      .join('\n');
  };
  const wal = (t) => `https://wa.me/?text=${encodeURIComponent(t)}`;
  /* ---------- payment methods ---------- */
  const PM = [
      ['upi', 'UPI', 'Google Pay, PhonePe, Paytm, BHIM', '<path d="M8 4l4 8-4 8M14 4l4 8-4 8"/>'],
      [
        'cc',
        'Credit card',
        'Visa, Mastercard, RuPay, Amex',
        '<rect x="3" y="5.500" width="18" height="13" rx="2.500"/><path d="M3 10h18M7 15h4"/>',
      ],
      [
        'dc',
        'Debit card',
        'Visa, Mastercard, RuPay',
        '<rect x="3" y="5.500" width="18" height="13" rx="2.500"/><path d="M3 10h18M14 15h3"/>',
      ],
      ['nb', 'Net banking', 'All major Indian banks', '<path d="M4 10l8-5 8 5M5 20h14M7 10v7M12 10v7M17 10v7"/>'],
    ],
    pmN = (k) => PM.find((p) => p[0] === k)?.[1] || '',
    payc = () => (S.payc ??= { upi: '', link: '' }),
    upiOk = (v) => /^[\w.\-]{2,}@[a-z][\w]{1,}$/i.test(v || ''),
    linkOk = (v) => /^https:\/\/[^\s/]+\.[^\s]+$/i.test(v || '');
  const canPay = (k) => (k === 'upi' ? upiOk(payc().upi) : linkOk(payc().link)),
    upiU = (s) =>
      `upi://pay?pa=${encodeURIComponent(payc().upi)}&pn=${encodeURIComponent('FarmX Labs')}&am=${PLAN.y}.00&cu=INR&tn=${encodeURIComponent('FarmX Vet ' + s.ref)}`;
  const pmL = (sel, act) =>
    `<div class="grp3" role="radiogroup" aria-label="Pay with">${PM.map((p) => `<button type="button" class="gr3 pm3" role="radio" aria-checked="${p[0] === sel}" data-a="${act}:${p[0]}"><i>${I(p[3], 22)}</i><span><b>${p[1]}</b><small>${p[2]}</small></span><u aria-hidden="true"></u></button>`).join('')}</div>`;
  const cardArt = (k) =>
    k === 'cc' || k === 'dc'
      ? `<div class="mesh cc3"><div class="pst3"><b>${pmN(k)}</b><span class="cn3" aria-hidden="true"></span></div><p aria-hidden="true">•••• •••• •••• ••••</p><div class="pst3"><span>${esc(S.vet.n)}</span><span>Visa · Mastercard · RuPay</span></div></div><p class="hint">You type the card number, expiry and CVV on the payment company’s secure page. FarmX Vet never asks for them.</p>`
      : '';
  const txL = () => {
    const l = [...(S.tx || [])].sort((a, b) => b.at - a.at);
    return `<div class="ch" style="margin-top:22px"><h2>Previous transactions</h2>${l.length ? '<button class="b sm" data-a="txcsv">Save as CSV</button>' : ''}</div>${l.length ? `<div class="grp3">${l.map((t) => `<div class="gr3 tx3"><i>${I(PM.find((p) => p[0] === t.m)?.[3] || PM[0][3], 20)}</i><span><b>Yearly plan, ${esc(pmN(t.m) || 'payment')}</b><small>${fd(iso(new Date(t.at)))} · ${esc(t.ref)}</small></span><span class="ta3"><b>${INRS(t.amt)}</b><span class="tag ${t.st === 'ok' ? 'ok' : t.st === 'test' ? 'na' : 'hi'}">${{ ok: 'Paid', test: 'Test, no money paid', sent: 'Not confirmed yet' }[t.st]}</span></span></div>`).join('')}</div>` : '<p class="m">Your payments to FarmX will be listed here.</p>'}`;
  };
  const daysL = (s) => (s.till ? Math.max(0, dayN(s.till) - dayN(today$())) : 0);
  const daysH = (s) => {
    const n = daysL(s),
      tot = Math.max(1, s.from ? dayN(s.till) - dayN(s.from) : 365),
      p = Math.min(1, n / tot),
      C = 2 * Math.PI * 52;
    return `<div class="dl3"><svg viewBox="0 0 120 120" role="img" aria-label="${n} days left"><defs><linearGradient id="dlg3" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:rgb(var(--g1))"/><stop offset="1" style="stop-color:rgb(var(--q46))"/></linearGradient></defs><circle cx="60" cy="60" r="52"/><circle class="v" cx="60" cy="60" r="52" stroke-dasharray="${C * p} ${C}" transform="rotate(-90 60 60)"/></svg><div class="dn3"><b>${n}</b><span>days left</span></div><div class="dt3">${s.from ? `<p><small>Started</small><b>${fd(s.from)}</b></p>` : ''}<p><small>${s.t === 'co' ? 'Valid until' : 'Next payment'}</small><b>${fd(s.till)}</b></p>${s.t === 'co' ? '' : `<p><small>Amount</small><b>${INRS(PLAN.y)}</b></p>`}</div></div>`;
  };
  const subH = () => {
    const s = sb(),
      on = sbOn(),
      end = s.st === 'on' && !on,
      co = s.t === 'co',
      st = on
        ? ['ok', s.demo ? 'Active, test' : 'Active']
        : end
          ? ['lo', 'Ended']
          : s.st === 'wait'
            ? ['hi', 'Waiting for payment']
            : ['na', 'Not subscribed'];
    const pass = `<div class="mesh pass"><div class="pst3"><b>FarmX Vet</b><span class="chip3">${st[1]}</span></div><div class="pr3">${co ? `<b>${esc(on || end ? s.co : 'Company plan')}</b><span>${on ? 'Paid by your company' : 'Your company pays. You sign in once'}</span>` : `<b>${INRS(PLAN.m)}<small> a month</small></b><span>${INRS(PLAN.y)} billed once a year</span>`}</div><div class="pst3"><span>${esc(S.vet.n)}</span><span>${s.till ? (on ? `${daysL(s)} days left` : 'Ended ' + fd(s.till)) : 'Clinic, lab and feed tools'}</span></div></div>`;
    let b = '';
    if (on || end)
      b = `${on ? daysH(s) : ''}<div class="grp3">${sbR('Plan', co ? 'Company vet' : 'Freelance vet, yearly')}${co ? sbR('Company', esc(s.co)) + sbR('Company ID', esc(s.id)) : sbR('Paid with', pmN(s.m) || 'Not recorded')}${end ? sbR('Ended on', fd(s.till)) : ''}</div>${s.demo ? '<p class="hint">This is a test. No money has been paid.</p>' : ''}<div class="act">${!co && (end || daysL(s) <= 60) ? '<button class="b p" data-a="sbask">Renew</button>' : ''}<button class="b" data-a="sbout">${co ? 'Sign out of company' : s.demo ? 'End the test' : 'Remove from this device'}</button></div>`;
    else if (!co && s.st === 'wait')
      b = `<div class="grp3">${sbR('Request', s.ref)}${sbR('To pay', INRS(PLAN.y))}${sbR('Pay with', `<button class="rs" data-a="sbask" style="margin:0">${pmN(s.m) || 'Choose'}</button>`)}</div>${s.m === 'upi' && canPay('upi') ? `<div class="qr3"><div id="sbqr" data-u="${esc(upiU(s))}"></div><div><b>Scan with any UPI app</b><p class="m">Or, on this phone:</p><a class="b p" href="${esc(upiU(s))}">Open UPI app</a></div></div>` : canPay(s.m) ? `<div class="act"><a class="b p" href="${esc(payc().link)}" target="_blank" rel="noopener noreferrer">Open the secure payment page</a></div>` : `<p class="m" style="margin:12px 0">FarmX sends you the payment link on WhatsApp.</p><div class="act"><a class="b p" href="${esc(wal(sbMsg()))}" target="_blank" rel="noopener noreferrer">Ask FarmX for the link</a></div>`}<form id="sbu" class="sbf" style="margin-top:16px"><label class="l">Payment reference, after you pay<input class="f" id="sb-utr" value="${esc(s.utr || '')}" autocomplete="off" placeholder="UTR or transaction ID"></label><button class="b">Send to FarmX</button></form><p class="hint">Your plan starts when FarmX confirms the payment.</p><div class="act"><button class="b" data-a="sbdemo">Try a test payment</button><button class="b" data-a="sbcan">Cancel request</button></div>`;
    else if (!co)
      b = `<ul class="cl inc3">${['Prescriptions, vaccine schedules and case reports', 'Lab report reading against breed, Indian, European and American limits', 'Appointments, video visits and farmer chats', 'Feed formulation with live nutrient specs'].map((t) => `<li><span class="y">${I(G.tick, 18)}</span>${t}</li>`).join('')}</ul><button class="b p big" data-a="sbask">Subscribe for ${INRS(PLAN.y)} a year</button><p class="hint">${PLAN.n} months at ${INRS(PLAN.m)}. Pay by UPI, credit card, debit card or net banking. Any tax is shown on the FarmX invoice.</p>`;
    else {
      const q = U.sq || '',
        c = SUBS.list.find((c) => c.n === U.sc),
        hit = c ? [] : SUBS.find(q);
      b = `<form id="sbc" autocomplete="off"><label class="l">Company name<input class="f" id="sb-co" value="${esc(c ? c.n : q)}" placeholder="Type your company’s name" autocomplete="off" role="combobox" aria-expanded="${!!hit.length}" aria-controls="sb-l"></label><div id="sb-l">${sbL(c, q, hit)}</div>${c ? `<div class="fr"><label class="l">Company ID<input class="f" id="sb-id" autocapitalize="characters" autocomplete="off" value="${esc(U.sid || '')}"></label><label class="l">Password<input class="f" id="sb-pw" type="password" autocomplete="off"></label></div><p class="cau9" id="sb-e" role="alert" hidden></p><button class="b p big" style="margin-top:12px">Sign in</button><p class="hint">FarmX gives this ID and password to your company. Your password is not saved here.</p>` : ''}</form><p class="hint">Example to try: company Example Hatcheries, ID EXH-1001, password farmx-demo.</p>`;
    }
    const c = payc();
    setTimeout(drawQR, 0);
    return `<div class="card" id="subc" style="max-width:720px"><div class="ch"><h2>Subscription</h2><span class="tag ${st[0]}">${st[1]}</span></div>${
      on || (s.st === 'wait' && !co)
        ? ''
        : `<div class="seg sg3" role="group" aria-label="Type of vet">${[
            ['solo', 'Freelance vet'],
            ['co', 'Company vet'],
          ]
            .map(([k, t]) => `<button data-a="sbt:${k}" aria-pressed="${s.t === k}">${t}</button>`)
            .join('')}</div>`
    }${pass}${b}${co ? `<p class="m" style="margin-top:18px">Your company pays FarmX, so its payments are in the company’s account.</p>${S.tx?.length ? txL() : ''}` : txL()}<details class="fs3"${U.pcf ? ' open' : ''}><summary>For FarmX: where payments go</summary><p class="m">With these filled in, vets pay straight from this page. Without them, they ask for a link on WhatsApp.</p><div class="fr"><label class="l">FarmX UPI ID<input class="f" data-pc="upi" value="${esc(c.upi)}" placeholder="name@bank" autocapitalize="none" autocomplete="off"></label><label class="l">Payment page for cards and net banking<input class="f" data-pc="link" type="url" value="${esc(c.link)}" placeholder="https://" autocomplete="off"></label></div>${c.upi && !upiOk(c.upi) ? '<p class="cau9">The UPI ID should look like name@bank.</p>' : ''}${c.link && !linkOk(c.link) ? '<p class="cau9">The payment page should start with https://</p>' : ''}</details></div>`;
  };
  /* the UPI code is drawn on this page; nothing is sent anywhere */
  const drawQR = async () => {
    const e = $('sbqr');
    if (!e || e.firstChild) return;
    try {
      await loadJS('https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js');
      const q = window.qrcode(0, 'M');
      q.addData(e.dataset.u);
      q.make();
      e.innerHTML = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
    } catch (x) {
      e.innerHTML = '<p class="m">The code could not be drawn. Use the button.</p>';
    }
  };
  const sbL = (c, q, hit) =>
    c
      ? `<div class="grp3"><div class="gr3"><span class="y3">${I(G.tick, 18)} ${esc(c.n)} is on the FarmX list</span><button type="button" class="b sm" data-a="sbx">Change</button></div></div>`
      : hit.length
        ? `<div class="grp3">${hit.map((c) => `<button type="button" class="gr3" data-a="sbp:${esc(c.n)}"><span>${esc(c.n)}</span><b>Choose</b></button>`).join('')}</div>`
        : q.trim().length > 1
          ? `<p class="m" style="margin:10px 2px">${esc(q.trim())} is not on the FarmX list yet. Check the spelling, or ask your company to subscribe. <a href="${esc(wal(`Hello FarmX, please add our company, ${q.trim()}, to the FarmX Vet company plan.\n${S.vet.n}`))}" target="_blank" rel="noopener noreferrer">Ask FarmX on WhatsApp</a></p>`
          : '';
  const sbD = () => {
    save();
    const e = $('subc');
    if (e) e.outerHTML = subH();
    else render();
  };
  A.sbt = (k) => {
    sb().t = k;
    sbD();
  };
  A.sbp = (n) => {
    U.sc = n;
    U.sid = '';
    sbD();
    $('sb-id')?.focus();
  };
  A.sbx = () => {
    U.sc = null;
    U.sq = '';
    sbD();
    $('sb-co')?.focus();
  };
  A.sbask = () => {
    U.pm = U.pm || sb().m || 'upi';
    $('dT').textContent = 'Subscribe';
    $('dX').textContent = 'Cancel';
    $('dB').innerHTML =
      `<form id="sbo"><div class="grp3">${sbR('Freelance vet plan', INRS(PLAN.m) + ' a month')}${sbR('Billed for', '12 months')}${sbR('<strong>To pay now</strong>', `<strong>${INRS(PLAN.y)}</strong>`)}</div><h3>Pay with</h3><div id="sb-pm">${pmL(U.pm, 'sbm')}${cardArt(U.pm)}</div><h3>For the invoice</h3><div class="fr"><label class="l">Name<input class="f" name="n" required value="${esc(S.vet.n)}"></label><label class="l">WhatsApp number<input class="f" name="tel" type="tel" inputmode="tel" required value="${esc(S.vet.tel || '')}"></label><label class="l">Email ID<input class="f" name="mail" type="email" value="${esc(S.vet.mail || '')}"></label><label class="l">GSTIN, if you have one<input class="f" name="gst" maxlength="15" value="${esc(sb().gst || '')}"></label></div><button class="b p big" id="sb-go" style="margin-top:16px">${sbGo()}</button></form>`;
    if (!dlg.open) dlg.showModal();
  };
  const sbGo = () =>
    canPay(U.pm)
      ? `Continue with ${U.pm === 'upi' ? 'UPI' : pmN(U.pm).toLowerCase()}`
      : 'Ask FarmX for the payment link';
  A.sbm = (k) => {
    U.pm = k;
    $('sb-pm').innerHTML = pmL(k, 'sbm') + cardArt(k);
    $('sb-go').textContent = sbGo();
    document.querySelector(`[data-a="sbm:${k}"]`)?.focus();
  };
  A.sbdemo = () => {
    const s = sb();
    Object.assign(s, { st: 'on', demo: 1, from: today$(), till: addD(365) });
    (S.tx ??= []).push({ at: Date.now(), amt: PLAN.y, m: s.m || 'upi', ref: s.ref, st: 'test' });
    sbD();
    toast('Test payment recorded. No money was paid');
  };
  A.sbcan = () => {
    S.sub = { t: 'solo', st: '' };
    sbD();
    toast('Request cancelled on this device');
  };
  A.sbout = () => {
    const s = sb(),
      d = s.demo;
    if (d) {
      S.sub = { ...s, st: 'wait', till: '', from: '' };
      delete S.sub.demo;
      S.tx = (S.tx || []).filter((t) => t.st !== 'test');
    } else S.sub = { t: s.t, st: '' };
    U.sc = null;
    U.sq = '';
    sbD();
    toast(
      s.t === 'co'
        ? 'Signed out of the company plan'
        : d
          ? 'Test ended and removed from your transactions'
          : 'Plan removed from this device',
    );
  };
  A.txcsv = () =>
    saveT(
      'FarmX transactions.csv',
      'Date,Plan,Paid with,Reference,Amount in rupees,Status\n' +
        S.tx
          .map((t) =>
            [
              iso(new Date(t.at)),
              'Yearly',
              pmN(t.m),
              t.ref,
              t.amt,
              { ok: 'Paid', test: 'Test', sent: 'Not confirmed' }[t.st],
            ]
              .map((x) =>
                /[",\n]|^[=+\-@]/.test(x)
                  ? '"' +
                    String(x)
                      .replace(/"/g, '""')
                      .replace(/^([=+\-@])/, "'$1") +
                    '"'
                  : x,
              )
              .join(','),
          )
          .join('\n'),
      'text/csv',
    );
  on$(document, 'change', (e) => {
    const k = e.target.dataset?.pc;
    if (!k) return;
    payc()[k] = e.target.value.trim();
    U.pcf = 1;
    sbD();
  });
  on$(document, 'input', (e) => {
    if (e.target.id !== 'sb-co') return;
    U.sq = e.target.value;
    if (U.sc && U.sq !== U.sc) {
      U.sc = null;
      const p = e.target.selectionStart;
      sbD();
      const f = $('sb-co');
      f.focus();
      f.setSelectionRange(p, p);
      return;
    }
    $('sb-l').innerHTML = sbL(null, U.sq, SUBS.find(U.sq));
  });
  on$(document, 'submit', async (e) => {
    const id = e.target.id;
    if (!['sbo', 'sbu', 'sbc'].includes(id)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const s = sb();
    if (id === 'sbo') {
      const x = Object.fromEntries(new FormData(e.target));
      if (!waNo(x.tel)) return toast('Check the WhatsApp number. It needs 10 digits');
      S.vet.n = x.n.trim() || S.vet.n;
      S.vet.tel = x.tel.trim();
      S.vet.mail = x.mail.trim();
      S.sub = {
        t: 'solo',
        st: 'wait',
        ref: 'FXV-' + code().slice(0, 6),
        m: U.pm,
        gst: x.gst.trim().toUpperCase(),
        at: Date.now(),
      };
      save();
      if (!canPay(U.pm)) window.open(wal(sbMsg()), '_blank', 'noopener');
      else if (U.pm !== 'upi') window.open(payc().link, '_blank', 'noopener');
      dlg.close();
      render();
      $('subc')?.scrollIntoView({ block: 'start' });
      return;
    }
    if (id === 'sbu') {
      const u = $('sb-utr').value.trim();
      if (u.length < 6) return toast('Enter the payment reference from your bank or UPI app');
      s.utr = u;
      const tx = (S.tx ??= []);
      let x = tx.find((t) => t.req === s.ref);
      if (!x) tx.push((x = { req: s.ref, st: 'sent', amt: PLAN.y }));
      Object.assign(x, { at: Date.now(), m: s.m, ref: u });
      window.open(wal(sbMsg()), '_blank', 'noopener');
      sbD();
      toast('Reference saved. Send the message in WhatsApp');
      return;
    }
    const c = SUBS.list.find((c) => c.n === U.sc),
      er = $('sb-e');
    if (!c) {
      const h = SUBS.find($('sb-co').value);
      if (h.length === 1) A.sbp(h[0].n);
      else toast('Choose your company from the list');
      return;
    }
    U.sid = $('sb-id').value;
    const r = await SUBS.check(c, U.sid, $('sb-pw').value);
    if (!r.ok) {
      er.textContent = r.err + '.';
      er.hidden = false;
      $('sb-pw').value = '';
      $('sb-pw').focus();
      return;
    }
    S.sub = { t: 'co', st: 'on', co: c.n, id: c.id, till: r.till, from: '', at: Date.now() };
    S.vet.wt = 'company';
    S.vet.co = c.n;
    U.sid = '';
    sbD();
    toast('Signed in with ' + c.n);
  });
  const sbNotice = (add) => {
    const s = sb(),
      n = s.till ? dayN(s.till) - dayN(today$()) : 0;
    if (s.st === 'on' && n < 0)
      add(
        'sub:end:' + s.till,
        'lo',
        'You',
        'Your FarmX subscription has ended',
        s.t === 'co' ? s.co : 'Renew to keep your plan',
        '@me',
        'Open',
      );
    else if (s.st === 'on' && n <= 30 && !s.demo)
      add(
        'sub:soon:' + s.till,
        'hi',
        'You',
        `FarmX subscription ends in ${n} days`,
        s.t === 'co' ? s.co : INRS(PLAN.y) + ' for the next year',
        '@me',
        'Open',
      );
    else if (s.st === 'wait')
      add(
        'sub:w:' + s.ref,
        'hi',
        'You',
        'Subscription waiting for payment',
        s.ref + ' · ' + INRS(PLAN.y),
        '@me',
        'Open',
      );
    else if (!s.st)
      add(
        'sub:none',
        'na',
        'You',
        'Choose your FarmX subscription',
        'Freelance plan, or sign in with your company',
        '@me',
        'Open',
      );
  };

