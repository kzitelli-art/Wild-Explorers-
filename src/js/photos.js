/* ============ PHOTOS ============
   Field photos live in IndexedDB. localStorage has about 5MB total and a
   handful of photos would fill it and take the whole collection down with
   it. The save file only records that a photo exists; the bytes live here. */
import { PHOTO_DB } from './config.js';
import { S } from './state.js';
import { legacyPhotoKey } from './save.js';
import { photoPrefix } from './explorers.js';
const P = k => photoPrefix() + k;

const PDB = { db: null };
function pdb() {
  if (PDB.db) return Promise.resolve(PDB.db);
  return new Promise((res, rej) => {
    const r = indexedDB.open(PHOTO_DB, 1);
    r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains('p')) r.result.createObjectStore('p'); };
    r.onsuccess = () => { PDB.db = r.result; res(r.result); };
    r.onerror = () => rej(r.error);
  });
}
export async function photoPut(key, dataUrl) {
  try { const d = await pdb(); return await new Promise((res, rej) => {
    const t = d.transaction('p', 'readwrite'); t.objectStore('p').put(dataUrl, P(key));
    t.oncomplete = () => res(true); t.onerror = () => rej(t.error); }); } catch (e) { return false; }
}
async function rawGet(key) {
  try { const d = await pdb(); return await new Promise(res => {
    const q = d.transaction('p', 'readonly').objectStore('p').get(P(key));
    q.onsuccess = () => res(q.result || null); q.onerror = () => res(null); }); } catch (e) { return null; }
}
/** A photo taken in build `e` is stored under the old id. It is still found,
    and copied to its new key the first time it is read. The old copy is left alone. */
export async function photoGet(key) {
  const v = await rawGet(key);
  if (v) return v;
  const old = !photoPrefix() && legacyPhotoKey(key);      // build e photos belong to the first explorer only
  if (!old) return null;
  const ov = await rawGet(old);
  if (ov) await photoPut(key, ov);
  return ov;
}
export async function photoDel(key) {
  const keys = [P(key), !photoPrefix() && legacyPhotoKey(key)].filter(Boolean);
  try { const d = await pdb(); return await new Promise(res => {
    const t = d.transaction('p', 'readwrite'); keys.forEach(k => t.objectStore('p').delete(k));
    t.oncomplete = () => res(true); t.onerror = () => res(false); }); } catch (e) { return false; }
}
export async function photoAll() {
  const out = {};
  for (const [id, f] of Object.entries(S.found)) for (const k of ['wild', 'physical']) {
    if (!f || !f[k] || !f[k].photo) continue;
    const v = await photoGet(id + ':' + k); if (v) out[id + ':' + k] = v;
  }
  return out;
}
/* shrink before storing: a phone photo is 4MB and we need none of that */
export function shrink(file, max = 900, q = .72) {
  return new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onerror = () => rej();
    fr.onload = () => {
      const im = new Image();
      im.onerror = () => rej();
      im.onload = () => {
        let { width: w, height: h } = im;
        if (w > max || h > max) { const k = max / Math.max(w, h); w = Math.round(w * k); h = Math.round(h * k); }
        const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
        cv.getContext('2d').drawImage(im, 0, 0, w, h);
        res(cv.toDataURL('image/jpeg', q));
      };
      im.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
}
