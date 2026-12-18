/* ============ THE TRAIL ============
   Chestnut Ridge as a place he walks through. He puts a finger down and his
   character heads for it. Logs wiggle and rustle when something is under
   them, the creek gets louder as he gets close, sunbeams hide in the trees,
   and the light turns gold and then blue as the day goes on. Touching a log
   starts the same catch round as before.

   Nothing here is shown as a number or a meter. The day is the light.
   Each day's layout comes from a seed, so tomorrow's woods are different. */
import { HABITATS, SITES, REGIONS, byId, art, artFit } from './data.js';
import { blocked, restingMin, useTurn } from './stamina.js';
import { gainSupply, supplyName, introduce, iconSvg } from './backpack.js';
import { currentId } from './explorers.js';
import { S } from './state.js';
import { F, flip, stageScenery, streamLine } from './field.js';
import { coverArt } from './covers.js';
import { sceneSvg } from './scene.js';
import { avatar, petSvg, wornPet, buddyOf } from './character.js';
import { kit, isOpen, lockOf, badgeBook } from './progress.js';
import { conditions, SEASON_WORD } from './conditions.js';
import { SFX, ambient, hush } from './sound.js';
import { gearLevel, bobberSvg } from './gear.js';
import { $, openSheet, closeSheet, spk, esc } from './ui.js';
import { placeLandmarks, inside, rect, ell, smooth, sample, PATH_W, pathSvg, TREE_LOOKS, CAMP_KINDS, tideAt, riverSvg, pierSvg, rocksSvg, planeSvg } from './landmarks.js';

export const TRAIL_TUNE = { walk: 185, wade: 112, reach: 60, hear: 540, reveal: 190,
  dayPerFlip: 0.085, dayPerPx: 1 / 15000, sunbeamGives: 0.16, landSpots: 9, landSpotsDry: 11, waterSpots: 4, sunbeams: 3, trees: 24 };

let W = 1800, H = 1300; const CAMP = { x: 210, y: 700 };     // CAMP moves per world (Chestnut Ridge: the cabin); W and H per world (trail.size)
/* the world being walked: which habitats, how it looks. Set in enterTrail(). */
let WD = { land: 'forest', water: null, trees: 'deciduous', decor: 'woods', ground: '#5b4a31', path: '#c9b283', tent: '#c9783a' };
/* The creek runs down the map in most worlds. In Chestnut Ridge it runs across, as the
   Loyalhanna does past the cabin: cabin and deck on the near (lower) bank, the Sleepy
   Hollow causeway at the far end of the property. side(p) < 0 is the near bank everywhere. */
const creekX = y => W * 0.735 + Math.sin(y / 230) * 115;
const creekY = x => H * 0.42 + Math.sin(x / 260 + .6) * 60 + Math.sin(x / 95) * 10;
const CREEK_HALF = 74;
const across = () => WD.flow === 'across';
const side = p => across() ? creekY(p.x) - p.y : p.x - creekX(p.y);
const onCauseway = p => !!WD.causeway && Math.abs(p.x - WD.causeway * W) < 44;
/* the big boulder in the creek that they fish the deep pool from: dry to stand on, reached from the near bank */
const BOULDER_R = 64;
const boulderAt = () => { if (!WD.boulder) return null; const x = WD.boulder * W; return { x, y: creekY(x) + CREEK_HALF * .72 }; };
const onBoulder = p => { const b = boulderAt(); return !!b && Math.hypot(p.x - b.x, (p.y - b.y) * 1.3) < BOULDER_R; };
/** a point on the creek's centre line, t from 0 to 1 along it */
const along = t => across() ? { x: t * W, y: creekY(t * W) } : { x: creekX(t * H), y: t * H };
export const T = { on: false, region: null, me: { x: CAMP.x + 70, y: CAMP.y + 30, face: 1 }, target: null, pending: null, down: false,
  spots: [], beams: [], trees: [], day: { t: 0, left: false, dark: false, caught: new Set() }, cam: { x: 0, y: 0 }, creekX, creekY, side: p => side(p), W, H, CAMP };
let world = null, meEl = null, petEl = null, buddyEl = null, patchEl = null, last = 0, stepT = 0, bumpT = -1e9, cricketT = 0, rng = Math.random;

const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const dayNo = () => { try { return +localStorage.getItem('cc-day') || 0; } catch (e) { return 0; } };
const R = (a, b) => a + rng() * (b - a);
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
/* he changed what he is wearing (the quick outfit sheet, or Wear it): redraw him where he stands */
addEventListener('cc-look', () => { const b = meEl && meEl.isConnected && meEl.querySelector('.tbody'); if (b) b.innerHTML = avatar(S.profile.look, S, 82, { trail: true }); });
/* a pond in the middle of an area (the desert spring): he walks round it */
const POND = { x: W * .52, y: H * .5, rx: 250, ry: 150 };
const inPond = (x, y, pad = 0) => !!WD.pond && ((x - POND.x) / (POND.rx + pad)) ** 2 + ((y - POND.y) / (POND.ry + pad)) ** 2 < 1;
const inCreek = (x, y, pad = 0) => !!WD.water && !NOCREEK && Math.abs(side({ x, y })) < CREEK_HALF + pad && !(pad <= 0 && (onCauseway({ x, y }) || onBoulder({ x, y })));
const hasWaders = () => !WD.water || isOpen(WD.water);
/** is this point hidden by that tree's canopy? */
const under = (t, p) => Math.hypot(p.x - t.x, p.y - (t.y - t.r * .55)) < t.r * .95 && p.y < t.y + 2;

/* ---------- landmarks, paths and a tidal river, from the trail's data (landmarks.js draws them) ---------- */
let LM = [], PATHS = [], RIV = null, DRY = [], campSolid = null, NOCREEK = false;   // NOCREEK: this world's water is drawn by its data (a river, lakes, a creek line), not the classic creek
/** the river in trail pixels: its grass bank, how far the mudflat runs out, where the water is at this tide, the far bank */
function riverOf(r, tide) {
  const pts = (r.edge && r.edge.length ? r.edge : [[0, r.at || .8], [1, r.at || .8]]).map(([y, x, m]) => [y * H, x * W, m == null ? (r.mud || 70) : m]).sort((a, b) => a[0] - b[0]);
  const lerp = (y, j) => { if (y <= pts[0][0]) return pts[0][j]; for (let i = 1; i < pts.length; i++) if (y <= pts[i][0]) { const [a, b] = [pts[i - 1], pts[i]], t = (y - a[0]) / (b[0] - a[0] || 1), e = t * t * (3 - 2 * t); return a[j] + (b[j] - a[j]) * e; } return pts[pts.length - 1][j]; };
  const bank = y => lerp(y, 1) + Math.sin(y / 210) * 10 + Math.sin(y / 67) * 4, mud = y => lerp(y, 2);
  return { bank, mud, water: y => bank(y) + (1 - tide.k) * mud(y), far: y => bank(y) + mud(y) + (r.width || 240) + Math.sin(y / 300) * 14, rising: tide.rising, k: tide.k, say: r.say || 'The river is too deep to walk in.' };
}
const onDry = (x, y) => DRY.some(d => inside(d, x, y));
/** in the river, past where the tide has reached (a pier or the rocks are dry) */
const inRiver = (x, y, pad = 0) => !!RIV && x > RIV.water(y) - pad && !onDry(x, y);
/** somewhere he cannot stand: deep water, a building, the beehives, the pond in the garden */
const wallAt = (x, y, pad = 0) => inRiver(x, y, pad) || (!!campSolid && inside(campSolid, x, y, pad)) || LM.some(L => L.solid && inside(L.solid, x, y, pad) && !(L.K.over && onDry(x, y)));
/** in a lake or a creek drawn from data (a boardwalk over it is dry) */
const inWater = (x, y) => inRiver(x, y) || LM.some(L => L.K.water && L.solid && inside(L.solid, x, y) && !onDry(x, y));
const waterSay = () => (RIV && RIV.say) || WD.waterSay || 'The water is too deep to walk in.';
/** a place nothing random should be put: walls, the river side of the bank, inside a landmark that keeps its ground */
const keptAt = (x, y, pad = 0) => (!!RIV && x > RIV.bank(y) - pad) || wallAt(x, y, pad) || LM.some(L => L.keep && inside(L.keep, x, y, pad * .3));
T.findPath = (a, b) => findPath(a, b); T.wallAt = (x, y) => wallAt(x, y); T.wallWho = (x, y) => LM.filter(L => L.solid && inside(L.solid, x, y) && !(L.K.over && onDry(x, y))).map(L => L.kind); T.inRiver = (x, y) => inRiver(x, y); T.inWater = (x, y) => inWater(x, y);
const nearPath = (p, extra) => PATHS.some(q => q.at.some(s => Math.hypot(s.x - p.x, s.y - p.y) < q.w / 2 + extra));
function prepWorld() {
  T.tide = WD.river || WD.tidal ? (T.tideFix != null ? { k: T.tideFix, rising: true } : tideAt()) : null;
  RIV = WD.river ? riverOf(WD.river, T.tide) : null;
  LM = placeLandmarks(WD.landmarks, W, H, RIV && RIV.bank, T.tide);
  NOCREEK = !!RIV || !!WD.netsAt || LM.some(L => L.K.water);
  if (LM.length) { const season = conditions(T.region).season; LM.forEach(L => { L.season = season; }); }
  PATHS = (WD.paths || []).map(p => { const pts = p.pts.map(([x, y]) => [x * W, y * H]), style = p.style || 'dirt'; return { style, w: p.w || PATH_W[style] || 30, d: smooth(pts), at: sample(pts) }; });
  const ck = WD.camp && CAMP_KINDS[WD.camp]; campSolid = ck && ck.solid ? ck.solid(CAMP) : null;
  DRY = LM.filter(L => L.dry).flatMap(L => L.dry);                       // a landmark he can stand on over the mud (the cider mill's rock)
  T.riv = RIV; T.landmarks = LM.map(L => L.look ? `${L.kind}:${L.look}` : L.kind); T.lms = LM; T.pathPts = PATHS.flatMap(p => p.at);   // for tests
}

/* ---------- laying out a day ---------- */
function layout() {
  const d = new Date();
  T.seed = `${T.region}${WD.area === 'home' ? '' : '/' + WD.area}-${d.getFullYear()}-${d.getMonth()}-${d.getDate()}-${dayNo()}`;
  rng = mulberry(hash(T.seed));
  prepWorld(); grid = null;
  const taken = [{ ...CAMP, r: 230 }];
  T.signs = WD.links.map(l => { const p = signAt(l); taken.push({ ...p, r: 110 }); return { ...l, ...p }; });
  const free = (p, r) => taken.every(q => dist(p, q) > r + q.r);
  const put = (r, ok, tries = 80) => { for (let i = 0; i < tries; i++) { const p = { x: R(90, W - 90), y: R(100, H - 90) }; if (ok(p) && !inPond(p.x, p.y, r) && free(p, r) && !keptAt(p.x, p.y, r * .7)) { taken.push({ ...p, r }); return p; } } return null; };
  // the landmarks' own trees (the ginkgo, the woods along the edge, the orchard): the same every day
  const season = LM.length ? conditions(T.region).season : null, lmTrees = [];
  for (const L of LM) if (L.K.trees) for (const t of L.K.trees(L, p => !wallAt(p.x, p.y, 40) && !(RIV && p.x > RIV.bank(p.y) - 50) && !nearPath(p, 26) && dist(p, CAMP) > 190 && T.signs.every(g => dist(p, g) > 120)
      && !LM.some(M => M !== L && M.keep && inside(M.keep, p.x, p.y, 10)) && lmTrees.every(q => dist(p, q) > 34))) { t.season = season; lmTrees.push(t); taken.push({ x: t.x, y: t.y, r: t.r * .55 }); }
  // fishing spots on a river: a pier out past the mudflat, or rocks at the edge, at the places the data names
  const riverHoles = [], riverSpots = [];
  if (WD.fish && NOCREEK && WD.holes) WD.holes.forEach(h => {
    if (h.pos) { const p = { x: h.pos[0] * W, y: h.pos[1] * H }; taken.push({ ...p, r: 90 }); riverSpots.push({ ...p, type: h.site, habitat: WD.fish, fishing: true, label: h.label, rock: true, face: h.face }); return; }   // a spot on the bank, where the data puts it
    if (!RIV) return;
    const y = h.at * H, b = RIV.bank(y), m = RIV.mud(y), on = h.on && LM.find(L => L.kind === h.on && L.fishAt);
    if (on) { const p = { ...on.fishAt }; taken.push({ ...p, r: 90 }); riverSpots.push({ ...p, type: h.site, habitat: WD.fish, fishing: true, label: h.label, rock: true }); return; }   // fish from a landmark (the cider mill)
    if (h.on === 'rocks') { const shape = ell(b + m * .55, y, m * .55 + 56, 50); DRY.push(shape); riverHoles.push({ kind: 'rocks', shape, trench: !!h.trench });
      const p = { x: shape.cx + shape.rx * .3, y: y - 12 }; taken.push({ ...p, r: 90 }); riverSpots.push({ ...p, type: h.site, habitat: WD.fish, fishing: true, label: h.label, rock: true }); return; }
    const half = h.half || 40, r = rect(b - 40, y - half, b + m + (h.pier || 70), y + half); DRY.push(r); riverHoles.push({ kind: 'pier', rect: r, style: h.style || 'wood' });
    const p = { x: r.x1 - 30, y: y - 12 }; taken.push({ ...p, r: 90 }); riverSpots.push({ ...p, type: h.site, habitat: WD.fish, fishing: true, label: h.label, rock: true }); });
  T.riverHoles = riverHoles;
  const shuffle = a => a.map(v => [rng(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);

  const ave = [];                                                  // baobabs lining the red road, placed first so they get their places
  if (WD.avenue) for (let x = 160; x < W - 120; x += 210) for (const k of [-1, 1]) {
    const p = { x: x + R(-20, 20) + (k > 0 ? 100 : 0), y: creekY(x) + k * (CREEK_HALF + 75) };
    if (free(p, 60)) { taken.push({ ...p, r: 60 }); ave.push({ ...p, r: R(78, 96), tone: 0 }); } }
  T.spots = riverSpots;                                            // a river's fishing spots were put down above
  const fk = Object.keys(HABITATS[WD.land].sites), ck = WD.water ? Object.keys(HABITATS[WD.water].sites) : [];
  const nLand = WD.spots != null ? WD.spots : WD.water ? TRAIL_TUNE.landSpots : TRAIL_TUNE.landSpotsDry;
  const ftypes = [...shuffle(fk), ...shuffle(fk), ...shuffle(fk)].slice(0, nLand);
  if (WD.water && WD.netsAt) {                                    // net spots at the water's edge, picked each day from the places the data lists
    for (const q of shuffle(WD.netsAt)) { if (T.spots.filter(s => s.wade).length >= TRAIL_TUNE.waterSpots) break;
      const p = { x: q[0] * W, y: q[1] * H }; if (wallAt(p.x, p.y, 16) || !free(p, 60) || lmTrees.some(t => dist(t, p) < 50)) continue;
      taken.push({ ...p, r: 70 }); T.spots.push({ ...p, type: shuffle(ck)[0], habitat: WD.water, wade: true }); }
  } else if (WD.water && RIV) {                                   // on a river: net spots along the edge, where the data says (the tidal wetland)
    const [y0, y1] = (WD.river.nets || [0, 1]).map(v => v * H), types = shuffle(ck);
    for (let i = 0, k = 0; i < TRAIL_TUNE.waterSpots && k < 60; k++) { const y = y0 + (i + .5) / TRAIL_TUNE.waterSpots * (y1 - y0) + R(-40, 40), p = { x: RIV.bank(y) - 34, y };
      if (y < 120 || y > H - 90 || wallAt(p.x, p.y, 20) || !free(p, 60) || lmTrees.some(t => dist(t, p) < 50)) continue;
      taken.push({ ...p, r: 70 }); T.spots.push({ ...p, type: types[i % types.length], habitat: WD.water, wade: true }); i++; }
  }
  ftypes.forEach((type, i) => {
    if (WD.wash && SITES[type].cover === 'sand') {                   // sandy-wash spots sit in the wash
      for (let k = 0; k < 40; k++) { const x = R(200, W - 200), p = { x, y: creekY(x) + R(-40, 40) };
        if (free(p, 95) && dist(p, CAMP) > 300) { taken.push({ ...p, r: 95 }); T.spots.push({ ...p, type, habitat: WD.land }); return; } }
    }
    const far = WD.water && !NOCREEK && i >= nLand - 2;                         // two wait on the far bank, for when he has waders
    const p = put(95, q => !inCreek(q.x, q.y, 90) && (!WD.water || NOCREEK || (far ? side(q) > 0 : side(q) < 0)) && !(PATHS.length && nearPath(q, 50)));
    if (p) T.spots.push({ ...p, type, habitat: WD.land });
  });
  if (WD.water && !NOCREEK) shuffle(ck).slice(0, TRAIL_TUNE.waterSpots).forEach((type, i) => {
    const t = (170 + i * ((across() ? W : H) - 340) / (TRAIL_TUNE.waterSpots - 1)) / (across() ? W : H) + R(-.03, .03), c = along(t);
    const p = across() ? { x: c.x, y: c.y + R(-26, 26) } : { x: c.x + R(-26, 26), y: c.y };
    taken.push({ ...p, r: 70 }); T.spots.push({ ...p, type, habitat: WD.water });
  });
  if (WD.fish && WD.water && WD.holes && !NOCREEK) {                          // the real fishing spots, where they are on the creek
    WD.holes.forEach(h => { const x = h.at * W, b = h.on === 'boulder' && boulderAt();
      const p = b ? { x: b.x, y: b.y - 6 } : { x: x + (h.dx || 0), y: creekY(x) + CREEK_HALF + 40 };
      taken.push({ ...p, r: 80 }); T.spots.push({ ...p, type: h.site, habitat: WD.fish, fishing: true, label: h.label, rock: !!b }); });
  } else if (WD.fish && WD.water && !NOCREEK) {                               // elsewhere: one fishing hole a day on the near bank
    const fk2 = shuffle(Object.keys(HABITATS[WD.fish].sites));
    for (let i = 0; i < 40; i++) { const y = R(260, H - 260), p = { x: creekX(y) - CREEK_HALF - 58, y };
      if (dist(p, CAMP) > 420 && free(p, 70)) { taken.push({ ...p, r: 80 }); T.spots.push({ ...p, type: fk2[0], habitat: WD.fish, fishing: true }); break; } }
  }
  T.beams = [];
  for (let i = 0; i < TRAIL_TUNE.sunbeams; i++) { const p = put(80, q => !inCreek(q.x, q.y, 60) && dist(q, CAMP) > 520); if (p) T.beams.push({ ...p, found: false, used: false }); }
  T.trees = [];
  T.trees.push(...ave, ...lmTrees);
  for (let i = 0; i < (WD.treeCount != null ? WD.treeCount : TRAIL_TUNE.trees); i++) { const p = put(62, q => !inCreek(q.x, q.y, 70) && !((WD.wash || WD.avenue) && Math.abs(side(q)) < CREEK_HALF + 30) && !(PATHS.length && nearPath(q, 30)), 30); if (p) T.trees.push({ ...p, r: R(58, 92) * (WD.trees === 'canopy' ? 1.18 : WD.trees === 'desert' ? .8 : 1), tone: Math.floor(R(0, 3)) }); }
  T.decor = [];
  for (let i = 0; i < (WD.size ? Math.round(46 * W * H / (1800 * 1300)) : 46); i++) { const p = { x: R(40, W - 40), y: R(40, H - 40) }; if (!inCreek(p.x, p.y, 20) && !inPond(p.x, p.y, 30) && !keptAt(p.x, p.y, 20) && !(PATHS.length && nearPath(p, 4))) T.decor.push({ ...p, kind: Math.floor(R(0, 4)), s: R(.7, 1.3) }); }
  const doneHere = (T.done || (T.done = {}))[WD.area] || (T.done[WD.area] = new Set());
  T.spots.forEach((s, i) => { s.i = i; s.rec = { type: s.type, el: null, done: doneHere.has(i) }; s.rustleAt = R(.6, 3.5); });
  hideSupply();
}

/* ---------- the day's hidden supply: one land spot per area hides one instead of animals ---------- */
/** which supply this day and area hides: bug repellent 40%, special bait 30% (only where the region has fishing, else repellent), anti-venom 30% */
export function supplyOfDay(seed, hasFishing) {
  const r = mulberry(hash(seed + '/supply'))(), roll = mulberry(hash(seed + '/which'))();
  return { pick: r, id: roll < .4 ? 'repel' : roll < .7 ? (hasFishing ? 'bait' : 'repel') : 'antivenom' };
}
const regionFishes = () => { const r = REGIONS.find(x => x.id === T.region); return !!r && r.habitats.some(h => HABITATS[h] && HABITATS[h].encounter === 'fish'); };
const foundKey = () => 'cc-supply-found.' + (currentId() || '');
const foundToday = () => { try { return (JSON.parse(localStorage.getItem(foundKey())) || []).includes(T.seed); } catch (e) { return false; } };
function hideSupply() {
  T.spots.forEach(s => { delete s.supply; });
  const cand = T.spots.filter(s => s.habitat === WD.land && !s.fishing); if (!cand.length || foundToday()) return;
  const { pick, id } = supplyOfDay(T.seed, regionFishes());
  cand[Math.floor(pick * cand.length)].supply = id;
}
/** the short moment after turning over the hiding spot: the picture rises out of the cover, one line, then back on the trail */
function findSupply(s) {
  const id = s.supply, added = gainSupply(id), name = supplyName(id);
  try { const k = foundKey(), a = JSON.parse(localStorage.getItem(k)) || []; localStorage.setItem(k, JSON.stringify([...a.slice(-20), T.seed])); } catch (e) {}
  s.rec.done = true; s.el.classList.remove('glint'); s.el.classList.add('flipped', 'spent');
  T.found = { id, added: added > 0 };
  document.querySelectorAll('.supplyfind').forEach(n => n.remove());
  const el = document.createElement('div'); el.className = 'supplyfind' + (added ? '' : ' full'); el.setAttribute('role', 'status'); el.dataset.supply = id;
  el.innerHTML = `<span class="sfpic">${iconSvg(id, 96)}</span><b class="sfline">${added ? `You found ${esc(name)}!` : `Your pack is full of ${esc(name)}`}</b>`;
  patchEl.appendChild(el); SFX[added ? 'found' : 'nope'](); hop();
  const gone = () => { el.classList.add('off'); setTimeout(() => el.remove(), 300); };
  el.addEventListener('click', gone); setTimeout(gone, 3400);
  introduce(id);
}

/* ---------- drawing it ---------- */
const G = (x, y, sc, body) => `<g transform="translate(${x | 0} ${y | 0}) scale(${sc.toFixed(2)})">${body}</g>`;
const pebble = c => `<ellipse cx="0" cy="5" rx="13" ry="6" fill="rgba(0,0,0,.25)"/><ellipse cx="0" cy="0" rx="13" ry="9" fill="${c}"/><ellipse cx="-3" cy="-3" rx="7" ry="4" fill="rgba(255,255,255,.22)"/>`;
const fern = c => `<path d="M0 0 Q-10 -14 -16 -4 M0 0 Q0 -18 2 -20 M0 0 Q10 -14 16 -5 M0 0 Q-6 -16 -10 -15 M0 0 Q7 -16 10 -14" stroke="${c}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
const flower = (p, c) => `${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-5" rx="3" ry="5" fill="${p}" transform="rotate(${a})"/>`).join('')}<circle r="2.4" fill="${c}"/>`;
/* small things scattered on the ground, four kinds per world */
const DECOR = {
  woods: [() => pebble('#6f6c64'), () => fern('#4f8a3c'),
    () => `<rect x="-2" y="-4" width="4" height="9" fill="#e8dcc0"/><path d="M-9 -4 Q0 -16 9 -4Z" fill="#b8492e"/><circle cx="-3" cy="-8" r="1.4" fill="#fff"/><circle cx="3" cy="-7" r="1.2" fill="#fff"/>`,
    () => flower('#f2e7a0', '#d8962a')],
  jungle: [() => pebble('#5a5a4a'), () => fern('#3f9a4a'),
    () => `<path d="M0 6 L0 -10" stroke="#3d6a2c" stroke-width="2"/>${[-8, 0, 8].map((y, i) => `<path d="M0 ${y} l${i % 2 ? 9 : -9} -6 l${i % 2 ? -3 : 3} 8Z" fill="#e8402a"/>`).join('')}`,
    () => flower('#f070b0', '#ffe060')],
  desert: [() => pebble('#a88a6a'),
    () => `<ellipse cx="0" cy="4" rx="8" ry="3" fill="rgba(0,0,0,.25)"/><ellipse cx="0" cy="-2" rx="7" ry="8" fill="#5a8a4a"/>${[-4, 0, 4].map(x => `<path d="M${x} -9 L${x} 5" stroke="#3d6a34" stroke-width="1"/>`).join('')}<circle cx="0" cy="-10" r="2.4" fill="#f070a0"/>`,
    () => `<path d="M0 2 Q-8 -10 -11 -14 M0 2 Q-2 -12 -1 -17 M0 2 Q4 -12 8 -15 M0 2 Q8 -6 13 -8" stroke="#c8b070" stroke-width="2" fill="none" stroke-linecap="round"/>`,
    () => flower('#f8d838', '#c87a20')],
  ridge: [() => pebble('#8a877c'), () => pebble('#6f6b62'), () => `<ellipse cx="0" cy="0" rx="10" ry="6" fill="#b8c47a" opacity=".7"/>`, () => fern('#5f8a3c')],
  meadow: [() => flower('#f2d24a', '#c8962a'), () => flower('#f4f0f8', '#e0c040'), () => flower('#d98aa8', '#8a3a5a'),
    () => `<path d="M0 6 Q-3 -6 -2 -14 M0 6 Q2 -8 4 -16 M0 6 Q-6 -2 -9 -9" stroke="#6f9a3a" stroke-width="2.4" fill="none" stroke-linecap="round"/>`],
  garden: [() => flower('#f4f0f8', '#e0c040'), () => flower('#e8c43a', '#b8862a'), () => pebble('#8f897c'),
    () => `${[[-5, 0], [3, -3], [2, 5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.2" fill="#5f9a3e"/>`).join('')}<circle cx="0" cy="-2" r="2.6" fill="#f2f0f8"/>`],
  marsh: [() => `<path d="M0 6 L-2 -14 M0 6 L-7 -10 M0 6 L6 -12" stroke="#4f7a62" stroke-width="2.4" stroke-linecap="round"/>`, () => pebble('#7a7262'),
    () => `<ellipse cx="0" cy="0" rx="10" ry="7" fill="#8aa84a"/><circle cx="2" cy="-2" r="3.4" fill="#f2d23a"/>`, () => flower('#f2a6c4', '#a8305a')],
  mada: [() => pebble('#8a5a44'), () => fern('#4f9a4a'),
    () => `<path d="M0 6 Q-2 -6 0 -12" stroke="#3d6a2c" stroke-width="2" fill="none"/><path d="M0 -12 Q-10 -18 -6 -6 Q0 -10 0 -12 Q10 -18 6 -6 Q0 -10 0 -12Z" fill="#f2f0ff"/><circle cx="0" cy="-9" r="2" fill="#b070d0"/>`,
    () => flower('#ff9a5a', '#a8302a')],
};
function groundSvg() {
  const bd = WD.scene || HABITATS[WD.land].backdrop;
  // one sheet of ground for the whole map, so there are no seams between tiles (a tall world stacks sheets, so leaves are not stretched)
  const tall = WD.size ? Math.max(1, Math.round(H / W)) : 1;
  const tiles = `<svg width="${W}" height="${H}" viewBox="0 0 1000 ${1000 * tall}" preserveAspectRatio="none">${tall > 1 ? [...Array(tall)].map((_, i) => `<g transform="translate(0 ${i * 1000})">${sceneSvg(bd.kind || 'leaf', bd.litter, .6)}</g>`).join('') : sceneSvg(bd.kind || 'leaf', bd.litter, .6)}</svg>`;
  let creek = '';
  for (let i = -1; i <= 46; i++) { const c = along(i / 45); creek += `${i < 0 ? 'M' : ' L'}${c.x.toFixed(1)} ${c.y.toFixed(1)}`; }
  const [wEdge, wMid, wLine] = WD.avenue ? ['#8a3e1e', '#cf7444', '#9a4a28'] : ['#c9a06a', '#e6c896', '#b88f5c'];
  const wash = WD.wash || WD.avenue ? `<path d="${creek}" fill="none" stroke="${wEdge}" stroke-width="${CREEK_HALF * 2 + 30}" stroke-linecap="round" opacity=".55"/>
   <path d="${creek}" fill="none" stroke="${wMid}" stroke-width="${CREEK_HALF * 1.5}" stroke-linecap="round" opacity=".75"/>
   ${[-.45, .1, .5].map(k => `<path d="${creek}" fill="none" stroke="${wLine}" stroke-width="2.5" stroke-dasharray="22 30" opacity=".55" transform="translate(${k * 30} ${k * CREEK_HALF * 1.2})"/>`).join('')}` : '';
  let path;
  if (PATHS.length) path = null;                                  // the world's own paths, from its data
  else if (across() && WD.water) {                                   // the trail from the cabin along the near bank to the causeway
    const end = (WD.causeway || .9) * W, pts = [];
    for (let x = CAMP.x + 60; x <= end; x += 60) pts.push([x, creekY(x) + CREEK_HALF + 150 + Math.sin(x / 170) * 40]);
    pts.push([end, creekY(end) + CREEK_HALF + 30]);
    path = `M${CAMP.x + 30} ${CAMP.y - 20} ` + pts.map(([x, y]) => `L${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  } else if (!WD.camp) {                            // an area with no camp: a trail from each signpost into the middle and on
    const g = (T.signs || [])[0] || { x: W / 2, y: H - 60 };
    path = `M${g.x.toFixed(0)} ${g.y.toFixed(0)} C ${W * .55} ${H * .7}, ${W * .3} ${H * .55}, ${W * .45} ${H * .42} S ${W * .75} ${H * .2}, ${W * .82} ${H * .35}`;
    for (const o of (T.signs || []).slice(1)) path += ` M${W * .45} ${H * .42} L${o.x.toFixed(0)} ${o.y.toFixed(0)}`;
  } else {
    const endX = WD.water ? creekX(CAMP.y - 200) - 70 : W - 160;
    path = `M${CAMP.x + 40} ${CAMP.y + 40} C 520 ${CAMP.y - 220}, 760 ${CAMP.y + 300}, 1020 ${CAMP.y + 40} S 1240 ${CAMP.y - 260}, ${endX} ${CAMP.y - 200}`;
  }
  const kinds = DECOR[WD.decor] || DECOR.woods;
  const decor = T.decor.map(d => G(d.x, d.y, d.s, kinds[d.kind % kinds.length]())).join('');
  const [wBank, wDeep, wShallow] = WD.waterColors || ['#3b3528', '#3f7f8c', '#5aa3ad'];
  const water = WD.water && !NOCREEK ? `<path d="${creek}" fill="none" stroke="${wBank}" stroke-width="${CREEK_HALF * 2 + 26}" opacity=".5"/>
   <path d="${creek}" fill="none" stroke="${wDeep}" stroke-width="${CREEK_HALF * 2}"/><path d="${creek}" fill="none" stroke="${wShallow}" stroke-width="${CREEK_HALF * 1.3}" opacity=".8"/>
   <path d="${creek}" class="flowline" style="stroke-width:3"/><path d="${creek}" class="flowline" style="stroke-width:2;animation-delay:-.7s" transform="translate(34 0)"/><path d="${creek}" class="flowline" style="stroke-width:2;animation-delay:-.3s" transform="translate(-36 0)"/>` : '';
  const lm = layer => LM.filter(L => L.K.layer === layer).map(L => L.K.draw(L)).join('');
  const paths = path ? `<path d="${path}" fill="none" stroke="${WD.path}" stroke-width="56" stroke-linecap="round" opacity=".38"/><path d="${path}" fill="none" stroke="${WD.path}" stroke-width="30" stroke-linecap="round" opacity=".32"/>`
    : PATHS.map(p => pathSvg(p, WD.path)).join('');
  const river = RIV ? riverSvg(RIV, W, H) + (T.riverHoles || []).map(h => h.kind === 'rocks' ? rocksSvg(h) : pierSvg(h)).join('') : '';
  return `<svg class="tground" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${WD.ground}"/>${tiles}
   ${lm('under')}${paths}${river}${lm('over')}
   ${wash}${water}${WD.pond ? pondSvg() : ''}${WD.water && WD.causeway ? causewaySvg() : ''}${WD.water && WD.boulder ? boulderSvg() : ''}${decor}</svg>`;
}
/* trees, cactus and the like. Each takes a radius r and a variety 0-2, and is centred on its canopy. */
const GREENS = [['#2f5a34', '#3f7442'], ['#356238', '#4a8048'], ['#2a5230', '#3a6a3c']];
const crown = (r, a, b, hi = '#6a9a54') => `<circle r="${r * .96}" fill="${a}"/><circle cx="${-r * .22}" cy="${-r * .25}" r="${r * .62}" fill="${b}"/><circle cx="${r * .3}" cy="${r * .12}" r="${r * .4}" fill="${b}" opacity=".7"/><circle cx="${-r * .3}" cy="${-r * .36}" r="${r * .26}" fill="${hi}" opacity=".7"/>`;
const palm = (r, c, d) => [...Array(9)].map((_, i) => { const a = i * 40; return `<path d="M0 0 Q${r * .35} ${-r * .3} ${r * .95} 0 Q${r * .35} ${r * .12} 0 0Z" fill="${i % 2 ? c : d}" transform="rotate(${a})"/>`; }).join('') + `<circle r="${r * .12}" fill="#6b5030"/>`;
const TREES = {
  deciduous: t => crown(t.r, ...GREENS[t.tone]),
  canopy: t => t.tone === 2 ? palm(t.r, '#2f7a3a', '#3f9a4a')
    : crown(t.r, ['#1f4a2a', '#24502e'][t.tone], ['#2f6a38', '#357a40'][t.tone], '#5aa04a') + `<path d="M${-t.r * .5} ${-t.r * .7} Q${-t.r * .2} 0 ${-t.r * .55} ${t.r * .7} M${t.r * .4} ${-t.r * .8} Q${t.r * .7} 0 ${t.r * .35} ${t.r * .8}" stroke="#2a3a18" stroke-width="3" fill="none" opacity=".55"/>`,
  desert: t => { const r = t.r;
    if (t.tone === 0) return `<ellipse cx="0" cy="${r * .98}" rx="${r * .42}" ry="${r * .12}" fill="rgba(0,0,0,.28)"/><path d="M0 ${r} L0 ${-r * .9} M0 ${r * .1} L${-r * .42} ${r * .1} L${-r * .42} ${-r * .45} M0 ${-r * .15} L${r * .38} ${-r * .15} L${r * .38} ${-r * .65}" stroke="#3f6a3a" stroke-width="${r * .26}" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M${-r * .05} ${r * .9} L${-r * .05} ${-r * .85}" stroke="#5a8a4a" stroke-width="${r * .07}" stroke-linecap="round"/><circle cx="0" cy="${-r * .95}" r="${r * .07}" fill="#f8f0d0"/>`;
    if (t.tone === 1) return `<ellipse cx="0" cy="${r * .4}" rx="${r * .8}" ry="${r * .2}" fill="rgba(0,0,0,.25)"/>${[[-.4, .1], [.3, 0], [0, -.3], [-.1, .25], [.5, .3]].map(([x, y]) => `<circle cx="${r * x}" cy="${r * y}" r="${r * .34}" fill="#7a8a3a"/>`).join('')}<circle cx="${-r * .15}" cy="${-r * .2}" r="${r * .2}" fill="#a8b04a" opacity=".7"/>${[[-.3, -.3], [.2, -.1], [.4, .2]].map(([x, y]) => `<circle cx="${r * x}" cy="${r * y}" r="${r * .05}" fill="#f8d838"/>`).join('')}`;
    return `<ellipse cx="0" cy="${r * .5}" rx="${r * .85}" ry="${r * .22}" fill="rgba(0,0,0,.3)"/><path d="M${-r * .8} ${r * .45} Q${-r * .9} ${-r * .3} ${-r * .2} ${-r * .55} Q${r * .7} ${-r * .6} ${r * .8} ${r * .4}Z" fill="#a87a54"/><path d="M${-r * .5} ${-r * .2} Q${-r * .1} ${-r * .5} ${r * .4} ${-r * .3}" stroke="#c89a70" stroke-width="${r * .12}" fill="none" stroke-linecap="round"/>`; },
  baobab: t => { const r = t.r;
    if (t.tone === 0) return `<ellipse cx="0" cy="${r * .95}" rx="${r * .5}" ry="${r * .12}" fill="rgba(0,0,0,.28)"/><path d="M${-r * .24} ${r * .95} Q${-r * .34} ${r * .1} ${-r * .14} ${-r * .45} L${r * .14} ${-r * .45} Q${r * .34} ${r * .1} ${r * .24} ${r * .95}Z" fill="#8a6a54"/><path d="M${-r * .08} ${r * .9} Q${-r * .14} ${r * .2} ${-r * .04} ${-r * .4}" stroke="#a8866a" stroke-width="${r * .06}" fill="none"/>${[[-.5, -.75], [-.18, -.9], [.18, -.88], [.5, -.72]].map(([x, y]) => `<path d="M0 ${-r * .45} L${r * x} ${r * y}" stroke="#7a5a44" stroke-width="${r * .06}" stroke-linecap="round"/><circle cx="${r * x}" cy="${r * y}" r="${r * .17}" fill="#4f7a3a"/>`).join('')}`;
    if (t.tone === 1) return palm(t.r * .85, '#3f8a4a', '#2f7a3a');
    return crown(t.r, '#3a6a34', '#4f8a42', '#7ab05a'); },
};
const treeSvg = t => `<svg width="${t.r * 2}" height="${t.r * 2}" viewBox="${-t.r} ${-t.r} ${t.r * 2} ${t.r * 2}">${((t.look && TREE_LOOKS[t.look]) || TREES[WD.trees] || TREES.deciduous)(t)}</svg>`;
/* the spring: a pool of clear water with reeds round the edge */
function pondSvg() {
  const { x, y, rx, ry } = POND;
  const reeds = Array.from({ length: 34 }, (_, i) => { const a = i / 34 * Math.PI * 2, rr = 1.02 + (i % 3) * .04, px = x + Math.cos(a) * rx * rr, py = y + Math.sin(a) * ry * rr;
    return `<path d="M${px.toFixed(0)} ${py.toFixed(0)} q${(i % 2 ? 4 : -4)} -16 ${(i % 2 ? -2 : 3)} -30" stroke="${['#5f7f3a', '#7a9a48', '#4f6f2a'][i % 3]}" stroke-width="4" fill="none" stroke-linecap="round"/>`; }).join('');
  return `<ellipse cx="${x}" cy="${y + 8}" rx="${rx + 22}" ry="${ry + 18}" fill="#6a5a34" opacity=".6"/>
   <ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#3f7f8c"/><ellipse cx="${x - rx * .15}" cy="${y - ry * .2}" rx="${rx * .7}" ry="${ry * .55}" fill="#5aa3ad" opacity=".7"/>
   <ellipse cx="${x - rx * .35}" cy="${y - ry * .35}" rx="${rx * .18}" ry="${ry * .08}" fill="#e8f6f4" opacity=".5"/>${reeds}`;
}
/* the Sleepy Hollow causeway: a low stone crossing, the end of the property and the dry way over */
function causewaySvg() {
  const x = WD.causeway * W, y = creekY(x), h = CREEK_HALF + 26;
  return `<rect x="${x - 40}" y="${y - h - 160}" width="80" height="${2 * h + 320}" fill="#9a9384" opacity=".5"/>
   <rect x="${x - 44}" y="${y - h}" width="88" height="${2 * h}" rx="6" fill="#8d887c" stroke="#4a463e" stroke-width="3"/>
   <path d="M${x - 44} ${y - h + 10} H${x + 44} M${x - 44} ${y + h - 10} H${x + 44}" stroke="#6c685e" stroke-width="4"/>
   ${[-.45, 0, .45].map(k => `<ellipse cx="${x}" cy="${y + k * h}" rx="8" ry="12" fill="#2f3f44" opacity=".8"/>`).join('')}`;
}
/* the big boulder, with the dark deep pool just off it */
function boulderSvg() {
  const b = boulderAt(), r = BOULDER_R;
  return `<ellipse cx="${b.x + r * 1.1}" cy="${b.y - r * .55}" rx="${r * 1.6}" ry="${r * .62}" fill="#1f4f5a" opacity=".75"/>
   <ellipse cx="${b.x + r * 1.1}" cy="${b.y - r * .55}" rx="${r * 1.1}" ry="${r * .4}" fill="#163e48" opacity=".7"/>
   <ellipse cx="${b.x + 6}" cy="${b.y + r * .5}" rx="${r * 1.12}" ry="${r * .5}" fill="rgba(0,0,0,.3)"/>
   <path d="M${b.x - r} ${b.y + r * .25} Q${b.x - r * 1.05} ${b.y - r * .6} ${b.x - r * .3} ${b.y - r * .78} Q${b.x + r * .5} ${b.y - r * .9} ${b.x + r * .98} ${b.y - r * .2} Q${b.x + r * 1.05} ${b.y + r * .5} ${b.x + r * .2} ${b.y + r * .62} Q${b.x - r * .7} ${b.y + r * .66} ${b.x - r} ${b.y + r * .25}Z" fill="#7d7a72" stroke="#3e3b35" stroke-width="3"/>
   <path d="M${b.x - r * .6} ${b.y - r * .3} Q${b.x - r * .1} ${b.y - r * .7} ${b.x + r * .55} ${b.y - r * .35}" stroke="#a8a59b" stroke-width="10" fill="none" stroke-linecap="round" opacity=".7"/>
   <path d="M${b.x - r * .2} ${b.y + r * .2} l${r * .3} ${-r * .12}" stroke="#5c5952" stroke-width="3" stroke-linecap="round"/>`;
}
/* the cabin, with its deck over the water and the firepit beside it */
const cabinSvg = () => `<svg width="190" height="150" viewBox="0 0 190 150"><ellipse cx="95" cy="136" rx="88" ry="12" fill="rgba(0,0,0,.3)"/>
  <rect x="22" y="58" width="146" height="74" rx="3" fill="#6b4a2e" stroke="#2f2014" stroke-width="3"/>
  ${[70, 84, 98, 112].map(y => `<path d="M22 ${y} H168" stroke="#4f3520" stroke-width="2"/>`).join('')}
  <path d="M10 62 L95 12 L180 62Z" fill="#3f4a3a" stroke="#1f241c" stroke-width="3" stroke-linejoin="round"/>
  <rect x="128" y="18" width="16" height="30" fill="#7a7466" stroke="#2f2c26" stroke-width="2"/>
  <rect x="82" y="92" width="26" height="40" fill="#2f2014"/><rect x="38" y="80" width="28" height="22" fill="#f3d98a" stroke="#2f2014" stroke-width="2.5"/>
  <rect x="124" y="80" width="28" height="22" fill="#f3d98a" stroke="#2f2014" stroke-width="2.5"/></svg>`;
const tentSvg = () => `<svg width="150" height="120" viewBox="0 0 150 120"><ellipse cx="72" cy="104" rx="66" ry="12" fill="rgba(0,0,0,.3)"/><path d="M10 100 L72 14 L134 100Z" fill="${WD.tent}"/><path d="M72 14 L134 100 L96 100Z" fill="rgba(0,0,0,.18)"/><path d="M58 100 L72 52 L86 100Z" fill="#3a2a1c"/><path d="M72 14 L72 4" stroke="#5a4630" stroke-width="3"/><path d="M72 5 L88 10 L72 15Z" fill="#e0b23c"/></svg>`;
const fireSvg = `<svg class="tfire" width="46" height="50" viewBox="0 0 46 50"><ellipse cx="23" cy="42" rx="20" ry="6" fill="rgba(0,0,0,.3)"/><path d="M6 40 L40 36 M8 34 L38 42" stroke="#4a3626" stroke-width="6" stroke-linecap="round"/><path class="flame" d="M23 8 Q34 22 29 32 Q23 38 17 32 Q12 22 23 8Z" fill="#f0902a"/><path class="flame" d="M23 18 Q29 26 26 32 Q23 35 20 32 Q17 26 23 18Z" fill="#ffd86a"/></svg>`;

/* A big ground (Bartram's Garden has ~6000 shapes) is slow to scroll as live SVG on an iPad. Once drawn, it is
   painted into a few canvas strips, and the SVG keeps only what moves or lights up: the river's flow, the tide's
   edge, city windows at dusk, the ghost of the cider-mill wheel. Light grounds (the first four worlds) stay as they are. */
const FLAT_OVER = 2500, LIVE = '.flowline,.tlap,.tcity,.tghost,.tlight';
function flattenGround(wl) {
  const svg = wl.querySelector('.tground');
  if (!svg || svg.getElementsByTagName('*').length < FLAT_OVER) return;
  const still = svg.cloneNode(true); still.querySelectorAll(LIVE).forEach(n => n.remove());   // the moving parts stay live (and the page's CSS does not reach a painted copy)
  const markup = new XMLSerializer().serializeToString(still), gen = (flattenGround.gen = (flattenGround.gen || 0) + 1);
  const url = URL.createObjectURL(new Blob([markup], { type: 'image/svg+xml;charset=utf-8' })), im = new Image();
  im.onload = () => {
    URL.revokeObjectURL(url);
    if (gen !== flattenGround.gen || !svg.isConnected) return;               // the trail was rebuilt meanwhile
    const k = Math.min(1.5, window.devicePixelRatio || 1), strip = 700, frag = document.createDocumentFragment();
    try {
      for (let y = 0; y < H; y += strip) {                                    // strips keep each canvas well under Safari's size limit
        const y0 = Math.max(0, y - 2), h = Math.min(strip + 2, H - y) + (y - y0), cv = document.createElement('canvas');   // strips overlap a little: no seam
        cv.className = 'tgroundbit'; cv.width = Math.ceil(W * k); cv.height = Math.ceil(h * k); cv.style.cssText = `position:absolute;left:0;top:${y0}px;width:${W}px;height:${h}px`;
        const cx = cv.getContext('2d'); cx.scale(k, k); cx.drawImage(im, 0, -y0, W, H); frag.appendChild(cv);
      }
    } catch (e) { return; }                                                   // could not paint it: keep the live SVG
    wl.insertBefore(frag, svg);
    const keep = new Set();
    svg.querySelectorAll(LIVE).forEach(el => { for (let n = el; n && n !== svg; n = n.parentNode) keep.add(n); el.querySelectorAll('*').forEach(c => keep.add(c)); });
    [...svg.children].forEach(function prune(n) { if (!keep.has(n)) n.remove(); else [...n.children].forEach(prune); });
    const rocks = DRY.filter(d => d.t === 'ell' && LM.some(L => L.dry === d));      // the river's live lines stay off a rock that sits in it (the cider mill)
    if (rocks.length) { const NS = 'http://www.w3.org/2000/svg', m = document.createElementNS(NS, 'mask');
      m.id = 'tlive'; m.setAttribute('maskUnits', 'userSpaceOnUse'); m.innerHTML = `<rect width="${W}" height="${H}" fill="#fff"/>${rocks.map(d => `<ellipse cx="${d.cx}" cy="${d.cy}" rx="${d.rx}" ry="${d.ry}" fill="#000"/>`).join('')}`;
      svg.appendChild(m); svg.querySelectorAll('.flowline,.tlap').forEach(n => n.setAttribute('mask', 'url(#tlive)')); }
    T.flat = true;
  };
  im.onerror = () => URL.revokeObjectURL(url);
  im.src = url;
}

function build() {
  patchEl = $('field');
  [...patchEl.querySelectorAll('.tworld,.tflies,.site')].forEach(n => n.remove()); T.flat = false;
  world = document.createElement('div'); world.className = 'tworld'; world.style.width = W + 'px'; world.style.height = H + 'px';
  const ent = (cls, x, y, html, z) => { const el = document.createElement('div'); el.className = 'tent ' + cls; el.style.cssText = `left:${x}px;top:${y}px;z-index:${Math.round(z == null ? y : z)}`; el.innerHTML = html; world.appendChild(el); return el; };
  world.innerHTML = groundSvg();
  flattenGround(world);
  T.beams.forEach(b => { b.el = ent('tbeam', b.x, b.y, '<i></i><b></b>', 2); });
  if (WD.camp) { const ck = CAMP_KINDS[WD.camp];
    ent('tcamp', CAMP.x, CAMP.y, ck ? ck.svg() : WD.camp === 'cabin' ? cabinSvg() : tentSvg(), CAMP.y);
    if (!ck || ck.fire) ent('tcampfire', CAMP.x + 96, CAMP.y + 54, fireSvg, CAMP.y + 60); }
  LM.filter(L => L.K.layer === 'stand').forEach(L => { L.el = ent('tlm', L.x, L.y, L.K.draw(L), L.y); L.el.dataset.kind = L.look || L.kind; });
  T.spots.forEach(s => { const cfg = SITES[s.type], w = cfg.wide ? 150 : 104, h = Math.round(w * (cfg.wide ? .38 : .56));
    s.el = s.rec.el = s.fishing ? ent('tspot fresh tfish' + (s.face ? ' tface-' + s.face : ''), s.x, s.y, `${s.rock ? rockRodSvg() : holeSvg()}${s.label ? `<span class="tsign">${esc(s.label)}</span>` : ''}<span class="thint"></span>`, s.y - 8)
      : ent('tspot' + (s.rec.done ? ' spent' : ' fresh') + (s.habitat === 'creek' || s.wade ? ' wet' : ''), s.x, s.y, `<span class="tsh"></span>${coverArt(cfg, w, h)}<span class="thint"></span>`, s.y - 8);
    s.el.dataset.type = s.type; });
  const region = REGIONS.find(r => r.id === T.region);
  T.signs.forEach(g => { const to = areaOf(region, g.to), lock = areaLock(region, to); g.lock = lock;
    g.el = ent('tpost' + (lock ? ' locked' : ''), g.x, g.y, signSvg(g.label || to.name, !!lock), g.y); });
  T.trees.forEach(t => { const up = WD.trees === 'desert' || (WD.trees === 'baobab' && t.tone === 0);     // drawn standing, not seen from above
    if (!up) ent('ttrunk', t.x, t.y, '<i></i>', t.y);
    t.el = ent('ttree' + (up ? ' up' : ''), t.x, t.y - t.r * .55, treeSvg(t), t.y + 2);
    if (T.spots.some(s => under(t, s)) || T.beams.some(b => under(t, b))) t.el.classList.add('thin'); });
  meEl = ent('tme', T.me.x, T.me.y, `<span class="tsh"></span><span class="tbody">${avatar(S.profile.look, S, 82, { trail: true })}</span><span class="tbubble"></span>`, T.me.y);
  meEl.style.left = meEl.style.top = '0';
  T.sitting = null; stillT = 0;                                    // a fresh drawing of him stands up
  T.pet = { x: T.me.x - 40, y: T.me.y + 4 };
  const pk = wornPet(S.profile.look);
  petEl = pk ? ent('tpet', 0, 0, `<span class="tbody">${petSvg(pk, 46)}</span>`, T.me.y) : null;
  if (petEl) petEl.style.left = petEl.style.top = '0';
  const bs = buddyOf(S);                             // a trail buddy: an animal he caught, walking with him
  T.buddy = { x: T.me.x - (pk ? 84 : 44), y: T.me.y + 10, a: 0 };
  buddyEl = bs ? ent('tbuddy', 0, 0, `<span class="tbody"><span class="tturn">${artFit(bs, 54)}</span></span>`, T.me.y) : null;
  if (buddyEl) buddyEl.style.left = buddyEl.style.top = '0';
  patchEl.appendChild(world);
  const flies = document.createElement('div'); flies.className = 'tflies';
  flies.innerHTML = [...Array(16)].map((_, i) => `<i style="left:${(i * 61 + 13) % 100}%;top:${(i * 37 + 29) % 100}%;animation-delay:${-(i * .53).toFixed(2)}s;animation-duration:${3 + (i % 5)}s"></i>`).join('');
  patchEl.appendChild(flies);
  patchEl.classList.add('trail'); patchEl.dataset.region = T.region; patchEl.dataset.night = WD.night;
  const cond = conditions(T.region); patchEl.classList.toggle('rain', cond.rain);
}

/* ---------- the day is the light ---------- */
const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
function light(t) {
  const day = [255, 255, 255], gold = [255, 206, 138], dusk = [128, 118, 186], night = [88, 94, 156];
  const c = t < .45 ? day : t < .72 ? mix(day, gold, (t - .45) / .27) : t < .95 ? mix(gold, dusk, (t - .72) / .23) : mix(dusk, night, Math.min(1, (t - .95) / .15));
  document.documentElement.style.setProperty('--light', `rgb(${c})`);
  patchEl.classList.toggle('evening', t > .6);
  patchEl.classList.toggle('night', t > .88);
  world.style.setProperty('--shadow', (10 + t * 34).toFixed(0) + 'px');
}
const prints = [];
function footprint(me) {                                           // a short trail that fades behind him
  const f = document.createElement('i'); f.className = 'tprint' + (prints.length % 2 ? ' r' : '');
  f.style.cssText = `left:${me.x.toFixed(0)}px;top:${(me.y + 2).toFixed(0)}px;z-index:3`;
  world.appendChild(f); prints.push(f); setTimeout(() => { f.remove(); prints.splice(prints.indexOf(f), 1); }, 2600);
}
function bubble(text, ms = 1600) { const b = meEl.querySelector('.tbubble'); b.textContent = text; b.classList.add('on'); clearTimeout(bubble.t); bubble.t = setTimeout(() => b.classList.remove('on'), ms); }
function hop() { const b = meEl.querySelector('.tbody'); b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); }
function leaves(x, y, n = 4) { for (let i = 0; i < n; i++) { const p = document.createElement('i'); p.className = 'tleaf'; p.style.cssText = `left:${x}px;top:${y}px;--dx:${(Math.random() * 70 - 35).toFixed(0)}px;--dy:${(-20 - Math.random() * 40).toFixed(0)}px;z-index:${Math.round(y + 40)}`; world.appendChild(p); setTimeout(() => p.remove(), 800); } }

/* ---------- each frame ---------- */
function tick(now) {
  requestAnimationFrame(tick);
  if (!T.on) return;
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (F.phase !== 'idle' || patchEl.hidden || !patchEl.offsetParent || document.body.classList.contains('sheet-open')) return;
  const me = T.me, D = T.day;
  let walking = false, wet = inCreek(me.x, me.y);
  if (T.target) {
    const dx = T.target.x - me.x, dy = T.target.y - me.y, d = Math.hypot(dx, dy);
    if (d < 7) { if (T.path && T.path.length > 1) { T.path.shift(); T.target = T.path[0]; } else { T.target = null; T.path = null; } }
    else {
      const v = (wet ? TRAIL_TUNE.wade : TRAIL_TUNE.walk) * dt, k = Math.min(1, v / d);
      let nx = me.x + dx * k, ny = me.y + dy * k;
      for (const t of T.trees) { const q = Math.hypot(nx - t.x, ny - t.y); if (q < 24) { nx = t.x + (nx - t.x) / (q || 1) * 24; ny = t.y + (ny - t.y) / (q || 1) * 24; } }
      nx = Math.max(30, Math.min(W - 30, nx)); ny = Math.max(60, Math.min(H - 20, ny));
      if (inPond(nx, ny, 10)) { nx = me.x; ny = me.y; T.target = null; T.path = null; }
      if ((RIV || LM.length || campSolid) && wallAt(nx, ny) && !wallAt(me.x, me.y)) {   // a building or the river: slide along it, or stop
        const deep = inWater(nx, ny);
        if (!wallAt(nx, me.y)) ny = me.y; else if (!wallAt(me.x, ny)) nx = me.x; else { nx = me.x; ny = me.y; T.target = null; T.path = null; }
        if (deep && now - bumpT > 2600) { bumpT = now; SFX.nope(); meEl.classList.add('shake'); setTimeout(() => meEl.classList.remove('shake'), 500); F.say(waterSay()); }
      }
      if (inCreek(nx, ny) && !hasWaders()) {                     // the water's edge stops him until he has earned waders
        nx = me.x; if (inCreek(nx, ny)) ny = me.y;
        if (now - bumpT > 2600) { bumpT = now; T.target = null; SFX.nope(); meEl.classList.add('shake'); setTimeout(() => meEl.classList.remove('shake'), 500);
          const lock = lockOf(WD.water); const what = WD.flow === 'across' && WD.water !== 'creek' ? 'The water' : 'The creek';
          F.say(lock ? `${what} is too deep for shoes. ${lock.text}` : `${what} is too deep for shoes.`); }
      }
      const moved = Math.hypot(nx - me.x, ny - me.y);
      if (moved > .2) { walking = true; if (Math.abs(dx) > 2) me.face = dx < 0 ? -1 : 1; D.t = Math.min(1.2, D.t + moved * TRAIL_TUNE.dayPerPx);
        stepT -= dt; if (stepT <= 0) { stepT = .3; wet ? SFX.splash() : SFX.step(); if (!wet) footprint(me); } }
      me.x = nx; me.y = ny;
    }
  }
  // a signpost: walk on to the next area, or hear what opens it
  for (const g of T.signs || []) if (dist(me, g) < 54) {
    const region = REGIONS.find(r => r.id === T.region);
    if (g.lock) { if (now - bumpT > 2600) { bumpT = now; SFX.nope(); F.say(g.lock.text); }
      T.target = null; T.path = null; me.y += (g.edge === 'north' ? 1 : g.edge === 'south' ? -1 : 0) * 20; me.x += (g.edge === 'west' ? 1 : g.edge === 'east' ? -1 : 0) * 20; }
    else { const from = WD.area; T.target = null; T.path = null; SFX.found(); hush(); enterTrail(region, g.to, from); return; }
  }
  // arrive at what he was heading for
  if (T.pending && dist(me, T.pending) < TRAIL_TUNE.reach + 26) { const s = T.pending; T.pending = null; T.target = null; open(s); return; }

  if (dist(me, CAMP) > 330) D.left = true;
  else if (D.left && dist(me, { x: CAMP.x, y: CAMP.y + 30 }) < 84) { T.target = null; endDay(); return; }

  for (const s of T.spots) {
    if (s.rec.done) continue;
    const d = dist(me, s);
    s.el.classList.toggle('near', d < 130);
    if (s.supply) { s.el.classList.toggle('glint', d < 160); continue; }       // it sparkles instead of rustling
    s.rustleAt -= dt;
    if (s.rustleAt <= 0) { s.rustleAt = d < 260 ? 1.4 + Math.random() * 1.6 : 3 + Math.random() * 4;
      if (d < TRAIL_TUNE.hear && D.t < 1.05) { s.fishing ? (d < 300 && SFX.plip()) : SFX.rustle(Math.max(.15, 1 - d / TRAIL_TUNE.hear)); s.el.classList.remove('rustle'); void s.el.offsetWidth; s.el.classList.add('rustle'); if (s.habitat === 'forest') leaves(s.x, s.y - 10, 3); } }
  }
  for (const t of T.trees) {                                   // he is standing behind this canopy: let him show through
    const u = me.y < t.y + 2 && Math.hypot(me.x - t.x, me.y - 42 - (t.y - t.r * .55)) < t.r * 1.1;
    if (u !== t.see) { t.see = u; t.el.classList.toggle('see', u); } }
  for (const b of T.beams) {
    const d = dist(me, b);
    if (!b.found && d < TRAIL_TUNE.reveal) { b.found = true; b.el.classList.add('show'); SFX.found(); hop(); }
    if (b.found && !b.used && d < 48) { b.used = true; b.el.classList.add('used'); SFX.chime(); hop(); D.t = Math.max(0, D.t - TRAIL_TUNE.sunbeamGives); D.dark = D.t >= 1; }
  }
  if (D.t >= 1 && !D.dark) { D.dark = true; SFX.yawn(); bubble('z z z', 2600); F.say('It is getting dark. Time to walk back to camp.'); }
  if (D.t > .6) { cricketT -= dt; if (cricketT <= 0) { cricketT = .5 + Math.random() * 1.6; SFX.cricket(); } }
  if (WD.water && !NOCREEK) { const near = Math.max(0, 1 - Math.abs(side(me)) / 280); ambient('water', near * near * .04); }
  else if (RIV) { const near = Math.max(0, 1 - Math.abs(RIV.water(me.y) - me.x) / 320); ambient('water', near * near * .04); }   // a soft murmur, only close to the bank (Kameron: it was overpowering)
  light(D.t);

  const vw = patchEl.clientWidth, vh = patchEl.clientHeight;
  const lead = T.target ? Math.min(1, dist(me, T.target) / 200) : 0, ld = T.target ? Math.atan2(T.target.y - me.y, T.target.x - me.x) : 0;   // look ahead where he is going
  const look = T.sitting ? T.sitting.look : 0;                       // sitting: the camera eases over to take in the river
  const wx = Math.max(0, Math.min(W - vw, me.x + Math.cos(ld) * lead * vw * .18 - vw / 2 + look * Math.min(vw * .14, 160))), wy = Math.max(0, Math.min(H - vh, me.y + Math.sin(ld) * lead * vh * .16 - vh * .56));
  const ck = T.camSet ? Math.min(1, dt * 3.5) : 1; T.camSet = true;
  T.cam.x += (wx - T.cam.x) * ck; T.cam.y += (wy - T.cam.y) * ck;
  if (vw > W) T.cam.x = (W - vw) / 2; if (vh > H) T.cam.y = (H - vh) / 2;
  world.style.transform = `translate3d(${-T.cam.x.toFixed(1)}px,${-T.cam.y.toFixed(1)}px,0)`;
  meEl.style.transform = `translate3d(${me.x.toFixed(1)}px,${me.y.toFixed(1)}px,0)`;
  meEl.style.zIndex = Math.round(me.y);
  sitCheck(walking, dt);
  meEl.classList.toggle('walk', walking); meEl.classList.toggle('wet', wet); meEl.classList.toggle('left', me.face < 0);
  meEl.classList.toggle('atfish', !wet && T.spots.some(s => s.fishing && dist(s, me) < 150));   // by a fishing spot his rod is in his hand
  if (petEl) {                                       // the companion trots along a little behind
    const P = T.pet, gx = me.x - 42 * me.face, gy = me.y + 6, k = Math.min(1, dt * 3.2);
    const pm = Math.hypot(gx - P.x, gy - P.y); P.x += (gx - P.x) * k; P.y += (gy - P.y) * k;
    if (Math.abs(gx - P.x) > 2) P.face = gx < P.x ? -1 : 1;
    petEl.style.transform = `translate3d(${P.x.toFixed(1)}px,${P.y.toFixed(1)}px,0)`; petEl.style.zIndex = Math.round(P.y);
    petEl.classList.toggle('walk', pm > 6); petEl.classList.toggle('left', (P.face || 1) < 0);
  }
  if (buddyEl) {                                     // the buddy follows behind (behind the pet, if there is one), and turns the way it walks
    const B = T.buddy, lead = petEl ? T.pet : me, gap = petEl ? 40 : 46;
    const dx = lead.x - B.x, dy = lead.y + 4 - B.y, d = Math.hypot(dx, dy);
    if (d > gap) { const k = Math.min(1, dt * 3) * (d - gap) / d; B.x += dx * k; B.y += dy * k;
      const want = Math.atan2(dy, dx) * 180 / Math.PI + 90; let da = ((want - B.a + 540) % 360) - 180; B.a += da * Math.min(1, dt * 6); }
    buddyEl.style.transform = `translate3d(${B.x.toFixed(1)}px,${B.y.toFixed(1)}px,0)`; buddyEl.style.zIndex = Math.round(B.y);
    buddyEl.firstChild.firstChild.style.transform = `rotate(${B.a.toFixed(0)}deg)`;
    buddyEl.classList.toggle('walk', d > gap + 2);
  }
}

/* ---------- planes now and then, low overhead (Heinz: on approach to the airport). Data: planes {every:[a,b] s, heading deg, secs}.
   Pure scenery above everything: nothing to touch, nothing in the way. Off when the device asks for reduced motion. ---------- */
let planeT = null;
function planes(first) {
  clearTimeout(planeT); if (!WD.planes || !T.on) return;
  try { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; } catch (e) {}
  const [a, b] = WD.planes.every || [30, 60];
  planeT = setTimeout(fly, (first ? (WD.planes.first != null ? WD.planes.first : 5) : a + Math.random() * (b - a)) * 1000);
}
function fly() {
  if (!T.on || !WD.planes || !patchEl || !patchEl.isConnected) return;
  if (F.phase !== 'idle' || patchEl.hidden || !patchEl.offsetParent || !patchEl.animate) return planes();
  const vw = patchEl.clientWidth, vh = patchEl.clientHeight, hd = (WD.planes.heading || 20) * Math.PI / 180, dx = Math.cos(hd), dy = Math.sin(hd);
  const l = Math.hypot(vw, vh) + 700, cx = vw * (.3 + Math.random() * .4), cy = vh * (.25 + Math.random() * .4), rot = hd * 180 / Math.PI + 90;
  const el = document.createElement('div'); el.className = 'tplane'; el.innerHTML = `<span class="tplsh">${planeSvg()}</span><span class="tplbody">${planeSvg()}</span>`;
  patchEl.appendChild(el); T.planes = (T.planes || 0) + 1;
  const an = el.animate([{ transform: `translate(${(cx - dx * l / 2).toFixed(0)}px,${(cy - dy * l / 2).toFixed(0)}px) rotate(${rot.toFixed(0)}deg)` }, { transform: `translate(${(cx + dx * l / 2).toFixed(0)}px,${(cy + dy * l / 2).toFixed(0)}px) rotate(${rot.toFixed(0)}deg)` }],
    { duration: (WD.planes.secs || 16) * 1000, easing: 'linear' });
  an.onfinish = () => { el.remove(); planes(); };
}

/* ---------- sitting down on a landmark that has a seat (the old cider mill) ---------- */
let stillT = 0;
function sitCheck(walking, dt) {
  stillT = walking || T.target ? 0 : stillT + dt;
  const L = stillT > .35 ? LM.find(M => M.sit && M.seat && inside(M.seat, T.me.x, T.me.y)) : null;
  if (L && L.sitAt && !T.sitting && dist(T.me, L.sitAt) > 8) { T.target = { ...L.sitAt }; T.path = [T.target]; stillT = 0; return; }   // settle onto the rim, facing the river
  if ((T.sitting && T.sitting.L) === (L || undefined) || (!T.sitting && !L)) return;
  T.sitting = L ? { L, look: L.sit.look === 'west' ? -1 : L.sit.look === 'east' || RIV ? 1 : Math.sign(W / 2 - T.me.x) || 1 } : null;       // face the river (east, the only river side so far)
  const up = L && L.sit.pose === 'up';                                // a tower: he stands up on its deck instead of sitting
  meEl.classList.toggle('sit', !!L && !up); meEl.classList.toggle('perch', !!up); patchEl.classList.toggle('sitting', !!L);
  meEl.style.setProperty('--lift', up ? (L.sit.lift || 196) + 'px' : '0px');
  if (L) T.me.face = T.sitting.look;
  patchEl.querySelectorAll('.tplaque').forEach(n => n.remove());
  const key = L && `${T.seed}/${L.kind}`;
  if (L && L.sit.say && !(T.plaques || (T.plaques = new Set())).has(key)) {            // the plaque once a visit
    T.plaques.add(key);
    const el = document.createElement('div'); el.className = 'tplaque'; el.setAttribute('role', 'status');
    el.innerHTML = `${spk(L.sit.say)}<span>${esc(L.sit.say)}</span>`;
    patchEl.appendChild(el); setTimeout(() => { el.classList.add('off'); setTimeout(() => el.remove(), 400); }, 9000);
  }
}

/* the fishing hole on the trail: a little plank dock, a rod leaning on it, a bobber on the water */
/* standing on the boulder: just the rod and the bobber out in the deep pool */
const rockRodSvg = () => `<svg width="150" height="96" viewBox="0 0 150 96"><ellipse cx="112" cy="36" rx="16" ry="6" fill="none" stroke="rgba(235,245,245,.7)" stroke-width="1.6" class="tring" style="transform-origin:112px 36px"/>
  <path d="M40 70 L100 8" stroke="#5b3d22" stroke-width="4" stroke-linecap="round"/><path d="M100 8 Q112 18 112 34" fill="none" stroke="rgba(250,250,240,.9)" stroke-width="1.3"/>
  <g transform="translate(112 36) scale(.6)">${bobberSvg(gearLevel('rod'))}</g></svg>`;
const holeSvg = () => `<svg width="150" height="96" viewBox="0 0 150 96"><ellipse cx="96" cy="58" rx="52" ry="26" fill="#2f6b78" opacity=".55"/>
  <ellipse cx="104" cy="58" rx="16" ry="6" fill="none" stroke="rgba(235,245,245,.7)" stroke-width="1.6" class="tring"/>
  <rect x="10" y="40" width="72" height="30" rx="3" fill="#8a6239" stroke="#3b2a18" stroke-width="2.5"/>
  <path d="M10 50 H82 M10 60 H82" stroke="#5e4126" stroke-width="2"/><rect x="14" y="66" width="6" height="16" fill="#5e4126"/><rect x="72" y="66" width="6" height="16" fill="#5e4126"/>
  <path d="M30 44 L92 6" stroke="${gearLevel('rod') === 2 ? '#2b2620' : '#5b3d22'}" stroke-width="${3 + gearLevel('rod')}" stroke-linecap="round"/><path d="M92 6 Q104 30 104 54" fill="none" stroke="rgba(250,250,240,.9)" stroke-width="1.3"/>
  <g transform="translate(104 56) scale(.6)">${bobberSvg(gearLevel('rod'))}</g></svg>`;

/* ---------- touching a log ---------- */
function open(s) {
  if (s.rec.done || F.phase !== 'idle') return;
  const doneHere = T.done && T.done[WD.area];
  const why = s.fishing ? (restingMin() ? blocked() : '') : blocked();
  if (why) { SFX.nope(); F.say(why); return; }
  if (s.wade && !isOpen(s.habitat)) { const lock = lockOf(s.habitat); SFX.nope(); F.say('The muddy edge of the river. ' + (lock ? lock.text : '')); return; }
  if (s.fishing && !isOpen(s.habitat)) { const lock = lockOf(s.habitat); SFX.nope(); F.say('A good fishing hole. You need a fishing rod. ' + (lock ? lock.text : '')); return; }
  hush(); SFX.thud(); leaves(s.x, s.y, 6);
  s.el.classList.remove('fresh', 'near', 'rustle', 'glint');
  T.day.t = Math.min(1.2, T.day.t + TRAIL_TUNE.dayPerFlip);
  try { localStorage.setItem('cc-trail-taught', '1'); } catch (e) {}
  patchEl.querySelectorAll('.thand').forEach(n => n.remove());
  if (doneHere) doneHere.add(s.i);
  if (s.supply) { useTurn(); setTimeout(() => findSupply(s), 260); return; }       // a turn like any other, but no catch round
  F.habitat = s.habitat; stageScenery();
  setTimeout(() => flip(s.rec), 260);            // long enough to see the log rock
}

/* ---------- walking into the tent ends the day ---------- */
function endDay() {
  const ids = [...F.visit], all = ids.map(byId).filter(Boolean);
  T.day.left = false;
  const known = s => { const f = S.found[s.id]; return f && f.state !== 'spotted'; };
  const line = streamLine(all);
  SFX.chime();
  openSheet(`<h3>Back at camp</h3>
   ${all.length ? `<div class="measure">What ${esc(S.profile.name)} found today</div>
   <div class="haul">${all.map(s => `<div>${artFit(s, 60)}<div class="n">${known(s) ? s.name : '?'}</div></div>`).join('')}</div>`
     : `<div class="fact">A quiet day. Tomorrow there will be new visitors under the logs.</div>`}
   ${line ? `<div class="fact">${spk(line)}${line}</div>` : ''}
   <div class="btnrow"><button class="ghost" id="stay">Keep exploring</button><button id="newday">Sleep until morning</button></div>`);
  $('stay').onclick = () => { closeSheet(); T.me.y = CAMP.y + 120; last = performance.now(); };
  $('newday').onclick = () => { closeSheet(); newDay(); };
}
function newDay() {
  try { localStorage.setItem('cc-day', String(dayNo() + 1)); } catch (e) {}
  F.visit = new Set();
  T.day = { t: 0, left: false, dark: false, caught: new Set() };
  T.me = { x: CAMP.x + 70, y: CAMP.y + 90, face: 1 }; T.target = T.pending = null;
  layout(); build(); teach(); last = performance.now();
  F.say('A new morning. Listen for something rustling.');
}

/* ---------- finding the way: around trees, and around water he cannot wade yet ---------- */
const CELL = 30; let GW = Math.ceil(W / CELL), GH = Math.ceil(H / CELL);
let grid = null;
function buildGrid() {
  const wade = hasWaders(), walls = !!(RIV || LM.length || campSolid);
  GW = Math.ceil(W / CELL); GH = Math.ceil(H / CELL);
  grid = new Uint8Array(GW * GH); grid.wade = wade;
  for (let cy = 0; cy < GH; cy++) for (let cx = 0; cx < GW; cx++) {
    const x = (cx + .5) * CELL, y = (cy + .5) * CELL;
    grid[cy * GW + cx] = (x < 30 || x > W - 30 || y < 60 || y > H - 20 || T.trees.some(t => Math.hypot(x - t.x, y - t.y) < 30) || inPond(x, y, 16) || (!wade && inCreek(x, y)) || (walls && wallAt(x, y, 16))) ? 1 : 0;
  }
}
const cellOf = p => [Math.max(0, Math.min(GW - 1, Math.floor(p.x / CELL))), Math.max(0, Math.min(GH - 1, Math.floor(p.y / CELL)))];
const free = (cx, cy) => cx >= 0 && cy >= 0 && cx < GW && cy < GH && !grid[cy * GW + cx];
/** can he walk straight from a to b? */
function clear(a, b) { const n = Math.ceil(dist(a, b) / (CELL / 2)); for (let i = 1; i <= n; i++) { const [cx, cy] = cellOf({ x: a.x + (b.x - a.x) * i / n, y: a.y + (b.y - a.y) * i / n }); if (!free(cx, cy)) return false; } return true; }
/** the way from a to b as a few points; to the nearest place he can reach if b is out of bounds for him */
export function findPath(a, b) {
  if (!grid || grid.wade !== hasWaders()) buildGrid();
  let [gx, gy] = cellOf(b);
  if (!free(gx, gy)) {                                            // tapped a tree or the water: aim for the nearest free spot
    // the free spot that is close to where he tapped and close to him: the near bank, not a long walk round to the far one
    let best = null; const [ax, ay] = cellOf(a);
    for (let r = 1; r < 12; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++)
      if (Math.max(Math.abs(dx), Math.abs(dy)) === r && free(gx + dx, gy + dy)) { const d = Math.hypot(dx, dy) + Math.hypot(gx + dx - ax, gy + dy - ay) * .6; if (!best || d < best.d) best = { x: gx + dx, y: gy + dy, d }; }
    if (!best) return [];
    gx = best.x; gy = best.y; b = { x: (gx + .5) * CELL, y: (gy + .5) * CELL };
  }
  if (clear(a, b)) return [b];
  const [sx, sy] = cellOf(a), N = GW * GH, g = new Float32Array(N).fill(Infinity), from = new Int32Array(N).fill(-1), open = [sy * GW + sx];
  const h = i => Math.hypot(i % GW - gx, Math.floor(i / GW) - gy);
  g[open[0]] = 0; const goal = gy * GW + gx; let found = false;
  for (let it = 0; it < 6000 && open.length; it++) {
    let bi = 0; for (let k = 1; k < open.length; k++) if (g[open[k]] + h(open[k]) < g[open[bi]] + h(open[bi])) bi = k;
    const cur = open.splice(bi, 1)[0]; if (cur === goal) { found = true; break; }
    const cx = cur % GW, cy = Math.floor(cur / GW);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const nx = cx + dx, ny = cy + dy; if (!free(nx, ny) || (dx && dy && (!free(cx + dx, cy) || !free(cx, cy + dy)))) continue;
      const ni = ny * GW + nx, ng = g[cur] + (dx && dy ? 1.414 : 1);
      if (ng < g[ni]) { g[ni] = ng; from[ni] = cur; if (!open.includes(ni)) open.push(ni); }
    }
  }
  if (!found) return [];
  const cells = []; for (let i = goal; i !== -1 && i !== sy * GW + sx; i = from[i]) cells.unshift({ x: (i % GW + .5) * CELL, y: (Math.floor(i / GW) + .5) * CELL });
  cells[cells.length - 1] = b;
  const out = []; let at = a;                                     // keep only the corners
  for (let i = 0; i < cells.length; i++) { const next = cells[i + 1]; if (!next || !clear(at, next)) { out.push(cells[i]); at = cells[i]; } }
  return out;
}
function walkTo(goal) {
  T.path = findPath(T.me, goal); T.target = T.path.length ? T.path[0] : null;
  if (inCreek(goal.x, goal.y) && !hasWaders() && performance.now() - bumpT > 2600) {      // he can walk to the edge, and hears why he stops there
    bumpT = performance.now(); const lock = lockOf(WD.water), what = WD.flow === 'across' && WD.water !== 'creek' ? 'The water' : 'The creek';
    F.say(lock ? `${what} is too deep for shoes. ${lock.text}` : `${what} is too deep for shoes.`); }
  else if (inWater(goal.x, goal.y) && performance.now() - bumpT > 2600) { bumpT = performance.now(); F.say(waterSay()); }
}

/* the first time, a hand shows where to touch */
function teach() {
  try { if (localStorage.getItem('cc-trail-taught')) return; } catch (e) {}
  const s = T.spots.filter(x => x.habitat === WD.land).sort((a, b) => dist(a, T.me) - dist(b, T.me))[0];
  if (!s) return;
  const h = document.createElement('div'); h.className = 'tent thand'; h.style.cssText = `left:${s.x}px;top:${s.y - 6}px;z-index:9000`;
  h.innerHTML = '<svg width="46" height="54" viewBox="0 0 46 54"><path d="M17 26 L17 8 Q17 3 21.500 3 Q26 3 26 8 L26 22 Q34 22 38 25 Q42 28 40 38 L37 50 L16 50 L6 34 Q4 30 8 28 Q11 27 14 31Z" fill="#fff" stroke="#2b2620" stroke-width="2.4" stroke-linejoin="round"/></svg>';
  world.appendChild(h);
}

export const trailFor = habitatId => { const r = REGIONS.find(x => x.id === HABITATS[habitatId].region); return r && r.trail ? r : null; };
/** which world is being walked, read from the region's data */
/* A world can have more than one area to walk, joined by signposts at the
   edges (region.areas). The region's own trail is the home area, with the camp. */
export const areasOf = region => [{ id: 'home', name: region.homeName || region.name, land: null, trail: region.trail }, ...(region.areas || [])];
export const areaOf = (region, id) => areasOf(region).find(a => a.id === id) || areasOf(region)[0];
/** is this area open to him yet? */
export function areaLock(region, area) {
  const n = area.unlock && area.unlock.n; if (!n || (S.profile && S.profile.openAll)) return null;
  const have = badgeBook(region.id).earned; return have >= n ? null : { n: n - have, text: `Find ${n - have} more ${region.name} animal${n - have === 1 ? '' : 's'} to explore ${area.name}.` };
}
/** which world is being walked, read from the region's data (and the area, when it has several) */
export function worldOf(region, areaId = 'home') {
  const area = areaOf(region, areaId), t = typeof area.trail === 'object' ? area.trail : {};
  const land = area.land || region.habitats.find(h => HABITATS[h].encounter === 'scatter') || region.habitats[0];
  return { area: area.id, areaName: area.name, links: t.links || [], land, water: t.water && region.habitats.includes(t.water) ? t.water : null,
    fish: t.fishing && region.habitats.includes(t.fishing) ? t.fishing : null, trees: t.trees || 'deciduous', decor: t.decor || 'woods', treeCount: t.treeCount,
    ground: t.ground || '#5b4a31', size: Array.isArray(t.size) ? t.size : null, tidal: !!t.tidal, netsAt: t.netsAt || null, planes: t.planes || null, waterSay: t.waterSay || null, river: t.river || null, landmarks: t.landmarks || null, paths: t.paths || null, spots: t.spots, scene: t.scene || null, path: t.path || '#c9b283', tent: t.tent || '#c9783a', night: t.night || 'fireflies',
    flow: t.flow || 'down', camp: area.id === 'home' ? (t.camp ? t.camp.kind : 'tent') : null, campAt: t.camp ? t.camp.at : null, causeway: t.causeway || 0, boulder: t.boulder || 0, holes: t.holes || null, wash: !!t.wash, avenue: !!t.avenue, pond: !!t.pond, waterColors: t.waterColors || null };
}
/** where a signpost stands, on its edge of the map */
const signAt = l => l.edge === 'north' ? { x: l.at * W, y: 80 } : l.edge === 'south' ? { x: l.at * W, y: H - 60 } : l.edge === 'west' ? { x: 60, y: l.at * H } : { x: W - 60, y: l.at * H };
const signSvg = (label, locked) => `<svg width="120" height="92" viewBox="0 0 120 92"><ellipse cx="60" cy="86" rx="22" ry="5" fill="rgba(0,0,0,.3)"/><rect x="56" y="30" width="8" height="58" fill="#5e4126"/></svg><span class="tsignlab${locked ? ' lk' : ''}">${locked ? '<svg class="tlock" width="14" height="19" viewBox="0 0 14 19" aria-hidden="true"><rect x="0" y="8" width="14" height="11" rx="2" fill="#3b2a18"/><path d="M3 9 V6 Q7 0 11 6 V9" fill="none" stroke="#3b2a18" stroke-width="2.5"/></svg>' : ''}${esc(label)}</span>`;

export function enterTrail(region, areaId = 'home', from = null) {
  T.on = true; F.trail = true;
  if (T.region !== region.id) { T.region = region.id; world = null; T.day = { t: 0, left: false, dark: false, caught: new Set() }; T.done = {}; T.area = null; }
  const wd = worldOf(region, areaId);
  [W, H] = wd.size || [1800, 1300]; T.W = W; T.H = H;
  Object.assign(CAMP, wd.camp ? (wd.campAt ? { x: wd.campAt[0] * W, y: wd.campAt[1] * H } : { x: 210, y: 700 }) : { x: -2000, y: -2000 });
  WD = wd;
  const back = from && WD.links.find(l => l.to === from);
  if (back) { const p = signAt(back); T.me = { x: Math.max(70, Math.min(W - 70, p.x + (back.edge === 'west' ? 90 : back.edge === 'east' ? -90 : 0))), y: Math.max(130, Math.min(H - 90, p.y + (back.edge === 'north' ? 90 : back.edge === 'south' ? -90 : 0))), face: 1 }; }
  else if (T.area !== areaId) T.me = { x: CAMP.x + 70, y: CAMP.y + 30, face: 1 };
  T.area = areaId; T.plaques = new Set(); T.sitting = null; stillT = 0;
  const key = region.id + '/' + areaId;
  if (!world || T.built !== key) { layout(); build(); T.built = key; teach(); }
  else { layout(); build(); }
  grid = null; T.path = null; T.camSet = false;                     // a change of clothes or companion since last time
  patchEl.querySelectorAll('.tplane').forEach(n => n.remove()); planes(true);
  const pn = $('placename'); if (pn) pn.textContent = areaId === 'home' ? region.name : `${region.name} · ${WD.areaName}`;
  light(T.day.t); last = performance.now();
  // one short line at most: how to walk for a new explorer, otherwise only the rain (the world card already gave the season)
  const cond = conditions(region.id), isNew = !Object.keys(S.found).length;
  F.say(T.day.t < .05 && areaId === 'home' && !from ? (isNew ? 'Put your finger where you want to walk.' : cond.rain ? 'It is raining. Worms, snails and salamanders like the wet.' : '') : from ? WD.areaName : '');
}
/** the trail's time of day, from how far the sun has gone: day, dusk or night (off the trail it is day) */
export const timeOfDay = () => !T.on ? 'day' : T.day.t < .6 ? 'day' : T.day.t < .88 ? 'dusk' : 'night';
export function resumeTrail() { last = performance.now(); T.target = T.pending = null; }
export function leaveTrail() {
  T.on = false; F.trail = false; hush();
  document.documentElement.style.setProperty('--light', '#fff');
  clearTimeout(planeT);
  if (patchEl) { patchEl.classList.remove('trail', 'evening', 'night', 'sitting'); [...patchEl.querySelectorAll('.tworld,.tflies,.tplane,.tplaque')].forEach(n => n.remove()); }
  world = null; T.built = null;
}

export function initTrail() {
  const el = $('field');
  const toWorld = e => { const r = el.getBoundingClientRect(); return { x: e.clientX - r.left + T.cam.x, y: e.clientY - r.top + T.cam.y }; };
  el.addEventListener('pointerdown', e => {
    if (!T.on || F.phase !== 'idle') return;
    if (e.target.closest && e.target.closest('button')) return;      // the Map button is a button, not a place to walk
    T.down = true; try { el.setPointerCapture(e.pointerId); } catch (err) {}
    const hit = e.target.closest && e.target.closest('.tspot');
    const s = hit && T.spots.find(x => x.el === hit && !x.rec.done);
    if (s) { T.pending = s; walkTo({ x: s.x, y: s.y + 34 }); }
    else { T.pending = null; walkTo(toWorld(e)); }
    T.replan = performance.now();
  });
  el.addEventListener('pointermove', e => { if (T.on && T.down && !T.pending && performance.now() - T.replan > 120) { T.replan = performance.now(); walkTo(toWorld(e)); } }, { passive: true });
  const up = () => { T.down = false; };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  requestAnimationFrame(tick);
}
