"""Cuts the item in the middle of one of her clean pictures out of whatever surrounds it, by the item, not by a colour.

Usage: python3 -I tools/images/cut-object.py SOURCE OUTPUT.png [--keep-holes] [--remove-ground Y [--keep X0 Y0 X1 Y1 ...]]
--remove-ground Y: the snowy ground below Y (source pixels) goes: snow, its shadows and grey path stones; what stands
on it in another colour stays, and each --keep box (the snow inside a bush) and --keep-ellipse CX CY RX RY (a snowman)
stays whole. --ground-right X Y: the ground also from Y down, right of X (where it rises beside the building). Her, 5 Dec, on
the boot house: "remove the ground. Not anything else from the boot, just the ground".

Roxanne, 5 Dec: "I need you to find the item in the middle and crop it" (the white-based tool took the white inside
items, the penguin's face and the bear's heart, and kept white outlines and tinted backgrounds).
1. OpenCV's GrabCut finds the item: the picture's edge is surely background, the middle probably the item; it learns
   both from their colours and draws the line between them. The game's white sticker outline goes with the background.
2. Anything shut inside the item (a white face, a heart's bubble) is the item's: holes are filled, unless --keep-holes
   (an avatar frame's see-through middle). Loose bits smaller than a speck are dropped.
3. The game's white sticker outline is peeled off, when most of the edge is near-white.
4. The edge is smoothed, takes the colour from just inside (no light line on a dark page), and the result is cropped
   and saved with its longest side 512 pixels, as cut-on-white.py does.
"""
import sys

import cv2
import numpy as np
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
im = np.array(Image.open(src).convert('RGB'))
h, w, _ = im.shape

# 1. GrabCut on a smaller copy (fast), then the mask back at full size.
size = 768
small = cv2.resize(im, (size, round(size * h / w)) if w >= h else (round(size * w / h), size), interpolation=cv2.INTER_AREA)
sh, sw, _ = small.shape
mask = np.full((sh, sw), cv2.GC_PR_FGD, np.uint8)
ring = max(2, round(0.012 * max(sh, sw)))
mask[:ring, :] = mask[-ring:, :] = cv2.GC_BGD
mask[:, :ring] = mask[:, -ring:] = cv2.GC_BGD
bgd, fgd = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
cv2.grabCut(cv2.cvtColor(small, cv2.COLOR_RGB2BGR), mask, None, bgd, fgd, 8, cv2.GC_INIT_WITH_MASK)
item_small = np.isin(mask, [cv2.GC_FGD, cv2.GC_PR_FGD]).astype(np.uint8)

# 2. Holes shut inside the item are the item's; specks go.
if '--keep-holes' not in sys.argv:
    outside = np.zeros((sh + 2, sw + 2), np.uint8)
    filled = item_small.copy()
    flood = (1 - item_small).copy()
    cv2.floodFill(flood, outside, (0, 0), 2)
    filled[flood == 1] = 1
    item_small = filled
count, parts, stats, _ = cv2.connectedComponentsWithStats(item_small, connectivity=8)
for part in range(1, count):
    if stats[part, cv2.CC_STAT_AREA] < 0.002 * sh * sw:
        item_small[parts == part] = 0

# 3. Full size, a smooth edge.
soft = cv2.resize(item_small.astype(np.float32), (w, h), interpolation=cv2.INTER_LINEAR)
scale = min(h, w) / 2048
soft = cv2.GaussianBlur(soft, (0, 0), 2.5 * scale + 0.5)
solid = (soft > 0.5).astype(np.uint8)

if '--remove-ground' in sys.argv:
    below = int(sys.argv[sys.argv.index('--remove-ground') + 1])
    low_c, spread_c = im.min(axis=2).astype(int), im.max(axis=2).astype(int) - im.min(axis=2)
    ground = ((low_c >= 160) & (spread_c <= 45)) | ((low_c >= 90) & (spread_c <= 30))
    area = np.zeros((h, w), bool)
    area[below:] = True
    args = sys.argv
    # Where the ground rises higher beside the building (the boot house's slab behind the snowman): X Y, ground from Y
    # down right of X.
    for at in [i for i, one in enumerate(args) if one == '--ground-right']:
        x, y = (int(value) for value in args[at + 1:at + 3])
        area[y:, x:] = True
    ground &= area
    for at in [i for i, one in enumerate(args) if one == '--keep']:
        x0, y0, x1, y1 = (int(value) for value in args[at + 1:at + 5])
        ground[y0:y1, x0:x1] = False
    # A shape kept whole: CX CY RX RY, an ellipse (a snowman's body).
    for at in [i for i, one in enumerate(args) if one == '--keep-ellipse']:
        cx, cy, rx, ry = (int(value) for value in args[at + 1:at + 5])
        shape = np.zeros((h, w), np.uint8)
        cv2.ellipse(shape, (cx, cy), (rx, ry), 0, 0, 360, 1, -1)
        ground[shape == 1] = False
    solid[ground] = 0
    solid = cv2.morphologyEx(solid, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
    count, parts, stats, _ = cv2.connectedComponentsWithStats(solid, connectivity=8)
    for part in range(1, count):
        if stats[part, cv2.CC_STAT_AREA] < 0.0008 * h * w:
            solid[parts == part] = 0
    print('ground removed')

# The game's white sticker outline (her, 5 Dec: the white around the marble, the border around the chest): when most of
# the item's edge is near-white, near-white is peeled from the outside in, at most the outline's width; white further
# in, or not joined to the edge, stays.
pale = (im.min(axis=2) >= 215) & ((im.max(axis=2).astype(int) - im.min(axis=2)) <= 40)
edge = (solid == 1) & (cv2.erode(solid, np.ones((3, 3), np.uint8)) == 0)
# A thin dark line outside the white band (the symphony boot's): what lies within its width of the outside, with the
# white band right behind it, goes first.
thin = max(3, int(12 * scale))
depth = cv2.distanceTransform(solid, cv2.DIST_L2, 5)
behind = cv2.dilate(pale.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * thin + 1, 2 * thin + 1))) > 0
line = (solid == 1) & (depth <= thin) & behind & ~pale
edge_after = solid.copy(); edge_after[line] = 0
edge2 = (edge_after == 1) & (cv2.erode(edge_after, np.ones((3, 3), np.uint8)) == 0)
if pale[edge2].mean() > max(0.5, pale[edge].mean() + 0.1):
    solid, edge = edge_after, edge2
if pale[edge].mean() > 0.5:
    before = solid.copy()
    for _ in range(int(70 * scale)):
        rim = (solid == 1) & (cv2.erode(solid, np.ones((3, 3), np.uint8)) == 0) & pale
        if not rim.any():
            break
        solid[rim] = 0
    # The outline is one width all round: measured where it peeled clean, taken everywhere, so a stretch tinted by
    # what it touches (under the penguin's foot, along its marble) goes too.
    depth = cv2.distanceTransform(before, cv2.DIST_L2, 5)
    peeled = depth[(before == 1) & (solid == 0)]
    if peeled.size:
        width = float(np.percentile(peeled, 90))
        solid[depth <= width] = 0
        print(f'outline width {width:.0f} px')
    solid = cv2.morphologyEx(solid, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
    smooth = cv2.GaussianBlur(solid.astype(np.float32), (0, 0), 2.5 * scale + 0.5)
    solid = (smooth > 0.5).astype(np.uint8)
    print('white outline peeled')

# The edge's colour from inside.
alpha = cv2.GaussianBlur(solid.astype(np.float32), (0, 0), 1.4 * scale + 0.3)
alpha[alpha < 0.02] = 0
deep = cv2.erode(solid, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))).astype(np.float32)
known = deep.copy()
colour = im.astype(np.float32) * known[..., None]
reach = (alpha > 0) & (deep == 0)
for _ in range(40):
    if not (reach & (known == 0)).any():
        break
    total, weight = cv2.blur(colour, (5, 5)), cv2.blur(known, (5, 5))
    grow = (known == 0) & (weight > 0.01)
    colour[grow] = total[grow] / weight[grow][:, None]
    known[grow] = 1
rgb = np.where(((deep == 0) & (known > 0))[..., None], colour, im.astype(np.float32))
rgba = np.dstack([np.clip(rgb, 0, 255), alpha * 255]).astype(np.uint8)
ys, xs = np.where(alpha > 0.02)
picture = Image.fromarray(rgba[ys.min():ys.max() + 1, xs.min():xs.max() + 1], 'RGBA')
picture.thumbnail((512, 512), Image.LANCZOS)
picture.save(out)
print(f'{out}: {picture.size[0]}x{picture.size[1]}, item {int(solid.sum() / solid.size * 100)}% of the source')
