// Replays recorded games through the page's own renderer and cuts the segments into one video.
// Usage: node render.mjs <recording.json> <segments.json> <out> [--scale N] [--frames DIR]
// <out> is a path without extension, e.g. public/space-impact/videos/gameplay
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { GAME_HTML, chrome } from './common.mjs';

const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf(name); if (i < 0) return def; const v = args[i + 1]; args.splice(i, 2); return v; };
const scale = +opt('--scale', '5');
const keep = opt('--frames', null);
const [recFile, segFile, out] = args;
if (!out) { console.error('usage: node render.mjs <recording.json> <segments.json> <out> [--scale N] [--frames DIR]'); process.exit(1); }

const rec = JSON.parse(fs.readFileSync(recFile, 'utf8'));
const segs = JSON.parse(fs.readFileSync(segFile, 'utf8'));
for (const [gi, a, b] of segs) {
  const n = rec.games[gi]?.inputs.length;
  if (n == null || a < 1 || b < a || b > n) throw new Error(`bad segment [${gi}, ${a}, ${b}]: game ${gi} has ${n ?? 'no'} ticks`);
}
const framesDir = keep || fs.mkdtempSync(path.join(os.tmpdir(), 'si-frames-'));

// the page's own loop is kept from running; frames are drawn here, 3 per 10 Hz tick for 30 fps
const page = await chrome({ init: 'window.requestAnimationFrame = () => 0;' });
await page.open(pathToFileURL(GAME_HTML).href);
const MARGIN = 2 * scale;
const size = await page.ev(`(() => {
  fit.disconnect(); layout(${320 * scale}, ${240 * scale}); lcd = true; title = false; paused = false;
  window.__games = ${JSON.stringify(rec.games)}; window.__in = null; window.__i = 0;
  window.__adv = n => { for (let k = 0; k < n && __i < __in.length; k++) { const [h, e] = __in[__i++]; tick(g, h, e); } };
  window.__crop = document.createElement('canvas');
  __crop.width = img.width + ${2 * MARGIN}; __crop.height = img.height + ${2 * MARGIN};
  window.__cx = __crop.getContext('2d');
  window.__shot = () => {
    __cx.drawImage(cv, ix - ${MARGIN}, iy - ${MARGIN}, __crop.width, __crop.height, 0, 0, __crop.width, __crop.height);
    return __crop.toDataURL('image/png').slice(22);
  };
  return [__crop.width, __crop.height];
})()`);
console.log(`frames ${size[0]}x${size[1]}`);

const DT = 100 / 3, WARMUP = 4;
for (const [n, [gi, a, b]] of segs.entries()) {
  const dir = path.join(framesDir, `seg${String(n).padStart(2, '0')}`);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  // replayed from the game's start state, so the segment begins exactly as it was played
  const pre = Math.max(0, a - 1 - WARMUP);
  await page.ev(`__in = __games[${gi}].inputs; g = JSON.parse(JSON.stringify(__games[${gi}].start)); __i = 0; lum.fill(0); __adv(${pre}); 0`);
  // a few ticks drawn but not kept, so the LCD smear has settled on the first frame
  for (let t = pre + 1; t < a; t++) await page.ev(`__adv(1); for (let f = 0; f < 3; f++) { draw(${DT}); present(); } 0`);
  let f = 0;
  for (let t = a; t <= b; t++) {
    await page.ev('__adv(1); 0');
    for (let k = 0; k < 3; k++) {
      const png = await page.ev(`draw(${DT}); present(); __shot()`);
      fs.writeFileSync(path.join(dir, `${String(f++).padStart(5, '0')}.png`), Buffer.from(png, 'base64'));
    }
  }
  console.log(`segment ${n}: game ${gi}, ticks ${a}-${b}, ${f} frames`);
}
await page.close();

const run = (cmd, argv) => { const r = spawnSync(cmd, argv, { stdio: ['ignore', 'ignore', 'inherit'], env: { ...process.env, SVT_LOG: '1' } }); if (r.status !== 0) throw new Error(`${cmd} failed`); };
const segDirs = segs.map((_, n) => path.join(framesDir, `seg${String(n).padStart(2, '0')}`));

// segments joined with a 5-frame fade out and in, into a lossless master
const master = path.join(framesDir, 'master.mkv');
const inputs = segDirs.flatMap(d => ['-framerate', '30', '-i', path.join(d, '%05d.png')]);
const chains = segDirs.map((d, i) => {
  const n = fs.readdirSync(d).length;
  return `[${i}:v]fade=in:0:5,fade=out:${n - 5}:5,format=yuv444p[v${i}]`;
});
const filter = chains.join(';') + ';' + segDirs.map((_, i) => `[v${i}]`).join('') + `concat=n=${segDirs.length}:v=1:a=0[out]`;
run('ffmpeg', ['-y', '-loglevel', 'error', ...inputs, '-filter_complex', filter, '-map', '[out]', '-c:v', 'libx264', '-qp', '0', '-preset', 'veryfast', master]);

// the site's settings for screen recordings: a muted x264 mp4, and an AVIF sibling at CRF 45, 30 fps
const mp4 = `${out}.mp4`;
const avif = path.join(path.dirname(out), 'avif', `${path.basename(out)}.avif`);
fs.mkdirSync(path.dirname(avif), { recursive: true });
run('ffmpeg', ['-y', '-loglevel', 'error', '-i', master, '-an', '-map_metadata', '-1', '-vf', 'format=yuv420p',
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '28', '-profile:v', 'high', '-tag:v', 'avc1', '-movflags', '+faststart', mp4]);
run('ffmpeg', ['-y', '-loglevel', 'error', '-i', master, '-an', '-map_metadata', '-1', '-vf', 'setsar=1,fps=30,format=yuv420p',
  '-c:v', 'libsvtav1', '-preset', '6', '-crf', '45', '-g', '9999', avif]);

if (!keep) fs.rmSync(framesDir, { recursive: true, force: true });
const mb = f => (fs.statSync(f).size / 1e6).toFixed(1);
const secs = segs.reduce((a, [, s, e]) => a + e - s + 1, 0) / 10;
console.log(`${mp4} (${mb(mp4)} MB) and ${avif} (${mb(avif)} MB), ${secs} s`);
