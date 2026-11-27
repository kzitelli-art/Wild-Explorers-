// Puts together what Netlify gets: the built game in site/, plus the online-saves
// function and its config from deploy/. Usage: node tools/pack-deploy.mjs <out-dir>
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './collect.mjs';
const out = path.resolve(process.argv[2] || path.join(ROOT, '..', 'cc-deploy'));
fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(path.join(ROOT, 'deploy'), out, { recursive: true });
fs.cpSync(path.join(ROOT, 'dist'), path.join(out, 'site'), { recursive: true });
console.log('packed', out, fs.readdirSync(out).join(' '));
