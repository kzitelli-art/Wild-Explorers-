# Facts

What was checked for every species, what changed, and where each claim comes from.
The `sources` list on each record in `data/species/*.json` is the machine-readable copy.

## How far to trust this

**The checking so far was done from search-result extracts, not full page reads.** The build
environment's network settings blocked every attempt to open a source page, so each claim was
compared against the text a web search showed from the listed URL. That catches wrong names,
wrong sizes and well-known errors, and it did (see below). It can miss context a full read
would give. Each record carries `checked: "search-extract"` or `"unconfirmed"` to say so, and
no record is marked as fully verified. A proper pass needs page access to the hosts named at
the end of each section.

Anything under "Not confirmed" below should be read by a person before it is repeated to a child.

---

# Chestnut Ridge: forest floor (29 species)

# Forest fact-check (29 records)

1. **Method caveat first:** direct page fetches were blocked in this session (network allowlist: `entnemdept.ufl.edu`, `extension.psu.edu`, `bugguide.net` all failed to resolve, so fetching was stopped). Every check below rests on **web-search result extracts** (quoted passages plus URLs), not on full page reads. `verified: true` means "supported by a search extract from the listed URLs", nothing stronger. Re-read the pages once those hosts are allowed.
2. **All 29 records changed** in some way. 9 changed `sci`/`rank`/`mm` materially; every record had at least one sentence corrected, softened or deleted.
3. **Most important corrections:** salamander biomass (about twice the birds, about equal to small mammals, not "more than birds and mammals combined"); earthworm reframed as a mostly introduced animal that can harm forest floors; pill bug "only land crustacean" removed; harvestman `mm` 45 (leg span) to 6 (body); centipede "front legs are hollow fangs" and universal egg-guarding corrected; millipede "no millipede has a thousand legs" corrected (one does: 1,306); Hercules "heaviest in the US" softened to "one of"; stag beetle grub "three to six years" (a European figure) to "a year or more, often about two"; glowworm red light attributed to Brazilian *Phrixothrix*, not local *Phengodes*; camel cricket "jumps straight at you" and springtail "hundred thousand per square metre" removed.
4. **Deleted as unsourced:** pseudoscorpion "means the log is in good condition", Hercules "one of the strongest animals alive", carrion beetle "smells a carcass from far off, first to arrive", female stag beetles "bite harder", root borer "antennae like a stack of coins", eyed click beetle "thousands of tiny scales", fiery searcher "several hundred caterpillars" (that figure belongs to *Calosoma sycophanta*), glowworm "cold light" and "follows millipede trails", wolf spider "runs in bursts" and "green" eyeshine.
5. **Still unverified:** `elephant-stag-beetle` is `verified:false` (no confirmed NJ/PA record found; nearest sourced records are Maryland and Delaware). Smaller gaps are listed per species under "Not confirmed".

Conventions: "old → new". URLs are the ones whose extract supported the claim.

---

## pill-bug
- Checked: name, family, size, gills, pouch, diet, copper/droppings, blood, drinking, origin.
- `sci`/`rank`: Armadillidiidae (family) → **Armadillidium vulgare (species)**. The common roly-poly is this one species, family Armadillidiidae confirmed. https://animaldiversity.org/accounts/Armadillidium_vulgare/ , https://ask.ifas.ufl.edu/publication/IN1099
- `mm`: 12 → **10** (BioKIDS 0.39 in; MDC 1/4 to 1/2 in for land isopods). https://biokids.umich.edu/critters/Armadillidium_vulgare
- "only crustacean that spends its whole life on land" → **deleted** (sowbugs do too). Now "a crustacean, like crabs, shrimp and lobsters, but it lives on land."
- "eats its own droppings to get back copper" → softened to "sometimes eats its own droppings. Scientists think this may help it get back copper". Coprophagy is real; the copper explanation is supported by a 1982 Oecologia study but the same study says copper is not normally limiting. https://www.scilit.net/publications/56ba672ffc9c4f56bfe1d23b7c0c32a4
- "blood is blue because of copper, not iron" → reduced to "copper, which its blood needs". Copper-based hemocyanin was confirmed; the word "blue" was not in any extract.
- "drinks through its back end as well as its mouth" → kept, reworded "take in water". Spencer & Edney 1954 (J. Exp. Biol.) found uptake through both mouth and anus in *A. vulgare*. https://cob.silverchair.com/jeb/article-pdf/31/4/491/2371318/jexbio_31_4_491.pdf
- "conglobation" term dropped (not in an extract); rolling up to resist drying and predators kept. https://mdc.mo.gov/discover-nature/field-guide/pillbugs-sowbugs-land-isopods
- "dies if the wood dries out" → "must stay somewhere damp" (MDC: gills must be kept moist or it suffocates).
- Added: introduced from Europe. https://ask.ifas.ufl.edu/publication/IN1099
- Not confirmed: nothing material.

## sowbug
- `sci`/`rank`: Oniscidae (family) → **Oniscidea (suborder)**. Common NE sowbugs span several families: *Oniscus* (Oniscidae), *Porcellio* (Porcellionidae), *Trachelipus* (Trachelipodidae). https://bugguide.net/node/view/727693 , https://extension.psu.edu/introduction-to-invasive-terrestrial-isopods
- Two pointed tails, cannot roll: confirmed. https://mdc.mo.gov/discover-nature/field-guide/pillbugs-sowbugs-land-isopods
- "flatter than a pill bug, squeezes into bark cracks" and clue "flatter and greyer" → **replaced** (no source). New fact: several kinds, mostly from Europe; new clue about gills and damp.
- Added brood pouch fact (marsupium, fluid-filled). https://animaldiversity.org/accounts/Armadillidium_vulgare/
- `mm` 11 kept (6 to 13 mm range).

## springtail
- `sci` Collembola, class: confirmed (NC State treats it as a class of non-insect hexapods). https://genent.cals.ncsu.edu/bug-bytes/hexapods/
- `mm`: 3 → **2** (Britannica gives 1 to 10 mm; the litter species quoted are under 2 mm). https://www.britannica.com/animal/springtail
- "the springtail is a foot away" → **"can jump up to 16 cm"** for a species under 2 mm (only source: Wikipedia "Furcula", via search extract).
- "a hundred thousand in a single square metre" → **"tens of thousands"**. Sources conflict: UWM field station says 100,000 per m² (and 300 million per hectare, which is only 30,000 per m²); Penn State says up to 100,000 per **cubic** metre; a Missouri litter study found about 16,000 arthropods of all kinds per m²; a global synthesis reports up to 2 million per m² but in tundra. https://uwm.edu/field-station/bug-of-the-week/super-springtails/ , https://extension.psu.edu/springtails , https://mdc.mo.gov/magazines/conservationist/1999-06/invisible-forest , https://pmc.ncbi.nlm.nih.gov/articles/PMC9905565
- Furcula and catch, mouthparts inside head, young look like adults, snow fleas: confirmed (NC State, Britannica).
- Confuse text: "cannot bite anything" removed (not sourced); now contrasts spring versus legs.
- Not confirmed: `Eats` "Fungus and rotting matter" was not quoted in any extract (standard, low risk).

## slug
- `sci` Gastropoda (class) kept. Honest at this level: slugs are several unrelated shell-less lineages of gastropods.
- `mm` 45 kept: dusky slug 50 to 70 mm, grey field slug 35 to 50 mm. https://www.jic.ac.uk/research-impact/scientific-facilities/entomology-and-insectary/slugwatch/slug-identification-guide/dusky-slug/ , https://www.delta-intkey.com/britmo/www/agriolim.htm
- Two kinds of slime: confirmed as "thin and watery" and "thick and sticky". The old gloss ("slippery for gliding, sticky if grabbed") was not supported and was removed. https://en.wikipedia.org/wiki/Slug , https://www.jic.ac.uk/research-impact/technology-research-platforms/entomology-and-insectary/slugwatch/all-about-slugs/
- Radula with thousands of teeth: confirmed (about 27,000 denticles in one source). "uses like a file" dropped.
- "bottom pair are for smelling" → "feeling and smelling" (sources split between smell, taste and touch).
- "It still has a shell" → "Many slugs still have a shell" (some families have none).
- "A snail that gave up its shell" → "A snail without a shell" plus "come from snails that lost their shells long ago".
- `Young`: "jelly eggs" → "eggs laid in damp places" (Carnegie). https://carnegiemnh.org/mollusks/land-snails-ecology-life-history/
- Diet and decomposer role: confirmed. https://www.carnegiemnh.org/mollusks/land-snails-ecology-diet-behavior/

## snail
- Shell grows at the opening; calcium needed; dried-slime seal (epiphragm): confirmed. https://carnegiemnh.org/mollusks/land-snails-ecology-life-history/
- "common where the soil is limey" → replaced by "without enough, the shell grows thin and can crack" (what the Carnegie extract actually says).
- "waits, sometimes for months" → "waits" (duration not sourced).
- Coiling: reworded to right-handed. 99.4% of North American land snail species are dextral. https://pubmed.ncbi.nlm.nih.gov/16217668/
- `Young`: "soft shell already on" → "tiny shell already started" (the first whorl forms in the egg). https://carnegiemnh.org/mollusks/land-snails-resources-terminology/
- "the same kind of animal" → "close relatives".
- `mm` 20 kept as a middle figure: the largest PA snail (whitelip) is 25 to 31 mm wide, many species are under 6 mm. https://www.carnegiemnh.org/science/mollusks/va_neohelix_albolabris.html
- Not confirmed: no single source gives a "typical" PA snail size.

## earthworm
- `sci`/`rank`: Lumbricina (suborder) → **Lumbricidae (family)**, the European earthworm family that the pink worm in the game belongs to. Note that Asian jumping worms (*Amynthas*, Megascolecidae) are also now in NJ/PA woods.
- `mm`: 90 → **110** (nightcrawler 110 to 200 mm; UC Davis 90 to 300 mm).
- `Job`: "Ecosystem builder" → **"Soil mixer, and a newcomer here"**.
- Fact rewritten: most earthworms in the glaciated northeast are introduced from Europe and Asia; the ice sheets removed native worms; forests grew back without them; heavy worm numbers strip the leaf layer that plants and animals need. https://caryinstitute.org/news-insights/podcast/earthworms-are-invading-our-forests , https://nwf.org/Magazines/National-Wildlife/2021/April-May/Conservation/Earthworms , https://www.climatehubs.usda.gov/hubs/northern-forests/topic/non-native-invasive-earthworms-midwest-and-eastern-united-states , https://extension.psu.edu/earthworms , https://www.alleghenycounty.us/files/assets/county/v/1/parks/north-park/latodami/invasive-plants-and-animals.pdf
- Added: do not dump bait worms in the woods (Cary Institute).
- "drowns on the surface after heavy rain" and clue "rain drives it up" → **deleted**. Worms survive days underwater; why they surface is unsettled. https://www.scientificamerican.com/article/why-earthworms-surface-after-rain/
- "A field of worms can turn over tonnes of earth" → deleted (no source). Kept "tunnels let air into the soil" for gardens (National Geographic).
- Cut-in-half myth: kept, softened to "at best the head end lives". https://www.earthwormsoc.org.uk/FAQchop
- Clue 2 "no eyes" removed (not in an extract).
- Clitellum, lemon-shaped cocoon, skin breathing: confirmed.
- Not confirmed: a New Jersey specific page. Western PA is covered; NJ sits on the glacial boundary (NWF names it).

## millipede
- "Two pairs of legs on every segment" → "most segments" (clue too).
- "No millipede has a thousand legs. The record holder has about 1,300" → **corrected**: *Eumillipes persephone* (Australia, 2021) has 1,306 legs; before that the record was 750. "most have under 200" deleted (not sourced). https://ui.adsabs.harvard.edu/abs/2021NatSR..1123126M , https://www.csiro.au/en/news/All/News/2021/December/Legs-for-days-Scientists-discovers-worlds-first-true-millipede-in-Western-Australia
- Hatch with three pairs of legs, add segments at each moult: confirmed.
- Almond smell and skin staining: confirmed for cyanide-producing kinds; reworded "some kinds", added "wash your hands". https://blog.nature.org/2017/10/17/millipede-protects-itself-cyanide-yellow-spotted-bugs
- Added: American giant millipede (*Narceus americanus*), 10 cm, eastern forests under logs. https://mlbs.virginia.edu/organism/north-american-millipede
- `mm` 55 kept as a class-level middle figure (largest local species 100 mm).
- Not confirmed: "protecting the soft underside" (removed).

## centipede
- `mm`: 60 → **45**. The big local one (eastern red centipede) tops out at 65 to 69 mm; stone centipedes are under 30 mm.
- "hollow fangs that inject venom" → "pincer-like fangs that carry venom" (forcipules, modified first legs). Added a do-not-hold line: the eastern red centipede can give a painful bite. https://en.wikipedia.com/wiki/Centipede , https://en.wikipedia.org/wiki/Scolopocryptops_sexspinosus
- Odd number of leg pairs (15 to 191): confirmed. https://museumsvictoria.com.au/article/do-centipedes-really-have-100-legs/
- No waxy layer, needs damp: confirmed.
- "The mother curls around the eggs" → **"In some kinds"**. True for the red centipedes and soil centipedes; stone centipedes hide single eggs and leave. `Young` value changed to match. "cleans them" dropped. https://dash.harvard.edu/entities/publication/73120378-d6c8-6bd4-e053-0100007fdf3b
- "flat so it can slip into cracks", "fast", "round, slow" → removed from `more`, clue 1 and `confuse` (no extract confirmed speed or shape). Clue 1 is now about drying out.
- Not confirmed: speed and flatness. Both are probably true and worth restoring from a Penn State or UMN page.

## harvestman
- `mm`: 45 → **6** (body 1/16 to 1/2 inch). https://hgic.clemson.edu/factsheet/daddy-longlegs/ , https://mdc.mo.gov/discover-nature/field-guide/daddy-longlegs-harvestmen
- No silk, no venom glands, two eyes, one-piece body: confirmed. Venom myth: confirmed false. https://www.burkemuseum.org/collections-and-research/biology/arachnology-and-entomology/spider-myths/myth-daddy-longlegs-would
- Leg comes off, twitches, never regrows: confirmed. https://mdc.mo.gov/magazines/xplor/2020-03/wild
- `Eats`: "Dead insects, fungus, droppings" → "Small insects, dead insects, rotting plants" (fungus and droppings not sourced). `Job` → "Scavenger and predator".
- Clue 1 "body no bigger than a pea" → "a little round body"; added a body-size fact.
- "waist" wording dropped in favour of "two parts" versus "one".

## wolf-spider
- Egg sac on spinnerets; young ride for "a week" → "a week or more" (sources range from days to two weeks). https://www.britannica.com/animal/wolf-spider
- Eyes: "two large eyes face forward, which is why it can judge a pounce" → "eight eyes in three rows, the two in the middle row are very large". https://dnr.illinois.gov/education/wildaboutpages/wildaboutinvertebrates/wildaboutspiders/family-lycosidae/waspwolfspiderva.html
- Eyeshine: confirmed; "green sparks" removed (colour not sourced); "light" → "flashlight".
- "runs in bursts and freezes" (more and clue 1) → **replaced** (no source). Clue 1 is now the eyeshine.
- "excellent eyes" removed.
- `mm` 22 kept (family range under 10 to 35 mm).

## pseudoscorpion
- "A scorpion the size of a grain of rice" → "looks like a scorpion smaller than a grain of rice" (it is not a scorpion; 2 to 8 mm). `mm` 4 kept.
- Venom in pincers → "in many kinds" (not all have it). Silk from the jaws for shelters: confirmed. https://www.americanarachnology.org/about-arachnids/arachnid-orders/pseudoscorpiones/
- Phoresy: confirmed; "grabs the leg" → "grabs onto". https://commonnaturalist.com/2021/05/14/hitchhiking-pseudoscorpions/
- "Finding one means the log is in good condition" → **deleted** (no source). Replaced with diet.
- "hibernation chamber" → "tiny shelters" (sources say moulting, brooding, protection).
- `Young`: "silk sac" → "sac under the mother".
- Harmless to people: Penn State. https://extension.psu.edu/pseudoscorpions

## bess-beetle
- Species name confirmed. https://ask.ifas.ufl.edu/publication/IN879
- **Fourteen sounds: confirmed**, with the right framing. Schuster 1983: 14 acoustic signals (adults make 5 of 7 sound types in 11 contexts), more than any arthropod known then. https://core.ac.uk/download/77948846.pdf
- "by rubbing its wings against its back" → removed (mechanism not in an extract).
- Grub stridulation with the reduced third leg, used to ask for food: confirmed.
- "Parents ... both parents" → "adults" (both-parent care not in an extract). "A whole family ... nearly unheard of" → adults and grubs share galleries, found all year.
- "softened by fungus" removed from `Eats`.
- Not confirmed: `mm` 35 rests on one 40 mm specimen record; no size range was in an extract.

## stag-beetle
- `sci`/`rank`: Lucanidae (family) → **Lucanus capreolus (species)**, the reddish-brown stag beetle, 22 to 35 mm, fairly common in the northeast, with NJ and PA records. `mm` 30 kept. https://marylandbiodiversity.com/view/11133 , https://bugguide.net/node/view/3107/data
- **Grub "three to six years" → "a year or more, often about two"**. Three to six (or seven) is the European stag beetle. https://en.wikipedia.org/wiki/Lucanus_capreolus , https://mdc.mo.gov/discover-nature/field-guide/stag-beetles-lucanids
- "Females ... can bite harder" → deleted (no source).
- "jaws too large to be useful for eating" → deleted.
- "Adults live only a few weeks" → deleted (MDC says a few months for one species).
- "wrestle and try to flip each other over" → "fight each other" (only "fight" was sourced).
- Clue 1 "dark heavy beetle" → "reddish-brown beetle".

## broad-necked-root-borer
- Species name confirmed; eastern US range (ME to FL).
- **"three years underground": supported** as "about three" (one source 3 to 4 years, Wikipedia "probably three"). "one summer above it" removed. https://wiki.bugwood.org/Archive:Hickory/Prionus
- "antennae are overlapping plates, like a stack of coins" and clue "very long antennae" → **replaced**: 12 segments, about half the body length.
- "one of the largest beetles in the northeast" → "a big beetle"; females larger, 2 inches or more. https://blogs.ifas.ufl.edu/nassauco/?p=2438
- "porch lights in midsummer" → dusk and night, males come to lights (month not sourced).
- "an old stump is the best place to look" → deleted; `Young` no longer says "under a stump".
- Not confirmed: `mm` 40 rests on one 40 mm specimen and "two inches or more" for females; colour.

## click-beetle
- Spine-and-notch mechanism, click, righting: confirmed. "several inches" → "several centimetres". https://mdc.mo.gov/discover-nature/field-guide/click-beetles-elaterids
- "The jump is not aimed" → "mostly for startling enemies, also gets it back on its feet".
- Wireworms: "tough, shiny and orange" → "thin, hard and yellow to brown". https://hopper.science.oregonstate.edu/mint/wirewfact.pdf
- "jump many times without tiring, energy from a spring" → replaced by "more than twenty times its own body length".
- Clue 1 "pointed back end" → "long and a little flat". `mm` 15 within 6 to 19 mm. https://pubs.ext.vt.edu/3104/3104-1575.html

## ground-beetle
- Nocturnal, under cover: confirmed. https://hort.extension.wisc.edu/articles/ground-beetles/
- "In many kinds the wing covers are fused" → "in some kinds, mostly the big ones". https://www.britannica.com/animal/ground-beetle
- "eat its own body weight in caterpillars and slugs in a night" → "about its own body weight in food each day".
- Chemical spray: attributed to the bombardier beetle by name.
- More than 40,000 species: confirmed.
- Clue 2 "does not fly" → "rarely flies". `Eats` drops "insect eggs", adds snails.

## rove-beetle
- `mm`: 12 → **8** (almost all under 7 mm, typically under 19 mm).
- Short wing covers, folded flight wings, raised abdomen, cannot sting: confirmed; added "may nip". https://mdc.mo.gov/discover-nature/field-guide/rove-beetles-staphylinids , https://www.britannica.com/animal/rove-beetle
- "one of the biggest families of living things, over sixty thousand" → "biggest beetle family, over sixty-three thousand". https://ask.ifas.ufl.edu/publication/IN271
- "smelling enough like ants that the colony never notices" → "some even look and act like ants".
- "folded up like origami" → "folded up small".
- Not confirmed: `Young` (larvae being hunters is only sourced for "some").

## american-carrion-beetle
- Species name, 12 to 22 mm, yellow pronotum with black centre: confirmed. https://extension.umaine.edu/home-and-garden-ipm/fact-sheets/common-name-listing/american-carrion-beetle/
- "yellow patch on its back" → "yellow shield behind its head, with a black spot in the middle".
- "can smell a dead animal from a long way off and is often the first thing to arrive" (and clue 2) → **deleted**.
- Adults mainly eat maggots plus some carrion: confirmed.
- Mites: kept as hitch-hikers. "eat fly eggs when they arrive" removed (that detail is documented for burying beetles, *Nicrophorus*).
- "Without carrion beetles ..." → deleted (unsourced). Added bumble bee resemblance and pupation in soil.

## wood-cockroach
- `sci` Parcoblatta, genus: confirmed (Penn State treats wood cockroaches as *Parcoblatta*). https://extension.psu.edu/wood-cockroaches
- `mm`: 25 → **22** (males 7/8 to 1 1/8 in, females 1/2 to 3/4 in). https://www.canr.msu.edu/resources/wood-cockroach
- "dies within days" → "dries out and soon dies" (Penn State: "dehydrate and die quickly").
- "Females ... stay put" → "do not fly".
- "older than the dinosaurs" → "insects much like cockroaches ... more than 300 million years ago" (roachoids; modern cockroaches are younger). https://www.app.pan.pl/archive/published/app63/app003242016.html
- Clue 1 "flat, chestnut brown, very fast, long antennae" → "brown, with wings, hiding under loose bark" (speed and antennae not sourced).
- `Eats` broadened to decaying organic matter.

## termite
- `sci` Reticulitermes, genus kept (the local species is *R. flavipes*).
- `mm`: 6 → **4** (workers 1/8 inch per UF, 1/4 inch per UMD). https://edis.ifas.ufl.edu/publication/ig097 , https://extension.umd.edu/resource/termites
- "which almost nothing can" → "which very few animals can".
- "A newly hatched termite has no microbes yet" → **corrected**: the gut protists die at every moult and are re-acquired from nestmates. https://www.frontiersin.org/articles/10.3389/fevo.2020.00014/full
- "more closely related to cockroaches than to ants" → "belong to the cockroach group" (nested within cockroaches). https://pmc.ncbi.nlm.nih.gov/articles/PMC5748591
- "would starve on a full stomach" and "break cellulose down into sugar" simplified.
- "turning fallen trees back into soil" → "live in rotten logs and eat them".
- Clue 1 "almost see-through" removed. Added colony size (100,000 to 1,000,000). https://edis.ifas.ufl.edu/in369

## black-carpenter-ant
- Species name, workers 1/4 to 1/2 inch, one queen, polymorphic workers: confirmed. https://extension.psu.edu/carpenter-ants , https://ohioline.osu.edu/factsheet/hyg-2063
- "hollows out damp wood" → "hollows out wood"; "throws" → "dumps".
- "pencil shavings" → "sawdust" (frass).
- "several thousand workers" → "a few thousand" (2,000 to 4,000 typical; one source says up to 15,000).
- "the big ones do the heavy jobs" → sizes given instead.
- Diet (insects alive and dead, honeydew): confirmed (UMass, Penn State).
- Not confirmed: `Young` wording "tended in nest chambers".

## camel-cricket
- `mm`: 25 → **20** (to about 1 inch; one *Ceuthophilus* is 14.5 to 16 mm).
- **"jump straight at whatever scared it" and "jumps blind" → deleted** (no source). Replaced with strong jumper. https://hgic.clemson.edu/factsheet/camel-crickets/
- "It has no ears" → "no eardrums like other crickets", still senses vibration. https://pmc.ncbi.nlm.nih.gov/articles/PMC3852832
- No wings, no chirp, antennae longer than the body: confirmed.
- "feels its way in total darkness" → removed.
- Cave cricket: added that many live in woods under logs and stones. https://animaldiversity.org/accounts/Ceuthophilus_latens
- Note: the greenhouse camel cricket common in houses is an Asian import; the woodland *Ceuthophilus* are native.

## beetle-grub
- `sci`/`rank`: "Coleoptera larva" / "larva" → **"Scarabaeoidea (larva)" / "superfamily"** (scarab-type grub, order Coleoptera). Stag and bess beetles sit in this superfamily. https://bugguide.net/node/view/2863
- "It will spend years like this and a few weeks as an adult" → "a year or more" (one to three years by species). https://extension.umn.edu/corn-pest-management/white-grubs
- **"Under a stump it may be a root borer" → deleted**: root borers are longhorn beetles, not scarab-type C grubs.
- "rebuilds almost its entire body inside the skin" and "the adult exists mainly to find a mate" → deleted.
- C shape, brown head, six legs, pupa stage, habitat: confirmed. `mm` 25 confirmed (about 1 inch full grown).
- Note: bess beetle grubs look four-legged because the third pair is tiny.

## redback-salamander
- `mm`: 90 → **75** (5.7 to 10 cm typical; up to 12.7 cm).
- **Biomass corrected.** Old: "greater than all the birds and mammals combined." New: about twice the birds, about equal to the small mammals, in one New Hampshire forest (Burton & Likens 1975, Hubbard Brook: about 2,950 salamanders per hectare). The figure is for all salamanders there, so the sentence says "the salamanders". https://www.osti.gov/biblio/5268469 , https://lternet.edu/?p=59002
- "breathes entirely through its skin" → "through its damp skin".
- "eggs are laid in rotting wood" → "in damp hidden places on land"; added that the mother stays curled around them. https://animaldiversity.org/accounts/Plethodon_cinereus
- Tail: "grows back shorter" → "grows back".
- Territory: "for years" → scent-marks and defends a small patch. https://bioone.org/journals/Copeia/volume-2004/issue-1/CE-02-124R2/Tail-Autotomy-in-Territorial-Salamanders-Influences-Scent-Marking-by-Residents/10.1643/CE-02-124R2.full
- `Eats`: "Springtails, mites, tiny insects" → "Tiny animals in the leaf litter" (specific prey not in an extract).
- Not confirmed: the handling advice ("wet your hands") was not found on a state page; rewritten as "do not hold it". No PA Fish and Boat or NJ page was retrieved; range sources cover the whole northeast.

## eastern-hercules-beetle
- Species name confirmed; range New York south, so NJ/PA are near the northern edge (stated).
- **"heaviest beetle in the United States/country" → "one of the biggest and heaviest insects in the United States"** (Clemson wording). https://hgic.clemson.edu/eastern-hercules-beetles/
- "as long as your palm is wide" → "about 6 cm long, horns included". `mm` 55 kept.
- **"one of the strongest animals alive" → deleted** (no source for this species).
- Horns: males only; "not weapons for hurting" → "cannot hurt you, though they can give a pinch"; fights over mates.
- Colour change: confirmed as humidity-driven; exact shades simplified.
- Grub "a year or two" → "up to three years" from egg to beetle. "size of your thumb" removed.
- Added: needs large rotting stumps, possibly declining.

## elephant-stag-beetle (verified: false)
- Species name; "largest stag beetle in North America": confirmed. https://unsm-ento.unl.edu/Guide/Scarabaeoidea/Lucanidae/LUC/LUCA/elaphus/elaphus.html
- **Mandible proportion corrected.** Old: "jaws almost as long as the rest of him" and "nearly half its body length". Males are about 38 mm without the jaws and about 64 mm with them, so the jaws are about 40% of the total. New: "more than a third". https://mdc.mo.gov/discover-nature/field-guide/giant-stag-beetle-elk-stag-beetle
- "can barely feed", "females bite much harder", "disappears from tidied woods / forest in good shape", "a few short weeks" → deleted.
- Added: largest US insect associated with dead wood (USFS 2017). https://research.fs.usda.gov/treesearch/54135
- **Why false:** no NJ or PA record could be confirmed. BugGuide gives the range as TX, FL, DE, NE; Maryland has a handful of county records; a Pennsylvania record exists only as a forum anecdote. The record now says so in child language. Consider whether this animal belongs in an NJ/PA game at all. https://marylandbiodiversity.com/species/11134
- Also not confirmed: adult diet (removed from `Eats`), colour "reddish-brown" in clue 1.

## eyed-click-beetle
- `mm`: 42 → **35** (25 to 45 mm).
- **"real eyes are small and underneath" / "tiny, near the mouth" → "much smaller, on its head"**. The eyespots are on the pronotum.
- "four times the size" → "more than twice as long".
- "thousands of tiny scales, nearly invisible on bark" → deleted. "speckled grey" removed from clue 1.
- "make a bird think it is facing something much larger" → "may make a hungry animal stop and think twice". https://mdc.mo.gov/discover-nature/field-guide/eyed-click-beetle-eyed-elater
- Larva preys on wood-boring beetle grubs in rotting logs: confirmed. https://hgic.clemson.edu/eastern-eyed-click-beetle/

## fiery-searcher
- Species name; 25 to 35 mm; adults live 2 to 3 years; climbs trees; bad smell when handled: confirmed. https://bygl.osu.edu/node/1628 , https://www.virginiafruit.ento.vt.edu/carabini.html
- **"several hundred caterpillars in its life" / "by the hundred" → deleted.** That number is published for *Calosoma sycophanta*, not this species.
- "gold rim" → "red-gold rim" (sources say reddish-orange, red or gold).
- "Unlike most ground beetles it can fly" → deleted (flight not in an extract).
- "lingers on your fingers for hours" → "strong bad smell when it is handled".
- "farmers and foresters like it" → deleted.

## glowworm-beetle
- `sci`/`rank`: Phengodidae (family) → **Phengodes (genus)**, the eastern US glowworm beetles. https://ask.ifas.ufl.edu/publication/IN609
- `mm`: 50 → **40** (last-stage larvae 15 to 65 mm; no adult female figure found).
- "glowing green lights" → "yellow-green".
- **Railroad worm note corrected.** The family as a whole gets called railroad-worms, but the red head light belongs to *Phrixothrix* of Brazil. Local *Phengodes* glow yellow-green only. https://en.wikipedia.org/wiki/Railroad_worm , https://www.Britannica.Com/animal/Phrixothrix
- "Nobody worked out they were the same animal for a long time" → deleted. Replaced with feathery antennae following her scent.
- "millipedes, which are far bigger than she is, and follows their trails" → "millipedes and other small animals".
- "same cold chemical light a firefly makes" → deleted; replaced with "may warn night hunters".
- Firefly `confuse`: "shines steadily" removed (not sourced); now wings versus no wings.
- Not confirmed: an NJ or PA specific record (the family ranges from southern Canada to Chile, with eastern US species).

---

## Sanity check: found under logs, bark, stones or litter in NJ/PA?
Plausible for 28 of 29. The exception is **elephant-stag-beetle** (see above). **Eastern Hercules beetle** is real for the region but at its northern edge. **Glowworm** females are genuinely rare finds. **Click beetle**, **eyed click beetle**, **fiery searcher** and **root borer** adults are more often seen on trunks, at lights or on the ground than under logs, though their young are in wood or soil.

## Hosts to allow for a proper re-check
`bugguide.net`, `extension.psu.edu`, `entnemdept.ufl.edu` (or `edis.ifas.ufl.edu`), `animaldiversity.org`, `mdc.mo.gov`, `carnegiemnh.org`.
