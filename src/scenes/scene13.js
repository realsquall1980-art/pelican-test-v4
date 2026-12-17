// 13 蒙克《呐喊》（1893）：骑过那座桥，呐喊者变成被吓到的路人。
// 画法：波状色带天空（朱红/橙/黄）+ 峡湾蓝黑曲线 + 斜栏木桥 + 尖叫人形；第 2 小节他回头，双手放下、嘴合上、变回正常表情。
import * as K from '../kit/index.js';
import { pose, TAU } from '../rig/pelican.js';

const M = {
  sky1: '#c8452c', sky2: '#e07a3a', sky3: '#efb75a', sky4: '#f6dd9a', sky5: '#d95d6e',
  fjordD: '#0f2a3a', fjord: '#1d4a5c', fjordL: '#3a7a86', fjordP: '#cfe0d2',
  hill: '#16364a', hillL: '#234f66',
  deck: '#a8794a', deckD: '#6f4a26', deckL: '#c99a62', rail: '#3a2a1c', railL: '#5a4028',
  skin: '#d9b98a', skinSh: '#b08c5e', cloth: '#2a2a36', clothL: '#3f3f52', line: '#1a1410',
};

// 波状天空（层带 + 曲线笔触）
function skyBands(g) {
  const bands = [[M.sky1, 0], [M.sky2, 1], [M.sky3, 2], [M.sky4, 3], [M.sky3, 4], [M.sky5, 5]];
  for (let b = 0; b < 6; b++) {
    const [col, i] = bands[b];
    g.fillStyle = col;
    g.beginPath(); g.moveTo(0, 30 + i * 62);
    for (let x = 0; x <= 1000; x += 100) g.quadraticCurveTo(x + 50, 30 + i * 62 + (i % 2 ? 26 : -20), x + 100, 30 + i * 62 + (i % 2 ? 8 : -6));
    g.lineTo(1000, 30 + i * 62 + 70); g.lineTo(0, 30 + i * 62 + 70); g.closePath(); g.fill();
  }
  // 波纹笔触（顺波形，深浅两色）
  const rd = K.mulberry32(13);
  for (let k = 0; k < 150; k++) {
    const y = 42 + rd() * 380, x = rd() * 1000, L = 40 + rd() * 90;
    g.strokeStyle = ['rgba(120,32,20,0.35)', 'rgba(255,226,150,0.4)', 'rgba(200,70,50,0.35)', 'rgba(246,221,154,0.35)'][Math.floor(rd() * 4)];
    g.lineWidth = 3 + rd() * 4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + L * 0.3, y - 12, x + L * 0.6, y + 14, x + L, y - 2); g.stroke();
  }
}

// ---------- 静态底 ----------
function base() {
  return K.layer('s13-base', 1000, 1000, (g) => {
    g.fillStyle = M.sky3; g.fillRect(0, 0, 1000, 620);
    skyBands(g);
    // 峡湾（左：深蓝弯水）
    g.fillStyle = M.fjord; g.beginPath(); g.moveTo(0, 420);
    g.bezierCurveTo(180, 400, 320, 470, 460, 520); g.bezierCurveTo(600, 570, 760, 520, 1000, 560);
    g.lineTo(1000, 660); g.lineTo(0, 660); g.closePath(); g.fill();
    // 水波曲线（深浅青）
    for (let k = 0; k < 26; k++) {
      const y = 450 + k * 7.6, w = 1.6 + (k % 3) * 0.8;
      g.strokeStyle = k % 3 === 0 ? 'rgba(207,224,210,0.55)' : 'rgba(58,122,134,0.75)'; g.lineWidth = w; g.lineCap = 'round';
      g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(150, y - 18, 240, y + 22, 380, y + 4); g.bezierCurveTo(520, y - 14, 600, y + 18, 760, y + 2); g.stroke();
    }
    // 左岸山（深蓝三角）
    g.fillStyle = M.hill; g.beginPath(); g.moveTo(0, 470); g.lineTo(120, 360); g.lineTo(220, 430); g.lineTo(320, 470); g.lineTo(320, 520); g.lineTo(0, 520); g.closePath(); g.fill();
    g.fillStyle = M.hillL; g.beginPath(); g.moveTo(120, 360); g.lineTo(220, 430); g.lineTo(186, 470); g.lineTo(110, 420); g.closePath(); g.fill();
    // 村庄小屋（右下远景，两点）
    g.fillStyle = '#6f3a24'; g.fillRect(860, 520, 26, 20); g.beginPath(); g.moveTo(858, 520); g.lineTo(873, 508); g.lineTo(888, 520); g.closePath(); g.fill();
    g.fillStyle = '#8a4a2c'; g.fillRect(900, 526, 20, 16);
    // 斜栏（木桥栏：斜梁 + 立柱 + 横档）
    const railA = { x: 0, y: 600 }, railB = { x: 1000, y: 560 };
    g.strokeStyle = M.rail; g.lineWidth = 12; g.beginPath(); g.moveTo(railA.x, railA.y); g.lineTo(railB.x, railB.y); g.stroke();
    g.strokeStyle = M.railL; g.lineWidth = 4; g.beginPath(); g.moveTo(railA.x, railA.y - 4); g.lineTo(railB.x, railB.y - 4); g.stroke();
    for (let x = 40; x < 1000; x += 68) {
      const y = railA.y + (railB.y - railA.y) * (x / 1000);
      g.strokeStyle = M.rail; g.lineWidth = 9; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 64); g.stroke();
      g.strokeStyle = M.railL; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x - 2, y + 2); g.lineTo(x - 2, y + 62); g.stroke();
    }
    // 桥面（木色带 + 板缝 + 斜纹）
    g.fillStyle = M.deck; g.beginPath(); g.moveTo(0, 656); g.lineTo(1000, 640); g.lineTo(1000, 760); g.lineTo(0, 760); g.closePath(); g.fill();
    g.strokeStyle = M.deckD; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 656); g.lineTo(1000, 640); g.stroke();
    g.strokeStyle = 'rgba(80,50,22,0.5)'; g.lineWidth = 2.4;
    for (let k = 0; k < 9; k++) { const y = 668 + k * 10; g.beginPath(); g.moveTo(0, y + 6); g.lineTo(1000, y - 8); g.stroke(); }
    for (let x = 24; x < 1000; x += 42) { g.beginPath(); g.moveTo(x, 652); g.lineTo(x - 30, 760); g.stroke(); }
    // 桥面暗角笔触
    const rd = K.mulberry32(9);
    for (let k = 0; k < 40; k++) { const x = rd() * 1000, y = 660 + rd() * 90; g.strokeStyle = 'rgba(90,56,26,0.35)'; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30 + rd() * 40, y - 6); g.stroke(); }
    // 桥上远处两个行人（背影，深色）
    for (const [px, ps] of [[520, 1], [560, 0.86]]) {
      g.save(); g.translate(px, 652); g.scale(ps, ps);
      g.fillStyle = '#101418'; g.beginPath(); g.ellipse(0, -70, 16, 26, 0, 0, TAU); g.fill();  // 身
      g.beginPath(); g.arc(0, -104, 11, 0, TAU); g.fill();                                  // 头
      g.beginPath(); g.moveTo(-15, -110); g.lineTo(0, -124); g.lineTo(15, -110); g.closePath(); g.fill();  // 礼帽
      g.fillRect(-9, -50, 6, 50); g.fillRect(4, -50, 6, 50);
      g.restore();
    }
  });
}

// ---------- 呐喊者（可回头、表情可变） ----------
function screamer(ctx, x, baseY, s, turned, calm) {
  // turned: -1 背对（原画姿态，朝右远去）→ 1 回头面向左（朝鹈鹕）；calm: 0 尖叫 → 1 正常
  ctx.save(); ctx.translate(x, baseY); ctx.scale(s, s);
  const face = turned;                 // 脸的朝向（-1 朝向画面左）
  // 身（长袍，波浪下摆）
  ctx.fillStyle = M.cloth; ctx.strokeStyle = M.line; ctx.lineWidth = 3;
  const sway = (1 - calm) * 6;
  const hem = [];
  for (let k = 0; k <= 6; k++) hem.push({ x: -40 + k * 14 + Math.sin(k * 1.6 + sway) * 5, y: k % 2 ? 6 : -6 });
  ctx.beginPath(); ctx.moveTo(-30, -150 + 8 * calm); ctx.lineTo(28, -152 + 8 * calm);
  ctx.lineTo(34, -60); ctx.lineTo(30, 0);
  hem.slice().reverse().forEach((q) => ctx.lineTo(q.x + 4, q.y));
  ctx.lineTo(-30, -60); ctx.closePath(); ctx.fill(); ctx.stroke();
  // 衣褶笔触
  ctx.strokeStyle = M.clothL; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(-18 + k * 16, -140); ctx.quadraticCurveTo(-24 + k * 18, -70, -18 + k * 16, -14); ctx.stroke(); }
  // 头（长颅，瘦脸）—— 随 calm 变圆一点
  const hw = 22 - 3 * calm, hh = 30 - 2 * calm;
  ctx.fillStyle = M.skin; ctx.strokeStyle = M.line; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(0, -178 + 3 * calm, hw, hh, 0, 0, TAU); ctx.fill(); ctx.stroke();
  // 阴影半侧
  ctx.fillStyle = 'rgba(120,90,50,0.32)'; ctx.beginPath(); ctx.ellipse(10 - 16 * (face > 0 ? 0 : 1), -178 + 3 * calm, hw * 0.5, hh * 0.86, 0, 0, TAU); ctx.fill();
  // 五官（面向 face 方向）
  const fx = face * 1;
  // 眼（尖叫：细长空洞；calm：正常小眼）
  ctx.fillStyle = M.line;
  const eyeR = 6.5 - 3 * calm, eyeRy = 9.5 - 4.5 * calm;
  ctx.beginPath(); ctx.ellipse(fx * 9 - 8, -188 + 4 * calm, eyeR * 0.62, eyeRy * 0.8, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(fx * 9 + 2, -188 + 4 * calm, eyeR * 0.62, eyeRy * 0.8, 0, 0, TAU); ctx.fill();
  // 眉（惊恐上挑 → 平）
  ctx.strokeStyle = M.line; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(-4, -202 + 4 * calm - 4 * (1 - calm)); ctx.lineTo(10, -206 + 4 * calm + 2 * (1 - calm)); ctx.stroke();
  // 嘴（尖叫：大椭圆黑洞；calm：小横线）
  if (calm < 0.5) {
    ctx.fillStyle = '#2a1610'; ctx.beginPath(); ctx.ellipse(fx * 6 - 4, -166 + 4 * calm, 8.4, 12.4 - 5 * calm, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = M.line; ctx.lineWidth = 2.4; ctx.stroke();
  } else {
    ctx.strokeStyle = M.line; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(fx * 6 - 10, -166); ctx.quadraticCurveTo(fx * 6 - 3, -163, fx * 6 + 4, -166); ctx.stroke();
  }
  // 鼻（一笔）
  ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(fx * 6 - 2, -180 + 3 * calm); ctx.quadraticCurveTo(fx * 6 + 4, -174 + 3 * calm, fx * 6 - 2, -172 + 3 * calm); ctx.stroke();
  // 手：尖叫时捧脸（两肘向外）；calm 时垂下
  const handY = -170 + 118 * calm, handX = 22 + 10 * calm;
  for (const side of [-1, 1]) {
    const ex = side * (44 - 18 * calm), ey = -150 + 60 * calm;
    const wx = side * handX, wy = handY;
    ctx.strokeStyle = M.line; ctx.lineWidth = 15; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(side * 22, -148 + 8 * calm); ctx.lineTo(ex, ey); ctx.lineTo(wx, wy); ctx.stroke();
    ctx.strokeStyle = M.skin; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(side * 22, -148 + 8 * calm); ctx.lineTo(ex, ey); ctx.lineTo(wx, wy); ctx.stroke();
    ctx.fillStyle = M.skin; ctx.strokeStyle = M.line; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(wx, wy, 8, 11, side * 0.3, 0, TAU); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

// ---------- 蒙克式鹈鹕骑手（波动机灵色带 + 墨线） ----------
function munchRider(ctx, p, q, calm) {
  const L = M.line;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // 车轮：墨圈 + 橙黄辐
  for (const w of [p.rear, p.front]) {
    ctx.strokeStyle = L; ctx.lineWidth = 13; ctx.beginPath(); ctx.arc(w.x, w.y, w.r - 5, 0, TAU); ctx.stroke();
    ctx.strokeStyle = M.sky3; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(w.x, w.y, w.r - 5, 0, TAU); ctx.stroke();
    ctx.strokeStyle = M.deckL; ctx.lineWidth = 3;
    for (let k = 0; k < 8; k++) { const a = w.a + k * TAU / 8; ctx.beginPath(); ctx.moveTo(w.x + Math.cos(a) * 7, w.y + Math.sin(a) * 7); ctx.lineTo(w.x + Math.cos(a) * (w.r - 11), w.y + Math.sin(a) * (w.r - 11)); ctx.stroke(); }
    ctx.fillStyle = M.sky1; ctx.beginPath(); ctx.arc(w.x, w.y, 9, 0, TAU); ctx.fill(); ctx.strokeStyle = L; ctx.lineWidth = 2.6; ctx.stroke();
  }
  // 车架（墨 + 赭）
  for (const [col, lw] of [[L, 12], ['#8a5a34', 6.6]]) {
    ctx.strokeStyle = col; ctx.lineWidth = lw;
    for (const [a, b] of p.frame) { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
  }
  // 腿
  for (const lg of [p.thighL, p.thighR]) {
    ctx.strokeStyle = L; ctx.lineWidth = 18; ctx.beginPath(); ctx.moveTo(lg[0].x, lg[0].y); ctx.lineTo(lg[1].x, lg[1].y); ctx.lineTo(lg[2].x, lg[2].y); ctx.stroke();
    ctx.strokeStyle = M.skin; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(lg[0].x, lg[0].y); ctx.lineTo(lg[1].x, lg[1].y); ctx.lineTo(lg[2].x, lg[2].y); ctx.stroke();
  }
  // 身（暖黄/赭，波形边）
  ctx.fillStyle = '#e6c98a'; ctx.strokeStyle = L; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(398, 434, 68, 46, -0.18, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(170,110,50,0.55)'; ctx.lineWidth = 3.4;
  for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(350, 452 - k * 8); ctx.bezierCurveTo(380, 462 - k * 8, 420, 448 - k * 8, 452, 442 - k * 10); ctx.stroke(); }
  // 翼（深青 + 橙边波线）
  ctx.save(); ctx.translate(398, 434); ctx.rotate(-0.18);
  ctx.fillStyle = M.fjord; ctx.strokeStyle = L; ctx.lineWidth = 3.6;
  ctx.beginPath(); ctx.moveTo(-44, -2); ctx.bezierCurveTo(-16, -40, 28, -36, 50, -8); ctx.bezierCurveTo(34, 20, -14, 30, -44, -2); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = M.sky2; ctx.lineWidth = 3.4;
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(38 - k * 13, -16 + k * 6); ctx.bezierCurveTo(14 - k * 9, -4 + k * 6, -10 - k * 4, 2 + k * 4, -34 + k * 8, 6 + k * 3); ctx.stroke(); }
  ctx.restore();
  // 颈（S 形：墨边 + 黄填）
  const nk = K.quadPts({ x: p.neckA.x - 2, y: p.neckA.y + 4 }, { x: p.neckA.x + 28, y: p.neckA.y - 44 }, { x: p.head.x + 2, y: p.head.y + 54 }, 12);
  ctx.strokeStyle = L; ctx.lineWidth = 31; ctx.beginPath(); nk.forEach((q2, k) => (k ? ctx.lineTo(q2.x, q2.y) : ctx.moveTo(q2.x, q2.y))); ctx.stroke();
  ctx.strokeStyle = '#e6c98a'; ctx.lineWidth = 24; ctx.beginPath(); nk.forEach((q2, k) => (k ? ctx.lineTo(q2.x, q2.y) : ctx.moveTo(q2.x, q2.y))); ctx.stroke();
  // 头
  ctx.fillStyle = '#e6c98a'; ctx.strokeStyle = L; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(p.head.x, p.head.y, 23, 0, TAU); ctx.fill(); ctx.stroke();
  // 冠羽（红橙三撇）
  ctx.strokeStyle = M.sky1; ctx.lineWidth = 5;
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(p.head.x - 10 + k * 3, p.head.y - 16 + k * 4); ctx.quadraticCurveTo(p.head.x - 30, p.head.y - 34 + k * 5, p.head.x - 46, p.head.y - 22 + k * 8); ctx.stroke(); }
  // 喉囊（朱红）+ 喙（橙黄）
  ctx.fillStyle = M.sky1; ctx.strokeStyle = L; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(p.head.x + 12, p.head.y + 5); ctx.lineTo(p.billTipL.x, p.billTipL.y); ctx.quadraticCurveTo(p.pouchBottom.x, p.pouchBottom.y + 14, p.head.x + 2, p.head.y + 20); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = M.sky3; ctx.strokeStyle = L;
  ctx.beginPath(); ctx.moveTo(p.head.x + 10, p.head.y - 8); ctx.lineTo(p.billTipU.x, p.billTipU.y); ctx.lineTo(p.billTipL.x - 2, p.billTipL.y - 5); ctx.lineTo(p.head.x + 11, p.head.y + 3); ctx.closePath(); ctx.fill(); ctx.stroke();
  // 眼（大而圆，被吓到的样子）
  ctx.fillStyle = '#f6efd6'; ctx.beginPath(); ctx.arc(p.eye.x + 2, p.eye.y, 8 + 1.5 * calm, 0, TAU); ctx.fill(); ctx.strokeStyle = L; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.fillStyle = L; ctx.beginPath(); ctx.arc(p.eye.x + 3, p.eye.y + 1, 3.4, 0, TAU); ctx.fill();
  // 翅扶把
  ctx.strokeStyle = L; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(p.shoulder.x, p.shoulder.y); ctx.quadraticCurveTo(p.elbow.x, p.elbow.y + 8, p.grip.x, p.grip.y); ctx.stroke();
  ctx.strokeStyle = '#e6c98a'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(p.shoulder.x, p.shoulder.y); ctx.quadraticCurveTo(p.elbow.x, p.elbow.y + 8, p.grip.x, p.grip.y); ctx.stroke();
  ctx.fillStyle = M.sky1; ctx.beginPath(); ctx.arc(p.grip.x + 2, p.grip.y, 6, 0, TAU); ctx.fill();
  ctx.restore();
}

export function draw(ctx, local, global) {
  ctx.drawImage(base(), 0, 0);

  const p = pose(global);
  const rx = 300 + 250 * (local / 6), ry = 700;

  // 回头 + 变脸：turned -1→1（2.0–2.5），calm 0→1（2.3–3.2），3.6 后恢复一点惊讶
  const turn = K.sstep(K.clamp((local - 1.95) / 0.5));             // 0 背对 → 1 回头
  const calm = K.sstep(K.clamp((local - 2.25) / 0.7)) * (1 - 0.0 * local); // 变正常
  const back = K.sstep(K.clamp((local - 4.4) / 0.8));               // 末段转回
  const turned = -1 + 2 * (turn * (1 - back));
  const calmV = calm * (1 - 0.75 * back);

  // 尖叫者（站桥上，x 随回头不动）
  const sx = 660, sy = 700;
  ctx.fillStyle = 'rgba(30,18,8,0.28)'; ctx.beginPath(); ctx.ellipse(sx, sy + 2, 60, 8, 0, 0, TAU); ctx.fill();
  screamer(ctx, sx, sy, 0.92, turned, calmV);

  // 尖叫线（calm 高时消散，出现两道惊吓线）
  ctx.save(); ctx.strokeStyle = 'rgba(30,18,8,0.72)'; ctx.lineCap = 'round';
  for (let k = 0; k < 3; k++) {
    ctx.globalAlpha = (1 - calmV) * 0.8;
    ctx.lineWidth = 3.4 - k * 0.6;
    ctx.beginPath(); ctx.ellipse(sx + 2, sy - 160, 56 + k * 18, 88 + k * 26, 0.1, -0.5, 0.7); ctx.stroke();
  }
  // 被吓一跳的「！？」
  ctx.globalAlpha = 1;
  if (calmV > 0.5) {
    K.text(ctx, '！', sx - 108, sy - 236, { size: 64, fam: K.F.song, weight: 700, color: M.sky1, align: 'center' });
    K.text(ctx, '？', sx - 60, sy - 256, { size: 44, fam: K.F.song, weight: 700, color: M.sky2, align: 'center' });
  }
  ctx.restore();

  // 骑手
  ctx.save(); ctx.translate(rx, ry); ctx.scale(0.76, 0.76); ctx.translate(-500, -700);
  munchRider(ctx, p, global, calmV);
  ctx.restore();

  // 桥面木色反光
  ctx.save(); ctx.globalAlpha = 0.05 + 0.03 * K.noise2(local * 1.8, 2.4); ctx.fillStyle = '#ffd27a'; ctx.fillRect(0, 300, 1000, 500); ctx.restore();
  K.vignette(ctx, 1000, 1000, 0.30, '16,10,8');
}

export const roadTint = 'rgba(150,110,70,0.9)';
