// 04 唐代白描（约750，吴带当风）：纯墨线，一根线到底——羽毛、飘带、车铃随风翻飞。
// 画法：细笔兰叶描（提按粗细变化），无晕染无颜色，只在纸底上走线；披帛两条长带向后飘，车轮辐条如游丝。
import * as K from '../kit/index.js';
import { pose, TAU } from '../rig/pelican.js';

const INK = '#221b13';
const INK2 = 'rgba(34,27,19,0.75)';

// 带状笔触（两条边线 + 纸色填）：给飘带/披帛/车铃绶带用
function ribbon(ctx, pts, w0, w1, { fill = '#efe6d0', edge = INK, lw = 2.2, ease = 1 } = {}) {
  const n = pts.length; if (n < 2) return;
  const L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
    const nx = -dy / d, ny = dx / d, u = i / (n - 1);
    const w = K.lerp(w0, w1, Math.pow(u, ease)) * 0.5;
    L.push({ x: pts[i].x + nx * w, y: pts[i].y + ny * w });
    R.push({ x: pts[i].x - nx * w, y: pts[i].y - ny * w });
  }
  ctx.save();
  ctx.beginPath();
  L.forEach((q, k) => (k ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
  for (let i = n - 1; i >= 0; i--) ctx.lineTo(R[i].x, R[i].y);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) {
    ctx.strokeStyle = edge; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.beginPath(); L.forEach((q, k) => (k ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.stroke();
    ctx.lineWidth = lw * 0.8;
    ctx.beginPath(); R.forEach((q, k) => (k ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.stroke();
  }
  ctx.restore();
}
// 细线（锥形提按）
function line(ctx, pts, w = 4, { alpha = 1, vary = 0.2, taper = true } = {}) {
  K.inkStroke(ctx, pts, { w, color: INK, vary, alpha, taper });
}
// 圆/椭圆轮廓（用 inkStroke 得提按感）
function oval(ctx, cx, cy, rx, ry, rot, w = 4.4, closed = true) {
  const pts = K.ellipsePts(cx, cy, rx, ry, 34, rot);
  if (closed) pts.push({ x: pts[0].x, y: pts[0].y });
  // 拆成两段避免起笔太粗
  K.inkStroke(ctx, pts.slice(0, 18), { w, color: INK, vary: 0.18, taper: false });
  K.inkStroke(ctx, pts.slice(16), { w: w * 0.96, color: INK, vary: 0.18, taper: false });
}

// ---------- 底：纸（淡墨坡陀 + 云雾 + 极淡的远树） ----------
function paper() {
  return K.layer('s04-paper', 1000, 1000, (g) => {
    K.paperBase(g, 1000, 1000, { base: '#efe7d2', mottle: '#d8ccae', mA: 0.3, seed: 4, fiber: 0.04 });
    // 淡墨坡（极淡，托住画面）
    g.fillStyle = 'rgba(120,108,86,0.10)';
    g.beginPath(); g.moveTo(0, 590); g.bezierCurveTo(180, 540, 340, 600, 520, 566); g.bezierCurveTo(700, 532, 860, 590, 1000, 556); g.lineTo(1000, 760); g.lineTo(0, 760); g.closePath(); g.fill();
    // 更淡的一道远坡
    g.fillStyle = 'rgba(120,108,86,0.07)';
    g.beginPath(); g.moveTo(0, 470); g.bezierCurveTo(200, 430, 420, 480, 640, 448); g.bezierCurveTo(820, 424, 920, 458, 1000, 440); g.lineTo(1000, 560); g.lineTo(0, 560); g.closePath(); g.fill();
    // 极淡的远树（三丛：细干 + 点叶）
    const rnd = K.mulberry32(9);
    for (const [tx, ty, ts] of [[150, 470, 1], [196, 486, 0.8], [262, 462, 0.9], [820, 452, 0.85], [876, 470, 1]]) {
      g.strokeStyle = 'rgba(60,52,38,0.22)'; g.lineWidth = 2.2 * ts; g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(tx + 4 * ts, ty - 22 * ts, tx - 4 * ts, ty - 42 * ts); g.stroke();
      g.fillStyle = 'rgba(60,52,38,0.18)';
      for (let k = 0; k < 16; k++) { const a = -Math.PI * (0.15 + rnd() * 0.7), r = (10 + rnd() * 22) * ts; g.beginPath(); g.ellipse(tx - 4 * ts + Math.cos(a) * r * 1.2, ty - 42 * ts + Math.sin(a) * r * 0.8, 2.4 * ts, 1.6 * ts, rnd() * 3, 0, TAU); g.fill(); }
    }
    // 纸边卷起暗边
    g.strokeStyle = 'rgba(120,100,70,0.25)'; g.lineWidth = 2; g.strokeRect(14, 14, 972, 972);
  });
}

// ---------- 车铃（挂把上，带绶带） ----------
function bell(ctx, x, y, swing, local) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(swing); ctx.scale(1.5, 1.5);
  // 铃身
  const body = K.spline([{ x:  0, y: 0 }, { x: -11, y: 4 }, { x: -15, y: 18 }, { x: -16, y: 30 }, { x: 0, y: 34 }, { x: 16, y: 30 }, { x: 15, y: 18 }, { x: 11, y: 4 }, { x: 0, y: 0 }], 6);
  ribbon(ctx, body, 1.2, 1.2, { fill: '#efe6d0', edge: INK, lw: 2.4 });
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 34, 4.2, 0, TAU); ctx.fill();
  ctx.fillRect(-1.8, 34, 3.6, 9);
  // 铃纽
  line(ctx, [{ x: 0, y: 0 }, { x: 0, y: -10 }], 3.4, { taper: false });
  ctx.restore();
}

export function draw(ctx, local, global) {
  ctx.drawImage(paper(), 0, 0);

  const p = pose(global);
  const rx = 640 + 140 * (local / 6), ry = 706;
  const ph = local * 2.1;           // 飘带波动相位
  const amp = 1 + 0.25 * Math.sin(local * 2.6);

  // —— 披帛/飘带（车尾两条长带 + 颈后两条）——
  const S = 0.78;      // 骑手缩放
  const off = (px, py) => ({ x: rx + (px - 500) * S, y: ry + (py - 700) * S });
  // 车尾三条长飘带（随风向后翻飞，S 形摆动）
  for (let k = 0; k < 3; k++) {
    const o = off(330 - k * 6, 408 + k * 12), pts = [];
    for (let i = 0; i <= 18; i++) {
      const u = i / 18, len = (250 + k * 70) * u;
      pts.push({ x: o.x - len + Math.sin(u * 4.4 + ph - k * 0.8) * 22 * u, y: o.y + (30 + k * 16) * u * u + Math.sin(u * 5.2 + ph + k * 1.3) * (30 + k * 10) * u * amp });
    }
    ribbon(ctx, pts, 16 - k * 4, 2.6, { fill: '#efe6d0', edge: INK, lw: 2.4 });
  }
  // 颈后披帛（自肩头被风掀起的 U 形长带）
  for (let k = 0; k < 2; k++) {
    const o = off(438, 402 + k * 8), pts = [];
    for (let i = 0; i <= 18; i++) {
      const u = i / 18, len = (230 + k * 110) * u;
      pts.push({ x: o.x - len * 0.9 + Math.sin(u * 3.8 + ph + k * 1.7) * 14 * u, y: o.y - 70 * u + 60 * u * u + Math.sin(u * 4.6 + ph + k * 2.3) * 26 * u });
    }
    ribbon(ctx, pts, 14 - k * 3, 2.6, { fill: '#efe6d0', edge: INK, lw: 2.4 });
  }

  // 地面线（一笔断线）
  ctx.save(); ctx.strokeStyle = INK; ctx.lineCap = 'round';
  for (const [gx0, gx1, gw] of [[436, 628, 3.0], [652, 812, 2.4], [846, 982, 2.8]]) { K.inkStroke(ctx, [{ x: gx0, y: 707 }, { x: (gx0 + gx1) / 2, y: 708 + K.jit(gx0, gx1, 1.6, 7) }, { x: gx1, y: 707 }], { w: gw, color: INK, vary: 0.3, taper: true }); }
  ctx.restore();

  // 云气一笔（右上，极淡）
  ctx.save(); ctx.strokeStyle = 'rgba(80,68,50,0.35)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(600, 206); ctx.bezierCurveTo(650, 176, 660, 224, 628, 232); ctx.bezierCurveTo(660, 252, 720, 228, 742, 198); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(742, 198); ctx.bezierCurveTo(780, 166, 830, 206, 800, 232); ctx.stroke();
  ctx.restore();

  // —— 骑手（缩放放置）——
  ctx.save(); ctx.translate(rx, ry); ctx.scale(S, S); ctx.translate(-500, -700);

  // 车轮：圈（游丝）+ 辐条
  for (const w of [p.rear, p.front]) {
    oval(ctx, w.x, w.y, w.r, w.r, 0, 5.2);
    ctx.save(); ctx.strokeStyle = INK; ctx.lineCap = 'round';
    for (let k = 0; k < 14; k++) { const a = w.a + k * TAU / 14; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(w.x + Math.cos(a) * 7, w.y + Math.sin(a) * 7); ctx.lineTo(w.x + Math.cos(a) * (w.r - 3), w.y + Math.sin(a) * (w.r - 3)); ctx.stroke(); }
    ctx.restore();
    oval(ctx, w.x, w.y, 7, 7, 0, 3.6);
  }
  // 车架（一根线到底）
  for (const [a, b] of p.frame) line(ctx, [{ x: a.x, y: a.y }, { x: (a.x + b.x) / 2 + K.jit(a.x, a.y, 1.4, 2), y: (a.y + b.y) / 2 + K.jit(b.x, b.y, 1.4, 3) }, { x: b.x, y: b.y }], 6.2, { taper: false, vary: 0.12 });
  // 曲柄
  line(ctx, [{ x: p.pedalL.x, y: p.pedalL.y }, { x: p.bb.x, y: p.bb.y }, { x: p.pedalR.x, y: p.pedalR.y }], 4.2, { taper: false });
  oval(ctx, p.bb.x, p.bb.y, 8, 8, 0, 3.2);
  // 腿（兰叶：大腿粗小腿细）
  for (const lg of [p.thighL, p.thighR]) {
    ribbon(ctx, K.spline([lg[0], { x: (lg[0].x + lg[1].x) / 2 + 6, y: (lg[0].y + lg[1].y) / 2 }, lg[1], lg[2]], 6), 18, 8, { fill: '#efe6d0', edge: INK, lw: 2.6 });
  }
  // 蹼足（三趾）
  for (const pe of [p.pedalL, p.pedalR]) {
    for (let k = -1; k <= 1; k++) line(ctx, [{ x: pe.x + 2, y: pe.y }, { x: pe.x + 17 + k * 3, y: pe.y + 3 + k * 5 }], 3.2, { taper: true });
  }
  // 尾羽（三片，长锋）
  for (let k = 0; k < 3; k++) {
    const pts = K.spline([{ x: 344, y: 424 + k * 10 }, { x: 316, y: 414 + k * 15 }, { x: 292 - k * 5, y: 410 + k * 17 }, { x: 280 - k * 7, y: 422 + k * 18 }], 6);
    ribbon(ctx, pts, 12, 1.6, { fill: '#efe6d0', edge: INK, lw: 2.2 });
  }
  // 身（椭圆轮廓，提按）
  oval(ctx, 398, 436, 76, 52, -0.2, 5.6);
  // 折翼（覆在背上：水滴形轮廓 + 羽行 + 翼尖三锋）
  ctx.save(); ctx.translate(398, 436); ctx.rotate(-0.2);
  ctx.beginPath(); ctx.moveTo(50, -16); ctx.bezierCurveTo(28, -50, -18, -52, -50, -30);
  ctx.bezierCurveTo(-64, -18, -64, 0, -56, 10); ctx.bezierCurveTo(-24, 12, 20, 2, 50, -16); ctx.closePath();
  ctx.fillStyle = '#efe6d0'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4.2; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineCap = 'round';
  for (let k = 0; k < 4; k++) line(ctx, K.spline([{ x: 38 - k * 12, y: -28 + k * 4 }, { x: 6 - k * 9, y: -14 + k * 5 }, { x: -48 + k * 9, y: 0 + k * 3 }], 6), 2.6, { taper: true });
  for (let k = 0; k < 3; k++) line(ctx, [{ x: -52, y: -12 + k * 8 }, { x: -74 + k * 3, y: 0 + k * 8 }, { x: -92 + k * 4, y: 10 + k * 8 }], 3.0, { taper: true });
  ctx.restore();
  // 颈（两条 S 线 + 颈背羽）
  const nkA = K.quadPts({ x: p.neckA.x + 8, y: p.neckA.y }, { x: p.neckA.x + 42, y: p.neckA.y - 50 }, { x: p.head.x + 6, y: p.head.y + 20 }, 10);
  ribbon(ctx, nkA, 36, 30, { fill: '#efe6d0', edge: INK, lw: 2.8 });
  // 颈羽（几笔短撇）
  ctx.save(); ctx.strokeStyle = INK2; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(p.neckA.x + 14 - k * 2, p.neckA.y - 4 - k * 16); ctx.lineTo(p.neckA.x + 4 - k * 2, p.neckA.y + 4 - k * 16); ctx.stroke(); }
  ctx.restore();
  // 头
  oval(ctx, p.head.x, p.head.y, 27, 26, 0, 5);
  // 冠羽（三翎）
  for (let k = 0; k < 3; k++) {
    const pts = K.spline([{ x: p.head.x - 14, y: p.head.y - 12 + k * 3 }, { x: p.head.x - 30, y: p.head.y - 24 + k * 5 }, { x: p.head.x - 46, y: p.head.y - 18 + k * 8 }, { x: p.head.x - 54, y: p.head.y - 2 + k * 9 }], 6);
    ribbon(ctx, pts, 8.4, 1.6, { fill: '#efe6d0', edge: INK, lw: 2.2 });
  }
  // 长喙（上喙尖长）+ 喉囊（弧线 + 褶）
  ribbon(ctx, K.spline([{ x: p.head.x + 10, y: p.head.y - 12 }, { x: p.head.x + 60, y: p.head.y - 4 }, { x: p.billTipU.x, y: p.billTipU.y }, { x: p.billTipU.x - 4, y: p.billTipU.y + 9 }, { x: p.head.x + 40, y: p.head.y + 8 }, { x: p.head.x + 10, y: p.head.y + 4 }], 6), 1.4, 1.4, { fill: '#efe6d0', edge: INK, lw: 3.2 });
  ribbon(ctx, K.spline([{ x: p.head.x + 12, y: p.head.y + 6 }, { x: p.head.x + 50, y: p.head.y + 30 }, { x: p.billTipL.x, y: p.billTipL.y }, { x: p.head.x + 40, y: p.head.y + 56 }, { x: p.pouchBottom.x, y: p.pouchBottom.y + 12 }, { x: p.head.x + 4, y: p.head.y + 21 }], 6), 1.4, 1.4, { fill: '#efe6d0', edge: INK, lw: 3 });
  for (let k = 0; k < 2; k++) line(ctx, K.spline([{ x: p.head.x + 24, y: p.head.y + 14 + k * 8 }, { x: p.pouchBottom.x - 10, y: p.pouchBottom.y + 2 - k * 6 }, { x: p.billTipL.x - 12, y: p.billTipL.y - 2 - k * 4 }], 5), 2.0, { taper: true });
  // 眼（白描点睛：一圈一珠）
  ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(p.eye.x - 9, p.eye.y - 2.5); ctx.quadraticCurveTo(p.eye.x, p.eye.y - 7.5, p.eye.x + 9, p.eye.y - 3); ctx.stroke();   // 眼睑一笔
  ctx.restore();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(p.eye.x + 0.5, p.eye.y + 0.5, 2.9, 0, TAU); ctx.fill();
  // 翅（扶把的双线）
  ribbon(ctx, K.quadPts({ x: p.shoulder.x, y: p.shoulder.y }, { x: p.elbow.x, y: p.elbow.y + 6 }, { x: p.grip.x, y: p.grip.y }, 8), 18, 10, { fill: '#efe6d0', edge: INK, lw: 2.6 });
  // 把端 + 车铃
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(p.grip.x + 4, p.grip.y, 6, 0, TAU); ctx.fill();
  ctx.restore();

  // —— 车铃（画在面板坐标，随车摆动）——
  const bellX = rx + (p.grip.x + 16 - 500) * S, bellY = ry + (p.grip.y + 10 - 700) * S;
  bell(ctx, bellX, bellY, Math.sin(local * 7.4) * 0.32 + 0.25, local);
  // 铃上绶带（两条短飘带向后）
  for (let k = 0; k < 2; k++) {
    const pts = [];
    for (let i = 0; i <= 10; i++) { const u = i / 10, len = (64 + k * 30) * u; pts.push({ x: bellX - len, y: bellY - 6 + 12 * u + Math.sin(u * 5 + ph + k * 1.4) * 9 * u }); }
    ribbon(ctx, pts, 7, 1.8, { fill: '#efe6d0', edge: INK, lw: 2 });
  }
  // 铃响的三道弧线
  ctx.save(); ctx.strokeStyle = INK2; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  const ringing = K.window01(local % 1.0, 0.1, 0.75, 0.06, 0.2);
  for (let k = 0; k < 3; k++) {
    const r = 22 + k * 9 + (1 - (local % 1)) * 6;
    ctx.globalAlpha = 0.6 * ringing * (1 - k * 0.22);
    ctx.beginPath(); ctx.arc(bellX + 4, bellY + 26, r, -0.5, 0.55); ctx.stroke();
  }
  ctx.restore();

  // —— 题款（左上空处）——
  K.vtext(ctx, '鹈鹕骑行', 116, 190, { size: 34, fam: K.F.kai, weight: 700, color: INK, gap: 1.12 });
  K.sealStamp(ctx, 96, 372, 34, '白描', { bg: '#a33427' });

  // 极轻的旧纸暗角
  K.vignette(ctx, 1000, 1000, 0.16, '60,46,28');
}

export const roadTint = 'rgba(214,196,160,0.8)';
