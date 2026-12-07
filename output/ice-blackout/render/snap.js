// usage: node snap.js out_dir t1 t2 ...  (global seconds) or s03:12.5 (scene-relative)
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const [out, ...ts] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('file://' + path.resolve(__dirname, 'index.html')); await p.evaluate(() => window.ready);
  const offs = await p.evaluate(() => window.OFFSETS);
  for (const t of ts) {
    let T = t; if (t.includes(':')) { const [id, x] = t.split(':'); T = offs.find(o => o.id === id).start + parseFloat(x); }
    const url = await p.evaluate(T => { try { draw(+T); } catch (e) { return 'ERR ' + e.message + ' ' + e.stack; } return document.getElementById('c').toDataURL('image/jpeg', 0.85); }, T);
    if (url.startsWith('ERR')) { console.log(t, url); continue; }
    fs.writeFileSync(path.join(out, t.replace(':', '_') + '.jpg'), Buffer.from(url.split(',')[1], 'base64'));
  }
  console.log('total', await p.evaluate(() => window.TOTAL), errs.join('\n')); await b.close();
})();
