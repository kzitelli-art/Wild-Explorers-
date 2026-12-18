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
/** after moving him by hand the camera glides to follow; wait until it has settled before aiming a tap */
const settle = async page => { let last = null; for (let i = 0; i < 40; i++) { const c = await page.evaluate(() => ({ ...window.__cc.trail.cam }));
  if (last && Math.hypot(c.x - last.x, c.y - last.y) < 0.5) return; last = c; await page.waitForTimeout(80); } };
const T = page => page.evaluate(() => { const t = window.__cc.trail; return { me: { ...t.me }, day: t.day.t, cam: { ...t.cam }, spots: t.spots.map(s => ({ x: s.x, y: s.y, habitat: s.habitat, done: s.rec.done, supply: s.supply || null })), beams: t.beams.map(b => ({ x: b.x, y: b.y, found: b.found, used: b.used })) }; });
const enter = async h => { await tap(h, h.page.locator('#map [data-go=forest]')); await h.page.waitForSelector('#field.trail .tme .avatar'); };
/** put a finger on a world point (scrolling is the game's job, so only points on screen) */
const press = async (h, wx, wy, ms = 0) => { const { page } = h; const t = await T(page), b = await page.locator('#field').boundingBox();
  const x = b.x + Math.max(8, Math.min(b.width - 8, wx - t.cam.x)), y = b.y + Math.max(8, Math.min(b.height - 96, wy - t.cam.y));   // not under the bar at the trail's foot
  await page.mouse.move(x, y); await page.mouse.down(); await page.waitForTimeout(ms || 60); await page.mouse.up(); };
const walkTo = async (h, wx, wy, reach = 30) => { for (let i = 0; i < 60; i++) { const t = await T(h.page); if (Math.hypot(t.me.x - wx, t.me.y - wy) < reach) return true;
    if (await h.page.locator('#closeup:not([hidden])').count() || await h.page.locator('#sheet.on').count()) return false; await press(h, wx, wy, 450); } return false; };
/** after he is moved the camera glides to him; tap only once it has stopped */
const camSettle = async page => { let last = null; for (let i = 0; i < 60; i++) { const c = await page.evaluate(() => ({ ...window.__cc.trail.cam }));
  if (last && Math.hypot(c.x - last.x, c.y - last.y) < 0.5) return; last = c; await page.waitForTimeout(80); } };
let browser;
test.before(async () => { browser = await chromium.launch(); });
test.after(async () => { await browser.close(); });

for (const vp of VIEWPORTS) test(`trail at ${vp.name}: walk to a rustling log, catch, and come back to the same woods`, async () => {
  const h = await open(browser, vp, { place: null, trail: true });
  const { page } = h;
  assert.match(await page.locator('#map .region').first().innerText(), /Chestnut Ridge[\s\S]*of 150 badges/);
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
  for (const s of start.spots.filter(s => s.habitat === 'forest' && !s.supply).sort((a, b) => Math.hypot(a.x - moved.me.x, a.y - moved.me.y) - Math.hypot(b.x - moved.me.x, b.y - moved.me.y)))
    if (await nearBank(s)) { spot = s; break; }
  spot ??= start.spots.filter(s => s.habitat === 'forest' && !s.supply).sort((a, b) => Math.hypot(a.x - moved.me.x, a.y - moved.me.y) - Math.hypot(b.x - moved.me.x, b.y - moved.me.y))[0];   // some days every log is across the creek
  for (let i = 0; i < 40 && !(await page.locator('#closeup:not([hidden])').count()); i++) {
    const t = await T(page), el = page.locator('.tspot.fresh').nth(0);
    const fb = await page.locator('#field').boundingBox(); if (!fb) { await page.waitForTimeout(200); continue; }   // the close-up has just opened
    const onScreen = Math.abs(spot.x - t.cam.x - vp.width / 2) < vp.width / 2 - 60 && spot.y - t.cam.y > 40 && spot.y - t.cam.y < fb.height - 40;
    if (onScreen) { await page.mouse.click(fb.x + spot.x - t.cam.x, fb.y + spot.y - t.cam.y); await page.waitForTimeout(900); }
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
  // the Loyalhanna runs across Chestnut Ridge: walk up from the near bank, away from the causeway.
  // The logs move from day to day, so take a stretch of bank with nothing to turn over near it.
  const clearX = () => page.evaluate(() => { const t = window.__cc.trail;
    // some days the bank is lined with fishing holes and net spots: take the stretch with the most room
    const dry = [.86, .52].map(f => f * t.W);                        // the causeway and the boulder are dry ways over: not there
    const xs = []; for (let x = 250; x < t.W - 150; x += 20) if (dry.every(d => Math.abs(x - d) > 130)) xs.push(x);
    const room = x => Math.min(...t.spots.map(s => Math.min(...[0, 60, 120, 200].map(d => Math.hypot(s.x - x, s.y - (t.creekY(x) + d))))));
    return xs.reduce((best, x) => room(x) > room(best) ? x : best, xs[0]); });
  const X = await clearX();
  const cy = await page.evaluate(x => window.__cc.trail.creekY(x), X);
  await page.evaluate(([x, y]) => { const t = window.__cc.trail; t.me.x = x; t.me.y = y + 200; }, [X, cy]);
  await walkTo(h, X, cy - 20, 10);
  const t1 = await T(page);
  assert.ok(t1.me.y > cy + 60, `stopped at the bank (${Math.round(t1.me.y)} below ${Math.round(cy)})`);
  await page.waitForFunction(() => /waders/.test(document.getElementById('notes').textContent), null, { timeout: 8000 }).catch(async () => { throw new Error('notes says: ' + await page.evaluate(() => document.getElementById('notes').textContent + ' | me ' + JSON.stringify(window.__cc.trail.me))); });
  await h.ctx.close();

  const g = await open(browser, DESKTOP, { place: null, trail: true, init: withSave(V3.data) });
  await enter(g);
  await g.page.evaluate(([x, y]) => { const t = window.__cc.trail; t.me.x = x; t.me.y = y + 200; }, [X, cy]);
  await walkTo(g, X, cy, 30);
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
  const h = await open(browser, vp, { place: null, trail: true, init: withSave({ found: {}, placed: [], research: {}, profile: { name: 'Zayn', openAll: true }, meta: { version: 5 } }) });
  const { page } = h;
  await tap(h, page.locator(`#map [data-go=${region}]`));
  await page.waitForSelector('#field.trail .tme .avatar');
  assert.equal(await page.locator('#field').getAttribute('data-region'), region);
  const t = await page.evaluate(r => { const T = window.__cc.trail; return { n: T.spots.filter(s => s.habitat === r).length, hab: [...new Set(T.spots.map(s => s.habitat))].sort() }; }, region);
  const habs = { amazon: ['amazon', 'amazon-river', 'amazon-stream'] }[region] || [region];
  assert.deepEqual(t.hab, habs, 'every spot here belongs to this place');
  assert.equal(t.n, region === 'amazon' ? 9 : 11, 'logs to turn over: fewer where a river takes up room');
  // walk to the nearest log and touch it
  const s = await page.evaluate(() => { const T = window.__cc.trail; const s = [...T.spots].filter(x => !x.supply && !x.fishing && (x.habitat === T.region || x.habitat === document.querySelector('#field').dataset.region)).sort((a, b) => Math.hypot(a.x - T.me.x, a.y - T.me.y) - Math.hypot(b.x - T.me.x, b.y - T.me.y))[0]; T.me.x = s.x - 40; T.me.y = s.y + 50; return { x: s.x, y: s.y }; });
  await camSettle(page);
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
  await settle(page);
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

// Bartram's Garden: the real park, drawn from landmarks in its data. The tidal Schuylkill runs down the east side.
const BARTRAM = fs.existsSync(path.join(ROOT, 'data/regions/bartrams.json'));
const openBartram = async (vp, tide) => {
  const h = await open(browser, vp, { place: null, trail: true, init: withSave({ found: {}, placed: [], research: {}, profile: { name: 'Zayn', openAll: true }, meta: { version: 5 } }) });
  await h.page.evaluate(k => { window.__cc.trail.tideFix = k; }, tide);
  await tap(h, h.page.locator('#map [data-go=bartrams]')); await h.page.waitForSelector('#field.trail .tme .avatar');
  return h;
};
const R = (page, y) => page.evaluate(y => { const r = window.__cc.trail.riv; return { bank: r.bank(y), water: r.water(y), mud: r.mud(y) }; }, y);
test("Bartram's Garden: the house, garden, meadow and river are where the park has them, and nothing hides in a wall or the water", { skip: !BARTRAM }, async () => {
  const h = await openBartram(DESKTOP, .5); const { page } = h;
  const t = await page.evaluate(() => { const T = window.__cc.trail; return { W: T.W, H: T.H, camp: { ...T.CAMP }, lm: T.landmarks, looks: T.trees.map(x => x.look).filter(Boolean),
    spots: T.spots.map(s => ({ x: s.x, y: s.y, fishing: !!s.fishing, edge: !!s.wade, label: s.label, wall: T.wallAt(s.x, s.y), wet: T.inRiver(s.x, s.y), bank: T.riv.bank(s.y) })) }; });
  assert.ok(t.H > t.W, 'a tall world: the park runs north to south');
  for (const k of ['meadow', 'garden', 'hives', 'building:stables', 'building:boathouse', 'pond', 'boardwalk', 'farm', 'marsh', 'skyline']) assert.ok(t.lm.includes(k), `${k} is drawn`);
  assert.ok(t.looks.includes('ginkgo'), 'the old ginkgo'); assert.ok(t.looks.includes('blossom'), 'the orchard');
  assert.equal(await page.locator('.tcamp').count(), 1); assert.equal(await page.locator('.tcampfire').count(), 0, 'the stone house, not a campfire');
  assert.equal(await page.locator('.tlm[data-kind=stables]').count(), 1);
  for (const s of t.spots.filter(s => !s.fishing && !s.edge)) { assert.ok(!s.wall && !s.wet, `a log at ${Math.round(s.x)},${Math.round(s.y)} is not in a wall or the river`); assert.ok(s.x < s.bank - 40, 'and is on land'); }
  assert.deepEqual(t.spots.filter(s => s.fishing).map(s => s.label).sort(), ['56th St pier', 'Old cider mill', 'The dock']);
  for (const s of t.spots.filter(s => s.fishing)) assert.ok(!s.wet && s.x > s.bank, `${s.label} is out over the river and dry to stand on`);
  await shot(h, 'trail-bartrams');
  assert.deepEqual(h.errors, []); assert.deepEqual(h.external, []);
  await h.ctx.close();
});

test("Bartram's Garden: the river stops him, the mudflat holds him at low tide, buildings turn him, and every fishing spot is reachable", { skip: !BARTRAM }, async () => {
  const h = await openBartram(DESKTOP, 0); const { page } = h;
  // a stretch of bank between the boardwalk and the cider mill rocks, walk east into the river
  const Y = await page.evaluate(() => window.__cc.trail.H * .5);
  const r = await R(page, Y);
  assert.ok(r.water - r.bank > 40, 'low tide: mud between the grass and the water');
  await page.evaluate(([x, y]) => { const t = window.__cc.trail; t.me.x = x; t.me.y = y; }, [r.bank - 60, Y]); await settle(page);
  await walkTo(h, r.water + 160, Y, 10);
  let me = (await T(page)).me;
  assert.ok(me.x < (await R(page, me.y)).water + 2, `he stops at the water (${Math.round(me.x)} vs ${Math.round(r.water)})`);
  assert.ok(me.x > r.bank, 'out on the mudflat');
  await page.waitForFunction(() => /too deep/.test(document.getElementById('notes').textContent), null, { timeout: 8000 });
  // the stone house: from below it to above it he goes round, never through
  const c = (await page.evaluate(() => ({ ...window.__cc.trail.CAMP })));
  await page.evaluate(([x, y]) => { const t = window.__cc.trail; t.me.x = x; t.me.y = y; t.target = null; t.path = null; t.day.left = false; }, [c.x, c.y + 70]); await settle(page);   // (not back from a walk, so no end of the day)
  let inWall = false;
  for (let i = 0; i < 30; i++) { await press(h, c.x, c.y - 120, 400); const p = await page.evaluate(() => { const t = window.__cc.trail; return { x: t.me.x, y: t.me.y, w: t.wallAt(t.me.x, t.me.y) }; });
    inWall ||= p.w; if (p.y < c.y - 90) break; }
  assert.ok(!inWall, 'never inside the house');
  assert.ok((await T(page)).me.y < c.y - 60, 'he got round to the back of it');
  await h.ctx.close();
  // each fishing spot can be walked to, along its pier or onto the rocks: he gets there, or touching it starts the fishing
  for (let i = 0; i < 3; i++) {
    const g = await openBartram(DESKTOP, .5);
    const s = await g.page.evaluate(i => { const t = window.__cc.trail, s = t.spots.filter(s => s.fishing)[i]; t.me.x = t.riv.bank(s.y) - 90; t.me.y = s.y + 30; t.day.left = false; return { x: s.x, y: s.y, label: s.label }; }, i);
    await settle(g.page);
    let got = false;
    for (let k = 0; k < 40 && !got; k++) { const t = await T(g.page);
      got = Math.hypot(t.me.x - s.x, t.me.y - s.y - 30) < 30 || await g.page.locator('#closeup:not([hidden])').count() > 0;
      if (!got) { await press(g, s.x, s.y + 30, 300).catch(() => {}); await g.page.waitForTimeout(150); } }
    assert.ok(got, `reached ${s.label}`);
    assert.deepEqual(g.errors, []);
    await g.ctx.close();
  }
});

test("Bartram's Garden: the tidal wetland in the south-east: net spots on the river's edge", { skip: !BARTRAM }, async () => {
  const h = await openBartram(TABLET, 1); const { page } = h;
  const t = await page.evaluate(() => { const T = window.__cc.trail, water = T.spots.filter(s => s.habitat === 'bartrams-wetland');
    return { lm: T.landmarks, high: T.riv.water(T.H / 2) - T.riv.bank(T.H / 2), H: T.H, signs: T.signs.length,
      water: water.map(s => ({ y: s.y, edge: T.riv.bank(s.y) - s.x, wet: T.inRiver(s.x, s.y), wall: T.wallAt(s.x, s.y) })) }; });
  assert.ok(t.lm.includes('marsh'), 'the marsh is drawn');
  assert.ok(t.high < 2, 'high tide: the water is up to the stones');
  assert.equal(t.signs, 0, 'one trail for the whole park');
  assert.ok(t.water.length >= 3, `net spots along the edge (${t.water.length})`);
  for (const w of t.water) { assert.ok(w.y > t.H * .7, 'in the south, by the wetland'); assert.ok(w.edge > 0 && w.edge < 60 && !w.wet && !w.wall, 'at the edge, on dry ground'); }
  await shot(h, 'trail-bartrams-wetland');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test("Bartram's Garden: he sits on the old cider mill's stone ring, reads its plaque once, and stands up when he walks on", { skip: !BARTRAM }, async () => {
  const h = await openBartram(TABLET, .3); const { page } = h;
  const L = await page.evaluate(() => { const t = window.__cc.trail, L = t.lms.find(l => l.kind === 'cider-mill'); t.me.x = L.ring.cx - 150; t.me.y = L.ring.cy + 20; t.day.left = false; t.target = null; t.path = null;
    return { ring: L.ring, sitAt: L.sitAt, say: L.sit.say, dry: t.wallAt(L.sitAt.x, L.sitAt.y) === false && !t.inRiver(L.sitAt.x, L.sitAt.y) }; });
  assert.ok(L.dry, 'the rim is dry rock to sit on, whatever the tide');
  assert.equal(await page.locator('.tme.sit').count(), 0, 'standing to begin with');
  await settle(page);
  // walk onto the ring (to its middle stone): he settles on the rim and sits
  let sat = false;
  for (let i = 0; i < 30 && !sat; i++) { const m = await page.evaluate(() => ({ ...window.__cc.trail.me }));
    if (Math.hypot(m.x - L.ring.cx, m.y - L.ring.cy) > 70) { await press(h, L.ring.cx, L.ring.cy + 10, 300).catch(() => {}); await page.waitForTimeout(300); }
    else sat = await page.waitForSelector('.tme.sit', { state: 'attached', timeout: 6000 }).then(() => true, () => false); }
  assert.ok(sat, 'he sits down');
  const p = await page.evaluate(() => ({ ...window.__cc.trail.me }));
  assert.ok(Math.hypot(p.x - L.sitAt.x, p.y - L.sitAt.y) < 16, 'on the rim, by the river');
  assert.ok(await page.locator('#field.sitting').count(), 'the ghost of the wheel shows');
  await page.waitForSelector('.tplaque');
  assert.equal((await page.locator('.tplaque').innerText()).trim(), L.say);
  assert.equal(await page.locator('.tplaque .spk').count(), 1, 'with a read-aloud button');
  await shot(h, 'trail-bartrams-cider-mill');
  // walk away: he stands up; come back: he sits again, but the plaque was for once this visit
  await press(h, L.ring.cx - 200, L.ring.cy + 40, 500);
  await page.waitForFunction(() => !document.querySelector('.tme.sit'), null, { timeout: 8000 });
  assert.equal(await page.locator('.tplaque').count(), 0);
  await page.waitForTimeout(1500);
  sat = false;
  for (let i = 0; i < 30 && !sat; i++) { const m = await page.evaluate(() => ({ ...window.__cc.trail.me }));
    if (Math.hypot(m.x - L.ring.cx, m.y - L.ring.cy) > 70) { await press(h, L.ring.cx, L.ring.cy + 10, 300).catch(() => {}); await page.waitForTimeout(300); }
    else sat = await page.waitForSelector('.tme.sit', { state: 'attached', timeout: 6000 }).then(() => true, () => false); }
  assert.ok(sat, 'sits again');
  await page.waitForTimeout(600);
  assert.equal(await page.locator('.tplaque').count(), 0, 'the plaque only once a visit');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

// John Heinz refuge: the impoundment, Darby Creek, the boardwalks and tower, I-95 and the airport, from the trail data.
const HEINZ = fs.existsSync(path.join(ROOT, 'data/regions/heinz.json'));
const openHeinz = async (vp, tide) => {
  const h = await open(browser, vp, { place: null, trail: true, init: withSave({ found: {}, placed: [], research: {}, profile: { name: 'Zayn', openAll: true }, meta: { version: 5 } }) });
  await h.page.evaluate(k => { window.__cc.trail.tideFix = k; }, tide);
  await tap(h, h.page.locator('#map [data-go=heinz]')); await h.page.waitForSelector('#field.trail .tme .avatar');
  return h;
};
test('John Heinz refuge: its landmarks are drawn, nothing hides in water or a wall, and every fishing and net spot can be walked to at high and low tide', { skip: !HEINZ }, async () => {
  for (const tide of [1, 0]) {
    const h = await openHeinz(DESKTOP, tide); const { page } = h;
    const t = await page.evaluate(() => { const T = window.__cc.trail, start = { x: T.CAMP.x + 40, y: T.CAMP.y + 60 };
      return { lm: T.landmarks, camp: !!document.querySelector('.tcamp'), waders: document.querySelectorAll('.tlm[data-kind=heron],.tlm[data-kind=egret]').length,
        spots: T.spots.map(s => ({ label: s.label, kind: s.fishing ? 'fish' : s.wade ? 'net' : 'land', wall: T.wallAt(s.x, s.y), wet: T.inWater(s.x, s.y),
          reach: (p => p.length > 0 && Math.hypot(p[p.length - 1].x - s.x, p[p.length - 1].y - s.y) < window.__cc.TRAIL_TUNE.reach + 26)(T.findPath(start, { x: s.x, y: s.y + 30 })) })) }; });   // close enough to touch it, as in play
    for (const k of ['lake', 'creek', 'walkway', 'tower', 'highway', 'rail', 'airport', 'wader:heron', 'wader:egret', 'lot']) assert.ok(t.lm.includes(k), `${k} is drawn`);
    assert.ok(t.camp, 'the visitor center is the camp'); assert.ok(t.waders >= 3, 'herons and egrets in the shallows');
    assert.deepEqual(t.spots.filter(s => s.kind === 'fish').map(s => s.label).sort(), ['Creek bank', 'Fishing Point', 'Route 420 lagoon']);
    assert.ok(t.spots.filter(s => s.kind === 'net').length >= 3, 'net spots along the water');
    for (const s of t.spots) { assert.ok(!s.wall && !s.wet, `${s.label || s.kind} is on dry ground`); if (s.kind !== 'land') assert.ok(s.reach, `${s.label || s.kind} can be walked to (tide ${tide})`); }
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  }
});

test('John Heinz refuge: the impoundment stops him at its edge; he climbs the tower to look out; planes pass over without getting in the way', { skip: !HEINZ }, async () => {
  const h = await openHeinz(TABLET, .5); const { page } = h;
  // from the west dike, walk east into the impoundment: he stops at the water and hears why
  const s = await page.evaluate(() => { const T = window.__cc.trail, b = T.spots.find(x => x.label === 'Creek bank'); T.me.x = b.x; T.me.y = b.y + 20; T.day.left = false; T.target = null; T.path = null; return { x: T.me.x, y: T.me.y, dry: !T.wallAt(b.x, b.y + 20) }; });
  assert.ok(s.dry, 'starting on the dike');
  await settle(page);
  for (let i = 0; i < 6; i++) await press(h, s.x + 300, s.y + 60, 500);
  const me = (await T(page)).me;
  assert.ok(!(await page.evaluate(m => window.__cc.trail.inWater(m.x, m.y), me)), 'he is not in the water');
  await page.waitForFunction(() => /too deep/.test(document.getElementById('notes').textContent), null, { timeout: 8000 });
  // the observation tower: stand at its foot and he climbs onto the deck; the plaque says what the refuge is
  const L = await page.evaluate(() => { const T = window.__cc.trail, L = T.lms.find(l => l.kind === 'tower'); T.target = null; T.path = null; T.me.x = L.sitAt.x + 2; T.me.y = L.sitAt.y + 2; return { say: L.sit.say }; });
  await page.waitForSelector('.tme.perch', { state: 'attached', timeout: 8000 });
  await page.waitForSelector('.tplaque');
  assert.equal((await page.locator('.tplaque span').innerText()).trim(), L.say);
  await shot(h, 'trail-heinz-tower');
  // a plane crosses: it is scenery, so a finger on it still walks him
  await page.waitForSelector('.tplane', { state: 'attached', timeout: 15000 });
  assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.tplane')).pointerEvents), 'none');
  const hit = await page.evaluate(() => { const r = document.querySelector('.tplane .tplbody svg').getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, f = document.getElementById('field').getBoundingClientRect();
    const el = document.elementFromPoint(Math.min(Math.max(x, f.left + 10), f.right - 10), Math.min(Math.max(y, f.top + 10), f.bottom - 100)); return !!el && !el.closest('.tplane'); });
  assert.ok(hit, 'touches go through the plane');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});
