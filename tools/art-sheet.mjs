// Renders drawings for review: each at game sizes on the forest floor, the
// museum foam and a badge, plus one large. Usage:
//   node tools/art-sheet.mjs out.png id [id ...]     (or "all", or a habitat name such as "creek")
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { ROOT, parseArt } from './collect.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, ...args] = process.argv.slice(2);
if (!out || !args.length) { console.error('usage: node tools/art-sheet.mjs out.png id [id ...] | all | <habitat>'); process.exit(1); }
const files = fs.readdirSync(path.join(ROOT, 'data/species')).filter(f => f.endsWith('.json'));
const byHab = Object.fromEntries(files.map(f => [f.replace('.json', ''), JSON.parse(fs.readFileSync(path.join(ROOT, 'data/species', f), 'utf8')).flatMap(s => [s.id, s.curledArt].filter(Boolean))]));
let ids = args.flatMap(a => a === 'all' ? fs.readdirSync(path.join(ROOT, 'art')).map(f => f.replace('.svg', '')) : byHab[a] || [a]);
const svgAt = (id, scale) => { const a = parseArt(fs.readFileSync(path.join(ROOT, 'art', id + '.svg'), 'utf8'), id);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${a.w * scale}" height="${a.h * scale}" viewBox="${a.vb}">${a.body}</svg>`; };
const fit = (id, px) => { const a = parseArt(fs.readFileSync(path.join(ROOT, 'art', id + '.svg'), 'utf8'), id); return svgAt(id, px / Math.max(a.w, a.h)); };
const rows = ids.map(id => `<div class="row"><div class="name">${id}</div>
  <div class="cell floor">${svgAt(id, 1.2)}</div><div class="cell floor">${svgAt(id, .7)}</div>
  <div class="cell foam">${svgAt(id, 1)}</div><div class="cell badge"><div>${fit(id, 30)}</div></div>
  <div class="cell big">${fit(id, 260)}</div></div>`).join('');
const html = `<style>body{margin:0;background:#211b14;font:13px sans-serif;color:#eee}.row{display:flex;align-items:center;gap:10px;padding:8px 10px;border-bottom:1px solid #333}
 .name{width:150px}.cell{display:grid;place-items:center;min-width:90px;min-height:90px;padding:6px;border-radius:8px}
 .floor{background:radial-gradient(#8a6f49,#5f4a30)}.foam{background:#f2efe6}.big{background:#f2efe6;min-width:280px;min-height:280px}
 .badge div{width:44px;height:44px;border-radius:50%;background:#f2efe6;border:2px solid #b9743c;display:grid;place-items:center}</style>${rows}`;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1000, height: 400 } });
await p.setContent(html); await p.screenshot({ path: out, fullPage: true }); await b.close();
console.log('wrote', out, ids.length, 'drawings');
