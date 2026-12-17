# 鹈鹕测试 · The Pelican Test（v4）

> 一支 2 分 17 秒的纯代码动画短片：一只鹈鹕骑着自行车，沿一条贯穿全片的路，依次穿过 20 个不同时代、不同地域、不同艺术风格的版块。每过一道画框，换一种画风。

**全片 137 秒 · 20 个版块（每格 6 s = 3 小节）· 120 BPM · 1920×1080 · 60 fps · 立体声 48 kHz**
**画面 0 张图片、配乐 0 段采样——每一帧都是时间 t 的纯函数，每一段声音都是 Web Audio 合成的。**

## 看片

| 交付 | 位置 |
|---|---|
| 成片 MP4（H.264 High / yuv420p / AAC 256k / faststart，73 MB） | `deliverables/pelican-test.mp4`（GitHub 仓库内可直接下载；本地渲染产物在 `out/pelican-test.mp4`） |
| 离线配乐 WAV（48 kHz 16-bit 立体声，−16.1 LUFS） | `deliverables/film_mix.wav`（`audio/out/film_mix.wav`） |
| 浏览器预览页（底部播放条 + 实时 Web Audio） | 仓库根目录 `index.html`（需经 http 服务打开，见下；GitHub Pages 因仓库 token 无 Pages 权限未启用，本地打开即可） |
| 全片接触表（27 格） | `deliverables/contact-sheet.jpg` |
| 验收报告（PASS 51 / FAIL 0） | `deliverables/verify.txt` ≡ `docs/VERIFY.md` |

本地预览：`python3 -m http.server 8080` 后打开 `http://localhost:8080/index.html`（WebGL 与 ES module 需 http 协议；Chrome 点「播放」即实时合成画面与音乐，进度条可拖，空格暂停，←/→ 逐秒）。

## 结构

```
src/kit/        共用绘图工具包（确定性随机、噪声、纸底、笔触、网点、文字）
src/beat/       节拍与时间轴（BPM、版块起止、唯一时间源）+ 原创主题旋律 theme.js
src/rig/        鹈鹕 + 自行车参数化骨架木偶（两段 IK、crankA = 2π·t 全片连续）
src/scenes/     20 个版块各一文件（scene01..scene20），契约：draw(ctx, local, global) 等
src/main.js     主调度：Intro / 20 格穿框长卷 / 镜头 / 标题卡 / 字幕 / Outro
src/intro.js    片头 5 s：纸底 + 衬线标题 + p5.brush 铅笔素描「图一 鹈鹕骑行图（摹本）」+ 两条字幕
src/outro.js    片尾 12 s《新闻发布会》：7×3 展墙、第 21 格空席位、推镜、闪光灯、最后一拍车铃
src/audio/      synth.js 合成器原语 · score.js 总谱 · offline.js 离线渲染 WAV · realtime.js 预览页实时调度
briefs/         20 份美术简报（每格一份）
spec/           需求原文 SOURCE.md 与 20 条 spec.json
tools/          render / render-parallel / contact-sheet / render-audio / audio-report / verify / encode.sh
vendor/         p5.js 2.3.4（LGPL-2.1）· p5.brush 2.2.3（MIT）及其许可原文
```

## 时间轴

| 段 | 时间 | 内容 |
|---|---|---|
| Intro | 0–5 s（2.5 小节） | 纪录片式低音弦乐；纸底、标题、素描图注、两条字幕（第二条落 4.0 s 强拍） |
| 01–20 | 5–125 s（20 × 6 s） | 每格 3 小节：第 1 小节进场 → 第 2 小节梗/高光 → 第 3 小节骑向下一道画框；每次过框落强拍并轻推镜头 |
| Outro | 125–137 s（6 小节） | 7×3 展墙全景 → 推向第 21 格空席位 → 闪光灯四次咔嚓（129.5/130.0/130.5/131.0 s）→ 10.24 s 鹈鹕掠过 → 10.32 s 一声车铃 → 静 |

20 个版块：01 撒哈拉岩画 · 02 埃及壁画 · 03 汉画像石拓片 · 04 唐代白描 · 05 宋代山水 · 06 清明上河图 · 07 玛雅抄本 · 08 莫卧儿细密画 · 09 八大山人写意 · 10 爪哇皮影戏 · 11 浮世绘 · 12 星月夜 · 13 呐喊 · 14 诺斯费拉图 · 15 示波器矢量图 · 16 8-bit 像素游戏 · 17 早期聊天窗口 · 18 蒸汽波 · 19 竖屏短视频 · 20 代码美学。

## 配乐

- **一段原创主题**（D 大调，12 拍 = 3 小节，`src/beat/theme.js`），20 格换 20 种时代/地域乐器，全部由 `src/audio/synth.js` 的振荡器/噪声/波表合成：
  撒哈拉手鼓+人声吟唱+苇笛 · 埃及竖琴（略失谐）+苇管 · 汉编钟+石磬+大鼓 · 唐琵琶（轮指）+羯鼓 · 宋古琴+埙 · 明清《清明上河图》笛子+锣鼓+筝 · 玛雅陶笛（三度）+木鼓 · 莫卧儿西塔琴+塔布拉+班苏里 · 八大箫独奏 · 爪哇甘美兰（gong ageng/kempul/bonang/saron/peking）+肯当+木拍 · 浮世绘三味线+太鼓+当り金 · 《星月夜》弦乐组+竖琴涡旋 · 《呐喊》弦乐（第 2 小节走调尖叫 1 s 再回正）· 《诺斯费拉图》走音钢琴+管风琴（末 0.7 s 通电尖啸）· 示波器正弦蜂鸣+60 Hz 管哼（转错旋钮 1.8 s 扭曲）· 8-bit 四声道（两脉冲+三角+噪声，1UP 原创小调）· 聊天窗口 MIDI 铃声音色（经 520–3500 Hz 小喇叭带通）+原创提示音打击乐+打字声+窗口抖动 · 蒸汽波磁带链 · 短视频流行节拍 · 代码美学钢琴+合成器垫。
- **车铃与链条声**贯穿全片：每次过画框一声车铃、8 分链条轻响；末拍只剩一声车铃。
- **蒸汽波（18）**按规格实现：先以 151.2 BPM、+4 半音（F# 大调）离线合成 6.3 s 素材（FM 电钢 maj7/m9 和弦、无品贝斯、FM 萨克斯主题变奏、门限混响鼓），再以 `playbackRate = 0.7937` 当作磁带播放（速度与音高同时降 4 个半音 → 回 120 BPM / D 大调）；4 kHz 低通、4.2 s 混响高湿比（干 0.58 / 湿 0.85）、0.5 Hz 晃动（延迟调制模拟 wow）、磁带底噪；进入版块磁带减速滑落到 0.7937、离开在强拍加速回 1.0；第 2 小节把半拍素材循环 4 次（跳针）再接回。
- 渲染：`tools/render-audio.mjs` 在无头 Chrome 里用 `OfflineAudioContext` 离线渲染 137.000 s → 16-bit WAV。预览页 `src/audio/realtime.js` 复用同一份 `scheduleFilm()`（实时调度）。
- 响度：整片 **−16.1 LUFS**（ITU-R BS.1770 / EBU R128）、真峰值 **−4.2 dBTP**、LRA 3.9 LU；22 段逐段 RMS −19.5…−17.8 dBFS（极差 1.7 dB）。

## 关键工艺

- **穿框转场**：镜头沿一条路横移；面板间留 520 单位空隙，路面长卷贯穿；过框瞬间（强拍）镜头轻推近 5.5% 再回；14→15 在强拍上诺斯费拉图墙上的鹈鹕影子「通电」泛绿，硬切进示波器绿线。
- **木偶骨架**：`src/rig/pelican.js` 只算点位（车轮 r=70、轴距 178、两段 IK、脚踏一圈 = 两拍），各格用自己的笔法画；诺斯费拉图只画影子，其余按时代造型变化。
- **帧率选择**：先用穿框与镜头平移最明显的片段做 30 fps vs 60 fps 实测对比（帧差能量/运动连续性，见 `out/p4/fps_ab.json` 与 `docs/VERIFY.md`），据此定 60 fps。
- **复古顿挫**：10 爪哇皮影 10 帧/秒、16 8-bit 8 帧/秒（250×250 像素再最近邻放大）、17 聊天动图 4 帧/秒；镜头平移不量化。
- **确定性**：无 `Math.random` / `Date.now`；渲染用 `--disable-gpu-rasterization` 软光栅（GPU 光栅化会让多笔触图层出现像素漂移）；同 t 两次加载截图 SHA-256 相同（verify 逐点校验）。
- **字体**：macOS 系统自带宋体（Songti SC）/黑体（PingFang SC）/等宽（Menlo）回退栈；无外部字体文件。

## 版权与边界

- 只致敬公有领域作品；不模仿真实专辑封面、电影画面、游戏角色或受保护角色。
- 聊天软件「小鸽通 2003」、短视频 App「闪拍」、8-bit 关卡与 1UP、所有提示音均为虚构/原创；无真实 logo、吉祥物、关卡或提示音。
- 参考仓库 `Tunai-0511/meme67-art-history` 只读对照、未 fork、未取用代码/影片/帧/音频/文案/构图/笑点；本片采用「一条路 + 穿过画框」的呈现，不用其百叶窗/年份计数器/博物馆标签卡。详见 `THIRD_PARTY_NOTICES.md`。
- 许可：代码 MIT（`LICENSE`）；成片 CC BY-NC 4.0（`LICENSE-MEDIA.md`）；第三方见 `THIRD_PARTY_NOTICES.md`。

## 文档

- `docs/DESIGN.md` — 版块设计、色板、梗与同步点、配乐表
- `docs/REPRODUCE.md` — 从零复现（环境、命令、耗时实测）
- `docs/VERIFY.md` — 验收清单与实测数字（由 `node tools/verify.mjs` 生成）
- `briefs/01..20-*.md` — 每格美术简报
- `spec/SOURCE.md` — 需求原文（4250 字）；`spec/spec.json` — 20 条可核对规格
