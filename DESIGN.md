# Wild Explorers: design direction

Kameron, 2026-11-28: "make it as if Jony Ive designed it." That means removing until what is left feels inevitable, not decorating. This page is the standing brief for anyone changing how the game looks. `CLAUDE.md` still holds the hard rules; `DECISIONS.md` records what was chosen and why.

## Five rules

1. **One thing per screen.** Every screen answers "what do I do here?" with one obvious action. If a screen has two equal actions (pin it / let it go), they look equal and nothing else competes.
2. **The animal is the hero.** The drawings are the best thing in the game. Give them the space; let them carry the screen. Text supports a picture, never the other way round.
3. **Fewer words.** A six-year-old reads pictures. One short line beats a sentence; no line beats a line that repeats what he can see. Facts stay, one at a time.
4. **One material, one accent.** One dark ground, one light card, one accent colour that always means "tap this". Nothing else is brightly coloured except the animals and the worlds.
5. **Nothing is removed, only quieted.** Every feature stays reachable. Secondary things move one tap away (a disclosure, a "?", a quiet link) or become smaller and calmer.

## The system (tokens live in `src/polish/00-tokens.css`)

**Ground and cards**
- `--ground` the page: near-black warm brown. `--ground-2` a raised panel on it.
- `--card` light cream sheets and cards, `--card-ink` text on them, `--card-dim` quiet text on them (still 4.5:1).
- `--ink` text on the ground, `--dim` quiet text on the ground (still 4.5:1).
- `--line` hairlines. Prefer space to lines, and lines to boxes.

**Accent**
- `--go` (green) is the one "do this" colour: the primary button on every screen. `--go-ink` is its text.
- `--gold` marks what is his: the selected tab, a selected choice, earned things, stars. Never a button background except the title page's Play.
- `--bad` only for a message that something went wrong.

**Type** (plain system sans; the handwriting font only for the game's name and museum labels)
- `--t-title` 28px/1.15 800: one per screen at most.
- `--t-head` 20px/1.25 700: card and sheet headings.
- `--t-body` 17px/1.45: what he reads.
- `--t-small` 15px/1.4: the smallest anything may be.
- Sentence case everywhere. No uppercase labels, no letter-spacing tricks.

**Shape and space**
- `--r-card` 20px, `--r-ctl` 14px, pills 999px. No other radii.
- Spacing steps: 4, 8, 12, 16, 24, 32. Outer page gutter 16px on a phone, 24px on the iPad.
- One shadow for things that float (`--lift`). Flat otherwise.

**Controls**
- **Primary** (`.btn-go` look): `--go` fill, white text, 700 18px, 56px tall, pill. One per screen.
- **Equal choice**: cream fill, dark text, 2px `--line` border, same height as primary. Used when two outcomes are equally good.
- **Quiet**: no fill, no border, `--dim` text, underlined, 44px tall. For Back, Skip, Later, More.
- Tap targets 44px or more, always.

**Motion**
- Things come from where they were tapped and go to where they will live. 160-240ms, ease-out. Respect `prefers-reduced-motion`.

## Per screen: the one thing

| Screen | The one thing | Quieted or moved |
|---|---|---|
| Title | Play | "I've played before" as a quiet pill |
| Who's exploring | Tap your face | New explorer as a quiet card |
| Maker | The one question on screen | Back, Surprise |
| Pick a world | Tap a world | name pill; tasks one tap away |
| Trail | Walk | one line of help at most |
| Catch round | Catch | Leave |
| Haul | See what you caught, go on | sizes |
| Naming | Choose a name | clue |
| Reveal | The animal and its new fact; pin or let go | the rest of the card under "More about it" |
| Museum | Arrange | tools only when a piece is held |
| Field Guide | Browse animals | counts, tags |
| Badges | See your rank | stats |
| Me | Your explorer | kit, grown-ups |

## How to work on it

- CSS for one screen goes in its own file in `src/polish/`; the build appends them after `src/styles.css` in name order. Use the tokens, not new colours or sizes.
- Before and after screenshots at 390x760 and 820x1180, and read them.
- Keep ids and classes the tests use. `tests/nav.test.mjs` checks no screen is wider than a phone and no tab overlaps.
