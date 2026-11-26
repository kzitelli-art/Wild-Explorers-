# Adding new animals to Creek Catcher (brief for helpers)

The player is six. Every animal is a badge in a book of 100 per world, so the books need filling,
with some really unusual and rare finds. Each new animal is **data plus a drawing**; no code.

## What to write (only these files)

1. `data/species/<habitat>.new.json`: a JSON array of your new records. (A `<habitat>.new.json` file
   is read as part of that habitat. Do NOT edit `<habitat>.json`; another helper is editing it.)
2. `data/habitats/<habitat>.json`: add each new id to the `pool` of 1 to 3 sites where it really lives
   (keys under `sites`). Whole-number weights: 1 for rare, 2 to 3 for others. Change nothing else there.
3. `art/<id>.svg`: one drawing per new animal, following `art/STYLE.md` exactly.
4. `research/FACTS-<habitat>-new.md`: per animal, each claim with the source URL beside it.

Do NOT edit `data/master-list.json` (the lead will add entries). Do NOT run `npm run build` or
`npm test` (they rewrite files others are testing). Use `node tools/validate.mjs` and
`node tools/art-sheet.mjs`. The only validator errors you may leave are "is not in data/master-list.json".
Keep any scripts in your own folder under the scratchpad given in your prompt.

## A record

Copy the shape of an existing record in `data/species/<habitat>.json`. Required fields:

```json
{"id": "red-eft", "name": "Red Eft", "sci": "Notophthalmus viridescens", "rank": "species",
 "mount": "photo", "mm": 70, "rare": true,
 "move": {"dash": 40, "startle": 1.6, "jitter": 0.2, "burst": false, "curl": false, "size": 6},
 "quick": {"Group": "Amphibian", "Eats": "Small insects and worms", "Job": "Hunter", "Young": "Swimming larvae in ponds"},
 "chips": {"eats": "Tiny bugs", "job": "Hunter"},
 "bits": ["Bright orange means: do not eat me.", "Its skin is mildly poisonous.", "..."],
 "fact": "...", "more": ["...", "...", "..."],
 "clues": ["hardest", "...", "...", "easiest"],
 "legs": 4,
 "safety": "observe", "safetyNote": "...", "releaseNote": "...",
 "sources": ["https://..."], "checked": "search-extract", "notes": "what mm measures; anything uncertain"}
```

- `id` lowercase-hyphenated, unique across all of `data/species/`.
- `mm`: typical body length (no legs, antennae, tails or wingspan; say in notes what you measured).
- `rare: true` for 2 to 4 per world: the trophy finds. Pick genuinely rare, strange or spectacular animals.
- `mount`: `pin` (beetles and other hard insects that collectors pin), `jar` (soft or small: larvae,
  isopods, millipedes, snails), `photo` (anything protected, dangerous, a vertebrate, or that should not be
  collected: all frogs, salamanders, lizards, snakes, scorpions, tarantulas, big centipedes, stinging wasps).
  A `photo` animal also needs `releaseNote` (one short sentence: why it goes back).
- `safety` only if it can hurt someone: `care` (pinch, bite, mild sting) or `observe` (do not touch).
  With it, `safetyNote`: one honest sentence, no scaremongering, no false reassurance.
- `move` for the catch round: `dash` 25 (very slow) to 115 (very fast); `startle` seconds it freezes
  before running (0.4 jumpy to 2.6 sluggish); `jitter` 0.1 straight to 1.8 erratic; `burst` true for
  stop-start runners; `curl` true if it rolls up or freezes when grabbed at; `size` 2 tiny to 8 big.
- Creek animals (habitat `creek`) also need `"water": "sensitive" | "moderate" | "tolerant" | null`
  (Izaak Walton League Save Our Streams groups) and `"drift": {"style": "tumble|cling|burst|dart|skate|whirl|flutter", ...}`;
  copy the numbers from an existing creek record with the same style.
- `legs`: a number, or `"many"` for centipedes and millipedes.
- `quick`: the four long fields, as in existing records.

## Short text for the trading card (this matters)

The card must be quick to read for a six-year-old. No essays.

- `chips.eats` and `chips.job`: 1 to 3 words each ("Dead leaves", "Hunter", "Recycler").
- `bits`: 4 to 6 facts, **each 10 words or fewer**, one short sentence, plain words, true, and each
  backed by a source. These are what the card shows, one new bit per catch. Make them the most
  surprising, memorable things ("It can shoot acid from its tail."). No two bits say the same thing.
- `fact` (one or two short sentences) and `more` (3 to 5, each under 20 words) are the longer
  versions for the guide's "Read more".
- `clues`: exactly 4, hardest first, about behaviour, habitat and biology, never about the picture.

## Truth

Every claim needs a source you actually saw (WebSearch results count; if a page will not open, say so
in notes). Prefer museums, universities, extension services, government wildlife pages, Animal Diversity
Web, IUCN, BugGuide for US species. Wikipedia only for unsurprising facts and never alone. Write
"one of the biggest", not "the biggest", unless a source says exactly that. If you cannot source a claim,
leave it out. The animal must really live in that world and really be found under logs, bark, stones,
leaf litter, on low trunks, or in the creek, as your sites say.

## Drawing

Follow `art/STYLE.md`. New files have no size yet: choose `width`/`height`/`viewBox` so the drawing's
longest side in units is about `mm` multiplied by 1.0 to 1.4 for mid-size animals, clamped to 24..150
(look at existing files of similar animals and match their scale so sizes in play feel consistent).
Head at the top, top-down view (frogs, lizards and salamanders top-down too). Review every drawing on
the sheet at 30 px and large, on the floor and foam. Under 260 elements, no filters, ids prefixed.
