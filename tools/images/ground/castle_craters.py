# The castle's ruin ground up close has two kinds of dark spots (her, 22 Dec 17:58-18:36; her shots 01-03,
# map/2026-12-22-castle-area-and-ruins-mountain, about 176 phone px a tile):
#   1. the ordinary dark patches, the ground's own shapes, in the castle's greys (map-ground.ts: 111,115,139 / 89,91,112)
#   2. darker blobs (79,81,99) with round scalloped edges, holding the crater rings and the wreckage
# and small wreckage clusters spread fairly evenly over the rest.
# Measured in her shots: the darker blobs cover about 12% of the ground, the biggest about 2 tiles across; outside them
# about 11 wreckage clusters in 40 square tiles (0.28 a square tile), each about 0.65 tiles across.
# Every blob and cluster is cut from her shots (its own pixels), the blobs' outlines rounded into the game's scallops,
# and laid with wrap-round over a seamless floor of 32 tiles (48 px a tile).
#   python3 castle_craters.py TEXTURE.webp WHERE.webp
import cv2, numpy as np, sys
from PIL import Image
D = '/home/claude/wos-screenshots/map/2026-12-22-castle-area-and-ruins-mountain/'
BLOB_TONE = np.array([99, 81, 79], np.float32)            # BGR of 79,81,99
blobs, clusters = [], []
rng = np.random.default_rng(1458)

def scalloped(own):
    # round off the stringy bits, then bite round scallops along the edge, as the game's crater blobs have
    core = cv2.morphologyEx(own, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (25, 25)))
    if core.sum() < 400: return None
    out = core.copy()
    cs, _ = cv2.findContours(core, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    for c in cs:
        for (x, y), in c[::14]:
            cv2.circle(out, (int(x), int(y)), int(rng.uniform(9, 18)), 1, -1)
    return out.astype(np.float32)

for name in ('01', '02', '03'):
    I = cv2.imread(D + name + '.png').astype(np.float32)
    h, w = I.shape[:2]; c = I[int(h * .2):int(h * .8), int(w * .03):int(w * .85)]
    H, W = c.shape[:2]
    L = c.sum(2); blob = (cv2.GaussianBlur(L, (0, 0), 6) < 274).astype(np.uint8)
    mu = cv2.blur(L, (5, 5)); sd = np.sqrt(np.maximum(cv2.blur(L * L, (5, 5)) - mu * mu, 0))
    # the game's own markers (white rings, march lines, blue icons) are not ground: never cut them
    marker = cv2.dilate(((L > 420) | (c[..., 0] - c[..., 2] > 35)).astype(np.uint8), np.ones((9, 9), np.uint8)).astype(bool)
    piece = ((sd > 12) & ~marker).astype(np.float32)
    yy, xx = np.mgrid[0:H, 0:W]; border = np.clip(np.minimum.reduce([yy, xx, H - 1 - yy, W - 1 - xx]) / 25, 0, 1)
    n, lab, st, _ = cv2.connectedComponentsWithStats(blob)
    for i in range(1, n):
        x, y, bw, bh, a = st[i]
        if a < 2500: continue                                            # smaller ones are wreckage, not blobs
        pad = 30; y0, y1, x0, x1 = max(0, y - pad), min(H, y + bh + pad), max(0, x - pad), min(W, x + bw + pad)
        shape = scalloped((lab[y0:y1, x0:x1] == i).astype(np.uint8))
        if shape is None: continue
        shape = cv2.GaussianBlur(shape, (0, 0), 2.5)
        patch = c[y0:y1, x0:x1]
        real = (cv2.GaussianBlur(L[y0:y1, x0:x1], (0, 0), 6) < 274) | (piece[y0:y1, x0:x1] > 0)
        rgb = np.where(real[..., None], patch, BLOB_TONE)              # the shot's own detail, the blob's tone elsewhere
        near = cv2.dilate(shape, np.ones((15, 15), np.uint8))
        alpha = np.maximum(shape, cv2.GaussianBlur(piece[y0:y1, x0:x1] * near, (0, 0), 1)) * border[y0:y1, x0:x1]
        alpha[marker[y0:y1, x0:x1]] = np.minimum(alpha[marker[y0:y1, x0:x1]], shape[marker[y0:y1, x0:x1]])
        rgb[marker[y0:y1, x0:x1]] = BLOB_TONE
        blobs.append((rgb, np.clip(alpha, 0, 1)))
    # wreckage clusters on the rest of the ground
    away = ~cv2.dilate(blob, np.ones((31, 31), np.uint8)).astype(bool)
    p = ((piece > 0) & away).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.dilate(p, np.ones((25, 25), np.uint8)))
    for i in range(1, n):
        x, y, bw, bh, a = st[i]
        if a < 1500 or bw > 260 or bh > 260 or marker[y:y + bh, x:x + bw].mean() > 0.02: continue
        y0, y1, x0, x1 = max(0, y - 6), min(H, y + bh + 6), max(0, x - 6), min(W, x + bw + 6)
        m = cv2.GaussianBlur(piece[y0:y1, x0:x1] * (lab[y0:y1, x0:x1] == i), (0, 0), 1) * border[y0:y1, x0:x1]
        clusters.append((c[y0:y1, x0:x1], np.clip(m * 1.3, 0, 1)))

TILES, PPT = 32, 48; SZ = TILES * PPT; K = PPT / 176
# Her 18:43: two kinds of dark patches, one plain (the ground's own), one darker with the craters and wreckage in it;
# the texture is only inside those, nowhere else. The darker patches are drawn here as whole shapes about as big as the
# game's (up to 2 tiles, rounded, edges bitten in round scallops), covering 12% of the ground; inside each, the
# texture is the game's own, cut from her blobs.
TONE = BLOB_TONE[::-1]                                            # RGB 79,81,99
sheet = np.zeros((SZ, SZ, 3), np.float32); sheet_a = np.zeros((SZ, SZ), np.float32)
for _ in range(900):                                              # the inside texture: her blobs' own pixels, tiled
    p, m = blobs[rng.integers(len(blobs))]
    if rng.random() < .5: p, m = p[:, ::-1], m[:, ::-1]
    p = cv2.resize(np.ascontiguousarray(p), None, fx=K, fy=K, interpolation=cv2.INTER_AREA)[..., ::-1]
    m = cv2.resize(np.ascontiguousarray(m), None, fx=K, fy=K, interpolation=cv2.INTER_AREA)
    h, w = m.shape; y0, x0 = rng.integers(0, SZ, 2); ys = (np.arange(h) + y0) % SZ; xs = (np.arange(w) + x0) % SZ
    cur = sheet_a[np.ix_(ys, xs)]
    sheet[np.ix_(ys, xs)] = sheet[np.ix_(ys, xs)] * (1 - m[..., None]) + p * m[..., None]
    sheet_a[np.ix_(ys, xs)] = cur + m * (1 - cur)
inside = sheet * sheet_a[..., None] + TONE * (1 - sheet_a[..., None])

# The texture fills the whole floor; where it shows is decided by castle-textured.webp below.
Image.fromarray(np.clip(inside, 0, 255).astype(np.uint8)).save(sys.argv[1], quality=92)

# Which parts of the ground's own dark patches turn into the darker, textured kind up close (her 18:57: farther out
# there is one kind of patch, so our patches stand for both; up close some of them turn darker). Measured in her shots
# 01-03: the darker kind covers 11-22% of the ground while all the dark is 50-70%, so about a third of the dark; the
# darker ones reach about 2 tiles, one or two that big on a screen of 40 square tiles, the rest smaller, each with its
# own round, scalloped edge inside the plain patch. Laid in the plane of step 6's floor (layer-8, 128 tiles repeating).
N, P = 128, 32                                                    # tiles, px a tile
layer = np.asarray(Image.open('/home/claude/wsh-preview/public/images/map/ground/layers/layer-8.webp').convert('L'))
dark = cv2.resize(layer, (N * P, N * P), interpolation=cv2.INTER_LINEAR) > 127
inner = cv2.erode(dark.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(P * 0.5), int(P * 0.5)))).astype(bool)
pick = np.zeros((N * P, N * P), np.uint8); S2 = N * P
def disc2(cx, cy, r, v):
    for dx in (-S2, 0, S2):
        for dy in (-S2, 0, S2): cv2.circle(pick, (int(cx + dx), int(cy + dy)), max(1, int(r)), v, -1, cv2.LINE_AA)
ys, xs = np.nonzero(inner); target = 0.33 * dark.mean(); tries = 0
while ((pick > 127) & dark).mean() < target and tries < 20000:
    tries += 1; j = rng.integers(len(xs)); cx, cy = xs[j], ys[j]
    size = P * (2.0 if rng.random() < 0.12 else rng.uniform(0.5, 1.3))       # tiles across: a few big, the rest smaller
    for _ in range(rng.integers(4, 9)):
        a = rng.uniform(0, 2 * np.pi); d = rng.uniform(0, size * 0.35)
        disc2(cx + d * np.cos(a), cy + d * np.sin(a), rng.uniform(0.22, 0.4) * size, 255)
edge = cv2.Canny(pick, 50, 150); ey, ex = np.nonzero(edge)                   # round scallops bitten into the edge
for i in rng.choice(len(ex), size=len(ex) // 20, replace=False):
    disc2(ex[i], ey[i], rng.uniform(0.06, 0.12) * P, 0)
sel = cv2.GaussianBlur(((pick > 127) & dark).astype(np.float32), (0, 0), 1.0)
Image.fromarray((sel * 255).astype(np.uint8)).save(sys.argv[2], lossless=True)
print('textured share of the dark', round(float((sel > .5).mean() / dark.mean()), 2), 'of the ground', round(float((sel > .5).mean()), 2))
