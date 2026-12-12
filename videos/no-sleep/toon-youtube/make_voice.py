"""Voice for the cartoon test (cold open, lines 1-9): Kokoro am_fenrir, one clip per line with set pauses.
Writes audio/voice_raw.wav and script.txt. usage: python3 -I make_voice.py <kokoro_model_dir>"""
import os, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
HERE = os.path.dirname(os.path.abspath(__file__))
LINES = [("Three a.m.", 0.35), ("Your hands are on the wheel.", 0.15), ("Your little sister is asleep in the passenger seat.", 0.2),
         ("You haven't slept in forty-eight hours.", 0.25), ("And you feel... fine.", 0.45), ("Then the road disappears.", 0.6),
         ("One second.", 0.55), ("Two.", 0.6), ("Three.", 0.9)]
k = Kokoro(os.path.join(sys.argv[1], "kokoro-v1.0.onnx"), os.path.join(sys.argv[1], "voices-v1.0.bin"))
sr = 24000; parts = [np.zeros(int(0.3 * sr), np.float32)]
for text, pause in LINES:
    a, sr = k.create(text, voice="am_fenrir", speed=1.0, lang="en-us")
    nz = np.nonzero(np.abs(a) > 0.01)[0]; a = a[max(0, nz[0] - 240): nz[-1] + 1200]
    n = int(.008 * sr); a[:n] *= np.linspace(0, 1, n); a[-n:] *= np.linspace(1, 0, n)
    parts += [a, np.zeros(int(pause * sr), np.float32)]
sf.write(os.path.join(HERE, "audio", "voice_raw.wav"), np.concatenate(parts), sr)
open(os.path.join(HERE, "script.txt"), "w").write("\n".join(t for t, _ in LINES) + "\n")
