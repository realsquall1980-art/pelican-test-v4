// 11 浮世绘（1830s，广重东海道风格）：骑行在东海道上（梗：五十三次之外的第五十四次）。
// 画法：木版套色——平涂色块 + 主版墨线；天空/海面 bokashi 晕带；松树层叠针叶团；旅人斗笠；题签框竖排。
import * as K from '../kit/index.js';
import { pose, TAU } from '../rig/pelican.js';

const C = {
  paper: '#efe3c4', line: '#241a12', line2: 'rgba(36,26,18,0.72)',
  blueD: '#274a72', blue: '#3f6f8f', blueL: '#8fb0bd', blueP: '#c6d8d4',
  fuji: '#34547a', snow: '#f3ead4', hill: '#4f7d76', hillL: '#86a892',
  earth: '#c9a86a', earthD: '#9e7f48', grass: '#5f7d40', grassD: '#3d5628',
  trunk: '#6b4a2e', trunkD: '#3f2a18', needle: '#2f4a2f', needleL: '#4f6f3c',
  indigo: '#2c3e66', indigoL: '#51688f', hat: '#d9bd7a', skin: '#e2b286', red: '#b23a2a',
};

// 平涂块（带墨线）
function flat(ctx, pts, fill, lw = 0, stroke = C.line) {
  ctx.beginPath(); pts.forEach((q, k) => (k ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (lw) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); }
}
// 墨线
function ink(ctx, pts, w = 3.4, { alpha = 1, color = C.line } = {}) {
  ctx.save(); ctx.strokeStyle = color; ctx.globalAlpha = alpha; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); pts.forEach((q, k) => (k ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.stroke(); ctx.restore();
}

// 松树（广重式：斜干 + 层叠針葉团）
function pine(ctx, x, yb, h, lean, seed, s = 1) {
  const r = K.mulberry32(seed);
  const trunk = K.spline([{ x, y: yb }, { x: x + lean * 0.3, y: yb - h * 0.34 }, { x: x + lean * 0.66, y: yb - h * 0.66 }, { x: x + lean, y: yb - h * 0.9 }], 10);
  // 干（双线平涂）
  ctx.save(); ctx.strokeStyle = C.line; ctx.lineWidth = 22 * s; ctx.lineCap = 'round';
  ctx.beginPath(); trunk.forEach((q, k) => (k ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.stroke();
  ctx.strokeStyle = C.trunk; ctx.lineWidth = 15 * s;
  ctx.beginPath(); trunk.forEach((q, k) => (k ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.stroke();
  // 树皮鳞纹
  ctx.strokeStyle = C.trunkD; ctx.lineWidth = 2.2 * s;
  for (let k = 2; k < trunk.length - 1; k += 2) { const q = trunk[k]; ctx.beginPath(); ctx.moveTo(q.x - 6 * s, q.y); ctx.quadraticCurveTo(q.x, q.y - 4 * s, q.x + 6 * s, q.y); ctx.stroke(); }
  // 枝（两三根平展）
  for (let b = 0; b < 3; b++) {
    const q = trunk[3 + b * 2], dir = b % 2 ? 1 : -1, L = (110 - b * 18) * s;
    const br = K.spline([{ x: q.x, y: q.y }, { x: q.x + dir * L * 0.55, y: q.y - 16 * s }, { x: q.x + dir * L, y: q.y - 4 * s + r() * 10 }], 6);
    ctx.strokeStyle = C.line; ctx.lineWidth = 9 * s; ctx.beginPath(); br.forEach((p, k) => (k ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke();
    ctx.strokeStyle = C.trunk; ctx.lineWidth = 5 * s; ctx.beginPath(); br.forEach((p, k) => (k ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke();
    // 针叶团（三片叠 + 细齿）
    const cx = br[br.length - 1].x, cy = br[br.length - 1].y - 12 * s;
    for (let k = 0; k < 3; k++) {
      const rx = (64 - k * 10) * s, ry = (24 - k * 3) * s, ox = cx + (k - 1) * 22 * s, oy = cy - k * 12 * s;
      ctx.fillStyle = k === 1 ? C.needleL : C.needle; ctx.strokeStyle = C.line; ctx.lineWidth = 2.4 * s;
      ctx.beginPath(); ctx.ellipse(ox, oy, rx, ry, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(20,32,18,0.6)'; ctx.lineWidth = 1.6 * s;
      for (let j = 0; j < 9; j++) { const a = -Math.PI * (0.1 + j * 0.1); ctx.beginPath(); ctx.moveTo(ox + Math.cos(a) * rx * 0.86, oy + Math.sin(a) * ry * 0.86); ctx.lineTo(ox + Math.cos(a) * rx * 1.1, oy + Math.sin(a) * ry * 1.1); ctx.stroke(); }
    }
  }
  // 顶针叶团
  const tp = trunk[trunk.length - 1];
  for (let k = 0; k < 2; k++) {
    ctx.fillStyle = C.needle; ctx.strokeStyle = C.line; ctx.lineWidth = 2.4 * s;
    ctx.beginPath(); ctx.ellipse(tp.x + (k ? 26 : -14) * s, tp.y - (k ? 4 : 12) * s, 66 * s, 24 * s, 0, 0, TAU); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

// 旅人（斗笠 + 和服，侧身行路）
function traveler(ctx, x, y, s, face = 1, coat = C.indigo, { stick = true, load = true, legPhase = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * face, s);
  // 腿（两笔，行路）
  const sw = Math.sin(legPhase) * 7;
  ctx.strokeStyle = C.line; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, -34); ctx.lineTo(-12 - sw, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(2, -34); ctx.lineTo(10 + sw, -4); ctx.stroke();
  ctx.strokeStyle = '#d9c9a6'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-4, -34); ctx.lineTo(-12 - sw, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(2, -34); ctx.lineTo(10 + sw, -4); ctx.stroke();
  // 草鞋
  ctx.fillStyle = C.hat; ctx.strokeStyle = C.line; ctx.lineWidth = 2;
  for (const fx of [-14 - sw, 10 + sw]) { ctx.beginPath(); ctx.ellipse(fx, -1, 9, 3.6, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
  // 和服（梯形 + 腰带 + 袖）
  flat(ctx, [{ x: -26, y: -34 }, { x: -20, y: -96 }, { x: 8, y: -100 }, { x: 22, y: -40 }, { x: 20, y: -26 }, { x: -22, y: -26 }], coat, 3);
  ctx.fillStyle = C.hat; ctx.strokeStyle = C.line; ctx.lineWidth = 2.2; ctx.fillRect(-21, -62, 42, 9); ctx.strokeRect(-21, -62, 42, 9);
  // 袖 + 手
  flat(ctx, [{ x: -22, y: -92 }, { x: -40, y: -70 }, { x: -34, y: -52 }, { x: -20, y: -62 }], coat, 3);
  ctx.fillStyle = C.skin; ctx.strokeStyle = C.line; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-32, -50, 6, 0, TAU); ctx.fill(); ctx.stroke();
  // 杖
  if (stick) { ink(ctx, [{ x: -30, y: -52 }, { x: -34, y: 2 }], 3.4); }
  // 背上的包袱
  if (load) {
    flat(ctx, [{ x: 16, y: -92 }, { x: 42, y: -84 }, { x: 46, y: -58 }, { x: 22, y: -56 }], '#b98a4a', 3);
    ink(ctx, [{ x: 30, y: -86 }, { x: 18, y: -104 }, { x: 2, y: -96 }], 3.2);
    ctx.strokeStyle = C.line; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(30, -84); ctx.lineTo(32, -60); ctx.stroke();
  }
  // 颈 + 头 + 斗笠
  ctx.fillStyle = C.skin; ctx.strokeStyle = C.line; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(2, -106, 14, 15, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.hat; ctx.strokeStyle = C.line; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-40, -112); ctx.quadraticCurveTo(2, -138, 42, -112); ctx.quadraticCurveTo(2, -118, -40, -112); ctx.closePath(); ctx.fill(); ctx.stroke();
  ink(ctx, [{ x: 2, y: -122 }, { x: 2, y: -114 }], 2.2);
  // 眼一横 + 鼻
  ink(ctx, [{ x: 4, y: -108 }, { x: 11, y: -109 }], 2.6);
  ctx.restore();
}

// ---------- 静态底：天空/富士/河/堤/松/旅人/题签 ----------
function base() {
  return K.layer('s11-base', 1000, 1000, (g) => {
    g.fillStyle = C.paper; g.fillRect(0, 0, 1000, 1000);
    K.speckle(g, 1000, 1000, { seed: 12, n: 2000, light: 0.08, dark: 0.07, size: 1.6 });
    // 天空 bokashi（上深下浅的蓝晕）
    const sky = g.createLinearGradient(0, 40, 0, 300);
    sky.addColorStop(0, 'rgba(39,74,114,0.92)'); sky.addColorStop(0.35, 'rgba(63,111,143,0.55)'); sky.addColorStop(0.75, 'rgba(143,176,189,0.25)'); sky.addColorStop(1, 'rgba(239,227,196,0)');
    g.fillStyle = sky; g.fillRect(20, 40, 960, 300);
    // 云（平涂奶油，细线勾边）
    for (const [cx, cy, w, h] of [[250, 176, 170, 26], [300, 196, 120, 18], [720, 150, 150, 22], [800, 172, 110, 16]]) {
      g.fillStyle = '#f4ead2'; g.strokeStyle = 'rgba(120,100,70,0.5)'; g.lineWidth = 1.6;
      g.beginPath(); g.ellipse(cx, cy, w, h, 0, 0, TAU); g.fill(); g.stroke();
    }
    // 富士（蓝锥 + 雪冠）
    g.fillStyle = C.fuji; g.beginPath(); g.moveTo(520, 330); g.quadraticCurveTo(600, 300, 640, 250); g.quadraticCurveTo(648, 240, 656, 250); g.quadraticCurveTo(700, 300, 790, 332); g.closePath(); g.fill();
    g.strokeStyle = C.line; g.lineWidth = 3; g.stroke();
    g.fillStyle = C.snow; g.beginPath(); g.moveTo(640, 250); g.quadraticCurveTo(620, 268, 622, 280); g.lineTo(640, 272); g.lineTo(656, 286); g.lineTo(670, 270); g.lineTo(660, 254); g.lineTo(648, 242); g.closePath(); g.fill();
    // 远山（蓝绿带）
    g.fillStyle = C.hillL; g.beginPath(); g.moveTo(20, 344); g.bezierCurveTo(140, 300, 260, 340, 380, 322); g.bezierCurveTo(460, 310, 500, 336, 520, 336); g.lineTo(520, 352); g.lineTo(20, 352); g.closePath(); g.fill();
    g.fillStyle = C.hill; g.beginPath(); g.moveTo(780, 346); g.bezierCurveTo(850, 312, 930, 336, 980, 326); g.lineTo(980, 352); g.lineTo(780, 352); g.closePath(); g.fill();
    // 河（横带 + 平浪）y 352..560
    g.fillStyle = C.blue; g.fillRect(20, 352, 960, 214);
    const rg = g.createLinearGradient(0, 352, 0, 566);
    rg.addColorStop(0, 'rgba(198,216,212,0.85)'); rg.addColorStop(0.25, 'rgba(63,111,143,0.1)'); rg.addColorStop(1, 'rgba(20,44,66,0.35)');
    g.fillStyle = rg; g.fillRect(20, 352, 960, 214);
    // 波纹（广重式小浪：弧形 + 爪形浪头）
    g.strokeStyle = 'rgba(226,238,232,0.78)'; g.lineWidth = 2.4;
    for (let j = 0; j < 6; j++) {
      const y = 384 + j * 30, off = j * 36;
      for (let x = 40 + off; x < 960; x += 96) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 16, y - 9, x + 32, y); g.quadraticCurveTo(x + 48, y + 7, x + 64, y); g.stroke(); }
    }
    // 河中沙洲 + 小舟两艘
    g.fillStyle = '#c9c09a'; g.strokeStyle = C.line; g.lineWidth = 2; g.beginPath(); g.ellipse(200, 480, 90, 16, 0, 0, TAU); g.fill(); g.stroke();
    for (const [bx, by, s] of [[700, 470, 1], [820, 452, 0.8]]) {
      g.fillStyle = '#3a2c1c'; g.beginPath(); g.moveTo(bx - 52 * s, by); g.quadraticCurveTo(bx, by + 16 * s, bx + 54 * s, by - 4 * s); g.lineTo(bx + 46 * s, by + 8 * s); g.quadraticCurveTo(bx, by + 22 * s, bx - 46 * s, by + 8 * s); g.closePath(); g.fill();
      // 船夫
      g.fillStyle = '#2c3e66'; g.fillRect(bx + 10 * s, by - 26 * s, 12 * s, 26 * s);
      g.fillStyle = C.skin; g.beginPath(); g.arc(bx + 16 * s, by - 32 * s, 7 * s, 0, TAU); g.fill();
      g.fillStyle = C.hat; g.beginPath(); g.moveTo(bx - 2 * s, by - 34 * s); g.quadraticCurveTo(bx + 16 * s, by - 46 * s, bx + 34 * s, by - 34 * s); g.closePath(); g.fill();
      // 篙
      g.strokeStyle = C.line; g.lineWidth = 2.6 * s; g.beginPath(); g.moveTo(bx + 20 * s, by - 30 * s); g.lineTo(bx + 60 * s, by + 14 * s); g.stroke();
    }
    // 近岸堤坡（斜向，土色）+ 草
    g.fillStyle = C.earth; g.beginPath(); g.moveTo(20, 566); g.lineTo(980, 566); g.lineTo(980, 700); g.lineTo(20, 700); g.closePath(); g.fill();
    g.strokeStyle = C.line; g.lineWidth = 3.2; g.beginPath(); g.moveTo(20, 566); g.lineTo(980, 566); g.stroke();
    // 堤坡草纹（成组斜短线）
    g.strokeStyle = C.grassD; g.lineWidth = 2.4;
    for (let x = 40; x < 970; x += 26) {
      const h = 12 + ((x * 7) % 9);
      g.beginPath(); g.moveTo(x, 596); g.lineTo(x + 5, 596 - h); g.stroke();
      g.beginPath(); g.moveTo(x + 9, 596); g.lineTo(x + 11, 596 - h * 0.8); g.stroke();
    }
    // 堤上小路（纸色砂土 + 边线）
    g.fillStyle = '#d9c290'; g.beginPath(); g.moveTo(20, 640); g.lineTo(980, 640); g.lineTo(980, 742); g.lineTo(20, 742); g.closePath(); g.fill();
    ink(g, [{ x: 20, y: 640 }, { x: 980, y: 640 }], 3.2);
    // 路面砂粒
    const sr = K.mulberry32(5);
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(120,94,54,${(0.12 + sr() * 0.2).toFixed(2)})`; g.fillRect(sr() * 960 + 20, 648 + sr() * 88, 2.4, 2.4); }

    // 松树（左大右小，成组）
    pine(g, 150, 700, 290, 70, 4, 1.08);
    pine(g, 122, 706, 210, 34, 9, 0.86);
    pine(g, 916, 694, 240, -66, 6, 0.96);
    pine(g, 868, 700, 170, -30, 15, 0.74);
    pine(g, 330, 566, 120, 26, 21, 0.66);

    // 一里塚（土馒头 + 小松 + 标木）
    g.fillStyle = C.earthD; g.strokeStyle = C.line; g.lineWidth = 2.6;
    g.beginPath(); g.ellipse(742, 606, 46, 16, 0, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = C.earth; g.beginPath(); g.ellipse(742, 598, 42, 14, 0, Math.PI, 0); g.fill(); g.stroke();
    pine(g, 742, 588, 74, 8, 33, 0.42);
    // 高札（木牌：東海道五拾三次）
    g.fillStyle = C.trunk; g.strokeStyle = C.line; g.lineWidth = 3;
    g.fillRect(28, 520, 9, 112); g.strokeRect(28, 520, 9, 112);
    g.fillStyle = '#e9d9b2'; g.fillRect(8, 490, 58, 78); g.strokeRect(8, 490, 58, 78);
    K.vtext(g, '東海道', 32, 508, { size: 19, fam: K.F.song, weight: 700, color: C.line, gap: 1.08 });
    K.vtext(g, '五拾三次', 15, 504, { size: 10, fam: K.F.song, weight: 500, color: C.line2, gap: 1.05 });

    // 旅人（左二人走向右、右一人回头）
    traveler(g, 400, 706, 0.86, 1, '#3a4f80', { legPhase: 0.4 });
    traveler(g, 455, 714, 0.80, 1, '#7a5a3a', { stick: false, load: false, legPhase: 2.4 });
    traveler(g, 620, 710, 0.78, -1, '#2c3e66', { legPhase: 1.2 });

    // 飞鸟（三只细 V）
    g.strokeStyle = 'rgba(36,26,18,0.6)'; g.lineWidth = 2.2;
    for (const [bx, by, s] of [[560, 190, 1], [600, 172, 0.8], [636, 198, 0.7]]) {
      g.beginPath(); g.moveTo(bx - 12 * s, by + 3 * s); g.quadraticCurveTo(bx - 4 * s, by - 5 * s, bx, by); g.quadraticCurveTo(bx + 5 * s, by - 5 * s, bx + 13 * s, by + 2 * s); g.stroke();
    }

    // —— 题签框（右上竖排，朱框米底）+ 朱印 ——
    g.fillStyle = '#f2e6c8'; g.strokeStyle = C.red; g.lineWidth = 4;
    g.fillRect(846, 76, 116, 300); g.strokeRect(846, 76, 116, 300);
    g.strokeStyle = C.line; g.lineWidth = 1.4; g.strokeRect(853, 83, 102, 286);
    K.vtext(g, '東海道五拾三次', 922, 104, { size: 24, fam: K.F.song, weight: 700, color: C.line, gap: 1.12 });
    K.vtext(g, '之内', 884, 110, { size: 17, fam: K.F.song, weight: 500, color: C.line2, gap: 1.08 });
    K.vtext(g, '鹈鹕', 884, 170, { size: 22, fam: K.F.song, weight: 700, color: C.red, gap: 1.1 });
    g.fillStyle = C.red; g.beginPath(); g.arc(906, 352, 13, 0, TAU); g.fill();
    K.text(g, '广', 906, 358, { size: 15, fam: K.F.song, weight: 700, color: '#f5e9cd', align: 'center' });
    // 第五十四次小签（贴条，红框）
    g.fillStyle = '#f7edd2'; g.fillRect(870, 386, 68, 46); g.strokeStyle = C.red; g.lineWidth = 3; g.strokeRect(870, 386, 68, 46);
    K.text(g, '其五十四', 904, 416, { size: 18, fam: K.F.song, weight: 700, color: C.red, align: 'center', ls: 1 });

    // 纸纹边与题签印
    g.strokeStyle = 'rgba(90,74,50,0.35)'; g.lineWidth = 2; g.strokeRect(18, 18, 964, 964);
  });
}

// ---------- 浮世绘鹈鹕骑手（平涂 + 墨线 + 和风车） ----------
function ukiyoRider(ctx, p, f) {
  const L = C.line;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // 车轮：墨辋 + 朱漆带 + 细辐
  for (const w of [p.rear, p.front]) {
    ctx.strokeStyle = L; ctx.lineWidth = 15; ctx.beginPath(); ctx.arc(w.x, w.y, w.r - 6, 0, TAU); ctx.stroke();
    ctx.strokeStyle = C.trunk; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(w.x, w.y, w.r - 6, 0, TAU); ctx.stroke();
    ctx.strokeStyle = C.red; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.arc(w.x, w.y, w.r - 6, 0, TAU); ctx.stroke();
    ctx.strokeStyle = L; ctx.lineWidth = 2;
    for (let k = 0; k < 10; k++) { const a = w.a + k * TAU / 10; ctx.beginPath(); ctx.moveTo(w.x + Math.cos(a) * 8, w.y + Math.sin(a) * 8); ctx.lineTo(w.x + Math.cos(a) * (w.r - 12), w.y + Math.sin(a) * (w.r - 12)); ctx.stroke(); }
    ctx.fillStyle = C.indigo; ctx.beginPath(); ctx.arc(w.x, w.y, 9.5, 0, TAU); ctx.fill(); ctx.strokeStyle = L; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.fillStyle = C.hat; ctx.beginPath(); ctx.arc(w.x, w.y, 3, 0, TAU); ctx.fill();
  }
  // 车架（墨边 + 朱漆）
  for (const [col, lw] of [[L, 13], [C.red, 7.4], ['rgba(246,236,210,0.4)', 1.6]]) {
    ctx.strokeStyle = col; ctx.lineWidth = lw;
    for (const [a, b] of p.frame) { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
  }
  // 曲柄 + 腿（平涂奶白 + 墨线）
  ctx.strokeStyle = L; ctx.lineWidth = 5.6; ctx.beginPath(); ctx.moveTo(p.pedalL.x, p.pedalL.y); ctx.lineTo(p.bb.x, p.bb.y); ctx.lineTo(p.pedalR.x, p.pedalR.y); ctx.stroke();
  for (const lg of [p.thighL, p.thighR]) {
    ctx.strokeStyle = L; ctx.lineWidth = 20; ctx.beginPath(); ctx.moveTo(lg[0].x, lg[0].y); ctx.lineTo(lg[1].x, lg[1].y); ctx.lineTo(lg[2].x, lg[2].y); ctx.stroke();
    ctx.strokeStyle = '#f1e5c8'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(lg[0].x, lg[0].y); ctx.lineTo(lg[1].x, lg[1].y); ctx.lineTo(lg[2].x, lg[2].y); ctx.stroke();
  }
  for (const pe of [p.pedalL, p.pedalR]) {
    ctx.fillStyle = '#d9a04a'; ctx.strokeStyle = L; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(pe.x - 9, pe.y + 2); ctx.lineTo(pe.x + 22, pe.y + 1); ctx.lineTo(pe.x + 18, pe.y + 12); ctx.lineTo(pe.x - 6, pe.y + 12); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(p.bb.x, p.bb.y, 8.5, 0, TAU); ctx.fill(); ctx.strokeStyle = L; ctx.lineWidth = 2.4; ctx.stroke();
  // 尾羽（三片，扇开）
  for (let k = 0; k < 3; k++) {
    ctx.fillStyle = '#f3e7ca'; ctx.strokeStyle = L; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(354, 420 + k * 9); ctx.lineTo(290 - k * 6, 404 + k * 16); ctx.lineTo(298, 424 + k * 16); ctx.lineTo(356, 436 + k * 9); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  // 身
  ctx.fillStyle = '#f5ebd2'; ctx.strokeStyle = L; ctx.lineWidth = 3.6;
  ctx.save(); ctx.translate(398, 434); ctx.rotate(-0.2);
  ctx.beginPath(); ctx.ellipse(0, 0, 68, 46, 0, 0, TAU); ctx.fill(); ctx.stroke();
  // 折翼（蓝灰羽面 + 墨线羽行）
  ctx.fillStyle = '#6b7f9c'; ctx.strokeStyle = L; ctx.lineWidth = 3.2;
  ctx.beginPath(); ctx.moveTo(-46, -4); ctx.bezierCurveTo(-18, -40, 28, -36, 50, -8); ctx.bezierCurveTo(34, 18, -14, 28, -46, -4); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = L; ctx.lineWidth = 2.2;
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(38 - k * 14, -12 + k * 5); ctx.quadraticCurveTo(10 - k * 10, 2 + k * 5, -34 + k * 8, 6 + k * 3); ctx.stroke(); }
  ctx.fillStyle = '#f5ebd2'; ctx.beginPath(); ctx.moveTo(20, -26); ctx.bezierCurveTo(38, -22, 48, -14, 46, -4); ctx.bezierCurveTo(36, 4, 28, 4, 22, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  // 颈
  const nk = K.quadPts({ x: p.neckA.x - 2, y: p.neckA.y + 4 }, { x: p.neckA.x + 26, y: p.neckA.y - 40 }, { x: p.head.x + 2, y: p.head.y + 52 }, 10);
  ctx.strokeStyle = L; ctx.lineWidth = 32; ctx.beginPath(); nk.forEach((q, k) => (k ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.stroke();
  ctx.strokeStyle = '#f5ebd2'; ctx.lineWidth = 26; ctx.beginPath(); nk.forEach((q, k) => (k ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.stroke();
  // 头
  ctx.fillStyle = '#f5ebd2'; ctx.strokeStyle = L; ctx.lineWidth = 3.6; ctx.beginPath(); ctx.arc(p.head.x, p.head.y, 22, 0, TAU); ctx.fill(); ctx.stroke();
  // 冠羽（朱红三翎）
  ctx.strokeStyle = L; ctx.lineWidth = 8; ctx.fillStyle = C.red;
  for (let k = 0; k < 3; k++) {
    const bx = p.head.x - 10 + k * 3, by = p.head.y - 16 + k * 4;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx - 22, by - 22 + k * 4, bx - 36, by - 12 + k * 8); ctx.stroke();
  }
  ctx.strokeStyle = C.red; ctx.lineWidth = 4.4;
  for (let k = 0; k < 3; k++) {
    const bx = p.head.x - 10 + k * 3, by = p.head.y - 16 + k * 4;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx - 22, by - 22 + k * 4, bx - 36, by - 12 + k * 8); ctx.stroke();
  }
  // 喉囊（朱）+ 喙（墨线 + 奶白）
  ctx.fillStyle = '#c2452f'; ctx.strokeStyle = L; ctx.lineWidth = 2.8;
  ctx.beginPath(); ctx.moveTo(p.head.x + 12, p.head.y + 5); ctx.lineTo(p.billTipL.x, p.billTipL.y); ctx.quadraticCurveTo(p.pouchBottom.x, p.pouchBottom.y + 14, p.head.x + 2, p.head.y + 20); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f5ebd2'; ctx.strokeStyle = L;
  ctx.beginPath(); ctx.moveTo(p.head.x + 10, p.head.y - 8); ctx.lineTo(p.billTipU.x, p.billTipU.y); ctx.lineTo(p.billTipL.x - 2, p.billTipL.y - 5); ctx.lineTo(p.head.x + 11, p.head.y + 3); ctx.closePath(); ctx.fill(); ctx.stroke();
  // 眼（一点墨 + 眼线）
  ctx.fillStyle = L; ctx.beginPath(); ctx.arc(p.eye.x + 1, p.eye.y, 4.4, 0, TAU); ctx.fill();
  ctx.strokeStyle = L; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(p.eye.x - 9, p.eye.y - 4); ctx.lineTo(p.eye.x + 10, p.eye.y - 3); ctx.stroke();
  // 翅扶把
  ctx.strokeStyle = L; ctx.lineWidth = 18; ctx.beginPath(); ctx.moveTo(p.shoulder.x, p.shoulder.y); ctx.quadraticCurveTo(p.elbow.x, p.elbow.y + 8, p.grip.x, p.grip.y); ctx.stroke();
  ctx.strokeStyle = '#f1e5c8'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(p.shoulder.x, p.shoulder.y); ctx.quadraticCurveTo(p.elbow.x, p.elbow.y + 8, p.grip.x, p.grip.y); ctx.stroke();
  ctx.fillStyle = C.hat; ctx.strokeStyle = L; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(p.grip.x, p.grip.y, 7, 0, TAU); ctx.fill(); ctx.stroke();
  // 车把上挂的小风铃/蓑虫？—— 挂一枚朱红小袋（旅装）
  ctx.fillStyle = C.red; ctx.strokeStyle = L; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(p.grip.x + 4, p.grip.y + 8); ctx.lineTo(p.grip.x + 26, p.grip.y + 12); ctx.lineTo(p.grip.x + 22, p.grip.y + 34); ctx.lineTo(p.grip.x + 2, p.grip.y + 30); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}

export function draw(ctx, local, global) {
  ctx.drawImage(base(), 0, 0);

  const p = pose(global);
  const rx = 300 + 330 * (local / 6), ry = 700;
  // 第五十四签在骑手经过一里塚时亮起（2 小节）
  const f = K.sstep(K.clamp((local - 2.0) / 0.3)) * (1 - K.sstep(K.clamp((local - 3.8) / 0.3)));

  // 影子（平涂，淡蓝灰）
  ctx.fillStyle = 'rgba(52,70,86,0.22)'; ctx.beginPath(); ctx.ellipse(rx - 4, 706, 168, 11, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.translate(rx, ry); ctx.scale(0.72, 0.72); ctx.translate(-500, -700);
  ukiyoRider(ctx, p, f);
  ctx.restore();

  // 第五十四签（贴条）在梗时刻放大发亮，带两道墨线闪
  const cx = 904, cy = 409, sc = 1 + 0.16 * f;
  if (f > 0.02) {
    ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc); ctx.translate(-cx, -cy);
    ctx.strokeStyle = C.red; ctx.lineWidth = 3; ctx.strokeRect(866, 382, 76, 54);
    ctx.fillStyle = 'rgba(178,58,42,0.18)'; ctx.fillRect(866, 382, 76, 54);
    ctx.strokeStyle = C.red; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.moveTo(950 + k * 8, 392 + k * 8); ctx.lineTo(964 + k * 8, 386 + k * 8); ctx.moveTo(950 + k * 8, 404 + k * 8); ctx.lineTo(964 + k * 8, 412 + k * 8); ctx.stroke(); }
    ctx.restore();
  }

  // 木版纸纹 + 轻微套色错位感（边缘细线）+ 暗角
  const lt = 0.04 + 0.025 * K.noise2(local * 1.4, 6.2);
  ctx.save(); ctx.globalAlpha = lt; ctx.fillStyle = '#ffe9b8'; ctx.fillRect(0, 0, 1000, 1000); ctx.restore();
  K.vignette(ctx, 1000, 1000, 0.18, '48,34,16');
}

export const roadTint = 'rgba(212,186,132,0.9)';
