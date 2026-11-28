/* ============ GUIDE, RESEARCH, FIELD RECORD ============ */
import { SPECIES, REGIONS, HABITATS, byId, art, artFit, LIFECYCLES } from './data.js';
import { SFX } from './sound.js';
import { F } from './field.js';
import { badgeBook } from './progress.js';
import { S, save, player, possessive } from './state.js';
import { rOf, mastered, RESEARCH } from './research.js';
import { photoGet, photoPut, photoDel, shrink } from './photos.js';
import { isSafePhoto } from './save.js';
import { $, card, openSheet, closeSheet, toast, spk, esc } from './ui.js';
import { renderCase } from './museum.js';
import { checkRewards, canBuddy } from './character.js';
import { cardHtml, factList, factsOf, tierTag, learned } from './cards.js';

let guideRegion = null;
function renderTray() {
  $('tray').innerHTML = SPECIES.filter(s => s.habitat === F.habitat).map(s => {
    const st = S.found[s.id] ? S.found[s.id].state : 'hidden';
    return `<div class="slot ${mastered(s) ? 'mastered' : ''}" data-id="${s.id}" title="${st === 'hidden' ? 'not yet found' : s.name}">${
      st === 'hidden' ? `<svg width="30" height="30"><circle cx="15" cy="15" r="4" fill="#2e2820"/></svg>` : art(s, .3)}</div>`; }).join('');
  document.querySelectorAll('.slot').forEach(el => el.onclick = () => {
    const s = byId(el.dataset.id); if (S.found[s.id]) detail(s); });
}
/* ---------- life cycles: the young and the grown-up of the same animal ---------- */
export const cycles = (st = S) => LIFECYCLES.map(c => { const stages = c.stages.map(byId).filter(Boolean);
  const got = stages.map(s => !!st.found[s.id] && st.found[s.id].state !== 'spotted');
  return { ...c, stages, got, done: stages.length > 1 && got.every(Boolean) }; }).filter(c => c.stages.length > 1);
function renderCycles(cyc) {
  $('guidegrid').innerHTML = `<div class="cycles">${cyc.map(c => `<div class="cycle${c.done ? ' done' : ''}" data-c="${c.id}">
    <div class="cyhead"><b>${esc(c.name)}</b>${c.done ? '<span class="cydone">&#9733; Complete</span>' : `<span>${c.got.filter(Boolean).length} of ${c.stages.length}</span>`}</div>
    <div class="cyrow">${c.stages.map((s, i) => `${i ? '<span class="cyarrow" aria-hidden="true">&rarr;</span>' : ''}<div class="cystage${c.got[i] ? ' got' : ''}">${artFit(s, 200)}<i>${esc((c.words || [])[i] || '')}</i><b>${c.got[i] ? esc(s.name) : '<span aria-hidden="true">?</span><span class="sr">Not yet found</span>'}</b></div>`).join('')}</div>
    ${c.done ? `<div class="cyfact">${spk(c.fact)}${esc(c.fact)}</div>` : `<div class="cyhint">Find ${c.got.map((g, i) => g ? null : 'the ' + ((c.words || [])[i] || 'other stage')).filter(Boolean).join(' and ')}.</div>`}</div>`).join('')}</div>`;
  $('guidegrid').querySelectorAll('.cycle.done').forEach(el => el.onclick = e => { if (e.target.closest('.spk')) return; el.classList.remove('morphing'); void el.offsetWidth; el.classList.add('morphing'); SFX.chime(); });
  renderTray();
}
export function renderGuide(region) {
  if (region) guideRegion = region;
  const rid = guideRegion || HABITATS[F.habitat].region;
  const cyc = cycles();
  $('guidechips').innerHTML = REGIONS.map(r => { const b = badgeBook(r.id);
    return `<button class="chip${r.id === rid ? ' on' : ''}" data-r="${r.id}" aria-label="${r.name}, ${b.earned} of ${b.slots}">${r.name.replace(/ (Rainforest|Desert)$/, '')}${r.id === rid ? ` <i>${b.earned}/${b.slots}</i>` : ''}</button>`; }).join('')
    + (cyc.length ? `<button class="chip cyc${rid === 'cycles' ? ' on' : ''}" data-r="cycles">Life cycles${rid === 'cycles' ? ` <i>${cyc.filter(c => c.done).length}/${cyc.length}</i>` : ''}</button>` : '');
  $('guidechips').querySelectorAll('.chip').forEach(c => c.onclick = () => renderGuide(c.dataset.r));
  if (rid === 'cycles') return renderCycles(cyc);
  $('guidegrid').innerHTML = SPECIES.filter(s => HABITATS[s.habitat].region === rid).map(s => {
    const f = S.found[s.id], st = f ? f.state : 'hidden', r = rOf(s.id);
    const n = RESEARCH.filter(x => x.ok(r, s)).length;
    const mast = mastered(s);
    const cls = mast ? 'mastered' : st === 'hidden' ? 'hidden-state' : st;
    const sub = { spotted: 'Seen' }[st] || '';
    const tg = st !== 'hidden' ? tierTag(s, 'raretag') : '';
    const star = /t-legendary/.test(tg) ? '<i class="rstar" role="img" aria-label="Legendary">&#9733;&#9733;</i>' : /t-rare/.test(tg) ? '<i class="rstar" role="img" aria-label="Rare">&#9733;</i>' : '';
    const hid = st === 'hidden';
    return `<div class="gcard ${cls}${s.rare ? ' rare' : ''}" data-id="${s.id}"${hid ? ' role="img" aria-label="Not yet found"' : ''}>${star}${
      (f && (f.wild || f.physical)) ? `<div class="wildtag" role="img" aria-label="${f.physical ? 'In the real case' : 'Found outside'}">${f.physical ? '&#10003;' : '&#9873;'}</div>` : ''}${artFit(s, 240)}
   ${hid ? '' : `<div class="gn">${esc(s.name)}${mast ? '<span class="sr"> Mastered</span>' : ''}</div>`}${sub ? `<div class="gs">${sub}</div>` : ''}
   ${hid ? '' : `<div class="dots" aria-hidden="true">${RESEARCH.map((_, k) => `<span class="dot ${k < n ? 'on' : ''}"></span>`).join('')}</div>`}</div>`; }).join('');
  document.querySelectorAll('.gcard').forEach(el => el.onclick = () => {
    const s = byId(el.dataset.id); if (S.found[s.id]) detail(s); });
  renderTray();
}

/* ---------- field record ----------
   Parent-entered. A game catch already earned the specimen; this adds the
   provenance: where it really was, when, what he said about it, and
   whether it made it into the real case on the shelf. */
const today = () => { const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const prettyDate = s => { if (!s) return ''; const [y, m, d] = s.split('-');
  return new Date(+y, +m - 1, +d).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' }); };

async function recordForm(s, kind) {
  const cur = (S.found[s.id] || {})[kind] || {};
  const wild = kind === 'wild', places = S.profile.places;
  let pending = cur.photo ? await photoGet(s.id + ':' + kind) : null;
  const paint = () => {
    card.innerHTML = `<h3>${wild ? 'Found in the wild' : 'Into the real case'}</h3>
   <div class="sci">${s.name}</div>
   <form class="recform" onsubmit="return false">
    <label>Date<input type="date" id="f-date" value="${esc(cur.date || today())}"></label>
    <label>Where<input type="text" id="f-place" list="places" value="${esc(cur.place || S.profile.place)}"></label>
    <datalist id="places">${places.map(p => `<option value="${esc(p)}">`).join('')}</datalist>
    ${wild ? `<label>What ${esc(player())} said about it<textarea id="f-note" rows="3"
      placeholder="Under a log by the creek. It squeaked.">${esc(cur.note || '')}</textarea></label>` : ''}
    <label>Photo${wild ? ' of the animal' : ' of the mounted specimen'}
     <input type="file" id="f-photo" accept="image/*" capture="environment"></label>
    <div class="photoprev" id="prev">${isSafePhoto(pending) ? `<img src="${pending}" alt="">
      <button type="button" class="tiny" id="dropphoto">Remove photo</button>` : '<span>No photo yet</span>'}</div>
   </form>
   <div class="btnrow">
    <button class="ghost" id="cancel">Cancel</button>
    ${cur.date ? `<button class="ghost danger" id="del">Delete</button>` : ''}
    <button id="ok">Save it</button></div>`;

    $('f-photo').onchange = async e => {
      const f = e.target.files && e.target.files[0]; if (!f) return;
      toast('Shrinking the photo…');
      try { pending = await shrink(f); paint(); } catch (err) { toast('Could not read that image.'); }
    };
    const dp = $('dropphoto');
    if (dp) dp.onclick = () => { pending = null; paint(); };
    $('cancel').onclick = () => detail(s);
    const del = $('del');
    if (del) del.onclick = async () => {
      const f = S.found[s.id]; if (f) f[kind] = null;
      await photoDel(s.id + ':' + kind); save(); renderGuide(); renderCase(); tally();
      toast('Record removed.'); detail(s);
    };
    $('ok').onclick = async () => {
      const f = S.found[s.id]; if (!f) return;
      const note = wild ? ($('f-note').value || '').trim() : '';
      f[kind] = { date: $('f-date').value || today(),
        place: ($('f-place').value || '').trim() || S.profile.place,
        note, photo: !!pending };
      if (pending) await photoPut(s.id + ':' + kind, pending); else await photoDel(s.id + ':' + kind);
      save(); renderGuide(); renderCase(); tally();
      toast(wild ? 'Wild find recorded.' : 'Added to the real case.');
      detail(s);
    };
  };
  openSheet(); paint();
}

async function recBlock(s, kind) {
  const r = (S.found[s.id] || {})[kind];
  const wild = kind === 'wild';
  if (!r) return `<button class="addrec" data-add="${kind}">${
    wild ? '+ Record a wild find' : '+ Mark it mounted in the real case'}</button>`;
  const img = r.photo ? await photoGet(s.id + ':' + kind) : null;
  return `<div class="rec ${kind}">
  <div class="rechead">${wild ? 'FOUND IN THE WILD' : 'IN ' + esc(possessive()).toUpperCase() + ' REAL CASE'}</div>
  <div class="recmeta">${prettyDate(r.date)}${r.place ? ' &middot; ' + esc(r.place) : ''}</div>
  ${isSafePhoto(img) ? `<img class="recphoto" src="${img}" alt="">` : ''}
  ${r.note ? `<div class="recnote">&ldquo;${esc(r.note)}&rdquo;</div>` : ''}
  <button class="tiny" data-add="${kind}">Edit</button></div>`;
}

/** the drawing as big as the screen allows. Tap anywhere to close. */
export function lookCloser(s) {
  const z = document.createElement('div'); z.className = 'lookcloser';
  const px = Math.min(innerWidth, innerHeight) * .86;
  z.innerHTML = `${artFit(s, px)}<span>${s.name}</span>`;
  z.onclick = () => z.remove();
  document.body.appendChild(z);
}
const buddyLabel = s => S.profile.buddy === s.id ? '&#128062; Your trail buddy &middot; tap to stop' : '&#128062; Make it my trail buddy';
export async function detail(s) {
  const r = rOf(s.id), st = S.found[s.id].state, studied = st === 'studied', mast = mastered(s);
  const q = s.quick || {};
  const who = s.confuse && (s.confuse.who ? (byId(s.confuse.who) || {}).name : s.confuse.name);
  const nL = learned(s), nR = RESEARCH.filter(x => x.ok(r, s)).length;
  openSheet(`<div class="asheet">${st === 'spotted'
    ? `<button class="bigart zoomable" id="zoomart" aria-label="Look closer">${artFit(s, 230)}<span class="zoomhint">Look closer</span></button>
       <h3>${s.name}</h3><div class="fact">You have seen it, but it reached cover before you got a proper look.</div>`
    : `${cardHtml(s, { fact: nL - 1, studied })}
     ${canBuddy(s) ? `<button class="buddybtn" id="buddy">${buddyLabel(s)}</button>` : ''}
     ${factsOf(s).length > 1 ? '<div class="morehead">More facts</div>' : ''}${factList(s, S, { dupFirst: true, fold: true })}
     ${s.safetyNote ? `<div class="mixup">${spk(s.safetyNote)}<b>${s.safety === 'observe' ? 'Look, do not touch' : 'Handle with care'}</b>${s.safetyNote}</div>` : ''}
     ${who ? `<div class="mixup">${spk('Often mixed up with the ' + who + '. ' + s.confuse.how)}<b>Not the same as the ${who}</b>${s.confuse.how}</div>` : ''}
     <details class="readmore"><summary>Read more</summary>
      <div class="fact">${spk(s.fact)}${s.fact}</div>
      ${(s.more || []).map(t => `<div class="morefact">${spk(t)}${t}</div>`).join('')}
      <dl class="quick">${Object.entries(q).map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>
      ${s.mount === 'photo' ? '<div class="release">Photographed and released. This one is never pinned.</div>' : ''}
     </details>`}
  <details class="fieldbox" id="fieldbox"><summary>${esc(possessive())} field record</summary>
  <div class="fieldrec" id="fieldrec"><span class="measure">loading…</span></div></details>
  <details class="resbox"><summary>Research <i>${nR}/${RESEARCH.length}</i></summary>
  <div class="rlist">${RESEARCH.map(x => { const ok = x.ok(r, s);
    return `<div class="rline ${ok ? 'done' : ''}"><span class="rbox">${ok ? '&#10003;' : ''}</span><span>${x.t(s)}</span></div>`; }).join('')}</div>
  <div class="measure">Caught ${r.n} &middot; best ${r.best || 0} mm &middot; ${(r.sites || []).length} kind${(r.sites || []).length === 1 ? '' : 's'} of cover</div></details>
  <button id="ok" class="cardok">Close</button></div>`, { close: true });
  // the first fact is not repeated in the list: the one at the top is the newest
  if (st !== 'spotted') { const li = card.querySelectorAll('.tc-list li'); li.forEach(x => x.classList.remove('dup')); if (li[nL - 1]) li[nL - 1].classList.add('dup'); }
  $('ok').onclick = closeSheet;
  if ($('buddy')) $('buddy').onclick = () => {
    const on = S.profile.buddy === s.id;
    if (on) delete S.profile.buddy; else S.profile.buddy = s.id;
    save(); SFX.found();
    $('buddy').innerHTML = buddyLabel(s);
    toast(on ? `The ${s.name} goes back to the museum.` : `The ${s.name} will walk the trail with you!`);
  };
  const za = $('zoomart') || card.querySelector('.tc-art'); if (za) za.onclick = () => lookCloser(s);
  const holder = $('fieldrec');
  if (holder) {
    const html = (await recBlock(s, 'wild')) + (await recBlock(s, 'physical'));
    if (!holder.isConnected) return;
    holder.innerHTML = html;
    if (holder.querySelector('.rec')) $('fieldbox').open = true;
    holder.querySelectorAll('[data-add]').forEach(b => b.onclick = () => recordForm(s, b.dataset.add));
  }
}

const known = () => Object.entries(S.found).filter(([id]) => byId(id)).map(([, f]) => f);
export function tally() {
  const fs = known();
  const c = fs.filter(f => f.state !== 'spotted').length;
  const m = SPECIES.filter(s => mastered(s)).length;
  const w = fs.filter(f => f.wild).length;
  const p = fs.filter(f => f.physical).length;
  const rel = S.placed.filter(x => x.released && byId(x.id)).length;
  $('tally').innerHTML = `<b>${c}</b><span> badge${c === 1 ? '' : 's'}</span>`;
  checkRewards();
  return { c, m, w, p, rel };
}
