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
