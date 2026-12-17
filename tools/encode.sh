#!/usr/bin/env bash
# 成片编码：out/final_frames/f_00000.jpg…（60 fps）+ audio/out/film_mix.wav → out/pelican-test.mp4
#   bash tools/encode.sh
set -euo pipefail
cd "$(dirname "$0")/.."
FPS=${FPS:-60}; FR=${FRAMES:-out/final_frames}; WAV=${WAV:-audio/out/film_mix.wav}; OUT=${OUT:-out/pelican-test.mp4}
ffmpeg -hide_banner -y -framerate "$FPS" -start_number 0 -i "$FR/f_%05d.jpg" -i "$WAV" \
  -map 0:v:0 -map 1:a:0 -t 137 \
  -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" \
  -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -profile:v high -level 4.2 -g 120 -bf 2 \
  -color_range tv -color_primaries bt709 -color_trc bt709 -colorspace bt709 \
  -c:a aac -b:a 256k -ar 48000 -ac 2 \
  -movflags +faststart -metadata title="鹈鹕测试 / The Pelican Test" -metadata comment="137 s code-generated short film · 120 BPM · 20 eras · pelican-test-v4" "$OUT"
ffprobe -v error -show_entries format=duration,size,bit_rate:stream=codec_name,profile,width,height,r_frame_rate,pix_fmt,sample_rate,channels -of default=nw=1 "$OUT"
ls -la "$OUT"
