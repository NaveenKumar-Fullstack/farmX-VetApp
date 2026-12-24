import './index.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { App } from '@/app/App';
import { startPrefs } from '@/app/prefs';
import { vaxStore } from '@/vetcore/vaccine/store';
import { themeCss } from '@/vetkit';

// The app's colours come first, so the panel's own palette in index.css wins over them.
const style = document.createElement('style');
style.textContent = themeCss;
document.head.prepend(style);
startPrefs();
// Sample schedules get a new id on every load; a fixed one keeps their links working after a refresh.
vaxStore.s.list.forEach((s, i) => (s.id = `sample-${i + 1}`));

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
