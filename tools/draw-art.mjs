// Placeholder drawings for the creek and the three far regions, in the same
// flat top-down style as the forest art (head at the top). Run once:
//   node tools/draw-art.mjs
// It never overwrites an existing file, so a commissioned drawing dropped
// into art/ is safe. Delete a file to regenerate it.
import fs from 'node:fs';
const P = (d, st, w = 1.6, f = 'none') => `<path d="${d}" stroke="${st}" stroke-width="${w}" fill="${f}" stroke-linecap="round" stroke-linejoin="round"/>`;
const E = (cx, cy, rx, ry, f, x = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" ${x}/>`;
const legs = (c, W, cy, n = 3, sp = 18, w = 1.6, gap = 11) => [...Array(n)].map((_, i) => { const o = (i - (n - 1) / 2) * gap, x = W / 2;
  return P(`M${x - 4} ${cy + o} Q${x - sp * .7} ${cy + o - 4} ${x - sp} ${cy + o + 7} M${x + 4} ${cy + o} Q${x + sp * .7} ${cy + o - 4} ${x + sp} ${cy + o + 7}`, c, w); }).join('');
const feelers = (c, x, y, dx = 9, dy = 9, w = 1.2) => P(`M${x - 3} ${y} Q${x - dx} ${y - dy} ${x - dx - 3} ${y - dy + 3} M${x + 3} ${y} Q${x + dx} ${y - dy} ${x + dx + 3} ${y - dy + 3}`, c, w);
const ant = (W, H, c, dark, extra = '') => { const x = W / 2; return legs(dark, W, H * .5, 3, W * .46, 1.5, H * .1) + feelers(dark, x, H * .14, W * .3, H * .1) +
  E(x, H * .78, W * .26, H * .19, c) + E(x, H * .5, W * .16, H * .13, c) + E(x, H * .2, W * .22, H * .13, dark) + extra; };
const beetle = (W, H, ely, pro, head, extra = '', legc = head) => { const x = W / 2; return legs(legc, W, H * .58, 3, W * .46, 1.8, H * .13) +
  E(x, H * .62, W * .34, H * .34, ely) + P(`M${x} ${H * .3} L${x} ${H * .95}`, 'rgba(0,0,0,.45)', 1.2) +
  `<path d="M${W * .2} ${H * .2} Q${x} ${H * .12} ${W * .8} ${H * .2} L${W * .82} ${H * .34} Q${x} ${H * .27} ${W * .18} ${H * .34}Z" fill="${pro}"/>` + E(x, H * .12, W * .17, H * .07, head) + extra; };
const spider = (S, body, leg, o = {}) => { const c = S / 2, r = o.reach || S * .46, lw = o.lw || 2.4; let s = '';
  for (let i = 0; i < 4; i++) { const a = (-62 + i * 38) * Math.PI / 180, k = r * (i === 0 || i === 3 ? 1 : .9);
    for (const sg of [-1, 1]) s += P(`M${c + sg * 5} ${c + (i - 1.5) * 3} Q${c + sg * Math.cos(a) * k * .6} ${c + Math.sin(a) * k * .6 - 8} ${c + sg * Math.cos(a) * k} ${c + Math.sin(a) * k}`, leg, lw); }
  return s + E(c, c + S * .12, S * (o.ab || .15), S * (o.abl || .19), body) + E(c, c - S * .07, S * .11, S * .11, o.head || body) + (o.extra || ''); };
const worm = (W, H, c, n, legc, o = {}) => { const x = W / 2; let s = ''; const seg = (H - 16) / n;
  for (let i = 0; i < n; i++) { const y = 10 + i * seg, dx = Math.sin(i * .7) * (o.bend || 4);
    s += P(`M${x + dx - W * .14} ${y + seg / 2} L${x + dx - W * .46} ${y + seg / 2 + (o.sweep || 3)} M${x + dx + W * .14} ${y + seg / 2} L${x + dx + W * .46} ${y + seg / 2 + (o.sweep || 3)}`, legc, o.lw || 1.3) +
      `<rect x="${x + dx - W * .17}" y="${y}" width="${W * .34}" height="${seg + .6}" rx="${o.rx || 3}" fill="${i % 2 && o.alt ? o.alt : c}"/>`; }
  return s + E(x + Math.sin(0) * 4, 8, W * .19, 7, o.head || c) + (o.extra || ''); };
const wings = (W, H, f, o = {}) => { const x = W / 2, st = o.stroke || 'none';
  return `<path d="M${x} ${H * .42} Q${W * .1} ${H * .02} ${W * .02} ${H * .3} Q${W * .04} ${H * .52} ${x} ${H * .5}Z M${x} ${H * .42} Q${W * .9} ${H * .02} ${W * .98} ${H * .3} Q${W * .96} ${H * .52} ${x} ${H * .5}Z" fill="${f}" stroke="${st}" stroke-width="2"/>` +
    `<path d="M${x} ${H * .5} Q${W * .12} ${H * .5} ${W * .14} ${H * .72} Q${W * .3} ${H * (o.tail || .86)} ${x} ${H * .6}Z M${x} ${H * .5} Q${W * .88} ${H * .5} ${W * .86} ${H * .72} Q${W * .7} ${H * (o.tail || .86)} ${x} ${H * .6}Z" fill="${o.hind || f}" stroke="${st}" stroke-width="2"/>`; };
const scorpion = (W, H, c, dark) => { const x = W / 2; return legs(c, W, H * .5, 4, W * .4, 1.6, H * .06) +
  P(`M${x - 5} ${H * .3} Q${W * .12} ${H * .26} ${W * .14} ${H * .1} M${x + 5} ${H * .3} Q${W * .88} ${H * .26} ${W * .86} ${H * .1}`, c, 2.6) + E(W * .14, H * .08, 5, 7.5, c) + E(W * .86, H * .08, 5, 7.5, c) +
  E(x, H * .46, W * .2, H * .2, dark) + E(x, H * .3, W * .16, H * .07, c) +
  P(`M${x} ${H * .64} Q${x + 2} ${H * .8} ${x + W * .16} ${H * .86} Q${x + W * .3} ${H * .9} ${x + W * .26} ${H * .78}`, c, 4.2) + `<circle cx="${x + W * .26}" cy="${H * .77}" r="3.4" fill="${dark}"/>`; };

const A = {};
const add = (id, w, h, body) => { A[id] = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">\n${body}</svg>\n`; };

/* ---- creek ---- */
add('mayfly', 30, 70, P('M15 46 L6 68 M15 46 L15 69 M15 46 L24 68', '#6b5a34', 1.1) + legs('#6b5a34', 30, 22, 3, 13, 1.3, 7) +
  [...Array(6)].map((_, i) => E(8.5, 30 + i * 3, 3.2, 1.5, '#b9a36a') + E(21.5, 30 + i * 3, 3.2, 1.5, '#b9a36a')).join('') +
  `<path d="M10 16 Q15 12 20 16 L19 48 Q15 51 11 48Z" fill="#8a7444"/>` + E(15, 10, 6, 5, '#6b5a34') + feelers('#6b5a34', 15, 7, 5, 5, 1));
add('stonefly', 36, 76, P('M14 56 L8 74 M22 56 L28 74', '#4a3a22', 1.3) + legs('#3d3020', 36, 28, 3, 17, 1.8, 11) +
  `<rect x="10" y="12" width="16" height="9" rx="3" fill="#5a4628"/><path d="M9 22 L27 22 L26 34 L10 34Z" fill="#6b5330"/>` +
  E(12, 30, 4, 6, '#3d3020') + E(24, 30, 4, 6, '#3d3020') + `<path d="M11 34 L25 34 L22 58 L14 58Z" fill="#7a6038"/>` +
  [...Array(5)].map((_, i) => P(`M12 ${39 + i * 4} L24 ${39 + i * 4}`, '#4a3a22', .9)).join('') + E(18, 9, 7, 5, '#4a3a22') + feelers('#4a3a22', 18, 6, 8, 6, 1.1));
add('caddisfly', 30, 62, legs('#3a2c1a', 30, 13, 3, 12, 1.4, 4) + E(15, 8, 5, 5, '#3a2c1a') + `<rect x="6" y="12" width="18" height="46" rx="7" fill="#7a7468"/>` +
  [[10, 18, '#9a9488'], [19, 20, '#5e5a52'], [12, 27, '#6b5a44'], [20, 30, '#a39c8c'], [10, 36, '#5e5a52'], [18, 40, '#8a7a5c'], [11, 46, '#a39c8c'], [19, 50, '#6b6458'], [14, 54, '#5e5a52']].map(([x, y, c]) => E(x, y, 4.4, 3.6, c)).join(''));
add('water-strider', 72, 78, P('M36 30 L6 6 M36 30 L66 6 M36 38 L2 62 M36 38 L70 62 M36 44 L20 76 M36 44 L52 76', '#2b2a26', 1.4) +
  [[6, 6], [66, 6], [2, 62], [70, 62]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1"/>`).join('') +
  E(36, 38, 4.5, 17, '#3a362c') + E(36, 22, 3.6, 4, '#24221c'));
add('whirligig-beetle', 30, 42, legs('#14161a', 30, 26, 2, 13, 1.6, 10) + E(15, 23, 11, 16, '#16181d') + E(11, 17, 4, 8, '#3a4250', 'opacity=".7"') + P('M15 12 L15 38', '#05060a', .9) + E(15, 7, 6, 4, '#101216'));
add('ebony-jewelwing', 70, 78, `<path d="M35 22 Q10 2 3 14 Q4 30 35 28Z M35 22 Q60 2 67 14 Q66 30 35 28Z M35 27 Q8 30 5 44 Q14 50 35 32Z M35 27 Q62 30 65 44 Q56 50 35 32Z" fill="#17181c"/>` +
  P('M35 20 L35 74', '#1f8a6a', 3.4) + E(35, 24, 4.5, 7, '#1f8a6a') + E(35, 14, 5.5, 4, '#14614c') + E(31, 13, 2.2, 2.4, '#0c0c0c') + E(39, 13, 2.2, 2.4, '#0c0c0c'));
add('fishing-spider', 84, 84, spider(84, '#6b5438', '#5a452c', { lw: 2.6, extra: P('M37 30 L36 54 M47 30 L48 54', '#d8c9a0', 1.6) }));
add('water-penny', 30, 32, E(15, 16, 13, 14, '#8a5a34') + E(15, 16, 9, 10, '#a06c40') + [...Array(6)].map((_, i) => P(`M4 ${7 + i * 3.6} L26 ${7 + i * 3.6}`, '#5f3c20', .8)).join('') + P('M15 3 L15 29', '#5f3c20', .8));
add('crayfish', 60, 104, legs('#7a3d26', 60, 46, 4, 26, 2, 7) + P('M26 30 Q10 26 10 12 M34 30 Q50 26 50 12', '#8a4a2e', 4) + E(10, 9, 6, 10, '#9a5634') + E(50, 9, 6, 10, '#9a5634') +
  P('M27 22 Q20 6 14 2 M33 22 Q40 6 46 2', '#7a3d26', 1) + `<path d="M21 26 Q30 16 39 26 L39 54 Q30 58 21 54Z" fill="#8a4a2e"/>` +
  [...Array(5)].map((_, i) => `<rect x="${22 + i * .6}" y="${55 + i * 7}" width="${16 - i * 1.2}" height="7.5" rx="3" fill="${i % 2 ? '#8a4a2e' : '#9a5634'}"/>`).join('') +
  `<path d="M30 90 L16 102 L26 102 L30 96 L34 102 L44 102Z" fill="#9a5634"/>` + E(26, 24, 2, 2, '#111') + E(34, 24, 2, 2, '#111'));
add('stream-snail', 30, 52, `<path d="M15 2 Q27 22 25 40 Q22 51 12 50 Q3 46 6 34 Q8 16 15 2Z" fill="#4a4034"/>` + [14, 24, 34].map(y => P(`M${7 + (40 - y) * .12} ${y} Q15 ${y + 5} ${24 - (40 - y) * .1} ${y}`, '#2c261e', 1.2)).join('') + E(13, 44, 5, 4, '#1e1a14'));
add('dobsonfly', 40, 118, [...Array(8)].map((_, i) => P(`M12 ${46 + i * 8} L2 ${50 + i * 8} M28 ${46 + i * 8} L38 ${50 + i * 8}`, '#6b5a44', 1.5)).join('') + legs('#2e241a', 40, 30, 3, 18, 2.2, 8) +
  `<path d="M11 40 L29 40 L25 112 Q20 117 15 112Z" fill="#4a3a2a"/>` + [...Array(8)].map((_, i) => P(`M12 ${48 + i * 8} L28 ${48 + i * 8}`, '#2e241a', 1)).join('') +
  `<rect x="10" y="22" width="20" height="19" rx="4" fill="#3a2c1e"/><rect x="9" y="6" width="22" height="17" rx="5" fill="#5a3a22"/>` + P('M14 7 Q13 0 18 1 M26 7 Q27 0 22 1', '#2a1a10', 2.6));
add('dragonhunter', 56, 62, legs('#3d3424', 56, 26, 3, 27, 2, 9) + `<path d="M28 14 Q54 20 50 44 Q40 60 28 60 Q16 60 6 44 Q2 20 28 14Z" fill="#5f5236"/>` +
  [...Array(5)].map((_, i) => P(`M${8 + i} ${28 + i * 6} Q28 ${33 + i * 6} ${48 - i} ${28 + i * 6}`, '#3d3424', 1)).join('') + P('M28 16 L28 58', '#3d3424', 1) +
  `<rect x="19" y="4" width="18" height="12" rx="5" fill="#4a3f2a"/>` + E(21, 7, 3, 3, '#1c1810') + E(35, 7, 3, 3, '#1c1810'));

/* ---- Amazon ---- */
add('leafcutter-ant', 46, 62, `<path d="M8 4 Q34 -4 42 18 Q30 30 12 24Z" fill="#5c8a3a"/>` + P('M12 22 Q26 12 40 16', '#3d6426', 1) + `<g transform="translate(8 0)">${ant(30, 62, '#8a3d22', '#6b2c18')}</g>`);
add('army-ant', 32, 60, ant(32, 60, '#b0823c', '#8a5c22', P('M10 9 Q2 2 9 0 M22 9 Q30 2 23 0', '#5a3a14', 2.4)));
add('bullet-ant', 38, 84, ant(38, 84, '#1e1614', '#120d0c', P('M14 10 L10 3 M24 10 L28 3', '#120d0c', 2.4)));
add('titan-beetle', 76, 150, P('M32 26 Q14 22 6 60 M44 26 Q62 22 70 60', '#2b1a0e', 3) + beetle(76, 150, '#4a2e18', '#3a2210', '#24140a', P('M16 30 L8 27 M60 30 L68 27 M17 40 L9 42 M59 40 L67 42', '#3a2210', 3) + P('M32 12 Q30 3 36 5 M44 12 Q46 3 40 5', '#120a04', 3.4), '#2b1a0e'));
add('hercules-beetle', 70, 170, legs('#17130f', 70, 118, 3, 32, 2.8, 20) + E(35, 124, 26, 42, '#a8a04a') + [[24, 104, 4], [44, 112, 5], [28, 134, 5], [44, 142, 4], [36, 120, 3], [24, 150, 3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#2a2416"/>`).join('') +
  P('M35 84 L35 164', '#3a3418', 1.2) + `<path d="M14 62 Q35 50 56 62 L58 86 Q35 78 12 86Z" fill="#17130f"/>` + P('M35 66 Q33 30 37 4', '#17130f', 7) + P('M35 52 Q41 34 39 22', '#17130f', 4) + E(35, 58, 9, 6, '#0e0b08'));
add('harlequin-beetle', 96, 110, P('M40 30 Q8 20 4 70 Q4 92 14 104 M56 30 Q88 20 92 70 Q92 92 82 104', '#1a1410', 3) + P('M42 18 Q30 2 20 30 M54 18 Q66 2 76 30', '#1a1410', 1.4) + `<g transform="translate(26 14)">${beetle(44, 92, '#1a1410', '#1a1410', '#120e0a',
  P('M12 40 Q22 34 22 50 Q12 56 10 66 M32 40 Q22 34 22 50 Q32 56 34 66', '#d86a2a', 3) + P('M11 74 Q22 68 33 74 M14 30 L30 30', '#e0c040', 2.6))}</g>`);
add('amazonian-giant-centipede', 56, 150, worm(56, 150, '#6b1e1a', 18, '#d8a830', { alt: '#7a2620', bend: 5, sweep: 4, lw: 1.8, head: '#8a2a20', extra: P('M24 6 Q14 -2 8 6 M32 6 Q42 -2 48 6', '#d8a830', 1.6) + P('M24 136 L16 149 M32 136 L40 149', '#d8a830', 2) }));
add('goliath-birdeater', 130, 130, spider(130, '#5a3d28', '#4a3020', { lw: 7, ab: .17, abl: .21, head: '#6b4a30', extra: P('M58 40 L54 28 M72 40 L76 28', '#4a3020', 5) }));
add('blue-morpho', 110, 84, wings(110, 84, '#1e86d8', { stroke: '#101418', hind: '#2a98e8' }) + E(55, 44, 3.6, 16, '#1c1a18') + feelers('#1c1a18', 55, 30, 8, 12, 1.1));
add('whip-spider', 130, 100, P('M60 44 Q20 10 2 40 M70 44 Q110 10 128 40', '#3a3026', 1.1) + P('M58 50 Q34 40 24 60 M72 50 Q96 40 106 60 M58 54 Q36 62 28 84 M72 54 Q94 62 102 84 M60 58 Q48 74 44 96 M70 58 Q82 74 86 96', '#4a3c2c', 2) +
  P('M60 40 Q48 24 56 18 Q60 26 62 34 M70 40 Q82 24 74 18 Q70 26 68 34', '#2e241a', 3.4) + E(65, 60, 11, 13, '#4a3c2c') + E(65, 46, 12, 9, '#3a2e22'));

/* ---- Sonoran Desert ---- */
add('giant-desert-hairy-scorpion', 70, 120, scorpion(70, 120, '#c8b060', '#5a4a30'));
add('arizona-bark-scorpion', 44, 84, scorpion(44, 84, '#c9a468', '#b08a50'));
add('desert-blonde-tarantula', 110, 110, spider(110, '#4a3626', '#33241a', { lw: 6, head: '#c9a878', ab: .16, abl: .2 }));
add('tarantula-hawk', 86, 78, `<path d="M43 28 Q14 6 4 22 Q8 38 43 34Z M43 28 Q72 6 82 22 Q78 38 43 34Z" fill="#d8742a"/>` + legs('#101a2a', 86, 34, 3, 22, 1.6, 7) +
  E(43, 54, 7, 20, '#12203a') + E(43, 30, 7, 8, '#16284a') + E(43, 19, 6, 5, '#0e1828') + P('M40 16 Q32 4 34 0 M46 16 Q54 4 52 0', '#0e1828', 1.3));
add('pinacate-beetle', 38, 74, legs('#0c0c0e', 38, 44, 3, 19, 2, 11) + `<path d="M19 22 Q34 30 30 54 Q24 72 19 73 Q14 72 8 54 Q4 30 19 22Z" fill="#141416"/>` + P('M19 26 L19 70', '#2a2a30', 1) +
  E(19, 18, 10, 7, '#1a1a1e') + E(19, 9, 6, 5, '#0c0c0e') + feelers('#0c0c0e', 19, 6, 8, 6, 1.2));
add('giant-desert-centipede', 50, 140, worm(50, 140, '#d8822a', 17, '#e8c040', { bend: 4, sweep: 4, lw: 1.7, head: '#16130f', extra: P('M21 6 Q12 -2 7 6 M29 6 Q38 -2 43 6', '#16130f', 1.5) + `<rect x="${25 + Math.sin(16 * .7) * 4 - 8.5}" y="${10 + 16 * (124 / 17)}" width="17" height="8" rx="3" fill="#16130f"/>` + P('M22 132 L15 139 M30 132 L37 139', '#16130f', 2) }));
add('desert-millipede', 32, 120, P('M16 8 Q26 34 16 60 Q6 86 16 112', '#5a3a22', 13) + P('M16 8 Q26 34 16 60 Q6 86 16 112', '#8a5a34', 9) +
  [...Array(20)].map((_, i) => { const y = 10 + i * 5.2, x = 16 + Math.sin((y - 8) / 104 * Math.PI * 2) * 5; return P(`M${x - 6} ${y} L${x + 6} ${y}`, '#4a2e1a', 1.1); }).join('') + E(16, 6, 6, 5, '#4a2e1a'));
add('vinegaroon', 70, 112, legs('#1c1612', 70, 46, 3, 30, 2, 9) + P('M32 30 Q6 20 2 2 M38 30 Q64 20 68 2', '#1c1612', 1) + P('M30 26 Q16 22 18 8 Q24 12 28 18 M40 26 Q54 22 52 8 Q46 12 42 18', '#2a1e16', 5) +
  E(35, 62, 13, 22, '#241a14') + [...Array(5)].map((_, i) => P(`M23 ${50 + i * 6} L47 ${50 + i * 6}`, '#0e0a08', 1)).join('') + E(35, 34, 11, 11, '#1c1612') + P('M35 84 L35 110', '#1c1612', 1.2));
add('sun-spider', 80, 84, P('M36 26 Q20 8 8 4 M44 26 Q60 8 72 4', '#b08a50', 2.4) + P('M34 34 Q14 28 4 40 M46 34 Q66 28 76 40 M34 38 Q14 44 6 62 M46 38 Q66 44 74 62 M36 42 Q22 58 20 80 M44 42 Q58 58 60 80', '#c9a468', 1.8) +
  E(40, 56, 9, 18, '#c9a878') + [...Array(5)].map((_, i) => P(`M32 ${46 + i * 5} L48 ${46 + i * 5}`, '#a88450', .9)).join('') + E(40, 34, 8, 7, '#b08a50') + `<path d="M34 28 Q34 14 39 14 L39 28Z M46 28 Q46 14 41 14 L41 28Z" fill="#7a4a22"/>`);
add('palo-verde-beetle', 62, 130, P('M26 22 Q10 30 4 74 M36 22 Q52 30 58 74', '#24160c', 2.4) + beetle(62, 130, '#3a2414', '#2c1a0e', '#1e1208', P('M13 28 L6 25 M49 28 L56 25 M13 36 L6 37 M49 36 L56 37 M13 43 L7 47 M49 43 L55 47', '#2c1a0e', 2.4), '#24160c'));

/* ---- Madagascar ---- */
add('hissing-cockroach', 52, 100, legs('#3a1c10', 52, 56, 3, 26, 2.4, 14) + feelers('#3a1c10', 26, 10, 14, 10, 1.3) + `<path d="M26 26 Q46 34 42 70 Q36 96 26 97 Q16 96 10 70 Q6 34 26 26Z" fill="#7a3a1c"/>` +
  [...Array(7)].map((_, i) => P(`M${11 + i * .4} ${42 + i * 8} Q26 ${46 + i * 8} ${41 - i * .4} ${42 + i * 8}`, '#4a2010', 1.3)).join('') + `<path d="M10 14 Q26 4 42 14 Q44 26 40 31 Q26 25 12 31 Q8 26 10 14Z" fill="#1c120c"/>` + E(19, 17, 4, 3.4, '#33221a') + E(33, 17, 4, 3.4, '#33221a'));
add('giraffe-weevil', 40, 96, legs('#14110f', 40, 66, 3, 20, 1.7, 9) + E(20, 70, 13, 21, '#c0281e') + P('M20 50 L20 90', '#7a140e', 1) + E(20, 48, 7, 6, '#14110f') +
  P('M20 46 Q17 28 21 12', '#14110f', 4.6) + E(21, 9, 4.2, 6, '#14110f') + P('M19 6 Q10 4 8 10 M23 6 Q32 4 34 10', '#14110f', 1.1));
add('giant-pill-millipede', 52, 76, legs('#2c2a18', 52, 40, 5, 26, 1.4, 11) + [...Array(11)].map((_, i) => `<rect x="${8 - (i > 0 && i < 10 ? 2 : 0)}" y="${6 + i * 5.9}" width="${36 + (i > 0 && i < 10 ? 4 : 0)}" height="7.2" rx="3.6" fill="${i % 2 ? '#5a6a34' : '#4a5a2a'}"/>`).join('') + P('M26 8 L26 70', 'rgba(255,255,255,.12)', 5));
add('giant-pill-millipede-curled', 52, 52, `<circle cx="26" cy="26" r="24" fill="#4a5a2a"/>` + [...Array(6)].map((_, i) => P(`M${3 + i * .6} 26 A ${23 - i * 3.6} ${23 - i * 3.6} 0 0 1 ${49 - i * .6} 26`, '#2c3818', 1.4)).join('') + `<circle cx="26" cy="26" r="24" fill="none" stroke="#2c3818" stroke-width="1.6"/>` + E(18, 16, 6, 4, 'rgba(255,255,255,.14)'));
add('fire-millipede', 30, 124, [...Array(22)].map((_, i) => { const y = 10 + i * 5, x = 15 + Math.sin((y - 8) / 108 * Math.PI * 2) * 5; return P(`M${x - 12} ${y + 2} L${x + 12} ${y + 2}`, '#d8281e', 1.2); }).join('') +
  P('M15 8 Q25 35 15 62 Q5 89 15 116', '#17130f', 10) + [...Array(11)].map((_, i) => { const y = 14 + i * 10, x = 15 + Math.sin((y - 8) / 108 * Math.PI * 2) * 5; return P(`M${x - 5} ${y} L${x + 5} ${y}`, '#d8281e', 1.6); }).join('') + E(15, 6, 5.5, 5, '#c0281e'));
add('flatid-leaf-bug', 40, 56, `<path d="M20 4 Q4 16 6 50 L20 44Z" fill="#e88aa0"/><path d="M20 4 Q36 16 34 50 L20 44Z" fill="#d8708a"/>` + P('M20 6 L20 44 M12 22 L18 26 M11 34 L18 36 M28 22 L22 26 M29 34 L22 36', '#b85070', .9) + E(20, 6, 4, 3.4, '#c8607c'));
add('comet-moth', 110, 170, P('M40 78 Q30 120 34 150 M70 78 Q80 120 76 150', '#b8862a', 3) + E(34, 156, 6, 12, '#e8c840') + E(76, 156, 6, 12, '#e8c840') + wings(110, 96, '#f0d84a', { stroke: '#b8862a', tail: .9 }) +
  [[28, 26], [82, 26], [34, 62], [76, 62]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#8a2a1e"/><circle cx="${x}" cy="${y}" r="3" fill="#f0d84a"/>`).join('') + E(55, 46, 5, 16, '#d8a030') + feelers('#b8862a', 55, 30, 9, 10, 2));
add('sunset-moth', 108, 92, wings(108, 92, '#141416', { tail: .98 }) + P('M10 28 Q34 20 50 38 M98 28 Q74 20 58 38', '#3ac878', 5) + P('M8 38 Q30 34 48 46 M100 38 Q78 34 60 46', '#40b8e0', 3) +
  P('M20 62 Q34 56 48 60 M88 62 Q74 56 60 60', '#f08a2a', 7) + P('M26 74 Q36 70 46 70 M82 74 Q72 70 62 70', '#e84a8a', 4) + E(54, 48, 3.4, 15, '#0c0c0e') + feelers('#0c0c0e', 54, 33, 8, 11, 1.1));
add('darwins-bark-spider', 76, 76, spider(76, '#6b5a48', '#3a3026', { lw: 3, ab: .2, abl: .2, head: '#4a3c30', extra: E(31, 44, 4, 4, '#8a7860') + E(45, 44, 4, 4, '#8a7860') + P('M30 52 Q38 56 46 52', '#d8d0c0', 1.4) }));
add('blue-stick-insect', 60, 150, P('M30 34 L6 18 M30 34 L54 18 M30 58 L4 74 M30 58 L56 74 M30 80 L8 112 M30 80 L52 112', '#2a8a8a', 1.8) + P('M30 12 L30 146', '#2a9aa8', 5.5) +
  `<path d="M30 48 Q16 54 20 70 L30 66Z M30 48 Q44 54 40 70 L30 66Z" fill="#e8b02a"/>` + E(30, 9, 4.5, 6, '#1e7a88') + feelers('#1e7a88', 30, 5, 7, 6, 1));
add('brown-leaf-chameleon', 40, 78, P('M12 26 L3 20 M28 26 L37 20 M12 46 L3 52 M28 46 L37 52', '#6b5334', 3) + `<path d="M20 12 Q34 22 31 44 Q27 56 21 58 Q22 68 20 76 Q17 68 19 58 Q13 56 9 44 Q6 22 20 12Z" fill="#7a6038"/>` +
  P('M20 16 L20 56 M20 26 L12 32 M20 36 L11 42 M20 26 L28 32 M20 36 L29 42', '#5a4426', 1) + `<path d="M12 12 Q20 -2 28 12 Q20 18 12 12Z" fill="#6b5334"/>` + E(14, 10, 2.4, 2.4, '#1c1810') + E(26, 10, 2.4, 2.4, '#1c1810'));

let n = 0;
for (const [id, svg] of Object.entries(A)) { const f = `art/${id}.svg`; if (!fs.existsSync(f)) { fs.writeFileSync(f, svg); n++; } }
console.log(`${Object.keys(A).length} drawings defined, ${n} written`);
