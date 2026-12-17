// 离线配乐渲染：OfflineAudioContext → 立体声 16-bit WAV（48 kHz）。实时预览页复用同一份 scheduleFilm()。
import { TOTAL } from '../beat/timeline.js';
import { scheduleFilm, buildVaporBuffer } from './score.js';

function writeStr(dv, o, s) { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); }

export async function renderFilmWav({ sr = 48000, gate = 0.891, gain = 1, from = 0, to = TOTAL, log = () => {} } = {}) {
  const t0 = performance.now();
  const frames = Math.round((to - from) * sr);
  const oc = new OfflineAudioContext(2, frames, sr);
  const vapor = await buildVaporBuffer(sr);
  log('vapor material ready ' + ((performance.now() - t0) | 0) + ' ms / ' + vapor.duration.toFixed(2) + ' s');
  await scheduleFilm(oc, oc.destination, { startAt: 0, from, vapor });
  log('graph built ' + ((performance.now() - t0) | 0) + ' ms');
  const buf = await oc.startRendering();
  log('rendered ' + ((performance.now() - t0) | 0) + ' ms');
  const L = buf.getChannelData(0), R = buf.getChannelData(1);
  let peakV = 0, sum = 0;
  for (let i = 0; i < frames; i++) { const a = Math.max(Math.abs(L[i]), Math.abs(R[i])); if (a > peakV) peakV = a; sum += L[i] * L[i] + R[i] * R[i]; }
  const g = peakV * gain > gate ? gate / peakV : gain;   // 总增益由调用方给；仅在超 −1 dBFS 门限时收敛
  const fi = Math.floor(sr * 0.008), fo = Math.floor(sr * 0.05);
  const wav = new Uint8Array(44 + frames * 4);
  const dv = new DataView(wav.buffer);
  writeStr(dv, 0, 'RIFF'); dv.setUint32(4, 36 + frames * 4, true); writeStr(dv, 8, 'WAVE'); writeStr(dv, 12, 'fmt ');
  dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 2, true); dv.setUint32(24, sr, true); dv.setUint32(28, sr * 4, true); dv.setUint16(32, 4, true); dv.setUint16(34, 16, true); writeStr(dv, 36, 'data'); dv.setUint32(40, frames * 4, true);
  let o = 44;
  for (let i = 0; i < frames; i++) {
    let f = 1; if (i < fi) f = i / fi; else if (i > frames - fo) f = (frames - i) / fo;
    let l = L[i] * g * f, r = R[i] * g * f; l = l > 1 ? 1 : l < -1 ? -1 : l; r = r > 1 ? 1 : r < -1 ? -1 : r;
    dv.setInt16(o, l < 0 ? l * 32768 : l * 32767, true); dv.setInt16(o + 2, r < 0 ? r * 32768 : r * 32767, true); o += 4;
  }
  const rmsDb = 10 * Math.log10(sum / (frames * 2) * g * g + 1e-12);
  return { wav, frames, sr, peakV, gain: g, rmsDb, ms: performance.now() - t0 };
}
