import { Fragment, type ReactNode, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router';

import { VET } from '@/vetcore/cases/sample';
import { Avatar, Btn, Icon, type IconName, Row, T, type Tone, useTitle } from '@/vetkit';

import { profile } from './profile';

export function Head({ crumbs, title, sub, right, tab = title }: { tab?: string; crumbs?: [string, string?][]; title: string; sub?: string; right?: ReactNode }) {
  useTitle(tab);
  return (
    <>
      {crumbs ? (
        <nav className="crumbs" aria-label="Breadcrumb">
          {crumbs.map(([t, to], i) => (
            <Fragment key={t}>
              {i ? <Icon n="ChevronRight" size={13} /> : null}
              {to ? <Link to={to}>{t}</Link> : <span>{t}</span>}
            </Fragment>
          ))}
        </nav>
      ) : null}
      <header className="head">
        <div className="col" style={{ gap: 2 }}>
          <T k="h1">{title}</T>
          {sub ? <T k="s">{sub}</T> : null}
        </div>
        {right ? <div className="row wrap" style={{ gap: 8 }}>{right}</div> : null}
      </header>
    </>
  );
}

export function Tabs({ v, opts, onChange }: { v: string; opts: readonly (readonly [string, string, number?])[]; onChange: (v: string) => void }) {
  return (
    <div className="tabs" role="tablist">
      {opts.map(([k, t, n]) => (
        <button key={k} type="button" role="tab" aria-selected={k === v} className={k === v ? 'on' : ''} onClick={() => onChange(k)}>
          {t}
          {n === undefined ? null : <span>{n}</span>}
        </button>
      ))}
    </div>
  );
}

export interface Step {
  id: string;
  mark: string;
  name: string;
  value: string;
  done: boolean;
}
/** The parts of a long form, always in view: where the vet is and what is still open. */
export function Steps({ v, steps, onChange }: { v: string; steps: Step[]; onChange: (id: string) => void }) {
  const at = useRef<HTMLButtonElement>(null);
  // On a narrow screen the row scrolls, so the open step is brought into view.
  useEffect(() => {
    const row = at.current?.closest('ol');
    if (row && at.current) row.scrollLeft = at.current.offsetLeft - row.offsetLeft - 40;
  }, [v]);
  return (
    <ol className="steps">
      {steps.map((s) => (
        <li key={s.id}>
          <button type="button" ref={s.id === v ? at : undefined} className={`${s.id === v ? 'on' : ''} ${s.done ? 'done' : ''}`} aria-current={s.id === v ? 'step' : undefined} onClick={() => onChange(s.id)}>
            <i>{s.done && s.id !== v ? <Icon n="Check" size={14} /> : s.mark}</i>
            <span>
              <b>{s.name}</b>
              <small>{s.value}</small>
            </span>
          </button>
        </li>
      ))}
    </ol>
  );
}

export interface DataCol<R> {
  t: string;
  cell: (r: R) => ReactNode;
  /** What the column sorts by; without it the heading is plain text. */
  by?: (r: R) => string | number;
  /** On a phone: a line of its own, or pushed to the right end. */
  fit?: 'wide' | 'end';
}
/** A sortable table whose rows open a page. The first cell carries the link. */
export function Data<R>({ cols, rows, id, to, empty }: { cols: DataCol<R>[]; rows: R[]; id: (r: R) => string; to?: (r: R) => string | undefined; empty: ReactNode }) {
  const [sort, setSort] = useState<[number, 1 | -1] | null>(null);
  const by = sort && cols[sort[0]].by;
  const shown = by
    ? [...rows].sort((a, b) => {
        const [x, y] = [by(a), by(b)];
        return (x < y ? -1 : x > y ? 1 : 0) * sort[1];
      })
    : rows;
  if (!rows.length) return <>{empty}</>;
  return (
    <div className="data">
      <div className="table">
        <table>
          <thead>
            <tr>
              {cols.map((c, i) => (
                <th key={c.t} aria-sort={sort?.[0] === i ? (sort[1] === 1 ? 'ascending' : 'descending') : undefined}>
                  {c.by ? (
                    <button type="button" onClick={() => setSort(sort?.[0] === i ? (sort[1] === 1 ? [i, -1] : null) : [i, 1])}>
                      {c.t}
                      {sort?.[0] === i ? <Icon n={sort[1] === 1 ? 'ArrowUp' : 'ArrowDown'} size={12} /> : null}
                    </button>
                  ) : (
                    c.t
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => {
              const link = to?.(r);
              return (
                <tr key={id(r)} className={link ? 'go' : undefined}>
                  {cols.map((c, i) => (
                    <td key={c.t} className={i ? c.fit : 'first'}>
                      {!i && link ? <Link to={link}>{c.cell(r)}</Link> : c.cell(r)}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
/** A name with a quieter line under it, for table cells. */
export const Two = ({ a, b }: { a: string; b: string }) => (
  <>
    <div>{a}</div>
    <T k="xs">{b}</T>
  </>
);

export const FarmCell = ({ farm, sub }: { farm: string; sub: string }) => (
  <Row gap={11}>
    <Avatar t={farm} />
    <span>
      <Two a={farm} b={sub} />
    </span>
  </Row>
);

export const Kpi = ({ icon, tone, label, value, foot, to }: { icon: IconName; tone: Tone; label: string; value: number; foot: string; to: string }) => (
  <Link to={to} className="stat link kpi">
    <T k="s">{label}</T>
    <span className="badge" style={{ background: `var(--${tone}-bg)`, color: `var(--${tone})` }}>
      <Icon n={icon} />
    </span>
    <T k="big">{value}</T>
    <span className="kpi-foot">
      <T k="xs">{foot}</T>
      <Icon n="ArrowRight" size={14} c="mut" />
    </span>
  </Link>
);

/** What goes on paper when the vet prints or saves a PDF. It is hidden on screen. */
export const Paper = ({ children }: { children: ReactNode }) => createPortal(<div className="print-only">{children}</div>, document.body);
export const Lost = ({ t, to }: { t: string; to: string }) => {
  const go = useNavigate();
  return (
    <div className="card" style={{ gap: 4 }}>
      <T k="h2">{t}</T>
      <T k="s">It may have been deleted, or was made on another device.</T>
      <div style={{ marginTop: 12 }}>
        <Btn t="Back to the list" onPress={() => go(to)} />
      </div>
    </div>
  );
};

/** The vet's photo, or initials until there is one. */
export const Face = ({ big }: { big?: boolean }) => {
  const { photo } = profile.use();
  const initials = VET.name.replace(/^Dr\.?\s+/, '').split(' ').slice(0, 2).map((w) => w[0]).join('');
  return (
    <span className={big ? 'avatar face big' : 'avatar face'} aria-hidden>
      {photo ? <img src={photo} alt="" /> : initials}
    </span>
  );
};
