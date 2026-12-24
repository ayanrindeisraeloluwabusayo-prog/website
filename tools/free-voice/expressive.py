"""Expressive narration with Chatterbox (Resemble AI, MIT licence), in a voice that is ours: the reference clip is one of
our own Kokoro blends, never another creator's or a stock voice. Chatterbox adds the acting (rise and fall, emphasis,
tension) that Kokoro lacks; `exaggeration` sets how dramatic, `cfg` how deliberate (lower = slower, weightier).
Run inside its venv (/home/user/cbx/.venv, set up with: uv venv -p python3.11 && uv pip install chatterbox-tts):
  python expressive.py <script.txt> <out.wav> <ref.wav> [exaggeration 0.6] [cfg 0.45] [gap 0.28] [para_gap 0.55]
Script: plain text, one paragraph per blank-line block; directed.py tags like [slow] are stripped ([pause N] is kept).
Writes <out>.sents.json (text, start, end of every sentence) like directed.py.
"""
import json, re, sys
import numpy as np
import soundfile as sf
import torch
from chatterbox.tts import ChatterboxTTS

src, out, ref = sys.argv[1], sys.argv[2], sys.argv[3]
EX = float(sys.argv[4]) if len(sys.argv) > 4 else 0.6
CFG = float(sys.argv[5]) if len(sys.argv) > 5 else 0.45
GAP = float(sys.argv[6]) if len(sys.argv) > 6 else 0.28
PGAP = float(sys.argv[7]) if len(sys.argv) > 7 else 0.55
tts = ChatterboxTTS.from_pretrained(device="cpu")
SR = tts.sr
# every line is listened back to (faster-whisper small.en) and voiced again, up to 5 takes, until its words match
from difflib import SequenceMatcher
from faster_whisper import WhisperModel
import librosa
ASR = WhisperModel("small.en", device="cpu", compute_type="int8")
NUM = {"1978": "nineteen seventy eight", "1968": "nineteen sixty eight", "1971": "nineteen seventy one", "fbi": "f b i"}
def norm(x):
    x = re.sub(r"[^a-z0-9 ]", " ", x.lower())
    return " ".join(NUM.get(w, w) for w in x.split())
def score(wav, want):
    a16 = librosa.resample(wav, orig_sr=SR, target_sr=16000)
    got = " ".join(seg.text for seg in ASR.transcribe(a16, language="en", beam_size=1)[0])
    r = SequenceMatcher(None, norm(got), norm(want)).ratio()
    # a gasp or sigh the model invented ("Ooh!", "Oh!", "Heh") fails the take even when the words are right
    extra = set(norm(got).split()) - set(norm(want).split())
    if extra & {"oh", "ooh", "ah", "ahh", "huh", "heh", "hmm", "mm", "uh", "um", "whoa", "wow"}: r = min(r, 0.5)
    return r, got
def take(s):
    best = (-1, None, "")
    for k in range(5):
        torch.manual_seed(7 + 101 * k)
        w = tts.generate(s, audio_prompt_path=ref, exaggeration=EX, cfg_weight=CFG).squeeze(0).numpy()
        r, got = score(w, s)
        if r > best[0]: best = (r, w, got)
        if r >= 0.93: break
        print(f"   retake {k + 1}: heard {got.strip()!r} ({r:.2f})", flush=True)
    return best[1]

paras = [p for p in re.split(r"\n\s*\n", open(src).read()) if p.strip()]
audio, sents, t = [], [], 0.0
def sil(s):
    global t
    audio.append(np.zeros(int(s * SR), np.float32)); t += s
for pi, para in enumerate(paras):
    para = para.replace("@fast", " ")
    # keep [pause N], drop other tags and the | marks
    pieces = re.split(r"(\[pause [\d.]+\])", para)
    for piece in pieces:
        m = re.match(r"\[pause ([\d.]+)\]", piece)
        if m: sil(float(m.group(1))); continue
        txt = re.sub(r"\[[a-z ]+\]|\|", " ", piece)
        txt = re.sub(r"\s+", " ", txt).strip()
        # initials like U.C.L.A. are one word, not four sentences
        txt = re.sub(r"\b(?:[A-Z]\.){2,}", lambda m: m.group(0)[:-1].replace(".", "") + ".", txt)
        for s in re.findall(r"[^.!?]+[.!?]+[\"”]?|[^.!?]+$", txt):
            s = s.strip()
            if not s: continue
            wav = take(s)
            # trim the silence the model leaves at each end
            a = np.abs(wav); th = a.max() * 0.02; idx = np.where(a > th)[0]
            if len(idx): wav = wav[max(0, idx[0] - int(0.02 * SR)): idx[-1] + int(0.06 * SR)]
            sents.append({"p": pi, "text": s, "start": round(t, 3), "end": round(t + len(wav) / SR, 3)})
            audio.append(wav.astype(np.float32)); t += len(wav) / SR
            print(f"{t:6.1f}s  {s}", flush=True)
            sil(GAP)
    sil(PGAP - GAP)
sf.write(out, np.concatenate(audio), SR)
json.dump(sents, open(out + ".sents.json", "w"), indent=0)
print("done", out, f"{t:.1f}s")
