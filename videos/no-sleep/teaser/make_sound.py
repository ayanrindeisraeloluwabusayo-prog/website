"""Sound bed for the teaser, all made in code: night pad, engine hum, ticks, heartbeat, horn + skid,
whoosh, pen scribble, end tone. Mixed under public/vo.wav -> out/mix.wav (48 kHz stereo)."""
import json
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 48000
L = json.load(open('public/lines.json'))
lines = L['lines']
DUR = L['duration'] + 0.5
N = int(DUR * SR)
rng = np.random.default_rng(7)
t = np.arange(N) / SR
FPS = 30


def fr(sec):  # snap to the video's frame grid, as Teaser.tsx does
    return round(sec * FPS) / FPS


HORN = fr(lines[8]['end'] + 0.2)
COUNT = fr(lines[6]['start'] - 0.05)
END_ROAD = fr(lines[5]['start'] - 0.1)


def lp(x, f):
    return sosfilt(butter(2, f, 'low', fs=SR, output='sos'), x)


def bp(x, a, b):
    return sosfilt(butter(2, [a, b], 'band', fs=SR, output='sos'), x)


def env(a, b, fade_in=0.3, fade_out=0.3):
    e = np.clip((t - a) / fade_in, 0, 1) * np.clip((b - t) / fade_out, 0, 1)
    return e


def put(dst, src, at):
    s = int(at * SR)
    s0 = max(0, s)
    n = min(len(src) - (s0 - s), N - s0)
    if n > 0:
        dst[s0:s0 + n] += src[s0 - s:s0 - s + n]


bed = np.zeros(N)

# night pad: soft low chord, gone in the black count, back for the title, fades at the end
pad = sum(np.sin(2 * np.pi * f * t + i) for i, f in enumerate([55, 82.4, 110, 130.8, 164.8]))
pad = lp(pad * (1 + 0.2 * np.sin(2 * np.pi * 0.15 * t)), 600) * 0.05
pad_env = env(0, COUNT, 1.5, 1.0) + env(HORN + 1.5, DUR, 1.5, 2.0) * 1.2
bed += pad * pad_env

# engine hum while driving, cut by the count, a short roar in the swerve
eng = (np.sin(2 * np.pi * 38 * t) + 0.5 * np.sin(2 * np.pi * 76 * t + 1) + 0.3 * lp(rng.standard_normal(N), 200))
eng = lp(eng, 300) * 0.09
bed += eng * (env(0, END_ROAD + 1.6, 0.5, 1.2) + env(HORN, HORN + 0.9, 0.02, 0.4) * 1.8)

# ticking clock under the hours counter
tick = np.zeros(int(0.03 * SR)); tick[:] = bp(rng.standard_normal(len(tick)), 2500, 6000) * np.exp(-np.arange(len(tick)) / 120)
for k in range(3):
    put(bed, tick * 0.25, fr(lines[3]['start'] - 0.1) + 0.05 + k * 1.0)

# heartbeat in the black count
def thump(f0=55, dur=0.18, amp=0.6):
    n = int(dur * SR); x = np.arange(n) / SR
    return np.sin(2 * np.pi * f0 * x * (1 - 0.3 * x / dur)) * np.exp(-x * 22) * amp

beat = 22 / FPS
k = 0
while COUNT + k * beat < HORN - 0.1:
    put(bed, thump(), COUNT + k * beat)
    put(bed, thump(48, 0.15, 0.4), COUNT + k * beat + 0.16)
    k += 1

# number pops
for i in (6, 7, 8):
    n = int(0.12 * SR); x = np.arange(n) / SR
    put(bed, np.sin(2 * np.pi * 880 * x) * np.exp(-x * 40) * 0.12, fr(lines[i]['start']))

# horn (two-tone, slightly detuned) + skid
n = int(1.1 * SR); x = np.arange(n) / SR
horn = sum(np.sign(np.sin(2 * np.pi * f * x)) for f in (392, 494, 396))
horn = lp(horn, 2500) * np.clip(x / 0.02, 0, 1) * np.clip((1.1 - x) / 0.2, 0, 1) * 0.11
put(bed, horn, HORN)
n = int(0.9 * SR); x = np.arange(n) / SR
skid = bp(rng.standard_normal(n), 1800, 4200) * (1 + 0.5 * np.sin(2 * np.pi * 31 * x)) * np.exp(-x * 2.5) * 0.18
put(bed, skid, HORN + 0.05)

# whoosh into the microsleep diagram and the title
def whoosh(d=0.6, amp=0.2):
    n = int(d * SR); x = np.arange(n) / SR
    w = rng.standard_normal(n)
    out = np.zeros(n)
    for j in range(0, n, 2400):  # rising band
        c = 400 + 3000 * (j / n)
        out[j:j + 2400] = bp(w[j:j + 2400], c * 0.7, c * 1.3)
    return out * np.sin(np.pi * x / d) ** 2 * amp

put(bed, whoosh(), HORN + 42 / FPS - 0.25)
put(bed, whoosh(0.8, 0.25), fr(lines[11]['start'] - 0.1) - 0.35)

# pen scribble on the notebook
a = fr(lines[12]['start'] - 0.1)
n = int(2.2 * SR); x = np.arange(n) / SR
scr = bp(rng.standard_normal(n), 2000, 7000) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 5.5 * x))) * 0.07
scr *= np.clip(x / 0.05, 0, 1) * np.clip((2.2 - x) / 0.2, 0, 1)
put(bed, scr, a + 0.1)

# soft end tone
a = fr(lines[13]['start'] - 0.1) + 2.2
n = int(2.5 * SR); x = np.arange(n) / SR
put(bed, (np.sin(2 * np.pi * 220 * x) + 0.5 * np.sin(2 * np.pi * 330 * x)) * np.exp(-x * 1.6) * 0.08, a)

# stereo: slight width on the pad
sr_vo, vo = wavfile.read('public/vo.wav')
assert sr_vo == SR
vo = vo.astype(np.float32) / 32768.0
if vo.ndim == 2:
    vo = vo.mean(1)
vo = np.pad(vo, (0, max(0, N - len(vo))))[:N]
left = bed + np.roll(pad * pad_env, 240) * 0.3
right = bed
mix = np.stack([vo + left, vo + right], 1)
mix /= max(1.0, np.abs(mix).max() / 0.95)
wavfile.write('out/mix.wav', SR, (mix * 32767).astype(np.int16))
print('ok', DUR, 'horn at', HORN)
