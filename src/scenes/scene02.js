// 02 埃及壁画（约前1300）：象形文字框写着「鹈鹕测试」，背景隐约可见画师打格底稿；
// 梗（第 2 小节）：鹈鹕放慢、定格，摆出壁画标准姿势（头昂起、翅扶把成直角、眼正面）——红格底稿同时浮现。
// 画法：石灰泥壁 + 矿物颜料平涂 + 黑线勾边（无明暗），翼日轮饰带、块状边框、立式象形文字列。
import * as K from '../kit/index.js';
import { pose, TAU } from '../rig/pelican.js';

const P = {
  plaster: '#d7b684', plasterD: '#bd9455', ink: '#1c140d', red: '#9c3a22', redD: '#73271a',
  blue: '#2a587f', green: '#3f6f52', gold: '#cf9a3c', cream: '#f3e7cb', wood: '#96612a',
};

// ---------- 象形文字：16 种字形 ----------
function glyph(ctx, t, x, y, s, col) {
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = col; ctx.fillStyle = col;
  ctx.lineWidth = Math.max(1.8, s * 0.085); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  switch (((t % 16) + 16) % 16) {
    case 0: // 日轮
      ctx.beginPath(); ctx.arc(0, 0, s * 0.32, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, s * 0.09, 0, TAU); ctx.fill(); break;
    case 1: // 眼（荷鲁斯式）
      ctx.beginPath(); ctx.moveTo(-s * 0.34, 0); ctx.quadraticCurveTo(0, -s * 0.26, s * 0.34, 0); ctx.quadraticCurveTo(0, s * 0.2, -s * 0.34, 0); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -s * 0.02, s * 0.1, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-s * 0.36, -s * 0.28); ctx.quadraticCurveTo(0, -s * 0.4, s * 0.38, -s * 0.3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(s * 0.2, s * 0.1); ctx.lineTo(s * 0.4, s * 0.22); ctx.moveTo(s * 0.04, s * 0.14); ctx.lineTo(s * 0.04, s * 0.34); ctx.stroke(); break;
    case 2: // 鸟（鹈鹕字形：长喙 + 喉囊）
      ctx.beginPath(); ctx.ellipse(s * 0.02, s * 0.12, s * 0.24, s * 0.16, -0.15, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.arc(-s * 0.14, -s * 0.14, s * 0.12, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-s * 0.04, -s * 0.13); ctx.lineTo(s * 0.34, -s * 0.03); ctx.lineTo(s * 0.14, s * 0.0); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(s * 0.24, s * 0.12); ctx.quadraticCurveTo(s * 0.3, s * 0.24, s * 0.14, s * 0.2); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-s * 0.22, s * 0.1); ctx.lineTo(-s * 0.34, s * 0.28); ctx.moveTo(s * 0.02, s * 0.26); ctx.lineTo(s * 0.02, s * 0.36); ctx.moveTo(s * 0.12, s * 0.26); ctx.lineTo(s * 0.14, s * 0.36); ctx.stroke(); break;
    case 3: // 芦苇叶
      ctx.beginPath(); ctx.moveTo(-s * 0.06, s * 0.34); ctx.quadraticCurveTo(s * 0.02, 0, s * 0.16, -s * 0.34); ctx.quadraticCurveTo(s * 0.2, 0, -s * 0.06, s * 0.34); ctx.closePath(); ctx.fill(); break;
    case 4: // 水波
      ctx.beginPath(); for (let k = 0; k <= 8; k++) { const px = -s * 0.38 + k * s * 0.095, py = (k % 2 ? -1 : 1) * s * 0.1; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); break;
    case 5: // 面包（半圆）
      ctx.beginPath(); ctx.arc(0, s * 0.08, s * 0.3, Math.PI, 0); ctx.closePath(); ctx.fill(); break;
    case 6: // 嘴
      ctx.beginPath(); ctx.moveTo(-s * 0.34, 0); ctx.quadraticCurveTo(0, -s * 0.2, s * 0.34, 0); ctx.quadraticCurveTo(0, s * 0.2, -s * 0.34, 0); ctx.closePath(); ctx.stroke(); break;
    case 7: // 臂
      ctx.beginPath(); ctx.moveTo(-s * 0.3, s * 0.22); ctx.lineTo(s * 0.02, 0); ctx.lineTo(s * 0.28, -s * 0.22); ctx.stroke();
      ctx.beginPath(); ctx.arc(s * 0.3, -s * 0.26, s * 0.07, 0, TAU); ctx.fill(); break;
    case 8: // 生命符
      ctx.beginPath(); ctx.ellipse(0, -s * 0.2, s * 0.14, s * 0.17, 0, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -s * 0.03); ctx.lineTo(0, s * 0.36); ctx.moveTo(-s * 0.22, 0.0); ctx.lineTo(s * 0.22, 0.0); ctx.stroke(); break;
    case 9: // 玛阿特羽
      ctx.beginPath(); ctx.moveTo(0, -s * 0.34); ctx.quadraticCurveTo(s * 0.18, 0, s * 0.04, s * 0.34); ctx.stroke();
      ctx.lineWidth = Math.max(1.2, s * 0.05);
      for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(s * 0.02 + k * 1.5, -s * 0.2 + k * s * 0.12); ctx.lineTo(s * 0.14, -s * 0.24 + k * s * 0.12); ctx.stroke(); } break;
    case 10: // 角蝰
      ctx.beginPath(); for (let k = 0; k <= 12; k++) { const px = -s * 0.36 + k * s * 0.06, py = Math.sin(k * 1.1) * s * 0.16; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke();
      ctx.beginPath(); ctx.ellipse(s * 0.34, -s * 0.02, s * 0.08, s * 0.05, 0.2, 0, TAU); ctx.fill(); break;
    case 11: // 篮
      ctx.beginPath(); ctx.arc(0, s * 0.06, s * 0.28, Math.PI, 0); ctx.closePath(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, s * 0.06, s * 0.1, Math.PI, 0); ctx.stroke(); break;
    case 12: // 屋
      ctx.strokeRect(-s * 0.28, -s * 0.24, s * 0.56, s * 0.5);
      ctx.fillRect(-s * 0.06, s * 0.0, s * 0.12, s * 0.26); break;
    case 13: // 腿
      ctx.beginPath(); ctx.moveTo(-s * 0.14, -s * 0.34); ctx.lineTo(-s * 0.04, s * 0.08); ctx.lineTo(s * 0.26, s * 0.16); ctx.lineTo(s * 0.28, s * 0.3); ctx.lineTo(-s * 0.1, s * 0.24); ctx.stroke(); break;
    case 14: // 星
      for (let k = 0; k < 5; k++) { const a = k * Math.PI / 5; ctx.beginPath(); ctx.moveTo(-Math.sin(a) * s * 0.34, -Math.cos(a) * s * 0.34); ctx.lineTo(Math.sin(a) * s * 0.34, Math.cos(a) * s * 0.34); ctx.stroke(); } break;
    default: // 圣甲虫
      ctx.beginPath(); ctx.ellipse(0, 0, s * 0.2, s * 0.28, 0, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -s * 0.3, s * 0.11, 0, TAU); ctx.fill();
      for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(-s * 0.18, -s * 0.14 + k * s * 0.14); ctx.lineTo(-s * 0.36, -s * 0.2 + k * s * 0.16); ctx.moveTo(s * 0.18, -s * 0.14 + k * s * 0.14); ctx.lineTo(s * 0.36, -s * 0.2 + k * s * 0.16); ctx.stroke(); } break;
  }
  ctx.restore();
}

// 莲花 / 纸莎草（饰带单元）
function lotus(ctx, x, y, s, col, tip) {
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = '#3a2a16'; ctx.lineWidth = 1.4;
  // 花瓣（五瓣扇形，外两瓣淡）
  for (let k = -2; k <= 2; k++) {
    ctx.save(); ctx.rotate(k * 0.26);
    ctx.fillStyle = Math.abs(k) === 2 ? (tip || '#7f9a73') : col;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-s * 0.12, -s * 0.52, 0, -s * 0.92); ctx.quadraticCurveTo(s * 0.12, -s * 0.52, 0, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  // 花托 + 茎
  ctx.fillStyle = tip || '#7f9a73'; ctx.beginPath(); ctx.moveTo(-s * 0.2, 2); ctx.quadraticCurveTo(0, -s * 0.2, s * 0.2, 2); ctx.quadraticCurveTo(0, s * 0.14, -s * 0.2, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = s * 0.07; ctx.beginPath(); ctx.moveTo(0, s * 0.1); ctx.lineTo(0, s * 0.5); ctx.stroke();
  ctx.restore();
}
function papyrus(ctx, x, y, s, col, col2) {
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = col; ctx.lineWidth = s * 0.078; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, s * 0.5); ctx.lineTo(0, -s * 0.18); ctx.stroke();
  // 伞形花序：七根辐射细梗，顶端小穗
  ctx.fillStyle = col2;
  for (let k = -3; k <= 3; k++) {
    const a = k * 0.34 - 1.5708, L = s * (0.56 - Math.abs(k) * 0.04);
    const ex = Math.cos(a) * L, ey = -s * 0.18 + Math.sin(a) * L * 0.72;
    ctx.strokeStyle = col; ctx.lineWidth = s * 0.045; ctx.beginPath(); ctx.moveTo(0, -s * 0.18); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(ex, ey, s * 0.075, s * 0.11, a + 1.5708, 0, TAU); ctx.fill();
  }
  ctx.strokeStyle = '#3a2a16'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(0, -s * 0.18, s * 0.1, 0, TAU); ctx.stroke();
  ctx.restore();
}

// ---------- 静态底：泥壁 + 饰带 + 块状边框 + 文字列 + 底带 ----------
function base() {
  return K.layer('s02-base', 1000, 1000, (g) => {
    // 泥壁
    const bg = g.createLinearGradient(0, 0, 0, 1000);
    bg.addColorStop(0, '#cfae7c'); bg.addColorStop(0.55, '#c39d64'); bg.addColorStop(1, '#a98147');
    g.fillStyle = bg; g.fillRect(0, 0, 1000, 1000);
    const rnd = K.mulberry32(29);
    for (let i = 0; i < 26; i++) {
      const x = rnd() * 1000, y = rnd() * 1000, r = 70 + rnd() * 220;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      const c = rnd() < 0.5 ? '236,214,168' : '150,112,62';
      gr.addColorStop(0, `rgba(${c},${0.08 + rnd() * 0.12})`); gr.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    // 剥落块（露草泥）
    for (let i = 0; i < 9; i++) {
      const x = rnd() * 1000, y = rnd() * 1000, w = 40 + rnd() * 90, h = 26 + rnd() * 60;
      g.fillStyle = `rgba(142,104,58,${0.18 + rnd() * 0.16})`;
      g.beginPath(); g.ellipse(x, y, w, h, rnd() * 3, 0, TAU); g.fill();
    }
    K.speckle(g, 1000, 1000, { seed: 13, n: 4200, light: 0.10, dark: 0.12, size: 2 });
    // 细裂（多而长）
    g.strokeStyle = 'rgba(92,64,32,0.42)'; g.lineWidth = 1.7;
    for (let i = 0; i < 12; i++) { let x = rnd() * 1000, y = rnd() * 600; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 8; s++) { x += (rnd() - 0.4) * 70; y += 20 + rnd() * 50; g.lineTo(x, y); } g.stroke(); }

    // —— 顶部饰带（翼日轮 + 莲/莎草交替）——
    g.fillStyle = '#d8bf8d'; g.fillRect(0, 34, 1000, 118);
    g.strokeStyle = P.redD; g.lineWidth = 5; g.strokeRect(0, 34, 1000, 118);
    g.strokeStyle = P.gold; g.lineWidth = 2.4; g.strokeRect(0, 42, 1000, 102);
    // 翼日轮
    g.save(); g.translate(500, 94);
    g.fillStyle = P.red; g.beginPath(); g.arc(0, 0, 26, 0, TAU); g.fill();
    g.strokeStyle = P.gold; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 26, 0, TAU); g.stroke();
    for (const dir of [-1, 1]) {
      g.save(); g.scale(dir, 1);
      // 翼羽三层
      const wing = [[0, 0.95, 96, -10, 0], [0.14, 0.78, 82, 4, 1], [0.3, 0.6, 66, 16, 2]];
      for (const [y0, wf, len, ty, k] of wing) {
        g.fillStyle = k === 2 ? P.blue : (k === 1 ? P.green : P.red);
        g.beginPath(); g.moveTo(34, y0 * 10 - 4);
        g.quadraticCurveTo(34 + len * 0.5, y0 * 10 - 22 + ty, 34 + len, y0 * 10 + ty);
        g.quadraticCurveTo(34 + len * 0.55, y0 * 10 + 16 + ty, 34, y0 * 10 + 14 - 4);
        g.closePath(); g.fill();
        g.strokeStyle = 'rgba(30,20,10,0.5)'; g.lineWidth = 1.6; g.stroke();
        // 羽轴
        g.strokeStyle = 'rgba(250,236,206,0.5)'; g.lineWidth = 1.4;
        for (let q = 0; q < 9; q++) { const px = 46 + q * (len - 16) / 9; g.beginPath(); g.moveTo(px, y0 * 10 - 12 + ty * 0.6); g.lineTo(px + 5, y0 * 10 + 10 + ty * 0.6); g.stroke(); }
      }
      g.restore();
    }
    g.restore();
    // 莲 / 莎草
    for (let k = 0; k < 3; k++) {
      lotus(g, 150 - k * 54, 140, 44, '#4e6f52', '#7f9a73');
      papyrus(g, 252 + k * 50, 140, 40, '#4e6f52', P.gold);
      lotus(g, 850 + k * 54, 140, 44, '#4e6f52', '#7f9a73');
      papyrus(g, 748 - k * 50, 140, 40, '#4e6f52', P.gold);
    }
    // 块状边框（上 / 下）
    const block = (y, h) => {
      const cols = [P.red, P.blue, P.green, P.gold, P.red, P.blue];
      const n = 40, bw = 1000 / n;
      for (let k = 0; k < n; k++) { g.fillStyle = cols[k % cols.length]; g.fillRect(k * bw, y, bw + 0.6, h); }
      g.fillStyle = '#f2e2bd'; g.fillRect(0, y - 3, 1000, 3); g.fillRect(0, y + h, 1000, 3);
    };
    block(152, 17);
    block(690, 17);

    // 横向画格线（中段分栏）：红粗线 + 金细线
    g.fillStyle = 'rgba(156,58,34,0.72)'; g.fillRect(0, 436, 1000, 7);
    g.fillStyle = 'rgba(207,154,60,0.75)'; g.fillRect(0, 446, 1000, 2.4);
    g.fillStyle = 'rgba(156,58,34,0.35)'; g.fillRect(0, 452, 1000, 1.4);
    // 壁画残缺：几处灰泥补块（压住颜料）
    for (const [px, py, rw, rh] of [[322, 520, 60, 44], [700, 190, 46, 36], [560, 610, 70, 40]]) {
      g.fillStyle = 'rgba(226,208,172,0.55)'; g.beginPath(); g.ellipse(px, py, rw, rh, 0.4, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(120,86,48,0.35)'; g.lineWidth = 1.6; g.stroke();
    }

    // —— 右侧象形文字列（背景）——
    const gcol = 'rgba(40,28,16,0.72)';
    for (let c = 0; c < 5; c++) {
      const x = 496 + c * 90;
      g.strokeStyle = 'rgba(120,70,30,0.35)'; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(x + 44, 178); g.lineTo(x + 44, 420); g.stroke();
      for (let r = 0; r < 5; r++) glyph(g, c * 7 + r * 3 + 2, x + 22, 196 + r * 46, 34, gcol);
    }

    // —— 左侧供桌 + 莎草（静态小件）——
    // 供桌
    g.fillStyle = P.wood; g.fillRect(96, 596, 150, 12);
    g.fillStyle = 'rgba(60,36,16,0.55)'; g.fillRect(96, 608, 150, 5);
    g.fillStyle = P.wood; g.fillRect(110, 613, 9, 62); g.fillRect(222, 613, 9, 62);
    g.strokeStyle = P.ink; g.lineWidth = 2.2; g.strokeRect(96, 596, 150, 12);
    // 供品：面包塔 + 莲蕾 + 水罐
    g.fillStyle = '#c8872f'; g.strokeStyle = P.ink; g.lineWidth = 1.8;
    for (let k = 0; k < 3; k++) { const br = 20 - k * 3; g.beginPath(); g.moveTo(124 - br, 594 - k * 12); g.arc(124, 594 - k * 12, br, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); }
    g.strokeStyle = 'rgba(60,36,16,0.5)'; g.lineWidth = 1.2; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(112, 590 - k * 12); g.lineTo(136, 590 - k * 12); g.stroke(); }
    lotus(g, 176, 596, 40, P.green);
    g.fillStyle = '#b5562c'; g.beginPath(); g.moveTo(212, 596); g.quadraticCurveTo(198, 576, 208, 562); g.lineTo(224, 562); g.quadraticCurveTo(234, 576, 220, 596); g.closePath(); g.fill();
    g.strokeStyle = P.ink; g.lineWidth = 1.8; g.stroke();

    // —— 右侧立侍（侧面，持莲杖） ——
    g.save(); g.translate(900, 560);
    g.fillStyle = '#e8d5ac'; g.strokeStyle = P.ink; g.lineWidth = 2.6;
    // 腰裙
    g.fillStyle = P.cream; g.beginPath(); g.moveTo(-22, -6); g.lineTo(34, -6); g.lineTo(28, 96); g.lineTo(-26, 96); g.closePath(); g.fill(); g.stroke();
    // 腿
    g.fillStyle = '#b5632f'; g.fillRect(-16, 96, 16, 46); g.fillRect(8, 96, 16, 46);
    g.strokeRect(-16, 96, 16, 46); g.strokeRect(8, 96, 16, 46);
    g.beginPath(); g.moveTo(-16, 142); g.lineTo(-26, 148); g.lineTo(-16, 148); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(24, 142); g.lineTo(40, 148); g.lineTo(24, 148); g.closePath(); g.fill(); g.stroke();
    // 躯干
    g.fillStyle = '#c98a52'; g.beginPath(); g.moveTo(-16, -6); g.lineTo(-20, -92); g.lineTo(24, -92); g.lineTo(28, -6); g.closePath(); g.fill(); g.stroke();
    // 垂下的另一臂
    g.beginPath(); g.moveTo(-18, -86); g.lineTo(-26, -40); g.lineTo(-20, -38); g.lineTo(-10, -82); g.closePath(); g.fill(); g.stroke();
    // 项圈
    g.strokeStyle = P.blue; g.lineWidth = 5; g.beginPath(); g.arc(-4, -84, 30, 0.15, Math.PI - 0.15); g.stroke();
    g.strokeStyle = P.gold; g.lineWidth = 3; g.beginPath(); g.arc(-4, -92, 30, 0.15, Math.PI - 0.15); g.stroke();
    // 臂（前伸持杖）
    g.strokeStyle = P.ink; g.lineWidth = 2.4;
    g.fillStyle = '#c98a52'; g.beginPath(); g.moveTo(14, -82); g.lineTo(58, -64); g.lineTo(58, -52); g.lineTo(16, -68); g.closePath(); g.fill(); g.stroke();
    // 杖
    g.strokeStyle = P.gold; g.lineWidth = 5; g.beginPath(); g.moveTo(56, -168); g.lineTo(58, 150); g.stroke();
    g.strokeStyle = 'rgba(60,40,16,0.6)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(56, -168); g.lineTo(58, 150); g.stroke();
    // 头（侧面朝左）+ 眼 + 眉
    g.fillStyle = '#c98a52'; g.beginPath(); g.ellipse(-6, -112, 20, 26, 0, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = '#f6edda'; g.beginPath(); g.ellipse(-13, -114, 9, 6, 0.1, 0, TAU); g.fill(); g.strokeStyle = '#1c140d'; g.lineWidth = 1.8; g.stroke();
    g.fillStyle = '#151009'; g.beginPath(); g.arc(-14, -114, 3.4, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(-22, -122); g.lineTo(-4, -124); g.stroke();
    g.beginPath(); g.moveTo(-13, -110); g.lineTo(-18, -106); g.stroke();
    // 鼻 + 嘴
    g.beginPath(); g.moveTo(-24, -114); g.lineTo(-27, -104); g.lineTo(-22, -102); g.stroke();
    g.beginPath(); g.moveTo(-22, -98); g.lineTo(-14, -99); g.stroke();
    // 假发
    g.fillStyle = '#1e1710'; g.beginPath(); g.moveTo(-2, -138); g.quadraticCurveTo(34, -134, 26, -84); g.quadraticCurveTo(10, -86, 6, -108); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(-16, -132); g.lineTo(-22, -140); g.lineTo(-8, -140); g.closePath(); g.fill();
    g.restore();
  });
}


// ---------- 老化层：罩染 / 烟熏水渍 / 剥落露泥 / 裂缝 / 点状起甲 ----------
function aging() {
  return K.layer('s02-aging', 1000, 1000, (g) => {
    const rnd = K.mulberry32(77);
    // 整体熟化：乘性褐调 + 淡黄罩染
    g.fillStyle = 'rgba(120,84,40,0.17)'; g.fillRect(0, 0, 1000, 1000);
    g.fillStyle = 'rgba(150,112,58,0.10)'; g.fillRect(0, 0, 1000, 1000);

    // 顶部流下的水渍条痕
    for (let i = 0; i < 18; i++) {
      const x = rnd() * 1000, w = 14 + rnd() * 46, len = 120 + rnd() * 420;
      const gr = g.createLinearGradient(0, 0, 0, len);
      gr.addColorStop(0, `rgba(74,50,24,${(0.14 + rnd() * 0.16).toFixed(3)})`); gr.addColorStop(1, 'rgba(74,50,24,0)');
      g.fillStyle = gr; g.fillRect(x, 0, w, len);
    }
    // 底部潮气/烟熏
    const gb = g.createLinearGradient(0, 600, 0, 1000);
    gb.addColorStop(0, 'rgba(56,38,16,0)'); gb.addColorStop(1, 'rgba(56,38,16,0.40)');
    g.fillStyle = gb; g.fillRect(0, 600, 1000, 400);

    // 盐霜（几处浅白晕）
    for (const [sx, sy, sr] of [[420, 250, 130], [760, 560, 110], [180, 500, 90]]) {
      const gr = g.createRadialGradient(sx, sy, 0, sx, sy, sr);
      gr.addColorStop(0, 'rgba(240,230,206,0.22)'); gr.addColorStop(1, 'rgba(240,230,206,0)');
      g.fillStyle = gr; g.fillRect(sx - sr, sy - sr, sr * 2, sr * 2);
    }

    // 剥落块（露粗泥 + 草筋 + 边缘亮/暗）
    const flake = (cx, cy, rx, ry, seed) => {
      const r2 = K.mulberry32(seed);
      const n = 30, pts = [];
      for (let k = 0; k < n; k++) {
        const a = k / n * TAU, rr = 1 + (r2() - 0.5) * 0.38;
        pts.push({ x: cx + Math.cos(a) * rx * rr, y: cy + Math.sin(a) * ry * rr });
      }
      const trace = () => { g.beginPath(); pts.forEach((q, k) => (k ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y))); g.closePath(); };
      trace(); g.fillStyle = '#c6b089'; g.fill();
      g.save(); trace(); g.clip();
      g.fillStyle = '#b39562'; g.beginPath(); g.ellipse(cx + rx * 0.12, cy + ry * 0.1, rx * 0.66, ry * 0.62, r2() * 3, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(104,80,44,0.5)'; g.lineWidth = 1.4;
      const m = Math.max(8, Math.round(rx * ry / 70));
      for (let i = 0; i < m; i++) {
        const x = cx + (r2() - 0.5) * rx * 2, y = cy + (r2() - 0.5) * ry * 2, a = r2() * 3.14, l = 8 + r2() * 16;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
      }
      g.fillStyle = 'rgba(88,64,34,0.45)';
      for (let i = 0; i < m / 3; i++) { g.beginPath(); g.arc(cx + (r2() - 0.5) * rx * 1.8, cy + (r2() - 0.5) * ry * 1.8, 1 + r2() * 2.4, 0, TAU); g.fill(); }
      g.restore();
      trace(); g.strokeStyle = 'rgba(242,226,192,0.85)'; g.lineWidth = 3.0; g.stroke();
      trace(); g.strokeStyle = 'rgba(70,48,22,0.5)'; g.lineWidth = 1.4; g.stroke();
    };
    flake(930, 88, 100, 78, 5);     // 右上角
    flake(64, 676, 78, 58, 9);      // 左下角
    flake(52, 300, 40, 96, 12);     // 左缘
    flake(962, 470, 44, 82, 15);    // 右缘
    flake(312, 118, 58, 24, 21);    // 顶饰带缺块
    flake(650, 694, 46, 14, 23);    // 底栏缺块
    flake(880, 190, 26, 34, 27);    // 右上小缺
    flake(120, 176, 30, 20, 31);    // 左上小缺

    // 长裂缝（暗线 + 一侧亮边 + 分叉）
    const crack = (x0, y0, len, steps, seed, w) => {
      const r2 = K.mulberry32(seed); let x = x0, y = y0; const seg = [];
      for (let i = 0; i < steps; i++) { x += (r2() - 0.5) * len * 0.42; y += len / steps; seg.push([x, y]); }
      for (const [col, lw, ox, oy] of [['rgba(244,228,196,0.22)', w + 1.0, 1.2, 0.5], ['rgba(52,34,14,0.80)', w, 0, 0]]) {
        g.strokeStyle = col; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round';
        g.beginPath(); g.moveTo(x0 + ox, y0 + oy); for (const [px, py] of seg) g.lineTo(px + ox, py + oy); g.stroke();
      }
      // 分叉
      const bi = Math.floor(steps * (0.3 + r2() * 0.4));
      if (bi > 0 && bi < seg.length - 1) {
        let bx = seg[bi][0], by = seg[bi][1];
        g.strokeStyle = 'rgba(52,34,14,0.68)'; g.lineWidth = w * 0.7;
        g.beginPath(); g.moveTo(bx, by);
        for (let i = 0; i < 4; i++) { bx += (r2() - 0.5) * 50 + (r2() < 0.5 ? -14 : 14); by += 14 + r2() * 22; g.lineTo(bx, by); }
        g.stroke();
      }
    };
    crack(160, 60, 420, 12, 3, 2.2);
    crack(470, 150, 380, 10, 8, 1.9);
    crack(700, 60, 520, 14, 14, 2.6);
    crack(858, 470, 300, 9, 19, 2.0);
    crack(250, 430, 360, 10, 24, 1.8);
    crack(420, 520, 260, 8, 29, 1.6);
    crack(60, 520, 240, 7, 33, 1.9);

    // 点状起甲（细碎掉色；用整数像素小方块，保证逐次渲染完全一致）
    for (let i = 0; i < 1400; i++) {
      const x = Math.floor(rnd() * 1000), y = Math.floor(140 + rnd() * 640);
      const w = 1 + Math.floor(rnd() * 3), h = 1 + Math.floor(rnd() * 2);
      const a = Math.floor(rnd() * 4);
      g.fillStyle = ['rgba(214,190,146,0.50)', 'rgba(206,180,132,0.38)', 'rgba(190,160,112,0.30)', 'rgba(226,206,166,0.56)'][a];
      g.fillRect(x, y, w, h);
    }
    // 几处半透掉色薄片（折线多边形，不用椭圆弧）
    for (let i = 0; i < 14; i++) {
      const cx = rnd() * 1000, cy = 180 + rnd() * 560, rx2 = 14 + rnd() * 26, ry2 = 10 + rnd() * 18;
      const rot = rnd() * 3.14, n = 7;
      g.fillStyle = `rgba(206,180,132,${(0.3 + rnd() * 0.28).toFixed(2)})`;
      g.beginPath();
      for (let k = 0; k < n; k++) {
        const a = k / n * TAU + rot, rr = 0.72 + rnd() * 0.5;
        const px = cx + Math.cos(a) * rx2 * rr, py = cy + Math.sin(a) * ry2 * rr;
        k ? g.lineTo(px, py) : g.moveTo(px, py);
      }
      g.closePath(); g.fill();
    }
  });
}

// ---------- 骑手（埃及壁画式：平涂 + 黑线 + 正面眼 + 侧脸） ----------
function bezPt(a, b, c, d, n = 10) {
  const out = [];
  for (let k = 0; k <= n; k++) { const u = k / n, v = 1 - u; out.push({ x: v * v * v * a[0] + 3 * v * v * u * b[0] + 3 * v * u * u * c[0] + u * u * u * d[0], y: v * v * v * a[1] + 3 * v * v * u * b[1] + 3 * v * u * u * c[1] + u * u * u * d[1] }); }
  return out;
}
function band(ctx, pts, w, col, edge, ew) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const path = () => { ctx.beginPath(); pts.forEach((q, k) => (k ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); };
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w + ew * 2; path(); ctx.stroke(); }
  ctx.strokeStyle = col; ctx.lineWidth = w; path(); ctx.stroke();
}
function egyptRider(ctx, p, f) {
  const L = '#1b130c', Cr = P.cream, Rd = P.red, Gd = P.gold;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // —— 车轮（战车轮：木辋 + 红漆带 + 6 辐 + 金毂） ——
  for (const w of [p.rear, p.front]) {
    ctx.strokeStyle = L; ctx.lineWidth = 17; ctx.beginPath(); ctx.arc(w.x, w.y, w.r - 7, 0, TAU); ctx.stroke();
    ctx.strokeStyle = P.wood; ctx.lineWidth = 12.5; ctx.beginPath(); ctx.arc(w.x, w.y, w.r - 7, 0, TAU); ctx.stroke();
    ctx.strokeStyle = Rd; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(w.x, w.y, w.r - 8.5, 0, TAU); ctx.stroke();
    ctx.strokeStyle = Gd; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(w.x, w.y, w.r - 13.5, 0, TAU); ctx.stroke();
    ctx.strokeStyle = Gd; ctx.lineWidth = 4.4;
    for (let k = 0; k < 6; k++) { const a = w.a + k * TAU / 6; ctx.beginPath(); ctx.moveTo(w.x + Math.cos(a) * 9, w.y + Math.sin(a) * 9); ctx.lineTo(w.x + Math.cos(a) * (w.r - 15), w.y + Math.sin(a) * (w.r - 15)); ctx.stroke(); }
    ctx.fillStyle = Rd; ctx.beginPath(); ctx.arc(w.x, w.y, 10.5, 0, TAU); ctx.fill();
    ctx.strokeStyle = L; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(w.x, w.y, 10.5, 0, TAU); ctx.stroke();
    ctx.fillStyle = Gd; ctx.beginPath(); ctx.arc(w.x, w.y, 3.6, 0, TAU); ctx.fill();
  }
  // —— 车架（木条 + 黑线 + 高光） ——
  for (const [pass, col, lw] of [[0, L, 15], [1, P.wood, 9.5], [2, 'rgba(240,208,140,0.55)', 2.4]]) {
    ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round';
    for (const [a, b] of p.frame) { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
  }
  ctx.fillStyle = Gd; ctx.beginPath(); ctx.arc(p.grip.x + 3, p.grip.y - 3, 7.5, 0, TAU); ctx.fill(); ctx.strokeStyle = L; ctx.lineWidth = 2.4; ctx.stroke();
  // —— 曲柄 + 腿（粗腿：奶白 + 黑线） + 蹼足 ——
  ctx.strokeStyle = Gd; ctx.lineWidth = 5.4; ctx.beginPath(); ctx.moveTo(p.pedalL.x, p.pedalL.y); ctx.lineTo(p.bb.x, p.bb.y); ctx.lineTo(p.pedalR.x, p.pedalR.y); ctx.stroke();
  ctx.strokeStyle = L; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(p.pedalL.x, p.pedalL.y); ctx.lineTo(p.bb.x, p.bb.y); ctx.lineTo(p.pedalR.x, p.pedalR.y); ctx.stroke();
  const legCol = '#d9c39a';
  for (const lg of [p.thighL, p.thighR]) band(ctx, lg, 17, legCol, L, 2.4);
  for (const pe of [p.pedalL, p.pedalR]) {
    ctx.fillStyle = '#c9803a'; ctx.beginPath(); ctx.moveTo(pe.x - 9, pe.y + 3); ctx.lineTo(pe.x + 21, pe.y + 2); ctx.lineTo(pe.x + 17, pe.y + 12); ctx.lineTo(pe.x - 6, pe.y + 12); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = L; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.strokeStyle = 'rgba(27,19,12,0.6)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(pe.x + 1, pe.y + 4); ctx.lineTo(pe.x + 2, pe.y + 11); ctx.moveTo(pe.x + 8, pe.y + 4); ctx.lineTo(pe.x + 9, pe.y + 11); ctx.stroke();
  }
  ctx.fillStyle = Rd; ctx.beginPath(); ctx.arc(p.bb.x, p.bb.y, 8.5, 0, TAU); ctx.fill(); ctx.strokeStyle = L; ctx.lineWidth = 2.4; ctx.stroke();
  // —— 尾羽（三片扇） ——
  ctx.fillStyle = '#ead8b2';
  for (let k = 0; k < 3; k++) {
    ctx.beginPath(); ctx.moveTo(354, 420 + k * 10); ctx.lineTo(286 - k * 6, 404 + k * 16); ctx.lineTo(296, 422 + k * 16); ctx.lineTo(356, 436 + k * 10); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = L; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.strokeStyle = Rd; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(350, 422 + k * 10); ctx.lineTo(294 - k * 5, 411 + k * 16); ctx.stroke();
  }
  // —— 身（白羽） ——
  ctx.save(); ctx.translate(398, 434); ctx.rotate(-0.2);
  ctx.fillStyle = Cr; ctx.beginPath(); ctx.ellipse(0, 0, 66, 45, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = L; ctx.lineWidth = 3.6; ctx.stroke();
  // 腹羽细线（平涂上的浅线）
  ctx.strokeStyle = 'rgba(120,88,50,0.45)'; ctx.lineWidth = 1.8;
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(-34 + k * 8, 28 - k * 4); ctx.quadraticCurveTo(0, 40 - k * 5, 40 - k * 8, 22 - k * 4); ctx.stroke(); }
  // 折翼：三层羽片（红赭 + 黑尖 + 羽轴）
  ctx.fillStyle = Rd; ctx.beginPath(); ctx.moveTo(-46, -4); ctx.bezierCurveTo(-18, -38, 28, -34, 50, -4); ctx.bezierCurveTo(34, 22, -14, 30, -46, -4); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = L; ctx.lineWidth = 3.2; ctx.stroke();
  ctx.fillStyle = '#2a2118'; ctx.beginPath(); ctx.moveTo(20, -26); ctx.bezierCurveTo(40, -22, 50, -12, 48, -4); ctx.bezierCurveTo(38, 6, 30, 6, 22, 2); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(28,20,12,0.8)'; ctx.lineWidth = 2.2;
  for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(38 - k * 13, -18 + k * 1.5); ctx.quadraticCurveTo(6 - k * 8, 2 + k * 4, -40 + k * 7, 8 + k * 4); ctx.stroke(); }
  ctx.strokeStyle = Gd; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(-40, -6); ctx.quadraticCurveTo(-4, -26, 36, -16); ctx.stroke();
  ctx.restore();
  // —— 颈（粗带 + 黑线 + 项圈） ——
  const nk = bezPt([p.neckA.x - 2, p.neckA.y + 4], [p.neckA.x + 26, p.neckA.y - 40], [p.head.x + 2, p.head.y + 52], [p.head.x - 2, p.head.y + 14], 10);
  band(ctx, nk, 30, Cr, L, 3.2);
  // 颈后细线（羽毛走势）
  ctx.strokeStyle = 'rgba(120,88,50,0.4)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(p.neckA.x + 10, p.neckA.y - 4); ctx.quadraticCurveTo(p.neckA.x + 38, p.neckA.y - 44, p.head.x + 6, p.head.y + 26); ctx.stroke();
  // 乌세赫项圈（蓝 / 金 / 绿 三圈，绕颈根）
  ctx.save(); ctx.translate(p.neckA.x + 2, p.neckA.y + 2); ctx.rotate(-0.5);
  for (const [col, rx, ry, lw] of [[P.blue, 26, 19, 7], [Gd, 30, 22, 3.4], [P.green, 24, 17, 4]]) {
    ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0.5, 2.7); ctx.stroke();
  }
  ctx.restore();
  // —— 头（圆 + 黑线） ——
  ctx.fillStyle = Cr; ctx.beginPath(); ctx.arc(p.head.x, p.head.y, 22, 0, TAU); ctx.fill();
  ctx.strokeStyle = L; ctx.lineWidth = 3.6; ctx.stroke();
  // 冠羽（三翎，红）
  for (let k = 0; k < 3; k++) {
    const cp = bezPt([p.head.x - 14, p.head.y - 12 + k * 3], [p.head.x - 28, p.head.y - 20 + k * 4], [p.head.x - 38, p.head.y - 16 + k * 6], [p.head.x - 42, p.head.y - 2 + k * 8], 6);
    band(ctx, cp, 5.5, Rd, L, 1.5);
  }
  // 喉囊（深红）+ 囊褶 + 长喙（金 + 黑线）
  ctx.fillStyle = P.redD; ctx.beginPath(); ctx.moveTo(p.head.x + 13, p.head.y + 6); ctx.lineTo(p.billTipL.x, p.billTipL.y); ctx.quadraticCurveTo(p.pouchBottom.x, p.pouchBottom.y + 13, p.head.x + 2, p.head.y + 21); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = L; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = 'rgba(30,18,10,0.6)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(p.head.x + 26, p.head.y + 13); ctx.quadraticCurveTo(p.pouchBottom.x - 8, p.pouchBottom.y + 4, p.billTipL.x - 10, p.billTipL.y - 2); ctx.stroke();
  ctx.fillStyle = Gd; ctx.beginPath(); ctx.moveTo(p.head.x + 11, p.head.y - 7); ctx.lineTo(p.billTipU.x, p.billTipU.y); ctx.lineTo(p.billTipL.x - 2, p.billTipL.y - 5); ctx.lineTo(p.head.x + 12, p.head.y + 4); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = L; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = Rd; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p.head.x + 24, p.head.y - 1); ctx.lineTo(p.billTipU.x - 14, p.billTipU.y - 6); ctx.stroke();
  // 眼（正面杏仁 + 眼线 + 眉线）
  ctx.fillStyle = '#f8f1df'; ctx.beginPath(); ctx.ellipse(p.eye.x + 1, p.eye.y, 13.5, 9.5, 0.1, 0, TAU); ctx.fill();
  ctx.strokeStyle = L; ctx.lineWidth = 2.8; ctx.stroke();
  ctx.fillStyle = '#120c07'; ctx.beginPath(); ctx.arc(p.eye.x + 2, p.eye.y, 5.8, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.65)'; ctx.beginPath(); ctx.arc(p.eye.x + 4.4, p.eye.y - 1.6, 1.8, 0, TAU); ctx.fill();
  ctx.strokeStyle = L; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(p.eye.x - 15, p.eye.y - 5); ctx.lineTo(p.eye.x + 21, p.eye.y - 12); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(p.eye.x + 12, p.eye.y + 5); ctx.lineTo(p.eye.x + 27, p.eye.y + 13); ctx.stroke();
  // —— 翅（扶把，深色翼尖 + 金线） ——
  const wg = bezPt([p.shoulder.x - 4, p.shoulder.y - 2], [p.shoulder.x + 18, p.shoulder.y + 26], [p.elbow.x - 4, p.elbow.y + 4], [p.grip.x, p.grip.y - 2], 8);
  band(ctx, wg, 17, '#3a2f22', L, 2.2);
  ctx.strokeStyle = Gd; ctx.lineWidth = 2; ctx.beginPath(); for (let k = 1; k < wg.length - 1; k++) { const q = wg[k]; if (k === 1) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y); } ctx.stroke();
  ctx.fillStyle = Gd; ctx.beginPath(); ctx.arc(p.grip.x + 4, p.grip.y, 7, 0, TAU); ctx.fill(); ctx.strokeStyle = L; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.restore();
}

// 定格时间重映射：2.0–3.6 放慢到近静止，之后加速追回（6.0 时相位与全片对齐）
function speed(local) {
  const slow = K.sstep(K.clamp((local - 2.0) / 0.3)) * (1 - K.sstep(K.clamp((local - 3.6) / 0.3)));
  return 1 - 0.94 * slow;
}
function rawPt(local) {
  const N = 180; let acc = 0;
  for (let k = 0; k < N; k++) acc += speed((k + 0.5) / N * local) * local / N;
  return acc;
}
function poseTime(local) {
  const P39 = rawPt(3.9);
  if (local <= 3.9) return rawPt(local);
  return P39 + (local - 3.9) * (6 - P39) / (6 - 3.9);
}

export function draw(ctx, local, global) {
  ctx.drawImage(base(), 0, 0);

  // 定格强度
  const f = K.sstep(K.clamp((local - 2.05) / 0.3)) * (1 - K.sstep(K.clamp((local - 3.75) / 0.3)));

  // —— 画师打格底稿（红赭网格）：平时很淡，定格时浮现 ——
  const gA = 0.085 + 0.22 * f;
  ctx.save(); ctx.strokeStyle = `rgba(150,58,32,${gA.toFixed(3)})`; ctx.lineWidth = 1.6;
  for (let x = 60; x <= 950; x += 54.4) {
    if (K.hash1(x) < 0.16) continue;
    ctx.beginPath(); ctx.moveTo(x, 172 + K.hash1(x * 1.3) * 30); ctx.lineTo(x, 688); ctx.stroke();
  }
  for (let y = 190; y <= 690; y += 54.4) {
    ctx.beginPath(); ctx.moveTo(58, y); ctx.lineTo(950 - K.hash1(y * 2.1) * 46, y); ctx.stroke();
  }
  ctx.restore();
  // 底稿上残留的红色试笔（鹈鹕草稿线，定格时随骑手出现）
  if (f > 0.02) {
    ctx.save(); ctx.globalAlpha = 0.32 * f;
    ctx.strokeStyle = '#9c3a22'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.ellipse(388 + 6, 424 - 6, 68, 46, -0.2, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(430, 402); ctx.quadraticCurveTo(462, 330, 500, 282); ctx.stroke();
    ctx.beginPath(); ctx.arc(506, 268, 24, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(524, 276); ctx.lineTo(606, 288); ctx.stroke();
    ctx.restore();
  }

  // —— 象形文字框「鹈鹕测试」（左上）——
  const cg = 1 + 0.10 * f;   // 定格时略亮
  ctx.save(); ctx.translate(255, 316); ctx.scale(cg, cg); ctx.translate(-255, -316);
  // 框
  ctx.fillStyle = '#f0e2bf'; K.rr(ctx, 78, 192, 340, 236, 6); ctx.fill();
  ctx.strokeStyle = P.blue; ctx.lineWidth = 5; K.rr(ctx, 78, 192, 340, 236, 6); ctx.stroke();
  ctx.strokeStyle = P.red; ctx.lineWidth = 2; K.rr(ctx, 88, 202, 320, 216, 4); ctx.stroke();
  // 王名圈（cartouche：圆角长框 + 底横线）
  ctx.fillStyle = '#f7edd2'; ctx.strokeStyle = P.ink; ctx.lineWidth = 4;
  K.rr(ctx, 104, 214, 288, 128, 44); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(100, 344); ctx.lineTo(396, 344); ctx.stroke();
  // 圈内四字：鹈（鸟-水）鹕（鸟）测（水-眼）试（苇-眼）
  const seq = [[2, 0, 170], [2, 4, 240], [1, 4, 310], [3, 1, 372]];
  for (let k = 0; k < 4; k++) {
    const [a, b, x] = seq[k];
    glyph(ctx, a, x - 6, 270, 46, P.ink); glyph(ctx, b, x - 6, 318, 34, P.redD);
  }
  // 汉字临写（红褐）
  K.text(ctx, '鹈 鹕 测 试', 248, 404, { size: 32, fam: K.F.song, weight: 700, color: P.redD, align: 'center', ls: 2 });
  ctx.restore();

  // —— 骑手（定格时昂头）——
  const pt = poseTime(local);
  const p = pose(pt);
  if (f > 0.01) {           // 定格：头昂起、喉囊收起一点
    const dy = -9 * f, dx = 3 * f;
    for (const q of [p.head, p.eye, p.billTipU, p.billTipL, p.pouchBottom]) { q.y += dy; q.x += dx * 0.5; }
    p.pouchBottom.y -= 10 * f;
  }
  const rx = 540 + 280 * (local / 6);
  const ry = 700 + Math.sin(rx * 0.017) * 3;
  // 地面阴影（埃及画里用赭色扁条）
  ctx.fillStyle = 'rgba(110,66,28,0.28)'; ctx.beginPath(); ctx.ellipse(rx - 4, 706, 182, 12, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.translate(rx, ry); ctx.scale(0.68, 0.68); ctx.translate(-500, -700);
  egyptRider(ctx, p, f);
  ctx.restore();

  // 尘土/颜料屑（轻微）
  ctx.save();
  for (let k = 0; k < 5; k++) {
    const ph = ((local * 1.7 + k * 0.21) % 1);
    ctx.globalAlpha = 0.35 * (1 - ph);
    ctx.fillStyle = 'rgba(240,222,186,0.9)';
    ctx.beginPath(); ctx.arc(rx - 96 - ph * 60, 694 - ph * 16, 3 + ph * 6, 0, TAU); ctx.fill();
  }
  ctx.restore();

  // 老化层（罩染/剥落/裂缝/起甲）
  ctx.drawImage(aging(), 0, 0);

  // 壁面光照 + 暗角
  const lt = 0.06 + 0.04 * K.noise2(local * 1.8, 2.3);
  const gr = ctx.createRadialGradient(420, 820, 80, 460, 480, 760);
  gr.addColorStop(0, `rgba(255,226,170,${lt})`); gr.addColorStop(0.6, `rgba(255,206,140,${lt * 0.3})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, 1000, 1000);
  K.vignette(ctx, 1000, 1000, 0.40, '26,15,6');
}

export const roadTint = 'rgba(190,150,92,0.9)';
