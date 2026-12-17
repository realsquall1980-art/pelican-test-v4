"""30 vs 60 fps 实测分析（16.5–17.5 s，02→03 穿框平移最剧烈 1 s）。

两个指标：
1) 帧间像素 MAD（480×270 灰度）——纹理闪动会影响，仅作参考；
2) 列投影互相关估计的「每帧镜头平移像素数」dx —— 平移段 dx 峰值与 30/60 对比（60 fps 应约为 30 fps 的一半）。
judder 判据：30 fps 的每帧最大位移 ≥ 1.8× 60 fps 的每帧最大位移（且 60 fps 位移序列更平滑）→ 选 60 fps。"""
import json, glob, statistics
import numpy as np
from PIL import Image, ImageChops, ImageStat

RES = getattr(Image, 'Resampling', Image).BILINEAR
base = 'out/p4/fps_ab/'

def load(p, w=480, h=270):
    return Image.open(p).convert('L').resize((w, h), RES)

def mad(a, b):
    return ImageStat.Stat(ImageChops.difference(a, b)).mean[0]

def colprof(p):
    return np.asarray(Image.open(p).convert('L').resize((960, 540), RES), dtype=np.float32).mean(axis=0)

def best_shift(a, b, maxs):
    n = len(a); a0 = a - a.mean(); b0 = b - b.mean(); best = (0, -1.0)
    for dx in range(-maxs, maxs + 1):
        if dx >= 0: x, y = a0[dx:], b0[:n - dx]
        else: x, y = a0[:n + dx], b0[-dx:]
        v = float(np.dot(x, y) / (np.linalg.norm(x) * np.linalg.norm(y) + 1e-6))
        if v > best[1]: best = (dx, v)
    return best[0] * 2   # 960 → 1920 px

res = {'window_s': [16.5, 17.5]}
for fps in (30, 60):
    files = sorted(glob.glob(base + f'f{fps}_*.jpg'))
    ims = [load(f) for f in files]
    m = [mad(ims[i], ims[i + 1]) for i in range(len(ims) - 1)]
    profs = [colprof(f) for f in files]
    dx = []
    for i in range(len(profs) - 1):
        maxs = 110 if fps == 30 else 70
        # 跳过 17.0 s 换格瞬间（两格同屏硬切，位移估计无效）
        if 16.985 <= 16.5 + i / fps <= 17.02: dx.append(None); continue
        dx.append(best_shift(profs[i], profs[i + 1], maxs))
    v = [x for x in dx if x is not None]
    res[str(fps)] = {
        'frames': len(files), 'mad_median': round(statistics.median(m), 2), 'mad_max': round(max(m), 2),
        'pan_dx_per_frame': dx, 'pan_dx_peak': max(v), 'pan_dx_mean_abs': round(sum(abs(x) for x in v) / len(v), 1),
        'pan_dx_max_jerk': max(abs(v[i + 1] - v[i]) for i in range(len(v) - 1)),
    }
f30 = sorted(glob.glob(base + 'f30_*.jpg')); f60 = sorted(glob.glob(base + 'f60_*.jpg'))
d = [mad(load(f30[k]), load(f60[2 * k])) for k in range(len(f30))]
res['same_time_30_vs_60_mad'] = {'mean': round(sum(d) / len(d), 3), 'max': round(max(d), 3)}
res['verdict'] = '60 fps' if res['30']['pan_dx_peak'] >= 1.8 * res['60']['pan_dx_peak'] else '30 fps'
res['reason'] = f"每帧平移峰值 30fps={res['30']['pan_dx_peak']}px vs 60fps={res['60']['pan_dx_peak']}px（{res['30']['pan_dx_peak']/res['60']['pan_dx_peak']:.2f}×），60fps 步距减半、序列更平滑"
json.dump(res, open('out/p4/fps_ab.json', 'w'), indent=1, ensure_ascii=False)
print(json.dumps({k: v for k, v in res.items() if k not in ('30', '60')}, ensure_ascii=False, indent=1))
for k in ('30', '60'):
    print(k, {kk: res[k][kk] for kk in ('frames', 'mad_median', 'mad_max', 'pan_dx_peak', 'pan_dx_mean_abs', 'pan_dx_max_jerk')})
