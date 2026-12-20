"""Text layer for the Mr Eazi test, in the What If format: yellow "What if" hook with the name huge in white (first ~2 s,
also the cover frame), a green name pill, small yellow outlined captions at chest height. Writes 1080x1920 RGBA PNGs.
usage: python3 -I overlay.py <out_dir>"""
import os, sys
from PIL import Image, ImageDraw, ImageFont
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
HERE = os.path.dirname(os.path.abspath(__file__)); W, H, FPS, N = 1080, 1920, 24, 240
F9 = lambda s: ImageFont.truetype(f"{HERE}/fonts/Poppins-900-italic.ttf", s)
F8 = lambda s: ImageFont.truetype(f"{HERE}/fonts/Poppins-800-normal.ttf", s)
YEL, WHITE, INK = (255, 212, 0, 255), (255, 255, 255, 255), (0, 0, 0, 255)
CAPS = [(2.18, 2.74, "one morning,"), (2.74, 3.76, "and nobody knew"), (3.76, 4.6, "who he was?"),
        (4.75, 5.6, "Excuse me!"), (5.75, 6.5, "It's me."), (6.6, 7.45, "Mr Eazi!"), (7.6, 9.6, "She just shrugged.")]

def pop(t, t0, d=0.16):
    k = min(1, max(0, (t - t0) / d)); return 0.82 + 0.18 * (1 - (1 - k) ** 3) + 0.06 * (k < 1) * k

def draw_center(img, txt, y, font, fill, stroke, scale=1.0):
    big = Image.new("RGBA", (W, 500), (0, 0, 0, 0)); d = ImageDraw.Draw(big)
    d.text((W / 2, 250), txt, font=font, fill=fill, anchor="mm", stroke_width=stroke, stroke_fill=INK)
    if scale != 1.0:
        big = big.resize((int(W * scale), int(500 * scale)), Image.LANCZOS)
    img.alpha_composite(big, (int(W / 2 - big.width / 2), int(y - big.height / 2)))

def rich_line(img, parts, y, size):
    f = F9(size); d = ImageDraw.Draw(img)
    total = sum(d.textlength(p, font=f) for p, _ in parts)
    while total > 960: size -= 4; f = F9(size); total = sum(d.textlength(p, font=f) for p, _ in parts)
    x = W / 2 - total / 2
    for p, col in parts:
        d.text((x, y), p, font=f, fill=col, anchor="lm", stroke_width=9, stroke_fill=INK); x += d.textlength(p, font=f)

for i in range(N):
    t = i / FPS; img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    if t < 2.2:   # hook / cover
        s = pop(t, 0.0, 0.2)
        draw_center(img, "What if", 300, F9(150), YEL, 12, s)
        draw_center(img, "MR EAZI", 500, F9(230), WHITE, 16, pop(t, 0.12, 0.22))
        if t > 0.9 or i == 0:
            rich_line(img, [("woke up in ", WHITE), ("Lagos", YEL)], 1520, 92)
            rich_line(img, [("and ", WHITE), ("nobody knew him?", YEL)], 1635, 92)
    else:
        if t < 7.45:   # green name pill
            d = ImageDraw.Draw(img); f = F8(56); tw = d.textlength("MR EAZI", font=f)
            d.rounded_rectangle((W / 2 - tw / 2 - 40, 112, W / 2 + tw / 2 + 40, 188), radius=38, fill=(22, 163, 74, 255), outline=INK, width=5)
            d.text((W / 2, 150), "MR EAZI", font=f, fill=WHITE, anchor="mm")
        for t0, t1, txt in CAPS:
            if t0 <= t < t1:
                draw_center(img, txt, 1450, F8(78), YEL, 8, pop(t, t0, 0.12))
    img.save(f"{OUT}/o{i + 1:04d}.png")
print("overlay frames", N)
