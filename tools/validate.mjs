// Checks the data before every build. A new creature is data plus art, so
// this is where a mistake in either gets caught. Run: npm run validate
import { collect } from './collect.mjs';
import { COVERS } from '../src/js/covers.js';
import { fileURLToPath } from 'node:url';

const MOUNTS = ['pin', 'jar', 'photo'], QUICK = ['Group', 'Eats', 'Job', 'Young'];
const MOVE = { dash: 'number', startle: 'number', jitter: 'number', burst: 'boolean', curl: 'boolean', size: 'number' };
const ENCOUNTERS = ['scatter', 'drift', 'fish'], BAITS = ['worm', 'minnow', 'fly', 'spinner'], DRIFTS = ['tumble', 'cling', 'burst', 'dart', 'skate', 'whirl', 'flutter'];
const isStr = v => typeof v === 'string' && v.trim().length > 0;

export function validate(d, { needSources = true } = {}) {
  const errors = [], warnings = [];
  const err = (who, m) => errors.push(`${who}: ${m}`), warn = (who, m) => warnings.push(`${who}: ${m}`);
  const ids = new Set(), legacy = new Set(), master = new Set(d.master.map(m => m.id));
  if (master.size !== d.master.length) err('master-list', 'duplicate ids');

  const pooled = new Set(), siteKeys = new Set();
  for (const h of Object.values(d.habitats)) {
    const who = `habitat ${h.id}`;
    if (!isStr(h.name)) err(who, 'needs a name');
    if (!ENCOUNTERS.includes(h.encounter)) err(who, `encounter must be one of ${ENCOUNTERS}`);
    if (!(d.regions || []).some(r => r.id === h.region && r.habitats.includes(h.id))) err(who, `is not listed by a region (region "${h.region}")`);
    if (h.unlock && !h.kit) err(who, 'a place that has to be earned needs a kit item');
    for (const [k, s] of Object.entries(h.sites || {})) {
      const sw = `${who} site ${k}`;
      if (siteKeys.has(k)) err(sw, 'site keys must be unique across all habitats (they are stored in saves)');
      siteKeys.add(k);
      if (!isStr(s.name) || !isStr(s.verb)) err(sw, 'needs name and verb');
      if (!Array.isArray(s.n) || s.n.length !== 2 || !(s.n[0] >= 1) || !(s.n[1] >= s.n[0])) err(sw, 'n must be [min,max]');
      if (!COVERS[s.cover]) err(sw, `unknown cover drawing "${s.cover}"`);
      const pool = Object.entries(s.pool || {});
      if (!pool.length) err(sw, 'empty pool');
      for (const [id, w] of pool) { pooled.add(id); if (!(Number.isInteger(w) && w >= 1)) err(sw, `weight for ${id} must be a whole number`); }
    }
    if (!Object.keys(h.sites || {}).length) err(who, 'has no sites');
  }

  const CALL_KINDS = ['chirp', 'trill', 'peep', 'croak', 'twang', 'buzz', 'rasp', 'whistle', 'click'];
  for (const s of d.species) {
    const who = `species ${s.id || '(no id)'}`;
    if (!isStr(s.id) || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s.id)) err(who, 'id must be lowercase-hyphenated');
    if (ids.has(s.id)) err(who, 'duplicate id'); ids.add(s.id);
    if (s.legacyId) { if (legacy.has(s.legacyId)) err(who, 'duplicate legacyId'); legacy.add(s.legacyId); }
    for (const k of ['name', 'sci', 'rank', 'fact']) if (!isStr(s[k])) err(who, `missing ${k}`);
    if (!MOUNTS.includes(s.mount)) err(who, `mount must be one of ${MOUNTS}`);
    if (!(s.mm > 0)) err(who, 'mm must be a positive length');
    if (s.call !== undefined) {                                        // what it sounds like (trail.js plays it; the card says it)
      const c = s.call;
      if (!c || !CALL_KINDS.includes(c.kind)) err(who, `call.kind must be one of ${CALL_KINDS}`);
      else { if (!isStr(c.words) || c.words.length > 90) err(who, 'call.words: one short sentence'); if (!isStr(c.source) || !/^https?:\/\//.test(c.source)) err(who, 'call.source must be a URL'); }
    }
    for (const [k, t] of Object.entries(MOVE)) if (typeof (s.move || {})[k] !== t) err(who, `move.${k} must be a ${t}`);
    for (const k of QUICK) if (!isStr((s.quick || {})[k])) err(who, `quick.${k} missing`);
    if (!Array.isArray(s.more) || s.more.length < 2 || !s.more.every(isStr)) err(who, 'needs at least two "more" facts');
    if (!Array.isArray(s.clues) || s.clues.length !== 4 || !s.clues.every(isStr)) err(who, 'needs exactly four clues');
    if (!d.art[s.art || s.id]) err(who, `no drawing art/${s.art || s.id}.svg`);
    if (s.curledArt && !d.art[s.curledArt]) err(who, `no drawing art/${s.curledArt}.svg`);
    if (s.move && s.move.curl && s.curledArt === undefined && s.id === 'pill-bug') err(who, 'pill bug lost its curled drawing');
    if (!pooled.has(s.id)) err(who, 'is in no spawn pool, so it can never be found');
    if (s.confuse) {
      if (!isStr(s.confuse.how)) err(who, 'confuse.how missing');
      if (s.confuse.who ? !d.species.some(x => x.id === s.confuse.who) : !isStr(s.confuse.name)) err(who, `confuse.who "${s.confuse.who}" does not resolve`);
    }
    const hab = d.habitats[s.habitat];
    if (!hab) err(who, `file data/species/${s.habitat}.json has no matching habitat`);
    else if (hab.region === 'chestnut-ridge' && !master.has(s.id)) err(who, 'is not in data/master-list.json');
    if (hab && hab.encounter === 'drift' && !(s.drift && DRIFTS.includes(s.drift.style))) err(who, `a creek animal needs drift.style, one of ${DRIFTS}`);
    if (hab && hab.encounter === 'fish') { const f = s.fish || {};
      if (!(f.fight >= .5 && f.fight <= 2)) err(who, 'a fish needs fish.fight between 0.5 and 2');
      if (!f.bait || !Object.keys(f.bait).every(b => BAITS.includes(b) && f.bait[b] > 0)) err(who, `fish.bait must map bait (${BAITS}) to a number above 0`);
      if (!(s.lengthIn && s.lengthIn.length === 2 && s.lengthIn[0] > 0 && s.lengthIn[1] >= s.lengthIn[0])) err(who, 'a fish needs lengthIn [smallest, biggest] in inches'); }
    if (s.tier != null && !['legendary'].includes(s.tier)) err(who, 'tier, if given, must be "legendary" (the other tiers come from the data)');
    if (s.water != null && !['sensitive', 'moderate', 'tolerant'].includes(s.water)) err(who, 'water must be sensitive, moderate, tolerant or null');
    const urls = Array.isArray(s.sources) ? s.sources : [];
    if (!urls.every(u => /^https?:\/\/\S+$/.test(u))) err(who, 'sources must be URLs');
    if (!urls.length) (needSources ? err : warn)(who, 'has no sources: every fact needs one');
    const text = [s.fact, ...(s.more || []), ...(s.clues || []), s.confuse && s.confuse.how, ...Object.values(s.quick || {})].filter(Boolean).join(' ');
    if (/[<>]/.test(text)) err(who, 'text must not contain markup');
  }
  const rids = new Set();
  for (const r of d.regions || []) {
    const who = `region ${r.id}`;
    if (rids.has(r.id)) err(who, 'duplicate id'); rids.add(r.id);
    for (const k of ['name', 'where', 'blurb']) if (!isStr(r[k])) err(who, `missing ${k}`);
    if (!Array.isArray(r.habitats) || !r.habitats.length) err(who, 'needs at least one habitat');
    for (const hid of r.habitats || []) if (!d.habitats[hid]) err(who, `habitat "${hid}" does not exist`);
    if (r.unlock && !r.kit) err(who, 'a region that has to be earned needs a kit item');
    const n = d.species.filter(s => d.habitats[s.habitat] && d.habitats[s.habitat].region === r.id).length;
    if (n > (r.badges || 100)) err(who, `has ${n} species but only ${r.badges || 100} badge slots`);
    // areas: each has its own land habitat in this region; every signpost goes somewhere that exists, and back
    const areas = [{ id: 'home', trail: r.trail || {} }, ...(r.areas || [])], aids = new Set(areas.map(x => x.id));
    for (const ar of r.areas || []) {
      const aw = `${who} area ${ar.id}`;
      if (!isStr(ar.name)) err(aw, 'missing name');
      if (!ar.land || !(r.habitats || []).includes(ar.land)) err(aw, `land "${ar.land}" must be one of this region's habitats`);
      else if (d.habitats[ar.land] && d.habitats[ar.land].encounter !== 'scatter') err(aw, 'land must be a habitat you turn things over in (scatter)');
    }
    for (const ar of areas) for (const l of (ar.trail && ar.trail.links) || []) {
      const aw = `${who} area ${ar.id}`;
      if (!aids.has(l.to)) err(aw, `signpost goes to "${l.to}", which is not an area`);
      if (!['north', 'south', 'east', 'west'].includes(l.edge) || !(l.at > 0 && l.at < 1)) err(aw, 'signpost needs an edge (north, south, east, west) and "at" between 0 and 1');
      const back = areas.find(x => x.id === l.to);
      if (back && !((back.trail && back.trail.links) || []).some(m => m.to === ar.id)) err(aw, `"${l.to}" has no signpost back here`);
    }
  }
  for (const [name, a] of Object.entries(d.art)) {
    const who = `art ${name}.svg`;
    for (const m of a.body.matchAll(/\bid="([^"]+)"/g)) if (!m[1].startsWith(name + '-')) err(who, `id "${m[1]}" must start with "${name}-" so two drawings on one page cannot collide`);
    for (const m of a.body.matchAll(/url\(#([^)]+)\)/g)) if (!a.body.includes(`id="${m[1]}"`)) err(who, `url(#${m[1]}) points at nothing`);
    if (/<(image|text|script|foreignObject|filter)\b|xlink:href|href="http/.test(a.body)) err(who, 'no images, text, scripts, filters or outside links in a drawing');
    const n = (a.body.match(/<[a-zA-Z]/g) || []).length; if (n > 260) err(who, `${n} elements: keep it under 260 so an older iPad can draw a screenful`);
  }
  for (const id of pooled) if (!ids.has(id)) err('pools', `"${id}" is in a spawn pool but is not a species`);
  const RULES = ['badges', 'region', 'n', 'habitat', 'species', 'studied', 'onsight', 'mastered', 'released', 'regions', 'group', 'water', 'rare', 'sites', 'wild', 'physical'];
  const ICONS = ['cup', 'rock', 'beetle', 'spider', 'legs', 'eye', 'book', 'heart', 'drop', 'gem', 'chest', 'tree', 'palm', 'cactus', 'baobab', 'globe', 'star', 'crown', 'boot', 'case'];
  const mids = new Set();
  for (const m of d.merits || []) { const who = `merit ${m.id}`;
    if (!isStr(m.id) || mids.has(m.id)) err(who, 'needs a unique id'); mids.add(m.id);
    if (!isStr(m.name) || !isStr(m.how) || !m.earn) err(who, 'needs name, how and earn');
    if (!ICONS.includes(m.icon)) err(who, `icon must be one of ${ICONS}`);
    if (!/^#[0-9a-f]{6}$/i.test(m.color || '')) err(who, 'color must be #rrggbb');
    for (const k of Object.keys(m.earn || {})) if (!RULES.includes(k)) err(who, `unknown rule "${k}"`);
    if (m.earn && m.earn.region && !(d.regions || []).some(r => r.id === m.earn.region)) err(who, `region "${m.earn.region}" does not exist`);
    if (m.earn && m.earn.group && !d.species.some(s => s.quick.Group.toLowerCase().includes(m.earn.group.toLowerCase()))) err(who, `no animal has group "${m.earn.group}"`); }
  for (const [slot, opts] of Object.entries(d.wardrobe || {})) {
    if (slot === 'colors') continue;
    if (!Array.isArray(opts) || !opts.length || opts[0].earn) err(`wardrobe ${slot}`, 'needs options, and the first must be free');
    for (const o of opts || []) {
      const who = `wardrobe ${slot} "${o.name}"`;
      if (!isStr(o.name)) err(who, 'needs a name');
      if (!o.earn) continue;
      if (!isStr(o.how)) err(who, 'an earned item needs "how" (what to do to earn it)');
      for (const k of Object.keys(o.earn)) if (!RULES.includes(k)) err(who, `unknown rule "${k}"`);
      for (const id of o.earn.species || []) if (!d.species.some(s => s.id === id)) err(who, `species "${id}" does not exist`);
      if (o.earn.region && !(d.regions || []).some(r => r.id === o.earn.region)) err(who, `region "${o.earn.region}" does not exist`);
      if (o.earn.habitat && !d.habitats[o.earn.habitat]) err(who, `habitat "${o.earn.habitat}" does not exist`);
    }
  }
  for (const g of d.research) if (!isStr(g.id) || !isStr(g.text) || !g.test) err('research', 'each goal needs id, text and test');
  return { errors, warnings };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const d = collect();
  const { errors, warnings } = validate(d, { needSources: !process.argv.includes('--allow-unsourced') });
  warnings.forEach(w => console.warn('warning  ' + w));
  errors.forEach(e => console.error('ERROR    ' + e));
  console.log(`${d.species.length} species, ${Object.keys(d.habitats).length} habitats, ${Object.keys(d.art).length} drawings: ${errors.length} errors, ${warnings.length} warnings`);
  process.exit(errors.length ? 1 : 0);
}
