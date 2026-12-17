// 04 唐代白描（约750，吴带当风）：纯墨线，一根线到底——羽毛、飘带、车铃随风翻飞。
// 画法：细笔兰叶描（提按粗细变化），无晕染无颜色，只在纸底上走线；披帛两条长带向后飘，车轮辐条如游丝。
import * as K from '../kit/index.js';
import { pose, TAU } from '../rig/pelican.js';

const INK = '#221b13';
const INK2 = 'rgba(34,27,19,0.75)';

// 带状笔触（两条边线 + 纸色填）：给飘带/披帛/车铃绶带用
function ribbon(ctx, pts, w0, w1, { fill = '#efe6d0', edge = INK, lw = 2.2, ease = 1, folds = 0 } = {}) {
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
    // 衣纹褶线（内部平行细线，随带身收尖）
    if (folds > 0) {
      ctx.lineWidth = lw * 0.62; ctx.strokeStyle = edge; ctx.globalAlpha = 0.85;
      for (let f = 1; f <= folds; f++) {
        const t = f / (folds + 1);
        ctx.beginPath();
        for (let i = 1; i < n - 1; i++) {
          const q = { x: L[i].x + (R[i].x - L[i].x) * t, y: L[i].y + (R[i].y - L[i].y) * t };
          i === 1 ? ctx.moveTo(q.x, q.y) : ctx.lineTo(q.x, q.y);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  }
  ctx.restore();
}
// 尖羽（白描：外缘双线 + 羽轴 + 羽枝）
function lancet(ctx, bx, by, ang, len, w, bend = 0, lw = 2.0, barbs = 5, fill = null) {
  const c = Math.cos(ang), sn = Math.sin(ang), px = -sn, py = c;
  const tip = { x: bx + c * len + px * bend, y: by + sn * len + py * bend };
  const mid = { x: bx + c * len * 0.5 + px * bend * 0.5, y: by + sn * len * 0.5 + py * bend * 0.5 };
  ctx.save(); ctx.strokeStyle = INK; ctx.lineCap = 'round';
  if (fill) {
    ctx.beginPath(); ctx.moveTo(bx, by);
    ctx.quadraticCurveTo(mid.x + px * w * 0.55, mid.y + py * w * 0.55, tip.x, tip.y);
    ctx.quadraticCurveTo(mid.x - px * w * 0.55, mid.y - py * w * 0.55, bx, by); ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
  }
  for (const side of [-1, 1]) {
    ctx.lineWidth = lw;
    ctx.beginPath(); ctx.moveTo(bx, by);
    ctx.quadraticCurveTo(mid.x + px * side * w * 0.55, mid.y + py * side * w * 0.55, tip.x, tip.y); ctx.stroke();
  }
  ctx.lineWidth = lw * 0.66;
  ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(mid.x, mid.y, tip.x, tip.y); ctx.stroke();
  ctx.lineWidth = lw * 0.46;
  for (let i = 1; i <= barbs; i++) {
    const u = i / (barbs + 1);
    const cx = bx + c * len * u + px * bend * u * u, cy = by + sn * len * u + py * bend * u * u;
    const ww = w * 0.5 * Math.sin(Math.PI * Math.min(1, u * 1.12));
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + (c * 0.5 + px * 0.86) * ww, cy + (sn * 0.5 + py * 0.86) * ww); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + (c * 0.5 - px * 0.86) * ww, cy + (sn * 0.5 - py * 0.86) * ww); ctx.stroke();
  }
  ctx.restore();
}
// 一撮草（淡墨线）
function grass(ctx, x, y, n, h, spread, seed, alpha = 0.5, lw = 1.8) {
  const r = K.mulberry32(seed);
  ctx.save(); ctx.strokeStyle = INK; ctx.globalAlpha = alpha; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (r() - 0.5) * spread, L = h * (0.55 + r() * 0.6);
    ctx.lineWidth = lw * (0.6 + r() * 0.6);
    ctx.beginPath(); ctx.moveTo(x + (r() - 0.5) * 10, y);
    ctx.quadraticCurveTo(x + Math.cos(a) * L * 0.55 + (r() - 0.5) * 8, y + Math.sin(a) * L * 0.7, x + Math.cos(a) * L + (r() - 0.5) * 14, y + Math.sin(a) * L);
    ctx.stroke();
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
    // 淡墨坡石轮廓（两处，石分三面）
    for (const rock of [[70, 640, 86], [905, 620, 76], [330, 560, 40]]) {
      const [bx, by, bw] = rock;
      g.strokeStyle = 'rgba(62,52,38,0.30)'; g.lineWidth = 2.4; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(bx - bw, by); g.quadraticCurveTo(bx - bw * 0.5, by - bw * 0.75, bx - bw * 0.1, by - bw * 0.5);
      g.quadraticCurveTo(bx + bw * 0.35, by - bw * 0.85, bx + bw * 0.6, by - bw * 0.28); g.lineTo(bx + bw * 0.78, by - bw * 0.12); g.lineTo(bx + bw, by); g.stroke();
      // 披麻皴（顺坡细线）
      g.strokeStyle = 'rgba(62,52,38,0.20)'; g.lineWidth = 1.6;
      for (let k = 0; k < 5; k++) {
        const sx = bx - bw * 0.5 + k * bw * 0.24;
        g.beginPath(); g.moveTo(sx, by - bw * (0.36 - k * 0.03)); g.quadraticCurveTo(sx + 6, by - bw * 0.16, sx - 2, by - 4); g.stroke();
      }
    }
    // 草（几撮淡线）
    grass(g, 96, 648, 7, 46, 1.1, 3, 0.42, 2.0);
    grass(g, 196, 600, 5, 30, 0.9, 5, 0.32, 1.8);
    grass(g, 876, 632, 8, 52, 1.2, 7, 0.42, 2.0);
    grass(g, 764, 588, 4, 26, 0.9, 11, 0.28, 1.6);
    grass(g, 402, 566, 4, 22, 0.8, 13, 0.24, 1.6);
    // 远鸟（三只，一/人字）
    g.strokeStyle = 'rgba(50,42,30,0.5)'; g.lineWidth = 2; g.lineCap = 'round';
    for (const [bx2, by2, bs] of [[612, 262, 1], [650, 240, 0.8], [688, 270, 0.7]]) {
      g.beginPath(); g.moveTo(bx2 - 15 * bs, by2 + 4 * bs); g.quadraticCurveTo(bx2 - 6 * bs, by2 - 6 * bs, bx2, by2); g.quadraticCurveTo(bx2 + 7 * bs, by2 - 6 * bs, bx2 + 16 * bs, by2 + 3 * bs); g.stroke();
    }
    // 云头（双勾卷云）
    g.strokeStyle = 'rgba(70,60,44,0.34)'; g.lineWidth = 2.2;
    for (const [cx, cy, cs] of [[470, 232, 1], [520, 214, 0.76]]) {
      g.beginPath(); g.moveTo(cx - 64 * cs, cy + 12 * cs);
      g.bezierCurveTo(cx - 50 * cs, cy - 4 * cs, cx - 28 * cs, cy + 2 * cs, cx - 24 * cs, cy + 14 * cs);
      g.bezierCurveTo(cx - 30 * cs, cy + 22 * cs, cx - 42 * cs, cy + 20 * cs, cx - 38 * cs, cy + 10 * cs);
      g.stroke();
      g.beginPath(); g.moveTo(cx - 16 * cs, cy + 10 * cs); g.bezierCurveTo(cx + 4 * cs, cy - 14 * cs, cx + 34 * cs, cy - 4 * cs, cx + 30 * cs, cy + 12 * cs);
      g.bezierCurveTo(cx + 22 * cs, cy + 22 * cs, cx + 10 * cs, cy + 18 * cs, cx + 14 * cs, cy + 8 * cs); g.stroke();
    }
    // 纸边卷起暗边
    g.strokeStyle = 'rgba(120,100,70,0.25)'; g.lineWidth = 2; g.strokeRect(14, 14, 972, 972);
  });
}

// ---------- 车铃（钟形：圆顶 + 收腰 + 外撇口沿 + 铃舌 + 纽环） ----------
function bell(ctx, x, y, swing, local) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(swing); ctx.scale(1.35, 1.35);
  ctx.strokeStyle = INK; ctx.fillStyle = '#efe6d0'; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // 纽环
  ctx.lineWidth = 3.0; ctx.beginPath(); ctx.arc(0, -9, 6.2, 0.15, Math.PI - 0.15); ctx.stroke();
  ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(-6, -8); ctx.lineTo(-6, -1); ctx.moveTo(6, -8); ctx.lineTo(6, -1); ctx.stroke();
  // 铃身
  ctx.lineWidth = 3.0;
  ctx.beginPath(); ctx.moveTo(-13, 26);
  ctx.bezierCurveTo(-12, 12, -8, 2, -5, -3);
  ctx.bezierCurveTo(-2, -6, 2, -6, 5, -3);
  ctx.bezierCurveTo(8, 2, 12, 12, 13, 26);
  ctx.bezierCurveTo(8, 30, -8, 30, -13, 26);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // 弦纹两道
  ctx.lineWidth = 1.7;
  ctx.beginPath(); ctx.moveTo(-8.6, 10); ctx.quadraticCurveTo(0, 13.4, 8.6, 10); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-11, 18); ctx.quadraticCurveTo(0, 21.4, 11, 18); ctx.stroke();
  // 铃舌
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 31.5, 4.2, 0, TAU); ctx.fill();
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
    const o = off(318 - k * 6, 408 + k * 13), pts = [];
    for (let i = 0; i <= 18; i++) {
      const u = i / 20, len = (250 + k * 56) * u;
      pts.push({ x: o.x - len + Math.sin(u * 4.4 + ph - k * 0.8) * 22 * u, y: o.y + (26 + k * 13) * u * u + Math.sin(u * 5.2 + ph + k * 1.3) * (28 + k * 9) * u * amp });
    }
    ribbon(ctx, pts, 24 - k * 4, 4.2, { fill: '#efe6d0', edge: INK, lw: 2.4, folds: 1 });
  }
  // 颈后披帛（自肩头被风掀起的 U 形长带）
  for (let k = 0; k < 2; k++) {
    const o = off(452, 396 + k * 8), pts = [];
    for (let i = 0; i <= 22; i++) {
      const u = i / 22, len = (250 + k * 120) * u;
      pts.push({ x: o.x - len * 0.92 + Math.sin(u * 3.8 + ph + k * 1.7) * 16 * u, y: o.y - 128 * u + 62 * u * u + Math.sin(u * 4.6 + ph + k * 2.3) * 22 * u });
    }
    ribbon(ctx, pts, 18 - k * 3, 3.6, { fill: '#efe6d0', edge: INK, lw: 2.4, folds: 1 });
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

  // 车轮：双圈（外辋 + 内缘）+ 十八游丝辐 + 毂（双圈 + 辐座）+ 辋节
  for (const w of [p.rear, p.front]) {
    oval(ctx, w.x, w.y, w.r, w.r, 0, 5.4);
    oval(ctx, w.x, w.y, w.r - 5.5, w.r - 5.5, 0, 2.2);
    ctx.save(); ctx.strokeStyle = INK; ctx.lineCap = 'round';
    for (let k = 0; k < 18; k++) {
      const a = w.a + k * TAU / 18;
      const gx = w.x + Math.cos(a) * (w.r - 5), gy = w.y + Math.sin(a) * (w.r - 5);
      K.inkStroke(ctx, [{ x: w.x + Math.cos(a) * 8, y: w.y + Math.sin(a) * 8 }, { x: (w.x + gx) / 2 + 1.2, y: (w.y + gy) / 2 - 1.0 }, { x: gx, y: gy }], { w: 2.4, color: INK, vary: 0.2, taper: true });
    }
    ctx.restore();
    oval(ctx, w.x, w.y, 9.5, 9.5, 0, 3.6);
    oval(ctx, w.x, w.y, 3.2, 3.2, 0, 2.4);
    for (let k = 0; k < 9; k++) { const a = w.a + k * TAU / 9 + 0.2; ctx.strokeStyle = INK2; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(w.x + Math.cos(a) * (w.r - 4.4), w.y + Math.sin(a) * (w.r - 4.4)); ctx.lineTo(w.x + Math.cos(a) * (w.r - 0.8), w.y + Math.sin(a) * (w.r - 0.8)); ctx.stroke(); }
  }
  // 车架（双勾管：外线 + 纸色内线）
  for (const [a, b] of p.frame) line(ctx, [{ x: a.x, y: a.y }, { x: (a.x + b.x) / 2 + K.jit(a.x, a.y, 1.4, 2), y: (a.y + b.y) / 2 + K.jit(b.x, b.y, 1.4, 3) }, { x: b.x, y: b.y }], 7.4, { taper: false, vary: 0.12 });
  for (const [a, b] of p.frame) { ctx.save(); ctx.strokeStyle = '#efe6d0'; ctx.lineWidth = 3.0; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.restore(); }
  // 鞍座（双勾 + 座钉）+ 链（点线）
  line(ctx, K.spline([{ x: 434, y: 396 }, { x: 452, y: 388 }, { x: 472, y: 394 }, { x: 470, y: 404 }], 5), 4.4, { taper: true });
  line(ctx, K.spline([{ x: 446, y: 392 }, { x: 460, y: 394 }, { x: 462, y: 402 }], 4), 2.2, { taper: true });
  ctx.save(); ctx.strokeStyle = INK2; ctx.lineWidth = 1.6; ctx.setLineDash([3, 4.4]); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(p.bb.x, p.bb.y - 9); ctx.lineTo(p.rear.x, p.rear.y - 9); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(p.bb.x, p.bb.y + 9); ctx.lineTo(p.rear.x, p.rear.y + 9); ctx.stroke(); ctx.restore();
  // 曲柄
  line(ctx, [{ x: p.pedalL.x, y: p.pedalL.y }, { x: p.bb.x, y: p.bb.y }, { x: p.pedalR.x, y: p.pedalR.y }], 4.2, { taper: false });
  oval(ctx, p.bb.x, p.bb.y, 8, 8, 0, 3.2);
  // 腿（兰叶：大腿粗小腿细；鳞纹小弧 + 胫距）
  for (const lg of [p.thighL, p.thighR]) {
    ribbon(ctx, K.spline([lg[0], { x: (lg[0].x + lg[1].x) / 2 + 6, y: (lg[0].y + lg[1].y) / 2 }, lg[1], lg[2]], 6), 16, 7.5, { fill: '#efe6d0', edge: INK, lw: 2.6 });
    const legPts = K.spline([lg[0], { x: (lg[0].x + lg[1].x) / 2 + 6, y: (lg[0].y + lg[1].y) / 2 }, lg[1], lg[2]], 12);
    ctx.save(); ctx.strokeStyle = INK2; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
    for (let i = 1; i < legPts.length - 1; i += 2) {
      const a = legPts[i - 1], b = legPts[i + 1], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
      const nx = -dy / d, ny = dx / d, w = 7.4 - i * 0.26;
      ctx.beginPath(); ctx.moveTo(legPts[i].x - nx * w, legPts[i].y - ny * w); ctx.quadraticCurveTo(legPts[i].x + dx / d * 2.4, legPts[i].y + dy / d * 2.4, legPts[i].x + nx * w, legPts[i].y + ny * w); ctx.stroke();
    }
    ctx.restore();
  }
  // 蹼足（扇形三趾 + 趾节 + 蹼膜弧）
  for (const pe of [p.pedalL, p.pedalR]) {
    for (let k = -1; k <= 1; k++) {
      line(ctx, [{ x: pe.x + 2, y: pe.y }, { x: pe.x + 9 + k * 1.5, y: pe.y + 1.5 + k * 2.5 }, { x: pe.x + 19 + k * 3.5, y: pe.y + 4 + k * 6 }], 3.2, { taper: true });
      ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(pe.x + 4, pe.y + 2); ctx.quadraticCurveTo(pe.x + 13, pe.y + 5 + k * 3, pe.x + 19 + k * 3.5, pe.y + 4 + k * 6); ctx.stroke();
      ctx.restore();
    }
  }
  // 尾羽（五片，长短相间；每片带羽轴与羽枝）
  for (let k = 0; k < 4; k++) {
    const bx = 348 - k * 2, by = 424 + k * 7, ang = Math.PI + 0.08 + (k - 1.5) * 0.09, len = 56 - Math.abs(k - 1.5) * 9;
    lancet(ctx, bx, by, ang, len, 18, -6 - k * 1.0, 2.1, 2, '#efe6d0');
  }
  // 身（椭圆轮廓，提按）+ 腹胸短羽（成组小弧，顺体势）
  oval(ctx, 398, 436, 76, 52, -0.2, 5.6);
  ctx.save(); ctx.strokeStyle = INK; ctx.lineCap = 'round';
  for (let k = 0; k < 14; k++) {
    const a = 0.18 + k * 0.14 + 0.0;                  // 腹至胸（椭圆下右侧）
    const rr = 1 - 0.06 * ((k % 3) + 1) * 0.5;
    const cx = 398 + Math.cos(a) * 76 * rr, cy = 436 + Math.sin(a) * 52 * rr;
    const l = 9 + (k % 4) * 2.2;
    ctx.lineWidth = 2.0; ctx.globalAlpha = 0.9;
    ctx.beginPath(); ctx.arc(cx, cy, l, a + 1.9, a + 2.75); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx + 5, cy + 2, l * 0.72, a + 1.95, a + 2.7); ctx.stroke();
  }
  ctx.restore();
  // 折翼：四层羽（飞羽→次级→大覆→小覆），每片填纸色、带羽轴羽枝——层层压叠不糊
  ctx.save(); ctx.translate(398, 436); ctx.rotate(-0.2);
  // 翼底（覆羽区轮廓）
  ctx.beginPath(); ctx.moveTo(50, -12); ctx.bezierCurveTo(34, -46, -8, -50, -42, -34);
  ctx.bezierCurveTo(-54, -26, -58, -10, -56, 4); ctx.bezierCurveTo(-28, 10, 18, 6, 50, -12); ctx.closePath();
  ctx.fillStyle = '#efe6d0'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3.2; ctx.lineJoin = 'round'; ctx.stroke();
  // ① 飞羽 4 片（最长，扇向左后）
  for (let k = 0; k < 4; k++) lancet(ctx, 10 - k * 13, -10 + k * 8, Math.PI + 0.34 - k * 0.04, 82 - k * 6, 24, -12 + k * 2.2, 2.2, 3, '#efe6d0');
  // ② 次级飞羽 4 片
  for (let k = 0; k < 4; k++) lancet(ctx, 30 - k * 14, -20 + k * 5, Math.PI + 0.38, 52 - k * 3, 19, -7, 1.9, 2, '#efe6d0');
  // ③ 大覆羽 5 片
  for (let k = 0; k < 5; k++) lancet(ctx, 36 - k * 13, -28 + k * 3.2, Math.PI + 0.42, 36 - k * 1.5, 15, -4, 1.8, 1, '#efe6d0');
  // ④ 小覆羽 6 片 + 顶排 5 片（最短，无羽枝）
  for (let k = 0; k < 6; k++) lancet(ctx, 36 - k * 11, -35 + k * 2.0, Math.PI + 0.46, 25, 12, -3, 1.6, 0, '#efe6d0');
  for (let k = 0; k < 5; k++) lancet(ctx, 32 - k * 10, -41 + k * 1.7, Math.PI + 0.52, 17, 10, -2, 1.5, 0, '#efe6d0');
  ctx.restore();
  // 颈（两条 S 线 + 颈背鳞羽两列 + 颈根披羽）
  const nkA = K.quadPts({ x: p.neckA.x + 8, y: p.neckA.y }, { x: p.neckA.x + 42, y: p.neckA.y - 50 }, { x: p.head.x + 6, y: p.head.y + 20 }, 14);
  ribbon(ctx, nkA, 38, 32, { fill: '#efe6d0', edge: INK, lw: 2.8 });
  ctx.save(); ctx.strokeStyle = INK; ctx.lineCap = 'round';
  for (let i = 2; i < nkA.length - 2; i++) {
    const a = nkA[i - 1], b = nkA[i + 1], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
    const nx = -dy / d, ny = dx / d, hw = 12 - i * 0.18;
    ctx.lineWidth = 1.6;
    for (const side of [-1]) {
      ctx.beginPath(); ctx.moveTo(nkA[i].x + nx * side * hw * 0.35, nkA[i].y + ny * side * hw * 0.35);
      ctx.quadraticCurveTo(nkA[i].x + dx / d * 4 + nx * side * hw * 0.85, nkA[i].y + dy / d * 4 + ny * side * hw * 0.85,
        nkA[i].x + nx * side * hw, nkA[i].y + ny * side * hw); ctx.stroke();
    }
  }
  // 颈根披羽（四片短锋）
  for (let k = 0; k < 4; k++) lancet(ctx, p.neckA.x + 2 + k * 7, p.neckA.y + 6 - k * 3, Math.PI * 0.94 + k * 0.05, 34, 13, -4, 1.9, 3);
  ctx.restore();
  // 头
  oval(ctx, p.head.x, p.head.y, 28, 27, 0, 5.2);
  // 冠羽（三翎，短，只出头顶上方，不压脸）
  for (let k = 0; k < 3; k++) lancet(ctx, p.head.x - 12 + k * 6, p.head.y - 22 + k * 2, Math.PI * 1.00 + 0.28 + k * 0.16, 30 - k * 3, 9, 5, 1.8, 2);
  // 鼻孔
  ctx.save(); ctx.strokeStyle = INK2; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(p.head.x + 22, p.head.y - 9); ctx.lineTo(p.head.x + 29, p.head.y - 7); ctx.stroke();
  ctx.restore();
  // 长喙（上喙：填纸色双勾）+ 喉囊（袋形 + 褶）+ 喙脊线 + 喙甲
  ctx.save(); ctx.fillStyle = '#efe6d0'; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.lineWidth = 3.0;
  ctx.beginPath(); ctx.moveTo(p.head.x + 12, p.head.y - 10);
  ctx.quadraticCurveTo(p.head.x + 54, p.head.y - 12, p.billTipU.x, p.billTipU.y);
  ctx.quadraticCurveTo(p.head.x + 54, p.head.y + 2, p.head.x + 12, p.head.y + 4); ctx.closePath(); ctx.fill(); ctx.stroke();
  // 喉囊（袋）
  ctx.lineWidth = 2.8;
  ctx.beginPath(); ctx.moveTo(p.head.x + 12, p.head.y + 4);
  ctx.quadraticCurveTo(p.head.x + 44, p.head.y + 6, p.billTipL.x, p.billTipL.y);
  ctx.quadraticCurveTo(p.pouchBottom.x + 6, p.pouchBottom.y + 14, p.pouchBottom.x - 16, p.pouchBottom.y + 12);
  ctx.quadraticCurveTo(p.head.x + 4, p.head.y + 44, p.head.x + 4, p.head.y + 18); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  // 喙脊 + 喙甲
  line(ctx, K.spline([{ x: p.head.x + 14, y: p.head.y - 7 }, { x: p.head.x + 52, y: p.head.y - 6 }, { x: p.billTipU.x - 8, y: p.billTipU.y + 2 }], 5), 1.8, { taper: true });
  line(ctx, K.spline([{ x: p.billTipU.x - 16, y: p.billTipU.y - 2 }, { x: p.billTipU.x - 6, y: p.billTipU.y + 1 }, { x: p.billTipU.x - 8, y: p.billTipU.y + 9 }], 4), 1.8, { taper: true });
  // 喉囊褶（四道，顺袋势）
  for (let k = 0; k < 4; k++) line(ctx, K.spline([{ x: p.head.x + 20 + k * 4, y: p.head.y + 16 + k * 4 }, { x: p.pouchBottom.x - 14 + k * 5, y: p.pouchBottom.y + 4 + k * 1.5 }, { x: p.billTipL.x - 24 + k * 5, y: p.billTipL.y - 6 + k * 3.5 }], 6), 1.8, { taper: true });
  // 眼（白描点睛：一圈一珠）
  ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(p.eye.x - 9, p.eye.y - 2.5); ctx.quadraticCurveTo(p.eye.x, p.eye.y - 7.5, p.eye.x + 9, p.eye.y - 3); ctx.stroke();   // 眼睑一笔
  ctx.beginPath(); ctx.moveTo(p.eye.x - 7, p.eye.y + 4.5); ctx.quadraticCurveTo(p.eye.x + 1, p.eye.y + 8.5, p.eye.x + 8, p.eye.y + 3.5); ctx.stroke();   // 下睑
  ctx.beginPath(); ctx.moveTo(p.eye.x - 12, p.eye.y - 8); ctx.quadraticCurveTo(p.eye.x, p.eye.y - 12, p.eye.x + 13, p.eye.y - 8.5); ctx.stroke(); // 眉弧
  ctx.restore();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(p.eye.x + 0.5, p.eye.y + 0.5, 2.9, 0, TAU); ctx.fill();
  // 扶把之翅（双线 + 肘节褶 + 翼尖小覆羽）
  const armPts = K.quadPts({ x: p.shoulder.x, y: p.shoulder.y }, { x: p.elbow.x, y: p.elbow.y + 6 }, { x: p.grip.x, y: p.grip.y }, 10);
  ribbon(ctx, armPts, 20, 11, { fill: '#efe6d0', edge: INK, lw: 2.6 });
  ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 1.7; ctx.lineCap = 'round';
  for (let i = 3; i < 8; i++) { const q = armPts[i]; ctx.beginPath(); ctx.moveTo(q.x - 4, q.y - 8); ctx.quadraticCurveTo(q.x, q.y - 1, q.x + 4, q.y + 4); ctx.stroke(); }
  ctx.restore();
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
