# The 8x8 cut on her line (her trace, 20 Dec 07:52, on the high-contrast copy whose (0,0) is the joined picture's
# (150,700)). On the east and north-east her line is exact and is kept as drawn. On the south, west and north-west she
# drew loosely, "so you should find that around the area I drew the line": there, within 35 px of her line, the edge is
# where the white snow meets the darker land (the snow brighter than 221 on its grey level).
import cv2, numpy as np
mosaic = cv2.imread('/tmp/m9/mosaic.png'); OX, OY = 150, 700
t = cv2.imread('/home/claude/wos-state-hub/tools/images/mountains/mountain-8x8-her-trace.png'); tb, tg, tr = [t[..., i].astype(int) for i in range(3)]
line = ((tr > 110) & (tb > 170) & (tg < 140) & (tr - tg > 40) & (tb - tg > 70) & (tr < 240)).astype(np.uint8)
H, W = mosaic.shape[:2]
full = np.zeros((H, W), np.uint8); full[OY:OY + t.shape[0], OX:OX + t.shape[1]] = line
# her dotted stroke joined by walking round it by angle from the mountain's middle
ys, xs = np.nonzero(full); cx, cy = xs.mean(), ys.mean()
order = np.argsort(np.arctan2(ys - cy, xs - cx))
her = np.zeros((H, W), np.uint8); cv2.fillPoly(her, [np.stack([xs[order], ys[order]], 1).astype(np.int32)], 1)
# the loose sides: south, west and north-west of the mountain's middle
ys, xs = np.nonzero(her); cx, cy = xs.mean(), ys.mean()
yy, xx = np.mgrid[0:H, 0:W]; ang = np.degrees(np.arctan2(yy - cy, xx - cx))         # 0 east, 90 south, 180 west
loose = (ang > 30) | (ang < -110)                                                     # from south-east round to north-west
k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (71, 71))
band = cv2.dilate(her, k).astype(bool) & ~cv2.erode(her, k).astype(bool)
L = cv2.cvtColor(mosaic, cv2.COLOR_BGR2GRAY)
snow = L > 221
inside = cv2.erode(her, k).astype(bool) | (her.astype(bool) & ~(band & loose)) | (band & loose & snow)
inside = cv2.morphologyEx(inside.astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(inside); inside = (lab == 1 + np.argmax(st[1:, cv2.CC_STAT_AREA])).astype(np.uint8)
cs, _ = cv2.findContours(inside, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
inside = np.zeros_like(inside); cv2.drawContours(inside, cs, -1, 255, -1)
np.save('/tmp/m9/inside.npy', inside)
view = np.clip((mosaic.astype(np.float32) - 170)*3, 0, 255).astype(np.uint8)
cv2.drawContours(view, cs, -1, (0, 0, 255), 2, cv2.LINE_AA)
cv2.imwrite('/tmp/m9/8x8-cut-line-high-contrast.png', view[OY:OY + 1300, OX:OX + 1850])
print('ok')
# The picture: rock real, the white snow lit like our ice field and 30% see-through (as the 5x3, 4x6 and 6x6).
canvas = mosaic.astype(np.float32); Lf = canvas.mean(2)
ringz = (cv2.dilate(inside, np.ones((61, 61), np.uint8)) > 0) & (inside == 0)
game_snow = np.percentile(canvas[ringz], 75, axis=0); gain = np.array([246, 215, 210], np.float32)/game_snow
snowlit = cv2.GaussianBlur(np.clip((Lf - (np.percentile(Lf[ringz], 50) - 15))/14, 0, 1), (0, 0), 1.5)[..., None]
lit = np.clip(canvas*(1 - snowlit) + canvas*gain*snowlit, 0, 255)
alpha = cv2.GaussianBlur(inside.astype(np.float32), (0, 0), 1.5)*(1 - 0.3*snowlit[..., 0])
x0, y0, w, h = cv2.boundingRect(cs[0]); x0, y0, w, h = x0 - 20, y0 - 20, w + 40, h + 40
rgba = np.dstack([lit, alpha])[y0:y0 + h, x0:x0 + w].astype(np.uint8)
cv2.imwrite('/tmp/m9/mountain-8x8.png', rgba)
page = np.full(rgba.shape[:2] + (3,), (38, 22, 16), np.float32); a = rgba[..., 3:]/255
cv2.imwrite('/tmp/m9/8x8-cut-on-dark-page.png', (page*(1 - a) + rgba[..., :3]*a).astype(np.uint8))
normal = mosaic.copy(); cv2.drawContours(normal, cs, -1, (0, 0, 255), 2, cv2.LINE_AA)
cv2.imwrite('/tmp/m9/8x8-cut-line-on-your-shots.png', normal[OY:OY + 1300, OX:OX + 1850])
print('picture', rgba.shape)
