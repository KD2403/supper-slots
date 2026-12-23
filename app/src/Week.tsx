// Everything under the machine that belongs to this week: the basket, the dinners cooked from it, and the shopping list.
import { useEffect, useRef, useState } from 'react';
import { Image, Pressable, View } from 'react-native';
import { Badges } from './PlateSheet';
import { BY, decksOf, dishName, type Item } from './data';
import { type Basket, basketPool, foodPool, MAX_DINNERS, newBasket, pick, planDinners, type Rules, shoppingList, spoilsSoon } from './plan';
import { play } from './sound';
import type { State } from './store';
import { Btn, H, makeStyles, T, useTheme } from './theme';

const PLAN = 5;
const toggle = <X,>(a: X[], x: X) => (a.includes(x) ? a.filter((y) => y !== x) : [...a, x]);

type Props = { st: State; width: number; busy: boolean; still: boolean; update: (fn: (s: State) => Partial<State>) => void; onCooked: (index: number) => void };

export function Week({ st, width, busy, still, update, onCooked }: Props) {
  const s = useS();
  const { C } = useTheme();
  const [ask, setAsk] = useState<'basket' | 'week' | null>(null);
  const [msg, setMsg] = useState('');
  // While the basket is being dealt: what each tile shows, and how many have settled.
  const [deal, setDeal] = useState<{ faces: Item[]; settled: number } | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  useEffect(() => () => clearInterval(timer.current), []);

  const rules: Rules = st;
  const { basket, dinners } = st;
  const list = shoppingList(basket, dinners);
  const open = dinners.filter((d) => !d.cooked).length;
  const tile = Math.floor((width - 3 * 6) / 4);

  const dealBasket = () => {
    setAsk(null);
    setMsg('');
    const b = newBasket(rules, basket);
    if (!b) return setMsg('Too many filters to fill a basket. Turn off an eating style or bring back an ingredient.');
    const finish = () => { update(() => ({ basket: b, fromBasket: true, dinners: [], done: [] })); setDeal(null); play('win'); };
    if (still) return finish();
    play('respin');
    const t0 = Date.now();
    const kept = b.have.length;
    const step = 3000 / Math.max(1, b.items.length - kept);
    const tick = () => {
      const settled = Math.floor((Date.now() - t0) / step);
      if (settled >= b.items.length - kept) { clearInterval(timer.current); return finish(); }
      let n = 0;
      setDeal({ settled, faces: b.items.map((id) => (b.have.includes(id) || n++ < settled ? BY[id] : pick(foodPool(BY[id].cat, rules)))) });
    };
    clearInterval(timer.current);
    timer.current = setInterval(tick, 80);
    tick();
  };

  const plan = () => {
    if (!basket) return;
    if ([0, 1, 2].some((c) => !basketPool(c, basket, rules).length)) return setMsg('Your basket does not fit your current eating style. Spin a new one.');
    update((s) => ({ dinners: planDinners(basket, s, decksOf(s.mode), s.dinners, PLAN) }));
    play('win');
  };

  const shown: Item[] = deal ? deal.faces : (basket?.items ?? []).map((id) => BY[id]);
  const quick = basket?.items.some((id) => BY[id].cat === 2 && (BY[id].keep ?? 99) <= 3);

  return (
    <>
      <H>{"THIS WEEK'S BASKET"}</H>
      {!shown.length && <T kind="plain" style={s.light}>Shop once, cook all week. Spin 7 ingredients, then let the machine mix them into different dinners.</T>}
      {shown.length > 0 && (
        <>
          <View style={s.tiles}>
            {shown.map((i, n) => {
              const have = !deal && !!basket?.have.includes(i.id);
              return (
                <Pressable key={n} disabled={!!deal || busy} accessibilityRole="checkbox" accessibilityState={{ checked: have }} accessibilityLabel={`${i.name}, already at home`}
                  onPress={() => { update((x) => ({ basket: x.basket && { ...x.basket, have: toggle(x.basket.have, i.id) } })); play('blip'); }}
                  style={[s.tile, { width: tile }, have && { backgroundColor: '#cfe6c4' }]}>
                  <Image source={i.img} style={{ width: 46, height: 46 }} fadeDuration={0} />
                  <T maxFontSizeMultiplier={1.1} style={{ fontSize: 13, lineHeight: 15, textAlign: 'center' }}>{i.name}</T>
                  {have && <View style={s.tick}><T kind="plain" maxFontSizeMultiplier={1} style={s.tickText}>✓</T></View>}
                  {!deal && !have && spoilsSoon(i.id, dinners) && <T kind="bold" maxFontSizeMultiplier={1} style={s.first}>Use first</T>}
                </Pressable>
              );
            })}
          </View>
          <T kind="plain" style={[s.light, { marginTop: 10 }]}>Tap what you already have at home. It stays when you spin again.{quick ? ' Freeze meat and fish you will not cook in 2 days.' : ''}</T>
        </>
      )}
      {!deal && ask === 'basket' && (
        <Confirm text={`A new basket clears your ${open} planned ${open === 1 ? 'dinner' : 'dinners'}.`} yes="Spin a new basket" no="Keep this one" onYes={dealBasket} onNo={() => setAsk(null)} />
      )}
      {ask !== 'basket' && (
        <View style={s.btns}>
          <Btn label={basket ? 'Spin a new basket' : 'Spin my basket'} tone={basket ? 'white' : 'gold'} disabled={!!deal || busy} onPress={() => (open ? setAsk('basket') : dealBasket())} style={{ flexGrow: 1 }} />
          {basket && dinners.length < PLAN && <Btn tone="gold" label={dinners.length ? `Fill up to ${PLAN} dinners` : `Plan ${PLAN} dinners`} disabled={!!deal || busy} onPress={plan} style={{ flexGrow: 1 }} />}
        </View>
      )}
      {!!msg && <T kind="plain" accessibilityLiveRegion="polite" style={[s.light, { marginTop: 10 }]}>{msg}</T>}
      {basket && !deal && (
        <Pressable accessibilityRole="switch" accessibilityState={{ checked: st.fromBasket }} disabled={busy} onPress={() => { update((x) => ({ fromBasket: !x.fromBasket })); play('blip'); }} style={s.only}>
          <View style={[s.box, st.fromBasket && { backgroundColor: C.main }]}>{st.fromBasket && <T kind="plain" maxFontSizeMultiplier={1} style={s.tickText}>✓</T>}</View>
          <T kind="plain" style={{ flex: 1, color: C.onBg }}>The machine only uses my basket</T>
        </Pressable>
      )}

      {dinners.length > 0 && <H>{`DINNERS (${dinners.length} OF ${MAX_DINNERS})`}</H>}
      {dinners.map((d, i) => (
        <View key={i} style={s.dinner}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            {d.plate.base.map((id) => <Image key={id} source={BY[id].img} style={{ width: 36, height: 36 }} />)}
            <View style={{ flex: 1 }} />
            <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${dishName(d.plate)}`} onPress={() => update((x) => ({ dinners: x.dinners.filter((_, j) => j !== i) }))} style={s.x}>
              <T kind="plain" maxFontSizeMultiplier={1.2} style={{ fontSize: 20 }}>×</T>
            </Pressable>
          </View>
          <T kind="bold" style={{ fontSize: 18, lineHeight: 23, marginVertical: 6 }}>{dishName(d.plate)}</T>
          <View style={{ alignItems: 'flex-start' }}><Badges plate={d.plate} /></View>
          {d.cooked ? <T kind="plain" style={{ color: '#17605f' }}>✓ Cooked. It is in your cookbook.</T> : <Btn label="I cooked it!" onPress={() => onCooked(i)} />}
        </View>
      ))}

      <H>SHOPPING LIST</H>
      {!list.length && <T kind="plain" style={s.light}>{basket ? 'You have everything already.' : 'Your basket and the dinners you pick show up here.'}</T>}
      {list.map((i) => {
        const done = st.done.includes(i.id);
        return (
          <Pressable key={i.id} accessibilityRole="checkbox" accessibilityState={{ checked: done }} style={s.item} onPress={() => update((x) => ({ done: toggle(x.done, i.id) }))}>
            <Image source={i.img} style={{ width: 34, height: 34 }} />
            <T kind="plain" style={[{ flex: 1 }, done && { textDecorationLine: 'line-through', opacity: 0.55 }]}>{i.buy ?? i.name}</T>
            <View style={[s.box, done && { backgroundColor: C.main }]}>{done && <T kind="plain" maxFontSizeMultiplier={1} style={s.tickText}>✓</T>}</View>
          </Pressable>
        );
      })}
      {(basket || dinners.length > 0) && !deal && (ask === 'week'
        ? <Confirm text="Clear the basket, the dinners and the shopping list? Your cookbook stays." yes="Clear all three" no="Keep them" onNo={() => setAsk(null)}
            onYes={() => { update(() => ({ basket: null as Basket | null, fromBasket: false, dinners: [], done: [] })); setAsk(null); }} />
        : <Btn tone="white" label="Start a new week" disabled={busy} onPress={() => setAsk('week')} style={{ marginTop: 10 }} />)}
    </>
  );
}

function Confirm({ text, yes, no, onYes, onNo }: { text: string; yes: string; no: string; onYes: () => void; onNo: () => void }) {
  const s = useS();
  return (
    <View style={[s.dinner, { marginTop: 12 }]}>
      <T kind="plain" style={{ lineHeight: 22 }}>{text}</T>
      <View style={s.btns}><Btn label={yes} onPress={onYes} /><Btn tone="white" label={no} onPress={onNo} /></View>
    </View>
  );
}

const useS = makeStyles((C) => ({
  light: { color: C.onBg, lineHeight: 22 },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tile: { minHeight: 98, alignItems: 'center', paddingTop: 6, paddingBottom: 18, paddingHorizontal: 1, backgroundColor: C.cream, borderWidth: 3, borderColor: C.ink },
  tick: { position: 'absolute', right: -3, top: -3, width: 24, height: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: C.main, borderWidth: 3, borderColor: C.ink },
  tickText: { color: '#fff', fontWeight: '700', fontSize: 14, lineHeight: 18 },
  first: { position: 'absolute', left: 0, right: 0, bottom: 0, fontSize: 12, lineHeight: 16, textAlign: 'center', color: '#fff', backgroundColor: C.mode },
  btns: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  only: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48, marginTop: 8 },
  box: { width: 26, height: 26, borderWidth: 3, borderColor: C.ink, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  dinner: { padding: 10, marginBottom: 8, backgroundColor: C.cream, borderWidth: 3, borderBottomWidth: 7, borderColor: C.ink },
  x: { width: 44, height: 44, marginTop: -4, marginRight: -4, alignItems: 'center', justifyContent: 'center' },
  item: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 50, paddingHorizontal: 10, paddingVertical: 4, marginBottom: 6, backgroundColor: C.cream, borderWidth: 3, borderColor: C.ink },
}));
