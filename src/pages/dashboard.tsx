import { Link, useNavigate } from 'react-router';

import { Data, FarmCell, Head, Kpi, Two } from '@/app/parts';
import { REQUESTS, VET, type VisitRequest } from '@/vetcore/cases/sample';
import * as C from '@/vetcore/cases/store';
import { long, todayIso } from '@/vetcore/dates';
import * as V from '@/vetcore/vaccine/store';
import { Bar, Btn, Card, Empty, Grid, Pill, Row, T } from '@/vetkit';
import { typeText } from '@/vetviews/cases/record';

const hello = (h = new Date().getHours()) => (h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening');
const Top = ({ title, to, all }: { title: string; to: string; all: string }) => (
  <div className="card-top">
    <span className="grow">
      <T k="h2">{title}</T>
    </span>
    <Link to={to} className="btn sm ol">
      {all}
    </Link>
  </div>
);

export function DashboardPage() {
  const go = useNavigate();
  const { cases } = C.caseStore.use();
  const { list } = V.vaxStore.use();
  const due = V.dueSoon();
  const late = due.filter((x) => x.n < 0).length;
  const today = due.filter((x) => x.n === 0).length;
  const drafts = cases.filter((c) => !c.signed);
  const urgent = REQUESTS.filter((r) => r.urgent).length;
  const visits = REQUESTS.filter((r) => r.visit.startsWith('Today')).sort((a, b) => a.visit.localeCompare(b.visit));
  return (
    <>
      <Head tab="Dashboard" title={`${hello()}, ${VET.name}`} sub={`${long(todayIso())} · ${visits.length} farm visits today`} right={<Btn t="Start a case report" kind="pri" icon="Plus" onPress={() => go('/cases')} />} />
      <Grid cols={2} wide={4} gap={16}>
        <Kpi icon="Inbox" tone="blu" label="Visit requests" value={REQUESTS.length} foot={urgent ? `${urgent} urgent` : 'None urgent'} to="/cases" />
        <Kpi icon="ClipboardList" tone="gry" label="Reports in draft" value={drafts.length} foot={`${drafts.filter((c) => !C.blockers(c).length).length} ready to sign`} to="/cases?tab=drafts" />
        <Kpi icon="Syringe" tone="amb" label="Vaccines due today" value={today} foot={`${due.length - late - today} more this week`} to="/vaccination" />
        <Kpi icon="AlertTriangle" tone={late ? 'red' : 'ok'} label="Vaccines overdue" value={late} foot={late ? 'Give or move the date' : 'Nothing overdue'} to="/vaccination" />
      </Grid>
      <div className="split" style={{ marginTop: 16 }}>
        <div className="col">
          <section className="card flush">
            <Top title="Farm visit requests" to="/cases" all="See all" />
            <Data<VisitRequest>
              rows={REQUESTS}
              id={(r) => r.id}
              to={(r) => `/cases/request/${r.id}`}
              empty={null}
              cols={[
                { t: 'Farm', cell: (r) => <FarmCell farm={r.farm} sub={`${r.shed} · ${typeText(r)}`} /> },
                { t: 'Complaint', fit: 'wide', cell: (r) => <div className="tell">{r.text}</div> },
                { t: 'Change', cell: (r) => <Pill t={r.flag} tone={r.urgent ? 'red' : 'amb'} /> },
                { t: 'Visit', fit: 'end', cell: (r) => <Two a={r.visit} b={`${r.km} km`} /> },
              ]}
            />
          </section>
          <section className="card flush">
            <Top title="Vaccines due this week" to="/vaccination" all="Open vaccination" />
            <Data
              rows={due.slice(0, 6)}
              id={(x) => x.s.id + x.r.id}
              to={(x) => `/vaccination/${x.s.id}`}
              empty={<Empty icon="CheckCircle2" title="Nothing due" t="Vaccines due in the next 7 days show here." />}
              cols={[
                { t: 'Vaccine', cell: (x) => <Two a={V.vaxName(x.r)} b={`${x.r.route} · ${x.r.dose}`} /> },
                { t: 'Farm', fit: 'wide', cell: (x) => <Two a={x.s.kyc.farm} b={x.s.flock.shed} /> },
                { t: 'Flock age', cell: (x) => V.ageText(x.r.age) },
                { t: 'Status', fit: 'end', cell: (x) => <Pill t={V.stateOf(x.s, x.r).t} tone={V.stateOf(x.s, x.r).tone} /> },
              ]}
            />
          </section>
        </div>
        <div className="col">
          <Card title="Your day">
            <div>
              {visits.map((r) => (
                <div key={r.id} className="day">
                  <T k="b">{r.visit.replace('Today ', '')}</T>
                  <div>
                    <Link to={`/cases/request/${r.id}`}>
                      <T k="b">{r.farm}</T>
                    </Link>
                    <T k="s">{`${r.shed} · ${r.place}, ${r.km} km`}</T>
                    {r.urgent ? <Pill t="Urgent" tone="red" /> : null}
                  </div>
                </div>
              ))}
            </div>
            {visits.length ? null : <T k="s">No visits planned today.</T>}
          </Card>
          <Card title="Continue your reports">
            {drafts.slice(0, 3).map((c) => {
              const n = C.SECTIONS.filter(([k]) => k !== 'H' && C.status(c)[k].done).length;
              return (
                <Link key={c.id} to={`/cases/${c.id}`} className="item">
                  <Row between>
                    <T k="b">{C.requestOf(c.req).farm}</T>
                    <T k="s">{`${n} of 7`}</T>
                  </Row>
                  <Bar v={(n / 7) * 100} />
                  <T k="xs">{c.id}</T>
                </Link>
              );
            })}
            {drafts.length ? null : <T k="s">No drafts. Open a visit request to start one.</T>}
          </Card>
          <Card title="Vaccination progress">
            {list.slice(0, 4).map((s) => {
              const k = V.counts(s);
              return (
                <Link key={s.id} to={`/vaccination/${s.id}`} className="col" style={{ gap: 6 }}>
                  <Row between>
                    <T k="b" lines={1}>{s.kyc.farm}</T>
                    <T k="s">{`${k.Given} of ${s.rows.length} given`}</T>
                  </Row>
                  <Bar v={s.rows.length ? (k.Given / s.rows.length) * 100 : 0} tone={k.Overdue ? 'red' : 'ok'} />
                </Link>
              );
            })}
            {list.length ? null : <T k="s">No schedules yet.</T>}
          </Card>
        </div>
      </div>
    </>
  );
}
