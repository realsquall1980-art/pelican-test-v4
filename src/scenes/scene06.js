// 06 清明上河图（约1100，水墨淡彩）：骑过虹桥，桥上路人纷纷回头围观（梗：齐刷刷回头）。
// 画法：绢本淡彩——细墨线界画（桥、屋、船）+ 花青/赭石/朱磦淡染；拱桥编木结构、漕船落桅、柳树店铺。
import * as K from '../kit/index.js';
import { pose, TAU } from '../rig/pelican.js';

const INK = 'rgba(36,30,22,0.9)';
const INK2 = 'rgba(36,30,22,0.6)';
const BX0 = 60, BX1 = 940;
function deckY(x) { const u = K.clamp((x - BX0) / (BX1 - BX0), 0, 1); return 700 - 142 * Math.pow(Math.sin(Math.PI * u), 0.85); }
function bellyY(x) { const u = K.clamp((x - BX0) / (BX1 - BX0), 0, 1); return deckY(x) + 22 + 42 * Math.sin(Math.PI * u); }

// 小人物（淡彩：袍 + 头 + 幞头/斗笠；turn=1 时头向后转）
function person(ctx, x, y, s, { robe = '#cdb38a', hat = 'fu', flip = 1, turn = 0, tilt = 0, pole = false, umb = false } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s); ctx.rotate(tilt);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // 袍
  ctx.fillStyle = robe; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(-9, 0); ctx.quadraticCurveTo(-13, -26, -8, -46); ctx.lineTo(8, -46); ctx.quadraticCurveTo(13, -26, 10, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  // 摆褶
  ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-4, -30); ctx.lineTo(-3, -2); ctx.moveTo(3, -30); ctx.lineTo(3, -2); ctx.stroke();
  // 袖
  ctx.fillStyle = robe; ctx.beginPath(); ctx.moveTo(6, -42); ctx.quadraticCurveTo(16, -34, 14, -22); ctx.lineTo(6, -22); ctx.closePath(); ctx.fill(); ctx.stroke();
  if (pole) { ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(10, -56); ctx.lineTo(26, -2); ctx.stroke(); }
  if (umb) { ctx.strokeStyle = INK2; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(12, -44); ctx.lineTo(14, -84); ctx.stroke(); ctx.fillStyle = 'rgba(160,110,60,0.5)'; ctx.beginPath(); ctx.moveTo(-8, -84); ctx.quadraticCurveTo(14, -100, 38, -84); ctx.quadraticCurveTo(14, -88, -8, -84); ctx.fill(); ctx.stroke(); }
  // 头（turn: 头缩回并朝后，露侧脸）
  const hx = turn > 0.5 ? -3 : 1, hy = -54 - turn * 1.5;
  ctx.fillStyle = '#e0cba6'; ctx.beginPath(); ctx.arc(hx, hy, 8.2, 0, TAU); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.3; ctx.stroke();
  // 发/面
  ctx.fillStyle = 'rgba(30,24,16,0.85)';
  if (turn > 0.5) {
    ctx.fillStyle = 'rgba(30,24,16,0.88)';
    ctx.beginPath(); ctx.arc(hx + 2, hy - 1, 8.2, -1.25, 1.45); ctx.fill();     // 后脑（背面朝前）
    ctx.fillStyle = '#e8d4b0'; ctx.beginPath(); ctx.ellipse(hx - 4.5, hy + 1, 5.4, 6.4, 0.1, 0, TAU); ctx.fill();   // 侧脸
    ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(hx - 6.4, hy - 0.6, 1.7, 0, TAU); ctx.fill();       // 眼（回望）
    ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(hx - 10, hy - 4); ctx.lineTo(hx - 4, hy - 5.4); ctx.stroke();   // 挑眉
    ctx.beginPath(); ctx.moveTo(hx - 8.4, hy + 4); ctx.lineTo(hx - 4.4, hy + 4.2); ctx.stroke();       // 嘴
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(hx + 1, hy + 6); ctx.lineTo(hx + 3, hy + 10); ctx.stroke();       // 转颈
  } else {
    ctx.beginPath(); ctx.arc(hx + 1, hy - 4, 8, Math.PI, 0); ctx.fill();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(hx + 4, hy, 1.5, 0, TAU); ctx.fill();
  }
  // 幞头 / 斗笠
  if (hat === 'fu') { ctx.fillStyle = 'rgba(26,20,14,0.9)'; ctx.beginPath(); ctx.moveTo(hx - 8, hy - 6); ctx.quadraticCurveTo(hx, hy - 14, hx + 9, hy - 6); ctx.lineTo(hx + 6, hy - 7); ctx.lineTo(hx - 5, hy - 7); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(26,20,14,0.7)'; ctx.fillRect(hx - 2, hy - 20, 4, 8); }
  else if (hat === 'dou') { ctx.fillStyle = 'rgba(196,160,96,0.9)'; ctx.beginPath(); ctx.moveTo(hx - 15, hy - 5); ctx.quadraticCurveTo(hx, hy - 20, hx + 15, hy - 5); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke(); }
  ctx.restore();
}

// 柳树
function willow(ctx, x, y, s, seed) {
  const rnd = K.mulberry32(seed);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = 'rgba(44,36,26,0.85)'; ctx.lineCap = 'round';
  ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-4, -40, 8, -76, 2, -104); ctx.stroke();
  ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(2, -74); ctx.bezierCurveTo(-16, -96, -32, -98, -40, -114); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(2, -80); ctx.bezierCurveTo(20, -100, 36, -102, 46, -118); ctx.stroke();
  // 柳丝（垂条）
  for (let k = 0; k < 26; k++) {
    const px = -46 + rnd() * 96, py0 = -112 + rnd() * 18, len = 46 + rnd() * 66;
    ctx.strokeStyle = `rgba(70,92,62,${0.32 + rnd() * 0.3})`; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(px, py0);
    ctx.quadraticCurveTo(px + (rnd() - 0.5) * 12 - 6, py0 + len * 0.5, px + (rnd() - 0.5) * 8 - 10, py0 + len);
    ctx.stroke();
  }
  // 叶点
  ctx.fillStyle = 'rgba(84,104,66,0.35)';
  for (let k = 0; k < 40; k++) { ctx.beginPath(); ctx.ellipse(-46 + rnd() * 96, -104 + rnd() * 60, 2.6, 1.2, rnd(), 0, TAU); ctx.fill(); }
  ctx.restore();
}

// 屋（悬山顶 / 歇山顶 店铺，可两层；带淡墨屋面）
function house(ctx, x, y, w, h, { roof = '#6f6b60', wall = '#d9c8a6', sign = null, rh = 22, eave = 14, upper = 0 } = {}) {
  ctx.save(); ctx.translate(x, y);
  // 墙
  ctx.fillStyle = wall; ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.lineTo(-w / 2, -h); ctx.lineTo(w / 2, -h); ctx.lineTo(w / 2, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  // 柱 + 门窗 + 淡墨墙脚
  ctx.lineWidth = 1.6;
  for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-w / 2 + k * w / 4, -h); ctx.lineTo(-w / 2 + k * w / 4, 0); ctx.stroke(); }
  ctx.fillStyle = 'rgba(40,32,22,0.5)'; ctx.fillRect(-w / 2 + 6, -h + 8, w / 4 - 8, h - 12); ctx.fillRect(4, -h + 8, w / 4 - 6, h - 12);
  ctx.fillStyle = 'rgba(90,70,44,0.22)'; ctx.fillRect(-w / 2, -10, w, 10);
  // 二层（可选：楼阁）
  let topY = -h;
  if (upper) {
    ctx.fillStyle = wall; ctx.beginPath(); ctx.moveTo(-w / 2 + 10, -h); ctx.lineTo(-w / 2 + 10, -h - upper); ctx.lineTo(w / 2 - 10, -h - upper); ctx.lineTo(w / 2 - 10, -h); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(40,32,22,0.35)'; ctx.fillRect(-w / 2 + 16, -h - upper + 6, w - 44, upper - 10);
    // 二层腰檐
    ctx.fillStyle = roof; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-w / 2 - 2, -h + 1); ctx.quadraticCurveTo(w / 2, -h - 10, w / 2 + 2, -h + 1); ctx.closePath(); ctx.fill(); ctx.stroke();
    topY = -h - upper;
  }
  // 屋顶
  ctx.fillStyle = roof; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(-w / 2 - eave, topY + 2); ctx.quadraticCurveTo(-w / 2 - 4, topY - rh * 0.35, -w / 2 + eave * 0.6, topY - rh); ctx.lineTo(w / 2 - eave * 0.6, topY - rh); ctx.quadraticCurveTo(w / 2 + 4, topY - rh * 0.35, w / 2 + eave, topY + 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  // 瓦垄（淡墨斜线）
  ctx.strokeStyle = 'rgba(20,16,12,0.4)'; ctx.lineWidth = 1.2;
  for (let k = -w / 2 + 6; k < w / 2 - 4; k += 8) { ctx.beginPath(); ctx.moveTo(k, topY - rh + 2); ctx.lineTo(k, topY + 1); ctx.stroke(); }
  // 屋面淡墨压暗（右坡）
  ctx.fillStyle = 'rgba(40,34,24,0.16)'; ctx.beginPath(); ctx.moveTo(0, topY - rh); ctx.lineTo(w / 2 - eave * 0.6, topY - rh); ctx.quadraticCurveTo(w / 2 + 4, topY - rh * 0.35, w / 2 + eave, topY + 2); ctx.lineTo(0, topY + 2); ctx.closePath(); ctx.fill();
  // 屋脊
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-w / 2 + eave * 0.6 - 2, topY - rh - 1); ctx.lineTo(w / 2 - eave * 0.6 + 2, topY - rh - 1); ctx.stroke();
  if (sign) {
    ctx.fillStyle = '#b0462e'; ctx.fillRect(-10, -h - 34, 20, 46);
    ctx.fillStyle = '#f6ead0'; ctx.fillRect(-8, -h - 32, 16, 42);
    K.vtext(ctx, sign, 0, -h - 4, { size: 15, fam: K.F.kai, weight: 700, color: '#2a1c10' });
  }
  ctx.restore();
}

function ctxBeam(g, x0, y0, x1, y1) { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }

// ---------- 静态底：绢 + 河 + 远岸街市 + 虹桥 + 船 ----------
function sceneBg() {
  return K.layer('s06-bg', 1000, 1000, (g) => {
    // 绢底
    g.fillStyle = '#dcc9a4'; g.fillRect(0, 0, 1000, 1000);
    const rnd = K.mulberry32(71);
    for (let i = 0; i < 22; i++) {
      const x = rnd() * 1000, y = rnd() * 1000, r = 80 + rnd() * 230, gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(160,132,86,${0.05 + rnd() * 0.08})`); gr.addColorStop(1, 'rgba(160,132,86,0)');
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    // 绢丝纹（细横竖）
    g.strokeStyle = 'rgba(120,100,66,0.07)'; g.lineWidth = 1;
    for (let y = 0; y < 1000; y += 4) { g.beginPath(); g.moveTo(0, y); g.lineTo(1000, y); g.stroke(); }
    K.speckle(g, 1000, 1000, { seed: 17, n: 4000, light: 0.06, dark: 0.05, size: 1.6 });

    // —— 天/空（上部留白）+ 屋后淡墨 ——
    g.fillStyle = 'rgba(150,128,90,0.16)'; g.fillRect(250, 300, 720, 130);
    g.fillStyle = 'rgba(228,214,182,0.5)'; g.fillRect(0, 0, 1000, 300);

    g.save(); g.translate(0, -26);
    // —— 远岸街市（y 250..470）：一排屋 + 柳 + 城墙一角 ——
    // 城墙（左后）：砖缝 + 女墙 + 城门洞 + 城门楼
    g.fillStyle = '#b9a37a'; g.strokeStyle = INK2; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(40, 484); g.lineTo(40, 344); g.lineTo(252, 344); g.lineTo(252, 484); g.closePath(); g.fill(); g.stroke();
    // 砖缝
    g.strokeStyle = 'rgba(60,48,30,0.3)'; g.lineWidth = 1.2;
    for (let yy = 358; yy < 484; yy += 13) { g.beginPath(); g.moveTo(40, yy); g.lineTo(252, yy); g.stroke(); }
    for (let yy = 358; yy < 484; yy += 26) for (let xx = 52 + ((yy / 13) % 2) * 16; xx < 250; xx += 32) { g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx, yy + 13); g.stroke(); }
    // 女墙
    g.fillStyle = '#c2ab82';
    for (let x = 40; x < 252; x += 20) { g.fillRect(x, 334, 11, 10); }
    // 城门洞
    g.fillStyle = 'rgba(30,24,16,0.75)'; g.beginPath(); g.moveTo(154, 484); g.lineTo(154, 438); g.quadraticCurveTo(178, 414, 202, 438); g.lineTo(202, 484); g.closePath(); g.fill();
    g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
    // 城门楼
    g.fillStyle = '#c2ab82'; g.fillRect(138, 306, 80, 28); g.strokeRect(138, 306, 80, 28);
    house(g, 178, 306, 88, 26, { roof: '#5e5a52', wall: '#cdb994', rh: 16, eave: 12 });

    house(g, 316, 420, 88, 64, { roof: '#6b675d', wall: '#d8c6a2', rh: 20 });
    house(g, 414, 414, 74, 54, { roof: '#706b60', wall: '#d3c19d', sign: '酒', rh: 18, eave: 12 });
    house(g, 520, 420, 104, 72, { roof: '#625e55', wall: '#d9c7a4', rh: 24, upper: 26 });
    house(g, 634, 416, 66, 50, { roof: '#6e6a60', wall: '#d5c39f', sign: '茶', rh: 17, eave: 12 });
    house(g, 742, 420, 96, 66, { roof: '#6b675e', wall: '#d8c6a2', rh: 21 });
    house(g, 846, 414, 70, 52, { roof: '#67635a', wall: '#d3c19d', rh: 18, eave: 12 });
    house(g, 932, 416, 78, 62, { roof: '#67635a', wall: '#d3c19d', rh: 20 });
    // 屋后树梢（淡墨点叶）
    for (const [tx, ty, ts] of [[290, 380, 1.1], [500, 376, 0.9], [630, 372, 1.2], [770, 378, 1], [880, 372, 0.9]]) {
      g.strokeStyle = 'rgba(50,44,32,0.6)'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(tx, ty + 40); g.lineTo(tx + 2, ty); g.stroke();
      g.fillStyle = 'rgba(70,80,56,0.3)';
      for (let k = 0; k < 26; k++) { const a = rnd() * TAU, r = rnd() * 34 * ts; g.beginPath(); g.ellipse(tx + Math.cos(a) * r, ty - 8 + Math.sin(a) * r * 0.6, 3.4 * ts, 1.8 * ts, rnd() * 3, 0, TAU); g.fill(); }
    }
    g.restore();
    // 河岸线（石砌驳岸）
    g.fillStyle = 'rgba(148,130,98,0.6)'; g.strokeStyle = INK2; g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, 500); g.bezierCurveTo(200, 492, 380, 505, 520, 498); g.bezierCurveTo(700, 490, 860, 502, 1000, 496); g.lineTo(1000, 520); g.bezierCurveTo(860, 528, 700, 514, 520, 522); g.bezierCurveTo(380, 530, 200, 516, 0, 524); g.closePath(); g.fill(); g.stroke();
    for (let x = 20; x < 990; x += 46) { g.strokeStyle = 'rgba(60,50,36,0.35)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, 502); g.lineTo(x, 522); g.stroke(); }

    // 岸上人群（街市小影：不规则三三两两，有挑担/打伞）
    for (const [px, py, ps, rb, hat, fl, pole] of [[286, 486, 0.78, '#c9b089', 'dou', 1, false], [306, 490, 0.86, '#b9a58a', 'fu', 1, true], [368, 488, 0.8, '#cbb38c', 'dou', -1, false],
      [612, 490, 0.84, '#bfa887', 'dou', 1, true], [640, 486, 0.76, '#d0b892', 'fu', 1, false], [700, 488, 0.86, '#b7a284', 'dou', -1, false], [724, 490, 0.78, '#c8b08a', 'dou', -1, false],
      [922, 488, 0.82, '#bfa887', 'fu', -1, false]]) {
      person(g, px, py, ps, { robe: rb, hat, flip: fl, pole });
    }

    // —— 远山（极淡花青）+ 飞鸟（天空留白不空）——
    g.fillStyle = 'rgba(120,140,140,0.22)';
    g.beginPath(); g.moveTo(0, 180); g.bezierCurveTo(120, 120, 190, 176, 280, 142); g.bezierCurveTo(360, 112, 420, 168, 520, 148); g.bezierCurveTo(610, 130, 690, 172, 780, 150); g.bezierCurveTo(860, 130, 930, 160, 1000, 142); g.lineTo(1000, 240); g.lineTo(0, 240); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(60,56,44,0.5)'; g.lineWidth = 2.4; g.lineCap = 'round';
    for (const [bx, by, bs] of [[240, 96, 1], [300, 76, 0.8], [520, 110, 0.9], [640, 84, 0.72], [820, 104, 0.86]]) {
      g.beginPath(); g.moveTo(bx - 18 * bs, by); g.quadraticCurveTo(bx - 6 * bs, by - 12 * bs, bx, by - 2 * bs); g.quadraticCurveTo(bx + 8 * bs, by - 12 * bs, bx + 20 * bs, by + 1 * bs); g.stroke();
    }

    // —— 河（y 520..700）：淡花青水纹 ——
    const wg = g.createLinearGradient(0, 520, 0, 720);
    wg.addColorStop(0, 'rgba(140,158,150,0.34)'); wg.addColorStop(1, 'rgba(112,134,130,0.5)');
    g.fillStyle = wg; g.fillRect(0, 520, 1000, 200);
    // 水纹（细波线，断续）
    g.strokeStyle = 'rgba(70,90,88,0.35)'; g.lineWidth = 1.6;
    for (let i = 0; i < 26; i++) {
      const y = 528 + i * 7 + rnd() * 4, x0 = rnd() * 900;
      g.beginPath(); g.moveTo(x0, y); for (let k = 1; k < 8; k++) g.lineTo(x0 + k * 9, y + Math.sin(k * 1.4 + i) * 2.2); g.stroke();
    }

    // —— 漕船（桥下：落桅大船，船夫撑篙）——
    g.save(); g.translate(316, 676);
    // 船身
    g.fillStyle = 'rgba(150,120,80,0.9)'; g.strokeStyle = INK; g.lineWidth = 2.6;
    g.beginPath(); g.moveTo(-120, 4); g.quadraticCurveTo(-96, 30, 0, 32); g.quadraticCurveTo(100, 32, 140, -6); g.lineTo(120, -10); g.quadraticCurveTo(60, 14, 0, 14); g.quadraticCurveTo(-60, 12, -104, -8); g.closePath(); g.fill(); g.stroke();
    // 舷边
    g.strokeStyle = INK; g.lineWidth = 1.8; g.beginPath(); g.moveTo(-112, 0); g.quadraticCurveTo(-40, 18, 60, 14); g.stroke();
    // 船篷（拱形篷）
    g.fillStyle = 'rgba(176,150,104,0.95)';
    g.beginPath(); g.moveTo(-54, -2); g.quadraticCurveTo(-40, -46, 0, -50); g.quadraticCurveTo(46, -52, 62, -4); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(50,40,26,0.5)'; g.lineWidth = 1.2;
    for (let k = 0; k < 7; k++) { g.beginPath(); g.moveTo(-48 + k * 16, -4); g.lineTo(-44 + k * 15, -46 + Math.abs(k - 3) * 4); g.stroke(); }
    // 桅（已放倒一半，斜向桥）
    g.strokeStyle = 'rgba(40,32,22,0.9)'; g.lineWidth = 4.4; g.beginPath(); g.moveTo(10, -50); g.lineTo(116, -104); g.stroke();
    g.lineWidth = 2; g.beginPath(); g.moveTo(38, -68); g.lineTo(72, -74); g.stroke();
    // 船夫（篷顶撑篙、船头拉索）
    person(g, -30, -46, 0.72, { robe: '#c6ad84', hat: 'dou', pole: true });
    person(g, 6, -50, 0.74, { robe: '#b9a17c', hat: 'dou', flip: -1 });
    person(g, 48, -40, 0.72, { robe: '#cdb48a', hat: 'dou', pole: true, flip: -1 });
    person(g, 100, -4, 0.78, { robe: '#c2a982', hat: 'dou' });
    person(g, -86, 0, 0.8, { robe: '#c9b089', hat: 'dou', flip: -1 });
    g.restore();
    // 小船二只（远处水面）
    for (const [bx, by, bs] of [[760, 560, 0.6], [880, 620, 0.7]]) {
      g.save(); g.translate(bx, by); g.scale(bs, bs);
      g.fillStyle = 'rgba(140,112,76,0.85)'; g.strokeStyle = INK2; g.lineWidth = 2;
      g.beginPath(); g.moveTo(-40, 0); g.quadraticCurveTo(0, 14, 44, -2); g.lineTo(34, -6); g.quadraticCurveTo(0, 4, -32, -4); g.closePath(); g.fill(); g.stroke();
      person(g, -6, -2, 0.6, { robe: '#c4ab84', hat: 'dou' });
      g.restore();
    }

    // —— 虹桥（编木拱：桥面 + 拱肋 + 栏杆）——
    // 桥台（石砌）
    for (const ax of [22, 918]) {
      g.fillStyle = '#b39a72'; g.strokeStyle = INK; g.lineWidth = 2.6;
      g.beginPath(); g.moveTo(ax, 700); g.lineTo(ax, 630); g.lineTo(ax + 56, 612); g.lineTo(ax + 56, 700); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = 'rgba(50,40,28,0.4)'; g.lineWidth = 1.4;
      for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(ax, 630 + k * 16); g.lineTo(ax + 56, 612 + k * 16); g.stroke(); }
      for (let k = 1; k < 4; k++) { const yy = 630 + (k - 0.5) * 16; g.beginPath(); g.moveTo(ax + k * 14, yy + 2); g.lineTo(ax + k * 14, yy + 15); g.stroke(); }
      // 石压顶
      g.fillStyle = 'rgba(150,130,98,0.95)'; g.beginPath(); g.moveTo(ax - 4, 630); g.lineTo(ax + 60, 610); g.lineTo(ax + 62, 618); g.lineTo(ax - 2, 638); g.closePath(); g.fill(); g.stroke();
    }
    // 拱身（桥面与拱腹之间的编木结构）
    g.beginPath();
    for (let x = BX0; x <= BX1; x += 8) { const y = deckY(x); x === BX0 ? g.moveTo(x, y) : g.lineTo(x, y); }
    for (let x = BX1; x >= BX0; x -= 8) g.lineTo(x, bellyY(x));
    g.closePath();
    const bgd = g.createLinearGradient(0, 540, 0, 660);
    bgd.addColorStop(0, '#b98f5c'); bgd.addColorStop(1, '#96703f');
    g.fillStyle = bgd; g.fill();
    g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
    // 编木拱的斜撑（两套编木互锁：折线 + 竖杆）
    g.save(); g.beginPath();
    for (let x = BX0; x <= BX1; x += 8) { const y = deckY(x); x === BX0 ? g.moveTo(x, y) : g.lineTo(x, y); }
    for (let x = BX1; x >= BX0; x -= 8) g.lineTo(x, bellyY(x));
    g.closePath(); g.clip();
    g.strokeStyle = 'rgba(40,28,16,0.72)'; g.lineWidth = 2.4;
    for (let x = BX0 + 20; x < BX1 - 40; x += 62) {          // 编木：长斜梁（两套互锁）
      ctxBeam(g, x, deckY(x) + 7, x + 78, bellyY(x + 78) - 3);
      ctxBeam(g, x + 62, deckY(x + 62) + 7, x - 16, bellyY(x - 16) - 3);
    }
    g.strokeStyle = 'rgba(40,28,16,0.5)'; g.lineWidth = 1.6;
    for (let x = BX0 + 40; x < BX1 - 30; x += 44) {          // 短竖撑
      g.beginPath(); g.moveTo(x, deckY(x) + 6); g.lineTo(x + 2, bellyY(x + 2) - 3); g.stroke();
    }
    g.restore();
    // 桥面（木板线）
    g.strokeStyle = INK; g.lineWidth = 4; g.beginPath();
    for (let x = BX0; x <= BX1; x += 8) { const y = deckY(x); x === BX0 ? g.moveTo(x, y) : g.lineTo(x, y); }
    g.stroke();
    g.strokeStyle = 'rgba(52,40,26,0.4)'; g.lineWidth = 1.2;
    for (let x = BX0 + 6; x < BX1; x += 16) { g.beginPath(); g.moveTo(x, deckY(x) + 2); g.lineTo(x + 1, deckY(x) + 12); g.stroke(); }
    // 栏杆（立柱 + 扶手 + 望柱头）
    for (let pass = 0; pass < 2; pass++) {
      const dy = pass ? -2 : -34;
      g.strokeStyle = 'rgba(28,22,14,0.95)'; g.lineWidth = pass ? 3.4 : 2.8;
      g.beginPath();
      for (let x = BX0 + 4; x <= BX1 - 4; x += 8) { const y = deckY(x) + dy; x === BX0 + 4 ? g.moveTo(x - 8, y) : g.lineTo(x - 8, y); }
      g.stroke();
    }
    g.strokeStyle = INK; g.lineWidth = 2.2;
    for (let x = BX0 + 12; x < BX1 - 6; x += 34) {
      const y0 = deckY(x), y1 = y0 - 34;
      g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y1 - 6); g.stroke();
      g.fillStyle = 'rgba(60,48,32,0.85)'; g.beginPath(); g.arc(x, y1 - 8, 3.4, 0, TAU); g.fill();
    }
    // 栏杆间的斜格
    g.strokeStyle = 'rgba(52,40,26,0.45)'; g.lineWidth = 1.2;
    for (let x = BX0 + 12; x < BX1 - 40; x += 34) {
      const yA = deckY(x) - 5, yB = deckY(x + 34) - 30;
      g.beginPath(); g.moveTo(x + 2, yA); g.lineTo(x + 32, yB); g.moveTo(x + 32, deckY(x + 34) - 5); g.lineTo(x + 4, deckY(x) - 30); g.stroke();
    }
    // 桥上摊位（伞棚二处）
    person(g, 232, deckY(232) - 2, 0.8, { robe: '#c9b089', hat: 'dou', umb: true });
    person(g, 770, deckY(770) - 2, 0.8, { robe: '#c4ab84', hat: 'dou', umb: true, flip: -1, tilt: 0.06 });
    // 柳树（左岸 + 右岸）
    willow(g, 46, 588, 1.55, 3);
    willow(g, 978, 592, 1.45, 5);
    // 岸边货担 / 小摊（左下与右下）
    for (const [px, py] of [[96, 700], [128, 700], [872, 700], [906, 700]]) person(g, px, py, 0.86, { robe: '#cbb28a', hat: 'dou', flip: px > 500 ? -1 : 1 });
  });
}

// ---------- 墨线淡彩骑手 ----------
function inkRider(ctx, p) {
  const L = 'rgba(30,24,16,0.94)';
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // 车轮（细圈 + 辐）
  for (const w of [p.rear, p.front]) {
    ctx.strokeStyle = L; ctx.lineWidth = 8.75; ctx.beginPath(); ctx.arc(w.x, w.y, w.r, 0, TAU); ctx.stroke();
    ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(w.x, w.y, w.r - 7, 0, TAU); ctx.stroke();
    ctx.lineWidth = 2.45;
    for (let k = 0; k < 12; k++) { const a = w.a + k * TAU / 12; ctx.beginPath(); ctx.moveTo(w.x + Math.cos(a) * 6, w.y + Math.sin(a) * 6); ctx.lineTo(w.x + Math.cos(a) * (w.r - 8), w.y + Math.sin(a) * (w.r - 8)); ctx.stroke(); }
    ctx.fillStyle = 'rgba(60,46,28,0.85)'; ctx.beginPath(); ctx.arc(w.x, w.y, 6, 0, TAU); ctx.fill();
  }
  // 车架（淡赭染 + 墨线）
  ctx.strokeStyle = 'rgba(150,96,50,0.85)'; ctx.lineWidth = 14.0;
  for (const [a, b] of p.frame) { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
  ctx.strokeStyle = L; ctx.lineWidth = 3.15;
  for (const [a, b] of p.frame) { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
  // 曲柄 + 腿
  ctx.strokeStyle = L; ctx.lineWidth = 7.0; ctx.beginPath(); ctx.moveTo(p.pedalL.x, p.pedalL.y); ctx.lineTo(p.bb.x, p.bb.y); ctx.lineTo(p.pedalR.x, p.pedalR.y); ctx.stroke();
  for (const lg of [p.thighL, p.thighR]) {
    ctx.strokeStyle = 'rgba(206,186,150,0.95)'; ctx.lineWidth = 26.25; ctx.beginPath(); ctx.moveTo(lg[0].x, lg[0].y); ctx.lineTo(lg[1].x, lg[1].y); ctx.lineTo(lg[2].x, lg[2].y); ctx.stroke();
    ctx.strokeStyle = L; ctx.lineWidth = 3.85; ctx.beginPath(); ctx.moveTo(lg[0].x, lg[0].y); ctx.lineTo(lg[1].x, lg[1].y); ctx.lineTo(lg[2].x, lg[2].y); ctx.stroke();
  }
  // 蹼足（朱磦）
  for (const pe of [p.pedalL, p.pedalR]) { ctx.fillStyle = 'rgba(178,104,58,0.9)'; ctx.beginPath(); ctx.moveTo(pe.x - 8, pe.y + 2); ctx.lineTo(pe.x + 17, pe.y + 1); ctx.lineTo(pe.x + 10, pe.y + 10); ctx.closePath(); ctx.fill(); ctx.strokeStyle = L; ctx.lineWidth = 3.15; ctx.stroke(); }
  // 尾羽（淡墨）
  ctx.fillStyle = 'rgba(120,108,88,0.35)';
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(354, 420 + k * 10); ctx.lineTo(292 - k * 5, 408 + k * 16); ctx.lineTo(300, 424 + k * 16); ctx.lineTo(356, 436 + k * 10); ctx.closePath(); ctx.fill(); ctx.strokeStyle = L; ctx.lineWidth = 3.5; ctx.stroke(); }
  // 身（白粉 + 淡墨）
  ctx.fillStyle = 'rgba(246,238,220,0.96)'; ctx.beginPath(); ctx.ellipse(398, 434, 64, 43, -0.2, 0, TAU); ctx.fill();
  ctx.strokeStyle = L; ctx.lineWidth = 5.25; ctx.stroke();
  // 折翼（花青淡染 + 羽行）
  ctx.save(); ctx.translate(398, 434); ctx.rotate(-0.2);
  ctx.fillStyle = 'rgba(86,110,112,0.5)'; ctx.beginPath(); ctx.moveTo(-46, -4); ctx.bezierCurveTo(-18, -36, 28, -34, 48, -4); ctx.bezierCurveTo(32, 20, -14, 26, -46, -4); ctx.closePath(); ctx.fill(); ctx.strokeStyle = L; ctx.lineWidth = 4.2; ctx.stroke();
  ctx.fillStyle = 'rgba(40,34,24,0.8)'; ctx.beginPath(); ctx.moveTo(22, -26); ctx.bezierCurveTo(40, -22, 50, -12, 48, -4); ctx.bezierCurveTo(38, 6, 30, 6, 24, 2); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(30,24,16,0.6)'; ctx.lineWidth = 2.8;
  for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(36 - k * 13, -18 + k * 2); ctx.quadraticCurveTo(4 - k * 8, 2 + k * 4, -40 + k * 8, 8 + k * 4); ctx.stroke(); }
  ctx.restore();
  // 颈
  const nkPts = [{ x: p.neckA.x + 2, y: p.neckA.y + 2 }, { x: p.neckA.x + 30, y: p.neckA.y - 44 }, { x: p.head.x + 2, y: p.head.y + 44 }, { x: p.head.x - 2, y: p.head.y + 14 }];
  const bez = (a, b, c, d) => K.spline([a, b, c, d], 8);
  const nk = bez(nkPts[0], nkPts[1], nkPts[2], nkPts[3]);
  ctx.strokeStyle = 'rgba(246,238,220,0.96)'; ctx.lineWidth = 49.0; ctx.beginPath(); nk.forEach((q, k) => (k ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.stroke();
  ctx.strokeStyle = L; ctx.lineWidth = 5.25; ctx.beginPath(); nk.forEach((q, k) => (k ? (k === 1 ? (ctx.moveTo(q.x, q.y)) : ctx.lineTo(q.x, q.y)) : ctx.moveTo(q.x, q.y))); ctx.stroke();
  ctx.strokeStyle = L; ctx.lineWidth = 2.8; ctx.beginPath(); ctx.moveTo(nk[0].x + 12, nk[0].y + 4); for (let k = 1; k < nk.length; k++) ctx.lineTo(nk[k].x + 11, nk[k].y + 2); ctx.stroke();
  // 头
  ctx.fillStyle = 'rgba(246,238,220,0.98)'; ctx.beginPath(); ctx.arc(p.head.x, p.head.y, 21, 0, TAU); ctx.fill(); ctx.strokeStyle = L; ctx.lineWidth = 5.25; ctx.stroke();
  // 冠羽
  ctx.lineWidth = 4.2;
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(p.head.x - 13, p.head.y - 11 + k * 4); ctx.quadraticCurveTo(p.head.x - 28, p.head.y - 15 + k * 5, p.head.x - 36, p.head.y - 4 + k * 7); ctx.stroke(); }
  // 喉囊（朱磦淡染）+ 长喙（赭石）
  ctx.fillStyle = 'rgba(178,96,52,0.62)'; ctx.beginPath(); ctx.moveTo(p.head.x + 13, p.head.y + 6); ctx.lineTo(p.billTipL.x, p.billTipL.y); ctx.quadraticCurveTo(p.pouchBottom.x, p.pouchBottom.y + 13, p.head.x + 2, p.head.y + 20); ctx.closePath(); ctx.fill(); ctx.strokeStyle = L; ctx.lineWidth = 3.85; ctx.stroke();
  ctx.strokeStyle = 'rgba(30,24,16,0.55)'; ctx.lineWidth = 2.45; ctx.beginPath(); ctx.moveTo(p.head.x + 26, p.head.y + 12); ctx.quadraticCurveTo(p.pouchBottom.x - 8, p.pouchBottom.y + 4, p.billTipL.x - 10, p.billTipL.y - 2); ctx.stroke();
  ctx.fillStyle = 'rgba(206,150,74,0.95)'; ctx.beginPath(); ctx.moveTo(p.head.x + 11, p.head.y - 6); ctx.lineTo(p.billTipU.x, p.billTipU.y); ctx.lineTo(p.billTipL.x - 2, p.billTipL.y - 4); ctx.closePath(); ctx.fill(); ctx.strokeStyle = L; ctx.lineWidth = 3.85; ctx.stroke();
  // 眼
  ctx.fillStyle = '#1a150e'; ctx.beginPath(); ctx.arc(p.eye.x, p.eye.y, 3.6, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(246,238,220,0.9)'; ctx.lineWidth = 2.1; ctx.beginPath(); ctx.arc(p.eye.x, p.eye.y, 6.4, 0.2, 2.4); ctx.stroke();
  // 翅（扶把：淡墨 + 墨线）
  ctx.strokeStyle = 'rgba(120,108,88,0.75)'; ctx.lineWidth = 21.0; ctx.beginPath(); ctx.moveTo(p.shoulder.x, p.shoulder.y); ctx.quadraticCurveTo(p.elbow.x, p.elbow.y, p.grip.x, p.grip.y); ctx.stroke();
  ctx.strokeStyle = L; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(p.shoulder.x, p.shoulder.y); ctx.quadraticCurveTo(p.elbow.x, p.elbow.y, p.grip.x, p.grip.y); ctx.stroke();
  ctx.restore();
}

// 桥上路人：face=1 面向右（顺行）；回头时 face=-1（面向左看骑手）
function crowd(ctx, local, riderX) {
  const turnAt = 2.0;
  const turnU = K.sstep(K.clamp((local - turnAt) / 0.32));
  // 桥面上站/走的人（位置固定，面朝右；梗时回头向左）
  const P = [
    [132, '#c9b089', 'fu', 0.94], [176, '#bfa887', 'dou', 1.0], [216, '#cbb28c', 'fu', 0.9], [262, '#c4ab84', 'dou', 0.96],
    [300, '#d0b892', 'fu', 0.94], [340, '#b9a17c', 'dou', 0.9], [586, '#c9b089', 'fu', 0.96], [626, '#c2a982', 'dou', 1.0],
    [668, '#cdb48a', 'fu', 0.9], [706, '#bfa887', 'dou', 0.96], [748, '#cbb28c', 'fu', 1.0], [812, '#c4ab84', 'dou', 0.94],
    [852, '#d0b892', 'fu', 0.96], [892, '#b9a17c', 'dou', 0.9],
  ];
  for (let k = 0; k < P.length; k++) {
    const [x, robe, hat, s] = P[k];
    // 每人回头略有先后（错开 0.06s）
    const u = K.sstep(K.clamp((local - turnAt - k * 0.045) / 0.3));
    const y = deckY(x) - 3;
    person(ctx, x, y, s, { robe, hat, flip: 1, turn: u > 0.5 ? 1 : 0, tilt: 0 });
  }
}

export function draw(ctx, local, global) {
  ctx.drawImage(sceneBg(), 0, 0);

  // 骑手沿桥面：x 140 → 860，轮子贴桥面，随坡度微倾
  const rx = 166 + 700 * K.easeInOut(local / 6) * 0.94 + 60 * (local / 6);
  const ry = deckY(rx) - 1;
  const slope = (deckY(rx + 8) - deckY(rx - 8)) / 16;
  const tilt = Math.max(-0.3, Math.min(0.3, Math.atan(slope) * 0.55));
  const p = pose(global);

  // 骑手投影（淡墨）
  ctx.save(); ctx.fillStyle = 'rgba(40,32,22,0.16)';
  ctx.beginPath(); ctx.ellipse(rx - 4, ry + 4, 128, 9, tilt, 0, TAU); ctx.fill(); ctx.restore();

  ctx.save(); ctx.translate(rx, ry); ctx.rotate(tilt); ctx.scale(0.44, 0.44); ctx.translate(-500, -700);
  inkRider(ctx, p);
  ctx.restore();

  crowd(ctx, local, rx);

  // 梗高光：回头者头上的小「？」感（三点头上飞白短线）——克制，只给近处两人
  const q = K.window01(local, 2.1, 4.0, 0.2, 0.3);
  if (q > 0.02) {
    ctx.save(); ctx.strokeStyle = `rgba(40,32,22,${0.5 * q})`; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    for (const x of [268, 588, 742]) {
      const y = deckY(x) - 3 - 62;
      ctx.beginPath(); ctx.arc(x, y, 8, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, y + 12); ctx.lineTo(x, y + 18); ctx.stroke();
    }
    ctx.restore();
  }

  // 骑过处扬起的淡尘/水汽
  ctx.save();
  for (let k = 0; k < 4; k++) { const ph = ((local * 1.8 + k * 0.25) % 1); ctx.globalAlpha = 0.2 * (1 - ph); ctx.fillStyle = 'rgba(230,220,196,0.9)'; ctx.beginPath(); ctx.arc(rx - 90 - ph * 70, ry - 4 - ph * 26, 6 + ph * 16, 0, TAU); ctx.fill(); }
  ctx.restore();

  K.vignette(ctx, 1000, 1000, 0.2, '60,48,30');
}

export const roadTint = 'rgba(196,176,138,0.85)';
