"""Cuts one of her clean pictures out of its white background, with a smooth edge and no white left on it.

Usage: python3 -I tools/images/cut-on-white.py SOURCE OUTPUT.png [--circle CX CY R] [--report MARKED.png] [--clear X Y R ...]
--report checks the cut pixel by pixel: item pixels cut off (red on MARKED) and page white kept (yellow).
--circle keeps only that circle of the source (a coin's inner ring, without its second border).

1. The page: only its own white (250-255, grey) joined to the picture's edge, and pure white shut in between parts
   (a flipper and its snowflake). A belly or a face is a warmer white, a snowflake's outline bluish (240-248): they stay.
2. The outline is found at full size, then smoothed, so it has no spikes, specks or loose bits.
3. Every pixel on the outline takes the colour from just inside the object, never the page's white, so no light line
   or white specks show on a dark page. Its see-through edge comes from the smoothed outline.
4. The result is cropped to the picture and saved with its longest side 512 pixels.
Roxanne, 4 Dec: "The edge of anything has to be smooth"; the snowflakes must keep their shape.
A background that is not pure white (her idea, 4 Dec: "read its own colour"; picture-03, a blue-grey gradient): the
page is read from the picture's own border, every colour the border ring holds (a little either side), joined to the
edge, and large patches of it shut inside. It fails where the item has parts in the background's own colour
(picture-03's snow, 5 Dec): check the cut on a dark page before saving it.
"""
import sys

import cv2
import numpy as np
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
im = np.array(Image.open(src).convert('RGB')).astype(np.float32)
h, w, _ = im.shape
scale = min(h, w) / 2048

# 1. The page.
low, spread = im.min(axis=2), im.max(axis=2) - im.min(axis=2)
ring = np.concatenate([im[:3].reshape(-1, 3), im[-3:].reshape(-1, 3), im[:, :3].reshape(-1, 3), im[:, -3:].reshape(-1, 3)])
tinted = np.median(ring.min(axis=1)) < 250
if tinted:
    # The border's own colours: each channel within the ring's range, and the same tint (blue over red) as the ring.
    lo, hi = np.percentile(ring, 1, axis=0) - 6, np.percentile(ring, 99, axis=0) + 6
    tint = np.percentile(ring[:, 2] - ring[:, 0], [1, 99])
    page_white = (np.all((im >= lo) & (im <= hi), axis=2) &
                  ((im[..., 2] - im[..., 0]) >= tint[0] - 3) & ((im[..., 2] - im[..., 0]) <= tint[1] + 3)).astype(np.uint8)
else:
    page_white = ((low >= 250) & (spread <= 5)).astype(np.uint8)
count, labels, stats, _ = cv2.connectedComponentsWithStats(page_white, connectivity=4)
border = set(np.unique(np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]]))) - {0}
page = np.zeros((h, w), np.uint8)
gaps = np.zeros((h, w), np.uint8)
for label in range(1, count):
    area = stats[label, cv2.CC_STAT_AREA]
    if label in border:
        page[labels == label] = 1
    else:
        # White shut in between parts is page when it is page white (251+, a gap may be shaded) with darker things around it
        # (a gap between a snowflake and a scarf, 4 Dec); a face's or a flake's own shine is 251-252 with white around.
        here = labels == label
        whiteness = im[here].mean()
        around = (cv2.dilate(here.astype(np.uint8), np.ones((7, 7), np.uint8)) > 0) & ~here
        if tinted:
            if area > 1500 * scale * scale:
                page[here] = 1
        elif (area > 1500 * scale * scale and whiteness > 252) or (area >= 15 * scale * scale and whiteness >= 251 and im[around].mean() < 235):
            page[here] = 1
            gaps[here] = 1
# A gap also spreads along its strip, up to 10 px, through white (240+, tinted by the parts beside it), so no bright
# bits stay where a snowflake touches a scarf. Only shut-in gaps grow: a snowflake's outer edge stays whole.
greyish = low >= 240
for _ in range(0 if tinted else int(10 * scale)):
    grow = (cv2.dilate(gaps, np.ones((3, 3), np.uint8)) > 0) & greyish & (gaps == 0)
    gaps[grow] = 1
page[gaps == 1] = 1
# Spots marked by hand (--clear X Y R, source pixels): only their white (240+) becomes page.
args = sys.argv
for at in [i for i, one in enumerate(args) if one == '--clear']:
    cx, cy, r = (int(value) for value in args[at + 1:at + 4])
    spot = np.zeros((h, w), np.uint8)
    cv2.circle(spot, (cx, cy), r, 1, -1)
    page[(spot == 1) & (low >= 240)] = 1
inside = 1 - page
if '--circle' in sys.argv:
    at = sys.argv.index('--circle')
    cx, cy, r = (int(value) for value in sys.argv[at + 1:at + 4])
    face = np.zeros((h, w), np.uint8)
    cv2.circle(face, (cx, cy), r, 1, -1, lineType=cv2.LINE_AA)
    inside = inside * face

# 2. A smooth outline: loose bits gone, then spikes and notches of a few pixels smoothed away.
count, parts, stats, _ = cv2.connectedComponentsWithStats(inside, connectivity=8)
for part in range(1, count):
    if stats[part, cv2.CC_STAT_AREA] < 4000 * scale * scale:
        inside[parts == part] = 0
smooth = cv2.GaussianBlur(inside.astype(np.float32), (0, 0), 3 * scale)
# Smoothing rounds the outline but never fills the page: a narrow gap between two parts (a snowflake and a scarf)
# stays open (her, 4 Dec: white was left between them).
solid = ((smooth > 0.5) & (cv2.dilate(inside, np.ones((3, 3), np.uint8)) > 0) & (page == 0)).astype(np.uint8)
alpha = cv2.GaussianBlur(solid.astype(np.float32), (0, 0), 1.6 * scale)
alpha[alpha < 0.02] = 0

# 3. The outline's colour from inside: grow the colours of pixels well inside outward over the edge.
deep = cv2.erode(solid, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11, 11))).astype(np.float32)
known = deep.copy()
colour = im * known[..., None]
reach_out = (alpha > 0) & (deep == 0)
for _ in range(40):
    if not (reach_out & (known == 0)).any():
        break
    total = cv2.blur(colour, (5, 5))
    weight = cv2.blur(known, (5, 5))
    grow = (known == 0) & (weight > 0.01)
    colour[grow] = total[grow] / weight[grow][:, None]
    known[grow] = 1
rgb = np.where(((deep == 0) & (known > 0))[..., None], colour, im)

rgba = np.dstack([np.clip(rgb, 0, 255), alpha * 255]).astype(np.uint8)
if '--report' in sys.argv:
    # Checks the cut against the source, pixel by pixel: what was cut from the item, and what page white was kept.
    item = (page_white == 0) if tinted else (low < 244) | (spread > 8)
    lost = item & (alpha < 0.5)
    kept_white = (page == 1) & (alpha > 0.5)
    count_lost, lost_parts, lost_stats, _ = cv2.connectedComponentsWithStats(lost.astype(np.uint8), connectivity=8)
    big_lost = [tuple(lost_stats[i]) for i in range(1, count_lost) if lost_stats[i, cv2.CC_STAT_AREA] >= 20]
    print(f'cut from the item: {int(lost.sum())} px, {len(big_lost)} patches of 20+ px')
    for x, y, bw, bh, area in sorted(big_lost, key=lambda one: -one[4])[:8]:
        print(f'  at x {x}-{x + bw}, y {y}-{y + bh}: {area} px')
    print(f'page white kept: {int(kept_white.sum())} px')
    marked = np.clip(im, 0, 255).astype(np.uint8).copy()
    marked[lost] = (255, 0, 0)
    marked[kept_white] = (255, 200, 0)
    Image.fromarray(marked).save(sys.argv[sys.argv.index('--report') + 1])
ys, xs = np.where(alpha > 0.02)
rgba = rgba[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
if '--report' in sys.argv:
    print(f'picture: source x {xs.min()}-{xs.max()}, y {ys.min()}-{ys.max()}, shrunk by {max(xs.max() - xs.min() + 1, ys.max() - ys.min() + 1) / 512:.3f}')
picture = Image.fromarray(rgba, 'RGBA')
picture.thumbnail((512, 512), Image.LANCZOS)
picture.save(out)
