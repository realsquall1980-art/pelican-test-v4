# 《鹈鹕测试》v4 verify  2026-12-17T10:06:35.380Z
root=/Volumes/Hermes扩展盘/QuantOS2/projects/pelican-test-v4  fast=false

## 1. 静态检查
PASS  20 个场景文件齐全
PASS  每格都有 draw 或 takeover 导出（19 竖屏为整屏接管）
PASS  场景平均行数 ≥ 150（非占位）  — avg=314
PASS  时间轴：TOTAL=137, 20 格×6 s, Outro 自 125 s
PASS  主题旋律 12 拍 = 3 小节 × 4 拍
PASS  src 无 Math.random / Date.now（纯函数 renderAt(t)）
PASS  src 内无位图/音频/视频素材（全代码生成）
PASS  index.html 无 <img>/<audio>/<video> 外链素材
PASS  代码无外部网络请求（http(s) 仅 SVG 命名空间）
PASS  音频引擎存在：synth/score/offline/realtime 四件
PASS  synth.js 无外部音频加载（无 fetch/decodeAudioData/new Audio）
PASS  版块/配乐文案无真实品牌与受保护角色名
PASS  虚构界面名在位：小鸽通（17）· 闪拍（19）
PASS  片头两条字幕 + 虚构出处
PASS  20 张标题卡数据齐全（titles.js 逐格读 timeline 的中文名/英文名/年代，20 套时代牌配置）  — cards=20
PASS  20 格中英双语字幕齐全（captions.js：20 条，每条 zh+en 非空）  — CAPS=20
PASS  Outro 文案：20 份答卷 / 尚未发表评论 / 一声车铃
PASS  第三方声明与许可文件齐全
PASS  vendor 里 p5.js 与 p5.brush 许可随附
PASS  无参考仓库代码/资产（仓库内无 meme67 文件、无 /tmp 引用）
PASS  20 份美术简报齐全（briefs/）  — got 20

## 2. 确定性：同一 t 两次独立加载渲染逐像素一致
PASS  确定性 12 个时点（两次加载同一 t 截图 SHA-256 相同，errors=0）  — 3.1:f8ff06c8fa35fcd2=SAME 13.4:b56cb6b8535d46d1=SAME 26.4:007b39d238416557=SAME 51.6:5310f881e9a0428a=SAME 79.2:8f0d17245bd11f12=SAME 88.7:2532ea23c3250c64=SAME 92.4:1ae3c119dd9d5663=SAME 104.6:0cf5d1cc455212f7=SAME 109.6:69e6bf9cfbc5872c=SAME 116.2:90fa8dbd144d428f=SAME 124.4:fa6862baf6c36d68=SAME 129.9:e13dd84b17725258=SAME

## 2b. 预览页实时播放（无头 Chrome 点「播放」）
PASS  预览页可播放：实时 AudioContext 时钟在走（3.2 s 墙钟内推进 2.2–4.2 s 片内时间）  — audioTime=14.09 (自 11.2 起推进 2.89 s) label="02 埃及壁画  14.09s / 137.0s"
PASS  预览页版块标签随播放更新（02 埃及壁画）  — 02 埃及壁画  14.09s / 137.0s
PASS  预览页无 JS 报错

## 3. 配乐（audio/out/film_mix.wav）
PASS  WAV 规格：48 kHz / 立体声 / 16-bit / 137.000 s  — sr=48000 ch=2 bits=16 dur=137.000s bytes=26304044
PASS  整片响度 −16 ± 1 LUFS  — I=-16.1 LUFS  LRA=3.9 LU
PASS  真峰值 ≤ −1 dBTP  — TP=-4.2 dBFS
PASS  22 段全部有声（RSS ∈ [−21, −16] dBFS mean）  — Intro:-19.3 S01:-18.5 S02:-19.5 S03:-18.7 S04:-18.8 S05:-18.9 S06:-18.6 S07:-17.8 S08:-18.3 S09:-18.9 S10:-19 S11:-18.8 S12:-19 S13:-19.3 S14:-18.9 S15:-19.3 S16:-19.2 S17:-19.1 S18:-18.6 S19:-18.9 S20:-18.4 Outro:-18.2
PASS  段间响度极差 ≤ 3 dB  — range=1.7 dB
PASS  13 呐喊：走调段高频上升（≥+2 dB）  — Δ=12.0 dB
PASS  14→15 通电：末 0.5 s 上升尖啸高频抬升（≥+4 dB）  — Δ=5.3 dB
PASS  15 示波器：转错旋钮段频谱通量显著升高（flux_warp ≥ flux_normal + 0.3）  — flux n1=0.912 warp=1.484 n2=1.155
PASS  16 8-bit：1UP 时刻高频抬升（≥+1.5 dB）  — Δ=3.7 dB
PASS  18 蒸汽波：4 kHz 低通后空气频段显著低于 19 段（≤−6 dB）  — Δ=-17.9 dB
PASS  Intro：低音弦乐主导（低频高于 2–8 kHz ≥ +10 dB）  — Δ=26.4 dB
PASS  Outro：135.3 s 车铃可闻且 136.9 s 复静  — bell=-29.4 tail=-60.3

段      全频   低<200   中200-2k  高2k-8k  空气>8k
Intro   -19.3   -20.4    -25.8    -46.3   -57.9
S01     -18.5   -23.8    -20.2    -36.7   -50.7
S02     -19.5     -22    -23.5    -33.7   -45.8
S03     -18.7   -22.2    -21.3    -40.6   -61.3
S04     -18.8   -25.6    -21.1    -26.3   -35.5
S05     -18.9   -26.2    -19.9    -37.7   -57.8
S06     -18.6     -28    -19.3      -33   -44.2
S07     -17.8   -30.1    -18.2      -37   -53.9
S08     -18.3   -26.4    -21.3    -23.4   -32.9
S09     -18.9   -25.7    -19.9    -47.8   -66.2
S10       -19     -24    -20.9      -36     -49
S11     -18.8   -24.8    -22.3    -24.8   -33.1
S12       -19   -25.2    -20.7    -30.5   -40.8
S13     -19.3     -24      -22    -28.7   -44.3
S14     -18.9     -24    -20.7    -35.5   -48.7
S15     -19.3   -27.5    -20.1    -37.3   -47.7
S16     -19.2   -20.6    -25.7    -33.3   -40.6
S17     -19.1   -30.1    -19.9    -30.3   -46.7
S18     -18.6   -22.3    -21.6    -29.8     -51
S19     -18.9   -20.4    -25.2    -33.3   -34.5
S20     -18.4   -28.8      -19    -31.7   -53.2
Outro   -18.2   -26.5    -19.3    -29.6   -41.7
PASS  实时版与离线版共用同一总谱（均调用 scheduleFilm/buildVaporBuffer）

## 4. 成片 MP4（out/pelican-test.mp4）
PASS  H.264 High / yuv420p / 1920×1080  — h264 High yuv420p 1920x1080
PASS  60 fps CFR  — r=60/1 avg=60/1
PASS  时长 137.0 ± 0.1 s  — 137.000 s
PASS  AAC 立体声 48 kHz  — aac 2ch 48000Hz 258k
PASS  faststart（moov 在 mdat 之前）  — moov@36 mdat@199051
PASS  全量解码零错误
PASS  帧数 = 8220（137 s × 60）  — nb_read_frames=8220
      文件 73079506 字节  sha256=583d828f6e6272374fd07bd433552797af7538978eabe80ed46546ae547cc624

## 5. 展示物
PASS  全片接触表 存在  — out/p4/contact-sheet.jpg
PASS  fps 对比证据 存在  — out/p4/fps_ab.json
PASS  设计文档 存在  — docs/DESIGN.md
PASS  复现文档 存在  — docs/REPRODUCE.md
PASS  验证记录 存在  — docs/VERIFY.md
PASS  接触表体积 > 80 KB  — 700 KB

== 汇总：PASS 51  FAIL 0 ==
