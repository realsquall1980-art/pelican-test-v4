// 09 八大山人写意（约1690）：寥寥几笔，大片留白，鹈鹕翻着标志性的白眼。
// 画法：淡墨泼身 + 浓墨点睛 + 枯笔飞白；斜石、残荷、双栖鸟；左上题款「鹈鹕」+ 朱印；九成留白。
import * as K from '../kit/index.js';

const INK = '#1b1712';
const INK_D = 'rgba(27,23,18,0.55)';
const INK_L = 'rgba(27,23,18,0.22)';
const PAPER = '#efe5cc';

// 粗笔（提按 + 飞白：多道断续笔触叠成一根）
function brush(ctx, pts, w, { col = INK, alpha = 0.94, dry = 0.0, vary = 0.3, seed = 1 } = {}) {
  K.inkStroke(ctx, pts, { w, color: col, vary, alpha, taper: true });
  if (dry > 0) {
    ctx.save(); ctx.strokeStyle = PAPER; ctx.lineCap = 'round'; ctx.globalAlpha = 0.72 * dry;
    for (let k = 0; k < 3; k++) {
      const off = (K.hash1(seed * 3.1 + k * 7.7) - 0.5) * w * 0.7;
      const seg = pts.map((q, i) => ({ x: q.x + off, y: q.y + off * 0.3 + Math.sin(i * 1.7 + k) * 1.6 }));
      const a = Math.floor(seg.length * (0.1 + k * 0.2)), b = Math.floor(seg.length * (0.5 + k * 0.15));
      K.inkStroke(ctx, seg.slice(a, b), { w: w * 0.16, color: PAPER, vary: 0.5, alpha: 0.9, taper: true });
    }
    ctx.restore();
  }
}
// 墨点（不规则的浓墨团）
function inkBlob(ctx, x, y, r, alpha = 0.85, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = `rgba(27,23,18,${alpha})`;
  const n = 9, pts = [];
  for (let k = 0; k < n; k++) { const a = k / n * K.TAU, rr = r * (0.72 + K.hash1(k * 5.3 + x) * 0.5); pts.push({ x: Math.cos(a) * rr, y: Math.sin(a) * rr * 0.82 }); }
  ctx.beginPath(); pts.forEach((q, k) => (k ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.closePath(); ctx.fill();
  ctx.restore();
}
// 淡墨渲染（湿笔，边缘化开）
function wash(ctx, pts, col = '27,23,18', alpha = 0.16, blur = 8) {
  ctx.save(); ctx.fillStyle = `rgba(${col},${alpha})`;
  ctx.beginPath(); pts.forEach((q, k) => (k ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.closePath();
  ctx.fill(); ctx.restore();
}

// ---------- 纸底（旧宣纸 + 淡渍） ----------
function paper() {
  return K.layer('s09-paper', 1000, 1000, (g) => {
    K.paperBase(g, 1000, 1000, { base: '#efe5cc', mottle: '#d9cdaa', mA: 0.3, seed: 6, fiber: 0.05 });
    // 大片淡墨渍（水痕）
    const r = K.mulberry32(21);
    for (let i = 0; i < 7; i++) {
      const x = r() * 1000, y = r() * 1000, rad = 80 + r() * 160;
      const gr = g.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, `rgba(120,104,74,${(0.05 + r() * 0.05).toFixed(3)})`); gr.addColorStop(1, 'rgba(120,104,74,0)');
      g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
  });
}

// 斜石（淡墨勾 + 湿染 + 浓墨点苔）
function rock(g, cx, cy, w, h, seed, alpha = 1) {
  const r = K.mulberry32(seed);
  const top = [];
  for (let k = 0; k <= 8; k++) {
    const u = k / 8;
    top.push({ x: cx - w * 0.5 + w * u, y: cy - h * (0.34 + 0.3 * Math.sin(u * Math.PI) + (r() - 0.5) * 0.08) });
  }
  const pts = [...top, { x: cx + w * 0.42, y: cy }, { x: cx + w * 0.1, y: cy + h * 0.06 }, { x: cx - w * 0.36, y: cy }];
  // 湿染（右重左轻）
  wash(g, pts, '30,26,20', 0.14 * alpha);
  const gr = g.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
  gr.addColorStop(0, `rgba(30,26,20,${0.03 * alpha})`); gr.addColorStop(1, `rgba(30,26,20,${0.3 * alpha})`);
  g.fillStyle = gr; g.beginPath(); pts.forEach((q, k) => (k ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y))); g.closePath(); g.fill();
  // 勾线（断续枯笔）
  g.save(); g.strokeStyle = INK; g.lineCap = 'round';
  for (let k = 0; k < 3; k++) {
    const a = Math.floor(r() * 5), b = a + 3 + Math.floor(r() * 4);
    const seg = top.slice(a, Math.min(top.length, b + 1));
    if (seg.length > 1) K.inkStroke(g, seg, { w: 5.4 - k * 1.2, color: INK, vary: 0.4, alpha: (0.8 - k * 0.14) * alpha, taper: true });
  }
  // 石面皴笔（两笔斜擦）
  for (let k = 0; k < 3; k++) {
    const sx = cx - w * 0.22 + k * w * 0.2, sy = cy - h * 0.22 + k * 6;
    K.inkStroke(g, [{ x: sx, y: sy }, { x: sx + w * 0.1, y: sy + h * 0.2 }], { w: 3.2, color: INK, vary: 0.5, alpha: 0.56 * alpha, taper: true });
  }
  // 苔点
  for (let k = 0; k < 6; k++) {
    const tx = cx - w * 0.36 + r() * w * 0.7, ty = cy - h * (0.36 + 0.16 * Math.sin((tx - cx + w / 2) / w * Math.PI) + r() * 0.06);
    inkBlob(g, tx, ty, 3 + r() * 3.4, 0.86 * alpha, r() * 3);
  }
  g.restore();
}

// 残荷 / 芦苇（寥寥数笔）
function reed(g, x, y, h, lean, seed, alpha = 1) {
  const r = K.mulberry32(seed);
  const stem = K.spline([{ x, y }, { x: x + lean * 0.4, y: y - h * 0.5 }, { x: x + lean, y: y - h }], 8);
  K.inkStroke(g, stem, { w: 4.4, color: INK, vary: 0.35, alpha: 0.8 * alpha, taper: true });
  // 叶（两片枯叶，一笔侧锋扫出）
  for (let k = 0; k < 2; k++) {
    const bx = x + lean * (0.5 + k * 0.3), by = y - h * (0.48 + k * 0.28);
    const dir = k ? 1 : -1;
    const leaf = [{ x: bx, y: by }, { x: bx + dir * (46 + r() * 20), y: by - 10 + r() * 12 }, { x: bx + dir * (72 + r() * 16), y: by + 16 + r() * 14 }];
    K.inkStroke(g, K.spline(leaf, 8), { w: 15, color: INK, vary: 0.55, alpha: 0.6 * alpha, taper: true });
    K.inkStroke(g, K.spline([{ x: bx, y: by + 6 }, { x: leaf[1].x, y: leaf[1].y + 6 }], 5), { w: 5, color: INK, vary: 0.4, alpha: 0.45 * alpha, taper: true });
  }
  // 莲蓬（一笔点）
  inkBlob(g, x + lean, y - h, 7, 0.72 * alpha, 0.4);
}

export function draw(ctx, local, global) {
  ctx.drawImage(paper(), 0, 0);

  // 梗曲线：第二小节翻白眼（0 → 1 → 0 的慢动作）
  const wf = K.sstep(K.clamp((local - 2.0) / 0.45)) * (1 - K.sstep(K.clamp((local - 4.1) / 0.5)));
  const ph = local * 2.0;

  // —— 斜石（左下 + 右下远岸），留白为主 ——
  rock(ctx, 214, 700, 250, 150, 4, 1);
  rock(ctx, 150, 736, 120, 70, 9, 0.85);
  rock(ctx, 842, 726, 190, 96, 12, 0.8);
  // 远岸淡墨一抹
  wash(ctx, [{ x: 520, y: 716 }, { x: 660, y: 700 }, { x: 800, y: 708 }, { x: 780, y: 724 }, { x: 600, y: 728 }], '30,26,20', 0.10);

  // —— 残荷三株（右后方），芦苇两丛（左后） ——
  reed(ctx, 700, 700, 250, 26, 3, 0.9); reed(ctx, 760, 704, 200, -34, 7, 0.78); reed(ctx, 812, 706, 150, 18, 11, 0.7);
  for (let k = 0; k < 3; k++) {
    const rx = 322 + k * 14, rh = 120 - k * 18;
    K.inkStroke(ctx, K.spline([{ x: rx, y: 706 }, { x: rx + 12 - k * 4, y: 706 - rh * 0.6 }, { x: rx + 26 - k * 8, y: 706 - rh }], 8), { w: 3.6, color: INK, vary: 0.4, alpha: 0.62, taper: true });
  }
  // 天空一只淡墨飞鸟（两笔）
  K.inkStroke(ctx, [{ x: 612, y: 250 }, { x: 630, y: 238 }, { x: 646, y: 246 }], { w: 3.6, color: INK, vary: 0.5, alpha: 0.42, taper: true });

  // —— 鹈鹕（写意）：骑手缓慢前行，车是几笔枯墨 ——
  const rx = 520 + 150 * (local / 6), ry = 706;
  const bob = Math.sin(ph) * 2.2;
  ctx.save(); ctx.translate(rx, ry); ctx.scale(0.78, 0.78); ctx.translate(-500, -700);

  // 车轮：两圈淡墨松环 + 三两根辐
  for (const [wx, wy, wr, a0] of [[352, 630, 70, global * 2 + 0], [530, 630, 70, global * 2 + 1]]) {
    const ring = K.ellipsePts(wx, wy, wr, wr, 30, 0);
    ring.push(ring[0]);
    K.inkStroke(ctx, ring.slice(0, 16), { w: 7, color: INK, vary: 0.5, alpha: 0.62, taper: false });
    K.inkStroke(ctx, ring.slice(15), { w: 6, color: INK, vary: 0.5, alpha: 0.55, taper: false });
    for (let k = 0; k < 4; k++) {
      const a = a0 + k * Math.PI / 2;
      K.inkStroke(ctx, [{ x: wx + Math.cos(a) * 6, y: wy + Math.sin(a) * 6 }, { x: wx + Math.cos(a) * (wr - 6), y: wy + Math.sin(a) * (wr - 6) }], { w: 3.6, color: INK, vary: 0.45, alpha: 0.5, taper: true });
    }
    inkBlob(ctx, wx, wy, 7, 0.78, a0);
  }
  // 车架（三笔）
  K.inkStroke(ctx, K.spline([{ x: 352, y: 630 }, { x: 420, y: 560 }, { x: 470, y: 560 }, { x: 530, y: 630 }], 8), { w: 6.4, color: INK, vary: 0.35, alpha: 0.8, taper: true });
  K.inkStroke(ctx, K.spline([{ x: 420, y: 560 }, { x: 430, y: 600 }, { x: 442, y: 630 }], 6), { w: 5.4, color: INK, vary: 0.35, alpha: 0.76, taper: true });
  K.inkStroke(ctx, K.spline([{ x: 470, y: 560 }, { x: 492, y: 530 }, { x: 520, y: 540 }], 6), { w: 5.4, color: INK, vary: 0.35, alpha: 0.78, taper: true });

  // 腿（两笔，脚在踏板上）
  const pedA = { x: 430 + Math.cos(global * K.TAU) * 26, y: 600 + Math.sin(global * K.TAU) * 26 };
  const pedB = { x: 430 - Math.cos(global * K.TAU) * 26, y: 600 - Math.sin(global * K.TAU) * 26 };
  K.inkStroke(ctx, K.spline([{ x: 420, y: 470 }, { x: 466, y: 520 }, { x: pedA.x, y: pedA.y }], 6), { w: 5.6, color: INK, vary: 0.4, alpha: 0.8, taper: true });
  K.inkStroke(ctx, K.spline([{ x: 412, y: 478 }, { x: 452, y: 530 }, { x: pedB.x, y: pedB.y }], 6), { w: 5.2, color: INK, vary: 0.4, alpha: 0.68, taper: true });
  inkBlob(ctx, pedA.x, pedA.y + 2, 6, 0.7, 0.3); inkBlob(ctx, pedB.x, pedB.y + 2, 6, 0.66, 0.5);

  // 身：淡墨一团（湿笔），背浓腹淡
  const bodyPts = K.ellipsePts(398, 430 + bob, 74, 46, 26, -0.22).map((q) => ({ x: q.x, y: q.y }));
  wash(ctx, bodyPts, '30,26,20', 0.16, 10);
  const bg = ctx.createLinearGradient(360, 380, 450, 480);
  bg.addColorStop(0, 'rgba(27,23,18,0.30)'); bg.addColorStop(0.6, 'rgba(27,23,18,0.16)'); bg.addColorStop(1, 'rgba(27,23,18,0.04)');
  ctx.fillStyle = bg; ctx.beginPath(); bodyPts.forEach((q, k) => (k ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.closePath(); ctx.fill();
  // 身轮廓：两笔（背一笔浓、腹一笔淡）
  K.inkStroke(ctx, K.spline([{ x: 330, y: 440 + bob }, { x: 360, y: 392 + bob }, { x: 432, y: 388 + bob }, { x: 464, y: 420 + bob }].slice(0, 4), 8), { w: 8.6, color: INK, vary: 0.45, alpha: 0.88, taper: true });
  K.inkStroke(ctx, K.spline([{ x: 334, y: 456 + bob }, { x: 372, y: 482 + bob }, { x: 424, y: 478 + bob }, { x: 456, y: 446 + bob }], 8), { w: 5.2, color: INK, vary: 0.5, alpha: 0.46, taper: true });
  // 尾（两撇）
  K.inkStroke(ctx, K.spline([{ x: 336, y: 430 + bob }, { x: 300, y: 414 + bob }, { x: 276, y: 422 + bob }], 6), { w: 13, color: INK, vary: 0.55, alpha: 0.62, taper: true });
  K.inkStroke(ctx, K.spline([{ x: 340, y: 446 + bob }, { x: 306, y: 442 + bob }, { x: 288, y: 452 + bob }], 6), { w: 9, color: INK, vary: 0.5, alpha: 0.44, taper: true });

  // 翼：一笔拖墨（浓墨，枯笔飞白）
  brush(ctx, K.spline([{ x: 446, y: 404 + bob }, { x: 404, y: 394 + bob }, { x: 368, y: 408 + bob }, { x: 334, y: 436 + bob }], 10), 24, { alpha: 0.88, dry: 0.28, seed: 5 });
  K.inkStroke(ctx, K.spline([{ x: 430, y: 424 + bob }, { x: 392, y: 428 + bob }, { x: 356, y: 444 + bob }], 8), { w: 6.4, color: INK, vary: 0.55, alpha: 0.6, taper: true });

  // 颈：一笔 S 形浓墨
  K.inkStroke(ctx, K.spline([{ x: 448, y: 424 + bob }, { x: 486, y: 388 + bob }, { x: 480, y: 330 + bob }, { x: 502, y: 296 + bob }], 10), { w: 21, color: INK, vary: 0.42, alpha: 0.9, taper: true });
  K.inkStroke(ctx, K.spline([{ x: 452, y: 412 + bob }, { x: 474, y: 384 + bob }, { x: 468, y: 334 + bob }, { x: 492, y: 306 + bob }], 10), { w: 7.4, color: PAPER, vary: 0.4, alpha: 0.35, taper: true });

  // 头（一团浓墨点 + 一点高光）
  inkBlob(ctx, 508, 288 + bob, 17, 0.92, 0.2);
  // 喙：上喙一横（浓墨长笔）+ 喉囊一笔（淡墨兜）
  K.inkStroke(ctx, K.spline([{ x: 522, y: 286 + bob }, { x: 560, y: 280 + bob }, { x: 606, y: 274 + bob }], 6), { w: 11, color: INK, vary: 0.4, alpha: 0.9, taper: true });
  K.inkStroke(ctx, K.spline([{ x: 520, y: 300 + bob }, { x: 556, y: 318 + bob }, { x: 600, y: 280 + bob }], 8), { w: 15, color: INK, vary: 0.55, alpha: 0.42, taper: true });
  K.inkStroke(ctx, K.spline([{ x: 530, y: 300 + bob }, { x: 562, y: 306 + bob }, { x: 588, y: 288 + bob }], 6), { w: 4.4, color: INK, vary: 0.5, alpha: 0.5, taper: true });

  // 眼：八大山人式「白眼」——圆圈留白，瞳子滚到上缘（wf=1 时几乎朝上翻）
  const ey = 282 + bob, ex = 518;
  const whiteEye = 1;
  if (whiteEye) {
    ctx.save();
    // 眼白（纸色填 + 墨圈）
    ctx.fillStyle = PAPER; ctx.beginPath(); ctx.ellipse(ex, ey, 11.5, 11, 0, 0, K.TAU); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3.6; ctx.beginPath(); ctx.ellipse(ex, ey, 11.5, 11, 0, 0, K.TAU); ctx.stroke();
    // 瞳子：中心 → 上缘（翻白眼）
    const px = ex - 2 + 5.4 * wf, py = ey - 1 - 6.6 * wf;
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(px, py, 3.9, 0, K.TAU); ctx.fill();
    // 翻白眼时加一道上眼睑弧
    ctx.strokeStyle = INK; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(ex - 15, ey - 10 - 4.5 * wf); ctx.quadraticCurveTo(ex, ey - 19 - 2.2 * wf, ex + 15, ey - 11 - 4.5 * wf); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // —— 落款（左上竖题 + 朱印），留白处 ——
  K.vtext(ctx, '鹈鹕', 128, 176, { size: 54, fam: K.F.kai, weight: 700, color: INK, gap: 1.06 });
  K.vtext(ctx, '八大山人意', 124, 320, { size: 24, fam: K.F.kai, weight: 400, color: INK_D, gap: 1.04 });
  K.sealStamp(ctx, 104, 470, 34, '白眼', { bg: '#a52f22' });
  // 极淡的旧纸暗角
  K.vignette(ctx, 1000, 1000, 0.20, '70,56,32');
}

export const roadTint = 'rgba(214,200,168,0.85)';
