// One-time: turns research/creek.json and research/regions.json into species
// and habitat data files. Kept for the record; edit the data files directly from here on.
import fs from 'node:fs';
const R = JSON.parse(fs.readFileSync('research/regions.json', 'utf8'));
const C = JSON.parse(fs.readFileSync('research/creek.json', 'utf8'));
const w = (f, d) => fs.writeFileSync(f, JSON.stringify(d, null, 1) + '\n');
const SPEED = { slow: [30, 2.2], medium: [60, 1.2], fast: [90, .7], 'very-fast': [112, .45] };
const sizeOf = mm => mm < 8 ? 2 : mm < 20 ? 4 : mm < 45 ? 6 : 8;
const base = (s, extra) => ({ id: s.id, name: s.name, sci: s.sci, rank: s.rank, mount: s.mount, mm: s.mm, ...(s.rare ? { rare: true } : {}), ...extra,
  quick: s.quick, fact: s.fact, more: s.more, ...(s.confuse ? { confuse: s.confuse } : {}), clues: s.clues,
  ...(s.safety && s.safety !== 'safe' ? { safety: s.safety } : {}), ...(s.safetyNote ? { safetyNote: s.safetyNote } : {}),
  ...(s.mount === 'photo' ? { releaseNote: 'A photograph is the right way to keep it.' } : {}),
  sources: s.sources, checked: 'search-extract', ...(s.notes ? { notes: s.notes } : {}) });

const SITES = {
  amazon: { 'rotting-log': ['rotting log', 'Roll it over', 'log', true], 'leaf-litter': ['leaf litter', 'Sweep it aside', 'leaves'], 'buttress-root': ['buttress root', 'Look behind it', 'root'],
    'fallen-fruit': ['fallen fruit', 'Look closer', 'fruit'], 'tree-trunk': ['tree trunk', 'Peel the bark', 'bark'] },
  sonoran: { 'flat-rock': ['flat rock', 'Tip it up', 'stone'], 'dead-cactus': ['dead cactus', 'Lift it', 'cactus', true], 'fallen-branch': ['fallen branch', 'Roll it over', 'log', true],
    'sandy-wash': ['sandy wash', 'Shine the light', 'sand'], burrow: ['burrow mouth', 'Wait beside it', 'burrow'] },
  madagascar: { 'rotting-log': ['rotting log', 'Roll it over', 'log', true], 'leaf-litter': ['leaf litter', 'Sweep it aside', 'leaves'], 'tree-trunk': ['tree trunk', 'Peel the bark', 'bark'],
    'mossy-stone': ['mossy stone', 'Roll it back', 'moss'], 'low-branch': ['low branch', 'Turn the leaves', 'branch', true] },
};
const PREFIX = { amazon: 'amazon', sonoran: 'sonoran', madagascar: 'mada' };
const LOOK = {
  amazon: { name: 'Rainforest floor', bg: ['#4f6b3a', '#2f4a2a', '#16261a'], litter: ['#5b6b2c', '#3f5a2a', '#7a6a3d', '#2f4424', '#8a7444'] },
  sonoran: { name: 'Desert at dusk', bg: ['#b08a5a', '#8a6844', '#4a3626'], litter: ['#c9a878', '#a88860', '#8a7050', '#d8bc90', '#7a6248'] },
  madagascar: { name: 'Island forest', bg: ['#6b7a48', '#4a5a34', '#22301c'], litter: ['#8a5a34', '#6b7a3d', '#a8743c', '#4f5a2b', '#94793f'] },
};
for (const [rid, reg] of Object.entries(R)) {
  const species = reg.species.map(s => { const [dash, startle] = SPEED[s.move.speed] || SPEED.medium;
    return base(s, { move: { dash, startle, jitter: s.move.style === 'erratic' ? 1.2 : s.move.style === 'stop-start' ? .35 : .22, burst: s.move.style === 'stop-start', curl: !!s.move.curl, size: sizeOf(s.mm) } }); });
  w(`data/species/${rid}.json`, species);
  const sites = {};
  for (const [k, [name, verb, cover, wide]] of Object.entries(SITES[rid])) {
    const pool = {}; reg.species.forEach(s => { if ((s.microhabitat || []).includes(k)) pool[s.id] = s.rare ? 1 : 3; });
    sites[`${PREFIX[rid]}-${k}`] = { name, verb, n: [3, 5], pool, cover, ...(wide ? { wide: true } : {}) };
  }
  w(`data/habitats/${rid}.json`, { id: rid, region: rid, name: LOOK[rid].name, encounter: 'scatter', backdrop: { bg: LOOK[rid].bg, litter: LOOK[rid].litter }, sites });
  console.log(rid, Object.entries(sites).map(([k, s]) => k + ':' + Object.keys(s.pool).length).join(' '));
}

// creek: ids follow the master list so the nymph and the adult can become one record in Phase 3
const CID = { 'mayfly-nymph': 'mayfly', 'stonefly-nymph': 'stonefly', 'caddisfly-larva': 'caddisfly', hellgrammite: 'dobsonfly', 'dragonhunter-nymph': 'dragonhunter' };
const DRIFT = { tumble: { speed: 1, sway: .25 }, cling: { speed: .45, sway: .1, hold: 1 }, burst: { speed: 1.25, sway: .9, burst: 1 }, dart: { speed: 1.7, sway: 1.4, burst: 1, hold: .6 },
  skate: { speed: .5, sway: 1.6, burst: 1, surface: 1 }, whirl: { speed: .4, sway: .2, whirl: 1, surface: 1 }, flutter: { speed: .7, sway: 1.1, surface: 1 } };
const cs = C.species.map(s => { const id = CID[s.id] || s.id;
  const conf = s.confuse && s.confuse.who ? { ...s.confuse, who: CID[s.confuse.who] || s.confuse.who } : s.confuse;
  return base({ ...s, id, confuse: conf }, { stage: CID[s.id] ? 'young' : undefined, water: s.water || null,
    move: { dash: 60, startle: 1, jitter: .3, burst: false, curl: false, size: sizeOf(s.mm) }, drift: { style: s.drift, ...DRIFT[s.drift] } }); });
cs.forEach(s => { if (s.stage === undefined) delete s.stage; });
w('data/species/creek.json', cs);
const CS = { 'riffle-rock': ['riffle rock', 'Lift it', 'stone'], 'leaf-pack': ['leaf pack', 'Pull it apart', 'leaves'], 'pool-stone': ['stone in the pool', 'Lift it', 'stone'],
  'bank-roots': ['roots at the bank', 'Shake them', 'root'], surface: ['still water', 'Watch the surface', 'ripple'] };
const csites = {};
for (const [k, [name, verb, cover]] of Object.entries(CS)) { const pool = {};
  C.species.forEach(s => { if ((s.microhabitat || []).includes(k)) pool[CID[s.id] || s.id] = s.rare ? 1 : 3; });
  csites[`creek-${k}`] = { name, verb, n: [4, 6], pool, cover }; }
w('data/habitats/creek.json', { id: 'creek', region: 'chestnut-ridge', name: 'Creek', encounter: 'drift',
  backdrop: { bg: ['#5f8a8a', '#3f6a70', '#22424a'], litter: ['#6b7a70', '#8a8a7a', '#4a5a58', '#9a9480', '#3f4a48'] },
  reading: { program: C.program, why: C.why, sources: C.programSources }, sites: csites });
console.log('creek', Object.entries(csites).map(([k, s]) => k + ':' + Object.keys(s.pool).join(',')).join(' | '));
console.log('WHY', C.why, '|', C.program);
for (const [rid, reg] of Object.entries(R)) console.log(rid, 'BLURB', reg.blurb);
