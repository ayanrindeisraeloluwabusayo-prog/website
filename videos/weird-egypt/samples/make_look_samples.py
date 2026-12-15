"""Two look samples of the weird-Egypt opening (hook, fact 10, fact 9: the first ~16 s), so the owner can compare looks
with the same voice, music, countdown and captions as the full video:

  ai     AI-made realistic pictures (assets/ai, made with ElevenLabs) with our own flat cartoon face stickers drawn on top
         in code: the face is filled with the person's own skin colour, with big outlined eyes and an expression per shot.
  photo  real public-domain photos and museum objects (assets/photos, The Met, CC0) with our toon-engine people cut out
         of a green screen (cutouts/green, made from cutouts/scenes) and stood in the picture with a soft shadow.

usage: python3 -I make_look_samples.py ai|photo [--sheet]   ->  out/sample_ai.mp4 / out/sample_photo.mp4
       --sheet writes out/sheet_<name>.jpg (the first frame of every picture) instead of the video."""
import json, math, os, re, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
W, H, FPS = 1080, 1920, 30
T1 = 16.35                                   # the end of fact 9 ("...fed bread and beer.")
LINES = json.load(open(os.path.join(ROOT, 'audio', 'lines.json')))
WORDS = json.load(open(os.path.join(ROOT, 'audio', 'words.json')))
FONT = os.path.join(ROOT, 'assets', 'fonts', 'ComicNeue-Bold.ttf'); FONTI = os.path.join(ROOT, 'assets', 'fonts', 'ComicNeue-BoldItalic.ttf')
NAME = sys.argv[1] if len(sys.argv) > 1 else 'photo'; SHEET = '--sheet' in sys.argv

# ---------------------------------------------------------------- captions and countdown (as in make_video.py)
def captions():
    caps = []
    for ln in LINES:
        if ln['start'] > T1: break
        words = ln['text'].replace('—', ' ').split()
        heard = [w for w in WORDS if ln['start'] - .15 <= w['s'] < ln['end'] - .05]
        if len(heard) == len(words): times = [w['s'] for w in heard]
        else:
            lens = np.array([len(w) + 2 for w in words], float); c = np.concatenate([[0], np.cumsum(lens)[:-1]]) / lens.sum()
            times = list(ln['start'] + .05 + c * (ln['end'] - ln['start'] - .1))
        i = 0
        while i < len(words):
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
_tc = {}
def cap_img(txt):
    if txt not in _tc:
        im = text_img(txt, 96, FONT, 9)
        if im.width > W - 80: im = im.resize((W - 80, int(im.height * (W - 80) / im.width)), Image.LANCZOS)
        _tc[txt] = im
    return _tc[txt]
_nc = {}
def num_img(sec):
    if sec not in _nc: _nc[sec] = text_img(f'{sec}.', 150, FONTI, 11)
    return _nc[sec]
def sec_at(t):
    s = LINES[0]['sec']
    for ln in LINES:
        if ln['start'] - .1 <= t: s = ln['sec']
    return s
def sec_start(sec): return min(ln['start'] for ln in LINES if ln['sec'] == sec) - .1
WHIPS = [sec_start(10), sec_start(9)]
def ease_out(u): return 1 - (1 - min(1, max(0, u))) ** 3

# ---------------------------------------------------------------- picture helpers
def cover(im, fx=.5, fy=.5, zoom=1.0, size=(W, H)):
    """crop `im` to the frame's shape around (fx, fy) (fractions of the picture), `zoom` x tighter than a plain fill"""
    sw, sh = size; s = max(sw / im.width, sh / im.height) * zoom
    cw, ch = sw / s, sh / s
    x0 = min(max(fx * im.width - cw / 2, 0), im.width - cw); y0 = min(max(fy * im.height - ch / 2, 0), im.height - ch)
    return im.resize(size, Image.LANCZOS, box=(x0, y0, x0 + cw, y0 + ch))

# ---- (ai) our flat cartoon face sticker. Unit box: the face fills 0..1 both ways; all drawing is in that box.
INK = (29, 18, 12, 255)
def face_sticker(w, h, expr, skin, tilt=0):
    k = 4; S_ = int(w * k), int(h * k); pad = int(.12 * w * k)
    im = Image.new('RGBA', (S_[0] + 2 * pad, S_[1] + 2 * pad)); d = ImageDraw.Draw(im)
    X = lambda u: pad + u * S_[0]; Y = lambda v: pad + v * S_[1]; lw = max(3, int(.045 * S_[0]))
    box = lambda u0, v0, u1, v1: [X(u0), Y(v0), X(u1), Y(v1)]
    d.ellipse(box(0, 0, 1, 1), fill=skin + (255,), outline=INK, width=lw)                         # the face
    def eye(cx, cy, rx, ry, px=0, py=0, pr=.075, lid=0):
        d.ellipse(box(cx - rx, cy - ry, cx + rx, cy + ry), fill=(255, 255, 255, 255), outline=INK, width=int(lw * .7))
        d.ellipse(box(cx + px - pr, cy + py - pr, cx + px + pr, cy + py + pr), fill=INK)
        d.ellipse(box(cx + px - pr * .35 + pr * .3, cy + py - pr * .6, cx + px + pr * .35 + pr * .3, cy + py + pr * .1 - pr * .3), fill=(255, 255, 255, 255))
        if lid:                                                                                     # a heavy upper lid
            d.chord(box(cx - rx - .01, cy - ry - .01, cx + rx + .01, cy + ry + .01), 180, 360, fill=skin + (255,))
            d.line([(X(cx - rx), Y(cy)), (X(cx + rx), Y(cy))], fill=INK, width=int(lw * .8))
    def brow(cx, cy, ang, ln=.2):
        a = math.radians(ang); dx, dy = math.cos(a) * ln / 2, math.sin(a) * ln / 2
        d.line([(X(cx - dx), Y(cy - dy)), (X(cx + dx), Y(cy + dy))], fill=INK, width=int(lw * 1.25), joint='curve')
    def arc_eye(cx, cy, r, up=True):                                                                # a closed, happy eye
        d.arc(box(cx - r, cy - r * .8, cx + r, cy + r * .8), 180 if up else 0, 360 if up else 180, fill=INK, width=int(lw * .9))
    nose = lambda: d.arc(box(.45, .5, .56, .6), 300, 80, fill=INK, width=int(lw * .6))
    L, R, EY = .32, .68, .4
    if expr == 'smug':
        eye(L, EY, .12, .1, .03, .02, lid=1); eye(R, EY, .12, .1, .03, .02, lid=1)
        brow(L, .25, 8); brow(R, .22, -14); nose()
        d.arc(box(.38, .6, .7, .8), 10, 150, fill=INK, width=lw)
    elif expr in ('shocked', 'surprised'):
        big = expr == 'shocked'
        eye(L, EY, .14, .15, 0, 0, .05); eye(R, EY, .14, .15, 0, 0, .05)
        brow(L, .18, -12); brow(R, .18, 12); nose()
        if big:
            d.ellipse(box(.4, .64, .6, .9), fill=(60, 18, 14, 255), outline=INK, width=lw)
            d.chord(box(.43, .76, .57, .92), 200, 340, fill=(214, 92, 92, 255))
        else: d.ellipse(box(.45, .68, .55, .8), fill=(60, 18, 14, 255), outline=INK, width=lw)
    elif expr == 'pain':
        for cx, s in ((L, 1), (R, -1)):
            d.line([(X(cx - .1 * s), Y(EY - .06)), (X(cx + .08 * s), Y(EY)), (X(cx - .1 * s), Y(EY + .06))], fill=INK, width=lw, joint='curve')
        brow(L, .26, -18); brow(R, .26, 18); nose()
        d.rounded_rectangle(box(.34, .66, .66, .8), radius=int(.05 * S_[0]), fill=(255, 255, 255, 255), outline=INK, width=lw)
        d.line([(X(.34), Y(.73)), (X(.66), Y(.73))], fill=INK, width=int(lw * .6))
        for u in (.42, .5, .58): d.line([(X(u), Y(.66)), (X(u), Y(.8))], fill=INK, width=int(lw * .5))
    elif expr == 'thinking':
        eye(L, EY, .12, .12, -.04, -.04); eye(R, EY, .12, .12, -.04, -.04)
        brow(L, .24, 0); brow(R, .2, -18); nose()
        d.line([(X(.4), Y(.74)), (X(.6), Y(.71))], fill=INK, width=lw)
    elif expr in ('happy', 'blissful', 'proud'):
        if expr == 'blissful': arc_eye(L, EY, .1); arc_eye(R, EY, .1)
        else: eye(L, EY, .12, .12, 0, .01); eye(R, EY, .12, .12, 0, .01)
        brow(L, .23, -8 if expr != 'proud' else 8); brow(R, .23, 8 if expr != 'proud' else -8); nose()
        d.chord(box(.3, .52, .7, .86), 0, 180, fill=(60, 18, 14, 255), outline=INK, width=lw)        # a big open smile
        d.chord(box(.33, .66, .67, .74), 0, 180, fill=(255, 255, 255, 255))
        d.line([(X(.3), Y(.69)), (X(.7), Y(.69))], fill=INK, width=lw)
        for cx in (.2, .8): d.ellipse(box(cx - .07, .56, cx + .07, .64), fill=(226, 110, 100, 90))
    im = im.resize((int(im.width / k), int(im.height / k)), Image.LANCZOS)
    if tilt: im = im.rotate(-tilt, resample=Image.BICUBIC, expand=True)
    sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); sh.putalpha(im.getchannel('A').point(lambda a: a * .35)); sh = sh.filter(ImageFilter.GaussianBlur(5))
    out = Image.new('RGBA', im.size); out.alpha_composite(sh, (4, 6)); out.alpha_composite(im); return out

def skin_of(im, cx, cy, w, h):
    a = np.asarray(im.crop((int(cx - w * .25), int(cy - h * .1), int(cx + w * .25), int(cy + h * .25))).convert('RGB')).reshape(-1, 3)
    c = np.median(a, 0); c = c * 1.12 + 8                                                          # flatter and a little lighter
    return tuple(int(min(255, v)) for v in c)

# the faces in the three AI pictures (pixels at 720x1280: centre x, centre y, width, height, tilt in degrees)
AI_FACES = {'a1_pharaoh': [(338, 240, 92, 102, 0)],
            'a9_bread': [(279, 392, 128, 144, -6), (440, 448, 88, 104, 4), (700, 482, 70, 92, 0)],
            'a4_headrest': []}
def ai_picture(img, exprs):
    base = Image.open(os.path.join(HERE, 'assets', 'ai', img + '.jpg')).convert('RGB')
    up = 2.0; big = base.resize((int(base.width * up), int(base.height * up)), Image.LANCZOS).convert('RGBA')
    for (cx, cy, fw, fh, tilt), ex in zip(AI_FACES[img], exprs):
        if not ex: continue
        st = face_sticker(fw * up, fh * up, ex, skin_of(base, cx, cy, fw, fh), tilt)
        big.alpha_composite(st, (int(cx * up - st.width / 2), int(cy * up - st.height / 2)))
    return big.convert('RGB')

# ---- (photo) our toon people keyed out of the green screen
def cutout(k, xmax=None):
    a = np.asarray(Image.open(os.path.join(HERE, 'cutouts', 'green', f'cut_{k}.png')).convert('RGB')).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; spill = g - np.maximum(r, b)
    alpha = np.clip(1 - (spill - 30) / 70, 0, 1)
    a[..., 1] = np.minimum(g, np.maximum(r, b) + 6)                                                 # no green fringe
    rgba = np.dstack([a, alpha * 255]).astype(np.uint8); im = Image.fromarray(rgba, 'RGBA')
    if xmax: im = im.crop((0, 0, int(xmax * im.width), im.height))
    im = im.crop(im.getbbox()); return ImageEnhance.Color(im).enhance(.9)
def stand(bg, cut, x, feet, height, shadow=True):
    """stand a cut-out on the photo: centre x and feet line as fractions of the frame, height as a fraction of H"""
    s = height * H / cut.height; c = cut.resize((max(1, int(cut.width * s)), max(1, int(cut.height * s))), Image.LANCZOS)
    px, py = int(x * W - c.width / 2), int(feet * H - c.height)
    fr = bg.convert('RGBA')
    if shadow:
        sh = Image.new('RGBA', fr.size); d = ImageDraw.Draw(sh); ew = c.width * .55
        d.ellipse([x * W - ew / 2, feet * H - ew * .09, x * W + ew / 2, feet * H + ew * .09], fill=(20, 12, 6, 120))
        sh = sh.filter(ImageFilter.GaussianBlur(14)); fr.alpha_composite(sh)
        ds = Image.new('RGBA', c.size); ds.putalpha(c.getchannel('A').point(lambda a: a * .28)); ds = ds.filter(ImageFilter.GaussianBlur(10))
        fr.alpha_composite(ds, (px + 14, py + 12))
    fr.alpha_composite(c, (px, py)); return fr.convert('RGB')
def photo(name, fx=.5, fy=.5, zoom=1.0):
    return cover(Image.open(os.path.join(HERE, 'assets', 'photos', name)).convert('RGB'), fx, fy, zoom)

# ---------------------------------------------------------------- the two shot lists (start time, picture builder)
CUTS = [0.0, 1.05, 2.85, 4.1, 5.3, 6.65, 8.7, 9.55, 10.9, 12.6, 13.95, 15.3]
def shots_ai():
    A1, A4, A9 = 'a1_pharaoh', 'a4_headrest', 'a9_bread'
    return [lambda: cover(ai_picture(A1, ['smug']), .5, .5, 1.0),                         # Ten weird things...
            lambda: cover(ai_picture(A1, ['shocked']), .47, .24, 2.3),                    # ...didn't know
            lambda: cover(ai_picture(A4, []), .5, .5, 1.0),                               # First, forget soft pillows
            lambda: cover(ai_picture(A4, []), .46, .33, 1.9),                             # They rested their heads...
            lambda: cover(ai_picture(A1, ['thinking']), .47, .3, 1.5),                    # ...curved headrests, made of wood
            lambda: cover(ai_picture(A1, ['pain']), .47, .22, 2.6),                       # some were even carved from stone
            lambda: cover(ai_picture(A9, ['smug', 'happy', 'happy']), .62, .2, 1.7),                        # Next, the pyramids...
            lambda: cover(ai_picture(A9, ['proud', 'smug', 'happy']), .38, .33, 1.8),                  # ...were not built by slaves
            lambda: cover(ai_picture(A9, ['happy', 'surprised', 'shocked']), .62, .36, 2.1),              # Archaeologists found...
            lambda: cover(ai_picture(A9, ['happy', 'happy', 'happy']), .7, .7, 2.3),                         # ...their bakeries
            lambda: cover(ai_picture(A9, ['happy', 'happy', 'blissful']), .5, .5, 1.0),               # They were paid workers
            lambda: cover(ai_picture(A9, ['blissful', 'happy', 'happy']), .3, .3, 2.0)]            # ...fed bread and beer
def shots_photo():
    return [lambda: stand(photo('giza_legray_1865.jpg', .55, .5, 1.12), cutout(0), .5, .93, .5),
            lambda: stand(photo('sphinx_teynard_1851.jpg', .64, .5, 1.05), cutout(1), .38, 1.28, 1.0),
            lambda: stand(photo('headrest_wood.jpg', .62, .5, 1.0), cutout(2), .66, .99, .55),
            lambda: photo('headrest_wood.jpg', .42, .35, 1.6),
            lambda: stand(photo('headrest_wood.jpg', .62, .55, 1.0), cutout(3), .78, .99, .6),
            lambda: stand(photo('headrest_stone_khentika.jpg', .62, .55, 1.0), cutout(4), .8, 1.0, .55),
            lambda: stand(photo('great_pyramid_dauzats.jpg', .5, .5, 1.0), cutout(5, xmax=.94), .345, .95, .28),
            lambda: stand(photo('giza_legray_1865b.jpg', .5, .5, 1.0), cutout(9), .5, .98, .6),
            lambda: stand(photo('great_pyramid_teynard_1851.jpg', .4, .5, 1.0), cutout(6), .7, .97, .55),
            lambda: stand(photo('meketre_bakers_brewers.jpg', .3, .55, 1.0), cutout(7), .78, 1.08, .62),
            lambda: stand(photo('giza_legray_1865.jpg', .3, .5, 1.0), cutout(8), .5, .96, .55),
            lambda: photo('meketre_bakery_box.jpg', .5, .5, 1.0)]

builders = shots_ai() if NAME == 'ai' else shots_photo()
items = [{'t': t, 'end': (CUTS + [T1])[i + 1], 'b': b} for i, (t, b) in enumerate(zip(CUTS, builders))]
for i, it in enumerate(items): it['mv'] = [(0, 0), (0, -.012), (.012 * (1 if i % 2 else -1), 0)][i % 3]
OUT = os.path.join(HERE, 'out'); os.makedirs(OUT, exist_ok=True)
if SHEET:
    ims = [it['b']() for it in items]; tw = 270; th = 480
    sheet = Image.new('RGB', (tw * 6, th * 2))
    for i, im in enumerate(ims): sheet.paste(im.resize((tw, th)), (i % 6 * tw, i // 6 * th))
    sheet.save(os.path.join(OUT, f'sheet_{NAME}.jpg'), quality=88); print('wrote sheet'); sys.exit()

def render(it, t, im):
    d = max(.3, it['end'] - it['t']); u = (t - it['t']) / d
    z = 1.0 + .045 * u + .05 * (1 - ease_out((t - it['t']) / .25))
    dx, dy = it['mv'][0] * u, it['mv'][1] * u; s = z * 1.04
    cx, cy = im.width / 2 - dx * W / s, im.height / 2 - dy * H / s
    return im.transform((W, H), Image.AFFINE, (1 / s, 0, cx - W / 2 / s, 0, 1 / s, cy - H / 2 / s), resample=Image.BILINEAR)
rng = np.random.default_rng(7)
grain = [rng.normal(0, 2.0, (H // 2, W // 2, 1)).astype(np.float32).repeat(2, 0).repeat(2, 1) for _ in range(6)]
out = os.path.join(OUT, f'sample_{NAME}.mp4')
ff = subprocess.Popen(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}',
    '-r', str(FPS), '-i', '-', '-t', str(T1), '-i', os.path.join(ROOT, 'out', 'mix.m4a'),
    '-af', f'afade=t=out:st={T1 - .45}:d=0.45', '-vf', f'fade=t=out:st={T1 - .45}:d=0.45,format=yuv420p',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out],
    stdin=subprocess.PIPE)
cur, pic = None, None
for f in range(round(T1 * FPS)):
    t = f / FPS; i = max(j for j, it in enumerate(items) if it['t'] <= t)
    if i != cur: cur, pic = i, items[i]['b']()
    fr = render(items[i], t, pic)
    for w in WHIPS:
        if -.1 <= t - w < .12:
            k = 1 - abs((t - w - .01) / .11); sh = int(80 * max(0, k))
            if sh > 0:
                arr = np.asarray(fr, np.float32); rr = range(-sh, sh + 1, max(1, sh // 6))
                fr = Image.fromarray(np.clip(sum(np.roll(arr, s_, axis=1) for s_ in rr) / len(rr), 0, 255).astype(np.uint8))
    fr = fr.convert('RGBA'); sec = sec_at(t)
    if 1 <= sec <= 10:
        u = ease_out((t - sec_start(sec)) / .18); im = num_img(sec); sc = 1.35 - .35 * u
        im2 = im.resize((max(1, int(im.width * sc)), max(1, int(im.height * sc))), Image.LANCZOS)
        fr.alpha_composite(im2, (int(60 + im.width / 2 - im2.width / 2), int(150 + im.height / 2 - im2.height / 2)))
    for c in CAPS:
        if c['t'] - .03 <= t < c['end']:
            im = cap_img(c['text']); u = ease_out((t - c['t'] + .03) / .1); sc = 1.18 - .18 * u
            im2 = im.resize((max(1, int(im.width * sc)), max(1, int(im.height * sc))), Image.LANCZOS)
            fr.alpha_composite(im2, (int(W / 2 - im2.width / 2), int(H * .64 - im2.height / 2))); break
    a = np.asarray(fr.convert('RGB'), np.float32) + grain[f // 2 % 6]
    ff.stdin.write(np.clip(a, 0, 255).astype(np.uint8).tobytes())
ff.stdin.close(); ff.wait(); print('wrote', out)
