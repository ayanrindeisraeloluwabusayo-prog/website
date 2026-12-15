#!/bin/bash
# draws every still (k = 0..N-1, photographed at 2 + 2k) in batches of 12, one fresh browser per batch, skipping finished ones.
# usage: bash render_stills.sh <scale> <outdir>   (1.1 for the final 1188x2112 stills; 0.4 for a quick check)
cd "$(dirname "$0")"
SCALE=${1:-1.1}; OUT=${2:-out/stills}; mkdir -p $OUT
export BORIS_HOME=${BORIS_HOME:-/tmp/claude-0/-home-user-website/472115d8-5cf8-55b9-a3b4-e9308fc55ac5/scratchpad/boris-home}
export NODE_PATH=$BORIS_HOME/node_modules BORIS_CHROME=${BORIS_CHROME:-/opt/pw-browsers/chromium-1243/chrome-linux64/chrome}
N=$(grep -ho "^still(" scenes/*.js | wc -l)
for b in $(seq 0 12 $((N-1))); do
  T=""; for k in $(seq $b $((b+11))); do [ $k -ge $N ] && break; [ -f $OUT/still_$(printf %03d $k).png ] && continue; T="$T,$((2+2*k))"; done
  [ -z "$T" ] && continue
  timeout 900 node ../../.claude/skills/boris-3d/tools/engine.mjs frame . --times ${T#,} --scale $SCALE > /dev/null 2>&1
  for k in $(seq $b $((b+11))); do f=out/frame_$((2+2*k)).00.png; [ -f $f ] && mv $f $OUT/still_$(printf %03d $k).png; done
  echo "batch $b: $(ls $OUT | wc -l)/$N"
done
