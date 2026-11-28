/* DRIFT: the creek. He lifts a rock upstream; what was under it washes
   downstream. He holds a net where the current will carry it.
   The skill is reading the water. The pale lines on the stream are the real
   paths the current follows, so the input is on the screen: an animal that
   simply tumbles will follow the line it starts on. Each animal's own way of
   moving (cling, burst, dart, skate, whirl, flutter) comes from its data. */
import { COARSE, critArt } from '../render.js';
import { rOf } from '../research.js';
import { makeCrit, rollSize } from '../field.js';
import { gearFx } from '../gear.js';
import { SFX } from '../sound.js';

const TUNE = { current: 78, settleMs: 220, netTouch: 112, netMouse: 92, follow: 70, lookMs: 1300, gapS: 0.85 };
let rocks = [], flowEl = null, netEl = null, ghostEl = null, lookT = null;
const net = { x: 0, y: 0, tx: 0, ty: 0, down: false, set: false, t0: 0, w: 100 };

/* the current at a point: downstream, pushed sideways around each boulder */
function flow(x, y, W, H) {
  let vx = 0, vy = 1;
  for (const r of rocks) {
    const dx = x - r.x, dy = y - r.y, d = Math.hypot(dx, dy), reach = r.r * 2.6;
    if (d < reach) {
      const k = 1 - d / reach;
      if (dy < r.r * .6) vx += (dx >= 0 ? 1 : -1) * k * 1.5;      // split around it
      else vx -= (dx >= 0 ? 1 : -1) * k * .5;                     // and close up behind
      if (dy > 0 && Math.abs(dx) < r.r) vy -= k * .55;            // slack water in its shadow
    }
  }
  if (x < W * .06) vx += .5; if (x > W * .94) vx -= .5;
  return [vx, Math.max(.25, vy)];
}

function drawStream(F, W, H) {
  rocks = [[.3, .42], [.68, .56], [.44, .74]].map(([fx, fy], i) =>
    ({ x: W * (fx + (Math.random() - .5) * .12), y: H * (fy + (Math.random() - .5) * .06), r: Math.max(24, W * (.065 - i * .008)) }));
  let lines = '';
  for (let i = 0; i < 9; i++) {
    let x = W * (.08 + i * .105), y = -10, d = `M${x.toFixed(1)} ${y}`;
    for (let k = 0; k < 600 && y < H + 20; k++) { const [vx, vy] = flow(x, y, W, H); x += vx * 9; y += vy * 9; d += ` L${x.toFixed(1)} ${y.toFixed(1)}`; }
    lines += `<path d="${d}" class="flowline" style="animation-delay:${-i * .37}s"/>`;
  }
  const boulders = rocks.map(r => `<ellipse cx="${r.x}" cy="${r.y}" rx="${r.r}" ry="${r.r * .82}" fill="#5e615c"/><ellipse cx="${r.x - r.r * .2}" cy="${r.y - r.r * .22}" rx="${r.r * .6}" ry="${r.r * .42}" fill="#7d807a" opacity=".85"/>
    <path d="M${r.x - r.r} ${r.y + r.r * .3} Q${r.x} ${r.y + r.r * 1.5} ${r.x + r.r} ${r.y + r.r * .3}" fill="none" stroke="rgba(235,245,245,.35)" stroke-width="2"/>`).join('');
  flowEl = document.createElement('div'); flowEl.className = 'stream';
  flowEl.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${lines}${boulders}</svg>`;
  F.stage.appendChild(flowEl);
}

function netSvg(w, cls) {
  const h = w * .62;
  return `<svg class="${cls}" width="${w + 8}" height="${h + 8}" viewBox="-4 -4 ${w + 8} ${h + 8}">
   <path d="M0 6 Q${w / 2} ${h * 1.9} ${w} 6" fill="rgba(240,235,215,.16)" stroke="rgba(245,235,210,.5)" stroke-width="1.2"/>
   ${[.2, .35, .5, .65, .8].map(k => `<path d="M${w * k} 7 L${w * (.5 + (k - .5) * .5)} ${h * .9}" stroke="rgba(245,235,210,.3)" stroke-width="1"/>`).join('')}
   <path d="M${w * .08} ${h * .34} Q${w / 2} ${h * .8} ${w * .92} ${h * .34}" fill="none" stroke="rgba(245,235,210,.3)" stroke-width="1"/>
   <path class="rim" d="M0 6 Q${w / 2} -4 ${w} 6" fill="none" stroke="rgba(245,235,210,.95)" stroke-width="4" stroke-linecap="round"/></svg>`;
}
function buildNet(F) {
  net.w = (COARSE ? TUNE.netTouch : TUNE.netMouse) * Math.max(.75, F.SCALE) * gearFx().net;
  netEl = document.createElement('div'); netEl.className = 'net'; netEl.innerHTML = netSvg(net.w, 'netsvg'); netEl.style.display = 'none';
  ghostEl = document.createElement('div'); ghostEl.className = 'net ghost'; ghostEl.innerHTML = netSvg(net.w, 'netsvg'); ghostEl.style.display = 'none';
  F.stage.appendChild(netEl); F.stage.appendChild(ghostEl);
}
const place = (el, x, y) => { el.style.transform = `translate(${x}px,${y}px) translate(-50%,-12px)`; };

export const drift = {
  limit: 0,                                   // no clock: the round ends when the water has carried everything past
  start(F, picks, W, H) {
    [...F.stage.querySelectorAll('.underside')].forEach(n => { n.style.top = (H * .02) + 'px'; n.style.height = (H * .2) + 'px'; n.style.opacity = '.55'; });
    drawStream(F, W, H); buildNet(F);
    const sc = F.ARTS * 1.25;
    picks.forEach((s, i) => {
      const mul = rollSize(), x = W * (.24 + Math.random() * .52), y = H * (.08 + Math.random() * .08);
      const c = makeCrit(s, x, y, -Math.PI / 2, critArt(s, sc * mul, false), sc * mul, mul);
      Object.assign(c, { d: s.drift, go: TUNE.lookMs / 1000 + i * TUNE.gapS + Math.random() * .4, ph: Math.random() * 6.28, bt: 0, moving: true, spin: 0, lat: 0 });
    });
    net.down = net.set = false;
    F.say(F.hasRare ? 'Wait. Something big is holding on under there.' : 'Look. Then hold the net where the water will carry them.');
    clearTimeout(lookT);
    lookT = setTimeout(() => { if (F.phase === 'freeze') { F.phase = 'run'; F.say('Here they come.'); } }, TUNE.lookMs);
  },
  update(F, dt, W, H) {
    let alive = 0;
    const v0 = TUNE.current * Math.max(.6, F.SCALE) * (H / 520) * F.pace;
    // the net moves slowly through water: better to set it ahead than to chase
    if (net.down) { const dx = net.tx - net.x, dy = net.ty - net.y, d = Math.hypot(dx, dy), step = TUNE.follow * dt;
      if (d > step) { net.x += dx / d * step; net.y += dy / d * step; } else { net.x = net.tx; net.y = net.ty; }
      if (!net.set && performance.now() - net.t0 > TUNE.settleMs) { net.set = true; netEl.classList.add('set'); }
      place(netEl, net.x, net.y); }
    F.crits.forEach(c => {
      if (c.state !== 'live') return; alive++; c.t += dt;
      const d = c.d;
      if (F.phase === 'run' && c.t > c.go) {
        const [fx, fy] = flow(c.x, c.y, W, H);
        let k = d.speed * c.vig.speed, lat = 0;
        if (d.burst || d.hold) { c.bt -= dt; if (c.bt <= 0) { c.moving = !c.moving;
          c.bt = c.moving ? .35 + Math.random() * .5 : (d.hold ? .5 + Math.random() * .9 * d.hold : .3 + Math.random() * .4);
          c.lat = (Math.random() - .5) * 2 * (d.sway || 0); } }
        if (d.burst) { k *= c.moving ? 1.5 : .2; lat = c.moving ? c.lat * 60 : 0; }
        else if (d.hold) { k *= c.moving ? 1 : 0; lat = c.moving ? c.lat * 30 : 0; }
        else lat = Math.sin(c.t * 2.2 + c.ph) * (d.sway || 0) * 34;
        const surf = d.surface ? .35 : 1;                 // surface animals mostly ignore the current
        c.x += (fx * v0 * k * surf + lat * F.SCALE) * dt;
        c.y += fy * v0 * k * dt;
        if (d.whirl) { c.x += Math.cos(c.t * 5 + c.ph) * 50 * F.SCALE * dt; c.y += Math.sin(c.t * 5 + c.ph) * 38 * F.SCALE * dt; }
        c.x = Math.max(14, Math.min(W - 14, c.x));
        if (d.style === 'tumble') c.spin += dt * 110;
        else if (d.whirl) c.spin = c.t * 280;
        else if (d.surface) c.spin = Math.max(-50, Math.min(50, lat * .9)) + 180;   // faces the way it skates
        else c.spin = Math.max(-28, Math.min(28, lat * .5));                         // head upstream, so it goes down tail first
        // into the net?
        if (net.down && net.set && Math.abs(c.x - net.x) < net.w / 2 + c.s.move.size && c.y > net.y - 8 && c.y < net.y + net.w * .4) {
          c.state = 'caught'; c.el.classList.add('gone'); SFX.pop();
          if (c.s.protected) { F.pop(c.x, net.y, 'Photo! Then let it go.', true); return; }      // protected: a quick photo in the net, then straight back
          const r = rOf(c.s.id), rec = r.n > 0 && c.mm > (r.best || 0);
          F.pop(c.x, net.y, c.s.morph ? `Rare colour: ${c.s.morph.name}!` : c.s.tier === 'legendary' ? 'Legendary!' : c.s.rare ? `${c.mm} mm, got it!` : rec ? `${c.mm} mm, a record` : `${c.mm} mm`, rec || c.s.rare);
        } else if (c.y > H + 40) F.spotted(c);
      }
      const crawl = F.phase === 'run' && c.t > c.go && d.style !== 'tumble' && c.moving !== false;
      if (crawl !== c.crawl) { c.crawl = crawl; c.el.classList.toggle('run', crawl); }
      c.el.style.transform = `translate(${c.x}px,${c.y}px) translate(-50%,-50%) rotate(${c.spin}deg)`;
    });
    return alive;
  },
  pointer(F, type, x, y) {
    if (!netEl) return;
    if (type === 'down') {
      if (F.phase !== 'run' && F.phase !== 'freeze') return;
      net.down = true; net.set = false; net.t0 = performance.now();
      net.x = net.tx = x; net.y = net.ty = y; SFX.splash();
      netEl.classList.remove('set'); netEl.style.display = 'block'; ghostEl.style.display = 'none';
      netEl.style.animation = 'none'; void netEl.offsetWidth; netEl.style.animation = '';
      place(netEl, x, y);
    } else if (type === 'move') {
      if (net.down) { net.tx = x; net.ty = y; }
      else if (!COARSE) { ghostEl.style.display = 'block'; place(ghostEl, x, y); }
    } else if (type === 'up' || type === 'leave') {
      net.down = net.set = false; netEl.style.display = 'none';
      if (type === 'leave') ghostEl.style.display = 'none';
    }
  },
  resize() {},
  end() {
    clearTimeout(lookT);
    for (const el of [flowEl, netEl, ghostEl]) if (el) el.remove();
    flowEl = netEl = ghostEl = null; net.down = net.set = false;
  },
};
