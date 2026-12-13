"""Voice for the no-fear 10-minute video, read straight from ../STORY-SCRIPT-10MIN.md (sections 1-14).
Narrator: Kokoro am_fenrir (a calm pace). Zara: af_heart (lines starting "ZARA:"). Everyone else's quoted lines are read by the
narrator. Writes audio/voice_raw.wav, audio/voice.wav (cleaned), audio/lines.json (section, speaker, text, start, end).
usage: python3 -I make_voice.py <kokoro_model_dir> [narrator_speed]"""
import os, re, sys, json, subprocess
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

HERE = os.path.dirname(os.path.abspath(__file__))
N, Z = "am_fenrir", "af_heart"
NSPEED = float(sys.argv[2]) if len(sys.argv) > 2 else 0.88

src = open(os.path.join(HERE, "..", "STORY-SCRIPT-10MIN.md"), encoding="utf-8").read().split("\n## What")[0]
lines, sec = [], 0
for raw in src.split("\n"):
    m = re.match(r"## (\d+) ·", raw)
    if m: sec = int(m.group(1)); continue
    t = raw.strip()
    if sec == 0 or not t or t.startswith(("#", "---")): continue
    who = N
    if t.startswith("ZARA:"): who, t = Z, t[5:].strip()
    lines.append((sec, who, t))

SAYS = {"S.M.'s": "S. Em's", "NEPA": "Neepa", "JSS2": "J.S.S. two", "Urbach-Wiethe": "Oorbach Veeta", "S.M.": "S. M.", "danfo": "dan-foe"}

def pause_after(i):
    sec, who, t = lines[i]
    if i + 1 >= len(lines): return 1.5
    if lines[i + 1][0] != sec: return 1.4                     # a new section: a breath
    if t.endswith("...") or t.endswith("…"): return .85
    if t.endswith("?") or t.endswith(":"): return .5
    if len(t.split()) <= 3: return .55                         # short punch lines get room
    return .45

k = Kokoro(os.path.join(sys.argv[1], "kokoro-v1.0.onnx"), os.path.join(sys.argv[1], "voices-v1.0.bin"))
sr = 24000; parts = [np.zeros(int(.4 * sr), np.float32)]; pos = .4; meta = []
for i, (sec, who, text) in enumerate(lines):
    say = text.replace("…", "...").replace("“", '"').replace("”", '"')
    for a_, b_ in SAYS.items(): say = say.replace(a_, b_)
    a, sr = k.create(say, voice=who, speed=NSPEED if who == N else 1.05, lang="en-us")
    nz = np.nonzero(np.abs(a) > 0.01)[0]; a = a[max(0, nz[0] - 240): nz[-1] + 1200]
    if who == Z: a = a * 0.9
    n = int(.008 * sr); a[:n] *= np.linspace(0, 1, n); a[-n:] *= np.linspace(1, 0, n)
    meta.append({"i": i, "sec": sec, "who": "zara" if who == Z else "narrator", "text": text,
                 "start": round(pos, 3), "end": round(pos + len(a) / sr, 3)})
    p = pause_after(i); pos += len(a) / sr + p
    parts += [a, np.zeros(int(p * sr), np.float32)]

raw = os.path.join(HERE, "audio", "voice_raw.wav")
sf.write(raw, np.concatenate(parts), sr)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", raw, "-af",
                "highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-16:TP=-1.5:LRA=9",
                "-ar", "48000", os.path.join(HERE, "audio", "voice.wav")], check=True)
json.dump(meta, open(os.path.join(HERE, "audio", "lines.json"), "w"), indent=1)
print(len(lines), "lines, total", round(pos, 1), "s")
