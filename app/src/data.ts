// Every ingredient and flavor. Tags: gl = gluten, k = keto-friendly, m = meat, f = fish or seafood, a = animal product.
import type { ImageSourcePropType } from 'react-native';

export type Tag = 'gl' | 'k' | 'm' | 'f' | 'a';
/** Reel order: 0 carb, 1 veg, 2 protein, 3 flavor. */
export type Item = {
  id: string;
  name: string;
  cat: 0 | 1 | 2 | 3;
  tags: Tag[];
  img: ImageSourcePropType;
  /** Flavors only: shopping line, finishing step, and whether it is in the free version. */
  buy?: string;
  how?: string;
  free?: boolean;
};

export const ITEMS: Item[] = [
  { id: "rice", name: "Rice", cat: 0, tags: [], img: require('../assets/sprites/rice.png') },
  { id: "pasta", name: "Pasta", cat: 0, tags: ["gl"], img: require('../assets/sprites/pasta.png') },
  { id: "bread", name: "Crusty bread", cat: 0, tags: ["gl"], img: require('../assets/sprites/bread.png') },
  { id: "potato", name: "Potatoes", cat: 0, tags: [], img: require('../assets/sprites/potato.png') },
  { id: "sweetpotato", name: "Sweet potato", cat: 0, tags: [], img: require('../assets/sprites/sweetpotato.png') },
  { id: "eggnoodles", name: "Egg noodles", cat: 0, tags: ["gl", "a"], img: require('../assets/sprites/eggnoodles.png') },
  { id: "ricenoodles", name: "Rice noodles", cat: 0, tags: [], img: require('../assets/sprites/ricenoodles.png') },
  { id: "quinoa", name: "Quinoa", cat: 0, tags: [], img: require('../assets/sprites/quinoa.png') },
  { id: "tortilla", name: "Flour tortillas", cat: 0, tags: ["gl"], img: require('../assets/sprites/tortilla.png') },
  { id: "couscous", name: "Couscous", cat: 0, tags: ["gl"], img: require('../assets/sprites/couscous.png') },
  { id: "caulirice", name: "Cauliflower rice", cat: 0, tags: ["k"], img: require('../assets/sprites/caulirice.png') },
  { id: "lettuce", name: "Lettuce wraps", cat: 0, tags: ["k"], img: require('../assets/sprites/lettuce.png') },
  { id: "broccoli", name: "Broccoli", cat: 1, tags: ["k"], img: require('../assets/sprites/broccoli.png') },
  { id: "carrot", name: "Carrots", cat: 1, tags: ["k"], img: require('../assets/sprites/carrot.png') },
  { id: "spinach", name: "Spinach", cat: 1, tags: ["k"], img: require('../assets/sprites/spinach.png') },
  { id: "tomato", name: "Tomatoes", cat: 1, tags: ["k"], img: require('../assets/sprites/tomato.png') },
  { id: "pepper", name: "Bell pepper", cat: 1, tags: ["k"], img: require('../assets/sprites/pepper.png') },
  { id: "mushroom", name: "Mushrooms", cat: 1, tags: ["k"], img: require('../assets/sprites/mushroom.png') },
  { id: "zucchini", name: "Zucchini", cat: 1, tags: ["k"], img: require('../assets/sprites/zucchini.png') },
  { id: "eggplant", name: "Eggplant", cat: 1, tags: ["k"], img: require('../assets/sprites/eggplant.png') },
  { id: "corn", name: "Sweetcorn", cat: 1, tags: [], img: require('../assets/sprites/corn.png') },
  { id: "peas", name: "Green peas", cat: 1, tags: [], img: require('../assets/sprites/peas.png') },
  { id: "cabbage", name: "Cabbage", cat: 1, tags: ["k"], img: require('../assets/sprites/cabbage.png') },
  { id: "asparagus", name: "Asparagus", cat: 1, tags: ["k"], img: require('../assets/sprites/asparagus.png') },
  { id: "chicken", name: "Chicken", cat: 2, tags: ["k", "m", "a"], img: require('../assets/sprites/chicken.png') },
  { id: "beef", name: "Beef steak", cat: 2, tags: ["k", "m", "a"], img: require('../assets/sprites/beef.png') },
  { id: "pork", name: "Pork chops", cat: 2, tags: ["k", "m", "a"], img: require('../assets/sprites/pork.png') },
  { id: "salmon", name: "Salmon", cat: 2, tags: ["k", "f", "a"], img: require('../assets/sprites/salmon.png') },
  { id: "shrimp", name: "Shrimp", cat: 2, tags: ["k", "f", "a"], img: require('../assets/sprites/shrimp.png') },
  { id: "egg", name: "Eggs", cat: 2, tags: ["k", "a"], img: require('../assets/sprites/egg.png') },
  { id: "tofu", name: "Tofu", cat: 2, tags: ["k"], img: require('../assets/sprites/tofu.png') },
  { id: "tempeh", name: "Tempeh", cat: 2, tags: ["k"], img: require('../assets/sprites/tempeh.png') },
  { id: "chickpeas", name: "Chickpeas", cat: 2, tags: [], img: require('../assets/sprites/chickpeas.png') },
  { id: "lentils", name: "Lentils", cat: 2, tags: [], img: require('../assets/sprites/lentils.png') },
  { id: "blackbeans", name: "Black beans", cat: 2, tags: [], img: require('../assets/sprites/blackbeans.png') },
  { id: "turkey", name: "Turkey", cat: 2, tags: ["k", "m", "a"], img: require('../assets/sprites/turkey.png') },
  { id: "f_lemon", name: "Garlic lemon", cat: 3, tags: ["k"], img: require('../assets/sprites/f_lemon.png'), free: true,
    buy: "Garlic, lemon, olive oil",
    how: "sizzle sliced garlic in olive oil for 30 seconds and squeeze in the lemon" },
  { id: "f_taco", name: "Taco spice", cat: 3, tags: ["k"], img: require('../assets/sprites/f_taco.png'), free: true,
    buy: "Chili powder, cumin, lime",
    how: "warm oil with chili powder and cumin for 30 seconds and add a squeeze of lime" },
  { id: "f_soy", name: "Soy ginger", cat: 3, tags: ["k", "gl"], img: require('../assets/sprites/f_soy.png'), free: true,
    buy: "Soy sauce, ginger, sesame oil",
    how: "stir in soy sauce, grated ginger and a few drops of sesame oil" },
  { id: "f_basil", name: "Thai basil", cat: 3, tags: ["k", "gl"], img: require('../assets/sprites/f_basil.png'), free: false,
    buy: "Thai basil, chili, soy sauce",
    how: "stir in chili, soy sauce and a big handful of basil until it wilts" },
  { id: "f_curry", name: "Coconut curry", cat: 3, tags: ["k"], img: require('../assets/sprites/f_curry.png'), free: false,
    buy: "Coconut milk, curry powder",
    how: "simmer coconut milk with curry powder for 5 minutes" },
  { id: "f_teri", name: "Teriyaki", cat: 3, tags: ["gl"], img: require('../assets/sprites/f_teri.png'), free: false,
    buy: "Soy sauce, mirin, brown sugar",
    how: "bubble soy sauce, mirin and brown sugar until glossy" },
  { id: "f_butter", name: "Garlic butter", cat: 3, tags: ["k", "a"], img: require('../assets/sprites/f_butter.png'), free: false,
    buy: "Butter, garlic, parsley",
    how: "melt butter with garlic for a minute and stir in parsley" },
  { id: "f_pesto", name: "Basil pesto", cat: 3, tags: ["k", "a"], img: require('../assets/sprites/f_pesto.png'), free: false,
    buy: "Basil pesto",
    how: "take the pan off the heat and stir in 2 spoonfuls of pesto" },
  { id: "f_bbq", name: "Smoky BBQ", cat: 3, tags: [], img: require('../assets/sprites/f_bbq.png'), free: false,
    buy: "Smoked paprika, tomato paste, brown sugar",
    how: "simmer tomato paste, smoked paprika, brown sugar and a splash of water" },
  { id: "f_harissa", name: "Harissa", cat: 3, tags: ["k"], img: require('../assets/sprites/f_harissa.png'), free: false,
    buy: "Harissa paste, lemon",
    how: "warm a spoonful of harissa with olive oil and lemon" },
  { id: "f_miso", name: "Miso", cat: 3, tags: ["k", "gl"], img: require('../assets/sprites/f_miso.png'), free: false,
    buy: "Miso paste, spring onion",
    how: "whisk miso with a little warm water and scatter with spring onion" },
  { id: "f_chimi", name: "Chimichurri", cat: 3, tags: ["k"], img: require('../assets/sprites/f_chimi.png'), free: false,
    buy: "Parsley, garlic, red wine vinegar",
    how: "mix chopped parsley, garlic, red wine vinegar and olive oil" },
];

export const LOCK_IMG = require('../assets/sprites/lock.png');

export const BY: Record<string, Item> = Object.fromEntries(ITEMS.map((i) => [i.id, i]));

const HOW: Record<string, string> = {
  rice: "Simmer the rice, covered, until tender.",
  pasta: "Boil the pasta in salted water until just firm.",
  bread: "Slice and toast the bread.",
  potato: "Cube the potatoes and roast at 425°F / 220°C for about 35 minutes.",
  sweetpotato: "Cube the sweet potato and roast at 425°F / 220°C for about 30 minutes.",
  eggnoodles: "Boil the egg noodles by the packet time, then drain.",
  ricenoodles: "Soak or boil the rice noodles by the packet time, then drain.",
  quinoa: "Rinse the quinoa, then simmer, covered, for about 15 minutes.",
  tortilla: "Warm the tortillas in a dry pan.",
  couscous: "Cover the couscous with boiling water, rest 5 minutes, then fluff.",
  caulirice: "Fry the cauliflower rice in a hot pan for about 5 minutes.",
  lettuce: "Wash, dry and separate the lettuce leaves.",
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

const VEG_MINUTES: Record<string, number> = {
  broccoli: 5,
  carrot: 8,
  spinach: 2,
  tomato: 4,
  pepper: 6,
  mushroom: 7,
  zucchini: 5,
  eggplant: 10,
  corn: 5,
  peas: 3,
  cabbage: 6,
  asparagus: 5,
};

export type DietId = 'keto' | 'gf' | 'vegan' | 'veggie' | 'pesc';
export const DIETS: { id: DietId; name: string; ok: (i: Item) => boolean }[] = [
  { id: 'keto', name: 'Keto', ok: (i) => i.tags.includes('k') },
  { id: 'gf', name: 'Gluten-free', ok: (i) => !i.tags.includes('gl') },
  { id: 'vegan', name: 'Vegan', ok: (i) => !i.tags.includes('a') },
  { id: 'veggie', name: 'Vegetarian', ok: (i) => !i.tags.includes('m') && !i.tags.includes('f') },
  { id: 'pesc', name: 'Pescatarian', ok: (i) => !i.tags.includes('m') },
];

export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const GROUPS = ['Carbs', 'Veg', 'Proteins', 'Flavors'];
export const FREE_DAYS = 3;

/** One dinner: ids of [carb, veg, protein, flavor]. */
export type Plate = [string, string, string, string];

export const dishName = ([a, b, c, f]: Plate) =>
  `${BY[f].name} ${BY[c].name.toLowerCase()} with ${BY[b].name.toLowerCase()} and ${BY[a].name.toLowerCase()}`;

export const stepsFor = ([a, b, c, f]: Plate) => [
  HOW[a],
  HOW[c],
  `Cook the ${BY[b].name.toLowerCase()} for about ${VEG_MINUTES[b]} minutes. For the flavor, ${BY[f].how}. Spoon it over everything.`,
];

export const isLocked = (i: Item, pro: boolean) => i.cat === 3 && !i.free && !pro;
export const fitsDiets = (i: Item, diets: DietId[]) => DIETS.every((d) => !diets.includes(d.id) || d.ok(i));

export type Filter = { diets: DietId[]; skip: string[]; pro: boolean };
export const pool = (cat: number, f: Filter) =>
  ITEMS.filter((i) => i.cat === cat && !f.skip.includes(i.id) && fitsDiets(i, f.diets) && !isLocked(i, f.pro));

/** Random pick from a pool, avoiding `not` when there is another choice. */
export const pick = (items: Item[], not?: string) => {
  const rest = items.filter((i) => i.id !== not);
  const from = rest.length ? rest : items;
  return from[Math.floor(Math.random() * from.length)];
};
