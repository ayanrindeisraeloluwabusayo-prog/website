#!/bin/bash
# Join the Blender frames (540x960, upscaled), the text layer and the mix into the delivery file (under 30 MB, ~2.7 Mb/s).
set -e; cd "$(dirname "$0")"; P=/home/user/website/assets-private/eazi
ffmpeg -y -v error -framerate 24 -i $P/frames/f%04d.png -framerate 24 -i $P/overlay/o%04d.png -i final/mix.wav \
  -filter_complex "[0]scale=1080:1920:flags=lanczos,unsharp=5:5:0.5,vignette=PI/6[b];[b][1]overlay=0:0,format=yuv420p[v]" \
  -map "[v]" -map 2 -c:v libx264 -preset slow -b:v 2.7M -maxrate 3.5M -bufsize 6M -c:a aac -b:a 160k -movflags +faststart \
  final/mr-eazi-mixamo-test.mp4
ls -la final/mr-eazi-mixamo-test.mp4
