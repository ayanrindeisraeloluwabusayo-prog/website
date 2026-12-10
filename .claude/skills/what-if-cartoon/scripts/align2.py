import json, re, sys, difflib
script, words_json, out = sys.argv[1:4]
paras = [p.strip() for p in open(script).read().split("\n\n") if p.strip()]
S = []  # (word, paragraph index)
for pi, p in enumerate(paras):
    for w in p.split(): S.append((w, pi))
H = json.load(open(words_json))
norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower().replace("realize", "realise").replace("neighbors", "neighbours"))
# whisper may split "internet-dependent" as "internet" "-dependent": merge tokens without letters at start
Hn = [norm(h["w"]) for h in H]; Sn = [norm(w) for w, _ in S]
sm = difflib.SequenceMatcher(a=Sn, b=Hn, autojunk=False)
T = [None] * len(S)
for a, b, n in sm.get_matching_blocks():
    for k in range(n): T[a + k] = (H[b + k]["start"], H[b + k]["end"])
for i in range(len(S)):  # fill gaps by interpolation
    if T[i] is None:
        j = i
        while j < len(S) and T[j] is None: j += 1
        st = T[i - 1][1] if i else 0; en = T[j][0] if j < len(S) else st + 0.3
        n = j - i
        for k in range(n): T[i + k] = (st + (en - st) * k / n, st + (en - st) * (k + 1) / n)
        print("filled", [S[x][0] for x in range(i, j)])
fps = 30
rows = [f'  {{ w: {json.dumps(w)}, at: {round(t[0]*fps)}, end: {round(t[1]*fps)}, p: {pi} }}' for (w, pi), t in zip(S, T)]
open(out, "w").write("// Word timings (frames at 30 fps) from faster-whisper, aligned to the owner's script. p = paragraph.\nexport const WORDS = [\n" + ",\n".join(rows) + ",\n];\n")
print(len(S), "words; last at", rows[-1])
