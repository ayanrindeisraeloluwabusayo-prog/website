"""old-take seconds -> frame numbers of a chapter composition (which runs on the current take (timeline.ts)). usage: frames.py <start_old> t1 t2 ..."""
import json, sys
o = json.load(open("voice/ep1.wav.sents.json")); n = json.load(open("voice/ep1c.wav.sents.json"))
ko, kn = [0.0], [0.0]
for a, b in zip(o, n): ko += [a["start"], a["end"]]; kn += [b["start"], b["end"]]
def m(x):
    for i in range(1, len(ko)):
        if x <= ko[i]: k = (x - ko[i - 1]) / max(1e-6, ko[i] - ko[i - 1]); return kn[i - 1] + k * (kn[i] - kn[i - 1])
    return kn[-1] + x - ko[-1]
s = float(sys.argv[1]); print(" ".join(str(int((m(float(t)) - m(s)) * 24)) for t in sys.argv[2:]))
