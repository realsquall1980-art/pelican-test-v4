// 16 8-bit 像素游戏（1980s）：横版过关画面，有限调色板，像素鹈鹕骑车跳过坑洞，吃到金币，强拍时弹出「1UP」。
// 画法：先在 250×250 小画布按 8 色 NES 调色板作画，再最近邻放大到 1000×1000（真像素）；内部量化 8 帧/秒，镜头不动。
import * as K from '../kit/index.js';

const C = {
  sky: '#5c94fc', white: '#fcfcfc', black: '#000000', brown: '#c84c0c', brownD: '#7c2c00',
  green: '#00a800', greenD: '#005800', greenL: '#80d010', yellow: '#fcd800', orange: '#fc9838', red: '#d82800', blue: '#3cbcfc', grey: '#bcbcbc',
};
const W = 250, H = 250;
const QPS = 8;                       // 量化 8 帧/秒

// 一次画完 250×250 低分辨率帧
function drawLow(g, local, global, meta) {
  const q = Math.floor(global * QPS) / QPS;
  const ql = Math.floor(local * QPS) / QPS;
  // —— 天 ——
  g.fillStyle = C.sky; g.fillRect(0, 0, W, H);
  // 云（像素块，视差滚动——也按量化步进）
  const scroll = Math.floor(ql * QPS) * 1.6;
  for (const [cx, cy, cw] of [[40, 34, 30], [120, 22, 24], [196, 40, 34], [286, 28, 26]]) {
    const x = Math.round(cx - scroll * 0.35);
    g.fillStyle = C.white;
    g.fillRect(x, cy, cw, 8); g.fillRect(x + 5, cy - 5, cw - 10, 6); g.fillRect(x + cw - 4, cy + 4, 8, 5);
  }
  // 远山（两座，像素阶梯）：按量化滚动
  for (const [hx, hw, hh, col] of [[96, 72, 26, C.green], [236, 66, 22, C.green], [356, 70, 24, C.green], [14, 56, 20, C.green]]) {
    const x = Math.round(hx - scroll * 0.5);
    g.fillStyle = col;
    for (let k = 0; k < hh; k += 2) { const ww = Math.round(hw * (k / hh) * 0.5); g.fillRect(x + ww, 164 - hh + k, hw - ww * 2, 2); }
  }
  // 灌木（近景），量化滚动 1:1
  for (const [bx, bw] of [[20, 46], [300, 40], [420, 52]]) {
    const x = Math.round(bx - scroll);
    g.fillStyle = C.green; g.fillRect(x, 150, bw, 14); g.fillRect(x + 6, 144, bw - 12, 8);
    g.fillStyle = C.greenL; g.fillRect(x + 8, 146, bw - 16, 3);
  }
  // —— 地面（砖块）：坑 112..136 ——
  const gy = 164;
  g.fillStyle = C.green; g.fillRect(0, gy, 112, 6); g.fillRect(136, gy, W - 136, 6);
  g.fillStyle = C.brown; g.fillRect(0, gy + 6, 112, H - gy); g.fillRect(136, gy + 6, W - 136, H - gy);
  g.strokeStyle = C.brownD; g.lineWidth = 1;
  for (let y = gy + 14; y < H; y += 8) { g.beginPath(); g.moveTo(0, y + 0.5); g.lineTo(112, y + 0.5); g.moveTo(136, y + 0.5); g.lineTo(W, y + 0.5); g.stroke(); }
  for (let x = 0; x < W; x += 12) {
    if (x > 104 && x < 144) continue;
    g.beginPath(); g.moveTo(x + 0.5, gy + 6); g.lineTo(x + 0.5, H); g.stroke();
  }
  // 砖块高光 / 草边锯齿
  g.fillStyle = C.greenL;
  for (let x = 0; x < 112; x += 8) g.fillRect(x, gy, 4, 2);
  for (let x = 136; x < W; x += 8) g.fillRect(x, gy, 4, 2);
  // 坑里（黑）
  g.fillStyle = C.black; g.fillRect(112, gy, 24, H - gy);
  // —— 浮空方块（三块：砖纹块 / 硬币块）——
  for (const [bx, kind] of [[60, 0], [86, 1], [158, 0], [184, 1]]) {
    const x = Math.round(bx - scroll);
    g.fillStyle = C.yellow; g.fillRect(x, 104, 16, 16);
    g.fillStyle = C.brownD; g.strokeStyle = C.brownD; g.lineWidth = 1; g.strokeRect(x + 0.5, 104.5, 15, 15);
    g.fillStyle = C.brown; g.fillRect(x + 2, 106, 4, 4); g.fillRect(x + 10, 106, 4, 4); g.fillRect(x + 2, 114, 4, 4); g.fillRect(x + 10, 114, 4, 4);
    if (kind === 1) { g.fillStyle = C.black; g.fillRect(x + 6, 110, 4, 4); }
  }
  // —— 金币（拱形排布在坑上方；被吃到就消失）——
  const jumpT = (ql - 2.25) / 0.85;                     // 跳跃进度 0..1
  const coins = [[116, 92], [121, 80], [127, 74], [133, 80], [138, 92]];
  for (let i = 0; i < coins.length; i++) {
    const [cx, cy] = coins[i];
    // 吃到时刻：跳跃进度到该硬币位置（约 i/4）
    const eatenAt = (i + 0.3) / 5.2;
    if (jumpT > eatenAt && jumpT < 1.4) { if (jumpT < 1.15) drawCoinPop(g, cx, cy, (jumpT - eatenAt) / 0.25); continue; }
    drawCoin(g, cx, cy + Math.round(Math.sin(q * 6 + i) * 1.2), q);
  }
  // —— 鹈鹕骑手（像素精灵）——
  // 位置：按量化步进（x 世界滚动 + 跳跃）
  const px = Math.round(34 + ql * 32 - scroll);
  let py = 0;
  if (jumpT >= 0 && jumpT <= 1) py = Math.round(Math.sin(jumpT * Math.PI) * 34);
  // 起跳/落地瞬间的小尘
  if (jumpT > 0.94 && jumpT < 1.05) { g.fillStyle = C.white; g.fillRect(px - 8, 158, 5, 3); g.fillRect(px + 18, 158, 4, 3); }
  drawPelicanPixel(g, px, 164 - py, q, ql);
  // —— HUD ——
  g.font = 'bold 11px monospace'; g.textBaseline = 'top';
  const hud = (txt, hx, hy) => { g.fillStyle = C.black; g.fillText(txt, hx + 1, hy + 1); g.fillStyle = C.white; g.fillText(txt, hx, hy); };
  hud('PELLICAN', 12, 8); hud('001500', 12, 20);
  hud('WORLD', 100, 8); hud('1-1', 106, 20);
  hud('TIME', 188, 8); hud(String(Math.max(0, 300 - Math.floor(ql * 42))).padStart(3, '0'), 194, 20);
  // 金币计数（小金币 + x05）
  drawCoin(g, 152, 12, q, 5);
  hud('x05', 162, 9);
  // 1UP 弹出（强拍：跳跃顶点 / 第 2 小节）
  const pop = K.window01(ql, 2.55, 4.15, 0.12, 0.3);
  if (pop > 0.02) {
    const yy = Math.round(122 - (ql - 2.55) * 26);
    g.save(); g.globalAlpha = pop;
    g.fillStyle = C.black; g.font = 'bold 16px monospace'; g.fillText('1UP', px + 40, yy + 2);
    g.fillStyle = C.white; g.fillText('1UP', px + 39, yy);
    g.restore();
    // 闪光星
    g.fillStyle = C.yellow;
    const sx = px + 42 + ((Math.floor(ql * QPS) * 7) % 18), sy = yy - 6;
    g.fillRect(sx, sy - 2, 2, 6); g.fillRect(sx - 2, sy, 6, 2);
  }
  // 分数弹出 +200（吃到金币时）
  if (jumpT > 0.5 && jumpT < 1.0) {
    g.save(); g.globalAlpha = 1 - (jumpT - 0.5) * 2;
    g.fillStyle = C.white; g.font = 'bold 9px monospace';
    g.fillText('+200', 116, 58 - Math.round((jumpT - 0.5) * 16));
    g.restore();
  }
}

function drawCoin(g, x, y, q, s = 4) {
  // 旋转金币：宽度随相位变化（4 帧）
  const ph = Math.floor((q * 8) / 2) % 4, w = [4.5, 3.2, 1.6, 3.2][ph];
  const xi = Math.round(x - w), ww = Math.max(2, Math.round(w * 2));
  g.fillStyle = C.brownD; g.fillRect(xi - 1, y - 5, ww + 2, 10);
  g.fillStyle = C.yellow; g.fillRect(xi, y - 4, ww, 8);
  g.fillStyle = C.orange; g.fillRect(xi, y + 2, ww, 2);
  g.fillStyle = C.white; g.fillRect(xi + 1, y - 3, Math.max(1, Math.round(ww * 0.3)), 2);
}
function drawCoinPop(g, x, y, u) {
  g.fillStyle = C.yellow; const r = Math.round(3 + u * 5);
  g.fillRect(x - r, y - 1, r * 2, 2); g.fillRect(x - 1, y - r, 2, r * 2);
}

// —— 像素鹈鹕 + 车 ——
function drawPelicanPixel(g, x, y, q, ql) {
  const ped = Math.floor(q * QPS / 2) % 2;        // 两帧踩踏
  const L = C.black;
  // 车轮（环 9px + 辐）
  for (const wx of [x - 10, x + 16]) {
    g.strokeStyle = L; g.lineWidth = 2.4; g.beginPath(); g.arc(wx, y - 9, 9, 0, K.TAU); g.stroke();
    g.strokeStyle = C.grey; g.lineWidth = 1;
    const a0 = q * K.TAU * 2;
    for (let k = 0; k < 3; k++) { const a = a0 + k * Math.PI / 3; g.beginPath(); g.moveTo(wx, y - 9); g.lineTo(wx + Math.cos(a) * 7, y - 9 + Math.sin(a) * 7); g.stroke(); }
    g.fillStyle = C.grey; g.fillRect(wx - 1, y - 10, 2, 2);
  }
  // 车架
  g.strokeStyle = L; g.lineWidth = 2;
  g.beginPath(); g.moveTo(x - 10, y - 9); g.lineTo(x, y - 22); g.lineTo(x + 14, y - 22); g.lineTo(x + 16, y - 9); g.moveTo(x, y - 22); g.lineTo(x + 2, y - 12); g.moveTo(x + 14, y - 22); g.lineTo(x + 20, y - 28); g.stroke();
  // 尾羽
  g.fillStyle = C.white; g.fillRect(x - 20, y - 30, 8, 4); g.fillRect(x - 24, y - 34, 6, 4);
  // 身（白，圆胖）
  g.fillStyle = C.white; g.fillRect(x - 12, y - 36, 22, 12); g.fillRect(x - 8, y - 40, 14, 6);
  g.strokeStyle = L; g.lineWidth = 1.4; g.strokeRect(x - 12.5, y - 36.5, 23, 13);
  // 翼（灰蓝，两帧微动）
  g.fillStyle = C.blue; g.fillRect(x - 8, y - 36 + ped, 12, 5);
  // 颈
  g.fillStyle = C.white; g.fillRect(x + 6, y - 50, 6, 14); g.strokeRect(x + 6.5, y - 49.5, 6, 14);
  // 头
  g.fillStyle = C.white; g.fillRect(x + 4, y - 58, 12, 10); g.strokeRect(x + 4.5, y - 57.5, 12, 10);
  // 冠羽
  g.fillStyle = C.orange; g.fillRect(x + 2, y - 62, 5, 5);
  // 喙（上：橙黄；下：红喉囊）
  g.fillStyle = C.orange; g.fillRect(x + 14, y - 54, 16, 4);
  g.fillStyle = C.red; g.fillRect(x + 14, y - 50, 12, 7);
  g.strokeStyle = L; g.lineWidth = 1.2; g.strokeRect(x + 14.5, y - 54.5, 16, 4.4); g.strokeRect(x + 14.5, y - 50.5, 12, 7.4);
  // 眼
  g.fillStyle = L; g.fillRect(x + 11, y - 55, 3, 3);
  // 腿（两帧）
  g.strokeStyle = C.orange; g.lineWidth = 2;
  g.beginPath();
  if (ped) { g.moveTo(x - 2, y - 24); g.lineTo(x - 2, y - 14); g.lineTo(x + 2, y - 12); g.moveTo(x + 4, y - 24); g.lineTo(x + 8, y - 16); g.lineTo(x + 6, y - 12); }
  else { g.moveTo(x - 2, y - 24); g.lineTo(x + 2, y - 16); g.lineTo(x - 2, y - 12); g.moveTo(x + 4, y - 24); g.lineTo(x + 2, y - 14); g.lineTo(x + 6, y - 12); }
  g.stroke();
}

export function draw(ctx, local, global, meta) {
  const sc = K.layer('s16-scratch', W, H, () => {});
  const g = sc.getContext('2d');
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
  g.imageSmoothingEnabled = false;
  drawLow(g, local, global, meta);
  g.restore();
  ctx.save(); ctx.imageSmoothingEnabled = false;
  ctx.drawImage(sc, 0, 0, W, H, 0, 0, 1000, 1000);
  ctx.restore();
  // CRT 扫描线（每 6px 一条）+ 微暗角
  ctx.save(); ctx.globalAlpha = 0.10; ctx.fillStyle = '#000';
  for (let y = 0; y < 1000; y += 6) ctx.fillRect(0, y, 1000, 2);
  ctx.restore();
  K.vignette(ctx, 1000, 1000, 0.18, '0,0,0');
}

export const roadTint = 'rgba(60,90,120,0.9)';
