// 共用绘图工具包（v4 全新实现）。铁律：输出只依赖 (t, seed)；禁止 Math.random / Date.now。
export const TAU = Math.PI * 2;

// ---------- 确定性随机 ----------
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let x = Math.imul(a ^ (a >>> 15), 1 | a);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
export function hash1(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
export function noise2(x, y) {                 // 平滑值噪声 0..1
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const s = (u) => u * u * (3 - 2 * u);
  const h = (a, b) => hash1(a * 157.31 + b * 113.97);
  const u = s(xf), v = s(yf);
  return h(xi, yi) * (1 - u) * (1 - v) + h(xi + 1, yi) * u * (1 - v) + h(xi, yi + 1) * (1 - u) * v + h(xi + 1, yi + 1) * u * v;
}
export const jit = (x, y, amp, s = 0) => (noise2(x * 0.37 + s * 7.7, y * 0.41 + s * 3.3) - 0.5) * 2 * amp;

// ---------- 数学 ----------
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, u) => a + (b - a) * u;
export const sstep = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const easeOut = (u) => 1 - Math.pow(1 - clamp(u), 3);
export const easeIn = (u) => Math.pow(clamp(u), 3);
export const easeInOut = (u) => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
export const easeOutBack = (u) => { u = clamp(u); const c = 1.70158; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
// 0..1 窗口（a→b 内，前后淡入淡出比例 fa/fb）
export function window01(v, a, b, fa = 0.15, fb = 0.15) {
  if (v <= a || v >= b) return 0;
  const w = b - a;
  if (fa > 0 && v < a + fa * w) return (v - a) / (fa * w);
  if (fb > 0 && v > b - fb * w) return (b - v) / (fb * w);
  return 1;
}

// ---------- 颜色 ----------
export function hexRGB(hex) {
  const h = hex.replace('#', '');
  const s = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
}
export const rgba = (hex, a = 1) => { const [r, g, b] = hexRGB(hex); return `rgba(${r},${g},${b},${a})`; };
export const mixHex = (a, b, u) => { const A = hexRGB(a), B = hexRGB(b); return `rgb(${Math.round(lerp(A[0], B[0], u))},${Math.round(lerp(A[1], B[1], u))},${Math.round(lerp(A[2], B[2], u))})`; };

// ---------- 字体与文字 ----------
export const F = {
  song: '"Songti SC","STSong","Noto Serif CJK SC",serif',
  kai: '"Kaiti SC","STKaiti","KaiTi","Songti SC",serif',
  hei: '"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif',
  latin: '"Times New Roman","Georgia","Songti SC",serif',
  mono: '"SF Mono","Menlo","Courier New",monospace',
  round: '"Avenir Next","Helvetica Neue","PingFang SC",sans-serif',
};
export function text(ctx, str, x, y, { size = 40, fam = F.song, weight = 400, color = '#1c1a17', align = 'left', alpha = 1, ls = 0, shadow = null, stroke = null, strokeW = 0, italic = false } = {}) {
  if (alpha <= 0.003 || str === undefined || str === null) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.font = `${italic ? 'italic ' : ''}${weight} ${size}px ${fam}`;
  ctx.textBaseline = 'alphabetic';
  if (ls) {
    // 手排字距，避免 letterSpacing 兼容差异
    const chars = [...String(str)];
    const total = chars.reduce((s, c) => s + ctx.measureText(c).width, 0) + ls * (chars.length - 1);
    let cx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
    const fill = ctx.fillStyle, sa = ctx.textAlign;
    ctx.textAlign = 'left';
    for (const c of chars) {
      if (shadow) { ctx.save(); ctx.fillStyle = shadow.color; ctx.fillText(c, cx + shadow.dx, y + shadow.dy); ctx.restore(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = strokeW; ctx.strokeText(c, cx, y); }
      ctx.fillStyle = color; ctx.fillText(c, cx, y);
      cx += ctx.measureText(c).width + ls;
    }
    ctx.restore(); return;
  }
  ctx.textAlign = align;
  if (shadow) { const sa = ctx.textAlign; ctx.fillStyle = shadow.color; ctx.fillText(str, x + (shadow.dx || 0), y + (shadow.dy || 0)); ctx.textAlign = sa; }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = strokeW; ctx.lineJoin = 'round'; ctx.strokeText(str, x, y); }
  ctx.fillStyle = color; ctx.fillText(str, x, y);
  ctx.restore();
}
// 竖排文字（每字一行）
export function vtext(ctx, str, x, y, { size = 40, fam = F.song, weight = 400, color = '#1c1a17', gap = 1.08, alpha = 1, align = 'center' } = {}) {
  const chars = [...String(str)];
  chars.forEach((c, k) => text(ctx, c, x, y + k * size * gap, { size, fam, weight, color, alpha, align }));
}

// ---------- 路径 ----------
export function poly(ctx, pts, closed = false) {
  if (!pts || !pts.length) return;
  ctx.beginPath();
  pts.forEach((p, k) => (k ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  if (closed) ctx.closePath();
}
export function rr(ctx, x, y, w, h, r) {
  const q = Math.min(r, w / 2, h / 2);
  ctx.beginPath(); ctx.moveTo(x + q, y);
  ctx.arcTo(x + w, y, x + w, y + h, q); ctx.arcTo(x + w, y + h, x, y + h, q);
  ctx.arcTo(x, y + h, x, y, q); ctx.arcTo(x, y, x + w, y, q); ctx.closePath();
}
// Catmull-Rom → 采样点（给笔触用）
export function spline(pts, per = 8, closed = false) {
  const n = pts.length; if (n < 3) return pts.slice();
  const out = [];
  const get = (i) => closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)];
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = get(i - 1), p1 = get(i), p2 = get(i + 1), p3 = get(i + 2);
    for (let k = 0; k < per; k++) {
      const u = k / per, u2 = u * u, u3 = u2 * u;
      out.push({
        x: 0.5 * ((2 * p1.x) + (-p0.x + p2.x) * u + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * u2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * u3),
        y: 0.5 * ((2 * p1.y) + (-p0.y + p2.y) * u + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * u2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * u3),
      });
    }
  }
  if (!closed) out.push(pts[n - 1]);
  return out;
}
export function quadPts(a, c, b, n = 12) {
  const out = [];
  for (let k = 0; k <= n; k++) { const u = k / n, v = 1 - u; out.push({ x: v * v * a.x + 2 * v * u * c.x + u * u * b.x, y: v * v * a.y + 2 * v * u * c.y + u * u * b.y }); }
  return out;
}
export function ellipsePts(cx, cy, rx, ry, n = 28, rot = 0) {
  const out = [], c = Math.cos(rot), s = Math.sin(rot);
  for (let k = 0; k < n; k++) { const a = (k / n) * TAU, x = Math.cos(a) * rx, y = Math.sin(a) * ry; out.push({ x: cx + x * c - y * s, y: cy + x * s + y * c }); }
  return out;
}

// ---------- 缓存离屏纹理（与 t 无关，按 key 缓存） ----------
const _cache = new Map();
export function layer(key, w, h, fn) {
  let c = _cache.get(key);
  if (!c) {
    c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); fn(g, w, h);
    _cache.set(key, c);
    if (_cache.size > 60) _cache.delete(_cache.keys().next().value);
  }
  return c;
}
// 颗粒：亮/暗点（确定性）
export function speckle(ctx, w, h, { seed = 1, n = 2000, light = 0.10, dark = 0.10, x = 0, y = 0, size = 1.6 } = {}) {
  const rnd = mulberry32(seed);
  for (let i = 0; i < n; i++) {
    const px = x + rnd() * w, py = y + rnd() * h, a = rnd(), s = size * (0.5 + rnd());
    ctx.fillStyle = a < 0.5 ? `rgba(255,255,255,${(light * rnd()).toFixed(3)})` : `rgba(0,0,0,${(dark * rnd()).toFixed(3)})`;
    ctx.fillRect(px, py, s, s);
  }
}
export function vignette(ctx, w, h, a = 0.3, color = '10,8,6') {
  const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.32, w / 2, h / 2, Math.max(w, h) * 0.72);
  g.addColorStop(0, `rgba(${color},0)`); g.addColorStop(1, `rgba(${color},${a})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
}
// 纸/绢底（斑驳 + 纤维 + 竖帘纹）
export function paperBase(ctx, w, h, { base = '#efe6d0', mottle = '#d9cdb0', mA = 0.3, seed = 1, fiber = 0.05, dark = false } = {}) {
  ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
  const rnd = mulberry32(seed * 131 + 5);
  for (let i = 0; i < 18; i++) {
    const x = rnd() * w, y = rnd() * h, r = 60 + rnd() * 230, a = mA * (0.18 + rnd() * 0.4) * (dark ? 0.35 : 1);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rgba(mottle, a)); g.addColorStop(1, rgba(mottle, 0));
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  speckle(ctx, w, h, { seed: seed + 11, n: Math.round(w * h / 520), light: fiber, dark: fiber * 1.3 });
  // 帘纹
  ctx.save(); ctx.globalAlpha = dark ? 0.03 : 0.04; ctx.strokeStyle = dark ? '#f7efdc' : '#6f6249'; ctx.lineWidth = 1.1;
  for (let i = 0; i < 7; i++) {
    const y = (i + 0.5 + (rnd() - 0.5) * 0.3) * h / 7;
    ctx.beginPath(); for (let x = 0; x <= w; x += 50) { const yy = y + Math.sin(x * 0.01 + i * 1.3 + seed) * 3; x ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); } ctx.stroke();
  }
  ctx.restore();
}

// ---------- 书法笔触（锥形 + 飞白） ----------
export function inkStroke(ctx, pts, { w = 6, color = '#1a1712', vary = 0.3, alpha = 1, taper = true, halo = null } = {}) {
  if (!pts || pts.length < 2) return;
  ctx.save(); ctx.fillStyle = color; ctx.globalAlpha = alpha;
  let total = 0; const segs = [];
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); segs.push(d); total += d; }
  if (total < 1e-6) { ctx.restore(); return; }
  const prof = taper ? (k) => 0.42 + 0.58 * Math.sin(Math.PI * Math.min(1, k * 1.55)) * (k > 0.78 ? (1 - k) / 0.22 * 0.65 + 0.35 : 1) : () => 1;
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], u = acc / total; acc += segs[i - 1]; const v = acc / total;
    const wA = w * prof(u), wB = w * prof(v), dx = b.x - a.x, dy = b.y - a.y, L = segs[i - 1] || 1, nx = -dy / L, ny = dx / L;
    ctx.beginPath();
    ctx.moveTo(a.x + nx * wA, a.y + ny * wA); ctx.lineTo(b.x + nx * wB, b.y + ny * wB);
    ctx.lineTo(b.x - nx * wB, b.y - ny * wB); ctx.lineTo(a.x - nx * wA, a.y - ny * wA); ctx.closePath(); ctx.fill();
    if (vary > 0) {          // 飞白：沿笔势留出纸色细丝
      const n = Math.max(1, Math.round(L / 10));
      for (let k = 0; k < n; k++) {
        if (hash1(i * 977 + k * 31) > vary) continue;
        const f = (k + hash1(i * 131 + k * 7)) / n, px = a.x + dx * f, py = a.y + dy * f, ww = lerp(wA, wB, f);
        ctx.save(); ctx.globalAlpha = alpha * 0.5; ctx.strokeStyle = 'rgba(245,238,222,0.9)';
        ctx.lineWidth = Math.max(0.4, ww * 0.22);
        ctx.beginPath(); ctx.moveTo(px + nx * ww * 0.3, py + ny * ww * 0.3); ctx.lineTo(px + dx / n * 0.7 + nx * ww * 0.3, py + dy / n * 0.7 + ny * ww * 0.3); ctx.stroke(); ctx.restore();
      }
    }
  }
  ctx.restore();
}

// 朱印
export function sealStamp(ctx, x, y, size, str, { alpha = 0.92, bg = '#a82a1e', fg = '#f6ecd6' } = {}) {
  ctx.save(); ctx.globalAlpha *= alpha;
  ctx.fillStyle = bg;
  if (str.length <= 2) {
    ctx.fillRect(x, y, size, size * (str.length === 1 ? 1 : 1.9));
    vtext(ctx, str, x + size / 2, y + size * 0.78, { size: size * 0.66, fam: F.song, weight: 700, color: fg, gap: 0.95 });
  } else {
    ctx.fillRect(x, y, size, size);
    const half = Math.ceil(str.length / 2);
    vtext(ctx, str.slice(0, half), x + size * 0.70, y + size * 0.30, { size: size * 0.36, fam: F.song, weight: 700, color: fg, gap: 1.0 });
    if (str.length > half) vtext(ctx, str.slice(half), x + size * 0.30, y + size * 0.30, { size: size * 0.36, fam: F.song, weight: 700, color: fg, gap: 1.0 });
  }
  // 斑驳
  const rnd = mulberry32(size * 97 + str.length);
  ctx.fillStyle = fg;
  for (let i = 0; i < 14; i++) { ctx.globalAlpha = 0.55 * rnd(); ctx.fillRect(x + rnd() * size, y + rnd() * size, 1.6 + rnd() * 2, 1.2 + rnd() * 2); }
  ctx.restore();
}
