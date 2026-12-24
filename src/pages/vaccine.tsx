import { useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router';

import { Head, Lost, Paper, Tabs } from '@/app/parts';
import { VET } from '@/vetcore/cases/sample';
import { dayDate, long } from '@/vetcore/dates';
import * as V from '@/vetcore/vaccine/store';
import { Card, Col, Grid, KV, Pill, Table } from '@/vetkit';
import { FlockCard, Gallery, Inbox, KycCard, PlaceCard, refText, SummaryCard, VetCard } from '@/vetviews/vaccine/flock';
import { Actions, Review, Timeline } from '@/vetviews/vaccine/schedule';

export function VaccinePage() {
  const go = useNavigate();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'gallery' ? 'gallery' : 'inbox';
  const open = (id: string) => go(`/vaccination/${id}`);
  return (
    <>
      <Head title="Vaccination" sub="Requests that need a schedule, and what is due" />
      <Tabs v={tab} opts={[['inbox', 'Inbox'], ['gallery', 'Saved schedules']]} onChange={(t) => setParams({ tab: t }, { replace: true })} />
      {tab === 'inbox' ? <Inbox onOpen={open} /> : <Gallery onOpen={open} />}
    </>
  );
}

const Calendar = ({ s }: { s: V.Schedule }) => (
  <Table
    cols={[{ t: 'Age' }, { t: 'Date' }, { t: 'Vaccine' }, { t: 'Route' }, { t: 'Dose' }, { t: 'Vials', r: true }, { t: 'Status' }]}
    rows={s.rows.map((r) => {
      const st = V.stateOf(s, r);
      return { cells: [V.ageText(r.age), dayDate(V.dateOf(s, r.age)), V.vaxName(r), r.route, r.dose, V.vials(s.flock.birds), <Pill key="s" t={st.t} tone={st.tone} />] };
    })}
  />
);
export function VaccineSchedulePage() {
  const { id = '' } = useParams();
  V.vaxStore.use();
  const s = V.find(id);
  // Opening another schedule starts on its own first tab.
  return s ? <Schedule key={id} s={s} /> : <Lost t="Schedule not found" to="/vaccination" />;
}
function Schedule({ s }: { s: V.Schedule }) {
  const [tab, setTab] = useState(s.rows.length ? 'schedule' : 'flock');
  return (
    <>
      <Head
        crumbs={[['Vaccination', '/vaccination'], [s.link?.id ?? 'New schedule']]}
        title={s.kyc.farm}
        sub={`${s.flock.shed} · ${s.flock.breed} · ${refText(s)}`}
        right={
          <>
            <Pill t={s.approval ? 'Approved (demo)' : 'Not approved yet'} tone={s.approval ? 'ok' : 'amb'} />
          </>
        }
      />
      <Tabs
        v={tab}
        opts={[
          ['flock', 'Flock and farm KYC'],
          ['schedule', 'Schedule', s.rows.length],
          ['table', 'Table'],
          ['review', 'AI review'],
        ]}
        onChange={setTab}
      />
      <div className="split">
        <Col gap={16}>
          {tab === 'flock' ? (
            <>
              <KycCard s={s} />
              <FlockCard s={s} />
              <Grid cols={1} wide={2} gap={16}>
                <PlaceCard s={s} />
                <VetCard />
              </Grid>
              {s.rows.length ? null : <Timeline s={s} />}
            </>
          ) : tab === 'schedule' || (tab === 'table' && !s.rows.length) ? (
            <Timeline s={s} />
          ) : tab === 'table' ? (
            <Card title="Whole schedule">
              <Calendar s={s} />
            </Card>
          ) : (
            <Review s={s} />
          )}
        </Col>
        <aside className="rail">
          <SummaryCard s={s} />
          <Card>
            <KV k="Schedule ID" v={V.scheduleId(s)} />
            <KV k="Saved" v={s.saved} />
            {s.issued ? <KV k="Issued (demo)" v={s.issued} /> : null}
            <Actions s={s} />
          </Card>
        </aside>
      </div>
      <Paper>
        <h1>FarmX vaccination schedule (SAMPLE DATA)</h1>
        <p>{`${s.kyc.farm}, ${s.flock.shed} · ${s.flock.breed} · ${s.flock.birds.toLocaleString('en-IN')} birds · placed ${long(s.flock.placed)} · ${refText(s)}`}</p>
        <Calendar s={s} />
        <p>{s.approval ? `Approved by ${VET.name}, ${VET.degree}, ${VET.reg} (${s.approval.method}, demo) on ${s.approval.at}. Schedule ID ${s.approval.sid}` : 'Draft, not approved'}</p>
      </Paper>
    </>
  );
}
