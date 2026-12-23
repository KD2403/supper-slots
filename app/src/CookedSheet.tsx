import { useEffect, useRef, useState } from 'react';
import { Image, StyleSheet, TextInput, View } from 'react-native';
import { dishName, type Plate } from './data';
import { deletePhoto, getPhoto, photoUri } from './photos';
import { Btn, C, T } from './theme';

/** "I cooked it!": a photo and a name of the player's own. Both are optional. */
export function CookedSheet({ plate, onSave }: { plate: Plate; onSave: (name: string, photo: string | null) => void }) {
  const [name, setName] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const unsaved = useRef<string | null>(null);
  useEffect(() => () => { if (unsaved.current) deletePhoto(unsaved.current); }, []);

  const add = async (from: 'camera' | 'library') => {
    setMsg('');
    setBusy(true);
    try {
      const got = await getPhoto(from);
      if (got === 'denied') setMsg('Camera access is off. You can turn it on in your phone settings, or choose a photo.');
      else if (got) {
        if (unsaved.current) deletePhoto(unsaved.current);
        unsaved.current = got;
        setPhoto(got);
      }
    } catch {
      setMsg('That photo could not be opened. Try another one.');
    }
    setBusy(false);
  };

  return (
    <>
      <T kind="plain" style={{ lineHeight: 22, marginBottom: 12 }}>{dishName(plate)}</T>
      {photo && <Image source={{ uri: photoUri(photo) }} style={s.photo} accessibilityLabel="Your dish" />}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Btn tone="white" label="Take photo" disabled={busy} onPress={() => add('camera')} style={{ flex: 1 }} />
        <Btn tone="white" label="Choose photo" disabled={busy} onPress={() => add('library')} style={{ flex: 1 }} />
      </View>
      <T kind="plain" style={{ marginTop: 14, marginBottom: 6 }}>Name your creation</T>
      <TextInput value={name} onChangeText={setName} maxLength={60} placeholder="The Midnight Special" placeholderTextColor="#75686f" accessibilityLabel="Name your creation" returnKeyType="done" style={s.input} />
      {!!msg && <T kind="plain" accessibilityLiveRegion="polite" style={{ color: C.cabDark, marginTop: 8 }}>{msg}</T>}
      <Btn tone="gold" label="Add to my cookbook" disabled={busy} style={{ marginTop: 14, minHeight: 56, borderBottomColor: C.goldDark }}
        onPress={() => { unsaved.current = null; onSave(name.trim() || dishName(plate), photo); }} />
    </>
  );
}

const s = StyleSheet.create({
  photo: { width: '100%', height: 220, resizeMode: 'cover', borderWidth: 3, borderColor: C.ink, marginBottom: 10 },
  input: { minHeight: 48, paddingHorizontal: 10, fontSize: 16, color: C.ink, backgroundColor: '#fff', borderWidth: 3, borderColor: C.ink },
});
