/* Drawings of the things he turns over. Each takes a width and height so the
   same drawing serves the patch (small) and the close-up (filling the view). */
const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
export const COVERS = {
  log: (w, h) => svg(w, h, `
  <rect x="2" y="${h * .18}" width="${w - 4}" height="${h * .64}" rx="${h * .32}" fill="#3d2c1c"/>
  <rect x="2" y="${h * .18}" width="${w - 4}" height="${h * .33}" rx="${h * .17}" fill="#54402a"/>
  ${[...Array(9)].map((_, k) => `<line x1="${16 + k * (w - 32) / 8}" y1="${h * .24}" x2="${21 + k * (w - 32) / 8}" y2="${h * .76}" stroke="#2b1e12" stroke-width="2" opacity=".55"/>`).join('')}
  <ellipse cx="${w - 15}" cy="${h * .5}" rx="10" ry="${h * .3}" fill="#6b5334"/>
  <ellipse cx="${w - 15}" cy="${h * .5}" rx="5" ry="${h * .18}" fill="#4a3722"/>`),
  bark: (w, h) => svg(w, h, `
  <path d="M5 ${h * .72} Q${w * .18} ${h * .12} ${w * .55} ${h * .22} Q${w - 6} ${h * .32} ${w - 10} ${h * .8} Q${w * .5} ${h * .96} 5 ${h * .72}Z" fill="#4a3624"/>
  <path d="M14 ${h * .68} Q${w * .3} ${h * .28} ${w * .6} ${h * .34}" stroke="#6b5334" stroke-width="3" fill="none"/>
  <path d="M22 ${h * .8} Q${w * .4} ${h * .44} ${w * .7} ${h * .5}" stroke="#33241a" stroke-width="2" fill="none"/>`),
  stone: (w, h) => svg(w, h, `
  <ellipse cx="${w / 2}" cy="${h * .55}" rx="${w * .46}" ry="${h * .4}" fill="#5e5c57"/>
  <ellipse cx="${w * .42}" cy="${h * .42}" rx="${w * .31}" ry="${h * .23}" fill="#77756e" opacity=".85"/>
  <ellipse cx="${w * .64}" cy="${h * .7}" rx="${w * .18}" ry="${h * .12}" fill="#4a4843" opacity=".7"/>`),
  leaves: (w, h) => svg(w, h, [...Array(9)].map((_, k) => {
    const x = w * .15 + Math.random() * w * .7, y = h * .2 + Math.random() * h * .6, r = Math.random() * 360;
    return `<ellipse cx="${x | 0}" cy="${y | 0}" rx="${w * .16 | 0}" ry="${h * .13 | 0}" fill="${['#8a6f3c', '#a08247', '#6f5a30', '#94793f'][k % 4]}" transform="rotate(${r | 0} ${x | 0} ${y | 0})"/>`; }).join('')),
  stump: (w, h) => svg(w, h, `
  <path d="M${w * .18} ${h * .92} L${w * .23} ${h * .28} Q${w * .5} ${h * .1} ${w * .77} ${h * .3} L${w * .82} ${h * .92}Z" fill="#4a3a26"/>
  <ellipse cx="${w * .5}" cy="${h * .29}" rx="${w * .29}" ry="${h * .14}" fill="#6b5638"/>
  <ellipse cx="${w * .5}" cy="${h * .29}" rx="${w * .17}" ry="${h * .08}" fill="#2e2216"/>`),
  root: (w, h) => svg(w, h, `
  <path d="M${w * .5} ${h * .05} Q${w * .44} ${h * .5} ${w * .06} ${h * .92} L${w * .3} ${h * .94} Q${w * .5} ${h * .6} ${w * .52} ${h * .94} L${w * .7} ${h * .94} Q${w * .6} ${h * .6} ${w * .94} ${h * .9} Q${w * .6} ${h * .4} ${w * .58} ${h * .05}Z" fill="#4a3a2a"/>
  <path d="M${w * .52} ${h * .1} Q${w * .5} ${h * .5} ${w * .2} ${h * .88} M${w * .56} ${h * .2} Q${w * .62} ${h * .5} ${w * .84} ${h * .84}" stroke="#2e2218" stroke-width="2" fill="none"/>`),
  fruit: (w, h) => svg(w, h, `
  <ellipse cx="${w * .34}" cy="${h * .6}" rx="${w * .22}" ry="${h * .3}" fill="#b0582a"/><ellipse cx="${w * .66}" cy="${h * .52}" rx="${w * .2}" ry="${h * .28}" fill="#c8862e"/>
  <ellipse cx="${w * .3}" cy="${h * .52}" rx="${w * .08}" ry="${h * .09}" fill="#d87a44" opacity=".8"/><ellipse cx="${w * .52}" cy="${h * .78}" rx="${w * .14}" ry="${h * .14}" fill="#6b2e1a"/>
  <path d="M${w * .66} ${h * .26} q${w * .04} ${-h * .14} ${w * .12} ${-h * .16}" stroke="#3d4a22" stroke-width="3" fill="none"/>`),
  cactus: (w, h) => svg(w, h, `
  <rect x="3" y="${h * .2}" width="${w - 6}" height="${h * .6}" rx="${h * .3}" fill="#8a7a58"/>
  ${[...Array(7)].map((_, k) => `<line x1="6" y1="${h * (.26 + k * .08)}" x2="${w - 6}" y2="${h * (.26 + k * .08)}" stroke="#5f5238" stroke-width="2" opacity=".7"/>`).join('')}
  ${[...Array(6)].map((_, k) => `<ellipse cx="${w * (.14 + k * .15)}" cy="${h * .5}" rx="${w * .03}" ry="${h * .12}" fill="#3a3022"/>`).join('')}`),
  sand: (w, h) => svg(w, h, `
  <ellipse cx="${w / 2}" cy="${h * .6}" rx="${w * .47}" ry="${h * .32}" fill="#b89868"/>
  <path d="M${w * .1} ${h * .56} Q${w * .3} ${h * .44} ${w * .5} ${h * .56} T${w * .9} ${h * .56} M${w * .16} ${h * .72} Q${w * .36} ${h * .6} ${w * .56} ${h * .72} T${w * .88} ${h * .7}" stroke="#8a6c44" stroke-width="2" fill="none"/>
  <path d="M${w * .2} ${h * .4} l${w * .2} ${-h * .12} M${w * .5} ${h * .36} l${w * .26} ${h * .04}" stroke="#6b5334" stroke-width="3" stroke-linecap="round"/>`),
  burrow: (w, h) => svg(w, h, `
  <ellipse cx="${w / 2}" cy="${h * .58}" rx="${w * .46}" ry="${h * .36}" fill="#a88860"/><ellipse cx="${w / 2}" cy="${h * .58}" rx="${w * .26}" ry="${h * .22}" fill="#2a1e14"/>
  <ellipse cx="${w * .46}" cy="${h * .54}" rx="${w * .16}" ry="${h * .12}" fill="#17100a"/>`),
  grass: (w, h) => svg(w, h, `
  <ellipse cx="${w / 2}" cy="${h * .82}" rx="${w * .44}" ry="${h * .14}" fill="#3f5a26" opacity=".6"/>
  ${Array.from({ length: 15 }, (_, i) => { const x = w * (.1 + i * .057), t = h * (.05 + (i % 4) * .08), c = ['#6f9a3a', '#86b048', '#5c8a30'][i % 3];
    return `<path d="M${x} ${h * .86} Q${x + (i % 2 ? 6 : -6)} ${h * .5} ${x + (i % 2 ? -4 : 5)} ${t}" stroke="${c}" stroke-width="${Math.max(3, w * .028)}" fill="none" stroke-linecap="round"/>`; }).join('')}
  <circle cx="${w * .3}" cy="${h * .2}" r="${w * .03}" fill="#f2d24a"/><circle cx="${w * .72}" cy="${h * .28}" r="${w * .028}" fill="#e9e6f2"/>`),
  milkweed: (w, h) => svg(w, h, `
  <ellipse cx="${w / 2}" cy="${h * .86}" rx="${w * .3}" ry="${h * .1}" fill="#3f5a26" opacity=".55"/>
  <path d="M${w / 2} ${h * .9} L${w / 2} ${h * .12}" stroke="#5f7f3a" stroke-width="${Math.max(3, w * .03)}" stroke-linecap="round"/>
  ${[[.3, -1], [.48, 1], [.64, -1]].map(([y, k]) => `<ellipse cx="${w / 2 + k * w * .16}" cy="${h * y}" rx="${w * .17}" ry="${h * .07}" fill="#7aa04a" transform="rotate(${k * 22} ${w / 2 + k * w * .16} ${h * y})"/>`).join('')}
  <circle cx="${w / 2}" cy="${h * .13}" r="${w * .09}" fill="#d98aa8"/><circle cx="${w / 2 - w * .04}" cy="${h * .11}" r="${w * .03}" fill="#f0b8cc"/>`),
  crevice: (w, h) => svg(w, h, `
  <path d="M${w * .04} ${h * .9} L${w * .12} ${h * .2} L${w * .46} ${h * .08} L${w * .9} ${h * .18} L${w * .97} ${h * .88}Z" fill="#7d7a70"/>
  <path d="M${w * .12} ${h * .2} L${w * .46} ${h * .08} L${w * .9} ${h * .18} L${w * .7} ${h * .3} L${w * .3} ${h * .32}Z" fill="#9a978c"/>
  <path d="M${w * .5} ${h * .3} L${w * .44} ${h * .6} L${w * .54} ${h * .9}" stroke="#2f2c27" stroke-width="${Math.max(4, w * .04)}" fill="none" stroke-linejoin="round"/>
  <ellipse cx="${w * .25}" cy="${h * .55}" rx="${w * .08}" ry="${h * .06}" fill="#a8b86a" opacity=".7"/><ellipse cx="${w * .76}" cy="${h * .5}" rx="${w * .07}" ry="${h * .05}" fill="#c8c87a" opacity=".7"/>`),
  ledge: (w, h) => svg(w, h, `
  <path d="M${w * .02} ${h * .62} L${w * .1} ${h * .3} L${w * .92} ${h * .26} L${w * .98} ${h * .6} L${w * .9} ${h * .9} L${w * .08} ${h * .92}Z" fill="#6f6b62"/>
  <path d="M${w * .1} ${h * .3} L${w * .92} ${h * .26} L${w * .86} ${h * .44} L${w * .14} ${h * .48}Z" fill="#8f8b80"/>
  ${[[.24, .36], [.5, .33], [.72, .38], [.36, .7], [.66, .72]].map(([x, y], i) => `<ellipse cx="${w * x}" cy="${h * y}" rx="${w * .06}" ry="${h * .05}" fill="${['#b8c47a', '#d8c86a', '#9ab06a'][i % 3]}" opacity=".75"/>`).join('')}`),
  moss: (w, h) => svg(w, h, `
  <ellipse cx="${w / 2}" cy="${h * .58}" rx="${w * .46}" ry="${h * .38}" fill="#5e5c57"/>
  <path d="M${w * .08} ${h * .5} Q${w * .3} ${h * .08} ${w * .6} ${h * .2} Q${w * .9} ${h * .3} ${w * .9} ${h * .5} Q${w * .6} ${h * .42} ${w * .4} ${h * .56} Q${w * .2} ${h * .62} ${w * .08} ${h * .5}Z" fill="#5a7a34"/>
  <ellipse cx="${w * .4}" cy="${h * .32}" rx="${w * .14}" ry="${h * .08}" fill="#7a9a48" opacity=".8"/>`),
  branch: (w, h) => svg(w, h, `
  <path d="M4 ${h * .6} Q${w * .5} ${h * .4} ${w - 4} ${h * .5}" stroke="#4a3a26" stroke-width="${h * .16}" fill="none" stroke-linecap="round"/>
  ${[...Array(6)].map((_, k) => `<ellipse cx="${w * (.14 + k * .15)}" cy="${h * (k % 2 ? .3 : .74)}" rx="${w * .09}" ry="${h * .15}" fill="${k % 2 ? '#4f7a3a' : '#3d6430'}" transform="rotate(${k % 2 ? -30 : 30} ${w * (.14 + k * .15)} ${h * (k % 2 ? .3 : .74)})"/>`).join('')}`),
  ripple: (w, h) => svg(w, h, `
  <ellipse cx="${w / 2}" cy="${h * .55}" rx="${w * .46}" ry="${h * .36}" fill="#4f7c84" opacity=".7"/>
  ${[.34, .24, .13].map(k => `<ellipse cx="${w / 2}" cy="${h * .55}" rx="${w * k}" ry="${h * k * .78}" fill="none" stroke="rgba(235,245,245,.55)" stroke-width="1.6"/>`).join('')}`),
};
export const coverArt = (site, w, h) => (COVERS[site.cover] || COVERS.stone)(w, h);
