#!/usr/bin/env node
// Bartlett recap template renderer.
//   node render.mjs <jobs.json> [--only <output substring>] [--stills 0,30,90] [--sheet] [--preview] [--chunk 600] [--outdir <dir>]
// jobs.json is one job or a list of jobs: { "template": "lower-third", "output": "shoutouts/02_Dully_LowerThird.mov", "data": {...} }
// Any "photo" field holding a person's name is swapped for that person's cropped headshot from cache/photos
// (made by tools/prep_photos.py). Missing photos get the branded placeholder and are listed at the end.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i < 0 ? d : (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true); };
const jobsFile = args[0];
if (!jobsFile) { console.error('usage: node render.mjs <jobs.json> [options]'); process.exit(1); }
let jobs = JSON.parse(fs.readFileSync(jobsFile, 'utf8'));
if (!Array.isArray(jobs)) jobs = [jobs];
if (opt('--only')) jobs = jobs.filter(j => j.output.includes(opt('--only')));
const outDir = path.resolve(opt('--outdir', path.join(ROOT, 'out')));
const missing = new Set();

function resolvePhotos(o) {
  if (Array.isArray(o)) return o.map(resolvePhotos);
  if (o && typeof o === 'object') {
    const r = {};
    for (const [k, v] of Object.entries(o)) {
      if (k === 'photo' && typeof v === 'string') {
        const p = path.join(ROOT, 'cache', 'photos', v + '.png');
        if (fs.existsSync(p)) r.photo = pathToFileURL(p).href; else { r.photo = null; missing.add(v); }
      } else r[k] = resolvePhotos(v);
    }
    return r;
  }
  return o;
}

function ffmpeg(outFile, kind) {
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  const tmp = outFile.replace(/(\.\w+)$/, '.partial$1');
  const enc = kind === 'prores'
    ? ['-c:v', 'prores_ks', '-profile:v', '4', '-pix_fmt', 'yuva444p10le', '-vendor', 'apl0', '-alpha_bits', '16', '-qscale:v', '4']
    : ['-c:v', 'libx264', '-crf', '20', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-movflags', '+faststart'];
  const inputs = ['-f', 'image2pipe', '-framerate', '30', '-c:v', 'png', '-i', '-'];
  const a = kind === 'preview'
    ? ['-y', '-v', 'error', '-f', 'lavfi', '-i', 'color=c=0x2b2f36:s=1920x1080:r=30', ...inputs, '-filter_complex', '[0][1:v]overlay=shortest=1,scale=1280:-2', ...enc, tmp]
    : ['-y', '-v', 'error', ...inputs, ...enc, tmp];
  const p = spawn('ffmpeg', a, { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((res, rej) => p.on('close', c => c === 0 ? (fs.renameSync(tmp, outFile), res()) : rej(new Error('ffmpeg ' + c))));
  return { write: b => new Promise(r => p.stdin.write(b) ? r() : p.stdin.once('drain', r)), end: () => (p.stdin.end(), done) };
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
for (const job of jobs) {
  const t0 = Date.now();
  // optional per-job canvas size, e.g. "size": [1080, 1920] for vertical social cuts (default 1920x1080)
  const [vw, vh] = job.size || [1920, 1080];
  await page.setViewportSize({ width: vw, height: vh });
  await page.goto(pathToFileURL(path.join(ROOT, job.template, 'template.html')).href);
  await page.evaluate(d => window.setup(d), resolvePhotos(job.data));
  await page.evaluate(() => Promise.all([...document.images].map(i => i.decode().catch(() => {}))));
  const total = await page.evaluate(() => window.RENDER_FRAMES || window.TOTAL_FRAMES);   // RENDER_FRAMES: slowed scenes
  const shot = async f => { await page.evaluate(n => window.renderFrame(n), f); return page.screenshot({ omitBackground: true, type: 'png' }); };
  const base = path.join(outDir, job.output);

  if (opt('--stills')) { // review stills over magenta, for contact sheets
    const dir = base.replace(/\.\w+$/, '_stills'); fs.mkdirSync(dir, { recursive: true });
    const frames = String(opt('--stills')).split(',').map(Number);
    for (const f of frames) fs.writeFileSync(path.join(dir, `f_${String(f).padStart(4, '0')}.png`), await shot(f));
    console.log(`stills ${job.output}: ${frames.length}`); continue;
  }
  const chunk = Number(opt('--chunk', 0)) || total;
  const parts = [];
  for (let s = 0; s < total; s += chunk) parts.push([s, Math.min(total, s + chunk)]);
  const prev = opt('--preview') ? ffmpeg(base.replace(/\.\w+$/, '_PREVIEW.mp4'), 'preview') : null;
  for (const [i, [a, b]] of parts.entries()) {
    const name = parts.length > 1 ? base.replace(/(\.\w+)$/, `.part${i + 1}$1`) : base;
    const enc = ffmpeg(name, 'prores');
    for (let f = a; f < b; f++) { const png = await shot(f); await enc.write(png); if (prev) await prev.write(png); }
    await enc.end();
  }
  if (prev) await prev.end();
  console.log(`rendered ${job.output} (${total} frames${parts.length > 1 ? `, ${parts.length} parts` : ''}) in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}
await browser.close();
if (missing.size) console.log('MISSING PHOTOS (placeholder used): ' + [...missing].join(', '));
