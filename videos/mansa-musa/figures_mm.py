"""Props for the Mansa Musa map story, drawn in code in the kit's style (grey shapes -> halftone paper cut-outs).
People are generic cartoon figures identified only by a tag, never a likeness of a real person."""
import math
import numpy as np
from figures import Pic, lin, rad
from lib import font

SKIN = lambda cx, cy, r: rad(cx - r * 0.35, cy - r * 0.4, r * 1.6, 0.52, 0.3)   # darker skin tone in grey


def _face(p, cx, cy, rx, ry, skin, mood="calm", beard=False):
    face = p.ell(cx, cy, rx, ry, skin)
    for side in (-1, 1):
        ex, ey = cx + side * rx * 0.4, cy - ry * 0.12
        p.ell(ex, ey, rx * 0.17, ry * 0.07, 0.95)
        p.ell(ex + side * 1.5, ey + 1, rx * 0.075, rx * 0.075, 0.06)
        if mood == "sad": p.line([(ex - side * rx * .22, ey - ry * .22), (ex + side * rx * .2, ey - ry * .14)], 7, 0.12)
        else: p.line([(ex - rx * .22, ey - ry * .17), (ex + rx * .22, ey - ry * .2)], 7, 0.12)
    p.poly([(cx - rx * .08, cy - ry * .05), (cx - rx * .16, cy + ry * .28), (cx + rx * .16, cy + ry * .28), (cx + rx * .08, cy - ry * .05)], 0.3)
    if mood == "sad": p.line([(cx - rx * .3, cy + ry * .55), (cx, cy + ry * .45), (cx + rx * .3, cy + ry * .55)], 5, 0.1)
    elif mood == "laugh":
        p.ell(cx, cy + ry * .5, rx * .3, ry * .16, 0.08); p.ell(cx, cy + ry * .45, rx * .25, ry * .06, 0.95)
    else: p.line([(cx - rx * .28, cy + ry * .48), (cx, cy + ry * .56), (cx + rx * .28, cy + ry * .46)], 5, 0.1)
    if beard:
        b = p.poly([(cx - rx * .95, cy + ry * .1), (cx - rx * .8, cy + ry * .75), (cx - rx * .3, cy + ry * 1.15), (cx, cy + ry * 1.25),
                    (cx + rx * .3, cy + ry * 1.15), (cx + rx * .8, cy + ry * .75), (cx + rx * .95, cy + ry * .1), (cx + rx * .5, cy + ry * .62),
                    (cx, cy + ry * .7), (cx - rx * .5, cy + ry * .62)], lin(0, cy, 0, cy + ry * 1.2, 0.28, 0.16))
        p.grain_strokes(b, 140, 12, 0.08, 1, seed=int(cx), ang=math.pi / 2)
    return face


def _robe(p, w, h, top, v0=0.9, v1=0.62, folds=0.55):
    body = p.poly([(30, h), (60, top + 120), (150, top + 30), (w / 2 - 70, top), (w / 2 + 70, top), (w - 150, top + 30), (w - 60, top + 120), (w - 30, h)],
                  lin(0, top, 0, h, v0, v1))
    for x0 in (w * .25, w * .38, w * .62, w * .75):
        p.line([(x0, top + 140), (x0 + 12, top + 260), (x0 - 8, h)], 10, folds, blur=5)
    return body


# =============================================================== people
def mansa(mood="proud", orb=True):
    """A generic West African king: wide embroidered robe, gold crown, a piece of gold held up."""
    w, h = 700, 820; p = Pic(w, h); cx, cy = 350, 300
    _robe(p, w, h, 470)
    for y in (560, 640, 720):   # embroidery bands
        p.line([(250, y), (300, y + 12), (350, y), (400, y + 12), (450, y)], 6, 0.35)
    p.poly([(305, 400), (395, 400), (390, 480), (310, 480)], 0.4)          # neck
    _face(p, cx, cy, 98, 120, SKIN(cx, cy, 120), "sad" if mood == "sad" else "calm")
    # crown: gold band with rounded points
    p.poly([(250, 200), (450, 200), (444, 250), (256, 250)], lin(250, 0, 450, 0, 0.92, 0.6))
    for i, x in enumerate((262, 306, 350, 394, 438)):
        top = 120 if i == 2 else 140
        p.poly([(x - 22, 205), (x, top), (x + 22, 205)], lin(x - 22, 0, x + 22, 0, 0.95, 0.6)); p.ell(x, top, 10, 10, 0.97)
    for x in (280, 330, 370, 420): p.ell(x, 226, 9, 11, 0.2)
    pts = {"face": (cx, cy), "crown": (cx, 170)}
    if orb:
        p.poly([(520, 520), (585, 430), (625, 450), (570, 545)], lin(0, 430, 0, 545, 0.85, 0.65))   # raised arm
        p.ell(615, 420, 36, 32, SKIN(615, 420, 40))
        p.ell(618, 360, 52, 50, rad(600, 342, 70, 0.98, 0.55))                                     # the gold
        p.shape(lambda d, s: d.arc([570 * s, 312 * s, 666 * s, 408 * s], 200, 300, fill=255, width=int(5 * s)), 1.0, into_mask=False)
        pts["orb"] = (618, 360)
    g, m = p.done(); return g, m, pts


def sultan():
    """A generic Mamluk sultan: white turban, beard, dark robe."""
    w, h = 620, 760; p = Pic(w, h); cx, cy = 310, 300
    _robe(p, w, h, 450, 0.4, 0.22, 0.12)
    p.poly([(240, 450), (380, 450), (350, 760), (270, 760)], lin(0, 450, 0, 760, 0.85, 0.7))
    _face(p, cx, cy, 90, 112, rad(cx - 30, cy - 40, 170, 0.78, 0.55), "calm", beard=True)
    t = p.ell(cx, 190, 150, 92, lin(0, 100, 0, 280, 0.98, 0.78))                                # turban
    for k in range(5): p.line([(cx - 140, 165 + k * 22), (cx, 140 + k * 26), (cx + 140, 168 + k * 22)], 3, 0.6, blur=1)
    p.ell(cx, 120, 34, 30, lin(0, 90, 0, 150, 0.4, 0.2))
    g, m = p.done(); return g, m, {"face": (cx, cy)}


def traveller(mood="laugh"):
    """A generic 14th-century traveller with a turban and a staff."""
    w, h = 560, 760; p = Pic(w, h); cx, cy = 270, 290
    _robe(p, w, h, 440, 0.7, 0.45, 0.3)
    p.line([(470, 90), (440, 760)], 14, 0.2, into_mask=True)                                     # staff
    p.ell(455, 470, 40, 34, rad(450, 460, 50, 0.55, 0.32))                                       # hand
    _face(p, cx, cy, 86, 106, rad(cx - 30, cy - 40, 160, 0.72, 0.5), mood, beard=True)
    p.ell(cx, 190, 128, 76, lin(0, 120, 0, 260, 0.94, 0.72))
    for k in range(4): p.line([(cx - 120, 170 + k * 20), (cx, 150 + k * 24), (cx + 120, 172 + k * 20)], 3, 0.55, blur=1)
    g, m = p.done(); return g, m, {"face": (cx, cy)}


def prince():
    """A generic Mande prince or general: cap, cloak, spear."""
    w, h = 560, 780; p = Pic(w, h); cx, cy = 280, 300
    p.line([(470, 40), (450, 780)], 12, 0.22, into_mask=True)
    p.poly([(470, 40), (452, 110), (488, 110)], 0.15)
    _robe(p, w, h, 450, 0.55, 0.3, 0.2)
    p.poly([(140, 470), (420, 470), (400, 560), (160, 560)], lin(0, 470, 0, 560, 0.85, 0.6))     # sash
    _face(p, cx, cy, 92, 114, SKIN(cx, cy, 114), "calm")
    p.poly([(190, 215), (220, 140), (280, 115), (340, 140), (370, 215)], lin(0, 115, 0, 215, 0.3, 0.15))   # cap
    p.line([(190, 212), (370, 212)], 8, 0.8)
    g, m = p.done(); return g, m, {"face": (cx, cy)}


# =============================================================== things
def camel(load=True):
    w, h = 620, 470; p = Pic(w, h)
    v = lin(0, 80, 0, 460, 0.72, 0.45)
    for x0, x1 in ((175, 165), (225, 230), (420, 410), (468, 478)):
        p.line([(x0, 280), (x1, 450)], 24, 0.5, into_mask=True)
    p.ell(320, 250, 190, 85, v)                                                   # body
    p.ell(300, 170, 85, 70, v)                                                    # hump
    p.poly([(470, 230), (520, 110), (545, 70), (575, 90), (545, 135), (510, 250)], v)    # neck
    p.ell(575, 78, 45, 26, lin(540, 0, 620, 0, 0.75, 0.5))                       # head
    p.ell(590, 70, 5, 5, 0.05)
    p.line([(130, 230), (100, 300)], 10, 0.45, into_mask=True)                     # tail
    if load:
        for x in (230, 380):
            p.poly([(x - 55, 200), (x + 55, 200), (x + 60, 300), (x - 60, 300)], lin(0, 200, 0, 300, 0.95, 0.75))
            p.line([(x - 55, 230), (x + 55, 230)], 4, 0.4)
        p.poly([(220, 120), (380, 120), (390, 190), (210, 190)], lin(0, 120, 0, 190, 0.35, 0.2))   # saddle cloth
    g, m = p.done(); return g, m, {}


def ship():
    w, h = 520, 440; p = Pic(w, h)
    p.poly([(20, 300), (500, 300), (440, 390), (90, 390)], lin(0, 300, 0, 390, 0.55, 0.28))      # hull
    for y in (325, 350, 372): p.line([(50, y), (470, y)], 3, 0.2)
    p.line([(260, 40), (260, 300)], 10, 0.15, into_mask=True)                                      # mast
    p.poly([(270, 50), (430, 120), (420, 280), (270, 270)], lin(270, 0, 430, 0, 0.97, 0.75))      # sail
    p.poly([(250, 70), (120, 150), (130, 270), (250, 265)], lin(120, 0, 250, 0, 0.8, 0.95))
    p.poly([(262, 40), (300, 50), (262, 62)], 0.2)
    g, m = p.done(); return g, m, {}


def nugget(seed=1):
    w, h = 220, 180; p = Pic(w, h); r = np.random.default_rng(seed)
    pts = [(110 + math.cos(a) * 92 * r.uniform(.75, 1.05), 90 + math.sin(a) * 70 * r.uniform(.75, 1.05)) for a in np.linspace(0, 2 * math.pi, 11)[:-1]]
    p.poly(pts, rad(85, 65, 130, 0.98, 0.42))
    for _ in range(5):
        x, y = r.uniform(60, 160), r.uniform(50, 130); p.ell(x, y, r.uniform(6, 14), r.uniform(4, 9), 0.5, into_mask=False, opacity=0.6)
    p.ell(78, 58, 16, 10, 1.0, into_mask=False)
    g, m = p.done(); return g, m, {}


def salt():
    w, h = 300, 200; p = Pic(w, h)
    p.poly([(20, 60), (240, 30), (285, 150), (60, 185)], lin(0, 30, 0, 185, 0.97, 0.75))
    for k in range(6): p.line([(40 + k * 40, 60 - k * 5), (75 + k * 40, 180 - k * 5)], 2, 0.6)
    g, m = p.done(); return g, m, {}


def coin_mm(text, tone="gold"):
    w, h = 190, 190; p = Pic(w, h)
    hi, lo = (0.96, 0.45) if tone == "gold" else (0.98, 0.7)
    p.ell(95, 95, 88, 88, lin(0, 0, 190, 190, hi, lo))
    p.ell(95, 95, 70, 70, lin(0, 0, 190, 190, lo + 0.25, lo))
    p.shape(lambda d, s: d.ellipse([32 * s, 32 * s, 158 * s, 158 * s], outline=255, width=int(3 * s)), 0.35, into_mask=False)
    size = 26
    while font("serifb", size).getlength(text) > 104 and size > 12: size -= 1
    tw = font("serifb", size).getlength(text)
    p.shape(lambda d, s: d.text(((95 - tw / 2) * s, (95 - size * 0.62) * s), text, fill=255, font=font("serifb", size * s)), 0.25, into_mask=False)
    g, m = p.done(); return g, m, {}


def mosque():
    """A Sudano-Sahelian mud mosque: tapering walls, buttresses, a tower, wooden beams sticking out."""
    w, h = 640, 520; p = Pic(w, h)
    wall = lin(0, 160, 0, 500, 0.82, 0.6)
    p.poly([(30, 500), (60, 300), (580, 300), (610, 500)], wall)
    for x in range(80, 580, 60):
        p.poly([(x - 14, 500), (x - 8, 280), (x, 262), (x + 8, 280), (x + 14, 500)], lin(x - 14, 0, x + 14, 0, 0.9, 0.55))
    p.poly([(360, 500), (380, 120), (420, 70), (460, 120), (480, 500)], lin(380, 0, 480, 0, 0.88, 0.5))   # tower
    p.ell(420, 66, 18, 22, 0.6)
    r = np.random.default_rng(4)
    for y in range(150, 470, 42):     # torons: beams sticking out
        p.line([(378 - (y - 120) * 0.03, y), (350 - (y - 120) * 0.03, y + 4)], 6, 0.2, into_mask=True)
        p.line([(482 + (y - 120) * 0.0, y), (510, y + 4)], 6, 0.2, into_mask=True)
    for x in range(100, 560, 70):
        for y in (340, 410):
            p.line([(x, y), (x + 26, y + 3)], 5, 0.25, into_mask=True)
    p.poly([(250, 500), (250, 410), (290, 380), (330, 410), (330, 500)], 0.15)                       # door
    g, m = p.done(); return g, m, {}


def books():
    w, h = 380, 300; p = Pic(w, h)
    for i, (y, x0, x1, v) in enumerate([(220, 40, 340, 0.4), (160, 60, 330, 0.75), (105, 30, 300, 0.3), (55, 70, 320, 0.85)]):
        p.poly([(x0, y), (x1, y - 8), (x1 + 6, y + 50), (x0 + 6, y + 58)], lin(x0, 0, x1, 0, v, v * 0.7))
        p.line([(x0 + 10, y + 26), (x1 - 10, y + 18)], 3, 0.95 if v < 0.5 else 0.2)
    g, m = p.done(); return g, m, {}


def kora():
    """A kora: the West African harp-lute griots play (gourd body, long neck, many strings)."""
    w, h = 300, 560; p = Pic(w, h)
    p.line([(150, 20), (150, 420)], 14, 0.3, into_mask=True)
    p.ell(150, 430, 115, 110, rad(120, 400, 170, 0.85, 0.42))
    p.ell(150, 430, 70, 66, 0.9, opacity=0.5)
    for k in range(-5, 6): p.line([(150 + k * 3, 60), (150 + k * 9, 420)], 1.5, 0.15)
    for y in range(70, 360, 26): p.line([(140, y), (160, y)], 4, 0.25)
    g, m = p.done(); return g, m, {}


def gift():
    """Three loaves of bread, a piece of fried meat and a bowl of sour milk."""
    w, h = 560, 300; p = Pic(w, h)
    for x in (90, 190, 290):
        p.ell(x, 150, 70, 52, rad(x - 20, 130, 90, 0.95, 0.55)); p.line([(x - 40, 140), (x + 40, 136)], 3, 0.45)
    p.poly([(360, 200), (420, 150), (470, 160), (450, 230), (380, 240)], lin(0, 150, 0, 240, 0.5, 0.25))     # meat
    p.poly([(330, 230), (540, 230), (510, 290), (360, 290)], lin(0, 230, 0, 290, 0.6, 0.35))                  # bowl
    p.ell(435, 232, 105, 18, 0.97)
    g, m = p.done(); return g, m, {}


def old_map():
    """A 1375-style sea chart on parchment: wind lines, a coast, and a small king on a throne holding up gold."""
    w, h = 640, 460; p = Pic(w, h)
    r = np.random.default_rng(3)
    p.poly([(0, 0), (w, 0), (w, h), (0, h)], lin(0, 0, 0, h, 0.93, 0.86))
    for a in np.linspace(0, math.pi, 9):     # rhumb lines
        p.line([(320 - math.cos(a) * 700, 230 - math.sin(a) * 700), (320 + math.cos(a) * 700, 230 + math.sin(a) * 700)], 1.2, 0.55)
    coast = [(0, 120), (120, 110), (200, 140), (310, 120), (420, 150), (520, 130), (640, 150)]
    p.line(coast, 4, 0.25)
    for x in range(20, 620, 50): p.line([(x, 200 + r.uniform(-4, 4)), (x + 30, 200)], 2, 0.6)   # writing
    # the king on the throne, crown, gold held up (big: he is the point of the map)
    p.poly([(250, 440), (262, 250), (420, 250), (432, 440)], 0.5)                                 # throne back
    p.poly([(270, 440), (285, 300), (395, 300), (410, 440)], lin(0, 300, 0, 440, 0.3, 0.18))     # robe
    p.ell(340, 262, 40, 46, 0.32)                                                                  # head
    p.poly([(302, 232), (310, 196), (324, 222), (340, 190), (356, 222), (370, 196), (378, 232)], 0.85)   # crown
    p.line([(392, 340), (470, 262)], 12, 0.32)                                                     # arm
    p.ell(486, 244, 30, 30, rad(476, 234, 44, 0.98, 0.6))                                          # the gold
    p.shape(lambda d, s: d.ellipse([452 * s, 210 * s, 520 * s, 278 * s], outline=255, width=int(4 * s)), 0.2, into_mask=False)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    g, m = p.done()
    edge = np.minimum.reduce([xx, w - xx, yy, h - yy]); g = np.clip(g - 0.08 * np.clip(1 - edge / 40, 0, 1), 0, 1)
    return g, m, {"king": (340, 320), "gold": (486, 244)}


def manuscript():
    """An Arabic-style manuscript page (squiggle lines, wide margins)."""
    w, h = 420, 540; p = Pic(w, h); r = np.random.default_rng(8)
    p.poly([(0, 0), (w, 0), (w, h), (0, h)], lin(0, 0, 0, h, 0.94, 0.86))
    p.shape(lambda d, s: d.rectangle([30 * s, 30 * s, (w - 30) * s, (h - 30) * s], outline=255, width=int(4 * s)), 0.35, into_mask=False)
    for k in range(17):
        y = 70 + k * 26; x = w - 60
        while x > 60 + (r.uniform(0, 80) if k % 6 == 5 else 0):
            l = r.uniform(18, 50); p.line([(x, y + r.uniform(-3, 3)), (x - l * .4, y - 6), (x - l, y + 2)], 2.4, 0.2); x -= l + 10
    g, m = p.done(); return g, m, {"top": (210, 80)}
