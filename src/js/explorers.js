/* ============ EXPLORERS ============
   More than one child can keep a museum on the same device. Each explorer is
   a whole save of its own under its own storage key, so one child's game can
   never touch another's. The first explorer keeps the original key, which is
   where Zayn's collection already lives: it is never moved or rewritten.

   The index only lists who exists and who is playing. Names and looks are
   read from each save, so they cannot disagree. */
import { KEY } from './config.js';
import { migrate } from './save.js';
import { useKey } from './state.js';

const INDEX = 'creek-catcher-explorers';
export const keyFor = id => id === 'p1' ? KEY : `${KEY}.${id}`;
let ix = { current: null, list: [] };

const store = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } } };

/** read the index, creating it from an existing save the first time */
export function initExplorers() {
  let saved = null;
  try { saved = JSON.parse(store.get(INDEX)); } catch (e) {}
  if (saved && Array.isArray(saved.list)) ix = { current: saved.current || null, list: saved.list.filter(e => e && typeof e.id === 'string') };
  if (!ix.list.some(e => e.id === 'p1') && store.get(KEY)) ix.list.unshift({ id: 'p1' });     // the collection from before explorers existed
  // An explorer whose save cannot be read right now stays listed: dropping them here would make a
  // passing read glitch permanent. Only removing an explorer on purpose takes them off the list.
  if (!ix.list.some(e => e.id === ix.current)) ix.current = ix.list.length === 1 ? ix.list[0].id : null;
  write();
  if (ix.current) useKey(keyFor(ix.current));
  return ix;
}
const write = () => store.set(INDEX, JSON.stringify(ix));
export const explorers = () => ix.list.slice();
export const currentId = () => ix.current;
export function choose(id) { ix.current = id; write(); useKey(keyFor(id)); }

/** a fresh id and an empty slot for a new explorer; returns the id */
export function addExplorer(data) {
  let n = 2; while (ix.list.some(e => e.id === 'p' + n) || store.get(keyFor('p' + n)) != null) n++;
  const id = ix.list.length || store.get(KEY) ? 'p' + n : 'p1';
  if (data) store.set(keyFor(id), JSON.stringify(data));
  ix.list.push({ id }); write();
  return id;
}

/* ---------- online saves: each explorer has an id that is the same on every device ---------- */
const newUid = () => Array.from(crypto.getRandomValues(new Uint8Array(10)), b => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join('');
/** this explorer's id for online saves, made the first time it is asked for */
export function uidOf(id) { const e = ix.list.find(x => x.id === id); if (!e) return null; if (!e.uid) { e.uid = newUid(); write(); } return e.uid; }
export const idForUid = uid => (ix.list.find(e => e.uid === uid) || {}).id || null;
export const rawSave = id => store.get(keyFor(id));
/** replace an explorer's save with a newer one from online; the old one is kept aside first */
export function replaceSave(id, data) {
  const old = store.get(keyFor(id));
  if (old) store.set(`${keyFor(id)}.before-sync`, old);
  return store.set(keyFor(id), JSON.stringify(data));
}
/** an explorer made on another device arrives here */
export function addRemoteExplorer(uid, data) { const id = addExplorer(data); const e = ix.list.find(x => x.id === id); e.uid = uid; write(); return id; }

/** removing an explorer keeps their save, renamed aside, so a grown-up can still get it back */
export function retireExplorer(id) {
  const raw = store.get(keyFor(id));
  if (raw) store.set(`${keyFor(id)}.removed-${new Date().toISOString().slice(0, 10)}`, raw);
  try { localStorage.removeItem(keyFor(id)); } catch (e) {}
  ix.list = ix.list.filter(e => e.id !== id);
  if (ix.current === id) ix.current = null;
  write();
}

/** what the picker shows for one explorer, read straight from their save */
export function peek(id) {
  try { const raw = store.get(keyFor(id)); if (!raw) return null; return migrate(JSON.parse(raw)); } catch (e) { return null; }
}

/** photos for anyone but the first explorer are kept under their own prefix */
export const photoPrefix = () => ix.current && ix.current !== 'p1' ? ix.current + '|' : '';
