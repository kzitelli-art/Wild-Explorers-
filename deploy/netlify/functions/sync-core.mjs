/* Online saves for one family, kept under a family code. Shared by the
   Netlify function (sync.mts) and the local test server (tools/serve.mjs),
   so the tests exercise the same rules as the live site.

   GET  /api/sync?code=...      -> the family's latest saves, or 404
   POST /api/sync {code, explorers:[{uid, saved, data}]}  -> stores them

   Or, instead of a code, a sign-in: a name and a PIN (Kameron, 2026-11-28).
   POST /api/sync {action:'register'|'pull', name, pin}  and  POST {name, pin, explorers}
   A name belongs to whoever registered it first; the PIN is kept only as a
   salted hash; eight wrong PINs lock that name for fifteen minutes.

   The code is never stored: only a SHA-256 of it is used as the key. Every
   POST also keeps a copy in the family's history (last 20), so a mistake
   can always be undone by hand. No other data is kept. */
import { createHash } from 'node:crypto';

export const CODE = /^[a-z]{2,10}(-[a-z]{2,10}){3}-\d{3}$/;
const MAX = 3 * 1024 * 1024, KEEP = 20;
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const famKey = code => createHash('sha256').update('wild-explorers|' + code).digest('hex');

/* ---- sign-in by name and PIN ---- */
export const cleanName = n => String(n || '').normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase();
export const NAME = /^[\p{L}\p{N}][\p{L}\p{N} '-]{1,19}$/u, PIN = /^\d{4,6}$/;
const acctKey = name => createHash('sha256').update('wild-explorers|acct|' + cleanName(name)).digest('hex');
const pinHash = (k, pin) => createHash('sha256').update(`wild-explorers|pin|${k}|${pin}`).digest('hex');
const MAX_FAILS = 8, LOCK_MS = 15 * 60e3;
/** -> {key} when the name and PIN are right, or {res} with the answer to send */
async function account(store, body, create) {
  const name = cleanName(body.name), pin = String(body.pin || '');
  if (!NAME.test(name)) return { res: json({ error: 'bad name' }, 400) };
  if (!PIN.test(pin)) return { res: json({ error: 'bad pin' }, 400) };
  const k = acctKey(name), raw = await store.get(`acct/${k}`);
  if (!raw) {
    if (!create) return { res: json({ error: 'no account' }, 404) };
    await store.set(`acct/${k}`, JSON.stringify({ pin: pinHash(k, pin), fails: 0, until: 0, made: new Date().toISOString() }));
    return { key: k, made: true };
  }
  const a = JSON.parse(raw), now = Date.now();
  if (a.until > now) return { res: json({ error: 'locked', minutes: Math.ceil((a.until - now) / 60e3) }, 429) };
  if (a.pin !== pinHash(k, pin)) {
    a.fails = (a.fails || 0) + 1; if (a.fails >= MAX_FAILS) { a.until = now + LOCK_MS; a.fails = 0; }
    await store.set(`acct/${k}`, JSON.stringify(a));
    return { res: json({ error: create ? 'taken' : 'wrong pin' }, create ? 409 : 401) };
  }
  if (a.fails) { a.fails = 0; await store.set(`acct/${k}`, JSON.stringify(a)); }
  return { key: k };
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
async function storeSaves(store, k, explorers) {
  const at = new Date().toISOString();
  const out = JSON.stringify({ explorers: explorers.map(({ uid, saved, data }) => ({ uid, saved: saved || null, data })), at });
  await store.set(`latest/${k}`, out);
  await store.set(`history/${k}/${at}`, out);
  const old = (await store.list(`history/${k}/`)).sort();
  for (const key of old.slice(0, Math.max(0, old.length - KEEP))) await store.del(key);
  return json({ ok: true, at });
}
const RAW = raw => new Response(raw, { headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

/** store: { get(key) -> string|null, set(key, string), list(prefix) -> [keys], del(key) } */
export async function handle(req, store) {
  const url = new URL(req.url);
  if (req.method === 'GET') {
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
      if (body.action === 'register' || body.action === 'pull') {
        const a = await account(store, body, body.action === 'register'); if (a.res) return a.res;
        const raw = await store.get(`latest/${a.key}`);
        return raw ? RAW(raw) : json({ explorers: [], made: !!a.made });
      }
      const why = checkExplorers(body.explorers); if (why) return json({ error: why }, 400);
      const a = await account(store, body, false); if (a.res) return a.res;
      return storeSaves(store, a.key, body.explorers);
    }
    if (!CODE.test(body.code || '')) return json({ error: 'bad code' }, 400);
    const why = checkExplorers(body.explorers); if (why) return json({ error: why }, 400);
    return storeSaves(store, famKey(body.code), body.explorers);
  }
  return json({ error: 'method' }, 405);
}
