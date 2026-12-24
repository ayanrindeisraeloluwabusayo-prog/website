"""Sound for test 2: our voice + Freesound effects (CC0), no music.
Owner's mix rule: every effect ducks about 14 dB under the voice while it speaks and comes back up in the gaps;
the effects track sits about 24 LU under the voice overall; the final mix is -14 LUFS.
Run: python3 -I test2/mix.py   (from videos/alcala-vox-test) -> test2/mix.wav and test2/sfx_only.wav
Times are on the final timeline (seconds). After the chapter card, u (voice time) = t - 1.6.
"""
import subprocess, sys
import numpy as np
import pyloudnorm as pyln
import soundfile as sf

SR = 48000
ROOT = sys.argv[1] if len(sys.argv) > 1 else "."
S1, S2, S3 = f"{ROOT}/sfx_src/", f"{ROOT}/sfx_src2/", f"{ROOT}/sfx_src3/"
G = 1.6  # chapter-card gap

def rd(path):
    b = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(b, np.float32).reshape(-1, 2).copy()

F = {
    "tv_on": S1 + "881761_CRT_TV_Turn_On.mp3", "static": S1 + "881756_TV_Static_Burst.mp3", "shutter": S1 + "579876_Canon_A1_Camera_Shutter_wav.mp3",
    "kodak": S1 + "579881_Kodak_Box_620_Camera_Shutter_wav.mp3", "stamp": S1 + "470710_traditional_stamp_wav.mp3", "thump": S1 + "683031_Thump_mp3.mp3",
    "marker": S1 + "321137_Sharpie_marker_drawing_circle_01_wav.mp3", "key": S1 + "380142_Computer_Keyboard_single_key_type_1_wav.mp3",
    "click": S1 + "410359_Torch_Click_1.mp3", "soft": S1 + "843664_StuffedCreatureFur5.mp3",
    "applause": S2 + "333387_Applause_1_wav.mp3", "paper_drop": S2 + "406586_Picture_Drop_Heavy_Paper_Near_Mono.mp3", "tack": S2 + "446634_ThumbTack.mp3",
    "whoosh": S2 + "802465_Stick_Whoosh_7_Soft_.mp3", "switch_off": S2 + "886834_Big_Switch_Off_with_Hum.mp3",
    "murmur": S3 + "333415_Murmur_2_wav.mp3", "laugh": S3 + "242238_LongStockLaughter1_wav.mp3", "idle": S3 + "772236_Old_big_Toyota_car_idle.mp3",
    "door_close": S3 + "437039_Car_door_close.mp3", "door_open": S3 + "123020_cardooropen_2_wav.mp3", "typing": S3 + "467188_Key_Strokes_wav.mp3",
    "projector": S3 + "569532_Super_8mm_Film_Camera_Rolling_and_Stop_w.mp3", "rewind": S3 + "613353_16_REWIND_LOOP_wav.mp3", "woosh2": S3 + "737238_Gritty_woosh.mp3",
    "hum": S3 + "395223_substation1_wav.mp3", "gavel": S3 + "80448_LowerCrunchyHammerGavel_WAV.mp3", "traffic": S3 + "212197_120308_Manhattan59th01_wav.mp3",
    "car_arrive": S3 + "447974_S04_08_Car_arrive_wav.mp3", "paper": S3 + "551680_Thick_Hard_Hand_Paper_01_wav.mp3", "room": S3 + "457043_Busy_Room_Ambience_Small_crowd_People_ta.mp3",
    "car_away": S3 + "659547_Car_racing_away_1.mp3", "cell_door": S3 + "613498_Prison_Cell_Door_sound_effect_mp3.mp3", "gate": S3 + "530061_Gates_of_Hell_2_Gate_Slam_2_.mp3",
    "chime": S3 + "686265_Door_chime_bell_single_old_Ford_GM_and_o.mp3", "birds": S3 + "555407_Birdsong_and_river_Avon_at_dawn.mp3", "scribble": S3 + "761658_Pencil_Scribble_20_.mp3",
}

# (time, sound, gain dB, offset into file, length or None, fade in, fade out, loop)
C = []
def cue(t, s, g=0, off=0.0, ln=None, fi=0.005, fo=0.04, loop=False): C.append((t, s, g, off, ln, fi, fo, loop))
def bed(a, b, s, g, fi=0.6, fo=0.8): cue(a, s, g, 0.0, b - a, fi, fo, True)

# cold open: the TV and the studio
cue(1.25, "tv_on", 2); cue(1.5, "static", -8, 0.2, 0.4)
bed(2.9, 13.9, "murmur", -12, 0.5, 0.4)
cue(3.48, "thump", -10)
cue(5.7, "whoosh", -6)
for x in (6.18, 9.78, 9.96, 10.14): cue(x, "tack", -10)
cue(9.2, "paper", -8); cue(10.6, "scribble", -6); cue(12.3, "paper_drop", -12)
bed(13.76, 16.3, "murmur", -12, 0.05, 0.3); cue(14.75, "laugh", -3, 0.15, 2.6, 0.08, 0.8)
cue(16.06, "static", -12, 0.1, 0.18)
for x in (16.2, 16.32, 16.44): cue(x, "tack", -12)
cue(16.8, "click", -6); cue(19.5, "thump", -4); cue(19.56, "paper_drop", -10)
bed(21.0, 28.7, "murmur", -15)
cue(25.48, "shutter", 0); cue(27.3, "applause", -4, 0.0, 3.1, 0.15, 1.2)
cue(28.6, "soft", -12)
cue(30.52, "static", -12, 0.3, 0.16)
for x in (32.04, 32.16, 32.28): cue(x, "tack", -10)
cue(33.18, "paper", -10); cue(33.92, "paper_drop", -12)
cue(35.7, "whoosh", -6); cue(36.0, "paper", -10); cue(36.3, "typing", -14, 0.0, 1.6, 0.02, 0.2); cue(36.5, "paper_drop", -6)
bed(38.34, 49.3, "hum", -20, 1.5, 0.6)
for x in (40.32, 40.86, 41.52, 42.14): cue(x, "key", -12)
cue(44.1, "click", -6); cue(45.78, "thump", 0); cue(47.24, "thump", -2)
bed(49.22, 56.95, "murmur", -15, 0.4, 0.3)
cue(56.9, "woosh2", -6); cue(57.98, "thump", -8)
# the record: board, poster, prison
cue(59.05, "paper", -8); cue(59.3, "typing", -14, 0.5, 1.4, 0.02, 0.2); cue(60.06, "paper_drop", -8)
cue(61.95, "whoosh", -8); cue(62.0, "paper_drop", -6); cue(62.3, "tack", -8); cue(63.88, "stamp", -2)
cue(65.1, "cell_door", -2, 1.2, 2.6, 0.05, 0.6); cue(66.95, "gate", -6, 0.0, 1.8, 0.005, 0.5)
cue(68.1, "whoosh", -8)
for x in (69.62, 69.98, 70.36): cue(x, "stamp", -4)
cue(71.34, "marker", -8, 0.0, 0.5); cue(71.84, "marker", -8, 0.0, 0.5)
cue(73.1, "projector", -16, 0.0, 1.9, 0.1, 0.3); cue(75.85, "whoosh", -8); cue(76.1, "thump", -10)
# the studio goes dark, then the courtroom
cue(78.15, "switch_off", -2)
cue(81.7, "static", -12, 0.0, 0.16)
bed(81.76, 90.9, "room", -18, 0.4, 0.8)
cue(83.3, "gavel", -4, 2.5, 1.6, 0.005, 0.3)
for x in (87.36, 87.9, 88.4, 88.9, 89.4, 89.9): cue(x, "key", -14)
cue(90.45, "soft", -12)
cue(92.55, "rewind", -6, 0.0, 1.0, 0.02, 0.2); cue(92.55, "static", -12, 0.0, 0.3)
for x in (93.94, 94.54, 96.08): cue(x, "kodak", -6)
cue(98.9, "projector", -12, 0.0, 2.4, 0.2, 0.6)
# chapter one: Los Angeles, 1968 (u + G)
bed(101.33, 144.0, "birds", -16, 1.2, 1.5)
bed(101.33, 144.0, "traffic", -26, 1.5, 1.5)
cue(104.72, "whoosh", -8); cue(104.8, "paper", -10); cue(105.1, "typing", -14, 0.0, 1.3, 0.02, 0.2); cue(107.9, "paper", -10); cue(108.04, "typing", -14, 1.0, 1.4, 0.02, 0.2)
cue(111.2, "whoosh", -8); cue(111.96 + G, "shutter", -2)
cue(115.52 + G, "tack", -12)
cue(115.75 + G, "car_arrive", -6, 1.4, 4.4, 0.8, 1.2)
bed(117.7 + G, 139.4 + G, "idle", -14, 1.0, 0.6)
cue(136.6 + G, "door_open", -4); cue(136.75 + G, "chime", -16, 0.0, 0.9)
cue(137.85 + G, "door_close", -2)
cue(138.9 + G, "car_away", -2, 0.0, 4.5, 0.6, 1.6)

def place(total):
    bus = np.zeros((int(total * SR), 2), np.float32)
    cache = {}
    for t, s, g, off, ln, fi, fo, loop in C:
        if s not in cache:
            y = rd(F[s]); pk = np.abs(y).max() + 1e-9
            act = y[np.abs(y).max(1) > pk * 0.03]
            rms = np.sqrt((act ** 2).mean()) if len(act) else pk
            cache[s] = y * (10 ** (-20 / 20) / rms)  # every sound to the same loudness first, then the cue's gain
        y = cache[s][int(off * SR):]
        n = int((ln if ln else len(y) / SR) * SR)
        if loop and len(y) < n:
            reps = int(np.ceil(n / len(y))) + 1; xf = int(0.3 * SR)
            out = y.copy()
            for _ in range(reps):
                r = np.linspace(0, 1, xf)[:, None]
                out = np.concatenate([out[:-xf], out[-xf:] * (1 - r) + y[:xf] * r, y[xf:]])
            y = out
        y = y[:n].copy()
        a, b = int(fi * SR), int(fo * SR)
        if a > 0: y[:a] *= np.linspace(0, 1, min(a, len(y)))[:, None]
        if b > 0: y[-b:] *= np.linspace(1, 0, min(b, len(y)))[:, None]
        y *= 10 ** (g / 20)
        i = int(t * SR); j = min(len(bus), i + len(y))
        bus[i:j] += y[: j - i]
    return bus

voice = rd(f"{ROOT}/public/voice_t2.wav")
total = len(voice) / SR
fx = place(total)
# duck under the voice: -14 dB while it speaks, fast down, slower back up
hop = SR // 100
v = voice.mean(1)
env = np.sqrt(np.convolve(v ** 2, np.ones(hop * 3) / (hop * 3), "same"))[::hop]
active = (20 * np.log10(env + 1e-9) > 20 * np.log10(env.max()) - 38).astype(float)
g = np.zeros_like(active); cur = 0.0
for k, a in enumerate(active):
    cur += (a - cur) * (0.5 if a > cur else 0.04)
    g[k] = cur
duck = 10 ** (-14 * g / 20)
duck = np.interp(np.arange(len(fx)) / hop, np.arange(len(duck)), duck).astype(np.float32)
fx *= duck[:, None]
meter = pyln.Meter(SR)
lv, lf = meter.integrated_loudness(voice), meter.integrated_loudness(fx)
fx *= 10 ** (((lv - 24) - lf) / 20)
mix = voice + fx
lm = meter.integrated_loudness(mix)
mix *= 10 ** ((-14 - lm) / 20); fx_out = fx * 10 ** ((-14 - lm) / 20)
end = int((total - 1.2) * SR); r = np.linspace(1, 0, len(mix) - end)[:, None]
mix[end:] *= r
sf.write(f"{ROOT}/test2/mix_raw.wav", mix, SR, subtype="FLOAT")
sf.write(f"{ROOT}/test2/sfx_only.wav", fx_out, SR, subtype="FLOAT")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{ROOT}/test2/mix_raw.wav", "-af", "alimiter=limit=0.89:level=false", "-ar", str(SR), f"{ROOT}/test2/mix.wav"], check=True)
print(f"voice {lv:.1f} LUFS, effects {meter.integrated_loudness(fx):.1f} LUFS (target voice-24), mix before {lm:.1f} -> -14; length {total:.2f}s")
