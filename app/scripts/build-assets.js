// Renders the placeholder sprites, icons and sounds from the web prototype (../index.html).
// Run: node scripts/build-assets.js   (needs Playwright with Chromium)
// Final art: replace the PNGs in assets/sprites with files of the same names.
// Files that already exist are left alone. Add --force to redraw everything.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const ART = require('./art');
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
},async renderTheme(kind,id){
  const g=SONGS[id],times={spin:[2.4,3.5,4.7,6],respin:[3],chaos:[2,2.9,3.8,4.7,5.6,6.6]}[kind];
  const len=times?times[times.length-1]+.45:1.6,off=new OfflineAudioContext(1,Math.ceil(22050*len),22050);
  ac=off;noiseBuf=null;const out=off.createGain();out.connect(off.destination);
  if(!times)g.win(out);
  else{
    const end=times[times.length-1],music=off.createGain();music.connect(out);
    let step=0,t=.02,tempo=g.tempo,tr=0,stops=[...times],roll=.012;
    while(t<end){
      while(stops.length>1&&t>=stops[0]){stops.shift();tr+=g.up;tempo+=g.faster}
      const sx=60/tempo/4,s=step%g.M.length;
      if(g.M[s])g.lead(g.M[s]+tr,t,sx,music);
      if(g.B[s])note(g.B[s]+tr,t,sx*2.2,'triangle',.13,music);
      g.beat(s,t,sx,music,tr);
      if(stops.length===1&&times.length>1){roll=Math.min(.09,roll+.0022);noise(t,.05,roll,music,2500);noise(t+sx/2,.05,roll*.8,music,2500)}
      t+=sx;step++;
    }
    music.gain.setValueAtTime(1,end);music.gain.linearRampToValueAtTime(0,end+.15);
    times.forEach((x,k)=>g.stop(x,k,out));
  }
  const d=(await off.startRendering()).getChannelData(0);ac=null;noiseBuf=null;return Array.from(d);
}};
const kick=(t,o,v=.24)=>note(38,t,.13,'sine',v,o,-14);
const SONGS={
  // Slow, mellow, a little sleepy: warm keys over a lazy beat.
  midnight:{tempo:106,up:1,faster:8,
    M:[69,0,0,72,0,76,0,74, 0,72,0,69,0,0,67,0, 65,0,0,69,0,72,0,76, 0,74,0,72,0,71,0,0],
    B:[45,0,0,0,0,0,45,0, 52,0,0,0,0,0,0,0, 41,0,0,0,0,0,41,0, 43,0,0,0,0,0,47,0],
    lead(m,t,x,o){note(m,t,x*3.4,'triangle',.11,o);note(m+12,t,x*1.5,'sine',.025,o)},
    beat(s,t,x,o,tr){if([0,10,16,26].includes(s))kick(t,o);if(s%16===8)noise(t,.12,.09,o,1400);if(s%2===0)noise(t+(s%4?x*.3:0),.035,.03,o,6000);
      if(s%16===0)(s?[53,57,60,64]:[57,60,64,67]).forEach(n=>note(n+tr,t,x*13,'sine',.028,o));if(Math.random()<.3)noise(t+Math.random()*x,.008,.03,o,3000)},
    stop(t,k,o){note(88+k*2,t,.09,'square',.05,o);noise(t,.05,.09,o,900)},
    win(o){[72,76,79,83].forEach((n,i)=>note(n,.02+i*.13,.5,'triangle',.11,o));[60,64,67,71].forEach(n=>note(n,.56,.9,'sine',.05,o))}},
  // A music-box waltz.
  strawberry:{tempo:150,up:2,faster:12,
    M:[77,0,81,0,84,0, 82,0,81,0,79,0, 77,0,79,0,81,0, 84,0,0,89,0,0],
    B:[53,0,0,0,0,0, 58,0,0,0,0,0, 50,0,0,0,0,0, 48,0,0,0,0,0],
    lead(m,t,x,o){note(m,t,x*3.5,'sine',.13,o);note(m+12,t,x*1.8,'sine',.045,o);note(m+19,t,x*.8,'sine',.02,o)},
    beat(s,t,x,o,tr){if(s%6===2||s%6===4){const c={0:[65,69],1:[65,70],2:[62,69],3:[64,70]}[Math.floor(s/6)];c.forEach(n=>note(n+tr,t,x*1.4,'triangle',.045,o))}
      if(s%6===0)kick(t,o,.13);if(s%2===0)noise(t,.025,.022,o,7000);if(s===21)note(96+tr,t,x*3,'sine',.04,o)},
    stop(t,k,o){note(62+k*3,t,.09,'sine',.2,o,14);note(89+k,t+.06,.12,'sine',.05,o)},
    win(o){[77,81,84,89,84,89,93].forEach((n,i)=>{note(n,.02+i*.1,.45,'sine',.12,o);note(n+12,.02+i*.1,.2,'sine',.04,o)})}},
  // A plucky village jig.
  cottage:{tempo:158,up:2,faster:12,
    M:[74,76,78,81,78,76, 74,0,78,76,74,71, 69,71,74,76,74,76, 78,0,76,74,0,69],
    B:[50,0,0,57,0,0, 55,0,0,50,0,0, 57,0,0,52,0,0, 50,0,0,57,0,0],
    lead(m,t,x,o){note(m,t,x*2,'triangle',.13,o);note(m,t,x*.5,'square',.018,o)},
    beat(s,t,x,o,tr){if(s%6===0)kick(t,o,.2);if(s%6===3)note(76,t,.04,'triangle',.12,o);noise(t,.03,s%3===0?.045:.018,o,6500);
      if(s%3===2)note([62,66][s%2]+tr,t,x,'triangle',.04,o)},
    stop(t,k,o){note(60+k*3,t,.07,'triangle',.24,o,-7);note(72+k*3,t+.05,.06,'triangle',.12,o,-5)},
    win(o){[74,78,81,86,83,86,90].forEach((n,i)=>note(n,.02+i*.09,.3,'triangle',.15,o));[62,66,69].forEach(n=>note(n,.62,.7,'triangle',.06,o))}},
  // Steel drums and bubbles.
  sea:{tempo:128,up:2,faster:11,
    M:[72,0,0,76,0,0,79,0, 81,0,79,0,76,0,0,0, 77,0,0,81,0,0,84,0, 83,0,79,0,74,0,0,0],
    B:[48,0,0,48,0,0,55,0, 45,0,0,45,0,0,52,0, 41,0,0,41,0,0,48,0, 43,0,0,43,0,0,50,0],
    lead(m,t,x,o){note(m,t,x*2.6,'sine',.13,o);note(m+12,t,x*1.1,'triangle',.035,o);note(m+24,t,x*.4,'sine',.02,o)},
    beat(s,t,x,o){if(s%8===0)kick(t,o,.2);if(s%8===3||s%8===6)noise(t,.05,.05,o,3000);if(s%2)noise(t,.03,.03,o,7000);
      if(s%4===2&&Math.random()<.7)note(66+Math.random()*16,t,.08,'sine',.07,o,12)},
    stop(t,k,o){note(48+k*3,t,.13,'sine',.26,o,16);note(62+k*3,t+.1,.08,'sine',.1,o,12)},
    win(o){[72,76,79,84,88,84,91].forEach((n,i)=>{note(n,.02+i*.1,.4,'sine',.13,o);if(i%2)note(n-5,.06+i*.1,.08,'sine',.08,o,14)})}},
};
`;

const wav = (samples, gain, rate = 44100) => {
  const b = Buffer.alloc(44 + samples.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + samples.length * 2, 4); b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(rate, 24);
  b.writeUInt32LE(rate * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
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

  const pics = await page.evaluate(async ({ extra, raw, colors, art }) => {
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
    // Themes: goblin faces, wallpaper, trim and lever knobs.
    const paint = (x, rows, colors, k, X = 0, Y = 0) => rows.forEach((row, j) => [...row].forEach((c, i) => {
      if (colors[c]) { x.fillStyle = colors[c]; x.fillRect(X + i * k, Y + j * k, k, k); }
    }));
    for (const t of art.themes) {
      for (const [pose, rows] of Object.entries(t.goblin)) res[`themes/${t.id}/goblin_${pose}.png`] = make(384, 384, (x) => paint(x, rows, art.colors, 16));
      res[`themes/${t.id}/knob.png`] = make(256, 256, (x) => paint(x, t.knob, art.colors, 16));
      for (const [suffix, k] of [['', 1], ['@2x', 2], ['@3x', 3]]) {
        res[`themes/${t.id}/tile${suffix}.png`] = make(32 * k, 32 * k, (x) => paint(x, t.tile.rows, t.tile.colors, 2 * k));
        res[`themes/${t.id}/trim${suffix}.png`] = make(32 * k, 16 * k, (x) => paint(x, t.trim, art.colors, 2 * k));
      }
    }
    const face = art.themes[0].goblin.win;
    res['icon.png'] = make(1024, 1024, (x) => {
      x.fillStyle = '#f7c948'; x.fillRect(0, 0, 1024, 1024);
      x.fillStyle = '#ffdb70'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) x.fillRect(i * 128, j * 128, 128, 128);
      paint(x, face, art.colors, 38, 56, 80);
    });
    res['adaptive.png'] = make(1024, 1024, (x) => paint(x, face, art.colors, 24, 224, 212));
    res['splash.png'] = make(1024, 1024, (x) => paint(x, art.themes[0].goblin.idle, art.colors, 40, 32, 32));
    res['favicon.png'] = make(64, 64, (x) => paint(x, face, art.colors, 2, 8, 8));
    return res;
  }, { extra: EXTRA, raw: RAW, colors: RAW_COLORS, art: {
    colors: ART.COLORS,
    themes: ART.THEMES.map((id) => ({ id, goblin: Object.fromEntries(ART.POSES.map((q) => [q, ART.goblin(id, q)])), knob: ART.KNOBS[id], tile: ART.TILES[id], trim: ART.TRIMS[id] })),
  } });
  for (const [p, b] of Object.entries(pics)) out(p, b);

  const sounds = {};
  for (const k of ['spin', 'respin', 'chaos', 'win', 'pull', 'blip']) sounds[k] = await page.evaluate((x) => X.render(x), k);
  const peak = Math.max(...Object.values(sounds).map((s) => s.reduce((m, v) => Math.max(m, Math.abs(v)), 0)));
  for (const [k, s] of Object.entries(sounds)) out(`sounds/${k}.wav`, wav(s, 0.85 / peak));

  for (const id of ART.THEMES.filter((t) => t !== 'classic')) {
    const set = {};
    for (const k of ['spin', 'respin', 'chaos', 'win']) set[k] = await page.evaluate(([a, b]) => X.renderTheme(a, b), [k, id]);
    for (const [k, v] of Object.entries(set)) out(`sounds/${id}/${k}.wav`, wav(v, (k === 'win' ? 0.4 : 0.85) / v.reduce((m, x) => Math.max(m, Math.abs(x)), 0), 22050));
  }
  await browser.close();
  console.log(made, 'files written, peak', peak.toFixed(2));
})();
