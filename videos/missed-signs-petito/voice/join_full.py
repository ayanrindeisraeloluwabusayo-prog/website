"""Join the approved preview voice (preview.wav: cold open to sign one, already cleaned, chapter pauses in) with the rest
(rest.raw.wav: sign two to the end), cleaning the rest the same way and adding a 1.25 s pause before every chapter card.
Writes full.wav + full.wav.sents.json. Run from this folder:  python3 join_full.py"""
import json, subprocess
import numpy as np, soundfile as sf

GAP = 1.25
CH = ("Minutes later", "Because there's one question", "Two weeks later", "The same day", "Two days later, August 29th", "August 30th",
      "September 1st", "The search for Gabby", "But Gabby's story")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "rest.raw.wav", "-af",
                "highpass=f=60,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=140,loudnorm=I=-16:TP=-1.5", "-ar", "48000", "-ac", "1", "rest.clean.wav"], check=True)
pv, sr = sf.read("preview.wav", dtype="float32")
rv, sr2 = sf.read("rest.clean.wav", dtype="float32")
assert sr == sr2 == 48000
PS = json.load(open("preview.wav.sents.json"))
RS = json.load(open("rest.raw.wav.sents.json"))

cuts = sorted(s["start"] for s in RS if s["text"].startswith(CH))
parts, last = [], 0
for c in cuts:
    i = max(0, int((c - 0.12) * sr)); parts += [rv[last:i], np.zeros(int(GAP * sr), np.float32)]; last = i
parts.append(rv[last:])
rest = np.concatenate(parts)
# the rest file starts with its own short lead-in; the first chapter cut is at its first line, so the pause is already there
off = len(pv) / sr + 0.55
full = np.concatenate([pv, np.zeros(int(0.55 * sr), np.float32), rest])
sents = list(PS)
for s in RS:
    sh = off + GAP * sum(1 for c in cuts if s["start"] >= c - 0.01)
    sents.append({**s, "p": 1000 + s["p"], "start": round(s["start"] + sh, 3), "end": round(s["end"] + sh, 3)})
sf.write("full.wav", full, sr, subtype="PCM_24")
json.dump(sents, open("full.wav.sents.json", "w"), indent=0)
print(f"full.wav {len(full) / sr:.1f}s, {len(sents)} lines, {len(cuts)} chapter pauses in the second half")
