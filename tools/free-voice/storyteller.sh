#!/bin/bash
# The owner's free true-crime storyteller voice (23 Dec 2026), matched by feel (pitch, pitch movement, pace, tone) to a
# narrator style the owner liked. Not a clone: Kokoro blends + Praat pitch shaping + overall EQ.
# usage: storyteller.sh <script.txt> <out.wav> [1|2]   (voice 1 = the owner's choice)
# Pace and mood are marked in the script with tags ([slow] [fast] [tense] [low] [soft] [pause 0.8] and |): see directed.py.
set -e
T=$(cd "$(dirname "$0")" && pwd); IN="$1"; OUT="$2"; V="${3:-1}"
if [ "$V" = 2 ]; then BL="am_onyx:0.6,am_liam:0.4"; RG=1.45; else BL="am_onyx:0.45,am_fenrir:0.35,am_liam:0.2"; RG=1.3; fi
REF="$T/../../videos/alcala-vox-test/voice/tests/3-markvale-american.mp3"   # tone (EQ) reference only
SPEED="${SPEED:-0.98}"; GAP="${GAP:-0.5}"; PGAP="${PGAP:-0.75}"   # owner chose this base pace (24 Dec); mood changes are marked in the script
python3 -I "$T/directed.py" /opt/kokoro "$IN" "$OUT.raw.wav" "$BL" $SPEED $GAP $PGAP >/dev/null
python3 -I "$T/shape.py" "$OUT.raw.wav" "$OUT.shape.wav" 96 $RG 0.97          # deep median 96 Hz, wider rise and fall
ffmpeg -hide_banner -loglevel error -y -i "$OUT.shape.wav" -af "highpass=f=55,acompressor=threshold=-22dB:ratio=2.5:attack=10:release=150" -ar 44100 "$OUT.c.wav"
python3 -I "$T/tone_match.py" "$REF" "$OUT.c.wav" "$OUT.m.wav" 0.9
L=$(ffmpeg -hide_banner -nostats -i "$OUT.m.wav" -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1 | awk '{print $2}')
ffmpeg -hide_banner -loglevel error -y -i "$OUT.m.wav" -af "volume=$(python3 -c "print(-16-($L))")dB,alimiter=limit=0.85:level=0" -ar 44100 "$OUT"
mv "$OUT.raw.wav.sents.json" "$OUT.sents.json" 2>/dev/null || true
rm -f "$OUT.raw.wav" "$OUT.shape.wav" "$OUT.c.wav" "$OUT.m.wav"
echo "done: $OUT (check every line with hear.py; redo any misheard word)"
