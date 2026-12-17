#!/usr/bin/env bash
# 批量接触表 + 确定性复测（v4 P2 全批次）
set -u
cd /Volumes/Hermes扩展盘/QuantOS2/projects/pelican-test-v4 || exit 1
echo "== contact sheets =="
node tools/contact-sheet.mjs --times 47.4,48.4,49.4,50.4,51.4,52.4 --cols 3 --cell 600 --out out/p2/p2_scene08.jpg 2>&1 | tail -1
node tools/contact-sheet.mjs --times 53.4,54.4,55.4,56.4,57.4,58.4 --cols 3 --cell 600 --out out/p2/p2_scene09.jpg 2>&1 | tail -1
node tools/contact-sheet.mjs --times 59.4,60.4,61.4,62.4,63.4,64.4 --cols 3 --cell 600 --out out/p2/p2_scene10.jpg 2>&1 | tail -1
node tools/contact-sheet.mjs --times 65.4,66.4,67.4,68.4,69.4,70.4 --cols 3 --cell 600 --out out/p2/p2_scene11.jpg 2>&1 | tail -1
node tools/contact-sheet.mjs --times 72.4,73.4,74.4,75.4,76.4,77.4 --cols 3 --cell 600 --out out/p2/p2_scene12.jpg 2>&1 | tail -1
node tools/contact-sheet.mjs --times 78.4,79.4,80.4,81.4,82.4,83.4 --cols 3 --cell 600 --out out/p2/p2_scene13.jpg 2>&1 | tail -1
node tools/contact-sheet.mjs --times 84.4,85.4,86.4,87.4,88.4,89.4 --cols 3 --cell 600 --out out/p2/p2_scene14.jpg 2>&1 | tail -1
node tools/contact-sheet.mjs --times 90.4,91.4,92.4,93.4,94.4,95.4 --cols 3 --cell 600 --out out/p2/p2_scene15.jpg 2>&1 | tail -1
node tools/contact-sheet.mjs --times 96.4,97.4,98.4,99.4,100.4,101.4 --cols 3 --cell 600 --out out/p2/p2_scene16.jpg 2>&1 | tail -1
node tools/contact-sheet.mjs --times 102.4,103.4,104.4,105.4,106.4,107.4 --cols 3 --cell 600 --out out/p2/p2_scene17.jpg 2>&1 | tail -1
node tools/contact-sheet.mjs --times 108.4,109.4,110.4,111.4,112.4,113.4 --cols 3 --cell 600 --out out/p2/p2_scene18.jpg 2>&1 | tail -1
node tools/contact-sheet.mjs --times 120.4,121.4,122.4,123.4,124.4,125.4 --cols 3 --cell 600 --out out/p2/p2_scene20.jpg 2>&1 | tail -1
echo "== determinism =="
for t in 78.4 86.4 92.6 97.75 104.6 109.6 121.4 124.9; do
  node tools/render.mjs --still $t --out out/p2/dA.png >/dev/null 2>&1
  node tools/render.mjs --still $t --out out/p2/dB.png >/dev/null 2>&1
  /usr/bin/python3 -c "
from PIL import Image, ImageChops
a=Image.open('out/p2/dA.png').convert('RGB'); b=Image.open('out/p2/dB.png').convert('RGB')
d=ImageChops.difference(a,b).getbbox()
print('t=$t', 'SAME' if d is None else 'DIFF '+str(d))"
done
echo "== done =="
