"""Sound mix for the whole episode (owner's rules): narrator (voice C) + real CC0 Freesound effects, no music.
Effects duck about 14 dB under the voice while it speaks and sit about 24 LU under the voice overall; final -14 LUFS (stereo).
All cue times are OLD-take seconds (like the shots) and are mapped onto voice C sentence by sentence, as in timeline.ts.
usage: python3 -I mix_ep.py <project_dir> [a1 b1 a2 b2 ...]   writes out/ep-mix.wav (whole episode), or out/preview-mix.wav
       for the listed OLD-time segments joined (each segment normalised together to -14 LUFS)."""
import json, os, subprocess, sys
import numpy as np, pyloudnorm as pyln, soundfile as sf
D = sys.argv[1]; SR = 48000
O = json.load(open(f"{D}/voice/ep1.wav.sents.json")); NW = json.load(open(f"{D}/voice/ep1c.wav.sents.json"))
ko, kn = [0.0], [0.0]
for a, b in zip(O, NW): ko += [a["start"], a["end"]]; kn += [b["start"], b["end"]]
def M(x):
    for i in range(1, len(ko)):
        if x <= ko[i]: k = (x - ko[i - 1]) / max(1e-6, ko[i] - ko[i - 1]); return kn[i - 1] + k * (kn[i] - kn[i - 1])
    return kn[-1] + x - ko[-1]
def load(path, ss=None, t=None):
    cmd = ["ffmpeg", "-v", "error"] + (["-ss", str(ss)] if ss is not None else []) + (["-t", str(t)] if t is not None else []) + ["-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"]
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, dtype=np.float32).copy()
voice = load(f"{D}/public/ep1c.wav"); END = M(768.0); N = int(END * SR); v = np.zeros(N, np.float32); v[: min(N, len(voice))] = voice[:N]
fx = np.zeros(N, np.float32); CACHE = {}
X = lambda name: f"{D}/public/sfx/{[f for f in os.listdir(f'{D}/public/sfx') if f.startswith(name)][0]}"
def add(a, at_new, gain_db):
    i = int(at_new * SR); j = min(N, i + len(a))
    if 0 <= i < N: fx[i:j] += a[: j - i] * 10 ** (gain_db / 20)
def put(name, at, gain_db=0.0, length=None, fade=0.3, start=0.0, loop=False):
    if name not in CACHE: CACHE[name] = load(X(name))
    a = CACHE[name][int(start * SR):].copy()
    if length:
        n = int((M(at + length) - M(at)) * SR)
        if loop and len(a) < n: a = np.tile(a, n // len(a) + 1)
        a = a[:n]
    f = min(int(fade * SR), len(a) // 2)
    if f: a[:f] *= np.linspace(0, 1, f); a[-f:] *= np.linspace(1, 0, f)
    add(a, M(at), gain_db)
def span(name, a, b, gain_db=0.0, fade=0.4, start=0.0): put(name, a, gain_db, length=b - a, fade=fade, start=start, loop=True)
def beep(at, gain_db=-14, f0=1050, dur=0.11):   # a heart-monitor beep is a plain tone in real life too
    t = np.arange(int(dur * SR)) / SR; a = np.sin(2 * np.pi * f0 * t) * np.minimum(1, (dur - t) / 0.03) * np.minimum(1, t / 0.004); add(a.astype(np.float32), M(at), gain_db)
def flat(a0, a1, gain_db=-20, f0=1050):
    t = np.arange(int((M(a1) - M(a0)) * SR)) / SR; a = np.sin(2 * np.pi * f0 * t) * np.minimum(1, t / 0.05) * np.minimum(1, (t[-1] - t) / 0.2); add(a.astype(np.float32), M(a0), gain_db)
WHOOSH, CLICK, BLIP, KICK, PLATE = "422495", "220180", "220190", "495788", "784155"
def wipes(ts):
    for w in ts: put(WHOOSH, w - 0.12, -4)
def stamp(at, g=-4): put(KICK, at, g, fade=0.02); put(PLATE, at + 0.01, g - 4, fade=0.005)
def survival_file(a):   # the file slides in, three numbers count up, SURVIVED stamps down
    put(WHOOSH, a - 0.05, -6); put("494789", a + 0.25, -12)
    for i in range(3):
        for k in range(6): put(CLICK, a + 0.5 + i * 0.45 + k * 0.16, -22, fade=0.005)
    stamp(a + 2.2, -3)

# ================= THE HOOK =================
put(WHOOSH, 0.0, -2); put(KICK, 0.06, -6, fade=0.02)                      # the headline slams in
span("502671", 0.0, 7.2, -4, fade=0.6); put(WHOOSH, 2.38, -2)             # falling, wind rush
span("493076", 7.2, 12.8, -6); put("836009", 8.2, -6); put("700705", 10.5, -12)
span("277672", 12.8, 15.4, -6); put("666549", 12.9, -4, fade=0.02)        # under the ice
flat(15.4, 16.04, -20); beep(15.4 + 1.07 / 1.2, -12); put("787636", 16.4, -6)   # flat line, then the heart starts again
span("726317", 17.6, 22.8, -2, fade=0.3)                                  # Everest storm
put("675993", 22.8, 0, fade=0.02); put("675993", 25.7, 0, fade=0.02)      # the two bombs
span("750906", 26.5, 29.4, -12)
put("410359", 31.6, -6, fade=0.005); put(KICK, 31.7, -14, fade=0.02)       # spotlights on the seven
for i in range(7): put(CLICK, 34.7 + 0.5 + i * 0.25, -10, fade=0.005)      # countdown tiles flip in
put(BLIP, 38.9, -6, fade=0.005); put(KICK, 38.92, -14, fade=0.02)         # the cursor clicks number one
put(BLIP, 42.8, -8, fade=0.005); put(BLIP, 43.8, -8, fade=0.005); stamp(45.0)   # both boxes ticked, the stamp
for k in range(8): put(CLICK, 46.1 + k * 0.16, -22, fade=0.005)
wipes([7.2, 17.6, 29.4, 41.8])

# ================= #7 MAURO, SAHARA =================
put(WHOOSH, 49.45, -2); put(KICK, 49.65, -8, fade=0.02); span("726317", 49.4, 53.8, -10)
span("726317", 53.8, 71.9, -16); put(BLIP, 63.2, -10, fade=0.005)         # the race map pin
put("675993", 72.0, -6); span("726317", 71.9, 84.0, 0, fade=0.3); span("82270", 75.6, 84.0, -6)   # the sandstorm
span("726317", 84.0, 88.5, -10, fade=0.6); span("726317", 88.5, 103.5, -18, fade=0.6)
put("787636", 92.9, -10); put("787636", 93.9, -12)                        # completely alone
span("750906", 103.5, 112.0, -8); put("494789", 106.6, -6); put("494789", 107.4, -8)   # the shrine, bats
span("502671", 112.0, 117.4, -10, fade=0.8)                               # the search plane passes
span("726317", 117.4, 136.3, -18); put(BLIP, 131.0, -10, fade=0.005)      # nomads, police, the Algeria map
span("726317", 136.3, 143.0, -16)
wipes([62.6, 71.9, 88.5, 103.5, 129.9, 136.3]); survival_file(138.6)

# ================= #6 POON LIM, ATLANTIC =================
put(WHOOSH, 143.05, -2); put(KICK, 143.25, -8, fade=0.02); span("271097", 143.0, 147.0, -12)
span("271097", 147.0, 155.6, -8); put(BLIP, 156.5, -10, fade=0.005)
span("271097", 160.2, 166.3, -12); span("82270", 160.2, 166.3, -18)
put("675993", 166.55, 0, fade=0.02); put(KICK, 166.6, -6, fade=0.02)    # the torpedo
put("718503", 168.9, -2, fade=0.02); span("493076", 168.7, 171.0, -6)
span("792231", 171.0, 193.1, -10); put(PLATE, 188.2, -14, fade=0.005); put("666549", 191.0, -10)   # the bent nail, a fish
span("671409", 193.1, 196.7, -4, fade=0.3); span("792231", 196.7, 217.4, -10)
put("507471", 202.0, -6, fade=0.5)                                       # a ship passes by
span("271097", 217.4, 231.2, -14)
for k in range(14): put(CLICK, 217.9 + k * 0.17, -20, fade=0.005)
wipes([155.6, 171.0, 186.5, 201.4]); survival_file(221.7)

# ================= #5 BECK WEATHERS, EVEREST =================
put(WHOOSH, 231.25, -2); put(KICK, 231.45, -8, fade=0.02)
span("726317", 231.2, 246.7, -8); put(BLIP, 245.0, -10, fade=0.005)
span("726317", 246.7, 257.7, -12); span("726317", 257.7, 265.3, 0, fade=0.3); span("82270", 257.7, 265.3, -4)   # the storm
span("726317", 265.3, 272.1, -14); put("445244", 272.5, -4); put("445244", 274.1, -6)   # the phone call home
put("787636", 277.2, -6); put("787636", 278.3, -6); span("726317", 276.8, 297.4, -16); put("494789", 286.2, -10)
span("502671", 297.4, 306.4, -8, fade=0.8)                               # the helicopter climbs into thin air
wipes([244.3, 257.7, 272.1, 290.5, 306.4]); survival_file(310.2)

# ================= #4 JULIANE KOEPCKE, AMAZON =================
put(WHOOSH, 314.65, -2); put(KICK, 314.85, -8, fade=0.02)
span("502671", 319.2, 325.1, -14, fade=0.6); put(BLIP, 326.0, -10, fade=0.005)
span("502671", 334.8, 343.3, -6); span("671409", 334.8, 343.3, -8); put("675993", 336.0, -2); put("675993", 340.2, 0)   # the storm, lightning
span("502671", 343.3, 353.0, -2, fade=0.2, start=4); span("726317", 343.3, 353.0, -6); put(KICK, 352.8, -4, fade=0.02)   # the fall
span("671409", 353.0, 377.2, -20); span("493076", 353.0, 377.2, -16)
put(WHOOSH, 377.2, -8)
for k, x in enumerate([377.6, 378.5, 379.4]): put(BLIP, x, -8, fade=0.005)   # streams -> river -> people
span("493076", 382.0, 408.3, -6); span("671409", 382.0, 408.3, -20); put("234782", 401.5, -12)
span("271097", 408.3, 417.5, -14)
for k in range(30): put(CLICK, 417.8 + k * 0.053, -24, fade=0.003)
put(BLIP, 419.7, -6, fade=0.005); put(KICK, 419.72, -14, fade=0.02)       # the one seat that lit up
wipes([325.1, 343.3, 362.8, 393.7, 417.5]); survival_file(426.4)

# ================= #3 ANNA BAGENHOLM, NORWAY =================
put(WHOOSH, 431.05, -2); put(KICK, 431.25, -8, fade=0.02)
span("726317", 435.6, 452.1, -12); put("494789", 440.7, -6); put(KICK, 441.4, -12, fade=0.02); put(BLIP, 444.2, -10, fade=0.005)
put("666549", 452.4, 0, fade=0.02); put("718503", 452.6, -2, fade=0.02)    # through the ice
span("493076", 452.6, 466.4, -4); put("621370", 460.0, -8)
span("277672", 466.4, 475.1, -4); put("836009", 467.5, -6); put("836009", 471.0, -8)
beep(475.1 + 0.07 / 1.2, -12); beep(475.1 + 1.07 / 1.2, -12)                           # the monitor: a beat, then flat
flat(475.1 + 1.1, 477.3, -18)
span("726317", 477.3, 485.4, -14); put("683806", 478.0, -10, length=4)
for k in range(18): put(CLICK, 486.1 + k * 0.18, -22, fade=0.005)            # 37 down to 13.7
span("502671", 497.2, 501.8, -8, fade=0.6); put("787636", 502.2, -10); put("787636", 503.3, -10)
span("683806", 504.8, 512.5, -16, fade=0.6)                               # the warming machine hums
for x in [513.0, 513.6]: put(BLIP, x, -12, fade=0.005)
flat(517.6, 517.6 + 1.48, -20)
for n in range(3): beep(517.6 + 1.48 + (n + 0.07) / 1.2, -12)   # her heart beats again
put("787636", 521.6, -12)
wipes([443.3, 466.4, 485.4, 508.0, 521.3]); survival_file(526.6)

# ================= #2 HARRISON OKENE =================
# ---- title: down through the water
span("493076", 531.0, 535.95, -4, fade=0.5)
put("422495", 531.25, -2); put("495788", 531.3, -12, fade=0.02)            # the "#2" lands
for k in range(6): put("220180", 532.9 + k * 0.23, -16, fade=0.005)         # title words tick in
put("836009", 533.5, -8)
# ---- night at sea, then the toilet
span("82270", 535.9, 537.5, -4); span("671409", 535.9, 542.6, -10, fade=0.6); put("507471", 535.95, -12, fade=0.5)
put("700705", 539.4, -10); put("700705", 541.0, -6)                         # the hull creaks
put("675993", 542.45, 0, fade=0.03); put("483191", 542.5, -2, fade=0.02)    # the room turns over
put("718503", 542.9, 0, fade=0.02); span("493076", 543.0, 545.1, -2, fade=0.2, start=6)   # water rushes in
put("787636", 543.4, -8)
# ---- May 2013: calm morning, the galley, the tug, the map
for w in [545.1, 551.6, 570.4, 589.6, 629.3]: put("422495", w - 0.12, -4)   # ink-blot transitions
span("271097", 545.1, 547.35, -6); span("271097", 549.9, 551.65, -6, start=3)
put("784155", 548.1, -14, fade=0.01); put("784155", 549.2, -16, fade=0.01)  # pots in the galley
put("220190", 553.25, -10, fade=0.01)                                       # the pin drops on the coast
# ---- the storm: it rolls over
span("82270", 554.1, 557.9, 0, fade=0.3, start=8); span("671409", 554.1, 557.9, -6)
put("675993", 554.25, -2, fade=0.05); put("700705", 554.8, -2); put("700705", 556.0, -4)
put("666549", 556.9, 0, fade=0.02); put("718503", 557.1, -2, fade=0.02)
# ---- sinking to the seabed
span("277672", 557.9, 562.0, -2, fade=0.3); put("836009", 558.2, -6); put("559469", 558.8, -12, length=2.2)
put("495788", 561.0, -4, fade=0.02)                                         # hits the sand
for k in range(13): put("220180", 558.3 + k * 0.2, -20, fade=0.005)          # depth counter
# ---- dark, water rising; feeling the walls
span("493076", 562.0, 570.5, -8, fade=0.6, start=12); span("750906", 562.0, 589.6, -6, fade=0.8)
put("787636", 563.2, -8); put("787636", 565.2, -8)
put("784155", 568.4, -18, fade=0.01)                                        # hand on the steel
# ---- the cutaway: the route to the air pocket
put("653896", 571.0, -10); put("836009", 573.5, -8); put("220190", 573.7, -10, fade=0.01)
# ---- inside the air pocket
span("493076", 575.4, 589.6, -12, fade=0.8, start=20)
put("517676", 578.5, -6)                                                    # teeth chattering
put("851730", 580.15, -3)                                                   # stomach
put("187332", 582.55, 0)                                                    # the fizzy drink
for k in range(14): put("220180", 584.6 + k * 0.19, -20, fade=0.005)         # the hours tick by
put("787636", 587.5, -6); put("787636", 588.6, -4)                          # heartbeat as the air thins
# ---- the surface, the crew, the divers
span("271097", 589.6, 595.4, -6, start=1); put("507471", 590.0, -10, fade=0.5); span("726317", 589.6, 595.4, -14)
put("495788", 593.1, -14, fade=0.02)
span("271097", 595.4, 601.9, -6, start=4); put("683806", 595.8, -16, length=3.5)
put("718503", 599.35, -2, fade=0.02); put("666549", 599.4, -4, fade=0.02)  # the diver rolls in
# ---- the twist, the search, the hand
put("495788", 601.9, -2, fade=0.02); put("422495", 601.82, 0)
span("277672", 603.5, 610.8, -6, fade=0.4); put("410359", 603.6, -6, fade=0.005)
put("836009", 604.6, -8); put("836009", 606.8, -10)
for k, tt in enumerate([606.2, 607.0, 607.7, 608.3, 608.8, 609.3, 609.75, 610.15]): put("787636", tt, -10 + k, length=0.9, fade=0.05)   # heart speeds up
put("422495", 608.7, -4)                                                     # the hand reaches out
put("784155", 610.24, 0, fade=0.005); put("495788", 610.25, -2, fade=0.02); put("836009", 610.3, -6)   # it grabs him
# ---- alive; why he can't swim up
span("277672", 610.8, 614.8, -10, fade=0.5); put("836009", 612.9, -10)
put("422495", 616.6, -2); put("784155", 617.65, -2, fade=0.005); put("495788", 617.66, -8, fade=0.02)
# ---- the sealed chamber and two and a half days on deck
span("271097", 619.9, 629.3, -8, start=2); put("683806", 620.0, -8, length=3.0)
put("234782", 623.4, -8); put("668375", 626.0, -18, length=2.5, fade=0.5)
for k in range(5): put("220180", 623.9 + k * 0.17, -20, fade=0.005)
# ---- twelve men, one came home
put("495788", 632.75, -10, fade=0.02); put("787636", 633.7, -10); put("787636", 635.0, -14)

survival_file(630.6)

# ================= #1 TSUTOMU YAMAGUCHI =================
put(WHOOSH, 635.25, -2); put(KICK, 635.45, -8, fade=0.02)
span("726317", 640.1, 657.8, -22); put(BLIP, 646.6, -10, fade=0.005); put("502671", 652.0, -18, length=5, fade=1.5)   # a plane overhead
put("675993", 657.95, 2, fade=0.01); put(KICK, 658.0, -2, fade=0.02); span("750906", 658.2, 667.2, -8)   # the flash
put("675993", 659.6, -6); put("718503", 663.6, -6); put(KICK, 663.65, -6, fade=0.02)
span("750906", 667.2, 669.9, -12)
span("559469", 669.9, 674.2, -8, fade=0.4); put("234782", 670.2, -10)      # the train home
put(BLIP, 675.0, -10, fade=0.005); span("726317", 677.1, 688.5, -24)
put("675993", 688.55, 2, fade=0.01); put(KICK, 688.6, -2, fade=0.02); put("675993", 691.3, -6)   # the second flash
put(WHOOSH, 694.7, -6); put(BLIP, 694.9, -8, fade=0.005); put(BLIP, 695.6, -8, fade=0.005)
put("494789", 698.4, -10)
put(BLIP, 704.4, -8, fade=0.005); put(BLIP, 705.4, -8, fade=0.005); stamp(706.6)
for k in range(8): put(CLICK, 707.7 + k * 0.16, -22, fade=0.005)
wipes([645.7, 667.2, 677.1, 694.7, 703.4]); survival_file(713.6)

# ================= THE CLOSE =================
for x in [0.1, 2.05, 4.35, 6.9, 9.15, 11.4, 13.3]:
    put(WHOOSH, 718.1 + x - 0.1, -10); put(PLATE, 718.1 + x + 0.3, -16, fade=0.005); put(BLIP, 718.1 + x + 0.32, -14, fade=0.005)
put(WHOOSH, 734.2, -2); put("607209", 735.4, -12)                         # pull back; the red string pulls tight
for x in [737.4, 738.4, 739.3, 740.3]: stamp(x, -6)                       # WALKING / FISHING / BREATHING / GETTING UP
wipes([743.1]); span("750906", 743.1, 754.6, -8); span("493076", 743.1, 754.6, -14)
put("787636", 745.0, -8); put("787636", 746.2, -8); put(PLATE, 751.0, -4, fade=0.005)
for i in range(7): put(CLICK, 754.6 + 0.5 + i * 0.12, -14, fade=0.005)
put(BLIP, 756.9, -6, fade=0.005)                                          # the poll: the cursor picks one
put(WHOOSH, 759.1, -4); put(KICK, 759.25, -6, fade=0.02); put(WHOOSH, 759.7, -10)   # end card: logo lands, name wipes in
put(BLIP, 760.4, -8, fade=0.005); put(CLICK, 762.0, -4, fade=0.005); put(BLIP, 762.02, -6, fade=0.005); put(WHOOSH, 762.8, -10)

# ---- duck under the voice, set the level, sum
def avg(x, w):
    c = np.concatenate([[0.0], np.cumsum(x, dtype=np.float64)]); h = w // 2
    i = np.clip(np.arange(len(x)) + h, 0, len(x)); j = np.clip(np.arange(len(x)) - h, 0, len(x)); return ((c[i] - c[j]) / w).astype(np.float32)
env = np.sqrt(np.maximum(avg(v ** 2, int(0.05 * SR)), 0))
talk = avg((env > 10 ** (-40 / 20)).astype(np.float32), int(0.25 * SR))
fx *= 10 ** (-14 * np.clip(talk * 1.5, 0, 1) / 20)
segs = [float(x) for x in sys.argv[2:]] or [0.0, 768.0]
cut = lambda x: np.concatenate([x[int(M(a) * SR): int(M(b) * SR)] for a, b in zip(segs[::2], segs[1::2])])
v, fx = cut(v), cut(fx)
meter = pyln.Meter(SR); lv = meter.integrated_loudness(v); lf = meter.integrated_loudness(fx); fx *= 10 ** (((lv - 24) - lf) / 20)
mix = v + fx; tail = int(1.2 * SR); mix[-tail:] *= np.linspace(1, 0, tail)
mix *= 10 ** ((-14 - meter.integrated_loudness(mix)) / 20)
lim = 10 ** (-1.6 / 20)
if np.max(np.abs(mix)) > lim: mix = np.tanh(mix / lim * 0.9) * lim / np.tanh(0.9)
st = np.stack([mix, mix], 1); st *= 10 ** ((-14 - meter.integrated_loudness(st)) / 20)
name = "ep" if len(sys.argv) <= 2 else "preview"
os.makedirs(f"{D}/out", exist_ok=True); sf.write(f"{D}/out/{name}-mix.wav", st, SR, subtype="PCM_24"); sf.write(f"{D}/out/{name}-fx-only.wav", np.stack([fx, fx], 1), SR, subtype="PCM_24")
print(f"voice {lv:.1f} LUFS, effects {meter.integrated_loudness(fx):.1f} LUFS, mix {meter.integrated_loudness(st):.2f} LUFS, peak {20*np.log10(np.max(np.abs(st))):.2f} dBFS, {len(mix)/SR:.1f}s")
