/* ============ WHICH CASE ============
   Each world's museum holds five cases. Which one an animal sits in is worked out
   from its data (never stored), so every position he chose stays where it is.
   Pure: no page needed, so a test can run every species through it. */

export const CASE_KINDS = [
  { id: 'rare', name: 'Rare', chip: '★ Rare', title: 'rare finds' },
  { id: 'insects', name: 'Insects', chip: 'Insects', title: 'insects case' },
  { id: 'crawlers', name: 'Spiders & crawlers', chip: 'Spiders & crawlers', title: 'spiders and crawlers case' },
  { id: 'reptiles', name: 'Reptiles', chip: 'Reptiles', title: 'reptiles case' },
  { id: 'amphibians', name: 'Amphibians', chip: 'Amphibians', title: 'amphibians case' },
];

/* Order matters: the first rule that matches wins. Words are matched whole, so
   "froghopper" (an insect) is not a frog, and "Hexapod, not an insect" is a crawler. Every fish, including the
   little stream fish caught with a net (tetra, catfish, puffer, leaffish, topminnow), hangs on the Fish wall. */
const RULES = [
  ['amphibians', /\b(amphibians?|frogs?|toads?|salamanders?|newts?|caecilians?|tadpoles?)\b/],
  ['reptiles', /\b(reptiles?|snakes?|lizards?|geckos?|turtles?|tortoises?|terrapins?)\b/],
  ['crawlers', /\b(arachnids?|spiders?|scorpions?|mites?|ticks?|harvestmen|pseudoscorpions?|myriapods?|centipedes?|millipedes?|crustaceans?|crabs?|pill|woodlice|isopods?|snails?|slugs?|molluscs?|mollusks?|worms?|annelids?|flatworms?|onychophorans?|hexapods?|springtails?)\b/],
  ['insects', /(insect|beetle|\bbugs?\b|moth|butterfl|caterpillar|\bants?\b|\bbees?\b|wasp|cockroach|termite|dragonfl|damselfl|mantis|katydid|grasshopper|hopper|cicada|\bfly\b|\bflies\b|larva|weevil|aphid|cricket|lacewing|mayfl|stonefl|caddis|earwig|louse)/],
];

/** the kind of case a species group belongs in ('insects', 'crawlers', 'reptiles', 'amphibians'), or null */
export function groupKind(group) {
  const g = String(group || '').toLowerCase();
  const r = RULES.find(([, re]) => re.test(g));
  return r ? r[0] : null;
}

/** the kind for one species: 'fish' (the Fish wall), 'rare', or a group's kind. `habitat` is its habitat record. */
export function caseKind(species, habitat) {
  if (!species || !habitat) return null;
  if (habitat.encounter === 'fish' || species.fish || /\bfish\b/i.test((species.quick && species.quick.Group) || '')) return 'fish';   // a fish is never a crawler
  if (species.rare) return 'rare';
  return groupKind(species.quick && species.quick.Group);
}
