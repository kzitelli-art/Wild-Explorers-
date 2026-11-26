// One-time extraction of data and art from build `e` (tag v0-single-file).
// Kept for the record; not part of the build.
import { execSync } from 'node:child_process';
import fs from 'node:fs';
const html = execSync('git show v0-single-file:index.html', { maxBuffer: 1e8 }).toString();
const L = html.split('\n');
const code = L.slice(374, 955).join('\n');          // ART .. SITES
const { ART, SPECIES, CLUES, SITES } = new Function(code + ';return{ART,SPECIES,CLUES,SITES}')();

export const IDMAP = { pillbug:'pill-bug', sowbug:'sowbug', springtail:'springtail', slug:'slug', snail:'snail',
  worm:'earthworm', millipede:'millipede', centipede:'centipede', harvestman:'harvestman', spider:'wolf-spider',
  pseudo:'pseudoscorpion', bess:'bess-beetle', stag:'stag-beetle', borer:'broad-necked-root-borer',
  click:'click-beetle', ground:'ground-beetle', rove:'rove-beetle', carrion:'american-carrion-beetle',
  woodroach:'wood-cockroach', termite:'termite', ant:'black-carpenter-ant', camel:'camel-cricket',
  grub:'beetle-grub', salamander:'redback-salamander', hercules:'eastern-hercules-beetle',
  elephantstag:'elephant-stag-beetle', eyedclick:'eyed-click-beetle', searcher:'fiery-searcher', glowworm:'glowworm-beetle' };

const artKey = fn => Object.keys(ART).find(k => ART[k] === fn);
const byName = Object.fromEntries(SPECIES.map(s => [s.name.toLowerCase(), IDMAP[s.id]]));
const writeArt = (key, name) => {
  let svg = ART[key](1).replace('<svg class="art"', '<svg xmlns="http://www.w3.org/2000/svg"');
  // gradient ids are namespaced per file so two creatures inline on one page cannot collide
  svg = svg.replace(/id="([\w-]+)"/g, `id="${name}-$1"`).replace(/url\(#([\w-]+)\)/g, `url(#${name}-$1)`);
  fs.writeFileSync(`art/${name}.svg`, svg.replace(/\n\s*/g, '\n') + '\n');
};
const out = SPECIES.map(s => {
  if (!IDMAP[s.id]) throw new Error('no id for ' + s.id);
  const id = IDMAP[s.id];
  writeArt(artKey(s.art), id);
  if (s.curled) writeArt(artKey(s.curled), id + '-curled');
  const who = s.confuse && byName[s.confuse.who.toLowerCase()];
  return { id, legacyId: s.id, name: s.name, sci: s.sci, rank: s.rank, mount: s.mount, mm: s.mm,
    ...(s.rare ? { rare: true } : {}),
    move: { dash: s.dash, startle: s.startle, jitter: s.jitter, burst: s.burst, curl: s.curl, size: s.size },
    ...(s.curled ? { curledArt: id + '-curled' } : {}),
    quick: s.quick, fact: s.fact, more: s.more,
    ...(s.confuse ? { confuse: who ? { who, how: s.confuse.how } : { name: s.confuse.who, how: s.confuse.how } } : {}),
    clues: CLUES[s.id], sources: [] };
});
fs.writeFileSync('data/species/forest.json', JSON.stringify(out, null, 1) + '\n');
const sites = Object.fromEntries(Object.entries(SITES).map(([k, v]) =>
  [k, { name: v.name, verb: v.verb, n: v.n, pool: Object.fromEntries(Object.entries(v.pool).map(([id, w]) => [IDMAP[id], w])) }]));
fs.writeFileSync('data/habitats/forest.json', JSON.stringify({ id: 'forest', name: 'Forest floor', encounter: 'scatter', sites }, null, 1) + '\n');
console.log(out.length, 'species;', fs.readdirSync('art').length, 'art files');
console.log(out.map(s => `${s.id}|${s.name}|${s.sci}|${s.rank}|${s.mount}|${s.mm}${s.rare ? '|rare' : ''}|${s.confuse ? (s.confuse.who || 'EXT:' + s.confuse.name) : '-'}`).join('\n'));
