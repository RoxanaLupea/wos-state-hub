# Step 6's lighter patches as their own set (her, 23 Dec 15:22): two kinds of patches, dark and lighter, each a single
# colour and each in its own places, as the game draws them; a dark patch is never wrapped inside a lighter one (the old
# make_toned_floor.py grew the lighter shade out of the dark patches). Same game shapes and sizes as the dark floor
# (close_texture.py), placed at random with wrap-round; a shape that would land on a dark patch is tried elsewhere, so
# the two kinds sit side by side and may touch. Placed until the lighter shade covers as much as before.
#   python3 separate_toned_floor.py DARK.webp OUT.webp [TONED_SHARE] [SEED]
import sys; sys.path.insert(0, '/tmp'); from l5mask import load
import numpy as np, cv2
TILES, P, SCALE = 128, 16, 1.0                                     # as layer-8.webp (close_texture.py seed 6, scale 1.0)
S = TILES * P
dark = cv2.imread(sys.argv[1], 0) > 127
WANT = float(sys.argv[3]) if len(sys.argv) > 3 else 0.46          # the lighter shade showed on 46% before
rng = np.random.default_rng(int(sys.argv[4]) if len(sys.argv) > 4 else 21)
keep_off = cv2.dilate(dark.astype(np.uint8), np.ones((3, 3), np.uint8), iterations=1) > 0
shapes = []
for L in (5, 4, 3, 2):
    s = load(f'/tmp/orig-layers/layer-{L}.svg').astype(np.uint8)
    n, l, st, _ = cv2.connectedComponentsWithStats(s, connectivity=8)
    for i in range(1, n):
        x, y, w, h, a = st[i]
        if 120 < a < 6000 and x > 1 and y > 1 and x + w < 1199 and y + h < 1199 and 0.35 < w / h < 2.8:
            shapes.append((l[y:y + h, x:x + w] == i).astype(np.uint8) * 255)
m = np.zeros((S, S), np.uint8)
tries = 0
while ((m > 127) & ~dark).mean() < WANT and tries < 200000:
    tries += 1
    p = np.rot90(shapes[rng.integers(len(shapes))], rng.integers(4))
    if rng.random() < .5: p = p[:, ::-1]
    size = rng.choice([rng.uniform(2, 4), rng.uniform(4, 9)], p=[.45, .55]) * P * SCALE
    f = size / max(p.shape); q = cv2.resize(p, None, fx=f, fy=f, interpolation=cv2.INTER_LINEAR)
    if f > 1: q = np.where(cv2.GaussianBlur(q, (0, 0), f * 0.7) > 127, 255, 0).astype(np.uint8)
    h, w = q.shape; y0, x0 = rng.integers(0, S, 2)
    ys = (np.arange(h) + y0) % S; xs = (np.arange(w) + x0) % S
    if (keep_off[np.ix_(ys, xs)] & (q > 127)).mean() > 0.04: continue   # lands on a dark patch: try elsewhere
    m[np.ix_(ys, xs)] = np.maximum(m[np.ix_(ys, xs)], q)
m = cv2.GaussianBlur(m, (0, 0), 2.5, borderType=cv2.BORDER_WRAP)
m = np.where(m > 127, 255, np.clip((m.astype(int) - 100) * 4, 0, 255)).astype(np.uint8)
cv2.imwrite(sys.argv[2], m, [cv2.IMWRITE_WEBP_QUALITY, 90])
t = m > 127
print('tries', tries, 'dark', round(float(dark.mean()), 2), 'lighter shows', round(float((t & ~dark).mean()), 2),
      'lighter under dark', round(float((t & dark).mean() / dark.mean()), 2), 'plain', round(float(1 - (t | dark).mean()), 2))
