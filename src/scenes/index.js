// 场景注册表：版块 i → src/scenes/sceneNN.js（每版块一个文件）
// 契约（全部可选，draw 必需）：
//   draw(ctx, local, global, meta, env)   1000×1000 面板内作画（底 240px 被路面遮住：主体放 y<760）
//   rig(ctx, t, pose)                     前景路上骑手的该时代画法（不给则用默认骨架）
//   hideRig = true                        前景骑手不画（鹈鹕画在面板内部）
//   zoom(local) → {z, fx, fy, w}          面板特写（fx/fy 为面板坐标焦点；w=0..1 特写强度，前景随之淡出）
//   takeover(ctx, local, global, env)     整屏接管（env = {VW:1920, VH:1080}）
//   brush(p, local, t)                    p5.brush 笔触（面板坐标 0..1000；p 已是 WEBGL 实例，原点在画布中心）
//   roadTint                              路面染色（rgba 字符串）
import * as scene01 from './scene01.js';
import * as scene02 from './scene02.js';
import * as scene03 from './scene03.js';
import * as scene04 from './scene04.js';
import * as scene05 from './scene05.js';
import * as scene06 from './scene06.js';
import * as scene07 from './scene07.js';
import * as scene08 from './scene08.js';
import * as scene09 from './scene09.js';
import * as scene10 from './scene10.js';
import * as scene11 from './scene11.js';
import * as scene12 from './scene12.js';
import * as scene13 from './scene13.js';
import * as scene14 from './scene14.js';
import * as scene15 from './scene15.js';
import * as scene16 from './scene16.js';
import * as scene17 from './scene17.js';
import * as scene18 from './scene18.js';
import * as scene19 from './scene19.js';
import * as scene20 from './scene20.js';
const MODS = [scene01, scene02, scene03, scene04, scene05, scene06, scene07, scene08, scene09, scene10,
  scene11, scene12, scene13, scene14, scene15, scene16, scene17, scene18, scene19, scene20];
export function getMod(i) { return MODS[i] || { draw: () => {} }; }
