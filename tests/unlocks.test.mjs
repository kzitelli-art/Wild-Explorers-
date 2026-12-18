// Worlds open by finding animals: Sonoran at 10 badges, Madagascar at 24, the Amazon at 40.
// Nobody loses a world: one animal found in it (any state) keeps it open, and openAll opens everything.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chromium, VIEWPORTS, ROOT, open, tap, toMe } from './helpers.mjs';
import { REGIONS, SPECIES, HABITATS } from '../src/js/data.js';
import { regionNeed, lockOf, kit } from '../src/js/progress.js';

const [PHONE, TABLET] = VIEWPORTS;
const V3 = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/fixtures/v3-export.json'), 'utf8'));
const seed = raw => { if (!localStorage.getItem('creek-catcher-v2')) localStorage.setItem('creek-catcher-v2', raw); };
const withSave = (d, extra = '') => ({ content: `(${seed})(${JSON.stringify(JSON.stringify(d))});${extra}` });
const region = id => REGIONS.find(r => r.id === id);
const inRegion = id => SPECIES.filter(s => HABITATS[s.habitat].region === id);
const forest = SPECIES.filter(s => HABITATS[s.habitat].region === 'chestnut-ridge');
const stateWith = (ids, state = 'caught', extra = {}) => ({ found: Object.fromEntries(ids.map(i => [i, { state, place: 'x' }])), placed: [], research: {}, profile: { name: 'Zayn', worldsV: 1, ...extra }, meta: { version: 5 } });
const rawWith = (n, state = 'caught') => stateWith(forest.slice(0, n).map(s => s.id), state);
let browser;
test.before(async () => { browser = await chromium.launch(); });
test.after(async () => { await browser.close(); });

test('the rule: totals, found-there and openAll (pure)', () => {
  assert.deepEqual(['sonoran', 'madagascar', 'amazon'].map(id => region(id).unlock.total), [10, 24, 40]);
  assert.equal(regionNeed(region('chestnut-ridge'), rawWith(0)), 0, 'home is open from the start');
  assert.equal(regionNeed(region('sonoran'), rawWith(0)), 10);
  assert.equal(regionNeed(region('sonoran'), rawWith(4)), 6);
  assert.equal(regionNeed(region('sonoran'), rawWith(10)), 0);
  assert.equal(regionNeed(region('sonoran'), rawWith(9, 'spotted')), 10, 'spotted is not a badge');
  assert.equal(regionNeed(region('madagascar'), rawWith(23)), 1);
  assert.equal(regionNeed(region('amazon'), rawWith(39)), 1);
  const one = stateWith([inRegion('madagascar')[0].id]);
  assert.equal(regionNeed(region('madagascar'), one), 0, 'one find there keeps it open');
  assert.equal(regionNeed(region('amazon'), one), 39, 'its own badge counts toward the others');
  assert.equal(regionNeed(region('madagascar'), stateWith([inRegion('madagascar')[0].id], 'spotted')), 0, 'even just spotted');
  const all = rawWith(0); all.profile.openAll = true;
  for (const r of REGIONS) assert.equal(regionNeed(r, all), 0);
  assert.equal(lockOf(inRegion('amazon')[0].habitat, rawWith(0)).n, 40);
  assert.equal(lockOf(inRegion('amazon')[0].habitat, all), null);
  assert.equal(kit(rawWith(0)).find(k => k.opens === 'Sonoran Desert').have, false);
  assert.equal(kit(rawWith(10)).find(k => k.opens === 'Sonoran Desert').have, true);
});

test('the v3 fixture is a save from before worlds had to be opened: it keeps every world', async () => {
  const { migrate } = await import('../src/js/save.js');
  const s = migrate(JSON.parse(JSON.stringify(V3.data)));
  const open = REGIONS.filter(r => !regionNeed(r, s)).map(r => r.id);
  assert.deepEqual(open, REGIONS.map(r => r.id), 'nobody loses a world they could already walk into');
});

for (const vp of [PHONE, TABLET]) test(`a new explorer at ${vp.name}: five locked worlds that cannot be entered`, async () => {
  const h = await open(browser, vp, { place: null, trail: true });
  const { page } = h;
  assert.equal(await page.locator('#map .region.world.locked').count(), 5);
  assert.equal(await page.locator('#map .region.world:not(.locked)').count(), 1);
  assert.match(await page.locator('#map .region.world[data-r=sonoran]').innerText(), /Find 10 more animals to open/);
  assert.match(await page.locator('#map .region.world[data-r=amazon]').innerText(), /Find 40 more animals to open/);
  assert.match(await page.locator('#map .region.world[data-r=bartrams]').innerText(), /Find 10 more animals to open/);
  assert.match(await page.locator('#map .region.world[data-r=heinz]').innerText(), /Find 15 more animals to open/);
  await tap(h, page.locator('#map .region.world[data-r=madagascar]'));
  await page.waitForSelector('#sheet.on');
  const t = await page.locator('#card').innerText();
  assert.match(t, /Find 24 more animals/); assert.match(t, /Explorer's pack/);
  assert.equal(await page.locator('#field.trail').count(), 0, 'did not enter');
  assert.equal(await page.locator('#card .wl-bar').count(), 1);
  await tap(h, page.locator('#wl-ok'));
  assert.equal(await page.locator('#field.trail').count(), 0);
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('ten badges open the desert and Bartram\'s Garden, each celebrated once', async () => {
  const h = await open(browser, TABLET, { place: null, trail: true, init: withSave(rawWith(10), `localStorage.setItem('cc-world-seen.p1','["chestnut-ridge"]')`) });
  const { page } = h;
  await page.waitForSelector('#sheet.on #wo-go');
  assert.match(await page.locator('#card').innerText(), /Sonoran Desert is open!/);
  assert.match(await page.locator('#card').innerText(), /Night torch/);
  await tap(h, page.locator('#wo-later'));
  assert.equal(await page.locator('#map .region.world.locked').count(), 3);
  await toMe(h);
  await tap(h, page.locator('.tab[data-v=field]'));
  await page.waitForSelector('#map .region.world');
  await page.waitForSelector('#sheet.on #wo-later');
  assert.match(await page.locator('#card').innerText(), /Bartram's Garden is open!/, 'the second world that opened at ten gets its own turn');
  await tap(h, page.locator('#wo-later'));
  await toMe(h);
  await tap(h, page.locator('.tab[data-v=field]'));
  await page.waitForSelector('#map .region.world');
  await page.waitForTimeout(500);
  assert.equal(await page.locator('#sheet.on').count(), 0, 'each told once only');
  await h.ctx.close();
});

test('the celebration can take him there', async () => {
  const h = await open(browser, PHONE, { place: null, trail: true, init: withSave(rawWith(10), `localStorage.setItem('cc-world-seen.p1','["chestnut-ridge"]')`) });
  await h.page.waitForSelector('#sheet.on #wo-go');
  await tap(h, h.page.locator('#wo-go'));
  await h.page.waitForSelector('#field.trail .tme .avatar');
  assert.equal(await h.page.locator('#field').getAttribute('data-region'), 'sonoran');
  await h.ctx.close();
});

test('one animal found in Madagascar keeps it open at no other badges', async () => {
  const h = await open(browser, TABLET, { place: null, trail: true, init: withSave(stateWith([inRegion('madagascar')[0].id])) });
  const { page } = h;
  assert.equal(await page.locator('#map .region.world[data-r=madagascar]:not(.locked)').count(), 1);
  assert.equal(await page.locator('#map .region.world[data-r=sonoran].locked').count(), 1);
  await page.waitForTimeout(400);
  assert.equal(await page.locator('#sheet.on').count(), 0, 'already open before this build: no celebration');
  await h.ctx.close();
});

test('openAll opens every world', async () => {
  const h = await open(browser, TABLET, { place: null, trail: true, init: withSave(stateWith([], 'caught', { openAll: true })) });
  assert.equal(await h.page.locator('#map .region.world.locked').count(), 0);
  await h.ctx.close();
});

test('the v3 save gets no celebration and keeps every world', async () => {
  const h = await open(browser, TABLET, { place: null, trail: true, init: withSave(V3.data) });
  const { page } = h;
  await page.waitForTimeout(600);
  assert.equal(await page.locator('#sheet.on').count(), 0);
  assert.equal(await page.locator('#map .region.world.locked').count(), 0);
  await h.ctx.close();
});
