// Makes tests/fixtures/v3-export.json by running build `e` itself (tag v0-single-file):
// a collection is put in its storage, build `e` loads and normalises it, a photo is
// stored through its own photoPut, and its own exportSave writes the file.
// So the fixture is a real version 3 export, produced by the real version 3 code.
// It stands in for Zayn's own export until Kameron sends one.
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { chromium, ROOT } from './helpers.mjs';

const v0 = path.join(ROOT, 'tests/.v0.html');
fs.writeFileSync(v0, execSync('git show v0-single-file:index.html', { cwd: ROOT, maxBuffer: 1e8 }));
const ids = ['pillbug','sowbug','springtail','slug','snail','worm','millipede','centipede','harvestman','spider','pseudo','bess','stag','borer','click','ground','rove','carrion','woodroach','termite','ant','camel','grub','salamander','hercules','elephantstag','eyedclick','searcher','glowworm'];
const sites = ['log','bark','stone','stump','leaves'];
const found = {}, research = {}, placed = [];
ids.forEach((id, i) => {
  if (i >= 25 && id !== 'hercules') return;                       // four rares never seen
  const state = i % 7 === 6 ? 'spotted' : i % 3 === 0 ? 'caught' : 'studied';
  found[id] = { state, place: state === 'spotted' ? undefined : 'Mercer County Park, NJ', wild: null, physical: null };
  if (state === 'spotted') return;
  const n = 1 + (i * 3) % 6;
  research[id] = { n, sites: sites.slice(0, 1 + i % 3), onsight: i % 2 === 0, best: 10 + i * 3, clean: i % 4 === 0 };
  placed.push({ id, mm: 10 + i * 3, mul: +(0.8 + (i % 5) * 0.1).toFixed(2), x: 60 + (i % 6) * 150 + 0.5, y: 70 + Math.floor(i / 6) * 95,
    rot: (i * 7) % 40 - 20, pinned: i % 4 !== 1, released: i % 5 === 2 });
});
// one fully mastered species, and real-world records on two
research.bess = { n: 6, sites: ['log', 'stump'], onsight: true, best: 44, clean: true };
found.bess.state = 'studied';
found.bess.wild = { date: '2026-08-14', place: 'Loyalhanna Creek, PA', note: 'Under a log by the creek. It squeaked.', photo: true };
found.bess.physical = { date: '2026-08-20', place: 'Home garden', note: '', photo: false };
found.pillbug.wild = { date: '2026-07-04', place: 'Mercer County Park, NJ', note: 'He rolled up in my hand', photo: false };
const raw = { found, placed, research, meta: { version: 3, saved: '2026-09-01T15:00:00.000Z' } };

const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, acceptDownloads: true });
await ctx.route(/^https?:\/\//, r => r.abort());
await ctx.addInitScript(r => { if (!localStorage.getItem('creek-catcher-v2')) localStorage.setItem('creek-catcher-v2', r); }, JSON.stringify(raw));
const page = await ctx.newPage();
await page.goto(pathToFileURL(v0).href, { waitUntil: 'domcontentloaded' });
await page.waitForSelector('.site');
// a tiny real JPEG, stored the way build `e` stores photos
await page.evaluate(async () => {
  const cv = document.createElement('canvas'); cv.width = 24; cv.height = 16;
  const cx = cv.getContext('2d'); cx.fillStyle = '#5a7a3e'; cx.fillRect(0, 0, 24, 16); cx.fillStyle = '#16130f'; cx.fillRect(8, 5, 8, 6);
  await photoPut('bess:wild', cv.toDataURL('image/jpeg', .8));
});
const [dl] = await Promise.all([page.waitForEvent('download'), page.evaluate(() => exportSave())]);
const out = path.join(ROOT, 'tests/fixtures/v3-export.json');
await dl.saveAs(out);
await b.close();
const p = JSON.parse(fs.readFileSync(out, 'utf8'));
p.exported = '2026-09-01T15:00:05.000Z'; p.data.meta.saved = '2026-09-01T15:00:00.000Z';   // stable across regenerations
fs.writeFileSync(out, JSON.stringify(p, null, 2) + '\n');
console.log('v3 fixture:', p.version, Object.keys(p.data.found).length, 'found,', p.data.placed.length, 'placed,', Object.keys(p.photos).length, 'photo,', dl.suggestedFilename(), JSON.stringify(p.summary));
