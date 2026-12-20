"""Sound for the preview: Voice E (cut at a sentence end) + real Freesound effects, no music.
Effects are ducked ~14 dB while the voice speaks and sit ~24 LU under the voice overall; the mix ends at -14 LUFS."""
import json, re, subprocess, sys
import numpy as np
SR = 48000; DUR = 65.2
def load(path, start=0.0, dur=None):
    cmd = ["ffmpeg", "-v", "error", "-ss", str(start), "-i", path] + (["-t", str(dur)] if dur else []) + ["-ac", "2", "-ar", str(SR), "-f", "f32le", "-"]
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, dtype=np.float32).reshape(-1, 2).copy()
def lufs(x):
    p = "/tmp/claude-0/s/485158825789/scratchpad/_m.wav"; save(p, x)
    out = subprocess.run(["ffmpeg", "-nostats", "-i", p, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", out)[-1])
def save(p, x):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", p], input=x.astype(np.float32).tobytes(), check=True)

N = int(DUR * SR)
voice = np.zeros((N, 2), np.float32)
v = load("../../what-if-backwards/voice/full/backwards-voice-E.mp3", 0, 63.95)
fo = int(0.25 * SR); v[-fo:] *= np.linspace(1, 0, fo)[:, None]
voice[:len(v)] = v

S = "public/sfx/"
# (file, at, src_offset, length, gain dB, fade in, fade out)
EV = [
    ("616530_120503_Rain_on_skylight_window_interior_.mp3", 0.0, 5.0, 36.2, 0, 0.3, 0.8),      # rain on the window, all bedroom
    ("248103_Night_Ambiance_44_1k_16_Bit_Depth_aif.mp3", 0.0, 0.0, 19.5, -8, 0.5, 2.0),        # night room tone
    ("790019_Foley_Object_Clock_Old_Tick_Sequence_Ste.mp3", 0.0, 0.0, 2.6, -2, 0.05, 0.4),     # the clock
    ("566448_break01_wav.mp3", 5.78, 0.6, 0.7, -10, 0.02, 0.3),                               # glass bits settle as we see the floor
    ("802600_Creaking_Floorboards_18.mp3", 7.3, 0.0, 0.74, -6, 0.01, 0.2),
    ("494789_Jacket_Cloth_Rustle_3.mp3", 9.1, 0.0, 0.96, -2, 0.01, 0.2),                      # bending down
    ("422495_Swinging_staff_whoosh_low_03_wav.mp3", 11.0, 0.0, 0.34, -4, 0.0, 0.1),            # zoom in
    ("glass_heal.mp3", 11.45, 0.0, 2.71, -1, 0.3, 0.05),                                       # glass un-shattering (reversed)
    ("glass_heal2.mp3", 13.6, 0.0, 1.32, -3, 0.2, 0.05),
    ("glass_heal.mp3", 14.9, 1.0, 1.71, -6, 0.3, 0.05),
    ("422495_Swinging_staff_whoosh_low_03_wav.mp3", 17.4, 0.0, 0.34, 0, 0.0, 0.1),             # whip pan
    ("422495_Swinging_staff_whoosh_low_03_wav.mp3", 18.25, 0.0, 0.34, -6, 0.0, 0.1),           # the phone flies
    ("634525_House_Phone_Pick_Up_and_Put_Down.mp3", 19.75, 1.15, 0.85, 0, 0.0, 0.2),           # lands softly
    ("802600_Creaking_Floorboards_18.mp3", 31.6, 0.0, 0.74, -4, 0.01, 0.2),
    ("494789_Jacket_Cloth_Rustle_3.mp3", 33.8, 0.0, 0.96, 0, 0.01, 0.2),                      # getting dressed
    ("471923_66_PuertaAbri_ndose2_wav.mp3", 35.0, 0.0, 0.78, -2, 0.01, 0.2),                  # the door
    ("422495_Swinging_staff_whoosh_low_03_wav.mp3", 35.6, 0.0, 0.34, -3, 0.0, 0.1),
    ("212197_120308_Manhattan59th01_wav.mp3", 35.8, 0.0, 19.99, -9, 0.8, 1.0),                 # the street, far traffic
    ("212197_120308_Manhattan59th01_wav.mp3", 55.7, 2.0, 9.5, -9, 1.0, 0.8),
    ("534960_Berlin_Sunday_Bells_and_Birds.mp3", 35.8, 20.0, 29.4, -14, 1.5, 1.0),             # dawn birds, very low
    ("273104_paving_04c_sandals_run_wav.mp3", 36.0, 0.0, 3.6, -10, 0.2, 0.6),                  # your steps arriving
    ("422495_Swinging_staff_whoosh_low_03_wav.mp3", 40.45, 0.0, 0.34, -4, 0.0, 0.1),
    ("422495_Swinging_staff_whoosh_low_03_wav.mp3", 54.6, 0.0, 0.34, 0, 0.0, 0.1),
    ("264309_Bus_Passing_aif.mp3", 55.4, 0.0, 6.0, -3, 1.5, 0.6),                             # the bus coming out of the fog
    ("523672_oulander_reversing_beep_isolated_wav.mp3", 56.9, 0.0, 4.2, -6, 0.1, 0.3),         # reversing beeps
    ("380320_bus_door.mp3", 59.6, 0.0, 2.2, 0, 0.0, 0.3),                                     # doors open before it stops
    ("422442_Jbrake_sim_96k_wav.mp3", 60.9, 0.0, 1.34, -4, 0.0, 0.3),                         # stops
    ("451666_school_bus_truck_ext_idle_engine_close_s.mp3", 60.6, 1.0, 4.6, -6, 0.6, 0.8),     # idling
]
fx = np.zeros((N, 2), np.float32)
for f, at, off, ln, g, fi, fo_ in EV:
    x = load(S + f, off, ln) * (10 ** (g / 20))
    n = len(x); a = int(fi * SR); b = int(fo_ * SR)
    if a: x[:a] *= np.linspace(0, 1, a)[:, None]
    if b: x[-b:] *= np.linspace(1, 0, b)[:, None]
    i = int(at * SR); n = min(n, N - i); fx[i:i + n] += x[:n]

# duck the effects ~14 dB whenever the voice speaks (from the caption word times), ramps 120 ms
words = json.loads(open("src/words.ts").read().split("=", 1)[1].rsplit(";", 1)[0])
act = np.zeros(N, np.float32)
segs = []
for w in words:
    s, e = w["s"] - 0.08, w["e"] + 0.12
    if segs and s - segs[-1][1] < 0.35: segs[-1][1] = e
    else: segs.append([s, e])
for s, e in segs: act[int(s * SR):int(e * SR)] = 1
k = int(0.12 * SR); act = np.convolve(act, np.ones(k) / k, mode="same")
duck = 10 ** (-14 * act / 20)
fx *= duck[:, None]

Lv = lufs(voice[: int(63.95 * SR)]); Lf = lufs(fx)
fx *= 10 ** (((Lv - 24) - Lf) / 20)
print(f"voice {Lv:.1f} LUFS, effects {Lf:.1f} -> {lufs(fx):.1f} LUFS (target {Lv - 24:.1f})")
save("out/sfx_only.wav", fx)
mix = voice + fx
Lm = lufs(mix); mix *= 10 ** ((-14 - Lm) / 20)
pk = np.abs(mix).max(); print("mix peak before limit", round(20 * np.log10(pk), 2), "dBFS")
save("out/mix_pre.wav", mix)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "out/mix_pre.wav", "-af", "alimiter=limit=0.89:level=false", "out/mix.wav"], check=True)
print("final", lufs(load("out/mix.wav")), "LUFS")
