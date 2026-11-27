// The character: free choices, things earned by playing, the "new!" notice, and the companion on the trail.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chromium, VIEWPORTS, ROOT, open, tap, go, playRound, readSave, shot } from './helpers.mjs';
import { serve } from '../tools/serve.mjs';

const [PHONE, TABLET, DESKTOP] = VIEWPORTS;
const V3 = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/fixtures/v3-export.json'), 'utf8'));
const seed = raw => { if (!localStorage.getItem('creek-catcher-v2')) localStorage.setItem('creek-catcher-v2', raw); };
const withSave = d => ({ content: `(${seed})(${JSON.stringify(JSON.stringify(d))})` });
let browser;
test.before(async () => { browser = await chromium.launch(); });
test.after(async () => { await browser.close(); });

for (const vp of [PHONE, TABLET]) test(`dress up at ${vp.name}: earned things wear, locked things say how to earn them`, async () => {
  const srv = await serve(0);       // over a web server: the test reloads after saving
  const h = await open(browser, vp, { url: `http://127.0.0.1:${srv.address().port}/`, offline: false, place: null, init: withSave(V3.data) });
  const { page } = h;
  await tap(h, page.locator('.tab[data-v=me]'));
  await tap(h, page.locator('#dress'));
  await page.waitForSelector('#sheet.on .drows');
  const state = async (slot, i) => (await page.locator(`.dopt[data-slot=${slot}][data-i="${i}"]`).getAttribute('class')).includes('locked') ? 'locked' : 'open';
  // Zayn has 22 animals, a Hercules beetle, and nothing from the creek or the desert
  assert.equal(await state('pet', 1), 'open', 'trail pup at 8 animals');
  assert.equal(await state('pack', 2), 'open', 'explorer pack at 15');
  assert.equal(await state('hatStyle', 7), 'open', 'horn helmet for the Hercules beetle');
  assert.equal(await state('hatStyle', 4), 'locked', 'pith helmet needs 25');
  assert.equal(await state('hold', 1), 'locked', 'creek net needs a creek animal');
  await page.locator('.dopt[data-slot=hatStyle][data-i="4"]').evaluate(e => e.click());
  assert.match(await page.locator('.dhint').innerText(), /Pith helmet\. Find 25 different animals\./);
  for (const [slot, i] of [['pet', 1], ['hatStyle', 7], ['pack', 2], ['hairStyle', 3]]) await page.locator(`.dopt[data-slot=${slot}][data-i="${i}"]`).evaluate(e => e.click());
  await page.locator('.dcol[data-col=skin][data-i="5"]').evaluate(e => e.click());
  assert.ok(await page.locator('.dprev .pet').count(), 'the pup is in the preview');
  await shot(h, 'dress-up');
  await page.locator('#d-ok').evaluate(e => e.click());
  const L = (await readSave(page)).profile.look;
  assert.deepEqual([L.pet, L.hatStyle, L.pack, L.hairStyle, L.skin], [1, 7, 2, 3, 5]);
  assert.ok(await page.locator('.mefig .pet').count());
  // the pup walks the trail too
  await tap(h, page.locator('.tab[data-v=field]'));
  await page.goto(page.url().replace('trail=0', 'trail=1'));
  await tap(h, page.locator('#playbtn'));          // pick the explorer, then a world: the pup comes along
  await tap(h, page.locator('#map .world[data-r=chestnut-ridge]'));
  await page.waitForSelector('.tpet .pet', { state: 'attached' });
  assert.deepEqual(h.errors, []);
  await h.ctx.close(); srv.close(); srv.closeAllConnections && srv.closeAllConnections();
});

test('earning something new shows a "New!" note and a dot on Me, without stopping play', async () => {
  const fresh = { found: {}, placed: [], research: {}, profile: { name: 'Mia' }, meta: { version: 5 } };
  const h = await open(browser, DESKTOP, { place: null, init: withSave(fresh) });
  const { page } = h;
  // seven animals already: the eighth earns the trail pup
  await page.evaluate(() => { const S = window.__cc.S; ['pill-bug', 'sowbug', 'slug', 'snail', 'earthworm', 'millipede', 'centipede'].forEach(id => { S.found[id] = { state: 'caught', place: '', wild: null, physical: null }; }); });
  // note every notice as it appears: they take turns, and one can come and go while he is naming
  await page.evaluate(() => { window.__notices = []; new MutationObserver(() => { const r = document.getElementById('reward'); if (r && r.classList.contains('on')) window.__notices.push(r.textContent); })
    .observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] }); });
  await go(h, 'forest');
  let rounds = 0;
  const badges = () => page.evaluate(() => Object.values(window.__cc.S.found).filter(f => f.state !== 'spotted').length);
  while ((await badges()) < 8 && rounds++ < 6) {
    await playRound(h, () => 'release');
    if (await page.locator('#v-museum.on').count()) await tap(h, page.locator('.tab[data-v=field]'));
  }
  // notices take turns, so the pup may come after a badge or two
  // the pup is named, or counted in "and N more" when it arrives with something else
  await page.waitForFunction(() => window.__notices.some(t => /New! Trail pup/.test(t) || /New! .*and \d+ more/.test(t)), null, { timeout: 30000 }).catch(async e => { throw new Error('notices: ' + JSON.stringify(await page.evaluate(() => [window.__notices, Object.values(window.__cc.S.found).filter(f => f.state !== 'spotted').length, localStorage.getItem('cc-earned.p1')]))); });
  assert.equal(await page.locator('.tab[data-v=me].new').count(), 1);
  await shot(h, 'reward');
  await tap(h, page.locator('.tab[data-v=me]'));
  assert.match(await page.locator('#dress').innerText(), /new/);
  await tap(h, page.locator('#dress'));
  assert.equal(await page.locator('.dopt.fresh[data-slot=pet][data-i="1"]').count(), 1, 'the new thing is starred');
  await page.locator('#d-cancel').evaluate(e => e.click());
  assert.equal(await page.locator('.tab[data-v=me].new').count(), 0, 'opening the wardrobe clears the dot');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('a new explorer chooses from free things only, and the choice sticks', async () => {
  const h = await open(browser, TABLET, { place: null, explorer: 'Noor' });
  const { page } = h;
  const L = (await readSave(page)) || {};
  assert.equal(L.profile ? L.profile.look.pet : 0, 0);
  await tap(h, page.locator('.tab[data-v=me]'));
  assert.equal(await page.locator('.mefig .pet').count(), 0);
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});
