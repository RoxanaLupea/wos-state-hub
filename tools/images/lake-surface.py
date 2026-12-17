# The ice surface over the open ice of every lake (her, 17 Dec 14:18: "give the ice an icy look, like a few cracks
# here and there ... done by the algorithm"): one seamless picture, repeated over the map and shown only on open ice,
# so cracks run on across tiles with no seams. Cracks as in the game: thin light lines joining into large irregular
# cells, some sides missing; a few soft lighter patches. Fixed seed: the same picture every time.
# Usage: python3 tools/images/lake-surface.py OUT.webp   (4 x 4 tiles, 400 px per tile width)
import sys, numpy as np, cairocffi as cairo
from scipy.spatial import Voronoi
from PIL import Image

TILE = 400; W, H = 4 * TILE, int(round(4 * TILE / 1.41))
rng = np.random.default_rng(1458)
seeds = rng.random((17, 2)) * [W, H]          # cells about a tile across, as in her game lake
copies = np.vstack([seeds + [dx * W, dy * H] for dx in (-1, 0, 1) for dy in (-1, 0, 1)])
vor = Voronoi(copies)

def periodic_key(a, b):       # the same crack side in every copy gets the same decisions
    m = ((a + b) / 2) % [W, H]
    return int(m[0] // 7) * 1009 + int(m[1] // 7)

surface = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); ctx = cairo.Context(surface)
ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.set_line_join(cairo.LINE_JOIN_ROUND)

# soft lighter patches: a few waves that repeat exactly over the picture
yy, xx = np.mgrid[0:H, 0:W] / np.array([H, W])[:, None, None]
patch = sum(np.sin(2 * np.pi * (fx * xx + fy * yy) + ph) for fx, fy, ph in
            [(1, 2, 0.3), (2, -1, 1.7), (3, 1, 2.9), (1, -3, 4.1)])
patch = np.clip((patch - 1.2) / 2.0, 0, 1) * 0.10

for (i, j), ridge in zip(vor.ridge_points, vor.ridge_vertices):
    if -1 in ridge: continue
    a, b = vor.vertices[ridge[0]], vor.vertices[ridge[1]]
    if not (-W * 0.6 < (a[0] + b[0]) / 2 < W * 1.6 and -H * 0.6 < (a[1] + b[1]) / 2 < H * 1.6): continue
    r = np.random.default_rng(periodic_key(a, b))
    if r.random() < 0.15 or np.hypot(*(b - a)) < 40: continue      # a few sides missing, no tiny bits
    start, end = (0.0, 1.0) if r.random() < 0.85 else sorted(r.random(2))
    n = 7; ts = np.linspace(start, end, n)
    normal = np.array([-(b - a)[1], (b - a)[0]]) / (np.hypot(*(b - a)) + 1e-9)
    pts = [a + (b - a) * t + normal * (r.normal(0, 7) if 0 < k < n - 1 else 0) for k, t in enumerate(ts)]
    for width, alpha in ((8.0, 0.10), (2.2, 0.6)):     # a soft glow, then the crack itself
        ctx.set_source_rgba(0.92, 0.97, 1.0, alpha); ctx.set_line_width(width)
        ctx.move_to(*pts[0])
        for p in pts[1:]: ctx.line_to(*p)
        ctx.stroke()

buf = np.frombuffer(surface.get_data(), np.uint8).reshape(H, surface.get_stride() // 4, 4)[:, :W]
cracks_a = buf[..., 3].astype(np.float32) / 255
alpha = 1 - (1 - cracks_a) * (1 - patch)
rgb = np.full((H, W, 3), [235, 247, 255], np.uint8)
Image.fromarray(np.dstack([rgb, (alpha * 255).astype(np.uint8)])).save(sys.argv[1], quality=88, method=6)
