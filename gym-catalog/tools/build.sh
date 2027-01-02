#!/bin/bash
# Builds what gets handed over: the launch ZIP and the design room. usage: build.sh <out_dir>
set -e; cd "$(dirname "$0")"; mkdir -p "$1/room"
python3 preview.py "$1/room/catalog.html"
node build.js "$1/room/index.html"
rm -rf __pycache__; python3 -c 'import shutil,sys;shutil.make_archive(sys.argv[1],"zip","../site")' "$1/gym-catalog-site"
