/* ============ WHO IS EXPLORING ============
   Shown when the game is opened on a new device, or when there is more than
   one explorer. Picking a card is the whole flow; making a new explorer is a
   name and a look. */
import { S, replaceState, save, loadStored } from './state.js';
import { blank } from './save.js';
import { explorers, choose, addExplorer, peek, currentId } from './explorers.js';
import { kit, totalCaught } from './progress.js';
import { avatar } from './character.js';
import { $, esc, spk, show, toast } from './ui.js';
import { SFX } from './sound.js';

let onPick = () => {};
export function initWho(after) { onPick = after; }

const cardFor = (id, st) => `<button class="whocard" data-who="${id}">
  <span class="whofig">${avatar(st.profile.look, st, 120, { pet: true })}</span>
  <b>${esc(st.profile.name || 'Explorer')}</b><i>${totalCaught(st)} badge${totalCaught(st) === 1 ? '' : 's'}</i></button>`;

/* ============ THE START ============
   Every time the game opens: his explorer, big, and one Play button that
   puts him straight back where he was. Other children on the same iPad tap
   their own face. A brand-new device is one tap too: Play makes an explorer
   and the name can be added later on the Me page. */
const lastKey = id => 'cc-last.' + id;
export const rememberPlace = hid => { try { localStorage.setItem(lastKey(currentId()), hid); } catch (e) {} };
const lastPlace = id => { try { return localStorage.getItem(lastKey(id)) || 'forest'; } catch (e) { return 'forest'; } };
const playIcon = '<svg viewBox="0 0 24 24" width="34" height="34" aria-hidden="true"><path d="M7 4.5 L20 12 L7 19.5Z" fill="currentColor"/></svg>';

export function showWho() {
  document.body.classList.add('choosing');
  const list = explorers().map(e => [e.id, peek(e.id)]).filter(([, st]) => st);
  const main = list.find(([id]) => id === currentId()) || list[0];
  const others = list.filter(x => x !== main);
  const st = main ? main[1] : null;
  $('who').innerHTML = `<div class="home">
   <h1 class="hometitle">Creek Catcher</h1>
   <button class="homeplay" id="playbtn" data-who="${main ? main[0] : ''}">
    <span class="homefig">${main ? avatar(st.profile.look, st, 210, { pet: true }) : avatar({ skin: 2, hair: 0, vest: 0, hat: 0 }, blank(), 210)}</span>
    <span class="homego">${playIcon}<b>Play</b></span>
    ${main ? `<i>${esc(st.profile.name || 'Explorer')} &middot; ${totalCaught(st)} badge${totalCaught(st) === 1 ? '' : 's'}</i>` : ''}</button>
   ${others.length ? `<div class="homeothers"><span>Someone else?</span>${others.map(([id, o]) =>
     `<button class="homeface" data-who="${id}">${avatar(o.profile.look, o, 76)}<b>${esc(o.profile.name || 'Explorer')}</b></button>`).join('')}</div>` : ''}
   ${main ? `<button class="homenew" id="whonew">+ New explorer</button>` : ''}
  </div>`;
  $('who').querySelectorAll('[data-who]').forEach(b => b.onclick = () => b.dataset.who ? pick(b.dataset.who) : quickStart());
  if ($('whonew')) $('whonew').onclick = () => newExplorer(false);
  show('who');
}

/** a brand-new device: one tap makes an explorer and starts playing */
function quickStart() {
  const r = n => Math.floor(Math.random() * n);
  const st = blank(); st.profile.name = ''; st.profile.look = { ...st.profile.look, skin: r(6), hair: r(6), vest: r(6), hat: r(6), hairStyle: r(7), hatStyle: r(4) };
  const id = addExplorer(st);
  choose(id); replaceState(st); save();
  SFX.chime(); document.body.classList.remove('choosing');
  onPick({ fresh: true, place: 'forest' });
}

function pick(id) {
  choose(id);
  const r = loadStored();
  if (r.fresh && !r.locked) replaceState(blank());
  SFX.found();
  document.body.classList.remove('choosing');
  onPick({ ...r, place: lastPlace(id) });
}

function newExplorer(first) {
  document.body.classList.add('choosing');
  const r = n => Math.floor(Math.random() * n);
  const look = { ...blank().profile.look, skin: r(6), hair: r(6), vest: r(6), hat: r(6), hairStyle: r(7), hatStyle: r(4) };
  let name = '';
  const paint = () => {
    $('who').innerHTML = `<div class="whonewcard">
     <h2 class="whohead">${spk(first ? "Hello, explorer. What is your name?" : 'A new explorer. What is your name?')}${first ? 'Hello, explorer!' : 'A new explorer'}</h2>
     <button class="whofig big" id="w-shuffle" aria-label="Change how you look">${avatar(look, blank(), 200)}<span class="shufflehint">Tap to change</span></button>
     <label class="whoname">Your name<input type="text" id="w-name" maxlength="20" autocomplete="off" autocapitalize="words" spellcheck="false" value="${esc(name)}" placeholder="Type your name"></label>
     <div class="btnrow"><button class="ghost" id="w-back">Back</button><button id="w-go"${name.trim() ? '' : ' disabled'}>Start exploring</button></div></div>`;
    $('w-shuffle').onclick = () => { name = $('w-name').value; const r = n => Math.floor(Math.random() * n);
      Object.assign(look, { skin: r(6), hair: r(6), vest: r(6), hat: r(6), hairStyle: r(7), hatStyle: r(4) }); SFX.pop(); paint(); };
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
    onPick({ fresh: true, place: 'forest' });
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
