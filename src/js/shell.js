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
  try { if (localStorage.getItem('cc-hint-dismissed')) return; } catch (e) { return; }
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent);
  const bar = document.createElement('div');
  bar.id = 'hshint';
  bar.innerHTML = `<div><b>Add this to the Home Screen</b>
   ${ios ? 'Tap the share button, then <b>Add to Home Screen</b>.'
         : 'Open the browser menu, then <b>Add to Home screen</b>.'}
   No address bar, no pinch-zooming, and the game gets the whole screen.</div>
   <button id="hsclose">Got it</button>`;
  document.body.appendChild(bar);
  document.body.classList.add('has-hint');
  $('hsclose').addEventListener('click', () => {
    try { localStorage.setItem('cc-hint-dismissed', '1'); } catch (e) {}
    bar.remove(); document.body.classList.remove('has-hint');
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

export function initShell() {
  document.documentElement.classList.toggle('inbrowser', !STANDALONE);
  watchZoom(); homeScreenHint(); offline();
}
