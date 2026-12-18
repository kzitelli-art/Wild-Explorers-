// Phase 1: the map, six regions, the creek's net-in-the-current, the stream
// reading, and the character with his kit, skills and badge books.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chromium, VIEWPORTS, ROOT, open, tap, go, playRound, nameAll, readSave, shot, toMe } from './helpers.mjs';

const [PHONE, TABLET, DESKTOP] = VIEWPORTS;
const V3 = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/fixtures/v3-export.json'), 'utf8'));
const seed = raw => { if (!localStorage.getItem('creek-catcher-v2')) localStorage.setItem('creek-catcher-v2', raw); };
const withSave = data => ({ content: `(${seed})(${JSON.stringify(JSON.stringify(data))})` });
const openAll = { found: {}, placed: [], research: {}, profile: { name: 'Zayn', openAll: true }, meta: { version: 5 } };
let browser;
test.before(async () => { browser = await chromium.launch(); });
test.after(async () => { await browser.close(); });

for (const vp of VIEWPORTS) test(`map at ${vp.name}: six regions, places earned by finding animals`, async () => {
  const h = await open(browser, vp, { place: null });
  const { page } = h;
  assert.deepEqual(await page.locator('#map .rhead b').allInnerTexts(), ['Chestnut Ridge', 'Amazon Rainforest', 'Sonoran Desert', 'Madagascar', "Bartram's Garden", 'John Heinz Refuge']);
  assert.deepEqual(await page.locator('#map [data-go]').evaluateAll(els => els.map(e => e.dataset.go)), ['forest'], 'only home is open at the start; the other worlds open by finding animals');
  assert.match(await page.locator('#map .place.locked').first().innerText(), /Find 8 more forest floor animals to earn your waders/);
  assert.match(await page.locator('#map .region').nth(1).innerText(), /Find 40 more animals anywhere to earn your jungle boots/);
  assert.match(await page.locator('#map .region').nth(1).innerText(), /0 of 100 badges/);
  await tap(h, page.locator('.about').first());
  assert.match(await page.locator('#about-chestnut-ridge').innerText(), /Loyalhanna Creek/);
  await tap(h, page.locator('.about').first());
  await shot(h, 'map-new');
  const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.ok(over <= 1, 'no sideways scroll');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('his existing collection has already earned the creek', async () => {
  const h = await open(browser, TABLET, { place: null, init: withSave(V3.data) });
  const { page } = h;
  const places = await page.locator('#map [data-go]').evaluateAll(els => els.map(e => e.dataset.go));
  assert.ok(['forest', 'creek', 'sonoran', 'amazon', 'madagascar', 'bartrams', 'heinz'].every(p => places.includes(p)), 'an explorer from before keeps every world, and the creek is earned: ' + places);
  assert.match(await page.locator('#map .region').first().innerText(), /22 of 150 badges/);
  await shot(h, 'map-zayn');
  await h.ctx.close();
});

for (const [place, where] of [['amazon', 'Amazon rainforest, Brazil'], ['sonoran', 'Sonoran Desert, Arizona'], ['madagascar', 'Madagascar'], ['bartrams', "Bartram's Garden, Philadelphia, Pennsylvania"], ['heinz', 'John Heinz National Wildlife Refuge at Tinicum, Philadelphia, Pennsylvania']])
  test(`${place}: flip, catch, name, and the find is stamped with the region`, async () => {
    const h = await open(browser, place === 'sonoran' ? PHONE : DESKTOP, { place, init: withSave(openAll) });
    const { page } = h;
    await shot(h, `${place}-patch`);
    const named = await playRound(h, () => 'pin');
    assert.ok(named.length >= 1);
    const s = await readSave(page);
    const caught = Object.entries(s.found).filter(([, f]) => f.state !== 'spotted');
    assert.ok(caught.length >= 1 && caught.every(([, f]) => f.place === where), JSON.stringify(caught));
    assert.ok(caught.every(([id]) => s.research[id].sites.every(k => k.startsWith(place === 'madagascar' ? 'mada-' : place + '-'))));
    assert.equal(await page.locator('#v-field.on').count(), 1, 'he stays where he was after naming');
    await tap(h, page.locator('.tab[data-v=museum]'));
    await page.waitForSelector('#v-museum.on #foam .spec');
    await shot(h, `${place}-museum`);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

test('creek: hold the net in the current, then read the stream', async () => {
  const h = await open(browser, DESKTOP, { place: 'creek', init: withSave(openAll) });
  const { page } = h;
  let reading = false, shots = 0;
  for (let round = 0; round < 6 && !reading; round++) {
    if (!(await page.locator('#field .site:not(.spent)').count())) break;
    await page.locator('#field .site:not(.spent):not(.flipped)').first().click();
    await page.waitForSelector('#closeup:not([hidden]) .crit');
    assert.equal(await page.locator('#timer').isVisible(), false, 'no clock at the creek');
    assert.ok(await page.locator('#closeup .flowline').count() >= 6, 'the current is drawn');
    for (let i = 0; i < 60; i++) {
      if (await page.locator('#sheet.on').count()) break;
      const c = page.locator('#closeup .crit:not(.gone)').first();
      if (!(await c.count())) { await page.waitForTimeout(200); continue; }
      const b = await c.boundingBox().catch(() => null); if (!b) continue;
      await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2 + 55);
      await page.mouse.down();
      if (!shots++) { await page.waitForTimeout(400); await shot(h, 'creek-closeup'); }
      await page.waitForTimeout(1400);
      await page.mouse.up();
    }
    await page.waitForSelector('#sheet.on #ok', { timeout: 30000 });
    const got = await page.locator('#sheet .haul > div').count();
    await page.locator('#sheet #ok').click();
    if (got) await nameAll(h, () => 'release');
    await page.waitForFunction(() => !document.querySelector('#sheet.on') || /Stream reading/.test(document.getElementById('card').textContent)).catch(async e => { throw new Error('stuck on: ' + (await page.locator('#card').innerText()).slice(0, 200).replace(/\n/g, ' | ')); });
    if (await page.locator('#sheet.on').count()) { reading = true; break; }
    if (await page.locator('#v-museum.on').count()) await page.locator('.tab[data-v=field]').click();
  }
  const s = await readSave(page);
  assert.ok(Object.values(s.found).some(f => f.state !== 'spotted'), 'something was netted');
  assert.ok(reading, 'the stream reading appears after the third spot');
  assert.match(await page.locator('#card').innerText(), /Stream reading[\s\S]*clean[\s\S]*first look/);
  await shot(h, 'creek-reading');
  await page.locator('#sheet #ok').click();
  if (await page.locator('#v-museum.on').count()) await page.locator('.tab[data-v=field]').click();
  await page.waitForSelector('#field .site:not(.spent)');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

for (const vp of [PHONE, TABLET]) test(`Badges at ${vp.name}: rank, merit badges and skills from the save`, async () => {
  const h = await open(browser, vp, { place: null, init: withSave(V3.data) });
  const { page } = h;
  await tap(h, page.locator('.tab[data-v=badges]'));
  await page.waitForSelector('#badgesview .rankcard');
  assert.match(await page.locator('.rankcard h2').innerText(), /Field Naturalist/);
  assert.match(await page.locator('.rklevel b').innerText(), /^4$/);
  assert.match(await page.locator('.rankcard .menext').innerText(), /22 animal badges · 3 more to become a Senior Naturalist/);
  assert.equal(await page.locator('#badgesview .merit.got').count(), 10, 'ten merit badges from his collection');
  assert.equal(await page.locator('#badgesview .skill').count(), 5);
  await shot(h, 'badges');
  const small = await page.evaluate(() => [...document.querySelectorAll('#badgesview *')].filter(e => e.children.length === 0 && e.textContent.trim().length > 3 && parseFloat(getComputedStyle(e).fontSize) < 15).map(e => e.className + ':' + e.textContent.slice(0, 20)));
  assert.deepEqual(small, [], 'everything he reads on this page is 15px or larger');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

for (const vp of [PHONE, TABLET]) test(`Me at ${vp.name}: his character and dress up, nothing else`, async () => {
  const h = await open(browser, vp, { place: null, init: withSave(V3.data) });
  const { page } = h;
  await toMe(h);
  await page.waitForSelector('#me .mecard');
  assert.match(await page.locator('.merank').innerText(), /Level 4 · Field Naturalist/);
  assert.equal(await page.locator('#me .merit, #me .badges, #me .skill').count(), 0, 'badges live on Badges and in the Field Guide, not here');
  assert.equal(await page.locator('#me .kit, #me .kitlist').count(), 0, 'the field kit lives in the Backpack now');
  await tap(h, page.locator('.tab[data-v=backpack]'));
  assert.ok(await page.locator('#backpackview .bgitem.got').count() >= 2, 'his earned kit is in the Backpack');
  assert.match(await page.locator('#bggear').innerText(), /Waders/);
  await toMe(h);
  await shot(h, 'me');
  await tap(h, page.locator('#dress'));
  await page.locator('.dcol[data-col=vest][data-i="1"]').evaluate(e => e.click());
  await page.locator('#d-ok').evaluate(e => e.click());
  assert.equal((await readSave(page)).profile.look.vest, 1, 'his look is saved');
  const small = await page.evaluate(() => [...document.querySelectorAll('#me *')].filter(e => e.children.length === 0 && e.textContent.trim().length > 3 && parseFloat(getComputedStyle(e).fontSize) < 15).map(e => e.className + ':' + e.textContent.slice(0, 20)));
  assert.deepEqual(small, [], 'everything he reads on this page is 15px or larger');
  // his mastered beetle opens its research from the Field Guide
  await tap(h, page.locator('.tab[data-v=guide]'));
  await tap(h, page.locator('.gcard[data-id=bess-beetle]'));
  await tap(h, page.locator('#sheet.on .resbox summary'));    // research is one tap away
  await page.waitForSelector('#sheet.on .rlist');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('guide: one badge book per region', async () => {
  const h = await open(browser, DESKTOP, { place: null, init: withSave(V3.data) });
  const { page } = h;
  await tap(h, page.locator('.tab[data-v=guide]'));
  assert.equal(await page.locator('#guidechips .chip:not(.cyc)').count(), 5);
  assert.equal(await page.locator('#guidechips .chip.cyc').count(), 1, 'and the life cycles');
  assert.equal(await page.locator('.gcard').count(), 148, 'Chestnut Ridge: 79 forest, 36 creek, 16 fishing hole and 17 meadow');
  await tap(h, page.locator('.chip[data-r=madagascar]'));
  assert.equal(await page.locator('.gcard').count(), 60);
  await shot(h, 'guide-madagascar');
  await h.ctx.close();
});
