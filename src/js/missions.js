/* ============ FIELD TASKS ============
   Each day a ranger gives each explorer two small tasks from data/missions.json
   ("Find a salamander", "Catch something after dark"). Catches that match
   count up; finishing one is a star and a cheer. Kept beside the save (per
   explorer, per day), so the save never changes shape. Nothing is lost by
   ignoring them. */
import { MISSIONS, HABITATS } from './data.js';
import { currentId } from './explorers.js';
import { kindOf } from './conditions.js';

const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const key = () => 'cc-tasks.' + currentId();
const read = () => { try { return JSON.parse(localStorage.getItem(key())) || {}; } catch (e) { return {}; } };
const write = v => { try { localStorage.setItem(key(), JSON.stringify(v)); } catch (e) {} };

/** today's two tasks for this explorer, with how far along they are */
export function todaysTasks() {
  if (!currentId() || MISSIONS.length < 2) return [];
  let t = read();
  if (t.day !== today()) {                                   // a new day: two new tasks, the same all day
    const h = hash(today() + '|' + currentId()), a = h % MISSIONS.length; let b = (h >>> 8) % MISSIONS.length; if (b === a) b = (b + 1) % MISSIONS.length;
    t = { day: today(), ids: [MISSIONS[a].id, MISSIONS[b].id], prog: {}, done: [], stars: t.stars || 0 };
    write(t);
  }
  return t.ids.map(id => MISSIONS.find(m => m.id === id)).filter(Boolean).map(m => ({ ...m, have: Math.min(m.n, t.prog[m.id] || 0), done: t.done.includes(m.id) }));
}
export const stars = () => read().stars || 0;
/** does this catch count for this task? */
export function matches(m, s, ctx) {
  const q = m.match || {}, h = HABITATS[s.habitat] || {};
  if (q.region && h.region !== q.region) return false;
  if (q.habitat && s.habitat !== q.habitat) return false;
  if (q.encounter && h.encounter !== q.encounter) return false;
  if (q.time && ctx.time !== q.time) return false;
  if (q.rare && !(s.rare || s.tier === 'legendary')) return false;
  if (q.kind && kindOf(s) !== q.kind) return false;
  if (q.name && !new RegExp(q.name, 'i').test(`${s.name} ${(s.quick && s.quick.Group) || ''}`)) return false;
  if (q.new && !ctx.isNew) return false;
  return true;
}
/** after a round: count the catches; returns the tasks finished just now */
export function countCatches(list, ctx) {
  const tasks = todaysTasks(); if (!tasks.length) return [];
  const t = read(), finished = [];
  for (const m of tasks) {
    if (m.done) continue;
    const add = list.filter(x => matches(m, x.s, { ...ctx, isNew: x.isNew })).length;
    if (!add) continue;
    t.prog[m.id] = Math.min(m.n, (t.prog[m.id] || 0) + add);
    if (t.prog[m.id] >= m.n) { t.done.push(m.id); t.stars = (t.stars || 0) + 1; finished.push(m); }
  }
  write(t);
  return finished;
}
export function tasksHtml({ open = false } = {}) {
  const ts = todaysTasks(); if (!ts.length) return '';
  const done = ts.filter(m => m.done).length;
  // one quiet line; a tap opens the two tasks
  return `<details class="tasks"${open ? ' open' : ''}><summary class="tkhead"><span class="tkranger" aria-hidden="true">&#129517;</span><b>Today's field tasks</b><span class="tkcount">${done} of ${ts.length}</span><span class="tkstars">&#11088; ${stars()}</span></summary>
   ${ts.map(m => `<div class="task${m.done ? ' done' : ''}"><span class="tkbox" aria-hidden="true">${m.done ? '&#10003;' : ''}</span><span class="tktext">${m.text}</span><span class="tkn">${m.have} of ${m.n}</span></div>`).join('')}</details>`;
}
