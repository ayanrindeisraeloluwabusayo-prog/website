import sys, numpy as np, librosa, soundfile as sf
src, out, END = sys.argv[1], sys.argv[2], float(sys.argv[3])
y, sr = librosa.load(src, sr=44100, mono=False); ym = y.mean(0)
_, b = librosa.beat.beat_track(y=ym, sr=sr, hop_length=512); bt = librosa.frames_to_time(b, sr=sr, hop_length=512)
dur = ym.shape[0] / sr
# the track's last strong hit
on = librosa.onset.onset_strength(y=ym, sr=sr); ot = librosa.times_like(on, sr=sr)
mask = (ot > dur - 8) & (ot < dur - 1.5); hit = ot[mask][np.argmax(on[mask])]
need = END - hit
H = 512; C = librosa.feature.chroma_cqt(y=ym, sr=sr, hop_length=H); fr = lambda t: int(t * sr / H); w = int(1.5 * sr / H)
best = None
for i in range(len(bt)):
    for j in range(len(bt)):
        if not (12 < bt[i] < 40) or bt[j] <= bt[i] or bt[j] > hit - 8 or abs((bt[i] - bt[j]) - need) > 0.25: continue
        d = np.mean(np.abs(C[:, fr(bt[i]) - w:fr(bt[i]) + w] - C[:, fr(bt[j]) - w:fr(bt[j]) + w]))
        if best is None or d < best[0]: best = (d, bt[i], bt[j])
d, A, B = best
X = int(0.05 * sr); a = y[:, :int(A * sr) + X]; c = y[:, int(B * sr):]; r = np.linspace(0, 1, X)
o = np.concatenate([a[:, :-X], a[:, -X:] * (1 - r) + c[:, :X] * r, c[:, X:]], axis=1)
sf.write(out, o.T, sr); print(f"hit {hit:.2f}  jump {A:.2f}->{B:.2f}  new hit at {A + hit - B:.2f} (target {END:.2f})  len {o.shape[1]/sr:.1f}s  diff {d:.3f}")
