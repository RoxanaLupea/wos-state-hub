# Same visual weight and the same resting point for every picture.
# Size: the square root of its solid area (alpha over 160), matched to the default castle's, so a tall narrow skin
# and a wide flat one carry the same weight. Place: its ground point is where 72% of its solid pixels lie above
# (the same share as for the default castle at its ground row), horizontally the middle of its lower solid half.
import re, json, sys
import numpy as np
from PIL import Image
import os
root = os.path.dirname(os.path.abspath(__file__)) + '/../../'
src = open(root + 'src/ui/map-objects.ts').read()
entries = dict(re.findall(r"'(castle-(?:other|fc|skin-[a-z0-9-]+))': picture\('([^']+)'", src))
def stats(file, t=160):
    a = np.array(Image.open(root + 'public/images/map/' + file + '.png').convert('RGBA'))[..., 3] > t
    h, w = a.shape; ys, xs = np.nonzero(a)
    return a, h, w, ys, xs
# the default castle: where its ground row falls among its solid pixels
a, h, w, ys, xs = stats(entries['castle-other'])
ground_row = 0.791 * h          # its ground's middle (its widest row)
share = (ys < ground_row).mean()
out = {}
for key, file in entries.items():
    a, h, w, ys, xs = stats(file)
    area = np.sqrt(len(ys)) / w                        # weight, as a part of the picture's width
    gy = np.quantile(ys, share)
    lower = xs[ys > np.quantile(ys, 0.5)]
    gx = (np.percentile(lower, 2) + np.percentile(lower, 98)) / 2
    out[key] = {'x': gx / w, 'y': gy / h, 'weight': area, 'hw': h / w}
json.dump({'share': share, 'pictures': out}, open(sys.argv[1], 'w'), indent=0)
print('share', share)
