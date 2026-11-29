// More than one explorer on a device. Nobody is called Zayn unless their save is Zayn's.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chromium, VIEWPORTS, ROOT, open, tap, go, newExplorer, setName, toMap, playRound, readSave, shot, URL0, pinFirst } from './helpers.mjs';
import { serve } from '../tools/serve.mjs';

const [PHONE, TABLET, DESKTOP] = VIEWPORTS;
const V3 = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/fixtures/v3-export.json'), 'utf8'));
const seed = raw => { if (!localStorage.getItem('creek-catcher-v2')) localStorage.setItem('creek-catcher-v2', raw); };
const withV3 = { content: `(${seed})(${JSON.stringify(JSON.stringify(V3.data))})` };
let browser;
test.before(async () => { browser = await chromium.launch(); });
test.after(async () => { await browser.close(); });

test('a new device makes an explorer in three steps; nothing says Zayn; the name can come later', async () => {
  const ctx = await browser.newContext({ viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage(); const errors = []; page.on('pageerror', e => errors.push(String(e)));
  await ctx.route(/^https?:\/\//, r => r.abort());
  await page.goto(URL0 + '?trail=0');
  // the title page comes first: the name of the game and two equal doors, New player and Existing player (Kameron, 2026-11-29)
  await page.waitForSelector('#v-who.on .titlepage #startbtn');
  assert.match(await page.locator('.titlename').innerText(), /Wild\s+Explorers/);
  assert.equal(await page.locator('#v-who.on button:visible').count(), 2, 'New player and Existing player, nothing else');
  assert.match(await page.locator('#newbtn').innerText(), /New player/);
  assert.match(await page.locator('#startbtn').innerText(), /Existing player/);
  const nb = await page.locator('#newbtn').boundingBox(), eb = await page.locator('#startbtn').boundingBox();
  assert.ok(Math.abs(nb.width - eb.width) < 2 && Math.abs(nb.height - eb.height) < 2, 'the same size');
  assert.ok(Math.abs(nb.y - eb.y) < 2, 'side by side on a tablet');
  assert.equal(await page.locator('nav').isVisible(), false, 'no tabs on the title page');
  await page.screenshot({ path: path.join(ROOT, 'tests/screenshots/tablet-title.png') });
  await page.setViewportSize({ width: 390, height: 844 });
  const nb2 = await page.locator('#newbtn').boundingBox(), eb2 = await page.locator('#startbtn').boundingBox();
  assert.ok(eb2.y > nb2.y + nb2.height - 2 && Math.abs(nb2.width - eb2.width) < 2, 'stacked, the same size, on a phone');
  await page.screenshot({ path: path.join(ROOT, 'tests/screenshots/phone-title.png') });
  await page.setViewportSize({ width: 820, height: 1180 });
  // Existing player with nobody here: the sign-in sheet (name, then number); closing it goes back to the title
  await page.locator('#startbtn').tap();
  await page.waitForSelector('#sheet.on #si-name');
  await page.locator('.sheetx').tap();
  await page.locator('#newbtn').tap();
  assert.ok(!/Zayn/.test(await page.locator('body').innerText()), 'no name is assumed');
  const h = { page, ctx, vp: { ...TABLET }, errors };
  // step 1: choose a look with big buttons
  await page.waitForSelector('.maker .mkdots');
  // one question on the screen at a time: skin first, then hair
  assert.match(await page.locator('.maker .whohead').innerText(), /Pick your skin/);
  assert.equal(await page.locator('.mkgrid [data-slot]').evaluateAll(n => new Set(n.map(x => x.dataset.slot)).size), 1, 'only one thing to pick');
  await page.screenshot({ path: path.join(ROOT, 'tests/screenshots/tablet-maker-skin.png') });
  await tap(h, page.locator('#w-next'));
  await tap(h, page.locator('.mkhead[data-slot=hairStyle][data-i="2"]'));
  await page.screenshot({ path: path.join(ROOT, 'tests/screenshots/tablet-maker-hair.png') });
  await tap(h, page.locator('#w-back'));
  assert.match(await page.locator('.maker .whohead').innerText(), /Pick your skin/, 'Back goes one question back');
  for (let i = 0; i < 9 && !(await page.locator('#w-name').count()); i++) await tap(h, page.locator('#w-next'));
  // step 2: the name can wait
  await page.waitForSelector('#w-name');
  await tap(h, page.locator('#w-later'));
  // step 3: a welcome, then the worlds, with Chestnut Ridge marked as the place to start
  await page.waitForSelector('.mkgo');
  assert.match(await page.locator('.maker').innerText(), /Welcome, explorer!/);
  await tap(h, page.locator('.mkgo'));
  await page.waitForSelector('#v-field.on #map .region', { timeout: 10000 });
  assert.equal((await readSave(page)).profile.look.hairStyle, 2, 'the look he chose is kept');
  await setName(h, 'Mia');
  await toMap(h);
  assert.match(await page.locator('.mapme').innerText(), /Mia/);
  await go(h, 'forest');
  await playRound(h, () => 'pin');
  await tap(h, page.locator('.tab[data-v=museum]'));
  await page.waitForSelector('#foam .spec');
  await pinFirst(h);                                           // pick it up, then push the pin in
  assert.match(await page.locator('#foam .spec.pinned .label').first().innerText(), /[A-Z]{3,}/);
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
  assert.match(await page.locator('#playbtn').innerText(), /Zayn\s+22 badges/);
  await newExplorer(h, 'Ava');
  assert.match(await page.locator('.mapme').innerText(), /Ava[\s\S]*0 badges/);
  await go(h, 'forest'); await playRound(h, () => 'release');
  assert.equal(await page.evaluate(() => localStorage.getItem('creek-catcher-v2')), before, "Ava's game never touched Zayn's save");
  // reopening the game now asks who is playing
  await page.reload(); await page.waitForSelector('#v-who.on #playbtn');
  assert.match(await page.locator('#playbtn').innerText(), /Ava/, 'the last one to play comes first');
  assert.equal(await page.locator('.whocard[data-who=p1]').count(), 1, 'Zayn taps his own card');
  await shot(h, 'who-two');
  await tap(h, page.locator('.whocard[data-who=p1]'));
  await page.waitForSelector('#v-field.on #map .region');                 // then he picks a world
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
  const names = (await page.locator('.whocard[data-who] b').allInnerTexts()).join(' ');
  assert.match(names, /Zayn/); assert.match(names, /Leo/);
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});
