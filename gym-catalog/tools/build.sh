#!/bin/bash
# Builds what gets handed over: the launch ZIP and the design room. usage: build.sh <out_dir>
set -e; cd "$(dirname "$0")"; mkdir -p "$1/room"
python3 preview.py "$1/room/catalog.html"
node -e 'global.window={};require(process.argv[1]);const s=window.SETTINGS,o={};for(const k of ["storeName","mainColour","textColour","backdrop","oldPriceLine","font","corners","outline","outlineColour","words"])o[k]=s[k];const fs=require("fs");fs.writeFileSync(process.argv[3],fs.readFileSync(process.argv[2],"utf8").replace("/*DEFAULTS*/",()=>JSON.stringify(o)))' "$PWD/../site/settings.js" "$PWD/../design-room/index.html" "$1/room/index.html"
rm -rf __pycache__; python3 -c 'import shutil,sys;shutil.make_archive(sys.argv[1],"zip","../site")' "$1/gym-catalog-site"
