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
  /* Bartram's Garden: the city skyline across the Schuylkill, the stone house and its ginkgo, the meadow and its beehives */
  bartrams: () => wrap(sky('bbg', '#cfe4ee', '#f6ecd6') +
    [[196, 9, 22, 'f'], [206, 9, 30, 'c'], [216, 12, 50, 'k'], [230, 11, 42, 't'], [242, 7, 22, 'f'], [250, 10, 40, 's'], [261, 8, 32, 's'], [270, 10, 30, 'p'], [281, 9, 20, 'f'], [292, 8, 14, 'f']].map(([x, w, h, k]) => {
      const t = 89 - h, c = '#a3b4c4', top = k === 's' ? `<path d="M${x} ${t} L${x + w / 2} ${t - h * .32} L${x + w} ${t}Z" fill="${c}"/>` : k === 't' ? `<path d="M${x} ${t} L${x + w / 2} ${t - 6} L${x + w} ${t}Z" fill="${c}"/>`
        : k === 'p' ? `<path d="M${x + 1} ${t} L${x + w / 2} ${t - 4} L${x + w - 1} ${t}Z" fill="${c}"/>` : k === 'c' ? `<path d="M${x} ${t} L${x + w} ${t - 4} L${x + w} ${t}Z" fill="${c}"/>` : k === 'k' ? `<rect x="${x}" y="${t - 4}" width="${w}" height="4" fill="none" stroke="${c}" stroke-width="1.6"/>` : '';
      return `${top}<rect x="${x}" y="${t}" width="${w}" height="${h}" fill="${c}"/><rect x="${x + w * .62}" y="${t}" width="${w * .38}" height="${h}" fill="#93a6b8"/>`; }).join('') +
    `<path d="M150 88 Q270 85 400 87 L400 93 L150 94Z" fill="#6f8a5e"/>` +
    [160, 178, 300, 318, 336, 356, 376, 396].map((x, i) => round(x, 89 - (i % 2) * 2, 5 + (i % 3) * 2, '#5f7f50')).join('') +
    `<path d="M150 93 Q270 90 400 92 L400 114 Q310 106 240 110 Q190 112 160 104Z" fill="#8fb4bc"/><path d="M200 99 H236 M262 97 H300 M320 102 H360" stroke="#e2f2f2" stroke-width="1.4" stroke-linecap="round" opacity=".85"/>` +
    `<path d="M0 90 Q70 78 140 86 Q190 94 236 110 Q300 122 400 118 L400 130 L0 130Z" fill="#b4ae5a"/>` +
    [[60, 88, 16], [30, 92, 18], [4, 90, 14]].map(([x, y, r]) => round(x, y, r, '#5f8f4a') + round(x - r * .3, y - r * .3, r * .5, '#79a85e')).join('') +
    round(104, 70, 20, '#a4b844') + round(98, 64, 10, '#cfd468') + round(114, 76, 8, '#8fa238') + `<rect x="102" y="86" width="4" height="12" fill="#4a3a26"/>` +
    `<rect x="126" y="76" width="46" height="26" fill="#9d9483"/><path d="M121 78 L130 61 L168 61 L177 78Z" fill="#4c4a4b"/><rect x="132" y="54" width="5" height="11" fill="#8f8676"/><rect x="161" y="54" width="5" height="11" fill="#8f8676"/>` +
    [131, 140, 156, 164].map(x => `<rect x="${x}" y="80" width="4" height="6" fill="#3b4452"/><rect x="${x}" y="90" width="4" height="6" fill="#3b4452"/>`).join('') + `<rect x="147" y="76" width="4" height="26" fill="#e6dfcc"/><rect x="146" y="91" width="6" height="11" fill="#4a3324"/>` +
    [184, 193, 202, 211, 220].map(x => `<rect x="${x}" y="111" width="6" height="5" fill="#f6f3ea"/><rect x="${x - 1}" y="109.5" width="8" height="2.2" fill="#dcd6c4"/>`).join('') +
    `<path d="M0 112 Q90 102 190 118 Q260 128 400 124 L400 130 L0 130Z" fill="#8ea24a"/>` +
    [[20, 116, '#a77bc0'], [48, 120, '#e8c43a'], [92, 114, '#f4f0e8'], [130, 122, '#e8883a'], [240, 124, '#a77bc0'], [300, 126, '#e8c43a'], [350, 124, '#f4f0e8'], [70, 124, '#e8c43a'], [168, 118, '#a77bc0']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="${c}"/>`).join('')),
};
