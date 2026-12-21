# A few extra dark shapes in the Tundra of a layer she approved (her, 21 Dec 18:11: "i liked it but it needed a few
# extra shapes"): whole islands from the game's own traced shapes (a closer layer, scaled up to this layer's size), set
# in the Tundra's empty places, more of them next to the Icefield than next to Fertile Land. Nothing already there moves:
# the new outlines are added to the layer's own, never touching its shapes.
#   python3 add_tundra_shapes.py LAYER.svg SOURCE.svg TIMES COUNT OUT.svg PX_A_TILE
import re, sys
import numpy as np, cv2, cairocffi as cairo
from skimage import measure

layer, source, times, count, out, ppt = sys.argv[1], sys.argv[2], float(sys.argv[3]), int(sys.argv[4]), sys.argv[5], float(sys.argv[6])
OUTER, INNER, SCALE = 300.0, 150.0, 2
side = 1200 * SCALE
def draw(path_data, size=side, scale=SCALE, shift=(0, 0)):
    surface = cairo.ImageSurface(cairo.FORMAT_A8, size, size)
    pen = cairo.Context(surface); pen.translate(*shift); pen.scale(scale, scale); pen.set_fill_rule(cairo.FILL_RULE_EVEN_ODD)
    for piece in path_data.split('Z'):
        p = re.findall(r'(-?[\d.]+) (-?[\d.]+)', piece)
        if len(p) < 3: continue
        pen.move_to(float(p[0][0]), float(p[0][1]))
        for a, b in p[1:]: pen.line_to(float(a), float(b))
        pen.close_path()
    pen.fill(); surface.flush()
    return np.ndarray((size, surface.get_stride()), np.uint8, surface.get_data())[:, :size] > 127
text = open(layer).read(); d = re.search(r' d="([^"]*)"', text).group(1)
dark = draw(d)
t = (np.arange(side) + 0.5) / SCALE
reach = np.maximum(np.abs(t[None, :] - 600), np.abs(t[:, None] - 600))
# islands of the source layer, scaled up: whole shapes without holes, about the size of this layer's patches
src = draw(re.search(r' d="([^"]*)"', open(source).read()).group(1))
n, labels, stats, _ = cv2.connectedComponentsWithStats(src.astype(np.uint8))
islands = []
for i in range(1, n):
    x, y, w, h, area = stats[i]
    size = max(w, h) / SCALE * times
    if not 25 <= size <= 70: continue
    piece = (labels[y:y + h, x:x + w] == i).astype(np.uint8)
    padded = np.pad(piece, 1); outside = (1 - padded).copy()
    cv2.floodFill(outside, None, (0, 0), 2)
    if ((outside == 1) & (padded == 0)).any(): continue                     # has a hole
    big = cv2.resize(piece * 255, (int(w * times), int(h * times)), interpolation=cv2.INTER_LINEAR) > 127
    islands.append(big)
rng = np.random.default_rng(1458); rng.shuffle(islands)
# where there is room: away from every dark shape, inside the Tundra, more often next to the Icefield
room = cv2.distanceTransform((~dark).astype(np.uint8), cv2.DIST_L2, 5) / SCALE
added = np.zeros_like(dark); placed = 0
for island in islands:
    if placed >= count: break
    h, w = island.shape; half = max(h, w) / SCALE / 2
    for _ in range(400):
        cx, cy = rng.uniform(INNER + half, 1200 - INNER - half), rng.uniform(INNER + half, 1200 - INNER - half)
        r = max(abs(cx - 600), abs(cy - 600))
        if not (INNER + 30 + half <= r <= OUTER - half - 5): continue
        if rng.random() > (r - INNER) / (OUTER - INNER): continue          # fewer towards Fertile Land
        y0, x0 = int(cy * SCALE - h / 2), int(cx * SCALE - w / 2)
        spot = (slice(y0, y0 + h), slice(x0, x0 + w))
        if (room[spot][island] < 6).any() or (added[spot] & island).any(): continue   # keeps clear of other shapes
        added[spot] |= island; placed += 1; break
print(placed, 'shapes added of', len(islands), 'islands')
tol = 0.25 / ppt; digits = max(1, int(np.ceil(-np.log10(tol))) + 1)
outlines, _ = cv2.findContours(added.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
paths = []
for c in outlines:
    pts = (c[:, 0, :].astype(np.float64) + 0.5) / SCALE
    for _ in range(2):
        q = np.roll(pts, -1, 0); pts = np.concatenate([0.75 * pts + 0.25 * q, 0.25 * pts + 0.75 * q], 1).reshape(-1, 2)
    pts = measure.approximate_polygon(np.vstack([pts, pts[:1]]), tolerance=tol)
    if len(pts) >= 4: paths.append('M' + 'L'.join(f'{a:.{digits}f} {b:.{digits}f}' for a, b in pts[:-1]) + 'Z')
open(out, 'w').write(text.replace(d, d + ''.join(paths)))
