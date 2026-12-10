"""Measures the angle of the state's border in a game screenshot taken at a map corner, from its yellow dashes.
    python3 tools/map/measure-angle.py SCREENSHOT
Prints each edge's angle from the horizontal and the tile's width to height. 10 Dec, her screenshot at X:1194 Y:1196:
about 32.5 degrees, width:height 1.56 (the site's SvS castle map draws 30 degrees, 104 x 60 = 1.73)."""
import math
import sys
import numpy as np
from PIL import Image

picture = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int)
red, green, blue = picture[..., 0], picture[..., 1], picture[..., 2]
dashes = (red > 190) & (green > 190) & (blue < 160) & (abs(red - green) < 40)
# Only the map: below the game's top bar and above its bottom buttons, away from the side icons.
top, bottom = int(picture.shape[0] * 0.12), int(picture.shape[0] * 0.40)
rows, columns = np.nonzero(dashes[top:bottom, : int(picture.shape[1] * 0.995)])
rows = rows + top
# The corner is where the dashes are highest.
middle = columns[rows.argmin()] if len(rows) else picture.shape[1] // 2
for name, side in (('left edge', columns < middle - 40), ('right edge', columns > middle + 40)):
    if side.sum() < 50:
        continue
    slope = np.polyfit(columns[side], rows[side], 1)[0]
    print(f'{name}: {math.degrees(math.atan(abs(slope))):.1f} degrees, tile width:height {1 / abs(slope):.2f}')
