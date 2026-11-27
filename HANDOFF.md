# Creek Catcher: handoff for the depth upgrade

> **Read this first: where things stand on 2026-11-27.** The sections below are the original plan from 2026-11-26. Most of it has since been built, so treat them as history and `DECISIONS.md` (one line per decision, newest last) as the record of what was actually chosen. `PLAYTEST.md` lists what Kameron should try on the iPad.
>
> - **Name:** the game is now **Wild Explorers** (repo and save keys keep `creek-catcher`; never rename the save keys).
> - **Shape:** five tabs: Explore (pick a world, then walk its trail), Field Guide, Museum, Badges, Me. Four worlds (Chestnut Ridge with the real Loyalhanna layout and fishing hole, Amazon, Sonoran, Madagascar), each with several trail areas, 362 species.
> - **Code map additions since the plan:** `who.js` (explorer picker and the 3-step maker), `explorers.js` (one save per child), `map.js` (world cards, field tasks card), `trail.js` (walkable areas, A* paths, singers, buddy), `conditions.js` (season and weather), `rarity.js` (tiers, daily luck, time of day), `stamina.js` (25 turns an hour, venom rest), `encounters/fish.js` (bait, bite, reel), `museum.js` (one case per region plus a fish wall; zoom, pan, pin-to-place), `snapshot.js` (a picture of the case), `badges.js`, `me.js`, `missions.js` (two daily field tasks), `sync.js` plus `deploy/netlify/functions/` (optional family-code online saves).
> - **Data added:** `data/lifecycles.json` (young/adult pairs), `data/missions.json`, species fields `morphs` (rare colour forms, art `<id>--<morph>.svg`), `protected` (photo only), `uv` (glows under the UV flashlight), `tier`, `active`.
> - **Deploy:** `node tools/pack-deploy.mjs <dir>` then deploy that folder to the personal Netlify site `thebugcatcher` (never the OneFive site). Live since 2026-11-27: build a88c177 with the online-saves function (checked end to end). Netlify had refused deploys for a while that day ("account credit usage exceeded") until credits were sorted; batch changes into few deploys.
> - **Parked, not shipped:** branch `parked/animal-calls` (hear an animal singing before you see it). Kameron asked to polish, not expand (2026-11-27).
> - **Facts:** checked from search extracts (page fetches are blocked in the cloud sessions); notes in `research/FACTS-*.md`.

Written 2026-11-26 for Claude Code. Read this once in full, then keep `CLAUDE.md` as the standing rules.

## 1. What this is and who it is for

Creek Catcher is a browser game where a child turns over logs, bark and stones, catches what scatters out, names it from clues, and arranges it in a museum case. It was built for one player: **Zayn, about six, on an iPad in Safari**. His dad, Kameron, is the owner of this project and the person you report to.

The game mirrors something real. The family hikes often (Mercer County Park in New Jersey, Loyalhanna Creek in Pennsylvania) and keeps a physical pinned-insect display case at home. The game exists to make the outdoors more interesting, not to replace it.

**The job now:** the game works but it is shallow. One habitat, one way of catching, 29 creatures, five generic research goals per creature. Kameron wants a big increase in depth. Section 6 defines what depth means here and sections 7 and 8 lay out the work.

## 2. Current state (build `2026-07-25e`)

One file, `index.html`: 1,985 lines, about 125 KB, no framework, no build step, no runtime dependencies except Google Fonts. Saves to `localStorage`, photos to IndexedDB. Deployed by dragging the file onto Netlify. There is no git repository yet.

**What the game does today**

1. **Patch screen.** Three things to turn over, drawn from five cover types (rotting log, loose bark, flat stone, old stump, leaf litter). No timer.
2. **Close-up.** Tapping one cuts to a zoomed view. Three to six creatures (capped at four on a phone) freeze for 0.64 s, then scatter and escape off the edges. Nine seconds. The cup takes 200 ms to land, so the skill is tapping ahead of the target. A "Leave the rest" button ends the round at any time.
3. **Naming.** Each catch goes in a jar unnamed. The player picks its name from four options. Clues about behaviour and biology are revealed one at a time, hardest first. A wrong guess costs nothing and reveals the next clue. Naming it with one clue or none unlocks the scientific name.
4. **Pin or let go.** Every catch can be pinned or released. A released creature gets an equal slot as a photo card. The salamander, wolf spider and harvestman can only be released.
5. **Museum.** A freeform case: drag, rotate, pin. Position persists. Labels carry the name, size, place and "Found by Zayn".
6. **Field guide.** 29 cards, silhouettes until seen. Each entry has one lead fact, a four-row quick-facts table, three to five more facts, a look-alike comparison for some species, a field record (real-world find and real-case mount, each with date, place, note, photo), and five research checkboxes.
7. **Backup.** Versioned JSON export and import with validation, and a two-tap reset.

**What was verified on 2026-11-26.** A headless Chromium run at 1280×800, 820×1180 (touch) and 390×844 (touch) completed the whole loop with no page errors: load, flip, catch, name, pin or release, museum, guide, detail sheet, save written at version 3. **Nothing has been verified in real Safari from this side.** All iPad knowledge comes from Kameron's screenshots.

## 3. Code map

Sections are marked with `/* ===== NAME ===== */` banners. Line numbers are for build `e`.

| Line | Section | What lives there |
|---|---|---|
| 11–324 | CSS | Base rules, then `small screens` (≤760px), tablet (761–1180px), landscape |
| 375 | `ART` | One function per creature returning inline SVG at a given scale |
| 620 | `SPECIES` | The 29 records |
| 907 | `CLUES` | Four clue strings per species, hardest to easiest |
| 942 | `SITES` | The five cover types and their weighted spawn pools |
| 957 | `RESEARCH` | Five generic goals; `mastered()` is derived from them |
| 970 | RENDERER | `?renderer=img|svg` switch, `rasterise()`, `critArt()`; `?debug=1` overlay (`perf()`) |
| 1052 | STATE | `S`, `normalise()`, `save()`, `load()` |
| 1104 | PHOTOS | IndexedDB helpers, `shrink()`, `exportSave()`, `importSave()`, `resetSave()` |
| 1240 | FIELD | `newPatch()`, `flip()`, the rAF loop, `pounce()`, `finish()`, `haul()` |
| 1585 | NAME IT | `observe()`, `reveal()`, `addSpecimen()` |
| 1669 | MUSEUM | `renderCase()`, `hookDrag()` |
| 1747 | GUIDE | `renderGuide()`, `detail()`, `recordForm()`, `tally()` |
| 1917 | ZOOM, HOME SCREEN | Zoom auto-recovery, install hint |

**Species record**

```js
{id:'bess', name:'Bess Beetle', sci:'Odontotaenius disjunctus', rank:'species',
 art:ART.bess, mount:'pin',            // pin | jar | photo (photo = release only)
 mm:35,                                // typical length; each spawn rolls 0.8–1.25x
 dash:88, startle:.9, jitter:.25,      // px/s at a 900px field, freeze seconds, swerve
 burst:false, curl:false, size:4,      // stop-start runner, curls when missed, hit bonus
 rare:true,                            // optional; rares are held out of the normal draw
 quick:{Group, Eats, Job, Young}, fact:'…', more:['…'], confuse:{who, how}}
```

`SITES[key] = {name, verb, n:[min,max], pool:{speciesId: weight}}`. `CLUES[id] = [four strings]`.

**Save schema, version 3**

```js
localStorage['creek-catcher-v2'] = {
  found:    { [id]: {state:'spotted'|'caught'|'studied', place,
                     wild:null|{date,place,note,photo:bool},
                     physical:null|{date,place,note,photo:bool}} },
  placed:   [ {id, mm, mul, x, y, rot, pinned, released} ],
  research: { [id]: {n, sites:[siteKey], onsight, best} },
  meta:     {version:3, saved:ISO}
}
```

Photos are JPEG data URLs in IndexedDB database `creek-catcher-photos`, store `p`, key `<id>:wild` or `<id>:physical`. Export files wrap this as `{app:'creek-catcher', version, exported, photos, summary, data}`. "Mastered" is derived, never stored. On iOS a Home Screen install has separate storage from the Safari tab, so export and import is the only bridge between them.

**Tuning values that set the feel:** round length 9 s; cup delay 200 ms; recovery 260 ms; grab radius 48 px touch, 34 px mouse; freeze 640 ms (1,000 ms when a rare is present); rare chance 14% per flip; close-up art scale ×1.5 and speed ×1.25; mastered species spawn at a quarter weight, species caught four or more times at about half.

**Also in the folder:** `species.json`, a 109-species master list (group, tool, habitat, role, specimen type, rarity, season, safety tier, one-line hook, build tier). It is the raw material for new habitats. Its ids (`bess-beetle`) do not match the game's ids (`bess`), and every `sci` field is blank on purpose.

## 4. Settled design rules

These were each learned by getting it wrong first. Do not reopen them without Kameron.

1. **Inputs must be visible and skill must be learnable.** The first catch mechanic rewarded moving slowly. The best move was to do nothing, and the input was invisible. It was scrapped.
2. **The player names the creature. The game never quizzes him on the artwork.** Clues describe behaviour, habitat and biology. A question that depends on reading a small moving picture is a bad question.
3. **One catching verb per habitat, driven by data.** A new creature is a data record and a drawing, never new game code.
4. **Never required to catch, never required to pin.** Zayn was upset at pinning a salamander. Release is an equal outcome, and walking away is always allowed.
5. **Nothing punishes.** No lives, no currency, no penalty for a wrong answer, no losing progress. Failure adds information.
6. **The game catch earns the museum specimen. Real life adds provenance.** In-game catch, wild find and real-case mount are three independent marks on one species record. Never merge them.
7. **Familiar things recede.** Mastered species spawn less and stop asking to be named.
8. **The museum is hand-arranged.** Never a grid of slots. Exact positions persist.
9. **Type must be readable by a six-year-old.** Plain sans, 15 px minimum for anything he reads, contrast above 4.5:1. The typewriter face is for specimen labels only.
10. **Do not fight Safari.** `user-scalable=no` is ignored. Do not cancel gesture events, do not `position:fixed` the page, do not clip the page to a computed height. The page is a normal scrolling document with bounded play areas. Each of those was tried and each trapped the player.

## 5. Known problems (fix these first)

1. **The bitmap renderer has never worked.** `rasterise()` loads each creature's SVG as an image, but the SVG strings have no `xmlns="http://www.w3.org/2000/svg"`, so every load errors and `critArt()` silently falls back to inline SVG. Confirmed today: `RASTER.size` is 0 in `img` mode, and adding the namespace makes the image load. Any earlier `?renderer=img` versus `svg` comparison on the iPad compared SVG with SVG. Fix it, then check that gradient ids (`g1`, `hg`, `sg`…) still resolve when rasterised.
2. **Every fact in the game is unverified.** All 29 entries, including scientific names, were written from model memory with no source check. Known or likely errors: the redback salamander entry says its biomass exceeds "all the birds and mammals combined" (the usual source, Burton and Likens at Hubbard Brook in 1975, is generally cited as about twice the birds and roughly equal to small mammals; check it); the pill bug entry calls it "the only crustacean that spends its whole life on land" while the sowbug in the same game also does; the earthworm is presented as an ecosystem builder though many earthworms in northeastern forests are introduced species; harvestman `mm:45` is a leg span, not a body length; the stag beetle grub duration, the "fourteen sounds" bess beetle claim, the "heaviest beetle in the United States" Hercules claim and the "railroad worm" glowworm note all need a source. A child will repeat these. See Phase 0.
3. **The game needs the network for fonts.** Caveat and Special Elite come from Google Fonts. Offline, which is where a creek is, they fall back.
4. **Hardcoded player and place.** Zayn's name is written into the specimen labels, the reveal card, the field record headings and the export filename (six places), and every in-game catch is stamped `Mercer County Park, NJ`.
5. **The install hint covers the bottom of open sheets** (`#hshint` z-index 350 over `.sheet` at 200).
6. **`?debug=1` covers the nav tabs** on phone and tablet widths and intercepts taps.
7. **Dead state.** `finish()` writes `r.clean`, nothing reads it, and `normalise()` drops it.
8. **The tablet layout wastes space.** At 820×1180 the play area leaves a third of the screen empty, and a strip of 29 empty slots sits under it.
9. **The close-up backdrop is a placeholder.** A gradient with a faded copy of the cover object. It is now the screen he looks at most.
10. **All artwork is placeholder SVG** drawn by the previous assistant. `ART` is the swap point.
11. **No tests, no repository, no CI.** Every change so far was checked by string matching.

## 6. What "depth" means here

More creatures in the same loop is breadth. Depth is when something he already knows turns out to have more inside it, and when what he does in the game changes what he notices outside. Six kinds, in order of value:

| | Today | Deep |
|---|---|---|
| **Places** | One forest floor | Creek, night, meadow, pond. Each with its own way of catching and its own lesson |
| **Time** | Always the same afternoon | Season, time of day and weather change who is out. The game's season follows the real calendar |
| **Lives** | Each species is one drawing | Larva and adult are linked. Males and females differ. Animals leave signs. Behaviour can be witnessed |
| **Connections** | A list of animals | Who eats whom. What a rotting log is. What the creek's residents say about its water |
| **Telling** | A case he arranges | Several cases, a tour he gives aloud, his own voice on his own specimens |
| **The bridge** | A form for logging a real find | The game tells him what to look for this week at the place they actually hike |

A feature belongs in this upgrade if it deepens one of these. A feature that only adds count does not.

## 7. Phase 0: foundation

Depth will roughly triple the code and quadruple the data. Do this before any feature work.

1. **Repository.** `git init`, commit build `e` untouched as the first commit, tag it `v0-single-file`.
2. **Split the source, keep the single-file deploy.** Move to `src/` (modules for engine, field, naming, museum, guide, save), `data/` (one JSON file per habitat plus shared species data), `art/` (one SVG file per creature). A build script emits one self-contained `dist/index.html` with everything inlined. Runtime stays dependency-free. Dev dependencies are fine. The reason: Kameron deploys by dragging one file, and one file works offline by nature.
3. **Data out of code.** Species, clues, sites and research become JSON validated by a script: every species has art, four clues, at least one spawn pool, a mount type and required fact fields; every pool id exists; every `confuse.who` resolves. Reconcile ids with `species.json` and make that file the upstream list.
4. **Tests.** Playwright against the built file: the full loop at three viewports, with screenshots saved for review. Run Chromium always. Run the WebKit engine too if it installs. It is not iOS Safari but it is closer than Chromium. Unit-test `normalise()`, the save migration, spawn weighting and the validator.
5. **Save migrations.** Introduce `migrate(save)` stepping version by version. Keep a fixture of a real version 3 export and assert it loads after every schema change. Zayn has a collection. Losing it is the one unforgivable bug.
6. **Fix section 5, items 1, 3, 4, 5, 6, 7.** Inline the fonts as subsetted base64 or drop to system faces. Replace the hardcoded name and place with a profile (`player.name`, `player.places`).
7. **Fact pass.** Add `sources:[url]` to every species and verify each scientific name, size and fact against a university extension page, BugGuide, or a state natural-heritage source. Rewrite anything that cannot be sourced. Record what changed in `FACTS.md`. Every new fact from here on ships with a source.
8. **Offline.** Web app manifest, icons, and a service worker that caches the single file, so a Home Screen install opens with no signal.
9. **Read-aloud.** A speaker button on every clue, fact and guide entry using `speechSynthesis`. He is six. Most of the text is currently for a parent to read to him.

**Done when:** `npm test` passes, `npm run build` emits one file that behaves identically to build `e` plus the fixes, a version 3 export imports cleanly, and the page loads with the network disabled.

## 8. The depth roadmap

Each phase ships on its own and leaves the game deployable. Kameron deploys and Zayn plays between phases. His reactions outrank this document.

The biology in this roadmap is also from memory. Treat each animal behaviour and seasonal claim below as a design lead to be sourced before it ships, under the same rule as Phase 0, step 7.

### Phase 1: places. A trail map and the creek

- **Trail map** becomes the first screen: forest floor (existing), creek, and silhouettes of what comes later. A place opens through discovery, never currency. The creek opens after eight forest species.
- **Habitat as data.** `data/habitats/<name>.json` holds sites, verbs, roster, backdrop and one **encounter type**. The forest floor's type is `scatter`. Build the engine so an encounter type is a small module with `start`, `update`, `grab`, `end`.
- **Creek, encounter type `drift`.** He lifts a rock upstream. What was under it washes downstream in the current. He places a net in its path and holds it. The skill is reading the current, which is the same lead-the-target skill in a new form. Different creatures drift differently: stonefly nymphs cling and crawl, mayfly nymphs swim in bursts, caddisfly cases tumble, a crayfish shoots backwards, water striders skate on the surface film.
- **Roster of about twelve** from `species.json` creek and pond tiers: mayfly, stonefly and caddisfly (larva first), water strider, whirligig beetle, ebony jewelwing, fishing spider, water penny or riffle beetle, crayfish, a snail, hellgrammite as the rare, dragonhunter as the trophy.
- **The creek's lesson: the animals grade the water.** Mayflies, stoneflies and caddisflies are sensitive to pollution, so finding them is a sign of clean water. After each visit the game shows a simple stream reading built from what he found. This is a real method that volunteer stream monitors use, and it works at Loyalhanna Creek.
- **Close-up backdrop** rebuilt for both habitats (section 5, item 9).

### Phase 2: time. Seasons, night and weather

- **The game's season follows the real date**, with a parent override. Spawn pools gain `season`, `time` and `after` (rain, frost) keys.
- **Winter is content.** In late November a rotting log holds overwintering queens (bumble bee, bald-faced hornet), woolly bears, a mourning cloak tucked under bark, and fewer salamanders near the surface. Nothing is "closed for winter".
- **Night, encounter type `arrive`.** A lit sheet. Creatures arrive over time and settle. No timer. He chooses which to cup and which to watch. This is the calm habitat and the home of the big moths (luna, cecropia, polyphemus), June beetles, katydids and the dobsonfly.
- **Almanac page.** "Out now" for this week, built from the same season data. This is the first piece of the bridge.

### Phase 3: lives. Stages, signs and behaviour

- **Linked life stages.** A species gains `stages` (egg, larva or nymph, pupa, adult), each with its own art, habitat and facts. The existing generic "Beetle Grub" becomes the larva of specific beetles. Hellgrammite and dobsonfly, caterpillar and moth, nymph and dragonfly become one record with several faces.
- **The rearing jar.** One jar at a time in the museum. He can keep a caterpillar, grub or nymph and it changes over real days: feeds, pupates, emerges. He then releases or pins the adult. Nothing dies from neglect. A jar he forgets simply waits.
- **Signs.** A new kind of find that is not an animal: a cicada shell, a dragonfly exuvia on a reed, a carpenter ant's sawdust pile, bess beetle galleries, a spittlebug's foam, a mud dauber's tubes, an egg sac. They fill a "Signs" drawer and each points at who made it.
- **Witnessed behaviour.** Specific things happen during encounters and are recorded when seen: a bess beetle squeaks when cupped (use real audio or synthesise it), a click beetle flips, a pill bug rolls, a wolf spider carries young, a rove beetle raises its tail.
- **Research becomes specific.** Replace the five generic goals with three shared ones plus two to four per species drawn from stages, signs and behaviours. "Hear it squeak." "Find an adult with its grubs." "Find the shed skin." Migrate existing research progress.
- **Males and females** where they differ visibly: stag, Hercules, elephant stag, dobsonfly.

### Phase 4: connections

- **The food web.** Species gain `eats` and `eatenBy`. A board in the museum draws a line between two animals once he has caught both. The centipede hunts the springtail. The glowworm hunts the millipede. The carrion beetle carries mites.
- **The log has an age.** Fresh, soft and crumbling logs hold different communities. The same patch moves through them across sessions, so he watches succession happen.
- **Put it back.** After a close-up, one tap rolls the cover back. Spots he puts back recover. Spots left open dry out and hold fewer damp-loving animals next visit. State the consequence plainly and never scold.
- **Look-alike drawer.** Every `confuse` pair gets a side-by-side page: pill bug and sowbug, termite and ant, centipede and millipede, harvestman and spider, firefly and glowworm.

### Phase 5: telling

- **More cases.** When the first holds twelve specimens, themed cases and a Signs drawer open. Specimens move between them.
- **Give a tour.** A mode that walks the case specimen by specimen. For each one it plays his own recording if there is one, otherwise reads the lead fact aloud. Recording uses `MediaRecorder`, stored in IndexedDB beside the photos and included in export.
- **His museum.** A name he chooses, label text he can edit, a visitor book where family leave a line.
- **Knowledge in layers.** Each entry gets Quick Look (picture, three icons, one fact), Learn More (today's entry), and Young Naturalist (anatomy, range, the scientific name explained). The game should still be worth opening at nine.
- **Save the case as a picture** for printing or sending to a grandparent.

### Phase 6: the bridge

- **Places are real.** Mercer County Park, Loyalhanna Creek, home, and any he adds. Each has its own found list.
- **Hike log.** One entry per outing: date, place, weather, what was seen, photos. Wild finds attach to a hike.
- **"Look for it."** Before a hike the game offers three things to look for, chosen from the season, the place, and what he has caught in the game but never found outside. This is the feature that sends the game into the woods.
- **Field mode.** A stripped screen for the trail: big buttons, works offline, one hand, camera first, sort it out at home.
- **Profiles.** More than one child can keep a museum on the same device. "Found by" follows the profile.

### Later, not now

Meadow (encounter type `flyer`: erratic flight, a sweep of the net) and pond are the next two places and reuse everything above. A canvas renderer only if real-device numbers demand it. Real illustration or photography whenever Kameron wants to commission it.

## 9. How to work

- **Run long and decide.** Kameron wants to hand this over and come back. Where this document is silent, make the call that best fits section 4, write one line in `DECISIONS.md`, and continue. Stop and ask only before something that cannot be undone, such as a change that could not migrate an existing save.
- **Small commits, always shippable.** Every commit builds and passes tests. One feature per commit.
- **Look at it.** After any visual change, run the Playwright screenshots at phone, tablet and desktop and read them. String matching missed real bugs in this project more than once.
- **Say what you could not check.** You cannot run iOS Safari. Keep `PLAYTEST.md` current with exactly what Kameron should try on the iPad after each phase, and what to screenshot with `?debug=1`.
- **Tune from Zayn, not from taste.** The numbers in section 3 are guesses that survived a few sessions. Keep them in one config object and change them only on observed behaviour.
- **No accounts, no analytics, no network calls, no ads, no purchases.** A child's game on a family iPad.

## 10. Defaults chosen for Kameron (override any)

| Decision | Default |
|---|---|
| Source layout | Split source, built to one deployable file |
| Order | Phase 0, then creek, seasons and night, lives, connections, telling, bridge |
| Season | Follows the real date, parent override in Backup |
| Rearing jar | Real days, one jar, nothing dies |
| Voice recording | On device only, included in export |
| Profiles | Built in Phase 0 as a single profile, multi-child in Phase 6 |
| Art | Keep placeholder SVG, improve the close-up backdrop only |
| Deploy | Still one file by hand. Offer to connect the repository to Netlify |

## 11. Questions for Kameron (do not block on these)

1. Did the iPad ever feel slow during a scramble? With the renderer fixed, one round each at `?renderer=img&debug=1` and `?renderer=svg&debug=1` settles the canvas question.
2. Is he playing from the Home Screen icon or a Safari tab?
3. What has Zayn said or done since July that should change the order above?
4. Which real places should be on the map besides Mercer County Park and Loyalhanna Creek?
5. Is the Netlify site still the one in the July screenshots (address ending `ugcatcher.netlify.app`)?

## 12. First session checklist

1. Read this file, `CLAUDE.md`, and skim `index.html` top to bottom.
2. `git init`, commit the untouched file, tag `v0-single-file`.
3. Write the Playwright loop test against the untouched file and get it green. That is the safety net for the split.
4. Do Phase 0 in the order listed. Finish with `PLAYTEST.md` for Kameron.
5. Begin Phase 1.
