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
const fail = [];
const need = (ok, why) => { if (!ok) fail.push(why); };

need(new Set(d.ITEMS.map((i) => i.id)).size === d.ITEMS.length, 'duplicate id');
for (const i of [...d.ITEMS, { img: d.LOCK_IMG }]) need(fs.existsSync(i.img), `missing sprite ${i.img}`);

const base = (c) => d.ITEMS.filter((i) => i.cat === c).map((i) => i.id);
const decks = Object.fromEntries(d.DECKS.map((k) => [k.id, d.ITEMS.filter((i) => i.deck === k.id).map((i) => i.id)]));
const bases = base(0).length * base(1).length * base(2).length;
for (const a of base(0)) for (const b of base(1)) for (const c of base(2)) for (const t of Object.values(decks).flat()) {
  const plate = { base: [a, b, c], twists: [t] };
  const text = [d.dishName(plate), d.hintFor(plate), ...d.badges(plate).map((x) => x.text)].join(' ');
  if (/undefined|null|NaN/.test(text)) fail.push(text);
}

// Every mix of eating styles must fill every reel and a basket, in the free version too.
let weeks = 0;
for (let bits = 0; bits < 2 ** d.DIETS.length; bits++) {
  const diets = d.DIETS.filter((_, k) => bits & (1 << k)).map((x) => x.id);
  for (const pro of [false, true]) {
    const r = { diets, skip: [], pro };
    for (const k of d.DECKS) need(p.twistPool(k.id, r).length, `empty ${k.id} for ${diets}`);
    for (let n = 0; n < 40; n++) {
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
const chaos = bases * d.decksOf('chaos').reduce((n, k) => n * decks[k].length, 1);
console.log(`${bases} bases, decks ${Object.entries(decks).map(([k, v]) => `${k} ${v.length}`).join(', ')}`);
console.log(`chaos mode: ${chaos.toLocaleString('en-US')} plates. ${weeks} weeks tried, ${fail.length} problems`);
if (fail.length) { console.error([...new Set(fail)].slice(0, 12).join('\n')); process.exit(1); }
