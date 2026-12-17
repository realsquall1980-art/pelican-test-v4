// 原创主题旋律（D 大调，12 拍 = 一小节组 3 小节 = 一个版块正好一遍）。全片 20 种配器都奏它。
// 音符写法 [midi, 起始拍, 时值拍]。和弦根音按 3 小节循环 [D3, B2, D3]。
export const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

export const THEME = [
  [69, 0.0, 0.5], [74, 0.5, 0.5], [78, 1.0, 1.0], [76, 2.0, 0.5], [74, 2.5, 0.5], [71, 3.0, 1.0],
  [69, 4.0, 0.5], [71, 4.5, 0.5], [74, 5.0, 0.5], [76, 5.5, 0.5], [78, 6.0, 1.0], [81, 7.0, 1.0],
  [79, 8.0, 0.5], [78, 8.5, 0.5], [76, 9.0, 0.5], [74, 9.5, 0.5], [71, 10.0, 0.5], [69, 10.5, 0.5], [74, 11.0, 1.0],
];
export const CHORDS = [50, 47, 50];   // D3 / B2 / D3

// 绝对秒 t0 起奏一遍主题（可重复 repeats 遍）：返回 [{midi, t, dur(秒), beat}]
export function themeNotesAt(t0, repeats = 1, phaseBeats = 0) {
  const out = [];
  for (let r = 0; r < repeats; r++) {
    for (const [m, b, d] of THEME) {
      const bAbs = b + phaseBeats + r * 12;
      out.push({ midi: m, t: t0 + bAbs * 0.5, dur: d * 0.5, beat: bAbs });
    }
  }
  return out;
}
// 小节（0..2）→ 和弦根音
export const chordAt = (barIdx) => CHORDS[((barIdx % 3) + 3) % 3];
