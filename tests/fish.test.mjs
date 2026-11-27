// The fishing hole: pick a bait, cast, wait for the bite, tap, reel without
// snapping the line, and the fish lands on the museum's fish wall.
// Also: the museum keeps one case per region, and old positions stay put.
import test from 'node:test';
import assert from 'node:assert/strict';
import { chromium, VIEWPORTS, open, tap, shot } from './helpers.mjs';

const [PHONE, TABLET] = VIEWPORTS;
const seed = raw => { if (!localStorage.getItem('creek-catcher-v2')) localStorage.setItem('creek-catcher-v2', raw); };
const withSave = save => ({ content: `(${seed})(${JSON.stringify(JSON.stringify(save))})` });
let browser;
test.before(async () => { browser = await chromium.launch(); });
test.after(async () => { await browser.close(); });

for (const vp of [PHONE, TABLET]) test(`fishing at ${vp.name}: cast, bite, reel, and the fish goes on the wall`, async () => {
  const save = { found: {}, placed: [], research: {}, profile: { name: 'Zayn', openAll: true }, meta: { version: 5 } };
  const h = await open(browser, vp, { place: 'fishing-hole', init: withSave(save) });
  const { page } = h;
  await tap(h, page.locator('#field .site').first());
  await page.waitForSelector('#closeup:not([hidden]) .baitbar');
  await tap(h, page.locator('.baitbar button[data-b=minnow]'));
  assert.equal(await page.locator('.baitbar button.on').getAttribute('data-b'), 'minnow');
  const st = await page.locator('#closeup').boundingBox();
  let landed = false;
  for (let cast = 0; cast < 6 && !landed; cast++) {
    await page.waitForFunction(() => !document.querySelector('.baitbar').classList.contains('off'));
    await page.mouse.click(st.x + st.width * .55, st.y + st.height * .35);
    await page.waitForFunction(() => /Now! Tap!/.test(document.querySelector('#closeup').innerText), null, { timeout: 15000 });
    await page.mouse.click(st.x + st.width * .5, st.y + st.height * .5);
    await page.waitForFunction(() => !document.querySelector('.fishmeter').hidden || !document.querySelector('.baitbar').classList.contains('off'));
    if (await page.locator('.fishmeter[hidden]').count()) continue;          // too slow on the bite: it swam off, cast again
    if (cast === 0) await shot(h, `fish-reel-${vp.name}`);
    // reel like a careful angler: hold, and let go whenever the line goes orange
    const t0 = Date.now(); let down = false;
    while (Date.now() - t0 < 200000) {         // a big rare fish is meant to be a long fight: reel until it lands or snaps
      if (await page.locator('.crit.landed').count()) { landed = true; break; }
      if (await page.locator('.fishmeter[hidden]').count()) break;           // it snapped: cast again
      const w = await page.evaluate(() => parseFloat(document.querySelector('.fm-line').style.width) || 0);
      if (w < 45 && !down) { await page.mouse.move(st.x + st.width * .5, st.y + st.height * .5); await page.mouse.down(); down = true; }
      else if (w > 60 && down) { await page.mouse.up(); down = false; }
      await page.waitForTimeout(40);
    }
    if (down) await page.mouse.up();
  }
  assert.ok(landed, 'a fish was landed');
  await shot(h, `fish-landed-${vp.name}`);
  await page.waitForSelector('#sheet.on #ok');
  assert.match(await page.locator('#sheet').innerText(), /inches/);
  await tap(h, page.locator('#sheet #ok'));
  for (let k = 0; k < 12 && await page.locator('#sheet.on').count(); k++) {
    const b = page.locator('#sheet .opt:not(:disabled), #letgo, #sheet #ok, #sheet button.go').first();
    if (await b.count()) await tap(h, b); await page.waitForTimeout(400);
  }
  const sv = await page.evaluate(() => JSON.parse(localStorage.getItem('creek-catcher-v2')));
  assert.ok(sv.placed.length === 1, 'one fish in the museum');
  await tap(h, page.locator('.tab[data-v=museum]'));
  await page.waitForSelector('.ctab.on');
  assert.equal(await page.locator('.ctab.on').getAttribute('data-c'), 'fish', 'the museum opens on the fish wall');
  assert.equal(await page.locator('#foam .plaque').count(), 1);
  assert.match(await page.locator('#foam .brass').innerText(), / in$/);
  await shot(h, `fish-wall-${vp.name}`);
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('museum: one case per region, and positions he chose are kept', async () => {
  const placed = [
    { id: 'redback-salamander', mm: 90, mul: 1, released: true, x: 211, y: 143, rot: 5, pinned: false },
    { id: 'hissing-cockroach', mm: 60, mul: 1, released: false, x: 300, y: 200, rot: 0, pinned: true },
  ];
  const found = Object.fromEntries(placed.map(p => [p.id, { state: 'caught', place: 'x', wild: null, physical: null }]));
  const save = { found, placed, research: {}, profile: { name: 'Zayn', openAll: true }, meta: { version: 5 } };
  const h = await open(browser, TABLET, { place: null, init: withSave(save) });
  const { page } = h;
  await tap(h, page.locator('.tab[data-v=museum]'));
  await page.waitForSelector('.ctab');
  assert.equal(await page.locator('.ctab').count(), 5, 'four regions and the fish wall');
  await tap(h, page.locator('.ctab[data-c=chestnut-ridge]'));
  assert.deepEqual(await page.locator('#foam .spec').evaluateAll(n => n.map(x => x.dataset.id)), ['redback-salamander']);
  const pos = await page.locator('#foam .spec').first().evaluate(n => [n.style.left, n.style.top]);
  assert.deepEqual(pos, ['211px', '143px']);
  await tap(h, page.locator('.ctab[data-c=madagascar]'));
  assert.deepEqual(await page.locator('#foam .spec').evaluateAll(n => n.map(x => x.dataset.id)), ['hissing-cockroach']);
  await tap(h, page.locator('.ctab[data-c=fish]'));
  assert.equal(await page.locator('#foam .spec').count(), 0);
  assert.match(await page.locator('#empty').innerText(), /fishing hole/);
  const sv = await page.evaluate(() => JSON.parse(localStorage.getItem('creek-catcher-v2')));
  assert.deepEqual(sv.placed.map(p => [p.id, p.x, p.y]), placed.map(p => [p.id, p.x, p.y]), 'nothing moved in the save');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});
