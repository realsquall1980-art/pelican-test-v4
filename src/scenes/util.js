// 版块共用小构件（纹样 / 发光笔 / 网点）：给各时代场景用，不是风格模板，只为省重复。
import * as K from '../kit/index.js';

// 回纹（Greek key / 雷纹）条带：沿 x 方向重复
export function meander(ctx, x, y, w, h, { color = '#1c1a17', lw = 2.4, cell = 26 } = {}) {
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineJoin = 'miter';
  const n = Math.max(1, Math.floor(w / cell)), cw = w / n;
  ctx.beginPath();
  for (let k = 0; k < n; k++) {
    const x0 = x + k * cw, x1 = x0 + cw, q = h * 0.5, t = h * 0.22;
    ctx.moveTo(x0, y + h); ctx.lineTo(x0, y + t); ctx.lineTo(x1 - t, y + t); ctx.lineTo(x1 - t, y + h - t);
    ctx.lineTo(x0 + q, y + h - t); ctx.lineTo(x0 + q, y + q + t * 0.5); ctx.lineTo(x1 - q - t * 0.4, y + q + t * 0.5);
  }
  ctx.stroke(); ctx.restore();
}
// 六瓣团花
export function rosette(ctx, cx, cy, r, { color = '#1c1a17', fill = null, petals = 6, lw = 2 } = {}) {
  ctx.save(); ctx.translate(cx, cy);
  ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.fillStyle = fill || 'transparent';
  for (let k = 0; k < petals; k++) { ctx.save(); ctx.rotate(k * K.TAU / petals); ctx.beginPath(); ctx.ellipse(0, -r * 0.56, r * 0.30, r * 0.44, 0, 0, K.TAU); fill && ctx.fill(); ctx.stroke(); ctx.restore(); }
  ctx.beginPath(); ctx.arc(0, 0, r * 0.2, 0, K.TAU); ctx.fillStyle = fill || color; ctx.fill();
  ctx.restore();
}
// 祥云一笔（圆头三朵）
export function scrollCloud(ctx, x, y, s, { color = '#e9dfc6', alpha = 1, stroke = null, lw = 3 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= alpha;
  ctx.beginPath();
  ctx.moveTo(-46, 8); ctx.bezierCurveTo(-60, -10, -34, -24, -18, -10); ctx.bezierCurveTo(-14, -34, 18, -34, 14, -10);
  ctx.bezierCurveTo(34, -24, 54, -8, 38, 8); ctx.lineTo(52, 12); ctx.lineTo(-54, 12); ctx.closePath();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } else { ctx.fillStyle = color; ctx.fill(); }
  ctx.beginPath(); ctx.arc(-6, 0, 4.2, 0.2, 5.6); ctx.strokeStyle = stroke || color; ctx.lineWidth = lw * 0.8; ctx.stroke();
  ctx.restore();
}
// 网点（Halftone）：点阵按半径变化（给 pop/print 类用）
export function halftone(ctx, x, y, w, h, { step = 14, r0 = 0.6, r1 = 5.5, color = '#111', dir = 'diag', alpha = 1 } = {}) {
  ctx.save(); ctx.fillStyle = color; ctx.globalAlpha *= alpha;
  for (let yy = y; yy < y + h; yy += step) for (let xx = x; xx < x + w; xx += step) {
    const u = dir === 'diag' ? (xx - x + yy - y) / (w + h) : dir === 'v' ? (yy - y) / h : (xx - x) / w;
    const r = K.lerp(r0, r1, u); ctx.beginPath(); ctx.arc(xx, yy, r, 0, K.TAU); ctx.fill();
  }
  ctx.restore();
}
// 发光笔（示波器 / 霓虹）：外晕 → 主线 → 白芯
export function glowStroke(ctx, pts, { color = '#3fe07a', core = '#eaffe8', w = 3.2, glow = 16, alpha = 1, closed = false } = {}) {
  if (!pts || pts.length < 1 || alpha <= 0.004) return;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.globalAlpha *= alpha;
  const path = () => { ctx.beginPath(); pts.forEach((q, k) => (k ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); if (closed) ctx.closePath(); };
  try { ctx.shadowColor = color; ctx.shadowBlur = glow; } catch (e) { /* */ }
  ctx.strokeStyle = color; ctx.lineWidth = w * 2.2; path(); ctx.stroke();
  ctx.shadowBlur = glow * 0.5; ctx.strokeStyle = color; ctx.lineWidth = w; path(); ctx.stroke();
  ctx.shadowBlur = 0; ctx.strokeStyle = core; ctx.lineWidth = Math.max(0.8, w * 0.42); path(); ctx.stroke();
  ctx.restore();
}
// 印章（四字 / 两字）
export function seal(ctx, x, y, size, str, opt) { K.sealStamp(ctx, x, y, size, str, opt); }
