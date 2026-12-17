// 01 撒哈拉岩画（约前4000，塔西里风格）：赭石颜料画在岩壁上，牧人和牛群停下来围观。
// 梗（第 2 小节）：整群牛同时停步、转头、瞪大眼睛看这只骑车的鸟；两位牧人举杖指向它。
import * as K from '../kit/index.js';
import { pose, TAU } from '../rig/pelican.js';

const C = { ochre: '#b04a22', deep: '#5a2410', cream: '#f3e4c4', yellow: '#d8a24a', rock: '#c08d58' };

// —— 岩壁（缓存）：地层横带 + 斑驳 + 裂纹 + 砂粒 ——
function rockWall() {
  return K.layer('s01-rock', 1000, 1000, (g) => {
    const bg = g.createLinearGradient(0, 0, 0, 1000);
    bg.addColorStop(0, '#cf9c64'); bg.addColorStop(0.5, '#c08b55'); bg.addColorStop(1, '#a97a49');
    g.fillStyle = bg; g.fillRect(0, 0, 1000, 1000);
    const rnd = K.mulberry32(41);
    // 大块色斑
    for (let i = 0; i < 26; i++) {
      const x = rnd() * 1000, y = rnd() * 1000, r = 90 + rnd() * 240;
      const col = rnd() < 0.5 ? '236,196,140' : '140,96,54';
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(${col},${0.10 + rnd() * 0.14})`); gr.addColorStop(1, `rgba(${col},0)`);
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    // 地层横带（起伏条带）
    for (let b = 0; b < 9; b++) {
      const y0 = 60 + b * 112 + rnd() * 30;
      g.beginPath(); g.moveTo(0, y0);
      for (let x = 0; x <= 1000; x += 50) g.lineTo(x, y0 + Math.sin(x * 0.006 + b * 1.7) * 16 + Math.sin(x * 0.021 + b) * 5);
      g.lineTo(1000, y0 + 46); for (let x = 1000; x >= 0; x -= 50) g.lineTo(x, y0 + 46 + Math.sin(x * 0.006 + b * 1.7) * 16 + Math.sin(x * 0.021 + b) * 5);
      g.closePath();
      g.fillStyle = b % 2 ? 'rgba(246,214,160,0.10)' : 'rgba(110,70,36,0.12)'; g.fill();
      g.strokeStyle = 'rgba(92,58,28,0.20)'; g.lineWidth = 2; g.stroke();
    }
    // 裂纹
    g.strokeStyle = 'rgba(64,38,18,0.55)'; g.lineWidth = 2.2;
    for (let i = 0; i < 9; i++) {
      let x = rnd() * 1000, y = rnd() * 1000; g.beginPath(); g.moveTo(x, y);
      for (let s = 0; s < 7; s++) { x += (rnd() - 0.4) * 70; y += 20 + rnd() * 50; g.lineTo(x, y); if (rnd() < 0.4) { g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 60, y + 30); g.moveTo(x, y); } }
      g.stroke();
    }
    // 剥落浅坑 / 砂粒
    K.speckle(g, 1000, 1000, { seed: 7, n: 5200, light: 0.12, dark: 0.12, size: 2.2 });
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(236,206,160,${0.10 + rnd() * 0.14})`; g.beginPath(); g.ellipse(rnd() * 1000, rnd() * 1000, 6 + rnd() * 20, 4 + rnd() * 10, rnd() * 3, 0, TAU); g.fill(); }
  });
}
// 手印（缓存）：奶白喷斑 + 岩色手形（负型）
function hands() {
  return K.layer('s01-hands', 420, 230, (g) => {
    const one = (x, y, s, rot) => {
      const gr = g.createRadialGradient(x, y, 4, x, y, 44 * s);
      gr.addColorStop(0, 'rgba(244,228,196,0.88)'); gr.addColorStop(0.75, 'rgba(244,228,196,0.45)'); gr.addColorStop(1, 'rgba(244,228,196,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, 46 * s, 0, TAU); g.fill();
      g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = 'rgba(176,128,80,0.95)';
      g.beginPath(); g.ellipse(0, 6 * s, 12 * s, 15 * s, 0, 0, TAU); g.fill();
      for (let f = 0; f < 5; f++) { const a = -1.05 + f * 0.42; g.beginPath(); g.ellipse(Math.sin(a) * 20 * s, 4 * s - Math.cos(a) * 22 * s, 4 * s, 13 * s, a, 0, TAU); g.fill(); }
      g.restore();
    };
    one(70, 120, 1.05, 0.1); one(160, 80, 0.9, -0.15); one(250, 130, 1.0, 0.2); one(330, 75, 0.8, -0.05); one(120, 190, 0.75, 0.3);
  });
}

// —— 牛（塔西里风格：圆身 + 大弯角 + 细腿；look=0..1 转头瞪眼） ——
function cow(ctx, x, y, s, o = {}) {
  const { look = 0, flip = 1, body = C.ochre, dark = C.deep, cream = C.cream, t = 0, seed = 1, still = false } = o;
  ctx.save(); ctx.translate(x, y); ctx.scale(flip * s, s);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const sw = still ? 0 : Math.sin(t * 2.2 + seed) * 9;
  // 腿
  ctx.strokeStyle = dark; ctx.lineWidth = 9;
  for (const [lx, tx2] of [[-44, -50], [-26, -30], [26, 22], [44, 40]]) { ctx.beginPath(); ctx.moveTo(lx, -56); ctx.lineTo(tx2, -4); ctx.stroke(); }
  ctx.fillStyle = dark; for (const [lx2] of [[-50], [-30], [22], [40]]) { ctx.beginPath(); ctx.ellipse(lx2, -3, 8, 4, 0, 0, TAU); ctx.fill(); }
  // 尾
  ctx.strokeStyle = dark; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-64, -100); ctx.quadraticCurveTo(-84, -76, -76 + sw * 0.4, -34 + Math.abs(sw) * 0.4); ctx.stroke();
  ctx.fillStyle = dark; ctx.beginPath(); ctx.ellipse(-76 + sw * 0.4, -28, 5, 10, 0.25, 0, TAU); ctx.fill();
  // 身
  ctx.fillStyle = body; ctx.strokeStyle = dark; ctx.lineWidth = 5.5;
  ctx.beginPath(); ctx.moveTo(-66, -100);
  ctx.bezierCurveTo(-74, -138, -18, -148, 24, -138);
  ctx.bezierCurveTo(56, -130, 66, -98, 58, -68);
  ctx.bezierCurveTo(50, -38, 2, -34, -34, -44);
  ctx.bezierCurveTo(-58, -50, -66, -74, -66, -100);
  ctx.fill(); ctx.stroke();
  // 身纹（奶白弧线 + 点）
  ctx.strokeStyle = cream; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(-40, -72); ctx.quadraticCurveTo(-6, -58, 30, -72); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-34, -112); ctx.quadraticCurveTo(0, -124, 34, -112); ctx.stroke();
  for (const [dx, dy] of [[-18, -92], [2, -88], [22, -94]]) { ctx.fillStyle = cream; ctx.beginPath(); ctx.arc(dx, dy, 3, 0, TAU); ctx.fill(); }
  // 头（转动：抬头→低头看骑手）
  ctx.save(); ctx.translate(30, -128); ctx.rotate(-0.12 + look * 0.38);
  // 双角（大弯角）
  ctx.strokeStyle = cream; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(-4, -14); ctx.quadraticCurveTo(-22, -50, 2, -56); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12, -14); ctx.quadraticCurveTo(34, -44, 22, -58); ctx.stroke();
  // 头
  ctx.fillStyle = body; ctx.strokeStyle = dark; ctx.lineWidth = 4.6;
  ctx.beginPath(); ctx.ellipse(8, -4, 23, 17, 0.18, 0, TAU); ctx.fill(); ctx.stroke();
  // 鼻梁奶白 + 鼻孔
  ctx.fillStyle = cream; ctx.beginPath(); ctx.ellipse(27, 3, 9.5, 7.5, 0.2, 0, TAU); ctx.fill(); ctx.strokeStyle = dark; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = dark; ctx.beginPath(); ctx.arc(29, 2, 1.8, 0, TAU); ctx.fill();
  // 耳
  ctx.fillStyle = body; ctx.strokeStyle = dark; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(-2, -19, 10, 5, -0.55, 0, TAU); ctx.fill(); ctx.stroke();
  // 眼：平时一只点，look=1 时瞪成白圈大眼（梗）
  ctx.fillStyle = cream; ctx.beginPath(); ctx.arc(12, -12, 4.4 + look * 4.2, 0, TAU); ctx.fill();
  ctx.fillStyle = dark; ctx.beginPath(); ctx.arc(12 + look * 2.6, -12 + look * 1.2, 2.6 + look * 2.4, 0, TAU); ctx.fill();
  ctx.restore();
  ctx.restore();
}

// —— 牧人（圆身、持杖；raise=0..1 举杖指向骑手） ——
function herder(ctx, x, y, s, o = {}) {
  const { raise = 0, flip = 1, t = 0, seed = 2 } = o;
  ctx.save(); ctx.translate(x, y); ctx.scale(flip * s, s);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // 腿
  ctx.strokeStyle = C.deep; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(-8, -46); ctx.lineTo(-14, -3); ctx.moveTo(8, -46); ctx.lineTo(16, -3); ctx.stroke();
  // 身（赭色长衣）
  ctx.fillStyle = C.cream; ctx.strokeStyle = C.deep; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-16, -88); ctx.quadraticCurveTo(0, -100, 16, -88); ctx.lineTo(14, -44); ctx.lineTo(-14, -44); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.ochre; ctx.fillRect(-14, -62, 28, 6);
  // 头 + 羽饰
  ctx.fillStyle = C.cream; ctx.strokeStyle = C.deep; ctx.lineWidth = 4.6; ctx.beginPath(); ctx.arc(0, -106, 14, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.deep; ctx.beginPath(); ctx.arc(4, -108, 2.2, 0, TAU); ctx.fill();
  ctx.strokeStyle = C.ochre; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-2, -119); ctx.quadraticCurveTo(-12, -134, -4, -142); ctx.stroke();
  // 手臂：一手持杖，另一手放下 / 举起
  const ax = 20, ay = -80;
  const up = 1 - raise;
  ctx.strokeStyle = C.deep; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(10, -84); ctx.lineTo(ax + 8, ay - raise * 26); ctx.stroke();       // 举杖的手
  ctx.beginPath(); ctx.moveTo(-10, -84); ctx.lineTo(-22 - raise * 6, -58 - raise * 30 + up * 14); ctx.stroke(); // 另一手
  // 杖
  ctx.strokeStyle = C.deep; ctx.lineWidth = 4.6; ctx.beginPath(); ctx.moveTo(ax + 4, ay + 30); ctx.lineTo(ax + 12 + raise * 8, ay - 34 - raise * 26); ctx.stroke();
  ctx.fillStyle = C.ochre; ctx.beginPath(); ctx.arc(ax + 12 + raise * 8, ay - 36 - raise * 26, 5, 0, TAU); ctx.fill();
  ctx.restore();
}

// —— 岩画鹈鹕骑手（赭石平涂：奶白身 + 赭红描线 + 赭红轮） ——
function rockRider(ctx, p, x, y, s, o = {}) {
  const R = o.R || C.ochre, D = o.D || C.deep, Cr = o.C || C.cream;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.translate(-500, -700);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // 车轮 + 4 辐条
  for (const w of [p.rear, p.front]) {
    ctx.strokeStyle = D; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(w.x, w.y, w.r, 0, TAU); ctx.stroke();
    ctx.strokeStyle = R; ctx.lineWidth = 7.5; ctx.beginPath(); ctx.arc(w.x, w.y, w.r, 0, TAU); ctx.stroke();
    ctx.strokeStyle = D; ctx.lineWidth = 5.4;
    for (let k = 0; k < 4; k++) { const a = w.a * 0.55 + k * Math.PI / 2; ctx.beginPath(); ctx.moveTo(w.x + Math.cos(a) * 9, w.y + Math.sin(a) * 9); ctx.lineTo(w.x + Math.cos(a) * (w.r - 4), w.y + Math.sin(a) * (w.r - 4)); ctx.stroke(); }
    ctx.fillStyle = D; ctx.beginPath(); ctx.arc(w.x, w.y, 7.5, 0, TAU); ctx.fill();
  }
  // 车架（深褐粗线 + 赭红芯）
  for (const w of [0, 1]) {
    ctx.strokeStyle = w ? R : D; ctx.lineWidth = w ? 8 : 15;
    for (const [a, b] of p.frame) { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
  }
  // 曲柄 + 腿（奶白粗线 + 深褐描边）
  ctx.strokeStyle = D; ctx.lineWidth = 17; for (const lg of [p.thighL, p.thighR]) { ctx.beginPath(); ctx.moveTo(lg[0].x, lg[0].y); ctx.lineTo(lg[1].x, lg[1].y); ctx.lineTo(lg[2].x, lg[2].y); ctx.stroke(); }
  ctx.strokeStyle = Cr; ctx.lineWidth = 10; for (const lg of [p.thighL, p.thighR]) { ctx.beginPath(); ctx.moveTo(lg[0].x, lg[0].y); ctx.lineTo(lg[1].x, lg[1].y); ctx.lineTo(lg[2].x, lg[2].y); ctx.stroke(); }
  ctx.strokeStyle = D; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(p.pedalL.x, p.pedalL.y); ctx.lineTo(p.bb.x, p.bb.y); ctx.lineTo(p.pedalR.x, p.pedalR.y); ctx.stroke();
  // 尾羽
  ctx.fillStyle = Cr; ctx.strokeStyle = D; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(352, 418); ctx.lineTo(288, 408); ctx.lineTo(292, 424); ctx.lineTo(352, 438); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(352, 440); ctx.lineTo(304, 452); ctx.lineTo(356, 452); ctx.closePath(); ctx.fill(); ctx.stroke();
  // 身
  ctx.beginPath(); ctx.ellipse(398, 434, 64, 43, -0.2, 0, TAU); ctx.fill(); ctx.stroke();
  // 颈（粗描边 + 奶白芯）
  const nk = () => { ctx.beginPath(); ctx.moveTo(p.neckA.x, p.neckA.y); ctx.quadraticCurveTo(p.neckA.x + 34, p.neckA.y - 56, p.head.x - 4, p.head.y + 14); };
  ctx.strokeStyle = D; ctx.lineWidth = 27; nk(); ctx.stroke();
  ctx.strokeStyle = Cr; ctx.lineWidth = 17; nk(); ctx.stroke();
  // 头
  ctx.fillStyle = Cr; ctx.strokeStyle = D; ctx.lineWidth = 6.4; ctx.beginPath(); ctx.arc(p.head.x, p.head.y, 21, 0, TAU); ctx.fill(); ctx.stroke();
  // 长喙 + 喉囊（赭红）
  ctx.fillStyle = R; ctx.beginPath(); ctx.moveTo(p.head.x + 16, p.head.y - 3); ctx.lineTo(p.billTipU.x, p.billTipU.y); ctx.lineTo(p.billTipL.x, p.billTipL.y);
  ctx.quadraticCurveTo(p.pouchBottom.x, p.pouchBottom.y + 12, p.head.x + 4, p.head.y + 20); ctx.closePath(); ctx.fill(); ctx.stroke();
  // 眼
  ctx.fillStyle = D; ctx.beginPath(); ctx.arc(p.eye.x, p.eye.y, 4.8, 0, TAU); ctx.fill();
  // 翅（扶把）
  const wg = () => { ctx.beginPath(); ctx.moveTo(p.shoulder.x, p.shoulder.y); ctx.quadraticCurveTo(p.elbow.x, p.elbow.y, p.grip.x, p.grip.y); };
  ctx.strokeStyle = D; ctx.lineWidth = 16; wg(); ctx.stroke(); ctx.strokeStyle = Cr; ctx.lineWidth = 9; wg(); ctx.stroke();
  ctx.restore();
}

export function draw(ctx, local, global, meta, env = {}) {
  ctx.drawImage(rockWall(), 0, 0);
  // 日轮 + 螺旋 + 点列（右上）
  ctx.save(); ctx.strokeStyle = C.ochre; ctx.lineWidth = 6; ctx.globalAlpha = 0.9;
  ctx.beginPath(); ctx.arc(836, 148, 42, 0, TAU); ctx.stroke();
  ctx.lineWidth = 4; for (let k = 0; k < 14; k++) { const a = k * TAU / 14 + 0.12; ctx.beginPath(); ctx.moveTo(836 + Math.cos(a) * 52, 148 + Math.sin(a) * 52); ctx.lineTo(836 + Math.cos(a) * (64 + (k % 2) * 6), 148 + Math.sin(a) * (64 + (k % 2) * 6)); ctx.stroke(); }
  ctx.fillStyle = C.ochre; ctx.beginPath(); ctx.arc(836, 148, 15, 0, TAU); ctx.fill();
  // 螺旋
  ctx.lineWidth = 5; ctx.beginPath(); for (let a = 0; a < 20; a += 0.15) { const r = 4 + a * 3.1; const px = 640 + Math.cos(a) * r, py = 132 + Math.sin(a) * r; a ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke();
  // 点列
  for (let k = 0; k < 12; k++) { ctx.beginPath(); ctx.arc(420 + (k % 6) * 26, 78 + Math.floor(k / 6) * 26, 5.5, 0, TAU); ctx.fill(); }
  ctx.restore();
  // 手印
  ctx.drawImage(hands(), 40, 50);
  // 地面线（赭色起伏）
  ctx.save(); ctx.strokeStyle = 'rgba(90,36,16,0.75)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); for (let x = 30; x <= 970; x += 30) { const y = 660 + Math.sin(x * 0.009) * 7; x === 30 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke();
  ctx.restore();

  // 围观（梗）：2.0–4.1 整群牛停步转头瞪眼，牧人举杖
  const look = K.sstep(K.clamp((local - 2.0) / 0.3)) * (1 - K.sstep(K.clamp((local - 4.1) / 0.3)));
  const still = look > 0.5;
  // 牛群（后→前；奶白身 + 赭红描线为主，头牛为赭红身）
  cow(ctx, 54, 600, 0.62, { look, t: local, seed: 3, body: '#efdcb8', dark: '#7a2c12', cream: '#b04a22', still });
  cow(ctx, 268, 600, 0.6, { look, t: local, seed: 2, body: '#b85f34', dark: '#5a2410', cream: '#f3e4c4', still });
  cow(ctx, 392, 568, 0.5, { look, t: local, seed: 5, body: '#efdcb8', dark: '#7a2c12', cream: '#b04a22', still });
  cow(ctx, 140, 664, 0.98, { look, t: local, seed: 1, body: '#a64f2b', dark: '#4a1e0e', cream: '#f3e4c4', still });
  // 牧人
  herder(ctx, 520, 648, 0.78, { raise: look, t: local, seed: 6 });
  herder(ctx, 782, 654, 0.84, { raise: look, flip: -1, t: local, seed: 9 });
  // 骑手（沿地面从左到右）
  const rx = 232 + 430 * (local / 6);
  const ry = 664 + Math.sin(rx * 0.009) * 6;
  // 尘烟
  ctx.save(); ctx.fillStyle = 'rgba(236,206,160,0.5)';
  for (let k = 0; k < 4; k++) { const ph = ((local * 2.2 + k * 0.27) % 1); ctx.globalAlpha = 0.42 * (1 - ph); ctx.beginPath(); ctx.arc(rx - 74 - ph * 46, ry - 6 - ph * 18, 5 + ph * 12, 0, TAU); ctx.fill(); }
  ctx.restore();
  rockRider(ctx, pose(global), rx, ry, 0.62, {});
  // 牛群被吸引的视线（几道淡赭视线? 不画线；只靠转头瞪眼）
  // 火光摆动（纪录片式岩洞暖光）
  const fl = 0.05 + 0.04 * K.noise2(local * 2.3, 1.7);
  const gr = ctx.createRadialGradient(280, 760, 60, 420, 560, 720);
  gr.addColorStop(0, `rgba(255,196,120,${fl})`); gr.addColorStop(0.6, `rgba(255,170,90,${fl * 0.35})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, 1000, 1000);
  K.vignette(ctx, 1000, 1000, 0.28, '40,20,8');
}

export function rig(ctx, t, p) {
  // 路面前景骑手：同一套岩画赭石笔法（暗路上用亮一点的红赭）
  rockRider(ctx, p, 500, 700, 1.0, { R: '#e07a3c', D: '#3a1a0a', C: '#f6e8c8' });
}
export const roadTint = 'rgba(150,86,40,0.9)';
