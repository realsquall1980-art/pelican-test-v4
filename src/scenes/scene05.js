// 05 宋代山水（约1000，水墨，致敬《溪山行旅图》）：巨峰之下，鹈鹕小到几乎看不见；镜头推近才找到它。
// 全矢量实时绘制；装裱绫边 + 绢本画心；雨点皴 / 点苔 / 一线瀑布 / 云带 / 寒林（点叶）/ 小路上的一芥子鹈鹕。
import * as K from '../kit/index.js';
import { pose, drawSkel, TAU } from '../rig/pelican.js';

export const hideRig = true;
export const roadTint = '#6a5f4a';

const M = 54;                 // 装裱绫边宽
const P = { x: M, y: M, w: 1000 - M * 2, h: 1000 - M * 2 };

function pathY(x) { return 742 - 64 * K.sstep(K.clamp((x - 250) / 640)) + Math.sin(x * 0.035) * 3.2; }
const riderX = (local) => 452 + 392 * (local / 6);

// 局部几何工具：三次贝塞尔采样 + 变宽带状笔（干、枝）
function bez(p0, p1, p2, p3, n = 10) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, v = 1 - u;
    out.push([v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0],
              v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]]);
  }
  return out;
}
function limb(ctx, pts, w0, w1, fill) {
  const n = pts.length, A = [], B = [];
  for (let i = 0; i < n; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[Math.min(n - 1, i + 1)];
    let tx = p1[0] - p0[0], ty = p1[1] - p0[1]; const m = Math.hypot(tx, ty) || 1; tx /= m; ty /= m;
    const w = (w0 + (w1 - w0) * (i / (n - 1))) / 2;
    A.push([pts[i][0] - ty * w, pts[i][1] + tx * w]);
    B.push([pts[i][0] + ty * w, pts[i][1] - tx * w]);
  }
  ctx.beginPath(); ctx.moveTo(A[0][0], A[0][1]);
  for (let i = 1; i < n; i++) ctx.lineTo(A[i][0], A[i][1]);
  for (let i = n - 1; i >= 0; i--) ctx.lineTo(B[i][0], B[i][1]);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  ctx.beginPath(); ctx.arc(pts[0][0], pts[0][1], w0 / 2, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(pts[n - 1][0], pts[n - 1][1], w1 / 2, 0, TAU); ctx.fill();
}


// 巨嶂：块状崖体 —— 平顶陡壁轮廓 + 纵向分面（各自明暗 / 崖理方向）+ 深涧裂隙 + 岩层折带 + 受光留白 + 崖顶密林
function peak(ctx, cx, halfW, topY, baseY, seed, ink = 1, roughA = 1, detail = 1) {
  const H = baseY - topY, plateau = 0.34, wallPow = 5.0;
  const rp = K.mulberry32(seed * 997 + 11);
  const prof = (x) => {
    const u = (x - cx) / halfW, s = Math.abs(u);
    if (s >= 1) return baseY;
    let shape;
    if (s < plateau) shape = 1 - 0.028 * Math.pow(s / plateau, 6);
    else shape = 1 - Math.pow(K.clamp((s - plateau) / (1 - plateau), 0, 1), wallPow);
    const n1 = K.noise2(x * 0.05 + seed * 5.3, seed * 1.7) - 0.5;
    const n2 = K.noise2(x * 0.16 + seed * 2.1, seed * 4.4) - 0.5;
    const n3 = K.noise2(x * 0.44 + seed * 8.8, seed * 9.1) - 0.5;
    const amp = (0.010 + 0.055 * Math.pow(shape, 2.6)) * roughA;
    return baseY - H * (shape + (n1 * 0.5 + n2 * 0.32 + n3 * 0.18) * amp * 2.8);
  };
  const tracePath = () => {
    ctx.beginPath(); ctx.moveTo(cx - halfW, baseY);
    for (let x = cx - halfW; x <= cx + halfW; x += 2.2) ctx.lineTo(x, prof(x));
    ctx.lineTo(cx + halfW, baseY); ctx.closePath();
  };
  tracePath();
  let g = ctx.createLinearGradient(0, topY, 0, baseY);
  g.addColorStop(0, `rgba(22,19,13,${0.95 * ink})`); g.addColorStop(0.10, `rgba(52,46,36,${0.86 * ink})`);
  g.addColorStop(0.26, `rgba(80,73,59,${0.68 * ink})`); g.addColorStop(0.44, `rgba(112,103,85,${0.46 * ink})`);
  g.addColorStop(0.60, `rgba(140,131,110,${0.2 * ink})`); g.addColorStop(0.72, 'rgba(150,142,122,0)'); g.addColorStop(1, 'rgba(150,142,122,0)');
  ctx.fillStyle = g; ctx.fill();

  ctx.save(); tracePath(); ctx.clip();
  // —— 纵向分面：(nF+1) 条由崖顶斜落到崖脚的棱线 ——
  const nF = 5;
  const B = [];
  for (let k = 0; k <= nF; k++) {
    const u = -1 + (2 * k) / nF + (rp() - 0.5) * 0.16;
    const xT = cx + u * halfW * 0.97, xB = cx + u * halfW * 1.06 + (rp() - 0.5) * 0.12 * halfW;
    B.push({ xT, xB, yT: prof(xT) });
  }
  const faces = [];
  for (let k = 0; k < nF; k++) {
    const a = B[k], b = B[k + 1];
    // 受光：左侧（u<0）亮，右侧背光；面与面略有随机
    const uc = (a.xT + b.xT) / 2, uu = (uc - cx) / halfW;
    let shade = K.clamp(0.42 + 0.5 * uu + (rp() - 0.5) * 0.22, 0.08, 1);
    faces.push({ a, b, shade });
  }
  for (const f of faces) {
    const { a, b, shade } = f;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(a.xT, a.yT - 2);
    for (let x = a.xT; x <= b.xT; x += 3) ctx.lineTo(x, prof(x) - 2);
    ctx.lineTo(b.xB, Math.min(baseY, b.yT + H * 0.95));
    ctx.lineTo(a.xB, Math.min(baseY, a.yT + H * 0.95));
    ctx.closePath(); ctx.clip();
    // 面的明暗罩染
    const fg = ctx.createLinearGradient(a.xT, a.yT, a.xT + (b.xT - a.xT) * 0.3, a.yT + H * 0.85);
    fg.addColorStop(0, `rgba(20,17,12,${(0.52 * shade) * ink})`); fg.addColorStop(0.5, `rgba(28,24,17,${(0.2 * shade) * ink})`); fg.addColorStop(1, 'rgba(30,26,19,0)');
    ctx.fillStyle = fg; ctx.fillRect(Math.min(a.xT, a.xB) - 6, a.yT - 6, Math.abs(b.xT - a.xT) + 14, H);
    // 崖理：沿面棱线方向的长擦笔，暗面密、亮面疏
    const dx = (b.xB - a.xB), dy = (b.yT - a.yT);
    const len0 = Math.hypot(dx, dy) || 1, ux = dx / len0, uy = dy / len0;
    const n = Math.round((b.xT - a.xT) * 1.15 * detail * (0.3 + shade * 1.9));
    for (let q = 0; q < n; q++) {
      const fx = a.xT + rp() * (b.xT - a.xT), fyT = prof(fx);
      const f = Math.pow(rp(), 1.15), ys = fyT + 6 + f * H * 0.52;
      const big = rp() < 0.18;
      const L = big ? (14 + rp() * 22) : (4 + rp() * 8);
      const a2 = (0.1 + rp() * 0.24 + shade * 0.24) * (1 - f * 0.55) * ink;
      ctx.strokeStyle = `rgba(16,13,9,${a2.toFixed(3)})`;
      ctx.lineWidth = big ? 1.2 + rp() * 2.0 : 1.0 + rp() * 1.2;
      ctx.beginPath(); ctx.moveTo(fx, ys); ctx.lineTo(fx + ux * L * 0.4 + (rp() - 0.5) * 2.5, ys + L * (0.7 + 0.3 * uy)); ctx.stroke();
    }
    ctx.restore();
  }
  // —— 面棱线（深色折线，压出块面感）+ 裂隙 ——
  for (let k = 1; k < nF; k++) {
    const a = B[k];
    const len = H * (0.5 + rp() * 0.3);
    ctx.strokeStyle = `rgba(16,13,9,${(0.2 + rp() * 0.16) * ink})`; ctx.lineWidth = 1.8 + rp() * 2.0; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(a.xT + 2, a.yT + 4);
    let x = a.xT, y = a.yT + 4; const steps = 7;
    for (let q = 1; q <= steps; q++) { const u = q / steps; x = K.lerp(a.xT, a.xB, u) + (rp() - 0.5) * 10; y += len / steps; ctx.lineTo(x, y); }
    ctx.stroke();
    // 裂隙两侧的碎笔
    for (let q = 0; q < 22; q++) {
      const u = rp(), px = K.lerp(a.xT, a.xB, u) + (rp() - 0.5) * 26, py = a.yT + 6 + u * len;
      ctx.strokeStyle = `rgba(16,13,9,${(0.12 + rp() * 0.3 * ink).toFixed(3)})`; ctx.lineWidth = 0.9 + rp() * 1.4;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + (rp() - 0.5) * 4, py + 6 + rp() * 12); ctx.stroke();
    }
  }
  // —— 岩层折带（断续斜线，像沉积层理） ——
  ctx.lineCap = 'butt';
  const nS = Math.round(11 * detail);
  for (let i = 0; i < nS; i++) {
    const y0 = topY + H * (0.2 + 0.52 * (i + rp() * 0.8) / nS), tilt = (rp() - 0.5) * 0.14 + 0.03;
    let x = cx - halfW * 0.8;
    while (x < cx + halfW * 0.8) {
      const seg = 16 + rp() * 42, yA = y0 + (x - cx) * tilt + (rp() - 0.5) * 8;
      if (Math.abs(x - cx) < halfW * 0.95 && yA > prof(x) + 30 && yA < topY + H * 0.62) {
        ctx.strokeStyle = `rgba(22,18,13,${(0.08 + rp() * 0.16) * ink})`; ctx.lineWidth = 0.8 + rp() * 1.0;
        ctx.beginPath(); ctx.moveTo(x, yA); ctx.lineTo(x + seg, yA + seg * tilt + (rp() - 0.5) * 4); ctx.stroke();
      }
      x += seg + 10 + rp() * 40;
    }
  }
  ctx.lineCap = 'round';
  // —— 受光面留白（气眼）：左下大块云气 ——
  const lg = ctx.createRadialGradient(cx - halfW * 0.42, topY + H * 0.46, 8, cx - halfW * 0.42, topY + H * 0.46, halfW * 0.86);
  lg.addColorStop(0, `rgba(231,221,194,${0.42 * ink})`); lg.addColorStop(0.45, `rgba(231,221,194,${0.18 * ink})`); lg.addColorStop(1, 'rgba(231,221,194,0)');
  ctx.fillStyle = lg; ctx.fillRect(cx - halfW, topY, halfW * 2, H * 0.85);
  // 轮廓内侧浓墨带（沿脊线向下由浓转淡）
  for (let x = cx - halfW + 2; x <= cx + halfW - 2; x += 3) {
    const y = prof(x), h = 26 + 40 * K.noise2(x * 0.03 + seed, 5.5);
    const bg2 = ctx.createLinearGradient(0, y, 0, y + h);
    bg2.addColorStop(0, `rgba(14,11,8,${(0.6 * ink).toFixed(3)})`); bg2.addColorStop(1, 'rgba(14,11,8,0)');
    ctx.fillStyle = bg2; ctx.fillRect(x, y, 3.2, h);
  }
  // —— 崖顶密林：脊线下的短竖点叶 ——
  const nT = Math.round(halfW * 6 * detail);
  for (let i = 0; i < nT; i++) {
    const x = cx - halfW * 0.95 + rp() * halfW * 1.9, yt = prof(x);
    const dy = Math.pow(rp(), 2.6) * 54, ys = yt + 2 + dy;
    ctx.strokeStyle = `rgba(14,11,8,${((0.28 + rp() * 0.48) * (1 - dy / 80) * ink).toFixed(3)})`;
    ctx.lineWidth = 1.0 + rp() * 1.4;
    ctx.beginPath(); ctx.moveTo(x, ys); ctx.lineTo(x + (rp() - 0.5) * 2, ys + 5 + rp() * 9); ctx.stroke();
  }
  ctx.restore();

  // —— 脊线浓墨勾（粗细随噪声，断续）+ 崖顶小树丛 + 点苔 ——
  ctx.lineCap = 'round';
  for (let x = cx - halfW + 4; x <= cx + halfW - 4; x += 2.4) {
    const y = prof(x), edge = K.clamp(Math.min(x - (cx - halfW), (cx + halfW) - x) / 22);
    const a = edge * (0.5 + 0.5 * K.noise2(x * 0.06 + seed, 3.3));
    ctx.strokeStyle = `rgba(16,13,9,${(0.94 * ink * a).toFixed(3)})`;
    ctx.lineWidth = 2.2 + 2.4 * K.noise2(x * 0.045 + seed * 2, 8.1);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 2.4, prof(x + 2.4)); ctx.stroke();
  }
  if (detail > 0.6) {
    // 小树成丛：每隔 40~90 一丛，丛内 3~6 棵
    for (let bx = cx - halfW * 0.9; bx < cx + halfW * 0.9; bx += 34 + rp() * 56) {
      const cnt = 3 + Math.floor(rp() * 4);
      for (let q = 0; q < cnt; q++) {
        const x = bx + (rp() - 0.5) * 26, y = prof(x) + 3, th = 7 + rp() * 12;
        ctx.strokeStyle = `rgba(16,13,9,${(0.72 * ink).toFixed(2)})`; ctx.lineWidth = 0.9 + rp() * 0.9;
        ctx.beginPath(); ctx.moveTo(x, y + 3); ctx.lineTo(x + (rp() - 0.5) * 3, y - th); ctx.stroke();
        for (let k = 0; k < 6; k++) {
          ctx.fillStyle = `rgba(14,11,8,${((0.42 + rp() * 0.45) * ink).toFixed(3)})`;
          ctx.beginPath(); ctx.ellipse(x + (rp() - 0.5) * 10, y - th - rp() * 8, 1.3 + rp() * 2.2, 0.9 + rp() * 1.5, rp() * 3, 0, TAU); ctx.fill();
        }
      }
    }
  }
  for (let i = 0; i < Math.round(halfW * 1.1); i++) {
    const x = cx - halfW + rp() * halfW * 2, y = prof(x) + rp() * 20;
    ctx.fillStyle = `rgba(14,11,8,${(0.25 + rp() * 0.5) * ink})`;
    ctx.beginPath(); ctx.ellipse(x, y, 1.2 + rp() * 2.2, 0.9 + rp() * 1.4, rp() * 3, 0, TAU); ctx.fill();
  }
  return prof;
}

// 寒林：松干（鳞皮短笔）+ 横枝 + 松针扇（放射细线）
function pine(ctx, x, yBase, h, seed, ink = 1) {
  const rnd = K.mulberry32(seed * 17 + 3);
  const fan = (px, py, r, ang, n) => {
    for (let k = 0; k < n; k++) {
      const a = ang + (k / (n - 1) - 0.5) * 1.7;
      const len = r * (0.75 + rnd() * 0.5);
      ctx.strokeStyle = `rgba(16,13,9,${((0.4 + rnd() * 0.45) * ink).toFixed(3)})`; ctx.lineWidth = 0.85 + rnd() * 0.6;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(a) * len, py + Math.sin(a) * len); ctx.stroke();
    }
  };
  // 干（微曲，上细下粗）
  const trunk = bez([x, yBase], [x - h * 0.07, yBase - h * 0.45], [x + h * 0.04, yBase - h * 0.8], [x + h * 0.01, yBase - h], 9);
  limb(ctx, trunk, Math.max(3.6, h * 0.085), Math.max(1.6, h * 0.022), `rgba(20,16,12,${0.94 * ink})`);
  // 干上鳞皮短笔
  for (let k = 0; k < 26; k++) {
    const u = rnd(), idx = Math.min(8, Math.floor(u * 8)), f = u * 8 - idx;
    const px = K.lerp(trunk[idx][0], trunk[idx + 1][0], f), py = K.lerp(trunk[idx][1], trunk[idx + 1][1], f);
    ctx.strokeStyle = `rgba(232,222,200,${(0.14 + rnd() * 0.16).toFixed(3)})`; ctx.lineWidth = 1 + rnd() * 1.2;
    ctx.beginPath(); ctx.moveTo(px - 3, py); ctx.lineTo(px + 3, py + 2 + rnd() * 3); ctx.stroke();
  }
  // 横枝（左右交替、渐短、略下垂）
  const nb = 6;
  for (let b = 0; b < nb; b++) {
    const u = 0.30 + b * (0.62 / (nb - 1));
    const idx = Math.min(8, Math.round(u * 8)), f = u * 8 - idx;
    const bx = K.lerp(trunk[idx][0], trunk[idx + 1][0], f), by = K.lerp(trunk[idx][1], trunk[idx + 1][1], f);
    const dir = b % 2 ? -1 : 1, bl = h * (0.34 - b * 0.038) * (0.85 + rnd() * 0.3);
    const br = bez([bx, by], [bx + dir * bl * 0.45, by - h * 0.05], [bx + dir * bl * 0.8, by + h * 0.02], [bx + dir * bl, by - h * 0.02 + rnd() * h * 0.03], 6);
    limb(ctx, br, Math.max(2.2, h * 0.03), Math.max(1.0, h * 0.01), `rgba(20,16,12,${0.9 * ink})`);
    // 枝上松针扇
    const nf = Math.max(3, Math.round(bl / 22));
    for (let q = 0; q < nf; q++) {
      const t = 0.35 + (q / Math.max(1, nf - 1)) * 0.65, ii = Math.min(5, Math.floor(t * 5)), ff = t * 5 - ii;
      const px = K.lerp(br[ii][0], br[ii + 1][0], ff), py = K.lerp(br[ii][1], br[ii + 1][1], ff);
      fan(px, py - 2, 7 + rnd() * 4, -Math.PI / 2 - dir * 0.25, 9);
    }
  }
  // 树冠顶针簇
  const top = trunk[9];
  fan(top[0], top[1], 11 + rnd() * 4, -Math.PI / 2, 13);
  fan(top[0] - 6, top[1] + 6, 9, -Math.PI / 2 - 0.5, 9);
  fan(top[0] + 6, top[1] + 7, 9, -Math.PI / 2 + 0.5, 9);
}

// 小尺寸水墨骑手：浓墨枯笔勾轮廓 + 淡墨平涂 + 翎毛细线（缩到 70px 高也认得出是鹈鹕骑车）
function drawInkRider(ctx, p) {
  const INK = 'rgba(26,21,14,0.95)';
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // 车轮：浓墨圈 + 细福条
  ctx.strokeStyle = INK;
  for (const w of [p.rear, p.front]) {
    ctx.lineWidth = 6.5; ctx.beginPath(); ctx.arc(w.x, w.y, w.r, 0, TAU); ctx.stroke();
    ctx.lineWidth = 2.2;
    for (let k = 0; k < 6; k++) { const a = w.a + k * Math.PI / 3; ctx.beginPath(); ctx.moveTo(w.x + Math.cos(a) * 9, w.y + Math.sin(a) * 9); ctx.lineTo(w.x + Math.cos(a) * (w.r - 5), w.y + Math.sin(a) * (w.r - 5)); ctx.stroke(); }
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(w.x, w.y, 7, 0, TAU); ctx.fill();
  }
  // 车架（主三角浓墨粗线 + 细辐条杆）
  ctx.strokeStyle = 'rgba(26,21,14,0.78)'; ctx.lineWidth = 7;
  for (const [a, b] of p.frame) { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(p.pedalL.x, p.pedalL.y); ctx.lineTo(p.bb.x, p.bb.y); ctx.lineTo(p.pedalR.x, p.pedalR.y); ctx.stroke();
  // 腿（细） + 蹼足
  ctx.lineWidth = 8;
  for (const lg of [p.thighL, p.thighR]) { ctx.beginPath(); ctx.moveTo(lg[0].x, lg[0].y); ctx.lineTo(lg[1].x, lg[1].y); ctx.lineTo(lg[2].x, lg[2].y); ctx.stroke(); }
  for (const pe of [p.pedalL, p.pedalR]) { ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(pe.x - 6, pe.y + 3); ctx.lineTo(pe.x + 14, pe.y + 1); ctx.stroke(); }
  // 尾羽（三片）
  ctx.fillStyle = 'rgba(44,37,27,0.55)';
  for (let k = 0; k < 3; k++) {
    ctx.beginPath(); ctx.moveTo(352, 424 + k * 9); ctx.lineTo(292 - k * 5, 412 + k * 14); ctx.lineTo(298, 426 + k * 14); ctx.lineTo(354, 442 + k * 9); ctx.closePath(); ctx.fill();
  }
  // 身（淡墨罩染 + 浓墨轮廓）
  ctx.save(); ctx.translate(398, 434); ctx.rotate(-0.2);
  const bg = ctx.createLinearGradient(0, -44, 0, 44);
  bg.addColorStop(0, 'rgba(214,204,180,0.92)'); bg.addColorStop(0.45, 'rgba(92,80,60,0.55)'); bg.addColorStop(1, 'rgba(40,33,24,0.72)');
  ctx.fillStyle = bg; ctx.beginPath(); ctx.ellipse(0, 0, 64, 43, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 6.5; ctx.stroke();
  // 折翼 + 羽行
  ctx.fillStyle = 'rgba(50,42,31,0.5)';
  ctx.beginPath(); ctx.moveTo(-44, -4); ctx.bezierCurveTo(-14, -34, 28, -32, 48, -2); ctx.bezierCurveTo(30, 20, -14, 26, -44, -4); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(18,14,10,0.7)'; ctx.lineWidth = 3.4;
  for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(32 - k * 13, -18 + k * 2); ctx.quadraticCurveTo(2 - k * 8, 2 + k * 4, -38 + k * 8, 10 + k * 4); ctx.stroke(); }
  ctx.restore();
  // 颈（粗笔，两道：浓墨底 + 淡墨芯）
  const nkx = (dx) => { ctx.beginPath(); ctx.moveTo(p.neckA.x + dx, p.neckA.y); ctx.quadraticCurveTo(p.neckA.x + 34 + dx, p.neckA.y - 56, p.head.x - 4 + dx, p.head.y + 14); };
  ctx.strokeStyle = INK; ctx.lineWidth = 15; nkx(0); ctx.stroke();
  ctx.strokeStyle = 'rgba(214,204,180,0.85)'; ctx.lineWidth = 6.5; nkx(0); ctx.stroke();
  // 翅（扶把）
  ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(p.shoulder.x, p.shoulder.y); ctx.quadraticCurveTo(p.elbow.x, p.elbow.y, p.grip.x, p.grip.y); ctx.stroke();
  // 头
  ctx.fillStyle = 'rgba(226,216,192,0.95)'; ctx.beginPath(); ctx.arc(p.head.x, p.head.y, 21, 0, TAU); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
  // 冠羽
  ctx.lineWidth = 6.5; ctx.beginPath(); ctx.moveTo(p.head.x - 14, p.head.y - 12); ctx.lineTo(p.head.x - 30, p.head.y - 6); ctx.moveTo(p.head.x - 13, p.head.y - 6); ctx.lineTo(p.head.x - 29, p.head.y + 3); ctx.stroke();
  // 喉囊（罩染）+ 长喙（浓墨）
  ctx.fillStyle = 'rgba(104,88,56,0.8)';
  ctx.beginPath(); ctx.moveTo(p.head.x + 14, p.head.y + 6); ctx.lineTo(p.billTipL.x, p.billTipL.y); ctx.quadraticCurveTo(p.pouchBottom.x, p.pouchBottom.y + 12, p.head.x + 2, p.head.y + 20); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(p.head.x + 12, p.head.y - 4); ctx.lineTo(p.billTipU.x, p.billTipU.y); ctx.lineTo(p.billTipL.x - 2, p.billTipL.y - 3); ctx.closePath(); ctx.fill();
  // 眼
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(p.eye.x, p.eye.y, 5.5, 0, TAU); ctx.fill();
  ctx.restore();
}

export function draw(ctx, local, global) {
  // —— 装裱绫边 ——
  ctx.fillStyle = '#cbbb96'; ctx.fillRect(0, 0, 1000, 1000);
  ctx.strokeStyle = 'rgba(70,56,34,0.5)'; ctx.lineWidth = 1.5; ctx.strokeRect(M - 8, M - 8, P.w + 16, P.h + 16);
  // 绫边暗花（菱形小纹）
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 1000, 1000); ctx.rect(P.x, P.y, P.w, P.h); ctx.clip('evenodd');
  ctx.strokeStyle = 'rgba(120,100,66,0.22)'; ctx.lineWidth = 1;
  for (let i = -1000; i < 1000; i += 22) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + 1000, 1000); ctx.moveTo(i + 1000, 0); ctx.lineTo(i, 1000); ctx.stroke(); }
  ctx.restore();

  // —— 画心 ——
  ctx.save(); ctx.beginPath(); ctx.rect(P.x, P.y, P.w, P.h); ctx.clip();
  ctx.fillStyle = '#e7ddc2'; ctx.fillRect(P.x, P.y, P.w, P.h);
  // 天色：上方淡墨晕
  const sky = ctx.createLinearGradient(0, P.y, 0, 420);
  sky.addColorStop(0, 'rgba(120,112,94,0.24)'); sky.addColorStop(1, 'rgba(120,112,94,0)');
  ctx.fillStyle = sky; ctx.fillRect(P.x, P.y, P.w, 420);

  // 远峰（左右肩，淡墨）
  peak(ctx, 116, 196, 486, 704, 3, 0.36, 0.85, 0.4);
  peak(ctx, 892, 204, 452, 704, 4, 0.38, 0.85, 0.4);
  // 左肩副峰 + 主峰（崖体）
  peak(ctx, 306, 148, 412, 730, 8, 0.6, 0.8, 0.55);
  peak(ctx, 512, 262, 108, 744, 1, 1, 1, 1);

  // 一线瀑布（主峰右腰深涧里）+ 水口烟雾
  const wfX = 706;
  ctx.save();
  // 涧槽：沿水线一条由浓转淡的暗底（多边形 + 竖向渐变，不留矩形边）
  const cg = ctx.createLinearGradient(0, 288, 0, 628);
  cg.addColorStop(0, 'rgba(16,13,9,0.5)'); cg.addColorStop(0.45, 'rgba(16,13,9,0.28)'); cg.addColorStop(1, 'rgba(16,13,9,0)');
  ctx.fillStyle = cg; ctx.beginPath(); ctx.moveTo(wfX - 24, 300); ctx.quadraticCurveTo(wfX, 280, wfX + 22, 294);
  ctx.quadraticCurveTo(wfX + 18, 470, wfX + 16, 628); ctx.lineTo(wfX - 12, 628); ctx.quadraticCurveTo(wfX - 18, 450, wfX - 24, 300); ctx.closePath(); ctx.fill();
  // 水帘（上窄下略散）
  const fl = ctx.createLinearGradient(0, 296, 0, 632); fl.addColorStop(0, 'rgba(246,240,220,0.96)'); fl.addColorStop(0.55, 'rgba(242,236,214,0.86)'); fl.addColorStop(0.86, 'rgba(238,231,208,0.5)'); fl.addColorStop(1, 'rgba(236,230,208,0)');
  ctx.fillStyle = fl; ctx.beginPath(); ctx.moveTo(wfX - 2, 296); ctx.quadraticCurveTo(wfX + 3, 460, wfX - 3, 630); ctx.lineTo(wfX + 5, 630); ctx.quadraticCurveTo(wfX + 6, 460, wfX + 3, 296); ctx.closePath(); ctx.fill();
  // 落水白线（向下流动）
  for (let k = 0; k < 14; k++) {
    const u = ((local * 0.42 + k / 14) % 1), yy = 300 + u * 280, a = Math.sin(u * Math.PI) * 0.55;
    ctx.strokeStyle = `rgba(252,247,230,${a.toFixed(3)})`; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(wfX + 1, yy); ctx.lineTo(wfX + 1.6, yy + 15); ctx.stroke();
  }
  // 水口水雾
  const sg = ctx.createRadialGradient(wfX, 624, 4, wfX, 624, 86);
  sg.addColorStop(0, 'rgba(238,231,210,0.8)'); sg.addColorStop(1, 'rgba(238,231,210,0)');
  ctx.fillStyle = sg; ctx.beginPath(); ctx.ellipse(wfX, 624, 86, 40, 0, 0, TAU); ctx.fill();
  ctx.restore();

  // 云带（压住山脚）
  const m = ctx.createLinearGradient(0, 566, 0, 706);
  m.addColorStop(0, 'rgba(233,224,200,0)'); m.addColorStop(0.45, 'rgba(233,224,200,0.88)'); m.addColorStop(0.72, 'rgba(233,224,200,0.8)'); m.addColorStop(1, 'rgba(233,224,200,0)');
  ctx.fillStyle = m; ctx.fillRect(P.x, 566, P.w, 142);
  for (let k = 0; k < 3; k++) {
    const px = 160 + k * 320 + Math.sin(local * 0.25 + k) * 26, py = 632 + k * 12;
    const dg = ctx.createRadialGradient(px, py, 10, px, py, 190);
    dg.addColorStop(0, 'rgba(236,228,206,0.55)'); dg.addColorStop(1, 'rgba(236,228,206,0)');
    ctx.fillStyle = dg; ctx.beginPath(); ctx.ellipse(px, py, 190, 46, 0, 0, TAU); ctx.fill();
  }

  // 中景坡陀：一条柔和的淡墨带（下缘渐隐，不留硬边）
  const mg2 = ctx.createLinearGradient(0, 650, 0, 800);
  mg2.addColorStop(0, 'rgba(96,90,74,0)'); mg2.addColorStop(0.35, 'rgba(96,90,74,0.22)'); mg2.addColorStop(1, 'rgba(96,90,74,0)');
  ctx.fillStyle = mg2; ctx.fillRect(P.x, 648, P.w, 160);

  // 近景：带小路的长坡
  ctx.save();
  ctx.beginPath(); ctx.moveTo(P.x, 1000);
  for (let x = P.x; x <= P.x + P.w; x += 8) ctx.lineTo(x, x < 250 ? 746 : pathY(x));
  ctx.lineTo(P.x + P.w, 1000); ctx.closePath();
  const rg = ctx.createLinearGradient(0, 660, 0, 946);
  rg.addColorStop(0, 'rgba(84,78,64,0.5)'); rg.addColorStop(0.5, 'rgba(76,70,58,0.36)'); rg.addColorStop(1, 'rgba(60,54,44,0.66)');
  ctx.fillStyle = rg; ctx.fill();
  ctx.strokeStyle = 'rgba(26,22,16,0.85)'; ctx.lineWidth = 3.4; ctx.stroke();
  // 坡面草点
  const rnd2 = K.mulberry32(909);
  for (let i = 0; i < 240; i++) {
    const x = P.x + rnd2() * P.w, top = x < 250 ? 746 : pathY(x), y = top + 6 + rnd2() * 150;
    ctx.fillStyle = `rgba(22,18,12,${(0.05 + rnd2() * 0.16).toFixed(3)})`;
    ctx.fillRect(x, y, 1.4 + rnd2() * 3, 1 + rnd2() * 1.6);
  }
  ctx.restore();

  // 小路上的一线白 + 远处小树（把鹈鹕衬成"一粒米"）
  ctx.strokeStyle = 'rgba(236,228,206,0.72)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); for (let x = 250; x <= P.x + P.w; x += 10) { const y = pathY(x); x === 250 ? ctx.moveTo(x, y + 3) : ctx.lineTo(x, y + 3); } ctx.stroke();
  const rnd3 = K.mulberry32(77);
  for (let k = 0; k < 26; k++) {                 // 坡上远树：小墨点成丛，离路缘留出空隙
    const x = 236 + k * 28 + rnd3() * 14, h = 10 + rnd3() * 10;
    for (let d = 0; d < 4; d++) {
      const a2 = 0.2 + rnd3() * 0.3;
      ctx.fillStyle = `rgba(30,25,18,${a2.toFixed(2)})`;
      ctx.beginPath(); ctx.ellipse(x + (rnd3() - 0.5) * 9, pathY(x) - 18 - rnd3() * h, 1.8 + rnd3() * 1.8, 1.2 + rnd3() * 1.2, rnd3(), 0, TAU); ctx.fill();
    }
  }

  // 寒林松（近景左右两丛）
  pine(ctx, 96, 748, 176, 11); pine(ctx, 176, 748, 128, 12); pine(ctx, 246, 746, 96, 13);
  pine(ctx, 892, pathY(892) + 4, 132, 21); pine(ctx, 954, pathY(954) + 6, 104, 22);

  // 鹈鹕（微末一粒：淡墨勾染的小人儿，像《溪山行旅》路上的行旅）
  const rx = riderX(local), ry = pathY(rx) + 2;
  ctx.save(); ctx.translate(rx, ry); ctx.scale(0.185, 0.185); ctx.translate(-500, -700);
  drawInkRider(ctx, pose(global));
  ctx.restore();
  // 小路上的车辙尘点
  for (let k = 0; k < 4; k++) {
    const dx = rx - 22 - k * 14, a = 0.25 * (1 - k / 4);
    ctx.fillStyle = `rgba(40,34,24,${a.toFixed(3)})`; ctx.beginPath(); ctx.arc(dx, ry - 3 - Math.sin(local * 5 + k) * 2, 2.4 + k * 0.6, 0, TAU); ctx.fill();
  }

  // 题款（竖排）+ 朱印
  const vt = '溪山行旅鹈鹕图';
  for (let k = 0; k < vt.length; k++) K.text(ctx, vt[k], 862, 130 + k * 34, { size: 27, fam: K.F.kai, weight: 600, color: 'rgba(34,28,20,0.82)' });
  K.sealStamp(ctx, 852, 384, 32, '墨戏', {});
  ctx.restore();

  // 画心内框线
  ctx.strokeStyle = 'rgba(60,46,28,0.7)'; ctx.lineWidth = 2.2; ctx.strokeRect(P.x - 1, P.y - 1, P.w + 2, P.h + 2);
}

// 推近看鹈鹕：1.7→3.0 s 推近，3.0–4.8 s 定住，4.8→5.65 s 拉回
export function zoom(local) {
  const w = K.window01(local, 1.7, 5.65, 0.34, 0.2);
  if (w <= 0.001) return null;
  const rx = riderX(local), ry = pathY(rx) - 14;
  return { z: 1 + 3.1 * K.easeInOut(w), fx: rx - 14, fy: ry - 18, w };
}
