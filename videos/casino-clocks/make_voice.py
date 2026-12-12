"""Voice for the casino short: Kokoro am_fenrir, one sentence per call, joined with short gaps -> audio/voice.wav (48 kHz mono).
usage: python3 -I make_voice.py <kokoro_model_dir> [speed]"""
import os, sys, subprocess
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
HERE = os.path.dirname(os.path.abspath(__file__))
SPEED = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0
lines = [l.strip() for l in open(os.path.join(HERE, 'script.txt')) if l.strip()]
k = Kokoro(os.path.join(sys.argv[1], 'kokoro-v1.0.onnx'), os.path.join(sys.argv[1], 'voices-v1.0.bin'))
sr = 24000; parts = [np.zeros(int(0.1 * sr), np.float32)]
for i, text in enumerate(lines):
    a, sr = k.create(text, voice='am_fenrir', speed=SPEED, lang='en-us')
    nz = np.nonzero(np.abs(a) > 0.01)[0]; a = a[max(0, nz[0] - 240): nz[-1] + 1200].copy()
    f = int(0.008 * sr); a[:f] *= np.linspace(0, 1, f); a[-f:] *= np.linspace(1, 0, f)
    gap = 0.38 if text.endswith('?') or i in (1, 5, 8, 12) else 0.22
    parts += [a, np.zeros(int(gap * sr), np.float32)]
raw = os.path.join(HERE, 'audio', 'voice_raw.wav'); sf.write(raw, np.concatenate(parts), sr)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', raw, '-af',
  'highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-16:TP=-1.5:LRA=9',
  '-ar', '48000', '-ac', '1', os.path.join(HERE, 'audio', 'voice.wav')], check=True)
print(round(sum(len(p) for p in parts) / sr, 2), 's')
