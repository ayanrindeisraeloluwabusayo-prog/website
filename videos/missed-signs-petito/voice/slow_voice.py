"""Slow the narration (owner, 26 Dec 2026: "too fast"): a little more air before each line, then 0.9x tempo with pitch and
voice kept (rubberband). About 175 -> 150 words a minute, the usual documentary pace. Rewrites the sentence and word timings.
python3 slow_voice.py full.wav full_slow.wav"""
import json, subprocess, sys
import numpy as np, soundfile as sf
src, dst = sys.argv[1], sys.argv[2]; GAP, TEMPO = 0.14, 0.9
y, sr = sf.read(src, dtype="float32"); S = json.load(open(src + ".sents.json")); W = json.load(open(src + ".words.json"))
cuts = [s["start"] - 0.05 for s in S[1:]]
out, last = [], 0
for c in cuts:
    i = int(c * sr); out += [y[last:i], np.zeros(int(GAP * sr), np.float32)]; last = i
out.append(y[last:]); sf.write("_gaps.wav", np.concatenate(out), sr)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "_gaps.wav", "-af", f"rubberband=tempo={TEMPO}:pitchq=quality:formant=preserved", "-ar", str(sr), "-ac", "1", dst], check=True)
def m(t): return round((t + GAP * sum(1 for c in cuts if t >= c)) / TEMPO, 3)
json.dump([{**s, "start": m(s["start"]), "end": m(s["end"])} for s in S], open(dst + ".sents.json", "w"), indent=0)
json.dump([{**w, "start": m(w["start"]), "end": m(w["end"])} for w in W], open(dst + ".words.json", "w"))
d = sf.info(dst).duration; n = len(W); print(f"{dst}: {d:.1f}s, {n} words, {n / d * 60:.0f} words/min (was {n / (len(y) / sr) * 60:.0f})")
