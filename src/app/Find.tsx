import * as Dialog from '@radix-ui/react-dialog';
import { useState } from 'react';
import { useNavigate } from 'react-router';

import { REQUESTS } from '@/vetcore/cases/sample';
import * as C from '@/vetcore/cases/store';
import * as V from '@/vetcore/vaccine/store';
import { Icon, type IconName, T } from '@/vetkit';

type Hit = [group: string, icon: IconName, title: string, sub: string, to: string];
const PAGES: Hit[] = [
  ['Pages', 'LayoutDashboard', 'Dashboard', 'Visits, vaccines and reports today', '/'],
  ['Pages', 'Inbox', 'Visit requests', 'Farms waiting for a visit', '/cases'],
  ['Pages', 'ClipboardList', 'Draft reports', 'Case reports not signed yet', '/cases?tab=drafts'],
  ['Pages', 'Syringe', 'Vaccination', 'Requests and due vaccines', '/vaccination'],
  ['Pages', 'FolderOpen', 'Saved schedules', 'Every vaccination schedule', '/vaccination?tab=gallery'],
  ['Pages', 'FlaskConical', 'Feed lab', 'Least-cost feed formulas', '/feed'],
  ['Settings', 'Palette', 'Appearance', 'Theme, colour, font and spacing', '/settings/appearance'],
  ['Settings', 'UserRound', 'Profile', 'Name and registration on reports', '/settings/profile'],
  ['Settings', 'Database', 'Data on this device', 'Download or clear saved work', '/settings/data'],
];

/** Everything in one box, opened with Ctrl K: pages, farms, reports and schedules. */
export function Find({ open, onOpen }: { open: boolean; onOpen: (open: boolean) => void }) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="overlay" />
        <Dialog.Content className="drawer find-box" aria-describedby={undefined}>
          <Box onClose={() => onOpen(false)} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
function Box({ onClose }: { onClose: () => void }) {
  const go = useNavigate();
  const [q, setQ] = useState('');
  const [at, setAt] = useState(0);
  const { cases } = C.caseStore.use();
  const { list } = V.vaxStore.use();
  const words = q.trim().toLowerCase().split(/\s+/);
  const work: Hit[] = [
    ...REQUESTS.map((r): Hit => ['Farm visits', 'Inbox', `${r.farm} · ${r.shed}`, `${r.visit} · ${r.owner}`, `/cases/request/${r.id}`]),
    ...cases.map((c): Hit => ['Case reports', 'ClipboardList', `${C.requestOf(c.req).farm} · ${c.id}`, c.signed ? 'Signed' : 'Draft', `/cases/${c.id}`]),
    ...list.map((s): Hit => ['Vaccination schedules', 'Syringe', `${s.kyc.farm} · ${s.flock.shed}`, `${s.flock.breed}${s.link ? ` · ${s.link.id}` : ''}`, `/vaccination/${s.id}`]),
  ];
  const rows = (q.trim() ? [...work, ...PAGES] : PAGES).filter((h) => words.every((w) => `${h[0]} ${h[2]} ${h[3]}`.toLowerCase().includes(w))).slice(0, 12);
  const take = (h?: Hit) => {
    if (!h) return;
    onClose();
    go(h[4]);
  };
  return (
    <>
      <Dialog.Title hidden>Search</Dialog.Title>
      <div className="search">
        <Icon n="Search" />
        <input
          autoFocus
          role="combobox"
          aria-expanded
          aria-controls="find-list"
          aria-activedescendant={rows[at] ? `find-${at}` : undefined}
          aria-label="Search"
          placeholder="Search farms, reports, schedules or settings"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setAt(0);
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault();
              const next = (at + (e.key === 'ArrowDown' ? 1 : -1) + rows.length) % (rows.length || 1);
              setAt(next);
              document.getElementById(`find-${next}`)?.scrollIntoView({ block: 'nearest' });
            } else if (e.key === 'Enter') take(rows[at]);
          }}
        />
      </div>
      <div className="find-list" id="find-list" role="listbox" aria-label="Results">
        {rows.map((h, i) => (
          <div key={h[4]}>
            {h[0] === rows[i - 1]?.[0] ? null : <div className="t t-xs find-group">{h[0]}</div>}
            <button type="button" id={`find-${i}`} role="option" aria-selected={i === at} tabIndex={-1} className={i === at ? 'menu-row at' : 'menu-row'} onMouseMove={() => setAt(i)} onClick={() => take(h)}>
              <Icon n={h[1]} />
              <span className="grow">
                <T k="b">{h[2]}</T>
                <T k="xs">{h[3]}</T>
              </span>
              {i === at ? <Icon n="CornerDownLeft" size={15} /> : null}
            </button>
          </div>
        ))}
        {rows.length ? null : (
          <div className="empty">
            <T k="h3">Nothing found</T>
            <T k="s">Try a farm, shed, owner or report number.</T>
          </div>
        )}
      </div>
      <div className="find-foot t-xs">
        <span><kbd>↑</kbd> <kbd>↓</kbd> to move</span>
        <span><kbd>Enter</kbd> to open</span>
        <span><kbd>Esc</kbd> to close</span>
      </div>
    </>
  );
}
