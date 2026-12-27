"""Sound mix for the survival-channel samples (owner's rules): narrator + real CC0 sound effects from Freesound, no music.
Effects duck about 14 dB under the voice while it speaks, sit about 24 LU under the voice overall; final -14 LUFS, peaks under -1.5 dBTP.
usage: python3 -I mix.py <project_dir>   writes out/mix.wav (starts T0 = 0.5 s before the voice, like the video)."""
import json, os, subprocess, sys
import numpy as np, pyloudnorm as pyln, soundfile as sf
D = sys.argv[1]; SR = 48000; T0 = 0.5
S = [(x["start"], x["end"]) for x in json.load(open(f"{D}/voice/sample.wav.sents.json"))]
st = lambda i: S[i][0]
def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()
voice = load(f"{D}/public/voice.wav")
N = int((T0 + S[-1][1] + 2.6) * SR); fx = np.zeros(N, np.float32)
X = lambda name: f"{D}/public/sfx/{[f for f in os.listdir(f'{D}/public/sfx') if f.startswith(name)][0]}"
def put(name, at, gain_db=0.0, length=None, fade=0.3, start=0.0, loop=False):
    a = load(X(name))[int(start * SR):]
    if length:
        n = int(length * SR)
        if loop and len(a) < n: a = np.tile(a, n // len(a) + 1)
        a = a[:n]
    f = min(int(fade * SR), len(a) // 2)
    if f: a[:f] *= np.linspace(0, 1, f); a[-f:] *= np.linspace(1, 0, f)
    i = int((T0 + at) * SR); j = min(N, i + len(a)); fx[i:j] += a[: j - i] * 10 ** (gain_db / 20)
# --- the opening ---
put("502671", 0.0, -4, length=st(3) + 0.2, fade=0.6)          # wind rush while she falls
put("422495", st(1) - 0.1, 0)                                  # whoosh on "ten thousand feet"
put("493076", st(3), -2, length=st(4) - st(3), fade=0.4)       # underwater
put("836009", st(3) + 1.0, -4)                                 # bubbles
put("726317", st(4), 0, length=st(5) - st(4), loop=True, fade=0.4)   # sandstorm wind
put("271097", st(5), -2, length=st(6) - st(5), loop=True)       # sea around the raft
put("675993", st(6) + 1.0, 2, fade=0.05)                       # first blast
put("675993", st(7) + 1.2, 2, fade=0.05)                       # second blast
for k in range(5): put("220190", st(8) + k * 0.12, -10, fade=0.01)   # people pop in
put("220180", st(9) + 0.3, -6, fade=0.01)
put("422495", st(10) + 0.2, -2)
put("422495", st(11), 0); put("220190", st(12), -6, fade=0.01)
# --- chapter 1 ---
put("82270", st(13), -6, length=st(15) - st(13), fade=0.6)      # night sea
put("700705", st(14) + 0.5, -10, length=3)                     # the boat creaks
put("483191", st(15) + 0.9, 0, fade=0.02)                      # the room turns over
put("718503", st(15) + 1.6, -2, fade=0.02)                     # water bursts in
put("220190", st(16) - 0.5, -8, fade=0.01); put("220180", st(17) + 0.3, -8, fade=0.01); put("220190", st(17) + 4.2, -8, fade=0.01)
put("82270", st(18), 0, length=3.0, fade=0.3)                  # rough sea
put("700705", st(18) + 0.6, -4, length=2.2)                    # hull groans as it rolls
put("666549", st(18) + 2.6, 0, fade=0.02)                      # it goes under
put("277672", st(18) + 2.8, -4, length=st(19) - st(18) - 2.8, fade=0.5)  # sinking
put("493076", st(19), -6, length=st(22) - st(19), fade=0.8, start=2)     # dark, water rising
put("750906", st(20) + 1.0, -6, length=6, fade=0.6)            # drips
put("187332", st(24) + 0.4, -2)                                # the cola
put("653896", st(25) + 1.0, -10)                               # air running out
put("271097", st(26), -8, length=st(28) - st(26), loop=True)   # surface
put("718503", st(29) + 0.3, -6, fade=0.02)                     # divers go in
put("784155", st(30), -2, fade=0.01)                           # the twist
put("277672", st(31), -8, length=st(32) - st(31), fade=0.5)    # underwater search
put("784155", st(31) + 5.2, 0, fade=0.01); put("836009", st(31) + 5.3, -4)   # the hand grabs him
put("220180", st(33), -6, fade=0.01)
put("559469", st(34) + 0.5, -10, length=3.0)                   # crane lifting the capsule
put("668375", st(36) + 4.3, -10, length=3.0, fade=0.5)         # the chamber hisses
put("220190", st(37) + 2.8, -6, fade=0.01)
# --- duck under the voice, set the level, sum ---
v = np.zeros(N, np.float32); i0 = int(T0 * SR); v[i0:i0 + len(voice)] = voice[: N - i0]
win = int(0.05 * SR); env = np.sqrt(np.convolve(v ** 2, np.ones(win) / win, "same"))
talk = (env > 10 ** (-40 / 20)).astype(np.float32)
sm = int(0.25 * SR); talk = np.convolve(talk, np.ones(sm) / sm, "same")             # smooth the ducking in and out
fx *= 10 ** (-14 * np.clip(talk * 1.5, 0, 1) / 20)
meter = pyln.Meter(SR); lv = meter.integrated_loudness(v[i0:i0 + len(voice)]); lf = meter.integrated_loudness(fx)
fx *= 10 ** (((lv - 24) - lf) / 20)
mix = v + fx
g = -14 - meter.integrated_loudness(mix); mix *= 10 ** (g / 20)
peak = np.max(np.abs(mix)); lim = 10 ** (-1.6 / 20)
if peak > lim: mix = np.tanh(mix / lim * 0.9) * lim / np.tanh(0.9)   # gentle soft limit on the few loud peaks
mix *= 10 ** ((-14 - meter.integrated_loudness(np.stack([mix, mix], 1))) / 20)   # measured as stereo, as YouTube does
os.makedirs(f"{D}/out", exist_ok=True); sf.write(f"{D}/out/mix.wav", np.stack([mix, mix], 1), SR, subtype="PCM_24")
print(f"voice {lv:.1f} LUFS, effects {meter.integrated_loudness(fx):.1f} LUFS, mix {meter.integrated_loudness(np.stack([mix, mix], 1)):.2f} LUFS (stereo), peak {20*np.log10(np.max(np.abs(mix))):.2f} dBFS, {N/SR:.1f}s")
