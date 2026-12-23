# Step 6, the closest zooms (her Tundra shot 03, 22 Dec): the game's patches there are small, about 1.5 to 6 tiles across,
# overlapping into networks with holes. A seamless square of 128 tiles (16 px a tile), laid over the whole map like a
# tiled floor (map-ground.ts layer 7): whole game shapes (islands of her traced layers) placed at random with wrap-round,
# until about 45% is dark, as the Icefield and Tundra are.
import sys; sys.path.insert(0, '/tmp'); from l5mask import load
import numpy as np, cv2
TILES, P = 128, 16; S = TILES * P
rng = np.random.default_rng(int(sys.argv[2]) if len(sys.argv) > 2 else 6)
isl = []
for L in (5, 4, 3, 2):
    s = load(f'/tmp/orig-layers/layer-{L}.svg').astype(np.uint8)
    n, l, st, _ = cv2.connectedComponentsWithStats(s, connectivity=8)
    for i in range(1, n):
        x, y, w, h, a = st[i]
        if 120 < a < 6000 and x > 1 and y > 1 and x + w < 1199 and y + h < 1199 and 0.35 < w / h < 2.8:
            isl.append((l[y:y + h, x:x + w] == i).astype(np.uint8) * 255)
m = np.zeros((S, S), np.uint8)
SHARE = float(sys.argv[4]) if len(sys.argv) > 4 else 0.45          # how much is dark (her shots 23 Dec: 45% at step 5b, 37% at 6)
while (m > 127).mean() < SHARE:
    p = np.rot90(isl[rng.integers(len(isl))], rng.integers(4))
    if rng.random() < .5: p = p[:, ::-1]
    SCALE = float(sys.argv[3]) if len(sys.argv) > 3 else 1.5   # her 17:44: a little bigger than the first try (1.0)
    size = rng.choice([rng.uniform(2, 4), rng.uniform(4, 9)], p=[.45, .55]) * P * SCALE
    f = size / max(p.shape); q = cv2.resize(p, None, fx=f, fy=f, interpolation=cv2.INTER_LINEAR)
    if f > 1: q = np.where(cv2.GaussianBlur(q, (0, 0), f * 0.7) > 127, 255, 0).astype(np.uint8)   # the traced tile steps rounded off
    h, w = q.shape; y0, x0 = rng.integers(0, S, 2)
    ys = (np.arange(h) + y0) % S; xs = (np.arange(w) + x0) % S
    m[np.ix_(ys, xs)] = np.maximum(m[np.ix_(ys, xs)], q)
m = cv2.GaussianBlur(m, (0, 0), 2.5, borderType=cv2.BORDER_WRAP)   # wrapped, so the floor has no seams                   # smooth edges at 16 px a tile, the threshold done by the mask
m = np.where(m > 127, 255, np.clip((m.astype(int) - 100) * 4, 0, 255)).astype(np.uint8)
cv2.imwrite(sys.argv[1], m, [cv2.IMWRITE_WEBP_QUALITY, 90])
print('dark', round((m > 127).mean() * 100), 'islands', len(isl))
