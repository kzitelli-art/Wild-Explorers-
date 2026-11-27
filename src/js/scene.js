/* Ground you can believe in. Each habitat's backdrop is drawn from a few
   kinds of real thing (leaves with a midrib, pebbles with a lit side, twigs,
   ripples in sand, light through water) instead of plain ovals. Drawn once
   when a place is entered, never animated, so it costs nothing during play. */
const R = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16);
  const f = v => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, '0');
  return '#' + f(n >> 16) + f((n >> 8) & 255) + f(n & 255); };

const leaf = (x, y, r, c, a, o) => `<g transform="translate(${x | 0} ${y | 0}) rotate(${a | 0})" opacity="${o}">
 <path d="M0 ${-r} Q${r * .72} ${-r * .25} ${r * .12} ${r} Q${-r * .72} ${r * .2} 0 ${-r}Z" fill="${c}"/>
 <path d="M0 ${-r * .9} Q${r * .1} 0 ${r * .1} ${r * .9}" stroke="${shade(c, .68)}" stroke-width="${Math.max(1, r * .07)}" fill="none"/></g>`;
const bigLeaf = (x, y, r, c, a, o) => `<g transform="translate(${x | 0} ${y | 0}) rotate(${a | 0})" opacity="${o}">
 <path d="M0 ${-r} Q${r * .95} ${-r * .5} ${r * .5} ${r * .5} Q${r * .2} ${r} 0 ${r} Q${-r * .2} ${r} ${-r * .5} ${r * .5} Q${-r * .95} ${-r * .5} 0 ${-r}Z" fill="${c}"/>
 <path d="M0 ${-r * .9} L0 ${r * .95} M0 ${-r * .3} L${r * .5} ${-r * .05} M0 ${-r * .3} L${-r * .5} ${-r * .05} M0 ${r * .2} L${r * .45} ${r * .4} M0 ${r * .2} L${-r * .45} ${r * .4}" stroke="${shade(c, 1.35)}" stroke-width="${Math.max(1.2, r * .035)}" fill="none" opacity=".55"/></g>`;
const pebble = (x, y, r, c, o) => `<g opacity="${o}"><ellipse cx="${x | 0}" cy="${(y + r * .22) | 0}" rx="${r | 0}" ry="${r * .7 | 0}" fill="rgba(0,0,0,.28)"/>
 <ellipse cx="${x | 0}" cy="${y | 0}" rx="${r | 0}" ry="${r * .72 | 0}" fill="${c}"/><ellipse cx="${(x - r * .25) | 0}" cy="${(y - r * .22) | 0}" rx="${r * .5 | 0}" ry="${r * .28 | 0}" fill="${shade(c, 1.3)}" opacity=".7"/></g>`;
const twig = (x, y, l, a, c) => `<g transform="translate(${x | 0} ${y | 0}) rotate(${a | 0})" opacity=".7"><path d="M0 0 L${l} 0 M${l * .45} 0 L${l * .62} ${-l * .16} M${l * .7} 0 L${l * .84} ${l * .12}" stroke="${c}" stroke-width="${Math.max(2, l * .045)}" stroke-linecap="round" fill="none"/></g>`;
const dapple = (x, y, r, o) => `<circle cx="${x | 0}" cy="${y | 0}" r="${r | 0}" fill="url(#dap)" opacity="${o}"/>`;
const wave = (y, amp, c, o, w) => { let d = `M-20 ${y}`; for (let x = 0; x <= 1040; x += 80) d += ` Q${x + 40} ${y + (x / 80 % 2 ? amp : -amp)} ${x + 80} ${y}`;
  return `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" opacity="${o}"/>`; };

/** svg markup for a backdrop. zoom > 1 draws fewer, larger things for the close-up. */
export function sceneSvg(kind, pal, zoom = 1) {
  const n = k => Math.round(k / (zoom * zoom)), z = zoom;
  let s = `<defs><radialGradient id="dap"><stop offset="0" stop-color="#fff8d8" stop-opacity=".9"/><stop offset="1" stop-color="#fff8d8" stop-opacity="0"/></radialGradient></defs>`;
  const all = (count, fn) => { for (let i = 0; i < count; i++) s += fn(R(0, 1000), R(0, 1000), i); };
  if (kind === 'water') {
    all(n(70), (x, y) => pebble(x, y, R(18, 46) * z, pick(pal), .55));
    s += `<rect width="1000" height="1000" fill="#2f6f7c" opacity=".42"/>`;
    for (let i = 0; i < 9; i++) s += wave(R(40, 960), R(6, 14) * z, '#e8f6f4', .09, R(3, 7) * z);
    all(n(10), (x, y) => dapple(x, y, R(60, 130) * z, .1));
  } else if (kind === 'sand') {
    for (let i = 0; i < 14; i++) s += wave(40 + i * 70 + R(-14, 14), R(5, 11) * z, shade(pal[0], .78), .28, R(2, 4) * z);
    all(n(26), (x, y) => pebble(x, y, R(7, 20) * z, pick(pal), .8));
    all(n(9), (x, y) => twig(x, y, R(50, 110) * z, R(0, 360), shade(pal[2], .7)));
    all(n(5), (x, y) => dapple(x, y, R(90, 160) * z, .1));
  } else if (kind === 'grass') {             // meadow: blades of grass and a few flowers
    const blade = (x, y, l, c) => `<path d="M${x | 0} ${y | 0} q${R(-6, 6)} ${-l / 2} ${R(-10, 10)} ${-l}" stroke="${c}" stroke-width="${R(2, 4) * z}" fill="none" stroke-linecap="round" opacity=".8"/>`;
    all(n(260), (x, y) => blade(x, y, R(18, 42) * z, pick(pal)));
    all(n(26), (x, y) => `<circle cx="${x | 0}" cy="${y | 0}" r="${R(3, 6) * z}" fill="${pick(['#f2d24a', '#f4f0f8', '#d98aa8', '#9ab0e8'])}" opacity=".85"/>`);
    all(n(6), (x, y) => dapple(x, y, R(90, 160) * z, .14));
  } else if (kind === 'rock') {              // ridge-top: sandstone slabs, lichen, a few leaves
    all(n(14), (x, y) => pebble(x, y, R(40, 90) * z, pick(pal), .45));             // big flat slabs, quiet so search spots stand out
    all(n(30), (x, y) => `<ellipse cx="${x | 0}" cy="${y | 0}" rx="${R(6, 16) * z}" ry="${R(4, 10) * z}" fill="${pick(['#b8c47a', '#d8c86a', '#9ab06a'])}" opacity=".4"/>`);
    all(n(26), (x, y) => leaf(x, y, R(14, 30) * z, pick(['#8a6a3a', '#a07a3a', '#6a5a2a']), R(0, 360), .6));
    all(n(6), (x, y) => dapple(x, y, R(70, 140) * z, .12));
  } else if (kind === 'jungle') {
    all(n(46), (x, y) => bigLeaf(x, y, R(34, 78) * z, pick(pal), R(0, 360), R(.5, .85)));
    all(n(16), (x, y) => leaf(x, y, R(18, 30) * z, shade(pick(pal), 1.25), R(0, 360), .7));
    all(n(6), (x, y) => twig(x, y, R(70, 150) * z, R(0, 360), '#2b2014'));
    all(n(7), (x, y) => dapple(x, y, R(50, 110) * z, .13));
  } else {                                    // leaf litter
    all(n(95), (x, y) => leaf(x, y, R(16, 40) * z, pick(pal), R(0, 360), R(.45, .8)));
    all(n(10), (x, y) => twig(x, y, R(60, 130) * z, R(0, 360), '#3a2c1c'));
    all(n(8), (x, y) => pebble(x, y, R(8, 18) * z, '#6b675f', .7));
    all(n(8), (x, y) => dapple(x, y, R(60, 130) * z, .12));
  }
  return s;
}
