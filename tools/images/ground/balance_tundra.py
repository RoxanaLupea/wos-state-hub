# Balances a layer's dark shapes across the Tundra (her, 21 Dec 18:04: "go with b but keep in mind i like how it looks
# now, we just need to balance it more"): next to the Icefield the Tundra gets the Icefield's share of dark, falling
# evenly to none at Fertile Land's edge. Outside the Tundra nothing changes.
#   1. where the layer is thin in the Tundra, whole shapes of the same layer, turned or mirrored, are added (whole, never
#      cut; reaching at most 45 tiles into the Icefield side of the border's blend);
#   2. then each ring of the Tundra is worn from the shapes' edges just enough to leave its share (as the thinning she
#      approved at step 1).
#   python3 balance_tundra.py IN.svg OUT.svg PX_A_TILE
import re, sys
import numpy as np, cv2, cairocffi as cairo
from skimage import measure

OUTER, INNER = 300.0, 150.0          # the Tundra's edges, tiles from the middle
SCALE = 4                            # pixels a tile while working
source, out, ppt = sys.argv[1], sys.argv[2], float(sys.argv[3])
text = open(source).read()
d = re.search(r' d="([^"]*)"', text).group(1)
side = 1200 * SCALE

def draw(path_data, turn=None):
    surface = cairo.ImageSurface(cairo.FORMAT_A8, side, side)
    pen = cairo.Context(surface); pen.scale(SCALE, SCALE); pen.set_fill_rule(cairo.FILL_RULE_EVEN_ODD)
    for piece in path_data.split('Z'):
        points = np.array(re.findall(r'(-?[\d.]+) (-?[\d.]+)', piece), float)
        if len(points) < 3: continue
        if turn: points = np.stack(turn(points[:, 0], points[:, 1]), 1)
        pen.move_to(*points[0])
        for x, y in points[1:]: pen.line_to(x, y)
        pen.close_path()
    pen.fill(); surface.flush()
    return np.ndarray((side, surface.get_stride()), np.uint8, surface.get_data())[:, :side] > 127

dark = draw(d)
t = (np.arange(side, dtype=np.float32) + 0.5) / SCALE
reach = np.maximum(np.abs(t[None, :] - 600), np.abs(t[:, None] - 600))
tundra = (reach >= INNER) & (reach < OUTER)
icefield_share = dark[(reach >= OUTER) & (reach < OUTER + 150)].mean()
want = lambda r: icefield_share * np.clip((r - INNER) / (OUTER - INNER), 0, 1)     # the share each ring keeps

# 1. the same layer turned and mirrored (seven ways): its whole shapes whose middle is in the Tundra and that reach at
#    most 45 tiles past its outer edge (the half of the border's blend on the Icefield side), added one by one, the rings
#    shortest of dark first, until each ring has its share (her 18:09: the first try left the outer Tundra as before)
REACH_OUT = 45
turns = [lambda x, y: (y, 1200 - x), lambda x, y: (1200 - x, 1200 - y), lambda x, y: (1200 - y, x), lambda x, y: (y, x),
         lambda x, y: (1200 - x, y), lambda x, y: (x, 1200 - y), lambda x, y: (1200 - y, 1200 - x)]
ring = np.clip(((reach - INNER) / 10).astype(int), 0, 15)    # 10-tile rings across the Tundra
added = dark.copy()
ring_area = np.array([(tundra & (ring == k)).sum() for k in range(15)])
for turn in turns:
    shapes = draw(d, turn)
    count, labels, stats, middles = cv2.connectedComponentsWithStats(shapes.astype(np.uint8))
    order = np.argsort(-stats[1:, 4]) + 1                    # big ones first
    for i in order:
        x, y, w, h, _ = stats[i]
        corners = np.array([[x, y], [x + w, y], [x, y + h], [x + w, y + h]], float) / SCALE
        far = np.maximum(np.abs(corners[:, 0] - 600), np.abs(corners[:, 1] - 600)).max()
        mx, my = middles[i] / SCALE; middle = max(abs(mx - 600), abs(my - 600))
        if far >= OUTER + REACH_OUT or not (INNER + 40 <= middle < OUTER): continue
        k = min(14, int((middle - INNER) / 10))
        here = tundra & (ring == k)
        if added[here].mean() >= want(INNER + 10 * k + 5) * 1.15: continue   # this ring has enough
        piece = labels[y:y + h, x:x + w] == i
        added[y:y + h, x:x + w] |= piece
# 2. each ring worn from the shapes' edges to its share
depth = cv2.distanceTransform(added.astype(np.uint8), cv2.DIST_L2, 5) / SCALE
worn = np.zeros(15)
for k in range(15):
    here = tundra & (ring == k)
    goal = want(INNER + 10 * k + 5)
    low, high = 0.0, 80.0
    for _ in range(25):
        mid = (low + high) / 2
        if (added[here] & (depth[here] > mid)).mean() > goal: low = mid
        else: high = mid
    worn[k] = high
centres = INNER + 10 * np.arange(15) + 5
wear = np.where(tundra, np.interp(reach, centres, worn), 0)   # smooth from ring to ring
near = (reach >= OUTER) & (reach < OUTER + REACH_OUT)
kept = np.where(tundra, added & (depth > wear), np.where(near, added, dark))
kept &= ~(reach < INNER) | dark                                 # Fertile Land as it was
for k in (0, 7, 14):
    here = tundra & (ring == k)
    print(f'ring {INNER + 10 * k:.0f}-{INNER + 10 * k + 10:.0f}: dark {dark[here].mean() * 100:.0f}% -> {kept[here].mean() * 100:.0f}% (want {want(INNER + 10 * k + 5) * 100:.0f}%)')
far = ~tundra & ~near
print('outside the Tundra and its 45-tile edge unchanged:', bool((kept[far] == dark[far]).all()))
tol = 0.25 / ppt; digits = max(1, int(np.ceil(-np.log10(tol))) + 1)
outlines, _ = cv2.findContours(kept.astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
paths = []
for c in outlines:
    if len(c) < 4: continue
    pts = (c[:, 0, :].astype(np.float64) + 0.5) / SCALE
    q = np.roll(pts, -1, 0); pts = np.concatenate([0.75 * pts + 0.25 * q, 0.25 * pts + 0.75 * q], 1).reshape(-1, 2)
    pts = measure.approximate_polygon(np.vstack([pts, pts[:1]]), tolerance=tol)
    if len(pts) < 4: continue
    paths.append('M' + 'L'.join(f'{a:.{digits}f} {b:.{digits}f}' for a, b in pts[:-1]) + 'Z')
open(out, 'w').write(text.replace(d, ''.join(paths)))
print(len(paths), 'outlines')
