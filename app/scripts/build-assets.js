// Renders the placeholder sprites, icons and sounds from the web prototype (../index.html).
// Run: node scripts/build-assets.js   (needs Playwright with Chromium)
// Final art: replace the PNGs in assets/sprites with files of the same names.
// Files that already exist are left alone. Add --force to redraw everything.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
let made = 0;
const out = (p, b64) => {
  const f = path.join(root, 'assets', p);
  if (fs.existsSync(f) && !process.argv.includes('--force')) return;
  made++;
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, Buffer.from(b64, 'base64'));
};


// Sprites the prototype never had. Same 14-wide grids and palette letters as index.html.
const EXTRA = {
  deck_style: ['......kk......','...wwwwwwww...','..wwwwwwwwww..','.wwwwwwwwwwww.','.wwwwwwwwwwww.','..wwwwwwwwww..','...wwwwwwww...','...wcwcwcww...','...wcwcwcww...','...wwwwwwww...','...nnnnnnnn...'],
  deck_challenge: ['..nn......nn..','.nnn.nnnn.nnn.','.nn.rrrrrr.nn.','...rrwwwwrr...','..rrwwwKwwrr..','..rwwwwKwwwr..','..rwwwwKKKwr..','..rwwwwwwwwr..','..rrwwwwwwrr..','...rrwwwwrr...','...RrrrrrrR...','..RR......RR..'],
  deck_secret: ['..............','..uuuuuuuuuu..','.uuuyyyyyyuuu.','.uuyyuuuuyyuu.','.uuuuuuuuyyuu.','.uuuuuuyyyuuu.','.uuuuuyyuuuuu.','.uuuuuuuuuuuu.','.uuuuuyyuuuuu.','.UUUUUyyUUUUU.','..UUUUUUUUUU..'],
  deck_mood: ['....yyyyyy....','..yyyyyyyyyy..','.yyyyyyyyyyyy.','.yyKKyyyyKKyy.','yyyKKyyyyKKyyy','yyyyyyyyyyyyyy','yypyyyyyyyypyy','.yyyKyyyyKyyy.','.yyyyKKKKyyyy.','..yyyyyyyyyy..','....YYYYYY....'],
};

// Drawn pixel for pixel on 16 x 16, with their own outline (k), so the sound waves stay thin.
const RAW_COLORS = { k: '#2b1b2e', w: '#fff6e8', c: '#f3dfb0', r: '#e2453a', R: '#a82c2a' };
const SPEAKER = ['................', '.......kk', '......kwk', '.....kwwk', '.kkkkwwwk', 'krrkwwwwk', 'krrkwwwwk', 'krrkwwwwk', 'krrkwwwwk', 'kRRkwwwck', '.kkkkwwck', '.....kwck', '......kck', '.......kk', '................', '................'];
const speaker = (right) => SPEAKER.map((row, y) => row.padEnd(9, '.').slice(0, 9) + (right[y] ?? '.......'));
const RAW = {
  sound_on: speaker({ 2: '...k...', 3: '....k..', 4: '.k...k.', 5: '..k..k.', 6: '..k...k', 7: '..k...k', 8: '..k...k', 9: '..k..k.', 10: '.k...k.', 11: '....k..', 12: '...k...' }),
  sound_off: speaker({ 5: '.rr..rr', 6: '..rrrr.', 7: '...rr..', 8: '...rr..', 9: '..rrrr.', 10: '.rr..rr' }),
};

const HOOK = `
window.X={ING,draw,HOW,VEGMIN,LOCK,async render(kind){
  const spec={spin:[6,[2.4,3.5,4.7,6]],respin:[3,[3]],win:[1.2],pull:[.3],blip:[.12],chaos:[6.6,[2,2.9,3.8,4.7,5.6,6.6]]}[kind];
  const len=spec[0]+(spec[1]?.35:.1),off=new OfflineAudioContext(1,Math.ceil(44100*len),44100);
  off.resume=()=>Promise.resolve();
  let shift=0;const real=tone;tone=(f,d,ty,v,w=0,de)=>real(f,d,ty,v,w+shift,de);
  const wasMuted=st.muted;st.muted=false;ac=off;noiseBuf=null;
  if(kind==='win')sWin();else if(kind==='pull')sPull();else if(kind==='blip')tone(660,.06);
  else{
    const g=off.createGain();g.gain.value=.9;g.connect(off.destination);
    mus={out:g,step:0,next:.02,tempo:152,trans:0,roll:false,rollV:.02};
    const stops=[...spec[1]];
    while(mus.next<spec[0]){
      while(stops.length>1&&mus.next>=stops[0]){stops.shift();musicReelStopped(stops.length)}
      playStep(mus.step,mus.next);mus.next+=60/mus.tempo/4;mus.step=(mus.step+1)%32;
    }
    g.gain.setValueAtTime(.9,spec[0]);g.gain.linearRampToValueAtTime(0,spec[0]+.15);
    mus=null;spec[1].forEach((t,k)=>{shift=t;sStop(k)});
  }
  const d=(await off.startRendering()).getChannelData(0);tone=real;ac=null;noiseBuf=null;st.muted=wasMuted;
  return Array.from(d);
}};
`;

const wav = (samples, gain) => {
  const b = Buffer.alloc(44 + samples.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + samples.length * 2, 4); b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(44100, 24);
  b.writeUInt32LE(88200, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
  b.write('data', 36); b.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((s, i) => b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s * gain)) * 32767), 44 + i * 2));
  return b.toString('base64');
};

(async () => {
  let html = fs.readFileSync(path.join(root, '..', 'index.html'), 'utf8');
  const mark = '\nrenderAll();\nfor(let k=0;k<4;k++)';
  if (html.split(mark).length !== 2) throw new Error('prototype changed: hook point not found');
  html = html.replace(mark, HOOK + mark);
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.on('pageerror', (e) => { throw e; });
  await page.setContent(html, { waitUntil: 'domcontentloaded' });

  const pics = await page.evaluate(async ({ extra, raw, colors }) => {
    const load = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = src; });
    const make = (w, h, fn) => {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const x = c.getContext('2d'); x.imageSmoothingEnabled = false; fn(x);
      return c.toDataURL().split(',')[1];
    };
    const res = {};
    const im = {};
    for (const i of [...X.ING, { id: 'lock', img: X.LOCK }, ...Object.entries(extra).map(([id, rows]) => ({ id, img: X.draw(rows) }))]) {
      im[i.id] = await load(i.img);
      res[`sprites/${i.id}.png`] = make(256, 256, (x) => x.drawImage(im[i.id], 0, 0, 256, 256));
    }
    for (const [id, rows] of Object.entries(raw))
      res[`sprites/${id}.png`] = make(256, 256, (x) => rows.forEach((row, py) => [...row].forEach((c, px) => {
        if (colors[c]) { x.fillStyle = colors[c]; x.fillRect(px * 16, py * 16, 16, 16); }
      })));
    for (const [suffix, k] of [['', 1], ['@2x', 2], ['@3x', 3]])
      res[`tile${suffix}.png`] = make(32 * k, 32 * k, (x) => {
        x.fillStyle = '#0f3b3a'; x.fillRect(0, 0, 32 * k, 32 * k);
        x.fillStyle = '#134a48'; x.fillRect(0, 0, 16 * k, 16 * k); x.fillRect(16 * k, 16 * k, 16 * k, 16 * k);
      });
    // Icon: one reel window with the shrimp on the payline.
    const machine = (x, s) => {
      const r = (X, Y, w, h, c) => { x.fillStyle = c; x.fillRect(X * s, Y * s, w * s, h * s); };
      r(4, 4, 24, 24, '#2b1b2e'); r(6, 6, 20, 20, '#fff2d6'); r(6, 6, 20, 2, '#cdbb94'); r(6, 24, 20, 2, '#cdbb94');
      x.drawImage(im.shrimp, 7 * s, 7 * s, 18 * s, 18 * s);
    };
    res['icon.png'] = make(1024, 1024, (x) => {
      x.fillStyle = '#e2453a'; x.fillRect(0, 0, 1024, 1024);
      x.fillStyle = '#f7c948'; for (let i = 0; i < 6; i++) { x.fillRect((3 + i * 5) * 32, 32, 32, 32); x.fillRect((3 + i * 5) * 32, 30 * 32, 32, 32); }
      machine(x, 32);
    });
    res['adaptive.png'] = make(1024, 1024, (x) => { x.translate(192, 192); machine(x, 20); });
    res['splash.png'] = make(1024, 1024, (x) => machine(x, 32));
    res['favicon.png'] = make(64, 64, (x) => { x.fillStyle = '#e2453a'; x.fillRect(0, 0, 64, 64); machine(x, 2); });
    return res;
  }, { extra: EXTRA, raw: RAW, colors: RAW_COLORS });
  for (const [p, b] of Object.entries(pics)) out(p, b);

  const sounds = {};
  for (const k of ['spin', 'respin', 'chaos', 'win', 'pull', 'blip']) sounds[k] = await page.evaluate((x) => X.render(x), k);
  const peak = Math.max(...Object.values(sounds).map((s) => s.reduce((m, v) => Math.max(m, Math.abs(v)), 0)));
  for (const [k, s] of Object.entries(sounds)) out(`sounds/${k}.wav`, wav(s, 0.85 / peak));

  await browser.close();
  console.log(made, 'files written, peak', peak.toFixed(2));
})();
