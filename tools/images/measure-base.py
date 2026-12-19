"""Measures where a map picture's base is, for PICTURES in src/ui/map-objects.ts.

Usage: python3 -I tools/images/measure-base.py PICTURE.png [...]
Prints, per picture: baseX baseY baseWidth heightToWidth, each a part of the picture's width or height.
The base is the picture's widest solid row (alpha over 128) in its lower 65%: the ground's middle line, as the
other map pictures were measured (map-objects.ts, "the middle of its widest row ... and that row's width").
Glows and light beams above the ground do not count, as only the lower part is searched.
"""
import sys

import numpy as np
from PIL import Image

for path in sys.argv[1:]:
    alpha = np.array(Image.open(path).convert('RGBA'))[..., 3]
    height, width = alpha.shape
    solid = alpha > 128
    best_row, best_width, best_left = 0, 0, 0
    for row in range(int(height * 0.35), height):
        columns = np.flatnonzero(solid[row])
        if columns.size and columns[-1] - columns[0] + 1 > best_width:
            best_row, best_width, best_left = row, columns[-1] - columns[0] + 1, columns[0]
    print(f'{path} {(best_left + best_width / 2) / width:.3f} {best_row / height:.3f} '
          f'{best_width / width:.3f} {height / width:.3f}')
