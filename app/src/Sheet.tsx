import type { ReactNode } from 'react';
import { Image, ImageBackground, KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { makeStyles, T, useTheme } from './theme';

/**
 * The app's one popup, built like the machine: a painted sign with the duck, the theme's trim, then paper.
 * Its content is swapped in place, because iOS cannot open a modal while another is closing.
 */
export function Sheet({ visible, title, closeLabel, onClose, children }: { visible: boolean; title: string; closeLabel: string; onClose: () => void; children: ReactNode }) {
  const s = useS();
  const { duck, trim } = useTheme();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <KeyboardAvoidingView behavior="padding" style={s.back}>
        <View pointerEvents="none" style={[StyleSheet.absoluteFill, s.dim]} />
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessible={false} />
        <View style={s.box} accessibilityViewIsModal>
          <View style={s.sign}>
            <Image source={duck.win} style={{ width: 52, height: 52 }} />
            <T kind="title" accessibilityRole="header" maxFontSizeMultiplier={1.2} style={s.title}>{title}</T>
          </View>
          <View style={s.paper}>
            <ScrollView contentContainerStyle={{ padding: 14, paddingTop: 24 }} keyboardShouldPersistTaps="handled">
              {children}
              <Pressable onPress={onClose} accessibilityRole="button" style={s.close}><T kind="plain" style={{ textDecorationLine: 'underline' }}>{closeLabel}</T></Pressable>
            </ScrollView>
            <ImageBackground source={trim} resizeMode="repeat" style={s.trim} imageStyle={{ width: '100%', height: '100%' }} />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const useS = makeStyles((C) => ({
  back: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 12 },
  dim: { backgroundColor: C.bg, opacity: 0.86 },
  box: { width: '100%', maxWidth: 424, maxHeight: '94%', padding: 6, paddingTop: 0, backgroundColor: C.cab, borderWidth: 4, borderBottomWidth: 11, borderColor: C.ink },
  sign: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 8, paddingVertical: 6 },
  title: { flex: 1, fontSize: 16, lineHeight: 23, color: C.onCab },
  paper: { flexShrink: 1, backgroundColor: C.paper, borderWidth: 3, borderColor: C.ink },
  trim: { position: 'absolute', left: 0, right: 0, top: 0, height: 16, pointerEvents: 'none' },
  close: { minHeight: 46, alignItems: 'center', justifyContent: 'center', marginTop: 6 },
}));
