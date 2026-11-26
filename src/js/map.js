/* ============ THE MAP ============
   The first screen. Four regions, each with its places. A place opens when
   he has earned the piece of kit for it, by finding animals. Never by paying. */
import { REGIONS, HABITATS } from './data.js';
import { S } from './state.js';
import { lockOf, badgeBook, rank, kit } from './progress.js';
import { $, esc, spk, toast, show } from './ui.js';
import { enterHabitat } from './field.js';
import { avatar } from './me.js';

function announceNewKit() {
  let seen = [];
  try { seen = JSON.parse(localStorage.getItem('cc-kit-seen') || '[]'); } catch (e) {}
  const have = kit().filter(k => k.have).map(k => k.id), fresh = kit().filter(k => k.have && !seen.includes(k.id) && k.id !== 'cup');
  if (fresh.length && seen.length) toast(`New kit: ${fresh.map(k => k.name).join(', ')}. ${fresh[0].opens} is open.`);
  try { localStorage.setItem('cc-kit-seen', JSON.stringify(have)); } catch (e) {}
}

export function renderMap() {
  const rk = rank();
  $('map').innerHTML = `
  <button class="mapme" id="mapme">${avatar(S.profile.look, kit(), 64)}
   <span><b>${esc(S.profile.name)}</b><i>${rk.title} &middot; ${rk.badges} badge${rk.badges === 1 ? '' : 's'}</i></span></button>
  <div class="regions">${REGIONS.map(r => {
    const book = badgeBook(r.id);
    const places = r.habitats.map(hid => { const h = HABITATS[hid], lock = lockOf(hid);
      return lock ? `<div class="place locked"><b>${h.name}</b><i>${lock.text}</i></div>`
                  : `<button class="place" data-go="${hid}"><b>${h.name}</b><i>${h.blurb || ''}</i></button>`; }).join('');
    return `<div class="region" style="--c1:${r.colors[0]};--c2:${r.colors[1]}">
     <div class="rhead"><b>${r.name}</b><span>${r.where}</span><em>${book.earned} of ${book.slots} badges</em></div>
     <div class="rblurb">${spk(r.blurb)}${r.blurb}</div>
     <div class="places">${places}</div></div>`; }).join('')}</div>`;
  $('map').querySelectorAll('[data-go]').forEach(b => b.onclick = () => enterHabitat(b.dataset.go));
  $('mapme').onclick = () => show('me');
  announceNewKit();
}
