// 14 《诺斯费拉图》（1922）：楼梯墙上没有鹈鹕，只有一道影子在一节一节往上爬。
// 画法：默片黑白调（褐灰）+ 表现主义歪斜楼梯与栏杆 + 大片黑；墙上只有鹈鹕骑车影子，缓缓爬楼；末拍影子「通电」泛绿（接 15 示波器）。
import * as K from '../kit/index.js';
import { pose, TAU } from '../rig/pelican.js';

export const hideRig = true;      // 本格不画前景骑手：主角是墙上的影子

const F = {
  wall: '#c6b89e', wallSh: '#8d7e66', wallD: '#3a3126', ink: '#12100c', floor: '#2e261c',
  step: '#b7a789', stepD: '#6d5d45', rail: '#16130e', green: '#7dffb0', greenD: '#1f8f5a',
};

// ---------- 楼梯（表现主义歪斜：阶面逐级向右上） ----------
const STEPS = 10;
function stepAt(k) {
  // 第 k 级：从下到上（k=0 最低）。阶宽随上移收窄（透视）
  const t = k / (STEPS - 1);
  const w = 250 - 80 * t, h = 46 - 10 * t;
  const x = 90 + 470 * Math.pow(t, 0.92), y = 690 - 420 * Math.pow(t, 0.92);
  return { x, y, w, h };
}

function base() {
  return K.layer('s14-base', 1000, 1000, (g) => {
    // 墙（左亮右暗，斜向受光）
    const wg = g.createLinearGradient(0, 0, 1000, 300);
    wg.addColorStop(0, '#d3c6ac'); wg.addColorStop(0.5, '#bfb095'); wg.addColorStop(1, '#5a4d3c');
    g.fillStyle = wg; g.fillRect(0, 0, 1000, 1000);
    K.speckle(g, 1000, 1000, { seed: 14, n: 3000, light: 0.06, dark: 0.10, size: 1.8 });
    // 墙皮斑驳（大块）
    const rd = K.mulberry32(41);
    for (let i = 0; i < 26; i++) {
      const x = rd() * 1000, y = rd() * 760, rx = 40 + rd() * 120, ry = 30 + rd() * 90;
      g.fillStyle = `rgba(${rd() < 0.5 ? '90,76,56' : '40,32,22'},${(0.06 + rd() * 0.1).toFixed(3)})`;
      g.beginPath(); g.ellipse(x, y, rx, ry, rd() * 3, 0, TAU); g.fill();
    }
    // 窗光（左上投射梯形光斑，斜边）
    g.save();
    g.fillStyle = 'rgba(240,228,196,0.34)';
    g.beginPath(); g.moveTo(40, 60); g.lineTo(320, 60); g.lineTo(720, 640); g.lineTo(300, 640); g.closePath(); g.fill();
    // 窗棂投影（三根斜条 + 两根横条）
    g.fillStyle = 'rgba(30,24,16,0.50)';
    for (const k of [0.18, 0.5, 0.82]) { g.beginPath(); g.moveTo(40 + 280 * k, 60); g.lineTo(40 + 280 * k + 16, 60); g.lineTo(300 + 420 * k + 16, 640); g.lineTo(300 + 420 * k, 640); g.closePath(); g.fill(); }
    for (const yy of [200, 420]) { g.beginPath(); g.moveTo(40 + (yy - 60) * 0.51, yy); g.lineTo(320 + (yy - 60) * 0.51, yy - 12); g.lineTo(320 + (yy - 60) * 0.51, yy + 4); g.lineTo(40 + (yy - 60) * 0.51, yy + 16); g.closePath(); g.fill(); }
    g.restore();
    // 窗框（左上角实景一小段：拱窗边）
    g.fillStyle = '#1b1712'; g.beginPath(); g.moveTo(0, 0); g.lineTo(150, 0); g.lineTo(150, 60); g.lineTo(46, 60); g.lineTo(46, 300); g.lineTo(0, 320); g.closePath(); g.fill();
    g.fillStyle = '#3a3025'; g.fillRect(40, 56, 8, 260); g.fillRect(40, 56, 116, 8);
    // 顶部拱门（右上，黑洞）
    g.fillStyle = '#0e0c09'; g.beginPath(); g.moveTo(760, 300); g.lineTo(760, 140); g.quadraticCurveTo(830, 60, 900, 140); g.lineTo(900, 300); g.closePath(); g.fill();
    g.strokeStyle = '#6b5c46'; g.lineWidth = 8; g.stroke();
    // 楼梯（自下而上，阶面亮 / 踢面暗 / 底影）
    for (let k = 0; k < STEPS; k++) {
      const s = stepAt(k);
      g.fillStyle = '#2a2218'; g.fillRect(s.x + 14, s.y + s.h, s.w, 34);         // 阶下暗影（厚）
      g.fillStyle = s.k % 2 ? '#b7a789' : '#c4b597'; g.fillRect(s.x, s.y, s.w, s.h);  // 阶面
      g.strokeStyle = F.ink; g.lineWidth = 3.4; g.strokeRect(s.x, s.y, s.w, s.h);
      g.fillStyle = 'rgba(22,17,11,0.55)'; g.fillRect(s.x, s.y + s.h - 8, s.w, 8);   // 阶沿阴影
      // 阶面木纹
      g.strokeStyle = 'rgba(60,46,28,0.35)'; g.lineWidth = 1.6;
      for (let j = 0; j < 3; j++) { g.beginPath(); g.moveTo(s.x + 8 + j * 12, s.y + 6 + j * 8); g.lineTo(s.x + s.w - 12, s.y + 10 + j * 7); g.stroke(); }
    }
    // 扶手（右下到左上，斜线）+ 栏杆柱（逐级）
    const a0 = stepAt(0), b0 = stepAt(STEPS - 1);
    const rx0 = a0.x + 30, ry0 = a0.y - 60, rx1 = b0.x - 10, ry1 = b0.y - 70;
    g.strokeStyle = F.ink; g.lineWidth = 11; g.lineCap = 'round';
    g.beginPath(); g.moveTo(rx0, ry0); g.lineTo(rx1, ry1); g.stroke();
    g.strokeStyle = '#4a3c2a'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(rx0, ry0 - 2); g.lineTo(rx1, ry1 - 2); g.stroke();
    const railY = (x) => ry0 + (ry1 - ry0) * ((x - rx0) / (rx1 - rx0));
    for (let k = 0; k < STEPS; k += 1) {
      const s0 = stepAt(k);
      const bx = s0.x + 22, by = s0.y + 6, ty = railY(bx);
      g.strokeStyle = F.ink; g.lineWidth = 6; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx, ty); g.stroke();
      // 柱身小卷饰（顶一道横）
      g.lineWidth = 4; g.beginPath(); g.moveTo(bx - 9, ty + 14); g.lineTo(bx + 9, ty + 14); g.stroke();
    }
    // 地面（左下地板 + 透视线）
    g.fillStyle = F.floor; g.beginPath(); g.moveTo(0, 720); g.lineTo(560, 720); g.lineTo(560, 1000); g.lineTo(0, 1000); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(120,100,70,0.3)'; g.lineWidth = 2;
    for (let k = 0; k < 7; k++) { g.beginPath(); g.moveTo(0, 742 + k * 30); g.lineTo(560, 726 + k * 26); g.stroke(); }
    for (let k = 0; k < 8; k++) { g.beginPath(); g.moveTo(40 + k * 70, 720); g.lineTo(10 + k * 66, 1000); g.stroke(); }
    // 右下墙角暗影（大片黑，压住右半）
    g.fillStyle = 'rgba(10,8,6,0.42)'; g.beginPath(); g.moveTo(620, 0); g.lineTo(1000, 0); g.lineTo(1000, 1000); g.lineTo(900, 1000); g.bezierCurveTo(820, 620, 760, 300, 620, 0); g.closePath(); g.fill();
  });
}

// ---------- 影子（鹈鹕骑车剪影；纯黑，带软边） ----------
function shadowRider(ctx, p, mode) {
  const col = mode.green ? 'rgba(125,255,176,0.95)' : 'rgba(14,12,9,0.90)';
  const col2 = mode.green ? 'rgba(125,255,176,0.55)' : 'rgba(14,12,9,0.55)';
  ctx.save(); ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // 车轮（环 + 三辐）
  for (const w of [p.rear, p.front]) {
    ctx.lineWidth = 15; ctx.beginPath(); ctx.arc(w.x, w.y, w.r - 7, 0, TAU); ctx.stroke();
    ctx.lineWidth = 5; for (let k = 0; k < 4; k++) { const a = w.a + k * TAU / 4; ctx.beginPath(); ctx.moveTo(w.x + Math.cos(a) * 6, w.y + Math.sin(a) * 6); ctx.lineTo(w.x + Math.cos(a) * (w.r - 12), w.y + Math.sin(a) * (w.r - 12)); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(w.x, w.y, 9, 0, TAU); ctx.fill();
  }
  // 车架
  ctx.lineWidth = 11; for (const [a, b] of p.frame) { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
  // 曲柄 + 腿
  ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(p.pedalL.x, p.pedalL.y); ctx.lineTo(p.bb.x, p.bb.y); ctx.lineTo(p.pedalR.x, p.pedalR.y); ctx.stroke();
  for (const lg of [p.thighL, p.thighR]) { ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(lg[0].x, lg[0].y); ctx.lineTo(lg[1].x, lg[1].y); ctx.lineTo(lg[2].x, lg[2].y); ctx.stroke(); }
  // 尾
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(356, 424 + k * 9); ctx.lineTo(290 - k * 6, 406 + k * 15); ctx.lineTo(298, 426 + k * 15); ctx.lineTo(356, 440 + k * 9); ctx.closePath(); ctx.fill(); }
  // 身
  ctx.save(); ctx.translate(398, 434); ctx.rotate(-0.2); ctx.beginPath(); ctx.ellipse(0, 0, 68, 46, 0, 0, TAU); ctx.fill(); ctx.restore();
  // 折翼（略浅一点：留形）
  ctx.save(); ctx.translate(398, 434); ctx.rotate(-0.2); ctx.fillStyle = col2; ctx.beginPath(); ctx.moveTo(-44, -4); ctx.bezierCurveTo(-16, -40, 28, -36, 50, -8); ctx.bezierCurveTo(34, 18, -14, 28, -44, -4); ctx.closePath(); ctx.fill(); ctx.restore();
  ctx.fillStyle = col;
  // 颈（粗条）+ 头 + 喉囊 + 长喙 + 冠羽
  const nk = K.quadPts({ x: p.neckA.x - 2, y: p.neckA.y + 4 }, { x: p.neckA.x + 26, y: p.neckA.y - 40 }, { x: p.head.x + 2, y: p.head.y + 52 }, 10);
  ctx.lineWidth = 30; ctx.beginPath(); nk.forEach((q, k) => (k ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.stroke();
  ctx.beginPath(); ctx.arc(p.head.x, p.head.y, 23, 0, TAU); ctx.fill();
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(p.head.x - 12, p.head.y - 14 + k * 5); ctx.lineTo(p.head.x - 46, p.head.y - 38 + k * 11); ctx.lineTo(p.head.x - 34, p.head.y - 26 + k * 11); ctx.closePath(); ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(p.head.x + 12, p.head.y + 4); ctx.lineTo(p.billTipL.x, p.billTipL.y); ctx.quadraticCurveTo(p.pouchBottom.x + 8, p.pouchBottom.y + 18, p.pouchBottom.x - 16, p.pouchBottom.y + 12); ctx.lineTo(p.head.x + 2, p.head.y + 20); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(p.head.x + 10, p.head.y - 9); ctx.lineTo(p.billTipU.x, p.billTipU.y); ctx.lineTo(p.billTipL.x, p.billTipL.y - 5); ctx.lineTo(p.head.x + 10, p.head.y + 2); ctx.closePath(); ctx.fill();
  // 翅扶把
  ctx.lineWidth = 15; ctx.beginPath(); ctx.moveTo(p.shoulder.x, p.shoulder.y); ctx.quadraticCurveTo(p.elbow.x, p.elbow.y + 8, p.grip.x, p.grip.y); ctx.stroke();
  ctx.restore();
}

// 影子爬楼进度：0..2 爬、2..3.6 停住、3.6..6 再爬
function climb(local) {
  const a = K.sstep(K.clamp(local / 2.0)) * 0.34;
  const b = K.sstep(K.clamp((local - 3.6) / 2.4)) * 0.66;
  return a + b;
}

export function draw(ctx, local, global) {
  ctx.drawImage(base(), 0, 0);

  const u = climb(local);
  const p = pose(global);
  // 影子沿楼梯斜线爬：x 170→740, y 700→300；尺寸略缩（越高越远）
  const sx = 170 + 570 * u, sy = 700 - 400 * u, sc = 0.74 - 0.20 * u;
  // 末拍「通电」：0 → 1（local 5.3..6.0）
  const e = K.sstep(K.clamp((local - 5.3) / 0.55));
  const mode = { green: e > 0.02 };
  // 影子（墙上，斜切：影子被拉长、稍斜）
  ctx.save();
  ctx.translate(sx, sy);
  ctx.transform(1, -0.16, -0.10, 1.06, 0, 0);   // 墙上投影：斜拉
  ctx.scale(sc, sc);
  ctx.translate(-500, -700);
  if (e > 0.02) {
    ctx.save();
    ctx.shadowColor = 'rgba(125,255,176,0.95)'; ctx.shadowBlur = 26 * e;
    ctx.globalAlpha = 1;
    shadowRider(ctx, p, mode);
    ctx.restore();
    // 通电闪烁（几道扫描线）
    ctx.save(); ctx.globalAlpha = 0.5 * e; ctx.strokeStyle = 'rgba(125,255,176,0.8)'; ctx.lineWidth = 2;
    for (let k = 0; k < 6; k++) { const yy = 240 + k * 90 + ((local * 240) % 90); ctx.beginPath(); ctx.moveTo(180, yy); ctx.lineTo(840, yy); ctx.stroke(); }
    ctx.restore();
  } else {
    shadowRider(ctx, p, mode);
    // 影子柔边（再叠一层更淡的偏移影，边缘发虚）
    ctx.globalAlpha = 0.22; ctx.translate(8, -6); shadowRider(ctx, p, mode);
  }
  ctx.restore();

  // 影子里的白眼（黑底上一小点亮——默片式的反打）
  ctx.save();
  ctx.globalAlpha = 0.85 * (1 - 0.0);
  const ex = sx + (p.eye.x - 500) * sc * 0.98 - 12, ey = sy + (p.eye.y - 700) * sc - 26 * sc;
  ctx.fillStyle = e > 0.5 ? '#eafff2' : '#d8cdb4';
  ctx.beginPath(); ctx.arc(ex, ey, 4.6 * sc + 1.4, 0, TAU); ctx.fill();
  ctx.restore();

  // —— 通电：整屏由「默片褐灰」压暗到示波器黑绿（在末 0.6s） ——
  if (e > 0.001) {
    K.vignette(ctx, 1000, 1000, 0.55 * e, '2,10,6');
    ctx.save(); ctx.globalAlpha = e * 0.86; ctx.fillStyle = '#04120c'; ctx.fillRect(0, 0, 1000, 1000); ctx.restore();
    // 重新把绿色影子画回最上层（上面压黑会把影子压暗）
    ctx.save();
    ctx.translate(sx, sy); ctx.transform(1, -0.16, -0.10, 1.06, 0, 0); ctx.scale(sc, sc); ctx.translate(-500, -700);
    ctx.shadowColor = 'rgba(125,255,176,1)'; ctx.shadowBlur = 30;
    shadowRider(ctx, p, { green: true });
    ctx.restore();
  }

  // —— 默片质感：颗粒 + 闪烁 + 划痕 + 暗角 ——
  const grainA = 0.10 * (1 - e);
  if (grainA > 0.002) {
    ctx.save(); ctx.globalAlpha = grainA;
    const rnd = K.mulberry32(Math.floor(global * 12) + 7);
    for (let i = 0; i < 900; i++) { ctx.fillStyle = rnd() < 0.5 ? '#fff' : '#000'; ctx.fillRect(rnd() * 1000, rnd() * 1000, 2.2, 2.2); }
    ctx.restore();
    // 划痕（竖）与闪斑
    ctx.save(); ctx.globalAlpha = 0.22 * (1 - e); ctx.fillStyle = '#f2e9d2';
    const rx = 60 + ((Math.floor(global * 8) * 137) % 880);
    ctx.fillRect(rx, 0, 1.8, 1000);
    if (Math.sin(global * 9.1) > 0.86) ctx.fillRect(0, 0, 1000, 1000);
    ctx.restore();
    const fl = 0.05 * K.noise2(local * 6.4, 1.9);
    ctx.save(); ctx.globalAlpha = 0.07 * (1 - e) + fl * (1 - e); ctx.fillStyle = '#0a0705'; ctx.fillRect(0, 0, 1000, 1000); ctx.restore();
  }
  K.vignette(ctx, 1000, 1000, 0.46 * (1 - e) + 0.1, '8,6,4');
}

export const roadTint = 'rgba(90,78,58,0.9)';
