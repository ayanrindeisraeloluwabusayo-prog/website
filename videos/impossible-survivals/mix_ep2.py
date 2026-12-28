"""Sound for Scary Curiosity episode 2: voice C + real CC0 Freesound effects, no music (owner's rules).
Scene sounds (wind, rain, engines, a hospital hum) last as long as their scene; single effects sit on the moments you see.
Effects duck about 14 dB under the voice while it speaks and sit about 24 LU under it overall; final -14 LUFS.
usage: python3 -I mix_ep2.py <project_dir>  -> out/ep2/mix.wav"""
import json, os, subprocess, sys, tempfile
import numpy as np, pyloudnorm as pyln, soundfile as sf
D = sys.argv[1]; SR = 48000; LEAD = 0.8
SN = json.load(open(f"{D}/src/ep2/ep2.sents.json"))
def S(i, off=0.0): return SN[min(i, len(SN) - 1)]["start"] + LEAD + off
def E(i, off=0.0): return SN[min(i, len(SN) - 1)]["end"] + LEAD + off
TOTAL = E(len(SN) - 1) + 7.5; N = int(TOTAL * SR)
_cache = {}
def load(path, rate=1.0):
    k = (path, rate)
    if k not in _cache:
        af = [] if rate == 1.0 else ["-af", f"asetrate={int(SR*rate)},aresample={SR}"]
        _cache[k] = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR)] + af + ["-f", "f32le", "-"], capture_output=True, check=True).stdout, dtype=np.float32).copy()
    return _cache[k]
def X(name):
    for d in ("public/sfx3", "public/sfx2", "public/sfx"):
        for f in sorted(os.listdir(f"{D}/{d}")):
            if f.startswith(name): return f"{D}/{d}/{f}"
    raise SystemExit("missing sound " + name)
v = np.zeros(N, np.float32); vo = load(f"{D}/public/ep2-voice.wav"); i0 = int(LEAD * SR); v[i0:i0 + len(vo)] = vo[: N - i0]
fx = np.zeros(N, np.float32); amb = np.zeros(N, np.float32)
def put(name, at, g=0.0, length=None, fade=0.05, rate=1.0, buf=None, start=0.0):
    a = load(X(name), rate)[int(start * SR):]
    if length:
        n = int(length * SR)
        if len(a) < n: a = np.tile(a, n // max(1, len(a)) + 1)
        a = a[:n].copy()
    else: a = a.copy()
    f = min(int(fade * SR), len(a) // 2)
    if f: a[:f] *= np.linspace(0, 1, f); a[-f:] *= np.linspace(1, 0, f)
    b = fx if buf is None else buf; i = int(at * SR); j = min(N, i + len(a))
    if 0 <= i < N: b[i:j] += a[: j - i] * 10 ** (g / 20)
def bed(name, a, b, g, rate=1.0): put(name, a - 0.15, g, length=b - a + 0.3, fade=0.4, rate=rate, buf=amb)
# sounds (Freesound ids, CC0)
WHOOSH, CLICK, BLIP, KICK, PLATE, POP, CLOCK, WIND, BIRDS = "422495", "220180", "220190", "495788", "784155", "541993", "417593", "726317", "434024"
FIRE, HIT, RUBBLE, WOOD, STONE, THUD, GRAIN, SLOWW, POWER, TICK, THUNDER = "522705", "434874", "691985", "403646", "105281", "529396", "556974", "742903", "683185", "94133", "795410"
CLAP, STREAM, RUSTLE, HEART = "675993", "493076", "494789", "787636"
CRACK, RAIN, STORM, GALE, JETBY, JETPASS, SMALLX, CHUTE, GLASS1, GLASS2, BOOM, BOOM2, BIGX, XPL = "693877", "671409", "237732", "376535", "805168", "623015", "556367", "620310", "371094", "536763", "732089", "350602", "674899", "434426"
PROP, CRACKLE, BRANCH, TWIGS, SNOWHIT, SNOWSTEP, CROWD, CABIN, CART, MONITOR, HUM, STATION, GUNS, FOREST, TRUCK, FLAG, ICE, CREAK, OWL, LOUD, THRUST, WARE = "437863", "549208", "164472", "683793", "167080", "422630", "405308", "806562", "423703", "410379", "383485", "451720", "161968", "723913", "535043", "870602", "665085", "700705", "763652", "109741", "584182", "591664"
def card(t): put(WHOOSH, t - 0.05, -8); put(KICK, t + 0.3, -12)
def stamp(t): put(KICK, t, -4, fade=0.005); put(PLATE, t + 0.01, -10, fade=0.005)
def strike(t, g=0): put(CLAP, t, g - 2, fade=0.005); put(CRACK, t + 0.05, g - 4, fade=0.01)

# ---------------- the cold open (0-8)
bed(GALE, 0, S(1), -10); put(CRACK, S(0, 2.0), -14)
bed(RAIN, S(1), S(2), -12); strike(S(1, 1.1), -4)
bed(STATION, S(2), S(3), -18); put(GLASS1, S(2, 2.4), -2, fade=0.005); put(GLASS2, S(2, 2.45), -4, fade=0.005); put(THUD, S(2, 2.85), -4, fade=0.005)
bed(CLOCK, S(3), S(4), -16); put(RUBBLE, S(3, 2.3), -2, fade=0.005); put(WOOD, S(3, 2.34), -6, fade=0.005); put(STONE, S(3, 2.6), -4, fade=0.005)
put(BIGX, S(4, 0.3), -2, fade=0.01); bed(GALE, S(4, 0.6), S(5), -12); put(CREAK, S(4, 3.0), -10)
bed(STORM, S(5), S(6), -10); strike(S(5, 0.3), -4); strike(S(5, 1.4), -6)
bed(WIND, S(6), S(7), -18); bed(BIRDS, S(6), S(7), -20)
for k in range(3): put(KICK, S(7, 0.3 + k * 0.45), -12)
put(WHOOSH, S(7, 0.05), -8); put(BLIP, S(8, 0.2), -12); stamp(S(8, 2.05))

# ---------------- #7 Ann Hodges (9-26)
card(S(9, -0.1)); bed(BIRDS, S(9), S(11), -18); bed(WIND, S(9), S(11), -22)
bed(CLOCK, S(11), S(16, 0.4), -16)
hit = S(16, 0.4 + 2.35); put(FIRE, hit - 1.7, -2, fade=0.02); put(HIT, hit - 0.45, -6, fade=0.01); put(RUBBLE, hit, 0, fade=0.005); put(WOOD, hit + 0.04, -4, fade=0.005); put(THUNDER, hit + 0.1, -10)
r2 = S(16, 0.4 + 2.75); put(RUBBLE, r2 + 0.05, -4, fade=0.005); put(GRAIN, r2 + 0.1, -8, length=2.2, fade=0.3); put(STONE, r2 + 0.37, -3, fade=0.005); put(THUD, r2 + 0.75, -4, fade=0.005)
put(POWER, S(17, -0.1), -14); put(SLOWW, S(18, -0.05), -6, rate=0.6); put(RUSTLE, S(19, 0.7), -10)
bed(BIRDS, S(20), S(24), -18); bed(CROWD, S(21), S(24), -16); bed(CROWD, S(24), S(26), -22); bed(CLOCK, S(26), S(27), -20)

# ---------------- #6 Roy Sullivan (27-45)
card(S(27, -0.1)); bed(FOREST, S(27), S(35), -18); bed(WIND, S(27), S(35), -20)
strike(S(28, 0.4)); strike(S(32, 1.6)); put(THUNDER, S(30, 0.5), -16)
for t in (S(35, 0.1), S(35, 0.5), S(36, 0.1)): stamp(t)
bed(TRUCK, S(37), S(38), -16); strike(S(37, 0.45))
bed(BIRDS, S(38), S(39), -18); strike(S(38, 0.4))
bed(STREAM, S(39), S(40), -14); strike(S(39, 0.45)); put(THUD, S(39, 0.7), -10)
bed(CRACKLE, S(40, 0.35), S(41), -8); strike(S(40, 0.35))
bed(TRUCK, S(41), S(42), -16)
for k in range(7): put(PLATE, S(42, 0.1 + k * 0.25), -12, fade=0.005); put(BLIP, S(42, 0.1 + k * 0.25), -14)
put(BLIP, S(44, 0.3), -12); put(TICK, S(44, 1.0), -14); put(BLIP, S(45, 0.4), -12); stamp(S(45, 2.05))

# ---------------- #5 Ewa Wiśnierska (46-70)
card(S(46, -0.1)); bed(GALE, S(46), S(58), -12); bed(FLAG, S(46), S(58), -16)
put(THUNDER, S(49, 1.0), -10); put(THUNDER, S(53, 0.8), -8); put(CRACK, S(55, 0.5), -10)
put(WHOOSH, S(58, 0.0), -8); [put(TICK, S(58, 0.4 + k * 0.12), -18) for k in range(14)]
bed(GALE, S(60), S(67), -10); put(ICE, S(60, 0.5), -6); put(ICE, S(61, 1.0), -8)
bed(GRAIN, S(61), S(64), -12); bed(GRAIN, S(64), S(65), -16)
for t in (S(62, 0.2), S(62, 0.9), S(62, 1.6), S(64, 0.6), S(64, 2.4), S(64, 4.2)): strike(t, -4)
bed(HEART, S(63), S(65), -14)
bed(WIND, S(67), S(70), -18); bed(BIRDS, S(67), S(70), -18); put(BLIP, S(68, 0.3), -12); put(POP, S(68, 1.5), -12)

# ---------------- #4 William Rankin (71-96)
card(S(71, -0.1)); put(JETBY, S(71, 0.6), -8); bed(GALE, S(71), S(74), -20)
put(JETPASS, S(73, 0.0), -6); bed(GALE, S(74), S(76), -16); put(THRUST, S(74, 0.5), -4, rate=0.5); put(CREAK, S(75, 0.2), -10)
bed(GALE, S(76), S(78), -14); put(CREAK, S(77, 0.3), -8)
put(LOUD, S(78, 0.75), -2, fade=0.005); put(XPL, S(78, 0.78), -4, fade=0.005); put(FIRE, S(78, 0.8), -6)
bed(WARE, S(79), S(84, 0.5), -8)
put(CHUTE, S(84, 0.5), -2); bed(RAIN, S(84), S(89), -10); bed(GALE, S(84), S(89), -16)
for t in (S(86, 0.3), S(86, 1.5), S(88, 1.1)): strike(t, -2)
put(THUNDER, S(85, 0.5), -10); put(THUNDER, S(87, 0.3), -10); bed(GRAIN, S(88), S(89), -12)
bed(CLOCK, S(89), S(92), -16)
put(BRANCH, S(92, 0.5), -4, fade=0.005); put(TWIGS, S(92, 0.8), -4); put(BRANCH, S(92, 1.2), -6, fade=0.005)
bed(FOREST, S(93), S(96), -18); put(RUSTLE, S(93, 0.5), -10); put(THUD, S(94, 0.2), -12)
put(WHOOSH, S(96, 0.1), -10)

# ---------------- #3 Nicholas Alkemade (97-119)
card(S(97, -0.1)); bed(PROP, S(97), S(108), -10)
bed(CRACKLE, S(99), S(103), -8); put(FIRE, S(100, 0.1), -10)
put(GUNS, S(103, 0.4), -6); put(GUNS, S(103, 1.0), -8); put(BOOM, S(103, 1.6), -4); bed(CRACKLE, S(104), S(107), -6)
put(GALE, S(107, 0.3), -4, length=1.5); put(WHOOSH, S(108), -8); [put(TICK, S(108, 0.4 + k * 0.12), -18) for k in range(14)]
bed(WARE, S(110), S(111), -8)
land = S(111) + 0.7 * (S(112) - S(111)); put(BRANCH, land - 0.5, -4, fade=0.005); put(TWIGS, land - 0.3, -4); put(SNOWHIT, land, 0, fade=0.005); put(THUD, land + 0.02, -6, fade=0.005)
bed(WIND, S(112), S(113), -16); put(OWL, S(112, 2.8), -14)
bed(CLOCK, S(113), S(116), -16); bed(WIND, S(116), S(120), -16); put(SNOWSTEP, S(116, 0.2), -10)

# ---------------- #2 Alan Magee (120-137)
card(S(120, -0.1)); bed(PROP, S(120), S(125, 0.3), -10)
for k, t in enumerate([S(120, 0.8), S(121, 0.4), S(122, 1.2), S(123, 0.6), S(124, 1.0), S(124, 3.5)]): put(BOOM if k % 2 else BOOM2, t, -10 - (k % 3) * 2)
put(XPL, S(125, 0.3), -2, fade=0.005); put(CREAK, S(125, 1.0), -8); bed(GALE, S(125, 0.4), S(130), -10)
put(WHOOSH, S(129), -8); [put(TICK, S(129, 0.4 + k * 0.1), -18) for k in range(14)]
put(GLASS1, S(130, 1.2), -1, fade=0.005); put(GLASS2, S(130, 1.25), -3, fade=0.005); put(THUD, S(130, 1.62), -3, fade=0.005); put(GRAIN, S(130, 1.3), -12, length=1.5, fade=0.3)
bed(STATION, S(131), S(133, 2.2), -18)
bed(HUM, S(133, 2.2), S(134), -16); bed(MONITOR, S(133, 2.2), S(134), -16)
put(GLASS2, S(134, 0.5), -14); bed(HUM, S(136), S(137), -18)
bed(BIRDS, S(137), S(138), -18); bed(CROWD, S(137), S(138), -24)

# ---------------- #1 Vesna Vulović (138-162)
card(S(138, -0.1)); bed(CABIN, S(138), S(141), -14); put(CART, S(138, 0.2), -14, length=2.6, fade=0.3)
bed(GALE, S(141), S(142), -18); bed(CABIN, S(142), S(143), -14); put(CART, S(142, 0.3), -16, length=2.0, fade=0.3)
put(BLIP, S(143, 0.3), -12); bed(GALE, S(144), S(145, 0.9), -18)
put(BIGX, S(145, 0.9), 0, fade=0.005); put(BOOM, S(145, 1.0), -6)
put(CREAK, S(146, 0.1), -6); bed(GALE, S(146), S(147), -10)
for k in range(6): put(TICK, S(147, 0.6 + k * 0.35), -16)
bed(GALE, S(148), S(149), -10); put(CREAK, S(148, 0.5), -6); put(CREAK, S(148, 2.2), -8, rate=0.8)
bed(WARE, S(149), S(149, 5.2), -8)
tl = S(149, 5.2 + 0.5); put(RUBBLE, tl, 0, fade=0.005); put(BIGX, tl, -10, rate=0.7, fade=0.005); put(SNOWHIT, tl + 0.05, -2, fade=0.005)
bed(WIND, S(149, 5.2), S(151), -16); put(SNOWSTEP, S(150, 0.1), -10, length=2.3, fade=0.2); put(RUSTLE, S(150, 2.6), -12)
bed(HUM, S(151), S(156), -18); bed(MONITOR, S(151), S(156), -16)
bed(CABIN, S(156), S(156, 2.5), -14); bed(HUM, S(156, 2.5), S(158), -18); bed(HEART, S(156, 2.5), S(157), -14)  # her last memory (the plane), then waking up
put(KICK, S(153, 0.0), -8); put(WHOOSH, S(153, -0.05), -8)
bed(HUM, S(158), S(159), -16)
put(BLIP, S(159, 0.4), -12); stamp(S(159, 2.05)); bed(WIND, S(161), S(163), -16); stamp(S(162, 0.1))

# ---------------- the close (163-175)
bed(WIND, S(163), S(164), -18); bed(BIRDS, S(163), S(164), -20)
put(RUBBLE, S(164, 0.3), -4, fade=0.005); put(STONE, S(164, 0.6), -6, fade=0.005)
strike(S(165, 0.35), -2); bed(GALE, S(166), S(167), -12)
bed(RAIN, S(167), S(168), -12); strike(S(167, 0.4), -4)
land2 = S(168) + 0.7 * (S(169) - S(168)); put(BRANCH, land2 - 0.4, -6, fade=0.005); put(SNOWHIT, land2, -2, fade=0.005)
put(GLASS1, S(169, 0.25), -3, fade=0.005); bed(WARE, S(170), S(171), -10)
bed(WIND, S(171), S(173), -18); bed(BIRDS, S(171), S(173), -18)
for k in range(7): put(POP, S(173, 0.25 + k * 0.08), -16)
put(CLICK, S(173, 3.9), -8); put(WHOOSH, S(173, 3.4), -12)
bed(WIND, S(175), TOTAL - 0.2, -22)
e = S(175, 0.2); put(WHOOSH, e + 0.2, -10); put(KICK, e + 0.5, -10); put(CLICK, e + 3.0, -6); put(POP, e + 3.1, -10)

# ---------------- mix: duck effects + scene sounds under the voice
def avg(x, w):  # moving average (fast: running sums)
    c = np.concatenate([[0.0], np.cumsum(x, dtype=np.float64)]); h = w // 2; i = np.arange(len(x)); lo = np.clip(i - h, 0, len(x)); hi = np.clip(i + w - h, 0, len(x)); return ((c[hi] - c[lo]) / w).astype(np.float32)
env = avg(np.abs(v), int(0.05 * SR))
speak = avg((env > 0.01).astype(np.float32), int(0.25 * SR))
duck = 10 ** (-14 * np.clip(speak, 0, 1) / 20)
meter = pyln.Meter(SR); lv = meter.integrated_loudness(v.astype(np.float64))
eff = (fx + amb) * duck; le = meter.integrated_loudness(eff.astype(np.float64)); eff *= 10 ** ((lv - 24 - le) / 20)
mix = v + eff; mix[-int(1.0 * SR):] *= np.linspace(1, 0, int(1.0 * SR))
for _ in range(3):
    lm = meter.integrated_loudness(mix.astype(np.float64)); mix = mix * 10 ** ((-14 - lm) / 20)
    with tempfile.TemporaryDirectory() as td:
        sf.write(f"{td}/a.wav", mix.astype(np.float32), SR, subtype="FLOAT")
        mix = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{td}/a.wav", "-af", "alimiter=limit=0.89:attack=3:release=60:level=disabled", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, dtype=np.float32).copy()
os.makedirs(f"{D}/out/ep2", exist_ok=True)
sf.write(f"{D}/out/ep2/mix.wav", np.stack([mix, mix], 1), SR)
sf.write(f"{D}/out/ep2/fx-only.wav", eff, SR)
print("voice", round(lv, 1), "fx", round(meter.integrated_loudness(eff.astype(np.float64)), 1), "mix", round(meter.integrated_loudness(mix.astype(np.float64)), 2), "len", round(TOTAL, 2))
