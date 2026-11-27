// Merit badges: worked out from the save, shown on Me, announced when new, read aloud on a tap.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chromium, VIEWPORTS, ROOT, open, tap, go, playRound, shot } from './helpers.mjs';

const [PHONE, TABLET, DESKTOP] = VIEWPORTS;
const V3 = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/fixtures/v3-export.json'), 'utf8'));
const seed = raw => { if (!localStorage.getItem('creek-catcher-v2')) localStorage.setItem('creek-catcher-v2', raw); };
const withSave = d => ({ content: `(${seed})(${JSON.stringify(JSON.stringify(d))})` });
let browser;
test.before(async () => { browser = await chromium.launch(); });
test.after(async () => { await browser.close(); });

for (const vp of [PHONE, TABLET]) test(`merit badges at ${vp.name}: his collection has earned ten; the rest say how`, async () => {
  const stub = () => { window.__said = []; window.SpeechSynthesisUtterance = function (t) { this.text = t; };
    Object.defineProperty(window, 'speechSynthesis', { value: { speak: u => window.__said.push(u.text), cancel() {} }, configurable: true }); };
  const h = await open(browser, vp, { place: null, init: { content: `(${stub})();(${seed})(${JSON.stringify(JSON.stringify(V3.data))})` } });
  const { page } = h;
  await tap(h, page.locator('.tab[data-v=badges]'));           // merit badges live on their own tab
  await page.waitForSelector('.merits');
  assert.equal(await page.locator('.merit').count(), 20);
  assert.deepEqual((await page.locator('.merit.got b').allInnerTexts()).slice(0, 3), ['First Catch', 'Beetle Buff', 'Spider Spotter']);
  assert.match(await page.locator('.merit[data-merit=creek-keeper]').innerText(), /Net 3 animals that only live in clean water/);
  await page.locator('.merit[data-merit=creek-keeper]').evaluate(e => e.click());
  assert.match((await page.evaluate(() => window.__said))[0], /Creek Keeper\. Net 3 animals/);
  await page.locator('.merits').scrollIntoViewIfNeeded();
  await shot(h, 'merits');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('earning a merit badge mid-game shows "New badge!" without stopping play', async () => {
  const fresh = { found: {}, placed: [], research: {}, profile: { name: 'Mia' }, meta: { version: 5 } };
  const h = await open(browser, DESKTOP, { place: null, init: withSave(fresh) });
  const { page } = h;
  await go(h, 'forest');
  await playRound(h, () => 'release');
  await page.waitForFunction(() => /New badge!/.test((document.getElementById('reward') || {}).textContent || ''), null, { timeout: 8000 })
    .catch(async () => { throw new Error('reward says: ' + await page.evaluate(() => (document.getElementById('reward') || {}).textContent + ' | merits seen ' + localStorage.getItem('cc-merits.p1') + ' | found ' + JSON.stringify(window.__cc.S.found))); });
  assert.equal(await page.locator('.tab[data-v=badges].new').count(), 1, 'the dot is on Badges');
  await tap(h, page.locator('.tab[data-v=badges]'));
  assert.equal(await page.locator('.merit.got[data-merit=first-catch]').count(), 1);
  assert.ok((await page.evaluate(() => localStorage.getItem('cc-merits.p1'))).includes('merit:first-catch'), 'seeing it marks the badge as seen');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});
