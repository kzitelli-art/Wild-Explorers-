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

const SKIN = ['#f6d7b8', '#e8b98c', '#c98e5e', '#9a6238', '#6b4226'];
const HAIR = ['#2a1c12', '#5a3a1e', '#a8742c', '#d8b25a', '#14110f'];
const VEST = ['#5a7a3e', '#a8842c', '#3f6a8a', '#a8452e', '#6b4a8a'];
const HAT = ['#c9a878', '#5a7a3e', '#8a5a34', '#3f6a8a', '#a8452e'];
export const LOOKS = { skin: ['Skin', SKIN], hair: ['Hair', HAIR], vest: ['Vest', VEST], hat: ['Hat', HAT] };

/** the character, drawn with whatever kit he has earned */
export function avatar(look, kitList, size = 180) {
  const has = id => kitList.some(k => k.id === id && k.have);
  const sk = SKIN[look.skin % SKIN.length], hr = HAIR[look.hair % HAIR.length], vs = VEST[look.vest % VEST.length], ht = HAT[look.hat % HAT.length];
  const boots = has('waders') ? `<rect x="40" y="118" width="15" height="42" rx="5" fill="#4a6a4a"/><rect x="65" y="118" width="15" height="42" rx="5" fill="#4a6a4a"/><rect x="36" y="150" width="21" height="11" rx="5" fill="#34503a"/><rect x="63" y="150" width="21" height="11" rx="5" fill="#34503a"/>`
    : has('boots') ? `<rect x="40" y="136" width="15" height="24" rx="5" fill="#33302a"/><rect x="65" y="136" width="15" height="24" rx="5" fill="#33302a"/><rect x="36" y="150" width="21" height="11" rx="5" fill="#1f1d19"/><rect x="63" y="150" width="21" height="11" rx="5" fill="#1f1d19"/>`
    : `<rect x="37" y="151" width="20" height="10" rx="5" fill="#5a4630"/><rect x="63" y="151" width="20" height="10" rx="5" fill="#5a4630"/>`;
  return `<svg class="avatar" width="${size * .75}" height="${size}" viewBox="0 0 120 164" aria-hidden="true">
  ${has('pack') ? `<rect x="30" y="66" width="60" height="50" rx="12" fill="#7a5a34"/><rect x="38" y="60" width="44" height="14" rx="6" fill="#8a6a40"/>` : ''}
  <rect x="42" y="112" width="13" height="42" rx="5" fill="#4a5a6b"/><rect x="65" y="112" width="13" height="42" rx="5" fill="#4a5a6b"/>${boots}
  <rect x="34" y="66" width="52" height="54" rx="14" fill="#e8dcc0"/>
  <path d="M34 80 Q34 66 48 66 L52 66 L52 120 L34 120Z M86 80 Q86 66 72 66 L68 66 L68 120 L86 120Z" fill="${vs}"/>
  <rect x="38" y="96" width="11" height="9" rx="2" fill="rgba(0,0,0,.18)"/><rect x="71" y="96" width="11" height="9" rx="2" fill="rgba(0,0,0,.18)"/>
  <rect x="20" y="70" width="14" height="40" rx="7" fill="${vs}"/><rect x="86" y="70" width="14" height="40" rx="7" fill="${vs}"/>
  <circle cx="27" cy="112" r="7" fill="${sk}"/><circle cx="93" cy="112" r="7" fill="${sk}"/>
  <path d="M14 116 L26 116 L24 134 Q20 137 16 134Z" fill="rgba(210,230,230,.75)" stroke="#8aa0a0" stroke-width="1.2"/>
  ${has('torch') ? `<rect x="89" y="104" width="9" height="24" rx="3" fill="#33302a"/><path d="M86 104 L101 104 L104 96 L83 96Z" fill="#5a5448"/><path d="M83 96 L104 96 L112 78 L75 78Z" fill="rgba(170,120,255,.35)"/>` : ''}
  <circle cx="60" cy="42" r="24" fill="${sk}"/>
  <path d="M37 40 Q38 20 60 19 Q82 20 83 40 Q74 30 60 30 Q46 30 37 40Z" fill="${hr}"/>
  <circle cx="51" cy="44" r="2.6" fill="#241a12"/><circle cx="69" cy="44" r="2.6" fill="#241a12"/>
  <path d="M51 54 Q60 61 69 54" fill="none" stroke="#7a3a2a" stroke-width="2.2" stroke-linecap="round"/>
  <ellipse cx="60" cy="25" rx="36" ry="7" fill="${ht}"/><path d="M40 25 Q42 6 60 6 Q78 6 80 25Z" fill="${ht}"/><path d="M40 23 Q60 28 80 23" fill="none" stroke="rgba(0,0,0,.28)" stroke-width="3"/>
  </svg>`;
}

const stars = (n, of = 5) => `<span class="stars" aria-label="${n} of ${of} stars">${'★'.repeat(n)}<i>${'★'.repeat(of - n)}</i></span>`;

export function renderMe() {
  const rk = rank(), ks = kit(), sk = skills(), look = S.profile.look;
  const pct = rk.next ? Math.round(100 * (rk.badges - rk.next.from) / (rk.next.at - rk.next.from)) : 100;
  $('me').innerHTML = `
  <div class="mecard"><button class="ghost meswitch" id="meswitch">Switch explorer</button>
   <div class="mefig">${avatar(look, ks, 200)}</div>
   <div class="meinfo">
    <h2>${esc(S.profile.name || 'Explorer')}</h2>
    <div class="merank">Level ${rk.level} &middot; ${rk.title}</div>
    <div class="bar"><i style="width:${pct}%"></i></div>
    <div class="mestat">${(t => [`${t.m} mastered`, t.rel && `${t.rel} let go`, t.w && `${t.w} found outside`, t.p && `${t.p} in the real case`].filter(Boolean).join(' &middot; '))(tally())}</div>
    <div class="menext">${rk.next ? `${rk.next.need} more badge${rk.next.need === 1 ? '' : 's'} to become a ${rk.next.title}` : 'The highest rank there is'}</div>
    <div class="looks">${Object.entries(LOOKS).map(([k, [label, cols]]) =>
      `<button class="look" data-look="${k}"><span style="background:${cols[look[k] % cols.length]}"></span>${label}</button>`).join('')}</div>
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
  $('me').querySelectorAll('[data-look]').forEach(b => b.onclick = () => {
    const k = b.dataset.look; look[k] = (look[k] + 1) % LOOKS[k][1].length; save(); renderMe(); });
  $('me').querySelectorAll('.bdg[data-id]').forEach(b => b.onclick = () => { const s = byId(b.dataset.id); if (S.found[s.id]) detail(s); });
}
