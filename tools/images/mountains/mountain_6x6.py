# The 6x6 mountain at 639:979 (her 6 shots, 19 Dec 00:40, re-sent 20 Dec 07:27), cut along its snow line (her 07:28:
# "follow the line of the snow"): the five shots without the popup laid together, each pixel from the shot with the
# least red (the red tile moves from shot to shot), then the mountain is the white snow and rock joined to it, its edge
# where the snow meets the ground. Rock real; white snow lit like our ice field and 30% see-through, as the 5x3 and 4x6.
import cv2, numpy as np
U = '/mnt/user-data/uploads/'
F = ['f65374b8', '62db0443', 'cb4d9fc1', 'ecb4fd31', 'a9e29395']
I = np.stack([cv2.resize(cv2.imread(U + f + '-image.png'), (1080, 2340)) for f in F]).astype(np.float32)
canvas = np.take_along_axis(I, np.argmin(I[..., 2] - I[..., 1], axis=0)[None, ..., None], axis=0)[0]
f = canvas; L = f.mean(2)
# The snow line at pixel level (her, 07:30): the ground here is two flat colours (216,220,240 and 199,205,227); the
# snow base is never flat. The mountain is what is not flat ground, joined to the mountain, without the smooth fog.
c = canvas.astype(np.int32)
flat = np.zeros(L.shape, bool)
for t in [(240, 220, 216), (227, 205, 199)]: flat |= np.abs(c - np.array(t)).max(2) <= 3
mu = cv2.blur(L, (5, 5)); sd = np.sqrt(np.maximum(cv2.blur(L*L, (5, 5)) - mu*mu, 0))
# an outer limit drawn loosely round the mountain, only so the fog and the road lines beside it are not taken in
LIMIT = [(60,1385),(130,1310),(240,1265),(330,1215),(360,1150),(410,1085),(470,1060),(560,1050),(620,1040),(700,1060),
         (790,1150),(880,1250),(960,1280),(1040,1340),(1045,1420),(980,1470),(900,1480),(860,1540),(790,1600),(740,1690),
         (640,1735),(520,1730),(420,1680),(330,1600),(220,1530),(110,1470)]
limit = np.zeros(L.shape, np.uint8); cv2.fillPoly(limit, [np.array(LIMIT, np.int32)], 1)
yy, xx = np.mgrid[0:L.shape[0], 0:L.shape[1]]
fog = (yy - 1380) > (xx - 100)*0.62 - 40                 # below the line from the left tip down-right: the fog's side
m = (~flat & (limit > 0) & ~(fog & (L < 198))).astype(np.uint8)   # in the fog only the bright snow base counts
m[:1000] = 0; m[1760:] = 0
m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))   # the thin road lines out
m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15)))
n, lab, st, _ = cv2.connectedComponentsWithStats(m)
k = lab[1380, 600] or (1 + np.argmax(st[1:, cv2.CC_STAT_AREA])); inside = (lab == k).astype(np.uint8)*255
cs, _ = cv2.findContours(inside, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
inside = np.zeros_like(inside); cv2.drawContours(inside, cs, -1, 255, -1)
ring = (cv2.dilate(inside, np.ones((61, 61), np.uint8)) > 0) & (inside == 0)
game_snow = np.percentile(canvas[ring], 75, axis=0); gain = np.array([246, 215, 210], np.float32)/game_snow
snow = cv2.GaussianBlur(np.clip((L - (np.percentile(L[ring], 50) - 15))/14, 0, 1), (0, 0), 1.5)[..., None]
lit = np.clip(canvas*(1 - snow) + canvas*gain*snow, 0, 255)
alpha = cv2.GaussianBlur(inside.astype(np.float32), (0, 0), 1.5)*(1 - 0.3*snow[..., 0])
x0, y0, w, h = cv2.boundingRect(cs[0]); x0, y0 = x0 - 20, y0 - 20; w, h = w + 40, h + 40
rgba = np.dstack([lit, alpha])[y0:y0 + h, x0:x0 + w].astype(np.uint8)
cv2.imwrite('mountain-6x6.png', rgba)
page = np.full(rgba.shape[:2] + (3,), (38, 22, 16), np.float32); a = rgba[..., 3:]/255
cv2.imwrite('mountain-6x6-dark-page.png', (page*(1 - a) + rgba[..., :3]*a).astype(np.uint8))
src = canvas.astype(np.uint8).copy(); cv2.drawContours(src, cs, -1, (60, 60, 255), 3, cv2.LINE_AA)
cv2.imwrite('source-6x6-snow-line.png', src)
print('box', x0, y0, w, h)
