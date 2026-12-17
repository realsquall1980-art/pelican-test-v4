"""示波器「转错旋钮」段验证：短时频谱通量（spectral flux，越大 = 频谱越不稳定/扭曲）。
窗口：normal 89.30–91.00 s，warp 91.15–92.80 s（局部 2.05–3.86 s），normal 93.00–94.60 s。
判据：warp flux ≥ normal1 + 0.3。输出 JSON：{n1, warp, n2}。"""
import json, sys, wave
import numpy as np

path = sys.argv[1] if len(sys.argv) > 1 else 'audio/out/film_mix.wav'
w = wave.open(path); sr = w.getframerate()
w.setpos(int(88.8 * sr))
x = np.frombuffer(w.readframes(int(6.4 * sr)), dtype='<i2').reshape(-1, 2).mean(axis=1) / 32768
w.close()
win, hop = 2048, 1024
cen, fl, prev = [], [], None
freqs = np.fft.rfftfreq(win, 1 / sr)
for i in range(0, len(x) - win, hop):
    S = np.abs(np.fft.rfft(x[i:i + win] * np.hanning(win))) + 1e-9
    cen.append(float((S * freqs).sum() / S.sum()))
    if prev is not None: fl.append(float(np.mean(np.abs(np.log(S) - np.log(prev)))))
    prev = S
cen = np.array(cen); fl = np.array(fl)
tc = 88.8 + (np.arange(len(cen)) + 0.5) * hop / sr; tf = tc[1:]
def m(t, a, b): return (t >= a) & (t < b)
out = {
    'n1': round(float(fl[m(tf, 89.3, 91.0)].mean()), 3),
    'warp': round(float(fl[m(tf, 91.15, 92.8)].mean()), 3),
    'n2': round(float(fl[m(tf, 93.0, 94.6)].mean()), 3),
    'centroid_n1': round(float(cen[m(tc, 89.3, 91.0)].mean()), 0),
    'centroid_warp': round(float(cen[m(tc, 91.15, 92.8)].mean()), 0),
}
print(json.dumps(out))
