// 《鹈鹕测试》v4 交付验收（全部真实执行，PASS/FAIL 逐项）。
//   node tools/verify.mjs [--fast] [--out out/p4/verify.txt]
import puppeteer from 'puppeteer-core';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { serve } from './http.mjs';
import { TOTAL, SCENES, SCENES_START, SCENE_DUR, OUTRO_START, N, sceneStart } from '../src/beat/timeline.js';
import { THEME } from '../src/beat/theme.js';
import { CAPS } from '../src/captions.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const argv = process.argv.slice(2);
const FAST = argv.includes('--fast');
const lines = []; let pass = 0, fail = 0;
const out = (s = '') => { console.log(s); lines.push(s); };
function check(name, ok, detail = '') { if (ok) pass++; else fail++; out(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`); }
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const WAV = 'audio/out/film_mix.wav', MP4 = 'out/pelican-test.mp4';
function ff(args) { const r = spawnSync('ffmpeg', ['-hide_banner', ...args], { encoding: 'utf8', maxBuffer: 1 << 26 }); return r; }
function vol(wav, ss, dur, filt) {
  const r = ff(['-nostats', '-ss', ss.toFixed(2), '-t', dur.toFixed(2), '-i', path.join(root, wav), '-af', (filt ? filt + ',' : '') + 'volumedetect', '-f', 'null', '-']);
  const m = /mean_volume: (-?[\d.]+) dB/.exec(r.stderr); return m ? parseFloat(m[1]) : null;
}
const hasWav = fs.existsSync(path.join(root, WAV)), hasMp4 = fs.existsSync(path.join(root, MP4));

out(`# 《鹈鹕测试》v4 verify  ${new Date().toISOString()}`);
out(`root=${root}  fast=${FAST}\n`);

// ---------- 1. 静态 ----------
out('## 1. 静态检查');
{
  let missing = [];
  for (let i = 0; i < N; i++) { const p = `src/scenes/scene${String(i + 1).padStart(2, '0')}.js`; if (!fs.existsSync(path.join(root, p))) missing.push(p); }
  check('20 个场景文件齐全', missing.length === 0, missing.join(','));
  const sceneSrc = SCENES.map((_, i) => read(`src/scenes/scene${String(i + 1).padStart(2, '0')}.js`));
  check('每格都有 draw 或 takeover 导出（19 竖屏为整屏接管）', sceneSrc.every((s) => /export (function|const) (draw|takeover)/.test(s)));
  check('场景平均行数 ≥ 150（非占位）', sceneSrc.reduce((a, s) => a + s.split('\n').length, 0) / N >= 150, `avg=${(sceneSrc.reduce((a, s) => a + s.split('\n').length, 0) / N).toFixed(0)}`);
  check('时间轴：TOTAL=137, 20 格×6 s, Outro 自 125 s', TOTAL === 137 && SCENE_DUR === 6 && N === 20 && OUTRO_START === 125 && SCENES_START === 5);
  check('主题旋律 12 拍 = 3 小节 × 4 拍', Math.max(...THEME.map(([_, b, d]) => b + d)) === 12);
  // 所有 src/*.js 确定性：禁 Math.random / Date.now / new Date
  const srcFiles = [];
  (function walk(d) { for (const e of fs.readdirSync(path.join(root, d), { withFileTypes: true })) { const p = d + '/' + e.name; if (e.isDirectory()) walk(p); else if (/\.(js|mjs|html)$/.test(e.name)) srcFiles.push(p); } })('src');
  const nondet = srcFiles.filter((p) => /Math\.random\s*\(|Date\.now\s*\(|new Date\s*\(/.test(read(p)) && !p.endsWith('index.html'));
  check('src 无 Math.random / Date.now（纯函数 renderAt(t)）', nondet.length === 0, nondet.join(','));
  // 无外部媒体素材：src 下除 audio/out 外无 wav/mp3/png/jpg
  const media = [];
  (function walk(d) { for (const e of fs.readdirSync(path.join(root, d), { withFileTypes: true })) { const p = d + '/' + e.name; if (e.isDirectory()) { if (!p.startsWith('src/audio/out')) walk(p); } else if (/\.(wav|mp3|ogg|flac|aac|m4a|png|jpe?g|gif|webp|mp4|webm|mov)$/i.test(e.name)) media.push(p); } })('src');
  check('src 内无位图/音频/视频素材（全代码生成）', media.length === 0, media.join(','));
  const html = read('index.html');
  check('index.html 无 <img>/<audio>/<video> 外链素材', !/<img\b|<audio\b|<video\b/i.test(html));
  const allCode = srcFiles.map(read).join('\n') + html + read('audio.html');
  check('代码无外部网络请求（http(s) 仅 SVG 命名空间）', (allCode.match(/https?:\/\/[^\s"'`)]+/g) || []).every((u) => u.startsWith('http://www.w3.org/')));
  check('音频引擎存在：synth/score/offline/realtime 四件', ['src/audio/synth.js', 'src/audio/score.js', 'src/audio/offline.js', 'src/audio/realtime.js'].every((p) => fs.existsSync(path.join(root, p))));
  const synthSrc = read('src/audio/synth.js');
  check('synth.js 无外部音频加载（无 fetch/decodeAudioData/new Audio）', !/fetch\s*\(|decodeAudioData|new Audio\s*\(/.test(synthSrc));
  // 虚构界面 / 版权红线：真实品牌与角色名不得出现
  const forbidden = ['微信', 'WeChat', '抖音', 'TikTok', '快手', '小红书', 'Instagram', 'Twitter', 'YouTube', '哔哩哔哩', 'bilibili', '任天堂', 'Nintendo', 'Mario', '马里奥', '塞尔达', 'Pokemon', '宝可梦', '超级玛丽', 'QQ', 'WhatsApp', 'Telegram', 'Discord', 'Windows', 'Microsoft', 'Apple', 'Google', 'Android'];
  const hits = [];
  for (const p of [...srcFiles.filter((x) => x.startsWith('src/scenes/')), 'src/audio/score.js', 'src/intro.js', 'src/outro.js', 'src/titles.js', 'src/captions.js']) { const t = read(p); for (const w of forbidden) if (t.includes(w)) hits.push(`${p}:${w}`); }
  check('版块/配乐文案无真实品牌与受保护角色名', hits.length === 0, hits.join(','));
  check('虚构界面名在位：小鸽通（17）· 闪拍（19）', read('src/scenes/scene17.js').includes('小鸽通') && read('src/scenes/scene19.js').includes('闪拍'));
  const intro = read('src/intro.js'), captions = read('src/captions.js'), titles = read('src/titles.js');
  check('片头两条字幕 + 虚构出处', intro.includes('人类自古以来就痴迷于画鹈鹕骑自行车') && intro.includes('早在自行车被发明之前') && intro.includes('鹈鹕骑行艺术通史'));
  const titleRefs = titles.includes('meta.zh') && titles.includes('meta.en') && titles.includes('meta.year');
  check('20 张标题卡数据齐全（titles.js 逐格读 timeline 的中文名/英文名/年代，20 套时代牌配置）', titleRefs && Object.keys(SCENES).length === 20 && (titles.match(/^\s{2}\d+: \{/gm) || []).length === 20, `cards=${(titles.match(/^\s{2}\d+: \{/gm) || []).length}`);
  check('20 格中英双语字幕齐全（captions.js：20 条，每条 zh+en 非空）', CAPS.length === 20 && CAPS.every((c) => Array.isArray(c) && c.length === 2 && c[0].length > 6 && c[1].length > 8) && SCENES.every((s) => s.zh && s.en && s.year), `CAPS=${CAPS.length}`);
  const outro = read('src/outro.js');
  check('Outro 文案：20 份答卷 / 尚未发表评论 / 一声车铃', outro.includes('20 份答卷') && outro.includes('尚未发表评论') && outro.includes('车铃'));
  check('第三方声明与许可文件齐全', ['THIRD_PARTY_NOTICES.md', 'LICENSE', 'LICENSE-MEDIA.md', 'README.md'].every((p) => fs.existsSync(path.join(root, p))));
  check('vendor 里 p5.js 与 p5.brush 许可随附', fs.existsSync(path.join(root, 'vendor/p5-license.txt')) && fs.existsSync(path.join(root, 'vendor/p5.brush-LICENSE.md')));
  check('无参考仓库代码/资产（仓库内无 meme67 文件、无 /tmp 引用）', !srcFiles.some((p) => /meme67/i.test(read(p))) && !srcFiles.some((p) => /\/tmp\/pelican-ref/.test(read(p))));
  const briefs = fs.existsSync(path.join(root, 'briefs')) ? fs.readdirSync(path.join(root, 'briefs')).filter((f) => /^\d\d-/.test(f)) : [];
  check('20 份美术简报齐全（briefs/）', briefs.length === 20, `got ${briefs.length}`);
}

// ---------- 2. 确定性（无头渲染两遍，逐像素比对） ----------
out('\n## 2. 确定性：同一 t 两次独立加载渲染逐像素一致');
const { server, url } = await serve(root);
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, protocolTimeout: 900000, args: ['--no-sandbox', '--ignore-gpu-blocklist', '--disable-gpu-rasterization', '--font-render-hinting=none'] });
const times = FAST ? [3.1, 13.4, 51.6, 92.4, 109.6, 129.9] : [3.1, 13.4, 26.4, 51.6, 79.2, 88.7, 92.4, 104.6, 109.6, 116.2, 124.4, 129.9];
async function shotAt(t) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await page.goto(url('/index.html?render=1'), { waitUntil: 'load' });
  await page.waitForFunction('window.__ready && window.__ready()', { timeout: 120000 });
  await page.evaluate(async (tt) => { await window.__seek(tt); }, t);
  const buf = await page.screenshot({ type: 'png' });
  await page.close();
  return { h: crypto.createHash('sha256').update(buf).digest('hex').slice(0, 16), errs };
}
let detOk = true; const det = [];
for (const t of times) {
  const a = await shotAt(t), b = await shotAt(t);
  const same = a.h === b.h && a.errs.length === 0 && b.errs.length === 0;
  if (!same) detOk = false;
  det.push(`${t}:${a.h}${same ? '=SAME' : '!=DIFF(' + b.h + ')'}`);
}
check(`确定性 ${times.length} 个时点（两次加载同一 t 截图 SHA-256 相同，errors=0）`, detOk, det.join(' '));
await browser.close(); server.close();

// ---------- 2b. 预览页实时音频（index.html 点播放 → AudioContext 时钟推进）----------
out('\n## 2b. 预览页实时播放（无头 Chrome 点「播放」）');
{
  const { server: s2, url: u2 } = await serve(root);
  const b2 = await puppeteer.launch({ executablePath: CHROME, headless: true, protocolTimeout: 300000, args: ['--no-sandbox', '--ignore-gpu-blocklist', '--disable-gpu-rasterization', '--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  const pg = await b2.newPage(); await pg.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
  const perr = []; pg.on('pageerror', (e) => perr.push(String(e))); pg.on('console', (m) => { if (m.type() === 'error') perr.push(m.text()); });
  await pg.goto(u2('/index.html'), { waitUntil: 'load' });
  await pg.waitForFunction('window.__ready && window.__ready()', { timeout: 120000 });
  await pg.evaluate(async () => { await window.__seek(11.2); });
  await pg.click('#play');
  await new Promise((r) => setTimeout(r, 3200));
  const st = await pg.evaluate(() => ({ at: window.__audioTime ? window.__audioTime() : null, label: document.getElementById('label').textContent, btn: document.getElementById('play').textContent, hasStart: typeof window.__audioStart === 'function' }));
  const shotP = path.join(root, 'out/p4/preview.jpg'); fs.mkdirSync(path.dirname(shotP), { recursive: true });
  fs.writeFileSync(shotP, await pg.screenshot({ type: 'jpeg', quality: 90 }));
  await pg.click('#play');
  await b2.close(); s2.close();
  const adv = st.at === null ? null : st.at - 11.2;
  check('预览页可播放：实时 AudioContext 时钟在走（3.2 s 墙钟内推进 2.2–4.2 s 片内时间）', adv !== null && adv > 2.2 && adv < 4.2, `audioTime=${st.at === null ? null : st.at.toFixed(2)} (自 11.2 起推进 ${adv === null ? null : adv.toFixed(2)} s) label="${st.label}"`);
  check('预览页版块标签随播放更新（02 埃及壁画）', st.label.includes('埃及') && st.btn.includes('暂停'), st.label);
  check('预览页无 JS 报错', perr.length === 0, perr.slice(0, 3).join(' | '));
}

// ---------- 3. 音频 ----------
out('\n## 3. 配乐（audio/out/film_mix.wav）');
if (!hasWav) check('film_mix.wav 存在', false);
else {
  const w = fs.readFileSync(path.join(root, WAV));
  const sr = w.readUInt32LE(24), ch = w.readUInt16LE(22), bits = w.readUInt16LE(34), bytes = w.readUInt32LE(40);
  const dur = bytes / (sr * ch * (bits / 8));
  check('WAV 规格：48 kHz / 立体声 / 16-bit / 137.000 s', sr === 48000 && ch === 2 && bits === 16 && Math.abs(dur - 137) < 0.01, `sr=${sr} ch=${ch} bits=${bits} dur=${dur.toFixed(3)}s bytes=${w.length}`);
  const ebu = ff(['-nostats', '-i', path.join(root, WAV), '-filter_complex', 'ebur128=peak=true', '-f', 'null', '-']).stderr;
  const I = parseFloat((/Integrated loudness:\s*\n\s*I:\s*(-?[\d.]+) LUFS/.exec(ebu) || [])[1]);
  const LRA = parseFloat((/Loudness range:\s*\n\s*LRA:\s*([\d.]+) LU/.exec(ebu) || [])[1]);
  const TP = parseFloat((/True peak:\s*\n\s*Peak:\s*(-?[\d.]+) dBFS/.exec(ebu) || [])[1]);
  check('整片响度 −16 ± 1 LUFS', Math.abs(I + 16) <= 1.0, `I=${I} LUFS  LRA=${LRA} LU`);
  check('真峰值 ≤ −1 dBTP', TP <= -1.0, `TP=${TP} dBFS`);
  // 逐版块 RMS 配平（无静音、无爆响：全部在 [−21, −16] dBFS）
  const rmsOf = (t0, t1) => vol(WAV, t0, t1 - t0, 'anull');
  const segs = [['Intro', 0, 5]]; for (let i = 0; i < 20; i++) segs.push(['S' + String(i + 1).padStart(2, '0'), 5 + i * 6, 11 + i * 6]); segs.push(['Outro', 125, 137]);
  const rms = segs.map(([n, a, b]) => [n, rmsOf(a, b)]);
  const vals = rms.map((r) => r[1]);
  check('22 段全部有声（RSS ∈ [−21, −16] dBFS mean）', vals.every((v) => v !== null && v <= -16 && v >= -21), rms.map(([n, v]) => `${n}:${v}`).join(' '));
  check('段间响度极差 ≤ 3 dB', Math.max(...vals) - Math.min(...vals) <= 3.0, `range=${(Math.max(...vals) - Math.min(...vals)).toFixed(1)} dB`);
  // 同步点特征
  const d = {
    surge: vol(WAV, 88.45, 0.5, 'highpass=f=2000:p=2') - vol(WAV, 85.0, 1.5, 'highpass=f=2000:p=2'),
    scream: vol(WAV, 79.05, 0.9, 'highpass=f=1200:p=2,lowpass=f=6000:p=2') - vol(WAV, 77.4, 1.4, 'highpass=f=1200:p=2,lowpass=f=6000:p=2'),

    tapeAir: vol(WAV, 108.0, 4.0, 'highpass=f=8000:p=2') - vol(WAV, 113.6, 4.0, 'highpass=f=8000:p=2'),
    up1: vol(WAV, 97.72, 0.3, 'highpass=f=1200:p=2,lowpass=f=5000:p=2') - vol(WAV, 96.0, 1.0, 'highpass=f=1200:p=2,lowpass=f=5000:p=2'),
    introLow: vol(WAV, 0.5, 4.0, 'lowpass=f=200:p=2') - vol(WAV, 0.5, 4.0, 'highpass=f=2000:p=2,lowpass=f=8000:p=2'),
  };
  check('13 呐喊：走调段高频上升（≥+2 dB）', d.scream >= 2, `Δ=${d.scream.toFixed(1)} dB`);
  check('14→15 通电：末 0.5 s 上升尖啸高频抬升（≥+4 dB）', d.surge >= 4, `Δ=${d.surge.toFixed(1)} dB`);
  const fluxR = spawnSync('/usr/bin/python3', [path.join(__dirname, 'audio_flux.py'), path.join(root, WAV)], { encoding: 'utf8' });
  let flux = {}; try { flux = JSON.parse(fluxR.stdout.trim()); } catch (e) { flux = {}; }
  check('15 示波器：转错旋钮段频谱通量显著升高（flux_warp ≥ flux_normal + 0.3）', flux.warp !== undefined && flux.warp >= flux.n1 + 0.3, `flux n1=${flux.n1} warp=${flux.warp} n2=${flux.n2}`);
  check('16 8-bit：1UP 时刻高频抬升（≥+1.5 dB）', d.up1 >= 1.5, `Δ=${d.up1.toFixed(1)} dB`);
  check('18 蒸汽波：4 kHz 低通后空气频段显著低于 19 段（≤−6 dB）', d.tapeAir <= -6, `Δ=${d.tapeAir.toFixed(1)} dB`);
  check('Intro：低音弦乐主导（低频高于 2–8 kHz ≥ +10 dB）', d.introLow >= 10, `Δ=${d.introLow.toFixed(1)} dB`);
  const bell = vol(WAV, 135.3, 0.6, 'anull'), tail = vol(WAV, 136.88, 0.1, 'anull');
  check('Outro：135.3 s 车铃可闻且 136.9 s 复静', bell !== null && bell > -42 && (tail === null || tail < -42), `bell=${bell} tail=${tail}`);
  // 逐版块三频段表（记录用）
  out('\n段      全频   低<200   中200-2k  高2k-8k  空气>8k');
  for (const [n, a, b] of segs) out(`${n.padEnd(6)} ${String(vol(WAV, a, b - a, 'anull')).padStart(6)} ${String(vol(WAV, a, b - a, 'lowpass=f=200:p=2')).padStart(7)} ${String(vol(WAV, a, b - a, 'highpass=f=200:p=2,lowpass=f=2000:p=2')).padStart(8)} ${String(vol(WAV, a, b - a, 'highpass=f=2000:p=2,lowpass=f=8000:p=2')).padStart(8)} ${String(vol(WAV, a, b - a, 'highpass=f=8000:p=2')).padStart(7)}`);
  // 离线/实时同源检查：realtime.js 与 offline.js 都调用 scheduleFilm + buildVaporBuffer
  const rt = read('src/audio/realtime.js'), of = read('src/audio/offline.js');
  check('实时版与离线版共用同一总谱（均调用 scheduleFilm/buildVaporBuffer）', rt.includes('scheduleFilm') && rt.includes('buildVaporBuffer') && of.includes('scheduleFilm') && of.includes('buildVaporBuffer'));
}

// ---------- 4. 成片 MP4 ----------
out('\n## 4. 成片 MP4（out/pelican-test.mp4）');
if (!hasMp4) out('SKIP  out/pelican-test.mp4 尚未生成（先跑 tools/encode.sh）');
else {
  const size = fs.statSync(path.join(root, MP4)).size;
  const pj = spawnSync('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', path.join(root, MP4)], { encoding: 'utf8' });
  const info = JSON.parse(pj.stdout); const v = info.streams.find((s) => s.codec_type === 'video'), a = info.streams.find((s) => s.codec_type === 'audio');
  check('H.264 High / yuv420p / 1920×1080', v.codec_name === 'h264' && v.pix_fmt === 'yuv420p' && v.width === 1920 && v.height === 1080, `${v.codec_name} ${v.profile} ${v.pix_fmt} ${v.width}x${v.height}`);
  check('60 fps CFR', String(v.r_frame_rate) === '60/1', `r=${v.r_frame_rate} avg=${v.avg_frame_rate}`);
  check('时长 137.0 ± 0.1 s', Math.abs(parseFloat(info.format.duration) - 137) <= 0.1, `${parseFloat(info.format.duration).toFixed(3)} s`);
  check('AAC 立体声 48 kHz', a.codec_name === 'aac' && a.channels === 2 && parseInt(a.sample_rate, 10) === 48000, `${a.codec_name} ${a.channels}ch ${a.sample_rate}Hz ${Math.round(a.bit_rate / 1000)}k`);
  const fd = fs.openSync(path.join(root, MP4), 'r'); const head = Buffer.alloc(Math.min(size, 1 << 20)); fs.readSync(fd, head, 0, head.length, 0); fs.closeSync(fd);
  check('faststart（moov 在 mdat 之前）', head.indexOf('moov') >= 0 && (head.indexOf('mdat') < 0 || head.indexOf('moov') < head.indexOf('mdat')), `moov@${head.indexOf('moov')} mdat@${head.indexOf('mdat')}`);
  const dec = ff(['-v', 'error', '-i', path.join(root, MP4), '-f', 'null', '-']);
  check('全量解码零错误', dec.status === 0 && dec.stderr.trim() === '', dec.stderr.slice(0, 200));
  const nb = spawnSync('ffprobe', ['-v', 'error', '-count_frames', '-select_streams', 'v:0', '-show_entries', 'stream=nb_read_frames', '-of', 'default=nw=1:nk=1', path.join(root, MP4)], { encoding: 'utf8' });
  const nf = parseInt((nb.stdout || '').trim(), 10);
  check('帧数 = 8220（137 s × 60）', nf === 8220, `nb_read_frames=${nf}`);
  out(`      文件 ${size} 字节  sha256=${crypto.createHash('sha256').update(fs.readFileSync(path.join(root, MP4))).digest('hex')}`);
}
// 接触表与文档
out('\n## 5. 展示物');
for (const [name, p] of [['全片接触表', 'out/p4/contact-sheet.jpg'], ['fps 对比证据', 'out/p4/fps_ab.json'], ['设计文档', 'docs/DESIGN.md'], ['复现文档', 'docs/REPRODUCE.md'], ['验证记录', 'docs/VERIFY.md']]) check(`${name} 存在`, fs.existsSync(path.join(root, p)), p);
if (fs.existsSync(path.join(root, 'out/p4/contact-sheet.jpg'))) check('接触表体积 > 80 KB', fs.statSync(path.join(root, 'out/p4/contact-sheet.jpg')).size > 80000, `${Math.round(fs.statSync(path.join(root, 'out/p4/contact-sheet.jpg')).size / 1024)} KB`);

out(`\n== 汇总：PASS ${pass}  FAIL ${fail} ==`);
const outIdx = argv.indexOf('--out');
if (outIdx >= 0) { fs.mkdirSync(path.dirname(argv[outIdx + 1]), { recursive: true }); fs.writeFileSync(argv[outIdx + 1], lines.join('\n') + '\n'); console.log('written', argv[outIdx + 1]); }
process.exit(fail ? 1 : 0);
