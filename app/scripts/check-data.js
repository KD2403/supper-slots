// Checks the food data against the asset files. Run: npm test
const fs = require('fs');
const path = require('path');
const ts = require('typescript');
const root = path.join(__dirname, '..');
const js = ts.transpileModule(fs.readFileSync(path.join(root, 'src/data.ts'), 'utf8'), { compilerOptions: { module: 'commonjs', target: 'es2022' } }).outputText;
const m = { exports: {} };
new Function('exports', 'module', 'require', js)(m.exports, m, (p) => path.join(root, 'src', p));
const d = m.exports;
const fail = [];
for (const i of [...d.ITEMS, { id: 'lock', img: d.LOCK_IMG }]) if (!fs.existsSync(i.img)) fail.push(`missing sprite ${i.img}`);
const cat = (c) => d.ITEMS.filter((i) => i.cat === c).map((i) => i.id);
let plates = 0;
for (const a of cat(0)) for (const b of cat(1)) for (const c of cat(2)) for (const f of cat(3)) {
  plates++;
  const text = [d.dishName([a, b, c, f]), ...d.stepsFor([a, b, c, f])].join(' ');
  if (/undefined|null|NaN/.test(text)) fail.push(text);
}
// Every mix of eating styles must leave something on every reel, in the free version too.
let mixes = 0;
for (let bits = 0; bits < 2 ** d.DIETS.length; bits++) {
  const diets = d.DIETS.filter((_, k) => bits & (1 << k)).map((x) => x.id);
  for (const pro of [false, true]) for (let c = 0; c < 4; c++) {
    mixes++;
    if (!d.pool(c, { diets, skip: [], pro }).length) fail.push(`empty reel ${c} for ${diets} pro=${pro}`);
  }
}
console.log(`${plates} plates, ${mixes} reel and diet mixes, ${fail.length} problems`);
if (fail.length) { console.error(fail.slice(0, 10).join('\n')); process.exit(1); }
