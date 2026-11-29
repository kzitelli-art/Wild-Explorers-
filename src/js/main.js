import { BUILD, TUNING } from './config.js';
import { renderBadges } from './badges.js';
import { initSync, saved as syncSaved } from './sync.js';
import { resetTouch } from './museum.js';
import { initStamina, paint as paintStamina } from './stamina.js';
import { S, loadStored } from './state.js';
import { initExplorers } from './explorers.js';
const QS0 = new URLSearchParams(location.search);
import { initWho, showWho, isChoosing, currentId } from './who.js';
import { museum } from './museum.js';
import { initTabs, initSpeech, whenShown, whenTappedAgain, toast, show } from './ui.js';
import { initDebug, RASTER, RENDERER } from './render.js';
import { F, initField, toMap, enterHabitat } from './field.js';
import { renderMe, paintFace } from './me.js';
import { quickOutfit } from './character.js';
import { renderBackpack, checkGear } from './backpack.js';
import { pickFish } from './encounters/fish.js';
import { SITES } from './data.js';
import * as progress from './progress.js';
import { initMuseum, renderCase } from './museum.js';
import { renderGuide, tally } from './guide.js';
import { initBackup, buildExport } from './backup.js';
import { initShell } from './shell.js';
import { initSound } from './sound.js';
import { initTrail, T as trail, TRAIL_TUNE } from './trail.js';

initTabs(); initSpeech(); initDebug(); initStamina();
// his face in the top bar opens the quick outfit sheet; Me (and the grown-ups' part) is one tap on from there
document.getElementById('mebtn').onclick = () => quickOutfit();
whenShown('museum', () => { resetTouch(); renderCase(); });
whenShown('guide', () => renderGuide());
whenShown('me', renderMe);
whenShown('badges', renderBadges);
whenShown('backpack', renderBackpack);
whenTappedAgain('field', () => { if (document.getElementById('map').hidden) toMap(); });
whenShown('field', () => { if (!document.getElementById('map').hidden) toMap(); });
initField(); initTrail(); initMuseum(); initBackup(); initShell(); initSound(document.getElementById('mute'));

let boot = { fresh: true };
const enter = r => {
  boot = r || boot; if (window.__cc) window.__cc.boot = boot;
  museum.sel = null; paintFace(); show('field'); toMap(); renderCase(); renderGuide(); tally();
  if (r && r.place && !(QS0.get('start') === 'map')) enterHabitat(r.place);      // straight back to where he was
  if (!boot.locked) checkGear();
  if (boot.locked) toast('This collection was saved by a newer version of the game. Nothing will be changed.');
};
initWho(enter);
addEventListener('cc-who', () => {
  paintStamina();
  if (F.phase === 'freeze' || F.phase === 'run') return toast('Finish this turn first.');
  toMap(); showWho();
});
// every opening starts on the title screen: one tap on Play
const ix = initExplorers();
if (ix.current) { const r = loadStored(); boot = r; }
showWho();
// online saves: off unless a grown-up turned them on. Newer saves from another device arrive here.
addEventListener('cc-saved', syncSaved);
initSync(n => { if (isChoosing()) { if (currentId()) { const r = loadStored(); boot = r; } showWho(); toast(n === 1 ? 'One explorer was updated from online.' : `${n} explorers were updated from online.`); } });

// for tests and for poking at from the console; the game itself never reads this
window.__cc = { BUILD, TUNING, S, F, RASTER, RENDERER, boot, buildExport, progress, enterHabitat, trail, TRAIL_TUNE, pickFish, SITES };
