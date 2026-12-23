// Pixel art for the goblin and the themes, one letter per pixel. Drawn as is, with its own outlines (k).
const COLORS = {
  k: '#2b1b2e', w: '#fff8ea', c: '#f3dfb0', g: '#86bf4a', G: '#5b8f33', l: '#b4dd74', e: '#f08a8a', m: '#7d1f33', t: '#f2707a',
  r: '#e2453a', R: '#a82c2a', y: '#f7c948', Y: '#c9921c', b: '#3d4f9f', B: '#27336e', p: '#ff9db8', P: '#e0688f', q: '#ffd0de',
  o: '#e59a4d', O: '#a8642c', a: '#4fb7c6', A: '#26808f', n: '#1b2350', h: '#3b8f4d', u: '#8f6bd1',
};

// Left half of the goblin, 12 wide; the right half is its mirror image.
const HEAD = {
  4: '.......kkkkk', 5: '.....kkgllgg', 6: 'kkk.kggggggg', 7: 'kgGkgggggggg',
  12: '..kGgggggggG', 13: '...kkggggggg', 17: '....kGgggggg', 18: '.....kkGgggg', 19: '.......kkkkk',
  20: '......ksssss', 21: '.....kssssss', 22: '....kgkSssss', 23: '....kkkkkkkk',
};
const POSES = {
  // Grumpy, waiting for food.
  idle: { 8: 'kegggkkggggg', 9: 'kegggwkkkggg', 10: '.kegggwwwkgg', 11: '.kegggwkkggg', 14: '....kggggkkk', 15: '....kggkkggg', 16: '....kggwgggg' },
  // Wide-eyed, mouth open.
  spin: { 8: 'kegggkkkkggg', 9: 'keggkwwwwkgg', 10: '.kegkwkkwkgg', 11: '.kegkwkkwkgg', 12: '..kGgkkkkggG', 13: '...kkggggggg', 14: '....kgkkkkkk', 15: '....kgkwmwmm', 16: '....kgkmmttt', 17: '....kGgkkkkk' },
  // Fed and happy.
  win: { 8: 'kegggggggggg', 9: 'kegggkkkgggg', 10: '.kegkgggkggg', 11: '.kegggggggggg', 13: '...ktteggggg', 14: '....kgkkkkkk', 15: '....kgkwwmmm', 16: '....kGgkmttt', 17: '....kGggkkkk' },
};
const HATS = {
  classic: { 0: '.......kkkkk', 1: '.....kkwwwww', 2: '.....kwwwwww', 3: '......kwwcww', 4: '......kwwcww', 5: '......kkkkkk' },
  midnight: { 1: '.......kkkkk', 2: '......kbbbbb', 3: '.....kbbbbyy', 4: '.....kbbbbyy', 5: '....kyyyyyyy', 6: 'kkk.kkkkkkkk' },
  strawberry: { 0: '...........h', 1: '......kkkhhh', 2: '.....krrhhrh', 3: '....krrrrrrr', 4: '....krqrrrqr', 5: '....krrrqrrr', 6: 'kkk.kkkkkkkk' },
  cottage: { 0: '......kkkkkk', 1: '....kkrrrrww', 2: '...krrrrrrww', 3: '..krrwwrrrrr', 4: '..krrwwrrrrr', 5: '..kRRRRRRRRR', 6: 'kkkkkkkkkkkk' },
  sea: { 0: '..........kp', 1: '.....k..kkpp', 2: '....kpk.kppq', 3: '....kppkpppq', 4: '....kPpppPpp', 5: '....kyyyyyyy', 6: 'kkk.kkkkkkkk' },
};
const SHIRTS = { classic: ['w', 'c'], midnight: ['b', 'B'], strawberry: ['p', 'P'], cottage: ['h', 'G'], sea: ['a', 'A'] };

function goblin(theme, pose) {
  const [s, S] = SHIRTS[theme];
  const rows = [];
  for (let y = 0; y < 24; y++) {
    const face = POSES[pose][y] ?? HEAD[y] ?? '............';
    const hat = HATS[theme][y] ?? '............';
    const half = [...face.slice(0, 12)].map((c, x) => (hat[x] !== '.' ? hat[x] : c === 's' ? s : c === 'S' ? S : c)).join('');
    rows.push(half + [...half].reverse().join(''));
  }
  return rows;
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

module.exports = { COLORS, POSES: Object.keys(POSES), THEMES: Object.keys(HATS), goblin, KNOBS, TILES, TRIMS };
