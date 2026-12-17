// 18 蒸汽波（2010s）：粉紫青渐变、透视网格、低多边形棕榈树、古典大理石胸像旁观。
// 画法：渐变天 + 条纹巨日 + 透视网格地（向前滚动）+ 低多边形棕榈/胸像（分面着色）+ 色散霓虹骑手 + VHS 扫描线。
import * as K from '../kit/index.js';
import { pose, TAU } from '../rig/pelican.js';

const V = {
  sky0: '#1a0938', sky1: '#4b1a72', sky2: '#a63c9e', sky3: '#ff71ce', sky4: '#ffb8dd',
  cyan: '#01cdfe', teal: '#05ffa1', yel: '#fffb96', mag: '#ff2a9d', pur: '#7a2fd0', dark: '#160726',
  grid: '#ff5fd2', gridL: '#ffb8f0',
  marble: '#efe6dc', marbSh: '#b9a9b4', marbD: '#6d5f7a', marbL: '#fffdf8',
};

// 低多边形三角面
function tri(ctx, a, b, c, fill, lw = 0, stroke = 'rgba(0,255,255,0.6)') {
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
  if (lw) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}
function poly(ctx, pts, fill, lw = 0, stroke = 'rgba(1,205,254,0.7)') {
  ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
  if (lw) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

// 低多边形棕榈
function palm(ctx, x, yb, h, lean, s = 1) {
  // 干：分段四边形（下宽上窄，弯）
  const segs = 6, ptsL = [], ptsR = [];
  for (let i = 0; i <= segs; i++) {
    const u = i / segs, px = x + lean * u * u * h, py = yb - h * u * 0.72;
    const w = (17 - 9 * u) * s;
    ptsL.push([px - w, py]); ptsR.push([px + w, py]);
  }
  for (let i = 0; i < segs; i++) {
    tri(ctx, ptsL[i], ptsR[i], ptsR[i + 1], i % 2 ? '#3a1a5e' : '#2a1048', 1.4);
    tri(ctx, ptsL[i], ptsR[i + 1], ptsL[i + 1], i % 2 ? '#241040' : '#1e0c38', 1.4);
  }
  // 叶：7 片，每片 2~3 个三角
  const tx = x + lean * h, ty = yb - h * 0.72;
  for (let k = 0; k < 7; k++) {
    const a = -Math.PI * 0.98 + k * 0.4, L = (150 - Math.abs(k - 3) * 10) * s;
    const mx = tx + Math.cos(a) * L * 0.55, my = ty + Math.sin(a) * L * 0.55 - 28 * s;
    const ex = tx + Math.cos(a) * L, ey = ty + Math.sin(a) * L * 0.72 + 36 * s;
    const wv = 22 * s;
    const p0 = [tx, ty], p1 = [mx, my - wv], p2 = [ex, ey], p3 = [mx, my + wv * 0.6];
    const col = k % 2 ? '#ff5ec8' : '#7a2fd0';
    tri(ctx, p0, p1, p2, col, 1.4, 'rgba(1,205,254,0.55)');
    tri(ctx, p0, p3, p2, k % 2 ? '#c03aa0' : '#55209a', 1.4, 'rgba(1,205,254,0.55)');
  }
}

// 大理石胸像（低多边形分面；turn 0..1 头随骑手转动）
function bust(ctx, x, yb, s, turn) {
  ctx.save(); ctx.translate(x, yb); ctx.scale(s, s);
  // 方柱底座（大理石，三面）
  poly(ctx, [[-46, 0], [46, 0], [46, -46], [-46, -46]], '#d9cfd0', 1.6);
  poly(ctx, [[-46, 0], [46, 0], [30, 14], [-30, 14]], V.marbSh, 1.6);
  poly(ctx, [[-46, -46], [46, -46], [40, -58], [-40, -58]], V.marbL, 1.6);
  // 肩胸（分面）
  poly(ctx, [[-52, -58], [-40, -124], [-8, -140], [10, -140], [42, -124], [52, -58]], V.marble, 1.8);
  tri(ctx, [-52, -58], [-40, -124], [-26, -86], V.marbSh, 1.4);
  tri(ctx, [-40, -124], [-8, -140], [-26, -86], '#d8cdc8', 1.4);
  tri(ctx, [-8, -140], [10, -140], [0, -102], V.marbSh, 1.4);
  tri(ctx, [10, -140], [42, -124], [22, -96], '#e4d9d2', 1.4);
  tri(ctx, [42, -124], [52, -58], [26, -84], V.marbSh, 1.4);
  tri(ctx, [-52, -58], [-26, -86], [0, -74], '#d2c6c6', 1.4);
  tri(ctx, [0, -74], [-26, -86], [0, -102], V.marbSh, 1.4);
  tri(ctx, [0, -74], [0, -102], [26, -84], '#e9dfd6', 1.4);
  tri(ctx, [0, -74], [26, -84], [52, -58], '#cdc1c4', 1.4);
  // 颈
  poly(ctx, [[-16, -140], [-13, -168], [13, -168], [16, -140]], '#e6dbd2', 1.6);
  // 头（随 turn 平移/转向：低多边形）
  const tx = 12 * (turn - 0.5) * 2, tilt = 0.10 * (turn - 0.5) * 2;
  ctx.save(); ctx.translate(tx * 0.30, 0); ctx.rotate(tilt * 0.5);
  // 颅顶/额/颊/颌（分面）
  poly(ctx, [[-22, -168], [-24, -204], [-4, -224], [16, -214], [22, -186], [14, -168]], V.marble, 1.8);
  tri(ctx, [-22, -168], [-24, -204], [-10, -186], V.marbSh, 1.4);
  tri(ctx, [-10, -186], [-24, -204], [-4, -224], '#dcd1cb', 1.4);
  tri(ctx, [-4, -224], [-10, -186], [8, -196], V.marbL, 1.4);
  tri(ctx, [16, -214], [-4, -224], [8, -196], V.marble, 1.4);
  tri(ctx, [22, -186], [16, -214], [10, -196], '#d6cac6', 1.4);
  tri(ctx, [14, -168], [22, -186], [10, -196], V.marbSh, 1.4);
  // 侧脸（鼻梁 + 鼻尖 + 唇 + 下巴）—— 三角刻面
  tri(ctx, [10, -196], [26, -188], [16, -178], V.marble, 1.6);   // 鼻
  tri(ctx, [16, -178], [26, -180], [18, -172], V.marbSh, 1.4);
  tri(ctx, [8, -196], [26, -188], [24, -184], V.marbL, 1.2);
  tri(ctx, [12, -172], [18, -172], [14, -164], '#d8cdc8', 1.4);   // 唇/颌
  // 眼（凹面三角 + 眉骨）
  tri(ctx, [2, -198], [14, -200], [10, -190], '#a99aac', 1.4);
  tri(ctx, [4, -194], [11, -194], [8, -191], '#3a2f46', 1.2);
  tri(ctx, [-8, -206], [10, -210], [16, -202], '#e2d8d2', 1.4);
  // 卷发（三块凸面）
  tri(ctx, [-24, -204], [-30, -218], [-10, -216], '#cfc3c0', 1.4);
  tri(ctx, [-10, -216], [-12, -228], [6, -226], '#e8ded6', 1.4);
  tri(ctx, [6, -226], [4, -238], [18, -222], V.marbL, 1.4);
  ctx.restore();
  ctx.restore();
}

// 静态底：天空 + 巨日 + 远山 + 网格（网格动态在 draw 里画）
function base() {
  return K.layer('s18-base', 1000, 1000, (g) => {
    // 天
    const sg = g.createLinearGradient(0, 0, 0, 540);
    sg.addColorStop(0, '#12062c'); sg.addColorStop(0.28, '#3a1366'); sg.addColorStop(0.55, '#8a2f95'); sg.addColorStop(0.78, '#ff5fc0'); sg.addColorStop(1, '#ffb46a');
    g.fillStyle = sg; g.fillRect(0, 0, 1000, 540);
    // 星点
    const rd = K.mulberry32(18);
    for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,255,255,${(0.2 + rd() * 0.5).toFixed(2)})`; const x = rd() * 1000, y = rd() * 260; g.fillRect(x, y, 2.2, 2.2); }
    // 巨日（渐变圆 + 下半横切条）
    const cx = 500, cy = 400, R = 210;
    const sunG = g.createLinearGradient(0, cy - R, 0, cy + R);
    sunG.addColorStop(0, '#fffb96'); sunG.addColorStop(0.45, '#ffb347'); sunG.addColorStop(0.75, '#ff5fa2'); sunG.addColorStop(1, '#ff2a9d');
    g.save();
    g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.clip();
    g.fillStyle = sunG; g.fillRect(cx - R, cy - R, R * 2, R * 2);
    // 横向切片（由下往上变细）
    g.fillStyle = '#2a0f52';
    for (let k = 0; k < 9; k++) {
      const yy = cy + 26 + k * 22, hh = 4 + k * 2.4;
      g.globalAlpha = 0.95; g.fillRect(cx - R, yy, R * 2, hh);
    }
    g.restore();
    // 日光光晕
    const halo = g.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * 1.8);
    halo.addColorStop(0, 'rgba(255,140,200,0.35)'); halo.addColorStop(1, 'rgba(255,140,200,0)');
    g.fillStyle = halo; g.fillRect(0, 120, 1000, 460);
    // 远山（低多边形线框山，两排）
    for (const [bx, bw, bh, col] of [[90, 220, 130, '#2a1050'], [330, 260, 90, '#200c40'], [640, 240, 140, '#2a1050'], [880, 200, 100, '#200c40']]) {
      const baseY = 540;
      tri(g, [bx - bw / 2, baseY], [bx, baseY - bh], [bx + bw / 2, baseY], col, 1.8, 'rgba(1,205,254,0.5)');
      // 山体折线
      g.strokeStyle = 'rgba(1,205,254,0.35)'; g.lineWidth = 1.4;
      g.beginPath(); g.moveTo(bx - bw * 0.18, baseY); g.lineTo(bx, baseY - bh * 0.55); g.lineTo(bx + bw * 0.2, baseY); g.stroke();
      g.beginPath(); g.moveTo(bx - bw * 0.34, baseY - bh * 0.2); g.lineTo(bx, baseY - bh); g.stroke();
    }
    // 地平带（亮粉 → 紫）
    const hg = g.createLinearGradient(0, 536, 0, 560);
    hg.addColorStop(0, '#ff8fd8'); hg.addColorStop(1, '#3a1366');
    g.fillStyle = hg; g.fillRect(0, 536, 1000, 26);
    // 地板底色（紫黑渐变）
    const fg = g.createLinearGradient(0, 560, 0, 1000);
    fg.addColorStop(0, '#3a0f5e'); fg.addColorStop(0.5, '#1e0838'); fg.addColorStop(1, '#0c0320');
    g.fillStyle = fg; g.fillRect(0, 560, 1000, 440);
    // 漂浮低多边形（三角/菱形，静态位置）
    for (const [dx, dy, ds, col] of [[160, 150, 26, '#01cdfe'], [820, 210, 30, '#fffb96'], [700, 110, 18, '#05ffa1'], [300, 90, 20, '#ff71ce']]) {
      tri(g, [dx, dy - ds], [dx + ds * 0.86, dy + ds * 0.5], [dx - ds * 0.86, dy + ds * 0.5], col, 0);
      g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(dx, dy - ds); g.lineTo(dx + ds * 0.86, dy + ds * 0.5); g.lineTo(dx - ds * 0.86, dy + ds * 0.5); g.closePath(); g.stroke();
    }
  });
}

// 透视网格（每帧：横线由远及近推进，纵线汇聚消失点）
function grid(ctx, local, global) {
  const vy = 548, cx = 500;
  ctx.save();
  ctx.strokeStyle = V.grid; ctx.lineWidth = 2.2; ctx.globalAlpha = 0.85;
  // 横线（透视间距 + 滚动）
  const N = 16, sp = ((local * 0.42) % 1);
  for (let i = 0; i < N; i++) {
    const u = (i + sp) / N, yy = vy + Math.pow(u, 2.6) * 430 + 4;
    if (yy > 990) continue;
    ctx.globalAlpha = 0.25 + 0.7 * u;
    ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(1000, yy); ctx.stroke();
  }
  // 纵线（从消失点放射）
  ctx.strokeStyle = V.grid; ctx.globalAlpha = 0.75;
  for (let k = -14; k <= 14; k++) {
    const bx = cx + k * 150;
    ctx.beginPath(); ctx.moveTo(cx + k * 6, vy); ctx.lineTo(bx, 1000); ctx.stroke();
  }
  ctx.restore();
  // 消失点辉光
  const gl = ctx.createRadialGradient(cx, vy, 0, cx, vy, 190);
  gl.addColorStop(0, 'rgba(255,140,220,0.55)'); gl.addColorStop(1, 'rgba(255,140,220,0)');
  ctx.fillStyle = gl; ctx.fillRect(cx - 190, vy - 190, 380, 380);
}

// —— 蒸汽波鹈鹕骑手（霓虹描边 + 分面）——
function vaporRider(ctx, p, f) {
  const L = '#160726';
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // 车轮（霓虹青/粉环 + 辐）
  for (const w of [p.rear, p.front]) {
    ctx.strokeStyle = V.gridL; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(w.x, w.y, w.r - 6, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#5a1a8a'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(w.x, w.y, w.r - 6, 0, TAU); ctx.stroke();
    ctx.strokeStyle = V.cyan; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.arc(w.x, w.y, w.r - 6, 0, TAU); ctx.stroke();
    ctx.strokeStyle = V.cyan; ctx.lineWidth = 2.4;
    for (let k = 0; k < 8; k++) { const a = w.a + k * TAU / 8; ctx.beginPath(); ctx.moveTo(w.x + Math.cos(a) * 7, w.y + Math.sin(a) * 7); ctx.lineTo(w.x + Math.cos(a) * (w.r - 12), w.y + Math.sin(a) * (w.r - 12)); ctx.stroke(); }
    // 发光毂
    ctx.fillStyle = V.mag; ctx.beginPath(); ctx.arc(w.x, w.y, 10, 0, TAU); ctx.fill();
    ctx.strokeStyle = V.yel; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(w.x, w.y, 10, 0, TAU); ctx.stroke();
  }
  // 车架（粉紫 + 青霓虹）
  for (const [col, lw] of [[L, 13], [V.pur, 8], [V.cyan, 2.4]]) {
    ctx.strokeStyle = col; ctx.lineWidth = lw;
    for (const [a, b] of p.frame) { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
  }
  // 腿（分面色）
  for (const lg of [p.thighL, p.thighR]) {
    ctx.strokeStyle = L; ctx.lineWidth = 20; ctx.beginPath(); ctx.moveTo(lg[0].x, lg[0].y); ctx.lineTo(lg[1].x, lg[1].y); ctx.lineTo(lg[2].x, lg[2].y); ctx.stroke();
    ctx.strokeStyle = '#ff9ee2'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(lg[0].x, lg[0].y); ctx.lineTo(lg[1].x, lg[1].y); ctx.lineTo(lg[2].x, lg[2].y); ctx.stroke();
  }
  // 尾（三个三角，粉黄）
  for (let k = 0; k < 3; k++) {
    ctx.fillStyle = [V.yel, V.mag, V.cyan][k]; ctx.strokeStyle = L; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(356, 424 + k * 9); ctx.lineTo(286 - k * 6, 402 + k * 15); ctx.lineTo(302, 428 + k * 15); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  // 身（白粉分面）
  ctx.save(); ctx.translate(398, 434); ctx.rotate(-0.2);
  poly(ctx, [[62, -4], [18, -46], [-34, -42], [-62, -6], [-36, 34], [22, 34]], '#ffe6f6', 4, L);
  tri(ctx, [-62, -6], [-34, -42], [-10, -6], '#ffc2ea', 0);
  tri(ctx, [-34, -42], [18, -46], [-10, -6], '#fff2fb', 0);
  tri(ctx, [18, -46], [62, -4], [18, -6], '#ffd4f0', 0);
  tri(ctx, [-62, -6], [-10, -6], [-36, 34], '#ffb0e2', 0);
  tri(ctx, [-10, -6], [22, 34], [-36, 34], '#ffd0ee', 0);
  tri(ctx, [-10, -6], [18, -6], [22, 34], '#ffe0f4', 0);
  tri(ctx, [18, -6], [62, -4], [22, 34], '#ffc6ea', 0);
  // 翼（紫蓝分面，霓虹边）
  poly(ctx, [[44, -8], [14, -40], [-24, -34], [-46, -4], [-20, 20], [26, 18]], '#6a2fd0', 3.4, V.cyan);
  tri(ctx, [-46, -4], [-24, -34], [-8, -4], '#8a4fe8', 0);
  tri(ctx, [14, -40], [44, -8], [14, -4], '#a070ff', 0);
  tri(ctx, [-46, -4], [-8, -4], [-20, 20], '#54209e', 0);
  tri(ctx, [-8, -4], [26, 18], [-20, 20], '#7a3fe0', 0);
  tri(ctx, [-8, -4], [14, -4], [26, 18], '#5c28b0', 0);
  tri(ctx, [14, -4], [44, -8], [26, 18], '#8a55ee', 0);
  ctx.fillStyle = L; ctx.beginPath(); ctx.ellipse(0, 0, 62, 40, 0, 0, TAU); ctx.lineWidth = 4; ctx.strokeStyle = L; ctx.stroke(); ctx.restore();
  // 颈（S，粉白）
  const nk = K.quadPts({ x: p.neckA.x - 2, y: p.neckA.y + 4 }, { x: p.neckA.x + 26, y: p.neckA.y - 40 }, { x: p.head.x + 2, y: p.head.y + 52 }, 10);
  ctx.strokeStyle = L; ctx.lineWidth = 32; ctx.beginPath(); nk.forEach((q, k) => (k ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.stroke();
  ctx.strokeStyle = '#ffe0f4'; ctx.lineWidth = 24; ctx.beginPath(); nk.forEach((q, k) => (k ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.stroke();
  ctx.strokeStyle = '#ffb0e2'; ctx.lineWidth = 6; ctx.beginPath(); nk.forEach((q, k) => (k ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.stroke();
  // 头（分面）
  ctx.save(); ctx.translate(p.head.x, p.head.y);
  poly(ctx, [[22, 2], [16, -20], [-6, -24], [-22, -8], [-18, 14], [6, 20]], '#ffe9f8', 4, L);
  tri(ctx, [-22, -8], [-6, -24], [-4, 2], '#ffc2ea', 0);
  tri(ctx, [-6, -24], [16, -20], [-4, 2], '#fff4fc', 0);
  tri(ctx, [-22, -8], [-4, 2], [-18, 14], '#ffb0e2', 0);
  tri(ctx, [-4, 2], [6, 20], [-18, 14], '#ffd6f0', 0);
  tri(ctx, [-4, 2], [22, 2], [6, 20], '#ffe0f4', 0);
  tri(ctx, [16, -20], [22, 2], [2, 0], '#ffccee', 0);
  // 冠羽（三支霓虹）
  for (let k = 0; k < 3; k++) { ctx.strokeStyle = [V.cyan, V.mag, V.yel][k]; ctx.lineWidth = 4.4; ctx.beginPath(); ctx.moveTo(-10 + k * 3, -18 + k * 4); ctx.quadraticCurveTo(-28, -38 + k * 5, -44, -26 + k * 8); ctx.stroke(); }
  // 眼（墨镜式墨镜片 + 高光）—— 蒸汽波
  poly(ctx, [[2, -8], [18, -10], [18, 2], [6, 4]], '#160726', 2, V.cyan);
  ctx.fillStyle = V.cyan; ctx.fillRect(5, -6, 4, 2);
  ctx.restore();
  // 喉囊（粉橙）+ 喙（黄）
  ctx.fillStyle = '#ff7fb8'; ctx.strokeStyle = L; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(p.head.x + 12, p.head.y + 5); ctx.lineTo(p.billTipL.x, p.billTipL.y); ctx.quadraticCurveTo(p.pouchBottom.x, p.pouchBottom.y + 14, p.head.x + 2, p.head.y + 20); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = V.yel; ctx.strokeStyle = L;
  ctx.beginPath(); ctx.moveTo(p.head.x + 10, p.head.y - 8); ctx.lineTo(p.billTipU.x, p.billTipU.y); ctx.lineTo(p.billTipL.x - 2, p.billTipL.y - 5); ctx.lineTo(p.head.x + 11, p.head.y + 3); ctx.closePath(); ctx.fill(); ctx.stroke();
  // 翅扶把
  ctx.strokeStyle = L; ctx.lineWidth = 17; ctx.beginPath(); ctx.moveTo(p.shoulder.x, p.shoulder.y); ctx.quadraticCurveTo(p.elbow.x, p.elbow.y + 8, p.grip.x, p.grip.y); ctx.stroke();
  ctx.strokeStyle = '#ffe0f4'; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(p.shoulder.x, p.shoulder.y); ctx.quadraticCurveTo(p.elbow.x, p.elbow.y + 8, p.grip.x, p.grip.y); ctx.stroke();
  ctx.fillStyle = V.cyan; ctx.beginPath(); ctx.arc(p.grip.x + 2, p.grip.y, 6, 0, TAU); ctx.fill();
  ctx.restore();
}

export function draw(ctx, local, global) {
  ctx.drawImage(base(), 0, 0);
  grid(ctx, local, global);

  // 低多边形棕榈（左右各两株，前景）
  palm(ctx, 82, 700, 300, 0.30, 1.04);
  palm(ctx, 168, 690, 232, -0.22, 0.86);
  palm(ctx, 922, 696, 286, -0.30, 1.0);
  palm(ctx, 846, 690, 210, 0.24, 0.8);

  // 胸像（右侧，旁观；第 2 小节头随骑手转）
  const turn = 0.5 + 0.5 * K.sstep(K.clamp((local - 1.8) / 0.6)) * (1 - K.sstep(K.clamp((local - 4.2) / 0.5))) * Math.cos(local * 1.1);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(806, 706, 96, 12, 0, 0, TAU); ctx.fill();
  bust(ctx, 800, 700, 0.96, K.clamp(turn, 0, 1));

  // 骑手（色散：青/粉偏移各一层，再叠正层）
  const p = pose(global);
  const rx = 300 + 260 * (local / 6), ry = 700;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55;
  const drawR = (dx, dy) => { ctx.save(); ctx.translate(rx + dx, ry + dy); ctx.scale(0.70, 0.70); ctx.translate(-500, -700); vaporRider(ctx, p, 0); ctx.restore(); };
  ctx.filter = 'none';
  ctx.restore();
  // 正层
  ctx.save(); ctx.translate(rx, ry); ctx.scale(0.70, 0.70); ctx.translate(-500, -700);
  // 霓虹外晕
  ctx.save(); ctx.shadowColor = 'rgba(1,205,254,0.9)'; ctx.shadowBlur = 18; ctx.globalAlpha = 0.45; vaporRider(ctx, p, 0); ctx.restore();
  vaporRider(ctx, p, 0);
  ctx.restore();

  // VHS 叠层：色散细条 + 扫描线 + 时间码
  ctx.save();
  ctx.globalAlpha = 0.18; ctx.fillStyle = '#000';
  for (let y = 0; y < 1000; y += 5) ctx.fillRect(0, y, 1000, 2);
  // 偶发横向错位条
  const gl = Math.floor(local * 7) % 5;
  if (gl === 2) {
    const gy = 160 + ((Math.floor(local * 7) * 137) % 400);
    ctx.globalAlpha = 0.5; ctx.fillStyle = '#01cdfe'; ctx.fillRect(0, gy, 1000, 8);
    ctx.fillStyle = '#ff71ce'; ctx.fillRect(0, gy + 8, 1000, 4);
  }
  ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.85;
  ctx.font = '600 24px monospace'; ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.textBaseline = 'top';
  ctx.fillText('PLAY ▶', 34, 34);
  ctx.fillText('SP  00:' + String(10 + Math.floor(local)).padStart(2, '0') + ':' + String(Math.floor((local * 60) % 60)).padStart(1, '0').padStart(2, '0'), 34, 68);
  ctx.restore();
  K.vignette(ctx, 1000, 1000, 0.30, '16,2,40');
}

export const roadTint = 'rgba(150,40,140,0.9)';
