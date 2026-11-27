/* ============ ME ============
   His naturalist. The rank comes from badges, the skills from what he does,
   the kit from places he has earned, and every animal he catches is a badge
   in that region's book of 100. All of it is worked out from the save. */
import { REGIONS, artSvg, artSize } from './data.js';
import { S, save } from './state.js';
import { rank, skills, kit, badgeBook, badgeTier } from './progress.js';
import { $, esc, show } from './ui.js';
import { detail, tally } from './guide.js';
import { byId } from './data.js';

export { avatar } from './character.js';
import { avatar, wardrobe, unseen, petSvg, markMeritsSeen } from './character.js';
import { meritsHtml } from './merits.js';
import { speak } from './ui.js';
import { openSheet, closeSheet } from './ui.js';

const stars = (n, of = 5) => `<span class="stars" aria-label="${n} of ${of} stars">${'★'.repeat(n)}<i>${'★'.repeat(of - n)}</i></span>`;

export function renderMe() {
  const rk = rank(), ks = kit(), look = S.profile.look;
  $('me').innerHTML = `
  <div class="mecard">
   <div class="mefig">${avatar(look, S, 220, { pet: true })}</div>
   <div class="meinfo">
    <h2><button class="namebtn" id="namebtn">${S.profile.name ? esc(S.profile.name) : 'Add your name'}<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 20 L5 15 L15 5 L19 9 L9 19Z M13 7 L17 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg></button></h2>
    <div class="merank">Level ${rk.level} &middot; ${rk.title}</div>
    <button id="dress" class="dressbtn">Dress up${unseen().length ? ' <span class="newstar">&#9733; new</span>' : ''}</button>
    <button class="ghost meswitch" id="meswitch">Change explorer</button>
   </div>
  </div>
  <h3 class="mehead">Field kit</h3>
  <div class="kitlist">${ks.map(k => `<div class="kit${k.have ? ' have' : ''}"><b>${esc(k.name)}</b><span>${k.have ? `Opens ${esc(k.opens)}` : `Find ${k.need} more to earn it. Opens ${esc(k.opens)}.`}</span></div>`).join('')}</div>`;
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
