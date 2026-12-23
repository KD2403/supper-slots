// The looks. Gameplay is the same in all of them.
import type { ImageSourcePropType } from 'react-native';

export type ThemeId = 'classic' | 'midnight' | 'strawberry' | 'cottage' | 'sea';
export type Colors = {
  /** Page behind everything, and text on it. */
  bg: string; onBg: string;
  /** Eating-style chips and the skip drawer. */
  panel: string; line: string; onPanel: string;
  /** Cabinet, its shaded edges, and text on it. */
  cab: string; cabDark: string; cabLight: string; onCab: string;
  /** Twist buttons that are not picked; their text is white. */
  mode: string;
  /** Title on the sign. */
  logo: string;
  /** Main buttons, with cream text. */
  main: string;
  /** The big gold button. */
  gold: string; goldDark: string;
  /** Popups. */
  paper: string;
  cream: string; shade: string; ink: string;
};
type SoundSet = { spin: number; respin: number; chaos: number; win: number };
export type Theme = {
  id: ThemeId;
  name: string;
  /** Store product, or null for the free look. */
  product: string | null;
  C: Colors;
  tile: ImageSourcePropType; trim: ImageSourcePropType; knob: ImageSourcePropType;
  duck: { idle: ImageSourcePropType; spin: ImageSourcePropType; win: ImageSourcePropType };
  sounds: SoundSet;
};

const base = { cream: '#fff2d6', shade: '#cdbb94', ink: '#2b1b2e' };

export const THEMES: Theme[] = [
  {
    id: 'classic', name: "Chef's Arcade", product: null,
    C: { ...base, paper: '#fff2d6', bg: '#0f3b3a', onBg: '#fff2d6', panel: '#0a2a29', line: '#2a6b69', onPanel: '#fff2d6', cab: '#e2453a', cabDark: '#a82c2a', cabLight: '#f2705f', onCab: '#ffffff', mode: '#a82c2a', logo: '#e2453a', main: '#1f7a7a', gold: '#f7c948', goldDark: '#8d6a12' },
    tile: require('../assets/themes/classic/tile.png'), trim: require('../assets/themes/classic/trim.png'), knob: require('../assets/themes/classic/knob.png'),
    duck: { idle: require('../assets/themes/classic/duck_idle.png'), spin: require('../assets/themes/classic/duck_spin.png'), win: require('../assets/themes/classic/duck_win.png') },
    sounds: { spin: require('../assets/sounds/spin.wav'), respin: require('../assets/sounds/respin.wav'), chaos: require('../assets/sounds/chaos.wav'), win: require('../assets/sounds/win.wav') },
  },
  {
    id: 'midnight', name: 'Midnight Convenience Store', product: 'theme_midnight',
    C: { ...base, paper: '#e4e9ff', bg: '#161c42', onBg: '#fff8ea', panel: '#0e1231', line: '#5562b8', onPanel: '#fff8ea', cab: '#3d4f9f', cabDark: '#27336e', cabLight: '#6b7dd0', onCab: '#ffffff', mode: '#27336e', logo: '#d63f36', main: '#2f7550', gold: '#f7d14c', goldDark: '#93741a' },
    tile: require('../assets/themes/midnight/tile.png'), trim: require('../assets/themes/midnight/trim.png'), knob: require('../assets/themes/midnight/knob.png'),
    duck: { idle: require('../assets/themes/midnight/duck_idle.png'), spin: require('../assets/themes/midnight/duck_spin.png'), win: require('../assets/themes/midnight/duck_win.png') },
    sounds: { spin: require('../assets/sounds/midnight/spin.wav'), respin: require('../assets/sounds/midnight/respin.wav'), chaos: require('../assets/sounds/midnight/chaos.wav'), win: require('../assets/sounds/midnight/win.wav') },
  },
  {
    id: 'strawberry', name: 'Strawberry Milk', product: 'theme_strawberry',
    C: { ...base, paper: '#fff0f5', cream: '#fff8f2', shade: '#f0cfd2', bg: '#ffcbdb', onBg: '#5a1f38', panel: '#fff0f5', line: '#e688a8', onPanel: '#5a1f38', cab: '#f58fb0', cabDark: '#cf5f88', cabLight: '#ffc2d5', onCab: '#3d1226', mode: '#a83560', logo: '#d6336c', main: '#a83560', gold: '#ffe28a', goldDark: '#b98a2c' },
    tile: require('../assets/themes/strawberry/tile.png'), trim: require('../assets/themes/strawberry/trim.png'), knob: require('../assets/themes/strawberry/knob.png'),
    duck: { idle: require('../assets/themes/strawberry/duck_idle.png'), spin: require('../assets/themes/strawberry/duck_spin.png'), win: require('../assets/themes/strawberry/duck_win.png') },
    sounds: { spin: require('../assets/sounds/strawberry/spin.wav'), respin: require('../assets/sounds/strawberry/respin.wav'), chaos: require('../assets/sounds/strawberry/chaos.wav'), win: require('../assets/sounds/strawberry/win.wav') },
  },
  {
    id: 'cottage', name: 'Cottage Kitchen', product: 'theme_cottage',
    C: { ...base, paper: '#f8f5e0', bg: '#d9e3bb', onBg: '#3a3320', panel: '#f8f5e0', line: '#8fa35e', onPanel: '#3a3320', cab: '#9c6230', cabDark: '#6d421c', cabLight: '#c98a50', onCab: '#ffffff', mode: '#6d421c', logo: '#b5432e', main: '#35703f', gold: '#f3c552', goldDark: '#8d6a12' },
    tile: require('../assets/themes/cottage/tile.png'), trim: require('../assets/themes/cottage/trim.png'), knob: require('../assets/themes/cottage/knob.png'),
    duck: { idle: require('../assets/themes/cottage/duck_idle.png'), spin: require('../assets/themes/cottage/duck_spin.png'), win: require('../assets/themes/cottage/duck_win.png') },
    sounds: { spin: require('../assets/sounds/cottage/spin.wav'), respin: require('../assets/sounds/cottage/respin.wav'), chaos: require('../assets/sounds/cottage/chaos.wav'), win: require('../assets/sounds/cottage/win.wav') },
  },
  {
    id: 'sea', name: 'Under the Sea', product: 'theme_sea',
    C: { ...base, paper: '#e0f4f3', bg: '#0d5571', onBg: '#fff8ea', panel: '#083d52', line: '#3b9fbd', onPanel: '#fff8ea', cab: '#ee8478', cabDark: '#b04a48', cabLight: '#ffb3a8', onCab: '#2b1b2e', mode: '#8f3536', logo: '#cf4f4a', main: '#1b7080', gold: '#f7d774', goldDark: '#97772a' },
    tile: require('../assets/themes/sea/tile.png'), trim: require('../assets/themes/sea/trim.png'), knob: require('../assets/themes/sea/knob.png'),
    duck: { idle: require('../assets/themes/sea/duck_idle.png'), spin: require('../assets/themes/sea/duck_spin.png'), win: require('../assets/themes/sea/duck_win.png') },
    sounds: { spin: require('../assets/sounds/sea/spin.wav'), respin: require('../assets/sounds/sea/respin.wav'), chaos: require('../assets/sounds/sea/chaos.wav'), win: require('../assets/sounds/sea/win.wav') },
  },
];
export const themeOf = (id: ThemeId) => THEMES.find((t) => t.id === id) ?? THEMES[0];

/** All four paid looks together. */
export const PACK = 'theme_pack_1';
export const PRODUCTS = [PACK, ...THEMES.flatMap((t) => t.product ?? [])];
export const owns = (owned: string[], t: Theme) => !t.product || owned.includes(t.product) || owned.includes(PACK);
