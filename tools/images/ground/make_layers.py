# The Hive map's ground in layers, at the game's scale (her, 20 Dec 05:58 and 06:16):
#   base:   each area's light colour, fading smoothly into the next (one picture of the state, laid on the tiles)
#   shade:  each area's darker patches, see-through, in the area's shade colour, faded out at the area's edge
#   smudge: Fertile Land's reddish smudges
# The patches' shapes come from her shots: close from her Tundra 360:360 middle shot (a tile about 95 px there,
# patches 5-8 tiles), far from her fully zoomed-out 570:570 shot (a tile about 5 px, shapes 60-160 tiles).
import sys, os, numpy as np, cv2
sys.path.insert(0, '/tmp/real')
from quilt import quilt
U = '/mnt/user-data/uploads/'; out = sys.argv[1]; os.makedirs(out, exist_ok=True)
def tones_of(img):
    x = img.reshape(-1, 3).astype(np.float32); hs = cv2.cvtColor(img, cv2.COLOR_BGR2HSV).reshape(-1, 3)
    x = x[(hs[:, 1] < 60) & (x[:, 0] >= x[:, 2])]
    _, lab, cen = cv2.kmeans(x, 2, None, (3, 30, .2), 3, cv2.KMEANS_PP_CENTERS)
    return cen[np.argsort(cen.sum(1))]
def amount(path, box, scale, n, block, over, smudge=False):
    a = cv2.resize(cv2.imread(path), (1080, 2340)); x0, y0, x1, y1 = box; a = a[y0:y1, x0:x1].copy()
    a = cv2.resize(a, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA)
    shade, light = tones_of(a); f = a.astype(np.float32); hs = cv2.cvtColor(a, cv2.COLOR_BGR2HSV)
    d = np.minimum(np.linalg.norm(f - shade, axis=2), np.linalg.norm(f - light, axis=2))
    if smudge: junk = (hs[..., 1] > 90) | (f.sum(2) < 300)
    else: junk = (d > 22) | (hs[..., 1] > 60)
    junk = cv2.dilate(junk.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(np.float32)
    if smudge:   # how red a pixel is over the ground
        v = np.clip((f[..., 2] - f[..., 0] + 8) / 30, 0, 1)
    else:        # how far from the light colour towards the shade
        v = np.clip(((light - f) @ (light - shade)) / ((light - shade) @ (light - shade)), 0, 1)
    v = cv2.inpaint((v*255).astype(np.uint8), (junk*255).astype(np.uint8), 5, cv2.INPAINT_TELEA)
    t = quilt(np.dstack([v, v, v]), n, block, over, junk=junk)[..., 0].astype(np.float32)
    lo, hi = np.percentile(t, [3, 97]); t = np.clip((t - lo) / max(hi - lo, 1), 0, 1)*255   # from none to full shade
    return cv2.GaussianBlur(t.astype(np.uint8), (0, 0), 1.2)   # soft edges, not harsh
CLOSE_PX, MIDDLE_PX, FAR_PX = 24, 8, 4    # the textures' pixels a tile
# near: her Tundra 360:360 middle shot, a tile about 95 px; middle: her Tundra zoomed-out shot, about 49 px; far: her
# Icefield video fully zoomed out (200:200), about 5 px
for name, (path, box, px, n, block, over) in {
        'shade-near': (U+'78ab28f9-image.png', (0, 600, 1080, 2200), CLOSE_PX/95, 32, 96, 28),
        'shade-middle': (U+'6a63771c-image.png', (0, 500, 1080, 2200), MIDDLE_PX/49, 12, 96, 28),
        'shade-far': ('/tmp/v2/f20.png', (0, 300, 1080, 1500), FAR_PX/5, 10, 192, 56)}.items():
    t = amount(path, box, px, n, block, over); cv2.imwrite(f'{out}/{name}.png', t); print(name, t.shape, round(t.shape[1]*95/95/ (24 if 'near' in name else 8 if 'middle' in name else 4)), 'tiles')
smudge = amount(U+'499cedf1-image.png', (0, 600, 1080, 2000), CLOSE_PX/95, 10, 96, 28, smudge=True)
cv2.imwrite(f'{out}/smudge-near.png', smudge); print('smudge', smudge.shape)
