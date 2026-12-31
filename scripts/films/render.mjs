// Optional offline production only. No browser or encoder runs in a SpringBok build.
import { createRequire } from 'node:module';
import { spawn, execFileSync } from 'node:child_process';
import { readFile, mkdir, stat } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { once } from 'node:events';
import { lines } from './lines.mjs';

const [, , playwright, source, output, filter = ''] = process.argv;
if (!output) throw Error('Expected Playwright module, original MP4 folder, output folder and optional ID regex');
const { chromium } = createRequire(import.meta.url)(resolve(playwright));
const dir = fileURLToPath(new URL('.', import.meta.url));
const samples = ['table','before','after','original','erased','refilled','studio','tutorial','report','simple','long'];
const pngs = Object.fromEntries(await Promise.all(samples.map(async id => [id,
  'data:image/png;base64,' + await readFile(join(dir,'../../assets/sample-' + id + '.png'), 'base64')])));
await mkdir(output, { recursive: true });
const queue = Object.keys(lines).filter(id => new RegExp(filter).test(id));
const browser = await chromium.launch({ channel: 'chrome', headless: true });
async function encode(page, id, lang) {
  const name = 'film-' + id + '-' + lang + '.mp4';
  const native = id.startsWith('clip-');
  const input = join(source, 'demo-' + id.slice(5) + '.mp4');
  const seconds = native && Number(execFileSync('ffprobe', ['-v','error','-show_entries','format=duration','-of','csv=p=0',input]));
  const frames = await page.evaluate(({id, lang, captions, native}) => {
    const canvas = document.createElement('canvas');
    canvas.width = 960;
    canvas.height = native ? 96 : 576;
    const c = canvas.getContext('2d', { alpha:false });
    const frames = [], seen = new Map();
    for (let n = 0; n < 120; n += native ? 40 : 1) {
      const step = Math.floor(n / 40);
      c.save();
      if (!native) {
        drawScene(c, id, n / 10, lang === 'en', shots);
        c.translate(0, 480);
      }
      c.fillStyle = '#0d4438'; c.fillRect(0,0,960,96);
      c.fillStyle = '#b3f2c6'; c.beginPath(); c.roundRect(26,22,58,52,14); c.fill();
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = 'bold 32px Segoe UI'; c.fillStyle = '#0d4438'; c.fillText('0'+(step+1),55,47);
      c.fillStyle = '#ffffff'; c.font = '600 38px Segoe UI, Microsoft YaHei';
      const caption = captions[step];
      if (!caption || c.measureText(caption).width > 970) throw Error(id + ': ' + caption);
      c.fillText(caption,520,47,812); c.restore();
      const data = canvas.toDataURL().split(',')[1];
      if (!seen.has(data)) seen.set(data,n);
      frames.push(seen.get(data) === n ? data : seen.get(data));
      if (native) for(let i=1;i<40;i++) frames.push(n);
    }
    return frames;
  }, {id, lang, native, captions:lines[id][Number(lang === 'en')].split('|')});
  const extra = native ? ['-i',input,'-filter_complex',
    '[1:v]setpts=PTS*' + (12 / seconds) + ',fps=10,scale=960:480:force_original_aspect_ratio=decrease,pad=960:480:(ow-iw)/2:(oh-ih)/2:color=0xf6f6f6,setsar=1[clip];[clip][0:v]vstack'] : [];
  const out = join(output, name);
  const child = spawn('ffmpeg', ['-hide_banner','-loglevel','error','-y','-threads','2','-f','image2pipe','-framerate','10','-c:v','png','-i','pipe:0',...extra,
    '-an','-frames:v','120','-c:v','libx264','-threads','2','-pix_fmt','yuv420p','-preset','slow','-crf',native ? '30' : '31','-g','150','-sc_threshold','0',
    '-metadata:s:v:0','language=' + (lang === 'en' ? 'eng' : 'zho'),'-movflags','+faststart',out],{stdio:['pipe','ignore','inherit'], windowsHide:true});
  const done = once(child,'close');
  for(const [i, data] of frames.entries()) {
    const bytes = frames[i] = typeof data === 'number' ? frames[data] : Buffer.from(data,'base64');
    if (!child.stdin.write(bytes)) await once(child.stdin,'drain');
  }
  child.stdin.end();
  if ((await done)[0] !== 0) throw Error(name);
  console.log(name, (await stat(out)).size);
}
async function worker() {
  const page = await browser.newPage();
  if (queue.some(id => !id.startsWith('clip-'))) await page.addScriptTag({ path: join(dir, 'scenes.js') });
  await page.evaluate(async images => {
    window.shots = {};
    for (const [key, src] of Object.entries(images)) {
      const img = shots[key] = new Image(); img.src = src; await img.decode();
    }
  }, pngs);
  while (queue.length) {
    const id = queue.shift();
    for (const lang of ['zh','en']) await encode(page, id, lang);
  }
}
try { await Promise.all([worker(),worker(),worker()]); } finally { await browser.close(); }

// A short, language-specific overview of the same five operations, not a second recording.
const cuts = ['region','clip-review','ocr','shake','studio'];
if (cuts.some(id => new RegExp(filter).test(id))) for (const lang of ['zh','en']) {
  const list = cuts.map(id => 'file file:film-' + id + '-' + lang + '.mp4').join('\n');
  execFileSync('ffmpeg', ['-loglevel','error','-y','-protocol_whitelist','file,pipe','-f','concat','-safe','0','-i','pipe:0',
    '-c','copy','-movflags','+faststart','tour-' + lang + '.mp4'], { input: list, cwd: output, windowsHide:true });
}
