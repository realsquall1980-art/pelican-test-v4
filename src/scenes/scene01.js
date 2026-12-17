// 01 撒哈拉岩画（约前4000，塔西里风格）：赭石颜料画在岩壁上，牧人和牛群停下来围观。
// 写实向：按塔西里岩画的自然主义比例画牛（长角、脊峰、肋腹、四肢关节、尾穗），分层赭石平涂 + 明暗 + 毛流；
// 牧人按塔西里细长人形（发饰、腰裙、长杖）。
// 梗（第 2 小节）：整群牛同时停步、昂头瞪眼盯着这只骑车的鸟（耳朵竖起、咀嚼停住）；两位牧人举杖指它。
import * as K from '../kit/index.js';
import { pose, TAU } from '../rig/pelican.js';

const TAU2 = TAU;
const C = { ochre: '#a3491f', deep: '#55210d', cream: '#f1e2c2', rock: '#c08d58' };

// —— 岩壁（缓存）：地层横带 + 斑驳 + 裂纹 + 砂粒 + 剥落坑 ——
function rockWall() {
  return K.layer('s01-rock', 1000, 1000, (g) => {
    const bg = g.createLinearGradient(0, 0, 0, 1000);
    bg.addColorStop(0, '#cf9c64'); bg.addColorStop(0.5, '#c08b55'); bg.addColorStop(1, '#a97a49');
    g.fillStyle = bg; g.fillRect(0, 0, 1000, 1000);
    const rnd = K.mulberry32(41);
    for (let i = 0; i < 30; i++) {
      const x = rnd() * 1000, y = rnd() * 1000, r = 80 + rnd() * 250;
      const col = rnd() < 0.5 ? '236,196,140' : '140,96,54';
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(${col},${0.10 + rnd() * 0.14})`); gr.addColorStop(1, `rgba(${col},0)`);
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    // 地层横带（起伏条带，带断口）
    for (let b = 0; b < 10; b++) {
      const y0 = 40 + b * 100 + rnd() * 30;
      g.beginPath(); g.moveTo(0, y0);
      for (let x = 0; x <= 1000; x += 50) g.lineTo(x, y0 + Math.sin(x * 0.006 + b * 1.7) * 14 + Math.sin(x * 0.021 + b) * 5);
      g.lineTo(1000, y0 + 40); for (let x = 1000; x >= 0; x -= 50) g.lineTo(x, y0 + 40 + Math.sin(x * 0.006 + b * 1.7) * 14 + Math.sin(x * 0.021 + b) * 5);
      g.closePath();
      g.fillStyle = b % 2 ? 'rgba(246,214,160,0.10)' : 'rgba(110,70,36,0.12)'; g.fill();
      g.strokeStyle = 'rgba(92,58,28,0.18)'; g.lineWidth = 1.8; g.stroke();
    }
    // 细层理（薄线）
    g.lineWidth = 1.1;
    for (let i = 0; i < 40; i++) {
      const y = rnd() * 1000; g.strokeStyle = `rgba(${rnd() < 0.5 ? '96,62,32' : '240,210,160'},${0.06 + rnd() * 0.08})`;
      g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 1000; x += 40) g.lineTo(x, y + Math.sin(x * 0.015 + i) * 4 + (rnd() - 0.5) * 2); g.stroke();
    }
    // 裂纹（分叉）
    g.strokeStyle = 'rgba(64,38,18,0.5)'; g.lineWidth = 2;
    for (let i = 0; i < 10; i++) {
      let x = rnd() * 1000, y = rnd() * 900; g.beginPath(); g.moveTo(x, y);
      for (let s = 0; s < 8; s++) { x += (rnd() - 0.4) * 60; y += 18 + rnd() * 46; g.lineTo(x, y); if (rnd() < 0.35) { g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 50, y + 26); g.moveTo(x, y); } }
      g.stroke();
    }
    // 剥落浅坑 / 砂粒
    K.speckle(g, 1000, 1000, { seed: 7, n: 5200, light: 0.12, dark: 0.12, size: 2.2 });
    for (let i = 0; i < 44; i++) { g.fillStyle = `rgba(236,206,160,${0.10 + rnd() * 0.14})`; g.beginPath(); g.ellipse(rnd() * 1000, rnd() * 1000, 6 + rnd() * 20, 4 + rnd() * 10, rnd() * 3, 0, TAU2); g.fill(); }
  });
}
// 手印（缓存）：奶白喷斑 + 岩色手形（负型）
function hands() {
  return K.layer('s01-hands', 420, 230, (g) => {
    const one = (x, y, s, rot) => {
      const gr = g.createRadialGradient(x, y, 4, x, y, 44 * s);
      gr.addColorStop(0, 'rgba(244,228,196,0.88)'); gr.addColorStop(0.75, 'rgba(244,228,196,0.45)'); gr.addColorStop(1, 'rgba(244,228,196,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, 46 * s, 0, TAU2); g.fill();
      g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = 'rgba(176,128,80,0.95)';
      g.beginPath(); g.ellipse(0, 6 * s, 12 * s, 15 * s, 0, 0, TAU2); g.fill();
      for (let f = 0; f < 5; f++) { const a = -1.05 + f * 0.42; g.beginPath(); g.ellipse(Math.sin(a) * 20 * s, 4 * s - Math.cos(a) * 22 * s, 4 * s, 13 * s, a, 0, TAU2); g.fill(); }
      g.restore();
    };
    one(70, 120, 1.05, 0.1); one(160, 80, 0.9, -0.15); one(250, 130, 1.0, 0.2); one(330, 75, 0.8, -0.05); one(120, 190, 0.75, 0.3);
  });
}

// ---------- 几何工具 ----------
function bez(p0, p1, p2, p3, n = 10) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, v = 1 - u;
    out.push([v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0],
              v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]]);
  }
  return out;
}
// 变宽肢体：沿折线生成带状多边形路径
function ribbonPath(ctx, pts, w0, w1) {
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
  ctx.closePath();
  return { a: pts[0], b: pts[n - 1], wa: w0 / 2, wb: w1 / 2 };
}
function limb(ctx, pts, w0, w1, fill, stroke = null, lw = 0) {
  const e = ribbonPath(ctx, pts, w0, w1);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 2; ctx.stroke(); }
  if (fill) {
    ctx.fillStyle = fill;
    ctx.beginPath(); ctx.arc(e.a[0], e.a[1], e.wa, 0, TAU2); ctx.fill();
    ctx.beginPath(); ctx.arc(e.b[0], e.b[1], e.wb, 0, TAU2); ctx.fill();
  }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 2; ctx.beginPath(); ctx.arc(e.b[0], e.b[1], e.wb, 0, TAU2); ctx.stroke(); }
}

// ---------- 牛（塔西里式长角牛：写实比例） ----------
const PAL = {
  red: { b: '#8f3c1b', l: '#e4bb87', d: '#4c1b09', s: '#5f2410' },
  cream: { b: '#e2cca3', l: '#f8efd8', d: '#7c4620', s: '#a8703e' },
  tan: { b: '#b9763f', l: '#edcf9e', d: '#55230d', s: '#7a3a18' },
};
function cow(ctx, x, y, s, o = {}) {
  const look = o.look ?? 0, flip = o.flip ?? 1, seed = o.seed ?? 1, pal = PAL[o.pal || 'red'];
  const t = o.t ?? 0, still = !!o.still;
  ctx.save(); ctx.translate(x, y); ctx.scale(flip * s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const br = still ? 0 : Math.sin(t * 2.4 + seed) * 1.4;              // 呼吸
  const sw = still ? 0.05 : Math.sin(t * 1.9 + seed * 2.1) * 0.3;     // 尾摆
  const chomp = still ? 0 : Math.sin(t * 5.2 + seed) * 1.6;           // 反刍咀嚼

  // —— 远侧腿（暗，先画） ——
  limb(ctx, [[28, -112], [20, -84], [28, -46], [32, -16], [36, -5]], 24, 9, pal.s);
  limb(ctx, [[26, -112], [-6, -84], [-30, -52], [-26, -16], [-22, -5]], 32, 9, pal.s);
  // 远侧蹄
  ctx.fillStyle = pal.d;
  for (const hx of [36, -22]) { ctx.beginPath(); ctx.ellipse(hx + 1, -3, 7, 4.2, 0, 0, TAU2); ctx.fill(); }

  // —— 尾（在身后，先画） ——
  ctx.save(); ctx.translate(-64, -126); ctx.rotate(sw);
  limb(ctx, bez([0, 0], [-14, 8], [-22, 32], [-18, 58], 8), 8, 4, pal.b, pal.d, 1.4);
  ctx.fillStyle = pal.d; ctx.beginPath(); ctx.ellipse(-17, 69, 5.4, 14, 0.1, 0, TAU2); ctx.fill();
  ctx.restore();

  // —— 体 ——
  const bodyPath = () => {
    ctx.beginPath();
    ctx.moveTo(32, -155 + br);                                                    // 鬐甲
    ctx.bezierCurveTo(12, -151, -10, -147, -30, -143 + br);                       // 背 → 腰
    ctx.bezierCurveTo(-46, -140, -60, -134, -68, -124);                           // 尻
    ctx.bezierCurveTo(-80, -110, -78, -92, -64, -85);                             // 臀 → 后腿后缘
    ctx.bezierCurveTo(-50, -83, -36, -92, -20, -88);                              // 膝褶（胁部上收）
    ctx.bezierCurveTo(-2, -82, 16, -78, 34, -81 + br);                            // 腹线
    ctx.bezierCurveTo(48, -84, 58, -96, 62, -108);                                // 胸底
    ctx.bezierCurveTo(67, -124, 61, -140, 48, -150);                              // 前胸 → 肩前
    ctx.bezierCurveTo(43, -154, 37, -156, 32, -155 + br);
    ctx.closePath();
  };
  bodyPath(); ctx.fillStyle = pal.b; ctx.fill();
  // 体明暗 + 毛流（裁在体内）
  ctx.save(); bodyPath(); ctx.clip();
  let g = ctx.createLinearGradient(0, -158, 0, -78);
  g.addColorStop(0, 'rgba(255,236,200,0.30)'); g.addColorStop(0.32, 'rgba(255,236,200,0.05)');
  g.addColorStop(0.62, 'rgba(40,14,4,0.06)'); g.addColorStop(1, 'rgba(34,10,2,0.36)');
  ctx.fillStyle = g; ctx.fillRect(-90, -170, 170, 110);
  let rg = ctx.createRadialGradient(18, -150, 4, 18, -150, 74);
  rg.addColorStop(0, 'rgba(255,238,205,0.32)'); rg.addColorStop(1, 'rgba(255,238,205,0)');
  ctx.fillStyle = rg; ctx.fillRect(-90, -170, 170, 110);
  rg = ctx.createRadialGradient(-52, -98, 4, -52, -98, 54);
  rg.addColorStop(0, 'rgba(36,12,4,0.30)'); rg.addColorStop(1, 'rgba(36,12,4,0)');
  ctx.fillStyle = rg; ctx.fillRect(-90, -170, 170, 110);
  const rnd = K.mulberry32(seed * 71 + 13);
  for (let i = 0; i < 150; i++) {                                               // 毛流短笔
    const px = -76 + rnd() * 148, py = -152 + rnd() * 76, L = 5 + rnd() * 8, sl = 0.25 + rnd() * 0.3;
    ctx.strokeStyle = rnd() < 0.6 ? `rgba(30,10,3,${(0.025 + rnd() * 0.05).toFixed(3)})` : `rgba(252,232,196,${(0.025 + rnd() * 0.05).toFixed(3)})`;
    ctx.lineWidth = 1 + rnd() * 1.1;
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - L * sl, py + L); ctx.stroke();
  }
  if (o.dapple) for (let i = 0; i < 34; i++) {                                 // 塔西里式点斑
    const px = -46 + rnd() * 74, py = -128 + rnd() * 40;
    ctx.fillStyle = 'rgba(248,226,186,0.14)'; ctx.beginPath(); ctx.ellipse(px, py, 2 + rnd() * 3.2, 1.6 + rnd() * 2.2, rnd(), 0, TAU2); ctx.fill();
  }
  ctx.restore();

  // —— 近侧腿（亮色，压在体前） ——
  limb(ctx, [[40, -116], [28, -86], [32, -46], [36, -16], [40, -5]], 30, 10, pal.b, pal.d, 1.6);
  limb(ctx, [[-38, -116], [-20, -86], [-46, -52], [-40, -16], [-35, -5]], 42, 11, pal.b, pal.d, 1.6);
  // 关节暗影（膝 / 飞节）
  ctx.fillStyle = 'rgba(40,14,4,0.16)';
  ctx.beginPath(); ctx.ellipse(32, -46, 7, 5, 0.2, 0, TAU2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-46, -52, 8, 6, -0.3, 0, TAU2); ctx.fill();
  // 蹄（近侧，双瓣）
  ctx.fillStyle = pal.d; ctx.beginPath(); ctx.ellipse(42, -2.5, 8, 4.6, 0.05, 0, TAU2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-33, -2.5, 8, 4.6, 0.05, 0, TAU2); ctx.fill();
  ctx.strokeStyle = 'rgba(20,8,2,0.4)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(42, -6.5); ctx.lineTo(42, 0.6); ctx.stroke();
  // 乳房（母牛）
  if (o.udder) {
    ctx.fillStyle = 'rgba(255,238,206,0.30)'; ctx.beginPath(); ctx.ellipse(-22, -76, 13, 8.5, 0.08, 0, TAU2); ctx.fill();
    ctx.strokeStyle = 'rgba(60,22,8,0.30)'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.arc(-22, -76, 13, 0.15, Math.PI - 0.2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-26, -69); ctx.lineTo(-27, -61); ctx.moveTo(-18, -69); ctx.lineTo(-18, -61); ctx.stroke();
  }

  // —— 颈（从鬐甲前伸向头） ——
  const neckTop = [74, -172 + look * -4];
  limb(ctx, bez([30, -142], [42, -152], [58, -164], neckTop, 8), 50, 27, pal.b);
  // 颈侧暗影
  ctx.save();
  ribbonPath(ctx, bez([30, -142], [42, -152], [58, -164], neckTop, 8), 50, 27); ctx.clip();
  g = ctx.createLinearGradient(0, -176, 0, -128); g.addColorStop(0, 'rgba(255,236,200,0.22)'); g.addColorStop(0.5, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(34,10,2,0.34)');
  ctx.fillStyle = g; ctx.fillRect(10, -200, 100, 90);
  ctx.restore();

  // —— 头（绕颈顶转动：look=1 昂头瞪眼） ——
  ctx.save(); ctx.translate(neckTop[0], neckTop[1]); ctx.rotate(-0.10 - look * 0.30);
  // 双角（近角 + 远角；琴形长角，向后外再向前上挑）
  const horn = (dx, dy, w0, col) => {
    ctx.save(); ctx.translate(dx, dy);
    limb(ctx, bez([2, -2], [-26, -14], [-22, -40], [8, -52], 9), w0, 3, col);
    ctx.restore();
  };
  horn(-7, -3, 8, pal.s);
  horn(0, 0, 9, pal.l);
  // 耳（后伸；look 时竖起前转）
  ctx.save(); ctx.translate(-2, 6); ctx.rotate(-0.55 + look * 0.4);
  ctx.fillStyle = pal.b; ctx.beginPath(); ctx.ellipse(-13, 0, 11, 5.2, -0.18, 0, TAU2); ctx.fill();
  ctx.fillStyle = pal.s; ctx.beginPath(); ctx.ellipse(-13, 0.5, 7.4, 3, -0.18, 0, TAU2); ctx.fill();
  ctx.strokeStyle = pal.d; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(-13, 0, 11, 5.2, -0.18, 0, TAU2); ctx.stroke();
  ctx.restore();
  // 头骨轮廓
  const headPath = () => {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(8, -8, 18, -8, 26, -2);          // 额
    ctx.bezierCurveTo(36, 6, 46, 16, 55, 25);          // 鼻梁
    ctx.bezierCurveTo(60, 30, 58, 37, 52, 37);         // 鼻端 / 上唇
    ctx.bezierCurveTo(46, 38, 40, 36, 36, 33);         // 上唇 → 口角
    ctx.bezierCurveTo(30, 39 + chomp * 0.4, 20, 40, 14, 35);  // 下唇 / 下颌
    ctx.bezierCurveTo(6, 31, 0, 24, -6, 14);           // 下颌角
    ctx.bezierCurveTo(-10, 6, -6, 0, 0, 0);            // 颊
    ctx.closePath();
  };
  headPath(); ctx.fillStyle = pal.b; ctx.fill();
  ctx.save(); headPath(); ctx.clip();
  g = ctx.createLinearGradient(0, -10, 0, 40); g.addColorStop(0, 'rgba(255,238,206,0.26)'); g.addColorStop(0.6, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(34,10,2,0.30)');
  ctx.fillStyle = g; ctx.fillRect(-16, -16, 84, 62);
  ctx.restore();
  ctx.strokeStyle = pal.d; ctx.lineWidth = 1.5; headPath(); ctx.stroke();
  // 鼻镜（浅）+ 鼻孔
  ctx.fillStyle = 'rgba(60,26,12,0.5)'; ctx.beginPath(); ctx.ellipse(53, 31, 4.6, 2.6, 0.5, 0, TAU2); ctx.fill();
  ctx.strokeStyle = pal.d; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(46, 33); ctx.lineTo(52, 36); ctx.stroke();
  // 眼（写实：小杏仁眼 + 眉脊；look 时睁大露出一线高光）
  const er = 3.0 + look * 1.5;
  ctx.fillStyle = '#2a1106'; ctx.beginPath(); ctx.ellipse(17, 3, er + 0.6, er * 0.82, -0.1, 0, TAU2); ctx.fill();
  ctx.fillStyle = 'rgba(248,232,200,0.9)'; ctx.beginPath(); ctx.arc(16.2, 2.1, 0.85 + look * 0.5, 0, TAU2); ctx.fill();
  ctx.strokeStyle = pal.d; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(11, -1 - look * 1.2); ctx.quadraticCurveTo(17, -3 - look * 2.2, 23, -1.5 - look * 0.6); ctx.stroke();   // 眉脊
  // 颊纹
  ctx.strokeStyle = 'rgba(40,14,4,0.28)'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(4, 12); ctx.quadraticCurveTo(12, 20, 18, 30); ctx.stroke();
  ctx.restore();

  ctx.restore();
}

// ---------- 牧人（塔西里细长人形：发饰、腰裙、长杖） ----------
function herder(ctx, x, y, s, o = {}) {
  const raise = o.raise ?? 0, flip = o.flip ?? 1, t = o.t ?? 0, seed = o.seed ?? 2;
  const BONE = '#e9d5ae', MID = '#a34a22', DARK = '#4f1d0b', SH = '#c9a476';
  ctx.save(); ctx.translate(x, y); ctx.scale(flip * s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const sway = Math.sin(t * 1.6 + seed) * 1.2;
  // 远侧腿（暗）
  limb(ctx, [[-10, -86], [-22, -46], [-16, -8]], 24, 9, SH);
  ctx.fillStyle = DARK; ctx.beginPath(); ctx.ellipse(-8, -3, 13, 5, 0, 0, TAU2); ctx.fill();
  // 远侧臂
  limb(ctx, [[-10, -140], [-26 + sway, -116], [-20 + sway, -96]], 14, 8, SH);
  // 近侧腿
  limb(ctx, [[4, -86], [16, -46], [10, -6]], 26, 10, BONE, DARK, 1.4);
  ctx.fillStyle = DARK; ctx.beginPath(); ctx.ellipse(16, -2.5, 14, 5.2, 0.04, 0, TAU2); ctx.fill();
  // 躯干（胸宽腰细，微前倾）
  ctx.beginPath();
  ctx.moveTo(-16, -148); ctx.bezierCurveTo(0, -156, 18, -154, 25, -146);
  ctx.bezierCurveTo(29, -128, 21, -106, 15, -94);
  ctx.bezierCurveTo(6, -84, -8, -84, -15, -92);
  ctx.bezierCurveTo(-24, -108, -25, -132, -16, -148);
  ctx.closePath(); ctx.fillStyle = BONE; ctx.fill(); ctx.strokeStyle = DARK; ctx.lineWidth = 1.5; ctx.stroke();
  // 胸腹暗影
  ctx.save(); ctx.clip();
  let g = ctx.createLinearGradient(0, -154, 0, -86); g.addColorStop(0, 'rgba(255,246,222,0.35)'); g.addColorStop(0.6, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(60,26,10,0.30)');
  ctx.fillStyle = g; ctx.fillRect(-30, -160, 70, 80); ctx.restore();
  // 腰裙（兽皮 / 赭色织带）
  ctx.beginPath(); ctx.moveTo(-17, -96); ctx.quadraticCurveTo(0, -92, 16, -96); ctx.lineTo(20, -70); ctx.lineTo(-2, -78); ctx.lineTo(-14, -66); ctx.lineTo(-21, -92); ctx.closePath();
  ctx.fillStyle = MID; ctx.fill(); ctx.strokeStyle = DARK; ctx.lineWidth = 1.3; ctx.stroke();
  // 腰带珠点
  ctx.fillStyle = BONE; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(-15 + k * 6.4, -94, 1.7, 0, TAU2); ctx.fill(); }
  // 颈
  limb(ctx, [[3, -148], [5, -160]], 13, 11, BONE, DARK, 1.2);
  // 头（椭圆 + 发帽 + 羽饰 + 胡）
  ctx.fillStyle = BONE; ctx.beginPath(); ctx.ellipse(5, -172, 11.5, 13.5, 0.05, 0, TAU2); ctx.fill(); ctx.strokeStyle = DARK; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.fillStyle = DARK; ctx.beginPath(); ctx.moveTo(-7, -176); ctx.bezierCurveTo(-10, -192, 6, -196, 16, -184); ctx.bezierCurveTo(10, -187, 0, -184, -7, -176); ctx.closePath(); ctx.fill();
  // 羽饰（三根）
  for (let k = 0; k < 3; k++) {
    limb(ctx, bez([3 - k * 2, -190], [-6 - k * 3, -202], [-14 - k * 4, -212], [-8 - k * 5 - k * 2, -228 + k * 6], 6), 5.5, 1.6, k === 1 ? MID : DARK);
  }
  // 眼 / 眉 / 鼻 / 胡
  ctx.fillStyle = DARK; ctx.beginPath(); ctx.arc(10, -176, 1.9, 0, TAU2); ctx.fill();
  ctx.strokeStyle = DARK; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(6, -180); ctx.lineTo(14, -180); ctx.stroke();
  ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(15, -174); ctx.lineTo(17.5, -168); ctx.lineTo(13, -166); ctx.stroke();
  ctx.fillStyle = 'rgba(60,30,14,0.75)'; ctx.beginPath(); ctx.moveTo(6, -162); ctx.quadraticCurveTo(12, -158, 12, -152); ctx.quadraticCurveTo(4, -156, 2, -164); ctx.closePath(); ctx.fill();
  // 近侧臂（举杖：抬肩→屈肘→手上举指向前方）
  const sh = [18, -142], el = [34 - raise * 4, -120 - raise * 16], hd = [44 + raise * 12, -102 - raise * 44];
  limb(ctx, bez(sh, [sh[0] + 10, sh[1] + 4], [el[0], el[1]], el, 5), 17, 12, BONE, DARK, 1.4);
  limb(ctx, bez(el, [(el[0] + hd[0]) / 2 - 2, el[1] - 2], [hd[0], hd[1]], hd, 5), 12, 8.5, BONE, DARK, 1.4);
  // 手
  ctx.fillStyle = BONE; ctx.beginPath(); ctx.arc(hd[0], hd[1], 6.6, 0, TAU2); ctx.fill(); ctx.strokeStyle = DARK; ctx.lineWidth = 1.3; ctx.stroke();
  // 长杖（握在手里：常态竖拄地，raise 时抬起斜指骑手）
  const tilt = -0.12 + raise * 0.46, len = 196;
  const tx = Math.sin(tilt), ty = -Math.cos(tilt);
  const pTop = [hd[0] + tx * len * 0.78, hd[1] + ty * len * 0.78], pBot = [hd[0] - tx * len * 0.22, hd[1] - ty * len * 0.22];
  ctx.strokeStyle = DARK; ctx.lineWidth = 4.6; ctx.beginPath(); ctx.moveTo(pBot[0], pBot[1]); ctx.lineTo(pTop[0], pTop[1]); ctx.stroke();
  ctx.fillStyle = MID; ctx.beginPath(); ctx.arc(pTop[0], pTop[1], 5.4, 0, TAU2); ctx.fill();
  ctx.strokeStyle = DARK; ctx.lineWidth = 1.3; ctx.stroke();
  ctx.restore();
}

// ---------- 岩画鹈鹕骑手（塔西里式平涂：奶白身 + 赭红勾线，去掉贴纸式粗描边） ----------
function rockRider(ctx, p, x, y, s) {
  const R = '#a8481e', D = '#5b2410', Cr = '#f2e4c6', Wing = '#dcc49c';
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.translate(-500, -700);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // 车轮
  for (const w of [p.rear, p.front]) {
    ctx.strokeStyle = R; ctx.lineWidth = 11; ctx.beginPath(); ctx.arc(w.x, w.y, w.r, 0, TAU2); ctx.stroke();
    ctx.strokeStyle = Cr; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(w.x, w.y, w.r - 7.5, 0, TAU2); ctx.stroke();
    ctx.strokeStyle = D; ctx.lineWidth = 4;
    for (let k = 0; k < 4; k++) { const a = w.a * 0.6 + k * Math.PI / 2; ctx.beginPath(); ctx.moveTo(w.x + Math.cos(a) * 8, w.y + Math.sin(a) * 8); ctx.lineTo(w.x + Math.cos(a) * (w.r - 6), w.y + Math.sin(a) * (w.r - 6)); ctx.stroke(); }
    ctx.fillStyle = D; ctx.beginPath(); ctx.arc(w.x, w.y, 6.5, 0, TAU2); ctx.fill();
    ctx.fillStyle = R; ctx.beginPath(); ctx.arc(w.x, w.y, 2.6, 0, TAU2); ctx.fill();
  }
  // 车架（赭红单色，细一点）
  ctx.strokeStyle = R; ctx.lineWidth = 10;
  for (const [a, b] of p.frame) { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
  ctx.strokeStyle = D; ctx.lineWidth = 3;
  for (const [a, b] of p.frame) { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
  // 曲柄 + 腿（奶白细腿，赭色蹼足）
  ctx.strokeStyle = D; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(p.pedalL.x, p.pedalL.y); ctx.lineTo(p.bb.x, p.bb.y); ctx.lineTo(p.pedalR.x, p.pedalR.y); ctx.stroke();
  for (const lg of [p.thighL, p.thighR]) { limb(ctx, lg.map((q) => [q.x, q.y]), 22, 11, Cr, D, 2.4); }
  for (const pe of [p.pedalL, p.pedalR]) { ctx.fillStyle = R; ctx.beginPath(); ctx.moveTo(pe.x - 7, pe.y + 2); ctx.lineTo(pe.x + 15, pe.y + 1); ctx.lineTo(pe.x + 4, pe.y - 7); ctx.closePath(); ctx.fill(); }
  // 尾羽
  ctx.fillStyle = Wing; ctx.strokeStyle = D; ctx.lineWidth = 2.2;
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(354, 424 + k * 9); ctx.lineTo(292 - k * 4, 414 + k * 13); ctx.lineTo(298, 428 + k * 13); ctx.lineTo(356, 440 + k * 9); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  // 身
  ctx.save(); ctx.translate(398, 434); ctx.rotate(-0.2);
  ctx.fillStyle = Cr; ctx.beginPath(); ctx.ellipse(0, 0, 64, 43, 0, 0, TAU2); ctx.fill();
  ctx.strokeStyle = D; ctx.lineWidth = 2.6; ctx.stroke();
  // 折翼（翼覆在体侧：几层羽片）
  ctx.fillStyle = Wing; ctx.beginPath(); ctx.moveTo(-46, -6); ctx.bezierCurveTo(-18, -38, 30, -34, 50, -2); ctx.bezierCurveTo(34, 22, -14, 30, -46, -6); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(91,36,16,0.55)'; ctx.lineWidth = 1.6;
  for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(34 - k * 14, -20 + k * 2); ctx.quadraticCurveTo(4 - k * 8, 4 + k * 5, -40 + k * 7, 12 + k * 4); ctx.stroke(); }
  ctx.restore();
  // 颈（奶白带状 + 细勾）
  const nk = bez([p.neckA.x, p.neckA.y], [p.neckA.x + 30, p.neckA.y - 40], [p.head.x + 4, p.head.y + 46], [p.head.x - 2, p.head.y + 14], 8);
  limb(ctx, nk, 34, 21, Cr, D, 2.4);
  // 头
  ctx.fillStyle = Cr; ctx.beginPath(); ctx.arc(p.head.x, p.head.y, 21, 0, TAU2); ctx.fill(); ctx.strokeStyle = D; ctx.lineWidth = 2.4; ctx.stroke();
  // 冠羽（脑后三翎）
  for (let k = 0; k < 3; k++) { limb(ctx, bez([p.head.x - 12, p.head.y - 12 + k * 3], [p.head.x - 26, p.head.y - 16 + k * 4], [p.head.x - 34, p.head.y - 8 + k * 5], [p.head.x - 30, p.head.y + 4 + k * 6], 5), 6, 2, Wing, D, 1.6); }
  // 长喙 + 喉囊
  ctx.fillStyle = R; ctx.beginPath(); ctx.moveTo(p.head.x + 13, p.head.y - 5); ctx.lineTo(p.billTipU.x, p.billTipU.y); ctx.lineTo(p.billTipL.x, p.billTipL.y);
  ctx.quadraticCurveTo(p.pouchBottom.x, p.pouchBottom.y + 13, p.head.x + 3, p.head.y + 20); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = D; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.strokeStyle = 'rgba(91,36,16,0.5)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(p.head.x + 26, p.head.y + 12); ctx.quadraticCurveTo(p.pouchBottom.x - 8, p.pouchBottom.y + 4, p.billTipL.x - 8, p.billTipL.y - 2); ctx.stroke();  // 囊褶
  ctx.fillStyle = Cr; ctx.beginPath(); ctx.moveTo(p.head.x + 18, p.head.y - 5); ctx.lineTo(p.billTipU.x - 2, p.billTipU.y - 3); ctx.lineTo(p.billTipL.x - 8, p.billTipL.y - 9); ctx.lineTo(p.head.x + 18, p.head.y + 4); ctx.closePath(); ctx.fill(); ctx.strokeStyle = D; ctx.lineWidth = 2; ctx.stroke();
  // 眼（圆点 + 奶白眼圈）
  ctx.fillStyle = Cr; ctx.beginPath(); ctx.arc(p.eye.x + 1, p.eye.y + 1, 6.4, 0, TAU2); ctx.fill();
  ctx.fillStyle = D; ctx.beginPath(); ctx.arc(p.eye.x + 1.5, p.eye.y + 1, 3.6, 0, TAU2); ctx.fill();
  // 翅（扶把）
  const wg = bez([p.shoulder.x, p.shoulder.y], [p.shoulder.x + 16, p.shoulder.y + 22], [p.elbow.x, p.elbow.y], [p.grip.x, p.grip.y], 8);
  limb(ctx, wg, 20, 11, Wing, D, 2.2);
  ctx.fillStyle = Cr; ctx.beginPath(); ctx.arc(p.grip.x + 4, p.grip.y, 7, 0, TAU2); ctx.fill(); ctx.strokeStyle = D; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
}

// —— 小型羚羊剪影（远处一群，充画面层次：平涂赭色 + 细腿 + 细角） ——
function gazelle(ctx, x, y, s, o = {}) {
  const flip = o.flip ?? 1, col = o.col || '#a44a1f', pale = o.pale || '#e3c69a';
  ctx.save(); ctx.translate(x, y); ctx.scale(flip * s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // 远侧腿（暗）
  limb(ctx, [[-14, -40], [-22, -22], [-18, -2]], 9, 6, '#7e3415');
  limb(ctx, [[16, -42], [22, -24], [26, -2]], 10, 6, '#7e3415');
  // 近侧腿（细长，飞节略弯）
  limb(ctx, [[-18, -40], [-14, -20], [-24, -4]], 11, 5.5, col);
  limb(ctx, [[12, -42], [10, -22], [6, -4]], 12, 5.5, col);
  // 体（背线起伏 + 腹线）
  ctx.beginPath();
  ctx.moveTo(-30, -52); ctx.bezierCurveTo(-18, -62, 6, -64, 20, -58);
  ctx.bezierCurveTo(30, -54, 32, -44, 24, -38);
  ctx.bezierCurveTo(10, -32, -10, -32, -22, -38);
  ctx.bezierCurveTo(-30, -42, -34, -48, -30, -52); ctx.closePath();
  ctx.fillStyle = col; ctx.fill();
  // 腹下浅色
  ctx.save(); ctx.clip(); ctx.fillStyle = pale; ctx.globalAlpha = 0.55; ctx.fillRect(-30, -42, 60, 16); ctx.restore();
  // 颈 + 头
  limb(ctx, bez([16, -56], [24, -70], [28, -82], [30, -90], 6), 16, 10, col);
  ctx.beginPath(); ctx.ellipse(34, -94, 13, 7.5, 0.22, 0, TAU2); ctx.fillStyle = col; ctx.fill();
  ctx.beginPath(); ctx.moveTo(44, -96); ctx.lineTo(52, -92); ctx.lineTo(44, -90); ctx.closePath(); ctx.fill();
  // 角（短直，向后上）
  ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(29, -100); ctx.quadraticCurveTo(24, -110, 22, -120); ctx.moveTo(33, -101); ctx.quadraticCurveTo(29, -110, 28, -121); ctx.stroke();
  // 耳
  ctx.beginPath(); ctx.ellipse(24, -96, 6, 2.6, -0.5, 0, TAU2); ctx.fill();
  // 尾
  limb(ctx, [[-30, -50], [-42, -46], [-48, -40]], 5, 2.5, col);
  ctx.restore();
}

// 地面基线（赭色断线）
function groundStroke(ctx, y0, amp, seed, x0 = 20, x1 = 980) {
  const rnd = K.mulberry32(seed);
  ctx.save(); ctx.strokeStyle = 'rgba(104,44,18,0.62)'; ctx.lineWidth = 6.5; ctx.lineCap = 'round';
  let x = x0;
  while (x < x1) {
    const len = 40 + rnd() * 130;
    ctx.beginPath();
    for (let s = 0; s <= len; s += 12) { const xx = x + s, yy = y0 + Math.sin(xx * 0.012 + seed) * amp + Math.sin(xx * 0.05) * amp * 0.4; s ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
    ctx.stroke();
    x += len + 14 + rnd() * 40;
  }
  ctx.restore();
}

export function draw(ctx, local, global) {
  ctx.drawImage(rockWall(), 0, 0);
  // 日轮 + 螺旋 + 点列（右上）
  ctx.save(); ctx.strokeStyle = C.ochre; ctx.lineWidth = 6; ctx.globalAlpha = 0.86;
  ctx.beginPath(); ctx.arc(846, 148, 42, 0, TAU2); ctx.stroke();
  ctx.lineWidth = 4; for (let k = 0; k < 14; k++) { const a = k * TAU2 / 14 + 0.12; ctx.beginPath(); ctx.moveTo(846 + Math.cos(a) * 52, 148 + Math.sin(a) * 52); ctx.lineTo(846 + Math.cos(a) * (64 + (k % 2) * 6), 148 + Math.sin(a) * (64 + (k % 2) * 6)); ctx.stroke(); }
  ctx.fillStyle = C.ochre; ctx.beginPath(); ctx.arc(846, 148, 15, 0, TAU2); ctx.fill();
  ctx.lineWidth = 5; ctx.beginPath(); for (let a = 0; a < 20; a += 0.15) { const r = 4 + a * 3.1; const px = 650 + Math.cos(a) * r, py = 132 + Math.sin(a) * r; a ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke();
  for (let k = 0; k < 12; k++) { ctx.beginPath(); ctx.arc(430 + (k % 6) * 26, 78 + Math.floor(k / 6) * 26, 5.5, 0, TAU2); ctx.fill(); }
  ctx.restore();
  ctx.drawImage(hands(), 34, 40);

  // 梗窗口：2.0–4.1 整群牛停步昂头瞪眼，牧人举杖
  const look = K.sstep(K.clamp((local - 2.0) / 0.3)) * (1 - K.sstep(K.clamp((local - 4.1) / 0.3)));
  const still = look > 0.5;

  // 远处一小群羚羊（上层岩面，小、淡、不抢戏）
  gazelle(ctx, 120, 380, 0.36, { col: '#9d4820' });
  gazelle(ctx, 176, 366, 0.32, { col: '#8c3c1a', flip: -1 });
  gazelle(ctx, 228, 392, 0.34, { col: '#ab5326' });
  gazelle(ctx, 690, 372, 0.34, { col: '#994420', flip: -1 });
  gazelle(ctx, 744, 392, 0.36, { col: '#a04a22' });

  // 两条基线（后排 / 前排）
  groundStroke(ctx, 566, 4, 5, 30, 970);
  groundStroke(ctx, 650, 5, 9, 40, 960);

  // —— 后排（小） ——
  cow(ctx, 122, 562, 0.56, { look, pal: 'cream', seed: 3, t: local, still });
  cow(ctx, 196, 560, 0.42, { look, pal: 'tan', seed: 5, t: local, still });
  herder(ctx, 286, 566, 0.74, { raise: look, t: local, seed: 6 });
  cow(ctx, 688, 560, 0.56, { look, pal: 'red', seed: 2, t: local, still, flip: -1 });
  herder(ctx, 772, 566, 0.74, { raise: look, flip: -1, t: local, seed: 9 });
  cow(ctx, 900, 562, 0.58, { look, pal: 'cream', seed: 7, t: local, still, flip: -1 });

  // —— 前排（大） ——
  cow(ctx, 100, 646, 0.86, { look, pal: 'red', seed: 1, t: local, still, dapple: true, udder: true });
  cow(ctx, 872, 648, 0.88, { look, pal: 'cream', seed: 4, t: local, still, flip: -1 });

  // —— 骑手（放大：岩画里的主角，沿地面从左到右） ——
  const rx = 300 + 400 * (local / 6);
  const ry = 726 + Math.sin(rx * 0.009) * 4;
  ctx.save(); ctx.fillStyle = 'rgba(236,206,160,0.55)';
  for (let k = 0; k < 4; k++) { const ph = ((local * 2.2 + k * 0.27) % 1); ctx.globalAlpha = 0.4 * (1 - ph); ctx.beginPath(); ctx.arc(rx - 92 - ph * 56, ry - 6 - ph * 20, 6 + ph * 14, 0, TAU2); ctx.fill(); }
  ctx.restore();
  rockRider(ctx, pose(global), rx, ry, 0.76);

  // 岩洞暖光 + 暗角
  const fl = 0.05 + 0.04 * K.noise2(local * 2.3, 1.7);
  const gr = ctx.createRadialGradient(280, 760, 60, 420, 560, 720);
  gr.addColorStop(0, `rgba(255,196,120,${fl})`); gr.addColorStop(0.6, `rgba(255,170,90,${fl * 0.35})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, 1000, 1000);
  K.vignette(ctx, 1000, 1000, 0.28, '40,20,8');
}

export const roadTint = 'rgba(150,86,40,0.9)';
