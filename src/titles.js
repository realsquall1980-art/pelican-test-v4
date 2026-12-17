// 20 格标题卡（中文名 + 英文名 + 年代，1080p 可读）。每格一张时代载体风格的牌子。
import * as K from './kit/index.js';
import { SCENES } from './beat/timeline.js';

const ROAD_Y = 830;
const S = (o) => o;   // 占位，让配置块读起来对齐

const CARD = {
  0: { w: 560, h: 150, zh: { fam: K.F.song, weight: 700, color: '#fbecd0' }, en: { fam: K.F.latin, color: '#eccfa1' }, yr: '#dcb47f', scrim: 'rgba(26,12,4,0.52)' },
  1: { w: 540, h: 150, bg: '#eeddba', frame: '#2a2536', lw: 2.4, band: ['#1e5f8a', '#b3392a', '#2f7a4a', '#c9962c'], zh: { fam: K.F.song, weight: 700, color: '#1b2434' }, en: { fam: K.F.latin, color: '#4a3c26' }, yr: '#4a3c26', enColor: '#4a3c26' },
  2: { w: 540, h: 146, bg: 'rgba(12,11,9,0.92)', frame: '#f1ecdf', lw: 2.6, double: true, zh: { fam: K.F.song, weight: 700, color: '#f6f2e6' }, en: { fam: K.F.latin, color: '#d6d0c0' }, yr: '#c6bfad', y: 26, seal: ['拓', '#b23a2a'], sealTR: true },
  3: { w: 540, h: 146, bg: '#f3ead2', frame: '#262219', lw: 1.6, zh: { fam: K.F.kai, weight: 700, color: '#1d1a15' }, en: { fam: K.F.latin, color: '#5a5145' }, yr: '#5a5145', seal: ['白描', '#b23a2a'] },
  4: { w: 540, h: 146, bg: '#ebe2c8', frame: '#3d3527', lw: 1.4, zh: { fam: K.F.kai, weight: 700, color: '#241f17' }, en: { fam: K.F.latin, color: '#5f5646' }, yr: '#5f5646', seal: ['宋', '#b23a2a'] },
  5: { w: 560, h: 146, bg: '#e7d9b4', frame: '#6a4a2a', lw: 2.2, double: true, zh: { fam: K.F.kai, weight: 700, color: '#2c1f12' }, en: { fam: K.F.latin, color: '#6a4a2a' }, yr: '#6a4a2a', seal: ['清', '#9a3b22'] },
  6: { w: 560, h: 152, bg: '#d8c086', frame: '#241708', lw: 4, band: ['#a22a1c', '#1f6f6a', '#d1a02c', '#3a2a14'], dots: true, zh: { fam: K.F.song, weight: 700, color: '#221508' }, en: { fam: K.F.latin, color: '#4a3218' }, yr: '#4a3218' },
  7: { w: 560, h: 150, bg: '#f7eed6', frame: '#b8892c', lw: 3, frame2: '#1f7a6a', rosette: '#c99a34', zh: { fam: K.F.song, weight: 700, color: '#243a2c' }, en: { fam: K.F.latin, color: '#8a6420' }, yr: '#8a6420' },
  8: { w: 560, h: 150, bg: null, scrim: 'rgba(243,236,218,0.55)', zh: { fam: K.F.kai, weight: 700, color: '#15120d' }, en: { fam: K.F.latin, color: '#4a4238' }, yr: '#4a4238', seal: ['八大', '#b23a2a'] },
  9: { w: 560, h: 152, bg: 'rgba(18,11,5,0.88)', frame: '#c8902c', lw: 2, dash: true, gunungan: true, zh: { fam: K.F.song, weight: 700, color: '#f2d596' }, en: { fam: K.F.latin, color: '#c9a25e' }, yr: '#c9a25e' },
  10: { w: 540, h: 146, bg: '#f1e5c5', frame: '#2a2318', lw: 3.4, double: true, zh: { fam: K.F.song, weight: 700, color: '#1e1a14' }, en: { fam: K.F.latin, color: '#3a2f22' }, yr: '#3a2f22', seal: ['浮世絵', '#c0392b'] },
  11: { w: 560, h: 146, bg: 'rgba(14,26,66,0.92)', frame: '#d9b24a', lw: 2.2, swirl: true, zh: { fam: K.F.song, weight: 700, color: '#f6e7a8' }, en: { fam: K.F.latin, color: '#cbd6ea' }, yr: '#cbd6ea' },
  12: { w: 560, h: 150, grad: ['#d0743a', '#7a2d1e'], wobble: true, zh: { fam: K.F.song, weight: 700, color: '#1c0e08' }, en: { fam: K.F.latin, color: '#30140c' }, yr: '#30140c' },
  13: { w: 540, h: 146, bg: 'rgba(6,6,8,0.94)', frame: '#ebe5d6', lw: 2, double: true, zh: { fam: K.F.song, weight: 700, color: '#efe9dc' }, en: { fam: K.F.latin, color: '#b9b2a4' }, yr: '#b9b2a4' },
  14: { w: 540, h: 146, bg: 'rgba(2,12,8,0.92)', frame: '#3fe07a', lw: 1.6, ticks: true, zh: { fam: K.F.mono, weight: 700, color: '#9dffc4' }, en: { fam: K.F.mono, color: '#46c977' }, yr: '#46c977', ch1: true },
  15: { w: 560, h: 150, bg: 'rgba(8,8,22,0.94)', frame: '#ffffff', lw: 4, square: true, hearts: true, zh: { fam: K.F.mono, weight: 700, color: '#ffffff' }, en: { fam: K.F.mono, color: '#ffd24a' }, yr: '#ffd24a' },
  16: { w: 560, h: 156, bg: '#f4f7fb', frame: '#8fa1ba', lw: 1.4, bar: '#3f7fd8', barT: '鹈鹕测试 · 三人小窗', rounded: 10, zh: { fam: K.F.hei, weight: 700, color: '#16202c' }, en: { fam: K.F.mono, color: '#4a5f7a' }, yr: '#4a5f7a' },
  17: { w: 560, h: 146, grad: ['#ff71ce', '#8b5cf6', '#01cdfe'], grid: true, zh: { fam: K.F.song, weight: 700, color: '#ffffff' }, en: { fam: K.F.mono, color: '#f2f2ff' }, yr: '#f2f2ff' },
  18: { w: 560, h: 146, bg: 'rgba(28,29,38,0.95)', frame: 'rgba(255,255,255,0.4)', lw: 2, rounded: 14, barL: '#ff2d55', zh: { fam: K.F.hei, weight: 700, color: '#ffffff' }, en: { fam: K.F.hei, color: '#c9c9d2' }, yr: '#c9c9d2' },
  19: { w: 560, h: 150, bg: 'rgba(13,17,23,0.96)', frame: '#2d3744', lw: 1.5, tab: 'pelican.svg', zh: { fam: K.F.song, weight: 700, color: '#e6edf3' }, en: { fam: K.F.mono, color: '#8b98a8' }, yr: '#8b98a8' },
};

function sealBox(ctx, x, y, str, color, size = 22) {
  const w = Math.max(26, [...str].length * size * 0.94 + 10);
  ctx.fillStyle = color; ctx.fillRect(x, y - size * 0.92, w, size * 1.2);
  K.text(ctx, str, x + w / 2, y + size * 0.02, { size: size * 0.8, fam: K.F.song, weight: 700, color: '#f8eed8', align: 'center' });
  return w;
}

export function draw(ctx, i, local, sx0, sw, a) {
  const c = CARD[i]; if (!c || a <= 0.004) return;
  const meta = SCENES[i];
  const w = c.w, h = c.h, x = sx0 + 26, y = c.y ?? (ROAD_Y - h - 18);
  ctx.save(); ctx.globalAlpha = a;

  // —— 底 ——
  if (c.scrim) { ctx.fillStyle = c.scrim; K.rr(ctx, x - 14, y - 6, w + 28, h + 12, 8); ctx.fill(); }
  if (c.grad) {
    const g = ctx.createLinearGradient(x, y, x + w, y + h); c.grad.forEach((col, k) => g.addColorStop(k / (c.grad.length - 1), col));
    ctx.fillStyle = g; K.rr(ctx, x, y, w, h, c.rounded || 2); ctx.fill();
  } else if (c.bg) { ctx.fillStyle = c.bg; K.rr(ctx, x, y, w, h, c.rounded || 2); ctx.fill(); }
  if (c.band) { const n = 24, bw = (w - 12) / n; for (let k = 0; k < n; k++) { ctx.fillStyle = c.band[k % c.band.length]; ctx.fillRect(x + 6 + k * bw, y + 6, bw - 1, 9); } }
  if (c.grid) { ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.32)'; ctx.lineWidth = 1; for (let k = 1; k < 8; k++) { ctx.beginPath(); ctx.moveTo(x + k * w / 8, y); ctx.lineTo(x + k * w / 8, y + h); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2); ctx.stroke(); ctx.restore(); }
  if (c.bar) {
    ctx.save(); K.rr(ctx, x, y, w, h, c.rounded || 6); ctx.clip();
    ctx.fillStyle = c.bar; ctx.fillRect(x, y, w, 32);
    ['#ff5f57', '#febc2e', '#28c840'].forEach((col, k) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x + 17 + k * 16, y + 16, 4.6, 0, K.TAU); ctx.fill(); });
    K.text(ctx, c.barT, x + 68, y + 21.5, { size: 15, fam: K.F.hei, weight: 700, color: '#fff' });
    ctx.restore(); ctx.globalAlpha = a;
  }
  if (c.tab) {
    ctx.fillStyle = '#161b22'; ctx.fillRect(x, y, w, 30);
    ctx.fillStyle = '#0d1117'; ctx.fillRect(x, y + 30, 168, 3);
    ctx.fillStyle = '#7ee0a0'; ctx.beginPath(); ctx.arc(x + 20, y + 15, 4.2, 0, K.TAU); ctx.fill();
    K.text(ctx, c.tab, x + 32, y + 21, { size: 15, fam: K.F.mono, color: '#c9d1d9' });
    K.text(ctx, 'svg · 预览', x + w - 92, y + 21, { size: 14, fam: K.F.mono, color: '#7a8698' });
    ctx.globalAlpha = a;
  }
  if (c.vaporGrid) {
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1; for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.moveTo(x + k * w / 8, y + h); ctx.lineTo(x + w / 2 + (k - 4) * 40, y + h * 0.62); ctx.stroke(); } ctx.restore();
  }
  if (c.hearts) { for (let k = 0; k < 3; k++) { const hx = x + w - 84 + k * 22, hy = y - 22; ctx.fillStyle = '#e04040'; ctx.fillRect(hx + 4, hy, 8, 4); ctx.fillRect(hx, hy + 4, 16, 6); ctx.fillRect(hx + 2, hy + 10, 12, 3); ctx.fillRect(hx + 5, hy + 13, 6, 3); } }
  if (c.ch1) K.text(ctx, 'CH1 500mV', x + w - 118, y + h - 10, { size: 14, fam: K.F.mono, color: '#3fe07a' });

  // —— 框 / 装饰 ——
  if (c.wobble) {
    ctx.strokeStyle = 'rgba(28,14,8,0.85)'; ctx.lineWidth = 3.2; ctx.beginPath();
    for (let k = 0; k <= 44; k++) { const u = k / 44; const px = x + u * w, py = y + Math.sin(u * 21 + 1) * 2.4; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    for (let k = 1; k <= 22; k++) ctx.lineTo(x + w + Math.sin(k * 0.8) * 2.4, y + k * h / 22);
    for (let k = 1; k <= 44; k++) ctx.lineTo(x + w - k * w / 44, y + h + Math.sin(k * 0.5 + 2) * 2.4);
    for (let k = 1; k <= 22; k++) ctx.lineTo(x - Math.sin(k * 0.8) * 2.4, y + h - k * h / 22);
    ctx.closePath(); ctx.stroke();
  } else if (c.frame) {
    ctx.strokeStyle = c.frame; ctx.lineWidth = c.lw || 2; ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
    if (c.double) { ctx.lineWidth = Math.max(1, (c.lw || 2) * 0.5); ctx.strokeRect(x + 7, y + 7, w - 14, h - 14); }
    if (c.frame2) { ctx.strokeStyle = c.frame2; ctx.lineWidth = 1.2; ctx.strokeRect(x + 9, y + 9, w - 18, h - 18); }
    if (c.ticks) { ctx.lineWidth = 2.8; const L = 14; for (const [cx, cy, dx, dy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) { ctx.beginPath(); ctx.moveTo(cx + dx * L, cy); ctx.lineTo(cx, cy); ctx.lineTo(cx, cy + dy * L); ctx.stroke(); } }
    if (c.square) { ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,0.32)'; ctx.strokeRect(x + 9, y + 9, w - 18, h - 18); }
    if (c.dash) { ctx.setLineDash([4, 6]); ctx.lineWidth = 1.6; ctx.strokeRect(x + 8, y + 8, w - 16, h - 16); ctx.setLineDash([]); }
  }
  if (c.barL) { ctx.fillStyle = c.barL; ctx.fillRect(x + 14, y + 22, 5, h - 44); }
  if (c.gunungan) {
    ctx.save(); ctx.strokeStyle = '#c8902c'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(x + 22, y + h - 16); ctx.quadraticCurveTo(x + 22, y + h * 0.5, x + 20, y + 22); ctx.quadraticCurveTo(x + 44, y + h * 0.44, x + 58, y + h - 16); ctx.closePath(); ctx.stroke();
    for (let k = 0; k < 5; k++) { ctx.fillStyle = '#c8902c'; ctx.beginPath(); ctx.arc(x + 32 + (k % 2) * 14, y + 42 + k * 17, 2.1, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  if (c.swirl) {
    ctx.save(); ctx.translate(x + w - 42, y + 42); ctx.strokeStyle = 'rgba(232,200,96,0.85)'; ctx.lineWidth = 2;
    for (let r = 6; r <= 22; r += 6) { ctx.beginPath(); for (let an = 0; an < 6.4; an += 0.18) { const rr = r + an * 1.05; ctx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } ctx.stroke(); }
    ctx.fillStyle = '#f6e7a8'; ctx.beginPath(); ctx.arc(0, 0, 3.8, 0, 7); ctx.fill(); ctx.restore();
  }
  if (c.rosette) {
    for (const [cx, cy] of [[x + 16, y + 16], [x + w - 16, y + 16], [x + 16, y + h - 16], [x + w - 16, y + h - 16]]) {
      ctx.fillStyle = c.rosette; ctx.beginPath(); for (let k = 0; k < 8; k++) { const r = k % 2 ? 5 : 11, an = k * Math.PI / 4; ctx.lineTo(cx + Math.cos(an) * r, cy + Math.sin(an) * r); } ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#1f7a6a'; ctx.beginPath(); ctx.arc(cx, cy, 3, 0, 7); ctx.fill();
    }
  }
  if (c.dots) { ctx.fillStyle = '#221508'; ctx.fillRect(x + w - 74, y + h - 30, 26, 4); for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.arc(x + w - 68 + k * 14, y + h - 40, 3.6, 0, 7); ctx.fill(); } }

  // —— 字 ——
  const tx = x + 22 + (c.gunungan ? 52 : 0) + (c.barL ? 8 : 0);
  const ty0 = y + (c.bar ? 32 : 0);
  const zhY = ty0 + (c.bar ? 66 : c.tab ? 82 : 62);
  K.text(ctx, meta.zh, tx, zhY, { size: 37, fam: c.zh.fam, weight: c.zh.weight, color: c.zh.color, shadow: c.scrim ? { color: 'rgba(0,0,0,0.5)', dx: 0, dy: 2 } : null });
  K.text(ctx, meta.en.toUpperCase(), tx, zhY + 32, { size: 20, fam: c.en.fam, color: c.en.color, ls: 1 });
  K.text(ctx, `${meta.year}  ·  ${String(i + 1).padStart(2, '0')} / 20`, tx, zhY + 60, { size: 19, fam: c.en.fam, color: c.yr });
  if (c.sealTR && c.seal) { const sw2 = Math.max(26, [...c.seal[0]].length * 22 * 0.94 + 10); sealBox(ctx, x + w - sw2 - 16, y + 44, c.seal[0], c.seal[1], 22); }
  else if (c.seal) sealBox(ctx, tx + (c.seal[0].length > 2 ? 296 : 314), zhY - 6, c.seal[0], c.seal[1], c.seal[0].length > 2 ? 20 : 23);
  ctx.restore();
}
