// Online saves: a grown-up turns it on, a family code appears, and the same
// code on another iPad brings every explorer over. The newer save wins and
// the one it replaces is kept aside. Runs against the local stand-in for the
// Netlify function (tools/serve.mjs + deploy/netlify/functions/sync-core.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chromium, VIEWPORTS, open, tap, makeExplorer, readSave, shot, toMe } from './helpers.mjs';
import { serve, memory } from '../tools/serve.mjs';

const [, TABLET] = VIEWPORTS;
const V3 = JSON.parse(fs.readFileSync(new URL('./fixtures/v3-export.json', import.meta.url)));
const seed = raw => { if (!localStorage.getItem('creek-catcher-v2')) localStorage.setItem('creek-catcher-v2', raw); };
const meOf = async pg => { await pg.locator('#mebtn').tap(); await pg.locator('#q-me').tap(); await pg.waitForSelector('#v-me.on #me .mecard'); };
let browser, srv, url;
test.before(async () => { browser = await chromium.launch(); srv = await serve(0); url = `http://127.0.0.1:${srv.address().port}/`; });
test.after(async () => { await browser.close(); srv.close(); srv.closeAllConnections && srv.closeAllConnections(); });

test('turn on online saves on one iPad, enter the code on another: everyone comes over', async () => {
  // iPad A: Zayn's collection
  const a = await open(browser, TABLET, { url, offline: false, place: null, init: { content: `(${seed})(${JSON.stringify(JSON.stringify(V3.data))})` } });
  await toMe(a);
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
  await toMe(b);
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

const digits = async (page, pin) => { for (const d of pin) await page.locator(`:is(#sheet.on, .maker) .pinkeys [data-k="${d}"]`).tap(); };
const { createHash } = await import('node:crypto');
const sha = s => createHash('sha256').update(s).digest('hex');
const clean = n => String(n).normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase();
const acctKey = (name, pin) => sha(`wild-explorers|acct|${clean(name)}|${pin}`);
const nameKey = name => sha('wild-explorers|name|' + clean(name));
/** the uids saved under one account, read straight from the store */
const uidsIn = (name, pin) => { const raw = memory.get(`latest/${acctKey(name, pin)}`); return raw ? JSON.parse(raw).explorers.map(x => x.uid) : null; };
const keyOf = id => id === 'p1' ? 'creek-catcher-v2' : 'creek-catcher-v2.' + id;
const newPage = async (vp, ...inits) => {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, hasTouch: true, isMobile: true });
  await ctx.addInitScript(() => { localStorage.setItem('cc-dev-unlimited', '1'); });
  for (const i of inits) await ctx.addInitScript(i);
  const page = await ctx.newPage(); const errors = []; page.on('pageerror', e => errors.push(String(e)));
  return { ctx, page, errors };
};
const PHONE = { width: 390, height: 844 };
const seedV3 = `(${seed})(${JSON.stringify(JSON.stringify(V3.data))})`;
/** title page -> New player -> look -> name -> the secret-number step */
const makeToPin = async (page, name) => {
  await page.waitForSelector('#v-who.on #newbtn, #v-who.on #whonew'); await page.locator('#newbtn, #whonew').first().tap();
  for (let i = 0; i < 9 && !(await page.locator('#w-name').count()); i++) { await page.locator('#w-next').tap(); await page.waitForTimeout(60); }
  await page.fill('#w-name', name); await page.locator('#w-go').tap();
  await page.waitForSelector('.maker.pinstep .pinpad');
};
const credIn = (page, id) => page.evaluate(id => { const ix = JSON.parse(localStorage.getItem('creek-catcher-explorers')); const e = ix.list.find(x => x.id === id); return e && e.uid ? JSON.parse(localStorage.getItem('cc-signin.' + e.uid)) : null; }, id);
const uidIn = (page, id) => page.evaluate(id => (JSON.parse(localStorage.getItem('creek-catcher-explorers')).list.find(x => x.id === id) || {}).uid, id);
const idByName = async (page, name) => page.locator('.whocard[data-who]', { hasText: name }).first().getAttribute('data-who');

test('a secret number keeps the game: asked once on Play, and Existing player brings it back (name, then exactly four dots)', async () => {
  memory.clear();
  const A = await newPage(TABLET, seedV3), a = A.page;
  await a.goto(url);
  await a.waitForSelector('#startbtn'); await a.locator('#startbtn').tap();
  await a.waitForSelector('#sheet.on .pinpad');
  assert.match(await a.locator('#sheet').innerText(), /Pick your secret number[\s\S]*Zayn/);
  assert.equal(await a.locator('.pinok').count(), 0, 'no tick key');
  await a.screenshot({ path: new URL('./screenshots/tablet-secret-number.png', import.meta.url).pathname });
  await digits(a, '4821');
  await a.waitForFunction(() => !document.querySelector('#sheet.on'), null, { timeout: 8000 }).catch(async () => { throw new Error('sheet says: ' + await a.evaluate(() => document.getElementById('sheet').innerText.slice(0, 300))); });
  assert.ok(memory.get(`name/${nameKey('Zayn')}`), 'the name is claimed');
  assert.equal(JSON.parse(memory.get(`name/${nameKey('Zayn')}`)).digits, 4);
  assert.deepEqual(uidsIn('Zayn', '4821'), [await uidIn(a, 'p1')], 'saved on the site, Zayn alone');
  assert.ok(![...memory.keys(), ...memory.values()].some(v => /zayn\|4821|"4821"/i.test(v)), 'neither the name-and-number nor the number is stored as typed');
  assert.equal((await credIn(a, 'p1')).name, 'Zayn', 'the sign-in is kept with Zayn');
  assert.equal(await a.evaluate(() => localStorage.getItem('cc-sync')), null, 'no device-wide sign-in');
  await a.reload(); await a.waitForSelector('#startbtn'); await a.locator('#startbtn').tap();
  await a.waitForSelector('#map .world'); await a.waitForTimeout(300);
  assert.equal(await a.locator('#sheet.on').count(), 0, 'he is never asked again');
  await meOf(a);
  assert.match(await a.locator('#grownup').innerText(), /Zayn saves online as Zayn/);

  // a different browser, nothing stored: Existing player, his name, Next, then four dots and no tick
  const B = await newPage(TABLET), page = B.page;
  await page.goto(url);
  await page.waitForSelector('.titlepage #startbtn');
  assert.match(await page.locator('#startbtn').innerText(), /Existing player/);
  await page.locator('#startbtn').tap();
  await page.waitForSelector('#sheet.on #si-name');
  await page.fill('#si-name', 'Zaynn'); await page.locator('#si-next').tap();
  await page.waitForFunction(() => /There is no explorer called Zaynn\. Check the spelling\./.test(document.getElementById('pin-msg').textContent));
  assert.equal(await page.locator('#sheet .pinpad').count(), 0, 'no pad for a name nobody has');
  await page.fill('#si-name', '  zayn ');
  await page.screenshot({ path: new URL('./screenshots/tablet-played-before-name.png', import.meta.url).pathname });
  await page.locator('#si-next').tap();
  await page.waitForSelector('#sheet.on .pinpad');
  assert.equal(await page.locator('.pindots i').count(), 4, 'four dots for a four-number sign-in');
  assert.equal(await page.locator('.pinok').count(), 0, 'no tick to find');
  await digits(page, '0000');
  await page.waitForFunction(() => /not right for that name/.test(document.getElementById('pin-msg').textContent));      // a wrong number says so above the pad
  assert.equal(await page.locator('.pindots i.on').count(), 0, 'the dots clear');
  assert.equal(await page.locator('#sheet.on .pinpad').count(), 1, 'and he stays on the pad');
  assert.equal(await page.locator('.pindots.shake').count(), 1, 'the dots shake');
  await page.screenshot({ path: new URL('./screenshots/tablet-played-before.png', import.meta.url).pathname });
  await digits(page, '4821');                                                                                      // no tick: the fourth number signs in
  await page.waitForSelector('#v-who.on .whocard[data-who]');
  const zid = await idByName(page, 'Zayn');
  const got = await page.evaluate(k => JSON.parse(localStorage.getItem(k)), keyOf(zid));
  assert.equal(Object.keys(got.found).length, Object.keys(V3.data.found).length, 'the whole collection is here');
  assert.equal(got.placed.length, V3.data.placed.length, 'and his museum, as he arranged it');
  assert.equal((await credIn(page, zid)).name.toLowerCase(), 'zayn');
  assert.deepEqual(B.errors, []); assert.deepEqual(A.errors, []);
  await A.ctx.close(); await B.ctx.close();
});

test('names are unique: a second "zayn" is told the name is taken, renames to "Zayn W" on the pad, and is saved', async () => {
  memory.clear();
  const A = await newPage(PHONE), page = A.page;
  await page.goto(url);
  await makeToPin(page, 'Zayn');
  await page.screenshot({ path: new URL('./screenshots/phone-maker-secret-number.png', import.meta.url).pathname });
  await digits(page, '2468');
  await page.waitForSelector('.mkgo'); await page.locator('.mkgo').tap();
  await page.waitForSelector('#map .world'); await page.waitForTimeout(300);
  assert.equal(await page.locator('#sheet.on').count(), 0, 'nothing more to ask');
  const first = await page.evaluate(() => JSON.parse(localStorage.getItem('creek-catcher-explorers')).current);
  assert.equal((await credIn(page, first)).name, 'Zayn', 'the new explorer has his sign-in');
  await page.waitForFunction(() => true);
  for (let i = 0; i < 20 && !uidsIn('Zayn', '2468'); i++) await page.waitForTimeout(250);
  assert.deepEqual(uidsIn('Zayn', '2468'), [await uidIn(page, first)], 'saved from the first minute, alone');

  const B = await newPage(PHONE), p2 = B.page;
  await p2.goto(url);
  await makeToPin(p2, ' zayn ');
  await digits(p2, '1357');                                                                       // any number: the name is the problem
  await p2.waitForFunction(() => /That name is taken\. Try a different name, like zayn W or zayn2\./.test(document.getElementById('pin-msg').textContent));
  assert.ok(await p2.locator('#pin-rename').isVisible(), 'a name box appears above the pad');
  assert.equal(await p2.inputValue('#pin-name'), 'zayn', 'filled in with his name');
  const fs = await p2.locator('#pin-name').evaluate(e => parseFloat(getComputedStyle(e).fontSize)); assert.ok(fs >= 16, 'Safari does not zoom');
  const msgBox = await p2.locator('#pin-msg').boundingBox(), padBox = await p2.locator('.pinpad').boundingBox();
  assert.ok(msgBox.y < padBox.y, 'the message is above the pad');
  await p2.screenshot({ path: new URL('./screenshots/phone-name-taken.png', import.meta.url).pathname });
  await p2.fill('#pin-name', 'Zayn W');
  await digits(p2, '1357');
  await p2.waitForSelector('.mkgo');
  assert.match(await p2.locator('.maker').innerText(), /Welcome, Zayn W!/);
  await p2.locator('.mkgo').tap(); await p2.waitForSelector('#map .world');
  const id2 = await p2.evaluate(() => JSON.parse(localStorage.getItem('creek-catcher-explorers')).current);
  assert.equal((await credIn(p2, id2)).name, 'Zayn W');
  assert.equal((await readSave(p2)).profile.name, 'Zayn W', 'the explorer took the new name');
  assert.ok(memory.get(`name/${nameKey('zayn w')}`));
  assert.deepEqual(uidsIn('Zayn', '2468'), [await uidIn(page, first)], 'the first Zayn is untouched');
  assert.deepEqual(A.errors, []); assert.deepEqual(B.errors, []);
  await A.ctx.close(); await B.ctx.close();
});

test('sign-in on the server: a name is claimed once, wrong number 401, unknown 404, digits, lazy claim, lock', async () => {
  const { handle } = await import('../deploy/netlify/functions/sync-core.mjs');
  const mem = new Map(), store = { get: async k => mem.get(k) ?? null, set: async (k, v) => { mem.set(k, v); }, list: async p => [...mem.keys()].filter(k => k.startsWith(p)), del: async k => { mem.delete(k); } };
  const post = body => handle(new Request('http://x/api/sync', { method: 'POST', body: JSON.stringify(body) }), store);
  const one = { uid: 'abcdefgh12', saved: '2026-01-01', data: { found: {}, profile: { name: 'A' } } };
  assert.equal((await post({ action: 'pull', name: 'Mia', pin: '2468' })).status, 404, 'no such name yet');
  assert.equal((await post({ action: 'digits', name: 'Mia' })).status, 404);
  assert.equal((await post({ action: 'register', name: 'M', pin: '2468' })).status, 400, 'a name needs two letters');
  assert.equal((await post({ action: 'register', name: 'Mia', pin: '12' })).status, 400);
  assert.equal((await post({ action: 'register', name: 'Mia', pin: '2468' })).status, 200);
  const claim = JSON.parse(mem.get(`name/${nameKey('mia')}`)); assert.equal(claim.k, acctKey('mia', '2468'), 'the name is claimed by that account'); assert.equal(claim.digits, 4);
  for (const [n, p] of [[' mia ', '2468'], ['MIA', '9999'], ['Mia', '1357'], ['m  ia', '2468']]) {
    const r = await post({ action: 'register', name: n, pin: p });
    if (n === 'm  ia') { assert.equal(r.status, 200, '"m ia" is a different name'); continue; }
    assert.equal(r.status, 409, `"${n}" with ${p} is taken`); assert.equal((await r.json()).error, 'taken');
  }
  assert.deepEqual(await (await post({ action: 'digits', name: '  MIA ' })).json(), { digits: 4 });
  assert.equal((await post({ name: 'Mia', pin: '2468', explorers: [one] })).status, 200);
  assert.equal((await post({ name: 'Mia', pin: '1111', explorers: [one] })).status, 401, 'no saving without the right number');
  const wrong = await post({ action: 'pull', name: 'Mia', pin: '1111' }); assert.equal(wrong.status, 401); assert.equal((await wrong.json()).error, 'wrong pin');
  assert.equal((await (await post({ action: 'pull', name: 'MIA', pin: '2468' })).json()).explorers[0].uid, 'abcdefgh12');
  assert.ok(![...mem.keys(), ...mem.values()].some(v => /mia|2468/i.test(v)), 'only hashes are kept');
  // asking how many numbers is never a wrong try
  for (let i = 0; i < 20; i++) await post({ action: 'digits', name: 'Mia' });
  assert.equal((await post({ action: 'pull', name: 'Mia', pin: '2468' })).status, 200);
  for (let i = 0; i < 8; i++) await post({ action: 'pull', name: 'Mia', pin: '0000' });
  const locked = await post({ action: 'pull', name: 'Mia', pin: '2468' });
  assert.equal(locked.status, 429, 'eight wrong numbers lock the name for a while'); assert.ok((await locked.json()).minutes > 0);
  // an account made yesterday, before names were claimed, claims its name the first time it signs in
  mem.set(`acct/${acctKey('kai', '5555')}`, JSON.stringify({ made: '2026-11-28T18:00:00Z' }));
  assert.equal((await post({ action: 'digits', name: 'Kai' })).status, 404, 'not findable by name before it claims');
  assert.equal((await post({ action: 'register', name: 'Kai', pin: '5555' })).status, 409, 'its own name and number are taken');
  assert.equal((await post({ action: 'pull', name: 'Kai', pin: '5555' })).status, 200);
  assert.equal(JSON.parse(mem.get(`name/${nameKey('kai')}`)).k, acctKey('kai', '5555'), 'claimed on pull');
  assert.equal((await post({ action: 'register', name: 'kai', pin: '7777' })).status, 409, 'and nobody else can have it now');
  // two accounts from before claims with the same name: the second still saves, but the name stays with the first
  mem.set(`acct/${acctKey('kai', '6666')}`, JSON.stringify({ made: '2026-11-28T18:00:00Z' }));
  assert.equal((await post({ name: 'Kai', pin: '6666', explorers: [one] })).status, 200, 'nobody is locked out of their saves');
  assert.equal(JSON.parse(mem.get(`name/${nameKey('kai')}`)).k, acctKey('kai', '5555'), 'the claim does not move');
  // a lost marker (account written, marker not) is made again on the next pull
  mem.set(`acct/${acctKey('ivy', '1212')}`, JSON.stringify({ made: 'x' }));
  assert.equal((await post({ name: 'Ivy', pin: '1212', explorers: [one] })).status, 200);
  assert.ok(mem.get(`name/${nameKey('ivy')}`), 'a save claims too');
});

test('a sign-in from the first morning (name only, six numbers) blocks the name, shows six dots, still signs in and migrates', async () => {
  const { handle } = await import('../deploy/netlify/functions/sync-core.mjs');
  const mem = new Map(), store = { get: async k => mem.get(k) ?? null, set: async (k, v) => { mem.set(k, v); }, list: async p => [...mem.keys()].filter(k => k.startsWith(p)), del: async k => { mem.delete(k); } };
  const post = body => handle(new Request('http://x/api/sync', { method: 'POST', body: JSON.stringify(body) }), store);
  const one = { uid: 'abcdefgh12', saved: '2026-01-01', data: { found: { slug: {} }, profile: { name: 'Zed' } } };
  const ok = sha('wild-explorers|acct|zed');
  mem.set(`acct/${ok}`, JSON.stringify({ pin: sha(`wild-explorers|pin|${ok}|135790`), fails: 0, until: 0, made: '2026-11-28T15:00:00Z' }));
  mem.set(`latest/${ok}`, JSON.stringify({ explorers: [one], at: '2026-11-28T15:00:00Z' }));
  assert.deepEqual(await (await post({ action: 'digits', name: 'zed' })).json(), { digits: 6 }, 'six dots before it moves');
  assert.equal((await post({ action: 'register', name: 'ZED', pin: '1234' })).status, 409, 'nobody else can take the name');
  assert.equal((await post({ action: 'pull', name: 'Zed', pin: '000000' })).status, 401, 'the wrong number still fails');
  const got = await post({ action: 'pull', name: ' ZED ', pin: '135790' });
  assert.equal(got.status, 200); assert.equal((await got.json()).explorers[0].uid, 'abcdefgh12', 'his saves came across');
  const claim = JSON.parse(mem.get(`name/${nameKey('zed')}`));
  assert.equal(claim.k, acctKey('zed', '135790')); assert.equal(claim.digits, 6, 'the real length is recorded');
  assert.deepEqual(await (await post({ action: 'digits', name: 'Zed' })).json(), { digits: 6 });
  const two = { ...one, saved: '2026-11-29' };
  assert.equal((await post({ name: 'Zed', pin: '135790', explorers: [two] })).status, 200, 'and his iPad can save again with the same name and number');
  assert.equal((await (await post({ action: 'pull', name: 'Zed', pin: '135790' })).json()).explorers[0].saved, '2026-11-29');
  assert.equal((await post({ action: 'register', name: 'zed', pin: '1234' })).status, 409, 'still taken after the move');
});

test('Zayn\'s six-number sign-in from the first morning: six dots on the pad, in on the sixth, saves arrive', async () => {
  memory.clear();
  const ok = sha('wild-explorers|acct|zayn');
  const zaynUid = 'zaynlegacy01', data = { ...V3.data, profile: { name: 'Zayn', look: {} } };
  memory.set(`acct/${ok}`, JSON.stringify({ pin: sha(`wild-explorers|pin|${ok}|482193`), fails: 0, until: 0, made: '2026-11-28T15:00:00Z' }));
  memory.set(`latest/${ok}`, JSON.stringify({ explorers: [{ uid: zaynUid, saved: V3.data.meta.saved, data }], at: '2026-11-28T15:00:00Z' }));
  const B = await newPage(PHONE), page = B.page;
  await page.goto(url);
  await page.waitForSelector('.titlepage #startbtn'); await page.locator('#startbtn').tap();
  await page.fill('#si-name', 'Zayn'); await page.locator('#si-next').tap();
  await page.waitForSelector('#sheet.on .pinpad');
  assert.equal(await page.locator('.pindots i').count(), 6, 'six dots');
  await page.screenshot({ path: new URL('./screenshots/phone-played-before-six.png', import.meta.url).pathname });
  await digits(page, '48219');
  await page.waitForTimeout(300);
  assert.equal(await page.locator('#sheet.on .pinpad').count(), 1, 'five numbers send nothing');
  await digits(page, '3');
  await page.waitForSelector('#v-who.on .whocard[data-who]');
  const zid = await idByName(page, 'Zayn');
  assert.equal(await uidIn(page, zid), zaynUid);
  const got = await page.evaluate(k => JSON.parse(localStorage.getItem(k)), keyOf(zid));
  assert.equal(Object.keys(got.found).length, Object.keys(V3.data.found).length, 'his collection arrived');
  assert.equal((await credIn(page, zid)).pin, '482193');
  assert.deepEqual(uidsIn('Zayn', '482193'), [zaynUid], 'moved to his own account, and saving again');
  assert.deepEqual(B.errors, []);
  await B.ctx.close();
});

test('one iPad, two children: Zayn and Khai each save to their own account, never mixed', async () => {
  memory.clear();
  const A = await newPage(TABLET, seedV3), a = A.page;
  await a.goto(url);
  await a.waitForSelector('#startbtn'); await a.locator('#startbtn').tap();
  await a.waitForSelector('#sheet.on .pinpad'); await digits(a, '4821');
  await a.waitForFunction(() => !document.querySelector('#sheet.on'), null, { timeout: 8000 });
  const zUid = await uidIn(a, 'p1');
  // Khai makes his own explorer and picks a different number
  await meOf(a); await a.locator('#meswitch').tap();
  await a.waitForSelector('#v-who.on #whonew');
  await makeToPin(a, 'Khai');
  await digits(a, '1357');
  await a.waitForSelector('.mkgo'); await a.locator('.mkgo').tap(); await a.waitForSelector('#map .world');
  const kId = await a.evaluate(() => JSON.parse(localStorage.getItem('creek-catcher-explorers')).current), kUid = await uidIn(a, kId);
  for (let i = 0; i < 20 && !uidsIn('Khai', '1357'); i++) await a.waitForTimeout(250);
  assert.deepEqual(uidsIn('Khai', '1357'), [kUid], 'Khai alone in Khai\'s account');
  assert.deepEqual(uidsIn('Zayn', '4821'), [zUid], 'Zayn alone in Zayn\'s');
  assert.equal((await credIn(a, 'p1')).name, 'Zayn'); assert.equal((await credIn(a, kId)).name, 'Khai');
  // Khai plays and saves
  const zaynBefore = memory.get(`latest/${acctKey('zayn', '4821')}`);
  await a.evaluate(() => { const S = window.__cc.S; S.found.slug = { state: 'caught', place: 'x', wild: null, physical: null }; });
  await a.evaluate(k => { localStorage.setItem(k, JSON.stringify({ ...window.__cc.S, meta: { ...window.__cc.S.meta, saved: new Date(Date.now() + 1000).toISOString() } })); }, keyOf(kId));
  await meOf(a);
  assert.match(await a.locator('#grownup').innerText(), /Khai saves online as Khai[\s\S]*Also on this iPad: Zayn saves online as Zayn/);
  await a.evaluate(() => { const t = document.getElementById('toast'); if (t) t.classList.remove('on'); }); await a.waitForTimeout(400);
  await a.screenshot({ path: new URL('./screenshots/tablet-me-two-explorers.png', import.meta.url).pathname });
  await a.locator('#g-sync').tap();
  await a.waitForFunction(() => /Saved online/.test(document.body.innerText));
  assert.deepEqual(uidsIn('Khai', '1357'), [kUid]);
  assert.ok(JSON.parse(memory.get(`latest/${acctKey('khai', '1357')}`)).explorers[0].data.found.slug, 'Khai\'s new find is in his account');
  assert.ok(!JSON.parse(memory.get(`latest/${acctKey('zayn', '4821')}`)).explorers.some(x => x.uid === kUid), 'and not in Zayn\'s');
  assert.deepEqual(JSON.parse(memory.get(`latest/${acctKey('zayn', '4821')}`)).explorers[0].data.found.slug, JSON.parse(zaynBefore).explorers[0].data.found.slug, 'Zayn\'s save is his own');
  // switch to Zayn: his save goes to his account only
  await a.locator('#meswitch').tap();
  await a.locator('.whocard[data-who="p1"]').tap(); await a.waitForSelector('#map .world');
  await meOf(a);
  assert.match(await a.locator('#grownup').innerText(), /Zayn saves online as Zayn[\s\S]*Khai saves online as Khai/);
  const khaiRaw = memory.get(`latest/${acctKey('khai', '1357')}`);
  await a.locator('#g-sync').tap();
  await a.waitForFunction(() => /Saved online/.test(document.body.innerText));
  assert.deepEqual(uidsIn('Zayn', '4821'), [zUid]); assert.deepEqual(uidsIn('Khai', '1357'), [kUid]);
  assert.equal(JSON.parse(memory.get(`latest/${acctKey('khai', '1357')}`)).explorers[0].saved, JSON.parse(khaiRaw).explorers[0].saved, 'Khai\'s save unchanged by Zayn\'s');
  // signing Zayn out forgets only Zayn's sign-in, after a question; his game stays
  await a.locator('#g-off').tap();
  await a.waitForSelector('#g-out-ok');
  assert.match(await a.locator('#sheet').innerText(), /game stays on this iPad/);
  await a.locator('#g-out-ok').tap();
  await a.waitForFunction(() => /signed out of this iPad/.test(document.body.innerText));
  assert.equal(await credIn(a, 'p1'), null); assert.equal((await credIn(a, kId)).name, 'Khai', 'Khai is still signed in');
  assert.equal(Object.keys((await readSave(a)).found).length >= Object.keys(V3.data.found).length, true, 'nothing lost');
  assert.deepEqual(A.errors, []);
  await A.ctx.close();
});

test('"I\'ve played before" on an iPad where Khai is signed in: Zayn arrives, Khai is untouched', async () => {
  memory.clear();
  const A = await newPage(TABLET, seedV3), a = A.page;                                    // Zayn's own iPad
  await a.goto(url); await a.waitForSelector('#startbtn'); await a.locator('#startbtn').tap();
  await a.waitForSelector('#sheet.on .pinpad'); await digits(a, '4821');
  await a.waitForFunction(() => !document.querySelector('#sheet.on'), null, { timeout: 8000 });
  const zUid = await uidIn(a, 'p1'); await A.ctx.close();
  const B = await newPage(TABLET), page = B.page;                                         // Khai's family iPad
  await page.goto(url);
  await makeToPin(page, 'Khai'); await digits(page, '1357');
  await page.waitForSelector('.mkgo'); await page.locator('.mkgo').tap(); await page.waitForSelector('#map .world');
  const kId = await page.evaluate(() => JSON.parse(localStorage.getItem('creek-catcher-explorers')).current), kUid = await uidIn(page, kId);
  for (let i = 0; i < 20 && !uidsIn('Khai', '1357'); i++) await page.waitForTimeout(250);
  const khaiCred = await credIn(page, kId);
  await meOf(page); await page.locator('#meswitch').tap();
  await page.waitForSelector('#v-who.on #codebtn');
  assert.match(await page.locator('#codebtn').innerText(), /Not here\? Sign in/);
  await page.screenshot({ path: new URL('./screenshots/tablet-who-sign-in.png', import.meta.url).pathname });
  await page.locator('#codebtn').tap();
  await page.fill('#si-name', 'Zayn'); await page.locator('#si-next').tap();
  await page.waitForSelector('#sheet.on .pinpad'); await digits(page, '4821');
  await page.waitForFunction(() => document.querySelectorAll('.whocard[data-who]').length === 2);
  const zid = await idByName(page, 'Zayn');
  assert.equal(await uidIn(page, zid), zUid, 'the same Zayn');
  const got = await page.evaluate(k => JSON.parse(localStorage.getItem(k)), keyOf(zid));
  assert.equal(Object.keys(got.found).length, Object.keys(V3.data.found).length, 'with his collection');
  assert.deepEqual(await credIn(page, kId), khaiCred, 'Khai\'s sign-in unchanged');
  assert.equal((await credIn(page, zid)).name, 'Zayn');
  assert.deepEqual(uidsIn('Khai', '1357'), [kUid], 'Khai\'s account holds only Khai');
  assert.deepEqual(uidsIn('Zayn', '4821'), [zUid], 'Zayn\'s only Zayn');
  assert.deepEqual(B.errors, []);
  await B.ctx.close();
});

test('the old device-wide sign-in moves to Zayn only; Khai and an explorer from a mixed upload arrive unsigned; nothing lost', async () => {
  memory.clear();
  const zData = { ...V3.data, profile: { name: 'Zayn', look: {} } };
  const kData = { ...V3.data, found: Object.fromEntries(Object.entries(V3.data.found).slice(0, 3)), placed: [], profile: { name: 'Khai', look: {} }, meta: { ...V3.data.meta, saved: '2026-11-29T08:00:00.000Z' } };
  const lData = { ...kData, profile: { name: 'Leo', look: {} } };
  // yesterday's iPad uploaded everyone under Zayn's sign-in
  const reg = await fetch(url + 'api/sync', { method: 'POST', body: JSON.stringify({ action: 'register', name: 'Zayn', pin: '4821' }) }); assert.equal(reg.status, 200);
  memory.delete(`name/${nameKey('zayn')}`);                                         // made before names were claimed
  await fetch(url + 'api/sync', { method: 'POST', body: JSON.stringify({ name: 'Zayn', pin: '4821', explorers: [
    { uid: 'zaynuid0001', saved: '2026-09-01T15:00:00.000Z', data: zData }, { uid: 'khaiuid0001', saved: '2026-11-01T00:00:00.000Z', data: { ...kData, meta: { ...kData.meta, saved: '2026-11-01T00:00:00.000Z' } } }, { uid: 'leouid00001', saved: 's', data: lData }] }) });
  const init = (z, k) => { if (localStorage.getItem('creek-catcher-explorers')) return;
    localStorage.setItem('creek-catcher-v2', z); localStorage.setItem('creek-catcher-v2.p2', k);
    localStorage.setItem('creek-catcher-explorers', JSON.stringify({ current: 'p2', list: [{ id: 'p1', uid: 'zaynuid0001' }, { id: 'p2', uid: 'khaiuid0001' }] }));
    localStorage.setItem('cc-sync', JSON.stringify({ on: true, name: 'Zayn', pin: '4821', last: '2026-11-28T20:00:00Z', err: '' })); };
  const D = await newPage(TABLET, `(${init})(${JSON.stringify(JSON.stringify(zData))}, ${JSON.stringify(JSON.stringify(kData))})`), page = D.page;
  await page.goto(url);
  await page.waitForFunction(() => !!localStorage.getItem('cc-signin.zaynuid0001'));
  const check = async () => {
    assert.equal(JSON.parse(await page.evaluate(() => localStorage.getItem('cc-signin.zaynuid0001'))).pin, '4821', 'Zayn has it (his name matched, though Khai was playing)');
    assert.equal(await page.evaluate(() => localStorage.getItem('cc-signin.khaiuid0001')), null, 'Khai is unsigned');
    assert.deepEqual(JSON.parse(await page.evaluate(() => localStorage.getItem('cc-sync'))), { on: false }, 'nothing device-wide is left');
  };
  await check();
  for (let i = 0; i < 40 && uidsIn('Zayn', '4821').length !== 1; i++) await page.waitForTimeout(250);
  assert.deepEqual(uidsIn('Zayn', '4821'), ['zaynuid0001'], 'the next push uploads Zayn alone');
  assert.equal(JSON.parse(memory.get(`name/${nameKey('zayn')}`)).k, acctKey('zayn', '4821'), 'and claims his name');
  const ix = await page.evaluate(() => JSON.parse(localStorage.getItem('creek-catcher-explorers')).list);
  const leo = ix.find(e => e.uid === 'leouid00001'); assert.ok(leo, 'Leo from the mixed upload is added as his own explorer');
  assert.equal(await page.evaluate(() => localStorage.getItem('cc-signin.leouid00001')), null, 'without a sign-in');
  assert.equal(ix.length, 3);
  const k = await page.evaluate(() => JSON.parse(localStorage.getItem('creek-catcher-v2.p2')));
  assert.equal(k.profile.name, 'Khai'); assert.notEqual(k.meta.saved, '2026-11-01T00:00:00.000Z', 'Khai keeps his newer save');
  assert.equal(Object.keys(k.found).length, 3);
  const z = await page.evaluate(() => JSON.parse(localStorage.getItem('creek-catcher-v2')));
  assert.equal(Object.keys(z.found).length, Object.keys(V3.data.found).length, 'Zayn keeps everything');
  // the move runs again on every load and changes nothing
  await page.reload(); await page.waitForTimeout(1500); await check();
  assert.equal((await page.evaluate(() => JSON.parse(localStorage.getItem('creek-catcher-explorers')).list)).length, 3);
  assert.deepEqual(D.errors, []);
  await D.ctx.close();
});

test('sign-in messages stay above the pad: a wrong number, an unknown name, too many tries', async () => {
  memory.clear();
  await fetch(url + 'api/sync', { method: 'POST', body: JSON.stringify({ action: 'register', name: 'Ada', pin: '2580' }) });
  const B = await newPage(PHONE), page = B.page;
  await page.goto(url); await page.waitForSelector('#startbtn'); await page.locator('#startbtn').tap();
  await page.fill('#si-name', 'Nobody'); await page.locator('#si-next').tap();
  await page.waitForFunction(() => /no explorer called Nobody/.test(document.getElementById('pin-msg').textContent));
  await page.fill('#si-name', 'Ada'); await page.locator('#si-next').tap();
  await page.waitForSelector('#sheet.on .pinpad');
  for (let i = 0; i < 8; i++) {
    await digits(page, '1111');
    await page.waitForFunction(i => document.querySelector('.pinpad:not(.busy)') && document.getElementById('pin-msg').textContent !== 'Checking…', i);
  }
  const msg = await page.locator('#pin-msg').innerText();
  assert.match(msg, /not right for that name|Too many wrong tries/);
  await digits(page, '2580');
  await page.waitForFunction(() => /Too many wrong tries\. Wait 15 minutes\./.test(document.getElementById('pin-msg').textContent));
  const m = await page.locator('#pin-msg').boundingBox(), p = await page.locator('.pinpad').boundingBox();
  assert.ok(m.y + m.height <= p.y + 1, 'above the pad');
  assert.ok(await page.locator('#pin-msg').isVisible());
  assert.deepEqual(B.errors, []);
  await B.ctx.close();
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

test('leaderboard: one row per name, the most badges; the other explorer\'s save is kept', async () => {
  const r = await boardRig();
  await r.save(r.ex('zaynhome1', 'Zayn', 42), r.ex('khaikhai1', 'Khai', 50));
  await r.save(r.ex('zayntab01', 'ZAYN', 79));
  let e = (await r.board()).entries;
  assert.deepEqual(e.map(x => x.name), ['ZAYN', 'Khai'], 'one Zayn, the one with more badges');
  assert.ok(!r.mem.get('board/all').includes('zaynhome1'), 'the stored board holds one row too');
  await r.save(r.ex('zaynhome1', 'Zayn', 43));                           // the other device saves again: still one row
  e = (await r.board()).entries; assert.deepEqual(e.map(x => x.name + x.badges), ['ZAYN79', 'Khai50']);
  const latest = [...r.mem.keys()].filter(k => k.startsWith('latest/'));
  assert.ok(latest.some(k => r.mem.get(k).includes('zaynhome1')), 'his save is never thrown away');
});

test('one-time tidy: removes test accounts, test family codes and their history; keeps every real save', async () => {
  const { handle, tidy, _resetTidy } = await import('../deploy/netlify/functions/sync-core.mjs');
  const mem = new Map(), store = memStore(mem), post = b => handle(new Request('http://x/api/sync', { method: 'POST', body: JSON.stringify(b) }), store);
  const ex = (uid, name, n) => ({ uid, saved: 's', data: { found: Object.fromEntries(Array.from({ length: n }, (_, i) => ['a' + i, { state: 'caught' }])), profile: { name } } });
  _resetTidy(); mem.set('tidy/2026-11-29', '{}'); await tidy(store);     // made: no tidy yet while the data goes in
  await post({ code: 'otter-maple-river-ridge-482', explorers: [ex('selftest0001', 'Ann', 3)] });
  await post({ code: 'fern-acorn-cedar-moss-111', explorers: [ex('realkid001', 'Mia', 7)] });
  mem.set('latest/kamfamily', JSON.stringify({ explorers: [ex('zaynfam001', 'ZAYN', 79), ex('e2bzke7kur', 'Kam', 5)] }));   // Kam, saved before he was removed
  mem.set('board/all', JSON.stringify({ entries: [...JSON.parse(mem.get('board/all')).entries, { uid: 'e2bzke7kur', name: 'Kam', badges: 5, at: 'x' }] }));
  await post({ code: 'fern-acorn-cedar-moss-222', explorers: [ex('selftest0002', 'Selftest 2', 1), ex('realkid002', 'Bo', 2)] });   // mixed: kept
  await post({ action: 'register', name: 'Selftest 4821', pin: '1234' });
  await post({ name: 'Selftest 4821', pin: '1234', explorers: [ex('selftest0003', 'Selftest 4821', 2)] });
  await post({ action: 'register', name: 'Zayn', pin: '2580' });
  await post({ name: 'Zayn', pin: '2580', explorers: [ex('zaynzayn01', 'Zayn', 79)] });
  const before = mem.size;
  mem.delete('tidy/2026-11-29'); _resetTidy();
  await handle(new Request('http://x/api/sync?board=1'), store);
  const keys = [...mem.keys()], text = keys.map(k => mem.get(k)).join('');
  assert.ok(!/selftest000[13]|"Ann"/i.test(text), 'the test explorers are gone');
  assert.ok(text.includes('realkid001') && text.includes('realkid002') && text.includes('zaynzayn01'), 'real saves stay, mixed ones too');
  const b = JSON.parse(mem.get('board/all')).entries.map(e => e.name);
  assert.ok(!b.some(n => /^selftest/i.test(n) || n === 'Ann' || n === 'Kam')); assert.ok(b.includes('Zayn') && b.includes('Mia'));
  assert.deepEqual(JSON.parse(mem.get('latest/kamfamily')).explorers.map(x => x.uid), ['zaynfam001'], 'Kam is taken out, ZAYN beside him stays');
  await post({ code: 'fern-acorn-cedar-moss-111', explorers: [ex('realkid001', 'Mia', 8), ex('e2bzke7kur', 'Kam', 6)] });
  assert.ok(!JSON.stringify([...mem.entries()].filter(([k]) => !k.startsWith('history/'))).includes('e2bzke7kur'), 'and he is not stored or shown again');
  assert.ok(mem.size < before && mem.get('tidy/2026-11-29'), 'smaller, and marked done');
  // the test name is free again; Zayn's is not
  assert.equal((await post({ action: 'register', name: 'Selftest 4821', pin: '9999' })).status, 200);
  assert.equal((await post({ action: 'register', name: 'zayn', pin: '1111' })).status, 409);
  // and it does not run twice
  await post({ code: 'otter-maple-river-ridge-482', explorers: [ex('selftest0001', 'Ann', 3)] });
  _resetTidy(); await handle(new Request('http://x/api/sync?board=1'), store);
  assert.ok([...mem.values()].join('').includes('selftest0001'), 'marked done: nothing more is removed');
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
  await meOf(a);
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

test('an account from before name claims is protected by its place on the leaderboard', async () => {
  const { handle } = await import('../deploy/netlify/functions/sync-core.mjs');
  const { createHash } = await import('node:crypto');
  const sha = s => createHash('sha256').update(s).digest('hex');
  const mem = new Map(), store = { get: async k => mem.get(k) ?? null, set: async (k, v) => { mem.set(k, v); }, list: async p => [...mem.keys()].filter(k => k.startsWith(p)), del: async k => { mem.delete(k); } };
  const post = body => handle(new Request('http://x/api/sync', { method: 'POST', body: JSON.stringify(body) }), store);
  // Khai saved with a four-number pad before claims: an account keyed by name and number, and a leaderboard row, but no claim marker
  mem.set(`acct/${sha('wild-explorers|acct|khai|2468')}`, JSON.stringify({ made: '2026-11-28T20:00:00Z' }));
  mem.set('board/all', JSON.stringify({ entries: [{ uid: 'khaiuid0001', name: 'Khai', badges: 3, at: '2026-11-28T20:00:00Z' }] }));
  assert.deepEqual(await (await post({ action: 'digits', name: 'KHAI' })).json(), { digits: 4 }, 'another device can find Khai');
  assert.equal((await post({ action: 'register', name: 'khai', pin: '1111' })).status, 409, 'nobody else can take the name');
  assert.equal((await post({ action: 'pull', name: 'Khai', pin: '2468' })).status, 200, 'Khai still signs in');
});
