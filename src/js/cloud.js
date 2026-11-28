/* ============ KEEPING PROGRESS OFF THE BROWSER ============
   The save lives in this browser's storage, and Safari can clear that, and
   the Home Screen copy has storage of its own. Online saving (sync.js) keeps
   every explorer under a family code on our own site. This file is the two
   doors to it that do not need the Me page: a one-tap offer on the world
   screen, and "I have a family code" on the title page, so a new browser or
   a new iPad gets the whole collection back before anyone starts over. */
import { syncState, turnOn, signIn } from './sync.js';
import { S } from './state.js';
import { $, esc, openSheet, closeSheet, toast } from './ui.js';

const ASK = 'cc-sync-ask';
const dismissed = () => { try { return localStorage.getItem(ASK) === 'no'; } catch (e) { return false; } };

/** the slim offer on the world screen (nothing once it is on, or once he said not now) */
export function cloudBar() {
  const c = syncState();
  if (c.on || dismissed()) return '';
  return `<div class="cloudbar" id="cloudbar"><span class="cbicon" aria-hidden="true">&#9729;&#65039;</span><span class="cbtext"><b>Keep your progress safe</b><i>Pick a name and a PIN. Then it is never lost.</i></span>
   <button id="cb-on">Save my game</button><button class="ghost cbx" id="cb-no" aria-label="Not now">&times;</button></div>`;
}
export function bindCloudBar() {
  if ($('cb-no')) $('cb-no').onclick = e => { e.stopPropagation(); try { localStorage.setItem(ASK, 'no'); } catch (err) {} $('cloudbar').remove(); toast('You can do it any time: Me, For grown-ups.'); };
  if ($('cb-on')) $('cb-on').onclick = e => { e.stopPropagation(); signSheet(true, r => { if (r.ok && $('cloudbar')) $('cloudbar').remove(); }); };
}
/** Sign in, or make a sign-in: a name and a 4-number PIN. That is the whole account.
    create: true on the world screen (he has a game to save), false on the title page (he wants one back). */
export function signSheet(create, after) {
  const guess = create && S.profile && S.profile.name ? S.profile.name : '';
  openSheet(`<h3>${create ? 'Save my game' : 'Sign in'}</h3>
   <p class="cloudp">${create ? 'Pick a name and a secret PIN. With them you can get your game back on any iPad, phone or browser.' : 'Type the name and PIN you saved your game with.'}</p>
   <form class="recform signform" onsubmit="return false">
    <label class="whoname"><span class="whoname-t">Name</span><input type="text" id="si-name" maxlength="20" autocomplete="username" autocapitalize="words" spellcheck="false" value="${esc(guess)}" placeholder="Your name"></label>
    <label class="whoname"><span class="whoname-t">PIN (4 numbers)</span><input type="text" id="si-pin" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="off" placeholder="1234"></label></form>
   <p class="cloudp" id="si-msg" role="status"></p>
   <div class="btnrow"><button class="ghost" id="si-cancel">Cancel</button><button id="si-ok">${create ? 'Save my game' : 'Sign in'}</button></div>
   <div class="signalt">${create ? '<button class="linkbtn" id="si-swap">I already have a name and PIN</button>' : '<button class="linkbtn" id="si-swap">I am new: save this game</button><button class="linkbtn" id="usecode">I have a family code</button>'}</div>`, { close: true });
  $('si-cancel').onclick = closeSheet;
  $('si-swap').onclick = () => signSheet(!create, after);
  if ($('usecode')) $('usecode').onclick = () => askCode(after);
  const label = create ? 'Save my game' : 'Sign in';
  const go = async () => { $('si-ok').disabled = true; $('si-ok').textContent = 'One moment…'; $('si-msg').classList.remove('bad'); $('si-msg').textContent = '';
    const r = await signIn($('si-name').value, $('si-pin').value, create);
    if (!$('si-ok')) return;
    if (!r.ok) { $('si-msg').textContent = r.why; $('si-msg').classList.add('bad'); $('si-ok').disabled = false; $('si-ok').textContent = label; return; }
    closeSheet();
    toast(r.changed ? 'Welcome back! Your explorers are here.' : create ? `Saved. Sign in anywhere as ${r.name} with your PIN.` : `Signed in as ${r.name}.`);
    if (after) after(r); };
  $('si-name').oninput = $('si-pin').oninput = () => { $('si-msg').textContent = ''; };
  $('si-ok').onclick = go; $('si-pin').onkeydown = e => { if (e.key === 'Enter') go(); };
}
/** the code, big, with the one thing to do with it */
export function codeSheet(code, ok = true) {
  openSheet(`<h3>${ok ? 'Saved online' : 'Online saving is on'}</h3>
   <p class="cloudp">${ok ? 'Everything is saved, and it will keep saving by itself.' : 'It could not reach the website just now. It will save by itself when it can.'}</p>
   <p class="cloudp"><b>Your family code.</b> Take a photo of it or write it down.</p>
   <div class="famcode big">${esc(code)}</div>
   <p class="cloudp">On a new iPad, phone or browser: open the game and tap <b>I have a family code</b> under Play.</p>
   <div class="btnrow">${navigator.clipboard ? '<button class="ghost" id="cs-copy">Copy the code</button>' : ''}<button id="cs-ok">Done</button></div>`, { close: true });
  $('cs-ok').onclick = closeSheet;
  if ($('cs-copy')) $('cs-copy').onclick = () => navigator.clipboard.writeText(code).then(() => toast('Copied.'), () => toast('Could not copy. Write it down instead.'));
}
/** type a family code to bring a collection onto this browser */
export function askCode(after) {
  openSheet(`<h3>Your family code</h3>
   <form class="recform" onsubmit="return false"><label class="whoname">Four words and three numbers<input type="text" id="g-in" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="otter-maple-river-ridge-482"></label></form>
   <p class="cloudp" id="ac-msg">It is on the Me page of the iPad you played on, under For grown-ups.</p>
   <div class="btnrow"><button class="ghost" id="g-cancel">Cancel</button><button id="g-ok">Get my explorers</button></div>`, { close: true });
  $('g-cancel').onclick = closeSheet;
  const go = async () => { const v = $('g-in').value; if (!v.trim()) return; $('g-ok').disabled = true; $('g-ok').textContent = 'Looking…';
    const r = await turnOn(v);
    if (!r.ok && !r.code) { $('ac-msg').textContent = r.why; $('ac-msg').classList.add('bad'); $('g-ok').disabled = false; $('g-ok').textContent = 'Get my explorers'; return; }
    closeSheet(); toast(r.ok ? (r.changed ? 'Welcome back! Your explorers are here.' : 'That code has nothing saved yet. Saving online from now on.') : r.why);
    if (after) after(r); };
  $('g-ok').onclick = go; $('g-in').onkeydown = e => { if (e.key === 'Enter') go(); };
}
