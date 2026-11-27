/* Everything about living inside Safari: zoom recovery, the Home Screen
   hint, and the offline cache. */
import { COARSE } from './render.js';
import { $ } from './ui.js';

/* Height is not computed and clipped. Trying to pin the app to an exact
   viewport height meant any measurement error pushed a button off-screen with
   no way to reach it. The document simply scrolls: if something does not
   fit, you can still get to it. */
const STANDALONE = window.navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

/* ============ ZOOM ============
   Safari has ignored user-scalable=no since iOS 10, on purpose. Cancelling
   gesture events does not stop that. It only removes the way back out, which
   is what made a stray pinch inescapable. So we do not cancel anything. */
function fitToScreen() {
  const m = document.querySelector('meta[name=viewport]');
  if (!m) return;
  const full = 'width=device-width, initial-scale=1, viewport-fit=cover';
  m.setAttribute('content', 'width=device-width, initial-scale=1, maximum-scale=1');
  setTimeout(() => m.setAttribute('content', full), 60);
  window.scrollTo(0, 0);
}
function watchZoom() {
  const vv = window.visualViewport; if (!vv) return;
  const btn = document.createElement('button');
  btn.id = 'fitbtn'; btn.textContent = 'Tap to fit the screen';
  btn.addEventListener('click', () => { fitToScreen(); btn.classList.remove('on'); });
  document.body.appendChild(btn);
  let touching = false, autoT = null, lastAuto = 0;
  addEventListener('touchstart', () => { touching = true; }, { passive: true });
  addEventListener('touchend', () => { touching = false; }, { passive: true });
  const check = () => {
    const z = vv.scale > 1.04;
    btn.classList.toggle('on', z);
    if (z) { // sit inside the visible area, not off the side of it
      btn.style.top = (vv.offsetTop + 8) + 'px';
      btn.style.left = (vv.offsetLeft + vv.width / 2) + 'px';
    }
    clearTimeout(autoT);
    if (!z) return;
    // a stray double-tap should undo itself; wait until his fingers are off
    autoT = setTimeout(() => {
      if (vv.scale > 1.04 && !touching && Date.now() - lastAuto > 4000) { lastAuto = Date.now(); fitToScreen(); }
    }, 900);
  };
  vv.addEventListener('resize', check); vv.addEventListener('scroll', check); check();
}

/* ============ ADD TO HOME SCREEN ============
   This is the actual fix for zooming, and it also drops the Safari address
   bar, which is the other thing eating the screen. Shown once, and never on
   top of an open sheet. */
function homeScreenHint() {
  if (STANDALONE || !COARSE) return;
  try { if (localStorage.getItem('cc-hint-dismissed')) return;
    const n = +(localStorage.getItem('cc-opens') || 0) + 1; localStorage.setItem('cc-opens', String(n)); if (n < 3) return; } catch (e) { return; }
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent);
  const bar = document.createElement('div');
  bar.id = 'hshint';
  bar.innerHTML = `<div><b>Tip:</b> ${ios ? 'tap Share, then <b>Add to Home Screen</b>' : 'use the browser menu, then <b>Add to Home screen</b>'} to play full screen.</div>
   <button id="hsclose" aria-label="Dismiss">&times;</button>`;
  document.getElementById('map').prepend(bar);      // on the map only, in the page flow: never on top of play or a button
  $('hsclose').addEventListener('click', () => {
    try { localStorage.setItem('cc-hint-dismissed', '1'); } catch (e) {}
    bar.remove();
  });
}

/* ============ OFFLINE ============
   sw.js sits beside index.html and keeps a copy of the page, so a Home
   Screen install opens with no signal. If the file is not there (index.html
   deployed on its own) this quietly does nothing. */
function offline() {
  if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
  addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); });
}

/* ============ A RESTING THUMB ============
   Safari sends no click while a second finger is on the glass. A child holding
   an iPad often has a thumb resting on the screen, and then every button looks
   dead. So a quick tap on a button made while another finger is down is
   treated as the click it was meant to be. */
function restingThumb() {
  const starts = new Map();
  addEventListener('touchstart', e => { for (const t of e.changedTouches) starts.set(t.identifier, { x: t.clientX, y: t.clientY, at: Date.now(), el: t.target }); }, { passive: true });
  const end = e => {
    for (const t of e.changedTouches) {
      const s = starts.get(t.identifier); starts.delete(t.identifier);
      if (!s || e.type === 'touchcancel' || e.touches.length === 0) continue;      // a lone finger gets its click from Safari
      const btn = s.el && s.el.closest && s.el.closest('button');
      if (btn && !btn.disabled && Date.now() - s.at < 700 && Math.hypot(t.clientX - s.x, t.clientY - s.y) < 14) btn.click();
    }
  };
  addEventListener('touchend', end, { passive: true }); addEventListener('touchcancel', end, { passive: true });
}

/* ============ IF SOMETHING BREAKS ============
   An error must never leave him stuck on a sheet. The message is kept so a
   grown-up can read it on the Backup sheet and send it on. */
function safetyNet() {
  const note = msg => {
    try { localStorage.setItem('cc-last-error', new Date().toISOString() + '  ' + String(msg).slice(0, 300)); } catch (e) {}
    const el = document.getElementById('toast') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'toast' }));
    el.textContent = 'Something went wrong. Tap Trail to carry on.'; el.classList.add('on'); setTimeout(() => el.classList.remove('on'), 4000);
    document.getElementById('sheet').classList.remove('on'); document.body.classList.remove('sheet-open');
  };
  addEventListener('error', e => note((e.message || 'error') + ' @' + (e.lineno || '?')));
  addEventListener('unhandledrejection', e => note('promise: ' + (e.reason && e.reason.message || e.reason)));
}

export function initShell() {
  restingThumb(); safetyNet();
  document.documentElement.classList.toggle('inbrowser', !STANDALONE);
  watchZoom(); homeScreenHint(); offline();
}
