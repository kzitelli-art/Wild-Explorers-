/* ============ MUSEUM ============
   A freeform case: drag, rotate, pin. Never a grid. Positions persist exactly. */
import { byId, art, artFit, HABITATS, REGIONS } from './data.js';
import { S, save, player } from './state.js';
import { mastered } from './research.js';
import { COARSE } from './render.js';
import { $, toast, esc } from './ui.js';

const foam = $('foam');
export const museum = { sel: null, tab: null };

/* One case per region, and a wall of trophy plaques for fish. Which case an
   animal sits in comes from its habitat, so nothing new is stored, and every
   position he chose stays exactly where he put it. */
export const caseOf = id => { const s = byId(id), h = s && HABITATS[s.habitat]; return !h ? null : h.encounter === 'fish' ? 'fish' : h.region; };
const CASES = () => [...REGIONS.map(r => ({ id: r.id, name: r.name })), { id: 'fish', name: 'Fish' }];
const inches = mm => { const v = Math.round(mm / 25.4 * 2) / 2; return (v % 1 ? Math.floor(v) + '½' : v) + ' in'; };
function tabs() {
  const el = $('casetabs'); if (!el) return;
  const n = id => S.placed.filter(p => caseOf(p.id) === id).length;
  el.innerHTML = CASES().map(c => `<button class="ctab${c.id === museum.tab ? ' on' : ''}${c.id === 'fish' ? ' fishtab' : ''}" data-c="${c.id}" role="tab" aria-selected="${c.id === museum.tab}">${esc(c.name)}<b>${n(c.id)}</b></button>`).join('');
  const on = el.querySelector('.ctab.on');                       // keep the open case's tab in view on a phone
  if (on && (on.offsetLeft < el.scrollLeft || on.offsetLeft + on.offsetWidth > el.scrollLeft + el.clientWidth)) el.scrollLeft = on.offsetLeft - 12;
  el.querySelectorAll('.ctab').forEach(b => b.onclick = () => { museum.tab = b.dataset.c; museum.sel = null; renderCase(); });
}

export function renderCase() {
  [...foam.querySelectorAll('.spec')].forEach(n => n.remove());
  if (museum.sel && caseOf(museum.sel.id)) museum.tab = caseOf(museum.sel.id);
  if (!museum.tab) { const last = [...S.placed].reverse().find(p => caseOf(p.id)); museum.tab = last ? caseOf(last.id) : REGIONS[0].id; }
  tabs(); $('mcase').classList.toggle('fishwall', museum.tab === 'fish');
  const shown = S.placed.filter(p => byId(p.id) && caseOf(p.id) === museum.tab);   // a species this build does not know stays in the save, unseen
  // place anything that has never had a position, and rescue anything that
  // ended up outside the case after a rotation or a smaller screen
  const W = foam.clientWidth, H = foam.clientHeight;
  if (W > 40 && H > 40) {
    const wall = museum.tab === 'fish', mx = wall ? Math.min(120, W / 4) : 34, my = wall ? 80 : 34;   // plaques are wide
    const cols = Math.max(wall ? 1 : 2, Math.floor(W / (wall ? 250 : 130))), step = W / cols;
    let slot = shown.filter(p => p.x != null).length;
    shown.forEach(p => {
      if (p.x == null || p.y == null) {
        const c = slot % cols, r = Math.floor(slot / cols); slot++;
        p.x = Math.round(step * (c + .5) + (Math.random() - .5) * 18);
        p.y = Math.round(Math.min(H - 70, (wall ? 110 : 80) + r * Math.min(wall ? 190 : 150, H / 4)) + (Math.random() - .5) * 14);
      }
      p.x = Math.max(mx, Math.min(W - mx, p.x));
      p.y = Math.max(my, Math.min(H - my, p.y));
    });
  }
  const who = esc(player());
  shown.forEach(p => {
    const s = byId(p.id), rec = S.found[p.id] || {}, sc = p.mul || 1, el = document.createElement('div');
    el.className = 'spec' + (p.pinned ? ' pinned' : '') + (museum.sel === p ? ' sel' : '');
    el.style.cssText = `left:${p.x}px;top:${p.y}px;transform:translate(-50%,-50%) rotate(${p.rot}deg)`;
    el.dataset.id = p.id;
    if (museum.tab === 'fish') el.innerHTML = s.fish ? `<div class="plaque">${artFit(s, Math.round(Math.max(96, Math.min(230, 70 + (p.mm || s.mm) * .28))))}<div class="brass">${esc(s.name.toUpperCase())} &middot; ${inches(p.mm || s.mm)}</div></div>`
      : `<div class="plaque">${artFit(s, 110)}<div class="brass">${esc(s.name.toUpperCase())}</div></div>`;
    else if (p.pinned && p.released) el.innerHTML = `<div class="cardmount">${art(s, .68 * sc)}<div class="mountcap">PUT BACK &middot; ${esc((rec.place || '').split(',')[0]) || 'ALIVE'}</div></div>`;
    else if (p.pinned && s.mount === 'jar') el.innerHTML = `<div class="jarmount">${art(s, .75 * sc)}<div class="mountcap">SPECIMEN JAR</div></div>`;
    else el.innerHTML = art(s, (COARSE ? .85 : 1) * sc);
    if (p.pinned && museum.tab !== 'fish') {
      if (s.mount === 'pin' && !p.released) { const pin = document.createElement('div'); pin.className = 'pinhead'; el.appendChild(pin); }
      const studied = rec.state === 'studied', mast = mastered(s), lab = document.createElement('div');
      lab.className = 'label' + (mast ? ' gold' : '');
      lab.innerHTML = `<b>${mast ? '<span class="star">&#9733;</span> ' : ''}${s.name.toUpperCase()}</b>` +
        `<i>${studied ? s.sci : '— not yet studied —'}</i>` +
        `<b style="opacity:.7">${p.mm || s.mm} mm &middot; ${esc(rec.place || '')}</b><em>Found by ${who}</em>` +
        (rec.wild ? `<span class="stampw">WILD FIND &mdash; ${esc(rec.wild.place || 'outside')}</span>` : '') +
        (rec.physical ? `<span class="stampr">REAL SPECIMEN &#10003;</span>` : '');
      el.appendChild(lab); requestAnimationFrame(() => lab.style.top = (el.offsetHeight / 2 + 10) + 'px');
    }
    foam.appendChild(el); hookDrag(el, p);
  });
  $('empty').style.display = shown.length ? 'none' : 'grid';
  $('empty').innerHTML = museum.tab === 'fish' ? 'No fish on the wall yet.<br>Find the fishing hole by the creek.' : 'Nothing here yet.<br>Go turn something over.';
  const t = $('mtools'), sel = museum.sel;
  t.classList.toggle('has-sel', !!sel);
  if (sel) {
    const ss = byId(sel.id);
    $('mwho').textContent = ss.name + '  ·  ' + (ss.fish ? inches(sel.mm || ss.mm) : (sel.mm || ss.mm) + ' mm');
    $('pin').textContent = sel.released ? 'Set it down' : 'Pin it';
    const sw = $('swap');
    sw.style.display = ss.mount === 'photo' ? 'none' : 'inline-block';
    sw.textContent = sel.released ? 'Pin it instead' : 'Let it go';
    $('rot').value = sel.rot;
    $('pin').style.display = sel.pinned ? 'none' : 'block';
    $('unpin').style.display = sel.pinned ? 'block' : 'none';
  }
}
function hookDrag(el, p) {
  el.addEventListener('pointerdown', e => {
    e.preventDefault(); museum.sel = p; renderCase(); if (p.pinned) return;
    const node = [...foam.querySelectorAll('.spec')].find(n => n.dataset.id === p.id);
    const R = foam.getBoundingClientRect(); node.setPointerCapture(e.pointerId);
    const mx = museum.tab === 'fish' ? Math.min(120, R.width / 4) : 30, my = museum.tab === 'fish' ? 80 : 30;
    const mv = ev => { p.x = Math.max(mx, Math.min(R.width - mx, ev.clientX - R.left));
      p.y = Math.max(my, Math.min(R.height - my, ev.clientY - R.top)); node.style.left = p.x + 'px'; node.style.top = p.y + 'px'; };
    const up = () => { node.removeEventListener('pointermove', mv); node.removeEventListener('pointerup', up); node.removeEventListener('pointercancel', up); save(); };
    node.addEventListener('pointermove', mv); node.addEventListener('pointerup', up); node.addEventListener('pointercancel', up); });
}
export function initMuseum() {
  $('rot').oninput = e => { const sel = museum.sel; if (!sel || sel.pinned) return; sel.rot = +e.target.value;
    const n = [...foam.querySelectorAll('.spec')].find(x => x.dataset.id === sel.id);
    if (n) n.style.transform = `translate(-50%,-50%) rotate(${sel.rot}deg)`; };
  $('rot').onchange = save;
  $('pin').onclick = () => { if (museum.sel) { museum.sel.pinned = true; renderCase(); save(); } };
  $('unpin').onclick = () => { if (museum.sel) { museum.sel.pinned = false; renderCase(); save(); } };
  $('swap').onclick = () => { const sel = museum.sel; if (!sel) return;
    sel.released = !sel.released; renderCase(); save();
    toast(sel.released ? 'Put back where it was found.' : 'Mounted in the case.'); };
  foam.addEventListener('pointerdown', e => { if (e.target === foam || e.target.classList.contains('glass') ||
    e.target.classList.contains('empty')) { museum.sel = null; renderCase(); } });
}
