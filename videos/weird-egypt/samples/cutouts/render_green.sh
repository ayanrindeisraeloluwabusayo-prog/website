#!/bin/bash
# draws the 10 green-screen cut-outs (still k is photographed at 2 + 2k) into green/cut_k.png, about 15 s in all.
# The hauling crew (k = 5) is drawn at double size because it is a wide group in a tall frame.
cd "$(dirname "$0")"
export BORIS_HOME=${BORIS_HOME:-/tmp/claude-0/-home-user-website/472115d8-5cf8-55b9-a3b4-e9308fc55ac5/scratchpad/boris-home}
export NODE_PATH=$BORIS_HOME/node_modules BORIS_CHROME=${BORIS_CHROME:-/opt/pw-browsers/chromium-1243/chrome-linux64/chrome}
E=../../../../.claude/skills/boris-3d/tools/engine.mjs; mkdir -p green
node $E frame . --times 2,4,6,8,10,14,16,18,20 --scale 1.1 > /dev/null && node $E frame . --times 12 --scale 2 > /dev/null
for k in 0 1 2 3 4 5 6 7 8 9; do mv out/frame_$((2+2*k)).00.png green/cut_$k.png; done; ls green
