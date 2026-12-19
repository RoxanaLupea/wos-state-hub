"""Cuts one of her pictures off a white page when it has soft parts (smoke, glow, flames) that cut-on-white.py turns
into white blobs or leaves with a light rim.

Usage: python3 -I tools/images/cut-soft-on-white.py SOURCE OUTPUT.png [--solid N] [--keep MASK.png] [--size 512|0]

How much a pixel differs from white (255 minus its lowest channel) decides it:
- more than --solid (default 60): solid; white shut inside the object (a snowy roof, a white wing) is solid too;
- a little above white (8 and up): see-through in proportion, so smoke and glow fade out on their own;
- every see-through pixel takes the colour of the object just inside it, never the page's white, so no light rim
  shows on a dark page (the rule cut-on-white.py keeps for its outline).
--keep: a black and white picture of the same size; only its white part is kept (drawn by hand around the parts).
--size: longest side of the result (default 512, as cut-on-white.py); 0 keeps the source size.
--trim N: the outer edge is pulled in N source pixels (a light rim left around balloons, her 04:30).
--own-colour: every pixel keeps its own colour (for pale smoke and ice, which the rim colour would darken).
Roxanne, 19 Dec 04:25: the carousel's smoke and the heart balloons' edges were cut badly by cut-on-white.py.
"""
import sys

import cv2
import numpy as np
from PIL import Image

args = sys.argv[1:]
src, out = args[0], args[1]
solid_from = float(args[args.index('--solid') + 1]) if '--solid' in args else 60
size = int(args[args.index('--size') + 1]) if '--size' in args else 512
keep = None
if '--keep' in args:
    keep = np.array(Image.open(args[args.index('--keep') + 1]).convert('L')).astype(np.float32) / 255

rgb = np.array(Image.open(src).convert('RGB'))
h, w, _ = rgb.shape
diff = 255 - cv2.GaussianBlur(rgb, (3, 3), 0).min(axis=2).astype(np.float32)

# Solid: clearly not page, plus the white parts shut inside it (anything not reached from the picture's border).
solid = (diff > solid_from).astype(np.uint8)
solid = cv2.morphologyEx(solid, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
page = (1 - solid).copy()
flood = np.zeros((h + 2, w + 2), np.uint8)
reached = page.copy()
for x, y in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]:
    if reached[y, x]:
        cv2.floodFill(reached, flood, (x, y), 2)
solid = np.where(reached == 2, 0, 1).astype(np.uint8)
# A pocket of the page itself shut in (between balloon strings): pure white all over, so it stays page.
pockets = ((reached == 1) & (page == 1)).astype(np.uint8)
count, labels = cv2.connectedComponents(pockets, connectivity=8)
for label in range(1, count):
    where = labels == label
    if (diff[where] < 6).mean() > 0.4:
        solid[where] = 0
# Specks of page grey left alone in the white are not part of the object.
count, labels, stats, _ = cv2.connectedComponentsWithStats(solid, 8)
big = np.zeros(count, bool); big[1:] = stats[1:, cv2.CC_STAT_AREA] > (h * w) * 0.00002
solid = big[labels].astype(np.uint8)

soft = np.clip((diff - 8) / (solid_from - 8), 0, 1)
alpha = np.maximum(solid.astype(np.float32), soft)
if keep is not None:
    alpha *= keep
if '--trim' in args:
    n = int(args[args.index('--trim') + 1])
    alpha = np.minimum(alpha, cv2.erode(alpha, np.ones((2 * n + 1, 2 * n + 1), np.uint8)))
    alpha = cv2.GaussianBlur(alpha, (0, 0), 1)

# Colour of see-through pixels: taken from the object just inside (filled outward from the solid part).
colour = rgb.copy()
holes = (solid == 0).astype(np.uint8)
if holes.any() and solid.any() and '--own-colour' not in args:
    small = 4
    filled = cv2.inpaint(cv2.resize(colour, (w // small, h // small), interpolation=cv2.INTER_AREA),
                         cv2.resize(holes, (w // small, h // small), interpolation=cv2.INTER_NEAREST), 6, cv2.INPAINT_TELEA)
    filled = cv2.resize(filled, (w, h), interpolation=cv2.INTER_LINEAR)
    # Soft parts darker than their surroundings (smoke) keep their own colour; only near-white rims are replaced.
    # Only a rim a few pixels wide next to the solid part; wide light areas (white smoke, snow) keep their own colour.
    rim = np.clip((8 - cv2.distanceTransform(holes, cv2.DIST_L2, 3)) / 8, 0, 1)
    near_white = (np.clip((40 - diff) / 32, 0, 1) * rim)[..., None] * holes[..., None]
    colour = (colour * (1 - near_white) + filled * near_white).astype(np.uint8)

result = np.dstack([colour, (alpha * 255).astype(np.uint8)])
image = Image.fromarray(result, 'RGBA')
box = Image.fromarray((alpha > 0.02).astype(np.uint8) * 255).getbbox()
image = image.crop(box)
if size:
    scale = size / max(image.size)
    image = image.resize((round(image.size[0] * scale), round(image.size[1] * scale)), Image.LANCZOS)
image.save(out)
print(f'{out}: {image.size[0]} x {image.size[1]}, cropped to {box}')
