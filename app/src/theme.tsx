import { createContext, type ReactNode, useContext } from 'react';
import { type ImageStyle, Pressable, StyleSheet, Text, type PressableProps, type StyleProp, type TextProps, type TextStyle, type ViewStyle } from 'react-native';
import { type Colors, type Theme, THEMES } from './themes';

export const ThemeContext = createContext<Theme>(THEMES[0]);
export const useTheme = () => useContext(ThemeContext);

/** Colors that no theme changes: popups and paper stay the same everywhere. */
export const C0 = { ink: '#2b1b2e', cream: '#fff2d6', warn: '#a82c2a', ok: '#17605f' };

/** A StyleSheet that follows the theme. Use as `const s = useS()`. */
export function makeStyles<X extends Record<string, ViewStyle | TextStyle | ImageStyle>>(fn: (C: Colors) => X) {
  const made = new Map<string, X>();
  return function useStyles() {
    const t = useTheme();
    let s = made.get(t.id);
    if (!s) made.set(t.id, (s = StyleSheet.create(fn(t.C)) as X));
    return s;
  };
}

export const F = { title: 'PressStart2P_400Regular', body: 'PixelifySans_400Regular', bold: 'PixelifySans_600SemiBold' };

/** Pixel body text. Text with digits falls back to the system font, because the pixel 5 reads as an S. */
export function T({ kind: asked = 'body', style, ...p }: TextProps & { kind?: 'body' | 'bold' | 'title' | 'plain' }) {
  const digits = asked !== 'title' && typeof p.children === 'string' && /\d/.test(p.children);
  const kind = digits ? 'plain' : asked;
  return (
    <Text
      maxFontSizeMultiplier={kind === 'plain' ? 2 : 1.3}
      {...p}
      style={[{ color: C0.ink, fontSize: 16 }, kind !== 'plain' && { fontFamily: F[kind] }, digits && asked === 'bold' && { fontWeight: '700' }, style]}
    />
  );
}

/** Section heading on the page background. */
export function H({ children }: { children: string }) {
  const { C } = useTheme();
  return <T kind="title" accessibilityRole="header" style={[s.h, { color: C.onBg }]}>{children}</T>;
}

export function Btn({ label, tone = 'main', style, children, ...p }: Omit<PressableProps, 'style' | 'children'> & {
  label: string; tone?: 'main' | 'white' | 'cream' | 'gold'; style?: StyleProp<ViewStyle>; children?: ReactNode;
}) {
  const { C } = useTheme();
  const bg = { main: C.main, white: '#fff', cream: C.cream, gold: C.gold }[tone];
  return (
    <Pressable accessibilityRole="button" {...p}
      style={({ pressed }) => [s.btn, { backgroundColor: bg }, tone === 'gold' && { borderBottomColor: C.goldDark }, p.disabled && s.off, pressed && s.down, style]}>
      {children ?? <T style={{ color: tone === 'main' ? C0.cream : C0.ink, textAlign: 'center' }}>{label}</T>}
    </Pressable>
  );
}

const s = StyleSheet.create({
  btn: { minHeight: 46, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 3, borderBottomWidth: 7, borderColor: C0.ink, alignItems: 'center', justifyContent: 'center' },
  down: { transform: [{ translateY: 3 }], borderBottomWidth: 4, marginBottom: 3 },
  h: { fontSize: 12, lineHeight: 18, marginTop: 30, marginBottom: 10 },
  off: { opacity: 0.5 },
});
