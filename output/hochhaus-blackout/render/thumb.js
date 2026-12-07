// Episode 2 thumbnail: dark high-rise in a blacked-out city, one candle-lit window on floor 20.
function building(x, y0, w, floors, fh, cols, lit, t) {
  rr(x, y0, w, floors * fh + 40, 6, '#1a2234');            // body
  rr(x - 10, y0 - 18, w + 20, 24, 4, '#2a3348');            // roof edge
  snowPile(x + w * 0.3, y0 - 10, w * 0.5, 26); snowPile(x + w * 0.72, y0 - 10, w * 0.45, 20); // snow on roof
  const cw = w / cols;
  for (let f = 0; f < floors; f++) for (let c = 0; c < cols; c++) {
    const wx = x + c * cw + cw * 0.18, wy = y0 + 30 + f * fh, ww = cw * 0.64, wh = fh * 0.58;
    const isLit = lit && lit.f === f && lit.c === c;
    rr(wx, wy, ww, wh, 4, isLit ? '#ffb347' : mix('#0b1120', '#1e2a40', hash(f * 31 + c)));
    if (!isLit) rr(wx, wy + wh - 4, ww, 5, 2, rgba(P.snow, 0.55)); // snow on sill
  }
}
function drawThumb() {
  ctx = MAIN.getContext('2d'); const t = 2.1;
  sky('night', t);
  // dead skyline
  for (let i = 0; i < 26; i++) { const bw = 70 + hash(i) * 120, bh = 160 + hash(i + 9) * 300, bx = i * 80 - 40; rr(bx, 820 - bh, bw, bh + 40, 3, mix('#0c1428', '#162241', hash(i + 2))); }
  ground(830, '#cfdbec');
  // main tower, zoomed: lit window is floor index 2 from top
  const BX = 380, BW = 780, COLS = 3, FH = 190, Y0 = 60;
  const lit = { f: 1, c: 1 };
  building(BX, Y0, BW, 6, FH, COLS, lit, t);
  // warm glow + silhouette in lit window
  const cw = BW / COLS, wx = BX + lit.c * cw + cw * 0.18, wy = Y0 + 30 + lit.f * FH, ww = cw * 0.64, wh = FH * 0.58;
  const g = ctx.createRadialGradient(wx + ww / 2, wy + wh / 2, 5, wx + ww / 2, wy + wh / 2, 420); g.addColorStop(0, 'rgba(255,180,80,0.65)'); g.addColorStop(1, 'rgba(255,180,80,0)'); ctx.fillStyle = g; ctx.fillRect(wx - 450, wy - 450, ww + 900, wh + 900);
  rr(wx, wy, ww, wh, 4, '#ffb347');
  ctx.save(); ctx.beginPath(); ctx.roundRect(wx, wy, ww, wh, 4); ctx.clip();
  circ(wx + ww * 0.4, wy + wh * 0.36, 30, '#2a1608'); rr(wx + ww * 0.4 - 52, wy + wh * 0.62, 104, 90, 34, '#2a1608');
  rr(wx + ww * 0.74 - 9, wy + wh * 0.72, 18, 40, 3, '#f4efe2'); flame(wx + ww * 0.74, wy + wh * 0.72, 0.42, t, 1); ctx.restore();
  // floor label arrow
  txt('20. STOCK', wx + ww / 2, wy - 34, { size: 52, color: P.yellow, stroke: '#070c1a', strokeW: 10 });
  snowPile(300, 1090, 1000, 140); snowPile(1500, 1095, 1000, 120);
  snowfall(t, 300, 60, 0.85, 80);
  darken(0.1);
  // chip
  ctx.save(); ctx.translate(1500, 560); ctx.rotate(-0.05);
  rr(-360, -190, 720, 380, 30, '#06090f'); rr(-346, -176, 692, 352, 22, '#101622');
  txt('14 TAGE', 0, -60, { size: 132, font: 'JetBrains Mono', weight: 800, color: P.alarm, glow: 'rgba(255,75,75,0.9)', glowB: 40 });
  txt('OHNE STROM', 0, 80, { size: 86, weight: 900, color: '#ffffff' });
  ctx.restore();
  vignette();
}
