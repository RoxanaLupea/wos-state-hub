"""The State Hub fox as a vector whose colour follows her picture spot by spot: a fine triangle mesh, each piece
filled with the picture's own colour there (lights, blue, violet), cut by the clean outline from trace_logo.py.
No glow: her picture is crisp (her, 3 Dec: "You added some glow that just blurs everything").
Usage: python3 tools/icons/mesh_logo.py SOURCE.png OUT_FOLDER   (after trace_logo.py has written logo-light.svg there)
Writes logo-colour-light.svg (her picture's colours) and logo-colour-dark.svg ("Dark A", her pick, 3 Dec: the same
hues made deep and strong, the sky blue pulled toward royal blue, for light backgrounds).
"""
import re, sys, colorsys
import numpy as np, cv2
from PIL import Image, ImageFilter
from scipy.spatial import Delaunay
SPACING = 5
SOURCE, OUT = sys.argv[1], sys.argv[2]
sys.path.insert(0, __import__('os').path.dirname(__file__))
from trace_logo import alpha_of
src = open(f'{OUT}/logo-light.svg').read()
vb0 = [float(v) for v in re.search(r'viewBox="([^"]+)"', src).group(1).split()]
vb = f'{vb0[0]:.0f} {vb0[1]:.0f} {vb0[2]:.0f} {vb0[3]:.0f}'
d = re.search(r' d="([^"]+)"', src).group(1)
im = Image.open(SOURCE).convert('RGB')                              # her colours, background taken out
C = np.asarray(im).astype(float)
small = im.resize((96, 96), Image.BOX).filter(ImageFilter.MinFilter(9)).filter(ImageFilter.GaussianBlur(4))
B = np.minimum(np.asarray(small.resize(im.size, Image.BICUBIC)).astype(float), C)
A = np.clip((alpha_of(SOURCE) - 0.06) / 0.94, 0, 1)
rgb = np.clip((C - (1 - A[..., None]) * B) / np.maximum(A[..., None], 1e-3), 0, 255)
# colour where the line is: fill the faint edge from the line's own colour so edge pieces are not washed out
w = (A > 0.6).astype(float)
num = cv2.GaussianBlur(rgb * w[..., None], (0, 0), 3.5); den = cv2.GaussianBlur(w, (0, 0), 3.5)[..., None]
col = np.where(den > 1e-3, num / np.maximum(den, 1e-3), rgb)
mask = cv2.dilate((A > 0.35).astype(np.uint8), np.ones((7, 7), np.uint8))
ys, xs = np.mgrid[0:mask.shape[0]:SPACING, 0:mask.shape[1]:SPACING]
jitter = (np.random.default_rng(1).random((2,) + xs.shape) - 0.5) * SPACING * 0.5
px, py = (xs + jitter[0]).ravel(), (ys + jitter[1]).ravel()
keep = mask[np.clip(py.astype(int), 0, mask.shape[0]-1), np.clip(px.astype(int), 0, mask.shape[1]-1)] > 0
pts = np.column_stack([px[keep], py[keep]])
tri = Delaunay(pts)
cent = pts[tri.simplices].mean(1)
inside = mask[cent[:, 1].astype(int), cent[:, 0].astype(int)] > 0
simp = tri.simplices[inside]
def colour_at(xy):
    x, y = np.clip(xy[:, 0].astype(int), 0, col.shape[1]-1), np.clip(xy[:, 1].astype(int), 0, col.shape[0]-1)
    return col[y, x]
tc = colour_at(pts[simp].mean(1))
def dark_of(c, sat=0.9, l_deep=0.2, l_lit=0.5, hue_pull=0.0, gamma=1.3):
    """The light logo's own colours made deep: same hue at each spot (blue, violet), strong colour, dark where
    it is deep and lighter where it has its lights."""
    out = []
    lum = c @ np.array([0.3, 0.5, 0.2])
    lo, hi = np.percentile(lum, 5), np.percentile(lum, 97)
    blur_hue = []
    for (r, g, b), L in zip(c / 255, lum):
        h, l, s_ = colorsys.rgb_to_hls(r, g, b)
        h = h + (0.62 - h) * hue_pull               # 0.62 = royal blue; pulls cyan in so it is not neon
        t = min(1, max(0, (L - lo) / (hi - lo))) ** gamma
        out.append(colorsys.hls_to_rgb(h % 1, l_deep + (l_lit - l_deep) * t, sat))
    return np.array(out) * 255
def write(name, colours, glow_op, haze_op):
    parts = []
    for (a, b, c), (r, g, bl) in zip(pts[simp], colours.astype(int)):
        hx = f'#{r:02x}{g:02x}{bl:02x}'
        parts.append(f'<path d="M{a[0]:.0f},{a[1]:.0f}L{b[0]:.0f},{b[1]:.0f}L{c[0]:.0f},{c[1]:.0f}Z" fill="{hx}" stroke="{hx}"/>')
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}">
<defs><clipPath id="o"><path fill-rule="evenodd" clip-rule="evenodd" d="{d}"/></clipPath>
<g id="m" stroke-width="0.8" clip-path="url(#o)">{''.join(parts)}</g></defs>
<use href="#m"/>
</svg>'''
    open(name, 'w').write(svg); print(name, len(simp), 'pieces,', len(svg)//1024, 'KB')
write(f'{OUT}/logo-colour-light.svg', tc, 0, 0)
write(f'{OUT}/logo-colour-dark.svg', dark_of(tc, hue_pull=0.35), 0, 0)
