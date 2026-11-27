/* ============ ONLINE SAVES ============
   Off until a grown-up turns it on (Me, Grown-ups). Then every explorer on
   this device is kept under a family code on our own Netlify site, so the
   collection survives a reset and can be opened on another iPad by entering
   the same code. The game never needs it: with no connection it carries on
   and syncs later.

   Rules, so nothing is lost:
   - It pulls only when the game opens (or when the code is entered), never
     during play, so nothing is swapped out from under him.
   - For each explorer the newer save wins (meta.saved). A save that is
     replaced is kept aside first (<key>.before-sync).
   - An explorer from another device is added, never merged into someone else.
   - Photos of real finds stay on this device. */
import { explorers, uidOf, idForUid, rawSave, replaceSave, addRemoteExplorer } from './explorers.js';
import { migrate } from './save.js';

const CFG = 'cc-sync', API = '/api/sync';
const WORDS = ['otter', 'maple', 'river', 'ridge', 'fern', 'heron', 'trout', 'moss', 'acorn', 'cedar', 'creek', 'pebble', 'willow', 'robin', 'beetle', 'salamander',
  'meadow', 'canyon', 'cactus', 'lizard', 'gecko', 'baobab', 'lemur', 'toucan', 'jaguar', 'firefly', 'cricket', 'boulder', 'hollow', 'pine', 'birch', 'aspen',
  'falcon', 'badger', 'turtle', 'newt', 'spruce', 'thistle', 'clover', 'sparrow', 'bramble', 'quartz', 'canoe', 'compass', 'lantern', 'trail', 'summit', 'harbor'];
export const CODE = /^[a-z]{2,10}(-[a-z]{2,10}){3}-\d{3}$/;
const get = () => { try { return JSON.parse(localStorage.getItem(CFG)) || {}; } catch (e) { return {}; } };
const set = c => { try { localStorage.setItem(CFG, JSON.stringify(c)); } catch (e) {} };
export const syncState = () => get();
/** a new family code: four nature words and three numbers */
export function makeCode() {
  const r = n => crypto.getRandomValues(new Uint32Array(1))[0] % n;
  const w = []; while (w.length < 4) { const x = WORDS[r(WORDS.length)]; if (!w.includes(x)) w.push(x); }      // four different words
  return w.join('-') + '-' + String(r(1000)).padStart(3, '0');
}
const online = () => location.protocol.startsWith('http') && navigator.onLine !== false;
const savedAt = d => (d && d.meta && d.meta.saved) || '';

/** what this device has, ready to send */
function localPayload() {
  return explorers().map(e => { let data = null; try { data = JSON.parse(rawSave(e.id)); } catch (err) {}
    return data && data.found && data.profile ? { uid: uidOf(e.id), saved: savedAt(data), data } : null; }).filter(Boolean);
}
/** bring in what is newer online; returns how many explorers changed here */
function mergeIn(remote) {
  let changed = 0;
  for (const r of (remote && remote.explorers) || []) {
    let data; try { data = migrate(r.data); } catch (e) { continue; }
    const id = idForUid(r.uid);
    if (!id) { addRemoteExplorer(r.uid, data); changed++; continue; }
    let mine = null; try { mine = JSON.parse(rawSave(id)); } catch (e) {}
    if (!mine || savedAt(data) > savedAt(mine)) { replaceSave(id, data); changed++; }
  }
  return changed;
}
async function pull(code) {
  const res = await fetch(`${API}?code=${encodeURIComponent(code)}`, { cache: 'no-store' });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error('pull ' + res.status);
  return res.json();
}
async function push(code) {
  const res = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code, explorers: localPayload() }) });
  if (!res.ok) throw new Error('push ' + res.status);
}
/** pull and merge (only when the game opens or the code is entered), then send everything back */
export async function syncAll(withPull = true) {
  const c = get(); if (!c.on || !c.code || !online()) return { ok: false, changed: 0 };
  try {
    const changed = withPull ? mergeIn(await pull(c.code)) : 0;
    await push(c.code);
    set({ ...get(), last: new Date().toISOString(), err: '' });
    return { ok: true, changed };
  } catch (e) { set({ ...get(), err: String(e.message || e) }); return { ok: false, changed: 0 }; }
}
let pushT = null;
/** after a save: send a little later, so a burst of saves is one upload */
export function saved() {
  const c = get(); if (!c.on || !online()) return;
  clearTimeout(pushT); pushT = setTimeout(() => syncAll(false), 8000);
}
/** a grown-up turns it on: a new code, or a code from another device */
export async function turnOn(code) {
  code = (code || makeCode()).trim().toLowerCase().replace(/\s+/g, '-');
  if (!CODE.test(code)) return { ok: false, why: 'That code does not look right. It is four words and three numbers, like otter-maple-river-ridge-482.' };
  set({ on: true, code, last: null, err: '' });
  const r = await syncAll(true);
  return r.ok ? { ok: true, code, changed: r.changed } : { ok: false, why: 'Could not reach the website just now. It will try again next time the game opens.', code };
}
export function turnOff() { set({ ...get(), on: false }); }
export function initSync(onChanged) {
  addEventListener('online', () => syncAll(false));
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') syncAll(false); });
  syncAll(true).then(r => { if (r.changed && onChanged) onChanged(r.changed); });
}
