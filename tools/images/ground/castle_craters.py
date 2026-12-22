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

# The texture: chunks of her shots' textured patches (inside them: the patch's grey with craters and wreckage, found
# as ground of the patches' tones with dense detail), laid until they fill a seamless floor of 32 tiles.
chunks = []
for name in ('01', '02', '03'):
    I = cv2.imread(D + name + '.png').astype(np.float32)
    h, w = I.shape[:2]; c = I[int(h * .2):int(h * .8), int(w * .03):int(w * .85)]
    L = c.sum(2); Lb = cv2.GaussianBlur(L, (0, 0), 10)
    mu = cv2.blur(L, (5, 5)); sd = np.sqrt(np.maximum(cv2.blur(L * L, (5, 5)) - mu * mu, 0))
    marker = cv2.dilate(((L > 420) | (c[..., 0] - c[..., 2] > 35)).astype(np.uint8), np.ones((15, 15), np.uint8)).astype(bool)
    busy = cv2.blur((sd > 10).astype(np.float32), (121, 121))
    textured = (Lb < 315) & (busy > 0.05) & ~marker
    textured = cv2.erode(textured.astype(np.uint8), np.ones((21, 21), np.uint8)).astype(bool)
    for y in range(0, c.shape[0] - 160, 40):
        for x in range(0, c.shape[1] - 160, 40):
            if textured[y:y + 160, x:x + 160].mean() > 0.97 and not marker[y:y + 160, x:x + 160].any(): chunks.append(c[y:y + 160, x:x + 160])
print(len(chunks), 'texture chunks')
yy, xx = np.mgrid[0:160, 0:160]; soft = np.clip(np.minimum.reduce([yy, xx, 159 - yy, 159 - xx]) / 35, 0, 1)
# laid edge to edge on a grid, each chunk whole (no mixing of two over each other, which blurred the detail into mush),
# with only a thin soft seam where neighbours meet
cs = int(160 * K); step = cs // 2; n = int(np.ceil(SZ / step))   # half-overlapping, so no chunk's square shows
tex = np.zeros((SZ, SZ, 3), np.float32); tw = np.zeros((SZ, SZ), np.float32)
ramp = np.sin(np.linspace(0, np.pi, cs)) ** 2 + 1e-3; seam = np.outer(ramp, ramp)
for gy in range(n):
    for gx in range(n):
        p = chunks[rng.integers(len(chunks))]
        if rng.random() < .5: p = p[:, ::-1]
        p = cv2.resize(np.ascontiguousarray(p), (cs, cs), interpolation=cv2.INTER_AREA)[..., ::-1]
        yi = (np.arange(cs) + gy * step) % SZ; xi = (np.arange(cs) + gx * step) % SZ
        tex[np.ix_(yi, xi)] += p * seam[..., None]; tw[np.ix_(yi, xi)] += seam
tex = tex / np.maximum(tw[..., None], 1e-3)
# her shot 01's textured patch, measured where it has no detail: the plain patches' grey (89,91,112); the craters and
# wreckage are what is darker, so the texture's ground is brought to that grey and its detail kept as it is
base = np.median(tex.reshape(-1, 3), axis=0)
tex = tex + (np.array([89, 91, 112], np.float32) - base)
# the game's textured patches read calmer than her busiest corners: detail at 70% of its contrast
tex = np.array([89, 91, 112], np.float32) + (tex - np.array([89, 91, 112], np.float32)) * 0.7
Image.fromarray(np.clip(tex, 0, 255).astype(np.uint8)).save(sys.argv[1], quality=92)
print('texture ground was', base.round(), 'now 89,91,112')

# Where: whole patches in the open ground of step 6's floor (layer-8, 128 tiles repeating), 2.5 to 4 tiles across like
# the plain ones, kept a little apart from them, until they are about a fifth of the ground as in her shots (01: 22%,
# 02-03: 12%; the plain ones 33-38%).
N, P = 128, 32
layer = np.asarray(Image.open('/home/claude/wsh-preview/public/images/map/ground/layers/layer-8.webp').convert('L'))
dark = cv2.resize(layer, (N * P, N * P), interpolation=cv2.INTER_LINEAR) > 127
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
order = rng.permutation(np.arange(1, k + 1)); chosen = []; total = 0; want = 0.33 * dark.sum()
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
print(k, 'patches,', len(chosen), 'textured; ground: textured', round(float((sel > .5).mean()), 2), 'plain', round(float(dark.mean() - (sel > .5).mean()), 2), 'open', round(float(1 - dark.mean()), 2))
