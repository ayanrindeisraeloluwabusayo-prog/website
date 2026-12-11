# Directed narration: every line has its own speed, pause after and loudness, so words land with suspense,
# punch and breathing room instead of one flat read. Voice: 70% am_michael + 30% am_onyx (override with arg 5).
# usage: python perform.py <kokoro-dir> directed.txt out.wav [voice spec, e.g. "am_michael:0.7,am_onyx:0.3"]
# directed.txt lines: speed|pause_after_seconds|gain_db|text   (lines starting with # are notes)
import sys, numpy as np, soundfile as sf, librosa
from kokoro_onnx import Kokoro
mdir, src, out = sys.argv[1:4]
spec = sys.argv[4] if len(sys.argv) > 4 else "am_michael:0.7,am_onyx:0.3"
k = Kokoro(f"{mdir}/kokoro-v1.0.onnx", f"{mdir}/voices-v1.0.bin")
style = sum(float(w) * k.get_voice_style(v) for v, w in (x.split(":") for x in spec.split(",")))
sr = 24000; parts = []; words = 0
for line in open(src):
    line = line.strip()
    if not line or line.startswith("#"): continue
    sp, pause, gain, text = line.split("|", 3)
    a, sr = k.create(text, voice=style, speed=float(sp), lang="en-us")
    a, _ = librosa.effects.trim(a, top_db=40)
    a = a * (10 ** (float(gain) / 20))
    parts += [np.zeros(int(0.02 * sr)), a, np.zeros(int(float(pause) * sr))]
    words += len(text.split())
y = np.concatenate(parts); y = y / max(1e-6, np.abs(y).max()) * 0.95; sf.write(out, y, sr)
print(f"{len(y)/sr:.1f}s  {words} words  {words/(len(y)/sr)*60:.0f} wpm")
