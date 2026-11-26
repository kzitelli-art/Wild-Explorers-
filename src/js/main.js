import { BUILD, TUNING } from './config.js';
import { S, loadStored } from './state.js';
import { initTabs, initSpeech, whenShown, toast } from './ui.js';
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
whenShown('field', () => { if (!document.getElementById('map').hidden) toMap(); });
initField(); initTrail(); initMuseum(); initBackup(); initShell(); initSound(document.getElementById('mute'));

const boot = loadStored();
toMap(); renderCase(); renderGuide(); tally();
if (boot.locked) toast('This collection was saved by a newer version of the game. Nothing will be changed.');

// for tests and for poking at from the console; the game itself never reads this
window.__cc = { BUILD, TUNING, S, F, RASTER, RENDERER, boot, buildExport, progress, enterHabitat, trail, TRAIL_TUNE };
