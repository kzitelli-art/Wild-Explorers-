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


---

# Chestnut Ridge: creek (12 species) and the stream reading

Every creek record is `checked: "search-extract"`; none is verified by a full page read.

# Creek habitat: facts and sources

## Read this first

- **No page could be opened in full.** WebFetch and curl were both refused by this session's network settings (iwla.org, animaldiversity.org, ffgs.ifas.ufl.edu, bugguide.net, extension.psu.edu, stroudcenter.org, en.wikipedia.org all blocked). Only WebSearch worked.
- Every claim below was checked against the **page content shown in WebSearch results**, with the URL the result came from. That is weaker than reading the page. As the brief requires, every record in `creek.json` has `"verified": false`.
- Claims marked **[no source]** had no search-result support at all. Claims marked **[inference]** are my reasoning from sourced facts.
- To finish verification, allow these hosts and re-check: `iwla.org`, `vasos.org`, `mdc.mo.gov`, `extension.psu.edu`, `www.maine.gov`, `www.macroinvertebrates.org`, `bugguide.net`, `animaldiversity.org`, `stroudcenter.org`, `archive.epa.gov`, `pubs.ext.vt.edu`, `www.pa.gov`, `nj.gov`.

Program used for every `water` value: **Izaak Walton League of America, Save Our Streams** (Sensitive = `sensitive`, Less Sensitive = `moderate`, Tolerant = `tolerant`).

---

## 1. Mayfly Nymph (Ephemeroptera, order)

| Claim | Source |
|---|---|
| Body 13 to 25 mm, not counting tails | https://mdc.mo.gov/discover-nature/field-guide/mayfly-larvae |
| One common family is 5 to 15 mm without tails | https://www.macroinvertebrates.org/taxa-info/ephemeroptera-larva/ephemerellidae |
| Abdominal gills, single claw on each foot, usually 3 tails | https://www.macroinvertebrates.org/taxa-characters/ephemeroptera |
| Leaf-like or feathery gills along the sides or top of the abdomen; 3 (sometimes 2) tails | https://mdc.mo.gov/discover-nature/field-guide/mayfly-larvae |
| Adults live 30 minutes to one day in many kinds; some a day or two | https://genent.cals.ncsu.edu/insect-identification/order-ephemeroptera , https://www.britannica.com/animal/mayfly |
| Adults do not feed; mouthparts are vestigial; gut filled with air | https://en.wikipedia.org/wiki/Mayfly (also NC State page above) |
| Only insects that molt after having working wings | https://genent.cals.ncsu.edu/insect-identification/order-ephemeroptera |
| Nymph stage two weeks to two years, one year most common | https://www.britannica.com/animal/mayfly |
| Most creep on rocks eating algae and small plants; cling to rocks in fast, well-oxygenated water | https://mdc.mo.gov/discover-nature/field-guide/mayfly-larvae |
| Sensitive group | https://iwla.org/wp-content/uploads/Macroinvertebrate-Pollution-Sensitivities.pdf |
| Small minnow mayflies (Baetis) swim like a small fish and are common in the drift | https://www.gunnisoninsects.org/ephemeroptera/baetis_intro.html , https://flyfisherscluboregon.com/catch-my-drift/ |
| Some mayflies are poor, floppy swimmers that sprawl or cling | https://www.macroinvertebrates.org/taxa-info/ephemeroptera-larva/ephemerellidae |

- **Claim check, "adults live about a day":** supported. Say "a day or so".
- **Designer's guess, "mayfly nymphs swim in bursts":** partly right. True for the swimmer families. Flat-headed and crawling families cling and creep. `drift` kept as `burst` with that caveat.
- Not verified: the exact up-and-down swimming motion.

## 2. Stonefly Nymph (Plecoptera, order)

| Claim | Source |
|---|---|
| Body 13 to 38 mm, not counting appendages | https://mdc.mo.gov/discover-nature/field-guide/stonefly-larvae |
| Two tails, two claws on each foot; clinger found on substrate in riffles | https://www.macroinvertebrates.org/taxa-info/plecoptera-larva/perlidae |
| Gills at the bases of the legs, on the underside | https://extension.psu.edu/indicator-insects-stoneflies-and-mayflies , https://www.epa.gov/system/files/documents/2024-06/macroinvertebrate-id-tipsheet.pdf |
| Does push-ups to move water over its gills when oxygen is low | https://www.maine.gov/dep/water/monitoring/biomonitoring/sampling/bugs/stoneflies.html , https://therouge.org/?p=15988 |
| 10 to 11 months as a larva, 1 to 4 weeks as an adult | https://www.maine.gov/dep/water/monitoring/biomonitoring/sampling/bugs/stoneflies.html |
| Predators, collectors and shredders | https://mdc.mo.gov/discover-nature/field-guide/stonefly-larvae |
| Avoids fish by crawling among rocks | https://extension.psu.edu/indicator-insects-stoneflies-and-mayflies |
| Feeble swimmers; a dislodged nymph tumbles and wiggles until it touches bottom | https://familyfishin.com/stoneflies-for-trout/ (angling guide, secondary) |
| Rarely found drifting (under 2 per 100 cubic metres in one study) | https://www.journals.uchicago.edu/doi/10.2307/1467086 |
| Sensitive group | https://iwla.org/wp-content/uploads/Macroinvertebrate-Pollution-Sensitivities.pdf |
| Absence does not by itself mean the water is polluted | https://www.maine.gov/dep/water/monitoring/biomonitoring/sampling/bugs/stoneflies.html |

- **Claim check, "find a stonefly and the stream is genuinely clean":** too strong. Presence is "usually an indicator of good or excellent water quality". The game should say "a good sign", not proof.
- **Designer's guess, "cling and crawl":** confirmed.
- **Mayfly vs stonefly:** tails 3 vs 2 (a few mayflies have 2), gills on abdomen vs by the legs, claws 1 vs 2. Claws and gills are the reliable marks. Sources: macroinvertebrates.org pages above, Penn State Extension, https://mason.gmu.edu/~jarcisze/StreamMonitoring/Handbook/Macroinvertebrates.html
- Not verified: "leaf pack" as a named microhabitat for stoneflies [inference from shredder feeding].

## 3. Caddisfly Larva, case-building (Trichoptera, order)

| Claim | Source |
|---|---|
| With case, usually 13 to 25 mm; abdomen hidden in a portable case | https://mdc.mo.gov/discover-nature/field-guide/caddisfly-larvae |
| Northern case makers reach 22 to 29 mm body length | https://www.macroinvertebrates.org/taxa-info/trichoptera-larva/limnephilidae/pycnopsyche |
| Case of small stones, sand or plant bits bound with silk the larva makes | https://maine.gov/dep/water/monitoring/biomonitoring/sampling/bugs/caddisflies.html |
| Silk comes from modified salivary glands; case weight acts as ballast; faster current, larger stones in some groups | https://staff.royalbcmuseum.bc.ca/?p=3589 |
| Cases protect from predators | https://extension.usu.edu/swaner/touchscreen/river/insects/caddisfly |
| No larva with a case was eaten, all without a case were (one western species) | https://complete.bioone.org/journals/freshwater-science/volume-30/issue-2/10-028.1/The-caddisfly-Dicosmoecus-gilvipes--making-a-case-for-a/10.1899/10-028.1.full |
| Leaf-case kinds are shredders of dead plant matter | https://macroinvertebrates.org/taxa-info/trichoptera-larva/lepidostomatidae/lepidostoma |
| Caddisflies except net spinners are Sensitive; common netspinners are Less Sensitive | https://iwla.org/wp-content/uploads/Macroinvertebrate-Pollution-Sensitivities.pdf |

- **Designer's guess, "caddisfly cases tumble":** NOT confirmed. No source describes a cased larva tumbling. Sources say the case is ballast that helps it stay put. `tumble` is kept as the nearest allowed value because it cannot swim [inference]. If the engine allows, make it a short, heavy roll that stops quickly.
- Not verified: that it pulls into the case when disturbed.

## 4. Water Strider (Gerridae, family)

| Claim | Source |
|---|---|
| Water-repellent hairs on hind and middle legs let it skate on the water | https://www.mdc.mo.gov/discover-nature/field-guide/water-striders |
| Thousands of microscopic grooved hairs trap air | https://blog.nature.org/2017/04/10/7-cool-facts-water-striders-skippers-pond-skaters-weird-nature/ |
| Front pair catches food, middle pair rows, hind pair steers | https://uwm.edu/field-station/bug-of-the-week/water-strider-revisited/ |
| Senses ripples from struggling insects | https://www.nps.gov/articles/pecies-spotlight-water-strider.htm |
| Predator with a piercing mouthpart; eats mosquito larvae and dead insects | https://en.wikipedia.org/wiki/Aquarius_remigis |
| Some generations grow wings and fly from drying water | https://blog.nature.org/2017/04/10/7-cool-facts-water-striders-skippers-pond-skaters-weird-nature/ |
| Aquarius remigis females 12 to 17 mm, males smaller; lakes, ponds and streams across North America | https://en.wikipedia.org/wiki/Aquarius_remigis |

- **Claim check, hairs on legs:** confirmed.
- **Designer's guess, "skate on the surface film":** confirmed.
- Sources disagree on which legs feel the ripples, so the game text does not say.
- Genus not claimed: no source seen names Aquarius remigis as the usual strider of New Jersey or western Pennsylvania creeks.
- `water: null`. Not on the tally sheets seen. Not confirmed against the full current form.

## 5. Whirligig Beetle (Gyrinidae, family)

| Claim | Source |
|---|---|
| Adults about 6 to 19 mm | https://mdc.mo.gov/discover-nature/field-guide/whirligig-beetles |
| Divided eyes see above and below the water at once | https://www.macroinvertebrates.org/taxa-info/coleoptera-adult/gyrinidae , https://arboretum.uoguelph.ca/node/665 |
| Swim in circles when alarmed; fast swimmers | https://texasinsects.tamu.edu/whirligig-beetle/ |
| Short plump antennae at water level feel disturbances | https://en.wikipedia.org/wiki/Whirligig_beetle |
| Use ripples like radar; trap air under the wings to dive; can fly; adults and larvae are carnivorous | https://mdc.mo.gov/discover-nature/field-guide/whirligig-beetles |

- **Claim check, eyes divided in two:** confirmed.
- `water: null`. Not on the tally sheets seen.
- Not verified: that they keep to pools and quiet edges of creeks [no source].

## 6. Ebony Jewelwing (Calopteryx maculata, species)

| Claim | Source |
|---|---|
| Total length 37 to 57 mm | https://mynpn.usanpn.org/npnapps/species/Calopteryx/maculata , https://en.wikipedia.org/wiki/Ebony_jewelwing |
| Wings entirely black; male metallic green, female brown | https://www.nps.gov/miss/learn/nature/ebonyjewelwing.htm |
| Female has a white spot near each wingtip | https://edis.ifas.ufl.edu/publication/IN1193/pdf , https://en.wikipedia.org/wiki/Ebony_jewelwing |
| Flies low in a bouncy, butterfly-like way; shaded streams with dense plants | https://www.nps.gov/miss/learn/nature/ebonyjewelwing.htm |
| Abundant at Delaware Water Gap (New Jersey and Pennsylvania border) | https://irma.nps.gov/NPSpecies/Species/Profile/40551 |
| Eggs laid in soft stems of water plants; naiad eats small aquatic insects | https://en.wikipedia.org/wiki/Ebony_jewelwing |

- **Claim check, flutters like a butterfly, and male vs female:** confirmed.
- Not verified: adult lifespan, male territories. Left out of the game text.
- [no source] adult diet "small flying insects" (general damselfly biology).

## 7. Fishing Spider (Dolomedes, genus)

| Claim | Source |
|---|---|
| Harmless, rarely bites even when grabbed; takes small fish and water insects from the surface | https://extension.psu.edu/fishing-spider |
| Runs on the water surface; dives and stays under a short while when chased | https://content.ces.ncsu.edu/fishing-spiders-and-wolf-spiders |
| Runs across water like a water strider; dives for small tadpoles and insects | https://mdc.mo.gov/discover-nature/field-guide/spotted-fishing-spider |
| Feels the ripples of insects that fall in | https://uwm.edu/field-station/bug-of-the-week/six-spotted-fishing-spider/ |
| Under water its body is coated in air; can stay several minutes | https://en.wikipedia.org/wiki/Six-spotted_fishing_spider |
| Female body 15 to 20 mm, male 9 to 13 mm; largest about 25 mm | https://en.wikipedia.org/wiki/Six-spotted_fishing_spider , https://sercblog.si.edu/the-everyday-naturalist-fishing-spiders |

- **Claim check, runs on water, dives, catches small fish:** all confirmed by extension or state sources.
- Note: Penn State's page is mainly the dark fishing spider, which often lives in woods away from water.
- [no source] "no web to catch food", "egg sac".

## 8. Water Penny (Psephenidae, family)

| Claim | Source |
|---|---|
| Flat, round to oval, coppery; 6 legs and feathery gills underneath; nearly 13 mm | https://mdc.mo.gov/discover-nature/field-guide/water-penny-beetle-larvae |
| 3 to 10 mm | https://env-apps.uwaterloo.ca/ecology-collections/collections/benthic-invertebrates/water-penny-beetle-larvae |
| Clings to undersides and sides of rocks in flowing, unpolluted water; flat body resists the current | https://mdc.mo.gov/discover-nature/field-guide/water-penny-beetle-larvae |
| Scrapes algae off rocks | https://mdc.mo.gov/discover-nature/field-guide/water-penny-beetle-larvae |
| Does not tolerate heavy silt or lots of algae | https://www.inaturalist.org/guide_taxa/367458 |
| Psephenus herricki larvae live about 2 years; distribution tied to turbulent water | https://agris.fao.org/search/en/records/65e006590f3e94b9e5de91e5 |
| Genus Psephenus is the Northeast one | https://cfb.unh.edu/StreamKey/html/organisms/OColeoptera/FAco_adult/FAPsephenidae/Psephenidae.html |
| Sensitive group | https://iwla.org/wp-content/uploads/Macroinvertebrate-Pollution-Sensitivities.pdf |

- **Claim check, shape and why it clings:** confirmed.
- Psephenus herricki is supported as the studied eastern species, but not named for these two states in anything seen, so rank is family.

## 9. Crayfish (Cambaridae, family)

| Claim | Source |
|---|---|
| Walks forward; when startled snaps its tail to dart backward | https://pubs.ext.vt.edu/420/420-524.html |
| Tail-flip is a fast giant-nerve reflex | https://www.frontiersin.org/articles/10.3389/fphys.2022.1052354/full |
| Sheds its shell to grow; new shell soft for a few days | https://pubs.ext.vt.edu/420/420-524.html |
| Lost limbs grow back smaller after the next molt | https://www.iowadnr.gov/news-release/2015-11-18/cool-things-you-should-know-about-crayfish |
| Female carries eggs under the tail, "in berry" | https://ncpedia.org/node/466 |
| Omnivores; food for more than 200 other animals (Missouri) | https://mdc.mo.gov/discover-nature/field-guide/crayfishes |
| Cambarus bartonii is native to Pennsylvania, still widespread | https://pubs.usgs.gov/publication/70036264 , https://www.huck.psu.edu/assets/uploads/documents/2021-09-Common-crayfish.pdf |
| Cambarus bartonii common in small streams of northern New Jersey, secure | https://nj.gov/dep/fgw/ensp/pdf/crustacean_status_rprt.pdf |
| Rusty crayfish is invasive and threatens native crayfish in Pennsylvania | https://www.pa.gov/content/dam/copapwp-pagov/en/fishandboat/documents/conservation/ais/ais-control-plan-rusty-crayfish.pdf , https://seagrant.psu.edu/resources/resource-item/rusty-crayfish-ais-fact-sheet |
| Rusty crayfish also invasive in New Jersey | https://digitalcommons.montclair.edu/etd/1118 |
| Illegal in Pennsylvania to move a crayfish to another water | https://pa.gov/content/dam/copapwp-pagov/en/fishandboat/documents/education/activitiesandeducationportal/play2018wintercrazycrayfish-allpages.pdf |
| Less Sensitive group | http://www.cnyiwla.org/p/limestone-creek.html , https://vasos.org/wp-content/uploads/Macroinvertebrate-Pollution-Sensitivities.pdf |

- **Claim check and designer's guess, shoots backwards:** confirmed.
- [no source] body length 60 mm (my estimate; no sourced length found for Cambarus bartonii).
- [no source] the pinch and how to hold it. [no source] gills.
- Programs disagree: Save Our Streams and the EPA sheet put crayfish in the middle group; none seen call it sensitive.

## 10. Gilled Snail (Gastropoda, class; id `stream-snail`)

| Claim | Source |
|---|---|
| Gilled snail: shell opening covered by a thin plate (operculum), up to about 19 mm, opens to the right with the point up, intolerant | https://iwla.org/wp-content/uploads/Macroinvertebrate-Pollution-Sensitivities.pdf |
| Lunged snail: no operculum, opens to the left, tolerant | https://vasos.org/wp-content/uploads/Macroinvertebrate-Pollution-Sensitivities.pdf |
| Gilled snails need high dissolved oxygen, so tend to be sensitive; lunged snails take in air, so are more tolerant; many lunged and few gilled suggests low oxygen | https://www.maine.gov/dep/water/monitoring/biomonitoring/sampling/bugs/snails.html |
| Pouch snails generally indicate nutrient-rich, poor water | https://webarchive.library.unt.edu/web/20120916223514/http:/www.epa.gov/bioindicators/html/pouchsnails.html |

- Monitors' names: "gilled snail" (sensitive) and "lunged" or "pouch snail" (tolerant). Used as is.
- Not verified: any tolerance group for the family Pleuroceridae by name, so no family is claimed.
- Programs disagree: the Leaf Pack style sheet at https://www.caryinstitute.org/sites/default/files/public/downloads/lesson-plans/5_8_Macroinvertebrate_Pollution_Tolerance_Data_Sheet.pdf lumps all snails at 7 out of 10 (tolerant). The older EPA Group III also just says "snails" in some versions.
- [no source] diet, young, drift, microhabitat. Weakest record.

## 11. Hellgrammite (Corydalus cornutus larva, species)

| Claim | Source |
|---|---|
| Larva 75 to 90 mm | https://journals.flvc.org/edis/article/download/121042/119677/181241 |
| Larva 50 to 75 mm, or up to about 100 mm | https://mdc.mo.gov/discover-nature/field-guide/hellgrammite , https://mdc.mo.gov/discover-nature/field-guide/eastern-dobsonfly |
| Large sharp pincers, painful bite; anglers hold it behind the head | https://mdc.mo.gov/discover-nature/field-guide/hellgrammite |
| 8 pairs of pointed side appendages with gill tufts; hooked appendages at the rear stop it being swept away | https://mdc.mo.gov/discover-nature/field-guide/hellgrammite |
| Two prolegs each with a pair of hooks | https://en.wikipedia.org/wiki/Corydalus_cornutus |
| Swiftest parts of large streams, under rocks; eats other water insects and small fish | https://mdc.mo.gov/discover-nature/field-guide/hellgrammite |
| 2 or 3 years under water; adults live a few days to a week and do not eat | https://mdc.mo.gov/discover-nature/field-guide/eastern-dobsonfly |
| 1 to 3 years depending on temperature | https://biokids.umich.edu/critters/Corydalus_cornutus |
| Egg masses on branches or rocks beside streams, look like bird droppings | https://mdc.mo.gov/discover-nature/field-guide/eastern-dobsonfly |
| Very sensitive to pollution (Susquehanna River Basin Commission) | https://www.srbc.gov/our-work/pamphlets/benthic-macroinvertebrates-stream-messengers.html |
| Dobsonflies in the top group on an Izaak Walton League survey sheet | https://filetransfer.nashville.gov/portals/0/sitecontent/Parks/docs/nature/Student%20Phys.Chem.Macro%20Data%20Sheets.pdf |
| Hellgrammites in EPA Group I (sensitive) | https://webarchive.library.unt.edu/eot2008/20090508153604/http:/www.epa.gov/owow/monitoring/volunteer/stream/ds4b.pdf |
| "Somewhat tolerant of impairment" wording near the Megaloptera entry on the current chart | https://vasos.org/wp-content/uploads/Macroinvertebrate-Pollution-Sensitivities.pdf |
| Moderately intolerant (Ohio EPA); rated moderate elsewhere | https://pmc.ncbi.nlm.nih.gov/articles/PMC13115823/ , https://riverlink.org/meet-the-macros-aquatic-insects-with-mega-superpowers/ |

- **Claim check, size, jaws, years:** confirmed (75 to 90 mm; pinching jaws; 2 to 3 years).
- **Unresolved:** which Save Our Streams group. Older sheet: Sensitive. Current chart: probably Less Sensitive. `water` is set to `sensitive` and must be re-checked against the current form.
- [no source] "not venomous, no lasting harm".

## 12. Dragonhunter Nymph (Hagenius brevistylus, species)

| Claim | Source |
|---|---|
| Nymph 25 to 40 mm; one measured 30 mm; abdomen broad, flat, leaf-like, almost circular | https://www.bugguide.net/node/view/17837 , https://www.bugguide.net/node/view/553399/bgimage |
| Slow-moving, among bark and leaf litter at stream edges, dark for camouflage | https://en.wikipedia.org/wiki/Dragonhunter |
| Lurks in leafy debris on the stream bottom | http://jimmccormac.blogspot.com/2015/05/dragon-hunters-even-as-youngsters-are.html |
| Cannot right itself when flipped; stout extendable labium; larvae in leaf litter along woodland streams | https://animaldiversity.org/accounts/Hagenius_brevistylus/ |
| 3 to 4 years under water | https://www.bugguide.net/node/view/17837 |
| Adult 73 to 90 mm; largest clubtail in North America | https://animaldiversity.org/accounts/Hagenius_brevistylus/ , https://en.wikipedia.org/wiki/Dragonhunter |
| Adult eats darners, clubtails, monarchs | https://en.wikipedia.org/wiki/Dragonhunter |
| New Jersey adults, Atlantic and Camden counties | https://bugguide.net/node/view/505417 , https://bugguide.net/node/view/794297 |
| Present, uncommon, Delaware Water Gap (New Jersey and Pennsylvania) | https://irma.nps.gov/NPSpecies/Species/Profile/93010 |
| Pennsylvania adult, Huntingdon County, June 2015 | https://www.greglasley.com/content/NorthAmericanDragonfliesandDamselflies/Dragonhunter.php |
| Creeks and rivers, uncommon (Maryland) | https://www.marylandbiodiversity.com/species/654 |
| Dragonflies are Less Sensitive | http://www.cnyiwla.org/p/limestone-creek.html |

- **Claim check, largest clubtail and eats other dragonflies:** confirmed.
- **Claim check, nymph flat, leaf-like, in leaf packs:** confirmed.
- **Claim check, occurs in New Jersey and Pennsylvania:** yes for both states. **Not confirmed for western Pennsylvania or Loyalhanna Creek specifically.**
- [inference] it drifts passively like a leaf.

---

## Corrections to the designer's guesses

| Guess | Verdict |
|---|---|
| Stonefly nymphs cling and crawl | Confirmed. |
| Mayfly nymphs swim in bursts | Partly. Swimmer families do. Many common riffle mayflies cling or creep. |
| Caddisfly cases tumble | Not confirmed. The case is ballast that helps it hold position. Tumble kept as nearest fit, flagged. |
| A crayfish shoots backwards | Confirmed (tail-flip). |
| Water striders skate on the surface film | Confirmed. |
| Find a stonefly and the stream is genuinely clean | Too strong. A good sign, not proof. |
| Hellgrammite is "sensitive" | Disputed between versions and programs. See record 11. |

---

## The stream reading

### The real method: Izaak Walton League Save Our Streams

1. **Sampling.** Monitors hold a kick-seine net in a riffle and disturb the stream bed upstream of it for 60 seconds, so the animals wash into the net. If fewer than 100 animals are caught, a second sample is taken. Source: https://iwla.org/wp-content/uploads/SOS-Biological-Monitoring-Data-Form.pdf , https://iwla.org/wp-content/uploads/SOS-Biological-Monitoring-Instructions.pdf
2. **Sorting.** Each **kind** of animal found gets one checkmark, in one of three columns. Source: same data form.
   - **Sensitive:** caddisflies (except net spinners), mayflies, stoneflies, water snipe flies, riffle beetles, water pennies, gilled snails. Source: https://app.oncoursesystems.com/curriculum/12346/23847987/file/23848003 (copy of the League form) and the League chart.
   - **Less Sensitive:** confirmed members are crayfish, scuds, dragonflies, damselflies and common netspinner caddisflies. Source: http://www.cnyiwla.org/p/limestone-creek.html and the League chart. The full list was not visible. Dobsonflies, fishflies, alderflies, crane flies, sowbugs and clams are probably here in the current form [not confirmed].
   - **Tolerant:** confirmed members are aquatic worms, black flies and lunged snails. Midges and leeches are probably here [not confirmed].
3. **Scoring.** Count the checkmarks in each column. Multiply Sensitive by 3, Less Sensitive by 2, Tolerant by 1. Add the three results for the index value. Sources: http://www.cnyiwla.org/p/limestone-creek.html , https://filetransfer.nashville.gov/portals/0/sitecontent/Parks/docs/nature/Student%20Phys.Chem.Macro%20Data%20Sheets.pdf , https://www.butler.k-state.edu/agriculture/water_quality/docs_citizens_science/8%20Stream%20Biology.pdf
4. **Rating.** Excellent is above 22. Good is 17 to 22. Fair is 11 to 16. Poor is below 11. Source: same three.
5. How many of each animal were caught is written down as a letter code, but it does not change the rating. Source: League form copy above.

The score counts **kinds**, not individuals. Ten mayflies score the same as one.

### Other programs, for comparison

- **EPA Streamside Biosurvey (Mid-Atlantic).** Group I sensitive (includes water pennies, hellgrammites, mayflies, stoneflies, non net-spinning caddisflies), Group II somewhat sensitive (includes crayfish, sowbugs, clams, beetle larvae, net-spinning caddisflies), Group III tolerant (worms, leeches, midges, blackflies). Weights 5.0, 3.2 and 1.2 by abundance letter; rating good, fair or poor. https://archive.epa.gov/water/archive/web/html/vms42.html , https://webarchive.library.unt.edu/eot2008/20090508153604/http:/www.epa.gov/owow/monitoring/volunteer/stream/ds4b.pdf
- **Leaf Pack Network style biotic index (Stroud).** Each group has a tolerance number from 0 to 10 (stoneflies 1, other caddisflies 2.8, mayflies 3.6, dragonflies 4, netspinners 5, snails 7). Multiply counts by the number, divide by the total count. Below 3.75 is excellent, 3.75 to 5 good, 5.1 to 6.5 fair, 6.6 to 10 poor. https://www.caryinstitute.org/sites/default/files/public/downloads/lesson-plans/5_8_Macroinvertebrate_Pollution_Tolerance_Data_Sheet.pdf (a lesson sheet built on the Stroud method; Stroud's own page was not reachable).
- Where they disagree: hellgrammites (sensitive vs middle), snails (split by gilled and lunged vs all lumped as tolerant), riffle beetles (sensitive vs middle).

### Why these animals mean clean water (for the child)

> Mayfly and stonefly nymphs breathe with gills, so they take their oxygen straight out of the water and need plenty of it. When a creek gets dirty or runs low on oxygen they are the first animals to disappear, so finding them is a good sign.

Sources: gill breathing and dissolved oxygen, https://www.maine.gov/dep/water/monitoring/biomonitoring/sampling/bugs/snails.html and https://www.maine.gov/dep/water/monitoring/biomonitoring/sampling/bugs/stoneflies.html ; sensitive animals are the first to disappear, https://dep.wv.gov/WWE/getinvolved/sos/Documents/Benthic/UMW/AquaticInverts.pdf

### Honest caveats for the game

- **Three rocks is not a survey.** The real method wants 100 or more animals from a timed net sample. The game's reading should say "signs", not a grade.
- **The real thresholds cannot be reached with this roster.** Only eight of the twelve animals are scored. If the player found every one: five or six Sensitive kinds and two or three Less Sensitive kinds give 21 or 22 points. That is "Good" and never "Excellent", and the roster has no Tolerant animals at all. Do not reuse the numbers 22, 17 and 11. Use the idea instead: count the kinds of sensitive animals found.
- **Missing animals prove nothing.** Maine DEP says the absence of stoneflies does not by itself mean pollution. Low flow, season and habitat matter. https://www.maine.gov/dep/water/monitoring/biomonitoring/sampling/bugs/stoneflies.html
- **Volunteers tend to score streams too high** because sensitive animals are easy to notice. https://webarchive.library.unt.edu/eot2008/20081204193200/http://www.usawaterquality.org/volunteer/RelatedResearch/VolMacroMonNerbonneVondracek.pdf
- Water striders, whirligig beetles, the fishing spider and the adult jewelwing are not scored. They live on or above the water and do not depend on oxygen dissolved in it.
- A suggested child-level reading: "You found three kinds of animals that need clean water. That is a good sign for this creek."


---

# Amazon, Sonoran Desert, Madagascar (30 species)

The research run for these regions stopped early on a usage limit after writing all 30 records, so its own final check did not run. Treat these as the least-checked text in the game.

# FACTS for the three new regions (amazon, sonoran, madagascar)

**Read this first.** Page fetching did not work in this session. Every direct fetch (WebFetch and curl) was refused by the session network policy, for animaldiversity.org, nhm.ac.uk, desertmuseum.org, wikipedia.org and bugguide.net alike. All facts below come from WebSearch result summaries, which quote or paraphrase the listed pages. No page was opened and read in full. For that reason **every record has `verified: false`**, as the brief requires. A URL beside a claim means that page appeared in the search result whose summary supported the claim; it does not mean the page was read end to end.

To finish verification, allow the hosts listed under Sources in the session network settings and re-check each claim, starting with those listed under 'Not verified'.

## Swaps and roster decisions

- **amazon / amazonian-giant-centipede**: species changed from *Scolopendra gigantea* to *Scolopendra viridicornis* (id kept). A taxonomic catalogue places *S. gigantea* on the Caribbean coast from Colombia to Suriname plus Trinidad and nearby islands and says the old Brazilian records need confirmation (https://zenodo.org/records/4910247). *S. viridicornis* is listed from Amazonas and Para (https://publication.plazi.org/GgServer/html/EF367556FFD4F614FEAC331DFB4DFFEF).
- **amazon / hercules-beetle**: kept. UF/IFAS says populations occur in pockets of montane and lowland rainforest in Brazil, Ecuador, Colombia and Peru (https://edis.ifas.ufl.edu/publication/IN1142/pdf). No state-level Brazilian Amazon record was found, and a 2015 revision splits the species (https://deepblue.lib.umich.edu/items/1aa498cc-dea9-4aff-94f2-7937f7860152). If that is too thin, replace it.
- **amazon / goliath-birdeater**: kept. Range includes northern Brazil (https://britannica.com/animal/goliath-birdeater-spider, https://virginiazoo.org/animal/goliath-birdeater/).
- **sonoran / western-hercules-beetle**: dropped. *Dynastes grantii* lives in pine-oak forest at about 5,000 to 6,000 feet, not in the desert (https://cales.arizona.edu/crop/vegetables/advisories/more/general23.html). The ash-tree detail was not confirmed. The region has ten records without it.
- **sonoran / vinegaroon**: kept, named *Mastigoproctus tohono* (2018), marked rare because its type locality (Portal, Cochise County) is on the south-eastern edge of the region (https://wac.nmbe.ch/order/uropygi/speciesdata/8251).
- **madagascar / flatid-leaf-bug**: kept; current name is *Flatida rosea* (*Phromnia rosea* is a synonym) and it lives in dry forest (https://en.wikipedia.org/wiki/Flatida_rosea).
- **madagascar / blue stick insect**: *Achrioptera manga* chosen over *A. fallax*, because the blue-male animals were renamed *A. manga* in 2019 (https://www.frontiersin.org/journals/ecology-and-evolution/articles/10.3389/fevo.2019.00105/full).
- **madagascar / tenth record**: brown-leaf-chameleon (*Brookesia superciliaris*), a dead-leaf chameleon that lives in the leaf litter and plays dead.
- **madagascar / sunset-moth and comet-moth**: kept as asked, but both are fliers that rest on vegetation. They are weak fits for a turn-over-cover mechanic.

## Region: amazon

Blurb: The Amazon is a warm, wet rainforest in South America, and a very large part of it is in Brazil. On the dark forest floor, ants, beetles and spiders live among dead leaves, fallen fruit and rotting logs.

- blurb source: https://www.britannica.com/animal/bullet-insect
- blurb source: https://britannica.com/animal/goliath-birdeater-spider
- blurb source: https://www.rainforest-alliance.org/species/blue-butterfly

### Leafcutter Ant (`leafcutter-ant`, *Atta*, genus)

- mm 10, mount pin, safety care, rare false, microhabitat leaf-litter, tree-trunk, buttress-root
- LEAD: It does not eat the leaf it is carrying. It takes the leaf home to feed a fungus, and the fungus is its food. <https://stri.si.edu/node/24899> <https://www.smithsonianmag.com/science-nature/small-matters-62475975/>
- The leaf pieces are fertilizer for an underground fungus garden. The ants are farmers. <https://www.smithsonianmag.com/science-nature/small-matters-62475975/> <https://stri.si.edu/node/24899>
- One nest has a single queen and hundreds of thousands or even millions of workers. <https://en.wikipedia.org/wiki/Leafcutter_ant>
- Very small workers sometimes ride on top of the leaf. They guard the carrier from flies and clean the leaf. <https://ielc.libguides.com/sdzg/factsheets/leafcutter-ant/behavior>
- The smallest workers stay underground and look after the fungus, the eggs and the young. <https://ielc.libguides.com/sdzg/factsheets/leafcutter-ant/behavior>
- A queen can live for ten years or more. <https://en.wikipedia.org/wiki/Leafcutter_ant>
- Safety note: Big workers have strong cutting jaws and can give a sharp nip, so let them walk and do not pick them up.
- Not verified / caveats: mm is a middle-sized worker body length and is an estimate; search results gave head widths (0.6 to 5 mm) but no worker body length. The nip in safetyNote was not confirmed by a medical or extension source. The claim that they carry 20 times their weight appeared only on Wikipedia and was left out.

### Army Ant (`army-ant`, *Eciton burchellii*, species)

- mm 8, mount pin, safety care, rare false, microhabitat leaf-litter, rotting-log, buttress-root
- LEAD: It has no nest to go home to. At night the whole colony hooks together into a living ball of ants, with the queen inside. <https://www.britannica.com/video/22203/Army-ants-bivouac> <https://en.wikipedia.org/wiki/Eciton_burchellii> <https://www.antwiki.org/wiki/Eciton_burchellii>
- The ball of ants is called a bivouac. It can be up to a metre across. <https://www.antwiki.org/wiki/Eciton_burchellii> <https://www.britannica.com/video/22203/Army-ants-bivouac>
- A colony has between 150,000 and 700,000 workers. <https://www.antwiki.org/wiki/Eciton_burchellii>
- When they hunt, they sweep across the forest floor in a swarm that can be 15 metres wide. <https://antwiki.org/wiki/The_Ants_Chapter_16>
- Birds called antbirds follow the swarm. They eat the insects that jump out of the way. <https://en.wikipedia.org/wiki/Eciton_burchellii>
- Workers can fill a hole in the trail with their own bodies so the others can run over them. <https://www.antwiki.org/wiki/Eciton_burchellii>
- Safety note: It bites hard to defend itself, so watch the swarm from the side and do not stand in it.
- Not verified / caveats: mm is a mid-sized worker; workers range from 3 to 12 mm. Bite severity comes from a travel-nature site, not a medical source. The stories that soldiers' jaws were used as stitches and that workers are nearly blind were not confirmed and are left out.

### Bullet Ant (`bullet-ant`, *Paraponera clavata*, species)

- mm 22, mount photo, safety observe, rare false, microhabitat tree-trunk, buttress-root
- LEAD: Its sting is rated the most painful insect sting on the Schmidt pain scale. The pain can last about a day. <https://www.britannica.com/animal/bullet-insect> <https://www.nhm.ac.uk/discover/schmidt-pain-index-insect-stings.html>
- It is one of the biggest ants, about 2 centimetres long. <https://www.britannica.com/animal/bullet-insect>
- The nest is in the soil at the bottom of a tree or a big vine. <https://www.britannica.com/animal/bullet-insect>
- Workers climb from the nest up into the treetops to find food. Sweet nectar is what they bring home most often. <https://www.gbif.org/species/144095132>
- It is not an angry ant. When the nest is in danger it makes a squeaking sound as a warning before it stings. <https://historianatural.unal.edu.co/expo1/conga_eng.html>
- In Venezuela people call it the 24-hour ant, because of how long the sting hurts. <https://www.britannica.com/animal/bullet-insect>
- Safety note: Its sting is not usually dangerous but it is extremely painful and can hurt for up to a day, so never touch it.
- Not verified / caveats: mm is worker body length (Britannica gives 18 to 25 mm). Britannica rates the sting 4+ on the Schmidt index. Colony size varies by source (several hundred to a few thousand).

### Titan Beetle (`titan-beetle`, *Titanus giganteus*, species)

- mm 150, mount pin, safety care, rare true, microhabitat rotting-log, tree-trunk
- LEAD: Nobody has ever found its grub. Scientists have only seen big holes in trees and think the grub lives inside the wood for years. <https://eol.org/pages/350689/articles> <https://pmc.ncbi.nlm.nih.gov/articles/PMC7073837>
- The biggest one that has been carefully measured was 16.7 centimetres long. That makes it one of the largest beetles in the world. <https://eol.org/pages/350689/articles>
- Its jaws are strong enough to snap a pencil in half. <https://eol.org/pages/350689/articles>
- The adult does not eat at all. It lives for only a few weeks on food it stored as a grub. <https://pmc.ncbi.nlm.nih.gov/articles/PMC7073837> <https://www.theanimalfacts.com/insects-spiders/titan-beetle>
- When it is bothered it hisses as a warning. <https://eol.org/pages/350689/articles>
- It lives in the north of Brazil and nearby countries. Males fly to lights at night. <https://pmc.ncbi.nlm.nih.gov/articles/PMC7073837>
- Safety note: It has no venom, but its jaws can snap a pencil and cut skin, so keep fingers away from the front end.
- Not verified / caveats: mm is body length of a large adult; the largest reliably measured specimen is 167 mm. Source wording is 'largest reliably measured specimen is 16.7 cm' so the game says 'one of the largest', not 'the largest'. A grub size of 30 cm is only a guess from boreholes and is left out. Microhabitat is uncertain: adults are mostly seen flying to lights.

### Hercules Beetle (`hercules-beetle`, *Dynastes hercules*, species)

- mm 150, mount pin, safety safe, rare true, microhabitat rotting-log, fallen-fruit
- LEAD: The male has a horn so long that, measured with the horn, this is the longest beetle in the world. <https://www.wikiwand.com/en/articles/Hercules_beetle> <https://www.guinnessworldrecords.com/records/partners/organisations/royal-entomological-society>
- One male was measured at 172 millimetres long with his horn. That is longer than a pencil is wide by a long way, about the length of a grown-up's hand. <https://www.guinnessworldrecords.com/records/partners/organisations/royal-entomological-society>
- Only males have the long horns. Horn size changes a lot from one male to the next, much more than legs or wings do. <https://www.wikiwand.com/en/articles/Hercules_beetle>
- It lives in patches of rainforest in Brazil, Ecuador, Colombia and Peru. <https://edis.ifas.ufl.edu/publication/IN1142/pdf>
- Scientists are still arguing about whether it is one kind of beetle or several kinds that look alike. <https://deepblue.lib.umich.edu/items/1aa498cc-dea9-4aff-94f2-7937f7860152>
- Safety note: It has no sting and no venom; the horns can pinch a finger, so hold it gently by the sides.
- Not verified / caveats: mm is total length of a big male INCLUDING the horn (record 172 mm, Guinness via Royal Entomological Society); females are much shorter. Brazilian occurrence rests on the UF/IFAS statement of 'pockets of montane and lowland rainforest in Brazil, Ecuador, Colombia, and Peru'; no state-level Brazilian Amazon record was found. A 2015 revision splits D. hercules into several species, so the Brazilian animal may be called something else. Diet, grubs in rotting wood, and the pinch are standard for Dynastes but were NOT confirmed in the search results.

### Harlequin Beetle (`harlequin-beetle`, *Acrocinus longimanus*, species)

- mm 60, mount pin, safety safe, rare false, microhabitat tree-trunk, rotting-log
- LEAD: Tiny pseudoscorpions ride under its wing covers. When the beetle flies to a new tree, they fly with it. <https://news.mongabay.com/2014/03/wonderful-creatures-meet-the-beetle-riding-arachnid/> <https://revistas.unal.edu.co/index.php/imanimundo/article/view/63117>
- The male's front legs are longer than his whole body. Its science name means long hands. <https://www.britannica.com/animal/harlequin-beetle>
- The riders tie themselves on with silk, like a seat belt. <https://news.mongabay.com/2014/03/wonderful-creatures-meet-the-beetle-riding-arachnid/>
- More than thirty pseudoscorpions have been found on one beetle. <https://news.mongabay.com/2014/03/wonderful-creatures-meet-the-beetle-riding-arachnid/>
- Its black, red and yellow pattern hides it on a tree trunk covered in fungus and lichen. <https://en.wikipedia.org/wiki/Harlequin_beetle>
- Safety note: It is harmless to people.
- Not verified / caveats: mm is body length (4.3 to 7.5 cm). 'Harmless' was not stated by a source; it is a longhorn beetle with no sting. Fig-tree hosts were not confirmed and are left out.

### Amazonian Giant Centipede (`amazonian-giant-centipede`, *Scolopendra viridicornis*, species)

- mm 180, mount photo, safety observe, rare false, microhabitat rotting-log, leaf-litter, buttress-root
- LEAD: It is a hunter with a venomous bite, and it can grow to about 19 centimetres long. <https://scielo.br/j/aa/a/gS94pqsmxMqqhXwtvTSwWdp/?lang=en> <https://en.wikipedia.org/wiki/Scolopendra_viridicornis>
- It lives across Brazil, including the Amazon states of Amazonas and Para. <https://publication.plazi.org/GgServer/html/EF367556FFD4F614FEAC331DFB4DFFEF>
- Even a hunter this big gets hunted. Scientists once found one inside a young pit viper snake. <https://scielo.br/j/aa/a/gS94pqsmxMqqhXwtvTSwWdp/?lang=en>
- Scientists found a chemical in its body that kills germs. <https://en.wikipedia.org/wiki/Scolopendra_viridicornis>
- Safety note: A giant centipede bite causes burning pain that is often severe and can last from half an hour to days; deaths are very rare, but children are at more risk.
- Not verified / caveats: SWAP OF SPECIES under the same id: Scolopendra gigantea is not confirmed from the Brazilian Amazon (catalogue: Caribbean coast of Colombia to Suriname, Trinidad, islands; old Brazilian records 'need confirmation'). S. viridicornis is the big centipede listed from Amazonas and Para. mm is body length of one estimated 190 mm adult. Movement speed and mother-guards-eggs are general centipede knowledge, not confirmed for this species.

### Goliath Birdeater (`goliath-birdeater`, *Theraphosa blondi*, species)

- mm 100, mount photo, safety observe, rare false, microhabitat buttress-root, leaf-litter, rotting-log
- LEAD: Its name says it eats birds, but it almost never does. It mostly eats earthworms and insects. <https://britannica.com/animal/goliath-birdeater-spider> <https://virginiazoo.org/animal/goliath-birdeater/>
- It is one of the biggest spiders in the world. A big one weighs about 170 grams, as much as a small apple. <https://www.nationalgeographic.com/animals/invertebrates/g/goliath-birdeater/> <https://animals.howstuffworks.com/arachnids/goliath-birdeater.htm>
- It lives in a deep burrow in the ground. <https://animals.howstuffworks.com/arachnids/goliath-birdeater.htm>
- It cannot see well. It feels the ground shake when something walks past its burrow. <https://animals.howstuffworks.com/arachnids/goliath-birdeater.htm>
- It lives in rainforest from Venezuela to the north of Brazil. <https://britannica.com/animal/goliath-birdeater-spider> <https://virginiazoo.org/animal/goliath-birdeater/>
- Safety note: It is a very large tarantula with big fangs, so it is one to look at and never to pick up.
- Not verified / caveats: mm is body length without legs; sources conflict (Britannica up to 75 mm, National Geographic and HowStuffWorks 120 to 130 mm). Weight 170 g is from a general fact site. National Geographic titles it 'the biggest spider on the planet'; the game says 'one of the biggest' to stay safe. Venom severity and itchy defensive hairs were NOT seen in search results, so safetyNote makes no claim about them.

### Blue Morpho (`blue-morpho`, *Morpho*, genus)

- mm 70, mount pin, safety safe, rare false, microhabitat fallen-fruit, leaf-litter
- LEAD: Its wings have no blue colour in them. Tiny ridges on the wing scales bounce the light, and that makes the blue. <https://www.floridamuseum.ufl.edu/science/morpho-peleides-lepidoptera-photo> <https://kids.britannica.com/students/article/morpho/53800>
- It does not visit flowers. It drinks the juice of rotting fruit through a tongue like a straw. <https://www.floridamuseum.ufl.edu/science/morpho-peleides-lepidoptera-photo> <https://www.rainforest-alliance.org/species/blue-butterfly>
- Grown-up morphos spend most of their time on the forest floor and in the low bushes, with their wings shut. <https://www.rainforest-alliance.org/species/blue-butterfly>
- The underside of the wings is brown with eyespots, so with its wings shut it is hard to see. <https://www.floridamuseum.ufl.edu/science/morpho-peleides-lepidoptera-photo>
- It lives for about 115 days from egg to the end of its life. <https://www.rainforest-alliance.org/species/blue-butterfly>
- Safety note: It is harmless; its wings are delicate, so do not hold it by them.
- Not verified / caveats: mm is FOREWING length and is an estimate from wingspan (sources give wingspan 12.5 to 20 cm; no forewing figure found). The Florida Museum page is about Morpho peleides, a Central American species; the record is at genus level for the Amazon blue morphos. Erratic flight is not sourced.

### Whip Spider (`whip-spider`, *Heterophrynus*, genus)

- mm 30, mount photo, safety care, rare false, microhabitat buttress-root, tree-trunk, rotting-log
- LEAD: It has eight legs but walks on only six. The front two are long thin feelers that it waves around in the dark. <https://www.wikipedia.org/wiki/Amblypygi> <https://regionalia.blb-karlsruhe.de/files/22507/BLB_Foelix_Hebets_Whip_Spiders.pdf>
- It has no venom and no silk. <https://www.wikipedia.org/wiki/Amblypygi>
- It often walks sideways, like a crab. <https://www.wikipedia.org/wiki/Amblypygi>
- It comes out at night. In the day it hides in places like the folds of big tree roots. <https://pmc.ncbi.nlm.nih.gov/articles/PMC7475008>
- The babies climb onto their mother's back and ride there until they shed their skin for the first time. <https://news.cornell.edu/node/275326> <https://www.wikipedia.org/wiki/Amblypygi>
- Safety note: It has no venom and rarely bites, but its spiny front claws can prick a finger.
- Not verified / caveats: mm is body length and is an estimate; the order ranges from 5 to 45 mm and no Heterophrynus figure was found. curl=true means it freezes flat against the bark (freezing is my reading, not a quoted source).

## Region: sonoran

Blurb: The Sonoran Desert in Arizona gets rain in two seasons, gentle rain in winter and big thunderstorms in summer. It has more kinds of living things than any other desert in North America.

- blurb source: https://www.nps.gov/im/sodn/climate.htm
- blurb source: https://www.usgs.gov/geology-and-ecology-of-national-parks/ecology-saguaro-national-park

### Giant Desert Hairy Scorpion (`giant-desert-hairy-scorpion`, *Hadrurus arizonensis*, species)

- mm 140, mount photo, safety observe, rare true, microhabitat burrow, flat-rock, sandy-wash
- LEAD: Shine an ultraviolet torch on it at night and it glows blue-green. Nobody is sure why scorpions do this. <https://animals.howstuffworks.com/arachnids/why-scorpions-glow-under-black-light.htm> <https://archive.org/download/biostor-217378/biostor-217378.pdf>
- It is the largest scorpion in North America, about 14 centimetres long. <https://en.wikipedia.org/wiki/Hadrurus_arizonensis> <https://lazoo.org/explore-your-zoo/our-animals/invertebrates/desert-hairy-scorpion/>
- The glow comes from a thin layer in its hard outer skin. <https://animals.howstuffworks.com/arachnids/why-scorpions-glow-under-black-light.htm>
- A scorpion that has just shed its skin does not glow until the new skin hardens. <https://animals.howstuffworks.com/arachnids/why-scorpions-glow-under-black-light.htm>
- It shelters in burrows, small caves and cracks. <https://en.wikipedia.org/wiki/Hadrurus_arizonensis>
- Safety note: Its sting is painful, something like a bee sting, and is not strong enough to be deadly to a healthy person, but it must never be handled.
- Not verified / caveats: mm is TOTAL length including the tail, as scorpion lengths are given that way (14 cm; one source says 10 to 18 cm). Fluorescence is sourced for scorpions in general, not this species by name. 'Like a bee sting' comes from Wikipedia and a zoo page, not a medical source. Babies riding on the mother's back was not confirmed for this record.

### Arizona Bark Scorpion (`arizona-bark-scorpion`, *Centruroides sculpturatus*, species)

- mm 65, mount photo, safety observe, rare false, microhabitat dead-cactus, fallen-branch, flat-rock
- LEAD: It is the only scorpion in Arizona that really likes to climb. It often rests upside down, or flat against a wall. <https://extension.arizona.edu/sites/extension.arizona.edu/files/pubs/az1768-2018.pdf>
- Its sting is the most serious of any scorpion in North America. <https://emra.org/emresident/article/scorpions-sting> <https://msdmanuals.com/professional/injuries-poisoning/bites-and-stings/scorpion-stings>
- It likes company. It is the only Arizona scorpion that shares its hiding place with others. <https://telemedicine.arizona.edu/sites/default/files/webinar_files/Biology%20of%20Centruroides%20Klotz.pdf>
- It lives under tree bark, which is how it got its name. <https://ipm.ucanr.edu/home-and-landscape/scorpions/>
- It is small and slim, 5 to 7 centimetres long with its tail. <https://www.seattlechildrens.org/conditions/a-z/scorpion-sting/>
- Safety note: Its sting causes pain, numbness and tingling, and can make a small child seriously ill, so a sting to a child needs a call to poison control straight away.
- Not verified / caveats: mm is TOTAL length including tail. Source wording is 'most clinically significant venomous species of scorpion indigenous to North America'; the game says 'most serious sting'. Deaths have been recorded in children under six (MSD Manual), and an antivenom exists. A group size (20 to 30) was not confirmed and is left out.

### Desert Blonde Tarantula (`desert-blonde-tarantula`, *Aphonopelma chalcodes*, species)

- mm 60, mount photo, safety observe, rare false, microhabitat burrow, flat-rock
- LEAD: She may live in the same burrow for decades. <https://en.wikipedia.org/wiki/Aphonopelma_chalcodes>
- It comes out at night, which keeps it out of the heat of the day. <https://desertmuseum.org/books/nhsd_tarantula.php>
- It digs its burrow under a stone, or moves into a hole a mouse has left. <https://en.wikipedia.org/wiki/Aphonopelma_chalcodes>
- It is shy and will not bite a person unless it is badly bothered. <https://www.nps.gov/articles/tarantula.htm>
- The hairs on its body are a defence. They can make skin itch. <https://www.livescience.com/60240-north-american-desert-tarantulas-photos.html>
- You are most likely to see one walking about in the summer rainy season. <https://en.wikipedia.org/wiki/Aphonopelma_chalcodes>
- Safety note: It is timid and its venom is not dangerous to people, but its loose hairs can irritate skin and eyes and a fall can kill it, so it is never picked up.
- Not verified / caveats: mm is body length without legs and is NOT from a fetched source (search results gave only a female leg span of about 13 cm). Lifespan figures conflict between sources (females 20 to 25 years on one fact sheet) so the game says 'decades' as Wikipedia does. 'A fall can kill it' is general tarantula-keeping knowledge, not sourced here.

### Tarantula Hawk (`tarantula-hawk`, *Pepsis*, genus)

- mm 40, mount photo, safety observe, rare false, microhabitat sandy-wash, burrow
- LEAD: The mother wasp stings a tarantula so it cannot move, then drags it to a burrow and lays one egg on it. <https://www.nhm.ac.uk/discover/the-most-painful-wasp-sting-in-the-world-explained.html> <https://www.discoverwildlife.com/animal-facts/insects-invertebrates/tarantula-hawk-wasp-sting>
- The grub hatches and eats the spider, which is still alive. <https://www.discoverwildlife.com/animal-facts/insects-invertebrates/tarantula-hawk-wasp-sting>
- Grown-up tarantula hawks are gentle and feed almost only on nectar from flowers. <https://www.discoverwildlife.com/animal-facts/insects-invertebrates/tarantula-hawk-wasp-sting>
- Its sting scores 4, the top of the Schmidt pain scale. The pain lasts about five minutes. <https://www.nhm.ac.uk/discover/the-most-painful-wasp-sting-in-the-world-explained.html>
- The scientist who made the pain scale said the only thing to do is lie down and scream. <https://www.nhm.ac.uk/discover/the-most-painful-wasp-sting-in-the-world-explained.html> <https://daily.jstor.org/sting-dont-stand-so-close-to-the-tarantula-hawk>
- Safety note: It is not aggressive, but its sting is one of the most painful of any insect for about five minutes, so watch and never touch.
- Not verified / caveats: mm is body length and is NOT from a fetched source (commonly given as up to about 50 mm). One source ranks the sting second behind the bullet ant; both rate it 4. It is found walking on open ground rather than under cover, so it suits the wash and burrow covers only.

### Pinacate Beetle (`pinacate-beetle`, *Eleodes*, genus)

- mm 30, mount pin, safety care, rare false, microhabitat flat-rock, fallen-branch, sandy-wash
- LEAD: When it is scared it does a headstand, with its back end pointing up at you. If that does not work, it sprays a stinky liquid. <https://bugoftheweek.com/blog/2013/1/17/headstands-in-the-desert-ieleodes-spi> <https://www.extension.arizona.edu/sites/extension.arizona.edu/files/barnesm/PinacateBeetle.pdf>
- It cannot fly. Its wing covers are joined together and there are no flying wings underneath. <https://bugoftheweek.com/blog/2013/1/17/headstands-in-the-desert-ieleodes-spi>
- The grasshopper mouse knows how to beat it. The mouse grabs the beetle, pushes its back end into the soil, and eats it from the head down. <https://www.extension.arizona.edu/sites/extension.arizona.edu/files/barnesm/PinacateBeetle.pdf>
- The spray smells bad and can sting skin and eyes. <https://www.extension.arizona.edu/sites/extension.arizona.edu/files/barnesm/PinacateBeetle.pdf>
- People also call it the stink beetle. <https://bugguide.net/node/view/21103> <https://pbssocal.org/redefine/the-pinacate-beetle-is-not-afraid-of-you>
- Safety note: It is harmless, but its spray smells bad and can irritate skin and eyes, so wash hands after touching it.
- Not verified / caveats: mm is body length and is NOT from a fetched source. curl=true here stands for the headstand freeze (it stops and tips up, it does not ball up). Diet was not confirmed in search results; darkling beetles are scavengers.

### Giant Desert Centipede (`giant-desert-centipede`, *Scolopendra heros*, species)

- mm 165, mount photo, safety observe, rare false, microhabitat flat-rock, fallen-branch, dead-cactus
- LEAD: It is the largest centipede in North America. A big one is 20 centimetres long, and it can catch lizards and young mice. <https://en.wikipedia.org/wiki/Scolopendra_heros> <https://www.terminix.com/blog/education/giant-desert-centipedes/> <https://arthropod.uark.edu/?p=27347>
- It hides in the day and comes out to hunt at night. <https://www.terminix.com/blog/education/giant-desert-centipedes/>
- It can pinch with its last pair of legs as well as bite with its front fangs. <https://www.terminix.com/blog/education/giant-desert-centipedes/>
- Look for it under rocks and logs. <https://www.terminix.com/blog/education/giant-desert-centipedes/> <https://mdc.mo.gov/discover-nature/field-guide/giant-redheaded-centipede>
- It is not out to get people and would rather run away. <https://www.terminix.com/blog/education/giant-desert-centipedes/>
- Safety note: Its bite causes sharp, searing pain and swelling; no deaths are confirmed, but it should never be handled.
- Not verified / caveats: mm is average body length (about 6.5 inches, up to nearly 8). Colour varies by region so no colour clue is used. Diet list is from a pest-control education page. Egg guarding was not confirmed.

### Desert Millipede (`desert-millipede`, *Orthoporus ornatus*, species)

- mm 130, mount jar, safety care, rare false, microhabitat sandy-wash, fallen-branch, flat-rock
- LEAD: It spends most of the year underground. After a big summer storm, lots of them come up at once. <https://www.nps.gov/petr/planyourvisit/millipedes.htm> <https://www.marfapublicradio.org/show/nature-notes/2017-01-12/millipedes-the-crypt-dwellers-of-west-texas>
- When it is scared it curls into a coil and lets out a bad-tasting liquid. <https://www.nps.gov/petr/learn/nature/millipede.htm>
- It eats just about anything that is dead, plant or animal. <https://www.nps.gov/petr/planyourvisit/millipedes.htm>
- It can live for up to ten years. <https://en.wikipedia.org/wiki/Orthoporus_ornatus>
- By eating fallen plant bits it puts goodness back into the desert soil. <https://www.marfapublicradio.org/show/nature-notes/2017-01-12/millipedes-the-crypt-dwellers-of-west-texas>
- Safety note: It is harmless and cannot bite, but the liquid it gives off can irritate skin and eyes, so wash hands afterwards.
- Not verified / caveats: mm is body length; sources range from about 10 cm typical to 15 cm average (NPS, 6 inches). The ten-year lifespan is from Wikipedia only.

### Vinegaroon (`vinegaroon`, *Mastigoproctus tohono*, species)

- mm 50, mount photo, safety care, rare true, microhabitat flat-rock, burrow, fallen-branch
- LEAD: It sprays vinegar. The spray comes from the base of its thin tail and is mostly the same acid that makes vinegar sour. <https://edis.ifas.ufl.edu/publication/IN890/pdf> <https://www.kqed.org/science/1978748/the-vinegaroon-sprays-acid-to-foil-its-foes>
- It has no venom at all. It has no stinger like a scorpion and no venomous bite like some spiders. <https://edis.ifas.ufl.edu/publication/IN890/pdf>
- The Arizona kind was only given its own name in 2018. Before that, people thought all the big vinegaroons were one kind. <https://research.amnh.org/users/lorenzo/PDF/Barrales_et_al_2018.pdf> <https://wac.nmbe.ch/order/uropygi/speciesdata/8251>
- It hides in a burrow to stay out of the sun and away from hunters. <https://edis.ifas.ufl.edu/publication/IN890/pdf>
- The spray does not hurt skin, but it stings badly in eyes or noses. <https://edis.ifas.ufl.edu/publication/IN890/pdf>
- Safety note: It has no venom; its vinegar spray is harmless on skin but stings badly in the eyes, so keep faces away.
- Not verified / caveats: mm is body length without the tail and is NOT from a fetched source. Current name for the Arizona animal is Mastigoproctus tohono Barrales-Alcala, Francke and Prendini 2018 (split from M. giganteus). Its type locality is Portal, Cochise County, in far southeastern Arizona, which is sky-island and Chihuahuan-edge country, not the low Sonoran Desert around Tucson and Phoenix; that placement is my reading of the locality and is why it is marked rare. The 85 percent acetic acid figure is from the UF/IFAS sheet on M. giganteus.

### Sun Spider (`sun-spider`, *Solifugae*, order)

- mm 25, mount photo, safety care, rare false, microhabitat flat-rock, sandy-wash, fallen-branch
- LEAD: It is not a spider and not a scorpion. It has no venom and no silk, only very big jaws and a lot of speed. <https://ph.health.mil/topics/entomology/what/Pages/Camel-Spider.aspx> <https://a-z-animals.com/blog/camel-spiders-of-arizona/> <https://extension.arizona.edu/sites/extension.arizona.edu/files/attachment/Solpugids_0.pdf>
- People say it chases them. It is really running into their shadow to get out of the sun. <https://cales.arizona.edu/yavapai/anr/hort/byg/archive/solpugid2020.html>
- It hunts at night and is very hard to find in the day. <https://extension.arizona.edu/sites/extension.arizona.edu/files/attachment/Solpugids_0.pdf>
- It is also called a wind scorpion and a camel spider. <https://cales.arizona.edu/yavapai/anr/hort/byg/archive/solpugid2020.html>
- Its jaws are huge for its size. <https://a-z-animals.com/blog/camel-spiders-of-arizona/>
- Safety note: It has no venom, but its big jaws can give a painful nip if it is grabbed.
- Not verified / caveats: mm is body length and is NOT from a fetched source; record is at order level because Arizona has many species. The painful nip is from a general animal site, not a medical source.

### Palo Verde Beetle (`palo-verde-beetle`, *Derobrachus hovorei*, species)

- mm 76, mount pin, safety care, rare false, microhabitat burrow, fallen-branch, sandy-wash
- LEAD: Its grub lives underground in tree roots for three or four years. The grown-up beetle then lives for about one month. <https://desertmuseum.org/kids/oz/long-fact-sheets/Palo%20Vere%20Grub.php>
- It is one of the largest beetles in North America, about 8 centimetres long. <https://en.wikipedia.org/wiki/Derobrachus_hovorei> <https://bugguide.net/node/view/74830>
- The grown-up does not eat. It lives on the food it stored as a grub. <https://en.wikipedia.org/wiki/Derobrachus_hovorei>
- The grubs feed on the roots of the palo verde tree, which is how the beetle got its name. <https://en.wikipedia.org/wiki/Derobrachus_hovorei> <https://desertmuseum.org/kids/oz/long-fact-sheets/Palo%20Vere%20Grub.php>
- Grown-ups come out of the ground in summer and are around from July to October. <https://en.wikipedia.org/wiki/Derobrachus_hovorei> <https://pbssocal.org/redefine/this-month-desert-monsters-emerge-from-their-subterranean-lairs>
- Safety note: It has no sting or venom, but it has strong jaws and may nip if it is held.
- Not verified / caveats: mm is body length (about 3 inches; sources say up to 4). The nip is not from a fetched source. Emergence being triggered by monsoon rain was not confirmed, only the summer timing.

## Region: madagascar

Blurb: Madagascar is a big island off the coast of Africa. Most of its millipedes, and many of its other animals, live nowhere else on Earth.

- blurb source: https://journalmcd.com/index.php/mcd/article/view/mcd.v15i1.4/659
- blurb source: https://pubmed.ncbi.nlm.nih.gov/36454829/

### Madagascar Hissing Cockroach (`hissing-cockroach`, *Gromphadorhina portentosa*, species)

- mm 65, mount pin, safety safe, rare false, microhabitat rotting-log, leaf-litter
- LEAD: It hisses by pushing air out of breathing holes in its sides. No voice, no wings, only air. <https://www.nationalgeographic.com/animals/invertebrates/facts/madagascar-hissing-cockroach> <https://extension.okstate.edu/fact-sheets/madagascar-hissing-cockroaches-information-and-care.html>
- It has no wings at all, which is unusual for a cockroach. <https://www.nationalgeographic.com/animals/invertebrates/facts/madagascar-hissing-cockroach>
- Males have horns. They ram each other with them, hissing the whole time, and the loser is not hurt. <https://extension.okstate.edu/fact-sheets/madagascar-hissing-cockroaches-information-and-care.html>
- The mother keeps her eggs inside her body until they hatch, so the babies are born live. <https://www.nationalgeographic.com/animals/invertebrates/facts/madagascar-hissing-cockroach>
- It lives in hollow logs on the forest floor and does not come into houses. <https://lawrencehallofscience.org/animals/madagascar-hissing-cockroach/> <https://www.nationalgeographic.com/animals/invertebrates/facts/madagascar-hissing-cockroach>
- Just after it sheds its skin it is white, until the new skin hardens. <https://extension.okstate.edu/fact-sheets/madagascar-hissing-cockroaches-information-and-care.html>
- Safety note: It is harmless; its jaws are too weak to hurt a finger.
- Not verified / caveats: mm is body length (5 to 7.5 cm). It is a good climber (San Francisco Zoo). Lifespan 2 to 5 years (National Geographic).

### Giraffe Weevil (`giraffe-weevil`, *Trachelophorus giraffa*, species)

- mm 25, mount pin, safety safe, rare false, microhabitat low-branch
- LEAD: The male's neck is two or three times as long as the female's. Males use their necks to push and shove each other. <https://en.wikipedia.org/wiki/Giraffe_weevil> <https://www.discoverwildlife.com/animal-facts/insects-invertebrates/giraffe-necked-weevil-facts>
- The mother rolls a leaf into a tube, lays one egg inside, and then snips the tube off the tree. <https://en.wikipedia.org/wiki/Giraffe_weevil>
- It lives on one kind of small tree and spends almost its whole life there. <https://en.wikipedia.org/wiki/Giraffe_weevil>
- A male is about 2.5 centimetres long with his neck, which is long for a weevil of his family. <https://en.wikipedia.org/wiki/Giraffe_weevil>
- Safety note: It is harmless to people.
- Not verified / caveats: mm is total length of a male including the neck. 'Harmless' is not from a stated source. Red and black colouring in the last clue is well known but was not in the search snippets.

### Giant Pill-Millipede (`giant-pill-millipede`, *Zoosphaerium*, genus)

- mm 60, mount photo, safety safe, rare false, microhabitat leaf-litter, rotting-log, mossy-stone
- LEAD: It rolls into a ball. A female of the biggest kind rolls into a ball the size of a tennis ball. <https://treatment.plazi.org/GgServer/html/03BF4B62FF9AE0111C36FA798627FBCB> <https://en.wikipedia.org/wiki/Zoosphaerium_neptunus>
- The biggest kind is the largest giant pill-millipede known. Females reach 9 centimetres long and males about half that. <https://en.wikipedia.org/wiki/Zoosphaerium_neptunus> <https://treatment.plazi.org/GgServer/html/03BF4B62FF9AE0111C36FA798627FBCB>
- It lives only in Madagascar. <https://en.wikipedia.org/wiki/Zoosphaerium_neptunus>
- Animals on islands sometimes grow much bigger than their relatives. This is called island gigantism. <https://en.wikipedia.org/wiki/Zoosphaerium_neptunus>
- One kind sometimes gathers in swarms of tens of thousands. <https://en.wikipedia.org/wiki/Zoosphaerium_neptunus>
- Safety note: It is harmless and cannot bite or sting.
- Not verified / caveats: mm is body length for the genus in general; the record species Zoosphaerium neptunus has females to 90 mm and males about 45 mm. Diet and 'harmless' are general pill-millipede knowledge, not in search snippets. mount is photo because giant pill-millipedes are restricted to shrinking forest (my judgement). Note the creek pill bug is a crustacean, not a millipede, so the 'cousin' clue means look-alike, see confuse.

### Fire Millipede (`fire-millipede`, *Aphistogoniulus*, genus)

- mm 110, mount photo, safety care, rare false, microhabitat leaf-litter, rotting-log
- LEAD: Scientists call these the fire millipedes because they are bright red and black. <https://pmc.ncbi.nlm.nih.gov/articles/PMC4086051> <https://bonn.leibniz-lib.de/en/node/7115>
- They are big, about 11 centimetres long. <https://tb.plazi.org/GgServer/html/0394B500FFD3FFB5FF322C9CD5F7F8AD>
- They live only in Madagascar. <https://pmc.ncbi.nlm.nih.gov/articles/PMC3232213>
- Some kinds have scary science names that mean things like devil and vampire. <https://bonn.leibniz-lib.de/en/node/7115>
- Each kind lives in its own patch of forest. When the forest between patches is cut down, they cannot reach each other. <https://pmc.ncbi.nlm.nih.gov/articles/PMC3232213>
- Safety note: It cannot bite, but like most millipedes it may give off a liquid that irritates skin, so do not pick it up.
- Not verified / caveats: mm is body length (species range from about 105 to 146 mm; one source says up to 185 mm). Diet, coiling and defensive liquid are general millipede biology, NOT confirmed for this genus in search results. mount is photo because species have tiny ranges in threatened forest.

### Flatid Leaf Bug (`flatid-leaf-bug`, *Flatida rosea*, species)

- mm 20, mount pin, safety safe, rare false, microhabitat low-branch, tree-trunk
- LEAD: A group of them sits on a stem all facing the same way. Together they look like a spike of pink flowers. <https://en.wikipedia.org/wiki/Flatida_rosea>
- The young have no wings. They are covered in white wax with a tail of waxy threads. <https://en.wikipedia.org/wiki/Flatida_rosea> <https://photos.wildmadagascar.org/images/madagascar_ankarafantsika_0294.shtml>
- It pushes its mouth through the bark and sucks sap. <https://en.wikipedia.org/wiki/Flatida_rosea>
- The young make lots of sweet honeydew, and a bird called a coua comes to feed on it. <https://en.wikipedia.org/wiki/Flatida_rosea>
- If you disturb the grown-ups, they jump. <https://en.wikipedia.org/wiki/Flatida_rosea>
- Safety note: It is harmless to people.
- Not verified / caveats: The name Phromnia rosea is a synonym; the current name is Flatida rosea. It lives in DRY forest in Madagascar on a liana, not rainforest floor. mm is NOT from a fetched source. 'Harmless' is not from a stated source.

### Comet Moth (`comet-moth`, *Argema mittrei*, species)

- mm 100, mount photo, safety safe, rare true, microhabitat low-branch, tree-trunk
- LEAD: The grown-up moth has no mouth. It cannot eat, and it lives for only about four or five days. <https://a-z-animals.com/animals/comet-moth/> <https://en.wikipedia.org/wiki/Comet_moth>
- Its tails are about 15 centimetres long. <https://a-z-animals.com/animals/comet-moth/>
- It is one of the largest silk moths in the world, about 20 centimetres across. <https://a-z-animals.com/animals/comet-moth/>
- Its cocoon is full of little holes. Scientists think the holes let rain drain out so the moth inside does not drown. <https://en.wikipedia.org/wiki/Comet_moth>
- It lives only in the rainforests of Madagascar. Males have big feathery antennae. <https://en.wikipedia.org/wiki/Comet_moth> <https://a-z-animals.com/animals/comet-moth/>
- Safety note: It is harmless; it is a rare moth with a very short life, so it is only ever photographed.
- Not verified / caveats: mm is FOREWING length and is an estimate (half of the roughly 20 cm wingspan); no forewing figure found. Lifespan varies by source (4 to 5 days, 4 to 6 days, about a week, under 12 days). All figures come from general fact sites and Wikipedia, no museum page was reached. Yellow with red tails is well known but was not in the snippets. curl=true means it sits still by day (not sourced).

### Madagascan Sunset Moth (`sunset-moth`, *Chrysiridia rhipheus*, species)

- mm 40, mount pin, safety safe, rare false, microhabitat low-branch, tree-trunk
- LEAD: It is a moth that flies in the daytime. It is so colourful that the first scientist to describe it thought it was a butterfly. <https://en.wikipedia.org/wiki/Chrysiridia_rhipheus>
- The shiny colours are not paint. They come from the way thin layers in the wing scales bend the light. Only the black is real colour. <https://en.wikipedia.org/wiki/Chrysiridia_rhipheus>
- Its caterpillars eat a poisonous plant and keep the poison in their bodies, even after they turn into moths. <https://earthpedia.earth.com/animal-encyclopedia/undefined/uraniidae/chrysiridia-rhipheus>
- Big groups of them fly from one side of Madagascar to the other to find fresh plants. <https://earthpedia.earth.com/animal-encyclopedia/undefined/uraniidae/chrysiridia-rhipheus>
- Its wings are 7 to 9 centimetres across. <https://en.wikipedia.org/wiki/Chrysiridia_rhipheus>
- Safety note: It is harmless to touch, though its body holds plant poisons that make it bad for birds to eat.
- Not verified / caveats: mm is FOREWING length and is an estimate from the 7 to 9 cm wingspan. All claims rest on Wikipedia and a mirror-style encyclopedia page. It is a flier, not a ground or under-cover animal, so it is a weak fit for the turn-over-cover mechanic.

### Darwin's Bark Spider (`darwins-bark-spider`, *Caerostris darwini*, species)

- mm 20, mount photo, safety care, rare false, microhabitat tree-trunk, low-branch
- LEAD: Its silk is the toughest stuff made by any living thing that scientists have tested. It is more than ten times as tough as the material in bulletproof vests. <https://pmc.ncbi.nlm.nih.gov/articles/PMC2939878> <https://www.livescience.com/8686-itsy-bitsy-spider-web-10-times-stronger-kevlar.html>
- It builds its web across a river. The lines that hold the web can be 25 metres long, from one bank to the other. <https://insider.si.edu/2010/10/newly-named-spider-from-madagascar-spins-some-of-the-largest-webs-on-record> <https://pmc.ncbi.nlm.nih.gov/articles/PMC2939878>
- The web itself can be 2.8 square metres, the largest round web ever measured. <https://pmc.ncbi.nlm.nih.gov/articles/PMC2939878> <https://insider.si.edu/2010/10/newly-named-spider-from-madagascar-spins-some-of-the-largest-webs-on-record>
- Scientists only found it in 2009 and named it in 2010. <https://insider.si.edu/2010/10/newly-named-spider-from-madagascar-spins-some-of-the-largest-webs-on-record> <https://www.bioone.org/doi/full/10.1636/B09-113.1>
- The female is big and the male is tiny. Bark spiders are very hard to see when they sit on bark. <https://insider.si.edu/2010/10/newly-named-spider-from-madagascar-spins-some-of-the-largest-webs-on-record> <https://www.bioone.org/doi/full/10.1636/B09-113.1>
- Safety note: No source says its bite is a danger to people, but it is a spider, so it is watched and not handled.
- Not verified / caveats: mm is female body length and is NOT confirmed (commonly given as about 18 to 22 mm; search results gave only 3 to 4 cm with legs out). Source wording: 'toughest biological material' ever studied, 'over 10 times' Kevlar (Agnarsson, Kuntner and Blackledge 2010). 'Largest orb ever measured, to our knowledge' is the authors' wording. Bite severity is unknown from sources. curl=true means it sits tight on bark.

### Blue Stick Insect (`blue-stick-insect`, *Achrioptera manga*, species)

- mm 150, mount photo, safety safe, rare true, microhabitat low-branch, tree-trunk
- LEAD: Most stick insects hide by looking like a twig. The male of this one is bright blue, and scientists do not know why. <https://news.mongabay.com/2019/04/colorful-display-of-newly-described-stick-insects-confounds-scientists> <https://www.frontiersin.org/journals/ecology-and-evolution/articles/10.3389/fevo.2019.00105/full>
- It was only named in 2019. Its name, manga, is the word for blue in the language of Madagascar. <https://www.frontiersin.org/journals/ecology-and-evolution/articles/10.3389/fevo.2019.00105/full> <https://en.wikipedia.org/wiki/Achrioptera_manga>
- It is a giant, between 15 and 24 centimetres long. <https://www.frontiersin.org/journals/ecology-and-evolution/articles/10.3389/fevo.2019.00105/full>
- It lives in just two small forests in the far north of Madagascar. <https://en.wikipedia.org/wiki/Achrioptera_manga> <https://www.frontiersin.org/journals/ecology-and-evolution/articles/10.3389/fevo.2019.00105/full>
- Before 2019 people mixed it up with a green cousin. <https://www.frontiersin.org/journals/ecology-and-evolution/articles/10.3389/fevo.2019.00105/full> <https://en.wikipedia.org/wiki/Achrioptera_manga>
- Safety note: It is harmless, but it lives in only two small forests, so it is photographed and left where it is.
- Not verified / caveats: mm is body length at the low end of the 15 to 24 cm range given for these giant species (males are the smaller sex; not confirmed). Female colour was not confirmed and is not mentioned. Diet 'leaves' and swaying are general stick-insect biology, not in snippets. It lives in dry northern forest, not eastern rainforest.

### Brown Leaf Chameleon (`brown-leaf-chameleon`, *Brookesia superciliaris*, species)

- mm 90, mount photo, safety safe, rare false, microhabitat leaf-litter, low-branch, mossy-stone
- LEAD: It looks just like a dead leaf. If something scares it, it tucks its legs in, rolls onto its side and plays dead. <https://wikipedia.com/wiki/Brown_leaf_chameleon> <https://www.animalia.bio/brown-leaf-chameleon>
- It spends its days hunting among the dead leaves on the forest floor. <https://wikipedia.com/wiki/Brown_leaf_chameleon>
- It is small for a chameleon, about 9 centimetres long with its tail. <https://madcham.de/en/brookesia-supercilliaris>
- It lives in the forests of eastern Madagascar. <https://wikipedia.com/wiki/Brown_leaf_chameleon> <https://madcham.de/en/brookesia-supercilliaris>
- Safety note: It is harmless and fragile, so look, take a photo and let it walk away.
- Not verified / caveats: My added tenth record. mm is TOTAL length including tail (85 to 95 mm). Diet and egg-laying are general chameleon biology, not in search snippets. 'Sleeps on low twigs at night' was not confirmed and is left out. Chameleons are protected in trade, so mount is photo.



---

# Written without a source (needs checking)

- Region blurb, Chestnut Ridge: "Chestnut Ridge is a long wooded ridge in western Pennsylvania. Loyalhanna Creek cuts through it." From memory.
- Kit text: "Desert animals come out after dark, when it is cool." From memory.
- Stream reading wording in `src/js/field.js` ("That is a good sign", "Stream monitors look under many rocks before they decide"). It follows the Save Our Streams method described above but the sentences are mine.
- Creek water groups were set conservatively: the hellgrammite is `moderate` and the gilled snail is unscored, because the current tally sheet could not be read.

---

# New animals, November 2026 (65)

Added by five research helpers. As before, no source page could be opened from the build
environment; every claim rests on search-result extracts and is marked `checked: "search-extract"`.
Each world's file lists every claim beside its source, what was estimated, and what was swapped out:

- `research/FACTS-forest-new.md` (14)
- `research/FACTS-creek-new.md` (9; the eastern elliptio mussel was dropped because no source placed it in western Pennsylvania's Ohio basin)
- `research/FACTS-amazon-new.md` (14)
- `research/FACTS-sonoran-new.md` (14)
- `research/FACTS-madagascar-new.md` (14)

Removed after review: the cherry millipede's "enough poison to kill six mice" (Wikipedia only).

Card bullets (`bits`, 10 words or fewer) on the original 71 animals restate claims already in each
record; no new claims were added for them.

The "about the size of" comparisons on cards use everyday objects: sesame seed (about 3 to 4 mm),
grain of rice (about 7 mm), pea (about 8 to 10 mm), US penny (19.05 mm, US Mint), paper clip
(about 33 mm for a standard No. 1), AA battery (50.5 mm, IEC LR6), crayon (about 92 mm),
unsharpened pencil (about 190 mm). These are general values, not checked against a source page.

---

# Bartram's Garden, Philadelphia (38 species, 2026-12-18)

Files: `data/species/bartrams.json` (meadow and garden, 17), `bartrams-wetland.json` (12), `bartrams-dock.json` (fish, 9).

**How this was checked:** unlike the older sections, every record here was checked against a **full page read**, but only of Wikipedia (the network allowed `en.wikipedia.org`, `bartramsgarden.org`, `inaturalist.org` and `fishandboat.com`, which redirects to a blocked host; PSU Extension, PA Game Commission, NPS, BugGuide and animaldiversity.org were refused). Each record's `checked` is `"page-read"` and its `notes` say which sentence came from where, and which lines are **UNCONFIRMED**. No claim was checked against a state agency or extension page: that pass is still to do.

- **Park claims** (10 meadow hives and honey for sale, milkweed in the Meadow, pickerel frogs, red-bellied turtles, white perch, common carp, bluegill, channel catfish and American eel in the river, 5 to 7 feet of tide, the oldest surviving botanic garden, William Bartram as naturalist and artist) come from pages read on bartramsgarden.org (`/river/`, `/visit/`, `/botanic-garden/` and the map pins on `/explore/`).
- **Occurrence:** each record links the iNaturalist place (Bartram's Garden, place 122846) or, for fish and a few others with no record inside the park, the wider Philadelphia box. The box is evidence the animal lives in the tidal rivers nearby, not at the dock.
- **Sizes marked unconfirmed** (the page read gave none, so `mm` is a scale guess): honey bee, carpenter bee, harlequin bug, orchard orbweaver, swamp cicada, pickerel frog, pond slider. Others used a page range or its midpoint (named in `notes`). `lengthIn` for every fish except striped bass (the page's average) is a typical angler catch, **not source-confirmed**.
- **Unconfirmed lines** (in `notes`): swamp cicada diet and nymphs, grove snail and pond slider and red-bellied cooter and map turtle and mosquitofish diet, snakehead parenting, blue crab pinch, carpenter bee and orchard orbweaver stinging/harmlessness (no safety claim is made beyond "look, do not grab"), day or night activity where the page is silent (set to "both").
- **Not claimed:** a fish ladder (the Philadelphia Water Department page was not read), John Bartram planting the ginkgo (the park says it came from London in 1785), pipevine in the park's collection, eastern oyster and goldfish (left out on purpose).
- **Safety and release lines** follow the older records: stinging bees and the cicada-killer are photo only, the red-bellied cooter is a protected animal (Pennsylvania threatened per Wikipedia, PA Fish and Boat plan not read), invaders get a calm line, every fish goes back (the park page says PA DEP limits eating Tidal Schuylkill fish).

---

# John Heinz National Wildlife Refuge at Tinicum, Philadelphia (22 new species, 2026-12-18)

Files: `data/species/heinz.json` (woods, meadow and pond edge, 6), `heinz-marsh.json` (marsh edge, 12), `heinz-creek.json` (fish, 4). The other animals at the refuge are shared with older worlds and keep those worlds' records.

**How this was checked:** every record's `checked` is `"page-read"` and its `notes` list what came from which page. Pages actually read this time:
- **Fish (6 animals):** the PA Fish and Boat book *Pennsylvania Fishes* (pa.gov PDF, read through its text): banded killifish, gizzard shad, brown bullhead, white catfish, redbreast sunfish (looks, habits, nesting, maximum or typical sizes), tessellated darter. The PFBC redbreast species page gave no size.
- **Animal Diversity Web (page read):** spring peeper, false map turtle, common green darner, black saddlebags, nursery web spider, eastern tiger swallowtail, red admiral, pearl crescent.
- **US Fish and Wildlife Service (page read):** the refuge pages (America's first urban refuge, 1972, the largest remaining freshwater tidal marsh in Pennsylvania, 3.5 mile Wetland Loop, binocular and fishing-rod loans, fishing from the bank only, no collecting), the refuge about-us page (1991 renaming, Tinicum Marsh from more than 5,000 to 200 acres by the 1950s), and the story on freshwater mussels (5 to 10 gallons a day, larvae ride on fish gills).
- **PA Natural Heritage, Delaware County inventory 2011, John Heinz chapter (PDF read):** much of the old marsh now lies under the airport. Linked as `delcopa.gov/natural-heritage-inventory`.
- **Occurrence:** each record links the iNaturalist place for the refuge (place 119370) and its observation count is in `notes`. Four animals have 1 to 3 observations there and are marked rare: false map turtle, white catfish, redbreast sunfish, tessellated darter.

**Still Wikipedia-only (page read, no agency or ADW text found):** common whitetail, eastern amberwing, autumn meadowhawk, fragile forktail, eastern forktail, eastern pondhawk (all dragonfly and damselfly sizes, colours and habits); wetland giant wolf spider (all of it); eastern floater (size and range; its larvae and filtering lines are about mussels in general, from the FWS page); redbreast sunfish length (average 4 in, record 12 in). Second pass: Animal Diversity Web, NPS and FWS carry only taxonomy for these species (the Ohio DNR guide is blocked); Penn State Extension "Dragons and Damsels Around Your Pond and Water Garden" (page read) now sources the "Eats" lines (adults eat flies, midges, beetles and mosquitoes; nymphs start on zooplankton) and is listed on all six, with Wikipedia kept as the secondary page for looks and sizes. The wolf spider now rests on Penn State Extension "Wolf Spiders" (babies ride on the mother's back, hunts only at night, hides in soil and under boards and stones, bites if pinned); the claim that the egg sac is carried on the back was removed because sources disagree.

**Left out on purpose for lack of a readable source:** marsh ramshorn snail and white-lip globe snail (no size, colour or diet on any page read), goldfish (pest, no added value), the Atlantic Coast leopard frog (state-listed, no iNaturalist record), eastern mud turtle. Not claimed: how the false map turtle came to be here (the ADW page says nothing about Pennsylvania; the card says only that its home is the Mississippi and Missouri rivers).
- Unconfirmed: day or night activity of every dragonfly and damselfly (set to "both"); `lengthIn` low ends for gizzard shad, white catfish and tessellated darter (game balance; the book gives only typical or maximum); all bait values (game balance).
- **Safety lines:** the two spiders say look, do not hold (the Wikipedia page says the wolf spider bite is not medically significant; no page read gives a nursery web bite fact). Bullhead and white catfish say a grown-up takes the hook out (the book says catfish spines can sting like a bee). No state-listed animal is new here; the red-bellied cooter (threatened in Pennsylvania) is shared and stays photo only.
- **Refuge rule:** the refuge bans collecting or disturbing any animal or plant (FWS laws and regulations page, read), so the world's trail line and kit blurb say we only look and every animal goes back.
