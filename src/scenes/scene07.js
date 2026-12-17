// 07 玛雅抄本（约1200）：折页书的一页，旁边用玛雅点横数字记录踏板圈数（一圈添一笔：点是一，横是五）。
// 画法：树皮纸 + 红框线 + 黑/红/玛雅蓝平涂 + 粗墨线；折页竖缝、字形方框、阶形回纹地脚。
import * as K from '../kit/index.js';
import { pose, TAU } from '../rig/pelican.js';

const BK = '#1a1410', RD = '#9e3a27', BL = '#2c7088', YL = '#c99733', PG = '#e6d7b2';

// 玛雅字形（自创字形：圆角方框 + 内纹）
function mGlyph(g, x, y, s, v, col = BK, bg = PG) {
  g.save(); g.translate(x, y);
  g.fillStyle = bg; g.strokeStyle = col; g.lineWidth = Math.max(2, s * 0.09);
  K.rr(g, -s / 2, -s / 2, s, s, s * 0.22); g.fill(); g.stroke();
  g.lineWidth = Math.max(1.6, s * 0.075); g.lineCap = 'round';
  const u = s * 0.5;
  switch (v % 8) {
    case 0: // 鹈鹕头（长喙 + 喉囊）
      g.beginPath(); g.arc(-0.28 * u, -0.2 * u, 0.24 * u, 0, TAU); g.fill(); g.fillStyle = col;
      g.beginPath(); g.moveTo(-0.06 * u, -0.2 * u); g.lineTo(0.62 * u, -0.02 * u); g.lineTo(-0.02 * u, 0.16 * u); g.closePath(); g.fill();
      g.fillStyle = bg; g.beginPath(); g.arc(-0.28 * u, -0.24 * u, 0.09 * u, 0, TAU); g.fill();
      g.beginPath(); g.moveTo(0.1 * u, 0.2 * u); g.quadraticCurveTo(0.4 * u, 0.5 * u, 0.0 * u, 0.38 * u); g.stroke(); break;
    case 1: // 车轮
      g.beginPath(); g.arc(0, 0, 0.4 * u, 0, TAU); g.stroke();
      g.beginPath(); g.arc(0, 0, 0.08 * u, 0, TAU); g.fillStyle = col; g.fill();
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.2; g.beginPath(); g.moveTo(Math.cos(a) * 0.1 * u, Math.sin(a) * 0.1 * u); g.lineTo(Math.cos(a) * 0.38 * u, Math.sin(a) * 0.38 * u); g.stroke(); } break;
    case 2: // 螺旋
      g.beginPath(); for (let a = 0; a < 5.6; a += 0.2) { const r = 0.06 * u + a * 0.075 * u; const px = Math.cos(a) * r, py = Math.sin(a) * r; a ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); break;
    case 3: // 阶形回纹
      g.beginPath(); g.moveTo(-0.45 * u, 0.35 * u); g.lineTo(-0.45 * u, -0.4 * u); g.lineTo(0.15 * u, -0.4 * u); g.lineTo(0.15 * u, 0.05 * u); g.lineTo(-0.18 * u, 0.05 * u); g.lineTo(-0.18 * u, 0.35 * u); g.closePath(); g.stroke(); break;
    case 4: // 玉米（三瓣）
      g.beginPath(); g.moveTo(0, -0.45 * u); g.quadraticCurveTo(0.3 * u, -0.1 * u, 0, 0.36 * u); g.quadraticCurveTo(-0.3 * u, -0.1 * u, 0, -0.45 * u); g.fillStyle = col; g.fill();
      g.strokeStyle = bg; g.lineWidth = Math.max(1.2, s * 0.05); g.beginPath(); g.moveTo(0, -0.3 * u); g.lineTo(0, 0.2 * u); g.stroke(); break;
    case 5: // 太阳 / 獠牙
      g.beginPath(); g.arc(0, 0, 0.34 * u, 0, TAU); g.stroke();
      g.beginPath(); g.arc(0, 0, 0.1 * u, 0, TAU); g.fillStyle = col; g.fill();
      for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + 0.72; g.beginPath(); g.moveTo(Math.cos(a) * 0.22 * u, Math.sin(a) * 0.22 * u); g.lineTo(Math.cos(a) * 0.42 * u, Math.sin(a) * 0.42 * u); g.stroke(); } break;
    case 6: // 豹眼（重线圈）
      g.beginPath(); g.ellipse(0, 0, 0.42 * u, 0.28 * u, 0, 0, TAU); g.stroke();
      g.beginPath(); g.arc(0, 0, 0.16 * u, 0, TAU); g.fillStyle = col; g.fill();
      g.fillStyle = bg; g.beginPath(); g.arc(0.04 * u, -0.04 * u, 0.05 * u, 0, TAU); g.fill(); break;
    default: // 网格
      for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(k * 0.24 * u, -0.4 * u); g.lineTo(k * 0.24 * u, 0.4 * u); g.stroke(); g.beginPath(); g.moveTo(-0.4 * u, k * 0.24 * u); g.lineTo(0.4 * u, k * 0.24 * u); g.stroke(); } break;
  }
  g.restore();
}

// 玛雅数字：点 = 1，横 = 5
function mNum(g, x, y, n, s, { col = BK, hi = null } = {}) {
  const bars = Math.floor(n / 5), dots = n % 5;
  let yy = y;
  g.save();
  // 横（每个 5）
  for (let b = 0; b < bars; b++) {
    g.fillStyle = col; K.rr(g, x - s * 0.5, yy - s * 0.12, s, s * 0.24, s * 0.12); g.fill();
    if (hi) { g.strokeStyle = hi; g.lineWidth = 3; K.rr(g, x - s * 0.56, yy - s * 0.18, s * 1.12, s * 0.36, s * 0.18); g.stroke(); }
    yy -= s * 0.34;
  }
  // 点（每个 1，排一行）
  for (let d = 0; d < dots; d++) {
    const dx = (d - (dots - 1) / 2) * s * 0.42;
    g.fillStyle = col; g.beginPath(); g.arc(x + dx, yy - s * 0.1, s * 0.16, 0, TAU); g.fill();
    if (hi) { g.strokeStyle = hi; g.lineWidth = 3; g.beginPath(); g.arc(x + dx, yy - s * 0.1, s * 0.23, 0, TAU); g.stroke(); }
  }
  g.restore();
}

// ---------- 折页纸底 ----------
function page() {
  return K.layer('s07-page', 1000, 1000, (g) => {
    // 树皮纸（amatl）
    g.fillStyle = PG; g.fillRect(0, 0, 1000, 1000);
    const rnd = K.mulberry32(117);
    for (let i = 0; i < 30; i++) {
      const x = rnd() * 1000, y = rnd() * 1000, r = 60 + rnd() * 220, gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(190,166,118,${0.06 + rnd() * 0.1})`); gr.addColorStop(1, 'rgba(190,166,118,0)');
      g.fillStyle = gr; g.fillRect(x - r - 0, y - r, r * 2, r * 2);
    }
    // 纸纤维
    g.strokeStyle = 'rgba(150,126,84,0.22)'; g.lineWidth = 1.1;
    for (let i = 0; i < 150; i++) { const x = rnd() * 1000, y = rnd() * 1000, a = rnd() * TAU, L = 8 + rnd() * 26; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
    K.speckle(g, 1000, 1000, { seed: 23, n: 3600, light: 0.07, dark: 0.08, size: 1.8 });

    // 折页竖缝（手风琴折：三道折线 + 折侧阴影 + 微亮边）
    for (const fx of [330, 660]) {
      const sh = g.createLinearGradient(fx - 26, 0, fx + 4, 0);
      sh.addColorStop(0, 'rgba(120,96,58,0)'); sh.addColorStop(1, 'rgba(90,70,40,0.22)');
      g.fillStyle = sh; g.fillRect(fx - 26, 0, 30, 1000);
      g.strokeStyle = 'rgba(70,54,30,0.5)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(fx, 0); g.lineTo(fx, 1000); g.stroke();
      g.strokeStyle = 'rgba(255,246,220,0.5)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(fx + 2.4, 0); g.lineTo(fx + 2.4, 1000); g.stroke();
    }
    // 纸边磨损（上下沿不齐）
    g.fillStyle = 'rgba(120,96,58,0.35)';
    for (let x = 0; x < 1000; x += 24) { g.beginPath(); g.ellipse(x + rnd() * 10, 6 + rnd() * 6, 14, 6, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(x + rnd() * 10, 994 - rnd() * 6, 14, 6, 0, 0, TAU); g.fill(); }

    // —— 红框线（抄本上下红带 + 细红线）——
    g.strokeStyle = RD; g.lineWidth = 7; g.beginPath(); g.moveTo(0, 54); g.lineTo(1000, 54); g.stroke();
    g.lineWidth = 3; g.beginPath(); g.moveTo(0, 66); g.lineTo(1000, 66); g.stroke();
    g.lineWidth = 7; g.beginPath(); g.moveTo(0, 762); g.lineTo(1000, 762); g.stroke();
    g.lineWidth = 3; g.beginPath(); g.moveTo(0, 750); g.lineTo(1000, 750); g.stroke();

    // —— 顶部字形带（跨页一排）——
    const vs = [0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3];
    for (let k = 0; k < 12; k++) {
      const x = 58 + k * 80, y = 150;
      mGlyph(g, x, y, 62, vs[k], k % 4 === 2 ? RD : BK, PG);
      // 字形下的红点（读数点）
      g.fillStyle = RD; g.beginPath(); g.arc(x, y + 40, 4.2, 0, TAU); g.fill();
    }
    // 字形带下细线
    g.strokeStyle = 'rgba(30,22,14,0.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(34, 196); g.lineTo(966, 196); g.stroke();

    // —— 底部地脚：阶形回纹带（红 / 玛雅蓝 / 黄）——
    const sy0 = 700, sh2 = 46;
    for (let x = 0; x < 1000; x += 44) {
      const col = (Math.floor(x / 44) % 3 === 0) ? RD : (Math.floor(x / 44) % 3 === 1 ? BL : YL);
      g.fillStyle = col;
      g.beginPath(); g.moveTo(x, sy0 + sh2); g.lineTo(x, sy0 + 12); g.lineTo(x + 22, sy0 + 12); g.lineTo(x + 22, sy0 + 30); g.lineTo(x + 44, sy0 + 30); g.lineTo(x + 44, sy0 + sh2); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(20,14,10,0.55)'; g.lineWidth = 1.8; g.stroke();
    }
    g.fillStyle = BK; g.fillRect(0, sy0 - 6, 1000, 6); g.fillRect(0, sy0 + sh2, 1000, 5);

    // —— 右侧背景：玉米植株 + 卷云 ——
    // 玉米
    g.save(); g.translate(906, 690);
    g.strokeStyle = BK; g.lineWidth = 4.4; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(4, -70, -2, -140); g.stroke();
    g.fillStyle = 'rgba(70,110,70,0.75)'; g.strokeStyle = BK; g.lineWidth = 2.6;
    for (let k = 0; k < 4; k++) { const yy = -30 - k * 30, dir = k % 2 ? 1 : -1; g.beginPath(); g.moveTo(0, yy); g.quadraticCurveTo(dir * 30, yy - 16, dir * 54, yy - 4); g.quadraticCurveTo(dir * 30, yy + 8, 0, yy + 6); g.closePath(); g.fill(); g.stroke(); }
    g.fillStyle = YL; g.beginPath(); g.ellipse(16, -108, 9, 22, 0.3, 0, TAU); g.fill(); g.stroke();
    g.restore();
    // 中部字形列（两行：抄本正文，填住空白）
    const vs2 = [3, 2, 6, 4, 5, 7], vs3 = [1, 0, 2, 6];
    for (let k = 0; k < 6; k++) {
      const x = 316 + k * 78, y = 262;
      mGlyph(g, x, y, 56, vs2[k], k % 3 === 1 ? BL : BK, PG);
      g.fillStyle = k % 3 === 1 ? BL : RD; g.beginPath(); g.arc(x + 30, y - 30, 3.8, 0, TAU); g.fill();
    }
    for (let k = 0; k < 4; k++) {
      const x = 350 + k * 78, y = 344;
      mGlyph(g, x, y, 46, vs3[k], k === 2 ? RD : BK, PG);
    }
    // 红细线（分栏线）
    g.strokeStyle = 'rgba(158,58,39,0.6)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(280, 232); g.lineTo(280, 420); g.stroke();
    g.beginPath(); g.moveTo(786, 232); g.lineTo(786, 420); g.stroke();
    // 卷云（右中）
    for (const [cx, cy, cs] of [[846, 316, 1.05], [880, 384, 0.8]]) {
      g.save(); g.translate(cx, cy); g.scale(cs, cs); g.strokeStyle = 'rgba(30,22,14,0.7)'; g.lineWidth = 3;
      g.beginPath(); g.arc(0, 0, 15, 0.4, 5.4); g.stroke();
      g.beginPath(); g.arc(-22, 8, 9, 0, 4.4); g.stroke(); g.beginPath(); g.arc(22, 8, 9, 2, 6.2); g.stroke();
      g.restore();
    }
  });
}

// ---------- 玛雅抄本骑手（平涂 + 粗墨线 + 红圈点纹） ----------
function codexRider(ctx, p) {
  const L = BK;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // 车轮（红辋 + 4 辐 + 蓝毂）
  for (const w of [p.rear, p.front]) {
    ctx.strokeStyle = L; ctx.lineWidth = 4.2; ctx.beginPath(); ctx.arc(w.x, w.y, w.r, 0, TAU); ctx.stroke();
    ctx.strokeStyle = RD; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(w.x, w.y, w.r - 7, 0, TAU); ctx.stroke();
    ctx.strokeStyle = L; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(w.x, w.y, w.r - 11, 0, TAU); ctx.stroke();
    ctx.lineWidth = 5;
    for (let k = 0; k < 4; k++) { const a = w.a + k * Math.PI / 2; ctx.beginPath(); ctx.moveTo(w.x + Math.cos(a) * 9, w.y + Math.sin(a) * 9); ctx.lineTo(w.x + Math.cos(a) * (w.r - 12), w.y + Math.sin(a) * (w.r - 12)); ctx.stroke(); }
    ctx.fillStyle = BL; ctx.beginPath(); ctx.arc(w.x, w.y, 10, 0, TAU); ctx.fill(); ctx.strokeStyle = L; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.fillStyle = YL; ctx.beginPath(); ctx.arc(w.x, w.y, 4, 0, TAU); ctx.fill();
  }
  // 车架（黄木 + 墨线）
  ctx.strokeStyle = L; ctx.lineWidth = 14;
  for (const [a, b] of p.frame) { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
  ctx.strokeStyle = YL; ctx.lineWidth = 8;
  for (const [a, b] of p.frame) { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
  // 把
  ctx.strokeStyle = L; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(p.bars.x, p.bars.y); ctx.lineTo(p.grip.x + 6, p.grip.y - 4); ctx.stroke();
  // 曲柄
  ctx.strokeStyle = BL; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(p.pedalL.x, p.pedalL.y); ctx.lineTo(p.bb.x, p.bb.y); ctx.lineTo(p.pedalR.x, p.pedalR.y); ctx.stroke();
  // 腿（黄 + 墨线）
  for (const lg of [p.thighL, p.thighR]) {
    ctx.strokeStyle = L; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(lg[0].x, lg[0].y); ctx.lineTo(lg[1].x, lg[1].y); ctx.lineTo(lg[2].x, lg[2].y); ctx.stroke();
    ctx.strokeStyle = YL; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(lg[0].x, lg[0].y); ctx.lineTo(lg[1].x, lg[1].y); ctx.lineTo(lg[2].x, lg[2].y); ctx.stroke();
  }
  // 脚
  for (const pe of [p.pedalL, p.pedalR]) {
    ctx.fillStyle = RD; ctx.beginPath(); ctx.moveTo(pe.x - 9, pe.y + 1); ctx.lineTo(pe.x + 18, pe.y + 1); ctx.lineTo(pe.x + 20, pe.y + 10); ctx.lineTo(pe.x - 8, pe.y + 10); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = L; ctx.lineWidth = 2.4; ctx.stroke();
  }
  // 尾羽（三片，红 / 蓝 / 黄）
  for (let k = 0; k < 3; k++) {
    ctx.fillStyle = [RD, BL, YL][k];
    ctx.beginPath(); ctx.moveTo(356, 416 + k * 11); ctx.lineTo(282 - k * 5, 400 + k * 18); ctx.lineTo(296, 422 + k * 18); ctx.lineTo(356, 436 + k * 11); ctx.closePath(); ctx.fill(); ctx.strokeStyle = L; ctx.lineWidth = 3; ctx.stroke();
  }
  // 身（奶白 + 红纹带）
  ctx.fillStyle = PG; ctx.beginPath(); ctx.ellipse(398, 434, 64, 43, -0.2, 0, TAU); ctx.fill();
  ctx.strokeStyle = L; ctx.lineWidth = 4.4; ctx.stroke();
  // 身纹（红圈点列，抄本常见）
  ctx.fillStyle = RD;
  for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(370 + k * 16, 452 + k * 1.5, 4.2, 0, TAU); ctx.fill(); }
  // 折翼（玛雅蓝 + 羽阶）
  ctx.save(); ctx.translate(398, 434); ctx.rotate(-0.2);
  ctx.fillStyle = BL; ctx.beginPath(); ctx.moveTo(-46, -4); ctx.bezierCurveTo(-18, -36, 28, -34, 48, -4); ctx.bezierCurveTo(32, 20, -14, 26, -46, -4); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = L; ctx.lineWidth = 3.4; ctx.stroke();
  ctx.fillStyle = RD; ctx.beginPath(); ctx.moveTo(-40, 4); ctx.bezierCurveTo(-14, -10, 14, -10, 34, 4); ctx.bezierCurveTo(14, 16, -14, 18, -40, 4); ctx.closePath(); ctx.fill(); ctx.strokeStyle = L; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.strokeStyle = 'rgba(20,14,10,0.75)'; ctx.lineWidth = 2;
  for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(32 - k * 12, -20 + k * 3); ctx.quadraticCurveTo(2 - k * 8, 0 + k * 4, -38 + k * 8, 6 + k * 4); ctx.stroke(); }
  ctx.restore();
  // 颈（粗 + 墨线 + 红斑）
  const nk = K.quadPts({ x: p.neckA.x - 2, y: p.neckA.y + 4 }, { x: p.neckA.x + 30, y: p.neckA.y - 44 }, { x: p.head.x - 2, y: p.head.y + 14 }, 10);
  ctx.strokeStyle = L; ctx.lineWidth = 34; ctx.beginPath(); nk.forEach((q, k) => (k ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.stroke();
  ctx.strokeStyle = PG; ctx.lineWidth = 26; ctx.beginPath(); nk.forEach((q, k) => (k ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.stroke();
  ctx.fillStyle = RD;
  for (let k = 2; k < 9; k += 2) { const q = nk[k]; ctx.beginPath(); ctx.arc(q.x - 3, q.y, 4, 0, TAU); ctx.fill(); }
  // 头
  ctx.fillStyle = PG; ctx.beginPath(); ctx.arc(p.head.x, p.head.y, 22, 0, TAU); ctx.fill(); ctx.strokeStyle = L; ctx.lineWidth = 4.4; ctx.stroke();
  // 冠羽（红蓝黄三翎）
  for (let k = 0; k < 3; k++) {
    ctx.strokeStyle = [RD, BL, YL][k]; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(p.head.x - 14, p.head.y - 12 + k * 4); ctx.quadraticCurveTo(p.head.x - 30, p.head.y - 24 + k * 5, p.head.x - 44, p.head.y - 14 + k * 8); ctx.stroke();
    ctx.strokeStyle = L; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(p.head.x - 14, p.head.y - 16 + k * 4); ctx.quadraticCurveTo(p.head.x - 30, p.head.y - 28 + k * 5, p.head.x - 44, p.head.y - 18 + k * 8); ctx.stroke();
  }
  // 喉囊（红 + 墨线）+ 喙（黄 + 墨线）
  ctx.fillStyle = RD; ctx.beginPath(); ctx.moveTo(p.head.x + 13, p.head.y + 6); ctx.lineTo(p.billTipL.x, p.billTipL.y); ctx.quadraticCurveTo(p.pouchBottom.x, p.pouchBottom.y + 13, p.head.x + 2, p.head.y + 21); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = L; ctx.lineWidth = 3.4; ctx.stroke();
  ctx.fillStyle = YL; ctx.beginPath(); ctx.moveTo(p.head.x + 11, p.head.y - 7); ctx.lineTo(p.billTipU.x, p.billTipU.y); ctx.lineTo(p.billTipL.x - 2, p.billTipL.y - 4); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = L; ctx.lineWidth = 3.4; ctx.stroke();
  // 眼（重圈 + 点）
  ctx.fillStyle = PG; ctx.beginPath(); ctx.ellipse(p.eye.x + 1, p.eye.y, 11, 9, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = L; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.fillStyle = L; ctx.beginPath(); ctx.arc(p.eye.x + 2, p.eye.y, 5, 0, TAU); ctx.fill();
  // 翅（蓝，扶把）
  const wg = K.quadPts({ x: p.shoulder.x - 2, y: p.shoulder.y }, { x: p.elbow.x + 4, y: p.elbow.y + 2 }, { x: p.grip.x, y: p.grip.y - 2 }, 8);
  ctx.strokeStyle = L; ctx.lineWidth = 20; ctx.beginPath(); wg.forEach((q, k) => (k ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.stroke();
  ctx.strokeStyle = BL; ctx.lineWidth = 13; ctx.beginPath(); wg.forEach((q, k) => (k ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.stroke();
  ctx.fillStyle = YL; ctx.beginPath(); ctx.arc(p.grip.x + 5, p.grip.y, 7, 0, TAU); ctx.fill(); ctx.strokeStyle = L; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.restore();
}

// 抄写员的手（持笔，添新一笔）
function scribeHand(ctx, x, y, s, k) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.05 + k * 0.05);
  ctx.fillStyle = '#c88f5c'; ctx.strokeStyle = BK; ctx.lineWidth = 3;
  // 手（侧面三指握笔）
  ctx.beginPath(); ctx.moveTo(26, 16); ctx.quadraticCurveTo(6, 4, -6, -10); ctx.quadraticCurveTo(-12, -20, -2, -22); ctx.quadraticCurveTo(10, -22, 16, -6); ctx.quadraticCurveTo(24, -2, 34, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
  // 指缝
  ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-2, -20); ctx.lineTo(4, -6); ctx.moveTo(6, -18); ctx.lineTo(12, -6); ctx.stroke();
  // 笔（芦苇笔：红杆 + 黑尖）
  ctx.strokeStyle = RD; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-22, -34); ctx.lineTo(18, 10); ctx.stroke();
  ctx.strokeStyle = BK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-22, -34); ctx.lineTo(-30, -44); ctx.stroke();
  ctx.restore();
}

export function draw(ctx, local, global) {
  ctx.drawImage(page(), 0, 0);

  // —— 计数：每踩一圈（1 s）添一数，1..6 ——
  const turnFloat = local;                       // 0..6
  const nShown = Math.min(6, 1 + Math.floor(local + 0.0001));
  // 数字列（自下而上，左侧）
  for (let n = 1; n <= 6; n++) {
    const appear = (n - 1);                       // 该数出现时刻
    if (local < appear) break;
    const u = K.clamp((local - appear) / 0.28);
    const pop = 1 + 0.34 * Math.sin(Math.PI * Math.min(1, u));
    const y = 668 - (n - 1) * 84;
    ctx.save(); ctx.translate(150, y); ctx.scale(pop, pop); ctx.translate(-150, -y);
    mNum(ctx, 150, y, n, 72, { col: BK });
    // 新添的一笔用红圈标出（只在刚出现时亮）
    const fresh = 1 - K.sstep(K.clamp((local - appear - 0.35) / 0.5));
    if (fresh > 0.02) {
      ctx.save(); ctx.globalAlpha = 0.9 * fresh;
      const bars = Math.floor(n / 5), dots = n % 5;
      let yy = y;
      if (bars) { ctx.strokeStyle = RD; ctx.lineWidth = 4; K.rr(ctx, 150 - 42, y - 15, 84, 26, 12); ctx.stroke(); }
      if (dots) { const dy = bars ? y - 24 : y; ctx.strokeStyle = RD; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(150, dy - 7, 17, 0, TAU); ctx.stroke(); }
      ctx.restore();
    }
    ctx.restore();
  }
  // 竖线分隔（计数栏与画面）
  ctx.strokeStyle = 'rgba(30,22,14,0.45)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(236, 214); ctx.lineTo(236, 692); ctx.stroke();

  // 抄写员的手：每次添数时出现在新数字旁
  const cur = (local - Math.floor(local));      // 本秒内的相位
  const lastAppear = Math.floor(local);         // 最近一次添数时刻（0..5）
  const handU = K.window01(cur, 0.02, 0.46, 0.08, 0.2);
  if (handU > 0.02 && local < 5.97) {
    const y = 668 - lastAppear * 84;
    scribeHand(ctx, 226, y - 20, 1.16, lastAppear);
  }

  // —— 骑手 ——
  const rx = 420 + 400 * (local / 6), ry = 700;
  const p = pose(global);
  ctx.fillStyle = 'rgba(30,22,14,0.2)'; ctx.beginPath(); ctx.ellipse(rx - 4, ry + 4, 150, 10, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.translate(rx, ry); ctx.scale(0.5, 0.5); ctx.translate(-500, -700);
  codexRider(ctx, p);
  ctx.restore();

  // 车铃小响（红点波纹）
  const ring = K.window01(local % 1, 0.0, 0.4, 0.05, 0.15);
  if (ring > 0.02) {
    ctx.save(); ctx.strokeStyle = `rgba(158,58,39,${0.7 * ring})`; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.arc(rx + 26, ry - 100, 16 + k * 12, -0.9, 0.3); ctx.stroke(); }
    ctx.restore();
  }

  // 纸面旧痕 + 暗角
  K.vignette(ctx, 1000, 1000, 0.18, '70,52,26');
}

export const roadTint = 'rgba(206,186,140,0.85)';
