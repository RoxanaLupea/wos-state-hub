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
# Cut exactly on her line (her trace, 07:34): every pixel of her purple stroke, in order round the mountain, is a point
# of the edge; nothing simplified, nothing snapped. Her stroke sits 1010 px down in her shots.
trace = cv2.imread('/home/claude/wos-state-hub/tools/images/mountains/mountain-6x6-her-trace.png'); tb, tg, tr = [trace[..., i].astype(int) for i in range(3)]
purple = (tr > 120) & (tb > 180) & (tg < 130) & (tr - tg > 50) & (tb - tg > 80)
ys, xs = np.nonzero(purple); ys = ys + 1010
cx0, cy0 = 550, 1380
order = np.argsort(np.arctan2(ys - cy0, xs - cx0))
HAND = np.stack([xs[order], ys[order]], 1)
inside = np.zeros(L.shape, np.uint8); cv2.fillPoly(inside, [HAND.astype(np.int32)], 255, cv2.LINE_AA)
cs, _ = cv2.findContours((inside > 127).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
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
src = canvas.astype(np.uint8).copy(); cv2.polylines(src, [HAND.astype(np.int32)], True, (60, 60, 255), 2, cv2.LINE_AA)
cv2.imwrite('source-6x6-snow-line.png', src)
print('box', x0, y0, w, h)
