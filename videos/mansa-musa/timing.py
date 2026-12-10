"""Word timings for the Mansa Musa map story: Whisper word times (voice_words.json, from the Kokoro voiceover) matched to the
approved script (script_lines.json). Each script line is a span; each chapter (FIG) is a beat."""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
import json, re, difflib

FPS = 30
F = json.load(open(os.path.join(HERE, "script_lines.json")))
WH = json.load(open(os.path.join(HERE, "voice_words.json")))
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower().replace("kilometres", "kilometers").replace("travelling", "traveling").replace("traveller", "traveler"))

toks, BEATS, SPANS = [], [], []
for fig, lines in F:
    BEATS.append(len(SPANS))
    for line in lines:
        SPANS.append(line)
        for w in line.split(): toks.append((w, len(SPANS) - 1))

# whisper splits numbers like "60 ,000": glue digit groups back together
wh = []
for w in WH:
    if wh and re.fullmatch(r",?\d{3}[.,]?", w["w"].strip()) and re.search(r"\d$", wh[-1]["w"]):
        wh[-1]["w"] += w["w"].lstrip(","); wh[-1]["end"] = w["end"]; continue
    wh.append(dict(w))
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()
def say(n):
    """Spoken words for a whole number below a million, as the script writes them ("twenty-five", "three thousand eight hundred")."""
    out = []
    if n >= 1000: out += say(n // 1000) + ["thousand"]; n %= 1000
    if n >= 100: out += [ONES[n // 100], "hundred"]; n %= 100
    if n >= 20: out.append(TENS[n // 10] + ("-" + ONES[n % 10] if n % 10 else "")); n = 0
    if n or not out: out.append(ONES[n]) if n or not out else None
    return out
# whisper writes counts as digits; the script spells them out (years stay digits in both)
wh2 = []
for w in wh:
    m = re.fullmatch(r"[$]?(\d[\d,]*)[.,]?", w["w"].strip())
    if m and not re.fullmatch(r"1[2-9]\d\d|20\d\d", m.group(1).replace(",", "")):
        parts = say(int(m.group(1).replace(",", ""))); d = (w["end"] - w["start"]) / len(parts)
        for k, p_ in enumerate(parts): wh2.append({"w": p_, "start": round(w["start"] + k * d, 3), "end": round(w["start"] + (k + 1) * d, 3)})
    else:
        if m: w = dict(w, w=m.group(1).replace(",", ""))
        wh2.append(w)
wh = wh2
a = [norm(t) for t, _ in toks]; b = [norm(w["w"]) for w in wh]
sm = difflib.SequenceMatcher(a=a, b=b, autojunk=False)
t = [None] * len(toks)
for i, j, n in sm.get_matching_blocks():
    for k in range(n): t[i + k] = wh[j + k]["start"]
for i in range(len(t)):
    if t[i] is None:
        j = i
        while j < len(t) and t[j] is None: j += 1
        lo = t[i - 1] if i else 0.0; hi = t[j] if j < len(t) else lo + 0.4 * (j - i + 1)
        for k in range(i, j): t[k] = lo + (hi - lo) * (k - i + 1) / (j - i + 1)
words = []
for (raw, span), tt in zip(toks, t):
    f = round(tt * FPS)
    if words and f <= words[-1]["f"]: f = words[-1]["f"] + 1
    words.append({"w": norm(raw), "raw": raw, "t": round(tt, 3), "f": f, "span": span})
missing = sum(1 for i in range(len(a)) if not any(i in range(x, x + n) for x, _, n in sm.get_matching_blocks()))
duration = WH[-1]["end"]
json.dump({"words": words, "beats": BEATS, "spans": SPANS, "duration": duration}, open(os.path.join(HERE, "timing.json"), "w"), indent=1)
if __name__ == "__main__":
    print(len(words), "words,", len(SPANS), "spans,", len(BEATS), "beats; unmatched", missing, "; duration", duration)
    for bi, s in enumerate(BEATS): print("beat", bi, "starts at word", [w for w in words if w["span"] == s][0])
