/* The live save. S is one object for the life of the page; loading or
   restoring replaces its contents, never the object. */
import { KEY as FIRST_KEY } from './config.js';
import { blank, migrate, versionOf, SAVE_VERSION } from './save.js';

export const S = blank();
export function replaceState(next) {
  for (const k of Object.keys(S)) delete S[k];
  Object.assign(S, next);
}
let locked = false;       // set when the stored save is from a newer build: never write over it
let KEY = FIRST_KEY;      // which explorer's save is open
/** switch to another explorer's storage. Nothing is written until the next save(). */
export function useKey(k) { KEY = k; locked = false; }
export function save() {
  if (locked) return;
  try {
    S.meta = { version: SAVE_VERSION, saved: new Date().toISOString() };
    localStorage.setItem(KEY, JSON.stringify(S));
    dispatchEvent(new Event('cc-saved'));          // online saves, when a grown-up has turned them on
  } catch (e) {}
}
/** Read the stored collection. An older save is copied aside before it is upgraded. */
export function loadStored() {
  let raw = null;
  try { raw = localStorage.getItem(KEY); } catch (e) {}
  if (!raw) return { fresh: true };
  let parsed;
  try { parsed = JSON.parse(raw); }
  catch (e) {
    try { localStorage.setItem(KEY + '.unreadable', raw); } catch (e2) {}
    return { fresh: true, damaged: true };
  }
  const from = versionOf(parsed);
  try {
    if (from < SAVE_VERSION) { try { localStorage.setItem(`${KEY}.backup-v${from}`, raw); } catch (e) {} }
    replaceState(migrate(parsed));
    if (from < SAVE_VERSION) save();
    return { fresh: false, migratedFrom: from < SAVE_VERSION ? from : null };
  } catch (e) {
    // A save from a newer build: leave it exactly as it is and do not write over it.
    locked = true;
    return { fresh: true, locked: true };
  }
}
export const player = () => (S.profile && S.profile.name) || 'Explorer';
export const possessive = () => { const n = player(); return n + (/s$/i.test(n) ? '’' : '’s'); };
