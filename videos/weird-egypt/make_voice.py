"""Voice for the weird-Egypt short, read from SCRIPT.md (the lines under each "## N ·" heading).
Narrator: Kokoro am_fenrir, fast and tight (the countdown format runs at about 3.5-4 words a second with almost no gaps).
Writes audio/voice.wav (cleaned, 48 kHz) and audio/lines.json (sec = countdown number, text, start, end).
usage: python3 -I make_voice.py <kokoro_model_dir> [speed]"""
import os, re, sys, json, subprocess
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

HERE = os.path.dirname(os.path.abspath(__file__))
SPEED = float(sys.argv[2]) if len(sys.argv) > 2 else 1.3
src = open(os.path.join(HERE, "SCRIPT.md"), encoding="utf-8").read().split("\n## What")[0]
lines, sec = [], None
for raw in src.split("\n"):
    m = re.match(r"## (\d+) ·", raw)
    if m: sec = int(m.group(1)); continue
    t = raw.strip()
    if sec is None or not t or t.startswith(("#", "---")): continue
    lines.append((sec, t))

SAYS = {"Tutankhamun": "Tutankhamen", "2010": "twenty ten", "1963": "nineteen sixty-three"}

def pause_after(i):
    sec, t = lines[i]
    if i + 1 >= len(lines): return 1.2
    if lines[i + 1][0] != sec: return .32          # next countdown item: a short beat (the whoosh lands here)
    if t.endswith(":"): return .28
    return .12

k = Kokoro(os.path.join(sys.argv[1], "kokoro-v1.0.onnx"), os.path.join(sys.argv[1], "voices-v1.0.bin"))
sr = 24000; parts = [np.zeros(int(.25 * sr), np.float32)]; pos = .25; meta = []
for i, (sec, text) in enumerate(lines):
    say = text
    for a_, b_ in SAYS.items(): say = say.replace(a_, b_)
    a, sr = k.create(say, voice="am_fenrir", speed=SPEED, lang="en-us")
    nz = np.nonzero(np.abs(a) > 0.01)[0]; a = a[max(0, nz[0] - 240): nz[-1] + 600]
    n = int(.006 * sr); a[:n] *= np.linspace(0, 1, n); a[-n:] *= np.linspace(1, 0, n)
    meta.append({"i": i, "sec": sec, "text": text, "start": round(pos, 3), "end": round(pos + len(a) / sr, 3)})
    p = pause_after(i); pos += len(a) / sr + p
    parts += [a, np.zeros(int(p * sr), np.float32)]

raw = os.path.join(HERE, "audio", "voice_raw.wav")
sf.write(raw, np.concatenate(parts), sr)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", raw, "-af",
                "highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-16:TP=-1.5:LRA=9",
                "-ar", "48000", os.path.join(HERE, "audio", "voice.wav")], check=True)
json.dump(meta, open(os.path.join(HERE, "audio", "lines.json"), "w"), indent=1)
print(len(lines), "lines, total", round(pos, 1), "s")
