#!/bin/bash
# contact sheet: start / middle / end frame of every shot from a rendered video -> out/contact.jpg
# usage: tools/contact.sh <video.mp4>
cd "$(dirname "$0")/.."
V=$1; mkdir -p out/contact; rm -f out/contact/*.jpg
FR=$(node -e '
const s=require("fs").readFileSync("src/Preview.tsx","utf8");const re=/id: "(\w+)", start: ([\d.]+), end: ([\d.]+)/g;let m,o=[];
while((m=re.exec(s))){const a=Math.round(+m[2]*24),b=Math.round(+m[3]*24);o.push(`${m[1]}:${a+10}`,`${m[1]}:${Math.round((a+b)/2)}`,`${m[1]}:${b-10}`)}console.log(o.join(" "))')
for x in $FR; do n=${x%%:*}; f=${x#*:}; ffmpeg -v error -y -ss $(echo "scale=4; $f/24" | bc) -i "$V" -frames:v 1 -vf scale=480:270 out/contact/${f}_$n.jpg; done
python3 - <<'PY'
from PIL import Image, ImageDraw
import glob, os
fs = sorted(glob.glob("out/contact/*_*.jpg"), key=lambda p: int(os.path.basename(p).split("_")[0]))
rows = [fs[i:i+3] for i in range(0, len(fs), 3)]
W, H = 480, 270
sheet = Image.new("RGB", (W * 3, H * len(rows)), "black"); d = ImageDraw.Draw(sheet)
for r, row in enumerate(rows):
    for c, p in enumerate(row):
        sheet.paste(Image.open(p).resize((W, H)), (c * W, r * H)); d.text((c * W + 6, r * H + 4), os.path.basename(p), fill="yellow")
sheet.save("out/contact.jpg", quality=85); print("sheet", len(fs), "frames")
PY
