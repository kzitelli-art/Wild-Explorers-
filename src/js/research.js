/* Research goals and what they do to how often a species turns up. */
import { RESEARCH_GOALS } from './data.js';
import { S } from './state.js';
import { TUNING } from './config.js';

export const rOf = (id, st = S) => st.research[id] || (st.research[id] = { n: 0, sites: [], onsight: false, best: 0 });

const passes = (t, r, s) =>
  (t.n == null || r.n >= t.n) &&
  (t.sites == null || (r.sites || []).length >= t.sites) &&
  (t.onsight == null || !!r.onsight === t.onsight) &&
  (t.big == null || r.best >= s.mm * t.big);

export const RESEARCH = RESEARCH_GOALS.map(g => ({
  id: g.id,
  t: s => g.text.replace('{big}', Math.round(s.mm * (g.test.big || TUNING.bigFactor))),
  ok: (r, s) => passes(g.test, r, s),
}));

export const mastered = (s, st = S) => {
  const f = st.found[s.id];
  return !!f && f.state === 'studied' && RESEARCH.every(x => x.ok(rOf(s.id, st), s));
};

/** Familiar things recede: once he knows one inside out it stops crowding the screen. */
export function weightOf(s, base, st = S) {
  if (mastered(s, st)) return Math.max(1, Math.round(base * TUNING.masteredWeight));
  if (rOf(s.id, st).n >= TUNING.familiarAt) return Math.max(1, Math.round(base * TUNING.familiarWeight));
  return base;
}
