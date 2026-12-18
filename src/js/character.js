/* ============ THE CHARACTER ============
   How an explorer looks, what they can wear, and what they have earned.
   Clothes and gear are earned by playing (data/wardrobe.json says how);
   whether something is earned is worked out from the save each time, so it
   can never be lost. Only the explorer's choices are stored, in profile.look. */
import { WARDROBE, SPECIES, HABITATS, LIFECYCLES, byId, artFit } from './data.js';
import { S, save } from './state.js';
import { totalCaught, isOpen, regionOf, kit } from './progress.js';
import { gearLevel } from './gear.js';
import { mastered } from './research.js';
import { currentId } from './explorers.js';
import { $, esc, spk, speak, openSheet, closeSheet, show } from './ui.js';
import { SFX } from './sound.js';
import { MERITS } from './data.js';
import { addSupply, introduce } from './backpack.js';

const C = WARDROBE.colors;
export const SLOTS = ['hatStyle', 'hairStyle', 'glasses', 'hold', 'pack', 'pet'];
const ROW_NAMES = { hatStyle: 'Hat', hairStyle: 'Hair', glasses: 'Glasses', hold: 'Holding', pack: 'Bag', pet: 'Companion' };
const COLOR_ROWS = [['skin', 'Skin'], ['hair', 'Hair colour'], ['vest', 'Vest'], ['hat', 'Hat colour']];

/* ---------- what has been earned ---------- */
const got = (s, st) => { const f = st.found[s.id]; return !!f && f.state !== 'spotted'; };
export function meets(rule, st = S) {
  if (!rule) return true;
  const caught = SPECIES.filter(s => got(s, st));
  if (rule.badges != null && caught.length < rule.badges) return false;
  if (rule.region && caught.filter(s => regionOf(s) === rule.region).length < (rule.n || 1)) return false;
  if (rule.habitat && caught.filter(s => s.habitat === rule.habitat).length < (rule.n || 1)) return false;
  if (rule.species && !rule.species.some(id => caught.some(s => s.id === id))) return false;
  if (rule.studied != null && SPECIES.filter(s => (st.found[s.id] || {}).state === 'studied').length < rule.studied) return false;
  if (rule.onsight != null && Object.entries(st.research).filter(([id, r]) => r.onsight && SPECIES.some(s => s.id === id)).length < rule.onsight) return false;
  if (rule.mastered != null && SPECIES.filter(s => mastered(s, st)).length < rule.mastered) return false;
  if (rule.released != null && st.placed.filter(p => p.released).length < rule.released) return false;
  if (rule.regions != null && new Set(caught.map(regionOf)).size < rule.regions) return false;
  if (rule.group && caught.filter(s => s.quick.Group.toLowerCase().includes(rule.group.toLowerCase())).length < (rule.n || 1)) return false;
  if (rule.water != null && caught.filter(s => s.water === 'sensitive').length < rule.water) return false;
  if (rule.rare != null && caught.filter(s => s.rare).length < rule.rare) return false;
  if (rule.sites != null && new Set(Object.entries(st.research).filter(([id]) => SPECIES.some(s => s.id === id)).flatMap(([, r]) => r.sites || [])).size < rule.sites) return false;
  if (rule.wild != null && SPECIES.filter(s => (st.found[s.id] || {}).wild).length < rule.wild) return false;
  if (rule.physical != null && SPECIES.filter(s => (st.found[s.id] || {}).physical).length < rule.physical) return false;
  return true;
}
export const earned = (slot, i, st = S) => !!WARDROBE[slot][i] && meets(WARDROBE[slot][i].earn, st);
/** every earned item that has a rule, as "slot:index" */
export const earnedKeys = (st = S) => SLOTS.flatMap(slot => WARDROBE[slot].map((o, i) => o.earn && meets(o.earn, st) ? `${slot}:${i}` : null)).filter(Boolean);
/** a look, with anything not (or no longer) earned put back to the free choice */
const worn = (look, st) => { const L = { ...look }; if (st && st.__all) return L; for (const slot of SLOTS) if (!earned(slot, L[slot] || 0, st)) L[slot] = 0; return L; };

/* ---------- drawing ----------
   One explorer, drawn in layers: back hair and back pack, legs and boots, shirt, vest, belt, pins,
   arms, the thing in his hand, then the head. Light comes from the upper left, so every piece has a
   soft shadow on its right. Every option is drawn on the same 120 x 178 grid (the head-only view is
   the top 88 x 88 of it), and its index in data/wardrobe.json never changes. */
const SH = 'rgba(0,0,0,.18)', SH2 = 'rgba(0,0,0,.32)', HI = 'rgba(255,255,255,.3)', ST = 'rgba(255,255,255,.5)';
const stitch = (d, c = ST, w = .8) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="1.6 1.3"/>`;
const HAIR_BACK = [
  () => '',
  () => '',
  c => `<path d="M34 40 Q33 14 60 14 Q87 14 86 40 L89 80 Q60 88 31 80Z" fill="${c}"/><path d="M79 40 L85 81 Q76 84 70 85Z" fill="${SH}"/><path d="M38 52 Q37 66 35 78 M43 60 Q43 70 42 82 M82 52 Q83 66 85 78 M77 60 Q77 72 78 83" stroke="${SH2}" stroke-width="1.2" fill="none" stroke-linecap="round"/>`,
  c => `<path d="M82 34 Q98 40 94 60 Q91 70 86 62 Q90 50 80 42Z" fill="${c}"/><path d="M86 44 Q93 50 90 60" stroke="${SH2}" stroke-width="1.2" fill="none"/><rect x="80" y="31" width="7" height="7" rx="2.5" fill="#e0b23c" transform="rotate(-20 83 34)"/><circle cx="82" cy="33" r="1.2" fill="${HI}"/>`,
  () => '',
  c => `<circle cx="60" cy="13" r="10.5" fill="${c}"/><path d="M51 11 Q60 4 69 11 M52 16 Q60 10 68 16" stroke="${SH2}" stroke-width="1.2" fill="none"/><circle cx="56" cy="8" r="3" fill="${HI}"/><rect x="52" y="20" width="16" height="3.5" rx="1.7" fill="#e0b23c"/>`,
  c => [0, 1, 2, 3, 4].map(i => `<ellipse cx="35" cy="${50 + i * 8}" rx="5.2" ry="5" fill="${c}"/><ellipse cx="85" cy="${50 + i * 8}" rx="5.2" ry="5" fill="${c}"/><path d="M31 ${48 + i * 8} Q35 ${52 + i * 8} 39 ${48 + i * 8} M81 ${48 + i * 8} Q85 ${52 + i * 8} 89 ${48 + i * 8}" stroke="${SH2}" stroke-width="1.1" fill="none"/>`).join('') + `<rect x="31.5" y="88" width="7" height="3.5" rx="1.5" fill="#e0b23c"/><rect x="81.5" y="88" width="7" height="3.5" rx="1.5" fill="#e0b23c"/><path d="M33 92 L32 97 M35 92 L35 98 M37 92 L38 97 M83 92 L82 97 M85 92 L85 98 M87 92 L88 97" stroke="${c}" stroke-width="1.6" stroke-linecap="round"/>`,
];
const HAIR_FRONT = [
  c => `<path d="M37 40 Q38 20 60 19 Q82 20 83 40 Q74 30 60 30 Q46 30 37 40Z" fill="${c}"/><path d="M47 30 Q51 25 50 21 M60 29 Q63 25 61 20 M71 30 Q71 25 75 23" stroke="${SH2}" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="M43 30 Q50 22 60 22" stroke="${HI}" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  c => [[39, 34], [44, 26], [52, 21], [60, 19], [68, 21], [76, 26], [81, 34]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="${c}"/>`).join('') + [[39, 34], [44, 26], [52, 21], [60, 19], [68, 21], [76, 26], [81, 34]].map(([x, y]) => `<path d="M${x - 3} ${y + 2} q3 -5 6 0" stroke="${SH2}" stroke-width="1.1" fill="none"/>`).join('') + `<circle cx="50" cy="19" r="2.4" fill="${HI}"/><circle cx="58" cy="16.5" r="2" fill="${HI}"/>`,
  c => `<path d="M37 42 Q38 20 60 19 Q82 20 83 42 Q76 30 62 28 Q50 34 37 42Z" fill="${c}"/><path d="M62 21 Q61 25 62 28 M50 31 Q55 26 59 22 M70 29 Q75 31 80 37" stroke="${SH2}" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="M42 33 Q48 24 58 22" stroke="${HI}" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  c => `<path d="M37 40 Q38 20 60 19 Q82 20 83 40 Q74 30 60 30 Q46 30 37 40Z" fill="${c}"/><path d="M45 31 Q60 24 82 33 M50 29 Q64 23 80 28" stroke="${SH2}" stroke-width="1.1" fill="none" stroke-linecap="round"/><path d="M43 30 Q50 22 60 22" stroke="${HI}" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  c => `<path d="M37 37 Q40 19 60 19 Q80 19 83 37 Q72 27 60 27 Q48 27 37 37Z" fill="${c}" opacity=".85"/>${[[46, 26], [53, 23], [60, 22], [67, 23], [74, 26], [50, 27], [57, 25], [64, 25], [71, 27]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".8" fill="${SH2}"/>`).join('')}`,
  c => `<path d="M37 40 Q38 20 60 19 Q82 20 83 40 Q74 30 60 30 Q46 30 37 40Z" fill="${c}"/><path d="M46 31 Q52 24 58 20 M74 31 Q68 24 62 20" stroke="${SH2}" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="M43 31 Q49 23 57 21" stroke="${HI}" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  c => `<path d="M37 41 Q38 20 60 19 Q82 20 83 41 Q72 29 60 31 Q48 29 37 41Z" fill="${c}"/><path d="M60 20 L60 30" stroke="${SH2}" stroke-width="1.6"/><path d="M58 23 Q48 26 41 36 M62 23 Q72 26 79 36" stroke="${SH2}" stroke-width="1.1" fill="none"/><path d="M44 30 Q50 23 57 22" stroke="${HI}" stroke-width="2" fill="none" stroke-linecap="round"/>`,
];
/* a cap's visor and the panel seams, shared by the cap and the baobab cap */
const capBody = c => `<path d="M37 30 Q38 9 60 9 Q82 9 83 30Z" fill="${c}"/><path d="M70 11 Q82 15 83 30 L74 30 Q74 18 70 11Z" fill="${SH}"/><path d="M60 10 Q51 17 48 30 M60 10 Q69 17 72 30" stroke="${SH2}" stroke-width="1" fill="none"/>${stitch('M40 28 Q60 24 80 28')}<path d="M42 30 Q60 40 88 31 Q90 27 83 29 Q62 34 42 28Z" fill="${c}"/><path d="M42 30 Q60 40 88 31" stroke="${SH2}" stroke-width="2" fill="none"/>${stitch('M46 32 Q62 37 84 31')}<circle cx="60" cy="10" r="2.6" fill="${c}" stroke="${SH2}" stroke-width="1"/>`;
const HATS = [
  // 0 safari hat: brim with stitching, dented crown, dark band, two vents
  c => `<ellipse cx="60" cy="25.5" rx="36" ry="7.5" fill="${c}"/><ellipse cx="60" cy="27" rx="34" ry="5.5" fill="${SH}"/>${stitch('M29 26 Q60 34 91 26')}<path d="M40 25 Q41 5 60 5 Q79 5 80 25Z" fill="${c}"/><path d="M70 7 Q79 11 80 25 L72 25 Q72 13 70 7Z" fill="${SH}"/><path d="M50 8 Q60 13 70 8" stroke="${SH2}" stroke-width="1.4" fill="none"/><path d="M40.5 19 Q60 23 79.5 19 L80 25 Q60 29 40 25Z" fill="${SH2}"/><circle cx="46" cy="14" r="1.1" fill="${SH2}"/><circle cx="74" cy="14" r="1.1" fill="${SH2}"/><path d="M44 12 Q48 7 55 6.5" stroke="${HI}" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  // 1 cap: six panels, stitched visor, button on top, a little leaf badge
  c => capBody(c) + `<path d="M55 21 Q60 14 65 21 Q60 25 55 21Z" fill="#f2efe6"/><path d="M56 21 L64 21" stroke="${SH2}" stroke-width=".8"/>`,
  () => '',
  // 3 beanie: ribbed cuff, knit lines, a woolly pompom
  c => `<path d="M36 33 Q37 7 60 7 Q83 7 84 33Z" fill="${c}"/><path d="M71 9 Q84 15 84 33 L75 33 Q75 17 71 9Z" fill="${SH}"/>${[44, 52, 60, 68, 76].map(x => `<path d="M${x} 26 Q${x + (x - 60) * .1} 16 ${60 + (x - 60) * .5} 9" stroke="${SH}" stroke-width="1" fill="none"/>`).join('')}<rect x="35" y="25" width="50" height="10" rx="5" fill="${c}"/><rect x="35" y="25" width="50" height="10" rx="5" fill="${SH}"/>${[...Array(12)].map((_, i) => `<path d="M${38.5 + i * 3.9} 26.5 L${38.5 + i * 3.9} 33.5" stroke="${SH2}" stroke-width=".9"/>`).join('')}<circle cx="60" cy="5" r="6.5" fill="#f2efe6"/>${[[57, 3], [62, 2.5], [64, 6], [58, 7.5], [60, 4.5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.1" fill="rgba(0,0,0,.12)"/>`).join('')}<path d="M43 20 Q47 12 54 10" stroke="${HI}" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  // 4 pith helmet: cork-white dome in panels, green underbrim, band, brass top vent
  () => `<ellipse cx="60" cy="29" rx="35" ry="7" fill="#e8dcb0"/><ellipse cx="60" cy="31" rx="33" ry="4.5" fill="#6f8a54"/><path d="M36 29 Q37 2 60 2 Q83 2 84 29Z" fill="#efe4bc"/><path d="M71 4 Q84 12 84 29 L75 29 Q75 12 71 4Z" fill="${SH}"/><path d="M60 3 Q52 12 50 27 M60 3 Q68 12 70 27" stroke="rgba(120,100,60,.35)" stroke-width="1" fill="none"/><path d="M36 26 Q60 32 84 26" stroke="#8a6a3c" stroke-width="4" fill="none"/>${stitch('M37 24 Q60 30 83 24', 'rgba(255,255,255,.55)')}<circle cx="60" cy="2.5" r="3.4" fill="#c9a84a" stroke="#8a6a20" stroke-width="1"/><path d="M44 16 Q48 8 56 5" stroke="${HI}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
  // 5 headlamp: stitched strap, a lamp housing with a glowing lens
  () => `<rect x="35" y="24.5" width="50" height="7.5" rx="3" fill="#33302a"/>${stitch('M37 26.5 L83 26.5', 'rgba(255,255,255,.35)')}${stitch('M37 30 L83 30', 'rgba(255,255,255,.35)')}<path d="M44 25 Q60 10 76 25" stroke="#33302a" stroke-width="4" fill="none"/><circle cx="60" cy="28" r="12" fill="rgba(255,240,150,.28)"/><rect x="52" y="21" width="16" height="14" rx="4" fill="#5a5448"/><rect x="52" y="21" width="16" height="4" rx="2" fill="${HI}"/><circle cx="60" cy="28.5" r="5" fill="#fff6b0" stroke="#33302a" stroke-width="1.2"/><circle cx="58.5" cy="27" r="1.4" fill="#fff"/>`,
  // 6 leaf crown: a twisted vine with leaves, each with its midrib
  () => `<path d="M36 30 Q60 20 84 30" stroke="#3d6a2c" stroke-width="3" fill="none"/><path d="M38 28 Q48 22 56 26 Q64 21 74 25 Q80 26 83 29" stroke="#2f5222" stroke-width="1.2" fill="none"/>` + [[-28, 34, 30], [-18, 40, 22], [-8, 48, 18], [0, 60, 16], [8, 72, 18], [18, 80, 22], [28, 86, 30]].map(([a, x, y]) => `<g transform="rotate(${a} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="5" ry="9.5" fill="${a % 20 ? '#4f8a3c' : '#6aa84a'}"/><path d="M${x} ${y + 9} L${x} ${y - 8} M${x} ${y} l-3 -3 M${x} ${y} l3 -3 M${x} ${y + 4} l-3 -3 M${x} ${y + 4} l3 -3" stroke="rgba(30,60,20,.55)" stroke-width=".8" fill="none"/></g>`).join('') + `<circle cx="47" cy="26" r="2" fill="#e05a4a"/><circle cx="73" cy="26" r="2" fill="#f0c040"/>`,
  // 7 horn helmet: a beetle-shell helmet with a ridged horn and rivets
  () => `<path d="M35 32 Q36 5 60 5 Q84 5 85 32Z" fill="#7a5a2a"/><path d="M72 7 Q85 14 85 32 L76 32 Q76 16 72 7Z" fill="${SH}"/><path d="M60 6 L60 31" stroke="${SH2}" stroke-width="1.4"/><path d="M52 8 Q50 -8 66 -13 Q60 -4 64 8Z" fill="#4a3216"/><path d="M53 2 L60 1 M53 -3 L61 -5 M55 -7 L63 -10" stroke="rgba(255,255,255,.25)" stroke-width="1.1"/><path d="M38 29 Q60 36 82 29" stroke="#3a2610" stroke-width="3.5" fill="none"/>${[42, 51, 60, 69, 78].map(x => `<circle cx="${x}" cy="${30.5 + Math.abs(x - 60) * -.06 + 1.5}" r="1.2" fill="#d8b25a"/>`).join('')}<ellipse cx="48" cy="15" rx="7" ry="3.5" fill="rgba(255,255,255,.3)"/><circle cx="72" cy="20" r="2" fill="rgba(255,255,255,.3)"/>`,
  // 8 wide-brim desert hat: a wide flat brim, a low flat crown, a band and a chin cord
  c => `<path d="M52 35 Q50 52 44 60 M68 35 Q70 52 76 60" stroke="#5a4630" stroke-width="1.2" fill="none"/><circle cx="44" cy="60" r="1.6" fill="#5a4630"/><ellipse cx="60" cy="27" rx="44" ry="9" fill="${c}"/><ellipse cx="60" cy="29" rx="41" ry="6.5" fill="${SH}"/>${stitch('M20 28 Q60 39 100 28')}<path d="M41 27 Q42 9 60 9 Q78 9 79 27Z" fill="${c}"/><path d="M42 12 Q60 16 78 12 Q78 10 60 9 Q42 10 42 12Z" fill="${SH}"/><path d="M70 10 Q78 14 79 27 L72 27 Q72 15 70 10Z" fill="${SH}"/><path d="M41.5 21 Q60 25 78.5 21 L79 27 Q60 31 41 27Z" fill="#7a5a34"/><path d="M74 21.8 L77 15 L79 22Z" fill="#c9a84a"/><path d="M45 16 Q49 11 56 10.5" stroke="${HI}" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  // 9 rainforest hat with net: a bucket hat; the bug net is rolled on the brim and hangs at the sides and back
  c => `<path d="M26 28 L24 62 Q30 66 36 60 L37 34Z M94 28 L96 62 Q90 66 84 60 L83 34Z" fill="rgba(240,245,240,.32)"/><path d="M26 34 L37 36 M25 42 L37 43 M25 50 L36 50 M24 57 L36 56 M28 28 L27 63 M32 30 L31 63 M94 34 L83 36 M95 42 L83 43 M95 50 L84 50 M96 57 L84 56 M92 28 L93 63 M88 30 L89 63" stroke="rgba(255,255,255,.45)" stroke-width=".7"/><path d="M29 29 Q31 23 40 22 L80 22 Q89 23 91 29 Q60 37 29 29Z" fill="${c}"/><path d="M30 29 Q60 37 90 29" stroke="${SH2}" stroke-width="1.4" fill="none"/>${stitch('M33 28 Q60 34 87 28')}<path d="M40 23 Q41 7 60 7 Q79 7 80 23Z" fill="${c}"/><path d="M71 9 Q79 13 80 23 L73 23 Q73 13 71 9Z" fill="${SH}"/><rect x="40" y="17" width="40" height="6" rx="3" fill="#e8ece0"/><path d="M42 18.5 L78 18.5 M42 21 L78 21 M46 17 L46 23 M52 17 L52 23 M58 17 L58 23 M64 17 L64 23 M70 17 L70 23 M76 17 L76 23" stroke="rgba(0,0,0,.18)" stroke-width=".6"/><path d="M45 13 Q49 9 56 8.5" stroke="${HI}" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  // 10 baobab cap: the cap, with a baobab tree on the front
  c => capBody(c) + `<circle cx="60" cy="21" r="7.2" fill="#f2efe6"/><path d="M58.6 26 L59 20.5 Q57 18.5 55 19 M61.4 26 L61 20.5 Q63 18.5 65 19 M60 20.5 L60 17.5" stroke="#6b4a2a" stroke-width="1.4" fill="none" stroke-linecap="round"/><path d="M57.5 26.5 L62.5 26.5 L61.6 21 L58.4 21Z" fill="#8a6a40"/><circle cx="55" cy="18.5" r="1.8" fill="#4f8a3c"/><circle cx="65" cy="18.5" r="1.8" fill="#4f8a3c"/><circle cx="60" cy="17" r="2" fill="#4f8a3c"/><path d="M54 27 L66 27" stroke="#c9a84a" stroke-width="1"/>`,
];
const GLASSES = [
  () => '',
  // round wire glasses: rims, a bridge, arms to the ears, a glint
  () => `<path d="M45 44 L37 42 M75 44 L83 42" stroke="#2b2620" stroke-width="1.4"/><circle cx="51" cy="44" r="6" fill="rgba(255,255,255,.18)" stroke="#2b2620" stroke-width="1.8"/><circle cx="69" cy="44" r="6" fill="rgba(255,255,255,.18)" stroke="#2b2620" stroke-width="1.8"/><path d="M57 44 Q60 41.5 63 44" stroke="#2b2620" stroke-width="1.8" fill="none"/><path d="M47.5 42 Q49 40 51.5 40 M65.5 42 Q67 40 69.5 40" stroke="#fff" stroke-width="1.1" fill="none" stroke-linecap="round"/>`,
  // sunglasses: dark lenses with a gradient sheen and a glint
  () => `<path d="M43 42 L37 41 M77 42 L83 41" stroke="#1a1a1e" stroke-width="1.8"/><rect x="43" y="39" width="15" height="10" rx="4" fill="#1a1a1e"/><rect x="62" y="39" width="15" height="10" rx="4" fill="#1a1a1e"/><rect x="44" y="44" width="13" height="4" rx="2" fill="rgba(90,120,160,.45)"/><rect x="63" y="44" width="13" height="4" rx="2" fill="rgba(90,120,160,.45)"/><path d="M58 42.5 Q60 41 62 42.5" stroke="#1a1a1e" stroke-width="2" fill="none"/><rect x="45" y="40.5" width="5" height="2" rx="1" fill="rgba(255,255,255,.5)"/><rect x="64" y="40.5" width="5" height="2" rx="1" fill="rgba(255,255,255,.5)"/>`,
  // creek goggles: a strap round the head, thick rims, a bubble in each lens
  () => `<rect x="35" y="40" width="50" height="5" rx="1" fill="#2f6a74"/>${stitch('M36 42.5 L84 42.5', 'rgba(255,255,255,.4)')}<circle cx="50" cy="44" r="8" fill="rgba(170,225,235,.55)" stroke="#2f6a74" stroke-width="3"/><circle cx="70" cy="44" r="8" fill="rgba(170,225,235,.55)" stroke="#2f6a74" stroke-width="3"/><path d="M57.5 45 Q60 43 62.5 45" stroke="#2f6a74" stroke-width="2.4" fill="none"/><path d="M45.5 41 Q47 39 50 39 M65.5 41 Q67 39 70 39" stroke="#fff" stroke-width="1.3" fill="none" stroke-linecap="round"/><circle cx="53" cy="47" r="1.1" fill="rgba(255,255,255,.8)"/><circle cx="73" cy="47" r="1.1" fill="rgba(255,255,255,.8)"/>`,
];
const HOLD = [
  // catching cup: clear plastic with a rim, ridges and a shine
  () => `<path d="M13 114 L27 114 L24.5 135 Q20 138 15.5 135Z" fill="rgba(210,230,230,.7)" stroke="#8aa0a0" stroke-width="1.2"/><ellipse cx="20" cy="114" rx="7" ry="2" fill="rgba(240,250,250,.8)" stroke="#8aa0a0" stroke-width="1.1"/><path d="M15 120 L25.5 120 M15.5 126 L25 126" stroke="rgba(120,150,150,.5)" stroke-width=".8"/><path d="M16 117 L17.5 133" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".8"/>`,
  // creek net: wooden handle with grain, a metal hoop, a mesh bag
  () => `<path d="M26 116 L10 60" stroke="#8a6a40" stroke-width="3.4" stroke-linecap="round"/><path d="M24 109 L19 92" stroke="#6b4a2a" stroke-width="1" stroke-linecap="round"/><path d="M1 54 Q8 78 17 54" fill="rgba(240,235,215,.28)" stroke="rgba(232,220,192,.8)" stroke-width="1.2"/><path d="M4 57 L12 70 M8 55 L15 64 M14 56 L6 68 M17 57 L9 73" stroke="rgba(232,220,192,.6)" stroke-width=".7"/><ellipse cx="9" cy="52" rx="11" ry="8" fill="rgba(240,235,215,.2)" stroke="#c9c0a8" stroke-width="2.4"/><ellipse cx="9" cy="52" rx="11" ry="8" fill="none" stroke="#fff" stroke-width=".7" stroke-dasharray="6 30"/>`,
  // magnifying glass: a banded handle, a brass ring, a glinting lens
  () => `<path d="M26 116 L17 101" stroke="#6b4a2a" stroke-width="4.8" stroke-linecap="round"/><path d="M23.4 111.5 L25 110.6 M21.6 108.4 L23.2 107.5" stroke="#d8b25a" stroke-width="1.4"/><circle cx="13" cy="93" r="10" fill="rgba(200,235,245,.55)" stroke="#a8842c" stroke-width="3"/><circle cx="13" cy="93" r="11.4" fill="none" stroke="#6b4a10" stroke-width=".8"/><path d="M7.5 89 Q10 85.5 15 85.5" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="18" cy="97" r="1.2" fill="#fff" opacity=".7"/>`,
  // field notebook: red cover, an elastic band, lined pages, a pencil
  () => `<g transform="rotate(-8 17 117)"><rect x="9" y="106" width="17" height="22" rx="2" fill="#a8452e"/><rect x="12" y="109" width="12" height="16" rx="1" fill="#f2efe6"/><path d="M14 113 L22 113 M14 116.5 L22 116.5 M14 120 L20 120" stroke="#8a8070" stroke-width="1"/><path d="M14 123 Q16 121 18 123" stroke="#4f8a3c" stroke-width="1" fill="none"/><rect x="22.5" y="106" width="1.6" height="22" fill="#2b2620"/><rect x="6" y="104" width="3" height="20" rx="1" fill="#e0b23c"/><path d="M6 104 L7.5 100 L9 104Z" fill="#2b2620"/></g>`,
  // flashlight: a ridged body, a head, a soft beam
  () => `<path d="M10 96 L31 96 L39 76 L2 76Z" fill="rgba(255,240,150,.4)"/><rect x="16" y="104" width="9" height="24" rx="3" fill="#33302a"/><path d="M16 110 L25 110 M16 113 L25 113 M16 116 L25 116" stroke="rgba(255,255,255,.2)" stroke-width="1"/><rect x="18.5" y="119" width="4" height="4" rx="1" fill="#a8452e"/><path d="M13 104 L28 104 L31 96 L10 96Z" fill="#5a5448"/><path d="M11 96 L30 96" stroke="#fff6b0" stroke-width="2"/><rect x="17" y="105" width="2" height="22" rx="1" fill="${HI}"/>`,
];
/* the pack on his back (drawn behind him) and its straps (drawn over the vest) */
const backPack = (body, flap, extra = '') => `<g class="g-backpack"><rect x="27" y="62" width="66" height="54" rx="13" fill="${body}"/><rect x="74" y="62" width="19" height="54" rx="10" fill="${SH}"/><rect x="88" y="78" width="9" height="22" rx="4" fill="${flap}"/><rect x="23" y="78" width="9" height="22" rx="4" fill="${flap}"/>${stitch('M25 82 L25 96', ST)}${stitch('M95 82 L95 96', ST)}${extra}</g>`;
const straps = c => `<g class="g-straps"><path d="M44 66 L39 106 M76 66 L81 106" stroke="${c}" stroke-width="3.6" stroke-linecap="round"/><rect x="38.5" y="88" width="5" height="4" rx="1" fill="#c9a84a"/><rect x="77.5" y="88" width="5" height="4" rx="1" fill="#c9a84a"/></g>`;
const PACKS = [
  () => '',
  // satchel: a stitched strap across him, a leather bag with a flap and buckle
  () => `<path d="M38 66 L84 108" stroke="#6b4a2a" stroke-width="4"/>${stitch('M39 65 L85 107', 'rgba(255,255,255,.35)', .7)}<rect x="77" y="100" width="22" height="19" rx="4" fill="#8a6a40"/><rect x="90" y="100" width="9" height="19" rx="3" fill="${SH}"/><path d="M77 104 Q77 100 81 100 L95 100 Q99 100 99 104 L99 109 Q88 112 77 109Z" fill="#6b4a2a"/>${stitch('M79 108 Q88 110.5 97 108', 'rgba(255,255,255,.4)', .7)}<rect x="86" y="108" width="4" height="5" rx="1" fill="#d8b25a"/>`,
  // explorer pack: a big pack with a rolled mat on top and side pockets
  () => backPack('#7a5a34', '#6b4a2a', `<rect x="30" y="52" width="60" height="12" rx="6" fill="#3f6a8a"/><path d="M42 52 L42 64 M78 52 L78 64" stroke="#5a3e24" stroke-width="2.4"/><path d="M34 55 Q60 52 86 55" stroke="${HI}" stroke-width="1.4" fill="none"/>`),
  // canopy pack: a green pack with a mesh pocket and a leaf patch
  () => backPack('#4f7a3c', '#3d6a2c', `<rect x="34" y="56" width="52" height="10" rx="5" fill="#3d6a2c"/><path d="M36 58 Q60 55 84 58" stroke="${HI}" stroke-width="1.2" fill="none"/><circle cx="31" cy="76" r="2.6" fill="none" stroke="#c9a84a" stroke-width="1.4"/>`),
];
const PETS = [
  () => '',
  // trail pup: a floppy ear, a red collar with a tag, a patch on his back
  () => `<ellipse cx="22" cy="40" rx="18" ry="4" fill="rgba(0,0,0,.25)"/><path d="M8 22 Q2 14 6 10" stroke="#a8742c" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="20" cy="27" rx="13" ry="9" fill="#c08a4a"/><ellipse cx="16" cy="24" rx="6" ry="4" fill="#9a6a34"/><ellipse cx="20" cy="31" rx="10" ry="4" fill="rgba(255,240,220,.25)"/><rect x="10" y="30" width="5" height="10" rx="2" fill="#a8742c"/><rect x="25" y="30" width="5" height="10" rx="2" fill="#a8742c"/><rect x="9" y="37.5" width="6" height="2.5" rx="1.2" fill="#e8c890"/><rect x="24" y="37.5" width="6" height="2.5" rx="1.2" fill="#e8c890"/><circle cx="33" cy="18" r="9" fill="#c08a4a"/><ellipse cx="38" cy="21" rx="5" ry="4" fill="#e8c890"/><circle cx="42" cy="20" r="2" fill="#241a12"/><circle cx="42.6" cy="19.4" r=".6" fill="#fff"/><circle cx="34" cy="16" r="1.7" fill="#241a12"/><circle cx="34.5" cy="15.5" r=".5" fill="#fff"/><path d="M28 11 Q24 18 29 22 Q31 14 28 11Z" fill="#7a5028"/><path d="M38 24 Q40 25.5 42 24" stroke="#7a3a2a" stroke-width="1" fill="none"/><path d="M26 21 Q30 27 36 26" stroke="#a8452e" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="31" cy="27" r="1.6" fill="#e0b23c"/>`,
  // tree frog: toe pads, a pale belly, gold eyes with slit pupils
  () => `<ellipse cx="22" cy="40" rx="15" ry="3.5" fill="rgba(0,0,0,.25)"/><path d="M8 36 Q2 30 6 26 M36 36 Q42 30 38 26" stroke="#3f8a3a" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="6" cy="26" r="2" fill="#6ab85a"/><circle cx="38" cy="26" r="2" fill="#6ab85a"/><ellipse cx="22" cy="30" rx="13" ry="9" fill="#4fa84a"/><ellipse cx="22" cy="34" rx="9" ry="4.5" fill="#cfe6a8"/><path d="M12 27 Q22 23 32 27" stroke="rgba(255,255,255,.3)" stroke-width="1.5" fill="none"/><circle cx="15" cy="21" r="5.5" fill="#4fa84a"/><circle cx="29" cy="21" r="5.5" fill="#4fa84a"/><circle cx="15" cy="21" r="3.2" fill="#f6e070"/><circle cx="29" cy="21" r="3.2" fill="#f6e070"/><ellipse cx="15" cy="21" rx="2" ry=".9" fill="#1a1a1a"/><ellipse cx="29" cy="21" rx="2" ry=".9" fill="#1a1a1a"/><path d="M15 31 Q22 34 29 31" stroke="#2f6a2a" stroke-width="1.3" fill="none"/><circle cx="12" cy="40" r="1.8" fill="#6ab85a"/><circle cx="32" cy="40" r="1.8" fill="#6ab85a"/>`,
  // box turtle: a domed shell in plates, each with a gold mark
  () => `<ellipse cx="22" cy="40" rx="18" ry="4" fill="rgba(0,0,0,.25)"/><rect x="8" y="30" width="6" height="9" rx="3" fill="#8a7a4a"/><rect x="28" y="30" width="6" height="9" rx="3" fill="#8a7a4a"/><circle cx="38" cy="29" r="6" fill="#8a7a4a"/><path d="M36 32 Q39 33 42 31" stroke="#5a4a2a" stroke-width=".9" fill="none"/><circle cx="40" cy="27" r="1.4" fill="#241a12"/><circle cx="40.4" cy="26.6" r=".45" fill="#fff"/><path d="M4 32 Q6 12 21 12 Q36 12 37 32Z" fill="#6b4a22"/><path d="M4 32 L37 32" stroke="#4a3216" stroke-width="2"/><path d="M13 14 L15 31 M28 14 L27 31 M5 24 L36 24" stroke="#4a3216" stroke-width="1" fill="none"/>${[[12, 22], [21, 18], [30, 22], [10, 28.5], [21, 28], [31, 28.5]].map(([x, y]) => `<path d="M${x - 3} ${y} L${x} ${y - 3} L${x + 3} ${y} L${x} ${y + 3}Z" fill="#e0b23c"/>`).join('')}<path d="M10 16 Q16 13 22 13" stroke="${HI}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`,
  // lemur plush: a grey ring-tailed lemur toy, black-and-white tail, white face, dark eye patches, stitched seams
  () => `<ellipse cx="22" cy="40" rx="17" ry="3.5" fill="rgba(0,0,0,.25)"/><path d="M8 34 Q-1 26 3 14 Q6 4 13 6" stroke="#f2efe6" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M8 34 Q-1 26 3 14 Q6 4 13 6" stroke="#2b2620" stroke-width="5" fill="none" stroke-dasharray="3.6 3.6" stroke-linecap="butt"/><ellipse cx="20" cy="31" rx="11" ry="8.5" fill="#9a958c"/><ellipse cx="21" cy="34" rx="6.5" ry="4.5" fill="#e8e4da"/>${stitch('M20 23 L20 39', 'rgba(255,255,255,.5)', .6)}<rect x="11" y="35" width="5" height="5" rx="2.5" fill="#7a756c"/><rect x="24" y="35" width="5" height="5" rx="2.5" fill="#7a756c"/><circle cx="33" cy="19" r="9" fill="#e8e4da"/><path d="M24.5 15 L23 9 L28.5 12Z M41.5 15 L43 9 L37.5 12Z" fill="#2b2620"/><ellipse cx="29.5" cy="19" rx="3.2" ry="3.6" fill="#2b2620"/><ellipse cx="36.5" cy="19" rx="3.2" ry="3.6" fill="#2b2620"/><circle cx="29.5" cy="19" r="1.7" fill="#f0a830"/><circle cx="36.5" cy="19" r="1.7" fill="#f0a830"/><circle cx="29.5" cy="19" r=".7" fill="#1a1a1a"/><circle cx="36.5" cy="19" r=".7" fill="#1a1a1a"/><path d="M31 24.5 L33 26.5 L35 24.5Z" fill="#2b2620"/><path d="M33 26.5 L33 28" stroke="#2b2620" stroke-width=".8"/>`,
];
/** one held thing on its own, in his hand: the dress-up pictures for Holding */
export const holdSvg = (i, look = {}, size = 66) => { const sk = C.skin[(look.skin ?? 2) % C.skin.length];
  return `<svg class="avatar near" width="${(size * 46 / 100).toFixed(1)}" height="${size}" viewBox="-4 42 46 100" aria-hidden="true"><rect x="20" y="36" width="14" height="58" rx="7" fill="#e8dcc0"/><rect x="28" y="38" width="6" height="54" rx="3" fill="${SH}"/><rect x="22" y="92" width="10" height="18" rx="5" fill="${sk}"/><rect x="19" y="87" width="16" height="8" rx="4" fill="#d6c7a2"/><path d="M20 91 L34 91" stroke="${SH}" stroke-width="1"/><circle cx="27" cy="112" r="7" fill="${sk}"/>${(HOLD[i] || HOLD[0])()}</svg>`; };
export const petSvg = (pet, size = 46) => pet ? `<svg class="pet" width="${size}" height="${size * 44 / 46}" viewBox="0 0 46 44" aria-hidden="true">${(PETS[pet] || PETS[0])()}</svg>` : '';

/* ---------- gear he has earned, drawn on him ---------- */
/** what the explorer carries, from the save; nothing here is stored or chosen */
export function gearOn(st = S) {
  const K = kit(st), has = id => K.some(k => k.id === id && k.have);
  return { hands: gearLevel('hands', st), net: has('waders') || has('dipnet') || has('tideboots') || has('marshboots') ? gearLevel('net', st) : -1,
    rod: has('rod') || has('riverrod') || has('dockrod') || has('creekrod') ? gearLevel('rod', st) : -1, waders: has('waders'), pack: has('pack') };
}
const GLOVES = [
  null,
  ['#b98a52', '#9a6e3c', '#e8c890'],          // field gloves: tan leather, a darker cuff
  ['#3f6a4a', '#e0b23c', '#6a9a6a'],          // pro gloves: green, a gold cuff, padded knuckles
];
const glove = (x, lv) => { const [c, cuff, pad] = GLOVES[lv];
  return `<rect x="${x - 7}" y="102.5" width="14" height="6.5" rx="2" fill="${cuff}"/><circle cx="${x}" cy="112" r="7.4" fill="${c}"/><path d="M${x + 1} 112 A7.4 7.4 0 0 1 ${x} 119.4 A7.4 7.4 0 0 0 ${x + 7.4} 112Z" fill="${SH}"/><path d="M${x - 3} 116 L${x - 3} 118.5 M${x} 116.5 L${x} 119 M${x + 3} 116 L${x + 3} 118.5" stroke="${SH2}" stroke-width=".9"/>${lv > 1 ? `<rect x="${x - 4.5}" y="108" width="9" height="3.4" rx="1.7" fill="${pad}"/>` : stitch(`M${x - 6} 105.7 L${x + 6} 105.7`, 'rgba(255,255,255,.45)', .7)}`; };
/* a fishing rod (by level) and a dip net (by level), only on the trail: in his hand when the moment needs it */
const RODS = [['#8a6a40', '#c9a878', ''], ['#3f6a4a', '#c9a878', '#5a5448'], ['#2f4a6a', '#e0b23c', '#c9a84a']];
const rodSvg = lv => { const [c, grip, reel] = RODS[lv], tip = lv > 1 ? [2, 20] : [5, 34];
  return `<g class="g-rod g-rod${lv}"><path d="M27 118 L${tip[0]} ${tip[1]}" stroke="${c}" stroke-width="${lv > 1 ? 2.8 : 2.4}" stroke-linecap="round"/><path d="M27 118 L22.5 100" stroke="${grip}" stroke-width="4" stroke-linecap="round"/>${reel ? `<circle cx="21" cy="104" r="3.6" fill="${reel}" stroke="${SH2}" stroke-width=".8"/><circle cx="21" cy="104" r="1.2" fill="${HI}"/>` : ''}${[.35, .6, .82].map(f => { const x = 27 + (tip[0] - 27) * f, y = 118 + (tip[1] - 118) * f; return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.1" fill="none" stroke="${lv > 1 ? '#e0b23c' : '#d8d0b8'}" stroke-width=".8"/>`; }).join('')}<path d="M${tip[0]} ${tip[1]} Q${tip[0] - 4} ${tip[1] + 30} ${tip[0] - 1} ${tip[1] + 44}" stroke="rgba(255,255,255,.75)" stroke-width=".7" fill="none"/><circle cx="${tip[0] - 1}" cy="${tip[1] + 46}" r="2.6" fill="#f2efe6"/><path d="M${tip[0] - 3.6} ${tip[1] + 46} A2.6 2.6 0 0 1 ${tip[0] + 1.6} ${tip[1] + 46}Z" fill="#c8402e"/></g>`; };
const NETS = [[11, 8, 60, 52], [14, 9.5, 58, 48], [13, 9, 40, 30]];
const netSvg = lv => { const [rx, ry, hy, cy] = NETS[lv], cx = lv > 1 ? 12 : 9;
  return `<g class="g-net g-net${lv}"><path d="M26 118 L${cx + 1} ${cy + ry - 1}" stroke="${lv > 1 ? '#6b4a2a' : '#8a6a40'}" stroke-width="${lv > 1 ? 3.6 : 3.2}" stroke-linecap="round"/><path d="M${cx - rx + 1} ${cy + 2} Q${cx} ${cy + ry + 20 + lv * 3} ${cx + rx - 1} ${cy + 2}" fill="rgba(240,235,215,.28)" stroke="rgba(232,220,192,.85)" stroke-width="1.2"/><path d="M${cx - rx + 4} ${cy + 5} L${cx + 3} ${cy + 18} M${cx + rx - 4} ${cy + 5} L${cx - 3} ${cy + 18} M${cx} ${cy + 4} L${cx} ${cy + 20}" stroke="rgba(232,220,192,.6)" stroke-width=".7"/><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="rgba(240,235,215,.15)" stroke="${lv ? '#d8d0b8' : '#c9c0a8'}" stroke-width="${lv ? 2.8 : 2.4}"/>${lv > 1 ? `<path d="M23 108 L20.5 98" stroke="#c9a84a" stroke-width="4.4" stroke-linecap="round"/>` : ''}</g>`; };

/* ---------- the explorer ---------- */
const leg = (dx, trousers) => `<rect x="${41 + dx}" y="106" width="15" height="46" rx="4.5" fill="${trousers}"/><rect x="${51 + dx}" y="106" width="5" height="46" rx="2.5" fill="${SH}"/><ellipse cx="${48.5 + dx}" cy="131" rx="5.5" ry="4.3" fill="${SH}"/>${stitch(`M${43.5 + dx} 131 a5 3.8 0 0 1 10 0`, 'rgba(255,255,255,.35)', .7)}<path d="M${47 + dx} 110 L${47.5 + dx} 125" stroke="rgba(0,0,0,.12)" stroke-width=".8"/>`;
const boot = dx => `<rect x="${40 + dx}" y="139" width="17" height="17" rx="4.5" fill="#5a4630"/><rect x="${51 + dx}" y="139" width="6" height="17" rx="3" fill="${SH}"/><rect x="${36 + dx}" y="151" width="22" height="9" rx="4.5" fill="#5a4630"/><rect x="${35.5 + dx}" y="157" width="23" height="4.5" rx="2" fill="#2e2318"/><path d="M${44 + dx} 142 L${53 + dx} 146 M${53 + dx} 142 L${44 + dx} 146 M${44 + dx} 146.5 L${53 + dx} 150.5 M${53 + dx} 146.5 L${44 + dx} 150.5" stroke="#e8dcc0" stroke-width="1" stroke-linecap="round"/><path d="M${38 + dx} 154 Q${40 + dx} 152 ${44 + dx} 152" stroke="${HI}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
const waderLegs = cls => `<g class="${cls}"><rect x="39" y="104" width="18" height="50" rx="5" fill="#4a6a4a"/><rect x="63" y="104" width="18" height="50" rx="5" fill="#4a6a4a"/><rect x="51" y="104" width="6" height="50" rx="3" fill="${SH}"/><rect x="75" y="104" width="6" height="50" rx="3" fill="${SH}"/><path d="M44 129 Q48 132 52 129 M67 129 Q71 132 75 129" stroke="${SH2}" stroke-width="1" fill="none"/><rect x="46" y="96" width="28" height="22" rx="4" fill="#4a6a4a"/><path d="M55 96 L53 66 M65 96 L67 66" stroke="#3d5a3d" stroke-width="3"/><rect x="53" y="94" width="4" height="3.5" rx="1" fill="#c9a84a"/><rect x="63" y="94" width="4" height="3.5" rx="1" fill="#c9a84a"/><rect x="35.5" y="148" width="23" height="13" rx="5" fill="#34503a"/><rect x="61.5" y="148" width="23" height="13" rx="5" fill="#34503a"/><rect x="35.5" y="157.5" width="23" height="4" rx="2" fill="#1f2e22"/><rect x="61.5" y="157.5" width="23" height="4" rx="2" fill="#1f2e22"/><path d="M42 108 L42 140 M66 108 L66 140" stroke="${HI}" stroke-width="1.4" stroke-linecap="round"/></g>`;
const arm = (x, sk, vs) => `<rect x="${x - 7}" y="68" width="14" height="28" rx="7" fill="#e8dcc0"/><rect x="${x + 1}" y="70" width="6" height="24" rx="3" fill="${SH}"/><rect x="${x - 5}" y="93" width="10" height="16" rx="5" fill="${sk}"/><rect x="${x - 8}" y="88" width="16" height="8" rx="4" fill="#d6c7a2"/><path d="M${x - 7} 91.5 L${x + 7} 91.5" stroke="${SH}" stroke-width="1"/><circle cx="${x}" cy="112" r="7" fill="${sk}"/><path d="M${x + 1} 112 A7 7 0 0 1 ${x} 119 A7 7 0 0 0 ${x + 7} 112Z" fill="${SH}"/>`;

/** the explorer, wearing what they have chosen and earned, and carrying the gear they have.
    trail: drawn for the trail, where the creek shows the waders and the tool of the moment shows in his hand.
    gear: false draws only what he chose (the dress-up pictures). view: [x, y, w, h] to show part of him close up. */
export function avatar(look = {}, st = S, size = 180, { pet = false, head = false, trail = false, gear = true, view = null } = {}) {
  const L = worn({ skin: 2, hair: 0, vest: 0, hat: 0, hatStyle: 0, hairStyle: 0, glasses: 0, hold: 0, pack: 0, pet: 0, ...look }, st);
  const sk = C.skin[L.skin % C.skin.length], hr = C.hair[L.hair % C.hair.length], vs = C.vest[L.vest % C.vest.length], ht = C.hat[L.hat % C.hat.length];
  const H = head ? 88 : 178, W = head ? 88 : 120, w = size * W / H;
  const faceHtml = `<g class="g-head"><rect x="54" y="58" width="12" height="12" rx="3" fill="${sk}"/><rect x="54" y="60" width="12" height="4" fill="${SH}"/>
  <circle cx="36" cy="45" r="5.2" fill="${sk}"/><circle cx="84" cy="45" r="5.2" fill="${sk}"/><path d="M34.5 43 Q37 45 35 48 M85.5 43 Q83 45 85 48" stroke="${SH2}" stroke-width="1" fill="none"/>
  <circle cx="60" cy="42" r="24" fill="${sk}"/><path d="M70 20 A24 24 0 0 1 70 64 A27 27 0 0 0 70 20Z" fill="rgba(0,0,0,.08)"/>
  ${(HAIR_FRONT[L.hairStyle] || HAIR_FRONT[0])(hr)}
  <ellipse cx="47" cy="52" rx="4.6" ry="3" fill="#e8706a" opacity=".32"/><ellipse cx="73" cy="52" rx="4.6" ry="3" fill="#e8706a" opacity=".32"/>
  <path d="M46.5 37.5 Q51 34.5 55.5 36.5 M64.5 36.5 Q69 34.5 73.5 37.5" stroke="${hr}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
  <circle cx="51" cy="44" r="2.8" fill="#241a12"/><circle cx="69" cy="44" r="2.8" fill="#241a12"/><circle cx="52" cy="43" r=".95" fill="#fff"/><circle cx="70" cy="43" r=".95" fill="#fff"/>
  <path d="M60 46 Q62.5 49.5 59 50.5" stroke="rgba(0,0,0,.25)" stroke-width="1.4" fill="none" stroke-linecap="round"/>
  <path d="M51 54 Q60 61.5 69 54" fill="none" stroke="#7a3a2a" stroke-width="2.2" stroke-linecap="round"/><path d="M55 57 Q60 59.5 65 57" stroke="rgba(255,255,255,.35)" stroke-width="1" fill="none"/>
  ${(GLASSES[L.glasses] || GLASSES[0])()}
  ${(HATS[L.hatStyle] || HATS[0])(ht)}</g>`;
  if (head) {
    const svg = `<svg class="avatar head" width="${w.toFixed(1)}" height="${size}" viewBox="16 -14 88 88" aria-hidden="true">${(HAIR_BACK[L.hairStyle] || HAIR_BACK[0])(hr)}<rect x="34" y="66" width="52" height="30" rx="14" fill="#e8dcc0"/><path d="M34 80 Q34 66 48 66 L53 66 L53 96 L34 96Z M86 80 Q86 66 72 66 L67 66 L67 96 L86 96Z" fill="${vs}"/>${faceHtml}</svg>`;
    return svg;
  }
  const G = gear ? gearOn(st) : { hands: 0, net: -1, rod: -1, waders: false, pack: false };
  const backPk = L.pack === 2 || L.pack === 3 ? L.pack : G.pack ? 2 : 0;   // the explorer pack he has earned rides on his back unless he chose another back pack
  const pins = Math.min(3, SPECIES.filter(s => mastered(s, st)).length);
  const merits = gear ? MERITS.filter(m => meets(m.earn, st)).reverse().slice(0, 6) : [];   // newest first, like the pins on a trainer card
  const wadersMenu = G.waders && !trail;
  const hand = x => G.hands ? `<g class="g-gloves g-gloves${G.hands}">${glove(x, G.hands)}</g>` : '';
  const body = `<svg class="avatar${view ? ' near' : ''}" width="${(view ? size * view[2] / view[3] : w).toFixed(1)}" height="${size}" viewBox="${view ? view.join(' ') : '0 -14 120 178'}" aria-hidden="true">
  ${(HAIR_BACK[L.hairStyle] || HAIR_BACK[0])(hr)}
  ${backPk ? PACKS[backPk]() : ''}
  <g class="g-legs">${leg(0, '#4a5a6b')}${leg(23, '#4a5a6b')}<g class="g-boots">${boot(0)}${boot(23)}</g></g>
  ${trail ? `<g class="g-sit">${[0, 23].map(dx => `<rect x="${39 + dx}" y="108" width="19" height="26" rx="8" fill="#4a5a6b"/><rect x="${52 + dx}" y="110" width="6" height="22" rx="3" fill="${SH}"/><ellipse cx="${48.5 + dx}" cy="114" rx="7" ry="4" fill="#6a7a8b" opacity=".6"/>`).join('')}<g transform="translate(0 -18)">${boot(0)}${boot(23)}</g></g>` : ''}
  <rect x="34" y="66" width="52" height="54" rx="14" fill="#e8dcc0"/><path d="M60 70 L60 112" stroke="rgba(0,0,0,.15)" stroke-width="1"/><circle cx="60" cy="80" r="1.3" fill="#b8a888"/><circle cx="60" cy="91" r="1.3" fill="#b8a888"/><circle cx="60" cy="102" r="1.3" fill="#b8a888"/>
  ${wadersMenu ? waderLegs('g-waders') : trail && G.waders ? waderLegs('g-waders g-wet') : ''}
  <g class="g-vest"><path d="M34 80 Q34 66 48 66 L53 66 L53 120 L34 120Z M86 80 Q86 66 72 66 L67 66 L67 120 L86 120Z" fill="${vs}"/>
  <path d="M67 66 L72 66 Q86 66 86 80 L86 120 L67 120Z" fill="rgba(0,0,0,.1)"/><path d="M49 66 L53 66 L53 120 L50 120Z M67 66 L71 66 L70 120 L67 120Z" fill="${SH}"/>
  ${stitch('M37 81 Q37 69 48 69 L50 69 L50 117 L37 117Z')}${stitch('M83 81 Q83 69 72 69 L70 69 L70 117 L83 117Z')}
  <rect x="38" y="79" width="11" height="9" rx="1.5" fill="${SH}"/><rect x="37.5" y="77.5" width="12" height="4.5" rx="1.5" fill="${vs}" stroke="${SH2}" stroke-width=".7"/><circle cx="43.5" cy="80.5" r="1" fill="#d8c890"/>
  <rect x="37" y="97" width="12" height="11" rx="1.5" fill="${SH}"/><rect x="36.5" y="95.5" width="13" height="4.5" rx="1.5" fill="${vs}" stroke="${SH2}" stroke-width=".7"/>
  <rect x="71" y="97" width="12" height="11" rx="1.5" fill="${SH}"/><rect x="70.5" y="95.5" width="13" height="4.5" rx="1.5" fill="${vs}" stroke="${SH2}" stroke-width=".7"/>
  <path d="M38 67 Q42 70 45 66" stroke="${HI}" stroke-width="1.6" fill="none" stroke-linecap="round"/></g>
  <path d="M51 63 L60 72 L55 77Z M69 63 L60 72 L65 77Z" fill="#f4ead2" stroke="rgba(0,0,0,.18)" stroke-width=".8" stroke-linejoin="round"/>
  <g class="g-belt"><rect x="34" y="110" width="52" height="6" fill="#5a3e24"/><path d="M34 111 L86 111" stroke="${HI}" stroke-width=".7"/><rect x="56" y="109" width="8" height="8" rx="1.2" fill="none" stroke="#d8b25a" stroke-width="1.7"/><path d="M58 113 L62 113" stroke="#d8b25a" stroke-width="1.2"/>
  <rect x="36" y="113" width="10" height="11" rx="2" fill="#7a5a34"/><path d="M36 115.5 Q36 113 38.5 113 L43.5 113 Q46 113 46 115.5 L46 118 Q41 119.5 36 118Z" fill="#5a3e24"/><circle cx="41" cy="118" r=".9" fill="#d8b25a"/></g>
  ${backPk ? straps(backPk === 3 ? '#3d6a2c' : '#5a3e24') : ''}
  ${pins ? `<g class="g-mastered">${[...Array(pins)].map((_, i) => `<circle cx="${40.5 + i * 3.6}" cy="74.5" r="1.4" fill="#e0b23c" stroke="#8a6a20" stroke-width=".5"/>`).join('')}</g>` : ''}
  ${merits.length ? `<g class="g-pins">${merits.map((m, i) => { const x = 72.5 + (i % 2) * 6.8, y = 74 + Math.floor(i / 2) * 7;
    return `<g class="g-pin" data-merit="${m.id}"><circle cx="${x}" cy="${y}" r="3" fill="${m.color}" stroke="#f2e7c0" stroke-width=".9"/><circle cx="${x - .9}" cy="${y - .9}" r=".9" fill="${HI}"/></g>`; }).join('')}</g>` : ''}
  ${L.pack === 1 ? `<g class="g-satchel">${PACKS[1]()}</g>` : ''}
  ${arm(27, sk, vs)}${arm(93, sk, vs)}${hand(27)}${hand(93)}
  <g class="g-hold">${(HOLD[L.hold] || HOLD[0])()}</g>
  ${trail && G.net >= 0 ? netSvg(G.net) : ''}${trail && G.rod >= 0 ? rodSvg(G.rod) : ''}
  ${trail ? `<path class="g-water" d="M24 148 Q42 144 60 148 Q78 152 96 148 L96 166 L24 166Z" fill="rgba(140,200,215,.5)"/><path class="g-water" d="M26 148 Q42 144 60 148 Q78 152 94 148" stroke="rgba(235,248,248,.8)" stroke-width="1.4" fill="none"/>` : ''}
  ${faceHtml}
  </svg>`;
  return pet && L.pet ? `<span class="withpet">${body}${petSvg(L.pet, size * .3)}</span>` : body;
}
export const wornPet = (look, st = S) => worn(look, st).pet || 0;

/* ---------- dressing up ---------- */
/** markup for every row of choices; locked items show how to earn them */
export function dressRows(look, st = S) {
  const rows = SLOTS.map(slot => {
    const opts = WARDROBE[slot];
    return `<div class="drow"><div class="dlab">${ROW_NAMES[slot]}</div><div class="dopts">${opts.map((o, i) => {
      const ok = earned(slot, i, st), on = (look[slot] || 0) === i;
      const headOnly = slot === 'hatStyle' || slot === 'hairStyle' || slot === 'glasses';
      const preview = slot === 'pet' ? (i ? petSvg(i, 44) : '<span class="dnone">none</span>') : slot === 'hold' ? holdSvg(i, look) : avatar({ ...look, ...(slot === 'hairStyle' ? { hatStyle: 2 } : {}), [slot]: i, pet: 0 }, Object.assign({}, st, { __all: true }), headOnly ? 58 : 66, { head: headOnly, gear: false });
      return `<button class="dopt${on ? ' on' : ''}${ok ? '' : ' locked'}" data-slot="${slot}" data-i="${i}" aria-label="${esc(o.name)}${ok ? '' : ', locked'}">${ok ? preview : `<span class="dlock">${preview}</span><svg class="lk" width="18" height="18" viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="2" fill="#2b2620"/><path d="M8 10 V7 a4 4 0 0 1 8 0 V10" fill="none" stroke="#2b2620" stroke-width="2.4"/></svg>`}<i>${esc(o.name)}</i></button>`; }).join('')}</div></div>`; }).join('');
  const colours = COLOR_ROWS.map(([k, label]) => `<div class="drow"><div class="dlab">${label}</div><div class="dopts dcols">${C[k].map((c, i) =>
    `<button class="dcol${(look[k] || 0) % C[k].length === i ? ' on' : ''}" data-col="${k}" data-i="${i}" style="background:${c}" aria-label="${label} ${i + 1}"></button>`).join('')}</div></div>`).join('');
  return rows + colours;
}
/** make the rows in `root` change `look`; calls paint() after each change */
export function bindDress(root, look, st, paint) {
  root.querySelectorAll('.dopt').forEach(b => b.onclick = () => {
    const slot = b.dataset.slot, i = +b.dataset.i, o = WARDROBE[slot][i];
    if (!earned(slot, i, st)) { SFX.nope(); const t = `${o.name}. ${o.how}`; const n = root.querySelector('.dhint'); if (n) n.textContent = t; speak(t); return; }
    look[slot] = i; SFX.pop(); paint();
  });
  root.querySelectorAll('.dcol').forEach(b => b.onclick = () => { look[b.dataset.col] = +b.dataset.i; SFX.pop(); paint(); });
}

/* ---------- noticing something new ---------- */
const seenKey = () => 'cc-earned.' + currentId();
const readSeen = () => { try { const v = localStorage.getItem(seenKey()); return v == null ? null : JSON.parse(v); } catch (e) { return []; } };
const writeSeen = v => { try { localStorage.setItem(seenKey(), JSON.stringify(v)); } catch (e) {} };
/** things earned since the explorer last opened the wardrobe */
export const unseen = () => { const seen = readSeen() || []; return earnedKeys().filter(k => !seen.includes(k)); };
export const markSeen = () => writeSeen(earnedKeys());

let announced = null;
const mSeenKey = () => 'cc-merits.' + currentId();
const meritKeys = () => MERITS.filter(m => meets(m.earn)).map(m => 'merit:' + m.id);
export function markMeritsSeen() { try { localStorage.setItem(mSeenKey(), JSON.stringify(meritKeys())); } catch (e) {} checkDot(); }
const unseenMerits = () => { try { const v = JSON.parse(localStorage.getItem(mSeenKey())); return v == null ? [] : meritKeys().filter(k => !v.includes(k)); } catch (e) { return []; } };
function checkDot() {
  document.querySelector('.tab[data-v=me]')?.classList.toggle('new', unseen().length > 0);            // new clothes
  document.querySelector('.tab[data-v=badges]')?.classList.toggle('new', unseenMerits().length > 0);  // new merit badges
}
/* each merit badge pays one anti-venom, once ever: the badges already earned when this arrived pay nothing */
const paidKey = () => 'cc-merit-paid.' + currentId();
function payMerits() {
  let paid = null; try { paid = JSON.parse(localStorage.getItem(paidKey())); } catch (e) {}
  const now = meritKeys(); let n = 0;
  if (Array.isArray(paid)) { const fresh = now.filter(k => !paid.includes(k)); n = fresh.length; if (n) for (let i = 0; i < n; i++) addSupply('antivenom'); else return 0; }
  try { localStorage.setItem(paidKey(), JSON.stringify(now)); } catch (e) { return 0; }
  if (n) introduce('antivenom');
  return n;
}
let mAnnounced = null;
function checkMerits() {
  const paid = payMerits();
  let seen = null; try { seen = JSON.parse(localStorage.getItem(mSeenKey())); } catch (e) {}
  if (seen == null) { markMeritsSeen(); mAnnounced = new Set(meritKeys()); return; }       // first run: nothing to shout about
  if (!mAnnounced) mAnnounced = new Set(seen);
  const fresh = meritKeys().filter(k => !mAnnounced.has(k));
  if (!fresh.length) return;
  fresh.forEach(k => mAnnounced.add(k));
  const m = MERITS.find(x => 'merit:' + x.id === fresh[0]);
  import('./merits.js').then(({ patchSvg }) => showReward(patchSvg(m, 62), `New badge! ${esc(m.name)}`, `${fresh.length > 1 ? `and ${fresh.length - 1} more. ` : ''}${paid ? `+${paid} anti-venom. ` : ''}See it in Badges.`));
}
/* one notice at a time: if two things are earned together, the second waits its turn */
const rewardQueue = [];
function showReward(pic, title, line) {
  rewardQueue.push([pic, title, line]);
  if (rewardQueue.length === 1) nextReward();
}
function nextReward() {
  if (!rewardQueue.length) return;
  const [pic, title, line] = rewardQueue[0];
  let el = $('reward');
  if (!el) { el = document.createElement('div'); el.id = 'reward'; document.body.appendChild(el); }
  el.innerHTML = `${pic}<div><b>${title}</b><span>${line}</span></div>`;
  el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
  SFX.found(); setTimeout(() => SFX.chime(), 260);
  setTimeout(() => { el.classList.remove('on'); setTimeout(() => { rewardQueue.shift(); nextReward(); }, 400); }, 4200);
}
/* a new thing to put on: its own card at the top, with Wear it and Later. It waits for him (up to 20 s)
   and never holds up the notices at the bottom. */
const wearQueue = [];
function offerWear(pic, title, line, wear) {
  wearQueue.push([pic, title, line, wear]);
  if (wearQueue.length === 1) nextWear();
}
function nextWear() {
  if (!wearQueue.length) return;
  const [pic, title, line, wear] = wearQueue[0];
  let el = $('wearit');
  if (!el) { el = document.createElement('div'); el.id = 'wearit'; el.setAttribute('role', 'dialog'); document.body.appendChild(el); }
  el.innerHTML = `<div class="rwpic">${pic}</div><div class="rwtext"><b>${title}</b><span>${line}</span></div><div class="rwbtns"><button id="rw-wear" class="rwgo">Wear it</button><button id="rw-later" class="rwlater">Later</button></div>`;
  el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
  SFX.found(); setTimeout(() => SFX.chime(), 260);
  let gone = false;
  const done = () => { if (gone) return; gone = true; clearTimeout(t); el.classList.remove('on'); setTimeout(() => { wearQueue.shift(); nextWear(); }, 400); };
  const t = setTimeout(done, 20000);
  $('rw-wear').onclick = () => { wear(); SFX.pop(); done(); };
  $('rw-later').onclick = done;
}
/** put one thing on now, and save it */
export function wearNow(slot, i) {
  if (!earned(slot, i)) return false;
  S.profile.look = { ...S.profile.look, [slot]: i }; save();
  const seen = readSeen() || []; if (!seen.includes(`${slot}:${i}`)) writeSeen([...seen, `${slot}:${i}`]);
  checkDot(); dispatchEvent(new Event('cc-look'));
  return true;
}

/** called whenever the collection changes: a small, non-blocking "new!" with the item */
/* a life cycle just completed: say so, once */
function checkCycles() {
  const key = 'cc-cycles.' + currentId(); let seen;
  try { seen = JSON.parse(localStorage.getItem(key)); } catch (e) { seen = null; }
  const done = LIFECYCLES.filter(c => c.stages.length > 1 && c.stages.every(id => S.found[id] && S.found[id].state !== 'spotted')).map(c => c.id);
  if (seen) for (const c of LIFECYCLES.filter(x => done.includes(x.id) && !seen.includes(x.id))) {
    const adult = byId(c.stages[c.stages.length - 1]);
    showReward(adult ? artFit(adult, 62) : '', `Life cycle complete! ${esc(c.name)}`, 'See it in the Field Guide.');
  }
  try { localStorage.setItem(key, JSON.stringify(done)); } catch (e) {}
}
export function checkRewards() {
  if (!currentId()) return;
  checkMerits(); checkCycles(); checkDot();
  dispatchEvent(new Event('cc-worlds-check'));
  if (readSeen() == null) { markSeen(); announced = new Set(earnedKeys()); return; }   // first run: nothing to shout about
  if (!announced) announced = new Set(readSeen());
  const fresh = earnedKeys().filter(k => !announced.has(k));
  checkDot();
  if (!fresh.length) return;
  fresh.forEach(k => announced.add(k));
  const [slot, i] = fresh[0].split(':'), o = WARDROBE[slot][+i];
  const near = slot === 'hatStyle' || slot === 'glasses';
  const pic = slot === 'pet' ? petSvg(+i, 92) : slot === 'hold' ? holdSvg(+i, S.profile.look, 120) : avatar({ ...S.profile.look, [slot]: +i, pet: 0 }, S, near ? 104 : 132, { head: near });
  offerWear(pic, `New! ${esc(o.name)}`, `${fresh.length > 1 ? `and ${fresh.length - 1} more in Dress up. ` : ''}Put it on now?`, () => wearNow(slot, +i));
}

/** the wardrobe sheet */
export function wardrobe(openSheet, closeSheet, after) {
  const look = { ...S.profile.look };
  const fresh = new Set(unseen());
  const paint = () => {
    openSheet(`<h3>Dress up</h3>
     <div class="dprev">${avatar(look, S, 190, { pet: true })}</div>
     <div class="dhint">${fresh.size ? 'New things are marked with a star.' : 'Tap a locked one to hear how to earn it.'}</div>
     <div class="drows">${dressRows(look, S)}</div>
     <div class="btnrow"><button class="ghost" id="d-cancel">Cancel</button><button id="d-ok">Done</button></div>`, { close: true });
    const card = document.getElementById('card');
    card.querySelectorAll('.dopt').forEach(b => { if (fresh.has(`${b.dataset.slot}:${b.dataset.i}`)) b.classList.add('fresh'); });
    bindDress(card, look, S, paint);
    $('d-cancel').onclick = () => { closeSheet(); after && after(); };
    $('d-ok').onclick = () => { S.profile.look = { ...look }; save(); closeSheet(); after && after(); };
  };
  paint(); markSeen();
  checkDot();
}

/** the quick outfit sheet, from his face in the top bar: one row per thing he can swap, only what he has.
    One tap wears it and saves it at once. */
const QROWS = [['hatStyle', 'Hat'], ['glasses', 'Glasses'], ['hold', 'Holding'], ['pack', 'Bag'], ['pet', 'Companion']];
export function quickOutfit({ onMore, onMe } = {}) {
  const fresh = new Set(unseen());
  const pic = (slot, i) => slot === 'pet' ? (i ? petSvg(i, 56) : '<span class="qnone">none</span>') : slot === 'hold' ? holdSvg(i, S.profile.look, 72)
    : slot === 'hatStyle' || slot === 'glasses' ? avatar({ ...S.profile.look, [slot]: i, pet: 0 }, S, 64, { head: true })
    : avatar({ ...S.profile.look, hold: 0, pack: 0, [slot]: i, pet: 0 }, S, 78, { gear: false });
  const rows = () => QROWS.map(([slot, label]) => { const have = WARDROBE[slot].map((o, i) => i).filter(i => earned(slot, i));
    return `<div class="qrow"><div class="qlab">${label}</div><div class="qopts">${have.map(i => `<button class="qopt${(S.profile.look[slot] || 0) === i ? ' on' : ''}${fresh.has(`${slot}:${i}`) ? ' fresh' : ''}" data-slot="${slot}" data-i="${i}" aria-label="${esc(WARDROBE[slot][i].name)}" aria-pressed="${(S.profile.look[slot] || 0) === i}">${pic(slot, i)}<i>${esc(WARDROBE[slot][i].name)}</i></button>`).join('')}</div></div>`; }).join('');
  openSheet(`<div class="quick"><div class="qprev">${avatar(S.profile.look, S, 180, { pet: true })}</div>
    <div class="qrows">${rows()}</div>
    <div class="qend"><button id="q-done" class="qdone">Done</button>
    <div class="qlinks"><button class="qquiet" id="q-more">More: dress up</button><button class="qquiet" id="q-me">Me &amp; grown-ups</button></div></div></div>`, { close: true });
  const card = document.getElementById('card');
  const bind = () => card.querySelectorAll('.qopt').forEach(b => b.onclick = () => {
    const slot = b.dataset.slot, i = +b.dataset.i;
    if (!wearNow(slot, i)) return;
    SFX.pop();
    card.querySelector('.qprev').innerHTML = avatar(S.profile.look, S, 180, { pet: true });
    card.querySelectorAll(`.qopt[data-slot=${slot}]`).forEach(x => { const on = +x.dataset.i === i; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
  });
  bind(); markSeen(); checkDot();
  $('q-done').onclick = closeSheet;
  $('q-more').onclick = () => { closeSheet(); (onMore || (() => { show('me'); setTimeout(() => $('dress') && $('dress').click(), 0); }))(); };
  $('q-me').onclick = () => { closeSheet(); (onMe || (() => show('me')))(); };
}

/* ---------- trail buddy: any animal he has caught can walk the trail with him ---------- */
/** can this animal be a buddy? caught (not just spotted); not a fish (fish stay in the water); not a protected animal (look, don't touch) */
export const canBuddy = (s, st = S) => { const f = s && st.found[s.id]; return !!f && f.state !== 'spotted' && !s.protected && (HABITATS[s.habitat] || {}).encounter !== 'fish'; };
/** the buddy's species, or null */
export const buddyOf = (st = S) => { const s = st.profile && st.profile.buddy && byId(st.profile.buddy); return s && canBuddy(s, st) ? s : null; };
