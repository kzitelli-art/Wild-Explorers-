/* Who is under the thing he just turned over. Pure, so it can be tested. */
import { byId } from './data.js';
import { TUNING } from './config.js';

/** site cfg -> {pool:[species repeated by weight], rares:[species]} */
export function buildPool(cfg, weight = (s, w) => w) {
  const pool = [], rares = [];
  for (const [id, w] of Object.entries(cfg.pool)) {
    const sp = byId(id);
    if (!sp) continue;
    if (sp.rare) rares.push(sp);
    else { const ww = weight(sp, w); for (let i = 0; i < ww; i++) pool.push(sp); }
  }
  return { pool, rares };
}

/** Choose the animals for one flip. No more than two of a kind; a rare replaces one pick. */
export function pickSpawn(cfg, { weight, rng = Math.random, cap = Infinity } = {}) {
  const { pool, rares } = buildPool(cfg, weight);
  let n = cfg.n[0] + Math.floor(rng() * (cfg.n[1] - cfg.n[0] + 1));
  n = Math.min(n, cap);
  const picks = [];
  for (let i = 0; i < n; i++) {
    const s = pool[Math.floor(rng() * pool.length)];
    if (s && picks.filter(x => x.id === s.id).length < 2) picks.push(s);
  }
  let hasRare = false;
  if (rares.length && picks.length && rng() < TUNING.rareChance) {
    picks[Math.floor(rng() * picks.length)] = rares[Math.floor(rng() * rares.length)];
    hasRare = true;
  }
  return { picks, hasRare };
}
