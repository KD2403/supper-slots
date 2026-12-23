import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, type PressableProps, type StyleProp, type TextProps, type ViewStyle } from 'react-native';

export const C = {
  bg: '#0f3b3a', panel: '#0a2a29', line: '#2a6b69', drop: '#061b1a',
  cab: '#e2453a', cabDark: '#a82c2a', cabLight: '#f2705f',
  cream: '#fff2d6', shade: '#cdbb94', ink: '#2b1b2e', gold: '#f7c948', goldDark: '#8d6a12', teal: '#1f7a7a',
};
export const F = { title: 'PressStart2P_400Regular', body: 'PixelifySans_400Regular', bold: 'PixelifySans_600SemiBold' };

/** Pixel body text. Text with digits falls back to the system font, because the pixel 5 reads as an S. */
export function T({ kind: asked = 'body', style, ...p }: TextProps & { kind?: 'body' | 'bold' | 'title' | 'plain' }) {
  const digits = asked !== 'title' && typeof p.children === 'string' && /\d/.test(p.children);
  const kind = digits ? 'plain' : asked;
  return (
    <Text
      maxFontSizeMultiplier={kind === 'plain' ? 2 : 1.3}
      {...p}
      style={[{ color: C.ink, fontSize: 16 }, kind !== 'plain' && { fontFamily: F[kind] }, digits && asked === 'bold' && { fontWeight: '700' }, style]}
    />
  );
}

/** Section heading on the page background. */
export const H = ({ children }: { children: string }) => <T kind="title" accessibilityRole="header" style={s.h}>{children}</T>;

export function Btn({ label, tone = 'teal', style, children, ...p }: Omit<PressableProps, 'style' | 'children'> & {
  label: string; tone?: 'teal' | 'white' | 'cream' | 'gold'; style?: StyleProp<ViewStyle>; children?: ReactNode;
}) {
  const bg = { teal: C.teal, white: '#fff', cream: C.cream, gold: C.gold }[tone];
  return (
    <Pressable accessibilityRole="button" {...p}
      style={({ pressed }) => [s.btn, { backgroundColor: bg }, p.disabled && s.off, pressed && s.down, style]}>
      {children ?? <T style={{ color: tone === 'teal' ? C.cream : C.ink, textAlign: 'center' }}>{label}</T>}
    </Pressable>
  );
}

const s = StyleSheet.create({
  btn: { minHeight: 46, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 3, borderBottomWidth: 7, borderColor: C.ink, alignItems: 'center', justifyContent: 'center' },
  down: { transform: [{ translateY: 3 }], borderBottomWidth: 4, marginBottom: 3 },
  h: { fontSize: 12, lineHeight: 18, color: C.cream, marginTop: 30, marginBottom: 10 },
  off: { opacity: 0.5 },
});
