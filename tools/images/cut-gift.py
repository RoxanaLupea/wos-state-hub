# Takes the game's dark blue background off around the gift (stops at its black outline).
import sys, numpy as np, cv2
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
rgb = np.array(Image.open(src).convert('RGB')).astype(int)
r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
background_like = ((b > r - 8) & (rgb.max(axis=2) > 38)).astype(np.uint8)
mask = np.zeros((rgb.shape[0] + 2, rgb.shape[1] + 2), np.uint8)
fill = background_like.copy()
h, w = fill.shape
for x, y in [(x, 0) for x in range(w)] + [(x, h - 1) for x in range(w)] + [(0, y) for y in range(h)] + [(w - 1, y) for y in range(h)]:
    if fill[y, x] == 1: cv2.floodFill(fill, mask, (x, y), 2)
alpha = np.where(fill == 2, 0, 255).astype(np.uint8)
# The holes inside the bow's loops show the same background: clear every larger background piece too.
count, labels, stats, _ = cv2.connectedComponentsWithStats((fill == 1).astype(np.uint8))
for piece in range(1, count):
    if stats[piece, cv2.CC_STAT_AREA] > 300: alpha[labels == piece] = 0
# Keep only the biggest piece (the gift), then soften the edge by one pixel.
count, labels, stats, _ = cv2.connectedComponentsWithStats((alpha > 0).astype(np.uint8))
alpha = np.where(labels == 1 + np.argmax(stats[1:, cv2.CC_STAT_AREA]), 255, 0).astype(np.uint8)
alpha = cv2.GaussianBlur(alpha, (3, 3), 0)
im = Image.fromarray(np.dstack([rgb.astype(np.uint8), alpha]), 'RGBA')
im = im.crop(im.getbbox())
side = max(im.size); canvas = Image.new('RGBA', (side, side))
canvas.paste(im, ((side - im.size[0]) // 2, (side - im.size[1]) // 2))
canvas.resize((160, 160), Image.LANCZOS).save(out)
print(im.size)
