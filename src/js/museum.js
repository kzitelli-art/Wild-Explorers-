/* ============ MUSEUM ============
   A freeform case: drag, rotate, pin. Never a grid. Positions persist exactly. */
import { byId, art, artFit, HABITATS, REGIONS, inForm } from './data.js';
import { S, save, player } from './state.js';
import { mastered } from './research.js';
import { COARSE } from './render.js';
import { $, toast, esc } from './ui.js';
import { currentId } from './explorers.js';
import { SFX } from './sound.js';
import { snapCase } from './snapshot.js';
import { CASE_KINDS, caseKind } from './cases.js';

const foam = $('foam');
export const museum = { sel: null, tab: null };

/* Five cases in each world (rare, insects, spiders & crawlers, reptiles, amphibians) and a wall of
   trophy plaques for fish. Which case an animal sits in is worked out from its data, so nothing new
   is stored and every position he chose stays exactly where he put it. A case id is "<world>/<kind>". */
export const caseOf = id => { const s = byId(id), h = s && HABITATS[s.habitat], k = caseKind(s, h); return !k ? null : k === 'fish' ? 'fish' : (h.region || '') + '/' + k; };
export const worldOf = tab => !tab ? null : tab === 'fish' ? 'fish' : tab.split('/')[0];
const WORLDS = () => [...REGIONS.map(r => ({ id: r.id, name: r.name })), { id: 'fish', name: 'Fish' }];
const inches = mm => { const v = Math.round(mm / 25.4 * 2) / 2; return (v % 1 ? Math.floor(v) + '½' : v) + ' in'; };
/** the case a world opens on: the one holding the animal placed most recently there (or the first case) */
const openCase = w => { if (w === 'fish') return 'fish'; const last = [...S.placed].reverse().find(p => worldOf(caseOf(p.id)) === w); return last ? caseOf(last.id) : w + '/' + CASE_KINDS[1].id; };
function tabs() {
  const el = $('casetabs'); if (!el) return;
  const world = worldOf(museum.tab), n = id => S.placed.filter(p => byId(p.id) && worldOf(caseOf(p.id)) === id).length;
  /* short names (first word) and the count only on the open world, so all five fit on a phone without sideways scrolling */
  el.innerHTML = WORLDS().map(c => `<button class="ctab${c.id === world ? ' on' : ''}${c.id === 'fish' ? ' fishtab' : ''}" data-c="${c.id}" role="tab" aria-selected="${c.id === world}" aria-label="${esc(c.name)}, ${n(c.id)} mounted"><span class="cn">${esc(c.name.split(' ')[0])}</span>${c.id === world ? `<b>${n(c.id)}</b>` : ''}</button>`).join('');
  const on = el.querySelector('.ctab.on');                       // keep the open world's tab in view on a phone
  if (on && (on.offsetLeft < el.scrollLeft || on.offsetLeft + on.offsetWidth > el.scrollLeft + el.clientWidth)) el.scrollLeft = on.offsetLeft - 12;
  el.querySelectorAll('.ctab').forEach(b => b.onclick = () => { if (b.dataset.c === world) return; museum.tab = openCase(b.dataset.c); museum.sel = null; resetTouch(); renderCase(); });
  /* the second row: this world's five cases, each with its count; an empty one is dimmed but still opens */
  const row = $('casechips'); if (!row) return;
  row.hidden = world === 'fish';
  if (world === 'fish') { row.innerHTML = ''; return; }
  const k = id => S.placed.filter(p => byId(p.id) && caseOf(p.id) === world + '/' + id).length;
  row.innerHTML = CASE_KINDS.map(c => { const cnt = k(c.id), id = world + '/' + c.id;
    return `<button class="cchip${id === museum.tab ? ' on' : ''}${cnt ? '' : ' none'}${c.id === 'rare' ? ' rarechip' : ''}" data-k="${c.id}" role="tab" aria-selected="${id === museum.tab}" aria-label="${esc(c.name)}, ${cnt} mounted">${c.id === 'rare' ? '<span class="rstar" aria-hidden="true">&#9733;</span>' : ''}<span class="cn">${esc(c.name)}</span><b>${cnt}</b></button>`; }).join('');
  const co = row.querySelector('.cchip.on');
  if (co && (co.offsetLeft < row.scrollLeft || co.offsetLeft + co.offsetWidth > row.scrollLeft + row.clientWidth)) row.scrollLeft = Math.max(0, co.offsetLeft - 12);
  row.querySelectorAll('.cchip').forEach(b => b.onclick = () => { museum.tab = world + '/' + b.dataset.k; museum.sel = null; resetTouch(); renderCase(); });
}

export function renderCase() {
  if (museum.sel && caseOf(museum.sel.id)) museum.tab = caseOf(museum.sel.id);
  if (!museum.tab || (museum.tab !== 'fish' && !museum.tab.includes('/'))) { const last = [...S.placed].reverse().find(p => caseOf(p.id)); museum.tab = last ? caseOf(last.id) : REGIONS[0].id + '/' + CASE_KINDS[1].id; }
  tabs(); $('mcase').classList.toggle('fishwall', museum.tab === 'fish'); $('mcase').classList.toggle('rarecase', /\/rare$/.test(museum.tab));
  const shown = S.placed.filter(p => byId(p.id) && caseOf(p.id) === museum.tab);   // a species this build does not know stays in the save, unseen
  // Positions are on the case's board, not the window: a small screen never moves anything.
  // Only a piece with no position yet is placed: in an empty spot in the part he is looking at.
  const W = foam.clientWidth, H = foam.clientHeight, wall = museum.tab === 'fish';
  sizeBoard(shown.filter(p => p.x != null), W, H);                // so the first fit knows the real board
  let placedNew = false;
  if (W > 40 && H > 40) {
    const v = viewOf(museum.tab, W, H), vx = -v.px / v.z, vy = -v.py / v.z, vw = W / v.z, vh = H / v.z;
    const sx = wall ? 250 : 130, sy = wall ? 190 : 140, taken = shown.filter(p => p.x != null && p.y != null);
    shown.forEach(p => {
      if (p.x != null && p.y != null && isFinite(p.x) && isFinite(p.y)) return;
      let spot = null;
      for (let r = 0; r < 40 && !spot; r++) for (let c = 0; c < Math.max(1, Math.floor(vw / sx)) && !spot; c++) {
        const q = { x: Math.round(vx + sx * (c + .5)), y: Math.round(vy + (wall ? 110 : 80) + r * sy) };
        if (q.x > 0 && q.y > 0 && taken.every(t => Math.hypot(t.x - q.x, t.y - q.y) > Math.min(sx, sy) * .7)) spot = q;
      }
      spot = spot || { x: Math.round(vx + vw / 2), y: Math.round(vy + vh / 2) };
      p.x = spot.x + Math.round((Math.random() - .5) * 14); p.y = spot.y + Math.round((Math.random() - .5) * 10);
      taken.push(p); placedNew = true;
    });
  }
  if (placedNew) save();                                           // a new piece keeps the spot it was given
  [...board.querySelectorAll('.spec')].forEach(n => n.remove());
  sizeBoard(shown, W, H); applyView();
  shown.forEach(p => {
    const s = inForm(byId(p.id), p.morph), rec = S.found[p.id] || {}, sc = p.mul || 1, el = document.createElement('div');
    el.className = 'spec' + (p.pinned ? ' pinned' : ' lifted') + (museum.sel === p ? ' sel' : '') + (justPinned === p ? ' pinning' : '');
    el.style.cssText = `left:${p.x}px;top:${p.y}px;transform:translate(-50%,-50%) rotate(${p.rot}deg)`;
    el.dataset.id = p.id;
    if (museum.tab === 'fish') el.innerHTML = s.fish ? `<div class="plaque">${artFit(s, Math.round(Math.max(96, Math.min(230, 70 + (p.mm || s.mm) * .28))))}<div class="brass">${esc(s.name.toUpperCase())} &middot; ${inches(p.mm || s.mm)}</div></div>`
      : `<div class="plaque">${artFit(s, 110)}<div class="brass">${esc(s.name.toUpperCase())}</div></div>`;
    else el.innerHTML = art(s, (COARSE ? .85 : 1) * sc);           // the animal alone: no card or jar around it (Kameron: nothing more)
    if (p.pinned && museum.tab !== 'fish') {
      if (s.mount === 'pin' && !p.released) { const pin = document.createElement('div'); pin.className = 'pinhead'; el.appendChild(pin); }
      const mast = mastered(s), lab = document.createElement('div');
      lab.className = 'label' + (mast ? ' gold' : '');
      // a tiny label just under the animal: its name and nothing more (the full record is in the Field Guide)
      lab.innerHTML = `<b>${mast ? '<span class="star">&#9733;</span> ' : ''}${esc(s.name.toUpperCase())}</b>`;
      el.appendChild(lab);                                    // sits just under the animal (CSS: top 100%)
    }
    if (!p.pinned && museum.sel === p) { const h = document.createElement('div'); h.className = 'pinhint'; h.textContent = 'Tap to pin'; el.appendChild(h); }   // only on the one he is holding: pinning is never required
    board.appendChild(el);
  });
  $('empty').style.display = shown.length ? 'none' : 'grid';
  $('empty').innerHTML = museum.tab === 'fish' ? 'No fish on the wall yet.<br>Find the fishing hole by the creek.' : 'Nothing here yet.<br>Go turn something over.';
  updateTools();
  if (refit === museum.tab) { const t = refit; requestAnimationFrame(() => requestAnimationFrame(() => { if (refit !== t || museum.tab !== t) return; refit = null;
    const W2 = foam.clientWidth, H2 = foam.clientHeight; if (W2 < 40 || H2 < 40) return;
    settleFit(t, W2, H2, false); })); }
}
function updateTools() {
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
/* Placing works like pinning a real specimen. Drag a pinned one and the pin
   comes out; it floats while he moves it and stays lifted where he lets go.
   Tap a lifted one to pick it up (it shows "Tap to pin"), tap again and the
   pin goes in, and its label appears underneath. Tapping a pinned one only
   selects it. Pinning is never required. */
let justPinned = null;
function pinIt(p) { p.pinned = true; justPinned = p; SFX.pin(); renderCase(); save(); setTimeout(() => { if (justPinned === p) justPinned = null; }, 500); }
const nodeOf = p => p && [...board.querySelectorAll('.spec')].find(n => n.dataset.id === p.id);
/** select in place: no redraw, so a finger already on a piece keeps hold of it */
function select(p) {
  museum.sel = p;
  board.querySelectorAll('.spec').forEach(n => { const on = !!p && n.dataset.id === p.id; n.classList.toggle('sel', on); if (!on) n.querySelectorAll('.pinhint').forEach(h => h.remove()); });
  const n = nodeOf(p);
  if (p && !p.pinned && n && !n.querySelector('.pinhint')) { const h = document.createElement('div'); h.className = 'pinhint'; h.textContent = 'Tap to pin'; n.appendChild(h); }
  updateTools();
}

/* ---------- the board: zoom out to see everything, in to arrange ---------- */
const BOARD_MAX = 6000, ZMAX = 2.5;
const pts = new Map(); let start = null, drag = null;
/** forget any half-finished touch: when the museum is shown again or the case changes */
export function resetTouch() { pts.clear(); start = null; drag = null; }
const board = document.createElement('div'); board.className = 'board'; foam.prepend(board);
let bw = 1000, bh = 800;
function sizeBoard(list, W, H) {
  bw = Math.max(W, 1000, ...list.map(p => (p.x || 0) + 160)); bh = Math.max(H, 760, ...list.map(p => (p.y || 0) + 160));
  board.style.width = bw + 'px'; board.style.height = bh + 'px';
}
const viewKey = () => 'cc-view.' + currentId();
let views = null;
const loadViews = () => { if (!views || views._who !== currentId()) { try { views = JSON.parse(localStorage.getItem(viewKey()) || '{}'); } catch (e) { views = {}; } views._who = currentId(); } return views; };
const saveViews = () => { try { const { _who, ...v } = views; localStorage.setItem(viewKey(), JSON.stringify(v)); } catch (e) {} };
/** the view for a case: remembered, or (the first time) everything in sight */
function viewOf(tab, W, H) {
  const vs = loadViews();
  if (W < 40 || H < 40) return vs[tab] || { z: 1, px: 0, py: 0 };     // the case is hidden: work nothing out, remember nothing
  if (!vs[tab]) { vs[tab] = { z: 1, px: 0, py: 0 }; const list = S.placed.filter(p => caseOf(p.id) === tab && p.x != null);
    if (list.some(p => p.x < 110 || p.x > W - 110 || p.y > H - 170)) { vs[tab] = fitView(list, W, H); refit = tab; } }   // a rough fit now, the measured one once the pieces are drawn
  return vs[tab];
}
let refit = null;
/** the pieces' real outline in board units, or null if they are not drawn yet. Pinned labels keep about the
    same size on screen at any zoom, so they are measured apart, as how far (in screen px) they reach past it. */
function measured(n) {
  const els = [...board.querySelectorAll('.spec')]; if (!els.length || els.length !== n) return null;
  const br = board.getBoundingClientRect(), k = br.width / (board.offsetWidth || 1) || 1;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  const box = sel => { const out = []; els.forEach(e => [...(sel ? e.querySelectorAll(sel) : [e])].forEach(n => { const r = n.getBoundingClientRect(); if (r.width) out.push(r); })); return out; };
  [...box(''), ...box('.plaque,.cardmount,.jarmount')].forEach(r => {
    x0 = Math.min(x0, (r.left - br.left) / k); x1 = Math.max(x1, (r.right - br.left) / k); y0 = Math.min(y0, (r.top - br.top) / k); y1 = Math.max(y1, (r.bottom - br.top) / k); });
  if (!(x1 > x0)) return null;
  const o = { l: 0, r: 0, t: 0, b: 0 };
  box('.label').forEach(r => { const L = r.left - br.left, R = r.right - br.left, T = r.top - br.top, B = r.bottom - br.top;
    o.l = Math.max(o.l, x0 * k - L); o.r = Math.max(o.r, R - x1 * k); o.t = Math.max(o.t, y0 * k - T); o.b = Math.max(o.b, B - y1 * k); });
  return { x0, y0, x1, y1, o };
}
function fitView(list, W, H) {
  if (!list.length) return { z: 1, px: 0, py: 0 };
  const m = measured(list.length);
  if (m) {                                                   // frame the real outline: as big as the case allows, never past 100%
    const mg = 14, bot = 64, o = m.o, aw = W - 2 * mg - o.l - o.r, ah = H - mg - bot - o.t - o.b, bwid = m.x1 - m.x0, bhei = m.y1 - m.y0;   // bot: the zoom bar sits over the case's foot
    const z = Math.max(zmin(), Math.min(1, aw / bwid, ah / bhei));
    return { z, px: mg + o.l + (aw - bwid * z) / 2 - m.x0 * z, py: mg + o.t + (ah - bhei * z) / 2 - m.y0 * z };
  }
  const wall = museum.tab === 'fish', mx = wall ? 140 : 110, top = wall ? 100 : 70, bot = wall ? 100 : 170;   // room for the paper labels under pinned pieces
  const x0 = Math.min(...list.map(p => p.x)) - mx, x1 = Math.max(...list.map(p => p.x)) + mx, y0 = Math.min(...list.map(p => p.y)) - top, y1 = Math.max(...list.map(p => p.y)) + bot;
  const z = Math.max(zmin(), Math.min(1.4, W / (x1 - x0), H / (y1 - y0)));
  return { z, px: (W - (x0 + x1) * z) / 2, py: (H - (y0 + y1) * z) / 2 };
}
const zmin = () => Math.max(.2, Math.min(1, foam.clientWidth / bw, foam.clientHeight / bh) * .9);
function applyView(save = false) {
  const W = foam.clientWidth, H = foam.clientHeight;
  if (W < 40 || H < 40) return;                                           // hidden: try again when it is shown
  const v = viewOf(museum.tab, W, H);
  v.z = Math.max(zmin(), Math.min(ZMAX, v.z));
  const keep = 80;                                         // never lose the board off screen
  v.px = Math.min(W - keep, Math.max(keep - bw * v.z, v.px)); v.py = Math.min(H - keep, Math.max(keep - bh * v.z, v.py));
  board.style.transform = `translate(${v.px}px,${v.py}px) scale(${v.z})`; board.style.setProperty('--z', v.z);
  const zl = $('zlevel'); if (zl) zl.textContent = Math.round(v.z * 100) + '%';
  if (save) saveViews();
}
const toBoard = (cx, cy) => { const R = foam.getBoundingClientRect(), v = viewOf(museum.tab, R.width, R.height); return { x: (cx - R.left - v.px) / v.z, y: (cy - R.top - v.py) / v.z }; };
/** zoom by a factor, keeping the point (fx, fy) in the case where it is */
function zoomAt(f, fx, fy) {
  const v = viewOf(museum.tab, foam.clientWidth, foam.clientHeight), z = Math.max(zmin(), Math.min(ZMAX, v.z * f)), k = z / v.z;
  v.px = fx - (fx - v.px) * k; v.py = fy - (fy - v.py) * k; v.z = z; applyView(true);
}
export function showAll() {
  const W = foam.clientWidth, H = foam.clientHeight, vs = loadViews();
  refit = null; settleFit(museum.tab, W, H, true);
}
/** fit, then fit again: the labels' size follows the zoom, so a second or third look settles it (and Show all always lands on the same view) */
function settleFit(t, W, H, keep) {
  const list = S.placed.filter(p => caseOf(p.id) === t && p.x != null), vs = loadViews();
  for (let i = 0; i < 4; i++) { const z0 = vs[t] && vs[t].z; vs[t] = fitView(list, W, H); applyView(keep && i === 3); if (z0 && Math.abs(vs[t].z - z0) < .002) { if (keep) applyView(true); break; } }
}
function initBoard() {
  const zb = document.createElement('div'); zb.className = 'zoombar';
  zb.innerHTML = `<button id="zout" aria-label="Zoom out">&minus;</button><span id="zlevel">100%</span><button id="zin" aria-label="Zoom in">+</button><button id="zfit">Show all</button><button id="zsnap" aria-label="Save a picture of my case">&#128247;</button>`;
  foam.appendChild(zb);
  zb.addEventListener('pointerdown', e => e.stopPropagation());
  $('zin').onclick = () => zoomAt(1.25, foam.clientWidth / 2, foam.clientHeight / 2);
  $('zout').onclick = () => zoomAt(.8, foam.clientWidth / 2, foam.clientHeight / 2);
  $('zfit').onclick = showAll;
  $('zsnap').onclick = () => { SFX.pin(); snapCase(museum.tab, caseOf); };
  /* Every finger goes through here. One finger on a piece moves it (after a
     small dead zone, keeping where he grabbed it); one finger on empty space
     pans; a second finger anywhere makes it a pinch, and a piece that was being
     moved goes straight back where it was. A tap on empty space puts the
     selection down. */
  const local = e => { const R = foam.getBoundingClientRect(); return { x: e.clientX - R.left, y: e.clientY - R.top }; };
  const curView = () => viewOf(museum.tab, foam.clientWidth, foam.clientHeight);
  const snapshot = moved => ({ v: { ...curView() }, pts: new Map([...pts].map(([k, q]) => [k, { ...q }])), moved });
  const capture = id => { try { foam.setPointerCapture(id); } catch (err) {} };
  function endDrag(how) {
    const d = drag; drag = null; if (!d) return;
    const p = d.p;
    if (how === 'cancel') { p.x = d.x0; p.y = d.y0; p.pinned = d.pinned0; renderCase(); return; }
    if (how === 'tap') { if (!d.pinned0 && d.wasSel) pinIt(p); else select(p); return; }
    sizeBoard(S.placed.filter(q => caseOf(q.id) === museum.tab), foam.clientWidth, foam.clientHeight); save(); renderCase();
  }
  foam.addEventListener('pointerdown', e => {
    if (e.target.closest('.zoombar')) return;
    pts.set(e.pointerId, local(e)); capture(e.pointerId);
    if (drag) endDrag('cancel');                                   // a second finger: it is a pinch
    const sp = e.target.closest('.spec');
    if (sp && pts.size === 1) {
      e.preventDefault();
      const p = S.placed.find(q => q.id === sp.dataset.id); if (!p) return;
      const b = toBoard(e.clientX, e.clientY);
      drag = { p, id: e.pointerId, x0: p.x, y0: p.y, pinned0: p.pinned, wasSel: museum.sel === p, dx: p.x - b.x, dy: p.y - b.y, cx: e.clientX, cy: e.clientY, moved: false, node: sp };
      select(p); start = null; return;
    }
    start = snapshot(pts.size > 1);
  });
  foam.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, local(e));
    if (drag && drag.id === e.pointerId) {
      if (!drag.moved && Math.hypot(e.clientX - drag.cx, e.clientY - drag.cy) < (COARSE ? 12 : 8)) return;
      const p = drag.p, node = drag.node;
      if (!drag.moved) { drag.moved = true;
        if (p.pinned) { p.pinned = false; SFX.unpin(); node.classList.remove('pinned'); node.classList.add('lifted'); node.querySelectorAll('.label,.pinhead').forEach(n => n.remove()); }
        node.querySelectorAll('.pinhint').forEach(n => n.remove()); node.classList.add('dragging'); }
      const b = toBoard(e.clientX, e.clientY), m = museum.tab === 'fish' ? 100 : 26;
      p.x = Math.round(Math.max(m, Math.min(BOARD_MAX, b.x + drag.dx))); p.y = Math.round(Math.max(m, Math.min(BOARD_MAX, b.y + drag.dy)));
      node.style.left = p.x + 'px'; node.style.top = p.y + 'px';
      return;
    }
    if (!start) return;
    const v = curView(), ids = [...pts.keys()];
    if (ids.length >= 2 && start.pts.size >= 2) {
      const [a, b] = ids, a0 = start.pts.get(a), b0 = start.pts.get(b), a1 = pts.get(a), b1 = pts.get(b);
      if (!a0 || !b0) { start = snapshot(true); return; }
      const d0 = Math.hypot(a0.x - b0.x, a0.y - b0.y) || 1, d1 = Math.hypot(a1.x - b1.x, a1.y - b1.y);
      const m0 = { x: (a0.x + b0.x) / 2, y: (a0.y + b0.y) / 2 }, m1 = { x: (a1.x + b1.x) / 2, y: (a1.y + b1.y) / 2 };
      const z = Math.max(zmin(), Math.min(ZMAX, start.v.z * d1 / d0)), k = z / start.v.z;
      v.z = z; v.px = m1.x - (m0.x - start.v.px) * k; v.py = m1.y - (m0.y - start.v.py) * k; start.moved = true;
    } else if (ids.length >= 2) { start = snapshot(true); return; }
    else {
      const q0 = start.pts.get(e.pointerId), q1 = pts.get(e.pointerId); if (!q0) { start = snapshot(true); return; }
      if (Math.hypot(q1.x - q0.x, q1.y - q0.y) > 6) start.moved = true;
      if (start.moved) { v.px = start.v.px + q1.x - q0.x; v.py = start.v.py + q1.y - q0.y; }
    }
    applyView();
  });
  const end = e => {
    if (!pts.has(e.pointerId)) return;
    pts.delete(e.pointerId);
    if (drag && drag.id === e.pointerId) { endDrag(e.type === 'pointerup' ? (drag.moved ? 'moved' : 'tap') : 'cancel'); start = pts.size ? snapshot(true) : null; return; }
    if (start && !start.moved && !pts.size) select(null);
    if (start && start.moved) saveViews();
    start = pts.size ? snapshot(true) : null;                     // the finger still down carries on panning
  };
  foam.addEventListener('pointerup', end); foam.addEventListener('pointercancel', end); foam.addEventListener('lostpointercapture', end);
  addEventListener('resize', () => applyView());                  // rotating the iPad
  foam.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault();      // trackpad pinch, or ctrl + wheel
    const q = local(e); zoomAt(Math.exp(-e.deltaY * .01), q.x, q.y); }, { passive: false });
}
export function initMuseum() {
  $('rot').oninput = e => { const sel = museum.sel; if (!sel || sel.pinned) return; sel.rot = +e.target.value;
    const n = [...foam.querySelectorAll('.spec')].find(x => x.dataset.id === sel.id);
    if (n) n.style.transform = `translate(-50%,-50%) rotate(${sel.rot}deg)`; };
  $('rot').onchange = save;
  $('pin').onclick = () => { if (museum.sel) pinIt(museum.sel); };
  $('unpin').onclick = () => { if (museum.sel) { museum.sel.pinned = false; SFX.unpin(); renderCase(); save(); } };
  $('swap').onclick = () => { const sel = museum.sel; if (!sel) return;
    sel.released = !sel.released; renderCase(); save();
    toast(sel.released ? 'Put back where it was found.' : 'Mounted in the case.'); };
  initBoard();
}
