/* RARITY: how often something turns up, where, and how hard it is to catch.
   Four tiers, worked out from the data (or set with "tier" on a record):
     common     the pool's everyday animals
     uncommon   never weighted above 2 in any spot it lives in (about a third of the animals)
     rare       "rare": true
     legendary  "tier": "legendary" (a handful of trophies per world)
   Each tier has its odds of turning up and how much harder it is to catch.
   On top of that, every spot has its own luck each day: a seeded roll per
   spot and animal, so a rare snake might be three times as likely under the
   flat rock today and almost absent tomorrow. And every animal that turns
   up rolls its own vigour, so no two catches feel quite the same.
   Pure functions; the day and the random source can be passed in for tests. */
import { SITES, byId } from './data.js';
import { TUNING } from './config.js';

export const TIERS = {
  //            odds: share of its pool weight it keeps; speed/startle/jitter: running; window/fight: fishing; spread: individual vigour
  common:    { odds: 1,   speed: 1,    startle: 1,   jitter: 1,    window: 1,   fight: 1,    spread: .08, luck: [.6, 1.6] },
  uncommon:  { odds: .75, speed: 1.12, startle: .85, jitter: 1.15, window: .9,  fight: 1.1,  spread: .12, luck: [.45, 2] },
  rare:      { odds: .5,  speed: 1.25, startle: .7,  jitter: 1.3,  window: .8,  fight: 1.2,  spread: .16, luck: [.3, 2.6] },
  legendary: { odds: .25, speed: 1.4,  startle: .55, jitter: 1.5,  window: .7,  fight: 1.32, spread: .2,  luck: [.2, 3.2] },
};
export const TIER_ORDER = ['common', 'uncommon', 'rare', 'legendary'];

let maxW = null;
function weights() {                                   // the highest weight each animal has in any spot
  if (maxW) return maxW;
  maxW = {};
  for (const cfg of Object.values(SITES)) for (const [id, w] of Object.entries(cfg.pool || {})) maxW[id] = Math.max(maxW[id] || 0, w);
  return maxW;
}
export function tierOf(s) {
  if (!s) return 'common';
  if (s.tier && TIERS[s.tier]) return s.tier;
  if (s.rare) return 'rare';
  return (weights()[s.id] || 3) <= 2 ? 'uncommon' : 'common';
}
export const T = s => TIERS[tierOf(s)];

/* ---------- today's luck at each spot ---------- */
const hash = str => { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
export const today = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
/** a number for this spot, this animal, this day: log-uniform inside the tier's luck range */
export function luck(site, id, day = today()) {
  const s = byId(id), [lo, hi] = T(s).luck, u = (hash(`${day}|${site}|${id}`) % 100000) / 100000;
  return lo * Math.pow(hi / lo, u);
}
/** how much more or less likely it is out at this time of day ('day', 'dusk' or 'night') */
export const awake = (s, time) => !time || !s ? 1 : ((TUNING.activity[time] || {})[s.active || 'both'] || 1);
/** the spot's weight for an animal today: pool weight x tier odds x today's luck x whether it is out now */
export const weightToday = (site, id, w, day, time) => w * T(byId(id)).odds * luck(site, id, day) * awake(byId(id), time);

/* ---------- this one animal ---------- */
/** how this individual moves and fights: the tier, then its own vigour */
export function vigour(s, rnd = Math.random) {
  const t = T(s), v = 1 + (rnd() - rnd()) * t.spread * 1.6;
  return { tier: tierOf(s), speed: t.speed * v, startle: t.startle / v, jitter: t.jitter * v, window: t.window / v, fight: t.fight * v };
}
