/* ============ A PICTURE OF HIS CASE ============
   One button in the museum draws the case he arranged as a picture, from
   the saved positions (not a screenshot, so the whole case fits, whatever
   part he is looking at). He can keep it in Photos or send it to family.
   Nothing is stored and nothing leaves the iPad unless he shares it. */
import { byId, art, artFit, inForm, REGIONS } from './data.js';
import { S, player } from './state.js';
import { esc } from './ui.js';
import { mastered } from './research.js';

const dims = svg => [+(svg.match(/width="([\d.]+)"/) || [])[1] || 60, +(svg.match(/height="([\d.]+)"/) || [])[1] || 60];
const SANS = `font-family="-apple-system,'Helvetica Neue',Arial,sans-serif"`;
const inches = mm => { const v = Math.round(mm / 25.4 * 2) / 2; return (v % 1 ? Math.floor(v) + '½' : v) + ' in'; };
/** the page's own typewriter and handwriting fonts, so the picture's labels look like the case */
const fontCss = () => { let css = ''; for (const sh of document.styleSheets) { let rules; try { rules = sh.cssRules; } catch (e) { continue; }
  for (const r of rules) if (r.type === 5 && /Special Elite|Caveat/.test(r.cssText)) css += r.cssText; } return css; };
const xml = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** the whole case as one SVG string, or null when it is empty */
export function caseSvg(caseId, caseOf) {
  const shown = S.placed.filter(p => byId(p.id) && caseOf(p.id) === caseId && isFinite(p.x) && isFinite(p.y) && p.x != null);
  if (!shown.length) return null;
  const fish = caseId === 'fish', who = player();
  const TW = "font-family=\"'Special Elite',monospace\"", HAND = "font-family=\"Caveat,cursive\"";
  const items = shown.map(p => {
    const s = inForm(byId(p.id), p.morph), sc = p.mul || 1, rec = S.found[p.id] || {};
    const svg = fish ? artFit(s, Math.round(Math.max(96, Math.min(230, 70 + (p.mm || s.mm) * .28))))
      : art(s, sc * (p.pinned && p.released ? .68 : p.pinned && s.mount === 'jar' ? .75 : 1));
    const [w, h] = dims(svg);
    // what goes under it, as in the case: a typed label for a pinned piece, a brass plate for a fish
    let lines = [];
    if (fish) lines = [{ t: s.name.toUpperCase() + ' · ' + inches(p.mm || s.mm), f: TW, z: 11, c: '#3a2c10' }];
    else if (p.pinned) {
      lines = [{ t: (mastered(s) ? '★ ' : '') + s.name.toUpperCase(), f: TW, z: 11, c: '#1f2942' },
        { t: rec.state === 'studied' ? s.sci : '— not yet studied —', f: TW, z: 10, c: '#1f2942', o: .8, it: rec.state === 'studied' },
        { t: `${p.mm || s.mm} mm · ${rec.place || ''}`, f: TW, z: 11, c: '#1f2942', o: .7 },
        { t: `Found by ${who || 'me'}`, f: HAND, z: 15, c: '#33452a', bold: 1 }];
      if (rec.wild) lines.push({ t: `WILD FIND — ${rec.wild.place || 'outside'}`, f: SANS, z: 9, c: '#2f5122', bold: 1 });
      if (rec.physical) lines.push({ t: 'REAL SPECIMEN ✓', f: SANS, z: 9, c: '#7a4a12', bold: 1 });
    }
    const lw = lines.length ? Math.max(...lines.map(l => l.t.length * l.z * (l.f === HAND ? .4 : l.f === SANS ? .62 : .54))) + 14 : 0;
    const lh = lines.reduce((a, l) => a + l.z * 1.35, 0) + (lines.length ? 10 : 0);
    const top = h / 2 + (fish ? 8 : 10) + (p.pinned && !fish && (p.released || s.mount === 'jar') ? 22 : 0);
    return { p, s, rec, svg, w, h, lines, lw, lh, top, r: Math.max(Math.hypot(w, h) / 2, lw / 2, top + lh) + 6 };
  });
  const minX = Math.min(...items.map(i => i.p.x - i.r)), maxX = Math.max(...items.map(i => i.p.x + i.r));
  const minY = Math.min(...items.map(i => i.p.y - i.r)), maxY = Math.max(...items.map(i => i.p.y + i.r));
  const M = 40, TOP = 96, W = Math.max(520, Math.round(maxX - minX + M * 2)), H = Math.round(maxY - minY + M * 2 + TOP + 30);
  const ox = M - minX + (W - (maxX - minX + M * 2)) / 2, oy = M + TOP - minY;
  const region = (REGIONS.find(r => r.id === caseId) || {}).name || 'Fish';
  const title = `${who || 'My'}${who ? "'s" : ''} ${fish ? 'fish wall' : region + ' case'}`;
  const when = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
  const font = SANS;
  const body = items.map(({ p, s, svg, w, h, lines, lw, lh, top }) => {
    const inner = svg.replace('<svg ', `<svg x="${(-w / 2).toFixed(1)}" y="${(-h / 2).toFixed(1)}" `);
    let mount = '';
    if (fish) mount = `<rect x="${(-w / 2 - 14).toFixed(1)}" y="${(-h / 2 - 14).toFixed(1)}" width="${(w + 28).toFixed(1)}" height="${(h + 28 + lh).toFixed(1)}" rx="10" fill="#8a5a34" stroke="#5a3a1f" stroke-width="2"/>`;
    else if (p.pinned && p.released) mount = `<rect x="${(-w / 2 - 8).toFixed(1)}" y="${(-h / 2 - 8).toFixed(1)}" width="${(w + 16).toFixed(1)}" height="${(h + 30).toFixed(1)}" fill="#fbf6e9" stroke="rgba(120,100,70,.3)" transform="rotate(-1.2)"/><text y="${(h / 2 + 15).toFixed(1)}" text-anchor="middle" ${TW} font-size="10" fill="#4a4437">PUT BACK · ${xml(((S.found[p.id] || {}).place || '').split(',')[0] || 'ALIVE')}</text>`;
    else if (p.pinned && s.mount === 'jar') mount = `<rect x="${(-w / 2 - 8).toFixed(1)}" y="${(-h / 2 - 8).toFixed(1)}" width="${(w + 16).toFixed(1)}" height="${(h + 30).toFixed(1)}" rx="5" fill="rgba(200,218,218,.55)" stroke="rgba(140,165,165,.6)"/><text y="${(h / 2 + 15).toFixed(1)}" text-anchor="middle" ${TW} font-size="10" fill="#4a4437">SPECIMEN JAR</text>`;
    const pin = p.pinned && !fish && s.mount === 'pin' && !p.released ? `<circle r="5.5" fill="#9aa3ad" stroke="#4d555e" stroke-width="1.2"/><circle cx="-1.6" cy="-1.8" r="1.8" fill="#fff" opacity=".85"/>` : '';
    let label = '';
    if (lines.length) {
      let y = top + 4;
      const txt = lines.map(l => { y += l.z * 1.3; return `<text y="${y.toFixed(1)}" text-anchor="middle" ${l.f} font-size="${l.z}"${l.bold ? ' font-weight="700"' : ''}${l.it ? ' font-style="italic"' : ''} fill="${l.c}"${l.o ? ` opacity="${l.o}"` : ''}>${xml(l.t)}</text>`; }).join('');
      label = fish ? `<rect x="${(-lw / 2).toFixed(1)}" y="${top.toFixed(1)}" width="${lw.toFixed(1)}" height="${lh.toFixed(1)}" rx="3" fill="#d9b45a" stroke="#8a6a20"/>${txt}`
        : `<rect x="${(-lw / 2).toFixed(1)}" y="${top.toFixed(1)}" width="${lw.toFixed(1)}" height="${lh.toFixed(1)}" fill="#fbf6e9" stroke="${mastered(s) ? '#a8842c' : 'rgba(120,100,70,.4)'}" filter="url(#snapsh)"/>${txt}`;
    }
    return `<g transform="translate(${(p.x + ox).toFixed(1)} ${(p.y + oy).toFixed(1)}) rotate(${p.rot || 0})">${mount}<g filter="url(#snapsh)">${inner}</g>${pin}${label}</g>`;
  }).join('');
  return { w: W, h: H, title, svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs><style>${fontCss()}</style><filter id="snapsh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="2" dy="4" stdDeviation="2.5" flood-color="#46372a" flood-opacity=".35"/></filter><radialGradient id="snapfoam" cx=".3" cy="0" r="1.2"><stop offset="0" stop-color="${fish ? '#6b4a30' : '#fbf9f3'}"/><stop offset=".5" stop-color="${fish ? '#5a3c26' : '#efe6d2'}"/><stop offset="1" stop-color="${fish ? '#3f2a1a' : '#ddd0b4'}"/></radialGradient></defs>
  <rect width="${W}" height="${H}" fill="#4a3424"/><rect x="10" y="10" width="${W - 20}" height="${H - 20}" rx="10" fill="url(#snapfoam)"/>
  <text x="${W / 2}" y="58" text-anchor="middle" ${font} font-size="30" font-weight="800" fill="${fish ? '#f6ecd6' : '#3a2c20'}">${xml(title)}</text>
  <text x="${W / 2}" y="84" text-anchor="middle" ${font} font-size="15" fill="${fish ? '#d9c9a8' : '#7a6a55'}">${shown.length} ${shown.length === 1 ? 'animal' : 'animals'} &#183; ${xml(when)}</text>
  ${body}
  <text x="${W - 24}" y="${H - 22}" text-anchor="end" ${font} font-size="13" fill="${fish ? '#d9c9a8' : '#9a8a72'}">Wild Explorers</text></svg>` };
}

/** draw it to a PNG (at most 4096 px on a side, so an iPad can hold it) */
async function toPng(c) {
  const k = Math.min(2, 4096 / Math.max(c.w, c.h));
  const img = new Image(); img.src = URL.createObjectURL(new Blob([c.svg], { type: 'image/svg+xml' }));
  try { await img.decode(); } finally { setTimeout(() => URL.revokeObjectURL(img.src), 1000); }
  const cv = document.createElement('canvas'); cv.width = Math.round(c.w * k); cv.height = Math.round(c.h * k);
  cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
  return new Promise((ok, no) => cv.toBlob(b => b ? ok(b) : no(new Error('no picture')), 'image/png'));
}

/** make the picture and show it, with a way to keep or send it */
export async function snapCase(caseId, caseOf) {
  const c = caseSvg(caseId, caseOf);
  const z = document.createElement('div'); z.className = 'snapview'; z.setAttribute('role', 'dialog'); z.setAttribute('aria-label', 'A picture of your case');
  z.innerHTML = c ? '<p class="snapwait">Taking the picture…</p>' : '<p>Put some animals in this case first.</p><button class="snapclose">Close</button>';
  document.body.appendChild(z);
  const close = () => { z.remove(); if (url) URL.revokeObjectURL(url); };
  let url = null;
  z.addEventListener('click', e => { if (e.target === z || e.target.closest('.snapclose')) close(); });
  if (!c) return;
  let blob;
  try { blob = await toPng(c); } catch (e) { z.innerHTML = '<p>The picture did not work this time.</p><button class="snapclose">Close</button>'; return; }
  if (!z.isConnected) return;
  url = URL.createObjectURL(blob);
  const name = c.title.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase() + '.png';
  const file = new File([blob], name, { type: 'image/png' });
  const canShare = !!(navigator.canShare && navigator.canShare({ files: [file] }));
  z.innerHTML = `<img class="snapimg" src="${url}" alt="${esc(c.title)}">
   <p class="snaphint">${canShare ? 'Share it, or press and hold the picture to save it.' : 'Press and hold the picture to save it.'}</p>
   <div class="snapbtns">${canShare ? '<button class="snapshare">Share</button>' : `<a class="snapdl" href="${url}" download="${name}">Download</a>`}<button class="snapclose ghost">Close</button></div>`;
  const sh = z.querySelector('.snapshare');
  if (sh) sh.onclick = () => navigator.share({ files: [file], title: c.title }).catch(() => {});
}
