import { expect, test } from 'vitest';

import { DEFAULTS, readPrefs } from './prefs';

test('saved looks are read, older or broken ones fall back', () => {
  expect(readPrefs(null, null)).toEqual(DEFAULTS);
  expect(readPrefs(null, 'dark').mode).toBe('dark');
  expect(readPrefs('{"font":"nunito"}', null)).toEqual({ ...DEFAULTS, font: 'nunito' });
  expect(readPrefs('{oops', null)).toEqual(DEFAULTS);
});
