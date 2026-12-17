// 03 汉画像石拓片（约100）：黑底白线的拓片质感，车马出行队列里混进一辆鹈鹕自行车（队尾）。
// 梗（第 2 小节）：队伍照旧走，队尾的鹈鹕车按节拍踏得飞快，拓工在旁看着不敢问（榜题「鹈鹕」）。
// 画法：石面墨拓——白线勾轮廓 + 白线刻细节，底黑带纸纹/折痕/剥落；菱形纹边框、云气、双阙。
import * as K from '../kit/index.js';
import { pose, TAU } from '../rig/pelican.js';

const WH = '#ece5d4', WH2 = 'rgba(236,229,212,0.82)', WH3 = 'rgba(236,229,212,0.5)';

function diamond(ctx, x, y, w, h, col = WH2, lw = 3) {
  ctx.strokeStyle = col; ctx.lineWidth = lw;
  ctx.beginPath(); ctx.moveTo(x, y - h / 2); ctx.lineTo(x + w / 2, y); ctx.lineTo(x, y + h / 2); ctx.lineTo(x - w / 2, y); ctx.closePath(); ctx.stroke();
}

// 云气纹（白线，蜿蜒带回卷）
function cloudQi(ctx, x, y, s, col = WH2, lw = 3.4) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s % 2 ? s : s * 0.72);
  ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-80, 6); ctx.bezierCurveTo(-58, -26, -30, 22, -6, -6); ctx.bezierCurveTo(14, -30, 24, 6, 12, 16);
  ctx.bezierCurveTo(2, 24, -8, 18, -4, 8);
  ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-6, -6); ctx.bezierCurveTo(20, -34, 52, -16, 44, 8); ctx.bezierCurveTo(38, 24, 22, 22, 22, 10);
  ctx.stroke();
  ctx.beginPath(); ctx.moveTo(44, 8); ctx.bezierCurveTo(62, 22, 84, 6, 78, -10); ctx.stroke();
  ctx.restore();
}

// 双阙（门楼剪影，白线）
function que(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = WH2; ctx.lineWidth = 3.4; ctx.lineJoin = 'miter';
  for (const dx of [0, 78]) {
    ctx.beginPath(); ctx.moveTo(dx, 0); ctx.lineTo(dx, -128); ctx.lineTo(dx + 46, -128); ctx.lineTo(dx + 46, 0); ctx.stroke();
    // 檐（两层）
    ctx.beginPath(); ctx.moveTo(dx - 12, -128); ctx.lineTo(dx + 58, -128); ctx.lineTo(dx + 48, -142); ctx.lineTo(dx - 2, -142); ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(dx - 6, -158); ctx.lineTo(dx + 52, -158); ctx.lineTo(dx + 40, -172); ctx.lineTo(dx + 6, -172); ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(dx + 4, -142); ctx.lineTo(dx + 4, -158); ctx.moveTo(dx + 40, -142); ctx.lineTo(dx + 40, -158); ctx.stroke();
    // 柱间刻线
    ctx.lineWidth = 1.8;
    for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(dx + k * 11, -118); ctx.lineTo(dx + k * 11, -10); ctx.stroke(); }
    ctx.lineWidth = 3.4;
  }
  // 连廊
  ctx.beginPath(); ctx.moveTo(46, -70); ctx.lineTo(78, -70); ctx.moveTo(46, -56); ctx.lineTo(78, -56); ctx.stroke();
  ctx.restore();
}

// 马（汉画像石式：胸圆、颈曲、细腿、小头、长尾）
function horse(ctx, gx, gy, s, { gallop = 0, flip = 1 } = {}) {
  ctx.save(); ctx.translate(gx, gy); ctx.scale(s * flip, s);
  ctx.strokeStyle = WH; ctx.lineWidth = 4.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const g = gallop;   // -1..1 摆动
  // 躯干（胸—背—尻—腹）
  ctx.beginPath();
  ctx.moveTo(70, -138);
  ctx.bezierCurveTo(96, -146, 108, -116, 104, -96);
  ctx.bezierCurveTo(100, -78, 88, -70, 70, -70);
  ctx.bezierCurveTo(40, -66, 6, -74, -24, -70);
  ctx.bezierCurveTo(-56, -66, -88, -80, -92, -106);
  ctx.bezierCurveTo(-96, -134, -76, -152, -46, -148);
  ctx.bezierCurveTo(-16, -144, 10, -136, 28, -132);
  ctx.lineTo(44, -140); ctx.closePath(); ctx.stroke();
  // 肩 / 臀弧线
  ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(64, -132); ctx.quadraticCurveTo(86, -112, 78, -84); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-40, -146); ctx.quadraticCurveTo(-62, -120, -50, -92); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-14, -74); ctx.quadraticCurveTo(-8, -104, -24, -130); ctx.stroke();
  // 颈（曲颈）
  ctx.lineWidth = 4.4;
  ctx.beginPath(); ctx.moveTo(88, -142); ctx.bezierCurveTo(112, -168, 122, -196, 118, -216); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(74, -150); ctx.bezierCurveTo(96, -184, 100, -206, 108, -224); ctx.stroke();
  // 头（小、长脸、口）
  ctx.beginPath(); ctx.moveTo(112, -222); ctx.bezierCurveTo(126, -232, 146, -222, 156, -206); ctx.lineTo(160, -198); ctx.bezierCurveTo(152, -190, 140, -188, 130, -192); ctx.bezierCurveTo(118, -196, 110, -208, 112, -222); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(158, -200); ctx.lineTo(162, -192); ctx.stroke();
  // 耳
  ctx.beginPath(); ctx.moveTo(114, -226); ctx.lineTo(112, -244); ctx.lineTo(126, -230); ctx.stroke();
  // 眼 + 鼻孔
  ctx.beginPath(); ctx.arc(134, -210, 3.6, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.arc(154, -198, 1.8, 0, TAU); ctx.fillStyle = WH; ctx.fill();
  // 鬃（锯齿）
  ctx.lineWidth = 3.2; ctx.beginPath();
  for (let k = 0; k < 7; k++) { const u = k / 6, px = 90 + u * 26, py = -150 - u * 66; ctx.moveTo(px, py); ctx.lineTo(px - 9 - k * 2, py + 5 + k); }
  ctx.stroke();
  // 尾（飘带状三股）
  ctx.lineWidth = 4;
  for (let k = 0; k < 3; k++) {
    ctx.beginPath(); ctx.moveTo(-90, -132 + k * 4);
    ctx.bezierCurveTo(-118, -140 + k * 6, -146, -110 + k * 8 + g * 6, -160 - k * 5, -66 + k * 10 + g * 10);
    ctx.stroke();
  }
  // 四腿（前两腿、后两腿，关节折线）
  ctx.lineWidth = 5;
  const front = [[68, -86, 84, -56, 78 + g * 10, -18, 80 + g * 12, 0], [56, -82, 66, -60, 50 - g * 14, -30, 48 - g * 16, -8]];
  const rear = [[-64, -88, -78, -56, -70 - g * 8, -22, -74 - g * 10, 0], [-52, -84, -58, -58, -44 + g * 12, -26, -40 + g * 14, -10]];
  for (const L of [...front, ...rear]) {
    ctx.beginPath(); ctx.moveTo(L[0], L[1]); ctx.lineTo(L[2], L[3]); ctx.lineTo(L[4], L[5]); ctx.lineTo(L[6], L[7]); ctx.stroke();
    ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(L[6] - 7, L[7] + 1); ctx.lineTo(L[6] + 7, L[7] + 1); ctx.stroke(); ctx.lineWidth = 5;
  }
  // 鞯 / 络头（挽具）
  ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(58, -146); ctx.quadraticCurveTo(86, -160, 106, -214); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(118, -206); ctx.lineTo(150, -210); ctx.stroke();
  ctx.restore();
}

// 轺车（一马驾轩车：大轮多辐 + 舆 + 盖）
function chariot(ctx, gx, gy, s, { roll = 0 } = {}) {
  ctx.save(); ctx.translate(gx, gy); ctx.scale(s, s);
  const wr = 50, wy = -wr;
  ctx.strokeStyle = WH; ctx.lineWidth = 4.6; ctx.lineCap = 'round';
  // 轮：双圈 + 16 辐 + 毂
  ctx.beginPath(); ctx.arc(0, wy, wr, 0, TAU); ctx.stroke();
  ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(0, wy, wr - 7, 0, TAU); ctx.stroke();
  ctx.lineWidth = 2;
  for (let k = 0; k < 16; k++) { const a = roll + k * TAU / 16; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 8, wy + Math.sin(a) * 8); ctx.lineTo(Math.cos(a) * (wr - 8), wy + Math.sin(a) * (wr - 8)); ctx.stroke(); }
  ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, wy, 9, 0, TAU); ctx.stroke();
  // 舆（车厢）：底板 + 左右侧板 + 轼
  ctx.lineWidth = 4.4;
  ctx.beginPath(); ctx.moveTo(-46, wy - 44); ctx.lineTo(48, wy - 44); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-42, wy - 44); ctx.lineTo(-38, wy - 104); ctx.lineTo(42, wy - 104); ctx.lineTo(46, wy - 44); ctx.stroke();
  // 侧板格纹
  ctx.lineWidth = 1.8;
  for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(-36 + k * 19, wy - 46); ctx.lineTo(-33 + k * 19, wy - 102); ctx.stroke(); }
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(-40, wy - 60 - k * 18); ctx.lineTo(44, wy - 60 - k * 18); ctx.stroke(); }
  // 轼（车前横木，弧形）
  ctx.lineWidth = 4.2; ctx.beginPath(); ctx.moveTo(44, wy - 104); ctx.quadraticCurveTo(66, wy - 96, 62, wy - 72); ctx.stroke();
  // 辀（辕）+ 衡 + 軶
  ctx.lineWidth = 4.6; ctx.beginPath(); ctx.moveTo(44, wy - 40); ctx.bezierCurveTo(100, wy - 34, 150, wy - 52, 196, wy - 78); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(40, wy - 30); ctx.bezierCurveTo(100, wy - 24, 152, wy - 42, 198, wy - 68); ctx.stroke();
  ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(196, wy - 96); ctx.lineTo(206, wy - 52); ctx.stroke();
  // 盖（伞）：柱 + 弓 + 盖面 + 缨
  ctx.lineWidth = 4.2; ctx.beginPath(); ctx.moveTo(-6, wy - 104); ctx.lineTo(-14, wy - 176); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-78, wy - 168); ctx.quadraticCurveTo(-14, wy - 196, 50, wy - 168); ctx.stroke();
  ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(-78, wy - 168); ctx.quadraticCurveTo(-14, wy - 186, 50, wy - 168); ctx.stroke();
  ctx.lineWidth = 2;
  for (let k = 0; k < 7; k++) { const u = k / 6; const px = -78 + u * 128, py = wy - 168 - Math.sin(u * Math.PI) * 16; ctx.beginPath(); ctx.moveTo(-14, wy - 176); ctx.lineTo(px, py); ctx.stroke(); }
  // 盖后垂缨
  ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(48, wy - 166); ctx.quadraticCurveTo(60, wy - 140, 54, wy - 116); ctx.stroke();
  // 舆中乘者（侧身拱手）
  ctx.lineWidth = 4.2; ctx.strokeStyle = WH;
  ctx.beginPath(); ctx.moveTo(-6, wy - 100); ctx.lineTo(-8, wy - 150); ctx.quadraticCurveTo(2, wy - 168, 16, wy - 158); ctx.lineTo(18, wy - 100); ctx.stroke();   // 身 + 袖
  ctx.beginPath(); ctx.arc(6, wy - 176, 15, 0, TAU); ctx.stroke();     // 头
  ctx.beginPath(); ctx.moveTo(-6, wy - 182); ctx.lineTo(16, wy - 190); ctx.lineTo(20, wy - 172); ctx.stroke();  // 进贤冠
  ctx.beginPath(); ctx.moveTo(-16, wy - 120); ctx.quadraticCurveTo(4, wy - 118, 20, wy - 126); ctx.stroke();   // 拱手
  ctx.restore();
}

// 从骑（马背上一人，持戟）
function riderHan(ctx, gx, gy, s, k) {
  ctx.save(); ctx.translate(gx, gy); ctx.scale(s, s);
  horse(ctx, 0, 0, 1, { gallop: Math.sin(k * 1.7) * 0.8 });
  ctx.strokeStyle = WH; ctx.lineWidth = 4.2; ctx.lineCap = 'round';
  // 骑者
  ctx.beginPath(); ctx.moveTo(-16, -150); ctx.lineTo(-14, -196); ctx.quadraticCurveTo(-2, -212, 12, -200); ctx.lineTo(12, -150); ctx.stroke();
  ctx.beginPath(); ctx.arc(4, -220, 14, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-8, -228); ctx.lineTo(14, -234); ctx.lineTo(18, -216); ctx.stroke();
  // 持戟
  ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(26, -252); ctx.lineTo(34, -120); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(26, -252); ctx.lineTo(44, -246); ctx.lineTo(30, -238); ctx.stroke();
  // 腿
  ctx.lineWidth = 4.6; ctx.beginPath(); ctx.moveTo(-10, -156); ctx.lineTo(14, -128); ctx.lineTo(10, -96); ctx.stroke();
  ctx.restore();
}

// ---------- 石面底（黑拓 + 纸纹 + 折痕 + 边框纹） ----------
function stone() {
  return K.layer('s03-stone', 1000, 1000, (g) => {
    g.fillStyle = '#12100e'; g.fillRect(0, 0, 1000, 1000);
    const rnd = K.mulberry32(53);
    // 墨色不匀（大块深浅）
    for (let i = 0; i < 30; i++) {
      const x = rnd() * 1000, y = rnd() * 1000, r = 90 + rnd() * 240;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      const c = rnd() < 0.5 ? '50,44,36' : '4,4,4';
      gr.addColorStop(0, `rgba(${c},${0.25 + rnd() * 0.3})`); gr.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    // 细白点（纸纹吃不到墨）
    for (let i = 0; i < 9000; i++) {
      const x = rnd() * 1000, y = rnd() * 1000;
      g.fillStyle = `rgba(236,229,212,${0.05 + rnd() * 0.16})`;
      g.fillRect(x, y, 0.8 + rnd() * 1.6, 0.8 + rnd() * 1.6);
    }
    // 大块剥落（露出纸色）
    for (let i = 0; i < 14; i++) {
      const x = rnd() * 1000, y = rnd() * 1000, w = 8 + rnd() * 40, h = 5 + rnd() * 22;
      g.fillStyle = `rgba(226,214,190,${0.25 + rnd() * 0.45})`;
      g.beginPath(); g.ellipse(x, y, w, h, rnd() * 3, 0, TAU); g.fill();
    }
    // 折痕（拓片贴纸的折线）：横竖各两条淡亮线
    for (const yy of [332, 668]) {
      g.strokeStyle = 'rgba(240,232,214,0.16)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(0, yy); g.lineTo(1000, yy); g.stroke();
      g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(0, yy + 3); g.lineTo(1000, yy + 3); g.stroke();
    }
    g.strokeStyle = 'rgba(240,232,214,0.12)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(500, 0); g.lineTo(500, 1000); g.stroke();

    // —— 边框：菱形 + 直线 ——
    const bandY0 = 36, bandH = 58;
    g.strokeStyle = WH2; g.lineWidth = 3.4;
    for (const y of [bandY0, bandY0 + bandH, 720, 720 + 46]) { g.beginPath(); g.moveTo(30, y); g.lineTo(970, y); g.stroke(); }
    const band = (y, h, step, size) => { for (let x = 54; x < 966; x += step) diamond(g, x, y + h / 2, size, h * 0.72, WH3, 2.6); };
    band(bandY0, bandH, 44, 34);
    band(720, 46, 40, 28);
    // 左右竖条
    for (const x of [30, 970]) { g.beginPath(); g.moveTo(x, 36); g.lineTo(x, 766); g.stroke(); }
    g.beginPath(); g.moveTo(66, 94); g.lineTo(66, 720); g.moveTo(934, 94); g.lineTo(934, 720); g.stroke();
    // 竖条菱形
    for (let y = 116; y < 716; y += 46) { diamond(g, 48, y, 26, 34, WH3, 2.4); diamond(g, 952, y, 26, 34, WH3, 2.4); }

    // —— 上栏云气 + 飞鸟 ——
    cloudQi(g, 190, 150, 1.15); cloudQi(g, 470, 168, 0.85); cloudQi(g, 760, 148, 1.1);
    // 飞鸟二只
    for (const [bx, by, bs] of [[330, 130, 1], [640, 118, 0.8]]) {
      g.strokeStyle = WH2; g.lineWidth = 3;
      g.beginPath(); g.moveTo(bx - 22 * bs, by); g.quadraticCurveTo(bx - 8 * bs, by - 16 * bs, bx, by - 2 * bs); g.quadraticCurveTo(bx + 10 * bs, by - 16 * bs, bx + 26 * bs, by + 2 * bs); g.stroke();
      g.beginPath(); g.moveTo(bx - 2, by + 2); g.lineTo(bx + 4, by + 12); g.stroke();
    }
    // 双阙（左上）
    que(g, 92, 470, 0.9);
    // 地面线（白带）
    g.fillStyle = 'rgba(236,229,212,0.9)'; g.fillRect(66, 700, 868, 5);
  });
}

// ---------- 拓片骑手（黑底白线：轮廓 + 刻线） ----------
function rubbingRider(ctx, p) {
  const L = WH;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // 轮：圈 + 辐
  for (const w of [p.rear, p.front]) {
    ctx.strokeStyle = L; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(w.x, w.y, w.r, 0, TAU); ctx.stroke();
    ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(w.x, w.y, w.r - 8, 0, TAU); ctx.stroke();
    ctx.lineWidth = 1.8;
    for (let k = 0; k < 12; k++) { const a = w.a + k * TAU / 12; ctx.beginPath(); ctx.moveTo(w.x + Math.cos(a) * 7, w.y + Math.sin(a) * 7); ctx.lineTo(w.x + Math.cos(a) * (w.r - 9), w.y + Math.sin(a) * (w.r - 9)); ctx.stroke(); }
    ctx.lineWidth = 3.6; ctx.beginPath(); ctx.arc(w.x, w.y, 8, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.arc(w.x, w.y, 2.6, 0, TAU); ctx.fillStyle = L; ctx.fill();
  }
  // 车架（双线刻出木条）
  ctx.strokeStyle = L; ctx.lineWidth = 8;
  for (const [a, b] of p.frame) { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(18,16,14,0.95)'; ctx.lineWidth = 3.4;
  for (const [a, b] of p.frame) { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
  // 曲柄
  ctx.strokeStyle = L; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(p.pedalL.x, p.pedalL.y); ctx.lineTo(p.bb.x, p.bb.y); ctx.lineTo(p.pedalR.x, p.pedalR.y); ctx.stroke();
  // 腿
  ctx.lineWidth = 11; ctx.strokeStyle = L;
  for (const lg of [p.thighL, p.thighR]) { ctx.beginPath(); ctx.moveTo(lg[0].x, lg[0].y); ctx.lineTo(lg[1].x, lg[1].y); ctx.lineTo(lg[2].x, lg[2].y); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(18,16,14,0.95)'; ctx.lineWidth = 5;
  for (const lg of [p.thighL, p.thighR]) { ctx.beginPath(); ctx.moveTo(lg[0].x, lg[0].y); ctx.lineTo(lg[1].x, lg[1].y); ctx.lineTo(lg[2].x, lg[2].y); ctx.stroke(); }
  // 脚（蹼）
  ctx.strokeStyle = L; ctx.lineWidth = 4;
  for (const pe of [p.pedalL, p.pedalR]) { ctx.beginPath(); ctx.moveTo(pe.x - 7, pe.y + 2); ctx.lineTo(pe.x + 15, pe.y + 1); ctx.stroke(); }
  // 尾羽
  ctx.lineWidth = 4.6;
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(352, 420 + k * 10); ctx.lineTo(288 - k * 5, 404 + k * 16); ctx.lineTo(298, 422 + k * 16); ctx.lineTo(354, 436 + k * 10); ctx.closePath(); ctx.stroke(); }
  // 身
  ctx.lineWidth = 5.4; ctx.beginPath(); ctx.ellipse(398, 434, 64, 43, -0.2, 0, TAU); ctx.stroke();
  // 翼（折翼：轮廓 + 羽行，随体旋转）
  ctx.save(); ctx.translate(398, 434); ctx.rotate(-0.2);
  ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-46, -4); ctx.bezierCurveTo(-18, -36, 30, -34, 50, -4); ctx.bezierCurveTo(34, 22, -14, 30, -46, -4); ctx.closePath(); ctx.stroke();
  ctx.lineWidth = 2.2;
  for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(34 - k * 13, -18 + k * 3); ctx.quadraticCurveTo(4 - k * 8, 4 + k * 4, -40 + k * 9, 10 + k * 4); ctx.stroke(); }
  // 翼尖（黑羽刻线：三道斜线）
  ctx.lineWidth = 2.2; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(40 + k * 3, -10 + k * 6); ctx.lineTo(28 + k * 3, 4 + k * 6); ctx.stroke(); }
  ctx.restore();
  // 颈（双线）
  ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(p.neckA.x, p.neckA.y); ctx.quadraticCurveTo(p.neckA.x + 34, p.neckA.y - 56, p.head.x - 4, p.head.y + 14); ctx.stroke();
  ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(p.neckA.x + 12, p.neckA.y + 6); ctx.quadraticCurveTo(p.neckA.x + 46, p.neckA.y - 44, p.head.x + 6, p.head.y + 22); ctx.stroke();
  // 头
  ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(p.head.x, p.head.y, 19, 0, TAU); ctx.stroke();
  // 冠羽
  ctx.lineWidth = 3.6;
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(p.head.x - 14, p.head.y - 10 + k * 4); ctx.lineTo(p.head.x - 32, p.head.y - 4 + k * 7); ctx.stroke(); }
  // 喙 + 喉囊
  ctx.lineWidth = 4.4; ctx.beginPath(); ctx.moveTo(p.head.x + 12, p.head.y - 5); ctx.lineTo(p.billTipU.x, p.billTipU.y); ctx.lineTo(p.billTipL.x, p.billTipL.y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(p.head.x + 14, p.head.y + 6); ctx.lineTo(p.billTipL.x, p.billTipL.y); ctx.quadraticCurveTo(p.pouchBottom.x, p.pouchBottom.y + 12, p.head.x + 2, p.head.y + 19); ctx.stroke();
  ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p.head.x + 30, p.head.y + 14); ctx.quadraticCurveTo(p.pouchBottom.x - 8, p.pouchBottom.y + 4, p.billTipL.x - 12, p.billTipL.y - 2); ctx.stroke();
  // 眼
  ctx.fillStyle = L; ctx.beginPath(); ctx.arc(p.eye.x, p.eye.y, 4.2, 0, TAU); ctx.fill();
  ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p.eye.x, p.eye.y, 8.4, 0.2, 2.6); ctx.stroke();
  // 翅扶把
  ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(p.shoulder.x, p.shoulder.y); ctx.quadraticCurveTo(p.elbow.x, p.elbow.y, p.grip.x, p.grip.y); ctx.stroke();
  ctx.strokeStyle = 'rgba(18,16,14,0.95)'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(p.shoulder.x, p.shoulder.y); ctx.quadraticCurveTo(p.elbow.x, p.elbow.y, p.grip.x, p.grip.y); ctx.stroke();
  ctx.restore();
}

export function draw(ctx, local, global) {
  ctx.drawImage(stone(), 0, 0);

  // 队伍缓行：整体右移
  const adv = -140 + 40 * (local / 6);
  // 梗（第 2 小节）：鹈鹕车踩得飞快（踏板相位加速），队伍照旧
  const fast = K.window01(local, 2.0, 4.3, 0.3, 0.35);
  const pt = global + 0.32 * fast * Math.sin(local * 3.4);   // 小幅度相位抖动 = 急踩
  const p = pose(pt);

  ctx.save(); ctx.translate(adv, 0);
  // 远景：飞鸟云气已刻在石面；队伍：
  // 步卒（持戟，随行）
  ctx.save(); ctx.translate(190, 700); ctx.scale(0.84, 0.84);
  ctx.strokeStyle = WH2; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -140); ctx.lineTo(2, -196); ctx.quadraticCurveTo(10, -210, 20, -200); ctx.lineTo(18, -140); ctx.stroke();  // 身
  ctx.beginPath(); ctx.arc(8, -216, 13, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(26, -248); ctx.lineTo(34, -40); ctx.stroke();     // 戟
  ctx.beginPath(); ctx.moveTo(26, -248); ctx.lineTo(44, -242); ctx.lineTo(30, -234); ctx.stroke();
  ctx.lineWidth = 4.6; ctx.beginPath(); ctx.moveTo(-6, -138); ctx.lineTo(-16, -70); ctx.lineTo(-10, -6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, -138); ctx.lineTo(22, -78); ctx.lineTo(18, -6); ctx.stroke();
  ctx.restore();
  // 前导从骑
  riderHan(ctx, 318, 700, 0.76, local);
  // 轺车 + 马
  horse(ctx, 640, 700, 0.94, { gallop: Math.sin(local * 2.6) * 0.6 });
  // 车（挂在马后：舆在前、轮在 x 380）
  chariot(ctx, 452, 700, 0.94, { roll: local * 2.4 });
  // —— 队尾：鹈鹕自行车 ——
  ctx.save(); ctx.translate(892, 700); ctx.scale(0.7, 0.7); ctx.translate(-500, -700);
  rubbingRider(ctx, p);
  ctx.restore();
  // 榜题（白字，汉隶风）
  K.text(ctx, '鹈 鹕', 870, 368, { size: 30, fam: K.F.song, weight: 700, color: 'rgba(236,229,212,0.9)', align: 'center', ls: 3 });
  K.text(ctx, '轺 车', 408, 350, { size: 26, fam: K.F.song, weight: 700, color: 'rgba(236,229,212,0.75)', align: 'center', ls: 3 });
  ctx.restore();

  // 拓工（梗：在右边看着，手里拿着拓包，不敢问）——站位固定在画面右下
  ctx.save(); ctx.translate(912, 700); ctx.scale(0.72, 0.72);
  ctx.strokeStyle = 'rgba(236,229,212,0.92)'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -132); ctx.lineTo(-2, -186); ctx.quadraticCurveTo(8, -200, 18, -188); ctx.lineTo(16, -132); ctx.stroke();
  ctx.beginPath(); ctx.arc(6, -204, 13, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-6, -210); ctx.lineTo(16, -216); ctx.lineTo(20, -200); ctx.stroke();    // 帻
  ctx.lineWidth = 4.6; ctx.beginPath(); ctx.moveTo(-4, -130); ctx.lineTo(-16, -60); ctx.lineTo(-12, -2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12, -130); ctx.lineTo(22, -66); ctx.lineTo(18, -2); ctx.stroke();
  // 手臂 + 拓包
  ctx.lineWidth = 4.2; ctx.beginPath(); ctx.moveTo(14, -176); ctx.lineTo(48, -150); ctx.stroke();
  ctx.beginPath(); ctx.arc(56, -142, 15, 0, TAU); ctx.fillStyle = 'rgba(236,229,212,0.85)'; ctx.fill();
  ctx.restore();

  // 墨色不均 + 暗角（拓片边缘更黑）
  const vg = ctx.createRadialGradient(500, 470, 260, 500, 500, 720);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.5)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, 1000, 1000);
}

export const roadTint = 'rgba(70,66,60,0.9)';
