// The character: free choices, things earned by playing, the "new!" notice, and the companion on the trail.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chromium, VIEWPORTS, ROOT, open, tap, go, playRound, readSave, shot, toMe } from './helpers.mjs';
import { serve } from '../tools/serve.mjs';

const [PHONE, TABLET, DESKTOP] = VIEWPORTS;
const V3 = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/fixtures/v3-export.json'), 'utf8'));
const seed = raw => { if (!localStorage.getItem('creek-catcher-v2')) localStorage.setItem('creek-catcher-v2', raw); };
const withSave = d => ({ content: `(${seed})(${JSON.stringify(JSON.stringify(d))})` });
const SPECIES_IDS = f => { const d = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/species', f + '.json'), 'utf8')); return (Array.isArray(d) ? d : d.species).map(x => x.id); };
const found = ids => ids.forEach(id => { window.__cc.S.found[id] = { state: 'caught', place: '', wild: null, physical: null }; });
let browser;
test.before(async () => { browser = await chromium.launch(); });
test.after(async () => { await browser.close(); });

for (const vp of [PHONE, TABLET]) test(`dress up at ${vp.name}: earned things wear, locked things say how to earn them`, async () => {
  const srv = await serve(0);       // over a web server: the test reloads after saving
  const h = await open(browser, vp, { url: `http://127.0.0.1:${srv.address().port}/`, offline: false, place: null, init: withSave(V3.data) });
  const { page } = h;
  await toMe(h);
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
  await page.evaluate(() => { window.__notices = []; new MutationObserver(() => { for (const id of ['reward', 'wearit']) { const r = document.getElementById(id); if (r && r.classList.contains('on')) window.__notices.push(r.textContent); } })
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
  if (await page.locator('#wearit.on #rw-later').count()) await page.locator('#rw-later').evaluate(e => e.click());
  await tap(h, page.locator('#mebtn'));                       // his face: the quick outfit sheet, with the new thing starred
  await page.waitForSelector('#sheet.on .quick');
  assert.equal(await page.locator('.qopt.fresh[data-slot=pet][data-i="1"]').count(), 1, 'the new thing is starred');
  await page.locator('#q-done').evaluate(e => e.click());
  assert.equal(await page.locator('.tab[data-v=me].new').count(), 0, 'opening the outfit sheet clears the dot');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('a new explorer chooses from free things only, and the choice sticks', async () => {
  const h = await open(browser, TABLET, { place: null, explorer: 'Noor' });
  const { page } = h;
  const L = (await readSave(page)) || {};
  assert.equal(L.profile ? L.profile.look.pet : 0, 0);
  await toMe(h);
  assert.equal(await page.locator('.mefig .pet').count(), 0);
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

// Saves store looks as indexes: every old index must still be the same thing.
test('wardrobe indexes never move: old looks are the same things, new things only at the end', () => {
  const W = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/wardrobe.json'), 'utf8')), names = k => W[k].map(o => o.name);
  const before = {
    hatStyle: ['Safari hat', 'Cap', 'No hat', 'Beanie', 'Pith helmet', 'Headlamp', 'Leaf crown', 'Horn helmet'],
    hairStyle: ['Short', 'Curly', 'Long', 'Ponytail', 'Buzz', 'Bun', 'Braids'],
    glasses: ['No glasses', 'Round glasses', 'Sunglasses', 'Creek goggles'],
    hold: ['Catching cup', 'Creek net', 'Magnifying glass', 'Field notebook', 'Flashlight'],
    pack: ['No bag', 'Satchel', 'Explorer pack'],
    pet: ['No pet', 'Trail pup', 'Tree frog', 'Box turtle'] };
  for (const [k, list] of Object.entries(before)) assert.deepEqual(names(k).slice(0, list.length), list, `${k} keeps its order`);
  assert.deepEqual(names('hatStyle').slice(8), ['Desert hat', 'Rainforest hat with net', 'Baobab cap']);
  assert.deepEqual(W.hatStyle.slice(8).map(o => [o.earn.region, o.earn.n]), [['sonoran', 5], ['amazon', 5], ['madagascar', 5]]);
  assert.deepEqual([names('pack')[3], W.pack[3].earn], ['Canopy pack', { region: 'amazon', n: 10 }]);
  assert.deepEqual([names('pet')[4], W.pet[4].earn], ['Lemur plush', { region: 'madagascar', n: 10 }]);
});

test('an old save loads and his look renders as before: the same hat by its index, gear and badges on him', async () => {
  const h = await open(browser, TABLET, { place: null, init: withSave(V3.data) });
  const { page } = h;
  await page.evaluate(() => { window.__cc.S.profile.look.hatStyle = 7; });          // a look saved as indexes, from before this drawing
  assert.ok(await page.locator('#faceart svg.avatar.head').count(), 'his face is in the top bar');
  await toMe(h);
  const fig = page.locator('.mefig svg.avatar');
  assert.equal(await fig.count(), 1);
  // gear from the save: the gloves at his level, waders (Zayn has the creek), merit pins, newest first, at most six
  const g = await page.evaluate(() => ({ hands: window.__gear.gearLevel('hands') }));
  assert.equal(await page.locator(`.mefig .g-gloves${g.hands}`).count(), g.hands ? 2 : 0, `gloves at level ${g.hands}`);
  assert.equal(await page.locator('.mefig .g-waders').count(), 1, 'waders on his legs');
  const pins = await page.locator('.mefig .g-pin').count();
  assert.ok(pins >= 1 && pins <= 6, `merit pins on his vest (${pins})`);
  // more forest-floor animals: the pro gloves
  await page.evaluate(([ids, f]) => { (0, eval)(f)(ids); dispatchEvent(new Event('cc-look')); }, [[...SPECIES_IDS('forest'), ...SPECIES_IDS('forest.new'), ...SPECIES_IDS('meadow')].slice(0, 40), `(${found})`]);
  await page.waitForSelector('.mefig .g-gloves2');
  assert.equal(await page.evaluate(() => window.__gear.gearLevel('hands')), 2);
  // the horn helmet is still the horn helmet
  await tap(h, page.locator('#dress'));
  assert.equal(await page.locator('.dopt.on[data-slot=hatStyle]').getAttribute('aria-label'), 'Horn helmet');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('a new explorer wears no gear he has not earned', async () => {
  const h = await open(browser, PHONE, { place: null, explorer: 'Ada' });
  const { page } = h;
  await toMe(h);
  assert.equal(await page.locator('.mefig .g-gloves1, .mefig .g-gloves2, .mefig .g-waders, .mefig .g-backpack, .mefig .g-pin').count(), 0);
  await h.ctx.close();
});

for (const vp of [PHONE, TABLET]) test(`the quick outfit sheet at ${vp.name}: one tap wears a hat and saves it`, async () => {
  const h = await open(browser, vp, { place: null, init: withSave(V3.data) });
  const { page } = h;
  await tap(h, page.locator('#mebtn'));
  await page.waitForSelector('#sheet.on .quick .qprev svg.avatar');
  assert.deepEqual(await page.locator('.qlab').allInnerTexts(), ['Hat', 'Glasses', 'Holding', 'Bag', 'Companion']);
  assert.equal(await page.locator('.qopt[data-slot=hatStyle][data-i="4"]').count(), 0, 'only what he has: no pith helmet yet');
  const before = await page.locator('.qprev').innerHTML();
  await tap(h, page.locator('.qopt[data-slot=hatStyle][data-i="7"]'));
  assert.equal((await readSave(page)).profile.look.hatStyle, 7, 'saved at once');
  assert.equal(await page.locator('.qopt.on[data-slot=hatStyle]').getAttribute('data-i'), '7');
  assert.notEqual(await page.locator('.qprev').innerHTML(), before, 'the explorer changes as he taps');
  const small = await page.evaluate(() => [...document.querySelectorAll('#card .quick *')].filter(e => e.children.length === 0 && e.textContent.trim().length > 2 && parseFloat(getComputedStyle(e).fontSize) < 15).map(e => e.textContent));
  assert.deepEqual(small, [], 'everything he reads is 15px or larger');
  const [doc, win] = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
  assert.ok(doc <= win, 'no sideways scrolling');
  await shot(h, 'quick-outfit');
  await tap(h, page.locator('#q-me'));
  await page.waitForSelector('#v-me.on .mecard');
  assert.equal(await page.locator('#faceart svg.avatar').count(), 1);
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('a newly earned hat arrives with Wear it, which puts it on at once', async () => {
  const h = await open(browser, PHONE, { place: null, init: withSave(V3.data) });
  const { page } = h;
  await page.waitForTimeout(400);
  // five animals in the Sonoran Desert: the desert hat (and, at 25 animals, the pith helmet)
  await page.evaluate(([ids, f]) => (0, eval)(f)(ids), [SPECIES_IDS('sonoran').slice(0, 5), `(${found})`]);
  await tap(h, page.locator('.tab[data-v=badges]'));          // counting the badges notices what is new
  await page.waitForSelector('#wearit.on #rw-wear', { timeout: 20000 });
  const title = await page.locator('#wearit b').innerText();
  const want = /Pith helmet/.test(title) ? 4 : /Desert hat/.test(title) ? 8 : null;
  assert.ok(want != null, `a new hat: ${title}`);
  assert.ok(await page.locator('#wearit .rwlater').count(), 'and a quiet Later');
  await shot(h, 'wear-it');
  await tap(h, page.locator('#rw-wear'));
  assert.equal((await readSave(page)).profile.look.hatStyle, want, 'he is wearing it, and it is saved');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('on the trail his gear shows when it is needed: waders and the net in the creek', async () => {
  const h = await open(browser, TABLET, { place: null, trail: true, init: withSave(V3.data) });
  const { page } = h;
  await tap(h, page.locator('#map [data-go=forest]'));
  await page.waitForSelector('#field.trail .tme .avatar');
  assert.equal(await page.locator('.tme .g-waders').isVisible(), false, 'dry on the path: boots');
  await page.evaluate(() => { const t = window.__cc.trail, x = t.W * .3; t.me.x = x; t.me.y = t.creekY(x); t.target = null; });
  await page.waitForSelector('.tme.wet', { state: 'attached' });
  assert.equal(await page.locator('.tme .g-waders').isVisible(), true, 'in the creek: waders');
  assert.equal(await page.locator('.tme .g-net').isVisible(), true, 'and the net in his hand');
  assert.equal(await page.locator('.tme .g-hold').isVisible(), false);
  await shot(h, 'trail-waders');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});
