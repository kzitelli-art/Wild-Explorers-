/* Online saves for one family, kept under a family code. Shared by the
   Netlify function (sync.mts) and the local test server (tools/serve.mjs),
   so the tests exercise the same rules as the live site.

   GET  /api/sync?code=...      -> the family's latest saves, or 404
   POST /api/sync {code, explorers:[{uid, saved, data}]}  -> stores them

   Or, instead of a code, a sign-in: a name and a PIN (Kameron, 2026-11-28).
   POST /api/sync {action:'register'|'pull', name, pin}  and  POST {name, pin, explorers}
   The name and number together are the key; only hashes are stored; eight
   wrong tries lock that name for fifteen minutes.

   The code is never stored: only a SHA-256 of it is used as the key. Every
   POST also keeps a copy in the family's history (last 20), so a mistake
   can always be undone by hand. No other data is kept. */
import { createHash } from 'node:crypto';

export const CODE = /^[a-z]{2,10}(-[a-z]{2,10}){3}-\d{3}$/;
const MAX = 3 * 1024 * 1024, KEEP = 20;
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const famKey = code => createHash('sha256').update('wild-explorers|' + code).digest('hex');

/* ---- sign-in by name and secret number ----
   The name and the number together are the key (2026-11-28): two children
   called Zayn never collide unless they also pick the same number, and then
   the second is simply asked for a different number. Nobody is ever told a
   name is "taken". Wrong tries are counted per name; eight lock that name
   for fifteen minutes. Neither the name nor the number is stored, only hashes. */
export const cleanName = n => String(n || '').normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase();
export const NAME = /^[\p{L}\p{N}][\p{L}\p{N} '-]{1,19}$/u, PIN = /^\d{4,6}$/;
const sha = s => createHash('sha256').update(s).digest('hex');
const nameKey = name => sha('wild-explorers|name|' + cleanName(name));
const acctKey = (name, pin) => sha(`wild-explorers|acct|${cleanName(name)}|${pin}`);
const MAX_FAILS = 8, LOCK_MS = 15 * 60e3;
/** -> {key} when there is such a sign-in (or one was made), or {res} with the answer to send */
async function account(store, body, create) {
  const name = cleanName(body.name), pin = String(body.pin || '');
  if (!NAME.test(name)) return { res: json({ error: 'bad name' }, 400) };
  if (!PIN.test(pin)) return { res: json({ error: 'bad pin' }, 400) };
  const nk = nameKey(name), k = acctKey(name, pin), now = Date.now();
  let g = null; try { g = JSON.parse(await store.get(`guard/${nk}`)); } catch (e) {}
  if (g && g.until > now) return { res: json({ error: 'locked', minutes: Math.ceil((g.until - now) / 60e3) }, 429) };
  const have = await store.get(`acct/${k}`);
  if (create) {
    if (have) return { res: json({ error: 'taken' }, 409) };          // same name and same number: ask for another number
    await store.set(`acct/${k}`, JSON.stringify({ made: new Date().toISOString() }));
    return { key: k, made: true };
  }
  if (!have) {
    // A sign-in made on the morning of 2026-11-28 was kept under the name alone, with the number as a hash.
    // If this is one of those and the number is right, move it to the new key (its saves too) and carry on.
    const ok = sha('wild-explorers|acct|' + name), old = await store.get(`acct/${ok}`);
    let o = null; try { o = JSON.parse(old); } catch (e) {}
    if (o && o.pin && o.pin === sha(`wild-explorers|pin|${ok}|${pin}`)) {
      await store.set(`acct/${k}`, JSON.stringify({ made: o.made || new Date().toISOString(), from: 'name-only' }));
      const saves = await store.get(`latest/${ok}`); if (saves && !(await store.get(`latest/${k}`))) await store.set(`latest/${k}`, saves);
      if (g && g.fails) await store.set(`guard/${nk}`, JSON.stringify({ fails: 0, until: 0 }));
      return { key: k };
    }
  }
  if (!have) {                                                        // no such name with that number: a wrong try for this name
    g = g || { fails: 0, until: 0 }; g.fails = (g.fails || 0) + 1; if (g.fails >= MAX_FAILS) { g.until = now + LOCK_MS; g.fails = 0; }
    await store.set(`guard/${nk}`, JSON.stringify(g));
    return { res: json({ error: 'no match' }, 404) };
  }
  if (g && g.fails) await store.set(`guard/${nk}`, JSON.stringify({ fails: 0, until: 0 }));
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
