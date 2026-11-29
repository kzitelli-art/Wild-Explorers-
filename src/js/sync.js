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
/** can this page reach the website right now? (not from a file, not offline) */
export const canReach = () => online();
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
    return data && data.found && data.profile ? { uid: uidOf(e.id), saved: savedAt(data), data, ...(boardHidden(e.id) ? { hide: true } : {}) } : null; }).filter(Boolean);
}
/* ---- the leaderboard: kept per explorer beside the save; visible unless a grown-up turned it off ---- */
const HIDE = id => 'cc-board-hide.' + id;
export const boardHidden = id => { try { return localStorage.getItem(HIDE(id)) === '1'; } catch (e) { return false; } };
export function setBoardHidden(id, hide) { try { hide ? localStorage.setItem(HIDE(id), '1') : localStorage.removeItem(HIDE(id)); } catch (e) {} boardCache = null; }
let boardCache = null;
/** the public leaderboard, or null when it cannot be reached. Never throws. Cached for a minute. */
export async function fetchBoard() {
  if (boardCache && Date.now() - boardCache.t < 60000) return boardCache.entries;
  if (!online()) return null;
  try {
    const res = await fetch(API + '?board=1', { cache: 'no-store' });
    if (!res.ok) return null;
    const j = await res.json(), entries = Array.isArray(j.entries) ? j.entries : null;
    if (entries && entries.length) boardCache = { t: Date.now(), entries };
    return entries;
  } catch (e) { return null; }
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
/** every call gives up after 12 s, so a bad connection shows a message instead of hanging forever */
const timed = (url, opts = {}) => { const ac = typeof AbortController === 'function' ? new AbortController() : null; const tm = ac && setTimeout(() => ac.abort(), 12000);
  return fetch(url, ac ? { ...opts, signal: ac.signal } : opts).finally(() => clearTimeout(tm)); };
const post = body => timed(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
/** c is the stored config: signed in with a name and PIN, or (older) a family code */
async function pull(c, action = 'pull') {
  const res = c.name ? await post({ action, name: c.name, pin: c.pin }) : await timed(`${API}?code=${encodeURIComponent(c.code)}`, { cache: 'no-store' });
  if (res.status === 404 && !c.name) return null;
  if (!res.ok) { const e = new Error('pull ' + res.status); e.status = res.status; try { e.body = await res.json(); } catch (x) {} throw e; }
  return res.json();
}
async function push(c) {
  const res = await post(c.name ? { name: c.name, pin: c.pin, explorers: localPayload() } : { code: c.code, explorers: localPayload() });
  if (!res.ok) { const e = new Error('push ' + res.status); e.status = res.status; throw e; }
  boardCache = null;                                              // our own save may have moved the board
}
/** pull and merge (only when the game opens or the code is entered), then send everything back */
export async function syncAll(withPull = true) {
  const c = get(); if (!c.on || !(c.code || c.name) || !online()) return { ok: false, changed: 0 };
  try {
    const changed = withPull ? mergeIn(await pull(c)) : 0;
    await push(c);
    set({ ...get(), last: new Date().toISOString(), err: '' });
    return { ok: true, changed };
  } catch (e) { set({ ...get(), err: String(e.message || e) }); return { ok: false, changed: 0, status: e.status }; }
}
/** sign in with a name and a PIN. create: make the sign-in if the name is free. */
export const NAME_OK = /^[\p{L}\p{N}][\p{L}\p{N} '-]{1,19}$/u, PIN_OK = /^\d{4,6}$/;
export async function signIn(name, pin, create) {
  name = String(name || '').trim().replace(/\s+/g, ' '); pin = String(pin || '').trim();
  if (!NAME_OK.test(name)) return { ok: false, why: 'Type a name with 2 to 20 letters.' };
  if (!PIN_OK.test(pin)) return { ok: false, why: 'The secret number is 4 to 6 numbers.' };
  if (!online()) return { ok: false, why: 'This iPad is offline. Check the Wi-Fi, then try again.' };
  const c = { on: true, name, pin, last: null, err: '' };
  let remote;
  try { remote = await pull(c, create ? 'register' : 'pull'); }
  catch (e) {
    const why = e.status === 409 ? 'Someone with that name already uses that number. Pick a different secret number.'
      : e.status === 404 ? 'That name and number do not match a saved game. Check them and try again.'
      : e.status === 429 ? `Too many wrong tries. Wait ${(e.body && e.body.minutes) || 15} minutes.`
      : 'This iPad could not reach the game\'s website. Check the Wi-Fi (open another website to test), then try again.';
    return { ok: false, why, status: e.status };
  }
  set(c);
  const changed = mergeIn(remote);
  try { await push(c); set({ ...get(), last: new Date().toISOString(), err: '' }); } catch (e) { set({ ...get(), err: String(e.message || e) }); }
  return { ok: true, changed, name };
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
