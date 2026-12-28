/* Opens every screen of the panel in Chrome at three sizes and tries the main jobs: node test/panel.mjs
   Pictures go to test/shots. Uses the Chrome installed on the computer. */
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { serve } from '../serve.mjs';

const SCREENS = ['feed:home', 'feed:farms', 'vet:cal', 'vet:cases', 'vet:vac', 'vet:rxs', 'vet:labs', 'vet:chat', 'vet:gal', 'vet:me', 'feed:check', 'feed:need', 'feed:ing', 'feed:premix', 'feed:form', 'feed:plan', 'feed:buy', 'feed:flock', 'feed:profit', 'feed:safe', 'feed:res', 'feed:copi', 'feed:nir', 'feed:bio', 'feed:mill', 'feed:set'];
const dir = new URL('../dist', import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const shots = new URL('shots/', import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
mkdirSync(shots, { recursive: true });
const server = await serve(decodeURIComponent(dir), 5187);
const browser = await chromium.launch({ channel: 'chrome' });
let failed = 0;
const ok = (name, good, note = '') => {
  if (!good) failed++;
  console.log(good ? 'ok  ' : 'FAIL', name, good ? '' : note);
};
const open = async (width, height, extra = {}) => {
  const ctx = await browser.newContext({ viewport: { width, height }, acceptDownloads: true, ...extra });
  await ctx.addInitScript(() => (localStorage.fx_auth ??= JSON.stringify({ phone: '9000000000', at: 1 }))); // signed in; test/auth.mjs covers signing in
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 200)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 200)));
  page.on('request', (r) => /^https?:/.test(r.url()) && !r.url().startsWith('http://localhost:5187') && errors.push('outside request ' + r.url()));
  page.on('response', (r) => r.status() >= 400 && errors.push(r.status() + ' ' + r.url()));
  await page.goto('http://localhost:5187/');
  await page.waitForFunction(() => window.FX && document.querySelector('#main').innerText.length > 200);
  return { ctx, page, errors };
};

const layout = async (w, h, scheme) => {
  const { ctx, page, errors } = await open(w, h, { colorScheme: scheme });
  const bad = [];
  for (const s of SCREENS) {
    await page.evaluate((k) => FX.nav(k), s);
    await page.waitForTimeout(w === 1440 ? 450 : 120);
    const r = await page.evaluate(() => {
      const m = document.querySelector('#main');
      const broken = [...document.images].filter((i) => i.complete && !i.naturalWidth && i.getAttribute('src')).map((i) => i.getAttribute('src'));
      return { over: m.scrollWidth - m.clientWidth, dead: /could not open/i.test(m.innerText), broken, font: getComputedStyle(document.body).fontFamily };
    });
    if (r.over > 1 || r.dead || r.broken.length || !/Inter/.test(r.font)) bad.push(s + ' ' + JSON.stringify(r));
    if (w === 1440) await page.screenshot({ path: `${shots}${s.replace(':', '_')}${scheme === 'dark' ? '_dark' : ''}.png` });
  }
  ok(`26 screens ${w}x${h} ${scheme}`, !bad.length && !errors.length, [...bad, ...errors].join('\n     '));
  await ctx.close();
};

const jobs = async () => {
  const { ctx, page, errors } = await open(1440, 900);
  const main = () => page.evaluate(() => document.querySelector('#main').innerText);
  const click = (t) => page.evaluate((x) => [...document.querySelectorAll('#main button,dialog[open] button')].find((b) => b.innerText.includes(x)).click(), t);
  await page.evaluate(() => FX.nav('feed:check'));
  await page.waitForTimeout(400);
  await click('FarmX layer formula.pdf');
  await page.waitForFunction(() => document.querySelector('#main').innerText.includes('From FarmX layer formula.pdf'), null, { timeout: 15000 }).catch(() => {});
  ok('PDF formula is read', (await main()).includes('From FarmX layer formula.pdf'));
  await page.evaluate(() => FX.nav('feed:plan'));
  await page.waitForTimeout(400);
  await click('Closing stock.xlsx');
  await page.waitForFunction(() => document.querySelector('#main').innerText.includes('18 items'), null, { timeout: 15000 }).catch(() => {});
  ok('Excel stock list is read', (await main()).includes('18 items'));

  await page.evaluate(() => FX.act('vet', 'open:' + JSON.parse(localStorage.fx_vet_rx_v1).rx[0].id));
  await page.waitForTimeout(500);
  const [pdf] = await Promise.all([page.waitForEvent('download', { timeout: 20000 }), click('Download PDF')]);
  ok('Prescription PDF downloads', /\.pdf$/.test(pdf.suggestedFilename()));
  const [backup] = await Promise.all([page.waitForEvent('download', { timeout: 10000 }), page.evaluate(() => FX.act('feed', 'bkOut'))]);
  ok('Backup downloads', /json/.test(backup.suggestedFilename()));

  for (const [tool, act, word] of [['vet', 'cnew', 'Case report'], ['vet', 'vnew', 'schedule'], ['vet', 'new', 'prescription'], ['feed', 'fNew', 'formula']]) {
    await page.evaluate(([t, a]) => FX.act(t, a), [tool, act]);
    await page.waitForTimeout(500);
    const seen = await page.evaluate(() => document.body.innerText);
    ok('New: ' + act, seen.toLowerCase().includes(word.toLowerCase()));
    await page.screenshot({ path: `${shots}new_${act}.png` });
    await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close()));
  }
  await page.evaluate(() => FX.nav('feed:set'));
  await page.waitForTimeout(300);
  const name = page.locator('#main input[type=text], #main input.f').first();
  await name.fill('Dr. Test');
  await page.keyboard.press('Tab');
  await page.waitForTimeout(1200);
  await page.reload();
  await page.waitForFunction(() => window.FX && document.querySelector('#main').innerText.length > 200);
  ok('A change is still there after reload', (await page.evaluate(() => localStorage.fx_intel_v1)).includes('Dr. Test'));
  ok('No page errors while working', !errors.length, errors.join('\n     '));
  await ctx.close();
};

await Promise.all([layout(1440, 900, 'light'), layout(1440, 900, 'dark'), layout(980, 640, 'light'), layout(1920, 1040, 'light'), jobs()].map((p) => p.catch((e) => ok('run', false, e.message))));
await browser.close();
server.close();
console.log(failed ? `${failed} failed` : 'All passed');
process.exit(failed ? 1 : 0);
