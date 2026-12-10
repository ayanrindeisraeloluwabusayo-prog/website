"""Music bed for the Mansa Musa map story, made entirely in code (no samples, no licence questions).

A kora-style piece: the kora is the 21-string harp of the Mande griots, the storytellers of the Mali Empire.
Its playing has a repeating thumb-and-finger figure (kumbengo) with flowing runs over it (birimintingo).
Here: a plucked-string voice (additive harmonics with fast-decaying highs), a 12-pulse cycle at about 100 pulses
a minute per bar, two-chord cycles in F, a soft low drone and a quiet calabash thump. The arrangement follows the
chapters (FIG 01-09): sparse at the start, darker for the lost fleet, fuller for the caravan, gentle at the end.

Writes out/music.wav (stereo, 44.1 kHz). Usage: python3 music.py
"""
import os, json, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "out"); os.makedirs(OUT, exist_ok=True)
SR = 44100
T = json.load(open(os.path.join(HERE, "timing.json")))
DUR_S = 9906 / 30
BEAT_S = [b / 30 for b in (0, 626, 1939, 3010, 3963, 5450, 6180, 7288, 8888)] + [DUR_S]
PULSE = 0.205                     # one of 12 pulses in a 2.46 s cycle
rng = np.random.default_rng(1324)


def hz(m): return 440.0 * 2 ** ((m - 69) / 12)


def pluck(m, dur=1.8, bright=1.0, vel=1.0):
    """A kora-like plucked string: harmonics with decay rising with order, a tiny inharmonicity and a soft attack click."""
    n = int(dur * SR); t = np.arange(n) / SR; f = hz(m); y = np.zeros(n)
    for k in range(1, 9):
        fk = f * k * (1 + 0.0004 * k * k)
        if fk > 9000: break
        amp = (1.0 / k ** (1.25 - 0.25 * bright)) * (0.6 if k == 2 else 1.0)
        dec = 1.6 / (1 + 0.55 * (k - 1)) * (1.0 if m < 60 else 0.8)
        y += amp * np.sin(2 * np.pi * fk * t + rng.uniform(0, 6.28)) * np.exp(-t / dec)
    att = np.minimum(1, t / 0.0025)
    click = rng.normal(0, 1, n) * np.exp(-t / 0.004) * 0.08
    return (y * att + click) * vel


def thump(dur=0.5, vel=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    f = 70 + 50 * np.exp(-t / 0.03)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) * np.exp(-t / 0.16) + rng.normal(0, 1, n) * np.exp(-t / 0.01) * 0.15) * vel


def shaker(vel=1.0):
    n = int(0.09 * SR); t = np.arange(n) / SR
    nz = rng.normal(0, 1, n); nz = nz - np.convolve(nz, np.ones(6) / 6, "same")
    return nz * np.minimum(1, t / 0.01) * np.exp(-t / 0.03) * vel


L = np.zeros(int((DUR_S + 3) * SR)); R = np.zeros_like(L)


def put(sig, at, pan=0.0, gain=1.0):
    s0 = max(0, int(at * SR))
    if s0 >= len(L): return
    sig = sig[:len(L) - s0] * gain
    L[s0:s0 + len(sig)] += sig * np.sqrt(0.5 * (1 - pan)); R[s0:s0 + len(sig)] += sig * np.sqrt(0.5 * (1 + pan))


# F major (kora "silaba"-like). Chords as (bass root, chord tones) in MIDI.
F, C, Bb, Dm, Am, Gm = ((41, [65, 69, 72, 77]), (36, [64, 67, 72, 76]), (34, [65, 70, 74, 77]),
                        (38, [62, 65, 69, 74]), (33, [64, 69, 72, 76]), (43, [62, 67, 70, 74]))
PROG = {0: [F, C], 1: [F, Bb, F, C], 2: [Dm, C, Dm, Am], 3: [F, C, Bb, C], 4: [F, Bb, F, C],
        5: [Dm, Bb, F, C], 6: [F, C, Bb, C], 7: [Bb, F, Gm, C], 8: [F, Bb, F, C]}
# per chapter: (kumbengo level, runs level, drone, thump, shaker)
ARR = {0: (0.8, 0.0, 0.5, 0.0, 0.0), 1: (1.0, 0.35, 0.5, 0.5, 0.0), 2: (0.85, 0.15, 0.8, 0.0, 0.0),
       3: (1.0, 0.45, 0.5, 0.7, 0.5), 4: (1.0, 0.5, 0.4, 0.6, 0.6), 5: (0.9, 0.3, 0.5, 0.4, 0.3),
       6: (1.0, 0.45, 0.4, 0.6, 0.4), 7: (0.85, 0.25, 0.6, 0.3, 0.0), 8: (0.9, 0.3, 0.6, 0.0, 0.0)}
# the kumbengo figure: pulse -> (voice, index into chord tones or 'b' for bass / 'f' for fifth)
FIG = {0: "b", 1: 2, 2: 0, 3: "f", 4: 3, 5: 1, 6: "b", 7: 2, 8: 0, 9: "f", 10: 1, 11: 3}

t = 0.0; cyc = 0
while t < DUR_S + 0.5:
    ch = max(i for i in range(9) if BEAT_S[i] <= t + 1e-6)
    kum, runs, dr, th, sh = ARR[ch]
    prog = PROG[ch]; root, tones = prog[cyc % len(prog)]
    intro = min(1.0, 0.4 + t / 8.0)                # music eases in over the first cycles
    for p in range(12):
        at = t + p * PULSE + rng.normal(0, 0.006)   # human timing
        what = FIG[p]
        if what == "b":
            put(pluck(root + 12, 2.2, 0.6, 0.9), at, -0.25, kum * intro)
        elif what == "f":
            put(pluck(root + 19, 1.8, 0.6, 0.7), at, -0.15, kum * intro)
        else:
            if ch == 0 and p in (4, 10): continue    # sparser in the hook
            put(pluck(tones[what], 1.4, 1.0, 0.55 + 0.1 * rng.random()), at, 0.25, kum * intro)
    # birimintingo: a short flowing run in the second half of some cycles
    if runs and rng.random() < 0.55:
        scale = [60, 62, 65, 67, 69, 72, 74, 77, 79, 81]
        start = rng.integers(3, 8); dirn = rng.choice([-1, 1]); k = int(start)
        for q in range(int(rng.integers(5, 9))):
            at = t + (6 + q * 0.5) * PULSE
            put(pluck(scale[k] + 12, 1.0, 1.0, 0.35), at, 0.45, runs * intro)
            k = int(np.clip(k + dirn * rng.choice([1, 1, 2]), 0, len(scale) - 1))
    if th:
        put(thump(0.5, 0.9), t, 0.0, th); put(thump(0.4, 0.6), t + 6 * PULSE, 0.0, th * 0.8)
    if sh:
        for p in range(12):
            put(shaker(0.8 if p % 3 == 0 else 0.45), t + p * PULSE, 0.35 * (1 if p % 2 else -1), sh * 0.6)
    t += 12 * PULSE; cyc += 1
    # start a new chapter's progression from its first chord
    nxt = [b for b in BEAT_S[1:9] if t - 12 * PULSE < b <= t]
    if nxt: cyc = 0

# drone: a low F with its fifth, slowly breathing; follows the chapter's tonic (F or D)
tt = np.arange(len(L)) / SR; drone = np.zeros(len(L))
for i in range(9):
    a, b = int(BEAT_S[i] * SR), int(min(BEAT_S[i + 1] + 1.0, DUR_S + 3) * SR)
    root = PROG[i][0][0] + 12
    seg = tt[a:b]
    d = (np.sin(2 * np.pi * hz(root) * seg) + 0.35 * np.sin(2 * np.pi * hz(root + 7) * seg) + 0.2 * np.sin(2 * np.pi * hz(root + 12) * seg))
    d *= (0.75 + 0.25 * np.sin(2 * np.pi * 0.07 * seg)) * ARR[i][2]
    fade = np.minimum(1, np.minimum((seg - seg[0]) / 1.0, (seg[-1] - seg) / 1.0))
    drone[a:b] += d * np.clip(fade, 0, 1)
drone *= np.minimum(1, tt / 6.0) * 0.16
L += drone; R += drone

# gentle reverb-ish wash: a few spaced, damped echoes (cheap room)
def room(x):
    y = x.copy()
    for dly, g in ((0.031, 0.25), (0.047, 0.2), (0.071, 0.16), (0.113, 0.12), (0.167, 0.09)):
        k = int(dly * SR); z = np.zeros_like(x); z[k:] = x[:-k] * g
        z = np.convolve(z, np.ones(8) / 8, "same"); y += z
    return y
L, R = room(L), room(R)

n = int(DUR_S * SR); L, R = L[:n], R[:n]
fade_out = np.minimum(1, (n - np.arange(n)) / (2.5 * SR)); L *= fade_out; R *= fade_out
pk = max(np.abs(L).max(), np.abs(R).max()); L, R = L / pk * 0.9, R / pk * 0.9
st = np.stack([L, R], 1)
with wave.open(os.path.join(OUT, "music.wav"), "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())
print("music.wav", round(n / SR, 1), "s")
