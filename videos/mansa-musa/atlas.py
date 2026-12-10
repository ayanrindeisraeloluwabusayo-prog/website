"""The engraved map for "The king who broke Cairo": West Africa, the Sahara, Egypt, Arabia and southern Europe, c. 1324.
Coastlines and rivers come from Natural Earth 1:50m (public domain), simplified at this scale. No modern borders are drawn.
Mali's extent has no surveyed border: MALI_BASE (before 1324) and MALI_EXT (Timbuktu and Gao, added during Musa's reign) are
approximate outlines after common historical maps, labelled "approx." on screen."""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
import math, json
import numpy as np, cv2
from PIL import Image, ImageDraw
from lib import INK, BOARD, YEL, font

LON0, LON1, LAT0, LAT1 = -82.0, 72.0, -12.0, 64.0
COS = math.cos(math.radians(25))
K = 50.0                                              # px per degree latitude
MW = int(round((LON1 - LON0) * COS * K)); MH = int(round((LAT1 - LAT0) * K))


def M(lon, lat):
    return ((lon - LON0) * COS * K, (LAT1 - lat) * K)


CITIES = {"timbuktu": (-3.00, 16.77), "gao": (-0.04, 16.27), "walata": (-7.03, 17.29), "cairo": (31.24, 30.04),
          "mecca": (39.83, 21.42), "granada": (-3.60, 37.18), "palma": (2.65, 39.57)}

MALI_BASE = [(-17.3, 14.7), (-16.6, 15.9), (-16.2, 16.4), (-14.0, 16.7), (-11.5, 16.9), (-9.0, 17.2), (-7.0, 17.9), (-5.6, 17.6),
             (-5.0, 16.2), (-4.6, 15.0), (-4.2, 13.6), (-5.2, 12.0), (-6.8, 10.9), (-8.6, 9.9), (-10.6, 9.6), (-12.4, 10.2),
             (-13.8, 11.0), (-15.2, 11.6), (-16.8, 12.2), (-17.0, 13.4)]
MALI_EXT = [(-5.6, 17.6), (-4.4, 17.3), (-2.8, 17.4), (-1.0, 17.0), (1.2, 16.9), (2.6, 16.0), (2.2, 14.8), (0.6, 14.2),
            (-1.4, 13.4), (-2.8, 13.0), (-4.2, 13.6), (-4.6, 15.0), (-5.0, 16.2)]
RIVERS = ("Niger", "Nile", "Sénégal")


def _rings(holes=False):
    land = json.load(open(os.path.join(HERE, "geo/ne_50m_land.geojson")))
    out = []
    for ft in land["features"]:
        g = ft["geometry"]; polys = [g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"]
        for poly in polys:
            for ring in (poly[1:] if holes else poly[:1]):
                ring = np.array(ring, np.float64)
                if ring[:, 1].max() < LAT0 - 5 or ring[:, 1].min() > LAT1 + 5: continue
                x = (ring[:, 0] - LON0) * COS * K; y = (LAT1 - ring[:, 1]) * K
                if x.max() < -50 or x.min() > MW + 50: continue
                out.append(np.stack([x, y], 1))
    return out


def _lakes():
    d = json.load(open(os.path.join(HERE, "geo/ne_50m_lakes.geojson")))
    out = []
    for ft in d["features"]:
        g = ft["geometry"]; polys = [g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"]
        for poly in polys:
            ring = np.array(poly[0], np.float64)
            if ring[:, 0].max() < LON0 or ring[:, 0].min() > LON1 or ring[:, 1].max() < LAT0 or ring[:, 1].min() > LAT1: continue
            out.append(np.stack([(ring[:, 0] - LON0) * COS * K, (LAT1 - ring[:, 1]) * K], 1))
    return out


def _rivers():
    d = json.load(open(os.path.join(HERE, "geo/ne_50m_rivers_lake_centerlines.geojson")))
    out = []
    for ft in d["features"]:
        if (ft["properties"].get("name") or "") not in RIVERS: continue
        g = ft["geometry"]; lines = [g["coordinates"]] if g["type"] == "LineString" else g["coordinates"]
        for ln in lines:
            a = np.array(ln, np.float64)
            out.append(np.stack([(a[:, 0] - LON0) * COS * K, (LAT1 - a[:, 1]) * K], 1))
    return out


def _poly_mask(pts, w, h, scale=1.0):
    im = Image.new("L", (w, h), 0)
    ImageDraw.Draw(im).polygon([(M(*p)[0] * scale, M(*p)[1] * scale) for p in pts], fill=255)
    return np.asarray(im) > 127


def _paint_layer(mask_full, w, h, seed):
    cm = cv2.resize(mask_full.astype(np.uint8) * 255, (w // 2, h // 2), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    r = np.random.default_rng(seed)
    rough = cv2.GaussianBlur(r.normal(0, 1, cm.shape).astype(np.float32), (0, 0), 4)
    am = np.clip(cv2.GaussianBlur(cm, (0, 0), 1.5) * 1.2 + rough * 0.25 - 0.1, 0, 1)
    am *= 1 - 0.35 * (cv2.GaussianBlur(r.normal(0, 1, cm.shape).astype(np.float32), (0, 0), 1.0) > 0.7)
    return am


def build(cache=None):
    cache = cache or os.path.join(HERE, "atlas_cache")
    os.makedirs(cache, exist_ok=True)
    f0 = f"{cache}/map0.png"
    if os.path.exists(f0):
        return load(cache)
    w, h = MW, MH
    rings = _rings()
    land = Image.new("L", (w, h), 0); d = ImageDraw.Draw(land)
    for r in rings: d.polygon([tuple(p) for p in r], fill=255)
    hl = _rings(True) + _lakes()
    for r in hl: d.polygon([tuple(p) for p in r], fill=0)
    land = np.asarray(land) > 127
    base = _poly_mask(MALI_BASE, w, h) & land; ext = _poly_mask(MALI_EXT, w, h) & land
    col = base | ext
    inkm = np.zeros((h, w), np.float32)
    dist = cv2.distanceTransform((~land).astype(np.uint8), cv2.DIST_L2, 5)
    for d0, wd in [(8, 2.2), (19, 1.8), (32, 1.5), (48, 1.3)]:
        inkm = np.maximum(inkm, np.clip(1 - np.abs(dist - d0) / wd, 0, 1) * 0.85 * (dist > 0))
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    wav = np.abs(((yy + 4 * np.sin(xx / 46)) % 22) - 11) < 1.1
    inkm = np.maximum(inkm, wav * (dist > 64) * 0.42); del wav, dist
    h1 = np.abs(((xx + yy) % 13) - 6.5) < 1.2
    inkm = np.maximum(inkm, col * h1 * 0.7); del h1
    h2 = np.abs(((xx - yy) % 13) - 6.5) < 1.1
    inkm = np.maximum(inkm, col * h2 * 0.45); del h2
    inkm = np.maximum(inkm, (land & ~col) * (np.abs(((xx + yy * 0.3) % 22) - 11) < 1.0) * 0.38)
    del xx, yy
    im = Image.fromarray((inkm * 255).astype(np.uint8)); del inkm
    d = ImageDraw.Draw(im)

    def dash(q, wd, on_len=22, period=40):
        res = np.asarray(q, np.float64); seg = np.hypot(*np.diff(res, axis=0).T); L = np.concatenate([[0], np.cumsum(seg)])
        s = np.arange(0, L[-1], 2.0); px, py = np.interp(s, L, res[:, 0]), np.interp(s, L, res[:, 1]); on = (s % period) < on_len
        for i in range(1, len(s)):
            if on[i]: d.line([(px[i - 1], py[i - 1]), (px[i], py[i])], fill=255, width=wd)
    for lon in range(-80, 71, 10): dash([M(lon, LAT0), M(lon, LAT1)], 2)
    for lat in range(-10, 61, 10): dash([(0, M(0, lat)[1]), (w, M(0, lat)[1])], 2)
    for r in rings + hl:
        if len(r) < 4: continue
        q = np.vstack([r, r[:1]]); wd = 6 if np.ptp(r[:, 0]) > 60 else 4
        d.line([tuple(p) for p in q], fill=255, width=wd, joint="curve")
    for rv in _rivers():
        d.line([tuple(p) for p in rv], fill=255, width=6, joint="curve")
    # the dashed outline of Mali (approximate), drawn like an old map's border
    for pts in (MALI_BASE + MALI_BASE[:1],):
        dash([M(*p) for p in pts], 3, 14, 26)
    for c in CITIES.values():
        x, y = M(*c); d.ellipse([x - 9, y - 9, x + 9, y + 9], fill=255)
    # compass rose in the Atlantic
    cx, cy = M(-38, 38); R = 150
    d.ellipse([cx - R, cy - R, cx + R, cy + R], outline=255, width=4); d.ellipse([cx - R * .8, cy - R * .8, cx + R * .8, cy + R * .8], outline=255, width=2)
    for k in range(8):
        a = k * math.pi / 4 - math.pi / 2; rr = R * (1.3 if k % 2 == 0 else 0.8)
        tip = (cx + math.cos(a) * rr, cy + math.sin(a) * rr)
        l = (cx + math.cos(a + 0.35) * R * .2, cy + math.sin(a + 0.35) * R * .2); r_ = (cx + math.cos(a - 0.35) * R * .2, cy + math.sin(a - 0.35) * R * .2)
        d.polygon([tip, l, (cx, cy)], fill=255); d.line([tip, r_, (cx, cy)], fill=255, width=3)

    def label(text, lon, lat, fname, size, sp):
        f = font(fname, size); x, y = M(lon, lat)
        tw = sum(f.getlength(c) for c in text) + sp * (len(text) - 1); x -= tw / 2
        for c in text:
            d.text((x, y), c, font=f, fill=235); x += f.getlength(c) + sp
    label("ATLANTIC  OCEAN", -31, 25, "italic", 110, 22)
    label("MEDITERRANEAN  SEA", 18.5, 34.1, "italic", 50, 12)
    label("RED  SEA", 41.5, 18.2, "italic", 34, 6)
    label("S A H A R A", 9, 23.5, "serif", 150, 40)
    label("MALI", -10.5, 15.2, "serif", 96, 26)
    label("SONGHAI", 4.6, 18.8, "serif", 40, 10)
    label("EGYPT", 28.5, 27.0, "serif", 64, 16)
    label("ARABIA", 46, 25.5, "serif", 74, 20)
    label("EUROPE", 12, 48, "serif", 74, 20)
    label("NIGER", -6.6, 13.2, "italic", 34, 6)
    label("NILE", 33.2, 24.6, "italic", 34, 6)
    label("SENEGAL", -13.2, 17.4, "italic", 30, 4)
    a = np.asarray(im, np.float32) / 255
    gray = (255 - a * 230).astype(np.uint8)
    cv2.imwrite(f0, gray)
    # yellow paint layers (half resolution), multiplied over the map: the empire, then its eastern gains
    np.save(f"{cache}/yel_a.npy", _paint_layer(base, w, h, 5).astype(np.float16))
    np.save(f"{cache}/yel_b.npy", _paint_layer(ext, w, h, 6).astype(np.float16))
    r = np.random.default_rng(5)
    st = cv2.blur(r.normal(0, 1, (h // 2, w // 2)).astype(np.float32), (61, 3)); st /= st.std()
    np.save(f"{cache}/yel_s.npy", np.clip(1 + 0.05 * st, 0.85, 1.1).astype(np.float16))
    return load(cache)


def load(cache=None):
    cache = cache or os.path.join(HERE, "atlas_cache")
    g0 = cv2.imread(f"{cache}/map0.png", cv2.IMREAD_GRAYSCALE)
    mips = [g0]
    for _ in range(3): mips.append(cv2.resize(mips[-1], (mips[-1].shape[1] // 2, mips[-1].shape[0] // 2), interpolation=cv2.INTER_AREA))
    ya = np.load(f"{cache}/yel_a.npy").astype(np.float32); yb = np.load(f"{cache}/yel_b.npy").astype(np.float32)
    ys = np.load(f"{cache}/yel_s.npy").astype(np.float32)
    return mips, (ya, yb), ys


if __name__ == "__main__":
    import time; t = time.time()
    mips, _, _ = build(); print(MW, MH, time.time() - t)
    cv2.imwrite(os.path.join(HERE, "out_atlas_preview.png"), mips[2])
