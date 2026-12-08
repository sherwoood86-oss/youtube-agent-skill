// node render.js out.mp4 [fps] [workers] [t0] [t1]
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs'); const { spawn, execFileSync } = require('child_process');
const out = process.argv[2] || 'video_silent.mp4', FPS = +(process.argv[3] || 25), NW = +(process.argv[4] || 4);
(async () => {
  const b = await chromium.launch();
  const probe = await b.newPage(); await probe.goto('file://' + path.resolve(__dirname, 'index.html')); await probe.evaluate(() => window.ready);
  const TOTAL = await probe.evaluate(() => window.TOTAL); await probe.close();
  const t0 = +(process.argv[5] || 0), t1 = +(process.argv[6] || TOTAL);
  const F0 = Math.round(t0 * FPS), F1 = Math.round(t1 * FPS), N = F1 - F0; const per = Math.ceil(N / NW);
  const tmp = path.resolve(__dirname, 'segs'); fs.mkdirSync(tmp, { recursive: true });
  let done = 0; const started = Date.now();
  const work = async w => {
    const a = F0 + w * per, z = Math.min(F1, a + per); if (a >= z) return null;
    const segPath = path.join(tmp, `seg${w}.mp4`);
    const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-r', String(FPS), segPath], { stdio: ['pipe', 'inherit', 'inherit'] });
    const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); await p.goto('file://' + path.resolve(__dirname, 'index.html')); await p.evaluate(() => window.ready);
    for (let f = a; f < z; f++) {
      const url = await p.evaluate(T => { draw(T); return document.getElementById('c').toDataURL('image/jpeg', 0.93); }, f / FPS);
      const buf = Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (++done % 500 === 0) console.log(`${done}/${N} frames, ${((Date.now() - started) / 1000).toFixed(0)}s`);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); await p.close(); return segPath;
  };
  const segs = (await Promise.all([...Array(NW)].map((_, w) => work(w)))).filter(Boolean);
  await b.close();
  fs.writeFileSync(path.join(tmp, 'list.txt'), segs.map(s => `file '${s}'`).join('\n'));
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(tmp, 'list.txt'), '-c', 'copy', out]);
  console.log('done', out, N, 'frames in', ((Date.now() - started) / 1000).toFixed(0), 's');
})();
