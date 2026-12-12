#!/bin/sh
# usage: rf_loop.sh <scene.blend> <outdir> <plan.json>   (BLENDER = the blender command)
# Restarts render_fast.py after a crash until it prints "RF done".
HERE=$(cd "$(dirname "$0")" && pwd)
while true; do
  if "${BLENDER:-blender}" -b -P "$HERE/render_fast.py" -- "$1" "$2" "$3" 2>&1 | grep -E '^RF ' | tee -a "$2/run.log" | grep -q 'RF done'; then break; fi
  echo "RF restart" >> "$2/run.log"
done
