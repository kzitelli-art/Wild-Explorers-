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
  places: ['Loyalhanna Creek, PA', 'Mercer County Park, NJ', 'Home garden'],   // where real finds were made; the first is the default for a new explorer
};

export const TUNING = {
  roundSeconds: 9,        // scatter round length
  cupDelayMs: 230,        // the cup takes this long to land: tap ahead of the target (was 200; Zayn: too easy)
  recoverMs: 260,         // before the cup can drop again
  grabTouch: 42,          // grab radius in px at a 900px field (was 48)
  grabMouse: 30,
  freezeMs: 480,          // everything holds still before it scatters (was 640)
  freezeRareMs: 800,      // longer when a rare is under there (was 1000)
  rareChance: 0.28,       // per flip, on an ordinary day (tuned so about 1 animal in 18 is rare, as Kameron approved); today's luck at the spot moves it (rarity.js)
  rareMax: 0.4,
  // who is out at each time of day: multiplies an animal's chance by when it is active ("active" in its record)
  activity: { day: { day: 1.4, night: .2, both: 1 }, dusk: { day: .8, night: 1.3, both: 1 }, night: { day: .15, night: 2.4, both: 1 } },
  beginner: { until: 3, speed: .65, startle: 1.6, window: 1.4, freezeMs: 1400 },   // a brand-new explorer's first catches are gentler
  turnsPerHour: 25,       // things turned over plus casts, in any rolling hour (Kameron)
  antivenomDaily: 2,      // vials he starts each new day with
  antivenomMax: 3,
  venomRestMin: 10,       // resting after a bite with no anti-venom           // never more than this, however lucky the spot
  closeScale: 1.5,        // close-up art scale
  closeSpeed: 1.55,       // close-up speed multiplier (was 1.25)
  pace: [0.9, 1.5],       // the game keeps up with him: speed rises when he catches most of them, eases when he misses
  spook: 1.5,
  warnEvery: [1.4, 2.6],   // an animal that stings or bites warns this often (seconds)
  warnFor: 0.9,           // and stays dangerous this long
  stingMs: 1300,          // grab it while it warns and the cup is knocked away this long             // after a miss, animals near the cup run this much faster for a moment
  sizeRoll: [0.8, 1.25],  // each spawn rolls its size in this range
  masteredWeight: 0.25,   // familiar things recede
  familiarWeight: 0.55,
  familiarAt: 4,          // catches before a species counts as familiar
  bigFactor: 1.15,
};
