/* SEASONS AND WEATHER: what today is like in each world.
   The season comes from the real date and the world's climate (region
   "climate"); rain is a seeded chance each day (region "rain", by season), so
   it is the same all day and can differ between worlds. What they change is
   in region "seasons" and "rainBoost": multipliers by kind of animal (worked
   out from each record's group), applied on top of everything else. Nothing
   here is stored. */
import { REGIONS, byId } from './data.js';

const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const dayKey = d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

/** the season for a climate on a date */
export function seasonOf(climate, d = new Date()) {
  const m = d.getMonth() + 1;
  if (climate === 'tropical-south') return m >= 11 || m <= 4 ? 'wet' : 'dry';       // Madagascar: rains November to April
  if (climate === 'tropical') return m >= 12 || m <= 5 ? 'wet' : 'dry';             // central Amazon: wettest December to May
  if (climate === 'desert') return m >= 7 && m <= 9 ? 'monsoon' : m >= 11 || m <= 2 ? 'winter' : m <= 6 ? 'spring' : 'autumn';
  return m >= 3 && m <= 5 ? 'spring' : m >= 6 && m <= 8 ? 'summer' : m >= 9 && m <= 11 ? 'autumn' : 'winter';
}
/** what today is like in a region */
export function conditions(regionId, d = new Date()) {
  const r = REGIONS.find(x => x.id === regionId) || {};
  const season = seasonOf(r.climate || 'temperate', d);
  const chance = (r.rain || {})[season] || 0, roll = (hash(`${dayKey(d)}|${regionId}|rain`) % 1000) / 1000;
  return { season, rain: roll < chance };
}
/** a broad kind of animal, from its record's group */
export function kindOf(s) {
  const g = ((s.quick && s.quick.Group) || '').toLowerCase() + ' ' + (s.name || '').toLowerCase();
  if (/fish/.test(g)) return 'fish';
  if (/amphib|salamander|frog|toad|newt|caecilian|tadpole/.test(g)) return 'amphibian';
  if (/reptile|snake|lizard|turtle|tortoise|gecko|skink|iguana|chameleon|boa\b/.test(g)) return 'reptile';
  if (/worm|snail|slug|mollus|leech|flatworm/.test(g)) return 'wet';
  if (/caterpillar/.test(g)) return 'caterpillar';
  if (/butterfly|moth|bee\b|wasp|dragonfly|damselfly/.test(g)) return 'flier';
  return 'other';
}
/** how much more or less likely an animal is today in a region */
export function todayFactor(s, regionId, d = new Date()) {
  if (!s) return 1;
  const r = REGIONS.find(x => x.id === regionId) || {}, c = conditions(regionId, d), k = kindOf(s);
  const sm = ((r.seasons || {})[c.season] || {})[k] || 1, rm = c.rain ? ((r.rainBoost || {})[k] || 1) : 1;
  return sm * rm;
}
/** words for the world card and the trail */
export const SEASON_WORD = { spring: 'Spring', summer: 'Summer', autumn: 'Autumn', winter: 'Winter', monsoon: 'Monsoon season', wet: 'Wet season', dry: 'Dry season' };
export const todayLine = regionId => { const c = conditions(regionId); return `${SEASON_WORD[c.season]}${c.rain ? ' · raining' : ''}`; };
export { byId };
