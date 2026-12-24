"""Directed narration: the storyteller voice with pace and mood marked in the script, like a director's notes.
usage: python3 -I directed.py <model_dir> <script.txt> <out.wav> [voices] [speed] [gap] [para_gap]

Untagged text reads exactly like paced_v.py (each sentence voiced separately, even gaps). Tags change ONE sentence when
written in front of it, or a whole paragraph when written alone on the paragraph's first line (e.g. "@fast"):
  [slow] [fast] [tense]   pace for that sentence (x0.86, x1.12, x1.06 of the base speed)
  [low]                   a little quieter (-2 dB) only. The owner rejected the old pitch drop (sounded scary, 24 Dec 2026):
                          never change the voice's pitch line by line.
  [soft]                  quieter (-5 dB): an aside, a hush
  [pause 0.8]             extra silence in seconds before the sentence (a beat before a reveal)
  |                       inside a sentence: a short dramatic break (0.35 s), e.g. "had already killed | at least five women."
Writes <out>.sents.json (start/end of every piece) for timing the visuals to the voice."""
import json, re, sys, numpy as np, soundfile as sf, librosa
from kokoro_onnx import Kokoro

mdir, src, out = sys.argv[1], sys.argv[2], sys.argv[3]
voices = sys.argv[4] if len(sys.argv) > 4 else "am_onyx:0.45,am_fenrir:0.35,am_liam:0.2"
speed = float(sys.argv[5]) if len(sys.argv) > 5 else 0.98
gap = float(sys.argv[6]) if len(sys.argv) > 6 else 0.5
pgap = float(sys.argv[7]) if len(sys.argv) > 7 else 0.75
PACE = {"slow": 0.86, "fast": 1.12, "tense": 1.06}
k = Kokoro(f"{mdir}/kokoro-v1.0.onnx", f"{mdir}/voices-v1.0.bin")
style = sum(float(w) * k.get_voice_style(v) for v, w in (p.split(":") for p in voices.split(",")))
TAG = re.compile(r"^\s*\[(slow|fast|tense|low|soft|pause\s+[\d.]+)\]\s*")


def tags_of(s):
    t = {}
    while True:
        m = TAG.match(s)
        if not m:
            return t, s.strip()
        w = m.group(1)
        if w.startswith("pause"):
            t["pause"] = float(w.split()[1])
        else:
            t[w] = True
        s = s[m.end():]


def voice(text, tg):
    sp = speed
    for p, f in PACE.items():
        if tg.get(p):
            sp = speed * f
    a, sr = k.create(text, voice=style, speed=sp, lang="en-us")
    a, _ = librosa.effects.trim(a, top_db=40)
    if tg.get("low"):
        a = a * 10 ** (-2 / 20)  # no pitch change: the owner found it scary
    if tg.get("soft"):
        a = a * 10 ** (-5 / 20)
    return np.concatenate([np.zeros(int(0.02 * sr)), a, np.zeros(int(0.03 * sr))]), sr


paras = [p.strip() for p in open(src).read().split("\n\n") if p.strip()]
sr = 24000; parts = []; t = 0.0; log = []
for pi, para in enumerate(paras):
    ptag = {}
    first, _, rest = para.partition("\n")
    if first.strip().startswith("@"):
        for w in first.strip()[1:].split():
            ptag[w] = True
        para = rest.strip()
    sents = [s for s in re.split(r'(?<=[.?!])\s+(?=[\[A-Z"])', para) if s.strip()]
    for si, s in enumerate(sents):
        tg, s = tags_of(s)
        base = {k: v for k, v in ptag.items() if not (k in PACE and any(x in PACE for x in tg))}  # a sentence's own pace beats the paragraph's
        tg = {**base, **tg}
        if tg.get("pause"):
            parts.append(np.zeros(int(tg["pause"] * sr))); t += tg["pause"]
        pieces = [x.strip() for x in s.split("|") if x.strip()]
        for qi, q in enumerate(pieces):
            qt, q = tags_of(q)                      # a piece after "|" can carry its own tags
            qt = {**{k: v for k, v in tg.items() if not (k in PACE and any(x in PACE for x in qt))}, **qt} if qi else tg
            if qi and qt.get("pause") and qt["pause"] != tg.get("pause"):
                parts.append(np.zeros(int(qt["pause"] * sr))); t += qt["pause"]
            tg_next = qt
            a, sr = voice(q, qt)
            log.append({"p": pi, "text": q, "start": round(t, 3), "end": round(t + len(a) / sr, 3)})
            parts.append(a); t += len(a) / sr
            if qi < len(pieces) - 1:
                parts.append(np.zeros(int(0.35 * sr))); t += 0.35
                tg = {**tg, **{x: v for x, v in tg_next.items() if x != "pause"}}   # tags carry on to later pieces
        g = pgap if si == len(sents) - 1 else gap
        parts.append(np.zeros(int(g * sr))); t += g
y = np.concatenate(parts[:-1]); sf.write(out, y, sr)
json.dump(log, open(out + ".sents.json", "w"), indent=0)
print(f"{len(y)/sr:.1f}s")
