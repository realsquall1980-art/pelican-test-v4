# 交接 / 状态（2026-12-17 · P3 配乐 + P4 成片）

## 阶段
- **P1 视觉样板 3 格**（01/05/19）✅ 已提交
- **P2 其余 17 格** ✅ 全部重画完成、逐格审图、确定性通过（提交 54ee469）
- **P3 配乐** ✅ 完成：`src/audio/{synth,score,offline,realtime}.js`；137 s 离线 WAV（−16.1 LUFS / −4.2 dBTP）；预览页实时版同源；蒸汽波磁带链按规格（151.2 BPM +4 半音素材 → 0.7937 播放、4 kHz 低通、4.2 s 高湿混响、0.5 Hz 晃动、跳针 4 次）；8-bit 四声道、示波器蜂鸣+管哼+扭曲、13 走调尖叫、14→15 通电尖啸、Outro 齐奏渐弱+末拍车铃
- **P4 成片** ✅ 完成：30 vs 60 fps 实测（每帧平移峰值 170 vs 90 px → 选 60 fps）；60 fps 全片 8221 帧（8 并行约 4 分钟）→ `out/pelican-test.mp4`（73,079,506 B，yuv420p tv，137.000 s，8220 帧，AAC 256k）；全片 27 格接触表；`tools/verify.mjs`；文档 README/DESIGN/REPRODUCE/VERIFY/RELEASE_NOTES/THIRD_PARTY_NOTICES/LICENSE/LICENSE-MEDIA；20 份 briefs
- **发布**：见下（GitHub 新干净仓库 + Release v4.0.0；本地 WebUI upload 直链）

## 发布状态（已完成）
- 公开仓库（新建干净仓库、main 分支）：https://github.com/realsquall1980-art/pelican-test-v4
- tag `v4.0.0`；交付件入库 `deliverables/`（mp4 73 MB / wav 26 MB / contact-sheet / verify.txt）
- GitHub token 为细粒度且无权调 Release/Pages/Contents API（403）→ 未建 Release、未启用 Pages；可下载链接 = codeload zip：https://codeload.github.com/realsquall1980-art/pelican-test-v4/zip/refs/tags/v4.0.0 （本机实测可达；raw.githubusercontent 本机不可达）
- 本地 WebUI upload 目录：`hermes-home/runtime/webui/home/upload/default/pelican-v4/`

## 唯一 next_action
等用户看完成片/接触表反馈（要求迭代三次 → 终片）；有反馈按点名格修改后重渲受影响帧、重编码、重 verify、重推。

## 复现（实测耗时）
- `FILM_GAIN=0.575 node tools/render-audio.mjs --out audio/out/film_mix.wav` → 148 s
- `node tools/fps-ab.mjs` → ~90 s（92 帧）
- `node tools/render-parallel.mjs --fps 60 --jobs 8 --out out/final_frames` → ~4 分钟 8221 帧；注意结束后 node 进程可能挂在 browser.close（帧写全后可直接结束）
- `bash tools/encode.sh` → ~2.5 分钟
- `node tools/verify.mjs --out docs/VERIFY.md` → ~2 分钟（12 时点双跑截图 + 音频/MP4/静态）

## 关键实测（最终件）
- MP4：`out/pelican-test.mp4` 73,079,506 B；sha256 `583d828f6e6272374fd07bd433552797af7538978eabe80ed46546ae547cc624`；h264 High / yuv420p / 1920×1080 / 60 fps / 8220 帧 / 137.000 s；AAC-LC 48k stereo
- WAV：`audio/out/film_mix.wav` 26,304,044 B；sha256 `b54ec8a9ac9a9f1c582bc3be8b80fcf2606d776029ea959634a016aba8070a50`；−16.1 LUFS，LRA 3.9，TP −4.2 dBFS；22 段 RMS −19.5…−17.8 dBFS
- 接触表 `out/p4/contact-sheet.jpg` 716,897 B；fps 证据 `out/p4/fps_ab.json`
- verify 报告 `docs/VERIFY.md`（`out/p4/verify.txt`）

## 已知观感弱点（留待用户反馈后迭代）
- 05 宋山推近后山体偏“柔”，可再硬朗；09 残荷叶形略呆；08 骑手与水池层次略叠；14 楼梯透视偏稚拙；16 8-bit 精灵偏小、1UP 文字与鹈鹕有瞬叠；17 聊天动图画面略花
- 配乐为程序合成，乐器音色“像”而非“真”；无真人试听，仅以响度/频段/同步特征与频谱图验收
- 12 fps 抖动量化只用于 10/16/17 三格内部（按需求）

## 注意
- `render-parallel.mjs` 完成后进程可能挂住（browser.close 不返回），帧齐后可 `pkill -f render-parallel.mjs`
- 渲染必须 `--disable-gpu-rasterization`（软光栅），否则确定性测试会漂移
- `out/`、`audio/out/`、`node_modules/` 已 gitignore；成片/WAV 走 Release 资产
