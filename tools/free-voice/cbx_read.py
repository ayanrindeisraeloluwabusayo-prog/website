"""Read a script with Chatterbox (Resemble AI, MIT licence) in the voice of a reference clip we made ourselves
(our Qwen3-TTS designed narrator, "voice C"). Paragraphs = blank-line separated. Each sentence is cached in <out>.parts/
so a crashed run resumes where it stopped. usage: python cbx_read.py <ref.wav> <script.txt> <out.wav> [exaggeration] [gap] [para_gap]
Writes <out>.sents.json (p, text, start, end) like paced_v.py."""
import json, os, re, sys, time, numpy as np, soundfile as sf, torch, librosa
torch.set_num_threads(int(os.environ.get("CBX_THREADS", "4"))); REV = os.environ.get("CBX_REVERSE") == "1"  # two processes can share one job: one forward, one from the end
ref, src, out = sys.argv[1:4]; ex = float(sys.argv[4]) if len(sys.argv) > 4 else 0.55
gap = float(sys.argv[5]) if len(sys.argv) > 5 else 0.18; pgap = float(sys.argv[6]) if len(sys.argv) > 6 else 0.35
paras = [p.strip() for p in open(src).read().split("\n\n") if p.strip()]
items = [(pi, s) for pi, para in enumerate(paras) for s in re.split(r'(?<=[.?!])\s+(?=[A-Z"])', para) if s.strip()]
cache = out + ".parts"; os.makedirs(cache, exist_ok=True); m = None
order = list(range(len(items)))[::-1] if REV else list(range(len(items)))
for i in order:
    pi, s = items[i]
    f = f"{cache}/{i:04d}.wav"
    if os.path.exists(f) or os.path.exists(f + ".lock"): continue
    open(f + ".lock", "w").close()
    if m is None:
        from chatterbox.tts import ChatterboxTTS
        m = ChatterboxTTS.from_pretrained(device="cpu")
        m.prepare_conditionals(ref, exaggeration=ex)  # read the reference voice once, not for every sentence
    torch.manual_seed(1000 + i); t0 = time.time()
    a = m.generate(s, exaggeration=ex, cfg_weight=0.45).squeeze(0).numpy().astype(np.float32)
    a, _ = librosa.effects.trim(a, top_db=40); sf.write(f + ".tmp.wav", a, m.sr); os.replace(f + ".tmp.wav", f); os.remove(f + ".lock")
    print(f"{i+1}/{len(items)} {len(a)/m.sr:5.1f}s in {time.time()-t0:5.1f}s  {s[:44]}", flush=True)
if not all(os.path.exists(f"{cache}/{i:04d}.wav") for i in range(len(items))): print("PART DONE"); sys.exit()
parts, meta, t, sr = [], [], 0.0, 24000
for i, (pi, s) in enumerate(items):
    a, sr = sf.read(f"{cache}/{i:04d}.wav", dtype="float32"); a = np.concatenate([np.zeros(int(0.02 * sr), np.float32), a, np.zeros(int(0.03 * sr), np.float32)])
    meta.append({"p": pi, "text": s, "start": round(t, 3), "end": round(t + len(a) / sr, 3)})
    g = pgap if i + 1 < len(items) and items[i + 1][0] != pi else gap
    parts += [a, np.zeros(int(g * sr), np.float32)]; t += len(a) / sr + g
sf.write(out, np.concatenate(parts[:-1]), sr); json.dump(meta, open(out + ".sents.json", "w"), indent=0); print("DONE", round(t, 1), "s")
