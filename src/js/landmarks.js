/* ============ LANDMARKS ON THE TRAIL ============
   Real places drawn into a world, each from a region's trail data:
     "landmarks": [{ "kind": "stone-house", "at": [0.2, 0.5] }, ...]
   `at` is in the same 0-1 units as everything else on the trail; `size` is in
   trail pixels. Each kind says how it is drawn (under the paths, over them, or
   standing up like the cabin), where he cannot walk (solid), where nothing
   random should be put (keep), and which trees it brings. Nothing here is
   random from day to day: a building or a meadow stays where it is.

   Also here: the trees with a look of their own (ginkgo, blossom, cypress),
   paths drawn from data, the tidal river with its mudflat, piers and rocks
   to fish from, and the camp houses that are not a cabin or a tent. */

const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const f = n => (+n).toFixed(1);
const pick = (r, a) => a[Math.floor(r() * a.length)];

/* ---------- shapes: where he cannot walk, and where nothing random goes ---------- */
export const rect = (x0, y0, x1, y1) => ({ t: 'rect', x0, y0, x1, y1 });
export const ell = (cx, cy, rx, ry) => ({ t: 'ell', cx, cy, rx, ry });
export function inside(s, x, y, pad = 0) {
  if (!s) return false;
  if (s.t === 'rect') return x > s.x0 - pad && x < s.x1 + pad && y > s.y0 - pad && y < s.y1 + pad;
  return ((x - s.cx) / (s.rx + pad)) ** 2 + ((y - s.cy) / (s.ry + pad)) ** 2 < 1;
}

/** a soft, wobbly closed shape round a centre */
function blob(cx, cy, rx, ry, rnd, n = 16, j = .12) {
  const p = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, k = 1 + (rnd() * 2 - 1) * j; p.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); }
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], m0 = mid(p[n - 1], p[0]);
  let d = `M${f(m0[0])} ${f(m0[1])}`;
  for (let i = 0; i < n; i++) { const m = mid(p[i], p[(i + 1) % n]); d += ` Q${f(p[i][0])} ${f(p[i][1])} ${f(m[0])} ${f(m[1])}`; }
  return d + 'Z';
}
/** a smooth line through points (Catmull-Rom as cubic curves) */
export function smooth(pts) {
  if (pts.length < 2) return '';
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    d += ` C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d;
}
/** points along that smooth line, for keeping trees off it */
export function sample(pts, step = 24) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const n = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t;
      const c = j => .5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3);
      out.push({ x: c(0), y: c(1) }); }
  }
  const l = pts[pts.length - 1]; out.push({ x: l[0], y: l[1] });
  return out;
}

/* ---------- trees with a look of their own ---------- */
const crown = (r, c, hi = 1) => `<circle r="${f(r * .96)}" fill="${c[0]}"/><circle cx="${f(-r * .2)}" cy="${f(-r * .22)}" r="${f(r * .64)}" fill="${c[1]}"/><circle cx="${f(r * .32)}" cy="${f(r * .14)}" r="${f(r * .42)}" fill="${c[1]}" opacity=".75"/><circle cx="${f(-r * .32)}" cy="${f(-r * .38)}" r="${f(r * .26)}" fill="${c[2]}" opacity="${.75 * hi}"/>`;
/** a lumpy canopy edge: the painted map's trees are clusters, not circles */
const lumps = (r, c, n, rnd) => { let s = ''; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + rnd() * .4, d = r * (.62 + rnd() * .12); s += `<circle cx="${f(Math.cos(a) * d)}" cy="${f(Math.sin(a) * d)}" r="${f(r * (.36 + rnd() * .1))}" fill="${c}"/>`; } return s; };
const PARK = [['#4b7a45', '#669a55', '#93bf70'], ['#557f4c', '#73a560', '#a3c97f'], ['#43704a', '#5c8f5c', '#88b67a']];
export const TREE_LOOKS = {
  /* a park tree, in the soft sage greens of the garden's own painted map */
  park: t => { const r = t.r, c = PARK[t.tone % 3], rnd = mulberry(hash('p' + t.x + ',' + t.y));
    return lumps(r, c[0], 9, rnd) + crown(r * .86, c) + lumps(r * .55, c[1], 5, rnd).replace(/fill="[^"]+"/g, `fill="${c[1]}" opacity=".55"`); },
  /* the old ginkgo: fan-shaped leaves, yellow-green, all gold in autumn */
  ginkgo: t => { const r = t.r, rnd = mulberry(hash('g' + t.x)), gold = t.season === 'autumn';
    const C = gold ? ['#c8941e', '#e2b72c', '#f4d460', '#a8780e'] : ['#7f9a32', '#a4b844', '#cfd468', '#667f28'];
    let s = lumps(r, C[0], 11, rnd) + `<circle r="${f(r * .82)}" fill="${C[0]}"/>` + lumps(r * .7, C[1], 8, rnd) + `<circle cx="${f(-r * .18)}" cy="${f(-r * .2)}" r="${f(r * .5)}" fill="${C[1]}"/>`;
    for (let i = 0; i < 46; i++) { const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * r * .92, x = Math.cos(a) * d, y = Math.sin(a) * d, k = r * (.1 + rnd() * .05);   // fan leaves: a wedge with a notch in its wide edge
      s += `<path d="M0 ${f(k)} L${f(-k * .95)} ${f(-k * .35)} Q${f(-k * .6)} ${f(-k * 1.05)} ${f(-k * .08)} ${f(-k * .78)} L0 ${f(-k * .5)} L${f(k * .08)} ${f(-k * .78)} Q${f(k * .6)} ${f(-k * 1.05)} ${f(k * .95)} ${f(-k * .35)}Z" fill="${pick(rnd, [C[1], C[2], C[2], C[3]])}" stroke="${C[3]}" stroke-width="${f(k * .06)}" transform="translate(${f(x)} ${f(y)}) rotate(${(rnd() * 360) | 0})"/>`; }
    return s + `<circle cx="${f(-r * .34)}" cy="${f(-r * .38)}" r="${f(r * .2)}" fill="#fff6b0" opacity=".25"/>`; },
  /* fruit trees in pink blossom (the orchard on the garden's map) */
  blossom: t => { const r = t.r, rnd = mulberry(hash('b' + t.x + ',' + t.y));
    let s = lumps(r, '#d98bb0', 8, rnd) + crown(r * .86, ['#d98bb0', '#eeaacb', '#fbd8e8']);
    for (let i = 0; i < 16; i++) { const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * r * .8; s += `<circle cx="${f(Math.cos(a) * d)}" cy="${f(Math.sin(a) * d)}" r="${f(r * .07)}" fill="${pick(rnd, ['#fff', '#fbe4ef', '#c86a98'])}"/>`; }
    return s; },
  /* bald cypress: soft feathery needles, rust in autumn */
  cypress: t => { const r = t.r, rnd = mulberry(hash('c' + t.x)), au = t.season === 'autumn';
    const C = au ? ['#9a5a30', '#c07a40', '#e0a060'] : ['#4f7a3a', '#6f9a48', '#9cc068'];
    let s = `<circle r="${f(r * .95)}" fill="${C[0]}"/><circle cx="${f(-r * .1)}" cy="${f(-r * .12)}" r="${f(r * .66)}" fill="${C[1]}"/><circle cx="${f(-r * .16)}" cy="${f(-r * .2)}" r="${f(r * .32)}" fill="${C[2]}"/>`;
    for (let i = 0; i < 40; i++) { const a = rnd() * Math.PI * 2, d = r * (.3 + rnd() * .7), x = Math.cos(a) * d, y = Math.sin(a) * d;
      s += `<path d="M${f(x)} ${f(y)} l${f(Math.cos(a) * r * .18)} ${f(Math.sin(a) * r * .18)}" stroke="${pick(rnd, C)}" stroke-width="${f(r * .05)}" stroke-linecap="round"/>`; }
    return s; },
  /* the Franklinia: a small tree with white flowers, yellow in the middle */
  franklinia: t => { const r = t.r, rnd = mulberry(hash('f' + t.x));
    let s = crown(r, ['#3f6e3c', '#55884a', '#7fae62']);
    for (let i = 0; i < 9; i++) { const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * r * .75, x = Math.cos(a) * d, y = Math.sin(a) * d;
      s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * .13)}" fill="#fbfaf2"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r * .05)}" fill="#f2c430"/>`; }
    return s; },
};

/* ---------- small pieces the landmarks share ---------- */
const stones = (x0, y0, w, h, rnd, base = '#6c665b', tones = ['#8f8676', '#a39a88', '#b2a996', '#978e7d', '#857d6e']) => {
  let s = `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="${base}"/>`;
  for (let y = y0; y < y0 + h - 2; y += 8 + rnd() * 3) { let x = x0 - rnd() * 8; const rh = Math.min(8, y0 + h - y);
    while (x < x0 + w) { const sw = 10 + rnd() * 12, xa = Math.max(x0, x), xb = Math.min(x0 + w, x + sw);
      if (xb - xa > 3) s += `<rect x="${f(xa + .8)}" y="${f(y + .8)}" width="${f(xb - xa - 1.6)}" height="${f(rh - 1.6)}" rx="2" fill="${pick(rnd, tones)}"/>`; x += sw; } }
  return s; };
const win = (x, y, w, h, lit = 'lw') => `<rect x="${x - 2}" y="${y - 2}" width="${w + 4}" height="${h + 4}" fill="#e9e2cf"/><rect class="${lit}" x="${x}" y="${y}" width="${w}" height="${h}" fill="#3b4452"/><path d="M${x + w / 2} ${y} V${y + h} M${x} ${y + h / 2} H${x + w}" stroke="#e9e2cf" stroke-width="1.6"/>`;
const shutters = (x, y, w, h, c) => `<rect x="${x - 9}" y="${y - 1}" width="6" height="${h + 2}" fill="${c}"/><rect x="${x + w + 3}" y="${y - 1}" width="6" height="${h + 2}" fill="${c}"/>`;
const ivy = (x, y, rnd, n = 10) => { let s = ''; for (let i = 0; i < n; i++) s += `<circle cx="${f(x + (rnd() - .5) * 22)}" cy="${f(y - rnd() * 40)}" r="${f(3 + rnd() * 4)}" fill="${pick(rnd, ['#3f6a34', '#4f7f3a', '#5f8f44'])}"/>`; return s; };
const tiles = (x0, y0, x1, y1, step, c) => { let s = ''; for (let y = y0 + step; y < y1; y += step) s += `<path d="M${x0} ${y} H${x1}" stroke="${c}" stroke-width="1.4" opacity=".6"/>`; return s; };

/* ---------- the camp houses ---------- */
/** the 1728 stone house: grey schist walls that sparkle, a steep slate roof, chimneys, and the carved columns on its front */
export function stoneHouseSvg() {
  const rnd = mulberry(7);
  const walls = stones(30, 72, 190, 114, rnd);
  const mica = [...Array(18)].map(() => `<circle cx="${f(34 + rnd() * 182)}" cy="${f(76 + rnd() * 106)}" r="1" fill="#fff" opacity=".7"/>`).join('');
  const windows = [[48, 88], [84, 88], [146, 88], [182, 88], [48, 134], [84, 134], [146, 134], [182, 134]].map(([x, y]) => shutters(x, y, 20, 28, '#4a5a4a') + win(x, y, 20, 28)).join('');
  return `<svg width="250" height="200" viewBox="0 0 250 200"><ellipse cx="125" cy="188" rx="118" ry="12" fill="rgba(0,0,0,.3)"/>
  ${walls}${mica}
  <rect x="104" y="72" width="42" height="114" fill="#b5ab97"/>${stones(106, 72, 38, 114, rnd, '#7a7366', ['#b7ad99', '#c2b8a3', '#a99f8b'])}
  <path d="M18 76 L44 20 L206 20 L232 76Z" fill="#4c4a4b" stroke="#232122" stroke-width="3" stroke-linejoin="round"/>${tiles(26, 20, 224, 76, 7, '#363435')}
  <path d="M44 20 H206" stroke="#6a6768" stroke-width="3"/>
  <rect x="98" y="30" width="54" height="34" fill="#5a5859"/><path d="M94 34 L125 18 L156 34Z" fill="#3f3d3e"/>${win(114, 40, 22, 20)}
  <rect x="44" y="0" width="20" height="34" fill="#8f8676" stroke="#3e3a33" stroke-width="2.5"/><rect x="186" y="0" width="20" height="34" fill="#8f8676" stroke="#3e3a33" stroke-width="2.5"/>
  <rect x="41" y="0" width="26" height="5" fill="#6c665b"/><rect x="183" y="0" width="26" height="5" fill="#6c665b"/>
  ${windows}
  ${[110, 140].map(x => `<rect x="${x - 4}" y="80" width="8" height="104" fill="#e6dfcc" stroke="#9a917e" stroke-width="1"/><path d="M${x - 8} 82 q4 -6 8 -2 q4 -4 8 2" fill="none" stroke="#9a917e" stroke-width="2"/><rect x="${x - 6}" y="180" width="12" height="6" fill="#cfc6b0"/>`).join('')}
  ${win(116, 86, 18, 26)}
  <path d="M114 186 V152 Q125 140 136 152 V186Z" fill="#4a3324" stroke="#2a1c12" stroke-width="2"/><path d="M118 152 Q125 145 132 152" fill="none" stroke="#e9e2cf" stroke-width="2"/><circle cx="131" cy="170" r="1.6" fill="#e0b23c"/>
  <rect x="106" y="185" width="38" height="5" fill="#8f8676"/>
  <rect x="30" y="72" width="190" height="114" fill="none" stroke="#3e3a33" stroke-width="3"/>
  ${ivy(36, 184, rnd, 14)}${ivy(214, 184, rnd, 10)}
  </svg>`;
}
/* the camps a world can have: the picture, where its door is, and whether he walks round it */
export const CAMP_KINDS = {
  'stone-house': { svg: stoneHouseSvg, fire: false, solid: c => rect(c.x - 94, c.y - 44, c.x + 94, c.y + 20) },
};

/* ---------- standing buildings (anchored at the middle of their base) ---------- */
const stand = (w, h, body) => `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
const BUILDINGS = {
  /* the stone stables (the Welcome Center), red tile roof, dovecote on top */
  stables: L => { const rnd = mulberry(11);
    return stand(300, 160, `<ellipse cx="150" cy="150" rx="146" ry="10" fill="rgba(0,0,0,.28)"/>
     ${stones(16, 70, 268, 80, rnd, '#7a7062', ['#b8ab92', '#c6b9a0', '#a99c84', '#beb198'])}
     <path d="M6 74 L36 34 L264 34 L294 74Z" fill="#b5583a" stroke="#5e2a1a" stroke-width="3" stroke-linejoin="round"/>${tiles(14, 34, 286, 74, 6, '#8a3e26')}
     ${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M${46 + i * 30} 36 V72" stroke="#c96a48" stroke-width="2" opacity=".5"/>`).join('')}
     <rect x="136" y="6" width="28" height="30" fill="#efe9dc" stroke="#5e5446" stroke-width="2"/><path d="M130 8 L150 -6 L170 8Z" fill="#b5583a" stroke="#5e2a1a" stroke-width="2"/><circle cx="150" cy="22" r="5" fill="#3b3328"/>
     ${[40, 228].map(x => `<path d="M${x} 150 V112 Q${x + 18} 94 ${x + 36} 112 V150Z" fill="#355a44" stroke="#1f3428" stroke-width="2.5"/><path d="M${x + 18} 104 V150" stroke="#1f3428" stroke-width="2"/>`).join('')}
     ${[96, 130, 160, 194].map(x => win(x, 96, 16, 22)).join('')}
     <rect x="16" y="70" width="268" height="80" fill="none" stroke="#4a4236" stroke-width="3"/>`); },
  /* the community boathouse on the river, kayaks on the rack */
  boathouse: L => stand(190, 150, `<ellipse cx="95" cy="142" rx="90" ry="9" fill="rgba(0,0,0,.28)"/>
     <rect x="20" y="62" width="150" height="80" fill="#5f6f7a" stroke="#27313a" stroke-width="3"/>${[74, 86, 98, 110, 122, 134].map(y => `<path d="M20 ${y} H170" stroke="#4b5963" stroke-width="2"/>`).join('')}
     <path d="M8 66 L95 14 L182 66Z" fill="#3a3f45" stroke="#1d2024" stroke-width="3" stroke-linejoin="round"/>
     <rect x="64" y="86" width="62" height="56" fill="#2a2f35"/><path d="M64 86 H126" stroke="#d8d2c2" stroke-width="3"/>
     ${[['#e0402a', 0], ['#f2c230', 9], ['#2a8ad8', 18]].map(([c, d]) => `<path d="M${132 + d} 140 Q${128 + d} 102 ${137 + d} 70 Q${146 + d} 102 ${142 + d} 140Z" fill="${c}" stroke="rgba(0,0,0,.35)" stroke-width="1.5"/>`).join('')}
     ${win(30, 84, 22, 20)}`),
  /* a glasshouse */
  greenhouse: L => stand(150, 110, `<ellipse cx="75" cy="102" rx="72" ry="8" fill="rgba(0,0,0,.25)"/>
     <rect x="12" y="50" width="126" height="50" fill="#bfe0e0" stroke="#f4f4ee" stroke-width="3"/><path d="M6 54 L40 18 L110 18 L144 54Z" fill="#d4eeec" stroke="#f4f4ee" stroke-width="3" stroke-linejoin="round"/>
     ${[30, 48, 66, 84, 102, 120].map(x => `<path d="M${x} 50 V100 M${x} 50 L${x + (x - 75) * .25} 18" stroke="#f4f4ee" stroke-width="2"/>`).join('')}<path d="M12 74 H138" stroke="#f4f4ee" stroke-width="2"/>
     ${[[24, 92], [56, 90], [92, 92], [124, 90]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#5f9a4a" opacity=".8"/>`).join('')}
     <rect x="12" y="50" width="126" height="50" fill="none" stroke="#8a9a98" stroke-width="1.5"/>`),
  /* a farm tool shed */
  shed: L => stand(90, 80, `<ellipse cx="45" cy="74" rx="42" ry="6" fill="rgba(0,0,0,.25)"/>
     <rect x="12" y="34" width="66" height="40" fill="#8a5a36" stroke="#3b2414" stroke-width="2.5"/>${[22, 32, 42, 52, 62].map(x => `<path d="M${x} 34 V74" stroke="#6e4528" stroke-width="1.5"/>`).join('')}
     <path d="M4 38 L45 10 L86 38Z" fill="#6a7a5a" stroke="#2f3626" stroke-width="2.5" stroke-linejoin="round"/><rect x="36" y="48" width="18" height="26" fill="#3b2414"/>`),
  /* ten white beehives on their stands, bees about them */
  hives: L => { const n = L.n || 10, per = Math.ceil(n / 2), w = per * 34 + 30;
    const hive = (x, y) => `<rect x="${x - 2}" y="${y + 26}" width="28" height="5" fill="#5e4a36"/><rect x="${x}" y="${y + 30}" width="4" height="8" fill="#4a3826"/><rect x="${x + 20}" y="${y + 30}" width="4" height="8" fill="#4a3826"/>
      <rect x="${x}" y="${y + 6}" width="24" height="20" fill="#f6f3ea" stroke="#8a8474" stroke-width="1.6"/><path d="M${x} ${y + 16} H${x + 24}" stroke="#c9c3b2" stroke-width="1.4"/>
      <rect x="${x - 2}" y="${y}" width="28" height="7" rx="1" fill="#dcd6c4" stroke="#8a8474" stroke-width="1.6"/><rect x="${x + 8}" y="${y + 22}" width="8" height="3" fill="#3a3022"/>`;
    let s = '';
    for (let r = 0; r < 2; r++) for (let i = 0; i < per && r * per + i < n; i++) s += hive(16 + i * 34 + r * 16, 8 + r * 26);
    const bees = [...Array(9)].map((_, i) => `<circle class="tbee" cx="${20 + (i * 37) % (w - 30)}" cy="${6 + (i * 13) % 24}" r="2.2" fill="#f2c230" stroke="#3a2a10" stroke-width=".8" style="animation-delay:-${(i * .37).toFixed(2)}s"/>`).join('');
    return stand(w, 82, `<ellipse cx="${w / 2}" cy="74" rx="${w / 2 - 4}" ry="8" fill="rgba(0,0,0,.22)"/>${s}${bees}`); },
};
const bsize = { stables: [300, 160], boathouse: [190, 150], greenhouse: [150, 110], shed: [90, 80] };

/* ---------- ground pieces ---------- */
/** the meadow: tall gold-green grasses and wildflowers */
function meadowSvg(L) {
  const { x, y, w, h, rnd } = L, d = blob(x, y, w / 2, h / 2, rnd, 18, .14), id = 'mdw' + L.i;
  let s = `<defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs><path d="${d}" fill="#b4ae5a" stroke="#8a9a48" stroke-width="10" stroke-opacity=".5"/><g clip-path="url(#${id})">`;
  for (let i = 0; i < 10; i++) s += `<ellipse cx="${f(x + (rnd() - .5) * w)}" cy="${f(y + (rnd() - .5) * h)}" rx="${f(w * (.12 + rnd() * .14))}" ry="${f(h * (.08 + rnd() * .1))}" fill="${pick(rnd, ['#c7b866', '#a3aa52', '#bfa85a', '#9fb058'])}" opacity=".7"/>`;
  const n = Math.round(w * h / 1300);
  for (let i = 0; i < n; i++) { const px = x + (rnd() - .5) * w, py = y + (rnd() - .5) * h, l = 14 + rnd() * 18, c = pick(rnd, ['#8a9440', '#c9b868', '#a8a44a', '#d6c27a', '#7f8c3a']);
    s += `<path d="M${f(px)} ${f(py)} q${f((rnd() - .5) * 8)} ${f(-l / 2)} ${f((rnd() - .5) * 14)} ${f(-l)} M${f(px)} ${f(py)} q${f(rnd() * 8)} ${f(-l / 3)} ${f(6 + rnd() * 8)} ${f(-l * .7)}" stroke="${c}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`; }
  for (let i = 0; i < n / 3; i++) s += `<circle cx="${f(x + (rnd() - .5) * w)}" cy="${f(y + (rnd() - .5) * h)}" r="${f(2.4 + rnd() * 2.2)}" fill="${pick(rnd, ['#a77bc0', '#e8c43a', '#f4f0e8', '#e8883a', '#c46aa0', '#e8c43a'])}"/>`;
  return s + '</g>';
}
/** the formal garden: gravel paths in a grid, beds of flowers and herbs, low hedges */
function gardenSvg(L) {
  const { x, y, w, h, rnd } = L, cols = L.cols || 4, rows = L.rows || 3, g = 18, x0 = x - w / 2, y0 = y - h / 2;
  const bw = (w - g * (cols + 1)) / cols, bh = (h - g * (rows + 1)) / rows;
  let s = `<rect x="${f(x0 - 8)}" y="${f(y0 - 8)}" width="${f(w + 16)}" height="${f(h + 16)}" rx="10" fill="#3f6a3a"/><rect x="${f(x0)}" y="${f(y0)}" width="${f(w)}" height="${f(h)}" rx="6" fill="#ddd2b2"/>`;
  for (let i = 0; i < 160; i++) s += `<circle cx="${f(x0 + rnd() * w)}" cy="${f(y0 + rnd() * h)}" r="1.4" fill="#b9ab88"/>`;
  L.beds = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const bx = x0 + g + c * (bw + g), by = y0 + g + r * (bh + g), kind = (L.beds.length * 7 + 3) % 5;
    L.beds.push({ x: bx + bw / 2, y: by + bh / 2, kind });
    if (kind === 0 || kind === 3) {                                   // flowers in rows
      s += `<rect x="${f(bx)}" y="${f(by)}" width="${f(bw)}" height="${f(bh)}" rx="5" fill="#6b5236"/>`;
      const cs = kind ? ['#e8c43a', '#f4f0e8', '#c46aa0'] : ['#a77bc0', '#e8883a', '#f2d24a'];
      for (let yy = by + 9; yy < by + bh - 5; yy += 12) for (let xx = bx + 8; xx < bx + bw - 5; xx += 11) s += `<circle cx="${f(xx + (rnd() - .5) * 3)}" cy="${f(yy)}" r="4.4" fill="#4f7f3a"/><circle cx="${f(xx + (rnd() - .5) * 3)}" cy="${f(yy - 2)}" r="2.6" fill="${cs[((xx + yy) / 11 | 0) % 3]}"/>`;
    } else if (kind === 1) {                                          // the kitchen garden: rows of greens
      s += `<rect x="${f(bx)}" y="${f(by)}" width="${f(bw)}" height="${f(bh)}" rx="5" fill="#5e4630"/>`;
      for (let yy = by + 10; yy < by + bh - 4; yy += 14) for (let xx = bx + 9; xx < bx + bw - 6; xx += 13) s += `<circle cx="${f(xx)}" cy="${f(yy)}" r="${f(4.5 + rnd() * 2)}" fill="${pick(rnd, ['#6f9a48', '#8ab45a', '#5a8a3a'])}"/>`;
    } else {                                                          // lawn with a hedge round it
      s += `<rect x="${f(bx)}" y="${f(by)}" width="${f(bw)}" height="${f(bh)}" rx="6" fill="#3f6a3a"/><rect x="${f(bx + 7)}" y="${f(by + 7)}" width="${f(bw - 14)}" height="${f(bh - 14)}" rx="4" fill="#86b05a"/>`;
      for (let i = 0; i < 14; i++) s += `<path d="M${f(bx + 10 + rnd() * (bw - 20))} ${f(by + 12 + rnd() * (bh - 22))} l-2 -6 M${f(bx + 10 + rnd() * (bw - 20))} ${f(by + 12 + rnd() * (bh - 22))} l2 -6" stroke="#6f9a48" stroke-width="2" stroke-linecap="round"/>`;
    }
  }
  if (L.circle) { const cx = x0 - L.circle, cy = y, R = L.circle * .8;           // the round flower garden by the house
    s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R + 8)}" fill="#3f6a3a"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R)}" fill="#ddd2b2"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R * .72)}" fill="#6b5236"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R * .28)}" fill="#ddd2b2"/>`;
    for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, rr = R * (.4 + (i % 3) * .1); s += `<circle cx="${f(cx + Math.cos(a) * rr)}" cy="${f(cy + Math.sin(a) * rr)}" r="4" fill="${['#c46aa0', '#f4f0e8', '#e8c43a'][i % 3]}"/>`; }
    s += `<path d="M${f(cx + R)} ${f(cy)} H${f(x0)}" stroke="#ddd2b2" stroke-width="${g}"/>`; }
  return s;
}
/** a farm field: striped crop rows, laid at a slant like the farm on the garden's map */
function farmSvg(L) {
  const { x, y, w, h, rnd } = L, id = 'frm' + L.i, a = L.tilt == null ? -18 : L.tilt;
  let s = `<defs><clipPath id="${id}"><rect x="${f(x - w / 2)}" y="${f(y - h / 2)}" width="${f(w)}" height="${f(h)}" rx="10"/></clipPath></defs>
   <rect x="${f(x - w / 2 - 8)}" y="${f(y - h / 2 - 8)}" width="${f(w + 16)}" height="${f(h + 16)}" rx="14" fill="#7a6a48"/><g clip-path="url(#${id})"><rect x="${f(x - w / 2)}" y="${f(y - h / 2)}" width="${f(w)}" height="${f(h)}" fill="#7a5a3a"/>
   <g transform="rotate(${a} ${f(x)} ${f(y)})">`;
  const R = Math.hypot(w, h) / 2 + 20, plots = ['#5f8a3a', '#86ac4c', '#a68a5a', '#6f9a40', '#9ab85a', '#c9a84a'];
  for (let yy = y - R, i = 0; yy < y + R; yy += 26, i++) {
    const c = plots[(i * 5 + 2) % plots.length];
    s += `<rect x="${f(x - R)}" y="${f(yy)}" width="${f(2 * R)}" height="20" fill="${c}"/>`;
    if (c !== '#a68a5a' && c !== '#c9a84a') for (let xx = x - R + 8; xx < x + R; xx += 14) s += `<circle cx="${f(xx)}" cy="${f(yy + 10)}" r="${f(4 + rnd() * 2)}" fill="${c === '#5f8a3a' ? '#7fae52' : '#4f7a30'}"/>`;
    else if (c === '#c9a84a') for (let xx = x - R + 8; xx < x + R; xx += 12) s += `<circle cx="${f(xx)}" cy="${f(yy + 10)}" r="3.4" fill="#e8883a"/>`;
  }
  return s + '</g></g>';
}
/** tidal marsh: blue-green reeds, muddy channels the tide fills, spatterdock and pink marsh mallow */
function marshSvg(L) {
  const { x, y, w, h, rnd } = L, d = blob(x, y, w / 2, h / 2, rnd, 16, .16), id = 'msh' + L.i;
  let s = `<defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs><path d="${d}" fill="#6f9a86" stroke="#4f7a68" stroke-width="12" stroke-opacity=".45"/><g clip-path="url(#${id})">`;
  for (let i = 0; i < 8; i++) s += `<ellipse cx="${f(x + (rnd() - .5) * w)}" cy="${f(y + (rnd() - .5) * h)}" rx="${f(w * (.1 + rnd() * .12))}" ry="${f(h * (.08 + rnd() * .1))}" fill="${pick(rnd, ['#82a890', '#5f8a78', '#8fae7c'])}" opacity=".7"/>`;
  // tidal creeks: small ones start inland and join, getting wider, at one mouth on the river side
  const mouth = [x + w * .56, y + (rnd() - .5) * h * .2], nc = L.channels == null ? 3 : L.channels;
  for (let c = 0; c < nc; c++) {
    const sy = y - h * .4 + (c + .5) / nc * h * .8 + (rnd() - .5) * h * .1, sx = x - w * (.2 + rnd() * .25), pts = [];
    for (let k = 0; k <= 6; k++) { const t = k / 6, e = t * t; pts.push([sx + (mouth[0] - sx) * t, sy + (mouth[1] - sy) * e + (k && k < 6 ? (rnd() - .5) * h * .12 : 0)]); }
    const p = smooth(pts), wd = 10 + c * 3;
    s += `<path d="${p}" fill="none" stroke="#6a5a40" stroke-width="${wd + 12}" stroke-linecap="round"/><path d="${p}" fill="none" stroke="#5b8a94" stroke-width="${wd}" stroke-linecap="round"/><path d="${p}" fill="none" stroke="#a8ccd0" stroke-width="2.4" stroke-dasharray="8 18" opacity=".55"/>`;
  }
  s += `<path d="M${f(mouth[0] - w * .12)} ${f(mouth[1])} L${f(mouth[0] + 60)} ${f(mouth[1])}" stroke="#6a5a40" stroke-width="40" stroke-linecap="round"/><path d="M${f(mouth[0] - w * .12)} ${f(mouth[1])} L${f(mouth[0] + 60)} ${f(mouth[1])}" stroke="#5b8a94" stroke-width="26" stroke-linecap="round"/>`;
  const n = Math.round(w * h / 1100);
  for (let i = 0; i < n; i++) { const px = x + (rnd() - .5) * w, py = y + (rnd() - .5) * h, l = 16 + rnd() * 18, c = pick(rnd, ['#4f7a62', '#8ab08a', '#a9b878', '#5f8a6a', '#3f6a54']);
    s += `<path d="M${f(px)} ${f(py)} l${f((rnd() - .5) * 6)} ${f(-l)} M${f(px)} ${f(py)} l${f(-3 - rnd() * 5)} ${f(-l * .8)} M${f(px)} ${f(py)} l${f(3 + rnd() * 5)} ${f(-l * .75)}" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/>`; }
  for (let i = 0; i < n / 14; i++) { const px = x + (rnd() - .5) * w, py = y + (rnd() - .5) * h;
    s += rnd() < .55 ? `<ellipse cx="${f(px)}" cy="${f(py)}" rx="9" ry="7" fill="#8aa84a"/><path d="M${f(px)} ${f(py)} l8 -3" stroke="#6f8a3a" stroke-width="1.5"/><circle cx="${f(px + 2)}" cy="${f(py - 2)}" r="3.4" fill="#f2d23a"/>`
      : `<circle cx="${f(px)}" cy="${f(py)}" r="6" fill="#f2a6c4"/><circle cx="${f(px)}" cy="${f(py)}" r="2" fill="#a8305a"/>`; }
  return s + '</g>';
}
/** a small garden pond: stones round the edge, lily pads, a lotus or two */
function pondSvg(L) {
  const { x, y, w, h, rnd } = L, rx = w / 2, ry = h / 2;
  let s = `<ellipse cx="${x}" cy="${y + 6}" rx="${rx + 14}" ry="${ry + 12}" fill="#6a5a3a" opacity=".55"/>`;
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; s += `<ellipse cx="${f(x + Math.cos(a) * (rx + 6))}" cy="${f(y + Math.sin(a) * (ry + 5))}" rx="${f(8 + rnd() * 4)}" ry="${f(6 + rnd() * 3)}" fill="${pick(rnd, ['#9a958a', '#857f74', '#aaa496'])}"/>`; }
  s += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#3f7f8c"/><ellipse cx="${f(x - rx * .15)}" cy="${f(y - ry * .2)}" rx="${f(rx * .7)}" ry="${f(ry * .55)}" fill="#5aa3ad" opacity=".7"/>`;
  for (let i = 0; i < 8; i++) { const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * .7, px = x + Math.cos(a) * rx * d, py = y + Math.sin(a) * ry * d, r = 8 + rnd() * 6;
    s += `<path d="M${f(px)} ${f(py)} L${f(px + r)} ${f(py - 2)} A${f(r)} ${f(r)} 0 1 1 ${f(px + r)} ${f(py + 2)}Z" fill="${pick(rnd, ['#4f8a3c', '#5f9a48', '#3f7a34'])}"/>`;
    if (i % 3 === 0) s += `<circle cx="${f(px - 2)}" cy="${f(py - 2)}" r="4.5" fill="#f8c8dc"/><circle cx="${f(px - 2)}" cy="${f(py - 2)}" r="1.8" fill="#f2d23a"/>`; }
  return s + `<ellipse cx="${f(x - rx * .4)}" cy="${f(y - ry * .45)}" rx="${f(rx * .2)}" ry="${f(ry * .08)}" fill="#e8f6f4" opacity=".5"/>`;
}
/** the round boardwalk through wet ground, with its eight-sided lookout */
function boardwalkSvg(L) {
  const { x, y, w, rnd } = L, r = w / 2, side = L.lookout || 'east', a = { east: 0, south: 90, west: 180, north: 270 }[side] * Math.PI / 180;
  let s = `<ellipse cx="${x}" cy="${y}" rx="${f(r + 40)}" ry="${f(r + 32)}" fill="#6f8a64" opacity=".85"/><ellipse cx="${x}" cy="${y}" rx="${f(r - 14)}" ry="${f(r - 16)}" fill="#5e7a5a"/>`;
  for (let i = 0; i < 6; i++) s += `<ellipse cx="${f(x + (rnd() - .5) * r)}" cy="${f(y + (rnd() - .5) * r)}" rx="${f(14 + rnd() * 18)}" ry="${f(8 + rnd() * 10)}" fill="#4f6f62" opacity=".8"/>`;
  for (let i = 0; i < 60; i++) { const aa = rnd() * Math.PI * 2, d = rnd() * (r + 36), px = x + Math.cos(aa) * d, py = y + Math.sin(aa) * d * .9;
    s += `<path d="M${f(px)} ${f(py)} l-2 -12 M${f(px)} ${f(py)} l3 -10" stroke="${pick(rnd, ['#8ab08a', '#4f7a62', '#a9b878'])}" stroke-width="2" stroke-linecap="round"/>`; }
  for (let i = 0; i < 10; i++) { const aa = rnd() * Math.PI * 2, d = rnd() * (r - 30); s += `<path d="M${f(x + Math.cos(aa) * d - 4)} ${f(y + Math.sin(aa) * d + 4)} l4 -9 l4 9Z" fill="#7a5a3a"/>`; }   // cypress knees
  const ox = x + Math.cos(a) * r, oy = y + Math.sin(a) * r, oct = [...Array(8)].map((_, i) => { const t = i / 8 * Math.PI * 2 + Math.PI / 8; return `${f(ox + Math.cos(t) * 40)} ${f(oy + Math.sin(t) * 40)}`; }).join(' L');
  s += `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#3b2a18" stroke-width="32" opacity=".35" transform="translate(4 6)"/>
   <circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#9a7048" stroke-width="28"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#6a4a2c" stroke-width="28" stroke-dasharray="2 9"/>
   <circle cx="${x}" cy="${y}" r="${r + 14}" fill="none" stroke="#5e4126" stroke-width="3"/><circle cx="${x}" cy="${y}" r="${r - 14}" fill="none" stroke="#5e4126" stroke-width="3"/>
   <path d="M${oct}Z" fill="#9a7048" stroke="#5e4126" stroke-width="4"/>`;
  for (let k = -36; k <= 36; k += 9) s += `<path d="M${f(ox - 36)} ${f(oy + k)} H${f(ox + 36)}" stroke="#6a4a2c" stroke-width="1.6" opacity=".55" clip-path="none"/>`;
  return s;
}
/** a city skyline far across the water, standing up like the cabin does; its windows light up at dusk */
function skylineSvg(L) {
  const { x, y, rnd } = L, k = L.scale || 1;
  /* left to right as seen from the river: Cira Centre, Comcast Technology Center (the tallest, with its open top),
     Comcast Center, One and Two Liberty Place (the spires), Mellon Center, and smaller towers between */
  const B = [[-.9, 26, 100, 'flat'], [-.66, 22, 150, 'cut'], [-.44, 30, 270, 'ctc'], [-.18, 28, 236, 'taper'], [.06, 18, 120, 'flat'], [.2, 26, 222, 'spire'], [.42, 20, 176, 'spire'], [.6, 26, 168, 'pyramid'], [.82, 22, 110, 'flat'], [.98, 18, 82, 'flat']];
  let s = '';
  for (const [dx, bw0, bh0, top] of B) { const bw = bw0 * k, bh = bh0 * k, bx = x + dx * 110 * k - bw / 2, by = y - bh, c = rnd() < .5 ? '#93a6b8' : '#8a9db0';
    let roof = '';
    if (top === 'spire') roof = `<path d="M${f(bx)} ${f(by)} L${f(bx + bw * .15)} ${f(by - bh * .08)} L${f(bx + bw * .3)} ${f(by - bh * .14)} L${f(bx + bw / 2)} ${f(by - bh * .3)} L${f(bx + bw * .7)} ${f(by - bh * .14)} L${f(bx + bw * .85)} ${f(by - bh * .08)} L${f(bx + bw)} ${f(by)}Z" fill="${c}"/>`;
    else if (top === 'taper') roof = `<path d="M${f(bx)} ${f(by)} L${f(bx + bw * .5)} ${f(by - bh * .12)} L${f(bx + bw)} ${f(by)}Z" fill="${c}"/>`;
    else if (top === 'pyramid') roof = `<path d="M${f(bx + bw * .1)} ${f(by)} L${f(bx + bw * .5)} ${f(by - bh * .1)} L${f(bx + bw * .9)} ${f(by)}Z" fill="${c}"/>`;
    else if (top === 'cut') roof = `<path d="M${f(bx)} ${f(by)} L${f(bx + bw)} ${f(by - bh * .1)} L${f(bx + bw)} ${f(by)}Z" fill="${c}"/>`;
    else if (top === 'ctc') roof = `<rect x="${f(bx)}" y="${f(by - bh * .06)}" width="${f(bw)}" height="${f(bh * .06)}" fill="none" stroke="${c}" stroke-width="${f(3 * k)}"/>`;
    s += `${roof}<rect x="${f(bx)}" y="${f(by)}" width="${f(bw)}" height="${f(bh)}" fill="${c}"/><rect x="${f(bx + bw * .62)}" y="${f(by)}" width="${f(bw * .38)}" height="${f(bh)}" fill="#7b8ea2"/>`;
    for (let wy = by + 8 * k; wy < y - 6; wy += 9 * k) for (let wx = bx + 4 * k; wx < bx + bw - 4 * k; wx += 7 * k) if (rnd() < .5) s += `<rect class="tcity" x="${f(wx)}" y="${f(wy)}" width="${f(2.6 * k)}" height="${f(3.2 * k)}" fill="#c8d6e2"/>`;
  }
  return `<g class="tskyline" opacity=".92">${s}</g>`;
}

/** the old cider mill: a broad low shelf of schist sloping to the river, with a round trench cut into it
    around a flat stone middle (a wooden wheel was rolled round it to crush apples). Spring bluebells and
    yellow woodland poppies round its edge; a faint ghost of the wheel rolls round while he sits there. */
function ciderMillSvg(L) {
  const { x, y, w, h, rnd } = L, rx = w / 2, ry = h / 2, { cx, cy, r } = L.ring, rr = r, sea = L.season || 'spring';
  let s = `<ellipse cx="${f(x + 8)}" cy="${f(y + 12)}" rx="${f(rx)}" ry="${f(ry)}" fill="rgba(0,0,0,.28)"/>`;
  // the outcrop: darker and wetter toward the water (east), lighter where it rises from the bank
  s += `<path d="${blob(x, y, rx, ry, rnd, 14, .1)}" fill="#6f6c64" stroke="#3e3b35" stroke-width="3"/>`;
  s += `<path d="${blob(x + rx * .28, y + ry * .05, rx * .62, ry * .78, rnd, 12, .12)}" fill="#5f5c55" opacity=".8"/>`;
  s += `<path d="${blob(x - rx * .2, y - ry * .08, rx * .72, ry * .74, rnd, 12, .1)}" fill="#8d8a80"/>`;
  s += `<path d="${blob(x - rx * .32, y - ry * .22, rx * .42, ry * .4, rnd, 10, .12)}" fill="#a29e93" opacity=".8"/>`;
  for (let i = 0; i < 9; i++) { const yy = y - ry * .7 + i * ry * .17, x0 = x - rx * .8 + rnd() * 20;     // the schist's layers, running down to the water
    s += `<path d="M${f(x0)} ${f(yy)} q${f(rx * .5)} ${f(-8 + rnd() * 6)} ${f(rx * 1.3)} ${f(10 + rnd() * 8)}" stroke="#5a574f" stroke-width="1.6" fill="none" opacity=".45"/>`; }
  for (let i = 0; i < 34; i++) { const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * .9;
    s += `<circle cx="${f(x + Math.cos(a) * rx * d)}" cy="${f(y + Math.sin(a) * ry * d)}" r="${f(.9 + rnd() * .8)}" fill="#fbfbf4" opacity="${f(.5 + rnd() * .5)}"/>`; }   // mica glints
  // the ring: a smooth rim to sit on, the trench, the flat stone in the middle
  s += `<circle cx="${f(cx)}" cy="${f(cy + 4)}" r="${f(rr + 16)}" fill="rgba(0,0,0,.18)"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(rr + 16)}" fill="#b2ada1"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(rr + 16)}" fill="none" stroke="#7a766c" stroke-width="2"/>`;
  s += `<path d="M${f(cx - rr - 12)} ${f(cy - 6)} A${f(rr + 12)} ${f(rr + 12)} 0 0 1 ${f(cx + rr * .5)} ${f(cy - rr - 9)}" stroke="#d2cdc0" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>`;
  s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(rr)}" fill="none" stroke="#3f3c36" stroke-width="${f(rr * .38)}"/>`;
  s += `<circle cx="${f(cx)}" cy="${f(cy + 2)}" r="${f(rr)}" fill="none" stroke="#2f2c28" stroke-width="${f(rr * .2)}" opacity=".7"/>`;
  s += `<path d="M${f(cx - rr * .82)} ${f(cy + rr * .62)} A${f(rr * 1.02)} ${f(rr * 1.02)} 0 0 0 ${f(cx + rr * .82)} ${f(cy + rr * .62)}" stroke="#6a665e" stroke-width="2.5" fill="none" opacity=".8"/>`;
  s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(rr * .78)}" fill="#a6a296"/><circle cx="${f(cx - rr * .15)}" cy="${f(cy - rr * .18)}" r="${f(rr * .48)}" fill="#bab5a9" opacity=".8"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(rr * .78)}" fill="none" stroke="#6f6b62" stroke-width="2"/>`;
  s += `<rect x="${f(cx - 5)}" y="${f(cy - 5)}" width="10" height="10" rx="2" fill="#5a564e" opacity=".75"/>`;       // the socket where the wheel's post stood
  // the ghost of the wheel: shown (faintly, rolling round) only while he sits here
  s += `<g class="tghost" style="transform-origin:${f(cx)}px ${f(cy)}px"><path d="M${f(cx)} ${f(cy)} L${f(cx + rr)} ${f(cy)}" stroke="#d9c49a" stroke-width="5" stroke-linecap="round"/><rect x="${f(cx + rr - 7)}" y="${f(cy - 22)}" width="14" height="44" rx="6" fill="#c8a46a" stroke="#7a5a34" stroke-width="2"/><circle cx="${f(cx)}" cy="${f(cy)}" r="6" fill="#c8a46a"/></g>`;
  // wildflowers round the landward edge (the park names bluebells, woodland poppy and passionflower here)
  const n = sea === 'winter' ? 4 : sea === 'autumn' ? 8 : 22;
  for (let i = 0; i < n; i++) { const a = Math.PI * (.45 + rnd() * 1.1), d = 1.02 + rnd() * .14, px = x + Math.cos(a) * rx * d, py = y + Math.sin(a) * ry * d, k = rnd();
    if (sea === 'winter' || sea === 'autumn' && k < .6) s += `<path d="M${f(px)} ${f(py)} l-4 -3 l4 -4 l4 4Z" fill="${pick(rnd, ['#9a6a3a', '#b8843a'])}" opacity=".8"/>`;
    else if (k < .5 && sea === 'spring') s += `<path d="M${f(px)} ${f(py + 6)} q-1 -8 2 -14" stroke="#4f7a3a" stroke-width="1.6" fill="none"/>${[0, 1, 2].map(j => `<ellipse cx="${f(px + 2 + j * 2.6)}" cy="${f(py - 8 + j * 4)}" rx="2.6" ry="3.4" fill="#6f84d8"/>`).join('')}`;
    else if (k < .82 || sea !== 'summer') s += `${[0, 90, 180, 270].map(t => `<ellipse cx="${f(px)}" cy="${f(py - 4)}" rx="2.8" ry="4.2" fill="#f2c230" transform="rotate(${t} ${f(px)} ${f(py)})"/>`).join('')}<circle cx="${f(px)}" cy="${f(py)}" r="1.8" fill="#c8862a"/>`;
    else s += `${[...Array(8)].map((_, t) => `<ellipse cx="${f(px)}" cy="${f(py - 5)}" rx="1.6" ry="5" fill="#eae2f4" transform="rotate(${t * 45} ${f(px)} ${f(py)})"/>`).join('')}<circle cx="${f(px)}" cy="${f(py)}" r="3" fill="#7a4aa8"/>`; }
  return s;
}

/* ---------- the kinds ---------- */
/* layer: 'under' is drawn before the paths (fields), 'over' after them (water, boardwalk), 'stand' stands up.
   solid(L): where he cannot walk. keep(L): where no random log, tree or flower is put. */
export const KINDS = {
  meadow: { layer: 'under', size: [600, 900], draw: meadowSvg, keep: () => null,
    trees: L => (L.trees || []).map(([tx, ty], i) => ({ x: L.x + tx * L.w / 2, y: L.y + ty * L.h / 2, r: 66 + (i % 3) * 10, tone: i % 3, look: 'park' })) },
  garden: { layer: 'under', size: [520, 420], draw: gardenSvg, keep: L => rect(L.x - L.w / 2 - (L.circle || 0) * 1.9, L.y - L.h / 2, L.x + L.w / 2, L.y + L.h / 2),
    trees: L => (L.trees || []).map(([tx, ty, look, r]) => ({ x: L.x + tx * L.w / 2, y: L.y + ty * L.h / 2, r: r || 46, tone: 0, look: look || 'franklinia' })) },
  farm: { layer: 'under', size: [440, 280], draw: farmSvg, keep: () => null },
  marsh: { layer: 'under', size: [500, 380], draw: marshSvg, keep: () => null },
  lawn: { layer: 'under', size: [400, 300], draw: L => `<path d="${blob(L.x, L.y, L.w / 2, L.h / 2, L.rnd, 14, .1)}" fill="${L.color || '#8ab45e'}" opacity=".55"/>`, keep: () => null },
  pond: { layer: 'over', size: [150, 96], draw: pondSvg, solid: L => ell(L.x, L.y, L.w / 2 + 6, L.h / 2 + 6), keep: L => ell(L.x, L.y, L.w / 2 + 40, L.h / 2 + 40) },
  boardwalk: { layer: 'over', size: [220, 220], draw: boardwalkSvg, keep: L => ell(L.x, L.y, L.w / 2 + 40, L.w / 2 + 40),
    trees: L => [[-.15, -.05], [.12, .18]].map(([tx, ty], i) => ({ x: L.x + tx * L.w, y: L.y + ty * L.w, r: 52 + i * 8, tone: 0, look: 'cypress' })) },
  skyline: { layer: 'over', size: [240, 300], draw: skylineSvg, keep: () => null },
  /* a stone ring at the river's edge he can sit on (sit: {say, source}); dry to stand on even over the mud; fish from its river side */
  'cider-mill': { layer: 'over', size: [300, 210], draw: ciderMillSvg, keep: L => ell(L.x, L.y, L.w / 2 + 50, L.h / 2 + 50),
    prep: L => { const r = L.ring || 40; L.ring = { cx: L.x - L.w * .12, cy: L.y - L.h * .04, r }; L.seat = ell(L.ring.cx, L.ring.cy, r + 22, r + 22); L.dry = ell(L.x, L.y, L.w / 2 - 6, L.h / 2 - 6);
      L.sitAt = { x: L.ring.cx + r * .95, y: L.ring.cy + r * .35 }; L.fishAt = { x: L.ring.cx + r + 62, y: L.ring.cy - 6 }; } },
  hives: { layer: 'stand', size: [200, 82], keep: L => rect(L.x - L.w / 2 - 30, L.y - 80, L.x + L.w / 2 + 30, L.y + 30),
    solid: L => rect(L.x - L.w / 2 + 8, L.y - 50, L.x + L.w / 2 - 8, L.y - 2), draw: L => BUILDINGS.hives(L) },
  building: { layer: 'stand', size: null, draw: L => (BUILDINGS[L.look] || BUILDINGS.shed)(L),
    solid: L => rect(L.x - L.w / 2 + 12, L.y - L.h * .45, L.x + L.w / 2 - 12, L.y - 6), keep: L => rect(L.x - L.w / 2 - 30, L.y - L.h, L.x + L.w / 2 + 30, L.y + 40) },
  tree: { layer: 'none', size: [0, 0], keep: () => null, trees: L => [{ x: L.x, y: L.y, r: L.r || 80, tone: L.tone || 0, look: L.look || 'park' }] },
  /* trees filling an area: woods along an edge (look park), or an orchard in rows (grid) */
  grove: { layer: 'none', size: [400, 300], keep: () => null, trees: (L, ok) => {
    const out = [], r0 = L.r || 70, n = L.n || 10;
    if (L.grid) { const [c, rr] = L.grid; for (let j = 0; j < rr; j++) for (let i = 0; i < c; i++) {
      const p = { x: L.x - L.w / 2 + (i + .5) * L.w / c + (j % 2 ? 10 : -10), y: L.y - L.h / 2 + (j + .5) * L.h / rr, r: r0 * (.9 + L.rnd() * .2), tone: (i + j) % 3, look: L.look || 'park' };
      if (ok(p)) out.push(p); } return out; }
    for (let k = 0; k < n * 14 && out.length < n; k++) {
      const a = L.rnd() * Math.PI * 2, d = Math.sqrt(L.rnd()), p = { x: L.x + Math.cos(a) * d * L.w / 2, y: L.y + Math.sin(a) * d * L.h / 2, r: r0 * (.8 + L.rnd() * .4), tone: Math.floor(L.rnd() * 3), look: L.look || 'park' };
      if (ok(p) && out.every(q => Math.hypot(q.x - p.x, q.y - p.y) > (q.r + p.r) * (L.gap || .62))) out.push(p); }
    return out; } },
};

/** turn a trail's landmark list into placed things, in trail pixels */
export function placeLandmarks(list, W, H, bank = null) {
  return (list || []).map((d, i) => {
    const K = KINDS[d.kind]; if (!K || !Array.isArray(d.at)) return null;
    const L = { ...d, K, i, x: d.at[0] * W, y: d.at[1] * H, rnd: mulberry(hash(d.kind + ':' + d.at.join(','))) };
    if (d.atBank != null && bank) L.x = bank(L.y) + d.atBank;            // set against the river's bank, wherever the bank runs
    [L.w, L.h] = d.size || (d.kind === 'building' ? bsize[d.look] : K.size) || [200, 200];
    if (d.kind === 'hives') { L.w = Math.ceil((d.n || 10) / 2) * 34 + 30; L.h = 82; }
    if (K.prep) K.prep(L);
    L.solid = K.solid ? K.solid(L) : null; L.keep = K.keep(L);
    return L;
  }).filter(Boolean);
}

/* ---------- paths from data ---------- */
const PATH_STYLE = {
  paved: (d, w) => `<path d="${d}" fill="none" stroke="#8f8a7e" stroke-width="${w + 8}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#bdb8aa" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#ece6d4" stroke-width="2.5" stroke-dasharray="14 18"/>`,
  gravel: (d, w) => `<path d="${d}" fill="none" stroke="#b8aa86" stroke-width="${w + 6}" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/><path d="${d}" fill="none" stroke="#ddd0ae" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#c4b693" stroke-width="${w * .5}" stroke-dasharray="2 7" stroke-linecap="round" opacity=".7"/>`,
  mown: (d, w) => `<path d="${d}" fill="none" stroke="#8fae5a" stroke-width="${w + 10}" stroke-linecap="round" opacity=".55"/><path d="${d}" fill="none" stroke="#a6c474" stroke-width="${w}" stroke-linecap="round"/>`,
  dirt: (d, w, c) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w * 1.8}" stroke-linecap="round" opacity=".38"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity=".32"/>`,
};
export const PATH_W = { paved: 34, gravel: 26, mown: 30, dirt: 30 };
export const pathSvg = (p, dirtColor) => (PATH_STYLE[p.style] || PATH_STYLE.dirt)(p.d, p.w, dirtColor);

/* ---------- the tidal river ---------- */
/** how high the tide is, 0 (low) to 1 (high), from the real clock: two highs a day, 12 hours 25 minutes apart */
export function tideAt(ms = Date.now()) {
  const h = ms / 3600000, ph = (h - 3.1) / 12.42 * Math.PI * 2;
  return { k: .5 + .5 * Math.cos(ph), rising: Math.sin(ph) > 0 };
}
/** the river and its mudflat as svg. bank(y): the grass edge; water(y): where the water starts now; far(y): the other bank */
export function riverSvg(R, W, H) {
  const step = 40, ys = []; for (let y = -step; y <= H + step; y += step) ys.push(y);
  const line = fn => ys.map((y, i) => `${i ? 'L' : 'M'}${f(fn(y))} ${f(y)}`).join(' ');
  const back = fn => [...ys].reverse().map(y => `L${f(fn(y))} ${f(y)}`).join(' ');
  const low = y => R.bank(y) + R.mud(y);
  const rnd = mulberry(hash('river' + W + H));
  let s = '';
  // the bank: a strip of stones where the grass stops
  s += `<path d="${line(y => R.bank(y) - 10)} ${back(y => low(y) + 30)}Z" fill="#6f6250"/>`;
  // the mudflat, all the way out to low water (under the water when the tide is in)
  s += `<path d="${line(y => R.bank(y) + 4)} ${back(y => low(y) + 30)}Z" fill="#7d6c50"/><path d="${line(y => R.bank(y) + R.mud(y) * .5)} ${back(y => low(y) + 30)}Z" fill="#6a5a42" opacity=".8"/>`;
  for (let i = 0; i < H / 9; i++) { const y = rnd() * H, x = R.bank(y) + 8 + rnd() * R.mud(y);
    s += rnd() < .5 ? `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(4 + rnd() * 10)}" ry="${f(2 + rnd() * 3)}" fill="#8fa4a0" opacity=".55"/>` : `<path d="M${f(x)} ${f(y)} q3 -3 6 0" stroke="#efe6d4" stroke-width="2.4" fill="none" opacity=".8"/>`; }
  for (let i = 0; i < H / 22; i++) { const y = rnd() * H, x = R.bank(y) - 6 + rnd() * 10; s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(6 + rnd() * 6)}" ry="${f(5 + rnd() * 3)}" fill="${pick(rnd, ['#8f897c', '#a39d90', '#7c766a'])}"/>`; }
  // the water, from where the tide has reached to the far bank
  s += `<path d="${line(R.water)} ${back(R.far)}Z" fill="#587d77"/>`;
  s += `<path d="${line(y => R.water(y) + 40)} ${back(y => R.far(y) - 30)}Z" fill="#4c7069"/>`;
  s += `<path d="${line(R.water)}" fill="none" stroke="#b8cfc4" stroke-width="5" opacity=".55" class="tlap"/>`;
  const mid = y => (R.water(y) + R.far(y)) / 2;
  const fl = (dx, w, dl) => `<path d="${line(y => mid(y) + dx)}" class="flowline${R.rising ? ' up' : ''}" style="stroke-width:${w};animation-delay:${dl}s;animation-duration:3.2s"/>`;
  s += fl(0, 3, 0) + fl(-50, 2, -.9) + fl(46, 2, -1.7);
  // the far bank: trees and low buildings along the water
  s += `<path d="${line(R.far)} L${W + 10} ${H + step} L${W + 10} ${-step}Z" fill="#6f7f58"/><path d="${line(R.far)}" fill="none" stroke="#5e5444" stroke-width="10"/>`;
  // beyond the shore: a road, then the roofs of the neighbourhood across the river
  s += `<path d="${line(y => R.far(y) + 96)}" fill="none" stroke="#8f8a80" stroke-width="18"/><path d="${line(y => R.far(y) + 96)}" fill="none" stroke="#d8d2c0" stroke-width="1.6" stroke-dasharray="12 14"/>`;
  for (let y = -10; y < H + 30; y += 46) for (let x0 = 0; ; x0 += 66) { const x = R.far(y) + 126 + x0 + (rnd() - .5) * 10; if (x > W + 20) break; if (rnd() < .18) continue;
    const w = 44 + rnd() * 16, h = 30 + rnd() * 8, c = pick(rnd, ['#8a6a5a', '#7a7470', '#9a7a62', '#6f6a64', '#8a8070']);
    s += `<rect x="${f(x + 3)}" y="${f(y + 4)}" width="${f(w)}" height="${f(h)}" fill="rgba(0,0,0,.2)"/><rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${c}" opacity=".85"/><rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h / 2)}" fill="#fff" opacity=".12"/><path d="M${f(x)} ${f(y + h / 2)} H${f(x + w)}" stroke="rgba(0,0,0,.25)" stroke-width="1.5"/>`; }
  for (let y = -20; y < H + 20; y += 34 + rnd() * 26) { const x = R.far(y) + 26 + rnd() * 50, r = 22 + rnd() * 16, c = pick(rnd, [['#4f6f46', '#668a58'], ['#5a7a4c', '#74965e'], ['#46663f', '#5f8452']]);   // trees along the far shore
    s += `<circle cx="${f(x + 4)}" cy="${f(y + 6)}" r="${f(r)}" fill="rgba(0,0,0,.18)"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${c[0]}"/><circle cx="${f(x - r * .25)}" cy="${f(y - r * .25)}" r="${f(r * .55)}" fill="${c[1]}"/>`; }
  return s;
}
/** a pier out over the river: planks (wood) or a stone plaza with rails (stone) */
export function pierSvg(p) {
  const { x0, y0, x1, y1 } = p.rect, h = y1 - y0, L = x1 - x0;
  if (p.style === 'stone') return `<rect x="${f(x0 + 6)}" y="${f(y0 + 8)}" width="${f(L)}" height="${f(h)}" fill="rgba(0,0,0,.3)"/>
    <rect x="${f(x0)}" y="${f(y0)}" width="${f(L)}" height="${f(h)}" fill="#cdc6b4" stroke="#7d776a" stroke-width="3"/>${[...Array(Math.floor(L / 30))].map((_, i) => `<path d="M${f(x0 + 30 * (i + 1))} ${f(y0)} V${f(y1)}" stroke="#ada692" stroke-width="2"/>`).join('')}
    <path d="M${f(x0)} ${f(y0 + 4)} H${f(x1 - 4)} V${f(y1 - 4)} H${f(x0)}" fill="none" stroke="#3f3d3a" stroke-width="3"/>${[...Array(Math.floor(L / 40))].map((_, i) => `<circle cx="${f(x0 + 40 * (i + 1))}" cy="${f(y0 + 4)}" r="3" fill="#3f3d3a"/><circle cx="${f(x0 + 40 * (i + 1))}" cy="${f(y1 - 4)}" r="3" fill="#3f3d3a"/>`).join('')}`;
  return `<rect x="${f(x0 + 6)}" y="${f(y0 + 8)}" width="${f(L)}" height="${f(h)}" fill="rgba(0,0,0,.3)"/>
    <rect x="${f(x0)}" y="${f(y0)}" width="${f(L)}" height="${f(h)}" fill="#9a7048" stroke="#4a3220" stroke-width="3"/>
    ${[...Array(Math.floor(L / 11))].map((_, i) => `<path d="M${f(x0 + 11 * (i + 1))} ${f(y0 + 2)} V${f(y1 - 2)}" stroke="#6a4a2c" stroke-width="2"/>`).join('')}
    ${[...Array(Math.floor(L / 48) + 1)].map((_, i) => `<circle cx="${f(x0 + 20 + 48 * i)}" cy="${f(y0 - 2)}" r="5" fill="#4a3220"/><circle cx="${f(x0 + 20 + 48 * i)}" cy="${f(y1 + 2)}" r="5" fill="#4a3220"/>`).join('')}`;
}
/** rocks at the river's edge to fish from (at the Cider Mill: a round trench cut into the bedrock) */
export function rocksSvg(p) {
  const { cx, cy, rx, ry } = p.shape, rnd = mulberry(hash('rk' + cx + cy));
  let s = `<ellipse cx="${f(cx + 6)}" cy="${f(cy + 10)}" rx="${f(rx)}" ry="${f(ry)}" fill="rgba(0,0,0,.3)"/>`;
  s += `<path d="${blob(cx, cy, rx, ry, rnd, 12, .14)}" fill="#7d7a72" stroke="#3e3b35" stroke-width="3"/><path d="${blob(cx - rx * .12, cy - ry * .15, rx * .7, ry * .6, rnd, 10, .12)}" fill="#928f86"/>`;
  for (let i = 0; i < 16; i++) s += `<circle cx="${f(cx + (rnd() - .5) * rx * 1.4)}" cy="${f(cy + (rnd() - .5) * ry * 1.2)}" r="1.2" fill="#f4f4f4" opacity=".8"/>`;
  if (p.trench) s += `<ellipse cx="${f(cx - rx * .2)}" cy="${f(cy - ry * .1)}" rx="${f(rx * .38)}" ry="${f(ry * .36)}" fill="none" stroke="#4f4c45" stroke-width="7"/><ellipse cx="${f(cx - rx * .2)}" cy="${f(cy - ry * .1)}" rx="${f(rx * .38)}" ry="${f(ry * .36)}" fill="none" stroke="#6a665e" stroke-width="2" transform="translate(-1 -2)"/>`;
  return s;
}
