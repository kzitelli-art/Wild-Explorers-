/* ============ RENDERER ============
   ?renderer=img  creatures are rasterised once and shown as bitmaps
   ?renderer=svg  creatures are live inline SVG
   Default is img on touch devices, svg on desktop. If img is smooth on the
   iPad and svg is not, the SVG subtrees were the problem. */
import { SPECIES, art, artCurled } from './data.js';

export const QS = new URLSearchParams(location.search);
export const COARSE = matchMedia('(pointer:coarse)').matches;
export const RENDERER = QS.get('renderer') || (COARSE ? 'img' : 'svg');
export const RASTER = new Map();         // key -> {src,w,h}
// Rasterise above the largest size actually drawn, so bitmaps only ever scale down.
const RASTER_AT = COARSE ? 2.4 : 1.6;

function rasterise(svg) {
  return new Promise(res => {
    const m = svg.match(/width="([\d.]+)"\s+height="([\d.]+)"/);
    if (!m) return res(null);
    const w = +m[1], h = +m[2];
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
    const im = new Image();
    im.onerror = () => { URL.revokeObjectURL(url); res(null); };
    im.onload = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cv = document.createElement('canvas');
      cv.width = Math.ceil(w * dpr); cv.height = Math.ceil(h * dpr);
      const cx = cv.getContext('2d'); cx.scale(dpr, dpr); cx.drawImage(im, 0, 0, w, h);
      URL.revokeObjectURL(url);
      try { res({ src: cv.toDataURL('image/png'), w, h }); } catch (e) { res(null); }
    };
    im.src = url;
  });
}
/* Bitmaps are made a little at a time, never all at once: first the animals
   actually on screen, then the rest of the place he is in, one every few
   frames so play never stutters. Leaving a place drops its bitmaps. */
const queue = [], queued = new Set();
let busy = false, warming = 0;
function pump() {
  if (busy || !queue.length) return;
  busy = true;
  const [key, svg, gen] = queue.shift();
  rasterise(svg).then(r => { if (r && gen === warming) RASTER.set(key, r); })
    .finally(() => { busy = false; queued.delete(key); setTimeout(pump, 60); if (!queue.length) window.dispatchEvent(new Event('cc-raster-ready')); });
}
function want(s, curled, first = false) {
  if (RENDERER !== 'img') return;
  const key = curled ? s.id + ':curl' : s.id;
  if (RASTER.has(key) || queued.has(key)) return;
  queued.add(key);
  const job = [key, curled ? artCurled(s, RASTER_AT) : art(s, RASTER_AT), warming];
  first ? queue.unshift(job) : queue.push(job);
  setTimeout(pump, 0);
}
export function prewarm(habitat) {
  if (RENDERER !== 'img') return;
  warming++; RASTER.clear(); queue.length = 0; queued.clear();
  setTimeout(() => {
    for (const s of SPECIES) {
      if (habitat && ![].concat(habitat).includes(s.habitat)) continue;
      want(s, false); if (s.curledArt) want(s, true);
    }
  }, 1500);
}
/** markup for one creature at a given scale: bitmap if we have one, else SVG */
export function critArt(s, scale, curled) {
  const r = RASTER.get(curled && s.curledArt ? s.id + ':curl' : s.id);
  if (!r) want(s, !!(curled && s.curledArt), true);      // drawn as SVG this time; a bitmap next time
  if (r) { const k = scale / RASTER_AT;
    return `<img class="art" src="${r.src}" width="${(r.w * k).toFixed(1)}" height="${(r.h * k).toFixed(1)}" alt="" draggable="false">`; }
  return curled ? artCurled(s, scale) : art(s, scale);
}

/* ============ ?debug=1 ============
   Frame timings and viewport state, so a bad round can be screenshotted and
   read rather than described. Sits bottom-left and never takes a tap.
   Counters restart each time something is turned over. */
export const DEBUG = QS.get('debug') === '1';
let fr = null, dbgEl = null;
export const dbg = { ptr: 0, info: () => ({}) };
export function perfReset() { fr = { n: 0, sum: 0, worst: 0, slow: 0, bad: 0, t0: performance.now(), pps: 0, prev: 0 }; dbg.ptr = 0; }
export function perf(now) {
  if (!DEBUG) return;
  if (!fr) perfReset();
  const d = now - (fr.prev || now); fr.prev = now;
  if (d > 0 && d < 2000) { fr.n++; fr.sum += d; if (d > fr.worst) fr.worst = d; if (d > 34) fr.slow++; if (d > 100) fr.bad++; }
  if (now - fr.t0 > 500) {
    fr.pps = Math.round(dbg.ptr / ((now - fr.t0) / 1000)); dbg.ptr = 0; fr.t0 = now;
    const vv = window.visualViewport, i = dbg.info();
    dbgEl.textContent = [
      `renderer ${RENDERER}   raster ${RASTER.size}`,
      `fps ${(1000 / (fr.sum / Math.max(1, fr.n))).toFixed(0)}  worst ${fr.worst.toFixed(0)}ms`,
      `>34ms ${fr.slow}   >100ms ${fr.bad}   frames ${fr.n}`,
      `pointer ${fr.pps}/s   creatures ${i.live}`,
      `scale ${(vv ? vv.scale : 1).toFixed(2)}  dpr ${(devicePixelRatio || 1).toFixed(1)}`,
      `layout ${innerWidth}x${innerHeight}  visual ${vv ? Math.round(vv.width) + 'x' + Math.round(vv.height) : '-'}`,
      `stage ${i.stage}  SCALE ${i.scale}`,
      `${matchMedia('(orientation:portrait)').matches ? 'portrait' : 'landscape'}  ${(navigator.userAgent.match(/(?:iPhone|iPad|CPU) OS ([\d_]+)/) || [, '?'])[1].replace(/_/g, '.')}`,
    ].join('\n');
  }
}
export function initDebug() {
  if (!DEBUG) return;
  dbgEl = document.createElement('pre'); dbgEl.id = 'dbg';
  document.body.appendChild(dbgEl);
}
