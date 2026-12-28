"""Sound for the episode 2 sample (Ann Hodges): voice C + real CC0 Freesound effects, no music (owner's rules).
Effects duck about 14 dB under the voice while it speaks and sit about 24 LU under it overall; final -14 LUFS.
usage: python3 -I mix_ann.py <project_dir>  -> out/ann-mix.wav"""
import json, os, subprocess, sys
import numpy as np, pyloudnorm as pyln, soundfile as sf
D = sys.argv[1]; SR = 48000; LEAD = 2.2
S = json.load(open(f"{D}/src/ep2/sample.sents.json")); st = lambda i: S[i]["start"] + LEAD
END = S[-1]["end"] + LEAD + 2.2; N = int(END * SR)
def load(path, rate=1.0):
    af = [] if rate == 1.0 else ["-af", f"asetrate={int(SR*rate)},aresample={SR}"]
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR)] + af + ["-f", "f32le", "-"], capture_output=True, check=True).stdout, dtype=np.float32).copy()
def X(name):
    for d in ("public/sfx2", "public/sfx"):
        for f in os.listdir(f"{D}/{d}"):
            if f.startswith(name): return f"{D}/{d}/{f}"
    raise SystemExit(name)
v = np.zeros(N, np.float32); vo = load(f"{D}/public/ep2-sample.wav"); i0 = int(LEAD * SR); v[i0:i0 + len(vo)] = vo[: N - i0]
fx = np.zeros(N, np.float32); amb = np.zeros(N, np.float32)
def put(name, at, g=0.0, length=None, fade=0.05, rate=1.0, buf=None, start=0.0):
    a = load(X(name), rate)[int(start * SR):]
    if length:
        n = int(length * SR)
        if len(a) < n: a = np.tile(a, n // len(a) + 1)
        a = a[:n].copy()
    f = min(int(fade * SR), len(a) // 2)
    if f: a[:f] *= np.linspace(0, 1, f); a[-f:] *= np.linspace(1, 0, f)
    b = fx if buf is None else buf; i = int(at * SR); j = min(N, i + len(a))
    if 0 <= i < N: b[i:j] += a[: j - i] * 10 ** (g / 20)
WHOOSH, CLICK, BLIP, KICK, PLATE = "422495", "220180", "220190", "495788", "784155"
POP, CLOCK, WIND, BIRDS = "541993", "417593", "726317", "434024"
FIRE, HIT, RUBBLE, WOOD, STONE, THUD, GRAIN, SLOWW, POWER, TICK, THUNDER = "522705", "434874", "691985", "403646", "105281", "529396", "556974", "742903", "683185", "94133", "795410"
# --- ambiences (scene sounds that last as long as the scene)
house = st(5); room2 = st(5) + 2.75
put(CLOCK, 0.0, -14, length=st(2) + 0.3, fade=0.6, buf=amb); put(WIND, 0.0, -20, length=st(2) + 0.3, fade=0.6, buf=amb)
put(CLOCK, st(4) - 0.2, -14, length=house - st(4) + 0.4, fade=0.4, buf=amb)
put(BIRDS, house - 0.1, -16, length=2.9, fade=0.3, buf=amb)
put(CLOCK, st(7), -18, length=st(9) - st(7), fade=0.4, buf=amb, rate=0.85)
put(BIRDS, st(9) - 0.1, -16, length=st(10) - st(9) + 0.2, fade=0.3, buf=amb); put(WIND, st(9) - 0.1, -18, length=st(10) - st(9) + 0.2, fade=0.3, buf=amb)
# --- chapter card, map, captions
put(WHOOSH, 0.05, -6); put(KICK, 0.35, -10)
put(WHOOSH, st(2) - 0.1, -8); put(POP, st(2) + 1.45, -8); put(BLIP, st(2) + 0.1, -12); put(BLIP, st(3), -12); put(BLIP, st(4) + 0.2, -12)
# --- the fireball hits the house, then the ceiling bursts inside
hit = house + 2.35
put(FIRE, hit - 1.7, -2, fade=0.02); put(HIT, hit - 0.45, -6, fade=0.01); put(RUBBLE, hit, 0, fade=0.005); put(WOOD, hit + 0.04, -4, fade=0.005); put(THUNDER, hit + 0.1, -10, fade=0.05)
put(RUBBLE, room2 + 0.02, -4, fade=0.005); put(GRAIN, room2 + 0.1, -8, length=2.2, fade=0.3)
put(STONE, room2 + 0.05 + 0.32, -3, fade=0.005); put(WOOD, room2 + 0.4, -10, fade=0.005); put(THUD, room2 + 0.05 + 0.7, -4, fade=0.005)
# --- the rock card: a soft power-up, the counter ticks
put(POWER, st(6) - 0.1, -14, fade=0.1); put(BLIP, st(6) + 0.1, -12); put(BLIP, st(6) + 0.6, -12)
for k in range(8): put(TICK, st(6) + 2.6 + k * 0.15, -18, fade=0.003)
# --- the slow-motion replay: everything slowed down, then the path draws itself with three pops
r = st(7); dur = st(8) - st(7)
put(SLOWW, r - 0.05, -6, rate=0.6); put(STONE, r + 0.32 / 0.22, -4, rate=0.45, fade=0.01); put(THUD, r + 0.7 / 0.22, -4, rate=0.5, fade=0.01)
p0, p1 = r + dur * 0.55, r + dur * 0.92
for k, kk in enumerate([0.02, 0.4, 0.97]): put(POP, p0 + (p1 - p0) * kk, -10)
put(BLIP, r + 3.0, -12)
# --- she wakes, the bruise card slides in
put(WHOOSH, st(8) + 0.35, -12)
# --- the sky: the fireball crosses
put(FIRE, st(9) - 0.2, -6, fade=0.2, rate=0.8); put(THUNDER, st(9) + 0.9, -14, fade=0.3); put(BLIP, st(9) + 0.3, -12)
# --- the record: chip, stamp, the line wipes in
put(BLIP, st(10) + 0.4, -12); put(KICK, st(11) + 0.35 + 0.25, -3, fade=0.005); put(PLATE, st(11) + 0.36 + 0.25, -8, fade=0.005); put(WHOOSH, st(11) + 1.0, -12)
# --- mix: duck effects + ambience under the voice
env = np.abs(v); win = int(0.05 * SR); env = np.convolve(env, np.ones(win) / win, mode="same")
speak = (env > 0.01).astype(np.float32); sm = int(0.25 * SR); speak = np.convolve(speak, np.ones(sm) / sm, mode="same")
duck = 10 ** (-14 * np.clip(speak, 0, 1) / 20)
meter = pyln.Meter(SR)
lv = meter.integrated_loudness(v.astype(np.float64))
eff = (fx + amb) * duck
le = meter.integrated_loudness(eff.astype(np.float64)); eff *= 10 ** ((lv - 24 - le) / 20)
mix = v + eff; mix[-int(0.8 * SR):] *= np.linspace(1, 0, int(0.8 * SR))
import tempfile
for _ in range(3):  # gain to -14 LUFS, then a gentle limiter on the few peaks, measured again
    lm = meter.integrated_loudness(mix.astype(np.float64)); mix = mix * 10 ** ((-14 - lm) / 20)
    with tempfile.TemporaryDirectory() as td:
        sf.write(f"{td}/a.wav", mix.astype(np.float32), SR, subtype="FLOAT")
        mix = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{td}/a.wav", "-af", "alimiter=limit=0.89:attack=3:release=60:level=disabled", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, dtype=np.float32).copy()
sf.write(f"{D}/out/ann-mix.wav", np.stack([mix, mix], 1), SR)
print("voice", round(lv, 1), "fx", round(meter.integrated_loudness(eff.astype(np.float64)), 1), "mix", round(meter.integrated_loudness(mix.astype(np.float64)), 2), "len", round(END, 2))
