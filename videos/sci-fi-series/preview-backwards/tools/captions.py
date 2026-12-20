"""Caption words = the script, word for word; times from the Whisper transcription of the voice."""
import json, re, difflib
script = open("../../what-if-backwards/SCRIPT.md").read()
body = script.split("## 7:42", 1)[1]
body = body.replace("## FORWARD", "")
end = body.index("Nobody else even looks up.") + len("Nobody else even looks up.")
text = " ".join(body[:end].split())
toks = text.split(" ")
w = json.load(open("voice/head75.wav.words.json"))
w = [x for x in w if x["start"] < 64]
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
# expand whisper into characters with times, align on characters
wc, wt = [], []
for x in w:
    n = norm(x["w"]); 
    for i, ch in enumerate(n):
        wc.append(ch); wt.append((x["start"], x["end"]))
sc, own = [], []
for ti, t in enumerate(toks):
    for ch in norm(t): sc.append(ch); own.append(ti)
sm = difflib.SequenceMatcher(None, sc, wc, autojunk=False)
start = [None] * len(toks); endt = [None] * len(toks)
for a, b, size in sm.get_matching_blocks():
    for k in range(size):
        ti = own[a + k]; st, en = wt[b + k]
        start[ti] = st if start[ti] is None else min(start[ti], st); endt[ti] = en if endt[ti] is None else max(endt[ti], en)
for i in range(len(toks)):
    if start[i] is None:
        start[i] = endt[i - 1] if i else 0; endt[i] = start[i] + 0.2
out = [{"w": t, "s": round(start[i], 2), "e": round(endt[i], 2)} for i, t in enumerate(toks)]
open("src/words.ts", "w").write("// script words with Whisper times (tools/captions.py)\nexport const WORDS = " + json.dumps(out) + ";\n")
print(len(out), "words;", " ".join(f'{o["w"]}@{o["s"]}' for o in out[:12]), "...", out[-1])
