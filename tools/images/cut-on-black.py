"""Cuts one of her clean pictures out of a black background (the Chief Chest, 11 Dec), with a soft edge.
Usage: python3 -I tools/images/cut-on-black.py SOURCE OUTPUT [--size 512]
The page is the near-black joined to the picture's border; dark parts inside the object stay. The edge fades over a
few pixels so no black line shows on a dark page. Cropped to the object; longest side --size pixels."""
import sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

source, output = sys.argv[1], sys.argv[2]
size = int(sys.argv[sys.argv.index('--size') + 1]) if '--size' in sys.argv else 512
picture = Image.open(source).convert('RGB')
pixels = np.asarray(picture).astype(np.int16)
brightness = pixels.max(axis=2)
# Near-black pixels; only those joined to the border are the page.
dark = brightness <= 28
labels, _ = ndimage.label(dark)
border = set(np.unique(np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]]))) - {0}
page = np.isin(labels, list(border))
# A soft edge: the object's mask blurred a little, then kept inside the object.
mask = Image.fromarray(np.where(page, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.5))
cut = picture.convert('RGBA')
cut.putalpha(mask)
box = Image.fromarray(np.where(page, 0, 255).astype(np.uint8)).getbbox()
cut = cut.crop(box)
scale = size / max(cut.size)
cut = cut.resize((round(cut.width * scale), round(cut.height * scale)), Image.LANCZOS)
cut.save(output)
print(output, cut.size)
