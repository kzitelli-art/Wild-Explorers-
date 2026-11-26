import { BUILD, TUNING } from './config.js';
import { S, loadStored } from './state.js';
import { initTabs, initSpeech, whenShown, toast } from './ui.js';
import { prewarm, initDebug, RASTER, RENDERER } from './render.js';
import { F, initField, toMap, enterHabitat } from './field.js';
import { renderMe } from './me.js';
import * as progress from './progress.js';
import { initMuseum, renderCase } from './museum.js';
import { renderGuide, tally } from './guide.js';
import { initBackup, buildExport } from './backup.js';
import { initShell } from './shell.js';

initTabs(); initSpeech(); initDebug();
whenShown('museum', renderCase);
whenShown('guide', () => renderGuide());
whenShown('me', renderMe);
whenShown('field', () => { if (!document.getElementById('map').hidden) toMap(); });
initField(); initMuseum(); initBackup(); initShell();

const boot = loadStored();
toMap(); renderCase(); renderGuide(); tally();
if (boot.locked) toast('This collection was saved by a newer version of the game. Nothing will be changed.');
prewarm();

// for tests and for poking at from the console; the game itself never reads this
window.__cc = { BUILD, TUNING, S, F, RASTER, RENDERER, boot, buildExport, progress, enterHabitat };
