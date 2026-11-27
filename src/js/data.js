/* Everything the game knows about animals and places, loaded from data/ and art/
   by the build. Nothing in here touches the DOM, so tests can import it. */
import DATA from '../generated/data.js';

export const SPECIES = DATA.species;
const INDEX = new Map(SPECIES.map(s => [s.id, s]));
export const byId = id => INDEX.get(id) || null;

/** build `e` id -> current id, for save migration and old photo keys */
export const LEGACY_IDS = Object.fromEntries(SPECIES.filter(s => s.legacyId).map(s => [s.legacyId, s.id]));

export const HABITATS = DATA.habitats;                     // { forest: {...}, ... }
export const SITES = {};                                   // siteKey -> {name, verb, n, pool, habitat}
for (const h of Object.values(HABITATS))
  for (const [k, v] of Object.entries(h.sites)) SITES[k] = { ...v, key: k, habitat: h.id };
export const SITEKEYS = Object.keys(SITES);
export const REGIONS = DATA.regions;
export const WARDROBE = DATA.wardrobe;
export const MERITS = DATA.merits;
export const LIFECYCLES = DATA.lifecycles || [];
export const MISSIONS = DATA.missions || [];
/** the same animal drawn in one of its rare colour forms (falls back to the usual drawing) */
export const inForm = (s, morphId) => { const m = morphId && (s.morphs || []).find(x => x.id === morphId); return m && DATA.art[`${s.id}--${m.id}`] ? { ...s, art: `${s.id}--${m.id}`, morph: m } : s; };
export const RESEARCH_GOALS = DATA.research;

/** inline SVG for one drawing at a given scale */
let copy = 0;
export function artSvg(key, scale = 1) {
  const a = DATA.art[key];
  if (!a) return '';
  // Every copy on the page gets its own gradient ids. With shared ids, a copy inside a hidden
  // view (the guide behind an open card) owns the gradient and every other copy loses its shading.
  const n = ++copy, body = a.body.indexOf('id="') < 0 ? a.body : a.body.split(`"${key}-`).join(`"${key}-${n}-`).split(`#${key}-`).join(`#${key}-${n}-`);
  return `<svg xmlns="http://www.w3.org/2000/svg" class="art" width="${+(a.w * scale).toFixed(2)}" height="${+(a.h * scale).toFixed(2)}" viewBox="${a.vb}">${body}</svg>`;
}
export const art = (s, scale = 1) => artSvg(s.art || s.id, scale);
export const artCurled = (s, scale = 1) => artSvg(s.curledArt || s.art || s.id, scale);
/** a drawing scaled to fit inside a square of `px` */
export const artFit = (s, px) => art(s, artSize(s, px));
/** scale that fits a drawing inside a square of `px` */
export const artSize = (s, px) => { const a = DATA.art[s.art || s.id]; return a ? +(px / Math.max(a.w, a.h)).toFixed(3) : 1; };
