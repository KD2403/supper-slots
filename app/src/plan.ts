// Choosing food: which items a reel may land on, the weekly basket, and the shopping list. Pure functions only.
import { BY, type DeckId, DIETS, type DietId, type Item, ITEMS, type Plate } from './data';

export type Basket = { items: string[]; /** Already at home: kept when the basket is spun again, left off the list. */ have: string[] };
export type Dinner = { plate: Plate; cooked: boolean };
export type Rules = { diets: DietId[]; skip: string[]; pro: boolean };

export const MAX_DINNERS = 7;
/** Items per reel in a basket: carbs, veg, proteins. */
export const BASKET_SIZE = [2, 3, 2];
/** A basket week uses at most this many different sauces (or secret ingredients), so the list stays short. */
const MAX_BUYS = 3;

export const isLocked = (i: Item, pro: boolean) => i.deck === 'flavor' && !i.free && !pro;
const isFood = (i: Item) => !i.deck || !!i.buy;
export const fitsDiets = (i: Item, diets: DietId[]) => !isFood(i) || DIETS.every((d) => !diets.includes(d.id) || d.ok(i));

const allowed = (i: Item, r: Rules) => !r.skip.includes(i.id) && fitsDiets(i, r.diets) && !isLocked(i, r.pro);
export const foodPool = (cat: number, r: Rules) => ITEMS.filter((i) => i.cat === cat && allowed(i, r));
export const twistPool = (deck: DeckId, r: Rules) => ITEMS.filter((i) => i.deck === deck && allowed(i, r));

const one = <X,>(a: X[]) => a[Math.floor(Math.random() * a.length)];

/** Random item, avoiding `not` when there is another choice. */
export const pick = (items: Item[], not?: string) => {
  const rest = items.filter((i) => i.id !== not);
  return one(rest.length ? rest : items);
};

export function newBasket(r: Rules, old: Basket | null): Basket | null {
  const kept = old ? old.items.filter((id) => old.have.includes(id)) : [];
  const items: string[] = [];
  for (let cat = 0; cat < 3; cat++) {
    const mine = kept.filter((id) => BY[id].cat === cat);
    let from = foodPool(cat, r).filter((i) => !mine.includes(i.id));
    while (mine.length < BASKET_SIZE[cat] && from.length) {
      const last = old?.items ?? [];
      const fresh = from.filter((i) => !last.includes(i.id));
      const got = one(fresh.length ? fresh : from);
      mine.push(got.id);
      from = from.filter((i) => i !== got);
    }
    if (!mine.length) return null;
    items.push(...mine);
  }
  return { items, have: kept };
}

const uses = (dinners: Dinner[], id: string) => dinners.filter((d) => d.plate.base.includes(id) || d.plate.twists.includes(id)).length;

/** Basket items a reel may land on. */
export const basketPool = (cat: number, b: Basket, r: Rules) =>
  b.items.map((id) => BY[id]).filter((i) => i.cat === cat && !r.skip.includes(i.id) && fitsDiets(i, r.diets));

/** From the basket: least-used items first, and among those the ones that spoil soonest are likelier. */
export function pickFromBasket(items: Item[], dinners: Dinner[], not?: string): Item {
  const least = Math.min(...items.map((i) => uses(dinners, i.id)));
  let from = items.filter((i) => uses(dinners, i.id) === least);
  if (from.length === 1 && from[0].id === not && items.length > 1) from = items;
  from = from.length > 1 ? from.filter((i) => i.id !== not) : from;
  const weight = (i: Item) => 1 / Math.min(i.keep ?? 14, 14);
  let x = Math.random() * from.reduce((n, i) => n + weight(i), 0);
  return from.find((i) => (x -= weight(i)) <= 0) ?? from[from.length - 1];
}

/** Twists for a basket dinner. Once the week has enough different sauces, reuse those. */
export function basketTwists(deck: DeckId, r: Rules, dinners: Dinner[]) {
  const all = twistPool(deck, r);
  const used = all.filter((i) => i.buy && uses(dinners, i.id));
  return used.length >= MAX_BUYS ? used : all;
}

/** Adds dinners from the basket until there are `count`, without repeating a plate. */
export function planDinners(b: Basket, r: Rules, decks: DeckId[], dinners: Dinner[], count: number): Dinner[] {
  const out = [...dinners];
  while (out.length < count) {
    let plate: Plate | undefined;
    for (let tries = 0; tries < 30; tries++) {
      const base = [0, 1, 2].map((cat) => {
        const items = basketPool(cat, b, r);
        return (tries < 10 ? pickFromBasket(items, out) : one(items)).id;
      }) as Plate['base'];
      const last = out[out.length - 1]?.plate.twists ?? [];
      plate = { base, twists: decks.map((d, i) => pick(basketTwists(d, r, out), last[i]).id) };
      if (!out.some((d) => d.plate.base.join() === base.join())) break;
    }
    out.push({ plate: plate!, cooked: false });
  }
  return out;
}

/** In the basket, spoils within 3 days, and no dinner uses it yet. */
export const spoilsSoon = (id: string, dinners: Dinner[]) => (BY[id].keep ?? 99) <= 3 && !uses(dinners, id);

/** Each thing to buy once, in shop order: the basket, extras from other dinners, then sauces. */
export function shoppingList(b: Basket | null, dinners: Dinner[]): Item[] {
  const ids = new Set(b?.items);
  dinners.forEach(({ plate }) => {
    plate.base.forEach((id) => ids.add(id));
    plate.twists.forEach((id) => BY[id].buy && ids.add(id));
  });
  b?.have.forEach((id) => ids.delete(id));
  return ITEMS.filter((i) => ids.has(i.id));
}
