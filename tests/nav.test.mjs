// Getting around: the Map button in the play area, the Explore tab tapped again,
// staying put after naming, and cards that close with an X or a tap outside.
import test from 'node:test';
import assert from 'node:assert/strict';
import { chromium, VIEWPORTS, open, tap, go, playRound, shot } from './helpers.mjs';

const [PHONE, TABLET] = VIEWPORTS;
let browser;
test.before(async () => { browser = await chromium.launch(); });
test.after(async () => { await browser.close(); });

for (const vp of [PHONE, TABLET]) test(`getting around at ${vp.name}`, async () => {
  const h = await open(browser, vp, { place: null });
  const { page } = h;
  await go(h, 'forest');
  // the way back is inside the play area, top left, always on screen
  const b = await page.locator('#tomap').boundingBox();
  assert.ok(b && b.y >= 0 && b.y + b.height <= vp.height, 'Map button is on screen');
  assert.match(await page.locator('#placename').innerText().catch(() => ''), vp.name === 'phone' ? /|/ : /Chestnut Ridge/);
  await shot(h, 'nav-place');
  await tap(h, page.locator('#tomap'));
  await page.waitForSelector('#map:not([hidden]) .region');
  // Explore tapped again from inside a place goes back to the map
  await go(h, 'forest');
  await tap(h, page.locator('.tab[data-v=field]'));
  await page.waitForSelector('#map:not([hidden]) .region');
  // after naming, he is still in the field, not sent to the museum
  await go(h, 'forest');
  await playRound(h, () => 'pin');
  assert.equal(await page.locator('#v-field.on').count(), 1);
  // look-only cards close with the X and with a tap outside
  await tap(h, page.locator('.tab[data-v=guide]'));
  await tap(h, page.locator('.gcard.caught, .gcard.studied').first());
  await page.waitForSelector('#sheet.on .sheetx');
  await tap(h, page.locator('.sheetx'));
  await page.waitForSelector('#sheet:not(.on)', { state: 'attached' });
  await tap(h, page.locator('.gcard.caught, .gcard.studied').first());
  await page.waitForSelector('#sheet.on');
  await page.mouse.click(3, vp.height - 3);
  await page.waitForSelector('#sheet:not(.on)', { state: 'attached' });
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

// A row that is wider than a phone widens the whole page, and then taps land in the wrong place.
test('no screen is wider than a phone', async () => {
  const h = await open(browser, PHONE, { place: null });
  const { page } = h;
  for (const v of ['field', 'guide', 'museum', 'badges', 'me']) {
    await tap(h, page.locator(`.tab[data-v=${v}]`)); await page.waitForTimeout(250);
    const [doc, win] = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
    assert.ok(doc <= win, `${v}: the page is ${doc}px wide on a ${win}px screen`);
  }
  await h.ctx.close();
});

// The top bar on a phone: five tabs that never overlap, even when the turns pill is long ("Resting 6 min").
test('phone tabs never overlap, even while resting', async () => {
  const rest = () => { const d = new Date(); localStorage.setItem('cc-venom.p1', JSON.stringify({ n: 0, day: `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`, lock: Date.now() + 6 * 60000 })); };
  const h = await open(browser, PHONE, { place: null, limits: true, init: { content: `(${rest})()` } });
  const { page } = h;
  await page.waitForFunction(() => /Resting/.test(document.getElementById('energy').textContent));
  const boxes = await page.locator('nav .tab').evaluateAll(n => n.map(t => { const r = t.getBoundingClientRect(), s = t.querySelector('span').getBoundingClientRect(); return { l: r.left, r: r.right, h: r.height, w: r.width, sl: s.left, sr: s.right }; }));
  assert.equal(boxes.length, 5);
  boxes.forEach((b, i) => { assert.ok(b.w >= 44 && b.h >= 44, `tab ${i} is big enough to tap`); assert.ok(b.sl >= b.l - 1 && b.sr <= b.r + 1, `tab ${i}'s word stays inside it`);
    if (i) assert.ok(b.l >= boxes[i - 1].r - 1, `tab ${i} does not overlap the one before`); });
  const pill = await page.locator('#energy').boundingBox(), lastTab = await page.locator('nav .tab').last().boundingBox();
  assert.ok(pill.y >= lastTab.y + lastTab.height - 1, 'the turns pill sits on its own row');
  await shot(h, 'nav-resting');
  await h.ctx.close();
});
