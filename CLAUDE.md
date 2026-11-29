# Wild Explorers (repo: creek-catcher)

A bug-catching and natural-history game for one child, Zayn (about six), played on an iPad in Safari. Owner: his dad, Kameron. Full context, code map and roadmap are in `HANDOFF.md`. Read it at the start of any session that plans work.

## Hard rules

- **Never lose a save.** Any schema change ships with a migration and a test that loads the version 3 fixture. Zayn has a real collection.
- **Runtime stays dependency-free and plays offline.** No frameworks, no CDN, no analytics. The only network calls go to our own Netlify function (`/api/sync`), and the game never needs them: (1) online saving, by a name and a secret number chosen when an explorer is made (Kameron, 2026-11-28); sign-ins are per explorer, each saving alone to his own account, and names are unique, first to claim keeps it (2026-11-29; the older family code still works for explorers with no sign-in); (2) the explorers leaderboard, which shows first name, face, level and badge count of every signed-in explorer unless a grown-up turns it off under Me. Only hashes of sign-ins are stored. Dev dependencies are fine.
- **The game is one self-contained `index.html`.** Deploy with `node tools/pack-deploy.mjs` (game in `site/`, the online-saves function beside it); dragging `dist` alone still works, without online saves.
- **Every fact has a source.** Scientific names, sizes and claims are checked against an extension, museum or natural-heritage page and recorded in the species data. A child will repeat what this game says.
- **New creature = data plus art.** If adding a species needs engine code, the engine is missing a parameter.

## Design rules (each learned the hard way)

- Inputs are visible and skills are learnable. No mechanic where the best move is to do nothing.
- The player names the creature from clues about behaviour and biology. Never ask him to read detail off the artwork.
- One catching verb per habitat, parameterised by data.
- He never has to catch anything and never has to pin anything. Release is an equal outcome.
- Nothing punishes beyond what Kameron chose: no lives, no currency, no penalty for wrong answers, no lost progress. The exceptions he asked for (2026-11-27): 25 turns per rolling hour, and a 10-minute rest after a venomous bite without anti-venom. Both stay visible and never take anything away.
- A game catch earns the museum specimen. A real-world find and a real-case mount are separate marks on the same record.
- The museum is hand-arranged and positions persist exactly. Never a grid.
- Anything he reads is plain sans, 15px or larger, contrast above 4.5:1. Offer read-aloud.

- **Scope is set (Kameron, 2026-11-28): refine, don't expand.** The framework is worlds, catching, naming, museum, Field Guide, Badges, the Backpack (gear and supplies), leaderboard and saving. New work makes these better; it does not add new systems unless he asks.
- **Items just work.** Gear is always the best he has, used automatically; supplies appear as one obvious button where they help, at the moment they help. Nothing ever requires visiting the Backpack, and nothing needs instructions: a new item explains itself in one line when it arrives.

## Safari rules

- Do not cancel gesture events, do not `position:fixed` the page, do not clip the page to a computed height. All three were tried and each trapped the player in a zoomed view.
- The page is a normal scrolling document with bounded play areas. `touch-action:manipulation` on `html`, `touch-action:none` only on play surfaces.
- Form inputs are 16px or larger, or Safari zooms on focus.
- A Home Screen install is the recommended way to play and has separate storage from the tab.

## Working agreement

- Run long without asking. Where the handoff is silent, choose what fits the rules above, add one line to `DECISIONS.md`, continue. Ask only before something irreversible.
- Every commit builds and passes tests. One feature per commit.
- After visual changes, take screenshots at 390×844, 820×1180 and 1280×800 and look at them.
- You cannot test iOS Safari. Keep `PLAYTEST.md` listing what Kameron should try on the iPad.
- Zayn's reactions outrank the roadmap.

## Commands

- `npm install` once. Dev dependencies only (esbuild, two font packages). Tests use the Playwright library; `npx playwright install chromium` if it is not already on the machine.
- `npm run build` validates the data, then writes `dist/index.html` (self-contained) plus `sw.js`, the manifest and icons beside it.
- `npm test` builds, then runs unit tests and the Playwright loop at 390×844, 820×1180 and 1280×800. Screenshots land in `tests/screenshots/`.
- `npm run validate` checks species, pools, art and sources without building.
- `npm run serve` builds and serves `dist/` on http://localhost:8080 (needed to try the service worker).
- `npm run test:v0` runs the loop against the untouched build `e` (tag `v0-single-file`).

## Layout

- `src/js/` modules (`save.js` is the schema and migrations, `field.js` the patch and close-up, `encounters/` one file per catching verb), `src/styles.css`, `src/index.html`.
- `data/regions/*.json` the four regions, `data/species/<habitat>.json` species records, `data/habitats/*.json` sites, pools and encounter type, `data/research.json`, `data/master-list.json` the upstream list. `art/<id>.svg` one drawing per creature.
- `src/js/explorers.js` keeps one save per child. Explorer `p1` uses the original key `creek-catcher-v2` (Zayn's); others use `creek-catcher-v2.<id>`. Never move or rename the first.
- `src/js/progress.js` derives the character (rank, skills, kit, badges) from the save; nothing about him is stored except his look.
- `FACTS.md` says how each fact was checked. So far that is search extracts only, not full page reads.
- `tests/fixtures/v3-export.json` is a real build `e` export. Every schema change must keep `migrate()` loading it.
- Deploy: `node tools/pack-deploy.mjs <dir>`, then deploy that folder to the personal Netlify site `thebugcatcher` through the connector (a dragged-in folder carries no function, so no online saves). `sw.js` beside `index.html` is what makes a Home Screen install open with no signal.
