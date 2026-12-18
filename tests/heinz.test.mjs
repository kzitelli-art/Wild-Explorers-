// John Heinz Refuge, the sixth world: its three places, its 22 new animals (each sourced, each pooled,
// each in a museum case) and the shared animals that also turn up there.
import test from 'node:test';
import assert from 'node:assert/strict';
import { REGIONS, SPECIES, HABITATS, byId } from '../src/js/data.js';
import { caseKind } from '../src/js/cases.js';

const region = REGIONS.find(r => r.id === 'heinz');
const mine = SPECIES.filter(s => HABITATS[s.habitat].region === 'heinz');
const REFUGE = /place_id=119370|fws\.gov/;
const pooledIn = () => new Set(region.habitats.flatMap(h => Object.values(HABITATS[h].sites).flatMap(s => Object.keys(s.pool))));

test('John Heinz Refuge is the sixth world with its three places', () => {
  assert.equal(region.order, 6);
  assert.deepEqual(region.habitats, ['heinz', 'heinz-marsh', 'heinz-creek']);
  assert.deepEqual(region.habitats.map(h => HABITATS[h].encounter), ['scatter', 'drift', 'fish']);
  assert.equal(region.unlock.total, 15);
  assert.equal(region.kit.id, 'binoculars');
  assert.equal(region.trail.water, 'heinz-marsh');
  assert.equal(region.trail.fishing, 'heinz-creek');
  assert.deepEqual(region.trail.holes.map(h => h.label).sort(), ['Creek bank', 'Fishing Point', 'Route 420 lagoon']);
  for (const h of region.trail.holes) assert.ok(HABITATS['heinz-creek'].sites[h.site], 'every fishing hole is a site: ' + h.site);
  for (const id of region.heroes) { assert.ok(byId(id), id); assert.equal(HABITATS[byId(id).habitat].region, 'heinz', id + ' is new here'); }
  assert.match(region.trailBlurb, /only look/);
});

test('22 new animals: sourced, pooled, and each in a museum case', () => {
  assert.equal(mine.length, 22);
  const pooled = pooledIn();
  const cases = {};
  for (const s of mine) {
    assert.ok(pooled.has(s.id), s.id + ' is in a pool');
    const k = caseKind(s, HABITATS[s.habitat]);
    assert.ok(['rare', 'insects', 'crawlers', 'reptiles', 'amphibians', 'fish'].includes(k), `${s.id} (${s.quick.Group}) has a case, got ${k}`);
    if (HABITATS[s.habitat].encounter === 'fish') assert.equal(k, 'fish');
    cases[k] = (cases[k] || 0) + 1;
  }
  assert.ok(cases.fish >= 4 && cases.insects >= 8, JSON.stringify(cases));
});

test('no new animal here is state-listed, and the shared ones that are stay photo only', () => {
  for (const s of mine) assert.ok(!s.protected, s.id + ' is not on a state list');
  assert.equal(byId('red-bellied-cooter').protected, true);
  assert.ok(pooledIn().has('red-bellied-cooter'));
});

test('every shared animal named for the world is in a pool here, and really exists', () => {
  const shared = 'pond-slider painted-turtle common-snapping-turtle eastern-musk-turtle eastern-garter-snake dekays-brownsnake eastern-ratsnake northern-racer northern-water-snake american-bullfrog green-frog american-toad gray-treefrog wood-frog grove-snail asian-clam acute-bladder-snail mummichog eastern-mosquitofish blue-dasher monarch black-swallowtail spotted-lanternfly common-carp northern-snakehead white-perch channel-catfish black-crappie pumpkinseed bluegill largemouth-bass yellow-perch'.split(' ');
  const pooled = pooledIn();
  for (const id of shared) { assert.ok(byId(id), id); assert.ok(pooled.has(id), id + ' turns up at the refuge'); }
});

test('the sources: every new animal names the refuge or its iNaturalist record, and a page for its facts', async () => {
  const fs = await import('node:fs'), path = await import('node:path');
  for (const f of ['heinz', 'heinz-marsh', 'heinz-creek']) {
    const list = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, '..', 'data/species', f + '.json'), 'utf8'));
    for (const s of list) {
      assert.ok(s.sources.length >= 2, s.id + ' has sources');
      assert.ok(s.sources.some(u => REFUGE.test(u)), s.id + ' has a refuge occurrence link');
      assert.ok(s.sources.some(u => /wikipedia|animaldiversity|fishandboat|pa\.gov|\.edu|\.gov/.test(u)), s.id + ' has a fact source');
      assert.ok(s.checked === 'page-read' && s.notes, s.id + ' says how it was checked');
    }
  }
});

test('the refuge region says it is a place to look, and its sources are all agency pages', async () => {
  const fs = await import('node:fs'), path = await import('node:path');
  const raw = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, '..', 'data/regions/heinz.json'), 'utf8'));
  assert.match(region.blurb, /America's first urban wildlife refuge/);
  assert.ok(raw.sources.length >= 4 && raw.sources.every(u => /fws\.gov|delcopa\.gov/.test(u)));
});

// the catch stamp and the map card are exercised for every world in world.test.mjs (heinz is in its list)
