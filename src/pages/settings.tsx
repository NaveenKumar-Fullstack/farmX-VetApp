import { type ReactNode, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';

import { Head } from '@/app/parts';
import { DEFAULTS, loadFont, type Prefs, setPrefs, usePrefs } from '@/app/prefs';
import { VET } from '@/vetcore/cases/sample';
import * as C from '@/vetcore/cases/store';
import { todayIso } from '@/vetcore/dates';
import * as V from '@/vetcore/vaccine/store';
import { Avatar, Btn, Icon, type IconName, KV, Note, Pill, Row, Seg, T, Toggle } from '@/vetkit';
import { shareText } from '@/vetkit/platform';

const PARTS: [string, IconName, string, string][] = [
  ['appearance', 'Palette', 'Appearance', 'How the panel looks on this device. Changes apply at once.'],
  ['profile', 'UserRound', 'Profile', 'What is printed on your reports and schedules.'],
  ['data', 'Database', 'Data on this device', 'Your work here is kept in this browser only.'],
  ['keys', 'Keyboard', 'Keyboard shortcuts', 'Work faster without the mouse.'],
];
export function SettingsPage() {
  const { part = 'appearance' } = useParams();
  const [at, , title, sub] = PARTS.find((p) => p[0] === part) ?? PARTS[0];
  return (
    <>
      <Head crumbs={[['Settings', '/settings'], [title]]} title={title} sub={sub} />
      <div className="settings">
        <nav className="set-nav" aria-label="Settings">
          {PARTS.map(([k, icon, t]) => (
            <Link key={k} to={`/settings/${k}`} className={k === at ? 'on' : ''} aria-current={k === at ? 'page' : undefined}>
              <Icon n={icon} />
              {t}
            </Link>
          ))}
        </nav>
        {at === 'profile' ? <Profile /> : at === 'data' ? <Data /> : at === 'keys' ? <Keys /> : <Look />}
      </div>
    </>
  );
}

const Block = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="card flush">
    <div className="card-top">
      <T k="h2">{title}</T>
    </div>
    {children}
  </section>
);
const Set = ({ t, sub, children }: { t: string; sub?: string; children: ReactNode }) => (
  <div className="set">
    <div>
      <T k="b">{t}</T>
      {sub ? <T k="s">{sub}</T> : null}
    </div>
    <div>{children}</div>
  </div>
);

const MODES: [Prefs['mode'], string, string[]][] = [
  ['light', 'Light', ['#121214', '#f6f5f2', '#ffffff']],
  ['dark', 'Dark', ['#0a0a0b', '#0e0e10', '#2a2a2f']],
  ['system', 'Same as computer', ['#121214', 'linear-gradient(105deg, #f6f5f2 50%, #0e0e10 50%)', '#9c9ca6']],
];
const COLOURS: [Prefs['accent'], string, string][] = [
  ['flame', 'FarmX orange', '#d9330f'],
  ['leaf', 'Leaf', '#15803d'],
  ['ocean', 'Ocean', '#2563eb'],
  ['violet', 'Violet', '#7c3aed'],
  ['amber', 'Amber', '#b45309'],
];
const FONTS: [Prefs['font'], string, string][] = [
  ['inter', 'Inter', 'Inter'],
  ['poppins', 'Poppins', 'Poppins'],
  ['nunito', 'Nunito', 'Nunito'],
  ['outfit', 'Outfit', 'Outfit'],
  ['system', 'Computer font', 'system-ui'],
];
function Look() {
  const p = usePrefs();
  useEffect(() => FONTS.forEach(([k]) => loadFont(k)), []);
  const seg = <K extends 'size' | 'density' | 'corners' | 'nav' | 'width'>(k: K, opts: [Prefs[K], string][]) => <Seg v={p[k]} opts={opts} onChange={(v) => setPrefs({ [k]: v })} />;
  return (
    <div className="col" style={{ gap: 16 }}>
      <Block title="Theme and colour">
        <Set t="Theme" sub="Dark is easier on the eyes at night.">
          <div className="opts">
            {MODES.map(([k, t, [side, page, line]]) => (
              <button key={k} type="button" aria-pressed={p.mode === k} className={p.mode === k ? 'opt on' : 'opt'} onClick={() => setPrefs({ mode: k })}>
                <span className="shot" aria-hidden>
                  <span style={{ background: side }}>
                    <em style={{ background: 'var(--pri)' }} />
                    <em style={{ background: '#55555e' }} />
                  </span>
                  <span style={{ background: page }}>
                    <em style={{ background: line, width: '60%' }} />
                    <em style={{ background: line, height: 22 }} />
                  </span>
                </span>
                {t}
              </button>
            ))}
          </div>
        </Set>
        <Set t="Main colour" sub="Buttons, links and the open page.">
          <div className="swatches">
            {COLOURS.map(([k, t, c]) => (
              <button key={k} type="button" aria-pressed={p.accent === k} className={p.accent === k ? 'swatch on' : 'swatch'} onClick={() => setPrefs({ accent: k })}>
                <i style={{ background: c }} />
                {t}
              </button>
            ))}
          </div>
        </Set>
        <Set t="Sidebar">{seg('nav', [['dark', 'Dark'], ['light', 'Light']])}</Set>
      </Block>
      <Block title="Text">
        <Set t="Font">
          <div className="opts">
            {FONTS.map(([k, t, family]) => (
              <button key={k} type="button" aria-pressed={p.font === k} className={p.font === k ? 'opt on' : 'opt'} style={{ fontFamily: `${family}, sans-serif` }} onClick={() => setPrefs({ font: k })}>
                <span className="aa">Aa 123</span>
                {t}
              </button>
            ))}
          </div>
        </Set>
        <Set t="Text size" sub="Everything grows with it.">{seg('size', [['sm', 'Small'], ['md', 'Normal'], ['lg', 'Large'], ['xl', 'Extra large']])}</Set>
      </Block>
      <Block title="Layout">
        <Set t="Spacing" sub="Compact fits more rows on the screen.">{seg('density', [['comfortable', 'Comfortable'], ['compact', 'Compact']])}</Set>
        <Set t="Corners">{seg('corners', [['sharp', 'Sharp'], ['soft', 'Soft'], ['round', 'Round']])}</Set>
        <Set t="Page width" sub="Matters on wide screens.">{seg('width', [['full', 'Full'], ['boxed', 'Centred']])}</Set>
        <Set t="Small sidebar" sub="Shows icons only.">
          <Toggle label="Small sidebar" on={p.rail === 'small'} onPress={() => setPrefs({ rail: p.rail === 'small' ? 'open' : 'small' })} />
        </Set>
        <Set t="Movement" sub="Small animations on buttons and menus.">
          <Toggle label="Movement" on={p.motion === 'on'} onPress={() => setPrefs({ motion: p.motion === 'on' ? 'off' : 'on' })} />
        </Set>
      </Block>
      <Row>
        <Btn t="Reset to FarmX look" icon="RefreshCw" onPress={() => setPrefs(DEFAULTS)} />
      </Row>
    </div>
  );
}

const Profile = () => (
  <div className="col" style={{ gap: 16 }}>
    <section className="card" style={{ gap: 14 }}>
      <Row gap={14}>
        <Avatar t="P Rama" />
        <div className="grow">
          <T k="h2">{VET.name}</T>
          <T k="s">{VET.degree}</T>
        </div>
        <Pill t="Sample profile" tone="amb" />
      </Row>
      <div className="sep" />
      <KV k="Council registration" v={VET.reg} />
      <KV k="Phone" v={VET.phone} />
      <KV k="Location on reports" v={VET.gps} />
    </section>
    <Note tone="blu" t="This is a sample profile, so it cannot be changed here yet. Your own details and your three fees are in the FarmX Vet app, under Profile." />
  </div>
);

const KEYS = ['farmx-vet-cases-1', 'farmx-vet-vaccine-1', 'farmx-vet-feedlab-1'];
function Data() {
  const [sure, setSure] = useState(false);
  const { cases } = C.caseStore.use();
  const { list } = V.vaxStore.use();
  const save = () => shareText(`farmx-vet-${todayIso()}.json`, JSON.stringify(Object.fromEntries(KEYS.map((k) => [k, JSON.parse(localStorage.getItem(k) ?? 'null')])), null, 1));
  const clear = () => {
    KEYS.forEach((k) => localStorage.removeItem(k));
    location.assign('/');
  };
  return (
    <div className="col" style={{ gap: 16 }}>
      <Note tone="amb" t="The panel runs on sample data. Nothing is sent to a farmer, a lab or a server, and another computer will not show this work." />
      <Block title="Saved work">
        <Set t="Case reports">
          <T k="b">{cases.length}</T>
        </Set>
        <Set t="Vaccination schedules">
          <T k="b">{list.length}</T>
        </Set>
        <Set t="Download a copy" sub="Reports, schedules and feed formulas in one file.">
          <Btn t="Download" icon="Download" onPress={save} />
        </Set>
        <Set t="Clear saved work" sub="Goes back to the first sample data. This cannot be undone.">
          <Row wrap>
            <Btn t={sure ? 'Yes, clear everything' : 'Clear'} kind="red" icon="Trash2" onPress={() => (sure ? clear() : setSure(true))} />
            {sure ? <Btn t="Keep my work" onPress={() => setSure(false)} /> : null}
          </Row>
        </Set>
      </Block>
    </div>
  );
}

const Keys = () => (
  <Block title="Everywhere">
    {(
      [
        ['Search or go to a page', ['Ctrl', 'K']],
        ['Move in the search results', ['↑', '↓']],
        ['Open the chosen result', ['Enter']],
        ['Close a box or a menu', ['Esc']],
        ['Next field or button', ['Tab']],
      ] as [string, string[]][]
    ).map(([t, keys]) => (
      <Set key={t} t={t}>
        <Row gap={5}>{keys.map((k) => <kbd key={k}>{k}</kbd>)}</Row>
      </Set>
    ))}
  </Block>
);
