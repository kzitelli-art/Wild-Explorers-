/* ============ NAME IT ============
   The game never says what it is. He does. Clues come out one at a time,
   and the fewer he needs, the better the record. */
import { SPECIES, art, artFit } from './data.js';
import { S, save, player } from './state.js';
import { rOf } from './research.js';
import { $, card, openSheet, toast, spk, esc } from './ui.js';
import { renderGuide, tally } from './guide.js';
import { siteCfg, stampPlace } from './field.js';
import { museum } from './museum.js';
import { cardHtml, learned, factsOf } from './cards.js';
import { lookCloser } from './guide.js';
import { flyToMuseum } from './motion.js';
import { SFX } from './sound.js';

const RANK = ['Knew it on sight', 'Named it from one clue', 'Worked it out', 'Took some help', 'Got there in the end'];

/** the hero drawing: big, but always leaving room for the choices on a short phone */
const heroPx = (k = .27) => Math.round(Math.max(150, Math.min(300, innerHeight * k)));

export function queue(list, after) { let i = 0; const next = () => { if (i >= list.length) return after(); observe(list[i++], next); }; next(); }

/* naming only while it still teaches something */
export function needsNaming(c) {
  const f = S.found[c.s.id], r = rOf(c.s.id);
  return !f || f.state === 'spotted' || !r.onsight;
}

function observe(c, done) {
  const s = c.s, bank = s.clues || [];
  let shown = 0;
  // four names to choose between: the right one, then whatever else he has met
  const near = SPECIES.filter(x => x.id !== s.id && x.habitat === s.habitat);
  const met = near.filter(x => S.found[x.id]);
  const rest = near.filter(x => !S.found[x.id]);
  const pickFrom = [...met.sort(() => Math.random() - .5), ...rest.sort(() => Math.random() - .5)];
  const opts = [s, ...pickFrom.slice(0, 3)].sort(() => Math.random() - .5);

  const paint = () => {
    card.innerHTML = `<div class="nm">
   <div class="jarview">${artFit(s, heroPx())}</div>
   <div class="q">What have you got?</div>
   <div class="cluelist">${bank.slice(0, shown).map(t => `<div class="clue">${spk(t)}${t}</div>`).join('')}</div>
   <div class="opts">${opts.map((o, k) => `<button class="opt" data-k="${k}">${o.name}</button>`).join('')}</div>
   ${shown < bank.length ? `<button class="ghostclue" id="more">Give me a clue</button>`
                        : `<div class="say">That is every clue there is.</div>`}
   <div class="say" id="say"></div>
   <div class="measure">In the jar &middot; ${c.mm} mm &middot; under the ${siteCfg().name}</div></div>`;
    const more = $('more');
    if (more) more.onclick = () => { shown++; paint(); };
    card.querySelectorAll('.opt').forEach(b => b.onclick = () => {
      if (opts[+b.dataset.k].id === s.id) return reveal(c, shown, done);
      b.classList.add('wrong'); b.disabled = true; SFX.miss();
      if (shown < bank.length) { shown++;
        setTimeout(() => { const keep = [...card.querySelectorAll('.opt.wrong')].map(x => x.dataset.k);
          paint(); keep.forEach(k => { const el = card.querySelector(`.opt[data-k="${k}"]`);
            if (el) { el.classList.add('wrong'); el.disabled = true; } });
          $('say').textContent = 'Not that one. Here is another clue.'; }, 420);
      } else $('say').textContent = 'Not that one. Look at it again.';
    });
  };
  openSheet(); paint();
}

function reveal(c, used, done) {
  const s = c.s, prev = S.found[s.id], r = rOf(s.id);
  if (used === 0) r.onsight = true;
  // naming it from one clue or none is what unlocks the scientific name
  const earned = used <= 1;
  S.found[s.id] = { state: (prev && prev.state === 'studied') ? 'studied' : (earned ? 'studied' : 'caught'),
    place: stampPlace(),
    wild: prev && prev.wild || null, physical: prev && prev.physical || null };
  const forms = [...new Set([...((prev && prev.morphs) || []), ...(s.morph ? [s.morph.id] : [])])];
  if (forms.length) S.found[s.id].morphs = forms;
  save(); tally(); renderGuide(); SFX.chime();
  const studied = S.found[s.id].state === 'studied';
  const onlyRelease = s.mount === 'photo';   // salamanders and spiders are never pinned
  // the card teaches the next fact each time this animal is caught
  const nf = learned(s) - 1, fresh = (rOf(s.id).n || 0) > 1 && (rOf(s.id).n || 0) <= factsOf(s).length;
  // one moment: the animal, its name, the one new fact, two equal choices. The rest of the card is one tap away.
  const tpl = document.createElement('template');
  tpl.innerHTML = cardHtml(s, { fact: nf, isNew: fresh, mm: c.mm, studied });
  const tc = tpl.content.firstElementChild, artEl = tc.querySelector('.tc-art'), factEl = tc.querySelector('.tc-fact');
  artEl.querySelector('svg').outerHTML = artFit(s, heroPx(.23));    // the card's own button, drawn larger
  const heroFact = factEl.cloneNode(true); heroFact.querySelector('.tc-dots').remove();
  card.innerHTML = `<div class="rv">
  <div class="rv-hero"></div>
  <h3 class="rv-name">${esc(s.name)}</h3>
  <div class="rv-fact"></div>
  ${onlyRelease ? `<div class="release">This one goes back. ${s.releaseNote || 'A photograph is the right way to keep it.'}</div>` : ''}
  <div class="btnrow">
   ${onlyRelease ? '' : '<button class="ghost" id="pinit">Pin it in the case</button>'}
   <button id="letgo">${onlyRelease ? 'Photograph it and put it back' : 'Let it go'}</button>
  </div>
  <details class="rv-more"><summary>More about it</summary>
   <div class="rank">${RANK[Math.min(used, RANK.length - 1)]}</div>
   <div class="rv-card"></div>
   <div class="found">Found by ${esc(player())} &middot; under the ${siteCfg().name}</div>
  </details></div>`;
  card.querySelector('.rv-hero').append(artEl);
  card.querySelector('.rv-fact').replaceWith(heroFact);
  card.querySelector('.rv-card').append(tc);
  artEl.onclick = () => lookCloser(s);
  $('letgo').onclick = () => { flyToMuseum(card.querySelector('.rv-hero svg')); addSpecimen(s, c.mm, c.mul, true); toast('You put it back where you found it.'); done(); };
  const pi = $('pinit');
  if (pi) pi.onclick = () => { flyToMuseum(card.querySelector('.rv-hero svg')); addSpecimen(s, c.mm, c.mul, false); done(); };
}

export function addSpecimen(s, mm, mul, released) {
  const had = S.placed.find(p => p.id === s.id);
  if (had) { if (s.morph) { had.morph = s.morph.id; save(); } return; }      // already in the case: a rare colour form goes on show in its place
  S.placed.push({ id: s.id, mm, mul, released: !!released || s.mount === 'photo',
    x: null, y: null, rot: Math.round((Math.random() - .5) * 24), pinned: false, ...(s.morph ? { morph: s.morph.id } : {}) });
  museum.sel = S.placed[S.placed.length - 1]; save();
}
