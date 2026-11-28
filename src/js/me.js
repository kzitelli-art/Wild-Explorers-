/* ============ ME ============
   His naturalist. The rank comes from badges, the skills from what he does,
   the kit from places he has earned, and every animal he catches is a badge
   in that region's book of 100. All of it is worked out from the save. */
import { REGIONS, artSvg, artSize } from './data.js';
import { S, save } from './state.js';
import { rank, skills, kit, badgeBook, badgeTier } from './progress.js';
import { $, esc, show, toast } from './ui.js';
import { syncState, turnOn, turnOff, syncAll, boardHidden, setBoardHidden } from './sync.js';
import { currentId } from './explorers.js';
import { detail, tally } from './guide.js';
import { byId, artFit } from './data.js';

export { avatar } from './character.js';
import { avatar, wardrobe, unseen, petSvg, markMeritsSeen, buddyOf } from './character.js';
import { meritsHtml } from './merits.js';
import { speak } from './ui.js';
import { openSheet, closeSheet } from './ui.js';
import { offerPin, signBack } from './cloud.js';

const stars = (n, of = 5) => `<span class="stars" aria-label="${n} of ${of} stars">${'★'.repeat(n)}<i>${'★'.repeat(of - n)}</i></span>`;

const ago = iso => { if (!iso) return 'not yet'; const m = Math.round((Date.now() - Date.parse(iso)) / 60000); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} days ago`; };
const boardLine = () => { const on = !boardHidden(currentId()), nm = S.profile.name ? esc(S.profile.name) : 'this explorer';
  return `<div class="boardopt"><span>Show ${nm} on the leaderboard</span><button class="ghost" id="g-board" aria-pressed="${on}">${on ? 'On' : 'Off'}</button></div>`; };
function grownupHtml() {
  const c = syncState();
  if (!c.on) return `<p><b>Save online.</b> Keep every explorer's progress on your website, so it survives a reset and can be opened on another iPad. Photos of real finds stay on this iPad.</p>
    <div class="btnrow"><button id="g-sign">Pick a secret number</button><button class="ghost" id="g-back">I&rsquo;ve played before</button></div>
    <div class="btnrow"><button class="ghost" id="g-on">Use a family code instead</button><button class="ghost" id="g-code">I have a code</button></div>`;
  if (c.name) return `<p><b>Saving online</b> as <b>${esc(c.name)}</b>. Last saved: ${ago(c.last)}${c.err ? ' &middot; could not reach the website, will try again' : ''}.</p>
    <p>On another iPad, phone or browser: open the game, tap <b>I&rsquo;ve played before</b> under Play, and use this name and your secret number.</p>
    <div class="btnrow"><button id="g-sync">Save now</button><button class="ghost" id="g-off">Sign out</button></div>
    ${boardLine()}`;
  return `<p><b>Saving online.</b> Last saved: ${ago(c.last)}${c.err ? ' &middot; could not reach the website, will try again' : ''}.</p>
    <p>Family code, to open this collection on another iPad:</p><div class="famcode">${esc(c.code)}</div>
    <div class="btnrow"><button id="g-sync">Save now</button><button class="ghost" id="g-off">Turn off</button></div>
    ${boardLine()}`;
}
function bindGrownup() {
  const redraw = () => { $('grownup').innerHTML = grownupHtml(); bindGrownup(); };
  const on = async code => { const r = await turnOn(code); redraw(); toast(r.ok ? (r.changed ? 'Saved online, and explorers arrived from your other device.' : 'Saving online.') : r.why); if (r.changed) window.dispatchEvent(new Event('cc-who')); };
  if ($('g-sign')) $('g-sign').onclick = () => offerPin(S.profile.name, () => redraw(), true);
  if ($('g-back')) $('g-back').onclick = () => signBack(r => { redraw(); if (r.changed) window.dispatchEvent(new Event('cc-who')); });
  if ($('g-on')) $('g-on').onclick = () => on();
  if ($('g-code')) $('g-code').onclick = () => {
    openSheet(`<h3>Family code</h3><form class="recform" onsubmit="return false"><label class="whoname">The code from your other iPad<input type="text" id="g-in" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="otter-maple-river-ridge-482"></label></form>
     <div class="btnrow"><button class="ghost" id="g-cancel">Cancel</button><button id="g-ok">Use this code</button></div>`, { close: true });
    $('g-cancel').onclick = closeSheet; $('g-ok').onclick = () => { const v = $('g-in').value; closeSheet(); on(v); };
  };
  if ($('g-board')) $('g-board').onclick = () => { const hide = !boardHidden(currentId()); setBoardHidden(currentId(), hide); redraw(); syncAll(false);
    toast(hide ? `${S.profile.name || 'This explorer'} is hidden from the leaderboard.` : `${S.profile.name || 'This explorer'} is on the leaderboard.`); };
  if ($('g-sync')) $('g-sync').onclick = async () => { const r = await syncAll(false); redraw(); toast(r.ok ? 'Saved online.' : 'Could not reach the website. It will try again.'); };
  if ($('g-off')) $('g-off').onclick = () => { turnOff(); redraw(); toast('Online saving is off. Everything is still on this iPad.'); };
}

const kitOpens = k => k.place ? `Opens ${esc(k.opens)}, a place in ${esc(k.world)}` : `Opens a whole new world: ${esc(k.opens)}`;
const kitRow = k => `<div class="kit${k.have ? ' have' : ''}"><b>${esc(k.name)}</b><span>${k.have ? `${kitOpens(k)}.` : `Find ${k.need} more to earn it. ${kitOpens(k)}.`}</span></div>`;

export function renderMe() {
  const rk = rank(), ks = kit(), look = S.profile.look, bud = buddyOf();
  $('me').innerHTML = `
  <div class="mecard">
   <div class="mefig">${avatar(look, S, 220, { pet: true })}${bud ? `<button class="mebuddy" id="mebuddy" aria-label="Trail buddy: ${esc(bud.name)}">${artFit(bud, 64)}<i>Trail buddy</i></button>` : ''}</div>
   <div class="meinfo">
    <h2><button class="namebtn" id="namebtn">${S.profile.name ? esc(S.profile.name) : 'Add your name'}<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 20 L5 15 L15 5 L19 9 L9 19Z M13 7 L17 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg></button></h2>
    <div class="merank">Level ${rk.level} &middot; ${rk.title}</div>
    <button id="dress" class="dressbtn">Dress up${unseen().length ? ' <span class="newstar">&#9733; new</span>' : ''}</button>
    <button class="ghost meswitch" id="meswitch">Change explorer</button>
   </div>
  </div>
  <h3 class="mehead">Field kit</h3>
  <div class="kitlist">${ks.filter(k => k.have).map(kitRow).join('')}</div>
  ${ks.some(k => !k.have) ? `<details class="kitmore"><summary>More to earn <em>${ks.filter(k => !k.have).length}</em></summary><div class="kitrest">${ks.filter(k => !k.have).map(kitRow).join('')}</div></details>` : ''}
  <h3 class="mehead">For grown-ups</h3>
  <div class="grownup" id="grownup">${grownupHtml()}</div>`;
  bindGrownup();
  if ($('mebuddy')) $('mebuddy').onclick = () => detail(bud);
  $('meswitch').onclick = () => window.dispatchEvent(new Event('cc-who'));
  $('namebtn').onclick = () => {
    openSheet(`<h3>What is your name?</h3><form class="recform" onsubmit="return false"><label class="whoname">Your name<input type="text" id="n-name" maxlength="20" autocomplete="off" autocapitalize="words" spellcheck="false" value="${esc(S.profile.name || '')}"></label></form>
     <div class="btnrow"><button class="ghost" id="n-cancel">Cancel</button><button id="n-ok">Save</button></div>`, { close: true });
    const done = () => { const v = $('n-name').value.replace(/[<>]/g, '').trim().slice(0, 20); if (v) { S.profile.name = v; save(); } closeSheet(); renderMe(); };
    $('n-ok').onclick = done; $('n-name').onkeydown = e => { if (e.key === 'Enter') done(); }; $('n-cancel').onclick = closeSheet;
    setTimeout(() => $('n-name').focus(), 50);
  };
  $('dress').onclick = () => wardrobe(openSheet, closeSheet, renderMe);
}
