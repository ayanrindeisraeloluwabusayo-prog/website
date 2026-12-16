#!/usr/bin/env bash
# Download Quaternius' free Universal Animation Library 1 + 2 (CC0) from itch.io and put the two .glb files where the
# videos expect them. usage: bash tools/ual/get_ual.sh <video project>/public/models
set -euo pipefail
OUT="$(realpath -m "${1:?give the public/models folder}")"; mkdir -p "$OUT"; T=$(mktemp -d); cd "$T"
get() { # $1 = itch slug, $2 = upload id
  curl -s -c cj -b cj "https://quaternius.itch.io/$1" > page.html
  csrf=$(grep -o 'csrf_token" value="[^"]*"' page.html | head -1 | sed 's/.*value="//;s/"$//')
  url=$(curl -s -c cj -b cj -X POST -H "X-Requested-With: XMLHttpRequest" --data-urlencode "csrf_token=$csrf" \
    "https://quaternius.itch.io/$1/file/$2?source=view_game&as_props=1&after_download_lightbox=true" | python3 -c "import sys,json;print(json.load(sys.stdin)['url'])")
  curl -sL -o "$1.zip" "$url"; }
get universal-animation-library 17958403
get universal-animation-library-2 17958478
unzip -o -j -q universal-animation-library.zip "*/Unreal-Godot/UAL1_Standard.glb"
unzip -o -j -q universal-animation-library-2.zip "*/Unreal-Godot/UAL2_Standard.glb"
cp UAL1_Standard.glb "$OUT/ual1.glb"
cp UAL2_Standard.glb "$OUT/ual2.glb"
echo "saved ual1.glb + ual2.glb to $OUT"
