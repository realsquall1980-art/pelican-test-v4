# 《鹈鹕测试》v4 — 交接 / 状态（2026-12-17）

## 当前阶段
**P1 + P2 共 20 格视觉全部完成**（v4 从零重画，无位图/音频素材），逐格抽帧自查 + 接触表 + 确定性复测通过。
**未完成**：配乐（Web Audio 离线合成 → WAV）、预览页（index.html）、全片 60fps 渲染 + 编码、verify 工具、文档/Release。

## 唯一 next_action
**做配乐**：`tools/render-audio.mjs`（OfflineAudioContext 离线渲染 137 s 立体声 WAV，120 BPM，Intro 2.5 小节 + 20×3 小节 + Outro 6 小节；同一原创主题 D 大调，逐格换配器；蒸汽波段按规格 151.2 BPM×0.7937 磁带降速）。之后：全片渲染 → encode → verify → 文档/Release。

## 已完成格（时间轴）
| 格 | 时间段(s) | 文件 | 说明 |
|---|---|---|---|
| 01 撒哈拉岩画 | 5–11 | scene01.js | P1 返工版（塔西里自然主义牛/牧人/羚羊/0.76 鹈鹕） |
| 02 埃及壁画 | 11–17 | scene02.js | 象形文字框/打格底稿/定格；**做旧**：罩染/剥落露泥+草筋/裂缝分叉/烟熏水渍/盐霜/起甲 |
| 03 汉画像石拓片 | 17–23 | scene03.js | 车马出行队列 + 队尾鹈鹕自行车 + 拓工 + 榜题 |
| 04 唐代白描 | 23–29 | scene04.js | 四层翼羽带羽枝/冠翎/喙囊褶/十八辐双勾车轮/披帛飘带/坡石草远鸟云头 |
| 05 宋代山水 | 29–35 | scene05.js | P1 返工版（块状崖体/皴擦/松针扇/瀑布；鹈鹕 0.185 + 推近） |
| 06 清明上河图 | 35–41 | scene06.js | 编木虹桥/漕船落桅/七店铺/城墙门洞/14 路人错时回头 |
| 07 玛雅抄本 | 41–47 | scene07.js | 折页缝/红框/字形带/点横数字记圈数（1→6）+ 抄写手 |
| 08 莫卧儿细密画 | 47–53 | scene08.js | 金边花卉藤蔓/四分花园十字水渠/水池喷泉/凉亭/丝柏/四方宾客围观 |
| 09 八大山人写意 | 53–59 | scene09.js | 淡墨泼身+浓墨翼+白眼翻转/斜石残荷/题款朱印 |
| 10 爪哇皮影 | 59–65 | scene10.js | 琥珀透屏/镂空皮革（destination-out 打孔）/gunungan/操纵杆+傀儡师手/10 帧每秒量化 |
| 11 浮世绘东海道 | 65–71 | scene11.js | bokashi 天/富士/河/堤松/旅人/一里塚/高札/题签框/第五十四签 |
| 12 星月夜 | 71–77 | scene12.js | 厚涂短笔触/五涡旋随曲柄相位旋转/星月光晕/柏树/村舍尖塔 |
| 13 呐喊 | 77–83 | scene13.js | 波状色带天/峡湾/斜栏木桥/尖叫者回头变正常表情 |
| 14 诺斯费拉图 | 83–89 | scene14.js | 默片颗粒/表现主义楼梯/只有鹈鹕骑车影子爬楼；末 0.6s 影子**通电**泛绿 |
| 15 示波器 | 89–95 | scene15.js | 圆屏/网格/发光矢量鹈鹕+余辉/扫描抖动；转错旋钮 → 3:4 李萨如图形 → 弹回 |
| 16 8-bit | 95–101 | scene16.js | 250×250 低分辨率→最近邻放大/8 色 NES 调色板/跳坑吃金币/1UP/8 帧每秒量化 |
| 17 聊天窗口 | 101–107 | scene17.js | 虚构「小鸽通 2003」/抖动噪点动图 4 帧每秒/对方正在输入/强拍窗口抖动 |
| 18 蒸汽波 | 107–113 | scene18.js | 条纹巨日/透视网格滚动/低多边形棕榈/大理石胸像（第 2 小节转头）/VHS 扫描 |
| 19 竖屏短视频 | 113–119 | scene19.js | P1 返工版（takeover 整屏 9:16） |
| 20 代码美学 | 119–125 | scene20.js | 深色 IDE/文件树/逐 token 上色代码逐字打出/预览按描边进度逐笔画出矢量鹈鹕/完成 toast |

Intro 5s / Outro 12s（scene 之后的 outro.js，7×3 展墙）沿用 v4 骨架。

## 已验证证据（本机实测）
- 抽帧：`out/p2/p2_scene02..20.jpg` 全部 `errors=0`（tools/p2-verify.sh）。
- 确定性（`tools/p2-verify.sh`，软光栅 `--disable-gpu-rasterization`）：
  `78.4 / 86.4 / 92.6 / 97.75 / 104.6 / 109.6 / 121.4 / 124.9` 两次渲染逐像素 **SAME**；
  批次1 时点 `12.0 / 13.4 / 14.1 / 16.2 / 25.4 / 18.6 / 38.4 / 44.4`、P1 时点 `8.5 / 33.2 / 116.1 / 2.0` 此前复测 SAME。
- 关键修复：
  1. `tools/render.mjs / contact-sheet.mjs / render-parallel.mjs` 去掉 `--use-angle=metal --enable-gpu-rasterization`，改 `--disable-gpu-rasterization`——GPU 光栅化会让多笔触/大图层帧间出现 ±20 级像素漂移（scene02 做旧层首现）。
  2. `src/main.js` 邻居面板循环跳过「只有 takeover、无 draw」的格（scene19），修 `getMod(...).draw is not a function`。
  3. `src/scenes/scene02.js` 去 `multiply` 合成（改用两层叠色）；`scene12` 涡旋参数（rings, lw）与星点尺寸；`scene15` 屏心/旋钮布局上移避开路面与标题卡。

## 展示位置
`hermes-home/runtime/webui/home/upload/default/pelican-v4-p2/`：`h08..h20`（单帧）+ `p2_scene08..20.jpg`（6 帧接触表）+ 批次1 返工图 `hero_02_egypt_aged.jpg` `hero_04_tang_detailed.jpg`。

## Git
最新提交见 `git log --oneline`（v4 本地仓库，无 remote/Release）。

## 未做 / 风险
- 配乐（全部 21 段配器）尚未开始 —— 最大剩余工作量；规格细节见用户原始需求（用户消息原文）与 `docs/DESIGN.md`（待补）。
- index.html 预览页（底部播放条 + Web Audio 实时）、tools/verify.mjs、tools/encode.sh、README/briefs/docs 未补。
- 全片渲染未跑：14 张 still 用时 12.6s（≈0.9s/帧/进程），8220 帧按 6 并行估算约 20 分钟量级，需实跑确认。
- 已知观感弱点：scene09 残荷叶形略呆；scene08 骑手与水池层次稍叠；scene14 楼梯透视较稚拙；scene19 标题卡阶段与 14→15 转场衔接可在全片渲染后细查。
