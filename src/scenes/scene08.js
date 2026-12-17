// 08 莫卧儿细密画（约1600）：金色花边框，宫廷花园里，宾客从四个方向同时围观同一只鹈鹕。
// 画法：平涂细线 + 金箔边饰（花卉缠绕纹） + 对称四分区花园（十字水渠/水池/凉亭/丝柏）+ 侧脸盛装宫廷人物。
import * as K from '../kit/index.js';
import { pose, TAU } from '../rig/pelican.js';

const P = {
  paper: '#f2e3c2', ink: '#2a1e12', gold: '#c8962e', goldL: '#e6bd54', goldD: '#8f661c',
  blue: '#2f5e8c', blueL: '#7fa8c4', green: '#3f6b3c', greenD: '#284a2a', greenL: '#7a9a52',
  red: '#a83a2c', rose: '#c9708a', skin: '#d59e6a', cream: '#f7efd9', marb: '#efe6d2', plum: '#6b3f6e',
};

// ---------- 金边花饰（缠绕藤蔓 + 小花） ----------
function goldBorder(g, x0, y0, x1, y1, t) {
  const cols = [P.gold, P.goldL, P.goldD, P.greenD, P.red];
  // 外框线组
  g.strokeStyle = P.goldD; g.lineWidth = 5; g.strokeRect(x0 - 14, y0 - 14, x1 - x0 + 28, y1 - y0 + 28);
  g.strokeStyle = P.gold; g.lineWidth = 2.4; g.strokeRect(x0 - 7, y0 - 7, x1 - x0 + 14, y1 - y0 + 14);
  g.strokeStyle = P.blue; g.lineWidth = 2; g.strokeRect(x0 - 20, y0 - 20, x1 - x0 + 40, y1 - y0 + 40);
  // 藤蔓（沿矩形走一圈的 sinusoidal 藤 + 叶 + 花）
  const per = 2 * ((x1 - x0) + (y1 - y0));
  const at = (u) => {
    const L = x1 - x0, H = y1 - y0, p = u * per;
    if (p < L) return [x0 + p, y0];
    if (p < L + H) return [x1, y0 + (p - L)];
    if (p < 2 * L + H) return [x1 - (p - L - H), y1];
    return [x0, y1 - (p - 2 * L - H)];
  };
  const N = 150;
  for (let i = 0; i < N; i++) {
    const u = i / N, [px, py] = at(u);
    const u2 = (i + 0.5) / N;
    const [qx, qy] = at((u + 0.004) % 1);
    const ang = Math.atan2(qy - py, qx - px);
    const nx = -Math.sin(ang), ny = Math.cos(ang);
    const off = Math.sin(u * TAU * 26 + t) * 5.2;
    const cx = px + nx * off, cy = py + ny * off;
    if (i % 3 === 0) {
      g.fillStyle = cols[i % cols.length];
      g.beginPath(); g.ellipse(cx, cy, 3.4, 1.8, ang + 0.6 * (i % 2 ? 1 : -1), 0, TAU); g.fill();
    }
    if (i % 15 === 7) {
      // 小花（五瓣 + 金心）
      const fx = px + nx * 10, fy = py + ny * 10;
      for (let k = 0; k < 5; k++) { const a = k * TAU / 5; g.fillStyle = k % 2 ? P.red : P.blue; g.beginPath(); g.arc(fx + Math.cos(a) * 4.4, fy + Math.sin(a) * 4.4, 3.0, 0, TAU); g.fill(); }
      g.fillStyle = P.goldL; g.beginPath(); g.arc(fx, fy, 2.4, 0, TAU); g.fill();
    }
    g.fillStyle = P.gold; g.beginPath(); g.arc(cx, cy, 1.5, 0, TAU); g.fill();
  }
}

// ---------- 建筑小件 ----------
function cypress(g, x, yb, h, w, col = P.greenD, colL = P.green) {
  g.fillStyle = '#5a4326'; g.fillRect(x - w * 0.08, yb - h * 0.14, w * 0.16, h * 0.14);
  for (let k = 0; k < 3; k++) {
    g.fillStyle = k === 0 ? col : (k === 1 ? col : colL);
    g.beginPath(); g.moveTo(x, yb - h);
    g.bezierCurveTo(x + w * 0.62, yb - h * 0.62, x + w * 0.56, yb - h * 0.28, x + w * 0.20, yb - h * 0.12);
    g.lineTo(x - w * 0.20, yb - h * 0.12);
    g.bezierCurveTo(x - w * 0.56, yb - h * 0.28, x - w * 0.62, yb - h * 0.62, x, yb - h);
    g.closePath(); g.fill();
    if (k === 2) { g.fillStyle = col; g.beginPath(); g.moveTo(x, yb - h); g.bezierCurveTo(x + w * 0.5, yb - h * 0.66, x + w * 0.2, yb - h * 0.3, x, yb - h * 0.16); g.lineTo(x, yb - h); g.fill(); }
  }
  // 叶纹细线
  g.strokeStyle = 'rgba(20,40,18,0.5)'; g.lineWidth = 1.2;
  for (let k = 0; k < 7; k++) { const yy = yb - h * (0.2 + k * 0.1); g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w * 0.26 * (1 - k / 9), yy - h * 0.07); g.stroke(); g.beginPath(); g.moveTo(x, yy); g.lineTo(x - w * 0.24 * (1 - k / 9), yy - h * 0.07); g.stroke(); }
}
function flowerBed(g, x, y, w, seed) {
  const r = K.mulberry32(seed);
  for (let i = 0; i < 26; i++) {
    const px = x + (r() - 0.5) * w, py = y + (r() - 0.5) * 16;
    g.strokeStyle = P.green; g.lineWidth = 1.6; g.beginPath(); g.moveTo(px, py + 8); g.lineTo(px + (r() - 0.5) * 6, py - 4); g.stroke();
    g.fillStyle = ['#c0392b', '#e0a32e', '#d977a8', '#ffffff'][Math.floor(r() * 4)];
    g.beginPath(); g.arc(px + (r() - 0.5) * 6, py - 6, 3.4 + r() * 1.6, 0, TAU); g.fill();
  }
}
function chhatri(g, x, y, s) {
  // 凉亭：八柱 + 檐 + 穹顶 + 金顶
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = P.marb; g.strokeStyle = P.ink; g.lineWidth = 2;
  g.fillRect(-46, -8, 92, 10); g.strokeRect(-46, -8, 92, 10);
  for (let k = -2; k <= 2; k++) { g.fillStyle = P.marb; g.fillRect(k * 20 - 3.5, -58, 7, 52); g.strokeRect(k * 20 - 3.5, -58, 7, 52); }
  g.fillStyle = P.marb; g.beginPath(); g.moveTo(-52, -58); g.quadraticCurveTo(-40, -78, 0, -82); g.quadraticCurveTo(40, -78, 52, -58); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = P.red; g.beginPath(); g.moveTo(-34, -70); g.quadraticCurveTo(0, -88, 34, -70); g.lineTo(18, -78); g.quadraticCurveTo(0, -92, -18, -78); g.closePath(); g.fill();
  g.fillStyle = P.marb; g.beginPath(); g.moveTo(-20, -82); g.bezierCurveTo(-24, -108, 24, -108, 20, -82); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = P.gold; g.lineWidth = 2.6; g.beginPath(); g.moveTo(0, -108); g.lineTo(0, -122); g.stroke();
  g.fillStyle = P.goldL; g.beginPath(); g.arc(0, -124, 4, 0, TAU); g.fill();
  g.restore();
}

// ---------- 花园静态底 ----------
function base() {
  return K.layer('s08-base', 1000, 1000, (g) => {
    // 纸底
    g.fillStyle = P.paper; g.fillRect(0, 0, 1000, 1000);
    K.speckle(g, 1000, 1000, { seed: 8, n: 2400, light: 0.08, dark: 0.06, size: 1.6 });
    // 天色带（上）：淡蓝紫 + 金云
    const sky = g.createLinearGradient(0, 40, 0, 250);
    sky.addColorStop(0, '#b8c6dd'); sky.addColorStop(0.6, '#cfd3e0'); sky.addColorStop(1, '#e8dcc2');
    g.fillStyle = sky; g.fillRect(20, 40, 960, 230);
    // 金云（卷云纹）
    g.strokeStyle = P.gold; g.lineWidth = 2.2;
    for (const [cx, cy, s] of [[150, 96, 1], [300, 76, 0.7], [700, 104, 1.1], [850, 80, 0.8]]) {
      g.beginPath(); g.moveTo(cx - 40 * s, cy + 8 * s); g.bezierCurveTo(cx - 26 * s, cy - 16 * s, cx + 4 * s, cy - 12 * s, cx + 10 * s, cy + 4 * s);
      g.bezierCurveTo(cx + 18 * s, cy - 8 * s, cx + 42 * s, cy - 2 * s, cx + 40 * s, cy + 10 * s); g.stroke();
    }
    // 远山（棕金，平涂带）
    g.fillStyle = '#b79060'; g.beginPath(); g.moveTo(20, 250); g.bezierCurveTo(180, 188, 360, 236, 520, 214); g.bezierCurveTo(700, 190, 860, 226, 980, 206); g.lineTo(980, 270); g.lineTo(20, 270); g.closePath(); g.fill();
    g.fillStyle = '#c9a878'; g.beginPath(); g.moveTo(20, 260); g.bezierCurveTo(220, 224, 420, 256, 640, 236); g.bezierCurveTo(820, 220, 920, 246, 980, 238); g.lineTo(980, 276); g.lineTo(20, 276); g.closePath(); g.fill();
    // 草地四分区（深浅相间的花园格）
    g.fillStyle = P.green; g.fillRect(20, 270, 960, 470);
    g.fillStyle = '#4c7a44'; g.fillRect(20, 270, 466, 232); g.fillRect(514, 504, 466, 236);
    g.fillStyle = '#3a6136'; g.fillRect(514, 270, 466, 232); g.fillRect(20, 504, 466, 236);
    // 草地草纹（细横线）
    g.strokeStyle = 'rgba(24,48,22,0.35)'; g.lineWidth = 1.2;
    for (let y = 282; y < 740; y += 11) { const r = Math.sin(y * 1.7) * 6; g.beginPath(); g.moveTo(24, y); g.lineTo(500 + r, y); g.moveTo(500 - r, y); g.lineTo(976, y); g.stroke(); }
    // 十字水渠 + 中央水池（白石镶边，蓝水）
    g.fillStyle = P.marb; g.fillRect(482, 270, 36, 470); g.fillRect(20, 506, 960, 36);
    g.strokeStyle = P.ink; g.lineWidth = 2; g.strokeRect(482, 270, 36, 470); g.strokeRect(20, 506, 960, 36);
    g.fillStyle = P.blueL; g.fillRect(489, 270, 22, 470); g.fillRect(20, 513, 960, 22);
    // 水波细纹
    g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 1.4;
    for (let y = 280; y < 740; y += 16) { g.beginPath(); g.moveTo(491, y); g.quadraticCurveTo(500, y - 4, 509, y); g.stroke(); }
    for (let x = 28; x < 976; x += 20) { if (Math.abs(x - 500) < 26) continue; g.beginPath(); g.moveTo(x, 524); g.quadraticCurveTo(x + 6, 520, x + 12, 524); g.stroke(); }
    // 中央方池 + 喷泉（抬高：给台前骑手留出净空）
    g.fillStyle = P.marb; g.fillRect(404, 320, 192, 172);
    g.strokeStyle = P.ink; g.lineWidth = 3; g.strokeRect(404, 320, 192, 172);
    g.strokeStyle = P.rose; g.lineWidth = 2; g.strokeRect(411, 327, 178, 158);
    g.fillStyle = P.blueL; g.fillRect(420, 336, 160, 140);
    g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 1.6;
    for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(500, 412, 20 + k * 15, 15 + k * 11, 0, 0, TAU); g.stroke(); }
    g.fillStyle = P.marb; g.beginPath(); g.arc(500, 418, 17, 0, TAU); g.fill(); g.strokeStyle = P.ink; g.lineWidth = 2; g.stroke();
    g.fillStyle = P.marb; g.fillRect(495, 356, 10, 58); g.beginPath(); g.ellipse(500, 354, 18, 7, 0, 0, TAU); g.fill(); g.stroke();
    // 池台大理石嵌花（几何纹）
    g.fillStyle = P.rose; for (let k = 0; k < 8; k++) g.fillRect(410 + k * 22, 316, 10, 6);
    // 台基四角花床
    flowerBed(g, 120, 340, 150, 3); flowerBed(g, 880, 340, 150, 5);
    flowerBed(g, 120, 640, 150, 7); flowerBed(g, 880, 640, 150, 9);
    flowerBed(g, 300, 300, 90, 11); flowerBed(g, 700, 300, 90, 13);
    // 丝柏（左右对称各三株）
    for (const [x, yb, h, w] of [[86, 470, 230, 46], [936, 470, 230, 46], [220, 470, 150, 34], [800, 470, 150, 34], [86, 740, 190, 40], [936, 740, 190, 40]]) cypress(g, x, yb, h, w);
    // 上中凉亭（远景）
    chhatri(g, 500, 300, 0.92);
    // 顶部两侧小凉亭
    chhatri(g, 178, 292, 0.5); chhatri(g, 822, 292, 0.5);
    // 孔雀/飞鸟？两只白鹤在天空
    g.strokeStyle = P.ink; g.lineWidth = 2; g.fillStyle = P.cream;
    for (const [bx, by, s] of [[620, 96, 1], [668, 76, 0.7]]) {
      g.beginPath(); g.moveTo(bx - 20 * s, by + 2 * s); g.quadraticCurveTo(bx - 6 * s, by - 12 * s, bx + 2 * s, by - 2 * s); g.quadraticCurveTo(bx + 10 * s, by - 13 * s, bx + 22 * s, by); g.stroke();
    }
    // —— 金边 ——
    goldBorder(g, 34, 40, 966, 740, 0);
    // 页边空白 + 题签（乌尔都/波斯式花体，用装饰曲线）
    g.fillStyle = P.marb; g.fillRect(34, 752, 932, 210);
    g.strokeStyle = P.ink; g.lineWidth = 2.4; g.strokeRect(34, 752, 932, 210);
    g.strokeStyle = P.goldD; g.lineWidth = 1.6; g.strokeRect(42, 760, 916, 194);
    // 题签底纹（细金网格）
    g.strokeStyle = 'rgba(160,120,40,0.3)'; g.lineWidth = 1;
    for (let x = 60; x < 950; x += 24) { g.beginPath(); g.moveTo(x, 764); g.lineTo(x, 950); g.stroke(); }
    for (let y = 770; y < 950; y += 24) { g.beginPath(); g.moveTo(44, y); g.lineTo(956, y); g.stroke(); }
    // 题签文字（虚构书法感——用装饰曲线 + 中文题名）
    K.text(g, '鹈 鹕 游 园 图', 500, 802, { size: 38, fam: K.F.song, weight: 700, color: P.ink, align: 'center', ls: 4 });
    K.text(g, 'GULSHAN-I PILICAN', 500, 848, { size: 24, fam: K.F.latin, weight: 400, color: P.goldD, align: 'center', ls: 3 });
    K.text(g, '宫廷细密画 · 约1600', 500, 892, { size: 20, fam: K.F.song, weight: 400, color: '#5a4628', align: 'center' });
  });
}

// ---------- 莫卧儿式鹈鹕骑手（平涂细线 + 金饰） ----------
function mughalRider(ctx, p, f) {
  const L = P.ink, Cr = P.cream, Rd = P.red, Gd = P.gold;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // 车轮：金辋 + 细辐 + 花形毂
  for (const w of [p.rear, p.front]) {
    ctx.fillStyle = P.blue; ctx.beginPath(); ctx.arc(w.x, w.y, w.r, 0, TAU); ctx.fill();
    ctx.fillStyle = '#e9dfc8'; ctx.beginPath(); ctx.arc(w.x, w.y, w.r - 5, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(47,94,140,0.25)'; ctx.beginPath(); ctx.arc(w.x, w.y, w.r - 10, 0, TAU); ctx.fill();
    ctx.strokeStyle = L; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.arc(w.x, w.y, w.r - 2.5, 0, TAU); ctx.stroke();
    ctx.strokeStyle = Gd; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.arc(w.x, w.y, w.r - 6.5, 0, TAU); ctx.stroke();
    ctx.strokeStyle = L; ctx.lineWidth = 1.8;
    for (let k = 0; k < 12; k++) { const a = w.a + k * TAU / 12; ctx.beginPath(); ctx.moveTo(w.x + Math.cos(a) * 8, w.y + Math.sin(a) * 8); ctx.lineTo(w.x + Math.cos(a) * (w.r - 8), w.y + Math.sin(a) * (w.r - 8)); ctx.stroke(); }
    // 毂花
    ctx.fillStyle = Rd; ctx.beginPath(); ctx.arc(w.x, w.y, 10, 0, TAU); ctx.fill(); ctx.strokeStyle = L; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.fillStyle = Gd; for (let k = 0; k < 6; k++) { const a = k * TAU / 6; ctx.beginPath(); ctx.arc(w.x + Math.cos(a) * 5, w.y + Math.sin(a) * 5, 2, 0, TAU); ctx.fill(); }
    ctx.fillStyle = P.cream; ctx.beginPath(); ctx.arc(w.x, w.y, 2.4, 0, TAU); ctx.fill();
  }
  // 车架：朱漆 + 金线
  for (const [col, lw] of [[L, 11], [P.red, 6.4], [Gd, 1.8]]) {
    ctx.strokeStyle = col; ctx.lineWidth = lw;
    for (const [a, b] of p.frame) { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
  }
  // 鞍布（金边红毯，垂在车架上）
  ctx.fillStyle = Rd; ctx.strokeStyle = L; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(386, 386); ctx.lineTo(462, 382); ctx.lineTo(470, 420); ctx.lineTo(450, 436); ctx.lineTo(430, 424); ctx.lineTo(408, 438); ctx.lineTo(390, 420); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = Gd; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(392, 392); ctx.lineTo(458, 389); ctx.stroke();
  for (let k = 0; k < 6; k++) { ctx.fillStyle = P.goldL; ctx.beginPath(); ctx.arc(400 + k * 9, 406 + (k % 2) * 6, 2.2, 0, TAU); ctx.fill(); }
  // 曲柄 + 腿（细长）
  ctx.strokeStyle = Gd; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(p.pedalL.x, p.pedalL.y); ctx.lineTo(p.bb.x, p.bb.y); ctx.lineTo(p.pedalR.x, p.pedalR.y); ctx.stroke();
  ctx.strokeStyle = L; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(p.pedalL.x, p.pedalL.y); ctx.lineTo(p.bb.x, p.bb.y); ctx.lineTo(p.pedalR.x, p.pedalR.y); ctx.stroke();
  for (const lg of [p.thighL, p.thighR]) {
    ctx.strokeStyle = L; ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(lg[0].x, lg[0].y); ctx.lineTo(lg[1].x, lg[1].y); ctx.lineTo(lg[2].x, lg[2].y); ctx.stroke();
    ctx.strokeStyle = '#e2c79b'; ctx.lineWidth = 8.6; ctx.beginPath(); ctx.moveTo(lg[0].x, lg[0].y); ctx.lineTo(lg[1].x, lg[1].y); ctx.lineTo(lg[2].x, lg[2].y); ctx.stroke();
  }
  for (const pe of [p.pedalL, p.pedalR]) {
    ctx.fillStyle = '#d9a04a'; ctx.strokeStyle = L; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(pe.x - 8, pe.y + 2); ctx.lineTo(pe.x + 20, pe.y + 1); ctx.lineTo(pe.x + 17, pe.y + 11); ctx.lineTo(pe.x - 6, pe.y + 11); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.fillStyle = Rd; ctx.beginPath(); ctx.arc(p.bb.x, p.bb.y, 8, 0, TAU); ctx.fill(); ctx.strokeStyle = L; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.fillStyle = Gd; ctx.beginPath(); ctx.arc(p.bb.x, p.bb.y, 2.6, 0, TAU); ctx.fill();
  // 尾羽（三片，细羽轴）
  for (let k = 0; k < 3; k++) {
    ctx.fillStyle = Cr; ctx.strokeStyle = L; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(354, 420 + k * 9); ctx.lineTo(292 - k * 5, 408 + k * 14); ctx.lineTo(300, 426 + k * 14); ctx.lineTo(356, 436 + k * 9); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  // 身（白羽 + 胸腹细羽线 + 金缘）
  ctx.save(); ctx.translate(398, 434); ctx.rotate(-0.2);
  ctx.fillStyle = Cr; ctx.strokeStyle = L; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.ellipse(0, 0, 66, 45, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(120,100,70,0.55)'; ctx.lineWidth = 1.4;
  for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-36 + k * 8, 26 - k * 5); ctx.quadraticCurveTo(-4, 38 - k * 6, 34 - k * 7, 24 - k * 5); ctx.stroke(); }
  // 折翼（金底红纹）
  ctx.fillStyle = Rd; ctx.beginPath(); ctx.moveTo(-44, -2); ctx.bezierCurveTo(-20, -40, 26, -38, 48, -8); ctx.bezierCurveTo(34, 20, -12, 30, -44, -2); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = L; ctx.lineWidth = 3; ctx.stroke();
  // 翼上金色羽纹
  ctx.strokeStyle = Gd; ctx.lineWidth = 2.2;
  for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(k * 14, 6); ctx.quadraticCurveTo(k * 14 + 4, -8, k * 14 - 2, -22); ctx.stroke(); }
  ctx.strokeStyle = L; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(34, -14); ctx.quadraticCurveTo(20, 0, -26, 8); ctx.stroke();
  ctx.restore();
  // 颈
  const bez = (a, b, c, d, n = 10) => { const o = []; for (let k = 0; k <= n; k++) { const u = k / n, v = 1 - u; o.push({ x: v * v * v * a.x + 3 * v * v * u * b.x + 3 * v * u * u * c.x + u * u * u * d.x, y: v * v * v * a.y + 3 * v * v * u * b.y + 3 * v * u * u * c.y + u * u * u * d.y }); } return o; };
  const nk = bez({ x: p.neckA.x - 2, y: p.neckA.y + 4 }, { x: p.neckA.x + 26, y: p.neckA.y - 40 }, { x: p.head.x + 2, y: p.head.y + 54 }, { x: p.head.x - 2, y: p.head.y + 14 });
  ctx.strokeStyle = L; ctx.lineWidth = 32; ctx.beginPath(); nk.forEach((q, k) => (k ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.stroke();
  ctx.strokeStyle = Cr; ctx.lineWidth = 26; ctx.beginPath(); nk.forEach((q, k) => (k ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.stroke();
  // 颈环（金项圈 + 珠）
  ctx.strokeStyle = L; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(p.neckA.x + 2, p.neckA.y - 2, 15, 0.3, 2.9); ctx.stroke();
  ctx.strokeStyle = Gd; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(p.neckA.x + 2, p.neckA.y - 2, 15, 0.3, 2.9); ctx.stroke();
  ctx.fillStyle = P.blue; ctx.beginPath(); ctx.arc(p.neckA.x + 2, p.neckA.y + 13, 3.6, 0, TAU); ctx.fill(); ctx.strokeStyle = L; ctx.lineWidth = 1.4; ctx.stroke();
  // 头
  ctx.fillStyle = Cr; ctx.strokeStyle = L; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.arc(p.head.x, p.head.y, 22, 0, TAU); ctx.fill(); ctx.stroke();
  // 冠羽（三翎 + 金珠）
  for (let k = 0; k < 3; k++) {
    const a = -2.5 + k * 0.22, bx = p.head.x - 10 + k * 2, by = p.head.y - 16 + k * 2;
    ctx.strokeStyle = L; ctx.lineWidth = 3.6; ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx + Math.cos(a) * 18, by + Math.sin(a) * 18, bx + Math.cos(a - 0.2) * 34, by + Math.sin(a - 0.2) * 34); ctx.stroke();
    ctx.fillStyle = Rd; ctx.beginPath(); ctx.arc(bx + Math.cos(a - 0.2) * 34, by + Math.sin(a - 0.2) * 34, 3.2, 0, TAU); ctx.fill();
  }
  // 喉囊 + 喙（金）
  ctx.fillStyle = Rd; ctx.strokeStyle = L; ctx.lineWidth = 2.8;
  ctx.beginPath(); ctx.moveTo(p.head.x + 12, p.head.y + 5); ctx.lineTo(p.billTipL.x, p.billTipL.y); ctx.quadraticCurveTo(p.pouchBottom.x, p.pouchBottom.y + 14, p.head.x + 2, p.head.y + 20); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = Gd; ctx.strokeStyle = L; ctx.lineWidth = 2.8;
  ctx.beginPath(); ctx.moveTo(p.head.x + 10, p.head.y - 8); ctx.lineTo(p.billTipU.x, p.billTipU.y); ctx.lineTo(p.billTipL.x - 2, p.billTipL.y - 5); ctx.lineTo(p.head.x + 11, p.head.y + 3); ctx.closePath(); ctx.fill(); ctx.stroke();
  // 眼（杏仁 + 浓睫）
  ctx.fillStyle = P.cream; ctx.beginPath(); ctx.ellipse(p.eye.x + 1, p.eye.y, 12, 8.4, 0.12, 0, TAU); ctx.fill(); ctx.strokeStyle = L; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.fillStyle = '#120c07'; ctx.beginPath(); ctx.arc(p.eye.x + 2.6, p.eye.y, 5.2, 0, TAU); ctx.fill();
  ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(p.eye.x - 13, p.eye.y - 5); ctx.lineTo(p.eye.x + 19, p.eye.y - 11); ctx.stroke();
  // 翅扶把
  ctx.strokeStyle = L; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(p.shoulder.x, p.shoulder.y); ctx.quadraticCurveTo(p.elbow.x, p.elbow.y + 8, p.grip.x, p.grip.y); ctx.stroke();
  ctx.strokeStyle = Cr; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(p.shoulder.x, p.shoulder.y); ctx.quadraticCurveTo(p.elbow.x, p.elbow.y + 8, p.grip.x, p.grip.y); ctx.stroke();
  ctx.fillStyle = Gd; ctx.beginPath(); ctx.arc(p.grip.x + 2, p.grip.y, 6, 0, TAU); ctx.fill(); ctx.strokeStyle = L; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
}

// ---------- 宫廷宾客（半身，侧脸朝看：flip=1 朝右，-1 朝左；lean=前倾/抬手 0..1） ----------
function watcher(ctx, x, y, s, flip, { robe = '#c9a13a', turban = '#f3e8cc', plume = '#2f5e8c', lean = 0, beard = true, hand = true } = {}) {
  const L = P.ink;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s); ctx.rotate(-0.06 * lean);
  const leanX = 6 * lean;
  // 长袍（jama，交叠襟，下摆外张）
  ctx.fillStyle = robe; ctx.strokeStyle = L; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(-32, 96); ctx.lineTo(-26, 14); ctx.lineTo(-10, -4); ctx.lineTo(14, -4); ctx.lineTo(26, 10); ctx.lineTo(34, 96); ctx.closePath(); ctx.fill(); ctx.stroke();
  // 襟线（斜交）+ 扣
  ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-10, -2); ctx.lineTo(8, 44); ctx.lineTo(-18, 66); ctx.stroke();
  ctx.fillStyle = P.gold; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(10 + k * 3, 44 + k * 6, 2.2, 0, TAU); ctx.fill(); }
  // 腰带 + 佩巾
  ctx.fillStyle = P.red; ctx.fillRect(-26, 60, 54, 12); ctx.strokeStyle = L; ctx.lineWidth = 2.2; ctx.strokeRect(-26, 60, 54, 12);
  // 腰带垂端（同袍色，窄长三角）
  ctx.fillStyle = robe; ctx.strokeStyle = L; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(12, 72); ctx.lineTo(20, 98); ctx.lineTo(14, 104); ctx.lineTo(6, 78); ctx.closePath(); ctx.fill(); ctx.stroke();
  // 鞋（两只，露在袍下）
  ctx.fillStyle = '#3a2a18'; ctx.strokeStyle = L; ctx.lineWidth = 1.8;
  for (const fx of [-14, 12]) { ctx.beginPath(); ctx.moveTo(fx - 12, 104); ctx.quadraticCurveTo(fx - 14, 96, fx - 2, 96); ctx.lineTo(fx + 10, 98); ctx.quadraticCurveTo(fx + 18, 104, fx + 6, 104); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  // 手臂：静时胸前持花，前倾时伸臂前指
  ctx.strokeStyle = L; ctx.lineWidth = 2.2; ctx.fillStyle = robe;
  ctx.beginPath(); ctx.moveTo(-18, 20); ctx.lineTo(-26, 52); ctx.lineTo(-14, 64); ctx.lineTo(-6, 30); ctx.closePath(); ctx.fill(); ctx.stroke();
  if (hand) {
    const ex = 22 + 34 * lean, ey = 34 - 20 * lean;      // 肘
    const hx = 30 + 56 * lean, hy = 30 - 30 * lean;      // 手
    ctx.beginPath(); ctx.moveTo(8, 16); ctx.lineTo(ex + 2, ey - 8); ctx.lineTo(hx, hy + 2); ctx.lineTo(hx - 4, hy + 10); ctx.lineTo(ex - 4, ey + 4); ctx.lineTo(2, 26); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = P.skin; ctx.beginPath(); ctx.ellipse(hx - 1, hy + 2, 7, 5.6, 0.25, 0, TAU); ctx.fill(); ctx.strokeStyle = L; ctx.lineWidth = 2; ctx.stroke();
    if (lean > 0.25) {
      // 前指（食指）
      ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(hx + 4, hy - 1); ctx.lineTo(hx + 22, hy - 9); ctx.stroke();
    } else {
      // 手中花（玫瑰 + 茎叶）
      ctx.strokeStyle = P.greenD; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(hx, hy + 2); ctx.quadraticCurveTo(hx + 6, hy - 14, hx + 2, hy - 26); ctx.stroke();
      ctx.fillStyle = P.green; ctx.beginPath(); ctx.ellipse(hx + 6, hy - 12, 6, 3, -0.6, 0, TAU); ctx.fill();
      ctx.fillStyle = P.rose; ctx.strokeStyle = P.red; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(hx + 2, hy - 30, 6.4, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = P.goldL; ctx.beginPath(); ctx.arc(hx + 2, hy - 30, 2.2, 0, TAU); ctx.fill();
    }
  }
  // 颈 + 头（侧脸）
  ctx.fillStyle = P.skin; ctx.beginPath(); ctx.ellipse(2 + leanX * 0.5, -6, 10, 12, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = L; ctx.lineWidth = 2.2; ctx.stroke();
  // 脸轮廓（额-鼻-唇-下巴 一笔）
  ctx.beginPath();
  ctx.moveTo(-4 + leanX * 0.6, -44); ctx.quadraticCurveTo(10 + leanX * 0.6, -46, 14 + leanX * 0.6, -34);
  ctx.lineTo(20 + leanX * 0.6, -22); ctx.lineTo(13 + leanX * 0.6, -19);
  ctx.quadraticCurveTo(15 + leanX * 0.6, -12, 10 + leanX * 0.6, -8);
  ctx.quadraticCurveTo(14 + leanX * 0.6, -2, 8 + leanX * 0.6, 2);
  ctx.quadraticCurveTo(-2 + leanX * 0.6, 4, -8 + leanX * 0.6, -8);
  ctx.closePath(); ctx.fillStyle = P.skin; ctx.fill(); ctx.strokeStyle = L; ctx.lineWidth = 2.4; ctx.stroke();
  // 眼（杏仁 + 睫毛 + 眉）
  ctx.fillStyle = P.cream; ctx.beginPath(); ctx.moveTo(0 + leanX * 0.6, -28); ctx.quadraticCurveTo(7 + leanX * 0.6, -33, 12 + leanX * 0.6, -28); ctx.quadraticCurveTo(6 + leanX * 0.6, -24, 0 + leanX * 0.6, -28); ctx.fill();
  ctx.strokeStyle = L; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#120c08'; ctx.beginPath(); ctx.arc(7 + leanX * 0.6, -28, 3, 0, TAU); ctx.fill();
  ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(-3 + leanX * 0.6, -34); ctx.quadraticCurveTo(6 + leanX * 0.6, -39, 14 + leanX * 0.6, -35); ctx.stroke();
  // 髭/须
  if (beard) {
    // 尖须（楔形）+ 唇髭
    ctx.fillStyle = '#1e1610'; ctx.beginPath(); ctx.moveTo(-2 + leanX * 0.6, -6); ctx.quadraticCurveTo(10 + leanX * 0.6, -2, 7 + leanX * 0.6, 18); ctx.quadraticCurveTo(0 + leanX * 0.6, 10, -5 + leanX * 0.6, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#1e1610'; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(13 + leanX * 0.6, -12); ctx.quadraticCurveTo(19 + leanX * 0.6, -11, 17 + leanX * 0.6, -7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4 + leanX * 0.6, -11); ctx.quadraticCurveTo(8 + leanX * 0.6, -14, 11 + leanX * 0.6, -12); ctx.stroke();
  }
  // 头巾（turban：缠绕数道 + 金线 + 羽饰 + 宝石）
  ctx.fillStyle = turban; ctx.strokeStyle = L; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(-16 + leanX * 0.5, -34); ctx.quadraticCurveTo(-18 + leanX * 0.5, -58, 6 + leanX * 0.5, -62); ctx.quadraticCurveTo(26 + leanX * 0.5, -62, 24 + leanX * 0.5, -42); ctx.quadraticCurveTo(8 + leanX * 0.5, -46, -16 + leanX * 0.5, -34); ctx.closePath(); ctx.fill(); ctx.stroke();
  // 缠绕线
  ctx.lineWidth = 1.8;
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(-14 + k * 2 + leanX * 0.5, -40 - k * 6); ctx.quadraticCurveTo(4 + leanX * 0.5, -50 - k * 4, 22 + leanX * 0.5, -44 - k * 4); ctx.stroke(); }
  ctx.strokeStyle = P.gold; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-12 + leanX * 0.5, -46); ctx.quadraticCurveTo(4 + leanX * 0.5, -54, 22 + leanX * 0.5, -50); ctx.stroke();
  // 羽饰 + 宝石扣
  ctx.strokeStyle = L; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(8 + leanX * 0.5, -60); ctx.quadraticCurveTo(2 + leanX * 0.5, -84, -12 + leanX * 0.5, -92); ctx.stroke();
  ctx.strokeStyle = plume; ctx.lineWidth = 4.2; ctx.beginPath(); ctx.moveTo(8 + leanX * 0.5, -60); ctx.quadraticCurveTo(2 + leanX * 0.5, -82, -10 + leanX * 0.5, -90); ctx.stroke();
  ctx.fillStyle = P.goldL; ctx.beginPath(); ctx.arc(8 + leanX * 0.5, -60, 4, 0, TAU); ctx.fill(); ctx.strokeStyle = L; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = P.green; ctx.beginPath(); ctx.arc(8 + leanX * 0.5, -60, 1.8, 0, TAU); ctx.fill();
  // 耳环
  ctx.strokeStyle = P.gold; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-8 + leanX * 0.6, -22, 3.6, 0, Math.PI); ctx.stroke();
  ctx.restore();
}

export function draw(ctx, local, global) {
  ctx.drawImage(base(), 0, 0);

  const p = pose(global);
  const rx = 352 + 280 * (local / 6), ry = 700;
  // 台基（大理石平台，随骑手移动？不：平台固定在中轴上，骑手在其上）
  ctx.save();
  // 2 小节梗：四方宾客同时前倾抬手（0..1）
  const g = K.sstep(K.clamp((local - 2.05) / 0.35)) * (1 - K.sstep(K.clamp((local - 3.75) / 0.35)));
  // 宾客（左 2 / 右 2 / 上 2 / 下 2）—— 全部朝中央
  const bob = Math.sin(global * 2.2) * 1.4;
  watcher(ctx, 186, 620 + bob, 0.92, 1, { robe: '#8a5a9a', turban: '#f4ecd6', plume: '#c0392b', lean: g, beard: true });
  watcher(ctx, 262, 676 + bob, 0.84, 1, { robe: '#3f7a6a', turban: '#e8d49a', plume: '#2f5e8c', lean: g * 0.85, beard: false });
  watcher(ctx, 814, 620 - bob, 0.92, -1, { robe: '#b5652e', turban: '#f1e2bc', plume: '#2f5e8c', lean: g, beard: true });
  watcher(ctx, 738, 676 - bob, 0.84, -1, { robe: '#5b7fae', turban: '#f4ecd6', plume: '#c9a13a', lean: g * 0.85, beard: false });
  // 上方（凉亭平台上俯看的两人，半身出栏）
  ctx.fillStyle = P.marb; ctx.strokeStyle = P.ink; ctx.lineWidth = 2.2;
  ctx.fillRect(420, 300, 160, 8); ctx.strokeRect(420, 300, 160, 8);
  watcher(ctx, 452, 306 + bob * 0.6, 0.62, 1, { robe: '#a83a2c', turban: '#f4ecd6', plume: '#3f6b3c', lean: g * 0.9, beard: true });
  watcher(ctx, 548, 306 - bob * 0.6, 0.62, -1, { robe: '#c8962e', turban: '#efe0ba', plume: '#6b3f6e', lean: g * 0.9, beard: false });
  // 下方（背对观众的两个背影：肩 + 头巾 + 金带，头微仰）
  for (const [wx, wc, rc] of [[296, '#f4ecd6', '#8a5a9a'], [706, '#e8d49a', '#3f7a6a']]) {
    ctx.fillStyle = rc; ctx.strokeStyle = P.ink; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(wx - 44, 762); ctx.quadraticCurveTo(wx - 36, 722, wx, 718); ctx.quadraticCurveTo(wx + 36, 722, wx + 44, 762); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = P.skin; ctx.fillRect(wx - 9, 704, 18, 16); ctx.strokeStyle = P.ink; ctx.lineWidth = 2; ctx.strokeRect(wx - 9, 704, 18, 16);
    ctx.fillStyle = wc; ctx.beginPath(); ctx.moveTo(wx - 24, 708); ctx.quadraticCurveTo(wx - 27, 676, wx, 672); ctx.quadraticCurveTo(wx + 27, 676, wx + 24, 708); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = P.gold; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(wx - 21, 690); ctx.quadraticCurveTo(wx, 680, wx + 21, 690); ctx.stroke();
    ctx.fillStyle = '#c9a13a'; ctx.beginPath(); ctx.arc(wx, 672, 4.4, 0, TAU); ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 1.4; ctx.stroke();
  }
  ctx.restore();

  // 鹈鹕骑手（台基上）
  ctx.fillStyle = 'rgba(40,28,12,0.18)'; ctx.beginPath(); ctx.ellipse(rx - 4, 704, 170, 12, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.translate(rx, ry); ctx.scale(0.60, 0.60); ctx.translate(-500, -700);
  mughalRider(ctx, p, g);
  ctx.restore();

  // 金粉微光 + 暗角
  ctx.save(); ctx.globalAlpha = 0.05 + 0.03 * K.noise2(local * 1.6, 4.1);
  const gr = ctx.createRadialGradient(500, 430, 60, 500, 480, 620);
  gr.addColorStop(0, 'rgba(255,232,170,1)'); gr.addColorStop(1, 'rgba(255,232,170,0)');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, 1000, 1000); ctx.restore();
  K.vignette(ctx, 1000, 1000, 0.20, '44,28,10');
}

export const roadTint = 'rgba(214,190,140,0.9)';
