"""Sound mix for the Harrison Okene chapter preview (owner's rules): the narrator plus real CC0 Freesound effects, no music.
Effects duck about 14 dB under the voice while it speaks and sit about 24 LU under the voice overall; final -14 LUFS (stereo).
Times are seconds in the episode voice track; the preview runs START..END.
usage: python3 -I mix_okene.py <project_dir>   writes out/okene-mix.wav"""
import os, subprocess, sys
import numpy as np, pyloudnorm as pyln, soundfile as sf
D = sys.argv[1]; SR = 48000; START, END = 531.0, 637.0
N = int((END - START) * SR)
def load(path, ss=None, t=None):
    cmd = ["ffmpeg", "-v", "error"] + (["-ss", str(ss)] if ss is not None else []) + (["-t", str(t)] if t is not None else []) + ["-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"]
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, dtype=np.float32).copy()
voice = load(f"{D}/voice/ep1.wav", START, END - START); v = np.zeros(N, np.float32); v[: len(voice)] = voice[:N]
fx = np.zeros(N, np.float32)
X = lambda name: f"{D}/public/sfx/{[f for f in os.listdir(f'{D}/public/sfx') if f.startswith(name)][0]}"
def put(name, at, gain_db=0.0, length=None, fade=0.3, start=0.0, loop=False):
    a = load(X(name))[int(start * SR):]
    if length:
        n = int(length * SR)
        if loop and len(a) < n: a = np.tile(a, n // len(a) + 1)
        a = a[:n]
    f = min(int(fade * SR), len(a) // 2)
    if f: a[:f] *= np.linspace(0, 1, f); a[-f:] *= np.linspace(1, 0, f)
    i = int((at - START) * SR); j = min(N, i + len(a)); fx[i:j] += a[: j - i] * 10 ** (gain_db / 20)
def span(name, a, b, gain_db=0.0, fade=0.4, start=0.0): put(name, a, gain_db, length=b - a, fade=fade, start=start, loop=True)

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

# ---- duck under the voice, set the level, sum
def avg(x, w):  # moving average (fast, via a running sum)
    c = np.concatenate([[0.0], np.cumsum(x, dtype=np.float64)]); h = w // 2
    i = np.clip(np.arange(len(x)) + h, 0, len(x)); j = np.clip(np.arange(len(x)) - h, 0, len(x)); return ((c[i] - c[j]) / w).astype(np.float32)
env = np.sqrt(np.maximum(avg(v ** 2, int(0.05 * SR)), 0))
talk = avg((env > 10 ** (-40 / 20)).astype(np.float32), int(0.25 * SR))
fx *= 10 ** (-14 * np.clip(talk * 1.5, 0, 1) / 20)
meter = pyln.Meter(SR); lv = meter.integrated_loudness(v); lf = meter.integrated_loudness(fx); fx *= 10 ** (((lv - 24) - lf) / 20)
mix = v + fx; tail = int(1.2 * SR); mix[-tail:] *= np.linspace(1, 0, tail)
mix *= 10 ** ((-14 - meter.integrated_loudness(mix)) / 20)
lim = 10 ** (-1.6 / 20)
if np.max(np.abs(mix)) > lim: mix = np.tanh(mix / lim * 0.9) * lim / np.tanh(0.9)
st = np.stack([mix, mix], 1); st *= 10 ** ((-14 - meter.integrated_loudness(st)) / 20)
os.makedirs(f"{D}/out", exist_ok=True); sf.write(f"{D}/out/okene-mix.wav", st, SR, subtype="PCM_24")
fxo = np.stack([fx, fx], 1); sf.write(f"{D}/out/okene-fx-only.wav", fxo, SR, subtype="PCM_24")
print(f"voice {lv:.1f} LUFS, effects {meter.integrated_loudness(fx):.1f} LUFS, mix {meter.integrated_loudness(st):.2f} LUFS (stereo), peak {20*np.log10(np.max(np.abs(st))):.2f} dBFS")
