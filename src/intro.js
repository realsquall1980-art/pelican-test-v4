// 片头（0–5 s）：纸底 + 衬线标题 + 右上素描插图（p5.brush 铅笔）「图一 鹈鹕骑行图（摹本）」+ 两条字幕 + 出处小字。
import * as K from './kit/index.js';
import { pose } from './rig/pelican.js';

export const SKETCH = { x: 1196, y: 60, w: 628, h: 628 };

export function drawIntroBack(ctx, local, t) {
  K.paperBase(ctx, 1920, 1080, { base: '#efe3c8', mottle: '#dcc79c', mA: 0.42, seed: 3, fiber: 0.055 });
  K.vignette(ctx, 1920, 1080, 0.24);
  // 图版式双细线边框
  ctx.save();
  ctx.strokeStyle = 'rgba(72,56,34,0.55)'; ctx.lineWidth = 2.4; ctx.strokeRect(42, 38, 1836, 1004);
  ctx.lineWidth = 1; ctx.strokeRect(50, 46, 1820, 988);
  // 四角小装饰
  ctx.fillStyle = 'rgba(72,56,34,0.6)';
  for (const [x, y] of [[62, 58], [1858, 58], [62, 1022], [1858, 1022]]) { ctx.beginPath(); ctx.arc(x, y, 4.5, 0, K.TAU); ctx.fill(); }
  ctx.restore();
  // 主标题
  K.text(ctx, '《鹈鹕测试》', 126, 330, { size: 138, fam: K.F.song, weight: 700, color: '#231b10' });
  K.text(ctx, 'THE PELICAN TEST', 134, 400, { size: 36, fam: K.F.latin, color: '#5b4a30', ls: 8 });
  ctx.fillStyle = 'rgba(62,48,30,0.55)'; ctx.fillRect(134, 430, 600, 2.5);
  K.text(ctx, '一部代码动画短片  ·  20 个时代  ·  137 秒', 134, 470, { size: 23, fam: K.F.song, color: '#6a573a' });
  // 素描框 + 图注
  ctx.strokeStyle = 'rgba(62,48,30,0.55)'; ctx.lineWidth = 1.6; ctx.strokeRect(SKETCH.x, SKETCH.y, SKETCH.w, SKETCH.h);
  ctx.lineWidth = 0.8; ctx.strokeRect(SKETCH.x + 6, SKETCH.y + 6, SKETCH.w - 12, SKETCH.h - 12);
  K.text(ctx, '图一  鹈鹕骑行图（摹本）', SKETCH.x + 30, SKETCH.y + SKETCH.h + 46, { size: 27, fam: K.F.song, weight: 600, color: '#463826' });
}

export function drawIntroFront(ctx, local) {
  const a1 = K.window01(local, 0.85, 5.06, 0.09, 0.05);
  const a2 = K.window01(local, 4.0, 5.06, 0.025, 0.045);
  K.text(ctx, '人类自古以来就痴迷于画鹈鹕骑自行车。', 130, 668, { size: 60, fam: K.F.song, weight: 700, color: '#1f180e', alpha: a1 });
  K.text(ctx, '——早在自行车被发明之前。', 168, 758, { size: 50, fam: K.F.song, weight: 600, color: '#2c2316', alpha: a2 });
  K.text(ctx, '——《鹈鹕骑行艺术通史》，卷一', 168, 810, { size: 25, fam: K.F.song, color: '#7b6847', alpha: a2 * 0.95 });
}

// p5.brush 铅笔素描（屏幕坐标；WEBGL 原点在画布中心 → 先平移到左上）
export function introBrush(p, local, t) {
  const a = K.window01(local, 0.35, 5.06, 0.14, 0.08);
  if (a <= 0.01) return;
  const s = pose(1.2);
  p.push();
  p.translate(-960, -540);
  p.translate(SKETCH.x + SKETCH.w / 2, SKETCH.y + SKETCH.h / 2 + 6);
  p.scale(1.16);
  p.translate(-448, -486);
  brush.instance(p);
  brush.noFill(); brush.noHatch(); brush.noWash(); brush.noField(); brush.noStroke();
  brush.set('HB', '#3d2e1d', 3.3);
  const L = (a0, b0) => brush.line(a0.x, a0.y, b0.x, b0.y);
  const C = (pts) => { for (let i = 1; i < pts.length; i++) L(pts[i - 1], pts[i]); };
  // 车轮（双圈）+ 轮毂 + 6 辐条（随脚踏慢慢转）
  for (const w of [s.rear, s.front]) {
    C(K.ellipsePts(w.x, w.y, w.r, w.r, 30));
    C(K.ellipsePts(w.x, w.y, w.r - 5, w.r - 5, 26));
    C(K.ellipsePts(w.x, w.y, 8, 8, 12));
    for (let k = 0; k < 6; k++) { const an = w.a * 0.25 + k * Math.PI / 3; L({ x: w.x + Math.cos(an) * 9, y: w.y + Math.sin(an) * 9 }, { x: w.x + Math.cos(an) * (w.r - 6), y: w.y + Math.sin(an) * (w.r - 6) }); }
  }
  // 车架 / 曲柄 / 车把 / 坐垫
  for (const [a0, b0] of s.frame) { L(a0, b0); L({ x: a0.x + 2.2, y: a0.y + 1.4 }, { x: b0.x + 2.2, y: b0.y + 1.4 }); }
  L(s.pedalL, s.bb); L(s.bb, s.pedalR); C(K.ellipsePts(s.bb.x, s.bb.y, 11, 11, 12));
  C([{ x: s.seatTop.x - 30, y: s.seatTop.y - 6 }, { x: s.seatTop.x - 4, y: s.seatTop.y - 14 }, { x: s.seatTop.x + 26, y: s.seatTop.y - 10 }, { x: s.seatTop.x + 22, y: s.seatTop.y - 2 }]);
  C([{ x: s.bars.x - 24, y: s.bars.y - 2 }, { x: s.bars.x - 2, y: s.bars.y - 10 }, { x: s.bars.x + 22, y: s.bars.y - 16 }]);
  // 身体（外廓）+ 翼（内弧）+ 腹下排线 + 尾羽
  C(K.ellipsePts(398, 434, 64, 43, 30, -0.2));
  C(K.quadPts({ x: 350, y: 422 }, { x: 390, y: 464 }, { x: 446, y: 450 }, 10));
  for (let k = 0; k < 5; k++) { const bx = 358 + k * 16; L({ x: bx, y: 464 - k * 1.6 }, { x: bx - 14, y: 480 - k * 1.6 }); }
  for (const dy of [-14, 0, 12]) L({ x: 344, y: 436 }, { x: 292, y: 430 + dy });
  // 颈（双线 S 弯）+ 喉囊下皱
  const nk = K.quadPts({ x: 436, y: 416 }, { x: 468, y: 356 }, { x: s.head.x - 4, y: s.head.y + 14 }, 9);
  C(nk); C(nk.map((q) => ({ x: q.x - 14, y: q.y + 3 })));
  // 头 / 眼 / 长喙 / 喉囊
  C(K.ellipsePts(s.head.x, s.head.y, 20, 20, 20));
  C(K.ellipsePts(s.eye.x, s.eye.y, 3.8, 3.8, 8)); L({ x: s.eye.x - 7, y: s.eye.y - 8 }, { x: s.eye.x + 5, y: s.eye.y - 11 });
  L({ x: s.head.x + 14, y: s.head.y - 5 }, s.billTipU); L({ x: s.head.x + 12, y: s.head.y + 3 }, s.billTipL);
  L({ x: s.head.x + 14, y: s.head.y - 1 }, { x: s.billTipU.x - 6, y: s.billTipU.y - 2 });
  C(K.quadPts({ x: s.head.x + 14, y: s.head.y + 10 }, { x: s.pouchBottom.x + 4, y: s.pouchBottom.y + 16 }, s.billTipL, 11));
  C(K.quadPts({ x: s.head.x + 22, y: s.head.y + 16 }, { x: s.pouchBottom.x - 2, y: s.pouchBottom.y + 6 }, s.billTipL.x - 12, s.billTipL.y - 2, 8));
  // 翅（扶把）+ 羽尖三笔 + 双腿
  C(K.quadPts(s.shoulder, s.elbow, s.grip, 9));
  for (const t of [0.55, 0.72, 0.88]) { const q = K.quadPts(s.shoulder, s.elbow, s.grip, 20)[Math.round(t * 20)]; L(q, { x: q.x - 16, y: q.y + 12 }); }
  for (const lg of [s.thighL, s.thighR]) { C(lg); }
  // 地面线 + 排线 + 落款
  L({ x: 262, y: 712 }, { x: 606, y: 712 });
  for (let k = 0; k < 14; k++) { const x = 272 + k * 24; L({ x, y: 720 }, { x: x + 18, y: 734 }); }
  brush.set('HB', '#5a4830', 2.2);
  L({ x: 520, y: 742 }, { x: 600, y: 742 });
  p.pop();
}
