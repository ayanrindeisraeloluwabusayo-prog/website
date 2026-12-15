"""An original, playful music bed for the weird-Egypt short, made in code (no samples): plucked notes on a Hijaz-style
scale (the "Egyptian" sound: D, Eb, F#, G, A, Bb, C) over a hand-drum groove (doum = low hit, tek = high slap, in the
maqsum pattern), with a soft bass drone. 112 bpm, a 4-bar phrase that varies a little each time.
Writes audio/music_bed.wav (stereo, 48 kHz) as long as the voice plus 2 s.  usage: python3 -I make_music.py"""
import json, os
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 48000
L = json.load(open(os.path.join(HERE, 'audio', 'lines.json')))
END = L[-1]['end'] + 2.0
BPM = 112; BEAT = 60 / BPM; N = int(END * SR) + SR
rng = np.random.default_rng(11)
out = np.zeros((N, 2))

def pluck(freq, dur, amp=.3, bright=.5):
    """Karplus-Strong plucked string"""
    n = int(dur * SR); p = max(2, int(SR / freq))
    buf = rng.uniform(-1, 1, p); y = np.zeros(n)
    for i in range(n):
        y[i] = buf[i % p]
        buf[i % p] = (bright * buf[i % p] + (1 - bright) * buf[(i + 1) % p]) * .996
    env = np.exp(-np.linspace(0, 5, n))
    return y * env * amp
def drum(kind):
    n = int(.25 * SR); t = np.arange(n) / SR
    if kind == 'doum':   # low, round
        f = 80 * np.exp(-t * 18) + 55
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 14) * .55
    noise = rng.normal(0, 1, n)   # tek: a bright slap
    return (np.sin(2 * np.pi * 420 * t) * .4 + noise * .35) * np.exp(-t * 55) * .35
def put(sig, t, pan=0.0):
    i = int(t * SR); j = min(N, i + len(sig))
    if i >= N: return
    out[i:j, 0] += sig[:j - i] * (1 - max(0, pan)); out[i:j, 1] += sig[:j - i] * (1 + min(0, pan))

D = 146.83
SCALE = [0, 1, 4, 5, 7, 8, 10, 12, 13, 16]          # Hijaz on D, semitones
hz = lambda s: D * 2 ** (s / 12)
# the melody: (beat in the 16-beat phrase, scale step, length in beats)
PHRASE = [(0, 4, .5), (.5, 3, .5), (1, 2, 1), (2, 1, .5), (2.5, 2, .5), (3, 0, 1),
          (4, 4, .5), (4.5, 5, .5), (5, 6, .5), (5.5, 5, .5), (6, 4, 1.5),
          (8, 7, .5), (8.5, 6, .5), (9, 5, .5), (9.5, 4, .5), (10, 3, 1), (11, 2, 1),
          (12, 1, .5), (12.5, 2, .5), (13, 3, .5), (13.5, 2, .5), (14, 1, .5), (14.5, 0, 1.5)]
MAQSUM = [(0, 'doum'), (.5, 'tek'), (1.5, 'tek'), (2, 'doum'), (3, 'tek')]   # one 4-beat bar
t0, k = 0.0, 0
while t0 < END:
    for b in range(4):
        for off, kind in MAQSUM: put(drum(kind), t0 + (b * 4 + off) * BEAT, pan=.2 if kind == 'tek' else 0)
        put(pluck(hz(-12), 4 * BEAT, .18, .3), t0 + b * 4 * BEAT)                       # bass drone each bar
    for beat, step, ln in PHRASE:
        s = SCALE[min(len(SCALE) - 1, step + (2 if k % 4 == 3 and beat >= 8 else 0))]    # every 4th phrase climbs
        put(pluck(hz(s), max(.3, ln * BEAT * 1.6), .22, .55), t0 + beat * BEAT, pan=-.25)
        if k % 2 and beat in (0, 4, 8, 12): put(pluck(hz(s + 12), ln * BEAT, .08, .6), t0 + beat * BEAT + .01, pan=.3)
    t0 += 16 * BEAT; k += 1
out = out[:int(END * SR)]
f = int(2.0 * SR); out[-f:] *= np.linspace(1, 0, f)[:, None]           # fade out under the end card
out /= np.max(np.abs(out)) + 1e-9; out *= .8
sf.write(os.path.join(HERE, 'audio', 'music_bed.wav'), out, SR)
print('music', round(END, 1), 's')
