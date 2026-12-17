// 占位场景（P2 待重画）：只用时代编号与名字铺一块底，提示该格尚未完成。
import * as K from '../kit/index.js';
const TINTS = ['#8a5a34', '#c9a25c', '#3a3630', '#d8ccb4', '#9a9484', '#c2b192', '#c8a26a', '#4f7f96', '#e0dcca', '#5c4428',
  '#7fa8bf', '#2b3f7a', '#a8602e', '#3c3c40', '#0d1510', '#2f2858', '#9ec3e0', '#d98fd0', '#202024', '#12161c'];
export function draw(ctx, local, global, meta, env) {
  const i = (meta && meta.i) || 0;
  ctx.fillStyle = TINTS[i] || '#444'; ctx.fillRect(0, 0, 1000, 1000);
  K.speckle(ctx, 1000, 1000, { seed: i * 7 + 1, n: 900, light: 0.05, dark: 0.08 });
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3; ctx.setLineDash([18, 14]); ctx.strokeRect(40, 40, 920, 920); ctx.setLineDash([]);
  K.text(ctx, '待重画', 500, 470, { size: 76, fam: K.F.song, weight: 700, color: 'rgba(255,255,255,0.75)', align: 'center' });
  K.text(ctx, `${String(i + 1).padStart(2, '0')} · ${meta && meta.zh}`, 500, 540, { size: 34, fam: K.F.song, color: 'rgba(255,255,255,0.6)', align: 'center' });
  K.text(ctx, String(meta && meta.en), 500, 580, { size: 22, fam: K.F.latin, color: 'rgba(255,255,255,0.45)', align: 'center' });
}
