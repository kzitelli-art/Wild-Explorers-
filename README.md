# Wild Explorers

A nature game for a six-year-old explorer, played on an iPad in Safari. Walk a trail, turn over logs and stones, catch what scatters out, name it from clues about how it lives, and arrange it in your own museum case. Four worlds (Chestnut Ridge in Pennsylvania, the Amazon, the Sonoran Desert, Madagascar), 362 real animals, every fact sourced.

Live: https://thebugcatcher.netlify.app

## Where to start

- `CLAUDE.md`: the hard rules (never lose a save, every fact has a source, Safari rules).
- `DESIGN.md`: the design direction and the visual system.
- `DECISIONS.md`: every decision, newest last.
- `PLAYTEST.md`: what to try on the iPad.
- `HANDOFF.md`: the original plan and a current-state note.

## Commands

```bash
npm install
```

```bash
npm run build
```

```bash
npm test
```

Deploy: `node tools/pack-deploy.mjs <dir>`, then deploy that folder to the Netlify site (it carries the online-saves function).

## Branches

- `main`: what is live.
- `parked/animal-calls`: "hear an animal before you see it", built but not shipped.
