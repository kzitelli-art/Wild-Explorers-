/* ============ KEEPING THE GAME, WITHOUT THINKING ABOUT IT ============
   The save lives in this browser, and a browser can lose it. So the game
   keeps a copy on our own site (sync.js), and the only thing anyone ever
   does about it is pick a secret number:

   - making an explorer ends with "Pick your secret number" (who.js);
   - an explorer made before this existed is asked once, when he presses Play;
   - on an empty device the title page says "I've played before": his name
     and his number, and everything is back.

   No banner, no form, no code to write down. Saving after that is silent.
   With no connection none of this appears, and the game plays as it always did. */
import { syncState, signIn, canReach } from './sync.js';
import { $, esc, openSheet, closeSheet, toast } from './ui.js';

/** Dots and a number pad. Choosing a number (the default) is four numbers and done(pin) fires on the fourth.
    Signing back in (anyLength) takes four to six, because early sign-ins could be six: the tick key sends it. */
export function pinPad(done, { anyLength = false } = {}) {
  let pin = '';
  const el = document.createElement('div'); el.className = 'pinpad' + (anyLength ? ' anylen' : '');
  el.innerHTML = `<div class="pindots" aria-live="polite" aria-label="Secret number">${'<i></i>'.repeat(anyLength ? 6 : 4)}</div>
   <div class="pinkeys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button type="button" data-k="${n}">${n}</button>`).join('')}<button type="button" data-k="x" aria-label="Rub out">&#9003;</button><button type="button" data-k="0">0</button>${anyLength ? '<button type="button" data-k="ok" class="pinok" aria-label="Done" disabled>&#10003;</button>' : '<span></span>'}</div>`;
  const paint = () => { el.querySelectorAll('.pindots i').forEach((d, i) => { d.classList.toggle('on', i < pin.length); d.classList.toggle('extra', anyLength && i >= 4 && i >= pin.length); });
    const ok = el.querySelector('.pinok'); if (ok) ok.disabled = pin.length < 4; };
  el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
    if (el.classList.contains('busy')) return;
    const k = b.dataset.k;
    if (k === 'ok') { if (pin.length >= 4) done(pin); return; }
    if (k === 'x') pin = pin.slice(0, -1); else if (pin.length < (anyLength ? 6 : 4)) pin += k;
    paint(); if (!anyLength && pin.length === 4) done(pin); });
  el.reset = () => { pin = ''; paint(); el.classList.remove('busy'); };
  el.busy = () => el.classList.add('busy');
  paint();
  return el;
}
export const signedIn = () => { const c = syncState(); return !!(c.on && (c.name || c.code)); };
/** worth offering a secret number? (there is a connection, and this device has none yet) */
export const wantsPin = () => canReach() && !signedIn();

const LATER = 'cc-pin-later';
const askedToday = () => { try { return localStorage.getItem(LATER) === new Date().toDateString(); } catch (e) { return false; } };
/** an explorer from before secret numbers: ask once, when he presses Play (again tomorrow if "Later") */
export function offerPin(name, after, force = false) {
  if (!force && (!wantsPin() || askedToday())) return false;
  if (!name) { if (force) toast('Add your name first (tap the pencil), then pick a secret number.'); return false; }
  openSheet(`<h3 class="pintitle">Pick your secret number</h3>
   <p class="cloudp">Then your game is always kept safe, ${esc(name)}.</p><div id="pinslot"></div>
   <p class="cloudp" id="pin-msg" role="status"></p>
   <button class="linkbtn" id="pin-later">Later</button>`, { close: true });
  const pad = pinPad(async pin => { pad.busy(); const r = await signIn(name, pin, true);
    if (!$('pin-msg')) return;
    if (!r.ok) { $('pin-msg').textContent = r.why; $('pin-msg').classList.add('bad'); pad.reset(); return; }
    closeSheet(); toast('Your game is safe now.'); if (after) after(r); });
  $('pinslot').appendChild(pad);
  $('pin-later').onclick = () => { try { localStorage.setItem(LATER, new Date().toDateString()); } catch (e) {} closeSheet(); };
  return true;
}
/** "I've played before": his name and his number bring everything back */
export function signBack(after) {
  openSheet(`<h3 class="pintitle">Welcome back</h3>
   <form class="recform signform" onsubmit="return false"><label class="whoname"><span class="whoname-t">Your name</span><input type="text" id="si-name" maxlength="20" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="Your name"></label></form>
   <p class="cloudp">And your secret number, then the tick</p>
   <p class="cloudp" id="pin-msg" role="status"></p><div id="pinslot"></div>`, { close: true });
  const pad = pinPad(async pin => {
    const name = $('si-name').value;
    if (!name.trim()) { $('pin-msg').textContent = 'Type your name first.'; $('pin-msg').classList.add('bad'); pad.reset(); $('si-name').focus(); return; }
    pad.busy(); $('pin-msg').classList.remove('bad'); $('pin-msg').textContent = 'Checking…';
    const r = await signIn(name, pin, false);
    if (!$('pin-msg')) return;
    if (!r.ok) { $('pin-msg').textContent = r.why; $('pin-msg').classList.add('bad'); pad.reset(); return; }
    closeSheet(); toast(r.changed ? 'Welcome back! Your game is here.' : `Signed in as ${r.name}.`); if (after) after(r); }, { anyLength: true });
  $('pinslot').appendChild(pad);
  $('si-name').oninput = () => { $('pin-msg').textContent = ''; };
}
