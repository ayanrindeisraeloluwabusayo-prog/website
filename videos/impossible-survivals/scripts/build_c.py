"""Assemble voice C (Chatterbox parts in voice/ep1c-raw.wav.parts) into public/ep1c.wav + voice/ep1c.wav.sents.json.
Sentences not voiced yet are held as silence of their old length, so finished chapters can render before the rest is done."""
import json, os, re, numpy as np, soundfile as sf
OLD = json.load(open("voice/ep1.wav.sents.json")); sr = 24000; GAP, PGAP = 0.18, 0.35
paras = [p.strip() for p in open("voice/ep1-spoken.txt").read().split("\n\n") if p.strip()]
items = [(pi, s) for pi, para in enumerate(paras) for s in re.split(r'(?<=[.?!])\s+(?=[A-Z"])', para) if s.strip()]
assert len(items) == len(OLD) == 196
parts, meta, t, have = [], [], 0.0, 0
for i, (pi, s) in enumerate(items):
    f = f"voice/ep1c-raw.wav.parts/{i:04d}.wav"
    if os.path.exists(f): a, _ = sf.read(f, dtype="float32"); have += 1
    else: a = np.zeros(int((OLD[i]["end"] - OLD[i]["start"]) * sr), np.float32)
    a = np.concatenate([np.zeros(int(0.02 * sr), np.float32), a, np.zeros(int(0.03 * sr), np.float32)])
    meta.append({"p": pi, "text": s, "start": round(t, 3), "end": round(t + len(a) / sr, 3), "voiced": os.path.exists(f)})
    g = PGAP if i + 1 < len(items) and items[i + 1][0] != pi else GAP
    parts += [a, np.zeros(int(g * sr), np.float32)]; t += len(a) / sr + g
y = np.concatenate(parts[:-1]); pk = np.abs(y).max() or 1; y = y * min(1.0, 0.89 / pk)
sf.write("public/ep1c.wav", y, sr); json.dump(meta, open("voice/ep1c.wav.sents.json", "w"), indent=0)
print(f"{have}/196 voiced, {t:.1f}s")
