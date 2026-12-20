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
# The snow line traced by eye on her shot (contrast raised so the snow base shows against the ground), clockwise from
# the left tip; points in her shots' pixels.
LINE = [(105,1385),(150,1345),(200,1315),(260,1295),(320,1270),(365,1225),(390,1170),(425,1125),(470,1100),(520,1092),
        (565,1105),(605,1080),(650,1080),(690,1105),(740,1140),(790,1190),(830,1250),(880,1285),(940,1305),(990,1345),
        (1000,1400),(960,1432),(900,1442),(860,1470),(830,1510),(780,1545),(750,1592),(720,1642),(690,1680),(640,1702),
        (590,1705),(540,1690),(480,1690),(440,1652),(400,1620),(350,1572),(300,1540),(250,1510),(200,1480),(150,1450),(110,1420)]
inside = np.zeros(L.shape, np.uint8); cv2.fillPoly(inside, [np.array(LINE, np.int32)], 255)
cs, _ = cv2.findContours(inside, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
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
