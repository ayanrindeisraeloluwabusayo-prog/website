"""Read a script with Chatterbox (Resemble AI, MIT licence) in the voice of a reference clip we made ourselves
(e.g. a Qwen3-TTS designed voice). usage: python cbx_read.py <ref.wav> <script.txt> <out.wav> [exaggeration] [gap]"""
import json, re, sys, time, numpy as np, soundfile as sf, torch, librosa
from chatterbox.tts import ChatterboxTTS
torch.set_num_threads(4); torch.manual_seed(5)
ref, src, out = sys.argv[1:4]; ex = float(sys.argv[4]) if len(sys.argv) > 4 else 0.55; gap = float(sys.argv[5]) if len(sys.argv) > 5 else 0.18
m = ChatterboxTTS.from_pretrained(device="cpu")
sents = [s for s in re.split(r'(?<=[.?!])\s+(?=[A-Z"])', open(src).read().strip()) if s.strip()]
parts, meta, t = [], [], 0.0
for s in sents:
    t0 = time.time(); a = m.generate(s, audio_prompt_path=ref, exaggeration=ex, cfg_weight=0.45).squeeze(0).numpy().astype(np.float32)
    a, _ = librosa.effects.trim(a, top_db=40); a = np.concatenate([np.zeros(int(0.02 * m.sr), np.float32), a, np.zeros(int(0.03 * m.sr), np.float32)])
    meta.append({"text": s, "start": round(t, 3), "end": round(t + len(a) / m.sr, 3)}); t += len(a) / m.sr + gap; parts += [a, np.zeros(int(gap * m.sr), np.float32)]
    print(f"{len(a)/m.sr:5.1f}s in {time.time()-t0:5.1f}s  {s[:48]}", flush=True)
sf.write(out, np.concatenate(parts[:-1]), m.sr); json.dump(meta, open(out + ".sents.json", "w"), indent=0)
