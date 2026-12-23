# The castle's ruin ground up close (her shots 01-03, 22 Dec 15:59, map/2026-12-22-castle-area-and-ruins-mountain): the
# game strews small wreckage and crater rings over it. Every piece is cut from her shot 02 the way the mountains were
# (its own pixels, real colours, soft edge), then strewn at random with wrap-round over a seamless floor of 32 tiles
# (48 px a tile), laid over the castle's grey area (map-ground.ts).
import cv2, numpy as np, sys
from PIL import Image
S = '/home/claude/wos-screenshots/map/2026-12-22-castle-area-and-ruins-mountain/02.png'
I = cv2.imread(S).astype(np.float32)
crop = I[1000:1750, 120:960]
L = crop.mean(2); rb = cv2.GaussianBlur(crop[..., 2] - crop[..., 0], (0, 0), 1.5)
mu = cv2.blur(L, (5, 5)); sd = np.sqrt(np.maximum(cv2.blur(L * L, (5, 5)) - mu * mu, 0))
ground = np.median(L)
piece = ((np.abs(L - ground) > 9) & (sd > 4)) | (sd > 9)
piece = cv2.morphologyEx(piece.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
# whole clusters, as the game strews them: windows of about one and a half tiles round the densest wreckage, each with
# every piece inside it (the crater rings too)
soft = cv2.GaussianBlur(piece.astype(np.float32), (0, 0), 1.0)
dens = cv2.blur(piece.astype(np.float32), (151, 151))
pieces = []; taken = np.zeros_like(dens, bool)
for _ in range(40):
    d = np.where(taken, 0, dens); y, x = np.unravel_index(d.argmax(), d.shape)
    if d[y, x] < 0.05: break
    y0, y1, x0, x1 = max(0, y - 120), min(d.shape[0], y + 120), max(0, x - 160), min(d.shape[1], x + 160)
    m = soft[y0:y1, x0:x1].copy(); hh, ww = m.shape
    yy, xx = np.mgrid[0:hh, 0:ww]; edge = np.clip(np.minimum.reduce([yy, xx, hh - 1 - yy, ww - 1 - xx]) / 30, 0, 1)
    pieces.append((crop[y0:y1, x0:x1], m * edge)); taken[max(0, y - 140):y + 140, max(0, x - 180):x + 180] = True
TILES, PPT = 32, 48; SZ = TILES * PPT; K = PPT / 176          # her search shots: about 176 px a tile
rng = np.random.default_rng(1458)
rgb = np.zeros((SZ, SZ, 3), np.float32); al = np.zeros((SZ, SZ), np.float32)
for _ in range(int(sys.argv[2]) if len(sys.argv) > 2 else 90):
    p, m = pieces[rng.integers(len(pieces))]
    if rng.random() < .5: p, m = p[:, ::-1], m[:, ::-1]
    p = cv2.resize(p, None, fx=K, fy=K, interpolation=cv2.INTER_AREA); m = cv2.resize(m, None, fx=K, fy=K, interpolation=cv2.INTER_AREA)
    h, w = m.shape; y0, x0 = rng.integers(0, SZ, 2)
    ys = (np.arange(h) + y0) % SZ; xs = (np.arange(w) + x0) % SZ
    a = m * 0.9; cur = al[np.ix_(ys, xs)]
    rgb[np.ix_(ys, xs)] = rgb[np.ix_(ys, xs)] * (1 - a[..., None]) + p * a[..., None]
    al[np.ix_(ys, xs)] = cur + a * (1 - cur)
out = np.dstack([np.clip(rgb / np.maximum(al[..., None], 1e-3), 0, 255)[..., ::-1], al * 255]).astype(np.uint8)
Image.fromarray(out).save(sys.argv[1], quality=90)
print(len(pieces), 'pieces; cover', round(float((al > 0.3).mean()), 2))
