// Bartram's Garden, the fifth world: its three places, its 38 new animals (each sourced, each pooled,
// each in a museum case) and the shared animals that also turn up there.
import test from 'node:test';
import assert from 'node:assert/strict';
import { REGIONS, SPECIES, HABITATS, byId } from '../src/js/data.js';
import { caseKind } from '../src/js/cases.js';

const region = REGIONS.find(r => r.id === 'bartrams');
const mine = SPECIES.filter(s => HABITATS[s.habitat].region === 'bartrams');
const PARK = /bartramsgarden\.org|place_id=122846|nelat=39\.955/;

test('Bartram\'s Garden is the fifth world with its three places', () => {
  assert.equal(region.order, 5);
  assert.deepEqual(region.habitats, ['bartrams', 'bartrams-wetland', 'bartrams-dock']);
  assert.deepEqual(region.habitats.map(h => HABITATS[h].encounter), ['scatter', 'drift', 'fish']);
  assert.equal(region.unlock.total, 10);
  assert.equal(region.kit.id, 'sketchbook');
  assert.deepEqual(region.trail.holes.map(h => h.label).sort(), ['56th St pier', 'Cider mill rocks', 'The dock']);
  for (const h of region.trail.holes) assert.ok(HABITATS['bartrams-dock'].sites[h.site], 'every fishing hole is a site: ' + h.site);
  for (const id of region.heroes) assert.ok(byId(id), id);
});

test('38 new animals: sourced, pooled, and each in a museum case', () => {
  assert.equal(mine.length, 38);
  const pooled = new Set(region.habitats.flatMap(h => Object.values(HABITATS[h].sites).flatMap(s => Object.keys(s.pool))));
  const cases = {};
  for (const s of mine) {
    assert.ok(pooled.has(s.id), s.id + ' is in a pool');
    const k = caseKind(s, HABITATS[s.habitat]);
    assert.ok(['rare', 'insects', 'crawlers', 'reptiles', 'amphibians', 'fish'].includes(k), `${s.id} (${s.quick.Group}) has a case, got ${k}`);
    if (HABITATS[s.habitat].encounter === 'fish') assert.equal(k, 'fish');
    cases[k] = (cases[k] || 0) + 1;
  }
  assert.ok(cases.fish >= 9 && cases.rare >= 3 && cases.insects >= 10, JSON.stringify(cases));
});

test('every shared animal named for the world is in a pool here, and really exists', () => {
  const shared = 'eastern-garter-snake dekays-brownsnake american-toad eastern-ratsnake monarch spotted-lanternfly common-eastern-bumble-bee red-milkweed-beetle differential-grasshopper black-and-yellow-garden-spider woodlouse-spider slug millipede sowbug pill-bug earthworm green-frog common-snapping-turtle channel-catfish bluegill pumpkinseed largemouth-bass'.split(' ');
  const pooled = new Set(region.habitats.flatMap(h => Object.values(HABITATS[h].sites).flatMap(s => Object.keys(s.pool))));
  for (const id of shared) { assert.ok(byId(id), id); assert.ok(pooled.has(id), id + ' turns up in Bartram\'s'); }
});

test('the sources: every new animal names the park or its iNaturalist record, and a page for its facts', async () => {
  const fs = await import('node:fs'), path = await import('node:path');
  for (const f of ['bartrams', 'bartrams-wetland', 'bartrams-dock']) {
    const list = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, '..', 'data/species', f + '.json'), 'utf8'));
    for (const s of list) {
      assert.ok(s.sources.length >= 2, s.id + ' has sources');
      assert.ok(s.sources.some(u => PARK.test(u)), s.id + ' has a Bartram\'s occurrence link');
      assert.ok(s.sources.some(u => /wikipedia|fishandboat|\.edu|\.gov/.test(u)), s.id + ' has a fact source');
      assert.ok(s.checked && s.notes, s.id + ' says how it was checked');
    }
  }
});

// the catch stamp and the map card are exercised for every world in world.test.mjs (bartrams is in its list)
