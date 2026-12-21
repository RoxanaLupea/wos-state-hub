# The map's ground drawn as the game draws it (her, 21 Dec 05:01): a flat colour, then layers of flat shapes with
# crisp edges. The shapes are outlines (SVG paths) in tile units, so they stay sharp at every zoom; one set of shapes
# repeats every PERIOD tiles and is coloured per zone. Shapes: smooth noise for the blots (a few tiles across), finer
# noise for the bumps along their edges, cut at a level; holes inside come out by themselves.
#   python3 draw_shapes.py OUT.json [seed] [period cells blot bump_size bump cover]
#   -> one layer's paths, tile units, repeating every `period` tiles. Defaults: the close layer (blots ~3 tiles).
#   Layers measured on her Tundra zoom steps (21 Dec): close 1-5 tiles, next 5-50, middle 60-130, far 150+.
import json, sys
import numpy as np
from skimage import measure

PERIOD = 48          # tiles before the shapes repeat
CELLS = 12           # field samples a tile (outline detail)

def periodic_noise(n, scale_tiles, rng, sharpness=2.0):
    """Smooth noise that wraps around exactly: random field filtered in frequency (no seams by construction)."""
    f = np.fft.fftfreq(n) * n / PERIOD            # cycles a tile
    kx, ky = np.meshgrid(f, f)
    k = np.hypot(kx, ky)
    keep = np.exp(-(k * scale_tiles) ** sharpness)
    keep[0, 0] = 0
    z = np.fft.ifft2(np.fft.fft2(rng.standard_normal((n, n))) * keep).real
    return z / z.std()

def layer(rng, blot_tiles, bump_tiles, bump, cover):
    n = int(round(PERIOD * CELLS))
    z = periodic_noise(n, blot_tiles, rng) + bump * periodic_noise(n, bump_tiles, rng)
    return z > np.quantile(z, 1 - cover)

def rounded(c, passes=3):
    """The game's outlines are round, not stepped: Chaikin corner cutting, then thinned to few points."""
    for _ in range(passes):
        q = np.roll(c, -1, 0); c = np.concatenate([0.75 * c + 0.25 * q, 0.25 * c + 0.75 * q], 1).reshape(-1, 2)
    return measure.approximate_polygon(np.vstack([c, c[:1]]), tolerance=0.25)

def outlines(mask):
    """Closed outlines of a repeating mask, in tile units, over a margin past the period so clipped shapes continue."""
    n = mask.shape[0]; m = int(round(CELLS * 2)) or 2
    ext = np.pad(mask.astype(float), m, mode='wrap')
    ext = np.pad(ext, 1, mode='constant', constant_values=0)
    paths = []
    for c in measure.find_contours(ext, 0.5):
        c = rounded(c)
        pts = (c - 1 - m) / CELLS                       # rows, cols -> tile units
        if len(pts) < 3: continue
        lo, hi = pts.min(0), pts.max(0)
        if hi[0] < 0 or hi[1] < 0 or lo[0] > PERIOD or lo[1] > PERIOD: continue
        paths.append('M' + 'L'.join(f'{x:.2f} {y:.2f}' for y, x in pts) + 'Z')
    return paths

if __name__ == '__main__':
    out = sys.argv[1]; seed = int(sys.argv[2]) if len(sys.argv) > 2 else 1458
    if len(sys.argv) > 3:
        PERIOD, CELLS = int(sys.argv[3]), float(sys.argv[4])
        blot, bump_size, bump, cover = map(float, sys.argv[5:9])
    else:
        blot, bump_size, bump, cover = 3.2, 1.1, 0.35, 0.27
    rng = np.random.default_rng(seed)
    shapes = outlines(layer(rng, blot_tiles=blot, bump_tiles=bump_size, bump=bump, cover=cover))
    json.dump({'period': PERIOD, 'layers': {'shade': shapes}}, open(out, 'w'))
    print('shade paths', len(shapes))
