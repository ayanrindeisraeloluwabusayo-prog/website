"""Voice for the 30 s teaser: one Kokoro clip per line (VOICE env, default am_fenrir; SPEED env, default 1.0), joined with set pauses.
Writes public/vo.wav and public/lines.json (start/end seconds per line). usage: python3 -I make_voice.py <kokoro_model_dir>"""
import os, sys, json
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
HERE = os.path.dirname(os.path.abspath(__file__))
LINES = [  # (text, pause after in seconds)
    ("Three a.m.", 0.35),
    ("Your hands are on the wheel.", 0.15),
    ("Your little sister is asleep in the passenger seat.", 0.2),
    ("You haven't slept in forty-eight hours.", 0.25),
    ("And you feel... fine.", 0.35),
    ("Then the road disappears.", 0.2),
    ("One second.", 0.45),
    ("Two.", 0.5),
    ("Three.", 0.9),
    ("You were asleep. With your eyes open.", 0.15),
    ("And you had no idea.", 0.45),
    ("So what if you could never sleep again?", 0.4),
    ("Before this is over, you'll find out you were wrong about one thing the whole time.", 0.15),
    ("And your sister will be the one who proves it.", 0.6),
]
k = Kokoro(os.path.join(sys.argv[1], "kokoro-v1.0.onnx"), os.path.join(sys.argv[1], "voices-v1.0.bin"))
VOICE = os.environ.get("VOICE", "am_fenrir"); SPEED = float(os.environ.get("SPEED", "1.0"))
OUT = os.environ.get("OUT", os.path.join(HERE, "public"))
sr = 24000; t = 0.3; parts = [np.zeros(int(0.3 * sr), np.float32)]; meta = []
for text, pause in LINES:
    a, sr = k.create(text, voice=VOICE, speed=SPEED, lang="en-us")
    nz = np.nonzero(np.abs(a) > 0.01)[0]; a = a[max(0, nz[0] - 240): nz[-1] + 1200]  # trim silence
    meta.append(dict(text=text, start=round(t, 3), end=round(t + len(a) / sr, 3)))
    parts += [a, np.zeros(int(pause * sr), np.float32)]; t += len(a) / sr + pause
vo = np.concatenate(parts); sf.write(os.path.join(OUT, "vo_raw.wav"), vo, sr)
json.dump(dict(lines=meta, duration=round(t, 3)), open(os.path.join(OUT, "lines.json"), "w"), indent=1)
print(round(t, 2), "s"); [print(m) for m in meta]
