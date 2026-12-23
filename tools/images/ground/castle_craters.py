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
# Her 19:08 and shot 01: the textured kind is a whole patch of its own, about as big as the plain ones (at least half of
# one), with its own scalloped edge, beside the plain patches and never inside or over them; the craters (darker round
# blobs with rings) and the wreckage spread across all of it. The plain ones stay smooth and bare.

# The texture inside a textured patch, measured in her shot 01's (20:15: "too much and not accurate"), in the
# screen's own plane as her shots are (map-ground.ts lays it so; 48 px a tile width, her shots 176):
#   the plain patches' grey 89,91,112, about a third
#   medium-dark soft blobs 82,84,102 on top, about a third, 0.6-1.5 tiles
#   darker blobs 77,79,95, about an eighth, smaller
#   crater rings (dark ring, short streaks), about 0.4 tile, about one in 10 tiles
#   wreckage clusters spread fairly evenly, about one in 3 tiles; the pieces cover about 7%
PX = 48; SZ = 32 * PX; K = PX / 176
def periodic(feature_px):
    f = np.sqrt(np.fft.fftfreq(SZ)[:, None] ** 2 + np.fft.fftfreq(SZ)[None, :] ** 2); f[0, 0] = 1
    sp = (rng.normal(size=(SZ, SZ)) + 1j * rng.normal(size=(SZ, SZ))) * np.exp(-(f * feature_px) ** 2) * f ** -0.6
    sp[0, 0] = 0; n = np.real(np.fft.ifft2(sp)); return (n - n.mean()) / n.std()
def share(noise, part):                                           # the level above which `part` of the floor lies
    return noise > np.quantile(noise, 1 - part)
tex = np.empty((SZ, SZ, 3), np.float32); tex[:] = (89, 91, 112)
mid = share(periodic(PX * 0.35) + 0.35 * periodic(PX * 0.08), 0.34)
dark = share(periodic(PX * 0.2) + 0.4 * periodic(PX * 0.05) + 1.2 * mid, 0.12)
for m, col in ((mid, (82, 84, 102)), (dark, (77, 79, 95))):
    soft = cv2.GaussianBlur(np.pad(m.astype(np.float32), 8, mode='wrap'), (0, 0), 1.2)[8:-8, 8:-8]
    tex = tex * (1 - soft[..., None]) + np.array(col, np.float32) * soft[..., None]
def stamp(p, m, cy, cx):
    h, w = m.shape; yi = (np.arange(h) + cy - h // 2) % SZ; xi = (np.arange(w) + cx - w // 2) % SZ
    tex[np.ix_(yi, xi)] = tex[np.ix_(yi, xi)] * (1 - m[..., None]) + p * m[..., None]
# crater rings, cut whole from her shot 01 (three seen there), each with a soft round edge
craters = []
for x, y, r in ((580, 1180, 40), (680, 1290, 60), (570, 1500, 55)):
    I = cv2.imread(D + '01.png').astype(np.float32)[..., ::-1]; R = int(r * 1.5)
    p = I[y - R:y + R, x - R:x + R]; yy, xx = np.mgrid[-R:R, -R:R]; d = np.sqrt(xx ** 2 + yy ** 2) / r
    m = np.clip((1.4 - d) / 0.3, 0, 1)
    craters.append((cv2.resize(p, None, fx=K, fy=K, interpolation=cv2.INTER_AREA), cv2.resize(m, None, fx=K, fy=K, interpolation=cv2.INTER_AREA)))
tiles_on_floor = SZ * SZ / (PX * PX / 2)                          # a tile's diamond is a width by half a width, halved
for _ in range(int(tiles_on_floor / 10)):
    p, m = craters[rng.integers(len(craters))]
    if rng.random() < .5: p, m = p[:, ::-1], m[:, ::-1]
    stamp(p, m, *rng.integers(0, SZ, 2))
# wreckage clusters on a jittered grid, each cut whole from her shots (its own pixels)
clusters = []
for name in ('01', '02', '03'):
    I = cv2.imread(D + name + '.png').astype(np.float32)
    h, w = I.shape[:2]; c = I[int(h * .2):int(h * .8), int(w * .03):int(w * .85)]; L = c.sum(2)
    mu = cv2.blur(L, (5, 5)); sd = np.sqrt(np.maximum(cv2.blur(L * L, (5, 5)) - mu * mu, 0))
    marker = cv2.dilate(((L > 420) | (c[..., 0] - c[..., 2] > 35)).astype(np.uint8), np.ones((15, 15), np.uint8)).astype(bool)
    piece = ((sd > 12) & ~marker).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.dilate(piece, np.ones((21, 21), np.uint8)))
    for i in range(1, n):
        x, y, bw, bh, a2 = st[i]
        if a2 < 800 or bw > 220 or bh > 220 or x < 3 or y < 3 or x + bw > c.shape[1] - 3 or y + bh > c.shape[0] - 3: continue
        if marker[y:y + bh, x:x + bw].any(): continue
        own = piece[y:y + bh, x:x + bw] * (lab[y:y + bh, x:x + bw] == i)
        m = np.clip(cv2.GaussianBlur(cv2.dilate(own, np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), 1.2) * 1.4, 0, 1)
        clusters.append((cv2.resize(c[y:y + bh, x:x + bw][..., ::-1], None, fx=K, fy=K, interpolation=cv2.INTER_AREA),
                         cv2.resize(m, None, fx=K, fy=K, interpolation=cv2.INTER_AREA)))
print(len(clusters), 'wreckage clusters cut')
gap = np.sqrt(3 * PX * PX / 2)                                    # one in about 3 tiles
for gy in np.arange(0, SZ, gap):
    for gx in np.arange(0, SZ, gap):
        p, m = clusters[rng.integers(len(clusters))]
        if rng.random() < .5: p, m = p[:, ::-1], m[:, ::-1]
        stamp(p, m, int(gy + rng.uniform(0, gap)), int(gx + rng.uniform(0, gap)))
Image.fromarray(np.clip(tex, 0, 255).astype(np.uint8)).save(sys.argv[1], quality=92)
L = tex.sum(2); mu = cv2.blur(L, (5, 5)); sdv = np.sqrt(np.maximum(cv2.blur(L * L, (5, 5)) - mu * mu, 0))
print('texture: detail share', round(float((sdv > 12).mean()), 3))
N, P = 128, 32

# Where: whole patches in the open ground of step 6's floor (layer-8, 128 tiles repeating), 2.5 to 4 tiles across like
# the plain ones, kept a little apart from them, until they are about a fifth of the ground as in her shots (01: 22%,
# 02-03: 12%; the plain ones 33-38%).
N, P = 128, 32
# the castle has no toned-down shade (her castle shots: two greys and the textured kind): there step 6's dark patches
# are its plain ones (28%), and the textured ones are picked from step 6's toned-down patches beside them (23 Dec), so
# they sit beside the plain ones as in her shot 01; the rest of the toned shade is the castle's light ground
L8 = '/home/claude/wsh-preview/public/images/map/ground/layers/'
plain8 = cv2.resize(np.asarray(Image.open(L8 + 'layer-8.webp').convert('L')), (128 * 32, 128 * 32)) > 127
toned8 = cv2.resize(np.asarray(Image.open(L8 + 'layer-8-toned.webp').convert('L')), (128 * 32, 128 * 32)) > 127
layer = ((toned8 & ~plain8) * 255).astype(np.uint8)
dark = layer > 127
# The dark ground cut into patches about as big as the game's (2.5-4 tiles): seeds about 3 tiles apart, each dark
# pixel going to its nearest seed along the dark ground (watershed). About a third of the patches, by area, are the
# textured kind, each whole; the others stay plain. They touch side by side and never overlap.
S2 = N * P
# each dark pixel goes to its nearest seed (seeds about 3 tiles apart), the cells' borders bent by smooth noise so the
# line between a textured patch and a plain one curves like the game's, not a straight cut
gap = int(P * 3.2); pts = []
for gy in range(0, S2, gap):
    for gx in range(0, S2, gap): pts.append((gx + rng.integers(0, gap), gy + rng.integers(0, gap)))
pts = np.array(pts); k = len(pts)
lab_small = np.zeros((S2 // 8, S2 // 8), np.int32)
yy, xx = np.mgrid[0:S2 // 8, 0:S2 // 8] * 8
noise = [cv2.resize(cv2.GaussianBlur(rng.normal(size=(S2 // 64, S2 // 64)).astype(np.float32), (0, 0), 1.5), (S2 // 8, S2 // 8)) for _ in range(2)]
wx = xx + noise[0] * P * 2.5; wy = yy + noise[1] * P * 2.5
best = np.full(wx.shape, np.inf)
for i, (px, py) in enumerate(pts):
    dx = np.abs(wx - px); dx = np.minimum(dx, S2 - dx); dy = np.abs(wy - py); dy = np.minimum(dy, S2 - dy)
    d = dx * dx + dy * dy; better = d < best; best[better] = d[better]; lab_small[better] = i + 1
markers = cv2.resize(lab_small, (S2, S2), interpolation=cv2.INTER_NEAREST)
area = np.bincount((markers * dark).ravel(), minlength=k + 1); area[0] = 0
order = rng.permutation(np.arange(1, k + 1)); chosen = []; total = 0; want = 0.3 * dark.sum()    # her castle shots: 12-22% textured (lighter for the map, 23 Dec)
for i in order:
    if total >= want: break
    if area[i] == 0: continue
    chosen.append(i); total += area[i]
pick = (np.isin(markers, chosen) & dark).astype(np.uint8) * 255
def disc2(img, cx, cy, r, v):
    for dx in (-S2, 0, S2):
        for dy in (-S2, 0, S2): cv2.circle(img, (int(cx + dx), int(cy + dy)), max(1, int(r)), v, -1, cv2.LINE_AA)
edge = cv2.Canny(pick, 50, 150); ey, ex = np.nonzero(edge)       # the textured patches' round, scalloped edge
for i in rng.choice(len(ex), size=len(ex) // 90, replace=False):
    disc2(pick, ex[i], ey[i], rng.uniform(0.12, 0.2) * P, 0)
sel = cv2.GaussianBlur((pick > 127).astype(np.float32), (0, 0), 1.2)
Image.fromarray((sel * 255).astype(np.uint8)).save(sys.argv[2], lossless=True)
print(len(chosen), 'textured; castle ground: textured', round(float((sel > .5).mean()), 2), 'plain', round(float(plain8.mean()), 2), 'open', round(float(1 - plain8.mean() - (sel > .5).mean()), 2))
