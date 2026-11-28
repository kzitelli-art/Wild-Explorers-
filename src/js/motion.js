/* Motion that explains: where a sheet came from, where a specimen went. Never blocks the game. */
const reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
let last = { x: 0, y: 0, t: -1e9 };
if (typeof document !== 'undefined') document.addEventListener('pointerdown', e => { last = { x: e.clientX, y: e.clientY, t: performance.now() }; }, { capture: true, passive: true });

/** the point he last tapped, if it was just now */
export function recentTap() { return performance.now() - last.t < 700 ? last : null; }

/** a sheet has just been shown: grow it from the tapped spot (the CSS rise is the fallback) */
export function sheetFrom(card) {
  card.style.transformOrigin = '';
  const p = recentTap();
  if (!p || reduced()) return;
  const r = card.getBoundingClientRect();
  if (!r.width || p.x < r.left - 400 || p.x > r.right + 400 || p.y < r.top - 400 || p.y > r.bottom + 400) return;
  card.style.transformOrigin = `${Math.round(p.x - r.left)}px ${Math.round(p.y - r.top)}px`;
  card.classList.add('grow');
}

/** a sheet is leaving: a throwaway copy of the card fades down where it was */
export function sheetLeaves(card) {
  if (reduced()) return;
  const r = card.getBoundingClientRect();
  if (!r.width || !r.height) return;
  const g = card.cloneNode(true);
  g.removeAttribute('id'); g.setAttribute('aria-hidden', 'true'); g.inert = true;
  g.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
  g.querySelectorAll('button,a,input,summary').forEach(n => n.setAttribute('tabindex', '-1'));
  g.classList.add('card-ghost');
  g.style.cssText += `;position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${Math.min(r.height, innerHeight - r.top)}px;margin:0;overflow:hidden;pointer-events:none;z-index:201;max-width:none`;
  document.body.appendChild(g);
  const end = () => g.remove();
  try { g.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(14px)' }], { duration: 160, easing: 'ease-out' }).onfinish = end; } catch (e) {}
  setTimeout(end, 260);
}

/** a copy of an animal's drawing shrinks from `from` to the Museum tab, which pulses once on landing */
export function flyToMuseum(from) {
  try {
    if (reduced() || !from || !from.getBoundingClientRect) return;
    const tab = document.querySelector('.tab[data-v="museum"]');
    if (!tab) return;
    const a = from.getBoundingClientRect(), b = tab.getBoundingClientRect();
    if (!a.width || !b.width) return;
    const g = from.cloneNode(true);
    g.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
    g.removeAttribute('id'); g.setAttribute('aria-hidden', 'true');
    g.style.cssText = `position:fixed;left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;margin:0;pointer-events:none;z-index:400;transform-origin:0 0;will-change:transform,opacity`;
    document.body.appendChild(g);
    const s = Math.max(.12, 28 / Math.max(a.width, a.height));
    const dx = b.left + b.width / 2 - (a.left + a.width * s / 2), dy = b.top + b.height / 2 - (a.top + a.height * s / 2);
    const end = () => g.remove();
    g.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${dx}px,${dy}px) scale(${s})`, opacity: .9, offset: .85 }, { transform: `translate(${dx}px,${dy}px) scale(${s * .6})`, opacity: 0 }],
      { duration: 400, easing: 'cubic-bezier(.3,.1,.3,1)' }).onfinish = end;
    setTimeout(end, 700);
    tab.animate([{ scale: 1 }, { scale: 1.12 }, { scale: 1 }], { delay: 340, duration: 260, easing: 'ease-out' });
  } catch (e) {}
}
