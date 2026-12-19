"""Measures every castle and castle skin by what is seen, and writes their numbers into src/ui/map-objects.ts.

Usage: python3 -I tools/images/measure-skins.py
Size: each picture carries the same visual weight as the default castle (the square root of its solid area,
alpha over 160). Rest: the point where the same share of its solid pixels lies above as for the default castle at
its ground; across, the middle of its lower solid half. In PICTURES baseWidth is 1 and fit is the share of a 2x2
spot the whole picture spans.
IGNORE_ABOVE: parts of a picture above this share of its height that are not the castle (a shine, a glow on top),
left out of the measuring. SCALE: a hand correction after looking at the Hive.
"""
import os, re
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.abspath(__file__)) + '/../../'
OBJECTS = ROOT + 'src/ui/map-objects.ts'
DEFAULT_SHARE = 0.51 / 0.922      # the default castle spans 51% of its spot's width / its solid width (her 05:46)
IGNORE_ABOVE = {
    'castle-skin-crystal-christmas-tree': 0.32,   # the snowflake and sparkles above the tree (her, 19 Dec 13:22)
}
SCALE = {
    'castle-other': 0.7, 'castle-ally': 0.7,    # the plain castles smaller than the skins (her, 19 Dec 23:34)
    # looked too big next to their neighbours on the Hive (19 Dec 13:16)
    'castle-skin-football-king': 0.85, 'castle-skin-celestial-wonders': 0.88, 'castle-skin-sweet-memories': 0.9,
}

def solid(path, key):
    alpha = np.array(Image.open(path).convert('RGBA'))[..., 3] > 160
    h, w = alpha.shape
    cut = int(IGNORE_ABOVE.get(key, 0) * h)
    alpha[:cut] = False
    ys, xs = np.nonzero(alpha)
    return h, w, ys, xs

source = open(OBJECTS).read()
pictures = dict(re.findall(r"'(castle-(?:ally|other|fc|skin-[a-z0-9-]+))': picture\('([^']+)'", source))
path = lambda file: ROOT + 'public/images/map/' + file + '.png'
h, w, ys, xs = solid(path(pictures['castle-other']), 'castle-other')
share = (ys < 0.791 * h).mean()                   # the default castle's ground row among its solid pixels
target = np.sqrt(len(ys)) / w * DEFAULT_SHARE     # its weight, at its size
for key, file in pictures.items():
    h, w, ys, xs = solid(path(file), key)
    weight = np.sqrt(len(ys)) / w
    rest_y = np.quantile(ys, share)
    lower = xs[ys > np.quantile(ys, 0.5)]
    rest_x = (np.percentile(lower, 2) + np.percentile(lower, 98)) / 2
    fit = target / weight * SCALE.get(key, 1)
    numbers = f"{rest_x / w:.3f}, {rest_y / h:.3f}, 1.000, {h / w:.3f}, {fit:.3f}"
    source = re.sub(r"('" + re.escape(key) + r"': picture\('" + re.escape(file) + r"', )[0-9., ]+\)", lambda m: m.group(1) + numbers + ')', source)
    print(key, numbers)
open(OBJECTS, 'w').write(source)
