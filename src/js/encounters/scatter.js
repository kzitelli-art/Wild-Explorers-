/* SCATTER: the forest floor. Everything freezes, then runs for the edges.
   The cup takes a moment to land, so the skill is tapping where it is going. */
import { TUNING } from '../config.js';
import { critArt } from '../render.js';
import { rOf } from '../research.js';
import { makeCrit, rollSize, SHADOW } from '../field.js';
import { SFX } from '../sound.js';

let cupEl = null, shadowEl = null, dirty = true, pending = null, freezeT = null;
const cup = { x: -999, y: -999, ready: true };

function buildCup(F) {
  const R = F.CUPR, D = R * 2 + 26;
  cupEl = document.createElement('div'); cupEl.className = 'cup';
  cupEl.innerHTML = `<svg width="${D}" height="${D}" viewBox="0 0 ${D} ${D}">
  <ellipse class="rim" cx="${D / 2}" cy="${D / 2}" rx="${R}" ry="${R}"
   fill="rgba(255,255,255,.08)" stroke="rgba(245,235,210,.75)" stroke-width="2.5"/>
  <ellipse cx="${D / 2}" cy="${D / 2}" rx="${R * .72}" ry="${R * .72}" fill="none"
   stroke="rgba(245,235,210,.25)" stroke-width="1"/>
  <circle cx="${D / 2}" cy="${D / 2}" r="2" fill="rgba(245,235,210,.7)"/></svg>`;
  F.stage.appendChild(cupEl);
  shadowEl = document.createElement('div'); shadowEl.className = 'shadow';
  shadowEl.style.width = shadowEl.style.height = (R * 2 + 2) + 'px';
  F.stage.appendChild(shadowEl);
}
function drawCup(F) {
  if (!cupEl) buildCup(F);
  cupEl.style.transform = `translate(${cup.x}px,${cup.y}px) translate(-50%,-50%)`;
  shadowEl.style.transform = `translate(${cup.x + 16}px,${cup.y + 18}px) translate(-50%,-50%)`;
  cupEl.classList.toggle('cooling', !cup.ready);
}
function dropCup() { if (cupEl) { cupEl.remove(); shadowEl.remove(); cupEl = shadowEl = null; } }

function pounce(F, tx, ty) {
  if (!cup.ready) return; cup.ready = false; drawCup(F);
  const ghost = document.createElement('div'); ghost.className = 'drop';
  ghost.style.cssText = `left:${tx}px;top:${ty}px;width:${F.CUPR * 2}px;height:${F.CUPR * 2}px`;
  F.stage.appendChild(ghost);
  setTimeout(() => {
    ghost.remove();
    if (F.phase !== 'run' && F.phase !== 'freeze') { cup.ready = true; dirty = true; return; }
    let hit = null, best = 1e9;
    F.crits.forEach(c => { if (c.state !== 'live') return;
      const d = Math.hypot(c.x - tx, c.y - ty); if (d < F.GRAB + c.s.move.size * F.SCALE && d < best) { best = d; hit = c; } });
    if (hit) {
      hit.state = 'caught'; hit.el.classList.add('gone'); SFX.pop();
      if (hit.s.sound && SFX[hit.s.sound]) setTimeout(SFX[hit.s.sound], 260);
      const r = rOf(hit.s.id), rec = r.n > 0 && hit.mm > (r.best || 0);
      F.pop(tx, ty, hit.s.rare ? `${hit.mm} mm — got it!` : rec ? `${hit.mm} mm — a record` : `${hit.mm} mm`, rec || hit.s.rare);
    } else {
      F.misses++;
      F.crits.forEach(c => { if (c.state !== 'live') return;
        const d = Math.hypot(c.x - tx, c.y - ty);
        if (d < 130 * F.SCALE) {
          if (c.s.move.curl && d < 70 * F.SCALE) { c.curled = true; c.el.innerHTML = SHADOW + critArt(c.s, c.scale, true); F.pop(c.x, c.y, c.s.move.curlWord || 'rolled up');
            setTimeout(() => { if (c.state === 'live') { c.curled = false; c.el.innerHTML = SHADOW + critArt(c.s, c.scale, false); } }, 2600); }
          else { c.t = 99; c.dir += (Math.random() - .5) * 1.2; c.boost = TUNING.spook; }
        } });
      F.mark(tx, ty); F.pop(tx, ty, 'missed'); SFX.miss();
    }
    setTimeout(() => { cup.ready = true; dirty = true; }, TUNING.recoverMs);
  }, TUNING.cupDelayMs);
}

export const scatter = {
  limit: TUNING.roundSeconds,
  start(F, picks, W, H) {
    const big = F.ARTS * TUNING.closeScale;               // zoomed right in
    picks.forEach((s, i) => {
      const ang = (i / picks.length) * Math.PI * 2 + Math.random();
      const sp = (30 + Math.random() * 70) * Math.max(.7, F.SCALE);
      const mul = rollSize();
      const c = makeCrit(s, W / 2 + Math.cos(ang) * sp, H / 2 + Math.sin(ang) * sp * .8, ang, critArt(s, big * mul, false), big * mul, mul);
      c.burstT = 0; c.running = true; c.curled = false;
    });
    cup.ready = true; dirty = true;
    F.say(F.hasRare ? 'Wait — something under there is bigger than the rest.' : 'Freeze — look before you grab.');
    clearTimeout(freezeT);
    freezeT = setTimeout(() => { if (F.phase === 'freeze') { F.phase = 'run'; F.say('Go.'); } }, F.hasRare ? TUNING.freezeRareMs : TUNING.freezeMs);
  },
  update(F, dt, W, H) {
    let alive = 0;
    F.crits.forEach(c => {
      if (c.state !== 'live') return; alive++; c.t += dt;
      const m = c.s.move;
      if (F.phase === 'run' && c.t > m.startle / F.pace && !c.curled) {
        if (m.burst) { c.burstT -= dt; if (c.burstT <= 0) { c.running = !c.running;
          c.burstT = c.running ? .5 + Math.random() * .4 : .25 + Math.random() * .3; } }
        if (c.running) {
          c.dir += (Math.random() - .5) * m.jitter * dt * 5;
          if (c.boost > 1) c.boost = Math.max(1, c.boost - dt * .5);
          const v = m.dash * F.SCALE * TUNING.closeSpeed * F.pace * (c.boost || 1);   // zoomed in, so it has to move
          c.x += Math.cos(c.dir) * v * dt; c.y += Math.sin(c.dir) * v * dt;
        }
        const e = 40;
        if (c.x < -e || c.x > W + e || c.y < -e || c.y > H + e) F.spotted(c);
      }
      const moving = F.phase === 'run' && c.t > m.startle / F.pace && !c.curled && c.running;
      if (moving !== c.moving) { c.moving = moving; c.el.classList.toggle('run', moving); }      // legs going
      c.el.style.transform = `translate(${c.x}px,${c.y}px) translate(-50%,-50%) rotate(${c.dir * 180 / Math.PI + 90}deg)`;
    });
    return alive;
  },
  frame(F) {
    if (pending) { cup.x = pending.x; cup.y = pending.y; pending = null; dirty = true; }
    if (dirty) { drawCup(F); dirty = false; }
  },
  pointer(F, type, x, y) {
    if (type === 'move') pending = { x, y };
    else if (type === 'leave') { pending = null; cup.x = -999; dirty = true; }
    else if (type === 'down') {
      cup.x = x; cup.y = y; pending = null; drawCup(F);
      if (F.phase === 'run' || F.phase === 'freeze') pounce(F, x, y);
    }
  },
  resize(F) { if (cupEl) { dropCup(); drawCup(F); } },
  end() { clearTimeout(freezeT); dropCup(); cup.x = cup.y = -999; },
};
