"""Design a brand-new narrator voice from a written description with Qwen3-TTS VoiceDesign (Apache-2.0, free for any use),
then voice a script sentence by sentence. usage: python qwen_design.py <script.txt> <out.wav> "<voice description>" [gap]
Writes <out>.sents.json like paced_v.py. Runs on the processor (no graphics card needed, just slow)."""
import json, re, sys, time, numpy as np, soundfile as sf, torch, librosa
from qwen_tts import Qwen3TTSModel
src, out, desc = sys.argv[1], sys.argv[2], sys.argv[3]; gap = float(sys.argv[4]) if len(sys.argv) > 4 else 0.2
torch.set_num_threads(4); torch.manual_seed(7)
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", device_map="cpu", dtype=torch.float32)
text = open(src).read().strip(); sents = [s for s in re.split(r'(?<=[.?!])\s+(?=[A-Z"])', text) if s.strip()]
parts, meta, t, sr = [], [], 0.0, 24000
for s in sents:
    t0 = time.time(); wavs, sr = m.generate_voice_design(text=s, instruct=desc, language="English"); a = np.asarray(wavs[0], dtype=np.float32)
    a, _ = librosa.effects.trim(a, top_db=40); a = np.concatenate([np.zeros(int(0.02 * sr)), a, np.zeros(int(0.03 * sr))])
    meta.append({"text": s, "start": round(t, 3), "end": round(t + len(a) / sr, 3)}); t += len(a) / sr + gap; parts += [a, np.zeros(int(gap * sr), np.float32)]
    print(f"{len(a)/sr:5.1f}s audio in {time.time()-t0:5.1f}s  {s[:50]}", flush=True)
sf.write(out, np.concatenate(parts[:-1]), sr); json.dump(meta, open(out + ".sents.json", "w"), indent=0)
