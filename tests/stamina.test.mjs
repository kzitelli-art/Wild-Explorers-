// 25 turns an hour (turning things over plus casts), and venom: a bite from a
// "look, don't touch" animal uses anti-venom, or without any he rests.
import test from 'node:test';
import assert from 'node:assert/strict';
import { chromium, VIEWPORTS, open, tap, shot } from './helpers.mjs';

const [, TABLET] = VIEWPORTS;
const seed = raw => { if (!localStorage.getItem('creek-catcher-v2')) localStorage.setItem('creek-catcher-v2', raw); };
const save = { found: {}, placed: [], research: {}, profile: { name: 'Zayn', openAll: true }, meta: { version: 5 } };
const given = () => { const d = new Date(); localStorage.setItem('cc-gift.p1', `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`); };    // today's random gift would change the vial count
const withSave = { content: `(${seed})(${JSON.stringify(JSON.stringify(save))});(${given})()` };
let browser;
test.before(async () => { browser = await chromium.launch(); });
test.after(async () => { await browser.close(); });

test('turns: each flip spends one; with none left he is told when the next comes back', async () => {
  const h = await open(browser, TABLET, { place: 'forest', init: withSave, limits: true });
  const { page } = h;
  await page.waitForSelector('#energy:not([hidden])');
  assert.match(await page.locator('#energy .en-turns').innerText(), /25/);
  await tap(h, page.locator('#field .site').first());
  await page.waitForSelector('#closeup:not([hidden]) .crit');
  assert.match(await page.locator('#energy .en-turns').innerText(), /24/);
  await tap(h, page.locator('#leave')); await page.waitForSelector('#sheet.on #ok'); await tap(h, page.locator('#sheet #ok'));
  for (let k = 0; k < 8 && await page.locator('#sheet.on').count(); k++) { const b = page.locator('#letgo, #sheet .opt:not(:disabled), #sheet #ok').first(); if (await b.count()) await tap(h, b); await page.waitForTimeout(400); }
  if (await page.locator('#v-museum.on').count()) await tap(h, page.locator('.tab[data-v=field]'));
  // spend the rest of the hour
  await page.evaluate(() => { const k = Object.keys(localStorage).find(x => x.startsWith('cc-turns.')); const t = Date.now() - 10 * 60e3;
    localStorage.setItem(k, JSON.stringify(Array.from({ length: 25 }, (_, i) => t + i))); });
  if (!(await page.locator('#field .site:not(.spent):not(.flipped)').count())) await tap(h, page.locator('#movealong'));
  await tap(h, page.locator('#field .site:not(.spent):not(.flipped)').first());
  await page.waitForTimeout(500);
  assert.ok(await page.locator('#closeup[hidden]').count(), 'nothing turned over');
  assert.match(await page.locator('#notes').innerText(), /tired out.*50 minutes/);
  await shot(h, 'turns-out');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('venom: a bite uses anti-venom; with none left he has to rest', async () => {
  const h = await open(browser, TABLET, { place: 'sonoran', init: withSave, limits: true });
  const { page } = h;
  const setVials = n => page.evaluate(n => { const id = Object.keys(localStorage).find(x => x.startsWith('cc-turns.') || x.startsWith('cc-venom.'));
    const who = id ? id.split('.').slice(1).join('.') : 'p1', d = new Date();
    localStorage.setItem('cc-venom.' + who, JSON.stringify({ n, day: `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`, lock: 0 })); }, n);
  let i = -1;
  for (let tries = 0; tries < 12 && i < 0; tries++) {
    if (!(await page.locator('#field .site:not(.spent):not(.flipped)').count())) await tap(h, page.locator('#movealong'));
    await tap(h, page.locator('#field .site:not(.spent):not(.flipped)').first());
    await page.waitForSelector('#closeup:not([hidden]) .crit');
    i = await page.evaluate(() => window.__cc.F.crits.findIndex(c => c.warnIn != null && c.s.safety === 'observe'));
    if (i >= 0) break;
    await tap(h, page.locator('#leave')); await page.waitForSelector('#sheet.on #ok'); await tap(h, page.locator('#sheet #ok'));
    for (let k = 0; k < 8 && await page.locator('#sheet.on').count(); k++) { const b = page.locator('#letgo, #sheet .opt:not(:disabled), #sheet #ok').first(); if (await b.count()) await tap(h, b); await page.waitForTimeout(400); }
    if (await page.locator('#v-museum.on').count()) await tap(h, page.locator('.tab[data-v=field]'));
  }
  assert.ok(i >= 0, 'found a look-only animal');
  await page.waitForFunction(() => window.__cc.F.phase === 'run');
  await setVials(1);
  const glow = () => page.evaluate(k => { const F = window.__cc.F; F.crits.forEach(c => { c.s = { ...c.s, move: { ...c.s.move, dash: 0 } }; });
    const c = F.crits[k]; c.warn = 5; c.el.classList.add('warn'); }, i);
  const grab = async () => { const b = await page.locator('#closeup .crit').nth(i).boundingBox(); await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); };
  await glow(); await grab(); await page.waitForTimeout(500);
  assert.match(await page.locator('#closeup').innerText(), /anti-venom/);
  assert.match(await page.locator('#energy .en-vial').innerText(), /0/);
  await page.waitForTimeout(1500);
  await glow(); await grab();
  await page.waitForSelector('#sheet.on', { timeout: 5000 });          // the round ends: time to rest
  await shot(h, 'venom-rest');
  await tap(h, page.locator('#sheet #ok'));
  for (let k = 0; k < 8 && await page.locator('#sheet.on').count(); k++) { const b = page.locator('#letgo, #sheet .opt:not(:disabled), #sheet #ok').first(); if (await b.count()) await tap(h, b); await page.waitForTimeout(400); }
  if (await page.locator('#v-museum.on').count()) await tap(h, page.locator('.tab[data-v=field]'));
  assert.match(await page.locator('#energy .en-turns').innerText(), /Resting/);
  if (!(await page.locator('#field .site:not(.spent):not(.flipped)').count())) await tap(h, page.locator('#movealong'));
  await tap(h, page.locator('#field .site:not(.spent):not(.flipped)').first());
  await page.waitForTimeout(400);
  assert.match(await page.locator('#notes').innerText(), /bitten and have no anti-venom/);
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});
