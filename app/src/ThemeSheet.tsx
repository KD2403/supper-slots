import { useState } from 'react';
import { Image, ImageBackground, StyleSheet, View } from 'react-native';
import type { Store } from './purchase';
import { Btn, C0, T, useTheme } from './theme';
import { owns, PACK, THEMES, type ThemeId } from './themes';

type Props = {
  owned: string[];
  store: Store | null;
  message: string;
  demo: boolean;
  onMessage: (m: string) => void;
  onWear: (id: ThemeId) => void;
  onTry: (id: ThemeId) => void;
  /** Called as a purchase starts. */
  onBuying: (product: string) => void;
  onDemoBuy: (product: string) => void;
  onRetry: () => Promise<void>;
};

export function ThemeSheet({ owned, store, message, demo, onMessage, onWear, onTry, onBuying, onDemoBuy, onRetry }: Props) {
  const now = useTheme();
  const [busy, setBusy] = useState(false);
  const run = async (fn: () => Promise<unknown>, fail: string) => {
    setBusy(true);
    onMessage('');
    try { await fn(); } catch { onMessage(fail); }
    setBusy(false);
  };
  const buy = (product: string) => {
    onBuying(product);
    if (demo) onDemoBuy(product);
    else run(() => store!.buy(product), 'The purchase did not go through. You were not charged.');
  };
  const price = (product: string) => (demo ? 'Get it (demo)' : store?.prices[product]);
  const missing = THEMES.filter((t) => !owns(owned, t)).length;
  const packPrice = price(PACK);

  return (
    <>
      <T kind="plain" style={{ lineHeight: 22, marginBottom: 12 }}>New look, new music, same dinner. All food and every spin stays free.</T>
      {missing === THEMES.length - 1 && packPrice && (
        <Btn tone="gold" label="All 4 themes" disabled={busy} onPress={() => buy(PACK)} style={{ minHeight: 58, marginBottom: 12 }}>
          <T kind="plain" style={{ fontSize: 18, fontWeight: '700' }}>All 4 themes: {demo ? 'free in this demo' : packPrice}</T>
        </Btn>
      )}
      {THEMES.map((t) => {
        const mine = owns(owned, t);
        const on = now.id === t.id;
        const cost = t.product && price(t.product);
        return (
          <View key={t.id} style={s.card}>
            <ImageBackground source={t.tile} resizeMode="repeat" style={s.scene} imageStyle={{ width: '100%', height: '100%' }}>
              <Image source={t.goblin.win} style={{ width: 84, height: 84 }} />
              <View style={[s.mini, { backgroundColor: t.C.cab }]}><View style={s.window} /><View style={[s.window, { height: 12, backgroundColor: t.C.gold }]} /></View>
              <Image source={t.knob} style={{ width: 44, height: 44 }} />
            </ImageBackground>
            <T kind="bold" style={s.name}>{t.name}</T>
            <View style={s.btns}>
              {mine ? (
                <Btn label={on ? 'Wearing it' : 'Wear it'} tone={on ? 'white' : 'main'} disabled={on || busy} onPress={() => onWear(t.id)} style={{ flex: 1 }} />
              ) : (
                <>
                  <Btn label="Try one spin" tone="white" disabled={busy} onPress={() => onTry(t.id)} style={{ flex: 1 }} />
                  {cost && <Btn label={cost} tone="gold" accessibilityLabel={`Buy ${t.name}, ${cost}`} disabled={busy} onPress={() => buy(t.product!)} style={{ flex: 1 }} />}
                </>
              )}
            </View>
          </View>
        );
      })}
      {!demo && missing > 0 && !Object.keys(store?.prices ?? {}).length && (
        <>
          <T kind="plain" style={{ lineHeight: 22, marginBottom: 8 }}>The store is not reachable right now. Check your connection.</T>
          <Btn tone="gold" label="Try again" disabled={busy} onPress={() => run(onRetry, 'Still not reachable.')} />
        </>
      )}
      {!!message && <T kind="plain" accessibilityLiveRegion="polite" style={{ color: C0.warn, marginVertical: 8 }}>{message}</T>}
      {store && (
        <Btn tone="white" label="Restore purchases" disabled={busy} style={{ marginTop: 8 }}
          onPress={() => run(async () => { onMessage((await store.restore()) ? 'Your themes are back.' : 'No earlier purchase found on this store account.'); }, 'Could not reach the store. Try again later.')} />
      )}
    </>
  );
}

const s = StyleSheet.create({
  card: { marginBottom: 12, backgroundColor: '#fff', borderWidth: 3, borderColor: C0.ink },
  scene: { height: 96, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-evenly', borderBottomWidth: 3, borderColor: C0.ink, overflow: 'hidden' },
  mini: { width: 66, height: 72, padding: 7, gap: 7, borderWidth: 3, borderColor: C0.ink },
  window: { height: 28, backgroundColor: C0.cream, borderWidth: 3, borderColor: C0.ink },
  name: { fontSize: 18, paddingHorizontal: 10, paddingTop: 8 },
  btns: { flexDirection: 'row', gap: 8, padding: 10 },
});
