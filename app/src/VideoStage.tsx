// A clean full-screen machine for filming. The only control on screen while it runs is the lever.
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { encode } from './codes';
import { DECKS, decksOf, dishName, type Item, type Mode, type Plate } from './data';
import { Bulbs, buzz, Frame, Duck, Lever, LEVER_W, type Pose } from './Machine';
import * as Haptics from 'expo-haptics';
import { APP_NAME } from './name';
import { Badges } from './PlateSheet';
import { Reel, type Spin } from './Reel';
import { Btn, makeStyles, T } from './theme';

type Props = {
  mode: Mode; start: Item[]; spins: (Spin | null)[]; fillers: (() => Item)[]; landed: (Item | null)[]; pose: Pose;
  busy: boolean; won: number; still: boolean; plate: Plate | null; notice: string;
  onSpin: () => void; onStop: (reel: number) => void; onExit: () => void;
};

export function VideoStage({ mode, start, spins, fillers, landed, pose, busy, won, still, plate, notice, onSpin, onStop, onExit }: Props) {
  useEffect(() => {
    activateKeepAwakeAsync('video').catch(() => {});
    return () => { deactivateKeepAwake('video').catch(() => {}); };
  }, []);
  const s = useS();
  const inset = useSafeAreaInsets();
  const win = useWindowDimensions();
  // Buttons show before the first spin and after a tap. They never come back on their own, so a take stays clean.
  const [tools, setTools] = useState(true);
  const [seen, setSeen] = useState(won);
  useEffect(() => { if (busy) setTools(false); }, [busy]); // eslint-disable-line react-hooks/set-state-in-effect
  if (busy && seen !== -1) setSeen(-1);

  const decks = decksOf(mode);
  const width = Math.min(win.width - 20, 460);
  const inner = width - LEVER_W - 8 - 24;
  const cell = Math.floor((inner - 24 - 16) / 3);
  const twist = decks.length > 1 ? 50 : 70;
  // Fill the height, but leave room for the result and for the captions video apps draw at the bottom.
  const spare = win.height * 0.86 - inset.top - 330 - decks.length * (twist + 26);
  const high = Math.round(Math.max(cell * 1.25, Math.min(cell * 2.1, spare)));
  const small = win.height < 700;
  const stop = (k: number) => { buzz(Haptics.ImpactFeedbackStyle.Medium); onStop(k); };
  const done = !busy && seen === -1 && plate;
  const code = plate && encode(plate);

  const result = done && (
          <View style={s.result} accessibilityLiveRegion="polite">
            <T kind="title" maxFontSizeMultiplier={1} style={{ fontSize: 11, marginBottom: 6 }}>{"TODAY'S PLATE"}</T>
            <T kind="bold" maxFontSizeMultiplier={1} style={s.dish}>{dishName(plate)}</T>
            <Badges plate={plate} />
            {code && <T kind="plain" maxFontSizeMultiplier={1} style={{ fontSize: 15, fontWeight: '700' }}>Play it too: {code}</T>}
          </View>
        );

  return (
    <Pressable accessible={false} onPress={() => !busy && setTools((x) => !x)} style={[s.page, { paddingTop: inset.top + 8 }]}>
      <View style={{ width }}>
        <View style={{ paddingRight: LEVER_W }}>
          <View style={s.cab}>
            <View style={s.sign}>
              <Duck pose={pose} still={still} size={small ? 64 : 92} />
              <View style={{ flex: 1 }}>
                <T kind="title" accessibilityRole="header" maxFontSizeMultiplier={1} style={s.logo}>{APP_NAME.toUpperCase().replace(' ', '\n')}</T>
                <Bulbs busy={busy && !still} />
              </View>
            </View>
            <View style={{ padding: 12 }}>
              <Frame won={won} still={still} gap={8} pad={8}>
                {[0, 1, 2].map((k) => <Reel key={k} start={start[k]} spin={spins[k]} filler={fillers[k]} cell={cell} height={high} onStop={() => stop(k)} />)}
              </Frame>
              <View style={s.names}>
                {[0, 1, 2].map((k) => (
                  <T key={k} kind="bold" maxFontSizeMultiplier={1} style={[s.name, { fontSize: cell * 0.2, lineHeight: cell * 0.25 }]}>{landed[k]?.name ?? ' '}</T>
                ))}
              </View>
              {decks.map((d, i) => (
                <View key={`${mode}-${d}`} style={{ marginTop: 6 }}>
                  <T kind="title" maxFontSizeMultiplier={1} style={s.label}>{DECKS.find((x) => x.id === d)!.name.toUpperCase()}</T>
                  <Frame won={won} still={still} gap={0} pad={5}>
                    <Reel wide big start={start[3 + i]} spin={spins[3 + i]} filler={fillers[3 + i]} cell={twist} height={twist} onStop={() => stop(3 + i)} />
                  </Frame>
                </View>
              ))}
            </View>
          </View>
        </View>
        <Lever busy={busy} top={small ? 70 : 100} onPull={() => { buzz(Haptics.ImpactFeedbackStyle.Heavy); onSpin(); }} />
        {!small && result}
      </View>
      {/* On short phones the result covers the twist reels, which it names anyway. */}
      {small && result && <View pointerEvents="none" style={[s.over, { bottom: inset.bottom + 10 }]}>{result}</View>}
      {!!notice && <T kind="plain" accessibilityLiveRegion="polite" style={s.notice}>{notice}</T>}
      {tools && !busy && (
        <View style={[s.tools, { bottom: inset.bottom + 16 }]}>
          <T kind="plain" style={{ textAlign: 'center' }}>Pull the lever to spin. These buttons hide while you film; tap anywhere to bring them back.</T>
          <Btn tone="white" label="Leave video mode" onPress={onExit} style={{ marginTop: 10 }} />
        </View>
      )}
    </Pressable>
  );
}

const useS = makeStyles((C) => ({
  page: { ...StyleSheet.absoluteFill, alignItems: 'center' },
  cab: { backgroundColor: C.cab, borderWidth: 4, borderBottomWidth: 12, borderColor: C.ink },
  sign: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 8, backgroundColor: C.cream, borderBottomWidth: 4, borderColor: C.ink },
  logo: { color: C.logo, fontSize: 24, lineHeight: 31, textAlign: 'center', textShadowColor: C.ink, textShadowOffset: { width: 3, height: 3 }, textShadowRadius: 0.1 },
  names: { flexDirection: 'row', gap: 6, minHeight: 48, alignItems: 'center', marginTop: 6 },
  name: { flex: 1, color: C.onCab, textAlign: 'center' },
  label: { fontSize: 10, color: C.onCab, marginBottom: 4 },
  result: { marginTop: 10, padding: 12, alignItems: 'center', backgroundColor: C.cream, borderWidth: 4, borderBottomWidth: 9, borderColor: C.ink },
  dish: { fontSize: 25, lineHeight: 30, textAlign: 'center', marginBottom: 8 },
  over: { position: 'absolute', left: 10, right: 10 },
  notice: { color: C.onBg, margin: 16, textAlign: 'center' },
  tools: { position: 'absolute', left: 16, right: 16, padding: 12, backgroundColor: '#fff', borderWidth: 3, borderColor: C.ink },
}));
