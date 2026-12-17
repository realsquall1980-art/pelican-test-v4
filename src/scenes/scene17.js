// 17 早期聊天窗口（2000s）：虚构聊天软件「小鸽通」里发来一张鹈鹕骑车动图（低帧数、256 色、抖动噪点）；
// 强拍时「窗口抖动」踩点；顶部「对方正在输入…」。
import * as K from '../kit/index.js';

const Q = {
  win: '#d4d0c8', winD: '#808080', winL: '#ffffff', title1: '#0a246a', title2: '#3a6ea5', titleT: '#ffffff',
  desk: '#3a8080', bubble: '#ffffff', bubbleMe: '#bfe3ff', text: '#111111', blue: '#1d4f91', grey: '#6a6f75',
  btn: '#d4d0c8', green: '#3fa34d', red: '#c0392b',
};
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

// ---------- 桌面底（虚构壁纸 + 图标 + 任务栏） ----------
function base() {
  return K.layer('s17-base', 1000, 1000, (g) => {
    // 桌面（青绿渐变 + 斜纹）
    const dg = g.createLinearGradient(0, 0, 1000, 1000);
    dg.addColorStop(0, '#2f7474'); dg.addColorStop(0.5, '#3a8080'); dg.addColorStop(1, '#1f5a5c');
    g.fillStyle = dg; g.fillRect(0, 0, 1000, 1000);
    for (let k = 0; k < 12; k++) { g.strokeStyle = 'rgba(255,255,255,0.035)'; g.lineWidth = 18; g.beginPath(); g.moveTo(-100 + k * 110, 1000); g.lineTo(200 + k * 110, 0); g.stroke(); }
    // 桌面图标（左上两列，虚构）
    for (const [ix, iy, nm] of [[48, 40, '我的鸽箱'], [48, 140, '回收站'], [48, 240, '聊天记录']]) {
      g.fillStyle = '#e8e4d0'; g.strokeStyle = '#2a2a2a'; g.lineWidth = 3; K.rr(g, ix, iy, 42, 36, 4); g.fill(); g.stroke();
      g.fillStyle = '#4a6c9c'; g.fillRect(ix + 6, iy + 6, 30, 8); g.fillStyle = '#9ab8d8'; g.fillRect(ix + 6, iy + 16, 22, 6);
      K.text(g, nm, ix + 21, iy + 56, { size: 13, fam: K.F.hei, weight: 500, color: '#eaf4f4', align: 'center', shadow: { color: 'rgba(0,0,0,0.6)', dx: 1, dy: 1 } });
    }
    // 任务栏（底，y 718..756）
    g.fillStyle = '#c0bcb0'; g.fillRect(0, 718, 1000, 42);
    g.fillStyle = '#d6d2c6'; g.fillRect(0, 718, 1000, 4);
    // 开始按钮（虚构：小旗 + 「开始」）
    g.fillStyle = '#3a8a4a'; K.rr(g, 8, 723, 92, 32, 5); g.fill();
    g.fillStyle = '#f6d24a'; g.fillRect(18, 730, 7, 7); g.fillStyle = '#e05a3a'; g.fillRect(27, 730, 7, 7); g.fillStyle = '#3a86d8'; g.fillRect(18, 739, 7, 7); g.fillStyle = '#f6f6f6'; g.fillRect(27, 739, 7, 7);
    K.text(g, '开始', 62, 748, { size: 19, fam: K.F.hei, weight: 700, color: '#ffffff', align: 'center' });
    // 任务按钮（两个窗口）
    g.fillStyle = '#b6b2a6'; g.fillRect(110, 725, 150, 30); g.fillStyle = '#e2ded2'; g.fillRect(196, 725, 140, 30);
    K.text(g, '小鸽通 2003', 140, 745, { size: 15, fam: K.F.hei, weight: 500, color: '#222' });
    K.text(g, '画图', 236, 745, { size: 15, fam: K.F.hei, weight: 500, color: '#222' });
    // 托盘时钟
    g.fillStyle = '#b6b2a6'; g.fillRect(892, 720, 104, 38); g.fillStyle = '#d8d4c8'; g.fillRect(892, 720, 2, 38);
    K.text(g, '14:32', 944, 745, { size: 17, fam: K.F.mono, weight: 500, color: '#1a1a1a', align: 'center' });
  });
}

// ---------- 动图缩略帧（120×92 低分辨率 + 256 色抖动噪点 + 低帧率） ----------
function gifFrame(g, q, idx) {
  const W = 120, H = 92;
  g.save(); g.fillStyle = '#8fc4e8'; g.fillRect(0, 0, W, H);
  // 简单场景：地面 + 鹈鹕骑车（8 色）
  g.fillStyle = '#5a9a4a'; g.fillRect(0, 70, W, 22);
  g.fillStyle = '#3f7a3a'; g.fillRect(0, 70, W, 4);
  g.fillStyle = '#ffffff'; g.fillRect(18, 22, 30, 8); g.fillRect(66, 14, 26, 7);
  // 骑手（简化 8 色像素）
  const x = 36 + ((idx * 7) % 20) * 0 - 0;      // 位置固定，动作靠帧
  const ped = idx % 2;
  // 车轮
  g.strokeStyle = '#1a1a1a'; g.lineWidth = 3;
  g.beginPath(); g.arc(x + 22, 62, 13, 0, K.TAU); g.stroke();
  g.beginPath(); g.arc(x + 56, 62, 13, 0, K.TAU); g.stroke();
  g.strokeStyle = '#555'; g.lineWidth = 1;
  for (const wx of [x + 22, x + 56]) { for (let k = 0; k < 3; k++) { const a = idx * 1.1 + k * 2.09; g.beginPath(); g.moveTo(wx, 62); g.lineTo(wx + Math.cos(a) * 11, 62 + Math.sin(a) * 11); g.stroke(); } }
  // 车架
  g.strokeStyle = '#1a1a1a'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x + 22, 62); g.lineTo(x + 36, 44); g.lineTo(x + 52, 44); g.lineTo(x + 56, 62); g.stroke();
  // 身（白）+ 翼（灰蓝）+ 尾
  g.fillStyle = '#ffffff'; g.fillRect(x + 16, 34, 28, 14);
  g.fillStyle = '#7a96b8'; g.fillRect(x + 20, 38, 16, 7);
  g.fillStyle = '#ffffff'; g.fillRect(x + 8, 34, 8, 5);
  // 颈 + 头 + 喙 + 囊
  g.fillStyle = '#ffffff'; g.fillRect(x + 40, 18, 8, 18);
  g.fillStyle = '#ffffff'; g.fillRect(x + 36, 8, 14, 12);
  g.fillStyle = '#f2a63a'; g.fillRect(x + 50, 12, 20, 5);
  g.fillStyle = '#d8452a'; g.fillRect(x + 50, 17, 14, 8);
  g.fillStyle = '#000000'; g.fillRect(x + 44, 12, 3, 3);
  // 腿（两帧）
  g.strokeStyle = '#e08a2a'; g.lineWidth = 2.6;
  g.beginPath();
  if (ped) { g.moveTo(x + 32, 48); g.lineTo(x + 30, 58); g.moveTo(x + 38, 48); g.lineTo(x + 40, 54); }
  else { g.moveTo(x + 32, 48); g.lineTo(x + 38, 54); g.moveTo(x + 38, 48); g.lineTo(x + 30, 58); }
  g.stroke();
  g.restore();
}
// 取像素做 256 色抖动 + 噪点
function ditheredGif(ctx, q, idx, x0, y0, w, h) {
  const buf = K.layer('s17-gifbuf', 120, 92, () => {});
  const bg = buf.getContext('2d');
  bg.save(); bg.setTransform(1, 0, 0, 1, 0, 0); bg.clearRect(0, 0, 120, 92);
  gifFrame(bg, q, idx);
  const img = bg.getImageData(0, 0, 120, 92);
  const d = img.data;
  // 量化到 4 级/通道 + Bayer 抖动 + 每帧固定种子噪点
  let seed = 1234 + idx * 7919;
  const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  for (let yy = 0; yy < 92; yy++) {
    for (let xx = 0; xx < 120; xx++) {
      const i = (yy * 120 + xx) * 4;
      const th = (BAYER[yy & 3][xx & 3] / 16 - 0.5) * 84 + (rnd() - 0.5) * 46;
      for (let c = 0; c < 3; c++) {
        let v = d[i + c] + th;
        v = Math.max(0, Math.min(255, Math.round(v / 85) * 85));
        d[i + c] = v;
      }
    }
  }
  bg.putImageData(img, 0, 0);
  ctx.save(); ctx.imageSmoothingEnabled = false;
  ctx.drawImage(buf, 0, 0, 120, 92, x0, y0, w, h);
  ctx.restore();
}

// ---------- 聊天窗口（含抖动偏移） ----------
function chatWindow(ctx, local, global, ox, oy) {
  const X = 56 + ox, Y = 44 + oy, Wd = 888, Ht = 668;
  const L = Q.text;
  // 窗口阴影
  ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(X + 10, Y + 10, Wd, Ht);
  // 窗体
  ctx.fillStyle = Q.win; ctx.fillRect(X, Y, Wd, Ht);
  ctx.strokeStyle = '#201c16'; ctx.lineWidth = 2; ctx.strokeRect(X + 1, Y + 1, Wd - 2, Ht - 2);
  ctx.strokeStyle = Q.winL; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X + 3, Y + Ht - 3); ctx.lineTo(X + 3, Y + 3); ctx.lineTo(X + Wd - 3, Y + 3); ctx.stroke();
  // 标题栏
  const tg = ctx.createLinearGradient(X, 0, X + Wd, 0);
  tg.addColorStop(0, Q.title1); tg.addColorStop(1, Q.title2);
  ctx.fillStyle = tg; ctx.fillRect(X + 4, Y + 4, Wd - 8, 30);
  // 小鸽头像 + 标题
  ctx.fillStyle = '#f0ecdc'; K.rr(ctx, X + 10, Y + 8, 22, 22, 3); ctx.fill();
  ctx.fillStyle = '#8fb6d8'; ctx.beginPath(); ctx.ellipse(X + 21, Y + 20, 7, 5.4, 0, 0, K.TAU); ctx.fill();
  ctx.fillStyle = '#f2a63a'; ctx.fillRect(X + 26, Y + 18, 5, 3);
  K.text(ctx, '小鸽通 2003 — 与「鹈鹕（本人）」的对话', X + 42, Y + 25, { size: 17, fam: K.F.hei, weight: 700, color: Q.titleT });
  // 三枚窗口按钮
  for (const [bi, ch, col] of [[0, '—', '#d4d0c8'], [1, '□', '#d4d0c8'], [2, '×', '#d35b4a']]) {
    const bx = X + Wd - 96 + bi * 30;
    ctx.fillStyle = col; ctx.fillRect(bx, Y + 9, 26, 22); ctx.strokeStyle = '#201c16'; ctx.lineWidth = 1.4; ctx.strokeRect(bx, Y + 9, 26, 22);
    K.text(ctx, ch, bx + 13, Y + 26, { size: 17, fam: K.F.hei, weight: 700, color: '#1a1a1a', align: 'center' });
  }
  // 菜单栏
  ctx.fillStyle = Q.win; ctx.fillRect(X + 4, Y + 34, Wd - 8, 24);
  ctx.strokeStyle = '#9c9890'; ctx.beginPath(); ctx.moveTo(X + 4, Y + 58.5); ctx.lineTo(X + Wd - 4, Y + 58.5); ctx.stroke();
  K.text(ctx, '对话(F)   查看(V)   发送(S)   工具(T)   帮助(H)', X + 16, Y + 51, { size: 14, fam: K.F.hei, weight: 500, color: '#222' });

  // 左栏（联系人列表）
  const LX = X + 6, LY = Y + 62, LW = 172, LH = Ht - 68;
  ctx.fillStyle = '#ffffff'; ctx.fillRect(LX, LY, LW, LH); ctx.strokeStyle = '#9c9890'; ctx.lineWidth = 1.4; ctx.strokeRect(LX, LY, LW, LH);
  ctx.fillStyle = '#1d4f91'; ctx.fillRect(LX + 2, LY + 2, LW - 4, 26);
  K.text(ctx, '联系人（3/12 在线）', LX + LW / 2, LY + 20, { size: 14, fam: K.F.hei, weight: 700, color: '#fff', align: 'center' });
  const contacts = [['鹈鹕（本人）', '在线', '#3fa34d'], ['同事·小王', '离开', '#c9a13a'], ['老同学·阿珍', '在线', '#3fa34d'], ['物业通知', '离线', '#9a9a9a'], ['画图小组', '在线', '#3fa34d']];
  contacts.forEach(([nm, st, col], i) => {
    const cy = LY + 42 + i * 44;
    if (i === 0) { ctx.fillStyle = '#dce9f6'; ctx.fillRect(LX + 3, cy - 6, LW - 6, 40); }
    // 头像方块（像素鸟）
    ctx.fillStyle = '#efe9d6'; ctx.fillRect(LX + 10, cy, 30, 30); ctx.strokeStyle = '#555'; ctx.lineWidth = 1.2; ctx.strokeRect(LX + 10, cy, 30, 30);
    ctx.fillStyle = '#8fb6d8'; ctx.fillRect(LX + 17, cy + 12, 14, 9); ctx.fillStyle = '#f2a63a'; ctx.fillRect(LX + 30, cy + 12, 7, 4);
    K.text(ctx, nm, LX + 48, cy + 14, { size: 15, fam: K.F.hei, weight: i === 0 ? 700 : 500, color: '#111' });
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(LX + 54, cy + 25, 4, 0, K.TAU); ctx.fill();
    K.text(ctx, st, LX + 63, cy + 30, { size: 12, fam: K.F.hei, weight: 500, color: '#555' });
  });

  // 右栏（消息区 + 输入框）
  const RX = X + 184, RY = Y + 62, RW = Wd - 190, RH = 470;
  ctx.fillStyle = '#ffffff'; ctx.fillRect(RX, RY, RW, RH); ctx.strokeStyle = '#9c9890'; ctx.lineWidth = 1.4; ctx.strokeRect(RX, RY, RW, RH);
  // 日期分割
  ctx.fillStyle = '#f2f0ea'; ctx.fillRect(RX + 2, RY + 2, RW - 4, 22);
  K.text(ctx, '2003-08-14  14:28', RX + RW / 2, RY + 18, { size: 12, fam: K.F.mono, color: '#666', align: 'center' });
  // 消息 1（对方）：文字
  const msgY = RY + 34;
  msgBox(ctx, RX + 20, msgY, 306, 56, false);
  K.text(ctx, '在吗？给你看个好东西 ↓', RX + 34, msgY + 24, { size: 17, fam: K.F.hei, weight: 500, color: L });
  K.text(ctx, '鹈鹕（本人）  14:29', RX + 24, msgY + 50, { size: 12, fam: K.F.hei, weight: 500, color: Q.grey });
  // 消息 2（对方）：动图（低帧率 + 抖动 + 加载完才出现）
  const gifIn = K.sstep(K.clamp((local - 0.75) / 0.25));
  if (gifIn > 0.02) {
    const GY = msgY + 70, GW = 272, GH = 220;
    ctx.save(); ctx.globalAlpha = gifIn;
    ctx.fillStyle = '#ffffff'; ctx.fillRect(RX + 20, GY, GW, GH + 30); ctx.strokeStyle = '#9aa3ac'; ctx.lineWidth = 1.6; ctx.strokeRect(RX + 20, GY, GW, GH + 30);
    K.text(ctx, '鹈鹕骑车.gif  (32 KB)', RX + 34, GY + 20, { size: 14, fam: K.F.hei, weight: 700, color: '#1d4f91' });
    // 动图：4 帧/秒（低帧率），带 256 色抖动
    const fIdx = Math.floor(global * 4) % 2;
    ditheredGif(ctx, global, fIdx, RX + 24, GY + 28, GW - 8, (GW - 8) * 92 / 120 | 0);
    // 图注
    K.text(ctx, '（对方发来一张动图，一抖一抖的）', RX + 24, GY + (GW - 8) * 92 / 120 + 42, { size: 12, fam: K.F.hei, weight: 500, color: Q.grey });
    ctx.restore();
    // 消息 3（对方）：文字
    const m3y = GY + (GW - 8) * 92 / 120 + 56;
    if (local > 1.5) {
      msgBox(ctx, RX + 20, m3y, 250, 44, false);
      K.text(ctx, '这图笑死我了哈哈哈哈', RX + 34, m3y + 28, { size: 17, fam: K.F.hei, weight: 500, color: L });
    }
    // 消息 4（我）：回一句
    if (local > 2.3) {
      const m4y = m3y + 54;
      const bw = 196;
      msgBox(ctx, RX + RW - bw - 20, m4y, bw, 44, true);
      K.text(ctx, '……这不就是我吗', RX + RW - bw - 6, m4y + 28, { size: 17, fam: K.F.hei, weight: 500, color: L });
      K.text(ctx, '我  14:31', RX + RW - 64, m4y + 58, { size: 12, fam: K.F.hei, weight: 500, color: Q.grey });
    }
  } else {
    // 加载中占位
    ctx.fillStyle = '#f4f2ec'; ctx.fillRect(RX + 20, msgY + 70, 272, 220); ctx.strokeStyle = '#bbb'; ctx.lineWidth = 1.4; ctx.strokeRect(RX + 20, msgY + 70, 272, 220);
    K.text(ctx, '对方发来一张图片，正在接收…', RX + 156, msgY + 190, { size: 15, fam: K.F.hei, weight: 500, color: '#666', align: 'center' });
  }
  // 顶部「对方正在输入…」（闪烁；2 小节后停）
  const typing = (local < 2.0) ? (Math.floor(local * 3) % 2 === 0 ? 3 : 2) : 0;
  if (typing) {
    ctx.fillStyle = '#fffbe0'; ctx.fillRect(RX + RW - 210, RY + 30, 196, 26);
    ctx.strokeStyle = '#d8c46a'; ctx.lineWidth = 1.2; ctx.strokeRect(RX + RW - 210, RY + 30, 196, 26);
    K.text(ctx, '对方正在输入' + '.'.repeat(typing), RX + RW - 200, RY + 47, { size: 14, fam: K.F.hei, weight: 500, color: '#7a5c00' });
  }
  // 输入框 + 工具栏 + 发送按钮
  const IY = RY + RH + 8, IH = Ht - (RH + 62 + 8) - 14;
  ctx.fillStyle = Q.win; ctx.fillRect(RX, IY, RW, 26);
  for (let k = 0; k < 8; k++) { ctx.fillStyle = '#c8c4b8'; ctx.fillRect(RX + 6 + k * 26, IY + 3, 22, 20); ctx.strokeStyle = '#8a867c'; ctx.lineWidth = 1; ctx.strokeRect(RX + 6 + k * 26, IY + 3, 22, 20);
    K.text(ctx, ['B', 'I', 'U', '字', '图', '脸', '音', '笑'][k], RX + 17 + k * 26, IY + 18, { size: 12, fam: K.F.hei, weight: 700, color: '#333', align: 'center' }); }
  ctx.fillStyle = '#ffffff'; ctx.fillRect(RX, IY + 28, RW - 84, IH - 34); ctx.strokeStyle = '#9c9890'; ctx.lineWidth = 1.4; ctx.strokeRect(RX, IY + 28, RW - 84, IH - 34);
  K.text(ctx, local > 2.2 ? '……这不就是我吗' : '哈哈', RX + 10, IY + 54, { size: 16, fam: K.F.hei, weight: 500, color: '#111' });
  // 发送按钮（按下态 2.2..2.5）
  const press = local > 2.2 && local < 2.5;
  ctx.fillStyle = press ? '#c2beb2' : '#e0dcd0'; ctx.fillRect(RX + RW - 78, IY + 28, 78, 34); ctx.strokeStyle = '#201c16'; ctx.lineWidth = 1.6; ctx.strokeRect(RX + RW - 78, IY + 28, 78, 34);
  K.text(ctx, '发送(S)', RX + RW - 39, IY + 51, { size: 15, fam: K.F.hei, weight: 700, color: '#111', align: 'center' });
  // 状态栏
  ctx.fillStyle = Q.win; ctx.fillRect(X + 4, Y + Ht - 26, Wd - 8, 22);
  for (const [i, label] of [[0, '表情'], [1, '传图'], [2, '截图']]) K.text(ctx, label, X + 24 + i * 60, Y + Ht - 10, { size: 13, fam: K.F.hei, weight: 500, color: '#333' });
  K.text(ctx, '连接状态：已连接（小鸽通 2003）', X + Wd - 20, Y + Ht - 10, { size: 13, fam: K.F.hei, weight: 500, color: '#333', align: 'right' });
}

function msgBox(ctx, x, y, w, h, me) {
  ctx.fillStyle = me ? Q.bubbleMe : Q.bubble; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = me ? '#6aa3d8' : '#9aa3ac'; ctx.lineWidth = 1.6; ctx.strokeRect(x, y, w, h);
  // 小尾巴
  ctx.fillStyle = me ? Q.bubbleMe : Q.bubble; ctx.beginPath();
  if (me) { ctx.moveTo(x + w - 8, y + h - 10); ctx.lineTo(x + w, y + h - 2); ctx.lineTo(x + w - 10, y + h - 16); }
  else { ctx.moveTo(x + 8, y + h - 10); ctx.lineTo(x - 6, y + h); ctx.lineTo(x + 8, y + h - 18); }
  ctx.closePath(); ctx.fill();
}

export function draw(ctx, local, global) {
  ctx.drawImage(base(), 0, 0);

  // —— 窗口抖动：强拍（local 2.0 / 3.0 / 4.0 / 5.0）各抖一次，衰减；逐帧只依赖 local ——
  let sx = 0, sy = 0;
  for (const bt of [2.0, 3.0, 4.0, 5.0]) {
    const d = local - bt;
    if (d >= 0 && d < 0.5) {
      const amp = 16 * Math.exp(-d * 7.5);
      sx += Math.sin(d * 62) * amp; sy += Math.cos(d * 55) * amp * 0.6;
    }
  }
  chatWindow(ctx, local, global, sx, sy);

  // 鼠标指针（移到发送按钮附近，抖动时不随窗口动）
  const mx = 760 + Math.min(0, -(local - 2.2)) * 0 + Math.max(0, 2.2 - local) * 40, my = 590 + Math.max(0, 2.2 - local) * 28;
  ctx.save(); ctx.translate(mx + sx, my + sy);
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#111'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 24); ctx.lineTo(7, 18); ctx.lineTo(12, 28); ctx.lineTo(16, 26); ctx.lineTo(11, 16); ctx.lineTo(19, 15); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();

  // 屏摄质感（轻微暗角 + 扫描）
  K.vignette(ctx, 1000, 1000, 0.16, '0,0,0');
}

export const roadTint = 'rgba(70,90,100,0.9)';
