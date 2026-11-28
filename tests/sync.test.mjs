// Online saves: a grown-up turns it on, a family code appears, and the same
// code on another iPad brings every explorer over. The newer save wins and
// the one it replaces is kept aside. Runs against the local stand-in for the
// Netlify function (tools/serve.mjs + deploy/netlify/functions/sync-core.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chromium, VIEWPORTS, open, tap, makeExplorer, readSave, shot } from './helpers.mjs';
import { serve, memory } from '../tools/serve.mjs';

const [, TABLET] = VIEWPORTS;
const V3 = JSON.parse(fs.readFileSync(new URL('./fixtures/v3-export.json', import.meta.url)));
const seed = raw => { if (!localStorage.getItem('creek-catcher-v2')) localStorage.setItem('creek-catcher-v2', raw); };
let browser, srv, url;
test.before(async () => { browser = await chromium.launch(); srv = await serve(0); url = `http://127.0.0.1:${srv.address().port}/`; });
test.after(async () => { await browser.close(); srv.close(); srv.closeAllConnections && srv.closeAllConnections(); });

test('turn on online saves on one iPad, enter the code on another: everyone comes over', async () => {
  // iPad A: Zayn's collection
  const a = await open(browser, TABLET, { url, offline: false, place: null, init: { content: `(${seed})(${JSON.stringify(JSON.stringify(V3.data))})` } });
  await tap(a, a.page.locator('.tab[data-v=me]'));
  await a.page.waitForSelector('#g-on');
  await tap(a, a.page.locator('#g-on'));
  await a.page.waitForSelector('.famcode');
  const code = (await a.page.locator('.famcode').innerText()).trim();
  assert.match(code, /^[a-z]+(-[a-z]+){3}-\d{3}$/, 'four words and three numbers');
  assert.ok([...memory.keys()].some(k => k.startsWith('latest/')), 'saved on the site');
  assert.ok(![...memory.keys()].some(k => k.includes(code)), 'the code itself is never stored');
  await shot(a, 'sync-on');

  // iPad B: a new device. Make an explorer, then use the family code from A.
  const ctx = await browser.newContext({ viewport: { width: TABLET.width, height: TABLET.height }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage(); const errors = []; page.on('pageerror', e => errors.push(String(e)));
  await ctx.addInitScript(() => { localStorage.setItem('cc-dev-unlimited', '1'); localStorage.setItem('cc-skip-title', '1'); });
  await page.goto(url + '?trail=0');
  const b = { page, ctx, vp: TABLET, errors };
  await page.waitForSelector('#v-who.on #playbtn'); await tap(b, page.locator('#playbtn'));
  await makeExplorer(b, 'Leo');
  await page.waitForSelector('#v-field.on #map');
  await tap(b, page.locator('.tab[data-v=me]'));
  await tap(b, page.locator('#g-code'));
  await page.fill('#g-in', code);
  await tap(b, page.locator('#g-ok'));
  await page.waitForSelector('#v-who.on .whocard[data-who]');            // the explorer picker shows who is here now
  const names = (await page.locator('.whocard[data-who] b').allInnerTexts()).join(' ');
  assert.match(names, /Zayn/); assert.match(names, /Leo/);
  const zid = await page.locator('.whocard[data-who]', { hasText: 'Zayn' }).getAttribute('data-who');
  const zayn = await page.evaluate(id => JSON.parse(localStorage.getItem(id === 'p1' ? 'creek-catcher-v2' : 'creek-catcher-v2.' + id)), zid);
  assert.equal(Object.keys(zayn.found).length, Object.keys((await readSave(a.page)).found).length, "Zayn's whole collection came over");

  // back on A, Zayn plays on: his newer save reaches B the next time B opens, and B keeps the old one aside
  await a.page.evaluate(() => { const S = window.__cc.S; S.found['slug'] = S.found['slug'] || { state: 'caught', place: 'x', wild: null, physical: null }; });
  await a.page.evaluate(() => { window.__cc.S.profile.name = 'Zayn'; });
  await a.page.evaluate(() => { localStorage.setItem('creek-catcher-v2', JSON.stringify({ ...window.__cc.S, meta: { version: 5, saved: new Date(Date.now() + 1000).toISOString() } })); dispatchEvent(new Event('cc-saved')); });
  await tap(a, a.page.locator('#g-sync'));
  await a.page.waitForFunction(() => /Saved online/.test(document.body.innerText));
  await page.reload(); await page.waitForSelector('#v-who.on .whocard[data-who]');
  await page.waitForFunction(id => { const raw = localStorage.getItem(id === 'p1' ? 'creek-catcher-v2' : 'creek-catcher-v2.' + id); return raw && JSON.parse(raw).found.slug; }, zid, { timeout: 10000 });
  assert.ok(await page.evaluate(id => !!localStorage.getItem((id === 'p1' ? 'creek-catcher-v2' : 'creek-catcher-v2.' + id) + '.before-sync'), zid), 'the older copy is kept aside');
  assert.deepEqual(errors, []); assert.deepEqual(a.errors, []);
  await a.ctx.close(); await ctx.close();
});

test('the function refuses bad codes and keeps only a short history', async () => {
  const { handle } = await import('../deploy/netlify/functions/sync-core.mjs');
  const mem = new Map(), store = { get: async k => mem.get(k) ?? null, set: async (k, v) => { mem.set(k, v); }, list: async p => [...mem.keys()].filter(k => k.startsWith(p)), del: async k => { mem.delete(k); } };
  const req = (m, body, q = '') => new Request('http://x/api/sync' + q, { method: m, body: body && JSON.stringify(body) });
  assert.equal((await handle(req('GET', null, '?code=nope'), store)).status, 400);
  assert.equal((await handle(req('POST', { code: 'otter-maple-river-ridge-482', explorers: [{ uid: 'x', data: {} }] }), store)).status, 400, 'a bad save is refused');
  const one = { uid: 'abcdefgh12', saved: '2026-01-01', data: { found: {}, profile: { name: 'A' } } };
  for (let i = 0; i < 25; i++) assert.equal((await handle(req('POST', { code: 'otter-maple-river-ridge-482', explorers: [one] }), store)).status, 200);
  assert.ok([...mem.keys()].filter(k => k.startsWith('history/')).length <= 20, 'history is trimmed');
  const got = await (await handle(req('GET', null, '?code=otter-maple-river-ridge-482'), store)).json();
  assert.equal(got.explorers[0].uid, 'abcdefgh12');
  assert.equal((await handle(req('GET', null, '?code=other-maple-river-ridge-482'), store)).status, 404, 'another code sees nothing');
});

test('one tap on the world screen saves online; a new browser gets it all back from the title page', async () => {
  memory.clear();
  // the iPad he plays on: the offer is on the world screen, and one tap gives the family code
  const a = await open(browser, TABLET, { url, offline: false, place: null, trail: true, init: { content: `(${seed})(${JSON.stringify(JSON.stringify(V3.data))})` } });
  await a.page.waitForSelector('#cloudbar #cb-on');
  await shot(a, 'cloud-offer');
  await tap(a, a.page.locator('#cb-on'));
  await a.page.waitForSelector('#sheet.on .famcode.big');
  const code = (await a.page.locator('.famcode.big').innerText()).trim();
  assert.match(code, /^[a-z]+(-[a-z]+){3}-\d{3}$/);
  assert.ok([...memory.keys()].some(k => k.startsWith('latest/')), 'saved on the site');
  await shot(a, 'cloud-code');
  await tap(a, a.page.locator('#cs-ok'));
  assert.equal(await a.page.locator('#cloudbar').count(), 0, 'the offer is gone once it is on');

  // a different browser, nothing stored: the title page, "I have a family code", and Zayn is back
  const ctx = await browser.newContext({ viewport: { width: TABLET.width, height: TABLET.height }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage(); const errors = []; page.on('pageerror', e => errors.push(String(e)));
  await page.goto(url);
  await page.waitForSelector('.titlepage #codebtn');
  await page.locator('#codebtn').tap();
  await page.fill('#g-in', 'not a code'); await page.locator('#g-ok').tap();
  await page.waitForSelector('#ac-msg.bad');                              // a wrong code says so and lets him try again
  await page.fill('#g-in', code.toUpperCase().replace(/-/g, ' '));        // typed loosely: capitals and spaces
  await page.locator('#g-ok').tap();
  await page.waitForSelector('#v-who.on .whocard[data-who]');
  assert.match((await page.locator('.whocard[data-who] b').allInnerTexts()).join(' '), /Zayn/);
  const zid = await page.locator('.whocard[data-who]', { hasText: 'Zayn' }).getAttribute('data-who');
  const got = await page.evaluate(id => JSON.parse(localStorage.getItem(id === 'p1' ? 'creek-catcher-v2' : 'creek-catcher-v2.' + id)), zid);
  assert.equal(Object.keys(got.found).length, Object.keys(V3.data.found).length, 'the whole collection is here');
  assert.equal(got.placed.length, V3.data.placed.length, 'and his museum, as he arranged it');
  assert.deepEqual(errors, []); assert.deepEqual(a.errors, []);
  await a.ctx.close(); await ctx.close();
});
