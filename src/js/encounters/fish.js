/* FISH: the fishing hole. The same cast, bite and reel as the creek game on
   the Kazi Acres website, rebuilt here so a fish he lands joins his museum.
   Pick a bait, tap the water to cast, watch the bobber. A shadow comes in
   and nibbles; when the bobber goes under, tap. Then hold to reel, and ease
   off when the line goes red, or it snaps. Nothing is lost when it snaps:
   the fish is marked as seen and he can cast again.
   What bites comes from the spot's pool and each fish's taste in bait
   (species data: fish.bait, fish.fight, lengthIn). */
import { SITES, byId, HABITATS } from '../data.js';
import { gearFx, bobberSvg } from '../gear.js';
import { critArt } from '../render.js';
import { makeCrit } from '../field.js';
import { weightToday, vigour, tierOf } from '../rarity.js';
import { supplyCount, useSupply } from '../backpack.js';
import { TUNING } from '../config.js';
import { timeOfDay } from '../trail.js';
import { todayFactor } from '../conditions.js';
import { blocked, useTurn } from '../stamina.js';
import { SFX } from '../sound.js';
import { $ } from '../ui.js';

export const BAITS = [
  { id: 'worm', name: 'Worm', icon: '🪱' },
  { id: 'minnow', name: 'Minnow', icon: '🐟' },
  { id: 'fly', name: 'Fly', icon: '🪶' },
  { id: 'spinner', name: 'Spinner', icon: '✨' },
];
/** the fifth bait: only offered while he carries some; one cast with it doubles the chance of the spot's rare and legendary fish */
export const SPECIAL = { id: 'special', name: 'Special bait', icon: '🌟' };
const baits = () => supplyCount('bait') > 0 ? [...BAITS, SPECIAL] : BAITS;
export const FISHING = {
  wait: [2.2, 6],        // seconds from the bobber landing to the bite
  nibbles: [1, 3],       // small taps on the bobber before the bite
  window: 1.35,          // seconds to tap once the bobber goes under (a hard fighter gives a little less)
  reel: .26,             // how fast holding brings a gentle fish in (share of the way per second)
  pull: .5,              // how fast holding strains the line, times the fish's fight
  ease: 1.1,             // how fast the strain eases when he lets go
  slip: .05,             // how much line a fish takes back while he is not reeling
  snapAfter: .3,         // seconds the line can stay past the limit before it snaps
  surge: [1.4, 3],       // seconds between the fish's runs
  surgeReel: .5,         // a run halves how fast he gains line
  surgePull: .9,         // and strains the line harder
  maxFight: 1.9,         // the hardest any fish may pull: still landable, in about 28 s of careful reeling (tested in a simulation)
  heavy: .35,            // how much a hard fighter slows the reel (tuned so a muskie takes ~18 s, a bluegill ~5 s)
};
const R = (a, b) => a + Math.random() * (b - a);
let bait = 'worm';
let root = null, svg = null, bar = null, meter = null, st = null, leaveText = '';

/** what takes the bait at this spot: pool weight times how much it likes this bait */
export function pickFish(pool, baitId, rnd = Math.random, site = '', day, time) {
  const list = Object.entries(pool).map(([id, w]) => [byId(id), w]).filter(([s]) => s && s.fish)
    .map(([s, w]) => [s, weightToday(site, s.id, w, day, time) * todayFactor(s, (HABITATS[s.habitat] || {}).region) * ((s.fish.bait || {})[baitId] || 1) * (baitId === 'special' && ['rare', 'legendary'].includes(tierOf(s)) ? 2 : 1)]);   // the spot, the day, the tier, the bait
  let t = list.reduce((a, [, w]) => a + w, 0) * rnd();
  for (const [s, w] of list) if ((t -= w) <= 0) return s;
  return list.length ? list[list.length - 1][0] : null;
}
/** a length in inches: mostly small ones, now and then a big one */
export const rollInches = (s, rnd = Math.random) => { const [a, b] = s.lengthIn; return Math.round((a + (b - a) * Math.pow(rnd(), 1.7)) * 2) / 2; };

const rodBase = () => ({ x: st.W * .5, y: st.H + 30 });
function rodTip() {
  const k = st.phase === 'reel' ? st.tension : 0, b = rodBase();
  const aim = st.bob ? Math.max(-1, Math.min(1, (st.bob.x - b.x) / (st.W * .5))) : .3;
  return { x: b.x + aim * st.W * .14 + k * aim * 18, y: st.H * .62 + k * 34 };
}
function draw() {
  const tip = rodTip(), b = rodBase(), bob = st.bob;
  const shake = st.phase === 'reel' && st.tension > .75 ? (Math.random() - .5) * 5 : 0;
  svg.querySelector('.rod').setAttribute('d', `M${b.x} ${b.y} Q${b.x + (tip.x - b.x) * .4} ${tip.y + (b.y - tip.y) * .35} ${tip.x + shake} ${tip.y}`);
  { const q = t => ({ x: (1 - t) ** 2 * b.x + 2 * t * (1 - t) * (b.x + (tip.x - b.x) * .4) + t * t * tip.x, y: (1 - t) ** 2 * b.y + 2 * t * (1 - t) * (tip.y + (b.y - tip.y) * .35) + t * t * tip.y });
    const g0 = q(0), g1 = q(.26), rl = q(.34);
    svg.querySelector('.rodgrip').setAttribute('d', `M${g0.x} ${g0.y} L${g1.x} ${g1.y}`);
    svg.querySelector('.reel').setAttribute('transform', `translate(${(rl.x + 17).toFixed(1)} ${rl.y.toFixed(1)})`); }
  const line = svg.querySelector('.fline');
  if (bob) {
    const sag = st.phase === 'reel' ? 6 * (1 - st.tension) : 40;
    line.setAttribute('d', `M${tip.x + shake} ${tip.y} Q${(tip.x + bob.x) / 2} ${Math.max(tip.y, bob.y) + sag} ${bob.x} ${bob.y}`);
    const k = st.phase === 'reel' ? st.tension : 0;
    line.setAttribute('stroke', k > .75 ? '#ff4b3a' : k > .5 ? '#ffb347' : 'rgba(250,250,240,.9)');
    line.setAttribute('stroke-width', k > .75 ? 3 : 2);
    line.style.display = '';
  } else line.style.display = 'none';
  const bg = svg.querySelector('.bob');
  if (bob) { bg.style.display = ''; bg.setAttribute('transform', `translate(${bob.x} ${bob.y + bob.dip}) scale(${bob.under ? .6 : 1})`); bg.style.opacity = bob.under ? .45 : 1; }
  else bg.style.display = 'none';
  const sh = svg.querySelector('.shadow');
  if (st.shadow) { sh.style.display = ''; sh.setAttribute('transform', `translate(${st.shadow.x} ${st.shadow.y}) rotate(${st.shadow.a}) scale(${st.shadow.s})`); sh.style.opacity = st.shadow.o; }
  else sh.style.display = 'none';
  if (meter) {
    meter.hidden = st.phase !== 'reel';
    meter.querySelector('.fm-in').style.width = (st.got * 100).toFixed(1) + '%';
    const t = meter.querySelector('.fm-line'); t.style.width = Math.min(100, st.tension * 100).toFixed(1) + '%';
    t.style.background = st.tension > .75 ? '#e2412f' : st.tension > .5 ? '#f0a03a' : '#5fb36b';
  }
}
function ripple(x, y, big) {
  const c = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
  c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('rx', 6); c.setAttribute('ry', 2); c.setAttribute('class', 'fripple' + (big ? ' big' : ''));
  svg.querySelector('.ripples').appendChild(c); setTimeout(() => c.remove(), 1300);
}
function paintBar() {
  if (bait === 'special' && supplyCount('bait') < 1) bait = 'worm';                  // it ran out: back to the normal four
  bar.innerHTML = baits().map(b => `<button data-b="${b.id}"${b.id === 'special' ? ' class="special"' : ''}><span class="bi">${b.icon}</span>${b.id === 'special' ? `${b.name} (${supplyCount('bait')})` : b.name}</button>`).join('');
  setBait(bait);
}
function setBait(id) {
  bait = id;
  bar.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.b === id));
}
function toAim(F, line) {
  paintBar();
  Object.assign(st, { phase: 'aim', bob: null, shadow: null, fish: null, tension: 0, got: 0 });
  bar.classList.remove('off');
  F.say(line || 'Pick a bait. Then tap the water to cast.');
}
function cast(F, x, y) {
  const why = blocked(); if (why) { SFX.nope(); F.say(why); return; }
  if (bait === 'special' && !useSupply('bait')) { paintBar(); F.say('That was the last of your special bait.'); }
  useTurn();
  const tip = rodTip();
  st.fish = pickFish(SITES[F.site.type].pool, bait, Math.random, F.site.type, undefined, timeOfDay());
  if (!st.fish) return;
  bar.classList.add('off');
  Object.assign(st, { phase: 'cast', t: 0, from: tip, to: { x, y }, bob: { x: tip.x, y: tip.y, dip: 0, under: false } });
  SFX.splash();
}
function land(F) {
  SFX.plip(); ripple(st.bob.x, st.bob.y);
  const n = Math.round(R(...FISHING.nibbles)), biteAt = R(...FISHING.wait) / Math.max(.8, Math.sqrt(F.pace));
  st.nibbles = Array.from({ length: n }, (_, i) => biteAt * (i + 1) / (n + 1) + R(-.2, .2));
  const side = Math.random() < .5 ? -1 : 1, size = Math.max(.6, Math.min(2.2, st.fish.mm / 220));
  st.shadow = { x: st.bob.x + side * st.W * .35, y: st.bob.y + R(30, 80), a: 0, s: size, o: 0 };
  Object.assign(st, { phase: 'wait', t: 0, biteAt });
  F.say('Watch the bobber.');
}
function hook(F) {
  const f = st.fish.fish;
  Object.assign(st, { phase: 'reel', t: 0, got: .08, tension: .25, over: 0, surgeIn: R(...FISHING.surge), surging: 0, fight: st.fight });
  st.bob.under = false; st.bob.dip = 0; SFX.bite();
  F.say('Got it! Hold to reel. Let go when the line goes red.');
}
function landed(F) {
  const s = st.fish, inch = st.inch, mm = Math.round(inch * 25.4), mul = mm / s.mm;
  const sc = Math.min(2.2, Math.max(.9, F.ARTS * 1.6));
  const c = makeCrit(s, st.W * .5, st.H * .5, 0, critArt(s, sc, false), sc, mul);
  c.mm = mm; c.inches = inch; c.state = 'caught'; c.el.classList.add('landed');
  c.el.style.transform = `translate(${st.W * .5}px,${st.H * .5}px) translate(-50%,-50%)`;
  SFX.chime(); ripple(st.bob.x, st.bob.y, true);
  F.pop(st.W * .5, st.H * .3, `${inch} inches!`, true);
  F.say(s.tier === 'legendary' ? 'A legend! Hardly anyone ever lands one of these.' : s.rare ? 'A real trophy. Hold still and look at it.' : 'Landed it!');
  Object.assign(st, { phase: 'landed', t: 0, bob: null, shadow: null });
}
function snapped(F) {
  SFX.snap(); ripple(st.bob.x, st.bob.y, true);
  const c = makeCrit(st.fish, -200, -200, 0, '', 1, 1); c.el.style.display = 'none'; F.spotted(c);
  toAim(F, 'Snap! It got away. When the line goes red, let go for a moment. Cast again?');
}

export const fish = {
  limit: 0,                                    // no clock: he fishes as long as he likes
  start(F, picks, W, H) {
    [...F.stage.querySelectorAll('.underside')].forEach(n => n.remove());
    st = { W, H, phase: 'aim', bob: null, shadow: null, held: false, tension: 0, got: 0, t: 0 };
    root = document.createElement('div'); root.className = 'fishing lv' + gearFx().rod;
    root.innerHTML = `<svg class="fishsvg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
      <g class="ripples"></g>
      <g class="shadow" style="display:none"><ellipse rx="34" ry="10" fill="rgba(10,25,25,.55)"/><path d="M-30 0 L-48 -10 L-48 10Z" fill="rgba(10,25,25,.55)"/></g>
      <path class="fline" fill="none" stroke="rgba(250,250,240,.9)" stroke-width="2"/>
      <g class="bob" style="display:none">${bobberSvg(gearFx().rod)}</g>
      <path class="rod" fill="none" stroke="#5b3d22" stroke-width="7" stroke-linecap="round"/>
      <path class="rodgrip" fill="none" stroke-width="12" stroke-linecap="round"/>
      <g class="reel"><circle class="reelbody" r="13"/><circle class="reelhub" r="4"/><path class="reelhandle" d="M0 0 L12 -12" stroke-width="3" stroke-linecap="round"/></g>
    </svg>
    <div class="fishmeter" hidden><div class="fm-row"><span>Fish</span><div class="fm-track"><div class="fm-in"></div></div></div>
      <div class="fm-row"><span>Line</span><div class="fm-track"><div class="fm-line"></div></div></div></div>
    <div class="baitbar"></div>`;
    F.stage.appendChild(root);
    svg = root.querySelector('svg'); bar = root.querySelector('.baitbar'); meter = root.querySelector('.fishmeter');
    bar.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b) return;
      e.stopPropagation(); if (st.phase === 'aim') { setBait(b.dataset.b); SFX.curl(); } });
    paintBar();
    const lv = $('leave'); leaveText = lv.textContent; lv.textContent = 'Done fishing';
    F.phase = 'run';
    toAim(F, F.hasRare ? 'Something big lives in this hole. Pick a bait, then tap the water.' : undefined);
    draw();
  },
  update(F, dt) {
    if (!st) return 0;
    st.t += dt;
    const f = st.fish && st.fish.fish;
    if (st.phase === 'cast') {
      const k = Math.min(1, st.t / .55), { from, to } = st;
      st.bob.x = from.x + (to.x - from.x) * k; st.bob.y = from.y + (to.y - from.y) * k - Math.sin(k * Math.PI) * st.H * .25;
      if (k >= 1) land(F);
    } else if (st.phase === 'wait') {
      const sh = st.shadow, tx = st.bob.x - 18 * Math.sign(sh.x - st.bob.x || 1), ty = st.bob.y + 14;
      const k = Math.min(1, st.t / st.biteAt);
      sh.o = Math.min(.9, st.t * .5); sh.x += (tx - sh.x) * Math.min(1, dt * (.4 + k * 1.6)); sh.y += (ty - sh.y) * Math.min(1, dt * .8);
      sh.a = Math.atan2(ty - sh.y, tx - sh.x) * 57.3;
      st.bob.dip = Math.sin(st.t * 2.4) * 1.5;
      if (st.nibbles.length && st.t > st.nibbles[0]) { st.nibbles.shift(); st.nib = .22; ripple(st.bob.x, st.bob.y); SFX.curl(); }
      if (st.nib > 0) { st.nib -= dt; st.bob.dip += 5; }
      if (st.t > st.biteAt) {
        const vg = vigour(st.fish), inch = rollInches(st.fish), [a, b] = st.fish.lengthIn, big = b > a ? (inch - a) / (b - a) : .5;
        st.inch = inch; vg.window *= F.beginner ? TUNING.beginner.window : 1; st.fight = Math.min(FISHING.maxFight, f.fight * (1 + (vg.fight * (.88 + big * .3) - 1) * .6));   // rarer and bigger pull harder, never past winnable
        Object.assign(st, { phase: 'bite', t: 0, window: FISHING.window * gearFx().window * (1.15 - (f.fight - 1) * .25) * vg.window / Math.sqrt(F.pace) });
        st.bob.under = true; st.bob.dip = 10; SFX.bite(); ripple(st.bob.x, st.bob.y, true);
        F.say('Now! Tap!');
      }
    } else if (st.phase === 'bite') {
      st.bob.dip = 10 + Math.sin(st.t * 30) * 3;
      if (st.t > st.window) { st.shadow = null; toAim(F, 'It took the bait and swam off. Tap faster when it goes under.'); }
    } else if (st.phase === 'reel') {
      st.surgeIn -= dt;
      if (st.surgeIn <= 0) { st.surging = R(.5, .9); st.surgeIn = R(...FISHING.surge); SFX.splash(); ripple(st.bob.x, st.bob.y); }
      const surge = st.surging > 0 ? (st.surging -= dt, 1) : 0;
      if (st.held) {
        st.got += dt * FISHING.reel / Math.pow(st.fight, FISHING.heavy) * (surge ? FISHING.surgeReel : 1);
        st.tension += dt * (FISHING.pull * gearFx().pull * st.fight + surge * FISHING.surgePull * st.fight);
        if (Math.random() < dt * 9) SFX.reel();
      } else {
        st.tension -= dt * FISHING.ease;
        st.got -= dt * FISHING.slip * st.fight * (surge ? 1.2 : 1);
      }
      st.tension = Math.max(0, st.tension); st.got = Math.max(.04, st.got);
      if (st.tension > .75 && Math.random() < dt * 3) SFX.creak();
      st.over = st.tension > 1 ? st.over + dt : 0;
      // the bobber comes in toward the bank as he wins line
      const b = rodBase(), sx = st.to.x, sy = st.to.y;
      st.bob.x = sx + (b.x - sx) * st.got * .8 + (surge ? Math.sin(st.t * 14) * 10 : 0);
      st.bob.y = sy + (st.H * .78 - sy) * st.got;
      st.bob.dip = surge ? 6 : 2;
      if (st.over > FISHING.snapAfter) snapped(F);
      else if (st.got >= 1) landed(F);
    } else if (st.phase === 'landed') {
      const c = F.crits[F.crits.length - 1];
      if (c) c.el.style.transform = `translate(${st.W * .5}px,${st.H * .5 - Math.abs(Math.sin(st.t * 5)) * 18 * Math.max(0, 1 - st.t)}px) translate(-50%,-50%)`;
      if (st.t > 1.6) { st.phase = 'over'; }
    }
    if (st.phase !== 'over') draw();
    return st.phase === 'over' ? 0 : 1;
  },
  pointer(F, type, x, y, e) {
    if (!st || (e && e.target && e.target.closest && e.target.closest('.baitbar,.leave'))) return;
    if (type === 'down') {
      if (st.phase === 'aim') { if (y < st.H * .82) cast(F, x, Math.max(st.H * .14, y)); }
      else if (st.phase === 'wait') { SFX.miss(); toAim(F, 'Too soon. Wait until the bobber goes all the way under.'); }
      else if (st.phase === 'bite') hook(F);
      else if (st.phase === 'reel') st.held = true;
    } else if (type === 'up' || type === 'leave') st.held = false;
  },
  resize() {},
  end() {
    if (root) root.remove(); root = svg = bar = meter = null; st = null;
    if (leaveText) { $('leave').textContent = leaveText; leaveText = ''; }
  },
};
