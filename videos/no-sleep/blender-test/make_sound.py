"""Sound for the Blender cold-open test, all made in code: road rumble and engine hum, a clock tick, silence and
heartbeats in the black count, a horn and a skid on the wake-up, rumble-strip judder in the swerve, a whoosh into
the title, a low night pad under the ending and a soft end tone. Mixed under audio/voice.wav -> out/mix.wav."""
import json
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 48000
DUR = 28.5
N = int(DUR * SR)
t = np.arange(N) / SR
rng = np.random.default_rng(11)
L = json.load(open('audio/lines.json'))['lines']

BLACK, WAKE, SWERVE, TITLE = 10.5, 13.7, 16.0, 17.65


def lp(x, f): return sosfilt(butter(2, f, 'low', fs=SR, output='sos'), x)
def hp(x, f): return sosfilt(butter(2, f, 'high', fs=SR, output='sos'), x)
def bp(x, a, b): return sosfilt(butter(2, [a, b], 'band', fs=SR, output='sos'), x)
def env(a, b, fi=0.3, fo=0.3): return np.clip((t - a) / fi, 0, 1) * np.clip((b - t) / fo, 0, 1)


def put(dst, src, at):
    s = int(at * SR); s0 = max(0, s); n = min(len(src) - (s0 - s), N - s0)
    if n > 0: dst[s0:s0 + n] += src[s0 - s:s0 - s + n]


bed = np.zeros(N)
# road: tyre roar (filtered noise) + engine hum; gone in the black, back after the horn
road = lp(rng.standard_normal(N), 260) * 0.55 + bp(rng.standard_normal(N), 300, 900) * 0.05
eng = (np.sin(2 * np.pi * 41 * t) + 0.5 * np.sin(2 * np.pi * 82 * t + 1.0)) * (1 + 0.1 * np.sin(2 * np.pi * 0.7 * t))
bed += (road + lp(eng, 300) * 0.08) * (env(0, BLACK - 0.1, 0.6, 0.9) + 0.85 * env(WAKE, DUR, 0.05, 1.5))
# street lamps passing: a soft whoosh-by every 20 m / 14 m/s
for k in range(40):
    a = 0.6 + k * 20 / 14
    if a < BLACK - 0.8 or WAKE + 0.5 < a < DUR - 1:
        n = int(0.7 * SR); x = np.arange(n) / SR
        put(bed, bp(rng.standard_normal(n), 500, 2200) * np.sin(np.pi * x / 0.7) ** 3 * 0.035, a)

# clock tick on "Three a.m."
n = int(0.03 * SR); tick = bp(rng.standard_normal(n), 2500, 6000) * np.exp(-np.arange(n) / 120)
for k in range(2): put(bed, tick * 0.3, 0.3 + k * 0.5)


# heartbeats in the black, a number pop on each count
def thump(f0=55, dur=0.18, amp=0.6):
    n = int(dur * SR); x = np.arange(n) / SR
    return np.sin(2 * np.pi * f0 * x * (1 - 0.3 * x / dur)) * np.exp(-x * 22) * amp


for a in (L[6]['start'], L[7]['start'], L[8]['start']):
    put(bed, thump(), a - 0.02); put(bed, thump(48, 0.15, 0.4), a + 0.15)
    n = int(0.25 * SR); x = np.arange(n) / SR
    put(bed, np.sin(2 * np.pi * 140 * x) * np.exp(-x * 14) * 0.18, a)

# horn (two-tone, detuned) + skid on the wake-up
n = int(1.0 * SR); x = np.arange(n) / SR
horn = sum(np.sign(np.sin(2 * np.pi * f * x)) for f in (392, 494, 397))
put(bed, lp(horn, 2600) * np.clip(x / 0.02, 0, 1) * np.clip((1.0 - x) / 0.2, 0, 1) * 0.13, WAKE - 0.05)
n = int(1.2 * SR); x = np.arange(n) / SR
put(bed, bp(rng.standard_normal(n), 1600, 4200) * (1 + 0.5 * np.sin(2 * np.pi * 31 * x)) * np.exp(-x * 2.0) * 0.2, WAKE + 0.1)
# rumble strip as the car drifts back
n = int(1.4 * SR); x = np.arange(n) / SR
put(bed, lp(rng.standard_normal(n), 400) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 18 * x))) * np.sin(np.pi * x / 1.4) * 0.5, WAKE + 0.4)


# whoosh into the title
def whoosh(d=0.8, amp=0.25):
    n = int(d * SR); x = np.arange(n) / SR; w = rng.standard_normal(n); out = np.zeros(n)
    for j in range(0, n, 2400):
        c = 400 + 3000 * (j / n); out[j:j + 2400] = bp(w[j:j + 2400], c * 0.7, c * 1.3)
    return out * np.sin(np.pi * x / d) ** 2 * amp


put(bed, whoosh(), TITLE - 0.45)
# a low boom under the title
n = int(2.5 * SR); x = np.arange(n) / SR
put(bed, np.sin(2 * np.pi * 38 * x) * np.exp(-x * 1.6) * 0.5, TITLE)
# night pad under the ending
pad = sum(np.sin(2 * np.pi * f * t + i) for i, f in enumerate([55, 82.4, 110, 130.8, 164.8]))
bed += lp(pad * (1 + 0.2 * np.sin(2 * np.pi * 0.15 * t)), 600) * 0.05 * env(TITLE, DUR, 1.5, 2.0)
# soft end tone on "proves it"
n = int(2.6 * SR); x = np.arange(n) / SR
put(bed, (np.sin(2 * np.pi * 220 * x) + 0.5 * np.sin(2 * np.pi * 330 * x)) * np.exp(-x * 1.4) * 0.09, L[13]['end'] - 0.2)

sr, vo = wavfile.read('audio/voice.wav'); assert sr == SR
vo = vo.astype(np.float32) / 32768.0
if vo.ndim > 1: vo = vo.mean(1)
v = np.zeros(N); v[:min(N, len(vo))] = vo[:N]
bed *= 0.55
mix = np.stack([v + bed, v + bed * 0.94], 1)
mix /= max(1.0, np.abs(mix).max() / 0.95)
import os
os.makedirs('out', exist_ok=True)
wavfile.write('out/mix.wav', SR, (mix * 32767).astype(np.int16))
print('wrote out/mix.wav', DUR, 's')
