const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, 'thumb.html')); await p.evaluate(() => window.ready);
  const url = await p.evaluate(() => document.getElementById('c').toDataURL('image/png'));
  fs.writeFileSync(path.resolve(__dirname, '../thumb_full.png'), Buffer.from(url.split(',')[1], 'base64'));
  console.log(errs.join('\n') || 'ok'); await b.close(); })();
