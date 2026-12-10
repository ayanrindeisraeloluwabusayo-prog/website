# Calm "What If" narration: each sentence voiced separately, edges trimmed, then joined with short even gaps
import re, sys, numpy as np, soundfile as sf, librosa
from kokoro_onnx import Kokoro
mdir, src, out, speed, gap, pgap = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4]), float(sys.argv[5]), float(sys.argv[6])
k = Kokoro(f"{mdir}/kokoro-v1.0.onnx", f"{mdir}/voices-v1.0.bin")
style = 0.7 * k.get_voice_style("am_michael") + 0.3 * k.get_voice_style("am_onyx")
paras = [p.strip() for p in open(src).read().split("\n\n") if p.strip()]
sr = 24000; parts = []
for pi, para in enumerate(paras):
    sents = [s for s in re.split(r'(?<=[.?!])\s+(?=[A-Z"])', para) if s.strip()]
    for si, s in enumerate(sents):
        a, sr = k.create(s, voice=style, speed=speed, lang="en-us")
        a, _ = librosa.effects.trim(a, top_db=40)
        a = np.concatenate([np.zeros(int(0.02 * sr)), a, np.zeros(int(0.03 * sr))])
        parts.append(a)
        parts.append(np.zeros(int((pgap if si == len(sents) - 1 else gap) * sr)))
y = np.concatenate(parts[:-1]); sf.write(out, y, sr)
words = len(open(src).read().split()); print(f"{len(y)/sr:.1f}s  {words} words  {words/(len(y)/sr)*60:.0f} wpm")
