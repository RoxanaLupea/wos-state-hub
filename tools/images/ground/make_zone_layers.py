# Writes a zone's ground layers for the site (map-ground.ts ZoneGround): one SVG a layer, in tile units (viewBox 0 0 1200
# 1200, x and y as the map's tiles), its dark shapes as outlines. Outlines are thinned to what shows at the zoom the
# layer is seen at (under a screen pixel), so the files stay small.
#   python3 make_zone_layers.py OUT_DIR COLOUR layer.json:px_a_tile [...]   (COLOUR #fff: the shapes as a mask, coloured by zone)
#     layer.json from quilt_screen.py (paths in tile units), or from outline_mask.py (a repeating square: 'period')
import sys, os, json, re, numpy as np
from skimage import measure

out_dir, dark = sys.argv[1], sys.argv[2]
os.makedirs(out_dir, exist_ok=True)
for n, spec in enumerate(sys.argv[3:], start=1):
    f, ppt = spec.rsplit(':', 1); tol = 0.25 / float(ppt)           # a quarter of a screen pixel, in tiles
    d = json.load(open(f))
    paths = d.get('paths') or d['layers']['shade']
    digits = max(1, int(np.ceil(-np.log10(tol))) + 1)
    thin = []
    for p in paths:
        pts = np.array([[float(a), float(b)] for a, b in re.findall(r'(-?[\d.]+) (-?[\d.]+)', p)])
        # the far layers' outlines come from few pixels a tile: rounded like the game's edges (corner cutting), not
        # straight cuts (her, 21 Dec 12:00: "too geometric"); small islands kept
        for _ in range(2):
            q = np.roll(pts, -1, 0); pts = np.concatenate([0.75 * pts + 0.25 * q, 0.25 * pts + 0.75 * q], 1).reshape(-1, 2)
        pts = measure.approximate_polygon(np.vstack([pts, pts[:1]]), tolerance=tol)
        if len(pts) < 4: continue
        thin.append('M' + 'L'.join(f'{a:.{digits}f} {b:.{digits}f}' for a, b in pts[:-1]) + 'Z')
    body = ''.join(thin)
    if 'period' in d:                                                  # the close layer: a square that repeats
        P = d['period']
        svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1200"><defs><pattern id="p" '
               f'patternUnits="userSpaceOnUse" width="{P}" height="{P}"><path fill="{dark}" fill-rule="evenodd" d="{body}"/>'
               f'</pattern></defs><rect width="1200" height="1200" fill="url(#p)"/></svg>')
    else:
        svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1200"><path fill="{dark}" fill-rule="evenodd" d="{body}"/></svg>'
    open(f'{out_dir}/layer-{n}.svg', 'w').write(svg)
    print(f'layer {n}: {len(thin)} outlines, {len(svg) // 1024} KB')
