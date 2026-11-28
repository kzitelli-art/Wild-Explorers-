/* The character: everything he has earned, worked out from the save.
   Nothing here is stored. Rank, skills, kit and badges are all derived from
   what he has found, so they can never be lost or spent. Pure functions. */
import { SPECIES, HABITATS, REGIONS, byId } from './data.js';
import { S } from './state.js';
import { mastered } from './research.js';

const got = (id, st) => { const f = st.found[id]; return !!f && f.state !== 'spotted'; };
export const caughtIn = (pred, st = S) => SPECIES.filter(s => pred(s) && got(s.id, st)).length;
export const totalCaught = (st = S) => caughtIn(() => true, st);
export const regionOf = s => HABITATS[s.habitat].region;

/** outline -> bronze -> silver -> gold */
export function badgeTier(s, st = S) {
  const f = st.found[s.id];
  if (!f) return 'none';
  if (f.state === 'spotted') return 'seen';
  if (mastered(s, st)) return 'gold';
  return f.state === 'studied' ? 'silver' : 'bronze';
}

/* ---- places open through discovery, never currency ---- */
function need(u, st) {
  if (!u) return 0;
  if (u.habitat) return Math.max(0, u.n - caughtIn(s => s.habitat === u.habitat, st));
  return Math.max(0, (u.total || 0) - totalCaught(st));
}
/** How many more animals before this world opens. A world is also open for an explorer who has already found
    any animal in it (any state): nobody loses a world they have been in. 0 = open. */
export function regionNeed(r, st = S) {
  if (st.profile && (st.profile.openAll || st.profile.allWorlds)) return 0;   // allWorlds: an explorer from before worlds had to be opened keeps them all
  const n = need(r.unlock, st);
  if (!n) return 0;
  const hs = new Set(r.habitats);
  return SPECIES.some(s => hs.has(s.habitat) && st.found[s.id]) ? 0 : n;
}
export const worldOpen = (r, st = S) => regionNeed(r, st) === 0;
export function lockOf(habitatId, st = S) {
  const h = HABITATS[habitatId], r = REGIONS.find(x => x.id === h.region);
  if (st.profile && st.profile.openAll) return null;
  for (const [owner, u] of [[r, r.unlock], [h, h.unlock]]) {
    const n = owner === r ? regionNeed(r, st) : need(u, st);
    if (n > 0) return { n, kit: owner.kit, text: u.habitat
      ? `Find ${n} more ${HABITATS[u.habitat].name.toLowerCase()} animal${n === 1 ? '' : 's'} to earn your ${owner.kit.name.toLowerCase()}.`
      : `Find ${n} more animal${n === 1 ? '' : 's'} anywhere to earn your ${owner.kit.name.toLowerCase()}.` };
  }
  return null;
}
export const isOpen = (habitatId, st = S) => !lockOf(habitatId, st);

/** the field kit: each piece opens a place */
export function kit(st = S) {
  const items = [{ id: 'cup', name: 'Catching cup', blurb: 'Where every naturalist starts.', have: true, opens: 'Forest floor', place: true, world: 'Chestnut Ridge' }];
  for (const r of REGIONS) {
    if (r.kit) items.push({ ...r.kit, have: regionNeed(r, st) === 0, opens: r.name, world: true, need: regionNeed(r, st) });
    for (const hid of r.habitats) { const h = HABITATS[hid];
      if (h.kit) items.push({ ...h.kit, have: need(h.unlock, st) === 0 || !!(st.profile && st.profile.openAll), opens: h.name, place: true, world: r.name, need: need(h.unlock, st) }); }
  }
  return items;
}

const RANKS = [[0, 'New Explorer'], [3, 'Bug Scout'], [8, 'Trail Tracker'], [15, 'Field Naturalist'], [25, 'Senior Naturalist'],
  [40, 'Expert Naturalist'], [60, 'Master Naturalist'], [100, 'World Explorer'], [200, 'Grand Naturalist'], [400, 'Keeper of Every Badge']];
/** level and title for a badge count (also used by the leaderboard) */
export function rankOf(n) {
  let i = 0; while (i + 1 < RANKS.length && n >= RANKS[i + 1][0]) i++;
  const next = RANKS[i + 1] || null;
  return { level: i + 1, title: RANKS[i][1], badges: n, next: next && { title: next[1], need: next[0] - n, at: next[0], from: RANKS[i][0] } };
}
export const rank = (st = S) => rankOf(totalCaught(st));

const STEPS = { hands: [1, 5, 15, 40, 100], eyes: [1, 3, 8, 15, 30], study: [1, 4, 10, 20, 40], gentle: [1, 3, 8, 15, 30], path: [2, 5, 9, 14, 20] };
const level = (v, steps) => { let l = 0; while (l < steps.length && v >= steps[l]) l++; return { level: l, value: v, next: steps[l] || null }; };
/** five skills that grow from what he actually does */
export function skills(st = S) {
  const rs = Object.entries(st.research).filter(([id]) => byId(id)).map(([, r]) => r);
  const sites = new Set(rs.flatMap(r => r.sites || []));
  return [
    { id: 'hands', name: 'Quick Hands', how: 'animals caught', ...level(rs.reduce((a, r) => a + (r.n || 0), 0), STEPS.hands) },
    { id: 'eyes', name: 'Sharp Eyes', how: 'named with no clues', ...level(rs.filter(r => r.onsight).length, STEPS.eyes) },
    { id: 'study', name: 'Scholar', how: 'animals studied', ...level(SPECIES.filter(s => (st.found[s.id] || {}).state === 'studied').length, STEPS.study) },
    { id: 'gentle', name: 'Gentle Hands', how: 'animals let go', ...level(st.placed.filter(p => p.released && byId(p.id)).length, STEPS.gentle) },
    { id: 'path', name: 'Pathfinder', how: 'kinds of cover searched', ...level(sites.size, STEPS.path) },
  ];
}

/** badge book for one region: the animals in this build, then empty slots up to 100 */
export function badgeBook(regionId, st = S) {
  const r = REGIONS.find(x => x.id === regionId);
  const list = SPECIES.filter(s => regionOf(s) === regionId);
  const earned = list.filter(s => got(s.id, st)).length;
  return { region: r, species: list, earned, slots: Math.max(r.badges || 100, list.length), inBuild: list.length };
}
