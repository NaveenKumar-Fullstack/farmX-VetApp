import { useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router';

<<<<<<< HEAD
import { Data, FarmCell, Head, Lost, Paper, Steps, Tabs, Two } from '@/app/parts';
import { picture } from '@/vetcore/cases/pictures';
import { docsFor, PAST, REQUESTS, type VisitRequest } from '@/vetcore/cases/sample';
import * as C from '@/vetcore/cases/store';
import { Bar, Btn, Card, Chip, Chips, Empty, Grid, Hint, Item, Note, Panel, Pill, Row, SearchIn, T } from '@/vetkit';
import { shareText } from '@/vetkit/platform';
import { DxLibrary, DxRank, LabBlock, Opinion, Report, SampleCounts, SamplePick, SendBlock, Sent, Sign, Suggested, TestPick } from '@/vetviews/cases/finish';
=======
import { Head, Lost, Paper } from '@/app/Shell';
import { picture } from '@/vetcore/cases/pictures';
import { docsFor, REQUESTS } from '@/vetcore/cases/sample';
import * as C from '@/vetcore/cases/store';
import { Btn, Card, Chips, Col, Empty, Grid, Hint, Item, Note, Panel, Pill, SampleTag, Stat, T } from '@/vetkit';
import { CaseLists, DxLibrary, DxRank, LabBlock, Opinion, Report, SampleCounts, SamplePick, SendBlock, Sent, Sign, Suggested, TestPick } from '@/vetviews/cases/finish';
>>>>>>> b34f9d9995aa099c7e56ed1113decb6b3cfb40e2
import { Picture } from '@/vetviews/cases/picture';
import { Birds, DocKind, DocPick, DocRead, Findings, HistPerf, HistTreat, HistVax, Indicators, KycBlock, NO_DOC, OtherDocs, type Part, Rate, Readings, Recorded, RequestView, Scores, sysOn, Systems, typeText } from '@/vetviews/cases/record';

const tidy = (rows: string[][]) => rows.map((r) => r.map((x) => `"${x.replace(/"/g, '""')}"`).join(',')).join('\n');
/** Reports made here and the older sample ones, in one list. */
interface Done {
  id: string;
  farm: string;
  shed: string;
  dx: string;
  date: string;
  state: string;
  open: boolean;
}
const parts = (c: C.CaseDoc) => C.SECTIONS.filter(([k]) => k !== 'H' && C.status(c)[k].done).length;
const TABS = ['requests', 'drafts', 'signed'];

export function CasesPage() {
  const { cases } = C.caseStore.use();
  const [params, setParams] = useSearchParams();
  const tab = TABS.find((t) => t === params.get('tab')) ?? 'requests';
  const [q, setQ] = useState('');
  const [only, setOnly] = useState('');
  const hit = (...t: string[]) => t.join(' ').toLowerCase().includes(q.trim().toLowerCase());
  const drafts = cases.filter((c) => !c.signed);
  const done: Done[] = [
    ...cases.filter((c) => c.signed).map((c) => ({ id: c.id, farm: C.requestOf(c.req).farm, shed: C.requestOf(c.req).shed, dx: c.dx.find((d) => d.role === 'Primary')?.d ?? 'No diagnosis', date: c.started, state: c.sent ? 'Sent' : 'Signed', open: true })),
    ...PAST.map((p) => ({ ...p, state: p.read ? 'Read by farmer' : 'Sent', open: false })),
  ];
  const requests = REQUESTS.filter((r) => hit(r.farm, r.shed, r.owner, r.text, r.breed) && (only === 'urgent' ? r.urgent : only === 'today' ? r.visit.startsWith('Today') : true));
  const none = <Empty icon="FolderOpen" title={q ? 'Nothing found' : 'Nothing here'} t={q ? 'Try another farm, shed or report number.' : tab === 'drafts' ? 'Open a visit request to start a case report.' : 'Try another filter.'} />;
  const list = () =>
    shareText(
      'farm-visit-requests.csv',
      tidy([['Farm', 'Shed', 'Type', 'Breed', 'Age', 'Live birds', 'Complaint', 'Visit', 'Distance km', 'Owner'], ...requests.map((r) => [r.farm, r.shed, r.type, r.breed, String(r.age) + (r.unit === 'wk' ? ' weeks' : ' days'), String(r.live), r.text, r.visit, String(r.km), r.owner])]),
    );
  return (
    <>
      <Head title="Case reports" sub="Farm visit requests, drafts and signed reports" right={tab === 'requests' ? <Btn t="Download list" icon="Download" disabled={!requests.length} onPress={list} /> : null} />
      <section className="card flush">
        <Tabs v={tab} opts={[['requests', 'Visit requests', REQUESTS.length], ['drafts', 'Drafts', drafts.length], ['signed', 'Signed', done.length]]} onChange={(t) => setParams({ tab: t }, { replace: true })} />
        <div className="row wrap" style={{ gap: 10, padding: '14px var(--pad)' }}>
          <div style={{ flex: '1 1 240px', maxWidth: 380 }}>
            <SearchIn v={q} onChange={setQ} ph="Search farm, owner or report" />
          </div>
          {tab === 'requests' ? (
            <Chips>
              <Chip t="All" on={!only} onPress={() => setOnly('')} />
              <Chip t="Urgent" on={only === 'urgent'} onPress={() => setOnly('urgent')} />
              <Chip t="Visit today" on={only === 'today'} onPress={() => setOnly('today')} />
            </Chips>
          ) : null}
        </div>
        {tab === 'requests' ? (
          <Data<VisitRequest>
            rows={requests}
            id={(r) => r.id}
            to={(r) => `/cases/request/${r.id}`}
            empty={none}
            cols={[
              { t: 'Farm', by: (r) => r.farm, cell: (r) => <FarmCell farm={r.farm} sub={`${r.shed} · ${r.owner}`} /> },
              { t: 'Flock', cell: (r) => <Two a={typeText(r)} b={`${r.breed} · ${r.live.toLocaleString('en-IN')} live`} /> },
              { t: 'Complaint', fit: 'wide', cell: (r) => <div className="tell">{r.text}</div> },
              { t: 'Change', cell: (r) => <Pill t={r.flag} tone={r.urgent ? 'red' : 'amb'} /> },
              { t: 'Priority', by: (r) => (r.urgent ? 0 : 1), cell: (r) => <Pill t={r.urgent ? 'Urgent' : 'Routine'} tone={r.urgent ? 'red' : 'gry'} /> },
              { t: 'Visit', fit: 'end', by: (r) => r.km, cell: (r) => <Two a={r.visit} b={`${r.km} km`} /> },
            ]}
          />
        ) : tab === 'drafts' ? (
          <Data<C.CaseDoc>
            rows={drafts.filter((c) => hit(c.id, C.requestOf(c.req).farm))}
            id={(c) => c.id}
            to={(c) => `/cases/${c.id}`}
            empty={none}
            cols={[
              { t: 'Farm', by: (c) => C.requestOf(c.req).farm, cell: (c) => <FarmCell farm={C.requestOf(c.req).farm} sub={C.requestOf(c.req).shed} /> },
              { t: 'Report', by: (c) => c.id, cell: (c) => c.id },
              { t: 'Started', cell: (c) => c.started },
              { t: 'Still to do', fit: 'wide', cell: (c) => <div className="tell">{C.blockers(c).join(' · ') || 'Only your signature'}</div> },
              {
                t: 'Progress',
                fit: 'wide',
                by: parts,
                cell: (c) => (
                  <Row gap={10}>
                    <Bar v={(parts(c) / 7) * 100} />
                    <T k="s">{`${parts(c)} of 7`}</T>
                  </Row>
                ),
              },
            ]}
          />
        ) : (
          <Data<Done>
            rows={done.filter((d) => hit(d.id, d.farm, d.dx, d.shed))}
            id={(d) => d.id}
            to={(d) => (d.open ? `/cases/${d.id}` : undefined)}
            empty={none}
            cols={[
              { t: 'Farm', by: (d) => d.farm, cell: (d) => <FarmCell farm={d.farm} sub={d.shed} /> },
              { t: 'Report', by: (d) => d.id, cell: (d) => d.id },
              { t: 'Diagnosis', fit: 'wide', by: (d) => d.dx, cell: (d) => d.dx },
              { t: 'Date', cell: (d) => d.date },
              { t: 'Status', fit: 'end', cell: (d) => <Pill t={d.state} tone={d.state === 'Sent' ? 'blu' : 'ok'} /> },
            ]}
          />
        )}
      </section>
    </>
  );
}

/** Request on the left, the flock document on the right: the first page of a report. */
export function CaseRequestPage() {
  const go = useNavigate();
  const { req = '' } = useParams();
  C.caseStore.use();
  const r = REQUESTS.find((x) => x.id === req);
  const at = r ? C.caseFor(r.id) : undefined;
  const [kind, setKind] = useState('cumulative');
  const [file, setFile] = useState('');
  const [busy, setBusy] = useState(false);
  if (!r) return <Lost t="Request not found" to="/cases" />;
  // The document cards need a report to write into; it is made on the first real choice.
  const make = () => C.openCaseFor(r.id);
  const attach = () => {
    const id = make();
    C.attachDoc(id, file, docsFor(r).find((d) => d.n === file)?.kind ?? 'cumulative');
    setBusy(true);
    setTimeout(() => go(`/cases/${id}/A`), 900);
  };
  const manual = (others: boolean) => {
    const id = make();
    if (others) C.readOthers(id);
    else C.editCase(id, (c) => void (c.source = 'manual'));
    go(`/cases/${id}/A`);
  };
  const started = !!at?.source;
  return (
    <>
      <Head
        crumbs={[['Case reports', '/cases'], ['Farm visit requests', '/cases'], [r.farm]]}
        title={`${r.farm} · ${r.shed}`}
        sub={`Request from ${r.owner} · ${r.when} · via chat room`}
        right={
          <>
            <Pill t={r.urgent ? 'Urgent' : 'Routine'} tone={r.urgent ? 'red' : 'gry'} />
            <Pill t={`${r.breed} · ${typeText(r)}`} tone="blu" />
          </>
        }
      />
      <div className="split even">
        <RequestView r={r} />
        <div className="col" style={{ gap: 16 }}>
          {at && started && !busy ? (
            <Card title="Report already started" sub={at.id}>
              <Hint t={at.file ? `Document: ${at.file}` : 'KYC entered by hand.'} />
              <Btn t="Open case report" kind="pri" icon="ClipboardList" onPress={() => go(`/cases/${at.id}/A`)} />
            </Card>
          ) : busy && at ? (
            <Card title="Attach flock performance document">
              <DocRead c={at} busy />
            </Card>
          ) : (
            <NewReport req={r.id} kind={kind} setKind={setKind} file={file} setFile={setFile} attach={attach} manual={manual} />
          )}
        </div>
      </div>
    </>
  );
}
function NewReport({ req, kind, setKind, file, setFile, attach, manual }: { req: string; kind: string; setKind: (v: string) => void; file: string; setFile: (v: string) => void; attach: () => void; manual: (others: boolean) => void }) {
  const c = C.caseFor(req);
  if (!c) {
    return (
      <Card>
        <Empty icon="ClipboardList" title="No report yet" t="Start one, then attach the flock performance document.">
          <Btn t="Start case report" kind="pri" onPress={() => C.openCaseFor(req)} />
        </Empty>
      </Card>
    );
  }
  return (
    <>
      <Card title="1 · Document type">
        <DocKind c={c} v={kind} onPick={setKind} />
      </Card>
      {kind === NO_DOC ? (
        <Card title="2 · Start without a performance document">
          <OtherDocs c={c} />
          <Chips>
            <Btn t="Read selected" kind="pri" disabled={!c.others.length} onPress={() => manual(true)} />
            <Btn t="Enter KYC manually" icon="PenLine" onPress={() => manual(false)} />
          </Chips>
        </Card>
      ) : (
        <Card title="2 · Choose the document">
          <DocPick c={c} kind={kind} v={file} onPick={setFile} />
          <Btn t="Attach and read document" kind="pri" icon="FileText" disabled={!file} onPress={attach} />
        </Card>
      )}
    </>
  );
}

const Record = ({ c, part }: { c: C.CaseDoc; part: Part }) => (
  <>
    {part === 'lesions' ? <Birds c={c} /> : null}
    <Card L={part === 'signs' ? 'D' : 'E'} title={part === 'signs' ? 'Which body systems?' : 'Which organ systems?'}>
      <Systems c={c} part={part} />
    </Card>
    {sysOn(c, part).map((y) => (
      <Findings key={y} c={c} part={part} sys={y} />
    ))}
    {c[part].length ? (
      <Card title={part === 'signs' ? 'How severe?' : 'Rate the lesions'}>
        <Grid cols={1} wide={2} gap={12}>
          {c[part].map((f) => (
            <Panel key={f.n}>
              <Rate c={c} part={part} f={f} />
            </Panel>
          ))}
        </Grid>
      </Card>
    ) : null}
    {part === 'signs' ? <Readings c={c} /> : <Scores c={c} />}
  </>
);
const skipped = (
  <Card>
    <Empty icon="FileText" title="Skipped" t="This report has no performance document, so flock performance and history are left out." />
  </Card>
);
const body = (c: C.CaseDoc, sec: C.SectionId) => {
  const doc = c.source === 'doc';
  switch (sec) {
    case 'A':
      return (
        <>
          {doc ? <Note tone="ok" t={`Read ${c.file} (sample). Check the values before you confirm.`} /> : null}
          <KycBlock key={c.source} c={c} />
        </>
      );
    case 'B':
      return doc ? <Indicators c={c} /> : skipped;
    case 'C':
      return doc ? (
        <>
          <HistPerf c={c} />
          <Grid cols={1} wide={2} gap={16}>
            <HistVax c={c} />
            <HistTreat c={c} />
          </Grid>
        </>
      ) : (
        skipped
      );
    case 'D':
      return <Record c={c} part="signs" />;
    case 'E':
      return <Record c={c} part="lesions" />;
    case 'F':
      return (
        <>
          <DxRank c={c} />
          <DxLibrary c={c} />
        </>
      );
    case 'G':
      return (
        <>
          <SamplePick c={c} />
          <TestPick c={c} />
          <Grid cols={1} wide={2} gap={16}>
            <SampleCounts c={c} />
            <LabBlock c={c} />
          </Grid>
        </>
      );
    default:
      return (
        <>
          <Report c={c} />
          <Opinion c={c} />
          <Sign c={c} />
          {c.sent ? <Sent c={c} /> : <SendBlock c={c} />}
        </>
      );
  }
};

export function CasePage() {
  const go = useNavigate();
  const { id = '', sec: raw } = useParams();
  C.caseStore.use();
  const c = C.findCase(id);
  if (!c) return <Lost t="Report not found" to="/cases" />;
  const r = C.requestOf(c.req);
  const st = C.status(c);
  const open = C.SECTIONS.find(([k]) => !st[k].done)?.[0] ?? 'H';
  const sec = C.SECTIONS.find(([k]) => k === raw)?.[0] ?? open;
  const i = C.SECTIONS.findIndex(([k]) => k === sec);
  const to = (k: string) => go(`/cases/${c.id}/${k}`);
  const next = C.SECTIONS[i + 1];
  const side = ['D', 'E', 'F', 'H'].includes(sec);
  const forward = () => {
    if (sec === 'A' && !c.signed) C.editCase(c.id, (x) => void (x.kycOk = true));
    // Without a document, sections B and C are left out.
    to(sec === 'A' && c.source === 'manual' ? 'D' : next[0]);
  };
  return (
    <>
      <Head
        crumbs={[['Case reports', '/cases'], [`${r.farm} · ${r.shed}`, `/cases/request/${r.id}`], [c.id]]}
        title={C.SECTIONS[i][1]}
        sub={`Section ${sec} of H · ${c.id} · started ${c.started}`}
        right={
          <>
            {c.signed ? <Pill t="Signed and locked" tone="ok" icon="Lock" /> : <Pill t="Draft, saved on this device" />}
            <Pill t={`${c.kyc.breed ?? r.breed} · ${typeText(r)}`} tone="blu" />
          </>
        }
      />
      <Steps v={sec} steps={C.SECTIONS.map(([k, t]) => ({ id: k, mark: k, name: t, value: st[k].t, done: st[k].done }))} onChange={to} />
      <div className={side ? 'split' : undefined}>
        <div className="col" style={{ gap: 16 }} key={sec}>
          {c.source ? body(c, sec) : (
            <Card>
              <Empty icon="FileText" title="Attach a document first" t="Choose the flock performance document, or enter the farm KYC by hand.">
                <Btn t="Choose document" kind="pri" onPress={() => go(`/cases/request/${r.id}`)} />
              </Empty>
            </Card>
          )}
        </div>
        {side ? (
          <aside className="rail">
            {sec === 'D' ? <Recorded c={c} part="signs" /> : null}
            {sec === 'E' ? <Recorded c={c} part="lesions" /> : null}
            {sec === 'H' ? (
              <Card title="Before you sign">
                {C.blockers(c).map((t) => (
                  <Item key={t} flat icon="AlertTriangle" tone="amb" title={t} />
                ))}
                {C.blockers(c).length ? null : <Note tone="ok" t="Everything needed is filled in." />}
                <T k="xs">{`Follow-up suggested: ${C.followUp()}`}</T>
              </Card>
            ) : (
              <Suggested c={c} />
            )}
          </aside>
        ) : null}
      </div>
      <div className="act">
        <Btn t="Back" icon="ArrowLeft" onPress={() => (i ? to(C.SECTIONS[i - 1][0]) : go(`/cases/request/${r.id}`))} />
        <Row gap={8}>
          {c.signed ? null : <Restart id={c.id} onDone={() => go(`/cases/request/${r.id}`)} />}
          {next ? <Btn t={`Next: ${sec === 'A' && c.source === 'manual' ? 'Clinical signs' : next[1]}`} kind="pri" disabled={!c.source || (sec === 'A' && C.kycMissing(c).length > 0)} onPress={forward} /> : <Btn t="All case reports" onPress={() => go('/cases')} />}
        </Row>
      </div>
      <Paper>
        <pre>{C.reportText(c)}</pre>
        {c.signs.length || c.lesions.length ? (
          <div className="print-pics">
            {[...c.signs, ...c.lesions].filter((f) => picture(f.n)).map((f) => (
              <div key={f.n}>
                <Picture n={f.n} />
                {f.n}
              </div>
            ))}
          </div>
        ) : null}
        {c.signed && c.mark ? (
          <svg viewBox="0 0 320 150" width="220">
            <path d={c.mark} fill="none" stroke="#111" strokeWidth={2} />
          </svg>
        ) : null}
      </Paper>
    </>
  );
}
function Restart({ id, onDone }: { id: string; onDone: () => void }) {
  const [sure, setSure] = useState(false);
  return (
    <Btn
      t={sure ? 'Click again to empty it' : 'Start again'}
      kind={sure ? 'red' : 'gh'}
      icon="RefreshCw"
      onPress={() => {
        if (!sure) return setSure(true);
        C.restartCase(id);
        onDone();
      }}
    />
  );
}
