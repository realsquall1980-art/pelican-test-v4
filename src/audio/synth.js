// 《鹈鹕测试》v4 配乐 · 合成器原语（全部 Web Audio 程序合成，无任何外部音频素材）。
// 约定：所有函数只依赖传入的参数（随机用 mulberry32），可重复渲染逐位一致。
// 乐器签名统一：(ac, out, t, midi, durSec, opts) 或打击乐 (ac, out, t, opts)；ac 可为 OfflineAudioContext / AudioContext。
const TAU = Math.PI * 2;
export const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

function rng(seed) { let s = (seed >>> 0) || 1; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const _cache = new WeakMap();
function cache(ac, kind) { let m = _cache.get(ac); if (!m) { m = { n: {}, ir: {}, pw: {}, ks: {}, curve: {} }; _cache.set(ac, m); } return m[kind]; }

export function noise(ac, sec = 3, seed = 1) {
  const m = cache(ac, 'n'); const k = sec + '|' + seed; if (m[k]) return m[k];
  const b = ac.createBuffer(1, Math.floor(ac.sampleRate * sec), ac.sampleRate); const d = b.getChannelData(0); const r = rng(seed * 2654435761 + 7);
  for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1;
  m[k] = b; return b;
}
export function noiseSrc(ac, t, dur, { seed = 1, rate = 1 } = {}) {
  const s = ac.createBufferSource(); s.buffer = noise(ac, 3, seed); s.loop = rate !== 1 ? false : true; s.playbackRate.value = rate;
  s.start(t, ((seed * 0.371) % 1.5)); s.stop(t + Math.max(0.01, dur) + 0.05); return s;
}
export function fil(ac, type, f, q = 0.7, gain = 0) { const n = ac.createBiquadFilter(); n.type = type; n.frequency.value = Math.max(10, Math.min(ac.sampleRate / 2 - 100, f)); n.Q.value = q; n.gain.value = gain; return n; }
const _curves = new WeakMap();
function shaper(ac, drive = 3) {
  let m = _curves.get(ac); if (!m) { m = {}; _curves.set(ac, m); }
  const k = String(drive); let c = m[k]; if (!c) { c = new Float32Array(1025); const n = Math.tanh(drive); for (let i = 0; i < 1025; i++) c[i] = Math.tanh((i / 512 - 1) * drive) / n; m[k] = c; }
  const ws = ac.createWaveShaper(); ws.curve = c; ws.oversample = '2x'; return ws;
}
export function pulseWave(ac, duty = 0.5) {
  const m = cache(ac, 'pw'); const k = 'p' + duty; if (m[k]) return m[k];
  const N = 72, re = new Float32Array(N), im = new Float32Array(N);
  for (let n = 1; n < N; n++) { re[n] = 0; im[n] = (2 / (n * Math.PI)) * Math.sin(Math.PI * n * duty); }
  const w = ac.createPeriodicWave(re, im, { disableNormalization: false }); m[k] = w; return w;
}
// 混响脉冲响应（立体声，指数衰减噪声）
export function reverbIR(ac, dur = 2.4, decay = 3.0, tone = 0.35, seed = 11) {
  const m = cache(ac, 'ir'); const k = [dur, decay, tone].join('|'); if (m[k]) return m[k];
  const sr = ac.sampleRate, n = Math.floor(sr * dur); const b = ac.createBuffer(2, n, sr);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c); const r = rng(seed + c * 17); let lp = 0; let peak = 0;
    for (let i = 0; i < n; i++) { const x = r() * 2 - 1; lp += (x - lp) * tone; const e = Math.pow(1 - i / n, decay); const v = lp * e * (1 - Math.exp(-i / (sr * 0.006))); d[i] = v; if (Math.abs(v) > peak) peak = Math.abs(v); }
    if (peak > 0) for (let i = 0; i < n; i++) d[i] /= peak;
  }
  m[k] = b; return b;
}
// 通用音量包络 → 返回 {g, end}（g 已接到 out）
export function vca(ac, out, t, dur, { peak = 0.5, a = 0.005, d = 0.1, s = 0.85, r = 0.15 } = {}) {
  const g = ac.createGain(); const p = g.gain;
  p.setValueAtTime(0, Math.max(0, t));
  p.linearRampToValueAtTime(peak, t + a);
  if (dur > a + 0.015) { p.setTargetAtTime(peak * s, t + a, Math.max(0.004, d / 2.5)); }
  p.setTargetAtTime(0, t + Math.max(a, dur), Math.max(0.003, r / 3));
  g.connect(out);
  return { g, end: t + Math.max(a, dur) + r + 0.08 };
}

// ---------- 拨弦：Karplus-Strong 弦（琵琶 / 三味线 / 西塔琴 / 竖琴 / 古琴 / 班卓等共用） ----------
export function ks(ac, midi, { bright = 0.72, t60 = 1.1, pick = 0.18 } = {}) {
  const m = cache(ac, 'ks'); const key = [midi, bright, t60, pick].join('|'); if (m[key]) return m[key];
  const sr = ac.sampleRate, f = mtof(midi);
  const N = Math.max(3, Math.round(sr / f - 0.5)); const f0 = sr / (N + 1); const ratio = f / f0;
  const total = Math.min(2.8, t60 * 1.3 + 0.15); const len = Math.floor(sr * total);
  const b = ac.createBuffer(1, len, sr); const out = b.getChannelData(0);
  const r = rng(midi * 977 + 13); const ring = new Float32Array(N + 1); const exc = new Float32Array(N);
  let lp = 0, mean = 0;
  for (let i = 0; i < N; i++) { const x = r() * 2 - 1; lp += (x - lp) * 0.55; exc[i] = lp; mean += lp; }
  mean /= N;
  for (let i = 0; i < N; i++) ring[i] = exc[i] - mean;
  const pp = Math.max(1, Math.round(N * pick));
  for (let i = 0; i < N; i++) ring[i] = ring[i] - 0.6 * ring[(i + pp) % N];
  const bmix = 0.5 + 0.47 * bright; const decay = Math.pow(10, -3 / (f0 * t60));
  let peak = 0;
  for (let n = 0; n < len; n++) { const i = n % (N + 1); const a = ring[i], c = ring[(i + 1) % (N + 1)]; const y = decay * ((1 - bmix) * a + bmix * c); ring[i] = y; out[n] = y; const ay = y < 0 ? -y : y; if (ay > peak) peak = ay; }
  const gn = peak > 1e-6 ? 0.9 / peak : 1;
  for (let n = 0; n < len; n++) out[n] *= gn * (n > len - 400 ? (len - n) / 400 : 1);
  m[key] = { buf: b, ratio }; return m[key];
}
export function ksPlay(ac, out, t, midi, dur, { v = 0.5, bright = 0.72, t60 = 1.0, pick = 0.18, lp = 0, buzz = 0, body = 0, detune = 0 } = {}) {
  const k = ks(ac, midi, { bright, t60, pick });
  const s = ac.createBufferSource(); s.buffer = k.buf; s.playbackRate.value = k.ratio * Math.pow(2, detune / 1200);
  let last = s;
  if (body) { const f = fil(ac, 'peaking', body, 1.4, 7); last.connect(f); last = f; }
  if (buzz) { const w = shaper(ac, 2 + buzz * 6); last.connect(w); last = w; const hp = fil(ac, 'highpass', 180, 0.7); last.connect(hp); last = hp; }
  if (lp) { const f = fil(ac, 'lowpass', lp, 0.72); last.connect(f); last = f; }
  const g = ac.createGain(); g.gain.value = v; last.connect(g); g.connect(out);
  s.start(t); s.stop(t + dur + 1.2);
  if (buzz) { const n = noiseSrc(ac, t, 0.03, { seed: midi + 5 }); const bp = fil(ac, 'bandpass', 2600, 1.4); const ng = ac.createGain(); ng.gain.setValueAtTime(v * 0.18, t); ng.gain.setTargetAtTime(0, t + 0.002, 0.008); n.connect(bp); bp.connect(ng); ng.connect(out); }
  return g;
}

// ---------- 持续低音 / 泛音簇（tanpura、管风琴式底座、弦乐） ----------
export function drone(ac, out, t, dur, midi, { v = 0.3, bright = 1200, det = 6, a = 0.25, r = 0.5, saw = 0.6 } = {}) {
  const f = mtof(midi);
  const e = vca(ac, out, t, dur, { peak: v, a, s: 0.9, d: 0.5, r });
  const lp = fil(ac, 'lowpass', bright, 0.6); lp.connect(e.g);
  for (const [dg, tt, mix, w] of [[det, 0, saw, 'sawtooth'], [-det, 0.02, saw * 0.8, 'sawtooth'], [det + 2, 0.05, 0.5, 'triangle'], [0, 0, 0.6, 'sine']]) {
    const o = ac.createOscillator(); o.type = w; o.frequency.value = f; o.detune.value = dg; const og = ac.createGain(); og.gain.value = mix; o.connect(og); og.connect(lp); o.start(t + tt); o.stop(e.end);
  }
  return e;
}
export function bow(ac, out, t, midi, dur, { v = 0.4, bright = 1900, det = 8, vib = 7, vibHz = 5.3, a = 0.07, r = 0.18, saw = 0.85, detune = 0 } = {}) {
  const f = mtof(midi);
  const e = vca(ac, out, t, dur, { peak: v, a, s: 0.88, d: 0.4, r });
  const lp = fil(ac, 'lowpass', Math.min(7500, bright), 0.65); lp.connect(e.g);
  const lfo = ac.createOscillator(); lfo.frequency.value = vibHz; const lg = ac.createGain(); lg.gain.setValueAtTime(0, t); lg.gain.setTargetAtTime(vib, t + 0.12, 0.12); lfo.connect(lg); lfo.start(t); lfo.stop(e.end);
  for (const [cents, tt, type, mix] of [[det, 0, 'sawtooth', saw], [-det * 0.8, 0.015, 'sawtooth', saw * 0.85], [det * 0.4 + 3, 0.026, 'triangle', 1 - saw]]) {
    const o = ac.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = cents + detune;
    lg.connect(o.detune);
    const og = ac.createGain(); og.gain.value = mix * 0.5; o.connect(og); og.connect(lp);
    o.start(t + tt); o.stop(e.end);
  }
  return e;
}
export function strings(ac, out, t, midi, dur, o = {}) {
  const { v = 0.4, layer = 1 } = o;
  const r = bow(ac, out, t, midi, dur, { ...o, v: v * 0.7 });
  if (layer > 0) { bow(ac, out, t + 0.018, midi + 0.03, dur, { ...o, v: v * 0.45, detune: 5, bright: (o.bright || 1900) * 0.85 }); }
  return r;
}

// ---------- 吹管 ----------
export function flute(ac, out, t, midi, dur, { v = 0.45, kind = 'dizi' } = {}) {
  const f = mtof(midi);
  const KK = {
    dizi: { br: 0.2, vibC: 9, vibHz: 5.6, at: 0.035, lp: 5200, h2: 0.16, h3: 0.05, buzz: 2.4, scoop: 14, r: 0.1 },
    xiao: { br: 0.34, vibC: 13, vibHz: 4.4, at: 0.09, lp: 1500, h2: 0.06, h3: 0.02, buzz: 0, scoop: -22, r: 0.2 },
    ocarina: { br: 0.3, vibC: 8, vibHz: 4.8, at: 0.05, lp: 2400, h2: 0.1, buzz: 0, h3: 0.07, scoop: -40, r: 0.12 },
    bansuri: { br: 0.28, vibC: 10, vibHz: 5.0, at: 0.06, lp: 3200, h2: 0.1, h3: 0.03, buzz: 0.8, scoop: -12, r: 0.12 },
  }[kind];
  const e = vca(ac, out, t, dur, { peak: v, a: KK.at, s: 0.9, d: 0.15, r: KK.r });
  const lp = fil(ac, 'lowpass', KK.lp, 0.7); let last = lp;
  if (KK.buzz) { const ws = shaper(ac, KK.buzz); lp.connect(ws); last = ws; }
  last.connect(e.g);
  const lfo = ac.createOscillator(); lfo.frequency.value = KK.vibHz; const lg = ac.createGain(); lg.gain.setValueAtTime(0, t); lg.gain.setTargetAtTime(KK.vibC, t + KK.at + 0.08, 0.15); lfo.connect(lg); lfo.start(t); lfo.stop(e.end);
  const mk = (w, amp) => { const o = ac.createOscillator(); o.type = w; o.frequency.value = f; o.detune.setValueAtTime(KK.scoop, t); o.detune.linearRampToValueAtTime(0, t + KK.at + 0.09); lg.connect(o.detune); const og = ac.createGain(); og.gain.value = amp; o.connect(og); og.connect(lp); o.start(t); o.stop(e.end); };
  mk('sine', 1); if (KK.h2) mk('triangle', KK.h2); if (KK.h3) mk('sine', KK.h3);
  { const n = noiseSrc(ac, t, dur + KK.at + 0.25, { seed: midi + 31 }); const bp = fil(ac, 'bandpass', Math.min(9000, f * 2.1), 1.1); const ng = ac.createGain(); ng.gain.value = v * KK.br * 0.4; n.connect(bp); bp.connect(ng); ng.connect(e.g); }
  return e;
}
export function reed(ac, out, t, midi, dur, { v = 0.4, bright = 1700, vib = 8, vibHz = 5.4 } = {}) {
  const f = mtof(midi);
  const e = vca(ac, out, t, dur, { peak: v, a: 0.05, s: 0.9, d: 0.2, r: 0.12 });
  const lp = fil(ac, 'lowpass', bright, 1.1); lp.connect(e.g);
  const lfo = ac.createOscillator(); lfo.frequency.value = vibHz; const lg = ac.createGain(); lg.gain.setValueAtTime(0, t); lg.gain.setTargetAtTime(vib, t + 0.15, 0.15); lfo.connect(lg); lfo.start(t); lfo.stop(e.end);
  for (const [type, amp, det] of [['sawtooth', 0.6, 0], ['square', 0.18, 6], ['sine', 0.4, 0]]) {
    const o = ac.createOscillator(); o.type = type; o.frequency.value = f; o.detune.setValueAtTime(-15, t); o.detune.linearRampToValueAtTime(det, t + 0.08); lg.connect(o.detune);
    const og = ac.createGain(); og.gain.value = amp; o.connect(og); og.connect(lp); o.start(t); o.stop(e.end);
  }
  return e;
}
// 人声吟唱：锯齿 → 三共振峰（oh/ah）
export function chant(ac, out, t, midi, dur, { v = 0.4, vowel = 'oh', vib = 22, detune = 0, n = 2 } = {}) {
  const F = vowel === 'ah' ? [700, 1150, 2600] : vowel === 'oo' ? [320, 700, 2300] : [480, 850, 2450];
  const G = [1.0, 0.5, 0.22];
  const e = vca(ac, out, t, dur, { peak: v, a: 0.11, s: 0.92, d: 0.3, r: 0.2 });
  const mix = ac.createGain(); mix.gain.value = 1;
  for (let k = 0; k < 3; k++) { const bp = fil(ac, 'bandpass', F[k], k === 0 ? 3.2 : 5.5); const g = ac.createGain(); g.gain.value = G[k] * 1.6; mix.connect(bp); bp.connect(g); g.connect(e.g); }
  for (let i = 0; i < n; i++) {
    const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mtof(midi + detune / 100); o.detune.value = detune + (i ? 9 : -5);
    const lfo = ac.createOscillator(); lfo.frequency.value = 4.3 + i * 0.5 + (midi % 5) * 0.1; const lg = ac.createGain(); lg.gain.setValueAtTime(0, t); lg.gain.setTargetAtTime(vib, t + 0.25, 0.25); lfo.connect(lg); lg.connect(o.detune); lfo.start(t); lfo.stop(e.end);
    o.connect(mix); o.start(t); o.stop(e.end);
  }
  { const br = noiseSrc(ac, t, dur + 0.3, { seed: midi + 77 }); const bp = fil(ac, 'bandpass', 1600, 1.2); const g = ac.createGain(); g.gain.value = 0.03; br.connect(bp); bp.connect(g); g.connect(e.g); }
  return e;
}

// ---------- 键盘类 ----------
export function piano(ac, out, t, midi, dur, { v = 0.55, detune = 0, bright = 1, decay = 1 } = {}) {
  const f = mtof(midi);
  const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.004); g.connect(out);
  const base = Math.max(0.7, 2.4 * decay * Math.pow(220 / f, 0.35));
  const parts = [[1, 1, 1], [2.0, 0.44, 0.55], [3.005, 0.2, 0.36], [4.02, 0.1, 0.26], [5.03, 0.05, 0.2], [6.5, 0.025, 0.14]];
  for (const [ratio, amp, ts] of parts) {
    const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = f * ratio * (1 + 0.00035 * ratio); o.detune.value = detune;
    const og = ac.createGain(); og.gain.setValueAtTime(amp * Math.min(1.3, bright), t); og.gain.setTargetAtTime(0, t, base * ts / 2.6);
    o.connect(og); og.connect(g); o.start(t); o.stop(t + Math.max(dur, 0.1) + base * ts + 0.3);
  }
  { const n = noiseSrc(ac, t, 0.04, { seed: midi + 3 }); const bp = fil(ac, 'bandpass', Math.min(6000, f * 5), 0.9); const ng = ac.createGain(); ng.gain.setValueAtTime(v * 0.1 * bright, t); ng.gain.setTargetAtTime(0, t + 0.001, 0.006); n.connect(bp); bp.connect(ng); ng.connect(g); }
  g.gain.setTargetAtTime(0, t + Math.max(dur, 0.06), 0.11);
  return g;
}
export function organ(ac, out, t, midi, dur, { v = 0.45, sub = 1, bright = 1 } = {}) {
  const f = mtof(midi);
  const e = vca(ac, out, t, dur, { peak: v, a: 0.05, s: 0.93, d: 0.2, r: 0.13 });
  const bars = [[0.5, 0.5, 0.7], [1, 1, 1], [1.5, 0.45, 0.9], [2, 0.55, 1], [3, 0.26, 0.8], [4, 0.3, 0.7], [6, 0.14, 0.55], [8, 0.12, 0.45]];
  const lfo = ac.createOscillator(); lfo.frequency.value = 6.1; const lg = ac.createGain(); lg.gain.value = 3; lfo.connect(lg); lfo.start(t); lfo.stop(e.end);
  for (const [ratio, amp, br] of bars) {
    if (ratio === 0.5 && !sub) continue;
    const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = f * ratio; o.detune.value = ratio > 1 ? 3 : 0; lg.connect(o.detune);
    const og = ac.createGain(); og.gain.value = amp * 0.2 * (0.5 + 0.5 * bright) * (br); o.connect(og); og.connect(e.g); o.start(t); o.stop(e.end);
  }
  { const n = noiseSrc(ac, t, 0.07, { seed: midi }); const bp = fil(ac, 'bandpass', Math.min(7000, f * 4), 1.2); const ng = ac.createGain(); ng.gain.value = v * 0.16; n.connect(bp); bp.connect(ng); ng.connect(e.g); }
  return e;
}
export function bell(ac, out, t, midi, dur, { v = 0.45, kind = 'bronze', decay = 1 } = {}) {
  const P = {
    bronze: [[1, 1, 1], [2.01, 0.5, 0.7], [2.98, 0.28, 0.5], [4.12, 0.14, 0.35], [5.43, 0.08, 0.25]],
    chime: [[1, 1, 1], [2.76, 0.35, 0.6], [5.4, 0.14, 0.35]],
    gamelan: [[1, 1, 1], [2.41, 0.34, 0.55], [3.86, 0.16, 0.35], [5.2, 0.06, 0.22]],
    glock: [[1, 1, 1], [2.76, 0.2, 0.4], [5.4, 0.06, 0.2], [8.9, 0.02, 0.1]],
    celesta: [[1, 1, 1], [2, 0.18, 0.6], [4.0, 0.08, 0.35], [6.0, 0.03, 0.2]],
  }[kind];
  const f = mtof(midi);
  const g = ac.createGain(); g.gain.value = v; g.connect(out);
  const base = Math.max(0.22, decay * (kind === 'bronze' ? 1.7 : kind === 'gamelan' ? 1.05 : 0.85) * Math.pow(300 / f, 0.3));
  const paired = kind === 'gamelan' || kind === 'bronze';
  for (const [ratio, amp, ts] of P) {
    for (const [mm, ma] of (paired ? [[1, 1], [1.0045, 0.55]] : [[1, 1]])) {
      const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = f * ratio * mm * (1 + 0.0015 * ratio);
      const og = ac.createGain(); og.gain.setValueAtTime(amp * ma * 0.5, t); og.gain.setTargetAtTime(0, t, base * ts / 3.0);
      o.connect(og); og.connect(g); o.start(t); o.stop(t + base * ts * 1.5 + 0.15);
    }
  }
  { const n = noiseSrc(ac, t, 0.04, { seed: midi + 11 }); const bp = fil(ac, 'bandpass', Math.min(8000, f * 2.2), 1.5); const ng = ac.createGain(); ng.gain.setValueAtTime(v * ((kind === 'glock' || kind === 'celesta') ? 0.03 : 0.12), t); ng.gain.setTargetAtTime(0, t + 0.001, 0.011); n.connect(bp); bp.connect(ng); ng.connect(g); }
  if (dur) { g.gain.setValueAtTime(v, t + Math.max(0.03, dur)); g.gain.setTargetAtTime(0, t + Math.max(0.03, dur), 0.06); }
  return g;
}
export function bikeBell(ac, out, t, { v = 0.32, f = 2260, strikes = 2, gap = 0.115, ring = 1.1 } = {}) {
  for (let k = 0; k < strikes; k++) {
    const tt = t + k * gap; const g = ac.createGain(); g.gain.value = v * (k ? 0.82 : 1); g.connect(out);
    for (const [ratio, amp, ts] of [[1, 1, 0.55], [2.32, 0.4, 0.32], [3.9, 0.14, 0.2], [5.6, 0.06, 0.12]]) {
      const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = f * ratio; const og = ac.createGain(); og.gain.setValueAtTime(amp * 0.5, tt); og.gain.setTargetAtTime(0, tt, ring * ts / 3); o.connect(og); og.connect(g); o.start(tt); o.stop(tt + ring * ts * 1.6 + 0.05);
    }
    const n = noiseSrc(ac, tt, 0.03, { seed: 5 }); const bp = fil(ac, 'bandpass', f * 1.5, 2); const ng = ac.createGain(); ng.gain.setValueAtTime(v * 0.12, tt); ng.gain.setTargetAtTime(0, tt + 0.001, 0.008); n.connect(bp); bp.connect(ng); ng.connect(g);
  }
}

// ---------- 打击乐 ----------
export function kick(ac, out, t, { v = 0.8, f0 = 120, f1 = 44, dur = 0.3 } = {}) {
  const o = ac.createOscillator(); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + Math.min(0.13, dur * 0.5));
  const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.003); g.gain.setTargetAtTime(0.0001, t + 0.02, dur / 4);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.2);
  { const n = noiseSrc(ac, t, 0.02, { seed: 2 }); const hp = fil(ac, 'highpass', 1500, 0.7); const ng = ac.createGain(); ng.gain.setValueAtTime(v * 0.22, t); ng.gain.setTargetAtTime(0, t + 0.001, 0.004); n.connect(hp); hp.connect(ng); ng.connect(out); }
}
export function drum(ac, out, t, { v = 0.6, f0 = 180, f1 = 110, dur = 0.25, tone = 0.6, noise = 0.5, nlp = 2200, nbp = 0, tau = 0, glide = 0.12, ntau = 0 } = {}) {
  if (tone > 0) {
    const o = ac.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + Math.min(dur * 0.8, glide));
    const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * tone, t + 0.004); g.gain.setTargetAtTime(0.0001, t + 0.012, (tau || dur) / 3.4);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.3);
  }
  if (noise > 0) {
    const n = noiseSrc(ac, t, 0.3, { seed: Math.round(f0) + 13 }); const f = nbp ? fil(ac, 'bandpass', nbp, 1.2) : fil(ac, 'lowpass', nlp, 0.8);
    const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * noise, t + 0.002); g.gain.setTargetAtTime(0.0001, t + 0.004, (ntau || tau || dur) / 4.5);
    n.connect(f); f.connect(g); g.connect(out);
  }
}
export function hat(ac, out, t, { v = 0.2, open = 0, f = 7800, dur = 0.05 } = {}) {
  const n = noiseSrc(ac, t, open ? 0.4 : 0.12, { seed: 9 }); const hp = fil(ac, 'highpass', f, 0.9); const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.002); g.gain.setTargetAtTime(0.0001, t + 0.004, open ? dur : 0.012);
  n.connect(hp); hp.connect(g); g.connect(out);
}
export function shaker(ac, out, t, { v = 0.14, f = 5200, dur = 0.07 } = {}) {
  const n = noiseSrc(ac, t, 0.2, { seed: 21 }); const bp = fil(ac, 'bandpass', f, 1.1); const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + dur * 0.35); g.gain.setTargetAtTime(0.0001, t + dur * 0.5, dur / 3.5);
  n.connect(bp); bp.connect(g); g.connect(out);
}
export function clap(ac, out, t, { v = 0.4, f = 1300, spread = 0.012 } = {}) {
  for (let k = 0; k < 3; k++) {
    const tt = t + k * spread; const n = noiseSrc(ac, tt, 0.16, { seed: 31 + k }); const bp = fil(ac, 'bandpass', f + k * 180, 1.3); const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, tt); g.gain.linearRampToValueAtTime(v * (k === 2 ? 1 : 0.75), tt + 0.002); g.gain.setTargetAtTime(0.0001, tt + 0.003, k === 2 ? 0.035 : 0.009);
    n.connect(bp); bp.connect(g); g.connect(out);
  }
}
export function clapper(ac, out, t, { v = 0.3, f = 1250, ring = 0.03 } = {}) {
  for (const [ratio, amp] of [[1, 1], [1.47, 0.5]]) {
    const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = f * ratio; const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * amp * 0.5, t + 0.0015); g.gain.setTargetAtTime(0.0001, t + 0.003, ring); o.connect(g); g.connect(out); o.start(t); o.stop(t + ring * 8 + 0.05);
  }
  const n = noiseSrc(ac, t, 0.03, { seed: 41 }); const bp = fil(ac, 'bandpass', f * 2.4, 1.5); const g = ac.createGain(); g.gain.setValueAtTime(v * 0.4, t); g.gain.setTargetAtTime(0, t + 0.001, 0.005); n.connect(bp); bp.connect(g); g.connect(out);
}
export function chainTick(ac, out, t, { v = 0.08, f = 5200 } = {}) {
  const n = noiseSrc(ac, t, 0.05, { seed: 51 }); const bp = fil(ac, 'bandpass', f, 5.5); const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.001); g.gain.setTargetAtTime(0.0001, t + 0.002, 0.008); n.connect(bp); bp.connect(g); g.connect(out);
  const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = f * 0.63; const og = ac.createGain(); og.gain.setValueAtTime(0.0001, t); og.gain.linearRampToValueAtTime(v * 0.35, t + 0.001); og.gain.setTargetAtTime(0.0001, t + 0.002, 0.012); o.connect(og); og.connect(out); o.start(t); o.stop(t + 0.12);
}
export function rattle(ac, out, t, { v = 0.16, dur = 0.12, f = 6200 } = {}) {
  const n = noiseSrc(ac, t, dur + 0.1, { seed: 61 }); const bp = fil(ac, 'bandpass', f, 0.9); const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + dur * 0.4); g.gain.setTargetAtTime(0.0001, t + dur * 0.55, dur / 4);
  n.connect(bp); bp.connect(g); g.connect(out);
}
export function gong(ac, out, t, { v = 0.5, f = 70, dur = 5.5, bright = 1 } = {}) {
  const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.03); g.connect(out);
  const P = [[1, 1, 1], [1.52, 0.55, 0.8], [2.05, 0.45, 0.65], [2.9, 0.3, 0.5], [3.7, 0.2, 0.4], [5.1, 0.12, 0.3], [6.9, 0.07, 0.22]];
  for (const [ratio, amp, ts] of P) for (const [mm, ma] of [[1, 1], [1.003, 0.6]]) {
    const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = f * ratio * mm; const og = ac.createGain(); og.gain.setValueAtTime(amp * ma * 0.35 * bright, t); og.gain.setTargetAtTime(0.0001, t, dur * ts / 4.2); o.connect(og); og.connect(g); o.start(t); o.stop(t + dur * ts + 0.3);
  }
  { const n = noiseSrc(ac, t, dur * 0.4, { seed: 71 }); const bp = fil(ac, 'bandpass', f * 9, 0.8); const ng = ac.createGain(); ng.gain.setValueAtTime(v * 0.25, t); ng.gain.setTargetAtTime(0, t + 0.01, dur * 0.08); n.connect(bp); bp.connect(ng); ng.connect(g); }
  g.gain.setTargetAtTime(0.0001, t + dur, dur * 0.12);
  return g;
}
export function luogu(ac, out, t, { v = 0.3, f = 560, dur = 0.5 } = {}) {
  // 小锣：击后音高上滑
  const o = ac.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.22, t + 0.12);
  const o2 = ac.createOscillator(); o2.type = 'sine'; o2.frequency.setValueAtTime(f * 2.03, t); o2.frequency.exponentialRampToValueAtTime(f * 2.36, t + 0.1);
  const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.003); g.gain.setTargetAtTime(0.0001, t + 0.01, dur / 3.4);
  const g2 = ac.createGain(); g2.gain.value = 0.35; o.connect(g); o2.connect(g2); g2.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.2); o2.start(t); o2.stop(t + dur + 0.2);
  { const n = noiseSrc(ac, t, 0.12, { seed: 81 }); const bp = fil(ac, 'bandpass', f * 3.1, 2.2); const ng = ac.createGain(); ng.gain.setValueAtTime(v * 0.55, t); ng.gain.setTargetAtTime(0, t + 0.002, 0.02); n.connect(bp); bp.connect(ng); ng.connect(out); }
}
export function cymbal(ac, out, t, { v = 0.25, dur = 1.4, f = 5200 } = {}) {
  const n = noiseSrc(ac, t, dur + 0.2, { seed: 91 }); const hp = fil(ac, 'highpass', f, 0.7); const bp = fil(ac, 'peaking', f * 1.6, 1.2, 6); const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.004); g.gain.setTargetAtTime(0.0001, t + 0.02, dur / 3.2);
  n.connect(hp); hp.connect(bp); bp.connect(g); g.connect(out);
}
export function shutter(ac, out, t, { v = 0.3 } = {}) {
  for (const [dt, f, amp] of [[0, 2100, 1], [0.045, 3300, 0.7]]) {
    const n = noiseSrc(ac, t + dt, 0.05, { seed: 101 }); const bp = fil(ac, 'bandpass', f, 1.6); const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t + dt); g.gain.linearRampToValueAtTime(v * amp, t + dt + 0.0015); g.gain.setTargetAtTime(0.0001, t + dt + 0.006, 0.007); n.connect(bp); bp.connect(g); g.connect(out);
    const o = ac.createOscillator(); o.type = 'square'; o.frequency.value = f * 0.5; const og = ac.createGain(); og.gain.setValueAtTime(v * amp * 0.12, t + dt); og.gain.setTargetAtTime(0, t + dt + 0.004, 0.006); o.connect(og); og.connect(out); o.start(t + dt); o.stop(t + dt + 0.06);
  }
}

// ---------- 示波器 / 电子 ----------
export function beep(ac, out, t, midi, dur, { v = 0.28, harm = 0.18, warble = 0 } = {}) {
  const f = mtof(midi);
  const e = vca(ac, out, t, dur, { peak: v, a: 0.005, s: 0.92, d: 0.05, r: 0.03 });
  const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = f; o.connect(e.g);
  const o2 = ac.createOscillator(); o2.type = 'sine'; o2.frequency.value = f * 2; const g2 = ac.createGain(); g2.gain.value = harm; o2.connect(g2); g2.connect(e.g);
  const o3 = ac.createOscillator(); o3.type = 'sine'; o3.frequency.value = f * 3; const g3 = ac.createGain(); g3.gain.value = harm * 0.4; o3.connect(g3); g3.connect(e.g);
  if (warble) { const l = ac.createOscillator(); l.frequency.value = warble; const lg = ac.createGain(); lg.gain.value = 35; l.connect(lg); lg.connect(o.detune); lg.connect(o2.detune); l.start(t); l.stop(e.end); }
  for (const x of [o, o2, o3]) { x.start(t); x.stop(e.end); }
  return e;
}
export function hum(ac, out, t, dur, { v = 0.09 } = {}) {
  const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.08); g.gain.setValueAtTime(v, t + Math.max(0.1, dur - 0.1)); g.gain.setTargetAtTime(0.0001, t + Math.max(0.1, dur), 0.04); g.connect(out);
  for (const [f, amp] of [[60, 1], [120, 0.5], [180, 0.28], [240, 0.14], [300, 0.08], [420, 0.03]]) { const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = f; const og = ac.createGain(); og.gain.value = amp * 0.5; o.connect(og); og.connect(g); o.start(t); o.stop(t + dur + 0.2); }
  const n = noiseSrc(ac, t, dur + 0.2, { seed: 111 }); const lp = fil(ac, 'lowpass', 900, 0.7); const ng = ac.createGain(); ng.gain.value = 0.02; n.connect(lp); lp.connect(ng); ng.connect(g);
  const l = ac.createOscillator(); l.frequency.value = 0.7; const lg = ac.createGain(); lg.gain.value = 0.2; l.connect(lg); lg.connect(g.gain); l.start(t); l.stop(t + dur + 0.2);
}
export function sweep(ac, out, t, dur, f0, f1, { v = 0.3, type = 'sine', q = 0, vib = 0, vibHz = 0, curve = 'exp' } = {}) {
  const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t);
  if (curve === 'exp') o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  else { const N = 32; for (let i = 1; i <= N; i++) { const u = i / N; const f = f0 * Math.pow(f1 / f0, u) * (vib ? 1 + vib * Math.sin(u * Math.PI * 2 * vibHz * dur) : 1); o.frequency.linearRampToValueAtTime(Math.max(20, f), t + dur * u); } }
  const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.03); g.gain.setValueAtTime(v, t + dur * 0.85); g.gain.setTargetAtTime(0.0001, t + dur * 0.9, 0.04);
  if (q) { const f = fil(ac, 'bandpass', Math.max(40, (f0 + f1) / 2), q); o.connect(f); f.connect(g); } else o.connect(g);
  g.connect(out); o.start(t); o.stop(t + dur + 0.3); return g;
}

// ---------- 芯片音乐（8-bit） ----------
export function chip(ac, out, t, midi, dur, { v = 0.22, duty = 0.25, type = 'pulse', vib = 0 } = {}) {
  const f = mtof(midi);
  const o = ac.createOscillator();
  if (type === 'pulse') o.setPeriodicWave(pulseWave(ac, duty)); else o.type = type;
  o.frequency.setValueAtTime(f, t);
  const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.004);
  g.gain.setValueAtTime(v * 0.85, t + Math.max(0.01, dur - 0.02)); g.gain.linearRampToValueAtTime(0, t + dur + 0.01);
  if (vib) { const l = ac.createOscillator(); l.frequency.value = 6; const lg = ac.createGain(); lg.gain.value = vib; l.connect(lg); lg.connect(o.detune); l.start(t); l.stop(t + dur + 0.05); }
  o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.06);
  return g;
}
export function chipNoise(ac, out, t, dur, { v = 0.14, rate = 1, seed = 7 } = {}) {
  const s = ac.createBufferSource(); s.buffer = noise(ac, 1, seed); s.loop = true; s.playbackRate.value = rate;
  const bp = fil(ac, 'bandpass', 3200 * rate, 0.8);
  const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.002); g.gain.linearRampToValueAtTime(0, t + dur);
  s.connect(bp); bp.connect(g); g.connect(out); s.start(t); s.stop(t + dur + 0.02); return g;
}

// ---------- 2000s 手机 MIDI 铃声 ----------
export function fmBell(ac, out, t, midi, dur, { v = 0.3, ratio = 3.5, idx = 1.4, decay = 0.55 } = {}) {
  const f = mtof(midi);
  const c = ac.createOscillator(); c.type = 'sine'; c.frequency.value = f;
  const m = ac.createOscillator(); m.type = 'sine'; m.frequency.value = f * ratio;
  const mg = ac.createGain(); mg.gain.setValueAtTime(f * idx, t); mg.gain.setTargetAtTime(f * idx * 0.12, t + 0.004, decay / 3.5);
  m.connect(mg); mg.connect(c.frequency);
  const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.003); g.gain.setTargetAtTime(0, t + 0.006, decay / 2.6); g.gain.setTargetAtTime(0, t + Math.max(0.03, dur), 0.04);
  c.connect(g); g.connect(out); c.start(t); m.start(t); c.stop(t + dur + 0.4); m.stop(t + dur + 0.4);
  return g;
}
export function notif(ac, out, t, { v = 0.22, f1 = 988, f2 = 1319, gap = 0.075, dur = 0.09 } = {}) {
  for (const [dt, f] of [[0, f1], [gap, f2]]) {
    const o = ac.createOscillator(); o.type = 'triangle'; o.frequency.value = f; const o2 = ac.createOscillator(); o2.type = 'sine'; o2.frequency.value = f * 2;
    const g = ac.createGain(); g.gain.setValueAtTime(0, t + dt); g.gain.linearRampToValueAtTime(v, t + dt + 0.004); g.gain.setTargetAtTime(0, t + dt + dur * 0.6, dur / 5);
    const g2 = ac.createGain(); g2.gain.value = 0.25; o.connect(g); o2.connect(g2); g2.connect(g); g.connect(out); o.start(t + dt); o2.start(t + dt); o.stop(t + dt + dur + 0.2); o2.stop(t + dt + dur + 0.2);
  }
}
export function tick(ac, out, t, { v = 0.07, f = 2600 } = {}) {
  const n = noiseSrc(ac, t, 0.02, { seed: 131 }); const bp = fil(ac, 'bandpass', f, 3); const g = ac.createGain(); g.gain.setValueAtTime(v, t); g.gain.setTargetAtTime(0, t + 0.001, 0.004); n.connect(bp); bp.connect(g); g.connect(out);
}

// ---------- 流行 / 蒸汽波素材 ----------
export function epFM(ac, out, t, midi, dur, { v = 0.22, ratio = 1, idx = 1.4, tine = 14, decay = 1.1 } = {}) {
  const f = mtof(midi);
  const c = ac.createOscillator(); c.type = 'sine'; c.frequency.value = f;
  const m = ac.createOscillator(); m.type = 'sine'; m.frequency.value = f * ratio; const mg = ac.createGain(); mg.gain.setValueAtTime(f * idx, t); mg.gain.setTargetAtTime(f * idx * 0.25, t + 0.01, decay / 3); m.connect(mg); mg.connect(c.frequency);
  const m2 = ac.createOscillator(); m2.type = 'sine'; m2.frequency.value = f * tine; const mg2 = ac.createGain(); mg2.gain.setValueAtTime(f * 0.5, t); mg2.gain.setTargetAtTime(0, t + 0.002, 0.03); m2.connect(mg2); mg2.connect(c.frequency);
  const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.006); g.gain.setTargetAtTime(v * 0.55, t + 0.02, decay / 2.2);
  g.gain.setTargetAtTime(0, t + Math.max(0.05, dur), 0.09);
  c.connect(g); g.connect(out); c.start(t); m.start(t); m2.start(t); const e = t + dur + 0.7; c.stop(e); m.stop(e); m2.stop(e);
  return g;
}
export function bassFretless(ac, out, t, midi, dur, { v = 0.3 } = {}) {
  const f = mtof(midi);
  const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.setValueAtTime(-25, t); o.detune.linearRampToValueAtTime(0, t + 0.06);
  const l1 = ac.createOscillator(); l1.frequency.value = 4.6; const lg = ac.createGain(); lg.gain.setValueAtTime(0, t); lg.gain.setTargetAtTime(14, t + 0.1, 0.12); l1.connect(lg); lg.connect(o.detune); l1.start(t); l1.stop(t + dur + 0.3);
  const lp = fil(ac, 'lowpass', 420, 1.6); const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.02); g.gain.setTargetAtTime(v * 0.75, t + 0.03, 0.25); g.gain.setTargetAtTime(0, t + Math.max(0.05, dur), 0.04);
  o.connect(lp); lp.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.35);
  const s = ac.createOscillator(); s.type = 'sine'; s.frequency.value = f; const sg = ac.createGain(); sg.gain.value = 0.5; const se = ac.createGain(); se.gain.setValueAtTime(0, t); se.gain.linearRampToValueAtTime(v * 0.6, t + 0.02); se.gain.setTargetAtTime(0, t + Math.max(0.05, dur), 0.04); s.connect(sg); sg.connect(se); se.connect(out); s.start(t); s.stop(t + dur + 0.35);
}
export function saxFM(ac, out, t, midi, dur, { v = 0.22 } = {}) {
  const f = mtof(midi);
  const c = ac.createOscillator(); c.type = 'sine'; c.frequency.value = f; c.detune.setValueAtTime(-45, t); c.detune.linearRampToValueAtTime(0, t + 0.07);
  const m = ac.createOscillator(); m.type = 'sine'; m.frequency.value = f; const mg = ac.createGain(); mg.gain.setValueAtTime(f * 2.4, t); mg.gain.setTargetAtTime(f * 1.5, t + 0.05, 0.2); m.connect(mg); mg.connect(c.frequency);
  const l = ac.createOscillator(); l.frequency.value = 5.1; const lg = ac.createGain(); lg.gain.setValueAtTime(0, t); lg.gain.setTargetAtTime(16, t + 0.15, 0.16); l.connect(lg); lg.connect(c.detune); l.start(t); l.stop(t + dur + 0.3);
  const bp = fil(ac, 'peaking', 1400, 1.2, 7); const lp = fil(ac, 'lowpass', 2800, 0.8);
  const e = vca(ac, out, t, dur, { peak: v, a: 0.05, s: 0.86, d: 0.25, r: 0.1 });
  c.connect(bp); bp.connect(lp); lp.connect(e.g);
  { const br = noiseSrc(ac, t, dur + 0.2, { seed: midi + 99 }); const bf = fil(ac, 'bandpass', 2200, 1.0); const bg = ac.createGain(); bg.gain.value = 0.05; br.connect(bf); bf.connect(bg); bg.connect(e.g); }
  c.start(t); m.start(t); c.stop(e.end); m.stop(e.end);
  return e;
}
export function stab(ac, out, t, midis, dur, { v = 0.28, bright = 3000, det = 9, saw = 7 } = {}) {
  const e = vca(ac, out, t, dur, { peak: v, a: 0.008, s: 0.8, d: 0.25, r: 0.15 });
  const lp = fil(ac, 'lowpass', bright, 1.1); lp.connect(e.g);
  for (const m of midis) for (let k = 0; k < saw; k++) {
    const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mtof(m); o.detune.value = (k - (saw - 1) / 2) * det * 1.6;
    const g = ac.createGain(); g.gain.value = 0.16 / Math.sqrt(saw); o.connect(g); g.connect(lp); o.start(t + k * 0.004); o.stop(e.end);
  }
  return e;
}
export function vocalChop(ac, out, t, midi, dur, { v = 0.22 } = {}) {
  const f = mtof(midi);
  const e = vca(ac, out, t, dur, { peak: v, a: 0.01, s: 0.7, d: 0.1, r: 0.05 });
  const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f;
  const l = ac.createOscillator(); l.frequency.value = 5.5; const lg = ac.createGain(); lg.gain.value = 12; l.connect(lg); lg.connect(o.detune); l.start(t); l.stop(e.end);
  for (const [F, Q, G] of [[820, 4, 1], [1250, 5, 0.5], [2700, 6, 0.25]]) { const bp = fil(ac, 'bandpass', F, Q); const g = ac.createGain(); g.gain.value = G * 1.5; o.connect(bp); bp.connect(g); g.connect(e.g); }
  o.start(t); o.stop(e.end); return e;
}
