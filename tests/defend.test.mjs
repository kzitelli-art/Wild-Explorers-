// Animals that sting or bite warn (red glow, rearing). Grab during a warning and the
// cup is knocked away for a moment; grab when it has calmed down and it is caught.
import test from 'node:test';
import assert from 'node:assert/strict';
import { chromium, VIEWPORTS, open, tap, shot } from './helpers.mjs';

const [, TABLET] = VIEWPORTS;
const seed = raw => { if (!localStorage.getItem('creek-catcher-v2')) localStorage.setItem('creek-catcher-v2', raw); };
let browser;
test.before(async () => { browser = await chromium.launch(); });
test.after(async () => { await browser.close(); });

test('a stinging animal warns; wait for it to calm down, then grab', async () => {
  const save = { found: {}, placed: [], research: {}, profile: { name: 'Zayn', openAll: true }, meta: { version: 5 } };
  const h = await open(browser, TABLET, { place: 'sonoran', init: { content: `(${seed})(${JSON.stringify(JSON.stringify(save))})` } });
  const { page } = h;
  for (let tries = 0; tries < 8; tries++) {
    await tap(h, page.locator('#field .site:not(.spent):not(.flipped)').first());
    await page.waitForSelector('#closeup:not([hidden]) .crit');
    const has = await page.evaluate(() => window.__cc.F.crits.some(c => c.warnIn != null));
    if (has) break;
    await tap(h, page.locator('#leave')); await page.waitForSelector('#sheet.on #ok'); await tap(h, page.locator('#sheet #ok'));
    if (await page.locator('#sheet.on').count()) { for (let k = 0; k < 8 && await page.locator('#sheet.on').count(); k++) { const b = page.locator('#letgo, #sheet .opt:not(:disabled)').first(); if (await b.count()) await tap(h, b); await page.waitForTimeout(450); } }
    if (await page.locator('#v-museum.on').count()) await tap(h, page.locator('.tab[data-v=field]'));
    if (!(await page.locator('#field .site:not(.spent)').count())) await tap(h, page.locator('#movealong'));
  }
  await page.waitForFunction(() => window.__cc.F.phase === 'run');
  // hold everything still, and make the stinger warn for a while
  const i = await page.evaluate(() => { const F = window.__cc.F; F.crits.forEach(c => { c.s = { ...c.s, move: { ...c.s.move, dash: 0 } }; });
    const k = F.crits.findIndex(c => c.warnIn != null && c.state === 'live'); const c = F.crits[k]; c.warn = 3; c.el.classList.add('warn'); return k; });
  assert.ok(i >= 0, 'a stinging or biting animal is in this round');
  const box = async () => { const b = await page.locator('#closeup .crit').nth(i).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
  let [x, y] = await box();
  await page.touchscreen.tap(x, y);
  await page.waitForTimeout(500);
  await shot(h, 'defend-warn');
  assert.equal(await page.evaluate(k => window.__cc.F.crits[k].state, i), 'live', 'grabbed while warning: not caught');
  assert.match(await page.locator('#closeup').innerText(), /Ouch|nipped/);
  // calm it, wait for the cup to come back, grab again
  await page.evaluate(k => { const c = window.__cc.F.crits[k]; c.warn = 0; c.warnIn = 99; c.el.classList.remove('warn'); }, i);
  await page.waitForTimeout(1500);
  [x, y] = await box();
  await page.touchscreen.tap(x, y);
  await page.waitForTimeout(500);
  assert.equal(await page.evaluate(k => window.__cc.F.crits[k].state, i), 'caught', 'calm: caught');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('a protected animal is photographed, never cupped, and counts as found', async () => {
  const save = { found: { 'pill-bug': { state: 'caught', place: 'x' }, slug: { state: 'caught', place: 'x' }, snail: { state: 'caught', place: 'x' } }, placed: [], research: {}, profile: { name: 'Zayn', openAll: true }, meta: { version: 5 } };
  const h = await open(browser, TABLET, { place: 'forest', init: { content: `(${seed})(${JSON.stringify(JSON.stringify(save))})` } });
  const { page } = h;
  await tap(h, page.locator('#field .site').first());
  await page.waitForSelector('#closeup:not([hidden]) .crit');
  await page.waitForFunction(() => window.__cc.F.phase === 'run');
  const id = await page.evaluate(() => { const c = window.__cc.F.crits[0]; c.s = { ...c.s, protected: true, move: { ...c.s.move, dash: 0 } }; c.warnIn = null; return c.s.id; });
  const b = await page.locator('#closeup .crit').first().boundingBox();
  await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
  await page.waitForTimeout(400);
  assert.equal(await page.evaluate(() => window.__cc.F.crits[0].state), 'caught');
  assert.match(await page.locator('#closeup').innerText(), /Photo! Look, don.t touch/);
  assert.ok(await page.locator('#closeup .crit.photo').count(), 'no cup: a photo');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});
