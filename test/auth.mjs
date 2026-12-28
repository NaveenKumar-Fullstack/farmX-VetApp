/* Signing in on the panel, and signing in, PIN and lock on the phone page: node test/auth.mjs   Needs both builds. */
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { serve } from '../serve.mjs';

const at = (p) => fileURLToPath(new URL(p, import.meta.url));
const shots = at('shots/');
mkdirSync(shots, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
let failed = 0;
const run = async (name, dir, port, opts, pre) => {
  const server = await serve(at(dir), port);
  const ctx = await browser.newContext(opts);
  const p = await ctx.newPage();
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  const ok = (n, good) => { if (!good) failed++; console.log(good ? 'ok  ' : 'FAIL', name, n); };
  const shot = async (n) => { await p.waitForTimeout(650); await p.screenshot({ path: `${shots}auth_${name}_${n}.png` }); };
  const text = () => p.locator('#auth').innerText();
  const pin = async (d) => { for (const k of d) await p.click(`#auth [data-k="${k}"]`); await p.waitForTimeout(450); };
  const code = async () => p.locator('#auth .demo b').innerText();
  try {
    await p.goto(`http://localhost:${port}/`);
    await pre?.(p);
    await p.waitForSelector('#auth[open] #auP');
    await shot('1_phone');
    await p.keyboard.press('Escape'); await p.keyboard.press('Escape'); await p.waitForTimeout(150);
    ok('Escape does not skip sign-in', await p.locator('#auth[open]').count() === 1);
    await p.fill('#auP', '12345');
    ok('A short number is refused', await p.locator('#auth .go7').isDisabled());
    await p.fill('#auP', '+91 98765 43210');
    ok('+91 is removed', (await p.inputValue('#auP')) === '9876543210');
    await p.click('#auth .go7');
    await p.waitForSelector('#auO');
    await shot('2_code');
    const c = await code();
    await p.fill('#auO', c === '111111' ? '222222' : '111111');
    await p.waitForTimeout(300);
    ok('A wrong code is refused', /not right/.test(await text()));
    await p.fill('#auO', c);
    if (name === 'panel') {
      await p.waitForSelector('#auth .okk');
      ok('No PIN is asked after the code', !(await p.locator('#auth .pad').count()));
      await p.waitForFunction(() => !document.querySelector('#auth[open]'));
      await p.evaluate(() => (localStorage.fx_lock = JSON.stringify({ salt: 'AAAA', hash: 'x' }))); // left by the earlier version
      await p.reload();
      await p.waitForFunction(() => window.FXAUTH);
      ok('A reload opens the panel at once, old PIN cleared', await p.evaluate(() => !document.querySelector('#auth[open]') && !localStorage.fx_lock));
      await p.evaluate(() => FX.nav('vet:me'));
      await p.waitForSelector('#auC');
      ok('My details has no PIN buttons', !/PIN|Lock/.test(await p.locator('#auC').innerText()));
      await p.locator('#auC').scrollIntoViewIfNeeded();
      await shot('6_security');
      await p.click('#auS');
      ok('Sign out asks first', await p.locator('#auQ[open]').isVisible());
      await shot('7_signout');
      await p.click('#auQ [data-au=stay]');
      ok('Stay signed in keeps the panel open', await p.evaluate(() => !document.querySelector('dialog[open]') && !!localStorage.fx_auth));
      const farms = await p.evaluate(() => FX.tools.vet.data().farms.length);
      const tab = await ctx.newPage();
      await tab.goto(`http://localhost:${port}/`);
      await tab.waitForFunction(() => window.FXAUTH && !document.querySelector('#auth[open]'));
      await p.bringToFront();
      await p.click('#auC [data-au=out]');
      await p.click('#auQ [data-au=outYes]');
      await tab.waitForSelector('#auth[open] #auP', { timeout: 3000 });
      ok('Other tabs sign out too', true);
      ok('Records stay', farms > 0 && (await p.evaluate(() => FX.tools.vet.data().farms.length)) === farms);
      await p.reload();
      await p.waitForSelector('#auth[open] #auP');
      ok('Sign out returns to sign-in', (await p.locator('#auth[open] #auP').count()) === 1);
      const r = await p.locator('#auth').boundingBox();
      ok('Sign-in fills the window', r.width === 1440 && r.height === 900);
      ok('No page errors ' + errors.join(' | '), !errors.length);
      await ctx.close();
      return server.close();
    }
    await p.waitForSelector('#auth .pad');
    await shot('3_pin');
    await pin('1234');
    ok('An easy PIN is refused', /easy to guess/.test(await text()));
    await pin('2580');
    ok('The PIN is asked twice', /again/i.test(await text()));
    await pin('2581');
    ok('Different PINs are refused', /different/.test(await text()));
    await pin('2580');
    await p.waitForSelector('#auth .okk');
    await shot('4_done');
    await p.waitForFunction(() => !document.querySelector('#auth[open]'));
    ok('The PIN itself is not stored', !(await p.evaluate(() => localStorage.fx_lock)).includes('2580'));

    await p.reload();
    await p.waitForSelector('#auth .pad');
    await shot('5_lock');
    ok('Reload asks for the PIN', /Enter your PIN/.test(await text()));
    for (let i = 0; i < 5; i++) await pin('9999');
    ok('Five wrong PINs pause the pad', /Too many wrong PINs/.test(await text()) && (await p.locator('#auth [data-k="1"]').isDisabled()));
    await p.reload();
    await p.waitForSelector('#auth .pad');
    ok('The pause survives a reload', /Too many wrong PINs/.test(await text()));
    await p.evaluate(() => { const l = JSON.parse(localStorage.fx_lock); l.until = 0; localStorage.fx_lock = JSON.stringify(l); });
    await p.reload();
    await p.waitForSelector('#auth .pad');
    await p.keyboard.type('2580', { delay: 40 });
    await p.waitForFunction(() => !document.querySelector('#auth[open]'), null, { timeout: 5000 });
    ok('The right PIN opens the app', true);

    await p.evaluate(() => FX.nav('vet:me'));
    await p.waitForSelector('#auC');
    ok('The number is in My details', (await p.evaluate(() => FX.tools.vet.me().tel)) === '+91 9876543210');
    await p.locator('#auC').scrollIntoViewIfNeeded();
    await shot('6_security');
    await p.click('.tbr [data-x=more]');
    await p.locator('#auM').scrollIntoViewIfNeeded();
    await shot('7_more');
    await p.click('#auM');
    ok('Sign out asks first', await p.locator('#auQ[open]').isVisible());
    await shot('8_signout');
    await p.click('#auQ [data-au=stay]');
    ok('Stay signed in', await p.evaluate(() => !!localStorage.fx_auth && !!localStorage.fx_lock));
    await p.click('#allX');
    await p.click('#auC [data-au=lockNow]');
    ok('Lock now', await p.locator('#auth .pad').count() === 1);
    const farms = await p.evaluate(() => FX.tools.vet.data().farms.length);
    await p.click('#auth [data-au=forgot]');
    await p.waitForSelector('#auP');
    await p.fill('#auP', '9876543210');
    await p.click('#auth .go7');
    await p.waitForSelector('#auO');
    await p.fill('#auO', await code());
    await p.click('#auth [data-au=skip]');
    await p.waitForFunction(() => !document.querySelector('#auth[open]'));
    await p.click('.tbr [data-x=more]');
    await p.click('#auM');
    await p.click('#auQ [data-au=outYes]');
    await p.waitForSelector('#auth[open] #auP');
    ok('Sign out closes every sheet', (await p.locator('dialog[open]').count()) === 1);
    ok('Forgot PIN signs in again, records stay', farms > 0 && (await p.evaluate(() => FX.tools.vet.data().farms.length)) === farms);
  } catch (e) {
    ok('run: ' + e.message.split('\n')[0], false);
    await p.screenshot({ path: `${shots}auth_${name}_error.png` });
  }
  ok('No page errors ' + errors.join(' | '), !errors.length);
  await ctx.close();
  server.close();
};
await Promise.all([
  run('panel', '../dist', 5190, { viewport: { width: 1440, height: 900 } }),
  run('phone', '../../vetApp/www', 5191, { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, async (p) => {
    await p.waitForSelector('.itr.go', { timeout: 5000 });
    if (await p.locator('#auth[open]').count()) throw new Error('sign-in opened over the intro');
    await p.click('.itr [data-i=end]');
  }),
  run('small', '../../vetApp/www', 5192, { viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true, colorScheme: 'dark' }, async (p) => {
    await p.waitForSelector('.itr.go', { timeout: 5000 });
    await p.click('.itr [data-i=end]');
  }),
]);
await browser.close();
console.log(failed ? `${failed} failed` : 'All passed');
process.exit(failed ? 1 : 0);
