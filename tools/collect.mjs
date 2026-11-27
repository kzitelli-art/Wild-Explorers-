// Gathers everything under data/ and art/ into the one object the game ships with.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const readJson = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const jsonIn = dir => fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort().map(f => [f.replace(/\.json$/, ''), readJson(path.join(dir, f))]) : [];

/** the same drawing in fewer bytes: numbers to 2 decimals, no comments, no needless spaces */
export function slim(body) {
  return body.replace(/<!--[\s\S]*?-->/g, '')
    .replace(/-?\d*\.\d{3,}/g, n => String(+(+n).toFixed(2)).replace(/^(-?)0\./, '$1.'))
    .replace(/\s+/g, ' ').replace(/> </g, '><').replace(/\s*([,])\s*/g, '$1').replace(/ \/>/g, '/>').trim();
}
export function parseArt(svg, name = '') {
  const head = svg.match(/<svg\b([^>]*)>/);
  if (!head) throw new Error(`art/${name}: no <svg> element`);
  const attr = k => (head[1].match(new RegExp(`\\b${k}="([^"]+)"`)) || [])[1];
  const vb = attr('viewBox'), w = +attr('width'), h = +attr('height');
  if (!vb || !(w > 0) || !(h > 0)) throw new Error(`art/${name}: needs width, height and viewBox`);
  const body = slim(svg.slice(head.index + head[0].length, svg.lastIndexOf('</svg>')));
  return { w, h, vb, body };
}

export function collect(root = ROOT) {
  // forest first so the original 29 keep their order in the guide; the rest follow by file name
  const files = jsonIn(path.join(root, 'data/species')).sort(([a], [b]) => (!a.startsWith('forest')) - (!b.startsWith('forest')) || a.localeCompare(b));
  // data/species/<habitat>.json, and any <habitat>.<more>.json beside it, belong to that habitat
  const species = files.flatMap(([file, list]) => list.map(s => ({ ...s, habitat: file.split('.')[0] })));
  const habitats = Object.fromEntries(jsonIn(path.join(root, 'data/habitats')).map(([, h]) => [h.id, h]));
  const regions = jsonIn(path.join(root, 'data/regions')).map(([, r]) => r).sort((a, b) => a.order - b.order);
  const research = readJson(path.join(root, 'data/research.json'));
  const { _about, ...wardrobe } = readJson(path.join(root, 'data/wardrobe.json'));
  const merits = readJson(path.join(root, 'data/merits.json')).merits;
  const master = readJson(path.join(root, 'data/master-list.json')).species;
  const opt = f => fs.existsSync(path.join(root, f)) ? readJson(path.join(root, f)) : [];
  const lifecycles = opt('data/lifecycles.json'), missions = opt('data/missions.json');
  const art = {};
  for (const f of fs.readdirSync(path.join(root, 'art')).filter(f => f.endsWith('.svg')).sort())
    art[f.replace(/\.svg$/, '')] = parseArt(fs.readFileSync(path.join(root, 'art', f), 'utf8'), f);
  return { species, habitats, regions, research, master, art, wardrobe, merits, lifecycles, missions };
}

/** what actually ships: the master list and file bookkeeping stay out of the page */
export function shipped(d) {
  return { species: d.species.map(({ sources, notes, verified, checked, ...s }) => s), habitats: d.habitats, regions: d.regions.map(({ sources, ...r }) => r), research: d.research, art: d.art, wardrobe: d.wardrobe, merits: d.merits, lifecycles: d.lifecycles || [], missions: d.missions || [] };
}
