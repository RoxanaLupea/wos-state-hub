# Usage: python3 -I tools/images/cut-on-game-page.py SOURCE OUTPUT.png (an item on the game's dark blue page, 14 Dec).
# Cut a game item off the game's dark blue page: the page is what joins the picture's border through dark, blue-leaning
# pixels that change little from one to the next; everything else is kept, then only the biggest piece.
import sys
from collections import deque
import numpy as np
from PIL import Image, ImageFilter
src, out = sys.argv[1], sys.argv[2]
im = np.array(Image.open(src).convert('RGB')).astype(int)
h, w, _ = im.shape
r, g, b = im[..., 0], im[..., 1], im[..., 2]
lum = 0.3 * r + 0.59 * g + 0.11 * b
pagey = (lum < 80) & (b >= r + 10)
page = np.zeros((h, w), bool)
q = deque()
for x in range(w):
    for y in (0, h - 1):
        if pagey[y, x]: page[y, x] = True; q.append((y, x))
for y in range(h):
    for x in (0, w - 1):
        if pagey[y, x] and not page[y, x]: page[y, x] = True; q.append((y, x))
while q:
    y, x = q.popleft()
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        ny, nx = y + dy, x + dx
        if 0 <= ny < h and 0 <= nx < w and not page[ny, nx] and pagey[ny, nx]:
            if np.abs(im[ny, nx] - im[y, x]).sum() < 40:
                page[ny, nx] = True; q.append((ny, nx))
keep = ~page
# Only the biggest piece (drops bits of the neighbours' wings at the edges).
lab = np.zeros((h, w), int); n = 0; sizes = {}
for y in range(h):
    for x in range(w):
        if keep[y, x] and not lab[y, x]:
            n += 1; lab[y, x] = n; dq = deque([(y, x)]); s = 0
            while dq:
                cy, cx = dq.popleft(); s += 1
                for dy, dx in ((1,0),(-1,0),(0,1),(0,-1)):
                    ny, nx = cy+dy, cx+dx
                    if 0 <= ny < h and 0 <= nx < w and keep[ny, nx] and not lab[ny, nx]:
                        lab[ny, nx] = n; dq.append((ny, nx))
            sizes[n] = s
big = max(sizes, key=sizes.get)
mask = Image.fromarray(((lab == big) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(0.7))
rgba = Image.open(src).convert('RGBA'); rgba.putalpha(mask)
rgba = rgba.crop(rgba.getbbox()); rgba.save(out)
print(out, rgba.size)
