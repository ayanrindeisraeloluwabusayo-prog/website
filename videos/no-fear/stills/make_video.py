"""Builds the no-fear moving-stills video: every picture holds while the camera slowly pushes in, pulls out or pans
(never still), short dissolves between pictures, a light moving film grain, the voice + music mix.
usage: python3 make_video.py [from_s to_s]   ->  out/final.mp4 (or out/test.mp4 for a range)"""
import math, os, subprocess, sys
import numpy as np
from PIL import Image
from plan import timeline
HERE = os.path.dirname(os.path.abspath(__file__))
W, H, FPS, XF = 1920, 1080, 30, 0.2
items, n, END = timeline()
T0, T1 = (float(sys.argv[1]), float(sys.argv[2])) if len(sys.argv) > 2 else (0.0, END)
cache = {}
def img(k):
    if k not in cache:
        if len(cache) > 8: cache.pop(next(iter(cache)))
        cache[k] = Image.open(os.path.join(HERE, 'out', 'stills', f'still_{k:03d}.png')).convert('RGB')
    return cache[k]
def ease(u): return 0.5 - 0.5 * math.cos(math.pi * min(1, max(0, u)))
# the move of each picture: cycle push-in, pan right, pull-out, pan left, push-in up (seeded by its index)
for i, it in enumerate(items):
    d = it['end'] - it['t']; amt = min(.11, .03 + .016 * d)
    kind = i % 5
    if kind == 0: it['mv'] = (1.02, 1.02 + amt, 0, 0, 0, 0)
    elif kind == 1: it['mv'] = (1.08, 1.08 + amt * .3, -.025, 0, .025, 0)
    elif kind == 2: it['mv'] = (1.02 + amt, 1.02, 0, 0, 0, 0)
    elif kind == 3: it['mv'] = (1.08, 1.08 + amt * .3, .025, 0, -.025, 0)
    else: it['mv'] = (1.03, 1.03 + amt, 0, .012, 0, -.012)
def render(it, t):
    z0, z1, x0, y0, x1, y1 = it['mv']; u = ease((t - it['t']) / max(.01, it['end'] + XF - it['t']))
    z = z0 + (z1 - z0) * u; dx = x0 + (x1 - x0) * u; dy = y0 + (y1 - y0) * u
    im = img(it['k']); s = W / im.width * z
    cx, cy = im.width / 2 - dx * W / s, im.height / 2 - dy * H / s
    m = (1 / s, 0, cx - W / 2 / s, 0, 1 / s, cy - H / 2 / s)
    return np.asarray(im.transform((W, H), Image.AFFINE, m, resample=Image.BILINEAR), np.float32)
def frame_at(t):
    i = max(j for j, it in enumerate(items) if it['t'] <= t)
    a = render(items[i], t)
    if i > 0 and t - items[i]['t'] < XF:                     # dissolve from the previous picture
        k = (t - items[i]['t']) / XF; a = a * k + render(items[i - 1], t) * (1 - k)
    return a
rng = np.random.default_rng(7)
grain = [rng.normal(0, 3.0, (H // 2, W // 2, 1)).astype(np.float32).repeat(2, 0).repeat(2, 1) for _ in range(6)]
out = os.path.join(HERE, 'out', 'final.mp4' if len(sys.argv) < 3 else 'test.mp4')
dur = T1 - T0
ff = subprocess.Popen(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y',
    '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
    '-ss', str(T0), '-t', str(dur), '-i', os.path.join(HERE, 'out', 'mix.m4a'),
    '-vf', f"fade=t=in:st=0:d={0.8 if T0 == 0 else 0.01},fade=t=out:st={dur - 2.2}:d=2.2,format=yuv420p",
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-tune', 'animation', '-c:a', 'aac', '-b:a', '192k', '-shortest',
    '-movflags', '+faststart', out], stdin=subprocess.PIPE)
nf = round(dur * FPS)
for f in range(nf):
    t = T0 + f / FPS
    a = frame_at(t) + grain[f // 2 % 6]
    ff.stdin.write(np.clip(a, 0, 255).astype(np.uint8).tobytes())
    if f % 1500 == 0: print(f'{t:.0f} s', flush=True)
ff.stdin.close(); ff.wait()
print('wrote', out)
