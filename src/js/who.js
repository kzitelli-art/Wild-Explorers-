/* ============ WHO IS EXPLORING ============
   Shown when the game is opened on a new device, or when there is more than
   one explorer. Picking a card is the whole flow; making a new explorer is a
   name and a look. */
import { S, replaceState, save, loadStored } from './state.js';
import { blank } from './save.js';
import { explorers, choose, addExplorer, peek, currentId } from './explorers.js';
import { kit, totalCaught } from './progress.js';
import { avatar } from './character.js';
import { $, esc, spk, show, toast } from './ui.js';
import { WARDROBE, REGIONS, byId, artFit } from './data.js';
import { SFX } from './sound.js';
import { paint as paintTurns } from './stamina.js';
import { signBack, offerPin, pinPad, wantsPin, renameBox, showRename, nameToClaim } from './cloud.js';
import { claimName, attachSignIn } from './sync.js';

let onPick = () => {};
export function initWho(after) { onPick = after; }

const cardFor = (id, st) => `<button class="whocard" data-who="${id}">
  <span class="whofig">${avatar(st.profile.look, st, 120, { pet: true })}</span>
  <b>${esc(st.profile.name || 'Explorer')}</b><i>${totalCaught(st)} badge${totalCaught(st) === 1 ? '' : 's'}</i></button>`;

/* ============ THE START ============
   Every time the game opens: his explorer, big, and one Play button that
   puts him straight back where he was. Other children on the same iPad tap
   their own face. A brand-new device is one tap too: Play makes an explorer
   and the name can be added later on the Me page. */
const lastKey = id => 'cc-last.' + id;
export const rememberPlace = hid => { try { localStorage.setItem(lastKey(currentId()), hid); } catch (e) {} };

/* hills and a creek behind the title, so the first thing he sees is outdoors */
const homeScene = `<svg class="homescene" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <defs><linearGradient id="hsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd3e6"/><stop offset=".7" stop-color="#e8f1dc"/></linearGradient></defs>
  <rect width="400" height="300" fill="url(#hsky)"/><circle cx="330" cy="60" r="26" fill="#fff2b8"/>
  <g fill="#fff" opacity=".85"><ellipse cx="80" cy="60" rx="34" ry="12"/><ellipse cx="104" cy="54" rx="22" ry="12"/><ellipse cx="220" cy="40" rx="28" ry="10"/></g>
  <path d="M0 190 Q70 140 150 170 T300 150 T400 168 L400 300 L0 300Z" fill="#8fb47e"/>
  <path d="M0 215 Q90 175 190 205 T400 196 L400 300 L0 300Z" fill="#5f8f55"/>
  ${[30, 64, 96, 300, 334, 368].map((x, i) => `<path d="M${x} ${200 + (i % 2) * 6 - 34} L${x + 13} ${206 + (i % 2) * 6} L${x - 13} ${206 + (i % 2) * 6}Z" fill="${i % 2 ? '#2f5a36' : '#3d6b3e'}"/>`).join('')}
  <path d="M0 250 Q100 232 200 252 T400 244 L400 300 L0 300Z" fill="#46713f"/>
  <path d="M150 300 Q190 262 250 256 Q320 250 400 262 L400 274 Q320 262 258 270 Q214 276 196 300Z" fill="#8ccbd8"/></svg>`;

/* ============ THE TITLE ============
   The first thing on the screen each time the game opens (Kameron,
   2026-11-27: the opening "feels off, not impressive, and into the game
   already"): a painted valley filling the screen, the name of the game, an
   animal from each world, and one big Play. Nothing to read or decide. */
let titleSeen = false;
const skipTitle = () => { try { return localStorage.getItem('cc-skip-title') === '1'; } catch (e) { return false; } };
const titleScene = `<svg class="titlescene" viewBox="0 0 400 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs><linearGradient id="tsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fb4d8"/><stop offset=".45" stop-color="#bfe4ea"/><stop offset=".7" stop-color="#f6ecc6"/></linearGradient>
   <radialGradient id="tsun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff8cf"/><stop offset=".45" stop-color="#ffe98a" stop-opacity=".9"/><stop offset="1" stop-color="#ffe98a" stop-opacity="0"/></radialGradient></defs>
  <rect width="400" height="700" fill="url(#tsky)"/>
  <circle class="tsun" cx="318" cy="318" r="120" fill="url(#tsun)"/><circle cx="318" cy="318" r="30" fill="#fff6c4"/>
  <g class="tcloud c1" fill="#fff" opacity=".9"><ellipse cx="70" cy="90" rx="46" ry="15"/><ellipse cx="100" cy="80" rx="30" ry="16"/><ellipse cx="46" cy="84" rx="22" ry="11"/></g>
  <g class="tcloud c2" fill="#fff" opacity=".8"><ellipse cx="300" cy="60" rx="38" ry="12"/><ellipse cx="326" cy="53" rx="24" ry="12"/></g>
  <path d="M0 420 L60 350 L110 392 L170 322 L240 398 L300 340 L360 384 L400 356 L400 700 L0 700Z" fill="#9fc0b4"/>
  <path d="M0 450 Q70 398 150 430 T300 410 T400 428 L400 700 L0 700Z" fill="#8fb97c"/>
  ${[18, 46, 78, 322, 352, 384].map((x, i) => `<path d="M${x} ${420 + (i % 2) * 8 - 44} L${x + 16} ${432 + (i % 2) * 8} L${x - 16} ${432 + (i % 2) * 8}Z" fill="${i % 2 ? '#2f5a36' : '#3d6b3e'}"/>`).join('')}
  <path d="M0 492 Q90 446 190 480 T400 470 L400 700 L0 700Z" fill="#5f8f55"/>
  <path d="M0 560 Q100 528 200 556 T400 544 L400 700 L0 700Z" fill="#46713f"/>
  <path d="M120 700 Q150 610 230 580 Q300 556 400 574 L400 600 Q310 584 250 606 Q196 628 186 700Z" fill="#8ccbd8"/>
  <path d="M150 700 Q170 630 236 598" fill="none" stroke="#c9ecf2" stroke-width="3" stroke-linecap="round" opacity=".7"/>
  <path d="M0 640 Q120 610 220 650 T400 640 L400 700 L0 700Z" fill="#35592f"/></svg>`;
function showTitle() {
  titleSeen = true;
  document.body.classList.add('choosing', 'titling');
  const heroes = REGIONS.map(r => byId((r.heroes || [])[1] || (r.heroes || [])[0])).filter(Boolean).slice(0, 4);
  $('who').innerHTML = `<div class="titlepage">${titleScene}
   <div class="titletop"><h1 class="titlename"><span>Wild</span><span>Explorers</span></h1>
    <p class="titletag">Find them. Catch them. Know them.</p></div>
   <div class="titleheroes" aria-hidden="true">${heroes.map((s, i) => `<span class="th th${i}">${artFit(s, i % 2 ? 96 : 120)}</span>`).join('')}</div>
   <div class="titlebtns"><button class="titlebig titlenew" id="newbtn"><span class="tbplus" aria-hidden="true">+</span>New player</button>
    <button class="titlebig titleold" id="startbtn"><svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M7 4 L20 12 L7 20Z" fill="currentColor"/></svg>Existing player</button></div></div>`;
  // two equal doors (Kameron, 2026-11-29): one big Play kept sending him back to the same place
  $('newbtn').onclick = () => { SFX.chime(); document.body.classList.remove('titling'); newExplorer(!explorers().some(e => peek(e.id))); };
  $('startbtn').onclick = () => { SFX.chime();
    const list = explorers().filter(e => peek(e.id));
    if (!list.length) return signBack(r => { if (r.ok) { document.body.classList.remove('titling'); showWho(); } });     // nobody here yet: his name and number
    document.body.classList.remove('titling');
    if (list.length === 1) pick(list[0].id); else showWho(); };          // one explorer: straight in (the name pill on the next screen changes explorer)
  show('who');
}

export function showWho() {
  if (!titleSeen && !skipTitle()) return showTitle();
  document.body.classList.add('choosing');
  const list = explorers().map(e => [e.id, peek(e.id)]).filter(([, st]) => st);
  const cur = list.find(([id]) => id === currentId()) || list[0];
  const ordered = cur ? [cur, ...list.filter(x => x !== cur)] : [];
  const badges = st => `${totalCaught(st)} badge${totalCaught(st) === 1 ? '' : 's'}`;
  const starter = { skin: 2, hair: 0, vest: 0, hat: 0 };
  $('who').innerHTML = `<div class="home">${homeScene}
   <h1 class="hometitle">Wild Explorers</h1>
   <h2 class="homeask">${spk("Who's exploring?")}Who's exploring?</h2>
   <div class="whogrid">
    ${ordered.length ? ordered.map(([id, st], i) => `<button class="whocard${i ? '' : ' main'}" ${i ? '' : 'id="playbtn" '}data-who="${id}">
      <span class="whofig">${avatar(st.profile.look, st, 150, { pet: true })}</span>
      <b>${esc(st.profile.name || 'Explorer')}</b><i>${badges(st)}</i></button>`).join('')
    : `<button class="whocard main" id="playbtn" data-who=""><span class="whofig">${avatar(starter, blank(), 150)}</span><b>Make your explorer</b><i>Tap to begin</i></button>`}
    ${ordered.length ? `<button class="whocard whoadd" id="whonew"><span class="whoplus" aria-hidden="true">+</span><b>New explorer</b><i>Make a character</i></button>` : ''}
   </div>
   <button class="linkbtn whosign" id="codebtn">Not here? Sign in</button></div>`;
  $('who').querySelectorAll('[data-who]').forEach(b => b.onclick = () => b.dataset.who ? pick(b.dataset.who) : newExplorer(true));
  if ($('whonew')) $('whonew').onclick = () => newExplorer(false);
  $('codebtn').onclick = () => signBack(r => { if (r.ok) showWho(); });
  show('who');
}

function pick(id) {
  choose(id); paintTurns();                     // the turns pill belongs to this explorer
  const r = loadStored();
  if (r.fresh && !r.locked) replaceState(blank());
  SFX.found();
  document.body.classList.remove('choosing');
  onPick({ ...r, place: null });              // next: pick a world
  offerPin(S.profile.name);                   // an explorer from before secret numbers: one question, then never again
}

/* ============ MAKING AN EXPLORER ============
   One question on the screen at a time (Kameron, 2026-11-27: the page of
   seven rows was too much): his explorer on top, one thing to pick with
   big buttons that all fit, and one big Next. Then his name (or later)
   and a welcome. Only the free things to wear are offered; the rest are
   earned by exploring. */
const FREE = { skin: 6, hairStyle: 7, hair: 6, hatStyle: 4, hat: 6, vest: 6, glasses: 2 };
const swatch = (slot, i, on, col) => `<button class="mksw${on ? ' on' : ''}" data-slot="${slot}" data-i="${i}" style="background:${col}" aria-label="${slot} ${i + 1}"></button>`;
function newExplorer(first) {
  document.body.classList.add('choosing');
  const r = n => Math.floor(Math.random() * n);
  const surprise = () => ({ skin: r(6), hairStyle: r(7), hair: r(6), hatStyle: r(4), hat: r(6), vest: r(6), glasses: r(4) ? 0 : 1 });
  const look = { ...blank().profile.look, ...surprise() };
  let name = '', step = 1, q = 0, cred = null;           // cred: the name he claimed with his secret number, given to him when he is made                       // step 1 is the look, asked one question (q) at a time
  const C = WARDROBE.colors;
  const head = L => avatar(L, blank(), 84, { head: true });
  const heads = (slot, n, mk, label) => Array.from({ length: n }, (_, i) => `<button class="mkhead${(look[slot] || 0) === i ? ' on' : ''}" data-slot="${slot}" data-i="${i}" aria-label="${label(i)}">${head(mk(i))}</button>`).join('');
  const colours = (slot, list) => list.slice(0, FREE[slot]).map((c, i) => swatch(slot, i, look[slot] === i, c)).join('');
  const QS = () => [
    { ask: 'Pick your skin', html: colours('skin', C.skin) },
    { ask: 'Pick your hair', html: heads('hairStyle', FREE.hairStyle, i => ({ ...look, hairStyle: i, hatStyle: 2 }), i => `Hair ${i + 1}`), bare: true },
    { ask: 'Pick your hair colour', html: colours('hair', C.hair), bare: true },
    { ask: 'Pick a hat', html: heads('hatStyle', FREE.hatStyle, i => ({ ...look, hatStyle: i }), i => WARDROBE.hatStyle[i].name) },
    ...(look.hatStyle === 2 ? [] : [{ ask: 'Pick your hat colour', html: colours('hat', C.hat) }]),
    { ask: 'Pick your jacket', html: colours('vest', C.vest) },
    { ask: 'Glasses?', html: heads('glasses', 2, i => ({ ...look, glasses: i }), i => WARDROBE.glasses[i].name) },
  ];
  const total = () => QS().length + 2;                  // the look questions, the name, the welcome
  const dots = () => { const n = total(), at = step === 1 ? q + 1 : step === 2 ? n - 1 : n;
    return `<div class="mkdots" aria-label="Step ${at} of ${n}">${Array.from({ length: n }, (_, i) => `<i class="${i < at ? 'on' : ''}"></i>`).join('')}</div>`; };
  const paint = () => {
    if (step === 1) {
      const qs = QS(); q = Math.max(0, Math.min(qs.length - 1, q)); const Q = qs[q];
      // while he picks hair, the hat comes off so he can see it
      const shown = Q.bare ? { ...look, hatStyle: 2 } : look;
      $('who').innerHTML = `<div class="maker one">${dots()}
       <div class="mkstage">${avatar(shown, blank(), 210)}</div>
       <h2 class="whohead">${spk(Q.ask)}${Q.ask}</h2>
       <div class="mkgrid">${Q.html}</div>
       <div class="btnrow mkbtns"><button class="ghost" id="w-back">&lsaquo; Back</button>${q === 0 ? '<button class="ghost" id="w-shuffle">&#127922; Surprise</button>' : ''}<button id="w-next">Next &rsaquo;</button></div></div>`;
      $('who').querySelectorAll('[data-slot]').forEach(bt => bt.onclick = () => { look[bt.dataset.slot] = +bt.dataset.i; SFX.pop(); paint(); });
      if ($('w-shuffle')) $('w-shuffle').onclick = () => { Object.assign(look, surprise()); SFX.found(); paint(); };
      $('w-back').onclick = () => { if (q === 0) return showWho(); q--; SFX.pop(); paint(); };
      $('w-next').onclick = () => { SFX.pop(); if (q >= QS().length - 1) step = 2; else q++; paint(); };
    } else if (step === 2) {
      $('who').innerHTML = `<div class="maker">${dots()}
       <h2 class="whohead">${spk('What is your name?')}What is your name?</h2>
       <div class="mkstage small">${avatar(look, blank(), 150)}</div>
       <label class="whoname"><span class="whoname-t">Type your name here</span><input type="text" id="w-name" maxlength="20" autocomplete="off" autocapitalize="words" spellcheck="false" value="${esc(name)}" placeholder="Type your name"></label>
       <div class="btnrow mkbtns namebtns"><button id="w-later" class="mkprimary"${name.trim() ? ' hidden' : ''}>Skip for now</button><button id="w-go" class="mkprimary"${name.trim() ? '' : ' hidden disabled'}>Next &rsaquo;</button><button class="ghost quiet" id="w-back">&lsaquo; Back</button></div></div>`;
      const inp = $('w-name');
      inp.oninput = () => { name = inp.value; const has = !!name.trim(); $('w-go').disabled = !has; $('w-go').hidden = !has; $('w-later').hidden = has; };
      const afterName = () => { step = name.trim() && wantsPin(null) ? 'pin' : 3; };     // a named explorer picks a secret number, if there is a connection
      inp.onkeydown = e => { if (e.key === 'Enter' && name.trim()) { afterName(); paint(); } };
      $('w-back').onclick = () => { name = inp.value; step = 1; q = 99; paint(); };
      $('w-later').onclick = () => { name = ''; step = 3; paint(); };
      $('w-go').onclick = () => { afterName(); SFX.pop(); paint(); };
    } else if (step === 'pin') {
      // the last thing he chooses: a secret number. With his name it keeps the game safe, and brings it back anywhere.
      const n = name.replace(/[<>]/g, '').trim().slice(0, 20);
      $('who').innerHTML = `<div class="maker pinstep">${dots()}
       <div class="mkstage small">${avatar(look, blank(), 130)}</div>
       <h2 class="whohead">${spk('Pick your secret number. It keeps your game safe.')}Pick your secret number</h2>
       <p class="mkwelcome">It keeps your game safe, ${esc(n)}.</p>
       <p class="mkwelcome pinmsg" id="pin-msg" role="status"></p>${renameBox(n)}<div id="pinslot"></div>
       <div class="btnrow mkbtns namebtns"><button class="ghost quiet" id="w-back">&lsaquo; Back</button><button class="ghost quiet" id="pin-skip">Skip</button></div></div>`;
      const pad = pinPad(async pin => { pad.busy(); SFX.pop();
        const want = nameToClaim(n);
        $('pin-msg').textContent = 'Checking…';
        const r = await claimName(want, pin);
        if (step !== 'pin' || !$('pin-msg')) return;
        if (!r.ok) { $('pin-msg').textContent = r.why; if (r.status === 409) showRename(want); pad.reset(); return; }     // taken: change the name right here; no connection: try again or Skip
        cred = r.cred; name = r.name;
        step = 3; paint(); });
      $('pinslot').appendChild(pad);
      $('w-back').onclick = () => { step = 2; paint(); };
      $('pin-skip').onclick = () => { step = 3; paint(); };
    } else {
      const n = name.replace(/[<>]/g, '').trim().slice(0, 20);
      const hello = n ? `Welcome, ${n}!` : 'Welcome, explorer!';
      $('who').innerHTML = `<div class="maker welcome">${dots()}
       <div class="confetti" aria-hidden="true">${Array.from({ length: 26 }, (_, i) => `<i style="left:${(i * 37) % 100}%;animation-delay:${(i % 9) * .12}s;background:${['#f0c040', '#5f8f3a', '#d8322a', '#3f6a8a', '#f070b0'][i % 5]}"></i>`).join('')}</div>
       <div class="mkstage hop">${avatar(look, blank(), 210)}</div>
       <h2 class="whohead">${spk(hello + ' You are a New Explorer. Turn over logs and rocks to find animals. Every animal you find is a badge.')}${esc(hello)}</h2>
       <p class="mkwelcome">You are a <b>New Explorer</b>. Turn over logs and rocks to find animals. Every animal you find is a badge.</p>
       <button id="w-go" class="mkgo">Pick a world &rsaquo;</button></div>`;
      SFX.chime();
      $('w-go').onclick = () => {
        const st = blank(); st.profile.name = n; st.profile.look = { ...look };
        const id = addExplorer(st);
        choose(id); replaceState(st); save();
        if (cred && cred.name === n) attachSignIn(id, cred);        // his sign-in is his alone
        document.body.classList.remove('choosing');
        if (n) toast(`Welcome, ${n}.`);
        onPick({ fresh: true, place: null });
      };
    }
  };
  paint(); show('who');
}

/** for the Backup sheet: a restored file can become an explorer of its own */
export function addFromFile(data) {
  const id = addExplorer(data);
  choose(id); replaceState(data);
  return id;
}
export const isChoosing = () => document.body.classList.contains('choosing');
export { currentId };
