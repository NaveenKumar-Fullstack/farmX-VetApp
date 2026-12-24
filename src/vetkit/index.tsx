import * as Dialog from '@radix-ui/react-dialog';
import React, { useEffect, useId, useRef, useState } from 'react';

import { INK, type Ink, type Tone, TONE } from './colors';
import * as Icons from './icons';

/** The same parts as src/vetkit in the vet app, made of HTML. Both draw the views in src/vetviews. */
export const wide: boolean = true;
export type { Ink, Tone } from './colors';
export type IconName = keyof typeof Icons;
type Kids = { children?: React.ReactNode };

/** The colours as CSS variables, once for light and once for dark. */
const vars = (i: 0 | 1) =>
  [
    ...Object.entries(INK).map(([k, v]) => `--${k}:${v[i]}`),
    ...Object.entries(TONE).flatMap(([k, v]) => [`--${k}:${v.fg[i]}`, `--${k}-bg:${v.bg[i]}`]),
  ].join(';');
export const themeCss = `:root{${vars(0)}}:root.dark{${vars(1)}}`;
const cx = (...c: (string | false | undefined | null)[]) => c.filter(Boolean).join(' ');
const css = (o: Record<string, string | number>) => o as React.CSSProperties;

const col = { c: (k: Ink): string => `var(--${k})`, bg: (k: Tone): string => `var(--${k}-bg)` };
export const useCol = () => col;

export const Svg: React.FC<Kids & { width: number | string; height: number | string; viewBox: string; preserveAspectRatio?: string; accessibilityLabel?: string }> = ({ accessibilityLabel, children, ...p }) => (
  <svg {...p} className="svg" role={accessibilityLabel ? 'img' : undefined} aria-label={accessibilityLabel} aria-hidden={!accessibilityLabel}>
    {children}
  </svg>
);
export const Path: React.FC<React.SVGProps<SVGPathElement>> = (p) => <path vectorEffect="non-scaling-stroke" {...p} />;
export const Line: React.FC<React.SVGProps<SVGLineElement>> = (p) => <line vectorEffect="non-scaling-stroke" {...p} />;
/** A dot drawn as a round line end, so it stays round when the chart is stretched. */
export const Circle: React.FC<{ cx: number; cy: number; r: number; fill: string }> = (p) => (
  <path d={`M${p.cx} ${p.cy}h.01`} stroke={p.fill} strokeWidth={p.r * 2} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
);
export const Icon: React.FC<{ n: IconName; size?: number; c?: Ink }> = ({ n, size = 18, c }) => {
  const I = Icons[n];
  return <I size={size} color={c ? `var(--${c})` : undefined} strokeWidth={1.8} aria-hidden className="icon" />;
};

type TextKind = 'h1' | 'h2' | 'h3' | 'big' | 'b' | 'p' | 's' | 'xs';
export const T: React.FC<Kids & { k?: TextKind; c?: Ink; right?: boolean; center?: boolean; lines?: number; strike?: boolean }> = ({ children, k = 'p', c, right, center, lines, strike }) => {
  const Tag = k === 'h1' || k === 'h2' || k === 'h3' ? k : 'div';
  return (
    <Tag className={cx('t', `t-${k}`, right && 'right', center && 'center', lines === 1 && 'cut', strike && 'strike')} style={c ? { color: `var(--${c})` } : undefined}>
      {children}
    </Tag>
  );
};
export const Row: React.FC<Kids & { gap?: number; wrap?: boolean; top?: boolean; between?: boolean; end?: boolean }> = ({ children, gap = 8, wrap, top, between, end }) => (
  <div className={cx('row', wrap && 'wrap', top && 'top', between && 'between', end && 'end')} style={{ gap }}>
    {children}
  </div>
);
export const Col: React.FC<Kids & { gap?: number }> = ({ children, gap = 10 }) => (
  <div className="col" style={{ gap }}>
    {children}
  </div>
);
export const Grow: React.FC<Kids & { gap?: number }> = ({ children, gap = 2 }) => (
  <div className="col grow" style={{ gap }}>
    {children}
  </div>
);
export const Grid: React.FC<Kids & { cols?: number; wide?: number; gap?: number }> = ({ children, cols = 2, wide: w = cols, gap = 10 }) => (
  <div className="grid" style={css({ '--c': cols, '--w': w, gap })}>
    {children}
  </div>
);
export const Fix: React.FC<Kids & { w: number }> = ({ w, children }) => <div style={{ width: w, flex: 'none' }}>{children}</div>;
export const Split: React.FC<{ main: React.ReactNode; side: React.ReactNode; even?: boolean }> = ({ main, side, even }) => (
  <div className={cx('split', even && 'even')}>
    <div className="col">{main}</div>
    <div className="col">{side}</div>
  </div>
);
export const Sep: React.FC = () => <div className="sep" />;
export const Press: React.FC<Kids & { onPress?: () => void; label: string }> = ({ children, onPress, label }) => (
  <button type="button" className="press" aria-label={label} onClick={onPress}>
    {children}
  </button>
);
const toneCss = (t: Tone) => ({ background: `var(--${t}-bg)`, color: `var(--${t})` });
export const Pill: React.FC<{ t: string; tone?: Tone; icon?: IconName }> = ({ t, tone = 'gry', icon }) => (
  <span className="pill" style={toneCss(tone)}>
    {icon ? <Icon n={icon} size={12} /> : null}
    {t}
  </span>
);
export const Card: React.FC<Kids & { L?: string; title?: string; sub?: string; right?: React.ReactNode; dash?: boolean; tone?: Tone; gap?: number }> = ({ L, title, sub, right, dash, tone, gap = 12, children }) => (
  <section className={cx('card', dash && 'dash')} style={{ gap, ...(tone ? { borderColor: `var(--${tone})` } : null) }}>
    {title ? (
      <div className="row" style={{ gap: 10 }}>
        {L ? <span className="letter">{L}</span> : null}
        <Grow>
          <T k="h2">{title}</T>
          {sub ? <T k="s">{sub}</T> : null}
        </Grow>
        {right}
      </div>
    ) : null}
    {children}
  </section>
);
export const Panel: React.FC<Kids & { title?: string; right?: React.ReactNode }> = ({ title, right, children }) => (
  <div className="panel">
    {title ? (
      <Row between>
        <T k="h3">{title}</T>
        {right}
      </Row>
    ) : null}
    {children}
  </div>
);

export type BtnKind = 'pri' | 'dk' | 'ol' | 'gh' | 'red';
export const Btn: React.FC<{ t: string; kind?: BtnKind; icon?: IconName; sm?: boolean; full?: boolean; disabled?: boolean; busy?: boolean; onPress: () => void }> = ({ t, kind = 'ol', icon, sm, full, disabled, busy, onPress }) => (
  <button type="button" className={cx('btn', kind, sm && 'sm', full && 'grow')} disabled={disabled || busy} aria-busy={busy} onClick={onPress}>
    {busy ? <span className="spin" /> : icon ? <Icon n={icon} size={sm ? 14 : 16} /> : null}
    <span className="cut">{t}</span>
  </button>
);
export const IconBtn: React.FC<{ n: IconName; label: string; onPress: () => void; on?: boolean; c?: Ink }> = ({ n, label, onPress, on, c }) => (
  <button type="button" className={cx('icon-btn', on && 'on')} aria-label={label} title={label} onClick={onPress}>
    <Icon n={n} size={17} c={c} />
  </button>
);
export const Chip: React.FC<{ t: string; on?: boolean; disabled?: boolean; onPress: () => void }> = ({ t, on, disabled, onPress }) => (
  <button type="button" className={cx('chip', on && 'on')} aria-pressed={!!on} disabled={disabled} onClick={onPress}>
    {t}
  </button>
);
export const Chips: React.FC<Kids & { scroll?: boolean }> = ({ children }) => <div className="row wrap" style={{ gap: 8 }}>{children}</div>;
export const Seg: React.FC<{ v: string; opts: readonly (readonly [string, string])[]; onChange: (v: string) => void }> = ({ v, opts, onChange }) => (
  <div className="seg" role="group">
    {opts.map(([k, label]) => (
      <button type="button" key={k} aria-pressed={k === v} className={cx(k === v && 'on')} onClick={() => onChange(k)}>
        {label}
      </button>
    ))}
  </div>
);

const Fld: React.FC<{ label?: string; children: (id: string) => React.ReactNode }> = ({ label, children }) => {
  const id = useId();
  return (
    <div className="fld">
      {label ? (
        <label className="t t-xs" htmlFor={id}>
          {label}
        </label>
      ) : null}
      {children(id)}
    </div>
  );
};
export const In: React.FC<{ label?: string; v: string; onChange: (v: string) => void; ph?: string; multi?: boolean; max?: number; name?: string }> = ({ label, v, onChange, ph, multi, max, name }) => (
  <Fld label={label}>
    {(id) => {
      const p = { id, value: v, placeholder: ph, maxLength: max, 'aria-label': label ? undefined : (name ?? ph), className: 'input' };
      return multi ? <textarea {...p} rows={5} onChange={(e) => onChange(e.target.value)} /> : <input {...p} onChange={(e) => onChange(e.target.value)} />;
    }}
  </Fld>
);
export const SearchIn: React.FC<{ v: string; onChange: (v: string) => void; ph: string }> = ({ v, onChange, ph }) => (
  <div className="search">
    <Icon n="Search" size={16} />
    <input value={v} placeholder={ph} aria-label={ph} onChange={(e) => onChange(e.target.value)} />
    {v ? (
      <button type="button" aria-label="Clear" onClick={() => onChange('')}>
        <Icon n="X" size={15} />
      </button>
    ) : null}
  </div>
);
/** A number box that lets "0." and "" stand while typing, and answers null when empty. */
export const Num: React.FC<{ label?: string; name?: string; v: number | null | undefined; onChange: (v: number | null) => void; ph?: string; big?: boolean; readOnly?: boolean; tone?: Tone }> = ({ label, name, v, onChange, ph, big, readOnly, tone }) => {
  const show = v === null || v === undefined || Number.isNaN(v) ? '' : String(v);
  const [text, setText] = useState<string | null>(null);
  return (
    <Fld label={label}>
      {(id) => (
        <input
          id={id}
          className={cx('input num', big && 'big')}
          style={tone ? toneCss(tone) : undefined}
          inputMode="decimal"
          value={text ?? show}
          readOnly={readOnly}
          placeholder={ph}
          aria-label={label ? undefined : name}
          onFocus={(e) => e.target.select()}
          onBlur={() => setText(null)}
          onChange={(e) => {
            const next = e.target.value.replace(',', '.').replace(/[^\d.-]/g, '');
            setText(next);
            const n = next === '' || next === '-' ? null : Number(next);
            if (n === null || !Number.isNaN(n)) onChange(n);
          }}
        />
      )}
    </Fld>
  );
};
export type Opt = readonly [string, string];
export const Sel: React.FC<{ label?: string; name?: string; v: string; opts: readonly Opt[]; onChange: (v: string) => void; ph?: string }> = ({ label, name, v, opts, onChange, ph = 'Choose' }) => (
  <Fld label={label}>
    {(id) => (
      <select id={id} className="input" value={v} aria-label={label ? undefined : name} onChange={(e) => onChange(e.target.value)}>
        {opts.some((o) => o[0] === v) ? null : (
          <option value={v} disabled>
            {ph}
          </option>
        )}
        {opts.map(([k, t]) => (
          <option key={k} value={k}>
            {t}
          </option>
        ))}
      </select>
    )}
  </Fld>
);
export const Dt: React.FC<{ label: string; v: string; onChange: (v: string) => void }> = ({ label, v, onChange }) => (
  <Fld label={label}>{(id) => <input id={id} type="date" className="input" value={v} onChange={(e) => e.target.value && onChange(e.target.value)} />}</Fld>
);
export const Tick: React.FC<{ on: boolean; radio?: boolean }> = ({ on, radio }) => (
  <span className={cx('tick', radio && 'radio', on && 'on')} aria-hidden>
    {on && !radio ? <Icon n="Check" size={12} /> : null}
  </span>
);
export const Check: React.FC<{ t: string; sub?: string; on: boolean; onPress: () => void }> = ({ t, sub, on, onPress }) => (
  <button type="button" role="checkbox" aria-checked={on} className="check" onClick={onPress} aria-label={t || 'Use'}>
    <Tick on={on} />
    <Grow>
      <span className="t t-p">{t}</span>
      {sub ? <span className="t t-s">{sub}</span> : null}
    </Grow>
  </button>
);
/** A picture in a 4 by 3 box; `w` fixes the width, else it fills the column. */
export const Frame: React.FC<Kids & { w?: number }> = ({ w, children }) => (
  <span className="frame" style={{ width: w ?? '100%' }}>
    {children}
  </span>
);
/** A tick box with a picture over it. */
export const PicCheck: React.FC<Kids & { t: string; on: boolean; onPress: () => void }> = ({ t, on, onPress, children }) => (
  <button type="button" role="checkbox" aria-checked={on} aria-label={t} className={cx('pic', on && 'on')} onClick={onPress}>
    <Frame>{children}</Frame>
    <Row top gap={8}>
      <Tick on={on} />
      <span className="t t-s">{t}</span>
    </Row>
  </button>
);
export const Toggle: React.FC<{ on: boolean; onPress: () => void; label: string }> = ({ on, onPress, label }) => (
  <button type="button" role="switch" aria-checked={on} aria-label={label} className={cx('toggle', on && 'on')} onClick={onPress} />
);

export const Hint: React.FC<{ t: string }> = ({ t }) => <T k="s">{t}</T>;
export const Note: React.FC<{ t: string; tone?: Tone; icon?: IconName; children?: React.ReactNode }> = ({ t, tone = 'amb', icon, children }) => (
  <div className="note" style={toneCss(tone)} role={tone === 'red' ? 'alert' : undefined}>
    <Icon n={icon ?? (tone === 'ok' ? 'CheckCircle2' : tone === 'blu' || tone === 'gry' ? 'Info' : 'AlertTriangle')} size={16} />
    <Grow gap={6}>
      <span>{t}</span>
      {children}
    </Grow>
  </div>
);
export const Bullets: React.FC<{ items: string[] }> = ({ items }) => (
  <ul className="bullets t t-s">
    {items.map((x, i) => (
      <li key={i}>{x}</li>
    ))}
  </ul>
);
export const KV: React.FC<{ k: string; v: React.ReactNode; tone?: Tone }> = ({ k, v, tone }) => (
  <div className="kv">
    <span className="t t-s">{k}</span>
    {typeof v === 'string' || typeof v === 'number' ? (
      <T k="b" right c={tone}>
        {v}
      </T>
    ) : (
      v
    )}
  </div>
);
export const Avatar: React.FC<{ t: string }> = ({ t }) => (
  <span className="avatar" aria-hidden>
    {t.split(' ').slice(0, 2).map((w) => w[0]).join('')}
  </span>
);
export const Badge: React.FC<{ n: IconName; tone?: Tone }> = ({ n, tone = 'gry' }) => (
  <span className="badge" style={toneCss(tone)}>
    <Icon n={n} size={18} />
  </span>
);
export const Item: React.FC<Kids & { title: string; sub?: string; icon?: IconName; tone?: Tone; av?: string; pic?: React.ReactNode; right?: React.ReactNode; on?: boolean; radio?: boolean; tick?: boolean; onPress?: () => void; flat?: boolean }> = ({ title, sub, icon, tone, av, pic, right, on, radio, tick, onPress, flat, children }) => {
  const inside = (
    <>
      <div className="row" style={{ gap: 12 }}>
        {pic ? <Frame w={72}>{pic}</Frame> : av ? <Avatar t={av} /> : icon ? <Badge n={icon} tone={tone} /> : null}
        <Grow>
          <T k="b">{title}</T>
          {sub ? <T k="s">{sub}</T> : null}
        </Grow>
        {right}
        {radio || tick ? <Tick on={!!on} radio={radio} /> : null}
      </div>
      {children}
    </>
  );
  const look = cx('item', flat && 'flat', on && 'on');
  return onPress ? (
    <button type="button" className={look} role={tick ? 'checkbox' : radio ? 'radio' : undefined} aria-checked={tick || radio ? !!on : undefined} onClick={onPress}>
      {inside}
    </button>
  ) : (
    <div className={look}>{inside}</div>
  );
};
export const Bar: React.FC<{ v: number; tone?: Tone }> = ({ v, tone = 'ok' }) => (
  <div className="bar">
    <div style={{ width: `${Math.max(0, Math.min(100, v))}%`, background: `var(--${tone})` }} />
  </div>
);
export const Stat: React.FC<{ label: string; value: string; unit?: string; sub?: string; tag?: React.ReactNode; tone?: Tone }> = ({ label, value, unit, sub, tag, tone }) => (
  <div className="stat">
    <T k="xs">{label}</T>
    <div className="stat-line">
      <T k="big" c={tone}>
        {value}
      </T>
      {unit ? <T k="xs">{unit}</T> : null}
    </div>
    {tag}
    {sub ? <T k="xs">{sub}</T> : null}
  </div>
);
export type Cell = React.ReactNode;
export interface ColDef {
  t: string;
  w?: number;
  r?: boolean;
}
export type Line_ = { cells: Cell[]; tone?: Tone; head?: string; bold?: boolean };
export const Table: React.FC<{ cols: ColDef[]; rows: Line_[]; fit?: boolean }> = ({ cols, rows }) => (
  <div className="table">
    <table>
      <thead>
        <tr>
          {cols.map((d, i) => (
            <th key={i} className={cx(d.r && 'right')}>
              {d.t}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, n) =>
          r.head ? (
            <tr key={n} className="group">
              <th colSpan={cols.length}>{r.head}</th>
            </tr>
          ) : (
            <tr key={n} style={r.tone ? toneCss(r.tone) : undefined} className={cx(r.bold && 'bold')}>
              {cols.map((d, i) => (
                <td key={i} className={cx(d.r && 'right')}>
                  {r.cells[i]}
                </td>
              ))}
            </tr>
          ),
        )}
      </tbody>
    </table>
  </div>
);

export const Sheet: React.FC<Kids & { open: boolean; title: string; sub?: string; onClose: () => void; footer?: React.ReactNode; big?: boolean }> = ({ open, title, sub, onClose, footer, big, children }) => (
  <Dialog.Root open={open} onOpenChange={(o) => !o && onClose()}>
    <Dialog.Portal>
      <Dialog.Overlay className="overlay" />
      <Dialog.Content className={cx('drawer', big && 'big')} aria-describedby={undefined}>
        <div className="row drawer-head">
          <Grow>
            <Dialog.Title className="t t-h2">{title}</Dialog.Title>
            {sub ? <T k="s">{sub}</T> : null}
          </Grow>
          <IconBtn n="X" label="Close" onPress={onClose} />
        </div>
        <div className="drawer-body col">{children}</div>
        {footer ? <div className="drawer-foot">{footer}</div> : null}
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
);

/** A box to sign in with the mouse, a pen or a finger. */
const SIGN_W = 320;
const SIGN_H = 150;
export const SignPad: React.FC<{ v: string; onChange: (v: string) => void; label: string }> = ({ v, onChange, label }) => {
  const [draw, setDraw] = useState('');
  const on = useRef('');
  const at = (e: React.PointerEvent<SVGSVGElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    return `${(((e.clientX - b.left) * SIGN_W) / b.width).toFixed(1)} ${(((e.clientY - b.top) * SIGN_H) / b.height).toFixed(1)}`;
  };
  const put = (s: string) => {
    on.current += s;
    setDraw(on.current);
  };
  return (
    <svg
      className="sign"
      role="img"
      aria-label={label}
      viewBox={`0 0 ${SIGN_W} ${SIGN_H}`}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        put(`M${at(e)}`);
      }}
      onPointerMove={(e) => on.current && put(`L${at(e)}`)}
      onPointerUp={() => {
        onChange(v + on.current);
        on.current = '';
        setDraw('');
      }}
    >
      <path d={v + draw || 'M0 0'} fill="none" stroke="var(--ink)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
export const Empty: React.FC<Kids & { icon: IconName; title: string; t: string }> = ({ icon, title, t, children }) => (
  <div className="empty">
    <Badge n={icon} />
    <T k="h3" center>
      {title}
    </T>
    <T k="s" center>
      {t}
    </T>
    {children}
  </div>
);
export const Busy: React.FC<{ t: string; children?: React.ReactNode }> = ({ t, children }) => (
  <div className="empty" role="status">
    <span className="spin lg" />
    <T k="s" center>
      {t}
    </T>
    {children}
  </div>
);
export const SampleTag: React.FC = () => <Pill t="Sample data" tone="amb" icon="Info" />;

export const useTitle = (t: string) =>
  useEffect(() => {
    document.title = `${t} · FarmX Vet`;
  }, [t]);
