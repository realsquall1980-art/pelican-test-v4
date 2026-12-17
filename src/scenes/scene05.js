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

// 巨嶂：平顶陡壁（超椭圆轮廓）+ 受光面留白 + 裂隙皴 + 山顶浓墨 + 点苔
function peak(ctx, cx, halfW, topY, baseY, seed, ink = 1, roughA = 1) {
  const prof = (x) => {
    const u = (x - cx) / halfW; if (Math.abs(u) >= 1) return baseY;
    const shape = Math.pow(1 - Math.pow(Math.abs(u), 3.4), 0.5);           // 平顶、陡壁
    const r1 = (K.noise2(x * 0.03 + seed, 2.1) - 0.5) * 26 + (K.noise2(x * 0.09 + seed * 2, 5.5) - 0.5) * 12
             + Math.sin(u * 11 + seed) * 5;
    return baseY - (baseY - topY) * shape + r1 * roughA * (0.25 + 0.75 * (1 - shape));
  };
  const tracePath = () => {
    ctx.beginPath(); ctx.moveTo(cx - halfW, baseY);
    for (let x = cx - halfW; x <= cx + halfW; x += 3) ctx.lineTo(x, prof(x));
    ctx.lineTo(cx + halfW, baseY); ctx.closePath();
  };
  tracePath();
  const g = ctx.createLinearGradient(0, topY, 0, baseY);
  g.addColorStop(0, `rgba(40,34,26,${0.9 * ink})`); g.addColorStop(0.12, `rgba(74,66,54,${0.68 * ink})`);
  g.addColorStop(0.42, `rgba(112,104,88,${0.36 * ink})`); g.addColorStop(0.6, `rgba(148,138,116,${0.12 * ink})`);
  g.addColorStop(0.7, 'rgba(160,150,128,0)'); g.addColorStop(1, 'rgba(160,150,128,0)');
  ctx.fillStyle = g; ctx.fill();
  // 右侧背光压暗
  const sh = ctx.createLinearGradient(cx - halfW, 0, cx + halfW, 0);
  sh.addColorStop(0, 'rgba(30,26,20,0)'); sh.addColorStop(0.55, 'rgba(30,26,20,0.01)'); sh.addColorStop(1, `rgba(30,26,20,${0.12 * ink})`);
  ctx.save(); ctx.beginPath(); ctx.rect(cx - halfW - 2, topY - 10, halfW * 2 + 4, (baseY - topY) * 0.6); ctx.clip(); ctx.fillStyle = sh; ctx.fill(); ctx.restore();

  ctx.save(); tracePath(); ctx.clip();
  const rnd = K.mulberry32(seed * 131 + 7);
  // 裂隙（竖向墨带）：从山顶往下，上粗下细
  const cr = Math.round(5 + halfW * 0.022);
  for (let c = 0; c < cr; c++) {
    const x0 = cx + (rnd() * 1.6 - 0.8) * halfW, y0 = prof(x0) + 6, L = (baseY - y0) * (0.22 + rnd() * 0.3);
    let x = x0, y = y0; const pts = [[x, y]];
    for (let k = 0; k < 9; k++) { x += (rnd() - 0.45) * 16; y += L / 9; pts.push([x, y]); }
    for (let k = 1; k < pts.length; k++) {
      ctx.strokeStyle = `rgba(26,22,16,${(0.1 + rnd() * 0.1) * ink})`; ctx.lineWidth = (12 - k * 0.7) * (0.6 + rnd() * 0.5);
      ctx.beginPath(); ctx.moveTo(pts[k - 1][0], pts[k - 1][1]); ctx.lineTo(pts[k][0], pts[k][1]); ctx.stroke();
    }
    // 裂隙两侧的短皴（顺裂隙擦下来）
    for (let k = 0; k < 46; k++) {
      const u = rnd(), idx = Math.min(8, Math.floor(u * 8)), f = u * 8 - idx;
      const bx = pts[idx][0] + (pts[idx + 1][0] - pts[idx][0]) * f + (rnd() - 0.5) * 34;
      const by = pts[idx][1] + (pts[idx + 1][1] - pts[idx][1]) * f;
      if (by > topY + (baseY - topY) * 0.68) continue;
      const len = 6 + rnd() * 14;
      ctx.strokeStyle = `rgba(20,16,12,${((0.14 + rnd() * 0.4) * ink).toFixed(3)})`; ctx.lineWidth = 0.9 + rnd() * 1.5;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + (rnd() - 0.5) * 3, by + len); ctx.stroke();
    }
  }
  // 山顶浓墨带（脊线下的密点短皴）
  for (let i = 0; i < Math.round(halfW * 5.5); i++) {
    const x = cx - halfW + rnd() * halfW * 2, yt = prof(x);
    const dy = Math.pow(rnd(), 2.3) * 70, ys = yt + 2 + dy;
    ctx.strokeStyle = `rgba(18,14,10,${((0.25 + rnd() * 0.5) * (1 - dy / 90) * ink).toFixed(3)})`; ctx.lineWidth = 1.2 + rnd() * 1.6;
    ctx.beginPath(); ctx.moveTo(x, ys); ctx.lineTo(x + (rnd() - 0.5) * 2, ys + 5 + rnd() * 9); ctx.stroke();
  }
  // 受光面：左下大片淡云气（把山"气眼"留出来）
  const wg = ctx.createRadialGradient(cx - halfW * 0.45, topY + (baseY - topY) * 0.62, 10, cx - halfW * 0.45, topY + (baseY - topY) * 0.62, halfW * 0.75);
  wg.addColorStop(0, `rgba(231,221,194,${0.5 * ink})`); wg.addColorStop(1, 'rgba(231,221,194,0)');
  ctx.fillStyle = wg; ctx.fillRect(cx - halfW, topY, halfW * 2, baseY - topY);
  ctx.restore();

  // 脊线浓墨勾 + 点苔
  ctx.strokeStyle = `rgba(20,16,11,${0.92 * ink})`; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let x = cx - halfW + 8; x <= cx + halfW - 8; x += 2.5) { const y = prof(x); x - (cx - halfW + 8) < 3 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
  ctx.stroke();
  for (let i = 0; i < Math.round(halfW * 1.1); i++) {
    const x = cx - halfW + rnd() * halfW * 2, y = prof(x) + 1 + rnd() * 18;
    ctx.fillStyle = `rgba(16,12,9,${(0.3 + rnd() * 0.55) * ink})`;
    ctx.beginPath(); ctx.ellipse(x, y, 1.3 + rnd() * 2.4, 1.0 + rnd() * 1.5, rnd() * 3, 0, TAU); ctx.fill();
  }
  return prof;
}

// 寒林：干 + 横枝 + 细点叶
function pine(ctx, x, yBase, h, seed, ink = 1) {
  const rnd = K.mulberry32(seed * 17 + 3);
  ctx.strokeStyle = `rgba(20,16,12,${0.94 * ink})`; ctx.lineWidth = Math.max(3.2, h * 0.072); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, yBase); ctx.quadraticCurveTo(x - h * 0.07, yBase - h * 0.5, x + h * 0.03, yBase - h); ctx.stroke();
  for (let b = 0; b < 5; b++) {
    const ty = yBase - h * (0.36 + b * 0.14), dir = b % 2 ? -1 : 1, bl = h * (0.36 - b * 0.05);
    ctx.lineWidth = Math.max(1.4, h * 0.024);
    ctx.beginPath(); ctx.moveTo(x, ty); ctx.quadraticCurveTo(x + dir * bl * 0.5, ty - h * 0.06, x + dir * bl, ty - h * 0.12); ctx.stroke();
    const cnt = Math.round(bl * 0.6);
    for (let k = 0; k < cnt; k++) {
      const u = 0.12 + rnd() * 0.92;
      const px = x + dir * bl * u + (rnd() - 0.5) * 9, py = ty - h * 0.12 * u * u - rnd() * h * 0.09;
      ctx.fillStyle = `rgba(18,14,10,${0.42 + rnd() * 0.5})`;
      ctx.beginPath(); ctx.ellipse(px, py, 1.2 + rnd() * 2.0, 0.8 + rnd() * 1.2, rnd() * 3, 0, TAU); ctx.fill();
    }
  }
  for (let k = 0; k < 60; k++) {
    const px = x + (rnd() - 0.5) * h * 0.3, py = yBase - h * (0.86 + rnd() * 0.16);
    ctx.fillStyle = `rgba(18,14,10,${0.42 + rnd() * 0.5})`;
    ctx.beginPath(); ctx.ellipse(px, py, 1.3 + rnd() * 2.1, 0.9 + rnd() * 1.3, rnd() * 3, 0, TAU); ctx.fill();
  }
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
  peak(ctx, 120, 190, 470, 700, 3, 0.4, 0.9);
  peak(ctx, 890, 200, 430, 700, 4, 0.42, 0.9);
  // 主峰 + 左肩副峰
  peak(ctx, 318, 150, 372, 730, 8, 0.62, 0.8);
  peak(ctx, 508, 262, 104, 742, 1, 1, 1);

  // 一线瀑布（主峰右腰）+ 水口烟雾
  const wfX = 652;
  ctx.save(); ctx.globalCompositeOperation = 'source-over';
  const fl = ctx.createLinearGradient(0, 392, 0, 620); fl.addColorStop(0, 'rgba(231,221,194,0.95)'); fl.addColorStop(0.8, 'rgba(231,221,194,0.8)'); fl.addColorStop(1, 'rgba(231,221,194,0)');
  ctx.fillStyle = fl; ctx.beginPath(); ctx.moveTo(wfX, 396); ctx.quadraticCurveTo(wfX + 6, 500, wfX - 3, 612); ctx.lineTo(wfX + 9, 612); ctx.quadraticCurveTo(wfX + 12, 500, wfX + 8, 396); ctx.closePath(); ctx.fill();
  // 落水白线（向下流动）
  for (let k = 0; k < 12; k++) {
    const u = ((local * 0.42 + k / 12) % 1), yy = 400 + u * 205, a = Math.sin(u * Math.PI) * 0.5;
    ctx.strokeStyle = `rgba(248,242,222,${a.toFixed(3)})`; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(wfX + 4, yy); ctx.lineTo(wfX + 4, yy + 14); ctx.stroke();
  }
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
  for (let k = 0; k < 18; k++) {                 // 远处杂树：几点小墨，不画树形
    const x = 262 + k * 41 + rnd3() * 16, h = 12 + rnd3() * 14;
    for (let d = 0; d < 4; d++) {
      ctx.fillStyle = `rgba(28,23,16,${(0.28 + rnd3() * 0.3).toFixed(2)})`;
      ctx.beginPath(); ctx.ellipse(x + (rnd3() - 0.5) * 11, pathY(x) - 2 - rnd3() * h, 2.6 + rnd3() * 2.6, 1.5 + rnd3() * 1.6, rnd3(), 0, TAU); ctx.fill();
    }
  }

  // 寒林松（近景左右两丛）
  pine(ctx, 96, 748, 176, 11); pine(ctx, 176, 748, 128, 12); pine(ctx, 246, 746, 96, 13);
  pine(ctx, 892, pathY(892) + 4, 132, 21); pine(ctx, 954, pathY(954) + 6, 104, 22);

  // 鹈鹕（微末一粒）：x 沿小路走，脚踩踏板一圈一拍不差
  const u = local / 6, rx = riderX(local), ry = pathY(rx) + 2;
  ctx.save();
  ctx.translate(rx, ry); ctx.scale(0.088, 0.088); ctx.translate(-500, -700);
  drawSkel(ctx, global, { line: '#231d15', lw: 0.62, fillBody: '#efe6cf', billColor: '#3a3226', pouch: '#8f7a52', spokes: 4 });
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
  for (let k = 0; k < 4; k++) K.text(ctx, '第五幅'[k], 812, 428 + k * 26, { size: 19, fam: K.F.kai, color: 'rgba(60,50,38,0.8)' });
  ctx.restore();

  // 画心内框线
  ctx.strokeStyle = 'rgba(60,46,28,0.7)'; ctx.lineWidth = 2.2; ctx.strokeRect(P.x - 1, P.y - 1, P.w + 2, P.h + 2);
}

// 推近看鹈鹕：1.7→3.0 s 推近，3.0–4.8 s 定住，4.8→5.65 s 拉回
export function zoom(local) {
  const w = K.window01(local, 1.7, 5.65, 0.34, 0.2);
  if (w <= 0.001) return null;
  const rx = riderX(local), ry = pathY(rx) - 14;
  return { z: 1 + 2.9 * K.easeInOut(w), fx: rx, fy: ry, w };
}
