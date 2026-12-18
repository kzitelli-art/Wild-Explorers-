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
  /* Bartram's Garden, composed round its two heroes: the map turtle basks on a log in the Schuylkill (left), the
     pipevine swallowtail flies in front of the old ginkgo (right). The stone house between, the city across the river. */
  bartrams: () => wrap(sky('bbg', '#cfe4ee', '#f6ecd6') +
    [[132, 8, 20, 'f'], [141, 8, 28, 'c'], [150, 11, 46, 'k'], [162, 10, 38, 't'], [173, 7, 20, 'f'], [181, 9, 36, 's'], [191, 7, 28, 's'], [199, 9, 26, 'p'], [209, 8, 16, 'f']].map(([x, w, h, k]) => {
      const t = 87 - h, c = '#a3b4c4', top = k === 's' ? `<path d="M${x} ${t} L${x + w / 2} ${t - h * .32} L${x + w} ${t}Z" fill="${c}"/>` : k === 't' ? `<path d="M${x} ${t} L${x + w / 2} ${t - 5} L${x + w} ${t}Z" fill="${c}"/>`
        : k === 'p' ? `<path d="M${x + 1} ${t} L${x + w / 2} ${t - 4} L${x + w - 1} ${t}Z" fill="${c}"/>` : k === 'c' ? `<path d="M${x} ${t} L${x + w} ${t - 4} L${x + w} ${t}Z" fill="${c}"/>` : k === 'k' ? `<rect x="${x}" y="${t - 4}" width="${w}" height="4" fill="none" stroke="${c}" stroke-width="1.6"/>` : '';
      return `${top}<rect x="${x}" y="${t}" width="${w}" height="${h}" fill="${c}"/><rect x="${x + w * .62}" y="${t}" width="${w * .38}" height="${h}" fill="#93a6b8"/>`; }).join('') +
    `<path d="M0 86 Q120 83 240 86 L240 91 L0 92Z" fill="#6f8a5e"/>` + [20, 44, 70, 96, 118, 226].map((x, i) => round(x, 87 - (i % 2) * 2, 5 + (i % 3) * 2, '#5f7f50')).join('') +
    `<path d="M0 90 Q120 87 236 90 Q214 100 186 110 Q150 124 90 126 L0 124Z" fill="#8fb4bc"/><path d="M30 100 H70 M150 96 H200 M60 114 H110" stroke="#e2f2f2" stroke-width="1.4" stroke-linecap="round" opacity=".85"/>` +
    `<rect x="122" y="94" width="50" height="8" rx="4" fill="#6a4a2c"/><rect x="124" y="94" width="46" height="3" rx="1.5" fill="#8a6239"/><circle cx="168" cy="98" r="3.4" fill="#4a3220"/><path d="M118 104 Q146 100 176 104" stroke="#e2f2f2" stroke-width="1.2" fill="none" opacity=".7"/>` +
    `<path d="M186 90 Q240 80 300 86 Q350 90 400 88 L400 130 L150 130 Q172 114 186 90Z" fill="#b4ae5a"/>` +
    round(252, 66, 28, '#a4b844') + round(240, 58, 14, '#cfd468') + round(266, 74, 12, '#8fa238') + round(236, 76, 10, '#b9c04a') + `<rect x="250" y="90" width="5" height="14" fill="#4a3a26"/>` +
    `<rect x="190" y="80" width="38" height="22" fill="#9d9483"/><path d="M186 82 L193 68 L225 68 L232 82Z" fill="#4c4a4b"/><rect x="195" y="62" width="4" height="9" fill="#8f8676"/><rect x="219" y="62" width="4" height="9" fill="#8f8676"/>` +
    [194, 201, 214, 221].map(x => `<rect x="${x}" y="84" width="3.4" height="5" fill="#3b4452"/><rect x="${x}" y="93" width="3.4" height="5" fill="#3b4452"/>`).join('') + `<rect x="207" y="80" width="4" height="22" fill="#e6dfcc"/><rect x="206" y="93" width="6" height="9" fill="#4a3324"/>` +
    [292, 301, 310, 319, 328].map(x => `<rect x="${x}" y="104" width="6" height="5" fill="#f6f3ea"/><rect x="${x - 1}" y="102.5" width="8" height="2.2" fill="#dcd6c4"/>`).join('') +
    `<path d="M150 118 Q250 108 400 120 L400 130 L130 130Z" fill="#8ea24a"/><path d="M0 120 Q60 114 128 124 L132 130 L0 130Z" fill="#7f9a46"/>` +
    [[226, 108, '#a77bc0'], [240, 112, '#e8c43a'], [254, 106, '#a77bc0'], [266, 112, '#f4f0e8'], [280, 108, '#e8883a'], [214, 114, '#e8c43a'], [300, 120, '#a77bc0'], [350, 122, '#f4f0e8'], [30, 124, '#e8c43a'], [80, 126, '#f4f0e8']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="${c}"/>`).join('')),
  /* John Heinz refuge, composed round its heroes: the false map turtle basks on a log in the impoundment (left),
     the green darner hovers over the cattails (right). A great blue heron in the shallows, the boardwalk across
     the front, the airport's tower on the skyline and a plane coming in low. */
  heinz: () => wrap(sky('bhz', '#d4e6f0', '#f4eedc') +
    `<g transform="translate(150 30) rotate(14)" opacity=".9"><path d="M-22 0 Q-24 -3 -18 -3 L18 -3 Q24 -2 26 0 Q24 2 18 3 L-18 3 Q-24 3 -22 0Z" fill="#eef0f3" stroke="#8a96a2" stroke-width=".8"/>
      <path d="M-2 -2 L-10 -18 L-5 -18 L8 -2Z M-2 2 L-10 18 L-5 18 L8 2Z" fill="#dfe3e8" stroke="#8a96a2" stroke-width=".8"/><path d="M-20 -1 L-26 -8 L-23 -8 L-16 -1Z" fill="#dfe3e8"/>
      <path d="M2 3 V7 M6 3 V7" stroke="#5a5a5a" stroke-width="1.2"/></g>` +
    `<rect x="326" y="46" width="6" height="40" fill="#9aa8b6"/><path d="M320 46 H338 L335 38 H323Z" fill="#8a98a8"/><rect x="321" y="40" width="16" height="5" fill="#c8d8e4"/>` +
    [[0, 82, 14], [22, 80, 12], [44, 83, 15], [70, 80, 13], [96, 82, 16], [120, 81, 12], [146, 83, 14], [236, 82, 13], [262, 80, 15], [290, 83, 12], [352, 82, 14], [378, 80, 15], [400, 82, 13]].map(([x, y, r]) => round(x, y, r, '#5a7a52')).join('') +
    `<path d="M0 86 H400 V122 H0Z" fill="#7fb0b4"/><path d="M0 86 H400 V92 H0Z" fill="#6a9ea4"/>` +
    `<path d="M30 98 H70 M210 102 H250 M300 96 H350 M90 110 H130" stroke="#e0f0f0" stroke-width="1.4" stroke-linecap="round" opacity=".85"/>` +
    `<rect x="120" y="94" width="54" height="8" rx="4" fill="#6a4a2c"/><rect x="122" y="94" width="50" height="3" rx="1.5" fill="#8a6239"/><circle cx="171" cy="98" r="3.4" fill="#4a3220"/><path d="M116 104 Q146 100 178 104" stroke="#e0f0f0" stroke-width="1.2" fill="none" opacity=".7"/>` +
    `<path d="M193 104 L194 90 M199 104 L198 90" stroke="#4a4a40" stroke-width="1.4"/><path d="M186 88 Q188 78 198 79 Q206 81 204 90 Q196 93 186 88Z" fill="#7d8ea6"/>
     <path d="M201 81 Q196 73 201 68 Q204 64 201 60" fill="none" stroke="#9aa8bc" stroke-width="3.4" stroke-linecap="round"/><circle cx="202" cy="60" r="2.8" fill="#e8ecf0"/><path d="M204 60 L213 62 L204 62Z" fill="#e8b830"/><path d="M201 58 L196 57" stroke="#2b2b2b" stroke-width="1.4"/>` +
    [214, 222, 230, 240, 250, 258, 268, 278, 290, 300].map((x, i) => `<path d="M${x} 122 Q${x - 1} ${104 - (i % 3) * 4} ${x + 1} ${96 - (i % 3) * 4}" stroke="#5f7f3a" stroke-width="1.6" fill="none"/>${i % 2 ? `<rect x="${x - 1.4}" y="${92 - (i % 3) * 4}" width="3.4" height="9" rx="1.6" fill="#7a4e2c"/>` : ''}`).join('') +
    [6, 18, 32, 50, 64, 84, 100, 316, 330, 344, 360, 376, 392].map((x, i) => `<path d="M${x} 124 Q${x + 2} ${112 - (i % 3) * 3} ${x - 2} ${106 - (i % 3) * 3}" stroke="${i % 2 ? '#8aa860' : '#b8a860'}" stroke-width="1.8" fill="none"/>`).join('') +
    `<path d="M0 118 L400 114 L400 121 L0 125Z" fill="#a37a4e"/><path d="M0 118 L400 114" stroke="#4a3220" stroke-width="1.6"/><path d="M0 125 L400 121" stroke="#4a3220" stroke-width="1.6"/>` +
    [...Array(40)].map((_, i) => `<path d="M${i * 10} ${118 - i * .1} V${125 - i * .1}" stroke="#6a4a2c" stroke-width="1"/>`).join('') +
    `<path d="M0 112 L400 108" stroke="#5e4228" stroke-width="1.6"/>${[...Array(11)].map((_, i) => `<path d="M${i * 40} ${112 - i * .4} V${118 - i * .4}" stroke="#5e4228" stroke-width="1.6"/>`).join('')}` +
    `<path d="M0 125 L400 121 L400 130 L0 130Z" fill="#6f8a4a"/>`),

};
