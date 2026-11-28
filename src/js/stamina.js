/* TURNS AND ANTI-VENOM (Kameron, 2026-11-27).
   25 turns an hour, shared by turning things over and casting the rod. A
   rolling hour: each turn comes back 60 minutes after it was spent, and the
   count is always on screen, so he can see it coming back.
   Grab a "look, don't touch" animal (safety: observe) while it glows red and
   it bites or stings. Anti-venom fixes it on the spot. Without any, he rests
   10 minutes before catching again. He gets 2 vials each new day (up to 3).
   Kept per explorer in localStorage beside the save, never in the save itself,
   so no save changes shape. */
import { TUNING } from './config.js';
import { currentId } from './explorers.js';
import { S, save } from './state.js';

const HOUR = 3600e3;
const key = k => `cc-${k}.${currentId()}`;
const read = (k, d) => { try { const v = JSON.parse(localStorage.getItem(key(k))); return v == null ? d : v; } catch (e) { return d; } };
const write = (k, v) => { try { localStorage.setItem(key(k), JSON.stringify(v)); } catch (e) {} };
/** the test suite and a grown-up's practice runs can switch the limits off */
export const unlimited = () => { try { return localStorage.getItem('cc-dev-unlimited') === '1'; } catch (e) { return false; } };
const day = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };

/* ---------- turns ---------- */
const recent = (now = Date.now()) => read('turns', []).filter(t => now - t < HOUR && t <= now);
export const turnsLeft = () => unlimited() ? Infinity : Math.max(0, TUNING.turnsPerHour - recent().length);
/** minutes until the next turn comes back (0 if he has one) */
export function nextTurnMin() {
  if (turnsLeft() > 0) return 0;
  const r = recent().sort((a, b) => a - b);
  return Math.max(1, Math.ceil((r[0] + HOUR - Date.now()) / 60e3));
}
export function useTurn() {
  if (unlimited()) return true;
  const r = recent(); if (r.length >= TUNING.turnsPerHour) return false;
  r.push(Date.now()); write('turns', r); paint(); return true;
}

/* ---------- venom ---------- */
function vials() {
  const v = read('venom', { n: TUNING.antivenomDaily, day: day(), lock: 0 });
  if (v.day !== day()) { v.n = Math.min(TUNING.antivenomMax, Math.max(v.n, TUNING.antivenomDaily)); v.day = day(); write('venom', v); }
  return v;
}
const stock = () => Math.max(0, (S.bag && S.bag.antivenom) | 0);      // earned anti-venom, kept in the save (see backpack.js)
/** free vials today plus what he carries */
export const antivenom = () => vials().n + stock();
/** minutes left resting after a bite with no anti-venom (0 if fine) */
export function restingMin() { if (unlimited()) return 0; const l = vials().lock - Date.now(); return l > 0 ? Math.ceil(l / 60e3) : 0; }
/** it bit him: use a vial if he has one ('saved'), otherwise rest ('resting') */
export function bitten() {
  const v = vials();
  if (v.n > 0) { v.n--; write('venom', v); paint(); return 'saved'; }              // the free daily vials first
  if (stock() > 0) { S.bag.antivenom--; save(); paint(); return 'saved'; }          // then the ones he has earned
  v.lock = Date.now() + TUNING.venomRestMin * 60e3; write('venom', v); paint(); return 'resting';
}
/** why he cannot catch right now, in words he can read, or '' if he can */
export function blocked() {
  paint();
  const rest = restingMin();
  if (rest) return `You were bitten and have no anti-venom. Rest for ${rest} minute${rest === 1 ? '' : 's'}. You can still look at your museum and guide.`;
  if (turnsLeft() <= 0) { const m = nextTurnMin(); return `You are tired out. Your next turn comes back in ${m} minute${m === 1 ? '' : 's'}.`; }
  return '';
}

/* ---------- on screen ---------- */
export function paint() {
  const el = document.getElementById('energy'); if (!el) return;
  if (unlimited()) { el.hidden = true; return; }
  const n = turnsLeft(), rest = restingMin(), a = antivenom();
  el.hidden = false;
  el.classList.toggle('low', n <= 5); el.classList.toggle('out', n === 0 || rest > 0);
  el.innerHTML = `<span class="en-turns" title="Turns left this hour">&#9889; ${rest ? 'Resting ' + rest + ' min' : n === 0 ? 'Back in ' + nextTurnMin() + ' min' : n}</span>`
    + `<span class="en-vial" title="Anti-venom">&#129514; ${a}</span>`;
}
export function initStamina() { paint(); setInterval(paint, 20e3); }
