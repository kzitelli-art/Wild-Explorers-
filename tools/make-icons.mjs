// Draws the app icon from the bess beetle art. Run once: node tools/make-icons.mjs
// Needs Playwright; the PNGs it writes to static/ are committed, so the build does not.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { ROOT, parseArt } from './collect.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const a = parseArt(fs.readFileSync(ROOT + '/art/bess-beetle.svg', 'utf8'));
const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
 <defs><radialGradient id="b" cx="50%" cy="38%" r="75%"><stop offset="0" stop-color="#8a6f49"/><stop offset=".6" stop-color="#5b4830"/><stop offset="1" stop-color="#33281a"/></radialGradient></defs>
 <rect width="512" height="512" fill="url(#b)"/>
 <ellipse cx="256" cy="262" rx="150" ry="150" fill="#f2efe6" opacity=".93"/>
 <svg x="186" y="116" width="140" height="292" viewBox="${a.vb}">${a.body}</svg>
 <circle cx="256" cy="262" r="150" fill="none" stroke="#a8842c" stroke-width="10"/></svg>`;
const b = await chromium.launch();
for (const n of [180, 192, 512]) {
  const p = await b.newPage({ viewport: { width: n, height: n } });
  await p.setContent(`<body style="margin:0">${icon.replace('<svg ', `<svg width="${n}" height="${n}" `)}</body>`);
  await p.screenshot({ path: `${ROOT}/static/icon-${n}.png` });
  await p.close();
}
await b.close();
console.log('icons written');
