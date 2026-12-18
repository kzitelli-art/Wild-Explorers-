/* A small landscape for each region's card on the map. */
const wrap = body => `<svg class="banner" viewBox="0 0 400 130" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${body}</svg>`;
const sky = (id, a, b) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect y="-80" width="400" height="210" fill="url(#${id})"/>`;
const tree = (x, y, h, c) => `<path d="M${x} ${y - h} L${x + h * .34} ${y} L${x - h * .34} ${y}Z" fill="${c}"/>`;
const round = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const saguaro = (x, y, h, c) => `<path d="M${x} ${y} L${x} ${y - h} M${x} ${y - h * .45} L${x - h * .22} ${y - h * .45} L${x - h * .22} ${y - h * .72} M${x} ${y - h * .58} L${x + h * .2} ${y - h * .58} L${x + h * .2} ${y - h * .86}" stroke="${c}" stroke-width="${h * .11}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
const baobab = (x, y, h, c) => `<path d="M${x - h * .13} ${y} Q${x - h * .17} ${y - h * .5} ${x - h * .08} ${y - h * .74} L${x + h * .08} ${y - h * .74} Q${x + h * .17} ${y - h * .5} ${x + h * .13} ${y}Z" fill="${c}"/>
 <path d="M${x} ${y - h * .72} L${x - h * .3} ${y - h} M${x} ${y - h * .72} L${x - h * .1} ${y - h * 1.04} M${x} ${y - h * .72} L${x + h * .12} ${y - h * 1.04} M${x} ${y - h * .72} L${x + h * .32} ${y - h * .98}" stroke="${c}" stroke-width="${h * .04}" stroke-linecap="round"/>
 ${[[-.3, 1], [-.1, 1.04], [.12, 1.04], [.32, .98]].map(([dx, dy]) => round(x + h * dx, y - h * dy, h * .09, c)).join('')}`;

export const BANNERS = {
  'chestnut-ridge': () => wrap(sky('bcr', '#cfe3ea', '#f3ead2') +
    `<path d="M0 78 Q60 40 130 62 T260 50 T400 66 L400 130 L0 130Z" fill="#8fae86"/><path d="M0 92 Q80 60 170 82 T330 72 T400 84 L400 130 L0 130Z" fill="#5f8a58"/>` +
    [30, 58, 84, 150, 178, 300, 328, 356, 380].map((x, i) => tree(x, 100 + (i % 3) * 3, 26 + (i % 4) * 5, i % 2 ? '#2f5a36' : '#3d6b3e')).join('') +
    [112, 226, 262].map((x, i) => round(x, 88 + i * 2, 13 + i * 2, '#4f7f3f') + `<rect x="${x - 2}" y="${96 + i * 2}" width="4" height="12" fill="#4a3a26"/>`).join('') +
    `<path d="M0 108 Q90 96 200 110 T400 104 L400 130 L0 130Z" fill="#3d6338"/><path d="M190 130 Q210 112 250 108 Q300 104 400 114 L400 122 Q300 112 256 118 Q226 122 214 130Z" fill="#9fd0dc"/>`),
  amazon: () => wrap(sky('bam', '#bfe3c8', '#7fbf8f') +
    [[40, 34, 40], [110, 26, 46], [190, 36, 44], [270, 24, 50], [350, 34, 44]].map(([x, y, r]) => round(x, y, r, '#2f7a4a')).join('') +
    [[70, 52, 36], [150, 56, 38], [232, 50, 40], [312, 56, 38], [386, 52, 34]].map(([x, y, r]) => round(x, y, r, '#1f5c36')).join('') +
    [60, 150, 240, 330].map(x => `<rect x="${x - 4}" y="60" width="8" height="70" fill="#3a2a1a"/><path d="M${x - 4} 130 Q${x - 18} 112 ${x - 4} 96 M${x + 4} 130 Q${x + 18} 112 ${x + 4} 96" stroke="#3a2a1a" stroke-width="5" fill="none"/>`).join('') +
    [100, 196, 290].map(x => `<path d="M${x} 30 Q${x + 8} 62 ${x - 4} 96" stroke="#16402a" stroke-width="2" fill="none"/>`).join('') +
    `<path d="M0 112 Q100 100 200 114 T400 108 L400 130 L0 130Z" fill="#16402a"/><path d="M0 124 Q120 112 240 124 T400 118 L400 130 L0 130Z" fill="#8a6a3c"/>`),
  sonoran: () => wrap(sky('bso', '#5a3a6a', '#f0a050') + round(300, 70, 26, '#ffd27a') +
    `<path d="M0 86 L50 86 L62 64 L118 64 L130 86 L210 86 L224 72 L262 72 L276 86 L400 86 L400 130 L0 130Z" fill="#8a4a3a"/>` +
    `<path d="M0 100 Q100 90 200 102 T400 96 L400 130 L0 130Z" fill="#b8703c"/>` + saguaro(70, 118, 54, '#2f4a34') + saguaro(168, 114, 38, '#2f4a34') + saguaro(350, 120, 62, '#2f4a34') +
    `<path d="M0 116 Q120 106 240 118 T400 112 L400 130 L0 130Z" fill="#7a4a2a"/>`),
  madagascar: () => wrap(sky('bma', '#f6d9a0', '#f0b070') + round(84, 46, 20, '#fff0c0') +
    `<path d="M0 96 Q110 84 220 98 T400 92 L400 130 L0 130Z" fill="#b8542e"/>` + baobab(150, 112, 70, '#4a3426') + baobab(250, 108, 54, '#5a4030') + baobab(340, 116, 80, '#3d2a1e') + baobab(40, 112, 44, '#5a4030') +
    `<path d="M0 114 Q120 104 240 116 T400 110 L400 130 L0 130Z" fill="#8a3a22"/>`),
  bartrams: () => wrap(sky('bba', '#cfe6ee', '#f1efd8') +
    `<path d="M0 84 Q90 66 190 82 T400 76 L400 130 L0 130Z" fill="#9cc27a"/><path d="M250 96 Q320 84 400 92 L400 130 L240 130Z" fill="#6aa8b8"/>` +
    [[60, 70, 16], [120, 66, 20], [170, 72, 14]].map(([x, y, r]) => round(x, y, r, '#4f8a46') + `<rect x="${x - 2}" y="${y + r - 4}" width="4" height="14" fill="#4a3a26"/>`).join('') +
    `<path d="M0 110 Q100 98 220 112 T400 106 L400 130 L0 130Z" fill="#5f8a48"/><path d="M216 130 Q250 112 300 114 Q350 116 400 120 L400 130Z" fill="#7fb4c4"/>`),
};
