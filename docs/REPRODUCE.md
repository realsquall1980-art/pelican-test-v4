# 复现文档 · REPRODUCE

环境（实测机：Apple M4 Pro，12 核，24 GB，macOS 26.6.2）：Node 20+（实测 v26.0.0）、Google Chrome、ffmpeg/ffprobe；Python 3 + Pillow（`/usr/bin/python3`，仅接触表拼图与 fps 分析用）。

## 0. 依赖

```bash
cd pelican-test-v4
npm install --include=dev          # 仅 puppeteer-core（p5 / p5.brush 已随 vendor/ 入库）
```
若 npm 走国内镜像：`npm install --include=dev --registry=https://registry.npmmirror.com`（注意 `npm config get omit` 可能为 dev，必须带 `--include=dev`）。

## 1. 预览页（实时 Web Audio）

```bash
python3 -m http.server 8080
# 打开 http://localhost:8080/index.html ，点「▶ 播放」/ 空格暂停 / 拖进度条 / ←→ 逐秒
```
`index.html` 三层画布：`#base`（2D 底层）、`#gl`（p5 WEBGL + p5.brush 笔触）、`#fg`（2D 顶层：路/标题卡/字幕/水印）；`src/audio/realtime.js` 用 `AudioContext` 实时调度与离线成片同一份 `scheduleFilm()`。

## 2. 单帧 / 接触表（自查用）

```bash
node tools/render.mjs --still 8.5 --out out/still.jpg           # 单帧（约 0.9 s）
node tools/contact-sheet.mjs --times 1.2,4.6,8,14 --cols 4 --cell 480 --out out/sheet.jpg
```
渲染参数固定：无头 Chrome，1920×1080，`--disable-gpu-rasterization --font-render-hinting=none`（软光栅保证确定性）。

## 3. 配乐（离线 → WAV，实测 148 s）

```bash
FILM_GAIN=0.575 node tools/render-audio.mjs --out audio/out/film_mix.wav
node tools/audio-report.mjs audio/out/film_mix.wav        # 逐段 RMS/峰值/静音段
ffmpeg -hide_banner -nostats -i audio/out/film_mix.wav -filter_complex ebur128=peak=true -f null - 2>&1 | tail -14
```
- `tools/render-audio.mjs` 起本地静态服务 → `audio.html` → `OfflineAudioContext(2, 137×48000, 48000)`；先离线渲染 6.3 s 蒸汽波素材（151.2 BPM / F# 大调），再按 `scheduleFilm()` 建图并 `startRendering()` → 16-bit WAV；`--gain`（或环境变量 `FILM_GAIN`）为总增益，超 −1 dBFS 门限自动收敛。
- 实测：vapor 素材 0.24 s，建图 0.5 s，渲染 147 s（全片 137 s）。

## 4. 帧率对比（30 vs 60）

```bash
node tools/fps-ab.mjs      # 渲 16.5–17.5 s 两档共 92 帧 + 列投影互相关分析 → out/p4/fps_ab.json
```
结论 60 fps（30 fps 每帧平移峰值 170 px/帧 vs 60 fps 90 px/帧）。

## 5. 全片逐帧渲染（60 fps，8221 帧）

```bash
node tools/render-parallel.mjs --fps 60 --jobs 8 --out out/final_frames
```
- 8 个无头 Chrome 并行、按帧号取模分配、已存在帧自动跳过（断点续跑）；实测 8221 帧约 4 分钟（约 34 帧/s，1.9 GB JPEG q93）。
- 帧号 `f_00000.jpg … f_08220.jpg`（t = i/60）。

## 6. 编码成片（实测约 2.5 分钟）

```bash
bash tools/encode.sh
# = ffmpeg -framerate 60 -i out/final_frames/f_%05d.jpg -i audio/out/film_mix.wav -t 137
#   -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -preset slow -crf 17
#   -pix_fmt yuv420p -profile:v high -level 4.2 -g 120 -bf 2 -c:a aac -b:a 256k -ar 48000 -ac 2
#   -movflags +faststart → out/pelican-test.mp4
```

## 7. 验收

```bash
node tools/verify.mjs --out out/p4/verify.txt
```
包含：静态（20 格、确定性扫描、无外部素材、无真实品牌、字幕/标题/第三方声明/简报）、12 时点双跑截图 SHA-256 一致、WAV 规格与响度/同步特征、MP4 规格（H.264/yuv420p/1920×1080/60 fps/137.0 s/AAC 48k/faststart/帧数 8220/全量解码零错误）、展示物存在性。输出 PASS/FAIL 汇总，非零退出码表示有 FAIL。

## 8. 交付物上传

```bash
# 本地 WebUI 可直链目录（给手机/单位电脑直接打开）
cp out/pelican-test.mp4 audio/out/film_mix.wav out/p4/contact-sheet.jpg out/p4/verify.txt \
   "$HERMES_HOME/runtime/webui/home/upload/default/pelican-v4/"
# GitHub Release（gh CLI 已登录）
gh release create v4.0.0 out/pelican-test.mp4 audio/out/film_mix.wav out/p4/contact-sheet.jpg out/p4/verify.txt --title "..." --notes-file docs/RELEASE_NOTES_v4.0.0.md
```
