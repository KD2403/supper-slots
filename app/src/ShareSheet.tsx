import * as Sharing from 'expo-sharing';
import { type ComponentRef, useRef, useState } from 'react';
import { Image, ImageBackground, useWindowDimensions, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import { encode } from './codes';
import { BY, type Plate } from './data';
import { APP_NAME } from './name';
import { photoUri } from './photos';
import { Btn, makeStyles, T, useTheme } from './theme';

export type Card = { plate: Plate; name: string; photo: string | null };

export function ShareSheet({ card, onDelete }: { card: Card; onDelete?: () => void }) {
  const s = useS();
  const look = useTheme();
  const view = useRef<ComponentRef<typeof View>>(null);
  const w = Math.min(300, useWindowDimensions().width - 70);
  const [msg, setMsg] = useState('');
  const [deleting, setDeleting] = useState(false);
  const { plate, name, photo } = card;
  const code = encode(plate);
  const share = async () => {
    setMsg('');
    try {
      const uri = await captureRef(view, { format: 'png', quality: 1, width: 1080, height: 1350 });
      await Sharing.shareAsync(uri, { mimeType: 'image/png', UTI: 'public.png', dialogTitle: name });
    } catch {
      setMsg('Sharing is not available on this device.');
    }
  };
  const tags = plate.twists.map((id) => BY[id]);
  return (
    <>
      <View ref={view} collapsable={false} style={[s.card, { width: w, height: w * 1.25 }]} accessible accessibilityLabel={`Picture card: ${name}`}>
        <ImageBackground source={look.tile} resizeMode="repeat" style={s.bg} imageStyle={{ width: '100%', height: '100%' }}>
          <View style={s.cab}>
            <View style={[s.head, { paddingVertical: w * 0.03 }]}>
              <T kind="title" maxFontSizeMultiplier={1} style={[s.title, { fontSize: w * 0.044 }]}>{photo ? 'I COOKED IT!' : "TODAY'S PLATE"}</T>
            </View>
            {photo ? (
              <Image source={{ uri: photoUri(photo) }} style={s.photo} />
            ) : (
              <View style={s.row}>
                {plate.base.map((id) => <View key={id} style={s.slot}><Image source={BY[id].img} style={{ width: w * 0.2, height: w * 0.2 }} /></View>)}
              </View>
            )}
            {!photo && tags.length > 0 && (
              <View style={s.twists}>
                {tags.map((t) => (
                  <View key={t.id} style={s.twist}>
                    <Image source={t.img} style={{ width: w * 0.066, height: w * 0.066 }} />
                    <T kind="bold" numberOfLines={1} maxFontSizeMultiplier={1} style={{ fontSize: w * 0.048 }}>{t.name}</T>
                  </View>
                ))}
              </View>
            )}
            <View style={[s.name, photo ? { flexGrow: 0, flexShrink: 0, flexBasis: 'auto' as const, paddingVertical: 6 } : null]}>
              <T kind="bold" numberOfLines={photo ? 2 : 4} maxFontSizeMultiplier={1} style={{ fontSize: w * 0.055, lineHeight: w * 0.066, textAlign: 'center' }}>{name}</T>
            </View>
            <View style={s.foot}>
              <Image source={look.duck.win} style={{ width: w * 0.12, height: w * 0.12 }} />
              <View>
                <T kind="title" maxFontSizeMultiplier={1} style={[s.brand, { fontSize: w * 0.03 }]}>{APP_NAME.toUpperCase()}</T>
                {code && <T kind="plain" maxFontSizeMultiplier={1} style={[s.brand, { fontSize: w * 0.042, fontWeight: '700' }]}>Code {code}</T>}
              </View>
            </View>
          </View>
        </ImageBackground>
      </View>
      <Btn label="Share or save" onPress={share} />
      <T kind="plain" accessibilityLiveRegion="polite" style={{ fontSize: 14, marginTop: msg ? 8 : 0 }}>{msg}</T>
      {onDelete && (
        <Btn tone="white" label={deleting ? 'Tap again to delete' : 'Delete from cookbook'} onPress={() => (deleting ? onDelete() : setDeleting(true))} style={{ marginTop: 10 }} />
      )}
    </>
  );
}

const useS = makeStyles((C) => ({
  card: { alignSelf: 'center', marginBottom: 14 },
  bg: { flex: 1, padding: 18 },
  cab: { flex: 1, backgroundColor: C.cab, borderWidth: 4, borderColor: C.ink },
  head: { backgroundColor: C.cream, borderBottomWidth: 4, borderColor: C.ink, },
  title: { color: C.logo, textAlign: 'center' },
  photo: { flex: 1, margin: 8, marginBottom: 0, resizeMode: 'cover', borderWidth: 3, borderColor: C.ink },
  row: { flexDirection: 'row', gap: 6, margin: 8 },
  slot: { flex: 1, aspectRatio: 0.92, backgroundColor: C.cream, borderWidth: 3, borderColor: C.ink, alignItems: 'center', justifyContent: 'center' },
  twists: { marginHorizontal: 8, backgroundColor: C.gold, borderWidth: 3, borderColor: C.ink, paddingVertical: 2 },
  twist: { flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center' },
  name: { flex: 1, margin: 8, paddingHorizontal: 6, backgroundColor: C.cream, borderWidth: 3, borderColor: C.ink, justifyContent: 'center' },
  foot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: 5 },
  brand: { color: C.onCab, textAlign: 'center' },
}));
