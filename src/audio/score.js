// 《鹈鹕测试》v4 配乐总谱（137 s）：Intro 5 s + 20 版块 × 6 s + Outro 12 s，120 BPM，D 大调原创主题。
// 同一段 THEME 贯穿全片；每格换该时代/地域乐器；车铃与链条声贯穿；Outro 各时代乐器齐奏、渐弱、只留一声车铃。
import * as S from './synth.js';
import { THEME, CHORDS } from '../beat/theme.js';
import { BEAT, BAR, INTRO_END, SCENE_DUR, SCENES_START, OUTRO_START, OUTRO_DUR, TOTAL, N, sceneStart } from '../beat/timeline.js';

// ---------- 调度小工具 ----------
let CUR_TMAX = Infinity;   // 当前调度窗口的右端（ctx 秒；实时预览分块调度用，Infinity = 整片）
class Sec {
  constructor(ac, out, t0, tMin = 0) { this.ac = ac; this.out = out; this.t0 = t0; this.tMin = tMin; this.tMax = CUR_TMAX; }
  T(b) { return Math.max(this.tMin + 0.001, this.t0 + b * BEAT); }
  D(b, db) { const st = this.t0 + b * BEAT; const s = Math.max(st, this.tMin + 0.001); return Math.max(0.02, this.t0 + (b + db) * BEAT - s); }
  // 落在 [tMin, tMax) 内的事件才排（起音在窗口内；已在响的按窗口左端截短续上）
  live(b, db = 0.001) { const st = this.t0 + b * BEAT; return st < this.tMax - 0.002 && this.t0 + (b + db) * BEAT > this.tMin + 0.02; }
}
function note(s, fn, b, db, midi, o = {}, ds = 0.92, minDur = 0.05) { if (!s.live(b, db)) return; fn(s.ac, s.out, s.T(b), midi, Math.max(minDur, s.D(b, db) * ds), o); }
function perc(s, fn, b, o = {}) { if (!s.live(b, 0.01)) return; fn(s.ac, s.out, s.T(b), o); }
function pat(s, fn, beats, o = {}) { for (const b of beats) perc(s, fn, b, typeof o === 'function' ? o(b) : o); }
function them(s, fn, o = {}, { tr = 0, oct = 0, ds = 0.9, ring = 0, range = null, shift = 0, durMax = 0 } = {}) {
  for (const [m, b, d] of THEME) {
    if (range && !(b >= range[0] && b < range[1])) continue;
    if (!s.live(b + shift, d)) continue;
    let dd = Math.max(0.05, s.D(b + shift, d) * ds + ring); if (durMax) dd = Math.min(dd, durMax);
    fn(s.ac, s.out, s.T(b + shift), m + tr + oct * 12, dd, o);
  }
}
const DPC = new Set([1, 2, 4, 6, 7, 9, 11]);
function diatBelow(midi, n = 2) { let m = midi, c = 0; while (c < n) { m--; if (DPC.has(((m % 12) + 12) % 12)) c++; } return m; }
const chordAt = (b) => CHORDS[Math.floor(b / 4) % 3];
const isMinor = (r) => r === 47 || r === 51 || r === 39 || r === 46 || r === 35;
const triad = (r) => [r, r + (isMinor(r) ? 3 : 4), r + 7];
function themeAt(b) { for (const [m, bb, d] of THEME) if (b >= bb && b < bb + d) return m; return null; }
function padChord(s, fn, b, db, midis, o = {}, ds = 0.98) { for (const m of midis) note(s, fn, b, db, m, o, ds); }

// =====================================================================
// Intro（10 拍 = 5 s）：纪录片式庄重低音弦乐
// =====================================================================
function introMusic(ac, out, t0, tMin) {
  const s = new Sec(ac, out, t0, tMin);
  // 低音弦乐底座
  if (s.live(0, 10)) S.drone(ac, out, s.T(0), s.D(0, 10) * 1.02, 38, { v: 0.28, bright: 420, a: 0.3, r: 0.4, saw: 0.55 });
  if (s.live(0, 10)) S.drone(ac, out, s.T(0), s.D(0, 10), 50, { v: 0.16, bright: 650, a: 0.4, r: 0.35, saw: 0.4 });
  // 主题前半句（低八度，大提琴/低音弦乐组，庄严慢速）
  const HEAD = [[57, 0, 2], [62, 2, 1], [66, 3, 2], [64, 5, 1], [62, 6, 1], [59, 7, 1.5], [57, 8.5, 1.5]];
  for (const [m, b, d] of HEAD) {
    if (!s.live(b, d)) continue;
    S.strings(ac, out, s.T(b), m, s.D(b, d) * 0.97, { v: 0.26, bright: 1150, det: 6, vib: 6, vibHz: 4.6, a: 0.12, r: 0.3, saw: 0.8, layer: 1 });
    S.strings(ac, out, s.T(b), m - 12, s.D(b, d) * 0.97, { v: 0.13, bright: 520, det: 4, vib: 4, vibHz: 4.2, a: 0.14, r: 0.3, saw: 0.65, layer: 0 });
  }
  // 心跳式低鼓 + 字幕 2 落点（强拍 beat 8）重音
  perc(s, (ac2, o, t, op) => S.drum(ac2, o, t, op), 0, { v: 0.34, f0: 64, f1: 40, dur: 0.6, tone: 0.9, noise: 0.12, nlp: 300, tau: 0.5 });
  perc(s, (ac2, o, t, op) => S.drum(ac2, o, t, op), 8, { v: 0.5, f0: 68, f1: 40, dur: 0.7, tone: 0.9, noise: 0.18, nlp: 320, tau: 0.55 });
  // 字幕 1（局部 0.85 s → beat 1.7）的轻微纸张/投影感
  perc(s, (ac2, o, t) => { const n = S.noiseSrc(ac2, t, 0.35, { seed: 301 }); const bp = S.fil(ac2, 'bandpass', 1100, 0.8); const g = ac2.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.045, t + 0.02); g.gain.setTargetAtTime(0.0001, t + 0.03, 0.07); n.connect(bp); bp.connect(g); g.connect(o); }, 1.7, {});
  // 起跑：16 分沙锤渐强（beats 8.5 → 10）+ 低音上行推入第 1 格
  for (let k = 0; k < 12; k++) {
    const b = 8.5 + k / 8; if (!s.live(b, 0.05)) continue;
    S.shaker(ac, out, s.T(b), { v: 0.03 + 0.05 * (k / 11), f: 4200 });
  }
  if (s.live(8.6, 1.4)) S.sweep(ac, out, s.T(8.6), s.D(8.6, 1.4) * 0.98, 70, 180, { v: 0.14, type: 'sawtooth', q: 2.2 });
}

// =====================================================================
// 1 撒哈拉岩画（t=5）：手鼓 + 人声吟唱 + 骨笛
// =====================================================================
function s01(ac, out, t0, tMin) {
  const s = new Sec(ac, out, t0, tMin);
  // 吟唱：低八度“哦”为主，第 2 小节高处“啊”应和
  them(s, S.chant, { v: 0.34, vowel: 'oh', vib: 24, detune: -7, n: 2 }, { oct: -1, ds: 0.95 });
  them(s, S.chant, { v: 0.19, vowel: 'ah', vib: 20, detune: 6, n: 2 }, { oct: 0, ds: 0.92, range: [4, 8] });
  // 骨笛/苇笛：第 2 小节尾与第 3 小节
  them(s, S.flute, { v: 0.17, kind: 'xiao' }, { oct: 0, ds: 0.85, range: [6, 12] });
  // 手鼓
  const dum = { v: 0.5, f0: 96, f1: 62, dur: 0.32, tone: 0.85, noise: 0.35, nlp: 900, tau: 0.2 };
  const tek = (b) => ({ v: 0.22 * (((Math.floor(b * 4) % 2) ? 0.8 : 1)), f0: 430, f1: 340, dur: 0.1, tone: 0.35, noise: 0.85, nbp: 2500, tau: 0.05 });
  pat(s, S.drum, [0, 1.5, 2.5, 4, 5, 6.5, 8, 8.75, 9.5, 10.5, 11.25], dum);
  pat(s, S.drum, [0.75, 1.25, 1.75, 2.25, 3.25, 3.5, 3.75, 4.75, 5.25, 5.75, 6.25, 7.25, 7.5, 7.75, 9.25, 9.75, 10.25, 10.75, 11.5, 11.75], tek);
  pat(s, (ac2, o, t) => S.drum(ac2, o, t, { v: 0.62, f0: 88, f1: 52, dur: 0.5, tone: 0.9, noise: 0.35, nlp: 700, tau: 0.3 }), [0, 4, 8]);
  for (let k = 0; k < 48; k++) { const b = k * 0.25; if (!s.live(b, 0.05)) continue; S.shaker(ac, out, s.T(b), { v: 0.055 + (k % 4 === 0 ? 0.025 : 0), f: 4600 }); }
  pat(s, S.clap, [1, 3, 5, 7, 9, 11], { v: 0.17, f: 1200 });
  // 结尾填鼓加速
  pat(s, S.drum, [11.625, 11.875], { v: 0.3, f0: 300, f1: 250, dur: 0.08, tone: 0.4, noise: 0.8, nbp: 2200, tau: 0.04 });
}

// =====================================================================
// 2 埃及壁画（t=11）：古老竖琴（略失谐）+ 苇管 + 框鼓/叉铃/手拍
// =====================================================================
function s02(ac, out, t0, tMin) {
  const s = new Sec(ac, out, t0, tMin);
  const harp = { v: 0.3, bright: 0.56, t60: 1.35, pick: 0.3, lp: 2300, detune: -11 };
  them(s, S.ksPlay, harp, { ds: 0.85, ring: 0.35 });
  // 竖琴分解和弦（8 分）
  for (let k = 0; k < 24; k++) {
    const b = k * 0.5; if (!s.live(b, 0.4)) continue;
    const r = chordAt(b) + 12; const arp = [r, r + 7, r + 12, r + 7 + 12, r + 12, r + 7, r + 12, r + 19];
    const m = arp[k % 8];
    S.ksPlay(ac, out, s.T(b), m, 0.55, { v: 0.13 + (k % 4 === 0 ? 0.03 : 0), bright: 0.5, t60: 1.1, pick: 0.3, lp: 2100, detune: -11 });
  }
  // 苇管（第 2 小节对句）
  them(s, S.reed, { v: 0.17, bright: 1450, vib: 6, vibHz: 5.0 }, { oct: 0, ds: 0.8, range: [4, 8] });
  // 框鼓、叉铃、手拍
  const frame = { v: 0.36, f0: 112, f1: 80, dur: 0.3, tone: 0.75, noise: 0.3, nlp: 800, tau: 0.2 };
  pat(s, S.drum, [0, 1.5, 2, 3.5, 4, 5.5, 6, 7.5, 8, 9.5, 10, 11], frame);
  pat(s, S.clap, [1, 3, 5, 7, 9, 11], { v: 0.14, f: 1500, spread: 0.016 });
  for (let k = 0; k < 24; k++) { const b = k * 0.5; if (!s.live(b, 0.05)) continue; S.shaker(ac, out, s.T(b), { v: k % 2 ? 0.05 : 0.085, f: 7200 }); }
  if (s.live(0, 12)) S.drone(ac, out, s.T(0), s.D(0, 12), 38, { v: 0.15, bright: 330, a: 0.3, r: 0.3, saw: 0.5 });
  pat(s, S.clapper, [2.5, 6.5, 10.5], { v: 0.1, f: 820, ring: 0.03 });
}

// =====================================================================
// 3 汉画像石拓片（t=17）：编钟 + 石磬 + 大鼓 + 排箫式低弦长音
// =====================================================================
function s03(ac, out, t0, tMin) {
  const s = new Sec(ac, out, t0, tMin);
  them(s, S.bell, { v: 0.3, kind: 'bronze', decay: 1.5 }, { oct: -1, ds: 0.8, ring: 0.5 });
  them(s, S.bell, { v: 0.1, kind: 'bronze', decay: 1.1 }, { oct: 0, ds: 0.8, ring: 0.3, range: [4, 12] });
  // 石磬
  for (const [b, m] of [[0, 74], [4, 69], [8, 74], [11, 69]]) if (s.live(b, 1)) S.bell(ac, out, s.T(b), m, 0.9, { v: 0.14, kind: 'chime', decay: 0.7 });
  // 大鼓
  const dagu = { v: 0.55, f0: 86, f1: 52, dur: 0.55, tone: 0.85, noise: 0.28, nlp: 520, tau: 0.38 };
  pat(s, S.drum, [0, 4, 8, 10, 11.5], dagu);
  for (let k = 0; k < 8; k++) { const b = 10 + k * 0.25; if (!s.live(b, 0.05)) continue; S.drum(ac, out, s.T(b), { v: 0.16 + k * 0.03, f0: 92, f1: 60, dur: 0.3, tone: 0.6, noise: 0.5, nlp: 700, tau: 0.12 }); }
  // 低弦长音 + 木筝琶音
  if (s.live(0, 12)) S.drone(ac, out, s.T(0), s.D(0, 12), 38, { v: 0.16, bright: 420, a: 0.25, r: 0.3, saw: 0.5 });
  if (s.live(0, 12)) S.drone(ac, out, s.T(0), s.D(0, 12), 50, { v: 0.12, bright: 700, a: 0.3, r: 0.3, saw: 0.4 });
  for (const b of [0, 1.5, 2.5, 3.25, 4.5, 6, 8.25, 9.25]) {
    if (!s.live(b, 0.5)) continue;
    const r = chordAt(b); S.ksPlay(ac, out, s.T(b), r + 12 + [0, 7, 12, 7][Math.floor(b) % 4], 0.8, { v: 0.11, bright: 0.55, t60: 1.6, pick: 0.28, lp: 1900 });
  }
  for (let k = 0; k < 24; k++) { const b = k * 0.5; if (!s.live(b, 0.05)) continue; S.clapper(ac, out, s.T(b), { v: k % 2 ? 0.05 : 0.075, f: 900 + (k % 3) * 60, ring: 0.018 }); }
}

// =====================================================================
// 4 唐代白描（t=23）：琵琶领奏（第 2 小节轮指）+ 笛/筚篥和声 + 羯鼓
// =====================================================================
function s04(ac, out, t0, tMin) {
  const s = new Sec(ac, out, t0, tMin);
  const pipa = { v: 0.34, bright: 0.82, t60: 0.95, pick: 0.1, body: 540, buzz: 0.12 };
  // 第 1、3 小节：单音
  them(s, S.ksPlay, pipa, { ds: 0.85, range: [0, 4] });
  them(s, S.ksPlay, pipa, { ds: 0.85, range: [8, 12] });
  // 第 2 小节：轮指（16 分持续拨弦）
  for (let k = 0; k < 32; k++) {
    const b = 4 + k * 0.125; if (!s.live(b, 0.1)) continue;
    const m = themeAt(Math.min(7.99, b)); if (m == null) continue;
    S.ksPlay(ac, out, s.T(b), m, 0.3, { v: 0.2 * (k % 8 === 0 ? 1.25 : 0.85) + (k % 2 ? 0.02 : 0), bright: 0.84, t60: 0.7, pick: 0.1, body: 540, buzz: 0.1 });
  }
  // 扫弦（乐句头）
  for (const b of [0, 4, 8, 11]) {
    if (!s.live(b, 0.3)) continue;
    const r = chordAt(b) + 12; for (const [i, m] of [r, r + 7, r + 12].entries()) S.ksPlay(ac, out, s.T(b) + i * 0.028, m, 0.7, { v: 0.17, bright: 0.8, t60: 1.0, pick: 0.12, body: 520 });
  }
  // 笛子（第 3 小节）与筚篥（第 1 小节对句）
  them(s, S.flute, { v: 0.18, kind: 'dizi' }, { oct: 0, ds: 0.8, range: [8, 12] });
  them(s, S.reed, { v: 0.13, bright: 1600, vib: 7 }, { oct: 0, ds: 0.8, range: [0, 4] });
  // 低音底座（补低频）
  if (s.live(0, 12)) S.drone(ac, out, s.T(0), s.D(0, 12), 50, { v: 0.15, bright: 520, a: 0.2, r: 0.25, saw: 0.5 });
  // 羯鼓 + 拍板 + 沙锤
  pat(s, S.drum, [0, 1, 2, 3, 3.5, 4, 5, 6, 7, 7.5, 8, 9, 10, 11, 11.5], { v: 0.26, f0: 250, f1: 195, dur: 0.13, tone: 0.6, noise: 0.5, nbp: 1500, tau: 0.06 });
  for (let k = 0; k < 24; k++) { const b = k * 0.5; if (!s.live(b, 0.05)) continue; S.clapper(ac, out, s.T(b), { v: k % 2 ? 0.085 : 0.13, f: 1650, ring: 0.02 }); }
  for (let k = 0; k < 48; k++) { const b = k * 0.25; if (!s.live(b, 0.05)) continue; S.shaker(ac, out, s.T(b), { v: k % 2 ? 0.03 : 0.045, f: 5600 }); }
}

// =====================================================================
// 5 宋代山水（t=29）：古琴（散音/按音/泛音）+ 埙长音 + 风声
// =====================================================================
function s05(ac, out, t0, tMin) {
  const s = new Sec(ac, out, t0, tMin);
  const guqin = { v: 0.42, bright: 0.42, t60: 2.3, pick: 0.3, lp: 1500 };
  const sel = [0, 1, 2, 2.5, 4, 5, 6, 8, 9, 10, 11];
  for (const [m, b, d] of THEME) {
    if (!sel.includes(b) || !s.live(b, d)) continue;
    S.ksPlay(ac, out, s.T(b), m - 12, Math.max(0.6, s.D(b, d) * 1.5), { ...guqin, v: guqin.v * (b === 0 || b === 4 || b === 8 ? 1.15 : 0.9) });
    if (b === 2 || b === 10) S.ksPlay(ac, out, s.T(b) + 0.18, m - 12, 1.2, { ...guqin, v: 0.11, detune: -70 });
    if (b === 6) S.ksPlay(ac, out, s.T(b) + 0.3, m - 12, 1.6, { ...guqin, v: 0.1, detune: 45 });
  }
  // 泛音
  for (const [b, m, v] of [[0.5, 74, 0.1], [3.5, 69, 0.075], [6.25, 81, 0.085], [10.25, 74, 0.07], [11.5, 69, 0.06]]) if (s.live(b, 0.8)) S.bell(ac, out, s.T(b), m, 1.6, { v, kind: 'celesta', decay: 1.2 });
  // 埙：三组双音长音
  padChord(s, S.flute, 0, 4, [57, 62], { v: 0.1, kind: 'ocarina' }, 0.99);
  padChord(s, S.flute, 4, 4, [59, 66], { v: 0.1, kind: 'ocarina' }, 0.99);
  padChord(s, S.flute, 8, 4, [62, 69], { v: 0.1, kind: 'ocarina' }, 0.99);
  // 风声
  if (s.live(0, 12)) { const n = S.noiseSrc(ac, s.T(0), s.D(0, 12) + 0.2, { seed: 305 }); const lp = S.fil(ac, 'bandpass', 420, 0.6); const g = ac.createGain(); g.gain.setValueAtTime(0.0001, s.T(0)); g.gain.linearRampToValueAtTime(0.035, s.T(4)); g.gain.setTargetAtTime(0.02, s.T(8), 1); n.connect(lp); lp.connect(g); g.connect(out); }
}

// =====================================================================
// 6 清明上河图（t=35）：笛子 + 锣鼓 + 筝
// =====================================================================
function s06(ac, out, t0, tMin) {
  const s = new Sec(ac, out, t0, tMin);
  them(s, S.flute, { v: 0.34, kind: 'dizi' }, { ds: 0.9 });
  // 倚音（乐句头）
  for (const b of [0, 4, 8]) { const m = themeAt(b); if (m != null && s.live(b - 0.125, 0.1)) S.flute(ac, out, s.T(b) - 0.07, m + 2, 0.07, { v: 0.2, kind: 'dizi' }); }
  // 笛子花舌/颤音（第 2 小节长音）
  for (let k = 0; k < 8; k++) { const b = 6.75 + k * 0.125; if (!s.live(b, 0.05)) continue; S.flute(ac, out, s.T(b), 78, 0.075, { v: 0.15 + 0.02 * (k % 2), kind: 'dizi' }); }
  // 锣鼓
  const dagu = { v: 0.5, f0: 112, f1: 66, dur: 0.4, tone: 0.85, noise: 0.3, nlp: 600, tau: 0.25 };
  pat(s, S.drum, [0, 2, 3.5, 4, 6, 6.5, 8, 9.5, 10, 11, 11.5], dagu);
  for (const b of [0.5, 1.5, 2.5, 4.5, 5.5, 8.5, 9, 10.5]) if (s.live(b, 0.2)) S.drum(ac, out, s.T(b), { v: 0.22, f0: 190, f1: 150, dur: 0.12, tone: 0.6, noise: 0.5, nbp: 1300, tau: 0.05 });
  for (const [b, f, v, dur] of [[3.5, 600, 0.16, 0.45], [4, 600, 0.12, 0.4], [6.5, 600, 0.15, 0.4], [7, 640, 0.14, 0.45], [8, 600, 0.16, 0.5], [9.5, 660, 0.14, 0.4], [10, 600, 0.16, 0.5], [11.5, 640, 0.16, 0.55]]) if (s.live(b, 0.5)) S.luogu(ac, out, s.T(b), { v, f, dur });
  for (let k = 0; k < 24; k++) { const b = k * 0.5; if (!s.live(b, 0.2)) continue; S.cymbal(ac, out, s.T(b), { v: k % 2 ? 0.045 : 0.07, dur: 0.12, f: 4600 }); }
  // 筝分解和弦（8 分）
  for (let k = 0; k < 24; k++) {
    const b = k * 0.5; if (!s.live(b, 0.4)) continue;
    const r = chordAt(b) + 12; const arp = [r, r + 7, r + 12, r + 16, r + 12, r + 7];
    S.ksPlay(ac, out, s.T(b), arp[k % 6], 0.5, { v: 0.12, bright: 0.72, t60: 0.8, pick: 0.16, body: 480 });
  }
  // 笙：和声长音
  padChord(s, S.flute, 0, 4, [62, 66], { v: 0.055, kind: 'bansuri' }, 0.99);
  padChord(s, S.flute, 4, 4, [59, 66], { v: 0.055, kind: 'bansuri' }, 0.99);
  padChord(s, S.flute, 8, 4, [62, 69], { v: 0.055, kind: 'bansuri' }, 0.99);
  for (let k = 0; k < 48; k++) { const b = k * 0.25; if (!s.live(b, 0.05)) continue; S.shaker(ac, out, s.T(b), { v: k % 4 === 0 ? 0.05 : 0.03, f: 5200 }); }
}

// =====================================================================
// 7 玛雅抄本（t=41）：陶笛（成对三度）+ 木鼓 + 摇铃 + 刮锯
// =====================================================================
function s07(ac, out, t0, tMin) {
  const s = new Sec(ac, out, t0, tMin);
  them(s, S.flute, { v: 0.33, kind: 'ocarina' }, { ds: 0.88 });
  themWithThird(s, S.flute, { v: 0.16, kind: 'ocarina' }, { ds: 0.86 });
  // 木鼓（huehuetl 低 / teponaztli 高低两音）
  const hue = { v: 0.42, f0: 156, f1: 108, dur: 0.3, tone: 0.75, noise: 0.28, nlp: 950, tau: 0.17 };
  pat(s, S.drum, [0, 1.5, 2, 3.5, 4, 5.5, 6, 7, 8, 8.5, 10, 11], hue);
  for (const [b, hi] of [[0.5, 0], [1, 1], [2.5, 0], [3, 1], [5, 1], [6.5, 0], [7.5, 1], [9, 0], [9.5, 1], [11.5, 1]]) if (s.live(b, 0.15)) S.drum(ac, out, s.T(b), { v: 0.3, f0: hi ? 640 : 520, f1: hi ? 500 : 410, dur: 0.13, tone: 0.7, noise: 0.3, nbp: 1700, tau: 0.09 });
  for (let k = 0; k < 48; k++) { const b = k * 0.25; if (!s.live(b, 0.05)) continue; S.rattle(ac, out, s.T(b), { v: k % 4 === 0 ? 0.075 : 0.035, dur: 0.05, f: 6400 }); }
  for (const b of [3.75, 7.75, 11.75]) if (s.live(b, 0.2)) S.shaker(ac, out, s.T(b), { v: 0.16, f: 3000, dur: 0.16 });
  if (s.live(0, 12)) S.drone(ac, out, s.T(0), s.D(0, 12), 38, { v: 0.13, bright: 360, a: 0.3, r: 0.3, saw: 0.45 });
  pat(s, S.hat, [1, 3, 5, 7, 9, 11], { v: 0.04, f: 8200 });
}
// 给 them() 的 map 选项补一个特殊分支（三度下叠）
const _them = them;
function themWithThird(s, fn, o, g) {
  _them(s, fn, o, g);
  for (const [m, b, d] of THEME) {
    if (g.range && !(b >= g.range[0] && b < g.range[1])) continue;
    if (!s.live(b, d)) continue;
    const mm = diatBelow(m + (g.tr || 0), 2) + (g.oct || 0) * 12;
    fn(s.ac, s.out, s.T(b) + 0.012, mm, Math.max(0.05, s.D(b, d) * (g.ds || 0.9)), o);
  }
}

// =====================================================================
// 8 莫卧儿细密画（t=47）：西塔琴（tampura 持续音）+ 塔布拉鼓 + 班苏里笛
// =====================================================================
function s08(ac, out, t0, tMin) {
  const s = new Sec(ac, out, t0, tMin);
  // tanpura
  for (const [m, v] of [[50, 0.1], [57, 0.085], [62, 0.07]]) S.drone(ac, out, s.T(0), s.D(0, 12), m, { v, bright: 1400, a: 0.2, r: 0.4, saw: 0.45, det: 4 });
  const sitar = { v: 0.32, bright: 0.9, t60: 1.6, pick: 0.09, body: 430, buzz: 0.5 };
  them(s, S.ksPlay, sitar, { ds: 0.86 });
  // 装饰：第 2 小节起加滑音/倚音
  for (const [m, b, d] of THEME) {
    if (b < 4 || !s.live(b, d)) continue;
    S.ksPlay(ac, out, s.T(b) - 0.075, diatBelow(m, 2), 0.12, { v: 0.12, bright: 0.9, t60: 0.6, pick: 0.09, body: 430, buzz: 0.3, detune: -40 });
  }
  // 西塔琴扫弦
  for (const b of [0, 4, 8]) { if (!s.live(b, 0.4)) continue; const r = chordAt(b) + 12; for (const [i, m] of [r, r + 7, r + 12, r + 16].entries()) S.ksPlay(ac, out, s.T(b) + i * 0.022, m, 0.6, { ...sitar, v: 0.17, buzz: 0.3 }); }
  // 班苏里（第 3 小节）
  them(s, S.flute, { v: 0.18, kind: 'bansuri' }, { ds: 0.82, range: [8, 12] });
  // 塔布拉：bayan(ge) + dayan(na)
  const ge = { v: 0.34, f0: 138, f1: 82, dur: 0.24, tone: 0.85, noise: 0.15, nlp: 500, tau: 0.18, glide: 0.2 };
  const na = (v = 0.22) => ({ v, f0: 560, f1: 500, dur: 0.09, tone: 0.55, noise: 0.55, nbp: 2700, tau: 0.045 });
  pat(s, S.drum, [0, 1, 2, 2.5, 4, 5, 6, 6.5, 8, 9, 10, 10.5, 11, 11.5], ge);
  pat(s, S.drum, [0.5, 0.75, 1.5, 1.75, 2.25, 3, 3.25, 3.5, 4.5, 5.5, 5.75, 6.25, 7, 7.25, 7.5, 8.5, 9.5, 9.75, 10.25, 11, 11.25, 11.75], na(0.2));
  for (const [b, m] of [[3.5, 86], [3.75, 81], [4, 78]]) if (s.live(b, 1)) S.bell(ac, out, s.T(b), m, 1.2, { v: 0.055, kind: 'glock', decay: 0.9 });
}

// =====================================================================
// 9 八大山人写意（t=53）：箫独奏 + 大片留白 + 一声水珠 + 低音石头
// =====================================================================
function s09(ac, out, t0, tMin) {
  const s = new Sec(ac, out, t0, tMin);
  const sel = [0, 1, 3, 4, 6, 8, 10, 11];
  for (const [m, b, d] of THEME) {
    if (!sel.includes(b) || !s.live(b, d)) continue;
    const dd = Math.max(0.5, s.D(b, d) * 1.55 + 0.15);
    S.flute(ac, out, s.T(b) + (b === 3 ? 0.03 : 0), m - 12, dd, { v: 0.34, kind: 'xiao' });
  }
  // 极稀疏的按音/泛音 + 水珠
  if (s.live(6, 1.5)) S.ksPlay(ac, out, s.T(6), 50, 1.8, { v: 0.2, bright: 0.45, t60: 2.2, pick: 0.3, lp: 1400 });
  if (s.live(10.5, 0.6)) S.ksPlay(ac, out, s.T(10.5), 57, 1.2, { v: 0.12, bright: 0.45, t60: 1.8, pick: 0.3, lp: 1300 });
  for (const [b, f0, v] of [[3.75, 760, 0.075], [9.75, 690, 0.05]]) if (s.live(b, 0.2)) S.sweep(ac, out, s.T(b), 0.13, f0, f0 * 0.58, { v, type: 'sine' });
  for (const [b, m, v] of [[2.5, 86, 0.05], [6.5, 81, 0.055], [11.25, 86, 0.04]]) if (s.live(b, 1)) S.bell(ac, out, s.T(b), m, 1.6, { v, kind: 'celesta', decay: 1.4 });
  // 风
  if (s.live(0, 12)) { const n = S.noiseSrc(ac, s.T(0), s.D(0, 12) + 0.2, { seed: 309 }); const lp = S.fil(ac, 'bandpass', 480, 0.55); const g = ac.createGain(); g.gain.setValueAtTime(0.0001, s.T(0)); g.gain.linearRampToValueAtTime(0.024, s.T(5)); g.gain.linearRampToValueAtTime(0.03, s.T(9)); g.gain.setTargetAtTime(0.0001, s.T(11), 0.5); n.connect(lp); lp.connect(g); g.connect(out); }
}

// =====================================================================
// 10 爪哇皮影戏（t=59）：甘美兰（gong ageng / kempul / bonang / saron / peking）+ 傀儡师木拍 + 肯当鼓
// =====================================================================
function s10(ac, out, t0, tMin) {
  const s = new Sec(ac, out, t0, tMin);
  // 大锣与中锣
  if (s.live(0, 5)) S.gong(ac, out, s.T(0), { v: 0.4, f: S.mtof(38), dur: 6.0 });
  if (s.live(4, 3)) S.gong(ac, out, s.T(4), { v: 0.19, f: S.mtof(45), dur: 3.2 });
  if (s.live(10, 2.5)) S.gong(ac, out, s.T(10), { v: 0.16, f: S.mtof(50), dur: 2.6 });
  // saron：主题（金属键，短促巴特）
  them(s, S.bell, { v: 0.26, kind: 'gamelan', decay: 0.8 }, { ds: 0.75, durMax: 0.42 });
  // bonang：八分音符穿插（每小节换型）
  const bon = [0, 0.5, 1, 1.5, 1.75, 2, 2.5, 3, 3.5];
  for (let bar = 0; bar < 3; bar++) {
    const r = chordAt(bar * 4) + 12; const t3 = triad(r); const pool = [t3[0] + 12, t3[1] + 12, t3[2] + 12, t3[1] + 12, t3[0] + 12, t3[2] + 12];
    bon.forEach((bb, i) => {
      const b = bar * 4 + bb; if (!s.live(b, 0.3)) return;
      S.bell(ac, out, s.T(b), pool[(i + bar) % pool.length] + (i % 3 === 0 ? -12 : 0), 0.3, { v: i % 3 === 0 ? 0.15 : 0.1, kind: 'gamelan', decay: 0.55 });
    });
  }
  // peking（高八度反拍）
  for (let k = 0; k < 24; k++) {
    const b = k * 0.5 + 0.25; if (!s.live(b, 0.2)) continue;
    const r = chordAt(b) + 12; S.bell(ac, out, s.T(b), r + 12 + (k % 2 ? 7 : 0), 0.2, { v: 0.07, kind: 'gamelan', decay: 0.35 });
  }
  // 肯当鼓
  pat(s, S.drum, [0, 1, 2, 3.5, 4, 5, 6, 7.5, 8, 9, 10, 11.5], { v: 0.24, f0: 195, f1: 142, dur: 0.2, tone: 0.8, noise: 0.25, nlp: 800, tau: 0.13 });
  pat(s, S.drum, [0.5, 1.5, 2.5, 3, 4.5, 5.5, 6.5, 7, 8.5, 9.5, 10.5, 11], { v: 0.17, f0: 420, f1: 360, dur: 0.08, tone: 0.5, noise: 0.6, nbp: 2200, tau: 0.045 });
  // 傀儡师木拍（keprak）
  pat(s, S.clapper, [0, 1.5, 3, 4.5, 6, 7.5, 9, 10.5], { v: 0.17, f: 1750, ring: 0.018 });
  for (let k = 0; k < 48; k++) { const b = k * 0.25; if (!s.live(b, 0.05)) continue; S.shaker(ac, out, s.T(b), { v: k % 4 === 0 ? 0.05 : 0.025, f: 6600 }); }
}

// =====================================================================
// 11 浮世绘东海道（t=65）：三味线 + 太鼓/缔太鼓 + 当り金 + 篠笛
// =====================================================================
function s11(ac, out, t0, tMin) {
  const s = new Sec(ac, out, t0, tMin);
  const sham = { v: 0.34, bright: 0.88, t60: 0.55, pick: 0.07, body: 620, buzz: 0.35 };
  them(s, S.ksPlay, sham, { ds: 0.82 });
  // 拨子刮弦/装饰音
  for (const b of [3.75, 7.75, 11.75]) if (s.live(b, 0.15)) S.ksPlay(ac, out, s.T(b), themeAt(Math.floor(b)) ?? 74, 0.1, { ...sham, v: 0.16, detune: -30 });
  for (const b of [4, 6, 8]) { if (!s.live(b, 0.4)) continue; const r = chordAt(b) + 12; for (const [i, m] of [r, r + 7, r + 12].entries()) S.ksPlay(ac, out, s.T(b) + i * 0.035, m, 0.45, { ...sham, v: 0.16, buzz: 0.25 }); }
  them(s, S.flute, { v: 0.18, kind: 'dizi' }, { ds: 0.8, range: [8, 12] });
  // 太鼓
  const odaiko = { v: 0.5, f0: 94, f1: 58, dur: 0.5, tone: 0.85, noise: 0.25, nlp: 520, tau: 0.3 };
  pat(s, S.drum, [0, 2, 4, 6, 8, 9.5, 10, 11.5], odaiko);
  pat(s, S.drum, [0.5, 0.75, 1, 1.5, 1.75, 2.5, 3, 3.5, 4.5, 4.75, 5, 5.5, 5.75, 6.5, 7, 7.5, 8.5, 8.75, 9, 9.75, 10.5, 10.75, 11, 11.75], { v: 0.26, f0: 305, f1: 255, dur: 0.1, tone: 0.6, noise: 0.5, nbp: 1550, tau: 0.05 });
  // 当り金（小钟）
  for (let k = 0; k < 24; k++) { const b = k * 0.5; if (!s.live(b, 0.3)) continue; S.bell(ac, out, s.T(b), k % 4 === 0 ? 93 : 88, 0.25, { v: k % 4 === 0 ? 0.075 : 0.045, kind: 'chime', decay: 0.4 }); }
  pat(s, S.clap, [1, 3, 5, 7, 9, 11], { v: 0.14, f: 1600, spread: 0.01 });
}

// =====================================================================
// 12 星月夜（t=71）：弦乐组主题 + 大提琴 + 中提琴三度 + 竖琴涡旋琶音
// =====================================================================
function s12(ac, out, t0, tMin) {
  const s = new Sec(ac, out, t0, tMin);
  them(s, S.strings, { v: 0.3, bright: 2400, det: 8, vib: 7, vibHz: 5.4, layer: 1 }, { ds: 0.92 });
  them(s, S.strings, { v: 0.18, bright: 820, det: 5, vib: 5, vibHz: 4.8, layer: 0 }, { oct: -1, ds: 0.94 });
  for (const [m, b, d] of THEME) if (s.live(b, d)) S.strings(ac, out, s.T(b) + 0.02, diatBelow(m, 2), Math.max(0.05, s.D(b, d) * 0.9), { v: 0.15, bright: 1500, det: 6, vib: 6, layer: 0 });
  // 弦乐和声垫（每小节）
  padChord(s, S.strings, 0, 4, [50, 57, 62], { v: 0.12, bright: 1000, det: 6, vib: 5, a: 0.18, layer: 0 }, 1.02);
  padChord(s, S.strings, 4, 4, [47, 54, 59], { v: 0.12, bright: 1000, det: 6, vib: 5, a: 0.18, layer: 0 }, 1.02);
  padChord(s, S.strings, 8, 4, [50, 57, 62], { v: 0.12, bright: 1000, det: 6, vib: 5, a: 0.18, layer: 0 }, 1.02);
  // 涡旋：竖琴/钢片琴 16 分旋转音型（随车轮转）
  for (let k = 0; k < 96; k++) {
    const b = k * 0.125; if (!s.live(b, 0.1)) continue;
    const r = chordAt(b) + 12; const pool = [r, r + 7, r + 12, r + 16, r + 19, r + 24, r + 19, r + 16];
    const idx = (k + Math.floor(k / 8)) % pool.length;
    S.ksPlay(ac, out, s.T(b), pool[idx] + 12, 0.3, { v: 0.045 + (k % 8 === 0 ? 0.025 : 0), bright: 0.8, t60: 0.7, pick: 0.16 });
  }
  pat(s, S.drum, [0, 4, 8], { v: 0.26, f0: 72, f1: 46, dur: 0.7, tone: 0.9, noise: 0.1, tau: 0.55 });
  if (s.live(4, 1)) S.cymbal(ac, out, s.T(4), { v: 0.045, dur: 1.6, f: 6000 });
}

// =====================================================================
// 13 呐喊（t=77）：弦乐；第 2 小节突然走调尖叫，之后回到调上
// =====================================================================
function bowScream(ac, out, t, midi, dur, { v = 0.3, centsMax = 300, drive = 3.4, bright = 3600 } = {}) {
  const f = S.mtof(midi);
  const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.05); g.gain.setValueAtTime(v, t + Math.max(0.05, dur - 0.05)); g.gain.setTargetAtTime(0, t + dur, 0.05); g.connect(out);
  const lp = S.fil(ac, 'lowpass', bright, 0.9); const ws = ac.createWaveShaper(); { const c = new Float32Array(1025); const n = Math.tanh(drive); for (let i = 0; i < 1025; i++) c[i] = Math.tanh((i / 512 - 1) * drive) / n; ws.curve = c; ws.oversample = '2x'; }
  lp.connect(ws); ws.connect(g);
  const lfo = ac.createOscillator(); lfo.frequency.value = 11; const lg = ac.createGain(); lg.gain.value = 70; lfo.connect(lg); lfo.start(t); lfo.stop(t + dur + 0.2);
  for (const [type, mix, off] of [['sawtooth', 0.5, 0], ['sawtooth', 0.4, 9], ['sawtooth', 0.35, -11]]) {
    const o = ac.createOscillator(); o.type = type; o.frequency.value = f * Math.pow(2, off / 1200);
    o.detune.setValueAtTime(0, t); o.detune.linearRampToValueAtTime(centsMax, t + Math.min(0.32, dur * 0.4)); o.detune.setValueAtTime(centsMax, t + dur * 0.8); o.detune.linearRampToValueAtTime(0, t + dur);
    lg.connect(o.detune);
    const og = ac.createGain(); og.gain.value = mix; o.connect(og); og.connect(lp); o.start(t); o.stop(t + dur + 0.25);
  }
  return g;
}
function s13(ac, out, t0, tMin) {
  const s = new Sec(ac, out, t0, tMin);
  // 低弦颤音底座
  for (const b of [0, 4, 8]) if (s.live(b, 4)) {
    for (const m of [38, 45]) S.strings(ac, out, s.T(b), m, s.D(b, 4) * 0.98, { v: 0.19, bright: 620, det: 6, vib: 22, vibHz: 9.2, a: 0.08, r: 0.15, layer: 0, saw: 0.75 });
  }
  // 主题弦乐：beats [0,4) 正常；[4,6) 尖叫走调；[6,12) 正常
  for (const [m, b, d] of THEME) {
    if (!s.live(b, d)) continue;
    if (b >= 4 && b < 6) {
      const dur = Math.max(0.08, s.D(b, Math.min(d, 6 - b)) * 0.9);
      const cm = 260 + 120 * Math.sin(b * 3.1);
      bowScream(ac, out, s.T(b), m, dur, { v: 0.26, centsMax: cm, drive: 3.2 });
      bowScream(ac, out, s.T(b) + 0.01, m + 12, dur, { v: 0.12, centsMax: cm + 80, drive: 2.6, bright: 4200 });
    } else {
      S.strings(ac, out, s.T(b), m, Math.max(0.06, s.D(b, d) * 0.9), { v: 0.3, bright: 2300, det: 8, vib: 7, vibHz: 5.6, layer: 1 });
    }
  }
  // 尖叫时刻（局部 2.0–3.0 s = beats 4–6）：高频滑哨 + 铜管“哇”下坠 + 心跳
  if (s.live(4, 2)) {
    S.sweep(ac, out, s.T(4), 0.95, 760, 1650, { v: 0.13, type: 'sine', curve: 'wob', vib: 0.05, vibHz: 5.5 });
    S.sweep(ac, out, s.T(4.55), 0.4, 1650, 900, { v: 0.09, type: 'sine' });
    S.sweep(ac, out, s.T(4), 0.5, 110, 96, { v: 0.24, type: 'sawtooth', q: 2.4 });
    S.drum(ac, out, s.T(4), { v: 0.55, f0: 84, f1: 40, dur: 0.5, tone: 0.95, noise: 0.15, nlp: 300, tau: 0.4 });
    S.drum(ac, out, s.T(5.5), { v: 0.4, f0: 80, f1: 40, dur: 0.4, tone: 0.95, noise: 0.1, tau: 0.35 });
  }
  if (s.live(6, 0.2)) S.bell(ac, out, s.T(6), 86, 0.6, { v: 0.09, kind: 'chime', decay: 0.5 });
  // 末尾定音鼓滚奏渐强
  for (let k = 0; k < 16; k++) { const b = 8 + k * 0.25; if (!s.live(b, 0.1)) continue; S.drum(ac, out, s.T(b), { v: 0.1 + 0.16 * (k / 15), f0: 68, f1: 50, dur: 0.3, tone: 0.9, noise: 0.12, tau: 0.14 }); }
}

// =====================================================================
// 14 诺斯费拉图（t=83）：默片走音钢琴 + 管风琴 + 钟摆滴答 + 风；末 0.7 s 通电尖啸
// =====================================================================
function s14(ac, out, t0, tMin) {
  const s = new Sec(ac, out, t0, tMin);
  // 管风琴
  if (s.live(0, 12)) S.organ(ac, out, s.T(0), 38, s.D(0, 12) * 0.99, { v: 0.3, sub: 1, bright: 0.8 });
  padChord(s, S.organ, 0, 2, [45], { v: 0.15, bright: 0.8, sub: 0 }, 0.99); padChord(s, S.organ, 2, 2, [50, 57], { v: 0.14, bright: 0.8, sub: 0 }, 0.99);
  padChord(s, S.organ, 4, 2, [47, 54], { v: 0.15, bright: 0.85, sub: 0 }, 0.99); padChord(s, S.organ, 6, 2, [57, 59], { v: 0.13, bright: 0.85, sub: 0 }, 0.99);
  padChord(s, S.organ, 8, 2, [50, 54], { v: 0.15, bright: 0.85, sub: 0 }, 0.99); padChord(s, S.organ, 10, 2, [57, 62], { v: 0.14, bright: 0.85, sub: 0 }, 0.99);
  // 走音的酒吧钢琴：主题 + 左手 oom-pah
  for (const [m, b, d] of THEME) {
    if (!s.live(b, d)) continue;
    const dd = Math.max(0.07, s.D(b, d) * 0.62);
    S.piano(ac, out, s.T(b), m, dd, { v: 0.2, detune: 15, bright: 0.85, decay: 0.8 });
    S.piano(ac, out, s.T(b) + 0.006, m, dd, { v: 0.17, detune: -16, bright: 0.8, decay: 0.8 });
  }
  for (let bar = 0; bar < 3; bar++) {
    const r = chordAt(bar * 4);
    for (const [bb, notes, vel, dd] of [[0, [r - 12], 0.26, 0.5], [1, triad(r).map((x) => x + 12), 0.12, 0.22], [2, [r - 12], 0.24, 0.5], [3, triad(r).map((x) => x + 12), 0.12, 0.22], [3.5, triad(r).map((x) => x + 12), 0.09, 0.18]]) {
      const b = bar * 4 + bb; if (!s.live(b, dd * 2)) continue;
      for (const m of notes) S.piano(ac, out, s.T(b), m, dd, { v: vel, detune: 13, bright: 0.8, decay: 0.7 });
    }
  }
  // 钟摆滴答（每拍）
  for (let k = 0; k < 12; k++) { const b = k; if (!s.live(b, 0.1)) continue; S.clapper(ac, out, s.T(b), { v: k % 2 ? 0.075 : 0.1, f: k % 2 ? 1900 : 2300, ring: 0.012 }); }
  // 风
  if (s.live(0, 12)) { const n = S.noiseSrc(ac, s.T(0), s.D(0, 12) + 0.2, { seed: 314 }); const lp = S.fil(ac, 'bandpass', 320, 0.5); const g = ac.createGain(); g.gain.setValueAtTime(0.0001, s.T(0)); g.gain.linearRampToValueAtTime(0.05, s.T(4)); g.gain.linearRampToValueAtTime(0.035, s.T(9)); g.gain.setTargetAtTime(0.0001, s.T(11.5), 0.4); n.connect(lp); lp.connect(g); g.connect(out); }
  // 定音鼓滚奏渐强（beats 8.5–11.5）
  for (let k = 0; k < 12; k++) { const b = 8.5 + k * 0.25; if (!s.live(b, 0.1)) continue; S.drum(ac, out, s.T(b), { v: 0.08 + 0.2 * (k / 11), f0: 66, f1: 48, dur: 0.3, tone: 0.9, noise: 0.14, tau: 0.13 }); }
  // 通电：局部 5.25 → 6.0 上升尖啸（对应画面末 0.55 s 影子泛绿）
  if (s.live(10.5, 1.5)) {
    const tE = s.T(10.5);
    S.sweep(ac, out, tE, 0.7, 150, 2100, { v: 0.2, type: 'sine', curve: 'wob', vib: 0.06, vibHz: 9 });
    S.sweep(ac, out, tE, 0.7, 58, 240, { v: 0.13, type: 'sawtooth', q: 1.6 });
    for (let k = 0; k < 7; k++) perc(s, S.tick, 10.62 + k * 0.19, { v: 0.12 + 0.02 * k, f: 3200 + k * 260 });
    perc(s, S.cymbal, 11.9, { v: 0.12, dur: 0.35, f: 5000 });
  }
}

// =====================================================================
// 15 示波器（t=89）：正弦蜂鸣 + 电子管哼声；局部 2.05–3.86 s 转错旋钮 → 李萨如扭曲 → 弹回
// =====================================================================
function beepWarp(ac, out, t, dur, f0, { v = 0.24 } = {}) {
  const mk = (mult, depth, phase) => {
    const o = ac.createOscillator(); o.type = 'sine';
    const N = 36;
    for (let i = 0; i <= N; i++) {
      const u = i / N; const uu = u * u;
      const wob = 1 + depth * uu * Math.sin(6.283 * (5.2 * u * dur) * 1.9 + phase);
      const f = f0 * mult * wob * (1 - 0.18 * Math.sin(u * Math.PI));
      if (i === 0) o.frequency.setValueAtTime(f, t); else o.frequency.linearRampToValueAtTime(f, t + dur * u);
    }
    return o;
  };
  const e = S.vca(ac, out, t, dur, { peak: v, a: 0.006, s: 0.9, d: 0.05, r: 0.03 });
  for (const [mult, depth, phase, amp] of [[1, 0.16, 0, 1], [1.5, 0.26, 1.7, 0.32], [2, 0.4, 3.1, 0.14]]) { const o = mk(mult, depth, phase); const og = ac.createGain(); og.gain.value = amp; o.connect(og); og.connect(e.g); o.start(t); o.stop(e.end); }
  return e;
}
function s15(ac, out, t0, tMin) {
  const s = new Sec(ac, out, t0, tMin);
  // 电子管哼声（全程）
  if (s.live(0, 12)) S.hum(ac, out, s.T(0), s.D(0, 12) * 1.0, { v: 0.085 });
  const WARP0 = 4.1, WARP1 = 7.72;   // 拍（局部 2.05 s → 3.86 s）
  for (const [m, b, d] of THEME) {
    if (!s.live(b, d)) continue;
    if (b >= WARP0 && b < WARP1) {
      const dEnd = Math.min(b + d, WARP1);
      const dur = Math.max(0.05, s.D(b, dEnd - b) * 0.96);
      beepWarp(ac, out, s.T(b), dur, S.mtof(m), { v: 0.23 });
      if (b + d > WARP1 + 0.02) S.beep(ac, out, s.T(WARP1), m, Math.max(0.05, s.D(WARP1, b + d - WARP1) * 0.95), { v: 0.24 });
    } else S.beep(ac, out, s.T(b), m, Math.max(0.05, s.D(b, d) * 0.93), { v: 0.26, harm: 0.16 });
  }
  if (s.live(WARP0, 0.3)) {
    // 打火 + 拧旋钮的“咔哒”
    S.drum(ac, out, s.T(WARP0), { v: 0.35, f0: 160, f1: 60, dur: 0.18, tone: 0.8, noise: 0.6, nbp: 1800, tau: 0.06 });
    S.hum(ac, out, s.T(WARP0), s.D(WARP0, WARP1 - WARP0), { v: 0.05 });
    // 李萨如“哨音”：两轴不同步 → 双音滑哨
    const tA = s.T(WARP0), dd = s.D(WARP0, WARP1 - WARP0);
    S.sweep(ac, out, tA, dd, 210, 1250, { v: 0.085, type: 'sine', curve: 'wob', vib: 0.22, vibHz: 3.1 });
    S.sweep(ac, out, tA, dd, 320, 1900, { v: 0.05, type: 'sine', curve: 'wob', vib: 0.3, vibHz: 4.3 });
    for (let k = 0; k < 14; k++) perc(s, S.tick, WARP0 + 0.2 + k * 0.24, { v: 0.055 + 0.012 * (k % 3), f: 4200 + (k % 4) * 500 });
    perc(s, S.drum, WARP1, { v: 0.28, f0: 190, f1: 90, dur: 0.14, tone: 0.8, noise: 0.5, nbp: 2000, tau: 0.05 });
  }
  // 扫描刻度（极轻的高频脉冲 + 慢扫）
  for (let k = 0; k < 24; k++) { const b = k * 0.5; if (!s.live(b, 0.05)) continue; S.hat(ac, out, s.T(b), { v: 0.022, f: 9200 }); }
}

// =====================================================================
// 16 8-bit（t=95）：脉冲1 主题 / 脉冲2 分解和弦 / 三角波贝斯 / 噪声鼓；跳跃吃币 1UP
// =====================================================================
function s16(ac, out, t0, tMin) {
  const s = new Sec(ac, out, t0, tMin);
  for (const [m, b, d] of THEME) {
    if (!s.live(b, d)) continue;
    S.chip(ac, out, s.T(b), m, Math.max(0.05, s.D(b, d) * 0.9), { v: 0.27, duty: 0.25, vib: d >= 1 ? 12 : 0 });
  }
  // 脉冲2：16 分分解和弦
  for (let k = 0; k < 48; k++) {
    const b = k * 0.25; if (!s.live(b, 0.1)) continue;
    const r = chordAt(b) + 12; const t3 = triad(chordAt(b)); const pool = [t3[0] + 12, t3[1] + 12, t3[2] + 12, t3[1] + 24];
    S.chip(ac, out, s.T(b), pool[k % 4], 0.11, { v: 0.09, duty: 0.5 });
  }
  // 三角波贝斯
  for (let bar = 0; bar < 3; bar++) {
    const r = chordAt(bar * 4) - 12; const pat8 = [r, r, r + 12, r, r + 7, r, r + 12, r];
    pat8.forEach((m, i) => { const b = bar * 4 + i * 0.5; if (!s.live(b, 0.5)) return; S.chip(ac, out, s.T(b), m, 0.24, { v: 0.25, type: 'triangle' }); });
  }
  // 噪声通道：踩镲 8 分 / 军鼓 / 底鼓三角
  for (let k = 0; k < 24; k++) { const b = k * 0.5; if (!s.live(b, 0.05)) continue; S.chipNoise(ac, out, s.T(b), k % 2 ? 0.035 : 0.055, { v: k % 2 ? 0.045 : 0.065, rate: 2.2, seed: 7 }); }
  for (const b of [1, 3, 5, 7, 9, 11]) if (s.live(b, 0.2)) S.chipNoise(ac, out, s.T(b), 0.12, { v: 0.15, rate: 0.75, seed: 9 });
  for (const b of [0, 2, 4, 6, 8, 10]) if (s.live(b, 0.3)) S.chip(ac, out, s.T(b), 33, 0.09, { v: 0.2, type: 'triangle' });
  // 跳跃（局部 2.25 s = beat 4.5）：脉冲上扫
  if (s.live(4.5, 0.2)) S.sweep(ac, out, s.T(4.5), 0.17, 340, 920, { v: 0.15, type: 'square', curve: 'exp' });
  if (s.live(4.95, 0.95)) S.sweep(ac, out, s.T(4.95), 0.12, 920, 1400, { v: 0.09, type: 'square', curve: 'exp' });
  // 吃金币（局部 2.30–2.54）
  for (const tl of [2.30, 2.36, 2.42, 2.48, 2.54]) { const b = tl * 2; if (!s.live(b, 0.2)) continue; S.chip(ac, out, s.T(b), 88, 0.05, { v: 0.13, duty: 0.25 }); S.chip(ac, out, s.T(b) + 0.048, 95, 0.09, { v: 0.13, duty: 0.25 }); }
  // +200（局部 2.70）
  if (s.live(5.4, 0.3)) { S.chip(ac, out, s.T(5.4), 93, 0.06, { v: 0.11, duty: 0.5 }); S.chip(ac, out, s.T(5.4) + 0.06, 98, 0.12, { v: 0.11, duty: 0.5 }); }
  // 1UP 原创小动��（局部 2.72 起）：D6 F#6 A6 B6 D7 F#7
  const UP = [86, 90, 93, 95, 98, 102];
  UP.forEach((m, i) => { const t = s.T(5.45) + i * 0.058; if (t > tMin) { S.chip(ac, out, t, m, 0.07 + (i === UP.length - 1 ? 0.26 : 0), { v: 0.16, duty: 0.25 }); S.chip(ac, out, t + 0.004, m - 12, 0.07 + (i === UP.length - 1 ? 0.24 : 0), { v: 0.07, duty: 0.5 }); } });
}

// =====================================================================
// 17 早期聊天窗口（t=101）：手机 MIDI 铃声（带通“小喇叭”）+ 消息提示音打击乐 + 打字声 + 窗口抖动
// =====================================================================
function s17(ac, out, t0, tMin) {
  // 小喇叭带通
  const spk = ac.createGain(); spk.connect(out); const hp = S.fil(ac, 'highpass', 520, 0.7), lp = S.fil(ac, 'lowpass', 3500, 0.9);
  const inp = ac.createGain(); inp.connect(hp); hp.connect(lp); lp.connect(spk);
  const s = new Sec(ac, inp, t0, tMin), sOut = new Sec(ac, out, t0, tMin);
  // FM 铃声弹主题
  for (const [m, b, d] of THEME) {
    if (!s.live(b, d)) continue;
    S.fmBell(ac, inp, s.T(b), m, Math.max(0.1, s.D(b, d) * 0.8), { v: 0.3, ratio: 3.5, idx: 1.3, decay: 0.5 });
    S.fmBell(ac, inp, s.T(b) + 0.012, m + 12, Math.max(0.06, s.D(b, d) * 0.6), { v: 0.09, ratio: 2, idx: 1.0, decay: 0.35 });
  }
  // 低音（FM 电钢）
  for (let bar = 0; bar < 3; bar++) { const r = chordAt(bar * 4) - 12; for (const [bb, db] of [[0, 1.4], [1.5, 0.8], [2.5, 0.8], [3.5, 0.4]]) { const b = bar * 4 + bb; if (!s.live(b, db)) continue; S.epFM(ac, inp, s.T(b), r, db * 0.5, { v: 0.24, idx: 0.8, tine: 3, decay: 0.7 }); } }
  // 打击：消息提示音（原创）当镲/反拍 + 低鼓 + 沙锤
  const dingPat = [0.5, 1.5, 2.5, 3.5, 5, 5.5, 6.5, 7.5, 8.5, 9.5, 10.5, 11.5];
  dingPat.forEach((b, i) => { if (!s.live(b, 0.15)) return; S.notif(ac, inp, s.T(b), { v: i % 3 === 0 ? 0.14 : 0.1, f1: i % 2 ? 1175 : 988, f2: i % 2 ? 1568 : 1319, gap: 0.06, dur: 0.075 }); });
  for (let bar = 0; bar < 3; bar++) for (const b of [0, 2]) if (s.live(bar * 4 + b, 0.2)) S.drum(ac, inp, s.T(bar * 4 + b), { v: 0.3, f0: 130, f1: 70, dur: 0.16, tone: 0.9, noise: 0.15, tau: 0.1 });
  for (let k = 0; k < 24; k++) { const b = k * 0.5; if (!s.live(b, 0.05)) continue; S.hat(ac, inp, s.T(b), { v: k % 2 ? 0.045 : 0.03, f: 6500 }); }
  // 打字声（局部 1.55–2.0 s 正在输入）
  for (let tl = 1.56; tl < 2.0; tl += 0.072) { const t = t0 + tl; if (t > tMin) S.tick(ac, inp, t, { v: 0.09, f: 2700 + ((Math.round(tl * 1000)) % 3) * 250 }); }
  // 时间点：0.75 动图到达 / 1.5 消息出现 / 2.3 回复发送 / 2.0 3.0 4.0 5.0 窗口抖动
  if (sOut.live(1.5, 0.1)) S.notif(ac, inp, sOut.T(1.5), { v: 0.2, f1: 1047, f2: 1397, gap: 0.08, dur: 0.1 });
  if (sOut.live(1.5, 0.1)) S.sweep(ac, inp, sOut.T(1.45), 0.07, 520, 880, { v: 0.1, type: 'triangle' });
  if (sOut.live(4.6, 0.15)) { S.sweep(ac, inp, sOut.T(4.55), 0.09, 980, 520, { v: 0.1, type: 'triangle' }); S.tick(ac, inp, sOut.T(4.55), { v: 0.1, f: 3000 }); }
  for (const b of [4, 6, 8, 10]) {
    if (!sOut.live(b, 0.4)) continue;
    const t = sOut.T(b);
    S.drum(ac, out, t, { v: 0.5, f0: 112, f1: 52, dur: 0.22, tone: 0.9, noise: 0.3, nlp: 700, tau: 0.12 });
    S.rattle(ac, out, t, { v: 0.16, dur: 0.14, f: 5200 });
    S.notif(ac, inp, t + 0.02, { v: 0.2, f1: 1245, f2: 1661, gap: 0.06, dur: 0.09 });
    S.notif(ac, inp, t + 0.14, { v: 0.14, f1: 1245, f2: 1661, gap: 0.06, dur: 0.09 });
  }
}

// =====================================================================
// 18 蒸汽波（t=107）：151.2 BPM、+4 半音素材 → 0.7937 倍速磁带（回 120 BPM / D 大调）
// =====================================================================
export async function buildVaporBuffer(sr = 48000) {
  const DUR = 6.3; const oc = new OfflineAudioContext(2, Math.floor(sr * DUR), sr);
  const out = oc.createGain(); out.gain.value = 0.75; out.connect(oc.destination);
  const bl = 60 / 151.2; const T = (b) => b * bl;
  const chords = [[54, 58, 61, 65], [51, 54, 58, 61, 65], [54, 58, 61, 65], [51, 54, 58, 61, 65]];   // F#maj7 / D#m9
  for (let bar = 0; bar < 4; bar++) {
    const ch = chords[bar];
    for (const [bb, db, vel] of [[0, 1.6, 1], [1.5, 1.0, 0.7], [2.5, 0.95, 0.78], [3.25, 0.6, 0.6]]) {
      const tb = bar * 4 + bb; if (tb * bl > DUR - 0.6) continue;
      for (const m of ch) S.epFM(oc, out, T(tb), m, db * bl, { v: 0.115 * vel, idx: 1.35, decay: 1.25 });
    }
    const root = ch[0] - 12;
    for (const [bb, db, m, vel] of [[0, 1.4, root, 1], [1.75, 0.5, root, 0.7], [2.5, 0.85, root + 7, 0.8], [3.5, 0.4, root + 12, 0.6]]) {
      const tb = bar * 4 + bb; if (tb * bl > DUR - 0.3) continue;
      S.bassFretless(oc, out, T(tb), m, db * bl, { v: 0.32 * vel });
    }
    // 轻鼓
    for (const bb of [0, 1.5, 2.5]) { const tb = bar * 4 + bb; if (tb * bl > DUR - 0.3) continue; S.kick(oc, out, T(tb), { v: 0.3, f0: 105, f1: 46, dur: 0.22 }); }
    for (const bb of [1, 3]) {
      const tb = bar * 4 + bb; if (tb * bl > DUR - 0.4) continue; const t = T(tb);
      S.drum(oc, out, t, { v: 0.24, f0: 205, f1: 158, dur: 0.16, tone: 0.5, noise: 0.7, nbp: 1900, tau: 0.1 });
      const n = S.noiseSrc(oc, t, 0.3, { seed: 203 }); const bp = S.fil(oc, 'bandpass', 2400, 0.7); const g = oc.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.15, t + 0.008); g.gain.setValueAtTime(0.14, t + 0.12); g.gain.setTargetAtTime(0.0001, t + 0.135, 0.012); n.connect(bp); bp.connect(g); g.connect(out);
    }
    for (let k = 0; k < 8; k++) { const tb = bar * 4 + k * 0.5; if (tb * bl > DUR - 0.1) continue; S.hat(oc, out, T(tb), { v: k % 2 ? 0.07 : 0.04, f: 7600, open: k % 2 ? 0.05 : 0 }); }
  }
  // FM 萨克斯：主题 +4（F# 大调），加装饰音与三度和声
  for (const [m, b, d] of THEME) {
    const mm = m + 4; const t = T(b) + (d >= 1 ? 0.03 : 0); if (t > DUR - 0.25) break;
    S.saxFM(oc, out, t, mm, Math.max(0.08, d * bl * 0.86), { v: 0.2 });
    if ([4, 6, 8, 9, 10, 11].includes(b)) { const h = diatBelow(mm, 2); S.saxFM(oc, out, t + 0.01, h, Math.max(0.08, d * bl * 0.8), { v: 0.11 }); }
    if (b === 4 || b === 8 || b === 9) S.saxFM(oc, out, t - 0.075, mm + 2, 0.07, { v: 0.1 });
  }
  const buf = await oc.startRendering();
  return buf;
}
function s18Vapor(ac, out, t0, tMin, vapor) {
  const R = 0.7937;
  const g = ac.createGain(); g.connect(out);
  const tIn = t0 - 0.40, tOut = t0 + 6.14;
  const gs = Math.max(tMin, tIn);
  g.gain.setValueAtTime(0.0001, gs); g.gain.linearRampToValueAtTime(0.92, gs + 0.06 <= t0 ? gs + 0.06 : gs + 0.02); g.gain.linearRampToValueAtTime(0.92, t0 + 0.02);
  g.gain.setValueAtTime(0.92, t0 + 5.80); g.gain.linearRampToValueAtTime(0.0001, t0 + 6.10);
  // 磁带链：高通 → 4 kHz 低通 → 晃动延迟（0.5 Hz wow）→ 干/湿（4.2 s 长混响 高湿比）
  const hp = S.fil(ac, 'highpass', 28, 0.7), lp = S.fil(ac, 'lowpass', 4000, 0.75);
  const dl = ac.createDelay(0.05); dl.delayTime.value = 0.004;
  const lfo = ac.createOscillator(); lfo.frequency.value = 0.5; const lg = ac.createGain(); lg.gain.value = 0.0014; lfo.connect(lg); lg.connect(dl.delayTime); lfo.start(gs); lfo.stop(tOut + 0.1);
  const dry = ac.createGain(); dry.gain.value = 0.58;
  const wetS = ac.createGain(); wetS.gain.value = 0.85;
  const conv = ac.createConvolver(); conv.buffer = S.reverbIR(ac, 4.2, 2.1, 0.26, 23);
  hp.connect(lp); lp.connect(dl); dl.connect(dry); dry.connect(g); dl.connect(wetS); wetS.connect(conv); conv.connect(g);
  const mk = () => { const s = ac.createBufferSource(); s.buffer = vapor; s.connect(hp); return s; };
  const matAt = (tau) => R * (tau + 0.6);
  const skipTau = 2.0, resumeTau = 3.0, slice = 0.25 * R;
  const lead = tMin - t0;
  const safeStop = (s, t) => s.stop(Math.max(s.__st || 0, t, (s.__st || tMin) + 0.03));
  if (lead < skipTau - 0.02) {
    const a = mk(); const st = Math.max(tMin, tIn); a.__st = st;
    a.playbackRate.setValueAtTime(1.0, st); a.playbackRate.linearRampToValueAtTime(R, Math.max(st + 0.02, t0 + 0.30));
    a.start(st, Math.min(Math.max(0, matAt(Math.max(0, st - t0))), vapor.duration - 0.3)); a.stop(t0 + skipTau + 0.01);
    const m0 = matAt(skipTau);
    const b = mk(); b.playbackRate.value = R; b.loop = true; b.loopStart = m0; b.loopEnd = m0 + slice; b.start(t0 + skipTau, m0); b.stop(t0 + resumeTau + 0.01);
    const c = mk(); c.playbackRate.setValueAtTime(R, t0 + resumeTau); c.playbackRate.setValueAtTime(R, t0 + 5.76); c.playbackRate.linearRampToValueAtTime(1.0, t0 + 6.02);
    c.start(t0 + resumeTau, m0); c.stop(Math.min(t0 + 6.16, CUR_TMAX + 0.25));
  } else {
    const c = mk(); const st = Math.max(tMin, t0); c.playbackRate.setValueAtTime(R, st);
    if (st < t0 + 5.78) { c.playbackRate.setValueAtTime(R, t0 + 5.76); c.playbackRate.linearRampToValueAtTime(1.0, t0 + 6.02); }
    c.start(st, Math.min(matAt(Math.min(lead, 5.9)), vapor.duration - 0.6)); c.stop(Math.min(t0 + 6.16, CUR_TMAX + 0.25));
  }
  // 磁带底噪
  const hz = S.noiseSrc(ac, gs, 6.6, { seed: 211 }); const hf = S.fil(ac, 'highpass', 4500, 0.7), hl = S.fil(ac, 'lowpass', 9500, 0.7); const hg = ac.createGain(); hg.gain.value = 0.013; hz.connect(hf); hf.connect(hl); hl.connect(hg); hg.connect(g);
}

// =====================================================================
// 19 竖屏短视频（t=113）：短促流行节拍（四踩底鼓 / 拍手 / 合成贝斯 / 超锯齿和弦 / 主旋律）
// =====================================================================
function s19(ac, out, t0, tMin) {
  const s = new Sec(ac, out, t0, tMin);
  pat(s, S.kick, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], { v: 0.5, f0: 128, f1: 48, dur: 0.26 });
  pat(s, S.clap, [1, 3, 5, 7, 9, 11], { v: 0.26, f: 1400 });
  for (let k = 0; k < 24; k++) { const b = k * 0.5; if (!s.live(b, 0.1)) continue; S.hat(ac, out, s.T(b), { v: k % 2 ? 0.075 : 0.04, open: k % 2 ? 0.07 : 0, f: 8200 }); }
  for (let k = 0; k < 48; k++) { const b = k * 0.25 + 0.125; if (!s.live(b, 0.05)) continue; S.hat(ac, out, s.T(b), { v: 0.022, f: 9600 }); }
  // 合成贝斯（锯齿 + 短门）
  for (let bar = 0; bar < 3; bar++) {
    const r = chordAt(bar * 4) - 12; const pat8 = [r, r, r + 12, r, r + 7, r, r + 12, r + 7];
    pat8.forEach((m, i) => { const b = bar * 4 + i * 0.5; if (!s.live(b, 0.5)) return; S.chip(ac, out, s.T(b), m, 0.2, { v: 0.24, duty: 0.5 }); });
  }
  // 超锯齿和弦
  for (let bar = 0; bar < 3; bar++) {
    const t3 = triad(chordAt(bar * 4)); const ch = [t3[0] + 12, t3[1] + 12, t3[2] + 12, t3[0] + 24];
    for (const [bb, db, v] of [[0, 0.85, 0.16], [1.5, 0.3, 0.13], [2.5, 0.55, 0.14], [3.5, 0.25, 0.11]]) { const b = bar * 4 + bb; if (!s.live(b, db)) continue; S.stab(ac, out, s.T(b), ch, Math.max(0.06, s.D(b, db)) * 0.9, { v, bright: 3600 }); }
  }
  // 主旋律：脉冲 + 人声切片
  them(s, S.chip, { v: 0.19, duty: 0.5, vib: 10 }, { ds: 0.85 });
  them(s, S.vocalChop, { v: 0.1 }, { ds: 0.8, range: [4, 12], oct: 0 });
  // “hey” 切片 + 强拍点赞爆点（局部 2.0 s = beat 4）+ 进度条走完 whoosh（局部 5.9 s）
  for (const b of [1.5, 3.5, 5.5, 7.5, 9.5, 11.5]) perc(s, (ac2, o, t) => S.vocalChop(ac2, o, t, 69, 0.13, { v: 0.17 }), b);
  if (s.live(4, 2)) { S.cymbal(ac, out, s.T(4), { v: 0.16, dur: 1.5, f: 5600 }); S.notif(ac, out, s.T(4), { v: 0.24, f1: 1319, f2: 1760, gap: 0.07, dur: 0.11 }); S.sweep(ac, out, s.T(3.6), 0.36, 260, 1150, { v: 0.11, type: 'sine' }); }
  if (s.live(11.7, 0.3)) S.sweep(ac, out, s.T(11.7), 0.28, 620, 170, { v: 0.1, type: 'sine' });
}

// =====================================================================
// 20 代码美学（t=119）：干净钢琴 + 合成器垫 + 竖琴/钢片琴微光 + 键击与完成提示音
// =====================================================================
function s20(ac, out, t0, tMin) {
  const s = new Sec(ac, out, t0, tMin);
  them(s, S.piano, { v: 0.35, bright: 1.05, decay: 1.05 }, { ds: 0.8 });
  them(s, S.epFM, { v: 0.1, idx: 1.2, decay: 1.4 }, { ds: 0.9, oct: 1 });
  // 左手分解
  for (let k = 0; k < 24; k++) {
    const b = k * 0.5; if (!s.live(b, 0.4)) continue;
    const r = chordAt(b) + 12; const arp = [r - 12, r - 5, r, r + 4, r + 7, r + 4, r, r - 5];
    S.piano(ac, out, s.T(b), arp[k % 8], 0.55, { v: 0.11 + (k % 4 === 0 ? 0.025 : 0), bright: 0.85, decay: 0.9 });
  }
  // 合成器垫：每小节和弦
  padChord(s, S.epFM, 0, 4, [62, 66, 69, 73], { v: 0.075, idx: 0.9, decay: 2.2 }, 1.0);
  padChord(s, S.epFM, 4, 4, [59, 62, 66, 71], { v: 0.075, idx: 0.9, decay: 2.2 }, 1.0);
  padChord(s, S.epFM, 8, 4, [62, 66, 69, 74], { v: 0.085, idx: 0.9, decay: 2.2 }, 1.0);
  // 钢片琴微光
  for (const [b, m, v] of [[1.5, 86, 0.075], [3.5, 90, 0.08], [5.5, 93, 0.075], [7.5, 90, 0.07], [9.5, 86, 0.07]]) if (s.live(b, 1)) S.bell(ac, out, s.T(b), m, 1.2, { v, kind: 'celesta', decay: 1.0 });
  // 键击声（局部 0 → 4.9 s，合成器轻触）
  for (let k = 0; k < 88; k++) {
    const tl = 0.04 + k * 0.055 + ((k * 37) % 11) * 0.0018; if (tl > 4.88) break;
    const t = t0 + tl; if (t <= tMin) continue;
    S.tick(ac, out, t, { v: 0.02 + 0.024 * (((k * 13) % 7) / 7), f: 2100 + ((k * 7) % 5) * 220 });
  }
  // 完成提示音（局部 5.45 s）：两声清亮钢片琴 + 和弦轻扫
  if (s.live(10.9, 0.4)) {
    S.bell(ac, out, s.T(10.9), 86, 1.6, { v: 0.14, kind: 'celesta', decay: 1.3 });
    S.bell(ac, out, s.T(10.9) + 0.095, 93, 1.6, { v: 0.12, kind: 'celesta', decay: 1.3 });
  }
  for (let k = 0; k < 8; k++) { const b = 10 + k * 0.25; if (!s.live(b, 0.2)) continue; S.piano(ac, out, s.T(b), 74 + [0, 4, 7, 12, 14, 12, 7, 4][k] - 0, 0.4, { v: 0.045 + k * 0.008, bright: 0.9 }); }
  for (let k = 0; k < 24; k++) { const b = k * 0.5; if (!s.live(b, 0.05)) continue; S.shaker(ac, out, s.T(b), { v: 0.018 + (k % 2 ? 0.01 : 0), f: 6000 }); }
}

// =====================================================================
// Outro（12 s = 24 拍）：所有时代乐器齐奏主题 → 推镜渐弱 → 只剩一声车铃
// =====================================================================
function outroMusic(ac, out, t0, tMin) {
  const s = new Sec(ac, out, t0, tMin);
  // 渐弱包络（局部 4.2 s = beat 8.4 推镜开始；9.9 s 收尽）
  const g = ac.createGain(); g.connect(out);
  g.gain.setValueAtTime(0.0001, s.T(0)); g.gain.linearRampToValueAtTime(1, s.T(0) + 0.02);
  g.gain.setValueAtTime(1, t0 + 4.2); g.gain.linearRampToValueAtTime(0.6, t0 + 6.0); g.gain.linearRampToValueAtTime(0.0001, t0 + 9.9);
  const so = new Sec(ac, g, t0, tMin);
  // —— 齐奏主题（beats 0–12）——
  them(so, S.chant, { v: 0.13, vowel: 'oh', vib: 20, n: 2 }, { oct: -1, ds: 0.95 });
  them(so, S.ksPlay, { v: 0.16, bright: 0.56, t60: 1.2, pick: 0.28, lp: 2300, detune: -6 }, { ds: 0.85, ring: 0.1 });
  them(so, S.bell, { v: 0.16, kind: 'bronze', decay: 1.1 }, { oct: -1, ds: 0.7, ring: 0 });
  them(so, S.ksPlay, { v: 0.16, bright: 0.84, t60: 0.85, pick: 0.1, body: 540 }, { ds: 0.85 });
  them(so, S.ksPlay, { v: 0.15, bright: 0.45, t60: 1.8, pick: 0.3, lp: 1600 }, { oct: -1, ds: 1.0, ring: 0.2 });
  them(so, S.flute, { v: 0.13, kind: 'dizi' }, { ds: 0.88 });
  them(so, S.flute, { v: 0.14, kind: 'ocarina' }, { ds: 0.88 });
  them(so, S.ksPlay, { v: 0.15, bright: 0.9, t60: 1.4, pick: 0.09, body: 430, buzz: 0.4 }, { ds: 0.86 });
  them(so, S.flute, { v: 0.13, kind: 'xiao' }, { oct: -1, ds: 0.95 });
  them(so, S.bell, { v: 0.14, kind: 'gamelan', decay: 0.75 }, { ds: 0.75, durMax: 0.42 });
  them(so, S.ksPlay, { v: 0.15, bright: 0.88, t60: 0.55, pick: 0.07, body: 620, buzz: 0.3 }, { ds: 0.82 });
  them(so, S.strings, { v: 0.16, bright: 2300, det: 8, vib: 7, vibHz: 5.4, layer: 0 }, { ds: 0.92 });
  them(so, S.strings, { v: 0.12, bright: 820, det: 5, vib: 5, layer: 0 }, { oct: -1, ds: 0.94 });
  them(so, S.piano, { v: 0.16, bright: 1.0, decay: 0.95 }, { ds: 0.8 });
  them(so, S.organ, { v: 0.1, bright: 0.9 }, { ds: 0.95, oct: -1 });
  them(so, S.beep, { v: 0.075, harm: 0.14 }, { ds: 0.85 });
  them(so, S.chip, { v: 0.085, duty: 0.25 }, { ds: 0.82 });
  them(so, S.fmBell, { v: 0.1, ratio: 3.5, idx: 1.2, decay: 0.5 }, { ds: 0.8 });
  them(so, S.saxFM, { v: 0.1 }, { ds: 0.86 });
  them(so, S.epFM, { v: 0.12, idx: 1.3, decay: 1.2 }, { ds: 0.9 });
  them(so, S.flute, { v: 0.1, kind: 'bansuri' }, { ds: 0.84, oct: 1, range: [8, 12] });
  // —— 低音声部（根音随和声：D / B / D）——
  for (const [bb, m] of [[0, 38], [4, 35], [8, 38]]) if (so.live(bb, 4)) S.drone(ac, g, so.T(bb), so.D(bb, 4) * 0.99, m, { v: 0.2, bright: 420, a: 0.06, r: 0.12, saw: 0.55 });
  // —— 齐奏打击 ——
  pat(so, S.kick, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], { v: 0.3, f0: 118, f1: 46, dur: 0.24 });
  pat(so, S.clap, [1, 3, 5, 7, 9, 11], { v: 0.13, f: 1400 });
  for (let k = 0; k < 24; k++) { const b = k * 0.5; if (!so.live(b, 0.1)) continue; S.shaker(ac, g, so.T(b), { v: k % 2 ? 0.045 : 0.07, f: 5200 }); }
  pat(so, (ac2, o, t) => S.gong(ac2, o, t, { v: 0.26, f: S.mtof(38), dur: 4.0 }), [0]);
  pat(so, S.drum, [0, 4, 8], { v: 0.3, f0: 90, f1: 55, dur: 0.5, tone: 0.85, noise: 0.25, nlp: 540, tau: 0.32 });
  pat(so, S.luogu, [3.5, 7.5, 11.5], { v: 0.1, f: 600, dur: 0.4 });
  pat(so, S.clapper, [0, 1.5, 3, 4.5, 6, 7.5, 9, 10.5], { v: 0.1, f: 1750, ring: 0.016 });
  // —— 渐弱段（beats 12–20）：长和弦 + 钢琴下行分解 ——
  padChord(so, S.strings, 12, 8, [50, 57, 62, 66, 69], { v: 0.1, bright: 1300, det: 6, vib: 5, a: 0.15, r: 0.6, layer: 0 }, 0.95);
  padChord(so, S.organ, 12, 8, [38, 50], { v: 0.08, bright: 0.8, sub: 0 }, 0.95);
  padChord(so, S.epFM, 12, 8, [62, 66, 69, 74], { v: 0.08, idx: 1.0, decay: 2.4 }, 0.95);
  padChord(so, S.flute, 12, 8, [74, 69], { v: 0.07, kind: 'bansuri' }, 0.97);
  [[12, 74], [13, 69], [14, 66], [15, 62], [16, 57], [17, 62]].forEach(([b, m], i) => { if (so.live(b, 1)) S.piano(ac, g, so.T(b), m, 0.9, { v: 0.15 - i * 0.012, bright: 0.9, decay: 1.0 }); });
  if (so.live(12, 5)) S.gong(ac, g, so.T(12), { v: 0.16, f: S.mtof(38), dur: 4.2 });
  if (so.live(12.5, 1)) S.bell(ac, g, so.T(12.5), 86, 1.6, { v: 0.07, kind: 'celesta', decay: 1.4 });
  if (so.live(14.5, 1)) S.bell(ac, g, so.T(14.5), 81, 1.6, { v: 0.055, kind: 'celesta', decay: 1.4 });
  // —— 闪光灯咔嚓（局部 4.5 / 5.0 / 5.5 / 6.0 s = beats 9,10,11,12），干声直出 ——
  const sd = new Sec(ac, out, t0, tMin);
  for (const tl of [4.5, 5.0, 5.5, 6.0]) { const b = tl * 2; if (sd.live(b, 0.1)) S.shutter(ac, out, sd.T(b), { v: 0.3 }); }
  // —— 最后一拍：鹈鹕掠过（局部 10.2 s）与一声车铃（局部 10.32 s），之后全静 ——
  if (sd.live(20.3, 0.5)) S.noiseSrc && (() => { const t = sd.T(20.3); const n = S.noiseSrc(ac, t, 0.5, { seed: 401 }); const bp = S.fil(ac, 'bandpass', 700, 0.8); const ng = ac.createGain(); ng.gain.setValueAtTime(0.0001, t); ng.gain.linearRampToValueAtTime(0.06, t + 0.12); ng.gain.setTargetAtTime(0.0001, t + 0.2, 0.08); n.connect(bp); bp.connect(ng); ng.connect(out); })();
  if (sd.live(20.64, 0.5)) S.bikeBell(ac, out, sd.T(20.64), { v: 0.44, f: 2260, strikes: 2, gap: 0.125, ring: 1.25 });
}

// =====================================================================
// 总调度
// =====================================================================
const SCENES_FN = [s01, s02, s03, s04, s05, s06, s07, s08, s09, s10, s11, s12, s13, s14, s15, s16, s17, null, s19, s20];

export async function scheduleFilm(ac, dest, { startAt = 0, from = 0, to = TOTAL, vapor = null } = {}) {
  // 实时预览从块中间起播时，startAt 可能为负（块头已过去）：把窗口左端同步前移，映射不变且不向 AudioContext 排负时刻
  if (startAt < 0) { from += (0.0005 - startAt); startAt = 0.0005; }
  CUR_TMAX = startAt + (to - from);
  const master = ac.createGain(); master.gain.value = 1.0;
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -6; comp.knee.value = 20; comp.ratio.value = 2.0; comp.attack.value = 0.008; comp.release.value = 0.25;
  const lim = ac.createDynamicsCompressor(); lim.threshold.value = -1.5; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.06;
  master.connect(comp); comp.connect(lim); lim.connect(dest);
  const conv = ac.createConvolver(); conv.buffer = S.reverbIR(ac, 2.6, 3.0, 0.32, 17);
  const revOut = ac.createGain(); revOut.gain.value = 0.85; conv.connect(revOut); revOut.connect(master);
  const bus = (wet = 0, gain = 1) => { const g = ac.createGain(); g.gain.value = gain; g.connect(master); if (wet) { const sg = ac.createGain(); sg.gain.value = wet; g.connect(sg); sg.connect(conv); } return g; };
  const tMap = (x) => startAt + (x - from);
  const tMin = startAt + 0.001;

  // Intro
  introMusic(ac, bus(0.32, 1.050), tMap(0), tMin);
  // 逐格响度配平系数（由 audio-report 逐版块 RMS 实测反算，目标 −14 dBFS）
  const SGAIN = [0.871, 1.429, 0.901, 1.120, 1.420, 0.638, 0.520, 0.923, 0.720, 1.600, 1.189, 2.000, 1.413, 0.977, 0.923, 1.060, 1.084, 0.560, 1.259, 0.660];
  // 20 格
  for (let i = 0; i < N; i++) {
    const t0 = tMap(sceneStart(i));
    if (i === 17) { s18Vapor(ac, bus(0, 0.760), t0, tMin, vapor); continue; }
    const wet = [0.16, 0.22, 0.24, 0.2, 0.3, 0.2, 0.2, 0.2, 0.32, 0.24, 0.18, 0.3, 0.3, 0.3, 0.12, 0.0, 0.06, 0, 0.14, 0.26][i];
    const gain = SGAIN[i];
    SCENES_FN[i](ac, bus(wet, gain), t0, tMin);
  }
  // 贯穿全片的车铃与链条声
  const gp = bus(0.12, 1.0);
  for (let i = 0; i < N; i++) {
    const sc = new Sec(ac, gp, tMap(sceneStart(i)), tMin);
    const bells = [1, 1.06, 0.94, 1.03, 0.9, 1, 1.08, 0.95, 0.9, 0.93, 1.04, 0.92, 1, 0.86, 1.02, 1.08, 1, 0.96, 1.05, 0.94];
    if (sc.live(0, 1)) S.bikeBell(ac, gp, sc.T(0), { v: i === 8 ? 0.09 : 0.145, f: 2260 * bells[i], strikes: i === 8 ? 1 : 2, gap: 0.105, ring: 0.85 });
    if (i === 5 || i === 8 || i === 13 || i === 14) continue;
    for (let k = 0; k < 24; k++) {
      const b = k * 0.5 + 0.25; if (!sc.live(b, 0.05)) continue;
      const v = (i === 15 || i === 16) ? 0.026 : 0.034; S.chainTick(ac, gp, sc.T(b), { v: v * (k % 2 ? 0.8 : 1.15), f: 4500 + (k % 4) * 330 });
    }
  }
  // Outro
  outroMusic(ac, bus(0.3, 0.830), tMap(OUTRO_START), tMin);
  return master;
}
