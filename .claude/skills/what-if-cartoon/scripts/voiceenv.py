# Per-frame voice loudness (30 fps) for mouths that move with the narration.
# usage: python voiceenv.py voice.wav out.ts [EXPORT_NAME]
import sys, librosa, numpy as np
src, out = sys.argv[1], sys.argv[2]; name = sys.argv[3] if len(sys.argv) > 3 else "VOICE_ENV"
y, sr = librosa.load(src, sr=24000); hop = sr // 30
r = librosa.feature.rms(y=y, frame_length=hop * 2, hop_length=hop)[0]
r = np.clip(r / np.percentile(r, 97), 0, 1)
open(out, "w").write(f"// Narration loudness per frame (30 fps), 0..1.\nexport const {name} = [" + ",".join(f"{v:.2f}" for v in r) + "];\n")
print(len(r), "frames")
