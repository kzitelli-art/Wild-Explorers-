/* Online saves for one family, kept under a family code. Shared by the
   Netlify function (sync.mts) and the local test server (tools/serve.mjs),
   so the tests exercise the same rules as the live site.

   GET  /api/sync?code=...      -> the family's latest saves, or 404
   POST /api/sync {code, explorers:[{uid, saved, data}]}  -> stores them

   The code is never stored: only a SHA-256 of it is used as the key. Every
   POST also keeps a copy in the family's history (last 20), so a mistake
   can always be undone by hand. No other data is kept. */
import { createHash } from 'node:crypto';

export const CODE = /^[a-z]{2,10}(-[a-z]{2,10}){3}-\d{3}$/;
const MAX = 3 * 1024 * 1024, KEEP = 20;
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const famKey = code => createHash('sha256').update('wild-explorers|' + code).digest('hex');

/** a well-formed family upload, or a reason it is not */
function check(body) {
  if (!body || typeof body !== 'object') return 'no body';
  if (!CODE.test(body.code || '')) return 'bad code';
  if (!Array.isArray(body.explorers) || body.explorers.length > 20) return 'bad explorers';
  for (const e of body.explorers) {
    if (!e || typeof e.uid !== 'string' || !/^[a-z0-9]{8,32}$/.test(e.uid)) return 'bad uid';
    if (!e.data || typeof e.data !== 'object' || !e.data.found || !e.data.profile) return 'bad save';
  }
  return '';
}

/** store: { get(key) -> string|null, set(key, string), list(prefix) -> [keys], del(key) } */
export async function handle(req, store) {
  const url = new URL(req.url);
  if (req.method === 'GET') {
    const code = url.searchParams.get('code') || '';
    if (!CODE.test(code)) return json({ error: 'bad code' }, 400);
    const raw = await store.get(`latest/${famKey(code)}`);
    return raw ? new Response(raw, { headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } }) : json({ error: 'not found' }, 404);
  }
  if (req.method === 'POST') {
    const text = await req.text();
    if (text.length > MAX) return json({ error: 'too big' }, 413);
    let body; try { body = JSON.parse(text); } catch (e) { return json({ error: 'not json' }, 400); }
    const why = check(body); if (why) return json({ error: why }, 400);
    const k = famKey(body.code), at = new Date().toISOString();
    const out = JSON.stringify({ explorers: body.explorers.map(({ uid, saved, data }) => ({ uid, saved: saved || null, data })), at });
    await store.set(`latest/${k}`, out);
    await store.set(`history/${k}/${at}`, out);
    const old = (await store.list(`history/${k}/`)).sort();
    for (const key of old.slice(0, Math.max(0, old.length - KEEP))) await store.del(key);
    return json({ ok: true, at });
  }
  return json({ error: 'method' }, 405);
}
