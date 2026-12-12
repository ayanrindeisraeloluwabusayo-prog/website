"""Builds the fast Blender sample: the plan's stills move (slow push or pull, a little pan), the clips play at half the
pictures (every 2nd frame held twice: a choppy, stop-motion feel), with light film grain so the stills never freeze.
Reuses the Blender test's captions (overlay.ass) and sound mix.  usage: python3 make_fast.py   ->  out/fast.mp4"""
import json, math, os, subprocess
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
BT = os.path.join(HERE, '..', 'blender-test', 'out')
RND = os.path.join(HERE, 'out', 'renders')
W, H, FPS, END = 1920, 1080, 30, 28.5
plan = json.load(open(os.path.join(HERE, 'plan.json')))
segs = plan['segments']; step = plan['clip']['step']
cache = {}

def img(name):
    if name not in cache:
        if len(cache) > 6: cache.pop(next(iter(cache)))
        cache[name] = Image.open(os.path.join(RND, name)).convert('RGB')
    return cache[name]

def ease(u): return 0.5 - 0.5 * math.cos(math.pi * min(1, max(0, u)))

def place(im, zoom, dx=0.0, dy=0.0, ox=0.0, oy=0.0):
    """im scaled to fill W x H, times zoom, its centre moved by dx, dy (fractions of the frame) plus ox, oy pixels."""
    s = W / im.width * zoom
    cx, cy = im.width / 2 - dx * W / s - ox / s, im.height / 2 - dy * H / s - oy / s
    # output (X, Y) -> input ((X - W/2) / s + cx, (Y - H/2) / s + cy)
    m = (1 / s, 0, cx - W / 2 / s, 0, 1 / s, cy - H / 2 / s)
    return np.asarray(im.transform((W, H), Image.AFFINE, m, resample=Image.BICUBIC), np.float32)

def frame_at(t):
    seg = next((s for s in segs if s['t0'] <= t < s['t1']), segs[-1])
    u = (t - seg['t0']) / (seg['t1'] - seg['t0'])
    if seg['kind'] == 'black': return np.zeros((H, W, 3), np.float32)
    if seg['kind'] == 'still':
        z0, z1 = seg['zoom']; px, py = seg['pan']; e = ease(u)
        return place(img(f"still_{seg['frame']:04d}.png"), z0 + (z1 - z0) * e, px * e, py * e)
    f0, f1 = seg['frames']
    f = min(f1, max(f0, round(t * FPS) + 1)); f = f0 + (f - f0) // step * step
    ox = oy = 0.0
    if 'shake' in seg and seg['shake'][0] <= t < seg['shake'][1]:
        k = 1 - (t - seg['shake'][0]) / (seg['shake'][1] - seg['shake'][0]); r = np.random.default_rng(f)
        ox, oy = r.uniform(-14, 14) * k, r.uniform(-9, 9) * k
    a = place(img(f'clip_{f:04d}.png'), 1.03, 0, 0, ox, oy)
    if 'fade_out' in seg: a *= min(1, max(0, (seg['t1'] - 0.05 - t) / seg['fade_out']))
    if 'flash_in' in seg and t - seg['t0'] < seg['flash_in']:
        k = 1 - (t - seg['t0']) / seg['flash_in']; a = a * (1 - k) + 255 * k
    return a

ff = subprocess.Popen(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y',
    '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
    '-i', os.path.join(BT, 'mix_norm.wav'),
    '-vf', f"unsharp=5:5:0.5,ass={os.path.join(BT, 'overlay.ass')},fade=t=out:st={END - 0.6}:d=0.6,format=yuv420p",
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-c:a', 'aac', '-b:a', '192k', '-shortest',
    '-movflags', '+faststart', os.path.join(HERE, 'out', 'fast.mp4')], stdin=subprocess.PIPE)
grain = np.random.default_rng(7)
for i in range(round(END * FPS)):
    a = frame_at(i / FPS)
    a += grain.normal(0, 3.2, (H // 2, W // 2, 1)).repeat(2, 0).repeat(2, 1)   # soft, moving film grain
    ff.stdin.write(np.clip(a, 0, 255).astype(np.uint8).tobytes())
ff.stdin.close(); ff.wait()
print('wrote out/fast.mp4')
