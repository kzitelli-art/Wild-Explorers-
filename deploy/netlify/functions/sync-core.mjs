/* Online saves for one family, kept under a family code. Shared by the
   Netlify function (sync.mts) and the local test server (tools/serve.mjs),
   so the tests exercise the same rules as the live site.

   GET  /api/sync?code=...      -> the family's latest saves, or 404
   POST /api/sync {code, explorers:[{uid, saved, data}]}  -> stores them

   Or, instead of a code, a sign-in: a name and a PIN (Kameron, 2026-11-28).
   POST /api/sync {action:'register'|'pull', name, pin}  and  POST {name, pin, explorers}
   One account per explorer; a name belongs to the first account that claims
   it (409 'taken'). Wrong number -> 401, unknown name -> 404. Only hashes are
   stored; eight wrong tries lock that name for fifteen minutes.

   GET  /api/sync?board=1       -> the public leaderboard (first names, faces, badge counts)

   The code is never stored: only a SHA-256 of it is used as the key. Every
   POST also keeps a copy in the family's history (last 20), so a mistake
   can always be undone by hand. No other data is kept. */
import { createHash } from 'node:crypto';

export const CODE = /^[a-z]{2,10}(-[a-z]{2,10}){3}-\d{3}$/;
const MAX = 3 * 1024 * 1024, KEEP = 20;
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const famKey = code => createHash('sha256').update('wild-explorers|' + code).digest('hex');

/* ---- sign-in by name and secret number ----
   One account per explorer (Kameron, 2026-11-29): each child on a shared iPad
   signs in and saves on his own. A name belongs to the first account that
   claims it ("Once you have the name Zayn, it's taken"), compared after
   cleanName: case, outer spaces and repeated inner spaces do not count.
   The claim is a marker, name/<nameKey> = {k: <account key>, digits, at};
   digits is how long the number is, so the sign-in pad can show that many dots.
   The account itself is still keyed by name and number together (acct/<k>),
   so the number is never stored and a wrong number finds nothing.
   Wrong tries are counted per name; eight lock that name for fifteen minutes.
   Neither the name nor the number is stored, only hashes. */
export const cleanName = n => String(n || '').normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase();
export const NAME = /^[\p{L}\p{N}][\p{L}\p{N} '-]{1,19}$/u, PIN = /^\d{4,6}$/;
const sha = s => createHash('sha256').update(s).digest('hex');
const nameKey = name => sha('wild-explorers|name|' + cleanName(name));
const acctKey = (name, pin) => sha(`wild-explorers|acct|${cleanName(name)}|${pin}`);
const MAX_FAILS = 8, LOCK_MS = 15 * 60e3;
const readJson = async (store, key) => { try { return JSON.parse(await store.get(key)); } catch (e) { return null; } };
/** -> {key} when there is such a sign-in (or one was made), or {res} with the answer to send */
/** a name already used by an explorer that saved online before names were claimed: it is on the leaderboard */
async function onBoard(store, name) {
  let b = null; try { b = JSON.parse(await store.get('board/all')); } catch (e) {}
  return !!(b && Array.isArray(b.entries) && b.entries.some(e => cleanName(e.name) === name));
}
async function account(store, body, create) {
  const name = cleanName(body.name), pin = String(body.pin || '');
  if (!NAME.test(name)) return { res: json({ error: 'bad name' }, 400) };
  if (!PIN.test(pin)) return { res: json({ error: 'bad pin' }, 400) };
  const nk = nameKey(name), k = acctKey(name, pin), now = Date.now();
  let g = await readJson(store, `guard/${nk}`);
  if (g && g.until > now) return { res: json({ error: 'locked', minutes: Math.ceil((g.until - now) / 60e3) }, 429) };
  const claim = await readJson(store, `name/${nk}`);
  // A sign-in made on the morning of 2026-11-28 was kept under the name alone, with the number as a hash.
  const ok = sha('wild-explorers|acct|' + name), legacy = await readJson(store, `acct/${ok}`);
  const legacyOk = !!(legacy && legacy.pin);
  const have = await store.get(`acct/${k}`);
  const stake = () => store.set(`name/${nk}`, JSON.stringify({ k, digits: pin.length, at: new Date(now).toISOString() }));
  if (create) {
    // taken: someone claimed the name, or a first-morning account has it, or an account from before claims has this very name and number
    if (claim || legacyOk || have || await onBoard(store, name)) return { res: json({ error: 'taken' }, 409) };   // on the board = an older account has it
    await store.set(`acct/${k}`, JSON.stringify({ made: new Date(now).toISOString() }));   // the account first: a lost marker is re-made on the next sign-in
    await stake();
    return { key: k, made: true };
  }
  if (!have && legacyOk && legacy.pin === sha(`wild-explorers|pin|${ok}|${pin}`)) {
    // one of those, with the right number: move it to the new key (its saves too), claim the name, and carry on
    await store.set(`acct/${k}`, JSON.stringify({ made: legacy.made || new Date(now).toISOString(), from: 'name-only' }));
    const saves = await store.get(`latest/${ok}`); if (saves && !(await store.get(`latest/${k}`))) await store.set(`latest/${k}`, saves);
    if (!claim) await stake();
    if (g && g.fails) await store.set(`guard/${nk}`, JSON.stringify({ fails: 0, until: 0 }));
    return { key: k };
  }
  if (!have) {                                                        // a wrong try for this name
    g = g || { fails: 0, until: 0 }; g.fails = (g.fails || 0) + 1; if (g.fails >= MAX_FAILS) { g.until = now + LOCK_MS; g.fails = 0; }
    await store.set(`guard/${nk}`, JSON.stringify(g));
    // now that names are unique it is fine to say the name exists. (An account from before claims, under a name
    // nobody has claimed yet, still answers "no account" to a wrong number: there is no way to look it up by name.)
    return { res: claim || legacyOk ? json({ error: 'wrong pin' }, 401) : json({ error: 'no account' }, 404) };
  }
  if (g && g.fails) await store.set(`guard/${nk}`, JSON.stringify({ fails: 0, until: 0 }));
  // An account made before claims existed claims its name now, the first time it signs in or saves.
  // If the name was claimed meanwhile by a DIFFERENT account (two children shared a name and picked different
  // numbers on 2026-11-28), this one keeps working - nobody is locked out of their saves - but it cannot claim.
  if (!claim) await stake();
  return { key: k };
}

/** "I've played before", before the pad: how many numbers this name's secret number has.
    Says only whether the name exists and that count; never counts as a wrong try (the
    function's per-IP rate limit in sync.mts covers it like every other call). */
async function digits(store, body) {
  const name = cleanName(body.name);
  if (!NAME.test(name)) return json({ error: 'bad name' }, 400);
  const claim = await readJson(store, `name/${nameKey(name)}`);
  if (claim) return json({ digits: claim.digits === 6 ? 6 : 4 });
  // A first-morning name-only account not moved yet: its length is not recorded anywhere, and the only one
  // there is (Zayn's) has six numbers, the length the pad asked for that morning.
  const legacy = await readJson(store, `acct/${sha('wild-explorers|acct|' + name)}`);
  if (legacy && legacy.pin) return json({ digits: 6 });
  // An account made with the four-number pad before names were claimed: its name is on the leaderboard,
  // and every account from that time has four numbers. (It claims the name properly at its next sign-in.)
  if (await onBoard(store, name)) return json({ digits: 4 });
  return json({ error: 'no account' }, 404);
}

/** well-formed explorers, or a reason they are not */
function checkExplorers(list) {
  if (!Array.isArray(list) || list.length > 20) return 'bad explorers';
  for (const e of list) {
    if (!e || typeof e.uid !== 'string' || !/^[a-z0-9]{8,32}$/.test(e.uid)) return 'bad uid';
    if (!e.data || typeof e.data !== 'object' || !e.data.found || !e.data.profile) return 'bad save';
  }
  return '';
}

/* ---- the leaderboard (Kameron, 2026-11-28) ----
   One store key, board/all, holds every explorer who has saved online: first
   name, face, badge count (counted here from the save, never trusted from the
   client) and the count at the start of this ISO week. No pin, code or account
   key ever goes in. Read-modify-write without a lock: two saves in the same
   instant could drop one update, which the next save repairs. Fine at this scale. */
const BOARD = 'board/all', BOARD_MAX = 500;
export function isoWeek(d) {
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())), day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const y = t.getUTCFullYear(), w = Math.ceil(((t - Date.UTC(y, 0, 1)) / 864e5 + 1) / 7);
  return `${y}-W${String(w).padStart(2, '0')}`;
}
const LOOK_KEYS = 24;
const cleanLook = l => { const o = {}; if (l && typeof l === 'object') for (const [k, v] of Object.entries(l).slice(0, LOOK_KEYS)) if (Number.isInteger(v) && /^[a-zA-Z]{1,16}$/.test(k)) o[k] = v; return o; };
const countBadges = found => found && typeof found === 'object' ? Object.values(found).filter(f => f && f.state !== 'spotted').length : 0;
/** names are unique, so the board is too: one row per name, the one with the most badges (the list comes sorted).
    Two rows could share a name from before names were claimed, e.g. one child's Safari tab and Home Screen app
    (separate storage, so two explorers). Only the row goes; every save stays. (Kameron, 2026-11-29: "only one Zayn") */
/** explorers Kameron removed from online saves (2026-11-29: "Also delete Kam"): never on the board, never stored again */
const GONE = new Set(['e2bzke7kur']);
const onePerName = list => { const seen = new Set(); return list.filter(e => { const n = cleanName(e.name); if (seen.has(n)) return false; seen.add(n); return true; }); };
async function updateBoard(store, explorers, now) {
  let b = null; try { b = JSON.parse(await store.get(BOARD)); } catch (e) {}
  const list = b && Array.isArray(b.entries) ? b.entries : [], at = now.toISOString(), wk = isoWeek(now);
  const by = new Map(list.map(e => [e.uid, e]));
  for (const x of explorers) {
    if (x.hide === true || GONE.has(x.uid)) { by.delete(x.uid); continue; }
    const name = String((x.data.profile && x.data.profile.name) || '').replace(/[<>]/g, '').trim().slice(0, 20);
    if (!name) continue;
    const badges = countBadges(x.data.found), old = by.get(x.uid);
    let week = old && old.week && old.week.id === wk ? old.week : { id: wk, start: old ? old.badges : badges };
    by.set(x.uid, { uid: x.uid, name, look: cleanLook(x.data.profile.look), badges, at, week: { id: week.id, start: week.start } });
  }
  const entries = onePerName([...by.values()].sort((a, c) => c.badges - a.badges || (a.at < c.at ? 1 : a.at > c.at ? -1 : 0))).slice(0, BOARD_MAX);   // drop the fewest badges, then the oldest
  await store.set(BOARD, JSON.stringify({ entries }));
}
async function readBoard(store) {
  let b = null; try { b = JSON.parse(await store.get(BOARD)); } catch (e) {}
  const entries = onePerName((b && Array.isArray(b.entries) ? b.entries : []).filter(e => !GONE.has(e.uid))
    .sort((a, c) => c.badges - a.badges || (a.at < c.at ? -1 : a.at > c.at ? 1 : 0))).slice(0, 100)
    .map(e => ({ uid: e.uid, name: e.name, look: e.look, badges: e.badges, week: Math.max(0, e.badges - ((e.week && e.week.start) || 0)), at: e.at }));
  return json({ entries, at: new Date().toISOString() });
}
async function storeSaves(store, k, explorers, now) {
  const at = now.toISOString();
  explorers = explorers.filter(x => !GONE.has(x.uid));
  try { await updateBoard(store, explorers, now); } catch (e) {}                 // the board never stops a save
  const out = JSON.stringify({ explorers: explorers.map(({ uid, saved, data }) => ({ uid, saved: saved || null, data })), at });
  await store.set(`latest/${k}`, out);
  await store.set(`history/${k}/${at}`, out);
  const old = (await store.list(`history/${k}/`)).sort();
  for (const key of old.slice(0, Math.max(0, old.length - KEEP))) await store.del(key);
  return json({ ok: true, at });
}
/* ---- one-time tidy (2026-11-29) ----
   Removes the checks run against the live site while sign-ins were built: accounts
   and family saves whose every explorer is a test one (uid "selftest…" or name
   "Selftest …"), the two test family codes, their history, name claims and board
   rows. Never touches a save with any real explorer in it. Runs once: a marker
   records it, and each warm function instance checks the marker only once. */
const TIDY = 'tidy/2026-11-29', TEST_CODES = ['otter-maple-river-ridge-482', 'other-maple-river-ridge-482'];
const isTest = x => !!x && (/^selftest/i.test(x.uid || '') || /^selftest\b/i.test(String((x.data && x.data.profile && x.data.profile.name) || x.name || '').trim()));
let tidied = false;
export async function tidy(store) {
  if (tidied) return; tidied = true;
  if (await store.get(TIDY)) return;
  const gone = [];
  const drop = async k => {
    for (const key of [`latest/${k}`, `acct/${k}`, ...(await store.list(`history/${k}/`))]) { await store.del(key); }
    gone.push(k.slice(0, 8));
  };
  for (const code of TEST_CODES) { const k = famKey(code); if (await store.get(`latest/${k}`)) await drop(k); }
  for (const key of await store.list('latest/')) {
    const k = key.slice('latest/'.length), d = await readJson(store, key);
    const ex = d && Array.isArray(d.explorers) ? d.explorers : null;
    if (ex && ex.some(x => GONE.has(x.uid)) && !ex.every(x => GONE.has(x.uid) || isTest(x))) {   // a removed explorer beside real ones: take out just that one
      await store.set(key, JSON.stringify({ ...d, explorers: ex.filter(x => !GONE.has(x.uid)) })); continue;
    }
    if (!ex || !ex.length || !ex.every(x => isTest(x) || GONE.has(x.uid))) continue;
    for (const x of ex) {                                              // its name claims, only if this account holds them
      const nm = x.data && x.data.profile && x.data.profile.name, mk = nm && `name/${nameKey(nm)}`;
      const m = mk && await readJson(store, mk); if (m && m.k === k) { await store.del(mk); await store.del(`guard/${nameKey(nm)}`); }
    }
    await drop(k);
  }
  let b = null; try { b = JSON.parse(await store.get(BOARD)); } catch (e) {}
  if (b && Array.isArray(b.entries)) await store.set(BOARD, JSON.stringify({ entries: onePerName(b.entries.filter(e => !isTest(e) && !GONE.has(e.uid)).sort((a, c) => c.badges - a.badges)) }));
  await store.set(TIDY, JSON.stringify({ at: new Date().toISOString(), removed: gone.length }));
}
export const _resetTidy = () => { tidied = false; };
const RAW = raw => new Response(raw, { headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

/** store: { get(key) -> string|null, set(key, string), list(prefix) -> [keys], del(key) } */
export async function handle(req, store, clock = () => new Date()) {
  const url = new URL(req.url);
  try { await tidy(store); } catch (e) {}                              // never stops a request
  if (req.method === 'GET') {
    if (url.searchParams.get('board')) return readBoard(store);
    const code = url.searchParams.get('code') || '';
    if (!CODE.test(code)) return json({ error: 'bad code' }, 400);
    const raw = await store.get(`latest/${famKey(code)}`);
    return raw ? RAW(raw) : json({ error: 'not found' }, 404);
  }
  if (req.method === 'POST') {
    const text = await req.text();
    if (text.length > MAX) return json({ error: 'too big' }, 413);
    let body; try { body = JSON.parse(text); } catch (e) { return json({ error: 'not json' }, 400); }
    if (!body || typeof body !== 'object') return json({ error: 'no body' }, 400);
    if (body.name !== undefined) {                                  // signed in with a name and a PIN
      if (body.action === 'digits') return digits(store, body);
      if (body.action === 'register' || body.action === 'pull') {
        const a = await account(store, body, body.action === 'register'); if (a.res) return a.res;
        const raw = await store.get(`latest/${a.key}`);
        return raw ? RAW(raw) : json({ explorers: [], made: !!a.made });
      }
      const why = checkExplorers(body.explorers); if (why) return json({ error: why }, 400);
      const a = await account(store, body, false); if (a.res) return a.res;
      return storeSaves(store, a.key, body.explorers, clock());
    }
    if (!CODE.test(body.code || '')) return json({ error: 'bad code' }, 400);
    const why = checkExplorers(body.explorers); if (why) return json({ error: why }, 400);
    return storeSaves(store, famKey(body.code), body.explorers, clock());
  }
  return json({ error: 'method' }, 405);
}
