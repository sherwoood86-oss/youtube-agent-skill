// Scenes for "30 Tage im ICE". Each scene fn(lt, S, D): lt = time in scene, S(k) = start of subtitle k, D = voice duration.
const OFF = document.createElement('canvas'); OFF.width = W; OFF.height = H; const offCtx = OFF.getContext('2d');
function shots(lt, list, zoom = 0.035) {
  let idx = 0; for (let i = 0; i < list.length; i++) if (lt >= list[i][0]) idx = i;
  const run = j => { const s0 = list[j][0], s1 = j + 1 < list.length ? list[j + 1][0] : s0 + 10; const p = clamp((lt - s0) / (s1 - s0)); ctx.save(); const z = 1 + zoom * eio(p); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2); list[j][1](lt - s0, lt); ctx.restore(); };
  const xf = 0.3, dt = lt - list[idx][0];
  if (idx > 0 && dt < xf) { run(idx - 1); const main = ctx; ctx = offCtx; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.clearRect(0, 0, W, H); run(idx); ctx = main; ctx.save(); ctx.globalAlpha = dt / xf; ctx.drawImage(OFF, 0, 0); ctx.restore(); }
  else run(idx);
}
function seatedRow(t, o = {}) {
  const xs = o.xs || [260, 560, 860, 1160, 1460, 1760];
  xs.forEach((x, i) => { seat(x, 860, 1.05, o.dim || 0); if (o.skip && o.skip.includes(i)) return; const L = Object.assign(crowdLook(i + (o.seed || 0)), { seated: true, t, ph: i * 1.3, mood: typeof o.mood === 'function' ? o.mood(i) : o.mood, look: o.look ? o.look(i) : 0, sleep: o.sleep, breath: o.breath, zzz: o.zzz }); person(x, 845, 1, L); });
}
function crate(x, y, s, n = 6) { rr(x - 200 * s, y - 120 * s, 400 * s, 170 * s, 10 * s, '#8a5a32'); for (let k = 0; k < 3; k++) line(x - 196 * s, y - 70 * s + k * 50 * s, x + 196 * s, y - 70 * s + k * 50 * s, '#6d4424', 5 * s); for (let k = 0; k < n; k++) pretzel(x - 150 * s + k * 60 * s, y - 130 * s - (k % 2) * 14 * s, 0.6 * s); rr(x - 210 * s, y - 132 * s, 420 * s, 22 * s, 6 * s, '#9c6a3c'); }
function counterTag(x, y, label, color = '#fff', size = 64) { ctx.save(); ctx.font = `800 ${size}px Inter`; const w = ctx.measureText(label).width + 60; ctx.restore(); rr(x - w / 2, y - size * 0.8, w, size * 1.6, 18, 'rgba(10,16,36,0.88)'); txt(label, x, y + 2, { size, color }); }
function bistro(t, stock = 1, dim = 0) {
  interior(t, { dim: Math.max(dim, 0.15) }); darken(0.15);
  rr(260, 210, 1400, 70, 14, '#7a1f2b'); txt('BORDBISTRO', 960, 247, { size: 48, color: '#ffe9c2', ls: 10 });
  for (let r = 0; r < 3; r++) { rr(300, 380 + r * 140, 1320, 16, 5, '#6b5a48'); for (let k = 0; k < 9; k++) { const id = r * 9 + k; if (hash(id + 11) > stock) continue; const x = 380 + k * 145, y = 340 + r * 140; if (r === 0) pretzel(x, y, 0.55); else if (r === 1) gummyBag(x, y - 6, 0.42); else { creamPot(x - 22, y + 10, 0.6); creamPot(x + 22, y + 10, 0.6); } } }
  rr(200, 790, 1520, 300, 18, '#3c3f48'); rr(200, 790, 1520, 26, 10, '#5a5f6b');
}
function walkLegs(t, speed = 1) { return Math.sin(t * 8 * speed); }
function walker(x, y, s, t, look, o = {}) { const sw = walkLegs(t, o.speed || 1); person(x, y + Math.abs(sw) * -4 * s, s, Object.assign({}, look, { t, armL: 0.12 + sw * 0.35, armR: 0.12 - sw * 0.35, mood: o.mood, flip: o.flip, bag: o.bag, alpha: o.alpha })); }
function footIcon(x, y, s, frost = 1, warm = 0) {
  if (warm > 0) { const g = ctx.createRadialGradient(x, y, 20, x, y, 360 * s); g.addColorStop(0, rgba('#ff9a3c', 0.55 * warm)); g.addColorStop(1, rgba('#ff9a3c', 0)); ctx.fillStyle = g; ctx.fillRect(x - 400 * s, y - 400 * s, 800 * s, 800 * s); }
  ell(x, y + 40 * s, 110 * s, 190 * s, '#f2c8a8');
  [[-70, -150, 30], [-22, -178, 26], [22, -180, 23], [62, -168, 20], [94, -140, 17]].forEach(([dx, dy, r]) => circ(x + dx * s, y + dy * s, r * s, mix('#f2c8a8', '#6fa8ff', frost)));
  if (frost > 0.2) for (let k = 0; k < 8; k++) { const a = hash(k) * 6.28; const rx = x + Math.cos(a) * 140 * s, ry = y - 160 * s + Math.sin(a) * 50 * s; line(rx - 8, ry, rx + 8, ry, rgba('#dff1ff', frost), 3); line(rx, ry - 8, rx, ry + 8, rgba('#dff1ff', frost), 3); }
}
function topTrees(seed, n = 40) { for (let i = 0; i < n; i++) { const x = hash(seed + i) * W, y = hash(seed + i + 100) * H; circ(x, y, 26 + hash(i) * 20, '#2c5a4a'); circ(x - 6, y - 6, 14 + hash(i) * 10, '#3d7562'); } }
function topTrain(y, x0 = -40, x1 = 2000) { rr(x0, y - 50, x1 - x0, 100, 40, '#f2f4f7'); rr(x0, y - 8, x1 - x0, 16, 4, P.red); for (let x = x0 + 220; x < x1; x += 240) line(x, y - 50, x, y + 50, '#c3cad4', 4); }
function morse(lt, t0) { // returns on/off for · · · — — — · · ·
  const seq = []; let tt = t0; for (const d of [.2, .2, .2, .42, .42, .42, .2, .2, .2]) { seq.push([tt, tt + d]); tt += d + .1; }
  return { on: seq.some(([a, b]) => lt >= a && lt < b), idx: seq.filter(([a]) => lt >= a).length };
}

const SCENE_FN = {
  s01(lt, S, D) {
    shots(lt, [
      [0, st => {
        sky('night', lt); forest(700, 300, '#0e1d36', 5, 0, 16); ground(860, '#cfdbec');
        rr(240, 230, 1440, 500, 26, '#06090f'); rr(254, 244, 1412, 472, 20, '#101622');
        txt('ABFAHRT', 300, 300, { size: 42, align: 'left', color: P.yellow, font: 'JetBrains Mono', ls: 10 });
        const hdr = [['Zeit', 300], ['Zug', 470], ['Ziel', 740], ['Hinweis', 1300]]; hdr.forEach(([h, x]) => txt(h, x, 372, { size: 28, align: 'left', color: '#7f8ba3', font: 'JetBrains Mono', weight: 500 }));
        line(290, 400, 1630, 400, '#26304a', 3);
        const rows = [['17:42', 'ICE 1592', 'Kassel-Wilhelmshöhe'], ['18:05', 'RE 4123', 'Bebra'], ['18:16', 'IC 2374', 'Hamburg-Altona']];
        rows.forEach((r, i) => { const y = 460 + i * 90; txt(r[0], 300, y, { size: 44, align: 'left', font: 'JetBrains Mono', weight: 700 }); txt(r[1], 470, y, { size: 44, align: 'left', font: 'JetBrains Mono', weight: 700 }); txt(r[2], 740, y, { size: 44, align: 'left', font: 'JetBrains Mono', weight: 700 }); if (i) txt('fällt aus', 1300, y, { size: 40, align: 'left', font: 'JetBrains Mono', color: '#7f8ba3', weight: 600 }); });
        const flipT = S(2) - 0.15, fp = seg(lt, flipT, flipT + 0.35);
        const y = 460; ctx.save(); ctx.translate(1300, y); ctx.scale(1, Math.abs(Math.cos(fp * Math.PI)) || 0.02);
        if (fp < 0.5) { txt('+20 Min', 0, 0, { size: 48, align: 'left', font: 'JetBrains Mono', color: P.yellow, weight: 800 }); if (lt > S(1) + 0.4) line(-6, 0, -6 + 230 * eo(seg(lt, S(1) + 0.4, S(1) + 0.8)), 0, P.alarm, 7); }
        else txt('+30 TAGE', 0, 0, { size: 52, align: 'left', font: 'JetBrains Mono', color: P.alarm, weight: 800, glow: 'rgba(255,75,75,0.8)', glowB: 25 });
        ctx.restore();
        snowfall(lt, 180, 70, 0.85, 40);
      }],
      [S(3), st => {
        interior(lt, { dim: 0.78 }); darken(0.35); crate(960, 760, 1.4, 6);
        const reach = st < 1.4 ? eio(seg(st, 0.2, 1.2)) : 1 - eio(seg(st, 1.6, 2.6));
        const hx = lerp(2050, 1180, reach), hy = 560;
        ctx.save(); ctx.fillStyle = 'rgba(4,6,12,0.95)'; ctx.translate(hx, hy); ctx.rotate(-0.1); rr(0, -30, 900, 60, 30); circ(0, 0, 48); for (let k = 0; k < 4; k++) rr(-80, -40 + k * 22, 70, 18, 9); ctx.restore();
        if (st > 1.4) pretzel(hx - 40, hy + 10, 0.8);
        bigText('?', 560, 420, 220, seg(st, 2.4, 2.8), { color: P.yellow });
      }],
      [S(4), st => { exterior(lt, { sky: 'night', lights: 0.15, cars: 4 }); bigText('Würdest du das überleben?', 960, 300, 96, seg(st, 0.05, 0.5)); }],
      [S(5), st => {
        const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#050a1a'); g.addColorStop(1, '#0d1a36'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        const pj = germany({ lightsOff: seg(lt, S(7), S(7) + 2.2) });
        for (const [n, [lo, la]] of Object.entries(CITIES)) { if (n === 'Fulda' || n === 'Kassel') continue; const [x, y] = pj(lo, la); txt(n, x + 14, y - 16, { size: 24, align: 'left', color: rgba('#c9d6ea', 0.8 * (1 - seg(lt, S(7), S(7) + 2))), weight: 600 }); }
        txt(typed('14. JANUAR · 17:42 UHR', seg(lt, S(5), S(5) + 1.3)), 1180, 300, { size: 50, align: 'left', font: 'JetBrains Mono', color: P.yellow, weight: 800 });
        const [fx, fy] = pj(...CITIES.Fulda), [kx, ky] = pj(...CITIES.Kassel);
        const pp = seg(lt, S(6), S(6) + 0.5);
        if (pp > 0) { circ(fx, fy, 6, '#fff'); circ(kx, ky, 6, '#fff'); txt('Kassel', kx - 16, ky - 12, { size: 26, align: 'right', weight: 700 }); txt('Fulda', fx + 16, fy + 14, { size: 26, align: 'left', weight: 700 }); const mx = (fx + kx) / 2, my = (fy + ky) / 2; const pulse = (lt * 1.2) % 1; circ(mx, my, 20 + pulse * 50, rgba('#ff4b4b', 0.5 * (1 - pulse))); pop(mx, my, pp, () => { circ(mx, my - 40, 26, P.alarm); poly([[mx - 18, my - 30], [mx + 18, my - 30], [mx, my]], P.alarm); circ(mx, my - 40, 10, '#fff'); }); txt('ICE 1592', mx + 40, my - 46, { size: 34, align: 'left', alpha: pp, color: '#fff', stroke: '#050a1a', strokeW: 6 }); }
        bigText('BLACKOUT', 1500, 560, 120, seg(lt, S(7) + 0.6, S(7) + 1.1), { color: P.alarm, glow: 'rgba(255,75,75,0.6)' });
      }],
      [S(8), st => { exterior(lt, { sky: 'night', lights: 0.2, cars: 5, snowN: 280, wind: 160, snowSpeed: 90 }); thermo(330, 760, 1.05, lerp(-6, -18, eo(seg(st, 0.1, 1.3))), -25, 20); }],
      [S(9), st => {
        interior(lt, { dim: 0.45 });
        for (let k = 0; k < 7; k++) person(160 + k * 270, 930, 0.95, Object.assign(crowdLook(k + 7), { t: lt, ph: k, look: (k % 2 ? 1 : -1) * 0.5, mood: k % 3 ? 'neutral' : 'worried' }));
        seatedRow(lt, { dim: 0.45, mood: 'worried', xs: [330, 700, 1070, 1440], seed: 3 }); darken(0.2);
        const n = Math.round(412 * eo(seg(st, 0, 1.1))); bigText(String(n), 960, 300, 200, seg(st, 0, 0.3), { color: P.yellow }); bigText('Fremde', 960, 440, 70, seg(st, 0.6, 1), { weight: 700 });
      }],
      [S(10), st => { bistro(lt, 1 - eio(seg(st, 0.8, 2.6))); counterTag(1500, 700, `noch ${Math.max(0, 3 - Math.floor(seg(st, 0.8, 2.6) * 3))} Tage`, P.alarm, 56); }],
    ]);
    txt('Fiktive Geschichte', 1880, 1046, { size: 24, align: 'right', weight: 600, color: 'rgba(255,255,255,0.55)', alpha: 1 - seg(lt, 9, 10) });
  },

  s02(lt, S, D) {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#071029'); g.addColorStop(1, '#14284f'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); snowfall(lt, 90, 40, 0.5);
    bigText('30 TAGE · 8 REGELN', 960, 170, 96, seg(lt, 0, 0.4), { color: '#fff' });
    const ruleDays = { 1: 1, 2: 2, 3: 3, 4: 4, 8: 5, 12: 6, 18: 7, 25: 8 };
    for (let d = 1; d <= 30; d++) {
      const c = (d - 1) % 10, r = Math.floor((d - 1) / 10); const x = 285 + c * 150, y = 420 + r * 175; const p = seg(lt, 0.2 + d * 0.05, 0.5 + d * 0.05);
      pop(x, y, p, () => { rr(x - 62, y - 62, 124, 124, 18, '#1d3361'); txt(String(d), x, y - 10, { size: 46, color: '#dfe8f7' }); txt('TAG', x, y + 34, { size: 20, weight: 700, color: '#7f8ba3' }); });
      if (ruleDays[d]) { const rp = seg(lt, S(1) + ruleDays[d] * 0.18, S(1) + ruleDays[d] * 0.18 + 0.35); pop(x + 44, y - 50, rp, () => { circ(x + 44, y - 50, 30, P.yellow); txt('R' + ruleDays[d], x + 44, y - 49, { size: 26, color: P.ink }); }); }
    }
  },

  s03(lt, S, D) {
    shots(lt, [
      [0, st => { let pos = 0; for (let k = 0; k < lt; k += 0.02) pos += 0.02 * 700 * (1 - eio(seg(k, 0.6, S(2)))); exterior(lt, { sky: 'dusk', scroll: pos, trainX: 1700, cars: 4, lights: 1, cat: true, catGlow: 0.5 }); }],
      [S(2), st => {
        interior(lt, { dim: 0.1 });
        seatedRow(lt, { mood: i => lt > S(7) + 0.3 ? (i % 2 ? 'worried' : 'neutral') : lt > S(6) ? 'laugh' : 'neutral', look: i => lt < S(6) ? 0 : (i % 2 ? -0.6 : 0.6) });
        speaker(960, 300, 1.1, lt, lt < S(6) ? 1 : 0);
        const ann = '„Wegen einer Störung im Betriebsablauf verzögert sich die Weiterfahrt. Wir bitten um Ihr Verständnis.“';
        const ap = seg(lt, S(3), S(5) + 1.6); const fadeA = 1 - seg(lt, S(6) - 0.2, S(6) + 0.2);
        if (ap > 0 && fadeA > 0) { ctx.save(); ctx.globalAlpha *= fadeA; const lines = wrap(ann, 1100, '700 40px Inter'); rr(350, 400, 1220, 70 + lines.length * 54, 24, 'rgba(10,16,36,0.88)'); const tl = typed(ann, ap); let used = 0; lines.forEach((l, i) => { const part = tl.slice(used, used + l.length); used += l.length + 1; txt(part, 400, 450 + i * 54, { size: 40, weight: 700, align: 'left', color: '#e9eef7' }); }); ctx.restore(); }
        if (lt > S(7)) counterTag(1500, 470, '+1 Stunde', P.yellow, 54);
      }],
      [S(8), st => { interior(lt, { dim: 0.4 }); darken(0.45); phone(960, 520, 1.05, st); }],
      [S(9), st => { const d = lerp(0.2, 0.8, eio(seg(st, 0.2, 2))); interior(lt, { dim: d }); seatedRow(lt, { dim: d, mood: 'worried', look: i => Math.sin(lt * 0.7 + i) }); darken(d * 0.35); }],
      [S(10), st => { exterior(lt, { sky: 'night', cat: true, catGlow: 1, lights: 1, cars: 5 }); bigText('15.000 V', 330, 240, 70, seg(st, 0.6, 1), { color: P.yellow }); }],
      [S(11), st => {
        exterior(lt, { sky: 'night', cat: true, catGlow: 0, lights: 0, trainS: 0.32, cars: 9, trainX: 1780 });
        const x0 = 135, x1 = 1780, y = 640, p = eo(seg(st, 0.4, 1.4)); const xm = (x0 + x1) / 2;
        line(xm - (xm - x0) * p, y, xm + (x1 - xm) * p, y, P.yellow, 5); if (p > 0.95) { line(x0, y - 20, x0, y + 20, P.yellow, 5); line(x1, y - 20, x1, y + 20, P.yellow, 5); }
        bigText('fast 400 m', xm, y - 60, 72, seg(st, 1.2, 1.6), { color: P.yellow });
      }],
      [S(13), st => {
        exterior(lt, { sky: 'night', cat: true, catGlow: 0, lights: 0, cars: 4, trainX: 1500, after: () => {
          const wx = 1650 - st * 40; walker(wx, 810, 0.55, lt, crowdLook(2), { flip: true }); crossOut(wx, 690, 80, seg(lt, S(14), S(14) + 0.5));
        } });
        const zap = lt > S(16) ? 1 : 0; if (zap) { lightning(100, 332, 700, 332, lt, 1, 0.9); lightning(700, 332, 1200, 332, lt, 7, 0.7); }
        bigText('15.000 VOLT', 620, 520, 130, seg(lt, S(18), S(18) + 0.4), { color: P.yellow, glow: 'rgba(255,204,46,0.7)' });
      }],
    ]);
  },

  s04(lt, S, D) {
    shots(lt, [
      [0, st => { interior(lt, { dim: 0.45, frost: 0.85 }); seatedRow(lt, { dim: 0.45, breath: true, mood: 'worried' }); thermo(1650, 720, 1.05, lerp(12, 6, eo(seg(lt, S(1), S(1) + 1.6))), -20, 25); }],
      [S(2), st => {
        interior(lt, { dim: 0.45, frost: 0.85 }); seatedRow(lt, { dim: 0.45, breath: true, skip: [2, 3], mood: 'neutral', look: i => (i < 3 ? 0.8 : -0.8) });
        person(960, 1010, 1.3, Object.assign({ t: lt, uniform: true, mood: lt > S(3) ? 'neutral' : 'smile', breath: true, armR: lt > S(3) ? 1.4 : 0.15 }, CAST.sabine));
        nameTag(1380, 360, 'Sabine', 'Zugbegleiterin · 31 Dienstjahre', seg(lt, S(2) + 0.2, S(2) + 0.7));
      }],
      [S(4), st => {
        const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#071029'); g.addColorStop(1, '#13264a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); snowfall(lt, 80, 40, 0.4);
        const X = 1800, s = 0.42, CW = 240; const warm = [0, 0, 1, 1, 1, 0, 0];
        const gather = eio(seg(lt, S(4) + 0.3, S(4) + 2));
        rails(640, 80, 1840);
        train(X, 640, { s, cars: 7, carLights: warm.map(w => w ? 1 : lerp(1, 0, gather)), snowRoof: 0.6 });
        for (let k = 0; k < 60; k++) { const from = Math.floor(hash(k) * 7), to = 2 + Math.floor(hash(k + 30) * 3); const fx = X - from * CW - 40 - hash(k + 5) * 160, tx = X - to * CW - 40 - hash(k + 9) * 160; const x = lerp(fx, tx, eio(clamp(gather * 1.3 - hash(k + 2) * 0.3))); circ(x, 584 + hash(k + 70) * 10, 7, '#ffd27a'); }
        const lockP = seg(lt, S(5), S(5) + 0.4); [0, 1, 5, 6].forEach((ci, j) => { const cx = X - ci * CW - 117; pop(cx, 420, seg(lt, S(5) + j * 0.12, S(5) + j * 0.12 + 0.4), () => lockIcon(cx, 420, 1.1)); });
        if (lockP > 0) { txt('3 Wagen warm', X - 3 * CW - 117, 760, { size: 46, color: P.yellow, alpha: lockP }); }
      }],
      [S(6), st => {
        const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a1430'); g.addColorStop(1, '#1c2f58'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        person(420, 900, 1.35, Object.assign({ t: lt, mood: 'smile' }, crowdLook(4)));
        for (let k = 0; k < 4; k++) { const p = (lt * 0.6 + k / 4) % 1; ctx.save(); ctx.globalAlpha = (1 - p) * 0.7; ctx.strokeStyle = '#ffb36b'; ctx.lineWidth = 6; ctx.beginPath(); for (let yy = 0; yy < 80; yy += 4) ctx.lineTo(420 + Math.sin(yy * 0.15 + lt * 4) * 10 + (k - 1.5) * 60, 470 - p * 160 - yy); ctx.stroke(); ctx.restore(); }
        bigText('≈', 760, 600, 140, seg(lt, S(8) - 0.3, S(8)), { color: '#fff' });
        pop(1050, 560, seg(lt, S(8) - 0.2, S(8) + 0.3), () => bulb(1050, 520, 1.4, 1));
        bigText('100 Watt', 1050, 800, 80, seg(lt, S(8), S(8) + 0.4), { color: P.yellow });
      }],
      [S(9), st => {
        const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a1430'); g.addColorStop(1, '#2a1f2a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        for (let i = 0; i < 140; i++) { const c = i % 14, r = Math.floor(i / 14); const x = 170 + c * 56, y = 330 + r * 56; const p = seg(st, i * 0.008, i * 0.008 + 0.3); pop(x, y, p, () => { circ(x, y - 12, 12, mix('#f2c8a8', '#ffb36b', seg(lt, S(10), S(10) + 1))); rr(x - 16, y + 2, 32, 26, 12, CROWD[i % CROWD.length]); }); }
        const heat = seg(lt, S(10), S(10) + 1); if (heat > 0) { const gg = ctx.createRadialGradient(560, 600, 50, 560, 600, 600); gg.addColorStop(0, rgba('#ff7a3c', 0.35 * heat)); gg.addColorStop(1, rgba('#ff7a3c', 0)); ctx.fillStyle = gg; ctx.fillRect(0, 0, W, H); }
        bigText('140 × 100 W', 1420, 560, 84, seg(st, 0.3, 0.7), { color: '#fff' }); bigText('= 14.000 Watt', 1420, 690, 84, seg(lt, S(10), S(10) + 0.4), { color: '#ffb36b' });
      }],
      [S(11), st => {
        interior(lt, { dim: 0.45, frost: 0.85, curtain: seg(st, 0, 1.6) }); seatedRow(lt, { dim: 0.45, breath: true, mood: 'neutral' });
        for (let k = 0; k < 7; k++) { const p = seg(st, 0.8 + k * 0.15, 1.2 + k * 0.15); pop(150 + k * 270, 930, p, () => rr(40 + k * 270, 900, 220, 46, 20, CROWD[(k + 3) % CROWD.length])); }
        const cold = seg(lt, S(12), S(12) + 0.4); for (let k = 0; k < 8; k++) { const x = 120 + k * 240, p = (lt * 0.8 + hash(k)) % 1; fadeIn(cold, () => { const y = 1080 - p * 110; line(x, y + 40, x, y, P.cold, 8); poly([[x - 18, y + 6], [x + 18, y + 6], [x, y - 20]], P.cold); }); }
      }],
    ]);
  },

  s05(lt, S, D) {
    shots(lt, [
      [0, st => { bistro(lt, 0); bigText('LEER', 960, 560, 200, seg(lt, S(1) + 0.4, S(1) + 0.8), { color: P.alarm, glow: 'rgba(255,75,75,0.5)' }); }],
      [S(2), st => {
        const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a1410'); g.addColorStop(1, '#2d2218'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        const items = [[480, S(3), 212, 'Brezeln', s => pretzel(0, 0, 1.6)], [960, S(3) + 1.55, 90, 'Tüten Gummibärchen', s => gummyBag(0, 0, 1.15)], [1440, S(4), 600, 'Döschen Kaffeesahne', s => { creamPot(-40, 10, 1.3); creamPot(40, 10, 1.3); }]];
        items.forEach(([x, t0, n, label, draw]) => { const p = seg(lt, t0 - 0.1, t0 + 0.3); pop(x, 520, p, () => { rr(x - 200, 260, 400, 500, 30, '#3a2c20'); ctx.save(); ctx.translate(x, 400); draw(); ctx.restore(); txt(String(Math.round(n * eo(seg(lt, t0, t0 + 0.9)))), x, 590, { size: 110, color: P.yellow }); txt(label, x, 690, { size: label.length > 12 ? 30 : 40, weight: 700, color: '#e9dcc5' }); }); });
      }],
      [S(5), st => {
        interior(lt, { dim: 0.35 }); darken(0.25);
        rr(240, 230, 640, 660, 24, '#a77b4f'); rr(270, 280, 580, 590, 12, '#fdfbf4'); rr(470, 250, 180, 60, 12, '#777');
        const list = ['Brezeln 212', 'Gummibärchen 90', 'Kaffeesahne 600', 'Kekse 37', 'Äpfel 14', 'Schokolade 22'];
        list.forEach((l, i) => txt(typed(l, seg(lt, S(5) + i * 0.3, S(5) + i * 0.3 + 0.5)), 310, 350 + i * 80, { size: 40, align: 'left', color: '#22303f', weight: 700, font: 'JetBrains Mono' }));
        rr(1150, 700, 520, 200, 20, '#7a5a3a'); rr(1150, 700, 520, 30, 10, '#8f6a45');
        for (let k = 0; k < 8; k++) { const t0 = S(6) + k * 0.22; const p = seg(lt, t0, t0 + 0.6); if (p <= 0) continue; const x = 1220 + (k % 4) * 120, y = lerp(260, 690, eio(p)); [pretzel, (a, b, s) => gummyBag(a, b, s * 0.7), creamPot][k % 3](x, y, 0.7); }
      }],
      [S(7), st => {
        interior(lt, { dim: 0.3 });
        const hand = eio(seg(lt, S(8), S(8) + 1));
        person(480, 1000, 1.25, Object.assign({ t: lt, mood: 'smile', armR: lerp(0.2, 1.35, hand) }, crowdLook(1)));
        person(1000, 1000, 1.25, Object.assign({ t: lt, mood: lt > S(8) + 1 ? 'smile' : 'neutral', flip: true, armR: lerp(0.2, 1.2, hand) }, crowdLook(5)));
        pretzel(lerp(620, 860, hand), 640, 0.9);
      }],
      [S(9), st => {
        const tint = seg(lt, S(11), S(11) + 0.8); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, mix('#12192e', '#3a0f18', tint)); g.addColorStop(1, mix('#22304f', '#5a1622', tint)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        ell(580, 760, 260, 70, '#e8ecf2'); ell(1340, 760, 260, 70, '#e8ecf2'); pretzel(540, 700, 0.9); pretzel(620, 712, 0.9); pretzel(1260, 690, 0.9); pretzel(1340, 712, 0.9); pretzel(1420, 690, 0.9); pretzel(1340, 650, 0.9);
        const look = Math.sin(lt * 1.6); ell(960, 360, 150, 90, '#ffffff'); circ(960 + look * 70, 360, 52, '#1b1b1b'); circ(975 + look * 70, 345, 14, '#fff');
        bigText('?!', 960, 560, 150, seg(lt, S(12), S(12) + 0.4), { color: P.alarm });
      }],
    ]);
  },

  s06(lt, S, D) {
    shots(lt, [
      [0, st => { interior(lt, { dim: 0.4 }); rr(360, 720, 1200, 40, 10, '#8a6d50'); rr(420, 760, 30, 200, 6, '#6b5440'); rr(1470, 760, 30, 200, 6, '#6b5440'); for (let k = 0; k < 7; k++) { const x = 480 + k * 160; ctx.save(); if (k === 3) { ctx.translate(x, 650); ctx.rotate(Math.PI + Math.sin(lt * 6) * 0.15); ctx.translate(-x, -650); } bottle(x, 650, 0.95, 0); ctx.restore(); } bigText('0 Liter', 960, 330, 120, seg(lt, S(1) + 0.3, S(1) + 0.7), { color: P.cold }); }],
      [S(2), st => { exterior(lt, { sky: 'grey', lights: 0, cars: 3, trainX: 1700, snowN: 120, after: () => { snowPile(700, 760, 600, 120); snowPile(1400, 760, 500, 90); const rx = 900, h = eo(seg(st, 0.2, 1.2)) * 200; rr(rx - 16, 760 - h, 32, h, 4, '#ffcc2e'); for (let k = 0; k < h / 40; k++) line(rx - 16, 760 - k * 40, rx + 4, 760 - k * 40, '#1b1b1b', 3); } }); bigText('50 cm', 900, 470, 100, seg(st, 1, 1.4), { color: '#fff' }); }],
      [S(3), st => {
        exterior(lt, { sky: 'grey', lights: 0, cars: 3, trainX: 1900, snowN: 110, nearTrees: false, after: () => {
          const eat = eio(seg(lt, S(4) + 1, S(4) + 1.8));
          person(720, 960, 1.25, Object.assign({ t: lt, breath: true, mood: lt > S(6) ? 'o' : 'neutral', armR: lerp(0.15, 2.5, eat), holdR: eat > 0.1 ? (s => circ(0, 0, 22 * s, '#ffffff')) : null }, CAST.brandt));
          dog(1020, 960, 0.85, lt, {});
        } });
        nameTag(720, 330, 'Herr Brandt', 'Rentner aus Göttingen', seg(lt, S(3) + 0.1, S(3) + 0.6));
        nameTag(1120, 700, 'Kurt', null, seg(lt, S(4) + 0.3, S(4) + 0.7));
        crossOut(790, 560, 110, seg(lt, S(6), S(6) + 0.5));
      }],
      [S(7), st => {
        const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a1430'); g.addColorStop(1, '#173058'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        ctx.save(); ctx.globalAlpha = 0.9; person(620, 1040, 2.2, { t: lt, coat: '#2c4a78', skin: '#3a5c8c', hair: '#2c4a78', style: 'bald', mood: 'worried' }); ctx.restore();
        thermo(620, 820, 0.6, lerp(37, 34, eo(seg(lt, S(8), S(8) + 1.5))), 30, 40, true);
        const e = 1 - seg(lt, S(7) + 0.5, S(8) + 1); flame(1200, 640, 2.2 * (0.4 + 0.6 * e), lt, 1); bigText('Energie', 1200, 760, 70, seg(st, 0.2, 0.6), { color: '#ffb36b' });
        if (lt > S(8)) bigText('kühlt aus', 1200, 860, 64, seg(lt, S(8), S(8) + 0.4), { color: P.cold });
      }],
      [S(9), st => {
        interior(lt, { dim: 0.3 }); const fill = seg(lt, S(10), S(12) + 1.5);
        const g = ctx.createRadialGradient(760, 700, 20, 760, 700, 500); g.addColorStop(0, rgba('#ff9a3c', 0.35)); g.addColorStop(1, rgba('#ff9a3c', 0)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        person(760, 1160, 2.2, Object.assign({ t: lt, mood: 'smile', armL: -0.45, armR: -0.45, breath: true }, CAST.brandt));
        bottle(790, 860, 1.35, fill);
        rr(660, 730, 120, 300, 36, CAST.brandt.coat); line(780, 735, 780, 1020, '#5e4429', 6);
        for (let k = 0; k < 3; k++) { const p = (lt * 1.1 + k / 3) % 1; if (lt > S(10)) circ(800, 700 + p * 110, 9, rgba('#7fd0ff', 1 - p)); }
        clockIcon(1450, 520, 1, `${10 + Math.floor(seg(lt, S(9), D) * 3)}:${String(Math.floor((seg(lt, S(9), D) * 180) % 60)).padStart(2, '0')}`);
      }],
      [S(12), st => {
        const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a1430'); g.addColorStop(1, '#173058'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        pop(560, 560, seg(st, 0, 0.4), () => { rr(260, 400, 600, 320, 30, '#f4f6fa'); txt('BBK', 560, 500, { size: 110, color: '#0d2a5a' }); txt('Bundesamt für', 560, 600, { size: 34, weight: 700, color: '#33415c' }); txt('Bevölkerungsschutz', 560, 645, { size: 34, weight: 700, color: '#33415c' }); });
        [1200, 1400].forEach((x, i) => pop(x, 560, seg(lt, S(13) + i * 0.2, S(13) + i * 0.2 + 0.4), () => { bottle(x, 560, 1.6, 1); txt('1 L', x, 590, { size: 44, color: '#0d2a5a' }); }));
        bigText('2 Liter pro Person und Tag', 960, 860, 70, seg(lt, S(13) + 0.5, S(13) + 0.9), { color: P.yellow });
      }],
    ]);
  },

  s07(lt, S, D) {
    shots(lt, [
      [0, st => {
        interior(lt, { dim: 0.75 }); darken(0.3); crate(900, 780, 1.4, lt > S(1) ? 4 : 6); lockIcon(900, 660, 1.1, lt > S(2) && lt < S(3) ? '#ffe27a' : '#c9a227');
        const n = lt < S(1) ? 212 : lt < S(3) ? 200 : 188; counterTag(1450, 420, `Brezeln: ${n}`, lt > S(1) + 0.2 ? P.alarm : '#fff', 64);
        if (lt > S(1)) bigText('−12', 1450, 560, 80, seg(lt, S(lt > S(3) ? 3 : 1), S(lt > S(3) ? 3 : 1) + 0.4), { color: P.alarm });
      }],
      [S(4), st => { interior(lt, { dim: 0.78 }); darken(0.35); crate(700, 800, 1.2, 4); cup(1250, 760, 1.6, lt, 1, 0.4 + 0.6 * seg(lt, S(5), S(5) + 0.6)); bigText('noch warm', 1250, 500, 70, seg(lt, S(5), S(5) + 0.4), { color: '#ffb36b' }); }],
      [S(6), st => { interior(lt, { dim: 0.85 }); darken(0.45); flame(960, 600, 2.6, lt, 1); crossOut(960, 520, 170, seg(st, 0.3, 0.8)); bigText('?', 960, 520, 260, seg(lt, S(7) + 0.1, S(7) + 0.5), { color: P.yellow }); }],
      [S(8), st => {
        interior(lt, { dim: 0.6 }); darken(0.2);
        const spot = seg(lt, S(9), S(9) + 0.6);
        [[250, 0], [520, 3], [800, 6], [1080, 2]].forEach(([x, i], k) => person(x, 930, 1.1, Object.assign(crowdLook(i), { t: lt, ph: k, look: spot > 0 ? 1 : (k % 2 ? -1 : 1), mood: 'worried', flip: k % 2 === 1 && spot === 0 })));
        darken(spot * 0.45);
        if (spot > 0) { const g = ctx.createRadialGradient(1500, 700, 40, 1500, 700, 420); g.addColorStop(0, rgba('#fff2c2', 0.35 * spot)); g.addColorStop(1, rgba('#fff2c2', 0)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
        person(1500, 930, 1.2, Object.assign({ t: lt, flip: true, mood: spot > 0 ? 'scared' : 'neutral', bag: true }, CAST.bagman));
        if (spot === 0) { bubble(380, 470, 220, 90, 'Psst…', { p: seg(lt, S(8) + 0.2, S(8) + 0.5) }); bubble(960, 420, 260, 90, 'Der da?', { p: seg(lt, S(8) + 0.8, S(8) + 1.1) }); bubble(660, 330, 300, 90, 'Ich sag nur…', { p: seg(lt, S(8) + 1.3, S(8) + 1.6) }); }
      }],
    ]);
  },

  s08(lt, S, D) {
    shots(lt, [
      [0, st => {
        interior(lt, { dim: 0.5 }); seatedRow(lt, { dim: 0.5, skip: [3, 4, 5], mood: lt > S(2) + 0.6 ? 'scared' : 'neutral', look: () => 0.8 });
        const grab = eio(seg(lt, S(4) + 0.1, S(4) + 0.7));
        const leaX = lerp(-250, 860, eio(seg(lt, S(3) - 0.2, S(3) + 1.2)));
        person(1260, 940, 1.15, Object.assign({ t: lt, flip: true, seated: true, mood: grab > 0.5 ? 'o' : 'smile', armR: 0.9 }, CAST.stove));
        const sx = lerp(1080, leaX + 90, grab), sy = lerp(950, 720, grab);
        const fire = lt > S(2) + 0.6 && grab < 0.3 ? 1 : 0;
        if (lt > S(2) && lt < S(2) + 0.6) for (let k = 0; k < 5; k++) circ(1080 + (hash(k + Math.floor(lt * 20)) - 0.5) * 40, 900 - hash(k + 3) * 40, 4, '#ffd34d');
        stoveIcon(sx, sy, 1.1, lt, fire);
        if (lt > S(3) - 0.2) walker(leaX, 1000, 1.2, lt, CAST.lea, { mood: grab > 0 ? 'worried' : 'neutral', speed: leaX < 850 ? 1 : 0 });
        nameTag(leaX, 330, 'Lea', 'Medizinstudentin, 3. Semester', seg(lt, S(3) + 0.6, S(3) + 1.1));
      }],
      [S(5), st => {
        const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a1010'); g.addColorStop(1, '#2c1818'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        // house outline = indoors
        ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(140, 880); ctx.lineTo(140, 470); ctx.lineTo(620, 250); ctx.lineTo(1100, 470); ctx.lineTo(1100, 880); ctx.closePath(); ctx.stroke();
        const icons = [[320, s => flame(320, 700, 1.4, lt, 1)], [620, s => { rr(530, 640, 180, 30, 10, '#444'); for (let k = 0; k < 4; k++) line(540 + k * 50, 640, 540 + k * 50, 670, '#777', 4); line(560, 670, 530, 800, '#444', 8); line(680, 670, 710, 800, '#444', 8); flame(620, 640, 0.6, lt + 2, 1); }], [920, s => stoveIcon(920, 700, 1.3, lt, 1)]];
        icons.forEach(([x, d], i) => { const p = seg(lt, S(6) + i * 0.6, S(6) + i * 0.6 + 0.4); pop(x, 650, p, d); crossOut(x, 640, 110, seg(lt, S(6) + i * 0.6 + 0.4, S(6) + i * 0.6 + 0.9)); });
        txt('in geschlossenen Räumen', 620, 960, { size: 46, color: '#ffd0c8', weight: 700, alpha: seg(lt, S(6) + 1.8, S(6) + 2.2) });
      }],
      [S(7), st => {
        interior(lt, { dim: lerp(0.5, 0.85, seg(lt, S(8), S(8) + 2)) });
        seat(1180, 860, 1.05, 0.6);
        person(1180, 845, 1.1, Object.assign({ t: lt, seated: true, sleep: lt > S(8) + 0.4, mood: 'neutral' }, crowdLook(8)));
        for (let k = 0; k < 9; k++) { const x = 200 + hash(k) * 1500 + Math.sin(lt * 0.4 + k) * 60, y = 300 + hash(k + 9) * 500; ell(x, y, 160, 70, 'rgba(200,210,220,0.10)'); }
        txt('CO', 520, 420, { size: 160, color: 'rgba(220,230,240,0.35)', alpha: seg(st, 0.2, 1) });
        pop(520, 680, seg(st, 0.6, 1), () => { ctx.save(); ctx.strokeStyle = '#e9eef7'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(500, 600); ctx.quadraticCurveTo(560, 700, 540, 730); ctx.quadraticCurveTo(500, 740, 480, 720); ctx.stroke(); ctx.restore(); crossOut(515, 670, 90, seg(st, 1.0, 1.4)); });
        txt('geruchlos', 520, 830, { size: 46, color: '#c9d6ea', alpha: seg(st, 1.2, 1.6) });
        darken(seg(lt, S(8) + 1, D) * 0.5);
      }],
      [S(9), st => {
        exterior(lt, { sky: 'grey', lights: 0, cars: 3, trainX: 1900, snowN: 90, wind: 260, nearTrees: false, after: () => {
          for (let k = 0; k < 4; k++) { const p = (lt * 0.7 + k / 4) % 1; const y = 250 + k * 40; line(-100 + p * 600, y, 60 + p * 600, y, rgba('#ffffff', 0.7 * (1 - p)), 6); }
          stoveIcon(900, 930, 1.2, lt, 1); rr(840, 840, 120, 60, 10, '#555c66');
          person(700, 1000, 1.1, Object.assign({ t: lt, mood: 'smile', breath: true }, CAST.lea)); person(1100, 1000, 1.1, Object.assign({ t: lt, mood: 'smile', flip: true, breath: true }, CAST.stove));
        } });
        txt('Windschatten', 1500, 420, { size: 56, color: '#fff', stroke: '#0b1222', strokeW: 8, alpha: seg(st, 0.6, 1) });
      }],
    ]);
  },

  s09(lt, S, D) {
    const men = [CAST.marco, crowdLook(4), crowdLook(9)];
    shots(lt, [
      [0, st => { exterior(lt, { sky: 'day', lights: 0, cars: 3, trainX: 1950, snowN: 70, nearTrees: false, after: () => men.forEach((m, i) => person(760 + i * 220, 980, 1.1, Object.assign({ t: lt, ph: i, mood: 'neutral', bag: i === 0, breath: true }, m))) }); }],
      [S(2), st => {
        ctx.fillStyle = '#eef3fa'; ctx.fillRect(0, 0, W, H); topTrees(40, 60); topTrain(780, -60, 520);
        const fx = 1560, fy = 300; const p = eo(seg(st, 0.2, 1.8)); ctx.save(); ctx.setLineDash([18, 16]); ctx.strokeStyle = '#d9202e'; ctx.lineWidth = 10; ctx.beginPath(); const N = 40; for (let k = 0; k <= N * p; k++) { const q = k / N; const x = lerp(480, fx, q), y = lerp(780, fy, q) + Math.sin(q * 9) * 40; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.restore();
        pop(fx, fy, seg(st, 1.6, 2), () => { circ(fx, fy - 40, 30, P.alarm); poly([[fx - 22, fy - 30], [fx + 22, fy - 30], [fx, fy]], P.alarm); circ(fx, fy - 40, 11, '#fff'); txt('Fulda', fx, fy - 110, { size: 50, color: '#0d1426' }); });
        bigText('25 km', 1000, 620, 100, seg(st, 0.6, 1), { color: P.ink, stroke: '#ffffff' });
      }],
      [S(3), st => {
        exterior(lt, { sky: 'day', lights: 0, cars: 2, trainX: 900, snowN: 70, nearTrees: false, after: () => {
          person(420, 980, 1.15, Object.assign({ t: lt, mood: 'worried', uniform: true, armR: 1.2 }, CAST.sabine));
          const w = Math.max(0, lt - S(4)); men.forEach((m, i) => { const x = 1000 + i * 200 + w * 170; const s = 1.05 - w * 0.05; if (w > 0) walker(x, 980 - w * 18, Math.max(0.5, s), lt + i, m, { bag: i === 0 }); else person(x, 980, 1.05, Object.assign({ t: lt, ph: i, flip: true, mood: 'neutral', bag: i === 0 }, m)); });
        } });
        bubble(420, 450, 220, 100, 'Nein.', { p: seg(lt, S(3) + 0.1, S(3) + 0.4), size: 50 });
      }],
      [S(5), st => {
        const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a1430'); g.addColorStop(1, '#173058'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        pop(280, 420, seg(lt, S(6), S(6) + 0.4), () => { for (let k = 0; k < 3; k++) { circ(220 + k * 60, 390, 24, '#f2c8a8'); rr(196 + k * 60, 418, 48, 50, 18, CROWD[k + 1]); } txt('nie allein', 280, 520, { size: 40, weight: 700 }); });
        pop(620, 420, seg(lt, S(7), S(7) + 0.4), () => { rr(540, 340, 160, 130, 10, '#f4f6fa'); ctx.save(); ctx.setLineDash([10, 8]); line(560, 450, 680, 360, '#d9202e', 6); ctx.restore(); txt('Route sagen', 620, 520, { size: 40, weight: 700 }); });
        const lv = 1 - 0.5 * eio(seg(lt, S(8), S(8) + 1.8)); pop(560, 760, seg(lt, S(8) - 0.1, S(8) + 0.3), () => { battery(560, 760, 1.2, lv); line(560, 670, 560, 850, '#ffffff', 5); txt('Kraft', 560, 640 - 20, { size: 40, weight: 700 }); });
        if (lv <= 0.51) bigText('UMKEHREN', 560, 930 - 20, 64, seg(lt, S(8) + 1.8, S(8) + 2.2), { color: P.yellow });
        pop(1300, 760, seg(lt, S(9), S(9) + 0.4), () => { rr(1050, 720, 500, 80, 40, '#2a3a5c'); rr(1050, 720, 250, 80, 40, '#7f8ba3'); txt('Weg', 1300, 640 - 20, { size: 40, weight: 700 }); crossOut(1300, 760, 90, seg(lt, S(9) + 0.5, S(9) + 1)); });
      }],
      [S(10), st => { exterior(lt, { sky: 'evening', lights: 0, cars: 2, trainX: 700, snowN: 120, nearTrees: false, after: () => { [0, 1].forEach(i => walker(1500 - st * 140 + i * 150, 980, 1.0, lt * 0.6 + i, men[i + 1], { flip: true, mood: 'sad', speed: 0.5 })); } }); }],
      [S(11), st => {
        const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a1430'); g.addColorStop(1, '#173058'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        const warm = seg(lt, S(12), S(12) + 1); const rub = lt > S(13);
        if (!rub) { footIcon(760, 600, 1.4, 1 - warm, warm); if (warm > 0) { person(1350, 1000, 1.15, Object.assign({ t: lt, mood: 'smile' }, CAST.lea)); } }
        else { const sh = Math.sin(lt * 30) * 18; ctx.save(); ctx.translate(760 + sh, 560); rr(-150, -60, 300, 110, 50, '#f2c8a8'); ctx.restore(); ctx.save(); ctx.translate(760 - sh, 650); rr(-150, -60, 300, 110, 50, '#e3b28c'); ctx.restore(); crossOut(760, 600, 220, seg(lt, S(13), S(13) + 0.5)); bigText(lt > S(14) ? 'NIEMALS REIBEN' : 'NICHT REIBEN', 1340, 600, lt > S(14) ? 92 : 80, seg(lt, lt > S(14) ? S(14) : S(13), (lt > S(14) ? S(14) : S(13)) + 0.4), { color: P.alarm }); }
      }],
      [S(15), st => { exterior(lt, { sky: 'night', lights: 0, cars: 2, trainX: 500, snowN: 160, nearTrees: false, after: () => { for (let k = 0; k < 16; k++) { const q = k / 16; const x = lerp(700, 1700, q), y = lerp(1000, 760, q); const s = lerp(1, 0.35, q); ell(x + (k % 2) * 20 * s, y, 18 * s, 9 * s, rgba('#8ea2bd', seg(st, q * 1.2, q * 1.2 + 0.2))); } } }); nameTag(1700, 560, 'Marco', null, seg(st, 1.2, 1.6)); }],
    ]);
  },

  s10(lt, S, D) {
    shots(lt, [
      [0, st => {
        interior(lt, { dim: 0.92 }); seatedRow(lt, { dim: 0.92, sleep: true, zzz: false });
        let ang; if (lt < S(4)) ang = -1.9 + Math.sin(lt * 0.9) * 0.5; else if (lt < S(5)) ang = lerp(-1.9, -2.3, eio(seg(lt, S(4), S(4) + 0.5))); else ang = lerp(-2.3, -1.25, eio(seg(lt, S(5), S(5) + 0.8)));
        beam(960, 1150, ang, 1100, 0.22, 1);
        if (lt > S(5)) hatch(1240, 960, 1, 0);
        pop(1500, 420, seg(lt, S(2), S(2) + 0.4), () => clockIcon(1500, 380, 1, '03:00'));
        if (lt > S(3) && lt < S(5) + 1) for (let k = 0; k < 3; k++) { const tt = lt - S(3) - k * 0.5; if (tt > 0) txt('kratz', 500 + k * 380 + Math.sin(lt * 20 + k) * 6, 760 + Math.cos(lt * 17 + k) * 6, { size: 60, color: rgba('#e9eef7', clamp(1 - tt * 0.3)), weight: 800 }); }
      }],
      [S(6), st => {
        ctx.fillStyle = '#0d0f14'; ctx.fillRect(0, 0, W, H); rr(0, 0, W, H, 0, '#16191f');
        for (let k = 0; k < 12; k++) line(k * 170, 0, k * 170 - 300, H, '#1c2028', 6);
        const op = eio(seg(st, 0.2, 1.6)); rr(560, 440, 800, 420, 14, '#050608');
        glowEyes(960, 640, 1.6, lt, seg(lt, S(7), S(7) + 0.3));
        ctx.save(); ctx.translate(560, 440); ctx.scale(1, Math.max(0.03, 1 - op)); rr(0, 0, 800, 420, 14, '#6c727d'); line(320, 210, 480, 210, '#3e434b', 14); ctx.restore();
        beam(960, 1200, -1.57, 900, 0.3, 0.8);
      }],
      [S(8), st => {
        ctx.fillStyle = '#0b0c10'; ctx.fillRect(0, 0, W, H); rr(360, 260, 1200, 720, 30, '#1c1a17');
        const g = ctx.createRadialGradient(960, 620, 40, 960, 620, 700); g.addColorStop(0, rgba('#fff2c2', 0.28)); g.addColorStop(1, rgba('#fff2c2', 0)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        rr(500, 820, 900, 140, 40, '#5a4a7a');
        person(960, 900, 1.9, Object.assign({ t: lt, seated: true, mood: lt > S(9) ? 'sad' : 'scared', look: 0 }, CAST.emil));
        nameTag(960, 200, 'Emil', '12 Jahre', seg(st, 0.2, 0.6));
        if (lt > S(9)) { pop(1450, 420, seg(lt, S(9) + 0.2, S(9) + 0.6), () => { circ(1450, 420, 150, '#f4f6fa'); circ(1330, 590, 22, '#f4f6fa'); circ(1290, 640, 12, '#f4f6fa'); ctx.save(); ctx.beginPath(); ctx.arc(1450, 420, 140, 0, 7); ctx.clip(); person(1450, 560, 0.7, Object.assign({ t: lt, mood: 'smile', still: true }, crowdLook(1))); ctx.restore(); }); }
      }],
      [S(10), st => {
        const d = eio(seg(st, 0.1, 0.6)); ctx.save(); ctx.filter = 'grayscale(0.8)'; interior(lt, { dim: d * 0.9 }); ctx.restore();
        person(960, 1000, 1.3, Object.assign({ t: lt, mood: 'scared' }, CAST.emil));
        bubble(1300, 360, 520, 100, 'Wohin bringt man mich?', { p: seg(lt, S(11), S(11) + 0.4), size: 36 });
      }],
      [S(12), st => {
        ctx.fillStyle = '#0b0c10'; ctx.fillRect(0, 0, W, H); rr(360, 260, 1200, 720, 30, '#2a241d');
        const g = ctx.createRadialGradient(760, 620, 40, 760, 620, 700); g.addColorStop(0, rgba('#ffd27a', 0.3)); g.addColorStop(1, rgba('#ffd27a', 0)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        rr(420, 760, 1000, 200, 60, '#6b5a8a');
        const ph = lt < S(13) ? 0 : lt < S(14) ? 1 : 2;
        person(760, 900, 1.9, Object.assign({ t: lt, seated: true, mood: ph === 2 ? 'smile' : 'neutral', armL: ph === 2 ? -0.7 : 0.3, armR: ph === 2 ? -0.7 : 0.3 }, CAST.emil));
        if (ph === 0) { pretzel(1200, 820, 0.8); pretzel(1300, 840, 0.8); beam(1150, 760, -0.4, 400, 0.15, 0.5); }
        if (ph >= 1) cup(1250, 760, 1.4, lt, 1, 0.8);
        if (ph === 2) { bottle(760, 820, 0.75, seg(lt, S(14), S(16))); rr(690, 760, 70, 150, 26, CAST.emil.coat); const gg = ctx.createRadialGradient(760, 680, 20, 760, 680, 260); gg.addColorStop(0, rgba('#ff9a3c', 0.4 * seg(lt, S(15), S(15) + 0.5))); gg.addColorStop(1, rgba('#ff9a3c', 0)); ctx.fillStyle = gg; ctx.fillRect(0, 0, W, H); }
        if (lt > S(16)) { pop(1500, 900, seg(lt, S(16), S(16) + 0.4), () => person(1500, 1000, 1.2, Object.assign({ t: lt, flip: true, mood: 'smile', armL: -0.6, armR: -0.6, holdR: s => bottle(0, 0, 0.6 * s, 0.7) }, CAST.brandt))); }
      }],
    ]);
  },

  s11(lt, S, D) {
    shots(lt, [
      [0, st => {
        interior(lt, { morning: true, dim: 0 });
        [[300, 0], [560, 3], [1360, 6], [1620, 2]].forEach(([x, i], k) => person(x, 1000, 1.05, Object.assign(crowdLook(i), { t: lt, ph: k, look: k < 2 ? 1 : -1, mood: lt > S(1) ? 'smile' : 'neutral' })));
        person(1120, 1000, 1.15, Object.assign({ t: lt, flip: true, mood: lt > S(1) ? 'smile' : 'neutral', look: -1, armR: lt > S(2) ? lerp(0.2, 1.1, eio(seg(lt, S(2), S(2) + 0.8))) : 0.2 }, CAST.brandt));
        person(860, 1000, 1.3, Object.assign({ t: lt, mood: lt > S(1) ? 'smile' : 'worried', scarf: lt > S(2) + 0.8 ? '#c0392b' : null }, CAST.emil));
        if (lt > S(3)) { dog(620, 955, 0.8, lt, { flip: false }); heart(680, 830, 0.9 * backOut(seg(lt, S(3) + 0.3, S(3) + 0.7))); }
      }],
      [S(4), st => {
        interior(lt, { morning: true }); darken(0.15);
        rr(220, 230, 1000, 640, 20, '#e9edf2'); rr(220, 230, 1000, 26, 10, '#9aa3ae');
        const cols = [['SCHNEE', S(5)], ['WACHE', S(5) + 1.2], ['MEDIKAMENTE', S(6)]];
        cols.forEach(([h, t0], i) => { const x = 380 + i * 330; txt(h, x, 320, { size: 38, color: '#1d2b44', alpha: seg(lt, t0, t0 + 0.3) }); line(x - 140, 350, x + 140, 350, rgba('#1d2b44', seg(lt, t0, t0 + 0.3)), 3); for (let r = 0; r < 4; r++) { const tt = t0 + 0.25 + r * 0.25; txt(['Lea', 'Marco*', 'Emil', 'Brandt', 'Sabine', 'Kurt'][(i * 2 + r) % 6].replace('*', ''), x - 40, 410 + r * 100, { size: 34, weight: 600, color: '#33415c', alpha: seg(lt, tt, tt + 0.2), font: 'JetBrains Mono' }); check(x + 90, 410 + r * 100, 0.8, seg(lt, tt + 0.1, tt + 0.4)); } });
        person(1450, 1000, 1.2, Object.assign({ t: lt, uniform: true, mood: 'smile', flip: true, armR: 1.3 }, CAST.sabine));
      }],
      [S(7), st => {
        const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a1430'); g.addColorStop(1, '#1d3a66'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        const cx = 640, cy = 600, R = 280, n = 10; const pts = [...Array(n)].map((_, k) => [cx + Math.cos(k / n * 6.283 - 1.57) * R, cy + Math.sin(k / n * 6.283 - 1.57) * R * 0.8]);
        const lp = seg(lt, S(8), S(8) + 1.6); pts.forEach((a, i) => pts.forEach((b, j) => { if (j > i && (j - i) % 3 === 1) { const q = clamp(lp * 2 - (i + j) / (2 * n)); if (q > 0) line(a[0], a[1], lerp(a[0], b[0], q), lerp(a[1], b[1], q), rgba('#ffcc2e', 0.6), 4); } }));
        pts.forEach(([x, y], k) => pop(x, y, seg(st, k * 0.06, k * 0.06 + 0.3), () => { circ(x, y - 18, 24, SKINS[k % 6]); rr(x - 28, y + 8, 56, 50, 20, CROWD[k]); }));
        for (let k = 0; k < 6; k++) { const t0 = S(9) + k * 0.25; heart(cx + (hash(k) - 0.5) * 380, cy + (hash(k + 4) - 0.5) * 280 - seg(lt, t0, t0 + 3) * 60, 0.8 * backOut(seg(lt, t0, t0 + 0.4))); }
        txt('Katastrophenforschung:', 1400, 620, { size: 44, weight: 700, color: '#c9d6ea', alpha: seg(lt, S(10), S(10) + 0.4) });
        txt('Panik ist die Ausnahme.', 1400, 690, { size: 52, color: '#fff', alpha: seg(lt, S(10) + 0.3, S(10) + 0.7) });
      }],
    ]);
  },

  s12(lt, S, D) {
    shots(lt, [
      [0, st => { exterior(lt, { sky: 'day', lights: 0, cars: 3, trainX: 1950, snowN: 60, nearTrees: false, after: () => { person(860, 990, 1.25, Object.assign({ t: lt, mood: 'smile', armR: 2.4 }, CAST.lea)); } }); pop(860, 520, seg(lt, S(1), S(1) + 0.4), () => bulb(860, 470, 0.9, 1)); }],
      [S(2), st => {
        ctx.fillStyle = '#eef3fa'; ctx.fillRect(0, 0, W, H); topTrees(70, 30); topTrain(230);
        for (let k = 0; k < 10; k++) { const p = seg(lt, S(2) + k * 0.12, S(2) + k * 0.12 + 0.4); pop(260 + k * 50, 420, p, () => rr(220 + k * 50, 380, 80, 50, 6, k % 2 ? '#ff7a1a' : '#f5c242')); }
        const strip = (pts, p) => { if (p <= 0) return; ctx.save(); ctx.strokeStyle = '#f5c242'; ctx.lineWidth = 46; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.shadowColor = 'rgba(0,0,0,0.25)'; ctx.shadowBlur = 8; ctx.beginPath(); const n = pts.length - 1; const m = p * n; pts.forEach((q, i) => { if (i === 0) ctx.moveTo(q[0], q[1]); else if (i <= m) ctx.lineTo(q[0], q[1]); else if (i - 1 < m) { const f = m - (i - 1); const a = pts[i - 1]; ctx.lineTo(lerp(a[0], q[0], f), lerp(a[1], q[1], f)); } }); ctx.stroke(); ctx.restore(); };
        const Sx = (x) => [[x + 160, 560], [x, 560], [x, 690], [x + 160, 690], [x + 160, 820], [x, 820]];
        strip(Sx(560), seg(lt, 8.115, 8.6)); strip([[880, 560], [1040, 560], [1040, 820], [880, 820], [880, 560]], seg(lt, 8.882, 9.37)); strip(Sx(1200), seg(lt, 9.648, 10.1));
      }],
      [S(5), st => {
        const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a1430'); g.addColorStop(1, '#173058'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        bigText('3 × = NOTRUF', 560, 300, 80, seg(lt, S(6), S(6) + 0.4), { color: P.yellow });
        for (let k = 0; k < 3; k++) { const x = 300 + k * 260; pop(x, 520, seg(lt, 14.64 + k * 0.1, 14.84 + k * 0.1), () => flame(x, 560, 1.1, lt + k, 1)); pop(x, 690, seg(lt, 15.57 + k * 0.1, 15.77 + k * 0.1), () => { rr(x - 50, 660, 100, 50, 25, '#c9d2de'); circ(x - 40, 685, 30, '#c9d2de'); circ(x - 40, 685, 12, '#7b8594'); }); pop(x, 840, seg(lt, 16.71 + k * 0.1, 16.91 + k * 0.1), () => { circ(x, 840, 30, '#fff6c8'); circ(x, 840, 60, 'rgba(255,246,200,0.25)'); }); }
      }],
      [S(8), st => {
        const m = morse(lt, 21.99);
        exterior(lt, { sky: 'evening', lights: 0, cars: 3, trainX: 1950, snowN: 80, nearTrees: false, after: () => { snowPile(760, 780, 500, 140); person(760, 700, 1.0, Object.assign({ t: lt, mood: 'neutral', armR: 2.3, scarf: '#c0392b' }, CAST.emil)); if (m.on) { circ(810, 520, 40, rgba('#fff6c8', 0.9)); beam(810, 520, -0.55, 1400, 0.12, 1); } } });
        const syms = '···———···'; for (let k = 0; k < 9; k++) txt(syms[k] === '·' ? '•' : '—', 1080 + k * 70, 420, { size: 64, color: k < m.idx ? P.yellow : 'rgba(255,255,255,0.25)' });
      }],
    ]);
  },

  s13(lt, S, D) {
    shots(lt, [
      [0, st => { exterior(lt, { sky: 'dawn', lights: 0, cars: 4, trainX: 1800, snowN: 40, wind: 10 }); pop(1450, 300, seg(lt, S(1), S(1) + 0.4), () => clockIcon(1450, 260, 0.9, '06:10')); }],
      [S(2), st => {
        exterior(lt, { sky: 'dawn', lights: 0, cars: 4, trainX: 1800, snowN: 40, wind: 10, nearTrees: false, after: () => { const px = lerp(2400, 1250, eo(seg(lt, S(3), S(3) + 2.4))); plow(px, 960, 1.0, lt, false); } });
        const hx = lerp(-400, 900, eo(seg(st, 0, 2.8))); helicopter(hx, 250 + Math.sin(lt * 2) * 12, 1.0, lt);
        if (st < 2) txt('brrrrr', 760, 520, { size: 54, color: 'rgba(255,255,255,0.6)', alpha: 1 - st / 2 });
      }],
      [S(4), st => { sky('dawn', lt); ground(780); plow(1050, 1180, 2.4, lt, true); nameTag(1500, 260, 'Marco', null, seg(st, 0.8, 1.2)); }],
      [S(5), st => {
        ctx.fillStyle = '#eef3fa'; ctx.fillRect(0, 0, W, H); topTrees(40, 60); topTrain(780, -60, 520);
        ctx.save(); ctx.strokeStyle = '#5ed36b'; ctx.lineWidth = 10; ctx.setLineDash([18, 16]); ctx.beginPath(); for (let k = 0; k <= 40; k++) { const q = k / 40; const x = lerp(480, 1560, q), y = lerp(780, 300, q) + Math.sin(q * 9) * 40; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.restore();
        txt('Fulda', 1560, 200, { size: 50, color: '#0d1426' }); check(1560, 300, 1.6, seg(st, 0.2, 0.7));
        pop(960, 560, seg(lt, S(6), S(6) + 0.4), () => { rr(760, 420, 400, 300, 30, '#ffffff'); rr(910, 460, 100, 220, 10, P.red); rr(850, 520, 220, 100, 10, P.red); txt('11 Tage', 960, 790, { size: 70, color: '#0d1426', stroke: '#ffffff' }); });
        for (let k = 0; k < 4; k++) bubble(1500 - k * 40, 520 + k * 110, 470, 84, 'Wo steht der ICE?', { p: seg(lt, S(7) + k * 0.5, S(7) + k * 0.5 + 0.3), size: 36 });
      }],
      [S(8), st => {
        exterior(lt, { sky: 'dawn', lights: 0, cars: 3, trainX: 1700, doorOpen: true, snowN: 30, wind: 10, nearTrees: false, after: () => { for (let k = 0; k < 5; k++) { const x = 700 + (st * 120 + k * 230) % 1300; walker(x, 1000, 0.85, lt + k, crowdLook(k + 2), { mood: 'smile' }); } } });
        speaker(960, 180, 1, lt, seg(lt, S(8) + 1.2, S(8) + 1.4)); if (lt > S(8) + 1.2) for (let k = 0; k < 3; k++) txt('*knack*', 1150 + k * 10, 160 + k * 6, { size: 40, color: 'rgba(255,255,255,0.5)', alpha: 1 - seg(lt, S(8) + 1.2, S(8) + 2.4) });
      }],
      [S(9), st => {
        interior(lt, { morning: true });
        person(760, 1000, 1.35, Object.assign({ t: lt, uniform: true, mood: lt > S(12) ? 'smile' : 'neutral', armR: 2.4, holdR: s => { rr(-12 * s, -50 * s, 24 * s, 60 * s, 8 * s, '#222'); circ(0, -56 * s, 16 * s, '#444'); } }, CAST.sabine));
        battery(400, 340, 0.4, 0.06);
        const ann = '„Sehr geehrte Fahrgäste. Wir bitten um Ihr Verständnis für die Verspätung von 30 Tagen. Und bitte vergessen Sie Ihr Gepäck nicht.“';
        const ap = seg(lt, S(10), D - 0.3); if (ap > 0) { const lines = wrap(ann, 760, '700 40px Inter'); rr(1040, 300, 820, 70 + lines.length * 54, 24, 'rgba(10,16,36,0.9)'); const tl = typed(ann, ap); let used = 0; lines.forEach((l, i) => { const part = tl.slice(used, used + l.length); used += l.length + 1; txt(part, 1080, 350 + i * 54, { size: 40, weight: 700, align: 'left', color: '#e9eef7' }); }); }
        if (lt > S(12)) pop(1450, 880, seg(lt, S(12), S(12) + 0.4), () => { rr(1330, 760, 240, 200, 24, '#2f5fb3'); rr(1400, 720, 100, 50, 14, '#1d3d78'); });
      }],
    ]);
  },

  s14(lt, S, D) {
    if (lt > D + 0.6) { // end card
      const e = seg(lt, D + 0.6, D + 1.2); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#060d22'); g.addColorStop(1, '#14284f'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); snowfall(lt, 120, 40, 0.5);
      fadeIn(e, () => { rails(820, -50, W + 50); train(1500, 820, { s: 0.55, cars: 3, lights: 1, snowRoof: 1 }); txt('Fiktive Geschichte.', 960, 300, { size: 64 }); txt('Sicherheitstipps nach Empfehlungen des BBK.', 960, 390, { size: 44, weight: 600, color: '#c9d6ea' }); txt('Im Notfall: 112', 960, 520, { size: 72, color: P.yellow }); });
      return;
    }
    shots(lt, [
      [0, st => {
        const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a1430'); g.addColorStop(1, '#173058'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        rr(360, 170, 1200, 660, 30, 'rgba(255,255,255,0.06)'); txt('FAHRGASTRECHTE', 960, 250, { size: 54, color: P.yellow, ls: 8, alpha: seg(st, 0, 0.3) });
        const rows = [[S(1), 'ab 60 Min. Verspätung', '25 %', '#5ed36b'], [S(2), 'ab 120 Min. Verspätung', '50 %', '#5ed36b'], [S(3), '30 Tage Verspätung', '???', P.alarm]];
        rows.forEach(([t0, a, b, c], i) => { const y = 400 + i * 150; const p = seg(lt, t0, t0 + 0.35); fadeIn(p, () => { txt(a, 440, y, { size: 50, align: 'left', weight: 700 }); }); bigText(b, 1400, y, 72, seg(lt, t0 + 0.6, t0 + 1), { color: c }); });
      }],
      [S(4), st => {
        const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0b0c10'); g.addColorStop(1, '#1d2230'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        rr(260, 640, 640, 300, 10, '#050608'); ctx.save(); ctx.beginPath(); ctx.rect(200, 300, 760, 350); ctx.clip(); person(580, 730, 1.3, Object.assign({ t: lt, seated: true, mood: 'o', look: 0.8 }, CAST.emil)); ctx.restore(); rr(240, 620, 680, 40, 8, '#6c727d');
        pop(1380, 420, seg(st, 0.3, 0.7), () => { rr(1130, 360, 500, 120, 60, '#c0392b'); txt('VERRATEN', 1380, 422, { size: 54 }); });
        pop(1380, 600, seg(st, 0.6, 1.0), () => { rr(1130, 540, 500, 120, 60, '#2e9e5b'); txt('VERSTECKEN', 1380, 602, { size: 54 }); });
        pop(1380, 820, seg(lt, S(5), S(5) + 0.4), () => { rr(1200, 750, 360, 140, 40, '#f4f6fa'); poly([[1260, 885], [1300, 885], [1250, 930]], '#f4f6fa'); for (let k = 0; k < 3; k++) circ(1320 + k * 60, 820, 14 + Math.max(0, Math.sin(lt * 6 - k)) * 4, '#5b6575'); });
      }],
    ]);
  },
};
