"""Join the full narration: the preview's finished voice (p2/voice.wav, lines 1-24) + part1 + part2 (Chatterbox, our voice),
each part cleaned with the same chain as the preview, with a chapter gap between. Writes v8/voice.wav and v8/voice.wav.sents.json.
Run from videos/alcala-vox-test:  python3 -I v8/join.py   (then: python3 -I ../../tools/free-voice/hear.py small.en v8/voice.wav --json)"""
import json, subprocess
import numpy as np, soundfile as sf
SR = 48000
CHAIN = "highpass=f=60,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=140,loudnorm=I=-16:TP=-1.5"
def clean(src, dst):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-af", CHAIN, "-ar", str(SR), "-ac", "1", dst], check=True)
    return sf.read(dst, dtype="float32")[0]
GAP = 1.15  # seconds between parts: room for the chapter card that lands before "He ran to New York" / "In July 1979"
p2, _ = sf.read("p2/voice.wav", dtype="float32")
if p2.ndim > 1: p2 = p2.mean(1)
out, sents = [p2], json.load(open("p2/voice.wav.sents.json"))
t = len(p2) / SR
for part in ("part1", "part2"):
    y = clean(f"v8/{part}.raw.wav", f"v8/{part}.wav")
    # trim the part's own leading silence so the gap is exactly GAP
    lead = int(np.argmax(np.abs(y) > 0.01)); lead = max(0, lead - int(0.03 * SR)); y = y[lead:]
    t += GAP; out.append(np.zeros(int(GAP * SR), np.float32))
    for s in json.load(open(f"v8/{part}.raw.wav.sents.json")):
        sents.append({**s, "start": round(s["start"] - lead / SR + t, 3), "end": round(s["end"] - lead / SR + t, 3)})
    out.append(y); t += len(y) / SR
sf.write("v8/voice.wav", np.concatenate(out), SR, subtype="PCM_24")
json.dump(sents, open("v8/voice.wav.sents.json", "w"), indent=0)
print(f"voice {t:.2f}s, {len(sents)} lines")
