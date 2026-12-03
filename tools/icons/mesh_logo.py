"""The State Hub fox as a vector whose colour follows her picture spot by spot: a fine triangle mesh, each piece
filled with the picture's own colour there (lights, blue, violet), cut by the clean outline from trace_logo.py.
No glow: her picture is crisp (her, 3 Dec: "You added some glow that just blurs everything").
Usage: python3 tools/icons/mesh_logo.py SOURCE.png OUT_FOLDER   (after trace_logo.py has written its outlines there)
Writes:
- logo-colour-light.svg (her picture's colours) and logo-colour-dark.svg ("Dark A", her pick, 3 Dec: the same hues
  made deep and strong, the sky blue pulled toward royal blue, for light backgrounds): fox and STATE HUB.
- fox-colour-light.svg and fox-colour-dark.svg: the fox alone, the same colours.
- favicon.svg, the Chrome tab: the fox alone, dark on a light browser, light on a dark one (her ask, 3 Dec). A tab
  shows it at 16-32 px, so its mesh is coarser and the file stays small. favicon-dark.svg and favicon-light.svg: the
  same in one tone each, for the page to pick (src/tab-icon.ts).
"""
import re, sys, colorsys
import numpy as np, cv2
from PIL import Image, ImageFilter
from scipy.spatial import Delaunay
SPACING = 5              # mesh piece size for the logo and fox files, in source pixels
TAB_SPACING = 14         # coarser mesh for the tab icon
SOURCE, OUT = sys.argv[1], sys.argv[2]
sys.path.insert(0, __import__('os').path.dirname(__file__))
from trace_logo import alpha_of, outlines, path_of, TEXT_TOP


def outline_of(name):
    """The viewBox and outline path that trace_logo.py wrote into a file."""
    src = open(f'{OUT}/{name}').read()
    box = [float(v) for v in re.search(r'viewBox="([^"]+)"', src).group(1).split()]
    return f'{box[0]:.0f} {box[1]:.0f} {box[2]:.0f} {box[3]:.0f}', re.search(r' d="([^"]+)"', src).group(1)


logo_box, logo_path = outline_of('logo-light.svg')
fox_box, fox_path = outline_of('fox-light.svg')
fox_bottom = float(fox_box.split()[1]) + float(fox_box.split()[3])

# Her colours with the background taken out
im = Image.open(SOURCE).convert('RGB')
C = np.asarray(im).astype(float)
small = im.resize((96, 96), Image.BOX).filter(ImageFilter.MinFilter(9)).filter(ImageFilter.GaussianBlur(4))
B = np.minimum(np.asarray(small.resize(im.size, Image.BICUBIC)).astype(float), C)
A = np.clip((alpha_of(SOURCE) - 0.06) / 0.94, 0, 1)
rgb = np.clip((C - (1 - A[..., None]) * B) / np.maximum(A[..., None], 1e-3), 0, 255)
# Colour where the line is: fill the faint edge from the line's own colour so edge pieces are not washed out
w = (A > 0.6).astype(float)
num = cv2.GaussianBlur(rgb * w[..., None], (0, 0), 3.5); den = cv2.GaussianBlur(w, (0, 0), 3.5)[..., None]
col = np.where(den > 1e-3, num / np.maximum(den, 1e-3), rgb)
mask = cv2.dilate((A > 0.35).astype(np.uint8), np.ones((7, 7), np.uint8))


def colour_at(xy):
    x, y = np.clip(xy[:, 0].astype(int), 0, col.shape[1]-1), np.clip(xy[:, 1].astype(int), 0, col.shape[0]-1)
    return col[y, x]


def mesh(spacing):
    """Triangles covering the drawing, each with her picture's colour at its centre."""
    ys, xs = np.mgrid[0:mask.shape[0]:spacing, 0:mask.shape[1]:spacing]
    jitter = (np.random.default_rng(1).random((2,) + xs.shape) - 0.5) * spacing * 0.5
    px, py = (xs + jitter[0]).ravel(), (ys + jitter[1]).ravel()
    keep = mask[np.clip(py.astype(int), 0, mask.shape[0]-1), np.clip(px.astype(int), 0, mask.shape[1]-1)] > 0
    pts = np.column_stack([px[keep], py[keep]])
    tri = Delaunay(pts)
    cent = pts[tri.simplices].mean(1)
    inside = mask[cent[:, 1].astype(int), cent[:, 0].astype(int)] > 0
    corners = pts[tri.simplices[inside]]
    return corners, colour_at(corners.mean(1))


def dark_of(c, sat=0.9, l_deep=0.2, l_lit=0.5, hue_pull=0.35, gamma=1.3):
    """The light logo's own colours made deep: same hue at each spot (blue, violet), strong colour, dark where
    it is deep and lighter where it has its lights."""
    out = []
    lum = c @ np.array([0.3, 0.5, 0.2])
    lo, hi = np.percentile(lum, 5), np.percentile(lum, 97)
    for (r, g, b), L in zip(c / 255, lum):
        h, l, s_ = colorsys.rgb_to_hls(r, g, b)
        h = h + (0.62 - h) * hue_pull               # 0.62 = royal blue; pulls cyan in so it is not neon
        t = min(1, max(0, (L - lo) / (hi - lo))) ** gamma
        out.append(colorsys.hls_to_rgb(h % 1, l_deep + (l_lit - l_deep) * t, sat))
    return np.array(out) * 255


def pieces(corners, colours, digits=0):
    parts = []
    for (a, b, c), (r, g, bl) in zip(corners, colours.astype(int)):
        hx = f'#{r:02x}{g:02x}{bl:02x}'
        f = f'.{digits}f'
        parts.append(f'<path d="M{a[0]:{f}},{a[1]:{f}}L{b[0]:{f}},{b[1]:{f}}L{c[0]:{f}},{c[1]:{f}}Z" '
                     f'fill="{hx}" stroke="{hx}"/>')
    return ''.join(parts)


def grouped(corners, colours, step=12):
    """Tab icon pieces: colours rounded to a step no one sees at 16-32 px, then each colour drawn as one path,
    which keeps the file small."""
    groups = {}
    for (a, b, c), rgb in zip(corners, colours):
        r, g, bl = (min(255, int(round(v / step) * step)) for v in rgb)
        groups.setdefault(f'#{r:02x}{g:02x}{bl:02x}', []).append(
            f'M{a[0]:.0f} {a[1]:.0f}l{b[0]-a[0]:.0f} {b[1]-a[1]:.0f} {c[0]-b[0]:.0f} {c[1]-b[1]:.0f}z')
    return ''.join(f'<path d="{"".join(d)}" fill="{hx}" stroke="{hx}"/>' for hx, d in groups.items())


def write(name, box, path, corners, colours):
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box}">
<defs><clipPath id="o"><path fill-rule="evenodd" clip-rule="evenodd" d="{path}"/></clipPath>
<g id="m" stroke-width="0.8" clip-path="url(#o)">{pieces(corners, colours)}</g></defs>
<use href="#m"/>
</svg>'''
    open(f'{OUT}/{name}', 'w').write(svg); print(name, len(corners), 'pieces,', len(svg)//1024, 'KB')


# The logo and the fox alone, from the same mesh, so the fox is the logo's own fox
corners, light = mesh(SPACING)
dark = dark_of(light)
write('logo-colour-light.svg', logo_box, logo_path, corners, light)
write('logo-colour-dark.svg', logo_box, logo_path, corners, dark)
in_fox = corners[:, :, 1].min(1) < fox_bottom
write('fox-colour-light.svg', fox_box, fox_path, corners[in_fox], light[in_fox])
write('fox-colour-dark.svg', fox_box, fox_path, corners[in_fox], dark[in_fox])

# The Chrome tab: the fox in both tones, the browser's light or dark mode picks one
corners, light = mesh(TAB_SPACING)
in_fox = corners[:, :, 1].min(1) < fox_bottom
corners, light = corners[in_fox], light[in_fox]
tab_path = ''.join(path_of(s, step=9) for s in outlines(alpha_of(SOURCE)) if s[:, 1].max() < TEXT_TOP)
tab_path = re.sub(r'(\d+)\.\d', r'\1', tab_path)          # fewer points and whole pixels: plenty at tab size
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="{fox_box}">
<style>#l{{display:none}}@media (prefers-color-scheme: dark){{#k{{display:none}}#l{{display:inline}}}}</style>
<defs><clipPath id="o"><path fill-rule="evenodd" clip-rule="evenodd" d="{tab_path}"/></clipPath></defs>
<g id="k" stroke-width="1.5" clip-path="url(#o)">{grouped(corners, dark_of(light))}</g>
<g id="l" stroke-width="1.5" clip-path="url(#o)">{grouped(corners, light)}</g>
</svg>'''
open(f'{OUT}/favicon.svg', 'w').write(svg); print('favicon.svg', len(corners), 'pieces,', len(svg)//1024, 'KB')
# The same tab icon in one tone each: the page picks one by the browser's mode (src/tab-icon.ts), because Chrome on
# Android does not apply the mode inside favicon.svg (her screenshot, 3 Dec: the dark fox on a dark browser).
for tone, colours in (('dark', dark_of(light)), ('light', light)):
    one = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="{fox_box}">
<defs><clipPath id="o"><path fill-rule="evenodd" clip-rule="evenodd" d="{tab_path}"/></clipPath></defs>
<g stroke-width="1.5" clip-path="url(#o)">{grouped(corners, colours)}</g>
</svg>'''
    open(f'{OUT}/favicon-{tone}.svg', 'w').write(one); print(f'favicon-{tone}.svg', len(one)//1024, 'KB')
