#!/bin/bash
# renders every background still at 1920x1080 (skips finished ones), cleans the grain with nlmeans
cd "$(dirname "$0")"; mkdir -p out
while read name set cx cy cz lx ly lz; do
  [ -f out/$name.png ] && continue
  blender -b --python sets.py -- $set out/${name}_raw.png $cx $cy $cz $lx $ly $lz 96 1920 1080 > out/$name.log 2>&1 < /dev/null
  ffmpeg -nostdin -loglevel error -y -i out/${name}_raw.png -vf "nlmeans=s=2.4:p=7:r=13" out/$name.png && echo done $name
done < shots.txt
