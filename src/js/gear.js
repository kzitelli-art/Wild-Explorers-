/* GEAR LADDERS: the cup, the creek net and the rod each get better as he finds more animals with them.
   Nothing is stored: a level is a pure function of the save. The best one he has is simply the one in use.
   Counts are animals found (any state but just-spotted) whose habitat uses that catching verb. */
import { SPECIES, HABITATS } from './data.js';
import { S } from './state.js';

export const LADDERS = {
  hands: { kitId: 'cup', encounter: 'scatter', steps: [10, 30], noun: 'animal', via: 'with the cup',
    names: ['Catching cup', 'Field gloves', 'Pro gloves'], icons: ['cup', 'glove1', 'glove2'],
    lines: ['', 'you grab a little wider', 'you grab wider and the cup is ready sooner'] },
  net: { kitId: 'waders', encounter: 'drift', steps: [8, 20], noun: 'creek animal', via: '',
    names: ['Waders', 'Wide net', 'Long-handled net'], icons: ['waders', 'net1', 'net2'],
    lines: ['', 'your net is a little wider', 'your net is wider still'] },
  rod: { kitId: 'rod', encounter: 'fish', steps: [5, 15], noun: 'fish', via: '',
    names: ['Fishing rod', 'Strong rod', 'Pro rod'], icons: ['rod', 'rod1', 'rod2'],
    lines: ['', 'the line is harder to snap and fish bite longer', 'the line is harder still to snap and fish bite longer'] },
};
export const TOOLS = Object.keys(LADDERS);
export const toolOfKit = id => TOOLS.find(t => LADDERS[t].kitId === id) || null;

/** animals found (not just spotted) in habitats that use this tool's catching verb */
export function foundWith(tool, st = S) {
  const enc = LADDERS[tool].encounter;
  return SPECIES.filter(s => { const f = st.found[s.id]; const h = HABITATS[s.habitat];
    return f && f.state !== 'spotted' && h && h.encounter === enc; }).length;
}
/** 0, 1 or 2 */
export function gearLevel(tool, st = S) {
  const n = foundWith(tool, st); return LADDERS[tool].steps.filter(x => n >= x).length;
}
/** the picture, name, pips and next step for one tool */
export function gearStatus(tool, st = S) {
  const L = LADDERS[tool], n = foundWith(tool, st), level = gearLevel(tool, st), next = L.steps[level];
  const left = next == null ? 0 : next - n;
  return { tool, level, n, step: next == null ? 0 : next, name: L.names[level], icon: L.icons[level], line: L.lines[level],
    nextName: next == null ? '' : L.names[level + 1], left,
    nextLine: next == null ? '' : `Find ${left} more ${L.noun}${left === 1 ? '' : 's'}${L.via ? ' ' + L.via : ''} for the ${L.names[level + 1].toLowerCase()}.` };
}
/** multipliers for what the best tool he has does. All small: older players stay challenged. */
export function gearFx(st = S) {
  const h = gearLevel('hands', st), n = gearLevel('net', st), r = gearLevel('rod', st);
  return { grab: 1 + .12 * h, recover: 1 - .1 * h, net: 1 + .15 * n, pull: 1 - .12 * r, window: 1 + .1 * r, hands: h, netLv: n, rod: r };
}

/* ---------- the drawings: each tool looks different at each level, like Poke, Great and Ultra Balls ---------- */
/** the catching cup seen from above, D wide, rim radius R. Plain clear cup; green rim and a handle; gold rim and a gripped handle. */
export function cupSvg(D, R, lv = 0) {
  const c = D / 2, tint = lv === 2 ? 'var(--gold)' : 'var(--go)';
  const handle = lv === 0 ? '' : `<g class="handle" transform="rotate(45 ${c} ${c})"><rect x="${c + R - 3}" y="${c - 5}" width="${R * (lv === 2 ? .72 : .5)}" height="10" rx="5" fill="rgba(40,30,20,.55)" style="stroke:${tint}" stroke-width="2.2"/>${
    lv === 2 ? [.3, .46, .62].map(k => `<path class="grip" d="M${c + R + R * k * .85} ${c - 5} v10" style="stroke:${tint}" stroke-width="2"/>`).join('') : ''}</g>`;
  return `<svg class="cupart c${lv}" width="${D}" height="${D}" viewBox="0 0 ${D} ${D}" style="overflow:visible">${handle}
  <ellipse class="rim" cx="${c}" cy="${c}" rx="${R}" ry="${R}" fill="rgba(255,255,255,${lv ? .14 : .08})" stroke="rgba(245,235,210,.75)" stroke-width="2.5"/>
  ${lv ? `<ellipse class="tintrim" cx="${c}" cy="${c}" rx="${R}" ry="${R}" fill="none" style="stroke:${tint}" stroke-width="${lv === 2 ? 5 : 4}"/>` : ''}
  ${lv === 2 ? `<ellipse class="tintrim2" cx="${c}" cy="${c}" rx="${R * .86}" ry="${R * .86}" fill="none" style="stroke:${tint}" stroke-width="1.6" opacity=".8"/>` : ''}
  <ellipse cx="${c}" cy="${c}" rx="${R * .72}" ry="${R * .72}" fill="none" stroke="rgba(245,235,210,.25)" stroke-width="1"/>
  <circle cx="${c}" cy="${c}" r="2" fill="rgba(245,235,210,.7)"/></svg>`;
}
/** the creek net, w wide: a small round dip net; a wide net with a short handle; a wide net on a long wooden pole */
export function netSvg(w, cls, lv = 0) {
  const h = w * .62, pole = lv === 0 ? '' : lv === 1
    ? `<path class="handle" d="M${w} 6 L${w + w * .22} ${-w * .3}" stroke="rgba(245,235,210,.9)" stroke-width="5" stroke-linecap="round"/>`
    : `<path class="pole" d="M${w} 6 L${w + w * .5} ${-w * 1.15}" stroke="#5b3d22" stroke-width="7" stroke-linecap="round"/><path class="polehi" d="M${w + 2} 3 L${w + w * .5 + 2} ${-w * 1.15}" stroke="rgba(255,220,160,.35)" stroke-width="2" stroke-linecap="round"/><path class="ferrule" d="M${w - 1} 8 l${w * .08} ${-w * .12}" style="stroke:var(--gold)" stroke-width="8" stroke-linecap="round"/>`;
  const stub = lv === 0 ? `<path class="handle" d="M${w} 6 L${w + 14} -10" stroke="rgba(245,235,210,.9)" stroke-width="4" stroke-linecap="round"/>` : '';
  const tint = lv === 2 ? 'var(--gold)' : 'var(--go)';
  return `<svg class="${cls} nl${lv}" width="${w + 8}" height="${h + 8}" viewBox="-4 -4 ${w + 8} ${h + 8}" style="overflow:visible">${pole}${stub}
   <path d="M0 6 Q${w / 2} ${h * (lv === 0 ? 1.6 : 1.9)} ${w} 6" fill="rgba(240,235,215,.16)" stroke="rgba(245,235,210,.5)" stroke-width="1.2"/>
   ${[.2, .35, .5, .65, .8].map(k => `<path d="M${w * k} 7 L${w * (.5 + (k - .5) * .5)} ${h * .9}" stroke="rgba(245,235,210,.3)" stroke-width="1"/>`).join('')}
   <path d="M${w * .08} ${h * .34} Q${w / 2} ${h * .8} ${w * .92} ${h * .34}" fill="none" stroke="rgba(245,235,210,.3)" stroke-width="1"/>
   <path class="rim" d="M0 6 Q${w / 2} -4 ${w} 6" fill="none" stroke="rgba(245,235,210,.95)" stroke-width="4" stroke-linecap="round"/>
   ${lv ? `<path class="rimcol" d="M0 6 Q${w / 2} -4 ${w} 6" fill="none" style="stroke:${tint}" stroke-width="${lv === 2 ? 6 : 5}" stroke-linecap="round"/>` : ''}</svg>`;
}
/** the bobber, centred on 0,0, about 20 wide: red and white; green-topped with a band; gold-topped teardrop with a stripe */
export function bobberSvg(lv = 0) {
  const top = lv === 0 ? '#e2412f' : lv === 1 ? 'var(--go)' : 'var(--gold)';
  const body = lv === 2 ? 'M0 -14 Q13 -2 10 6 Q8 12 0 12 Q-8 12 -10 6 Q-13 -2 0 -14Z' : 'M-10 0 A10 10 0 1 1 10 0 A10 10 0 1 1 -10 0Z';
  const cap = lv === 2 ? 'M0 -14 Q9 -6 10.5 0 H-10.5 Q-9 -6 0 -14Z' : 'M-10 0 A10 10 0 0 1 10 0Z';
  return `<g class="bobart b${lv}"><ellipse cx="0" cy="6" rx="13" ry="4" fill="rgba(0,0,0,.25)"/><path d="${body}" fill="#f4f1ea" stroke="#2b2620" stroke-width="2"/>
    <path d="${cap}" style="fill:${top}" stroke="#2b2620" stroke-width="2"/>${lv ? `<path d="M-9 5 H9" stroke="#2b2620" stroke-width="2"/>` : ''}${lv === 2 ? `<path d="M-6 -4 Q-3 -9 0 -10" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".8"/>` : ''}
    <rect x="-1.5" y="-${lv === 2 ? 21 : 17}" width="3" height="8" fill="#2b2620"/></g>`;
}

/* a small handle for tests, like window.__cc */
if (typeof window !== 'undefined') window.__gear = { gearLevel, gearFx, gearStatus };
