// Worlds with more than one area: signposts at the edges lead on, locked ones
// say what opens them, each area has its own things to turn over, and the
// way back puts him at the matching edge.
import test from 'node:test';
import assert from 'node:assert/strict';
import { chromium, VIEWPORTS, open, tap, shot } from './helpers.mjs';
import fs from 'node:fs';

const [, TABLET] = VIEWPORTS;
const V3 = JSON.parse(fs.readFileSync(new URL('./fixtures/v3-export.json', import.meta.url)));
const seed = raw => { if (!localStorage.getItem('creek-catcher-v2')) localStorage.setItem('creek-catcher-v2', raw); };
const withSave = d => ({ content: `(${seed})(${JSON.stringify(JSON.stringify(d))})` });
const T = page => page.evaluate(() => { const t = window.__cc.trail; return { area: t.area, me: { ...t.me }, signs: t.signs.map(g => ({ to: g.to, edge: g.edge, x: g.x, y: g.y, lock: !!g.lock })), habs: [...new Set(t.spots.map(s => s.habitat))] }; });
const stepOnto = (page, edge) => page.evaluate(e => { const t = window.__cc.trail, g = t.signs.find(s => s.edge === e); t.me.x = g.x; t.me.y = g.y + (e === 'north' ? 30 : e === 'south' ? -30 : 0); }, edge);
/** after he is moved the camera glides to him; tap only once it has stopped */
const camSettle = async page => { let last = null; for (let i = 0; i < 60; i++) { const c = await page.evaluate(() => ({ ...window.__cc.trail.cam }));
  if (last && Math.hypot(c.x - last.x, c.y - last.y) < 0.5) return; last = c; await page.waitForTimeout(80); } };
let browser;
test.before(async () => { browser = await chromium.launch(); });
test.after(async () => { await browser.close(); });

test('Chestnut Ridge: signposts to the ridge-top and the meadow, and back', async () => {
  const h = await open(browser, TABLET, { place: null, trail: true, init: withSave(V3.data) });
  const { page } = h;
  await tap(h, page.locator('#map .world[data-r=chestnut-ridge]'));
  await page.waitForSelector('#field.trail .tme .avatar');
  const home = await T(page);
  assert.equal(home.area, 'home');
  assert.deepEqual(home.signs.map(g => [g.to, g.lock]).sort(), [['meadow', false], ['ridge', false]], 'with 22 animals both are open');
  // up to the ridge-top rocks
  await stepOnto(page, 'north');
  await page.waitForFunction(() => window.__cc.trail.area === 'ridge');
  const ridge = await T(page);
  assert.deepEqual(ridge.habs, ['ridge-top'], 'its own things to turn over');
  assert.match(await page.locator('#placename').innerText(), /Ridge-top Rocks/);
  assert.ok(Math.abs(ridge.me.x - ridge.signs[0].x) < 120 && ridge.me.y > ridge.signs[0].y - 140, 'he arrives by the sign that leads back');
  await shot(h, 'area-ridge');
  // turn something over up here
  const s = await page.evaluate(() => { const T = window.__cc.trail; const s = [...T.spots].filter(x => !x.supply && !x.fishing).sort((a, b) => Math.hypot(a.x - T.me.x, a.y - T.me.y) - Math.hypot(b.x - T.me.x, b.y - T.me.y))[0]; T.me.x = s.x - 40; T.me.y = s.y + 50; return { x: s.x, y: s.y }; });
  await camSettle(page);
  const box = await page.locator('#field').boundingBox(), cam = await page.evaluate(() => window.__cc.trail.cam);
  await page.mouse.click(box.x + s.x - cam.x, box.y + s.y - cam.y);
  await page.waitForSelector('#closeup:not([hidden]) .crit');
  assert.equal(await page.evaluate(() => window.__cc.F.habitat), 'ridge-top');
  await tap(h, page.locator('#leave')); await page.waitForSelector('#sheet.on #ok'); await tap(h, page.locator('#sheet #ok'));
  for (let k = 0; k < 8 && await page.locator('#sheet.on').count(); k++) { const b = page.locator('#letgo, #sheet .opt:not(:disabled), #sheet #ok').first(); if (await b.count()) await tap(h, b); await page.waitForTimeout(400); }
  if (await page.locator('#v-museum.on').count()) await tap(h, page.locator('.tab[data-v=field]'));
  // back down: home, by the ridge sign
  await page.waitForSelector('#field.trail:not([hidden]) .tme .avatar');
  await stepOnto(page, 'south');
  await page.waitForFunction(() => window.__cc.trail.area === 'home');
  const back = await T(page), up = back.signs.find(g => g.to === 'ridge');
  assert.ok(Math.hypot(back.me.x - up.x, back.me.y - up.y) < 140, 'back home beside the ridge signpost');
  // and the thing he turned over up there stays turned over today
  await stepOnto(page, 'north');
  await page.waitForFunction(() => window.__cc.trail.area === 'ridge');
  assert.ok(await page.evaluate(() => window.__cc.trail.spots.some(s => s.rec.done)), 'remembered for the day');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('a locked area says what opens it, and does not let him through', async () => {
  const fresh = { found: {}, placed: [], research: {}, profile: { name: 'Mia' }, meta: { version: 5 } };
  const h = await open(browser, TABLET, { place: null, trail: true, init: withSave(fresh) });
  const { page } = h;
  await tap(h, page.locator('#map .world[data-r=chestnut-ridge]'));
  await page.waitForSelector('#field.trail .tme .avatar');
  const home = await T(page);
  assert.ok(home.signs.every(g => g.lock), 'a new explorer has both still to earn');
  await stepOnto(page, 'south');
  await page.waitForTimeout(600);
  assert.equal(await page.evaluate(() => window.__cc.trail.area), 'home');
  assert.match(await page.locator('#notes').innerText(), /Find 8 more Chestnut Ridge animals to explore Meadow/);
  await shot(h, 'area-locked');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});
