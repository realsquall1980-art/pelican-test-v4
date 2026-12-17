// 19 竖屏短视频（2020s）：画面突然收窄成 9:16 竖屏，两侧黑边，虚构 App「闪拍」。
// 梗：点赞数在强拍跳涨 + 红心爆开；评论弹幕往上飘；底部进度条走完正好过画框。
import * as K from '../kit/index.js';
import { pose, drawSkel, TAU } from '../rig/pelican.js';

const W0 = 540, H0 = 960;          // 竖屏设计坐标
const CW = 1080 * 9 / 16;          // 607.5 屏幕宽
const BLACK = '#09090b';

function heartPath(ctx, x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.35);
  ctx.bezierCurveTo(x - s * 1.1, y - s * 0.35, x - s * 0.45, y - s * 1.0, x, y - s * 0.38);
  ctx.bezierCurveTo(x + s * 0.45, y - s * 1.0, x + s * 1.1, y - s * 0.35, x, y + s * 0.35);
  ctx.closePath();
}
function starPath(ctx, x, y, r) {
  ctx.beginPath();
  for (let k = 0; k < 10; k++) { const rr = k % 2 ? r * 0.45 : r; const a = -Math.PI / 2 + k * Math.PI / 5; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  ctx.closePath();
}
function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

// 竖屏画面（540×960 设计坐标）
function video(ctx, local, global) {
  // 天空
  const sky = ctx.createLinearGradient(0, 0, 0, 660);
  sky.addColorStop(0, '#ffbe72'); sky.addColorStop(0.45, '#ff886a'); sky.addColorStop(0.8, '#b04f8e'); sky.addColorStop(1, '#5e3488');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W0, H0);
  // 太阳 + 光晕
  const sun = ctx.createRadialGradient(350, 336, 10, 350, 336, 190);
  sun.addColorStop(0, 'rgba(255,244,196,0.95)'); sun.addColorStop(0.32, 'rgba(255,214,120,0.65)'); sun.addColorStop(1, 'rgba(255,170,90,0)');
  ctx.fillStyle = sun; ctx.fillRect(100, 100, 500, 500);
  ctx.fillStyle = '#fff1b8'; ctx.beginPath(); ctx.arc(350, 336, 82, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.arc(350, 336, 62, 0, TAU); ctx.fill();
  // 云（扁平圆块）
  ctx.fillStyle = 'rgba(255,232,206,0.55)';
  for (const [cx, cy, s] of [[100, 190, 1], [430, 150, 0.85], [228, 262, 0.7]]) {
    ctx.beginPath(); ctx.ellipse(cx, cy, 62 * s, 20 * s, 0, 0, TAU); ctx.ellipse(cx + 34 * s, cy - 12 * s, 40 * s, 18 * s, 0, 0, TAU); ctx.ellipse(cx - 30 * s, cy - 8 * s, 36 * s, 16 * s, 0, 0, TAU); ctx.fill();
  }
  // 两只飞鸟
  ctx.strokeStyle = 'rgba(60,30,60,0.7)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let k = 0; k < 2; k++) { const bx = 420 - k * 46 + Math.sin(local * 1.2 + k) * 6, by = 236 - k * 26 + Math.cos(local * 2 + k) * 4; ctx.beginPath(); ctx.moveTo(bx - 12, by); ctx.quadraticCurveTo(bx - 5, by - 7, bx, by); ctx.quadraticCurveTo(bx + 5, by - 7, bx + 12, by); ctx.stroke(); }
  // 远山两层
  ctx.fillStyle = '#a8488d'; ctx.beginPath(); ctx.moveTo(0, 600); ctx.quadraticCurveTo(90, 470, 190, 560); ctx.quadraticCurveTo(300, 450, 400, 560); ctx.quadraticCurveTo(480, 500, 540, 570); ctx.lineTo(540, 660); ctx.lineTo(0, 660); ctx.closePath(); ctx.fill();
  // 路
  ctx.fillStyle = '#3a2f45'; ctx.fillRect(0, 640, W0, H0 - 640);
  ctx.fillStyle = '#4a3d59'; ctx.fillRect(0, 640, W0, 16);
  // 道路虚线滚动
  ctx.fillStyle = '#ffe08a';
  const sp = 260, dash = 52, gap = 44, off = (local * sp) % (dash + gap);
  for (let x = -off; x < W0 + dash; x += dash + gap) ctx.fillRect(x, 838, dash, 9);
  // 骑手（扁平插画：粗描边 + 平涂）
  const by = 772 + Math.sin(local * 6.2) * 3;
  ctx.fillStyle = 'rgba(20,12,30,0.30)'; ctx.beginPath(); ctx.ellipse(260, 802, 168, 14, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.translate(256, by + 2); ctx.scale(0.88, 0.88); ctx.translate(-500, -700);
  drawSkel(ctx, global, { pose: pose(global), line: '#2a2140', lw: 1.25, fillBody: '#fff8ec', billColor: '#ff9a3c', pouch: '#ffb85c', tire: '#2a2140', tireW: 6.4, frame: '#3f4fa0', frameW: 5.4, spokeColor: '#2a2140', spokes: 8, eye: '#2a2140', legW: 6.4, bodyW: 5, neckW: 10 });
  ctx.restore();
  // 视频内嵌大字（短视频字幕风）
  K.text(ctx, '骑车上路 · 第 1 天', 28, 120, { size: 40, fam: K.F.hei, weight: 800, color: '#ffffff', shadow: { color: 'rgba(40,10,50,0.75)', dx: 2, dy: 3 } });
  K.text(ctx, '（鹈鹕版）', 30, 154, { size: 24, fam: K.F.hei, weight: 600, color: 'rgba(255,255,255,0.9)', shadow: { color: 'rgba(40,10,50,0.7)', dx: 1, dy: 2 } });
  // 贴纸角标
  ctx.save(); ctx.translate(452, 640); ctx.rotate(-0.1);
  ctx.fillStyle = '#ffe04a'; K.rr(ctx, -46, -22, 92, 44, 10); ctx.fill();
  ctx.strokeStyle = '#2a2140'; ctx.lineWidth = 3; K.rr(ctx, -46, -22, 92, 44, 10); ctx.stroke();
  K.text(ctx, 'Day 1', 0, 8, { size: 22, fam: K.F.hei, weight: 800, color: '#2a2140', align: 'center' });
  ctx.restore();
}

// App 界面层（540×960）
function ui(ctx, local) {
  // 顶部状态
  K.text(ctx, '12:30', 22, 34, { size: 15, fam: K.F.hei, weight: 600, color: '#fff' });
  ctx.fillStyle = '#fff';
  for (let k = 0; k < 4; k++) ctx.fillRect(446 + k * 6, 28 - k * 2.6, 4, 6 + k * 2.6);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6; K.rr(ctx, 472, 22, 26, 12, 3); ctx.stroke();
  ctx.fillRect(475, 25, 15, 6); ctx.fillRect(498, 26, 2.4, 4);
  // 顶栏 tab
  K.text(ctx, '关注', 178, 78, { size: 21, fam: K.F.hei, weight: 500, color: 'rgba(255,255,255,0.68)', align: 'center' });
  K.text(ctx, '推荐', 282, 78, { size: 22, fam: K.F.hei, weight: 800, color: '#ffffff', align: 'center' });
  ctx.fillStyle = '#fff'; K.rr(ctx, 262, 90, 40, 4, 2); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(494, 70, 8, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.moveTo(500, 76); ctx.lineTo(508, 84); ctx.stroke();

  // 右侧功能栏
  const X = 492;
  // 头像 + 关注徽章
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(X, 448, 25, 0, TAU); ctx.fill();
  ctx.fillStyle = '#ff9a3c'; ctx.beginPath(); ctx.ellipse(X, 452, 15, 11, -0.2, 0, TAU); ctx.fill();   // 鹈鹕脸（橙）
  ctx.fillStyle = '#fff8ec'; ctx.beginPath(); ctx.ellipse(X - 2, 447, 7, 5, -0.2, 0, TAU); ctx.fill();
  ctx.fillStyle = '#ff9a3c'; ctx.beginPath(); ctx.moveTo(X + 2, 448); ctx.lineTo(X + 24, 454); ctx.lineTo(X + 4, 459); ctx.closePath(); ctx.fill(); // 长喙
  ctx.fillStyle = '#2a2140'; ctx.beginPath(); ctx.arc(X - 6, 446, 2.1, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#ff2d55'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(X, 448, 27, 0, TAU); ctx.stroke();
  ctx.fillStyle = '#ff2d55'; ctx.beginPath(); ctx.arc(X, 480, 9, 0, TAU); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.fillRect(X - 4.5, 478.5, 9, 2); ctx.fillRect(X - 1, 475, 2, 9);

  // 点赞：强拍 2.0 跳涨（12406 → 23750）
  const jump = K.easeOut(K.clamp((local - 2.0) / 0.28, 0, 1));
  const likes = Math.round(12406 + jump * 11344);
  const pop = 1 + 0.45 * Math.sin(Math.PI * K.clamp((local - 2.0) / 0.34, 0, 1));
  ctx.save(); ctx.translate(X, 534); ctx.scale(pop, pop);
  heartPath(ctx, 0, 0, 20); ctx.fillStyle = jump > 0.02 ? '#ff2d55' : '#ffffff'; ctx.fill();
  ctx.restore();
  K.text(ctx, fmt(likes), X, 578, { size: 15, fam: K.F.hei, weight: 600, color: '#fff', align: 'center' });
  // 点赞爆开的小红心（2.0–2.8）
  if (local > 2.0 && local < 2.9) {
    const u = (local - 2.0) / 0.9;
    for (let k = 0; k < 7; k++) {
      const a = -Math.PI * (0.15 + k * 0.1) + (k % 2 ? 0.35 : -0.25);
      const d = 26 + u * (60 + k * 9);
      ctx.globalAlpha = (1 - u) * 0.95;
      heartPath(ctx, X + Math.cos(a) * d, 534 - 14 + Math.sin(a) * d, 7 + (k % 3) * 2.4); ctx.fillStyle = k % 2 ? '#ff2d55' : '#ff7aa2'; ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // 评论
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(X, 618, 19, 16, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(X - 12, 628); ctx.lineTo(X - 18, 642); ctx.lineTo(X - 2, 632); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1b1620'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(X - 9 + k * 9, 618, 2.2, 0, TAU); ctx.fill(); }
  K.text(ctx, '3,856', X, 664, { size: 15, fam: K.F.hei, weight: 600, color: '#fff', align: 'center' });
  // 收藏
  starPath(ctx, X, 706, 19); ctx.fillStyle = '#ffd84a'; ctx.fill();
  K.text(ctx, '1.9万', X, 742, { size: 15, fam: K.F.hei, weight: 600, color: '#fff', align: 'center' });
  // 转发
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 4.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(X - 16, 792); ctx.quadraticCurveTo(X - 16, 774, X + 2, 774); ctx.lineTo(X + 16, 774); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(X + 8, 764); ctx.lineTo(X + 19, 774); ctx.lineTo(X + 8, 784); ctx.stroke();
  K.text(ctx, '转发', X, 824, { size: 15, fam: K.F.hei, weight: 600, color: '#fff', align: 'center' });

  // 左下：作者 / 文案 / 音乐
  K.text(ctx, '@鹈鹕本人', 26, 812, { size: 23, fam: K.F.hei, weight: 800, color: '#fff', shadow: { color: 'rgba(0,0,0,0.5)', dx: 1, dy: 2 } });
  K.text(ctx, '今天也在骑车上班', 26, 842, { size: 19, fam: K.F.hei, weight: 500, color: '#fff', shadow: { color: 'rgba(0,0,0,0.5)', dx: 1, dy: 2 } });
  K.text(ctx, '♫ 原创配乐 · 鹈鹕骑车', 26, 868, { size: 16, fam: K.F.hei, weight: 500, color: 'rgba(255,255,255,0.88)' });

  // 弹幕：往上飘的评论（6 条，循环上升）
  const DM = [
    ['这鸟成精了', 56, 96, 0], ['第 3 次刷到', 300, 84, 190], ['骑得比我还稳', 160, 104, 420],
    ['哈哈哈哈', 402, 110, 120], ['车铃一响我哭了', 84, 88, 560], ['求 BGM 名', 250, 100, 700],
  ];
  ctx.font = '600 19px ' + K.F.hei; ctx.textAlign = 'left';
  for (const [txt, x0, spd, off] of DM) {
    const y = 852 - ((local * spd + off) % 760);
    const al = K.clamp(Math.min((852 - y) / 40, (y - 96) / 50)) * 0.92;
    if (al <= 0.02) continue;
    ctx.save(); ctx.globalAlpha = al;
    ctx.fillStyle = 'rgba(20,14,26,0.55)';
    const w = ctx.measureText(txt).width + 22;
    K.rr(ctx, x0 - 10, y - 22, w, 31, 15); ctx.fill();
    K.text(ctx, txt, x0, y, { size: 19, fam: K.F.hei, weight: 600, color: '#fff' });
    ctx.restore();
  }

  // 底部进度条（走完正好过画框）
  const prog = K.clamp(local / 6, 0, 1);
  ctx.fillStyle = 'rgba(255,255,255,0.32)'; ctx.fillRect(26, 906, 488, 3.4);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(26, 906, 488 * prog, 3.4);
  ctx.beginPath(); ctx.arc(26 + 488 * prog, 907.7, 6, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill();
  const sec = Math.min(6, Math.floor(local));
  K.text(ctx, `0:0${sec} / 0:06`, 514, 896, { size: 13, fam: K.F.mono, weight: 600, color: 'rgba(255,255,255,0.85)', align: 'right' });
}

export function takeover(ctx, local, global, env) {
  const { VW, VH } = env;
  // 两侧黑边
  ctx.fillStyle = BLACK; ctx.fillRect(0, 0, VW, VH);
  // 「画面突然收窄」：0.2s 内从全宽挤到 9:16
  const w = K.lerp(VW, CW, K.easeOut(K.clamp(local / 0.2, 0, 1)));
  const x0 = VW / 2 - w / 2;
  ctx.save();
  ctx.beginPath(); ctx.rect(x0, 0, w, VH); ctx.clip();
  ctx.translate(x0, 0); ctx.scale(w / W0, VH / H0);
  video(ctx, local, global);
  ui(ctx, local);
  ctx.restore();
  // 竖屏两侧细亮线
  ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fillRect(x0, 0, 1.5, VH); ctx.fillRect(x0 + w - 1.5, 0, 1.5, VH);
  // 边缘轻暗角
  const vg = ctx.createLinearGradient(x0, 0, x0 + 60, 0); vg.addColorStop(0, 'rgba(0,0,0,0.35)'); vg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = vg; ctx.fillRect(x0, 0, 60, VH);
  const vg2 = ctx.createLinearGradient(x0 + w - 60, 0, x0 + w, 0); vg2.addColorStop(0, 'rgba(0,0,0,0)'); vg2.addColorStop(1, 'rgba(0,0,0,0.35)');
  ctx.fillStyle = vg2; ctx.fillRect(x0 + w - 60, 0, 60, VH);
}
export const hideRig = true;
