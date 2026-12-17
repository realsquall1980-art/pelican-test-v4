// 唯一时间源：BPM、小节、版块起止、版块表。画面 / 镜头 / 字幕 / 配乐只从这里取时间。
// 120 BPM → 一拍 0.5 s；一小节（4 拍）2 s；脚踏一圈 = 两拍 = 1 s（跨版块连续，不重置）。
export const BPM = 120;
export const BEAT = 60 / BPM;
export const BAR = BEAT * 4;
export const INTRO_START = 0;
export const INTRO_END = BAR * 2.5;            // 5 s
export const SCENE_DUR = BAR * 3;              // 每版块 3 小节 = 6 s
export const SCENES_START = INTRO_END;         // 5 s
export const N = 20;
export const OUTRO_START = SCENES_START + SCENE_DUR * N;   // 125 s
export const OUTRO_DUR = BAR * 6;              // 12 s
export const TOTAL = OUTRO_START + OUTRO_DUR;  // 137 s = 2:17
export const FPS = 60;

// 20 个版块（按年代；名字 / 年代照抄用户原文）
export const SCENES = [
  { zh: '撒哈拉岩画',    en: 'Sahara Rock Art',        year: '约前4000' },
  { zh: '埃及壁画',      en: 'Egyptian Mural',         year: '约前1300' },
  { zh: '汉画像石拓片',  en: 'Han Stone Rubbing',      year: '约100' },
  { zh: '唐代白描',      en: 'Tang Line Drawing',      year: '约750' },
  { zh: '宋代山水',      en: 'Song Landscape',         year: '约1000' },
  { zh: '清明上河图',    en: 'Qingming Scroll',        year: '约1100' },
  { zh: '玛雅抄本',      en: 'Maya Codex',             year: '约1200' },
  { zh: '莫卧儿细密画',  en: 'Mughal Miniature',       year: '约1600' },
  { zh: '八大山人写意',  en: 'Bada Shanren',           year: '约1690' },
  { zh: '爪哇皮影戏',    en: 'Wayang Kulit',           year: '约1800' },
  { zh: '浮世绘',        en: 'Ukiyo-e',                year: '1830s' },
  { zh: '星月夜',        en: 'The Starry Night',       year: '1889' },
  { zh: '呐喊',          en: 'The Scream',             year: '1893' },
  { zh: '诺斯费拉图',    en: 'Nosferatu',              year: '1922' },
  { zh: '示波器矢量图',  en: 'Oscilloscope',           year: '1950s' },
  { zh: '8-bit 像素游戏', en: '8-bit Game',            year: '1980s' },
  { zh: '早期聊天窗口',  en: 'Chat Window',            year: '2000s' },
  { zh: '蒸汽波',        en: 'Vaporwave',              year: '2010s' },
  { zh: '竖屏短视频',    en: 'Vertical Short Video',   year: '2020s' },
  { zh: '代码美学',      en: 'Code Aesthetics',        year: '2020s' },
];

export function segment(t) {
  if (t < INTRO_END) return { kind: 'intro', index: -1, local: t, global: t };
  if (t >= OUTRO_START) return { kind: 'outro', index: -1, local: t - OUTRO_START, global: t };
  const idx = Math.min(N - 1, Math.floor((t - SCENES_START) / SCENE_DUR));
  return { kind: 'scene', index: idx, local: t - (SCENES_START + idx * SCENE_DUR), global: t };
}
export const sceneStart = (i) => SCENES_START + i * SCENE_DUR;
export const beatIndex = (t) => Math.floor(t / BEAT + 1e-9);
export const onBeat = (t, eps = 0.03) => Math.abs(t / BEAT - Math.round(t / BEAT)) < eps;
// 版块第 2 小节中点 = 该格「梗 / 高光」时刻
export const jokeTime = (i) => sceneStart(i) + SCENE_DUR * 0.5;
