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
# Cut by hand (her, 07:37: "Cut it manually"): the points below were placed by eye along her purple line (07:34),
# read off a gridded, enlarged copy of it; nothing found automatically. Her shots' pixels, clockwise from the top.
HAND = [(563,1050),(504,1079),(474,1093),(471,1110),(443,1124),(410,1129),(407,1149),(377,1171),(374,1202),(349,1202),
        (332,1216),(324,1238),(321,1254),(299,1271),(254,1282),(199,1304),(149,1332),(116,1360),(102,1379),(104,1399),
        (121,1427),(154,1454),(199,1482),(238,1499),(271,1521),(304,1543),(349,1560),(393,1577),(388,1610),(404,1632),
        (449,1666),(482,1685),(510,1691),(560,1699),(603,1696),(653,1660),(703,1632),(717,1621),(720,1599),(742,1560),
        (787,1538),(820,1529),(853,1529),(887,1507),(903,1493),(920,1466),(964,1449),(992,1427),(995,1393),(992,1366),
        (976,1354),(959,1327),(953,1316),(920,1299),(903,1288),(876,1260),(848,1249),(814,1238),(798,1224),(787,1204),
        (759,1171),(714,1157),(687,1154),(659,1149),(648,1127),(642,1099),(631,1077),(609,1066),(587,1057),(559,1052)]
inside = np.zeros(L.shape, np.uint8); cv2.fillPoly(inside, [np.array(HAND, np.int32)], 255, cv2.LINE_AA)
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
src = canvas.astype(np.uint8).copy(); cv2.polylines(src, [np.array(HAND, np.int32)], True, (60, 60, 255), 3, cv2.LINE_AA)
cv2.imwrite('source-6x6-snow-line.png', src)
print('box', x0, y0, w, h)
