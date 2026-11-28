/* ============ BADGES ============
   What he has earned: his rank and how close the next one is, the merit
   badges, and the skills that grow with what he does. All derived from the
   save. His character lives on Me; every animal lives in the Field Guide. */
import { S } from './state.js';
import { rank, skills } from './progress.js';
import { $, speak } from './ui.js';
import { tally } from './guide.js';
import { meritsHtml } from './merits.js';
import { markMeritsSeen } from './character.js';
import { renderBoard } from './board.js';
import { stars as taskStars, tasksHtml } from './missions.js';

const stars = (n, of = 5) => `<span class="stars" aria-label="${n} of ${of} stars">${'★'.repeat(n)}<i>${'★'.repeat(of - n)}</i></span>`;

export function renderBadges() {
  const rk = rank(), sk = skills();
  const pct = rk.next ? Math.round(100 * (rk.badges - rk.next.from) / (rk.next.at - rk.next.from)) : 100;
  $('badgesview').innerHTML = `
  <div class="rankcard">
   <div class="rklevel"><b>${rk.level}</b><span>Level</span></div>
   <div class="rkinfo"><h2>${rk.title}</h2>
    <div class="bar"><i style="width:${pct}%"></i></div>
    <div class="menext">${rk.badges} animal badge${rk.badges === 1 ? '' : 's'} &middot; ${rk.next ? `${rk.next.need} more to become a ${rk.next.title}` : 'the highest rank there is'}</div>
    <div class="mestat pills">${(t => [`&#11088; ${taskStars()} task${taskStars() === 1 ? '' : 's'}`, `${t.m} mastered`, t.rel && `${t.rel} let go`, t.w && `${t.w} found outside`, t.p && `${t.p} in the real case`].filter(Boolean).map(x => `<span>${x}</span>`).join(''))(tally())}</div></div>
  </div>
  <h3 class="mehead">Explorers</h3><div class="lbd" id="lbd"></div>
  ${tasksHtml({ open: false })}
  ${meritsHtml()}
  <h3 class="mehead">Skills</h3>
  <div class="skills">${sk.map(x => `<div class="skill"><b>${x.name}</b>${stars(x.level)}<span>${x.value} ${x.how}${x.next ? ` &middot; next star at ${x.next}` : ''}</span></div>`).join('')}</div>
  <p class="menote">Every animal you find is a badge too. See them all in the Field Guide.</p>`;
  $('badgesview').querySelectorAll('.merit').forEach(b => b.onclick = () => speak(b.dataset.say, null));
  renderBoard($('lbd'));
  markMeritsSeen();
}
