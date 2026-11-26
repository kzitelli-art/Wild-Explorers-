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
import { avatar, wardrobe, unseen, petSvg } from './character.js';
import { openSheet, closeSheet } from './ui.js';

const stars = (n, of = 5) => `<span class="stars" aria-label="${n} of ${of} stars">${'★'.repeat(n)}<i>${'★'.repeat(of - n)}</i></span>`;

export function renderMe() {
  const rk = rank(), ks = kit(), sk = skills(), look = S.profile.look;
  const pct = rk.next ? Math.round(100 * (rk.badges - rk.next.from) / (rk.next.at - rk.next.from)) : 100;
  $('me').innerHTML = `
  <div class="mecard"><button class="ghost meswitch" id="meswitch">Switch explorer</button>
   <div class="mefig">${avatar(look, S, 200, { pet: true })}</div>
   <div class="meinfo">
    <h2>${esc(S.profile.name || 'Explorer')}</h2>
    <div class="merank">Level ${rk.level} &middot; ${rk.title}</div>
    <div class="bar"><i style="width:${pct}%"></i></div>
    <div class="mestat">${(t => [`${t.m} mastered`, t.rel && `${t.rel} let go`, t.w && `${t.w} found outside`, t.p && `${t.p} in the real case`].filter(Boolean).join(' &middot; '))(tally())}</div>
    <div class="menext">${rk.next ? `${rk.next.need} more badge${rk.next.need === 1 ? '' : 's'} to become a ${rk.next.title}` : 'The highest rank there is'}</div>
    <button id="dress" class="dressbtn">Dress up${unseen().length ? ' <span class="newstar">&#9733; new</span>' : ''}</button>
   </div>
  </div>

  <h3 class="mehead">Field kit</h3>
  <div class="kit">${ks.map(k => `<div class="kitem ${k.have ? 'have' : ''}"><b>${k.name}</b><span>${k.have ? `Opens ${k.opens}` : `${k.need} more animal${k.need === 1 ? '' : 's'} to earn it. Opens ${k.opens}.`}</span></div>`).join('')}</div>

  <h3 class="mehead">Skills</h3>
  <div class="skills">${sk.map(x => `<div class="skill"><b>${x.name}</b>${stars(x.level)}<span>${x.value} ${x.how}${x.next ? ` &middot; next star at ${x.next}` : ''}</span></div>`).join('')}</div>

  ${REGIONS.map(r => { const b = badgeBook(r.id);
    return `<h3 class="mehead">${r.name} badges <em>${b.earned} of ${b.slots}</em></h3>
    <div class="badges">${b.species.map(s => { const t = badgeTier(s); const z = artSize(s, 30);
      return `<button class="bdg ${t}" data-id="${s.id}" aria-label="${t === 'none' ? 'Not found yet' : s.name}">${t === 'none' ? '' : artSvg(s.art || s.id, z)}</button>`; }).join('')}${
      '<span class="bdg blank"></span>'.repeat(Math.max(0, b.slots - b.inBuild))}</div>
    <div class="menote">${b.inBuild} of the ${b.slots} animals are in the game so far. More are on the way.</div>`; }).join('')}
  <div class="legend"><span class="bdg seen"></span>seen <span class="bdg bronze"></span>caught <span class="bdg silver"></span>studied <span class="bdg gold"></span>mastered</div>`;

  $('meswitch').onclick = () => window.dispatchEvent(new Event('cc-who'));
  $('dress').onclick = () => wardrobe(openSheet, closeSheet, renderMe);
  $('me').querySelectorAll('.bdg[data-id]').forEach(b => b.onclick = () => { const s = byId(b.dataset.id); if (S.found[s.id]) detail(s); });
}
