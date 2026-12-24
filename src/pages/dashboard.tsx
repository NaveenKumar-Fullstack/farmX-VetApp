import { useNavigate } from 'react-router';

import { Head } from '@/app/Shell';
import { REQUESTS } from '@/vetcore/cases/sample';
import * as C from '@/vetcore/cases/store';
import * as V from '@/vetcore/vaccine/store';
import { Btn, Card, Col, Grid, Item, Pill, SampleTag, Split, Stat } from '@/vetkit';

export function DashboardPage() {
  const go = useNavigate();
  const { cases } = C.caseStore.use();
  V.vaxStore.use();
  const due = V.dueSoon();
  const late = due.filter((x) => x.n < 0).length;
  const today = due.filter((x) => x.n === 0).length;
  return (
    <>
      <Head title="Dashboard" sub="Farm visits, vaccinations and feed at a glance" right={<SampleTag />} />
      <Col gap={14}>
        <Grid cols={2} wide={4} gap={12}>
          <Stat label="Visit requests" value={String(REQUESTS.length)} sub={`${REQUESTS.filter((r) => r.urgent).length} urgent`} />
          <Stat label="Reports in draft" value={String(cases.filter((c) => !c.signed).length)} />
          <Stat label="Vaccines due today" value={String(today)} tone={today ? 'amb' : undefined} />
          <Stat label="Vaccines overdue" value={String(late)} tone={late ? 'red' : undefined} />
        </Grid>
        <Split
          main={
            <Card title="Farm visit requests" right={<Btn t="All case reports" sm onPress={() => go('/cases')} />}>
              {REQUESTS.map((r) => (
                <Item key={r.id} av={r.farm} title={`${r.farm} · ${r.shed}`} sub={`${r.text} · ${r.visit}`} right={<Pill t={r.flag} tone={r.urgent ? 'red' : 'amb'} />} onPress={() => go(`/cases/request/${r.id}`)} />
              ))}
            </Card>
          }
          side={
            <>
              <Card title="Tools">
                <Item icon="ClipboardList" tone="red" title="Case report" sub="Visit, signs, post-mortem, signed report" onPress={() => go('/cases')} />
                <Item icon="Syringe" tone="ok" title="Vaccination" sub="Make, check and approve schedules" onPress={() => go('/vaccination')} />
                <Item icon="FlaskConical" tone="blu" title="Feed lab" sub="Least-cost feed formulas" onPress={() => go('/feed')} />
              </Card>
            </>
          }
        />
      </Col>
    </>
  );
}
