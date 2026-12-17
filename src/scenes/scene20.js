// 20 代码美学（2020s，大模型时代）：干净的深色编辑器，SVG 代码逐行写出，鹈鹕骑车被一笔笔画出来——全片最精致的一份答卷。
// 画法：深色 IDE 窗（文件树 / 语法高亮代码逐字打出 / 右侧预览按「描边动画」逐笔画出矢量鹈鹕骑车）；完成时弹「✓ 0 errors」。
import * as K from '../kit/index.js';
import { TAU } from '../rig/pelican.js';

const E = {
  bg: '#0b0f14', win: '#0d1117', bar: '#161b22', border: '#232b36', line: '#1c2330',
  txt: '#c9d1d9', dim: '#6e7681', blue: '#79c0ff', green: '#7ee787', pink: '#ff7b72', yellow: '#d2a8ff', orange: '#ffa657', cyan: '#56d4dd',
  accent: '#58a6ff', ok: '#3fb950',
};

const CODE = [
  '<svg viewBox="0 0 240 180">',
  '  <defs><linearGradient id="plume"',
  '      x1="0" y1="0" x2="0" y2="1">',
  '    <stop offset="0" stop-color="#ffffff"/>',
  '    <stop offset="1" stop-color="#dfe8f2"/>',
  '  </linearGradient></defs>',
  '  <g id="bicycle" fill="none"',
  '     stroke="#e6edf3" stroke-width="3">',
  '    <circle class="wheel rear"',
  '            cx="78" cy="132" r="30"/>',
  '    <circle class="wheel front"',
  '            cx="156" cy="132" r="30"/>',
  '    <path class="frame"',
  '      d="M78 132 L112 92 L152 92 L156 132"/>',
  '    <path class="crank"',
  '      d="M120 132 m-9 0 a9 9 0 1 0 18 0"/>',
  '  </g>',
  '  <g id="pelican">',
  '    <path class="tail"',
  '      d="M96 92 C86 84 78 80 68 82 C76 90 94 98 94 98"/>',
  '    <path class="body" fill="url(#plume)"',
  '      d="M96 98 C96 74 122 62 142 72 C154 78',
  '         156 94 146 104 C132 114 104 112 96 98 Z"/>',
  '    <path class="wing" fill="#cfe0f5"',
  '      d="M100 86 C118 70 140 70 150 84 C138 96',
  '         116 100 100 86 Z"/>',
  '    <path class="neck" stroke-width="11"',
  '      d="M140 76 C152 62 156 46 150 34"/>',
  '    <circle class="head" cx="150" cy="26" r="13"/>',
  '    <path class="bill" fill="url(#beak)"',
  '      d="M160 22 L206 30 L206 34 L162 32 Z"/>',
  '    <path class="pouch" fill="#f6b58c"',
  '      d="M160 32 C170 46 190 48 204 36 Z"/>',
  '    <circle class="eye" cx="153" cy="24" r="2.6"/>',
  '  </g>',
  '</svg>',
];

function base() {
  return K.layer('s20-base', 1000, 1000, (g) => {
    // 面板底（深色环境微光）
    const bg = g.createLinearGradient(0, 0, 1000, 1000);
    bg.addColorStop(0, '#070a0e'); bg.addColorStop(1, '#0e141c');
    g.fillStyle = bg; g.fillRect(0, 0, 1000, 1000);
    // 窗
    const X = 34, Y = 40, W = 932, H = 690;
    g.fillStyle = E.win; K.rr(g, X, Y, W, H, 14); g.fill();
    g.strokeStyle = E.border; g.lineWidth = 2; K.rr(g, X, Y, W, H, 14); g.stroke();
    // 顶栏
    g.save(); K.rr(g, X, Y, W, H, 14); g.clip();
    g.fillStyle = E.bar; g.fillRect(X, Y, W, 38);
    g.strokeStyle = E.line; g.lineWidth = 1.4; g.beginPath(); g.moveTo(X, Y + 38.5); g.lineTo(X + W, Y + 38.5); g.stroke();
    g.restore();
    // 交通灯
    for (const [k, c] of [[0, '#ff5f57'], [1, '#febc2e'], [2, '#28c840']]) { g.fillStyle = c; g.beginPath(); g.arc(X + 22 + k * 20, Y + 19, 6, 0, TAU); g.fill(); }
    // 标签页
    g.fillStyle = E.win; K.rr(g, X + 78, Y + 6, 148, 34, 8); g.fill();
    g.fillStyle = E.orange; g.fillRect(X + 92, Y + 15, 11, 13); g.fillStyle = E.win; g.fillRect(X + 94, Y + 17, 13, 9);
    K.text(g, 'pelican.svg', X + 112, Y + 27, { size: 15, fam: K.F.mono, weight: 500, color: E.txt });
    K.text(g, 'pelican.test.ts', X + 246, Y + 27, { size: 15, fam: K.F.mono, weight: 400, color: E.dim });
    K.text(g, 'README.md', X + 398, Y + 27, { size: 15, fam: K.F.mono, weight: 400, color: E.dim });
    // 右侧工具按钮
    K.text(g, '◐  ⚙', X + W - 62, Y + 26, { size: 16, fam: K.F.mono, color: E.dim });

    // —— 左：文件树 ——
    const SX = X, SY = Y + 39, SW = 168, SH = H - 39 - 30;
    g.fillStyle = '#0a0e13'; g.fillRect(SX, SY, SW, SH);
    g.strokeStyle = E.line; g.lineWidth = 1.4; g.beginPath(); g.moveTo(SX + SW + 0.5, SY); g.lineTo(SX + SW + 0.5, SY + SH); g.stroke();
    K.text(g, '资源管理器', SX + 14, SY + 24, { size: 12, fam: K.F.hei, weight: 700, color: E.dim, ls: 1 });
    const tree = [['▾ pelican-test', '#c9d1d9', 0], ['▾ src', '#c9d1d9', 1], ['  pelican.svg', '#79c0ff', 2], ['  theme.ts', '#d2a8ff', 2], ['  timeline.ts', '#d2a8ff', 2], ['  kit.ts', '#d2a8ff', 2], ['▾ scenes', '#c9d1d9', 1], ['  01-rock.ts', '#7ee787', 2], ['  …', '#6e7681', 2], ['  20-code.ts', '#7ee787', 2], ['▸ audio', '#c9d1d9', 1], ['▸ tools', '#c9d1d9', 1], ['  package.json', '#ffa657', 1]];
    tree.forEach(([nm, col, lv], i) => K.text(g, nm, SX + 12 + lv * 12, SY + 52 + i * 22, { size: 12, fam: K.F.mono, color: col }));
    // 文件树选中高亮
    g.fillStyle = 'rgba(88,166,255,0.14)'; g.fillRect(SX + 1, SY + 52 + 2 * 22 - 13, SW - 2, 19);

    // —— 右：预览卡 ——
    const PW = 380, PX = X + W - PW - 12, PY = SY + 10, PH = H - 39 - 50;
    g.fillStyle = '#0a0f15'; K.rr(g, PX, PY, PW, PH, 10); g.fill();
    g.strokeStyle = E.border; g.lineWidth = 1.6; K.rr(g, PX, PY, PW, PH, 10); g.stroke();
    // 预览头：标题 + LIVE 点
    K.text(g, '预览 · pelican.svg', PX + 14, PY + 24, { size: 13, fam: K.F.hei, weight: 700, color: E.dim });
    g.fillStyle = E.ok; g.beginPath(); g.arc(PX + PW - 62, PY + 19, 4, 0, TAU); g.fill();
    K.text(g, 'LIVE', PX + PW - 52, PY + 24, { size: 11, fam: K.F.mono, weight: 700, color: E.ok });
    // 网格底（细）
    g.save(); K.rr(g, PX + 10, PY + 38, PW - 20, PH - 48, 6); g.clip();
    g.fillStyle = '#0c121a'; g.fillRect(PX + 10, PY + 38, PW - 20, PH - 48);
    g.strokeStyle = 'rgba(88,166,255,0.08)'; g.lineWidth = 1;
    for (let x = PX + 10; x < PX + PW; x += 20) { g.beginPath(); g.moveTo(x + 0.5, PY + 38); g.lineTo(x + 0.5, PY + PH); g.stroke(); }
    for (let y = PY + 38; y < PY + PH; y += 20) { g.beginPath(); g.moveTo(PX + 10, y + 0.5); g.lineTo(PX + PW - 10, y + 0.5); g.stroke(); }
    g.restore();

    // —— 中：代码区（静态行号列 + 底）——
    const CX = SX + SW + 1, CW = PX - CX - 10;
    g.fillStyle = '#0d1117'; g.fillRect(CX, SY, CW, SH);
    g.fillStyle = '#0a0e13'; g.fillRect(CX, SY, 46, SH);
    for (let i = 0; i < CODE.length; i++) K.text(g, String(i + 1).padStart(2, ' '), CX + 36, SY + 24 + i * 18.2, { size: 11.4, fam: K.F.mono, color: E.dim, align: 'right' });

    // —— 状态栏 ——
    g.fillStyle = '#0a0e13'; g.fillRect(X, Y + H - 30, W, 30);
    g.strokeStyle = E.line; g.lineWidth = 1.4; g.beginPath(); g.moveTo(X, Y + H - 30.5); g.lineTo(X + W, Y + H - 30.5); g.stroke();
    K.text(g, '⎇ main*   0 △ 0 ⨯', X + 16, Y + H - 10, { size: 12, fam: K.F.mono, color: E.dim });
    K.text(g, 'Ln 28, Col 14   Spaces: 2   UTF-8   LF   SVG', X + W - 16, Y + H - 10, { size: 12, fam: K.F.mono, color: E.dim, align: 'right' });
  });
}

// ---------- 语法着色（按 token 粗分） ----------
function drawCode(ctx, local, X0, Y0, lineH, revealChars) {
  let used = 0;
  const cursor = { x: X0, y: Y0 };
  for (let i = 0; i < CODE.length; i++) {
    const line = CODE[i], y = Y0 + i * lineH;
    const avail = Math.max(0, Math.min(line.length, revealChars - used));
    used += line.length + 1;
    if (avail <= 0) break;
    const vis = line.slice(0, avail);
    // 逐 token 上色
    let x = X0;
    const push = (s, col, w = 400) => { if (!s) return; K.text(ctx, s, x, y, { size: 10.8, fam: K.F.mono, weight: w, color: col }); x += s.length * 6.5; };
    // 粗分：tag / attr / string / comment
    const re = /(<\/?[a-zA-Z0-9-]+)|(\/?>)|([a-zA-Z-]+(?==))|("[^"]*")|(\s+)|([^\s<"]+)/g;
    let m;
    while ((m = re.exec(vis))) {
      const s = m[0];
      if (m[1]) push(s, E.pink);
      else if (m[2]) push(s, E.pink);
      else if (m[3]) push(s, E.blue);
      else if (m[4]) push(s, E.green);
      else if (m[5]) push(s, E.txt);
      else push(s, E.orange);
    }
    if (avail < line.length || i === Math.floor(used / (line.length + 1) - 1) || true) {
      // 光标放在最后一行可见处
      cursor.x = x; cursor.y = y;
    }
    if (avail < line.length) break;
  }
  return cursor;
}

// ---------- 预览：按「描边进度」画矢量鹈鹕骑车（坐标空间 240×180 → 映射到预览卡） ----------
function bz(p0, p1, p2, p3, u) {
  const v = 1 - u;
  return { x: v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0], y: v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1] };
}
// 部分描边：给定进度 0..1，把路径画到该比例（折线近似）
function partPath(ctx, pts, u, lw, col, close = false, fillCol = null) {
  if (u <= 0) return;
  if (u >= 1) {
    ctx.beginPath(); pts.forEach((q, k) => (k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); if (close) ctx.closePath();
    if (fillCol) { ctx.fillStyle = fillCol; ctx.fill(); }
    ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.stroke(); return;
  }
  // 部分：按累计长度截断
  const segs = []; let total = 0;
  for (let i = 0; i < pts.length - 1; i++) { const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); segs.push(d); total += d; }
  let want = total * u;
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < segs.length; i++) {
    if (want >= segs[i]) { ctx.lineTo(pts[i + 1][0], pts[i + 1][1]); want -= segs[i]; }
    else { const f = want / segs[i]; ctx.lineTo(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f); break; }
  }
  ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.stroke();
}
function arcPts(cx, cy, r, a0, a1, n = 28) { const o = []; for (let k = 0; k <= n; k++) { const a = a0 + (a1 - a0) * k / n; o.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return o; }
function curve(p0, p1, p2, p3, n = 22) { const o = []; for (let k = 0; k <= n; k++) o.push(Object.values(bz(p0, p1, p2, p3, k / n))); return o; }
function line2(a, b) { return [a, b]; }

function preview(ctx, local, X, Y, S, u, done) {
  // 描边进度分段
  const seg = (a, b) => K.clamp((u - a) / (b - a));
  const g0 = seg(0.00, 0.20);   // 车轮
  const g1 = seg(0.20, 0.36);   // 车架
  const g2 = seg(0.36, 0.44);   // 尾
  const g3 = seg(0.44, 0.62);   // 身
  const g4 = seg(0.62, 0.76);   // 翼
  const g5 = seg(0.76, 0.86);   // 颈
  const g6 = seg(0.86, 0.95);   // 头 + 喙 + 眼
  const g7 = seg(0.95, 1.00);   // 阴影 + 收笔
  const T = (x, y) => [X + x * S, Y + y * S];
  const mapPts = (pts) => pts.map((p) => T(p[0], p[1]));
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // 阴影（最后出现）
  if (g7 > 0) {
    ctx.fillStyle = `rgba(0,0,0,${(0.38 * g7).toFixed(3)})`;
    ctx.beginPath(); ctx.ellipse(X + 118 * S, Y + 166 * S, 64 * S * g7, 7 * S, 0, 0, TAU); ctx.fill();
  }
  // 车轮（后 78,132 / 前 156,132 r30）
  for (const [wx, wy, ph] of [[78, 132, 0], [156, 132, 0.1]]) {
    const p = seg(0.00 + ph, 0.16 + ph);
    if (p > 0) {
      partPath(ctx, mapPts(arcPts(wx, wy, 30, -Math.PI / 2, -Math.PI / 2 + TAU * p)), 1, 3 * S * 0.72, '#e6edf3');
      // 辐条（轮环到 ~70% 后出现）
      const ps = seg(0.08 + ph, 0.19 + ph);
      if (ps > 0) for (let k = 0; k < 8; k++) { const a = k * TAU / 8 + local * 3; partPath(ctx, mapPts(line2([wx, wy], [wx + Math.cos(a) * 26, wy + Math.sin(a) * 26])), ps, 1.2 * S * 0.72, 'rgba(230,237,243,0.65)'); }
      // 轮毂
      if (ps > 0.8) { ctx.fillStyle = E.accent; ctx.beginPath(); ctx.arc(X + wx * S, Y + wy * S, 3.2 * S * 0.72, 0, TAU); ctx.fill(); }
    }
  }
  // 车架
  if (g1 > 0) {
    partPath(ctx, mapPts([[78, 132], [112, 92]]), g1, 3 * S * 0.72, '#e6edf3');
    partPath(ctx, mapPts([[112, 92], [152, 92]]), seg(0.24, 0.36), 3 * S * 0.72, '#e6edf3');
    partPath(ctx, mapPts([[152, 92], [156, 132]]), seg(0.28, 0.36), 3 * S * 0.72, '#e6edf3');
    partPath(ctx, mapPts([[112, 92], [120, 132]]), seg(0.30, 0.36), 3 * S * 0.72, '#e6edf3');
    partPath(ctx, mapPts([[152, 92], [166, 76]]), seg(0.32, 0.36), 3 * S * 0.72, '#e6edf3');
    partPath(ctx, mapPts([[166, 76], [178, 80]]), seg(0.34, 0.36), 3 * S * 0.72, '#e6edf3');
    // 曲柄圈
    partPath(ctx, mapPts(arcPts(120, 132, 9, 0, TAU * seg(0.30, 0.36))), 1, 2.2 * S * 0.72, '#e6edf3');
  }
  // 尾
  if (g2 > 0) partPath(ctx, mapPts(curve([96, 92], [86, 84], [78, 80], [68, 82]).concat(curve([68, 82], [76, 90], [84, 96], [94, 98]))), g2, 2.4 * S * 0.72, '#dfe8f2', false, g2 >= 1 ? '#e9f0f7' : null);
  // 身（渐变填充）
  if (g3 > 0) {
    const body = curve([96, 98], [96, 74], [122, 62], [142, 72]).concat(curve([142, 72], [154, 78], [156, 94], [146, 104])).concat(curve([146, 104], [132, 114], [104, 112], [96, 98]));
    if (g3 >= 1) {
      const gr = ctx.createLinearGradient(0, Y + 62 * S, 0, Y + 114 * S);
      gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#d7e2ee');
      ctx.beginPath(); mapPts(body).forEach((q, k) => (k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath();
      ctx.fillStyle = gr; ctx.shadowColor = 'rgba(88,166,255,0.45)'; ctx.shadowBlur = 10; ctx.fill(); ctx.shadowBlur = 0;
      ctx.strokeStyle = '#f4f8fd'; ctx.lineWidth = 2.2 * S * 0.72; ctx.stroke();
    } else partPath(ctx, mapPts(body), g3, 2.6 * S * 0.72, '#cfe0f5');
  }
  // 翼（两层羽）
  if (g4 > 0) {
    const wing = curve([100, 86], [118, 70], [140, 70], [150, 84]).concat(curve([150, 84], [138, 96], [116, 100], [100, 86]));
    if (g4 >= 1) {
      const wg = ctx.createLinearGradient(X + 100 * S, Y + 70 * S, X + 150 * S, Y + 100 * S);
      wg.addColorStop(0, '#eaf2fb'); wg.addColorStop(1, '#b9cfe8');
      ctx.beginPath(); mapPts(wing).forEach((q, k) => (k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); ctx.fillStyle = wg; ctx.fill();
      ctx.strokeStyle = '#f4f8fd'; ctx.lineWidth = 1.8 * S * 0.72; ctx.stroke();
    } else partPath(ctx, mapPts(wing), g4, 2 * S * 0.72, '#b9cfe8');
    partPath(ctx, mapPts(curve([106, 84], [120, 76], [136, 76], [144, 84])), seg(0.68, 0.76), 1.4 * S * 0.72, '#7fa2c8');
  }
  // 颈
  if (g5 > 0) {
    const neck = curve([140, 76], [152, 62], [156, 46], [150, 34]);
    if (g5 >= 1) {
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 11 * S * 0.72; ctx.beginPath(); mapPts(neck).forEach((q, k) => (k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.stroke();
      ctx.strokeStyle = '#dbe6f1'; ctx.lineWidth = 2.2 * S * 0.72; ctx.beginPath(); mapPts(curve([146, 74], [157, 60], [161, 44], [155, 33])).forEach((q, k) => (k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.stroke();
    } else partPath(ctx, mapPts(neck), g5, 11 * S * 0.72, '#ffffff');
  }
  // 头 + 冠羽 + 喙 + 囊 + 眼
  if (g6 > 0) {
    partPath(ctx, mapPts(arcPts(150, 26, 13, Math.PI, Math.PI + TAU * Math.min(1, g6 * 1.6))), 1, 2.2 * S * 0.72, '#eef4fb', true, g6 > 0.55 ? '#ffffff' : null);
    partPath(ctx, mapPts(curve([140, 16], [132, 8], [124, 8], [118, 12])), seg(0.88, 0.94), 2.6 * S * 0.72, '#ffd27a');
    // 喙
    const beak = seg(0.89, 0.95);
    if (beak > 0) {
      const pts = mapPts([[160, 22], [206, 30], [206, 34], [162, 32]]);
      if (beak >= 1) {
        const bg = ctx.createLinearGradient(X + 160 * S, Y + 22 * S, X + 206 * S, Y + 34 * S);
        bg.addColorStop(0, '#ffc65c'); bg.addColorStop(1, '#f08a2a');
        ctx.beginPath(); pts.forEach((q, k) => (k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = '#ffe1a6'; ctx.lineWidth = 1.6 * S * 0.72; ctx.stroke();
      } else partPath(ctx, pts, beak, 2.2 * S * 0.72, '#ffb347');
    }
    const pouchU = seg(0.91, 0.96);
    if (pouchU > 0) {
      const pts = mapPts(curve([160, 32], [170, 46], [190, 48], [204, 36]));
      if (pouchU >= 1) {
        ctx.beginPath(); pts.forEach((q, k) => (k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.lineTo(X + 160 * S, Y + 32 * S); ctx.closePath();
        const pg = ctx.createLinearGradient(0, Y + 32 * S, 0, Y + 48 * S); pg.addColorStop(0, '#ffc49a'); pg.addColorStop(1, '#ef9070');
        ctx.fillStyle = pg; ctx.fill(); ctx.strokeStyle = '#ffd9bb'; ctx.lineWidth = 1.4 * S * 0.72; ctx.stroke();
      } else partPath(ctx, pts, pouchU, 2 * S * 0.72, '#f6b58c');
    }
    if (seg(0.92, 0.95) > 0) {
      ctx.fillStyle = '#0d1117'; ctx.beginPath(); ctx.arc(X + 153 * S, Y + 24 * S, 2.8 * S * 0.72, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.arc(X + 153.8 * S, Y + 23.2 * S, 1.0 * S * 0.72, 0, TAU); ctx.fill();
    }
    // 扶把臂
    partPath(ctx, mapPts(curve([146, 86], [156, 88], [164, 82], [172, 78])), seg(0.85, 0.95), 7 * S * 0.72, '#e9f0f7');
  }
  // 完成闪点
  if (done > 0.02) {
    ctx.save(); ctx.globalAlpha = done;
    const R = S * (0.9 + 0.2 * Math.sin(local * 6));
    for (const [sx, sy] of [[206, 30], [150, 26], [120, 132]]) {
      ctx.strokeStyle = 'rgba(121,192,255,0.85)'; ctx.lineWidth = 2;
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4; ctx.beginPath(); ctx.moveTo(X + sx * S + Math.cos(a) * R, Y + sy * S + Math.sin(a) * R); ctx.lineTo(X + sx * S + Math.cos(a) * R * 2.1, Y + sy * S + Math.sin(a) * R * 2.1); ctx.stroke(); }
    }
    ctx.restore();
  }
  ctx.restore();
}

export function draw(ctx, local, global) {
  ctx.drawImage(base(), 0, 0);

  // 打字进度（0..1）：约 4.9 秒打完 26 行
  const total = CODE.reduce((a, l) => a + l.length + 1, 0);
  const typeU = K.clamp(local / 4.9);
  // 匀速 + 少量行停顿
  const chars = Math.floor(total * Math.min(1, typeU * 1.02));
  // 代码区（静态底已在 base 里画了行号，这里画文字）
  const CX = 34 + 168 + 1, SY = 40 + 39;
  const cur = drawCode(ctx, local, CX + 50, SY + 24, 18.2, chars);
  // 光标（闪烁）
  if (Math.floor(local * 2.2) % 2 === 0 && local < 5.2) {
    ctx.fillStyle = E.accent; ctx.fillRect(cur.x + 2, cur.y - 11, 2.2, 14);
  }
  // 当前行高亮
  const curLine = Math.max(0, Math.floor((chars - 1) / 24));
  // 预览描边进度（略滞后于代码：4.9s 打完 → 5.6s 画完）
  const drawU = K.clamp((local - 0.35) / 5.0);
  const done = K.sstep(K.clamp((local - 5.45) / 0.3));
  const PW = 380, PX = 34 + 932 - PW - 12, PY = 40 + 39 + 10;
  const S = 1.36;
  preview(ctx, local, PX + 36, PY + 104, S, drawU, done);

  // 预览四角：坐标刻度 + 画框
  ctx.save(); ctx.strokeStyle = 'rgba(88,166,255,0.45)'; ctx.lineWidth = 1.4;
  const bx = PX + 14, by = PY + 44, bw = PW - 28, bh = 380;
  K.rr(ctx, bx, by, bw, bh, 6); ctx.stroke();
  ctx.strokeStyle = 'rgba(88,166,255,0.5)'; ctx.lineWidth = 2;
  for (const [cx2, cy2] of [[bx, by], [bx + bw, by], [bx, by + bh], [bx + bw, by + bh]]) { ctx.beginPath(); ctx.moveTo(cx2 - 6, cy2); ctx.lineTo(cx2 + 6, cy2); ctx.moveTo(cx2, cy2 - 6); ctx.lineTo(cx2, cy2 + 6); ctx.stroke(); }
  ctx.restore();
  // 预览底部：描边进度条 + 属性
  K.text(ctx, 'viewBox 0 0 240 180   ·   stroke-linecap: round', PX + 20, PY + 444, { size: 11.5, fam: K.F.mono, color: E.dim });
  ctx.fillStyle = '#161b22'; K.rr(ctx, PX + 20, PY + 458, PW - 40, 6, 3); ctx.fill();
  ctx.fillStyle = E.accent; K.rr(ctx, PX + 20, PY + 458, (PW - 40) * drawU, 6, 3); ctx.fill();
  K.text(ctx, `描边 ${(drawU * 100).toFixed(0)}%`, PX + PW - 22, PY + 490, { size: 11.5, fam: K.F.mono, color: E.accent, align: 'right' });
  K.text(ctx, `${Math.round(drawU * 142)} / 142 条路径`, PX + 20, PY + 490, { size: 11.5, fam: K.F.mono, color: E.dim });

  // 完成 toast：「✓ 渲染完成 · 0 errors」
  if (done > 0.02) {
    ctx.save(); ctx.globalAlpha = done;
    const tx = 300, ty = 620;
    ctx.fillStyle = 'rgba(22,27,34,0.96)'; K.rr(ctx, tx, ty, 330, 46, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(63,185,80,0.8)'; ctx.lineWidth = 2; K.rr(ctx, tx, ty, 330, 46, 10); ctx.stroke();
    ctx.fillStyle = 'rgba(63,185,80,0.18)'; ctx.beginPath(); ctx.arc(tx + 26, ty + 23, 13, 0, TAU); ctx.fill();
    K.text(ctx, '✓', tx + 26, ty + 30, { size: 18, fam: K.F.mono, weight: 700, color: E.ok, align: 'center' });
    K.text(ctx, 'SVG 渲染完成', tx + 48, ty + 22, { size: 15, fam: K.F.hei, weight: 700, color: E.txt });
    K.text(ctx, '0 errors · 0 warnings · 1.2 kB', tx + 48, ty + 40, { size: 12, fam: K.F.mono, color: E.dim });
    ctx.restore();
  }

  // 屏幕柔光 + 暗角
  ctx.save(); ctx.globalAlpha = 0.04 + 0.02 * K.noise2(local * 1.5, 3.3); ctx.fillStyle = '#58a6ff'; ctx.fillRect(0, 0, 1000, 1000); ctx.restore();
  K.vignette(ctx, 1000, 1000, 0.22, '0,4,10');
}

export const roadTint = 'rgba(30,44,62,0.9)';
