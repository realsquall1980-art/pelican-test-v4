# 《鹈鹕测试 / The Pelican Test》v4.0.0 发布说明

**137 秒 · 20 个时代 · 120 BPM · 1920×1080 · 60 fps · 立体声 48 kHz** —— v4 全部从零重画：画面 0 张图片、配乐 0 段采样，全部由代码生成。

## 资产

> 注：本仓库的 GitHub token 无 Release API 权限，故资产直接提交在仓库 `deliverables/`（tag `v4.0.0`）：
> https://github.com/realsquall1980-art/pelican-test-v4/tree/main/deliverables
> 直链示例：https://raw.githubusercontent.com/realsquall1980-art/pelican-test-v4/main/deliverables/pelican-test.mp4


| 文件 | 大小 | SHA-256 | 说明 |
|---|---|---|---|
| `pelican-test.mp4` | 73,079,506 B | `583d828f6e6272374fd07bd433552797af7538978eabe80ed46546ae547cc624` | 成片：H.264 High / yuv420p (tv) / 1920×1080 / 60 fps CFR / 8220 帧 / 137.000 s；AAC-LC 256k 48 kHz 立体声；faststart |
| `film_mix.wav` | 26,304,044 B | `b54ec8a9ac9a9f1c582bc3be8b80fcf2606d776029ea959634a016aba8070a50` | 离线配乐：48 kHz / 16-bit / 立体声 / 137.000 s；**−16.1 LUFS**、LRA 3.9 LU、真峰值 **−4.2 dBFS** |
| `contact-sheet.jpg` | 716,897 B | `26fbac43662c1982f670d1dbbac7f463ab2371076bc4d4f7d8df014e5ee4ff23` | 全片 27 格接触表（片头/每格中点/通电/李萨如/蒸汽波/片尾） |
| `verify.txt` | — | — | `tools/verify.mjs` 实测 PASS/FAIL 报告（含 12 时点确定性、响度、同步特征、MP4 规格） |

## v4 相对 v3/v1（旧版加补丁）的不同

- **20 格全部重写**：`src/scenes/scene01..scene20.js` 全新代码（v3 是在 v2 上改 13 处）；骨架 `src/kit`、`src/rig`、`src/beat`、调度 `src/main.js`、片头片尾同为 v4 新写。
- **配乐全新**：`src/audio/synth.js`（44 个合成原语）+ `score.js`（总谱）+ `offline.js` / `realtime.js`；20 种时代乐器 + 蒸汽波磁带链（151.2 BPM / +4 半音素材 → 0.7937 倍速 / 4 kHz 低通 / 4.2 s 高湿混响 / 0.5 Hz 晃动 / 跳针 4 次）。
- 用户点名修改全部落实：第 2 格埃及「更旧」（罩染、地仗剥落露草筋泥、分叉裂缝、烟熏水渍、盐霜、点状起甲）；第 4 格唐白描「更细致」（四层翼羽带羽枝、冠翎、喙囊褶、十八辐双勾轮、披帛飘带）。

## 里程碑同步点（画面 ↔ 声音）

| 时刻 | 画面 | 配乐 |
|---|---|---|
| 4.0 s | 片头第二条字幕落在强拍 | 低音弦乐重音 |
| 每 6 s 边界（5/11/17/…/119） | 鹈鹕穿过画框（强拍，镜头轻推） | 车铃 + 该格首拍乐器进入 |
| 79.0–80.0 s（13 呐喊） | 尖叫者回头被吓到→表情变正常 | 弦乐走调尖叫 1 s 后回正 |
| 88.3–89.0 s（14→15） | 墙上影子「通电」泛绿 → 硬切示波器 | 上升通电尖啸 → 60 Hz 管哼 |
| 91.05–92.86 s（15） | 转错旋钮 → 李萨如图形 → 弹回 | 双音滑哨扭曲 → 弹回 |
| 97.25–98.1 s（16） | 跳坑吃金币、1UP | 跳跃上扫、吃币双音、原创 1UP |
| 103.0/104.0/105.0/106.0 s（17） | 窗口抖动踩强拍 | 低频猛击 + 双击提示音 |
| 109.0–110.0 s（18） | 胸像转头；磁带跳针 | 半拍循环 4 次后接回 |
| 115.0 s（19） | 红心爆开、点赞数跳升 | 钹爆 + 「叮」 |
| 124.45 s（20） | 「✓ SVG 渲染完成 · 0 errors」 | 两声钢片琴 |
| 129.5/130.0/130.5/131.0 s | 闪光灯咔嚓 ×4 | 快门声 ×4（渐弱段内） |
| 135.32 s | 鹈鹕掠过空席位后 | 全片最后一声车铃（至 136.9 s 复静） |

## 许可与致谢

- 代码 MIT（`LICENSE`）；成片 CC BY-NC 4.0（`LICENSE-MEDIA.md`）；第三方 p5.js 2.3.4（LGPL-2.1）/ p5.brush 2.2.3（MIT）见 `THIRD_PARTY_NOTICES.md`。
- 灵感：《Superman in Flight》；参考仓库 `Tunai-0511/meme67-art-history` 只读对照、未 fork、未取用其任何影片/封面/帧/音频/文案/构图/笑点。
