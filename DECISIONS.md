# Decisions

One line per call made where the handoff was silent. Newest at the bottom.

- 2026-11-26 Tests use `node --test` with the Playwright library, driving the game through the DOM only, so the same loop runs against build `e` and every later build.
- 2026-11-26 WebKit is not installed in the build environment and could not be added, so tests run Chromium only. `npm test` picks WebKit up automatically if `playwright install webkit` has been run.
- 2026-11-26 Bundler is esbuild (dev dependency). Source is ES modules; the bundle is one unminified script so a stack trace from the iPad is readable.
- 2026-11-26 Art files are static SVG at scale 1. Gradient ids are prefixed with the creature id so two drawings inline on one page cannot collide, and so they still resolve when rasterised.
- 2026-11-26 Species ids now match the master list (`bess` becomes `bess-beetle`). This is save version 4. The old id is kept on each record as `legacyId` and drives the migration and the photo-key fallback.
- 2026-11-26 `species.json` moved to `data/master-list.json` and gained the ten game species it lacked (sowbug, rove beetle, wood cockroach, termite, beetle grub, redback salamander, elephant stag beetle, eyed click beetle, fiery searcher, glowworm). Its `sci` fields stay blank on purpose; the checked name lives on the species record.
- 2026-11-26 Before an older save is upgraded, the raw text is copied to `creek-catcher-v2.backup-v3` in localStorage. The storage key itself never changes.
- 2026-11-26 `normalise()` now keeps records for species the build does not know, instead of dropping them as build `e` did. A save from a newer build is neither loaded nor written over.
- 2026-11-26 Old photos stay under their old IndexedDB keys. They are found through a fallback and copied to the new key on first read; the old copy is never deleted.
- 2026-11-26 The player's name defaults to "Zayn" from one line in `src/js/config.js` and is editable on the Backup sheet, with "Playing at" and "Add a place". Earlier finds keep the place they were stamped with.
- 2026-11-26 "Start over" clears the collection but keeps the profile.
- 2026-11-26 Fonts are inlined as base64 woff2 from the OFL-licensed @fontsource packages: Caveat 600 only (every Caveat rule used 600) and Special Elite 400. About 140 KB of the file.
- 2026-11-26 Offline needs a service worker, and a service worker must be its own file. So `dist/` holds `index.html` (fully self-contained) plus `sw.js`, a manifest and icons. Drag the folder, not the file. The page registers `sw.js` only if it is there.
- 2026-11-26 The service worker serves the saved copy at once and refreshes in the background, so a new build appears on the second launch after a deploy, and a weak signal at the creek never blocks loading.
- 2026-11-26 The install hint hides while a sheet is open rather than moving into the page flow. The debug overlay moved to the bottom-left, takes no taps, and its counters restart at each flip instead of on tap.
- 2026-11-26 Read-aloud uses the device's own voices at 0.9 speed. Tapping a speaker again stops it. Buttons are 38 px.
- 2026-11-26 Build `e` never called `prewarm()`, a second reason its bitmap renderer never ran. It is now called at start-up. A third bug surfaced in the split: a line break inside one drawing's tag made it invalid when rasterised; the art loader now keeps the space.
- 2026-11-26 The Phase 0 split landed as one commit rather than one per fix: the fixes are a few lines each inside files that the split created, and separating them would have meant committing code that never existed on its own.
- 2026-11-26 Build id is the date plus the short git hash, with `+` when the tree has uncommitted changes.
- 2026-11-26 Fact pass: the build environment could not open source pages, only read search-result extracts. Facts were corrected against those and each record is marked `checked: "search-extract"`, not verified. FACTS.md says this at the top. A full read of the sources is still owed.
- 2026-11-26 Twelve typical lengths changed in the fact pass. Save version 5 re-scales recorded specimen sizes and best sizes by new/old length so labels and the "find a big one" goal stay consistent. Positions, pins and counts are untouched.
- 2026-11-26 The elephant stag beetle stays in the game although no New Jersey or Pennsylvania record could be confirmed: it may already be in Zayn's collection. Its text now says it mostly lives further south.
- 2026-11-26 Sources and the `checked` flag stay in the data files and FACTS.md; they are not shipped inside the page.
- 2026-11-26 Kameron asked mid-session for four regions (Chestnut Ridge in western PA, the Amazon in Brazil, two of my choice), for the character's development to be a big part, and for 100 bugs per region as badges. That reshaped Phase 1. I chose the Sonoran Desert (Arizona) and Madagascar for the strongest contrast in animals.
- 2026-11-26 The home region is Chestnut Ridge and holds the forest floor and the creek. Catches there are still stamped with the profile's "Playing at" place; catches in the far regions are stamped with the region.
- 2026-11-26 Places open through kit earned by finding animals: waders (8 forest animals) open the creek, jungle boots (12 animals anywhere) the Amazon, a night torch (18) the desert, an explorer's pack (25) Madagascar. Thresholds live in the region and habitat data. Backup has a grown-ups switch that opens everything.
- 2026-11-26 Character: a "Me" tab. Rank, five skills, kit and badges are all derived from the save, never stored, so none of it can be lost or spent. Only his chosen look (skin, hair, vest, hat) is saved, in the profile.
- 2026-11-26 Badge tiers: seen (outline), caught (bronze), studied (silver), mastered (gold). Each region's book has 100 slots. This build fills 41 in Chestnut Ridge and 10 in each other region; the page says so. Filling the rest is data plus art, and each needs a sourced fact pass, so I did not pad the books with unchecked animals.
- 2026-11-26 Rank thresholds are 0, 3, 8, 15, 25, 40, 60, 100, 200, 400 badges. Guesses; tune from Zayn.
- 2026-11-26 Creek ids follow the master list (`mayfly`, `stonefly`, `caddisfly`, `dobsonfly`, `dragonhunter`) while the names say what he actually finds (Mayfly Nymph, Hellgrammite). In Phase 3 the adult becomes a second face of the same record, and the badge is already his.
- 2026-11-26 Drift encounter: the pale lines on the water are computed from the same current the animals follow, so the skill (set the net where the line leads) is visible. The net moves slowly once it is in the water, so setting it ahead beats chasing. No clock; the round ends when the water has carried everything past. Numbers are in `TUNE` at the top of `encounters/drift.js` and are first guesses.
- 2026-11-26 Stream reading: counts kinds caught in a visit that the Save Our Streams sheet lists as sensitive, and says "a good sign", never a grade. The real index needs far more animals than three spots give, and the sheet says so. It never says the water is dirty.
- 2026-11-26 The naming choices are now drawn from the same habitat, so a desert scorpion is not offered beside a pill bug.
- 2026-11-26 The tablet play area now fills the screen (known problem 8). That exposed the fixed install hint covering the museum buttons, so the hint moved into the page flow under the tabs.
- 2026-11-26 Animals that are dangerous to handle or should not be collected (scorpions, tarantulas, big centipedes, the bullet ant, the chameleon) are photograph-and-release only, and the guide shows a short honest safety note.
- 2026-11-26 Not done from Phase 1 as written: the patch backdrops are per-habitat colour and litter only, not illustrated scenes; the map is region cards, not a drawn trail.
