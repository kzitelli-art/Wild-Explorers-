/* One place for every number that sets the feel. These are guesses that
   survived a few sessions with Zayn. Change them on observed behaviour only. */
export const BUILD = typeof __BUILD__ === 'string' ? __BUILD__ : 'dev';
export const KEY = 'creek-catcher-v2';            // never rename: this is where the collection lives
export const PHOTO_DB = 'creek-catcher-photos';

/* Build e wrote Zayn's name into the game. A save from it can only be his,
   so the migration names it. Nothing else defaults to a name. */
export const LEGACY_PLAYER = 'Zayn';

export const DEFAULTS = {
  player: '',
  places: ['Mercer County Park, NJ', 'Loyalhanna Creek, PA', 'Home garden'],
};

export const TUNING = {
  roundSeconds: 9,        // scatter round length
  cupDelayMs: 200,        // the cup takes this long to land: tap ahead of the target
  recoverMs: 260,         // before the cup can drop again
  grabTouch: 48,          // grab radius in px at a 900px field
  grabMouse: 34,
  freezeMs: 640,          // everything holds still before it scatters
  freezeRareMs: 1000,     // longer when a rare is under there
  rareChance: 0.14,       // per flip
  closeScale: 1.5,        // close-up art scale
  closeSpeed: 1.25,       // close-up speed multiplier
  sizeRoll: [0.8, 1.25],  // each spawn rolls its size in this range
  masteredWeight: 0.25,   // familiar things recede
  familiarWeight: 0.55,
  familiarAt: 4,          // catches before a species counts as familiar
  bigFactor: 1.15,
};
