"""frames of a part for given moments. usage: python3 e2frames.py <part> <i:off> ...  (i = sentence, off = seconds after it starts)"""
import json, sys
S = json.load(open("src/ep2/ep2.sents.json")); LEAD = 0.8; FPS = 24
PARTS = [[0, "hook"], [9, "ch7"], [27, "ch6"], [46, "ch5"], [71, "ch4"], [97, "ch3"], [120, "ch2"], [138, "ch1"], [163, "close"]]
st = lambda i, o=0: S[i]["start"] + LEAD + o
name = sys.argv[1]; k = [p[1] for p in PARTS].index(name); a = 0 if k == 0 else st(PARTS[k][0], -0.25)
out = []
for x in sys.argv[2:]:
    i, _, o = x.partition(":"); out.append(str(max(0, round(st(int(i), float(o or 0)) * FPS) - round(a * FPS))))
print(" ".join(out))
