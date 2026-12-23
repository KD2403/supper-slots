// Pixel art for the duck and the themes, one letter per pixel. Drawn as is, with its own outlines (k).
const COLORS = {
  k: '#2b1b2e', w: '#fff8ea', c: '#f3dfb0', d: '#ffd84d', D: '#e9ab2f', L: '#fff0a6', G: '#5b8f33', e: '#f08a8a', m: '#7d1f33', t: '#f2707a',
  r: '#e2453a', R: '#a82c2a', y: '#f7c948', Y: '#c9921c', b: '#3d4f9f', B: '#27336e', p: '#ff9db8', P: '#e0688f', q: '#ffd0de',
  o: '#ff9a3d', O: '#d96f1f', a: '#4fb7c6', A: '#26808f', n: '#1b2350', h: '#3b8f4d', u: '#8f6bd1',
};

const HATS = {
  classic: { 0: '.......kkkkk', 1: '.....kkwwwww', 2: '.....kwwwwww', 3: '......kwwcww', 4: '......kwwcww', 5: '......kkkkkk' },
  midnight: { 1: '.......kkkkk', 2: '......kbbbbb', 3: '.....kbbbbyy', 4: '.....kbbbbyy', 5: '....kyyyyyyy', 6: '....kkkkkkkk' },
  strawberry: { 0: '...........h', 1: '......kkkhhh', 2: '.....krrhhrh', 3: '....krrrrrrr', 4: '....krqrrrqr', 5: '....krrrqrrr', 6: '....kkkkkkkk' },
  cottage: { 0: '......kkkkkk', 1: '....kkrrrrww', 2: '...krrrrrrww', 3: '..krrwwrrrrr', 4: '..krrwwrrrrr', 5: '..kRRRRRRRRR', 6: '..kkkkkkkkkk' },
  sea: { 0: '..........kp', 1: '.....k..kkpp', 2: '....kpk.kppq', 3: '....kppkpppq', 4: '....kPpppPpp', 5: '....kyyyyyyy', 6: '....kkkkkkkk' },
};
const SCARVES = { classic: ['r', 'R'], midnight: ['b', 'B'], strawberry: ['p', 'P'], cottage: ['h', 'G'], sea: ['a', 'A'] };

// The duck is 32 x 32: round shapes for the fat body, then the face. Everything is mirrored around the middle.
const N = 32;
const FACES = {
  // Hungry and cross: slanted brows, a pout.
  idle: { 11: '.........kk', 12: '...........kk', 13: '..........wk', 14: '..........kk', 15: '.......ee.kk..oo', 16: '.......ee...oooo', 17: '............oOOO', 18: '.............OOO' },
  // Wide-eyed, bill open.
  spin: { 10: '.........kkkk', 11: '........kwwwwk', 12: '........kwwkkk', 13: '........kwwkkk', 14: '.........kkkk', 15: '.......ee...oooo', 16: '.......ee..ooooo', 17: '...........ommmm', 18: '...........ommtt', 19: '............oooo' },
  // Fed and happy.
  win: { 12: '..........kk', 13: '.........k..k', 14: '........k....k', 15: '.......ee...oooo', 16: '.......ee..ooooo', 17: '...........ommmm', 18: '............omtt', 19: '.............ooo' },
};

function duck(theme, pose) {
  const g = Array.from({ length: N }, () => Array(N).fill('.'));
  const [s, S] = SCARVES[theme];
  const set = (x, y, c) => { if (g[y]?.[x]) { g[y][x] = c; g[y][N - 1 - x] = c; } };
  const oval = (cx, cy, rx, ry, c, only) => {
    for (let y = 0; y < N; y++) for (let x = 0; x < N / 2; x++)
      if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1 && (!only || only.includes(g[y][x]))) set(x, y, c);
  };
  oval(16, 23, 14.2, 7.6, 'D');
  oval(16, 22.3, 14.2, 7.2, 'd');
  oval(16, 24.5, 9.5, 5.2, 'L');
  if (pose === 'idle') { oval(4.6, 22, 2.9, 3.9, 'D'); oval(4.2, 21.3, 2.6, 3.6, 'd'); } else oval(2.6, 16.2, 1.7, 3.4, 'd');
  oval(16, 13.6, 10.2, 7.9, 'd');
  for (let x = 8; x < 16; x++) { set(x, x < 10 ? 19 : 20, s); set(x, x < 10 ? 20 : 21, x < 11 ? S : s); }
  for (const [y, row] of Object.entries(FACES[pose])) [...row].forEach((c, x) => { if (c !== '.') set(x, +y, c); });
  // Outline whatever is there, then the feet and the hat, which bring their own.
  const solid = g.map((r) => r.map((c) => c !== '.'));
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++)
    if (!solid[y][x] && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => solid[y + b]?.[x + a])) g[y][x] = 'k';
  [...'koook'].forEach((c, i) => { set(9 + i, 30, i === 0 || i === 4 ? 'k' : c); set(9 + i, 31, 'k'); });
  for (const [y, row] of Object.entries(HATS[theme])) [...row].forEach((c, x) => { if (c !== '.') set(x + 4, +y + 1, c); });
  return g.map((r) => r.join(''));
}

// Lever knobs, 16 x 16.
const mirror = (half) => half.map((r) => r + [...r].reverse().join(''));
const KNOBS = {
  classic: ['................', '.....kkkkkk.....', '...kkrrrrrrkk...', '..krrrrrrrrrrk..', '..krwwrrrrrrrk..', '.krrwwrrrrrrrrk.', '.krrrrrrrrrrrrk.', '.krrrrrrrrrrrrk.', '.krrrrrrrrrrrRk.', '.krrrrrrrrrrRRk.', '..krrrrrrrrRRk..', '..kRrrrrrRRRRk..', '...kkRRRRRRkk...', '.....kkkkkk.....', '................', '................'],
  midnight: mirror(['........', '......kk', '.....kww', '....kwww', '....kwww', '...kwwww', '...kwwww', '..kwwwww', '..kwwwww', '.kwwwkkk', '.kwwwkkk', '.kwwwkkk', '.kcwwkkk', '..kkkkkk', '........', '........']),
  strawberry: mirror(['.......h', '....khhh', '...khhhh', '..krrhrh', '.krrrrrr', '.krqrrrq', '.krrrrrr', '.krrrqrr', '..krrrrr', '..krqrrq', '...krrrr', '....krrr', '.....krr', '......kk', '........', '........']),
  cottage: mirror(['........', '.....kkk', '...kkrrr', '..krrrww', '.krrrrww', '.krwwrrr', 'krrwwrrr', 'krrrrrrr', 'kRRRRRRR', '.kkkkkkk', '....kccc', '....kccc', '....kccc', '.....kkk', '........', '........']),
  sea: mirror(['........', '......kk', '....kkpp', '...kpppq', '..kPppPq', '..kpPpPq', '.kppPpPq', '.kPppPpq', '.kpPpPpq', '..kpPpPq', '...kPpPq', '....kkPq', '..kpppkq', '...kkkkk', '........', '........']),
};

// Wallpaper, 16 x 16, repeated.
const sq = (a, b) => Array.from({ length: 16 }, (_, y) => Array.from({ length: 16 }, (_, x) => ((x < 8) === (y < 8) ? a : b)).join(''));
const TILES = {
  classic: { colors: { a: '#134a48', b: '#0f3b3a' }, rows: sq('a', 'b') },
  midnight: { colors: { a: '#161c42', b: '#1c2450', s: '#8d97d6', y: '#f7d774' }, rows: ['bbbbbbbbbbbbbbbb', 'baaaaaaabaaaaaaa', 'baaaaaaabaaaaaaa', 'baasaaaabaaaaaaa', 'baaaaaaabaaaaaaa', 'baaaaaaabaaaayaa', 'baaaaaaabaaaaaaa', 'baaaaaaabaaaaaaa', 'bbbbbbbbbbbbbbbb', 'baaaaaaabaaaaaaa', 'baaaaaaabaasaaaa', 'baaaaaaabaaaaaaa', 'baaaasaabaaaaaaa', 'baaaaaaabaaaaaaa', 'baaaaaaabaaaaaaa', 'baaaaaaabaaaaaaa'] },
  strawberry: { colors: { a: '#ffdbe6', b: '#ffcbdb', c: '#ffbdd1' }, rows: Array.from({ length: 16 }, (_, y) => Array.from({ length: 16 }, (_, x) => ((x < 8) && (y < 8) ? 'c' : (x < 8) || (y < 8) ? 'b' : 'a')).join('')) },
  cottage: { colors: { a: '#dfe8c4', b: '#d3dfb2', w: '#ffffff', y: '#f0b93a', g: '#a9c07a' }, rows: ['aaaaaaaabbbbbbbb', 'aaawaaaabbbbbbbb', 'aawywaaabbbbbbbb', 'aaawaaaabbbbbbbb', 'aaagaaaabbbbbbbb', 'aaaggaaabbbbbbbb', 'aaaaaaaabbbbbbbb', 'aaaaaaaabbbbbbbb', 'bbbbbbbbaaaaaaaa', 'bbbbbbbbaaaaaaaa', 'bbbbbbbbaaaaawaa', 'bbbbbbbbaaaawywa', 'bbbbbbbbaaaaawaa', 'bbbbbbbbaaaaagaa', 'bbbbbbbbaaaaggaa', 'bbbbbbbbaaaaaaaa'] },
  sea: { colors: { a: '#0e5a78', b: '#0c4f6b', w: '#2f86a3' }, rows: ['aaaaaaaaaaaaaaaa', 'aaaaaaaaaaaaaaaa', 'aaawwaaaaaaaaaaa', 'aawaawaaaaaaaaaa', 'aawaawaaaaaaaaaa', 'aaawwaaaaaaaaaaa', 'aaaaaaaaaaaaaaaa', 'bbaaaabbbbaaaabb', 'bbbbbbbbbbbbbbbb', 'bbbbbbbbbbbbbbbb', 'bbbbbbbbbbbwbbbb', 'bbbbbbbbbbwbwbbb', 'bbbbbbbbbbbwbbbb', 'bbbbbbbbbbbbbbbb', 'bbbbbbbbbbbbbbbb', 'aabbbbaaaabbbbaa'] },
};

// Trim under the sign, 16 x 8, repeated.
const TRIMS = {
  classic: ['kkkkkkkkkkkkkkkk', 'yyyyyyyyyyyyyyyy', 'yYYyyYYyyYYyyYYy', 'kkkkkkkkkkkkkkkk', '................', '................', '................', '................'],
  midnight: ['kkkkkkkkkkkkkkkk', 'wwwwbbbbwwwwbbbb', 'wwwwbbbbwwwwbbbb', 'wwwwbbbbwwwwbbbb', 'wwwwbbbbwwwwbbbb', 'kwwkkbbkkwwkkbbk', '.kk..kk..kk..kk.', '................'],
  strawberry: ['wwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwww', 'kwwwkwwwwkkwwwwk', '.kwk.kwwk..kwwk.', '..k..kwwk...kk..', '......kk........', '................'],
  cottage: ['kkkkkkkkkkkkkkkk', 'hhhhhhhhhhhhhhhh', 'hhphhhhyhhhwhhhh', 'hpyphhywyhwywhhh', 'khphhkhyhhkwhhkh', '.khk.khhk.khhk.k', '..k...kk...kk...', '................'],
  sea: ['kkkkkkkkkkkkkkkk', 'aaaaaaaaaaaaaaaa', 'aaaawwaaaaaawwaa', 'aaawaawaaaawaawa', 'kaakkkaakaakkkaa', '.kk...kk.kk...kk', '................', '................'],
};

module.exports = { COLORS, POSES: Object.keys(FACES), THEMES: Object.keys(HATS), duck, KNOBS, TILES, TRIMS };
