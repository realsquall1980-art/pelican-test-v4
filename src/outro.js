// 片尾《新闻发布会》12 s：7×3 展墙（前 20 格 = 20 个时代定格，第 21 格 = 空席位）→ 推镜 → 闪光灯 → 字幕 → 最后一拍鹈鹕掠过 + 车铃。
import * as K from './kit/index.js';
import { SCENES, sceneStart, SCENE_DUR } from './beat/timeline.js';
import { getMod } from './scenes/index.js';
import { pose, drawSkel } from './rig/pelican.js';

const COLS = 7, ROWS = 3, CELL = 232, GAP = 14;
const GW = COLS * CELL + (COLS - 1) * GAP;       // 1708 = 1920 的 89%
const GH = ROWS * CELL + (ROWS - 1) * GAP;       // 724
const X0 = (1920 - GW) / 2, Y0 = 104;
const cellRect = (i) => ({ x: X0 + (i % COLS) * (CELL + GAP), y: Y0 + Math.floor(i / COLS) * (CELL + GAP), w: CELL, h: CELL });
const CS = { x: X0 + 6 * (CELL + GAP), y: Y0 + 2 * (CELL + GAP), w: CELL, h: CELL };   // 第 21 格

const thumbs = new Map();
function thumb(i) {
  let c = thumbs.get(i);
  if (c) return c;
  c = document.createElement('canvas'); c.width = CELL; c.height = CELL;
  const g = c.getContext('2d');
  g.save(); g.scale(CELL / 1000, CELL / 1000);
  try { getMod(i).draw(g, 3.0, sceneStart(i) + 3.0, { i, ...SCENES[i] }, { thumb: true }); }
  catch (e) { g.fillStyle = '#3a3128'; g.fillRect(0, 0, 1000, 1000); }
  g.restore();
  thumbs.set(i, c); return c;
}

// —— 第 21 格：新闻发布会空席位（back = 墙 + 空椅；front = 桌 + 5 支无标话筒 + 席卡） ——
function pressBack(ctx, x, y, w, h) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#3d352c'); g.addColorStop(0.62, '#2b241d'); g.addColorStop(1, '#1d1814');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(255,236,206,0.07)'; ctx.fillRect(x, y + h * 0.47, w, 2);
  K.speckle(ctx, w, h, { seed: 77, n: 260, light: 0.05, dark: 0.06, x, y, size: 1.2 });
  // 空椅（靠背圆角 + 坐面 + 两腿）
  const bw = w * 0.30, bx = x + w * 0.35, top = y + h * 0.15, seatY = y + h * 0.43;
  ctx.strokeStyle = '#77664f'; ctx.fillStyle = 'rgba(62,50,36,0.6)'; ctx.lineWidth = 3.4;
  K.rr(ctx, bx, top, bw, seatY - top, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#463724'; K.rr(ctx, bx - 5, seatY, bw + 10, h * 0.05, 4); ctx.fill();
  ctx.strokeStyle = '#8c7a5f'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(bx + 4, seatY + h * 0.05); ctx.lineTo(bx + 4, y + h * 0.72); ctx.moveTo(bx + bw - 4, seatY + h * 0.05); ctx.lineTo(bx + bw - 4, y + h * 0.72); ctx.stroke();
}
function pressFront(ctx, x, y, w, h) {
  const tx0 = x + w * 0.07, tx1 = x + w * 0.93, ty = y + h * 0.64;
  // 桌：台面 + 前挡板 + 桌腿
  ctx.fillStyle = '#6a5030'; ctx.fillRect(tx0, ty, tx1 - tx0, 5);
  ctx.fillStyle = '#523d28'; ctx.fillRect(tx0 + 4, ty + 5, tx1 - tx0 - 8, h * 0.19);
  ctx.fillStyle = 'rgba(255,236,200,0.10)'; ctx.fillRect(tx0 + 4, ty + 5, tx1 - tx0 - 8, 3);
  ctx.fillStyle = '#33271a'; ctx.fillRect(tx0 + 12, ty + 5 + h * 0.19, 7, h * 0.13); ctx.fillRect(tx1 - 19, ty + 5 + h * 0.19, 7, h * 0.13);
  // 5 支话筒（底座 + 杆 + 胶囊 + 网罩带；无任何台标）
  const hs = [0.125, 0.155, 0.135, 0.16, 0.12];
  for (let m = 0; m < 5; m++) {
    const mx = x + w * 0.17 + m * (w * 0.66) / 4, tp = ty - h * hs[m];
    ctx.fillStyle = '#1f1d1a'; ctx.beginPath(); ctx.ellipse(mx, ty, 7.5, 2.6, 0, 0, K.TAU); ctx.fill();
    ctx.strokeStyle = '#8a8277'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(mx, ty); ctx.lineTo(mx, tp + 10); ctx.stroke();
    ctx.fillStyle = '#b8b0a2'; K.rr(ctx, mx - 4.4, tp, 8.8, 13, 4.4); ctx.fill();
    ctx.fillStyle = '#57514a'; ctx.fillRect(mx - 4.4, tp + 4.6, 8.8, 3.2);
  }
  // 席卡「鹈鹕（本人）」
  const pw = w * 0.5, px = x + (w - pw) / 2, py = ty + 8;
  ctx.fillStyle = '#f0e7d1'; ctx.fillRect(px, py, pw, 17);
  ctx.strokeStyle = '#8a7a5c'; ctx.lineWidth = 1.2; ctx.strokeRect(px, py, pw, 17);
  K.text(ctx, '鹈鹕（本人）', x + w / 2, py + 13, { size: 13.5, fam: K.F.song, weight: 700, color: '#1f1c18', align: 'center' });
}

const FLASHES = [4.5, 5.0, 5.5, 6.0];
const TX = [
  { at: 0.5, until: 3.7, s: '截至目前，人类共提交了 20 份答卷。' },
  { at: 7.35, until: 10.15, s: '鹈鹕本人对此尚未发表评论。' },
  { at: 10.7, until: 11.7, s: '——只留下一声车铃。', size: 36 },
];

export function drawOutro(ctx, local, env) {
  // 墙
  const bg = ctx.createLinearGradient(0, 0, 0, 1080);
  bg.addColorStop(0, '#1b1713'); bg.addColorStop(1, '#0e0c0a');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1920, 1080);

  const push = K.easeInOut(K.clamp((local - 4.2) / 3.0, 0, 1));
  const cx = CS.x + CS.w / 2, cy = CS.y + CS.h / 2;
  const z = 1 + (4.3 - 1) * push;
  const fx = K.lerp(960, cx, push), fy = K.lerp(540, cy, push);
  ctx.save();
  ctx.translate(960, 540); ctx.scale(z, z); ctx.translate(-fx, -fy);

  // 展墙：20 格
  for (let i = 0; i < 20; i++) {
    const r = cellRect(i);
    ctx.drawImage(thumb(i), r.x, r.y, r.w, r.h);
    ctx.strokeStyle = '#57422a'; ctx.lineWidth = 4; ctx.strokeRect(r.x - 2, r.y - 2, r.w + 4, r.h + 4);
    ctx.strokeStyle = 'rgba(232,204,150,0.35)'; ctx.lineWidth = 1.5; ctx.strokeRect(r.x + 3, r.y + 3, r.w - 6, r.h - 6);
    ctx.fillStyle = 'rgba(10,8,6,0.55)'; ctx.fillRect(r.x + 5, r.y + r.h - 24, 30, 19);
    K.text(ctx, String(i + 1).padStart(2, '0'), r.x + 11, r.y + r.h - 10, { size: 14, fam: K.F.mono, color: '#efe3c8', weight: 700 });
  }
  // 第 21 格：空席位
  const r21 = CS;
  pressBack(ctx, r21.x, r21.y, r21.w, r21.h);
  // 最后一拍：鹈鹕从席位后方一闪而过（夹在 back 与 front 两层之间 → 被桌子挡住下半）
  if (local >= 10.24 && local <= 11.3) {
    const u = K.clamp((local - 10.25) / 0.95, 0, 1);
    const px = r21.x - 36 + u * (r21.w + 72), py = r21.y + r21.h * 0.37;
    ctx.save(); ctx.beginPath(); ctx.rect(r21.x, r21.y, r21.w, r21.h * 0.63); ctx.clip();
    ctx.strokeStyle = 'rgba(240,226,196,0.5)'; ctx.lineWidth = 2.4;
    for (let k = 0; k < 4; k++) { const yy = py - 36 - k * 9; const len = 34 + k * 10; ctx.beginPath(); ctx.moveTo(px - 62 - len, yy); ctx.lineTo(px - 62, yy); ctx.stroke(); }
    ctx.translate(px, py); ctx.scale(0.215, 0.215); ctx.translate(-500, -700);
    drawSkel(ctx, local * 1.15, { pose: pose(local * 1.15), silhouette: true, silColor: '#f0e4c8', silW: 15 });
    ctx.restore();
  }
  pressFront(ctx, r21.x, r21.y, r21.w, r21.h);
  ctx.strokeStyle = '#8a6a3e'; ctx.lineWidth = 6; ctx.strokeRect(r21.x - 3, r21.y - 3, r21.w + 6, r21.h + 6);
  ctx.strokeStyle = 'rgba(255,228,170,0.5)'; ctx.lineWidth = 1.6; ctx.strokeRect(r21.x + 4, r21.y + 4, r21.w - 8, r21.h - 8);
  ctx.restore();

  // 闪光灯（强拍咔嚓，屏幕层）
  for (const f of FLASHES) {
    const a = K.window01(local, f - 0.03, f + 0.24, 0.18, 0.85);
    if (a > 0.01) { ctx.fillStyle = `rgba(255,252,240,${0.8 * a})`; ctx.fillRect(0, 0, 1920, 1080); }
  }
  // 字幕
  for (const tx of TX) {
    const a = K.window01(local, tx.at, tx.until, 0.2, 0.22);
    if (a > 0.01) K.text(ctx, tx.s, 960, 1020, { size: tx.size || 46, fam: K.F.song, weight: 600, color: '#efe6d2', align: 'center', alpha: a, shadow: { color: 'rgba(0,0,0,0.6)', dx: 0, dy: 2 } });
  }
  // 收尾淡黑
  const fade = K.sstep((local - 11.55) / 0.45);
  if (fade > 0.01) { ctx.fillStyle = `rgba(6,5,4,${0.82 * fade})`; ctx.fillRect(0, 0, 1920, 1080); }
}
export const outroScreenPos = null;
