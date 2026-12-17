// 实时预览页音频（Web Audio 实时合成，复用 score.js 的同一份总谱）。
// 为让实时线程跟得上，按「Intro / 每格 / Outro 两段」分块调度：每块一个独立输出总线（自带压缩+混响），
// 只排起音落在本块内的事件；块尾自然尾音延续，播完 3 s 后断线交给 GC。
// index.html 调用：__audioStart(t) 从 t 秒起播、__audioStop()、__audioTime() 返回当前片内时间（秒）。
import { TOTAL, BAR, INTRO_END, N, OUTRO_START } from '../beat/timeline.js';
import { scheduleFilm, buildVaporBuffer } from './score.js';

// 分块边界：Intro | 20 格 | Outro 前半 | Outro 后半
const BOUNDS = [0, INTRO_END];
for (let i = 0; i < N; i++) BOUNDS.push(INTRO_END + (i + 1) * 6);
BOUNDS.push(OUTRO_START + 6, TOTAL);   // 125, 131, 137

let ac = null, startCtxT = 0, vaporCache = null, vaporSr = 0, tick = null, nextChunk = 0, session = 0, busy = false;

async function getVapor(sr) {
  if (vaporCache && vaporSr === sr) return vaporCache;
  vaporCache = await buildVaporBuffer(sr); vaporSr = sr; return vaporCache;
}

function chunkIndexAt(t) { let k = 0; while (k < BOUNDS.length - 2 && t >= BOUNDS[k + 1] - 1e-6) k++; return k; }

async function scheduleChunks() {
  const my = session; if (!ac) return;
  const now = ac.currentTime - startCtxT;             // 当前片内时间
  while (nextChunk > 0 && nextChunk < BOUNDS.length && BOUNDS[nextChunk] < now + 3.2) {
    const w0 = Math.max(0, BOUNDS[nextChunk - 1]), w1 = Math.min(TOTAL, BOUNDS[nextChunk]);
    const when = startCtxT + w0;
    if (when + (w1 - w0) < ac.currentTime - 0.3) { nextChunk++; continue; }   // 已过期（页面被挂起过）
    const ctx = ac, out = ctx.createGain(); out.connect(ctx.destination);
    try { await scheduleFilm(ctx, out, { startAt: when, from: w0, to: w1, vapor: vaporCache }); }
    catch (e) { console.error('chunk schedule failed: ' + (e && e.message ? e.message : e)); }
    if (my !== session || !ac) { try { out.disconnect(); } catch (e) { /* ignore */ } return; }
    const cutMs = Math.max(0, (when + (w1 - w0) + 3.0 - ac.currentTime) * 1000);
    setTimeout(() => { try { out.disconnect(); } catch (e) { /* ignore */ } }, cutMs);
    nextChunk++;
  }
}

window.__audioStop = () => {
  session++;
  if (tick) { clearInterval(tick); tick = null; }
  if (ac) { try { ac.close(); } catch (e) { /* ignore */ } }
  ac = null; startCtxT = 0; nextChunk = 0;
};
window.__audioTime = () => (ac ? Math.min(TOTAL, Math.max(0, ac.currentTime - startCtxT)) : null);
window.__audioStart = async (t = 0) => {
  if (busy) return; busy = true;
  try {
    window.__audioStop();
    const AC = window.AudioContext || window.webkitAudioContext;
    const ctx = new AC({ sampleRate: 48000, latencyHint: 'playback' });
    await ctx.resume();
    const vapor = await getVapor(ctx.sampleRate);
    const when = ctx.currentTime + 0.10;
    ac = ctx; startCtxT = when - t; session++;
    nextChunk = chunkIndexAt(t);
    await scheduleChunks();
    if (ac === ctx) tick = setInterval(() => { scheduleChunks(); }, 250);
  } catch (e) {
    console.error('audio start failed: ' + (e && e.message ? e.message : e));
  } finally { busy = false; }
};
