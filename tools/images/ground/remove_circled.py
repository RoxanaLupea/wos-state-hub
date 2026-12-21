import re, sys, numpy as np, cv2, cairocffi as cairo
from skimage import measure
src, out, ppt = sys.argv[1], sys.argv[2], 1.7
p = np.load('/tmp/circmap.npy'); Minv = p[:4].reshape(2, 2); off = p[4:]
M = np.linalg.inv(Minv)
SCALE = 4; side = 1200 * SCALE
text = open(src).read(); d = re.search(r' d="([^"]*)"', text).group(1)
s = cairo.ImageSurface(cairo.FORMAT_A8, side, side); c = cairo.Context(s); c.scale(SCALE, SCALE); c.set_fill_rule(cairo.FILL_RULE_EVEN_ODD)
for piece in d.split('Z'):
    q = re.findall(r'(-?[\d.]+) (-?[\d.]+)', piece)
    if len(q) < 3: continue
    c.move_to(float(q[0][0]), float(q[0][1])); [c.line_to(float(a), float(b)) for a, b in q[1:]]; c.close_path()
c.fill(); s.flush(); dark = np.ndarray((side, s.get_stride()), np.uint8, s.get_data())[:, :side] > 127
t = (np.arange(side, dtype=np.float32) + 0.5) / SCALE
TX, TY = np.meshgrid(t, t)
SX = M[0, 0] * TX + M[0, 1] * TY + off[0]; SY = M[1, 0] * TX + M[1, 1] * TY + off[1]
# her circles on her screenshot (centre, half width, half height)
rings = [(1540, 640, 36, 32), (1702, 605, 32, 26), (1832, 700, 75, 40), (1985, 778, 90, 70), (1385, 857, 125, 48), (1576, 918, 15, 15), (1640, 925, 50, 40)]
inside = np.zeros_like(dark)
for cx, cy, a, b in rings: inside |= ((SX - cx) / a) ** 2 + ((SY - cy) / b) ** 2 <= 1
n, labels, stats, _ = cv2.connectedComponentsWithStats(dark.astype(np.uint8), connectivity=8)
counts = np.bincount(labels[inside], minlength=n)
share = counts / np.maximum(stats[:, 4], 1)
gone = (share >= 0.5); gone[0] = False
print('removed', int(gone.sum()), 'pieces; partly circled kept:', [(i, round(share[i], 2), int(stats[i, 4] / SCALE / SCALE)) for i in range(1, n) if 0.05 < share[i] < 0.5][:10])
kept = dark & ~gone[labels]
# shapes joined to the rest: split into pieces where they narrow (as the game's shapes join), and a piece goes when it is
# mostly inside a circle, so what is left ends where a shape naturally narrows, not along the circle
from skimage import segmentation, feature
partly = np.zeros(n, bool); partly[1:] = (share[1:] > 0.02) & ~gone[1:]
region = kept & partly[labels]
small = 2; ds = cv2.resize(region.astype(np.uint8), (1200 * small, 1200 * small), interpolation=cv2.INTER_AREA) > 0
depth = cv2.distanceTransform(ds.astype(np.uint8), cv2.DIST_L2, 5)
peaks = feature.peak_local_max(depth, min_distance=10 * small, labels=ds.astype(np.int32), exclude_border=False)
markers = np.zeros(ds.shape, np.int32); markers[tuple(peaks.T)] = np.arange(1, len(peaks) + 1)
pieces = segmentation.watershed(-depth, markers, mask=ds)
inside_s = cv2.resize(inside.astype(np.uint8), (1200 * small, 1200 * small), interpolation=cv2.INTER_NEAREST) > 0
tot = np.bincount(pieces.ravel(), minlength=pieces.max() + 1); inn = np.bincount(pieces[inside_s], minlength=pieces.max() + 1)
drop = inn / np.maximum(tot, 1) >= 0.5; drop[0] = False
drop_full = cv2.resize(drop[pieces].astype(np.uint8), (side, side), interpolation=cv2.INTER_NEAREST) > 0
kept &= ~drop_full
print('pieces of joined shapes removed:', int(drop.sum()))
tol = 0.25 / ppt; digits = 3
found, _ = cv2.findContours(kept.astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
paths = []
for cc in found:
    if len(cc) < 4: continue
    pts = (cc[:, 0, :].astype(np.float64) + 0.5) / SCALE
    q = np.roll(pts, -1, 0); pts = np.concatenate([0.75 * pts + 0.25 * q, 0.25 * pts + 0.75 * q], 1).reshape(-1, 2)
    pts = measure.approximate_polygon(np.vstack([pts, pts[:1]]), tolerance=tol)
    if len(pts) >= 4: paths.append('M' + 'L'.join(f'{a:.{digits}f} {b:.{digits}f}' for a, b in pts[:-1]) + 'Z')
open(out, 'w').write(text.replace(d, ''.join(paths)))
