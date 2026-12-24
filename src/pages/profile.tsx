import { type ReactNode, useRef, useState } from 'react';
import { Link } from 'react-router';

import { Face, Head } from '@/app/parts';
import { type Fees, type Profile, profile } from '@/app/profile';
import { PAST, VET } from '@/vetcore/cases/sample';
import * as C from '@/vetcore/cases/store';
import * as V from '@/vetcore/vaccine/store';
import { Bar, Btn, Card, Chip, Chips, Icon, type IconName, In, Note, Pill, Row, Sheet, T } from '@/vetkit';
import { say } from '@/vetkit/platform';

const LANGS = ['Telugu', 'English', 'Hindi', 'Tamil', 'Kannada', 'Marathi', 'Odia', 'Bengali'];
const FEES: [keyof Fees, IconName, string, string][] = [
  ['tele', 'Phone', 'Tele consultation', 'Each chat, voice or video consult'],
  ['visit', 'MapPin', 'Farm visit', 'Each visit to a farm'],
  ['retainer', 'CalendarDays', 'Yearly retainer', 'One farm for one year'],
];
const rupees = (n: number) => `₹${n.toLocaleString('en-IN')}`;

/** Cuts the middle square of a picture and makes it small enough to keep in the browser. */
const square = async (file: File) => {
  const pic = await createImageBitmap(file);
  const side = Math.min(pic.width, pic.height);
  const c = Object.assign(document.createElement('canvas'), { width: 320, height: 320 });
  const to = c.getContext('2d') as CanvasRenderingContext2D;
  to.fillStyle = '#fff';
  to.fillRect(0, 0, 320, 320);
  to.drawImage(pic, (pic.width - side) / 2, (pic.height - side) / 2, side, side, 0, 0, 320, 320);
  return c.toDataURL('image/jpeg', 0.85);
};

export function ProfilePage() {
  const p = profile.use();
  const { cases } = C.caseStore.use();
  const { list } = V.vaxStore.use();
  const [edit, setEdit] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const farms = new Set([...cases.map((c) => C.requestOf(c.req).farm), ...PAST.map((x) => x.farm), ...list.map((s) => s.kyc.farm)]);
  const todo = (
    [
      [!p.photo, 'Add your photo'],
      [!p.about.trim(), 'Write about your work'],
      [!p.languages.length, 'Choose your languages'],
      [!p.clinic.trim() || !p.address.trim(), 'Add your clinic and its address'],
      [!Object.values(p.fees).some((x) => x !== null), 'Set at least one fee'],
    ] as [boolean, string][]
  )
    .filter(([open]) => open)
    .map(([, t]) => t);
  const pick = async (f?: File) => {
    if (!f) return;
    try {
      const photo = await square(f);
      profile.set((s) => void (s.photo = photo));
      say('Photo saved on this device');
    } catch {
      say('This file is not a picture the browser can open', 'error');
    }
  };
  return (
    <>
      <Head title="My profile" sub="Your details, clinic and fees" right={<Btn t="Edit profile" kind="pri" icon="PenLine" onPress={() => setEdit(true)} />} />
      <section className="card flush hero">
        <div className="cover" />
        <div className="hero-in">
          <div className="hero-pic">
            <Face big />
            <button type="button" className="hero-cam" aria-label={p.photo ? 'Change photo' : 'Add photo'} title={p.photo ? 'Change photo' : 'Add photo'} onClick={() => file.current?.click()}>
              <Icon n="Camera" size={16} />
            </button>
            <input
              ref={file}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => {
                void pick(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
          </div>
          <div className="hero-name">
            <Row wrap gap={10}>
              <T k="h1">{VET.name}</T>
              <Pill t="Sample profile" tone="amb" />
            </Row>
            <T c="ink2">{`Poultry health consultant · ${VET.degree}`}</T>
            <div className="hero-meta">
              <span><Icon n="MapPin" size={15} />{p.address || 'No address yet'}</span>
              <span><Icon n="MessageCircle" size={15} />{p.languages.join(', ') || 'No languages yet'}</span>
            </div>
          </div>
        </div>
        <div className="figures">
          {(
            [
              ['Case reports', cases.length + PAST.length, '/cases?tab=signed'],
              ['Vaccination schedules', list.length, '/vaccination?tab=gallery'],
              ['Farms served', farms.size, '/cases'],
              ['Years in practice', new Date().getFullYear() - 2014, ''],
            ] as [string, number, string][]
          ).map(([t, n, to]) => {
            const inside = (
              <>
                <T k="big">{n}</T>
                <T k="s">{t}</T>
              </>
            );
            return to ? <Link key={t} to={to}>{inside}</Link> : <div key={t}>{inside}</div>;
          })}
        </div>
      </section>
      <div className="split" style={{ marginTop: 16 }}>
        <div className="col">
          <Card title="About">
            <T c="ink2">{p.about || 'Write a few lines about your work, so farmers know who they are talking to.'}</T>
            <Row wrap gap={6}>
              {['Broiler', 'Layer', 'Breeder', 'Vaccination'].map((t) => (
                <Pill key={t} t={t} tone="blu" />
              ))}
            </Row>
          </Card>
          <Card title="Professional details" right={<Pill t="Changed by the vet desk" icon="Lock" />}>
            <dl className="facts">
              <Fact k="Degrees" v={VET.degree} />
              <Fact k="Registration number" v={VET.reg} />
              <Fact k="Council" v="Andhra Pradesh State Veterinary Council" />
              <Fact k="Practising since" v="2014" />
              <Fact k="Phone" v={VET.phone} />
              <Fact k="Location on reports" v={VET.gps} />
            </dl>
          </Card>
          <Card title="Your sign-off">
            <T k="s">How your name appears when you sign a case report.</T>
            <div className="signoff">
              <Icon n="PenLine" size={18} c="mut" />
              <div className="grow">
                <T k="h3">{VET.name}</T>
                <T k="s">{`${VET.reg} · ${VET.gps}`}</T>
              </div>
            </div>
          </Card>
        </div>
        <div className="col">
          <Card title="Profile strength" right={<T k="b">{`${100 - todo.length * 20}%`}</T>}>
            <Bar v={100 - todo.length * 20} tone={todo.length ? 'amb' : 'ok'} />
            {todo.length ? (
              <div className="col" style={{ gap: 2 }}>
                {todo.map((t) => (
                  <button key={t} type="button" className="menu-row" onClick={() => (t === 'Add your photo' ? file.current?.click() : setEdit(true))}>
                    <Icon n="Plus" size={16} />
                    <span className="grow">{t}</span>
                    <Icon n="ChevronRight" size={15} />
                  </button>
                ))}
              </div>
            ) : (
              <T k="s">Everything farmers look for is filled in.</T>
            )}
          </Card>
          <Card title="Your fees" right={<Btn t="Edit" sm onPress={() => setEdit(true)} />}>
            {FEES.map(([k, icon, t, sub]) => (
              <Line key={k} icon={icon} t={t} sub={sub} right={p.fees[k] === null ? <T k="s">Not offered</T> : <T k="h3">{rupees(p.fees[k])}</T>} />
            ))}
          </Card>
          <Card title="Clinic">
            <Line icon="MapPin" t={p.clinic || 'No clinic name yet'} sub={p.address || 'No address yet'} />
          </Card>
        </div>
      </div>
      {edit ? <Edit onClose={() => setEdit(false)} /> : null}
    </>
  );
}

const Fact = ({ k, v }: { k: string; v: string }) => (
  <div>
    <dt className="t t-s">{k}</dt>
    <dd className="t t-b">{v}</dd>
  </div>
);
const Line = ({ icon, t, sub, right }: { icon: IconName; t: string; sub: string; right?: ReactNode }) => (
  <Row gap={12}>
    <span className="badge" style={{ background: 'var(--gry-bg)', color: 'var(--ink2)' }}>
      <Icon n={icon} size={17} />
    </span>
    <div className="grow">
      <T k="b">{t}</T>
      <T k="s">{sub}</T>
    </div>
    {right}
  </Row>
);

function Edit({ onClose }: { onClose: () => void }) {
  const [d, setD] = useState<Profile>(() => structuredClone(profile.s));
  const put = (x: Partial<Profile>) => setD({ ...d, ...x });
  const noFee = Object.values(d.fees).every((x) => x === null);
  const save = () => {
    profile.set((s) => Object.assign(s, d));
    say('Profile saved on this device');
    onClose();
  };
  return (
    <Sheet open title="Edit profile" sub="Name, degrees and registration are changed by the vet desk." onClose={onClose} footer={<Btn t="Save profile" kind="pri" disabled={noFee} onPress={save} />}>
      {d.photo ? (
        <Row gap={12}>
          <span className="avatar face"><img src={d.photo} alt="Your photo" /></span>
          <Btn t="Remove photo" sm icon="Trash2" onPress={() => put({ photo: '' })} />
        </Row>
      ) : null}
      <In label="About your work" multi max={400} v={d.about} onChange={(about) => put({ about })} ph="What you help farms with" />
      <div className="fld">
        <T k="b">Languages you speak</T>
        <Chips>
          {LANGS.map((l) => (
            <Chip key={l} t={l} on={d.languages.includes(l)} onPress={() => put({ languages: d.languages.includes(l) ? d.languages.filter((x) => x !== l) : [...d.languages, l] })} />
          ))}
        </Chips>
      </div>
      <In label="Clinic name" max={80} v={d.clinic} onChange={(clinic) => put({ clinic })} />
      <In label="Clinic address" max={160} v={d.address} onChange={(address) => put({ address })} />
      <T k="h3">Your fees in rupees</T>
      <div className="fee-grid">
        {FEES.map(([k, , t]) => (
          <div key={k} className="fld">
            <label htmlFor={`fee-${k}`}>{t}</label>
            <input
              id={`fee-${k}`}
              className="input"
              inputMode="numeric"
              placeholder="Not offered"
              value={d.fees[k] ?? ''}
              onChange={(e) => {
                const n = e.target.value.replace(/\D/g, '').slice(0, 7);
                put({ fees: { ...d.fees, [k]: Number(n) || null } });
              }}
            />
          </div>
        ))}
      </div>
      {noFee ? <Note tone="amb" t="Enter at least one fee." /> : <T k="s">Leave a fee empty if you do not offer it.</T>}
    </Sheet>
  );
}
