import * as Haptics from 'expo-haptics';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Image, PanResponder, Platform, Pressable, StyleSheet, View } from 'react-native';
import { DECKS, decksOf, type Item, type Mode, MODES } from './data';
import { Reel, type Spin } from './Reel';
import { Btn, C, T } from './theme';

const TWIST_CELL = 58;
const CHAOS_CELL = 46;
const PULL = 60;

const buzz = (s: Haptics.ImpactFeedbackStyle) => { if (Platform.OS !== 'web') Haptics.impactAsync(s).catch(() => {}); };

type Props = {
  width: number;
  mode: Mode;
  /** One entry per reel: carb, veg, protein, then one per twist deck. */
  start: Item[];
  spins: (Spin | null)[];
  fillers: (() => Item)[];
  /** Names under the reels; null while that reel turns. */
  landed: (Item | null)[];
  busy: boolean;
  canRespin: boolean;
  won: number;
  still: boolean;
  muted: boolean;
  tagline: string;
  onSpin: (reels: number[], lever?: boolean) => void;
  onStop: (reel: number) => void;
  onMute: () => void;
  onMode: (m: Mode) => void;
};

export function Machine({ width, mode, start, spins, fillers, landed, busy, canRespin, won, still, muted, tagline, onSpin, onStop, onMute, onMode }: Props) {
  const inner = width - LEVER_W - 8 - 2 * PAD; // cabinet border and padding
  const cell = Math.floor((inner - 2 * 12 - 2 * 8) / 3);
  const small = cell < 66; // phones about 340 points wide or less
  const decks = decksOf(mode);
  const all = [0, 1, 2, ...decks.map((_, i) => 3 + i)];
  const twistCell = decks.length > 1 ? CHAOS_CELL : TWIST_CELL;
  const stop = (k: number) => { buzz(Haptics.ImpactFeedbackStyle.Medium); onStop(k); };
  const respin = (k: number, name: string) => (
    <Btn tone="cream" label="↻ Re-spin" accessibilityLabel={`Re-spin ${name}`} disabled={busy || !canRespin}
      onPress={() => onSpin([k])} style={{ borderBottomColor: C.cabDark, paddingHorizontal: 2, flex: k > 2 ? undefined : 1, minWidth: 46 }}>
      <T maxFontSizeMultiplier={1.1} style={{ fontSize: small ? 20 : 14 }}>{small ? '↻' : '↻ Re-spin'}</T>
    </Btn>
  );

  return (
    <View style={{ width, paddingRight: LEVER_W }}>
      <View style={s.cab}>
        <View style={s.marquee}>
          <T kind="title" accessibilityRole="header" maxFontSizeMultiplier={1} style={[s.logo, small && { fontSize: 19, lineHeight: 24, alignSelf: 'flex-start' }]}>{'SUPPER\nSLOTS'}</T>
          <T style={{ fontSize: 14, marginTop: 6, textAlign: 'center' }}>{tagline}</T>
          <Bulbs busy={busy && !still} />
          <Pressable onPress={onMute} accessibilityRole="switch" accessibilityState={{ checked: !muted }} accessibilityLabel="Music and sounds"
            style={({ pressed }) => [s.mute, muted && { backgroundColor: '#d9cdb4' }, pressed && { transform: [{ translateY: 2 }] }]}>
            <Image source={muted ? SOUND_OFF : SOUND_ON} style={{ width: 38, height: 38 }} />
          </Pressable>
        </View>
        <View style={{ padding: PAD }}>
          <Frame won={won} still={still} gap={8} pad={8}>
            {[0, 1, 2].map((k) => (
              <Reel key={k} start={start[k]} spin={spins[k]} filler={fillers[k]} cell={cell} height={Math.round(cell * 1.7)} onStop={() => stop(k)} />
            ))}
            <View pointerEvents="none" style={s.payline} />
          </Frame>
          <View style={s.row}>
            {['Carb', 'Veg', 'Protein'].map((n, k) => (
              <View key={n} style={{ flex: 1 }}>
                <T kind="title" maxFontSizeMultiplier={1} style={s.label}>{n.toUpperCase()}</T>
                <View style={s.nameBox}>
                  <T kind="bold" maxFontSizeMultiplier={1.1} style={[s.name, { fontSize: Math.min(17, cell * 0.18) }]}>{landed[k]?.name ?? '. . .'}</T>
                </View>
                <View style={{ flexDirection: 'row' }}>{respin(k, n)}</View>
              </View>
            ))}
          </View>
          {decks.map((d, i) => (
            <View key={`${mode}-${d}`} style={{ marginTop: i ? 8 : 14 }}>
              <T kind="title" maxFontSizeMultiplier={1} style={[s.label, { textAlign: 'left', marginBottom: 5 }]}>{DECKS.find((x) => x.id === d)!.name.toUpperCase()}</T>
              <View style={{ flexDirection: 'row', gap: 8, alignItems: 'stretch' }}>
                <View style={{ flex: 1 }}>
                  <Frame won={won} still={still} gap={0} pad={5}>
                    <Reel wide start={start[3 + i]} spin={spins[3 + i]} filler={fillers[3 + i]} cell={twistCell} height={twistCell} onStop={() => stop(3 + i)} />
                  </Frame>
                </View>
                {respin(3 + i, d)}
              </View>
            </View>
          ))}
          <Btn tone="gold" label="Spin" disabled={busy} onPress={() => onSpin(all)} style={s.spin}>
            <T kind="title" maxFontSizeMultiplier={1.1} style={{ fontSize: 18 }}>SPIN!</T>
          </Btn>
          <T kind="title" maxFontSizeMultiplier={1} style={[s.label, { textAlign: 'left', marginTop: 16, marginBottom: 8 }]}>PICK YOUR TWIST</T>
          <View style={s.modes}>
            {MODES.map((m) => {
              const on = m.id === mode;
              return (
                <Pressable key={m.id} disabled={busy} onPress={() => onMode(m.id)} accessibilityRole="radio" accessibilityState={{ checked: on, disabled: busy }}
                  style={[s.mode, on && { backgroundColor: C.gold, borderColor: C.ink }]}>
                  <T maxFontSizeMultiplier={1.1} style={{ fontSize: 14, color: on ? C.ink : '#fff' }}>{m.name}</T>
                </Pressable>
              );
            })}
          </View>
        </View>
        <View pointerEvents="none" style={[s.side, { left: 0, backgroundColor: C.cabLight }]} />
        <View pointerEvents="none" style={[s.side, { right: 0, backgroundColor: C.cabDark }]} />
      </View>
      <Lever busy={busy} onPull={() => { buzz(Haptics.ImpactFeedbackStyle.Heavy); onSpin(all, true); }} />
    </View>
  );
}

function Frame({ won, still, gap, pad, children }: { won: number; still: boolean; gap: number; pad: number; children: React.ReactNode }) {
  const [glow] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!won || still) return;
    const flash = Animated.loop(Animated.sequence([
      Animated.timing(glow, { toValue: 1, duration: 90, useNativeDriver: true }),
      Animated.timing(glow, { toValue: 0, duration: 160, useNativeDriver: true }),
    ]), { iterations: 3 });
    flash.start();
    return () => flash.stop();
  }, [won, still, glow]);
  return (
    <View style={{ flexDirection: 'row', backgroundColor: C.ink, borderWidth: 4, borderColor: C.ink, padding: pad, gap }}>
      {children}
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: C.gold, opacity: Animated.multiply(glow, 0.45) }]} />
    </View>
  );
}

function Bulbs({ busy }: { busy: boolean }) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!busy) return;
    const t = setInterval(() => setStep((x) => x + 1), 110);
    return () => clearInterval(t);
  }, [busy]);
  return (
    <View style={s.bulbs}>
      {Array.from({ length: 12 }, (_, i) => (
        <View key={i} style={[s.bulb, (!busy || (i + step) % 3 === 0) && { backgroundColor: C.gold }]} />
      ))}
    </View>
  );
}

function Lever({ busy, onPull }: { busy: boolean; onPull: () => void }) {
  const [y] = useState(() => new Animated.Value(0));
  const live = useRef({ busy, onPull });
  useEffect(() => { live.current = { busy, onPull }; });
  const pan = useMemo(() => {
    const back = () => Animated.spring(y, { toValue: 0, friction: 4, tension: 90, useNativeDriver: true }).start();
    const pull = () => {
      Animated.timing(y, { toValue: PULL, duration: 110, useNativeDriver: true }).start(back);
      if (!live.current.busy) live.current.onPull();
    };
    return {
      pull,
      // eslint-disable-next-line react-hooks/refs -- the refs are read when the lever moves, not during render
      handlers: PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false, // keep the page from scrolling mid-pull
        onPanResponderMove: (_, g) => y.setValue(Math.max(0, Math.min(PULL, g.dy))),
        // A tap or a real pull spins; a small accidental drag does not.
        onPanResponderRelease: (_, g) => (g.dy > PULL * 0.5 || Math.hypot(g.dx, g.dy) < 6 ? pull() : back()),
        onPanResponderTerminate: back,
      }).panHandlers,
    };
  }, [y]);
  return (
    <View {...pan.handlers} style={s.lever} accessible accessibilityRole="button" accessibilityLabel="Lever. Spins all the reels"
      accessibilityState={{ disabled: busy }} accessibilityActions={[{ name: 'activate' }]} onAccessibilityAction={pan.pull}>
      <View style={s.slot} />
      <Animated.View style={{ position: 'absolute', left: 0, top: 0, transform: [{ translateY: y }] }}>
        <View style={s.arm} />
        <View style={s.knob}><View style={s.shine} /></View>
      </Animated.View>
    </View>
  );
}

const SOUND_ON = require('../assets/sprites/sound_on.png');
const SOUND_OFF = require('../assets/sprites/sound_off.png');
const LEVER_W = 40;
const PAD = 14;
const s = StyleSheet.create({
  cab: { backgroundColor: C.cab, borderWidth: 4, borderBottomWidth: 12, borderColor: C.ink },
  side: { position: 'absolute', top: 0, bottom: 0, width: 7, zIndex: -1 },
  marquee: { backgroundColor: C.cream, borderBottomWidth: 4, borderColor: C.ink, paddingVertical: 14, paddingHorizontal: 10, alignItems: 'center', zIndex: 1 },
  logo: { color: C.cab, fontSize: 24, lineHeight: 29, textAlign: 'center', textShadowColor: C.ink, textShadowOffset: { width: 3, height: 3 }, textShadowRadius: 0.1 },
  mute: { position: 'absolute', right: 6, top: 8, width: 54, height: 54, alignItems: 'center', justifyContent: 'center', backgroundColor: C.gold, borderWidth: 3, borderBottomWidth: 6, borderColor: C.ink },
  nameBox: { minHeight: 40, justifyContent: 'center', marginBottom: 6 },
  name: { color: '#fff', textAlign: 'center' },
  modes: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  mode: { flexBasis: '30%', flexGrow: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', backgroundColor: C.cabDark, borderWidth: 3, borderColor: '#7d1f1e' },
  bulbs: { flexDirection: 'row', justifyContent: 'space-between', alignSelf: 'stretch', marginTop: 8 },
  bulb: { width: 10, height: 10, borderWidth: 2, borderColor: C.ink, backgroundColor: '#7a5a10' },
  payline: { position: 'absolute', left: 0, right: 0, top: '50%', height: 4, backgroundColor: C.cab, opacity: 0.55, zIndex: 1 },
  row: { flexDirection: 'row', gap: 8, marginTop: 12 },
  label: { fontSize: 9, color: C.cream, textAlign: 'center', marginBottom: 2 },
  spin: { marginTop: 16, minHeight: 64, borderWidth: 4, borderBottomWidth: 10, borderBottomColor: C.goldDark },
  lever: { position: 'absolute', right: 0, top: 112, width: LEVER_W + 6, height: 190 },
  slot: { position: 'absolute', left: 6, top: 84, width: 24, height: 64, backgroundColor: C.ink },
  arm: { position: 'absolute', left: 14, top: 24, width: 8, height: 86, backgroundColor: '#c9ccd1', borderWidth: 2, borderColor: C.ink },
  knob: { width: 34, height: 34, marginLeft: 1, backgroundColor: C.cab, borderWidth: 3, borderBottomWidth: 6, borderColor: C.ink },
  shine: { width: 9, height: 9, margin: 4, backgroundColor: '#ff8b7a' },
});
