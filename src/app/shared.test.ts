import { expect, test } from 'vitest';

import * as C from '@/vetcore/cases/store';
import * as F from '@/vetcore/feed/store';
import * as V from '@/vetcore/vaccine/store';

// The shared logic is tested in the vet app; this only proves the copy here runs and agrees with it.
test('the shared logic works in the panel', () => {
  const c = C.caseFor('god-2') as C.CaseDoc;
  expect(C.suggested(c)[0].pct).toBe(82);
  expect(C.plan(c).cost).toBe(23700);
  expect(V.vials(11000)).toBe(12);
  F.optimise();
  expect(F.feed.s.res.cost / 1000).toBeCloseTo(30.4, 1);
});
