/* ============ THE MAP ============
   The first screen. Four regions, each with its places. A place opens when
   he has earned the piece of kit for it, by finding animals. Never by paying. */
import { REGIONS, HABITATS } from './data.js';
import { S } from './state.js';
import { lockOf, badgeBook, rank, kit } from './progress.js';
import { $, esc, spk, toast, show } from './ui.js';
import { enterHabitat, TRAIL_ON } from './field.js';
import { avatar } from './me.js';
import { currentId } from './explorers.js';
import { BANNERS } from './banners.js';

function announceNewKit() {
  let seen = [];
  try { seen = JSON.parse(localStorage.getItem('cc-kit-seen.' + currentId()) || '[]'); } catch (e) {}
  const have = kit().filter(k => k.have).map(k => k.id), fresh = kit().filter(k => k.have && !seen.includes(k.id) && k.id !== 'cup');
  if (fresh.length && seen.length) toast(`New kit: ${fresh.map(k => k.name).join(', ')}. ${fresh[0].opens} is open.`);
  try { localStorage.setItem('cc-kit-seen.' + currentId(), JSON.stringify(have)); } catch (e) {}
}

export function renderMap() {
  const rk = rank(), hint = document.getElementById('hshint');     // the install tip lives on the map; keep it across redraws
  $('map').innerHTML = `
  <button class="mapme" id="mapme">${avatar(S.profile.look, S, 64)}
   <span><b>${esc(S.profile.name)}</b><i>${rk.title} &middot; ${rk.badges} badge${rk.badges === 1 ? '' : 's'}</i></span></button>
  <div class="regions">${REGIONS.map(r => {
    const book = badgeBook(r.id), pct = Math.round(100 * book.earned / book.slots);
    const walk = TRAIL_ON && r.trail, wl = walk && r.habitats.map(h => lockOf(h)).find(Boolean);
    const places = walk ? `<button class="place" data-go="${r.habitats[0]}"><b>Walk the trail</b><i>${r.trailBlurb || 'Explore on foot.'}</i><span class="chev" aria-hidden="true">&rsaquo;</span></button>${wl ? `<div class="place locked"><i>${wl.text}</i></div>` : ''}`
      : r.habitats.map(hid => { const h = HABITATS[hid], lock = lockOf(hid);
      return lock ? `<div class="place locked"><b>${h.name}</b><i>${lock.text}</i></div>`
                  : `<button class="place" data-go="${hid}"><b>${h.name}</b><i>${h.blurb || ''}</i><span class="chev" aria-hidden="true">&rsaquo;</span></button>`; }).join('');
    return `<div class="region">
     <div class="rtop">${(BANNERS[r.id] || (() => ''))()}
      <button class="about" data-about="${r.id}" aria-label="About ${r.name}">?</button>
      <div class="rhead"><b>${r.name}</b><span>${r.where}</span></div></div>
     <div class="rbody">
      <div class="rprog"><div class="bar"><i style="width:${Math.max(pct, book.earned ? 3 : 0)}%"></i></div><em>${book.earned} of ${book.slots} badges</em></div>
      <div class="rblurb" id="about-${r.id}" hidden>${spk(r.blurb)}${r.blurb}</div>
      <div class="places">${places}</div></div></div>`; }).join('')}</div>`;
  if (hint) $('map').prepend(hint);
  $('map').querySelectorAll('[data-about]').forEach(b => b.onclick = () => { const el = $('about-' + b.dataset.about); el.hidden = !el.hidden; });
  $('map').querySelectorAll('[data-go]').forEach(b => b.onclick = () => enterHabitat(b.dataset.go));
  $('mapme').onclick = () => show('me');
  announceNewKit();
}
