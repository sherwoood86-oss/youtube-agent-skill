function drawThumb() {
  ctx = MAIN.getContext('2d'); const t = 3.3;
  sky('night', t);
  forest(560, 190, '#132a4a', 1, 0, 22); forest(650, 290, P.tree1, 100, 0, 13); ground(720, '#cfdbec');
  ctx.save(); ctx.translate(-330, 0); ctx.scale(1.4, 1.4); ctx.translate(0, -250); rails(800, -400, 2000); train(1500, 800, { s: 1.15, cars: 3, lights: 0, snowRoof: 2.2 });
  glowEyes(1023, 652, 0.42, 0.2, 1); ctx.restore();
  snowPile(300, 1090, 1000, 160); snowPile(1600, 1095, 900, 130);
  snowfall(t, 320, 60, 0.9, 80);
  darken(0.12); { const g = ctx.createLinearGradient(0, 760, 0, 1080); g.addColorStop(0, 'rgba(5,10,24,0)'); g.addColorStop(1, 'rgba(5,10,24,0.55)'); ctx.fillStyle = g; ctx.fillRect(0, 760, 1920, 320); }
  // board chip
  ctx.save(); ctx.translate(1340, 250); ctx.rotate(-0.05); rr(-330, -120, 660, 240, 30, '#06090f'); rr(-316, -106, 632, 212, 22, '#101622');
  txt('ICE 1592', -280, -50, { size: 52, align: 'left', font: 'JetBrains Mono', weight: 700, color: '#c9d6ea' });
  txt('+30 TAGE', 0, 42, { size: 112, font: 'JetBrains Mono', weight: 800, color: P.alarm, glow: 'rgba(255,75,75,0.9)', glowB: 40 });
  ctx.restore();
  vignette();
}
