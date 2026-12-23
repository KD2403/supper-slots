// Every ingredient and flavor. Tags: gl = gluten, k = keto-friendly, m = meat, f = fish or seafood, a = animal product.
import type { ImageSourcePropType } from 'react-native';

export type Tag = 'gl' | 'k' | 'm' | 'f' | 'a';
export type DeckId = 'flavor' | 'style' | 'challenge' | 'secret' | 'mood';
export type Item = {
  id: string;
  name: string;
  /** Reel: 0 carb, 1 veg, 2 protein, 3 twist. */
  cat: 0 | 1 | 2 | 3;
  tags: Tag[];
  img: ImageSourcePropType;
  /** Fridge days for things that spoil within the week. */
  keep?: number;
  /** Twists only. */
  deck?: DeckId;
  /** Shopping line, for twists that need buying. */
  buy?: string;
  /** Flavors: one line on how to make it. */
  how?: string;
  /** Flavors: part of the free version. */
  free?: boolean;
  /** Styles: how the dish name ends. */
  as?: string;
};

export const ITEMS: Item[] = [
  { id: "rice", name: "Rice", cat: 0, tags: [], img: require('../assets/sprites/rice.png') },
  { id: "pasta", name: "Pasta", cat: 0, tags: ["gl"], img: require('../assets/sprites/pasta.png') },
  { id: "bread", name: "Crusty bread", cat: 0, tags: ["gl"], img: require('../assets/sprites/bread.png'), keep: 5 },
  { id: "potato", name: "Potatoes", cat: 0, tags: [], img: require('../assets/sprites/potato.png') },
  { id: "sweetpotato", name: "Sweet potato", cat: 0, tags: [], img: require('../assets/sprites/sweetpotato.png') },
  { id: "eggnoodles", name: "Egg noodles", cat: 0, tags: ["gl", "a"], img: require('../assets/sprites/eggnoodles.png') },
  { id: "ricenoodles", name: "Rice noodles", cat: 0, tags: [], img: require('../assets/sprites/ricenoodles.png') },
  { id: "quinoa", name: "Quinoa", cat: 0, tags: [], img: require('../assets/sprites/quinoa.png') },
  { id: "tortilla", name: "Flour tortillas", cat: 0, tags: ["gl"], img: require('../assets/sprites/tortilla.png'), keep: 7 },
  { id: "couscous", name: "Couscous", cat: 0, tags: ["gl"], img: require('../assets/sprites/couscous.png') },
  { id: "caulirice", name: "Cauliflower rice", cat: 0, tags: ["k"], img: require('../assets/sprites/caulirice.png'), keep: 4 },
  { id: "lettuce", name: "Lettuce wraps", cat: 0, tags: ["k"], img: require('../assets/sprites/lettuce.png'), keep: 5 },
  { id: "broccoli", name: "Broccoli", cat: 1, tags: ["k"], img: require('../assets/sprites/broccoli.png'), keep: 5 },
  { id: "carrot", name: "Carrots", cat: 1, tags: ["k"], img: require('../assets/sprites/carrot.png'), keep: 21 },
  { id: "spinach", name: "Spinach", cat: 1, tags: ["k"], img: require('../assets/sprites/spinach.png'), keep: 4 },
  { id: "tomato", name: "Tomatoes", cat: 1, tags: ["k"], img: require('../assets/sprites/tomato.png'), keep: 5 },
  { id: "pepper", name: "Bell pepper", cat: 1, tags: ["k"], img: require('../assets/sprites/pepper.png'), keep: 7 },
  { id: "mushroom", name: "Mushrooms", cat: 1, tags: ["k"], img: require('../assets/sprites/mushroom.png'), keep: 5 },
  { id: "zucchini", name: "Zucchini", cat: 1, tags: ["k"], img: require('../assets/sprites/zucchini.png'), keep: 5 },
  { id: "eggplant", name: "Eggplant", cat: 1, tags: ["k"], img: require('../assets/sprites/eggplant.png'), keep: 5 },
  { id: "corn", name: "Sweetcorn", cat: 1, tags: [], img: require('../assets/sprites/corn.png'), keep: 3 },
  { id: "peas", name: "Green peas", cat: 1, tags: [], img: require('../assets/sprites/peas.png'), keep: 4 },
  { id: "cabbage", name: "Cabbage", cat: 1, tags: ["k"], img: require('../assets/sprites/cabbage.png'), keep: 14 },
  { id: "asparagus", name: "Asparagus", cat: 1, tags: ["k"], img: require('../assets/sprites/asparagus.png'), keep: 4 },
  { id: "chicken", name: "Chicken", cat: 2, tags: ["k", "m", "a"], img: require('../assets/sprites/chicken.png'), keep: 2 },
  { id: "beef", name: "Beef steak", cat: 2, tags: ["k", "m", "a"], img: require('../assets/sprites/beef.png'), keep: 3 },
  { id: "pork", name: "Pork chops", cat: 2, tags: ["k", "m", "a"], img: require('../assets/sprites/pork.png'), keep: 3 },
  { id: "salmon", name: "Salmon", cat: 2, tags: ["k", "f", "a"], img: require('../assets/sprites/salmon.png'), keep: 2 },
  { id: "shrimp", name: "Shrimp", cat: 2, tags: ["k", "f", "a"], img: require('../assets/sprites/shrimp.png'), keep: 2 },
  { id: "egg", name: "Eggs", cat: 2, tags: ["k", "a"], img: require('../assets/sprites/egg.png'), keep: 21 },
  { id: "tofu", name: "Tofu", cat: 2, tags: ["k"], img: require('../assets/sprites/tofu.png'), keep: 5 },
  { id: "tempeh", name: "Tempeh", cat: 2, tags: ["k"], img: require('../assets/sprites/tempeh.png'), keep: 7 },
  { id: "chickpeas", name: "Chickpeas", cat: 2, tags: [], img: require('../assets/sprites/chickpeas.png') },
  { id: "lentils", name: "Lentils", cat: 2, tags: [], img: require('../assets/sprites/lentils.png') },
  { id: "blackbeans", name: "Black beans", cat: 2, tags: [], img: require('../assets/sprites/blackbeans.png') },
  { id: "turkey", name: "Turkey", cat: 2, tags: ["k", "m", "a"], img: require('../assets/sprites/turkey.png'), keep: 2 },
  { id: "f_lemon", name: "Garlic lemon", cat: 3, deck: 'flavor', tags: ["k"], img: require('../assets/sprites/f_lemon.png'), free: true,
    buy: "Garlic, lemon, olive oil",
    how: "sizzle sliced garlic in olive oil for 30 seconds and squeeze in the lemon" },
  { id: "f_taco", name: "Taco spice", cat: 3, deck: 'flavor', tags: ["k"], img: require('../assets/sprites/f_taco.png'), free: true,
    buy: "Chili powder, cumin, lime",
    how: "warm oil with chili powder and cumin for 30 seconds and add a squeeze of lime" },
  { id: "f_soy", name: "Soy ginger", cat: 3, deck: 'flavor', tags: ["k", "gl"], img: require('../assets/sprites/f_soy.png'), free: true,
    buy: "Soy sauce, ginger, sesame oil",
    how: "stir in soy sauce, grated ginger and a few drops of sesame oil" },
  { id: "f_basil", name: "Thai basil", cat: 3, deck: 'flavor', tags: ["k", "gl"], img: require('../assets/sprites/f_basil.png'), free: false,
    buy: "Thai basil, chili, soy sauce",
    how: "stir in chili, soy sauce and a big handful of basil until it wilts" },
  { id: "f_curry", name: "Coconut curry", cat: 3, deck: 'flavor', tags: ["k"], img: require('../assets/sprites/f_curry.png'), free: false,
    buy: "Coconut milk, curry powder",
    how: "simmer coconut milk with curry powder for 5 minutes" },
  { id: "f_teri", name: "Teriyaki", cat: 3, deck: 'flavor', tags: ["gl"], img: require('../assets/sprites/f_teri.png'), free: false,
    buy: "Soy sauce, mirin, brown sugar",
    how: "bubble soy sauce, mirin and brown sugar until glossy" },
  { id: "f_butter", name: "Garlic butter", cat: 3, deck: 'flavor', tags: ["k", "a"], img: require('../assets/sprites/f_butter.png'), free: false,
    buy: "Butter, garlic, parsley",
    how: "melt butter with garlic for a minute and stir in parsley" },
  { id: "f_pesto", name: "Basil pesto", cat: 3, deck: 'flavor', tags: ["k", "a"], img: require('../assets/sprites/f_pesto.png'), free: false,
    buy: "Basil pesto",
    how: "take the pan off the heat and stir in 2 spoonfuls of pesto" },
  { id: "f_bbq", name: "Smoky BBQ", cat: 3, deck: 'flavor', tags: [], img: require('../assets/sprites/f_bbq.png'), free: false,
    buy: "Smoked paprika, tomato paste, brown sugar",
    how: "simmer tomato paste, smoked paprika, brown sugar and a splash of water" },
  { id: "f_harissa", name: "Harissa", cat: 3, deck: 'flavor', tags: ["k"], img: require('../assets/sprites/f_harissa.png'), free: false,
    buy: "Harissa paste, lemon",
    how: "warm a spoonful of harissa with olive oil and lemon" },
  { id: "f_miso", name: "Miso", cat: 3, deck: 'flavor', tags: ["k", "gl"], img: require('../assets/sprites/f_miso.png'), free: false,
    buy: "Miso paste, spring onion",
    how: "whisk miso with a little warm water and scatter with spring onion" },
  { id: "f_chimi", name: "Chimichurri", cat: 3, deck: 'flavor', tags: ["k"], img: require('../assets/sprites/f_chimi.png'), free: false,
    buy: "Parsley, garlic, red wine vinegar",
    how: "mix chopped parsley, garlic, red wine vinegar and olive oil" },
];

const twist = (deck: DeckId, img: ImageSourcePropType, id: string, name: string, more: Partial<Item> = {}): Item =>
  ({ id: `${deck[0]}_${id}`, name, cat: 3, deck, tags: [], img, ...more });

const STYLE_IMG = require('../assets/sprites/deck_style.png');
const CHALLENGE_IMG = require('../assets/sprites/deck_challenge.png');
const SECRET_IMG = require('../assets/sprites/deck_secret.png');
const MOOD_IMG = require('../assets/sprites/deck_mood.png');

ITEMS.push(
  ...['Vietnamese', 'Japanese', 'Korean', 'Thai', 'Indian', 'Italian', 'French bistro', 'Mexican', 'Greek', 'Moroccan', 'Ethiopian', 'Lebanese',
    'Cajun', 'Caribbean', 'Brazilian', 'Spanish tapas', 'British pub', 'American diner', 'Chinese takeout', 'Fine dining', 'Street food', 'Campfire', "Grandma's kitchen",
  ].map((n) => twist('style', STYLE_IMG, n.toLowerCase().replace(/[^a-z]/g, ''), n, { as: `, ${n} style` })),
  twist('style', STYLE_IMG, 'kid', 'For a kid', { as: ', made for a kid' }),

  ...['Under $5', 'One pan only', '15 minutes max', 'No knife', 'No oven', '5 ingredients max', 'Eat with your hands', 'Put it in a bowl', 'Make it a sandwich', 'Make it a soup',
    'Serve it on a stick', 'One-color plate', 'No measuring', 'Extra crunchy', 'Breakfast for dinner', 'Make it tiny', 'Plate it like art', 'No phone allowed', 'Raid the pantry', 'Dance while it cooks',
  ].map((n) => twist('challenge', CHALLENGE_IMG, n.toLowerCase().replace(/[^a-z0-9]/g, ''), n)),

  ...(
    [
      ['Kimchi', 'k f a gl'], ['Peanut butter', 'k'], ['Potato chips', ''], ['Honey', 'a'], ['Coffee', 'k'], ['Dark chocolate', 'a'], ['Pickles', 'k'], ['Apple', ''], ['Banana', ''],
      ['Coconut milk', 'k'], ['Maple syrup', ''], ['Sriracha', 'k'], ['Cream cheese', 'k a'], ['Cheddar', 'k a'], ['Popcorn', ''], ['Seaweed', 'k'], ['Olives', 'k'], ['Mango', ''], ['Cola', ''], ['Mustard', 'k'],
    ] as const
  ).map(([n, t]) => twist('secret', SECRET_IMG, n.toLowerCase().replace(/[^a-z]/g, ''), n, { buy: n, tags: t.split(' ').filter(Boolean) as Tag[] })),

  ...['Date night', 'Rainy day', 'Broke student', 'Lazy Sunday', 'Movie night', 'Main character', 'Feeling fancy', 'Heatwave', 'Homesick', 'Just got paid', 'Monday again', 'Late-night snack',
  ].map((n) => twist('mood', MOOD_IMG, n.toLowerCase().replace(/[^a-z]/g, ''), n)),
);

export const DECKS: { id: DeckId; name: string }[] = [
  { id: 'flavor', name: 'Flavor' },
  { id: 'style', name: 'Style' },
  { id: 'challenge', name: 'Challenge' },
  { id: 'secret', name: 'Secret' },
  { id: 'mood', name: 'Mood' },
];
/** What the player picks for the twist: one deck, or chaos, which spins three at once. */
export type Mode = DeckId | 'chaos';
export const MODES: { id: Mode; name: string }[] = [...DECKS, { id: 'chaos', name: 'Chaos!' }];
export const decksOf = (m: Mode): DeckId[] => (m === 'chaos' ? ['flavor', 'style', 'challenge'] : [m]);

export const LOCK_IMG = require('../assets/sprites/lock.png');

export const BY: Record<string, Item> = Object.fromEntries(ITEMS.map((i) => [i.id, i]));

/** The "Stuck?" hint. Meat and fish carry their safe inside temperature. */
const HINT: Record<string, string> = {
  chicken: "Pan-fry the chicken until it reaches 165°F / 74°C inside.",
  beef: "Sear the steak to 145°F / 63°C inside, then rest it for 3 minutes.",
  pork: "Pan-fry the pork to 145°F / 63°C inside, then rest it for 3 minutes.",
  salmon: "Pan-fry the salmon until it flakes, 145°F / 63°C inside.",
  shrimp: "Fry the shrimp until pink and opaque, 2 to 3 minutes.",
  egg: "Fry the eggs until the whites and yolks are set.",
  tofu: "Press and cube the tofu, then fry until golden.",
  tempeh: "Slice the tempeh and fry until browned on both sides.",
  chickpeas: "Drain canned chickpeas and fry until lightly crisp.",
  lentils: "Drain canned lentils and warm them through.",
  blackbeans: "Drain canned black beans and warm them through.",
  turkey: "Pan-fry the turkey until it reaches 165°F / 74°C inside.",
};

export type DietId = 'keto' | 'gf' | 'vegan' | 'veggie' | 'pesc';
export const DIETS: { id: DietId; name: string; ok: (i: Item) => boolean }[] = [
  { id: 'keto', name: 'Keto', ok: (i) => i.tags.includes('k') },
  { id: 'gf', name: 'Gluten-free', ok: (i) => !i.tags.includes('gl') },
  { id: 'vegan', name: 'Vegan', ok: (i) => !i.tags.includes('a') },
  { id: 'veggie', name: 'Vegetarian', ok: (i) => !i.tags.includes('m') && !i.tags.includes('f') },
  { id: 'pesc', name: 'Pescatarian', ok: (i) => !i.tags.includes('m') },
];

/** One dinner: [carb, veg, protein] plus the twists that landed with it. */
export type Plate = { base: [string, string, string]; twists: string[] };

const twistOf = (p: Plate, deck: DeckId) => p.twists.map((id) => BY[id]).find((t) => t.deck === deck);

export const dishName = (p: Plate) => {
  const [a, b, c] = p.base.map((id) => BY[id].name);
  const flavor = twistOf(p, 'flavor');
  const protein = flavor ? `${flavor.name} ${c.toLowerCase()}` : c;
  return `${protein} with ${b.toLowerCase()} and ${a.toLowerCase()}${twistOf(p, 'style')?.as ?? ''}`;
};

/** Twists that the dish name does not already say. */
export const badges = (p: Plate) =>
  p.twists.map((id) => BY[id]).filter((t) => t.deck !== 'flavor' && t.deck !== 'style')
    .map((t) => ({ item: t, text: t.deck === 'secret' ? `Secret ingredient: ${t.name}` : t.name }));

export const hintFor = (p: Plate) => {
  const flavor = twistOf(p, 'flavor');
  return HINT[p.base[2]] + (flavor ? ` For the flavor, ${flavor.how}.` : '');
};
