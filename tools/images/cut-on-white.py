"""Cuts one of her clean pictures out of its white background, clearing only the white joined to the edge, so white
inside the object (a belly, a face) or apart from it (snowflakes) stays, while pure white shut in between parts (a
flipper and its snowflake) is cleared. Thin white highlights along a rounded outline (a snowflake's arms) are kept by
closing small notches in the outline, so the shape stays whole. cut-her-picture.py --mode dish loses these.

Usage: python3 -I tools/images/cut-on-white.py SOURCE OUTPUT.png [--circle CX CY R]
--circle keeps only that circle of the source (a coin's round face, without its side edge).
"""
import sys
import numpy as np, cv2
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
im = np.array(Image.open(src).convert('RGB')).astype(np.int16)
h, w, _ = im.shape
white = ((im.min(axis=2) > 236) & ((im.max(axis=2) - im.min(axis=2)) < 14)).astype(np.uint8)
num, labels = cv2.connectedComponents(white, connectivity=4)
edge = set(np.unique(np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]]))) - {0}
bg = np.zeros((h, w), np.uint8)
for lab in edge:
    bg[labels == lab] = 1
for lab in set(range(1, num)) - edge:
    part = im[labels == lab]
    if part.size and part.mean(axis=0).min() > 251.5:
        bg[labels == lab] = 1
fg = 1 - bg
# Close notches up to about 1% of the picture: highlight bands along an outline, not the gaps between parts.
radius = max(3, round(min(h, w) * 0.006))
disk = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * radius + 1, 2 * radius + 1))
fg = cv2.morphologyEx(fg, cv2.MORPH_CLOSE, disk)
if '--circle' in sys.argv:
    i = sys.argv.index('--circle')
    cx, cy, r = (int(v) for v in sys.argv[i + 1:i + 4])
    face = np.zeros((h, w), np.uint8)
    cv2.circle(face, (cx, cy), r, 1, -1, lineType=cv2.LINE_AA)
    fg = fg * face
alpha = cv2.GaussianBlur(fg.astype(np.float32), (5, 5), 0)
rgba = np.dstack([np.clip(im, 0, 255), alpha * 255]).astype(np.uint8)
ys, xs = np.where(alpha > 0.05)
rgba = rgba[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
img = Image.fromarray(rgba, 'RGBA')
img.thumbnail((512, 512), Image.LANCZOS)
img.save(out)
