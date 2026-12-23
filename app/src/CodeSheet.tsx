import { useState } from 'react';
import { StyleSheet, TextInput } from 'react-native';
import { decode } from './codes';
import type { Mode, Plate } from './data';
import { Btn, C0, T } from './theme';

export function CodeSheet({ onPlay }: { onPlay: (mode: Mode, plate: Plate) => void }) {
  const [text, setText] = useState('');
  const [bad, setBad] = useState(false);
  const go = () => {
    const hit = decode(text);
    if (hit) onPlay(hit.mode, hit.plate);
    else setBad(true);
  };
  return (
    <>
      <T kind="plain" style={{ lineHeight: 22, marginBottom: 12 }}>Saw a plate in a video or on a card? Type its code and the machine lands on the same one.</T>
      <TextInput value={text} onChangeText={(v) => { setText(v); setBad(false); }} onSubmitEditing={go} placeholder="ABC-123" placeholderTextColor="#75686f" accessibilityLabel="Plate code"
        autoCapitalize="characters" autoCorrect={false} autoComplete="off" maxLength={14} returnKeyType="go" style={s.input} />
      {bad && <T kind="plain" accessibilityLiveRegion="polite" style={{ color: C0.warn, marginTop: 8 }}>That code does not match a plate. Check each letter and number.</T>}
      <Btn tone="gold" label="Spin this plate" disabled={!text.trim()} onPress={go} style={{ marginTop: 14, minHeight: 56 }} />
    </>
  );
}

const s = StyleSheet.create({
  input: { minHeight: 56, paddingHorizontal: 12, fontSize: 24, letterSpacing: 2, textAlign: 'center', color: C0.ink, backgroundColor: '#fff', borderWidth: 3, borderColor: C0.ink },
});
