// 12 梵高《星月夜》（1889）：漩涡星空随车轮一起转。
// 画法：厚涂短笔触——天幕由蓝/青/黄短划叠成；涡旋以螺旋笔触团随曲柄相位旋转；星与月带同心光晕；柏树如焰；村舍尖塔；骑手用笔触拼成。
import * as K from '../kit/index.js';
import { pose, TAU } from '../rig/pelican.js';

const V = {
  navy: '#152f5c', blue: '#1f4478', ult: '#2c5f9e', sky: '#3f78b4', cyan: '#5b97c8', pale: '#9dc0dc',
  yel: '#f0cf4a', yelL: '#ffe98c', yelD: '#c99a2a', wht: '#e8eef2',
  hillD: '#16294a', hill: '#213a62', hillL: '#2f537e',
  cypD: '#0e1f16', cyp: '#1d3822', cypL: '#35542c', brown: '#6a4a26',
  house: '#2b3a58', roof: '#4a3a2e', win: '#e8c24a', ground: '#16304e', wheat: '#7a8a4a',
};

// 短笔触（方向性厚涂）
function dab(ctx, x, y, ang, len, w, col, alpha = 0.9) {
  ctx.save(); ctx.strokeStyle = col; ctx.globalAlpha = alpha; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.cos(ang) * len * 0.5, y + Math.sin(ang) * len * 0.5 - 2, x + Math.cos(ang) * len, y + Math.sin(ang) * len); ctx.stroke();
  ctx.restore();
}

// 螺旋涡旋（随 rot 旋转的笔触环带：三层同心弧划 + 小涡心）
function swirl(ctx, cx, cy, R, rot, dir, cols, rings = 3, lw = 7) {
  ctx.save(); ctx.lineCap = 'round';
  for (let ring = rings - 1; ring >= 0; ring--) {
    const rr = R * (0.30 + 0.32 * ring), n = 14 + ring * 5;
    for (let k = 0; k < n; k++) {
      const a0 = rot * dir + k * TAU / n + ring * 0.45, a1 = a0 + dir * (TAU / n * 0.72);
      ctx.strokeStyle = cols[(k + ring) % cols.length]; ctx.lineWidth = lw * (0.75 + 0.25 * ring); ctx.globalAlpha = 0.92;
      ctx.beginPath(); ctx.ellipse(cx, cy, rr, rr * 0.84, 0, a0, a1); ctx.stroke();
    }
  }
  ctx.strokeStyle = cols[cols.length - 1]; ctx.lineWidth = lw * 0.8; ctx.globalAlpha = 0.95;
  ctx.beginPath(); ctx.ellipse(cx, cy, R * 0.15, R * 0.12, 0, rot * dir, rot * dir + Math.PI * 1.5); ctx.stroke();
  ctx.restore();
}

// 星（同心光晕，静态）
function starDab(g, x, y, r, seed) {
  const rd = K.mulberry32(seed);
  g.save();
  for (let ring = 4; ring >= 1; ring--) {
    const rr = r * (1.0 + ring * 0.42);
    g.fillStyle = ring % 2 ? 'rgba(240,207,74,0.22)' : 'rgba(255,233,140,0.18)';
    g.beginPath(); g.arc(x, y, rr, 0, TAU); g.fill();
  }
  // 环外短划（贴近光晕，顺着圆周）
  for (let k = 0; k < 6; k++) {
    const a = k / 6 * TAU + rd() * 0.3, rr = r * (1.9 + rd() * 0.25);
    dab(g, x + Math.cos(a) * rr, y + Math.sin(a) * rr, a + Math.PI / 2, r * 0.5, 3.2, k % 2 ? V.yel : V.yelL, 0.6);
  }
  g.fillStyle = V.yelL; g.beginPath(); g.arc(x, y, r * 0.72, 0, TAU); g.fill();
  g.fillStyle = V.wht; g.beginPath(); g.arc(x, y, r * 0.40, 0, TAU); g.fill();
  g.restore();
}

// 柏树（火焰状）
function cypress(g, x, yb, h, w) {
  const rd = K.mulberry32(31);
  // 主体剪影
  g.fillStyle = V.cypD; g.beginPath(); g.moveTo(x, yb + 8);
  g.bezierCurveTo(x - w * 0.9, yb - h * 0.3, x - w * 0.7, yb - h * 0.7, x - w * 0.1, yb - h);
  g.bezierCurveTo(x + w * 0.5, yb - h * 0.72, x + w * 0.95, yb - h * 0.32, x + w * 0.42, yb + 8); g.closePath(); g.fill();
  // 火焰舌
  for (let k = 0; k < 4; k++) {
    const fx = x + (k - 1.5) * w * 0.42, fr = h * (0.3 + rd() * 0.18);
    g.fillStyle = k % 2 ? V.cyp : V.cypD;
    g.beginPath(); g.moveTo(fx - w * 0.34, yb); g.bezierCurveTo(fx - w * 0.2, yb - fr, fx + w * 0.1, yb - fr * 1.15, fx + w * 0.06, yb - fr * 1.45);
    g.bezierCurveTo(fx + w * 0.3, yb - fr * 0.7, fx + w * 0.3, yb - fr * 0.2, fx + w * 0.3, yb); g.closePath(); g.fill();
  }
  // 短笔触（深绿/褐）
  for (let i = 0; i < 90; i++) {
    const u = rd(), yy = yb - u * h * 0.94, half = w * (0.42 - 0.3 * u);
    const xx = x + (rd() * 2 - 1) * half;
    dab(g, xx, yy, -1.25 + rd() * 0.5, 12 + rd() * 16, 3.4 + rd() * 2.4, [V.cyp, V.cypL, V.cypD, V.brown][Math.floor(rd() * 4)], 0.8);
  }
}

// ---------- 静态底：天空笔触场 + 山 + 村 + 柏树 + 星月 ----------
function base() {
  return K.layer('s12-base', 1000, 1000, (g) => {
    const rd = K.mulberry32(12);
    // 天渐变
    const bg = g.createLinearGradient(0, 20, 0, 560);
    bg.addColorStop(0, '#12284f'); bg.addColorStop(0.45, '#1e4379'); bg.addColorStop(1, '#356aa4');
    g.fillStyle = bg; g.fillRect(0, 0, 1000, 620);
    // 天幕短笔触（水平/缓弧）
    for (let i = 0; i < 900; i++) {
      const x = rd() * 1000, y = 30 + rd() * 520, t = y / 560;
      const cols = t < 0.35 ? [V.navy, V.blue, V.ult] : t < 0.7 ? [V.blue, V.ult, V.sky, V.cyan] : [V.ult, V.sky, V.cyan, V.pale];
      dab(g, x, y, (rd() - 0.5) * 0.5 + Math.sin(x * 0.01 + y * 0.02) * 0.5, 14 + rd() * 22, 4 + rd() * 4, cols[Math.floor(rd() * cols.length)], 0.55 + rd() * 0.3);
    }
    // 月（右上，新月 + 光晕）
    for (let ring = 6; ring >= 1; ring--) { g.fillStyle = `rgba(240,207,74,${(0.04 + ring * 0.028).toFixed(3)})`; g.beginPath(); g.arc(846, 130, 24 + ring * 7, 0, TAU); g.fill(); }
    g.fillStyle = V.yelL; g.beginPath(); g.arc(846, 130, 24, 0, TAU); g.fill();
    g.fillStyle = '#1c4076'; g.beginPath(); g.arc(858, 122, 22, 0, TAU); g.fill();
    g.fillStyle = V.yelL; g.beginPath(); g.arc(846, 130, 24, 0, TAU); g.fill();
    g.fillStyle = '#1c4076'; g.beginPath(); g.arc(854, 123, 22, 0, TAU); g.fill();
    // 星（十一颗）
    for (const [sx, sy, sr, sd] of [[130, 100, 8, 1], [268, 68, 7, 2], [418, 112, 9, 3], [566, 60, 6.4, 4], [700, 98, 8, 5], [930, 66, 7, 6], [96, 232, 6.4, 7], [336, 206, 7, 8], [622, 176, 6.4, 9], [770, 236, 7, 10], [892, 306, 6, 11]]) starDab(g, sx, sy, sr, sd);
    // 远山（蓝，滚线）
    g.fillStyle = V.hill; g.beginPath(); g.moveTo(0, 420); g.bezierCurveTo(150, 366, 300, 420, 430, 392); g.bezierCurveTo(560, 364, 700, 410, 840, 386); g.bezierCurveTo(900, 376, 960, 394, 1000, 386); g.lineTo(1000, 560); g.lineTo(0, 560); g.closePath(); g.fill();
    g.fillStyle = V.hillD; g.beginPath(); g.moveTo(0, 470); g.bezierCurveTo(160, 428, 340, 474, 520, 448); g.bezierCurveTo(680, 424, 840, 462, 1000, 440); g.lineTo(1000, 600); g.lineTo(0, 600); g.closePath(); g.fill();
    // 山体笔触
    for (let i = 0; i < 220; i++) {
      const x = rd() * 1000, y = 400 + rd() * 150;
      dab(g, x, y, -0.16 + rd() * 0.3, 16 + rd() * 20, 4.6, [V.hillL, V.hill, V.hillD, V.blue][Math.floor(rd() * 4)], 0.62);
    }
    // 村庄（左中下）：屋顶 + 黄窗 + 教堂尖塔
    for (const [hx, hy, hw, hh, rc] of [[196, 560, 46, 32, V.roof], [242, 566, 40, 30, '#3e3227'], [288, 558, 52, 36, V.roof], [344, 566, 38, 28, '#3e3227']]) {
      g.fillStyle = V.house; g.fillRect(hx, hy, hw, hh); g.fillStyle = rc; g.beginPath(); g.moveTo(hx - 5, hy); g.lineTo(hx + hw / 2, hy - hh * 0.52); g.lineTo(hx + hw + 5, hy); g.closePath(); g.fill();
      g.fillStyle = V.win; for (let k = 0; k < 2; k++) g.fillRect(hx + 8 + k * (hw - 24), hy + 9, 8, 10);
    }
    // 教堂
    g.fillStyle = V.house; g.fillRect(398, 512, 26, 62); g.beginPath(); g.moveTo(394, 512); g.lineTo(411, 452); g.lineTo(428, 512); g.closePath(); g.fill();
    g.fillStyle = V.win; g.fillRect(406, 524, 8, 12);
    // 中景地面/田（深蓝绿 + 小麦笔触）
    g.fillStyle = V.ground; g.fillRect(0, 600, 1000, 240);
    for (let i = 0; i < 160; i++) { const x = rd() * 1000, y = 606 + rd() * 130; dab(g, x, y, 0.5 + rd() * 0.6, 14 + rd() * 18, 4.2, [V.hillL, V.wheat, '#3f5a36', V.hill][Math.floor(rd() * 4)], 0.55); }
    // 路（深赭蓝带）
    g.fillStyle = '#24405f'; g.beginPath(); g.moveTo(0, 652); g.quadraticCurveTo(500, 640, 1000, 656); g.lineTo(1000, 748); g.lineTo(0, 748); g.closePath(); g.fill();
    for (let i = 0; i < 120; i++) { const x = rd() * 1000, y = 660 + rd() * 80; dab(g, x, y, rd() * 0.5 - 0.1, 18 + rd() * 14, 4.4, ['#2c4a6e', '#1d3654', '#3a5a7a'][Math.floor(rd() * 3)], 0.5); }
    // 柏树（左，两株）
    cypress(g, 92, 720, 520, 96);
    cypress(g, 168, 728, 300, 62);
  });
}

// ---------- 梵高式骑手（笔触叠成） ----------
function vgRider(ctx, p, f) {
  const L = '#0e1a2a';
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // 车轮：环状笔触圈（旋转）
  for (const w of [p.rear, p.front]) {
    for (let k = 0; k < 26; k++) {
      const a = w.a + k * TAU / 26, a2 = a + 0.22;
      ctx.strokeStyle = k % 3 === 0 ? V.yel : (k % 3 === 1 ? V.pale : V.sky); ctx.lineWidth = 5.2; ctx.globalAlpha = 0.95;
      ctx.beginPath(); ctx.moveTo(w.x + Math.cos(a) * (w.r - 5), w.y + Math.sin(a) * (w.r - 5));
      ctx.lineTo(w.x + Math.cos(a2) * (w.r - 5), w.y + Math.sin(a2) * (w.r - 5)); ctx.stroke();
      ctx.strokeStyle = V.navy; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(w.x + Math.cos(a) * (w.r - 1), w.y + Math.sin(a) * (w.r - 1)); ctx.lineTo(w.x + Math.cos(a2) * (w.r - 1), w.y + Math.sin(a2) * (w.r - 1)); ctx.stroke();
    }
    ctx.strokeStyle = V.pale; ctx.lineWidth = 2.6; ctx.globalAlpha = 0.9;
    for (let k = 0; k < 6; k++) { const a = w.a + k * TAU / 6; ctx.beginPath(); ctx.moveTo(w.x + Math.cos(a) * 6, w.y + Math.sin(a) * 6); ctx.lineTo(w.x + Math.cos(a) * (w.r - 8), w.y + Math.sin(a) * (w.r - 8)); ctx.stroke(); }
    ctx.fillStyle = V.yel; ctx.beginPath(); ctx.arc(w.x, w.y, 8, 0, TAU); ctx.fill();
  }
  // 车架（深蓝粗笔 + 黄高光）
  for (const [col, lw] of [[L, 12], ['#2e5a8e', 7], [V.yel, 2.2]]) {
    ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.globalAlpha = 1;
    for (const [a, b] of p.frame) { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
  }
  // 腿
  for (const lg of [p.thighL, p.thighR]) {
    ctx.strokeStyle = L; ctx.lineWidth = 18; ctx.beginPath(); ctx.moveTo(lg[0].x, lg[0].y); ctx.lineTo(lg[1].x, lg[1].y); ctx.lineTo(lg[2].x, lg[2].y); ctx.stroke();
    ctx.strokeStyle = '#d9c27a'; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(lg[0].x, lg[0].y); ctx.lineTo(lg[1].x, lg[1].y); ctx.lineTo(lg[2].x, lg[2].y); ctx.stroke();
  }
  // 身（奶白底 + 蓝影 + 白高光笔触）
  ctx.save(); ctx.translate(398, 434); ctx.rotate(-0.2);
  ctx.fillStyle = '#e6ecf0'; ctx.strokeStyle = L; ctx.lineWidth = 4.4;
  ctx.beginPath(); ctx.ellipse(0, 0, 66, 45, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(44,95,158,0.55)'; ctx.lineWidth = 4;
  for (let k = 0; k < 8; k++) { const yy = 22 - k * 6; ctx.beginPath(); ctx.moveTo(-40 + k * 3, yy); ctx.quadraticCurveTo(0, yy + 12, 40 - k * 4, yy - 2); ctx.stroke(); }
  // 折翼（深蓝笔触 + 黄边）
  ctx.fillStyle = '#3f78b4'; ctx.strokeStyle = '#0e1a2a'; ctx.lineWidth = 4.2;
  ctx.beginPath(); ctx.moveTo(-46, -4); ctx.bezierCurveTo(-18, -40, 28, -36, 50, -8); ctx.bezierCurveTo(34, 18, -14, 28, -46, -4); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = V.yel; ctx.lineWidth = 3;
  for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(38 - k * 12, -18 + k * 6); ctx.quadraticCurveTo(10 - k * 9, -4 + k * 6, -30 + k * 7, 4 + k * 4); ctx.stroke(); }
  ctx.strokeStyle = V.pale; ctx.lineWidth = 2.4;
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(30 - k * 10, -24 + k * 6); ctx.quadraticCurveTo(8 - k * 8, -12 + k * 6, -20 + k * 6, -4 + k * 5); ctx.stroke(); }
  ctx.restore();
  // 颈（白底蓝影）
  const nk = K.quadPts({ x: p.neckA.x - 2, y: p.neckA.y + 4 }, { x: p.neckA.x + 26, y: p.neckA.y - 40 }, { x: p.head.x + 2, y: p.head.y + 52 }, 10);
  ctx.strokeStyle = L; ctx.lineWidth = 32; ctx.beginPath(); nk.forEach((q, k) => (k ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.stroke();
  ctx.strokeStyle = '#e6ecf0'; ctx.lineWidth = 25; ctx.beginPath(); nk.forEach((q, k) => (k ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.stroke();
  ctx.strokeStyle = 'rgba(44,95,158,0.55)'; ctx.lineWidth = 5;
  for (let i = 2; i < nk.length - 1; i += 2) { const q = nk[i]; ctx.beginPath(); ctx.moveTo(q.x + 6, q.y); ctx.lineTo(q.x + 14, q.y + 2); ctx.stroke(); }
  // 头
  ctx.fillStyle = '#e6ecf0'; ctx.strokeStyle = L; ctx.lineWidth = 4.2; ctx.beginPath(); ctx.arc(p.head.x, p.head.y, 22, 0, TAU); ctx.fill(); ctx.stroke();
  // 冠羽（黄笔触三撇）
  ctx.strokeStyle = V.yel; ctx.lineWidth = 5.4;
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(p.head.x - 10 + k * 3, p.head.y - 16 + k * 4); ctx.quadraticCurveTo(p.head.x - 30, p.head.y - 34 + k * 6, p.head.x - 46, p.head.y - 22 + k * 9); ctx.stroke(); }
  // 喉囊（赭黄）+ 喙（金黄）
  ctx.fillStyle = '#c98a2e'; ctx.strokeStyle = L; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(p.head.x + 12, p.head.y + 5); ctx.lineTo(p.billTipL.x, p.billTipL.y); ctx.quadraticCurveTo(p.pouchBottom.x, p.pouchBottom.y + 14, p.head.x + 2, p.head.y + 20); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = V.yel; ctx.strokeStyle = L;
  ctx.beginPath(); ctx.moveTo(p.head.x + 10, p.head.y - 8); ctx.lineTo(p.billTipU.x, p.billTipU.y); ctx.lineTo(p.billTipL.x - 2, p.billTipL.y - 5); ctx.lineTo(p.head.x + 11, p.head.y + 3); ctx.closePath(); ctx.fill(); ctx.stroke();
  // 眼
  ctx.fillStyle = L; ctx.beginPath(); ctx.arc(p.eye.x + 1, p.eye.y, 4.6, 0, TAU); ctx.fill();
  ctx.fillStyle = V.wht; ctx.beginPath(); ctx.arc(p.eye.x + 2.6, p.eye.y - 1.4, 1.6, 0, TAU); ctx.fill();
  // 翅扶把
  ctx.strokeStyle = L; ctx.lineWidth = 17; ctx.beginPath(); ctx.moveTo(p.shoulder.x, p.shoulder.y); ctx.quadraticCurveTo(p.elbow.x, p.elbow.y + 8, p.grip.x, p.grip.y); ctx.stroke();
  ctx.strokeStyle = '#e6ecf0'; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(p.shoulder.x, p.shoulder.y); ctx.quadraticCurveTo(p.elbow.x, p.elbow.y + 8, p.grip.x, p.grip.y); ctx.stroke();
  ctx.fillStyle = V.yel; ctx.beginPath(); ctx.arc(p.grip.x + 2, p.grip.y, 6.4, 0, TAU); ctx.fill();
  ctx.restore();
}

export function draw(ctx, local, global) {
  ctx.drawImage(base(), 0, 0);

  // 涡旋相位：随曲柄（车轮）同转；第 2 小节再加速（星空随车轮一起转）
  const burst = K.sstep(K.clamp((local - 2.0) / 0.35)) * (1 - K.sstep(K.clamp((local - 3.9) / 0.35)));
  const rot = global * K.TAU * 0.5 + burst * 1.5;
  const sp = 1 + burst * 0.7;
  // 五大涡旋
  swirl(ctx, 300, 250, 122, rot * sp, 1, [V.sky, V.cyan, V.pale, V.yelL, V.ult], 3, 7);
  swirl(ctx, 600, 330, 112, -rot * sp + 1.1, -1, [V.sky, V.pale, V.cyan, V.yelL, V.ult], 3, 7);
  swirl(ctx, 470, 150, 92, rot * sp * 0.8 + 0.6, 1, [V.cyan, V.pale, V.sky, V.wht], 3, 6.4);
  swirl(ctx, 756, 302, 86, -rot * sp * 0.9 + 2.1, -1, [V.sky, V.cyan, V.pale], 3, 6);
  swirl(ctx, 152, 332, 96, rot * sp * 0.7 + 3.0, 1, [V.ult, V.sky, V.cyan], 3, 6.4);

  const p = pose(global);
  const rx = 380 + 200 * (local / 6), ry = 704;
  // 影
  ctx.fillStyle = 'rgba(8,16,30,0.4)'; ctx.beginPath(); ctx.ellipse(rx - 4, 712, 164, 12, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.translate(rx, ry); ctx.scale(0.70, 0.70); ctx.translate(-500, -700);
  vgRider(ctx, p, burst);
  ctx.restore();

  // 星芒闪动（梗时更亮）
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const [sx, sy, sr] of [[120, 96, 30], [408, 104, 34], [690, 96, 30], [250, 62, 26]]) {
    const a = 0.10 + 0.07 * burst + 0.04 * K.noise2(local * 2.2, sx);
    const gr = ctx.createRadialGradient(sx, sy, 0, sx, sy, sr * 2.2);
    gr.addColorStop(0, `rgba(255,226,120,${a.toFixed(3)})`); gr.addColorStop(1, 'rgba(255,226,120,0)');
    ctx.fillStyle = gr; ctx.fillRect(sx - sr * 2.2, sy - sr * 2.2, sr * 4.4, sr * 4.4);
  }
  ctx.restore();

  K.vignette(ctx, 1000, 1000, 0.30, '6,12,26');
}

export const roadTint = 'rgba(52,80,120,0.92)';
