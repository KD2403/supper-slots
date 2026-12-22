import * as Sharing from 'expo-sharing';
import { type ComponentRef, useRef, useState } from 'react';
import { Image, ImageBackground, StyleSheet, useWindowDimensions, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import { BY, dishName, type Plate } from './data';
import { Sheet } from './Sheet';
import { Btn, C, T } from './theme';

export function ShareSheet({ plate, onClose }: { plate: Plate | null; onClose: () => void }) {
  const card = useRef<ComponentRef<typeof View>>(null);
  const w = Math.min(300, useWindowDimensions().width - 70);
  const [msg, setMsg] = useState('');
  const share = async () => {
    setMsg('');
    try {
      const uri = await captureRef(card, { format: 'png', quality: 1, width: 1080, height: 1350 });
      await Sharing.shareAsync(uri, { mimeType: 'image/png', UTI: 'public.png', dialogTitle: "Tonight's plate" });
    } catch {
      setMsg('Sharing is not available on this device.');
    }
  };
  return (
    <Sheet visible={!!plate} title="SHARE YOUR PLATE" closeLabel="Close" onClose={() => { setMsg(''); onClose(); }}>
      {plate && (
        <View ref={card} collapsable={false} style={[s.card, { width: w, height: w * 1.25 }]} accessible accessibilityLabel={`Picture of tonight's plate: ${dishName(plate)}`}>
          <ImageBackground source={require('../assets/tile.png')} resizeMode="repeat" style={s.bg} imageStyle={{ width: '100%', height: '100%' }}>
            <View style={s.cab}>
              <View style={[s.head, { paddingVertical: (w - 210) * 0.1 }]}><T kind="title" maxFontSizeMultiplier={1} style={s.title}>{"TONIGHT'S\nPLATE"}</T></View>
              <View style={s.row}>
                {plate.slice(0, 3).map((id) => (
                  <View key={id} style={s.slot}><Image source={BY[id].img} style={{ width: w * 0.2, height: w * 0.2 }} /></View>
                ))}
              </View>
              <View style={s.flavor}>
                <Image source={BY[plate[3]].img} style={{ width: 32, height: 32 }} />
                <T kind="bold" maxFontSizeMultiplier={1}>{BY[plate[3]].name}</T>
              </View>
              <View style={s.name}><T kind="bold" maxFontSizeMultiplier={1} style={{ fontSize: w * 0.055, lineHeight: w * 0.068, textAlign: 'center' }}>{dishName(plate)}</T></View>
              <T kind="title" maxFontSizeMultiplier={1} style={s.brand}>SUPPER SLOTS</T>
            </View>
          </ImageBackground>
        </View>
      )}
      <Btn label="Share or save" onPress={share} />
      <T kind="plain" accessibilityLiveRegion="polite" style={{ fontSize: 14, marginTop: msg ? 8 : 0 }}>{msg}</T>
    </Sheet>
  );
}

const s = StyleSheet.create({
  card: { alignSelf: 'center', marginBottom: 14 },
  bg: { flex: 1, padding: 18 },
  cab: { flex: 1, backgroundColor: C.cab, borderWidth: 4, borderColor: C.ink },
  head: { backgroundColor: C.cream, borderBottomWidth: 4, borderColor: C.ink, },
  title: { color: C.cab, fontSize: 15, lineHeight: 19, textAlign: 'center' },
  row: { flexDirection: 'row', gap: 6, margin: 8 },
  slot: { flex: 1, aspectRatio: 0.92, backgroundColor: C.cream, borderWidth: 3, borderColor: C.ink, alignItems: 'center', justifyContent: 'center' },
  flavor: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: C.gold, borderWidth: 3, borderColor: C.ink, marginHorizontal: 8, paddingVertical: 3 },
  name: { flex: 1, margin: 8, paddingHorizontal: 6, backgroundColor: C.cream, borderWidth: 3, borderColor: C.ink, justifyContent: 'center' },
  brand: { fontSize: 9, color: C.cream, textAlign: 'center', marginBottom: 9 },
});
