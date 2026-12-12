#!/bin/sh
# rb_loop.sh <blend> <outdir> <frames like 1-316,412-856>
# Re-runs render_blend.py until every frame exists (Blender built from the bpy package crashes every few frames).
# BLENDER: the stand-in blender command (a script that runs blender_shim.py with the bpy venv's python).
HERE=$(dirname "$0")
for i in $(seq 1 400); do
  CZ_PY=python3 "$BLENDER" -b --factory-startup -P "$HERE/render_blend.py" -- "$1" "$2" "$3" 2>&1 | grep --line-buffered "^RB"
  python3 - "$2" "$3" <<'P' && exit 0
import sys, os
out, spec = sys.argv[1], sys.argv[2]; fr = []
for p in spec.split(','):
    if '-' in p: a, b = p.split('-'); fr += range(int(a), int(b) + 1)
    else: fr.append(int(p))
sys.exit(0 if all(os.path.exists(os.path.join(out, f'{f:04d}.png')) for f in fr) else 1)
P
  echo "RB restart $i"
done
