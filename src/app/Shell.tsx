import { Fragment, type ReactNode, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';

import { REQUESTS, VET } from '@/vetcore/cases/sample';
import * as C from '@/vetcore/cases/store';
import { dayDate, todayIso } from '@/vetcore/dates';
import * as V from '@/vetcore/vaccine/store';
import { Avatar, Btn, Icon, IconBtn, type IconName, Item, SampleTag, SearchIn, T, useTitle } from '@/vetkit';

const NEXT: [IconName, string][] = [
  ['Inbox', 'Requests'],
  ['Video', 'Consultations'],
  ['CalendarDays', 'Calendar'],
  ['Tablet', 'Prescriptions'],
  ['ShieldCheck', 'Disinfection'],
  ['ChartNoAxesColumn', 'My metrics'],
  ['IndianRupee', 'Fees and hours'],
];

/** Farms, reports and schedules, found from any page. */
function Find() {
  const go = useNavigate();
  const [q, setQ] = useState('');
  C.caseStore.use();
  V.vaxStore.use();
  const hit = (...t: string[]) => t.join(' ').toLowerCase().includes(q.trim().toLowerCase());
  const rows: [IconName, string, string, string][] = q.trim()
    ? [
        ...REQUESTS.filter((r) => hit(r.farm, r.shed, r.owner)).map((r): [IconName, string, string, string] => ['Inbox', `${r.farm} · ${r.shed}`, 'Farm visit request', `/cases/request/${r.id}`]),
        ...C.caseStore.s.cases.filter((c) => hit(c.id, C.requestOf(c.req).farm)).map((c): [IconName, string, string, string] => ['ClipboardList', c.id, `Case report · ${C.requestOf(c.req).farm}`, `/cases/${c.id}`]),
        ...V.vaxStore.s.list.filter((s) => hit(s.kyc.farm, s.flock.shed, s.link?.id ?? '')).map((s): [IconName, string, string, string] => ['Syringe', `${s.kyc.farm} · ${s.flock.shed}`, `Vaccination schedule · ${s.flock.breed}`, `/vaccination/${s.id}`]),
      ].slice(0, 8)
    : [];
  return (
    <div className="grow" style={{ position: 'relative' }} onKeyDown={(e) => e.key === 'Escape' && setQ('')}>
      <SearchIn v={q} onChange={setQ} ph="Search farms, reports and schedules" />
      {q.trim() ? (
        <div className="results">
          {rows.map(([icon, t, sub, to]) => (
            <Item
              key={to}
              flat
              icon={icon}
              title={t}
              sub={sub}
              onPress={() => {
                setQ('');
                go(to);
              }}
            />
          ))}
          {rows.length ? null : <T k="s">Nothing found.</T>}
        </div>
      ) : null}
    </div>
  );
}

export function Shell() {
  const [menu, setMenu] = useState(false);
  const [dark, setDark] = useState(document.documentElement.classList.contains('dark'));
  const { pathname } = useLocation();
  C.caseStore.use();
  V.vaxStore.use();
  useEffect(() => {
    setMenu(false);
    window.scrollTo(0, 0);
  }, [pathname]);
  const flip = () => {
    document.documentElement.classList.toggle('dark', !dark);
    localStorage.setItem('farmx-vet-theme', dark ? 'light' : 'dark');
    setDark(!dark);
  };
  const link = (to: string, icon: IconName, t: string, count = 0) => (
    <NavLink to={to} end={to === '/'} className={({ isActive }) => (isActive ? 'on' : '')}>
      <Icon n={icon} />
      {t}
      {count ? <span className="count">{count}</span> : null}
    </NavLink>
  );
  const late = V.dueSoon().filter((x) => x.n <= 0).length;
  return (
    <div className="app">
      <nav className={menu ? 'nav open' : 'nav'} aria-label="Main">
        <Link to="/" className="brand" style={{ padding: '6px 8px 16px' }}>
          <span>fx</span>FarmX Vet
        </Link>
        {link('/', 'LayoutDashboard', 'Dashboard')}
        {link('/cases', 'ClipboardList', 'Case reports', REQUESTS.length)}
        {link('/vaccination', 'Syringe', 'Vaccination', late)}
        {link('/feed', 'FlaskConical', 'Feed lab')}
        <div className="nav-title">Coming next</div>
        {NEXT.map(([icon, t]) => (
          <span key={t} className="off">
            <Icon n={icon} />
            {t}
          </span>
        ))}
        <div className="nav-card">
          <SampleTag />
          <T k="s">This panel shows the design on sample data. Nothing is sent to a farmer or a lab.</T>
        </div>
        <div className="row" style={{ gap: 10, padding: '4px 8px' }}>
          <Avatar t="P Rama" />
          <div>
            <T k="b">{VET.name}</T>
            <T k="xs">Sample profile</T>
          </div>
        </div>
      </nav>
      <main className="main" onClick={() => menu && setMenu(false)}>
        <div className="top">
          <div className="menu-btn">
            <IconBtn n="Menu" label="Menu" onPress={() => setTimeout(() => setMenu(true))} />
          </div>
          <Find />
          <IconBtn n={dark ? 'Sun' : 'Moon'} label={dark ? 'Light theme' : 'Dark theme'} onPress={flip} />
          <div className="pillbox">
            <Icon n="CalendarDays" size={16} />
            {dayDate(todayIso())}
          </div>
        </div>
        <Outlet />
      </main>
    </div>
  );
}

export function Head({ crumbs, title, sub, right }: { crumbs?: [string, string?][]; title: string; sub?: string; right?: ReactNode }) {
  useTitle(title);
  return (
    <>
      {crumbs ? (
        <div className="crumbs">
          {crumbs.map(([t, to], i) => (
            <Fragment key={t}>
              {i ? <Icon n="ChevronRight" size={13} /> : null}
              {to ? <Link to={to}>{t}</Link> : <span>{t}</span>}
            </Fragment>
          ))}
        </div>
      ) : null}
      <header className="head">
        <div className="col" style={{ gap: 3 }}>
          <T k="h1">{title}</T>
          {sub ? <T k="s">{sub}</T> : null}
        </div>
        <div className="row wrap" style={{ gap: 8 }}>{right}</div>
      </header>
    </>
  );
}
export function Tabs({ v, opts, onChange }: { v: string; opts: readonly (readonly [string, string])[]; onChange: (v: string) => void }) {
  return (
    <div className="tabs" role="tablist">
      {opts.map(([k, t]) => (
        <button key={k} type="button" role="tab" aria-selected={k === v} className={k === v ? 'on' : ''} onClick={() => onChange(k)}>
          {t}
        </button>
      ))}
    </div>
  );
}
/** What goes on paper when the vet prints or saves a PDF. It is hidden on screen. */
export const Paper = ({ children }: { children: ReactNode }) => createPortal(<div className="print-only">{children}</div>, document.body);
export const Lost = ({ t, to }: { t: string; to: string }) => {
  const go = useNavigate();
  return (
    <div className="card">
      <T k="h2">{t}</T>
      <T k="s">It may have been deleted, or was made on another device.</T>
      <div style={{ marginTop: 12 }}>
        <Btn t="Back to the list" onPress={() => go(to)} />
      </div>
    </div>
  );
};
