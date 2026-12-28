  /* ---------- signing ---------- */
  let M = 'face',
    pin = '',
    bad = 0,
    busy = 0;
  let otp = '';
  const PIN = '2580';
  const NP2 = () => (M === 'otp' ? 6 : 4);
  function signH() {
    const r = D(),
      f = farm(r.farm),
      head = `<p style="margin-bottom:16px"><b>${esc(r.no)}</b> for ${esc(f.n)}, ${f.sh}. ${r.k === 'rx' ? `${r.items.length} product${r.items.length > 1 ? 's' : ''}. ${validT(r)}.` : r.k === 'vx' ? `${r.items.length} vaccines.` : esc(r.dx) + '.'}</p><div class="seg" role="group" aria-label="How to sign">${[
        ['face', 'Face ID'],
        ['finger', 'Fingerprint'],
        ['pin', 'PIN'],
        ['otp', 'OTP'],
      ]
        .map(([k, t]) => `<button data-a="sm:${k}" aria-pressed="${M === k}">${t}</button>`)
        .join('')}</div>`;
    const face = `<button class="scan" id="sc" data-a="scan" aria-label="Scan face and sign"><svg viewBox="0 0 120 120"><g class="fr"><path d="M12 34V24a12 12 0 0 1 12-12h10M86 12h10a12 12 0 0 1 12 12v10M108 86v10a12 12 0 0 1-12 12H86M34 108H24a12 12 0 0 1-12-12V86"/><path d="M43 45v8M77 45v8M61 45v20h-6M42 78c9 10 27 10 36 0"/></g><path class="sl" d="M18 60h84"/></svg></button><p><b id="sm">Tap to scan your face</b></p>`;
    const fp = [
      'M60 18c-23 0-38 17-38 38 0 8 0 15-3 22',
      'M98 56c0-15-7-27-19-33',
      'M98 56c0 14-1 24-4 36',
      'M34 90c3-9 3-20 3-33 0-13 10-23 23-23s23 10 23 23c0 17-1 31-6 43',
      'M48 100c4-12 4-27 4-42 0-5 3-9 8-9s8 4 8 9c0 17-1 32-6 47',
    ];
    const finger = `<button class="scan" id="sc" data-hold aria-label="Hold to sign with fingerprint"><svg viewBox="0 0 120 120">${fp.map((d) => `<path class="pt" d="${d}"/>`).join('')}${fp.map((d) => `<path class="pp" pathLength="100" d="${d}"/>`).join('')}</svg></button><p><b id="sm">Press and hold to sign</b></p>`;
    const pinH = `<p><b>${M === 'otp' ? 'Enter the 6-digit code' : 'Enter your 4-digit PIN'}</b></p><div class="dots" id="dt" role="img" aria-label="${pin.length} of ${NP2()} digits entered">${[...Array(NP2()).keys()].map((i) => `<i class="${i < pin.length ? 'on' : ''}"></i>`).join('')}</div><div class="kp">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, 'del'].map((k) => (k === '' ? '<span></span>' : `<button data-a="key:${k}" ${k === 'del' ? 'aria-label="Delete digit"' : ''} ${bad >= 5 ? 'disabled' : ''}>${k === 'del' ? '⌫' : k}</button>`)).join('')}</div>`;
    return `<div class="sg">${head}${{ face, finger, pin: pinH, otp: pinH }[M]}<p class="er" id="se" role="alert">${bad && (M === 'pin' || M === 'otp') ? (bad >= 5 ? 'Locked. Use Face ID or fingerprint.' : `That is not right. ${5 - bad} tries left.`) : ''}</p><p class="hint">Preview only: no face or fingerprint is read and no SMS is sent.${M === 'pin' ? ' The preview PIN is ' + PIN + '.' : M === 'otp' ? ' The preview code is ' + otp + '.' : ''}</p></div>`;
  }
  const dlg = $('dlg');
  function openSign() {
    pin = '';
    if (!M || M === 'otp') M = 'face';
    busy = 0;
    $('toast').hidden = true;
    $('dT').textContent = { rx: 'Sign prescription', vx: 'Approve schedule', cr: 'Sign case report' }[D().k];
    $('dX').textContent = 'Cancel';
    $('dB').innerHTML = signH();
    if (!dlg.open) dlg.showModal();
  }
  function doneSign(m) {
    const r = D();
    if (!r || r.sign || !clear(r)) return;
    r.f0 = r.k === 'cr' ? { ...cf(r) } : r.k === 'rx' ? (({ w, fd, birds }) => ({ w, fd, birds }))(farm(r.farm)) : null;
    r.sign = { at: Date.now(), m };
    U.tab = 'msg';
    U.top = 1;
    U.v = 'send';
    const s = $('sc');
    const go = () => {
      dlg.close();
      render();
      toast(r.k === 'vx' ? 'Schedule approved' : KT[r.k][0] + ' signed');
    };
    if (s) {
      s.classList.remove('on');
      s.classList.add('ok');
      $('sm').textContent = 'Signed';
      setTimeout(go, 550);
    } else go();
  }
  function scan(m) {
    if (busy) return;
    busy = setTimeout(() => {
      busy = 0;
      doneSign(m);
    }, 1200);
    $('sc').classList.add('on');
    $('sm').textContent = m === 'Face ID' ? 'Scanning' : 'Keep holding';
  }
  function stopHold() {
    if (!busy || M !== 'finger') return;
    clearTimeout(busy);
    busy = 0;
    $('sc')?.classList.remove('on');
    if ($('sm')) $('sm').textContent = 'Held too briefly. Press and hold again';
  }
  on$(dlg, 'pointerdown', (e) => {
    if (e.target.closest('[data-hold]')) {
      e.preventDefault();
      scan('fingerprint');
    }
  });
  for (const x of ['pointerup', 'pointercancel']) addEventListener(x, stopHold);
  on$(dlg, 'contextmenu', (e) => {
    if (e.target.closest('[data-hold]')) e.preventDefault();
  });
  on$(dlg, 'close', () => {
    clearTimeout(busy);
    busy = 0;
    pin = '';
  });
  on$(dlg, 'keydown', (e) => {
    if (e.target.closest('[data-hold]') && (e.key === ' ' || e.key === 'Enter') && !e.repeat) {
      e.preventDefault();
      scan('fingerprint');
    } else if ((M === 'pin' || M === 'otp') && $('dt') && /^\d$/.test(e.key)) A.key(e.key);
    else if ((M === 'pin' || M === 'otp') && $('dt') && e.key === 'Backspace') A.key('del');
  });
  on$(dlg, 'keyup', (e) => {
    if (e.key === ' ' || e.key === 'Enter') stopHold();
  });

