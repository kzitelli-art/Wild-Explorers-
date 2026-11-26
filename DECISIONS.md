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
