/* ============ SOUND ============
   Every sound is made in the page from oscillators and filtered noise, so
   there are no audio files and it works with no signal. The context starts
   on his first touch, which is the only time Safari allows it. A speaker
   button in the top bar turns it all off; that choice is remembered. */
let ctx = null, master = null, noiseBuf = null, muted = false;
try { muted = localStorage.getItem('cc-muted') === '1'; } catch (e) {}
const loops = {};

function ready() {
  if (muted) return false;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try { ctx = new AC(); } catch (e) { return false; }
    master = ctx.createGain(); master.gain.value = 0.55; master.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx.state !== 'closed';
}
const env = (g, t, a, peak, dur) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); };
function tone(f0, f1, dur, peak = 0.3, type = 'sine', when = 0) {
  if (!ready()) return;
  const t = ctx.currentTime + when, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  env(g, t, 0.008, peak, dur); o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, peak = 0.3, freq = 1800, q = 0.8, type = 'bandpass', when = 0) {
  if (!ready()) return;
  const t = ctx.currentTime + when, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noiseBuf; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q;
  env(g, t, 0.01, peak, dur); s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random()); s.stop(t + dur + 0.02);
}

export const SFX = {
  step: () => noise(0.07, 0.07, 900 + Math.random() * 500, 1.2),
  splash: () => noise(0.16, 0.12, 2400, 0.7),
  rustle: (vol = 1) => { for (let i = 0; i < 4; i++) noise(0.09, 0.12 * vol, 3200 + Math.random() * 2500, 0.9, 'bandpass', i * 0.055 + Math.random() * 0.02); },
  thud: () => { tone(150, 46, 0.24, 0.5); noise(0.2, 0.2, 500, 0.6, 'lowpass'); },
  pop: () => { tone(420, 880, 0.11, 0.3); tone(880, 1320, 0.1, 0.16, 'sine', 0.07); },
  miss: () => tone(220, 150, 0.13, 0.14, 'triangle'),
  curl: () => tone(700, 500, 0.06, 0.12, 'triangle'),
  chime: () => { tone(784, 784, 0.25, 0.2); tone(1047, 1047, 0.3, 0.2, 'sine', 0.11); tone(1319, 1319, 0.42, 0.18, 'sine', 0.22); },
  found: () => { tone(660, 990, 0.14, 0.2); tone(990, 1320, 0.2, 0.17, 'sine', 0.1); },
  munch: () => { for (let i = 0; i < 3; i++) noise(0.06, 0.2, 1400, 2, 'bandpass', i * 0.11); tone(523, 784, 0.3, 0.16, 'sine', 0.36); },
  nope: () => { tone(300, 240, 0.12, 0.16, 'triangle'); tone(240, 190, 0.16, 0.16, 'triangle', 0.13); },
  yawn: () => tone(520, 240, 0.7, 0.12, 'sine'),
  squeak: () => { for (let i = 0; i < 3; i++) tone(2300 + i * 140, 1700, 0.07, 0.11, 'sawtooth', i * 0.09); },
  pin: () => { tone(1800, 1200, 0.04, 0.12, 'square'); noise(0.05, 0.12, 4200, 1.5, 'bandpass', 0.02); },
  unpin: () => { tone(900, 1500, 0.07, 0.08, 'triangle'); },
  plip: () => { tone(620, 380, 0.1, 0.14); noise(0.12, 0.08, 2600, 0.8, 'bandpass', 0.03); },
  bite: () => { noise(0.2, 0.2, 1600, 0.7); tone(200, 150, 0.16, 0.14, 'square', 0.02); tone(260, 200, 0.14, 0.12, 'square', 0.12); },
  reel: () => tone(160 + Math.random() * 40, 140, 0.035, 0.05, 'sawtooth'),
  creak: () => tone(95, 80, 0.18, 0.07, 'sawtooth'),
  snap: () => { tone(900, 90, 0.22, 0.2, 'sawtooth'); noise(0.12, 0.15, 3000, 1.5); },
  buzz: () => { tone(150, 140, 0.32, 0.12, 'sawtooth'); tone(300, 280, 0.32, 0.05, 'square'); },
  cricket: () => { for (let i = 0; i < 3; i++) tone(4300, 4200, 0.035, 0.05, 'sine', i * 0.055); },
};

/** a steady background sound whose loudness follows what is happening (water near the creek) */
export function ambient(name, level) {
  if (!ready()) return;
  let L = loops[name];
  if (!L) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; s.loop = true; f.type = 'bandpass'; f.frequency.value = name === 'water' ? 1100 : 500; f.Q.value = 0.5;
    g.gain.value = 0; s.connect(f); f.connect(g); g.connect(master); s.start();
    L = loops[name] = { g };
  }
  L.g.gain.setTargetAtTime(Math.max(0, Math.min(0.2, level)), ctx.currentTime, 0.25);
}
export function hush() { for (const L of Object.values(loops)) if (ctx) L.g.gain.setTargetAtTime(0, ctx.currentTime, 0.15); }

export const isMuted = () => muted;
export function setMuted(m) {
  muted = !!m; try { localStorage.setItem('cc-muted', muted ? '1' : '0'); } catch (e) {}
  if (muted) hush(); else ready();
}
export function initSound(btn) {
  const paint = () => { btn.setAttribute('aria-pressed', String(!muted)); btn.classList.toggle('off', muted); btn.setAttribute('aria-label', muted ? 'Turn sound on' : 'Turn sound off'); };
  btn.onclick = () => { setMuted(!muted); paint(); if (!muted) SFX.pop(); };
  paint();
  const unlock = () => ready();
  addEventListener('pointerdown', unlock, { passive: true }); addEventListener('touchend', unlock, { passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); });
}
