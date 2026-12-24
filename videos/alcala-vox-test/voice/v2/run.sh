#!/bin/bash
cd /home/user/website/videos/alcala-vox-test/voice/v2
PY=/home/user/cbx/.venv/bin/python; X=/home/user/website/tools/free-voice/expressive.py
$PY $X sample.txt c2.raw.wav ref-voice1.wav 0.6 0.45 > c2.log 2>&1; echo EXIT $? >> c2.log
$PY $X sample.txt c3.raw.wav ref-A.wav 0.8 0.35 > c3.log 2>&1; echo EXIT $? >> c3.log
