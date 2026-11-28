/* ============ MERIT BADGES ============
   Round embroidered patches for things an explorer does. Earned is worked
   out from the save each time (data/merits.json says how), so a badge can
   never be lost. Earned patches are sewn onto the explorer's vest. */
import { MERITS } from './data.js';
import { S } from './state.js';
import { meets } from './character.js';
import { esc, spk } from './ui.js';

const I = {
  cup: 'M7 7 L17 7 L15.5 18 Q12 20 8.5 18Z',
  rock: 'M4 17 Q4 10 9 8 Q14 6 18 10 Q21 13 20 17Z',
  beetle: 'M12 6 a2.4 2.4 0 1 1 0.01 0Z M12 8.5 C16.5 8.5 17 18.5 12 19.5 C7 18.5 7.5 8.5 12 8.5Z M12 9 L12 19 M7.5 11 L5 9.5 M16.5 11 L19 9.5 M7.5 14 L4.5 14 M16.5 14 L19.5 14 M8 17 L5.5 19 M16 17 L18.5 19',
  spider: 'M12 9.5 a2.5 2.5 0 1 1 0.01 0Z M12 12.5 a3.6 3.6 0 1 1 0.01 0Z M9.5 10.5 L5 6.5 M14.5 10.5 L19 6.5 M9 12 L4 11 M15 12 L20 11 M9 14 L4.5 16.5 M15 14 L19.5 16.5 M10 16 L7 20 M14 16 L17 20',
  legs: 'M12 4 Q16 8 12 12 Q8 16 12 20 M10 5.5 L7 4 M14 5.5 L17 4 M10.5 9 L7 9 M13.5 9 L17 9 M10.5 13.5 L7 14 M13.5 13.5 L17 14 M10.5 18 L7.5 19.5 M13.5 18 L16.5 19.5',
  eye: 'M3 12 Q12 4 21 12 Q12 20 3 12Z M12 9 a3 3 0 1 1 -0.01 0Z',
  book: 'M4 6 Q8 5 12 7 Q16 5 20 6 L20 18 Q16 17 12 19 Q8 17 4 18Z M12 7 L12 19',
  heart: 'M12 19 C5 14 4 10 6.5 7.5 C8.5 5.5 11 6.5 12 8.5 C13 6.5 15.5 5.5 17.5 7.5 C20 10 19 14 12 19Z',
  drop: 'M12 4 C15 9 18 12 18 15 a6 6 0 0 1 -12 0 C6 12 9 9 12 4Z',
  gem: 'M7 6 L17 6 L21 10 L12 20 L3 10Z M3 10 L21 10 M9 6 L12 10 L15 6 M12 10 L12 20',
  chest: 'M4 10 Q4 5 12 5 Q20 5 20 10 L20 19 L4 19Z M4 11 L20 11 M11 9.5 L13 9.5 L13 13 L11 13Z',
  tree: 'M12 3 L18 12 L15 12 L19 18 L5 18 L9 12 L6 12Z M11 18 L11 21 L13 21 L13 18',
  palm: 'M12 21 Q11 14 12 9 M12 9 Q7 5 3 8 M12 9 Q17 5 21 8 M12 9 Q9 5 9 2 M12 9 Q15 5 16 2 M12 9 Q6 9 5 13 M12 9 Q18 9 19 13',
  cactus: 'M10.5 21 L10.5 5 Q12 3 13.5 5 L13.5 21Z M10.5 13 L7.5 13 Q6 13 6 11 L6 8 M13.5 11 L16.5 11 Q18 11 18 9 L18 6',
  baobab: 'M10 21 Q9 14 10.5 9 L13.5 9 Q15 14 14 21Z M12 9 L6 5 M12 9 L10 3.5 M12 9 L14 3.5 M12 9 L18 5',
  globe: 'M12 3 a9 9 0 1 1 -0.01 0Z M3 12 L21 12 M12 3 Q7 12 12 21 M12 3 Q17 12 12 21',
  star: 'M12 3 L14.6 9 L21 9.4 L16 13.6 L17.6 20 L12 16.6 L6.4 20 L8 13.6 L3 9.4 L9.4 9Z',
  crown: 'M3 18 L4 7 L8.5 12 L12 5 L15.5 12 L20 7 L21 18Z',
  boot: 'M7 3 L13 3 L13 13 Q19 13 20 17 L20 20 L6 20 L7 13Z',
  case: 'M3 6 L21 6 L21 19 L3 19Z M5 8 L19 8 L19 17 L5 17Z M9 10 L11 14 M14 10 L13 15',
};
const FILLED = new Set(['cup', 'rock', 'heart', 'drop', 'star', 'crown', 'boot']);

/** one round embroidered patch */
export function patchSvg(m, size = 64, got = true) {
  const icon = I[m.icon] || I.star, c = got ? m.color : '#8a8070';
  return `<svg class="patch${got ? '' : ' faint'}" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">
   <circle cx="32" cy="32" r="30" fill="${got ? c : 'none'}" stroke="${got ? '#f2e7c0' : c}" stroke-width="${got ? 3 : 2}" stroke-dasharray="${got ? '3 2.4' : '4 4'}"/>
   ${got ? `<circle cx="32" cy="32" r="25.5" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="1.5"/><circle cx="26" cy="22" r="16" fill="rgba(255,255,255,.12)"/>` : ''}
   <g transform="translate(14 14) scale(1.5)"><path d="${icon}" fill="${FILLED.has(m.icon) ? (got ? '#fbf6e9' : 'none') : 'none'}" stroke="${got ? '#fbf6e9' : c}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/></g></svg>`;
}

export const meritEarned = (m, st = S) => meets(m.earn, st);
export const earnedMerits = (st = S) => MERITS.filter(m => meritEarned(m, st));

/** the Me page section */
export function meritsHtml(st = S) {
  const got = earnedMerits(st).map(m => m.id);
  return `<h3 class="mehead">Merit badges <em>${got.length} of ${MERITS.length}</em></h3>
   <div class="merits">${MERITS.map(m => { const g = got.includes(m.id);
     return `<button class="merit${g ? ' got' : ''}" data-merit="${m.id}" data-say="${esc(m.name + '. ' + (g ? 'Earned. ' : '') + m.how)}">${patchSvg(m, 64, g)}<b>${esc(m.name)}</b>${g ? '<span class="sr">Earned</span>' : `<i>${esc(m.how)}</i>`}</button>`; }).join('')}</div>`;
}
