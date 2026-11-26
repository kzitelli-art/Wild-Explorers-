# Playtest: what to try on the iPad

Nothing below has been run in real Safari. Chromium passed all of it headless at 390×844, 820×1180 and 1280×800.
Tick these off after each deploy and send back anything that fails, with a screenshot.

## Before you deploy (once)

1. **Export Zayn's collection from the current game first**: Museum → Backup → Export a copy. Do it in the Safari tab and again from the Home Screen icon if he uses both; they are separate collections. Keep the files. Send me one and it becomes the test fixture in place of the one I generated.
2. `npm install`, then `npm run build`.
3. Drag the whole **`dist` folder** onto Netlify, not just `index.html`. The extra files (`sw.js`, manifest, icons) are what make it open offline.

## After Phase 0 (build with the split source)

### His collection survives
- [ ] Open the game where he normally plays. Museum: every specimen is where he left it, same angle, same pins.
- [ ] Labels still say "Found by Zayn" and "Mercer County Park, NJ".
- [ ] The tally line (top right) shows the same collected and mastered counts as before.
- [ ] Guide: open one animal he has a wild-find photo on. The photo is still there.
- [ ] If anything is missing, **stop and tell me**. Do not tap Start over. The old save is still on the device under a backup key and I can recover it.

Expected differences: a few sizes changed because the typical lengths were corrected (the harvestman now reads about 6 mm, body only, instead of 45). Some guide text changed in the fact pass.

### Offline
- [ ] With signal: open from the Home Screen icon once, close it.
- [ ] Airplane mode on. Open from the Home Screen icon. It should load and be playable.
- [ ] Handwriting-style labels and typewriter specimen labels look the same offline as online.
- [ ] If he plays from a Safari tab rather than the icon, tell me. Offline is only reliable from the icon.

### Read-aloud
- [ ] Catch something, tap "Give me a clue", tap the round speaker on the clue. It should read that clue.
- [ ] Tap the speaker again mid-sentence: it stops.
- [ ] Guide → any animal: speakers on the lead fact and each "More about it" line.
- [ ] Is the voice acceptable? Is the speed right for him? (Silent switch does not mute it; volume does.)
- [ ] Does he use it on his own?

### The fixes
- [ ] The "Add this to the Home Screen" bar (Safari tab only) no longer sits on top of the buttons at the bottom of a sheet.
- [ ] Museum → Backup: "Whose museum is this" and "Playing at" are there. Add "Loyalhanna Creek, PA" style places as you like. New catches are stamped with "Playing at".
- [ ] Type in those fields: Safari should not zoom in.

### Speed (settles the canvas question)
Play one full round at each address and screenshot the green box at the bottom-left at the end of the round:
- [ ] `…/?renderer=img&debug=1` (first line should say `renderer img   raster 30`)
- [ ] `…/?renderer=svg&debug=1`
- [ ] Did either feel slow during the scramble? The numbers that matter are `worst` and `>34ms`.

### Still the same as before (should be)
- [ ] Pinch-zoom by accident: "Tap to fit the screen" appears and works.
- [ ] Rotate the iPad mid-game: the patch redraws, nothing is stranded off-screen.
- [ ] Round length, cup delay and creature speeds feel unchanged.

## Questions I still need answered
1. Home Screen icon or Safari tab?
2. What has Zayn said or done since July that should change the order of work?
3. Which real places besides Mercer County Park and Loyalhanna Creek?
4. The full address of the Netlify site.
