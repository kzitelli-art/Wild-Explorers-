/* The save file: its shape, how old ones are brought forward, and how a
   damaged one is repaired. Pure functions only. Zayn has a real collection,
   so the rule is: migrate() never throws away anything it does not understand. */
import { byId, LEGACY_IDS, SITEKEYS } from './data.js';
import { DEFAULTS, LEGACY_PLAYER } from './config.js';

export const SAVE_VERSION = 5;

export function blankProfile() {
  return { name: DEFAULTS.player, places: [...DEFAULTS.places], place: DEFAULTS.places[0], openAll: false, look: { skin: 2, hair: 0, vest: 0, hat: 0, hatStyle: 0, hairStyle: 0, glasses: 0, hold: 0, pack: 0, pet: 0 } };
}
/** supplies he carries, used up as he plays: capped at 99 each */
export const BAG_MAX = 99;
export const blankBag = () => ({ antivenom: 0, bait: 0, repel: 0 });
export function blank() {
  return { found: {}, placed: [], research: {}, profile: { ...blankProfile(), worldsV: 1 }, bag: blankBag(), meta: { version: SAVE_VERSION, saved: null } };   // a new explorer opens worlds by finding animals
}

/* ---- migrations: one step per version, each takes and returns plain data ---- */
const rekey = (obj, map) => {
  const out = {};
  for (const [k, v] of Object.entries(obj || {})) {
    const nk = map[k] || k;
    if (!(nk in out) || map[k]) out[nk] = v;
  }
  return out;
};
const STEPS = {
  /* 3 -> 4: species ids now match the master list (bess -> bess-beetle), and
     the player's name and places move out of the code into a profile. */
  3(d) {
    d.found = rekey(d.found, LEGACY_IDS);
    d.research = rekey(d.research, LEGACY_IDS);
    d.placed = (Array.isArray(d.placed) ? d.placed : []).map(p =>
      p && typeof p === 'object' ? { ...p, id: LEGACY_IDS[p.id] || p.id } : p);
    if (!d.profile || typeof d.profile !== 'object') d.profile = { ...blankProfile(), name: LEGACY_PLAYER };
    return d;
  },
  /* 4 -> 5: the fact pass corrected twelve typical lengths (the harvestman's
     45 mm was a leg span). Recorded sizes were rolled from the old lengths,
     so they are re-scaled to the corrected ones. Nothing else changes. */
  4(d) {
    const scaled = (v, id) => Math.max(1, Math.round(v * MM_FIX[id][1] / MM_FIX[id][0]));
    for (const p of Array.isArray(d.placed) ? d.placed : [])
      if (p && MM_FIX[p.id] && Number.isFinite(+p.mm) && +p.mm > 0) p.mm = scaled(+p.mm, p.id);
    for (const [id, r] of Object.entries(d.research || {}))
      if (r && MM_FIX[id] && +r.best > 0) r.best = scaled(+r.best, id);
    return d;
  },
};
/* [length in build e, corrected length] in mm */
const MM_FIX = { 'pill-bug': [12, 10], springtail: [3, 2], earthworm: [90, 110], centipede: [60, 45], harvestman: [45, 6],
  'rove-beetle': [12, 8], 'wood-cockroach': [25, 22], termite: [6, 4], 'camel-cricket': [25, 20],
  'redback-salamander': [90, 75], 'eyed-click-beetle': [42, 35], 'glowworm-beetle': [50, 40] };
export const sizeFix = (id, v) => MM_FIX[id] && v > 0 ? Math.max(1, Math.round(v * MM_FIX[id][1] / MM_FIX[id][0])) : v;

export function versionOf(d) {
  const v = d && d.meta && +d.meta.version;
  return Number.isFinite(v) && v > 0 ? v : 3;      // build `e` and everything before it wrote 3 or nothing
}

/** Bring any earlier save up to the current shape. Returns a new object. */
export function migrate(raw) {
  if (!raw || typeof raw !== 'object') return blank();
  let d = JSON.parse(JSON.stringify(raw));
  let v = versionOf(d);
  if (v > SAVE_VERSION) throw new Error('save is from a newer version of the game');
  while (v < SAVE_VERSION) {
    d = STEPS[v] ? STEPS[v](d) : d;
    v++;
  }
  d.meta = { ...(d.meta || {}), version: SAVE_VERSION };
  return normalise(d);
}

/** Repair a current-version save. Entries for species this build does not
    know are kept untouched so a later build can still show them. */
export function normalise(d) {
  const out = blank();
  if (!d || typeof d !== 'object') return out;
  const states = new Set(['spotted', 'caught', 'studied']);
  const rec = r => (r && typeof r === 'object') ? r : null;

  Object.entries(d.found || {}).forEach(([id, f]) => {
    if (!f || typeof f !== 'object') return;
    out.found[id] = { state: states.has(f.state) ? f.state : 'caught',
      place: typeof f.place === 'string' ? f.place : '',
      wild: rec(f.wild), physical: rec(f.physical) };
    if (Array.isArray(f.morphs)) out.found[id].morphs = [...new Set(f.morphs.filter(m => typeof m === 'string' && /^[a-z0-9-]{1,30}$/.test(m)))].slice(0, 10);   // rare colour forms found
  });

  (Array.isArray(d.placed) ? d.placed : []).forEach(p => {
    if (!p || typeof p.id !== 'string' || out.placed.some(x => x.id === p.id)) return;
    const sp = byId(p.id);
    out.placed.push({ id: p.id,
      mm: Number.isFinite(+p.mm) && +p.mm > 0 ? +p.mm : (sp ? sp.mm : 0),
      mul: Number.isFinite(+p.mul) ? Math.min(1.6, Math.max(.5, +p.mul)) : 1,
      x: p.x != null && Number.isFinite(+p.x) ? +p.x : null,
      y: p.y != null && Number.isFinite(+p.y) ? +p.y : null,
      rot: Number.isFinite(+p.rot) ? Math.max(-40, Math.min(40, +p.rot)) : 0,
      pinned: !!p.pinned, released: !!p.released || !!(sp && sp.mount === 'photo'),
      ...(typeof p.morph === 'string' && /^[a-z0-9-]{1,30}$/.test(p.morph) ? { morph: p.morph } : {}) });
  });

  Object.entries(d.research || {}).forEach(([id, r]) => {
    if (!r || typeof r !== 'object') return;
    out.research[id] = { n: Math.max(0, +r.n || 0),
      sites: Array.isArray(r.sites) ? [...new Set(r.sites.filter(x => SITEKEYS.includes(x)))] : [],
      onsight: !!r.onsight, best: Math.max(0, +r.best || 0) };
  });

  const p = d.profile && typeof d.profile === 'object' ? d.profile : {};
  const clean = t => typeof t === 'string' ? t.replace(/[<>]/g, '').trim().slice(0, 60) : '';
  const places = (Array.isArray(p.places) ? p.places : []).map(clean).filter(Boolean);
  out.profile.name = clean(p.name) || DEFAULTS.player;
  out.profile.places = places.length ? [...new Set(places)] : [...DEFAULTS.places];
  out.profile.place = out.profile.places.includes(clean(p.place)) ? clean(p.place) : out.profile.places[0];

  out.profile.openAll = !!p.openAll;
  // Worlds became something to open on 2026-11-28. A save from before then (no worldsV) keeps every world
  // it could already walk into; explorers made since (worldsV in their blank profile) open them by finding animals.
  out.profile.worldsV = 1;
  if (p.worldsV === undefined || p.allWorlds) out.profile.allWorlds = true;
  if (typeof p.buddy === 'string' && /^[a-z0-9-]{2,60}$/.test(p.buddy) && out.found[p.buddy]) out.profile.buddy = p.buddy;   // the trail buddy, if he chose one
  const lk = p.look && typeof p.look === 'object' ? p.look : {};
  for (const k of Object.keys(out.profile.look)) if (Number.isInteger(lk[k]) && lk[k] >= 0 && lk[k] < 32) out.profile.look[k] = lk[k];

  const bg = d.bag && typeof d.bag === 'object' ? d.bag : {};      // older saves have none: an empty bag
  for (const k of Object.keys(out.bag)) out.bag[k] = Number.isFinite(+bg[k]) ? Math.min(BAG_MAX, Math.max(0, Math.floor(+bg[k]))) : 0;

  out.meta = { version: SAVE_VERSION, saved: d.meta && d.meta.saved || null };
  return out;
}

/** photo keys in an old export or an old database: `bess:wild` -> `bess-beetle:wild` */
export function photoKey(k) {
  const i = String(k).lastIndexOf(':');
  if (i < 0) return k;
  const id = k.slice(0, i);
  return (LEGACY_IDS[id] || id) + k.slice(i);
}
export function legacyPhotoKey(k) {
  const i = String(k).lastIndexOf(':');
  const sp = i > 0 && byId(k.slice(0, i));
  return sp && sp.legacyId ? sp.legacyId + k.slice(i) : null;
}

/** Check and convert an export file. Returns {ok, error} or {ok, data, photos, summary}. */
/* ---------- photos: what an untrusted photo may look like ---------- */
export const PHOTO_LIMITS = { chars: 3_000_000, count: 800, total: 60_000_000, pixels: 8000, fileBytes: 80_000_000 };
const PHOTO_RE = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/;
/** a photo value that is safe to put in an image's src: strict base64 raster data URL, bounded */
export const isSafePhoto = v => typeof v === 'string' && v.length <= PHOTO_LIMITS.chars && PHOTO_RE.test(v);

export function readExport(p) {
  if (!p || typeof p !== 'object' || p.app !== 'creek-catcher') return { ok: false, error: 'That is not a Wild Explorers save.' };
  if (+p.version > SAVE_VERSION) return { ok: false, error: 'That save is from a newer version of the game.' };
  let data;
  try {
    const d = p.data && typeof p.data === 'object' ? p.data : {};
    const v = +(d.meta && d.meta.version) || +p.version || 3;
    data = migrate({ ...d, meta: { ...(d.meta || {}), version: v } });
  } catch (e) { return { ok: false, error: 'That save could not be read.' }; }
  const n = Object.values(data.found).filter(f => f.state !== 'spotted').length;
  if (!n && !data.placed.length) return { ok: false, error: 'That save is empty — nothing to restore.' };
  // Photos from a file are untrusted. Only plain base64 JPEG/PNG/WebP data URLs pass (no SVG, no quotes or
  // markup can appear in that alphabet), each bounded in size, the set bounded in count and total. The caller
  // still decodes and re-encodes each one before storing it (photos.js reencode).
  const photos = {}; let total = 0;
  const entries = p.photos && typeof p.photos === 'object' && !Array.isArray(p.photos) ? Object.entries(p.photos) : [];
  for (const [k, v] of entries.slice(0, PHOTO_LIMITS.count)) {
    if (!isSafePhoto(v) || typeof k !== 'string' || !/^[a-z0-9-]{1,60}:(wild|physical)$/.test(photoKey(k))) continue;
    if ((total += v.length) > PHOTO_LIMITS.total) break;
    photos[photoKey(k)] = v;
  }
  return { ok: true, data, photos, collected: n, summary: p.summary || {}, exported: p.exported || null };
}
