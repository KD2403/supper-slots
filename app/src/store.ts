// All app data lives on this device. No account, no server.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BY, type DietId, type Plate } from './data';

export type State = {
  diets: DietId[];
  skip: string[];
  result: Plate | null;
  week: (Plate | null)[];
  /** Ingredients added straight to the list, outside the week plan. */
  list: string[];
  done: string[];
  muted: boolean;
  pro: boolean;
};

const KEY = 'supperslots.v1';
export const EMPTY: State = { diets: [], skip: [], result: null, week: Array(7).fill(null), list: [], done: [], muted: false, pro: false };

const isPlate = (p: unknown): p is Plate => Array.isArray(p) && p.length === 4 && p.every((id, k) => BY[id]?.cat === k);
const ids = (v: unknown) => (Array.isArray(v) ? v.filter((id) => typeof id === 'string' && BY[id]) : []);

/** Drops anything a later version no longer knows, so an old save can never crash the app. */
export function clean(raw: any): State {
  if (!raw || typeof raw !== 'object') return EMPTY;
  return {
    diets: Array.isArray(raw.diets) ? raw.diets : [],
    skip: ids(raw.skip),
    result: isPlate(raw.result) ? raw.result : null,
    week: Array.from({ length: 7 }, (_, i) => (isPlate(raw.week?.[i]) ? raw.week[i] : null)),
    list: ids(raw.list),
    done: ids(raw.done),
    muted: !!raw.muted,
    pro: !!raw.pro,
  };
}

export function useStore() {
  const [state, setState] = useState<State | null>(null);
  const loaded = useRef(false);
  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((v) => clean(v && JSON.parse(v)))
      .catch(() => EMPTY)
      .then((v) => { loaded.current = true; setState(v); });
  }, []);
  useEffect(() => {
    if (loaded.current && state) AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
  }, [state]);
  const update = useCallback((fn: (s: State) => Partial<State>) => setState((s) => (s ? { ...s, ...fn(s) } : s)), []);
  return { state, update };
}
