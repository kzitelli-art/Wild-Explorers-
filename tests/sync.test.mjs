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

const digits = async (page, pin) => { for (const d of pin) await page.locator(`.pinkeys [data-k="${d}"]`).tap(); };

test('a secret number keeps the game: asked once on Play, and "I have played before" brings it all back', async () => {
  memory.clear();
  // the iPad he plays on, from before secret numbers: pressing Play asks for one, once
  const ctxA = await browser.newContext({ viewport: { width: TABLET.width, height: TABLET.height }, hasTouch: true, isMobile: true });
  await ctxA.addInitScript(`(${seed})(${JSON.stringify(JSON.stringify(V3.data))})`);
  const a = await ctxA.newPage(); const errA = []; a.on('pageerror', e => errA.push(String(e)));
  await a.goto(url);
  await a.waitForSelector('#startbtn'); await a.locator('#startbtn').tap();
  await a.waitForSelector('#sheet.on .pinpad');
  assert.match(await a.locator('#sheet').innerText(), /Pick your secret number[\s\S]*Zayn/);
  await a.screenshot({ path: new URL('./screenshots/tablet-secret-number.png', import.meta.url).pathname });
  await digits(a, '4821');
  await a.waitForFunction(() => !document.querySelector('#sheet.on'), null, { timeout: 8000 }).catch(async () => { throw new Error('sheet says: ' + await a.evaluate(() => document.getElementById('sheet').innerText.slice(0, 300) + ' | cfg ' + localStorage.getItem('cc-sync'))); });
  assert.ok([...memory.keys()].some(k => k.startsWith('latest/')) && [...memory.keys()].some(k => k.startsWith('acct/')), 'saved on the site');
  assert.ok(![...memory.keys(), ...memory.values()].some(v => /zayn\|4821|"4821"/i.test(v)), 'neither the name-and-number nor the number is stored as typed');
  await a.reload(); await a.waitForSelector('#startbtn'); await a.locator('#startbtn').tap();
  await a.waitForSelector('#map .world'); await a.waitForTimeout(300);
  assert.equal(await a.locator('#sheet.on').count(), 0, 'he is never asked again');
  await a.locator('.tab[data-v=me]').tap();
  assert.match(await a.locator('#grownup').innerText(), /Saving online as Zayn/);

  // a different browser, nothing stored: "I've played before", his name and his number
  const ctx = await browser.newContext({ viewport: { width: TABLET.width, height: TABLET.height }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage(); const errors = []; page.on('pageerror', e => errors.push(String(e)));
  await page.goto(url);
  await page.waitForSelector('.titlepage #codebtn');
  assert.match(await page.locator('#codebtn').innerText(), /played before/);
  await page.locator('#codebtn').tap();
  await page.fill('#si-name', '  zayn ');
  await digits(page, '0000'); await page.locator('.pinok').tap();
  await page.waitForFunction(() => /do not match/.test(document.getElementById('pin-msg').textContent));      // a wrong number says so, and the pad clears
  assert.equal(await page.locator('.pindots i.on').count(), 0);
  await page.screenshot({ path: new URL('./screenshots/tablet-played-before.png', import.meta.url).pathname });
  await page.fill('#si-name', 'ZAYN');                                                                          // capitals do not matter
  await digits(page, '4821'); await page.locator('.pinok').tap();
  await page.waitForSelector('#v-who.on .whocard[data-who]');
  const zid = await page.locator('.whocard[data-who]', { hasText: 'Zayn' }).getAttribute('data-who');
  const got = await page.evaluate(id => JSON.parse(localStorage.getItem(id === 'p1' ? 'creek-catcher-v2' : 'creek-catcher-v2.' + id)), zid);
  assert.equal(Object.keys(got.found).length, Object.keys(V3.data.found).length, 'the whole collection is here');
  assert.equal(got.placed.length, V3.data.placed.length, 'and his museum, as he arranged it');
  assert.deepEqual(errors, []); assert.deepEqual(errA, []);
  await ctxA.close(); await ctx.close();
});

test('a new explorer picks a secret number as the last step, and is saved from the first minute', async () => {
  memory.clear();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage(); const errors = []; page.on('pageerror', e => errors.push(String(e)));
  await page.goto(url);
  await page.waitForSelector('#startbtn'); await page.locator('#startbtn').tap();
  await page.waitForSelector('#playbtn'); await page.locator('#playbtn').tap();
  for (let i = 0; i < 9 && !(await page.locator('#w-name').count()); i++) { await page.locator('#w-next').tap(); await page.waitForTimeout(60); }
  await page.fill('#w-name', 'Mia'); await page.locator('#w-go').tap();
  await page.waitForSelector('.maker.pinstep .pinpad');
  await page.screenshot({ path: new URL('./screenshots/phone-maker-secret-number.png', import.meta.url).pathname });
  await digits(page, '2468');
  await page.waitForSelector('.mkgo'); await page.locator('.mkgo').tap();
  await page.waitForSelector('#map .world'); await page.waitForTimeout(300);
  assert.equal(await page.locator('#sheet.on').count(), 0, 'nothing more to ask');
  assert.ok([...memory.keys()].some(k => k.startsWith('acct/')), 'her sign-in exists');
  // another Mia somewhere else who happens to pick the same number is simply asked for another
  const c2 = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const p2 = await c2.newPage();
  await p2.goto(url); await p2.waitForSelector('#startbtn'); await p2.locator('#startbtn').tap();
  await p2.waitForSelector('#playbtn'); await p2.locator('#playbtn').tap();
  for (let i = 0; i < 9 && !(await p2.locator('#w-name').count()); i++) { await p2.locator('#w-next').tap(); await p2.waitForTimeout(60); }
  await p2.fill('#w-name', 'mia'); await p2.locator('#w-go').tap();
  await p2.waitForSelector('.pinpad'); await digits(p2, '2468');
  await p2.waitForFunction(() => /different secret number/.test(document.getElementById('pin-msg').textContent));
  await digits(p2, '1357');
  await p2.waitForSelector('.mkgo');
  assert.deepEqual(errors, []);
  await ctx.close(); await c2.close();
});

test('sign-in on the server: name and number together, only hashes kept, wrong tries lock the name', async () => {
  const { handle } = await import('../deploy/netlify/functions/sync-core.mjs');
  const mem = new Map(), store = { get: async k => mem.get(k) ?? null, set: async (k, v) => { mem.set(k, v); }, list: async p => [...mem.keys()].filter(k => k.startsWith(p)), del: async k => { mem.delete(k); } };
  const post = body => handle(new Request('http://x/api/sync', { method: 'POST', body: JSON.stringify(body) }), store);
  const one = { uid: 'abcdefgh12', saved: '2026-01-01', data: { found: {}, profile: { name: 'A' } } };
  assert.equal((await post({ action: 'pull', name: 'Mia', pin: '246813' })).status, 404, 'no such sign-in yet');
  assert.equal((await post({ action: 'register', name: 'M', pin: '246813' })).status, 400, 'a name needs two letters');
  assert.equal((await post({ action: 'register', name: 'Mia', pin: '12' })).status, 400);
  assert.equal((await post({ action: 'register', name: 'Mia', pin: '246813' })).status, 200);
  assert.equal((await post({ action: 'register', name: ' mia ', pin: '246813' })).status, 409, 'the same name and number: pick another number');
  assert.equal((await post({ action: 'register', name: 'Mia', pin: '9999' })).status, 200, 'another Mia with another number is fine');
  assert.equal((await post({ name: 'Mia', pin: '246813', explorers: [one] })).status, 200);
  assert.equal((await post({ name: 'Mia', pin: '1111', explorers: [one] })).status, 404, 'no saving without the right number');
  assert.equal((await (await post({ action: 'pull', name: 'MIA', pin: '246813' })).json()).explorers[0].uid, 'abcdefgh12');
  assert.deepEqual((await (await post({ action: 'pull', name: 'Mia', pin: '9999' })).json()).explorers, [], 'the other Mia sees only her own');
  assert.ok(![...mem.keys(), ...mem.values()].some(v => /mia|246813/i.test(v)), 'only hashes are kept');
  for (let i = 0; i < 8; i++) await post({ action: 'pull', name: 'Mia', pin: '0000' });
  assert.equal((await post({ action: 'pull', name: 'Mia', pin: '246813' })).status, 429, 'eight wrong numbers lock the name for a while');
});

test('a sign-in from the first morning (name only, a six-number PIN) still works, and its saves come with it', async () => {
  const { handle } = await import('../deploy/netlify/functions/sync-core.mjs');
  const { createHash } = await import('node:crypto');
  const sha = s => createHash('sha256').update(s).digest('hex');
  const mem = new Map(), store = { get: async k => mem.get(k) ?? null, set: async (k, v) => { mem.set(k, v); }, list: async p => [...mem.keys()].filter(k => k.startsWith(p)), del: async k => { mem.delete(k); } };
  const post = body => handle(new Request('http://x/api/sync', { method: 'POST', body: JSON.stringify(body) }), store);
  const one = { uid: 'abcdefgh12', saved: '2026-01-01', data: { found: { slug: {} }, profile: { name: 'Zed' } } };
  // exactly what the first sign-in code stored
  const ok = sha('wild-explorers|acct|zed');
  mem.set(`acct/${ok}`, JSON.stringify({ pin: sha(`wild-explorers|pin|${ok}|135790`), fails: 0, until: 0, made: '2026-11-28T15:00:00Z' }));
  mem.set(`latest/${ok}`, JSON.stringify({ explorers: [one], at: '2026-11-28T15:00:00Z' }));
  assert.equal((await post({ action: 'pull', name: 'Zed', pin: '000000' })).status, 404, 'the wrong number still fails');
  const got = await post({ action: 'pull', name: ' ZED ', pin: '135790' });
  assert.equal(got.status, 200); assert.equal((await got.json()).explorers[0].uid, 'abcdefgh12', 'his saves came across');
  const two = { ...one, saved: '2026-11-29' };
  assert.equal((await post({ name: 'Zed', pin: '135790', explorers: [two] })).status, 200, 'and his iPad can save again with the same name and number');
  assert.equal((await (await post({ action: 'pull', name: 'Zed', pin: '135790' })).json()).explorers[0].saved, '2026-11-29');
});
