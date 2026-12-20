#!/bin/bash
# Voice + scene sounds for the Mr Eazi test (owner's rules: no music; effects ducked ~14 dB under the voice and ~24 LU quieter
# overall; final -14 LUFS). usage: bash mix.sh <out.wav>
set -e; cd "$(dirname "$0")"; OUT=${1:-final/mix.wav}; mkdir -p final
ffmpeg -y -v error -i voice/narr1.wav -i voice/eazi.wav -i voice/narr2.wav \
  -filter_complex "[0]adelay=300|300[a];[1]adelay=4750|4750[b];[2]adelay=7600|7600[c];[a][b][c]amix=inputs=3:normalize=0,apad=whole_dur=10,atrim=0:10,highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-16:TP=-1.5:LRA=9,aresample=48000" \
  -ac 2 /tmp/claude-0/s/133595503573/scratchpad/eazi_voice.wav
ffmpeg -y -v error -ss 8 -t 10 -i sfx/423449_Street_Market_in_Sri_Lanka.mp3 -i sfx/827215_honkhonk_wav.mp3 \
  -filter_complex "[0]afade=t=in:d=0.3,afade=t=out:st=9.3:d=0.7,volume=1[m];[1]adelay=4500|4500,volume=2.2[h];[m][h]amix=inputs=2:normalize=0,apad=whole_dur=10,atrim=0:10,loudnorm=I=-40:TP=-9,aresample=48000" \
  -ac 2 /tmp/claude-0/s/133595503573/scratchpad/eazi_sfx.wav
ffmpeg -y -v error -i /tmp/claude-0/s/133595503573/scratchpad/eazi_voice.wav -i /tmp/claude-0/s/133595503573/scratchpad/eazi_sfx.wav \
  -filter_complex "[0]asplit[v][sc];[1][sc]sidechaincompress=threshold=0.02:ratio=8:attack=30:release=350:makeup=1[d];[v][d]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1:LRA=9,aresample=48000" \
  "$OUT"
ffmpeg -v info -i "$OUT" -af ebur128 -f null - 2>&1 | grep -E "I:|Peak" | tail -2
