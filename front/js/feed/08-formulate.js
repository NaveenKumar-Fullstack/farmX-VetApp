  /* ===== FORMULATE ===== */
  const F = () => D.forms[U.f] || ((U.f = 0), D.forms[0]);
  A.openf = (i) => {
    U.f = +i;
    U.p = 'form';
  };
  A.openfl = (i) => {
    U.fl = +i;
    U.p = 'flock';
  };
  A.ro = (j) => {
    U.ro = U.ro === +j ? null : +j;
  };
  const LOCK = (f) => f.status === 'Approved';
  function edited(f, m) {
    f.at = Date.now();
    if (LOCK(f)) {
      f.status = 'Draft';
      log(`${f.name}: changed after approval, back to draft`);
    }
    if (f.res) f.opt = 1;
    if (m !== 0) f.res = null;
  }
