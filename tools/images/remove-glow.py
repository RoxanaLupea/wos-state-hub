"""Takes the glow off a picture she sends on white (a pack logo with a warm haze around it).

Usage: python3 tools/images/remove-glow.py SOURCE OUTPUT.png [--size 512]

The white and the glow are the light, warm pixels that reach the picture's edge without crossing the drawing's dark
outline; they become see-through, with a soft edge one pixel wide.
"""
import argparse
import numpy as np
from PIL import Image
from scipy import ndimage

parser = argparse.ArgumentParser()
parser.add_argument('source'); parser.add_argument('output'); parser.add_argument('--size', type=int, default=512)
args = parser.parse_args()
picture = np.array(Image.open(args.source).convert('RGB')).astype(int)
red, green, blue = picture[:, :, 0], picture[:, :, 1], picture[:, :, 2]
lightness = picture.mean(axis=2)
# White, or the warm haze: light, with red at least as strong as blue.
background_like = (lightness > 175) & (red >= blue - 5) & (red > 200)
regions, count = ndimage.label(background_like)
edge_regions = set(np.unique(np.concatenate([regions[0], regions[-1], regions[:, 0], regions[:, -1]]))) - {0}
background = np.isin(regions, list(edge_regions))
# The thin light rim left around the outline goes too.
background = ndimage.binary_dilation(background, iterations=2) & (lightness > 150) | background
keep = ndimage.binary_fill_holes(~background)
# Loose sparks of the glow, apart from the drawing, go too: only the large pieces stay.
pieces, count = ndimage.label(keep)
sizes = ndimage.sum(keep, pieces, range(1, count + 1))
keep = np.isin(pieces, [index + 1 for index, size in enumerate(sizes) if size >= sizes.max() * 0.02])
keep = ndimage.binary_opening(keep, iterations=1)
alpha = (ndimage.gaussian_filter(keep.astype(float), 1.0) * 255).astype(np.uint8)
out = Image.fromarray(np.dstack([picture.astype(np.uint8), alpha]), 'RGBA')
out = out.crop(out.getbbox()); out.thumbnail((args.size, args.size), Image.LANCZOS); out.save(args.output)
print(args.output, out.size)
