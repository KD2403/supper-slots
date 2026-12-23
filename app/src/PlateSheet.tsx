import { useState } from 'react';
import { Image, ImageBackground, Pressable, View } from 'react-native';
import { badges, BY, dishName, hintFor, type Plate } from './data';
import { Btn, C0, makeStyles, T, useTheme } from './theme';

export function Badges({ plate }: { plate: Plate }) {
  const s = useS();
  const list = badges(plate);
  if (!list.length) return null;
  return (
    <View style={s.badges}>
      {list.map(({ item, text }) => (
        <View key={item.id} style={s.badge}>
          <Image source={item.img} style={{ width: 24, height: 24 }} />
          <T kind="bold" maxFontSizeMultiplier={1.2} style={{ flexShrink: 1 }}>{text}</T>
        </View>
      ))}
    </View>
  );
}

type Props = { plate: Plate; message: string; onCook: () => void; onAgain: () => void; onShare: () => void };

export function PlateSheet({ plate, message, onCook, onAgain, onShare }: Props) {
  const s = useS();
  const { tile } = useTheme();
  const [stuck, setStuck] = useState(false);
  return (
    <>
      <ImageBackground source={tile} resizeMode="repeat" style={s.table} imageStyle={{ width: '100%', height: '100%' }}>
        {plate.base.map((id) => <View key={id} style={s.tile}><Image source={BY[id].img} style={{ width: 62, height: 62 }} /></View>)}
      </ImageBackground>
      <T kind="bold" style={s.name}>{dishName(plate)}</T>
      <Badges plate={plate} />
      <Btn tone="gold" label="Cook this" onPress={onCook} style={{ minHeight: 60, marginTop: 6 }}>
        <T kind="bold" style={{ fontSize: 20 }}>Cook this</T>
      </Btn>
      <View style={[s.row, { marginTop: 10, marginBottom: 0 }]}>
        <Btn label="Spin again" onPress={onAgain} style={{ flex: 1 }} />
        <Btn tone="white" label="Share" onPress={onShare} style={{ flex: 1 }} />
      </View>
      {!!message && <T kind="plain" accessibilityLiveRegion="polite" style={{ marginTop: 10, color: C0.warn }}>{message}</T>}
      {stuck ? (
        <T kind="plain" accessibilityLiveRegion="polite" style={s.hint}>{hintFor(plate)}</T>
      ) : (
        <Pressable accessibilityRole="button" accessibilityLabel="Stuck? Show a hint" onPress={() => setStuck(true)} style={s.stuck}>
          <T kind="plain" style={{ textDecorationLine: 'underline' }}>Stuck?</T>
        </Pressable>
      )}
    </>
  );
}

const useS = makeStyles((C) => ({
  table: { flexDirection: 'row', gap: 8, padding: 10, marginBottom: 12, borderWidth: 3, borderColor: C.ink, overflow: 'hidden' },
  row: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  tile: { flex: 1, alignItems: 'center', paddingVertical: 8, backgroundColor: '#fff', borderWidth: 3, borderColor: C.ink },
  name: { fontSize: 25, lineHeight: 31, textAlign: 'center', marginBottom: 12 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6, marginBottom: 10 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 8, paddingVertical: 3, backgroundColor: C.gold, borderWidth: 3, borderColor: C.ink, maxWidth: '100%' },
  stuck: { minHeight: 46, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  hint: { marginTop: 12, lineHeight: 22, padding: 10, backgroundColor: '#fff', borderWidth: 3, borderColor: C.ink },
}));
