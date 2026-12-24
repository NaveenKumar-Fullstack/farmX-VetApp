import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';

import { Head, Lost, Paper } from '@/app/Shell';
import { picture } from '@/vetcore/cases/pictures';
import { docsFor, REQUESTS } from '@/vetcore/cases/sample';
import * as C from '@/vetcore/cases/store';
import { Btn, Card, Chips, Col, Empty, Grid, Hint, Item, Note, Panel, Pill, SampleTag, Stat, T } from '@/vetkit';
import { CaseLists, DxLibrary, DxRank, LabBlock, Opinion, Report, SampleCounts, SamplePick, SendBlock, Sent, Sign, Suggested, TestPick } from '@/vetviews/cases/finish';
import { Picture } from '@/vetviews/cases/picture';
import { Birds, DocKind, DocPick, DocRead, Findings, HistPerf, HistTreat, HistVax, Indicators, KycBlock, NO_DOC, OtherDocs, type Part, Rate, Readings, Recorded, RequestView, Scores, sysOn, Systems, typeText } from '@/vetviews/cases/record';

export function CasesPage() {
  const go = useNavigate();
  const { cases } = C.caseStore.use();
  const lab = cases.reduce((n, c) => n + (c.booked ? C.plan(c).rows.length : 0), 0);
  return (
    <>
      <Head title="Case reports" sub="Farm visit requests, drafts and signed reports" right={<SampleTag />} />
      <Col gap={14}>
        <Grid cols={2} wide={4} gap={12}>
          <Stat label="Visit requests waiting" value={String(REQUESTS.length)} />
          <Stat label="Reports in draft" value={String(cases.filter((c) => !c.signed).length)} />
          <Stat label="Sent to farmers" value={String(cases.filter((c) => c.sent).length)} sub="demo sends" />
          <Stat label="Sample types booked" value={String(lab)} sub="demo bookings" />
        </Grid>
        <CaseLists onRequest={(id) => go(`/cases/request/${id}`)} onCase={(id) => go(`/cases/${id}`)} />
      </Col>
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
            <SampleTag />
          </>
        }
      />
      <div className="split even">
        <RequestView r={r} />
        <div className="col" style={{ gap: 14 }}>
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
          <Grid cols={1} wide={2} gap={14}>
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
          <Grid cols={1} wide={2} gap={14}>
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
  const forward = () => {
    if (sec === 'A' && !c.signed) C.editCase(c.id, (x) => void (x.kycOk = true));
    // Without a document, sections B and C are left out.
    to(sec === 'A' && c.source === 'manual' ? 'D' : next[0]);
  };
  return (
    <>
      <Head
        crumbs={[['Case reports', '/cases'], [`${r.farm} · ${r.shed}`, `/cases/request/${r.id}`], [c.id]]}
        title={`${sec} · ${C.SECTIONS[i][1]}`}
        sub={`${c.id} · on-farm · ${c.started}`}
        right={
          <>
            {c.signed ? <Pill t="Signed and locked" tone="ok" icon="Lock" /> : <Pill t="Draft, saved on this device" />}
            <Pill t={`${c.kyc.breed ?? r.breed} · ${typeText(r)}`} tone="blu" />
            <SampleTag />
          </>
        }
      />
      <div className="split">
        <div className="col" style={{ gap: 14 }} key={sec}>
          {c.source ? body(c, sec) : (
            <Card>
              <Empty icon="FileText" title="Attach a document first" t="Choose the flock performance document, or enter the farm KYC by hand.">
                <Btn t="Choose document" kind="pri" onPress={() => go(`/cases/request/${r.id}`)} />
              </Empty>
            </Card>
          )}
        </div>
        <aside className="rail">
          <Card title="Sections" gap={4}>
            {C.SECTIONS.map(([k, t]) => (
              <button key={k} type="button" className={k === sec ? 'sec on' : 'sec'} aria-current={k === sec} onClick={() => to(k)}>
                <span className="t-s">{k}</span>
                <span className="grow">{t}</span>
                <Pill t={st[k].t} tone={st[k].done ? 'ok' : 'amb'} />
              </button>
            ))}
            {next ? (
              <div className="row" style={{ gap: 8, marginTop: 8 }}>
                <Btn t="Back" sm disabled={!i} onPress={() => to(C.SECTIONS[i - 1][0])} />
                <Btn t={`Next · ${sec === 'A' && c.source === 'manual' ? 'Clinical signs' : next[1]}`} kind="dk" sm full disabled={!c.source || (sec === 'A' && C.kycMissing(c).length > 0)} onPress={forward} />
              </div>
            ) : null}
          </Card>
          {sec === 'D' ? <Recorded c={c} part="signs" /> : null}
          {sec === 'E' ? <Recorded c={c} part="lesions" /> : null}
          {sec === 'D' || sec === 'E' || sec === 'F' ? <Suggested c={c} /> : null}
          {sec === 'H' ? (
            <Card title="Before you sign">
              {C.blockers(c).map((t) => (
                <Item key={t} flat icon="AlertTriangle" tone="amb" title={t} />
              ))}
              {C.blockers(c).length ? null : <Note tone="ok" t="Everything needed is filled in." />}
              <T k="xs">{`Follow-up suggested: ${C.followUp()}`}</T>
            </Card>
          ) : null}
          {c.signed ? null : <Restart id={c.id} onDone={() => go(`/cases/request/${r.id}`)} />}
        </aside>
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
      t={sure ? 'Click again to empty this report' : 'Start again with an empty report'}
      sm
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
