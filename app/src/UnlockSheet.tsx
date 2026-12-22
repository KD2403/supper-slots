import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { ITEMS } from './data';
import type { Store } from './purchase';
import { Sheet } from './Sheet';
import { Btn, C, T } from './theme';

type Props = {
  why: string | null;
  store: Store | null;
  message: string;
  demo: boolean;
  onMessage: (m: string) => void;
  onDemoUnlock: () => void;
  onRetry: () => Promise<void>;
  onClose: () => void;
};

export function UnlockSheet({ why, store, message, demo, onMessage, onDemoUnlock, onRetry, onClose }: Props) {
  const [busy, setBusy] = useState(false);
  const run = async (fn: () => Promise<unknown>, fail: string) => {
    setBusy(true);
    onMessage('');
    try { await fn(); } catch { onMessage(fail); }
    setBusy(false);
  };
  const ready = !!store?.price;
  return (
    <Sheet visible={why !== null} title="UNLOCK THE FULL MACHINE" onClose={onClose}>
      <T kind="plain" style={s.p}>{why}</T>
      <View style={s.grid}>
        {ITEMS.filter((i) => i.cat === 3 && !i.free).map((i) => (
          <View key={i.id} style={s.tile}>
            <Image source={i.img} style={{ width: 40, height: 40 }} />
            <T maxFontSizeMultiplier={1.1} style={{ fontSize: 13, textAlign: 'center' }}>{i.name}</T>
          </View>
        ))}
      </View>
      {['All 12 flavors on the reel', 'Plan all 7 days', 'Fill the whole week in one tap'].map((x) => (
        <T key={x} kind="plain" style={{ marginBottom: 4 }}>• {x}</T>
      ))}
      {demo ? (
        <Btn tone="gold" label="Unlock (demo, no charge)" onPress={onDemoUnlock} style={s.buy} />
      ) : ready ? (
        <Btn tone="gold" label={`Unlock for ${store!.price}`} disabled={busy} style={s.buy}
          onPress={() => run(store!.buy, 'The purchase did not go through. You were not charged.')}>
          <T kind="plain" style={{ fontSize: 19, fontWeight: '700' }}>Unlock for {store!.price}</T>
        </Btn>
      ) : (
        <>
          <T kind="plain" style={[s.p, { marginTop: 12 }]}>The store is not reachable right now. Check your connection.</T>
          <Btn tone="gold" label="Try again" disabled={busy} style={s.buy} onPress={() => run(onRetry, 'Still not reachable.')} />
        </>
      )}
      <T kind="plain" style={{ fontSize: 14, marginVertical: 10 }}>Pay once. No subscription. Spins and eating styles stay free.</T>
      <T kind="plain" accessibilityLiveRegion="polite" style={{ fontSize: 14, color: C.cabDark, minHeight: message ? 20 : 0 }}>{message}</T>
      {store && (
        <Btn tone="white" label="Restore purchase" disabled={busy}
          onPress={() => run(async () => { if (!(await store.restore())) onMessage('No earlier purchase found on this store account.'); }, 'Could not reach the store. Try again later.')} />
      )}
    </Sheet>
  );
}

const s = StyleSheet.create({
  p: { marginBottom: 12, lineHeight: 22 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 14 },
  tile: { flexBasis: '30%', flexGrow: 1, alignItems: 'center', gap: 4, paddingVertical: 6, borderWidth: 3, borderColor: C.ink, backgroundColor: '#fff' },
  buy: { marginTop: 14, minHeight: 58, borderBottomColor: C.goldDark },
});
