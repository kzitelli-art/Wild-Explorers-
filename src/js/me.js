/* ============ ME ============
   His naturalist. The rank comes from badges, the skills from what he does,
   the kit from places he has earned, and every animal he catches is a badge
   in that region's book of 100. All of it is worked out from the save. */
import { REGIONS, artSvg, artSize } from './data.js';
import { S, save } from './state.js';
import { rank, skills, kit, badgeBook, badgeTier } from './progress.js';
import { $, esc, show, toast } from './ui.js';
import { syncState, turnOn, turnOff, syncAll, boardHidden, setBoardHidden, credOf, forgetSignIn } from './sync.js';
import { currentId, explorers, peek } from './explorers.js';
import { detail, tally } from './guide.js';
import { byId, artFit } from './data.js';

export { avatar } from './character.js';
import { avatar, wardrobe, unseen, petSvg, markMeritsSeen, buddyOf } from './character.js';
import { meritsHtml } from './merits.js';
import { speak } from './ui.js';
import { openSheet, closeSheet } from './ui.js';
import { offerPin, signBack, notToday } from './cloud.js';

const stars = (n, of = 5) => `<span class="stars" aria-label="${n} of ${of} stars">${'★'.repeat(n)}<i>${'★'.repeat(of - n)}</i></span>`;

const ago = iso => { if (!iso) return 'not yet'; const m = Math.round((Date.now() - Date.parse(iso)) / 60000); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} days ago`; };
const boardLine = () => { const on = !boardHidden(currentId()), nm = S.profile.name ? esc(S.profile.name) : 'this explorer';
  return `<div class="boardopt"><span>Show ${nm} on the leaderboard</span><button class="ghost" id="g-board" aria-pressed="${on}">${on ? 'On' : 'Off'}</button></div>`; };
/** the other explorers on this iPad, and whether each saves online: one quiet line */
function othersLine() {
  const c = syncState(), others = explorers().filter(e => e.id !== currentId()).map(e => [e.id, peek(e.id)]).filter(([, st]) => st);
  if (!others.length) return '';
  const one = ([id, st]) => { const who = esc(st.profile.name || 'Explorer'), cr = credOf(id);
    return cr ? `${who} saves online as ${esc(cr.name)}` : c.on && c.code ? `${who} saves with the family code` : `${who} does not save online yet`; };
  return `<p class="gothers">Also on this iPad: ${others.map(one).join(' &middot; ')}. Each explorer has their own sign-in.</p>`;
}
function grownupHtml() {
  const c = syncState(), cr = credOf(currentId()), nm = S.profile.name ? esc(S.profile.name) : 'This explorer';
  if (cr) return `<p id="g-status"><b>${nm} saves online as ${esc(cr.name)}.</b> Last saved: ${ago(cr.last)}${cr.err ? ' &middot; could not reach the website, will try again' : ''}.</p>
    <p>On another iPad, phone or browser: open the game, tap <b>Existing player</b>, and use this name and the secret number.</p>
    <div class="btnrow"><button id="g-sync">Save now</button><button class="ghost" id="g-off">Sign out of this iPad</button></div>
    ${boardLine()}${othersLine()}`;
  if (!c.on) return `<p><b>Save ${S.profile.name ? nm + '&rsquo;s game' : 'this explorer'} online.</b> Keep this explorer&rsquo;s progress on your website, so it survives a reset and can be opened on another iPad. Each explorer picks their own secret number. Photos of real finds stay on this iPad.</p>
    <div class="btnrow"><button id="g-sign">Pick a secret number</button><button class="ghost" id="g-back">I&rsquo;ve played before</button></div>
    <div class="btnrow"><button class="ghost" id="g-on">Use a family code instead</button><button class="ghost" id="g-code">I have a code</button></div>${othersLine()}`;
  return `<p><b>Saving online</b> with the family code. Last saved: ${ago(c.last)}${c.err ? ' &middot; could not reach the website, will try again' : ''}.</p>
    <p>Family code, to open this collection on another iPad:</p><div class="famcode">${esc(c.code)}</div>
    <div class="btnrow"><button id="g-sync">Save now</button><button class="ghost" id="g-off">Turn off</button></div>
    <div class="btnrow"><button class="ghost" id="g-sign">Pick a secret number for ${nm}</button></div>
    ${boardLine()}${othersLine()}`;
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
  if ($('g-sync')) $('g-sync').onclick = async () => { $('g-sync').disabled = true; $('g-sync').textContent = 'Saving…';
    await syncAll(false); redraw(); const cr = credOf(currentId()), c = syncState();
    toast((cr ? !cr.err : !c.err) ? 'Saved online.' : 'Could not reach the website. It will try again.'); };
  if ($('g-off')) $('g-off').onclick = () => {
    const id = currentId(), cr = credOf(id), nm = S.profile.name || 'This explorer';
    if (!cr) { turnOff(); redraw(); toast('Online saving is off. Everything is still on this iPad.'); return; }
    openSheet(`<h3>Sign ${esc(nm)} out of this iPad?</h3>
     <p class="cloudp">${esc(nm)}&rsquo;s game stays on this iPad, exactly as it is. It just stops saving online here. To save online again, use <b>I&rsquo;ve played before</b> with the name ${esc(cr.name)} and the secret number. Other explorers are not changed.</p>
     <div class="btnrow"><button class="ghost" id="g-out-no">Cancel</button><button id="g-out-ok">Sign out</button></div>`, { close: true });
    $('g-out-no').onclick = closeSheet;
    $('g-out-ok').onclick = async () => { await syncAll(false); forgetSignIn(id); notToday(id); closeSheet(); redraw(); toast(`${nm} is signed out of this iPad. The game is still here.`); };
  };
}

/** the explorer's face on the round button at the end of the top bar: it opens Me */
export function paintFace() {
  const el = $('faceart'); if (el) el.innerHTML = avatar(S.profile.look, S, 44, { head: true });
}

/* he changed what he is wearing somewhere else (the quick outfit sheet, Wear it): his face and Me follow */
addEventListener('cc-look', () => { paintFace(); if (document.getElementById('v-me')?.classList.contains('on')) renderMe(); });

export function renderMe() {
  paintFace();
  const rk = rank(), look = S.profile.look, bud = buddyOf();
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
