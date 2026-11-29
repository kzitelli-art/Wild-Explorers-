/* ============ THE BACKPACK ============
   One calm screen of pictures. Gear is kept forever and worked out from the
   save (the kit from progress.js, plus the snake hook). Supplies are counted
   and used up; they live in the save as S.bag and arrive three ways: found
   under a cover on the trail, a finished field task, and a new merit badge.
   He carries at most 5 of each. The limit only stops gains: a bigger bag
   from before is kept as it is. Nothing here ever takes anything away. */
import { S, save } from './state.js';
import { kit } from './progress.js';
import { REGIONS, HABITATS, SPECIES } from './data.js';
import { currentId } from './explorers.js';
import { $, esc, toast, openSheet } from './ui.js';
import { BAG_MAX, blankBag } from './save.js';
import { LADDERS, TOOLS, toolOfKit, gearLevel, gearStatus } from './gear.js';
import { paint as paintStamina } from './stamina.js';

/* ---------- pictures: simple line drawings like the tab icons ---------- */
const ICONS = {
  cup: 'M5 7 H19 L17 19 Q12 21.5 7 19Z M19 9 Q23 9 22 13 Q21 15 18 15',
  waders: 'M7 3 H17 V10 L16 20.5 H12.7 L12 11.5 L11.3 20.5 H8 L7 10Z M7 6.5 H17',
  rod: 'M3 21 L17 5 M17 5 Q22 6 21 12 M21 12 V15 M21 17 a1.6 1.6 0 1 1 -0.01 0Z',
  dipnet: 'M3 21 L12 12 M9.5 10 A6 5 0 1 1 15 15.5 M11.5 12 L16 8 M8.5 14 L13 10',
  riverrod: 'M3 21 L15 7 M15 7 Q19 7 19 11 M19 11 V13 M12 17 Q16 14 20 17 Q16 20 12 17Z M20 17 L23 15 M20 17 L23 19',
  uvlight: 'M8 5 H16 L14.5 11 H9.5Z M10 11 V21 H14 V11 M12 1.5 V3 M6 3 L7 4.3 M18 3 L17 4.3',
  boots: 'M7 3 H13.5 V12.5 Q19.5 12.5 20.5 17 V20.5 H6 L7 12Z M7 8 H13.5',
  torch: 'M10 21 L10.6 11 H13.4 L14 21Z M12 2.5 Q16.5 7 12 10.5 Q7.5 7 12 2.5Z',
  pack: 'M7 9 Q7 3.5 12 3.5 Q17 3.5 17 9 V19 Q17 21 15 21 H9 Q7 21 7 19Z M9.5 14 H14.5 V18 H9.5Z M7 10 H17 M12 3.5 V1.5',
  gloves: 'M7 21 V13 L5.5 9 Q5 7.5 6.5 7.5 Q8 7.5 8.5 9 V4.5 Q8.5 3 10 3 Q11.5 3 11.5 4.5 V3.5 Q11.5 2 13 2 Q14.5 2 14.5 3.5 V4.5 Q14.5 3.5 16 3.5 Q17.5 3.5 17.5 5 V12 L19 10 Q20 9.5 20.5 10.5 Q21 11.5 20 12.5 L17 17 V21Z M7 17.5 H17',
  hook: 'M4 21 L15.5 6.5 Q18 3 21 5.5 Q22.5 8 19.5 9.2 M7 17 L9 18.5',
  antivenom: 'M9 3 H15 M10 3 V8 L6.5 19.5 Q6.5 21 8 21 H16 Q17.5 21 17.5 19.5 L14 8 V3 M8.5 14 H15.5 M12 15.5 V19.5 M10 17.5 H14',
  bait: 'M4 17 Q6 9 10 14 Q13 19 16 12 Q17.5 8.5 20 9.5 M20 9.5 a1.4 1.4 0 1 1 -0.01 0Z',
  repel: 'M8 9 H16 V21 H8Z M9 9 V6 H15 V9 M11 6 V3.5 H13.5 V6 M18 4 L21 3 M18 7 H21.5 M18 10 L21 11',
};
Object.assign(ICONS, {
  cup1: 'M4 8 H18 L16 19.5 Q11 22 6 19.5Z M18 10 Q23 10 22 14 Q21 16 17.5 16 M3.5 5.5 H18.5',
  cup2: 'M4 8 H18 L16 19.5 Q11 22 6 19.5Z M18 10 Q23 10 22 14 Q21 16 17.5 16 M3.5 5.5 H18.5 M20.5 11.5 V14.5 M12 1.5 V3 M7 2.5 L8 3.8 M17 2.5 L16 3.8',
  net0: 'M10.5 14 L5 20.5 M14.5 5 a5 4.2 0 1 1 -0.01 0Z',
  net1: 'M3 21 L11 13 M7 10.5 Q14 3 21.5 9 Q16 16 10.5 14 M12 7 L16 13 M16 5.5 L18.5 11',
  net2: 'M2.5 22 L14 8.5 M12 6.5 Q16.5 2 22 6.5 Q18.5 12 13.5 10.5 M15 4.5 L18 10 M18.5 4 L20 8',
  rod1: 'M3 21 L17 5 M17 5 Q22 6 21 12 M21 12 V15 M21 17 a1.6 1.6 0 1 1 -0.01 0Z M8 19.5 a2.4 2.4 0 1 1 -0.01 0Z',
  rod2: 'M3 21 L17 5 M17 5 Q22 6 21 12 M21 12 V15 M21 17 a1.6 1.6 0 1 1 -0.01 0Z M8 19.5 a2.4 2.4 0 1 1 -0.01 0Z M11 17 L13 15',
});
/* the better the tool, the more colour: green for the middle step, gold for the best, drawn over the line picture */
const TINT = { cup1: 'M3.5 5.5 H18.5', cup2: 'M3.5 5.5 H18.5 M20.5 11.5 V14.5', net1: 'M7 10.5 Q14 3 21.5 9', net2: 'M12 6.5 Q16.5 2 22 6.5', rod1: 'M8 19.5 a2.4 2.4 0 1 1 -0.01 0Z', rod2: 'M8 19.5 a2.4 2.4 0 1 1 -0.01 0Z M11 17 L13 15' };
const FALLBACK = 'pack';
export const iconSvg = (id, size = 56, { dark = false } = {}) =>
  `<svg class="bgicon${dark ? ' dark' : ''}" viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true"><path d="${ICONS[id] || ICONS[FALLBACK]}" fill="${dark ? 'currentColor' : 'none'}" fill-opacity="${dark ? .5 : 0}" stroke="currentColor" stroke-width="${dark ? 1.4 : 1.7}" stroke-linecap="round" stroke-linejoin="round"/>${TINT[id] && !dark ? `<path class="tint t${id.slice(-1)}" d="${TINT[id]}" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>` : ''}</svg>`;

/* ---------- supplies ---------- */
export const SUPPLIES = [
  { id: 'antivenom', name: 'Anti-venom', lower: 'anti-venom', does: 'Fixes a venomous bite on the spot, so you can keep catching.',
    how: 'Look for a sparkle on the trail. More comes from a new merit badge or a finished field task.',
    fact: 'Real antivenom is made with help from animals, and anyone bitten by a venomous snake still needs a doctor.' },
  { id: 'bait', name: 'Special bait', lower: 'special bait', does: 'One cast with this bait makes the big, rare fish twice as likely to bite.',
    how: 'Look for a sparkle on the trail. A finished field task can give it too. Pick it on the fishing bar.',
    fact: 'Anglers pick bait to match what the fish in that water like to eat.' },
  { id: 'repel', name: 'Bug repellent', lower: 'bug repellent', does: 'Use it at the start of a round and the stinging and biting bugs under there stay calm.',
    how: 'Look for a sparkle on the trail. A finished field task can give it too.',
    fact: 'Repellents with DEET or picaridin make you harder for mosquitoes and ticks to find.' },
];
const KEY = { antivenom: 'antivenom', bait: 'bait', repel: 'repel' };
export const bag = () => { if (!S.bag || typeof S.bag !== 'object') S.bag = blankBag(); return S.bag; };
export const supplyCount = id => Math.max(0, bag()[KEY[id]] | 0);
export const supplyName = id => (SUPPLIES.find(x => x.id === id) || {}).lower || id;
/** he carries at most this many of each supply */
export const SUPPLY_LIMIT = 5;
/** How many of `n` would fit. The one place the limit lives: a bag already over it keeps everything and simply takes no more. */
export const roomFor = (id, n = 1) => Math.max(0, Math.min(n, SUPPLY_LIMIT - (bag()[id] | 0)));
/** more of a supply, up to the limit of 5; returns how many were added (0 when his pack is full of it) */
export function gainSupply(id, n = 1) {
  if (!(id in KEY)) return 0;
  const b = bag(), add = Math.min(roomFor(id, n), BAG_MAX - (b[id] | 0)); if (add <= 0) return 0;
  b[id] = (b[id] | 0) + add; save(); paintStamina(); return add;
}
/** one more of a supply; true if it was added (false when the pack is full of it) */
export const addSupply = (id, n = 1) => gainSupply(id, n) > 0;
/** spend one; false if there is none */
export function useSupply(id) {
  const b = bag(); if (!(id in KEY) || !(b[id] > 0)) return false;
  b[id]--; save(); paintStamina(); return true;
}
/** a random supply, for a task reward; returns its id, or '' if every pocket is full */
export function giveRandom() {
  const open = SUPPLIES.filter(x => roomFor(x.id)); if (!open.length) return '';
  const id = open[Math.floor(Math.random() * open.length)].id; addSupply(id); return id;
}

/* what each thing does WHEN it happens, said once with its picture the first time it turns up. Never where to find it. */
const INTRO = { antivenom: 'Anti-venom: it fixes a bite by itself.', bait: 'Special bait: pick it on the bait bar for a better chance at big fish.',
  repel: 'Bug repellent: tap it when something stings.', hook: 'Snake hook: it catches venomous snakes for you, with no bites.' };
let noteT;
/** a small notice with a picture, at the top of the screen */
const noteQ = [];
/** a small card with a picture and one line. Cards that arrive together wait their turn, so none is lost. */
export function announce(id, text) {
  let el = $('bgnotice');
  if (!el) { el = document.createElement('div'); el.id = 'bgnotice'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  if (el.classList.contains('on')) { noteQ.push([id, text]); return; }
  el.innerHTML = `${iconSvg(id, 40)}<span>${esc(text)}</span>`; el.classList.add('on');
  clearTimeout(noteT); noteT = setTimeout(() => { el.classList.remove('on'); const n = noteQ.shift(); if (n) setTimeout(() => announce(...n), 350); }, 4600);
}
/** the first time this supply or piece of gear turns up for this explorer: its picture and one line. Returns true if it was shown. */
export function introduce(id, lead = '') {
  const key = 'cc-intro.' + currentId(); let seen = [];
  try { seen = JSON.parse(localStorage.getItem(key)) || []; } catch (e) {}
  if (seen.includes(id) || !currentId()) return false;
  try { localStorage.setItem(key, JSON.stringify([...seen, id])); } catch (e) { return false; }
  announce(id, (lead ? lead + ' ' : '') + INTRO[id]); return true;
}
/** the snake hook, the first time he has it */
export function checkGear() { if (currentId() && hasHook()) introduce('hook'); checkUpgrades(); }

/** tool upgrades: a short card the first time each is earned. `extra` = animals just caught this round that are not saved as found yet.
    The first time for an explorer only records what he already has, so nobody gets a flood of cards. */
export function checkUpgrades(extra = []) {
  const id = currentId(); if (!id) return false;
  const key = 'cc-gear-seen.' + id; let seen = null;
  try { seen = JSON.parse(localStorage.getItem(key)); } catch (e) {}
  const now = st => Object.fromEntries(TOOLS.map(t => [t, gearLevel(t, st)]));
  const base = now(S);
  if (!seen || typeof seen !== 'object') { seen = base; try { localStorage.setItem(key, JSON.stringify(seen)); } catch (e) {} }
  const virt = extra.length ? { ...S, found: { ...Object.fromEntries(extra.map(i => [i, { state: 'caught' }])), ...S.found } } : S;
  const lv = extra.length ? now(virt) : base;
  const up = TOOLS.filter(t => lv[t] > (seen[t] | 0));
  if (!up.length) return false;
  try { localStorage.setItem(key, JSON.stringify({ ...seen, ...Object.fromEntries(up.map(t => [t, lv[t]])) })); } catch (e) { return false; }
  for (const t of up) { const g = gearStatus(t, virt); announce(g.icon, `${g.name}: ${g.line}`); }   // every upgrade earned this round gets its card
  return true;
}
if (typeof window !== 'undefined') window.__gear = Object.assign(window.__gear || {}, { checkUpgrades });
/* ---------- the snake hook ---------- */
export const SNAKE_HOOK_AT = 3;
export const isSnake = s => !!s && /snake/i.test(`${s.name} ${(s.quick && s.quick.Group) || ''}`);
/** snakes he has seen: any found record, any state */
export const snakesSeen = (st = S) => SPECIES.filter(s => isSnake(s) && st.found[s.id]).length;
export const hasHook = (st = S) => snakesSeen(st) >= SNAKE_HOOK_AT;
export const hasSupply = id => supplyCount(id) > 0;

/* ---------- the screen ---------- */
/** how to earn a piece of the kit, in a few plain words */
function howToEarn(k) {
  const owner = [...REGIONS, ...REGIONS.flatMap(r => r.habitats.map(h => HABITATS[h]))].find(o => o && o.kit && o.kit.id === k.id);
  const u = owner && owner.unlock, n = k.need > 0 ? k.need : 0;
  if (n && u && u.habitat && HABITATS[u.habitat]) return `Find ${n} more ${HABITATS[u.habitat].name.toLowerCase()} animal${n === 1 ? '' : 's'}.`;
  return n ? `Find ${n} more animal${n === 1 ? '' : 's'} anywhere.` : 'Keep exploring to earn it.';
}
/** every piece of gear, earned or not */
export function gear(st = S) {
  const list = kit(st).map(k => { const tool = toolOfKit(k.id), g = tool && k.have ? gearStatus(tool, st) : null;
    return { id: k.id, name: g ? g.name : k.name, have: !!k.have, does: g && g.level ? `Now ${g.line}.` : k.blurb, how: k.have ? '' : howToEarn(k),
      opens: k.opens && (k.place ? `Opens ${k.opens}.` : `Opens a whole new world: ${k.opens}.`),
      ...(g ? { tool, level: g.level, icon: g.icon, next: g.nextLine } : {}) }; });
  const seen = snakesSeen(st), left = Math.max(0, SNAKE_HOOK_AT - seen);
  list.push({ id: 'hook', name: 'Snake hook', have: hasHook(st), does: 'Lets you catch a venomous snake without getting bitten.',
    how: `Find ${left} more snake${left === 1 ? '' : 's'}. Even just seeing one counts.`,
    fact: 'Snake experts use a long hook to move snakes without touching them. Never pick up a snake yourself.' });
  return list;
}

/** two small dots for a laddered tool: filled for each level he has */
const pips = g => `<i class="bgpips" role="img" aria-label="Level ${g.level} of 2">${[1, 2].map(n => `<s class="${g.level >= n ? 'on' : ''}"></s>`).join('')}</i>`;
const gearCard = g => `<button class="bgitem${g.have ? ' got' : ' locked'}${g.tool ? ' ladder' : ''}" data-gear="${esc(g.id)}" aria-label="${esc(g.name)}${g.have ? '' : ', not yet earned'}">${iconSvg(g.have && g.icon || g.id, 56, { dark: !g.have })}<b>${esc(g.name)}</b>${g.tool && g.have ? pips(g) : ''}<span>${esc(g.have ? (g.next || g.does) : g.how)}</span></button>`;
const countEm = id => `<em class="bgcount${supplyCount(id) >= SUPPLY_LIMIT ? ' full' : ''}">${supplyCount(id)} / ${SUPPLY_LIMIT}</em>`;
const supplyCard = x => `<button class="bgsupply" data-supply="${x.id}" aria-label="${esc(x.name)}: ${supplyCount(x.id)} of ${SUPPLY_LIMIT}${supplyCount(x.id) >= SUPPLY_LIMIT ? ', full' : ''}">${iconSvg(x.id, 48)}${countEm(x.id)}<b>${esc(x.name)}</b><span>${esc(x.does)}</span></button>`;

export function renderBackpack() {
  const g = gear();
  $('backpackview').innerHTML = `
  <h2 class="bghead">Gear <em>${g.filter(x => x.have).length} of ${g.length}</em></h2>
  <div class="bggrid" id="bggear">${g.map(gearCard).join('')}</div>
  <h2 class="bghead">Supplies</h2>
  <div class="bgsupplies" id="bgsup">${SUPPLIES.map(supplyCard).join('')}</div>`;
  $('backpackview').querySelectorAll('[data-gear]').forEach(b => b.onclick = () => gearSheet(g.find(x => x.id === b.dataset.gear)));
  $('backpackview').querySelectorAll('[data-supply]').forEach(b => b.onclick = () => supplySheet(SUPPLIES.find(x => x.id === b.dataset.supply)));
}
function gearSheet(g) {
  openSheet(`<div class="bgsheet">${iconSvg(g.have && g.icon || g.id, 96, { dark: !g.have })}<h3>${esc(g.name)}</h3>
   <p>${esc(g.have ? g.does : `${g.name}: ${g.does}`)}</p>
   ${g.have && g.next ? `<p class="bgnote">${esc(g.next)}</p>` : ''}
   ${g.have ? (g.opens ? `<p class="bgnote">${esc(g.opens)}</p>` : '') : `<p class="bgnote"><b>How to get it:</b> ${esc(g.how)}</p>`}
   ${g.fact ? `<p class="bgnote">${esc(g.fact)}</p>` : ''}
   <button id="bg-ok">OK</button></div>`, { close: true });
  $('bg-ok').onclick = () => $('sheet').querySelector('.sheetx').click();
}
function supplySheet(x) {
  openSheet(`<div class="bgsheet">${iconSvg(x.id, 96)}<h3>${esc(x.name)} ${countEm(x.id)}</h3>
   <p>${esc(x.does)}</p><p class="bgnote"><b>How to get more:</b> ${esc(x.how)}</p><p class="bgnote">${esc(x.fact)}</p>
   <button id="bg-ok">OK</button></div>`, { close: true });
  $('bg-ok').onclick = () => $('sheet').querySelector('.sheetx').click();
}

/* ---------- bug repellent, offered at the start of a round, never automatic ---------- */
let repelBtn = null;
export function dropRepellent() { if (repelBtn) { repelBtn.remove(); repelBtn = null; } }
/** `crits` that sting or bite: show the button; using it calms them for this round. `calm(c)` is called for each. */
export function offerRepellent(F, crits, calm) {
  dropRepellent();
  if (!crits.length || !hasSupply('repel')) return;
  const b = document.createElement('button'); b.className = 'repelbtn'; b.id = 'repelbtn';
  const label = () => `${iconSvg('repel', 40)}<span>Use bug repellent <em>(${supplyCount('repel')})</em></span>`;
  b.innerHTML = label();
  b.addEventListener('pointerdown', e => e.stopPropagation());
  b.addEventListener('click', e => { e.stopPropagation();
    if (!useSupply('repel')) return;
    crits.forEach(calm); F.say('The bugs keep calm. Repellent worked.'); dropRepellent(); });
  F.stage.appendChild(b); repelBtn = b;
}
