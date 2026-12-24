# Background music (owner's choice for this video, 24 Dec 2026: "Spooky Sounds" from sound-library/).
# Run inside mix.py (exec), after the voice and effects are built. Rules the owner asked for: clearly audible and part of
# the mood, but never fighting the narrator or the sound design.
#  - The track is looped on its beat (86 bpm) for the whole video, skipping its two loud beeps (56.5-58 s); its big low
#    hit (85.8 s) is kept for the very end.
#  - Ducks ~7 dB under the narrator, comes back up in the pauses; also ducks ~4 dB under loud sound effects (stamps, slams).
#  - A gentle dip around 2.5 kHz (where the voice's words live) so the music never covers the words.
#  - Sits 13 LU under the voice overall (audible, like a TV documentary bed), effects stay 24 LU under.
#  - Goes silent on five punch lines, then swells back in, so those lines land harder.
import librosa
TRACK = __import__("os").path.abspath(f"{ROOT}/../../sound-library/spooky-sounds.mp3")
y22, _ = librosa.load(TRACK, sr=22050)
_, bf = librosa.beat.beat_track(y=y22, sr=22050)
BT = librosa.frames_to_time(bf, sr=22050)
nb = lambda t: float(BT[np.argmin(np.abs(BT - t))])       # nearest beat
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", TRACK, "-af", "equalizer=f=2500:t=q:w=1.2:g=-4,highpass=f=35",
                "-ar", str(SR), "-ac", "2", f"{D}/music_eq.wav"], check=True)
trk = rd(f"{D}/music_eq.wav")
seg = lambda a, b: trk[int(a * SR): int(b * SR)]
A0, A1, B0, B1 = 0.0, nb(56.0), nb(59.2), nb(84.24)        # intro..before beeps, after beeps..before the end hit
L0 = nb(3.1)                                               # loop restarts here (skips the quiet first bar)
TAILSEG = seg(B1, len(trk) / SR)                           # last bar + the big end hit
XF = int(0.04 * SR)
def join(parts):
    out = parts[0].copy()
    for p in parts[1:]:
        if len(p) <= 2 * XF: continue
        r = np.linspace(0, 1, XF, dtype=np.float32)[:, None]
        out[-XF:] = out[-XF:] * (1 - r) + p[:XF] * r
        out = np.concatenate([out, p[XF:]])
    return out
need = total - len(TAILSEG) / SR
parts, have = [seg(A0, A1), seg(B0, B1)], (A1 - A0) + (B1 - B0)
while have < need:
    for a, b in ((L0, A1), (B0, B1)):
        if have >= need: break
        left = need - have
        if left < 0.5: have = need; break
        if b - a > left: b = float(BT[BT <= a + left].max()) if (BT <= a + left).any() and BT[BT <= a + left].max() > a else a + left
        parts.append(seg(a, b)); have += b - a
parts.append(TAILSEG)
mu = join(parts)
mu = np.concatenate([mu, np.zeros((max(0, len(voice) - len(mu)), 2), np.float32)])[: len(voice)]
# under the narrator: -7 dB
gm = np.zeros_like(active); cur = 0.0
for k, a_ in enumerate(active):
    cur += (a_ - cur) * (0.35 if a_ > cur else 0.03); gm[k] = cur
dm = np.interp(np.arange(len(mu)) / hop, np.arange(len(gm)), 10 ** (-7 * gm / 20)).astype(np.float32)
# under loud effects: up to -4 dB
fe = np.sqrt(np.convolve(fx.mean(1) ** 2, np.ones(hop * 5) / (hop * 5), "same"))[::hop]
fdb = 20 * np.log10(fe + 1e-9); thr = np.percentile(fdb[fdb > -100], 90)
fg = np.clip((fdb - thr) / 6, 0, 1)
for k in range(1, len(fg)): fg[k] = max(fg[k], fg[k - 1] * 0.97)
dfx = np.interp(np.arange(len(mu)) / hop, np.arange(len(fg)), 10 ** (-4 * fg / 20)).astype(np.float32)
mu *= (dm * dfx)[:, None]
# silent on the punch lines, then swell back in on a beat
DROPS = ["Twice", "They were kids", "She said no", "Five women dead", "She never got there"]
env = np.ones(len(mu), np.float32)
for lead in DROPS:
    x = [s for s in SENTS if NS(s["text"]).startswith(NS(lead))][0]
    a = x["start"] + VOICE_DELAY - 0.05; b = x["end"] + VOICE_DELAY + 0.9
    ia, ib = int(a * SR), int(b * SR); fo, fi = int(0.35 * SR), int(2.2 * SR)
    env[ia - fo: ia] = np.minimum(env[ia - fo: ia], np.linspace(1, 0, fo))
    env[ia: ib] = 0
    env[ib: ib + fi] = np.minimum(env[ib: ib + fi], np.linspace(0, 1, fi) ** 2)
mu *= env[:, None]
mu[: int(2.0 * SR)] *= np.linspace(0, 1, int(2.0 * SR))[:, None]
mu *= 10 ** (((lv - 13) - meter.integrated_loudness(mu)) / 20)
# the track's big end hit: keep it as a felt boom under the end card, not louder than the narrator
ts = int((total - 8) * SR); w = SR // 2
med = np.median(np.sqrt(np.convolve(mu[: ts, 0] ** 2, np.ones(w) / w, "valid"))[:: w])
rms = np.sqrt(np.convolve(mu[ts:].mean(1) ** 2, np.ones(w) / w, "same"))
cap = med * 10 ** (12 / 20)
gcap = np.minimum(1, cap / (rms + 1e-9)).astype(np.float32)
for k in range(1, len(gcap)): gcap[k] = min(gcap[k], gcap[k - 1] + 1 / (0.3 * SR))
mu[ts:] *= gcap[:, None]
mu *= 10 ** (((lv - 13) - meter.integrated_loudness(mu)) / 20)
MU = mu
sf.write(f"{D}/music_only.wav", mu, SR, subtype="FLOAT")
print(f"music: {len(parts)} pieces, {meter.integrated_loudness(mu):.1f} LUFS (voice {lv:.1f}), drops on {len(DROPS)} lines")
f"music: {len(parts)} pieces, {meter.integrated_loudness(mu):.1f} LUFS (voice {lv:.1f}), drops on {len(DROPS)} lines")
