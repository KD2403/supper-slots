import { memo, useEffect, useRef, useState } from 'react';
import { Animated, Image, View } from 'react-native';
import type { Item } from './data';
import { makeStyles, T } from './theme';

// The strip is a ring of N symbols that scrolls round and round, so a long spin needs no more views than a short one.
const N = 12;
const CELLS_PER_SECOND = 12;
const SHOWN = 3; // cells that can be on screen at once; the middle one is the result

export type Spin = { key: number; target: Item; ms: number };

/** Fast cruise, a long teasing slowdown, then a roll back into place. */
const easeSpin = (t: number) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;

type Props = { start: Item; filler: () => Item; spin: Spin | null; cell: number; height: number; wide?: boolean; big?: boolean; onStop: () => void };

export const Reel = memo(function Reel({ start, filler, spin, cell, height, wide, big, onStop }: Props) {
  const s = useS();
  const [ring, setRing] = useState<Item[]>(() => Array.from({ length: N }, (_, i) => (i === 1 ? start : filler())));
  const [pos] = useState(() => new Animated.Value(0));
  const at = useRef(0); // ring index at the top of the window
  const live = useRef({ filler, onStop });
  useEffect(() => { live.current = { filler, onStop }; });

  useEffect(() => {
    if (!spin) return;
    const from = at.current;
    const turns = Math.max(1, Math.round((spin.ms / 1000) * CELLS_PER_SECOND / N + 0.5));
    const end = from + turns * N - N / 2;
    const landing = (end + 1) % N;
    // Keep what is on screen, refill the rest, and put the result where the reel will stop.
    setRing((old) => old.map((x, i) => {
      if (i === landing) return spin.target;
      return (i - from + N) % N < SHOWN ? x : live.current.filler();
    }));
    pos.setValue(from);
    const anim = Animated.timing(pos, { toValue: end, duration: spin.ms, easing: easeSpin, useNativeDriver: true });
    anim.start(({ finished }) => {
      if (!finished) return;
      at.current = end % N;
      pos.setValue(at.current);
      live.current.onStop();
    });
    return () => anim.stop();
  }, [spin, pos]);

  const y = Animated.multiply(Animated.modulo(pos, N), -cell);
  return (
    <View style={[s.window, { height }]} accessible={false} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      <Animated.View style={{ position: 'absolute', left: 0, right: 0, top: (height - cell) / 2 - cell, transform: [{ translateY: y }] }}>
        {[...ring, ...ring.slice(0, SHOWN)].map((x, i) => (
          <View key={i} style={[s.cell, { height: cell }]}>
            <Image source={x.img} style={wide ? { width: Math.min(big ? 54 : 40, cell - 10), height: Math.min(big ? 54 : 40, cell - 10) } : { width: cell * 0.78, height: cell * 0.78 }} fadeDuration={0} />
            {wide && <T kind="bold" numberOfLines={2} maxFontSizeMultiplier={1} style={[s.name, big ? { fontSize: 24, lineHeight: 28 } : x.name.length > 12 && { fontSize: 15, lineHeight: 17 }]}>{x.name}</T>}
          </View>
        ))}
      </Animated.View>
      <View pointerEvents="none" style={[s.edge, { top: 0 }]} />
      <View pointerEvents="none" style={[s.edge, { bottom: 0 }]} />
    </View>
  );
});

const useS = makeStyles((C) => ({
  window: { flex: 1, overflow: 'hidden', backgroundColor: C.cream },
  cell: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 4 },
  name: { fontSize: 19, flexShrink: 1 },
  edge: { position: 'absolute', left: 0, right: 0, height: 8, backgroundColor: C.shade, opacity: 0.6 },
}));
