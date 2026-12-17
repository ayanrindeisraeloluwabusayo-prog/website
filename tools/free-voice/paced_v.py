"""Voice E narration (the owner's standard voice, 17 Dec 2026): each sentence voiced separately with Kokoro, edges trimmed,
joined with short even gaps. usage: python3 -I paced_v.py <model_dir> <script.txt> <out.wav> [voices] [speed] [gap] [para_gap]
voices default "am_liam:0.5,bm_george:0.5", speed 1.15. Paragraphs = blank-line separated. Writes <out>.sents.json with each
sentence's start/end in seconds. Say-as: write "7:42" in the script; it is spoken as "seven forty-two"."""
import json, re, sys, numpy as np, soundfile as sf, librosa
from kokoro_onnx import Kokoro
mdir, src, out = sys.argv[1], sys.argv[2], sys.argv[3]
voices = sys.argv[4] if len(sys.argv) > 4 else "am_liam:0.5,bm_george:0.5"
speed = float(sys.argv[5]) if len(sys.argv) > 5 else 1.15; gap = float(sys.argv[6]) if len(sys.argv) > 6 else 0.22; pgap = float(sys.argv[7]) if len(sys.argv) > 7 else 0.45
k = Kokoro(f"{mdir}/kokoro-v1.0.onnx", f"{mdir}/voices-v1.0.bin")
style = sum(float(w) * k.get_voice_style(v) for v, w in (p.split(":") for p in voices.split(",")))
NUM = {"0": "", "1": "one", "2": "two", "3": "three", "4": "four", "5": "five", "6": "six", "7": "seven", "8": "eight", "9": "nine", "10": "ten", "11": "eleven", "12": "twelve"}
TENS = {"2": "twenty", "3": "thirty", "4": "forty", "5": "fifty"}
def say_time(m):
    h, mm = m.group(1), m.group(2); ones = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"]
    mins = ("oh " + ones[int(mm[1])]) if mm[0] == "0" else (TENS[mm[0]] + ("-" + ones[int(mm[1])] if mm[1] != "0" else ""))
    return f"{NUM[h]} {mins}"
paras = [p.strip() for p in open(src).read().split("\n\n") if p.strip()]
sr = 24000; parts = []; t = 0.0; sents_out = []
for pi, para in enumerate(paras):
    sents = [s for s in re.split(r'(?<=[.?!])\s+(?=[A-Z"])', para) if s.strip()]
    for si, s in enumerate(sents):
        spoken = re.sub(r"\b(\d{1,2}):(\d{2})\b", say_time, s)
        a, sr = k.create(spoken, voice=style, speed=speed, lang="en-us")
        a, _ = librosa.effects.trim(a, top_db=40)
        a = np.concatenate([np.zeros(int(0.02 * sr)), a, np.zeros(int(0.03 * sr))])
        sents_out.append({"p": pi, "text": s, "start": round(t, 3), "end": round(t + len(a) / sr, 3)}); t += len(a) / sr; parts.append(a)
        g = pgap if si == len(sents) - 1 else gap; parts.append(np.zeros(int(g * sr))); t += g
y = np.concatenate(parts[:-1]); sf.write(out, y, sr); json.dump(sents_out, open(out + ".sents.json", "w"), indent=0)
words = len(open(src).read().split()); print(f"{len(y)/sr:.1f}s  {words} words  {words/(len(y)/sr)*60:.0f} wpm")
