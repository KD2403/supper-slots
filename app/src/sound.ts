import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { themeOf, type ThemeId } from './themes';

// spin, chaos and respin hold the music and the reel stops together, timed to the numbers below.
export const SPIN_MS = [2400, 3500, 4700, 6000];
export const CHAOS_MS = [2000, 2900, 3800, 4700, 5600, 6600];
export const RESPIN_MS = 3000;

const SHARED = { pull: require('../assets/sounds/pull.wav'), blip: require('../assets/sounds/blip.wav') };
export type Sound = 'spin' | 'chaos' | 'respin' | 'win' | 'pull' | 'blip';
const players = new Map<number, AudioPlayer>();
let theme: ThemeId = 'classic';
let muted = false;

const sourceOf = (k: Sound): number => (k === 'pull' || k === 'blip' ? SHARED[k] : themeOf(theme).sounds[k]);
const playerOf = (src: number) => {
  let p = players.get(src);
  if (!p) players.set(src, (p = createAudioPlayer(src)));
  return p;
};

export function initSound() {
  // Respects the phone's silent switch and leaves the user's own music playing.
  setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' }).catch(() => {});
}

/** Loads the theme's sounds ahead of the first spin and lets go of the previous theme's. */
export function setSoundTheme(id: ThemeId) {
  theme = id;
  const keep = new Set((['spin', 'chaos', 'respin', 'win', 'pull', 'blip'] as Sound[]).map(sourceOf));
  for (const [src, p] of players) if (!keep.has(src)) { p.pause(); p.remove(); players.delete(src); }
  keep.forEach(playerOf);
}

export function play(k: Sound) {
  if (muted) return;
  const p = playerOf(sourceOf(k));
  p.seekTo(0).catch(() => {});
  p.play();
}

export function setMuted(m: boolean) {
  muted = m;
  if (m) for (const p of players.values()) p.pause();
}
