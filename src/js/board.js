/* ============ THE LEADERBOARD ============
   The explorers who save online, ranked by animal badges (Kameron, 2026-11-28, so a child
   can see where he fits against friends). The server counts the badges;
   this only draws them. Level and title come from the badge count alone, the
   same way they do for his own rank card. It is fetched in the background and
   drawn when it arrives, so it can never slow play; with no connection it is one
   calm line. Which explorers show is a grown-up's choice (Me > For grown-ups). */
import { fetchBoard, syncState, canReach, boardHidden } from './sync.js';
import { rankOf } from './progress.js';
import { avatar } from './character.js';
import { blank } from './save.js';
import { explorers, uidOf, currentId } from './explorers.js';
import { esc, openSheet } from './ui.js';

const FREE = blank();
export const ordinal = n => n + ([, 'st', 'nd', 'rd'][(n % 100 >= 11 && n % 100 <= 13) ? 0 : n % 10] || 'th');
/** ties share a place: 22, 22, 9 -> 1, 1, 3 */
export function placesOf(entries) { let p = 0; return entries.map((e, i) => (i && e.badges === entries[i - 1].badges ? p : (p = i + 1))); }
export const placeFor = (entries, uid) => { const i = (entries || []).findIndex(e => e.uid === uid); return i < 0 ? 0 : placesOf(entries)[i]; };
const signedIn = () => { const c = syncState(); return !!(c.on && (c.name || c.code)); };
const mine = () => { try { return { uids: explorers().map(e => uidOf(e.id)).filter(Boolean), me: uidOf(currentId()), id: currentId() }; } catch (e) { return { uids: [], me: null, id: null }; } };

function row(e, place, myUids, meUid, note) {
  const rk = rankOf(e.badges), you = e.uid === meUid, here = myUids.includes(e.uid);
  return `<li class="brow${here ? ' here' : ''}${you ? ' you' : ''}" data-uid="${esc(e.uid)}">
   <span class="bplace" aria-label="Place ${place}">${place}</span>
   <span class="bface">${avatar(e.look || {}, FREE, 44, { head: true })}</span>
   <span class="bwho"><b>${esc(e.name)}${you ? ' <em class="byou">You</em>' : ''}</b><span>Level ${rk.level} &middot; ${esc(rk.title)}</span>${you && note ? `<span class="bnote">${esc(note)}</span>` : ''}</span>
   <span class="bn"><b>${e.badges}</b><span>badge${e.badges === 1 ? '' : 's'}</span>${e.week > 0 ? `<span class="bweek">+${e.week} this week</span>` : ''}</span></li>`;
}
/** the list: the top ten, and his own row below a divider when he is lower */
export function boardHtml(entries, myUids = [], meUid = null, note = '') {
  if (!entries || !entries.length) return '<p class="boardline">Nobody is on the leaderboard yet.</p>';
  const pl = placesOf(entries), top = entries.slice(0, 10), mi = entries.findIndex(e => e.uid === meUid);
  return `<ol class="boardlist">${top.map((e, i) => row(e, pl[i], myUids, meUid, note)).join('')}${mi >= 10 ? `<li class="bdivider" aria-hidden="true">&middot;&middot;&middot;</li>${row(entries[mi], pl[mi], myUids, meUid, note)}` : ''}</ol>`;
}

/* ---- how he is doing over time: the place he last saw, kept per explorer ---- */
const SEEN = id => 'cc-board-seen.' + id;
const shown = {};                                  // the line for this visit, kept while the page stays open
function movement(id, place, badges) {
  if (!id || !place) return '';
  if (shown[id] && shown[id].place === place) return shown[id].note;
  let prev = null; try { prev = JSON.parse(localStorage.getItem(SEEN(id))); } catch (e) {}
  let note = '';
  if (prev && prev.place) { const d = prev.place - place; note = d > 0 ? `Up ${d} place${d === 1 ? '' : 's'} since last time` : d < 0 ? `${-d} place${d === -1 ? '' : 's'} to climb` : ''; }
  shown[id] = { place, note };
  try { localStorage.setItem(SEEN(id), JSON.stringify({ place, badges, day: new Date().toDateString() })); } catch (e) {}
  return note;
}

const LINES = { offline: 'The leaderboard needs a connection.', join: 'Be the first: pick a secret number to join.' };
/** fill a container; draws nothing until it knows what to say */
export async function renderBoard(container) {
  if (!canReach()) { container.innerHTML = `<p class="boardline">${LINES.offline}</p>`; return; }
  if (!signedIn()) { container.innerHTML = `<p class="boardline">${LINES.join}</p>`; return; }
  const entries = await fetchBoard();
  if (!container.isConnected) return;
  if (!entries) { container.innerHTML = `<p class="boardline">${LINES.offline}</p>`; return; }
  const m = mine(), place = placeFor(entries, m.me), cur = entries.find(e => e.uid === m.me);
  const note = movement(m.id, place, cur && cur.badges);
  container.innerHTML = boardHtml(entries, m.uids, m.me, note) + (m.id && boardHidden(m.id) ? '<p class="boardline">This explorer is hidden from the leaderboard. A grown-up can change that in Me.</p>' : '');
}

/** Pick a world: a small pill with his place, added once the board arrives (nothing at all otherwise) */
export async function boardPill(host) {
  if (!host || !canReach() || !signedIn()) return;
  const entries = await fetchBoard(); if (!entries || !host.isConnected) return;
  const place = placeFor(entries, mine().me); if (!place || host.querySelector('#boardbtn')) return;
  const b = document.createElement('button'); b.id = 'boardbtn'; b.className = 'boardbtn';
  b.setAttribute('aria-label', `Leaderboard: you are in ${ordinal(place)} place`);
  b.innerHTML = `<span aria-hidden="true">&#127942;</span> ${ordinal(place)}`;
  b.onclick = () => { openSheet('<h3>Explorers</h3><div id="boardsheet" class="lbd"></div>', { close: true }); renderBoard(document.getElementById('boardsheet')); };
  host.prepend(b);
}
