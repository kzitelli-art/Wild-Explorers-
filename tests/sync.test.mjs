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

/* ---- the leaderboard ---- */
const memStore = mem => ({ get: async k => mem.get(k) ?? null, set: async (k, v) => { mem.set(k, v); }, list: async p => [...mem.keys()].filter(k => k.startsWith(p)), del: async k => { mem.delete(k); } });
const boardRig = async () => {
  const { handle } = await import('../deploy/netlify/functions/sync-core.mjs');
  const mem = new Map(), store = memStore(mem); let t = Date.parse('2026-11-24T12:00:00Z');        // a Tuesday in 2026-W48
  const clock = () => new Date(t);
  const code = 'otter-maple-river-ridge-482';
  const save = (...xs) => handle(new Request('http://x/api/sync', { method: 'POST', body: JSON.stringify({ code, explorers: xs }) }), store, clock);
  const board = async () => (await (await handle(new Request('http://x/api/sync?board=1'), store, clock)).json());
  const ex = (uid, name, n, extra = {}, look = { skin: 2, hair: 1, nope: 'x' }) => ({ uid, saved: 's', data: { found: { ...Object.fromEntries(Array.from({ length: n }, (_, i) => ['a' + i, { state: 'caught' }])), spot: { state: 'spotted' } }, profile: { name, look } }, ...extra });
  return { handle, mem, store, save, board, ex, at: ms => { t = ms; }, get now() { return t; } };
};

test('leaderboard: a save adds the explorer, the server counts badges (spotted is not one), nothing secret is kept', async () => {
  const r = await boardRig();
  assert.deepEqual((await r.board()).entries, [], 'empty to begin with');
  await r.save(r.ex('zayn0001', '  Zayn  ', 5), r.ex('noname01', '', 9));
  const res = await r.handle(new Request('http://x/api/sync?board=1'), r.store);
  assert.equal(res.headers.get('cache-control'), 'no-store');
  const b = (await res.json()).entries;
  assert.equal(b.length, 1, 'an explorer with no name is skipped');
  assert.equal(b[0].name, 'Zayn'); assert.equal(b[0].badges, 5, 'the spotted animal is not a badge');
  assert.deepEqual(b[0].look, { skin: 2, hair: 1 }, 'only whole-number look fields');
  assert.equal(b[0].week, 0);
  await r.save(r.ex('zayn0001', 'Zayn', 8));                             // the same explorer again: updated, not added twice
  const b2 = (await r.board()).entries; assert.equal(b2.length, 1); assert.equal(b2[0].badges, 8); assert.equal(b2[0].week, 3, 'three more since the week began');
  const stored = r.mem.get('board/all');
  assert.ok(!/pin|code|otter-maple|acct|hash|"found"|"data"/i.test(stored), 'only the public fields are stored: ' + stored);
  assert.deepEqual(Object.keys(JSON.parse(stored).entries[0]).sort(), ['at', 'badges', 'look', 'name', 'uid', 'week']);
});

test('leaderboard: a new week starts the count again; hide removes; order and ties; the cap', async () => {
  const r = await boardRig();
  await r.save(r.ex('aaaaaaaa', 'Ann', 4)); r.at(r.now + 1000); await r.save(r.ex('bbbbbbbb', 'Ben', 4), r.ex('cccccccc', 'Cy', 9));
  let e = (await r.board()).entries;
  assert.deepEqual(e.map(x => x.name), ['Cy', 'Ann', 'Ben'], 'most badges first, then whoever got there first');
  assert.equal(JSON.parse(r.mem.get('board/all')).entries[0].week.id, '2026-W48');
  r.at(Date.parse('2026-12-01T12:00:00Z'));                              // next Tuesday: 2026-W49
  await r.save(r.ex('aaaaaaaa', 'Ann', 6));
  const ann = JSON.parse(r.mem.get('board/all')).entries.find(x => x.uid === 'aaaaaaaa');
  assert.equal(ann.week.id, '2026-W49'); assert.equal(ann.week.start, 4, 'the week starts from the badges he had');
  e = (await r.board()).entries; assert.equal(e.find(x => x.name === 'Ann').week, 2);
  assert.equal(e.find(x => x.name === 'Ben').week, 0);
  await r.save(r.ex('bbbbbbbb', 'Ben', 4, { hide: true }), r.ex('dddddddd', 'Dee', 3, { hide: true }));
  e = (await r.board()).entries; assert.deepEqual(e.map(x => x.name), ['Cy', 'Ann'], 'hidden explorers are removed, and a new hidden one is never added');
  assert.ok(!r.mem.get('board/all').includes('Ben'));
  // the cap: 500 kept, the fewest badges go first
  const many = Array.from({ length: 20 }, (_, i) => i);
  for (let k = 0; k < 26; k++) await r.save(...many.map(i => r.ex('u' + String(k * 20 + i).padStart(7, '0'), 'N' + (k * 20 + i), 10 + ((k * 20 + i) % 50))));
  const all = JSON.parse(r.mem.get('board/all')).entries;
  assert.equal(all.length, 500); assert.ok(all.every(x => x.badges >= 10), 'kept');
  assert.equal((await r.board()).entries.length, 100, 'the top hundred are served');
  const top = (await r.board()).entries; assert.ok(top.every((x, i) => !i || top[i - 1].badges >= x.badges));
});

test('leaderboard on two devices: Zayn 1st, Mia 2nd and "You", the pill on Pick a world, and a grown-up can hide him', async () => {
  memory.clear();
  const zaynBadges = Object.values(V3.data.found).filter(f => f.state !== 'spotted').length;
  assert.ok(zaynBadges > 0);
  // device A: Zayn's collection, a secret number
  const ctxA = await browser.newContext({ viewport: { width: TABLET.width, height: TABLET.height }, hasTouch: true, isMobile: true });
  await ctxA.addInitScript(`(${seed})(${JSON.stringify(JSON.stringify(V3.data))})`);
  await ctxA.addInitScript(() => { localStorage.setItem('cc-dev-unlimited', '1'); });
  const a = await ctxA.newPage(); const errA = []; a.on('pageerror', e => errA.push(String(e)));
  await a.goto(url);
  await a.waitForSelector('#startbtn'); await a.locator('#startbtn').tap();
  await a.waitForSelector('#sheet.on .pinpad'); await digits(a, '4821');
  await a.waitForFunction(() => !document.querySelector('#sheet.on'), null, { timeout: 8000 });
  const board = async () => (await (await fetch(url + 'api/sync?board=1')).json()).entries;
  const until = async f => { for (let i = 0; i < 60; i++) { if (await f()) return; await new Promise(ok => setTimeout(ok, 500)); } throw new Error('never happened: ' + f); };
  const b1 = await board();
  assert.equal(b1.length, 1); assert.equal(b1[0].name, 'Zayn'); assert.equal(b1[0].badges, zaynBadges);

  // device B: a new explorer, Mia, who has caught nothing
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await ctx.addInitScript(() => { localStorage.setItem('cc-dev-unlimited', '1'); localStorage.setItem('cc-skip-title', '1'); });
  const page = await ctx.newPage(); const errors = []; page.on('pageerror', e => errors.push(String(e)));
  await page.goto(url);
  await page.waitForSelector('#playbtn'); await page.locator('#playbtn').tap();
  for (let i = 0; i < 9 && !(await page.locator('#w-name').count()); i++) { await page.locator('#w-next').tap(); await page.waitForTimeout(60); }
  await page.fill('#w-name', 'Mia'); await page.locator('#w-go').tap();
  await page.waitForSelector('.maker.pinstep .pinpad'); await digits(page, '2468');
  await page.waitForSelector('.mkgo'); await page.locator('.mkgo').tap();
  await page.waitForSelector('#map .world');
  // her name is saved a few seconds after she is made (the save goes up when it settles); then Pick a world shows her place
  await until(async () => (await board()).some(e => e.name === 'Mia'));
  await page.locator('.tab[data-v=badges]').tap(); await page.locator('.tab[data-v=field]').tap();
  await page.waitForSelector('#boardbtn');                                                          // the pill on Pick a world
  assert.match(await page.locator('#boardbtn').innerText(), /2nd/);
  const box = await page.locator('#boardbtn').boundingBox(); assert.ok(box.height >= 44, 'a finger-sized pill');
  await page.screenshot({ path: new URL('./screenshots/phone-board-pill.png', import.meta.url).pathname });
  await page.locator('#boardbtn').tap();
  await page.waitForSelector('#sheet.on .brow'); await page.waitForTimeout(900);
  await page.screenshot({ path: new URL('./screenshots/phone-board-sheet.png', import.meta.url).pathname });
  await page.locator('.sheetx').tap();
  await page.locator('.tab[data-v=badges]').tap();
  await page.waitForSelector('#lbd .brow');
  const rows = await page.locator('#lbd .brow').allInnerTexts();
  assert.equal(rows.length, 2);
  assert.match(rows[0], /^1\s+Zayn/); assert.match(rows[0], new RegExp(`${zaynBadges}\\s+badges`)); assert.doesNotMatch(rows[0], /You/);
  assert.match(rows[1], /^2\s+Mia\s+You/); assert.match(rows[1], /Level 1 . New Explorer/); assert.match(rows[1], /0\s+badges/);
  assert.equal(await page.locator('#lbd .brow.you').count(), 1);
  assert.equal(await page.locator('#lbd .brow svg.avatar.head').count(), 2, 'their faces');
  await page.screenshot({ path: new URL('./screenshots/phone-board.png', import.meta.url).pathname, fullPage: false });
  const seen = await page.evaluate(() => Object.entries(localStorage).filter(([k]) => k.startsWith('cc-board-seen.')).map(([, v]) => JSON.parse(v)));
  assert.equal(seen.length, 1); assert.equal(seen[0].place, 2);
  assert.equal(await page.locator('#lbd .bnote').count(), 0, 'no movement the first time');

  // the tablet-size view of the same board
  await page.setViewportSize({ width: 820, height: 1180 }); await page.waitForTimeout(300);
  await page.screenshot({ path: new URL('./screenshots/tablet-board.png', import.meta.url).pathname });
  await page.setViewportSize({ width: 390, height: 844 });

  // A: a grown-up hides Zayn in Me
  await a.locator('.tab[data-v=me]').tap();
  await a.waitForSelector('#g-board');
  assert.match(await a.locator('.boardopt').innerText(), /Show Zayn on the leaderboard/);
  await a.locator('#g-board').tap();
  await a.waitForFunction(() => /hidden from the leaderboard/.test(document.body.innerText));
  await until(async () => !(await board()).some(e => e.name === 'Zayn'));
  assert.equal(await a.evaluate(() => localStorage.getItem('cc-board-hide.p1')), '1');
  assert.ok(!JSON.stringify(await board()).includes('Zayn'));

  // B, after a reload: Zayn is gone and Mia leads, with the encouraging line absent when she rose
  await page.reload(); await page.waitForSelector('#v-who.on .whocard[data-who]');
  await page.locator('.whocard[data-who]', { hasText: 'Mia' }).tap();
  await page.locator('.tab[data-v=badges]').tap();
  await page.waitForSelector('#lbd .brow');
  assert.equal(await page.locator('#lbd .brow').count(), 1);
  assert.doesNotMatch(await page.locator('#lbd').innerText(), /Zayn/);
  assert.match(await page.locator('#lbd .bnote').innerText(), /Up 1 place since last time/);
  assert.deepEqual(errors, []); assert.deepEqual(errA, []);
  await ctxA.close(); await ctx.close();
});
