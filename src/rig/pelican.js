// 鹈鹕 + 自行车骨架木偶（v4 全新）。pose(t) 只算点位，不画东西；各时代拿点位用自己的笔法画。
// 坐标：1000×1000 面板，地面 y=700，鹈鹕朝右。脚踏一圈 = 2 拍 = 1 s（crankA = 2π·t，全片连续）。
import { TAU, clamp, lerp, ellipsePts, quadPts } from '../kit/index.js';

export { TAU };
export const GY = 700;            // 地面
export const R = 70;              // 车轮半径
export const CRANK_R = 30;        // 曲柄半径
const THIGH = 76, SHIN = 84;

export function pose(t) {
  const crankA = TAU * t;                 // 1 圈 / 秒 = 两拍一圈
  const wheelA = crankA * 2.2;
  const hubY = GY - R;
  const rear = { x: 336, y: hubY, r: R, a: wheelA };
  const front = { x: 514, y: hubY, r: R, a: wheelA };
  const bb = { x: 408, y: 604 };
  const pedalL = { x: bb.x + Math.cos(crankA) * CRANK_R, y: bb.y + Math.sin(crankA) * CRANK_R };
  const pedalR = { x: bb.x - Math.cos(crankA) * CRANK_R, y: bb.y - Math.sin(crankA) * CRANK_R };
  const bounce = Math.abs(Math.sin(crankA)) * 2.4;          // 每半拍起伏
  const seat = { x: 384, y: 502 };
  const hip = { x: 390, y: 478 - bounce };
  const sway = Math.sin(crankA * 2) * 4;                    // 颈随踩踏轻摆
  const neckA = { x: 436, y: 408 - bounce * 0.5 };
  const head = { x: 486 + sway, y: 274 - bounce * 0.5 };
  const eye = { x: head.x + 5, y: head.y - 8 };
  const billTipU = { x: head.x + 106, y: head.y + 18 };
  const billTipL = { x: head.x + 100, y: head.y + 31 };
  const pouchBottom = { x: head.x + 56, y: head.y + 62 + Math.sin(crankA * 2 + 0.6) * 2 };
  const bars = { x: 512, y: 520 };
  const grip = { x: 538, y: 504 };
  const shoulder = { x: 422, y: 428 - bounce * 0.5 };
  const elbow = { x: 466, y: 468 - bounce * 0.3 };
  const tail = [{ x: 342, y: 438 - bounce * 0.4 }, { x: 314, y: 428 - bounce * 0.4 }, { x: 296, y: 436 - bounce * 0.4 }];

  // 两段 IK（膝朝前上）
  const solve = (ped) => {
    const dx = ped.x - hip.x, dy = ped.y - hip.y;
    const d = Math.min(THIGH + SHIN - 1, Math.max(22, Math.hypot(dx, dy)));
    const a = (THIGH * THIGH - SHIN * SHIN + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, THIGH * THIGH - a * a));
    const ux = dx / d, uy = dy / d;
    return { x: hip.x + ux * a - uy * h * -1, y: hip.y + uy * a + ux * h * -1 };   // 取前侧膝
  };
  const kneeR = solve(pedalR), kneeL = solve(pedalL);

  const seatTop = { x: 386, y: 502 };
  const headTop = { x: 500, y: 534 };
  const headBot = { x: 508, y: 570 };
  const frame = [
    [rear, bb], [bb, seatTop], [seatTop, headTop], [headTop, headBot], [headBot, bb],
    [seatTop, rear], [headBot, front], [headTop, bars], [bars, grip],
  ];

  return {
    t, crankA, wheelA, rear, front, bb, pedalL, pedalR, seat, hip, shoulder, elbow, grip, bars,
    neckA, head, eye, billTipU, billTipL, pouchBottom, tail, kneeL, kneeR, frame, seatTop, headTop, headBot,
    thighL: [hip, kneeL, pedalL], thighR: [hip, kneeR, pedalR],
  };
}

// —— 通用骨架画法（可调：线色 / 线宽 / 填充 / 辐条数 / 剪影） ——
export function drawSkel(ctx, t, o = {}) {
  const p = o.pose || pose(t);
  const lw = o.lw ?? 1, line = o.line ?? '#1c1a17';
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (o.silhouette) {
    ctx.fillStyle = ctx.strokeStyle = o.silColor || '#000';
    for (const w of [p.rear, p.front]) { ctx.lineWidth = Math.max(3, (o.silW ?? 7)); ctx.beginPath(); ctx.arc(w.x, w.y, w.r - (o.silW ?? 7) / 2, 0, TAU); ctx.stroke(); }
      for (const [a, b] of p.frame) { ctx.lineWidth = (o.silW ?? 8) * 0.8; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
    ctx.beginPath(); ctx.ellipse(398, 434, 64, 43, -0.2, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(438, 408); ctx.quadraticCurveTo(450, 344, p.head.x - 6, p.head.y + 8); ctx.lineTo(p.head.x + 15, p.head.y + 14); ctx.quadraticCurveTo(470, 354, 464, 426); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(p.head.x, p.head.y, 19, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(p.head.x + 12, p.head.y - 6); ctx.lineTo(p.billTipU.x, p.billTipU.y); ctx.lineTo(p.billTipL.x, p.billTipL.y); ctx.quadraticCurveTo(p.pouchBottom.x, p.pouchBottom.y + 6, p.head.x + 2, p.head.y + 16); ctx.closePath(); ctx.fill();
    for (const lg of [p.thighL, p.thighR]) { ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(lg[0].x, lg[0].y); ctx.lineTo(lg[1].x, lg[1].y); ctx.lineTo(lg[2].x, lg[2].y); ctx.stroke(); }
    ctx.restore(); return;
  }
  // 车轮
  for (const w of [p.rear, p.front]) {
    ctx.strokeStyle = o.tire ?? line; ctx.lineWidth = (o.tireW ?? 5.5) * lw;
    ctx.beginPath(); ctx.arc(w.x, w.y, w.r, 0, TAU); ctx.stroke();
    const ns = o.spokes ?? 8;
    ctx.strokeStyle = o.spokeColor ?? line; ctx.lineWidth = 1.3 * lw;
    for (let k = 0; k < ns; k++) { const a = w.a + k * TAU / ns; ctx.beginPath(); ctx.moveTo(w.x + Math.cos(a) * 5, w.y + Math.sin(a) * 5); ctx.lineTo(w.x + Math.cos(a) * (w.r - 4), w.y + Math.sin(a) * (w.r - 4)); ctx.stroke(); }
    ctx.fillStyle = o.spokeColor ?? line; ctx.beginPath(); ctx.arc(w.x, w.y, 4.5 * lw, 0, TAU); ctx.fill();
  }
  // 车架
  ctx.strokeStyle = o.frame ?? line; ctx.lineWidth = (o.frameW ?? 4.6) * lw;
  for (const [a, b] of p.frame) { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
  // 曲柄 + 脚踏 + 腿
  ctx.strokeStyle = o.leg ?? line; ctx.lineWidth = (o.legW ?? 5.5) * lw;
  ctx.beginPath(); ctx.moveTo(p.pedalL.x, p.pedalL.y); ctx.lineTo(p.bb.x, p.bb.y); ctx.lineTo(p.pedalR.x, p.pedalR.y); ctx.stroke();
  for (const lg of [p.thighL, p.thighR]) { ctx.beginPath(); ctx.moveTo(lg[0].x, lg[0].y); ctx.lineTo(lg[1].x, lg[1].y); ctx.lineTo(lg[2].x, lg[2].y); ctx.stroke(); }
  // 脚掌
  ctx.lineWidth = 3.2 * lw;
  for (const pe of [p.pedalL, p.pedalR]) { ctx.beginPath(); ctx.moveTo(pe.x - 4, pe.y - 2); ctx.lineTo(pe.x + 13, pe.y); ctx.stroke(); }
  // 身体
  if (o.fillBody) { ctx.fillStyle = o.fillBody; ctx.beginPath(); ctx.ellipse(398, 434, 64, 43, -0.2, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = o.body ?? line; ctx.lineWidth = (o.bodyW ?? 4.4) * lw;
  ctx.beginPath(); ctx.ellipse(398, 434, 64, 43, -0.2, 0, TAU); ctx.stroke();
  // 尾羽
  ctx.beginPath(); p.tail.forEach((q, k) => (k ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x + 4, q.y + 6))); ctx.lineTo(350, 452); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(348, 430); ctx.lineTo(302, 438); ctx.lineTo(350, 446); ctx.stroke();
  // 颈
  ctx.lineWidth = (o.neckW ?? 8) * lw;
  ctx.beginPath(); ctx.moveTo(p.neckA.x, p.neckA.y); ctx.quadraticCurveTo(p.neckA.x + 34, p.neckA.y - 56, p.head.x - 4, p.head.y + 14); ctx.stroke();
  // 头
  if (o.fillBody) { ctx.fillStyle = o.fillBody; ctx.beginPath(); ctx.arc(p.head.x, p.head.y, 19, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = o.body ?? line; ctx.lineWidth = (o.bodyW ?? 4.4) * lw;
  ctx.beginPath(); ctx.arc(p.head.x, p.head.y, 19, 0, TAU); ctx.stroke();
  // 喙 + 喉囊
  ctx.fillStyle = o.pouch ?? o.billColor ?? '#e9a545';
  ctx.beginPath(); ctx.moveTo(p.head.x + 14, p.head.y + 6); ctx.lineTo(p.billTipL.x, p.billTipL.y);
  ctx.quadraticCurveTo(p.pouchBottom.x, p.pouchBottom.y + 10, p.head.x + 2, p.head.y + 20); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = o.billLine ?? line; ctx.lineWidth = 3.2 * lw; ctx.stroke();
  ctx.fillStyle = o.billColor ?? '#e9a545';
  ctx.beginPath(); ctx.moveTo(p.head.x + 12, p.head.y - 4); ctx.lineTo(p.billTipU.x, p.billTipU.y); ctx.lineTo(p.billTipL.x - 2, p.billTipL.y - 3); ctx.closePath(); ctx.fill(); ctx.stroke();
  // 眼
  ctx.fillStyle = o.eye ?? '#14110d'; ctx.beginPath(); ctx.arc(p.eye.x, p.eye.y, 3.0 * lw, 0, TAU); ctx.fill();
  // 翅（肩→肘→把）
  ctx.strokeStyle = o.body ?? line; ctx.lineWidth = (o.wingW ?? 6) * lw;
  ctx.beginPath(); ctx.moveTo(p.shoulder.x, p.shoulder.y); ctx.quadraticCurveTo(p.elbow.x, p.elbow.y, p.grip.x, p.grip.y); ctx.stroke();
  ctx.restore();
}

// —— 骨架的多边形/折线（给示波器、影子、像素、SVG 等“自绘”场景用） ——
export function pelicanPolys(p) {
  const body = { x: 398, y: 434 };
  const out = [];
  const circ = (cx, cy, r, n = 18) => ellipsePts(cx, cy, r, r, n);
  out.push({ pts: circ(p.rear.x, p.rear.y, p.rear.r, 26), closed: true });
  out.push({ pts: circ(p.front.x, p.front.y, p.front.r, 26), closed: true });
  for (const [a, b] of p.frame) out.push({ pts: [a, b], closed: false });
  out.push({ pts: ellipsePts(body.x, body.y, 64, 43, 22, -0.2), closed: true });
  out.push({ pts: quadPts(p.neckA, { x: p.neckA.x + 34, y: p.neckA.y - 56 }, { x: p.head.x - 4, y: p.head.y + 14 }, 8), closed: false });
  out.push({ pts: quadPts({ x: p.neckA.x + 12, y: p.neckA.y + 12 }, { x: p.neckA.x + 48, y: p.neckA.y - 44 }, { x: p.head.x + 8, y: p.head.y + 22 }, 8), closed: false });
  out.push({ pts: circ(p.head.x, p.head.y, 19, 14), closed: true });
  out.push({ pts: [{ x: p.head.x + 12, y: p.head.y - 4 }, p.billTipU, p.billTipL], closed: true });
  out.push({ pts: quadPts({ x: p.head.x + 14, y: p.head.y + 8 }, { x: p.pouchBottom.x, y: p.pouchBottom.y + 12 }, p.billTipL, 8), closed: true });
  out.push({ pts: quadPts(p.shoulder, p.elbow, p.grip, 6), closed: false });
  for (const lg of [p.thighL, p.thighR]) {
    out.push({ pts: lg, closed: false });
    out.push({ pts: [{ x: lg[0].x - 10, y: lg[0].y + 16 }, { x: lg[0].x + 8, y: lg[0].y - 12 }, { x: lg[1].x + 4, y: lg[1].y - 14 }, { x: lg[1].x - 8, y: lg[1].y + 12 }], closed: true });
    out.push({ pts: [{ x: lg[1].x - 8, y: lg[1].y + 12 }, { x: lg[1].x + 4, y: lg[1].y - 14 }, { x: lg[2].x + 4, y: lg[2].y - 12 }, { x: lg[2].x - 8, y: lg[2].y + 12 }], closed: true });
  }
  return out;
}

// 前景路上骑手摆放（main.js 用；场景可导出 rig(ctx, t, pose) 自绘）
export const ROAD = { cx: 500, gy: 700 };
