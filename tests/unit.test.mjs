// Pure logic: save migration, repair, spawn weighting, research goals, the data validator.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ROOT } from '../tools/collect.mjs';
import { collect } from '../tools/collect.mjs';
import { validate } from '../tools/validate.mjs';
import { migrate, normalise, blank, readExport, photoKey, sizeFix, SAVE_VERSION } from '../src/js/save.js';
import { SPECIES, byId, LEGACY_IDS, SITES, HABITATS } from '../src/js/data.js';
import { caseKind, groupKind } from '../src/js/cases.js';
import { weightOf, mastered, RESEARCH } from '../src/js/research.js';
import { pickSpawn, buildPool } from '../src/js/spawn.js';
import { tierOf, TIERS, TIER_ORDER, luck, vigour } from '../src/js/rarity.js';

const V3 = JSON.parse(fs.readFileSync(ROOT + '/tests/fixtures/v3-export.json', 'utf8'));
const clone = x => JSON.parse(JSON.stringify(x));

test('the version 3 fixture is a real build-e export', () => {
  assert.equal(V3.app, 'creek-catcher'); assert.equal(V3.version, 3); assert.equal(V3.data.meta.version, 3);
  assert.ok(V3.data.found.bess && V3.data.placed.length > 10);
});

test('migrate: a version 3 save loads with nothing lost', () => {
  const before = clone(V3.data), s = migrate(V3.data);
  assert.deepEqual(V3.data, before, 'the input is not modified');
  assert.equal(s.meta.version, SAVE_VERSION);
  assert.equal(Object.keys(s.found).length, Object.keys(before.found).length);
  assert.equal(s.placed.length, before.placed.length);
  assert.equal(Object.keys(s.research).length, Object.keys(before.research).length);
  for (const [old, f] of Object.entries(before.found)) {
    const id = LEGACY_IDS[old]; assert.ok(id && byId(id), `${old} maps to a species`);
    assert.equal(s.found[id].state, f.state);
    assert.equal(s.found[id].place, f.place || '');
    assert.deepEqual(s.found[id].wild, f.wild); assert.deepEqual(s.found[id].physical, f.physical);
  }
  before.placed.forEach((p, i) => {            // order, exact position, angle, size, pin state all survive
    const q = s.placed[i];
    assert.equal(q.id, LEGACY_IDS[p.id]);
    for (const k of ['x', 'y', 'rot', 'mul', 'pinned', 'released']) assert.equal(q[k], p[k], `${p.id}.${k}`);
    assert.equal(q.mm, sizeFix(q.id, p.mm), `${p.id}.mm`);      // twelve corrected lengths are re-scaled, the rest untouched
  });
  for (const [old, r] of Object.entries(before.research)) {
    const q = s.research[LEGACY_IDS[old]];
    assert.equal(q.n, r.n); assert.equal(q.best, sizeFix(LEGACY_IDS[old], r.best)); assert.equal(q.onsight, !!r.onsight); assert.deepEqual(q.sites, r.sites);
  }
  assert.equal(s.profile.name, 'Zayn');
  assert.ok(s.profile.places.includes('Mercer County Park, NJ') && s.profile.places.includes('Loyalhanna Creek, PA'));
  assert.ok(mastered(byId('bess-beetle'), s), 'the mastered bess beetle is still mastered');
});

test('the bag: old saves get an empty one, a damaged one is repaired, each supply stops at 99', () => {
  assert.deepEqual(migrate(V3.data).bag, { antivenom: 0, bait: 0, repel: 0 }, 'the version 3 fixture loads with an empty bag');
  assert.deepEqual(blank().bag, { antivenom: 0, bait: 0, repel: 0 });
  assert.deepEqual(normalise({ bag: { antivenom: 5, bait: 120, repel: -3 }, meta: { version: SAVE_VERSION } }).bag, { antivenom: 5, bait: 99, repel: 0 });
  assert.deepEqual(normalise({ bag: { antivenom: 'x', bait: 2.9, extra: 7 }, meta: { version: SAVE_VERSION } }).bag, { antivenom: 0, bait: 2, repel: 0 });
  assert.deepEqual(normalise({ bag: 'junk', meta: { version: SAVE_VERSION } }).bag, { antivenom: 0, bait: 0, repel: 0 });
  const kept = migrate({ ...clone(V3.data), meta: { version: 5 }, bag: { antivenom: 2, bait: 1, repel: 4 } });
  assert.deepEqual(kept.bag, { antivenom: 2, bait: 1, repel: 4 }, 'a bag in the save is kept');
  assert.deepEqual(normalise(kept), kept);
});

test('migrate: corrected lengths re-scale recorded sizes once', () => {
  const s = migrate({ placed: [{ id: 'harvestman', mm: 45, mul: 1 }, { id: 'bess', mm: 40, mul: 1.1 }], research: { harvestman: { n: 2, best: 54 } }, meta: { version: 3 } });
  assert.equal(s.placed[0].mm, 6); assert.equal(s.placed[1].mm, 40); assert.equal(s.research.harvestman.best, 7);
  assert.equal(migrate(s).placed[0].mm, 6);
  assert.equal(byId('harvestman').mm, 6);
});

test('migrate: running it twice changes nothing more', () => {
  const once = migrate(V3.data);
  assert.deepEqual(migrate(once), once);
  assert.deepEqual(normalise(once), once);
});

test('migrate: a save from a newer build is refused, not truncated', () => {
  assert.throws(() => migrate({ found: {}, meta: { version: SAVE_VERSION + 1 } }));
});

test('migrate: a save with no version is treated as version 3', () => {
  const s = migrate({ found: { bess: { state: 'studied' } }, placed: [{ id: 'bess', x: 10, y: 20 }], research: {} });
  assert.equal(s.found['bess-beetle'].state, 'studied'); assert.equal(s.placed[0].id, 'bess-beetle');
});

test('normalise: species this build does not know are kept, garbage is repaired', () => {
  const s = normalise({ found: { 'moon-moth': { state: 'studied', place: 'X' }, 'bess-beetle': { state: 'nonsense' }, junk: 7 },
    placed: [{ id: 'moon-moth', x: 5, y: 6 }, { id: 'bess-beetle', mul: 99, rot: 400 }, { id: 'bess-beetle' }, null, 'x'],
    research: { 'moon-moth': { n: 3 }, 'bess-beetle': { n: -4, sites: ['log', 'log', 'nowhere'] } },
    profile: { name: '  <b>Zayn</b> ', places: ['A', 'A', ''], place: 'B' }, meta: { version: SAVE_VERSION } });
  assert.equal(s.found['moon-moth'].state, 'studied'); assert.equal(s.research['moon-moth'].n, 3);
  assert.equal(s.placed.length, 2); assert.equal(s.placed[0].id, 'moon-moth');
  assert.equal(s.found['bess-beetle'].state, 'caught'); assert.equal(s.found.junk, undefined);
  assert.equal(s.placed[1].mul, 1.6); assert.equal(s.placed[1].rot, 40);
  assert.deepEqual(s.research['bess-beetle'], { n: 0, sites: ['log'], onsight: false, best: 0 });
  assert.equal(s.profile.name, 'bZayn/b'); assert.deepEqual(s.profile.places, ['A']); assert.equal(s.profile.place, 'A');
  assert.deepEqual(normalise(null), blank()); assert.deepEqual(normalise('x'), blank());
});

test('readExport: a version 3 export file converts, photos and all', () => {
  const r = readExport(V3);
  assert.ok(r.ok); assert.equal(r.collected, V3.summary.collected);
  assert.deepEqual(Object.keys(r.photos), ['bess-beetle:wild']);
  assert.equal(photoKey('pillbug:physical'), 'pill-bug:physical');
  assert.equal(readExport({ app: 'other' }).ok, false);
  assert.equal(readExport({ app: 'creek-catcher', version: 99, data: {} }).ok, false);
  assert.equal(readExport({ app: 'creek-catcher', version: 3, data: {} }).ok, false, 'an empty save is refused');
});

test('every build-e species id has a new id', () => {
  assert.equal(Object.keys(LEGACY_IDS).length, 29);
});

test('spawn weighting: familiar things recede', () => {
  const s = byId('millipede'), st = blank();
  assert.equal(weightOf(s, 4, st), 4);
  st.research[s.id] = { n: 4, sites: ['log'], onsight: false, best: 0 };
  assert.equal(weightOf(s, 4, st), 2);
  st.found[s.id] = { state: 'studied' };
  st.research[s.id] = { n: 2, sites: ['log', 'bark'], onsight: true, best: s.mm * 1.2 };
  assert.ok(mastered(s, st)); assert.equal(weightOf(s, 4, st), 1); assert.equal(weightOf(s, 1, st), 1);
});

test('spawn: rares are held out of the normal draw, at most two of a kind, phone cap', () => {
  const cfg = SITES.log, { pool, rares } = buildPool(cfg, undefined, 'log', '2026-6-1');
  assert.ok(rares.length && rares.every(([r]) => r.rare || r.tier === 'legendary') && pool.every(([p]) => !p.rare));
  assert.equal(pool.length + rares.length, Object.keys(cfg.pool).filter(id => byId(id)).length);
  let seed = 7; const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let rareFlips = 0;
  for (let i = 0; i < 2000; i++) {
    const { picks, hasRare } = pickSpawn(cfg, { rng, cap: 4, site: 'log', day: '2026-6-1' });
    assert.ok(picks.length >= 1 && picks.length <= 4);
    for (const p of picks) assert.ok(picks.filter(x => x.id === p.id).length <= 2);
    assert.equal(picks.some(p => p.rare || p.tier === 'legendary'), hasRare); if (hasRare) rareFlips++;
  }
  assert.ok(rareFlips > 40 && rareFlips <= 800, `rares turn up now and then, never more than 40%: ${rareFlips / 20}%`);
  assert.equal(pickSpawn(cfg, { rng: () => 0.99, site: 'log' }).hasRare, false);
});

test('rarity: tiers from the data, daily luck per spot, harder to catch the rarer it is', () => {
  const rare = byId('hellbender') || SPECIES.find(s => s.rare), common = SPECIES.find(s => !s.rare && !s.tier && tierOf(s) === 'common');
  assert.equal(tierOf(rare), rare.tier || 'rare'); assert.equal(tierOf(common), 'common');
  const legend = SPECIES.filter(s => s.tier === 'legendary');
  assert.ok(legend.length >= 4, 'a few legendary trophies');
  for (const t of TIER_ORDER.slice(1)) {                        // each tier is rarer and harder than the one before
    const a = TIERS[TIER_ORDER[TIER_ORDER.indexOf(t) - 1]], b = TIERS[t];
    assert.ok(b.odds < a.odds && b.speed > a.speed && b.startle < a.startle && b.window < a.window && b.fight > a.fight, t);
  }
  // luck: the same all day, different from day to day and spot to spot, inside the tier's range
  assert.equal(luck('log', rare.id, '2026-6-1'), luck('log', rare.id, '2026-6-1'));
  const days = Array.from({ length: 60 }, (_, i) => luck('log', rare.id, `2026-${1 + (i % 12)}-${1 + i % 28}`));
  assert.ok(new Set(days.map(x => x.toFixed(3))).size > 40, 'changes from day to day');
  assert.ok(Math.max(...days) / Math.min(...days) > 3, 'some days are much luckier');
  const [lo, hi] = TIERS[tierOf(rare)].luck; assert.ok(days.every(x => x >= lo && x <= hi));
  // vigour: individuals differ, around the tier's numbers
  let k = 0; const r = () => ((k = (k * 9301 + 49297) % 233280) / 233280);
  const vs = Array.from({ length: 200 }, () => vigour(rare, r).speed);
  assert.ok(Math.min(...vs) < TIERS[tierOf(rare)].speed && Math.max(...vs) > TIERS[tierOf(rare)].speed);
  assert.ok(vigour(common, () => .5).speed === 1);
});

test('research goals read from data', () => {
  const s = byId('bess-beetle');
  assert.equal(RESEARCH.length, 5);
  assert.equal(RESEARCH[4].t(s), `Find a big one — over ${Math.round(s.mm * 1.15)} mm`);
  assert.equal(RESEARCH.filter(g => g.ok({ n: 1, sites: ['log'], onsight: false, best: 0 }, s)).length, 1);
});

test('validator: the shipped data passes, and broken data is caught', () => {
  const d = collect();
  assert.deepEqual(validate(d, { needSources: false }).errors, []);
  const breakIt = fn => { const c = clone(d); fn(c); return validate(c, { needSources: false }).errors.join('\n'); };
  assert.match(breakIt(c => { delete c.art['bess-beetle']; }), /no drawing/);
  assert.match(breakIt(c => { c.species[0].clues.pop(); }), /four clues/);
  assert.match(breakIt(c => { c.habitats.forest.sites.log.pool['no-such-bug'] = 1; }), /not a species/);
  assert.match(breakIt(c => { for (const h of Object.values(c.habitats)) for (const s of Object.values(h.sites)) delete s.pool['bess-beetle']; }), /no spawn pool/);
  assert.match(breakIt(c => { c.species[0].confuse = { who: 'nobody', how: 'x' }; }), /does not resolve/);
  assert.match(breakIt(c => { c.species[0].mount = 'glue'; }), /mount/);
  assert.match(breakIt(c => { delete c.species[0].quick.Eats; }), /quick\.Eats/);
  assert.match(breakIt(c => { c.species[1].id = c.species[0].id; }), /duplicate id/);
  assert.match(breakIt(c => { c.master.pop(); }), /master-list/);
  assert.match(validate(clone(d), { needSources: true }).errors.concat(validate(Object.assign(clone(d), { species: clone(d).species.map(s => ({ ...s, sources: [] })) }), { needSources: true }).errors).join('\n'), /no sources/);
  assert.equal(SPECIES.length, d.species.length);
});

test('seasons and weather: from the date and each world\'s climate, the same all day', async () => {
  const { seasonOf, conditions, kindOf, todayFactor } = await import('../src/js/conditions.js');
  const D = (m, d = 15) => new Date(2026, m - 1, d, 12);
  assert.deepEqual([3, 6, 9, 12].map(m => seasonOf('temperate', D(m))), ['spring', 'summer', 'autumn', 'winter']);
  assert.equal(seasonOf('desert', D(8)), 'monsoon');
  assert.equal(seasonOf('tropical-south', D(1)), 'wet');
  assert.equal(seasonOf('tropical-south', D(7)), 'dry');
  // the same all day, and over a year some days rain and some do not
  assert.deepEqual(conditions('chestnut-ridge', new Date(2026, 4, 2, 8)), conditions('chestnut-ridge', new Date(2026, 4, 2, 20)));
  const year = Array.from({ length: 365 }, (_, i) => conditions('chestnut-ridge', new Date(2026, 0, 1 + i)).rain);
  const wet = year.filter(Boolean).length;
  assert.ok(wet > 60 && wet < 150, `about a third of days rain on the ridge (${wet})`);
  const desert = Array.from({ length: 365 }, (_, i) => conditions('sonoran', new Date(2026, 0, 1 + i)).rain).filter(Boolean).length;
  assert.ok(desert < wet, 'the desert is drier');
  // kinds from the records, and what they do
  assert.equal(kindOf(byId('redback-salamander')), 'amphibian');
  assert.equal(kindOf(byId('eastern-garter-snake')), 'reptile');
  assert.equal(kindOf(byId('slug')), 'wet');
  assert.ok(todayFactor(byId('eastern-garter-snake'), 'chestnut-ridge', D(1)) < 1, 'snakes mostly hide in winter');
  assert.ok(todayFactor(byId('redback-salamander'), 'chestnut-ridge', D(4)) > 1, 'spring is salamander time');
});

test('time of day: night animals are likelier after dark, day animals by day', async () => {
  const { awake } = await import('../src/js/rarity.js');
  const night = { active: 'night' }, day = { active: 'day' }, both = { active: 'both' };
  assert.ok(awake(night, 'night') > 1 && awake(night, 'day') < 1);
  assert.ok(awake(day, 'day') > 1 && awake(day, 'night') < 1);
  assert.equal(awake(both, 'night'), 1);
  assert.equal(awake(night, undefined), 1, 'off the trail nothing changes');
});

test('rare colour forms survive a save round trip, and junk is dropped', async () => {
  const { migrate } = await import('../src/js/save.js');
  const d = migrate({ found: { 'redback-salamander': { state: 'caught', place: 'x', morphs: ['leadback', 'leadback', '<bad>', 7] } },
    placed: [{ id: 'redback-salamander', x: 10, y: 20, morph: 'leadback' }, { id: 'slug', x: 1, y: 2, morph: '<script>' }], research: {}, profile: {}, meta: { version: 5 } });
  assert.deepEqual(d.found['redback-salamander'].morphs, ['leadback']);
  assert.equal(d.placed[0].morph, 'leadback');
  assert.ok(!('morph' in d.placed[1]));
  const v3 = migrate(JSON.parse(JSON.stringify(V3.data)));                    // and the real old save still loads, with no forms
  assert.ok(Object.values(v3.found).every(f => !f.morphs));
});

test('field tasks: two a day, the same all day, catches count, and a finished task is a star', async () => {
  const mem = new Map();
  globalThis.localStorage = { getItem: k => mem.has(k) ? mem.get(k) : null, setItem: (k, v) => mem.set(k, String(v)), removeItem: k => mem.delete(k) };
  mem.set('creek-catcher-v2', JSON.stringify({ found: {}, placed: [], research: {}, profile: { name: 'Zayn' }, meta: { version: 5 } }));
  const { initExplorers } = await import('../src/js/explorers.js');
  const { todaysTasks, countCatches, matches, stars } = await import('../src/js/missions.js');
  const { MISSIONS } = await import('../src/js/data.js');
  initExplorers();
  const a = todaysTasks(), b = todaysTasks();
  assert.equal(a.length, 2); assert.notEqual(a[0].id, a[1].id);
  assert.deepEqual(a.map(m => m.id), b.map(m => m.id), 'the same tasks all day');
  // every task can be finished by something in the game
  for (const m of MISSIONS) assert.ok(SPECIES.some(s => matches(m, s, { time: 'night', isNew: true })), `${m.id} is possible`);
  const sal = byId('redback-salamander'), mission = MISSIONS.find(m => m.id === 'salamander');
  assert.ok(matches(mission, sal, {})); assert.ok(!matches(mission, byId('slug') || SPECIES.find(s => !/salamander|newt|eft/i.test(s.name)), {}));
  // finish both of today's tasks with matching catches
  for (const m of a) {
    const hit = SPECIES.filter(s => matches(m, s, { time: 'night', isNew: true })).slice(0, m.n);
    while (hit.length < m.n) hit.push(hit[0]);
    countCatches(hit.map(s => ({ s, isNew: true })), { time: 'night' });
  }
  assert.ok(todaysTasks().every(m => m.done)); assert.equal(stars(), 2);
  countCatches([{ s: sal, isNew: true }], { time: 'night' });
  assert.equal(stars(), 2, 'a done task counts once');
  delete globalThis.localStorage;
});

test('life cycles: every stage is a real animal with art, and colour forms have art and sources', () => {
  const d = collect();
  for (const c of d.lifecycles || []) {
    assert.ok(c.stages.length >= 2 && c.source && c.fact, c.id);
    for (const st of c.stages) { assert.ok(byId(st), `${c.id}: ${st} is a species`); assert.ok(d.art[byId(st).art || st], `${st} has art`); }
  }
  for (const s of SPECIES) for (const m of s.morphs || []) {
    assert.ok(m.chance > 0 && m.chance <= .05 && m.source && m.fact, `${s.id}--${m.id}`);
    assert.ok(d.art[`${s.id}--${m.id}`], `${s.id}--${m.id} has art`);
  }
});

test('trail buddy: kept in the profile only for an animal he has found', () => {
  const base = { found: { 'red-eft': { state: 'caught', place: 'x' } }, placed: [], research: {}, meta: { version: 5 } };
  assert.equal(migrate({ ...base, profile: { name: 'Z', buddy: 'red-eft' } }).profile.buddy, 'red-eft');
  assert.ok(!('buddy' in migrate({ ...base, profile: { name: 'Z', buddy: 'slug' } }).profile), 'not one he has not found');
  assert.ok(!('buddy' in migrate({ ...base, profile: { name: 'Z', buddy: '<x>' } }).profile));
  assert.ok(!('buddy' in migrate(JSON.parse(JSON.stringify(V3.data))).profile), 'old saves have none');
});

test('imported photos: only plain base64 JPEG/PNG/WebP pass; markup, SVG and oversized values are dropped', async () => {
  const { readExport, isSafePhoto, PHOTO_LIMITS } = await import('../src/js/save.js');
  const good = 'data:image/jpeg;base64,' + 'A'.repeat(64);
  const bad = {
    'bess-beetle:wild': 'data:image/png;base64,AAAA" onerror="alert(1)',
    'bess-beetle:physical': 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=',
    'slug:wild': 'data:image/png,<svg onload=alert(1)>',
    'snail:wild': 'data:image/jpeg;base64,' + 'A'.repeat(PHOTO_LIMITS.chars),
    'x" onerror="y:wild': good,
  };
  const r = readExport({ ...V3, photos: { ...bad, 'pill-bug:wild': good } });
  assert.ok(r.ok);
  assert.deepEqual(Object.keys(r.photos), ['pill-bug:wild']);
  for (const v of Object.values(bad)) if (v !== good) assert.equal(isSafePhoto(v), false, v.slice(0, 40));
  assert.equal(isSafePhoto(good), true);
  assert.ok(!/["<>]/.test(Object.values(r.photos).join('')), 'nothing that could leave an attribute');
  const many = Object.fromEntries(Array.from({ length: PHOTO_LIMITS.count + 50 }, (_, i) => [`a${i}:wild`, good]));
  assert.ok(Object.keys(readExport({ ...V3, photos: many }).photos).length <= PHOTO_LIMITS.count, 'the count is bounded');
});

test('worlds to open: a save from before keeps every world; a new explorer starts with Chestnut Ridge', async () => {
  const { migrate, blank } = await import('../src/js/save.js');
  const { worldOpen } = await import('../src/js/progress.js');
  const { REGIONS } = await import('../src/js/data.js');
  const old = migrate(JSON.parse(JSON.stringify(V3.data)));
  assert.equal(old.profile.allWorlds, true, 'an existing explorer is marked');
  assert.ok(REGIONS.every(r => worldOpen(r, old)), 'and keeps every world, the newest too (nobody loses a world, and a pre-worlds save has never had to earn one)');
  assert.equal(migrate(JSON.parse(JSON.stringify(old))).profile.allWorlds, true, 'it survives a save and reload');
  const fresh = migrate(blank());
  assert.ok(!fresh.profile.allWorlds, 'a new explorer is not');
  assert.deepEqual(REGIONS.filter(r => worldOpen(r, fresh)).map(r => r.id), ['chestnut-ridge']);
});

test('cases: every animal lands in exactly one case, and the odd groups land where they should', () => {
  const GROUPS = ['insects', 'crawlers', 'reptiles', 'amphibians'], seen = {};
  for (const s of SPECIES) {
    const h = HABITATS[s.habitat], k = caseKind(s, h);
    if (h.encounter === 'fish' || s.fish || /\bfish\b/i.test(s.quick.Group)) { assert.equal(k, 'fish', s.id + ' hangs on the Fish wall: a fish is never a crawler'); continue; }
    assert.ok(GROUPS.includes(groupKind(s.quick.Group)), `${s.id}: group "${s.quick.Group}" fell through`);
    assert.ok(k === 'rare' ? s.rare : GROUPS.includes(k), `${s.id} -> ${k}`);
    assert.equal(k === 'rare', !!s.rare, s.id + ': every rare animal, and only they, are in the rare case');
    seen[k] = (seen[k] || 0) + 1;
  }
  for (const k of ['rare', ...GROUPS]) assert.ok(seen[k] > 5, k + ' has animals');
  const g = (id) => groupKind(byId(id).quick.Group);
  assert.equal(g('pill-bug'), 'crawlers');
  assert.equal(g('redback-salamander'), 'amphibians');
  assert.equal(g('amazon-tree-boa'), 'reptiles');
  assert.equal(g('bess-beetle'), 'insects');
  const rareBeetle = SPECIES.find(s => s.rare && /beetle/i.test(s.quick.Group) && HABITATS[s.habitat].encounter !== 'fish');
  assert.ok(rareBeetle, 'there is a rare beetle'); assert.equal(caseKind(rareBeetle, HABITATS[rareBeetle.habitat]), 'rare');
  for (const [grp, want] of [['Insect (froghopper)', 'insects'], ['Hexapod, not an insect', 'crawlers'], ['Reptile (worm lizard)', 'reptiles'], ['Velvet worm (onychophoran)', 'crawlers'],
    ['Amphibian (caecilian)', 'amphibians'], ['Beetle, young', 'insects'], ['Dragonfly, young', 'insects'], ['Crab', 'crawlers'], ['Arachnid, not a spider', 'crawlers'], ['Mollusk', 'crawlers']])
    assert.equal(groupKind(grp), want, grp);
  for (const id of ['cardinal-tetra', 'cory-catfish', 'amazon-puffer']) if (byId(id)) assert.equal(caseKind(byId(id), HABITATS[byId(id).habitat]), 'fish', id);
});
