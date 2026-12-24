import { toast } from 'sonner';

/** What the shared vet tools need from the browser. The app has its own copy of this file. */
export const readJson = async <K>(key: string): Promise<K | null> => {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') as K | null;
  } catch {
    return null;
  }
};
export const writeJson = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage is full or blocked: the work stays in this tab only.
  }
};
export const say = (text: string, kind: 'ok' | 'error' = 'ok') =>
  kind === 'error' ? toast.error(text) : toast.success(text);
/** Saves the text as a file. */
export const shareText = (title: string, text: string) => {
  const a = document.createElement('a');
  // The mark at the start lets Excel read ₹ and Indian scripts in a CSV.
  a.href = URL.createObjectURL(new Blob(['\ufeff' + text], { type: 'text/plain;charset=utf-8' }));
  a.download = title;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast.success(`${title} saved`);
};
export const pickText: null | ((accept: string) => Promise<{ name: string; text: string } | null>) = (
  accept,
) =>
  new Promise((done) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    input.oncancel = () => done(null);
    input.onchange = async () => {
      const f = input.files?.[0];
      done(f ? { name: f.name, text: await f.text() } : null);
    };
    input.click();
  });
export const printPage: null | (() => void) = () => window.print();
export const phone = false;
