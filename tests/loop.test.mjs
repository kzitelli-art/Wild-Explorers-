// The whole loop at three viewports: load, flip, catch, name, pin or release,
// museum, guide, detail sheet, save written. This is the safety net for every refactor.
import test from 'node:test';
import assert from 'node:assert/strict';
import { chromium, VIEWPORTS, open, tap, playRound, readSave, shot, pinFirst } from './helpers.mjs';

const LEGACY = !!process.env.CC_LEGACY;
let browser;
test.before(async () => { browser = await chromium.launch(); });
test.after(async () => { await browser.close(); });

for (const vp of VIEWPORTS) {
  test(`full loop at ${vp.name} ${vp.width}x${vp.height}`, async () => {
    const h = await open(browser, vp);
    const { page } = h;
    // Build `e` only: the install hint sits on top of the sheets (known problem 5), so clear it.
    if (LEGACY && await page.locator('#hsclose').count()) await tap(h, page.locator('#hsclose'));
    await shot(h, '1-patch');
    assert.equal(await page.locator('#field .site').count(), 3, 'three things to turn over');

    const named = await playRound(h, i => (i % 2 ? 'release' : 'pin'));
    assert.ok(named.length >= 1, 'named at least one catch');
    await shot(h, '2-after-naming');

    // museum: the specimen is there, can be selected, pinned, and gets a label
    await tap(h, page.locator('.tab[data-v=museum]'));
    await page.waitForSelector('#foam .spec');
    await pinFirst(h);                                           // pick it up, then push the pin in
    await page.waitForSelector('#foam .spec.pinned .label');
    await shot(h, '3-museum');

    // guide: a found card opens the detail sheet with facts and research
    await tap(h, page.locator('.tab[data-v=guide]'));
    const cardSel = '.gcard.caught, .gcard.studied, .gcard.mastered';
    await page.waitForSelector(cardSel);
    await shot(h, '4-guide');
    await tap(h, page.locator(cardSel).first());
    await tap(h, page.locator('#sheet.on .resbox summary'));    // research is one tap away
    await page.waitForSelector('#sheet.on .rlist');
    assert.ok(await page.locator('#sheet .fact, #sheet .tc-fact').count(), 'detail shows the lead fact');
    await shot(h, '5-detail');
    await tap(h, page.locator('#sheet #ok'));

    // backup sheet opens
    await tap(h, page.locator('.tab[data-v=museum]'));
    await tap(h, page.locator('#backup'));
    await page.waitForSelector('#s-exp');
    await tap(h, page.locator('#s-close'));

    const save = await readSave(page);
    assert.ok(save && save.meta, 'a save was written');
    assert.ok(save.meta.version >= 3);
    assert.ok(Object.values(save.found).some(f => f.state !== 'spotted'), 'the catch is in the save');
    assert.ok(save.placed.length >= 1 && save.placed.some(p => p.pinned), 'the pinned specimen is in the save');
    assert.deepEqual(h.errors, [], 'no page errors');
    if (!LEGACY) assert.deepEqual(h.external, [], 'no network requests');
    await h.ctx.close();
  });
}
