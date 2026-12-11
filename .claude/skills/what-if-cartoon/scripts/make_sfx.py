# Free sound effects made in code for the What If cartoon videos (no samples, no licences).
# usage: python make_sfx.py <out_dir>   -> whoosh.wav boom.wav riser.wav ding.wav womp.wav pop.wav
import sys, os, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
SR = 48000; out = sys.argv[1]; os.makedirs(out, exist_ok=True); rng = np.random.default_rng(7)
t = lambda d: np.arange(int(SR * d)) / SR
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], "bandpass", fs=SR, output="sos"), x)
def lp(x, f): return sosfilt(butter(2, f, "lowpass", fs=SR, output="sos"), x)
def save(n, x, peak=0.8): x = x / (np.abs(x).max() + 1e-9) * peak; sf.write(f"{out}/{n}.wav", np.stack([x, x], 1), SR)
# whoosh: noise swept up then down; loudest at 0.5 s (place it 0.5 s before a cut)
d = t(0.9); n = rng.standard_normal(len(d)); env = np.exp(-((d - 0.5) / 0.16) ** 2)
segs = [bp(n[i:i + 2400], 300 + 2500 * np.exp(-((i / SR - 0.5) / 0.2) ** 2), 900 + 5000 * np.exp(-((i / SR - 0.5) / 0.2) ** 2)) for i in range(0, len(n), 2400)]
save("whoosh", np.concatenate(segs)[:len(d)] * env, 0.7)
# boom: deep drop with a soft click and a short rumble
d = t(1.4); f = 70 * np.exp(-d * 1.6) + 32; ph = 2 * np.pi * np.cumsum(f) / SR
save("boom", np.sin(ph) * np.exp(-d * 2.6) + 0.25 * lp(rng.standard_normal(len(d)), 180) * np.exp(-d * 4) + 0.3 * np.exp(-d * 60) * rng.standard_normal(len(d)), 0.9)
# riser: noise and a rising tone over 1.2 s, cut dead at the end (place it to end on the reveal)
d = t(1.2); f = 200 * (2 ** (d * 3)); r = (d / 1.2) ** 2
save("riser", (0.5 * np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.6 * bp(rng.standard_normal(len(d)), 1500, 7000)) * r, 0.6)
# ding: bright success chime (two partials)
d = t(1.0); save("ding", (np.sin(2 * np.pi * 1318 * d) + 0.5 * np.sin(2 * np.pi * 1976 * d)) * np.exp(-d * 5), 0.5)
# womp: comic "womp womp" fail (two falling muted brass-like notes)
def note(f0, f1, dur):
    d = t(dur); f = np.linspace(f0, f1, len(d)); ph = 2 * np.pi * np.cumsum(f) / SR
    x = sum(np.sin(k * ph) / k for k in range(1, 7)); return lp(x, 1400) * np.minimum(1, d * 30) * np.exp(-d * 1.8)
save("womp", np.concatenate([note(233, 220, 0.42), note(208, 175, 0.9)]), 0.6)
# pop: small UI pop for label pills
d = t(0.12); save("pop", np.sin(2 * np.pi * (500 + 900 * np.exp(-d * 40)) * d) * np.exp(-d * 45), 0.4)
print("ok", sorted(os.listdir(out)))
