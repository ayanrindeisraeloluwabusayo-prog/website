"""The king who broke Cairo: Mansa Musa's pilgrimage, 1324. One engraved map (West Africa to Arabia and Spain), a keyframed
camera, collage pieces pinned to places. Built on the map-story-collage kit (scene.py / lib.py / atlas.py structure).
Script: SCRIPT.md (approved). Places are real; distances are great-circle, computed (see SCRIPT.md notes)."""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
import math
import numpy as np, cv2
from lib import *
import figures as fg
import figures_mm as fm
import atlas
import scene as base

cue, STARTS, DUR = base.cue, base.STARTS, base.DUR
SFX = []


def sfx(name, at, vol=1.0): SFX.append((name, int(at), vol))


A = atlas
MIPS = YLAY = YS = None
PAPER = SPECKS = None
P = base.P

# places (lon, lat)
TIM = (-3.00, 16.77); GAO = (-0.04, 16.27); WAL = (-7.03, 17.29); CAI = (31.24, 30.04); MEC = (39.83, 21.42)
GRA = (-3.60, 37.18); PAL = (2.65, 39.57); KIR = (-7.5, 12.7); BAM = (-11.3, 13.6); BUR = (-9.0, 11.6); MALI_C = (-9.5, 13.8)
COAST = (-17.0, 14.6); SIJ = (-4.3, 31.3); SALTMINE = (-4.9, 23.6)
NIGER = [(-10.7, 10.2), (-9.3, 11.6), (-8.0, 12.6), (-6.3, 13.4), (-4.2, 14.5), (-3.6, 15.6), (-3.0, 16.6), (-1.5, 16.9), (-0.3, 16.9),
         (-0.04, 16.3), (1.2, 14.6), (2.1, 13.5)]
ROUTE = [TIM, (-0.6, 21.5), (4.5, 25.2), (11.0, 26.4), (18.5, 27.8), (25.0, 29.0), CAI]


# ------------------------------------------------------------------ camera
def C(lon, lat, z):
    x, y = A.M(lon, lat); return (x, y, z)


MALI_HOOK = C(-14, 16, 0.62); WIDE = C(10, 24, 0.42); WIDE2 = C(10, 24, 0.44); HOOK_MALI2 = C(-14, 15, 0.72)
KIRINA = C(-11.5, 13.2, 1.3); NIGERV = C(-7, 13.6, 0.75); GOLDF = C(-14, 12.6, 1.15); TRADE = C(-4, 24, 0.5)
WALTIM = C(-9, 16.4, 1.1); EMPIRE = C(-13, 14, 0.78)
COASTV = C(-26, 14.5, 0.7); OCEAN = C(-33, 15, 0.6); MUSAK = C(-13, 14.5, 0.95)
CAIROV = C(27.5, 29.4, 1.35); CAIROV2 = C(27.6, 29.5, 1.45); REDSEA = C(33.5, 26.3, 0.85); CAIRO3 = C(28, 29.5, 1.15)
BEND = C(-6, 15.6, 1.25); GRAPULL = C(-8, 27, 0.5); TIMB = C(-6.2, 16.0, 1.45); TIMB2 = C(-6.2, 16.0, 1.55)
MALID = C(-11, 14.5, 0.8); IBN = C(-8, 22, 0.52); MAJ = C(-3, 38.5, 1.1); MAJ2 = C(-3, 38.5, 1.18); WIDEMT = C(-4, 28, 0.5)
ENDW = C(10, 24, 0.42); ENDW2 = C(10, 24.5, 0.47)


def keys():
    s = STARTS
    return [(0, MALI_HOOK), (cue(0, "king", -2), MALI_HOOK), (cue(0, "cairo", -6), WIDE), (cue(0, "his", 0, 1), WIDE2),
            (cue(0, "mansa", -4), HOOK_MALI2), (s[1], HOOK_MALI2),
            (s[1] + 20, KIRINA), (cue(1, "his", -6, 2), KIRINA), (cue(1, "niger", -6), NIGERV), (cue(1, "gold", -10), GOLDF),
            (cue(1, "north", -4), GOLDF), (cue(1, "sahara", -2), TRADE), (cue(1, "desert", -6, 1), TRADE), (cue(1, "walata", -8), WALTIM),
            (cue(1, "by", -4), WALTIM), (cue(1, "biggest", -6), EMPIRE),
            (s[2], EMPIRE), (s[2] + 30, MUSAK), (cue(2, "the", -6, 1), MUSAK), (cue(2, "ocean", -6), COASTV), (cue(2, "so", -2), COASTV),
            (cue(2, "sailed", -4), OCEAN), (cue(2, "musa", -8, 1), OCEAN), (cue(2, "became", -6), MUSAK),
            (s[3], MUSAK), (cue(3, "pilgrimage", -8), WIDE), (cue(3, "towns", 0), WIDE2),
            (s[4], WIDE2), (s[4] + 30, CAIROV), (cue(4, "before", -6), CAIROV2),
            (s[5], CAIROV2), (s[5] + 26, REDSEA), (cue(5, "then", -4), REDSEA), (cue(5, "richest", -6), CAIRO3), (cue(5, "story", -8), CAIRO3),
            (cue(5, "travelled", -6), WIDE),
            (s[6], WIDE), (s[6] + 26, BEND), (cue(6, "tradition", -8), BEND), (cue(6, "granada", -12), GRAPULL), (cue(6, "mosque", -34), GRAPULL), (cue(6, "mosque", -6), TIMB),
            (cue(6, "over", -2), TIMB2),
            (s[7], TIMB2), (s[7] + 24, MALID), (cue(7, "1352", -10), IBN), (cue(7, "himself", -2), IBN), (cue(7, "by", 10), MALID), (cue(7, "and", -26, 1), MALID), (cue(7, "and", 4, 1), MAJ),
            (cue(7, "majorca", -34, 1), MAJ), (cue(7, "majorca", -4, 1), WIDEMT), (cue(7, "gold", -34, 3), WIDEMT), (cue(7, "gold", -6, 3), MAJ2),
            (s[8], MAJ2), (s[8] + 30, ENDW), (DUR, ENDW2)]


KEYS = []


def cam(f):
    for (f0, a), (f1, b) in zip(KEYS, KEYS[1:]):
        if f0 <= f <= f1:
            t = ease((f - f0) / max(1, f1 - f0))
            z = math.exp(math.log(a[2]) + (math.log(b[2]) - math.log(a[2])) * t)
            return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, z)
    return KEYS[-1][1]


def S(lon, lat, c, dx=0, dy=0):
    x, y = A.M(lon, lat)
    return ((x - c[0]) * c[2] + W / 2 + dx, (y - c[1]) * c[2] + H / 2 + dy)


def draw_map(cv, c, f):
    cx, cy, z = c
    L = int(min(3, max(0, math.floor(math.log2(1 / z) + 0.15))))
    sL = 0.5 ** L; Az = z / sL
    Mx = np.float32([[Az, 0, W / 2 - cx * z], [0, Az, H / 2 - cy * z]])
    g = cv2.warpAffine(MIPS[L], Mx, (W, H), flags=cv2.INTER_LINEAR, borderValue=255).astype(np.float32) / 255
    cv[:] = BOARD[None, None] * g[..., None] + INK[None, None] * (1 - g[..., None])
    My = np.float32([[z * 2, 0, W / 2 - cx * z], [0, z * 2, H / 2 - cy * z]])
    sh = None
    for layer, t0, (lat_lo, lat_hi) in ((YLAY[0], cue(0, "mali", -4), (9.4, 18.2)), (YLAY[1], cue(6, "mali", -6), (12.8, 17.6))):
        if f < t0: continue
        a = cv2.warpAffine(layer, My, (W, H), flags=cv2.INTER_LINEAR, borderValue=0)
        if a.max() <= 0: continue
        if sh is None: sh = cv2.warpAffine(YS, My, (W, H), flags=cv2.INTER_LINEAR, borderValue=1)
        p = min(1, (f - t0) / 16)
        if p < 1:   # paint sweeps south to north
            y_lo = A.M(0, lat_lo)[1]; y_hi = A.M(0, lat_hi)[1]; thr = y_lo + (y_hi - y_lo) * p
            ys = (np.arange(H, dtype=np.float32) - H / 2) / z + cy
            a = a * np.clip((ys[:, None] - thr) / 40 + 0.5, 0, 1)
        a = (a * 0.9)[..., None]
        col = YEL[None, None] / 255 * sh[..., None]
        cv[:] = cv * (1 - a) + cv * col * a


# ------------------------------------------------------------------ elements
def E(kind, at, **k):
    k.update(kind=kind, at=int(at)); return k


def anchor(el, c):
    if "ll" in el: return S(*el["ll"], c, el.get("dx", 0), el.get("dy", 0))
    return el["x"], el["y"]


def bez_point(pts, t):
    sp = spline(pts, 30); L = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(sp, axis=0).T))])
    s = t * L[-1]; i = int(np.clip(np.searchsorted(L, s), 1, len(sp) - 1))
    k = (s - L[i - 1]) / max(1e-6, L[i] - L[i - 1]); p = sp[i - 1] + (sp[i] - sp[i - 1]) * k
    d = sp[i] - sp[i - 1]; return p, math.degrees(math.atan2(-d[1], d[0]))


def draw_el(el, cv, f, c):
    at = el["at"]
    if f < at or f >= el.get("until", 10 ** 9): return
    t = f - at; key = el["id"]
    bx, by, br = boil(key, f, el.get("boil", 1.3))
    k = el["kind"]
    if k in ("piece", "sheet", "fig", "clip"):
        x, y = anchor(el, c)
        if x < -500 or x > W + 500 or y < -500 or y > H + 500: return
        if k == "piece": img = P[el["name"]]["img"]
        elif k == "sheet": img = base.plain_sheet(el["w"], el["h"], el.get("seed", 3), el.get("color", "beige"))
        elif k == "clip": img = base.clipping(el["head"], el["dek"], el["body"], el.get("w", 400), el.get("seed", 4))
        else: img = base.fig_tag(el["text"], el.get("size", 24))
        sc = (slap(t) if el.get("slap", True) else 1.0) * el.get("scale", 1.0)
        place(cv, img, x + bx, y + by, el.get("ang", 0) + br, sc)
    elif k == "mover":
        pts = [S(lo, la, c) for lo, la in el["path"]]
        p = ease((f - at) / (el["end"] - at)); pos, ang = bez_point(pts, min(1, p))
        img = P[el["name"]]["img"]
        place(cv, img, pos[0] + bx + el.get("dx", 0), pos[1] + by + el.get("dy", 0), el.get("ang", 0) + math.sin(t / 3) * 3, slap(t))
    elif k == "title":
        x, y = anchor(el, c); n = int(t * el.get("cps", 1.0)) + 1
        draw_text(cv, el["text"], x, y, el.get("font", "serif"), el["size"], n=n, spacing=el.get("sp", 0), anchor=el.get("anchor", "lt"))
    elif k == "note":
        x, y = anchor(el, c); lines = el["text"].split("\n"); n = int(t * 1.3) + 1
        for i, l in enumerate(lines):
            draw_text(cv, l, x + bx * .5, y + i * el["size"] * 1.05 + by * .5, "marker", el["size"], n=n, ang=el.get("ang", 0))
            n -= len(l)
            if n <= 0: break
    elif k == "ink":
        dur = el.get("dur", 12); frac = min(1.0, (t + 1) / dur)
        if "path" in el:
            pts = [S(lo, la, c) for lo, la in el["path"]]
            st = [spline(pts, 30)]
            if el.get("arrow"): st = arrow_strokes(st[0], el.get("head", 26))
        elif "circle" in el:
            x, y = S(*el["circle"], c, el.get("dx", 0), el.get("dy", 0)); rx, ry = el["r"]
            st = [ellipse_pts(x, y, rx, ry, seed=el.get("seed", 1))]
        elif "cross" in el:
            x, y = S(*el["cross"], c, el.get("dx", 0), el.get("dy", 0)); r = el.get("r", 22)
            st = [np.array([(x - r, y - r), (x + r, y + r)]), np.array([(x + r, y - r), (x - r, y + r)])]
        elif "wave" in el:     # an ocean current: wavy arrow in screen space from a lon/lat start
            x0, y0 = S(*el["wave"], c); L = el.get("len", 320); amp = el.get("amp", 14)
            pts = [(x0 - L * i / 16, y0 + amp * math.sin(i * 1.2) + i * el.get("drop", 4)) for i in range(17)]
            st = arrow_strokes(spline(pts, 8), 24)
        else:
            st = [spline(el["pts"], 20)]
        ink(cv, st, frac, f, weight=el.get("w", 5), key=key, color=el.get("color", INK), kind=el.get("style", "marker"), dashed=el.get("dashed", False))
    elif k == "ransom":
        x, y = anchor(el, c)
        ransom(cv, el["text"], x, y, el["size"], f, at, seed=el.get("seed", 3), every=el.get("every", 3))


def card(b, lines, until, h=None, note=None, fig=None):
    """Title card, top-left: a beige sheet with typed serif lines (one card per chapter)."""
    s = STARTS[b]
    h = h or (90 + len(lines) * 78 + (100 if note else 0))
    els = [E("sheet", s, x=330, y=40 + h / 2, w=560, h=h, seed=80 + b, ang=-1.2, until=until),
           E("fig", s + 2, x=110, y=72, text=fig or f"FIG. {b + 1:02d}", until=until)]
    for i, (text, at) in enumerate(lines):
        els.append(E("title", at, x=78, y=100 + i * 78, text=text, size=68, until=until))
    if note:
        els.append(E("note", note[1], x=90, y=100 + len(lines) * 78 + 4, text=note[0], size=64, ang=-3, until=until))
    return els


def tag(at, ll, text, dx=0, dy=60, until=None, size=24, ang=0):
    return E("fig", at, ll=ll, dx=dx, dy=dy, text=text, size=size, ang=ang, until=until)


def build():
    global MIPS, YLAY, YS, KEYS
    base.build_pieces()
    for name, pic, sc, kw in [("mansa", fm.mansa(), 0.3, {}), ("mansa_l", fm.mansa(), 0.42, {}), ("mansa_plain", fm.mansa(orb=False), 0.3, {}),
                              ("sultan", fm.sultan(), 0.33, {}), ("trav", fm.traveller("calm"), 0.3, {}), ("trav_laugh", fm.traveller("laugh"), 0.36, {}),
                              ("trav_s", fm.traveller("calm"), 0.17, {}), ("prince", fm.prince(), 0.3, {}), ("camel", fm.camel(), 0.26, {}),
                              ("camel_s", fm.camel(), 0.17, {}), ("ship", fm.ship(), 0.2, {}), ("ship_s", fm.ship(), 0.14, {}),
                              ("nugget", fm.nugget(1), 0.42, {}), ("nugget2", fm.nugget(2), 0.34, {}), ("nugget3", fm.nugget(3), 0.3, {}),
                              ("salt", fm.salt(), 0.4, {}), ("coin_g", fm.coin_mm("1 MITHQAL"), 0.62, {}), ("coin_s", fm.coin_mm("DIRHAM", "silver"), 0.5, {}),
                              ("coin_gs", fm.coin_mm("GOLD"), 0.4, {}), ("mosque", fm.mosque(), 0.5, {}), ("books", fm.books(), 0.42, {}),
                              ("kora", fm.kora(), 0.34, {}), ("gift", fm.gift(), 0.6, {}), ("bag_empty", fg.money_bag(True), 0.5, {}),
                              ("bag_full", fg.money_bag(False), 0.42, {}), ("crown", fg.crown(), 0.42, {}),
                              ("oldmap", fm.old_map(), 0.95, dict(ht=False, tint=CREAM)), ("ms", fm.manuscript(), 0.36, dict(ht=False, tint=CREAM)),
                              ("ms_s", fm.manuscript(), 0.16, dict(ht=False, tint=CREAM))]:
        P[name] = base.piece_from(pic, sc, **kw)
    MIPS, YLAY, YS = atlas.build()
    KEYS = keys()
    s = STARTS; els = []

    # ================= FIG 01: the hook ================================================================
    e = s[1]
    els += card(0, [("The king who", 4), ("broke Cairo.", cue(0, "cairo", -4))], e)
    els += [
        E("ransom", cue(0, "1324", -4), ll=MALI_C, dx=420, dy=40, text="1324", size=120, seed=5, every=4, until=cue(0, "cairo", -8)),
        E("ink", cue(0, "rode", -4), path=[MALI_C, (0, 22), (12, 28.5), CAI], dashed=True, arrow=True, w=5,
          dur=cue(0, "cairo", 0) - cue(0, "rode", -4), until=cue(0, "mansa", -6)),
        E("ink", cue(0, "cairo", 2), circle=CAI, r=(46, 36), seed=3, w=5, dur=10, until=cue(0, "mansa", -6)),
        tag(cue(0, "cairo", 6), CAI, "CAIRO", dx=0, dy=58, until=cue(0, "mansa", -6)),
        E("ink", cue(0, "mecca", -6), path=[CAI, (36.5, 26.5), MEC], dashed=True, arrow=True, w=5, dur=14, until=cue(0, "mansa", -6)),
        tag(cue(0, "mecca", 2), MEC, "MECCA", dx=70, dy=50, until=cue(0, "mansa", -6)),
        E("note", cue(0, "passing", -2), ll=CAI, dx=-60, dy=-170, text="just passing\nthrough...", size=52, ang=-4, until=cue(0, "mansa", -6)),
        E("piece", cue(0, "gold", -4), name="bag_full", ll=CAI, dx=150, dy=-70, ang=8, until=cue(0, "mansa", -6)),
        E("piece", cue(0, "money", -2), name="coin_gs", ll=CAI, dx=-150, dy=40, ang=-8, until=cue(0, "mansa", -6)),
        E("piece", cue(0, "felt", -2), name="coin_gs", ll=CAI, dx=-90, dy=110, ang=14, until=cue(0, "mansa", -6)),
        E("piece", cue(0, "years", -2), name="coin_gs", ll=CAI, dx=-200, dy=130, ang=-20, until=cue(0, "mansa", -6)),
        E("piece", cue(0, "mansa", -2), name="mansa_l", ll=MALI_C, dx=330, dy=-60, until=e),
        tag(cue(0, "musa", 4), MALI_C, "MANSA MUSA", dx=330, dy=130, until=e, size=28),
        tag(cue(0, "mali", 4), MALI_C, "THE MALI EMPIRE (APPROX.)", dx=-20, dy=150, until=e),
        E("note", cue(0, "where", -4), ll=MALI_C, dx=380, dy=-300, text="but where did\nall that gold\ncome from?", size=48, ang=3, until=e),
    ]

    # ================= FIG 02: an empire built on gold ===================================================
    e = s[2]; b = 1
    els += card(b, [("An empire", s[b] + 6), ("built on gold.", cue(b, "gold", -4))], e)
    end_k = cue(b, "his", -8, 2)
    els += [
        E("piece", cue(b, "prince", -4), name="prince", ll=KIR, dx=210, dy=-120, until=end_k),
        tag(cue(b, "sundiata", 2), KIR, "SUNDIATA KEITA", dx=210, dy=40, until=end_k, size=26),
        E("ink", cue(b, "battle", -2), cross=KIR, r=20, w=7, dur=6, until=end_k),
        tag(cue(b, "kirina", -2), KIR, "KIRINA, c. 1235", dx=-60, dy=60, until=end_k),
        E("piece", cue(b, "griots", -2), name="kora", ll=KIR, dx=450, dy=-60, ang=8, until=end_k),
        E("note", cue(b, "still", -2), ll=KIR, dx=360, dy=110, text="still sung\ntoday.", size=52, ang=-4, until=end_k),
        E("ink", cue(b, "niger", -4), path=NIGER, w=28, color=YEL, style="highlight", dur=24, until=cue(b, "gold", -10)),
        tag(cue(b, "river", 0), (-3.6, 15.6), "THE NIGER RIVER", dx=170, dy=0, until=cue(b, "gold", -10)),
        E("piece", cue(b, "bambuk", -4), name="nugget", ll=BAM, dx=0, dy=-50, ang=-6, until=cue(b, "north", -4)),
        tag(cue(b, "bambuk", 2), BAM, "BAMBUK GOLD", dx=0, dy=40, until=cue(b, "north", -4)),
        E("piece", cue(b, "bure", -4), name="nugget2", ll=BUR, dx=10, dy=-46, ang=10, until=cue(b, "north", -4)),
        tag(cue(b, "bure", 2), BUR, "BURE GOLD", dx=10, dy=40, until=cue(b, "north", -4)),
        E("piece", cue(b, "fields", -2), name="nugget3", ll=BAM, dx=230, dy=10, ang=20, until=cue(b, "north", -4)),
        tag(cue(b, "sahara", 0), (6, 25.5), "THE SAHARA", dx=0, dy=-70, until=cue(b, "desert", -6, 1)),
        tag(cue(b, "europe", -2), (10, 44), "EUROPE", dx=0, dy=0, until=cue(b, "desert", -6, 1)),
        E("ink", cue(b, "they", -2), path=[(-5.5, 17), (-5.8, 24), (-5.2, 30.5), (-3.5, 35)], arrow=True, w=6, dur=14, until=cue(b, "desert", -6, 1)),
        E("piece", cue(b, "gold", -4, 1), name="nugget2", ll=(-5.8, 26), dx=-80, dy=0, until=cue(b, "desert", -6, 1)),
        tag(cue(b, "gold", 0, 1), (-5.8, 26), "GOLD GOES NORTH", dx=-80, dy=70, until=cue(b, "desert", -6, 1)),
        E("ink", cue(b, "salt", -6), path=[(1.5, 31), (1.0, 26), (0.6, 21.5), (-0.5, 17.6)], arrow=True, w=6, dur=14, until=cue(b, "desert", -6, 1)),
        E("piece", cue(b, "salt", -2), name="salt", ll=(1.0, 26), dx=90, dy=-10, ang=6, until=cue(b, "desert", -6, 1)),
        tag(cue(b, "salt", 4), (1.0, 26), "SALT GOES SOUTH", dx=100, dy=70, until=cue(b, "desert", -6, 1)),
        E("mover", cue(b, "camel", -4), end=cue(b, "north", 10, 2), name="camel_s", path=[(-4.5, 17.5), (-5.4, 23), (-5.0, 29), (-3.8, 33.5)],
          until=cue(b, "desert", -6, 1)),
        E("mover", cue(b, "crossed", -2), end=cue(b, "north", 14, 2), name="camel_s", path=[(1.4, 30.5), (0.8, 25), (0.2, 20.5), (-0.6, 17.8)],
          until=cue(b, "desert", -6, 1)),
        E("note", cue(b, "months", -2), ll=(6, 21), dx=60, dy=0, text="for months.", size=56, ang=-4, until=cue(b, "desert", -6, 1)),
        E("ink", cue(b, "walata", -2), circle=WAL, r=(40, 32), seed=5, w=5, dur=10, until=cue(b, "by", -4)),
        tag(cue(b, "walata", 2), WAL, "WALATA", dx=0, dy=-60, until=cue(b, "by", -4)),
        E("ink", cue(b, "timbuktu", -2), circle=TIM, r=(46, 36), seed=6, w=5, dur=10, until=cue(b, "by", -4)),
        tag(cue(b, "timbuktu", 2), TIM, "TIMBUKTU", dx=0, dy=60, until=cue(b, "by", -4)),
        E("piece", cue(b, "rich", -4), name="bag_full", ll=TIM, dx=170, dy=-60, ang=6, until=cue(b, "by", -4)),
        E("ink", cue(b, "biggest", -2), circle=MALI_C, r=(250, 160), seed=7, w=6, dur=14, until=e),
        E("note", cue(b, "empires", 2), ll=MALI_C, dx=330, dy=-210, text="huge.", size=80, ang=-6, until=e),
    ]

    # ================= FIG 03: the king who sailed away ==================================================
    e = s[3]; b = 2
    els += card(b, [("The king who", s[b] + 6), ("sailed away.", cue(b, "ocean", -4))], e)
    out_t0, out_t1 = cue(b, "ships", -6), cue(b, "only", -2)
    els += [
        E("note", cue(b, "not", -2), ll=MALI_C, dx=260, dy=-170, text="plot twist:", size=60, ang=-4, until=cue(b, "the", -6, 1)),
        E("piece", cue(b, "story", -4), name="ms", ll=MALI_C, dx=330, dy=40, ang=4, until=cue(b, "the", -6, 1)),
        tag(cue(b, "cairo", -2), MALI_C, "MUSA'S OWN STORY", dx=330, dy=170, until=cue(b, "the", -6, 1)),
        E("piece", cue(b, "king", 0, 1), name="crown", ll=COAST, dx=120, dy=-160, ang=-6, until=cue(b, "musa", -8, 1)),
        tag(cue(b, "before", 0), COAST, "THE KING BEFORE MUSA", dx=120, dy=-60, until=cue(b, "musa", -8, 1)),
        E("ransom", cue(b, "two", -2), ll=COAST, dx=-260, dy=-190, text="200", size=110, seed=6, every=4, until=cue(b, "so", -4)),
        tag(cue(b, "ships", 2), COAST, "SHIPS", dx=-260, dy=-110, until=cue(b, "so", -4), size=26),
    ]
    for i, (dy0, la) in enumerate([(0, 13.0), (0, 14.6), (0, 16.2), (0, 11.8)]):
        els.append(E("mover", out_t0 + i * 6, end=out_t1 + 30 + i * 6, name="ship_s", path=[(-17.5, la), (-26, la + 0.6), (-36, la + 0.4)], until=out_t1 + 34 + i * 6))
    els += [
        E("mover", cue(b, "one", -2), end=cue(b, "back", 10), name="ship", path=[(-33, 15), (-25, 14.8), (-18.5, 14.7)], until=cue(b, "so", -4)),
        E("note", cue(b, "back", 2), ll=COAST, dx=-150, dy=110, text="just one.", size=52, ang=-3, until=cue(b, "so", -4)),
        E("ink", cue(b, "current", -4), wave=(-24, 18), len=360, amp=12, drop=5, w=5, dur=16, until=cue(b, "so", -4)),
        E("ink", cue(b, "river", -4), wave=(-26, 12.5), len=330, amp=12, drop=4, w=5, dur=16, until=cue(b, "so", -4)),
        tag(cue(b, "sea", -2), (-31, 16.5), "\"A RIVER IN THE SEA\"", dx=0, dy=-70, until=cue(b, "so", -4)),
        E("ransom", cue(b, "two", -2, 1), ll=COAST, dx=-330, dy=-190, text="2,000", size=110, seed=7, every=3, until=cue(b, "musa", -8, 1)),
        tag(cue(b, "more", 0), COAST, "MORE SHIPS", dx=-330, dy=-110, until=cue(b, "musa", -8, 1), size=26),
        E("piece", cue(b, "sailed", -2), name="crown", ll=(-30, 14.5), dx=0, dy=-120, ang=6, until=cue(b, "musa", -8, 1)),
    ]
    for i in range(6):
        la = 11.5 + i * 1.1
        els.append(E("mover", cue(b, "ships", -4, 1) + i * 4, end=cue(b, "back", 0, 1) + i * 4, name="ship_s",
                     path=[(-17.6, la), (-30, la + 0.4), (-46, la + 0.2)], until=cue(b, "back", 6, 1) + i * 4))
    els += [
        E("note", cue(b, "never", -2), ll=(-40, 15), dx=0, dy=-60, text="?", size=150, ang=-6, until=cue(b, "musa", -8, 1)),
        E("piece", cue(b, "musa", -2, 1), name="mansa", ll=MALI_C, dx=300, dy=-80, until=e),
        tag(cue(b, "became", 0), MALI_C, "MANSA MUSA", dx=300, dy=80, until=e, size=28),
        tag(cue(b, "1312", -4), MALI_C, "KING FROM c. 1312", dx=300, dy=124, until=e),
        E("note", cue(b, "nobody", -2), ll=MALI_C, dx=330, dy=-330, text="what happened\nto the fleet?", size=50, ang=-3, until=e),
        E("piece", cue(b, "record", -6), name="ms_s", ll=MALI_C, dx=-190, dy=40, ang=-6, until=e),
        tag(cue(b, "record", 0), MALI_C, "THE ONLY RECORD", dx=-190, dy=130, until=e),
    ]

    # ================= FIG 04: the caravan ==============================================================
    e = s[4]; b = 3
    els += card(b, [("The caravan.", s[b] + 6)], e, note=("Mali to Mecca", cue(b, "pilgrimage", -4)))
    els += [
        E("ink", cue(b, "pilgrimage", -2), path=[MALI_C, (5, 21), (22, 27.5), CAI, (36.5, 26.5), MEC], dashed=True, w=4, dur=20, until=cue(b, "from", -6)),
        tag(cue(b, "mecca", 0), MEC, "MECCA", dx=70, dy=50, until=e),
        E("ransom", cue(b, "1324", -4), ll=TIM, dx=40, dy=130, text="1324", size=100, seed=8, every=4, until=cue(b, "historians", -2)),
        E("sheet", cue(b, "historians", 0), x=1300, y=900, w=900, h=230, seed=33, ang=1.0, until=cue(b, "from", -6)),
        E("ransom", cue(b, "sixty", -2), x=1300, y=880, text="60,000", size=120, seed=9, every=3, until=cue(b, "from", -6)),
        E("title", cue(b, "people", -2), x=1300, y=960, text="PEOPLE (ESTIMATE)", size=30, font="elite", sp=3, cps=2, anchor="mt", until=cue(b, "from", -6)),
        E("piece", cue(b, "officials", -2), name="prince", ll=TIM, dx=230, dy=-150, ang=-3, until=cue(b, "from", -6)),
        E("piece", cue(b, "traders", -4), name="bag_full", ll=TIM, dx=420, dy=-110, ang=6, until=cue(b, "from", -6)),
        E("piece", cue(b, "camels", -4), name="camel", ll=TIM, dx=620, dy=-140, ang=-2, until=cue(b, "from", -6)),
        E("ink", cue(b, "timbuktu", -4), circle=TIM, r=(34, 28), seed=8, w=5, dur=8, until=e),
        E("ink", cue(b, "cairo", -2), path=[TIM, CAI], dashed=True, w=5, dur=16, until=e),
        tag(cue(b, "three", -2), (14, 23.5), "≈ 3,800 KM AS THE CROW FLIES", dx=0, dy=-50, until=cue(b, "caravan", -4, 1), size=24, ang=-14),
        E("note", cue(b, "caravan", -2, 1), ll=(14, 23.5), dx=-60, dy=-200, text="a caravan is\nnot a crow.", size=52, ang=-4, until=e),
        E("ink", cue(b, "took", -4), path=ROUTE, w=6, dur=30, until=e),
        E("mover", cue(b, "took", -2), end=cue(b, "sahara", 20), name="camel_s", path=ROUTE, until=e),
        tag(cue(b, "months", -2), (11.0, 26.4), "MONTHS", dx=30, dy=90, until=e, size=26),
    ]
    for i, ll in enumerate([(-0.6, 21.5), (4.5, 25.2), (11.0, 26.4), (18.5, 27.8), (25.0, 29.0)]):
        els.append(E("ink", cue(b, "wells", -2) + i * 6, circle=ll, r=(10, 8), seed=20 + i, w=5, dur=6, until=e))

    # ================= FIG 05: Cairo ====================================================================
    e = s[5]; b = 4
    els += card(b, [("Cairo,", s[b] + 6), ("1324.", cue(b, "1324", -2))], e)
    els += [
        E("ink", cue(b, "cairo", -2), circle=CAI, r=(52, 40), seed=9, w=5, dur=10, until=e),
        tag(cue(b, "cairo", 4), CAI, "CAIRO", dx=0, dy=64, until=e),
        E("note", cue(b, "biggest", -2), ll=CAI, dx=-300, dy=170, text="a mega-city.", size=52, ang=-4, until=cue(b, "sultan", -4)),
        E("piece", cue(b, "sultan", -2), name="sultan", ll=CAI, dx=330, dy=-90, until=cue(b, "then", -6)),
        tag(cue(b, "alnasir", -2), CAI, "SULTAN AL-NASIR MUHAMMAD", dx=330, dy=80, until=cue(b, "then", -6)),
        E("piece", cue(b, "musa", -6), name="mansa_plain", ll=CAI, dx=-270, dy=-60, until=cue(b, "then", -6)),
        tag(cue(b, "musa", 0), CAI, "MANSA MUSA", dx=-270, dy=100, until=cue(b, "then", -6)),
        E("note", cue(b, "pray", -4), ll=CAI, dx=-560, dy=-230, text="\"I came\nto pray.\"", size=54, ang=-4, until=cue(b, "in", -6, 3)),
        E("note", cue(b, "bowing", -4), ll=CAI, dx=40, dy=-300, text="bow? no.", size=56, ang=4, until=cue(b, "in", -6, 3)),
        E("ink", cue(b, "met", -6), path=[(CAI[0] - 3.6, CAI[1] + 0.2), (CAI[0], CAI[1] + 1.4), (CAI[0] + 3.6, CAI[1] + 0.2)], w=5, dur=10, until=cue(b, "then", -6)),
        E("note", cue(b, "met", 0), ll=CAI, dx=-60, dy=-240, text="they met.", size=52, ang=-3, until=cue(b, "then", -6)),
        E("piece", cue(b, "giving", -4), name="mansa", ll=CAI, dx=-330, dy=-50, until=cue(b, "before", -6)),
    ]
    for i, (dx, dy, a) in enumerate([(-60, -150, -10), (70, -40, 12), (170, -160, -4), (260, 40, 18), (380, -110, -14), (40, 120, 6)]):
        els.append(E("piece", cue(b, "gift", -6) + i * 4, name="coin_gs", ll=CAI, dx=dx, dy=dy, ang=a, until=cue(b, "before", -6)))
    els += [
        E("piece", cue(b, "alumari", -4), name="ms", ll=CAI, dx=360, dy=-210, ang=5, until=cue(b, "before", -6)),
        tag(cue(b, "alumari", 2), CAI, "AL-UMARI, A CAIRO OFFICIAL", dx=360, dy=-80, until=cue(b, "before", -6)),
        E("piece", cue(b, "markets", -4), name="bag_full", ll=CAI, dx=190, dy=170, ang=-8, until=cue(b, "before", -6)),
        E("note", cue(b, "see", -2), ll=CAI, dx=-120, dy=230, text="he wasn't there:\nhe asked people\nwho were.", size=44, ang=-3, until=cue(b, "before", -6)),
        E("note", cue(b, "same", -2), ll=CAI, dx=420, dy=60, text="same story.", size=50, ang=4, until=cue(b, "before", -6)),
        E("sheet", cue(b, "before", -4), x=1250, y=830, w=1060, h=330, seed=44, ang=-0.8, until=e),
        E("piece", cue(b, "mithqal", -6), name="coin_g", x=860, y=830, ang=-6, until=e),
        E("title", cue(b, "worth", -2), x=760, y=690, text="BEFORE:", size=30, font="elite", sp=3, cps=2, until=e),
        E("ransom", cue(b, "twentyfive", -2), x=1060, y=850, text="25", size=110, seed=10, every=4, until=e),
        E("piece", cue(b, "dirhams", -6), name="coin_s", x=1230, y=850, ang=8, until=e),
        E("title", cue(b, "after", -2), x=1380, y=690, text="AFTER:", size=30, font="elite", sp=3, cps=2, until=e),
        E("ink", cue(b, "twentytwo", -6), pts=[(985, 905), (1135, 795)], w=9, dur=6, until=e),
        E("ransom", cue(b, "twentytwo", -2), x=1540, y=850, text="22", size=110, seed=11, every=4, until=e),
        E("title", cue(b, "less", -2), x=1700, y=930, text="OR LESS", size=30, font="elite", sp=2, cps=2, until=e),
        E("note", cue(b, "simply", -2), ll=CAI, dx=-150, dy=-260, text="too much gold.", size=64, ang=-4, until=e),
    ]

    # ================= FIG 06: the long way home ========================================================
    e = s[6]; b = 5
    els += card(b, [("The long", s[b] + 6), ("way home.", cue(b, "home", -4))], e)
    els += [
        E("ink", cue(b, "crossed", -4), path=[CAI, (34.8, 27.6), (37.6, 24.2), MEC], dashed=True, arrow=True, w=5, dur=cue(b, "mecca", 0) - cue(b, "crossed", -4), until=cue(b, "then", -4)),
        tag(cue(b, "thirteen", -2), (35.5, 26.5), "≈ 1,300 KM MORE", dx=170, dy=0, until=cue(b, "then", -4)),
        E("ink", cue(b, "mecca", 0), circle=MEC, r=(44, 34), seed=12, w=5, dur=10, until=cue(b, "then", -4)),
        tag(cue(b, "mecca", 4), MEC, "MECCA", dx=0, dy=60, until=cue(b, "then", -4)),
        E("note", cue(b, "finished", -2), ll=MEC, dx=-330, dy=60, text="pilgrimage:\ndone.", size=52, ang=-4, until=cue(b, "then", -4)),
        E("note", cue(b, "strange", -2), ll=CAI, dx=-200, dy=170, text="wait...", size=60, ang=-4, until=cue(b, "story", -8)),
        E("piece", cue(b, "money", -4), name="bag_empty", ll=CAI, dx=300, dy=-60, ang=-6, until=cue(b, "story", -8)),
        E("note", cue(b, "ran", -2), ll=CAI, dx=230, dy=100, text="broke?!", size=72, ang=5, until=cue(b, "story", -8)),
        E("piece", cue(b, "borrow", -4), name="ms_s", ll=CAI, dx=-280, dy=-80, ang=-8, until=cue(b, "story", -8)),
        tag(cue(b, "merchants", -4), CAI, "A LOAN FROM CAIRO", dx=-280, dy=20, until=cue(b, "story", -8)),
        tag(cue(b, "story", -2), (12, 22), "THE STORY GOES", dx=0, dy=-140, until=e),
        E("mover", cue(b, "travelled", -6), end=cue(b, "mali", 0), name="ms_s", path=[CAI, (22, 27.6), (8, 23), MALI_C], until=e),
        E("ink", cue(b, "travelled", -4), path=[CAI, (22, 27.6), (8, 23), MALI_C], dashed=True, arrow=True, w=4, dur=cue(b, "mali", 0) - cue(b, "travelled", -4), until=e),
        E("note", cue(b, "debt", -4), ll=MALI_C, dx=230, dy=-120, text="pay up.", size=60, ang=-5, until=e),
    ]

    # ================= FIG 07: what he brought home =====================================================
    e = s[7]; b = 6
    els += card(b, [("What he", s[b] + 6), ("brought home.", cue(b, "home", -4))], e)
    els += [
        E("ink", cue(b, "generals", -4), path=[(-7.5, 13.2), (-4.5, 14.5), (-1.5, 15.4), (GAO[0] - 0.5, GAO[1] - 0.2)], arrow=True, w=6, dur=14, until=cue(b, "tradition", -8)),
        E("piece", cue(b, "generals", -2), name="prince", ll=GAO, dx=170, dy=150, until=cue(b, "tradition", -8)),
        E("ink", cue(b, "gao", -2), cross=GAO, r=22, w=7, dur=6, until=cue(b, "tradition", -8)),
        tag(cue(b, "gao", 2), GAO, "GAO, CAPITAL OF SONGHAI", dx=40, dy=70, until=cue(b, "tradition", -8)),
        E("ink", cue(b, "timbuktu", -2), circle=TIM, r=(48, 36), seed=13, w=5, dur=10, until=e),
        tag(cue(b, "timbuktu", 2), TIM, "TIMBUKTU", dx=-60, dy=-64, until=e),
        E("ink", cue(b, "three", -2), path=[GAO, (-1.4, 17.3), TIM], dashed=True, w=4, dur=10, until=cue(b, "tradition", -8)),
        tag(cue(b, "kilometers", -2), (-1.5, 17.3), "≈ 300 KM", dx=70, dy=-110, until=cue(b, "tradition", -8)),
        E("note", cue(b, "part", -2), ll=TIM, dx=-120, dy=170, text="Mali grows.", size=56, ang=-4, until=cue(b, "tradition", -8)),
        E("piece", cue(b, "books", -4), name="books", ll=TIM, dx=-240, dy=-150, ang=-5, until=cue(b, "tradition", -8)),
        E("piece", cue(b, "scholars", -4), name="trav", ll=TIM, dx=-430, dy=-60, until=cue(b, "tradition", -8)),
        E("ink", cue(b, "granada", -4), circle=GRA, r=(40, 30), seed=14, w=5, dur=10, until=cue(b, "mosque", -10)),
        tag(cue(b, "granada", 0), GRA, "GRANADA", dx=0, dy=-56, until=cue(b, "mosque", -10)),
        E("ink", cue(b, "alsahili", -10), path=[GRA, (-5.5, 30), (-5.0, 22.5), TIM], dashed=True, arrow=True, w=5, dur=18, until=cue(b, "mosque", -10)),
        E("piece", cue(b, "alsahili", -6), name="trav_s", ll=(-5.4, 27), dx=-90, dy=0, until=cue(b, "mosque", -10)),
        tag(cue(b, "alsahili", 0), (-5.4, 27), "AL-SAHILI, A POET", dx=140, dy=0, until=cue(b, "mosque", -10)),
        tag(cue(b, "tradition", 0), (-5.4, 27), "(TRADITION SAYS)", dx=140, dy=44, until=cue(b, "mosque", -10), size=20),
        E("piece", cue(b, "mosque", -6), name="mosque", ll=TIM, dx=330, dy=-190, until=e),
        tag(cue(b, "djinguereber", -2), TIM, "DJINGUEREBER MOSQUE", dx=330, dy=-50, until=e, size=26),
        tag(cue(b, "1327", -2), TIM, "c. 1327", dx=330, dy=-6, until=e),
        E("note", cue(b, "stands", -4), ll=TIM, dx=180, dy=90, text="still standing.", size=54, ang=-4, until=e),
        E("piece", cue(b, "scholars", -4, 1), name="books", ll=TIM, dx=-260, dy=-140, ang=6, until=e),
        E("piece", cue(b, "books", -4, 1), name="ms", ll=TIM, dx=-420, dy=-110, ang=-8, until=e),
        E("ink", cue(b, "famous", -2), pts=[(1130, 980), (1450, 975), (1770, 984)], w=0, until=0),
    ]

    # ================= FIG 08: the map ==================================================================
    e = s[8]; b = 7
    els += card(b, [("The map.", s[b] + 6)], e)
    els += [
        tag(cue(b, "died", -2), MALI_C, "MUSA DIES, c. 1337", dx=260, dy=-60, until=cue(b, "1352", -10)),
        E("note", cue(b, "kept", -2), ll=MALI_C, dx=230, dy=40, text="the story\nkept going.", size=52, ang=-4, until=cue(b, "1352", -10)),
        E("ink", cue(b, "crossed", -6), path=[SIJ, (-6.0, 26), (-7.0, 20), (-7.4, 15.2)], dashed=True, arrow=True, w=5, dur=20, until=cue(b, "by", -2)),
        E("mover", cue(b, "explorer", -2), end=cue(b, "himself", 6), name="trav_s", path=[SIJ, (-6.0, 26), (-7.0, 20), (-7.4, 15.2)], until=cue(b, "by", -2)),
        tag(cue(b, "battuta", 2), (-6.0, 26), "IBN BATTUTA, 1352", dx=160, dy=0, until=cue(b, "by", -2)),
        E("piece", cue(b, "sulayman", -4), name="mansa_plain", ll=MALI_C, dx=330, dy=-90, until=cue(b, "and", -6, 1)),
        tag(cue(b, "sulayman", 2), MALI_C, "MANSA SULAYMAN", dx=330, dy=70, until=cue(b, "and", -6, 1)),
        E("piece", cue(b, "heard", -4), name="trav", ll=MALI_C, dx=-40, dy=-110, until=cue(b, "laughed", -4)),
        E("note", cue(b, "expected", -2), ll=MALI_C, dx=-120, dy=-300, text="gold, please!", size=52, ang=-4, until=cue(b, "loaves", -4)),
        E("piece", cue(b, "loaves", -4), name="gift", ll=MALI_C, dx=160, dy=150, ang=-3, until=cue(b, "and", -6, 1)),
        tag(cue(b, "milk", 0), MALI_C, "THE WELCOME GIFT", dx=160, dy=250, until=cue(b, "and", -6, 1)),
        E("piece", cue(b, "laughed", -4), name="trav_laugh", ll=MALI_C, dx=-40, dy=-110, until=cue(b, "and", -6, 1)),
        E("note", cue(b, "laughed", 2), ll=MALI_C, dx=-260, dy=-300, text="ha!", size=110, ang=-8, until=cue(b, "and", -6, 1)),
        E("ink", cue(b, "majorca", -4), circle=PAL, r=(46, 34), seed=15, w=5, dur=10, until=cue(b, "majorca", -10, 1)),
        tag(cue(b, "majorca", 2), PAL, "MAJORCA", dx=0, dy=-58, until=cue(b, "majorca", -10, 1)),
        tag(cue(b, "1375", -4), PAL, "c. 1375", dx=0, dy=60, until=cue(b, "majorca", -10, 1)),
        E("piece", cue(b, "map", -6, 1), name="oldmap", x=1270, y=640, ang=-2, until=cue(b, "majorca", -10, 1)),
    ]
    mx, my, ma = 1270, 640, -2
    kx, ky = base.pt("oldmap", mx, my, ma, "king"); gx, gy = base.pt("oldmap", mx, my, ma, "gold")
    els += [
        E("ink", cue(b, "king", -4), pts=None, circle=None, until=0),
        E("ink", cue(b, "throne", -6), pts=[(kx - 120, ky + 150), (kx, ky + 158), (kx + 130, ky + 148)], w=26, color=YEL, style="highlight", dur=10, until=cue(b, "majorca", -10, 1)),
        E("ink", cue(b, "gold", -6, 2), pts=list(ellipse_pts(gx, gy, 56, 52, seed=16)), w=6, dur=10, until=cue(b, "majorca", -10, 1)),
        E("fig", cue(b, "musse", -6), x=1270, y=930, text="\"MUSSE MELLY, LORD OF GUINEA\"", size=26, until=cue(b, "majorca", -10, 1)),
        E("ink", cue(b, "majorca", -2, 1), path=[PAL, (1.2, 31), (-0.5, 23), TIM], dashed=True, w=5, dur=18, until=cue(b, "gold", -12, 3)),
        tag(cue(b, "thousand", -2), (1.2, 29), "≈ 2,600 KM", dx=110, dy=0, until=cue(b, "gold", -12, 3)),
        E("note", cue(b, "never", -2), ll=(1.2, 29), dx=60, dy=70, text="never met him.", size=54, ang=-4, until=cue(b, "gold", -12, 3)),
        E("piece", cue(b, "gold", -8, 3), name="oldmap", x=1180, y=560, ang=2, scale=1.15, until=e),
        E("note", cue(b, "map", -2, 3), x=1180, y=985, text="on the map.", size=70, ang=-4, until=e),
    ]

    # ================= FIG 09: how rich was he? =========================================================
    b = 8; e = DUR + 1
    els += card(b, [("How rich", s[b] + 6), ("was he?", s[b] + 24)], e)
    els += [
        E("sheet", cue(b, "claims", -4), x=1250, y=470, w=860, h=230, seed=91, ang=-1.0, until=cue(b, "what", -6, 1)),
        E("ransom", cue(b, "four", -4), x=1250, y=470, text="$400 BILLION", size=88, seed=12, every=2, until=cue(b, "what", -6, 1)),
        E("clip", cue(b, "celebrity", -4), x=1250, y=780, w=420, seed=92, ang=2.5, scale=1.15,
          head="Richest man ever?", dek="An internet estimate, 2012",
          body="A celebrity wealth website put a dollar figure on Mansa Musa's fortune in 2012. Historians point out that no record of "
               "what he owned survives, and that gold had a very different value in the fourteenth century.", until=cue(b, "what", -6, 1)),
        E("ink", cue(b, "counted", -6), pts=[(810, 520), (1250, 440), (1690, 410)], w=10, dur=8, until=cue(b, "what", -6, 1)),
        E("note", cue(b, "nobody", -2), x=1500, y=170, text="can't be\ncounted.", size=60, ang=4, until=cue(b, "what", -6, 1)),
        E("piece", cue(b, "line", -6), name="ms", ll=CAI, dx=-60, dy=-170, ang=-4, until=cue(b, "twelve", -8, 1)),
        tag(cue(b, "alumari", 0), CAI, "AL-UMARI", dx=-60, dy=-40, until=cue(b, "twelve", -8, 1)),
        E("ink", cue(b, "cairo", -2), circle=CAI, r=(50, 38), seed=17, w=5, dur=10),
        tag(cue(b, "price", -2), CAI, "GOLD STILL CHEAP IN CAIRO", dx=40, dy=70, until=cue(b, "twelve", -8, 1)),
        E("ink", cue(b, "recovered", 0), path=[MALI_C, (5, 21), (22, 27.5), CAI], dashed=True, arrow=True, w=5, dur=20),
        E("sheet", cue(b, "twelve", -8, 1), x=1180, y=860, w=900, h=250, seed=95, ang=0.8),
        E("ransom", cue(b, "twelve", -4, 1), x=1180, y=860, text="12 YEARS.", size=120, seed=13, every=3),
        E("piece", cue(b, "trip", -4), name="mansa", ll=MALI_C, dx=180, dy=-120),
        E("piece", cue(b, "cities", -4), name="bag_empty", ll=CAI, dx=180, dy=-40, ang=-8),
        E("ink", cue(b, "later", 6), pts=[(760, 960), (1180, 954), (1600, 962)], w=26, color=YEL, style="highlight", dur=10),
    ]

    els = [e_ for e_ in els if e_.get("until", 1) > 0 and not (e_["kind"] == "ink" and not any(k in e_ for k in ("path", "circle", "cross", "wave"))
                                                             and not e_.get("pts"))]
    for i, e_ in enumerate(els): e_["id"] = ("m", i)
    for e_ in els:
        k, at = e_["kind"], e_["at"]
        if e_.get("silent"): continue
        if k in ("piece", "clip") and e_.get("slap", True): sfx("slap", at, 0.45)
        elif k in ("sheet", "fig"): sfx("slap", at, 0.32)
        elif k == "title": sfx("type", at, 0.45)
        elif k == "note": sfx("marker", at, 0.5)
        elif k == "ink": sfx("scribble" if e_.get("style") == "highlight" else "marker", at, 0.32 if e_.get("style") == "highlight" else 0.4)
        elif k == "mover": sfx("slide", at, 0.45)
        elif k == "ransom":
            for i, ch in enumerate(e_["text"]):
                if ch not in " .,": sfx("slap", at + i * e_.get("every", 3), 0.36)
    for (f0, a), (f1, b_) in zip(KEYS, KEYS[1:]):
        if a != b_ and f1 - f0 < 46: sfx("slide", f0, 0.3)
    sfx("scribble", cue(0, "mali", -4), 0.4); sfx("scribble", cue(6, "mali", -6), 0.4)
    return els


ELS = []


def frame(f):
    global PAPER, SPECKS, ELS
    if PAPER is None:
        PAPER = make_paper(); SPECKS = [make_specks(s) for s in (1, 2, 3)]
    sf = (f // 2) * 2
    c = cam(sf)
    cv = np.empty((H, W, 3), np.float32)
    draw_map(cv, c, sf)
    for el in ELS: draw_el(el, cv, sf, c)
    cv *= PAPER[..., None]
    cv *= SPECKS[(f // 8) % 3][..., None] * 0.35 + 0.65
    return np.clip(cv, 0, 255).astype(np.uint8)


def setup():
    global ELS
    ELS = build()
