import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { C, T } from './theme';

export function Sheet({ visible, title, closeLabel = 'Not now', onClose, children }: { visible: boolean; title: string; closeLabel?: string; onClose: () => void; children: ReactNode }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={s.back}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close" />
        <View style={s.box} accessibilityViewIsModal>
          <ScrollView contentContainerStyle={{ padding: 16 }}>
            <T kind="title" accessibilityRole="header" style={s.title}>{title}</T>
            {children}
            <Pressable onPress={onClose} accessibilityRole="button" style={s.close}><T kind="plain" style={{ textDecorationLine: 'underline' }}>{closeLabel}</T></Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  back: { flex: 1, backgroundColor: 'rgba(6,27,26,0.85)', alignItems: 'center', justifyContent: 'center', padding: 14 },
  box: { width: '100%', maxWidth: 420, maxHeight: '90%', backgroundColor: C.cream, borderWidth: 4, borderBottomWidth: 10, borderColor: C.ink },
  title: { fontSize: 15, lineHeight: 23, marginBottom: 10 },
  close: { minHeight: 46, alignItems: 'center', justifyContent: 'center', marginTop: 6 },
});
