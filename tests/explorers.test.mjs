// More than one explorer on a device. Nobody is called Zayn unless their save is Zayn's.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chromium, VIEWPORTS, ROOT, open, tap, go, newExplorer, setName, toMap, playRound, readSave, shot, URL0 } from './helpers.mjs';
import { serve } from '../tools/serve.mjs';

const [PHONE, TABLET, DESKTOP] = VIEWPORTS;
const V3 = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/fixtures/v3-export.json'), 'utf8'));
const seed = raw => { if (!localStorage.getItem('creek-catcher-v2')) localStorage.setItem('creek-catcher-v2', raw); };
const withV3 = { content: `(${seed})(${JSON.stringify(JSON.stringify(V3.data))})` };
let browser;
test.before(async () => { browser = await chromium.launch(); });
test.after(async () => { await browser.close(); });

test('a new device is one tap to play; nothing says Zayn; the name comes later', async () => {
  const ctx = await browser.newContext({ viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage(); const errors = []; page.on('pageerror', e => errors.push(String(e)));
  await ctx.route(/^https?:\/\//, r => r.abort());
  await page.goto(URL0 + '?trail=0');
  await page.waitForSelector('#v-who.on #playbtn');
  assert.ok(!/Zayn/.test(await page.locator('body').innerText()), 'no name is assumed');
  assert.equal(await page.locator('#v-who input').count(), 0, 'nothing to fill in before playing');
  await page.screenshot({ path: path.join(ROOT, 'tests/screenshots/tablet-home-new.png') });
  const h = { page, ctx, vp: { ...TABLET }, errors };
  await tap(h, page.locator('#playbtn'));
  await page.waitForSelector('#v-field.on #field .site', { timeout: 10000 });          // one tap, and he is turning logs over
  await setName(h, 'Mia');
  await toMap(h);
  assert.match(await page.locator('.mapme').innerText(), /Mia/);
  await go(h, 'forest');
  await playRound(h, () => 'pin');
  await tap(h, page.locator('.tab[data-v=museum]'));
  await page.waitForSelector('#foam .spec');
  await tap(h, page.locator('#foam .spec').first()); await tap(h, page.locator('#pin'));
  assert.match(await page.locator('#foam .spec.pinned .label').first().innerText(), /Found by Mia/);
  assert.ok(!/Zayn/.test(await page.locator('body').innerText()));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test("Zayn's collection stays his; a second explorer starts empty; switching keeps both", async () => {
  // over a web server, as on the iPad: Chromium can drop storage written just before reloading a file:// page
  const srv = await serve(0);
  const h = await open(browser, DESKTOP, { url: `http://127.0.0.1:${srv.address().port}/`, offline: false, place: null, init: withV3 });
  const { page } = h;
  assert.match(await page.locator('.mapme').innerText(), /Zayn[\s\S]*22 badges/, 'one explorer goes straight in');
  const before = await page.evaluate(() => localStorage.getItem('creek-catcher-v2'));
  await tap(h, page.locator('.tab[data-v=me]'));
  await tap(h, page.locator('#meswitch'));
  await page.waitForSelector('#v-who.on #playbtn[data-who=p1]');
  assert.match(await page.locator('#playbtn').innerText(), /Zayn · 22 badges/);
  await newExplorer(h, 'Ava');
  assert.match(await page.locator('.mapme').innerText(), /Ava[\s\S]*0 badges/);
  await go(h, 'forest'); await playRound(h, () => 'release');
  assert.equal(await page.evaluate(() => localStorage.getItem('creek-catcher-v2')), before, "Ava's game never touched Zayn's save");
  // reopening the game now asks who is playing
  await page.reload(); await page.waitForSelector('#v-who.on #playbtn');
  assert.match(await page.locator('#playbtn').innerText(), /Ava/, 'the last one to play is the big Play button');
  assert.equal(await page.locator('.homeface[data-who=p1]').count(), 1, 'Zayn taps his own face');
  await shot(h, 'who-two');
  await tap(h, page.locator('.homeface[data-who=p1]'));
  await page.waitForSelector('#v-field.on #play:not([hidden])');
  assert.equal(await page.locator('#field .site').count() + await page.locator('#field.trail').count() > 0, true, 'straight back into play');
  await toMap(h);
  assert.match(await page.locator('.mapme').innerText(), /Zayn[\s\S]*22 badges/);
  await tap(h, page.locator('.tab[data-v=museum]')); await page.waitForSelector('#foam .spec');
  assert.equal(await page.locator('#foam .spec').count(), V3.data.placed.length);
  assert.deepEqual(h.errors, []);
  await h.ctx.close(); srv.close(); srv.closeAllConnections && srv.closeAllConnections();
});

test('a backup file can join as a new explorer, photos and all', async () => {
  const h = await open(browser, TABLET, { place: null, explorer: 'Leo' });
  const { page } = h;
  await tap(h, page.locator('.tab[data-v=museum]'));
  await page.locator('#impfile').setInputFiles(path.join(ROOT, 'tests/fixtures/v3-export.json'));
  await page.waitForSelector('#asnew');
  assert.match(await page.locator('#asnew').innerText(), /Zayn/);
  await tap(h, page.locator('#asnew'));
  await page.waitForFunction(() => /22/.test(document.getElementById('tally').textContent));
  await tap(h, page.locator('.tab[data-v=guide]'));
  await tap(h, page.locator('.gcard[data-id=bess-beetle]'));
  await page.waitForSelector('#sheet.on .recphoto');
  await tap(h, page.locator('#sheet #ok'));
  // Leo is still there, with his own empty museum and no photo
  await tap(h, page.locator('.tab[data-v=me]')); await tap(h, page.locator('#meswitch'));
  await page.waitForSelector('#playbtn');
  const names = [(await page.locator('#playbtn').innerText()), ...(await page.locator('.homeface b').allInnerTexts())].join(' ');
  assert.match(names, /Zayn/); assert.match(names, /Leo/);
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});
