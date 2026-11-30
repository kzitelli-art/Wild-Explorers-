// Supplies are found on the trail (no daily gift), carried five at a time, and the tools look different at each level.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chromium, VIEWPORTS, ROOT, open, tap, readSave, flipAndCatch, shot } from './helpers.mjs';

const [PHONE, TABLET] = VIEWPORTS;
const seed = raw => { if (!localStorage.getItem('creek-catcher-v2')) localStorage.setItem('creek-catcher-v2', raw); };
const listen = () => { window.__toasts = []; setInterval(() => { const t = document.getElementById('toast'); const x = t && t.classList.contains('on') && t.textContent; if (x && window.__toasts[window.__toasts.length - 1] !== x) window.__toasts.push(x); }, 40); };
const init = (data, extra = '') => ({ content: `(${seed})(${JSON.stringify(JSON.stringify(data))});(${listen})();${extra}` });
const base = extra => ({ found: {}, placed: [], research: {}, profile: { name: 'Zayn', openAll: true }, meta: { version: 5 }, ...extra });
const mk = ids => Object.fromEntries(ids.map(id => [id, { state: 'caught', place: 'x' }]));
const dataIds = enc => { const out = [];
  for (const f of fs.readdirSync(path.join(ROOT, 'data/habitats'))) { const h = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/habitats', f), 'utf8')); if (h.encounter !== enc) continue;
    const sp = path.join(ROOT, 'data/species', f); if (fs.existsSync(sp)) for (const s of JSON.parse(fs.readFileSync(sp, 'utf8'))) out.push(s.id); } return out; };
const enter = async h => { await tap(h, h.page.locator('#map [data-go=forest]')); await h.page.waitForSelector('#field.trail .tme .avatar'); };
const SUPPLY = { repel: 'bug repellent', bait: 'special bait', antivenom: 'anti-venom' };
/** the day's hiding spot: where it is and what it hides */
const hiding = page => page.evaluate(() => { const t = window.__cc.trail; return { n: t.spots.filter(s => s.supply).length,
  spots: t.spots.filter(s => s.supply).map(s => ({ i: s.i, id: s.supply, habitat: s.habitat, fishing: !!s.fishing, x: s.x, y: s.y })), seed: t.seed }; });
/** stand a little way from the spot, let the camera settle, and touch it */
async function turnOver(h) {
  const { page } = h, sp = (await hiding(page)).spots[0];
  await page.evaluate(s => { const t = window.__cc.trail; t.me.x = s.x - 40; t.me.y = s.y + 90; t.target = t.pending = null; }, sp);
  let last = null; for (let i = 0; i < 40; i++) { const c = await page.evaluate(() => ({ ...window.__cc.trail.cam })); if (last && Math.hypot(c.x - last.x, c.y - last.y) < .5) break; last = c; await page.waitForTimeout(80); }
  await page.waitForSelector('.tspot.glint');
  const el = page.locator('.tspot.glint'); const b = await el.boundingBox();
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
  await page.waitForSelector('.supplyfind', { timeout: 8000 });
  return sp;
}
let browser;
test.before(async () => { browser = await chromium.launch(); });
test.after(async () => { await browser.close(); });

test('the daily gift is gone: a new day brings nothing, and no toast says so', async () => {
  const h = await open(browser, TABLET, { place: null, init: init(base()) });
  await h.page.waitForTimeout(600);
  assert.deepEqual((await readSave(h.page)).bag || { antivenom: 0, bait: 0, repel: 0 }, { antivenom: 0, bait: 0, repel: 0 });
  assert.ok(!(await h.page.evaluate(() => window.__toasts)).some(t => /gift/i.test(t)));
  assert.equal(await h.page.evaluate(() => localStorage.getItem('cc-gift.p1')), null);
  await h.ctx.close();
});

test('one land spot per area hides a supply, the same one all day and the same after opening the game again', async () => {
  let h = await open(browser, PHONE, { place: null, trail: true, init: init(base()) });
  await enter(h);
  const a = await hiding(h.page);
  assert.equal(a.n, 1, 'exactly one spot hides a supply');
  assert.ok(['repel', 'bait', 'antivenom'].includes(a.spots[0].id));
  assert.equal(a.spots[0].fishing, false, 'never a fishing hole');
  assert.equal(a.spots[0].habitat, 'forest', 'a land spot');
  await h.ctx.close();
  h = await open(browser, PHONE, { place: null, trail: true, init: init(base()) });          // the game opened again the same day
  await enter(h);
  const b = await hiding(h.page);
  assert.deepEqual([b.spots[0].i, b.spots[0].id, b.seed], [a.spots[0].i, a.spots[0].id, a.seed], 'deterministic for the day and area');
  await h.ctx.close();
});

test('turning it over adds the supply and shows the find moment, with no catch round', async () => {
  const h = await open(browser, PHONE, { place: null, trail: true, init: init(base()) });
  await enter(h);
  const sp = await turnOver(h);
  const line = await h.page.locator('.supplyfind').innerText();
  assert.match(line, new RegExp(`You found ${SUPPLY[sp.id]}!`));
  assert.ok(await h.page.locator('.supplyfind svg').count(), 'its picture');
  assert.equal(await h.page.locator('#closeup:not([hidden])').count(), 0, 'no catch round');
  assert.equal(await h.page.evaluate(() => window.__cc.F.phase), 'idle');
  const key = sp.id; assert.equal((await readSave(h.page)).bag[key], 1);
  assert.equal(await h.page.locator('.tspot.spent').count(), 1, 'done for the day');
  assert.equal(await h.page.evaluate(() => window.__cc.trail.spots.filter(s => s.rec.done).length), 1);
  await h.page.waitForSelector('#bgnotice.on');                       // the first find says what it does
  await shot(h, 'supply-find'); 
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

for (const [name, n] of [['at five', 5], ['holding twelve from before', 12]]) test(`${name}: the find says the pack is full and nothing changes`, async () => {
  const bag = { antivenom: n, bait: n, repel: n };
  const h = await open(browser, PHONE, { place: null, trail: true, init: init(base({ bag })) });
  await enter(h);
  const sp = await turnOver(h);
  assert.match(await h.page.locator('.supplyfind').innerText(), new RegExp(`Your pack is full of ${SUPPLY[sp.id]}`));
  assert.deepEqual((await readSave(h.page)).bag, bag, 'nothing added, nothing taken away');
  await shot(h, `supply-full-${n}`);
  await tap(h, h.page.locator('.tab[data-v=backpack]'));
  await h.page.waitForSelector('.bgsupply');
  assert.deepEqual(await h.page.locator('.bgsupply').evaluateAll(els => els.map(e => e.querySelectorAll(".bgslots s.on").length)), [Math.min(n, 5), Math.min(n, 5), Math.min(n, 5)], "slots show at most five");
  await shot(h, `supply-backpack-${n}`);
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('a save holding 12 keeps 12 when the game loads, and a count of 3 shows 3 / 5', async () => {
  const h = await open(browser, TABLET, { place: null, init: init(base({ bag: { antivenom: 12, bait: 3, repel: 0 } })) });
  await h.page.waitForTimeout(600);
  assert.deepEqual((await readSave(h.page)).bag, { antivenom: 12, bait: 3, repel: 0 });
  await tap(h, h.page.locator('.tab[data-v=backpack]'));
  await h.page.waitForSelector('.bgsupply');
  assert.deepEqual(await h.page.locator('.bgsupply').evaluateAll(els => els.map(e => e.querySelectorAll('.bgslots s.on').length)), [5, 3, 0], 'twelve carried still shows a full row of five');
  await shot(h, 'supply-backpack-counts');
  await h.ctx.close();
});

test('tasks and merit badges respect the limit of five', async () => {
  const tasks = () => localStorage.setItem('cc-tasks.p1', JSON.stringify({ day: (() => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; })(), ids: ['five', 'spider'], prog: { five: 4 }, done: [], stars: 0 }));
  // every pocket full: the task still pays its star, and no supply
  const h = await open(browser, TABLET, { place: 'forest', init: init(base({ bag: { antivenom: 5, bait: 5, repel: 5 } }), `(${tasks})()`) });
  await flipAndCatch(h, { want: 1 });
  await h.page.waitForFunction(() => window.__toasts.some(t => /^Task done!/.test(t)), null, { timeout: 8000 });
  const t = (await h.page.evaluate(() => window.__toasts)).find(x => /^Task done!/.test(x));
  assert.ok(!/ and 1 /.test(t), t);
  assert.deepEqual((await readSave(h.page)).bag, { antivenom: 5, bait: 5, repel: 5 });
  await h.ctx.close();
  // ten badges at once: five vials, not ten
  const V3 = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/fixtures/v3-export.json'), 'utf8'));
  const pre = () => { if (localStorage.getItem('cc-merit-paid.p1') == null) { localStorage.setItem('cc-merits.p1', '[]'); localStorage.setItem('cc-merit-paid.p1', '[]'); } };
  const h2 = await open(browser, TABLET, { place: null, init: init(V3.data, `(${pre})()`) });
  assert.equal((await readSave(h2.page)).bag.antivenom, 5);
  await h2.ctx.close();
});

test('the tools look different at each level: cup, net and rod', async () => {
  const sc = dataIds('scatter'), dr = dataIds('drift'), fi = dataIds('fish');
  const cups = [], nets = [], rods = [];
  for (const [lv, [a, b, c]] of [[0, [0, 0, 0]], [1, [10, 8, 5]], [2, [30, 20, 15]]]) {
    const found = mk([...sc.slice(0, a), ...dr.slice(0, b), ...fi.slice(0, c)]);
    let h = await open(browser, PHONE, { place: 'forest', init: init(base({ found })) });
    await tap(h, h.page.locator('#field .site:not(.spent):not(.flipped)').first());
    await h.page.waitForSelector('#closeup:not([hidden]) .crit'); await h.page.waitForTimeout(500);
    const bx = await h.page.locator('#closeup').boundingBox(); await h.page.mouse.move(bx.x + bx.width / 2, bx.y + bx.height / 2); await h.page.mouse.click(bx.x + bx.width / 2, bx.y + bx.height / 2);
    await h.page.waitForSelector('.cup');
    cups.push(await h.page.evaluate(() => ({ cls: document.querySelector('.cup').className.replace(/ ?cooling/, ''), art: document.querySelector('.cupart').getAttribute('class'), parts: [...document.querySelectorAll('.cupart .handle,.cupart .grip,.cupart .tintrim,.cupart .tintrim2')].map(e => e.getAttribute('class')).join() })));
    await h.page.waitForTimeout(1500); await shot(h, `supply-cup-${lv}`); await h.ctx.close();
    h = await open(browser, PHONE, { place: 'creek', init: init(base({ found })) });
    await tap(h, h.page.locator('#field .site:not(.spent):not(.flipped)').first());
    await h.page.waitForSelector('#closeup:not([hidden]) .crit'); await h.page.waitForTimeout(500);
    await h.page.mouse.move(bx.x + bx.width / 2, bx.y + bx.height * .6); await h.page.mouse.down(); await h.page.waitForTimeout(700);
    nets.push(await h.page.evaluate(() => ({ art: document.querySelector('.netsvg').getAttribute('class'), parts: [...document.querySelectorAll('.net:not(.ghost) .netsvg .handle,.net:not(.ghost) .netsvg .pole,.net:not(.ghost) .netsvg .rimcol')].map(e => e.getAttribute('class')).join() })));
    await shot(h, `supply-net-${lv}`); await h.ctx.close();
    h = await open(browser, PHONE, { place: 'fishing-hole', init: init(base({ found })) });
    await tap(h, h.page.locator('#field .site').first());
    await h.page.waitForSelector('#closeup:not([hidden]) .baitbar');
    await h.page.mouse.click(bx.x + bx.width * .55, bx.y + bx.height * .35); await h.page.waitForTimeout(500);
    rods.push(await h.page.evaluate(() => ({ cls: document.querySelector('.fishing').className, bob: document.querySelector('.bob .bobart').getAttribute('class'), reel: getComputedStyle(document.querySelector('.reel')).display, reelFill: getComputedStyle(document.querySelector('.reelbody')).fill })));
    await shot(h, `supply-rod-${lv}`); await h.ctx.close();
  }
  assert.deepEqual(cups.map(c => c.cls), ['cup lv0', 'cup lv1', 'cup lv2']);
  assert.deepEqual(cups.map(c => c.art), ['cupart c0', 'cupart c1', 'cupart c2']);
  assert.equal(cups[0].parts, ''); assert.match(cups[1].parts, /handle/); assert.doesNotMatch(cups[1].parts, /grip/); assert.match(cups[2].parts, /grip/);
  assert.deepEqual(nets.map(n => n.art), ['netsvg nl0', 'netsvg nl1', 'netsvg nl2']);
  assert.doesNotMatch(nets[0].parts, /rimcol|pole/); assert.match(nets[1].parts, /rimcol/); assert.doesNotMatch(nets[1].parts, /pole/); assert.match(nets[2].parts, /pole/);
  assert.deepEqual(rods.map(r => r.bob), ['bobart b0', 'bobart b1', 'bobart b2']);
  assert.equal(rods[0].reel, 'none'); assert.notEqual(rods[1].reel, 'none'); assert.notEqual(rods[1].reelFill, rods[2].reelFill);
  assert.ok(rods.every((r, i) => r.cls.includes('lv' + i)));
});

test('Backpack gear icons match the level', async () => {
  const sc = dataIds('scatter'), dr = dataIds('drift'), fi = dataIds('fish');
  const sig = async found => { const h = await open(browser, PHONE, { place: null, init: init(base({ found })) });
    await tap(h, h.page.locator('.tab[data-v=backpack]')); await h.page.waitForSelector('#bggear .bgitem');
    const out = await h.page.evaluate(() => ['cup', 'waders', 'rod'].map(k => document.querySelector(`[data-gear=${k}] svg`).innerHTML));
    await shot(h, 'supply-gear-' + (found && Object.keys(found).length)); await h.ctx.close(); return out; };
  const s0 = await sig(mk([])), s1 = await sig(mk([...sc.slice(0, 10), ...dr.slice(0, 8), ...fi.slice(0, 5)])), s2 = await sig(mk([...sc.slice(0, 30), ...dr.slice(0, 20), ...fi.slice(0, 15)]));
  for (let k = 0; k < 3; k++) assert.equal(new Set([s0[k], s1[k], s2[k]]).size, 3, `tool ${k}: three different icons`);
});
