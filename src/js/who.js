/* ============ WHO IS EXPLORING ============
   Shown when the game is opened on a new device, or when there is more than
   one explorer. Picking a card is the whole flow; making a new explorer is a
   name and a look. */
import { S, replaceState, save, loadStored } from './state.js';
import { blank } from './save.js';
import { explorers, choose, addExplorer, peek, currentId } from './explorers.js';
import { kit, totalCaught } from './progress.js';
import { avatar, LOOKS } from './me.js';
import { $, esc, spk, show, toast } from './ui.js';
import { SFX } from './sound.js';

let onPick = () => {};
export function initWho(after) { onPick = after; }

const cardFor = (id, st) => `<button class="whocard" data-who="${id}">
  <span class="whofig">${avatar(st.profile.look, kit(st), 120)}</span>
  <b>${esc(st.profile.name || 'Explorer')}</b><i>${totalCaught(st)} badge${totalCaught(st) === 1 ? '' : 's'}</i></button>`;

export function showWho() {
  document.body.classList.add('choosing');
  const list = explorers().map(e => [e.id, peek(e.id)]).filter(([, st]) => st);
  if (!list.length) return newExplorer(true);
  $('who').innerHTML = `<h2 class="whohead">${spk("Who's exploring?")}Who's exploring?</h2>
   <div class="whogrid">${list.map(([id, st]) => cardFor(id, st)).join('')}
    <button class="whocard whonew" id="whonew"><span class="whofig plus">+</span><b>New explorer</b><i>Start a new museum</i></button></div>`;
  $('who').querySelectorAll('[data-who]').forEach(b => b.onclick = () => pick(b.dataset.who));
  $('whonew').onclick = () => newExplorer(false);
  show('who');
}

function pick(id) {
  choose(id);
  const r = loadStored();
  if (r.fresh && !r.locked) replaceState(blank());
  SFX.found();
  document.body.classList.remove('choosing');
  onPick(r);
}

function newExplorer(first) {
  document.body.classList.add('choosing');
  const look = { skin: Math.floor(Math.random() * 5), hair: Math.floor(Math.random() * 5), vest: Math.floor(Math.random() * 5), hat: Math.floor(Math.random() * 5) };
  let name = '';
  const paint = () => {
    $('who').innerHTML = `<div class="whonewcard">
     <h2 class="whohead">${spk(first ? "Hello, explorer. What is your name?" : 'A new explorer. What is your name?')}${first ? 'Hello, explorer!' : 'A new explorer'}</h2>
     <div class="whofig big">${avatar(look, kit(blank()), 200)}</div>
     <div class="looks">${Object.entries(LOOKS).map(([k, [label, cols]]) =>
       `<button class="look" data-look="${k}"><span style="background:${cols[look[k] % cols.length]}"></span>${label}</button>`).join('')}</div>
     <label class="whoname">Your name<input type="text" id="w-name" maxlength="20" autocomplete="off" autocapitalize="words" spellcheck="false" value="${esc(name)}" placeholder="Type your name"></label>
     <div class="btnrow">${first ? '' : '<button class="ghost" id="w-back">Back</button>'}<button id="w-go"${name.trim() ? '' : ' disabled'}>Start exploring</button></div></div>`;
    $('who').querySelectorAll('[data-look]').forEach(b => b.onclick = () => { name = $('w-name').value; const k = b.dataset.look; look[k] = (look[k] + 1) % LOOKS[k][1].length; SFX.pop(); paint(); });
    const inp = $('w-name');
    inp.oninput = () => { name = inp.value; $('w-go').disabled = !name.trim(); };
    inp.onkeydown = e => { if (e.key === 'Enter' && name.trim()) go(); };
    if ($('w-back')) $('w-back').onclick = showWho;
    $('w-go').onclick = go;
  };
  const go = () => {
    const n = name.replace(/[<>]/g, '').trim().slice(0, 20); if (!n) return;
    const st = blank(); st.profile.name = n; st.profile.look = { ...look };
    const id = addExplorer(st);
    choose(id); replaceState(st); save();
    SFX.chime(); document.body.classList.remove('choosing');
    toast(`Welcome, ${n}.`);
    onPick({ fresh: true });
  };
  paint(); show('who');
}

/** for the Backup sheet: a restored file can become an explorer of its own */
export function addFromFile(data) {
  const id = addExplorer(data);
  choose(id); replaceState(data);
  return id;
}
export const isChoosing = () => document.body.classList.contains('choosing');
export { currentId };
