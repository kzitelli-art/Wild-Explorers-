/* ============ FIELD ============
   Two screens on purpose:
     the patch   : calm, no timer, choose what to turn over
     the closeup : one spot, zoomed right in
   What happens in the close-up belongs to the habitat's encounter type
   (see encounters/). This file owns everything around it. */
import { TUNING } from './config.js';
import { SITES, HABITATS, REGIONS, art, artFit, byId as SPECIES_BY, inForm } from './data.js';
import { S, save } from './state.js';
import { rOf, weightOf } from './research.js';
import { pickSpawn } from './spawn.js';
import { vigour } from './rarity.js';
import { todayFactor } from './conditions.js';
import { countCatches } from './missions.js';
import { giveRandom, supplyName, introduce, checkGear, checkUpgrades } from './backpack.js';
import { kit } from './progress.js';
import { blocked, useTurn } from './stamina.js';
import { COARSE, perf, perfReset, dbg, prewarm } from './render.js';
import { $, openSheet, closeSheet, toast, show, spk } from './ui.js';
import { renderMap } from './map.js';
import { SFX } from './sound.js';
import { trailFor, enterTrail, leaveTrail, resumeTrail, worldOf, timeOfDay } from './trail.js';
import { QS } from './render.js';

export const TRAIL_ON = QS.get('trail') !== '0';
import { renderGuide, tally } from './guide.js';
import { queue, needsNaming, addSpecimen } from './naming.js';
import { coverArt } from './covers.js';
import { sceneSvg } from './scene.js';
import { ENCOUNTERS } from './encounters/index.js';
import { currentId } from './explorers.js';
import { rememberPlace } from './who.js';

const patchEl = $('field'), stage = $('closeup');
const notesP = $('notes'), notesC = $('notes2'), TBAR = $('timerbar');

/* Shared with the encounter modules. */
export const F = {
  stage, habitat: 'forest', enc: null,
  crits: [], patch: [], phase: 'idle', site: null, hasRare: false,
  clock: 0, misses: 0, running: true,
  SCALE: 1, ARTS: .8, GRAB: 30, CUPR: 27,
  box: null,
  say, pop, mark, spotted, finish,
  visit: new Set(), trail: false,
  pace: 1,
};
export const habitat = () => HABITATS[F.habitat];
/** where a catch is stamped: the real place they are playing for the home region, the region itself elsewhere */
export const stampPlace = () => (REGIONS.find(r => r.id === habitat().region) || {}).place || S.profile.place;
export const siteCfg = () => SITES[F.site.type];

export function metrics() {
  const W = (F.phase === 'idle' ? patchEl : stage).getBoundingClientRect().width || 900;
  F.SCALE = Math.max(.42, Math.min(1, W / 900));
  F.ARTS = W < 420 ? 1.22 : W < 560 ? 1.1 : W < 760 ? .94 : .8;
  F.GRAB = (COARSE ? TUNING.grabTouch : TUNING.grabMouse) * Math.max(.75, F.SCALE);
  F.CUPR = COARSE ? 34 : 27;
  if (F.enc && F.enc.resize) F.enc.resize(F);
}

/* ---------- backdrops ---------- */
function litterInto(el, kind, pal, zoom) {
  el.setAttribute('viewBox', '0 0 1000 1000');
  el.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  el.innerHTML = sceneSvg(kind, pal, zoom);
}
const grad = (c, shape) => `radial-gradient(${shape},${c[0]},${c[1]} 45%,${c[2]})`;
const PAL = ['#6b5b34', '#7a6a3d', '#584a2b', '#8a7444', '#4f4227'];
let stageFor = null;
/** the close-up's ground. On the trail the place can change from one log to the next. */
export function stageScenery() {
  if (stageFor === F.habitat) return;
  const b = habitat().backdrop || {}, bg = b.bg || ['#7a6242', '#5b4830', '#382c1d'];
  stage.style.background = grad(b.close || bg, '85% 65% at 50% 42%');
  litterInto($('litter2'), b.kind || 'leaf', b.litter || PAL, 1.7);
  stage.dataset.habitat = stageFor = F.habitat;
}
export function scenery() {
  const b = habitat().backdrop || {}, bg = b.bg || ['#7a6242', '#5b4830', '#382c1d'];
  patchEl.style.background = grad(bg, '90% 70% at 50% 25%');
  litterInto($('litter'), b.kind || 'leaf', b.litter || PAL, 1);
  patchEl.dataset.habitat = F.habitat;
  stageFor = null; stageScenery();
}

/* ---------- the map: choose a place ---------- */
export function enterHabitat(id) {
  if (!HABITATS[id]) return;
  loadPace(); rememberPlace(id);
  const tr = TRAIL_ON && trailFor(id);
  F.habitat = tr ? worldOf(tr).land : id; F.visit = new Set();
  $('map').hidden = true; $('play').hidden = false;
  $('movealong').hidden = !!tr; $('litter').style.display = tr ? 'none' : '';
  { const r = REGIONS.find(x => x.id === HABITATS[id].region); $('placename').textContent = tr ? r.name : `${r.name} · ${HABITATS[id].name}`; }
  if (tr) {                                   // a region he walks through
    clearStage(); [...patchEl.querySelectorAll('.site')].forEach(n => n.remove());
    patchEl.style.background = '#3d3222'; toPatch(); stageFor = null; stageScenery();
    enterTrail(tr); renderGuide(); prewarm(tr.habitats); window.scrollTo(0, 0);
    return;
  }
  leaveTrail();
  $('fieldtip').textContent = habitat().tip || 'Grab where it is going, not where it is.';
  scenery(); newPatch(); renderGuide(); prewarm(id);
  window.scrollTo(0, 0);
}
export function toMap() {
  if (F.phase !== 'idle' && F.phase !== 'done') return;
  clearStage(); F.phase = 'idle'; F.running = true; leaveTrail();
  $('play').hidden = true; $('map').hidden = false;
  renderMap();
}
export const onMap = () => $('play').hidden;

/* ---------- the patch: pick something to turn over ---------- */
function toPatch() {
  stage.hidden = true; patchEl.hidden = false; F.phase = 'idle';
  $('fieldbar').style.visibility = 'visible';
  metrics();
}
export function newPatch() {
  clearStage();
  [...patchEl.querySelectorAll('.site')].forEach(n => n.remove());
  toPatch();
  const R = patchEl.getBoundingClientRect(), W = R.width || 900, H = R.height || 520;
  const types = Object.keys(habitat().sites).sort(() => Math.random() - .5).slice(0, 3);
  const slots = [[W * .26, H * .28], [W * .72, H * .34], [W * .46, H * .72]];
  F.patch = types.map((type, i) => {
    const cfg = SITES[type], big = !!cfg.wide;
    const w = big ? Math.max(150, Math.min(260, W * .44)) : Math.max(110, Math.min(160, W * .32));
    const h = Math.round(w * (big ? .36 : .52));
    const [cx, cy] = slots[i];
    const el = document.createElement('div'); el.className = 'site';
    el.style.cssText = `left:${cx - w / 2}px;top:${cy - h / 2}px;width:${w}px;height:${h}px`;
    el.innerHTML = coverArt(cfg, w, h) + `<div class="prompt">${cfg.verb} &mdash; ${cfg.name}</div>`;
    const rec = { type, el, done: false };
    el.addEventListener('pointerdown', e => { e.stopPropagation(); flip(rec); });
    patchEl.appendChild(el); return rec;
  });
  say(habitat().hello || 'Three things worth turning over. Different things live under each.');
}
function clearStage() {
  if (F.enc && F.enc.end) F.enc.end(F);
  F.enc = null;
  F.crits.forEach(c => c.el.remove()); F.crits = [];
  [...stage.querySelectorAll('.site,.underside')].forEach(n => n.remove());
}

/* ---------- the closeup ---------- */
export function flip(site) {
  if (F.phase !== 'idle' || site.done) return;
  if (habitat().encounter !== 'fish') {                       // fishing spends its turns on casts instead
    const why = blocked(); if (why) { SFX.nope(); say(why); return; }
    useTurn();
  }
  SFX.thud();
  site.done = true; F.site = site; F.misses = 0; F.clock = 0;
  site.el.classList.add('flipped');
  perfReset();

  patchEl.hidden = true; stage.hidden = false;
  stage.style.animation = 'none'; void stage.offsetWidth; stage.style.animation = '';
  $('fieldbar').style.visibility = 'hidden';
  F.phase = 'freeze'; metrics();
  F.box = null;

  // clientWidth, not getBoundingClientRect: the stage is mid zoom-in here and its on-screen box is still 78% size
  const W = stage.clientWidth, H = stage.clientHeight;
  // the underside of whatever he just turned over, filling the view
  const u = document.createElement('div'); u.className = 'underside';
  const uw = Math.min(W * .86, 520), uh = Math.min(H * .5, 300);
  u.style.cssText = `left:${(W - uw) / 2}px;top:${H * .5 - uh / 2}px;width:${uw}px;height:${uh}px;opacity:.5`;
  u.innerHTML = coverArt(siteCfg(), uw, uh);
  stage.appendChild(u);

  F.beginner = Object.values(S.found).filter(f => f.state !== 'spotted').length < TUNING.beginner.until;   // gentle until his first few catches
  const { picks: raw, hasRare } = pickSpawn(siteCfg(), { weight: weightOf, cap: F.SCALE < .7 ? 4 : Infinity, site: F.site.type, time: timeOfDay(), cond: s => todayFactor(s, habitat().region) });
  const picks = raw.map(s => { if (F.beginner) return s;                       // now and then a rare colour form
    for (const m of s.morphs || []) if (Math.random() < m.chance) return inForm(s, m.id); return s; });
  stage.classList.toggle('dusk', timeOfDay() === 'dusk'); stage.classList.toggle('night', timeOfDay() === 'night');
  F.hasRare = hasRare;
  F.enc = ENCOUNTERS[habitat().encounter];
  $('timer').style.display = F.enc.limit ? 'block' : 'none';
  F.enc.start(F, picks, W, H);
}

/** one animal on the stage: every encounter type makes them the same way */
export function makeCrit(s, x, y, dir, html, scale, mul) {
  const el = document.createElement('div'); el.className = 'crit hot';
  el.innerHTML = SHADOW + html; stage.appendChild(el);
  const c = { s, el, x, y, t: 0, state: 'live', dir, mul, mm: Math.round(s.mm * mul), scale, vig: vigour(s) };
  if (F.beginner) { const b = TUNING.beginner; c.vig = { ...c.vig, speed: c.vig.speed * b.speed, startle: c.vig.startle * b.startle, window: c.vig.window * b.window }; }
  if (s.uv && uvLight()) el.classList.add('uvglow');                 // the UV flashlight after dark: scorpions glow
  F.crits.push(c); return c;
}
/** he has the UV flashlight and it is dusk or dark on the trail */
export const uvLight = () => timeOfDay() !== 'day' && kit().some(k => k.id === 'uvlight' && k.have);
export const SHADOW = '<i class="cs"></i>';      // a soft shadow that travels with the animal
export const rollSize = () => TUNING.sizeRoll[0] + Math.random() * (TUNING.sizeRoll[1] - TUNING.sizeRoll[0]);
function spotted(c) {
  c.state = 'escaped'; c.el.classList.add('gone');
  if (!S.found[c.s.id]) S.found[c.s.id] = { state: 'spotted', place: '', wild: null, physical: null };
}

/* ---------- loop ---------- */
let last = performance.now();
export const boxOf = () => F.box || (F.box = stage.getBoundingClientRect());
function frame(now) {
  requestAnimationFrame(frame);
  if (!F.running) { last = now; return; }
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  perf(now);
  if (F.enc && F.enc.frame) F.enc.frame(F, dt);
  if (F.phase === 'freeze' || F.phase === 'run') {
    F.clock += dt;
    const alive = F.enc.update(F, dt, stage.clientWidth, stage.clientHeight);
    const limit = F.enc.limit;
    if (limit) {
      const left = Math.max(0, 1 - F.clock / limit);
      TBAR.style.width = (left * 100) + '%';
      TBAR.style.background = left < .25 ? 'var(--bad)' : left < .55 ? 'var(--warn)' : 'var(--go)';
    }
    if (!alive || (limit && F.clock > limit)) finish();
  }
}

/* ---------- small effects the encounters share ---------- */
function mark(x, y) {
  const m = document.createElement('div'); m.className = 'land';
  m.style.cssText = `left:${x}px;top:${y}px;width:${F.CUPR * 2}px;height:${F.CUPR * 2}px`;
  stage.appendChild(m); setTimeout(() => m.remove(), 620);
}
function pop(x, y, t, big) {
  const e = document.createElement('div'); e.className = 'catchpop' + (big ? ' big' : '');
  e.style.cssText = `left:${x}px;top:${y}px`; e.textContent = t; stage.appendChild(e); setTimeout(() => e.remove(), 900);
}
let noteT;
function say(t) {
  const el = stage.hidden ? notesP : notesC;
  [notesP, notesC].forEach(n => { if (n !== el) n.textContent = ''; });
  el.style.opacity = '0'; clearTimeout(noteT);
  noteT = setTimeout(() => { el.textContent = t; el.style.opacity = '1'; }, 150);
}

/* The game keeps up with him. If he caught most of what ran out, the next
   ones are quicker; if most got away, they ease off. Never below a gentle
   floor, never a punishment, and remembered for each explorer. */
const paceKey = () => 'cc-pace.' + currentId();
export function loadPace() { try { const v = +localStorage.getItem(paceKey()); F.pace = v >= TUNING.pace[0] && v <= TUNING.pace[1] ? v : 1.1; } catch (e) { F.pace = 1.1; } }
function adjustPace(got, total) {
  if (!total) return;
  const rate = got / total, [lo, hi] = TUNING.pace;
  F.pace = Math.max(lo, Math.min(hi, F.pace + (rate >= .75 ? .07 : rate >= .5 ? .03 : rate < .25 ? -.06 : 0)));
  try { localStorage.setItem(paceKey(), F.pace.toFixed(2)); } catch (e) {}
}
function finish() {
  if (F.phase === 'done') return; F.phase = 'done';
  $('timer').style.display = 'none';
  F.crits.forEach(c => c.el.classList.remove('hot'));
  F.crits.forEach(c => { if (c.state === 'live') spotted(c); });
  if (F.site) F.site.el.classList.add('spent');
  const got = F.crits.filter(c => c.state === 'caught');
  const fresh = new Set(got.filter(c => !S.found[c.s.id] || S.found[c.s.id].state === 'spotted').map(c => c.s.id));
  for (const m of countCatches(got.map(c => ({ s: c.s, isNew: fresh.has(c.s.id) })), { time: timeOfDay() })) {
    const kind = giveRandom(), prize = supplyName(kind); if (kind) introduce(kind);                         // a finished task is a star and one random supply
    setTimeout(() => { SFX.chime(); toast(`Task done! ${m.text}. You earned a star${prize ? ' and 1 ' + prize : ''}.`); }, 900);
  }
  adjustPace(got.length, F.crits.length);
  got.forEach(c => { const r = rOf(c.s.id); r.n++; F.visit.add(c.s.id);
    if (c.s.morph && S.found[c.s.id]) { const f = S.found[c.s.id]; f.morphs = [...new Set([...(f.morphs || []), c.s.morph.id])]; }
    if (!r.sites.includes(F.site.type)) r.sites.push(F.site.type);
    if (c.mm > r.best) r.best = c.mm; });
  save(); renderGuide(); tally(); checkGear();
  if (got.length) setTimeout(() => checkUpgrades(got.filter(c => !c.s.protected).map(c => c.s.id)), 1100);       // a better tool, said once at the end of the round that earned it
  setTimeout(() => { F.running = false; requestAnimationFrame(() => haul(got)); }, got.length ? 420 : 120);
}

function backToPatch() {
  if (F.enc && F.enc.end) F.enc.end(F);
  F.enc = null;
  F.crits.forEach(c => c.el.remove()); F.crits = [];
  [...stage.querySelectorAll('.underside')].forEach(n => n.remove());
  F.running = true; last = performance.now();
  if (F.trail) { toPatch(); resumeTrail(); return; }
  if (F.patch.every(p => p.done)) { if (!reading()) newPatch(); }
  else { toPatch(); const n = F.patch.filter(p => !p.done).length;
    say(n === 1 ? 'One more thing to turn over.' : 'Two more things to turn over.'); }
}

/* ---------- the creek's lesson: the animals grade the water ----------
   After all three spots, a simple reading from what he caught this visit.
   Volunteer stream monitors do the same thing with a net and a tally sheet.
   Three rocks is a look, not a survey, and the sheet says so. */
/** one sentence about the water, from the animals caught; '' when none of them came from a creek */
export function streamLine(all) {
  if (!all.some(s => HABITATS[s.habitat].reading)) return '';
  const clean = all.filter(s => s.water === 'sensitive');
  return clean.length >= 3 ? `${clean.length} kinds that need clean water. That is a very good sign for this creek.`
    : clean.length ? `${clean.length === 1 ? 'One kind' : 'Two kinds'} that need${clean.length === 1 ? 's' : ''} clean water. That is a good sign.`
    : 'None of the clean-water animals this time. That does not mean the water is dirty. Stream monitors look under many rocks before they decide.';
}
function reading() {
  const rd = habitat().reading, ids = [...F.visit];
  if (!rd || !ids.length || F.trail) return false;
  const all = ids.map(id => SPECIES_BY(id)).filter(Boolean);
  const known = s => { const f = S.found[s.id]; return f && f.state !== 'spotted'; };
  const line = streamLine(all);
  openSheet(`<h3>Stream reading</h3>
   <div class="measure">From what was in your net this visit</div>
   <div class="haul">${all.map(s => `<div class="${s.water === 'sensitive' ? 'cleanmark' : ''}">${artFit(s, 60)}<div class="n">${known(s) ? s.name : '?'}${s.water === 'sensitive' ? '<br>needs clean water' : ''}</div></div>`).join('')}</div>
   <div class="fact">${spk(line)}${line}</div>
   <div class="morefact">${spk(rd.why)}${rd.why}</div>
   <div class="measure">Real stream monitors count many more animals than this. Three spots is a first look.</div>
   <button id="ok" style="margin-top:14px">Back to the creek</button>`);
  $('ok').onclick = () => { closeSheet(); F.visit = new Set(); newPatch(); };
  return true;
}

function haul(got) {
  const uniq = [...new Map(got.map(c => [c.s.id, c])).values()];
  const missed = F.crits.filter(c => c.state === 'escaped').length;
  const after = () => { closeSheet(); backToPatch(); };
  if (!uniq.length) {
    openSheet(`<div class="hl-wrap"><h3>Nothing this time</h3>
   <div class="fact">${siteCfg().nothing || HABITATS[F.habitat].nothing || 'That is fine. You do not have to catch everything under there.'}</div>
   <button id="ok">Back to the trail</button></div>`);
    $('ok').onclick = after; return;
  }
  const fishing = habitat().encounter === 'fish';
  // the drawings are the hero: one catch is large, a handful share the row
  const base = fishing ? (uniq.length === 1 ? 280 : 150) : uniq.length === 1 ? Math.round(Math.max(170, Math.min(260, innerHeight * .26))) : uniq.length <= 3 ? Math.round(Math.max(112, Math.min(190, innerHeight * .15))) : Math.round(Math.max(88, Math.min(130, innerHeight * .11)));
  openSheet(`<div class="hl-wrap"><h3>${fishing ? 'At the ' : 'Under the '}${siteCfg().name}</h3>
  <div class="haul hl">${uniq.map(c => `<div>${artFit(c.s, fishing ? base : Math.round(base * Math.max(.75, Math.min(1.15, c.mul) / 1.15)))}<div class="n">${c.inches ? c.inches + ' inches' : c.mm + ' mm'}</div></div>`).join('')}</div>
  <div class="missed">${fishing ? (missed ? `${missed} got away first.` : 'Caught and let go, like real anglers do.') : missed ? `${missed} got away.` : 'Nothing escaped.'}</div>
  <button id="ok">Look at them</button></div>`);
  $('ok').onclick = () => {
    const ask = uniq.filter(needsNaming);
    uniq.filter(c => !needsNaming(c)).forEach(swapIfBigger);
    if (ask.length) queue(ask, () => { after(); toast('Saved in your museum.'); });
    else { toast('Added to the case.'); after(); }
  };
}
function swapIfBigger(c) {
  const p = S.placed.find(x => x.id === c.s.id);
  if (!p) { addSpecimen(c.s, c.mm, c.mul, c.s.mount === 'photo'); return; }
  if (c.s.morph) { p.morph = c.s.morph.id; save(); }                           // the rare form goes on show
  if (c.mm > (p.mm || 0)) { p.mm = c.mm; p.mul = c.mul; save(); }
}

let rzT;
function relayout() {
  clearTimeout(rzT);
  rzT = setTimeout(() => { F.box = null; if (onMap()) return; metrics(); if (F.phase === 'idle' && !F.trail) newPatch(); }, 260);
}

export function initField() {
  addEventListener('scroll', () => { F.box = null; }, { passive: true });
  stage.addEventListener('animationend', () => { F.box = null; });   // a box measured during the zoom-in is the wrong size
  const fwd = type => e => {
    if (type === 'down' && e.target.id === 'leave') return;
    if (type === 'move') dbg.ptr++;
    if (!F.enc || !F.enc.pointer) return;
    const R = boxOf();
    F.enc.pointer(F, type, e.clientX - R.left, e.clientY - R.top, e);
  };
  stage.addEventListener('pointermove', fwd('move'), { passive: true });
  stage.addEventListener('pointerleave', fwd('leave'));
  stage.addEventListener('pointerdown', fwd('down'));
  stage.addEventListener('pointerup', fwd('up'));
  stage.addEventListener('pointercancel', fwd('up'));
  // walking away is always allowed
  $('leave').addEventListener('click', e => { e.stopPropagation(); if (F.phase === 'freeze' || F.phase === 'run') finish(); });
  $('movealong').onclick = () => { if (F.patch.some(p => p.done) && reading()) return; F.visit = new Set(); newPatch(); };
  $('tomap').onclick = toMap;
  addEventListener('resize', relayout, { passive: true });
  addEventListener('orientationchange', () => setTimeout(relayout, 300));
  dbg.info = () => ({ live: F.crits.filter(c => c.state === 'live').length,
    stage: Math.round(stage.clientWidth) + 'x' + Math.round(stage.clientHeight), scale: F.SCALE.toFixed(2) });
  requestAnimationFrame(frame);
}
