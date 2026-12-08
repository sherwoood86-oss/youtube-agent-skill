const GAP = 0.45, LEAD = 0.3, TAIL = 5;
let acc = LEAD; SCENES.forEach(s => { s.start = acc; acc += s.dur + GAP; });
const TOTAL = acc - GAP + TAIL; window.TOTAL = TOTAL; window.OFFSETS = SCENES.map(s => ({ id: s.id, start: s.start, dur: s.dur }));
function sceneAt(T) { for (let k = 0; k < SCENES.length; k++) if (T < SCENES[k].start + SCENES[k].dur + GAP) return k; return SCENES.length - 1; }
function draw(T) {
  ctx = MAIN.getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
  const i = sceneAt(T), sc = SCENES[i], lt = Math.max(0, T - sc.start), S = k => sc.subs[Math.min(k, sc.subs.length - 1)][0], D = sc.dur;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  ctx.save(); SCENE_FN[sc.id](lt, S, D); ctx.restore(); ctx.filter = 'none';
  vignette();
  const ending = sc.id === 's14' && lt > D + 0.6;
  if (sc.day && !ending) {
    const dn = parseInt(sc.day.replace(/\D/g, ''));
    const short = sc.id === 's11';
    const inEnd = short ? 1.0 : 1.3;
    titleCard(sc.day, sc.chapter.split('–')[1]?.trim(), seg(lt, 0, 0.3), seg(lt, inEnd, inEnd + 0.3));
    dayBadge(sc.day, dn, seg(lt, inEnd + 0.1, inEnd + 0.5));
  }
  // rule card
  const rk = sc.subs.findIndex(s => /^Regel \d/.test(s[1]));
  if (rk >= 0 && !ending) { const n = parseInt(sc.subs[rk][1].match(/\d+/)[0]); ruleCard(n, seg(lt, S(rk), S(rk) + 0.5) * (1 - seg(lt, D + 0.05, D + 0.4))); }
  // subtitles
  if (!ending) { let cur = null; for (let k = 0; k < sc.subs.length; k++) { const a = sc.subs[k][0], b = k + 1 < sc.subs.length ? sc.subs[k + 1][0] : D + 0.25; if (lt >= a && lt < b) cur = sc.subs[k][1]; } subtitle(cur, 1); }
  // dips to black between scenes
  let blk = 0; if (i === 0 && T < LEAD + 0.3) blk = 1 - seg(T, LEAD - 0.1, LEAD + 0.3);
  const endT = D + GAP; if (lt > endT - 0.18 && i < SCENES.length - 1) blk = seg(lt, endT - 0.18, endT);
  if (lt < 0.2 && i > 0) blk = Math.max(blk, 1 - seg(lt, 0, 0.2));
  if (sc.id === 's14' && T > TOTAL - 0.8) blk = seg(T, TOTAL - 0.8, TOTAL);
  darken(blk, '#000000');
}
window.draw = draw;
window.ready = document.fonts.load('800 50px Inter').then(() => document.fonts.load('700 40px "JetBrains Mono"')).then(() => true);
