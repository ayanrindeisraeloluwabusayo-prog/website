"""Our own narrator voice with Qwen3-TTS (Apache-2.0: free for any use, nobody else's voice).
Step 1 (design): python qwen_voice.py design <ref.wav> "<voice description>"   -> a ~12 s reference clip of the new voice
Step 2 (read):   python qwen_voice.py read <ref.wav> <script.txt> <out.wav> [gap] [para_gap]
  reads the script paragraph by paragraph in that same voice (Base model, voice prompt from the reference), so the voice
  stays identical for the whole video; writes <out>.sents.json (sentence start/end) like paced_v.py. Runs on the processor."""
import json, re, sys, time, numpy as np, soundfile as sf, torch, librosa
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4); torch.manual_seed(11)
REF_TEXT = ("Some stories sound impossible. A man trapped at the bottom of the sea. A girl falling from the sky. "
            "And yet, every one of them is true, and every one of them made it home.")
mode = sys.argv[1]
if mode == "design":
    m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", device_map="cpu", dtype=torch.float32)
    wavs, sr = m.generate_voice_design(text=REF_TEXT, instruct=sys.argv[3], language="English")
    sf.write(sys.argv[2], np.asarray(wavs[0], np.float32), sr); print("ref", len(wavs[0]) / sr, "s"); sys.exit()
ref, src, out = sys.argv[2], sys.argv[3], sys.argv[4]; gap = float(sys.argv[5]) if len(sys.argv) > 5 else 0.18; pgap = float(sys.argv[6]) if len(sys.argv) > 6 else 0.4
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.float32)
prompt = m.create_voice_clone_prompt(ref_audio=ref, ref_text=REF_TEXT)
paras = [p.strip() for p in open(src).read().split("\n\n") if p.strip()]
parts, meta, t, sr = [], [], 0.0, 24000
for pi, para in enumerate(paras):
    sents = [s for s in re.split(r'(?<=[.?!])\s+(?=[A-Z"])', para) if s.strip()]
    for si, s in enumerate(sents):
        t0 = time.time(); wavs, sr = m.generate_voice_clone(text=s, language="English", voice_clone_prompt=prompt); a = np.asarray(wavs[0], np.float32)
        a, _ = librosa.effects.trim(a, top_db=40); a = np.concatenate([np.zeros(int(0.02 * sr), np.float32), a, np.zeros(int(0.03 * sr), np.float32)])
        meta.append({"p": pi, "text": s, "start": round(t, 3), "end": round(t + len(a) / sr, 3)}); g = pgap if si == len(sents) - 1 else gap
        t += len(a) / sr + g; parts += [a, np.zeros(int(g * sr), np.float32)]
        print(f"{len(a)/sr:5.1f}s in {time.time()-t0:5.1f}s  {s[:48]}", flush=True)
sf.write(out, np.concatenate(parts[:-1]), sr); json.dump(meta, open(out + ".sents.json", "w"), indent=0)
