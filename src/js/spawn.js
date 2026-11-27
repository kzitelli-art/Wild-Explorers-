/* Who is under the thing he just turned over. Pure, so it can be tested.
   Every animal's chance is its pool weight x its tier's odds x this spot's
   luck today (rarity.js), so the same log is a different place tomorrow. */
import { byId } from './data.js';
import { TUNING } from './config.js';
import { tierOf, weightToday } from './rarity.js';

/** site cfg -> {pool:[[species, weight]], rares:[[species, weight]]} */
export function buildPool(cfg, weight = (s, w) => w, site = '', day, time, cond = () => 1) {
  const pool = [], rares = [];
  for (const [id, w] of Object.entries(cfg.pool)) {
    const sp = byId(id);
    if (!sp) continue;
    const t = tierOf(sp), ww = weightToday(site, id, weight(sp, w), day, time) * cond(sp);     // season and weather
    (t === 'rare' || t === 'legendary' ? rares : pool).push([sp, ww]);
  }
  return { pool, rares };
}
const draw = (list, rng) => { let t = list.reduce((a, [, w]) => a + w, 0) * rng(); for (const [s, w] of list) if ((t -= w) <= 0) return s; return list.length ? list[list.length - 1][0] : null; };

/** Choose the animals for one flip. No more than two of a kind; a rare replaces one pick.
    The chance of a rare follows how lucky this spot is for its rares today. */
export function pickSpawn(cfg, { weight, rng = Math.random, cap = Infinity, site = '', day, time, cond } = {}) {
  const { pool, rares } = buildPool(cfg, weight, site, day, time, cond);
  let n = cfg.n[0] + Math.floor(rng() * (cfg.n[1] - cfg.n[0] + 1));
  n = Math.min(n, cap);
  const picks = [];
  for (let i = 0; i < n * 3 && picks.length < n; i++) {
    const s = draw(pool, rng);
    if (s && picks.filter(x => x.id === s.id).length < 2) picks.push(s);
  }
  let hasRare = false;
  // how lucky this spot is for rares today, on average (a spot with many rares is not a rare factory): ~0.5 on an ordinary day
  const rareLuck = rares.length ? rares.reduce((a, [, w]) => a + w, 0) / rares.length : 0;
  if (rares.length && picks.length && rng() < Math.min(TUNING.rareMax, TUNING.rareChance * rareLuck * 2)) {
    picks[Math.floor(rng() * picks.length)] = draw(rares, rng);
    hasRare = true;
  }
  return { picks, hasRare };
}
