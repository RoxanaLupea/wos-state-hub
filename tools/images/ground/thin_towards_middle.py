# Fewer and fewer dark shapes through the Tundra towards Fertile Land (her, 21 Dec 13:40: "we would prefer to have the
# icefield dark spots finish here cause this is basically the transition between the icefield with the dark patches
# towards the fertile land, so it only makes sense to have less and less dark spots as we get closer to that").
# Outside the Tundra the shapes stay as they are. Across it whole pieces of them are left out, more the nearer Fertile
# Land, none left at its edge: each shape is split into pieces at its narrow joins (where two blobs meet), and a piece is
# kept or left out whole, so every edge left is the game's own outline or a short cut across a narrow join (her, 21 Dec
# 13:56: no shapes of our own making, such as the round arcs that wearing them away from their edges gave).
#   python3 thin_towards_middle.py IN.svg OUT.svg PX_A_TILE PIECE    (PIECE: about how far apart the pieces' middles are,
#   in tiles, by the layer's shapes' size; PX_A_TILE: the screen pixels a tile at the zoom the
#   layer is seen at, as make_zone_layers.py takes it, so the outlines keep its detail)
import re, sys
import numpy as np, cv2, cairocffi as cairo
from skimage import measure, segmentation, feature

OUTER, INNER = 300.0, 150.0     # the Tundra's outer and inner edges, tiles from the middle (the game's squares)
SCALE = 4                       # pixels a tile while working

source, out, ppt, PIECE = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4])
text = open(source).read()
d = re.search(r' d="([^"]*)"', text).group(1)
side = 1200 * SCALE
surface = cairo.ImageSurface(cairo.FORMAT_A8, side, side)
pen = cairo.Context(surface); pen.scale(SCALE, SCALE); pen.set_fill_rule(cairo.FILL_RULE_EVEN_ODD)
for piece in d.split('Z'):
    points = re.findall(r'(-?[\d.]+) (-?[\d.]+)', piece)
    if len(points) < 3: continue
    pen.move_to(float(points[0][0]), float(points[0][1]))
    for a, b in points[1:]: pen.line_to(float(a), float(b))
    pen.close_path()
pen.fill(); surface.flush()
dark = np.ndarray((side, surface.get_stride()), np.uint8, surface.get_data())[:, :side] > 127
inside = cv2.distanceTransform(dark.astype(np.uint8), cv2.DIST_L2, 5)
# the pieces: one round each thick part of a shape (its distance from the edge peaks there), split where they meet
peaks = feature.peak_local_max(inside, min_distance=int(PIECE * SCALE / 2), labels=dark.astype(np.int32), exclude_border=False)
markers = np.zeros(dark.shape, np.int32); markers[tuple(peaks.T)] = np.arange(1, len(peaks) + 1)
pieces = segmentation.watershed(-inside, markers, mask=dark)
# each piece kept or left out by where its middle is, the share kept falling across the Tundra towards Fertile Land
count = pieces.max() + 1
ys, xs = np.nonzero(pieces); labels = pieces[ys, xs]
middle_x = np.bincount(labels, xs, count) / np.maximum(np.bincount(labels, None, count), 1) / SCALE
middle_y = np.bincount(labels, ys, count) / np.maximum(np.bincount(labels, None, count), 1) / SCALE
reach = np.maximum(np.abs(middle_x - 600), np.abs(middle_y - 600))
share = np.clip((reach - INNER) / (OUTER - INNER), 0, 1)
draw = np.random.default_rng(1458).random(count)
keep = draw < share; keep[0] = False
kept = keep[pieces] & dark
print('dark', round(dark.mean() * 100, 1), '% ->', round(kept.mean() * 100, 1), '%')
# outlines in tile units, thinned to what shows at the layer's zoom (a quarter of a screen pixel), corners cut once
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
