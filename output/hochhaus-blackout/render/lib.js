// Drawing library for "30 Tage im ICE". Deterministic: everything is a pure function of time.
const W = 1920, H = 1080;
const MAIN = document.getElementById('c');
let ctx = MAIN.getContext('2d');

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, p) => a + (b - a) * p;
const eo = p => 1 - Math.pow(1 - clamp(p), 3);
const eio = p => { p = clamp(p); return p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
const seg = (t, a, b) => clamp((t - a) / (b - a));
const backOut = p => { p = clamp(p); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); };
function hash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function hex2rgb(h) { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); }
function mix(a, b, p) { const A = hex2rgb(a), B = hex2rgb(b); p = clamp(p); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * p)).join(',')})`; }
function rgba(h, a) { const c = hex2rgb(h); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; }

function rr(x, y, w, h, r, fill) { ctx.beginPath(); ctx.roundRect(x, y, w, h, Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2))); if (fill) ctx.fillStyle = fill; ctx.fill(); }
function circ(x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, Math.PI * 2); if (fill) ctx.fillStyle = fill; ctx.fill(); }
function ell(x, y, rx, ry, fill, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, Math.PI * 2); if (fill) ctx.fillStyle = fill; ctx.fill(); }
function line(x1, y1, x2, y2, color, w = 4, cap = 'round') { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = cap; ctx.stroke(); }
function poly(pts, fill) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); if (fill) ctx.fillStyle = fill; ctx.fill(); }

function txt(s, x, y, o = {}) {
  ctx.save();
  ctx.font = `${o.weight || 800} ${o.size || 48}px ${o.font || 'Inter'}`;
  ctx.textAlign = o.align || 'center'; ctx.textBaseline = o.base || 'middle';
  if (o.alpha !== undefined) ctx.globalAlpha *= clamp(o.alpha);
  if (o.ls) ctx.letterSpacing = o.ls + 'px';
  if (o.stroke) { ctx.lineJoin = 'round'; ctx.lineWidth = o.strokeW || 10; ctx.strokeStyle = o.stroke; ctx.strokeText(s, x, y); }
  if (o.glow) { ctx.shadowColor = o.glow; ctx.shadowBlur = o.glowB || 30; }
  ctx.fillStyle = o.color || '#fff'; ctx.fillText(s, x, y);
  ctx.restore();
}
function wrap(s, maxW, font) { ctx.save(); ctx.font = font; const words = s.split(' '); const lines = []; let cur = ''; for (const w of words) { const test = cur ? cur + ' ' + w : w; if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; } else cur = test; } if (cur) lines.push(cur); ctx.restore(); return lines; }
// pop-in scale helper around a point
function pop(x, y, p, fn) { if (p <= 0) return; const k = backOut(p); ctx.save(); ctx.globalAlpha *= clamp(p * 3); ctx.translate(x, y); ctx.scale(k, k); ctx.translate(-x, -y); fn(); ctx.restore(); }
function fadeIn(p, fn) { if (p <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(p); fn(); ctx.restore(); }

// ---------- palette ----------
const P = {
  night1: '#0a1430', night2: '#1c3463', snow: '#eef3fa', snowShade: '#c9d6e8',
  tree1: '#0e2036', tree2: '#183250', tree3: '#24476d', ice: '#f2f4f7', iceShade: '#cfd5de', red: '#d9202e',
  win: '#18202e', warm: '#ffd27a', yellow: '#ffcc2e', alarm: '#ff4b4b', ink: '#0d1426', cold: '#6fc3ff'
};
const SKIES = {
  night: ['#060d22', '#1a2f5c'], dusk: ['#1b2550', '#6d5a8c'], day: ['#8fa6bf', '#d7e0ea'],
  evening: ['#141c3d', '#c0684f'], dawn: ['#2b3a6b', '#f2a07b'], grey: ['#7d8ea3', '#c3ceda']
};

// ---------- environment ----------
function sky(kind, t) {
  const [a, b] = SKIES[kind] || SKIES.night;
  const g = ctx.createLinearGradient(0, 0, 0, 780); g.addColorStop(0, a); g.addColorStop(1, b);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (kind === 'night' || kind === 'dusk') {
    for (let i = 0; i < 90; i++) { const tw = 0.5 + 0.5 * Math.sin(t * 2 + i * 3.1); circ(hash(i) * W, hash(i + 50) * 520, 1 + hash(i + 9) * 1.8, rgba('#ffffff', 0.25 + 0.5 * tw * hash(i + 3))); }
    circ(1560, 170, 58, rgba('#f5f1dc', kind === 'night' ? 0.95 : 0.6)); circ(1584, 158, 56, SKIES[kind][0]);
  }
  if (kind === 'dawn') { const g2 = ctx.createRadialGradient(1300, 760, 20, 1300, 760, 700); g2.addColorStop(0, 'rgba(255,214,150,0.9)'); g2.addColorStop(1, 'rgba(255,214,150,0)'); ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H); }
}
function treeShape(x, y, h, color, snowy = true) {
  const w = h * 0.42;
  for (let k = 0; k < 3; k++) { const yy = y - h * (0.18 + k * 0.27), ww = w * (1 - k * 0.24); poly([[x - ww, yy + h * 0.1], [x, yy - h * 0.36], [x + ww, yy + h * 0.1]], color); if (snowy) poly([[x - ww * 0.55, yy - h * 0.08], [x, yy - h * 0.36], [x + ww * 0.55, yy - h * 0.08], [x, yy - h * 0.16]], rgba('#eef3fa', 0.55)); }
  rr(x - h * 0.035, y - h * 0.2, h * 0.07, h * 0.2, 2, '#0a1222');
}
function forest(baseY, scale, color, seed, scroll = 0, density = 14, snowy = true) {
  const tile = W + 400; const off = ((scroll % tile) + tile) % tile;
  for (let i = 0; i < density; i++) {
    const xx = hash(seed + i) * tile - off; const hh = scale * (0.7 + hash(seed + i + 40) * 0.6);
    for (const dx of [0, tile]) { const X = xx + dx - 200; if (X > -200 && X < W + 200) treeShape(X, baseY + hash(seed + i + 7) * 12, hh, color, snowy); }
  }
}
function ground(y, color = P.snow, shade = P.snowShade) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, y); for (let x = 0; x <= W; x += 60) ctx.lineTo(x, y + Math.sin(x * 0.01) * 6); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  const g = ctx.createLinearGradient(0, y, 0, H); g.addColorStop(0, rgba('#ffffff', 0)); g.addColorStop(1, rgba(shade.length === 7 ? shade : '#c9d6e8', 0.5)); ctx.fillStyle = g; ctx.fillRect(0, y, W, H - y);
}
function snowfall(t, n = 160, speed = 60, alpha = 0.85, wind = 30) {
  for (let i = 0; i < n; i++) {
    const z = 0.4 + hash(i + 77) * 1.2;
    const x = ((hash(i) * (W + 200) + t * wind * z + Math.sin(t * 0.8 + i) * 25) % (W + 200)) - 100;
    const y = ((hash(i + 500) * (H + 100) + t * speed * z) % (H + 100)) - 50;
    circ(x, y, 1.6 * z + 0.6, rgba('#ffffff', alpha * (0.4 + 0.6 * hash(i + 3))));
  }
}
function rails(y, x0 = -50, x1 = W + 50, scroll = 0) {
  for (let x = x0 - (scroll % 60); x < x1; x += 60) rr(x, y + 2, 34, 10, 3, '#5b4a3f');
  line(x0, y, x1, y, '#8b96a5', 5); line(x0, y + 8, x1, y + 8, '#6d7786', 3);
}
// ICE train side view. x = nose tip (right end), y = rail top. lights 0..1
function train(x, y, o = {}) {
  const s = o.s || 1, n = o.cars || 6, L = 560 * s, Hh = 165 * s, gap = 12 * s, lights = o.lights ?? 1, snowR = o.snowRoof ?? 1;
  for (let i = 0; i < n; i++) {
    const x1 = x - i * (L + gap), x0 = x1 - L; if (x1 < -50 || x0 > W + 50) continue;
    const top = y - Hh - 22 * s, bot = y - 26 * s;
    // bogies
    for (const bx of [x0 + 90 * s, x1 - 90 * s]) { rr(bx - 60 * s, bot - 4 * s, 120 * s, 22 * s, 6 * s, '#2a2f38'); circ(bx - 32 * s, y - 9 * s, 13 * s, '#1a1d23'); circ(bx + 32 * s, y - 9 * s, 13 * s, '#1a1d23'); }
    ctx.fillStyle = P.ice;
    if (i === 0) {
      ctx.beginPath(); ctx.moveTo(x0, top); ctx.lineTo(x1 - 200 * s, top); ctx.bezierCurveTo(x1 - 70 * s, top + 4 * s, x1, bot - 80 * s, x1, bot - 20 * s); ctx.lineTo(x1, bot); ctx.lineTo(x0, bot); ctx.closePath(); ctx.fill();
      // windshield
      ctx.fillStyle = mix('#1b2433', '#5a6b84', 0.3); ctx.beginPath(); ctx.moveTo(x1 - 175 * s, top + 14 * s); ctx.bezierCurveTo(x1 - 90 * s, top + 18 * s, x1 - 40 * s, top + 60 * s, x1 - 28 * s, top + 78 * s); ctx.lineTo(x1 - 120 * s, top + 78 * s); ctx.closePath(); ctx.fill();
      circ(x1 - 22 * s, bot - 34 * s, 7 * s, lights > 0.2 ? rgba('#fffbe0', lights) : '#666');
    } else if (i === n - 1 && o.tail !== false) {
      ctx.beginPath(); ctx.moveTo(x1, top); ctx.lineTo(x0 + 200 * s, top); ctx.bezierCurveTo(x0 + 70 * s, top + 4 * s, x0, bot - 80 * s, x0, bot - 20 * s); ctx.lineTo(x0, bot); ctx.lineTo(x1, bot); ctx.closePath(); ctx.fill();
    } else rr(x0, top, L, bot - top, 14 * s);
    // shade under
    ctx.fillStyle = P.iceShade; ctx.fillRect(x0 + (i === n - 1 ? 60 * s : 0), bot - 16 * s, L - (i === 0 ? 60 * s : 0) - (i === n - 1 ? 60 * s : 0), 16 * s);
    // stripe
    ctx.fillStyle = P.red; ctx.fillRect(x0 + (i === n - 1 ? 40 * s : 0), bot - 40 * s, L - (i === 0 ? 30 * s : 0) - (i === n - 1 ? 40 * s : 0), 11 * s);
    // windows
    const wx0 = x0 + (i === n - 1 ? 200 : 46) * s, wx1 = x1 - (i === 0 ? 230 : 46) * s;
    for (let wx = wx0; wx + 52 * s <= wx1; wx += 72 * s) {
      const li = o.carLights ? o.carLights[i] : lights;
      const flick = li > 0 && li < 1 ? (hash(Math.floor(wx) + i) > li ? 0 : 1) : 1;
      rr(wx, top + 34 * s, 54 * s, 52 * s, 8 * s, mix(P.win, o.warmColor || P.warm, li * flick * (0.75 + 0.25 * hash(wx))));
    }
    // door
    if (i > 0 || n === 1) { const dx = x0 + 18 * s; rr(dx, top + 26 * s, 26 * s, bot - top - 44 * s, 5 * s, o.doorOpen && i === 1 ? '#2b3240' : '#dfe3ea'); }
    // roof snow
    if (snowR > 0) { ctx.fillStyle = rgba('#ffffff', snowR); ctx.beginPath(); ctx.moveTo(x0 + 6 * s, top + 4 * s); for (let k = 0; k <= 12; k++) { const xx = x0 + (i === 0 ? 0 : 6 * s) + k * (L - 12 * s - (i === 0 ? 150 * s : 0)) / 12; ctx.lineTo(xx, top - (6 + 7 * hash(k + i * 13)) * s * snowR); } ctx.lineTo(x1 - (i === 0 ? 150 * s : 6 * s), top + 4 * s); ctx.closePath(); ctx.fill(); }
    if (o.panto && i === 1) { const px = x0 + L * 0.5; line(px - 30 * s, top - 2 * s, px, top - 70 * s, '#3c4350', 4 * s); line(px, top - 70 * s, px + 30 * s, top - 110 * s, '#3c4350', 4 * s); line(px + 5 * s, top - 110 * s, px + 55 * s, top - 110 * s, '#3c4350', 5 * s); }
  }
}
function catenary(y, glow = 0, t = 0, scroll = 0) {
  for (let x = -((scroll % 520) + 520) % 520; x < W + 100; x += 520) { rr(x, y - 20, 12, 500, 3, '#3c4350'); line(x + 6, y + 6, x + 90, y + 6, '#3c4350', 6); }
  line(-20, y + 22, W + 20, y + 22, '#2b313b', 3);
  if (glow > 0) { ctx.save(); ctx.shadowColor = P.yellow; ctx.shadowBlur = 30 * glow; line(-20, y + 22, W + 20, y + 22, rgba('#ffe27a', glow), 4); ctx.restore();
    for (let k = 0; k < 6; k++) { const px = ((t * 900 + k * 360) % (W + 200)) - 100; circ(px, y + 22, 7, rgba('#fff3b0', glow)); } }
}
function lightning(x1, y1, x2, y2, t, seed, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.shadowColor = '#9fd4ff'; ctx.shadowBlur = 25; ctx.beginPath(); ctx.moveTo(x1, y1);
  const n = 8; for (let k = 1; k < n; k++) { const p = k / n; ctx.lineTo(lerp(x1, x2, p) + (hash(seed + k + Math.floor(t * 14)) - 0.5) * 60, lerp(y1, y2, p) + (hash(seed + k * 7 + Math.floor(t * 14)) - 0.5) * 30); }
  ctx.lineTo(x2, y2); ctx.strokeStyle = rgba('#e8f6ff', a); ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
}
// exterior composition
function exterior(t, o = {}) {
  const k = o.sky || 'night'; sky(k, t);
  const sc = o.scroll || 0;
  const far = { night: '#132a4a', dusk: '#2a3a66', day: '#6f8aa6', grey: '#6d8199', evening: '#2a2f55', dawn: '#4a5384' }[k] || P.tree3;
  const mid = { night: P.tree1, dusk: '#16274a', day: '#3d5a75', grey: '#3c5670', evening: '#161d3a', dawn: '#26305a' }[k] || P.tree2;
  forest(560, 170, far, 1, sc * 0.2, 22);
  forest(640, 260, mid, 100, sc * 0.45, 13);
  ground(o.groundY || 700, k === 'night' ? '#cfdbec' : P.snow);
  if (o.cat) catenary(310, o.catGlow || 0, t, sc);
  if (o.train !== false) { rails(745, -50, W + 50, sc); train(o.trainX ?? 1780, 745, { s: o.trainS || 1, cars: o.cars || 5, lights: o.lights ?? 1, panto: o.cat, doorOpen: o.doorOpen, warmColor: o.warmColor }); }
  if (o.after) o.after();
  if (o.nearTrees !== false) forest(1150, 420, k === 'day' || k === 'grey' ? '#20364d' : '#070f1f', 300, sc * 1.6, 5);
  snowfall(t, o.snowN ?? 160, o.snowSpeed || 60, 0.8, o.wind ?? 30);
}

// ---------- interior ----------
function interior(t, o = {}) {
  const dim = o.dim || 0;
  ctx.fillStyle = mix('#d8d2c4', '#262b36', dim * 0.9); ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = mix('#bfb8a8', '#1d212b', dim * 0.9); ctx.fillRect(0, 0, W, 150);
  rr(160, 70, W - 320, 18, 9, mix('#fffbea', '#3a3f4a', dim)); // light strip
  if (dim < 0.95) { const g = ctx.createRadialGradient(W / 2, 80, 10, W / 2, 80, 900); g.addColorStop(0, rgba('#fff4d0', 0.35 * (1 - dim))); g.addColorStop(1, rgba('#fff4d0', 0)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  line(0, 200, W, 200, mix('#8d8676', '#151820', dim), 8); // luggage rack
  const outside = o.morning ? ['#7f97b6', '#c6d3e2'] : ['#07102a', '#1b2f5a'];
  for (let i = 0; i < 4; i++) {
    const x = 110 + i * 450, y = 240, w = 360, h = 300;
    rr(x - 12, y - 12, w + 24, h + 24, 46, mix('#9e978a', '#151820', dim));
    ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 38); ctx.clip();
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, outside[0]); g.addColorStop(1, outside[1]); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = o.morning ? '#4d6683' : '#0b1a33'; for (let k = 0; k < 4; k++) treeShape(x + 40 + k * 100 + hash(k + i) * 30, y + h - 40, 140 + hash(k * 3 + i) * 60, ctx.fillStyle);
    ctx.fillStyle = '#e8eef6'; ctx.fillRect(x, y + h - 45, w, 45);
    for (let k = 0; k < 24; k++) { const yy = y + ((hash(k + i * 30) * h + t * 50 * (0.6 + hash(k))) % h); circ(x + hash(k * 7 + i) * w + Math.sin(t + k) * 8, yy, 2.4, rgba('#ffffff', 0.8)); }
    if (o.frost) { const fg = ctx.createRadialGradient(x + w / 2, y + h / 2, h * 0.25, x + w / 2, y + h / 2, h * 0.75); fg.addColorStop(0, rgba('#ffffff', 0)); fg.addColorStop(1, rgba('#eaf4ff', 0.75 * o.frost)); ctx.fillStyle = fg; ctx.fillRect(x, y, w, h); }
    ctx.restore();
    if (o.curtain) { const c = eio(o.curtain); rr(x - 14, y - 16, (w / 2 + 14) * c, h + 30, 10, '#7a3b3b'); rr(x + w + 14 - (w / 2 + 14) * c, y - 16, (w / 2 + 14) * c, h + 30, 10, '#7a3b3b'); }
  }
  ctx.fillStyle = mix('#6a6f7c', '#14161c', dim * 0.9); ctx.fillRect(0, 860, W, 220); // floor
  ctx.fillStyle = mix('#5b606c', '#101217', dim * 0.9); ctx.fillRect(0, 860, W, 14);
}
function seat(x, y, s = 1, dim = 0) { rr(x - 70 * s, y - 170 * s, 140 * s, 190 * s, 26 * s, mix('#3a4f86', '#141a2c', dim * 0.8)); rr(x - 74 * s, y - 182 * s, 148 * s, 30 * s, 14 * s, mix('#2e3f6c', '#10141f', dim * 0.8)); }
function darken(a, color = '#050a18') { if (a <= 0) return; ctx.fillStyle = rgba(color, a); ctx.fillRect(0, 0, W, H); }

// ---------- characters ----------
const CAST = {
  sabine: { coat: '#9b1c2c', hair: '#5a3b22', style: 'cap', cap: '#7f1422', skin: '#f0c29e' },
  brandt: { coat: '#7a5a3a', hair: '#d4d8de', style: 'short', glasses: true, skin: '#f2c8a8' },
  lea: { coat: '#2f8f6b', hair: '#c4762b', style: 'pony', skin: '#f6d0b0' },
  marco: { coat: '#2f5fb3', hair: '#3a2a1e', style: 'beanie', cap: '#e0a62a', skin: '#e3b28c' },
  emil: { coat: '#f2b631', hair: '#3a2a1e', style: 'short', kid: true, skin: '#f6d2b5' },
  bagman: { coat: '#454c5c', hair: '#141414', style: 'short', skin: '#c99a76' },
  stove: { coat: '#8a6d9e', hair: '#7a4a2a', style: 'short', skin: '#f0c4a0', beard: true },
};
const CROWD = ['#c0573e', '#4c7a9e', '#7c8b4a', '#a26b9c', '#d19a3a', '#5d6d7e', '#3e8e8a', '#b04a5a', '#6b5b95', '#8d6e63'];
const HAIRS = ['#2b1d14', '#5a3b22', '#a87b4f', '#d9c08a', '#1a1a1a', '#8f8f8f', '#6b2f1f'];
const SKINS = ['#f2c8a8', '#e3b28c', '#c99a76', '#f6d2b5', '#a8754f', '#f0c29e'];
function crowdLook(i) { return { coat: CROWD[i % CROWD.length], hair: HAIRS[(i * 3) % HAIRS.length], skin: SKINS[(i * 5) % SKINS.length], style: ['short', 'bun', 'short', 'pony', 'beanie', 'short'][i % 6], cap: CROWD[(i + 4) % CROWD.length] }; }

function arm(x, y, ang, s, coat, skin, holding) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); rr(-12 * s, -6 * s, 24 * s, 86 * s, 12 * s, coat); circ(0, 84 * s, 12 * s, skin); if (holding) { ctx.translate(0, 90 * s); holding(s); } ctx.restore();
}
// person: origin at feet (or seat surface when seated)
function person(x, y, s, o = {}) {
  const t = o.t || 0, ph = o.ph || 0; if (o.kid) s *= 0.74;
  let bob = o.still ? 0 : Math.sin(t * 1.6 + ph) * 1.6 * s;
  if (o.mood === 'laugh') bob -= Math.abs(Math.sin(t * 10 + ph)) * 6 * s;
  ctx.save(); ctx.translate(x, y); if (o.flip) ctx.scale(-1, 1);
  if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha;
  const coat = o.coat || '#556070', skin = o.skin || '#f1c7a1';
  if (!o.seated) { rr(-26 * s, -82 * s, 22 * s, 82 * s, 9 * s, o.pants || '#262d3c'); rr(4 * s, -82 * s, 22 * s, 82 * s, 9 * s, o.pants || '#262d3c'); rr(-31 * s, -12 * s, 30 * s, 13 * s, 6 * s, '#15181e'); rr(1 * s, -12 * s, 30 * s, 13 * s, 6 * s, '#15181e'); }
  const by = (o.seated ? 0 : -74 * s) + bob, bh = 128 * s;
  if (o.style === 'hood' || o.kid) circ(0, by - bh - 30 * s, 44 * s, mix(coat, '#000000', 0.15));
  arm(-40 * s, by - bh + 24 * s, o.armL ?? 0.12, s, mix(coat, '#000000', 0.12), skin, o.holdL);
  rr(-45 * s, by - bh, 90 * s, bh + 6 * s, 32 * s, coat);
  if (o.bag) { rr(18 * s, by - 70 * s, 120 * s, 64 * s, 16 * s, '#1d1f24'); rr(18 * s, by - 52 * s, 120 * s, 8 * s, 3, '#e04848'); line(40 * s, by - 70 * s, 20 * s, by - bh + 20 * s, '#1d1f24', 6 * s); }
  if (o.scarf) { rr(-36 * s, by - bh - 6 * s, 72 * s, 22 * s, 10 * s, o.scarf); rr(14 * s, by - bh + 4 * s, 18 * s, 50 * s, 6 * s, o.scarf); }
  if (o.uniform) { rr(-6 * s, by - bh + 20 * s, 12 * s, 40 * s, 3, '#f1d27a'); }
  const hy = by - bh - 34 * s, r = 36 * s;
  circ(0, hy, r, skin);
  const hair = o.hair || '#3b2a1e';
  if (o.style !== 'bald') { ctx.fillStyle = hair; ctx.beginPath(); ctx.arc(0, hy - 2 * s, r + 3 * s, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath(); ctx.fill(); }
  if (o.style === 'bun') circ(0, hy - r - 6 * s, 15 * s, hair);
  if (o.style === 'pony') { ell(-r - 6 * s, hy + 4 * s, 13 * s, 30 * s, hair, 0.3); }
  if (o.style === 'beanie') { rr(-r - 3 * s, hy - r - 10 * s, 2 * r + 6 * s, 34 * s, 16 * s, o.cap || '#c33'); circ(0, hy - r - 14 * s, 9 * s, '#fff'); }
  if (o.style === 'cap') { rr(-r - 2 * s, hy - r - 12 * s, 2 * r + 4 * s, 28 * s, 8 * s, o.cap || '#7f1422'); rr(-r + 6 * s, hy - r + 12 * s, 2 * r + 14 * s, 9 * s, 4 * s, '#1b1b1b'); circ(0, hy - r + 2 * s, 5 * s, '#f1d27a'); }
  // face
  const lk = (o.look || 0) * 6 * s; const blink = o.sleep || ((t * 0.3 + ph * 0.17) % 1) < 0.025;
  if (blink) { line(-17 * s + lk, hy, -7 * s + lk, hy, '#1b1b1b', 3 * s); line(7 * s + lk, hy, 17 * s + lk, hy, '#1b1b1b', 3 * s); }
  else { const er = (o.mood === 'scared' ? 6 : 4.4) * s; circ(-12 * s + lk, hy - 1 * s, er, '#1b1b1b'); circ(12 * s + lk, hy - 1 * s, er, '#1b1b1b'); }
  if (o.glasses) { ctx.strokeStyle = '#333'; ctx.lineWidth = 2.5 * s; ctx.beginPath(); ctx.arc(-12 * s + lk, hy - 1 * s, 10 * s, 0, 7); ctx.moveTo(22 * s + lk, hy - 1 * s); ctx.arc(12 * s + lk, hy - 1 * s, 10 * s, 0, 7); ctx.stroke(); }
  if (o.kid) { circ(-20 * s, hy + 10 * s, 6 * s, rgba('#ff7a7a', 0.35)); circ(20 * s, hy + 10 * s, 6 * s, rgba('#ff7a7a', 0.35)); }
  if (o.beard) { ctx.fillStyle = hair; ctx.beginPath(); ctx.arc(0, hy + 6 * s, r - 2 * s, 0.15, Math.PI - 0.15); ctx.closePath(); ctx.fill(); }
  const my = hy + 17 * s; ctx.strokeStyle = '#3a1d1d'; ctx.lineWidth = 3 * s; ctx.lineCap = 'round'; ctx.beginPath();
  const m = o.mood || 'neutral';
  if (m === 'smile') { ctx.arc(lk * 0.5, my - 6 * s, 10 * s, 0.25, Math.PI - 0.25); ctx.stroke(); }
  else if (m === 'laugh') { ctx.arc(lk * 0.5, my - 4 * s, 11 * s, 0, Math.PI); ctx.closePath(); ctx.fillStyle = '#5a1e1e'; ctx.fill(); }
  else if (m === 'worried' || m === 'sad') { ctx.arc(lk * 0.5, my + 6 * s, 9 * s, Math.PI + 0.4, -0.4); ctx.stroke(); }
  else if (m === 'o' || m === 'scared') { circ(lk * 0.5, my, 6 * s, '#5a1e1e'); }
  else { ctx.moveTo(-8 * s + lk * 0.5, my); ctx.lineTo(8 * s + lk * 0.5, my); ctx.stroke(); }
  if (o.sleep && o.zzz !== false) { for (let k = 0; k < 3; k++) { const p = ((t * 0.5 + k / 3) % 1); txt('z', 40 * s + p * 40 * s, hy - 40 * s - p * 70 * s, { size: (20 + k * 6) * s, color: rgba('#ffffff', 1 - p), weight: 700 }); } }
  if (o.breath) { const p = (t * 0.6 + ph) % 1; circ(30 * s + p * 40 * s, my - p * 10 * s, (6 + p * 14) * s, rgba('#ffffff', 0.5 * (1 - p))); }
  arm(40 * s, by - bh + 24 * s, -(o.armR ?? 0.12), s, coat, skin, o.holdR);
  ctx.restore();
}
function dog(x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); if (o.flip) ctx.scale(-1, 1);
  const c = '#8a4b20', d = '#5c2f12';
  const wag = Math.sin(t * 12) * 0.5;
  ctx.save(); ctx.translate(-70 * s, -44 * s); ctx.rotate(-0.6 + wag); rr(-4 * s, -36 * s, 8 * s, 38 * s, 4 * s, c); ctx.restore();
  for (const lx of [-55, -35, 35, 55]) rr(lx * s - 6 * s, -32 * s, 12 * s, 32 * s, 5 * s, d);
  ell(0, -42 * s, 80 * s, 24 * s, c);
  circ(78 * s, -64 * s, 24 * s, c); ell(104 * s, -58 * s, 20 * s, 12 * s, c); circ(122 * s, -60 * s, 6 * s, '#1b1b1b');
  ell(68 * s, -50 * s, 10 * s, 24 * s, d, 0.3); circ(86 * s, -70 * s, 4 * s, '#1b1b1b');
  if (o.scarf) rr(52 * s, -52 * s, 30 * s, 12 * s, 5 * s, o.scarf);
  ctx.restore();
}

// ---------- props / icons ----------
function pretzel(x, y, s = 1, c = '#b56a2a') { ctx.save(); ctx.translate(x, y); ctx.strokeStyle = c; ctx.lineWidth = 14 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-30 * s, 20 * s); ctx.bezierCurveTo(-60 * s, -10 * s, -40 * s, -45 * s, -10 * s, -30 * s); ctx.bezierCurveTo(20 * s, -10 * s, 10 * s, 20 * s, -5 * s, 25 * s); ctx.moveTo(30 * s, 20 * s); ctx.bezierCurveTo(60 * s, -10 * s, 40 * s, -45 * s, 10 * s, -30 * s); ctx.bezierCurveTo(-20 * s, -10 * s, -10 * s, 20 * s, 5 * s, 25 * s); ctx.stroke(); for (let k = 0; k < 6; k++) circ((hash(k) - 0.5) * 70 * s, (hash(k + 3) - 0.6) * 40 * s, 2.2 * s, '#fff'); ctx.restore(); }
function gummyBag(x, y, s = 1) { rr(x - 45 * s, y - 60 * s, 90 * s, 120 * s, 12 * s, '#e64a6a'); rr(x - 45 * s, y - 60 * s, 90 * s, 16 * s, 6, '#b8344f'); for (const [dx, dy, c] of [[-14, 0, '#ffd23f'], [14, 6, '#5ed36b'], [0, 30, '#ff8c42']]) { circ(x + dx * s, y + dy * s, 10 * s, c); circ(x + dx * s - 7 * s, y + dy * s - 10 * s, 5 * s, c); circ(x + dx * s + 7 * s, y + dy * s - 10 * s, 5 * s, c); } }
function creamPot(x, y, s = 1) { poly([[x - 26 * s, y - 24 * s], [x + 26 * s, y - 24 * s], [x + 20 * s, y + 24 * s], [x - 20 * s, y + 24 * s]], '#f4f1ea'); rr(x - 30 * s, y - 30 * s, 60 * s, 10 * s, 4, '#3a7bd5'); }
function cup(x, y, s, t, steam = 1, glow = 0) {
  if (glow > 0) { const g = ctx.createRadialGradient(x, y, 5, x, y, 160 * s); g.addColorStop(0, rgba('#ff9a3c', 0.5 * glow)); g.addColorStop(1, rgba('#ff9a3c', 0)); ctx.fillStyle = g; ctx.fillRect(x - 200 * s, y - 200 * s, 400 * s, 400 * s); }
  poly([[x - 38 * s, y - 50 * s], [x + 38 * s, y - 50 * s], [x + 28 * s, y + 50 * s], [x - 28 * s, y + 50 * s]], '#e9dcc5'); rr(x - 40 * s, y - 58 * s, 80 * s, 12 * s, 5, '#d0c0a4'); rr(x - 34 * s, y - 15 * s, 66 * s, 22 * s, 4, '#c0392b');
  for (let k = 0; k < 3; k++) { const p = (t * 0.5 + k / 3) % 1; ctx.save(); ctx.globalAlpha *= steam * (1 - p) * 0.8; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6 * s; ctx.lineCap = 'round'; ctx.beginPath(); const bx = x + (k - 1) * 18 * s; ctx.moveTo(bx, y - 70 * s - p * 80 * s); ctx.quadraticCurveTo(bx + 15 * s * Math.sin(t * 3 + k), y - 100 * s - p * 80 * s, bx, y - 130 * s - p * 80 * s); ctx.stroke(); ctx.restore(); }
}
function flame(x, y, s, t, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; const f = 1 + Math.sin(t * 20) * 0.08 + Math.sin(t * 13) * 0.05; ctx.translate(x, y); ctx.scale(s, s * f); ctx.shadowColor = '#ff8a00'; ctx.shadowBlur = 30; ctx.fillStyle = '#ff7a1a'; ctx.beginPath(); ctx.moveTo(0, -70); ctx.bezierCurveTo(30, -30, 36, 0, 0, 10); ctx.bezierCurveTo(-36, 0, -30, -30, 0, -70); ctx.fill(); ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.moveTo(0, -40); ctx.bezierCurveTo(16, -18, 18, 0, 0, 6); ctx.bezierCurveTo(-18, 0, -16, -18, 0, -40); ctx.fill(); ctx.restore(); }
function stoveIcon(x, y, s, t, fire = 0) { rr(x - 50 * s, y - 20 * s, 100 * s, 60 * s, 10 * s, '#4b5563'); circ(x, y - 30 * s, 32 * s, '#2f3640'); for (let k = 0; k < 3; k++) { const a = k * 2.1; line(x, y - 30 * s, x + Math.cos(a) * 46 * s, y - 30 * s + Math.sin(a) * 18 * s, '#8a939f', 5 * s); } rr(x + 50 * s, y - 10 * s, 50 * s, 30 * s, 8 * s, '#3d7be0'); if (fire > 0) { for (let k = -1; k <= 1; k++) flame(x + k * 16 * s, y - 34 * s, 0.35 * s, t + k, fire); } }
function bottle(x, y, s, fill = 0, color = '#7fd0ff') { rr(x - 28 * s, y - 70 * s, 56 * s, 130 * s, 18 * s, rgba('#dff3ff', 0.35)); ctx.strokeStyle = rgba('#e6f6ff', 0.9); ctx.lineWidth = 4 * s; ctx.beginPath(); ctx.roundRect(x - 28 * s, y - 70 * s, 56 * s, 130 * s, 18 * s); ctx.stroke(); if (fill > 0) { ctx.save(); ctx.beginPath(); ctx.roundRect(x - 26 * s, y - 68 * s, 52 * s, 126 * s, 16 * s); ctx.clip(); ctx.fillStyle = rgba(color, 0.85); ctx.fillRect(x - 30 * s, y + 58 * s - 126 * s * fill, 60 * s, 126 * s * fill); ctx.restore(); } rr(x - 13 * s, y - 92 * s, 26 * s, 24 * s, 5 * s, '#3a7bd5'); }
function thermo(x, y, s, val, min = -20, max = 25, label = true) {
  rr(x - 26 * s, y - 300 * s, 52 * s, 320 * s, 26 * s, '#f4f6fa'); circ(x, y + 40 * s, 48 * s, '#f4f6fa');
  const p = clamp((val - min) / (max - min)); const col = val < 0 ? '#4aa3ff' : val < 10 ? '#7ab8ff' : '#ff5a4a';
  circ(x, y + 40 * s, 36 * s, col); rr(x - 12 * s, y + 20 * s - 290 * s * p, 24 * s, 290 * s * p + 10 * s, 12 * s, col);
  for (let k = 0; k <= 9; k++) line(x + 26 * s, y - 280 * s + k * 30 * s, x + 40 * s, y - 280 * s + k * 30 * s, '#9aa6b8', 3 * s);
  if (label) txt(`${val > 0 ? '+' : val < 0 ? '−' : ''}${Math.abs(Math.round(val))} °C`, x, y - 350 * s, { size: 64 * s, color: col === '#ff5a4a' ? '#ffb0a8' : '#bfe2ff', stroke: '#0b1222', strokeW: 10 * s });
}
function bulb(x, y, s, glow = 1) { if (glow > 0) { const g = ctx.createRadialGradient(x, y, 5, x, y, 200 * s); g.addColorStop(0, rgba('#ffe58a', 0.7 * glow)); g.addColorStop(1, rgba('#ffe58a', 0)); ctx.fillStyle = g; ctx.fillRect(x - 220 * s, y - 220 * s, 440 * s, 440 * s); } circ(x, y, 60 * s, mix('#8a8f99', '#ffe27a', glow)); rr(x - 28 * s, y + 48 * s, 56 * s, 50 * s, 8 * s, '#9aa3ae'); line(x - 28 * s, y + 64 * s, x + 28 * s, y + 64 * s, '#6f7782', 4 * s); line(x - 28 * s, y + 80 * s, x + 28 * s, y + 80 * s, '#6f7782', 4 * s); }
function speaker(x, y, s, t, on = 1) { poly([[x - 40 * s, y - 22 * s], [x - 10 * s, y - 22 * s], [x + 26 * s, y - 52 * s], [x + 26 * s, y + 52 * s], [x - 10 * s, y + 22 * s], [x - 40 * s, y + 22 * s]], '#e9edf3'); if (on > 0) for (let k = 0; k < 3; k++) { const p = (t * 1.2 + k / 3) % 1; ctx.save(); ctx.globalAlpha *= on * (1 - p); ctx.strokeStyle = '#e9edf3'; ctx.lineWidth = 7 * s; ctx.beginPath(); ctx.arc(x + 30 * s, y, (30 + p * 70) * s, -0.8, 0.8); ctx.stroke(); ctx.restore(); } }
function lockIcon(x, y, s, c = '#ffcc2e') { ctx.strokeStyle = c; ctx.lineWidth = 9 * s; ctx.beginPath(); ctx.arc(x, y - 16 * s, 22 * s, Math.PI, 0); ctx.lineTo(x + 22 * s, y); ctx.moveTo(x - 22 * s, y - 16 * s); ctx.lineTo(x - 22 * s, y); ctx.stroke(); rr(x - 34 * s, y - 4 * s, 68 * s, 52 * s, 9 * s, c); circ(x, y + 18 * s, 7 * s, '#1b1b1b'); }
function crossOut(x, y, r, p = 1, c = '#ff4b4b') { if (p <= 0) return; const a = eo(p); ctx.save(); ctx.shadowColor = rgba('#000000', 0.4); ctx.shadowBlur = 10; line(x - r, y - r, x - r + 2 * r * clamp(a * 2), y - r + 2 * r * clamp(a * 2), c, r * 0.22); if (a > 0.5) line(x + r, y - r, x + r - 2 * r * clamp(a * 2 - 1), y - r + 2 * r * clamp(a * 2 - 1), c, r * 0.22); ctx.restore(); }
function check(x, y, s, p = 1, c = '#5ed36b') { if (p <= 0) return; const a = eo(p); ctx.beginPath(); ctx.moveTo(x - 30 * s, y); const mx = x - 8 * s, my = y + 24 * s; if (a < 0.5) ctx.lineTo(lerp(x - 30 * s, mx, a * 2), lerp(y, my, a * 2)); else { ctx.lineTo(mx, my); ctx.lineTo(lerp(mx, x + 36 * s, a * 2 - 1), lerp(my, y - 30 * s, a * 2 - 1)); } ctx.strokeStyle = c; ctx.lineWidth = 12 * s; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
function clockIcon(x, y, s, label) { circ(x, y, 90 * s, '#f4f6fa'); circ(x, y, 78 * s, '#16213a'); const [h, m] = label.split(':').map(Number); const ah = ((h % 12) + m / 60) / 12 * Math.PI * 2 - Math.PI / 2, am = m / 60 * Math.PI * 2 - Math.PI / 2; line(x, y, x + Math.cos(ah) * 42 * s, y + Math.sin(ah) * 42 * s, '#fff', 9 * s); line(x, y, x + Math.cos(am) * 62 * s, y + Math.sin(am) * 62 * s, '#ffcc2e', 6 * s); circ(x, y, 8 * s, '#fff'); for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; circ(x + Math.cos(a) * 66 * s, y + Math.sin(a) * 66 * s, 3.5 * s, '#9aa6b8'); } txt(label, x, y + 135 * s, { size: 56 * s, font: 'JetBrains Mono', color: '#ffcc2e', stroke: '#0b1222', strokeW: 8 * s }); }
function phone(x, y, s, t) { rr(x - 120 * s, y - 230 * s, 240 * s, 460 * s, 36 * s, '#1b1f27'); rr(x - 104 * s, y - 200 * s, 208 * s, 400 * s, 20 * s, '#2a3447'); txt('Kein Netz', x, y - 160 * s, { size: 30 * s, color: '#ff8a80', weight: 700 }); for (let k = 0; k < 4; k++) rr(x - 50 * s + k * 26 * s, y - 100 * s - k * 14 * s, 18 * s, 20 * s + k * 14 * s, 4, k === 0 ? '#ffffff' : '#4a556a'); ctx.strokeStyle = '#4a556a'; ctx.lineWidth = 10 * s; for (let k = 1; k <= 3; k++) { ctx.beginPath(); ctx.arc(x, y + 90 * s, k * 30 * s, -Math.PI * 0.8, -Math.PI * 0.2); ctx.stroke(); } circ(x, y + 90 * s, 9 * s, '#4a556a'); crossOut(x, y + 40 * s, 80 * s, seg(t, 0.5, 1.1)); }
function helicopter(x, y, s, t) { ctx.save(); ctx.translate(x, y); ell(0, 0, 110 * s, 52 * s, '#e05a2a'); ell(40 * s, -6 * s, 46 * s, 30 * s, '#9ed0f0'); rr(-230 * s, -16 * s, 150 * s, 22 * s, 10 * s, '#e05a2a'); rr(-240 * s, -50 * s, 20 * s, 50 * s, 6 * s, '#e05a2a'); line(-40 * s, 56 * s, 70 * s, 56 * s, '#333', 7 * s); line(-20 * s, 46 * s, -24 * s, 56 * s, '#333', 5 * s); line(50 * s, 46 * s, 54 * s, 56 * s, '#333', 5 * s); rr(-4 * s, -66 * s, 8 * s, 20 * s, 3, '#333'); const w = Math.abs(Math.cos(t * 30)) * 230 * s; rr(-w, -72 * s, 2 * w, 8 * s, 4, rgba('#333333', 0.8)); rr(-20 * s, -30 * s, 30 * s, 26 * s, 4, '#fff'); line(-5 * s, -26 * s, -5 * s, -8 * s, '#d9202e', 6 * s); line(-14 * s, -17 * s, 4 * s, -17 * s, '#d9202e', 6 * s); ctx.restore(); }
function plow(x, y, s, t, driver) { ctx.save(); ctx.translate(x, y); rr(-180 * s, -150 * s, 260 * s, 110 * s, 14 * s, '#f0a020'); rr(-40 * s, -260 * s, 150 * s, 120 * s, 16 * s, '#f0a020'); rr(-24 * s, -244 * s, 118 * s, 70 * s, 10 * s, '#9ed0f0'); if (driver) { ctx.save(); ctx.beginPath(); ctx.roundRect(-24 * s, -244 * s, 118 * s, 70 * s, 10 * s); ctx.clip(); person(35 * s, -150 * s, 0.6 * s, Object.assign({ t, seated: true, mood: 'smile', armR: 2.6 }, CAST.marco)); ctx.restore(); } for (const wx of [-120, 40]) { circ(wx * s, -40 * s, 42 * s, '#1d1f24'); circ(wx * s, -40 * s, 16 * s, '#777'); } poly([[110 * s, -150 * s], [200 * s, -170 * s], [230 * s, -20 * s], [110 * s, -40 * s]], '#c9cfd8'); const on = Math.sin(t * 10) > 0; rr(10 * s, -284 * s, 40 * s, 22 * s, 6, on ? '#ffb020' : '#8a5a10'); if (on) circ(30 * s, -273 * s, 40 * s, rgba('#ffb020', 0.3)); ctx.restore(); }
function hatch(x, y, s, open = 0) { rr(x - 140 * s, y - 20 * s, 280 * s, 40 * s, 6, '#2a2e36'); ctx.save(); ctx.translate(x - 140 * s, y - 20 * s); ctx.scale(1, Math.cos(open * Math.PI / 2 * 0.95)); rr(0, -2 * s, 280 * s, 30 * s, 6, '#7b828e'); line(110 * s, 12 * s, 170 * s, 12 * s, '#4a505a', 8 * s); ctx.restore(); }
function glowEyes(x, y, s, t, a = 1) { if (a <= 0) return; const bl = ((t * 0.5) % 1) < 0.06; ctx.save(); ctx.globalAlpha *= a; ctx.shadowColor = '#fff6b0'; ctx.shadowBlur = 25; if (bl) { line(x - 34 * s, y, x - 14 * s, y, '#fff6b0', 5 * s); line(x + 14 * s, y, x + 34 * s, y, '#fff6b0', 5 * s); } else { ell(x - 24 * s, y, 12 * s, 9 * s, '#fff6b0'); ell(x + 24 * s, y, 12 * s, 9 * s, '#fff6b0'); circ(x - 22 * s, y, 4 * s, '#111'); circ(x + 26 * s, y, 4 * s, '#111'); } ctx.restore(); }
function beam(x, y, ang, len, spread, a = 1) { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(ang); const g = ctx.createLinearGradient(0, 0, len, 0); g.addColorStop(0, rgba('#fff6c8', 0.6 * a)); g.addColorStop(1, rgba('#fff6c8', 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(len, -len * spread); ctx.lineTo(len, len * spread); ctx.lineTo(0, 8); ctx.closePath(); ctx.fill(); ctx.restore(); }
function bubble(x, y, w, h, text, o = {}) { const p = o.p ?? 1; if (p <= 0) return; pop(x, y + h / 2, p, () => { rr(x - w / 2, y - h / 2, w, h, h / 2.4, o.bg || '#ffffff'); poly([[x - 20 + (o.tail || 0), y + h / 2 - 2], [x + 20 + (o.tail || 0), y + h / 2 - 2], [x + (o.tail || 0) * 1.6, y + h / 2 + 34]], o.bg || '#ffffff'); txt(text, x, y + 2, { size: o.size || 40, color: o.color || '#111827', weight: o.weight || 800, font: o.font }); }); }
function typed(s, p) { const n = Math.floor(clamp(p) * s.length); return s.slice(0, n); }
function heart(x, y, s, c = '#ff5a7a') { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, 30); ctx.bezierCurveTo(-60, -10, -30, -55, 0, -25); ctx.bezierCurveTo(30, -55, 60, -10, 0, 30); ctx.fill(); ctx.restore(); }
function battery(x, y, s, level, warn = 0.5) { rr(x - 160 * s, y - 60 * s, 320 * s, 120 * s, 18 * s, '#e8edf4'); rr(x + 160 * s, y - 24 * s, 18 * s, 48 * s, 5, '#e8edf4'); rr(x - 148 * s, y - 48 * s, 296 * s, 96 * s, 10 * s, '#1b2232'); const c = level > warn ? '#5ed36b' : level > 0.25 ? '#ffcc2e' : '#ff4b4b'; rr(x - 144 * s, y - 44 * s, 288 * s * clamp(level), 88 * s, 8 * s, c); }
function snowPile(x, y, w, h) { ctx.fillStyle = '#f4f8fd'; ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.quadraticCurveTo(x - w / 4, y - h, x, y - h * 0.9); ctx.quadraticCurveTo(x + w / 4, y - h * 1.1, x + w / 2, y); ctx.closePath(); ctx.fill(); }

// ---------- Germany map ----------
const DE = [[8.6, 55.05], [9.4, 54.83], [10.0, 54.6], [11.0, 54.45], [10.9, 53.95], [11.5, 54.05], [12.1, 54.18], [13.0, 54.45], [13.4, 54.65], [14.2, 53.95], [14.4, 53.3], [14.6, 52.6], [14.75, 52.05], [15.0, 51.3], [14.85, 50.85], [14.3, 51.05], [13.2, 50.5], [12.5, 50.4], [12.1, 50.3], [12.5, 49.95], [13.4, 49.2], [13.85, 48.75], [13.45, 48.55], [13.0, 48.25], [13.0, 47.75], [12.8, 47.6], [12.2, 47.6], [11.4, 47.45], [10.9, 47.5], [10.2, 47.3], [9.6, 47.55], [8.6, 47.65], [7.6, 47.58], [7.55, 48.1], [8.2, 48.98], [7.0, 49.15], [6.35, 49.45], [6.5, 49.8], [6.15, 50.15], [6.4, 50.3], [6.0, 50.75], [6.1, 51.2], [5.95, 51.8], [6.8, 51.95], [7.05, 52.25], [6.7, 52.5], [7.0, 52.9], [7.2, 53.25], [7.0, 53.6], [8.0, 53.7], [8.5, 53.55], [8.7, 53.9], [9.0, 54.0], [8.8, 54.3], [8.6, 54.5]];
const CITIES = { Berlin: [13.4, 52.52], Hamburg: [10.0, 53.55], München: [11.58, 48.14], Köln: [6.96, 50.94], Frankfurt: [8.68, 50.11], Kassel: [9.48, 51.31], Fulda: [9.68, 50.55] };
function proj(lon, lat, cx = 760, cy = 520, k = 95) { return [cx + (lon - 10.45) * k * 0.63, cy - (lat - 51.15) * k]; }
function inPoly(x, y, pts) { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) c = !c; } return c; }
const DE_LIGHTS = (() => { const out = []; let i = 0; while (out.length < 220 && i < 5000) { const lon = 5.9 + hash(i * 2 + 1) * 9.2, lat = 47.3 + hash(i * 2 + 2) * 7.7; if (inPoly(lon, lat, DE)) out.push([lon, lat, hash(i + 900)]); i++; } return out; })();
function germany(o = {}) {
  const cx = o.cx || 760, cy = o.cy || 520, k = o.k || 95; const pts = DE.map(p => proj(p[0], p[1], cx, cy, k));
  ctx.save(); poly(pts, o.fill || '#1a2b4d'); ctx.strokeStyle = o.stroke || '#7fa6d9'; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
  const off = o.lightsOff ?? 0; // 0 all on, 1 all off (wave west->east)
  for (const [lon, lat, r] of DE_LIGHTS) { const [x, y] = proj(lon, lat, cx, cy, k); const th = (lon - 5.9) / 9.2 * 0.7 + r * 0.3; const on = off < th ? 1 : clamp(1 - (off - th) * 8); if (on > 0) { circ(x, y, 3 + r * 3, rgba('#ffd27a', 0.85 * on)); circ(x, y, 10 + r * 6, rgba('#ffd27a', 0.12 * on)); } }
  return (lon, lat) => proj(lon, lat, cx, cy, k);
}

// ---------- UI ----------
function subtitle(s, a = 1) {
  if (!s || a <= 0) return; const font = '700 50px Inter'; const lines = wrap(s, 1560, font).slice(0, 3);
  const lh = 64; const y0 = 1000 - (lines.length - 1) * lh;
  lines.forEach((l, i) => { ctx.save(); ctx.font = font; const w = ctx.measureText(l).width; ctx.restore(); rr(W / 2 - w / 2 - 22, y0 + i * lh - 34, w + 44, 66, 14, `rgba(6,10,22,${0.62 * a})`); txt(l, W / 2, y0 + i * lh, { size: 50, weight: 700, stroke: 'rgba(5,8,18,0.8)', strokeW: 5, alpha: a }); });
}
function dayBadge(label, dayNum, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a;
  rr(56, 50, 300, 104, 22, 'rgba(8,14,32,0.82)'); rr(56, 50, 12, 104, 6, P.yellow);
  txt(label, 92, 96, { size: 50, align: 'left', color: '#fff', ls: 2 });
  if (dayNum) { rr(92, 128, 236, 10, 5, 'rgba(255,255,255,0.18)'); rr(92, 128, 236 * dayNum / 30, 10, 5, P.yellow); }
  ctx.restore();
}
function titleCard(label, sub, p, out) {
  if (p <= 0 || out >= 1) return; const a = clamp(p * 4) * (1 - clamp(out)); ctx.save(); ctx.globalAlpha *= a; darken(0.55);
  const k = backOut(clamp(p * 1.4)); ctx.translate(W / 2, H / 2 - 30); ctx.scale(k, k);
  txt(label, 0, -30, { size: 190, color: '#fff', ls: 6, glow: 'rgba(255,204,46,0.45)', glowB: 40 });
  if (sub) txt(sub, 0, 110, { size: 58, weight: 600, color: P.yellow });
  ctx.restore();
}
const RULES = {
  1: 'Nicht aussteigen. Nicht an den Gleisen laufen.', 2: 'Zusammenrücken: Jeder Mensch heizt mit rund 100 Watt.', 3: 'Wer teilt, nimmt zuletzt.',
  4: 'Keinen Schnee essen. Schmelzen, am Körper.', 5: 'Kein Feuer, kein Grill, kein Gaskocher in Innenräumen.', 6: 'Nie allein. Route sagen. Umkehren bei halber Kraft.',
  7: 'In Katastrophen helfen Menschen einander.', 8: 'Drei von allem heißt Notruf: SOS.'
};
function ruleCard(n, p) {
  if (p <= 0) return; const e = eo(p); const w = 640, x = W - 60 - w + (1 - e) * (w + 80), y = 56;
  const lines = wrap(RULES[n], w - 80, '800 46px Inter'); const h = 120 + lines.length * 56;
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 30; rr(x, y, w, h, 26, 'rgba(10,16,36,0.93)'); ctx.restore();
  rr(x, y, 14, h, 7, P.yellow);
  txt(`REGEL ${n}`, x + 44, y + 52, { size: 34, align: 'left', color: P.yellow, ls: 6 });
  lines.forEach((l, i) => txt(l, x + 44, y + 112 + i * 56, { size: 46, align: 'left', color: '#fff' }));
}
function nameTag(x, y, name, role, p) {
  if (p <= 0) return; pop(x, y, p, () => { ctx.save(); ctx.font = '800 40px Inter'; const w1 = ctx.measureText(name).width; ctx.font = '600 30px Inter'; const w2 = role ? ctx.measureText(role).width : 0; ctx.restore(); const w = Math.max(w1, w2) + 60, h = role ? 106 : 66; rr(x - w / 2, y - h / 2, w, h, 18, 'rgba(10,16,36,0.88)'); rr(x - w / 2, y - h / 2, w, 8, 4, P.yellow); txt(name, x, y - (role ? 18 : 0) + 4, { size: 40 }); if (role) txt(role, x, y + 26, { size: 30, weight: 600, color: '#c9d6ea' }); });
}
function bigText(s, x, y, size, p, o = {}) { if (p <= 0) return; pop(x, y, p, () => txt(s, x, y, Object.assign({ size, stroke: '#070c1a', strokeW: size * 0.14 }, o))); }
function vignette() { const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 1.05); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.45)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
