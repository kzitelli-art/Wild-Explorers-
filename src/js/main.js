import { BUILD, TUNING } from './config.js';
import { S, loadStored } from './state.js';
import { initExplorers } from './explorers.js';
import { initWho, showWho } from './who.js';
import { museum } from './museum.js';
import { initTabs, initSpeech, whenShown, whenTappedAgain, toast, show } from './ui.js';
import { initDebug, RASTER, RENDERER } from './render.js';
import { F, initField, toMap, enterHabitat } from './field.js';
import { renderMe } from './me.js';
import * as progress from './progress.js';
import { initMuseum, renderCase } from './museum.js';
import { renderGuide, tally } from './guide.js';
import { initBackup, buildExport } from './backup.js';
import { initShell } from './shell.js';
import { initSound } from './sound.js';
import { initTrail, T as trail, TRAIL_TUNE } from './trail.js';

initTabs(); initSpeech(); initDebug();
whenShown('museum', renderCase);
whenShown('guide', () => renderGuide());
whenShown('me', renderMe);
whenTappedAgain('field', () => { if (document.getElementById('map').hidden) toMap(); });
whenShown('field', () => { if (!document.getElementById('map').hidden) toMap(); });
initField(); initTrail(); initMuseum(); initBackup(); initShell(); initSound(document.getElementById('mute'));

let boot = { fresh: true };
const enter = r => {
  boot = r || boot; if (window.__cc) window.__cc.boot = boot;
  museum.sel = null; show('field'); toMap(); renderCase(); renderGuide(); tally();
  if (boot.locked) toast('This collection was saved by a newer version of the game. Nothing will be changed.');
};
initWho(enter);
addEventListener('cc-who', () => {
  if (F.phase === 'freeze' || F.phase === 'run') return toast('Finish this turn first.');
  toMap(); showWho();
});
// one explorer goes straight in; none, or several, start by asking who is playing
const ix = initExplorers();
if (ix.current && ix.list.length === 1) enter(loadStored()); else showWho();

// for tests and for poking at from the console; the game itself never reads this
window.__cc = { BUILD, TUNING, S, F, RASTER, RENDERER, boot, buildExport, progress, enterHabitat, trail, TRAIL_TUNE };
