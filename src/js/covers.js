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
};
export const coverArt = (site, w, h) => (COVERS[site.cover] || COVERS.stone)(w, h);
