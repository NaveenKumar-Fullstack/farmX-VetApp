/* Makes the web panel from the client's front end.
   front/  the client's "2_Front_end" folder, exactly as received. For a new version, replace the folder and build again.
   dist/   the panel: the client's desktop page plus the few browser changes below. */
import { execFileSync } from 'node:child_process';
import { cpSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const at = (p) => fileURLToPath(new URL(p, import.meta.url));

/** Replaces text that must occur, so a new client version that moved it stops the build instead of losing the fix. */
export const swap = (html, from, to) => {
  if (!html.includes(from)) throw new Error('Not found in the client source: ' + from);
  return html.replaceAll(from, () => to);
};
/** Fixes that both the panel and the phone app need. */
export const fix = (html) => {
  // pdf.js 3.11 can be made to run code by a harmful PDF (CVE-2024-4367). This switch closes that hole.
  html = swap(html, '.arrayBuffer() }).promise', '.arrayBuffer(), isEvalSupported: false }).promise');
  // On a device in dark mode the first tap on "Light or dark" did nothing.
  html = swap(html, "mode = mode === 'dark' ? 'light' : 'dark';", "mode = (mode === 'auto' ? matchMedia('(prefers-color-scheme: dark)').matches : mode === 'dark') ? 'light' : 'dark';");
  // Sign-in: auth/. Its card (Security in the app, Account in the panel) sits above Appearance in My details.
  html = swap(html, '${lookH()}${skH()}', "${window.FXAUTH ? FXAUTH.card() : ''}${lookH()}${skH()}");
  html = swap(html, '</head>', `<style id="cssAuth">\n${readFileSync(at('auth/auth.css'), 'utf8')}</style>\n</head>`);
  return swap(html, '</body>', `<script>\n${readFileSync(at('auth/auth.js'), 'utf8')}</script>\n</body>`);
};
export const files = (dir, base = '') =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(dir, e.name), base + e.name + '/') : [base + e.name]));

export function buildPanel() {
  execFileSync(process.execPath, [at('front/build.mjs')], { stdio: 'inherit' });
  const out = at('dist');
  rmSync(out, { recursive: true, force: true });
  cpSync(at('front/dist/desktop'), out, { recursive: true });

  let html = fix(readFileSync(join(out, 'index.html'), 'utf8'));
  html = swap(html, '<title>FarmX Vet</title>', '<title>FarmX Vet</title>\n<meta name="robots" content="noindex">');
  // The desktop page has no service worker; in a browser it keeps the panel working without a signal.
  html = swap(html, '</body>', `<script>if ('serviceWorker' in navigator && location.hostname !== 'localhost') navigator.serviceWorker.register('sw.js').catch(() => {});</script>\n</body>`);
  writeFileSync(join(out, 'index.html'), html);

  const id = [...html].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7) >>> 0;
  const list = ['./', ...files(out).map((f) => './' + f)];
  writeFileSync(
    join(out, 'sw.js'),
    readFileSync(at('front/html/sw.template.js'), 'utf8').replace('__VERSION__', id.toString(36)).replace('__FILES__', JSON.stringify(list)),
  );
  console.log(`dist: vet panel, ${list.length} files`);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) buildPanel();
