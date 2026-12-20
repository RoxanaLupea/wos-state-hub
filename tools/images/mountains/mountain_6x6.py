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
# Her trace (07:34, the purple line on the high-contrast view, which sits 1010 px down in her shots) tells where the
# snow line is; the exact edge is then found pixel by pixel within 10 px of her line: where the ground next to it is
# one of its two flat colours (216,220,240 and 199,205,227), the mountain stops where that flat ground starts; in the
# fog, where the ground is not flat, her line is kept.
trace = cv2.imread('/home/claude/wos-state-hub/tools/images/mountains/mountain-6x6-her-trace.png'); tb, tg, tr = [trace[..., i].astype(int) for i in range(3)]
purple = ((tr > 120) & (tb > 180) & (tg < 130) & (tr - tg > 50) & (tb - tg > 80)).astype(np.uint8)
# her line has small gaps: walk round it by angle from the mountain's middle and join the gaps straight
ys, xs = np.nonzero(purple); cx0, cy0 = 550, 370
ang = np.arctan2(ys - cy0, xs - cx0); order = np.argsort(ang)
pts = np.stack([xs[order], ys[order] + 1010], 1).astype(np.int32)
her = np.zeros(L.shape, np.uint8); cv2.fillPoly(her, [pts], 1)
c = canvas.astype(np.int32)
flat = np.zeros(L.shape, bool)
for t in [(240, 220, 216), (227, 205, 199)]: flat |= np.abs(c - np.array(t)).max(2) <= 3
k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (21, 21))
near = cv2.dilate(her, k).astype(bool) & ~cv2.erode(her, k).astype(bool)             # within 10 px of her line
flat_near = cv2.dilate(flat.astype(np.uint8), np.ones((25, 25), np.uint8)).astype(bool)   # flat ground close by
inside = (cv2.erode(her, k).astype(bool) | (near & flat_near & ~flat) | (near & ~flat_near & her.astype(bool)))
inside = cv2.morphologyEx(inside.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(inside)
inside = (lab == 1 + np.argmax(st[1:, cv2.CC_STAT_AREA])).astype(np.uint8)*255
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
