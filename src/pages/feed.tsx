import { useState } from 'react';

import { Head, Paper, Steps, Tabs } from '@/app/parts';
import * as E from '@/vetcore/engine/feed';
import { feed, type FeedTab, formulaText, goTab, openCheck, optimise, sections, solved, specSource } from '@/vetcore/feed/store';
import { Btn, Card, KV, Pill, T } from '@/vetkit';
import { FeedView } from '@/vetviews/feed';
import { Decide } from '@/vetviews/feed/result';

export function FeedPage() {
  const { f, res, warn, tab, mixer, my } = feed.use();
  const [busy, setBusy] = useState(false);
  const ok = solved();
  const run = () => {
    setBusy(true);
    // Lets the spinner draw before the solver takes the thread.
    setTimeout(() => {
      optimise();
      setBusy(false);
    }, 30);
  };
  const top = ok ? res.items.slice(0, 9) : [];
  const rest = ok ? res.items.slice(9) : [];
  const alone = tab === 'result' || tab === 'quick' || tab === 'library';
  return (
    <>
      <Head
        crumbs={[['Feed lab'], [f.farm], [f.shed]]}
        title={f.name || 'New formula'}
        sub={`Least cost · mixer batch ${mixer} kg · ${E.FORMS[f.form].label.toLowerCase()} · ${specSource(f)}`}
        right={
          <>
            <Pill t={ok ? `Optimal · ${E.inr(res.cost / 1000)}/kg` : 'Not feasible'} tone={ok ? 'ok' : 'red'} />
            <Btn t="Check feasibility" icon="ShieldCheck" onPress={openCheck} />
            <Btn t="Optimise" kind="pri" icon="Zap" busy={busy} onPress={run} />
          </>
        }
      />
      <Tabs v={tab === 'quick' || tab === 'library' ? tab : 'build'} opts={[['build', 'Build a formula'], ['quick', 'Quick formulation'], ['library', 'Diet library', my.length]]} onChange={(k) => goTab(k === 'build' ? 'setup' : (k as FeedTab))} />
      {tab === 'quick' || tab === 'library' ? null : <Steps v={tab} steps={sections().map((s, i) => ({ id: s.id, mark: String(i + 1), name: s.name, value: s.value, done: s.tone === 'ok' }))} onChange={(k) => goTab(k as FeedTab)} />}
      <div className={alone ? undefined : 'split'}>
        <div className="col" key={tab}>
          <FeedView />
        </div>
        {alone ? null : (
          <aside className="rail">
            <Card title="Live formula" right={<Pill t={ok ? 'Optimal' : 'Not feasible'} tone={ok ? 'ok' : 'red'} />} gap={7}>
              {ok ? (
                <>
                  <T k="big">{`${E.inr(res.cost / 1000)}/kg`}</T>
                  {top.map((i) => (
                    <KV key={i.id} k={i.name} v={`${E.fx(i.pct, i.pct < 1 ? 3 : 2)}%`} />
                  ))}
                  {rest.length ? <KV k={`${rest.length} more`} v={`${E.fx(rest.reduce((n, i) => n + i.pct, 0), 2)}%`} /> : null}
                </>
              ) : (
                <Btn t="Decide what changes" kind="pri" sm onPress={openCheck} />
              )}
            </Card>
            {ok && warn.length ? (
              <Card dash>
                <Pill t="Decision support · checks" tone="blu" />
                {warn.slice(0, 4).map((w, i) => (
                  <T key={i} k="s" c="ink2">{`${i + 1}. ${w.text}`}</T>
                ))}
              </Card>
            ) : null}
          </aside>
        )}
      </div>
      <Decide />
      {ok ? (
        <Paper>
          <h1>FarmX feed formula (SAMPLE PRICES)</h1>
          <pre>{formulaText(res)}</pre>
        </Paper>
      ) : null}
    </>
  );
}
