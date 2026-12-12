#!/bin/sh
# Joins the Blender cold open (fades to black) and the cartoon "Hour 0" scene (starts on black with the HOUR counter)
# into one sample: out/mix-sample.mp4.  Run after both parts are rendered.
set -e
cd "$(dirname "$0")"; mkdir -p out
ffmpeg -hide_banner -loglevel error -y -i ../blender-test/out/final.mp4 -i toon/out/final.mp4 \
  -filter_complex "[0:v]fps=30,scale=1920:1080,setsar=1,format=yuv420p[a];[1:v]fps=30,scale=1920:1080,setsar=1,format=yuv420p[b];[0:a]aresample=48000,aformat=channel_layouts=stereo[x];[1:a]aresample=48000,aformat=channel_layouts=stereo[y];[a][x][b][y]concat=n=2:v=1:a=1[v][au]" \
  -map "[v]" -map "[au]" -c:v libx264 -preset slow -crf 18 -c:a aac -b:a 192k -movflags +faststart out/mix-sample.mp4
echo "wrote out/mix-sample.mp4"
