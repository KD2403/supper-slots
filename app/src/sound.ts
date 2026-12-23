import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

// spin, chaos and respin hold the music and the reel stops together, timed to the numbers below.
export const SPIN_MS = [2400, 3500, 4700, 6000];
export const CHAOS_MS = [2000, 2900, 3800, 4700, 5600, 6600];
export const RESPIN_MS = 3000;

const SOURCES = {
  spin: require('../assets/sounds/spin.wav'),
  chaos: require('../assets/sounds/chaos.wav'),
  respin: require('../assets/sounds/respin.wav'),
  win: require('../assets/sounds/win.wav'),
  pull: require('../assets/sounds/pull.wav'),
  blip: require('../assets/sounds/blip.wav'),
};
export type Sound = keyof typeof SOURCES;
const players: Partial<Record<Sound, AudioPlayer>> = {};
let muted = false;

export function loadSounds() {
  // Respects the phone's silent switch and leaves the user's own music playing.
  setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' }).catch(() => {});
  for (const k of Object.keys(SOURCES) as Sound[]) players[k] ??= createAudioPlayer(SOURCES[k]);
}

export function play(k: Sound) {
  const p = players[k];
  if (muted || !p) return;
  p.seekTo(0).catch(() => {});
  p.play();
}

export function setMuted(m: boolean) {
  muted = m;
  if (m) for (const p of Object.values(players)) p?.pause();
}
