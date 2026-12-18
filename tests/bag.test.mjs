// The Backpack: gear and supplies, how supplies arrive (found on the trail, finished tasks, merit badges),
// and what they do (snake hook, bug repellent, special bait, anti-venom).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chromium, VIEWPORTS, ROOT, open, tap, play, readSave, flipAndCatch, shot, toMe } from './helpers.mjs';

const [PHONE, TABLET] = VIEWPORTS;
const V3 = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/fixtures/v3-export.json'), 'utf8'));
const seed = raw => { if (!localStorage.getItem('creek-catcher-v2')) localStorage.setItem('creek-catcher-v2', raw); };
// today's gift is marked as given unless a test wants it, so counts stay exact
const given = () => { const d = new Date(); localStorage.setItem('cc-gift.p1', `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`); };
const listen = () => { window.__toasts = []; setInterval(() => { const t = document.getElementById('toast'); const x = t && t.classList.contains('on') && t.textContent; if (x && window.__toasts[window.__toasts.length - 1] !== x) window.__toasts.push(x); }, 40); };
const init = (data, { gift = false } = {}) => ({ content: `(${seed})(${JSON.stringify(JSON.stringify(data))});${gift ? '' : `(${given})();`}(${listen})()` });
const base = extra => ({ found: {}, placed: [], research: {}, profile: { name: 'Zayn', openAll: true }, meta: { version: 5 }, ...extra });
const found = ids => Object.fromEntries(ids.map(id => [id, { state: 'caught', place: 'x' }]));
const sum = b => b.antivenom + b.bait + b.repel;
/** back to the title screen and in again, which is what opening the game again does for this */
const again = async h => { await toMe(h); await tap(h, h.page.locator('#meswitch')); await play(h, 'Sam'); await h.page.waitForTimeout(500); };
let browser;
test.before(async () => { browser = await chromium.launch(); });
test.after(async () => { await browser.close(); });

for (const vp of [PHONE, TABLET]) test(`backpack at ${vp.name}: earned gear in pictures, silhouettes for the rest, supplies counted`, async () => {
  const save = base({ found: { ...found(['eastern-garter-snake']), 'northern-copperhead': { state: 'spotted', place: '' } }, bag: { antivenom: 3, bait: 0, repel: 12 } });
  const h = await open(browser, vp, { place: null, init: init(save) });
  const { page } = h;
  await tap(h, page.locator('.tab[data-v=backpack]'));
  await page.waitForSelector('#backpackview .bgitem');
  assert.ok(await page.locator('#bggear .bgitem.got').count() >= 1, 'the catching cup is his from the start');
  assert.ok(await page.locator('#bggear .bgitem.locked svg.bgicon.dark').count() >= 1, 'not yet earned: a dark silhouette');
  assert.equal(await page.locator('#bggear .bgitem').evaluateAll(els => els.filter(e => !e.querySelector('svg')).length), 0, 'every item has its picture');
  const hook = page.locator('[data-gear=hook]');
  assert.ok(await hook.evaluate(e => e.classList.contains('locked')), 'two snakes seen (one only spotted) is not enough for the snake hook');
  assert.match(await hook.innerText(), /2 \/ 3/, 'the bar says how far: two of three snakes');
  assert.doesNotMatch(await page.locator('#bggear').innerText(), /Find \d+ more/, 'no sentences on the cards');
  assert.deepEqual(await page.locator('.bgsupply').evaluateAll(els => els.map(e => [e.querySelector('b').textContent, e.querySelectorAll('.bgslots s').length, e.querySelectorAll('.bgslots s.on').length])),
    [['Anti-venom', 5, 3], ['Special bait', 5, 0], ['Bug repellent', 5, 5]]);
  // tap one: a small sheet with its picture and how to get more
  await tap(h, page.locator('[data-supply=repel]'));
  await page.waitForSelector('#sheet.on .bgsheet');
  assert.ok(await page.locator('#sheet.on .bgsheet svg').count());
  assert.match(await page.locator('#sheet .bgsheet').innerText(), /Bug repellent[\s\S]*How to get more/);
  assert.equal(await page.locator('#sheet .bgsheet .spk').count(), 1, 'a read-aloud button');
  await tap(h, page.locator('.sheetx').first());
  await page.waitForSelector('#sheet:not(.on)', { state: 'attached' });
  await tap(h, page.locator('#bggear .bgitem.locked').first());
  assert.match(await page.locator('#sheet .bgsheet').innerText(), /How to get it/);
  assert.equal(await page.locator('#sheet .bgsheet .spk').count(), 1, 'a read-aloud button on gear too');
  await tap(h, page.locator('.sheetx').first());
  const small = await page.evaluate(() => [...document.querySelectorAll('#backpackview *')].filter(e => e.children.length === 0 && e.textContent.trim().length > 3 && !e.matches('.bgnum') && parseFloat(getComputedStyle(e).fontSize) < 15).map(e => e.className + ':' + e.textContent.slice(0, 20)));
  assert.deepEqual(small, [], 'everything he reads is 15px or larger');
  const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.ok(over <= 1, 'no sideways scroll');
  await shot(h, 'backpack');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('backpack groups gear by world; earned and locked look different; tapping a card opens a sheet to read aloud', async () => {
  const h = await open(browser, TABLET, { place: null, init: init(V3.data) });
  const { page } = h;
  await tap(h, page.locator('.tab[data-v=backpack]'));
  await page.waitForSelector('#backpackview .bgitem');
  const worlds = await page.locator('.bgworld[data-world] .bghead').allInnerTexts();
  assert.deepEqual(worlds.map(t => t.trim()), ['Chestnut Ridge', 'Amazon Rainforest', 'Sonoran Desert', 'Madagascar', "Bartram's Garden", 'John Heinz Refuge', 'Anywhere']);
  assert.equal(await page.locator('[data-world=chestnut-ridge] .bgitem').count(), 3, 'cup, waders and rod live in the first world');
  assert.equal(await page.locator('[data-world=amazon] .bgitem').count(), 3);
  assert.ok(await page.locator('.bgitem.got').count() >= 1 && await page.locator('.bgitem.locked').count() >= 1, 'both earned and locked are on show');
  const looks = await page.evaluate(() => ['.bgitem.got', '.bgitem.locked'].map(q => { const e = document.querySelector(q), c = getComputedStyle(e); return c.backgroundColor + c.borderTopStyle; }));
  assert.notEqual(looks[0], looks[1], 'earned and locked do not look alike');
  assert.ok(await page.locator('.bgitem.locked .bgbar').count() >= 1 && await page.locator('.bgitem.locked .bgnum').count() >= 1, 'locked gear shows a bar and a number');
  assert.equal(await page.locator('.bgitem').evaluateAll(els => els.filter(e => /Find \d+ more/.test(e.innerText)).length), 0);
  assert.equal(await page.locator('.bgitem, .bgsupply').evaluateAll(els => els.filter(e => e.getBoundingClientRect().height < 44).length), 0, 'tap targets');
  await tap(h, page.locator('.bgitem.locked').first());
  await page.waitForSelector('#sheet.on .bgsheet .spk');
  assert.match(await page.locator('#sheet .bgsheet .spk').getAttribute('data-say'), /How to get it/, 'the button reads the same words');
  await h.ctx.close();
});

test('his real collection: the kit he earned is in the Backpack, the supplies start empty', async () => {
  const h = await open(browser, TABLET, { place: null, init: init(V3.data) });
  const { page } = h;
  await tap(h, page.locator('.tab[data-v=backpack]'));
  await page.waitForSelector('#backpackview .bgitem');
  assert.match(await page.locator('#bggear .bgitem.got').first().innerText(), /Catching cup|Field gloves|Pro gloves/);
  assert.ok(await page.locator('#bggear .bgitem.got').count() >= 2);
  assert.deepEqual(await page.locator('.bgsupply').evaluateAll(els => els.map(e => e.querySelectorAll('.bgslots s.on').length)), [0, 0, 0]);
  assert.deepEqual((await readSave(page)).bag, { antivenom: 0, bait: 0, repel: 0 });
  await h.ctx.close();
});

test('a finished field task adds one random supply, and the toast says so', async () => {
  const tasks = () => localStorage.setItem("cc-tasks.p1", JSON.stringify({ day: (() => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; })(), ids: ["five", "spider"], prog: { five: 4 }, done: [], stars: 0 }));
  const i = init(base());
  i.content += `;(${tasks})()`;
  const h = await open(browser, TABLET, { place: 'forest', init: i });
  const { page } = h;
  const before = (await readSave(page)).bag || { antivenom: 0, bait: 0, repel: 0 };
  await flipAndCatch(h, { want: 1 });
  const after = (await readSave(page)).bag;
  await page.waitForFunction(() => window.__toasts.some(t => /^Task done!/.test(t)), null, { timeout: 8000 });
  const t = (await page.evaluate(() => window.__toasts)).find(x => /^Task done!/.test(x));
  const m = t.match(/and 1 (anti-venom|special bait|bug repellent)\.$/);
  assert.ok(m, `the toast names the supply: ${t}`);
  const key = { 'anti-venom': 'antivenom', 'special bait': 'bait', 'bug repellent': 'repel' }[m[1]];
  assert.ok(after[key] > before[key], 'that supply went up in the save');
  await h.ctx.close();
});

test('merit badges pay one anti-venom each, once, and the badges he already has pay nothing', async () => {
  // he has ten merit badges; the game has not yet paid for any of them
  const pre = () => { if (localStorage.getItem('cc-merit-paid.p1') == null) { localStorage.setItem('cc-merits.p1', '[]'); localStorage.setItem('cc-merit-paid.p1', '[]'); } };
  const i = init(V3.data); i.content += `;(${pre})()`;
  const h = await open(browser, TABLET, { place: null, init: i });
  const { page } = h;
  assert.equal((await readSave(page)).bag.antivenom, 5, 'ten badges, but he carries only five');
  await again(h);
  assert.equal((await readSave(page)).bag.antivenom, 5, 'paid once');
  await h.ctx.close();
  // a save with no record of payment at all (every older save) is not paid retroactively
  const h2 = await open(browser, TABLET, { place: null, init: init(V3.data) });
  assert.equal((await readSave(h2.page)).bag.antivenom, 0);
  await h2.ctx.close();
});

const forceSnake = () => window.__cc.F.crits.forEach(c => {
  c.s = { ...c.s, name: 'Timber Rattlesnake', safety: 'observe', quick: { ...c.s.quick, Group: 'Reptile (snake, venomous)' }, move: { ...c.s.move, dash: 0 } };
  c.warnIn = 99; c.warn = 3; c.el.classList.add('warn'); });
const SNAKES = ['eastern-garter-snake', 'northern-copperhead', 'timber-rattlesnake'];
async function grabFirst(h) {
  const { page } = h;
  await page.waitForFunction(() => window.__cc.F.phase === 'run');
  await page.evaluate(forceSnake);
  const b = await page.locator('#closeup .crit').first().boundingBox();
  await (h.vp.touch ? page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2) : page.mouse.click(b.x + b.width / 2, b.y + b.height / 2));
  await page.waitForTimeout(600);
}
test('snake hook: earned at three snakes seen; a venomous snake is caught with no bite', async () => {
  const withHook = base({ found: found(SNAKES), bag: { antivenom: 0, bait: 0, repel: 0 } });
  const h = await open(browser, TABLET, { place: null, limits: true, init: init(withHook) });
  const { page } = h;
  await tap(h, page.locator('.tab[data-v=backpack]'));
  assert.ok(await page.locator('[data-gear=hook]').evaluate(e => e.classList.contains('got')), 'three snakes: the hook is his');
  assert.match(await page.locator('[data-gear=hook]').innerText(), /Snake hook/);
  await tap(h, page.locator('.tab[data-v=field]'));
  await page.evaluate(() => localStorage.setItem('cc-venom.p1', JSON.stringify({ n: 0, day: (d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`)(new Date()), lock: 0 })));
  await page.locator('#map [data-go=forest]').tap(); await page.waitForSelector('#field .site');
  await tap(h, page.locator('#field .site').first());
  await page.waitForSelector('#closeup:not([hidden]) .crit');
  await grabFirst(h);
  assert.equal(await page.evaluate(() => window.__cc.F.crits[0].state), 'caught', 'caught normally');
  assert.match(await page.locator('#closeup').innerText(), /Snake hook!/);
  assert.doesNotMatch(await page.locator('#closeup').innerText(), /Ouch|Bitten|nipped/);
  assert.equal(await page.evaluate(() => localStorage.getItem('cc-venom.p1') && JSON.parse(localStorage.getItem('cc-venom.p1')).lock), 0, 'no rest was started');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('without the hook the same snake bites; carried anti-venom is used after the free daily vials', async () => {
  const noHook = base({ found: found(SNAKES.slice(0, 2)), bag: { antivenom: 2, bait: 0, repel: 0 } });
  const today = (d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`)(new Date());
  const i = init(noHook); i.content += `;localStorage.setItem('cc-venom.p1', JSON.stringify({ n: 1, day: '${today}', lock: 0 }))`;
  const h = await open(browser, TABLET, { place: 'forest', limits: true, init: i });
  const { page } = h;
  await page.waitForSelector('#energy .en-vial');
  assert.match(await page.locator('#energy .en-vial').innerText(), /3/, 'the pill counts the free vial and the two he carries');
  const bite = async () => {
    await tap(h, page.locator('#field .site:not(.spent):not(.flipped)').first());
    await page.waitForSelector('#closeup:not([hidden]) .crit');
    await grabFirst(h);
    assert.equal(await page.evaluate(() => window.__cc.F.crits[0].state), 'live', 'bitten: not caught');
    assert.match(await page.locator('#closeup').innerText(), /Ouch|Anti-venom/);
  };
  await bite();
  assert.equal(JSON.parse(await page.evaluate(() => localStorage.getItem('cc-venom.p1'))).n, 0, 'the free vial went first');
  assert.equal((await readSave(page)).bag.antivenom, 2, 'the carried ones are still there');
  assert.match(await page.locator('#energy .en-vial').innerText(), /2/);
  await tap(h, page.locator('#leave')); await page.waitForSelector('#sheet.on #ok'); await tap(h, page.locator('#sheet #ok'));
  for (let k = 0; k < 8 && await page.locator('#sheet.on').count(); k++) { const b = page.locator('#letgo, #sheet .opt:not(:disabled), #sheet #ok').first(); if (await b.count()) await tap(h, b); await page.waitForTimeout(150); }
  if (await page.locator('#v-museum.on').count()) await tap(h, page.locator('.tab[data-v=field]'));
  if (!(await page.locator('#field .site:not(.spent):not(.flipped)').count())) await tap(h, page.locator('#movealong'));
  // a real snake seen in that first round would make three and earn the hook (correctly); keep him at two for this test
  await page.evaluate(keep => { const S = window.__cc.S; for (const id of Object.keys(S.found)) if (!keep.includes(id) && /snake/i.test(id)) delete S.found[id]; }, SNAKES.slice(0, 2));
  await bite();
  assert.equal((await readSave(page)).bag.antivenom, 1, 'then one he carries');
  assert.match(await page.locator('#energy .en-vial').innerText(), /1/);
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('bug repellent: offered, never automatic, costs one, and the stingers stay calm that round', async () => {
  const h = await open(browser, TABLET, { place: 'sonoran', init: init(base({ bag: { antivenom: 0, bait: 0, repel: 2 } })) });
  const { page } = h;
  let tries = 0;
  for (; tries < 12; tries++) {                       // find a round with something that stings or bites (not a snake)
    if (!(await page.locator('#field .site:not(.spent):not(.flipped)').count())) await tap(h, page.locator('#movealong'));
    await tap(h, page.locator('#field .site:not(.spent):not(.flipped)').first());
    await page.waitForSelector('#closeup:not([hidden]) .crit');
    if (await page.locator('#repelbtn').count()) break;
    await tap(h, page.locator('#leave')); await page.waitForSelector('#sheet.on #ok'); await tap(h, page.locator('#sheet #ok'));
    for (let k = 0; k < 8 && await page.locator('#sheet.on').count(); k++) { const b = page.locator('#letgo, #sheet .opt:not(:disabled), #sheet #ok').first(); if (await b.count()) await tap(h, b); await page.waitForTimeout(150); }
    if (await page.locator('#v-museum.on').count()) await tap(h, page.locator('.tab[data-v=field]'));
  }
  assert.ok(await page.locator('#repelbtn').count(), 'the button is offered when something under there stings or bites');
  assert.match(await page.locator('#repelbtn').innerText(), /Use bug repellent \(2\)/);
  assert.equal((await readSave(page)).bag.repel, 2, 'nothing used until he taps');
  await shot(h, 'repellent');
  await tap(h, page.locator('#repelbtn'));
  assert.equal((await readSave(page)).bag.repel, 1, 'costs one');
  assert.equal(await page.locator('#repelbtn').count(), 0, 'the button goes');
  await page.waitForFunction(() => window.__cc.F.phase === 'run');
  let warned = 0;
  for (let k = 0; k < 14; k++) { warned += await page.evaluate(() => window.__cc.F.crits.filter(c => c.el.classList.contains('warn') || c.warn > 0).length); await page.waitForTimeout(200); }
  assert.equal(warned, 0, 'no warning glow, so no sting, for the whole round');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('special bait: a fifth bait while he has some, one per cast, gone at zero; it favours the rare fish', async () => {
  const h = await open(browser, TABLET, { place: 'fishing-hole', init: init(base({ bag: { antivenom: 0, bait: 1, repel: 0 } })) });
  const { page } = h;
  await tap(h, page.locator('#field .site').first());
  await page.waitForSelector('#closeup:not([hidden]) .baitbar button');
  assert.deepEqual(await page.locator('.baitbar button').evaluateAll(b => b.map(x => x.dataset.b)), ['worm', 'minnow', 'fly', 'spinner', 'special']);
  assert.match(await page.locator('.baitbar button[data-b=special]').innerText(), /Special bait \(1\)/);
  await tap(h, page.locator('.baitbar button[data-b=special]'));
  const st = await page.locator('#closeup').boundingBox();
  await page.mouse.click(st.x + st.width * .55, st.y + st.height * .35);
  await page.waitForFunction(() => document.querySelector('.baitbar').classList.contains('off'));
  assert.equal((await readSave(page)).bag.bait, 0, 'the cast cost one');
  await page.waitForFunction(() => !document.querySelector('.baitbar').classList.contains('off'), null, { timeout: 40000 });   // the fish swims off if he does not tap
  assert.deepEqual(await page.locator('.baitbar button').evaluateAll(b => b.map(x => x.dataset.b)), ['worm', 'minnow', 'fly', 'spinner'], 'back to the normal four');
  // the weighting: twice the weight for the spot's rare and legendary fish
  const r = await page.evaluate(() => { const { pickFish, SITES } = window.__cc; const pool = SITES['hole-riffle'].pool, share = id => { let n = 0; const N = 6000;
      for (let i = 0; i < N; i++) { const s = pickFish(pool, id, Math.random, 'hole-riffle', '2026-11-28', 'day'); if (s && (s.rare || s.tier === 'legendary')) n++; } return n / N; };
    return { plain: share('plain'), special: share('special') }; });
  assert.ok(r.plain > 0, 'this spot has rare fish');
  assert.ok(r.special > r.plain * 1.5 && r.special < r.plain * 2.3, `about double: ${r.plain.toFixed(3)} -> ${r.special.toFixed(3)}`);
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});
