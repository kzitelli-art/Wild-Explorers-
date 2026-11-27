/* ============ TRADING CARDS ============
   Every animal has a card. It shows how big it really is (next to something
   he knows), how many legs it has, what it eats, its job, and one fact.
   Each time he catches it again the card teaches the next fact, so a
   favourite animal keeps having more to say. Everything on the card comes
   from the species record; nothing is invented for the card. */
import { HABITATS, REGIONS, SPECIES, artFit } from './data.js';
import { tierOf } from './rarity.js';
/** a small tag for how rare it is: nothing for common, so the rare ones stand out */
export const tierTag = (s, cls) => { const t = tierOf(s); return t === 'common' ? '' : `<em class="${cls} t-${t}">${{ uncommon: 'Uncommon', rare: '&#9733; Rare', legendary: '&#9733;&#9733; Legendary' }[t]}</em>`; };
import { S } from './state.js';
import { rOf, mastered } from './research.js';
import { esc, spk } from './ui.js';

/* Everyday things of a known size, to say "about as long as..." Values in mm. */
const COMPARE = [[4, 'a sesame seed'], [8, 'a grain of rice'], [14, 'a pea'], [24, 'a penny'], [40, 'a paper clip'],
  [65, 'a AA battery'], [110, 'a crayon'], [170, 'a pencil'], [Infinity, 'a pencil, or longer']];
export const sizeLike = mm => COMPARE.find(([max]) => mm <= max)[1];
/* bar length on a log scale from 2 mm to 180 mm */
const sizeBar = mm => Math.round(100 * Math.max(.06, Math.min(1, Math.log(mm / 2) / Math.log(90))));

/** the short facts a card teaches, in order: the record's bits, or the first sentence of each longer fact */
const first = t => (t.match(/^[^.!?]*[.!?]/) || [t])[0];
export const factsOf = s => s.bits && s.bits.length ? s.bits : [s.fact, ...(s.more || [])].map(first);
/** how many facts he has learned: one per catch, up to all of them */
export const learned = (s, st = S) => Math.min(factsOf(s).length, Math.max(1, (st.research[s.id] || {}).n || 0));

export const regionFor = s => REGIONS.find(r => r.id === HABITATS[s.habitat].region);
export const cardNumber = s => SPECIES.filter(x => regionFor(x) === regionFor(s)).indexOf(s) + 1;

const legsText = n => n === 'many' ? 'Lots of' : n === 0 ? 'No' : String(n);
const handle = s => s.mount === 'photo' ? (s.safety === 'observe' ? 'Look only' : 'Photo, then let go') : s.safety === 'care' ? 'Handle with care' : 'Gentle hands';

const ICON = {
  size: '<path d="M3 15 L15 3 L21 9 L9 21Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M7 11 l2 2 M10 8 l2 2 M13 5 l2 2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  legs: '<ellipse cx="12" cy="12" rx="3.5" ry="5" fill="currentColor"/><path d="M9 9 L4 6 M9 12 L3 12 M9 15 L4 18 M15 9 L20 6 M15 12 L21 12 M15 15 L20 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  eats: '<path d="M5 19 Q5 6 19 5 Q18 19 5 19Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M5 19 L13 11" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  job: '<path d="M14 5 a4 4 0 0 0 5 5 L11 18 a2.2 2.2 0 0 1 -3 -3Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  hold: '<path d="M8 12 V6 a1.5 1.5 0 0 1 3 0 V11 M11 10 V4.5 a1.5 1.5 0 0 1 3 0 V11 M14 10 V5.5 a1.5 1.5 0 0 1 3 0 V13 Q17 20 11 20 Q7 20 5 15 L4 12 a1.5 1.5 0 0 1 2.6 -1.4 L8 13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>',
};
const chip = (k, v, wide = '') => `<div class="tc-chip${wide}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">${ICON[k]}</svg><span>${v}</span></div>`;

/** the card. opts.fact picks which fact to show; opts.isNew marks a fact learned just now. */
export function cardHtml(s, { fact = 0, isNew = false, mm = null, st = S, studied = true } = {}) {
  const r = regionFor(s), facts = factsOf(s), n = learned(s, st), f = facts[Math.min(fact, facts.length - 1)];
  const gold = mastered(s, st), size = mm || s.mm, c = s.chips || {};
  return `<div class="tcard${tierOf(s) === 'rare' || tierOf(s) === 'legendary' ? ' rare' : ''}${tierOf(s) === 'legendary' ? ' legend' : ''}${gold ? ' gold' : ''}" style="--c1:${r.colors[0]};--c2:${r.colors[1]}">
   <div class="tc-top"><b>${esc(s.name)}</b><span>#${cardNumber(s)} &middot; ${esc(r.name)}</span></div>
   <button class="tc-art" data-zoom="${s.id}" aria-label="Look closer">${artFit(s, 190)}${tierTag(s, 'tc-rare')}${s.active === 'night' ? '<em class="tc-when night">&#127769; Comes out at night</em>' : s.active === 'day' ? '<em class="tc-when day">&#9728;&#65039; Out by day</em>' : ''}${s.protected ? '<em class="tc-prot">&#128737;&#65039; Protected: photo only</em>' : ''}</button>
   ${studied ? `<div class="tc-sci"><i>${esc(s.sci)}</i></div>` : ''}
   <div class="tc-chips">
    ${chip('size', `<b>${size} mm</b> &middot; ${sizeLike(size)}<span class="tc-bar"><i style="width:${sizeBar(size)}%"></i></span>`, ' wide')}
    ${chip('legs', `<b>${legsText(s.legs)}</b> ${s.legs === 1 ? 'leg' : 'legs'}`)}
    ${chip('eats', esc(c.eats || s.quick.Eats))}
    ${chip('job', esc(c.job || s.quick.Job))}
    ${chip('hold', handle(s))}
   </div>
   <div class="tc-fact${isNew ? ' new' : ''}">${spk(f)}<b>${isNew ? 'New fact!' : 'Fact'}</b><p>${esc(f)}</p>
    <div class="tc-dots" aria-label="${n} of ${facts.length} facts learned">${facts.map((_, i) => `<span class="${i < n ? 'on' : ''}${i === fact ? ' cur' : ''}"></span>`).join('')}<em>${n}/${facts.length}</em></div></div>
  </div>`;
}

/** the facts he has learned, as a short list, and how many are still to find */
export function factList(s, st = S, { dupFirst = false, fold = false } = {}) {
  const facts = factsOf(s), n = learned(s, st);
  return `<ul class="tc-list">${facts.map((f, i) => i < n ? `<li${dupFirst && !i ? ' class="dup"' : ''}>${spk(f)}${esc(f)}</li>` : fold && i > n ? `<li class="locked fold"></li>` : `<li class="locked">${fold && facts.length - n > 1 ? `Catch it again to learn ${facts.length - n} more` : 'Catch it again to learn this one'}</li>`).join('')}</ul>`;
}
