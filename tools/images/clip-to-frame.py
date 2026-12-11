"""Clears everything outside an icon's rounded white frame (a shadow drawn around it, e.g. her Dragonblood Ward, 11 Dec).
    python3 -I tools/images/clip-to-frame.py ICON.webp|png OUT [RADIUS_SHARE]
The frame is found from its near-white pixels; the corner radius is RADIUS_SHARE of the frame's width (default 0.17)."""
import sys
import numpy as np
from PIL import Image, ImageDraw

src, out = sys.argv[1], sys.argv[2]
share = float(sys.argv[3]) if len(sys.argv) > 3 else 0.17
im = Image.open(src).convert('RGBA')
a = np.asarray(im).astype(int)
white = (a[..., 0] > 215) & (a[..., 1] > 215) & (a[..., 2] > 215) & (a[..., 3] > 200)
rows = np.where(white.sum(1) > white.shape[1] * 0.25)[0]
cols = np.where(white.sum(0) > white.shape[0] * 0.25)[0]
top, bottom, left, right = rows.min(), rows.max(), cols.min(), cols.max()
scale = 4
mask = Image.new('L', (im.width * scale, im.height * scale), 0)
ImageDraw.Draw(mask).rounded_rectangle([left * scale, top * scale, (right + 1) * scale, (bottom + 1) * scale],
                                       radius=int((right - left) * share * scale), fill=255)
mask = mask.resize(im.size, Image.LANCZOS)
alpha = np.minimum(np.asarray(im)[..., 3], np.asarray(mask))
im.putalpha(Image.fromarray(alpha.astype('uint8')))
im.crop((left, top, right + 1, bottom + 1)).save(out, quality=90, method=6)
print('frame', left, top, right, bottom)
