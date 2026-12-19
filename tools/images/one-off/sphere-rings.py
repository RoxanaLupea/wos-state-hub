# Each sphere's light ring, found from its own pixels: the bright cyan line (green > 228, blue > 245), outside the globe
# and away from the crystals; an ellipse is fitted to that line.
import numpy as np, cv2, json
from PIL import Image, ImageDraw
srcs = {1: '/tmp/spheres/s1.png', 2: '/tmp/spheres/s2.png', 3: '/tmp/spheres/s3.jpg'}
globe = {1: (1020, 830, 520, 530), 2: (1020, 897, 432, 438), 3: (1012, 835, 490, 470)}
skip = {1: [(0, 0, 700, 1050)], 2: [(250, 400, 700, 1200), (1300, 400, 1900, 1150)], 3: [(1250, 150, 2048, 1300), (0, 0, 2048, 1150)]}
found = {}
for n, path in srcs.items():
    a = np.array(Image.open(path).convert('RGB')).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    line = (g > 228) & (b > 245) & (r > 80) & (r < 175)
    line[:1000] = False
    yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
    gx, gy, grx, gry = globe[n]
    line &= ((xx - gx) / (grx + 20)) ** 2 + ((yy - gy) / (gry + 20)) ** 2 > 1
    for x0, y0, x1, y1 in skip[n]:
        line[y0:y1, x0:x1] = False
    pts = np.column_stack(np.nonzero(line))[:, ::-1].astype(np.float32)
    (ex, ey), (ew, eh), rot = cv2.fitEllipse(pts)
    found[n] = [ex, ey, ew / 2, eh / 2, rot]
    print(n, len(pts), 'centre', round(ex), round(ey), 'axes', round(ew / 2), round(eh / 2), 'rot', round(rot, 1))
    im = Image.open(path).convert('RGBA'); bg = Image.new('RGBA', im.size, (30, 34, 48, 255)); bg.alpha_composite(im)
    d = ImageDraw.Draw(bg)
    poly = cv2.ellipse2Poly((int(ex), int(ey)), (int(ew / 2), int(eh / 2)), int(round(rot)), 0, 360, 3)
    d.line([tuple(p) for p in poly] + [tuple(poly[0])], fill=(255, 0, 255, 255), width=3)
    bg.crop((250, 900, 1850, 1850)).resize((800, 475)).convert('RGB').save(f'/tmp/spheres/fit-{n}.png')
json.dump(found, open('/tmp/spheres/rings.json', 'w'))
