/* ============ THE CHARACTER ============
   How an explorer looks, what they can wear, and what they have earned.
   Clothes and gear are earned by playing (data/wardrobe.json says how);
   whether something is earned is worked out from the save each time, so it
   can never be lost. Only the explorer's choices are stored, in profile.look. */
import { WARDROBE, SPECIES, HABITATS, LIFECYCLES, byId, artFit } from './data.js';
import { S, save } from './state.js';
import { totalCaught, isOpen, regionOf } from './progress.js';
import { mastered } from './research.js';
import { currentId } from './explorers.js';
import { $, esc, spk, speak } from './ui.js';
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

/* ---------- drawing ---------- */
const HAIR_BACK = [
  () => '',
  () => '',
  c => `<path d="M34 40 Q33 14 60 14 Q87 14 86 40 L89 80 Q60 88 31 80Z" fill="${c}"/>`,
  c => `<ellipse cx="88" cy="46" rx="7" ry="16" fill="${c}" transform="rotate(-18 88 46)"/><circle cx="84" cy="32" r="4" fill="#e0b23c"/>`,
  () => '',
  c => `<circle cx="60" cy="13" r="10" fill="${c}"/>`,
  c => [0, 1, 2, 3, 4].map(i => `<ellipse cx="35" cy="${50 + i * 8}" rx="5" ry="5" fill="${c}"/><ellipse cx="85" cy="${50 + i * 8}" rx="5" ry="5" fill="${c}"/>`).join('') + `<circle cx="35" cy="91" r="3" fill="#e0b23c"/><circle cx="85" cy="91" r="3" fill="#e0b23c"/>`,
];
const HAIR_FRONT = [
  c => `<path d="M37 40 Q38 20 60 19 Q82 20 83 40 Q74 30 60 30 Q46 30 37 40Z" fill="${c}"/>`,
  c => [[39, 34], [44, 26], [52, 21], [60, 19], [68, 21], [76, 26], [81, 34]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="${c}"/>`).join(''),
  c => `<path d="M37 42 Q38 20 60 19 Q82 20 83 42 Q76 30 62 28 Q50 34 37 42Z" fill="${c}"/>`,
  c => `<path d="M37 40 Q38 20 60 19 Q82 20 83 40 Q74 30 60 30 Q46 30 37 40Z" fill="${c}"/>`,
  c => `<path d="M37 37 Q40 19 60 19 Q80 19 83 37 Q72 27 60 27 Q48 27 37 37Z" fill="${c}" opacity=".85"/>`,
  c => `<path d="M37 40 Q38 20 60 19 Q82 20 83 40 Q74 30 60 30 Q46 30 37 40Z" fill="${c}"/>`,
  c => `<path d="M37 41 Q38 20 60 19 Q82 20 83 41 Q72 29 60 31 Q48 29 37 41Z" fill="${c}"/><path d="M60 20 L60 30" stroke="rgba(0,0,0,.25)" stroke-width="2"/>`,
];
const HATS = [
  c => `<ellipse cx="60" cy="25" rx="36" ry="7" fill="${c}"/><path d="M40 25 Q42 6 60 6 Q78 6 80 25Z" fill="${c}"/><path d="M40 23 Q60 28 80 23" fill="none" stroke="rgba(0,0,0,.28)" stroke-width="3"/>`,
  c => `<path d="M37 30 Q38 9 60 9 Q82 9 83 30Z" fill="${c}"/><path d="M42 30 Q60 40 88 31 Q90 27 83 29 Q62 34 42 28Z" fill="${c}"/><path d="M42 30 Q60 36 84 29" stroke="rgba(0,0,0,.25)" stroke-width="2.5" fill="none"/><circle cx="60" cy="10" r="2.5" fill="rgba(0,0,0,.3)"/>`,
  () => '',
  c => `<path d="M36 33 Q37 7 60 7 Q83 7 84 33Z" fill="${c}"/><rect x="35" y="26" width="50" height="9" rx="4.5" fill="${c}"/><rect x="35" y="26" width="50" height="9" rx="4.5" fill="rgba(0,0,0,.18)"/><circle cx="60" cy="5" r="6" fill="#f2efe6"/>`,
  c => `<ellipse cx="60" cy="29" rx="35" ry="7" fill="#e8dcb0"/><path d="M36 29 Q37 2 60 2 Q83 2 84 29Z" fill="#efe4bc"/><path d="M36 26 Q60 32 84 26" stroke="#8a6a3c" stroke-width="4" fill="none"/><circle cx="60" cy="2" r="3" fill="#d8c890"/>`,
  () => `<rect x="35" y="25" width="50" height="7" rx="3" fill="#33302a"/><circle cx="60" cy="28" r="7" fill="#5a5448"/><circle cx="60" cy="28" r="4.5" fill="#fff6b0"/><circle cx="60" cy="28" r="12" fill="rgba(255,240,150,.3)"/>`,
  () => [[-28, 34, 30], [-18, 40, 22], [-8, 48, 18], [0, 60, 16], [8, 72, 18], [18, 80, 22], [28, 86, 30]].map(([a, x, y]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="9" fill="${a % 20 ? '#4f8a3c' : '#6aa84a'}" transform="rotate(${a} ${x} ${y})"/>`).join('') + `<path d="M36 30 Q60 20 84 30" stroke="#3d6a2c" stroke-width="3" fill="none"/>`,
  () => `<path d="M35 32 Q36 5 60 5 Q84 5 85 32Z" fill="#7a5a2a"/><path d="M52 8 Q50 -8 66 -13 Q60 -4 64 8Z" fill="#4a3216"/><path d="M38 29 Q60 36 82 29" stroke="#3a2610" stroke-width="3.5" fill="none"/><ellipse cx="48" cy="15" rx="7" ry="3.5" fill="rgba(255,255,255,.3)"/><circle cx="72" cy="20" r="2" fill="rgba(255,255,255,.3)"/>`,
];
const GLASSES = [
  () => '',
  () => `<circle cx="51" cy="44" r="6" fill="rgba(255,255,255,.18)" stroke="#2b2620" stroke-width="1.8"/><circle cx="69" cy="44" r="6" fill="rgba(255,255,255,.18)" stroke="#2b2620" stroke-width="1.8"/><path d="M57 44 L63 44" stroke="#2b2620" stroke-width="1.8"/>`,
  () => `<rect x="43" y="39" width="15" height="10" rx="4" fill="#1a1a1e"/><rect x="62" y="39" width="15" height="10" rx="4" fill="#1a1a1e"/><path d="M58 43 L62 43" stroke="#1a1a1e" stroke-width="2"/><rect x="45" y="40" width="5" height="2" rx="1" fill="rgba(255,255,255,.4)"/>`,
  () => `<rect x="35" y="40" width="50" height="5" fill="#2f6a74"/><circle cx="50" cy="44" r="8" fill="rgba(170,225,235,.55)" stroke="#2f6a74" stroke-width="3"/><circle cx="70" cy="44" r="8" fill="rgba(170,225,235,.55)" stroke="#2f6a74" stroke-width="3"/>`,
];
const HOLD = [
  () => `<path d="M14 116 L26 116 L24 134 Q20 137 16 134Z" fill="rgba(210,230,230,.75)" stroke="#8aa0a0" stroke-width="1.2"/>`,
  () => `<path d="M26 116 L10 60" stroke="#8a6a40" stroke-width="3.2" stroke-linecap="round"/><ellipse cx="9" cy="52" rx="11" ry="8" fill="rgba(240,235,215,.25)" stroke="#e8dcc0" stroke-width="2.4"/><path d="M1 54 Q8 74 17 54" fill="rgba(240,235,215,.3)" stroke="rgba(232,220,192,.7)" stroke-width="1.2"/>`,
  () => `<path d="M26 116 L17 101" stroke="#6b4a2a" stroke-width="4.5" stroke-linecap="round"/><circle cx="13" cy="93" r="10" fill="rgba(200,235,245,.55)" stroke="#a8842c" stroke-width="3"/><path d="M8 89 Q11 86 15 86" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  () => `<rect x="9" y="106" width="17" height="22" rx="2" fill="#a8452e" transform="rotate(-8 17 117)"/><rect x="12" y="109" width="12" height="16" rx="1" fill="#f2efe6" transform="rotate(-8 17 117)"/><path d="M14 113 L22 112 M14 117 L22 116 M14 121 L20 120" stroke="#8a8070" stroke-width="1.2" transform="rotate(-8 17 117)"/>`,
  () => `<rect x="16" y="104" width="9" height="24" rx="3" fill="#33302a"/><path d="M13 104 L28 104 L31 96 L10 96Z" fill="#5a5448"/><path d="M10 96 L31 96 L39 76 L2 76Z" fill="rgba(255,240,150,.4)"/>`,
];
const PACKS = [
  () => '',
  () => `<path d="M38 66 L84 108" stroke="#6b4a2a" stroke-width="4"/><rect x="78" y="100" width="20" height="18" rx="4" fill="#8a6a40"/><rect x="78" y="100" width="20" height="7" rx="3" fill="#6b4a2a"/>`,
  () => `<rect x="28" y="64" width="64" height="52" rx="13" fill="#7a5a34"/><rect x="36" y="58" width="48" height="15" rx="7" fill="#8a6a40"/><rect x="88" y="78" width="9" height="20" rx="4" fill="#6b4a2a"/><rect x="23" y="78" width="9" height="20" rx="4" fill="#6b4a2a"/>`,
];
const PETS = [
  () => '',
  () => `<ellipse cx="22" cy="40" rx="18" ry="4" fill="rgba(0,0,0,.25)"/><path d="M8 22 Q2 14 6 10" stroke="#a8742c" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="20" cy="27" rx="13" ry="9" fill="#c08a4a"/><rect x="10" y="30" width="5" height="10" rx="2" fill="#a8742c"/><rect x="25" y="30" width="5" height="10" rx="2" fill="#a8742c"/><circle cx="33" cy="18" r="9" fill="#c08a4a"/><ellipse cx="38" cy="21" rx="5" ry="4" fill="#e8c890"/><circle cx="42" cy="20" r="2" fill="#241a12"/><circle cx="34" cy="16" r="1.6" fill="#241a12"/><path d="M28 11 Q24 18 29 22 Q31 14 28 11Z" fill="#7a5028"/>`,
  () => `<ellipse cx="22" cy="40" rx="15" ry="3.5" fill="rgba(0,0,0,.25)"/><path d="M8 36 Q2 30 6 26 M36 36 Q42 30 38 26" stroke="#3f8a3a" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="22" cy="30" rx="13" ry="9" fill="#4fa84a"/><circle cx="15" cy="21" r="5.5" fill="#4fa84a"/><circle cx="29" cy="21" r="5.5" fill="#4fa84a"/><circle cx="15" cy="21" r="3" fill="#f6e070"/><circle cx="29" cy="21" r="3" fill="#f6e070"/><circle cx="15" cy="21" r="1.5" fill="#1a1a1a"/><circle cx="29" cy="21" r="1.5" fill="#1a1a1a"/><path d="M15 32 Q22 36 29 32" stroke="#2f6a2a" stroke-width="1.5" fill="none"/>`,
  () => `<ellipse cx="22" cy="40" rx="18" ry="4" fill="rgba(0,0,0,.25)"/><rect x="8" y="30" width="6" height="9" rx="3" fill="#8a7a4a"/><rect x="28" y="30" width="6" height="9" rx="3" fill="#8a7a4a"/><circle cx="38" cy="29" r="6" fill="#8a7a4a"/><circle cx="40" cy="27" r="1.4" fill="#241a12"/><path d="M4 32 Q6 12 21 12 Q36 12 37 32Z" fill="#6b4a22"/>${[[12, 22], [21, 18], [30, 22], [16, 29], [26, 29]].map(([x, y]) => `<path d="M${x - 3} ${y} L${x} ${y - 3} L${x + 3} ${y} L${x} ${y + 3}Z" fill="#e0b23c"/>`).join('')}`,
];
export const petSvg = (pet, size = 46) => pet ? `<svg class="pet" width="${size}" height="${size * 44 / 46}" viewBox="0 0 46 44" aria-hidden="true">${(PETS[pet] || PETS[0])()}</svg>` : '';

/** the explorer, wearing what they have chosen and earned */
export function avatar(look = {}, st = S, size = 180, { pet = false, head = false } = {}) {
  const L = worn({ skin: 2, hair: 0, vest: 0, hat: 0, hatStyle: 0, hairStyle: 0, glasses: 0, hold: 0, pack: 0, pet: 0, ...look }, st);
  const sk = C.skin[L.skin % C.skin.length], hr = C.hair[L.hair % C.hair.length], vs = C.vest[L.vest % C.vest.length], ht = C.hat[L.hat % C.hat.length];
  const waders = isOpen('creek', st);
  const boots = waders ? `<rect x="40" y="118" width="15" height="42" rx="5" fill="#4a6a4a"/><rect x="65" y="118" width="15" height="42" rx="5" fill="#4a6a4a"/><rect x="36" y="150" width="21" height="11" rx="5" fill="#34503a"/><rect x="63" y="150" width="21" height="11" rx="5" fill="#34503a"/>`
    : `<rect x="40" y="138" width="15" height="22" rx="5" fill="#5a4630"/><rect x="65" y="138" width="15" height="22" rx="5" fill="#5a4630"/><rect x="36" y="151" width="21" height="10" rx="5" fill="#3d2f20"/><rect x="63" y="151" width="21" height="10" rx="5" fill="#3d2f20"/>`;
  const pins = Math.min(3, SPECIES.filter(s => mastered(s, st)).length);
  const patches = MERITS.filter(m => meets(m.earn, st)).slice(-4);          // the latest four, sewn on the right of the vest
  const H = head ? 88 : 178, W = head ? 88 : 120, w = size * W / H;
  const body = `<svg class="avatar${head ? ' head' : ''}" width="${w.toFixed(1)}" height="${size}" viewBox="${head ? '16 -14 88 88' : '0 -14 120 178'}" aria-hidden="true">
  ${(HAIR_BACK[L.hairStyle] || HAIR_BACK[0])(hr)}
  ${L.pack === 2 ? PACKS[2]() : ''}
  <rect x="42" y="112" width="13" height="42" rx="5" fill="#4a5a6b"/><rect x="65" y="112" width="13" height="42" rx="5" fill="#4a5a6b"/>${boots}
  <rect x="34" y="66" width="52" height="54" rx="14" fill="#e8dcc0"/>
  <path d="M34 80 Q34 66 48 66 L52 66 L52 120 L34 120Z M86 80 Q86 66 72 66 L68 66 L68 120 L86 120Z" fill="${vs}"/>
  <rect x="38" y="96" width="11" height="9" rx="2" fill="rgba(0,0,0,.18)"/><rect x="71" y="96" width="11" height="9" rx="2" fill="rgba(0,0,0,.18)"/>
  ${[...Array(pins)].map((_, i) => `<circle cx="${42 + i * 0}" cy="${76 + i * 7}" r="3" fill="#e0b23c" stroke="#8a6a20" stroke-width="1"/>`).join('')}
  ${patches.map((m, i) => `<circle cx="${78 - (i % 2) * 0}" cy="${77 + i * 9}" r="3.6" fill="${m.color}" stroke="#f2e7c0" stroke-width="1" stroke-dasharray="1.2 .8"/>`).join('')}
  ${L.pack === 1 ? PACKS[1]() : ''}
  <rect x="20" y="70" width="14" height="40" rx="7" fill="${vs}"/><rect x="86" y="70" width="14" height="40" rx="7" fill="${vs}"/>
  <circle cx="27" cy="112" r="7" fill="${sk}"/><circle cx="93" cy="112" r="7" fill="${sk}"/>
  ${(HOLD[L.hold] || HOLD[0])()}
  <circle cx="60" cy="42" r="24" fill="${sk}"/>
  ${(HAIR_FRONT[L.hairStyle] || HAIR_FRONT[0])(hr)}
  <circle cx="51" cy="44" r="2.6" fill="#241a12"/><circle cx="69" cy="44" r="2.6" fill="#241a12"/>
  <path d="M51 54 Q60 61 69 54" fill="none" stroke="#7a3a2a" stroke-width="2.2" stroke-linecap="round"/>
  ${(GLASSES[L.glasses] || GLASSES[0])()}
  ${(HATS[L.hatStyle] || HATS[0])(ht)}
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
      const preview = slot === 'pet' ? (i ? petSvg(i, 44) : '<span class="dnone">none</span>') : avatar({ ...look, ...(slot === 'hairStyle' ? { hatStyle: 2 } : {}), [slot]: i, pet: 0 }, Object.assign({}, st, { __all: true }), headOnly ? 58 : 66, { head: headOnly });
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
  const pic = slot === 'pet' ? petSvg(+i, 54) : avatar({ ...S.profile.look, [slot]: +i, pet: 0 }, S, 70);
  showReward(pic, `New! ${esc(o.name)}`, `${fresh.length > 1 ? `and ${fresh.length - 1} more. ` : ''}Try it on in Me.`);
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

/* ---------- trail buddy: any animal he has caught can walk the trail with him ---------- */
/** can this animal be a buddy? caught (not just spotted); not a fish (fish stay in the water); not a protected animal (look, don't touch) */
export const canBuddy = (s, st = S) => { const f = s && st.found[s.id]; return !!f && f.state !== 'spotted' && !s.protected && (HABITATS[s.habitat] || {}).encounter !== 'fish'; };
/** the buddy's species, or null */
export const buddyOf = (st = S) => { const s = st.profile && st.profile.buddy && byId(st.profile.buddy); return s && canBuddy(s, st) ? s : null; };
