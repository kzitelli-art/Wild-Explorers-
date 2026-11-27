# Facts: Chestnut Ridge reptiles (forest.reptiles.json, creek.reptiles.json)

Method: web search extracts only (checked: "search-extract"). Page fetching was blocked in this session (paherps.com and paherpsurvey.org did not resolve), and the shared web-search budget ran out partway through, so no page was read in full. County presence comes from paherps.com county pages (PA Amphibian and Reptile Survey verified lists, post-2013) as summarised in search extracts, plus the local sources named per animal.

## County lists (search extracts)
- Westmoreland (https://www.paherps.com/counties/westmoreland-county/): snakes northern copperhead, timber rattlesnake, northern racer, northern ring-necked snake, eastern milksnake, northern watersnake, smooth greensnake, eastern ratsnake, queensnake, northern brownsnake; turtles eastern spiny softshell, snapping, midland painted, spotted, wood, northern map, eastern musk, eastern box, pond slider; lizards common five-lined skink, eastern fence lizard.
- Fayette (https://www.paherps.com/counties/fayette-county/): snakes northern copperhead, timber rattlesnake, northern racer, northern ring-necked, eastern milksnake, northern watersnake, smooth greensnake, eastern ratsnake, queensnake, DeKay's brownsnake, red-bellied snake, eastern gartersnake, mountain earthsnake; common five-lined skink.

## Pennsylvania legal status found
- No open season, daily and possession limit 0 (58 Pa. Code 79.3, https://www.law.cornell.edu/regulations/pennsylvania/58-Pa-Code-SS-79-3; PFBC summary https://www.eregulations.com/pennsylvania/fishing/reptiles-and-amphibians): wood turtle, woodland (eastern) box turtle, queensnake, smooth greensnake, mountain earthsnake. PFBC: unlawful to take or possess a wood turtle.
- Timber rattlesnake: removed from the PA Candidate list in 2016 (PFBC 2023 action plan), but a permit is required to take, catch, kill or possess timber rattlesnakes and copperheads (58 Pa. Code 79.6).
- Native turtles may be released only at the point of capture within 30 days (PFBC regulations).
- Eastern hog-nosed snake: listed with no open season in the PFBC 2022 summary, but not in the Cornell 79.3 extract; sources disagree.

## Dropped or swapped
- Already in the game, so not added again: ring-necked-snake, eastern-box-turtle, northern-water-snake (forest.new.json / creek.new.json).
- Eastern hog-nosed snake: dropped. Not on the Westmoreland or Fayette verified lists; an NPS profile notes Hulse et al. 2001 excludes southern Fayette from its range.
- Replacements (all on a county list): northern black racer, mountain earthsnake, eastern fence lizard, eastern musk turtle, eastern spiny softshell. No bug was needed.

## Eastern Milksnake (eastern-milksnake, forest)
- Sci: Lampropeltis triangulum. mm 760.
- Card bits: "It does not drink milk. That is a myth." "It visits barns to hunt the mice there." "Scared, it buzzes its tail in dry leaves." "It sometimes eats other snakes." "Its belly looks like a black-and-white checkerboard." "It is harmless, but people mistake it for a copperhead."
- Notes (claim to source): mm is total length (PA sources: about 24 to 52 in; 760 mm is about 30 in). Verified in both Westmoreland and Fayette (PA Amphibian and Reptile Survey lists via paherps.com county pages, search extracts). Tail-buzzing in dry leaves and eggs in rotting logs: Massachusetts. Eats mice and other snakes: Massachusetts (mostly small mammals and other snakes). Barn and milk myth: Connecticut DEEP. Checkered belly, round pupils, mistaken for copperhead: PA Fish and Boat and Heritage Conservancy extracts. Some PA milksnakes look more brown than red; drawn with red-brown saddles and the pale V on the neck. No safety field: no extract described it biting.
- Sources:
  - https://heritageconservancy.org/know-thy-snake-neighbor-eastern-milksnake-lampropeltis-triangulum/
  - https://portal.ct.gov/deep/wildlife/fact-sheets/eastern-milksnake
  - https://www.mass.gov/info-details/learn-about-milksnakes
  - https://pa.gov/content/dam/copapwp-pagov/en/fishandboat/documents/conservation/reptiles-amphibians/factsnake.pdf
  - https://www.pa.gov/agencies/fishandboat/conservation/species-management/reptiles-and-amphibians/snakes
  - https://www.paherps.com/herps/snakes/milksnake/
  - https://www.paherps.com/counties/westmoreland-county/
  - https://www.paherps.com/counties/fayette-county/

## Eastern Ratsnake (eastern-ratsnake, forest)
- Sci: Pantherophis alleghaniensis. mm 1300.
- Card bits: "It is Pennsylvania's biggest snake." "It climbs trees to find bird nests." "Its chin and throat are white." "Babies are grey with dark blotches, not black." "A mother may lay 27 eggs at once." "It is not venomous."
- Notes (claim to source): mm is total length; 1300 mm (about 4 ft) is my estimate of a typical adult: no extract gave a typical length (a local column said up to nearly 100 in). 'Biggest snake in PA' follows the PA Fish and Boat snakes page, which calls the northern racer the second-largest after the eastern ratsnake. White chin and throat: PA guide extract ('chin and throat areas are a toneless white or cream'). Excellent climber: Maryland Biodiversity / Florida extracts; climbing for bird nests: Allegheny County North Park brochure. Eggs 5 to 27, no care: search extract (Connecticut / a-z summary). Blotched grey young: Maryland Biodiversity and Florida. Verified in Westmoreland and Fayette. Eats field lists only what the extracts support (bird nests); rodents are likely but were not confirmed.
- Sources:
  - https://www.pa.gov/agencies/fishandboat/conservation/species-management/reptiles-and-amphibians/snakes
  - https://portal.ct.gov/deep/wildlife/fact-sheets/eastern-ratsnake
  - https://marylandbiodiversity.com/view/895
  - https://ufwildlife.ifas.ufl.edu/snakes/easternratsnake.shtml
  - https://www.alleghenycounty.us/files/assets/county/v/1/parks/north-park/latodami/reptiles-of-north-park-brochure.pdf
  - https://www.paherps.com/herps/snakes/rat_snake/
  - https://www.paherps.com/counties/westmoreland-county/
  - https://www.paherps.com/counties/fayette-county/

## Northern Red-bellied Snake (red-bellied-snake, forest)
- Sci: Storeria occipitomaculata occipitomaculata. mm 250.
- Card bits: "Its belly is bright red." "It eats mostly slugs." "Its hooked teeth hold on to slippery slugs." "Scared, it curls its lip to show tiny teeth." "Babies are born alive, about three inches long." "Three pale spots sit on the back of its neck."
- Notes (claim to source): mm is total length (8 to 16 in, Tennessee / ADW extracts). Verified in Fayette County (paherps.com county list from the PA Amphibian and Reptile Survey) and named for the Ackermann Nature Preserve in Westmoreland County (Westmoreland Land Trust story map); the paherps Westmoreland list extract did not name it. Slug diet, backward-curved teeth, lip-curling, three nape spots, live birth, nocturnal: Animal Diversity Web / Tennessee extracts. Musk: Connecticut DEEP. Litter of about 7 to 8 is Connecticut's figure. The drawing shows the red belly as a red edge along both sides so it reads from above.
- Sources:
  - https://animaldiversity.org/accounts/Storeria_occipitomaculata
  - https://portal.ct.gov/deep/wildlife/fact-sheets/northern-redbelly-snake
  - https://www.tn.gov/twra/wildlife/reptiles/snakes/red-bellied-snake.html
  - https://www.mass.gov/info-details/learn-about-red-bellied-snakes
  - https://www.paherps.com/counties/fayette-county/
  - https://express.adobe.com/page/WJZuXkNeUPSws/

## Smooth Greensnake (smooth-greensnake, forest)
- Sci: Opheodrys vernalis. mm 400.
- Card bits: "It is bright green all over its back." "It eats bugs, mostly caterpillars and crickets." "It eats spiders and slugs too." "Mothers may lay eggs inside a rotting log." "In Pennsylvania, nobody is allowed to keep one." "After it dies, its green turns bright blue."
- Notes (claim to source): mm is total length; 400 mm (about 16 in) is my estimate: no length was in the extracts this session. Verified in Westmoreland and Fayette (paherps county lists). Diet and eggs: Michigan NFI / ADW / Minnesota DNR extracts (clutch 3 to 13 is ADW). Turns blue after death: Connecticut DEEP only. PA: no open season, possession limit 0 (58 Pa. Code 79.3 via Cornell LII; PFBC summary via eRegulations). Prefers grassy openings more than deep woods; placed under leaves and logs because it nests in rotting logs.
- Sources:
  - https://animaldiversity.org/accounts/Opheodrys_vernalis
  - https://portal.ct.gov/deep/wildlife/fact-sheets/smooth-greensnake
  - https://dnr.state.mn.us/reptiles_amphibians/smoothgreensnake.html
  - https://mnfi.anr.msu.edu/abstracts/zoology/Opheodrys_vernalis.pdf
  - https://www.law.cornell.edu/regulations/pennsylvania/58-Pa-Code-SS-79-3
  - https://www.eregulations.com/pennsylvania/fishing/reptiles-and-amphibians
  - https://www.paherps.com/counties/westmoreland-county/
  - https://www.paherps.com/counties/fayette-county/

## Northern Black Racer (northern-racer, forest)
- Sci: Coluber constrictor constrictor. mm 1200.
- Card bits: "It is Pennsylvania's second-biggest snake." "It can zoom about 8 to 10 miles an hour." "It hunts in the daytime." "Its name says constrictor, but it is not one." "It pins its food down with its body." "Left alone, it is harmless."
- Notes (claim to source): mm is total length (3 to 5 ft, PA Fish and Boat; 1200 mm is about 4 ft). Verified in Westmoreland and Fayette (paherps lists it as 'Northern Racer'). Second-largest PA snake, 'black snake', diurnal, fierce when cornered, harmless left alone: PA Fish and Boat snakes page. Not a constrictor, pins prey, 8 to 10 mph, young eat more invertebrates: Connecticut DEEP / Massachusetts. The drawing gives it a white chin, which racers have, but that detail was not in an extract, so the text does not claim it.
- Sources:
  - https://www.pa.gov/agencies/fishandboat/conservation/species-management/reptiles-and-amphibians/snakes
  - https://portal.ct.gov/deep/wildlife/fact-sheets/northern-black-racer
  - https://www.mass.gov/info-details/learn-about-north-american-racers
  - https://www.paherps.com/counties/westmoreland-county/
  - https://www.paherps.com/counties/fayette-county/

## Mountain Earthsnake (mountain-earthsnake, forest)
- Sci: Virginia valeriae pulchra. mm 250. Rare.
- Card bits: "It eats almost nothing but worms." "It is about as long as a school ruler." "Its babies are born alive." "It lives only in a few mountain areas." "Tiny black flecks dot its brown back." "In Pennsylvania it is against the law to keep one."
- Notes (claim to source): Swapped in because three animals on the brief (ring-necked snake, eastern box turtle, northern water snake) are already in the game. mm is total length (7 to 13 in). Verified in Fayette County (paherps list, PA Amphibian and Reptile Survey); the Westmoreland list extract did not name it, so pools are kept small. Range, smallest range of the three subspecies, worm diet, live birth, flecks: Virginia Herpetological Society / Virginia DWR / Kansas JNAH extracts. 'Pretended to play dead after capture' is one Pennsylvania specimen in a journal extract, so worded as 'one caught'. PA: no open season, limit 0 (58 Pa. Code 79.3). Rare: small range, special-concern listing in Virginia, secretive.
- Sources:
  - https://virginiaherpetologicalsociety.com/reptiles/snakes/mountain-earthsnake/index.php
  - https://dwr.virginia.gov/wildlife/information/mountain-earthsnake/
  - https://journals.ku.edu/jnah/article/download/11918/11247
  - https://www.law.cornell.edu/regulations/pennsylvania/58-Pa-Code-SS-79-3
  - https://www.eregulations.com/pennsylvania/fishing/reptiles-and-amphibians
  - https://www.paherps.com/counties/fayette-county/

## Northern Copperhead (northern-copperhead, forest)
- Sci: Agkistrodon contortrix. mm 760.
- Card bits: "It is venomous. Look, but never touch." "Its brown bands are shaped like hourglasses." "Babies are born alive, not hatched." "Babies wiggle a yellow tail tip to lure frogs." "It often freezes instead of sliding away." "Its colours hide it in dead leaves."
- Notes (claim to source): mm is total length (adults about 24 to 37 in, Connecticut; 760 mm is about 30 in). Verified in Westmoreland and Fayette (paherps lists; DCNR 'Venomous snakes of Ohiopyle' program; a 2010 Herald-Standard report of a bite at Ohiopyle). Most common PA venomous snake, rocky hillsides, stone walls, foundations: PA Fish and Boat fact sheet. Hourglass bands, live birth, yellow tail tip: Connecticut. Tail-lure: Missouri MDC (Massachusetts calls it a hypothesis, so the card says 'to lure frogs', which MDC states). Bites rarely fatal but painful, seek medical attention: Smithsonian National Zoo. Bites rare in PA, usually when handling: PA Fish and Boat. Freezing behaviour: a search extract, not a government page. Permit needed to take or kill copperheads and timber rattlesnakes: PFBC timber rattlesnake action plan citing 58 Pa. Code 79.6. Eats mice is general (sources say it helps control rodents). Taxonomy: PA still calls it the northern copperhead; recent checklists merge subspecies into A. contortrix.
- Sources:
  - https://pa.gov/content/dam/copapwp-pagov/en/fishandboat/documents/conservation/reptiles-amphibians/factsnake.pdf
  - https://www.pa.gov/agencies/fishandboat/conservation/species-management/reptiles-and-amphibians/snakes
  - https://portal.ct.gov/deep/wildlife/fact-sheets/northern-copperhead
  - https://mdc.mo.gov/node/247929
  - https://www.mass.gov/info-details/learn-about-copperheads
  - https://nationalzoo.si.edu/node/6855
  - https://pa.gov/content/dam/copapwp-pagov/en/fishandboat/documents/conservation/threatened-and-endangered-species/species-plan-timber-rattlesnake.pdf
  - https://events.dcnr.pa.gov/event/venomous-snakes-of-ohiopyle-1775
  - https://www.paherps.com/counties/westmoreland-county/
  - https://www.paherps.com/counties/fayette-county/

## Timber Rattlesnake (timber-rattlesnake, forest)
- Sci: Crotalus horridus. mm 1100. Rare.
- Card bits: "It adds a rattle piece each time it sheds." "Its tail is solid black." "Some are yellow, some are almost all black." "Its head is wide, flat and triangle-shaped." "Left alone, it is shy and calm." "Many share an old den all winter."
- Notes (claim to source): mm is total length; 1100 mm (about 43 in) is my estimate of an adult (max reported 74.5 in in an extract). Westmoreland: PFBC maps put it in eastern Westmoreland; sightings reported in St. Clair and Seward areas and on Ligonier State Game Lands (news extracts); listed for Westmoreland and Fayette on paherps. PA status: removed from the state Candidate list in 2016 (PFBC 2023 action plan) but still protected: a permit is required to take, catch, kill or possess one (58 Pa. Code 79.6). Shy unless cornered, V-shaped bands, black tail, broad flat triangular head, yellow and black phases told by head colour, yellow less common, ancestral communal dens: PFBC documents. Rattle segment per shed, shed every 1 to 2 years, 3 to 5 litters in a life: The Nature Conservancy blog. Eats field (mice) is general knowledge, not in an extract. Drawn as a yellow-phase snake. Rare: genuinely uncommon and protected.
- Sources:
  - https://www.pa.gov/agencies/dcnr/conservation/wildlife-biodiversity/biodiversity-managament/timber-rattlesnakes
  - https://www.pa.gov/content/dam/copapwp-pagov/en/fishandboat/documents/conservation/reptiles-amphibians/tr-phase2surveyguidelines.pdf
  - https://www.pa.gov/content/dam/copapwp-pagov/en/fishandboat/documents/conservation/reptiles-amphibians/timberrattlesnakepapamphlet.pdf
  - https://www.pa.gov/content/dam/copapwp-pagov/en/fishandboat/documents/education/activitiesandeducationportal/trattlesnake.pdf
  - https://www.fishandboat.com/About-Us/Angler-and-Boater/Angler-and-Boater-2024/Documents/MayJune2024_revrattlers.pdf
  - https://pa.gov/content/dam/copapwp-pagov/en/fishandboat/documents/conservation/threatened-and-endangered-species/species-plan-timber-rattlesnake.pdf
  - https://www.pa.gov/agencies/fishandboat/conservation/species-management/reptiles-and-amphibians/snakes/timber-rattlesnake-conservation
  - https://blog.nature.org/science/2019/07/09/timber-rattlesnakes-cool-facts-and-an-uncertain-future
  - https://monvalleyindependent.com/2024/07/13/dry-hot-weather-brings-out-timber-rattlesnakes
  - https://cbsnews.com/pittsburgh/news/rattlesnakes-warning-westmoreland-county-st-clair-township
  - https://www.paherps.com/counties/westmoreland-county/
  - https://www.paherps.com/counties/fayette-county/

## Common Five-lined Skink (common-five-lined-skink, forest)
- Sci: Plestiodon fasciatus. mm 70.
- Card bits: "Young ones have a bright blue tail." "Grabbed, its tail breaks off and wiggles." "The wiggling tail fools the hunter while it escapes." "It grows a new tail, shorter and greyer." "Mom guards her eggs and turns them." "Grown males get orange-red cheeks in spring."
- Notes (claim to source): mm is snout-to-vent body length, about 70 mm, my estimate from a 5 to 7 in total length (sourced) of which the tail is over half. Verified: Fayette (paherps list) and Westmoreland (paherps list; Carnegie Museum record near Waterford, 1927-28). Blue juvenile tail fading to grey, PA range line Crawford to Bucks, humid woodlands: PA Fish and Boat. Tail drop and regrowth: Illinois DNR. Egg guarding and turning, 1 to 2 months, rotting logs: COSEWIC / ADW extracts. Male orange-red jaws in spring: Missouri / Tennessee. Eats field: insects is general knowledge, not in an extract. Drawn as a young skink (nearly black, five cream stripes, bright blue tail), the look a child is most likely to remember.
- Sources:
  - https://www.pa.gov/agencies/fishandboat/conservation/species-management/reptiles-and-amphibians/lizards
  - https://www.pa.gov/content/dam/copapwp-pagov/en/fishandboat/documents/education/activitiesandeducationportal/skinksandlizards.pdf
  - https://mdc.mo.gov/discover-nature/field-guide/common-five-lined-skink
  - https://www.tn.gov/twra/wildlife/reptiles/lizards/common-five-lined-skink.html
  - https://dnr.illinois.gov/content/dam/soi/en/web/dnr/education/cdindex/commonfivelinedskinkapdf.pdf
  - https://www.canada.ca/en/environment-climate-change/services/species-risk-public-registry/cosewic-assessments-status-reports/five-lined-skink/chapter-6.html
  - https://animaldiversity.org/accounts/Plestiodon_fasciatus/
  - https://archive.org/download/biostor-214935/biostor-214935.pdf
  - https://www.paherps.com/counties/westmoreland-county/
  - https://www.paherps.com/counties/fayette-county/

## Eastern Fence Lizard (eastern-fence-lizard, forest)
- Sci: Sceloporus undulatus. mm 75.
- Card bits: "Boys have bright blue patches on the belly." "Its back scales are rough and pointy." "It is Pennsylvania's only spiny lizard." "It got its name from old wooden fences." "It is four to seven inches long."
- Notes (claim to source): Swapped in because three animals on the brief already exist. mm is snout-to-vent body length, my estimate from a 4 to 7 in total length (PA sources). Verified in Westmoreland (paherps list); not on the Fayette list extract. Male blue patches, only Sceloporus in PA, rough pointed scales, southern two-thirds of PA: PA Fish and Boat and paherps extracts. Name from wooden fences: a WebMD pet page only (unsurprising fact). One extract says it is a PA species of special concern; not confirmed elsewhere, so not used and not marked rare. quick.Eats and quick.Young are general knowledge, not confirmed by an extract. Lives on sunny rocks, logs and stumps at woods' edges; placed at logs and bark.
- Sources:
  - https://www.pa.gov/agencies/fishandboat/conservation/species-management/reptiles-and-amphibians/lizards
  - https://pa.gov/content/dam/copapwp-pagov/en/fishandboat/documents/education/activitiesandeducationportal/palizards_allpages-fall2012.pdf
  - https://paherps.com/herps/lizards-skinks/fence_lizard
  - https://www.webmd.com/pets/what-to-know-about-eastern-fence-lizards
  - https://www.paherps.com/counties/westmoreland-county/

## Wood Turtle (wood-turtle, forest)
- Sci: Glyptemys insculpta. mm 190. Rare.
- Card bits: "It stomps the ground to bring up worms." "Its shell looks carved, like a wood sculpture." "Its neck and front legs are reddish orange." "It takes about 17 years to grow up." "It spends winter at the bottom of a stream." "In Pennsylvania it is against the law to take one."
- Notes (claim to source): mm is top-shell length; 190 mm is my estimate (no length was in the extracts). Westmoreland: paherps county list; a 1959-2019 study at Powdermill Nature Reserve (Westmoreland County, near Laurel Ridge) monitored it (Annals of Carnegie Museum). PA law: no open season, daily and possession limit 0 (58 Pa. Code 79.3), and PFBC says it is unlawful to take or possess one. Keeled, sculptured shell, 'sculptured turtle', reddish-orange neck and front legs, most terrestrial PA turtle after the box turtle: PA Fish and Boat. Worm stomping: Massachusetts (front feet; Virginia says chest, so the card says 'stomps the ground'). Diet, 300 ft of streams, maturity at 17: Massachusetts; winter in streams: Virginia DWR. Western wood turtles can be more yellow-orange than red (Harding and Bloomer, in an NPS extract); drawn orange. Forest pools only: it lives near streams, so it is placed at logs and leaf litter, not out in open woods. Rare: PA Natural Heritage S3S4, Immediate Concern.
- Sources:
  - https://www.pa.gov/agencies/fishandboat/conservation/species-management/reptiles-and-amphibians/turtles/wood-turtle-conservation
  - https://www.pa.gov/agencies/fishandboat/conservation/species-management/reptiles-and-amphibians/turtles
  - https://www.law.cornell.edu/regulations/pennsylvania/58-Pa-Code-SS-79-3
  - https://www.mass.gov/info-details/wood-turtle
  - https://www.mass.gov/files/documents/2016/08/tm/glyptemys-insculpta.pdf
  - https://dwr.virginia.gov/wildlife/information/wood-turtle/
  - https://maine.gov/ifw/fish-wildlife/wildlife/species-information/reptiles-amphibians/wood-turtle.html
  - https://naturalheritage.state.pa.us/ccvi/Wood%20turtle.pdf
  - https://bioone.org/journals/annals-of-carnegie-museum/volume-90/issue-2/007.090.0202/Population-Trends-and-Demography-of-the-Wood-Turtle-Glyptemys-insculpta/10.2992/007.090.0202.full
  - https://www.paherps.com/counties/westmoreland-county/

## Queensnake (queensnake, creek)
- Sci: Regina septemvittata. mm 600.
- Card bits: "It eats crayfish that just shed their hard shells." "It sniffs out crayfish that are shedding." "It hunts under rocks underwater." "A yellow stripe runs along each side." "Its babies are born alive." "Dirty water means no crayfish and no queensnakes."
- Notes (claim to source): mm is total length; 600 mm (about 2 ft) is my estimate: no length was in the extracts. Verified in Westmoreland and Fayette (paherps lists); a TribLIVE piece names it among snakes residents are likely to meet. Not marked rare: it is protected in PA (no open season, limit 0, 58 Pa. Code 79.3) but locally one of the more often reported snakes. Freshly molted crayfish, over 90 percent of diet, ecdysone cue, hunts under rocks: dietary studies and ADW extracts. Live young, 5 to 23 (Tennessee), four brown belly stripes, yellow side stripe: Tennessee / Florida Museum. Decline from pollution reducing prey: thesis extract (core.ac.uk). water null as briefed; drift copied from the northern water snake (dart).
- Sources:
  - https://core.ac.uk/works/69340536/
  - https://jackrellab.biosci.ucsd.edu/wp-content/uploads/2021/04/behavioral-responses-of-a-dietary-specialist-the-queen-snake-regina-septemvittata-to-potential-chemoattractants-released-by-its-prey.pdf
  - https://animaldiversity.org/accounts/Regina_septemvittata/
  - https://www.tn.gov/twra/wildlife/reptiles/snakes/queen-snake.html
  - https://extapps.dec.ny.gov/docs/wildlife_pdf/sgcnqueensnake.pdf
  - https://www.floridamuseum.ufl.edu/florida-snake-id/snake/queensnake/
  - https://www.law.cornell.edu/regulations/pennsylvania/58-Pa-Code-SS-79-3
  - https://www.eregulations.com/pennsylvania/fishing/reptiles-and-amphibians
  - https://www.paherps.com/counties/westmoreland-county/
  - https://www.paherps.com/counties/fayette-county/

## Painted Turtle (painted-turtle, creek)
- Sci: Chrysemys picta. mm 150.
- Card bits: "Its shell edge has bright red marks." "It suns itself on logs and rocks." "It spends winter in mud under the ice." "Under ice it soaks up oxygen through its skin." "Baby painted turtles can survive freezing."
- Notes (claim to source): mm is top-shell length (4 to 7.4 in, Virginia DWR). Westmoreland: paherps lists 'Midland Painted Turtle'; the eastern form intergrades with the midland across much of PA, so the record is at species level. Red marks on marginal scutes, basking, diet: Virginia DWR / Illinois NHS. Overwintering in mud under ice, oxygen through skin, months without air: The Nature Conservancy blog. Hatchlings only freeze tolerant: PA Fish and Boat Play 2014 winter issue. Release rule (native turtles only at point of capture, within 30 days): PFBC regulations. Yellow head and neck stripes and red leg stripes are drawn from the real animal but not claimed in text (not in an extract). Placed in still water and bank roots; it prefers slow, weedy water.
- Sources:
  - https://dwr.virginia.gov/wildlife/information/midland-painted-turtle/
  - https://herpetology.inhs.illinois.edu/resources/species-lists/ilspecies/painted-turtle/
  - https://blog.nature.org/2017/01/30/turtles-under-ice-winter-survival-hibernation-adaptation/
  - https://pa.gov/content/dam/copapwp-pagov/en/fishandboat/documents/education/activitiesandeducationportal/play2014winterwherego-allpages.pdf
  - https://www.pa.gov/agencies/fishandboat/conservation/species-management/reptiles-and-amphibians/regulations
  - https://www.paherps.com/counties/westmoreland-county/

## Eastern Musk Turtle (eastern-musk-turtle, creek)
- Sci: Sternotherus odoratus. mm 90.
- Card bits: "Its nickname is the stinkpot." "Picked up, it gives off a bad smell." "It is one of the world's smallest turtles." "It walks along the bottom instead of swimming." "It has little skin bumps called barbels on its chin." "Two yellow stripes run along each side of its head."
- Notes (claim to source): Swapped in because three animals on the brief already exist. mm is top-shell length (2 to 4.5 in, Missouri). Westmoreland: paherps list. Only PA musk turtle, mostly aquatic, musk glands: PA Fish and Boat turtles page. One of the world's smallest turtles, barbels, two yellow head stripes, crawls on the bottom, daylight buried in mud: Missouri MDC. Weak swimmer: Massachusetts extract. Eggs 2 to 9 in stump holes, leaves, rotten logs: Tennessee / encyclopedia extract. Climbing over water appeared only in a cut-off Illinois extract, so not used. Diet not in the extracts, so quick.Eats is kept general. No safety field: biting was not in an extract.
- Sources:
  - https://www.pa.gov/agencies/fishandboat/conservation/species-management/reptiles-and-amphibians/turtles
  - https://www.mass.gov/info-details/learn-about-eastern-musk-turtles
  - https://mdc.mo.gov/discover-nature/field-guide/eastern-musk-turtle
  - https://www.tn.gov/twra/wildlife/reptiles/turtle/eastern-musk-turtle.html
  - https://virginiaherpetologicalsociety.com/reptiles/turtles/stinkpot/index.php
  - https://www.pa.gov/agencies/fishandboat/conservation/species-management/reptiles-and-amphibians/regulations
  - https://www.paherps.com/counties/westmoreland-county/

## Eastern Spiny Softshell (eastern-spiny-softshell, creek)
- Sci: Apalone spinifera spinifera. mm 250.
- Card bits: "Its shell is soft and leathery, not hard." "Its nose is a long snorkel." "It hides buried in sand in shallow water." "Its long neck shoots out to grab food." "Little spines line the front of its shell." "Mothers grow about twice as big as fathers."
- Notes (claim to source): Swapped in because three animals on the brief already exist. mm is top-shell length of a typical adult (males 5 to 10 in, females 7 to 19 in, Missouri MDC); 250 mm is about 10 in. Westmoreland: paherps list. New York now calls this subspecies the northern spiny softshell. Snorkel snout and webbed toes: PA Fish and Boat. Leathery shell without scutes: NPS. Spines at the front of the carapace, strong jaws, bites when captured, females about twice males: Missouri MDC. Buried in mud with long neck snapping prey: Colorado; buried in sand in shallow water, basks on sandbars: North Carolina. Sandy bottoms: Wikipedia (with NC). PA status is unclear in the extracts (one list says special concern, another abundant), so not marked rare. Lives in bigger creeks and rivers (Loyalhanna Creek, Youghiogheny); placed at the pool stone and still water with weight 1. quick.Young holds a size fact because no young/egg fact was in the extracts.
- Sources:
  - https://www.pa.gov/agencies/fishandboat/conservation/species-management/reptiles-and-amphibians/turtles
  - https://mdc.mo.gov/discover-nature/field-guide/northern-spiny-softshell
  - https://cpw.state.co.us/species/spiny-softshell-turtle
  - https://www.ncwildlife.gov/species/eastern-spiny-softshell
  - https://www.nps.gov/bica/learn/nature/spiny-softshell-turtle.htm
  - https://www.tn.gov/twra/wildlife/reptiles/turtle/spiny-softshell.html
  - https://en.wikipedia.org/wiki/Spiny_softshell_turtle
  - https://www.pa.gov/agencies/fishandboat/conservation/species-management/reptiles-and-amphibians/regulations
  - https://www.paherps.com/counties/westmoreland-county/
