/* Sign-in with a phone number, for the phone app and the web panel. The PIN and fingerprint lock is in the phone app only.
   The code is a demonstration until SERVER below talks to a real server. The PIN lock is real for this device. */
(() => {
  /* ---------- the only part to change when the server is ready ---------- */
  let code = '';
  const SERVER = {
    demo: true,
    /** POST /auth/otp */
    async send() {
      code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1e6).padStart(6, '0');
      return code; // a real server never returns the code
    },
    /** POST /auth/verify */
    async check(phone, typed) {
      return !!code && typed === code;
    },
  };

  /* ---------- small helpers ---------- */
  const AWAY = 60_000; // lock after this long in the background
  const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const write = (k, v) => { try { v ? localStorage.setItem(k, JSON.stringify(v)) : localStorage.removeItem(k); } catch {} };
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const icon = (d, w = 2) => `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    back: '<path d="M15 5l-7 7 7 7"/>',
    del: '<path d="M9 5h11v14H9l-6-7zM12.500 9.500l5 5M17.500 9.500l-5 5"/>',
    out: '<path d="M14 4H6.500A1.500 1.500 0 0 0 5 5.500v13A1.500 1.500 0 0 0 6.500 20H14M10 12h10.500M17 8.500l3.500 3.500-3.500 3.500"/>',
    ok: '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
    print: '<path d="M12 10a2 2 0 0 0-2 2c0 1.020-.1 2.510-.26 4M14 13.120c0 2.380 0 6.380-1 8.880M17.290 21.020c.12-.6.43-2.300.5-3.020M2 12a10 10 0 0 1 18-6M2 16h.01M21.800 16c.2-2 .131-5.354 0-6M5 19.500C5.500 18 6 15 6 12a6 6 0 0 1 .34-2M8.650 22c.21-.66.45-1.320.57-2M9 6.800a6 6 0 0 1 9 5.200v2"/>',
  };
  const bio = window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins.VetBiometric : null;
  const mark = () => (document.querySelector('.spl .wm7, .abr .wm7, #side .wm7') || { outerHTML: '' }).outerHTML;
  const markH = mark(); // taken now: the intro removes its own copy later
  const vet = () => window.FX?.tools?.vet?.me?.() || {};
  const buzz = (n) => navigator.vibrate?.(n);

  const hash = async (pin, salt) => {
    const raw = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', iterations: 200_000, salt: Uint8Array.from(atob(salt), (c) => c.charCodeAt(0)) }, raw, 256);
    return btoa(String.fromCharCode(...new Uint8Array(bits)));
  };

  /* ---------- the layer ---------- */
  const box = document.createElement('dialog');
  box.id = 'auth';
  box.setAttribute('aria-label', 'Sign in');
  box.tabIndex = -1;
  const web = !document.getElementById('phone');
  if (web) {
    box.className = 'web';
    write('fx_lock'); // the panel has no PIN; clears one made in an earlier version
  }
  (document.getElementById('phone') || document.body).append(box);
  let step = '', phone = '', pin = '', first = '', busy = false, wait = 0, tick, bioOk = false, bioNow = false;
  const $ = (s) => box.querySelector(s);

  const show = (s) => {
    step = s;
    pin = '';
    clearInterval(tick);
    box.innerHTML = VIEW[s]();
    if (!box.open) {
      box.classList.remove('off');
      box.showModal();
    }
    box.focus(); // not the first field: on a phone the keyboard would cover the picture
    after[s]?.();
  };
  const hide = () => {
    step = '';
    clearInterval(tick);
    box.classList.add('off');
    setTimeout(() => {
      if (step) return;
      box.close();
      box.innerHTML = '';
      box.classList.remove('off');
    }, 380);
  };
  box.addEventListener('cancel', (e) => e.preventDefault());
  box.addEventListener('close', () => step && box.showModal()); // it cannot be dismissed while it is needed
  const say = (t, shake) => {
    const e = $('.er');
    if (e) e.textContent = t;
    if (!shake) return;
    buzz([18, 40, 18]);
    const b = $('.dots,.otp,.fld');
    b?.classList.remove('bad');
    void b?.offsetWidth;
    b?.classList.add('bad');
  };

  const hero = (card) => `<div class="ahero"><div class="awm">${markH}</div><img src="img/app-vets.webp" alt=""></div><form class="acard" novalidate>${card}</form>`;
  const dots = () => `<div class="dots" role="status" aria-label="0 of 4 digits">${'<i></i>'.repeat(4)}</div>`;
  const pad = (left) => `<div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button type="button" class="kn" data-k="${n}">${n}</button>`).join('')}${left || '<span></span>'}<button type="button" class="kn" data-k="0">0</button><button type="button" data-k="del" aria-label="Delete">${icon(I.del)}</button></div>`;
  const face = () => `<div class="face" ${vet().ph ? `style="background-image:url(${esc(vet().ph)})"` : ''}>${vet().ph ? '' : '<img src="img/h-vetm.webp" alt="">'}</div>`;
  const hello = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; };

  const VIEW = {
    phone: () => hero(`<div><h1>Welcome, doctor</h1><p class="sub">Sign in with your mobile number to open your farms and records.</p></div><label class="fld"><span>+91</span><input id="auP" type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="20" placeholder="Mobile number" aria-label="Mobile number" value="${esc(phone)}"></label><p class="er" role="alert"></p><button class="go7" disabled>Get code</button><p class="fine">We send a 6-digit code to check that the number is yours.</p>`),
    otp: () => hero(`<button type="button" class="aback" data-au="edit" aria-label="Back">${icon(I.back)}</button><div><h1>Enter the code</h1><p class="sub">Sent to +91 ${esc(phone.slice(0, 5))} ${esc(phone.slice(5))}</p></div>${SERVER.demo ? `<div class="demo">Demo, no SMS is sent. Your code is <b>${code}</b></div>` : ''}<div class="otp">${'<i aria-hidden="true"></i>'.repeat(6)}<input id="auO" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" aria-label="6-digit code"></div><p class="er" role="alert"></p><button class="go7" disabled>Sign in</button><div class="rw"><button type="button" class="lk7" data-au="edit">Change number</button><button type="button" class="lk7" data-au="again" disabled></button></div>`),
    make: () => `<div class="pin">${markH}<div><h1>Create a PIN</h1><p>Four digits keep farm records private on this device.</p></div>${dots()}<p class="er" role="alert"></p>${pad()}<button type="button" class="lk7" data-au="skip">Not now</button></div>`,
    again: () => `<div class="pin">${markH}<div><h1>Type it again</h1><p>So we know it is the PIN you meant.</p></div>${dots()}<p class="er" role="alert"></p>${pad()}<button type="button" class="lk7" data-au="remake">Choose another PIN</button></div>`,
    bio: () => `<div class="pin">${markH}<div><button type="button" class="glow" data-au="bioOn" aria-label="Turn on fingerprint">${icon(I.print, 1.4)}</button><h1>Open with your fingerprint</h1><p>Faster than the PIN. Your fingerprint stays in the phone.</p></div><p class="er" role="alert"></p><div class="wide7"><button type="button" class="go8" data-au="bioOn">Turn on fingerprint</button><button type="button" class="lk7" data-au="end">Use only the PIN</button></div></div>`,
    done: () => `<div class="pin"><span></span><div><div class="glow okk">${icon(I.ok, 2.4)}</div><h1>You are signed in</h1><p>${esc(vet().n || 'Welcome to FarmX Vet')}</p></div><span></span></div>`,
    lock: () => `<div class="pin">${markH}<div>${face()}<h1>${hello()}</h1><p>${esc(vet().n || '')}</p></div>${dots()}<p class="er" role="alert">Enter your PIN</p>${pad(bioOk && read('fx_lock')?.bio ? `<button type="button" data-au="bio" aria-label="Use fingerprint">${icon(I.print, 1.7).replace(/width="26" height="26"/, 'width="38" height="38"')}</button>` : '')}<button type="button" class="lk7" data-au="forgot">Forgot PIN</button></div>`,
  };
  const digits = (s) => s.replace(/\D/g, '');
  const after = {
    phone() {
      const i = $('#auP'), b = $('.go7');
      const on = () => {
        let d = digits(i.value);
        if (d.length > 10) d = d.replace(/^(0091|91|0)/, '');
        phone = d.slice(0, 10);
        if (i.value !== phone) i.value = phone;
        b.disabled = !/^[6-9]\d{9}$/.test(phone);
        say(phone.length === 10 && b.disabled ? 'Check the number. It should start with 6, 7, 8 or 9.' : '');
      };
      i.addEventListener('input', on);
      on();
      if (box.classList.contains('web')) i.focus(); // on a phone the keyboard would hide the picture
    },
    otp() {
      const i = $('#auO');
      const on = () => {
        i.value = digits(i.value).slice(0, 6);
        box.querySelectorAll('.otp i').forEach((c, n) => {
          c.textContent = i.value[n] || '';
          c.className = (i.value[n] ? 'f ' : '') + (n === Math.min(i.value.length, 5) ? 'c' : '');
        });
        $('.go7').disabled = i.value.length < 6;
        if (i.value) say('');
        if (i.value.length === 6) verify();
      };
      i.addEventListener('input', on);
      on();
      i.focus();
      let s = 30;
      const b = $('[data-au=again]');
      const count = () => {
        b.disabled = s > 0;
        b.textContent = s > 0 ? `New code in ${s} s` : 'Send a new code';
        if (s-- <= 0) clearInterval(tick);
      };
      count();
      tick = setInterval(count, 1000);
    },
    lock() {
      held();
      if (read('fx_lock')?.bio && bioOk) askBio();
    },
    done() {
      buzz(20);
      setTimeout(hide, 1100);
    },
  };
  const send = async () => {
    if (busy) return;
    busy = true;
    const b = $('.go7');
    if (b && step === 'phone') (b.disabled = true), (b.textContent = 'Sending');
    try {
      await SERVER.send(phone);
      show('otp');
    } catch {
      show('phone');
      say('The code could not be sent. Try again.');
    }
    busy = false;
  };
  /** The sign-in number prints on documents until the vet writes another one in My details. */
  const fillPhone = () => {
    const a = read('fx_auth');
    if (a && window.FX?.tools?.vet && !vet().tel) vet().tel = '+91 ' + a.phone;
  };
  let tries = 0;
  const verify = async () => {
    if (busy) return;
    busy = true;
    const good = await SERVER.check(phone, $('#auO').value).catch(() => false);
    busy = false;
    if (good) {
      code = '';
      tries = 0;
      write('fx_auth', { phone, at: Date.now() });
      fillPhone();
      return web || read('fx_lock') ? show('done') : show('make');
    }
    $('#auO').value = '';
    $('#auO').dispatchEvent(new Event('input'));
    if (++tries >= 5) {
      tries = 0;
      code = '';
      show('phone');
      return say('Too many wrong codes. Ask for a new one.', 1);
    }
    say('That code is not right. Try again.', 1);
  };

  /* ---------- PIN ---------- */
  const paint = () => {
    box.querySelectorAll('.dots i').forEach((d, n) => d.classList.toggle('on', n < pin.length));
    $('.dots')?.setAttribute('aria-label', `${pin.length} of 4 digits`);
  };
  const wrong = (t) => {
    pin = '';
    paint();
    say(t, 1);
  };
  /** After five wrong PINs the pad rests, longer each time. */
  const held = () => {
    const until = read('fx_lock')?.until || 0;
    clearInterval(tick);
    const run = () => {
      const left = Math.ceil((until - Date.now()) / 1000);
      box.querySelectorAll('.pad [data-k]').forEach((b) => (b.disabled = left > 0));
      if (left > 0) return say(`Too many wrong PINs. Try again in ${left} s`), true;
      clearInterval(tick);
      return false;
    };
    if (run()) tick = setInterval(() => run() || say('Enter your PIN'), 500);
  };
  const press = async (k) => {
    if (busy || !$('.pad') || (step === 'lock' && (read('fx_lock')?.until || 0) > Date.now())) return;
    pin = k === 'del' ? pin.slice(0, -1) : (pin + k).slice(0, 4);
    buzz(8);
    paint();
    if (pin.length < 4) return;
    busy = true;
    await new Promise((r) => setTimeout(r, 160));
    busy = false;
    if (step === 'make') {
      if (/^(\d)\1{3}$/.test(pin) || '0123456789 9876543210'.includes(pin)) return wrong('That PIN is easy to guess. Choose another.');
      first = pin;
      return show('again');
    }
    if (step === 'again') {
      if (pin !== first) return wrong('The two PINs are different. Try again.');
      const salt = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))));
      write('fx_lock', { salt, hash: await hash(pin, salt), bio: false, bad: 0 });
      first = '';
      return show(bioOk ? 'bio' : 'done');
    }
    if (step === 'lock') {
      const l = read('fx_lock');
      busy = true;
      const good = (await hash(pin, l.salt)) === l.hash;
      busy = false;
      if (good) return open();
      l.bad = (l.bad || 0) + 1;
      if (l.bad % 5 === 0) l.until = Date.now() + 30_000 * 2 ** Math.min(l.bad / 5 - 1, 6);
      write('fx_lock', l);
      wrong(`Wrong PIN. ${5 - (l.bad % 5 || 5)} tries left`);
      held();
    }
  };
  const open = () => {
    const l = read('fx_lock');
    if (l) write('fx_lock', { ...l, bad: 0, until: 0 });
    buzz(14);
    hide();
  };

  /* ---------- fingerprint ---------- */
  const askBio = async () => {
    if (bioNow) return;
    bioNow = true;
    try {
      await bio.verify({ title: 'Open FarmX Vet', subtitle: vet().n || '' });
      if (step === 'lock') open();
    } catch {
      if (step === 'lock' && !((read('fx_lock')?.until || 0) > Date.now())) say('Enter your PIN');
    }
    bioNow = false;
  };
  const setBio = async (on) => {
    if (on) await bio.verify({ title: 'Turn on fingerprint', subtitle: 'FarmX Vet' });
    write('fx_lock', { ...read('fx_lock'), bio: on });
  };

  /* ---------- Sign out: side menu of the panel, More sheet of the app ---------- */
  const ask = document.createElement('dialog');
  ask.id = 'auQ';
  ask.setAttribute('aria-labelledby', 'auQt');
  ask.innerHTML = `<i>${icon(I.out)}</i><h2 id="auQt">Sign out of FarmX Vet?</h2><p>Your records stay on this ${web ? 'computer' : 'phone'}. You need your mobile number and a code to open them again.</p><div><button type="button" class="b" data-au="stay">Stay signed in</button><button type="button" class="b p" data-au="outYes">Sign out</button></div>`;
  ask.addEventListener('click', (e) => e.target === ask && ask.close());
  (document.getElementById('phone') || document.body).append(ask);
  document.getElementById('allB').insertAdjacentHTML('afterend', `<button type="button" id="auM" data-au="out">${icon(I.out)}Sign out</button>`);
  if (web) {
    document.getElementById('th').insertAdjacentHTML('afterend', `<button type="button" id="auS" data-au="out">${icon(I.out)}Sign out</button>`);
  }
  const signOut = () => {
    document.querySelectorAll('dialog[open]').forEach((d) => d !== box && d.close());
    write('fx_auth');
    write('fx_lock');
    phone = '';
    show('phone');
  };

  /* ---------- buttons ---------- */
  const redraw = () => window.FX?.nav('vet:me');
  const ACT = {
    edit: () => show('phone'),
    again: () => send(),
    skip: () => show('done'),
    remake: () => show('make'),
    end: () => show('done'),
    bioOn: () => setBio(true).then(() => show('done'), () => say('Fingerprint was not turned on. You can try again.')),
    bio: () => askBio(),
    forgot: () => { // the number is checked again, then a new PIN is made. Records stay.
      write('fx_lock');
      write('fx_auth');
      show('phone');
      say('Sign in again to make a new PIN. Your records are safe.');
    },
    // from the Security card in My details
    setPin: () => show('make'),
    noPin: () => { write('fx_lock'); redraw(); },
    bioT: () => setBio(!read('fx_lock')?.bio).catch(() => {}).then(redraw),
    lockNow: () => show('lock'),
    out: () => ask.open || ask.showModal(),
    stay: () => ask.close(),
    outYes: () => { ask.close(); signOut(); },
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('[data-au]')?.dataset.au;
    const k = e.target.closest?.('#auth [data-k]')?.dataset.k;
    if (!a && !k) return;
    e.stopPropagation();
    k ? press(k) : ACT[a]();
  }, true);
  box.addEventListener('submit', (e) => {
    e.preventDefault();
    if ($('.go7')?.disabled) return;
    step === 'phone' ? send() : step === 'otp' && verify();
  });
  // capture and stop: the page's own shortcuts must not react behind this layer
  addEventListener('keydown', (e) => {
    if (!step) return;
    if ($('.pad') && (/^\d$/.test(e.key) || e.key === 'Backspace')) {
      e.preventDefault();
      press(e.key === 'Backspace' ? 'del' : e.key);
    }
    e.stopPropagation();
  }, true);
  // the card stays above the keyboard
  const vv = window.visualViewport;
  if (!web) vv?.addEventListener('resize', () => {
    if (!document.documentElement.classList.contains('desk') && innerHeight - vv.height > 120) box.style.setProperty('--ah', vv.height + 'px'), (box.style.top = '0'), (box.style.setProperty('inset', '0 auto auto 0', 'important'));
    else box.style.removeProperty('--ah'), box.style.removeProperty('inset');
  });

  /* ---------- when to ask ---------- */
  // signed out in one tab of the panel: the others close too
  if (web) addEventListener('storage', (e) => e.key === 'fx_auth' && (e.newValue ? step && hide() : !step && show('phone')));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) wait = Date.now();
    else if (wait && Date.now() - wait > AWAY && !step && read('fx_auth') && read('fx_lock')) show('lock');
  });
  const begin = () => {
    fillPhone();
    if (!read('fx_auth')) show('phone');
    else if (read('fx_lock')) show('lock');
  };
  const intro = document.querySelector('.itr'); // phone app: splash and the three pages come first
  const ready = Promise.resolve(bio?.check()).then((r) => (bioOk = !!r?.ok), () => {});
  if (intro && !intro.classList.contains('bye')) // it may already be over: the lock must still come
    new MutationObserver((_, o) => {
      if (!intro.classList.contains('bye')) return;
      o.disconnect();
      begin();
    }).observe(intro, { attributes: true, attributeFilter: ['class'] });
  else {
    begin(); // before the first paint
    ready.then(() => step === 'lock' && show('lock'));
  }

  window.FXAUTH = {
    /** Android back key: true when this layer used it. */
    back() {
      if (ask.open) return ask.close(), true;
      if (!step) return false;
      if (step === 'otp') show('phone');
      else if (step === 'again') show('make');
      else window.Capacitor?.Plugins?.App?.minimizeApp();
      return true;
    },
    /** The Security card in My details. */
    card() {
      const a = read('fx_auth'), l = read('fx_lock'), b = (k, t, c = '') => `<button class="b ${c}" type="button" data-au="${k}">${t}</button>`;
      if (!a) return '';
      if (web) return `<div class="card" id="auC" style="max-width:720px"><div class="ch"><h2>Account</h2></div><p class="m">Signed in with +91 ${esc(a.phone)}. Sign out when you leave a shared computer.</p><div class="act">${b('out', 'Sign out')}</div></div>`;
      return `<div class="card" id="auC" style="max-width:720px"><div class="ch"><h2>Security</h2></div><p class="m">Signed in with +91 ${esc(a.phone)}. ${l ? `PIN lock is on${l.bio ? ', with fingerprint' : ''}. It asks when the app opens and after one minute away.` : 'PIN lock is off, so anyone with this device can open your records.'}</p><div class="act">${l ? b('lockNow', 'Lock now', 'p') + b('setPin', 'Change PIN') + (bioOk ? b('bioT', l.bio ? 'Turn off fingerprint' : 'Turn on fingerprint') : '') + b('noPin', 'Turn off PIN') : b('setPin', 'Turn on PIN lock', 'p')}${b('out', 'Sign out')}</div></div>`;
    },
  };
})();
