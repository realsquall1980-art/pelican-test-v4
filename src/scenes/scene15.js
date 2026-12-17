// 15 示波器矢量图（1950s）：圆形绿色荧光屏，黑底，鹈鹕和自行车由发光线条构成，带余辉拖尾和扫描抖动；
// 梗（第 2 小节）：一只手转错旋钮，鹈鹕瞬间扭成一团李萨如图形，下一拍弹回原形。
import * as K from '../kit/index.js';
import { pose, TAU } from '../rig/pelican.js';

const CRT = { x: 500, y: 372, r: 286 };
const S = {
  metal: '#2f3431', metalL: '#4a514c', metalD: '#1a1e1c', bezel: '#0c100e',
  scr: '#04160e', grid: 'rgba(70,190,120,0.22)', grid2: 'rgba(70,190,120,0.10)',
  trace: '#8dffbb', traceD: '#3fd98a', glow: 'rgba(90,255,160,0.9)', label: '#b8a468',
};

// 面板底（机箱 + 屏 + 刻度盘 + 旋钮 + 铭牌）
function base() {
  return K.layer('s15-base', 1000, 1000, (g) => {
    // 机箱（灰绿金属，上亮下暗 + 拉丝）
    const mg = g.createLinearGradient(0, 0, 0, 1000);
    mg.addColorStop(0, '#3b423e'); mg.addColorStop(0.5, '#2c322f'); mg.addColorStop(1, '#1b1f1d');
    g.fillStyle = mg; g.fillRect(0, 0, 1000, 1000);
    const rd = K.mulberry32(15);
    for (let i = 0; i < 420; i++) { g.strokeStyle = `rgba(${rd() < 0.5 ? '255,255,255' : '0,0,0'},${(0.02 + rd() * 0.04).toFixed(3)})`; g.lineWidth = 1; const y = rd() * 1000, x = rd() * 1000; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 40 + rd() * 80, y); g.stroke(); }
    // 四角螺钉
    for (const [x, y] of [[26, 26], [974, 26], [26, 974], [974, 974]]) {
      g.fillStyle = '#5b625d'; g.beginPath(); g.arc(x, y, 13, 0, TAU); g.fill();
      g.strokeStyle = '#151917'; g.lineWidth = 2.4; g.beginPath(); g.arc(x, y, 13, 0, TAU); g.stroke();
      g.strokeStyle = '#222724'; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 8, y - 5); g.lineTo(x + 8, y + 5); g.stroke();
    }
    // 屏罩（同心金属圈）
    const cx = CRT.x, cy = CRT.y, R = CRT.r;
    g.fillStyle = '#141816'; g.beginPath(); g.arc(cx, cy, R + 46, 0, TAU); g.fill();
    g.strokeStyle = '#5a615c'; g.lineWidth = 5; g.beginPath(); g.arc(cx, cy, R + 38, 0, TAU); g.stroke();
    g.strokeStyle = '#0d100e'; g.lineWidth = 16; g.beginPath(); g.arc(cx, cy, R + 20, 0, TAU); g.stroke();
    g.fillStyle = '#0b120e'; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill();
    // 屏内微绿渐晕
    const sg = g.createRadialGradient(cx, cy - 40, 40, cx, cy, R);
    sg.addColorStop(0, 'rgba(26,92,58,0.55)'); sg.addColorStop(0.55, 'rgba(10,42,26,0.5)'); sg.addColorStop(1, 'rgba(2,12,8,0.95)');
    g.fillStyle = sg; g.beginPath(); g.arc(cx, cy, R - 4, 0, TAU); g.fill();
    // 刻度网格（裁剪在圆内）
    g.save(); g.beginPath(); g.arc(cx, cy, R - 10, 0, TAU); g.clip();
    g.strokeStyle = S.grid2; g.lineWidth = 1.2;
    for (let k = -6; k <= 6; k++) {
      g.beginPath(); g.moveTo(cx + k * 50, cy - R); g.lineTo(cx + k * 50, cy + R); g.stroke();
      g.beginPath(); g.moveTo(cx - R, cy + k * 50); g.lineTo(cx + R, cy + k * 50); g.stroke();
    }
    g.strokeStyle = S.grid; g.lineWidth = 1.8;
    g.beginPath(); g.moveTo(cx - R, cy); g.lineTo(cx + R, cy); g.moveTo(cx, cy - R); g.lineTo(cx, cy + R); g.stroke();
    // 中心十字分格短线
    g.strokeStyle = 'rgba(120,230,160,0.5)'; g.lineWidth = 2;
    for (let k = -5; k <= 5; k++) { g.beginPath(); g.moveTo(cx + k * 50 - 6, cy); g.lineTo(cx + k * 50 + 6, cy); g.stroke(); g.beginPath(); g.moveTo(cx, cy + k * 50 - 6); g.lineTo(cx, cy + k * 50 + 6); g.stroke(); }
    g.restore();
    // 玻璃反光（左上弧）
    g.strokeStyle = 'rgba(220,255,235,0.12)'; g.lineWidth = 14; g.beginPath(); g.arc(cx, cy, R - 30, Math.PI * 1.08, Math.PI * 1.42); g.stroke();
    g.strokeStyle = 'rgba(220,255,235,0.07)'; g.lineWidth = 6; g.beginPath(); g.arc(cx, cy, R - 54, Math.PI * 1.10, Math.PI * 1.30); g.stroke();

    // 铭牌（左上黄铜）：鹈鹕测试 型 20
    g.fillStyle = S.label; g.strokeStyle = '#3a2f14'; g.lineWidth = 2; K.rr(g, 34, 30, 214, 42, 5); g.fill(); g.stroke();
    K.text(g, '鹈鹕测试 · 示波器 型20', 141, 58, { size: 17, fam: K.F.song, weight: 700, color: '#2a2108', align: 'center' });

    // 右下控制区：刻度盘 + 两个旋钮 + 拨动开关 + 标字
    g.fillStyle = '#222724'; g.strokeStyle = '#0d100e'; g.lineWidth = 3; K.rr(g, 690, 686, 282, 72, 8); g.fill(); g.stroke();
    // 刻度盘（弧线 + 刻度）
    g.strokeStyle = 'rgba(200,220,200,0.55)'; g.lineWidth = 2;
    for (let k = 0; k <= 10; k++) {
      const a = -2.5 + k * 0.28, r0 = 52, r1 = k % 5 === 0 ? 62 : 57;
      g.beginPath(); g.moveTo(782 + Math.cos(a) * r0, 722 + Math.sin(a) * r0); g.lineTo(782 + Math.cos(a) * r1, 722 + Math.sin(a) * r1); g.stroke();
    }
    g.strokeStyle = 'rgba(200,220,200,0.35)'; g.lineWidth = 2; g.beginPath(); g.arc(782, 722, 56, -2.5, 0.3); g.stroke();
    // 旋钮底座
    for (const [kx, ky, kr] of [[782, 722, 32], [880, 720, 24]]) {
      g.fillStyle = '#151917'; g.beginPath(); g.arc(kx, ky, kr + 6, 0, TAU); g.fill();
      g.fillStyle = '#2b312d'; g.beginPath(); g.arc(kx, ky, kr, 0, TAU); g.fill();
      g.strokeStyle = '#5c635e'; g.lineWidth = 3; g.beginPath(); g.arc(kx, ky, kr - 3, 0, TAU); g.stroke();
    }
    // 小标签
    K.text(g, '增益', 782, 752, { size: 13, fam: K.F.song, weight: 500, color: 'rgba(190,210,190,0.7)', align: 'center' });
    K.text(g, '聚焦', 930, 700, { size: 12, fam: K.F.song, weight: 500, color: 'rgba(190,210,190,0.6)', align: 'center' });
    // 两个拨动开关（左下）
    for (const [sx, sy, up] of [[62, 706, 1], [116, 706, 0]]) {
      g.fillStyle = '#141a17'; g.beginPath(); g.arc(sx, sy, 13, 0, TAU); g.fill();
      g.strokeStyle = '#8a948d'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + (up ? 10 : -2), sy - (up ? 18 : 16)); g.stroke();
    }
    K.text(g, '辉度', 62, 738, { size: 13, fam: K.F.song, weight: 500, color: 'rgba(190,210,190,0.6)', align: 'center' });
    K.text(g, '扫描', 116, 738, { size: 13, fam: K.F.song, weight: 500, color: 'rgba(190,210,190,0.6)', align: 'center' });
  });
}

// —— 矢量轨迹：鹈鹕 + 自行车（只有线，发光） ——
function traceRider(ctx, p, lw = 4.4) {
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = lw;
  // 车轮
  for (const w of [p.rear, p.front]) {
    ctx.beginPath(); ctx.arc(w.x, w.y, w.r - 4, 0, TAU); ctx.stroke();
    for (let k = 0; k < 6; k++) { const a = w.a + k * TAU / 6; ctx.beginPath(); ctx.moveTo(w.x + Math.cos(a) * 8, w.y + Math.sin(a) * 8); ctx.lineTo(w.x + Math.cos(a) * (w.r - 8), w.y + Math.sin(a) * (w.r - 8)); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(w.x, w.y, 7, 0, TAU); ctx.stroke();
  }
  // 车架
  for (const [a, b] of p.frame) { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
  // 曲柄 + 腿
  ctx.beginPath(); ctx.moveTo(p.pedalL.x, p.pedalL.y); ctx.lineTo(p.bb.x, p.bb.y); ctx.lineTo(p.pedalR.x, p.pedalR.y); ctx.stroke();
  ctx.beginPath(); ctx.arc(p.bb.x, p.bb.y, 9, 0, TAU); ctx.stroke();
  for (const lg of [p.thighL, p.thighR]) { ctx.beginPath(); ctx.moveTo(lg[0].x, lg[0].y); ctx.lineTo(lg[1].x, lg[1].y); ctx.lineTo(lg[2].x, lg[2].y); ctx.stroke(); }
  for (const pe of [p.pedalL, p.pedalR]) { ctx.beginPath(); ctx.moveTo(pe.x - 8, pe.y + 4); ctx.lineTo(pe.x + 18, pe.y + 2); ctx.stroke(); }
  // 尾（三线）
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(356, 424 + k * 9); ctx.lineTo(292 - k * 5, 408 + k * 15); ctx.stroke(); }
  // 身 + 翼
  ctx.save(); ctx.translate(398, 434); ctx.rotate(-0.2);
  ctx.beginPath(); ctx.ellipse(0, 0, 66, 44, 0, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-44, -4); ctx.bezierCurveTo(-16, -40, 28, -36, 50, -8); ctx.bezierCurveTo(34, 18, -14, 28, -44, -4); ctx.closePath(); ctx.stroke();
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(38 - k * 13, -14 + k * 5); ctx.quadraticCurveTo(10 - k * 9, 0 + k * 5, -32 + k * 8, 6 + k * 3); ctx.stroke(); }
  ctx.restore();
  // 颈（两线）+ 头 + 冠羽 + 喙（上下 + 喉囊弧）
  const nA = K.quadPts({ x: p.neckA.x - 5, y: p.neckA.y }, { x: p.neckA.x + 22, y: p.neckA.y - 42 }, { x: p.head.x + 0, y: p.head.y + 50 }, 10);
  const nB = K.quadPts({ x: p.neckA.x + 17, y: p.neckA.y + 2 }, { x: p.neckA.x + 40, y: p.neckA.y - 44 }, { x: p.head.x + 10, y: p.head.y + 62 }, 10);
  for (const n of [nA, nB]) { ctx.beginPath(); n.forEach((q, k) => (k ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(p.head.x + 2, p.head.y, 22, 0, TAU); ctx.stroke();
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(p.head.x - 10 + k * 3, p.head.y - 16 + k * 4); ctx.quadraticCurveTo(p.head.x - 30, p.head.y - 34 + k * 5, p.head.x - 46, p.head.y - 22 + k * 8); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(p.head.x + 12, p.head.y - 8); ctx.lineTo(p.billTipU.x, p.billTipU.y); ctx.lineTo(p.billTipL.x, p.billTipL.y - 4); ctx.lineTo(p.head.x + 12, p.head.y + 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(p.head.x + 12, p.head.y + 6); ctx.lineTo(p.billTipL.x, p.billTipL.y); ctx.quadraticCurveTo(p.pouchBottom.x + 6, p.pouchBottom.y + 14, p.pouchBottom.x - 16, p.pouchBottom.y + 12); ctx.quadraticCurveTo(p.head.x + 2, p.head.y + 34, p.head.x + 2, p.head.y + 18); ctx.stroke();
  // 眼（小圈）
  ctx.beginPath(); ctx.arc(p.eye.x + 1, p.eye.y, 6.5, 0, TAU); ctx.stroke();
  // 翅扶把 + 把
  ctx.beginPath(); ctx.moveTo(p.shoulder.x, p.shoulder.y); ctx.quadraticCurveTo(p.elbow.x, p.elbow.y + 8, p.grip.x, p.grip.y); ctx.stroke();
  ctx.beginPath(); ctx.arc(p.grip.x + 2, p.grip.y, 6, 0, TAU); ctx.stroke();
  ctx.restore();
}

// —— 发光绘制（带余辉：同一轨迹按时间前推画数层，越旧越暗） ——
function glowPass(ctx, local, global, k, m) {
  const dt = k * 0.035;
  const p = pose(global - dt);
  ctx.save();
  ctx.strokeStyle = S.trace; ctx.fillStyle = S.trace;
  ctx.globalAlpha = k === 0 ? 1 : Math.max(0.05, 0.34 - k * 0.06);
  ctx.shadowColor = S.glow; ctx.shadowBlur = k === 0 ? 18 : 8;
  // 扫描抖动 + 余辉漂移
  const jx = Math.sin(global * 37.0 + k) * 1.1, jy = Math.cos(global * 43.0) * 1.3 + k * 1.6;
  ctx.translate(CRT.x + jx, CRT.y + 36 - jy);
  ctx.scale(0.80, 0.80);
  ctx.translate(-500 + k * 1.4, -565 - k * 1.4);
  traceRider(ctx, p, 4.8);
  ctx.restore();
}

// 李萨如图形（3:2）
function lissajous(ctx, cx, cy, ax, ay, ph, lw, alpha) {
  ctx.save();
  ctx.strokeStyle = S.trace; ctx.globalAlpha = alpha;
  ctx.shadowColor = S.glow; ctx.shadowBlur = 22; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i <= 420; i++) {
    const t = i / 420 * TAU;
    const x = cx + ax * Math.sin(3 * t + ph), y = cy + ay * Math.sin(4 * t);
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
  ctx.stroke();
  // 回扫亮点（光斑沿曲线跑）
  const ht = (ph * 0.6) % TAU;
  ctx.fillStyle = '#e6fff2'; ctx.globalAlpha = alpha * 0.95; ctx.shadowBlur = 30;
  ctx.beginPath(); ctx.arc(cx + ax * Math.sin(3 * ht + ph), cy + ay * Math.sin(4 * ht), 6, 0, TAU); ctx.fill();
  ctx.restore();
}

export function draw(ctx, local, global) {
  ctx.drawImage(base(), 0, 0);

  const cx = CRT.x, cy = CRT.y, R = CRT.r + 4;
  // 梗：转错旋钮 → 扭成李萨如（2.05 起、3.7 弹回，快）
  const m = K.sstep(K.clamp((local - 2.05) / 0.24)) * (1 - K.sstep(K.clamp((local - 3.72) / 0.14)));
  const ph = local * 2.4;

  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, R + 6, 0, TAU); ctx.clip();
  // 屏底色（每帧重铺，盖住上一帧余辉）
  const sg = ctx.createRadialGradient(cx, cy - 40, 30, cx, cy, R + 10);
  sg.addColorStop(0, 'rgba(22,84,52,0.55)'); sg.addColorStop(0.6, 'rgba(8,36,22,0.6)'); sg.addColorStop(1, 'rgba(2,12,8,0.98)');
  ctx.fillStyle = sg; ctx.fillRect(cx - R - 10, cy - R - 10, R * 2 + 20, R * 2 + 20);
  // 刻度网格（重铺，保持清晰）
  ctx.strokeStyle = S.grid2; ctx.lineWidth = 1.2;
  for (let k = -6; k <= 6; k++) {
    ctx.beginPath(); ctx.moveTo(cx + k * 46, cy - R); ctx.lineTo(cx + k * 46, cy + R); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - R, cy + k * 46); ctx.lineTo(cx + R, cy + k * 46); ctx.stroke();
  }
  ctx.strokeStyle = S.grid; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(cx - R, cy); ctx.lineTo(cx + R, cy); ctx.moveTo(cx, cy - R); ctx.lineTo(cx, cy + R); ctx.stroke();

  // —— 轨迹：正常 = 鹈鹕（带余辉）；梗 = 李萨如 ——
  const flash = m > 0.02 ? Math.sin(local * 60) * 0.5 + 0.5 : 0;
  if (m < 0.98) {
    for (let k = 5; k >= 0; k--) glowPass(ctx, local, global, k, m);
  }
  if (m > 0.02) {
    // 扭曲时：李萨如 + 残余鹈鹕线（被扯成结）
    for (let k = 4; k >= 1; k--) lissajous(ctx, cx, cy, 168 - k * 9, 152 - k * 8, ph - k * 0.12, 3.2, (0.34 - k * 0.06) * m);
    lissajous(ctx, cx, cy, 164, 148, ph, 5.0, m);
    if (m < 0.6) {
      ctx.save(); ctx.globalAlpha = (0.6 - m) * (1 / 0.6) * 0.8;
      for (let k = 5; k >= 0; k--) glowPass(ctx, local, global, k, m);
      ctx.restore();
    }
    // 过载闪白
    if (flash > 0.9) { ctx.save(); ctx.globalAlpha = 0.10 * m; ctx.fillStyle = '#c8ffe0'; ctx.fillRect(cx - R, cy - R, R * 2, R * 2); ctx.restore(); }
  }
  // 扫描线（每 4px 一条，缓慢下移 → 闪烁）
  ctx.save(); ctx.globalAlpha = 0.16;
  ctx.fillStyle = '#000'; const off = (global * 26) % 4;
  for (let y = cy - R; y < cy + R; y += 4) ctx.fillRect(cx - R, y + off, R * 2, 2);
  ctx.restore();
  // 屏内暗角
  const vg = ctx.createRadialGradient(cx, cy, R * 0.62, cx, cy, R);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.62)');
  ctx.fillStyle = vg; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
  ctx.restore();

  // —— 旋钮指针（随梗转动） ——
  const knobA = -2.1 + 1.5 * m + 0.04 * Math.sin(local * 3);
  for (const [kx, ky, kr, ang] of [[782, 722, 32, knobA], [880, 720, 24, -0.6]]) {
    ctx.save(); ctx.translate(kx, ky); ctx.rotate(ang);
    ctx.fillStyle = '#101412'; ctx.beginPath(); ctx.arc(0, 0, kr * 0.86, 0, TAU); ctx.fill();
    ctx.fillStyle = '#cfd6cf'; ctx.fillRect(-4, -kr * 0.86, 8, kr * 0.5);
    // 滚花
    ctx.strokeStyle = '#0a0d0b'; ctx.lineWidth = 2;
    for (let k = 0; k < 18; k++) { const a = k / 18 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * kr * 0.82, Math.sin(a) * kr * 0.82); ctx.lineTo(Math.cos(a) * kr, Math.sin(a) * kr); ctx.stroke(); }
    ctx.restore();
  }

  // —— 手（从右下伸进来拧旋钮；1.55..4.15 在场） ——
  const handIn = K.sstep(K.clamp((local - 1.55) / 0.35)) * (1 - K.sstep(K.clamp((local - 3.95) / 0.35)));
  if (handIn > 0.01) {
    ctx.save();
    const hx = 950 - 150 * handIn, hy = 742 + 4 * handIn;
    ctx.translate(hx, hy); ctx.rotate(-0.12);
    // 前臂（袖子）+ 手（浅灰手套感）
    ctx.fillStyle = '#2b3030'; ctx.strokeStyle = '#0a0d0c'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(34, -12); ctx.lineTo(210, -40); ctx.lineTo(250, 34); ctx.lineTo(60, 46); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#d9d2bd';
    ctx.beginPath(); ctx.ellipse(0, 0, 52, 34, 0.1, 0, TAU); ctx.fill(); ctx.strokeStyle = '#161a18'; ctx.lineWidth = 4; ctx.stroke();
    // 拇指 + 指节（捏住旋钮）
    ctx.beginPath(); ctx.ellipse(30, -24, 14, 26, -0.5, 0, TAU); ctx.fill(); ctx.stroke();
    for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(-34, -12 + k * 13, 20, 9, 0.15, 0, TAU); ctx.fill(); ctx.stroke(); }
    ctx.restore();
    // 旋钮被拧动时的抖动线
    if (m > 0.05 && m < 0.98) {
      ctx.save(); ctx.strokeStyle = 'rgba(230,255,240,0.7)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(782, 722, 46 + k * 8, -2.3 + k * 0.3, -1.7 + k * 0.3); ctx.stroke(); }
      ctx.restore();
    }
  }

  // 屏幕整体脉冲微光
  ctx.save(); ctx.globalAlpha = 0.05 + 0.03 * K.noise2(local * 7.0, 2.2) + 0.05 * m * flash;
  ctx.fillStyle = '#7dffb0'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill(); ctx.restore();
  K.vignette(ctx, 1000, 1000, 0.34, '0,4,2');
}

export const roadTint = 'rgba(30,80,56,0.9)';
