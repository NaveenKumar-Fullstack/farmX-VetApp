/* Builds both versions of FarmX Vet and Feed from the same source.
   Run: node build.mjs     Needs Node 18 or newer. No packages to install.
     dist/web     the full tool for computers, tablets and browsers
     dist/phone    the phone app: same tools, phone frame, tab bar, create sheet, splash and intro
     dist/desktop  the page inside the desktop app: the full tool in one palette, libraries included, data saved to files
   Parts in a folder are joined in file-name order, so the number at the front of each file name is its place. */
import { readFileSync as read, writeFileSync as write, readdirSync as list, mkdirSync, rmSync, cpSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const text = (p) => read(join(root, p), 'utf8');
const folder = (p) => list(join(root, p)).filter((f) => f.endsWith('.js')).sort().map((f) => text(join(p, f))).join('');
const script = (code) => `<script>\n${code}</script>`;
const must = (s, from, to) => {
  if (s.split(from).length !== 2) throw new Error('Expected once in the source: ' + from.slice(0, 80));
  return s.replace(from, () => to);
};

const look = text('js/look/look.js'), hub = text('js/hub/hub.js'), clinic = folder('js/clinic'), feed = folder('js/feed'), banner = text('js/banner/vets.js');
const cssOff = "document.getElementById('cssVet').disabled = true;\n"; // the hub switches the clinic styles on when a clinic screen opens
const styles = (f, v) => `<style id="cssFeed">\n${f}</style>\n<style id="cssVet">\n${v}</style>`;
const head = `<link rel="icon" href="favicon.ico" sizes="48x48"><link rel="icon" type="image/png" sizes="32x32" href="icons/favicon-32.png"><link rel="apple-touch-icon" href="icons/apple-touch-icon.png"><link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#e2431a">\n`;
const offline = `if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});\n`;
const page = (css, scripts) => must(must(must(text('html/index.template.html'), '{{css}}', css), '{{scripts}}', scripts.map(script).join('\n')), '</head>', head + '</head>');

/* ---------- full tool ---------- */
const web = page(styles(text('css/feed.css'), text('css/clinic.css')), [look, cssOff, hub, clinic, feed, banner, offline]);

/* ---------- phone app ---------- */
// The small-screen rules are always on, large-screen rules never. Screen units follow the app area (--vw, --vh), so the app also works inside the frame on a computer.
const phoneCss = (css) =>
  css
    .replace(/@media ?([^{]*)\{/g, (all, q) => {
      if (q.includes('print')) return all;
      const w = /\(max-width: ?(\d+)px\)/.exec(q);
      if (w) return +w[1] >= 420 ? `@media ${q.replace(/\(max-width: ?\d+px\)( and )?/, '').trim() || 'all'} {` : all;
      return q.includes('min-width') ? '@media not all {' : all;
    })
    .replace(/(?<![\w.#-])(\d*\.?\d+)vw\b/g, (_, n) => (n === '100' ? 'var(--vw)' : `calc(var(--vw)*${n / 100})`))
    .replace(/(?<![\w.#-])(\d*\.?\d+)(?:d|s)?vh\b/g, (_, n) => (n === '100' ? 'var(--vh)' : `calc(var(--vh)*${n / 100})`));
// words for a finger instead of a mouse
const WORDS = [
  ['Everything is stored on this computer', 'Everything is stored on this device'],
  ['so anyone at this computer', 'so anyone using this device'],
  ['Drop a performance report here', 'Add a performance report'],
  ['Drop a FarmX feed formula here', 'Add a feed formula'],
  ['Drop the production report here', 'Add the production report'],
  ['From the Gallery. Drag one onto the box, or tap it.', 'From the Gallery'],
  ['Drop a newer stock list here', 'Add a newer stock list'],
  ['Drop the stock list here', 'Add the stock list'],
  ['Drop files for this farm here', 'Add files for this farm'],
  ['Drop the performance report here', 'Add the performance report'],
  ['Drop a performance report to fill farms and sheds', 'Farms and sheds fill in from the file'],
  ['Drop a performance report above, or', 'Add a performance report above, or'],
  ['Drop the customer’s stock list, add', 'Add the customer’s stock list,'],
];
const words = (s) => WORDS.reduce((t, [a, b]) => t.replaceAll(a, b), s);
// one palette: Ember
const lookPhone = look.replace(/\bo\.set\(cur\);(?=\s*return \(?window\.LOOK)/, "for (const k in T) if (k !== 'ember') delete T[k];\n  cur = 'ember';\n  o.set(cur);");
if (lookPhone === look) throw new Error('look.js: start line not found');
const themes = /<div class="ch"><h2>Colour theme<\/h2>[\s\S]*?(?=<div class="seg sg3" role="group" aria-label="Light or dark")/;
if (!themes.test(clinic)) throw new Error('appearance card not found');
const clinicPhone = clinic.replace(themes, '<div class="ch"><h2>Appearance</h2></div>');
const last = feed.lastIndexOf('FX.start();');
const feedPhone = feed.slice(0, last) + text('js/phone/home.js') + 'window.FXstart = () => FX.start();\n' + feed.slice(last + 11);
let phone = page(styles(phoneCss(text('css/feed.css')), phoneCss(text('css/clinic.css'))) + `\n<style id="cssApp">\n${text('css/phone.css')}</style>`,
  [look === lookPhone ? look : lookPhone, cssOff, hub, words(clinicPhone), words(feedPhone), banner, text('js/phone/shell.js') + 'FXstart();\n', offline]);
phone = must(phone, '<aside id="side">', '<div id="phone"><aside id="side">');
phone = must(phone, '<div id="prt"></div>', '</div><div id="prt"></div>');
phone = must(phone, 'initial-scale=1"', 'initial-scale=1, viewport-fit=cover"');
phone = must(phone, '<title>FarmX Vet and Feed</title>', '<title>FarmX Vet</title>');

/* ---------- desktop app ---------- */
const local = (t) => t.replaceAll('https://cdnjs.cloudflare.com/ajax/libs/', 'lib/'); // nothing is fetched from the internet
const clinicSave = `        localStorage.setItem(KEY, JSON.stringify(S));`;
// clinic records also go to a file; the last change is written when the window closes
const clinicDesk = must(clinicPhone, clinicSave, `        const j = JSON.stringify(S);\n        localStorage.setItem(KEY, j);\n        window.fxd?.clinic(j);`)
  .replace("  const KEY = 'fx_vet_rx_v1';\n", (k) => k + "  addEventListener('beforeunload', () => {\n    const j = JSON.stringify(S);\n    localStorage.setItem(KEY, j);\n    window.fxd?.clinicNow(j);\n  });\n");
let desktop = page(styles(text('css/feed.css'), text('css/clinic.css')) + `\n<style id="cssDesk">\n${text('css/desktop.css')}</style>`, [lookPhone, cssOff, hub, local(clinicDesk), local(feed), banner]);
desktop = must(desktop, '<nav id="nav"', '<nav id="nav"').replace(/(<img id="logo"[^>]*>)/, (m) => m + text('html/wordmark.svg').trim());
desktop = must(desktop, '<title>FarmX Vet and Feed</title>', '<title>FarmX Vet</title>');
desktop = must(desktop, '<link rel="manifest" href="manifest.webmanifest">', '');

/* ---------- write ---------- */
for (const [name, html] of [['web', web], ['phone', phone], ['desktop', desktop]]) {
  const out = join(root, 'dist', name);
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  cpSync(join(root, 'public'), out, { recursive: true, filter: (p) => name === 'web' || !/art[\\/](?!ember)/.test(p) });
  if (name === 'desktop') {
    cpSync(join(root, 'desktop/lib'), join(out, 'lib'), { recursive: true });
    rmSync(join(out, 'manifest.webmanifest'));
    write(join(out, 'index.html'), html);
    console.log(`dist/desktop: ${(html.length / 1024).toFixed(0)} KB page`);
    continue;
  }
  write(join(out, 'index.html'), html);
  const files = [];
  const walk = (d, p) => { for (const e of list(join(d), { withFileTypes: true })) e.isDirectory() ? walk(join(d, e.name), p + e.name + '/') : files.push(p + e.name); };
  walk(out, '');
  const id = [...html].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7) >>> 0;
  write(join(out, 'sw.js'), text('html/sw.template.js').replace('__VERSION__', id.toString(36)).replace('__FILES__', JSON.stringify(files.filter((f) => f !== 'sw.js').map((f) => './' + f))));
  console.log(`dist/${name}: ${(html.length / 1024).toFixed(0)} KB page, ${files.length} files`);
}
