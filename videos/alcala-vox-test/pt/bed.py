# A quiet ambient bed under the whole preview (CC0, "PADs Menacing Suspense Scene" by Karma-Ron, Freesound 628032), looped
# with crossfades, ducked 8 dB under the voice, cut on the chapter cards and the big hits, sitting about 16 LU under the voice.
import os
TRACK = os.environ.get("TRACK")  # the owner's music (26 Dec 2026): sound-library/<name>.mp3, under the voice like a documentary
y = rd(TRACK) if TRACK else rd(f"{ROOT}/sfx_pt/628032_PADs_Menacing_Suspense_Scene_mp3.mp3")
if TRACK and "spooky-sounds" in TRACK: y = np.concatenate([y[: int(56.2 * SR)], y[int(58.4 * SR):]])  # skip its two loud beeps
if TRACK:  # gentle dip at 2.5 kHz so the voice cuts through
    sf.write(f"{D}/_t.wav", y, SR); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{D}/_t.wav", "-af", "equalizer=f=2500:t=q:w=1.2:g=-4", "-c:a", "pcm_f32le", f"{D}/_t2.wav"], check=True)
    y = rd(f"{D}/_t2.wav")
n = len(voice); xf = int(2.0 * SR); out = y.copy()
while len(out) < n:
    r = np.linspace(0, 1, xf)[:, None]
    out = np.concatenate([out[:-xf], out[-xf:] * (1 - r) + y[:xf] * r, y[xf:]])
bedv = out[:n].copy()
gb = np.ones(n, np.float32)
def hole(t0, t1, depth=0.0, ramp_s=0.25):
    i, j, r = int(t0 * SR), int(t1 * SR), int(ramp_s * SR)
    if i >= n - r: return  # past the end (the preview stops early)
    j = min(j, n)
    gb[i:j] = np.minimum(gb[i:j], depth)
    if i - r > 0: gb[i - r:i] = np.minimum(gb[i - r:i], np.linspace(1, depth, r))
    if j + r < n: gb[j:j + r] = np.minimum(gb[j:j + r], np.linspace(depth, 1, r))
for k in ("Wyoming", "missed", "Seven", "sign one", "sign two", "sign three", "sign four", "sign five", "sign six", "sign seven"):
    try: tt = at(k)
    except SystemExit: continue
    hole(tt - 0.1, tt + 0.9, 0.15)
bedv *= gb[:, None]
DK = 6 if TRACK else 8
bedv *= (10 ** (-DK * g / 20)).repeat(hop)[:n, None] if False else np.interp(np.arange(n) / hop, np.arange(len(g)), 10 ** (-DK * g / 20)).astype(np.float32)[:, None]
fi = int(2.5 * SR); bedv[:fi] *= np.linspace(0, 1, fi)[:, None]
if CAM: hole(CAM[0] - 0.3, n / SR, 0.0, 0.4)  # music drops out under the real bodycam audio
bedv *= 10 ** (((lv - (14 if TRACK else 16)) - meter.integrated_loudness(bedv)) / 20)
sf.write(f"{D}/bed_only.wav", bedv, SR, subtype="FLOAT")
MU = bedv
