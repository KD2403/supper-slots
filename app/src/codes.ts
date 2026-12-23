// Plate codes, so viewers can cook the plate from a video: "K7Q-2MX". Works offline; the code holds the whole plate.
// Codes point at positions in ITEMS. Only ever add items at the END of each reel or deck in data.ts, or old codes will change meaning.
import { BY, decksOf, ITEMS, type Mode, MODES, type Plate } from './data';

const LETTERS = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; // no I, L, O or U, which are easy to misread
const SLOT = 64; // room for 64 items per reel or deck
/** Check digits: a short code has 3 spare bits, a chaos code 6. */
const checkOf = (length: number) => (length === 9 ? { mod: 61, room: 64 } : { mod: 7, room: 8 });
const SHUFFLE = 5; // keeps codes for similar plates from looking alike

const listFor = (mode: Mode) => [
  ...[0, 1, 2].map((c) => ITEMS.filter((i) => i.cat === c)),
  ...decksOf(mode).map((d) => ITEMS.filter((i) => i.deck === d)),
];
const modeOf = (p: Plate): Mode | undefined =>
  MODES.find((m) => decksOf(m.id).length === p.twists.length && decksOf(m.id).every((d, i) => BY[p.twists[i]]?.deck === d))?.id;
const digits = (mode: Mode) => (mode === 'chaos' ? 9 : 6);

export function encode(p: Plate): string | null {
  const mode = modeOf(p);
  if (!mode) return null;
  let n = MODES.findIndex((m) => m.id === mode);
  listFor(mode).forEach((list, k) => { n = n * SLOT + list.findIndex((i) => i.id === [...p.base, ...p.twists][k]); });
  const { mod, room } = checkOf(digits(mode));
  n = n * room + (n % mod);
  let out = '';
  for (let k = 0, carry = 0; k < digits(mode); k++) {
    carry = (n % 32 + carry + SHUFFLE) % 32;
    out = LETTERS[carry] + out;
    n = Math.floor(n / 32);
  }
  return out.match(/.{3}/g)!.join('-');
}

export function decode(text: string): { mode: Mode; plate: Plate } | null {
  const raw = text.toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1').replace(/[^0-9A-Z]/g, '');
  if (raw.length !== 6 && raw.length !== 9) return null;
  let n = 0;
  for (let k = raw.length - 1, prev = 0, place = 1; k >= 0; k--, place *= 32) {
    const v = LETTERS.indexOf(raw[k]);
    if (v < 0) return null;
    n += ((v - prev - SHUFFLE + 64) % 32) * place;
    prev = v;
  }
  const { mod, room } = checkOf(raw.length);
  const check = n % room;
  n = Math.floor(n / room);
  if (n % mod !== check) return null;
  const slots = raw.length === 9 ? 6 : 4;
  const at: number[] = [];
  for (let k = 0; k < slots; k++) { at.unshift(n % SLOT); n = Math.floor(n / SLOT); }
  const mode = MODES[n]?.id;
  if (!mode || digits(mode) !== raw.length) return null;
  const ids = listFor(mode).map((list, k) => list[at[k]]?.id);
  if (ids.some((id) => !id)) return null;
  return { mode, plate: { base: ids.slice(0, 3) as Plate['base'], twists: ids.slice(3) } };
}
