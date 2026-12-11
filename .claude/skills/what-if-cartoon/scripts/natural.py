# Plain, natural read (the Human Nature videos' style): each paragraph voiced in one go so the voice flows on its
# own, short even gaps between paragraphs. Then tools/free-voice/tighten.py trims any long gap (0.4 -> 0.3 s).
# usage: python natural.py <kokoro-dir> spoken.txt out.wav <voice e.g. am_fenrir> [speed 1.04] [gap 0.25]
import sys, numpy as np, soundfile as sf, librosa
from kokoro_onnx import Kokoro
mdir, src, out, voice = sys.argv[1:5]; speed = float(sys.argv[5]) if len(sys.argv) > 5 else 1.04; gap = float(sys.argv[6]) if len(sys.argv) > 6 else 0.25
k = Kokoro(f"{mdir}/kokoro-v1.0.onnx", f"{mdir}/voices-v1.0.bin")
style = sum(float(w) * k.get_voice_style(v) for v, w in (x.split(":") if ":" in x else (x, 1) for x in voice.split(",")))
parts = []
for p in [p.strip() for p in open(src).read().split("\n\n") if p.strip()]:
    a, sr = k.create(p.replace("\n", " "), voice=style, speed=speed, lang="en-us"); a, _ = librosa.effects.trim(a, top_db=40)
    parts += [a, np.zeros(int(gap * sr))]
y = np.concatenate(parts[:-1]); sf.write(out, y, sr); n = len(open(src).read().split()); print(f"{len(y)/sr:.1f}s {n/(len(y)/sr)*60:.0f} wpm")
