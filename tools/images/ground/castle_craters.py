# The castle's ruin ground up close has two kinds of dark spots (her, 22 Dec 17:58-18:36; her shots 01-03,
# map/2026-12-22-castle-area-and-ruins-mountain, about 176 phone px a tile):
#   1. the ordinary dark patches, the ground's own shapes, in the castle's greys (map-ground.ts: 111,115,139 / 89,91,112)
#   2. darker blobs (79,81,99) with round scalloped edges, holding the crater rings and the wreckage
# and small wreckage clusters spread fairly evenly over the rest.
# Measured in her shots: the darker blobs cover about 12% of the ground, the biggest about 2 tiles across; outside them
# about 11 wreckage clusters in 40 square tiles (0.28 a square tile), each about 0.65 tiles across.
# Every blob and cluster is cut from her shots (its own pixels), the blobs' outlines rounded into the game's scallops,
# and laid with wrap-round over a seamless floor of 32 tiles (48 px a tile).
#   python3 castle_craters.py OUT.webp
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
rgb_all = np.zeros((SZ, SZ, 3), np.float32); al = np.zeros((SZ, SZ), np.float32)
def lay(p, m, y0, x0):
    if rng.random() < .5: p, m = p[:, ::-1], m[:, ::-1]
    p = cv2.resize(np.ascontiguousarray(p), None, fx=K, fy=K, interpolation=cv2.INTER_AREA)
    m = cv2.resize(np.ascontiguousarray(m), None, fx=K, fy=K, interpolation=cv2.INTER_AREA)
    h, w = m.shape; ys = (np.arange(h) + y0) % SZ; xs = (np.arange(w) + x0) % SZ
    cur = al[np.ix_(ys, xs)]
    rgb_all[np.ix_(ys, xs)] = rgb_all[np.ix_(ys, xs)] * (1 - m[..., None]) + p * m[..., None]
    al[np.ix_(ys, xs)] = cur + m * (1 - cur)
# clusters first, evenly: a jittered grid at the game's 0.28 a square tile
step = SZ / np.sqrt(0.28 * TILES * TILES)
for gy in np.arange(0, SZ, step):
    for gx in np.arange(0, SZ, step):
        p, m = clusters[rng.integers(len(clusters))]
        lay(p, m, int(gy + rng.uniform(0, step)), int(gx + rng.uniform(0, step)))
# then the darker blobs until they cover the game's share; a big one is picked as often as in the game (each by its
# share of the ground), so one big cluster does not repeat across the screen
weight = np.array([1 / np.sqrt(m.sum()) for _, m in blobs]); weight /= weight.sum()
k = 0; covered = np.zeros_like(al)
while (covered > 0.5).mean() < 0.12 and k < 3000:
    p, m = blobs[rng.choice(len(blobs), p=weight)]; k += 1
    y0, x0 = rng.integers(0, SZ, 2)
    before = al.copy(); lay(p, m, y0, x0); covered = np.maximum(covered, al - before)
out = np.dstack([np.clip(rgb_all / np.maximum(al[..., None], 1e-3), 0, 255)[..., ::-1], al * 255]).astype(np.uint8)
Image.fromarray(out).save(sys.argv[1], quality=92)
print(len(blobs), 'blobs and', len(clusters), 'clusters cut;', k, 'blobs laid')
