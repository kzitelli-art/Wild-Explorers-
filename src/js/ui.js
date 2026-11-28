/* Small shared pieces of interface: the sheet, toasts, tabs, read-aloud. */
import { sheetFrom, sheetLeaves } from './motion.js';
export const $ = id => document.getElementById(id);
export const sheet = $('sheet'), card = $('card');

/* A card that is only for looking (the guide, backup, dress-up) can be closed with the X or by
   tapping outside it. Cards in the middle of a catch cannot, so nothing is left half-done. */
let closable = false;
export function openSheet(html, { close = false } = {}) {
  if (html != null) card.innerHTML = html;
  closable = close;
  if (close) { const x = document.createElement('button'); x.className = 'sheetx'; x.setAttribute('aria-label', 'Close'); x.innerHTML = '&times;'; x.onclick = closeSheet; card.prepend(x); }
  const fresh = !sheet.classList.contains('on');
  sheet.classList.add('on');
  if (fresh) sheetFrom(card);
  document.body.classList.add('sheet-open');
  stopSpeaking();
}
export function closeSheet() {
  if (sheet.classList.contains('on')) sheetLeaves(card);
  sheet.classList.remove('on');
  card.classList.remove('grow');
  document.body.classList.remove('sheet-open');
  stopSpeaking();
}

let toastT;
export function toast(t) {
  let el = $('toast');
  if (!el) { el = document.createElement('div'); el.id = 'toast'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); document.body.appendChild(el); }
  el.textContent = t; el.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2600);
}

export const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- tabs ---------- */
const onShow = {};
export const whenShown = (view, fn) => { onShow[view] = fn; };
let current = 'field';
const again = {};
export const whenTappedAgain = (view, fn) => { again[view] = fn; };
export function show(v) {
  if (v === current && again[v]) again[v]();
  current = v;
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('on', t.dataset.v === v));
  document.querySelectorAll('.view').forEach(s => s.classList.toggle('on', s.id === 'v-' + v));
  if (onShow[v]) onShow[v]();
}
export function initTabs() {
  sheet.addEventListener('click', e => { if (closable && e.target === sheet) closeSheet(); });
  document.querySelectorAll('.tab').forEach(b => b.onclick = () => show(b.dataset.v));
}

/* ---------- read-aloud ----------
   He is six. A speaker button sits on every clue and fact; tapping it reads
   that one piece of text, tapping again stops. Uses the voices already on the
   device, so it works with no signal. */
const SPEECH = typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
const ICON = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const plain = html => { const d = document.createElement('div'); d.innerHTML = html; return d.textContent.replace(/\s+/g, ' ').trim(); };

/** markup for a speaker button that reads `text` */
export const spk = text => `<button type="button" class="spk" aria-label="Read this aloud" data-say="${esc(plain(text))}">${ICON}</button>`;

let speakingBtn = null;
export function stopSpeaking() {
  if (SPEECH) try { speechSynthesis.cancel(); } catch (e) {}
  if (speakingBtn) speakingBtn.classList.remove('on');
  speakingBtn = null;
}
export function speak(text, btn) {
  if (!SPEECH) return;
  const again = btn && btn === speakingBtn;
  stopSpeaking();
  if (again) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US'; u.rate = 0.9;
  u.onend = u.onerror = () => { if (speakingBtn === btn) { if (btn) btn.classList.remove('on'); speakingBtn = null; } };
  speakingBtn = btn || null;
  if (btn) btn.classList.add('on');
  speechSynthesis.speak(u);
}
export function initSpeech() {
  document.documentElement.classList.toggle('nospeech', !SPEECH);
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('.spk');
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    speak(b.dataset.say, b);
  });
}
