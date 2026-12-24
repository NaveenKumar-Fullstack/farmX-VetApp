import { type ReactNode, useEffect, useId, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';

import { REQUESTS, VET } from '@/vetcore/cases/sample';
import * as C from '@/vetcore/cases/store';
import * as V from '@/vetcore/vaccine/store';
import { Badge, Icon, IconBtn, type IconName, SampleTag, T, type Tone } from '@/vetkit';

import { Find } from './Find';
import { Face } from './parts';
import { isDark, setPrefs, usePrefs } from './prefs';

const NEXT: [IconName, string][] = [
  ['Inbox', 'Requests'],
  ['Video', 'Consultations'],
  ['CalendarDays', 'Calendar'],
  ['Tablet', 'Prescriptions'],
  ['ShieldCheck', 'Disinfection'],
  ['ChartNoAxesColumn', 'My metrics'],
  ['IndianRupee', 'Fees and hours'],
];

/** The FarmX app icon, as on the other panels. */
const Logo = () => {
  const id = useId();
  return (
    <svg viewBox="0 0 120 120" aria-hidden>
      <defs>
        <radialGradient id={id} cx="0.5" cy="0.22" r="0.9">
          <stop offset="0" stopColor="#ff9a48" />
          <stop offset="0.55" stopColor="#f86a2a" />
          <stop offset="1" stopColor="#e9461a" />
        </radialGradient>
      </defs>
      <rect width="120" height="120" rx="28" fill={`url(#${id})`} />
      <text x="60" y="72" textAnchor="middle" fontFamily="Inter, 'Segoe UI', Arial, sans-serif" fontSize="33" fontWeight="800" letterSpacing="-0.5" fill="#fff">
        FarmX
      </text>
    </svg>
  );
};

/** A button with a box under it. It closes on a choice, a click outside, or Escape. */
function Menu({ button, slim, children }: { button: (open: boolean, flip: () => void) => ReactNode; slim?: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      box.current?.querySelector('button')?.focus();
    };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);
  return (
    <div className={slim ? 'menu' : 'menu stretch'} ref={box}>
      {button(open, () => setOpen(!open))}
      {open ? (
        <div className={slim ? 'menu-box slim' : 'menu-box'} onClick={(e) => (e.target as Element).closest('a') && setOpen(false)}>
          {children}
        </div>
      ) : null}
    </div>
  );
}

/** What needs the vet now, worked out from the visits, schedules and reports. */
function Alerts() {
  const rows: [IconName, Tone, string, string, string][] = [
    ...REQUESTS.filter((r) => r.urgent).map((r): [IconName, Tone, string, string, string] => ['AlertTriangle', 'red', `Urgent visit: ${r.farm}`, `${r.shed} · ${r.flag} · ${r.visit}`, `/cases/request/${r.id}`]),
    ...V.dueSoon().filter((x) => x.n <= 0).map(({ s, r, n }): [IconName, Tone, string, string, string] => ['Syringe', n < 0 ? 'red' : 'amb', V.vaxName(r), `${s.kyc.farm} · ${V.stateOf(s, r).t}`, `/vaccination/${s.id}`]),
    ...C.caseStore.s.cases.filter((c) => !c.signed && !C.blockers(c).length).map((c): [IconName, Tone, string, string, string] => ['PenLine', 'blu', 'Report ready to sign', `${C.requestOf(c.req).farm} · ${c.id}`, `/cases/${c.id}/H`]),
  ];
  return (
    <Menu
      button={(open, flip) => (
        <button type="button" className={open ? 'icon-btn on' : 'icon-btn'} aria-label={`Alerts, ${rows.length}`} aria-expanded={open} title="Alerts" onClick={flip}>
          <Icon n="Bell" />
          {rows.length ? <span className="dot">{rows.length}</span> : null}
        </button>
      )}
    >
      <div className="menu-head">
        <T k="h3">Needs your attention</T>
      </div>
      {rows.slice(0, 6).map(([icon, tone, t, sub, to]) => (
        <Link key={t + sub} to={to} className="menu-row">
          <Badge n={icon} tone={tone} />
          <span className="grow">
            <T k="b">{t}</T>
            <T k="xs">{sub}</T>
          </span>
        </Link>
      ))}
      {rows.length ? null : <div className="empty"><T k="s">You are all caught up.</T></div>}
    </Menu>
  );
}

export function Shell() {
  const [menu, setMenu] = useState(false);
  const [find, setFind] = useState(false);
  const [soon, setSoon] = useState(false);
  const prefs = usePrefs();
  const dark = isDark(prefs);
  const small = prefs.rail === 'small';
  const { pathname } = useLocation();
  C.caseStore.use();
  V.vaxStore.use();
  useEffect(() => {
    setMenu(false);
    window.scrollTo(0, 0);
  }, [pathname]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setFind((x) => !x);
      } else if (e.key === 'Escape') setMenu(false);
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, []);
  const link = (to: string, icon: IconName, t: string, count = 0) => (
    <NavLink to={to} end={to === '/'} title={small ? t : undefined} className={({ isActive }) => (isActive ? 'nav-link on' : 'nav-link')}>
      <Icon n={icon} size={19} />
      <span className="word">{t}</span>
      {count ? <span className="count">{count}</span> : null}
    </NavLink>
  );
  return (
    <div className="app">
      <nav className={menu ? 'nav open' : 'nav'} aria-label="Main">
        <Link to="/" className="brand" aria-label="FarmX Vet, dashboard">
          <Logo />
          <span className="word">
            <b>FarmX</b>
            <small>Vet panel</small>
          </span>
        </Link>
        <div className="nav-scroll">
          {link('/', 'LayoutDashboard', 'Dashboard')}
          <div className="nav-title">Clinical work</div>
          {link('/cases', 'ClipboardList', 'Case reports', REQUESTS.length)}
          {link('/vaccination', 'Syringe', 'Vaccination', V.dueSoon().filter((x) => x.n <= 0).length)}
          <div className="nav-title">Nutrition</div>
          {link('/feed', 'FlaskConical', 'Feed lab')}
          <button type="button" className="nav-title" aria-expanded={soon} onClick={() => setSoon(!soon)}>
            Coming next
            <Icon n="ChevronDown" size={15} />
          </button>
          {soon
            ? NEXT.map(([icon, t]) => (
                <span key={t} className="nav-link off soon">
                  <Icon n={icon} size={19} />
                  {t}
                </span>
              ))
            : null}
        </div>
        <div className="nav-foot">{link('/settings', 'Settings', 'Settings')}</div>
      </nav>
      {menu ? <button type="button" className="shade" aria-label="Close menu" onClick={() => setMenu(false)} /> : null}
      <div className="body">
        <header className="topbar">
          <div className="menu-btn">
            <IconBtn n="Menu" label="Menu" onPress={() => setMenu(true)} />
          </div>
          <div className="rail-btn">
            <IconBtn n="PanelLeft" label={small ? 'Open the sidebar' : 'Make the sidebar smaller'} onPress={() => setPrefs({ rail: small ? 'open' : 'small' })} />
          </div>
          <button type="button" className="find-btn" onClick={() => setFind(true)}>
            <Icon n="Search" size={16} />
            <span className="grow cut">Search farms, reports, schedules</span>
            <kbd>Ctrl K</kbd>
          </button>
          <Link to="/settings/data" className="sample" title="This panel shows the design on sample data. Nothing is sent to a farmer or a lab.">
            <SampleTag />
          </Link>
          <IconBtn n={dark ? 'Sun' : 'Moon'} label={dark ? 'Light theme' : 'Dark theme'} onPress={() => setPrefs({ mode: dark ? 'light' : 'dark' })} />
          <Alerts />
          <Menu
            slim
            button={(open, flip) => (
              <button type="button" className="me" aria-expanded={open} aria-label="Your account" onClick={flip}>
                <Face />
                <span className="word">
                  <T k="b">{VET.name}</T>
                  <T k="xs">{VET.degree}</T>
                </span>
              </button>
            )}
          >
            <Link to="/profile" className="menu-me">
              <Face />
              <span className="grow">
                <T k="b">{VET.name}</T>
                <T k="xs">{VET.degree}</T>
                <span className="menu-more">View profile</span>
              </span>
            </Link>
            {(
              [
                ['Palette', 'Appearance', 'appearance'],
                ['Database', 'Data on this device', 'data'],
                ['Keyboard', 'Keyboard shortcuts', 'keys'],
              ] as [IconName, string, string][]
            ).map(([icon, t, to]) => (
              <Link key={to} to={`/settings/${to}`} className="menu-row">
                <Icon n={icon} />
                {t}
              </Link>
            ))}
          </Menu>
        </header>
        <main className="main">
          <Outlet />
        </main>
      </div>
      <Find open={find} onOpen={setFind} />
    </div>
  );
}
