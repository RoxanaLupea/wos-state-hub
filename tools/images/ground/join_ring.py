# Joins a layer whose Tundra ring was laid again (quilt_screen.py with RING) to the layer as it was, so that only the
# ring changes and the two meet along the line where they already agree most: on each of the ring's four sides, across a
# band at its outer edge, a seam is found row by row (the least mismatch, moving a little at a time), never a straight cut
# (her, 21 Dec 18:59: one balanced layer, nothing else changed). Then the Tundra is thinned towards Fertile Land along the
# game's small shapes (thin_towards_middle.py's way), and crumbs and pinholes left by it are cleared.
#   python3 join_ring.py OLD.svg NEW.json OUT.svg PX_A_TILE WORN TEXTURE.svg
import json, re, sys
import numpy as np, cv2, cairocffi as cairo
from skimage import measure

old_svg, new_json, out, ppt, WORN, texture_svg = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4]), float(sys.argv[5]), sys.argv[6]
SCALE, OUTER, INNER, BAND, CLEAR = 4, 300.0, 150.0, (292.0, 338.0), 165.0
side = 1200 * SCALE

def draw(paths):
    surface = cairo.ImageSurface(cairo.FORMAT_A8, side, side)
    pen = cairo.Context(surface); pen.scale(SCALE, SCALE); pen.set_fill_rule(cairo.FILL_RULE_EVEN_ODD)
    for piece in paths:
        p = re.findall(r'(-?[\d.]+) (-?[\d.]+)', piece)
        if len(p) < 3: continue
        pen.move_to(float(p[0][0]), float(p[0][1]))
        for a, b in p[1:]: pen.line_to(float(a), float(b))
        pen.close_path()
    pen.fill(); surface.flush()
    return np.ndarray((side, surface.get_stride()), np.uint8, surface.get_data())[:, :side] > 127

text = open(old_svg).read(); d = re.search(r' d="([^"]*)"', text).group(1)
old = draw(d.split('Z'))
new = draw(json.load(open(new_json))['paths'])
t = (np.arange(side, dtype=np.float32) + 0.5) / SCALE
X, Y = np.meshgrid(t, t)
reach = np.maximum(np.abs(X - 600), np.abs(Y - 600))

# the join: a graph cut across the band at the ring's outer edge (as image quilting joins its pieces): inside the band
# is the new ring, outside it the layer as it was, and the line between them goes where the two already agree, so it
# follows shape edges and never runs straight
import maxflow
small = 2                                                       # pixels a tile for the cut
lo_px, hi_px = int((600 - BAND[1]) * small), int((600 + BAND[1]) * small)
take = lambda m: cv2.resize(m.astype(np.uint8), (1200 * small, 1200 * small), interpolation=cv2.INTER_AREA)[lo_px:hi_px, lo_px:hi_px]
old_s, new_s = take(old).astype(np.float32), take(new).astype(np.float32)
ts = (np.arange(lo_px, hi_px) + 0.5) / small
reach_s = np.maximum(np.abs(ts[None, :] - 600), np.abs(ts[:, None] - 600))
differ = np.abs(old_s - new_s) + 0.02
graph = maxflow.Graph[float](); nodes = graph.add_grid_nodes(differ.shape)
right = np.zeros_like(differ); right[:, :-1] = differ[:, :-1] + differ[:, 1:]
down = np.zeros_like(differ); down[:-1, :] = differ[:-1, :] + differ[1:, :]
graph.add_grid_edges(nodes, weights=right, structure=np.array([[0, 0, 0], [0, 0, 1], [0, 0, 0]]), symmetric=True)
graph.add_grid_edges(nodes, weights=down, structure=np.array([[0, 0, 0], [0, 0, 0], [0, 1, 0]]), symmetric=True)
big = 1e9
graph.add_grid_tedges(nodes, np.where(reach_s < BAND[0], big, 0), np.where(reach_s >= BAND[1] - 1, big, 0))
graph.maxflow()
new_side_s = ~graph.get_grid_segments(nodes)                   # True: the source side, the new ring
cut_mask = np.zeros((1200 * small, 1200 * small), bool); cut_mask[lo_px:hi_px, lo_px:hi_px] = new_side_s
within = cv2.resize(cut_mask.astype(np.uint8), (side, side), interpolation=cv2.INTER_NEAREST).astype(bool)
joined = np.where(within, new, old)
print('ring dark before', round(old[(reach >= INNER) & (reach < OUTER)].mean() * 100), '% now', round(joined[(reach >= INNER) & (reach < OUTER)].mean() * 100), '%; outside the band unchanged:', bool((joined[reach >= BAND[1]] == old[reach >= BAND[1]]).all()))

# thinning towards Fertile Land along the game's small shapes; nothing inside CLEAR
depth = cv2.distanceTransform(joined.astype(np.uint8), cv2.DIST_L2, 5) / SCALE
worn = (1 - np.clip((reach - INNER) / (OUTER - INNER), 0, 1)) * WORN
texture = draw(re.search(r' d="([^"]*)"', open(texture_svg).read()).group(1).split('Z')).astype(np.float32)
texture = cv2.GaussianBlur(texture, (0, 0), 1.5 * SCALE); texture = (texture - texture.mean()) / (texture.std() + 1e-6)
worn = worn * np.clip(1 - 0.45 * texture, 0.2, 2.0)
kept = joined & (depth > worn) & (reach >= CLEAR)
# crumbs and pinholes: pieces and holes under 40 square tiles inside the Tundra go
for flip in (False, True):
    m = ~kept if flip else kept
    n, labels, stats, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8), connectivity=4)
    small = np.zeros(n, bool); small[1:] = stats[1:, 4] < 40 * SCALE * SCALE
    hit = small[labels] & (reach < OUTER)
    kept = np.where(hit, flip, kept)
kept = np.where(reach >= OUTER + 1, joined, kept)
for k in range(15):
    here = (reach >= INNER + 10 * k) & (reach < INNER + 10 * k + 10)
    if k in (0, 5, 10, 14): print(f'ring {INNER + 10 * k:.0f}: dark {kept[here].mean() * 100:.0f}%')
tol = 0.25 / ppt; digits = max(1, int(np.ceil(-np.log10(tol))) + 1)
found, _ = cv2.findContours(kept.astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
paths = []
for c in found:
    if len(c) < 4: continue
    pts = (c[:, 0, :].astype(np.float64) + 0.5) / SCALE
    q = np.roll(pts, -1, 0); pts = np.concatenate([0.75 * pts + 0.25 * q, 0.25 * pts + 0.75 * q], 1).reshape(-1, 2)
    pts = measure.approximate_polygon(np.vstack([pts, pts[:1]]), tolerance=tol)
    if len(pts) >= 4: paths.append('M' + 'L'.join(f'{a:.{digits}f} {b:.{digits}f}' for a, b in pts[:-1]) + 'Z')
open(out, 'w').write(text.replace(d, ''.join(paths)))
print(len(paths), 'outlines')
