/* ============ KEEPING PROGRESS OFF THE BROWSER ============
   The save lives in this browser's storage, and Safari can clear that, and
   the Home Screen copy has storage of its own. Online saving (sync.js) keeps
   every explorer under a family code on our own site. This file is the two
   doors to it that do not need the Me page: a one-tap offer on the world
   screen, and "I have a family code" on the title page, so a new browser or
   a new iPad gets the whole collection back before anyone starts over. */
import { syncState, turnOn } from './sync.js';
import { $, esc, openSheet, closeSheet, toast } from './ui.js';

const ASK = 'cc-sync-ask';
const dismissed = () => { try { return localStorage.getItem(ASK) === 'no'; } catch (e) { return false; } };

/** the slim offer on the world screen (nothing once it is on, or once he said not now) */
export function cloudBar() {
  const c = syncState();
  if (c.on || dismissed()) return '';
  return `<div class="cloudbar" id="cloudbar"><span class="cbicon" aria-hidden="true">&#9729;&#65039;</span><span class="cbtext"><b>Keep your progress safe</b><i>Save it online, so it is never lost.</i></span>
   <button id="cb-on">Save online</button><button class="ghost cbx" id="cb-no" aria-label="Not now">&times;</button></div>`;
}
export function bindCloudBar(redraw) {
  if ($('cb-no')) $('cb-no').onclick = e => { e.stopPropagation(); try { localStorage.setItem(ASK, 'no'); } catch (err) {} $('cloudbar').remove(); toast('You can turn it on any time: Me, For grown-ups.'); };
  if ($('cb-on')) $('cb-on').onclick = async e => { e.stopPropagation(); $('cb-on').disabled = true; $('cb-on').textContent = 'Saving…';
    const r = await turnOn();
    if (r.code) { if ($('cloudbar')) $('cloudbar').remove(); codeSheet(r.code, r.ok); } else { toast(r.why || 'Could not turn it on just now.'); if ($('cb-on')) { $('cb-on').disabled = false; $('cb-on').textContent = 'Save online'; } }
    if (redraw) redraw(); };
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
