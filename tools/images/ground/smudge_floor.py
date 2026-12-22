# Fertile Land's smudges up close (her, 22 Dec 17:42: the close stages were missing): a seamless repeating picture on the
# screen's own plane, as the game's smudges keep about their size on screen at each stage (her Fertile shots X:691 Y:685).
#   streaks (shot 01, steps 5-6): short soft brown smears, 2-4 tiles long, strongest
#   small   (shot 02, steps 3-4): small soft smudges, many, faint
#   python3 smudge_floor.py OUT.webp TILES_ACROSS LONG_MIN LONG_MAX STRETCH COVER PEAK SEED
import sys; sys.path.insert(0, '/tmp'); from l5mask import load
import numpy as np, cv2
from PIL import Image
out, tiles, lmin, lmax, stretch, cover, peak, seed = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5]), float(sys.argv[6]), float(sys.argv[7]), int(sys.argv[8])
S = 1024; ppt = S / tiles; rng = np.random.default_rng(seed)
isl = []
s = load('/tmp/orig-layers/layer-5.svg').astype(np.uint8)
n, l, st, _ = cv2.connectedComponentsWithStats(s, connectivity=8)
for i in range(1, n):
    x, y, w, h, a = st[i]
    if 80 < a < 4000 and x > 1 and y > 1 and x + w < 1199 and y + h < 1199: isl.append((l[y:y + h, x:x + w] == i).astype(np.float32))
A = np.zeros((S, S), np.float32)
while (A > 0.25).mean() < cover:
    p = isl[rng.integers(len(isl))]
    if rng.random() < .5: p = p[:, ::-1]
    long = rng.uniform(lmin, lmax) * ppt * 1.414                      # a tile is sqrt(2) wide on screen
    q = cv2.resize(p, (max(2, int(long)), max(2, int(long / stretch * p.shape[0] / p.shape[1]))), interpolation=cv2.INTER_AREA)
    q = cv2.GaussianBlur(np.pad(q, 8), (0, 0), max(1.0, long * float(sys.argv[9]) if len(sys.argv) > 9 else long * 0.06)) * rng.uniform(0.5, 1.0)
    h, w = q.shape; y0, x0 = rng.integers(0, S, 2)
    ys = (np.arange(h) + y0) % S; xs = (np.arange(w) + x0) % S
    A[np.ix_(ys, xs)] = np.maximum(A[np.ix_(ys, xs)], q)
img = np.zeros((S, S, 4), np.uint8); img[..., 0], img[..., 1], img[..., 2] = 168, 138, 140
img[..., 3] = np.clip(A * peak * 255, 0, 255).astype(np.uint8)
Image.fromarray(img).save(out, lossless=True)
print('cover', round(float((A > 0.25).mean()), 2))
