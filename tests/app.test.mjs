// Browser tests for the Phase 0 fixes: migration in place, restore from a file,
// offline, fonts, renderer, read-aloud, overlays, profile.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chromium, VIEWPORTS, ROOT, open, tap, go, readSave, shot, allSpecs } from './helpers.mjs';
import { serve } from '../tools/serve.mjs';
import { LEGACY_IDS } from '../src/js/data.js';

const [PHONE, TABLET, DESKTOP] = VIEWPORTS;
const V3 = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/fixtures/v3-export.json'), 'utf8'));
const seedV3 = raw => { if (!localStorage.getItem('creek-catcher-v2')) localStorage.setItem('creek-catcher-v2', raw); };
let browser;
test.before(async () => { browser = await chromium.launch(); });
test.after(async () => { await browser.close(); });

test('a version 3 save already on the device is upgraded in place, with a copy kept', async () => {
  const h = await open(browser, DESKTOP, { init: { content: `(${seedV3})(${JSON.stringify(JSON.stringify(V3.data))})` } });
  const { page } = h;
  const s = await readSave(page);
  assert.equal(s.meta.version, 5);
  assert.equal(Object.keys(s.found).length, Object.keys(V3.data.found).length);
  assert.equal(s.placed.length, V3.data.placed.length);
  assert.ok(s.found['bess-beetle'] && !s.found.bess);
  const kept = await page.evaluate(() => localStorage.getItem('creek-catcher-v2.backup-v3'));
  assert.deepEqual(JSON.parse(kept), V3.data, 'the untouched version 3 save is kept beside the new one');

  await tap(h, page.locator('.tab[data-v=museum]'));
  await page.waitForSelector('#foam .spec');
  assert.match(await page.locator('#foam .spec.pinned .label').first().innerText(), /[A-Z]{3,}/);
  const pos = await allSpecs(h);                                      // every case of every world
  assert.equal(pos.length, V3.data.placed.length);
  // exact positions: the case is hand-arranged
  const W = await page.evaluate(() => document.getElementById('foam').clientWidth), H = await page.evaluate(() => document.getElementById('foam').clientHeight);
  V3.data.placed.forEach(p => {
    const q = pos.find(r => r[0] === (LEGACY_IDS[p.id] || p.id)) || pos.find(r => r[0] === p.id);
    assert.ok(q, p.id + ' is in some case');
    assert.equal(q[1], Math.max(34, Math.min(W - 34, p.x))); assert.equal(q[2], Math.max(34, Math.min(H - 34, p.y)));
  });
  assert.match(await page.locator('#tally').innerText(), /22 badges/);
  await shot(h, 'v3-museum');
  await tap(h, page.locator('.tab[data-v=guide]'));
  await page.waitForSelector('.gcard.mastered');
  await shot(h, 'v3-guide');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('a hostile save file cannot put markup on the page through a photo', async () => {
  const h = await open(browser, TABLET);
  const { page } = h;
  const v3 = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/fixtures/v3-export.json'), 'utf8'));
  const realPhoto = Object.values(v3.photos || {}).find(v => typeof v === 'string' && v.startsWith('data:image/jpeg;base64,'));
  const evil = { ...v3, photos: {
    'bess-beetle:wild': 'data:image/png;base64,AAAA" onerror="window.__pwned=1" x="',
    'bess-beetle:physical': 'data:image/svg+xml;base64,PHN2ZyBvbmxvYWQ9IndpbmRvdy5fX3B3bmVkPTEiLz4=',
    ...(realPhoto ? { 'slug:wild': realPhoto } : {}) } };
  const file = path.join(ROOT, 'tests/screenshots/evil-save.json'); fs.writeFileSync(file, JSON.stringify(evil));
  await page.locator('#impfile').setInputFiles(file);
  await page.waitForSelector('#yes'); await tap(h, page.locator('#yes'));
  await page.waitForFunction(() => /22 badges/.test(document.getElementById('tally').textContent));
  await page.waitForTimeout(800);
  await tap(h, page.locator('.tab[data-v=guide]'));
  await tap(h, page.locator('.gcard[data-id=bess-beetle]'));
  await page.waitForTimeout(800);
  assert.equal(await page.evaluate(() => window.__pwned), undefined, 'nothing ran');
  assert.equal(await page.locator('[onerror], [onload]').count(), 0, 'no handler attribute reached the page');
  assert.equal(await page.locator('#sheet img.recphoto').count(), 0, 'the hostile photos were dropped');
  fs.unlinkSync(file); await h.ctx.close();
});

test('a version 3 export file restores through Backup, photo included', async () => {
  const h = await open(browser, TABLET);
  const { page } = h;
  await page.locator('#impfile').setInputFiles(path.join(ROOT, 'tests/fixtures/v3-export.json'));
  await page.waitForSelector('#yes');
  assert.match(await page.locator('#card').innerText(), /22 collected/);
  await tap(h, page.locator('#yes'));
  await page.waitForFunction(() => /22 badges/.test(document.getElementById('tally').textContent));
  const s = await readSave(page);
  assert.equal(s.found['bess-beetle'].wild.note, 'Under a log by the creek. It squeaked.');
  await tap(h, page.locator('.tab[data-v=guide]'));
  await tap(h, page.locator('.gcard[data-id=bess-beetle]'));
  await page.waitForSelector('#sheet.on .recphoto');
  assert.match(await page.locator('#fieldrec').innerText(), /FOUND IN THE WILD[\s\S]*Loyalhanna Creek, PA[\s\S]*IN ZAYN’S REAL CASE/);
  await shot(h, 'restored-detail');
  // and the round trip: what this build exports, it can read back
  const exp = await page.evaluate(() => window.__cc.buildExport());
  assert.equal(exp.version, 5); assert.ok(exp.photos['bess-beetle:wild'].startsWith('data:image/jpeg'));
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('a save from a newer build is left exactly as it is', async () => {
  const future = JSON.stringify({ found: { 'bess-beetle': { state: 'studied' } }, placed: [], research: {}, meta: { version: 99 } });
  const h = await open(browser, DESKTOP, { init: { content: `(${seedV3})(${JSON.stringify(future)})` } });
  await tap(h, h.page.locator('.tab[data-v=museum]'));
  await h.page.waitForTimeout(300);
  assert.equal(await h.page.evaluate(() => localStorage.getItem('creek-catcher-v2')), future);
  await h.ctx.close();
});

test('loads with the network disabled: fonts are inside the file', async () => {
  const h = await open(browser, PHONE);
  const { page } = h;
  await page.evaluate(() => document.fonts.ready);
  const faces = await page.evaluate(async () => { await document.fonts.load("600 20px Caveat"); await document.fonts.load("16px 'Special Elite'"); return [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family.replace(/["']/g, '')); });
  assert.ok(faces.includes('Caveat') && faces.includes('Special Elite'), faces.join());
  assert.deepEqual(h.external, [], 'no request left the file');
  assert.ok(!/fonts\.googleapis|https?:\/\/[^"'\s]*\.(js|css|woff)/.test(fs.readFileSync(path.join(ROOT, 'dist/index.html'), 'utf8').replace(/data:[^)]*\)/g, '')));
  await h.ctx.close();
});

test('with sw.js beside it, the page opens again with no connection', async () => {
  const srv = await serve(0);
  const url = `http://127.0.0.1:${srv.address().port}/`;
  const h = await open(browser, PHONE, { url, offline: false });
  const { page, ctx } = h;
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(async () => (await caches.keys()).some(k => k.startsWith('creek-catcher-')) && !!navigator.serviceWorker.controller);
  await page.waitForFunction(async () => { const c = await caches.open((await caches.keys())[0]); return !!(await c.match('./')); });
  await ctx.setOffline(true);
  await new Promise(r => srv.close(r)); srv.closeAllConnections && srv.closeAllConnections();
  await page.reload({ waitUntil: 'domcontentloaded' });
  await tap(h, page.locator('#playbtn'));          // pick the explorer, then the place
  await tap(h, page.locator('#map [data-go=forest]'));
  await page.waitForSelector('#field .site');
  assert.equal(await page.locator('#field .site').count(), 3, 'the game is playable offline');
  await h.ctx.close();
});

test('the bitmap renderer really rasterises (known problem 1)', async () => {
  const h = await open(browser, TABLET, { query: '?renderer=img&debug=1' });
  const { page } = h;
  await page.waitForFunction(() => window.__cc.RASTER.size >= 30, null, { timeout: 60000 });
  assert.ok(await page.evaluate(() => window.__cc.RASTER.has('pill-bug:curl') && window.__cc.RASTER.has('snail')), 'every drawing rasterised, curled pill bug included');
  // gradients survive rasterising: the Hercules beetle bitmap is not a flat black shape
  const colours = await page.evaluate(async () => {
    const r = window.__cc.RASTER.get('eastern-hercules-beetle'); const im = new Image(); im.src = r.src; await im.decode();
    const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const cx = cv.getContext('2d'); cx.drawImage(im, 0, 0);
    const d = cx.getImageData(0, 0, cv.width, cv.height).data, set = new Set();
    for (let i = 0; i < d.length; i += 4 * 97) if (d[i + 3] > 200) set.add((d[i] >> 4) + ',' + (d[i + 1] >> 4) + ',' + (d[i + 2] >> 4));
    return set.size; });
  assert.ok(colours > 6, `gradient rendered (${colours} colour bands)`);
  await tap(h, page.locator('#field .site').first());
  await page.waitForSelector('#closeup .crit img.art');
  // the debug overlay never sits on the tabs or takes their taps (known problem 6)
  await page.waitForSelector('#dbg');
  await tap(h, page.locator('#leave'));
  await page.waitForSelector('#sheet.on #ok'); await tap(h, page.locator('#sheet #ok'));
  await tap(h, page.locator('.tab[data-v=guide]'));
  await page.waitForSelector('#v-guide.on');
  assert.match(await page.locator('#dbg').innerText(), /renderer img\s+raster \d{2}/);
  await shot(h, 'debug-overlay');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('read-aloud: every clue and fact has a speaker that reads that text', async () => {
  const stub = () => {
    window.__said = [];
    window.SpeechSynthesisUtterance = function (t) { this.text = t; };
    Object.defineProperty(window, 'speechSynthesis', { value: { speak: u => window.__said.push(u.text), cancel() {} }, configurable: true });
  };
  const h = await open(browser, PHONE, { init: { content: `(${stub})();(${seedV3})(${JSON.stringify(JSON.stringify(V3.data))})` } });
  const { page } = h;
  await tap(h, page.locator('.tab[data-v=guide]'));
  await tap(h, page.locator('.gcard[data-id=bess-beetle]'));
  await page.waitForSelector('#sheet.on .tc-fact .spk');
  const n = await page.locator('#sheet .morefact').count();
  assert.equal(await page.locator('#sheet .morefact .spk').count(), n, 'a speaker on every extra fact');
  await tap(h, page.locator('#sheet .tc-fact .spk'));
  const fact = await page.evaluate(() => document.querySelector('#sheet .tc-fact .spk').dataset.say);
  assert.deepEqual(await page.evaluate(() => window.__said), [fact]);
  const box = await page.locator('#sheet .tc-fact .spk').boundingBox();
  assert.ok(box.width >= 36 && box.height >= 36, 'big enough for a small finger');
  await shot(h, 'read-aloud');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('the install hint waits until the third visit, shows only on the map, and never covers a sheet', async () => {
  const h = await open(browser, PHONE, { place: null, init: { content: `localStorage.setItem('cc-opens', '2')` } });
  const { page } = h;
  await page.waitForSelector('#map #hshint');
  await tap(h, page.locator('.tab[data-v=museum]'));
  await tap(h, page.locator('#backup'));
  await page.waitForSelector('#s-close');
  assert.equal(await page.locator('#hshint').isVisible(), false);
  await page.locator('#s-close').scrollIntoViewIfNeeded();
  await tap(h, page.locator('#s-close'));
  await h.ctx.close();
  const g = await open(browser, PHONE, { place: null });
  assert.equal(await g.page.locator('#hshint').count(), 0, 'not on the first visit');
  await g.ctx.close();
});


test('profile: the name and place come from the save, not the code', async () => {
  const h = await open(browser, DESKTOP, { init: { content: `(${seedV3})(${JSON.stringify(JSON.stringify(V3.data))})` } });
  const { page } = h;
  await tap(h, page.locator('.tab[data-v=museum]'));
  await tap(h, page.locator('#backup'));
  await page.fill('#p-name', 'Amara');
  await page.selectOption('#p-place', '+');
  await page.fill('#p-new', 'Laurel Hill State Park, PA');
  await tap(h, page.locator('#s-close'));
  const s = await readSave(page);
  assert.equal(s.profile.name, 'Amara'); assert.equal(s.profile.place, 'Laurel Hill State Park, PA');
  assert.equal(s.found['bess-beetle'].place, 'Mercer County Park, NJ', 'earlier finds keep where they were found');
  const src = fs.readdirSync(path.join(ROOT, 'src/js')).filter(f => f.endsWith('.js') && f !== 'config.js').map(f => fs.readFileSync(path.join(ROOT, 'src/js', f), 'utf8')).join('');
  assert.ok(!/['"`][^'"`\n]*(Zayn|Mercer)/.test(src), 'no name or place hardcoded outside config.js');
  await h.ctx.close();
});

test('a button still works while another finger rests on the screen', async () => {
  const h = await open(browser, TABLET, { place: null });
  const { page } = h;
  await page.evaluate(() => {
    const mk = (id, el) => { const r = el.getBoundingClientRect(); return new Touch({ identifier: id, target: el, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }); };
    const thumb = mk(1, document.body), tab = document.querySelector('.tab[data-v=badges]'), finger = mk(2, tab);
    const fire = (el, type, touches, changed) => el.dispatchEvent(new TouchEvent(type, { bubbles: true, touches, changedTouches: changed, targetTouches: touches }));
    fire(document.body, 'touchstart', [thumb], [thumb]);
    fire(tab, 'touchstart', [thumb, finger], [finger]);
    fire(tab, 'touchend', [thumb], [finger]);        // Safari sends no click here; the game must
  });
  await page.waitForSelector('#v-badges.on');
  // and an error can never leave a sheet stuck open
  await tap(h, page.locator('.tab[data-v=museum]'));
  await tap(h, page.locator('#backup'));
  await page.waitForSelector('#sheet.on');
  await page.evaluate(() => setTimeout(() => { throw new Error('test failure'); }, 0));
  await page.waitForSelector('#sheet:not(.on)', { state: 'attached' });
  assert.match(await page.evaluate(() => localStorage.getItem('cc-last-error')), /test failure/);
  await h.ctx.close();
});
