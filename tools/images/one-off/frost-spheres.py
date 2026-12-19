# Frost Sphere I-III cut by their parts: the globe, the comets / crystals / flames, and the base up to its light ring.
# Everything outside those parts (glow haze, swirls past the ring, loose snowflakes) is taken off.
import numpy as np, cv2
from PIL import Image
FEATHER = 10
def ellipse(cx, cy, rx, ry, xx, yy, pad=0):
    d = np.sqrt(((xx - cx) / (rx + pad)) ** 2 + ((yy - cy) / (ry + pad)) ** 2)
    return np.clip((1 - d) * min(rx, ry) / FEATHER + 0.5, 0, 1)
def polygon(points, shape):
    m = np.zeros(shape, np.uint8); cv2.fillPoly(m, [np.array(points, np.int32)], 255)
    return cv2.GaussianBlur(m, (0, 0), FEATHER / 2).astype(np.float32) / 255
parts = {
    1: dict(src='/tmp/spheres/s1.png', globe=(1020, 830, 520, 530), ring=(1045, 1340, 610, 415),
            items=[[(200,760),(330,740),(450,680),(560,620),(720,640),(740,760),(560,800),(450,880),(420,960),(330,1000),(230,960)]]),
    2: dict(src='/tmp/spheres/s2.png', globe=(1020, 897, 432, 438), ring=(1020, 1319, 576, 419), ring_line=(1020, 1319, 379, 536, 90.0),
            items=[[(290,560),(380,470),(560,460),(645,560),(625,720),(590,870),(545,1000),(490,1120),(400,1135),(335,980),(295,800)],
                   [(1370,900),(1450,820),(1500,600),(1620,580),(1700,700),(1700,850),(1650,930),(1580,1020),(1460,1040),(1370,980)]]),
    3: dict(src='/tmp/spheres/s3.jpg', globe=(1012, 835, 490, 470), ring=(1030, 1400, 655, 390),
            items=[[(360,560),(420,360),(560,260),(760,190),(950,170),(1100,190),(1230,280),(1260,380),(1150,390),(1000,370),(800,380),(650,430),(560,520),(480,700),(400,720)],
                   [(1400,400),(1560,420),(1720,480),(1800,600),(1800,780),(1880,900),(2000,1050),(2000,1250),(1700,1200),(1650,1260),(1500,1250),(1420,1150),(1480,950),(1500,700),(1460,520)]]),
}
grow = {1: 1.0, 2: 1.1, 3: 1.2}
pieces = {}
for n, p in parts.items():
    a = np.array(Image.open(p['src']).convert('RGBA')).astype(np.float32)
    h, w = a.shape[:2]; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    if 'ring_line' in p:
        ex, ey, ax1, ax2, rot = p['ring_line']; base = np.zeros((h, w), np.uint8)
        cv2.ellipse(base, (int(ex), int(ey)), (int(ax1 + 40), int(ax2 + 40)), rot, 0, 360, 255, -1)
        base = cv2.GaussianBlur(base, (0, 0), 10).astype(np.float32) / 255
    else:
        base = ellipse(*p['ring'], xx, yy, pad=4)
    solid = np.maximum(ellipse(*p['globe'], xx, yy, pad=8), base)
    items = np.maximum.reduce([polygon(pts, (h, w)) for pts in p['items']])
    if n == 3:
        # Her white page: the white is cut off and everything else stays solid (her, 04:30: "cut the white and leave
        # the rest ... don't try to do the transparency"). White shut inside a comet or the globe stays.
        rgb = a[..., :3].astype(np.uint8)
        diff = 255 - cv2.GaussianBlur(rgb, (5, 5), 0).min(axis=2).astype(np.float32)
        hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV).astype(np.float32)
        # The comets: their colour stays, the white and the pale glow around them go (her 04:30).
        thing = ((hsv[..., 1] > 0.22 * 255) & (diff > 45)).astype(np.uint8)
        thing = cv2.morphologyEx(thing, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
        thing = cv2.morphologyEx(thing, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8))
        reached = thing.copy(); mask = np.zeros((h + 2, w + 2), np.uint8)
        cv2.floodFill(reached, mask, (0, 0), 2)
        thing = (reached != 2).astype(np.uint8)
        count, labels, stats, _ = cv2.connectedComponentsWithStats(thing, 8)
        big = np.zeros(count, bool); big[1:] = stats[1:, cv2.CC_STAT_AREA] > 3000
        thing = cv2.GaussianBlur(big[labels].astype(np.float32), (0, 0), 1.5)
        a[..., 3] = 255 * np.maximum(thing, ellipse(*p['globe'], xx, yy, pad=4))
    else:
        a[..., 3] *= np.maximum(solid, items)
    out = Image.fromarray(a.astype(np.uint8))
    k = grow[n] * parts[1]['globe'][2] / p['globe'][2]
    out = out.resize((round(w * k), round(h * k)), Image.LANCZOS)
    cx, cy, rx, ry = p['ring']
    pieces[n] = (out, cx * k, (cy + ry) * k)
for n, (im, ax, ay) in pieces.items():
    pieces[n] = (im.crop(im.getbbox()), ax, ay)
scale = 512 / max(pieces[3][0].size)
for n, (im, ax, ay) in pieces.items():
    im = im.resize((round(im.size[0] * scale), round(im.size[1] * scale)), Image.LANCZOS)
    im.save(f'/tmp/spheres/frost-sphere-{n}.png')
    page = Image.new('RGBA', im.size, (30, 34, 48, 255)); page.alpha_composite(im)
    page.convert('RGB').save(f'/tmp/spheres/check-{n}.png')
    print(n, im.size)
