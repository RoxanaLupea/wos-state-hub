"""Cuts an item's picture out of a reward tile in a game screenshot.

    python3 tools/images/cut-game-tile.py SCREENSHOT X0 Y0 X1 Y1 OUTPUT.png [--keep-count] [--size 160]

X0 Y0 X1 Y1 is the tile's box in the screenshot's own pixels, border included. The tile's background (orange, purple,
blue...) is taken off, the count in the bottom right corner is painted over first (unless --keep-count), and the
picture is saved on a clear background, square, OUTPUT's size by default 160 x 160.
Every picture cut with this goes on notes/crops.md (where it is, which screenshot) for Roxanne to check.
"""
import sys

import cv2
import numpy as np
from PIL import Image

args = [arg for arg in sys.argv[1:] if not arg.startswith('--')]
keep_count = '--keep-count' in sys.argv
size = int(sys.argv[sys.argv.index('--size') + 1]) if '--size' in sys.argv else 160
if '--size' in sys.argv:
    args.remove(str(size))
source, x0, y0, x1, y1, output = args[0], *map(int, args[1:5]), args[5]

screenshot = cv2.imread(source)
tile = screenshot[y0:y1, x0:x1].copy()
height, width = tile.shape[:2]
# The tile's rounded frame: a band about 6% wide all round.
frame = max(3, round(min(width, height) * 0.06))
tile = tile[frame:height - frame, frame:width - frame]
height, width = tile.shape[:2]

# The count: light figures with a dark outline in the bottom right corner. They are painted over from the pixels
# around them.
if not keep_count:
    corner = np.zeros((height, width), np.uint8)
    corner[int(height * 0.74):, int(width * 0.45):] = 255
    hsv = cv2.cvtColor(tile, cv2.COLOR_BGR2HSV)
    light = (hsv[:, :, 2] > 200) & (hsv[:, :, 1] < 70)
    dark = hsv[:, :, 2] < 70
    figures = ((light | dark) & (corner > 0)).astype(np.uint8) * 255
    figures = cv2.dilate(figures, np.ones((5, 5), np.uint8))
    tile = cv2.inpaint(tile, figures, 5, cv2.INPAINT_TELEA)

# The background: what the tile's edge looks like. GrabCut, with the outer band marked as background and the middle as
# probably the item.
mask = np.full((height, width), cv2.GC_PR_BGD, np.uint8)
band = max(2, round(min(width, height) * 0.04))
inner = round(min(width, height) * 0.16)
mask[inner:height - inner, inner:width - inner] = cv2.GC_PR_FGD
mask[:band, :] = cv2.GC_BGD
mask[-band:, :] = cv2.GC_BGD
mask[:, :band] = cv2.GC_BGD
mask[:, -band:] = cv2.GC_BGD
background_model = np.zeros((1, 65), np.float64)
item_model = np.zeros((1, 65), np.float64)
cv2.grabCut(tile, mask, None, background_model, item_model, 8, cv2.GC_INIT_WITH_MASK)
item = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)

# Keep the largest pieces only (no stray specks of background), fill holes, and soften the edge by one pixel.
count, labels, stats, _ = cv2.connectedComponentsWithStats(item)
if count > 1:
    largest = stats[1:, cv2.CC_STAT_AREA].max()
    keep = [index for index in range(1, count) if stats[index, cv2.CC_STAT_AREA] >= largest * 0.04]
    item = np.isin(labels, keep).astype(np.uint8) * 255
outside = item.copy()
fill = np.zeros((height + 2, width + 2), np.uint8)
cv2.floodFill(outside, fill, (0, 0), 255)
item = item | cv2.bitwise_not(outside)
alpha = cv2.GaussianBlur(item, (3, 3), 0)

# The tile's colour bleeds into the edge: pull the edge pixels towards the item's own colours.
edge = (alpha > 0) & (alpha < 255)
inside = cv2.erode(item, np.ones((3, 3), np.uint8))
nearest = cv2.inpaint(tile, cv2.bitwise_not(inside), 3, cv2.INPAINT_TELEA)
tile[edge] = nearest[edge]

picture = Image.fromarray(cv2.cvtColor(np.dstack([tile, alpha]), cv2.COLOR_BGRA2RGBA))
picture = picture.crop(picture.getbbox())
side = max(picture.size)
square = Image.new('RGBA', (side, side), (0, 0, 0, 0))
square.paste(picture, ((side - picture.width) // 2, (side - picture.height) // 2))
square.resize((size, size), Image.LANCZOS).save(output)
print(output, picture.size)
