// Serves dist/ on http://localhost:8080 so the service worker can be tried locally.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT } from './collect.mjs';
import { handle } from '../deploy/netlify/functions/sync-core.mjs';
/** a stand-in for Netlify Blobs, for local play and tests */
export const memory = new Map();
const memStore = { get: async k => memory.has(k) ? memory.get(k) : null, set: async (k, v) => { memory.set(k, v); }, list: async p => [...memory.keys()].filter(k => k.startsWith(p)), del: async k => { memory.delete(k); } };
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.json': 'application/json' };
export function serve(port = 8080, dir = path.join(ROOT, 'dist')) {
  const srv = http.createServer(async (req, res) => {
    const u = decodeURIComponent(req.url.split('?')[0]);
    if (u === '/api/sync') {                           // the online-saves function, run locally with a memory store
      const body = req.method === 'POST' ? await new Promise(ok => { let d = ''; req.on('data', c => d += c); req.on('end', () => ok(d)); }) : undefined;
      const r = await handle(new Request('http://local' + req.url, { method: req.method, body, headers: { 'content-type': 'application/json' } }), memStore);
      res.writeHead(r.status, { 'content-type': 'application/json' }); return res.end(await r.text());
    }
    const f = path.join(dir, path.normalize(u === '/' ? '/index.html' : u));
    if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-cache' });
    fs.createReadStream(f).pipe(res);
  });
  return new Promise(ok => srv.listen(port, '127.0.0.1', () => ok(srv)));
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { await serve(8080); console.log('http://localhost:8080'); }
