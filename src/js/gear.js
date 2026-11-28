/* GEAR LADDERS: the cup, the creek net and the rod each get better as he finds more animals with them.
   Nothing is stored: a level is a pure function of the save. The best one he has is simply the one in use.
   Counts are animals found (any state but just-spotted) whose habitat uses that catching verb. */
import { SPECIES, HABITATS } from './data.js';
import { S } from './state.js';

export const LADDERS = {
  hands: { kitId: 'cup', encounter: 'scatter', steps: [10, 30], noun: 'animal', via: 'with the cup',
    names: ['Catching cup', 'Field gloves', 'Pro gloves'], icons: ['cup', 'gloves', 'gloves'],
    lines: ['', 'you grab a little wider', 'you grab wider and the cup is ready sooner'] },
  net: { kitId: 'waders', encounter: 'drift', steps: [8, 20], noun: 'creek animal', via: '',
    names: ['Waders', 'Wide net', 'Long-handled net'], icons: ['waders', 'dipnet', 'dipnet'],
    lines: ['', 'your net is a little wider', 'your net is wider still'] },
  rod: { kitId: 'rod', encounter: 'fish', steps: [5, 15], noun: 'fish', via: '',
    names: ['Fishing rod', 'Strong rod', 'Pro rod'], icons: ['rod', 'rod', 'rod'],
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
  return { tool, level, name: L.names[level], icon: L.icons[level], line: L.lines[level],
    nextName: next == null ? '' : L.names[level + 1], left,
    nextLine: next == null ? '' : `Find ${left} more ${L.noun}${left === 1 ? '' : 's'}${L.via ? ' ' + L.via : ''} for the ${L.names[level + 1].toLowerCase()}.` };
}
/** multipliers for what the best tool he has does. All small: older players stay challenged. */
export function gearFx(st = S) {
  const h = gearLevel('hands', st), n = gearLevel('net', st), r = gearLevel('rod', st);
  return { grab: 1 + .12 * h, recover: 1 - .1 * h, net: 1 + .15 * n, pull: 1 - .12 * r, window: 1 + .1 * r, hands: h, netLv: n, rod: r };
}

/* a small handle for tests, like window.__cc */
if (typeof window !== 'undefined') window.__gear = { gearLevel, gearFx, gearStatus };
