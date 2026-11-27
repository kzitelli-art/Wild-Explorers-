// The walking trail: finger-follow walking, rustling logs that open the catch
// round, the creek's edge, sunbeams, the day turning to dusk, and camp.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chromium, VIEWPORTS, ROOT, open, tap, nameAll, readSave, shot } from './helpers.mjs';

const [PHONE, TABLET, DESKTOP] = VIEWPORTS;
const V3 = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/fixtures/v3-export.json'), 'utf8'));
const seed = raw => { if (!localStorage.getItem('creek-catcher-v2')) localStorage.setItem('creek-catcher-v2', raw); };
const withSave = d => ({ content: `(${seed})(${JSON.stringify(JSON.stringify(d))})` });
const T = page => page.evaluate(() => { const t = window.__cc.trail; return { me: { ...t.me }, day: t.day.t, cam: { ...t.cam }, spots: t.spots.map(s => ({ x: s.x, y: s.y, habitat: s.habitat, done: s.rec.done })), beams: t.beams.map(b => ({ x: b.x, y: b.y, found: b.found, used: b.used })) }; });
const enter = async h => { await tap(h, h.page.locator('#map [data-go=forest]')); await h.page.waitForSelector('#field.trail .tme .avatar'); };
/** put a finger on a world point (scrolling is the game's job, so only points on screen) */
const press = async (h, wx, wy, ms = 0) => { const { page } = h; const t = await T(page), b = await page.locator('#field').boundingBox();
  const x = b.x + Math.max(8, Math.min(b.width - 8, wx - t.cam.x)), y = b.y + Math.max(8, Math.min(b.height - 8, wy - t.cam.y));
  await page.mouse.move(x, y); await page.mouse.down(); await page.waitForTimeout(ms || 60); await page.mouse.up(); };
const walkTo = async (h, wx, wy, reach = 30) => { for (let i = 0; i < 60; i++) { const t = await T(h.page); if (Math.hypot(t.me.x - wx, t.me.y - wy) < reach) return true;
    if (await h.page.locator('#closeup:not([hidden])').count() || await h.page.locator('#sheet.on').count()) return false; await press(h, wx, wy, 450); } return false; };
let browser;
test.before(async () => { browser = await chromium.launch(); });
test.after(async () => { await browser.close(); });

for (const vp of VIEWPORTS) test(`trail at ${vp.name}: walk to a rustling log, catch, and come back to the same woods`, async () => {
  const h = await open(browser, vp, { place: null, trail: true });
  const { page } = h;
  assert.match(await page.locator('#map .region').first().innerText(), /Chestnut Ridge[\s\S]*Explore/);
  await enter(h);
  await page.waitForSelector('.thand');                         // first time: a hand shows where to touch
  const start = await T(page);
  assert.equal(start.spots.filter(s => s.habitat === 'forest').length, 9); assert.equal(start.spots.filter(s => s.habitat === 'creek').length, 4);
  await shot(h, 'trail-start');
  // a finger held to the right: he walks toward it
  await press(h, start.me.x + 150, start.me.y, 700);
  const moved = await T(page);
  assert.ok(moved.me.x > start.me.x + 60, `walked right (${start.me.x} -> ${moved.me.x})`);
  assert.ok(moved.day > 0, 'walking uses a little daylight');
  // walk to the nearest forest log on this side of the creek and touch it
  const nearBank = p => page.evaluate(p => window.__cc.trail.side(p) < 0, p);
  let spot = null;
  for (const s of start.spots.filter(s => s.habitat === 'forest').sort((a, b) => Math.hypot(a.x - moved.me.x, a.y - moved.me.y) - Math.hypot(b.x - moved.me.x, b.y - moved.me.y)))
    if (await nearBank(s)) { spot = s; break; }
  spot ??= start.spots.filter(s => s.habitat === 'forest').sort((a, b) => Math.hypot(a.x - moved.me.x, a.y - moved.me.y) - Math.hypot(b.x - moved.me.x, b.y - moved.me.y))[0];   // some days every log is across the creek
  for (let i = 0; i < 40 && !(await page.locator('#closeup:not([hidden])').count()); i++) {
    const t = await T(page), el = page.locator('.tspot.fresh').nth(0);
    const fb = await page.locator('#field').boundingBox(); if (!fb) { await page.waitForTimeout(200); continue; }   // the close-up has just opened
    const onScreen = Math.abs(spot.x - t.cam.x - vp.width / 2) < vp.width / 2 - 60 && spot.y - t.cam.y > 40 && spot.y - t.cam.y < fb.height - 40;
    if (onScreen) { const b = await page.locator('#field').boundingBox(); await page.mouse.click(b.x + spot.x - t.cam.x, b.y + spot.y - t.cam.y); await page.waitForTimeout(900); }
    else await press(h, spot.x, spot.y, 600);
  }
  await page.waitForSelector('#closeup:not([hidden]) .crit');
  assert.equal(await page.locator('.thand').count(), 0);
  await tap(h, page.locator('#leave'));
  await page.waitForSelector('#sheet.on #ok'); await tap(h, page.locator('#sheet #ok'));
  await page.waitForSelector('#field.trail:not([hidden]) .tme .avatar');
  const back = await T(page);
  assert.equal(back.spots.filter(s => s.done).length, 1, 'that log is done, the rest are as he left them');
  assert.ok(back.day > moved.day + 0.05, 'turning a log over uses daylight');
  assert.equal(await page.locator('.tspot.spent').count(), 1);
  await shot(h, 'trail-after');
  assert.deepEqual(h.errors, []);
  assert.deepEqual(h.external, []);
  await h.ctx.close();
});

test('the creek stops him until he has waders, then he can wade and net', async () => {
  const h = await open(browser, DESKTOP, { place: null, trail: true });
  const { page } = h; await enter(h);
  // the Loyalhanna runs across Chestnut Ridge: walk up from the near bank at x 700, away from the causeway
  const cy = await page.evaluate(() => window.__cc.trail.creekY(700));
  await page.evaluate(y => { const t = window.__cc.trail; t.me.x = 700; t.me.y = y + 200; }, cy);
  await walkTo(h, 700, cy - 20, 10);
  const t1 = await T(page);
  assert.ok(t1.me.y > cy + 60, `stopped at the bank (${Math.round(t1.me.y)} below ${Math.round(cy)})`);
  await page.waitForFunction(() => /waders/.test(document.getElementById('notes').textContent));
  await h.ctx.close();

  const g = await open(browser, DESKTOP, { place: null, trail: true, init: withSave(V3.data) });
  await enter(g);
  await g.page.evaluate(y => { const t = window.__cc.trail; t.me.x = 700; t.me.y = y + 200; }, cy);
  await walkTo(g, 700, cy, 30);
  assert.ok(Math.abs((await T(g.page)).me.y - cy) < 60, 'with waders he walks into the water');
  assert.ok(await g.page.locator('.tme.wet').count());
  await shot(g, 'trail-creek');
  await g.ctx.close();
});

test('sunbeams hide until he is near and give some day back; dusk comes; camp ends the day', async () => {
  const h = await open(browser, TABLET, { place: null, trail: true });
  const { page } = h; await enter(h);
  const t0 = await T(page), beam = t0.beams[0];
  assert.equal(await page.locator('.tbeam.show').count(), 0, 'hidden to begin with');
  await page.evaluate(b => { const t = window.__cc.trail; t.me.x = b.x - 120; t.me.y = b.y; t.day.t = .5; t.day.left = true; }, beam);
  await page.waitForSelector('.tbeam.show');
  await walkTo(h, beam.x, beam.y, 30);
  await page.waitForSelector('.tbeam.used');
  assert.ok((await T(page)).day < .45, 'the day brightens');
  // late in the day
  await page.evaluate(() => { const t = window.__cc.trail; t.day.t = .9995; t.me.x = t.CAMP.x + 320; t.me.y = t.CAMP.y + 200; t.target = { x: t.me.x + 300, y: t.me.y }; });
  await page.waitForSelector('#field.night');
  await page.waitForFunction(() => /getting dark/.test(document.getElementById('notes').textContent), null, { timeout: 20000 });
  assert.notEqual(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--light').trim()), 'rgb(255,255,255)');
  await shot(h, 'trail-dusk');
  // home
  await page.evaluate(() => { const t = window.__cc.trail; t.me.x = t.CAMP.x + 150; t.me.y = t.CAMP.y + 60; t.target = { x: t.CAMP.x, y: t.CAMP.y + 30 }; });
  await page.waitForSelector('#sheet.on #newday');
  assert.match(await page.locator('#card').innerText(), /Back at camp/);
  await tap(h, page.locator('#newday'));
  await page.waitForFunction(() => window.__cc.trail.day.t < .05 && !document.getElementById('field').classList.contains('night'));
  const t2 = await T(page);
  assert.notDeepEqual(t2.spots.map(s => Math.round(s.x)), t0.spots.map(s => Math.round(s.x)), 'a new day lays the woods out differently');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('sound: off by the speaker button, remembered, and never an error', async () => {
  const h = await open(browser, PHONE, { place: null, trail: true });
  const { page } = h;
  assert.equal(await page.locator('#mute').getAttribute('aria-pressed'), 'true');
  await tap(h, page.locator('#mute'));
  assert.equal(await page.locator('#mute.off').count(), 1);
  assert.equal(await page.evaluate(() => localStorage.getItem('cc-muted')), '1');
  await enter(h); await press(h, 600, 700, 500);
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

for (const [region, vp] of [['amazon', TABLET], ['sonoran', PHONE], ['madagascar', DESKTOP]]) test(`${region}: its own trail, its own logs, and a catch round from them`, async () => {
  const h = await open(browser, vp, { place: null, trail: true });
  const { page } = h;
  await tap(h, page.locator(`#map [data-go=${region}]`));
  await page.waitForSelector('#field.trail .tme .avatar');
  assert.equal(await page.locator('#field').getAttribute('data-region'), region);
  const t = await page.evaluate(r => { const T = window.__cc.trail; return { n: T.spots.filter(s => s.habitat === r).length, hab: [...new Set(T.spots.map(s => s.habitat))].sort() }; }, region);
  const habs = { amazon: ['amazon', 'amazon-river', 'amazon-stream'] }[region] || [region];
  assert.deepEqual(t.hab, habs, 'every spot here belongs to this place');
  assert.equal(t.n, region === 'amazon' ? 9 : 11, 'logs to turn over: fewer where a river takes up room');
  // walk to the nearest log and touch it
  const s = await page.evaluate(() => { const T = window.__cc.trail; const s = [...T.spots].filter(x => x.habitat === T.region || x.habitat === document.querySelector('#field').dataset.region).sort((a, b) => Math.hypot(a.x - T.me.x, a.y - T.me.y) - Math.hypot(b.x - T.me.x, b.y - T.me.y))[0]; T.me.x = s.x - 40; T.me.y = s.y + 50; return { x: s.x, y: s.y }; });
  await page.waitForTimeout(400);
  const box = await page.locator('#field').boundingBox(), cam = await page.evaluate(() => window.__cc.trail.cam);
  await page.mouse.click(box.x + s.x - cam.x, box.y + s.y - cam.y);
  await page.waitForSelector('#closeup:not([hidden]) .crit');
  assert.equal(await page.evaluate(() => window.__cc.F.habitat), region);
  await tap(h, page.locator('#leave')); await page.waitForSelector('#sheet.on #ok'); await tap(h, page.locator('#sheet #ok'));
  await page.waitForSelector('#field.trail:not([hidden]) .tme .avatar');
  await shot(h, `trail-${region}`);
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('he walks around a tree in his way instead of getting stuck on it', async () => {
  const h = await open(browser, DESKTOP, { place: null, trail: true });
  const { page } = h; await enter(h);
  // a tree with open ground on both sides, away from the creek
  const t = await page.evaluate(() => { const T = window.__cc.trail;
    const ok = (x, y) => x > 80 && x < T.W - 80 && y > 120 && y < T.H - 80 && T.side({ x, y }) < -140 && !T.trees.some(o => Math.hypot(o.x - x, o.y - y) < 40);
    const tr = T.trees.find(o => ok(o.x - 90, o.y) && ok(o.x + 90, o.y));
    if (tr) { T.me.x = tr.x - 90; T.me.y = tr.y; }
    return tr && { x: tr.x, y: tr.y }; });
  assert.ok(t, 'found a tree to walk around');
  await page.waitForTimeout(300);
  const box = await page.locator('#field').boundingBox(), cam = await page.evaluate(() => window.__cc.trail.cam);
  await page.mouse.click(box.x + t.x + 90 - cam.x, box.y + t.y - cam.y);
  const path = await page.evaluate(() => (window.__cc.trail.path || []).length);
  assert.ok(path >= 2, `a path with a turn in it (${path} points)`);
  await page.waitForFunction(([x, y]) => { const m = window.__cc.trail.me; return Math.hypot(m.x - x, m.y - y) < 20; }, [t.x + 90, t.y], { timeout: 8000 });
  await shot(h, 'trail-around-tree');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('a trail buddy: an animal he caught walks behind him, and follows when he walks', async () => {
  const save = { found: { 'red-eft': { state: 'caught', place: 'x', wild: null, physical: null } }, placed: [], research: {}, profile: { name: 'Zayn', buddy: 'red-eft' }, meta: { version: 5 } };
  const h = await open(browser, TABLET, { place: null, trail: true, init: withSave(save) });
  await enter(h);
  await h.page.waitForSelector('#field.trail .tbuddy', { state: 'attached' });
  const b0 = await h.page.evaluate(() => ({ ...window.__cc.trail.buddy }));
  const t = await T(h.page);
  await walkTo(h, t.me.x + 160, t.me.y + 40);
  await h.page.waitForTimeout(800);
  const b1 = await h.page.evaluate(() => ({ ...window.__cc.trail.buddy })), me = (await T(h.page)).me;
  assert.ok(Math.hypot(b1.x - b0.x, b1.y - b0.y) > 60, 'the buddy came along');
  assert.ok(Math.hypot(b1.x - me.x, b1.y - me.y) < 110, 'and stays close');
  await shot(h, 'trail-buddy');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('a hidden animal sings: notes rise from its cover, and under it is the singer', async () => {
  const h = await open(browser, TABLET, { place: null, trail: true });
  const { page } = h;
  await page.evaluate(() => { window.__cc.TRAIL_TUNE.singers = 1; });
  await enter(h);
  const pick = await page.evaluate(() => { const t = window.__cc.trail, i = t.spots.findIndex(s => s.rec.caller && !s.fishing && t.side(s) < 0) >= 0 ? t.spots.findIndex(s => s.rec.caller && !s.fishing && t.side(s) < 0) : t.spots.findIndex(s => s.rec.caller && !s.fishing);
    if (i < 0) return null; const s = t.spots[i], c = s.rec.caller;
    t.day.t = c.active === 'day' ? .2 : .7; t.me.x = s.x; t.me.y = s.y + 110; t.target = null;
    return { i, x: s.x, y: s.y, id: c.id, kind: c.call.kind }; });
  assert.ok(pick, 'some cover in the woods hides a singer');
  assert.equal(await page.locator('.tspot .tnotes').count() > 0, true);
  await page.waitForFunction(i => window.__cc.trail.spots[i].el.classList.contains('sing'), pick.i, { timeout: 12000 });
  await shot(h, 'trail-singing');
  for (let k = 0; k < 20 && !(await page.locator('#closeup:not([hidden])').count()); k++) {
    const t = await T(page), b = await page.locator('#field').boundingBox();
    if (b) await page.mouse.click(b.x + pick.x - t.cam.x, b.y + pick.y - t.cam.y);
    await page.waitForTimeout(900);
  }
  await page.waitForSelector('#closeup:not([hidden]) .crit');
  assert.ok(await page.evaluate(id => window.__cc.F.crits.some(c => c.s.id === id), pick.id), `the ${pick.id} is under it`);
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});
