// The museum: placing works like pinning a real specimen, the case zooms and
// pans, Show all fits everything, and a small screen never moves anything.
import test from 'node:test';
import assert from 'node:assert/strict';
import { chromium, VIEWPORTS, open, tap, shot } from './helpers.mjs';

const [PHONE, TABLET] = VIEWPORTS;
const seed = raw => { if (!localStorage.getItem('creek-catcher-v2')) localStorage.setItem('creek-catcher-v2', raw); };
const placed = [
  { id: 'bess-beetle', mm: 32, mul: 1, released: false, x: 200, y: 150, rot: 0, pinned: true },
  { id: 'stag-beetle', mm: 40, mul: 1, released: false, x: 900, y: 700, rot: 4, pinned: true },      // far off a phone's case
  { id: 'click-beetle', mm: 20, mul: 1, released: false, x: 420, y: 300, rot: 0, pinned: false },
];
const found = Object.fromEntries(placed.map(p => [p.id, { state: 'caught', place: 'Ridge', wild: null, physical: null }]));
const save = { found, placed, research: {}, profile: { name: 'Zayn', openAll: true }, meta: { version: 5 } };
const withSave = { content: `(${seed})(${JSON.stringify(JSON.stringify(save))})` };
const saved = page => page.evaluate(() => JSON.parse(localStorage.getItem('creek-catcher-v2')).placed);
const spec = (page, id) => page.locator(`#foam .spec[data-id="${id}"]`);
let browser;
test.before(async () => { browser = await chromium.launch(); });
test.after(async () => { await browser.close(); });

test('a phone never moves anything; Show all fits it all; zoom buttons work', async () => {
  const h = await open(browser, PHONE, { place: null, init: withSave });
  const { page } = h;
  await tap(h, page.locator('.tab[data-v=museum]'));
  await page.waitForSelector('#foam .spec');
  assert.deepEqual((await saved(page)).map(p => [p.x, p.y]), placed.map(p => [p.x, p.y]), 'positions untouched');
  // everything is on screen at first, because the case opens zoomed out to fit
  const fb = await page.locator('#foam').boundingBox();
  for (const p of placed) { const b = await spec(page, p.id).boundingBox();
    assert.ok(b.x + b.width / 2 > fb.x && b.x + b.width / 2 < fb.x + fb.width && b.y + b.height / 2 > fb.y && b.y + b.height / 2 < fb.y + fb.height, `${p.id} in view`); }
  const z0 = await page.locator('#zlevel').innerText();
  await tap(h, page.locator('#zin')); await tap(h, page.locator('#zin'));
  assert.notEqual(await page.locator('#zlevel').innerText(), z0, 'zoomed in');
  await tap(h, page.locator('#zfit'));
  assert.equal(await page.locator('#zlevel').innerText(), z0, 'Show all returns to the fitted view');
  await shot(h, 'museum-phone');
  assert.deepEqual((await saved(page)).map(p => [p.x, p.y]), placed.map(p => [p.x, p.y]), 'still untouched after zooming');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('pinning: drag pulls the pin and it floats; a tap pins it with its label', async () => {
  const h = await open(browser, TABLET, { place: null, init: withSave });
  const { page } = h;
  await tap(h, page.locator('.tab[data-v=museum]'));
  await page.waitForSelector('#foam .spec');
  // the unpinned one floats with a hint; a tap pins it
  assert.ok(await spec(page, 'click-beetle').evaluate(n => n.classList.contains('lifted')));
  assert.doesNotMatch(await spec(page, 'click-beetle').innerText(), /Tap to pin/, 'no nagging: the hint only shows on the one he holds');
  await tap(h, spec(page, 'click-beetle'));                          // first tap picks it up: he could turn it or let it go now
  assert.match(await spec(page, 'click-beetle').innerText(), /Tap to pin/);
  assert.equal((await saved(page)).find(p => p.id === 'click-beetle').pinned, false);
  await tap(h, spec(page, 'click-beetle'));                          // second tap: the pin goes in
  await page.waitForSelector('#foam .spec.pinned[data-id="click-beetle"] .label');
  assert.equal((await saved(page)).find(p => p.id === 'click-beetle').pinned, true);
  // tapping a pinned one only selects it
  await tap(h, spec(page, 'bess-beetle'));
  assert.equal((await saved(page)).find(p => p.id === 'bess-beetle').pinned, true);
  // dragging a pinned one pulls its pin out and moves it
  const b = await spec(page, 'bess-beetle').boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2;
  await page.mouse.move(x, y); await page.mouse.down();
  for (let i = 1; i <= 8; i++) await page.mouse.move(x + i * 15, y + i * 10);
  await page.mouse.up();
  await page.waitForTimeout(200);
  const moved = (await saved(page)).find(p => p.id === 'bess-beetle');
  assert.equal(moved.pinned, false, 'the pin came out');
  assert.ok(moved.x > 200 && moved.y > 150, 'and it moved');
  assert.ok(await spec(page, 'bess-beetle').evaluate(n => n.classList.contains('lifted')));
  await shot(h, 'museum-lifted');
  assert.match(await spec(page, 'bess-beetle').innerText(), /Tap to pin/, 'still held after the drag');
  await tap(h, spec(page, 'bess-beetle'));
  await page.waitForSelector('#foam .spec.pinned[data-id="bess-beetle"]');
  const pinned = (await saved(page)).find(p => p.id === 'bess-beetle');
  assert.deepEqual([pinned.pinned, pinned.x, pinned.y], [true, moved.x, moved.y], 'pinned exactly where he left it');
  // grabbing off-centre does not make it jump to the finger
  const c = await spec(page, 'stag-beetle').boundingBox(), before = (await saved(page)).find(p => p.id === 'stag-beetle');
  await page.mouse.move(c.x + c.width * .8, c.y + c.height * .8); await page.mouse.down();
  await page.mouse.move(c.x + c.width * .8 + 30, c.y + c.height * .8); await page.mouse.up();
  const after = (await saved(page)).find(p => p.id === 'stag-beetle'), z = parseFloat(await page.locator('#zlevel').innerText()) / 100;
  assert.ok(Math.abs((after.x - before.x) * z - 30) < 4 && Math.abs(after.y - before.y) < 2, `moved by the drag only (${after.x - before.x}, ${after.y - before.y})`);
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('a picture of the case: the whole case, every piece, nothing moved', async () => {
  const h = await open(browser, PHONE, { place: null, init: withSave });
  const { page } = h;
  await tap(h, page.locator('.tab[data-v=museum]'));
  await page.waitForSelector('#foam .spec');
  await tap(h, page.locator('#zsnap'));
  await page.waitForSelector('.snapimg');
  const size = await page.locator('.snapimg').evaluate(async i => { await i.decode(); return [i.naturalWidth, i.naturalHeight]; });
  assert.ok(size[0] > 900 && size[1] > 700, 'big enough to hold the far piece too: ' + size);
  await shot(h, 'museum-picture');
  await tap(h, page.locator('.snapclose'));
  assert.equal(await page.locator('.snapview').count(), 0);
  const sv = await page.evaluate(() => JSON.parse(localStorage.getItem('creek-catcher-v2')));
  assert.deepEqual(sv.placed.map(p => [p.x, p.y]), placed.map(p => [p.x, p.y]), 'taking a picture moves nothing');
  await tap(h, page.locator('.ctab[data-c=amazon]'));
  await tap(h, page.locator('#zsnap'));
  assert.match(await page.locator('.snapview').innerText(), /Put some animals/);
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('five cases in each world: chips with counts, the rare case, and browsing moves nothing', async () => {
  const mk = (id, x, y, extra = {}) => ({ id, mm: 20, mul: 1, released: false, x, y, rot: 0, pinned: true, ...extra });
  const list = [mk('amazon-tree-boa', 240, 240), mk('bess-beetle', 200, 150), mk('stag-beetle', 420, 300), mk('pill-bug', 260, 200), mk('ring-necked-snake', 300, 220),
    mk('eastern-hercules-beetle', 500, 180), mk('redback-salamander', 350, 260)];   // the first one lives in another world
  const sv = { found: Object.fromEntries(list.map(p => [p.id, { state: 'caught', place: 'x', wild: null, physical: null }])), placed: list, research: {}, profile: { name: 'Zayn', openAll: true }, meta: { version: 5 } };
  for (const vp of VIEWPORTS) {
    const h = await open(browser, vp, { place: null, init: { content: `(${seed})(${JSON.stringify(JSON.stringify(sv))})` } });
    const { page } = h, chip = k => page.locator(`.cchip[data-k=${k}]`);
    await tap(h, page.locator('.tab[data-v=museum]'));
    await page.waitForSelector('.cchip');
    assert.equal(await page.locator('.cchip').count(), 5);
    const counts = await page.locator('.cchip').evaluateAll(n => n.map(x => [x.dataset.k, x.querySelector('b').textContent, x.classList.contains('none')]));
    assert.deepEqual(counts, [['rare', '1', false], ['insects', '2', false], ['crawlers', '1', false], ['reptiles', '1', false], ['amphibians', '1', false]]);
    assert.match(await page.locator('.cchip[data-k=rare]').innerText(), /^★\s*Rare/);
    // opens on the case of the animal placed last in this world: the salamander
    assert.equal(await page.locator('.cchip.on').getAttribute('data-k'), 'amphibians');
    assert.deepEqual(await page.locator('#foam .spec').evaluateAll(n => n.map(x => x.dataset.id)), ['redback-salamander']);
    // every chip is a 44px target and the row never makes the page scroll sideways
    for (const b of await page.locator('.cchip').all()) assert.ok((await b.boundingBox()).height >= 43.5);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no page-level sideways scroll');
    const want = { rare: ['eastern-hercules-beetle'], insects: ['bess-beetle', 'stag-beetle'], crawlers: ['pill-bug'], reptiles: ['ring-necked-snake'] };
    for (const [k, ids] of Object.entries(want)) {
      await chip(k).scrollIntoViewIfNeeded(); await tap(h, chip(k));
      assert.deepEqual((await page.locator('#foam .spec').evaluateAll(n => n.map(x => x.dataset.id))).sort(), ids.slice().sort(), k);
      assert.ok(await page.locator('#mcase').evaluate((n, rare) => n.classList.contains('rarecase') === rare, k === 'rare'));
    }
    // another world: its chips are all dimmed but it opens, and an empty case says so
    await tap(h, page.locator('.ctab[data-c=madagascar]'));
    assert.equal(await page.locator('.cchip.none').count(), 5);
    assert.match(await page.locator('#empty').innerText(), /Nothing here yet/);
    await tap(h, page.locator('.ctab[data-c=amazon]'));
    assert.equal(await page.locator('.cchip.on').getAttribute('data-k'), 'reptiles', 'opens on the case of its last placed animal');
    await tap(h, page.locator('.ctab[data-c=fish]'));
    assert.equal(await page.locator('.cchip').count(), 0, 'no chips on the fish wall');
    await tap(h, page.locator('.ctab[data-c=chestnut-ridge]'));
    await tap(h, chip('insects')); await page.waitForSelector('#foam .spec');
    await shot(h, 'museum-cases-' + vp.name);
    const after = await saved(page);
    assert.deepEqual(after.map(p => [p.id, p.x, p.y]), list.map(p => [p.id, p.x, p.y]), 'browsing the cases moved nothing');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  }
});
