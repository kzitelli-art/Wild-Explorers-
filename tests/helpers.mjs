// Shared Playwright helpers. Everything here drives the game through the DOM
// only, so the same loop runs against the untouched build `e` and every build after it.
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const require = createRequire(import.meta.url);
export const { chromium } = require('playwright');

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const FILE = path.resolve(ROOT, process.env.CC_FILE || 'dist/index.html');
export const URL0 = pathToFileURL(FILE).href;
export const SHOTS = path.join(ROOT, 'tests', 'screenshots');

export const VIEWPORTS = [
  { name: 'phone',   width: 390,  height: 844,  touch: true  },
  { name: 'tablet',  width: 820,  height: 1180, touch: true  },
  { name: 'desktop', width: 1280, height: 800,  touch: false },
];

export async function open(browser, vp, { url = URL0, query = '', init, offline = true, place = 'forest', trail = false, explorer = 'Sam', limits = false, title = false } = {}) {
  if (!trail && !process.env.CC_LEGACY) query += (query ? '&' : '?') + 'trail=0';      // the older tests drive the patch screen directly
  const ctx = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    hasTouch: vp.touch, isMobile: vp.touch, deviceScaleFactor: 1,
    acceptDownloads: true,
  });
  const page = await ctx.newPage();
  const errors = [], external = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_/.test(m.text())) errors.push(m.text()); });
  // Nothing outside the file itself may be needed. Record and block anything else.
  await ctx.route(/^https?:\/\//, (route, req) => {
    const u = req.url();
    if (offline && !u.startsWith('http://127.0.0.1') && !u.startsWith('http://localhost')) { external.push(u); return route.abort(); }
    return route.continue();
  });
  if (!limits) await ctx.addInitScript(() => { try { localStorage.setItem('cc-dev-unlimited', '1'); } catch (e) {} });   // the hourly turns would stop long tests
  if (!title) await ctx.addInitScript(() => { try { localStorage.setItem('cc-skip-title', '1'); } catch (e) {} });       // the title page has its own test
  if (init) await ctx.addInitScript(init);
  await page.goto(url + query, { waitUntil: 'domcontentloaded' });
  const h = { ctx, page, errors, external, vp };
  if (process.env.CC_LEGACY) { await page.waitForSelector('.site'); return h; }
  await play(h, explorer);
  await page.waitForSelector('#map .region');
  if (place) await go(h, place);
  return h;
}

/** the three steps of making an explorer: look, name (or later), welcome */
export async function makeExplorer(h, name) {
  const { page } = h;
  await page.waitForSelector('#w-next');
  for (let i = 0; i < 9 && !(await page.locator('#w-name').count()); i++) { await tap(h, page.locator('#w-next')); await page.waitForTimeout(60); }   // one question at a time
  await page.waitForSelector('#w-name');
  if (name) { await page.fill('#w-name', name); await tap(h, page.locator('#w-go')); }
  else await tap(h, page.locator('#w-later'));
  await page.waitForSelector('.mkgo, #pin-skip');
  if (await page.locator('#pin-skip').count()) await tap(h, page.locator('#pin-skip'));          // with a connection he is offered a secret number
  await page.waitForSelector('.mkgo'); await tap(h, page.locator('.mkgo'));
}
/** an explorer with no secret number is asked for one when there is a connection: not now */
export async function notNow(h) { await h.page.waitForTimeout(150); if (await h.page.locator('#pin-later').count()) await tap(h, h.page.locator('#pin-later')); }
/** the title screen: pick the explorer (on a new device, make one), then the world picker */
export async function play(h, name = 'Sam') {
  const { page } = h;
  await page.waitForSelector('#v-who.on #playbtn');
  const fresh = (await page.locator('#playbtn').getAttribute('data-who')) === '';
  await tap(h, page.locator('#playbtn'));
  if (fresh) await makeExplorer(h, name);
  await page.waitForSelector('#v-field.on');
  if (!h.keepPin) await notNow(h);
  await toMap(h);
}
/** his face in the top bar opens the quick outfit sheet; Me is one tap on from there */
export async function toMe(h) {
  const { page } = h;
  await tap(h, page.locator('#mebtn'));
  await page.waitForSelector('#sheet.on #q-me');
  await tap(h, page.locator('#q-me'));
  await page.waitForSelector('#v-me.on #me .mecard');
}
export async function setName(h, name) {
  const { page } = h;
  await toMe(h);
  await tap(h, page.locator('#namebtn'));
  await page.fill('#n-name', name);
  await tap(h, page.locator('#n-ok'));
  await tap(h, page.locator('.tab[data-v=field]'));
}
export async function toMap(h) {
  const { page } = h;
  if (await page.locator('#v-field.on #play:not([hidden]) #tomap').count()) await tap(h, page.locator('#tomap'));
  await page.waitForSelector('#v-field.on #map:not([hidden]) .region');
}
/** make another explorer from the title screen (reached from Me, Switch explorer) */
export async function newExplorer(h, name) {
  const { page } = h;
  if (await page.locator('#whonew').count()) await tap(h, page.locator('#whonew'));
  await makeExplorer(h, name);
  await page.waitForSelector('#v-field.on');
  await toMap(h);
}
/** from the map into a place */
export async function go(h, place) {
  await tap(h, h.page.locator(`#map [data-go=${place}]`));
  await h.page.waitForSelector('#field .site');
}
export const tap = (h, el) => h.vp.touch ? el.tap() : el.click();
export async function tapAt(h, x, y) { if (h.vp.touch) await h.page.touchscreen.tap(x, y); else await h.page.mouse.click(x, y); }

const visible = async (page, sel) => (await page.locator(sel).count()) > 0 && await page.locator(sel).first().isVisible();

/** Turn one thing over and try to catch what is under it. Returns after the haul sheet opens. */
export async function flipAndCatch(h, { want = 9 } = {}) {
  const { page } = h;
  const site = page.locator('#field .site:not(.spent):not(.flipped)').first();
  await tap(h, site);
  await page.waitForSelector('#closeup:not([hidden]) .crit');
  await page.waitForTimeout(380);                 // let the zoom-in settle
  for (let i = 0; i < 16; i++) {
    if (await visible(page, '#sheet.on')) break;
    const c = page.locator('#closeup .crit:not(.gone)').first();
    if (!(await c.count())) break;
    const b = await c.boundingBox().catch(() => null);
    if (b) await tapAt(h, b.x + b.width / 2, b.y + b.height / 2);
    await page.waitForTimeout(500);
    if ((await page.locator('#closeup .crit.gone').count()) >= want) break;
  }
  if (!(await visible(page, '#sheet.on'))) {
    if (await visible(page, '#leave')) await tap(h, page.locator('#leave'));
  }
  await page.waitForSelector('#sheet.on #ok', { timeout: 15000 });
  return await page.locator('#sheet .haul > div').count();
}

/** Work through the naming queue. choose(i) -> 'pin' | 'release'. Returns names of what was named. */
export async function nameAll(h, choose = () => 'pin') {
  const { page } = h, named = [];
  for (let n = 0; n < 12; n++) {
    await page.waitForFunction(() => {
      const on = document.querySelector('#sheet.on');
      return !on || document.querySelector('#sheet .opt') || document.querySelector('#letgo') || document.querySelector('#sheet #ok');
    });
    if (!(await visible(page, '#sheet.on'))) break;
    if (!(await visible(page, '#sheet .opt')) && !(await visible(page, '#letgo'))) break;      // some other sheet: not ours to answer
    for (let k = 0; k < 6 && !(await visible(page, '#letgo')); k++) {
      const opt = page.locator('#sheet .opt:not(:disabled)').first();
      if (!(await opt.count())) break;
      await tap(h, opt);
      await page.waitForTimeout(520);             // a wrong answer repaints after 420 ms
    }
    await page.waitForSelector('#letgo');
    named.push((await page.locator('#card .tc-top b, #card h3').first().innerText()).trim());
    const wantPin = choose(n) === 'pin' && await visible(page, '#pinit');
    await tap(h, page.locator(wantPin ? '#pinit' : '#letgo'));
    await page.waitForTimeout(120);
  }
  return named;
}

/** One whole turn: flip, catch, look, name. Retries on an empty haul. */
export async function playRound(h, choose) {
  const { page } = h;
  for (let attempt = 0; attempt < 5; attempt++) {
    const got = await flipAndCatch(h);
    await tap(h, page.locator('#sheet #ok'));
    if (got) return await nameAll(h, choose);
    await page.waitForSelector('#field .site:not(.spent)');
  }
  throw new Error('caught nothing in five flips');
}

export const readSave = page => page.evaluate(() => JSON.parse(localStorage.getItem('creek-catcher-v2') || 'null'));
export const shot = async (h, name) => {
  const { mkdirSync } = await import('node:fs');
  mkdirSync(SHOTS, { recursive: true });
  await h.page.screenshot({ path: path.join(SHOTS, `${h.vp.name}-${name}.png`) });
};
/** pin a specimen the way he does: the first tap picks it up, the next pushes the pin in */
export async function pinFirst(h) {
  const { page } = h;
  for (let i = 0; i < 2 && !(await page.locator('#foam .spec.pinned').count()); i++) {
    await tap(h, page.locator('#foam .spec').first()); await page.waitForTimeout(150);
  }
}

/** every mounted piece in the museum, as [id, left, top]: visits each world's cases (and the fish wall) in turn */
export async function allSpecs(h) {
  const { page } = h, out = [], grab = async () => out.push(...await page.evaluate(() => [...document.querySelectorAll('#foam .spec')].map(e => [e.dataset.id, parseFloat(e.style.left), parseFloat(e.style.top)])));
  for (const w of await page.locator('.ctab').evaluateAll(n => n.map(x => x.dataset.c))) {
    await tap(h, page.locator(`.ctab[data-c="${w}"]`));
    const ks = await page.locator('.cchip').evaluateAll(n => n.map(x => x.dataset.k));
    if (!ks.length) await grab();
    for (const k of ks) { await tap(h, page.locator(`.cchip[data-k="${k}"]`)); await grab(); }
  }
  return out;
}
