# Drawing style for Creek Catcher animals

The player is six. He asked for more detail and more vivid colour. Each drawing is
seen at about 30 px (a badge), 60 to 120 px (the forest floor and museum), and
up to 260 px (the guide card). It has to read at all of those.

## Hard rules (the validator enforces most of these)

- One file per drawing: `art/<id>.svg`. Root element exactly
  `<svg xmlns="http://www.w3.org/2000/svg" width="W" height="H" viewBox="0 0 W H">`.
  **Keep the existing W, H and viewBox of the file you are replacing.** The game
  sizes animals from them; changing them changes how big the animal is in play.
  You may draw anywhere inside that box.
- Every `id` must start with `<id>-` (e.g. `bess-beetle-shell`), and every
  `url(#...)` must point at an id in the same file.
- No `<filter>`, `<image>`, `<text>`, `<script>`, `<foreignObject>`, no external
  links, no CSS `<style>` blocks. Gradients (`linearGradient`, `radialGradient`),
  `opacity`, `fill-opacity` and `stroke-opacity` are fine.
- Under 260 elements. Most drawings should need 40 to 140.
- Valid XML.
- Orientation: seen from above, **head at the top, tail at the bottom**, left-right
  symmetric (the game rotates the animal to face where it runs). Keep the orientation
  of the existing file: a few (snail, slug, crayfish, chameleon, moths and
  butterflies with wings spread) are already set up; keep them that way.
- Truthful: real colours and markings for that animal. Read the species record in
  `data/species/<habitat>.json` (fact, more, clues, quick, confuse) and match what it
  says (e.g. "yellow-orange patch behind the head", "red-gold rim", "chalk-white tail").
  Where the record does not say, draw what the animal really looks like. Do not invent
  markings. If two animals are "often mixed up", the difference the record names should
  be visible.

## How to make it look good

- **Shape first.** Proportions like the real animal: head, thorax, abdomen sizes;
  leg count and where legs attach (insects 6 from the thorax; spiders and kin 8;
  centipedes 1 pair per segment; millipedes 2 pairs per segment; isopods 7 pairs).
  Antennae the right length and type (clubbed, elbowed, beaded, threadlike, feathery).
- **Roundness with gradients.** Give each main body part a radial or linear gradient:
  lighter where light hits (top-left), darker towards the edges. One light direction for
  the whole drawing: top-left.
- **Outline.** A thin outline (0.6 to 1.2 at scale 1) in a darker shade of the part's
  own colour, not pure black, so the shape stays crisp on any background.
- **Shine.** Hard-shelled, shiny animals (most beetles, ants, millipedes, the salamander's
  wet skin) get one or two soft white highlights (opacity 0.25 to 0.6). Hairy or matte
  animals (wolf spider, tarantula, bumble-type textures, moths) get fine hair strokes or
  speckles instead of shine.
- **Detail that survives shrinking.** Leg segments with a visible joint and a foot,
  mandibles, eyes with a tiny highlight, wing-cover seam and grooves, body segment lines,
  spiracle dots, spots and bands. Keep strokes at least 0.5 at scale 1; skip details that
  turn into grey noise at 30 px.
- **Vivid but real.** Saturate the true colours. A black beetle is not flat #111: use a
  blue-black or brown-black gradient with a cool highlight so it reads as glossy black.
  Metallic animals (fiery searcher, ebony jewelwing, some bees) get a two- or three-stop
  gradient with a bright edge.
- **Contrast on both backgrounds.** It must read on the brown forest floor and on the
  pale museum foam. Check both on the review sheet.

## Review loop (do this for every drawing)

```
node tools/art-sheet.mjs /tmp/sheet.png <id> [<id> ...]
```

Then look at the PNG. Fix anything that looks wrong at 30 px, anything that blends into
the brown floor, and anything that does not look like the animal. Then:

```
node tools/validate.mjs
```

must report 0 errors.
