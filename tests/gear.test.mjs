// Gear ladders: levels come from the save, effects are applied, one card per upgrade, the Backpack shows level and next step.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chromium, VIEWPORTS, ROOT, open, tap, readSave, flipAndCatch } from './helpers.mjs';

const [PHONE] = VIEWPORTS;
const V3 = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/fixtures/v3-export.json'), 'utf8'));
const seed = raw => { if (!localStorage.getItem('creek-catcher-v2')) localStorage.setItem('creek-catcher-v2', raw); };
const given = () => { const d = new Date(); localStorage.setItem('cc-gift.p1', `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`); };
const init = (data, extra = '') => ({ content: `(${seed})(${JSON.stringify(JSON.stringify(data))});(${given})();${extra}` });
const base = extra => ({ found: {}, placed: [], research: {}, profile: { name: 'Zayn', openAll: true }, meta: { version: 5 }, ...extra });
const mk = ids => Object.fromEntries(ids.map(id => [id, { state: 'caught', place: 'x' }]));
let browser;
test.before(async () => { browser = await chromium.launch(); });
test.after(async () => { await browser.close(); });

// species ids per encounter type, read from the game's own data
// The build is one file, so read species by habitat from the data files directly.
const dataIds = enc => {
  const out = [];
  for (const f of fs.readdirSync(path.join(ROOT, 'data/habitats'))) {
    const h = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/habitats', f), 'utf8'));
    if (h.encounter !== enc) continue;
    const sp = path.join(ROOT, 'data/species', f);
    if (fs.existsSync(sp)) for (const s of JSON.parse(fs.readFileSync(sp, 'utf8'))) out.push(s.id);
  }
  return out;
};

test('levels from the save at each threshold, and the effects they bring', async () => {
  const sc = dataIds('scatter'), dr = dataIds('drift'), fi = dataIds('fish');
  assert.ok(sc.length >= 30 && dr.length >= 20 && fi.length >= 15, `enough animals: ${sc.length}/${dr.length}/${fi.length}`);
  const h = await open(browser, PHONE, { place: null, init: init(base({ found: mk([...sc.slice(0, 9), ...dr.slice(0, 7), ...fi.slice(0, 4)]) })) });
  const { page } = h;
  const probe = await page.evaluate(async ({ sc, dr, fi }) => {
    const m = window.__gear; if (!m) return null;
    const f = ids => ({ found: Object.fromEntries(ids.map(i => [i, { state: 'caught' }])) });
    const L = (t, ids) => m.gearLevel(t, f(ids));
    return { h9: L('hands', sc.slice(0, 9)), h10: L('hands', sc.slice(0, 10)), h30: L('hands', sc.slice(0, 30)),
      n7: L('net', dr.slice(0, 7)), n8: L('net', dr.slice(0, 8)), n20: L('net', dr.slice(0, 20)),
      r4: L('rod', fi.slice(0, 4)), r5: L('rod', fi.slice(0, 5)), r15: L('rod', fi.slice(0, 15)),
      spotted: m.gearLevel('hands', { found: Object.fromEntries(sc.slice(0, 10).map(i => [i, { state: 'spotted' }])) }),
      fx0: m.gearFx(f([])), fx2: m.gearFx(f([...sc.slice(0, 30), ...dr.slice(0, 20), ...fi.slice(0, 15)])) };
  }, { sc, dr, fi });
  assert.ok(probe, 'window.__gear helper is exported');
  assert.deepEqual([probe.h9, probe.h10, probe.h30, probe.n7, probe.n8, probe.n20, probe.r4, probe.r5, probe.r15, probe.spotted], [0, 1, 2, 0, 1, 2, 0, 1, 2, 0]);
  assert.deepEqual([probe.fx0.grab, probe.fx0.net, probe.fx0.pull, probe.fx0.window, probe.fx0.recover], [1, 1, 1, 1, 1]);
  const f2 = probe.fx2;
  assert.ok(Math.abs(f2.grab - 1.24) < 1e-9 && Math.abs(f2.net - 1.3) < 1e-9 && Math.abs(f2.pull - .76) < 1e-9 && Math.abs(f2.window - 1.2) < 1e-9 && Math.abs(f2.recover - .8) < 1e-9, JSON.stringify(f2));
  await h.ctx.close();
});

test('Backpack: ONE item per tool with its level name, pips and the next step', async () => {
  const dr = dataIds('drift'), sc = dataIds('scatter');
  const h = await open(browser, PHONE, { place: null, init: init(base({ found: mk([...dr.slice(0, 16), ...sc.slice(0, 10)]) })) });
  const { page } = h;
  await tap(h, page.locator('.tab[data-v=backpack]'));
  await page.waitForSelector('#backpackview .bgitem');
  const net = page.locator('[data-gear=waders]');
  assert.equal(await page.locator('[data-gear=waders]').count(), 1);
  assert.match(await net.innerText(), /Wide net/);
  assert.doesNotMatch(await net.innerText(), /Find 4 more/, 'the sentence is in the sheet, not on the card');
  assert.equal(await net.locator('.bgstars s.on').count(), 1);
  assert.equal(await net.locator('.bgstars s').count(), 2);
  assert.equal(await net.locator('.bgbar').count(), 1, 'a bar toward the next level');
  await tap(h, net);
  await page.waitForSelector('#sheet.on .bgsheet');
  assert.match(await page.locator('#sheet .bgsheet').innerText(), /Find 4 more creek animals for the long-handled net/);
  assert.equal(await page.locator('#sheet .bgsheet .spk').count(), 1);
  await tap(h, page.locator('.sheetx').first());
  assert.match(await page.locator('[data-gear=cup]').innerText(), /Field gloves/);
  assert.equal(await page.locator('#bggear .bgitem').evaluateAll(els => els.filter(e => /wide net/i.test(e.innerText)).length), 1, 'no second set of items');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('celebration: a card once per upgrade, none for what an explorer already had, and a real round at level 2 gloves', async () => {
  const sc = dataIds('scatter');
  // existing explorer with 30 scatter animals: no card at start, levels recorded as seen
  const h = await open(browser, PHONE, { init: init(base({ found: mk(sc.slice(0, 30)) })) });
  const { page } = h;
  await page.waitForTimeout(500);
  assert.equal(await page.locator('#bgnotice.on').count(), 0, 'no flood of cards for an existing explorer');
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('cc-gear-seen.p1'))), { hands: 2, net: 0, rod: 0 });
  // a real catch round with level 2 gloves
  const n = await flipAndCatch(h, { want: 3 });
  assert.ok(n >= 0, 'the round finished with the haul sheet');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
  // an explorer just below the step earns it: one card, once
  const h2 = await open(browser, PHONE, { init: init(base({ found: mk(sc.slice(0, 9)) })) });
  const p2 = h2.page; await p2.waitForTimeout(400);
  assert.equal(await p2.locator('#bgnotice.on').count(), 0);
  assert.equal(await p2.evaluate(() => window.__gear.checkUpgrades([])), false, 'nothing new yet');
  assert.equal(await p2.evaluate(id => window.__gear.checkUpgrades([id]), sc[9]), true, 'the tenth animal earns the field gloves');
  assert.match(await p2.locator('#bgnotice').innerText(), /Field gloves: you grab a little wider/);
  assert.equal(await p2.evaluate(id => window.__gear.checkUpgrades([id]), sc[9]), false, 'only once');
  await h2.ctx.close();
});

test('his real collection (v3 fixture) loads with the ladders', async () => {
  const h = await open(browser, PHONE, { place: null, init: init(V3.data) });
  await tap(h, h.page.locator('.tab[data-v=backpack]'));
  await h.page.waitForSelector('#backpackview .bgitem');
  assert.ok(await h.page.locator('[data-gear=cup]').count());
  assert.match(await h.page.locator('[data-gear=cup]').innerText(), /cup|gloves/i);
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});
