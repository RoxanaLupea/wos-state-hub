"""Turns a dark halo kept around a glow into see-through light (her Life Spire, 11 Dec: "background at the top around that
blue thing"). In the top TOP_SHARE of the picture, a pixel's opacity follows its brightness: near-black goes clear, the
blue light fades into it, bright parts and grey stone stay as they are.
    python3 -I tools/images/clear-dark-halo.py IN.webp OUT.webp [TOP_SHARE]"""
import sys
import numpy as np
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
share = float(sys.argv[3]) if len(sys.argv) > 3 else 0.4
im = Image.open(src).convert('RGBA')
a = np.asarray(im).astype(float)
rows = int(im.height * share)
bright = a[:rows, :, :3].max(axis=2)
keep = np.clip((bright - 25) / 90, 0, 1)
# Only the halo: dark and blue-tinted (the glow on black). Grey stone in shadow (red near blue) is left alone.
halo = (bright < 115) & ((a[:rows, :, 2] - a[:rows, :, 0] > 12) | (bright < 50))
a[:rows, :, 3] = np.where(halo, np.minimum(a[:rows, :, 3], keep * 255), a[:rows, :, 3])
Image.fromarray(a.astype('uint8')).save(out, quality=90, method=6)
