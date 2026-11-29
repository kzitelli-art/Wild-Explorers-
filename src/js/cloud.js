/* ============ KEEPING THE GAME, WITHOUT THINKING ABOUT IT ============
   The save lives in this browser, and a browser can lose it. So the game
   keeps a copy on our own site (sync.js), and the only thing anyone ever
   does about it is pick a secret number:

   - making an explorer ends with "Pick your secret number" (who.js);
   - an explorer made before this existed is asked once, when he presses Play;
   - "Existing player" on an empty device (or "Not here? Sign in" on Who's
     exploring, or "I've played before" in Me): his name, then his number,
     and everything is back.

   Each explorer has his own sign-in (2026-11-29), and a name belongs to the
   first explorer who claims it; a taken name can be changed on the pad.

   No banner, no form, no code to write down. Saving after that is silent.
   With no connection none of this appears, and the game plays as it always did. */
import { savesOnline, claimName, attachSignIn, digitsFor, signBackIn, canReach } from './sync.js';
import { currentId } from './explorers.js';
import { S, save } from './state.js';
import { $, esc, openSheet, closeSheet, toast } from './ui.js';

/** Dots and a number pad, with no key to press at the end: it sends done(pin) on the last dot.
    Choosing a number is always four. Signing back in shows as many dots as that name's number has
    (the first-morning sign-ins have six), which the website says before the pad appears. */
export function pinPad(done, { digits = 4 } = {}) {
  let pin = '';
  const el = document.createElement('div'); el.className = 'pinpad';
  el.innerHTML = `<div class="pindots" aria-live="polite" aria-label="Secret number, ${digits} numbers">${'<i></i>'.repeat(digits)}</div>
   <div class="pinkeys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button type="button" data-k="${n}">${n}</button>`).join('')}<span></span><button type="button" data-k="0">0</button><button type="button" data-k="x" aria-label="Rub out">&#9003;</button></div>`;
  const paint = () => el.querySelectorAll('.pindots i').forEach((d, i) => d.classList.toggle('on', i < pin.length));
  el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
    if (el.classList.contains('busy')) return;
    const k = b.dataset.k;
    if (k === 'x') pin = pin.slice(0, -1); else if (pin.length < digits) pin += k;
    paint(); if (pin.length === digits) done(pin); });
  el.reset = () => { pin = ''; paint(); el.classList.remove('busy'); };
  el.busy = () => el.classList.add('busy');
  /** a wrong number: the dots shake, then clear */
  el.shake = () => { const d = el.querySelector('.pindots'); d.classList.remove('shake'); void d.offsetWidth; d.classList.add('shake'); el.reset(); };
  paint();
  return el;
}
/** is the explorer playing now kept online? (his own sign-in, or the family code) */
export const signedIn = (id = currentId()) => savesOnline(id);
/** worth offering a secret number to this explorer? (there is a connection, and he has none yet). null: a new explorer */
export const wantsPin = (id = currentId()) => canReach() && !(id && signedIn(id));

/** the name box that appears above the pad when a name is taken, so it can be changed right there */
export const renameBox = name => `<label class="whoname pinrename" id="pin-rename" hidden><span class="whoname-t">Change the name, then pick your number again</span><input type="text" id="pin-name" maxlength="20" autocomplete="off" autocapitalize="words" spellcheck="false" value="${esc(name)}"></label>`;
/** after a 409: show the box, prefilled, and say so */
export function showRename(name) { const b = $('pin-rename'); if (!b) return; if (b.hidden) { b.hidden = false; $('pin-name').value = name; } }
/** the name to claim: the box when it is showing, else the explorer's own */
export const nameToClaim = fallback => { const b = $('pin-rename'); return b && !b.hidden ? $('pin-name').value.replace(/[<>]/g, '').trim().replace(/\s+/g, ' ').slice(0, 20) : fallback; };

const LATER = id => 'cc-pin-later.' + id;
const askedToday = id => { try { return localStorage.getItem(LATER(id)) === new Date().toDateString(); } catch (e) { return false; } };
export const notToday = id => { try { localStorage.setItem(LATER(id), new Date().toDateString()); } catch (e) {} };
/** an explorer without a sign-in: ask once, when he presses Play (again tomorrow if "Later").
    His name is claimed for him; if someone has it, he can change it on the spot. */
export function offerPin(name, after, force = false) {
  const id = currentId();
  if (!id || (!force && (!wantsPin(id) || askedToday(id)))) return false;
  if (!name) { if (force) toast('Add your name first (tap the pencil), then pick a secret number.'); return false; }
  openSheet(`<h3 class="pintitle">Pick your secret number</h3>
   <p class="cloudp">Then your game is always kept safe, ${esc(name)}.</p>
   <p class="cloudp" id="pin-msg" role="status"></p>${renameBox(name)}<div id="pinslot"></div>
   <button class="linkbtn" id="pin-mine" hidden>It&rsquo;s my name: I&rsquo;ve played before</button>
   <button class="linkbtn" id="pin-later">Later</button>`, { close: true });
  const msg = t => { $('pin-msg').textContent = t; $('pin-msg').classList.toggle('bad', !/…$/.test(t)); };
  const pad = pinPad(async pin => {
    const want = nameToClaim(name);
    pad.busy(); msg('Checking…');
    const r = await claimName(want, pin);
    if (!$('pin-msg') || currentId() !== id) return;
    if (!r.ok) { msg(r.why); if (r.status === 409) { showRename(want); $('pin-mine').hidden = false; } pad.reset(); return; }
    if (r.name !== S.profile.name) { S.profile.name = r.name; save(); }          // he took a different name to get one of his own
    await attachSignIn(id, r.cred);
    closeSheet(); toast('Your game is safe now.'); if (after) after(r); });
  $('pinslot').appendChild(pad);
  $('pin-later').onclick = () => { notToday(id); closeSheet(); };
  $('pin-mine').onclick = () => signBack(after, nameToClaim(name));
  return true;
}
/** "I've played before": his name, then exactly as many dots as his number has; the last one signs in */
export function signBack(after, prefill = '') {
  openSheet(`<h3 class="pintitle">Welcome back</h3>
   <form class="recform signform" onsubmit="return false"><label class="whoname"><span class="whoname-t">Your name</span><input type="text" id="si-name" maxlength="20" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="Your name" value="${esc(prefill)}"></label></form>
   <p class="cloudp" id="pin-msg" role="status"></p>
   <button id="si-next" class="sinext">Next &rsaquo;</button>`, { close: true });
  const msg = (t, bad = true) => { const m = $('pin-msg'); if (!m) return; m.textContent = t; m.classList.toggle('bad', bad); };
  const next = async () => {
    const name = $('si-name').value.trim().replace(/\s+/g, ' ');
    if (!name) { msg('Type your name first.'); $('si-name').focus(); return; }
    $('si-next').disabled = true; msg('Checking…', false);
    const d = await digitsFor(name);
    if (!$('si-next')) return;
    $('si-next').disabled = false;
    if (!d.ok) { msg(d.why); return; }
    numberStep(name, d.digits);
  };
  $('si-next').onclick = next;
  $('si-name').onkeydown = e => { if (e.key === 'Enter') next(); };
  $('si-name').oninput = () => msg('', false);
  function numberStep(name, digits) {
    openSheet(`<h3 class="pintitle">Hi, ${esc(name)}!</h3>
     <p class="cloudp">Your secret number</p>
     <p class="cloudp" id="pin-msg" role="status"></p><div id="pinslot"></div>
     <button class="linkbtn" id="si-back">&lsaquo; Not ${esc(name)}?</button>`, { close: true });
    const pad = pinPad(async pin => {
      pad.busy(); msg('Checking…', false);
      const r = await signBackIn(name, pin);
      if (!$('pin-msg')) return;
      if (!r.ok) { msg(r.why); pad.shake(); return; }                     // wrong: shake, say so, clear, stay on the pad
      closeSheet(); toast(r.changed ? 'Welcome back! Your game is here.' : `Signed in as ${r.name}.`); if (after) after(r); }, { digits });
    $('pinslot').appendChild(pad);
    $('si-back').onclick = () => signBack(after, name);
  }
}
