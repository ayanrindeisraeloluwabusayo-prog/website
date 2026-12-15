"""Builds the weird-Egypt short (1080x1920, 30 fps) from the stills, in the "10 weird things" countdown style:
- hard cuts every ~1.6 s; each picture slowly pushes in (never fully still), with a small punch-in on its first frames
- a quick sideways blur whip when the countdown moves to the next fact
- the countdown number ("10." ... "1.") top-left for the whole fact, popping in when it changes
- one-word captions (white comic font, thick black outline) in the lower middle, each popping on its spoken word
- light film grain, the voice + music + whooshes mix (out/mix.m4a)
usage: python3 -I make_video.py [from_s to_s]  ->  out/final.mp4 (or out/test.mp4 for a range)"""
import json, math, os, re, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from plan import timeline
HERE = os.path.dirname(os.path.abspath(__file__))
W, H, FPS = 1080, 1920, 30
items, n, END = timeline()
T0, T1 = (float(sys.argv[1]), float(sys.argv[2])) if len(sys.argv) > 2 else (0.0, END)
LINES = json.load(open(os.path.join(HERE, 'audio', 'lines.json')))
WORDS = json.load(open(os.path.join(HERE, 'audio', 'words.json')))
FONT = os.path.join(HERE, 'assets', 'fonts', 'ComicNeue-Bold.ttf'); FONTI = os.path.join(HERE, 'assets', 'fonts', 'ComicNeue-BoldItalic.ttf')

# ---------------------------------------------------------------- captions: the script's words on the recogniser's times
def captions():
    caps = []
    for ln in LINES:
        words = ln['text'].replace('—', ' ').split()
        heard = [w for w in WORDS if ln['start'] - .15 <= w['s'] < ln['end'] - .05]
        if len(heard) == len(words): times = [w['s'] for w in heard]
        else:   # spread the line's words over its length by letter count
            lens = np.array([len(w) + 2 for w in words], float); c = np.concatenate([[0], np.cumsum(lens)[:-1]]) / lens.sum()
            times = list(ln['start'] + .05 + c * (ln['end'] - ln['start'] - .1))
        i = 0
        while i < len(words):   # tiny words ride with the next one ("a week", "of all")
            txt, t = words[i], times[i]
            if len(re.sub(r'\W', '', words[i])) <= 2 and not re.search(r'[.,:;!?]$', words[i]) and i + 1 < len(words): txt += ' ' + words[i + 1]; i += 1
            caps.append({'t': t, 'text': txt.strip(',.:;'), 'end': ln['end'] + .05}); i += 1
    for a, b in zip(caps, caps[1:]): a['end'] = min(a['end'] if a['end'] > a['t'] else b['t'], b['t'])
    return caps
CAPS = captions()

def text_img(txt, size, font, stroke):
    f = ImageFont.truetype(font, size); x0, y0, x1, y1 = f.getbbox(txt, stroke_width=stroke)
    im = Image.new('RGBA', (x1 - x0 + 8, y1 - y0 + 8)); d = ImageDraw.Draw(im)
    d.text((4 - x0, 4 - y0), txt, font=f, fill='white', stroke_width=stroke, stroke_fill='black')
    sh = Image.new('RGBA', im.size); sh.putalpha(im.getchannel('A').point(lambda a: a * .55)); sh = sh.filter(ImageFilter.GaussianBlur(6))
    out = Image.new('RGBA', (im.width + 12, im.height + 12)); out.alpha_composite(sh, (10, 12)); out.alpha_composite(im, (2, 2))
    return out
_tcache = {}
def cap_img(txt):
    if txt not in _tcache:
        im = text_img(txt, 96, FONT, 9)
        if im.width > W - 80: im = im.resize((W - 80, int(im.height * (W - 80) / im.width)), Image.LANCZOS)
        _tcache[txt] = im
    return _tcache[txt]
_ncache = {}
def num_img(sec):
    if sec not in _ncache: _ncache[sec] = text_img(f'{sec}.', 150, FONTI, 11)
    return _ncache[sec]
def sec_at(t):
    s = LINES[0]['sec']
    for ln in LINES:
        if ln['start'] - .1 <= t: s = ln['sec']
    return s
def sec_start(sec): return min(ln['start'] for ln in LINES if ln['sec'] == sec) - .1

# ---------------------------------------------------------------- pictures
cache = {}
def img(k):
    if k not in cache:
        if len(cache) > 6: cache.pop(next(iter(cache)))
        cache[k] = Image.open(os.path.join(HERE, 'out', 'stills', f'still_{k:03d}.png')).convert('RGB')
    return cache[k]
def ease_out(u): return 1 - (1 - min(1, max(0, u))) ** 3
for i, it in enumerate(items):   # alternate a centred push, a push that drifts up, and one that drifts sideways
    it['mv'] = [(0, 0), (0, -.012), (.012 * (1 if i % 2 else -1), 0)][i % 3]
def render(it, t):
    d = max(.3, it['end'] - it['t']); u = (t - it['t']) / d
    z = 1.0 + .045 * u + .05 * (1 - ease_out((t - it['t']) / .25))      # slow push + a little punch-in on the cut
    dx, dy = it['mv'][0] * u, it['mv'][1] * u
    im = img(it['k']); s = W / im.width * z * 1.06
    cx, cy = im.width / 2 - dx * W / s, im.height / 2 - dy * H / s
    m = (1 / s, 0, cx - W / 2 / s, 0, 1 / s, cy - H / 2 / s)
    return im.transform((W, H), Image.AFFINE, m, resample=Image.BILINEAR)

rng = np.random.default_rng(7)
grain = [rng.normal(0, 2.0, (H // 2, W // 2, 1)).astype(np.float32).repeat(2, 0).repeat(2, 1) for _ in range(6)]
WHIPS = [sec_start(s) for s in sorted({ln['sec'] for ln in LINES}, key=lambda s: -1 if s == 0 else (99 if s == 99 else 11 - s))[1:]]

def frame_at(t, f):
    i = max(j for j, it in enumerate(items) if it['t'] <= t)
    fr = render(items[i], t)
    for w in WHIPS:                                     # a sideways blur whip across each new fact
        if -.1 <= t - w < .12:
            k = 1 - abs((t - w - .01) / .11)
            arr = np.asarray(fr, np.float32); sh = int(80 * max(0, k))
            if sh > 0:
                acc = sum(np.roll(arr, s_, axis=1) for s_ in range(-sh, sh + 1, max(1, sh // 6))); fr = Image.fromarray(np.clip(acc / len(range(-sh, sh + 1, max(1, sh // 6))), 0, 255).astype(np.uint8))
    fr = fr.convert('RGBA')
    sec = sec_at(t)
    if 1 <= sec <= 10:                                  # the countdown number, popping in on its fact
        u = ease_out((t - sec_start(sec)) / .18); im = num_img(sec)
        sc = 1.35 - .35 * u
        im2 = im.resize((max(1, int(im.width * sc)), max(1, int(im.height * sc))), Image.LANCZOS)
        fr.alpha_composite(im2, (int(60 + im.width / 2 - im2.width / 2), int(150 + im.height / 2 - im2.height / 2)))
    for c in CAPS:                                      # the caption word
        if c['t'] - .03 <= t < c['end']:
            im = cap_img(c['text']); u = ease_out((t - c['t'] + .03) / .1); sc = 1.18 - .18 * u
            im2 = im.resize((max(1, int(im.width * sc)), max(1, int(im.height * sc))), Image.LANCZOS)
            fr.alpha_composite(im2, (int(W / 2 - im2.width / 2), int(H * .64 - im2.height / 2)))
            break
    return np.asarray(fr.convert('RGB'), np.float32)

out = os.path.join(HERE, 'out', 'final.mp4' if len(sys.argv) < 3 else 'test.mp4')
dur = T1 - T0
ff = subprocess.Popen(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y',
    '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
    '-ss', str(T0), '-t', str(dur), '-i', os.path.join(HERE, 'out', 'mix.m4a'),
    '-vf', f"fade=t=out:st={dur - 0.5}:d=0.5,format=yuv420p",
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-tune', 'animation', '-c:a', 'aac', '-b:a', '192k', '-shortest',
    '-movflags', '+faststart', out], stdin=subprocess.PIPE)
for f in range(round(dur * FPS)):
    t = T0 + f / FPS
    a = frame_at(t, f) + grain[f // 2 % 6]
    ff.stdin.write(np.clip(a, 0, 255).astype(np.uint8).tobytes())
    if f % 600 == 0: print(f'{t:.0f} s', flush=True)
ff.stdin.close(); ff.wait()
print('wrote', out)
