// 主调度（v4 全新）：Intro / 20 格穿框长卷 / Outro。
// 三层：底层 base（2D：墙 + 画框面板 / Intro 纸底 / Outro）、中层 gl（p5 WEBGL + p5.brush 笔触）、顶层 fg（2D：路 + 骑手 + 标题卡 + 字幕）。
// 每帧只依赖 t：renderBack(ctx,t)、renderBrush(p,t)、renderFront(ctx,t)。14→15 等转场由场景 takeover 自己处理。
import { BEAT, BAR, INTRO_END, SCENE_DUR, SCENES_START, OUTRO_START, OUTRO_DUR, TOTAL, SCENES, N, segment } from './beat/timeline.js';
import * as K from './kit/index.js';
import { pose, drawSkel } from './rig/pelican.js';
import { getMod } from './scenes/index.js';
import * as TITLES from './titles.js';
import { CAPS } from './captions.js';
import { drawIntroBack, drawIntroFront, introBrush } from './intro.js';
import { drawOutro, outroScreenPos } from './outro.js';

export const VW = 1920, VH = 1080;
export const PANEL = 1000;
export const SCALE = VH / PANEL;          // 1000 → 1080
export const PITCH = PANEL + 520;         // 世界单位（= 面板单位）
const SLIDE = 0.45;                       // 换格滑入/滑出时长
const SLIDE_A = PITCH / 2;                // 交界连续：上格末 = 下格首
export const ROAD_Y = 830, ROAD_H = 250;
// 前景骑手已取消：每格画中的鹈鹕就是主角（避免同一帧出现两只鹈鹕）；脚踏相位全片连续。

// ---------- 相机 ----------
export function camX(i, local) {
  const C = i * PITCH + PANEL / 2;
  if (local < SLIDE) return C - SLIDE_A * (1 - K.easeOut(local / SLIDE));
  if (local > SCENE_DUR - SLIDE) return C + SLIDE_A * K.easeInOut((local - (SCENE_DUR - SLIDE)) / SLIDE);
  return C;
}
function camAt(t) {
  const seg = segment(t);
  let z = 1, w = 0, fx = VW / 2, fy = VH / 2;
  if (seg.kind === 'scene') {
    // 过框推近：峰值精确落在格边界（强拍）
    let d = seg.local; if (seg.index + 1 < N) d = Math.min(d, seg.local - SCENE_DUR);
    const bump = (x) => (x < -0.35 || x > 0.6) ? 0 : (x < 0 ? K.easeOut(1 + x / 0.35) : K.easeOut(1 - x / 0.6));
    z = 1 + 0.055 * bump(d);
    const mod = getMod(seg.index);
    if (mod.zoom) {
      const zz = mod.zoom(seg.local);
      if (zz && zz.z > 1.001) {
        w = K.clamp(zz.w ?? (zz.z - 1) / 3, 0, 1);
        const world = camX(seg.index, seg.local);
        const bx = (seg.index * PITCH + (zz.fx ?? 500) - world) * SCALE + VW / 2;
        const by = (zz.fy ?? 500) * SCALE;
        fx = K.lerp(VW / 2, bx, w); fy = K.lerp(VH / 2, by, w);
        z *= zz.z;
      }
    }
  }
  return { z, fx, fy, w };
}
const applyCam = (ctx, c) => { ctx.translate(VW / 2, VH / 2); ctx.scale(c.z, c.z); ctx.translate(-c.fx, -c.fy); };
function panelSX0(i, world) { return (i * PITCH - world) * SCALE + VW / 2; }
// 面板左缘在屏幕上的真实位置（含相机缩放/焦点）
function panelSX0At(i, t) {
  const seg = segment(t); const local = seg.kind === 'scene' ? seg.local : SCENE_DUR;
  const w = camAt(t); const raw = panelSX0(i, camX(i, local));
  return VW / 2 + w.z * (raw - w.fx);
}

// ---------- 面板 2D 缓存（LRU 16，1000×1000） ----------
const pcache = new Map();
function panelLayer(i, local) {
  const q = Math.round(local * 60), key = `${i}:${q}`;
  let c = pcache.get(key);
  if (c) { pcache.delete(key); pcache.set(key, c); return c; }
  c = document.createElement('canvas'); c.width = PANEL; c.height = PANEL;
  const g = c.getContext('2d');
  const L = q / 60;
  try { getMod(i).draw(g, L, SCENES_START + i * SCENE_DUR + L, { i, ...SCENES[i] }, { t: true }); }
  catch (e) { console.error('scene' + i + ' layer: ' + e.message); g.fillStyle = '#333'; g.fillRect(0, 0, PANEL, PANEL); g.fillStyle = '#fff'; g.font = '22px monospace'; g.fillText(String(e).slice(0, 60), 24, 60); }
  pcache.set(key, c);
  if (pcache.size > 16) pcache.delete(pcache.keys().next().value);
  return c;
}

// ---------- 底层 ----------
export function renderBack(ctx, t) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, VW, VH);
  const seg = segment(t);
  if (seg.kind === 'intro') { drawIntroBack(ctx, seg.local, t); ctx.restore(); return; }
  if (seg.kind === 'outro') { drawOutro(ctx, seg.local, { VW, VH }); ctx.restore(); return; }
  const mod = getMod(seg.index);
  if (mod.takeover) { mod.takeover(ctx, seg.local, t, { VW, VH }); ctx.restore(); return; }
  const cam = camAt(t), world = camX(seg.index, seg.local);
  applyCam(ctx, cam);
  drawWall(ctx);
  const half = (VW / 2) / SCALE * 2.2;
  const i0 = Math.max(0, Math.floor((world - half - PANEL) / PITCH));
  const i1 = Math.min(N - 1, Math.ceil((world + half) / PITCH));
  for (let i = i0; i <= i1; i++) {
    const sx0 = panelSX0(i, world), sw = PANEL * SCALE;
    const modN = getMod(i);
    if (modN.takeover && !modN.draw) continue;      // 整屏接管格（如 19 竖屏）不作为邻居画框出现
    const loc = K.clamp(t - (SCENES_START + i * SCENE_DUR), 0, SCENE_DUR - 1e-4);
    ctx.save(); ctx.beginPath(); ctx.rect(sx0, 0, sw, VH); ctx.clip();
    if (i === seg.index && cam.w > 0.015) {          // 特写时直接高分辨率重画（避免缓存放大发糊）
      ctx.translate(sx0, 0); ctx.scale(SCALE, SCALE);
      try { mod.draw(ctx, loc, t, { i, ...SCENES[i] }, { t: true }); } catch (e) { console.error('scene' + i + ': ' + e.message); }
    } else ctx.drawImage(panelLayer(i, loc), sx0, 0, sw, VH);
    ctx.restore();
    // 画框
    ctx.save();
    ctx.strokeStyle = '#2f2114'; ctx.lineWidth = 30; ctx.strokeRect(sx0 - 15, -15, sw + 30, VH + 60);
    const grad = ctx.createLinearGradient(sx0, 0, sx0 + sw, 0);
    grad.addColorStop(0, 'rgba(214,176,116,0.55)'); grad.addColorStop(0.5, 'rgba(240,214,160,0.75)'); grad.addColorStop(1, 'rgba(186,146,92,0.55)');
    ctx.strokeStyle = grad; ctx.lineWidth = 4; ctx.strokeRect(sx0 - 3, -3, sw + 6, VH + 6);
    ctx.fillStyle = 'rgba(0,0,0,0.34)'; ctx.fillRect(sx0 + sw + 10, 0, 22, VH);
    ctx.restore();
  }
  ctx.restore();
}
const wallTex = () => K.layer('wall', 64, 512, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#2b241d'); gr.addColorStop(0.55, '#221c16'); gr.addColorStop(1, '#171310');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  K.speckle(g, w, h, { seed: 5, n: 900, light: 0.05, dark: 0.08, size: 1.3 });
});
function drawWall(ctx) {
  ctx.save();
  const pat = ctx.createPattern(wallTex(), 'repeat');
  ctx.fillStyle = pat; ctx.fillRect(-3000, -1500, 9000, 4000);
  ctx.restore();
}

// ---------- 笔触层（p5 WEBGL + p5.brush） ----------
export function renderBrush(p, t) {
  if (typeof p.clear === 'function') p.clear();
  const seg = segment(t);
  try {
    if (seg.kind === 'intro') { introBrush(p, seg.local, t); return; }
    if (seg.kind !== 'scene') return;
    const mod = getMod(seg.index);
    if (!mod.brush) return;
    const cam = camAt(t), world = camX(seg.index, seg.local);
    const sx0 = panelSX0(seg.index, world);
    p.push();
    applyCam(p, cam);
    p.translate(sx0, 0); p.scale(SCALE);
    mod.brush(p, seg.local, t);
    p.pop();
  } catch (e) { /* 笔触失败不拖垮画面 */ }
}

// ---------- 顶层：路 + 骑手 + 标题卡 + 字幕 + 水印 ----------
export function renderFront(ctx, t) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, VW, VH);
  const seg = segment(t);
  if (seg.kind === 'intro') { drawIntroFront(ctx, seg.local); watermark(ctx); ctx.restore(); return; }
  if (seg.kind === 'outro') { watermark(ctx); ctx.restore(); return; }
  const mod = getMod(seg.index), cam = camAt(t);
  if (mod.takeover) {
    titleCard(ctx, seg.index, seg.local, t, 1);
    caption(ctx, seg.index);
    watermark(ctx); ctx.restore(); return;
  }
  const fgA = 1 - K.sstep(K.clamp(cam.w * 1.3));
  ctx.save(); applyCam(ctx, cam);
  drawRoad(ctx, t, seg.index, fgA);
  ctx.restore();
  titleCard(ctx, seg.index, seg.local, t, 1 - cam.w);
  caption(ctx, seg.index);
  watermark(ctx);
  ctx.restore();
}
function drawRoad(ctx, t, i, a) {
  if (a <= 0.01) return;
  ctx.save(); ctx.globalAlpha = a;
  const g = ctx.createLinearGradient(0, ROAD_Y, 0, ROAD_Y + ROAD_H);
  g.addColorStop(0, '#3a3027'); g.addColorStop(0.1, '#2a221c'); g.addColorStop(1, '#1a1512');
  ctx.fillStyle = g; ctx.fillRect(-2000, ROAD_Y, VW + 4000, ROAD_H + 200);
  const tint = getMod(i).roadTint;
  if (tint) { ctx.fillStyle = tint; ctx.globalAlpha = a * 0.28; ctx.fillRect(-2000, ROAD_Y, VW + 4000, ROAD_H + 200); ctx.globalAlpha = a; }
  ctx.fillStyle = 'rgba(255,240,210,0.12)'; ctx.fillRect(-2000, ROAD_Y, VW + 4000, 3);
  // 中心虚线：全片时间驱动滚动（面板不动时路在脚下走）
  ctx.fillStyle = 'rgba(236,214,168,0.5)';
  const dash = 96, gap = 76, y = ROAD_Y + 122, off = ((t * 300) % (dash + gap) + (dash + gap)) % (dash + gap);
  for (let x = -off - dash; x < VW + dash; x += dash + gap) ctx.fillRect(x, y, dash, 7);
  const rnd = K.mulberry32(17); ctx.fillStyle = 'rgba(255,255,255,0.045)';
  for (let k = 0; k < 240; k++) ctx.fillRect(rnd() * (VW + 400), ROAD_Y + 12 + rnd() * (ROAD_H - 16), 1.6, 1.6);
  ctx.restore();
}
function titleCard(ctx, i, local, t, a0) {
  const a = K.window01(local, 0.35, 2.55, 0.22, 0.26) * a0;
  if (a <= 0.004) return;
  const sx0 = getMod(i).takeover ? 20 : panelSX0At(i, t);
  TITLES.draw(ctx, i, local, sx0, PANEL * SCALE, a);
}
function caption(ctx, i) {
  const [zh, en] = CAPS[i] || ['', ''];
  ctx.save();
  const g = ctx.createLinearGradient(0, 0, VW * 0.85, 0);
  g.addColorStop(0, 'rgba(8,6,4,0.62)'); g.addColorStop(1, 'rgba(8,6,4,0)');
  ctx.fillStyle = g; ctx.fillRect(0, VH - 86, VW * 0.85, 86);
  K.text(ctx, zh, 54, VH - 40, { size: 33, fam: K.F.song, weight: 700, color: '#f4ecd8' });
  K.text(ctx, en, 55, VH - 14, { size: 17, fam: K.F.latin, color: 'rgba(228,214,186,0.82)' });
  ctx.restore();
}
export function watermark(ctx) {
  ctx.save();
  K.text(ctx, '自由之紫 roy', VW - 26, 40, { size: 22, fam: K.F.hei, weight: 600, color: 'rgba(255,248,232,0.55)', align: 'right', shadow: { color: 'rgba(0,0,0,0.45)', dx: 0, dy: 1 } });
  ctx.restore();
}

export { SCENES, TOTAL, SCENES_START, SCENE_DUR, OUTRO_START, segment };
