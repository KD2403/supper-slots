import { PixelifySans_400Regular, PixelifySans_600SemiBold } from '@expo-google-fonts/pixelify-sans';
import { PressStart2P_400Regular } from '@expo-google-fonts/press-start-2p';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Image, ImageBackground, Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { BY, DAYS, DIETS, dishName, fitsDiets, FREE_DAYS, GROUPS, isLocked, ITEMS, LOCK_IMG, pick, type Plate, pool, stepsFor } from './src/data';
import { Machine } from './src/Machine';
import { openStore, type Store } from './src/purchase';
import type { Spin } from './src/Reel';
import { ShareSheet } from './src/ShareSheet';
import { loadSounds, play, RESPIN_MS, setMuted, SPIN_MS } from './src/sound';
import { type State, useStore } from './src/store';
import { Btn, C, T } from './src/theme';
import { UnlockSheet } from './src/UnlockSheet';

SplashScreen.preventAutoHideAsync().catch(() => {});
const ALL = [0, 1, 2, 3];
const DEMO = __DEV__ || Platform.OS === 'web'; // no store in development or in the web preview
const toggle = <X,>(a: X[], x: X) => (a.includes(x) ? a.filter((y) => y !== x) : [...a, x]);

export default function App() {
  const [fonts, fontError] = useFonts({ PressStart2P_400Regular, PixelifySans_400Regular, PixelifySans_600SemiBold });
  const { state, update } = useStore();
  const ready = (fonts || !!fontError) && !!state;
  useEffect(() => { if (ready) SplashScreen.hideAsync().catch(() => {}); }, [ready]);
  if (!ready) return null;
  return <SafeAreaProvider><Home st={state} update={update} /></SafeAreaProvider>;
}

function Home({ st, update }: { st: State; update: (fn: (s: State) => Partial<State>) => void }) {
  const inset = useSafeAreaInsets();
  const width = Math.min(useWindowDimensions().width, 480) - 28;
  const [still, setStill] = useState(false);
  const [busy, setBusy] = useState(false);
  const [won, setWon] = useState(0);
  const [spins, setSpins] = useState<(Spin | null)[]>([null, null, null, null]);
  const [toast, setToast] = useState('');
  const [why, setWhy] = useState<string | null>(null);
  const [storeMsg, setStoreMsg] = useState('');
  const [store, setStore] = useState<Store | null>(null);
  const [sharing, setSharing] = useState(false);
  const [picking, setPicking] = useState(false);
  const [clearing, setClearing] = useState(false);

  const live = useRef(st);
  useEffect(() => { live.current = st; }, [st]);
  const landing = useRef<{ left: number; plate: Plate | null }>({ left: 0, plate: null });

  // What each reel shows, and what flies past while it turns.
  const [start] = useState(() => ALL.map((k) => (st.result ? BY[st.result[k]] : pick(pool(k, { ...st, skip: [], diets: [] })))));
  const fillers = useMemo(() => ALL.map((k) => () => {
    const p = pool(k, live.current);
    return pick(p.length ? p : ITEMS.filter((i) => i.cat === k && !isLocked(i, live.current.pro)));
  }), []);
  const shown = useRef(start.map((i) => i.id));

  useEffect(() => {
    loadSounds();
    AccessibilityInfo.isReduceMotionEnabled().then(setStill).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setStill);
    return () => sub.remove();
  }, []);
  useEffect(() => setMuted(st.muted), [st.muted]);

  const unlock = () => { update(() => ({ pro: true })); setWhy(null); setStoreMsg(''); };
  const connect = async () => {
    const s = await openStore((e) => {
      if (e.type === 'owned') unlock();
      else if (e.type === 'pending') setStoreMsg('Waiting for approval. The full machine opens once the store confirms it.');
      else if (e.type === 'error') setStoreMsg('The purchase did not go through. Check your store account, then try again.');
    });
    setStore((old) => { if (old !== s) old?.close(); return s; });
  };
  useEffect(() => { if (!DEMO) connect(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const askUnlock = (reason: string) => { setStoreMsg(''); setWhy(reason); };

  const spin = (reels: number[], lever = false) => {
    if (busy) return;
    const empty = reels.find((k) => !pool(k, st).length);
    if (empty !== undefined) {
      setToast(`No ${GROUPS[empty].toLowerCase()} left with these filters. Turn off an eating style or bring back an ingredient.`);
      return;
    }
    const ids = [...shown.current];
    const next = [...spins];
    reels.forEach((k, i) => {
      const target = pick(pool(k, st), ids[k]);
      ids[k] = target.id;
      const ms = still ? 400 + 150 * i : reels.length > 1 ? SPIN_MS[i] : RESPIN_MS;
      next[k] = { key: (spins[k]?.key ?? 0) + 1, target, ms };
    });
    shown.current = ids;
    landing.current = { left: reels.length, plate: ids as Plate };
    setToast('');
    setBusy(true);
    setSpins(next);
    if (lever) play('pull');
    if (!still) play(reels.length > 1 ? 'spin' : 'respin');
  };

  const onStop = () => {
    const l = landing.current;
    if (--l.left > 0 || !l.plate) return;
    const plate = l.plate;
    play('win');
    update(() => ({ result: plate }));
    setWon((x) => x + 1);
    setBusy(false);
    AccessibilityInfo.announceForAccessibility(dishName(plate));
  };

  const addWeek = () => {
    const day = st.week.findIndex((d) => !d);
    if (day < 0) return setToast('Week is full. Tap a day to clear it.');
    if (!st.pro && st.week.filter(Boolean).length >= FREE_DAYS) return askUnlock(`You have ${FREE_DAYS} dinners planned. Unlock to plan all 7 days.`);
    update((s) => ({ week: s.week.map((d, i) => (i === day ? s.result : d)) }));
    setToast(`Added to ${DAYS[day]}.`);
    play('blip');
  };

  const fillWeek = () => {
    if (!st.pro) return askUnlock('Fill every empty day with one tap.');
    const empty = ALL.find((k) => !pool(k, st).length);
    if (empty !== undefined) return setToast(`No ${GROUPS[empty].toLowerCase()} left with these filters.`);
    update((s) => {
      const week = [...s.week];
      week.forEach((d, i) => { if (!d) week[i] = ALL.map((k) => pick(pool(k, s), week[i - 1]?.[k]).id) as Plate; });
      return { week };
    });
    play('win');
  };

  const counts = new Map<string, number>();
  [...st.week.flatMap((d) => d ?? []), ...st.list].forEach((id) => counts.set(id, (counts.get(id) ?? 0) + 1));
  const list = ITEMS.filter((i) => counts.has(i.id));
  const planned = st.week.some(Boolean) || st.list.length > 0;

  return (
    <ImageBackground source={require('./assets/tile.png')} resizeMode="repeat" style={s.page} imageStyle={s.tile}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={{ width: width + 28, alignSelf: 'center', paddingHorizontal: 14, paddingTop: inset.top + 12, paddingBottom: inset.bottom + 32 }}>
        <T style={s.hint}>Eating style (tap any)</T>
        <View style={s.wrap}>
          {DIETS.map((d) => {
            const on = st.diets.includes(d.id);
            return (
              <Pressable key={d.id} accessibilityRole="switch" accessibilityState={{ checked: on }} style={[s.chip, on && s.chipOn]}
                onPress={() => { update((x) => ({ diets: toggle(x.diets, d.id) })); play('blip'); }}>
                <T style={{ fontSize: 15, color: on ? C.ink : C.cream }}>{d.name}</T>
              </Pressable>
            );
          })}
        </View>

        <Machine width={width} start={start} spins={spins} fillers={fillers} busy={busy} canRespin={!!st.result} won={won} still={still}
          muted={st.muted} onSpin={spin} onStop={onStop} onMute={() => update((x) => ({ muted: !x.muted }))} />

        {!!toast && !st.result && <T kind="plain" accessibilityLiveRegion="polite" style={s.lone}>{toast}</T>}

        {st.result && (
          <View style={s.card}>
            <T kind="title" accessibilityRole="header" style={s.cardTitle}>{"TONIGHT'S PLATE"}</T>
            <View style={busy && { opacity: 0.35 }}>
              <T kind="bold" style={s.dish}>{dishName(st.result)}</T>
              {stepsFor(st.result).map((x, i) => (
                <View key={i} style={s.step}>
                  <View style={s.num}><T kind="title" maxFontSizeMultiplier={1} style={{ fontSize: 11, color: '#fff' }}>{i + 1}</T></View>
                  <T kind="plain" style={{ flex: 1, lineHeight: 22 }}>{x}</T>
                </View>
              ))}
            </View>
            <View style={[s.wrap, { marginBottom: 0, marginTop: 4 }]}>
              <Btn label="+ Add to week" disabled={busy} onPress={addWeek} />
              <Btn tone="white" label="+ Shopping list" disabled={busy}
                onPress={() => { update((x) => ({ list: [...x.list, ...x.result!] })); setToast('Added to shopping list.'); play('blip'); }} />
              <Btn tone="white" label="Share plate" disabled={busy} onPress={() => setSharing(true)} />
            </View>
            {!!toast && <T kind="plain" accessibilityLiveRegion="polite" style={{ marginTop: 10, color: '#17605f' }}>{toast}</T>}
          </View>
        )}

        <T kind="title" accessibilityRole="header" style={s.h}>THIS WEEK</T>
        <View style={{ flexDirection: 'row', gap: 4 }}>
          {st.week.map((d, i) => (
            <Pressable key={i} disabled={!d} accessibilityRole="button" accessibilityLabel={d ? `${DAYS[i]}: ${dishName(d)}. Tap to clear` : `${DAYS[i]}: empty`}
              onPress={() => update((x) => ({ week: x.week.map((y, j) => (j === i ? null : y)) }))} style={[s.day, d && s.dayOn]}>
              <T kind="title" maxFontSizeMultiplier={1} style={{ fontSize: 8, color: d ? C.ink : C.cream, marginVertical: 5 }}>{DAYS[i]}</T>
              {d?.map((id) => <Image key={id} source={BY[id].img} style={{ width: 28, height: 28 }} />)}
            </Pressable>
          ))}
        </View>
        {(!st.pro || st.week.some((d) => !d)) && (
          <Btn label={st.pro ? 'Spin the whole week' : 'Spin the whole week (full version)'} onPress={fillWeek} style={{ marginTop: 12 }} />
        )}

        <T kind="title" accessibilityRole="header" style={s.h}>SHOPPING LIST</T>
        {!list.length && <T kind="plain" style={{ color: C.cream }}>Spin a plate and add it to the week. Ingredients land here.</T>}
        {list.map((i) => {
          const done = st.done.includes(i.id);
          const n = counts.get(i.id)!;
          return (
            <Pressable key={i.id} accessibilityRole="checkbox" accessibilityState={{ checked: done }} style={s.item}
              onPress={() => update((x) => ({ done: toggle(x.done, i.id) }))}>
              <Image source={i.img} style={{ width: 34, height: 34 }} />
              <T kind="plain" style={[{ flex: 1 }, done && { textDecorationLine: 'line-through', opacity: 0.55 }]}>{i.buy ?? i.name}{n > 1 ? ` ×${n}` : ''}</T>
              <View style={[s.box, done && { backgroundColor: C.teal }]}>{done && <T kind="plain" maxFontSizeMultiplier={1} style={{ color: '#fff', fontWeight: '700' }}>✓</T>}</View>
            </Pressable>
          );
        })}
        {planned && !clearing && <Btn tone="white" label="Start a new week" onPress={() => setClearing(true)} style={{ marginTop: 10 }} />}
        {planned && clearing && (
          <View style={[s.card, { marginTop: 10 }]}>
            <T kind="plain" style={{ marginBottom: 10 }}>Clear the week and the whole shopping list?</T>
            <View style={[s.wrap, { marginBottom: 0 }]}>
              <Btn label="Clear both" onPress={() => { update(() => ({ week: Array(7).fill(null), list: [], done: [] })); setClearing(false); }} />
              <Btn tone="white" label="Keep them" onPress={() => setClearing(false)} />
            </View>
          </View>
        )}

        <Pressable accessibilityRole="button" accessibilityState={{ expanded: picking }} onPress={() => setPicking(!picking)} style={s.fold}>
          <T kind="title" style={{ fontSize: 11, color: C.cream }}>{picking ? '▼' : '▶'} SKIP INGREDIENTS</T>
        </Pressable>
        {picking && (
          <View style={s.pick}>
            {GROUPS.map((g, c) => (
              <View key={g}>
                <T kind="bold" style={{ color: C.cream, marginTop: 10, marginBottom: 6 }}>{g}</T>
                <View style={[s.wrap, { gap: 6, marginBottom: 0 }]}>
                  {ITEMS.filter((i) => i.cat === c).map((i) => {
                    const lock = isLocked(i, st.pro);
                    const out = !lock && !fitsDiets(i, st.diets);
                    const off = st.skip.includes(i.id);
                    return (
                      <Pressable key={i.id} disabled={out} accessibilityRole={lock ? 'button' : 'switch'}
                        accessibilityLabel={lock ? `${i.name}, locked` : i.name} accessibilityState={lock ? {} : { checked: !off, disabled: out }}
                        onPress={() => {
                          if (lock) return askUnlock(`${i.name} is one of 9 extra flavors.`);
                          update((x) => ({ skip: toggle(x.skip, i.id) }));
                          play('blip');
                        }}
                        style={[s.ing, { width: Math.floor((width - 26 - 18) / 4) }, off && { backgroundColor: '#5a4a4a' }, out && { opacity: 0.3 }]}>
                        <Image source={i.img} style={{ width: 38, height: 38, opacity: off ? 0.35 : 1 }} />
                        <T maxFontSizeMultiplier={1.1} style={{ fontSize: 12, textAlign: 'center', color: off ? '#e9d9c0' : C.ink }}>{i.name}</T>
                        {lock && <Image source={LOCK_IMG} style={{ position: 'absolute', right: 1, top: 1, width: 20, height: 20 }} />}
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ))}
          </View>
        )}
        {DEMO && st.pro && <Btn tone="white" label="Reset the demo unlock" onPress={() => update(() => ({ pro: false }))} style={{ marginTop: 24 }} />}
      </ScrollView>

      <UnlockSheet why={why} store={store} message={storeMsg} demo={DEMO} onMessage={setStoreMsg} onDemoUnlock={() => { unlock(); play('win'); }}
        onRetry={connect} onClose={() => setWhy(null)} />
      <ShareSheet plate={sharing ? st.result : null} onClose={() => setSharing(false)} />
    </ImageBackground>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: C.bg },
  tile: { width: '100%', height: '100%' }, // without this the pattern draws once at its own size
  hint: { color: C.cream, fontSize: 14, marginBottom: 6 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  chip: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 12, backgroundColor: C.panel, borderWidth: 3, borderColor: C.line },
  chipOn: { backgroundColor: C.gold, borderColor: C.ink },
  lone: { color: C.cream, marginTop: 14, lineHeight: 22 },
  card: { marginTop: 22, padding: 14, backgroundColor: C.cream, borderWidth: 4, borderBottomWidth: 10, borderColor: C.ink },
  cardTitle: { fontSize: 13, lineHeight: 20, marginBottom: 8 },
  dish: { fontSize: 22, lineHeight: 28, marginBottom: 12 },
  step: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  num: { width: 26, height: 26, backgroundColor: C.cab, borderWidth: 2, borderColor: C.ink, alignItems: 'center', justifyContent: 'center' },
  h: { fontSize: 12, color: C.cream, marginTop: 28, marginBottom: 10 },
  day: { flex: 1, minHeight: 142, alignItems: 'center', backgroundColor: C.panel, borderWidth: 3, borderColor: C.line },
  dayOn: { backgroundColor: C.cream, borderColor: C.ink },
  item: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 50, paddingHorizontal: 10, paddingVertical: 4, marginBottom: 6, backgroundColor: C.cream, borderWidth: 3, borderColor: C.ink },
  box: { width: 26, height: 26, borderWidth: 3, borderColor: C.ink, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  fold: { marginTop: 28, minHeight: 50, justifyContent: 'center', paddingHorizontal: 12, backgroundColor: C.panel, borderWidth: 3, borderColor: C.line },
  pick: { padding: 10, paddingTop: 0, backgroundColor: C.panel, borderWidth: 3, borderTopWidth: 0, borderColor: C.line },
  ing: { minHeight: 80, alignItems: 'center', gap: 2, paddingVertical: 4, paddingHorizontal: 1, backgroundColor: C.cream, borderWidth: 3, borderColor: C.ink },
});
