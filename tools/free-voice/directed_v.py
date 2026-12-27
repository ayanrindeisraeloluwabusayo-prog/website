"""Voice E narration, DIRECTED: like paced_v.py (each sentence voiced separately with Kokoro, Voice E blend), but every sentence
gets a mood that sets its pace, the pause after it, an optional held breath before it, and its loudness.
usage: python3 -I directed_v.py <model_dir> <script.txt> <moods.json> <out.wav> [voices]
moods.json: {"moods": {"N": [speed, gap_after, gain_db, pause_before], ...}, "lines": ["N", "T", ...] one per sentence}
Writes <out>.sents.json (start/end of each sentence, plus its mood)."""
import json, re, sys, numpy as np, soundfile as sf, librosa
from kokoro_onnx import Kokoro
mdir, src, mf, out = sys.argv[1:5]
voices = sys.argv[5] if len(sys.argv) > 5 else "am_liam:0.5,bm_george:0.5"
M = json.load(open(mf)); moods, lines = M["moods"], M["lines"]; pgap_extra = M.get("para_extra", 0.25)
k = Kokoro(f"{mdir}/kokoro-v1.0.onnx", f"{mdir}/voices-v1.0.bin")
style = sum(float(w) * k.get_voice_style(v) for v, w in (p.split(":") for p in voices.split(",")))
paras = [p.strip() for p in open(src).read().split("\n\n") if p.strip()]
sents = [(pi, s) for pi, para in enumerate(paras) for s in re.split(r'(?<=[.?!])\s+(?=[A-Z"])', para) if s.strip()]
assert len(sents) == len(lines), f"{len(sents)} sentences but {len(lines)} moods"
sr = 24000; parts = []; t = 0.0; meta = []
for i, (pi, s) in enumerate(sents):
    speed, gap, gain, pre = moods[lines[i]]
    if i and pre: parts.append(np.zeros(int(pre * sr))); t += pre
    a, sr = k.create(s, voice=style, speed=speed, lang="en-us")
    a, _ = librosa.effects.trim(a, top_db=40); a = a * 10 ** (gain / 20)
    a = np.concatenate([np.zeros(int(0.02 * sr)), a, np.zeros(int(0.03 * sr))])
    meta.append({"p": pi, "text": s, "mood": lines[i], "start": round(t, 3), "end": round(t + len(a) / sr, 3)}); t += len(a) / sr; parts.append(a)
    last = i == len(sents) - 1 or sents[i + 1][0] != pi
    g = gap + (pgap_extra if last else 0); parts.append(np.zeros(int(g * sr))); t += g
    print(i, lines[i], f"{t:.1f}", flush=True)
y = np.concatenate(parts[:-1]); sf.write(out, y, sr); json.dump(meta, open(out + ".sents.json", "w"), indent=0)
print(f"{len(y)/sr:.1f}s")
