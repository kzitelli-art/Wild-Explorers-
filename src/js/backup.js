/* ============ BACKUP AND PROFILE ============
   Export, restore, start over, and the few things a parent sets:
   whose museum this is and where they are playing. */
import { BUILD } from './config.js';
import { SPECIES, byId } from './data.js';
import { S, save, replaceState, player } from './state.js';
import { blank, readExport, SAVE_VERSION, PHOTO_LIMITS } from './save.js';
import { mastered } from './research.js';
import { photoAll, photoPut, reencode } from './photos.js';
import { $, openSheet, closeSheet, toast, esc } from './ui.js';
import { renderCase, museum } from './museum.js';
import { renderGuide, tally } from './guide.js';
import { toMap, onMap } from './field.js';
import { addFromFile } from './who.js';
import { explorers, retireExplorer, currentId } from './explorers.js';

const refresh = () => { museum.sel = null; renderCase(); renderGuide(); tally(); toMap(); };
const stamp = () => { const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const slug = t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'my';

export async function buildExport() {
  const photos = await photoAll();
  const fs = Object.values(S.found);
  return { app: 'creek-catcher', version: SAVE_VERSION, build: BUILD, exported: new Date().toISOString(),
    photos,
    speciesInBuild: SPECIES.length,
    summary: { collected: fs.filter(f => f.state !== 'spotted').length,
      mounted: S.placed.filter(p => p.pinned).length,
      mastered: SPECIES.filter(s => mastered(s)).length,
      wildFinds: fs.filter(f => f.wild).length,
      realSpecimens: fs.filter(f => f.physical).length },
    data: S };
}
async function exportSave() {
  toast('Packing up the collection…');
  const payload = await buildExport();
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = slug(player()) + '-museum-' + stamp() + '.json';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  toast('Saved a copy to your downloads' + (Object.keys(payload.photos).length ? ', photos included.' : '.'));
}

/** every imported photo is decoded and drawn again before it is kept; ones that fail are left out */
async function putPhotos(photos) {
  let kept = 0;
  for (const [k, v] of Object.entries(photos)) { try { if (await photoPut(k, await reencode(v))) kept++; } catch (e) {} }
  return kept;
}
function importSave(file) {
  if (!file || file.size > PHOTO_LIMITS.fileBytes) return toast('That file is too big to be a save.');
  const fr = new FileReader();
  fr.onerror = () => toast('Could not read that file.');
  fr.onload = () => {
    let p;
    try { p = JSON.parse(fr.result); } catch (e) { return toast('That is not a save file.'); }
    const r = readExport(p);
    if (!r.ok) return toast(r.error);
    const when = r.exported ? new Date(r.exported).toLocaleDateString() : 'an unknown date';
    const np = Object.keys(r.photos).length;
    openSheet(`<h3>Restore this collection?</h3>
   <dl class="quick"><dt>Saved</dt><dd>${when}</dd>
    <dt>Species</dt><dd>${r.collected} collected</dd>
    <dt>Mounted</dt><dd>${r.data.placed.filter(x => x.pinned).length} pinned in the case</dd>
    ${r.summary.wildFinds ? `<dt>Wild finds</dt><dd>${Math.max(0, Math.floor(+r.summary.wildFinds) || 0)} recorded outside</dd>` : ''}
    ${np ? `<dt>Photos</dt><dd>${np} included</dd>` : ''}</dl>
   <div class="release">"Replace" puts this collection in place of ${esc(player())}'s. "New explorer" keeps ${esc(player())} and adds ${esc(r.data.profile.name || 'this one')} beside them.</div>
   <div class="stack"><button id="asnew">Add as a new explorer${r.data.profile.name ? ': ' + esc(r.data.profile.name) : ''}</button>
    <button class="ghost" id="yes">Replace ${esc(player())}'s collection</button><button class="ghost" id="no">Cancel</button></div>`);
    $('no').onclick = closeSheet;
    $('yes').onclick = async () => {
      replaceState(r.data); save(); closeSheet();
      await putPhotos(r.photos);
      refresh(); toast('Collection restored.');
    };
    $('asnew').onclick = async () => {
      addFromFile(r.data); save(); closeSheet();
      await putPhotos(r.photos);
      refresh(); toast(`${player()} has joined.`);
    };
  };
  fr.readAsText(file);
}

/* start over, two taps */
let armed = false, armT;
function resetSave(btn) {
  if (!armed) { armed = true; btn.textContent = 'Erase everything?'; btn.classList.add('danger');
    clearTimeout(armT); armT = setTimeout(() => { armed = false; btn.textContent = 'Start over'; btn.classList.remove('danger'); }, 4000); return; }
  clearTimeout(armT); armed = false; btn.textContent = 'Start over'; btn.classList.remove('danger');
  const keep = S.profile;                       // starting over clears the collection, not whose game it is
  replaceState({ ...blank(), profile: keep }); save(); refresh(); toast('Everything cleared.');
}

function backupSheet() {
  const pr = S.profile;
  openSheet(`<h3>Backup</h3>
  <div class="measure">${Object.entries(S.found).filter(([id, f]) => byId(id) && f.state !== 'spotted').length} species &middot; ${
    S.placed.filter(p => p.pinned).length} in the case &middot; build ${BUILD}</div>
  ${(() => { try { const e = localStorage.getItem('cc-last-error'); return e ? `<div class="measure">Last problem: ${esc(e)}</div>` : ''; } catch (e) { return ''; } })()}
  <div class="release">Keep a copy somewhere safe. The collection lives only on this device
   and disappears if the browser data is cleared.</div>
  <form class="recform" onsubmit="return false">
   <label>Whose museum is this<input type="text" id="p-name" maxlength="40" autocomplete="off" value="${esc(pr.name)}"></label>
   <label>Playing at<select id="p-place">${pr.places.map(p => `<option${p === pr.place ? ' selected' : ''}>${esc(p)}</option>`).join('')}
     <option value="+">Add a place…</option></select></label>
   <label style="display:flex;gap:10px;align-items:center;text-transform:none;letter-spacing:0;font-size:15px;font-weight:500"><input type="checkbox" id="p-open" style="width:22px;height:22px"${pr.openAll ? ' checked' : ''}>Open every place now (grown-ups)</label>
   <label id="p-newwrap" hidden>New place<input type="text" id="p-new" maxlength="60" autocomplete="off" placeholder="Laurel Hill State Park, PA"></label>
  </form>
  <div class="stack">
   <button id="s-exp">Export a copy</button>
   <button class="ghost" id="s-imp">Restore from a file</button>
   <button class="ghost" id="s-rst">Start over</button>
   ${explorers().length > 1 ? `<button class="ghost" id="s-rm">Remove ${esc(player())} from this device</button>` : ''}
   <button class="ghost" id="s-close">Close</button></div>`, { close: true });
  const commit = () => {
    const clean = t => (t || '').replace(/[<>]/g, '').trim();
    const name = clean($('p-name').value); if (name) pr.name = name;
    const sel = $('p-place').value, add = clean($('p-new').value);
    if (sel === '+' && add) { if (!pr.places.includes(add)) pr.places.push(add); pr.place = add; }
    else if (sel !== '+') pr.place = sel;
    pr.openAll = $('p-open').checked;
    save(); renderCase();
  };
  $('p-name').onchange = commit;
  $('p-place').onchange = () => { $('p-newwrap').hidden = $('p-place').value !== '+'; commit(); };
  $('p-new').onchange = commit;
  $('p-open').onchange = commit;
  $('s-exp').onclick = () => { commit(); exportSave(); };
  $('s-imp').onclick = () => $('impfile').click();
  $('s-rst').onclick = e => resetSave(e.currentTarget);
  if ($('s-rm')) { let arm = false; $('s-rm').onclick = e => {
    const b = e.currentTarget;
    if (!arm) { arm = true; b.textContent = `Remove ${player()}? Tap again`; b.classList.add('danger'); setTimeout(() => { arm = false; b.textContent = `Remove ${player()} from this device`; b.classList.remove('danger'); }, 4000); return; }
    retireExplorer(currentId()); closeSheet(); window.dispatchEvent(new Event('cc-who')); }; }
  $('s-close').onclick = () => { commit(); closeSheet(); if (onMap()) toMap(); };
}

export function initBackup() {
  $('impfile').onchange = e => { const f = e.target.files && e.target.files[0]; if (f) importSave(f); e.target.value = ''; };
  $('backup').onclick = backupSheet;
}
