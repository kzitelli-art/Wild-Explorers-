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

## After Phase 1 (map, four regions, creek, the Me page)

### The map
- [ ] The game opens on the map: Chestnut Ridge, Amazon Rainforest, Sonoran Desert, Madagascar.
- [ ] With his real collection, which places are open? Is anything locked that he will be upset about? (Backup → "Open every place now" opens all of it.)
- [ ] Does he understand "Find 3 more animals anywhere to earn your explorer's pack" without help? Does he try the speaker?
- [ ] "Back to the map" from a place works, and the page is at the top, not scrolled halfway.

### The creek (new way of catching)
- [ ] Lift a rock. Does he see that the pale moving lines show where the water goes?
- [ ] Does he press and **hold** to set the net, or tap as in the forest? Watch the first three rounds without coaching and tell me which.
- [ ] Is the net big enough under his finger? Can he see the animals arrive, or does his hand hide them?
- [ ] Are the animals too fast, too slow, too many? Does the round ever feel like waiting?
- [ ] Dragging the net: it follows slowly on purpose. Does that read as "the water is heavy" or as "the game is broken"?
- [ ] After the third spot the Stream reading appears. Does he listen to it? Does he ask about clean water?
- [ ] Try it at Loyalhanna Creek if you can. Does the game make him want to lift a real rock?

### The far regions
- [ ] One round each in the Amazon, the desert and Madagascar. Which animals does he react to? Which drawings does he not recognise?
- [ ] The scorpions, tarantulas and centipedes can only be photographed and put back. Does that feel fair to him?
- [ ] Naming: are the clues too hard for animals he has never seen in real life?

### Me
- [ ] Does he find the Me tab by himself? Does he change the hat and vest?
- [ ] Does he care about the rank line and the bar? About the stars on the skills?
- [ ] The badge books show 100 circles with only some filled. Motivating, or discouraging?
- [ ] Tap a filled badge: it should open that animal's page.

### Layout
- [ ] iPad portrait and landscape: the play area should now fill most of the screen. Screenshot both.
- [ ] Phone (if he ever uses one): four tabs fit on one line.

## The trail prototype (Chestnut Ridge)

Watch him the first time without helping. What he does unprompted is the whole point of this build.

- [ ] Map → Chestnut Ridge → "Walk the trail". Does he put a finger down and lead his character without being told? (The line at the bottom says to; a white hand bobs over the nearest log.)
- [ ] Does he hold and drag, or tap-tap-tap? Both work. Which does he do?
- [ ] A log wiggles and rustles. **Does he walk toward the sound?** This is the test of the whole idea.
- [ ] Does he notice the small glowing dot over a log when he is close, and touch the log?
- [ ] Sound: is it on (speaker button, top right)? Too loud, too quiet, annoying? Does the bess beetle's squeak get a reaction?
- [ ] The creek: does he try to walk in? Without waders his character stops and shakes his head. Does he understand why?
- [ ] Does he find a sunbeam (a glowing patch that appears when he is near)? Does he step into it?
- [ ] As the light goes gold and then blue: does he notice? Does he head back to the tent on his own when the fireflies come out, or keep going?
- [ ] At the tent: "Sleep until morning" or "Keep exploring"? Next morning the logs are in new places. Does he notice?
- [ ] Is walking speed right, or does crossing the woods feel slow?
- [ ] Performance: does the scrolling stutter on his iPad? If so, try the address with `?debug=1` and screenshot the green box.

## Explorers

- [ ] Open the game where Zayn plays. With only his collection on the iPad it should go straight to the map, still "Zayn", still his badges.
- [ ] Me → **Switch explorer** → **New explorer**. A sibling types their name and taps Skin, Hair, Vest and Hat. Is the name box big enough, and does Safari zoom in when typing? (It should not.)
- [ ] Play a round as the new explorer, then switch back to Zayn. His museum must be exactly as he left it. If it is not, stop and tell me.
- [ ] Close and reopen the game: it should now ask "Who's exploring?" with both cards.
- [ ] Safari tab and Home Screen icon are separate. To move Zayn into the icon: export from the tab, then in the icon Museum → Backup → Restore from a file → **Add as a new explorer**.

## Dressing up

- [ ] Me → **Dress up**. Does Zayn find it without help? Which row does he go to first?
- [ ] He should already have the trail pup, the explorer pack, the magnifying glass and the horn helmet. Does he pick the pup? Does it follow him on the trail?
- [ ] Tap a locked item (greyed, with a lock). It should read out how to earn it. Does he then go and try to earn it?
- [ ] When he earns something new mid-game, a small "New!" card appears at the bottom and the Me tab gets a gold dot. Does he notice it? Does it distract him from catching?
- [ ] Is the dress-up sheet too long to scroll on the iPad?

## Faster animals

- [ ] Is it too hard now? A good sign: he catches some, misses some, and goes straight back for another log.
- [ ] After a few good rounds the animals get quicker; after a few bad ones they ease off. Does he notice? Does it ever feel unfair?
- [ ] If it's too fast or too slow overall, tell me which: I change one number (`closeSpeed` in `src/js/config.js`).

## Animals that sting or bite

- [ ] In the desert or the Amazon, a scorpion, tarantula or bullet ant will glow red and rear up now and then. Does he notice the glow before grabbing?
- [ ] After the cup is nipped once, does he start waiting for the glow to stop? That is the skill.
- [ ] Is it frustrating or fun? Too often, too rarely?

## Questions I still need answered
1. Home Screen icon or Safari tab?
2. What has Zayn said or done since July that should change the order of work?
3. Which real places besides Mercer County Park and Loyalhanna Creek? Is Chestnut Ridge the right name for the home region if most of his real finds are at Mercer County Park?
5. Are the Sonoran Desert and Madagascar the right two extra regions, or would he rather have somewhere else?
4. The full address of the Netlify site.

## Fishing hole and museum cases (2026-11-27)
- Walk the Chestnut Ridge trail. It should look like the stretch past the cabin: creek across the middle, cabin and firepit on the left, five fishing spots along the bank to the causeway. Does Zayn recognise it? Before 5 creek animals the spots ask for a fishing rod.
- At the hole: pick a bait, tap the water to cast. Does he wait for the bobber to go under, or tap too soon? Is the "Now! Tap!" window long enough?
- Reeling: hold anywhere, let go when the line turns red. Does he figure out the letting-go by feel? How often does it snap?
- After a catch: the Museum opens on the Fish tab. Can he drag the plaques around? Do the region tabs make the bug cases easier to arrange?
- Check his existing specimens are where he left them in the Chestnut Ridge case.

## Rarity (2026-11-27)
- Rare and legendary animals should feel harder: quicker to run, fewer seconds frozen. Is a rare beetle still catchable for him, or does it feel unfair?
- Come back to the same log or fishing spot on different days: does it feel like different things live there?
- A legendary (muskie, hellbender, Gila monster...) is about 1 in 170 animals. If he never sees one after a couple of weeks, it is too rare: tell me.

## Turns and anti-venom (2026-11-27)
- Top bar: lightning = turns left this hour (25), test tube = anti-venom. Does he notice the count going down? Does running out feel fair or upsetting?
- Grab a glowing scorpion or rattlesnake on purpose: the first time uses anti-venom; with none left he rests 10 minutes. Is 10 minutes right?
- To practise without limits, a grown-up can type in the browser console: localStorage.setItem('cc-dev-unlimited','1')

## New opening, five tabs, museum zoom and pinning (2026-11-27)
- Open the game: "Who's exploring?" with Zayn's card. Tap him, then pick a world. Is it obvious without help?
- Museum: pinch to zoom out until everything fits, and in to arrange. Does pinching work smoothly on the iPad? (Not testable here: only the buttons and mouse were tested.)
- Drag a pinned beetle: the pin should pop out and it floats. Tap it: the pin goes in with a click and the label appears.
- Check his Chestnut Ridge case looks the way he left it.
- Badges and Me: does he find his merit badges on Badges, and dress-up on Me?
- Museum: the first tap on a loose specimen picks it up ("Tap to pin" shows, so he can turn it or let it go); the next tap pins it. A wobbly tap should never move anything. Two fingers on a full case should zoom, never drag pieces.

## Areas, day and night, seasons and weather (2026-11-27)
- Chestnut Ridge: cross the causeway and walk north to the Ridge-top Rocks sign; walk south from the cabin for the Meadow. Does he find the signposts on his own?
- Walk until it gets dark: do different animals turn up (salamanders, moths, scorpions in the desert)?
- With the UV flashlight (Me, field kit), turn over rocks in the desert after dark: scorpions glow.
- The world cards show the season and whether it is raining. On a rainy day the trail has rain.
- Tap the creek without waders: he should walk to his own bank, not around by the causeway.

## New character start and online saves (2026-11-27)
- On a new device (or Me, Change explorer, New explorer): three steps. Can Zayn make his own look without help? Is the welcome exciting?
- Me, For grown-ups: Turn on. Write down the family code. On a second iPad (or the Home Screen copy), make any explorer, then Me, For grown-ups, I have a code: everyone should arrive.
- Online saves need the new deploy with its function (tools/pack-deploy.mjs). Netlify credits must allow builds.

## Colour forms, life cycles and field tasks (2026-11-27)
- The world screen shows "Today's field tasks". Does Zayn notice them and want the star? Are any too hard?
- Field Guide, Life cycles: does he get that the caterpillar and the moth are the same animal?
- A rare colour form says "Rare colour: ..." when caught. They are rare (1–4 in 100), so may take days.
- Field Guide, any animal he caught: "Make it my trail buddy". Then walk a trail: does he like it following him? Does it look right turning on the iPad?
- Museum, camera button (bottom right): a picture of the whole case. On the iPad, Share should offer Save Image and Messages. Do the typewriter labels look right?

## Saving outside the browser (2026-11-28)
- World screen: tap Save online. Photograph the family code.
- Open the game in a different browser (or the Home Screen copy): on the title page tap "I have a family code", type it. Zayn and his museum should appear.
- World screen: Save my game, name and PIN. Then in another browser: title page, Sign in. Everything should come back.
- Always open the game the same way (Safari bookmark or the Home Screen icon). A link tapped inside another app can open a separate browser with its own empty storage.
## The leaderboard (2026-11-28)
- Badges tab: under the level card, "Explorers" lists everyone saving online with badges and level. Your own row is gold and says "You". With two iPads signed in, do both explorers appear?
- Pick a world: a gold pill with a trophy and your place (for example "2nd") sits beside the star tasks. Tap it: the same list opens in a sheet. With airplane mode on, nothing appears and nothing slows down.
- Me > For grown-ups: "Show Zayn on the leaderboard" On/Off. Turn it off, wait a few seconds, and check he is gone from the list on the other iPad.
- Worlds opening: on a new explorer the Sonoran Desert, Madagascar and the Amazon show dimmed with a padlock; tap one and check the sheet reads easily and the bar looks right. Does Zayn understand he has to find more animals, or does he just feel locked out?
- Find your 10th animal (any) and go to the map: is the "Sonoran Desert is open!" sheet clear, does "Go there" walk straight onto the desert trail, and does it appear only once?
## The Backpack (2026-11-28)
- Top bar: Explore, Field Guide, Museum, Backpack, Badges, and Zayn's face at the right. Tap the face: is it obvious that it opens Me? On the phone, is "Backpack" readable and is the sound button easy to find under the face?
- Open the game on a new day: a small card with a picture says what the free gift is and what it does. Does he understand what to do with a bug repellent without being told? When something stings, is the big repellent button easy to see and tap in the few seconds of the round?
- Fishing: with special bait, is the fifth bait obvious, and does he understand that it is used up per cast? Get three snakes (even just seen): does the "Snake hook!" pop appear when a venomous one is caught, and does he enjoy it?
- Gear ladders: turn over logs until Zayn has found 10 animals under them; at the end of that round a card should say "Field gloves: you grab a little wider", and the cup ring turns gold. Does the grab feel a touch wider without feeling like cheating?
- Gear ladders: check the Backpack on the iPad: the cup, waders and rod each show one picture, two dots and "Find N more ... " with no second set of items; and the creek net looks a little wider after 8 creek animals.
- Sign-ins per explorer: on the iPad, open the game once (Zayn's sign-in moves to Zayn by itself), then make Khai with his own number. Me > For grown-ups should say "Zayn saves online as Zayn" for Zayn and "Khai saves online as Khai" for Khai. On your phone, tap Existing player, type Zayn, then his number with no tick to press: only Zayn should arrive, not Khai.
- Title page: do New player and Existing player read clearly to Zayn, and does he pick the right one? Try making an explorer called "zayn" on another browser: it should say the name is taken and let you change it to "Zayn W" right above the pad.
- Walk up to a cover that sparkles and turn it over: does Zayn understand the picture and "You found ..." line, and does he go looking for more sparkles on the next day?
- Compare the cup, net and fishing rod at the three levels on the iPad: can he tell them apart at a glance, and does the cup handle stay out of the way of tapping?
- New explorer drawing: tap his face in the top bar. Does Zayn understand that tapping a hat picture puts it on him straight away, and does he find "Me & grown-ups" when you need it? Check the small face in the top bar still reads as him on the iPad.
- Wear it: when a new hat or pet is earned mid-catch, does the card at the top get in the way of naming or pinning? Does he tap Wear it, and walk into the creek to see the waders and net appear?
## Five cases per world (2026-11-30)
- Museum: under the world tabs there is now a row of case chips (Rare with a gold star, Insects, Spiders & crawlers, Reptiles, Amphibians) each with a count. On the iPad does Zayn find his animals, and does he understand the star case is the special one? On a phone, does the row slide sideways under your thumb without the page moving?
- Every animal should be exactly where he left it, just in its own case. Open each case of a world with placed animals and check nothing jumped; place a new animal and check it lands in a free spot in its own case.
- Tap the camera in a case: the picture's title should read like "Zayn's Chestnut Ridge insects case".
## The Backpack as pictures (2026-11-30)
- Open the Backpack on the iPad: without reading, can Zayn tell which gear is his (cream card, gold edge) and which is still to earn (dark outline with a bar)? Does he understand the bar and "5 / 8" as "nearly there"?
- Field gloves and Pro gloves should look like gloves (Pro has a gold cuff), Waders like wading boots. Do the gloves card and the cup he sees in the field feel like the same thing to him?
- Supplies: five round slots fill as he carries more. Does he get what the little stone-with-sparkle, star and ribbon pictures under them mean? Tap a card: does the speaker button read the line aloud clearly?
## Bartram's Garden, the fifth world (2026-12-18)
- Map: a fifth card, "Bartram's Garden", locked until he has found 10 animals. When it opens, does the celebration make sense next to the Sonoran one (both open at 10)?
- Meadow & Garden: the hive-stand board has honey bees and bumble bees, the milkweed patch has milkweed bugs and monarchs. Does he understand the stinging bees are photo only?
- Tidal Wetland needs the Tide boots (8 meadow animals), the River Dock needs the Dock rod (5 wetland animals). Do the two new pieces of kit read clearly in the Backpack?
- River Dock: the three holes are labelled The dock, 56th St pier and Cider mill rocks. Does he catch an eel or a shad (rare) and read the "born in the Sargasso Sea" and "swims up from the ocean" lines?
- All drawings are placeholder silhouettes until the art lands. The trail map and world card are placeholders too.
## Bartram's Garden trail (2026-12-18)
- Open Bartram's Garden on the iPad and walk from the house up to the meadow and the beehives, then down to the river. Does it feel like the real park (you have been there)? Is anything in the wrong place?
- The river is tall-thin like the park: does the trail scroll smoothly up and down on the iPad, with no stutter when he walks past the meadow or the farm (the ground is bigger than other worlds)?
- Walk him into the river: he should stop at the water and hear "The river is too deep". Try at a low tide and a high tide (morning vs afternoon): at low tide there is brown mud he can walk out on; at high tide the water comes up to the stones.
- Walk out along the dock, onto the Cider Mill rocks and out on the 56th St pier: can he reach each one and start fishing?
- Down in the south-east by the marsh, the net spots sit right on the river's edge. Before the tide boots, touching one should say what opens it.
- He walks round the house, the stables, the boathouse, the hives and the pond, not through them. If he ever gets stuck on one, note where.
- At dusk the house windows and the city across the river light up. Does Zayn notice?
## The old cider mill (2026-12-18)
- Sit on the old cider mill: walk Zayn onto the stone ring by the river (south-east of the house). He should settle on the rim facing the water and sit, the view slides a little toward the river, a faint wooden wheel rolls slowly round the trench, and a plaque says what the ring was for, with the speaker button. Does he understand it, and does he want to sit there?
- Walk off and he stands; walk back and he sits again (the plaque only the first time each visit). Tap the fishing spot while sitting: does fishing start without fuss?
- Scroll the whole of Bartram's Garden quickly on the iPad. It is now painted as a picture once it opens: is it smooth, and does anything look blurry, cut in strips or missing (the river's moving lines, the city lights at dusk)?
## John Heinz Refuge (2026-12-18)
- Find 15 animals anywhere: does the map card for John Heinz Refuge open with the binoculars line, and is the celebration told once?
- Inside the refuge, are the five places on the trail (logs, boards, frog pond, leaf litter, milkweed) easy to tell apart, and do dragonflies and damselflies in the marsh look different enough from each other to name?
- Do the marsh boots and creek rod show in the backpack with a picture (the boots and rod reuse the older pictures, the binoculars have their own)?
- The three fishing spots (Fishing Point, Creek bank, Route 420 lagoon): is each reachable, and do catfish and sunfish turn up at the creek spots and carp and snakehead at the lagoon?
- Is there any card where a fact reads wrong or too grown-up (the dragonfly cards and the spider cards are the most likely)?
## John Heinz refuge (2026-12-18)
- Open the John Heinz refuge on the iPad. Walk from the visitor center across the Big Boardwalk, round the dike to the tower and down to Beaver Pond. Does it feel like the real refuge? Anything in the wrong place?
- Stand at the foot of the observation tower: he climbs up onto the deck and a plaque says what the refuge is. Does Zayn like being up there? Walk away and he comes down.
- Wait a little: a plane comes in low over the refuge every half minute or so, with its shadow on the ground. Is it calm and nice, or distracting? Does a finger on the plane still walk him (it should)?
- Try walking into the impoundment from the dike: he stops at the edge with "The water is too deep". Fish at Creek bank (by the tower), Fishing Point and, over the footbridge across I-95, the Route 420 lagoon.
- At dusk the runway lights glow beyond the fence. Scroll the whole refuge quickly: smooth?
