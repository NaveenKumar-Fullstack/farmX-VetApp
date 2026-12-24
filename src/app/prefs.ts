import { useSyncExternalStore } from 'react';

/** How the panel looks on this device. Each value is a data attribute on <html>; index.css does the rest. */
export interface Prefs {
  mode: 'light' | 'dark' | 'system';
  accent: 'flame' | 'leaf' | 'ocean' | 'violet' | 'amber';
  font: 'inter' | 'poppins' | 'nunito' | 'outfit' | 'system';
  size: 'sm' | 'md' | 'lg' | 'xl';
  density: 'comfortable' | 'compact';
  corners: 'sharp' | 'soft' | 'round';
  nav: 'dark' | 'light';
  rail: 'open' | 'small';
  width: 'full' | 'boxed';
  motion: 'on' | 'off';
}
export const DEFAULTS: Prefs = { mode: 'light', accent: 'flame', font: 'inter', size: 'md', density: 'comfortable', corners: 'soft', nav: 'dark', rail: 'open', width: 'full', motion: 'on' };
/** Also read by the script in index.html, before the first paint. */
export const PREFS_KEY = 'farmx-vet-prefs';

const FILES: Record<Prefs['font'], string> = { inter: '', poppins: 'Poppins:wght@400;500;600;700', nunito: 'Nunito:wght@400;500;600;700', outfit: 'Outfit:wght@400;500;600;700', system: '' };
/** Inter is in index.html; the others load when they are chosen or shown in Settings. */
export const loadFont = (f: Prefs['font']) => {
  const id = `font-${f}`;
  if (!FILES[f] || document.getElementById(id)) return;
  document.head.append(Object.assign(document.createElement('link'), { id, rel: 'stylesheet', href: `https://fonts.googleapis.com/css2?family=${FILES[f]}&display=swap` }));
};

export const readPrefs = (saved: string | null, oldTheme: string | null): Prefs => {
  const start: Prefs = { ...DEFAULTS, mode: oldTheme === 'dark' ? 'dark' : DEFAULTS.mode };
  try {
    return { ...start, ...(JSON.parse(saved ?? '{}') as Partial<Prefs>) };
  } catch {
    return start;
  }
};
const read = () => {
  try {
    return readPrefs(localStorage.getItem(PREFS_KEY), localStorage.getItem('farmx-vet-theme'));
  } catch {
    return DEFAULTS;
  }
};
let now = read();
const listeners = new Set<() => void>();
const system = () => window.matchMedia('(prefers-color-scheme: dark)');
export const isDark = (p: Prefs) => p.mode === 'dark' || (p.mode === 'system' && system().matches);

const apply = () => {
  const root = document.documentElement;
  Object.assign(root.dataset, now);
  root.classList.toggle('dark', isDark(now));
  loadFont(now.font);
};
export const startPrefs = () => {
  apply();
  system().addEventListener('change', () => {
    apply();
    listeners.forEach((l) => l());
  });
};
export const setPrefs = (p: Partial<Prefs>) => {
  now = { ...now, ...p };
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(now));
  } catch {
    // Storage is blocked: the choice lasts until the tab is closed.
  }
  apply();
  listeners.forEach((l) => l());
};
export const usePrefs = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => now,
  );
