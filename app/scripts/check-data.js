// Checks the food data and the basket rules. Run: npm test
const fs = require('fs');
const path = require('path');
const ts = require('typescript');
const root = path.join(__dirname, '..');
const load = (file, req) => {
  const js = ts.transpileModule(fs.readFileSync(path.join(root, 'src', file), 'utf8'), { compilerOptions: { module: 'commonjs', target: 'es2022' } }).outputText;
  const m = { exports: {} };
  new Function('exports', 'module', 'require', js)(m.exports, m, req);
  return m.exports;
};
const d = load('data.ts', (p) => path.join(root, 'src', p));
const p = load('plan.ts', () => d);
const c = load('codes.ts', () => d);
const th = load('themes.ts', (q) => path.join(root, 'src', q));
const fail = [];
const need = (ok, why) => { if (!ok) fail.push(why); };

need(new Set(d.ITEMS.map((i) => i.id)).size === d.ITEMS.length, 'duplicate id');
for (const i of [...d.ITEMS]) need(fs.existsSync(i.img), `missing sprite ${i.img}`);

const base = (c) => d.ITEMS.filter((i) => i.cat === c).map((i) => i.id);
const decks = Object.fromEntries(d.DECKS.map((k) => [k.id, d.ITEMS.filter((i) => i.deck === k.id).map((i) => i.id)]));
const bases = base(0).length * base(1).length * base(2).length;
for (const a of base(0)) for (const b of base(1)) for (const c of base(2)) for (const t of Object.values(decks).flat()) {
  const plate = { base: [a, b, c], twists: [t] };
  const text = [d.dishName(plate), d.hintFor(plate), ...d.badges(plate).map((x) => x.text)].join(' ');
  if (/undefined|null|NaN/.test(text)) fail.push(text);
}

// Every mix of eating styles must fill every reel and a basket.
let weeks = 0;
for (let bits = 0; bits < 2 ** d.DIETS.length; bits++) {
  const diets = d.DIETS.filter((_, k) => bits & (1 << k)).map((x) => x.id);
  {
    const r = { diets, skip: [] };
    for (const k of d.DECKS) need(p.twistPool(k.id, r).length, `empty ${k.id} for ${diets}`);
    for (let n = 0; n < 80; n++) {
      weeks++;
      const b = p.newBasket(r, null);
      need(b && b.items.length <= 7 && [0, 1, 2].every((c) => b.items.some((id) => d.BY[id].cat === c)), `bad basket for ${diets}`);
      need(b.items.every((id) => p.fitsDiets(d.BY[id], diets)), `basket breaks ${diets}`);
      const mode = d.MODES[n % d.MODES.length].id;
      const week = p.planDinners(b, r, d.decksOf(mode), [], 5);
      const combos = [0, 1, 2].reduce((m, c) => m * p.basketPool(c, b, r).length, 1);
      need(new Set(week.map((x) => x.plate.base.join())).size === Math.min(5, combos), `repeated dinner, ${combos} combos`);
      need(b.items.every((id) => week.some((x) => x.plate.base.includes(id))), `unused food in ${mode}`);
      need(week.every((x) => x.plate.base.every((id) => b.items.includes(id))), 'food from outside the basket');
      const list = p.shoppingList(b, week);
      need(list.length <= 10, `list of ${list.length}`);
      const kept = { ...b, have: [b.items[0]] };
      need(p.newBasket(r, kept).items.includes(b.items[0]), 'lost a kept item');
      need(!p.shoppingList(kept, week).some((i) => i.id === b.items[0]), 'list has something already at home');
    }
  }
}

// Plate codes: every kind of plate survives the round trip, typos are caught, and published codes never change.
const any = (a) => a[Math.floor(Math.random() * a.length)];
let typos = 0;
let caught = 0;
for (let n = 0; n < 20000; n++) {
  const mode = d.MODES[n % d.MODES.length].id;
  const plate = { base: [any(base(0)), any(base(1)), any(base(2))], twists: d.decksOf(mode).map((k) => any(decks[k])) };
  const code = c.encode(plate);
  const back = c.decode(` ${code.toLowerCase().replace(/-/g, ' ')} `);
  need(back && back.mode === mode && JSON.stringify(back.plate) === JSON.stringify(plate), `code ${code} does not come back`);
  const at = any([0, 1, 2, 4, 5, 6]);
  const other = any('0123456789ABCDEFGHJKMNPQRSTVWXYZ'.replace(code[at], ''));
  typos++;
  if (!c.decode(code.slice(0, at) + other + code.slice(at + 1))) caught++;
}
need(caught / typos > 0.97, `only ${caught} of ${typos} typos caught`);
const golden = [
  ['YSM-FA5', ['rice', 'broccoli', 'chicken'], ['f_lemon']],
  ['4FM-4T3', ['lettuce', 'asparagus', 'turkey'], ['m_latenightsnack']],
  ['7E3-PE7-GF9', ['potato', 'corn', 'tofu'], ['f_miso', 's_kid', 'c_under5']],
];
for (const [code, base, twists] of golden) need(c.encode({ base, twists }) === code, `published code ${code} changed to ${c.encode({ base, twists })}`);

for (const t of th.THEMES) for (const f of [t.tile, t.trim, t.knob, ...Object.values(t.duck), ...Object.values(t.sounds)]) need(fs.existsSync(f), `missing ${f}`);

// Text must stand out from what is behind it in every theme.
const lum = (h) => { const v = [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16) / 255).map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
for (const { id, C } of th.THEMES) {
  const pairs = { page: [C.onBg, C.bg, 4.5], chips: [C.onPanel, C.panel, 4.5], cabinet: [C.onCab, C.cab, 3.9], twists: ['#ffffff', C.mode, 4.5], button: ['#fff2d6', C.main, 4.5], gold: [C.ink, C.gold, 4.5], logo: [C.logo, C.cream, 3], popup: [C.ink, C.paper, 7], warning: ['#a82c2a', C.paper, 4.5] };
  for (const [k, [a, b, min]] of Object.entries(pairs)) need(contrast(a, b) >= min, `${id} ${k}: contrast ${contrast(a, b).toFixed(2)}`);
}
console.log(`codes: 20000 round trips, ${((caught / typos) * 100).toFixed(1)}% of typos caught. ${th.THEMES.length} themes`);

const chaos = bases * d.decksOf('chaos').reduce((n, k) => n * decks[k].length, 1);
console.log(`${bases} bases, decks ${Object.entries(decks).map(([k, v]) => `${k} ${v.length}`).join(', ')}`);
console.log(`chaos mode: ${chaos.toLocaleString('en-US')} plates. ${weeks} weeks tried, ${fail.length} problems`);
if (fail.length) { console.error([...new Set(fail)].slice(0, 12).join('\n')); process.exit(1); }
