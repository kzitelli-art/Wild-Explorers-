// Trading cards: true stats from the record, and a new fact each time the animal is caught again.
import test from 'node:test';
import assert from 'node:assert/strict';
import { chromium, VIEWPORTS, open, tap, shot } from './helpers.mjs';
import fs from 'node:fs';
const all = fs.readdirSync('data/species').flatMap(f => JSON.parse(fs.readFileSync('data/species/' + f, 'utf8')));
const byId = id => all.find(s => s.id === id);

const [PHONE, TABLET] = VIEWPORTS;
const seed = raw => { if (!localStorage.getItem('creek-catcher-v2')) localStorage.setItem('creek-catcher-v2', raw); };
const withSave = d => ({ content: `(${seed})(${JSON.stringify(JSON.stringify(d))})` });
let browser;
test.before(async () => { browser = await chromium.launch(); });
test.after(async () => { await browser.close(); });

test('legs come from the record', () => {
  assert.equal(byId('pill-bug').legs, 14); assert.equal(byId('wolf-spider').legs, 8); assert.equal(byId('bess-beetle').legs, 6);
  assert.equal(byId('slug').legs, 0); assert.equal(byId('millipede').legs, 'many'); assert.equal(byId('redback-salamander').legs, 4);
  assert.ok(all.every(s => s.legs !== undefined), 'every animal has a leg count');
});

for (const vp of [PHONE, TABLET]) test(`card at ${vp.name}: facts unlock one catch at a time`, async () => {
  const save = { found: { 'bess-beetle': { state: 'studied', place: 'Mercer County Park, NJ' } }, placed: [],
    research: { 'bess-beetle': { n: 3, sites: ['log'], onsight: false, best: 36 } }, profile: { name: 'Zayn' }, meta: { version: 5 } };
  const h = await open(browser, vp, { place: null, init: withSave(save) });
  const { page } = h;
  await tap(h, page.locator('.tab[data-v=guide]'));
  await tap(h, page.locator('.gcard[data-id=bess-beetle]'));
  await page.waitForSelector('#sheet.on .tcard');
  const card = await page.locator('.tcard').innerText();
  assert.match(card, /Bess Beetle[\s\S]*#\d+ · Chestnut Ridge/);
  assert.match(card, /Odontotaenius disjunctus/, 'studied, so the scientific name shows');
  assert.match(card, /35 mm · a paper clip/);
  assert.match(card, /6 legs/);
  assert.match(card, /Rotten wood|Recycler/);
  const bits = await page.evaluate(() => window.__cc.S && document.querySelectorAll('.tc-list li').length);
  assert.match(card, new RegExp(`3/${bits}`), 'three facts learned from three catches');
  assert.equal(await page.locator('.tc-list li:not(.locked)').count(), 3);
  assert.equal(await page.locator('.tc-list li.locked').count(), bits - 3);
  for (const t of await page.locator('.tc-list li:not(.locked)').allInnerTexts()) assert.ok(t.trim().split(/\s+/).length <= 10, `short: ${t}`);
  assert.equal(await page.locator('details.readmore[open]').count(), 0, 'the long text waits behind Read more');
  await shot(h, 'card');
  // the drawing opens big
  await page.locator('.tc-art').evaluate(e => e.click());
  await page.waitForSelector('.lookcloser');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});
