import { PixelifySans_400Regular, PixelifySans_600SemiBold } from '@expo-google-fonts/pixelify-sans';
import { PressStart2P_400Regular } from '@expo-google-fonts/press-start-2p';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Image, ImageBackground, Platform, Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { CodeSheet } from './src/CodeSheet';
import { BY, DECKS, decksOf, DIETS, dishName, type Item, ITEMS, type Mode, type Plate } from './src/data';
import { CookedSheet } from './src/CookedSheet';
import { Machine, type Pose } from './src/Machine';
import { deletePhoto, photoUri } from './src/photos';
import { basketPool, basketTwists, fitsDiets, foodPool, MAX_DINNERS, pick, pickFromBasket, twistPool } from './src/plan';
import { PlateSheet } from './src/PlateSheet';
import { openStore, type Store } from './src/purchase';
import type { Spin } from './src/Reel';
import { type Card, ShareSheet } from './src/ShareSheet';
import { Sheet } from './src/Sheet';
import { CHAOS_MS, initSound, play, RESPIN_MS, setMuted, setSoundTheme, SPIN_MS } from './src/sound';
import { type State, useStore } from './src/store';
import { Btn, H, makeStyles, T, ThemeContext, useTheme } from './src/theme';
import { type ThemeId, themeOf, THEMES } from './src/themes';
import { ThemeSheet } from './src/ThemeSheet';
import { VideoStage } from './src/VideoStage';
import { Week } from './src/Week';

SplashScreen.preventAutoHideAsync().catch(() => {});
const GROUPS = ['Carbs', 'Veg', 'Proteins', 'Flavors', 'Secret ingredients'];
const inGroup = (i: Item, g: number) => (g < 3 ? i.cat === g : g === 3 ? i.deck === 'flavor' : i.deck === 'secret');
const DEMO = __DEV__ || Platform.OS === 'web'; // no store in development or in the web preview
const toggle = <X,>(a: X[], x: X) => (a.includes(x) ? a.filter((y) => y !== x) : [...a, x]);

export default function App() {
  const [fonts, fontError] = useFonts({ PressStart2P_400Regular, PixelifySans_400Regular, PixelifySans_600SemiBold });
  const { state, update, saveFailed } = useStore();
  const ready = (fonts || !!fontError) && !!state;
  useEffect(() => { if (ready) SplashScreen.hideAsync().catch(() => {}); }, [ready]);
  // A paid look the player is trying for one spin.
  const [trial, setTrial] = useState<ThemeId | null>(null);
  const look = trial ?? state?.theme ?? 'classic';
  useEffect(() => { if (ready) setSoundTheme(look); }, [ready, look]);
  if (!ready) return null;
  return (
    <SafeAreaProvider>
      <ThemeContext.Provider value={themeOf(look)}>
        <Home st={state} update={update} saveFailed={saveFailed} trial={trial} setTrial={setTrial} />
      </ThemeContext.Provider>
    </SafeAreaProvider>
  );
}

type Popup =
  | { kind: 'plate' }
  | { kind: 'cooked'; index: number }
  | { kind: 'share'; card: Card; entry?: string }
  | { kind: 'themes' }
  | { kind: 'code' };

type HomeProps = { st: State; update: (fn: (s: State) => Partial<State>) => void; saveFailed: boolean; trial: ThemeId | null; setTrial: (t: ThemeId | null) => void };

function Home({ st, update, saveFailed, trial, setTrial }: HomeProps) {
  const s = useS();
  const look = useTheme();
  const { C } = look;
  const inset = useSafeAreaInsets();
  const width = Math.min(useWindowDimensions().width, 480) - 28;
  const [still, setStill] = useState(false);
  const [busy, setBusy] = useState(false);
  const [won, setWon] = useState(0);
  const [toast, setToast] = useState('');
  const [popup, setPopup] = useState<Popup | null>(null);
  const [last, setLast] = useState<Popup | null>(null);
  if (popup && popup !== last) setLast(popup);
  const view = popup ?? last; // keeps the content in place while the popup fades out
  const [plateMsg, setPlateMsg] = useState('');
  const [storeMsg, setStoreMsg] = useState('');
  const [store, setStore] = useState<Store | null>(null);
  const [pose, setPose] = useState<Pose>('idle');
  const [video, setVideo] = useState(false);
  const tried = useRef(false); // the trial look has had its spin
  const [picking, setPicking] = useState(false);

  const reveal = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Reels 0 to 2 are carb, veg and protein. After them comes one reel per twist deck.
  const decks = decksOf(st.mode);
  const poolFor = (k: number, s: State): Item[] => {
    const deck = decksOf(s.mode)[k - 3];
    const basket = s.fromBasket ? s.basket : null;
    if (k > 2) return basket ? basketTwists(deck, s, s.dinners) : twistPool(deck, s);
    return basket ? basketPool(k, basket, s) : foodPool(k, s);
  };
  const [start, setStart] = useState<Item[]>(() => [
    ...[0, 1, 2].map((k) => (st.result ? BY[st.result.base[k]] : pick(foodPool(k, { ...st, skip: [], diets: [] })))),
    ...decks.map((d) => BY[st.result?.twists.find((id) => BY[id].deck === d) ?? ''] ?? pick(twistPool(d, { ...st, skip: [], diets: [] }))),
  ]);
  const [landed, setLanded] = useState<(Item | null)[]>(start);
  const [spins, setSpins] = useState<(Spin | null)[]>([]);
  const target = useRef<Item[]>(start);
  const left = useRef(0);
  const spinKey = useRef(0);
  const fillers = start.map((_, k) => () => {
    const p = poolFor(k, st);
    return p.length ? pick(p) : start[k];
  });

  useEffect(() => {
    initSound();
    AccessibilityInfo.isReduceMotionEnabled().then(setStill).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setStill);
    return () => { sub.remove(); clearTimeout(reveal.current); };
  }, []);
  useEffect(() => setMuted(st.muted), [st.muted]);

  const wanted = useRef(''); // the theme being bought right now: put it on as soon as it arrives
  const gain = (product: string) => {
    const theme = product === wanted.current ? THEMES.find((t) => t.product === product)?.id : undefined;
    wanted.current = '';
    update((x) => ({ owned: x.owned.includes(product) ? x.owned : [...x.owned, product], theme: theme ?? x.theme }));
  };
  const endTrial = () => {
    if (!trial || !tried.current) return;
    setTrial(null);
    setToast(`That was ${themeOf(trial).name}. You can find it under Themes.`);
  };
  const connect = async () => {
    const s = await openStore((e) => {
      if (e.type === 'owned') { gain(e.product); setStoreMsg(''); }
      else if (e.type === 'pending') setStoreMsg('Waiting for approval. The theme arrives once the store confirms it.');
      else if (e.type === 'error') setStoreMsg('The purchase did not go through. Check your store account, then try again.');
    });
    setStore((old) => { if (old !== s) old?.close(); return s; });
  };
  useEffect(() => { if (!DEMO) connect(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /** Puts the shown items back as the starting point, for when the reels are about to be redrawn. */
  const resetReels = (items: Item[]) => {
    target.current = items;
    setStart(items);
    setLanded(items);
    setSpins([]);
  };
  const itemsFor = (mode: Mode) => [
    ...target.current.slice(0, 3),
    ...decksOf(mode).map((d) => target.current.find((i) => i.deck === d) ?? pick(twistPool(d, { ...st, skip: [], diets: [] }))),
  ];

  const setMode = (mode: Mode) => {
    if (busy || mode === st.mode) return;
    resetReels(itemsFor(mode));
    update(() => ({ mode }));
    play('blip');
  };

  const toggleVideo = (on: boolean) => {
    if (busy) return;
    resetReels(target.current);
    setToast('');
    setPose('idle');
    setVideo(on);
    if (!on) endTrial();
  };

  /** Turns the given reels so they stop on `to`. */
  const launch = (reels: number[], to: Item[], lever: boolean) => {
    clearTimeout(reveal.current);
    setPopup(null);
    if (trial && tried.current) endTrial();
    else setToast('');
    tried.current = true;
    target.current = to;
    left.current = reels.length;
    spinKey.current += 1;
    setSpins((old) => to.map((item, k) => {
      const i = reels.indexOf(k);
      if (i < 0) return old[k] ?? null;
      return { key: spinKey.current, target: item, ms: still ? 400 + 150 * i : reels.length === 1 ? RESPIN_MS : (reels.length > 4 ? CHAOS_MS : SPIN_MS)[i] };
    }));
    setLanded((x) => to.map((_, k) => (reels.includes(k) ? null : x[k])));
    setBusy(true);
    setPose('spin');
    if (lever) play('pull');
    if (!still) play(reels.length === 1 ? 'respin' : reels.length > 4 ? 'chaos' : 'spin');
  };

  const spin = (reels: number[], lever = false) => {
    if (busy) return;
    const empty = reels.find((k) => !poolFor(k, st).length);
    if (empty !== undefined) {
      const what = empty < 3 ? GROUPS[empty].toLowerCase() : DECKS.find((d) => d.id === decks[empty - 3])!.name.toLowerCase();
      setPopup(null);
      setToast(st.fromBasket && empty < 3
        ? `No ${what} in your basket fits these filters. Spin a new basket, or let the machine use everything.`
        : `No ${what} left with these filters. Turn off an eating style or bring back an ingredient.`);
      return;
    }
    const to = [...target.current];
    reels.forEach((k) => {
      const from = poolFor(k, st);
      to[k] = st.fromBasket && k < 3 ? pickFromBasket(from, st.dinners, to[k].id) : pick(from, to[k].id);
    });
    launch(reels, to, lever);
  };

  /** Lands on a plate from a code, whatever the filters say; the popup warns when it breaks them. */
  const playCode = (mode: Mode, plate: Plate) => {
    if (busy) return;
    if (mode !== st.mode) { resetReels(itemsFor(mode)); update(() => ({ mode })); }
    const to = [...plate.base, ...plate.twists].map((id) => BY[id]);
    launch(to.map((_, k) => k), to, false);
  };

  const showPlate = (plate: Plate) => {
    const off = [...plate.base, ...plate.twists].map((id) => BY[id]).filter((i) => !fitsDiets(i, st.diets) || st.skip.includes(i.id));
    setPlateMsg(off.length ? `Heads up: ${off.map((i) => i.name.toLowerCase()).join(' and ')} ${off.length > 1 ? 'do' : 'does'} not fit what you eat.` : '');
    setPopup({ kind: 'plate' });
  };

  const onStop = (k: number) => {
    const all = target.current;
    setLanded((x) => x.map((i, j) => (j === k ? all[k] : i)));
    if (--left.current > 0) return;
    const plate: Plate = { base: [all[0].id, all[1].id, all[2].id], twists: all.slice(3).map((i) => i.id) };
    play('win');
    update(() => ({ result: plate }));
    setWon((x) => x + 1);
    setPose('win');
    // Half a second to see the reels line up before the popup covers them.
    reveal.current = setTimeout(() => { setBusy(false); if (!video) showPlate(plate); }, 500);
  };

  const cook = () => {
    if (!st.result) return;
    endTrial();
    if (st.dinners.length >= MAX_DINNERS) return setPlateMsg(`You already have ${MAX_DINNERS} dinners. Remove one below first.`);
    const plate = st.result;
    update((x) => ({ dinners: [...x.dinners, { plate, cooked: false }] }));
    setPopup(null);
    if (!trial) setToast('Added to your dinners below.');
    play('blip');
  };

  const saveCooked = (index: number, name: string, photo: string | null) => {
    const { plate } = st.dinners[index];
    const id = String(Date.now());
    update((x) => ({
      dinners: x.dinners.map((d, i) => (i === index ? { ...d, cooked: true } : d)),
      cookbook: [{ id, plate, name, photo, at: Date.now() }, ...x.cookbook],
    }));
    play('win');
    setPopup({ kind: 'share', card: { plate, name, photo }, entry: id });
  };

  const title = { plate: "TODAY'S PLATE", cooked: 'I COOKED IT!', share: 'SHARE IT', themes: 'THEMES', code: 'PLAY A CODE' }[view?.kind ?? 'plate'];

  return (
    <ImageBackground source={look.tile} resizeMode="repeat" style={s.page} imageStyle={s.tile}>
      <StatusBar style={look.id === 'strawberry' || look.id === 'cottage' ? 'dark' : 'light'} hidden={video} />
      {video ? (
        <VideoStage mode={st.mode} start={start} spins={spins} fillers={fillers} landed={landed} pose={pose} busy={busy} won={won} still={still}
          plate={st.result} notice={toast} onSpin={() => spin(start.map((_, k) => k), true)} onStop={onStop} onExit={() => toggleVideo(false)} />
      ) : (
      <ScrollView contentContainerStyle={{ width: width + 28, alignSelf: 'center', paddingHorizontal: 14, paddingTop: inset.top + 12, paddingBottom: inset.bottom + 32 }}>
        <T style={s.hint}>Eating style (tap any)</T>
        <View style={s.wrap}>
          {DIETS.map((d) => {
            const on = st.diets.includes(d.id);
            return (
              <Pressable key={d.id} accessibilityRole="switch" accessibilityState={{ checked: on }} style={[s.chip, on && s.chipOn]}
                onPress={() => { update((x) => ({ diets: toggle(x.diets, d.id) })); play('blip'); }}>
                <T style={{ fontSize: 15, color: on ? C.ink : C.onPanel }}>{d.name}</T>
              </Pressable>
            );
          })}
        </View>

        <Machine width={width} mode={st.mode} start={start} spins={spins} fillers={fillers} landed={landed} pose={pose} busy={busy} canRespin={!!st.result} won={won} still={still}
          muted={st.muted} tagline={st.fromBasket ? 'Cooking from your basket.' : 'Pull the lever. Cook what lands.'}
          onSpin={spin} onStop={onStop} onMute={() => update((x) => ({ muted: !x.muted }))} onMode={setMode} />

        {!!toast && <T kind="plain" accessibilityLiveRegion="polite" style={s.toast}>{toast}</T>}
        {st.result && <Btn tone="cream" label="See today's plate" disabled={busy} onPress={() => showPlate(st.result!)} style={{ marginTop: 16 }} />}
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
          <Btn label="Themes" disabled={busy} onPress={() => { setStoreMsg(''); setPopup({ kind: 'themes' }); }} style={{ flex: 1, paddingHorizontal: 2 }} />
          <Btn label="Video mode" disabled={busy} onPress={() => toggleVideo(true)} style={{ flex: 1.2, paddingHorizontal: 2 }} />
          <Btn label="Play a code" disabled={busy} onPress={() => setPopup({ kind: 'code' })} style={{ flex: 1.2, paddingHorizontal: 2 }} />
        </View>
        {saveFailed && <T kind="plain" accessibilityLiveRegion="polite" style={s.toast}>Your last change could not be saved. Free up some space on this device.</T>}

        <Week st={st} width={width} busy={busy} still={still} update={update} onCooked={(index) => setPopup({ kind: 'cooked', index })} />

        <H>MY COOKBOOK</H>
        {!st.cookbook.length && <T kind="plain" style={{ color: C.onBg, lineHeight: 22 }}>Cook a dinner, tap I cooked it!, and your creation lives here.</T>}
        <View style={[s.wrap, { marginBottom: 0 }]}>
          {st.cookbook.map((c) => (
            <Pressable key={c.id} accessibilityRole="button" accessibilityLabel={`Open ${c.name}`} onPress={() => setPopup({ kind: 'share', card: c, entry: c.id })}
              style={[s.dish, { width: Math.floor((width - 8) / 2) }]}>
              {c.photo ? <Image source={{ uri: photoUri(c.photo) }} style={s.photo} /> : (
                <View style={[s.photo, s.noPhoto]}>{c.plate.base.map((id) => <Image key={id} source={BY[id].img} style={{ width: 44, height: 44 }} />)}</View>
              )}
              <T kind="bold" numberOfLines={3} style={{ padding: 8, lineHeight: 20 }}>{c.name}</T>
            </Pressable>
          ))}
        </View>

        <Pressable accessibilityRole="button" accessibilityState={{ expanded: picking }} onPress={() => setPicking(!picking)} style={s.fold}>
          <T kind="title" style={{ fontSize: 11, color: C.onPanel }}>{picking ? '▼' : '▶'} SKIP INGREDIENTS</T>
        </Pressable>
        {picking && (
          <View style={s.pick}>
            {GROUPS.map((g, c) => (
              <View key={g}>
                <T kind="bold" style={{ color: C.onPanel, marginTop: 10, marginBottom: 6 }}>{g}</T>
                <View style={[s.wrap, { gap: 6, marginBottom: 0 }]}>
                  {ITEMS.filter((i) => inGroup(i, c)).map((i) => {
                    const out = !fitsDiets(i, st.diets);
                    const off = st.skip.includes(i.id);
                    return (
                      <Pressable key={i.id} disabled={out || busy} accessibilityRole="switch" accessibilityLabel={i.name}
                        accessibilityState={{ checked: !off, disabled: out }}
                        onPress={() => {
                          update((x) => ({ skip: toggle(x.skip, i.id) }));
                          play('blip');
                        }}
                        style={[s.ing, { width: Math.floor((width - 26 - 18) / 4) }, off && { backgroundColor: '#5a4a4a' }, out && { opacity: 0.3 }]}>
                        <Image source={i.img} style={{ width: 38, height: 38, opacity: off ? 0.35 : 1 }} />
                        <T maxFontSizeMultiplier={1.1} style={{ fontSize: 12, textAlign: 'center', color: off ? '#e9d9c0' : C.ink }}>{i.name}</T>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ))}
          </View>
        )}
        {DEMO && st.owned.length > 0 && <Btn tone="white" label="Reset the demo themes" onPress={() => update(() => ({ owned: [], theme: 'classic' }))} style={{ marginTop: 24 }} />}
      </ScrollView>
      )}

      <Sheet visible={!!popup} title={title} closeLabel={view?.kind === 'cooked' ? 'Not now' : 'Close'} onClose={() => { setPopup(null); endTrial(); }}>
        {view?.kind === 'plate' && st.result && (
          <PlateSheet plate={st.result} message={plateMsg} onCook={cook} onAgain={() => spin(start.map((_, k) => k))}
            onShare={() => setPopup({ kind: 'share', card: { plate: st.result!, name: dishName(st.result!), photo: null } })} />
        )}
        {view?.kind === 'cooked' && st.dinners[view.index] && (
          <CookedSheet key={view.index} plate={st.dinners[view.index].plate} onSave={(name, photo) => saveCooked(view.index, name, photo)} />
        )}
        {view?.kind === 'share' && (
          <ShareSheet card={view.card} onDelete={view.entry ? () => {
            if (view.card.photo) deletePhoto(view.card.photo);
            update((x) => ({ cookbook: x.cookbook.filter((c) => c.id !== view.entry) }));
            setPopup(null);
          } : undefined} />
        )}
        {view?.kind === 'themes' && (
          <ThemeSheet owned={st.owned} store={store} message={storeMsg} demo={DEMO} onMessage={setStoreMsg} onRetry={connect}
            onWear={(id) => { setTrial(null); update(() => ({ theme: id })); }}
            onTry={(id) => { tried.current = false; setTrial(id); setPopup(null); setToast(`Trying ${themeOf(id).name} for one spin. Pull the lever!`); }}
            onBuying={(product) => { wanted.current = product; }}
            onDemoBuy={(product) => { gain(product); play('win'); }} />
        )}
        {view?.kind === 'code' && <CodeSheet onPlay={playCode} />}
      </Sheet>
    </ImageBackground>
  );
}

const useS = makeStyles((C) => ({
  page: { flex: 1, backgroundColor: C.bg },
  tile: { width: '100%', height: '100%' }, // without this the pattern draws once at its own size
  hint: { color: C.onBg, fontSize: 14, marginBottom: 6 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  chip: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 12, backgroundColor: C.panel, borderWidth: 3, borderColor: C.line },
  chipOn: { backgroundColor: C.gold, borderColor: C.ink },
  toast: { color: C.onBg, marginTop: 14, lineHeight: 22 },
  dish: { backgroundColor: C.cream, borderWidth: 3, borderBottomWidth: 7, borderColor: C.ink },
  photo: { width: '100%', height: 130, resizeMode: 'cover' },
  noPhoto: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: C.gold },
  fold: { marginTop: 28, minHeight: 50, justifyContent: 'center', paddingHorizontal: 12, backgroundColor: C.panel, borderWidth: 3, borderColor: C.line },
  pick: { padding: 10, paddingTop: 0, backgroundColor: C.panel, borderWidth: 3, borderTopWidth: 0, borderColor: C.line },
  ing: { minHeight: 80, alignItems: 'center', gap: 2, paddingVertical: 4, paddingHorizontal: 1, backgroundColor: C.cream, borderWidth: 3, borderColor: C.ink },
}));
