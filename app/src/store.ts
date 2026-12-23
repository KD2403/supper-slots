// All app data lives on this device. No account, no server.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BY, DIETS, type DietId, type Mode, MODES, type Plate } from './data';
import type { Basket, Dinner } from './plan';
import { owns, PRODUCTS, type ThemeId, THEMES } from './themes';

/** A dish the player made. `photo` is a stored photo name, see photos.ts. */
export type Cooked = { id: string; plate: Plate; name: string; photo: string | null; at: number };

export type State = {
  diets: DietId[];
  skip: string[];
  mode: Mode;
  result: Plate | null;
  basket: Basket | null;
  /** The reels only land on basket items. */
  fromBasket: boolean;
  dinners: Dinner[];
  /** Ticked off the shopping list. */
  done: string[];
  cookbook: Cooked[];
  muted: boolean;
  theme: ThemeId;
  /** Store products bought. */
  owned: string[];
};

const KEY = 'supperslots.v1';
export const EMPTY: State = {
  diets: [], skip: [], mode: 'flavor', result: null, basket: null, fromBasket: false, dinners: [], done: [], cookbook: [], muted: false, theme: 'classic', owned: [],
};

const arr = (v: unknown): any[] => (Array.isArray(v) ? v : []);
const ids = (v: unknown): string[] => arr(v).filter((id) => typeof id === 'string' && BY[id]);

function plate(p: any): Plate | null {
  // The first version saved a plate as four ids: carb, veg, protein, flavor.
  const base = Array.isArray(p) ? p.slice(0, 3) : arr(p?.base);
  const twists = ids(Array.isArray(p) ? p.slice(3) : p?.twists).filter((id) => BY[id].cat === 3);
  return base.length === 3 && base.every((id, k) => BY[id]?.cat === k) ? { base: base as Plate['base'], twists } : null;
}

/** Reads any earlier save and drops what this version does not know, so an old save can never crash the app. */
export function clean(raw: any): State {
  if (!raw || typeof raw !== 'object') return EMPTY;
  const items = ids(raw.basket?.items);
  const basket = [0, 1, 2].every((c) => items.some((id) => BY[id].cat === c)) ? { items, have: ids(raw.basket.have).filter((id) => items.includes(id)) } : null;
  const dinners = raw.dinners ? arr(raw.dinners) : arr(raw.week).map((p) => ({ plate: p, cooked: false }));
  const owned = arr(raw.owned).filter((p) => PRODUCTS.includes(p));
  return {
    diets: arr(raw.diets).filter((id) => DIETS.some((d) => d.id === id)),
    skip: ids(raw.skip),
    mode: MODES.some((m) => m.id === raw.mode) ? raw.mode : 'flavor',
    result: plate(raw.result),
    basket,
    fromBasket: !!basket && !!raw.fromBasket,
    dinners: dinners.flatMap((d) => { const p = plate(d?.plate); return p ? [{ plate: p, cooked: !!d.cooked }] : []; }),
    done: ids(raw.done),
    cookbook: arr(raw.cookbook).flatMap((c) => {
      const p = plate(c?.plate);
      return p ? [{ id: String(c.id), plate: p, name: String(c.name ?? ''), photo: typeof c.photo === 'string' ? c.photo : null, at: Number(c.at) || 0 }] : [];
    }),
    muted: !!raw.muted,
    owned,
    theme: THEMES.find((t) => t.id === raw.theme && owns(owned, t))?.id ?? 'classic',
  };
}

export function useStore() {
  const [state, setState] = useState<State | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const loaded = useRef(false);
  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((v) => clean(v && JSON.parse(v)))
      .catch(() => EMPTY)
      .then((v) => { loaded.current = true; setState(v); });
  }, []);
  useEffect(() => {
    if (loaded.current && state) AsyncStorage.setItem(KEY, JSON.stringify(state)).then(() => setSaveFailed(false), () => setSaveFailed(true));
  }, [state]);
  const update = useCallback((fn: (s: State) => Partial<State>) => setState((s) => (s ? { ...s, ...fn(s) } : s)), []);
  return { state, update, saveFailed };
}
