/* ============ THE MAP ============
   The first screen. Each world and its places. A place opens when
   he has earned the piece of kit for it, by finding animals. Never by paying. */
import { REGIONS, HABITATS, byId, artFit } from './data.js';
import { S } from './state.js';
import { lockOf, badgeBook, rank, kit, regionNeed } from './progress.js';
import { $, esc, spk, toast, show, openSheet, closeSheet } from './ui.js';
import { enterHabitat, TRAIL_ON } from './field.js';
import { areasOf, areaLock } from './trail.js';
import { todayLine } from './conditions.js';
import { tasksHtml, todaysTasks } from './missions.js';
import { avatar } from './me.js';
import { boardPill } from './board.js';
import { currentId } from './explorers.js';
import { BANNERS } from './banners.js';

function announceNewKit() {
  let seen = [];
  try { seen = JSON.parse(localStorage.getItem('cc-kit-seen.' + currentId()) || '[]'); } catch (e) {}
  const have = kit().filter(k => k.have).map(k => k.id), fresh = kit().filter(k => k.have && !k.world && !seen.includes(k.id) && k.id !== 'cup');
  if (fresh.length && seen.length) toast(`New kit: ${fresh.map(k => k.name).join(', ')}. ${fresh[0].opens} is open.`);
  try { localStorage.setItem('cc-kit-seen.' + currentId(), JSON.stringify(have)); } catch (e) {}
}

/* ---- worlds open by finding animals: the sheet for a closed one, and the one-time celebration for a new one ---- */
const worldKit = r => (r.kit && r.kit.name) || 'a new kit';
function lockedSheet(r) {
  const n = regionNeed(r), total = (r.unlock && r.unlock.total) || n, have = Math.max(0, total - n), pct = total ? Math.round(100 * have / total) : 0;
  openSheet(`<h3>${esc(r.name)}</h3>
   <p class="wl-line">Find ${n} more animal${n === 1 ? '' : 's'} anywhere to open it.</p>
   <div class="wl-bar" role="img" aria-label="${have} of ${total} animals found"><i style="width:${Math.max(pct, have ? 4 : 0)}%"></i></div>
   <p class="wl-sub">${have} of ${total} found. ${esc(worldKit(r))} arrives when it opens.</p>
   <div class="btnrow"><button id="wl-ok">Keep exploring</button></div>`, { close: true });
  $('wl-ok').onclick = closeSheet;
}
const seenKey = () => 'cc-world-seen.' + currentId();
const readWorldsSeen = () => { try { const v = JSON.parse(localStorage.getItem(seenKey())); return Array.isArray(v) ? v : null; } catch (e) { return null; } };
const writeWorldsSeen = v => { try { localStorage.setItem(seenKey(), JSON.stringify(v)); } catch (e) {} };
/** open worlds this explorer has not been told about yet; first run records what is already open as seen */
function freshWorlds() {
  if (!currentId()) return [];
  const open = REGIONS.filter(r => !regionNeed(r)).map(r => r.id), seen = readWorldsSeen();
  if (seen == null) { writeWorldsSeen(open); return []; }
  return REGIONS.filter(r => open.includes(r.id) && !seen.includes(r.id));
}
function celebrate(r) {
  const seen = readWorldsSeen() || []; writeWorldsSeen([...seen, r.id]);
  const hero = (r.heroes || []).map(byId).find(Boolean);
  openSheet(`<div class="wopen"><div class="wopen-scene">${withSky((BANNERS[r.id] || (() => ''))().replace('viewBox="0 0 400 130"', 'viewBox="0 -70 400 200" preserveAspectRatio="xMidYMid slice"'), r.id)}${hero ? `<span class="wopen-hero">${artFit(hero, 96)}</span>` : ''}</div>
   <h3>${esc(r.name)} is open!</h3>
   <p class="wl-line">New kit: ${esc(worldKit(r))}.</p>
   <div class="btnrow"><button id="wo-go">Go there</button></div><button class="quiet" id="wo-later">Later</button></div>`);
  $('wo-go').onclick = () => { closeSheet(); enterHabitat(r.habitats[0]); };
  $('wo-later').onclick = closeSheet;
}
function showWorldCelebration() {
  const f = freshWorlds();
  if (f.length && !document.getElementById('sheet').classList.contains('on')) celebrate(f[0]);
}
// a catch round just ended: say so right away (a toast never covers anything), and the celebration waits for the map
addEventListener('cc-worlds-check', () => {
  const f = freshWorlds();
  if (!f.length) return;
  const mapOn = !!document.querySelector('#v-field.on #map:not([hidden]) .region.world');
  if (mapOn) showWorldCelebration(); else toast(`${f[0].name} is open! Find it on the map.`);
});

/* the taller cards show more sky: something up there for each world */
const cloud = (x, y, k = 1, c = '#fff', o = .85) => `<g opacity="${o}" fill="${c}"><ellipse cx="${x}" cy="${y}" rx="${26 * k}" ry="${10 * k}"/><ellipse cx="${x - 14 * k}" cy="${y + 3 * k}" rx="${16 * k}" ry="${8 * k}"/><ellipse cx="${x + 16 * k}" cy="${y + 2 * k}" rx="${18 * k}" ry="${8 * k}"/><ellipse cx="${x + 2 * k}" cy="${y - 7 * k}" rx="${14 * k}" ry="${9 * k}"/></g>`;
const bird = (x, y, k = 1, c = '#3a2a20') => `<path d="M${x - 8 * k} ${y} Q${x - 4 * k} ${y - 5 * k} ${x} ${y} Q${x + 4 * k} ${y - 5 * k} ${x + 8 * k} ${y}" fill="none" stroke="${c}" stroke-width="${1.8 * k}" stroke-linecap="round"/>`;
const SKY = {
  'chestnut-ridge': cloud(70, -38, 1.1) + cloud(250, -52, .9) + cloud(340, -20, .7) + bird(170, -30) + bird(186, -38, .8),
  amazon: cloud(90, -44, 1.2, '#eaf6ee', .7) + cloud(300, -30, 1, '#eaf6ee', .6) + `<g transform="translate(205 -40)"><path d="M0 0 Q10 -8 22 -2 L34 4 Q22 4 12 6 Z" fill="#d8322a"/><path d="M6 0 Q12 -16 24 -14 Q16 -6 14 2Z" fill="#2a6ad8"/><path d="M8 2 Q16 -2 22 6" stroke="#f2c230" stroke-width="3" fill="none"/><path d="M34 4 L52 14 L36 8Z" fill="#d8322a"/></g>`,
  sonoran: [[40, -50], [90, -30], [140, -60], [200, -40], [250, -58], [330, -46], [370, -24], [20, -18], [300, -12]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1.3 : 2}" fill="#fff7e0"/>`).join('') + `<circle cx="110" cy="-44" r="12" fill="#fff3c8"/><circle cx="116" cy="-48" r="11" fill="#5a3a6a"/>`,
  madagascar: cloud(300, -40, 1, '#fff6e6', .8) + cloud(180, -56, .7, '#fff6e6', .7) + bird(230, -20, 1.1) + bird(250, -28, .9) + bird(268, -18, .8),
  bartrams: cloud(90, -46, 1) + cloud(300, -58, .8) + cloud(210, -24, .6, '#fff', .7) + bird(150, -30, 1.1) + bird(168, -38, .85),     // an osprey or two over the river
  heinz: cloud(80, -46, 1) + cloud(290, -58, .8) + bird(250, -26, 1) + bird(266, -34, .8) + `<g transform="translate(330 -40) rotate(14)" opacity=".75"><path d="M-14 0 L14 0" stroke="#e8ecf0" stroke-width="5" stroke-linecap="round"/><path d="M0 0 L-6 -11 M0 0 L-6 11" stroke="#dfe3e8" stroke-width="3.4" stroke-linecap="round"/></g>`,     // egrets and a second plane far off
};
const withSky = (svg, id) => svg.replace(/(fill="url\(#[a-z]+\)"\/>)/, `$1${SKY[id] || ''}`);

/* a little flat globe with a glowing dot: where in the world this is */
const LAND = [
  [[-165,65],[-140,70],[-95,72],[-75,62],[-55,50],[-80,25],[-97,18],[-85,10],[-105,22],[-118,33],[-125,48],[-150,58]],
  [[-50,60],[-20,70],[-30,82],[-60,80]],
  [[-80,10],[-60,8],[-35,-6],[-40,-22],[-55,-35],[-70,-55],[-75,-40],[-72,-18],[-81,-5]],
  [[-17,15],[-5,35],[10,37],[32,31],[43,12],[51,11],[40,-15],[32,-28],[20,-35],[12,-17],[9,4],[-8,5]],
  [[-10,36],[-9,43],[0,50],[10,55],[5,62],[25,70],[60,70],[100,77],[140,72],[170,66],[160,58],[140,45],[122,30],[108,18],[100,8],[80,8],[72,20],[57,25],[48,30],[35,36],[27,40],[15,40]],
  [[114,-22],[130,-12],[142,-11],[153,-26],[147,-38],[136,-35],[115,-34]],
  [[44,-25],[47,-25],[50,-15],[49,-12],[44,-17]],
];
const gx = lon => (lon + 180) / 360 * 120, gy = lat => (90 - lat) / 180 * 60;
const globe = ([lon, lat]) => `<svg class="wglobe" viewBox="0 0 120 60" aria-hidden="true"><rect width="120" height="60" rx="8" fill="#2c5f7a"/>
  ${LAND.map(p => `<path d="M${p.map(([a, b]) => `${gx(a).toFixed(1)} ${gy(b).toFixed(1)}`).join(' L')}Z" fill="#9cc27a"/>`).join('')}
  <circle cx="${gx(lon)}" cy="${gy(lat)}" r="6" fill="#ffd34d" opacity=".45" class="wping"/><circle cx="${gx(lon)}" cy="${gy(lat)}" r="3.2" fill="#ffd34d" stroke="#3a2a00" stroke-width="1"/></svg>`;

const lastRegion = () => { try { const h = localStorage.getItem('cc-last.' + currentId()); return h && HABITATS[h] ? HABITATS[h].region : null; } catch (e) { return null; } };

/* The world picker: the places to walk, each a painted scene with its animals.
   Tapping anywhere on a world walks straight onto its trail. */
function renderWorlds() {
  const rk = rank(), hint = document.getElementById('hshint'), last = lastRegion(), tk = todaysTasks(), start = !last && rk.badges === 0 ? REGIONS[0].id : null;   // a new explorer: start at home
  $('map').innerHTML = `
  <div class="worldhead"><h2>Pick a world</h2><div class="whright">
   ${tk.length ? `<button class="tasksbtn" id="tasksbtn" aria-label="Today's field tasks: ${tk.filter(m => m.done).length} of ${tk.length} done">&#9733; ${tk.filter(m => m.done).length} of ${tk.length}</button>` : ''}
   <button class="mapme slim" id="mapme" aria-label="Change explorer: ${esc(S.profile.name || 'Explorer')}, ${rk.badges} badges">${avatar(S.profile.look, S, 40)}<span><b>${esc(S.profile.name || 'Explorer')}</b></span></button></div></div>
  <div class="regions worlds">${REGIONS.map(r => {
    const book = badgeBook(r.id), heroes = (r.heroes || []).map(byId).filter(Boolean);
    const need = regionNeed(r), lock = need > 0;
    return `<div class="region world${lock ? ' locked' : ''}${r.id === last || r.id === start ? ' last' : ''}" data-go="${r.habitats[0]}" data-r="${r.id}" role="button" tabindex="0" aria-label="${lock ? `${esc(r.name)}, closed. Find ${need} more animal${need === 1 ? '' : 's'} to open` : `Explore ${esc(r.name)}`}"${lock ? ' data-locked="1"' : ''}>
     <div class="wscene">${lock ? '<span class="wlock" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><rect x="5" y="11" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.2"/></svg></span>' : ''}${withSky((BANNERS[r.id] || (() => ''))().replace('viewBox="0 0 400 130"', 'viewBox="0 -70 400 200" preserveAspectRatio="xMidYMid slice"'), r.id)}
      ${heroes.map((s, i) => `<span class="whero h${i}">${artFit(s, i ? 74 : 112)}</span>`).join('')}
      ${r.id === last ? '<span class="wlast">You were here</span>' : r.id === start ? '<span class="wlast">Start here</span>' : ''}
      <button class="about" data-about="${r.id}" aria-label="About ${esc(r.name)}">?</button></div>
     <div class="wfoot"><div class="wname"><b>${esc(r.name)}</b>${lock ? `<em class="wneed">Find ${need} more animal${need === 1 ? '' : 's'} to open</em>` : `<em>${book.earned} of ${book.slots} badges</em>`}</div></div>
     <div class="rblurb" id="about-${r.id}" hidden>${r.geo ? globe(r.geo) : ''}<b class="rwhere">${esc(r.where)}</b><span class="wtoday">${todayLine(r.id)}</span>${(ar => ar.length > 1 ? `<span class="wareas">${ar.length} places to walk${(k => k ? ` &middot; ${k} to unlock` : '')(ar.filter(x => areaLock(r, x)).length)}</span>` : '')(areasOf(r))}<p>${spk(r.blurb)}${r.blurb}</p></div></div>`; }).join('')}</div>`;
  if (hint) $('map').prepend(hint);
  $('map').querySelectorAll('[data-about]').forEach(b => b.onclick = e => { e.stopPropagation(); const el = $('about-' + b.dataset.about); el.hidden = !el.hidden; });
  $('map').querySelectorAll('.world').forEach(w => { const go = () => w.classList.contains('locked') ? lockedSheet(REGIONS.find(x => x.id === w.dataset.r)) : enterHabitat(w.dataset.go);
    w.onclick = e => { if (!e.target.closest('.rblurb,.about')) go(); };
    w.onkeydown = e => { if (e.target !== w) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }; });
  $('mapme').onclick = () => dispatchEvent(new Event('cc-who'));
  if ($('tasksbtn')) $('tasksbtn').onclick = () => openSheet(tasksHtml({ open: true }), { close: true });
  boardPill(document.querySelector('#map .whright'));
  announceNewKit();
  showWorldCelebration();
}

export function renderMap() {
  if (TRAIL_ON) return renderWorlds();
  const rk = rank(), hint = document.getElementById('hshint');     // the install tip lives on the map; keep it across redraws
  $('map').innerHTML = `
  <button class="mapme" id="mapme">${avatar(S.profile.look, S, 64)}
   <span><b>${esc(S.profile.name)}</b><i>${rk.title} &middot; ${rk.badges} badge${rk.badges === 1 ? '' : 's'}</i></span></button>
  <div class="regions">${REGIONS.map(r => {
    const book = badgeBook(r.id), pct = Math.round(100 * book.earned / book.slots);
    const walk = TRAIL_ON && r.trail, wl = walk && r.habitats.map(h => lockOf(h)).find(Boolean);
    const places = walk ? `<button class="place" data-go="${r.habitats[0]}"><b>Walk the trail</b><i>${r.trailBlurb || 'Explore on foot.'}</i><span class="chev" aria-hidden="true">&rsaquo;</span></button>${wl ? `<div class="place locked"><i>${wl.text}</i></div>` : ''}`
      : r.habitats.filter(hid => !(r.areas || []).some(a => a.land === hid)).map(hid => { const h = HABITATS[hid], lock = lockOf(hid);       // area habitats are reached by walking
      return lock ? `<div class="place locked"><b>${h.name}</b><i>${lock.text}</i></div>`
                  : `<button class="place" data-go="${hid}"><b>${h.name}</b><i>${h.blurb || ''}</i><span class="chev" aria-hidden="true">&rsaquo;</span></button>`; }).join('');
    return `<div class="region">
     <div class="rtop">${(BANNERS[r.id] || (() => ''))()}
      <button class="about" data-about="${r.id}" aria-label="About ${r.name}">?</button>
      <div class="rhead"><b>${r.name}</b><span>${r.where}</span></div></div>
     <div class="rbody">
      <div class="rprog"><div class="bar"><i style="width:${Math.max(pct, book.earned ? 3 : 0)}%"></i></div><em>${book.earned} of ${book.slots} badges</em></div>
      <div class="rblurb" id="about-${r.id}" hidden>${spk(r.blurb)}${r.blurb}</div>
      <div class="places">${places}</div></div></div>`; }).join('')}</div>`;
  if (hint) $('map').prepend(hint);
  $('map').querySelectorAll('[data-about]').forEach(b => b.onclick = () => { const el = $('about-' + b.dataset.about); el.hidden = !el.hidden; });
  $('map').querySelectorAll('[data-go]').forEach(b => b.onclick = () => enterHabitat(b.dataset.go));
  $('mapme').onclick = () => show('me');
  announceNewKit();
}
