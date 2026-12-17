#!/usr/bin/env python3
"""把若干帧图拼成带编号与时间标签的接触表。
用法: sheet.py <帧目录> <输出.jpg> <列数> <每格宽> [标签1|标签2|...]
"""
import sys, os, glob
from PIL import Image, ImageDraw, ImageFont

d, out, cols, cell = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
labels = sys.argv[5].split('|') if len(sys.argv) > 5 else []
files = sorted(glob.glob(os.path.join(d, '*.jpg')) + glob.glob(os.path.join(d, '*.png')))
H = round(cell * 9 / 16)
HEAD = 28
rows = (len(files) + cols - 1) // cols
sheet = Image.new('RGB', (cols * cell + (cols + 1) * 4, HEAD + rows * (H + HEAD) + 4), (14, 12, 11))
font = None
for fp in ['/System/Library/Fonts/PingFang.ttc', '/System/Library/Fonts/STHeiti Medium.ttc', '/System/Library/Fonts/Hiragino Sans GB.ttc', '/Library/Fonts/Arial Unicode.ttf']:
    if os.path.exists(fp):
        try:
            font = ImageFont.truetype(fp, 15)
            break
        except Exception:
            pass
dr = ImageDraw.Draw(sheet)
for i, f in enumerate(files):
    im = Image.open(f).convert('RGB').resize((cell, H), Image.LANCZOS)
    r, c = divmod(i, cols)
    x = 4 + c * (cell + 4)
    y = HEAD + r * (H + HEAD) + 4
    sheet.paste(im, (x, y + HEAD))
    lab = ('#%02d  ' % (i + 1)) + (labels[i] if i < len(labels) else os.path.basename(f))
    dr.text((x + 4, y + 4), lab, fill=(236, 226, 204), font=font)
sheet.save(out, quality=90)
print('sheet', out, sheet.size)
