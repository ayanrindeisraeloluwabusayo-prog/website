"""Re-voice some lines of a finished expressive.py narration and splice them in, keeping every other line and gap as it was.
Run inside the Chatterbox venv:
  python relines.py <voice.wav> <ref.wav> <exaggeration> <cfg> <first index> <last index> "<new text>" [more ...]
Each group: the lines first..last (from <voice.wav>.sents.json, 0-based) become one new line with <new text>.
Rewrites <voice.wav> and its .sents.json.
"""
import json, re, sys
from difflib import SequenceMatcher
import numpy as np, soundfile as sf, torch, librosa
from chatterbox.tts import ChatterboxTTS
from faster_whisper import WhisperModel

wavp, ref, EX, CFG = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4])
groups = [(int(sys.argv[i]), int(sys.argv[i + 1]), sys.argv[i + 2]) for i in range(5, len(sys.argv), 3)]
tts = ChatterboxTTS.from_pretrained(device="cpu"); SR = tts.sr
ASR = WhisperModel("small.en", device="cpu", compute_type="int8")
norm = lambda x: " ".join(re.sub(r"[^a-z0-9 ]", " ", x.lower()).split())
FILLERS = {"oh", "ooh", "ah", "ahh", "huh", "heh", "hmm", "mm", "uh", "um", "whoa", "wow", "yeah", "idiot", "golly"}
SEED = int(__import__("os").environ.get("RSEED", "7"))
def take(s):
    best = (-1, None)
    for k in range(int(__import__("os").environ.get("TAKES", "6"))):
        torch.manual_seed(SEED + 101 * k)
        w = tts.generate(s, audio_prompt_path=ref, exaggeration=EX, cfg_weight=CFG).squeeze(0).numpy()
        got = " ".join(x.text for x in ASR.transcribe(librosa.resample(w, orig_sr=SR, target_sr=16000), language="en", beam_size=1)[0])
        r = SequenceMatcher(None, norm(got).replace(" ", ""), norm(s).replace(" ", "")).ratio()
        if set(norm(got).split()) & (FILLERS - set(norm(s).split())): r = min(r, 0.5)  # an invented "Hmm" or "Oh" fails the take
        # every word of the line must be heard (a near miss like "He said" for "She said" fails)
        must = __import__("os").environ.get("MUST", "")
        if must and must not in norm(got).split(): r = min(r, 0.9)  # a key word that has to come through ("bike", not "bite")
        if len(norm(s).split()) <= 8 and not all(w in norm(got).split() for w in norm(s).split()): r = min(r, 0.9)
        print(f"take {k + 1}: {got.strip()!r} ({r:.2f})", flush=True)
        if r > best[0]: best = (r, w)
        if r >= 0.93: break
    w = best[1]; a = np.abs(w); idx = np.where(a > a.max() * 0.02)[0]
    return w[max(0, idx[0] - int(0.02 * SR)): idx[-1] + int(0.06 * SR)]

y, sr0 = sf.read(wavp, dtype="float32"); assert sr0 == SR
S = json.load(open(wavp + ".sents.json"))
pieces = []  # (text, audio, gap after)
i = 0
while i < len(S):
    g = next((g for g in groups if g[0] == i), None)
    last = g[1] if g else i
    gap = (S[last + 1]["start"] - S[last]["end"]) if last + 1 < len(S) else len(y) / SR - S[last]["end"]
    if g: pieces.append((g[2], take(g[2]), gap, S[i]["p"]))
    else: pieces.append((S[i]["text"], y[int(S[i]["start"] * SR): int(S[i]["end"] * SR)], gap, S[i]["p"]))
    i = last + 1
lead = y[: int(S[0]["start"] * SR)]
out, sents, t = [lead], [], len(lead) / SR
for text, a, gap, p in pieces:
    sents.append({"p": p, "text": text, "start": round(t, 3), "end": round(t + len(a) / SR, 3)})
    out += [a, np.zeros(int(gap * SR), np.float32)]; t += len(a) / SR + gap
sf.write(wavp, np.concatenate(out), SR); json.dump(sents, open(wavp + ".sents.json", "w"), indent=0)
print("done", wavp, f"{t:.1f}s")
