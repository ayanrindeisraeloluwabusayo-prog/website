"""Repaint Aj's body texture as Mr Eazi: dark skin, beard, black low cut, mustard hoodie over a black tee, dark trousers.
usage: python3 -I paint.py <aj_uv.json> <body_tex.png> <face_atlas.png> <out_dir> [skin_hex]"""
import json, sys, os, numpy as np
from PIL import Image
from scipy import ndimage
uvf, texf, facef, out = sys.argv[1:5]; os.makedirs(out, exist_ok=True)
SKIN = np.array([int((sys.argv[5] if len(sys.argv) > 5 else "6e422b")[i:i + 2], 16) for i in (0, 2, 4)]) / 255
MUSTARD = np.array([222, 160, 36]) / 255; TEE = np.array([30, 30, 34]) / 255; PANTS = np.array([50, 56, 72]) / 255
BEARD = np.array([16, 11, 9]) / 255
img = np.asarray(Image.open(texf).convert("RGB")).astype(np.float32) / 255; H, W, _ = img.shape
CLS = {"head": 1, "hand": 2, "top": 3, "pants": 4, "shoe": 5}
cmap = np.zeros((H, W), np.uint8); pos = np.zeros((H, W, 3), np.float32)
for t in json.load(open(uvf)):
    uv = np.array(t["uv"]) * [W, H]; uv[:, 1] = H - uv[:, 1]; P = np.array(t["p"])
    x0, y0 = np.floor(uv.min(0)).astype(int) - 1; x1, y1 = np.ceil(uv.max(0)).astype(int) + 1
    x0, y0 = max(x0, 0), max(y0, 0); x1, y1 = min(x1, W - 1), min(y1, H - 1)
    if x1 < x0 or y1 < y0: continue
    ys, xs = np.mgrid[y0:y1 + 1, x0:x1 + 1] + 0.5
    (ax, ay), (bx, by), (cx, cy) = uv; d = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
    if abs(d) < 1e-9: continue
    l1 = ((by - cy) * (xs - cx) + (cx - bx) * (ys - cy)) / d; l2 = ((cy - ay) * (xs - cx) + (ax - cx) * (ys - cy)) / d; l3 = 1 - l1 - l2
    m = (l1 >= -0.02) & (l2 >= -0.02) & (l3 >= -0.02)
    yy, xx = (ys[m] - 0.5).astype(int), (xs[m] - 0.5).astype(int)
    cmap[yy, xx] = CLS[t["c"]]; pos[yy, xx] = l1[m, None] * P[0] + l2[m, None] * P[1] + l3[m, None] * P[2]
# grow classes into seams/padding so nothing is left unpainted
idx = ndimage.distance_transform_edt(cmap == 0, return_distances=False, return_indices=True)
cmap = cmap[idx[0], idx[1]]; pos = pos[idx[0], idx[1]]
r, g, b = img[..., 0], img[..., 1], img[..., 2]; lum = 0.299 * r + 0.587 * g + 0.114 * b
mx, mn = img.max(2), img.min(2); sat = (mx - mn) / (mx + 1e-4)
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
o = img.copy()
# skin (head + hands): keep Aj's shading, swap the tone; painted hair -> black
peach = (r > 0.7) & (g > 0.5) & (g < 0.85) & (b > 0.4) & (b < 0.75) & (r > g + 0.08) & (g > b)
skin = (cmap == 1) | (cmap == 2) | ((cmap != 1) & peach)
k = (lum / 0.74)[..., None]; newskin = np.clip(SKIN * k ** 1.1, 0, 1)
hair = ss(0.42, 0.25, lum)[..., None] * (cmap == 1)[..., None]
o = np.where(skin[..., None], newskin * (1 - hair) + (np.array([14, 11, 10]) / 255 * (0.6 + 0.8 * k)) * hair, o)
# beard from the 3-D position of each texel (rest pose, face looks down -Y)
X, Y, Z = pos[..., 0], pos[..., 1], pos[..., 2]; ax = np.abs(X)
top = 1.452 + np.clip((ax - 0.06) / 0.11, 0, 1) * 0.15          # beard line rises along the jaw into sideburns
w = ss(top + 0.012, top - 0.012, Z) * ss(1.335, 1.37, Z) * ss(0.06, -0.02, Y)
w *= 1 - ss(0.17, 0.2, ax) * ss(-0.06, -0.0, Y)                   # stop in front of the ears
lips = ss(0.058, 0.046, ax) * ss(1.440, 1.448, Z) * ss(1.482, 1.474, Z); w *= 1 - lips
mt = 1.497 - (ax / 0.07) ** 2 * 0.010                              # moustache: hugs the top lip, curves down at the corners
must = ss(0.078, 0.062, ax) * ss(1.474, 1.479, Z) * ss(mt + 0.004, mt - 0.003, Z) * ss(-0.12, -0.16, Y)
w = np.maximum(w, must) * (cmap == 1)
rng = np.random.default_rng(7); n = ndimage.gaussian_filter(rng.random((H, W)), 0.8); n = (n - n.min()) / (n.max() - n.min())
w = ndimage.gaussian_filter(w, 2.0) * (0.72 + 0.4 * n)
w = np.clip(w, 0, 1)[..., None]
o = o * (1 - w * 0.93) + BEARD * (0.7 + 0.6 * n[..., None]) * w * 0.93
# clothes
top = cmap == 3; orange = (sat > 0.45) & (r > g) & (r > 0.35); grey = (sat < 0.25) & (lum > 0.16)
o = np.where((top & orange)[..., None], TEE * (0.5 + lum[..., None] / 0.5), o)
o = np.where((top & grey & ~orange)[..., None], np.clip(MUSTARD * (lum[..., None] / 0.62) ** 1.05, 0, 1), o)
pants = cmap == 4
o = np.where(pants[..., None], np.clip(PANTS * (lum[..., None] / 0.27), 0, 1) * 0.85 + o * 0.15 * 0.3, o)
Image.fromarray((np.clip(o, 0, 1) * 255).astype(np.uint8)).save(f"{out}/eazi_body.png")
Image.fromarray((cmap * 50).astype(np.uint8)).save(f"{out}/classes.png")
# face cards: darker lips, black brows/lashes stay
F = np.asarray(Image.open(facef).convert("RGBA")).astype(np.float32) / 255; fr, fg, fb = F[..., 0], F[..., 1], F[..., 2]
lip = (fr > fb + 0.12) & (fr < 0.9) & (fg < 0.7)
F[..., :3] = np.where(lip[..., None], F[..., :3] * np.array([0.55, 0.5, 0.52]), F[..., :3])
Image.fromarray((F * 255).astype(np.uint8)).save(f"{out}/eazi_face.png")
print("done")
