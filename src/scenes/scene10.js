// 10 爪哇皮影戏 Wayang Kulit（约1800）：镂空皮影鹈鹕和自行车，能看到操纵杆，车轮动得一顿一顿。
// 画法：油灯透屏（琥珀光）+ 深褐皮革剪影 + 镂空花纹（destination-out 打孔）+ 竹签操纵杆 + 傀儡师的手；动作用 10 帧/秒量化（镜头平移不量化）。
import * as K from '../kit/index.js';
import { pose, TAU } from '../rig/pelican.js';

const LEATHER = '#2a1408';
const FRAME_QPS = 10;              // 皮影内部量化：10 次/秒

// ---------- 透屏底（油灯晕 + 织纹 + 上下饰框 + 两侧 gunungan） ----------
function base() {
  return K.layer('s10-base', 1000, 1000, (g) => {
    g.fillStyle = '#f4dfb2'; g.fillRect(0, 0, 1000, 1000);
    // 油灯晕（中心偏左下）
    const gr = g.createRadialGradient(470, 520, 40, 470, 520, 620);
    gr.addColorStop(0, 'rgba(255,246,214,1)'); gr.addColorStop(0.45, 'rgba(247,222,168,0.9)'); gr.addColorStop(1, 'rgba(176,116,48,0.85)');
    g.fillStyle = gr; g.fillRect(0, 0, 1000, 1000);
    // 织纹（细竖条 + 横条）
    g.strokeStyle = 'rgba(120,80,30,0.10)'; g.lineWidth = 1;
    for (let x = 0; x < 1000; x += 7) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1000); g.stroke(); }
    for (let y = 0; y < 1000; y += 9) { g.beginPath(); g.moveTo(0, y); g.lineTo(1000, y); g.stroke(); }
    // 上下饰框（黑褐木框 + 金钉）
    g.fillStyle = '#2b1a0c'; g.fillRect(0, 0, 1000, 58); g.fillRect(0, 742, 1000, 40);
    g.fillStyle = '#b98a34'; for (let x = 20; x < 1000; x += 48) { g.beginPath(); g.arc(x, 29, 5, 0, TAU); g.fill(); g.beginPath(); g.arc(x + 24, 762, 4, 0, TAU); g.fill(); }
    // 两侧 gunungan（生命树山形剪影，镂空）
    const gun = (cx, flip) => {
      g.save(); g.translate(cx, 0); g.scale(flip, 1);
      g.fillStyle = LEATHER;
      g.beginPath(); g.moveTo(0, 70); g.bezierCurveTo(52, 150, 78, 300, 74, 460); g.bezierCurveTo(72, 600, 46, 690, 40, 742);
      g.lineTo(-40, 742); g.bezierCurveTo(-46, 690, -72, 600, -74, 460); g.bezierCurveTo(-78, 300, -52, 150, 0, 70); g.closePath(); g.fill();
      // 镂空：螺旋眼、叶形孔、点列
      g.globalCompositeOperation = 'destination-out';
      g.beginPath(); g.arc(0, 250, 22, 0, TAU); g.fill();
      g.beginPath(); g.arc(0, 250, 9, 0, TAU); g.fill();
      for (let k = 0; k < 7; k++) {
        const yy = 330 + k * 52;
        g.beginPath(); g.ellipse(0, yy, 12 - k * 0.8, 18 - k, 0, 0, TAU); g.fill();
        g.beginPath(); g.ellipse(-30, yy + 10, 6, 12, 0.3, 0, TAU); g.fill();
        g.beginPath(); g.ellipse(30, yy + 10, 6, 12, -0.3, 0, TAU); g.fill();
      }
      g.beginPath(); g.arc(0, 700, 16, 0, TAU); g.fill();
      for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; g.beginPath(); g.arc(Math.cos(a) * 120, 430 + Math.sin(a) * 190, 3.4, 0, TAU); g.fill(); }
      g.restore();
    };
    gun(112, 1); gun(888, -1);
    // 顶底卷草纹边（镂空感细线）
    g.strokeStyle = 'rgba(60,34,12,0.7)'; g.lineWidth = 2.4;
    for (let x = 130; x < 870; x += 30) g.strokeRect(x, 70, 22, 12);
    // 屏面上的竹签影（屏前竹签的淡影，从下往上斜）
    g.strokeStyle = 'rgba(70,40,14,0.22)'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(430, 742); g.lineTo(505, 560); g.stroke();
    g.beginPath(); g.moveTo(590, 742); g.lineTo(560, 620); g.stroke();
  });
}

// ---------- 皮影剪纸语法：填皮革色，镂空用打孔 ----------
function cut(g, fn) { g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; fn(); g.restore(); }

function leatherRider(g, p, q, rx, ry) {
  const S = 0.72;
  g.save(); g.translate(rx, ry); g.scale(S, S); g.translate(-500, -700);
  g.fillStyle = LEATHER; g.strokeStyle = LEATHER; g.lineCap = 'round'; g.lineJoin = 'round';

  // 车轮：厚辋 + 花瓣辐（镂空）+ 毂
  for (const w of [p.rear, p.front]) {
    g.lineWidth = 22; g.beginPath(); g.arc(w.x, w.y, w.r - 9, 0, TAU); g.stroke();
    g.lineWidth = 8;
    for (let k = 0; k < 8; k++) { const a = w.a + k * TAU / 8; g.beginPath(); g.moveTo(w.x + Math.cos(a) * 8, w.y + Math.sin(a) * 8); g.lineTo(w.x + Math.cos(a) * (w.r - 14), w.y + Math.sin(a) * (w.r - 14)); g.stroke(); }
    g.beginPath(); g.arc(w.x, w.y, 12, 0, TAU); g.fill();
    // 镂空：轮缘圆孔 16 + 辐间扇孔
    cut(g, () => {
      for (let k = 0; k < 18; k++) { const a = w.a + k * TAU / 18; g.beginPath(); g.arc(w.x + Math.cos(a) * (w.r - 9), w.y + Math.sin(a) * (w.r - 9), 3.4, 0, TAU); g.fill(); }
      for (let k = 0; k < 8; k++) { const a = w.a + (k + 0.5) * TAU / 8; g.beginPath(); g.ellipse(w.x + Math.cos(a) * (w.r * 0.56), w.y + Math.sin(a) * (w.r * 0.56), 5.2, 9.5, a, 0, TAU); g.fill(); }
      g.beginPath(); g.arc(w.x, w.y, 4, 0, TAU); g.fill();
    });
  }
  // 车架（宽条剪影 + 一排小圆孔）
  const bar = (a, b, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); };
  for (const [a, b] of p.frame) bar(a, b, 13);
  cut(g, () => { for (const [a, b] of p.frame) { for (let k = 1; k < 5; k++) { const u = k / 5; g.beginPath(); g.arc(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u, 2.6, 0, TAU); g.fill(); } } });
  // 曲柄 + 踏板 + 腿（关节剪影）
  bar(p.pedalL, p.bb, 7); bar(p.pedalR, p.bb, 7);
  for (let i = 0; i < 2; i++) {
    const pe = i ? p.pedalR : p.pedalL, lg = i ? p.thighR : p.thighL;
    bar(lg[0], lg[1], 17); bar(lg[1], lg[2], 12);
    cut(g, () => { g.beginPath(); g.arc(lg[1].x, lg[1].y, 4.2, 0, TAU); g.fill(); });
    g.beginPath(); g.moveTo(pe.x - 12, pe.y + 1); g.lineTo(pe.x + 24, pe.y); g.lineTo(pe.x + 20, pe.y + 11); g.lineTo(pe.x - 9, pe.y + 11); g.closePath(); g.fill();
    cut(g, () => { g.beginPath(); g.arc(pe.x + 4, pe.y + 6, 2.6, 0, TAU); g.fill(); });
  }
  g.beginPath(); g.arc(p.bb.x, p.bb.y, 11, 0, TAU); g.fill();
  cut(g, () => { g.beginPath(); g.arc(p.bb.x, p.bb.y, 4.4, 0, TAU); g.fill(); });

  // 尾羽（三片锯齿剪形 + 孔）
  for (let k = 0; k < 3; k++) {
    g.beginPath(); g.moveTo(356, 424 + k * 9); g.lineTo(292 - k * 6, 404 + k * 15); g.lineTo(286 - k * 6, 424 + k * 16); g.lineTo(300, 434 + k * 14); g.lineTo(358, 444 + k * 9); g.closePath(); g.fill();
  }
  cut(g, () => { for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(318 - k * 3, 422 + k * 12, 3, 0, TAU); g.fill(); } });

  // 身（剪影 + 螺旋镂空 + 羽缘锯齿）
  g.save(); g.translate(398, 434); g.rotate(-0.2);
  g.beginPath(); g.ellipse(0, 0, 68, 46, 0, 0, TAU); g.fill();
  cut(g, () => {
    // 螺旋（wayang 常用 "mlinon" 螺旋孔）
    g.lineWidth = 4.4; g.strokeStyle = '#000'; g.beginPath();
    for (let a = 0; a < 7.6; a += 0.08) { const rr = 4 + a * 4.2, px = -6 + Math.cos(a) * rr, py = Math.sin(a) * rr * 0.8; a === 0 ? g.moveTo(px, py) : g.lineTo(px, py); }
    g.stroke();
    for (let k = 0; k < 7; k++) { const a = 1.4 + k * 0.34; g.beginPath(); g.arc(Math.cos(a) * 46, Math.sin(a) * 34, 3.2, 0, TAU); g.fill(); }
    for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(20 + k * 7, -14 - k * 2, 2.6, 5, 0.3, 0, TAU); g.fill(); }
  });
  // 折翼剪形（叠在体上，锯齿下缘）
  g.beginPath(); g.moveTo(-46, -6); g.bezierCurveTo(-20, -44, 26, -40, 46, -10);
  for (let k = 0; k < 5; k++) g.lineTo(34 - k * 15, 2 + k * 5);
  g.lineTo(-46, -6); g.closePath(); g.fill();
  cut(g, () => { for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(30 - k * 13, -16 + k * 2.2, 3, 0, TAU); g.fill(); } });
  g.restore();

  // 颈（宽剪影 + 点列孔）
  const nk = K.quadPts({ x: p.neckA.x - 2, y: p.neckA.y + 6 }, { x: p.neckA.x + 26, y: p.neckA.y - 40 }, { x: p.head.x + 2, y: p.head.y + 52 }, 12);
  g.lineWidth = 30; g.beginPath(); nk.forEach((q, k) => (k ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y))); g.stroke();
  cut(g, () => { for (let i = 2; i < nk.length - 1; i += 1) { g.beginPath(); g.arc(nk[i].x, nk[i].y, 3.4, 0, TAU); g.fill(); } });

  // 头 + 冠羽（三尖齿）+ 长喙（上下两片，铰接）
  g.beginPath(); g.arc(p.head.x, p.head.y, 23, 0, TAU); g.fill();
  for (let k = 0; k < 3; k++) {
    g.beginPath(); g.moveTo(p.head.x - 12, p.head.y - 16 + k * 5); g.lineTo(p.head.x - 44, p.head.y - 40 + k * 12); g.lineTo(p.head.x - 34, p.head.y - 26 + k * 12); g.closePath(); g.fill();
  }
  cut(g, () => { g.beginPath(); g.arc(p.head.x - 5, p.head.y - 2, 5, 0, TAU); g.fill(); });
  // 上喙
  g.beginPath(); g.moveTo(p.head.x + 12, p.head.y - 11); g.lineTo(p.billTipU.x, p.billTipU.y); g.lineTo(p.billTipL.x, p.billTipL.y - 6); g.lineTo(p.head.x + 13, p.head.y + 2); g.closePath(); g.fill();
  // 喉囊（袋形 + 锯齿下缘）
  const open = 0.5 + 0.5 * Math.sin(q * 3.1);
  g.beginPath(); g.moveTo(p.head.x + 12, p.head.y + 4);
  g.lineTo(p.billTipL.x, p.billTipL.y);
  g.quadraticCurveTo(p.pouchBottom.x + 6, p.pouchBottom.y + 18 + 6 * open, p.pouchBottom.x - 18, p.pouchBottom.y + 12 + 5 * open);
  g.lineTo(p.head.x + 2, p.head.y + 22); g.closePath(); g.fill();
  cut(g, () => {
    for (let k = 0; k < 5; k++) { const u = (k + 1) / 6; g.beginPath(); g.arc(p.head.x + 16 + (p.billTipL.x - p.head.x - 20) * u, p.head.y + 14 + 16 * Math.sin(u * 2.2) + 8 * open * u, 3.2, 0, TAU); g.fill(); }
  });
  // 眼：镂空圆孔（灯从后面透出来）
  cut(g, () => { g.beginPath(); g.arc(p.eye.x, p.eye.y - 2, 7, 0, TAU); g.fill(); });
  g.fillStyle = LEATHER; g.beginPath(); g.arc(p.eye.x + 2.4, p.eye.y - 3, 2.4, 0, TAU); g.fill();
  // 翅扶把（细剪条）
  g.fillStyle = LEATHER; g.lineWidth = 11; g.beginPath(); g.moveTo(p.shoulder.x, p.shoulder.y); g.quadraticCurveTo(p.elbow.x, p.elbow.y + 6, p.grip.x, p.grip.y); g.stroke();
  g.beginPath(); g.arc(p.grip.x + 2, p.grip.y, 7, 0, TAU); g.fill();
  g.restore();
}

export function draw(ctx, local, global, meta, env) {
  ctx.drawImage(base(), 0, 0);

  // —— 内部量化（10 次/秒）：踏板、车轮、前后位移都一顿一顿；镜头平移由主调度负责（连续） ——
  const q = Math.floor(global * FRAME_QPS) / FRAME_QPS;
  const ql = Math.floor(local * FRAME_QPS) / FRAME_QPS;
  const p = pose(q);
  const rx = 430 + 170 * (ql / 6), ry = 700;

  // 本体画到临时画布（以便 destination-out 打孔），再整体贴回：先贴柔影，再贴本体
  const sc = K.layer('s10-scratch', 1000, 1000, () => {});
  const g = sc.getContext('2d');
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1000, 1000); g.restore();
  leatherRider(g, p, q, rx, ry);
  ctx.save(); ctx.globalAlpha = 0.20; ctx.drawImage(sc, -10, 6); ctx.restore();
  ctx.drawImage(sc, 0, 0);

  // —— 操纵杆（竹签，从屏底竹筒/香蕉茎插上来；随量化步进微动） ——
  const handX = rx - 10, handY = 838;
  const rods = [
    { x0: rx + (p.rear.x - 500) * 0.72, y0: ry + (p.rear.y - 700) * 0.72, a: 0.9 },
    { x0: rx + (p.front.x - 500) * 0.72, y0: ry + (p.front.y - 700) * 0.72, a: 0.9 },
    { x0: rx + (p.neckA.x - 500) * 0.72 + 26, y0: ry + (p.neckA.y - 700) * 0.72, a: 0.95 },
    { x0: rx + (p.head.x - 500) * 0.72 + 16, y0: ry + (p.head.y - 700) * 0.72 + 30, a: 0.8 },
  ];
  ctx.save(); ctx.lineCap = 'round';
  for (const r of rods) {
    ctx.strokeStyle = 'rgba(38,22,8,0.86)'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(r.x0, r.y0); ctx.lineTo(handX + (r.x0 - rx) * 0.16, handY); ctx.stroke();
    ctx.strokeStyle = 'rgba(196,150,76,0.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(r.x0, r.y0); ctx.lineTo(handX + (r.x0 - rx) * 0.16, handY); ctx.stroke();
  }
  // 香蕉茎（gedebog，竹签插在其中）+ 傀儡师的手
  ctx.fillStyle = '#e8cf9a'; ctx.strokeStyle = '#3a2410'; ctx.lineWidth = 3;
  K.rr(ctx, rx - 150, 828, 300, 44, 20); ctx.fill(); ctx.stroke();
  for (let k = 0; k < 5; k++) { ctx.strokeStyle = 'rgba(150,110,50,0.4)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(rx - 132 + k * 62, 832); ctx.lineTo(rx - 126 + k * 62, 868); ctx.stroke(); }
  for (const r of rods) { ctx.fillStyle = 'rgba(38,22,8,0.55)'; ctx.fillRect(handX + (r.x0 - rx) * 0.16 - 4, 822, 8, 12); }
  // 手（剪影，握签）
  ctx.fillStyle = '#1e1208';
  ctx.beginPath(); ctx.ellipse(handX - 4, 824, 34, 17, -0.08, 0, TAU); ctx.fill();
  for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(handX - 28 + k * 16, 812 - (k % 2) * 3, 9, 6, -0.3, 0, TAU); ctx.fill(); }
  ctx.restore();

  // 油灯闪烁 + 暗角
  const flick = 0.05 + 0.035 * K.noise2(local * 5.2, 3.7);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const fr = ctx.createRadialGradient(470, 520, 30, 470, 520, 520);
  fr.addColorStop(0, `rgba(255,214,130,${(flick * 1.4).toFixed(3)})`); fr.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = fr; ctx.fillRect(0, 0, 1000, 1000); ctx.restore();
  K.vignette(ctx, 1000, 1000, 0.42, '30,15,4');
}

export const roadTint = 'rgba(180,140,80,0.9)';
