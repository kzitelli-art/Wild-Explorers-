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

/* hills and a creek behind the title, so the first thing he sees is outdoors */
const homeScene = `<svg class="homescene" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <defs><linearGradient id="hsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd3e6"/><stop offset=".7" stop-color="#e8f1dc"/></linearGradient></defs>
  <rect width="400" height="300" fill="url(#hsky)"/><circle cx="330" cy="60" r="26" fill="#fff2b8"/>
  <g fill="#fff" opacity=".85"><ellipse cx="80" cy="60" rx="34" ry="12"/><ellipse cx="104" cy="54" rx="22" ry="12"/><ellipse cx="220" cy="40" rx="28" ry="10"/></g>
  <path d="M0 190 Q70 140 150 170 T300 150 T400 168 L400 300 L0 300Z" fill="#8fb47e"/>
  <path d="M0 215 Q90 175 190 205 T400 196 L400 300 L0 300Z" fill="#5f8f55"/>
  ${[30, 64, 96, 300, 334, 368].map((x, i) => `<path d="M${x} ${200 + (i % 2) * 6 - 34} L${x + 13} ${206 + (i % 2) * 6} L${x - 13} ${206 + (i % 2) * 6}Z" fill="${i % 2 ? '#2f5a36' : '#3d6b3e'}"/>`).join('')}
  <path d="M0 250 Q100 232 200 252 T400 244 L400 300 L0 300Z" fill="#46713f"/>
  <path d="M150 300 Q190 262 250 256 Q320 250 400 262 L400 274 Q320 262 258 270 Q214 276 196 300Z" fill="#8ccbd8"/></svg>`;

export function showWho() {
  document.body.classList.add('choosing');
  const list = explorers().map(e => [e.id, peek(e.id)]).filter(([, st]) => st);
  const cur = list.find(([id]) => id === currentId()) || list[0];
  const ordered = cur ? [cur, ...list.filter(x => x !== cur)] : [];
  const badges = st => `${totalCaught(st)} badge${totalCaught(st) === 1 ? '' : 's'}`;
  const starter = { skin: 2, hair: 0, vest: 0, hat: 0 };
  $('who').innerHTML = `<div class="home">${homeScene}
   <h1 class="hometitle">Wild Explorers</h1>
   <h2 class="homeask">${spk("Who's exploring?")}Who's exploring?</h2>
   <div class="whogrid">
    ${ordered.length ? ordered.map(([id, st], i) => `<button class="whocard${i ? '' : ' main'}" ${i ? '' : 'id="playbtn" '}data-who="${id}">
      <span class="whofig">${avatar(st.profile.look, st, 150, { pet: true })}</span>
      <b>${esc(st.profile.name || 'Explorer')}</b><i>${badges(st)}</i></button>`).join('')
    : `<button class="whocard main" id="playbtn" data-who=""><span class="whofig">${avatar(starter, blank(), 150)}</span><b>Start</b><i>Tap to begin</i></button>`}
    <button class="whocard whoadd" id="whonew"><span class="whoplus" aria-hidden="true">+</span><b>New explorer</b><i>Make a character</i></button>
   </div></div>`;
  $('who').querySelectorAll('[data-who]').forEach(b => b.onclick = () => b.dataset.who ? pick(b.dataset.who) : quickStart());
  $('whonew').onclick = () => newExplorer(!ordered.length);
  show('who');
}

/** a brand-new device: one tap makes an explorer and starts playing */
function quickStart() {
  const r = n => Math.floor(Math.random() * n);
  const st = blank(); st.profile.name = ''; st.profile.look = { ...st.profile.look, skin: r(6), hair: r(6), vest: r(6), hat: r(6), hairStyle: r(7), hatStyle: r(4) };
  const id = addExplorer(st);
  choose(id); replaceState(st); save();
  SFX.chime(); document.body.classList.remove('choosing');
  onPick({ fresh: true, place: null });
}

function pick(id) {
  choose(id);
  const r = loadStored();
  if (r.fresh && !r.locked) replaceState(blank());
  SFX.found();
  document.body.classList.remove('choosing');
  onPick({ ...r, place: null });              // next: pick a world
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
    onPick({ fresh: true, place: null });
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
