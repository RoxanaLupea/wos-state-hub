# Traces one ground layer's shapes from her game shot, pixel by pixel (her, 21 Dec 10:23: "just do a proper contour").
# The layer's pixels are the exact tones it shows in that shot (each layer is light ground + dark shapes; in a fade the
# going layer's shapes show lighter, the coming one's darker, shapes in both full dark). Where an icon, building or
# label covers the ground the shape is unknown: those pixels are filled from the outline around them (marked in the
# report). The outlines are traced at twice the shot's resolution, so the edges keep every bump.
#   python3 trace_layer.py SHOT.png OUT.svg 'R,G,B;R,G,B' [x0,y0,x1,y1]
#   -> SVG in the shot's pixels: the layer's dark shapes as paths, and the covered area as a path, for checking;
#      OUT.mask.png and OUT.covered.png: the same as pictures (cropped to the region), for quilt_layer.py
import sys, cv2, numpy as np
shot, out = sys.argv[1], sys.argv[2]
# tones: 'R,G,B;R,G,B', or 'half': every pixel past halfway from the zone's light to its dark (a layer alone where
# the colours slide across a zone border)
half = sys.argv[3] == 'half'
# 'zones': far shots, where the zone colours slide (Tundra into Icefield) over big areas: the zone's own light colour is
# found around each pixel (the light ground nearby), and a pixel is a shape where it is nearer that spot's dark colour
# than its light one (her, 21 Dec 12:06: the slide's middle has the Icefield's dark colour and was taken for shapes)
zones = sys.argv[3].startswith('zones')
WIN = int(sys.argv[3][5:] or 15) if zones else 0     # 'zones41': the window, in eighths of the shot's pixels
if zones: half = True
tones = [] if half else [tuple(map(int, t.split(','))) for t in sys.argv[3].split(';')]
x0, y0, x1, y1 = map(int, sys.argv[4].split(',')) if len(sys.argv) > 4 else (0, 0, 0, 0)
a = cv2.imread(shot)[..., ::-1].astype(int)
H, W = a.shape[:2]; x1 = x1 or W; y1 = y1 or H
a = a[y0:y1, x0:x1]
GROUND = [(181, 189, 214), (144, 153, 182), (216, 220, 240), (199, 205, 227)]   # zone light/dark tones

def near(c, t, d=2): return np.all(np.abs(a - t) <= d, 2)
shape = np.zeros(a.shape[:2], bool)
for t in tones:
    m = near(None, t)
    if t not in [(144, 153, 182), (199, 205, 227)]:
        # a fade tone is also what the anti-aliased edge of a full-dark shape passes through: keep only real areas
        m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)) > 0
    shape |= m
# every flat ground tone counts as known ground: zone tones, fade tones (between a zone's light and dark), the slide
light, dark = np.array(GROUND[0]), np.array(GROUND[1])
d = a - light; span = dark - light
k = (d * span).sum(2) / (span * span).sum()                    # where the pixel sits between light (0) and dark (1)
on_line = np.abs(d - k[..., None] * span).max(2) <= 3          # a blend of the two, not an icon
known = on_line & (k > -0.15) & (k < 1.15)
for t in GROUND: known |= near(None, t, 3)
# the close layer's glitter: white flecks lighter than the light ground, its own layer, not a cover
known |= (k < -0.15) & (k > -1.2) & (np.ptp(a, 2) < 45)
known = cv2.morphologyEx(known.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0
covered = ~known
covered = cv2.dilate(covered.astype(np.uint8), np.ones((11, 11), np.uint8)) > 0     # icon edges, halos and shadows
if zones:
    TL, IL = np.array([181, 189, 214.]), np.array([216, 220, 240.]); TD, ID = np.array([144, 153, 182.]), np.array([199, 205, 227.])
    lt = IL - TL; fl = ((a - TL) * lt).sum(2) / (lt * lt).sum()            # where a pixel sits from Tundra to Icefield light
    # the light ground around: the lighter values nearby (a shape is darker), in a window of a few hundred pixels
    small = cv2.resize(fl.astype(np.float32), None, fx=0.125, fy=0.125, interpolation=cv2.INTER_AREA)
    local = cv2.dilate(small, np.ones((WIN, WIN), np.uint8))               # the lightest nearby: the zone's light
    local = cv2.GaussianBlur(local, (0, 0), 6)
    f = np.clip(cv2.resize(local, (a.shape[1], a.shape[0]), interpolation=cv2.INTER_LINEAR), 0, 1)[..., None]
    light_here = TL + f * (IL - TL); dark_here = TD + f * (ID - TD)
    to_light = np.abs(a - light_here).sum(2); to_dark = np.abs(a - dark_here).sum(2)
    ground = np.minimum(to_light, to_dark) < 30                            # ground at all (not an icon)
    known = cv2.morphologyEx(ground.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0
    covered = cv2.dilate((~known).astype(np.uint8), np.ones((11, 11), np.uint8)) > 0
    shape = ground & (to_dark < to_light)
elif half: shape |= on_line & (k > 0.5) & (k < 1.15)
# the anti-aliased seam between two of this layer's tones (full dark next to a fade tone) belongs to the shape
shape = cv2.morphologyEx(shape.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)) > 0
m = np.where(shape & ~covered, 255, 0).astype(np.uint8)
filled = cv2.inpaint(m, covered.astype(np.uint8) * 255, 9, cv2.INPAINT_TELEA) > 127
mask = np.where(covered, filled, shape)
big = cv2.resize(mask.astype(np.uint8) * 255, None, fx=2, fy=2, interpolation=cv2.INTER_LINEAR)
big = cv2.GaussianBlur(big, (3, 3), 0)                          # half-pixel smoothing of the stair steps only
cs, hier = cv2.findContours((big > 127).astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
def path(c):
    c = c[:, 0, :] / 2.0
    keep = c[::2] if len(c) > 12 else c
    return 'M' + 'L'.join(f'{x + x0:.1f} {y + y0:.1f}' for x, y in keep) + 'Z'
shapes = ' '.join(path(c) for c in cs if len(c) >= 6)
cv = cv2.findContours(covered.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)[0]
cover = ' '.join('M' + 'L'.join(f'{p[0][0] + x0} {p[0][1] + y0}' for p in c) + 'Z' for c in cv if len(c) >= 3)
open(out, 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}"><path id="shapes" d="{shapes}" '
                     f'fill-rule="evenodd"/><path id="covered" d="{cover}"/></svg>')
cv2.imwrite(out[:-4] + '.mask.png', mask.astype(np.uint8) * 255)
cv2.imwrite(out[:-4] + '.covered.png', covered.astype(np.uint8) * 255)
print(f'{len(cs)} outlines; covered {covered.mean() * 100:.1f}% of the area')
