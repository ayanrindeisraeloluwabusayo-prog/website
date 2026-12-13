"""Music bed for the no-fear video, from the owner's sound library: twinkle-spooky (music box) under the story
(sections 1-7), slow-spooky under the science (8 onward). Silence under "But here's the twist:"; the slow track's end hit
lands on the last word. Loops are crossfaded over 2 s.  ->  audio/music_bed.wav"""
import json, os
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 48000
L = json.load(open(os.path.join(HERE, 'audio', 'lines.json')))
tw, _ = sf.read(os.path.join(HERE, 'audio/music/twinkle-spooky.wav')); sl, _ = sf.read(os.path.join(HERE, 'audio/music/slow-spooky.wav'))
END = L[-1]['end'] + 3.0
out = np.zeros((int(END * SR) + SR, 2))
def fade(n, up=True):
    f = np.sin(np.linspace(0, np.pi / 2, n)) ** 2
    return (f if up else f[::-1])[:, None]
def loop(src, a, b, dur, xf=2.0):
    """src[a:b] repeated with crossfades to fill dur seconds"""
    seg = src[int(a * SR):int(b * SR)]; n = int(dur * SR); x = int(xf * SR)
    res = np.zeros((n + len(seg), 2)); pos = 0
    while pos < n:
        s = seg.copy(); s[:x] *= fade(x) if pos else 1; s[-x:] *= fade(x, False)
        res[pos:pos + len(s)] += s; pos += len(s) - x
    return res[:n]
def put(t, clip, gain=1.0):
    i = int(t * SR); out[i:i + len(clip)] += clip[:len(out) - i] * gain
def line(i): return L[i]['start']
sec8 = line(98) - 0.6            # "This sounds like a story."
twist = line(139) - 0.25          # "But here's the twist:"
after = L[139]['end'] + 0.35
hit_at = L[-1]['end'] - 0.1       # the end hit on "...for itself."
# 1) the story: music box from the first second, out by section 8
a = loop(tw, 0.0, 58.0, sec8 + 1.5); a[-int(1.5 * SR):] *= fade(int(1.5 * SR), False); put(0, a, 0.9)
# 2) the science: slow bed until the twist, a short fade out before it
b = loop(sl, 0.0, 48.0, twist - sec8); b[:int(2 * SR)] *= fade(int(2 * SR)); b[-int(.4 * SR):] *= fade(int(.4 * SR), False); put(sec8, b)
# 3) after the twist line: the slow track again, aligned so its end hit (82.5 s) lands on the last word
start = hit_at - 82.5
if start < after:   # not enough room: start mid-track
    off = after - start; c = sl[int(off * SR):]; put(after, c * fade(len(c)) ** 0 if False else c)
else:
    gap = loop(sl, 20.0, 46.0, start - after + 2.0); gap[:int(1.2 * SR)] *= fade(int(1.2 * SR)); gap[-int(2 * SR):] *= fade(int(2 * SR), False); put(after, gap)
    c = sl.copy(); c[:int(2 * SR)] *= fade(int(2 * SR)); put(start, c)
out = out[:int(END * SR)]
out[-int(2.5 * SR):] *= fade(int(2.5 * SR), False)
out /= max(1e-6, np.abs(out).max()) / 0.9
sf.write(os.path.join(HERE, 'audio', 'music_bed.wav'), out.astype(np.float32), SR)
print('bed', round(END, 1), 's; twist silence', round(twist, 1), '-', round(after, 1), '; final track from', round(start, 1))
