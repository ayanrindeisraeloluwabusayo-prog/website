#!/bin/bash
# Builds what gets handed over: the launch ZIP and the design room. usage: build.sh <out_dir>
set -e; cd "$(dirname "$0")"; mkdir -p "$1/room"
python3 preview.py "$1/room/catalog.html"
node -e 'global.window={};const fs=require("fs"),t=fs.readFileSync(process.argv[1],"utf8");eval(t);const j=x=>JSON.stringify(x).replace(/</g,"\\u003c");fs.writeFileSync(process.argv[3],fs.readFileSync(process.argv[2],"utf8").replace("/*DEFAULTS*/",()=>j(window.SETTINGS)).replace("/*FILE*/",()=>j(t)).replaceAll("/*REPO*/","https://github.com/ayanrindeisraeloluwabusayo-prog/website/edit/claude/festive-newton-kaekfp/gym-catalog/site/"))' "$PWD/../site/settings.js" "$PWD/../design-room/index.html" "$1/room/index.html"
rm -rf __pycache__; python3 -c 'import shutil,sys;shutil.make_archive(sys.argv[1],"zip","../site")' "$1/gym-catalog-site"
