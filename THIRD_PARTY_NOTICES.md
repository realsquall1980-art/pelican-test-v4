# THIRD_PARTY_NOTICES

本仓库只随附两个第三方运行库，均以原许可（vendor 内随附原文）分发，未作修改：

| 组件 | 版本 | 用途 | 许可 | 许可原文 |
|---|---|---|---|---|
| p5.js | 2.3.4（`vendor/p5.min.js`） | WebGL 画布 + 片头铅笔素描的 p5.brush 载体 | LGPL-2.1 | `vendor/p5-license.txt` |
| p5.brush | 2.2.3（`vendor/p5.brush.js`、`vendor/brush.standalone.js`） | 程序化笔触（片头素描等） | MIT（© 2023–2026 Alejandro Campos Uribe） | `vendor/p5.brush-LICENSE.md` |

构建期开发依赖（不入库）：`puppeteer-core`（Apache-2.0，仅用于无头 Chrome 驱动，不随产物分发）。
环境要求：Node.js 20+、Google Chrome、ffmpeg。

## 灵感与参考

- 灵感：代码短片《Superman in Flight》（超人飞过 20 种艺术风格）。
- 参考仓库（只读对照，未 fork、未取用其代码/影片/封面/渲染帧/音频/配音/美术简报文字/构图/笑点）：
  https://github.com/Tunai-0511/meme67-art-history
- 本仓库全部源码、20 个场景、配乐合成器与总谱、工具链均为独立编写；无任何参考仓库代码片段，故无需转载其 MIT 声明。参考仓库的影片、封面、渲染帧与音频保留所有权利，本仓库不使用其中任何内容。
