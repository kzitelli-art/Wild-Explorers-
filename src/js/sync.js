/* ============ ONLINE SAVES ============
   Each explorer signs in on his own (Kameron, 2026-11-29): a name and a
   secret number, kept per explorer in cc-signin.<uid>, so two children on one
   iPad save to two accounts and signing one in never touches the other. A
   name belongs to whoever claimed it first. The older family code (cc-sync
   {on, code}) still works and keeps every explorer that has no sign-in of
   his own. The game never needs any of it: with no connection it carries on
   and syncs later.

   Rules, so nothing is lost:
   - It pulls only when the game opens (or when the code is entered), never
     during play, so nothing is swapped out from under him.
   - For each explorer the newer save wins (meta.saved). A save that is
     replaced is kept aside first (<key>.before-sync).
   - An explorer from another device is added, never merged into someone else.
   - Photos of real finds stay on this device. */
import { explorers, uidOf, idForUid, rawSave, replaceSave, addRemoteExplorer, peek, currentId } from './explorers.js';
import { migrate } from './save.js';

const CFG = 'cc-sync', API = '/api/sync';
const WORDS = ['otter', 'maple', 'river', 'ridge', 'fern', 'heron', 'trout', 'moss', 'acorn', 'cedar', 'creek', 'pebble', 'willow', 'robin', 'beetle', 'salamander',
  'meadow', 'canyon', 'cactus', 'lizard', 'gecko', 'baobab', 'lemur', 'toucan', 'jaguar', 'firefly', 'cricket', 'boulder', 'hollow', 'pine', 'birch', 'aspen',
  'falcon', 'badger', 'turtle', 'newt', 'spruce', 'thistle', 'clover', 'sparrow', 'bramble', 'quartz', 'canoe', 'compass', 'lantern', 'trail', 'summit', 'harbor'];
export const CODE = /^[a-z]{2,10}(-[a-z]{2,10}){3}-\d{3}$/;
const get = () => { try { return JSON.parse(localStorage.getItem(CFG)) || {}; } catch (e) { return {}; } };
const set = c => { try { localStorage.setItem(CFG, JSON.stringify(c)); } catch (e) {} };
/** the family-code setting only ({on, code, last, err}); sign-ins live with each explorer */
export const syncState = () => get();
const familyOn = () => { const c = get(); return !!(c.on && c.code); };

/* ---- one sign-in per explorer, beside his save ---- */
export const cleanName = n => String(n || '').normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase();
const CRED = uid => 'cc-signin.' + uid;
/** this explorer's sign-in {name, pin, last, err}, or null */
export function credOf(id) {
  const uid = id && uidOf(id); if (!uid) return null;
  try { const c = JSON.parse(localStorage.getItem(CRED(uid))); return c && c.name && c.pin ? c : null; } catch (e) { return null; }
}
function setCred(id, c) { const uid = id && uidOf(id); if (!uid) return false; try { localStorage.setItem(CRED(uid), JSON.stringify(c)); return true; } catch (e) { return false; } }
/** note how a save went, only if the explorer still has the same sign-in (a sign-out in the meantime stays signed out) */
function touchCred(id, c, patch) { const now = credOf(id); if (now && now.name === c.name && now.pin === c.pin) setCred(id, { ...now, ...patch }); }
/** "Sign out of this iPad": forgets this explorer's sign-in only. His game stays here. */
export function forgetSignIn(id) { const uid = id && uidOf(id); if (uid) try { localStorage.removeItem(CRED(uid)); } catch (e) {} boardCache = null; }
/** is this explorer kept online (his own sign-in, or the family code)? */
export const savesOnline = (id = currentId()) => !!(credOf(id) || familyOn());

/* ---- moving the one device-wide sign-in of 2026-11-28 onto its explorer ----
   cc-sync held {on, name, pin} for the whole device. It goes to the explorer
   whose name matches, else the one playing, else the first; then name and
   number leave cc-sync. Safe to run on every load: nothing is deleted until
   the explorer has it, and an explorer's own sign-in is never replaced. */
export function migrateSignIn() {
  const c = get(); if (!c.name || !c.pin) return null;
  const list = explorers(); if (!list.length) return null;                     // nobody to give it to yet: try again next time
  const want = cleanName(c.name);
  const match = list.find(e => { const st = peek(e.id); return st && cleanName(st.profile && st.profile.name) === want; });
  const id = (match || list.find(e => e.id === currentId()) || list[0]).id;
  if (!credOf(id) && !setCred(id, { name: c.name, pin: c.pin, last: c.last || null, err: '' })) return null;
  set(c.code ? { on: !!c.on, code: c.code, last: c.last || null, err: c.err || '' } : { on: false });
  return id;
}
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

/** one explorer, ready to send (null when his save cannot be read: nothing empty is ever sent) */
function payloadOf(id) {
  let data = null; try { data = JSON.parse(rawSave(id)); } catch (err) {}
  return data && data.found && data.profile ? { uid: uidOf(id), saved: savedAt(data), data, ...(boardHidden(id) ? { hide: true } : {}) } : null;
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
/** one remote explorer into this device: added if new, else the newer save wins (the older kept aside) */
function mergeOne(r, data) {
  const id = idForUid(r.uid);
  if (!id) { addRemoteExplorer(r.uid, data); return 1; }
  let mine = null; try { mine = JSON.parse(rawSave(id)); } catch (e) {}
  if (!mine || savedAt(data) > savedAt(mine)) { replaceSave(id, data); return 1; }
  return 0;
}
/** bring in what is newer online. own: the uid this account belongs to (null for the family code).
    An account from 2026-11-28 may also hold other explorers (the device uploaded everyone then):
    they are added here without a sign-in, and one who has a sign-in of his own is left to his own account.
    Returns how many explorers changed here. */
function mergeIn(remote, own = null) {
  let changed = 0;
  for (const r of (remote && remote.explorers) || []) {
    if (!r || typeof r.uid !== 'string') continue;
    let data; try { data = migrate(r.data); } catch (e) { continue; }
    if (own && r.uid !== own) { const id = idForUid(r.uid); if (id && credOf(id)) continue; }
    changed += mergeOne(r, data);
  }
  return changed;
}
/** every call gives up after 12 s, so a bad connection shows a message instead of hanging forever */
const timed = (url, opts = {}) => { const ac = typeof AbortController === 'function' ? new AbortController() : null; const tm = ac && setTimeout(() => ac.abort(), 12000);
  return fetch(url, ac ? { ...opts, signal: ac.signal } : opts).finally(() => clearTimeout(tm)); };
const post = body => timed(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
const fail = async (res, what) => { const e = new Error(what + ' ' + res.status); e.status = res.status; try { e.body = await res.json(); } catch (x) {} return e; };
/** one account's saves: {action:'pull'|'register', name, pin} */
async function pullAcct(c, action = 'pull') {
  const res = await post({ action, name: c.name, pin: c.pin });
  if (!res.ok) throw await fail(res, action);
  return res.json();
}
async function pullFamily(code) {
  const res = await timed(`${API}?code=${encodeURIComponent(code)}`, { cache: 'no-store' });
  if (res.status === 404) return null;
  if (!res.ok) throw await fail(res, 'pull');
  return res.json();
}
/** one explorer, alone, under his own account */
async function pushOne(id, c) {
  const x = payloadOf(id); if (!x) return;
  const res = await post({ name: c.name, pin: c.pin, explorers: [x] });
  if (!res.ok) throw await fail(res, 'push');
  boardCache = null;                                              // our own save may have moved the board
}
/** the family code keeps everyone who has no sign-in of his own */
async function pushFamily(code) {
  const list = explorers().filter(e => !credOf(e.id)).map(e => payloadOf(e.id)).filter(Boolean);
  if (!list.length) return;
  const res = await post({ code, explorers: list.slice(0, 20) });
  if (!res.ok) throw await fail(res, 'push');
  boardCache = null;
}
/** pull and merge (only when the game opens), then send each explorer to his own account.
    One account that fails never stops the others. */
let chain = Promise.resolve();
export function syncAll(withPull = true) { const run = chain.then(() => syncNow(withPull)); chain = run.catch(() => {}); return run; }
async function syncNow(withPull) {
  if (!online()) return { ok: false, changed: 0 };
  let changed = 0, tried = 0, bad = 0, status;
  const signed = explorers().map(e => [e.id, credOf(e.id)]).filter(([, c]) => c);          // fixed before anyone new arrives
  for (const [id, c] of signed) {
    tried++;
    try {
      if (withPull) changed += mergeIn(await pullAcct(c), uidOf(id));
      await pushOne(id, c);
      touchCred(id, c, { last: new Date().toISOString(), err: '' });
    } catch (e) { bad++; status = status || e.status; touchCred(id, c, { err: String(e.message || e) }); }
  }
  const f = get();
  if (f.on && f.code) {
    tried++;
    try {
      if (withPull) changed += mergeIn(await pullFamily(f.code));
      await pushFamily(f.code);
      set({ ...get(), last: new Date().toISOString(), err: '' });
    } catch (e) { bad++; status = status || e.status; set({ ...get(), err: String(e.message || e) }); }
  }
  return { ok: tried > 0 && !bad, changed, status };
}
/** sign in with a name and a PIN. */
export const NAME_OK = /^[\p{L}\p{N}][\p{L}\p{N} '-]{1,19}$/u, PIN_OK = /^\d{4,6}$/;
const tidy = n => String(n || '').trim().replace(/\s+/g, ' ');
const OFFLINE = 'This iPad is offline. Check the Wi-Fi, then try again.';
const NOREACH = 'This iPad could not reach the game\'s website. Check the Wi-Fi (open another website to test), then try again.';
const takenWhy = name => `That name is taken. Try a different name, like ${name} W or ${name}2.`;
function why(e, name) {
  return e.status === 409 ? takenWhy(name)
    : e.status === 401 ? 'That secret number is not right for that name. Try again.'
    : e.status === 404 ? `There is no explorer called ${name}. Check the spelling.`
    : e.status === 429 ? `Too many wrong tries. Wait ${(e.body && e.body.minutes) || 15} minutes.`
    : NOREACH;
}
function check(name, pin) {
  if (!NAME_OK.test(name)) return 'Type a name with 2 to 20 letters.';
  if (pin !== undefined && !PIN_OK.test(pin)) return 'The secret number is 4 to 6 numbers.';
  if (!online()) return OFFLINE;
  return '';
}
/** claim a name with a new secret number. Nothing is stored here: attachSignIn gives it to an explorer.
    -> {ok, cred} or {ok:false, why, status} (409: the name is taken) */
export async function claimName(name, pin) {
  name = tidy(name); pin = String(pin || '').trim();
  const bad = check(name, pin); if (bad) return { ok: false, why: bad };
  try { await pullAcct({ name, pin }, 'register'); }
  catch (e) { return { ok: false, why: why(e, name), status: e.status }; }
  return { ok: true, cred: { name, pin, last: null, err: '' }, name };
}
/** give a sign-in to one explorer, and save him at once (only him) */
export async function attachSignIn(id, cred) {
  if (!setCred(id, cred)) return { ok: false };
  try { await pushOne(id, cred); touchCred(id, cred, { last: new Date().toISOString(), err: '' }); }
  catch (e) { touchCred(id, cred, { err: String(e.message || e) }); }
  return { ok: true };
}
/** how many numbers that name's secret number has (4 or 6), before the pad is shown.
    -> {ok, digits} or {ok:false, why, status} (404: no explorer has that name) */
export async function digitsFor(name) {
  name = tidy(name);
  const bad = check(name); if (bad) return { ok: false, why: bad };
  try {
    const res = await post({ action: 'digits', name });
    if (!res.ok) throw await fail(res, 'digits');
    const j = await res.json(); return { ok: true, digits: j.digits === 6 ? 6 : 4 };
  } catch (e) { return { ok: false, why: why(e, name), status: e.status }; }
}
/** "I've played before": a name and number bring that account's explorers onto this iPad.
    The explorer who carries that name gets the sign-in; nobody else's sign-in is touched. */
export async function signBackIn(name, pin) {
  name = tidy(name); pin = String(pin || '').trim();
  const bad = check(name, pin); if (bad) return { ok: false, why: bad };
  const c = { name, pin, last: null, err: '' };
  let remote;
  try { remote = await pullAcct(c); }
  catch (e) { return { ok: false, why: why(e, name), status: e.status }; }
  const list = ((remote && remote.explorers) || []).filter(r => r && typeof r.uid === 'string' && r.data);
  const want = cleanName(name);
  const mineR = list.find(r => cleanName(r.data.profile && r.data.profile.name) === want) || (list.length === 1 ? list[0] : null) || list[0];
  let changed = 0, id = null;
  for (const r of list) {
    let data; try { data = migrate(r.data); } catch (e) { continue; }
    if (r !== mineR) { const there = idForUid(r.uid); if (there && credOf(there)) continue; }          // someone else's own account looks after him
    changed += mergeOne(r, data);
    if (r === mineR) id = idForUid(r.uid);
  }
  if (!id) {                                       // an account with no saves yet: the explorer here with that name, if he has no sign-in
    const e = explorers().find(x => { const st = peek(x.id); return st && cleanName(st.profile && st.profile.name) === want && !credOf(x.id); });
    if (!e) return { ok: false, why: 'That sign-in has no saved game yet. Pick the explorer, then pick a secret number.' };
    id = e.id;
  }
  setCred(id, c);
  try { await pushOne(id, c); touchCred(id, c, { last: new Date().toISOString(), err: '' }); } catch (e) { touchCred(id, c, { err: String(e.message || e) }); }
  return { ok: true, changed, name, id };
}
let pushT = null;
/** after a save: send a little later, so a burst of saves is one upload */
export function saved() {
  if (!online() || !(familyOn() || explorers().some(e => credOf(e.id)))) return;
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
  migrateSignIn();
  addEventListener('online', () => syncAll(false));
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') syncAll(false); });
  syncAll(true).then(r => { if (r.changed && onChanged) onChanged(r.changed); });
}
