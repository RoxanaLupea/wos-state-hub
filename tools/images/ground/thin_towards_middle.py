# Fewer and fewer dark shapes through the Tundra towards Fertile Land (her, 21 Dec 13:40: "we would prefer to have the
# icefield dark spots finish here cause this is basically the transition between the icefield with the dark patches
# towards the fertile land, so it only makes sense to have less and less dark spots as we get closer to that").
# Outside the Tundra the shapes stay as they are. Across it each shape is worn away from its edges, more the nearer
# Fertile Land: thin parts go first, the big ones shrink to small spots, and by Fertile Land's edge none are left.
# Worn evenly from the edges, the fronts came out as round arcs (her, 21 Dec 13:56 and 18:49: the round cuts next to
# Stronghold 2): how much each place is worn is now pushed up and down by the game's own small shapes (TEXTURE, a closer
# layer), so the worn edges follow their outlines' wiggle instead of circles. The amount worn overall stays the same.
#   python3 thin_towards_middle.py IN.svg OUT.svg PX_A_TILE WORN [TEXTURE.svg]    (WORN: tiles worn off at Fertile Land's edge, more
#   than the layer's thickest shape there, so none stay: its shapes' size sets it; PX_A_TILE: the screen pixels a tile at the zoom the
#   layer is seen at, as make_zone_layers.py takes it, so the outlines keep its detail)
import re, sys
import numpy as np, cv2, cairocffi as cairo
from skimage import measure

OUTER, INNER = 300.0, 150.0     # the Tundra's outer and inner edges, tiles from the middle (the game's squares)
SCALE = 4                       # pixels a tile while working

source, out, ppt, WORN = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4])
texture_file = sys.argv[5] if len(sys.argv) > 5 else None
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
inside = cv2.distanceTransform(dark.astype(np.uint8), cv2.DIST_L2, 5) / SCALE          # tiles to the shape's edge
t = (np.arange(side, dtype=np.float32) + 0.5) / SCALE
reach = np.maximum(np.abs(t[None, :] - 600), np.abs(t[:, None] - 600))
worn = (1 - np.clip((reach - INNER) / (OUTER - INNER), 0, 1)) * WORN
if texture_file:
    # the closer layer's shapes, drawn at this layer's size and softened a little: 1 on a shape, 0 off it
    texture_data = re.search(r' d="([^"]*)"', open(texture_file).read()).group(1)
    texture_surface = cairo.ImageSurface(cairo.FORMAT_A8, side, side)
    pen = cairo.Context(texture_surface); pen.scale(SCALE, SCALE); pen.set_fill_rule(cairo.FILL_RULE_EVEN_ODD)
    for piece in texture_data.split('Z'):
        points = re.findall(r'(-?[\d.]+) (-?[\d.]+)', piece)
        if len(points) < 3: continue
        pen.move_to(float(points[0][0]), float(points[0][1]))
        for a, b in points[1:]: pen.line_to(float(a), float(b))
        pen.close_path()
    pen.fill(); texture_surface.flush()
    texture = np.ndarray((side, texture_surface.get_stride()), np.uint8, texture_surface.get_data())[:, :side].astype(np.float32) / 255
    texture = cv2.GaussianBlur(texture, (0, 0), 1.5 * SCALE)
    texture = (texture - texture.mean()) / (texture.std() + 1e-6)
    # worn more where the texture has no shape and less where it has one, around the same amount on average
    worn = worn * np.clip(1 - 0.45 * texture, 0.2, 2.0)
kept = dark & (inside > worn)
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
