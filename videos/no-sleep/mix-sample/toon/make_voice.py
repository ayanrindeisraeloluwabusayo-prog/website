"""Voice for the mix sample's cartoon part (script section 1, "Hour 0"): narrator Kokoro am_fenrir, Zara af_heart.
Writes audio/voice_raw.wav, audio/lines.json (speaker, text, start, end) and script.txt.
usage: python3 -I make_voice.py <kokoro_model_dir>"""
import os, sys, json
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
HERE = os.path.dirname(os.path.abspath(__file__))
N, Z = "am_fenrir", "af_heart"
LINES = [(N, "Let's go back two days.", .55), (N, "It's a normal Tuesday night.", .35), (N, "You get into bed.", .25),
         (N, "Lights off.", .2), (N, "Phone down.", .25), (N, "Well... mostly down.", .5), (N, "You close your eyes, and wait.", .55),
         (N, "Nothing happens.", .6), (N, "Not tired. Not sleepy. Not even a yawn.", .45),
         (N, "At six, your alarm goes off, and you're already staring at it.", .6),
         (N, "Your little sister Zara looks up from her cereal.", .25), (Z, "You look weird.", .45),
         (N, "You tell her you didn't sleep. At all. And you feel great.", .35), (N, "She stops chewing.", .35),
         (Z, "Can I use you for my science project?", .5), (N, "She opens a brand-new notebook.", .3), (N, "Remember that notebook.", .9)]
k = Kokoro(os.path.join(sys.argv[1], "kokoro-v1.0.onnx"), os.path.join(sys.argv[1], "voices-v1.0.bin"))
sr = 24000; parts = [np.zeros(int(0.3 * sr), np.float32)]; pos = .3; meta = []
for who, text, pause in LINES:
    a, sr = k.create(text, voice=who, speed=1.0 if who == N else 1.08, lang="en-us")
    nz = np.nonzero(np.abs(a) > 0.01)[0]; a = a[max(0, nz[0] - 240): nz[-1] + 1200]
    if who == Z: a = a * 0.9
    n = int(.008 * sr); a[:n] *= np.linspace(0, 1, n); a[-n:] *= np.linspace(1, 0, n)
    meta.append({"who": "zara" if who == Z else "narrator", "text": text, "start": round(pos, 3), "end": round(pos + len(a) / sr, 3)})
    pos += len(a) / sr + pause
    parts += [a, np.zeros(int(pause * sr), np.float32)]
sf.write(os.path.join(HERE, "audio", "voice_raw.wav"), np.concatenate(parts), sr)
json.dump(meta, open(os.path.join(HERE, "audio", "lines.json"), "w"), indent=1)
open(os.path.join(HERE, "script.txt"), "w").write("\n".join(t for _, t, _ in LINES) + "\n")
print("total", round(pos, 2))
